import { getPrisma } from '@/lib/prisma';
import {
  ensureNeonBootstrapped,
  getMemStore,
  getOrderByNumber,
  queryCatalogProducts,
} from '@/lib/db-service';
import { SCBD_ATELIER_HQ } from '@/data/seed-data';
import type {
  AdminAuditLogDTO,
  AdminSubRole,
  AtelierAppointmentDTO,
  BrandDTO,
  CmsSectionDTO,
  CustomerCrmDTO,
  DeluxeSampleDTO,
  InventoryBatchDTO,
  ReviewDTO,
  StockMovementDTO,
  StockMovementType,
  StoreSettingsDTO,
  UserDTO,
} from '@/types/ecommerce';

// ============================================================================
// 1. AUDIT LOG HELPER
// ============================================================================
export async function recordAdminAuditLog(input: {
  actorId?: string | null;
  actorEmail: string;
  action: string;
  entity: string;
  entityId: string;
  summary: string;
  before?: unknown;
  after?: unknown;
}): Promise<void> {
  const prisma = await ensureNeonBootstrapped();
  const beforeJson = input.before !== undefined ? JSON.stringify(input.before).slice(0, 2000) : null;
  const afterJson = input.after !== undefined ? JSON.stringify(input.after).slice(0, 2000) : null;

  if (prisma) {
    try {
      await prisma.adminAuditLog.create({
        data: {
          actorId: input.actorId ?? null,
          actorEmail: input.actorEmail,
          action: input.action,
          entity: input.entity,
          entityId: input.entityId,
          summary: input.summary,
          beforeJson,
          afterJson,
        },
      });
      return;
    } catch {}
  }

  const mem = getMemStore();
  mem.auditLogs.unshift({
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    actorId: input.actorId ?? null,
    actorEmail: input.actorEmail,
    action: input.action,
    entity: input.entity,
    entityId: input.entityId,
    summary: input.summary,
    beforeJson,
    afterJson,
    createdAt: new Date().toISOString(),
  });
}

export async function listAdminAuditLogs(limit = 60): Promise<AdminAuditLogDTO[]> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    const rows = await prisma.adminAuditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
    return rows.map((r) => ({
      id: r.id,
      actorId: r.actorId,
      actorEmail: r.actorEmail,
      action: r.action,
      entity: r.entity,
      entityId: r.entityId,
      summary: r.summary,
      beforeJson: r.beforeJson,
      afterJson: r.afterJson,
      createdAt: r.createdAt.toISOString(),
    }));
  }
  return getMemStore().auditLogs.slice(0, limit);
}

// ============================================================================
// 2. STORE SETTINGS & CMS SECTIONS (100% DYNAMIC HOMEPAGE, COURIERS, CURRENCY)
// ============================================================================
export const DEFAULT_STORE_SETTINGS: StoreSettingsDTO = {
  heroBadge: 'Atelier Flagship • SCBD Jakarta',
  heroTitle: 'The Art of Cellular Haute Skincare.',
  heroSubtitle:
    'Jelajahi kurasi kreasi skincare ultra-luxury resmi BPOM dari rumah kecantikan legendaris dunia dengan pratinjau botol 3D 360° interaktif, ukiran monogram personal, dan pelacakan peta kurir real-time.',
  announcementText: '',
  showAnnouncement: false,
  originName: SCBD_ATELIER_HQ.shortName,
  originLat: SCBD_ATELIER_HQ.latitude,
  originLng: SCBD_ATELIER_HQ.longitude,
  insuranceRate: 0.002,
  giftWrapFee: 0,
  vipFreeShippingMin: 5000000,
  couriers: [
    {
      id: 'white-glove',
      name: "L'ÉCLAT White-Glove Courier (Same Day Jabodetabek)",
      costIdr: 0,
      eta: 'Tiba Hari Ini (3–5 Jam dari SCBD)',
      isColdChain: true,
    },
    {
      id: 'paxel-luxury',
      name: 'Paxel Luxury Cold-Chain Priority (Nasional 18°C)',
      costIdr: 65000,
      eta: '1 Hari Kerja (Rantai Dingin)',
      isColdChain: true,
    },
    {
      id: 'jne-yes',
      name: 'JNE YES Insured Vault Box (Nasional)',
      costIdr: 55000,
      eta: '1–2 Hari Kerja',
      isColdChain: false,
    },
  ],
  currencyRates: {
    IDR: 1,
    USD: 15800,
    SGD: 11800,
    EUR: 17100,
  },
};

