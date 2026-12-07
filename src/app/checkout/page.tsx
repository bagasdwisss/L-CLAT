'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Clock, Plus, ShieldCheck } from 'lucide-react';
import { BrandIcon } from '@/components/ui/BrandAssets';
import { useEcommerce } from '@/context/EcommerceProvider';
import { INDONESIAN_CITY_COORDS, SCBD_ATELIER_HQ } from '@/data/seed-data';
import type { AddressDTO, OrderDTO } from '@/types/ecommerce';

const COURIERS = [
  {
    id: 'white-glove',
    name: "L'ÉCLAT White-Glove Courier (Same Day Jabodetabek)",
    cost: 0,
    eta: 'Tiba Hari Ini (3–5 Jam dari SCBD)',
  },
  {
    id: 'paxel-luxury',
    name: 'Paxel Luxury Cold-Chain Priority (Nasional 18°C)',
    cost: 65000,
    eta: '1 Hari Kerja (Rantai Dingin)',
  },
  {
    id: 'jne-yes',
    name: 'JNE YES Vault Priority (Nasional)',
    cost: 55000,
    eta: '1–2 Hari Kerja',
  },
];

const PAYMENT_METHODS = [
  { id: 'BCA Virtual Account', sub: 'VA Statis: 8801 0829 2026 991' },
  { id: 'Mandiri Virtual Account', sub: 'VA Statis: 8902 2718 2026 440' },
  { id: 'QRIS Atelier Instant', sub: 'Scan QRIS L’ÉCLAT Indonesia' },
  { id: 'Kartu Kredit Visa / Mastercard', sub: '0% Cicilan 3/6 Bulan' },
];

