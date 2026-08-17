import { createApp } from './app.js';
import { loadEnvironment } from './config/env.js';
import { createDatabase } from './database/index.js';
import { UsersRepository } from './modules/users/repositories/UsersRepository.js';

const config = loadEnvironment(process.env);
const database = createDatabase(config.database);
const app = createApp(config, new UsersRepository(database));

const server = app.listen(config.port, () => {
  console.info(`API listening on port ${config.port}`);
});

async function shutdown(): Promise<void> {
  server.close(async () => {
    await database.destroy();
    process.exit(0);
  });
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
