import { randomUUID } from 'node:crypto';
import type { IUUID } from './IUUID.js';

export class UUID implements IUUID {
  public generate(): string {
    return randomUUID();
  }
}
