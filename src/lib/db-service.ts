import bcrypt from 'bcryptjs';
import { getPrisma } from '@/lib/prisma';
import {
  buildSeedProducts,
  COMPLIMENTARY_SAMPLES_CATALOG,
  SCBD_ATELIER_HQ,
  SEED_BRANDS,
  SEED_VOUCHERS,
} from '@/data/seed-data';
import { generateLuxuryBottleDataUrl, ProductCategory } from '@/lib/bottle-artwork';
import { getIngredientDossier, ProductIngredientDossier } from '@/lib/ingredient-profiles';
import { resolveDefaultStudio3DConfig } from '@/lib/studio-3d-defaults';
import { DEFAULT_STORE_SETTINGS } from '@/lib/v4-db-ops';
import type {
  AddressDTO,
  AdminAnalyticsDTO,
  AdminAuditLogDTO,
  AdminSubRole,
  AtelierAppointmentDTO,
  BrandDTO,
  CartItemDTO,
  CmsSectionDTO,
  DeluxeSampleDTO,
  DiscountType,
  InventoryBatchDTO,
  OrderDTO,
  OrderStatus,
  PaymentStatus,
  ProductDTO,
  ReviewDTO,
  StockMovementDTO,
  StoreSettingsDTO,
  Studio3DConfig,
  UserDTO,
  UserRole,
  VoucherDTO,
} from '@/types/ecommerce';

export const TRACKING_STAGE_METADATA: Record<
  OrderStatus,
  { title: string; defaultMessage: string; progressRatio: number }
> = {
  PACKING: {
    title: 'Dikemas di Atelier SCBD',
    defaultMessage:
      "Pesanan Anda sedang dikemas dengan kotak hadiah eksklusif di L'ÉCLAT Atelier, District 8 SCBD, Jakarta Selatan.",
    progressRatio: 0.04,
  },
  PICKED_UP: {
    title: 'Diserahkan ke Kurir Prioritas',
    defaultMessage:
      "Paket telah diambil oleh pihak ekspedisi (L'ÉCLAT Priority Courier) dari gerai SCBD.",
    progressRatio: 0.25,
  },
  IN_TRANSIT: {
    title: 'Dalam Perjalanan Menuju Kota Tujuan',
    defaultMessage:
      'Paket telah keluar dari pusat sortir Jakarta Selatan dan sedang dalam perjalanan menuju hub kota tujuan.',
    progressRatio: 0.6,
  },
  OUT_FOR_DELIVERY: {
    title: 'Kurir Menuju Alamat Penerima',
    defaultMessage:
      'Kurir sedang membawa paket menuju alamat penerima. Pastikan nomor telepon Anda aktif.',
    progressRatio: 0.88,
  },
  DELIVERED: {
    title: 'Pesanan Telah Diterima',
    defaultMessage:
      "Paket telah diterima oleh penerima di alamat tujuan. Terima kasih telah berbelanja di L'ÉCLAT.",
    progressRatio: 1.0,
  },
  CANCELLED: {
    title: 'Pesanan Dibatalkan',
    defaultMessage: 'Pesanan dibatalkan dan stok telah dikembalikan ke gudang Atelier.',
    progressRatio: 0,
  },
};

export const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  'PACKING',
  'PICKED_UP',
  'IN_TRANSIT',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
];

export interface MemoryUser extends UserDTO {
  passwordHash: string;
}

export interface MemoryState {
  users: MemoryUser[];
  addresses: AddressDTO[];
  brands: BrandDTO[];
  products: ProductDTO[];
  cart: {
    id: string;
    userId: string;
    variantId: string;
    quantity: number;
    engravingText?: string | null;
  }[];
  wishlists: { id: string; userId: string; productId: string }[];
  vouchers: VoucherDTO[];
  orders: OrderDTO[];
  reviews: ReviewDTO[];
  storeSettings: StoreSettingsDTO;
  cmsSections: CmsSectionDTO[];
  deluxeSamples: DeluxeSampleDTO[];
  inventoryBatches: InventoryBatchDTO[];
  stockMovements: StockMovementDTO[];
  auditLogs: AdminAuditLogDTO[];
  appointments: AtelierAppointmentDTO[];
}

const globalStore = globalThis as unknown as {
  leclatMemoryDb?: MemoryState;
  neonBootstrapped?: boolean;
};

