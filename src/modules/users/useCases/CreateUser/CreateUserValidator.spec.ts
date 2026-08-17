import { describe, expect, it } from 'vitest';
import { CreateUserValidator } from './CreateUserValidator.js';

describe('CreateUserValidator', () => {
  it('trims accepted fields', () => {
    expect(CreateUserValidator.parse({ name: '  Margaret  ', email: '  margaret@example.com  ' })).toEqual({
      name: 'Margaret',
      email: 'margaret@example.com',
    });
  });
});
