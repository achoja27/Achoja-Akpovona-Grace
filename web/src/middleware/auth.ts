import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextRequest, NextResponse } from 'next/server';

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req, res });

  // Refresh session if expired
  await supabase.auth.getSession();

  // Get the current session
  const {
    data: { session },
  } = await supabase.auth.getSession();

  // If user is not authenticated and trying to access protected routes
  if (!session) {
    if (req.nextUrl.pathname.startsWith('/chat')) {
      // Redirect to login
      return NextResponse.redirect(new URL('/auth/login', req.url));
    }
  }

  // If user is authenticated and trying to access auth routes
  if (session) {
    if (req.nextUrl.pathname.startsWith('/auth/login')) {
      // Redirect to chat
      return NextResponse.redirect(new URL('/chat', req.url));
    }
  }

  return res;
}

export const config = {
  matcher: ['/chat/:path*', '/auth/login', '/auth/callback'],
};
