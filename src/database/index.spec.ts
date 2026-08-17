import { describe, expect, it } from 'vitest';
import { createDatabase, type DatabaseConfig } from './index.js';

const config: DatabaseConfig = {
  host: 'localhost',
  port: 5432,
  name: 'node_template',
  user: 'postgres',
  password: 'test-password',
  ssl: false,
  poolMax: 5,
};

describe('createDatabase', () => {
  it('creates lazy Kysely instances with and without TLS', async () => {
    const database = createDatabase(config);
    const tlsDatabase = createDatabase({ ...config, ssl: true });

    expect(database).toBeDefined();
    expect(tlsDatabase).toBeDefined();
    await database.destroy();
    await tlsDatabase.destroy();
  });
});
