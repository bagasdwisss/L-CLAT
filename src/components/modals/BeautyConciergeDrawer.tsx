'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { PRODUCTS } from '@/data/catalog';
import { useStore } from '@/context/StoreContext';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  suggestedSlug?: string;
}

export function BeautyConciergeDrawer() {
  const { lang, latestScan, isConciergeOpen, setIsConciergeOpen } = useStore();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        lang === 'id'
          ? 'Selamat datang di L’ÉCLAT Private Beauty Concierge. Saya siap membantu Anda menganalisis kecocokan kontur wajah, risiko iritasi/fragrance, keamanan ibu hamil, maupun kombinasi bahan aktif.'
          : 'Welcome to L’ÉCLAT Private Beauty Concierge. Ask me about jawline contour sculpting, fragrance sensitivity, pregnancy-safe luxury formulas, or active ingredient pairing.',
      suggestedSlug: 'la-prairie-skin-caviar-luxe-cream',
    },
  ]);

  if (!isConciergeOpen) return null;

  const quickPrompts =
    lang === 'id'
      ? [
          'Rekomendasi pengencang kontur rahang terbaik?',
          'Produk mana yang aman untuk ibu hamil?',
          'Bolehkah Retinol dipakai bersama AHA?',
          'Pilihan untuk T-zone berminyak & pori?',
        ]
      : [
          'Best creation for jawline sculpting?',
          'Which luxury creams are pregnancy-safe?',
          'Can I layer Pure Retinol with AHA?',
          'Non-comedogenic choice for oily T-zone?',
        ];

  const sendPrompt = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/concierge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          lang,
          latestScan,
        }),
      });
      const data = (await res.json()) as { reply: string; suggestedSlug?: string };
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          suggestedSlug: data.suggestedSlug,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content:
            lang === 'id'
              ? 'Maaf, koneksi terputus sementara. Silakan coba kembali.'
              : 'Connection momentarily interrupted. Please try again.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AI Luxury Beauty Concierge"
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs"
    >
      <div className="flex h-full w-full max-w-md flex-col bg-[#F5F4F2] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5E2DC] bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#141414] text-[#C59B43]">
              <MessageCircle className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#141414]">
                Beauty Concierge
              </h2>
              <p className="text-[11px] text-[#6E6A66]">
                {lang === 'id' ? 'Penasihat Klinis & Katalog 24/7' : '24/7 Clinical & Maison Advisor'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsConciergeOpen(false)}
            aria-label="Close concierge"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F4F2] text-[#141414]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {messages.map((msg) => {
            const suggestedProduct = msg.suggestedSlug
              ? PRODUCTS.find((p) => p.slug === msg.suggestedSlug)
              : null;

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-[22px] px-4 py-3 text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#141414] text-white'
                      : 'bg-white text-[#141414] border border-[#E5E2DC] shadow-xs'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.content.replace(/\*\*/g, '')}</p>

                  {suggestedProduct && msg.role === 'assistant' && (
                    <Link
                      href={`/product/${suggestedProduct.slug}`}
                      onClick={() => setIsConciergeOpen(false)}
                      className="mt-2.5 flex items-center justify-between gap-2 rounded-2xl bg-[#F5F4F2] px-3 py-2 text-[11px] font-semibold text-[#141414] hover:bg-[#EAE6DF]"
                    >
                      <span className="truncate">
                        {suggestedProduct.brandName} — {suggestedProduct.name}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#C59B43]" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-xs text-[#6E6A66] border border-[#E5E2DC]">
              <Sparkles className="h-3.5 w-3.5 animate-spin text-[#C59B43]" />
              <span>{lang === 'id' ? 'Menyusun rekomendasi...' : 'Curating guidance...'}</span>
            </div>
          )}
        </div>

        {/* Quick Prompts */}
        <div className="px-4 pb-2 flex gap-1.5 overflow-x-auto no-scrollbar">
          {quickPrompts.map((qp) => (
            <button
              key={qp}
              type="button"
              onClick={() => sendPrompt(qp)}
              className="shrink-0 rounded-full bg-white px-3 py-1.5 text-[11px] font-medium text-[#141414] border border-[#E5E2DC] hover:border-[#C59B43]"
            >
              {qp}
            </button>
          ))}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
          className="border-t border-[#E5E2DC] bg-white p-3.5 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              lang === 'id'
                ? 'Tanyakan bahan aktif, efek samping, kontur...'
                : 'Ask about actives, side effects, contours...'
            }
            aria-label="Message concierge"
            className="flex-1 rounded-full bg-[#F5F4F2] px-4 py-2.5 text-xs text-[#141414] placeholder:text-[#6E6A66] border border-[#E5E2DC] focus:border-[#C59B43] focus:outline-none"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            aria-label="Send message"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#141414] text-white disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