export async function getStoreSettings(): Promise<StoreSettingsDTO> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    const row = await prisma.storeSetting.findUnique({ where: { id: 'singleton' } });
    if (row) {
      let couriers = DEFAULT_STORE_SETTINGS.couriers;
      let currencyRates = DEFAULT_STORE_SETTINGS.currencyRates;
      try {
        couriers = JSON.parse(row.couriersJson);
      } catch {}
      try {
        currencyRates = JSON.parse(row.currencyRatesJson);
      } catch {}
      return {
        heroBadge: row.heroBadge,
        heroTitle: row.heroTitle,
        heroSubtitle: row.heroSubtitle,
        announcementText: row.announcementText ?? '',
        showAnnouncement: row.showAnnouncement,
        originName: row.originName,
        originLat: row.originLat,
        originLng: row.originLng,
        insuranceRate: row.insuranceRate,
        giftWrapFee: row.giftWrapFee,
        vipFreeShippingMin: row.vipFreeShippingMin,
        couriers,
        currencyRates,
      };
    }
  }
  return getMemStore().storeSettings;
}

export async function updateStoreSettings(
  next: StoreSettingsDTO,
  actor: { id: string; email: string }
): Promise<StoreSettingsDTO> {
  const before = await getStoreSettings();
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    await prisma.storeSetting.upsert({
      where: { id: 'singleton' },
      update: {
        heroBadge: next.heroBadge,
        heroTitle: next.heroTitle,
        heroSubtitle: next.heroSubtitle,
        announcementText: next.announcementText || null,
        showAnnouncement: next.showAnnouncement,
        originName: next.originName,
        originLat: Number(next.originLat),
        originLng: Number(next.originLng),
        insuranceRate: Number(next.insuranceRate),
        giftWrapFee: Number(next.giftWrapFee),
        vipFreeShippingMin: Number(next.vipFreeShippingMin),
        couriersJson: JSON.stringify(next.couriers),
        currencyRatesJson: JSON.stringify(next.currencyRates),
      },
      create: {
        id: 'singleton',
        heroBadge: next.heroBadge,
        heroTitle: next.heroTitle,
        heroSubtitle: next.heroSubtitle,
        announcementText: next.announcementText || null,
        showAnnouncement: next.showAnnouncement,
        originName: next.originName,
        originLat: Number(next.originLat),
        originLng: Number(next.originLng),
        insuranceRate: Number(next.insuranceRate),
        giftWrapFee: Number(next.giftWrapFee),
        vipFreeShippingMin: Number(next.vipFreeShippingMin),
        couriersJson: JSON.stringify(next.couriers),
        currencyRatesJson: JSON.stringify(next.currencyRates),
      },
    });
  } else {
    getMemStore().storeSettings = { ...next };
  }

  await recordAdminAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    action: 'UPDATE',
    entity: 'StoreSetting',
    entityId: 'singleton',
    summary: `Memperbarui konfigurasi toko (Hero, Kurir, Asuransi ${(next.insuranceRate * 100).toFixed(2)}%, Kurs Mata Uang)`,
    before,
    after: next,
  });

  return next;
}

export async function listCmsSections(): Promise<CmsSectionDTO[]> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    const rows = await prisma.cmsSection.findMany({ orderBy: { sortOrder: 'asc' } });
    return rows.map((r) => ({
      id: r.id,
      sectionKey: r.sectionKey,
      title: r.title,
      subtitle: r.subtitle,
      body: r.body,
      ctaLabel: r.ctaLabel,
      ctaHref: r.ctaHref,
      sortOrder: r.sortOrder,
      status: r.status === 'DRAFT' ? 'DRAFT' : 'PUBLISHED',
    }));
  }
  return [...getMemStore().cmsSections].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function upsertCmsSection(
  input: Omit<CmsSectionDTO, 'id'> & { id?: string },
  actor: { id: string; email: string }
): Promise<CmsSectionDTO> {
  const prisma = await ensureNeonBootstrapped();
  let saved: CmsSectionDTO;
  if (prisma) {
    const row = input.id
      ? await prisma.cmsSection.update({
          where: { id: input.id },
          data: {
            sectionKey: input.sectionKey,
            title: input.title,
            subtitle: input.subtitle,
            body: input.body,
            ctaLabel: input.ctaLabel,
            ctaHref: input.ctaHref,
            sortOrder: Number(input.sortOrder),
            status: input.status,
          },
        })
      : await prisma.cmsSection.create({
          data: {
            sectionKey: input.sectionKey,
            title: input.title,
            subtitle: input.subtitle,
            body: input.body,
            ctaLabel: input.ctaLabel,
            ctaHref: input.ctaHref,
            sortOrder: Number(input.sortOrder),
            status: input.status,
          },
        });
    saved = {
      id: row.id,
      sectionKey: row.sectionKey,
      title: row.title,
      subtitle: row.subtitle,
      body: row.body,
      ctaLabel: row.ctaLabel,
      ctaHref: row.ctaHref,
      sortOrder: row.sortOrder,
      status: row.status === 'DRAFT' ? 'DRAFT' : 'PUBLISHED',
    };
  } else {
    const mem = getMemStore();
    saved = { id: input.id ?? `cms-${Date.now()}`, ...input };
    const idx = mem.cmsSections.findIndex((c) => c.id === saved.id);
    if (idx >= 0) mem.cmsSections[idx] = saved;
    else mem.cmsSections.push(saved);
  }

  await recordAdminAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    action: input.id ? 'UPDATE' : 'CREATE',
    entity: 'CmsSection',
    entityId: saved.id,
    summary: `Mengubah blok editorial CMS "${saved.title}" (${saved.status})`,
    after: saved,
  });
  return saved;
}

