'use client';

import React, { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Check,
  Edit3,
  Layers,
  Moon,
  Plus,
  Save,
  Search,
  Sparkles,
  Sun,
  Table2,
  Trash2,
  X,
} from 'lucide-react';
import { useEcommerce } from '@/context/EcommerceProvider';
import { resolveDefaultStudio3DConfig } from '@/lib/studio-3d-defaults';
import { getIngredientDossier, type ProductIngredientDossier, type Texture3DType } from '@/lib/ingredient-profiles';
import type { BottleSilhouette3D, BrandDTO, ProductDTO, Studio3DConfig } from '@/types/ecommerce';

const Live3DPreviewCanvas = dynamic(
  () =>
    import('@/components/three/LuxuryProduct3D').then((m) => m.Live3DPreviewCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center shimmer-sand text-xs text-[#6E675F]">
        Memuat Live 3D Studio...
      </div>
    ),
  }
);

const CATEGORIES = ['Cream', 'Serum', 'Essence', 'Eye Care', 'Mask', 'Cleanser', 'Oil'];

const SILHOUETTES: { id: BottleSilhouette3D; label: string }[] = [
  { id: 'tapered-jar', label: 'Tapered Porcelain / Cobalt Jar (La Mer / La Prairie)' },
  { id: 'double-wall-cube', label: 'Double-Wall Crystal Cube (Chanel Sublimage)' },
  { id: 'moon-jar', label: 'Joseon Sculpted Moon Jar (Sulwhasoo)' },
  { id: 'pebble-jar', label: 'Imperial Pebble Dome Jar (Guerlain)' },
  { id: 'couture-flacon', label: 'Couture Glass Flacon + Pearls (Dior / SK-II)' },
  { id: 'diamond-prism', label: 'Faceted Diamond Prism (Clé de Peau)' },
  { id: 'column-pump', label: 'Biomedical Aluminum Column (Augustinus Bader)' },
  { id: 'emerald-dropper', label: 'Emerald Dropper Pipette (Serum)' },
  { id: 'eye-jar', label: 'Petite Eye Concentrate Jar' },
  { id: 'cleanser-tube', label: 'Couture Cleanser Tube' },
];

const TEXTURE_TYPES: { id: Texture3DType; label: string }[] = [
  { id: 'rich-balm', label: 'Ultra-Rich Sculpted Balm Cream' },
  { id: 'micro-pearl-serum', label: 'Micro-Pearl Suspended Gel Serum' },
  { id: 'watery-essence', label: 'Watery Crystal Bio-Essence' },
  { id: 'golden-oil', label: 'Liquid Gold Botanical Oil' },
  { id: 'eye-cryo-gel', label: 'Eye Gel + Metallic Cryo Wand' },
  { id: 'velvet-mask', label: 'Velvet Soufflé Overnight Mask' },
  { id: 'silk-foam', label: 'Whipped Micro-Bubble Silk Foam' },
];

interface VariantRow {
  id?: string;
  sizeLabel: string;
  sku: string;
  priceIdr: number;
  stock: number;
  weightGram: number;
}

