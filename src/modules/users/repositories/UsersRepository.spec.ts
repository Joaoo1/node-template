import type { Kysely } from 'kysely';
import { describe, expect, it, vi } from 'vitest';
import type { Database } from '../../../database/types.js';
import { UsersRepository } from './UsersRepository.js';

describe('UsersRepository', () => {
  it('queries a user by normalized email', async () => {
    const user = { id: 'user-id', name: 'Ada', email: 'ada@example.com' };
    const executeTakeFirst = vi.fn().mockResolvedValue(user);
    const where = vi.fn().mockReturnValue({ executeTakeFirst });
    const select = vi.fn().mockReturnValue({ where });
    const selectFrom = vi.fn().mockReturnValue({ select });
    const database = { selectFrom } as unknown as Kysely<Database>;

    await expect(new UsersRepository(database).findByEmail(user.email)).resolves.toEqual(user);
    expect(selectFrom).toHaveBeenCalledWith('users');
    expect(select).toHaveBeenCalledWith(['id', 'name', 'email']);
    expect(where).toHaveBeenCalledWith('email', '=', user.email);
  });

  it('inserts users through Kysely', async () => {
    const user = { id: 'user-id', name: 'Ada', email: 'ada@example.com' };
    const executeTakeFirstOrThrow = vi.fn().mockResolvedValue(undefined);
    const values = vi.fn().mockReturnValue({ executeTakeFirstOrThrow });
    const insertInto = vi.fn().mockReturnValue({ values });
    const database = { insertInto } as unknown as Kysely<Database>;

    await new UsersRepository(database).save(user);
    expect(insertInto).toHaveBeenCalledWith('users');
    expect(values).toHaveBeenCalledWith(user);
    expect(executeTakeFirstOrThrow).toHaveBeenCalledOnce();
  });
});
