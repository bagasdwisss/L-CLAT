import React from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/session-helper';
import { AdminLayoutShell } from '@/components/admin/AdminSidebar';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect('/login?callbackUrl=/admin/dashboard');
  }
  if (user.role !== 'ADMIN') {
    redirect('/?forbidden=admin');
  }

  return (
    <AdminLayoutShell adminName={user.name} adminEmail={user.email}>
      {children}
    </AdminLayoutShell>
  );
}
