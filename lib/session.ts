import { cookies } from 'next/headers';
import type { Users } from '@prisma/client';
import prisma from './prisma';

export async function getCurrentUser(): Promise<Users | null> {
  const cookieStore = await cookies();
  const userId = cookieStore.get('userId')?.value;
  if (!userId) return null;
  try {
    const user = await prisma.users.findUnique({ where: { id: userId } });
    return user ?? null;
  } catch (err) {
    // Gracefully handle DB connectivity issues to avoid crashing layouts
    if (process.env.NODE_ENV !== 'production') {
      console.warn('getCurrentUser: DB unavailable, returning null');
    }
    return null;
  }
}


