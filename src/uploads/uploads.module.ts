import { Module } from '@nestjs/common';

import { UploadsController } from './uploads.controller.js';
import { TasksModule } from '../tasks/tasks.module.js';

@Module({
  imports: [TasksModule],
  controllers: [UploadsController],
})
export class UploadsModule {}