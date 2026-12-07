import { NextRequest, NextResponse } from 'next/server';
import { listBrands } from '@/lib/db-service';
import { deleteBrandAdmin, upsertBrandAdmin } from '@/lib/v4-db-ops';
import { getSessionUser } from '@/lib/session-helper';

export async function GET() {
  const brands = await listBrands();
  return NextResponse.json({ brands });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden — Khusus ADMIN' }, { status: 403 });
  }
  const body = (await req.json()) as {
    id?: string;
    name?: string;
    country?: string;
    description?: string;
    logoUrl?: string | null;
    accentColor?: string;
    showOnHomepage?: boolean;
  };
  if (!body.name?.trim() || !body.country?.trim()) {
    return NextResponse.json({ error: 'Nama Maison dan negara asal wajib diisi.' }, { status: 400 });
  }
  const brand = await upsertBrandAdmin(
    {
      id: body.id,
      name: body.name.trim(),
      country: body.country.trim(),
      description: body.description?.trim() || '',
      logoUrl: body.logoUrl ?? null,
      accentColor: body.accentColor || '#C5A059',
      showOnHomepage: body.showOnHomepage ?? true,
    },
    { id: user.id, email: user.email }
  );
  return NextResponse.json({ brand });
}

export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden — Khusus ADMIN' }, { status: 403 });
  }
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing brand id' }, { status: 400 });
  await deleteBrandAdmin(id, { id: user.id, email: user.email });
  return NextResponse.json({ ok: true });
}
