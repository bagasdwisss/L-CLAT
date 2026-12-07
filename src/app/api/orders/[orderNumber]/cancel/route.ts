import { NextRequest, NextResponse } from 'next/server';
import { cancelAndRestockOrderAdmin } from '@/lib/v4-db-ops';
import { getSessionUser } from '@/lib/session-helper';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden — Khusus ADMIN' }, { status: 403 });
  }
  const { orderNumber } = await params;
  let reason = 'Permintaan pembatalan pelanggan / penyesuaian operasional Atelier';
  try {
    const body = (await req.json()) as { reason?: string };
    if (body.reason?.trim()) reason = body.reason.trim();
  } catch {}

  const res = await cancelAndRestockOrderAdmin(orderNumber, reason, {
    id: user.id,
    email: user.email,
  });
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
