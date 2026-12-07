import { NextRequest, NextResponse } from 'next/server';
import { createUserAddress, getUserAddresses } from '@/lib/db-service';
import { getSessionUser } from '@/lib/session-helper';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ addresses: [] }, { status: 401 });
  const addresses = await getUserAddresses(user.id);
  return NextResponse.json({ addresses });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = (await req.json()) as {
    label: string;
    recipientName: string;
    phone: string;
    fullAddress: string;
    city: string;
    postalCode: string;
    latitude: number;
    longitude: number;
    isDefault?: boolean;
  };

  if (!body.recipientName || !body.fullAddress || !body.city) {
    return NextResponse.json({ error: 'Lengkapi data penerima dan alamat.' }, { status: 400 });
  }

  const created = await createUserAddress(user.id, {
    label: body.label || 'Rumah',
    recipientName: body.recipientName,
    phone: body.phone || '-',
    fullAddress: body.fullAddress,
    city: body.city,
    postalCode: body.postalCode || '12190',
    latitude: Number(body.latitude ?? -6.2655),
    longitude: Number(body.longitude ?? 106.7843),
    isDefault: Boolean(body.isDefault),
  });

  const addresses = await getUserAddresses(user.id);
  return NextResponse.json({ address: created, addresses });
}
