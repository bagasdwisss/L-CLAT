import { NextRequest, NextResponse } from 'next/server';
import { simulateOrderPaymentSuccess } from '@/lib/db-service';
import { getSessionUser } from '@/lib/session-helper';

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { orderNumber } = await params;
  const res = await simulateOrderPaymentSuccess(orderNumber);
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: 400 });
  }
  return NextResponse.json({ order: res.order });
}