// ============================================================================
// 3. DELUXE SAMPLES POOL CRUD (DYNAMIC COMPLIMENTARY SAMPLES IN /cart)
// ============================================================================
export async function listDeluxeSamples(onlyActive = false): Promise<DeluxeSampleDTO[]> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    const rows = await prisma.deluxeSample.findMany({
      where: onlyActive ? { isActive: true, stock: { gt: 0 } } : {},
      orderBy: { brand: 'asc' },
    });
    return rows;
  }
  const all = getMemStore().deluxeSamples;
  return onlyActive ? all.filter((s) => s.isActive && s.stock > 0) : all;
}

export async function upsertDeluxeSample(
  input: Omit<DeluxeSampleDTO, 'id'> & { id?: string },
  actor: { id: string; email: string }
): Promise<DeluxeSampleDTO> {
  const prisma = await ensureNeonBootstrapped();
  let saved: DeluxeSampleDTO;
  if (prisma) {
    saved = input.id
      ? await prisma.deluxeSample.update({
          where: { id: input.id },
          data: {
            brand: input.brand,
            name: input.name,
            sizeLabel: input.sizeLabel,
            stock: Number(input.stock),
            isActive: input.isActive,
          },
        })
      : await prisma.deluxeSample.create({
          data: {
            brand: input.brand,
            name: input.name,
            sizeLabel: input.sizeLabel,
            stock: Number(input.stock),
            isActive: input.isActive,
          },
        });
  } else {
    const mem = getMemStore();
    saved = { id: input.id ?? `smp-${Date.now()}`, ...input, stock: Number(input.stock) };
    const idx = mem.deluxeSamples.findIndex((s) => s.id === saved.id);
    if (idx >= 0) mem.deluxeSamples[idx] = saved;
    else mem.deluxeSamples.unshift(saved);
  }
  await recordAdminAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    action: input.id ? 'UPDATE' : 'CREATE',
    entity: 'DeluxeSample',
    entityId: saved.id,
    summary: `Mengelola sampel gratis ${saved.brand} — ${saved.name} (Stok: ${saved.stock})`,
    after: saved,
  });
  return saved;
}

export async function deleteDeluxeSample(
  id: string,
  actor: { id: string; email: string }
): Promise<void> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    await prisma.deluxeSample.delete({ where: { id } });
  } else {
    const mem = getMemStore();
    mem.deluxeSamples = mem.deluxeSamples.filter((s) => s.id !== id);
  }
  await recordAdminAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    action: 'DELETE',
    entity: 'DeluxeSample',
    entityId: id,
    summary: `Menghapus sampel gratis #${id}`,
  });
}

