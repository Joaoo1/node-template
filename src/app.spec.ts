import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app.js';
import type { AppConfig } from './config/env.js';
import type { User } from './modules/users/entities/User.js';
import type { IUsersRepository } from './modules/users/repositories/IUsersRepository.js';

const config: AppConfig = {
  nodeEnv: 'test',
  port: 3000,
  trustProxy: false,
  rateLimitWindowMs: 60_000,
  rateLimitMax: 100,
  writeRateLimitMax: 20,
  database: {
    host: 'localhost',
    port: 5432,
    name: 'node_template_test',
    user: 'postgres',
    password: 'test-password',
    ssl: false,
    poolMax: 5,
  },
};

class InMemoryUsersRepository implements IUsersRepository {
  private readonly usersByEmail = new Map<string, User>();

  public async findByEmail(email: string): Promise<User | undefined> {
    return this.usersByEmail.get(email);
  }

  public async save(user: User): Promise<void> {
    this.usersByEmail.set(user.email, user);
  }
}

function buildApp(configOverrides: Partial<AppConfig> = {}) {
  return createApp({ ...config, ...configOverrides }, new InMemoryUsersRepository());
}

describe('API', () => {
  it('reports its health without exposing the framework', async () => {
    const app = buildApp();
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
    expect(response.headers['x-powered-by']).toBeUndefined();
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(app.get('trust proxy')).toBe(false);
    expect(buildApp({ trustProxy: true }).get('trust proxy')).toBe(true);
  });

  it('validates and creates a user through the module composition root', async () => {
    const response = await request(buildApp()).post('/api/v1/users').send({
      name: '  Ada Lovelace  ',
      email: '  ADA@EXAMPLE.COM ',
    });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      data: {
        id: expect.stringMatching(/^[0-9a-f-]{36}$/u),
        name: 'Ada Lovelace',
        email: 'ada@example.com',
      },
    });
  });

  it('rejects unknown and invalid input fields', async () => {
    const response = await request(buildApp()).post('/api/v1/users').send({
      name: '',
      email: 'not-an-email',
      isAdmin: true,
    });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.message).toBe('Request body is invalid');
  });

  it('returns a conflict without leaking repository details', async () => {
    const app = buildApp();
    await request(app).post('/api/v1/users').send({ name: 'First', email: 'person@example.com' }).expect(201);
    const response = await request(app).post('/api/v1/users').send({ name: 'Second', email: 'PERSON@example.com' });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      error: { code: 'EMAIL_ALREADY_REGISTERED', message: 'Email is already registered' },
    });
  });

  it('rejects malformed JSON', async () => {
    const response = await request(buildApp()).post('/api/v1/users').set('content-type', 'application/json').send('{');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: { code: 'INVALID_JSON', message: 'Request body contains invalid JSON' },
    });
  });

  it('rejects primitive JSON bodies', async () => {
    const response = await request(buildApp())
      .post('/api/v1/users')
      .set('content-type', 'application/json')
      .send('"unexpected"');

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('INVALID_JSON');
  });

  it('rejects JSON bodies above the configured size limit', async () => {
    const response = await request(buildApp())
      .post('/api/v1/users')
      .send({ name: 'a'.repeat(70 * 1024), email: 'large@example.com' });

    expect(response.status).toBe(413);
    expect(response.body).toEqual({
      error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request body is too large' },
    });
  });

  it('returns a sanitized not-found response', async () => {
    const response = await request(buildApp()).get('/does-not-exist');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: { code: 'ROUTE_NOT_FOUND', message: 'Route GET /does-not-exist was not found' },
    });
  });

  it('rate limits write endpoints independently', async () => {
    const app = buildApp({ writeRateLimitMax: 1 });
    const firstResponse = await request(app).post('/api/v1/users').send({ name: 'First', email: 'first@example.com' });
    const response = await request(app).post('/api/v1/users').send({ name: 'Second', email: 'second@example.com' });

    expect(firstResponse.status).toBe(201);
    expect(firstResponse.headers['x-ratelimit-limit']).toBeUndefined();
    expect(response.status).toBe(429);
  });

  it('enforces the global rate limit with standard headers only', async () => {
    const app = buildApp({ rateLimitMax: 1 });
    const firstResponse = await request(app).get('/health');
    const response = await request(app).get('/health');

    expect(firstResponse.status).toBe(200);
    expect(firstResponse.headers.ratelimit).toBeDefined();
    expect(firstResponse.headers['x-ratelimit-limit']).toBeUndefined();
    expect(response.status).toBe(429);
  });
});
