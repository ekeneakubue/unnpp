import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const list = await prisma.companies.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return NextResponse.json({ ok: true, companies: list });
  } catch (err: unknown) {
    const code = err && typeof err === 'object' && 'code' in err ? err.code : undefined;
    const message = err && typeof err === 'object' && 'message' in err ? err.message : undefined;
    console.error('GET /api/companies failed', code, message);
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ ok: false, error: 'Failed to fetch companies', message: errorMessage }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { name, email, phone } = (body as Record<string, unknown>) ?? {};

  if (typeof name !== 'string' || name.trim().length === 0) {
    return NextResponse.json({ error: 'Name is required' }, { status: 400 });
  }
  if (email && (typeof email !== 'string' || !/.+@.+\..+/.test(email))) {
    return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
  }
  if (phone && typeof phone !== 'string') {
    return NextResponse.json({ error: 'Phone must be a string' }, { status: 400 });
  }
  

  try {
    const created = await prisma.companies.create({
      data: {
        name: name.trim(),
        email: email && typeof email === 'string' ? email.toLowerCase().trim() : null,
        phone: typeof phone === 'string' ? phone : null,
      },
      select: { id: true },
    });
    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
  } catch (err: unknown) {
    const code = err && typeof err === 'object' && 'code' in err ? err.code : undefined;
    const message = err && typeof err === 'object' && 'message' in err ? err.message : undefined;
    console.error('POST /api/companies failed', code, message);
    if (err && typeof err === 'object' && 'code' in err && err.code === 'P2021') return NextResponse.json({ error: 'Database not migrated: missing table. Run prisma migrate.' }, { status: 500 });
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: 'Failed to create company', message: errorMessage }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { id, name, email, phone } = (body as Record<string, unknown>) ?? {};

  if (typeof id !== 'string' || id.trim().length === 0) {
    return NextResponse.json({ error: 'Id is required' }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (typeof name === 'string' && name.trim().length > 0) data.name = name.trim();
  if (typeof email === 'string') data.email = email.toLowerCase().trim();
  if (typeof phone === 'string') data.phone = phone;
  

  try {
    const updated = await prisma.companies.update({ where: { id }, data, select: { id: true } });
    return NextResponse.json({ ok: true, id: updated.id });
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'code' in err && err.code === 'P2025') return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ error: 'Failed to update company' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Id is required' }, { status: 400 });
  try {
    await prisma.companies.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'code' in err && err.code === 'P2025') return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ error: 'Failed to delete company' }, { status: 500 });
  }
}


