import type { IUUID } from '../../../../libs/core/UUID/IUUID.js';
import type { ICreateUserDTO } from '../../dtos/ICreateUserDTO.js';
import { createUser, type User } from '../../entities/User.js';
import { EmailAlreadyRegisteredError } from '../../errors/EmailAlreadyRegisteredError.js';
import type { IUsersRepository } from '../../repositories/IUsersRepository.js';

export class CreateUserUseCase {
  public constructor(
    private readonly usersRepository: IUsersRepository,
    private readonly uuid: IUUID
  ) {}

  public async execute(data: ICreateUserDTO): Promise<User> {
    const normalizedEmail = data.email.trim().toLowerCase();
    const existingUser = await this.usersRepository.findByEmail(normalizedEmail);

    if (existingUser) {
      throw new EmailAlreadyRegisteredError();
    }

    const user = createUser({ ...data, email: normalizedEmail }, this.uuid.generate());
    await this.usersRepository.save(user);
    return user;
  }
}
