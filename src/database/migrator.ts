import { loadDatabaseConfig } from '../config/env.js';
import { createDatabase } from './index.js';
import { migrateToLatest } from './migrationRunner.js';

const database = createDatabase(loadDatabaseConfig(process.env));

try {
  await migrateToLatest(database);
  console.info('Database migrated successfully');
} finally {
  await database.destroy();
}
