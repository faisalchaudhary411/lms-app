import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    const role = (req.nextauth.token as any)?.role;
    const path = req.nextUrl.pathname;
    const isApi = path.startsWith('/api/');
    const needsAdmin = path.startsWith('/admin') || path.startsWith('/api/admin');
    const needsInstructor = path.startsWith('/instructor') || path.startsWith('/api/instructor');
    const deny = () =>
      isApi
        ? NextResponse.json({ error: 'Forbidden' }, { status: 403 })
        : NextResponse.redirect(new URL('/dashboard', req.url));
    if (needsAdmin && role !== 'ADMIN') return deny();
    if (needsInstructor && role !== 'INSTRUCTOR' && role !== 'ADMIN') return deny();
    return NextResponse.next();
  },
  { callbacks: { authorized: ({ token }) => !!token }, pages: { signIn: '/auth/login' } }
);

export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*', '/instructor/:path*', '/enterprise/dashboard', '/api/admin/:path*', '/api/instructor/:path*'],
};
