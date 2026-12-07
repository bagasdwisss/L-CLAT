'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { BrandLogo } from '@/components/ui/BrandAssets';

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Gagal membuat akun.');
        setLoading(false);
        return;
      }

      await signIn('credentials', {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError('Terjadi kendala jaringan.');
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[82vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-[28px] bg-white p-8 shadow-[0_14px_40px_rgba(26,24,22,0.06)] border border-[#E6E0D6]">
        <div className="flex flex-col items-center text-center">
          <BrandLogo variant="dark" className="h-20 w-auto" />
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#1A1816]">
            Registrasi Pelanggan
          </h1>
          <p className="mt-1 text-xs text-[#6E675F]">
            Nikmati kurasi 72+ produk mewah, 2 sampel gratis di setiap pesanan, dan pelacakan kurir SCBD.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-2xl bg-[#FCECEC] px-4 py-3 text-xs font-medium text-[#8E2323]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="mt-5 space-y-3.5">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold text-[#1A1816]">
              Nama Lengkap
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Clarissa Wijaya"
              className="mt-1 w-full rounded-full bg-[#FAF8F5] px-4 py-2.5 text-xs text-[#1A1816] border border-[#E6E0D6] focus:border-[#C5A059] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold text-[#1A1816]">
              Email Personal (Gmail, Outlook, Yahoo, dll.)
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="clarissa@gmail.com"
              className="mt-1 w-full rounded-full bg-[#FAF8F5] px-4 py-2.5 text-xs text-[#1A1816] border border-[#E6E0D6] focus:border-[#C5A059] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-phone" className="block text-xs font-semibold text-[#1A1816]">
              Nomor Telepon / WhatsApp
            </label>
            <input
              id="reg-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+62 812 0000 0000"
              className="mt-1 w-full rounded-full bg-[#FAF8F5] px-4 py-2.5 text-xs text-[#1A1816] border border-[#E6E0D6] focus:border-[#C5A059] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-pass" className="block text-xs font-semibold text-[#1A1816]">
              Password (minimal 6 karakter)
            </label>
            <input
              id="reg-pass"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-full bg-[#FAF8F5] px-4 py-2.5 text-xs text-[#1A1816] border border-[#E6E0D6] focus:border-[#C5A059] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-full bg-[#1A1816] py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#FAF8F5] transition hover:bg-[#2C2824] disabled:opacity-50"
          >
            {loading ? 'Mendaftarkan Akun...' : 'Buat Akun Buyer'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[#6E675F]">
          Sudah memiliki akun?{' '}
          <Link
            href="/login"
            className="font-bold text-[#1A1816] underline decoration-[#C5A059] underline-offset-4"
          >
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-xs">Memuat registrasi...</div>}>
      <RegisterContent />
    </Suspense>
  );
}
