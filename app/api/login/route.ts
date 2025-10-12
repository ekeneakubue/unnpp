import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null) as { email?: string } | null;
  const email = body?.email?.toLowerCase().trim();
  if (!email) {
    return NextResponse.json({ error: 'Email is required' }, { status: 400 });
  }

  // Find or create a user by email for demo purposes
  let user = await prisma.users.findUnique({ where: { email } });
  if (!user) {
    user = await prisma.users.create({
      data: {
        email,
        name: email.split('@')[0],
        role: 'SUPER_ADMIN' // Set as SUPER_ADMIN for testing purposes
      }
    });
  }

  const res = NextResponse.json({ ok: true, user: { id: user.id, email: user.email } });
  res.cookies.set('userId', user.id, { httpOnly: true, secure: true, sameSite: 'lax', path: '/' });
  return res;
}


