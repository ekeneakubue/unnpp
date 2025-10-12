import { PrismaClient } from '@prisma/client';

declare global {
  var prismaGlobal: PrismaClient | undefined;
}

const prismaClientSingleton = () => {
  const isDev = process.env.NODE_ENV !== 'production';
  return new PrismaClient({
    log: isDev ? ['query', 'error', 'warn'] : ['error'],
  });
};

export const prisma: PrismaClient = global.prismaGlobal ?? prismaClientSingleton();

if (process.env.NODE_ENV !== 'production') global.prismaGlobal = prisma;

export default prisma;


