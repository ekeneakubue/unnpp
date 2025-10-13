import { NextResponse, type NextRequest } from 'next/server';
import { getDashboardPathForRole } from '@/lib/roles';

export const config = {
  matcher: [
    '/admin-dashboard/:path*',
    '/super-dashboard/:path*',
    '/director-dashboard/:path*',
    '/vc-dashboard/:path*',
    '/bursar-dashboard/:path*',
  ],
};

export async function middleware(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const userId = req.cookies.get('userId')?.value;
    const role = req.cookies.get('role')?.value as unknown as 'ADMIN' | 'SUPER_ADMIN' | 'DIRECTOR' | 'VC' | 'BURSAR' | undefined;
    if (!userId || !role) {
      return NextResponse.redirect(new URL('/login', url));
    }
    // User is authenticated. Optionally, enforce role-to-path mapping.
    const expectedBase = getDashboardPathForRole(role);
    const pathname = url.pathname;
    if (!pathname.startsWith(expectedBase)) {
      return NextResponse.redirect(new URL(expectedBase, url));
    }
    return NextResponse.next();
  } catch {
    // On middleware error, send to login
    return NextResponse.redirect(new URL('/login', req.url));
  }
}


