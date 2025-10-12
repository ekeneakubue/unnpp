import { NextRequest, NextResponse } from 'next/server';
export const runtime = 'nodejs';
import prisma from '@/lib/prisma';
import { promises as fs } from 'fs';
import path from 'path';

export async function GET() {
  try {
    const list = await prisma.projects.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        projectTitle: true,
        awardLetterUrl: true,
        acceptanceLetterUrl: true,
        createdAt: true,
        company: { select: { id: true, name: true } },
        ppSupervisor: { select: { id: true, name: true } },
      },
    });
    return NextResponse.json({ ok: true, projects: list });
  } catch (err: unknown) {
    const code = err && typeof err === 'object' && 'code' in err ? (err as { code?: string }).code : undefined;
    const message = err && typeof err === 'object' && 'message' in err ? (err as { message?: string }).message : undefined;
    console.error('GET /api/projects failed', code, message);
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ ok: false, error: 'Failed to fetch projects', message: errorMessage }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get('content-type') || '';
    if (!contentType.toLowerCase().includes('multipart/form-data')) {
      return NextResponse.json({ error: 'Content-Type must be multipart/form-data' }, { status: 400 });
    }

    const form = await req.formData();
    const companyId = String(form.get('companyId') || '').trim();
    const projectTitle = String(form.get('projectTitle') || '').trim() || null;
    const ppSupervisorIdRaw = form.get('ppSupervisorId');
    const ppSupervisorId = typeof ppSupervisorIdRaw === 'string' && ppSupervisorIdRaw.trim().length > 0 ? ppSupervisorIdRaw.trim() : null;
    const awardFile = form.get('awardLetter');
    const acceptanceFile = form.get('acceptanceLetter');

    if (!companyId) {
      return NextResponse.json({ error: 'companyId is required' }, { status: 400 });
    }

    let awardLetterUrl: string | null = null;
    let acceptanceLetterUrl: string | null = null;

    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'projects');
    await fs.mkdir(uploadDir, { recursive: true }).catch(() => {});

    async function saveFileToUploads(file: unknown): Promise<string | null> {
      if (!(file instanceof File)) return null;
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const orig = file.name || 'file';
      const safeBase = orig.replace(/[^a-zA-Z0-9._-]/g, '_');
      const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}-${safeBase}`;
      const targetPath = path.join(uploadDir, unique);
      await fs.writeFile(targetPath, buffer);
      return `/uploads/projects/${unique}`;
    }

    awardLetterUrl = await saveFileToUploads(awardFile);
    acceptanceLetterUrl = await saveFileToUploads(acceptanceFile);

    // Ensure company exists to avoid FK errors
    const company = await prisma.companies.findUnique({ where: { id: companyId }, select: { id: true } });
    if (!company) {
      return NextResponse.json({ ok: false, error: 'Company not found' }, { status: 400 });
    }

    const created = await prisma.projects.create({
      data: {
        companyId,
        projectTitle,
        ppSupervisorId,
        awardLetterUrl,
        acceptanceLetterUrl,
      },
      select: { id: true },
    });

    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
  } catch (err: unknown) {
    const code = err && typeof err === 'object' && 'code' in err ? (err as { code?: string }).code : undefined;
    const message = err && typeof err === 'object' && 'message' in err ? (err as { message?: string }).message : undefined;
    console.error('POST /api/projects failed', code, message);
    if (code === 'P2021') return NextResponse.json({ ok: false, error: 'Database not migrated: missing projects table. Run prisma db:push', code }, { status: 500 });
    if (code === 'P2003') return NextResponse.json({ ok: false, error: 'Invalid reference (company or supervisor)', code }, { status: 400 });
    return NextResponse.json({ ok: false, error: 'Failed to create project', code, message }, { status: 500 });
  }
}


