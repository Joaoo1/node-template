import { loadEnvironment } from '../config/env.js';
import { createDatabase } from './index.js';
import { migrateDown } from './migrationRunner.js';

const environment = loadEnvironment(process.env);
const database = createDatabase(environment.database);

try {
  await migrateDown(database);
  console.info('Database rollback completed successfully');
} finally {
  await database.destroy();
}
