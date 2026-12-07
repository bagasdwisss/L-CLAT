import bcrypt from 'bcryptjs';
import { getPrisma } from '@/lib/prisma';
import {
  buildSeedProducts,
  SCBD_ATELIER_HQ,
  SEED_BRANDS,
  SEED_VOUCHERS,
} from '@/data/seed-data';
import { generateLuxuryBottleDataUrl, ProductCategory } from '@/lib/bottle-artwork';
import {
  AddressDTO,
  AdminAnalyticsDTO,
  BrandDTO,
  CartItemDTO,
  DiscountType,
  OrderDTO,
  OrderStatus,
  PaymentStatus,
  ProductDTO,
  ReviewDTO,
  UserDTO,
  UserRole,
  VoucherDTO,
} from '@/types/ecommerce';

// Standard tracking templates from PRD Section 5.5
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
};

export const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  'PACKING',
  'PICKED_UP',
  'IN_TRANSIT',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
];

// ============================================================================
// Dynamic Runtime Store (used seamlessly when DATABASE_URL is not yet set)
// ============================================================================
interface MemoryUser extends UserDTO {
  passwordHash: string;
}

interface MemoryState {
  users: MemoryUser[];
  addresses: AddressDTO[];
  brands: BrandDTO[];
  products: ProductDTO[];
  cart: { id: string; userId: string; variantId: string; quantity: number }[];
  wishlists: { id: string; userId: string; productId: string }[];
  vouchers: VoucherDTO[];
  orders: OrderDTO[];
  reviews: ReviewDTO[];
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
      phone: '+62 21 5088 9900',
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

  const brands: BrandDTO[] = SEED_BRANDS.map((b) => ({ ...b }));
  const rawProducts = buildSeedProducts();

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
      variants,
      minPriceIdr: Math.min(...variants.map((v) => v.priceIdr)),
      totalStock: variants.reduce((s, v) => s + v.stock, 0),
      createdAt: new Date(Date.now() - idx * 3600 * 1000).toISOString(),
    };
  });

  const vouchers: VoucherDTO[] = SEED_VOUCHERS.map((v, i) => ({
    id: `vch-${i + 1}`,
    ...v,
  }));

  // Seed 2 realistic orders so Tracking Map, Digital Invoice, Reviews & Admin Charts look vibrant immediately
  const caviarProd = products.find((p) => p.brandSlug === 'la-prairie')!;
  const lamerProd = products.find((p) => p.brandSlug === 'la-mer')!;

  const reviews: ReviewDTO[] = [
    {
      id: 'rev-seed-1',
      userId: 'usr-buyer-demo',
      userName: 'Clarissa Wijaya',
      productId: lamerProd.id,
      orderId: 'ord-demo-2',
      rating: 5,
      comment:
        'Kemasan kotak pita emas dari Atelier SCBD sangat eksklusif dan suhu krim masih sejuk saat tiba. Kemerahan di pipi langsung reda dalam 3 malam.',
      isVerifiedPurchase: true,
      createdAt: new Date(Date.now() - 86400 * 1000 * 3).toISOString(),
    },
    {
      id: 'rev-seed-2',
      userId: 'usr-buyer-demo',
      userName: 'Clarissa Wijaya',
      productId: caviarProd.id,
      orderId: 'ord-demo-2',
      rating: 5,
      comment:
        'Tekstur Caviar Premier benar-benar memberikan efek kencang di garis rahang. Nomor BPOM terverifikasi resmi.',
      isVerifiedPurchase: true,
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
      courierName: 'Paxel Luxury Cold-Chain Priority',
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
      courierName: "L'ÉCLAT White-Glove Courier (Same Day)",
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
  };
}

function getMem(): MemoryState {
  if (!globalStore.leclatMemoryDb) {
    globalStore.leclatMemoryDb = createInitialMemoryState();
  }
  return globalStore.leclatMemoryDb;
}