// ============================================================================
// 4. BRAND (MAISON) FULL CRUD (/admin/brands)
// ============================================================================
export async function upsertBrandAdmin(
  input: {
    id?: string;
    name: string;
    country: string;
    description: string;
    logoUrl?: string | null;
    accentColor?: string;
    showOnHomepage?: boolean;
  },
  actor: { id: string; email: string }
): Promise<BrandDTO> {
  const slug = input.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const prisma = await ensureNeonBootstrapped();
  let saved: BrandDTO;
  if (prisma) {
    const row = input.id
      ? await prisma.brand.update({
          where: { id: input.id },
          data: {
            name: input.name,
            country: input.country,
            description: input.description,
            logoUrl: input.logoUrl ?? null,
            accentColor: input.accentColor || '#C5A059',
            showOnHomepage: input.showOnHomepage ?? true,
          },
        })
      : await prisma.brand.create({
          data: {
            name: input.name,
            slug: `${slug}-${Date.now().toString().slice(-3)}`,
            country: input.country,
            description: input.description,
            logoUrl: input.logoUrl ?? null,
            accentColor: input.accentColor || '#C5A059',
            showOnHomepage: input.showOnHomepage ?? true,
          },
        });
    saved = {
      id: row.id,
      name: row.name,
      slug: row.slug,
      country: row.country,
      description: row.description,
      logoUrl: row.logoUrl,
      accentColor: row.accentColor,
      showOnHomepage: row.showOnHomepage,
    };
  } else {
    const mem = getMemStore();
    const existingIdx = input.id ? mem.brands.findIndex((b) => b.id === input.id) : -1;
    saved = {
      id: input.id ?? `brd-${Date.now()}`,
      name: input.name,
      slug: existingIdx >= 0 ? mem.brands[existingIdx].slug : slug,
      country: input.country,
      description: input.description,
      logoUrl: input.logoUrl ?? null,
      accentColor: input.accentColor || '#C5A059',
      showOnHomepage: input.showOnHomepage ?? true,
    };
    if (existingIdx >= 0) mem.brands[existingIdx] = saved;
    else mem.brands.unshift(saved);
  }

  await recordAdminAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    action: input.id ? 'UPDATE' : 'CREATE',
    entity: 'Brand',
    entityId: saved.id,
    summary: `Mengelola Maison "${saved.name}" (${saved.country})`,
    after: saved,
  });
  return saved;
}

export async function deleteBrandAdmin(
  id: string,
  actor: { id: string; email: string }
): Promise<void> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    await prisma.brand.delete({ where: { id } });
  } else {
    const mem = getMemStore();
    mem.brands = mem.brands.filter((b) => b.id !== id);
    mem.products = mem.products.filter((p) => p.brandId !== id);
  }
  await recordAdminAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    action: 'DELETE',
    entity: 'Brand',
    entityId: id,
    summary: `Menghapus Maison #${id}`,
  });
}

// ============================================================================
// 5. INVENTORY BATCHES, EXPIRY LEDGER & INLINE BULK PRICE/STOCK EDITOR
// ============================================================================
export async function listInventoryBatches(): Promise<InventoryBatchDTO[]> {
  const prisma = await ensureNeonBootstrapped();
  const now = Date.now();
  if (prisma) {
    const rows = await prisma.inventoryBatch.findMany({
      include: { variant: { include: { product: { include: { brand: true } } } } },
      orderBy: { expiresAt: 'asc' },
    });
    return rows.map((b) => ({
      id: b.id,
      variantId: b.variantId,
      sku: b.variant.sku,
      productName: b.variant.product.name,
      brandName: b.variant.product.brand.name,
      sizeLabel: b.variant.sizeLabel,
      batchCode: b.batchCode,
      manufacturedAt: b.manufacturedAt.toISOString(),
      expiresAt: b.expiresAt.toISOString(),
      daysToExpiry: Math.ceil((b.expiresAt.getTime() - now) / (86400 * 1000)),
      quantity: b.quantity,
      vaultLocation: b.vaultLocation,
    }));
  }

  return getMemStore().inventoryBatches.map((b) => ({
    ...b,
    daysToExpiry: Math.ceil((new Date(b.expiresAt).getTime() - now) / (86400 * 1000)),
  }));
}

export async function listStockMovements(limit = 50): Promise<StockMovementDTO[]> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    const rows = await prisma.stockMovement.findMany({
      include: { variant: { include: { product: true } } },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
    return rows.map((m) => ({
      id: m.id,
      variantId: m.variantId,
      sku: m.variant.sku,
      productName: m.variant.product.name,
      type: m.type as StockMovementType,
      delta: m.delta,
      balanceAfter: m.balanceAfter,
      reason: m.reason,
      actorEmail: m.actorEmail,
      createdAt: m.createdAt.toISOString(),
    }));
  }
  return getMemStore().stockMovements.slice(0, limit);
}

