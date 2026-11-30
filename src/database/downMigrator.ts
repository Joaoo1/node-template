import { loadDatabaseConfig } from '../config/env.js';
import { createDatabase } from './index.js';
import { migrateDown } from './migrationRunner.js';

const database = createDatabase(loadDatabaseConfig(process.env));

try {
  await migrateDown(database);
  console.info('Database rollback completed successfully');
} finally {
  await database.destroy();
}
