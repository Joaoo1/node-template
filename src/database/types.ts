import type { Generated } from 'kysely';

export interface UsersTable {
  id: string;
  name: string;
  email: string;
  createdAt: Generated<Date>;
  updatedAt: Generated<Date>;
}

export interface Database {
  users: UsersTable;
}
