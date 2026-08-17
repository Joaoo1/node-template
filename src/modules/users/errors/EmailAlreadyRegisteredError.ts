import { AppError } from '../../../common/errors/AppError.js';

export class EmailAlreadyRegisteredError extends AppError {
  public constructor() {
    super(409, 'EMAIL_ALREADY_REGISTERED', 'Email is already registered');
  }
}
