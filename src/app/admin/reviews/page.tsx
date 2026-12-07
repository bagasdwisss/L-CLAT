'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Eye, EyeOff, MessageSquare, Send, Star } from 'lucide-react';
import { useEcommerce } from '@/context/EcommerceProvider';
import type { ReviewDTO } from '@/types/ecommerce';

export default function AdminReviewsModerationPage() {
  const { showToast } = useEcommerce();
  const [reviews, setReviews] = useState<ReviewDTO[]>([]);
  const [replyDraft, setReplyDraft] = useState<Record<string, string>>({});

  const loadReviews = useCallback(async () => {
    const res = await fetch('/api/reviews', { cache: 'no-store' });
    if (res.ok) {
      const d = (await res.json()) as { reviews: ReviewDTO[] };
      setReviews(d.reviews ?? []);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const mutateReview = async (payload: {
    id: string;
    isFeatured?: boolean;
    isHidden?: boolean;
    conciergeReply?: string;
  }) => {
    const res = await fetch('/api/reviews', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      showToast('Moderasi ulasan & balasan Concierge berhasil disimpan!');
      loadReviews();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
          Reputation &amp; Beauty Concierge
        </p>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold">
          Moderasi Ulasan &amp; Balasan Concierge ({reviews.length})
        </h1>
      </div>

      <div className="space-y-4">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className="admin-surface rounded-[24px] bg-white p-5 border border-[#E6E0D6] space-y-3 text-xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#C5A059]">
                  {rev.productName || 'Produk Atelier'}
                </p>
                <p className="font-bold text-sm">
                  {rev.userName} • {'★'.repeat(rev.rating)}
                </p>
                <p className="mt-1 text-[#6E675F] leading-relaxed">{rev.comment}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    mutateReview({ id: rev.id, isFeatured: !rev.isFeatured })
                  }
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-bold border ${
                    rev.isFeatured
                      ? 'bg-[#F7F1E3] text-[#A37B35] border-[#C5A059]'
                      : 'bg-[#FAF8F5] text-[#6E675F] border-[#E6E0D6]'
                  }`}
                >
                  <Star className="h-3 w-3" />
                  {rev.isFeatured ? 'Featured' : 'Jadikan Featured'}
                </button>
                <button
                  type="button"
                  onClick={() => mutateReview({ id: rev.id, isHidden: !rev.isHidden })}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-bold ${
                    rev.isHidden
                      ? 'bg-[#FCECEC] text-[#8E2323]'
                      : 'bg-[#ECF4EF] text-[#265C3E]'
                  }`}
                >
                  {rev.isHidden ? (
                    <>
                      <EyeOff className="h-3 w-3" /> Disembunyikan
                    </>
                  ) : (
                    <>
                      <Eye className="h-3 w-3" /> Tayang
                    </>
                  )}
                </button>
              </div>
            </div>

            {rev.conciergeReply && (
              <div className="admin-subsurface rounded-xl bg-[#FAF8F5] p-3 border-l-2 border-[#C5A059]">
                <p className="font-bold">Balasan L&apos;ÉCLAT Beauty Concierge:</p>
                <p className="text-[#6E675F] mt-0.5">{rev.conciergeReply}</p>
              </div>
            )}

            <div className="flex gap-2 pt-1">
              <MessageSquare className="h-4 w-4 text-[#C5A059] shrink-0 mt-2" />
              <input
                type="text"
                value={replyDraft[rev.id] ?? rev.conciergeReply ?? ''}
                onChange={(e) =>
                  setReplyDraft((prev) => ({ ...prev, [rev.id]: e.target.value }))
                }
                placeholder="Tulis balasan resmi atas nama L'ÉCLAT Beauty Concierge SCBD..."
                className="flex-1 rounded-full bg-[#FAF8F5] px-4 py-2 text-[#1A1816] border border-[#E6E0D6]"
              />
              <button
                type="button"
                onClick={() =>
                  mutateReview({
                    id: rev.id,
                    conciergeReply: replyDraft[rev.id] ?? rev.conciergeReply ?? '',
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1A1816] px-4 py-2 font-bold text-[#C5A059]"
              >
                <Send className="h-3 w-3" /> Kirim
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
