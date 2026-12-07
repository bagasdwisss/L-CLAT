import { NextRequest, NextResponse } from 'next/server';
import { queryCatalogProducts } from '@/lib/db-service';
import {
  addInventoryBatchAndStock,
  bulkUpdateVariantsInline,
  listInventoryBatches,
  listStockMovements,
} from '@/lib/v4-db-ops';
import { getSessionUser } from '@/lib/session-helper';

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden — Khusus ADMIN' }, { status: 403 });
  }
  const [batches, movements, catalog] = await Promise.all([
    listInventoryBatches(),
    listStockMovements(80),
    queryCatalogProducts({ pageSize: 200, includeInactive: true }),
  ]);

  const variants = catalog.products.flatMap((p) =>
    p.variants.map((v) => ({
      id: v.id,
      productId: p.id,
      productName: p.name,
      brandName: p.brandName,
      sizeLabel: v.sizeLabel,
      sku: v.sku,
      priceIdr: v.priceIdr,
      stock: v.stock,
      bpomNumber: p.bpomNumber,
    }))
  );

  return NextResponse.json({ batches, movements, variants });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden — Khusus ADMIN' }, { status: 403 });
  }
  const body = (await req.json()) as {
    action?: 'add_batch' | 'bulk';
    variantId?: string;
    batchCode?: string;
    manufacturedAt?: string;
    expiresAt?: string;
    quantity?: number;
    vaultLocation?: string;
    reason?: string;
    updates?: { variantId: string; priceIdr: number; stock: number; reason?: string }[];
  };

  if (body.action === 'bulk' && Array.isArray(body.updates)) {
    const updatedCount = await bulkUpdateVariantsInline(body.updates, {
      id: user.id,
      email: user.email,
    });
    return NextResponse.json({ ok: true, updatedCount });
  }

  if (!body.variantId || !body.batchCode || !body.manufacturedAt || !body.expiresAt) {
    return NextResponse.json(
      { error: 'SKU varian, kode batch, tanggal produksi, dan kadaluarsa wajib diisi.' },
      { status: 400 }
    );
  }

  const batch = await addInventoryBatchAndStock(
    {
      variantId: body.variantId,
      batchCode: body.batchCode,
      manufacturedAt: body.manufacturedAt,
      expiresAt: body.expiresAt,
      quantity: Math.max(1, Number(body.quantity ?? 1)),
      vaultLocation: body.vaultLocation,
      reason: body.reason,
    },
    { id: user.id, email: user.email }
  );
  return NextResponse.json({ batch }, { status: 201 });
}