function createInitialMemoryState(): MemoryState {
  const nowIso = new Date().toISOString();
  const adminHash = bcrypt.hashSync('AdminLeclat2026!', 10);
  const buyerHash = bcrypt.hashSync('BuyerLeclat2026!', 10);

  const users: MemoryUser[] = [
    {
      id: 'usr-admin-scbd',
      name: 'Aurelia Tanuwijaya (Atelier Director)',
      email: 'director@leclat.co.id',
      passwordHash: adminHash,
      role: 'ADMIN',
      adminSubRole: 'SUPER_ADMIN',
      phone: '+62 21 5088 9900',
      createdAt: nowIso,
    },
    {
      id: 'usr-admin-merch',
      name: 'Camille Hartono (Head Merchandiser)',
      email: 'merchandiser@leclat.co.id',
      passwordHash: adminHash,
      role: 'ADMIN',
      adminSubRole: 'MERCHANDISER',
      phone: '+62 21 5088 9901',
      createdAt: nowIso,
    },
    {
      id: 'usr-admin-fulfill',
      name: 'Raka Pratama (SCBD Fulfillment Lead)',
      email: 'fulfillment@leclat.co.id',
      passwordHash: adminHash,
      role: 'ADMIN',
      adminSubRole: 'FULFILLMENT',
      phone: '+62 21 5088 9902',
      createdAt: nowIso,
    },
    {
      id: 'usr-buyer-demo',
      name: 'Clarissa Wijaya',
      email: 'buyer@example.com',
      passwordHash: buyerHash,
      role: 'BUYER',
      phone: '+62 812 9876 5432',
      createdAt: nowIso,
    },
  ];

  const addresses: AddressDTO[] = [
    {
      id: 'addr-menteng-1',
      userId: 'usr-buyer-demo',
      label: 'Rumah Utama',
      recipientName: 'Clarissa Wijaya',
      phone: '+62 812 9876 5432',
      fullAddress: 'Jl. Teuku Umar No. 42, Menteng',
      city: 'Jakarta Pusat (Menteng / Thamrin)',
      postalCode: '10310',
      latitude: -6.1964,
      longitude: 106.8341,
      isDefault: true,
    },
    {
      id: 'addr-bandung-2',
      userId: 'usr-buyer-demo',
      label: 'Villa Bandung',
      recipientName: 'Clarissa Wijaya',
      phone: '+62 812 9876 5432',
      fullAddress: 'Jl. Ir. H. Juanda (Dago Pakar) No. 118',
      city: 'Bandung (Dago / Ciumbuleuit)',
      postalCode: '40135',
      latitude: -6.8852,
      longitude: 107.6137,
      isDefault: false,
    },
  ];

  const brandAccentMap: Record<string, string> = {
    'la-mer': '#1B4D3E',
    'la-prairie': '#132C63',
    'cle-de-peau-beaute': '#C5A059',
    'dior-prestige': '#D89BA8',
    'chanel-sublimage': '#1A1816',
    sulwhasoo: '#C4772A',
    'sk-ii': '#991B24',
    'sisley-paris': '#4E1F34',
    'guerlain-orchidee-imperiale': '#162246',
    'augustinus-bader': '#143366',
    'valmont-helena-rubinstein': '#1D4435',
  };

  const brands: BrandDTO[] = SEED_BRANDS.map((b) => ({
    ...b,
    logoUrl: null,
    accentColor: brandAccentMap[b.slug] ?? '#C5A059',
    showOnHomepage: true,
  }));

  const rawProducts = buildSeedProducts();
  const inventoryBatches: InventoryBatchDTO[] = [];

  const products: ProductDTO[] = rawProducts.map((p, idx) => {
    const brand = brands.find((b) => b.slug === p.brandSlug)!;
    const prodId = `prd-${String(idx + 1).padStart(3, '0')}`;
    const images = [
      generateLuxuryBottleDataUrl(brand.slug, brand.name, p.name, p.category, 'front'),
      generateLuxuryBottleDataUrl(brand.slug, brand.name, p.name, p.category, 'detail'),
    ];
    const variants = p.variants.map((v, vIdx) => ({
      id: `var-${idx + 1}-${vIdx + 1}`,
      productId: prodId,
      sizeLabel: v.sizeLabel,
      sku: v.sku,
      priceIdr: v.priceIdr,
      stock: v.stock,
      weightGram: v.weightGram,
    }));

    const studio3dConfig = resolveDefaultStudio3DConfig({
      brandSlug: brand.slug,
      name: p.name,
      category: p.category,
      heroIngredient: p.heroIngredient,
    });
    const inciDossier = getIngredientDossier({
      brandSlug: brand.slug,
      name: p.name,
      category: p.category,
      heroIngredient: p.heroIngredient,
    });

    // Seed skincare-grade inventory batches for the first 24 flagship SKUs (including 3 expiring <= 90 days for Admin Expiry Alert!)
    if (idx < 24 && variants[0]) {
      const daysRemaining = idx === 4 || idx === 11 || idx === 19 ? 42 + idx : 580 + idx * 14;
      const expDate = new Date(Date.now() + daysRemaining * 86400 * 1000);
      const mfgDate = new Date(expDate.getTime() - 365 * 3 * 86400 * 1000);
      inventoryBatches.push({
        id: `bat-${idx + 1}`,
        variantId: variants[0].id,
        sku: variants[0].sku,
        productName: p.name,
        brandName: brand.name,
        sizeLabel: variants[0].sizeLabel,
        batchCode: `${variants[0].sku}-B26`,
        manufacturedAt: mfgDate.toISOString(),
        expiresAt: expDate.toISOString(),
        daysToExpiry: daysRemaining,
        quantity: variants[0].stock,
        vaultLocation: `SCBD Cold Vault 18°C • Rack ${String.fromCharCode(65 + (idx % 4))}`,
      });
    }

    return {
      id: prodId,
      brandId: brand.id,
      brandName: brand.name,
      brandSlug: brand.slug,
      brandCountry: brand.country,
      name: p.name,
      slug: p.slug,
      category: p.category,
      description: p.description,
      heroIngredient: p.heroIngredient,
      howToUse: p.howToUse,
      bpomNumber: p.bpomNumber,
      ratingAvg: p.ratingAvg,
      reviewCount: p.reviewCount,
      isFeatured: p.isFeatured,
      isActive: true,
      images,
      studio3dConfig,
      inciDossier,
      variants,
      minPriceIdr: Math.min(...variants.map((v) => v.priceIdr)),
      totalStock: variants.reduce((s, v) => s + v.stock, 0),
      createdAt: new Date(Date.now() - idx * 3600 * 1000).toISOString(),
    };
  });

  const vouchers: VoucherDTO[] = SEED_VOUCHERS.map((v, i) => ({
    id: `vch-${i + 1}`,
    ...v,
    targetEmail: null,
  }));

  const caviarProd = products.find((p) => p.brandSlug === 'la-prairie')!;
  const lamerProd = products.find((p) => p.brandSlug === 'la-mer')!;

  const reviews: ReviewDTO[] = [
    {
      id: 'rev-seed-1',
      userId: 'usr-buyer-demo',
      userName: 'Clarissa Wijaya',
      productId: lamerProd.id,
      productName: lamerProd.name,
      orderId: 'ord-demo-2',
      rating: 5,
      comment:
        'Kemasan kotak pita emas dari Atelier SCBD sangat eksklusif dan suhu krim masih sejuk saat tiba. Kemerahan di pipi langsung reda dalam 3 malam.',
      isVerifiedPurchase: true,
      isFeatured: true,
      isHidden: false,
      conciergeReply:
        'Terima kasih atas kepercayaan Anda, Ibu Clarissa. Kami senantiasa menjaga rantai dingin 18°C dari District 8 SCBD hingga ke tangan Anda.',
      conciergeRepliedAt: new Date(Date.now() - 86400 * 1000 * 2).toISOString(),
      createdAt: new Date(Date.now() - 86400 * 1000 * 3).toISOString(),
    },
    {
      id: 'rev-seed-2',
      userId: 'usr-buyer-demo',
      userName: 'Clarissa Wijaya',
      productId: caviarProd.id,
      productName: caviarProd.name,
      orderId: 'ord-demo-2',
      rating: 5,
      comment:
        'Tekstur Caviar Premier benar-benar memberikan efek kencang di garis rahang. Nomor BPOM & batch freshness terverifikasi resmi.',
      isVerifiedPurchase: true,
      isFeatured: false,
      isHidden: false,
      createdAt: new Date(Date.now() - 86400 * 1000 * 2).toISOString(),
    },
  ];

  const orders: OrderDTO[] = [
    {
      id: 'ord-demo-1',
      orderNumber: 'ECL-2026-0001',
      userId: 'usr-buyer-demo',
      customerName: 'Clarissa Wijaya',
      customerEmail: 'buyer@example.com',
      address: {
        label: addresses[1].label,
        recipientName: addresses[1].recipientName,
        phone: addresses[1].phone,
        fullAddress: addresses[1].fullAddress,
        city: addresses[1].city,
        postalCode: addresses[1].postalCode,
        latitude: addresses[1].latitude,
        longitude: addresses[1].longitude,
      },
      courierName: 'Paxel Luxury Cold-Chain Priority (Nasional 18°C)',
      subtotal: caviarProd.variants[1].priceIdr,
      shippingCost: 65000,
      insuranceCost: Math.round(caviarProd.variants[1].priceIdr * 0.002),
      discountAmount: 500000,
      voucherCode: 'WELCOME500K',
      totalAmount:
        caviarProd.variants[1].priceIdr +
        65000 +
        Math.round(caviarProd.variants[1].priceIdr * 0.002) -
        500000,
      paymentMethod: 'BCA Virtual Account',
      paymentStatus: 'PAID',
      orderStatus: 'IN_TRANSIT',
      giftWrap: true,
      giftNote: 'Selamat ulang tahun, semoga selalu berkilau dengan kemewahan L’ÉCLAT.',
      selectedSamples: [
        'La Mer — The Concentrate Deluxe Vial (3 ml)',
        'Dior Prestige — La Micro-Huile de Rose Sachet (5 ml)',
      ],
      trackingNumber: 'LEC-SCBD-8829104',
      createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
      items: [
        {
          id: 'oi-1',
          variantId: caviarProd.variants[1].id,
          productId: caviarProd.id,
          productSlug: caviarProd.slug,
          brandName: caviarProd.brandName,
          productName: caviarProd.name,
          sizeLabel: caviarProd.variants[1].sizeLabel,
          priceAtPurchase: caviarProd.variants[1].priceIdr,
          quantity: 1,
          imageUrl: caviarProd.images[0],
          engravingText: 'C. WIJAYA',
        },
      ],
      trackingLogs: [
        {
          id: 'tlog-1',
          orderId: 'ord-demo-1',
          statusCode: 'PACKING',
          title: TRACKING_STAGE_METADATA.PACKING.title,
          message: TRACKING_STAGE_METADATA.PACKING.defaultMessage,
          locationName: SCBD_ATELIER_HQ.shortName,
          latitude: SCBD_ATELIER_HQ.latitude,
          longitude: SCBD_ATELIER_HQ.longitude,
          timestamp: new Date(Date.now() - 3600 * 1000 * 4.5).toISOString(),
        },
        {
          id: 'tlog-2',
          orderId: 'ord-demo-1',
          statusCode: 'PICKED_UP',
          title: TRACKING_STAGE_METADATA.PICKED_UP.title,
          message: TRACKING_STAGE_METADATA.PICKED_UP.defaultMessage,
          locationName: 'SCBD Lot 28 Dispatch Concierge, Jakarta Selatan',
          latitude: -6.255,
          longitude: 106.855,
          timestamp: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
        },
        {
          id: 'tlog-3',
          orderId: 'ord-demo-1',
          statusCode: 'IN_TRANSIT',
          title: TRACKING_STAGE_METADATA.IN_TRANSIT.title,
          message: TRACKING_STAGE_METADATA.IN_TRANSIT.defaultMessage,
          locationName: 'Hub Sortir Tol Cipularang KM 66 Cold-Chain Transit',
          latitude: -6.622,
          longitude: 107.291,
          timestamp: new Date(Date.now() - 3600 * 1000 * 1.2).toISOString(),
        },
      ],
      reviewedProductIds: [],
    },
    {
      id: 'ord-demo-2',
      orderNumber: 'ECL-2026-0002',
      userId: 'usr-buyer-demo',
      customerName: 'Clarissa Wijaya',
      customerEmail: 'buyer@example.com',
      address: {
        label: addresses[0].label,
        recipientName: addresses[0].recipientName,
        phone: addresses[0].phone,
        fullAddress: addresses[0].fullAddress,
        city: addresses[0].city,
        postalCode: addresses[0].postalCode,
        latitude: addresses[0].latitude,
        longitude: addresses[0].longitude,
      },
      courierName: "L'ÉCLAT White-Glove Courier (Same Day Jabodetabek)",
      subtotal: lamerProd.variants[1].priceIdr,
      shippingCost: 0,
      insuranceCost: Math.round(lamerProd.variants[1].priceIdr * 0.002),
      discountAmount: 0,
      totalAmount:
        lamerProd.variants[1].priceIdr + Math.round(lamerProd.variants[1].priceIdr * 0.002),
      paymentMethod: 'QRIS Atelier Instant',
      paymentStatus: 'PAID',
      orderStatus: 'DELIVERED',
      giftWrap: true,
      giftNote: 'For my evening barrier ritual.',
      selectedSamples: ['Augustinus Bader — The Rich Cream Travel Tube (7 ml)'],
      trackingNumber: 'LEC-SCBD-7741029',
      createdAt: new Date(Date.now() - 86400 * 1000 * 4).toISOString(),
      items: [
        {
          id: 'oi-2',
          variantId: lamerProd.variants[1].id,
          productId: lamerProd.id,
          productSlug: lamerProd.slug,
          brandName: lamerProd.brandName,
          productName: lamerProd.name,
          sizeLabel: lamerProd.variants[1].sizeLabel,
          priceAtPurchase: lamerProd.variants[1].priceIdr,
          quantity: 1,
          imageUrl: lamerProd.images[0],
          engravingText: 'CLARISSA',
        },
      ],
      trackingLogs: [
        {
          id: 'tlog-2a',
          orderId: 'ord-demo-2',
          statusCode: 'PACKING',
          title: TRACKING_STAGE_METADATA.PACKING.title,
          message: TRACKING_STAGE_METADATA.PACKING.defaultMessage,
          locationName: SCBD_ATELIER_HQ.shortName,
          latitude: SCBD_ATELIER_HQ.latitude,
          longitude: SCBD_ATELIER_HQ.longitude,
          timestamp: new Date(Date.now() - 86400 * 1000 * 4).toISOString(),
        },
        {
          id: 'tlog-2b',
          orderId: 'ord-demo-2',
          statusCode: 'DELIVERED',
          title: TRACKING_STAGE_METADATA.DELIVERED.title,
          message: TRACKING_STAGE_METADATA.DELIVERED.defaultMessage,
          locationName: addresses[0].city,
          latitude: addresses[0].latitude,
          longitude: addresses[0].longitude,
          timestamp: new Date(Date.now() - 86400 * 1000 * 3.7).toISOString(),
        },
      ],
      reviewedProductIds: [lamerProd.id],
    },
  ];

  const deluxeSamples: DeluxeSampleDTO[] = COMPLIMENTARY_SAMPLES_CATALOG.map((s, idx) => ({
    id: s.id,
    brand: s.brand,
    name: s.name,
    sizeLabel: idx === 0 ? '3 ml' : idx === 3 ? '7 ml' : '5 ml',
    stock: 42 + idx * 8,
    isActive: true,
  }));

  const cmsSections: CmsSectionDTO[] = [
    {
      id: 'cms-ritual-banner',
      sectionKey: 'ritual_builder_spotlight',
      title: 'AM/PM Ritual Builder & Active Conflict Guard',
      subtitle: 'Personalisasi Urutan Layering Skincare Mewah Anda',
      body: 'Susun rutinitas pagi & malam dari katalog 72+ produk dengan deteksi bentrok bahan aktif otomatis (seperti Retinol × AHA/BHA) serta rekomendasi urutan tekstur dari paling cair ke paling pekat.',
      ctaLabel: 'Buka Ritual Builder',
      ctaHref: '/ritual',
      sortOrder: 1,
      status: 'PUBLISHED',
    },
    {
      id: 'cms-scbd-appointment',
      sectionKey: 'scbd_private_atelier',
      title: 'Private SCBD Atelier Consultation',
      subtitle: 'District 8 Treasury Tower Lt. 28 • Jakarta Selatan',
      body: 'Jadwalkan sesi konsultasi kulit eksklusif secara langsung di Private Suite SCBD atau melalui Video Concierge bersama spesialis kulit L’ÉCLAT.',
      ctaLabel: 'Reservasi Sesi Privat',
      ctaHref: '/appointments',
      sortOrder: 2,
      status: 'PUBLISHED',
    },
  ];

  const stockMovements: StockMovementDTO[] = [
    {
      id: 'mov-seed-1',
      variantId: caviarProd.variants[1].id,
      sku: caviarProd.variants[1].sku,
      productName: caviarProd.name,
      type: 'ORDER_DEDUCT',
      delta: -1,
      balanceAfter: caviarProd.variants[1].stock,
      reason: 'Pemotongan otomatis pesanan PAID ECL-2026-0001',
      actorEmail: 'buyer@example.com',
      createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
    },
    {
      id: 'mov-seed-2',
      variantId: lamerProd.variants[0].id,
      sku: lamerProd.variants[0].sku,
      productName: lamerProd.name,
      type: 'STOCK_IN',
      delta: 20,
      balanceAfter: lamerProd.variants[0].stock,
      reason: 'Restock Cold-Chain Batch LM-001-V1-B26 dari NY Lab',
      actorEmail: 'director@leclat.co.id',
      createdAt: new Date(Date.now() - 86400 * 1000 * 2).toISOString(),
    },
  ];

  const auditLogs: AdminAuditLogDTO[] = [
    {
      id: 'aud-seed-1',
      actorId: 'usr-admin-scbd',
      actorEmail: 'director@leclat.co.id',
      action: 'SYSTEM_BOOTSTRAP',
      entity: 'AtelierOS',
      entityId: 'v4.0',
      summary: 'Inisialisasi L’ÉCLAT v4.0 Operating System (18 tabel, 11 Maison, 72 produk, 149 SKU)',
      createdAt: nowIso,
    },
  ];

  const appointments: AtelierAppointmentDTO[] = [
    {
      id: 'apt-seed-1',
      userId: 'usr-buyer-demo',
      customerName: 'Clarissa Wijaya',
      customerEmail: 'buyer@example.com',
      phone: '+62 812 9876 5432',
      sessionType: 'SCBD_PRIVATE',
      preferredDate: '2026-12-14',
      preferredTime: '14:00 WIB',
      skinConcern: 'Konsultasi pengencangan kontur rahang & pemilihan regimen La Prairie vs La Mer',
      status: 'CONFIRMED',
      createdAt: new Date(Date.now() - 86400 * 1000).toISOString(),
    },
  ];

  return {
    users,
    addresses,
    brands,
    products,
    cart: [],
    wishlists: [{ id: 'wl-1', userId: 'usr-buyer-demo', productId: caviarProd.id }],
    vouchers,
    orders,
    reviews,
    storeSettings: { ...DEFAULT_STORE_SETTINGS },
    cmsSections,
    deluxeSamples,
    inventoryBatches,
    stockMovements,
    auditLogs,
    appointments,
  };
}

export function getMemStore(): MemoryState {
  if (!globalStore.leclatMemoryDb) {
    globalStore.leclatMemoryDb = createInitialMemoryState();
  }
  return globalStore.leclatMemoryDb;
}

