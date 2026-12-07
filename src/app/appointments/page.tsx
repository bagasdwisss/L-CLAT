'use client';

import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Clock, MapPin, Video } from 'lucide-react';
import { useEcommerce } from '@/context/EcommerceProvider';
import type { AtelierAppointmentDTO } from '@/types/ecommerce';

const TIME_SLOTS = ['10:30 WIB', '13:30 WIB', '15:30 WIB', '17:30 WIB'];

export default function AtelierAppointmentsPage() {
  const { user, showToast } = useEcommerce();
  const [appointments, setAppointments] = useState<AtelierAppointmentDTO[]>([]);
  const [sessionType, setSessionType] = useState<'SCBD_PRIVATE' | 'VIDEO_CONCIERGE'>(
    'SCBD_PRIVATE'
  );
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState('2026-12-20');
  const [preferredTime, setPreferredTime] = useState(TIME_SLOTS[1]);
  const [skinConcern, setSkinConcern] = useState(
    'Analisis Skin Barrier, Anti-Aging Seluler & Rekomendasi La Mer / La Prairie'
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name);
      setCustomerEmail((prev) => prev || user.email);
    }
    fetch('/api/appointments', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { appointments?: AtelierAppointmentDTO[] }) => {
        setAppointments(d.appointments ?? []);
      })
      .catch(() => {});
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName,
        customerEmail,
        phone,
        sessionType,
        preferredDate,
        preferredTime,
        skinConcern,
      }),
    });
    setSubmitting(false);
    const data = (await res.json()) as { appointment?: AtelierAppointmentDTO; error?: string };
    if (!res.ok || !data.appointment) {
      showToast(data.error ?? 'Gagal membuat janji temu.');
      return;
    }
    setAppointments((prev) => [data.appointment!, ...prev]);
    showToast('Reservasi Private SCBD Atelier Anda telah dikonfirmasi!');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-[#E6E0D6] pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
          O2O Private Clienteling • District 8 SCBD
        </p>
        <h1 className="mt-1 font-serif text-4xl sm:text-5xl font-semibold text-[#1A1816]">
          Private SCBD Atelier Appointment
        </h1>
        <p className="mt-2 max-w-2xl text-xs sm:text-sm text-[#6E675F]">
          Jadwalkan sesi konsultasi kulit privat 1-on-1 bersama Senior Beauty Concierge di Treasury Tower Lt. 28, District 8 SCBD Jakarta Selatan, atau melalui sesi Video Concierge eksklusif.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-[28px] bg-white p-6 sm:p-8 border border-[#E6E0D6] space-y-5 text-xs"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSessionType('SCBD_PRIVATE')}
              className={`rounded-2xl p-4 text-left border transition ${
                sessionType === 'SCBD_PRIVATE'
                  ? 'bg-[#1A1816] text-[#FAF8F5] border-[#C5A059]'
                  : 'bg-[#FAF8F5] text-[#1A1816] border-[#E6E0D6]'
              }`}
            >
              <MapPin className="h-4 w-4 text-[#C5A059]" />
              <p className="mt-2 font-bold">SCBD Private Suite (Offline)</p>
              <p className="mt-0.5 text-[11px] opacity-80">
                District 8 Treasury Tower Lt. 28 + Complimentary Champagne &amp; Skin Analysis.
              </p>
            </button>
            <button
              type="button"
              onClick={() => setSessionType('VIDEO_CONCIERGE')}
              className={`rounded-2xl p-4 text-left border transition ${
                sessionType === 'VIDEO_CONCIERGE'
                  ? 'bg-[#1A1816] text-[#FAF8F5] border-[#C5A059]'
                  : 'bg-[#FAF8F5] text-[#1A1816] border-[#E6E0D6]'
              }`}
            >
              <Video className="h-4 w-4 text-[#C5A059]" />
              <p className="mt-2 font-bold">Private Video Concierge</p>
              <p className="mt-0.5 text-[11px] opacity-80">
                Konsultasi langsung 30 menit dengan kurator INCI &amp; pengiriman discovery kit.
              </p>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-bold text-[#1A1816]">Nama Lengkap</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nama Anda"
                className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 border border-[#E6E0D6]"
              />
            </div>
            <div>
              <label className="font-bold text-[#1A1816]">Email</label>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="email@domain.com"
                className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 border border-[#E6E0D6]"
              />
            </div>
            <div>
              <label className="font-bold text-[#1A1816]">No. WhatsApp / Telepon</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812-xxxx-xxxx"
                className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 border border-[#E6E0D6]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-[#1A1816]">Tanggal Kunjungan</label>
              <input
                type="date"
                required
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="mt-1 w-full rounded-xl bg-[#FAF8F5] px-3.5 py-2.5 border border-[#E6E0D6]"
              />
            </div>
            <div>
              <label className="font-bold text-[#1A1816]">Pilih Slot Waktu</label>
              <div className="mt-1 grid grid-cols-2 gap-2">
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setPreferredTime(slot)}
                    className={`rounded-xl py-2 font-bold border transition ${
                      preferredTime === slot
                        ? 'bg-[#1A1816] text-[#C5A059] border-[#1A1816]'
                        : 'bg-[#FAF8F5] text-[#1A1816] border-[#E6E0D6]'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="font-bold text-[#1A1816]">Fokus Kondisi Kulit / Maison Pilihan</label>
            <textarea
              rows={3}
              value={skinConcern}
              onChange={(e) => setSkinConcern(e.target.value)}
              className="mt-1 w-full rounded-xl bg-[#FAF8F5] p-3.5 border border-[#E6E0D6]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#1A1816] py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#C5A059] hover:bg-[#2C2824] disabled:opacity-50"
          >
            {submitting ? 'Memproses Reservasi...' : 'Konfirmasi Reservasi Private Atelier'}
          </button>
        </form>

        {/* Right: Confirmed Bookings & SCBD Concierge Info */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-[28px] bg-[#1A1816] p-6 text-[#FAF8F5] border border-[#C5A059]/40 space-y-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C5A059]">
              Flagship Lounge Address
            </p>
            <h2 className="font-serif text-2xl font-semibold">
              L&apos;ÉCLAT Private Suite — District 8 SCBD
            </h2>
            <p className="text-xs leading-relaxed text-[#FAF8F5]/80">
              Treasury Tower Lantai 28, Jl. Jend. Sudirman Kav. 52–53, SCBD Lot 28, Jakarta Selatan 12190. Parkir Valet VIP tersedia di Lobby Utama.
            </p>
          </div>

          <div className="rounded-[28px] bg-white p-6 border border-[#E6E0D6] space-y-3">
            <h3 className="font-serif text-2xl font-semibold text-[#1A1816]">
              Jadwal Reservasi Anda ({appointments.length})
            </h3>
            {appointments.length === 0 ? (
              <p className="text-xs text-[#6E675F]">
                Belum ada reservasi tercatat pada akun ini. Buat jadwal pertama Anda melalui formulir di samping.
              </p>
            ) : (
              appointments.map((apt) => (
                <div
                  key={apt.id}
                  className="rounded-2xl bg-[#FAF8F5] p-4 border border-[#E6E0D6] text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#1A1816]">
                      {apt.sessionType === 'SCBD_PRIVATE'
                        ? 'SCBD Private Suite'
                        : 'Video Concierge'}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#ECF4EF] px-2.5 py-0.5 text-[10px] font-bold text-[#265C3E]">
                      <CheckCircle2 className="h-3 w-3" />
                      {apt.status}
                    </span>
                  </div>
                  <p className="inline-flex items-center gap-2 text-[#6E675F]">
                    <Calendar className="h-3.5 w-3.5 text-[#C5A059]" />
                    <span>{apt.preferredDate}</span>
                    <Clock className="h-3.5 w-3.5 text-[#C5A059] ml-1" />
                    <span>{apt.preferredTime}</span>
                  </p>
                  <p className="text-[11px] text-[#6E675F]">{apt.skinConcern}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
