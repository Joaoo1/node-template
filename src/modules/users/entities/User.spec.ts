import { describe, expect, it } from 'vitest';
import { createUser } from './User.js';

describe('createUser', () => {
  it('normalizes user-controlled identity fields and freezes the entity', () => {
    const user = createUser({ name: '  Grace Hopper  ', email: '  GRACE@EXAMPLE.COM  ' }, 'user-id');

    expect(user).toEqual({ id: 'user-id', name: 'Grace Hopper', email: 'grace@example.com' });
    expect(Object.isFrozen(user)).toBe(true);
  });
});
