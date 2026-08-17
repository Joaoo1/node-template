import { type RequestHandler, Router } from 'express';
import { UUID } from '../../libs/core/UUID/index.js';
import type { IUsersRepository } from './repositories/IUsersRepository.js';
import { CreateUserController } from './useCases/CreateUser/CreateUserController.js';
import { CreateUserUseCase } from './useCases/CreateUser/CreateUserUseCase.js';

export function createUsersRouter(usersRepository: IUsersRepository, writeRateLimiter: RequestHandler): Router {
  const router = Router();
  const createUserController = new CreateUserController(new CreateUserUseCase(usersRepository, new UUID()));

  router.post('/', writeRateLimiter, createUserController.handle);
  return router;
}
