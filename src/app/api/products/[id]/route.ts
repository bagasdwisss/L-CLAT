import { NextRequest, NextResponse } from 'next/server';
import { adminDeleteProduct } from '@/lib/db-service';
import { getSessionUser } from '@/lib/session-helper';

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden — Khusus ADMIN' }, { status: 403 });
  }
  const { id } = await params;
  await adminDeleteProduct(id);
  return NextResponse.json({ ok: true });
}
