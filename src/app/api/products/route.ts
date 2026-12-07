import { NextRequest, NextResponse } from 'next/server';
import {
  adminUpsertProduct,
  listBrands,
  queryCatalogProducts,
  UpsertProductPayload,
} from '@/lib/db-service';
import { recordAdminAuditLog } from '@/lib/v4-db-ops';
import { getSessionUser } from '@/lib/session-helper';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const search = sp.get('search') ?? undefined;
  const brandSlug = sp.get('brand') ?? undefined;
  const category = sp.get('category') ?? undefined;
  const minPrice = sp.get('minPrice') ? Number(sp.get('minPrice')) : undefined;
  const maxPrice = sp.get('maxPrice') ? Number(sp.get('maxPrice')) : undefined;
  const inStockOnly = sp.get('inStock') === 'true';
  const includeInactive = sp.get('includeInactive') === 'true';
  const sort =
    (sp.get('sort') as 'newest' | 'price_asc' | 'price_desc' | 'rating_desc' | null) ??
    'newest';
  const page = sp.get('page') ? Number(sp.get('page')) : 1;
  const pageSize = sp.get('pageSize') ? Number(sp.get('pageSize')) : 12;

  const [catalog, brands] = await Promise.all([
    queryCatalogProducts({
      search,
      brandSlug,
      category,
      minPrice,
      maxPrice,
      inStockOnly,
      sort,
      page,
      pageSize,
      includeInactive,
    }),
    listBrands(),
  ]);

  return NextResponse.json({ ...catalog, brands });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden — Khusus ADMIN @leclat.co.id' }, { status: 403 });
  }

  try {
    const body = (await req.json()) as UpsertProductPayload;
    if (!body.name || !body.brandId || !body.category || !body.variants?.length) {
      return NextResponse.json(
        { error: 'Nama produk, brand, kategori, dan minimal 1 varian wajib diisi.' },
        { status: 400 }
      );
    }
    const product = await adminUpsertProduct(body);
    await recordAdminAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: body.id ? 'UPDATE' : 'CREATE',
      entity: 'Product',
      entityId: product.id,
      summary: `${body.id ? 'Memperbarui' : 'Menambah'} produk "${product.name}" (3D Studio & Full INCI aktif)`,
      after: { name: product.name, category: product.category, variants: product.variants.length },
    });
    return NextResponse.json({ product });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Gagal menyimpan produk.' },
      { status: 500 }
    );
  }
}
