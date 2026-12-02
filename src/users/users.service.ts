import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { randomUUID } from 'node:crypto';

export type UserRole = 'user' | 'staff';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: Date;
}

@Injectable()
export class UsersService {
  // In-memory user storage
  private readonly users: User[] = [];

  // Create a new user
  async create(data: {
    name: string;
    email: string;
    passwordHash: string;
  }): Promise<Omit<User, 'passwordHash'>> {
    // Check whether email already exists
    const existingUser = this.users.find(
      (user) => user.email.toLowerCase() === data.email.toLowerCase(),
    );

    if (existingUser) {
      throw new ConflictException(
        'Email is already registered',
      );
    }

    // Create user
    const user: User = {
      id: randomUUID(),
      name: data.name,
      email: data.email.toLowerCase(),
      passwordHash: data.passwordHash,
      role: 'user',
      createdAt: new Date(),
    };

    // Save user
    this.users.push(user);

    // Never return passwordHash
    return this.toPublicUser(user);
  }

  // Find user by email (used during login)
  findByEmail(email: string): User | undefined {
    return this.users.find(
      (user) => user.email === email.toLowerCase(),
    );
  }

  // Find user by ID
  findById(id: string): User {
    const user = this.users.find(
      (item) => item.id === id,
    );

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  // Return all users without password hashes
  findAll(): Omit<User, 'passwordHash'>[] {
    return this.users.map(
      (user) => this.toPublicUser(user),
    );
  }

  // Remove passwordHash from public user response
  private toPublicUser(
    user: User,
  ): Omit<User, 'passwordHash'> {
    const { passwordHash, ...publicUser } = user;

    return publicUser;
  }
}