export default function AdminProductsStudioPage() {
  const { showToast } = useEcommerce();
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [brands, setBrands] = useState<BrandDTO[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Inline Bulk Spreadsheet Mode
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkEdits, setBulkEdits] = useState<
    Record<string, { priceIdr: number; stock: number }>
  >({});
  const [savingBulk, setSavingBulk] = useState(false);

  // Split-Screen 3D Studio Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editorTab, setEditorTab] = useState<'info' | 'studio3d' | 'inci' | 'media'>('info');
  const [previewMode, setPreviewMode] = useState<'3d' | 'texture'>('3d');
  const [previewLighting, setPreviewLighting] = useState<'daylight' | 'evening'>('daylight');
  const [savingProduct, setSavingProduct] = useState(false);

  // Product Form State
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [brandId, setBrandId] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Cream');
  const [bpomNumber, setBpomNumber] = useState('NA26260100999');
  const [heroIngredient, setHeroIngredient] = useState('');
  const [description, setDescription] = useState('');
  const [howToUse, setHowToUse] = useState('');
  const [isFeatured, setIsFeatured] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [imagesText, setImagesText] = useState('');
  const [variants, setVariants] = useState<VariantRow[]>([
    { sizeLabel: '50ml', sku: 'LEC-NEW-V1', priceIdr: 4500000, stock: 12, weightGram: 280 },
  ]);
  const [studio3d, setStudio3d] = useState<Studio3DConfig>(() =>
    resolveDefaultStudio3DConfig({
      brandSlug: 'la-mer',
      name: 'New Creation',
      category: 'Cream',
      heroIngredient: 'Miracle Broth™',
    })
  );
  const [dossier, setDossier] = useState<ProductIngredientDossier>(() =>
    getIngredientDossier({
      brandSlug: 'la-mer',
      name: 'New Creation',
      category: 'Cream',
      heroIngredient: 'Miracle Broth™',
    })
  );
  const [inciRaw, setInciRaw] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/products?pageSize=200&includeInactive=true', {
      cache: 'no-store',
    });
    if (res.ok) {
      const data = (await res.json()) as { products: ProductDTO[]; brands: BrandDTO[] };
      setProducts(data.products ?? []);
      setBrands(data.brands ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateModal = () => {
    const firstBrand = brands[0];
    const def3d = resolveDefaultStudio3DConfig({
      brandSlug: firstBrand?.slug ?? 'la-mer',
      name: 'Haute Creation',
      category: 'Cream',
      heroIngredient: 'Cellular Bio-Complex',
    });
    const defInci = getIngredientDossier({
      brandSlug: firstBrand?.slug ?? 'la-mer',
      name: 'Haute Creation',
      category: 'Cream',
      heroIngredient: 'Cellular Bio-Complex',
    });
    setEditingId(undefined);
    setBrandId(firstBrand?.id ?? '');
    setName('');
    setCategory('Cream');
    setBpomNumber(`NA2626010${Math.floor(100 + Math.random() * 899)}`);
    setHeroIngredient('');
    setDescription('');
    setHowToUse('Aplikasikan secara merata pada wajah dan leher setiap pagi dan malam hari.');
    setIsFeatured(true);
    setIsActive(true);
    setImagesText('');
    setVariants([
      {
        sizeLabel: '50ml',
        sku: `LEC-${Math.floor(100 + Math.random() * 899)}-V1`,
        priceIdr: 5200000,
        stock: 15,
        weightGram: 280,
      },
    ]);
    setStudio3d(def3d);
    setDossier(defInci);
    setInciRaw(defInci.fullInci.join(', '));
    setEditorTab('info');
    setModalOpen(true);
  };

  const openEditModal = (p: ProductDTO) => {
    const cfg =
      p.studio3dConfig ??
      resolveDefaultStudio3DConfig({
        brandSlug: p.brandSlug,
        name: p.name,
        category: p.category,
        heroIngredient: p.heroIngredient,
      });
    const inc =
      p.inciDossier ??
      getIngredientDossier({
        brandSlug: p.brandSlug,
        name: p.name,
        category: p.category,
        heroIngredient: p.heroIngredient,
      });
    setEditingId(p.id);
    setBrandId(p.brandId);
    setName(p.name);
    setCategory(p.category);
    setBpomNumber(p.bpomNumber);
    setHeroIngredient(p.heroIngredient);
    setDescription(p.description);
    setHowToUse(p.howToUse);
    setIsFeatured(p.isFeatured);
    setIsActive(p.isActive);
    setImagesText(p.images.join('\n'));
    setVariants(
      p.variants.map((v) => ({
        id: v.id,
        sizeLabel: v.sizeLabel,
        sku: v.sku,
        priceIdr: v.priceIdr,
        stock: v.stock,
        weightGram: v.weightGram,
      }))
    );
    setStudio3d(cfg);
    setDossier(inc);
    setInciRaw(inc.fullInci.join(', '));
    setEditorTab('info');
    setModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    const parsedInci = inciRaw
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean);
    const finalDossier: ProductIngredientDossier = {
      ...dossier,
      textureType: studio3d.textureType,
      fullInci: parsedInci.length > 0 ? parsedInci : dossier.fullInci,
    };
    const images = imagesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: editingId,
        brandId,
        name,
        category,
        bpomNumber,
        heroIngredient,
        description,
        howToUse,
        isFeatured,
        isActive,
        images,
        variants,
        studio3dConfig: studio3d,
        inciDossier: finalDossier,
      }),
    });
    setSavingProduct(false);
    if (res.ok) {
      setModalOpen(false);
      showToast('Produk, Konfigurasi 3D Studio & Dossier INCI berhasil disimpan ke database!');
      loadData();
    } else {
      const d = (await res.json()) as { error?: string };
      showToast(d.error ?? 'Gagal menyimpan produk.');
    }
  };

  const handleDeleteProduct = async (id: string, prodName: string) => {
    if (!confirm(`Hapus produk "${prodName}" dari katalog?`)) return;
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('Produk dihapus & tercatat di Audit Log.');
      loadData();
    }
  };

  const handleSaveBulk = async () => {
    const entries = Object.entries(bulkEdits).map(([variantId, val]) => ({
      variantId,
      priceIdr: Number(val.priceIdr),
      stock: Number(val.stock),
    }));
    if (entries.length === 0) {
      showToast('Tidak ada perubahan harga atau stok yang perlu disimpan.');
      return;
    }
    setSavingBulk(true);
    const res = await fetch('/api/inventory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'bulk', updates: entries }),
    });
    setSavingBulk(false);
    if (res.ok) {
      setBulkEdits({});
      setBulkMode(false);
      showToast(`${entries.length} SKU varian berhasil diperbarui massal & dicatat di Ledger!`);
      loadData();
    }
  };

  const selectedBrandObj = brands.find((b) => b.id === brandId);
  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.brandName.toLowerCase().includes(q) ||
      p.bpomNumber.toLowerCase().includes(q) ||
      p.variants.some((v) => v.sku.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
            Live 3D Studio &amp; Full INCI Catalog Engine
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold">
            3D Studio Produk &amp; Bulk Editor
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setBulkMode((v) => !v);
              setBulkEdits({});
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold border transition ${
              bulkMode
                ? 'bg-[#C5A059] text-[#1A1816] border-[#1A1816]'
                : 'admin-surface bg-white border-[#E6E0D6]'
            }`}
          >
            <Table2 className="h-3.5 w-3.5" />
            <span>{bulkMode ? 'Keluar Bulk Mode' : 'Bulk Edit Harga & Stok'}</span>
          </button>

          {bulkMode && Object.keys(bulkEdits).length > 0 && (
            <button
              type="button"
              disabled={savingBulk}
              onClick={handleSaveBulk}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#265C3E] px-5 py-2 text-xs font-bold text-white"
            >
              <Save className="h-3.5 w-3.5" />
              <span>
                {savingBulk
                  ? 'Menyimpan...'
                  : `Simpan ${Object.keys(bulkEdits).length} Perubahan`}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1A1816] px-5 py-2 text-xs font-bold text-[#C5A059]"
          >
            <Plus className="h-4 w-4" />
            <span>Buat Produk 3D Baru</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="admin-surface flex items-center gap-2.5 rounded-full bg-white px-4 py-2.5 border border-[#E6E0D6] max-w-md">
        <Search className="h-4 w-4 text-[#6E675F]" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama produk, Maison, BPOM, atau SKU..."
          className="flex-1 bg-transparent text-xs focus:outline-none"
        />
      </div>

      {/* Product / Bulk Spreadsheet Table */}
      <div className="admin-surface overflow-x-auto rounded-[24px] bg-white border border-[#E6E0D6]">
        {bulkMode ? (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="admin-subsurface border-b border-[#E6E0D6] bg-[#FAF8F5] text-[10px] uppercase tracking-wider text-[#6E675F]">
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Produk &amp; Ukuran</th>
                <th className="px-4 py-3">Harga Resmi (IDR)</th>
                <th className="px-4 py-3">Stok Gudang</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E0D6]/40">
              {filtered.flatMap((p) =>
                p.variants.map((v) => {
                  const edited = bulkEdits[v.id];
                  const currPrice = edited ? edited.priceIdr : v.priceIdr;
                  const currStock = edited ? edited.stock : v.stock;
                  return (
                    <tr key={v.id} className={edited ? 'bg-[#F7F1E3]/40' : ''}>
                      <td className="px-4 py-2.5 font-mono font-bold">{v.sku}</td>
                      <td className="px-4 py-2.5">
                        <span className="font-bold">{p.brandName}</span> — {p.name} ({v.sizeLabel})
                      </td>
                      <td className="px-4 py-2.5">
                        <input
                          type="number"
                          value={currPrice}
                          onChange={(e) =>
                            setBulkEdits((prev) => ({
                              ...prev,
                              [v.id]: { priceIdr: Number(e.target.value), stock: currStock },
                            }))
                          }
                          className="w-36 rounded-lg bg-[#FAF8F5] px-2.5 py-1.5 font-bold tabular-nums text-[#1A1816] border border-[#E6E0D6]"
                        />
                      </td>
                      <td className="px-4 py-2.5">
                        <input
                          type="number"
                          min={0}
                          value={currStock}
                          onChange={(e) =>
                            setBulkEdits((prev) => ({
                              ...prev,
                              [v.id]: { priceIdr: currPrice, stock: Number(e.target.value) },
                            }))
                          }
                          className="w-20 rounded-lg bg-[#FAF8F5] px-2.5 py-1.5 font-bold tabular-nums text-[#1A1816] border border-[#E6E0D6]"
                        />
                      </td>
                      <td className="px-4 py-2.5">
                        {edited ? (
                          <span className="rounded-full bg-[#C5A059] px-2 py-0.5 text-[10px] font-bold text-[#1A1816]">
                            Diubah
                          </span>
                        ) : (
                          <span className="text-[10px] text-[#6E675F]">Tersinkron</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="admin-subsurface border-b border-[#E6E0D6] bg-[#FAF8F5] text-[10px] uppercase tracking-wider text-[#6E675F]">
                <th className="px-4 py-3">Produk &amp; Maison</th>
                <th className="px-4 py-3">Siluet 3D &amp; Tekstur</th>
                <th className="px-4 py-3">Varian &amp; Harga Mulai</th>
                <th className="px-4 py-3">Stok Total</th>
                <th className="px-4 py-3 text-right">Aksi 3D Studio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E0D6]/40">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-[#6E675F]">
                    Memuat katalog 3D &amp; INCI...
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAF8F5]/40">
                    <td className="px-4 py-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#C5A059]">
                        {p.brandName} • {p.category}
                      </p>
                      <p className="font-bold">{p.name}</p>
                      <p className="font-mono text-[10px] text-[#6E675F]">BPOM {p.bpomNumber}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-[#E6E0D6]"
                          style={{ background: p.studio3dConfig?.bodyColor || '#F5F2EA' }}
                        />
                        <span className="font-semibold">
                          {p.studio3dConfig?.silhouette || 'couture-flacon'}
                        </span>
                      </div>
                      <p className="text-[10px] text-[#6E675F]">
                        {p.inciDossier?.textureTitle} ({p.inciDossier?.fullInci.length ?? 0} INCI)
                      </p>
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      <p className="font-bold">Rp {p.minPriceIdr.toLocaleString('id-ID')}</p>
                      <p className="text-[10px] text-[#6E675F]">{p.variants.length} ukuran SKU</p>
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          p.totalStock <= 5
                            ? 'bg-[#FCECEC] text-[#8E2323]'
                            : 'bg-[#ECF4EF] text-[#265C3E]'
                        }`}
                      >
                        {p.totalStock} unit
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#1A1816] px-3.5 py-1.5 text-[11px] font-bold text-[#C5A059]"
                      >
                        <Edit3 className="h-3 w-3" />
                        <span>3D Studio</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id, p.name)}
                        aria-label="Hapus produk"
                        className="p-1.5 text-[#8E2323] hover:opacity-75"
                      >
                        <Trash2 className="h-3.5 w-3.5 inline" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* SPLIT-SCREEN LIVE 3D STUDIO & FULL INCI BUILDER MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-6 backdrop-blur-xs">
          <div className="flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-[28px] bg-white text-[#1A1816] shadow-2xl border border-[#E6E0D6]">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#E6E0D6] px-6 py-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C5A059]">
                  Split-Screen Live 3D Studio &amp; INCI Builder
                </p>
                <h2 className="font-serif text-2xl font-semibold">
                  {editingId ? `Edit Studio: ${name}` : 'Buat Produk 3D Baru'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF8F5] border border-[#E6E0D6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Split Body */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
              {/* LEFT: Tabbed Form (7 cols) */}
              <form
                onSubmit={handleSaveProduct}
                className="lg:col-span-7 flex flex-col overflow-hidden border-r border-[#E6E0D6]"
              >
                <div className="flex gap-2 border-b border-[#E6E0D6] bg-[#FAF8F5] px-6 py-2.5 text-xs font-bold overflow-x-auto">
                  {[
                    { id: 'info' as const, label: '1. Info & Varian' },
                    { id: 'studio3d' as const, label: '2. 3D Studio Config' },
                    { id: 'inci' as const, label: '3. Full INCI & Klinis' },
                    { id: 'media' as const, label: '4. Media Galeri' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setEditorTab(t.id)}
                      className={`rounded-full px-3.5 py-1.5 whitespace-nowrap transition ${
                        editorTab === t.id
                          ? 'bg-[#1A1816] text-[#C5A059]'
                          : 'text-[#6E675F] hover:text-[#1A1816]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
                  {editorTab === 'info' && (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="font-bold">Maison / Brand</label>
                          <select
                            value={brandId}
                            onChange={(e) => setBrandId(e.target.value)}
                            className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3 py-2 border border-[#E6E0D6]"
                          >
                            {brands.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.name} ({b.country})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="font-bold">Kategori</label>
                          <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3 py-2 border border-[#E6E0D6]"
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
                          <label className="font-bold">Nama Produk</label>
                          <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Crème de la Mer Moisturizing Cream"
                            className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3 py-2 border border-[#E6E0D6]"
                          />
                        </div>
                        <div>
                          <label className="font-bold">Nomor BPOM NA</label>
                          <input
                            type="text"
                            required
                            value={bpomNumber}
                            onChange={(e) => setBpomNumber(e.target.value)}
                            className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3 py-2 font-mono border border-[#E6E0D6]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="font-bold">Hero Complex / Bahan Utama</label>
                        <input
                          type="text"
                          required
                          value={heroIngredient}
                          onChange={(e) => setHeroIngredient(e.target.value)}
                          placeholder="Miracle Broth™ & Lime Tea Concentrate"
                          className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3 py-2 border border-[#E6E0D6]"
                        />
                      </div>

                      <div>
                        <label className="font-bold">Deskripsi Editorial</label>
                        <textarea
                          rows={2}
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          className="mt-1 w-full rounded-xl bg-[#FAF8F5] p-3 border border-[#E6E0D6]"
                        />
                      </div>

                      <div>
                        <label className="font-bold">Cara Pemakaian</label>
                        <textarea
                          rows={2}
                          value={howToUse}
                          onChange={(e) => setHowToUse(e.target.value)}
                          className="mt-1 w-full rounded-xl bg-[#FAF8F5] p-3 border border-[#E6E0D6]"
                        />
                      </div>

                      <div className="flex gap-5">
                        <label className="inline-flex items-center gap-2 font-semibold">
                          <input
                            type="checkbox"
                            checked={isFeatured}
                            onChange={(e) => setIsFeatured(e.target.checked)}
                          />
                          Tampilkan di Featured Homepage
                        </label>
                        <label className="inline-flex items-center gap-2 font-semibold">
                          <input
                            type="checkbox"
                            checked={isActive}
                            onChange={(e) => setIsActive(e.target.checked)}
                          />
                          Status Aktif Dijual
                        </label>
                      </div>

                      {/* Multi-Variants Editor */}
                      <div className="space-y-2 border-t border-[#E6E0D6] pt-3">
                        <div className="flex items-center justify-between">
                          <p className="font-bold">Varian Ukuran, SKU, Harga &amp; Stok</p>
                          <button
                            type="button"
                            onClick={() =>
                              setVariants((v) => [
                                ...v,
                                {
                                  sizeLabel: '100ml',
                                  sku: `LEC-${Date.now().toString().slice(-4)}`,
                                  priceIdr: 7200000,
                                  stock: 8,
                                  weightGram: 340,
                                },
                              ])
                            }
                            className="rounded-full bg-[#FAF8F5] px-3 py-1 font-bold text-[#C5A059] border border-[#E6E0D6]"
                          >
                            + Varian
                          </button>
                        </div>
                        {variants.map((vr, idx) => (
                          <div
                            key={idx}
                            className="grid grid-cols-5 gap-2 rounded-xl bg-[#FAF8F5] p-2.5 border border-[#E6E0D6]"
                          >
                            <input
                              type="text"
                              value={vr.sizeLabel}
                              onChange={(e) =>
                                setVariants((prev) =>
                                  prev.map((x, i) =>
                                    i === idx ? { ...x, sizeLabel: e.target.value } : x
                                  )
                                )
                              }
                              placeholder="Ukuran"
                              className="rounded-lg bg-white px-2 py-1 border border-[#E6E0D6]"
                            />
                            <input
                              type="text"
                              value={vr.sku}
                              onChange={(e) =>
                                setVariants((prev) =>
                                  prev.map((x, i) =>
                                    i === idx ? { ...x, sku: e.target.value } : x
                                  )
                                )
                              }
                              placeholder="SKU"
                              className="rounded-lg bg-white px-2 py-1 font-mono border border-[#E6E0D6]"
                            />
                            <input
                              type="number"
                              value={vr.priceIdr}
                              onChange={(e) =>
                                setVariants((prev) =>
                                  prev.map((x, i) =>
                                    i === idx ? { ...x, priceIdr: Number(e.target.value) } : x
                                  )
                                )
                              }
                              placeholder="Harga IDR"
                              className="rounded-lg bg-white px-2 py-1 tabular-nums border border-[#E6E0D6]"
                            />
                            <input
                              type="number"
                              value={vr.stock}
                              onChange={(e) =>
                                setVariants((prev) =>
                                  prev.map((x, i) =>
                                    i === idx ? { ...x, stock: Number(e.target.value) } : x
                                  )
                                )
                              }
                              placeholder="Stok"
                              className="rounded-lg bg-white px-2 py-1 tabular-nums border border-[#E6E0D6]"
                            />
                            <button
                              type="button"
                              disabled={variants.length <= 1}
                              onClick={() =>
                                setVariants((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="rounded-lg bg-[#FCECEC] text-[#8E2323] font-bold disabled:opacity-35"
                            >
                              Hapus
                            </button>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {editorTab === 'studio3d' && (
                    <div className="space-y-4">
                      <div>
                        <label className="font-bold">Siluet Geometri Botol / Jar 3D</label>
                        <select
                          value={studio3d.silhouette}
                          onChange={(e) =>
                            setStudio3d((s) => ({
                              ...s,
                              silhouette: e.target.value as BottleSilhouette3D,
                            }))
                          }
                          className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3 py-2.5 font-semibold border border-[#E6E0D6]"
                        >
                          {SILHOUETTES.map((sil) => (
                            <option key={sil.id} value={sil.id}>
                              {sil.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="font-bold">Tipe Patung Tekstur 3D Sensoris</label>
                        <select
                          value={studio3d.textureType}
                          onChange={(e) =>
                            setStudio3d((s) => ({
                              ...s,
                              textureType: e.target.value as Texture3DType,
                            }))
                          }
                          className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3 py-2.5 font-semibold border border-[#E6E0D6]"
                        >
                          {TEXTURE_TYPES.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {(
                          [
                            ['bodyColor', 'Warna Badan Botol'],
                            ['capColor', 'Warna Tutup (Cap)'],
                            ['accentColor', 'Aksen Ring / Kerah'],
                            ['labelBg', 'Background Label'],
                            ['labelInk', 'Tinta Tipografi Label'],
                            ['labelBorder', 'Bingkai Label'],
                          ] as const
                        ).map(([field, label]) => (
                          <div
                            key={field}
                            className="rounded-xl bg-[#FAF8F5] p-2.5 border border-[#E6E0D6]"
                          >
                            <label className="block text-[10px] font-bold text-[#6E675F]">
                              {label}
                            </label>
                            <div className="mt-1.5 flex items-center gap-2">
                              <input
                                type="color"
                                value={studio3d[field]}
                                onChange={(e) =>
                                  setStudio3d((s) => ({ ...s, [field]: e.target.value }))
                                }
                                className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent"
                              />
                              <span className="font-mono text-[11px] font-bold">
                                {studio3d[field]}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="font-bold">Monogram Tutup Botol (2–4 huruf)</label>
                          <input
                            type="text"
                            maxLength={5}
                            value={studio3d.monogram}
                            onChange={(e) =>
                              setStudio3d((s) => ({ ...s, monogram: e.target.value }))
                            }
                            className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3 py-2 font-bold border border-[#E6E0D6]"
                          />
                        </div>
                        <div>
                          <label className="font-bold">Caption Negara / Maison di Label</label>
                          <input
                            type="text"
                            value={studio3d.countryLabel}
                            onChange={(e) =>
                              setStudio3d((s) => ({ ...s, countryLabel: e.target.value }))
                            }
                            className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3 py-2 border border-[#E6E0D6]"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-5">
                        <label className="inline-flex items-center gap-2 font-semibold">
                          <input
                            type="checkbox"
                            checked={studio3d.glassy}
                            onChange={(e) =>
                              setStudio3d((s) => ({ ...s, glassy: e.target.checked }))
                            }
                          />
                          Material Kaca Transparan (Glass Transmission)
                        </label>
                        <label className="inline-flex items-center gap-2 font-semibold">
                          <input
                            type="checkbox"
                            checked={Boolean(studio3d.pearlsColor)}
                            onChange={(e) =>
                              setStudio3d((s) => ({
                                ...s,
                                pearlsColor: e.target.checked ? '#E5C068' : undefined,
                              }))
                            }
                          />
                          Isi Mikro-Mutiara Melayang (Pearls)
                        </label>
                      </div>
                    </div>
                  )}

                  {editorTab === 'inci' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="font-bold">Judul Tekstur</label>
                          <input
                            type="text"
                            value={dossier.textureTitle}
                            onChange={(e) =>
                              setDossier((d) => ({ ...d, textureTitle: e.target.value }))
                            }
                            className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3 py-2 border border-[#E6E0D6]"
                          />
                        </div>
                        <div>
                          <label className="font-bold">Rentang pH</label>
                          <input
                            type="text"
                            value={dossier.phRange}
                            onChange={(e) =>
                              setDossier((d) => ({ ...d, phRange: e.target.value }))
                            }
                            className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3 py-2 border border-[#E6E0D6]"
                          />
                        </div>
                        <div>
                          <label className="font-bold">Comedogenic (0–4)</label>
                          <input
                            type="number"
                            min={1}
                            max={4}
                            value={dossier.comedogenicRating}
                            onChange={(e) =>
                              setDossier((d) => ({
                                ...d,
                                comedogenicRating: Math.min(
                                  4,
                                  Math.max(1, Number(e.target.value))
                                ) as 1 | 2 | 3 | 4,
                              }))
                            }
                            className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3 py-2 border border-[#E6E0D6]"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <label className="inline-flex items-center gap-2 font-bold">
                          <input
                            type="checkbox"
                            checked={dossier.pregnancySafe}
                            onChange={(e) =>
                              setDossier((d) => ({ ...d, pregnancySafe: e.target.checked }))
                            }
                          />
                          Aman untuk Ibu Hamil / Menyusui
                        </label>
                      </div>

                      <div>
                        <label className="font-bold">Catatan Keamanan Klinis</label>
                        <input
                          type="text"
                          value={dossier.pregnancyNote}
                          onChange={(e) =>
                            setDossier((d) => ({ ...d, pregnancyNote: e.target.value }))
                          }
                          className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3 py-2 border border-[#E6E0D6]"
                        />
                      </div>

                      <div>
                        <label className="font-bold">
                          Full INCI List (pisahkan dengan koma — otomatis terindeks di Global Search ⌘K)
                        </label>
                        <textarea
                          rows={6}
                          value={inciRaw}
                          onChange={(e) => setInciRaw(e.target.value)}
                          className="mt-1 w-full rounded-xl bg-[#FAF8F5] p-3 font-mono text-[11px] border border-[#E6E0D6]"
                        />
                      </div>
                    </div>
                  )}

                  {editorTab === 'media' && (
                    <div className="space-y-3">
                      <p className="text-[#6E675F]">
                        Masukkan URL gambar kustom (1 URL per baris). Jika dikosongkan, sistem otomatis menghasilkan 5-Slide Editorial Studio Gallery per brand.
                      </p>
                      <textarea
                        rows={6}
                        value={imagesText}
                        onChange={(e) => setImagesText(e.target.value)}
                        placeholder="https://... (opsional)"
                        className="w-full rounded-xl bg-[#FAF8F5] p-3 font-mono text-[11px] border border-[#E6E0D6]"
                      />
                    </div>
                  )}
                </div>

                {/* Footer Save Bar */}
                <div className="flex items-center justify-between border-t border-[#E6E0D6] bg-white px-6 py-3.5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-[#265C3E] font-semibold">
                    <Check className="h-3.5 w-3.5" />
                    Tersimpan langsung ke JSONB Database + Audit Log
                  </span>
                  <button
                    type="submit"
                    disabled={savingProduct}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1A1816] px-6 py-2.5 text-xs font-bold text-[#C5A059] hover:bg-[#2C2824]"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{savingProduct ? 'Menyimpan...' : 'Simpan Produk & 3D Studio'}</span>
                  </button>
                </div>
              </form>

              {/* RIGHT: REAL-TIME THREE.JS LIVE PREVIEW (5 cols) */}
              <div className="lg:col-span-5 flex flex-col bg-[#FAF8F5]">
                <div className="flex items-center justify-between border-b border-[#E6E0D6] px-4 py-2.5 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#1A1816]">
                    <Layers className="h-3.5 w-3.5 text-[#C5A059]" />
                    Live 3D Preview
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPreviewMode((m) => (m === '3d' ? 'texture' : '3d'))}
                      className="rounded-full bg-white px-3 py-1 font-bold border border-[#E6E0D6]"
                    >
                      {previewMode === '3d' ? 'Lihat Tekstur' : 'Lihat Botol'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewLighting((l) => (l === 'daylight' ? 'evening' : 'daylight'))
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-white border border-[#E6E0D6]"
                    >
                      {previewLighting === 'daylight' ? (
                        <Sun className="h-3.5 w-3.5 text-[#C5A059]" />
                      ) : (
                        <Moon className="h-3.5 w-3.5 text-[#1A1816]" />
                      )}
                    </button>
                  </div>
                </div>
                <div className="flex-1 min-h-[320px]">
                  <Live3DPreviewCanvas
                    config={studio3d}
                    brandName={selectedBrandObj?.name ?? "L'ÉCLAT"}
                    productName={name || 'Haute Creation'}
                    sizeLabel={variants[0]?.sizeLabel || '50ml'}
                    mode={previewMode}
                    textureColorHex={dossier.textureColorHex}
                    textureAccentHex={dossier.textureAccentHex}
                    lighting={previewLighting}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
