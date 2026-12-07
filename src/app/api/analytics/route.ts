import { NextRequest, NextResponse } from 'next/server';
import { getAdminAnalytics } from '@/lib/db-service';
import { getSessionUser } from '@/lib/session-helper';

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden — Khusus ADMIN' }, { status: 403 });
  }
  const rangeParam = req.nextUrl.searchParams.get('range');
  const range: 'today' | '7d' | '30d' | 'all' =
    rangeParam === 'today' || rangeParam === '7d' || rangeParam === '30d' ? rangeParam : 'all';
  const analytics = await getAdminAnalytics(range);
  return NextResponse.json({ analytics });
}
