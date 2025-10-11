import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const list = await prisma.companies.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        projectTitle: true,
        email: true,
        phone: true,
        website: true,
        ppSupervisorName: true,
        awardLetterUrl: true,
        acceptanceLetterUrl: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return NextResponse.json({ ok: true, companies: list });
  } catch (err: any) {
    console.error('GET /api/companies failed', err?.code, err?.message);
    return NextResponse.json({ ok: false, error: 'Failed to fetch companies', code: err?.code ?? null, message: err?.message ?? null }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { name, projectTitle, email, phone, website, ppSupervisorId, ppSupervisorName: providedSupervisorName, awardLetterUrl, acceptanceLetterUrl } = body ?? {};

  if (typeof name !== 'string' || name.trim().length === 0) {
    return NextResponse.json({ error: 'Name is required' }, { status: 400 });
  }
  if (email && (typeof email !== 'string' || !/.+@.+\..+/.test(email))) {
    return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
  }
  if (phone && typeof phone !== 'string') {
    return NextResponse.json({ error: 'Phone must be a string' }, { status: 400 });
  }
  if (projectTitle && typeof projectTitle !== 'string') {
    return NextResponse.json({ error: 'projectTitle must be a string' }, { status: 400 });
  }
  if (website && typeof website !== 'string') {
    return NextResponse.json({ error: 'Website must be a string' }, { status: 400 });
  }
  if (ppSupervisorId && typeof ppSupervisorId !== 'string') {
    return NextResponse.json({ error: 'ppSupervisorId must be a string' }, { status: 400 });
  }

  try {
    // For now we store supervisor display name in ppSupervisorName
    let ppSupervisorName: string | null = providedSupervisorName ?? null;
    if (!ppSupervisorName && ppSupervisorId) {
      const found = await prisma.ppSupervisors.findUnique({ where: { id: ppSupervisorId }, select: { name: true } });
      ppSupervisorName = found?.name ?? null;
    }

    const created = await prisma.companies.create({
      data: {
        name: name.trim(),
        projectTitle: projectTitle ?? null,
        email: email ? email.toLowerCase().trim() : null,
        phone: phone ?? null,
        website: website ?? null,
        ppSupervisorName,
        awardLetterUrl: awardLetterUrl ?? null,
        acceptanceLetterUrl: acceptanceLetterUrl ?? null,
      },
      select: { id: true },
    });
    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
  } catch (err: any) {
    console.error('POST /api/companies failed', err?.code, err?.message);
    if (err?.code === 'P2021') return NextResponse.json({ error: 'Database not migrated: missing table. Run prisma migrate.', code: err?.code, message: err?.message }, { status: 500 });
    return NextResponse.json({ error: 'Failed to create company', code: err?.code ?? null, message: err?.message ?? null }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { id, name, projectTitle, email, phone, website, ppSupervisorId, ppSupervisorName: providedSupervisorName, awardLetterUrl, acceptanceLetterUrl } = body ?? {};

  if (typeof id !== 'string' || id.trim().length === 0) {
    return NextResponse.json({ error: 'Id is required' }, { status: 400 });
  }

  const data: any = {};
  if (typeof name === 'string') data.name = name.trim().length > 0 ? name.trim() : null;
  if (typeof projectTitle === 'string') data.projectTitle = projectTitle;
  if (typeof email === 'string') data.email = email.toLowerCase().trim();
  if (typeof phone === 'string') data.phone = phone;
  if (typeof website === 'string') data.website = website;
  if (typeof awardLetterUrl === 'string') data.awardLetterUrl = awardLetterUrl;
  if (typeof acceptanceLetterUrl === 'string') data.acceptanceLetterUrl = acceptanceLetterUrl;
  if (typeof providedSupervisorName === 'string') data.ppSupervisorName = providedSupervisorName;
  else if (typeof ppSupervisorId === 'string') {
    const found = await prisma.ppSupervisors.findUnique({ where: { id: ppSupervisorId }, select: { name: true } });
    data.ppSupervisorName = found?.name ?? null;
  }

  try {
    const updated = await prisma.companies.update({ where: { id }, data, select: { id: true } });
    return NextResponse.json({ ok: true, id: updated.id });
  } catch (err: any) {
    if (err?.code === 'P2025') return NextResponse.json({ error: 'Not found' }, { status: 404 });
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
  } catch (err: any) {
    if (err?.code === 'P2025') return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ error: 'Failed to delete company' }, { status: 500 });
  }
}


