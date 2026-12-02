import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { randomUUID } from 'node:crypto';

import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';

export type TaskStatus = 'todo' | 'in-progress' | 'done';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  ownerId: string;
  attachment?: string;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class TasksService {
  // In-memory task storage
  private readonly tasks: Task[] = [];

  // Create a new task
  create(dto: CreateTaskDto, ownerId: string): Task {
    const task: Task = {
      id: randomUUID(),
      title: dto.title,
      description: dto.description,
      status: 'todo',
      ownerId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.tasks.push(task);

    return task;
  }

  // Get tasks belonging to a specific user
  findMine(ownerId: string): Task[] {
    return this.tasks.filter(
      (task) => task.ownerId === ownerId,
    );
  }

  // Get all tasks (for staff)
  findAll(): Task[] {
    return [...this.tasks];
  }

  // Find one task with ownership authorization
  findOne(
    taskId: string,
    ownerId: string,
    isStaff = false,
  ): Task {
    const task = this.tasks.find(
      (item) => item.id === taskId,
    );

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    // Regular users can only access their own tasks
    if (!isStaff && task.ownerId !== ownerId) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  // Update a task
  update(
    taskId: string,
    ownerId: string,
    dto: UpdateTaskDto,
    isStaff = false,
  ): Task {
    const task = this.findOne(
      taskId,
      ownerId,
      isStaff,
    );

    Object.assign(task, dto, {
      updatedAt: new Date(),
    });

    return task;
  }

  // Delete a task
  remove(
    taskId: string,
    ownerId: string,
    isStaff = false,
  ): { message: string } {
    const task = this.findOne(
      taskId,
      ownerId,
      isStaff,
    );

    const index = this.tasks.findIndex(
      (item) => item.id === task.id,
    );

    this.tasks.splice(index, 1);

    return {
      message: 'Task deleted successfully',
    };
  }

  // Attach a file to a task
  attachFile(
    taskId: string,
    ownerId: string,
    filename: string,
  ): Task {
    const task = this.findOne(
      taskId,
      ownerId,
    );

    task.attachment = filename;
    task.updatedAt = new Date();

    return task;
  }
}
