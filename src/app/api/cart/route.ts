import { NextRequest, NextResponse } from 'next/server';
import { getUserCart, mutateCartItem } from '@/lib/db-service';
import { getSessionUser } from '@/lib/session-helper';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ items: [] });
  const items = await getUserCart(user.id);
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Silakan login terlebih dahulu.' }, { status: 401 });
  }

  const body = (await req.json()) as {
    variantId?: string;
    quantity?: number;
    mode?: 'add' | 'set';
    engravingText?: string | null;
  };
  if (!body.variantId) {
    return NextResponse.json({ error: 'Variant ID wajib diisi.' }, { status: 400 });
  }

  const cleanEngraving =
    typeof body.engravingText === 'string'
      ? body.engravingText.trim().slice(0, 12).toUpperCase() || null
      : body.engravingText;

  const res = await mutateCartItem(
    user.id,
    body.variantId,
    Number(body.quantity ?? 1),
    body.mode ?? 'add',
    cleanEngraving
  );

  if (!res.ok) {
    return NextResponse.json({ error: res.error, items: res.cart }, { status: 400 });
  }
  return NextResponse.json({ items: res.cart });
}