export async function addInventoryBatchAndStock(
  input: {
    variantId: string;
    batchCode: string;
    manufacturedAt: string;
    expiresAt: string;
    quantity: number;
    vaultLocation?: string;
    reason?: string;
  },
  actor: { id: string; email: string }
): Promise<InventoryBatchDTO> {
  const code = input.batchCode.trim().toUpperCase();
  const qty = Math.max(1, Number(input.quantity));
  const prisma = await ensureNeonBootstrapped();

  if (prisma) {
    const result = await prisma.$transaction(async (tx) => {
      const updatedVar = await tx.productVariant.update({
        where: { id: input.variantId },
        data: { stock: { increment: qty } },
        include: { product: { include: { brand: true } } },
      });
      const batch = await tx.inventoryBatch.create({
        data: {
          variantId: input.variantId,
          batchCode: code,
          manufacturedAt: new Date(input.manufacturedAt),
          expiresAt: new Date(input.expiresAt),
          quantity: qty,
          vaultLocation: input.vaultLocation || 'SCBD Vault 18°C Rack A',
        },
      });
      await tx.stockMovement.create({
        data: {
          variantId: input.variantId,
          type: 'STOCK_IN',
          delta: qty,
          balanceAfter: updatedVar.stock,
          reason: input.reason || `Batch masuk ${code}`,
          actorEmail: actor.email,
        },
      });
      return { batch, updatedVar };
    });

    await recordAdminAuditLog({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'STOCK_IN',
      entity: 'InventoryBatch',
      entityId: result.batch.id,
      summary: `Menambah batch ${code} (+${qty} unit) untuk SKU ${result.updatedVar.sku}`,
    });

    return {
      id: result.batch.id,
      variantId: result.batch.variantId,
      sku: result.updatedVar.sku,
      productName: result.updatedVar.product.name,
      brandName: result.updatedVar.product.brand.name,
      sizeLabel: result.updatedVar.sizeLabel,
      batchCode: result.batch.batchCode,
      manufacturedAt: result.batch.manufacturedAt.toISOString(),
      expiresAt: result.batch.expiresAt.toISOString(),
      daysToExpiry: Math.ceil(
        (result.batch.expiresAt.getTime() - Date.now()) / (86400 * 1000)
      ),
      quantity: result.batch.quantity,
      vaultLocation: result.batch.vaultLocation,
    };
  }

  const mem = getMemStore();
  let targetProdName = '';
  let targetBrandName = '';
  let targetSku = '';
  let targetSize = '';
  let balanceAfter = qty;

  for (const p of mem.products) {
    const v = p.variants.find((vr) => vr.id === input.variantId);
    if (v) {
      v.stock += qty;
      balanceAfter = v.stock;
      p.totalStock = p.variants.reduce((s, vr) => s + vr.stock, 0);
      targetProdName = p.name;
      targetBrandName = p.brandName;
      targetSku = v.sku;
      targetSize = v.sizeLabel;
    }
  }

  const batch: InventoryBatchDTO = {
    id: `bat-${Date.now()}`,
    variantId: input.variantId,
    sku: targetSku,
    productName: targetProdName,
    brandName: targetBrandName,
    sizeLabel: targetSize,
    batchCode: code,
    manufacturedAt: new Date(input.manufacturedAt).toISOString(),
    expiresAt: new Date(input.expiresAt).toISOString(),
    daysToExpiry: Math.ceil(
      (new Date(input.expiresAt).getTime() - Date.now()) / (86400 * 1000)
    ),
    quantity: qty,
    vaultLocation: input.vaultLocation || 'SCBD Vault 18°C Rack A',
  };
  mem.inventoryBatches.unshift(batch);
  mem.stockMovements.unshift({
    id: `mov-${Date.now()}`,
    variantId: input.variantId,
    sku: targetSku,
    productName: targetProdName,
    type: 'STOCK_IN',
    delta: qty,
    balanceAfter,
    reason: input.reason || `Batch masuk ${code}`,
    actorEmail: actor.email,
    createdAt: new Date().toISOString(),
  });
  await recordAdminAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    action: 'STOCK_IN',
    entity: 'InventoryBatch',
    entityId: batch.id,
    summary: `Menambah batch ${code} (+${qty} unit) untuk SKU ${targetSku}`,
  });
  return batch;
}

export async function bulkUpdateVariantsInline(
  updates: { variantId: string; priceIdr: number; stock: number; reason?: string }[],
  actor: { id: string; email: string }
): Promise<number> {
  const prisma = await ensureNeonBootstrapped();
  let count = 0;

  if (prisma) {
    await prisma.$transaction(async (tx) => {
      for (const u of updates) {
        const prev = await tx.productVariant.findUnique({ where: { id: u.variantId } });
        if (!prev) continue;
        const delta = Number(u.stock) - prev.stock;
        await tx.productVariant.update({
          where: { id: u.variantId },
          data: { priceIdr: Number(u.priceIdr), stock: Number(u.stock) },
        });
        if (delta !== 0) {
          await tx.stockMovement.create({
            data: {
              variantId: u.variantId,
              type: 'ADJUSTMENT',
              delta,
              balanceAfter: Number(u.stock),
              reason: u.reason || 'Bulk inline adjustment via Admin Spreadsheet',
              actorEmail: actor.email,
            },
          });
        }
        count++;
      }
    });
  } else {
    const mem = getMemStore();
    for (const u of updates) {
      for (const p of mem.products) {
        const v = p.variants.find((vr) => vr.id === u.variantId);
        if (v) {
          const delta = Number(u.stock) - v.stock;
          v.priceIdr = Number(u.priceIdr);
          v.stock = Number(u.stock);
          p.minPriceIdr = Math.min(...p.variants.map((vr) => vr.priceIdr));
          p.totalStock = p.variants.reduce((s, vr) => s + vr.stock, 0);
          if (delta !== 0) {
            mem.stockMovements.unshift({
              id: `mov-${Date.now()}-${count}`,
              variantId: v.id,
              sku: v.sku,
              productName: p.name,
              type: 'ADJUSTMENT',
              delta,
              balanceAfter: v.stock,
              reason: u.reason || 'Bulk inline adjustment via Admin Spreadsheet',
              actorEmail: actor.email,
              createdAt: new Date().toISOString(),
            });
          }
          count++;
        }
      }
    }
  }

  await recordAdminAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    action: 'BULK_UPDATE',
    entity: 'ProductVariant',
    entityId: 'bulk',
    summary: `Memperbarui massal harga & stok pada ${count} SKU varian`,
  });
  return count;
}

