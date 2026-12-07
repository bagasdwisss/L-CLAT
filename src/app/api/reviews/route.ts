import { NextRequest, NextResponse } from 'next/server';
import { submitVerifiedReview } from '@/lib/db-service';
import { listAllReviewsAdmin, moderateReviewAdmin } from '@/lib/v4-db-ops';
import { getSessionUser } from '@/lib/session-helper';

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden — Khusus ADMIN' }, { status: 403 });
  }
  const reviews = await listAllReviewsAdmin();
  return NextResponse.json({ reviews });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = (await req.json()) as {
    orderNumber?: string;
    productId?: string;
    rating?: number;
    comment?: string;
  };

  if (!body.orderNumber || !body.productId || !body.comment?.trim()) {
    return NextResponse.json({ error: 'Lengkapi rating dan komentar ulasan.' }, { status: 400 });
  }

  const res = await submitVerifiedReview({
    userId: user.id,
    userName: user.name,
    orderNumber: body.orderNumber,
    productId: body.productId,
    rating: Number(body.rating ?? 5),
    comment: body.comment,
  });

  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden — Khusus ADMIN' }, { status: 403 });
  }

  const body = (await req.json()) as {
    id?: string;
    isFeatured?: boolean;
    isHidden?: boolean;
    conciergeReply?: string;
  };
  if (!body.id) {
    return NextResponse.json({ error: 'ID ulasan wajib diisi.' }, { status: 400 });
  }

  await moderateReviewAdmin(
    {
      id: body.id,
      isFeatured: body.isFeatured,
      isHidden: body.isHidden,
      conciergeReply: body.conciergeReply,
    },
    { id: user.id, email: user.email }
  );
  return NextResponse.json({ ok: true });
}
