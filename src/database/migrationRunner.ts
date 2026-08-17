import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { type Kysely, type Migration, type MigrationProvider, Migrator } from 'kysely';
import type { Database } from './types.js';

class ESMFileMigrationProvider implements MigrationProvider {
  public constructor(private readonly migrationFolder: string) {}

  public async getMigrations(): Promise<Record<string, Migration>> {
    const migrations: Record<string, Migration> = {};
    const fileNames = await fs.readdir(this.migrationFolder);

    for (const fileName of fileNames) {
      if (!/\.(?:js|ts|mjs|mts)$/u.test(fileName) || fileName.endsWith('.d.ts') || fileName.endsWith('.d.mts')) {
        continue;
      }

      const migration = (await import(pathToFileURL(path.join(this.migrationFolder, fileName)).href)) as Migration;
      migrations[fileName.slice(0, fileName.lastIndexOf('.'))] = migration;
    }

    return migrations;
  }
}

function createMigrator(database: Kysely<Database>): Migrator {
  const migrationFolder = path.join(path.dirname(fileURLToPath(import.meta.url)), 'migrations');

  return new Migrator({
    db: database,
    provider: new ESMFileMigrationProvider(migrationFolder),
  });
}

export async function migrateToLatest(database: Kysely<Database>): Promise<void> {
  const { error } = await createMigrator(database).migrateToLatest();
  if (error) {
    throw error;
  }
}

export async function migrateDown(database: Kysely<Database>): Promise<void> {
  const { error } = await createMigrator(database).migrateDown();
  if (error) {
    throw error;
  }
}
