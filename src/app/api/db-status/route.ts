import { NextResponse } from 'next/server';
import { getAdminAnalytics } from '@/lib/db-service';
import { hasDatabaseUrl } from '@/lib/prisma';

export async function GET() {
  const analytics = await getAdminAnalytics();
  return NextResponse.json({
    hasDatabaseUrl: hasDatabaseUrl(),
    databaseMode: analytics.databaseMode,
    counts: {
      activeProducts: analytics.activeProductsCount,
      totalSkus: analytics.totalSkusCount,
      totalOrders: analytics.totalOrders,
      totalCustomers: analytics.totalCustomersCount,
    },
  });
}
