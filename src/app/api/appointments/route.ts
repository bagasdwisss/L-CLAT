import { NextRequest, NextResponse } from 'next/server';
import {
  createAtelierAppointment,
  listAtelierAppointments,
  updateAppointmentStatusAdmin,
} from '@/lib/v4-db-ops';
import { getSessionUser } from '@/lib/session-helper';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ appointments: [] });
  const appointments =
    user.role === 'ADMIN'
      ? await listAtelierAppointments()
      : await listAtelierAppointments(user.email);
  return NextResponse.json({ appointments });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  const body = (await req.json()) as {
    customerName?: string;
    customerEmail?: string;
    phone?: string;
    sessionType?: 'SCBD_PRIVATE' | 'VIDEO_CONCIERGE';
    preferredDate?: string;
    preferredTime?: string;
    skinConcern?: string;
  };

  const customerName = body.customerName?.trim() || user?.name;
  const customerEmail = body.customerEmail?.trim().toLowerCase() || user?.email;
  if (!customerName || !customerEmail || !body.phone?.trim() || !body.preferredDate || !body.preferredTime) {
    return NextResponse.json(
      { error: 'Mohon lengkapi nama, email, nomor telepon, tanggal, dan jam konsultasi.' },
      { status: 400 }
    );
  }

  const appointment = await createAtelierAppointment({
    userId: user?.id ?? null,
    customerName,
    customerEmail,
    phone: body.phone.trim(),
    sessionType: body.sessionType === 'VIDEO_CONCIERGE' ? 'VIDEO_CONCIERGE' : 'SCBD_PRIVATE',
    preferredDate: body.preferredDate,
    preferredTime: body.preferredTime,
    skinConcern: body.skinConcern?.trim() || 'Konsultasi Ritual Anti-Aging & Cellular Barrier',
  });
  return NextResponse.json({ appointment }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden — Khusus ADMIN' }, { status: 403 });
  }
  const body = (await req.json()) as {
    id?: string;
    status?: 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  };
  if (!body.id || !body.status) {
    return NextResponse.json({ error: 'ID dan status reservasi wajib diisi.' }, { status: 400 });
  }
  await updateAppointmentStatusAdmin(body.id, body.status, {
    id: user.id,
    email: user.email,
  });
  return NextResponse.json({ ok: true });
}
