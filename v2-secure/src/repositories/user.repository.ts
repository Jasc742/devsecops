import { prisma } from '../db';
import { User } from '@prisma/client';

export const userRepository = {
  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } });
  },

  async findById(id: number): Promise<Omit<User, 'password'> | null> {
    return prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, role: true, createdAt: true, password: false },
    }) as Promise<Omit<User, 'password'> | null>;
  },

  async findAll(): Promise<Omit<User, 'password'>[]> {
    return prisma.user.findMany({
      select: { id: true, email: true, role: true, createdAt: true, password: false },
      orderBy: { id: 'asc' },
    }) as Promise<Omit<User, 'password'>[]>;
  },
};
