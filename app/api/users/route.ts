import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';
import { Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

function isValidEmail(email: string): boolean {
  return /.+@.+\..+/.test(email);
}

export async function GET() {
  try {
    if (process.env.NODE_ENV === 'production') {
      const current = await getCurrentUser();
      if (!current || current.role !== 'SUPER_ADMIN') {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    const users = await prisma.users.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        imageUrl: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ ok: true, users });
  } catch (err: any) {
    console.error('GET /api/users failed', err?.code, err?.message);
    if (err?.code === 'P1001' || err?.code === 'P1013' || err?.code === 'P2021') {
      return NextResponse.json({ ok: true, users: [] });
    }
    return NextResponse.json(
      { ok: false, error: 'Failed to fetch users', code: err?.code ?? null, message: err?.message ?? null },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    const current = await getCurrentUser();
    if (!current || current.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { name, email, role, isActive, password, imageUrl } = (body as Record<string, unknown>) ?? {};

  if (typeof email !== 'string' || !isValidEmail(email)) {
    return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
  }

  const normalizedEmail = email.toLowerCase().trim();

  const roleKeys = Object.keys(Role);
  const roleValue = typeof role === 'string' ? role.toUpperCase() : 'ADMIN';
  if (!roleKeys.includes(roleValue)) {
    return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
  }

  const active = typeof isActive === 'boolean' ? isActive : true;

  try {
    let passwordHash: string | null = null;
    if (typeof password === 'string' && password.trim().length > 0) {
      const trimmed = password.trim();
      if (trimmed.length < 8) {
        return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
      }
      passwordHash = await bcrypt.hash(trimmed, 10);
    }

    const created = await prisma.users.create({
      data: {
        name: typeof name === 'string' && name.trim().length > 0 ? name.trim() : null,
        email: normalizedEmail,
        password: passwordHash,
        imageUrl: typeof imageUrl === 'string' && imageUrl.trim().length > 0 ? imageUrl.trim() : null,
        role: roleValue as Role,
        isActive: active,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        user: {
          id: created.id,
          email: created.email,
          name: created.name,
          role: created.role,
          isActive: created.isActive,
          createdAt: created.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (err: any) {
    // Prisma unique constraint violation
    if (err?.code === 'P2002') {
      return NextResponse.json({ error: 'Email already exists' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    const current = await getCurrentUser();
    if (!current || current.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { id, name, email, role, isActive, password, imageUrl } = (body as Record<string, unknown>) ?? {};
  if (typeof id !== 'string' || id.trim().length === 0) {
    return NextResponse.json({ error: 'User id is required' }, { status: 400 });
  }

  const data: any = {};
  if (typeof name === 'string') data.name = name.trim().length > 0 ? name.trim() : null;
  if (typeof email === 'string') data.email = email.toLowerCase().trim();
  if (typeof role === 'string' && Object.keys(Role).includes(role.toUpperCase())) data.role = role.toUpperCase();
  if (typeof isActive === 'boolean') data.isActive = isActive;
  if (typeof password === 'string' && password.trim().length > 0) {
    if (password.trim().length < 8) return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
    data.password = await bcrypt.hash(password.trim(), 10);
  }
  if (typeof imageUrl === 'string') data.imageUrl = imageUrl.trim().length > 0 ? imageUrl.trim() : null;

  try {
    const updated = await prisma.users.update({ where: { id }, data });
    return NextResponse.json({ ok: true, id: updated.id });
  } catch (err: any) {
    if (err?.code === 'P2002') return NextResponse.json({ error: 'Email already exists' }, { status: 409 });
    if (err?.code === 'P2025') return NextResponse.json({ error: 'User not found' }, { status: 404 });
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    const current = await getCurrentUser();
    if (!current || current.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'User id is required' }, { status: 400 });
  }

  try {
    await prisma.users.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    if (err?.code === 'P2025') return NextResponse.json({ error: 'User not found' }, { status: 404 });
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 });
  }
}


