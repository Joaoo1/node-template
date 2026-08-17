import { loadEnvironment } from '../config/env.js';
import { createDatabase } from './index.js';
import { migrateToLatest } from './migrationRunner.js';

const environment = loadEnvironment(process.env);
const database = createDatabase(environment.database);

try {
  await migrateToLatest(database);
  console.info('Database migrated successfully');
} finally {
  await database.destroy();
}
