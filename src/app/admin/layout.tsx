import React from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/session-helper';
import { AdminSidebar } from '@/components/admin/AdminSidebar';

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
    <div className="flex min-h-dvh flex-col lg:flex-row bg-[#FAF8F5]">
      <AdminSidebar adminName={user.name} adminEmail={user.email} />
      <div className="flex-1 overflow-x-hidden p-4 sm:p-8">{children}</div>
    </div>
  );
}
