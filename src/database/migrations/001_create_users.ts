import { type Kysely, sql } from 'kysely';
import type { Database } from '../types.js';

export async function up(database: Kysely<Database>): Promise<void> {
  await database.schema
    .createTable('users')
    .addColumn('id', 'uuid', column => column.primaryKey())
    .addColumn('name', 'varchar(100)', column => column.notNull())
    .addColumn('email', 'varchar(254)', column => column.notNull().unique())
    .addColumn('createdAt', 'timestamptz', column => column.notNull().defaultTo(sql`CURRENT_TIMESTAMP`))
    .addColumn('updatedAt', 'timestamptz', column => column.notNull().defaultTo(sql`CURRENT_TIMESTAMP`))
    .execute();
}

export async function down(database: Kysely<Database>): Promise<void> {
  await database.schema.dropTable('users').execute();
}