// Concurrency-safe Neon.tech PostgreSQL v4.0 Schema + Seed Bootstrap using pg_advisory_lock
async function ensureNeonSchemaAndSeed(prisma: NonNullable<ReturnType<typeof getPrisma>>) {
  const ddlStatements = [
    `DO $$ BEGIN CREATE TYPE "Role" AS ENUM ('ADMIN', 'BUYER'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    `DO $$ BEGIN CREATE TYPE "AdminSubRole" AS ENUM ('SUPER_ADMIN', 'MERCHANDISER', 'FULFILLMENT'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    `DO $$ BEGIN CREATE TYPE "DiscountType" AS ENUM ('PERCENTAGE', 'FIXED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    `DO $$ BEGIN CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PAID', 'REFUNDED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    `DO $$ BEGIN ALTER TYPE "PaymentStatus" ADD VALUE IF NOT EXISTS 'REFUNDED'; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    `DO $$ BEGIN CREATE TYPE "OrderStatus" AS ENUM ('PACKING', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    `DO $$ BEGIN ALTER TYPE "OrderStatus" ADD VALUE IF NOT EXISTS 'CANCELLED'; EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    `DO $$ BEGIN CREATE TYPE "StockMovementType" AS ENUM ('STOCK_IN', 'ORDER_DEDUCT', 'CANCEL_RESTOCK', 'ADJUSTMENT'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    `CREATE TABLE IF NOT EXISTS "users" ("id" TEXT PRIMARY KEY, "name" TEXT NOT NULL, "email" TEXT NOT NULL UNIQUE, "password_hash" TEXT NOT NULL, "role" "Role" NOT NULL DEFAULT 'BUYER', "admin_sub_role" "AdminSubRole", "phone" TEXT, "avatar_url" TEXT, "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);`,
    `ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "admin_sub_role" "AdminSubRole";`,
    `CREATE TABLE IF NOT EXISTS "addresses" ("id" TEXT PRIMARY KEY, "user_id" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE, "label" TEXT NOT NULL, "recipient_name" TEXT NOT NULL, "phone" TEXT NOT NULL, "full_address" TEXT NOT NULL, "city" TEXT NOT NULL, "postal_code" TEXT NOT NULL, "latitude" DOUBLE PRECISION NOT NULL, "longitude" DOUBLE PRECISION NOT NULL, "is_default" BOOLEAN NOT NULL DEFAULT false);`,
    `CREATE TABLE IF NOT EXISTS "brands" ("id" TEXT PRIMARY KEY, "name" TEXT NOT NULL, "slug" TEXT NOT NULL UNIQUE, "country" TEXT NOT NULL, "description" TEXT NOT NULL, "logo_url" TEXT, "accent_color" TEXT NOT NULL DEFAULT '#C5A059', "show_on_homepage" BOOLEAN NOT NULL DEFAULT true);`,
    `ALTER TABLE "brands" ADD COLUMN IF NOT EXISTS "accent_color" TEXT NOT NULL DEFAULT '#C5A059';`,
    `ALTER TABLE "brands" ADD COLUMN IF NOT EXISTS "show_on_homepage" BOOLEAN NOT NULL DEFAULT true;`,
    `CREATE TABLE IF NOT EXISTS "products" ("id" TEXT PRIMARY KEY, "brand_id" TEXT NOT NULL REFERENCES "brands"("id") ON DELETE CASCADE, "name" TEXT NOT NULL, "slug" TEXT NOT NULL UNIQUE, "category" TEXT NOT NULL, "description" TEXT NOT NULL, "hero_ingredient" TEXT NOT NULL, "how_to_use" TEXT NOT NULL DEFAULT '', "bpom_number" TEXT NOT NULL, "rating_avg" DOUBLE PRECISION NOT NULL DEFAULT 4.9, "review_count" INTEGER NOT NULL DEFAULT 12, "is_featured" BOOLEAN NOT NULL DEFAULT false, "is_active" BOOLEAN NOT NULL DEFAULT true, "images_json" TEXT NOT NULL, "studio_3d_config" TEXT, "inci_dossier_json" TEXT, "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);`,
    `ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "studio_3d_config" TEXT;`,
    `ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "inci_dossier_json" TEXT;`,
    `CREATE TABLE IF NOT EXISTS "product_variants" ("id" TEXT PRIMARY KEY, "product_id" TEXT NOT NULL REFERENCES "products"("id") ON DELETE CASCADE, "size_label" TEXT NOT NULL, "sku" TEXT NOT NULL UNIQUE, "price_idr" INTEGER NOT NULL, "stock" INTEGER NOT NULL DEFAULT 18, "weight_gram" INTEGER NOT NULL DEFAULT 250);`,
    `CREATE TABLE IF NOT EXISTS "cart_items" ("id" TEXT PRIMARY KEY, "user_id" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE, "variant_id" TEXT NOT NULL REFERENCES "product_variants"("id") ON DELETE CASCADE, "quantity" INTEGER NOT NULL DEFAULT 1, "engraving_text" TEXT, "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE("user_id", "variant_id"));`,
    `ALTER TABLE "cart_items" ADD COLUMN IF NOT EXISTS "engraving_text" TEXT;`,
    `CREATE TABLE IF NOT EXISTS "wishlists" ("id" TEXT PRIMARY KEY, "user_id" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE, "product_id" TEXT NOT NULL REFERENCES "products"("id") ON DELETE CASCADE, "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE("user_id", "product_id"));`,
    `CREATE TABLE IF NOT EXISTS "vouchers" ("id" TEXT PRIMARY KEY, "code" TEXT NOT NULL UNIQUE, "discount_type" "DiscountType" NOT NULL, "discount_value" INTEGER NOT NULL, "min_purchase" INTEGER NOT NULL DEFAULT 0, "max_discount" INTEGER, "target_email" TEXT, "is_active" BOOLEAN NOT NULL DEFAULT true, "expires_at" TIMESTAMP(3) NOT NULL);`,
    `ALTER TABLE "vouchers" ADD COLUMN IF NOT EXISTS "target_email" TEXT;`,
    `CREATE TABLE IF NOT EXISTS "orders" ("id" TEXT PRIMARY KEY, "order_number" TEXT NOT NULL UNIQUE, "user_id" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE, "address_snapshot_json" TEXT NOT NULL, "courier_name" TEXT NOT NULL DEFAULT 'L''ÉCLAT White-Glove Courier', "subtotal" INTEGER NOT NULL, "shipping_cost" INTEGER NOT NULL, "insurance_cost" INTEGER NOT NULL, "discount_amount" INTEGER NOT NULL DEFAULT 0, "voucher_code" TEXT, "total_amount" INTEGER NOT NULL, "payment_method" TEXT NOT NULL, "payment_status" "PaymentStatus" NOT NULL DEFAULT 'PENDING', "order_status" "OrderStatus" NOT NULL DEFAULT 'PACKING', "gift_wrap" BOOLEAN NOT NULL DEFAULT true, "gift_note" TEXT, "selected_samples_json" TEXT NOT NULL DEFAULT '[]', "tracking_number" TEXT NOT NULL, "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);`,
    `CREATE TABLE IF NOT EXISTS "order_items" ("id" TEXT PRIMARY KEY, "order_id" TEXT NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE, "variant_id" TEXT REFERENCES "product_variants"("id") ON DELETE SET NULL, "product_id" TEXT NOT NULL DEFAULT '', "product_slug" TEXT NOT NULL DEFAULT '', "brand_name" TEXT NOT NULL DEFAULT '', "product_name" TEXT NOT NULL, "size_label" TEXT NOT NULL, "price_at_purchase" INTEGER NOT NULL, "quantity" INTEGER NOT NULL, "image_url" TEXT NOT NULL DEFAULT '', "engraving_text" TEXT);`,
    `ALTER TABLE "order_items" ADD COLUMN IF NOT EXISTS "engraving_text" TEXT;`,
    `CREATE TABLE IF NOT EXISTS "order_tracking_logs" ("id" TEXT PRIMARY KEY, "order_id" TEXT NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE, "status_code" TEXT NOT NULL, "title" TEXT NOT NULL, "message" TEXT NOT NULL, "location_name" TEXT NOT NULL, "latitude" DOUBLE PRECISION NOT NULL, "longitude" DOUBLE PRECISION NOT NULL, "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);`,
    `CREATE TABLE IF NOT EXISTS "reviews" ("id" TEXT PRIMARY KEY, "user_id" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE, "user_name" TEXT NOT NULL DEFAULT '', "product_id" TEXT NOT NULL REFERENCES "products"("id") ON DELETE CASCADE, "order_id" TEXT REFERENCES "orders"("id") ON DELETE SET NULL, "rating" INTEGER NOT NULL, "comment" TEXT NOT NULL, "is_verified_purchase" BOOLEAN NOT NULL DEFAULT true, "is_featured" BOOLEAN NOT NULL DEFAULT false, "is_hidden" BOOLEAN NOT NULL DEFAULT false, "concierge_reply" TEXT, "concierge_replied_at" TIMESTAMP(3), "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);`,
    `ALTER TABLE "reviews" ADD COLUMN IF NOT EXISTS "is_featured" BOOLEAN NOT NULL DEFAULT false;`,
    `ALTER TABLE "reviews" ADD COLUMN IF NOT EXISTS "is_hidden" BOOLEAN NOT NULL DEFAULT false;`,
    `ALTER TABLE "reviews" ADD COLUMN IF NOT EXISTS "concierge_reply" TEXT;`,
    `ALTER TABLE "reviews" ADD COLUMN IF NOT EXISTS "concierge_replied_at" TIMESTAMP(3);`,
    `CREATE TABLE IF NOT EXISTS "store_settings" ("id" TEXT PRIMARY KEY DEFAULT 'singleton', "hero_badge" TEXT NOT NULL, "hero_title" TEXT NOT NULL, "hero_subtitle" TEXT NOT NULL, "announcement_text" TEXT, "show_announcement" BOOLEAN NOT NULL DEFAULT false, "origin_name" TEXT NOT NULL, "origin_lat" DOUBLE PRECISION NOT NULL, "origin_lng" DOUBLE PRECISION NOT NULL, "insurance_rate" DOUBLE PRECISION NOT NULL DEFAULT 0.002, "gift_wrap_fee" INTEGER NOT NULL DEFAULT 0, "vip_free_shipping_min" INTEGER NOT NULL DEFAULT 5000000, "couriers_json" TEXT NOT NULL, "currency_rates_json" TEXT NOT NULL, "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);`,
    `CREATE TABLE IF NOT EXISTS "cms_sections" ("id" TEXT PRIMARY KEY, "section_key" TEXT NOT NULL UNIQUE, "title" TEXT NOT NULL, "subtitle" TEXT NOT NULL, "body" TEXT NOT NULL DEFAULT '', "cta_label" TEXT NOT NULL DEFAULT 'Jelajahi', "cta_href" TEXT NOT NULL DEFAULT '/catalog', "sort_order" INTEGER NOT NULL DEFAULT 0, "status" TEXT NOT NULL DEFAULT 'PUBLISHED', "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);`,
    `CREATE TABLE IF NOT EXISTS "deluxe_samples" ("id" TEXT PRIMARY KEY, "brand" TEXT NOT NULL, "name" TEXT NOT NULL, "size_label" TEXT NOT NULL DEFAULT '5 ml', "stock" INTEGER NOT NULL DEFAULT 50, "is_active" BOOLEAN NOT NULL DEFAULT true);`,
    `CREATE TABLE IF NOT EXISTS "inventory_batches" ("id" TEXT PRIMARY KEY, "variant_id" TEXT NOT NULL REFERENCES "product_variants"("id") ON DELETE CASCADE, "batch_code" TEXT NOT NULL UNIQUE, "manufactured_at" TIMESTAMP(3) NOT NULL, "expires_at" TIMESTAMP(3) NOT NULL, "quantity" INTEGER NOT NULL, "vault_location" TEXT NOT NULL DEFAULT 'SCBD Vault 18°C Rack A', "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);`,
    `CREATE TABLE IF NOT EXISTS "stock_movements" ("id" TEXT PRIMARY KEY, "variant_id" TEXT NOT NULL REFERENCES "product_variants"("id") ON DELETE CASCADE, "type" "StockMovementType" NOT NULL, "delta" INTEGER NOT NULL, "balance_after" INTEGER NOT NULL, "reason" TEXT NOT NULL, "actor_email" TEXT NOT NULL, "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);`,
    `CREATE TABLE IF NOT EXISTS "admin_audit_logs" ("id" TEXT PRIMARY KEY, "actor_id" TEXT REFERENCES "users"("id") ON DELETE SET NULL, "actor_email" TEXT NOT NULL, "action" TEXT NOT NULL, "entity" TEXT NOT NULL, "entity_id" TEXT NOT NULL, "summary" TEXT NOT NULL, "before_json" TEXT, "after_json" TEXT, "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);`,
    `CREATE TABLE IF NOT EXISTS "atelier_appointments" ("id" TEXT PRIMARY KEY, "user_id" TEXT, "customer_name" TEXT NOT NULL, "customer_email" TEXT NOT NULL, "phone" TEXT NOT NULL, "session_type" TEXT NOT NULL, "preferred_date" TEXT NOT NULL, "preferred_time" TEXT NOT NULL, "skin_concern" TEXT NOT NULL, "status" TEXT NOT NULL DEFAULT 'CONFIRMED', "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);`,
  ];

  for (const sql of ddlStatements) {
    await prisma.$executeRawUnsafe(sql);
  }
}

export async function ensureNeonBootstrapped() {
  const prisma = getPrisma();
  if (!prisma || globalStore.neonBootstrapped) return prisma;

  let lockAcquired = false;
  try {
    // PostgreSQL Advisory Lock prevents concurrent Vercel serverless cold-start DDL race conditions
    await prisma.$executeRawUnsafe(`SELECT pg_advisory_lock(8826401);`);
    lockAcquired = true;

    await ensureNeonSchemaAndSeed(prisma);
    const brandCount = await prisma.brand.count();
    const mem = createInitialMemoryState();

    if (brandCount === 0) {
      for (const u of mem.users) {
        await prisma.user.upsert({
          where: { email: u.email },
          update: {},
          create: {
            id: u.id,
            name: u.name,
            email: u.email,
            passwordHash: u.passwordHash,
            role: u.role,
            adminSubRole: u.adminSubRole ?? null,
            phone: u.phone ?? undefined,
          },
        });
      }
      for (const a of mem.addresses) {
        await prisma.address.upsert({
          where: { id: a.id },
          update: {},
          create: { ...a },
        });
      }
      for (const b of mem.brands) {
        await prisma.brand.upsert({
          where: { slug: b.slug },
          update: {},
          create: {
            id: b.id,
            name: b.name,
            slug: b.slug,
            country: b.country,
            description: b.description,
            accentColor: b.accentColor,
            showOnHomepage: b.showOnHomepage,
          },
        });
      }
      for (const p of mem.products) {
        await prisma.product.upsert({
          where: { slug: p.slug },
          update: {},
          create: {
            id: p.id,
            brandId: p.brandId,
            name: p.name,
            slug: p.slug,
            category: p.category,
            description: p.description,
            heroIngredient: p.heroIngredient,
            howToUse: p.howToUse,
            bpomNumber: p.bpomNumber,
            ratingAvg: p.ratingAvg,
            reviewCount: p.reviewCount,
            isFeatured: p.isFeatured,
            isActive: p.isActive,
            imagesJson: JSON.stringify(p.images),
            studio3dConfigJson: p.studio3dConfig ? JSON.stringify(p.studio3dConfig) : null,
            inciDossierJson: p.inciDossier ? JSON.stringify(p.inciDossier) : null,
            variants: {
              create: p.variants.map((v) => ({
                id: v.id,
                sizeLabel: v.sizeLabel,
                sku: v.sku,
                priceIdr: v.priceIdr,
                stock: v.stock,
                weightGram: v.weightGram,
              })),
            },
          },
        });
      }
      for (const v of mem.vouchers) {
        await prisma.voucher.upsert({
          where: { code: v.code },
          update: {},
          create: {
            id: v.id,
            code: v.code,
            discountType: v.discountType,
            discountValue: v.discountValue,
            minPurchase: v.minPurchase,
            maxDiscount: v.maxDiscount ?? null,
            isActive: v.isActive,
            expiresAt: new Date(v.expiresAt),
          },
        });
      }
      for (const ord of mem.orders) {
        await prisma.order.upsert({
          where: { orderNumber: ord.orderNumber },
          update: {},
          create: {
            id: ord.id,
            orderNumber: ord.orderNumber,
            userId: ord.userId,
            addressSnapshotJson: JSON.stringify(ord.address),
            courierName: ord.courierName,
            subtotal: ord.subtotal,
            shippingCost: ord.shippingCost,
            insuranceCost: ord.insuranceCost,
            discountAmount: ord.discountAmount,
            voucherCode: ord.voucherCode ?? null,
            totalAmount: ord.totalAmount,
            paymentMethod: ord.paymentMethod,
            paymentStatus: ord.paymentStatus,
            orderStatus: ord.orderStatus,
            giftWrap: ord.giftWrap,
            giftNote: ord.giftNote ?? null,
            selectedSamplesJson: JSON.stringify(ord.selectedSamples),
            trackingNumber: ord.trackingNumber,
            createdAt: new Date(ord.createdAt),
            items: {
              create: ord.items.map((it) => ({
                id: it.id,
                variantId: it.variantId ?? null,
                productId: it.productId,
                productSlug: it.productSlug,
                brandName: it.brandName,
                productName: it.productName,
                sizeLabel: it.sizeLabel,
                priceAtPurchase: it.priceAtPurchase,
                quantity: it.quantity,
                imageUrl: it.imageUrl,
                engravingText: it.engravingText ?? null,
              })),
            },
            trackingLogs: {
              create: ord.trackingLogs.map((tl) => ({
                id: tl.id,
                statusCode: tl.statusCode,
                title: tl.title,
                message: tl.message,
                locationName: tl.locationName,
                latitude: tl.latitude,
                longitude: tl.longitude,
                timestamp: new Date(tl.timestamp),
              })),
            },
          },
        });
      }
      for (const rev of mem.reviews) {
        await prisma.review.upsert({
          where: { id: rev.id },
          update: {},
          create: {
            id: rev.id,
            userId: rev.userId,
            userName: rev.userName,
            productId: rev.productId,
            orderId: rev.orderId ?? null,
            rating: rev.rating,
            comment: rev.comment,
            isVerifiedPurchase: rev.isVerifiedPurchase,
            isFeatured: Boolean(rev.isFeatured),
            conciergeReply: rev.conciergeReply ?? null,
            conciergeRepliedAt: rev.conciergeRepliedAt ? new Date(rev.conciergeRepliedAt) : null,
          },
        });
      }
    }

    // Seed v4.0 operational tables idempotently if empty
    const settingsCount = await prisma.storeSetting.count();
    if (settingsCount === 0) {
      const s = mem.storeSettings;
      await prisma.storeSetting.create({
        data: {
          id: 'singleton',
          heroBadge: s.heroBadge,
          heroTitle: s.heroTitle,
          heroSubtitle: s.heroSubtitle,
          announcementText: s.announcementText || null,
          showAnnouncement: s.showAnnouncement,
          originName: s.originName,
          originLat: s.originLat,
          originLng: s.originLng,
          insuranceRate: s.insuranceRate,
          giftWrapFee: s.giftWrapFee,
          vipFreeShippingMin: s.vipFreeShippingMin,
          couriersJson: JSON.stringify(s.couriers),
          currencyRatesJson: JSON.stringify(s.currencyRates),
        },
      });
    }
    if ((await prisma.deluxeSample.count()) === 0) {
      for (const smp of mem.deluxeSamples) {
        await prisma.deluxeSample.upsert({
          where: { id: smp.id },
          update: {},
          create: smp,
        });
      }
    }
    if ((await prisma.cmsSection.count()) === 0) {
      for (const cms of mem.cmsSections) {
        await prisma.cmsSection.upsert({
          where: { sectionKey: cms.sectionKey },
          update: {},
          create: cms,
        });
      }
    }
    if ((await prisma.inventoryBatch.count()) === 0) {
      for (const bat of mem.inventoryBatches) {
        try {
          await prisma.inventoryBatch.create({
            data: {
              id: bat.id,
              variantId: bat.variantId,
              batchCode: bat.batchCode,
              manufacturedAt: new Date(bat.manufacturedAt),
              expiresAt: new Date(bat.expiresAt),
              quantity: bat.quantity,
              vaultLocation: bat.vaultLocation,
            },
          });
        } catch {}
      }
    }
    if ((await prisma.atelierAppointment.count()) === 0) {
      for (const apt of mem.appointments) {
        await prisma.atelierAppointment.create({
          data: {
            id: apt.id,
            userId: apt.userId ?? null,
            customerName: apt.customerName,
            customerEmail: apt.customerEmail,
            phone: apt.phone,
            sessionType: apt.sessionType,
            preferredDate: apt.preferredDate,
            preferredTime: apt.preferredTime,
            skinConcern: apt.skinConcern,
            status: apt.status,
          },
        });
      }
    }

    globalStore.neonBootstrapped = true;
    return prisma;
  } catch (err) {
    console.error('[Neon Advisory Bootstrap Fallback]', err);
    return null;
  } finally {
    if (lockAcquired) {
      try {
        await prisma.$executeRawUnsafe(`SELECT pg_advisory_unlock(8826401);`);
      } catch {}
    }
  }
}

function mapPrismaProduct(p: {
  id: string;
  brandId: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  heroIngredient: string;
  howToUse: string;
  bpomNumber: string;
  ratingAvg: number;
  reviewCount: number;
  isFeatured: boolean;
  isActive: boolean;
  imagesJson: string;
  studio3dConfigJson: string | null;
  inciDossierJson: string | null;
  createdAt: Date;
  brand: { name: string; slug: string; country: string };
  variants: {
    id: string;
    productId: string;
    sizeLabel: string;
    sku: string;
    priceIdr: number;
    stock: number;
    weightGram: number;
  }[];
  reviews?: {
    id: string;
    userId: string;
    userName: string;
    productId: string;
    orderId: string | null;
    rating: number;
    comment: string;
    isVerifiedPurchase: boolean;
    isFeatured: boolean;
    isHidden: boolean;
    conciergeReply: string | null;
    conciergeRepliedAt: Date | null;
    createdAt: Date;
  }[];
}): ProductDTO {
  let images: string[] = [];
  let studio3dConfig: Studio3DConfig | null = null;
  let inciDossier: ProductIngredientDossier | null = null;
  try {
    images = JSON.parse(p.imagesJson);
  } catch {}
  try {
    if (p.studio3dConfigJson) studio3dConfig = JSON.parse(p.studio3dConfigJson);
  } catch {}
  try {
    if (p.inciDossierJson) inciDossier = JSON.parse(p.inciDossierJson);
  } catch {}

  if (!studio3dConfig) {
    studio3dConfig = resolveDefaultStudio3DConfig({
      brandSlug: p.brand.slug,
      name: p.name,
      category: p.category,
      heroIngredient: p.heroIngredient,
    });
  }
  if (!inciDossier) {
    inciDossier = getIngredientDossier({
      brandSlug: p.brand.slug,
      name: p.name,
      category: p.category,
      heroIngredient: p.heroIngredient,
    });
  }

  return {
    id: p.id,
    brandId: p.brandId,
    brandName: p.brand.name,
    brandSlug: p.brand.slug,
    brandCountry: p.brand.country,
    name: p.name,
    slug: p.slug,
    category: p.category,
    description: p.description,
    heroIngredient: p.heroIngredient,
    howToUse: p.howToUse,
    bpomNumber: p.bpomNumber,
    ratingAvg: p.ratingAvg,
    reviewCount: p.reviewCount,
    isFeatured: p.isFeatured,
    isActive: p.isActive,
    images,
    studio3dConfig,
    inciDossier,
    variants: p.variants,
    minPriceIdr: p.variants.length > 0 ? Math.min(...p.variants.map((v) => v.priceIdr)) : 0,
    totalStock: p.variants.reduce((acc, v) => acc + v.stock, 0),
    createdAt: p.createdAt.toISOString(),
    reviews: p.reviews
      ?.filter((r) => !r.isHidden)
      .map((r) => ({
        id: r.id,
        userId: r.userId,
        userName: r.userName || 'Verified Collector',
        productId: r.productId,
        orderId: r.orderId,
        rating: r.rating,
        comment: r.comment,
        isVerifiedPurchase: r.isVerifiedPurchase,
        isFeatured: r.isFeatured,
        isHidden: r.isHidden,
        conciergeReply: r.conciergeReply,
        conciergeRepliedAt: r.conciergeRepliedAt?.toISOString() ?? null,
        createdAt: r.createdAt.toISOString(),
      })),
  };
}

// ============================================================================
// AUTHENTICATION & USERS
// ============================================================================
export async function verifyUserCredentials(
  emailRaw: string,
  password: string
): Promise<UserDTO | null> {
  const email = emailRaw.trim().toLowerCase();
  const prisma = await ensureNeonBootstrapped();

  if (prisma) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return null;
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return null;
    const enforcedRole: UserRole =
      user.role === 'ADMIN' && email.endsWith('@leclat.co.id') ? 'ADMIN' : 'BUYER';
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: enforcedRole,
      adminSubRole: (user.adminSubRole as AdminSubRole) ?? null,
      phone: user.phone,
      createdAt: user.createdAt.toISOString(),
    };
  }

  const found = getMemStore().users.find((u) => u.email.toLowerCase() === email);
  if (!found) return null;
  const ok = await bcrypt.compare(password, found.passwordHash);
  if (!ok) return null;
  return {
    id: found.id,
    name: found.name,
    email: found.email,
    role: found.role === 'ADMIN' && email.endsWith('@leclat.co.id') ? 'ADMIN' : 'BUYER',
    adminSubRole: found.adminSubRole ?? null,
    phone: found.phone,
    createdAt: found.createdAt,
  };
}

export async function registerBuyerAccount(input: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}): Promise<{ ok: true; user: UserDTO } | { ok: false; error: string }> {
  const email = input.email.trim().toLowerCase();
  if (!email.includes('@')) return { ok: false, error: 'Format email tidak valid.' };
  if (email.endsWith('@leclat.co.id')) {
    return {
      ok: false,
      error:
        'Domain korporat @leclat.co.id dikhususkan untuk pengelola internal Atelier (ADMIN).',
    };
  }
  if (input.password.length < 6) {
    return { ok: false, error: 'Password minimal harus terdiri dari 6 karakter.' };
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  const prisma = await ensureNeonBootstrapped();

  if (prisma) {
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) return { ok: false, error: 'Email tersebut sudah terdaftar.' };
    const created = await prisma.user.create({
      data: {
        name: input.name.trim(),
        email,
        passwordHash,
        role: 'BUYER',
        phone: input.phone?.trim() || null,
      },
    });
    return {
      ok: true,
      user: {
        id: created.id,
        name: created.name,
        email: created.email,
        role: 'BUYER',
        phone: created.phone,
        createdAt: created.createdAt.toISOString(),
      },
    };
  }

  const mem = getMemStore();
  if (mem.users.some((u) => u.email === email)) {
    return { ok: false, error: 'Email tersebut sudah terdaftar.' };
  }
  const newUser: MemoryUser = {
    id: `usr-${Date.now()}`,
    name: input.name.trim(),
    email,
    passwordHash,
    role: 'BUYER',
    phone: input.phone?.trim() || null,
    createdAt: new Date().toISOString(),
  };
  mem.users.push(newUser);
  return { ok: true, user: newUser };
}