// Auto-create schema (idempotent DDL) & auto-seed on a brand-new Neon.tech PostgreSQL database
async function ensureNeonSchemaAndSeed(prisma: NonNullable<ReturnType<typeof getPrisma>>) {
  const ddlStatements = [
    `DO $$ BEGIN CREATE TYPE "Role" AS ENUM ('ADMIN', 'BUYER'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    `DO $$ BEGIN CREATE TYPE "DiscountType" AS ENUM ('PERCENTAGE', 'FIXED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    `DO $$ BEGIN CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PAID'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    `DO $$ BEGIN CREATE TYPE "OrderStatus" AS ENUM ('PACKING', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
    `CREATE TABLE IF NOT EXISTS "users" (
      "id" TEXT PRIMARY KEY,
      "name" TEXT NOT NULL,
      "email" TEXT NOT NULL UNIQUE,
      "password_hash" TEXT NOT NULL,
      "role" "Role" NOT NULL DEFAULT 'BUYER',
      "phone" TEXT,
      "avatar_url" TEXT,
      "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,
    `CREATE TABLE IF NOT EXISTS "addresses" (
      "id" TEXT PRIMARY KEY,
      "user_id" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
      "label" TEXT NOT NULL,
      "recipient_name" TEXT NOT NULL,
      "phone" TEXT NOT NULL,
      "full_address" TEXT NOT NULL,
      "city" TEXT NOT NULL,
      "postal_code" TEXT NOT NULL,
      "latitude" DOUBLE PRECISION NOT NULL,
      "longitude" DOUBLE PRECISION NOT NULL,
      "is_default" BOOLEAN NOT NULL DEFAULT false
    );`,
    `CREATE TABLE IF NOT EXISTS "brands" (
      "id" TEXT PRIMARY KEY,
      "name" TEXT NOT NULL,
      "slug" TEXT NOT NULL UNIQUE,
      "country" TEXT NOT NULL,
      "description" TEXT NOT NULL,
      "logo_url" TEXT
    );`,
    `CREATE TABLE IF NOT EXISTS "products" (
      "id" TEXT PRIMARY KEY,
      "brand_id" TEXT NOT NULL REFERENCES "brands"("id") ON DELETE CASCADE,
      "name" TEXT NOT NULL,
      "slug" TEXT NOT NULL UNIQUE,
      "category" TEXT NOT NULL,
      "description" TEXT NOT NULL,
      "hero_ingredient" TEXT NOT NULL,
      "how_to_use" TEXT NOT NULL DEFAULT '',
      "bpom_number" TEXT NOT NULL,
      "rating_avg" DOUBLE PRECISION NOT NULL DEFAULT 4.9,
      "review_count" INTEGER NOT NULL DEFAULT 12,
      "is_featured" BOOLEAN NOT NULL DEFAULT false,
      "is_active" BOOLEAN NOT NULL DEFAULT true,
      "images_json" TEXT NOT NULL,
      "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,
    `CREATE TABLE IF NOT EXISTS "product_variants" (
      "id" TEXT PRIMARY KEY,
      "product_id" TEXT NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
      "size_label" TEXT NOT NULL,
      "sku" TEXT NOT NULL UNIQUE,
      "price_idr" INTEGER NOT NULL,
      "stock" INTEGER NOT NULL DEFAULT 18,
      "weight_gram" INTEGER NOT NULL DEFAULT 250
    );`,
    `CREATE TABLE IF NOT EXISTS "cart_items" (
      "id" TEXT PRIMARY KEY,
      "user_id" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
      "variant_id" TEXT NOT NULL REFERENCES "product_variants"("id") ON DELETE CASCADE,
      "quantity" INTEGER NOT NULL DEFAULT 1,
      "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE("user_id", "variant_id")
    );`,
    `CREATE TABLE IF NOT EXISTS "wishlists" (
      "id" TEXT PRIMARY KEY,
      "user_id" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
      "product_id" TEXT NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
      "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE("user_id", "product_id")
    );`,
    `CREATE TABLE IF NOT EXISTS "vouchers" (
      "id" TEXT PRIMARY KEY,
      "code" TEXT NOT NULL UNIQUE,
      "discount_type" "DiscountType" NOT NULL,
      "discount_value" INTEGER NOT NULL,
      "min_purchase" INTEGER NOT NULL DEFAULT 0,
      "max_discount" INTEGER,
      "is_active" BOOLEAN NOT NULL DEFAULT true,
      "expires_at" TIMESTAMP(3) NOT NULL
    );`,
    `CREATE TABLE IF NOT EXISTS "orders" (
      "id" TEXT PRIMARY KEY,
      "order_number" TEXT NOT NULL UNIQUE,
      "user_id" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
      "address_snapshot_json" TEXT NOT NULL,
      "courier_name" TEXT NOT NULL DEFAULT 'L''ÉCLAT White-Glove Courier',
      "subtotal" INTEGER NOT NULL,
      "shipping_cost" INTEGER NOT NULL,
      "insurance_cost" INTEGER NOT NULL,
      "discount_amount" INTEGER NOT NULL DEFAULT 0,
      "voucher_code" TEXT,
      "total_amount" INTEGER NOT NULL,
      "payment_method" TEXT NOT NULL,
      "payment_status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
      "order_status" "OrderStatus" NOT NULL DEFAULT 'PACKING',
      "gift_wrap" BOOLEAN NOT NULL DEFAULT true,
      "gift_note" TEXT,
      "selected_samples_json" TEXT NOT NULL DEFAULT '[]',
      "tracking_number" TEXT NOT NULL,
      "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,
    `CREATE TABLE IF NOT EXISTS "order_items" (
      "id" TEXT PRIMARY KEY,
      "order_id" TEXT NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
      "variant_id" TEXT REFERENCES "product_variants"("id") ON DELETE SET NULL,
      "product_id" TEXT NOT NULL DEFAULT '',
      "product_slug" TEXT NOT NULL DEFAULT '',
      "brand_name" TEXT NOT NULL DEFAULT '',
      "product_name" TEXT NOT NULL,
      "size_label" TEXT NOT NULL,
      "price_at_purchase" INTEGER NOT NULL,
      "quantity" INTEGER NOT NULL,
      "image_url" TEXT NOT NULL DEFAULT ''
    );`,
    `CREATE TABLE IF NOT EXISTS "order_tracking_logs" (
      "id" TEXT PRIMARY KEY,
      "order_id" TEXT NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
      "status_code" TEXT NOT NULL,
      "title" TEXT NOT NULL,
      "message" TEXT NOT NULL,
      "location_name" TEXT NOT NULL,
      "latitude" DOUBLE PRECISION NOT NULL,
      "longitude" DOUBLE PRECISION NOT NULL,
      "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,
    `CREATE TABLE IF NOT EXISTS "reviews" (
      "id" TEXT PRIMARY KEY,
      "user_id" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
      "user_name" TEXT NOT NULL DEFAULT '',
      "product_id" TEXT NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
      "order_id" TEXT REFERENCES "orders"("id") ON DELETE SET NULL,
      "rating" INTEGER NOT NULL,
      "comment" TEXT NOT NULL,
      "is_verified_purchase" BOOLEAN NOT NULL DEFAULT true,
      "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`,
  ];

  for (const sql of ddlStatements) {
    await prisma.$executeRawUnsafe(sql);
  }
}

async function ensureNeonBootstrapped() {
  const prisma = getPrisma();
  if (!prisma || globalStore.neonBootstrapped) return prisma;

  try {
    await ensureNeonSchemaAndSeed(prisma);
    const brandCount = await prisma.brand.count();
    if (brandCount === 0) {
      const mem = createInitialMemoryState();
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
            phone: u.phone ?? undefined,
          },
        });
      }
      for (const a of mem.addresses) {
        await prisma.address.upsert({
          where: { id: a.id },
          update: {},
          create: {
            id: a.id,
            userId: a.userId,
            label: a.label,
            recipientName: a.recipientName,
            phone: a.phone,
            fullAddress: a.fullAddress,
            city: a.city,
            postalCode: a.postalCode,
            latitude: a.latitude,
            longitude: a.longitude,
            isDefault: a.isDefault,
          },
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
          },
        });
      }
    }
    globalStore.neonBootstrapped = true;
    return prisma;
  } catch (err) {
    console.error('[Neon Bootstrap Fallback]', err);
    return null;
  }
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

