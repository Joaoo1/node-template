import { describe, expect, it } from 'vitest';
import { AppError } from './AppError.js';

describe('AppError', () => {
  it('retains its public error metadata', () => {
    const error = new AppError(403, 'FORBIDDEN', 'Access denied');

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('AppError');
    expect(error.statusCode).toBe(403);
    expect(error.code).toBe('FORBIDDEN');
    expect(error.message).toBe('Access denied');
  });
});
