import {
  Injectable,
  NestMiddleware,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(
    request: Request,
    response: Response,
    next: NextFunction,
  ) {
    const requestId = randomUUID();

    response.setHeader('X-Request-ID', requestId);

    console.log(
      `[${requestId}] ${request.method} ${request.originalUrl}`,
    );

    next();
  }
}