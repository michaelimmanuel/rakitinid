import { NextRequest, NextResponse } from 'next/server';
import { isValidSessionToken } from '@/lib/auth';

// API calls the public site makes without logging in.
function isPublicApi(method: string, pathname: string) {
  if (method === 'POST') return pathname === '/api/admin/login' || pathname === '/api/builds' || pathname === '/api/advisor';
  if (method !== 'GET' && method !== 'HEAD') return false;
  // Builds (cost data), service invoices and the S3 debug route are admin-only even for reads.
  return !/^\/api\/(builds|service|test-s3)(\/|$)/.test(pathname);
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (isValidSessionToken(req.cookies.get('token')?.value)) return NextResponse.next();

  if (pathname.startsWith('/api/')) {
    return isPublicApi(req.method, pathname)
      ? NextResponse.next()
      : NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (pathname === '/admin/login') return NextResponse.next();
  return NextResponse.redirect(new URL('/admin/login', req.url));
}

export const config = {
  matcher: ['/admin/:path*', '/api/:path*'],
};
