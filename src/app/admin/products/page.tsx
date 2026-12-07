'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Edit3, Plus, Trash2, Upload, X } from 'lucide-react';
import { useEcommerce } from '@/context/EcommerceProvider';
import type { ProductCategory } from '@/lib/bottle-artwork';
import type { BrandDTO, ProductDTO } from '@/types/ecommerce';

const CATEGORIES: ProductCategory[] = [
  'Cream',
  'Serum',
  'Essence',
  'Eye Care',
  'Lotion',
  'Mask',
  'Cleanser',
];

interface VariantFormRow {
  sizeLabel: string;
  sku: string;
  priceIdr: number;
  stock: number;
  weightGram: number;
}

export default function AdminProductsPage() {
  const { showToast } = useEcommerce();
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [brands, setBrands] = useState<BrandDTO[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [brandId, setBrandId] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Cream');
  const [heroIngredient, setHeroIngredient] = useState('');
  const [bpomNumber, setBpomNumber] = useState('NA26250100991');
  const [description, setDescription] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [imageUrl, setImageUrl] = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);
  const [variants, setVariants] = useState<VariantFormRow[]>([
    { sizeLabel: '30 ml', sku: 'NEW-001-V1', priceIdr: 3500000, stock: 15, weightGram: 200 },
    { sizeLabel: '50 ml', sku: 'NEW-001-V2', priceIdr: 5200000, stock: 12, weightGram: 280 },
  ]);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    const qs = new URLSearchParams({
      pageSize: '100',
      includeInactive: 'true',
      ...(search.trim() ? { search: search.trim() } : {}),
    });
    const res = await fetch(`/api/products?${qs.toString()}`, { cache: 'no-store' });
    const data = (await res.json()) as { products: ProductDTO[]; brands: BrandDTO[] };
    setProducts(data.products ?? []);
    setBrands(data.brands ?? []);
    if (!brandId && data.brands?.[0]) {
      setBrandId(data.brands[0].id);
    }
    setLoading(false);
  }, [search, brandId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateModal = () => {
    setEditingId(undefined);
    setBrandId(brands[0]?.id ?? '');
    setName('');
    setCategory('Cream');
    setHeroIngredient('');
    setBpomNumber(`NA262601${Math.floor(10000 + Math.random() * 89999)}`);
    setDescription('');
    setIsFeatured(false);
    setIsActive(true);
    setImageUrl('');
    const randSku = Math.floor(100 + Math.random() * 899);
    setVariants([
      { sizeLabel: '30 ml', sku: `LEC-${randSku}-30`, priceIdr: 3650000, stock: 16, weightGram: 200 },
      { sizeLabel: '50 ml', sku: `LEC-${randSku}-50`, priceIdr: 5450000, stock: 10, weightGram: 280 },
    ]);
    setModalOpen(true);
  };

  const openEditModal = (p: ProductDTO) => {
    setEditingId(p.id);
    setBrandId(p.brandId);
    setName(p.name);
    setCategory((p.category as ProductCategory) || 'Cream');
    setHeroIngredient(p.heroIngredient);
    setBpomNumber(p.bpomNumber);
    setDescription(p.description);
    setIsFeatured(p.isFeatured);
    setIsActive(p.isActive);
    setImageUrl(p.images[0] ?? '');
    setVariants(
      p.variants.map((v) => ({
        sizeLabel: v.sizeLabel,
        sku: v.sku,
        priceIdr: v.priceIdr,
        stock: v.stock,
        weightGram: v.weightGram,
      }))
    );
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    setUploadingImg(false);
    if (res.ok) {
      const data = (await res.json()) as { url: string };
      setImageUrl(data.url);
      showToast('Gambar produk berhasil diunggah.');
    } else {
      showToast('Gagal mengunggah gambar.');
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: editingId,
        brandId,
        name,
        category,
        heroIngredient,
        bpomNumber,
        description,
        isFeatured,
        isActive,
        imageUrl: imageUrl || undefined,
        variants,
      }),
    });
    setSaving(false);

    if (res.ok) {
      setModalOpen(false);
      showToast(editingId ? 'Produk berhasil diperbarui.' : 'Produk baru berhasil ditambahkan.');
      loadData();
    } else {
      const d = (await res.json()) as { error?: string };
      showToast(d.error ?? 'Gagal menyimpan produk.');
    }
  };

  const handleDeleteProduct = async (id: string, prodName: string) => {
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast(`Produk "${prodName}" telah dihapus dari database.`);
      loadData();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
            Zero-Hardcode Dynamic Inventory
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#1A1816]">
            Manajemen Produk &amp; Varian ({products.length})
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama produk / brand..."
            className="rounded-full bg-white px-4 py-2.5 text-xs border border-[#E6E0D6] focus:border-[#C5A059] focus:outline-none"
          />
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1A1816] px-5 py-2.5 text-xs font-bold text-[#C5A059]"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Produk</span>
          </button>
        </div>
      </div>

      {/* Products Table */}
      <div className="overflow-x-auto rounded-[24px] bg-white border border-[#E6E0D6]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#E6E0D6] bg-[#FAF8F5] text-[11px] uppercase tracking-wider text-[#6E675F]">
              <th className="px-4 py-3.5">Produk</th>
              <th className="px-4 py-3.5">Brand &amp; Kategori</th>
              <th className="px-4 py-3.5">BPOM</th>
              <th className="px-4 py-3.5">Varian &amp; Harga</th>
              <th className="px-4 py-3.5">Total Stok</th>
              <th className="px-4 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#FAF8F5]">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-[#6E675F]">
                  Memuat database produk...
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAF8F5]/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.images[0]}
                        alt=""
                        className="h-11 w-11 rounded-xl object-cover border border-[#E6E0D6]"
                      />
                      <div>
                        <p className="font-bold text-[#1A1816]">{p.name}</p>
                        <p className="text-[11px] text-[#6E675F] line-clamp-1">
                          {p.heroIngredient}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#1A1816]">{p.brandName}</p>
                    <p className="text-[11px] text-[#6E675F]">{p.category}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[#265C3E]">
                    {p.bpomNumber}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-bold text-[#1A1816]">
                      Rp {p.minPriceIdr.toLocaleString('id-ID')}
                    </p>
                    <p className="text-[11px] text-[#6E675F]">
                      {p.variants.map((v) => v.sizeLabel).join(', ')}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        p.totalStock <= 5
                          ? 'bg-[#FCECEC] text-[#8E2323]'
                          : 'bg-[#ECF4EF] text-[#265C3E]'
                      }`}
                    >
                      {p.totalStock} unit
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        aria-label={`Edit ${p.name}`}
                        className="rounded-lg bg-[#FAF8F5] p-2 text-[#1A1816] hover:bg-[#E6E0D6]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id, p.name)}
                        aria-label={`Hapus ${p.name}`}
                        className="rounded-lg bg-[#FCECEC] p-2 text-[#8E2323] hover:opacity-80"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[28px] bg-white p-6 sm:p-8 shadow-2xl border border-[#E6E0D6]">
            <div className="flex items-center justify-between border-b border-[#E6E0D6] pb-4">
              <h2 className="font-serif text-2xl font-semibold text-[#1A1816]">
                {editingId ? 'Edit Produk & Stok Varian' : 'Tambah Produk Luxury Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full bg-[#FAF8F5] p-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Brand</label>
                  <select
                    value={brandId}
                    onChange={(e) => setBrandId(e.target.value)}
                    className="w-full rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 border border-[#E6E0D6]"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1">Kategori</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ProductCategory)}
                    className="w-full rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 border border-[#E6E0D6]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Nama Produk</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Skin Caviar Luxe Elixir"
                    className="w-full rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 border border-[#E6E0D6]"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Nomor Registrasi BPOM</label>
                  <input
                    type="text"
                    required
                    value={bpomNumber}
                    onChange={(e) => setBpomNumber(e.target.value)}
                    className="w-full rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 border border-[#E6E0D6]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">Bahan Aktif Utama (Hero Ingredient)</label>
                <input
                  type="text"
                  required
                  value={heroIngredient}
                  onChange={(e) => setHeroIngredient(e.target.value)}
                  placeholder="Caviar Premier™ & Swiss Cellular Complex"
                  className="w-full rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 border border-[#E6E0D6]"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Deskripsi Editorial</label>
                <textarea
                  rows={2}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl bg-[#FAF8F5] p-3 border border-[#E6E0D6]"
                />
              </div>

              {/* Dynamic Media Upload (Vercel Blob / Inline Data URL) */}
              <div className="rounded-2xl bg-[#FAF8F5] p-4 border border-[#E6E0D6] space-y-2">
                <label className="block font-bold">
                  Gambar Produk (Upload ke Vercel Blob / Kosongkan untuk Studio Artwork Otomatis)
                </label>
                <div className="flex items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-2 font-bold border border-[#E6E0D6] hover:border-[#C5A059]">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploadingImg ? 'Mengunggah...' : 'Upload File Gambar'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Atau tempel URL gambar..."
                    className="flex-1 rounded-xl bg-white px-3 py-2 border border-[#E6E0D6]"
                  />
                </div>
              </div>

              {/* Dynamic Multi-Variant SKU Rows */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold">Baris Varian Ukuran, SKU, Harga &amp; Stok</span>
                  <button
                    type="button"
                    onClick={() =>
                      setVariants((prev) => [
                        ...prev,
                        {
                          sizeLabel: '100 ml',
                          sku: `LEC-${Date.now().toString().slice(-4)}`,
                          priceIdr: 7900000,
                          stock: 8,
                          weightGram: 350,
                        },
                      ])
                    }
                    className="text-[#C5A059] font-bold hover:underline"
                  >
                    + Tambah Baris Varian
                  </button>
                </div>

                {variants.map((v, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-12 gap-2 items-center rounded-xl bg-[#FAF8F5] p-2.5 border border-[#E6E0D6]"
                  >
                    <input
                      type="text"
                      required
                      value={v.sizeLabel}
                      onChange={(e) =>
                        setVariants((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, sizeLabel: e.target.value } : row
                          )
                        )
                      }
                      placeholder="50 ml"
                      className="col-span-3 rounded-lg bg-white px-2.5 py-1.5 border border-[#E6E0D6]"
                    />
                    <input
                      type="text"
                      required
                      value={v.sku}
                      onChange={(e) =>
                        setVariants((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, sku: e.target.value } : row
                          )
                        )
                      }
                      placeholder="SKU"
                      className="col-span-3 rounded-lg bg-white px-2.5 py-1.5 border border-[#E6E0D6]"
                    />
                    <input
                      type="number"
                      required
                      value={v.priceIdr}
                      onChange={(e) =>
                        setVariants((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, priceIdr: Number(e.target.value) } : row
                          )
                        )
                      }
                      placeholder="Harga IDR"
                      className="col-span-3 rounded-lg bg-white px-2.5 py-1.5 border border-[#E6E0D6]"
                    />
                    <input
                      type="number"
                      required
                      value={v.stock}
                      onChange={(e) =>
                        setVariants((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, stock: Number(e.target.value) } : row
                          )
                        )
                      }
                      placeholder="Stok"
                      className="col-span-2 rounded-lg bg-white px-2.5 py-1.5 border border-[#E6E0D6]"
                    />
                    {variants.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setVariants((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="col-span-1 text-[#8E2323] flex justify-center"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-6 pt-2">
                <label className="inline-flex items-center gap-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="accent-[#1A1816]"
                  />
                  Tampilkan di Featured Homepage
                </label>
                <label className="inline-flex items-center gap-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="accent-[#1A1816]"
                  />
                  Produk Aktif Dijual
                </label>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-[#E6E0D6]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full bg-[#FAF8F5] px-5 py-2.5 font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-[#1A1816] px-6 py-2.5 font-bold text-[#C5A059]"
                >
                  {saving ? 'Menyimpan...' : 'Simpan ke Database'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
