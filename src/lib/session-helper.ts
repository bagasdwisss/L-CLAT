import { auth } from '@/auth';
import type { UserRole } from '@/types/ecommerce';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth();
  if (!session?.user?.email) return null;
  const u = session.user as { id?: string; name?: string | null; email: string; role?: UserRole };
  return {
    id: u.id ?? u.email,
    name: u.name ?? 'Pelanggan L’ÉCLAT',
    email: u.email,
    role: u.role ?? 'BUYER',
  };
}
