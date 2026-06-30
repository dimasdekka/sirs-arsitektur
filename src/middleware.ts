import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const sessionCookie = request.cookies.get('simrs_session')?.value;
  const { pathname } = request.nextUrl;

  // Let public resources, api routes, login page pass
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon.ico') ||
    pathname.startsWith('/api/login') ||
    pathname === '/login'
  ) {
    return NextResponse.next();
  }

  if (!sessionCookie) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Extract session details (basic base64 parse, signature checked on server rendering)
  let user: { role: string } | null = null;
  try {
    const parts = sessionCookie.split('.');
    if (parts.length === 2) {
      const payloadBase64 = parts[0];
      const decodedPayload = atob(payloadBase64);
      user = JSON.parse(decodedPayload);
    }
  } catch (e) {
    console.error('Middleware cookie parse failed:', e);
  }

  if (!user || !user.role) {
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete('simrs_session');
    return response;
  }

  const role = user.role;

  // Root redirect to dashboard
  if (pathname === '/') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // Role Routing Restriction
  if (pathname.startsWith('/pendaftaran') && role !== 'admin_pendaftaran' && role !== 'superadmin') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  if (pathname.startsWith('/rekam-medis') && role !== 'dokter' && role !== 'perawat' && role !== 'superadmin') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  if (pathname.startsWith('/farmasi') && role !== 'apoteker' && role !== 'superadmin') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  if (pathname.startsWith('/billing') && role !== 'kasir' && role !== 'superadmin') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  if (pathname.startsWith('/laporan') && role !== 'manajemen' && role !== 'superadmin') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  if (pathname.startsWith('/admin') && role !== 'superadmin') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api/auth).*)']
};
