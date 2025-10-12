import { NextResponse } from 'next/server';

export async function POST() {
  const res = NextResponse.json({ ok: true });
  const secure = process.env.NODE_ENV === 'production';
  res.cookies.set('userId', '', { httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: 0 });
  res.cookies.set('role', '', { httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: 0 });
  return res;
}


