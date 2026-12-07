import { NextRequest, NextResponse } from 'next/server';
import { validateVoucher } from '@/lib/db-service';
import { getSessionUser } from '@/lib/session-helper';

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  const body = (await req.json()) as { code?: string; subtotal?: number };
  if (!body.code) {
    return NextResponse.json({ error: 'Masukkan kode voucher.' }, { status: 400 });
  }
  const res = await validateVoucher(body.code, Number(body.subtotal ?? 0), user?.email);
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: 400 });
  }
  return NextResponse.json({
    voucher: res.voucher,
    discountAmount: res.discountAmount,
  });
}