// ============================================================================
// 6. ATOMIC ORDER CANCEL, REFUND & RESTOCK
// ============================================================================
export async function cancelAndRestockOrderAdmin(
  orderNumber: string,
  reason: string,
  actor: { id: string; email: string }
): Promise<{ ok: boolean; error?: string }> {
  const existing = await getOrderByNumber(orderNumber);
  if (!existing) return { ok: false, error: 'Pesanan tidak ditemukan.' };
  if (existing.orderStatus === 'CANCELLED') {
    return { ok: false, error: 'Pesanan ini sudah dibatalkan sebelumnya.' };
  }

  const shouldRestock = existing.paymentStatus === 'PAID';
  const prisma = await ensureNeonBootstrapped();

  if (prisma) {
    await prisma.$transaction(async (tx) => {
      if (shouldRestock) {
        for (const item of existing.items) {
          if (item.variantId) {
            const updatedVar = await tx.productVariant.update({
              where: { id: item.variantId },
              data: { stock: { increment: item.quantity } },
            });
            await tx.stockMovement.create({
              data: {
                variantId: item.variantId,
                type: 'CANCEL_RESTOCK',
                delta: item.quantity,
                balanceAfter: updatedVar.stock,
                reason: `Restock otomatis pembatalan ${orderNumber}: ${reason}`,
                actorEmail: actor.email,
              },
            });
          }
        }
      }
      await tx.order.update({
        where: { orderNumber },
        data: {
          orderStatus: 'CANCELLED',
          paymentStatus: shouldRestock ? 'REFUNDED' : 'PENDING',
        },
      });
      await tx.orderTrackingLog.create({
        data: {
          orderId: existing.id,
          statusCode: 'CANCELLED',
          title: 'Pesanan Dibatalkan & Dana Dikembalikan',
          message: `Pembatalan diproses oleh Atelier Admin: ${reason}. Stok varian telah dikembalikan secara atomik.`,
          locationName: SCBD_ATELIER_HQ.shortName,
          latitude: SCBD_ATELIER_HQ.latitude,
          longitude: SCBD_ATELIER_HQ.longitude,
        },
      });
    });
  } else {
    const mem = getMemStore();
    const target = mem.orders.find((o) => o.orderNumber === orderNumber);
    if (target) {
      if (shouldRestock) {
        for (const item of target.items) {
          for (const p of mem.products) {
            const v = p.variants.find((vr) => vr.id === item.variantId);
            if (v) {
              v.stock += item.quantity;
              p.totalStock = p.variants.reduce((s, vr) => s + vr.stock, 0);
              mem.stockMovements.unshift({
                id: `mov-${Date.now()}-${item.id}`,
                variantId: v.id,
                sku: v.sku,
                productName: p.name,
                type: 'CANCEL_RESTOCK',
                delta: item.quantity,
                balanceAfter: v.stock,
                reason: `Restock otomatis pembatalan ${orderNumber}`,
                actorEmail: actor.email,
                createdAt: new Date().toISOString(),
              });
            }
          }
        }
      }
      target.orderStatus = 'CANCELLED';
      target.paymentStatus = shouldRestock ? 'REFUNDED' : 'PENDING';
      target.trackingLogs.push({
        id: `tlog-can-${Date.now()}`,
        orderId: target.id,
        statusCode: 'CANCELLED',
        title: 'Pesanan Dibatalkan & Dana Dikembalikan',
        message: `Pembatalan diproses oleh Atelier Admin: ${reason}.`,
        locationName: SCBD_ATELIER_HQ.shortName,
        latitude: SCBD_ATELIER_HQ.latitude,
        longitude: SCBD_ATELIER_HQ.longitude,
        timestamp: new Date().toISOString(),
      });
    }
  }

  await recordAdminAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    action: 'CANCEL_REFUND',
    entity: 'Order',
    entityId: orderNumber,
    summary: `Membatalkan & restock pesanan ${orderNumber} (${reason})`,
  });
  return { ok: true };
}

