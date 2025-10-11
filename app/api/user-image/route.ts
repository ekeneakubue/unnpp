import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const key = searchParams.get('key');
  if (!key) {
    return NextResponse.json({ error: 'Missing key' }, { status: 400 });
  }

  const base = process.env.USER_IMAGE_BASE_URL;
  if (!base) {
    // Return 404 so the client can fall back to initials without a server error
    return new NextResponse('Not configured', { status: 404 });
  }

  // Encode each path segment so slashes remain as path separators
  const encodedPath = key.split('/').map(encodeURIComponent).join('/');
  const target = `${base.replace(/\/$/, '')}/${encodedPath}`;
  try {
    const upstream = await fetch(target);
    if (!upstream.ok) {
      return new NextResponse('Not Found', { status: 404 });
    }

    // Stream body with original content-type
    const contentType = upstream.headers.get('content-type') || 'application/octet-stream';
    return new NextResponse(upstream.body, { status: 200, headers: { 'content-type': contentType, 'cache-control': 'public, max-age=300' } });
  } catch {
    return new NextResponse('Upstream fetch failed', { status: 404 });
  }
}


