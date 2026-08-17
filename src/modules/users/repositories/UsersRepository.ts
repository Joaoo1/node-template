import type { Kysely } from 'kysely';
import type { Database } from '../../../database/types.js';
import type { User } from '../entities/User.js';
import type { IUsersRepository } from './IUsersRepository.js';

export class UsersRepository implements IUsersRepository {
  public constructor(private readonly database: Kysely<Database>) {}

  public async findByEmail(email: string): Promise<User | undefined> {
    return this.database
      .selectFrom('users')
      .select(['id', 'name', 'email'])
      .where('email', '=', email)
      .executeTakeFirst();
  }

  public async save(user: User): Promise<void> {
    await this.database.insertInto('users').values(user).executeTakeFirstOrThrow();
  }
}
