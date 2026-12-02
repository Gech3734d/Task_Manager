import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }
}
