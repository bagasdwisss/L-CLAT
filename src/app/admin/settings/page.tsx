'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, Check, Globe, Plus, Save, Sparkles, Trash2 } from 'lucide-react';
import { useEcommerce } from '@/context/EcommerceProvider';
import type {
  AtelierAppointmentDTO,
  CmsSectionDTO,
  DeluxeSampleDTO,
  StoreSettingsDTO,
} from '@/types/ecommerce';

export default function AdminSettingsCmsPage() {
  const { showToast } = useEcommerce();
  const [tab, setTab] = useState<'cms' | 'samples' | 'shipping' | 'appointments'>('cms');

  const [settings, setSettings] = useState<StoreSettingsDTO | null>(null);
  const [cmsSections, setCmsSections] = useState<CmsSectionDTO[]>([]);
  const [samples, setSamples] = useState<DeluxeSampleDTO[]>([]);
  const [appointments, setAppointments] = useState<AtelierAppointmentDTO[]>([]);
  const [saving, setSaving] = useState(false);

  // New Deluxe Sample Form
  const [smpBrand, setSmpBrand] = useState('');
  const [smpName, setSmpName] = useState('');
  const [smpSize, setSmpSize] = useState('5ml');
  const [smpStock, setSmpStock] = useState(25);

  const loadAll = useCallback(async () => {
    const [setRes, aptRes] = await Promise.all([
      fetch('/api/settings', { cache: 'no-store' }),
      fetch('/api/appointments', { cache: 'no-store' }),
    ]);
    if (setRes.ok) {
      const d = (await setRes.json()) as {
        settings: StoreSettingsDTO;
        cmsSections: CmsSectionDTO[];
        deluxeSamples: DeluxeSampleDTO[];
      };
      setSettings(d.settings);
      setCmsSections(d.cmsSections ?? []);
      setSamples(d.deluxeSamples ?? []);
    }
    if (aptRes.ok) {
      const d = (await aptRes.json()) as { appointments: AtelierAppointmentDTO[] };
      setAppointments(d.appointments ?? []);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSaveSettings = async () => {
    if (!settings) return;
    setSaving(true);
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'settings', settings }),
    });
    setSaving(false);
    if (res.ok) {
      showToast('Konfigurasi Toko, Hero, Kurir & Kurs Mata Uang tersimpan live!');
      loadAll();
    }
  };

  const handleSaveCmsSection = async (sec: CmsSectionDTO) => {
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'cms', cmsSection: sec }),
    });
    if (res.ok) {
      showToast(`Blok editorial "${sec.title}" diperbarui (${sec.status})!`);
      loadAll();
    }
  };

  const handleCreateSample = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/samples', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        brand: smpBrand,
        name: smpName,
        sizeLabel: smpSize,
        stock: smpStock,
        isActive: true,
      }),
    });
    if (res.ok) {
      setSmpBrand('');
      setSmpName('');
      showToast('Sampel Deluxe baru ditambahkan ke pool /cart!');
      loadAll();
    }
  };

  const handleDeleteSample = async (id: string) => {
    await fetch(`/api/samples?id=${id}`, { method: 'DELETE' });
    showToast('Sampel dihapus.');
    loadAll();
  };

  const handleUpdateAppointment = async (
    id: string,
    status: 'CONFIRMED' | 'COMPLETED' | 'CANCELLED'
  ) => {
    const res = await fetch('/api/appointments', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      showToast(`Status reservasi diperbarui menjadi ${status}.`);
      loadAll();
    }
  };

  if (!settings) {
    return <div className="h-64 rounded-[24px] shimmer-sand" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
            Zero-Hardcode Storefront Control
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold">
            CMS, Sampel Deluxe, Kurir &amp; SCBD Suite
          </h1>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={handleSaveSettings}
          className="inline-flex items-center gap-2 rounded-full bg-[#1A1816] px-6 py-2.5 text-xs font-bold text-[#C5A059]"
        >
          <Save className="h-3.5 w-3.5" />
          <span>{saving ? 'Menyimpan...' : 'Simpan Semua Konfigurasi'}</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 text-xs font-bold">
        {[
          { id: 'cms' as const, label: '1. Hero & Editorial CMS' },
          { id: 'samples' as const, label: `2. Sampel Deluxe (${samples.length})` },
          { id: 'shipping' as const, label: '3. Kurir, Asuransi & Kurs (4 Mata Uang)' },
          { id: 'appointments' as const, label: `4. Janji SCBD (${appointments.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-full px-4 py-2 transition ${
              tab === t.id
                ? 'bg-[#1A1816] text-[#C5A059]'
                : 'admin-surface bg-white border border-[#E6E0D6]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: HERO & EDITORIAL CMS */}
      {tab === 'cms' && (
        <div className="space-y-6 text-xs">
          <div className="admin-surface rounded-[24px] bg-white p-6 border border-[#E6E0D6] space-y-4">
            <h2 className="font-serif text-2xl font-semibold">Homepage Hero Banner</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold">Hero Eyebrow Badge</label>
                <input
                  type="text"
                  value={settings.heroBadge}
                  onChange={(e) => setSettings({ ...settings, heroBadge: e.target.value })}
                  className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 text-[#1A1816] border border-[#E6E0D6]"
                />
              </div>
              <div>
                <label className="font-bold">Hero Display Title</label>
                <input
                  type="text"
                  value={settings.heroTitle}
                  onChange={(e) => setSettings({ ...settings, heroTitle: e.target.value })}
                  className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 text-[#1A1816] border border-[#E6E0D6]"
                />
              </div>
            </div>
            <div>
              <label className="font-bold">Hero Subtitle Copy</label>
              <textarea
                rows={2}
                value={settings.heroSubtitle}
                onChange={(e) => setSettings({ ...settings, heroSubtitle: e.target.value })}
                className="mt-1 w-full rounded-xl bg-[#FAF8F5] p-3 text-[#1A1816] border border-[#E6E0D6]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-4 border-t border-[#E6E0D6] pt-3">
              <label className="inline-flex items-center gap-2 font-bold">
                <input
                  type="checkbox"
                  checked={settings.showAnnouncement}
                  onChange={(e) =>
                    setSettings({ ...settings, showAnnouncement: e.target.checked })
                  }
                />
                Aktifkan Top Announcement Bar di Navbar (Default: Nonaktif)
              </label>
              {settings.showAnnouncement && (
                <input
                  type="text"
                  value={settings.announcementText}
                  onChange={(e) =>
                    setSettings({ ...settings, announcementText: e.target.value })
                  }
                  placeholder="Teks pengumuman tipis di atas navbar..."
                  className="flex-1 rounded-xl bg-[#FAF8F5] px-3 py-2 text-[#1A1816] border border-[#E6E0D6]"
                />
              )}
            </div>
          </div>

          <div className="admin-surface rounded-[24px] bg-white p-6 border border-[#E6E0D6] space-y-4">
            <h2 className="font-serif text-2xl font-semibold">
              Blok Editorial Homepage (Draft / Published)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cmsSections.map((sec) => (
                <div
                  key={sec.id}
                  className="admin-subsurface rounded-2xl bg-[#FAF8F5] p-4 border border-[#E6E0D6] space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold text-[#C5A059]">
                      KEY: {sec.sectionKey}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleSaveCmsSection({
                          ...sec,
                          status: sec.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED',
                        })
                      }
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        sec.status === 'PUBLISHED'
                          ? 'bg-[#ECF4EF] text-[#265C3E]'
                          : 'bg-[#FDF4E7] text-[#A35C14]'
                      }`}
                    >
                      {sec.status}
                    </button>
                  </div>
                  <input
                    type="text"
                    value={sec.title}
                    onChange={(e) =>
                      setCmsSections((prev) =>
                        prev.map((x) => (x.id === sec.id ? { ...x, title: e.target.value } : x))
                      )
                    }
                    className="w-full rounded-xl bg-white px-3 py-2 font-bold text-[#1A1816] border border-[#E6E0D6]"
                  />
                  <textarea
                    rows={2}
                    value={sec.body}
                    onChange={(e) =>
                      setCmsSections((prev) =>
                        prev.map((x) => (x.id === sec.id ? { ...x, body: e.target.value } : x))
                      )
                    }
                    className="w-full rounded-xl bg-white p-2.5 text-[#1A1816] border border-[#E6E0D6]"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveCmsSection(sec)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#1A1816] px-4 py-1.5 font-bold text-[#C5A059]"
                  >
                    <Check className="h-3 w-3" /> Simpan Blok CMS
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DELUXE SAMPLES POOL CRUD */}
      {tab === 'samples' && (
        <div className="space-y-5 text-xs">
          <form
            onSubmit={handleCreateSample}
            className="admin-surface rounded-[24px] bg-white p-6 border border-[#E6E0D6] space-y-3"
          >
            <p className="inline-flex items-center gap-1.5 font-bold">
              <Sparkles className="h-4 w-4 text-[#C5A059]" />
              Tambah Sampel Miniatur Gratis (Otomatis muncul di `/cart`)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              <input
                type="text"
                required
                value={smpBrand}
                onChange={(e) => setSmpBrand(e.target.value)}
                placeholder="Brand (mis. La Mer)"
                className="rounded-xl bg-[#FAF8F5] px-3 py-2 text-[#1A1816] border border-[#E6E0D6]"
              />
              <input
                type="text"
                required
                value={smpName}
                onChange={(e) => setSmpName(e.target.value)}
                placeholder="Nama Miniatur"
                className="sm:col-span-2 rounded-xl bg-[#FAF8F5] px-3 py-2 text-[#1A1816] border border-[#E6E0D6]"
              />
              <input
                type="text"
                value={smpSize}
                onChange={(e) => setSmpSize(e.target.value)}
                placeholder="Ukuran (5ml)"
                className="rounded-xl bg-[#FAF8F5] px-3 py-2 text-[#1A1816] border border-[#E6E0D6]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-full bg-[#1A1816] px-4 py-2 font-bold text-[#C5A059]"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {samples.map((smp) => (
              <div
                key={smp.id}
                className="admin-surface rounded-2xl bg-white p-4 border border-[#E6E0D6] flex items-center justify-between gap-2"
              >
                <div>
                  <p className="text-[10px] font-bold uppercase text-[#C5A059]">{smp.brand}</p>
                  <p className="font-bold">{smp.name}</p>
                  <p className="text-[11px] text-[#6E675F] tabular-nums">
                    {smp.sizeLabel} • Stok: {smp.stock}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteSample(smp.id)}
                  className="p-2 text-[#8E2323]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SHIPPING, INSURANCE & MULTI-CURRENCY */}
      {tab === 'shipping' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <div className="admin-surface rounded-[24px] bg-white p-6 border border-[#E6E0D6] space-y-4">
            <h2 className="font-serif text-2xl font-semibold">
              Origin HQ, Asuransi &amp; Ambang VIP
            </h2>
            <div>
              <label className="font-bold">Nama Origin HQ Pengiriman</label>
              <input
                type="text"
                value={settings.originName}
                onChange={(e) => setSettings({ ...settings, originName: e.target.value })}
                className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3 py-2 text-[#1A1816] border border-[#E6E0D6]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold">Tarif Asuransi (Desimal, mis. 0.002 = 0.2%)</label>
                <input
                  type="number"
                  step="0.0005"
                  value={settings.insuranceRate}
                  onChange={(e) =>
                    setSettings({ ...settings, insuranceRate: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3 py-2 tabular-nums text-[#1A1816] border border-[#E6E0D6]"
                />
              </div>
              <div>
                <label className="font-bold">Minimum VIP White-Glove (IDR)</label>
                <input
                  type="number"
                  value={settings.vipFreeShippingMin}
                  onChange={(e) =>
                    setSettings({ ...settings, vipFreeShippingMin: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3 py-2 tabular-nums text-[#1A1816] border border-[#E6E0D6]"
                />
              </div>
            </div>
          </div>

          <div className="admin-surface rounded-[24px] bg-white p-6 border border-[#E6E0D6] space-y-4">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-[#C5A059]" />
              <h2 className="font-serif text-2xl font-semibold">
                Kurs Multi-Currency (Terhadap 1 IDR)
              </h2>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {(['USD', 'SGD', 'EUR'] as const).map((code) => (
                <div key={code}>
                  <label className="font-bold">1 {code} dalam IDR</label>
                  <input
                    type="number"
                    value={settings.currencyRates[code]}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        currencyRates: {
                          ...settings.currencyRates,
                          [code]: Number(e.target.value),
                        },
                      })
                    }
                    className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3 py-2 font-bold tabular-nums text-[#1A1816] border border-[#E6E0D6]"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PRIVATE SCBD ATELIER APPOINTMENTS */}
      {tab === 'appointments' && (
        <div className="admin-surface rounded-[24px] bg-white p-6 border border-[#E6E0D6] space-y-4 text-xs">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#C5A059]" />
            <h2 className="font-serif text-2xl font-semibold">
              Reservasi Private SCBD Suite &amp; Video Concierge
            </h2>
          </div>
          <div className="space-y-3">
            {appointments.map((apt) => (
              <div
                key={apt.id}
                className="admin-subsurface flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-[#FAF8F5] p-4 border border-[#E6E0D6]"
              >
                <div>
                  <p className="font-bold">
                    {apt.customerName} ({apt.customerEmail}) • {apt.phone}
                  </p>
                  <p className="text-[#C5A059] font-semibold">
                    {apt.sessionType === 'SCBD_PRIVATE'
                      ? 'SCBD Private Suite (Treasury Tower Lt. 28)'
                      : 'Video Concierge'}{' '}
                    • {apt.preferredDate} ({apt.preferredTime})
                  </p>
                  <p className="text-[#6E675F] mt-0.5">{apt.skinConcern}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-white px-3 py-1 font-bold text-[#1A1816] border border-[#E6E0D6]">
                    {apt.status}
                  </span>
                  {apt.status !== 'COMPLETED' && (
                    <button
                      type="button"
                      onClick={() => handleUpdateAppointment(apt.id, 'COMPLETED')}
                      className="rounded-full bg-[#265C3E] px-3 py-1 font-bold text-white"
                    >
                      Selesai
                    </button>
                  )}
                  {apt.status !== 'CANCELLED' && (
                    <button
                      type="button"
                      onClick={() => handleUpdateAppointment(apt.id, 'CANCELLED')}
                      className="rounded-full bg-[#FCECEC] px-3 py-1 font-bold text-[#8E2323]"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
