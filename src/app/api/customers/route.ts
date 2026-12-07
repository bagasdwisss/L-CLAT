import { NextResponse } from 'next/server';
import { listCustomersCrm } from '@/lib/v4-db-ops';
import { getSessionUser } from '@/lib/session-helper';

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden — Khusus ADMIN' }, { status: 403 });
  }
  const customers = await listCustomersCrm();
  return NextResponse.json({ customers });
}