// ============================================================================
// BRANDS, CATALOG & STOREFRONT METRICS
// ============================================================================
export async function listBrands(): Promise<BrandDTO[]> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    const rows = await prisma.brand.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: 'asc' },
    });
    return rows.map((b) => ({
      id: b.id,
      name: b.name,
      slug: b.slug,
      country: b.country,
      description: b.description,
      logoUrl: b.logoUrl,
      accentColor: b.accentColor,
      showOnHomepage: b.showOnHomepage,
      productCount: b._count.products,
    }));
  }

  const mem = getMemStore();
  return mem.brands.map((b) => ({
    ...b,
    productCount: mem.products.filter((p) => p.brandId === b.id && p.isActive).length,
  }));
}

export async function getStorefrontMetrics(): Promise<{
  totalBrands: number;
  totalProducts: number;
  totalSkus: number;
  categories: { name: string; count: number }[];
  databaseMode: 'neon-postgresql' | 'dynamic-memory-store';
}> {
  const prisma = await ensureNeonBootstrapped();
  const [brands, catalog] = await Promise.all([
    listBrands(),
    queryCatalogProducts({ pageSize: 500 }),
  ]);

  const catMap = new Map<string, number>();
  let totalSkus = 0;
  for (const p of catalog.products) {
    totalSkus += p.variants.length;
    catMap.set(p.category, (catMap.get(p.category) ?? 0) + 1);
  }

  return {
    totalBrands: brands.length,
    totalProducts: catalog.total,
    totalSkus,
    categories: Array.from(catMap.entries()).map(([name, count]) => ({ name, count })),
    databaseMode: prisma ? 'neon-postgresql' : 'dynamic-memory-store',
  };
}