export default function CheckoutPage() {
  const router = useRouter();
  const {
    cartItems,
    formatPrice,
    refreshCart,
    refreshNotifications,
    showToast,
  } = useEcommerce();

  const [addresses, setAddresses] = useState<AddressDTO[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [showAddAddress, setShowAddAddress] = useState(false);

  // New Address Form
  const [addrLabel, setAddrLabel] = useState('Rumah');
  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [cityIdx, setCityIdx] = useState(0);

  const [selectedCourier, setSelectedCourier] = useState(COURIERS[0]);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0].id);

  // Prefs carried from /cart
  const [prefs, setPrefs] = useState<{
    voucherCode: string;
    discountAmount: number;
    giftWrap: boolean;
    giftNote: string;
    selectedSamples: string[];
  }>({
    voucherCode: '',
    discountAmount: 0,
    giftWrap: true,
    giftNote: '',
    selectedSamples: [],
  });

  const [pendingOrder, setPendingOrder] = useState<OrderDTO | null>(null);
  const [countdownSec, setCountdownSec] = useState(3599);
  const [submitting, setSubmitting] = useState(false);
  const [simulatingPay, setSimulatingPay] = useState(false);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('leclat_checkout_prefs');
      if (saved) setPrefs(JSON.parse(saved));
    } catch {}

    fetch('/api/addresses', { cache: 'no-store' })
      .then((r) => r.json())
      .then((data: { addresses?: AddressDTO[] }) => {
        const list = data.addresses ?? [];
        setAddresses(list);
        if (list.length > 0) {
          setSelectedAddressId(list[0].id);
        } else {
          setShowAddAddress(true);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!pendingOrder) return;
    const timer = setInterval(() => {
      setCountdownSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [pendingOrder]);

  const handleSaveNewAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const cityPreset = INDONESIAN_CITY_COORDS[cityIdx];
    const res = await fetch('/api/addresses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        label: addrLabel,
        recipientName,
        phone,
        fullAddress,
        city: cityPreset.city,
        postalCode: cityPreset.postalCode,
        latitude: cityPreset.latitude,
        longitude: cityPreset.longitude,
        isDefault: addresses.length === 0,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { address: AddressDTO; addresses: AddressDTO[] };
      setAddresses(data.addresses);
      setSelectedAddressId(data.address.id);
      setShowAddAddress(false);
      showToast('Alamat pengiriman berhasil ditambahkan.');
    }
  };

  const subtotal = cartItems.reduce((s, item) => s + item.priceIdr * item.quantity, 0);
  const insuranceCost = Math.round(subtotal * 0.002);
  const totalAmount = Math.max(
    0,
    subtotal + selectedCourier.cost + insuranceCost - prefs.discountAmount
  );

  const handleCreatePendingOrder = async () => {
    if (!selectedAddressId) {
      showToast('Pilih atau tambahkan alamat pengiriman terlebih dahulu.');
      return;
    }
    setSubmitting(true);
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        addressId: selectedAddressId,
        courierName: selectedCourier.name,
        shippingCost: selectedCourier.cost,
        voucherCode: prefs.voucherCode || undefined,
        paymentMethod,
        giftWrap: prefs.giftWrap,
        giftNote: prefs.giftNote,
        selectedSamples: prefs.selectedSamples,
      }),
    });
    const data = (await res.json()) as { order?: OrderDTO; error?: string };
    setSubmitting(false);

    if (!res.ok || !data.order) {
      showToast(data.error ?? 'Gagal membuat pesanan.');
      return;
    }
    setPendingOrder(data.order);
    await refreshNotifications();
  };

  const handleSimulatePaymentSuccess = async () => {
    if (!pendingOrder) return;
    setSimulatingPay(true);
    const res = await fetch(`/api/orders/${pendingOrder.orderNumber}/pay`, {
      method: 'POST',
    });
    setSimulatingPay(false);

    if (res.ok) {
      sessionStorage.removeItem('leclat_checkout_prefs');
      await refreshCart();
      await refreshNotifications();
      showToast('Pembayaran terkonfirmasi! Mengalihkan ke Live Delivery Tracking...');
      router.push(`/orders/${pendingOrder.orderNumber}/track`);
    } else {
      showToast('Gagal mensimulasikan pembayaran.');
    }
  };

  const mins = String(Math.floor(countdownSec / 60)).padStart(2, '0');
  const secs = String(countdownSec % 60).padStart(2, '0');

  // STEP 2 SCREEN: STATIC PAYMENT INSTRUCTIONS + PORTFOLIO SIMULATION BUTTON (PRD 5.4)
  if (pendingOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-[28px] bg-white p-8 shadow-xl border border-[#E6E0D6] space-y-6">
          <div className="flex items-center justify-between border-b border-[#E6E0D6] pb-4">
            <div>
              <span className="rounded-full bg-[#FDF4E7] px-3 py-1 text-[11px] font-bold text-[#A35C14]">
                STATUS: PENDING PAYMENT
              </span>
              <h1 className="mt-2 font-serif text-3xl font-semibold text-[#1A1816]">
                Instruksi Pembayaran Statis
              </h1>
              <p className="text-xs text-[#6E675F]">
                Nomor Pesanan: <strong>{pendingOrder.orderNumber}</strong>
              </p>
            </div>

            <div className="text-right">
              <p className="inline-flex items-center gap-1 text-xs font-bold text-[#A35C14]">
                <Clock className="h-3.5 w-3.5" />
                00:{mins}:{secs}
              </p>
              <p className="text-[11px] text-[#6E675F]">Batas Waktu</p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#FAF8F5] p-5 border border-[#E6E0D6] space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#6E675F]">Metode Pembayaran</span>
              <span className="font-bold text-[#1A1816]">{pendingOrder.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E675F]">Nomor Rekening / Kode Bayar</span>
              <span className="font-mono font-bold text-[#C5A059]">
                8801 0829 2026 {pendingOrder.orderNumber.slice(-4)}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#E6E0D6] pt-2 text-sm font-bold text-[#1A1816]">
              <span>Total Pembayaran</span>
              <span>{formatPrice(pendingOrder.totalAmount)}</span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#ECF4EF] p-4 text-xs text-[#265C3E] border border-[#265C3E]/25">
            <p className="font-bold">Mode Simulasi Portofolio (Atomic Prisma Transaction):</p>
            <p className="mt-1 leading-relaxed">
              Menekan tombol di bawah akan mengubah status menjadi <strong>PAID</strong>, memotong stok varian di database secara atomik, mengosongkan keranjang, mencatat log keberangkatan dari <strong>{SCBD_ATELIER_HQ.shortName}</strong>, dan membuka peta animasi truk *real-time*.
            </p>
          </div>

          <button
            type="button"
            disabled={simulatingPay}
            onClick={handleSimulatePaymentSuccess}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1A1816] py-4 text-xs font-bold uppercase tracking-[0.16em] text-[#C5A059] shadow-lg transition hover:bg-[#2C2824] disabled:opacity-50"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>
              {simulatingPay
                ? 'Memproses Transaksi Atomik...'
                : 'Simulasikan Pembayaran Berhasil →'}
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <div className="border-b border-[#E6E0D6] pb-5">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
          White-Glove SCBD Dispatch
        </p>
        <h1 className="mt-1 font-serif text-4xl font-semibold text-[#1A1816]">
          Checkout &amp; Pengiriman
        </h1>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* 1. Shipping Address with City Coordinates */}
          <section className="rounded-[24px] bg-white p-6 border border-[#E6E0D6] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <BrandIcon name="tracking/destination-pin" size={20} />
                <h2 className="font-serif text-2xl font-semibold text-[#1A1816]">
                  1. Alamat Tujuan Pengiriman
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddAddress((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full bg-[#FAF8F5] px-3.5 py-1.5 text-xs font-bold text-[#1A1816] border border-[#E6E0D6] hover:border-[#C5A059]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Alamat Baru</span>
              </button>
            </div>

            {addresses.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((addr) => {
                  const active = addr.id === selectedAddressId;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`rounded-2xl p-4 text-left text-xs transition border ${
                        active
                          ? 'bg-[#1A1816] text-[#FAF8F5] border-[#C5A059]'
                          : 'bg-[#FAF8F5] text-[#1A1816] border-[#E6E0D6]'
                      }`}
                    >
                      <span className="rounded-full bg-[#C5A059]/20 px-2 py-0.5 text-[10px] font-bold text-[#C5A059]">
                        {addr.label}
                      </span>
                      <p className="mt-1.5 font-bold">{addr.recipientName}</p>
                      <p className="opacity-80">{addr.phone}</p>
                      <p className="mt-1 opacity-85">
                        {addr.fullAddress}, {addr.city} {addr.postalCode}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

            {showAddAddress && (
              <form
                onSubmit={handleSaveNewAddress}
                className="rounded-2xl bg-[#FAF8F5] p-4 border border-[#E6E0D6] space-y-3 text-xs"
              >
                <p className="font-bold text-[#1A1816]">Tambah Alamat &amp; Koordinat Peta Rute</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    required
                    value={addrLabel}
                    onChange={(e) => setAddrLabel(e.target.value)}
                    placeholder="Label (Rumah / Kantor)"
                    className="rounded-xl bg-white px-3.5 py-2 border border-[#E6E0D6]"
                  />
                  <input
                    type="text"
                    required
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Nama Penerima"
                    className="rounded-xl bg-white px-3.5 py-2 border border-[#E6E0D6]"
                  />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="No. Telepon"
                    className="rounded-xl bg-white px-3.5 py-2 border border-[#E6E0D6]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <select
                    value={cityIdx}
                    onChange={(e) => setCityIdx(Number(e.target.value))}
                    className="rounded-xl bg-white px-3.5 py-2 border border-[#E6E0D6] font-semibold"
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
                    placeholder="Nama Jalan, Nomor Rumah / Gedung"
                    className="rounded-xl bg-white px-3.5 py-2 border border-[#E6E0D6]"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-[#1A1816] px-5 py-2 font-bold text-[#FAF8F5]"
                >
                  Simpan Alamat Ini
                </button>
              </form>
            )}
          </section>

          {/* 2. Courier & Mandatory Insurance */}
          <section className="rounded-[24px] bg-white p-6 border border-[#E6E0D6] space-y-4">
            <div className="flex items-center gap-2.5">
              <BrandIcon name="tracking/delivery-truck" size={24} />
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#1A1816]">
                  2. Ekspedisi &amp; Asuransi Pengiriman
                </h2>
                <p className="text-xs text-[#6E675F]">
                  Titik Asal Pengiriman: <strong>{SCBD_ATELIER_HQ.shortName}</strong>
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {COURIERS.map((c) => {
                const active = selectedCourier.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCourier(c)}
                    className={`flex w-full items-center justify-between rounded-2xl p-4 text-left text-xs transition border ${
                      active
                        ? 'bg-[#F7F1E3] border-[#C5A059]'
                        : 'bg-[#FAF8F5] border-[#E6E0D6]'
                    }`}
                  >
                    <div>
                      <p className="font-bold text-[#1A1816]">{c.name}</p>
                      <p className="text-[#6E675F]">{c.eta}</p>
                    </div>
                    <span className="font-bold text-[#1A1816]">
                      {c.cost === 0 ? 'GRATIS' : formatPrice(c.cost)}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 rounded-2xl bg-[#ECF4EF] px-4 py-3 text-xs text-[#265C3E]">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>
                Asuransi Perlindungan Barang Mewah Wajib (0.2% dari subtotal):{' '}
                <strong>{formatPrice(insuranceCost)}</strong>
              </span>
            </div>
          </section>

          {/* 3. Static Payment Method */}
          <section className="rounded-[24px] bg-white p-6 border border-[#E6E0D6] space-y-4">
            <div className="flex items-center gap-2.5">
              <BrandIcon name="storefront/checkout-card" size={20} />
              <h2 className="font-serif text-2xl font-semibold text-[#1A1816]">
                3. Metode Pembayaran
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PAYMENT_METHODS.map((pm) => {
                const active = paymentMethod === pm.id;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`rounded-2xl p-4 text-left text-xs transition border ${
                      active
                        ? 'bg-[#1A1816] text-[#FAF8F5] border-[#C5A059]'
                        : 'bg-[#FAF8F5] text-[#1A1816] border-[#E6E0D6]'
                    }`}
                  >
                    <p className="font-bold">{pm.id}</p>
                    <p className="mt-0.5 text-[11px] opacity-75">{pm.sub}</p>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Summary */}
        <div className="lg:col-span-4 rounded-[28px] bg-white p-6 border border-[#E6E0D6] space-y-4 lg:sticky lg:top-24">
          <h2 className="font-serif text-2xl font-semibold text-[#1A1816]">
            Konfirmasi Akhir
          </h2>

          <div className="max-h-52 overflow-y-auto space-y-2 border-b border-[#E6E0D6] pb-3 text-xs">
            {cartItems.map((item) => (
              <div key={item.id} className="flex justify-between gap-2">
                <span className="truncate text-[#6E675F]">
                  {item.quantity}× {item.productName} ({item.sizeLabel})
                </span>
                <span className="shrink-0 font-semibold text-[#1A1816]">
                  {formatPrice(item.priceIdr * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between text-[#6E675F]">
              <span>Subtotal</span>
              <span className="font-semibold text-[#1A1816]">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[#6E675F]">
              <span>Ongkos Kirim</span>
              <span className="font-semibold text-[#1A1816]">
                {selectedCourier.cost === 0 ? 'GRATIS' : formatPrice(selectedCourier.cost)}
              </span>
            </div>
            <div className="flex justify-between text-[#6E675F]">
              <span>Asuransi Wajib (0.2%)</span>
              <span className="font-semibold text-[#1A1816]">{formatPrice(insuranceCost)}</span>
            </div>
            {prefs.discountAmount > 0 && (
              <div className="flex justify-between font-bold text-[#265C3E]">
                <span>Diskon ({prefs.voucherCode})</span>
                <span>-{formatPrice(prefs.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-[#E6E0D6] pt-3 text-base font-bold text-[#1A1816]">
              <span>Total Tagihan</span>
              <span>{formatPrice(totalAmount)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={submitting || cartItems.length === 0}
            onClick={handleCreatePendingOrder}
            className="w-full rounded-full bg-[#1A1816] py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#FAF8F5] transition hover:bg-[#2C2824] disabled:opacity-40"
          >
            {submitting ? 'Membuat Pesanan...' : 'Buat Pesanan Sekarang'}
          </button>
        </div>
      </div>
    </div>
  );
}