// ============================================================================
// 7. CUSTOMER VIP CRM & TEAM SUB-ROLES
// ============================================================================
export async function listCustomersCrm(): Promise<CustomerCrmDTO[]> {
  const prisma = await ensureNeonBootstrapped();
  const computeTier = (ltv: number): 'Silver' | 'Gold' | 'Privé Noir' =>
    ltv >= 20000000 ? 'Privé Noir' : ltv >= 8000000 ? 'Gold' : 'Silver';

  if (prisma) {
    const buyers = await prisma.user.findMany({
      where: { role: 'BUYER' },
      include: {
        orders: { where: { paymentStatus: 'PAID' } },
        _count: { select: { wishlists: true, addresses: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return buyers.map((b) => {
      const ltv = b.orders.reduce((s, o) => s + o.totalAmount, 0);
      const count = b.orders.length;
      return {
        id: b.id,
        name: b.name,
        email: b.email,
        phone: b.phone,
        createdAt: b.createdAt.toISOString(),
        orderCount: count,
        lifetimeValueIdr: ltv,
        aovIdr: count > 0 ? Math.round(ltv / count) : 0,
        wishlistCount: b._count.wishlists,
        addressCount: b._count.addresses,
        tier: computeTier(ltv),
      };
    });
  }

  const mem = getMemStore();
  return mem.users
    .filter((u) => u.role === 'BUYER')
    .map((u) => {
      const paid = mem.orders.filter(
        (o) => o.userId === u.id && o.paymentStatus === 'PAID'
      );
      const ltv = paid.reduce((s, o) => s + o.totalAmount, 0);
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        createdAt: u.createdAt,
        orderCount: paid.length,
        lifetimeValueIdr: ltv,
        aovIdr: paid.length > 0 ? Math.round(ltv / paid.length) : 0,
        wishlistCount: mem.wishlists.filter((w) => w.userId === u.id).length,
        addressCount: mem.addresses.filter((a) => a.userId === u.id).length,
        tier: computeTier(ltv),
      };
    });
}

export async function listAdminTeam(): Promise<UserDTO[]> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    const rows = await prisma.user.findMany({ where: { role: 'ADMIN' } });
    return rows.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: 'ADMIN',
      adminSubRole: (u.adminSubRole as AdminSubRole) ?? 'SUPER_ADMIN',
      phone: u.phone,
      createdAt: u.createdAt.toISOString(),
    }));
  }
  return getMemStore()
    .users.filter((u) => u.role === 'ADMIN')
    .map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: 'ADMIN',
      adminSubRole: u.adminSubRole ?? 'SUPER_ADMIN',
      phone: u.phone,
      createdAt: u.createdAt,
    }));
}

