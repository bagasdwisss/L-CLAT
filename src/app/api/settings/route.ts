import { NextRequest, NextResponse } from 'next/server';
import {
  getStoreSettings,
  listCmsSections,
  listDeluxeSamples,
  updateStoreSettings,
  upsertCmsSection,
} from '@/lib/v4-db-ops';
import { getSessionUser } from '@/lib/session-helper';
import type { CmsSectionDTO, StoreSettingsDTO } from '@/types/ecommerce';

export async function GET() {
  const [settings, cmsSections, deluxeSamples] = await Promise.all([
    getStoreSettings(),
    listCmsSections(),
    listDeluxeSamples(false),
  ]);
  return NextResponse.json({ settings, cmsSections, deluxeSamples });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden — Khusus ADMIN' }, { status: 403 });
  }
  const body = (await req.json()) as {
    action?: 'settings' | 'cms';
    settings?: StoreSettingsDTO;
    cmsSection?: Omit<CmsSectionDTO, 'id'> & { id?: string };
  };

  if (body.action === 'cms' && body.cmsSection) {
    const saved = await upsertCmsSection(body.cmsSection, { id: user.id, email: user.email });
    return NextResponse.json({ cmsSection: saved });
  }

  if (body.settings) {
    const saved = await updateStoreSettings(body.settings, { id: user.id, email: user.email });
    return NextResponse.json({ settings: saved });
  }

  return NextResponse.json({ error: 'Payload konfigurasi tidak valid.' }, { status: 400 });
}
