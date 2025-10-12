import { NextResponse, type NextRequest } from 'next/server';
import { cookies } from 'next/headers';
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
    const cookieStore = await cookies();
    const userId = cookieStore.get('userId')?.value;
    const role = cookieStore.get('role')?.value as any;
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


