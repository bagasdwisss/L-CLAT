'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CheckCircle2,
  Layers,
  Moon,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { useEcommerce } from '@/context/EcommerceProvider';
import type { ProductDTO } from '@/types/ecommerce';

const LAYER_ORDER: Record<string, number> = {
  Cleanser: 1,
  Essence: 2,
  Serum: 3,
  'Eye Care': 4,
  Cream: 5,
  Mask: 6,
  Oil: 7,
};

function hasActive(p: ProductDTO, keywords: string[]): boolean {
  const hay = [
    p.name,
    p.heroIngredient,
    ...(p.inciDossier?.fullInci ?? []),
  ]
    .join(' ')
    .toLowerCase();
  return keywords.some((k) => hay.includes(k));
}

function analyzeConflicts(products: ProductDTO[]) {
  const warnings: { title: string; detail: string }[] = [];
  const synergies: string[] = [];

  const retinoids = products.filter((p) =>
    hasActive(p, ['retinol', 'retinyl', 'retinoid', 'bakuchiol'])
  );
  const exfoliants = products.filter((p) =>
    hasActive(p, ['glycolic', 'salicylic', 'lactic', 'aha', 'bha', 'pha'])
  );
  const vitaminC = products.filter((p) =>
    hasActive(p, ['ascorbic', 'vitamin c', 'ascorbyl'])
  );
  const barrier = products.filter((p) =>
    hasActive(p, ['ceramide', 'squalane', 'miracle broth', 'niacinamide', 'panthenol'])
  );

  if (retinoids.length > 0 && exfoliants.length > 0) {
    warnings.push({
      title: 'Konflik Aktif: Retinoid + Eksfolian Asam (AHA/BHA)',
      detail: `${retinoids[0].name} mengandung retinoid yang berisiko memicu over-eksfoliasi bila ditumpuk bersamaan dengan ${exfoliants[0].name}. Pindahkan salah satunya ke jadwal berbeda (AM / PM).`,
    });
  }

  if (retinoids.length > 0 && vitaminC.length > 0) {
    warnings.push({
      title: 'Perhatian pH: Retinoid + Vitamin C Murni',
      detail: `Gunakan ${vitaminC[0].name} pada ritual Pagi (AM) untuk perlindungan antioksidan, dan simpan ${retinoids[0].name} khusus untuk ritual Malam (PM).`,
    });
  }

  if (retinoids.length > 0 && barrier.length > 0) {
    synergies.push(
      `Sinergi Ideal: ${barrier[0].name} membantu menyangga skin barrier setelah pemakaian ${retinoids[0].name}.`
    );
  }
  if (products.length >= 2 && warnings.length === 0) {
    synergies.push(
      'Urutan tekstur dari paling cair ke paling pekat telah disusun otomatis tanpa konflik pH berbahaya.'
    );
  }

  return { warnings, synergies };
}

