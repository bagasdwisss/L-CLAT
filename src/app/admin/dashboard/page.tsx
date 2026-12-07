import React from 'react';
import { getAdminAnalytics } from '@/lib/db-service';
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const analytics = await getAdminAnalytics('all');
  return <AdminDashboardClient initialData={analytics} />;
}
