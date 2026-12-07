import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prismaInstance?: PrismaClient;
};

export function hasDatabaseUrl(): boolean {
  const url = process.env.DATABASE_URL;
  return Boolean(url && url.trim().startsWith('postgres'));
}

export function getPrisma(): PrismaClient | null {
  if (!hasDatabaseUrl()) return null;
  if (!globalForPrisma.prismaInstance) {
    globalForPrisma.prismaInstance = new PrismaClient({
      log: ['error'],
    });
  }
  return globalForPrisma.prismaInstance;
}