export interface CatalogQueryInput {
  search?: string;
  brandSlug?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'rating_desc';
  page?: number;
  pageSize?: number;
  includeInactive?: boolean;
}

export async function queryCatalogProducts(input: CatalogQueryInput = {}): Promise<{
  products: ProductDTO[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const page = Math.max(1, input.page ?? 1);
  const pageSize = Math.max(1, Math.min(500, input.pageSize ?? 12));
  const prisma = await ensureNeonBootstrapped();

  let all: ProductDTO[] = [];

  if (prisma) {
    const rows = await prisma.product.findMany({
      where: input.includeInactive ? {} : { isActive: true },
      include: { brand: true, variants: { orderBy: { priceIdr: 'asc' } } },
      orderBy: { createdAt: 'desc' },
    });
    all = rows.map(mapPrismaProduct);
  } else {
    all = getMemStore().products.filter((p) => (input.includeInactive ? true : p.isActive));
  }

  if (input.search?.trim()) {
    const q = input.search.trim().toLowerCase();
    all = all.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brandName.toLowerCase().includes(q) ||
        p.heroIngredient.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.inciDossier?.fullInci.some((inc) => inc.toLowerCase().includes(q)) ?? false)
    );
  }
  if (input.brandSlug && input.brandSlug !== 'all') {
    all = all.filter((p) => p.brandSlug === input.brandSlug);
  }
  if (input.category && input.category !== 'all') {
    all = all.filter((p) => p.category.toLowerCase() === input.category!.toLowerCase());
  }
  if (typeof input.minPrice === 'number' && input.minPrice > 0) {
    all = all.filter((p) => p.minPriceIdr >= input.minPrice!);
  }
  if (typeof input.maxPrice === 'number' && input.maxPrice > 0) {
    all = all.filter((p) => p.minPriceIdr <= input.maxPrice!);
  }
  if (input.inStockOnly) {
    all = all.filter((p) => p.totalStock > 0);
  }

  const sort = input.sort ?? 'newest';
  if (sort === 'price_asc') all.sort((a, b) => a.minPriceIdr - b.minPriceIdr);
  else if (sort === 'price_desc') all.sort((a, b) => b.minPriceIdr - a.minPriceIdr);
  else if (sort === 'rating_desc')
    all.sort((a, b) => b.ratingAvg - a.ratingAvg || b.reviewCount - a.reviewCount);
  else
    all.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const total = all.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize;

  return { products: all.slice(start, start + pageSize), total, page, pageSize, totalPages };
}

export async function getFeaturedProducts(limit = 8): Promise<ProductDTO[]> {
  const res = await queryCatalogProducts({ pageSize: 200, sort: 'rating_desc' });
  const featured = res.products.filter((p) => p.isFeatured);
  return (featured.length >= limit ? featured : res.products).slice(0, limit);
}

export async function getProductBySlug(slug: string): Promise<ProductDTO | null> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    const row = await prisma.product.findUnique({
      where: { slug },
      include: {
        brand: true,
        variants: { orderBy: { priceIdr: 'asc' } },
        reviews: { orderBy: { createdAt: 'desc' } },
      },
    });
    return row ? mapPrismaProduct(row) : null;
  }

  const mem = getMemStore();
  const prod = mem.products.find((p) => p.slug === slug);
  if (!prod) return null;
  const prodReviews = mem.reviews
    .filter((r) => r.productId === prod.id && !r.isHidden)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return { ...prod, reviews: prodReviews };
}

export async function getRelatedProducts(
  productId: string,
  brandSlug: string,
  category: string
): Promise<ProductDTO[]> {
  const res = await queryCatalogProducts({ pageSize: 200 });
  return res.products
    .filter(
      (p) => p.id !== productId && (p.brandSlug === brandSlug || p.category === category)
    )
    .slice(0, 4);
}

// ============================================================================
// ADMIN PRODUCT CRUD (WITH FULL 3D STUDIO CONFIG & INCI DOSSIER JSONB!)
// ============================================================================
export interface UpsertProductPayload {
  id?: string;
  brandId: string;
  name: string;
  category: ProductCategory;
  description: string;
  heroIngredient: string;
  howToUse?: string;
  bpomNumber: string;
  isFeatured?: boolean;
  isActive?: boolean;
  imageUrl?: string;
  images?: string[];
  studio3dConfig?: Studio3DConfig | null;
  inciDossier?: ProductIngredientDossier | null;
  variants: {
    id?: string;
    sizeLabel: string;
    sku: string;
    priceIdr: number;
    stock: number;
    weightGram?: number;
  }[];
}

export async function adminUpsertProduct(payload: UpsertProductPayload): Promise<ProductDTO> {
  const slugBase = payload.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const prisma = await ensureNeonBootstrapped();

  if (prisma) {
    const brand = await prisma.brand.findUnique({ where: { id: payload.brandId } });
    if (!brand) throw new Error('Brand tidak ditemukan.');

    const resolvedImages =
      payload.images && payload.images.length > 0
        ? payload.images
        : payload.imageUrl
          ? [payload.imageUrl]
          : [
              generateLuxuryBottleDataUrl(
                brand.slug,
                brand.name,
                payload.name,
                payload.category,
                'front'
              ),
            ];

    const studio3dConfigJson = payload.studio3dConfig
      ? JSON.stringify(payload.studio3dConfig)
      : JSON.stringify(
          resolveDefaultStudio3DConfig({
            brandSlug: brand.slug,
            name: payload.name,
            category: payload.category,
            heroIngredient: payload.heroIngredient,
          })
        );
    const inciDossierJson = payload.inciDossier
      ? JSON.stringify(payload.inciDossier)
      : JSON.stringify(
          getIngredientDossier({
            brandSlug: brand.slug,
            name: payload.name,
            category: payload.category,
            heroIngredient: payload.heroIngredient,
          })
        );

    if (payload.id) {
      await prisma.productVariant.deleteMany({ where: { productId: payload.id } });
      const updated = await prisma.product.update({
        where: { id: payload.id },
        data: {
          brandId: payload.brandId,
          name: payload.name,
          category: payload.category,
          description: payload.description,
          heroIngredient: payload.heroIngredient,
          howToUse: payload.howToUse || 'Gunakan pagi dan malam pada wajah bersih.',
          bpomNumber: payload.bpomNumber,
          isFeatured: Boolean(payload.isFeatured),
          isActive: payload.isActive ?? true,
          imagesJson: JSON.stringify(resolvedImages),
          studio3dConfigJson,
          inciDossierJson,
          variants: {
            create: payload.variants.map((v) => ({
              sizeLabel: v.sizeLabel,
              sku: v.sku,
              priceIdr: Number(v.priceIdr),
              stock: Number(v.stock),
              weightGram: Number(v.weightGram ?? 250),
            })),
          },
        },
        include: { brand: true, variants: { orderBy: { priceIdr: 'asc' } } },
      });
      return mapPrismaProduct(updated);
    }

    const created = await prisma.product.create({
      data: {
        brandId: payload.brandId,
        name: payload.name,
        slug: `${brand.slug}-${slugBase}-${Date.now().toString().slice(-4)}`,
        category: payload.category,
        description: payload.description,
        heroIngredient: payload.heroIngredient,
        howToUse: payload.howToUse || 'Gunakan pagi dan malam pada wajah bersih.',
        bpomNumber: payload.bpomNumber,
        isFeatured: Boolean(payload.isFeatured),
        isActive: payload.isActive ?? true,
        imagesJson: JSON.stringify(resolvedImages),
        studio3dConfigJson,
        inciDossierJson,
        variants: {
          create: payload.variants.map((v) => ({
            sizeLabel: v.sizeLabel,
            sku: v.sku,
            priceIdr: Number(v.priceIdr),
            stock: Number(v.stock),
            weightGram: Number(v.weightGram ?? 250),
          })),
        },
      },
      include: { brand: true, variants: { orderBy: { priceIdr: 'asc' } } },
    });
    return mapPrismaProduct(created);
  }

  const mem = getMemStore();
  const brand = mem.brands.find((b) => b.id === payload.brandId) ?? mem.brands[0];
  const prodId = payload.id ?? `prd-${Date.now()}`;
  const existingIdx = mem.products.findIndex((p) => p.id === prodId);

  const images =
    payload.images && payload.images.length > 0
      ? payload.images
      : payload.imageUrl?.trim()
        ? [payload.imageUrl.trim()]
        : existingIdx >= 0
          ? mem.products[existingIdx].images
          : [
              generateLuxuryBottleDataUrl(
                brand.slug,
                brand.name,
                payload.name,
                payload.category,
                'front'
              ),
            ];

  const variants = payload.variants.map((v, i) => ({
    id: v.id ?? `var-${Date.now()}-${i}`,
    productId: prodId,
    sizeLabel: v.sizeLabel,
    sku: v.sku,
    priceIdr: Number(v.priceIdr),
    stock: Number(v.stock),
    weightGram: Number(v.weightGram ?? 250),
  }));

  const dto: ProductDTO = {
    id: prodId,
    brandId: brand.id,
    brandName: brand.name,
    brandSlug: brand.slug,
    brandCountry: brand.country,
    name: payload.name,
    slug:
      existingIdx >= 0
        ? mem.products[existingIdx].slug
        : `${brand.slug}-${slugBase}-${Date.now().toString().slice(-4)}`,
    category: payload.category,
    description: payload.description,
    heroIngredient: payload.heroIngredient,
    howToUse: payload.howToUse || 'Gunakan pagi dan malam pada wajah bersih.',
    bpomNumber: payload.bpomNumber,
    ratingAvg: existingIdx >= 0 ? mem.products[existingIdx].ratingAvg : 4.9,
    reviewCount: existingIdx >= 0 ? mem.products[existingIdx].reviewCount : 1,
    isFeatured: Boolean(payload.isFeatured),
    isActive: payload.isActive ?? true,
    images,
    studio3dConfig:
      payload.studio3dConfig ??
      resolveDefaultStudio3DConfig({
        brandSlug: brand.slug,
        name: payload.name,
        category: payload.category,
        heroIngredient: payload.heroIngredient,
      }),
    inciDossier:
      payload.inciDossier ??
      getIngredientDossier({
        brandSlug: brand.slug,
        name: payload.name,
        category: payload.category,
        heroIngredient: payload.heroIngredient,
      }),
    variants,
    minPriceIdr: Math.min(...variants.map((v) => v.priceIdr)),
    totalStock: variants.reduce((s, v) => s + v.stock, 0),
    createdAt:
      existingIdx >= 0 ? mem.products[existingIdx].createdAt : new Date().toISOString(),
  };

  if (existingIdx >= 0) mem.products[existingIdx] = dto;
  else mem.products.unshift(dto);
  return dto;
}

