import { NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { getSessionUser } from '@/lib/session-helper';

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden — Khusus ADMIN' }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    if (!file) {
      return NextResponse.json({ error: 'Pilih file gambar terlebih dahulu.' }, { status: 400 });
    }

    // Use Vercel Blob when BLOB_READ_WRITE_TOKEN is configured in Vercel
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`products/${Date.now()}-${file.name}`, file, {
        access: 'public',
      });
      return NextResponse.json({ url: blob.url, provider: 'vercel-blob' });
    }

    // Seamless fallback: encode image to inline data URL so Admin upload works out-of-the-box locally & in portfolio demos
    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    const mime = file.type || 'image/png';
    return NextResponse.json({
      url: `data:${mime};base64,${base64}`,
      provider: 'inline-data-url',
    });
  } catch {
    return NextResponse.json({ error: 'Gagal mengunggah gambar.' }, { status: 500 });
  }
}
