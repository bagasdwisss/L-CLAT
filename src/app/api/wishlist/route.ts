import { NextRequest, NextResponse } from 'next/server';
import { getUserWishlistProducts, toggleWishlistProduct } from '@/lib/db-service';
import { getSessionUser } from '@/lib/session-helper';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ products: [], productIds: [] });
  const products = await getUserWishlistProducts(user.id);
  return NextResponse.json({
    products,
    productIds: products.map((p) => p.id),
  });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Silakan login terlebih dahulu.' }, { status: 401 });
  }
  const body = (await req.json()) as { productId?: string };
  if (!body.productId) {
    return NextResponse.json({ error: 'Product ID wajib diisi.' }, { status: 400 });
  }
  const result = await toggleWishlistProduct(user.id, body.productId);
  return NextResponse.json(result);
}