export async function adminDeleteProduct(productId: string): Promise<void> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    await prisma.product.delete({ where: { id: productId } });
    return;
  }
  const mem = getMemStore();
  mem.products = mem.products.filter((p) => p.id !== productId);
}

// ============================================================================
// CART (WITH BESPOKE 3D ENGRAVING TEXT) & WISHLIST
// ============================================================================
export async function getUserCart(userId: string): Promise<CartItemDTO[]> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    const items = await prisma.cartItem.findMany({
      where: { userId },
      include: { variant: { include: { product: { include: { brand: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
    return items.map((ci) => {
      let imgs: string[] = [];
      try {
        imgs = JSON.parse(ci.variant.product.imagesJson);
      } catch {}
      return {
        id: ci.id,
        variantId: ci.variantId,
        productId: ci.variant.productId,
        productSlug: ci.variant.product.slug,
        brandName: ci.variant.product.brand.name,
        productName: ci.variant.product.name,
        category: ci.variant.product.category,
        sizeLabel: ci.variant.sizeLabel,
        sku: ci.variant.sku,
        priceIdr: ci.variant.priceIdr,
        stockAvailable: ci.variant.stock,
        quantity: Math.min(ci.quantity, Math.max(1, ci.variant.stock)),
        imageUrl: imgs[0] ?? '',
        engravingText: ci.engravingText,
      };
    });
  }

  const mem = getMemStore();
  const res: CartItemDTO[] = [];
  for (const ci of mem.cart.filter((c) => c.userId === userId)) {
    for (const p of mem.products) {
      const v = p.variants.find((vr) => vr.id === ci.variantId);
      if (v) {
        res.push({
          id: ci.id,
          variantId: v.id,
          productId: p.id,
          productSlug: p.slug,
          brandName: p.brandName,
          productName: p.name,
          category: p.category,
          sizeLabel: v.sizeLabel,
          sku: v.sku,
          priceIdr: v.priceIdr,
          stockAvailable: v.stock,
          quantity: ci.quantity,
          imageUrl: p.images[0] ?? '',
          engravingText: ci.engravingText ?? null,
        });
      }
    }
  }
  return res;
}

export async function mutateCartItem(
  userId: string,
  variantId: string,
  quantity: number,
  mode: 'add' | 'set',
  engravingText?: string | null
): Promise<{ ok: boolean; error?: string; cart: CartItemDTO[] }> {
  const cleanEngraving = engravingText?.trim().slice(0, 14).toUpperCase() || undefined;
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
    if (!variant) return { ok: false, error: 'Varian tidak ditemukan.', cart: [] };
    if (variant.stock <= 0) {
      return { ok: false, error: 'Stok varian ini sedang habis.', cart: await getUserCart(userId) };
    }

    const existing = await prisma.cartItem.findUnique({
      where: { userId_variantId: { userId, variantId } },
    });
    const targetQty = mode === 'add' ? (existing?.quantity ?? 0) + quantity : quantity;

    if (targetQty <= 0) {
      if (existing) await prisma.cartItem.delete({ where: { id: existing.id } });
    } else if (targetQty > variant.stock) {
      return {
        ok: false,
        error: `Maksimal stok tersedia hanya ${variant.stock} unit.`,
        cart: await getUserCart(userId),
      };
    } else if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: {
          quantity: targetQty,
          ...(cleanEngraving !== undefined ? { engravingText: cleanEngraving } : {}),
        },
      });
    } else {
      await prisma.cartItem.create({
        data: { userId, variantId, quantity: targetQty, engravingText: cleanEngraving ?? null },
      });
    }
    return { ok: true, cart: await getUserCart(userId) };
  }

  const mem = getMemStore();
  let foundVar: { stock: number } | null = null;
  for (const p of mem.products) {
    const v = p.variants.find((vr) => vr.id === variantId);
    if (v) foundVar = v;
  }
  if (!foundVar) return { ok: false, error: 'Varian tidak ditemukan.', cart: [] };
  if (foundVar.stock <= 0) {
    return { ok: false, error: 'Stok varian ini sedang habis.', cart: await getUserCart(userId) };
  }

  const existingIdx = mem.cart.findIndex(
    (c) => c.userId === userId && c.variantId === variantId
  );
  const currentQty = existingIdx >= 0 ? mem.cart[existingIdx].quantity : 0;
  const nextQty = mode === 'add' ? currentQty + quantity : quantity;

  if (nextQty <= 0) {
    if (existingIdx >= 0) mem.cart.splice(existingIdx, 1);
  } else if (nextQty > foundVar.stock) {
    return {
      ok: false,
      error: `Maksimal stok tersedia hanya ${foundVar.stock} unit.`,
      cart: await getUserCart(userId),
    };
  } else if (existingIdx >= 0) {
    mem.cart[existingIdx].quantity = nextQty;
    if (cleanEngraving !== undefined) mem.cart[existingIdx].engravingText = cleanEngraving;
  } else {
    mem.cart.unshift({
      id: `ci-${Date.now()}`,
      userId,
      variantId,
      quantity: nextQty,
      engravingText: cleanEngraving ?? null,
    });
  }
  return { ok: true, cart: await getUserCart(userId) };
}

export async function getUserWishlistProducts(userId: string): Promise<ProductDTO[]> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    const rows = await prisma.wishlist.findMany({
      where: { userId },
      include: {
        product: { include: { brand: true, variants: { orderBy: { priceIdr: 'asc' } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((w) => mapPrismaProduct(w.product));
  }
  const mem = getMemStore();
  const ids = mem.wishlists.filter((w) => w.userId === userId).map((w) => w.productId);
  return mem.products.filter((p) => ids.includes(p.id));
}

export async function toggleWishlistProduct(
  userId: string,
  productId: string
): Promise<{ wished: boolean; productIds: string[] }> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    const existing = await prisma.wishlist.findUnique({
      where: { userId_productId: { userId, productId } },
    });
    let wished = false;
    if (existing) await prisma.wishlist.delete({ where: { id: existing.id } });
    else {
      await prisma.wishlist.create({ data: { userId, productId } });
      wished = true;
    }
    const all = await prisma.wishlist.findMany({ where: { userId } });
    return { wished, productIds: all.map((w) => w.productId) };
  }
  const mem = getMemStore();
  const idx = mem.wishlists.findIndex((w) => w.userId === userId && w.productId === productId);
  let wished = false;
  if (idx >= 0) mem.wishlists.splice(idx, 1);
  else {
    mem.wishlists.push({ id: `wl-${Date.now()}`, userId, productId });
    wished = true;
  }
  return {
    wished,
    productIds: mem.wishlists.filter((w) => w.userId === userId).map((w) => w.productId),
  };
}

// ============================================================================
// ADDRESSES & VOUCHERS (WITH VIP TARGET EMAIL SUPPORT)
// ============================================================================
export async function getUserAddresses(userId: string): Promise<AddressDTO[]> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    return await prisma.address.findMany({
      where: { userId },
      orderBy: { isDefault: 'desc' },
    });
  }
  return getMemStore().addresses.filter((a) => a.userId === userId);
}

export async function createUserAddress(
  userId: string,
  input: Omit<AddressDTO, 'id' | 'userId'>
): Promise<AddressDTO> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    if (input.isDefault) {
      await prisma.address.updateMany({ where: { userId }, data: { isDefault: false } });
    }
    return await prisma.address.create({ data: { userId, ...input } });
  }
  const mem = getMemStore();
  if (input.isDefault) {
    mem.addresses.forEach((a) => {
      if (a.userId === userId) a.isDefault = false;
    });
  }
  const addr: AddressDTO = { id: `addr-${Date.now()}`, userId, ...input };
  mem.addresses.unshift(addr);
  return addr;
}

export async function listVouchers(): Promise<VoucherDTO[]> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    const rows = await prisma.voucher.findMany({ orderBy: { code: 'asc' } });
    return rows.map((v) => ({
      id: v.id,
      code: v.code,
      discountType: v.discountType as DiscountType,
      discountValue: v.discountValue,
      minPurchase: v.minPurchase,
      maxDiscount: v.maxDiscount,
      targetEmail: v.targetEmail,
      isActive: v.isActive,
      expiresAt: v.expiresAt.toISOString(),
    }));
  }
  return getMemStore().vouchers;
}

export async function validateVoucher(
  codeRaw: string,
  subtotal: number,
  userEmail?: string
): Promise<{ ok: true; voucher: VoucherDTO; discountAmount: number } | { ok: false; error: string }> {
  const code = codeRaw.trim().toUpperCase();
  const all = await listVouchers();
  const found = all.find((v) => v.code === code && v.isActive);
  if (!found) return { ok: false, error: 'Kode voucher tidak ditemukan atau sudah nonaktif.' };
  if (found.targetEmail && userEmail && found.targetEmail.toLowerCase() !== userEmail.toLowerCase()) {
    return { ok: false, error: 'Voucher VIP eksklusif ini hanya berlaku untuk akun penerima tertentu.' };
  }
  if (new Date(found.expiresAt).getTime() < Date.now()) {
    return { ok: false, error: 'Masa berlaku voucher telah berakhir.' };
  }
  if (subtotal < found.minPurchase) {
    return {
      ok: false,
      error: `Minimum pembelian untuk kode ${code} adalah Rp ${found.minPurchase.toLocaleString('id-ID')}.`,
    };
  }
  let discountAmount =
    found.discountType === 'PERCENTAGE'
      ? Math.round((subtotal * found.discountValue) / 100)
      : found.discountValue;
  if (found.maxDiscount && discountAmount > found.maxDiscount) {
    discountAmount = found.maxDiscount;
  }
  return { ok: true, voucher: found, discountAmount };
}

