import type { NextAuthConfig } from 'next-auth';
import { NextResponse } from 'next/server';
import type { UserRole } from '@/types/ecommerce';

export const AUTH_FALLBACK_SECRET =
  process.env.AUTH_SECRET || 'leclat-atelier-scbd-luxury-secret-key-2026-production';

export const authConfig: NextAuthConfig = {
  secret: AUTH_FALLBACK_SECRET,
  trustHost: true,
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
  },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = ((user as { role?: UserRole }).role ?? 'BUYER') as UserRole;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string; role?: UserRole }).id = token.id as string;
        (session.user as { id?: string; role?: UserRole }).role =
          (token.role as UserRole) ?? 'BUYER';
      }
      return session;
    },
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      const isLoggedIn = Boolean(auth?.user);
      const role = (auth?.user as { role?: UserRole } | undefined)?.role;

      // 1. Strict ADMIN guard for /admin/* (@leclat.co.id role ADMIN only)
      if (pathname.startsWith('/admin')) {
        if (!isLoggedIn) {
          return false; // Redirects to /login?callbackUrl=...
        }
        if (role !== 'ADMIN') {
          return NextResponse.redirect(new URL('/?forbidden=admin', request.nextUrl));
        }
        return true;
      }

      // 2. Mandatory Login Gate for shopping & account routes
      if (
        pathname.startsWith('/cart') ||
        pathname.startsWith('/checkout') ||
        pathname.startsWith('/orders') ||
        pathname.startsWith('/account')
      ) {
        if (!isLoggedIn) {
          return false; // Redirects to /login?callbackUrl=...
        }
        return true;
      }

      return true;
    },
  },
};
