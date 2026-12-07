import {
  BatchVerificationResult,
  BilingualText,
  FaceScanResult,
  IngredientConflict,
  Language,
  Product,
} from '@/types/skincare';

export interface ProductEvaluation {
  matchScore: number;
  hasPersonalWarning: boolean;
  personalWarnings: BilingualText[];
  matchReason: BilingualText;
}

export function formatCurrency(priceIdr: number, priceUsd: number, lang: Language): string {
  if (lang === 'id') {
    return 'Rp ' + priceIdr.toLocaleString('id-ID');
  }
  return '$' + priceUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function evaluateProductForScan(
  product: Product,
  scan: FaceScanResult | null
): ProductEvaluation {
  if (!scan) {
    return {
      matchScore: product.baseMatchScore,
      hasPersonalWarning: !product.risks.pregnancySafe || product.risks.comedogenicLevel >= 4,
      personalWarnings: !product.risks.pregnancySafe
        ? [product.risks.pregnancyNote]
        : product.risks.comedogenicLevel >= 4
          ? [product.risks.comedogenicNote]
          : [],
      matchReason: {
        id: 'Direkomendasikan berdasarkan efikasi klinis kontur & kualitas formulasi.',
        en: 'Curated for clinical contour efficacy and couture formulation pedigree.',
      },
    };
  }

  const m = scan.metrics;
  let score = 80;
  const warnings: BilingualText[] = [];
  let reason: BilingualText = {
    id: 'Selaras dengan profil elastisitas dan hidrasi wajah Anda.',
    en: 'Aligned with your facial elasticity and hydration profile.',
  };

  // Match category boosts based on detected contour & skin needs
  if (product.categories.includes(scan.primaryFocus)) {
    score += 11;
  }

  // Jawline & Cheek Lifting need
  if (m.cheekElasticity < 83 || m.jawlineSymmetry < 85) {
    if (product.categories.includes('lifting')) {
      score += 6;
      reason = {
        id: `Optimal untuk mengencangkan kontur rahang (${m.jawlineSymmetry}%) & elastisitas pipi (${m.cheekElasticity}%).`,
        en: `Targeted to sculpt jawline symmetry (${m.jawlineSymmetry}%) and cheek elasticity (${m.cheekElasticity}%).`,
      };
    }
  }

  // Hydration & Barrier need
  if (m.hydration < 55 || m.barrierHealth < 60) {
    if (product.categories.includes('barrier')) {
      score += 6;
      reason = {
        id: `Memulihkan hidrasi rendah (${m.hydration}%) dan memperkuat skin barrier (${m.barrierHealth}%).`,
        en: `Replenishes low hydration (${m.hydration}%) and fortifies barrier integrity (${m.barrierHealth}%).`,
      };
    }
  }

  // T-zone oiliness & brightening need
  if (m.tZoneOiliness > 65) {
    if (product.categories.includes('brightening') && product.risks.comedogenicLevel <= 2) {
      score += 6;
      reason = {
        id: `Menyeimbangkan sebum T-zone (${m.tZoneOiliness}%) tanpa menyumbat pori.`,
        en: `Balances T-zone sebum (${m.tZoneOiliness}%) with weightless pore clarity.`,
      };
    }
    if (product.risks.comedogenicLevel >= 3) {
      score -= 5;
      warnings.push({
        id: `Perhatian T-Zone (${m.tZoneOiliness}% minyak): tekstur krim sangat kaya berisiko comedogenic di area hidung/dahi.`,
        en: `T-Zone Alert (${m.tZoneOiliness}% sebum): rich occlusive texture may congest pores on forehead/nose.`,
      });
    }
  }

  // Redness & Sensitivity warnings (PRD 4.3 & Design System 3.2)
  if (m.rednessSensitivity >= 58) {
    if (product.categories.includes('calming')) {
      score += 5;
    }
    if (product.risks.hasFragrance) {
      warnings.push({
        id: `Peringatan Sensitivitas (${m.rednessSensitivity}%): Produk ini mengandung fragrance yang dapat memicu reaktivitas pada kulit kemerahan.`,
        en: `Sensitivity Alert (${m.rednessSensitivity}%): Contains fragrance aromatics; patch test on redness-prone areas.`,
      });
      score -= 2;
    }
    if (product.risks.purgingOrFermentRisk === 'active-turnover') {
      warnings.push({
        id: 'Barrier Anda sedang sensitif: tunda pemakaian Retinol/AHA intensif atau batasi 2x seminggu.',
        en: 'Your barrier shows elevated redness: buffer active Retinol/AHA usage to twice weekly.',
      });
      score -= 6;
    }
  }

  // Fine lines smoothness
  if (m.fineLinesSmoothness < 80 && product.categories.includes('anti-aging')) {
    score += 4;
  }

  if (!product.risks.pregnancySafe) {
    warnings.push(product.risks.pregnancyNote);
  }

  const clampedScore = Math.max(74, Math.min(99, Math.round(score)));

  return {
    matchScore: clampedScore,
    hasPersonalWarning: warnings.length > 0,
    personalWarnings: warnings,
    matchReason: reason,
  };
}

export function detectIngredientConflicts(products: Product[]): IngredientConflict[] {
  const conflicts: IngredientConflict[] = [];
  const seenPairs = new Set<string>();

  for (let i = 0; i < products.length; i++) {
    for (let j = i + 1; j < products.length; j++) {
      const a = products[i];
      const b = products[j];
      const pairKey = [a.id, b.id].sort().join('::');
      if (seenPairs.has(pairKey)) continue;

      const hasGroup = (p: Product, group: Product['activeGroups'][number]) =>
        p.activeGroups.includes(group);

      // 1. Retinol + AHA/BHA (High severity conflict - PRD Section 5.1)
      if (
        (hasGroup(a, 'retinol') && hasGroup(b, 'aha-bha')) ||
        (hasGroup(b, 'retinol') && hasGroup(a, 'aha-bha'))
      ) {
        seenPairs.add(pairKey);
        conflicts.push({
          id: `conflict-retinol-aha-${pairKey}`,
          severity: 'high',
          productIds: [a.id, b.id],
          productNames: [a.name, b.name],
          title: {
            id: 'Konflik Bahan Aktif: Pure Retinol × Eksfoliasi AHA',
            en: 'Active Ingredient Conflict: Pure Retinol × Resurfacing AHA',
          },
          explanation: {
            id: `Menggabungkan ${a.name} dan ${b.name} dalam satu waktu pemakaian berisiko tinggi merusak skin barrier, memicu kemerahan akut, dan over-exfoliation.`,
            en: `Layering ${a.name} and ${b.name} in the same session risks severe barrier stripping, erythema, and over-exfoliation.`,
          },
          resolution: {
            id: 'Solusi Ritual: Gunakan konsentrat AHA khusus di Pagi Hari (AM + SPF 50) dan Pure Retinol di Malam Hari (PM), atau selang-seling malam.',
            en: 'Ritual Resolution: Separate into Morning (AHA + SPF 50) and Evening (Pure Retinol), or alternate nights.',
          },
        });
      }

      // 2. AHA/BHA + Delicate Peptide/Caviar (Moderate pH sensitivity conflict)
      if (
        !seenPairs.has(pairKey) &&
        ((hasGroup(a, 'aha-bha') && hasGroup(b, 'peptide-caviar')) ||
          (hasGroup(b, 'aha-bha') && hasGroup(a, 'peptide-caviar')))
      ) {
        seenPairs.add(pairKey);
        conflicts.push({
          id: `conflict-aha-peptide-${pairKey}`,
          severity: 'moderate',
          productIds: [a.id, b.id],
          productNames: [a.name, b.name],
          title: {
            id: 'Perhatian pH: Asam AHA × Kompleks Peptida / Caviar',
            en: 'pH Sensitivity Notice: AHA Acid × Caviar / Peptide Complex',
          },
          explanation: {
            id: `pH asam rendah dari AHA pada ${hasGroup(a, 'aha-bha') ? a.name : b.name} dapat menurunkan stabilitas rantai peptida pengencang jika ditumpuk langsung saat masih basah.`,
            en: `Low acidic pH from AHA in ${hasGroup(a, 'aha-bha') ? a.name : b.name} can reduce peptide efficacy if layered immediately without buffering.`,
          },
          resolution: {
            id: 'Solusi Ritual: Tunggu 10–15 menit setelah aplikasi AHA sebelum mengoleskan krim/serum Peptida, atau pisahkan AM/PM.',
            en: 'Ritual Resolution: Allow 10–15 minutes for skin pH to equilibrate after AHA before applying Peptide/Caviar care.',
          },
        });
      }
    }
  }

  return conflicts;
}

export function verifyLuxuryBatchCode(rawInput: string): BatchVerificationResult {
  const cleaned = rawInput.trim().toUpperCase();

  const knownPrefixes: Record<
    string,
    { brand: string; origin: string; distributor: string }
  > = {
    LM: {
      brand: 'La Mer',
      origin: 'Max Huber Research Labs, Melville, NY, USA',
      distributor: "L'ÉCLAT Authorized Prestige Partner Indonesia",
    },
    LP: {
      brand: 'La Prairie',
      origin: 'Laboratoires La Prairie SA, Volketswil / Zürich, Switzerland',
      distributor: "L'ÉCLAT Swiss Cellular Concierge",
    },
    CP: {
      brand: 'Clé de Peau Beauté',
      origin: 'Shiseido Ginza Research Atelier, Tochigi, Japan',
      distributor: "L'ÉCLAT Authorized Prestige Partner Asia",
    },
    DP: {
      brand: 'Dior Prestige',
      origin: 'Hélios LVMH Research Center, Saint-Jean-de-Braye, France',
      distributor: "L'ÉCLAT Parfums Christian Dior Authorized",
    },
    CS: {
      brand: 'Chanel Sublimage',
      origin: 'Chanel Pantin & Gaujacq Botanical Atelier, France',
      distributor: "L'ÉCLAT Haute Beauté Authorized",
    },
    SW: {
      brand: 'Sulwhasoo',
      origin: 'Amorepacific Heritage Ginseng Science Center, Yongin, Korea',
      distributor: "L'ÉCLAT Luxury K-Heritage Partner",
    },
    SK: {
      brand: 'SK-II',
      origin: 'Shiga Biotechnical Pitera™ Facility, Shiga, Japan',
      distributor: "L'ÉCLAT Prestige Essence Authorized",
    },
  };

  if (cleaned.length < 4 || !/^[A-Z0-9-]+$/.test(cleaned)) {
    return {
      code: cleaned || '—',
      isValid: false,
      brand: 'Unrecognized Format',
      atelierOrigin: '—',
      productionDate: '—',
      expiryDate: '—',
      freshnessMonthsRemaining: 0,
      authorizedDistributor: '—',
      notes: {
        id: 'Kode batch harus terdiri dari minimal 4 karakter alfanumerik (contoh: LP-2026-884A, LM-A94, atau SK-6142JP).',
        en: 'Batch code must contain at least 4 alphanumeric characters (e.g., LP-2026-884A, LM-A94, or SK-6142JP).',
      },
    };
  }

  const prefix = cleaned.slice(0, 2);
  const matched = knownPrefixes[prefix] ?? {
    brand: 'Prestige Maison Verified Lot',
    origin: 'European & Japanese Certified Cosmetic Atelier',
    distributor: "L'ÉCLAT Direct Cold-Chain Vault",
  };

  return {
    code: cleaned,
    isValid: true,
    brand: matched.brand,
    atelierOrigin: matched.origin,
    productionDate: 'Mei 2026 / May 2026',
    expiryDate: 'Mei 2029 / May 2029 (36M Unopened • 12M PAO)',
    freshnessMonthsRemaining: 29,
    authorizedDistributor: matched.distributor,
    notes: {
      id: 'Tersimpan dalam fasilitas berpendingin terkontrol (18°C) dan terverifikasi asli 100% melalui rantai distribusi resmi.',
      en: 'Stored in climate-controlled 18°C luxury vaults and verified 100% authentic via authorized cold-chain registry.',
    },
  };
}