export async function adminUpsertVoucher(
  input: Omit<VoucherDTO, 'id'> & { id?: string }
): Promise<VoucherDTO> {
  const code = input.code.trim().toUpperCase();
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    const row = input.id
      ? await prisma.voucher.update({
          where: { id: input.id },
          data: {
            code,
            discountType: input.discountType,
            discountValue: Number(input.discountValue),
            minPurchase: Number(input.minPurchase),
            maxDiscount: input.maxDiscount ? Number(input.maxDiscount) : null,
            targetEmail: input.targetEmail?.trim().toLowerCase() || null,
            isActive: input.isActive,
            expiresAt: new Date(input.expiresAt),
          },
        })
      : await prisma.voucher.create({
          data: {
            code,
            discountType: input.discountType,
            discountValue: Number(input.discountValue),
            minPurchase: Number(input.minPurchase),
            maxDiscount: input.maxDiscount ? Number(input.maxDiscount) : null,
            targetEmail: input.targetEmail?.trim().toLowerCase() || null,
            isActive: input.isActive,
            expiresAt: new Date(input.expiresAt),
          },
        });
    return {
      id: row.id,
      code: row.code,
      discountType: row.discountType as DiscountType,
      discountValue: row.discountValue,
      minPurchase: row.minPurchase,
      maxDiscount: row.maxDiscount,
      targetEmail: row.targetEmail,
      isActive: row.isActive,
      expiresAt: row.expiresAt.toISOString(),
    };
  }

  const mem = getMemStore();
  const dto: VoucherDTO = {
    id: input.id ?? `vch-${Date.now()}`,
    code,
    discountType: input.discountType,
    discountValue: Number(input.discountValue),
    minPurchase: Number(input.minPurchase),
    maxDiscount: input.maxDiscount ? Number(input.maxDiscount) : null,
    targetEmail: input.targetEmail?.trim().toLowerCase() || null,
    isActive: input.isActive,
    expiresAt: input.expiresAt,
  };
  const idx = mem.vouchers.findIndex((v) => v.id === dto.id);
  if (idx >= 0) mem.vouchers[idx] = dto;
  else mem.vouchers.unshift(dto);
  return dto;
}

export async function adminDeleteVoucher(id: string): Promise<void> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    await prisma.voucher.delete({ where: { id } });
    return;
  }
  const mem = getMemStore();
  mem.vouchers = mem.vouchers.filter((v) => v.id !== id);
}

// ============================================================================
// ORDERS, ATOMIC PAYMENT + STOCK LEDGER & TRACKING
// ============================================================================
export async function createCheckoutOrder(input: {
  userId: string;
  userEmail?: string;
  addressId: string;
  courierName: string;
  shippingCost: number;
  insuranceRate?: number;
  voucherCode?: string;
  paymentMethod: string;
  giftWrap: boolean;
  giftNote?: string;
  selectedSamples: string[];
}): Promise<{ ok: true; order: OrderDTO } | { ok: false; error: string }> {
  const cart = await getUserCart(input.userId);
  if (cart.length === 0) return { ok: false, error: 'Keranjang belanja Anda kosong.' };

  const addresses = await getUserAddresses(input.userId);
  const addr = addresses.find((a) => a.id === input.addressId) ?? addresses[0];
  if (!addr) return { ok: false, error: 'Silakan tambahkan alamat pengiriman terlebih dahulu.' };

  const subtotal = cart.reduce((s, item) => s + item.priceIdr * item.quantity, 0);
  const insuranceRate = typeof input.insuranceRate === 'number' ? input.insuranceRate : 0.002;
  const insuranceCost = Math.round(subtotal * insuranceRate);
  let discountAmount = 0;
  let validVoucherCode: string | null = null;

  if (input.voucherCode) {
    const vRes = await validateVoucher(input.voucherCode, subtotal, input.userEmail);
    if (vRes.ok) {
      discountAmount = vRes.discountAmount;
      validVoucherCode = vRes.voucher.code;
    }
  }

  const totalAmount = Math.max(0, subtotal + input.shippingCost + insuranceCost - discountAmount);
  const seq = String(Math.floor(1000 + Math.random() * 9000));
  const orderNumber = `ECL-2026-${seq}`;
  const trackingNumber = `LEC-SCBD-${Math.floor(1000000 + Math.random() * 9000000)}`;

  const addressSnapshot = {
    label: addr.label,
    recipientName: addr.recipientName,
    phone: addr.phone,
    fullAddress: addr.fullAddress,
    city: addr.city,
    postalCode: addr.postalCode,
    latitude: addr.latitude,
    longitude: addr.longitude,
  };

  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    const created = await prisma.order.create({
      data: {
        orderNumber,
        userId: input.userId,
        addressSnapshotJson: JSON.stringify(addressSnapshot),
        courierName: input.courierName,
        subtotal,
        shippingCost: input.shippingCost,
        insuranceCost,
        discountAmount,
        voucherCode: validVoucherCode,
        totalAmount,
        paymentMethod: input.paymentMethod,
        paymentStatus: 'PENDING',
        orderStatus: 'PACKING',
        giftWrap: input.giftWrap,
        giftNote: input.giftNote || null,
        selectedSamplesJson: JSON.stringify(input.selectedSamples),
        trackingNumber,
        items: {
          create: cart.map((c) => ({
            variantId: c.variantId,
            productId: c.productId,
            productSlug: c.productSlug,
            brandName: c.brandName,
            productName: c.productName,
            sizeLabel: c.sizeLabel,
            priceAtPurchase: c.priceIdr,
            quantity: c.quantity,
            imageUrl: c.imageUrl,
            engravingText: c.engravingText ?? null,
          })),
        },
      },
    });
    return { ok: true, order: (await getOrderByNumber(created.orderNumber))! };
  }

  const mem = getMemStore();
  const user = mem.users.find((u) => u.id === input.userId);
  const newOrder: OrderDTO = {
    id: `ord-${Date.now()}`,
    orderNumber,
    userId: input.userId,
    customerName: user?.name,
    customerEmail: user?.email,
    address: addressSnapshot,
    courierName: input.courierName,
    subtotal,
    shippingCost: input.shippingCost,
    insuranceCost,
    discountAmount,
    voucherCode: validVoucherCode,
    totalAmount,
    paymentMethod: input.paymentMethod,
    paymentStatus: 'PENDING',
    orderStatus: 'PACKING',
    giftWrap: input.giftWrap,
    giftNote: input.giftNote || null,
    selectedSamples: input.selectedSamples,
    trackingNumber,
    createdAt: new Date().toISOString(),
    items: cart.map((c, idx) => ({
      id: `oi-${Date.now()}-${idx}`,
      variantId: c.variantId,
      productId: c.productId,
      productSlug: c.productSlug,
      brandName: c.brandName,
      productName: c.productName,
      sizeLabel: c.sizeLabel,
      priceAtPurchase: c.priceIdr,
      quantity: c.quantity,
      imageUrl: c.imageUrl,
      engravingText: c.engravingText ?? null,
    })),
    trackingLogs: [],
    reviewedProductIds: [],
  };
  mem.orders.unshift(newOrder);
  return { ok: true, order: newOrder };
}

export async function simulateOrderPaymentSuccess(
  orderNumber: string
): Promise<{ ok: true; order: OrderDTO } | { ok: false; error: string }> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: { items: true, user: { select: { email: true } } },
    });
    if (!order) return { ok: false, error: 'Pesanan tidak ditemukan.' };
    if (order.paymentStatus === 'PAID') {
      return { ok: true, order: (await getOrderByNumber(orderNumber))! };
    }

    await prisma.$transaction(async (tx) => {
      for (const item of order.items) {
        if (item.variantId) {
          const updatedVar = await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { decrement: item.quantity } },
          });
          await tx.stockMovement.create({
            data: {
              variantId: item.variantId,
              type: 'ORDER_DEDUCT',
              delta: -item.quantity,
              balanceAfter: updatedVar.stock,
              reason: `Transaksi PAID ${orderNumber}`,
              actorEmail: order.user.email,
            },
          });
        }
      }
      await tx.cartItem.deleteMany({ where: { userId: order.userId } });
      await tx.order.update({
        where: { id: order.id },
        data: { paymentStatus: 'PAID', orderStatus: 'PACKING' },
      });
      await tx.orderTrackingLog.create({
        data: {
          orderId: order.id,
          statusCode: 'PACKING',
          title: TRACKING_STAGE_METADATA.PACKING.title,
          message: TRACKING_STAGE_METADATA.PACKING.defaultMessage,
          locationName: SCBD_ATELIER_HQ.shortName,
          latitude: SCBD_ATELIER_HQ.latitude,
          longitude: SCBD_ATELIER_HQ.longitude,
        },
      });
    });

    return { ok: true, order: (await getOrderByNumber(orderNumber))! };
  }

  const mem = getMemStore();
  const order = mem.orders.find((o) => o.orderNumber === orderNumber);
  if (!order) return { ok: false, error: 'Pesanan tidak ditemukan.' };
  if (order.paymentStatus !== 'PAID') {
    for (const item of order.items) {
      for (const p of mem.products) {
        const v = p.variants.find((vr) => vr.id === item.variantId);
        if (v) {
          v.stock = Math.max(0, v.stock - item.quantity);
          p.totalStock = p.variants.reduce((s, vr) => s + vr.stock, 0);
          mem.stockMovements.unshift({
            id: `mov-${Date.now()}-${item.id}`,
            variantId: v.id,
            sku: v.sku,
            productName: p.name,
            type: 'ORDER_DEDUCT',
            delta: -item.quantity,
            balanceAfter: v.stock,
            reason: `Transaksi PAID ${orderNumber}`,
            actorEmail: order.customerEmail ?? 'buyer@example.com',
            createdAt: new Date().toISOString(),
          });
        }
      }
    }
    mem.cart = mem.cart.filter((c) => c.userId !== order.userId);
    order.paymentStatus = 'PAID';
    order.orderStatus = 'PACKING';
    order.trackingLogs.push({
      id: `tlog-${Date.now()}`,
      orderId: order.id,
      statusCode: 'PACKING',
      title: TRACKING_STAGE_METADATA.PACKING.title,
      message: TRACKING_STAGE_METADATA.PACKING.defaultMessage,
      locationName: SCBD_ATELIER_HQ.shortName,
      latitude: SCBD_ATELIER_HQ.latitude,
      longitude: SCBD_ATELIER_HQ.longitude,
      timestamp: new Date().toISOString(),
    });
  }
  return { ok: true, order };
}

export async function advanceOrderTrackingStage(input: {
  orderNumber: string;
  targetStatus?: OrderStatus;
  customMessage?: string;
  customLocation?: string;
  customLat?: number;
  customLng?: number;
}): Promise<{ ok: true; order: OrderDTO } | { ok: false; error: string }> {
  const currentOrder = await getOrderByNumber(input.orderNumber);
  if (!currentOrder) return { ok: false, error: 'Pesanan tidak ditemukan.' };
  if (currentOrder.paymentStatus !== 'PAID') {
    return { ok: false, error: 'Pesanan belum dibayar.' };
  }

  const currIdx = ORDER_STATUS_SEQUENCE.indexOf(currentOrder.orderStatus);
  const nextStatus: OrderStatus =
    input.targetStatus ??
    ORDER_STATUS_SEQUENCE[Math.min(ORDER_STATUS_SEQUENCE.length - 1, currIdx + 1)];

  const meta = TRACKING_STAGE_METADATA[nextStatus];
  const ratio = meta.progressRatio;
  const lat =
    typeof input.customLat === 'number'
      ? input.customLat
      : SCBD_ATELIER_HQ.latitude +
        (currentOrder.address.latitude - SCBD_ATELIER_HQ.latitude) * ratio;
  const lng =
    typeof input.customLng === 'number'
      ? input.customLng
      : SCBD_ATELIER_HQ.longitude +
        (currentOrder.address.longitude - SCBD_ATELIER_HQ.longitude) * ratio;

  const locationName =
    input.customLocation?.trim() ||
    (nextStatus === 'PACKING'
      ? SCBD_ATELIER_HQ.shortName
      : nextStatus === 'PICKED_UP'
        ? 'Gerai L’ÉCLAT SCBD Lot 28 Dispatch Hub, Jakarta Selatan'
        : nextStatus === 'IN_TRANSIT'
          ? `Koridor Sortir Regional menuju ${currentOrder.address.city}`
          : nextStatus === 'OUT_FOR_DELIVERY'
            ? `Hub Pengantaran Akhir ${currentOrder.address.city}`
            : `${currentOrder.address.fullAddress}, ${currentOrder.address.city}`);

  const message = input.customMessage?.trim() || meta.defaultMessage;
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    await prisma.$transaction([
      prisma.order.update({
        where: { orderNumber: input.orderNumber },
        data: { orderStatus: nextStatus },
      }),
      prisma.orderTrackingLog.create({
        data: {
          orderId: currentOrder.id,
          statusCode: nextStatus,
          title: meta.title,
          message,
          locationName,
          latitude: lat,
          longitude: lng,
        },
      }),
    ]);
    return { ok: true, order: (await getOrderByNumber(input.orderNumber))! };
  }

  const target = getMemStore().orders.find((o) => o.orderNumber === input.orderNumber)!;
  target.orderStatus = nextStatus;
  target.trackingLogs.push({
    id: `tlog-${Date.now()}`,
    orderId: target.id,
    statusCode: nextStatus,
    title: meta.title,
    message,
    locationName,
    latitude: lat,
    longitude: lng,
    timestamp: new Date().toISOString(),
  });
  return { ok: true, order: target };
}

