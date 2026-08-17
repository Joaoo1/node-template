import { describe, expect, it, vi } from 'vitest';
import type { IUUID } from '../../../../libs/core/UUID/IUUID.js';
import type { IUsersRepository } from '../../repositories/IUsersRepository.js';
import { CreateUserUseCase } from './CreateUserUseCase.js';

describe('CreateUserUseCase', () => {
  it('uses repository and UUID contracts', async () => {
    const usersRepository: IUsersRepository = {
      findByEmail: vi.fn().mockResolvedValue(undefined),
      save: vi.fn().mockResolvedValue(undefined),
    };
    const uuid: IUUID = { generate: vi.fn().mockReturnValue('generated-id') };

    const result = await new CreateUserUseCase(usersRepository, uuid).execute({
      name: '  Linus  ',
      email: '  LINUS@EXAMPLE.COM  ',
    });

    expect(usersRepository.findByEmail).toHaveBeenCalledWith('linus@example.com');
    expect(usersRepository.save).toHaveBeenCalledWith(result);
    expect(uuid.generate).toHaveBeenCalledOnce();
    expect(result).toEqual({ id: 'generated-id', name: 'Linus', email: 'linus@example.com' });
  });
});
