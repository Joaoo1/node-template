import type { ICreateUserDTO } from '../dtos/ICreateUserDTO.js';

export interface User {
  id: string;
  name: string;
  email: string;
}

export function createUser(data: ICreateUserDTO, id: string): User {
  return Object.freeze({
    id,
    name: data.name.trim(),
    email: data.email.trim().toLowerCase(),
  });
}
