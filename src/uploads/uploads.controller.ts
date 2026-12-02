import {
  BadRequestException,
  Controller,
  Param,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'node:path';
import { mkdirSync } from 'node:fs';
import { Request } from 'express';

import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { TasksService } from '../tasks/tasks.service.js';

interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
    email: string;
    role: string;
  };
}

mkdirSync('./uploads', { recursive: true });

@Controller('uploads')
@UseGuards(JwtAuthGuard)
export class UploadsController {
  constructor(private readonly tasksService: TasksService) {}

  @Post(':taskId')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (request, file, callback) => {
          const safeName =
            `${Date.now()}-${Math.round(Math.random() * 1e9)}`;

          callback(
            null,
            safeName + extname(file.originalname).toLowerCase(),
          );
        },
      }),

      limits: {
        fileSize: 5 * 1024 * 1024,
      },

      fileFilter: (request, file, callback) => {
        const allowedTypes = [
          'image/jpeg',
          'image/png',
          'application/pdf',
        ];

        if (!allowedTypes.includes(file.mimetype)) {
          return callback(
            new BadRequestException(
              'Only JPEG, PNG, and PDF files are allowed',
            ),
            false,
          );
        }

        callback(null, true);
      },
    }),
  )
  uploadFile(
    @Param('taskId') taskId: string,
    @UploadedFile() file: Express.Multer.File,
    @Req() request: AuthenticatedRequest,
  ) {
    if (!file) {
      throw new BadRequestException('A file is required');
    }

    const task = this.tasksService.attachFile(
      taskId,
      request.user.userId,
      file.filename,
    );

    return {
      message: 'File uploaded and attached successfully',
      filename: file.filename,
      originalName: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      task,
    };
  }
}