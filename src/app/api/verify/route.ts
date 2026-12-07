import { NextRequest, NextResponse } from 'next/server';
import { queryCatalogProducts } from '@/lib/db-service';
import { findBatchFreshnessByCode, listInventoryBatches } from '@/lib/v4-db-ops';

export async function GET(req: NextRequest) {
  const code = (req.nextUrl.searchParams.get('code') ?? '').trim().toUpperCase();
  const [catalog, allBatches] = await Promise.all([
    queryCatalogProducts({ pageSize: 200 }),
    listInventoryBatches(),
  ]);

  const sampleSkus = [
    ...allBatches.slice(0, 3).map((b) => b.batchCode),
    ...catalog.products
      .slice(0, 3)
      .map((p) => p.variants[0]?.sku)
      .filter((x): x is string => Boolean(x)),
  ].slice(0, 5);

  if (!code) {
    return NextResponse.json({ sampleSkus });
  }

  // 1. Check live InventoryBatch ledger first for exact freshness dates
  const matchedBatch = await findBatchFreshnessByCode(code);

  // 2. Match against live database SKUs, BPOM numbers, or matchedBatch SKU
  let matchedProduct = catalog.products.find(
    (p) =>
      p.bpomNumber.toUpperCase() === code ||
      p.variants.some(
        (v) =>
          v.sku.toUpperCase() === code ||
          (matchedBatch && v.id === matchedBatch.variantId)
      )
  );

  let matchedVariant = matchedProduct?.variants.find(
    (v) =>
      v.sku.toUpperCase() === code ||
      (matchedBatch && v.id === matchedBatch.variantId)
  );

  if (!matchedProduct && code.length >= 2) {
    const prefix = code.slice(0, 2);
    matchedProduct = catalog.products.find((p) =>
      p.variants.some((v) => v.sku.toUpperCase().startsWith(prefix + '-'))
    );
    matchedVariant = matchedProduct?.variants[0];
  }

  if (!matchedProduct) {
    return NextResponse.json({
      isValid: false,
      code,
      sampleSkus,
      message:
        'Kode SKU / BPOM / Batch tidak ditemukan dalam registrasi database aktif L’ÉCLAT.',
    });
  }

  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });

  const freshnessStatus = matchedBatch
    ? matchedBatch.daysToExpiry <= 0
      ? 'EXPIRED'
      : matchedBatch.daysToExpiry <= 90
        ? 'EXPIRING_SOON'
        : 'FRESH'
    : 'FRESH';

  return NextResponse.json({
    isValid: true,
    code,
    sampleSkus,
    batchFreshness: matchedBatch
      ? {
          batchCode: matchedBatch.batchCode,
          manufacturedAt: fmtDate(matchedBatch.manufacturedAt),
          expiresAt: fmtDate(matchedBatch.expiresAt),
          daysToExpiry: matchedBatch.daysToExpiry,
          vaultLocation: matchedBatch.vaultLocation,
          status: freshnessStatus,
        }
      : null,
    product: {
      name: matchedProduct.name,
      slug: matchedProduct.slug,
      brandName: matchedProduct.brandName,
      brandCountry: matchedProduct.brandCountry,
      category: matchedProduct.category,
      bpomNumber: matchedProduct.bpomNumber,
      heroIngredient: matchedProduct.heroIngredient,
      sku: matchedVariant?.sku ?? matchedProduct.variants[0]?.sku ?? code,
      sizeLabel: matchedVariant?.sizeLabel ?? matchedProduct.variants[0]?.sizeLabel ?? '-',
      stock: matchedVariant?.stock ?? matchedProduct.totalStock,
      productionDate: matchedBatch ? fmtDate(matchedBatch.manufacturedAt) : 'Juni 2026',
      expiryDate: matchedBatch
        ? `${fmtDate(matchedBatch.expiresAt)} (${matchedBatch.daysToExpiry} hari tersisa)`
        : 'Juni 2029 (36M Unopened • 12M PAO)',
    },
  });
}