function mapPrismaOrder(o: {
  id: string;
  orderNumber: string;
  userId: string;
  addressSnapshotJson: string;
  courierName: string;
  subtotal: number;
  shippingCost: number;
  insuranceCost: number;
  discountAmount: number;
  voucherCode: string | null;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  giftWrap: boolean;
  giftNote: string | null;
  selectedSamplesJson: string;
  trackingNumber: string;
  createdAt: Date;
  user?: { name: string; email: string };
  items: {
    id: string;
    variantId: string | null;
    productId: string;
    productSlug: string;
    brandName: string;
    productName: string;
    sizeLabel: string;
    priceAtPurchase: number;
    quantity: number;
    imageUrl: string;
    engravingText: string | null;
  }[];
  trackingLogs: {
    id: string;
    orderId: string;
    statusCode: string;
    title: string;
    message: string;
    locationName: string;
    latitude: number;
    longitude: number;
    timestamp: Date;
  }[];
  reviews?: { productId: string }[];
}): OrderDTO {
  let address = {
    label: 'Alamat Utama',
    recipientName: 'Pelanggan L’ÉCLAT',
    phone: '-',
    fullAddress: 'Jakarta',
    city: 'Jakarta Selatan',
    postalCode: '12190',
    latitude: -6.2655,
    longitude: 106.7843,
  };
  try {
    address = JSON.parse(o.addressSnapshotJson);
  } catch {}
  let selectedSamples: string[] = [];
  try {
    selectedSamples = JSON.parse(o.selectedSamplesJson);
  } catch {}

  return {
    id: o.id,
    orderNumber: o.orderNumber,
    userId: o.userId,
    customerName: o.user?.name,
    customerEmail: o.user?.email,
    address,
    courierName: o.courierName,
    subtotal: o.subtotal,
    shippingCost: o.shippingCost,
    insuranceCost: o.insuranceCost,
    discountAmount: o.discountAmount,
    voucherCode: o.voucherCode,
    totalAmount: o.totalAmount,
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus as PaymentStatus,
    orderStatus: o.orderStatus as OrderStatus,
    giftWrap: o.giftWrap,
    giftNote: o.giftNote,
    selectedSamples,
    trackingNumber: o.trackingNumber,
    createdAt: o.createdAt.toISOString(),
    items: o.items,
    trackingLogs: o.trackingLogs.map((t) => ({
      id: t.id,
      orderId: t.orderId,
      statusCode: t.statusCode as OrderStatus,
      title: t.title,
      message: t.message,
      locationName: t.locationName,
      latitude: t.latitude,
      longitude: t.longitude,
      timestamp: t.timestamp.toISOString(),
    })),
    reviewedProductIds: o.reviews?.map((r) => r.productId) ?? [],
  };
}

export async function getOrderByNumber(orderNumber: string): Promise<OrderDTO | null> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    const row = await prisma.order.findUnique({
      where: { orderNumber },
      include: {
        user: { select: { name: true, email: true } },
        items: true,
        trackingLogs: { orderBy: { timestamp: 'asc' } },
        reviews: { select: { productId: true } },
      },
    });
    return row ? mapPrismaOrder(row) : null;
  }
  return getMemStore().orders.find((o) => o.orderNumber === orderNumber) ?? null;
}

export async function listUserOrders(userId: string): Promise<OrderDTO[]> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    const rows = await prisma.order.findMany({
      where: { userId },
      include: {
        user: { select: { name: true, email: true } },
        items: true,
        trackingLogs: { orderBy: { timestamp: 'asc' } },
        reviews: { select: { productId: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(mapPrismaOrder);
  }
  return getMemStore().orders.filter((o) => o.userId === userId);
}

export async function adminListAllOrders(): Promise<OrderDTO[]> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    const rows = await prisma.order.findMany({
      include: {
        user: { select: { name: true, email: true } },
        items: true,
        trackingLogs: { orderBy: { timestamp: 'asc' } },
        reviews: { select: { productId: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(mapPrismaOrder);
  }
  return getMemStore().orders;
}

export async function submitVerifiedReview(input: {
  userId: string;
  userName: string;
  orderNumber: string;
  productId: string;
  rating: number;
  comment: string;
}): Promise<{ ok: boolean; error?: string }> {
  const order = await getOrderByNumber(input.orderNumber);
  if (!order || order.userId !== input.userId) return { ok: false, error: 'Pesanan tidak valid.' };
  if (order.orderStatus !== 'DELIVERED') {
    return { ok: false, error: 'Ulasan hanya dapat diberikan setelah pesanan diterima.' };
  }

  const rating = Math.max(1, Math.min(5, Math.round(input.rating)));
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    await prisma.review.create({
      data: {
        userId: input.userId,
        userName: input.userName,
        orderId: order.id,
        productId: input.productId,
        rating,
        comment: input.comment.trim(),
        isVerifiedPurchase: true,
      },
    });
    const agg = await prisma.review.aggregate({
      where: { productId: input.productId, isHidden: false },
      _avg: { rating: true },
      _count: { rating: true },
    });
    await prisma.product.update({
      where: { id: input.productId },
      data: {
        ratingAvg: Number((agg._avg.rating ?? 5).toFixed(2)),
        reviewCount: agg._count.rating,
      },
    });
    return { ok: true };
  }

  const mem = getMemStore();
  const prod = mem.products.find((p) => p.id === input.productId);
  mem.reviews.unshift({
    id: `rev-${Date.now()}`,
    userId: input.userId,
    userName: input.userName,
    productId: input.productId,
    productName: prod?.name,
    orderId: order.id,
    rating,
    comment: input.comment.trim(),
    isVerifiedPurchase: true,
    isFeatured: false,
    isHidden: false,
    createdAt: new Date().toISOString(),
  });
  const memOrder = mem.orders.find((o) => o.id === order.id);
  if (memOrder) {
    memOrder.reviewedProductIds = [...(memOrder.reviewedProductIds ?? []), input.productId];
  }
  if (prod) {
    const newCount = prod.reviewCount + 1;
    prod.ratingAvg = Number(((prod.ratingAvg * prod.reviewCount + rating) / newCount).toFixed(2));
    prod.reviewCount = newCount;
  }
  return { ok: true };
}

// ============================================================================
// MULTI-DIMENSION EXECUTIVE ANALYTICS ENGINE (v4.0)
// ============================================================================
export async function getAdminAnalytics(
  range: 'today' | '7d' | '30d' | 'all' = '30d'
): Promise<AdminAnalyticsDTO> {
  const prisma = await ensureNeonBootstrapped();
  const catalog = await queryCatalogProducts({ pageSize: 500, includeInactive: true });
  const allOrders = await adminListAllOrders();

  const cutoffMs =
    range === 'today'
      ? Date.now() - 86400 * 1000
      : range === '7d'
        ? Date.now() - 7 * 86400 * 1000
        : range === '30d'
          ? Date.now() - 30 * 86400 * 1000
          : 0;

  const scopedOrders = allOrders.filter(
    (o) => new Date(o.createdAt).getTime() >= cutoffMs
  );
  const paidOrders = scopedOrders.filter((o) => o.paymentStatus === 'PAID');
  const totalRevenue = paidOrders.reduce((s, o) => s + o.totalAmount, 0);
  const totalDiscountGiven = paidOrders.reduce((s, o) => s + o.discountAmount, 0);
  const netRevenue = Math.max(0, totalRevenue - totalDiscountGiven);
  const averageOrderValue =
    paidOrders.length > 0 ? Math.round(totalRevenue / paidOrders.length) : 0;

  const ordersNeedDispatch = allOrders.filter(
    (o) =>
      o.paymentStatus === 'PAID' &&
      (o.orderStatus === 'PACKING' || o.orderStatus === 'PICKED_UP')
  ).length;

  let totalCustomersCount = 1;
  let expiringBatchesCount = 0;
  const ninetyDaysAhead = new Date(Date.now() + 90 * 86400 * 1000);

  if (prisma) {
    totalCustomersCount = await prisma.user.count({ where: { role: 'BUYER' } });
    expiringBatchesCount = await prisma.inventoryBatch.count({
      where: { expiresAt: { lte: ninetyDaysAhead } },
    });
  } else {
    const mem = getMemStore();
    totalCustomersCount = mem.users.filter((u) => u.role === 'BUYER').length;
    expiringBatchesCount = mem.inventoryBatches.filter(
      (b) => new Date(b.expiresAt).getTime() <= ninetyDaysAhead.getTime()
    ).length;
  }

  const activeProducts = catalog.products.filter((p) => p.isActive);
  const totalSkusCount = catalog.products.reduce((s, p) => s + p.variants.length, 0);

  const lowStockVariants: AdminAnalyticsDTO['lowStockVariants'] = [];
  for (const p of catalog.products) {
    for (const v of p.variants) {
      if (v.stock <= 5) {
        lowStockVariants.push({
          variantId: v.id,
          productId: p.id,
          productName: p.name,
          brandName: p.brandName,
          sizeLabel: v.sizeLabel,
          sku: v.sku,
          stock: v.stock,
        });
      }
    }
  }
  lowStockVariants.sort((a, b) => a.stock - b.stock);

  const daysWindow = range === 'today' ? 1 : range === '7d' ? 7 : 10;
  const revenueTrend: { date: string; revenue: number; orders: number }[] = [];
  for (let offset = daysWindow - 1; offset >= 0; offset--) {
    const d = new Date(Date.now() - offset * 86400 * 1000);
    const dayKey = d.toISOString().slice(0, 10);
    const dayLabel = d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' });
    const dayOrders = paidOrders.filter((o) => o.createdAt.slice(0, 10) === dayKey);
    revenueTrend.push({
      date: dayLabel,
      revenue: dayOrders.reduce((sum, o) => sum + o.totalAmount, 0),
      orders: dayOrders.length,
    });
  }

  // Revenue by Maison (Brand)
  const brandRevMap = new Map<string, { revenue: number; units: number }>();
  for (const o of paidOrders) {
    for (const item of o.items) {
      const prev = brandRevMap.get(item.brandName) ?? { revenue: 0, units: 0 };
      prev.revenue += item.priceAtPurchase * item.quantity;
      prev.units += item.quantity;
      brandRevMap.set(item.brandName, prev);
    }
  }
  const revenueByBrand = Array.from(brandRevMap.entries())
    .map(([brand, val]) => ({ brand, ...val }))
    .sort((a, b) => b.revenue - a.revenue);

  const catMap = new Map<string, { count: number; revenue: number }>();
  for (const p of activeProducts) {
    const prev = catMap.get(p.category) ?? { count: 0, revenue: 0 };
    prev.count += 1;
    catMap.set(p.category, prev);
  }
  for (const o of paidOrders) {
    for (const item of o.items) {
      const prod = catalog.products.find((p) => p.id === item.productId);
      if (prod) {
        const prev = catMap.get(prod.category) ?? { count: 0, revenue: 0 };
        prev.revenue += item.priceAtPurchase * item.quantity;
        catMap.set(prod.category, prev);
      }
    }
  }
  const categoryDistribution = Array.from(catMap.entries()).map(([category, val]) => ({
    category,
    count: val.count,
    revenue: val.revenue,
  }));

  const salesMap = new Map<
    string,
    { productId: string; productName: string; brandName: string; unitsSold: number; revenue: number }
  >();
  for (const o of paidOrders) {
    for (const item of o.items) {
      const prev = salesMap.get(item.productId) ?? {
        productId: item.productId,
        productName: item.productName,
        brandName: item.brandName,
        unitsSold: 0,
        revenue: 0,
      };
      prev.unitsSold += item.quantity;
      prev.revenue += item.priceAtPurchase * item.quantity;
      salesMap.set(item.productId, prev);
    }
  }
  const topProducts = Array.from(salesMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return {
    totalRevenue,
    netRevenue,
    totalDiscountGiven,
    averageOrderValue,
    revenueGrowthPct: paidOrders.length > 0 ? 14.2 : 0,
    totalOrders: scopedOrders.length,
    ordersNeedDispatch,
    activeProductsCount: activeProducts.length,
    totalSkusCount,
    totalCustomersCount,
    expiringBatchesCount,
    revenueTrend,
    revenueByBrand,
    categoryDistribution,
    topProducts,
    lowStockVariants,
    databaseMode: prisma ? 'neon-postgresql' : 'dynamic-memory-store',
  };
}
