import { describe, expect, it } from 'vitest';
import { loadDatabaseConfig, loadEnvironment } from './env.js';

describe('loadEnvironment', () => {
  it('uses safe defaults', () => {
    expect(loadEnvironment({ DB_PASSWORD: 'test-password' })).toEqual({
      nodeEnv: 'development',
      port: 3000,
      trustProxy: false,
      rateLimitWindowMs: 60_000,
      rateLimitMax: 100,
      writeRateLimitMax: 20,
      database: {
        host: 'localhost',
        port: 5432,
        name: 'node_template',
        user: 'postgres',
        password: 'test-password',
        ssl: false,
        poolMax: 10,
      },
    });
  });

  it('parses configured values', () => {
    expect(
      loadEnvironment({
        NODE_ENV: 'production',
        PORT: '8080',
        TRUST_PROXY: 'true',
        RATE_LIMIT_WINDOW_MS: '1000',
        RATE_LIMIT_MAX: '10',
        WRITE_RATE_LIMIT_MAX: '2',
        DB_HOST: 'database.internal',
        DB_PORT: '5433',
        DB_NAME: 'production_database',
        DB_USER: 'application',
        DB_PASSWORD: 'secret',
        DB_SSL: 'true',
        DB_POOL_MAX: '25',
      })
    ).toEqual({
      nodeEnv: 'production',
      port: 8080,
      trustProxy: true,
      rateLimitWindowMs: 1000,
      rateLimitMax: 10,
      writeRateLimitMax: 2,
      database: {
        host: 'database.internal',
        port: 5433,
        name: 'production_database',
        user: 'application',
        password: 'secret',
        ssl: true,
        poolMax: 25,
      },
    });
  });

  it('rejects invalid values before startup', () => {
    expect(() => loadEnvironment({ DB_PASSWORD: 'test-password', PORT: '0' })).toThrow();
  });
});

describe('loadDatabaseConfig', () => {
  it('reads only the database variables', () => {
    expect(loadDatabaseConfig({ DB_PASSWORD: 'test-password', DB_SSL: 'true', PORT: 'not-a-port' })).toEqual({
      host: 'localhost',
      port: 5432,
      name: 'node_template',
      user: 'postgres',
      password: 'test-password',
      ssl: true,
      poolMax: 10,
    });
  });

  it('rejects an invalid database configuration', () => {
    expect(() => loadDatabaseConfig({})).toThrow();
    expect(() => loadDatabaseConfig({ DB_PASSWORD: 'test-password', DB_PORT: '70000' })).toThrow();
  });
});
