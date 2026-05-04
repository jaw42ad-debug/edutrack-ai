import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const role = (req.nextauth.token as any)?.role;

    // Role-based route protection
    if (pathname.startsWith('/admin') && role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/login', req.url));
    }
    if (pathname.startsWith('/student') && role !== 'STUDENT' && role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/login', req.url));
    }
    if (pathname.startsWith('/parent') && role !== 'PARENT' && role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/login', req.url));
    }
    if (pathname.startsWith('/authority') && role !== 'AUTHORITY' && role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/login', req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: ['/admin/:path*', '/student/:path*', '/parent/:path*', '/authority/:path*', '/onboarding'],
};
