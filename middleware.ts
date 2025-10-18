import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';

export async function middleware(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  const { pathname } = request.nextUrl;

  // Public routes that don't require authentication
  const publicRoutes = [
    '/',
    '/sign-in',
    '/sign-up',
    '/api/auth',
    '/api/webhook',
    '/docs',
    '/privacy',
    '/terms',
    '/about',
    '/contact',
  ];

  // Protected routes that require authentication
  const protectedRoutes = [
    '/dashboard',
    '/profile',
    '/projects',
    '/messages',
    '/admin',
    '/professional',
    '/client',
  ];

  // Admin-only routes
  const adminRoutes = [
    '/admin',
  ];

  // Professional-only routes
  const professionalRoutes = [
    '/professional/dashboard',
    '/professional/profile',
    '/professional/projects',
    '/professional/bids',
  ];

  // Client-only routes
  const clientRoutes = [
    '/client/dashboard',
    '/client/projects',
    '/client/messages',
  ];

  // Check if current path is public
  if (publicRoutes.some(route => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  // Redirect to sign-in if trying to access protected routes without session
  if (!session && protectedRoutes.some(route => pathname.startsWith(route))) {
    const signInUrl = new URL('/sign-in', request.url);
    signInUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(signInUrl);
  }

  // If user is authenticated, check role-based access
  if (session) {
    const user = session.user;
    const userRole = user.role;

    // Redirect based on role for dashboard access
    if (pathname === '/dashboard') {
      switch (userRole) {
        case 'admin':
          return NextResponse.redirect(new URL('/admin/dashboard', request.url));
        case 'professional':
          return NextResponse.redirect(new URL('/professional/dashboard', request.url));
        case 'client':
          return NextResponse.redirect(new URL('/client/dashboard', request.url));
        default:
          return NextResponse.redirect(new URL('/client/dashboard', request.url));
      }
    }

    // Admin routes access control
    if (adminRoutes.some(route => pathname.startsWith(route)) && userRole !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    // Professional routes access control
    if (professionalRoutes.some(route => pathname.startsWith(route)) && 
        userRole !== 'professional' && userRole !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    // Client routes access control
    if (clientRoutes.some(route => pathname.startsWith(route)) && 
        userRole !== 'client' && userRole !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    // KYC verification check for professionals
    if (userRole === 'professional' && pathname.startsWith('/professional') && 
        pathname !== '/professional/onboarding') {
      if (user.kycStatus !== 'verified') {
        return NextResponse.redirect(new URL('/professional/onboarding', request.url));
      }
    }

    // Redirect authenticated users away from auth pages
    if (pathname === '/sign-in' || pathname === '/sign-up') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public (public files)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|public).*)',
  ],
};