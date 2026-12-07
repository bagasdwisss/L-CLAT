import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import {
  buildSeedProducts,
  SCBD_ATELIER_HQ,
  SEED_BRANDS,
  SEED_VOUCHERS,
} from '../src/data/seed-data';
import { generateLuxuryBottleDataUrl } from '../src/lib/bottle-artwork';

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding L'ÉCLAT Atelier Neon.tech Database...");

  // 1. Seed Users (ADMIN @leclat.co.id & Demo BUYER)
  const adminHash = await bcrypt.hash('AdminLeclat2026!', 10);
  const buyerHash = await bcrypt.hash('BuyerLeclat2026!', 10);

  await prisma.user.upsert({
    where: { email: 'director@leclat.co.id' },
    update: { passwordHash: adminHash, role: 'ADMIN' },
    create: {
      name: 'Aurelia Tanuwijaya (Atelier Director)',
      email: 'director@leclat.co.id',
      passwordHash: adminHash,
      role: 'ADMIN',
      phone: '+62 21 5088 9900',
    },
  });

  const buyer = await prisma.user.upsert({
    where: { email: 'buyer@example.com' },
    update: { passwordHash: buyerHash, role: 'BUYER' },
    create: {
      name: 'Clarissa Wijaya',
      email: 'buyer@example.com',
      passwordHash: buyerHash,
      role: 'BUYER',
      phone: '+62 812 9876 5432',
    },
  });

  // 2. Seed Buyer Addresses
  const existingAddr = await prisma.address.count({ where: { userId: buyer.id } });
  if (existingAddr === 0) {
    await prisma.address.createMany({
      data: [
        {
          userId: buyer.id,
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
          userId: buyer.id,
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
      ],
    });
  }

  // 3. Seed 11 Luxury Brands
  const brandMap = new Map<string, string>();
  for (const b of SEED_BRANDS) {
    const created = await prisma.brand.upsert({
      where: { slug: b.slug },
      update: { name: b.name, country: b.country, description: b.description },
      create: {
        name: b.name,
        slug: b.slug,
        country: b.country,
        description: b.description,
      },
    });
    brandMap.set(b.slug, created.id);
  }

  // 4. Seed 72 Luxury Products & 148+ SKU Variants
  const seedProducts = buildSeedProducts();
  let totalSkus = 0;

  for (const p of seedProducts) {
    const brandId = brandMap.get(p.brandSlug)!;
    const brandObj = SEED_BRANDS.find((b) => b.slug === p.brandSlug)!;
    const images = [
      generateLuxuryBottleDataUrl(brandObj.slug, brandObj.name, p.name, p.category, 'front'),
      generateLuxuryBottleDataUrl(brandObj.slug, brandObj.name, p.name, p.category, 'detail'),
    ];

    const prod = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        category: p.category,
        description: p.description,
        heroIngredient: p.heroIngredient,
        howToUse: p.howToUse,
        bpomNumber: p.bpomNumber,
        isFeatured: p.isFeatured,
      },
      create: {
        brandId,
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
        imagesJson: JSON.stringify(images),
      },
    });

    for (const v of p.variants) {
      totalSkus++;
      await prisma.productVariant.upsert({
        where: { sku: v.sku },
        update: {
          sizeLabel: v.sizeLabel,
          priceIdr: v.priceIdr,
          weightGram: v.weightGram,
        },
        create: {
          productId: prod.id,
          sizeLabel: v.sizeLabel,
          sku: v.sku,
          priceIdr: v.priceIdr,
          stock: v.stock,
          weightGram: v.weightGram,
        },
      });
    }
  }

  // 5. Seed Promo Vouchers
  for (const vch of SEED_VOUCHERS) {
    await prisma.voucher.upsert({
      where: { code: vch.code },
      update: {
        discountType: vch.discountType,
        discountValue: vch.discountValue,
        minPurchase: vch.minPurchase,
        maxDiscount: vch.maxDiscount,
        isActive: vch.isActive,
      },
      create: {
        code: vch.code,
        discountType: vch.discountType,
        discountValue: vch.discountValue,
        minPurchase: vch.minPurchase,
        maxDiscount: vch.maxDiscount,
        isActive: vch.isActive,
        expiresAt: new Date(vch.expiresAt),
      },
    });
  }

  // 6. Seed Demo Order with SCBD Live Tracking Logs if none exist
  const orderCount = await prisma.order.count();
  if (orderCount === 0) {
    const firstVariant = await prisma.productVariant.findFirst({
      where: { sku: 'LP-009-V2' },
      include: { product: { include: { brand: true } } },
    });

    if (firstVariant) {
      const subtotal = firstVariant.priceIdr;
      const shippingCost = 65000;
      const insuranceCost = Math.round(subtotal * 0.002);
      const totalAmount = subtotal + shippingCost + insuranceCost;

      const demoAddress = {
        label: 'Villa Bandung',
        recipientName: 'Clarissa Wijaya',
        phone: '+62 812 9876 5432',
        fullAddress: 'Jl. Ir. H. Juanda (Dago Pakar) No. 118',
        city: 'Bandung (Dago / Ciumbuleuit)',
        postalCode: '40135',
        latitude: -6.8852,
        longitude: 107.6137,
      };

      const images = JSON.parse(firstVariant.product.imagesJson) as string[];

      await prisma.order.create({
        data: {
          orderNumber: 'ECL-2026-0001',
          userId: buyer.id,
          addressSnapshotJson: JSON.stringify(demoAddress),
          courierName: 'Paxel Luxury Cold-Chain Priority',
          subtotal,
          shippingCost,
          insuranceCost,
          discountAmount: 0,
          totalAmount,
          paymentMethod: 'BCA Virtual Account',
          paymentStatus: 'PAID',
          orderStatus: 'IN_TRANSIT',
          giftWrap: true,
          giftNote: 'With love and radiance — Clarissa.',
          selectedSamplesJson: JSON.stringify([
            'La Mer — The Concentrate Deluxe Vial (3 ml)',
            'Dior Prestige — La Micro-Huile de Rose Sachet (5 ml)',
          ]),
          trackingNumber: 'LEC-SCBD-8829104',
          items: {
            create: [
              {
                variantId: firstVariant.id,
                productId: firstVariant.product.id,
                productSlug: firstVariant.product.slug,
                brandName: firstVariant.product.brand.name,
                productName: firstVariant.product.name,
                sizeLabel: firstVariant.sizeLabel,
                priceAtPurchase: firstVariant.priceIdr,
                quantity: 1,
                imageUrl: images[0] ?? '',
              },
            ],
          },
          trackingLogs: {
            create: [
              {
                statusCode: 'PACKING',
                title: 'Pengemasan Eksklusif Atelier SCBD',
                message:
                  "Pesanan Anda sedang dikemas dengan kotak hadiah eksklusif di L'ÉCLAT Atelier, District 8 SCBD, Jakarta Selatan.",
                locationName: SCBD_ATELIER_HQ.shortName,
                latitude: SCBD_ATELIER_HQ.latitude,
                longitude: SCBD_ATELIER_HQ.longitude,
                timestamp: new Date(Date.now() - 1000 * 60 * 180),
              },
              {
                statusCode: 'PICKED_UP',
                title: 'Diambil Kurir Prioritas',
                message:
                  "Paket telah diambil oleh pihak ekspedisi (L'ÉCLAT Priority Courier) dari gerai SCBD.",
                locationName: 'SCBD Lot 28 Dispatch Concierge, Jakarta Selatan',
                latitude: -6.235,
                longitude: 106.82,
                timestamp: new Date(Date.now() - 1000 * 60 * 120),
              },
              {
                statusCode: 'IN_TRANSIT',
                title: 'Dalam Perjalanan Menuju Kota Tujuan',
                message:
                  'Paket telah keluar dari pusat sortir Jakarta Selatan dan sedang dalam perjalanan menuju hub kota tujuan.',
                locationName: 'Koridor Tol Jakarta–Cikampek KM 57 Cold-Chain Transit',
                latitude: -6.485,
                longitude: 107.285,
                timestamp: new Date(Date.now() - 1000 * 60 * 45),
              },
            ],
          },
        },
      });
    }
  }

  console.log(
    `✔ Seeding complete: ${SEED_BRANDS.length} Brands, ${seedProducts.length} Products, ${totalSkus} Variants!`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
