import { Kysely, PostgresDialect } from 'kysely';
import { Pool, type PoolConfig } from 'pg';
import type { AppConfig } from '../config/env.js';
import type { Database } from './types.js';

export type DatabaseConfig = AppConfig['database'];

export function createDatabase(config: DatabaseConfig): Kysely<Database> {
  const poolConfig: PoolConfig = {
    host: config.host,
    port: config.port,
    database: config.name,
    user: config.user,
    password: config.password,
    max: config.poolMax,
    ...(config.ssl ? { ssl: { rejectUnauthorized: true } } : {}),
  };

  return new Kysely<Database>({ dialect: new PostgresDialect({ pool: new Pool(poolConfig) }) });
}
