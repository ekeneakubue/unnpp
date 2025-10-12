import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function GET() {
  const list = await prisma.ppSupervisors.findMany({
    orderBy: { createdAt: 'desc' },
    select: { id: true, email: true, name: true, imageUrl: true, isActive: true, createdAt: true },
  });
  return NextResponse.json({ ok: true, supervisors: list });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  const { name, email, password, imageUrl } = (body as Record<string, unknown>) ?? {};
  if (typeof name !== 'string' || name.trim().length === 0) return NextResponse.json({ error: 'Name is required' }, { status: 400 });
  if (typeof email !== 'string' || !/.+@.+\..+/.test(email)) return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });

  let passwordHash: string | null = null;
  if (typeof password === 'string' && password.trim().length > 0) {
    if (password.trim().length < 8) return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
    passwordHash = await bcrypt.hash(password.trim(), 10);
  }

  try {
    const created = await prisma.ppSupervisors.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: passwordHash,
        imageUrl: typeof imageUrl === 'string' && imageUrl.trim().length > 0 ? imageUrl.trim() : null,
        isActive: true,
      },
    });
    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'code' in err && err.code === 'P2002') return NextResponse.json({ error: 'Email already exists' }, { status: 409 });
    if (err && typeof err === 'object' && 'code' in err && err.code === 'P2021') return NextResponse.json({ error: 'Database not migrated: missing table. Run prisma migrate.' }, { status: 500 });
    return NextResponse.json({ error: 'Failed to create supervisor' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  const { id, name, email, password, imageUrl, isActive } = (body as Record<string, unknown>) ?? {};
  if (typeof id !== 'string' || id.trim().length === 0) return NextResponse.json({ error: 'Id is required' }, { status: 400 });

  const data: Record<string, unknown> = {};
  if (typeof name === 'string') data.name = name.trim().length > 0 ? name.trim() : null;
  if (typeof email === 'string') data.email = email.toLowerCase().trim();
  if (typeof imageUrl === 'string') data.imageUrl = imageUrl.trim().length > 0 ? imageUrl.trim() : null;
  if (typeof isActive === 'boolean') data.isActive = isActive;
  if (typeof password === 'string' && password.trim().length > 0) {
    if (password.trim().length < 8) return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
    data.password = await bcrypt.hash(password.trim(), 10);
  }

  try {
    const updated = await prisma.ppSupervisors.update({ where: { id }, data });
    return NextResponse.json({ ok: true, id: updated.id });
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'code' in err && err.code === 'P2002') return NextResponse.json({ error: 'Email already exists' }, { status: 409 });
    if (err && typeof err === 'object' && 'code' in err && err.code === 'P2025') return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ error: 'Failed to update supervisor' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Id is required' }, { status: 400 });
  try {
    await prisma.ppSupervisors.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'code' in err && err.code === 'P2025') return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ error: 'Failed to delete supervisor' }, { status: 500 });
  }
}


