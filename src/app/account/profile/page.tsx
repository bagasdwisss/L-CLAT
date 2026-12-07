'use client';

import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { BrandIcon } from '@/components/ui/BrandAssets';
import { useEcommerce } from '@/context/EcommerceProvider';
import { INDONESIAN_CITY_COORDS } from '@/data/seed-data';
import type { AddressDTO } from '@/types/ecommerce';

export default function ProfilePage() {
  const { user, showToast } = useEcommerce();
  const [addresses, setAddresses] = useState<AddressDTO[]>([]);
  const [label, setLabel] = useState('Rumah');
  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [cityIdx, setCityIdx] = useState(0);

  useEffect(() => {
    fetch('/api/addresses', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { addresses?: AddressDTO[] }) => setAddresses(d.addresses ?? []))
      .catch(() => {});
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const preset = INDONESIAN_CITY_COORDS[cityIdx];
    const res = await fetch('/api/addresses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        label,
        recipientName,
        phone,
        fullAddress,
        city: preset.city,
        postalCode: preset.postalCode,
        latitude: preset.latitude,
        longitude: preset.longitude,
        isDefault: addresses.length === 0,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { addresses: AddressDTO[] };
      setAddresses(data.addresses);
      setFullAddress('');
      showToast('Alamat baru tersimpan di Buku Alamat.');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="rounded-[28px] bg-white p-8 border border-[#E6E0D6]">
        <div className="flex items-center gap-3.5 border-b border-[#E6E0D6] pb-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FAF8F5] border border-[#E6E0D6]">
            <BrandIcon name="storefront/user" size={26} />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C5A059]">
              Profil Keanggotaan • {user?.role}
            </p>
            <h1 className="font-serif text-3xl font-semibold text-[#1A1816]">
              {user?.name}
            </h1>
            <p className="text-xs text-[#6E675F]">{user?.email}</p>
          </div>
        </div>

        {/* Address Book */}
        <div className="mt-6 space-y-5">
          <h2 className="font-serif text-2xl font-semibold text-[#1A1816]">
            Buku Alamat Pengiriman (Tersinkronisasi Rute Peta)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.map((a) => (
              <div
                key={a.id}
                className="rounded-2xl bg-[#FAF8F5] p-4 border border-[#E6E0D6] text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#1A1816] px-2.5 py-0.5 text-[10px] font-bold text-[#C5A059]">
                    {a.label}
                  </span>
                  <span className="font-mono text-[10px] text-[#6E675F]">
                    GPS: {a.latitude.toFixed(3)}, {a.longitude.toFixed(3)}
                  </span>
                </div>
                <p className="font-bold text-[#1A1816] pt-1">{a.recipientName}</p>
                <p className="text-[#6E675F]">{a.phone}</p>
                <p className="text-[#1A1816]">
                  {a.fullAddress}, {a.city} {a.postalCode}
                </p>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAdd}
            className="rounded-2xl bg-[#FAF8F5] p-5 border border-[#E6E0D6] space-y-3 text-xs"
          >
            <p className="inline-flex items-center gap-1.5 font-bold text-[#1A1816]">
              <Plus className="h-4 w-4 text-[#C5A059]" />
              Tambah Alamat Baru
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Label (Rumah/Kantor)"
                className="rounded-xl bg-white px-3.5 py-2.5 border border-[#E6E0D6]"
              />
              <input
                type="text"
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Nama Penerima"
                className="rounded-xl bg-white px-3.5 py-2.5 border border-[#E6E0D6]"
              />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Nomor Telepon"
                className="rounded-xl bg-white px-3.5 py-2.5 border border-[#E6E0D6]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={cityIdx}
                onChange={(e) => setCityIdx(Number(e.target.value))}
                className="rounded-xl bg-white px-3.5 py-2.5 border border-[#E6E0D6] font-semibold"
              >
                {INDONESIAN_CITY_COORDS.map((c, idx) => (
                  <option key={c.city} value={idx}>
                    {c.city}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                placeholder="Alamat Lengkap Jalan & Nomor"
                className="rounded-xl bg-white px-3.5 py-2.5 border border-[#E6E0D6]"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-[#1A1816] px-6 py-2.5 font-bold text-[#FAF8F5]"
            >
              Simpan Alamat
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
