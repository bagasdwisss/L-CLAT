import { NextRequest, NextResponse } from 'next/server';
import {
  adminListAllOrders,
  createCheckoutOrder,
  listUserOrders,
} from '@/lib/db-service';
import { getStoreSettings } from '@/lib/v4-db-ops';
import { getSessionUser } from '@/lib/session-helper';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ orders: [] }, { status: 401 });

  const orders =
    user.role === 'ADMIN' ? await adminListAllOrders() : await listUserOrders(user.id);
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Silakan login terlebih dahulu.' }, { status: 401 });

  const body = (await req.json()) as {
    addressId: string;
    courierName: string;
    shippingCost: number;
    voucherCode?: string;
    paymentMethod: string;
    giftWrap: boolean;
    giftNote?: string;
    selectedSamples: string[];
  };

  const settings = await getStoreSettings();

  const res = await createCheckoutOrder({
    userId: user.id,
    userEmail: user.email,
    addressId: body.addressId,
    courierName: body.courierName || settings.couriers[0]?.name || "L'ÉCLAT White-Glove Courier",
    shippingCost: Number(body.shippingCost ?? 0),
    insuranceRate: settings.insuranceRate,
    voucherCode: body.voucherCode,
    paymentMethod: body.paymentMethod || 'BCA Virtual Account',
    giftWrap: Boolean(body.giftWrap),
    giftNote: body.giftNote,
    selectedSamples: Array.isArray(body.selectedSamples) ? body.selectedSamples : [],
  });

  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: 400 });
  }
  return NextResponse.json({ order: res.order }, { status: 201 });
}
