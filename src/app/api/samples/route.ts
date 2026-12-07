import { NextRequest, NextResponse } from 'next/server';
import {
  deleteDeluxeSample,
  listDeluxeSamples,
  upsertDeluxeSample,
} from '@/lib/v4-db-ops';
import { getSessionUser } from '@/lib/session-helper';

export async function GET(req: NextRequest) {
  const onlyActive = req.nextUrl.searchParams.get('active') === 'true';
  const samples = await listDeluxeSamples(onlyActive);
  return NextResponse.json({ samples });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden — Khusus ADMIN' }, { status: 403 });
  }
  const body = (await req.json()) as {
    id?: string;
    brand?: string;
    name?: string;
    sizeLabel?: string;
    stock?: number;
    isActive?: boolean;
  };
  if (!body.brand?.trim() || !body.name?.trim()) {
    return NextResponse.json({ error: 'Brand dan nama sampel wajib diisi.' }, { status: 400 });
  }
  const sample = await upsertDeluxeSample(
    {
      id: body.id,
      brand: body.brand.trim(),
      name: body.name.trim(),
      sizeLabel: body.sizeLabel?.trim() || '5ml',
      stock: Math.max(0, Number(body.stock ?? 10)),
      isActive: body.isActive ?? true,
    },
    { id: user.id, email: user.email }
  );
  return NextResponse.json({ sample });
}

export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden — Khusus ADMIN' }, { status: 403 });
  }
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing sample id' }, { status: 400 });
  await deleteDeluxeSample(id, { id: user.id, email: user.email });
  return NextResponse.json({ ok: true });
}