export default function RitualBuilderPage() {
  const { formatPrice, addToCartGuarded, showToast } = useEcommerce();
  const [catalog, setCatalog] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSlot, setActiveSlot] = useState<'AM' | 'PM'>('AM');
  const [amIds, setAmIds] = useState<string[]>([]);
  const [pmIds, setPmIds] = useState<string[]>([]);
  const [filterCat, setFilterCat] = useState('ALL');
  const [addingAll, setAddingAll] = useState(false);

  useEffect(() => {
    fetch('/api/products?pageSize=200', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { products?: ProductDTO[] }) => {
        const list = d.products ?? [];
        setCatalog(list);
        // Pre-curate an illustrative AM & PM starter routine
        const essence = list.find((p) => p.category === 'Essence');
        const serum = list.find((p) => p.category === 'Serum');
        const cream = list.find((p) => p.category === 'Cream');
        const retinolProd = list.find((p) => hasActive(p, ['retinol']));
        setAmIds([essence?.id, serum?.id, cream?.id].filter((x): x is string => Boolean(x)));
        setPmIds([essence?.id, retinolProd?.id, cream?.id].filter((x): x is string => Boolean(x)));
      })
      .finally(() => setLoading(false));
  }, []);

  const currentIds = activeSlot === 'AM' ? amIds : pmIds;
  const setCurrentIds = activeSlot === 'AM' ? setAmIds : setPmIds;

  const selectedSorted = useMemo(() => {
    return currentIds
      .map((id) => catalog.find((p) => p.id === id))
      .filter((p): p is ProductDTO => Boolean(p))
      .sort((a, b) => (LAYER_ORDER[a.category] ?? 9) - (LAYER_ORDER[b.category] ?? 9));
  }, [currentIds, catalog]);

  const analysis = useMemo(() => analyzeConflicts(selectedSorted), [selectedSorted]);

  const toggleProduct = (id: string) => {
    setCurrentIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 6)
    );
  };

  const totalRitualIdr = selectedSorted.reduce((s, p) => s + p.minPriceIdr, 0);

  const handleAddEntireRitual = async () => {
    if (selectedSorted.length === 0) return;
    setAddingAll(true);
    for (const prod of selectedSorted) {
      const v0 = prod.variants.find((v) => v.stock > 0) ?? prod.variants[0];
      if (v0) {
        const res = await addToCartGuarded(v0.id, 1, '/ritual');
        if (!res.ok) {
          setAddingAll(false);
          return;
        }
      }
    }
    setAddingAll(false);
    showToast(`Seluruh ${selectedSorted.length} langkah Ritual ${activeSlot} masuk ke Tas Belanja!`);
  };

  const categories = ['ALL', 'Cleanser', 'Essence', 'Serum', 'Eye Care', 'Cream', 'Mask', 'Oil'];
  const filteredCatalog =
    filterCat === 'ALL' ? catalog : catalog.filter((p) => p.category === filterCat);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E6E0D6] pb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
            Intelligent Layering &amp; Active Conflict Engine
          </p>
          <h1 className="mt-1 font-serif text-4xl sm:text-5xl font-semibold text-[#1A1816]">
            AM / PM Skincare Ritual Builder
          </h1>
          <p className="mt-2 max-w-2xl text-xs sm:text-sm text-[#6E675F]">
            Susun rutinitas kulit pagi dan malam Anda. Mesin INCI L&apos;ÉCLAT otomatis mengurutkan viskositas dari tekstur paling cair hingga krim pekat serta mendeteksi konflik bahan aktif (Retinol + AHA/BHA).
          </p>
        </div>

        <div className="inline-flex rounded-full bg-white p-1 border border-[#E6E0D6]">
          <button
            type="button"
            onClick={() => setActiveSlot('AM')}
            className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold transition ${
              activeSlot === 'AM'
                ? 'bg-[#1A1816] text-[#C5A059]'
                : 'text-[#6E675F] hover:text-[#1A1816]'
            }`}
          >
            <Sun className="h-3.5 w-3.5" />
            <span>Ritual Pagi (AM) • {amIds.length}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSlot('PM')}
            className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold transition ${
              activeSlot === 'PM'
                ? 'bg-[#1A1816] text-[#C5A059]'
                : 'text-[#6E675F] hover:text-[#1A1816]'
            }`}
          >
            <Moon className="h-3.5 w-3.5" />
            <span>Ritual Malam (PM) • {pmIds.length}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Auto-Sorted Ritual Timeline & Conflict Checker */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
          <div className="rounded-[28px] bg-white p-6 border border-[#E6E0D6] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#C5A059]" />
                <h2 className="font-serif text-2xl font-semibold text-[#1A1816]">
                  Urutan Aplikasi {activeSlot === 'AM' ? 'Pagi' : 'Malam'}
                </h2>
              </div>
              <span className="text-[11px] font-bold text-[#6E675F]">
                {selectedSorted.length} / 6 Langkah
              </span>
            </div>

            {/* Active Ingredient Conflict Alerts */}
            {analysis.warnings.map((w, i) => (
              <div
                key={i}
                className="flex items-start gap-2.5 rounded-2xl bg-[#FCECEC] p-3.5 text-xs text-[#8E2323] border border-[#8E2323]/30"
              >
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">{w.title}</p>
                  <p className="mt-0.5 leading-relaxed opacity-90">{w.detail}</p>
                </div>
              </div>
            ))}

            {analysis.synergies.map((syn, i) => (
              <div
                key={i}
                className="flex items-start gap-2.5 rounded-2xl bg-[#ECF4EF] p-3.5 text-xs text-[#265C3E] border border-[#265C3E]/25"
              >
                <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
                <p className="leading-relaxed font-medium">{syn}</p>
              </div>
            ))}

            {/* Sorted Steps */}
            <div className="space-y-2.5">
              {selectedSorted.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#6E675F]">
                  Pilih produk dari daftar di sebelah kanan untuk menyusun urutan ritual Anda.
                </p>
              ) : (
                selectedSorted.map((p, idx) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-3 rounded-2xl bg-[#FAF8F5] p-3 border border-[#E6E0D6]"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1A1816] text-xs font-bold text-[#C5A059] tabular-nums">
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#C5A059]">
                        {p.category} • {p.brandName}
                      </p>
                      <Link
                        href={`/product/${p.slug}`}
                        className="block truncate font-serif text-base font-semibold text-[#1A1816] hover:text-[#C5A059]"
                      >
                        {p.name}
                      </Link>
                      <p className="text-[10px] text-[#6E675F] truncate">
                        Tekstur: {p.inciDossier?.textureTitle} • pH {p.inciDossier?.phRange}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleProduct(p.id)}
                      aria-label="Hapus dari ritual"
                      className="p-1.5 text-[#6E675F] hover:text-[#8E2323]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {selectedSorted.length > 0 && (
              <div className="border-t border-[#E6E0D6] pt-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-[#1A1816]">
                  <span>Total Investasi Ritual {activeSlot}</span>
                  <span className="tabular-nums text-base">{formatPrice(totalRitualIdr)}</span>
                </div>
                <button
                  type="button"
                  disabled={addingAll}
                  onClick={handleAddEntireRitual}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1A1816] py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#C5A059] hover:bg-[#2C2824] disabled:opacity-50"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>
                    {addingAll
                      ? 'Menambahkan ke Tas...'
                      : `Tambah ${selectedSorted.length} Produk ke Tas Belanja`}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Product Picker */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCat(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition ${
                  filterCat === cat
                    ? 'bg-[#1A1816] text-[#FAF8F5] border-[#1A1816]'
                    : 'bg-white text-[#6E675F] border-[#E6E0D6] hover:border-[#C5A059]'
                }`}
              >
                {cat === 'ALL' ? 'Semua Kategori' : cat}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-28 rounded-2xl shimmer-sand" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredCatalog.slice(0, 24).map((p) => {
                const isSelected = currentIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => toggleProduct(p.id)}
                    className={`flex items-center gap-3 rounded-2xl p-3 text-left border transition ${
                      isSelected
                        ? 'bg-[#1A1816] text-[#FAF8F5] border-[#C5A059]'
                        : 'bg-white text-[#1A1816] border-[#E6E0D6] hover:border-[#C5A059]'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="h-16 w-16 rounded-xl object-cover shrink-0 border border-[#E6E0D6]/40"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#C5A059]">
                        {p.brandName} • {p.category}
                      </p>
                      <p className="truncate font-serif text-base font-semibold">{p.name}</p>
                      <p className="truncate text-[10px] opacity-75">
                        <Sparkles className="inline h-3 w-3 mr-0.5 text-[#C5A059]" />
                        {p.heroIngredient}
                      </p>
                      <p className="mt-1 tabular-nums text-xs font-bold">
                        {formatPrice(p.minPriceIdr)}
                      </p>
                    </div>
                    <span className="shrink-0">
                      {isSelected ? (
                        <CheckCircle2 className="h-5 w-5 text-[#C5A059]" />
                      ) : (
                        <Plus className="h-4 w-4 text-[#6E675F]" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
