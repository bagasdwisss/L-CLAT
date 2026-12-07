import { NextRequest, NextResponse } from 'next/server';
import { queryCatalogProducts } from '@/lib/db-service';

export async function GET(req: NextRequest) {
  const code = (req.nextUrl.searchParams.get('code') ?? '').trim().toUpperCase();
  const catalog = await queryCatalogProducts({ pageSize: 200 });

  const sampleSkus = catalog.products
    .slice(0, 5)
    .map((p) => p.variants[0]?.sku)
    .filter((x): x is string => Boolean(x));

  if (!code) {
    return NextResponse.json({ sampleSkus });
  }

  // Dynamic match against live database SKUs, BPOM numbers, or Brand SKU prefix
  let matchedProduct = catalog.products.find(
    (p) =>
      p.bpomNumber.toUpperCase() === code ||
      p.variants.some((v) => v.sku.toUpperCase() === code)
  );

  let matchedVariant = matchedProduct?.variants.find(
    (v) => v.sku.toUpperCase() === code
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

  return NextResponse.json({
    isValid: true,
    code,
    sampleSkus,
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
      productionDate: 'Juni 2026',
      expiryDate: 'Juni 2029 (36M Unopened • 12M PAO)',
    },
  });
}