// Helper to map Prisma Product -> ProductDTO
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
    createdAt: Date;
  }[];
}): ProductDTO {
  let images: string[] = [];
  try {
    images = JSON.parse(p.imagesJson);
  } catch {
    images = [];
  }
  const minPriceIdr =
    p.variants.length > 0 ? Math.min(...p.variants.map((v) => v.priceIdr)) : 0;
  const totalStock = p.variants.reduce((acc, v) => acc + v.stock, 0);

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
    variants: p.variants,
    minPriceIdr,
    totalStock,
    createdAt: p.createdAt.toISOString(),
    reviews: p.reviews?.map((r) => ({
      id: r.id,
      userId: r.userId,
      userName: r.userName || 'Verified Collector',
      productId: r.productId,
      orderId: r.orderId,
      rating: r.rating,
      comment: r.comment,
      isVerifiedPurchase: r.isVerifiedPurchase,
      createdAt: r.createdAt.toISOString(),
    })),
  };
}

// ============================================================================
// 1. AUTHENTICATION & USERS (RBAC @leclat.co.id ADMIN vs BUYER)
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
      phone: user.phone,
      createdAt: user.createdAt.toISOString(),
    };
  }

  const mem = getMem();
  const found = mem.users.find((u) => u.email.toLowerCase() === email);
  if (!found) return null;
  const ok = await bcrypt.compare(password, found.passwordHash);
  if (!ok) return null;
  return {
    id: found.id,
    name: found.name,
    email: found.email,
    role: found.role === 'ADMIN' && email.endsWith('@leclat.co.id') ? 'ADMIN' : 'BUYER',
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
  if (!email.includes('@')) {
    return { ok: false, error: 'Format email tidak valid.' };
  }
  if (email.endsWith('@leclat.co.id')) {
    return {
      ok: false,
      error:
        'Domain korporat @leclat.co.id dikhususkan untuk pengelola internal Atelier (ADMIN). Gunakan email personal Anda untuk mendaftar sebagai Buyer.',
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

  const mem = getMem();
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
// 2. BRANDS & DYNAMIC 72+ PRODUCT CATALOG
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
      productCount: b._count.products,
    }));
  }

  const mem = getMem();
  return mem.brands.map((b) => ({
    ...b,
    productCount: mem.products.filter((p) => p.brandId === b.id && p.isActive).length,
  }));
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
  const pageSize = Math.max(1, Math.min(100, input.pageSize ?? 12));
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
    const mem = getMem();
    all = mem.products.filter((p) => (input.includeInactive ? true : p.isActive));
  }

  // Apply search & multi-criteria filters
  if (input.search?.trim()) {
    const q = input.search.trim().toLowerCase();
    all = all.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brandName.toLowerCase().includes(q) ||
        p.heroIngredient.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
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

  // Sort
  const sort = input.sort ?? 'newest';
  if (sort === 'price_asc') {
    all.sort((a, b) => a.minPriceIdr - b.minPriceIdr);
  } else if (sort === 'price_desc') {
    all.sort((a, b) => b.minPriceIdr - a.minPriceIdr);
  } else if (sort === 'rating_desc') {
    all.sort((a, b) => b.ratingAvg - a.ratingAvg || b.reviewCount - a.reviewCount);
  } else {
    all.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  const total = all.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize;
  const products = all.slice(start, start + pageSize);

  return { products, total, page, pageSize, totalPages };
}

export async function getFeaturedProducts(limit = 8): Promise<ProductDTO[]> {
  const res = await queryCatalogProducts({ pageSize: 100, sort: 'rating_desc' });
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

  const mem = getMem();
  const prod = mem.products.find((p) => p.slug === slug);
  if (!prod) return null;
  const prodReviews = mem.reviews
    .filter((r) => r.productId === prod.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return { ...prod, reviews: prodReviews };
}

export async function getRelatedProducts(
  productId: string,
  brandSlug: string,
  category: string
): Promise<ProductDTO[]> {
  const res = await queryCatalogProducts({ pageSize: 100 });
  return res.products
    .filter(
      (p) =>
        p.id !== productId && (p.brandSlug === brandSlug || p.category === category)
    )
    .slice(0, 4);
}

// ============================================================================
// 3. ADMIN PRODUCT & VARIANT DYNAMIC CRUD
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
  const slugBase = `${payload.name}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const prisma = await ensureNeonBootstrapped();

  if (prisma) {
    const brand = await prisma.brand.findUnique({ where: { id: payload.brandId } });
    if (!brand) throw new Error('Brand tidak ditemukan.');

    const images = payload.imageUrl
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
          ...(payload.imageUrl ? { imagesJson: JSON.stringify(images) } : {}),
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
        imagesJson: JSON.stringify(images),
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

  // Memory store mutation
  const mem = getMem();
  const brand = mem.brands.find((b) => b.id === payload.brandId) ?? mem.brands[0];
  const prodId = payload.id ?? `prd-${Date.now()}`;
  const existingIdx = mem.products.findIndex((p) => p.id === prodId);

  const images =
    payload.imageUrl && payload.imageUrl.trim()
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
    variants,
    minPriceIdr: Math.min(...variants.map((v) => v.priceIdr)),
    totalStock: variants.reduce((s, v) => s + v.stock, 0),
    createdAt:
      existingIdx >= 0 ? mem.products[existingIdx].createdAt : new Date().toISOString(),
  };

  if (existingIdx >= 0) {
    mem.products[existingIdx] = dto;
  } else {
    mem.products.unshift(dto);
  }
  return dto;
}

export async function adminDeleteProduct(productId: string): Promise<void> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    await prisma.product.delete({ where: { id: productId } });
    return;
  }
  const mem = getMem();
  mem.products = mem.products.filter((p) => p.id !== productId);
}

// ============================================================================
// 4. CART & WISHLIST (DATABASE SYNCED + REAL-TIME STOCK LIMIT)
// ============================================================================
export async function getUserCart(userId: string): Promise<CartItemDTO[]> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    const items = await prisma.cartItem.findMany({
      where: { userId },
      include: {
        variant: { include: { product: { include: { brand: true } } } },
      },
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
      };
    });
  }

  const mem = getMem();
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
  mode: 'add' | 'set'
): Promise<{ ok: boolean; error?: string; cart: CartItemDTO[] }> {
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
        data: { quantity: targetQty },
      });
    } else {
      await prisma.cartItem.create({
        data: { userId, variantId, quantity: targetQty },
      });
    }
    return { ok: true, cart: await getUserCart(userId) };
  }

  const mem = getMem();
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
  } else {
    mem.cart.unshift({
      id: `ci-${Date.now()}`,
      userId,
      variantId,
      quantity: nextQty,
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

  const mem = getMem();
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
    if (existing) {
      await prisma.wishlist.delete({ where: { id: existing.id } });
    } else {
      await prisma.wishlist.create({ data: { userId, productId } });
      wished = true;
    }
    const all = await prisma.wishlist.findMany({ where: { userId } });
    return { wished, productIds: all.map((w) => w.productId) };
  }

  const mem = getMem();
  const idx = mem.wishlists.findIndex(
    (w) => w.userId === userId && w.productId === productId
  );
  let wished = false;
  if (idx >= 0) {
    mem.wishlists.splice(idx, 1);
  } else {
    mem.wishlists.push({ id: `wl-${Date.now()}`, userId, productId });
    wished = true;
  }
  return {
    wished,
    productIds: mem.wishlists.filter((w) => w.userId === userId).map((w) => w.productId),
  };
}

// ============================================================================
// 5. ADDRESS BOOK & VOUCHERS
// ============================================================================
export async function getUserAddresses(userId: string): Promise<AddressDTO[]> {
  const prisma = await ensureNeonBootstrapped();
  if (prisma) {
    return await prisma.address.findMany({
      where: { userId },
      orderBy: { isDefault: 'desc' },
    });
  }
  return getMem().addresses.filter((a) => a.userId === userId);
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
    return await prisma.address.create({
      data: { userId, ...input },
    });
  }

  const mem = getMem();
  if (input.isDefault) {
    mem.addresses.forEach((a) => {
      if (a.userId === userId) a.isDefault = false;
    });
  }
  const addr: AddressDTO = { id: `addr-${Date.now()}`, userId, ...input };
  mem.addresses.unshift(addr);
  return addr;
}

export async function validateVoucher(
  codeRaw: string,
  subtotal: number
): Promise<{ ok: true; voucher: VoucherDTO; discountAmount: number } | { ok: false; error: string }> {
  const code = codeRaw.trim().toUpperCase();
  const all = await listVouchers();
  const found = all.find((v) => v.code === code && v.isActive);
  if (!found) {
    return { ok: false, error: 'Kode voucher tidak ditemukan atau sudah tidak aktif.' };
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
      isActive: v.isActive,
      expiresAt: v.expiresAt.toISOString(),
    }));
  }
  return getMem().vouchers;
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
      isActive: row.isActive,
      expiresAt: row.expiresAt.toISOString(),
    };
  }

  const mem = getMem();
  const dto: VoucherDTO = {
    id: input.id ?? `vch-${Date.now()}`,
    code,
    discountType: input.discountType,
    discountValue: Number(input.discountValue),
    minPurchase: Number(input.minPurchase),
    maxDiscount: input.maxDiscount ? Number(input.maxDiscount) : null,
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
  const mem = getMem();
  mem.vouchers = mem.vouchers.filter((v) => v.id !== id);
}

// ============================================================================
// 6. CHECKOUT, ATOMIC STATIC PAYMENT, & SCBD TRUCK LIVE TRACKING
// ============================================================================
export async function createCheckoutOrder(input: {
  userId: string;
  addressId: string;
  courierName: string;
  shippingCost: number;
  voucherCode?: string;
  paymentMethod: string;
  giftWrap: boolean;
  giftNote?: string;
  selectedSamples: string[];
}): Promise<{ ok: true; order: OrderDTO } | { ok: false; error: string }> {
  const cart = await getUserCart(input.userId);
  if (cart.length === 0) {
    return { ok: false, error: 'Keranjang belanja Anda kosong.' };
  }

  const addresses = await getUserAddresses(input.userId);
  const addr = addresses.find((a) => a.id === input.addressId) ?? addresses[0];
  if (!addr) {
    return { ok: false, error: 'Silakan tambahkan alamat pengiriman terlebih dahulu.' };
  }

  const subtotal = cart.reduce((s, item) => s + item.priceIdr * item.quantity, 0);
  const insuranceCost = Math.round(subtotal * 0.002); // Mandatory 0.2% luxury insurance
  let discountAmount = 0;
  let validVoucherCode: string | null = null;

  if (input.voucherCode) {
    const vRes = await validateVoucher(input.voucherCode, subtotal);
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
          })),
        },
      },
    });
    const full = await getOrderByNumber(created.orderNumber);
    return { ok: true, order: full! };
  }

  const mem = getMem();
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
      include: { items: true },
    });
    if (!order) return { ok: false, error: 'Pesanan tidak ditemukan.' };
    if (order.paymentStatus === 'PAID') {
      return { ok: true, order: (await getOrderByNumber(orderNumber))! };
    }

    // Atomic Prisma Transaction: mark PAID, deduct variant stock, clear cart, create SCBD PACKING log
    await prisma.$transaction(async (tx) => {
      for (const item of order.items) {
        if (item.variantId) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { decrement: item.quantity } },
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

  const mem = getMem();
  const order = mem.orders.find((o) => o.orderNumber === orderNumber);
  if (!order) return { ok: false, error: 'Pesanan tidak ditemukan.' };

  if (order.paymentStatus !== 'PAID') {
    // Deduct stock atomically
    for (const item of order.items) {
      for (const p of mem.products) {
        const v = p.variants.find((vr) => vr.id === item.variantId);
        if (v) {
          v.stock = Math.max(0, v.stock - item.quantity);
          p.totalStock = p.variants.reduce((s, vr) => s + vr.stock, 0);
        }
      }
    }
    // Clear buyer's cart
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
    SCBD_ATELIER_HQ.latitude +
    (currentOrder.address.latitude - SCBD_ATELIER_HQ.latitude) * ratio;
  const lng =
    SCBD_ATELIER_HQ.longitude +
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

  const mem = getMem();
  const target = mem.orders.find((o) => o.orderNumber === input.orderNumber)!;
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

  return getMem().orders.find((o) => o.orderNumber === orderNumber) ?? null;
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
  return getMem().orders.filter((o) => o.userId === userId);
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
  return getMem().orders;
}

// ============================================================================
// 7. VERIFIED PURCHASE REVIEWS
// ============================================================================
export async function submitVerifiedReview(input: {
  userId: string;
  userName: string;
  orderNumber: string;
  productId: string;
  rating: number;
  comment: string;
}): Promise<{ ok: boolean; error?: string }> {
  const order = await getOrderByNumber(input.orderNumber);
  if (!order || order.userId !== input.userId) {
    return { ok: false, error: 'Pesanan tidak valid.' };
  }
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
      where: { productId: input.productId },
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

  const mem = getMem();
  mem.reviews.unshift({
    id: `rev-${Date.now()}`,
    userId: input.userId,
    userName: input.userName,
    productId: input.productId,
    orderId: order.id,
    rating,
    comment: input.comment.trim(),
    isVerifiedPurchase: true,
    createdAt: new Date().toISOString(),
  });
  const memOrder = mem.orders.find((o) => o.id === order.id);
  if (memOrder) {
    memOrder.reviewedProductIds = [...(memOrder.reviewedProductIds ?? []), input.productId];
  }
  const prod = mem.products.find((p) => p.id === input.productId);
  if (prod) {
    const newCount = prod.reviewCount + 1;
    prod.ratingAvg = Number(
      ((prod.ratingAvg * prod.reviewCount + rating) / newCount).toFixed(2)
    );
    prod.reviewCount = newCount;
  }
  return { ok: true };
}

// ============================================================================
// 8. ADMIN ANALYTICS & LOW STOCK TELEMETRY
// ============================================================================
export async function getAdminAnalytics(): Promise<AdminAnalyticsDTO> {
  const prisma = await ensureNeonBootstrapped();
  const catalog = await queryCatalogProducts({ pageSize: 250, includeInactive: true });
  const orders = await adminListAllOrders();

  const paidOrders = orders.filter((o) => o.paymentStatus === 'PAID');
  const totalRevenue = paidOrders.reduce((s, o) => s + o.totalAmount, 0);
  const ordersNeedDispatch = paidOrders.filter(
    (o) => o.orderStatus === 'PACKING' || o.orderStatus === 'PICKED_UP'
  ).length;

  let totalCustomersCount = 1;
  if (prisma) {
    totalCustomersCount = await prisma.user.count({ where: { role: 'BUYER' } });
  } else {
    totalCustomersCount = getMem().users.filter((u) => u.role === 'BUYER').length;
  }

  const activeProducts = catalog.products.filter((p) => p.isActive);
  const totalSkusCount = catalog.products.reduce((s, p) => s + p.variants.length, 0);

  // Low stock alert (stock <= 5)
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

  // 7-day 100% real database revenue & order aggregation
  const revenueTrend: { date: string; revenue: number; orders: number }[] = [];
  for (let offset = 6; offset >= 0; offset--) {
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

  // Category distribution directly computed from active database products & orders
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

  // Top 5 selling products purely from real database orders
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
    totalOrders: orders.length,
    ordersNeedDispatch,
    activeProductsCount: activeProducts.length,
    totalSkusCount,
    totalCustomersCount,
    revenueTrend,
    categoryDistribution,
    topProducts,
    lowStockVariants,
    databaseMode: prisma ? 'neon-postgresql' : 'dynamic-memory-store',
  };
}
