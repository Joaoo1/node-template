import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.spec.ts'],
    coverage: {
      provider: 'v8',
      all: true,
      include: ['src/**/*.ts'],
      exclude: [
        'src/**/*.spec.ts',
        'src/server.ts',
        'src/database/migrations/**',
        'src/database/migrator.ts',
        'src/database/downMigrator.ts',
        'src/database/migrationRunner.ts',
      ],
      reporter: ['text', 'html', 'json-summary'],
      thresholds: {
        branches: 100,
        functions: 100,
        lines: 100,
        statements: 100,
      },
    },
  },
});
