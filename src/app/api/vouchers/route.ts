import { NextRequest, NextResponse } from 'next/server';
import {
  adminDeleteVoucher,
  adminUpsertVoucher,
  listVouchers,
} from '@/lib/db-service';
import { getSessionUser } from '@/lib/session-helper';
import type { DiscountType } from '@/types/ecommerce';

export async function GET() {
  const vouchers = await listVouchers();
  return NextResponse.json({ vouchers });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = (await req.json()) as {
    id?: string;
    code: string;
    discountType: DiscountType;
    discountValue: number;
    minPurchase: number;
    maxDiscount?: number | null;
    isActive: boolean;
    expiresAt: string;
  };

  if (!body.code || !body.discountValue) {
    return NextResponse.json({ error: 'Kode dan nilai diskon wajib diisi.' }, { status: 400 });
  }

  const voucher = await adminUpsertVoucher(body);
  return NextResponse.json({ voucher });
}

export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  await adminDeleteVoucher(id);
  return NextResponse.json({ ok: true });
}
