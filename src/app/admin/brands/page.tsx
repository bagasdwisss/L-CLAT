'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { useEcommerce } from '@/context/EcommerceProvider';
import type { BrandDTO } from '@/types/ecommerce';

export default function AdminBrandsPage() {
  const { showToast } = useEcommerce();
  const [brands, setBrands] = useState<BrandDTO[]>([]);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState('');
  const [country, setCountry] = useState('France');
  const [description, setDescription] = useState('');
  const [accentColor, setAccentColor] = useState('#C5A059');
  const [showOnHomepage, setShowOnHomepage] = useState(true);

  const loadBrands = useCallback(async () => {
    const res = await fetch('/api/brands', { cache: 'no-store' });
    if (res.ok) {
      const d = (await res.json()) as { brands: BrandDTO[] };
      setBrands(d.brands ?? []);
    }
  }, []);

  useEffect(() => {
    loadBrands();
  }, [loadBrands]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/brands', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: editingId,
        name,
        country,
        description,
        accentColor,
        showOnHomepage,
      }),
    });
    if (res.ok) {
      setEditingId(undefined);
      setName('');
      setDescription('');
      showToast('Data Maison berhasil disimpan & tercatat di Audit Log.');
      loadBrands();
    }
  };

  const handleEdit = (b: BrandDTO) => {
    setEditingId(b.id);
    setName(b.name);
    setCountry(b.country);
    setDescription(b.description);
    setAccentColor(b.accentColor || '#C5A059');
    setShowOnHomepage(b.showOnHomepage !== false);
  };

  const handleDelete = async (id: string, bName: string) => {
    if (!confirm(`Hapus Maison "${bName}" beserta produk terkait?`)) return;
    await fetch(`/api/brands?id=${id}`, { method: 'DELETE' });
    showToast(`Maison ${bName} dihapus.`);
    loadBrands();
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
          Global Luxury Maisons Registry
        </p>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold">
          Manajemen Brand / Maison ({brands.length})
        </h1>
      </div>

      <form
        onSubmit={handleSave}
        className="admin-surface rounded-[24px] bg-white p-6 border border-[#E6E0D6] space-y-4 text-xs"
      >
        <p className="inline-flex items-center gap-1.5 font-bold">
          <Plus className="h-4 w-4 text-[#C5A059]" />
          {editingId ? 'Edit Maison Terpilih' : 'Tambah Maison Baru'}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama Maison (mis. Valmont)"
            className="rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 text-[#1A1816] border border-[#E6E0D6]"
          />
          <input
            type="text"
            required
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            placeholder="Negara Asal (mis. Switzerland)"
            className="rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 text-[#1A1816] border border-[#E6E0D6]"
          />
          <div className="flex items-center gap-2 rounded-xl bg-[#FAF8F5] px-3 py-1.5 border border-[#E6E0D6] text-[#1A1816]">
            <input
              type="color"
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              className="h-6 w-8"
            />
            <span className="font-mono font-bold">{accentColor}</span>
          </div>
          <label className="flex items-center gap-2 rounded-xl bg-[#FAF8F5] px-3.5 py-2 text-[#1A1816] border border-[#E6E0D6]">
            <input
              type="checkbox"
              checked={showOnHomepage}
              onChange={(e) => setShowOnHomepage(e.target.checked)}
            />
            <span>Tampil di Homepage</span>
          </label>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Deskripsi warisan & keahlian Maison..."
            className="flex-1 rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 text-[#1A1816] border border-[#E6E0D6]"
          />
          <button
            type="submit"
            className="rounded-full bg-[#1A1816] px-6 py-2.5 font-bold text-[#C5A059]"
          >
            {editingId ? 'Perbarui Maison' : 'Simpan Maison'}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {brands.map((b) => (
          <div
            key={b.id}
            className="admin-surface rounded-[24px] bg-white p-5 border border-[#E6E0D6] flex flex-col justify-between gap-3 text-xs"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-bold uppercase tracking-wider text-[10px] text-[#C5A059]">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ background: b.accentColor || '#C5A059' }}
                  />
                  {b.country} • {b.productCount ?? 0} Produk
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    b.showOnHomepage !== false
                      ? 'bg-[#ECF4EF] text-[#265C3E]'
                      : 'bg-[#FAF8F5] text-[#6E675F]'
                  }`}
                >
                  {b.showOnHomepage !== false ? 'Homepage ON' : 'Hidden'}
                </span>
              </div>
              <h2 className="mt-1.5 font-serif text-2xl font-semibold">{b.name}</h2>
              <p className="mt-1 text-[#6E675F] leading-relaxed">{b.description}</p>
            </div>
            <div className="flex items-center justify-end gap-2 border-t border-[#E6E0D6]/50 pt-3">
              <button
                type="button"
                onClick={() => handleEdit(b)}
                className="inline-flex items-center gap-1 rounded-full bg-[#FAF8F5] px-3 py-1 font-bold text-[#1A1816] border border-[#E6E0D6]"
              >
                <Edit3 className="h-3 w-3" /> Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(b.id, b.name)}
                className="inline-flex items-center gap-1 rounded-full bg-[#FCECEC] px-3 py-1 font-bold text-[#8E2323]"
              >
                <Trash2 className="h-3 w-3" /> Hapus
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
