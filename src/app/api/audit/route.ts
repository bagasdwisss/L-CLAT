import { NextResponse } from 'next/server';
import { listAdminAuditLogs, listAdminTeam } from '@/lib/v4-db-ops';
import { getSessionUser } from '@/lib/session-helper';

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden — Khusus ADMIN' }, { status: 403 });
  }
  const [logs, team] = await Promise.all([listAdminAuditLogs(80), listAdminTeam()]);
  return NextResponse.json({ logs, team });
}
