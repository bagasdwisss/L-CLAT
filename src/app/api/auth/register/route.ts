import { NextRequest, NextResponse } from 'next/server';
import { registerBuyerAccount } from '@/lib/db-service';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
      phone?: string;
    };

    if (!body.name || !body.email || !body.password) {
      return NextResponse.json(
        { error: 'Nama lengkap, email, dan password wajib diisi.' },
        { status: 400 }
      );
    }

    const res = await registerBuyerAccount({
      name: body.name,
      email: body.email,
      password: body.password,
      phone: body.phone,
    });

    if (!res.ok) {
      return NextResponse.json({ error: res.error }, { status: 400 });
    }

    return NextResponse.json({ user: res.user }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Gagal memproses pendaftaran akun.' },
      { status: 500 }
    );
  }
}
