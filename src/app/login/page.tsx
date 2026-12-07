'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { BrandLogo } from '@/components/ui/BrandAssets';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const normalizedEmail = email.trim().toLowerCase();
    const res = await signIn('credentials', {
      email: normalizedEmail,
      password,
      redirect: false,
    });

    setLoading(false);

    if (res?.error) {
      setError('Email atau password tidak sesuai. Silakan periksa kembali.');
      return;
    }

    // Unified Login Role Routing (PRD Section 2.1): ADMIN (@leclat.co.id) -> /admin/dashboard
    if (normalizedEmail.endsWith('@leclat.co.id')) {
      router.push('/admin/dashboard');
    } else {
      router.push(callbackUrl);
    }
    router.refresh();
  };

  const fillDemo = (role: 'ADMIN' | 'BUYER') => {
    if (role === 'ADMIN') {
      setEmail('director@leclat.co.id');
      setPassword('AdminLeclat2026!');
    } else {
      setEmail('buyer@example.com');
      setPassword('BuyerLeclat2026!');
    }
    setError(null);
  };

  return (
    <div className="mx-auto flex min-h-[82vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-[28px] bg-white p-8 shadow-[0_14px_40px_rgba(26,24,22,0.06)] border border-[#E6E0D6]">
        <div className="flex flex-col items-center text-center">
          <BrandLogo variant="dark" className="h-24 w-auto" />
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#1A1816]">
            Unified Atelier Sign-In
          </h1>
          <p className="mt-1 text-xs text-[#6E675F]">
            Masuk untuk berbelanja, menyimpan Wishlist, atau mengelola Atelier (`@leclat.co.id`).
          </p>
        </div>

        {/* Quick Portfolio Seed Account Fillers */}
        <div className="mt-5 rounded-2xl bg-[#FAF8F5] p-3 border border-[#E6E0D6]">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#6E675F]">
            Akun Demo Portofolio (1-Klik Isi Otomatis)
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('BUYER')}
              className="rounded-xl bg-white px-3 py-2 text-left text-[11px] border border-[#E6E0D6] hover:border-[#C5A059]"
            >
              <span className="block font-bold text-[#1A1816]">Role BUYER</span>
              <span className="block truncate text-[#6E675F]">buyer@example.com</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemo('ADMIN')}
              className="rounded-xl bg-[#1A1816] px-3 py-2 text-left text-[11px] text-[#FAF8F5] border border-[#C5A059]/60 hover:bg-[#2C2824]"
            >
              <span className="block font-bold text-[#C5A059]">Role ADMIN</span>
              <span className="block truncate opacity-80">director@leclat.co.id</span>
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-2xl bg-[#FCECEC] px-4 py-3 text-xs font-medium text-[#8E2323]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-[#1A1816]">
              Alamat Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com atau @leclat.co.id"
              className="mt-1.5 w-full rounded-full bg-[#FAF8F5] px-4 py-2.5 text-xs text-[#1A1816] border border-[#E6E0D6] focus:border-[#C5A059] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-[#1A1816]">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="mt-1.5 w-full rounded-full bg-[#FAF8F5] px-4 py-2.5 text-xs text-[#1A1816] border border-[#E6E0D6] focus:border-[#C5A059] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#1A1816] py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#FAF8F5] transition hover:bg-[#2C2824] disabled:opacity-50"
          >
            {loading ? 'Memverifikasi Akses...' : 'Masuk ke L’ÉCLAT'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[#6E675F]">
          Belum memiliki akun pelanggan?{' '}
          <Link
            href={`/register?callbackUrl=${encodeURIComponent(callbackUrl)}`}
            className="font-bold text-[#1A1816] underline decoration-[#C5A059] underline-offset-4"
          >
            Daftar Akun Buyer
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-xs">Memuat halaman masuk...</div>}>
      <LoginContent />
    </Suspense>
  );
}
