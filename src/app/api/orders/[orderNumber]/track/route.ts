import { NextRequest, NextResponse } from 'next/server';
import { advanceOrderTrackingStage, getOrderByNumber } from '@/lib/db-service';
import { recordAdminAuditLog } from '@/lib/v4-db-ops';
import { getSessionUser } from '@/lib/session-helper';
import type { OrderStatus } from '@/types/ecommerce';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { orderNumber } = await params;
  const order = await getOrderByNumber(orderNumber);
  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  if (user.role !== 'ADMIN' && order.userId !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  return NextResponse.json({ order });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { orderNumber } = await params;
  const existing = await getOrderByNumber(orderNumber);
  if (!existing) return NextResponse.json({ error: 'Pesanan tidak ditemukan.' }, { status: 404 });

  if (user.role !== 'ADMIN' && existing.userId !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  let body: {
    targetStatus?: OrderStatus;
    customMessage?: string;
    customLocation?: string;
    customLat?: number;
    customLng?: number;
  } = {};
  try {
    body = await req.json();
  } catch {}

  const res = await advanceOrderTrackingStage({
    orderNumber,
    targetStatus: body.targetStatus,
    customMessage: body.customMessage,
    customLocation: body.customLocation,
    customLat: typeof body.customLat === 'number' ? body.customLat : undefined,
    customLng: typeof body.customLng === 'number' ? body.customLng : undefined,
  });

  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: 400 });
  }

  if (user.role === 'ADMIN') {
    await recordAdminAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: 'TRACKING_UPDATE',
      entity: 'Order',
      entityId: orderNumber,
      summary: `Memperbarui logistik ${orderNumber} → ${res.order.orderStatus} (${body.customLocation || 'Auto Waypoint'})`,
    });
  }

  return NextResponse.json({ order: res.order });
}
