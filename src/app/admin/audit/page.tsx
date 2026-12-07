'use client';

import React, { useEffect, useState } from 'react';
import { ShieldCheck, Users } from 'lucide-react';
import type { AdminAuditLogDTO, UserDTO } from '@/types/ecommerce';

export default function AdminAuditLogPage() {
  const [logs, setLogs] = useState<AdminAuditLogDTO[]>([]);
  const [team, setTeam] = useState<UserDTO[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/audit', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { logs?: AdminAuditLogDTO[]; team?: UserDTO[] }) => {
        setLogs(d.logs ?? []);
        setTeam(d.team ?? []);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C5A059]">
          Enterprise Governance &amp; Granular RBAC
        </p>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold">
          Audit Log &amp; Tim Admin Atelier
        </h1>
      </div>

      {/* Granular Admin Team Sub-Roles */}
      <div className="admin-surface rounded-[24px] bg-white p-6 border border-[#E6E0D6] space-y-4">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-[#C5A059]" />
          <h2 className="font-serif text-2xl font-semibold">
            Otoritas Tim Internal (@leclat.co.id)
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          {team.map((m) => (
            <div
              key={m.id}
              className="admin-subsurface rounded-2xl bg-[#FAF8F5] p-4 border border-[#E6E0D6]"
            >
              <span className="rounded-full bg-[#1A1816] px-2.5 py-0.5 text-[10px] font-bold text-[#C5A059]">
                {m.adminSubRole || 'SUPER_ADMIN'}
              </span>
              <p className="mt-2 font-bold text-sm">{m.name}</p>
              <p className="font-mono text-[11px] text-[#6E675F]">{m.email}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Immutable Audit Log Stream */}
      <div className="admin-surface overflow-x-auto rounded-[24px] bg-white border border-[#E6E0D6]">
        <div className="flex items-center gap-2 border-b border-[#E6E0D6] px-6 py-4">
          <ShieldCheck className="h-4 w-4 text-[#C5A059]" />
          <h2 className="font-serif text-2xl font-semibold">
            Jejak Audit Aktivitas Kronologis ({logs.length})
          </h2>
        </div>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="admin-subsurface border-b border-[#E6E0D6] bg-[#FAF8F5] text-[10px] uppercase tracking-wider text-[#6E675F]">
              <th className="px-4 py-3">Waktu</th>
              <th className="px-4 py-3">Aktor</th>
              <th className="px-4 py-3">Aksi &amp; Entitas</th>
              <th className="px-4 py-3">Ringkasan Perubahan</th>
              <th className="px-4 py-3 text-right">Payload</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E0D6]/40">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-[#6E675F]">
                  Belum ada catatan mutasi admin pada sesi ini. Setiap perubahan produk, stok, kurir, CMS, atau voucher akan tercatat otomatis di sini.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <React.Fragment key={log.id}>
                  <tr>
                    <td className="px-4 py-3 text-[11px] text-[#6E675F] tabular-nums whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString('id-ID')}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] font-bold">
                      {log.actorEmail}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-[#F7F1E3] px-2.5 py-0.5 text-[10px] font-bold text-[#A37B35]">
                        {log.action} • {log.entity}
                      </span>
                    </td>
                    <td className="px-4 py-3">{log.summary}</td>
                    <td className="px-4 py-3 text-right">
                      {(log.beforeJson || log.afterJson) && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId(expandedId === log.id ? null : log.id)
                          }
                          className="text-[11px] font-bold text-[#C5A059] underline"
                        >
                          {expandedId === log.id ? 'Tutup' : 'JSON Diff'}
                        </button>
                      )}
                    </td>
                  </tr>
                  {expandedId === log.id && (
                    <tr>
                      <td colSpan={5} className="bg-[#1A1816] px-6 py-4 text-[10px] font-mono text-[#FAF8F5]">
                        {log.beforeJson && (
                          <div className="mb-2">
                            <p className="text-[#C5A059] font-bold">BEFORE:</p>
                            <pre className="whitespace-pre-wrap break-all opacity-80">
                              {log.beforeJson}
                            </pre>
                          </div>
                        )}
                        {log.afterJson && (
                          <div>
                            <p className="text-emerald-400 font-bold">AFTER:</p>
                            <pre className="whitespace-pre-wrap break-all opacity-90">
                              {log.afterJson}
                            </pre>
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