// ============================================================================
// 8. REVIEW MODERATION & CONCIERGE REPLY (/admin/reviews)
// ============================================================================
export async function listAllReviewsAdmin(): Promise<ReviewDTO[]> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    const rows = await prisma.review.findMany({
      include: { product: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((r) => ({
      id: r.id,
      userId: r.userId,
      userName: r.userName || 'Verified Buyer',
      productId: r.productId,
      productName: r.product.name,
      orderId: r.orderId,
      rating: r.rating,
      comment: r.comment,
      isVerifiedPurchase: r.isVerifiedPurchase,
      isFeatured: r.isFeatured,
      isHidden: r.isHidden,
      conciergeReply: r.conciergeReply,
      conciergeRepliedAt: r.conciergeRepliedAt?.toISOString() ?? null,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  const mem = getMemStore();
  return mem.reviews.map((r) => ({
    ...r,
    productName: mem.products.find((p) => p.id === r.productId)?.name ?? 'Produk Atelier',
  }));
}

export async function moderateReviewAdmin(
  input: {
    id: string;
    isFeatured?: boolean;
    isHidden?: boolean;
    conciergeReply?: string;
  },
  actor: { id: string; email: string }
): Promise<void> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    await prisma.review.update({
      where: { id: input.id },
      data: {
        ...(typeof input.isFeatured === 'boolean' ? { isFeatured: input.isFeatured } : {}),
        ...(typeof input.isHidden === 'boolean' ? { isHidden: input.isHidden } : {}),
        ...(typeof input.conciergeReply === 'string'
          ? {
              conciergeReply: input.conciergeReply.trim() || null,
              conciergeRepliedAt: new Date(),
            }
          : {}),
      },
    });
  } else {
    const rev = getMemStore().reviews.find((r) => r.id === input.id);
    if (rev) {
      if (typeof input.isFeatured === 'boolean') rev.isFeatured = input.isFeatured;
      if (typeof input.isHidden === 'boolean') rev.isHidden = input.isHidden;
      if (typeof input.conciergeReply === 'string') {
        rev.conciergeReply = input.conciergeReply.trim() || null;
        rev.conciergeRepliedAt = new Date().toISOString();
      }
    }
  }

  await recordAdminAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    action: 'MODERATE_REVIEW',
    entity: 'Review',
    entityId: input.id,
    summary: input.conciergeReply
      ? `Membalas ulasan #${input.id} sebagai L'ÉCLAT Beauty Concierge`
      : `Memperbarui status moderasi ulasan #${input.id}`,
  });
}

// ============================================================================
// 9. PRIVATE SCBD ATELIER APPOINTMENTS (/appointments & /admin/settings)
// ============================================================================
export async function listAtelierAppointments(userEmail?: string): Promise<AtelierAppointmentDTO[]> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    const rows = await prisma.atelierAppointment.findMany({
      where: userEmail ? { customerEmail: userEmail } : {},
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((a) => ({
      id: a.id,
      userId: a.userId,
      customerName: a.customerName,
      customerEmail: a.customerEmail,
      phone: a.phone,
      sessionType: a.sessionType === 'VIDEO_CONCIERGE' ? 'VIDEO_CONCIERGE' : 'SCBD_PRIVATE',
      preferredDate: a.preferredDate,
      preferredTime: a.preferredTime,
      skinConcern: a.skinConcern,
      status:
        a.status === 'COMPLETED'
          ? 'COMPLETED'
          : a.status === 'CANCELLED'
            ? 'CANCELLED'
            : 'CONFIRMED',
      createdAt: a.createdAt.toISOString(),
    }));
  }

  const all = getMemStore().appointments;
  return userEmail ? all.filter((a) => a.customerEmail === userEmail) : all;
}

export async function createAtelierAppointment(
  input: Omit<AtelierAppointmentDTO, 'id' | 'status' | 'createdAt'>
): Promise<AtelierAppointmentDTO> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    const row = await prisma.atelierAppointment.create({
      data: {
        userId: input.userId ?? null,
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        phone: input.phone,
        sessionType: input.sessionType,
        preferredDate: input.preferredDate,
        preferredTime: input.preferredTime,
        skinConcern: input.skinConcern,
        status: 'CONFIRMED',
      },
    });
    return {
      ...input,
      id: row.id,
      status: 'CONFIRMED',
      createdAt: row.createdAt.toISOString(),
    };
  }

  const dto: AtelierAppointmentDTO = {
    ...input,
    id: `apt-${Date.now()}`,
    status: 'CONFIRMED',
    createdAt: new Date().toISOString(),
  };
  getMemStore().appointments.unshift(dto);
  return dto;
}

export async function updateAppointmentStatusAdmin(
  id: string,
  status: 'CONFIRMED' | 'COMPLETED' | 'CANCELLED',
  actor: { id: string; email: string }
): Promise<void> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    await prisma.atelierAppointment.update({ where: { id }, data: { status } });
  } else {
    const apt = getMemStore().appointments.find((a) => a.id === id);
    if (apt) apt.status = status;
  }
  await recordAdminAuditLog({
    actorId: actor.id,
    actorEmail: actor.email,
    action: 'UPDATE',
    entity: 'AtelierAppointment',
    entityId: id,
    summary: `Mengubah status reservasi SCBD Atelier #${id} menjadi ${status}`,
  });
}

// Helper for live batch freshness lookup on /verify
export async function findBatchFreshnessByCode(codeRaw: string): Promise<InventoryBatchDTO | null> {
  const code = codeRaw.trim().toUpperCase();
  const batches = await listInventoryBatches();
  return (
    batches.find((b) => b.batchCode.toUpperCase() === code) ??
    batches.find((b) => b.sku.toUpperCase() === code) ??
    null
  );
}

export async function searchCatalogWithInci(q: string) {
  const catalog = await queryCatalogProducts({ pageSize: 200 });
  const term = q.trim().toLowerCase();
  if (!term) return catalog.products.slice(0, 8);
  return catalog.products
    .filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.brandName.toLowerCase().includes(term) ||
        p.heroIngredient.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term) ||
        (p.inciDossier?.fullInci.some((i) => i.toLowerCase().includes(term)) ?? false)
    )
    .slice(0, 12);
}
