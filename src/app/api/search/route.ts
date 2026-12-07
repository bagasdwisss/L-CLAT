import { NextRequest, NextResponse } from 'next/server';
import { searchCatalogWithInci } from '@/lib/v4-db-ops';

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q') ?? '';
  const products = await searchCatalogWithInci(q);
  return NextResponse.json({ products });
}
