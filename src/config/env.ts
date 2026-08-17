import { z } from 'zod';

const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().max(65_535).default(3000),
  TRUST_PROXY: z.enum(['true', 'false']).default('false'),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
  WRITE_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(20),
  DB_HOST: z.string().min(1).default('localhost'),
  DB_PORT: z.coerce.number().int().positive().max(65_535).default(5432),
  DB_NAME: z.string().min(1).default('node_template'),
  DB_USER: z.string().min(1).default('postgres'),
  DB_PASSWORD: z.string().min(1),
  DB_SSL: z.enum(['true', 'false']).default('false'),
  DB_POOL_MAX: z.coerce.number().int().positive().max(100).default(10),
});

export type AppConfig = {
  nodeEnv: 'development' | 'test' | 'production';
  port: number;
  trustProxy: boolean;
  rateLimitWindowMs: number;
  rateLimitMax: number;
  writeRateLimitMax: number;
  database: {
    host: string;
    port: number;
    name: string;
    user: string;
    password: string;
    ssl: boolean;
    poolMax: number;
  };
};

export function loadEnvironment(input: NodeJS.ProcessEnv): AppConfig {
  const environment = environmentSchema.parse(input);

  return {
    nodeEnv: environment.NODE_ENV,
    port: environment.PORT,
    trustProxy: environment.TRUST_PROXY === 'true',
    rateLimitWindowMs: environment.RATE_LIMIT_WINDOW_MS,
    rateLimitMax: environment.RATE_LIMIT_MAX,
    writeRateLimitMax: environment.WRITE_RATE_LIMIT_MAX,
    database: {
      host: environment.DB_HOST,
      port: environment.DB_PORT,
      name: environment.DB_NAME,
      user: environment.DB_USER,
      password: environment.DB_PASSWORD,
      ssl: environment.DB_SSL === 'true',
      poolMax: environment.DB_POOL_MAX,
    },
  };
}
