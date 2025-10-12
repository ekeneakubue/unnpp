import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { getDashboardPathForRole } from '@/lib/roles';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null) as { email?: string; password?: string } | null;
  const email = body?.email?.toLowerCase().trim();
  const password = body?.password ?? '';
  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
  }

  const user = await prisma.users.findUnique({ where: { email } });
  if (!user || user.isActive === false) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }
  if (!user.password) {
    return NextResponse.json({ error: 'Password not set for this account' }, { status: 401 });
  }
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  const dashboard = getDashboardPathForRole(user.role);
  const res = NextResponse.json({ ok: true, user: { id: user.id, email: user.email, role: user.role }, redirectTo: dashboard });
  const secure = process.env.NODE_ENV === 'production';
  res.cookies.set('userId', user.id, { httpOnly: true, secure, sameSite: 'lax', path: '/' });
  res.cookies.set('role', String(user.role), { httpOnly: true, secure, sameSite: 'lax', path: '/' });
  return res;
}


