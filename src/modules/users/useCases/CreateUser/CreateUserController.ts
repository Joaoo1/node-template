import type { RequestHandler } from 'express';
import { z } from 'zod';
import type { CreateUserUseCase } from './CreateUserUseCase.js';
import { CreateUserValidator } from './CreateUserValidator.js';

export class CreateUserController {
  public constructor(private readonly createUserUseCase: CreateUserUseCase) {}

  public handle: RequestHandler = async (request, response) => {
    const parsedBody = CreateUserValidator.safeParse(request.body);

    if (!parsedBody.success) {
      response.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Request body is invalid',
          fields: z.flattenError(parsedBody.error).fieldErrors,
        },
      });
      return;
    }

    const user = await this.createUserUseCase.execute(parsedBody.data);
    response.status(201).json({ data: user });
  };
}
