import type { NextFunction, Request, Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import { errorHandler } from './errorHandler.js';

describe('errorHandler', () => {
  it('hides unexpected internal errors', () => {
    const status = vi.fn().mockReturnThis();
    const json = vi.fn();
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    errorHandler(
      new Error('database password must not leak'),
      { method: 'GET', path: '/failure' } as Request,
      { status, json } as unknown as Response,
      vi.fn() as NextFunction
    );

    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith({
      error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' },
    });
    expect(consoleError).toHaveBeenCalledWith('Unhandled request error', {
      method: 'GET',
      path: '/failure',
      errorName: 'Error',
    });
    consoleError.mockRestore();
  });

  it('handles non-error thrown values without exposing them', () => {
    const status = vi.fn().mockReturnThis();
    const json = vi.fn();
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    errorHandler(
      'failure',
      { method: 'POST', path: '/failure' } as Request,
      { status, json } as unknown as Response,
      vi.fn() as NextFunction
    );

    expect(consoleError).toHaveBeenCalledWith('Unhandled request error', {
      method: 'POST',
      path: '/failure',
      errorName: 'UnknownError',
    });
    consoleError.mockRestore();
  });

  it('does not misclassify arbitrary typed objects as oversized payloads', () => {
    const status = vi.fn().mockReturnThis();
    const json = vi.fn();
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    errorHandler(
      { type: 'external.failure' },
      { method: 'POST', path: '/failure' } as Request,
      { status, json } as unknown as Response,
      vi.fn() as NextFunction
    );

    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith({
      error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' },
    });
    consoleError.mockRestore();
  });
});
