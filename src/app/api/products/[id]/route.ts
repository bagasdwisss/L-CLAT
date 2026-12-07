import { NextRequest, NextResponse } from 'next/server';
import { adminDeleteProduct } from '@/lib/db-service';
import { recordAdminAuditLog } from '@/lib/v4-db-ops';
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
  await recordAdminAuditLog({
    actorId: user.id,
    actorEmail: user.email,
    action: 'DELETE',
    entity: 'Product',
    entityId: id,
    summary: `Menghapus produk #${id} dari katalog`,
  });
  return NextResponse.json({ ok: true });
}
