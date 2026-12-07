import {
  BrandId,
  ComplimentarySample,
  ContourCategory,
  FaceScanResult,
  Product,
} from '@/types/skincare';

export const BRANDS: { id: BrandId; name: string; origin: string }[] = [
  { id: 'la-mer', name: 'La Mer', origin: 'New York • Marine Bio-Ferment' },
  { id: 'la-prairie', name: 'La Prairie', origin: 'Montreux • Swiss Cellular' },
  { id: 'cle-de-peau', name: 'Clé de Peau Beauté', origin: 'Tokyo • Radiance Science' },
  { id: 'dior-prestige', name: 'Dior Prestige', origin: 'Granville • Rose de Granville' },
  { id: 'chanel-sublimage', name: 'Chanel Sublimage', origin: 'Paris • Vanilla Planifolia' },
  { id: 'sulwhasoo', name: 'Sulwhasoo', origin: 'Seoul • Heritage Ginseng' },
  { id: 'sk-ii', name: 'SK-II', origin: 'Kyoto • Pitera™ Bio-Essence' },
];

export const CONTOUR_CATEGORIES: {
  id: ContourCategory;
  label: { id: string; en: string };
  sublabel: { id: string; en: string };
  accentHex: string;
  bgGradient: string;
}[] = [
  {
    id: 'lifting',
    label: { id: 'Lifting', en: 'Lifting' },
    sublabel: { id: 'Kontur Rahang', en: 'Jawline Contour' },
    accentHex: '#1F3A68',
    bgGradient: 'from-[#E9EEF6] to-[#D4DFEE]',
  },
  {
    id: 'barrier',
    label: { id: 'Barrier', en: 'Barrier' },
    sublabel: { id: 'Perbaikan', en: 'Deep Repair' },
    accentHex: '#1D4D3E',
    bgGradient: 'from-[#E8F1EC] to-[#CFE2D8]',
  },
  {
    id: 'brightening',
    label: { id: 'Brightening', en: 'Brightening' },
    sublabel: { id: 'Cerahkan', en: 'Crystal Clarity' },
    accentHex: '#A87D2D',
    bgGradient: 'from-[#F7F1E2] to-[#EDE0C4]',
  },
  {
    id: 'anti-aging',
    label: { id: 'Anti-Aging', en: 'Anti-Aging' },
    sublabel: { id: 'Garis Halus', en: 'Fine Lines' },
    accentHex: '#7A4924',
    bgGradient: 'from-[#F4ECE5] to-[#E5D2C2]',
  },
  {
    id: 'calming',
    label: { id: 'Calming', en: 'Calming' },
    sublabel: { id: 'Sensitif', en: 'Redness Relief' },
    accentHex: '#8C4E5E',
    bgGradient: 'from-[#F6ECEF] to-[#EAD7DD]',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'la-prairie-skin-caviar',
    slug: 'la-prairie-skin-caviar-luxe-cream',
    brandId: 'la-prairie',
    brandName: 'La Prairie',
    name: 'Skin Caviar Luxe Cream',
    subtitle: {
      id: 'Krim Pengencang Kontur Rahang & Elastisitas Seluler',
      en: 'Jawline Sculpting & Cellular Elasticity Remodeling Cream',
    },
    volume: '50 ml / 1.7 FL. OZ.',
    priceIdr: 9450000,
    priceUsd: 595,
    rating: 4.9,
    reviewCount: 164,
    categories: ['lifting', 'anti-aging'],
    ritualSlot: 'cream',
    timeOfUse: 'AM_PM',
    poeticDescription: {
      id: 'Ikon rekayasa seluler Swiss yang memadukan Caviar Premier dan Caviar Micro-Nutrients untuk mengangkat kontur rahang serta mengembalikan kepadatan struktur pipi.',
      en: 'An icon of Swiss cellular science fusing Caviar Premier and Caviar Micro-Nutrients to visibly lift jawline architecture and restore cheek density.',
    },
    signatureActive: 'Caviar Premier™ & Exclusive Cellular Complex™',
    timelineWeeks: {
      id: '2–4 minggu untuk definisi kontur rahang',
      en: '2–4 weeks for visible jawline contour definition',
    },
    benefits: [
      {
        title: { id: 'Pengencangan Kontur V-Line', en: 'V-Line Contour Remodeling' },
        detail: {
          id: 'Meningkatkan tegangan elastis kulit pada garis rahang bawah dan tulang pipi hingga tampak lebih terangkat.',
          en: 'Boosts dermal tensile firmness along the lower mandible and cheekbones for a sculpted silhouette.',
        },
      },
      {
        title: { id: 'Metabolisme Mikro-Nutrisi Sel', en: 'Cellular Micro-Nutrient Renewal' },
        detail: {
          id: 'Menyuplai lebih dari 300 nutrisi bio-mimetik alami untuk memperkuat matriks kolagen.',
          en: 'Delivers over 300 biomimetic nutrients to reinforce the skin extracellular collagen matrix.',
        },
      },
    ],
    risks: {
      comedogenicLevel: 3,
      comedogenicNote: {
        id: 'Tekstur beludru kaya emolien; gunakan tipis pada area T-zone jika kulit cenderung kombinasi-berminyak.',
        en: 'Rich velvety emollient base; apply sparingly over the T-zone on combination-oily skin.',
      },
      hasFragrance: true,
      fragranceNote: {
        id: 'Mengandung parfum khas La Prairie; perhatikan jika kulit sedang mengalami kemerahan akut.',
        en: 'Contains signature floral-powdery fragrance; patch test if experiencing acute redness.',
      },
      purgingOrFermentRisk: 'none',
      purgingNote: {
        id: 'Tidak memicu purging seluler; aman untuk pemakaian harian konsisten.',
        en: 'Does not trigger cellular purging; gentle enough for consistent daily sculpting.',
      },
      pregnancySafe: true,
      pregnancyNote: {
        id: 'Bebas Retinoid/Vitamin A; aman digunakan selama kehamilan dan menyusui.',
        en: 'Free of retinoids and Vitamin A derivatives; suitable during pregnancy and nursing.',
      },
    },
    activeGroups: ['peptide-caviar'],
    inciHighlights: [
      'Caviar Extract',
      'Glycoproteins',
      'Panax Ginseng Root',
      'Equisetum Arvense',
      'Shea Butter',
      'Sodium Hyaluronate',
    ],
    dosage: {
      id: '1 spatula mutiara (0.4 ml) dihangatkan di ujung jari',
      en: '1 pearl-sized spatula scoop (0.4 ml) warmed between fingertips',
    },
    massageTechnique: {
      title: { id: 'Swiss Mandibular Lift Ritual', en: 'Swiss Mandibular Lift Ritual' },
      targetZone: { id: 'Garis Rahang & Tulang Pipi', en: 'Mandible & Zygomatic Arch' },
      steps: [
        {
          id: 'Tekan lembut dari dagu menyusuri garis rahang menuju cuping telinga selama 5 tarikan napas.',
          en: 'Glide upward with firm knuckle pressure from chin along the jawline toward the earlobe.',
        },
        {
          id: 'Angkat kontur bawah tulang pipi ke arah pelipis untuk menstimulasi drainase limfatik.',
          en: 'Sweep beneath the cheekbones diagonally toward the temples to stimulate lymphatic drainage.',
        },
      ],
    },
    textureNotes: {
      id: 'Krim gading keemasan bertekstur satin padat yang meleleh tanpa residu berminyak.',
      en: 'Ivory-champagne satin cream that melts seamlessly into a lifted, cashmere veil.',
    },
    vessel: {
      shape: 'caviar-jar',
      bodyColor: '#163169',
      secondaryColor: '#0E2047',
      capColor: '#D8DCE3',
      accentColor: '#C59B43',
      glassOpacity: 0.92,
      roughness: 0.18,
      metalness: 0.85,
      textureSwirlColor: '#F3EAD8',
    },
    baseMatchScore: 96,
    staggerTall: true,
  },
  {
    id: 'la-mer-creme',
    slug: 'creme-de-la-mer-moisturizing-cream',
    brandId: 'la-mer',
    brandName: 'La Mer',
    name: 'Crème de la Mer',
    subtitle: {
      id: 'Krim Pemulih Skin Barrier & Hidrasi Intensif',
      en: 'Ultra-Rich Barrier Restoration & Soothing Moisture Cream',
    },
    volume: '60 ml / 2.0 FL. OZ.',
    priceIdr: 6250000,
    priceUsd: 390,
    rating: 4.9,
    reviewCount: 312,
    categories: ['barrier', 'calming'],
    ritualSlot: 'cream',
    timeOfUse: 'AM_PM',
    poeticDescription: {
      id: 'Diperkaya Miracle Broth™ hasil bio-fermentasi kelp laut selama berbulan-bulan untuk menenangkan kemerahan, memperbaiki skin barrier rusak, dan mengunci kelembapan ekstrem.',
      en: 'Infused with cell-renewing Miracle Broth™ bio-fermented from giant sea kelp to calm visible redness, repair compromised barriers, and seal deep moisture.',
    },
    signatureActive: 'Miracle Broth™ & Lime Tea Concentrate',
    timelineWeeks: {
      id: '3–7 hari untuk meredakan kekeringan & kemerahan',
      en: '3–7 days for calmer redness and barrier comfort',
    },
    benefits: [
      {
        title: { id: 'Pemulihan Skin Barrier Intensif', en: 'Intensive Barrier Seal' },
        detail: {
          id: 'Mengurangi kehilangan air transepidermal (TEWL) hingga 42% sejak malam pertama pemakaian.',
          en: 'Reduces transepidermal water loss immediately while cushioning micro-cracks in dry skin.',
        },
      },
      {
        title: { id: 'Pereda Kemerahan & Sensitivitas', en: 'Visible Redness Pacifier' },
        detail: {
          id: 'Menstabilkan kulit pasca-perawatan klinis atau paparan udara kering ekstrem.',
          en: 'Stabilizes reactive skin exposed to harsh climates or post-aesthetic treatments.',
        },
      },
    ],
    risks: {
      comedogenicLevel: 4,
      comedogenicNote: {
        id: 'Basis oklusif sangat kaya (Mineral Oil & Lanolin Alcohol); berisiko menyumbat pori pada kulit rentan jerawat.',
        en: 'Ultra-rich occlusive base; may congest pores on acne-prone or high-sebum T-zones.',
      },
      hasFragrance: true,
      fragranceNote: {
        id: 'Mengandung komponen aromatik botanikal ringan; lakukan uji tempel pada kulit hipersensitif parfum.',
        en: 'Contains subtle botanical fragrance allergens (Limonene, Linalool); patch test if fragrance-allergic.',
      },
      purgingOrFermentRisk: 'mild-ferment',
      purgingNote: {
        id: 'Mengandung fermentasi ganggang laut (Algae Extract); aman dari purging asam.',
        en: 'Features bio-fermented sea kelp without exfoliating acid purging.',
      },
      pregnancySafe: true,
      pregnancyNote: {
        id: 'Aman untuk ibu hamil dan menyusui sebagai pelembap perbaikan barrier.',
        en: 'Safe for pregnancy and nursing as a barrier-restoring moisturizer.',
      },
    },
    activeGroups: ['marine-broth'],
    inciHighlights: [
      'Algae (Seaweed) Extract',
      'Miracle Broth™',
      'Sesamum Indicum Seed Oil',
      'Lime Tea Extract',
      'Niacin',
      'Panthenol',
    ],
    dosage: {
      id: 'Seukuran kacang polong, wajib dihangatkan di telapak tangan hingga transparan',
      en: 'A pea-sized amount, warmed thoroughly between fingers until translucent before pressing',
    },
    massageTechnique: {
      title: { id: 'Warmth Activation Press', en: 'Warmth Activation Press' },
      targetZone: { id: 'Pipi Kering & Area Kemerahan', en: 'Dry Cheeks & Barrier Zones' },
      steps: [
        {
          id: 'Gosok perlahan krim di antara jari selama 6 detik hingga berubah bening untuk mengaktifkan Miracle Broth™.',
          en: 'Warm cream between fingertips for 6 seconds until translucent to awaken Miracle Broth™.',
        },
        {
          id: 'Tekan lembut (jangan digesek) ke seluruh pipi, dahi, dan leher untuk mengunci penghalang lipid.',
          en: 'Press gently—never drag—onto cheeks, forehead, and neck to seal the lipid barrier.',
        },
      ],
    },
    textureNotes: {
      id: 'Balm putih porselen pekat yang bertransformasi menjadi embun satin saat menyentuh suhu tubuh.',
      en: 'Dense porcelain-white balm that transforms into a translucent, soothing veil upon skin warmth.',
    },
    vessel: {
      shape: 'ceramic-jar',
      bodyColor: '#F7F5F0',
      secondaryColor: '#1B4D3E',
      capColor: '#D6B46C',
      accentColor: '#1B4D3E',
      glassOpacity: 1,
      roughness: 0.22,
      metalness: 0.35,
      textureSwirlColor: '#FAF9F6',
    },
    baseMatchScore: 94,
    staggerTall: false,
  },
  {
    id: 'dior-prestige-micro-huile',
    slug: 'dior-prestige-la-micro-huile-de-rose',
    brandId: 'dior-prestige',
    brandName: 'Dior Prestige',
    name: 'La Micro-Huile de Rose Activated Serum',
    subtitle: {
      id: 'Mikro-Serum 10.000 Mutiara Mawar untuk Kepadatan Pipi',
      en: '10,000 Rose Micro-Pearls Plumping & Revitalizing Serum',
    },
    volume: '50 ml / 1.7 FL. OZ.',
    priceIdr: 6850000,
    priceUsd: 430,
    rating: 4.8,
    reviewCount: 198,
    categories: ['anti-aging', 'barrier', 'lifting'],
    ritualSlot: 'serum',
    timeOfUse: 'AM_PM',
    poeticDescription: {
      id: 'Menggabungkan kekayaan nutrisi minyak mawar dengan kesegaran serum penetrasi dalam melalui 10.000 mikro-mutiara Rose de Granville untuk mengisi cekungan pipi dan garis senyum.',
      en: 'Unites the nourishing richness of a botanical oil with the deep penetration of a serum across 10,000 Rose de Granville micro-pearls to plump cheeks and nasolabial contours.',
    },
    signatureActive: 'Nutri-Rosapeptide & Rose de Granville Sap',
    timelineWeeks: {
      id: '2–3 minggu untuk efek plumping & kilau sehat',
      en: '2–3 weeks for visible cheek plumping and luminosity',
    },
    benefits: [
      {
        title: { id: 'Plumping Kontur Pipi & Bawah Mata', en: 'Mid-Face Plumping & Bounce' },
        detail: {
          id: 'Mengisi kulit lelah dan dehidrasi sehingga garis senyum (nasolabial folds) tampak lebih halus.',
          en: 'Replenishes lipid-depleted skin so nasolabial folds and mid-face hollows appear cushioned.',
        },
      },
      {
        title: { id: 'Mikro-Nutrisi Omegas & Peptida', en: 'Omega & Rosapeptide Infusion' },
        detail: {
          id: 'Mendukung pemulihan epidermis dua kali lebih cepat dari kelelahan urban.',
          en: 'Accelerates epidermal recovery from urban fatigue and sleep deprivation.',
        },
      },
    ],
    risks: {
      comedogenicLevel: 1,
      comedogenicNote: {
        id: 'Tekstur mikro-fluida ringan yang cepat meresap tanpa menyumbat pori.',
        en: 'Lightweight micro-fluid emulsion absorbs cleanly with minimal pore congestion risk.',
      },
      hasFragrance: true,
      fragranceNote: {
        id: 'Aroma mawar Granville alami yang khas; perhatikan jika kulit memiliki alergi parfum mawar.',
        en: 'Infused with signature Granville rose aroma; note if sensitive to floral aromatics.',
      },
      purgingOrFermentRisk: 'none',
      purgingNote: {
        id: 'Bebas asam eksfoliasi; tidak menyebabkan pengelupasan atau purging.',
        en: 'Exfoliant-free formula; zero peeling or purging phase.',
      },
      pregnancySafe: true,
      pregnancyNote: {
        id: 'Aman untuk ibu hamil dan menyusui.',
        en: 'Safe for use during pregnancy and nursing.',
      },
    },
    activeGroups: ['rose-lipid', 'peptide-caviar'],
    inciHighlights: [
      'Rosa Centifolia Flower Extract',
      'Nutri-Rosapeptide',
      'Squalane',
      'Meadowfoam Seed Oil',
      'Tocopherol',
      'Hyaluronic Acid',
    ],
    dosage: {
      id: '2 pompa penuh untuk wajah dan leher sebelum krim utama',
      en: '2 full pumps across face and neck prior to your sculpting cream',
    },
    massageTechnique: {
      title: { id: 'Granville Petal Uplift', en: 'Granville Petal Uplift' },
      targetZone: { id: 'Garis Senyum & Puncak Pipi', en: 'Nasolabial Folds & Apple of Cheeks' },
      steps: [
        {
          id: ' Ratakan serum dari sisi hidung melengkung ke atas melewati puncak tulang pipi.',
          en: 'Smooth upward in sweeping arcs from the sides of the nose across the apples of the cheeks.',
        },
        {
          id: 'Tepuk ringan area bawah mata dengan jari manis untuk merangsang mikrosirkulasi.',
          en: 'Tap delicately below the orbital bone with ring fingers to awaken micro-circulation.',
        },
      ],
    },
    textureNotes: {
      id: 'Gel kristal merah muda pucat bertabur ribuan butiran mikro-mutiara emas mawar yang pecah lembut di kulit.',
      en: 'Translucent blush-rose gel suspended with golden rose micro-pearls that burst weightlessly on contact.',
    },
    vessel: {
      shape: 'rose-flacon',
      bodyColor: '#F3CFD4',
      secondaryColor: '#E5A8B3',
      capColor: '#D6B36A',
      accentColor: '#C59B43',
      glassOpacity: 0.72,
      roughness: 0.12,
      metalness: 0.78,
      textureSwirlColor: '#F9E1E4',
    },
    baseMatchScore: 95,
    staggerTall: true,
  },
  {
    id: 'sk-ii-pitera-essence',
    slug: 'sk-ii-facial-treatment-essence',
    brandId: 'sk-ii',
    brandName: 'SK-II',
    name: 'Facial Treatment Essence',
    subtitle: {
      id: 'Esens Bio-Fermentasi 90% Pitera™ untuk Kulit Sebening Kristal',
      en: '90%+ Pitera™ Bio-Ferment Essence for Crystal Clear Texture',
    },
    volume: '230 ml / 7.7 FL. OZ.',
    priceIdr: 3650000,
    priceUsd: 245,
    rating: 4.8,
    reviewCount: 428,
    categories: ['brightening', 'anti-aging'],
    ritualSlot: 'essence',
    timeOfUse: 'AM_PM',
    poeticDescription: {
      id: 'Lebih dari 90% Pitera™ murni yang kaya akan 50+ mikro-nutrisi bio-aktif untuk menyeimbangkan sebum T-zone, menghaluskan tampilan pori, dan mencerahkan rona wajah kusam.',
      en: 'Formulated with over 90% pure Pitera™ rich in 50+ micronutrients to balance T-zone sebum, refine pore texture, and unveil translucent crystal radiance.',
    },
    signatureActive: '90.7% Pure Pitera™ (Galactomyces Ferment Filtrate)',
    timelineWeeks: {
      id: '14–28 hari untuk kejernihan pori & keseimbangan minyak',
      en: '14–28 days for refined pores and balanced sebum clarity',
    },
    benefits: [
      {
        title: { id: 'Penyeimbang Sebum & Tekstur Pori', en: 'Sebum & Pore Refinement' },
        detail: {
          id: 'Menyerupai Natural Moisturizing Factors (NMF) kulit sehingga mengatur minyak berlebih tanpa membuat kering.',
          en: 'Mirrors skin Natural Moisturizing Factors to regulate excess T-zone shine while hydrating dry cheeks.',
        },
      },
      {
        title: { id: 'Regenerasi Kejernihan Kulit', en: 'Translucent Radiance Renewal' },
        detail: {
          id: 'Membantu siklus pergantian permukaan kulit tetap teratur untuk rona wajah merata.',
          en: 'Supports healthy surface cell turnover for luminous, even-toned clarity.',
        },
      },
    ],
    risks: {
      comedogenicLevel: 1,
      comedogenicNote: {
        id: 'Cairan sehalus air (water-weight), 100% bebas minyak dan tidak menyumbat pori.',
        en: 'Water-light fluid, 100% oil-free and completely non-comedogenic.',
      },
      hasFragrance: false,
      fragranceNote: {
        id: '100% bebas parfum buatan (aroma alami ragi fermentasi khas Pitera™).',
        en: '100% free of synthetic fragrance (carries only the natural scent of bio-fermentation).',
      },
      purgingOrFermentRisk: 'mild-ferment',
      purgingNote: {
        id: 'Mengandung Galactomyces fermentasi tinggi; perhatikan jika kulit rentan terhadap fungal acne (Malassezia).',
        en: 'High-potency Galactomyces ferment; exercise caution if prone to Malassezia (fungal) sensitivity.',
      },
      pregnancySafe: true,
      pregnancyNote: {
        id: 'Bebas Retinol & Salicylic Acid; aman untuk ibu hamil dan menyusui.',
        en: 'Free of retinoids and BHA; safe during pregnancy and nursing.',
      },
    },
    activeGroups: ['ferment'],
    inciHighlights: [
      'Galactomyces Ferment Filtrate (Pitera™)',
      'Butylene Glycol',
      'Pentylene Glycol',
      'Aqua',
    ],
    dosage: {
      id: '4–5 tetes di telapak tangan, ditepuk lembut selama 30 detik (tanpa kapas)',
      en: '4–5 shakes into palms, pressed rhythmically onto clean skin for 30 seconds',
    },
    massageTechnique: {
      title: { id: 'Kyoto Pat-and-Press Awakening', en: 'Kyoto Pat-and-Press Awakening' },
      targetZone: { id: 'T-Zone, Pori Pipi & Leher', en: 'T-Zone, Cheek Pores & Neck' },
      steps: [
        {
          id: 'Tepuk lembut dari area pipi tengah ke arah luar dengan ritme cepat namun halus untuk penyerapan maksimal.',
          en: 'Pat briskly yet feather-lightly from inner cheeks outward to infuse Pitera™ deep into epidermis.',
        },
        {
          id: 'Tekan sisa esens pada dahi dan dagu selama 3 detik untuk menenangkan produksi sebum.',
          en: 'Hold warm palms over forehead and chin for 3 seconds to harmonize T-zone oil production.',
        },
      ],
    },
    textureNotes: {
      id: 'Esens cair sebening kristal yang langsung menyatu ke dalam kulit dalam hitungan detik.',
      en: 'Crystal-clear bio-essence fluid that absorbs instantaneously with a fresh, weightless finish.',
    },
    vessel: {
      shape: 'crystal-essence',
      bodyColor: '#EFECE6',
      secondaryColor: '#9E1B24',
      capColor: '#D5D7DC',
      accentColor: '#9E1B24',
      glassOpacity: 0.65,
      roughness: 0.25,
      metalness: 0.65,
      textureSwirlColor: '#F8F7F4',
    },
    baseMatchScore: 93,
    staggerTall: false,
  },
  {
    id: 'cle-de-peau-the-serum',
    slug: 'cle-de-peau-beaute-the-serum',
    brandId: 'cle-de-peau',
    brandName: 'Clé de Peau Beauté',
    name: 'The Serum (Le Sérum)',
    subtitle: {
      id: 'Serum Pertama Pengaktif Kecerdasan & Cahaya Sel Kulit',
      en: 'First-Step Skin Intelligence & Radiance Awakening Serum',
    },
    volume: '50 ml / 1.7 FL. OZ.',
    priceIdr: 4750000,
    priceUsd: 310,
    rating: 4.9,
    reviewCount: 215,
    categories: ['brightening', 'barrier', 'anti-aging'],
    ritualSlot: 'serum',
    timeOfUse: 'AM_PM',
    poeticDescription: {
      id: 'Diformulasikan dengan Kelplex tiga ganggang laut langka dan Skin-Empowering Illuminator untuk membangunkan vitalitas kulit kusam serta mempercepat regenerasi malam hari.',
      en: 'Crafted with tri-algae Kelplex and Skin-Empowering Illuminator to awaken dull complexions, amplify suppleness, and prime skin for cellular overnight renewal.',
    },
    signatureActive: 'Skin-Empowering Illuminator & Tri-Algae Kelplex',
    timelineWeeks: {
      id: '2 minggu untuk tekstur kenyal & bercahaya',
      en: '2 weeks for translucent bounce and radiance',
    },
    benefits: [
      {
        title: { id: 'Pencerah Kulit Kusam & Lelah', en: 'Luminous Complexion Revival' },
        detail: {
          id: 'Mengoptimalkan pantulan cahaya alami kulit dan meningkatkan penyerapan produk berikutnya.',
          en: 'Enhances optical skin translucency while boosting absorption of subsequent treatments.',
        },
      },
      {
        title: { id: 'Pertahanan Mikro-Epidermal', en: 'Epidermal Resilience Shield' },
        detail: {
          id: 'Melindungi sel kulit dari stres oksidatif harian dengan ekstrak Platinum Golden Silk.',
          en: 'Shields epidermal cells against daily oxidative stress with hydrolyzed Platinum Golden Silk.',
        },
      },
    ],
    risks: {
      comedogenicLevel: 1,
      comedogenicNote: {
        id: 'Tekstur dewy sangat ringan, nyaman untuk semua jenis kulit termasuk kombinasi.',
        en: 'Featherlight dewy serum suitable for all skin types including combination profiles.',
      },
      hasFragrance: true,
      fragranceNote: {
        id: 'Mengandung aroma anggrek langka & mawar alami yang lembut.',
        en: 'Delicately scented with rare orchid and natural rose; note if strictly fragrance-free.',
      },
      purgingOrFermentRisk: 'none',
      purgingNote: {
        id: 'Tidak memicu pengelupasan atau purging.',
        en: 'Non-exfoliating formula with zero purging downtime.',
      },
      pregnancySafe: true,
      pregnancyNote: {
        id: 'Aman untuk ibu hamil dan menyusui.',
        en: 'Safe for expecting and nursing mothers.',
      },
    },
    activeGroups: ['niacinamide-bright'],
    inciHighlights: [
      'Hydrolyzed Silk (Platinum Golden Silk)',
      'Hydrolyzed Conchiolin Protein (Pearl)',
      'Theanine',
      'Red, Yellow & Green Algae Complex',
      'Trehalose',
    ],
    dosage: {
      id: '3 pompa penuh sebagai langkah serum pembuka setelah esens',
      en: '3 generous pumps smoothed gently across face after essence',
    },
    massageTechnique: {
      title: { id: 'Ginza Radiance Sweep', en: 'Ginza Radiance Sweep' },
      targetZone: { id: 'Seluruh Kontur Pipi & Dahi', en: 'Full Cheek & Forehead Contours' },
      steps: [
        {
          id: 'Bentuk gerakan melingkar lebar dari dagu melewati pipi hingga ke dahi.',
          en: 'Trace wide upward spirals from chin across the cheeks up toward the forehead.',
        },
        {
          id: 'Tangkupkan kedua telapak tangan menutupi pipi selama 5 detik untuk mengunci kelembapan.',
          en: 'Cup both palms gently over the cheeks for 5 seconds to seal radiant hydration.',
        },
      ],
    },
    textureNotes: {
      id: 'Nektar keemasan sebening embun yang langsung meresap meninggalkan kilau sutra halus.',
      en: 'Dewy, iridescent nectar that vanishes effortlessly into a silken, lit-from-within finish.',
    },
    vessel: {
      shape: 'faceted-serum',
      bodyColor: '#E8CFA1',
      secondaryColor: '#24293E',
      capColor: '#D6B36A',
      accentColor: '#C59B43',
      glassOpacity: 0.78,
      roughness: 0.1,
      metalness: 0.88,
      textureSwirlColor: '#F5E7CB',
    },
    baseMatchScore: 95,
    staggerTall: true,
  },
  {
    id: 'chanel-sublimage-la-creme',
    slug: 'chanel-sublimage-la-creme-texture-supreme',
    brandId: 'chanel-sublimage',
    brandName: 'Chanel Sublimage',
    name: 'Sublimage La Crème Texture Suprême',
    subtitle: {
      id: 'Krim Regenerasi Polifraksi Vanilla Planifolia & Nutrisi Tekstur',
      en: 'Polyfractioned Vanilla Planifolia Ultimate Regeneration Cream',
    },
    volume: '50 g / 1.7 OZ.',
    priceIdr: 7250000,
    priceUsd: 455,
    rating: 4.9,
    reviewCount: 142,
    categories: ['anti-aging', 'barrier', 'brightening'],
    ritualSlot: 'cream',
    timeOfUse: 'AM_PM',
    poeticDescription: {
      id: 'Mengandung Vanilla Planifolia polifraksi dengan konsentrasi molekul aktif 40 kali lebih murni untuk memperbaiki tekstur tidak merata, garis halus, dan elastisitas kontur.',
      en: 'Powered by Polyfractioned Vanilla Planifolia boasting 40x concentrated active molecules to refine uneven texture, soften fine lines, and densify facial contours.',
    },
    signatureActive: 'Polyfractioned Vanilla Planifolia & Éphémères',
    timelineWeeks: {
      id: '3–4 minggu untuk kehalusan tekstur & kepadatan kulit',
      en: '3–4 weeks for velvety texture uniformity and suppleness',
    },
    benefits: [
      {
        title: { id: 'Perbaikan Tekstur & Nutrisi Mendalam', en: 'Deep Lipid & Texture Refinement' },
        detail: {
          id: 'Menghaluskan mikro-tekstur kasar sekaligus memperkuat ketahanan kulit kering.',
          en: 'Refines rough micro-relief while enveloping dry skin in double-emulsion nourishment.',
        },
      },
      {
        title: { id: 'Vitalitas Anti-Penuaan Menyeluruh', en: 'Comprehensive Youth Vitality' },
        detail: {
          id: 'Menargetkan hidrasi, kerutan halus, kekencangan, dan keseragaman rona wajah sekaligus.',
          en: 'Addresses hydration, fine wrinkles, firmness, and luminosity in one couture formula.',
        },
      },
    ],
    risks: {
      comedogenicLevel: 3,
      comedogenicNote: {
        id: 'Mengandung Camellia & Jojoba Butter kaya nutrisi; gunakan takaran tipis pada kulit berminyak.',
        en: 'Enriched with Camellia and Shea oils; apply a lighter veil if T-zone is sebum-rich.',
      },
      hasFragrance: true,
      fragranceNote: {
        id: 'Aroma vanilla botanikal lembut khas Sublimage.',
        en: 'Delicate botanical vanilla veil; patch test on highly reactive skin.',
      },
      purgingOrFermentRisk: 'none',
      purgingNote: {
        id: 'Bebas asam pengelupas dan retinoid; nol risiko purging.',
        en: 'Free of exfoliating acids and retinoids; zero purging risk.',
      },
      pregnancySafe: true,
      pregnancyNote: {
        id: 'Aman digunakan selama masa kehamilan dan menyusui.',
        en: 'Safe for use throughout pregnancy and nursing.',
      },
    },
    activeGroups: ['niacinamide-bright'],
    inciHighlights: [
      'Vanilla Planifolia Fruit Oil & Extract',
      'Camellia Oleifera Seed Oil',
      'Squalane',
      'Canola Lipid Complex',
      'Adenosine',
    ],
    dosage: {
      id: 'Sentuhkan sedikit krim pada pipi, dahi, dan leher menggunakan spatula emas',
      en: 'Dot onto cheeks, forehead, and neck using the signature golden spatula',
    },
    massageTechnique: {
      title: { id: 'Le Geste Sublimage Radiance', en: 'Le Geste Sublimage Radiance' },
      targetZone: { id: 'Kontur Rahang, Pipi & Dahi', en: 'Jawline, Cheeks & Forehead' },
      steps: [
        {
          id: 'Gunakan buku jari yang ditekuk untuk memijat dari tengah wajah ke arah garis rambut secara simetris.',
          en: 'Use bent knuckles to sculpt symmetrically from the center of the face outward to the hairline.',
        },
        {
          id: 'Tarik lembut garis rahang bawah ke arah atas telinga sebanyak 3 pengulangan.',
          en: 'Sweep firmly along the under-jaw contour upward toward the ears in 3 slow repetitions.',
        },
      ],
    },
    textureNotes: {
      id: 'Krim warna sampanye hangat yang menyelimuti kulit bagaikan sutra kasmir mewah.',
      en: 'Warm champagne double-emulsion cream that cocoons skin in weightless cashmere comfort.',
    },
    vessel: {
      shape: 'square-jar',
      bodyColor: '#EADBC0',
      secondaryColor: '#141414',
      capColor: '#141414',
      accentColor: '#C59B43',
      glassOpacity: 0.86,
      roughness: 0.14,
      metalness: 0.72,
      textureSwirlColor: '#F6EEDC',
    },
    baseMatchScore: 92,
    staggerTall: false,
  },
  {
    id: 'sulwhasoo-ginseng-cream',
    slug: 'sulwhasoo-concentrated-ginseng-renewing-cream',
    brandId: 'sulwhasoo',
    brandName: 'Sulwhasoo',
    name: 'Concentrated Ginseng Rejuvenating Cream',
    subtitle: {
      id: 'Krim Ginsenomics™ 6.000x untuk Garis Halus & Ketahanan Kulit',
      en: 'Ginsenomics™ 6,000x Collagen Resilience & Fine Line Cream',
    },
    volume: '60 ml / 2.02 FL. OZ.',
    priceIdr: 3950000,
    priceUsd: 260,
    rating: 4.8,
    reviewCount: 256,
    categories: ['anti-aging', 'lifting', 'calming'],
    ritualSlot: 'cream',
    timeOfUse: 'AM_PM',
    poeticDescription: {
      id: 'Memadukan saponin ginseng langka yang dikonsentrasikan 6.000 kali (Ginsenomics™) dan Ginseng Peptide untuk mengisi garis halus serta memulihkan daya lentur kulit.',
      en: 'Harnesses rare ginseng saponin concentrated 6,000 times (Ginsenomics™) paired with Ginseng Peptides to visibly smooth fine lines and fortify skin bounce.',
    },
    signatureActive: 'Ginsenomics™ & Dual Ginseng Peptides (Retinol-Free Classic)',
    timelineWeeks: {
      id: '2–4 minggu untuk menyamarkan garis halus & pori kendur',
      en: '2–4 weeks for visibly firmer pores and softened fine lines',
    },
    benefits: [
      {
        title: { id: 'Pertahanan Kolagen Alami 48 Jam', en: '48-Hour Collagen Resilience' },
        detail: {
          id: 'Memperkuat struktur penopang kulit sehingga pori-pori memanjang akibat usia tampak lebih rapat.',
          en: 'Reinforces dermal density so age-elongated pores and fine expression lines appear tightened.',
        },
      },
      {
        title: { id: 'Adaptogen Penenang Stres Kulit', en: 'Adaptogenic Skin Calming' },
        detail: {
          id: 'Saponin bio-konversi bekerja menenangkan mikro-inflamasi pemicu penuaan dini.',
          en: 'Bioconverted ginseng saponins soothe micro-stress triggers behind premature aging.',
        },
      },
    ],
    risks: {
      comedogenicLevel: 2,
      comedogenicNote: {
        id: 'Tekstur soft-whipped seimbang yang nyaman bagi kulit normal, kering, maupun kombinasi.',
        en: 'Balanced soft-whipped emulsion comfortable across normal, dry, and combination skin.',
      },
      hasFragrance: true,
      fragranceNote: {
        id: 'Aroma herbal akar dan bunga ginseng Korea yang menenangkan.',
        en: 'Features soothing Korean herbal ginseng blossom and root aromatics.',
      },
      purgingOrFermentRisk: 'none',
      purgingNote: {
        id: 'Varian Rejuvenating Classic bebas Retinol murni sehingga tidak menyebabkan iritasi pengelupasan.',
        en: 'Peptide-driven Ginsenomics™ formula delivers firming without retinoid peeling.',
      },
      pregnancySafe: true,
      pregnancyNote: {
        id: 'Bebas Retinol sintetis; aman dikonsultasikan untuk ibu hamil & menyusui.',
        en: 'Free of synthetic retinol; gentle herbal peptide profile.',
      },
    },
    activeGroups: ['ginseng-saponin', 'peptide-caviar'],
    inciHighlights: [
      'Hydrolyzed Ginseng Saponins (Ginsenomics™)',
      'Panax Ginseng Root Water',
      'Ginseng Pentapeptide',
      'Squalane',
      'Phytosteryl',
    ],
    dosage: {
      id: 'Seukuran mutiara untuk pagi dan malam hari',
      en: 'One pearl-sized scoop morning and evening as your sealing step',
    },
    massageTechnique: {
      title: { id: 'Seoul Acupressure Meridian Lift', en: 'Seoul Acupressure Meridian Lift' },
      targetZone: { id: 'Titik Meridian Pipi, Pelipis & Garis Senyum', en: 'Cheek Meridians, Temples & Smile Lines' },
      steps: [
        {
          id: 'Hirup aroma herbal ginseng selama 2 detik, lalu tekan titik cekungan bawah tulang pipi dengan ibu jari.',
          en: 'Inhale the herbal ginseng aroma for 2 seconds, then press thumb pads gently beneath the cheekbones.',
        },
        {
          id: 'Urut lembut dari sudut bibir naik menuju pelipis untuk merilekskan ketegangan otot wajah.',
          en: 'Sweep smoothly from corners of the mouth toward the temples to release facial tension.',
        },
      ],
    },
    textureNotes: {
      id: 'Krim amber gading elastis yang terasa ringan namun meninggalkan lapisan pelindung kenyal.',
      en: 'Bouncy warm-ivory cream that absorbs cleanly into a supple, satin-plump veil.',
    },
    vessel: {
      shape: 'ginseng-jar',
      bodyColor: '#D48A3B',
      secondaryColor: '#A9611D',
      capColor: '#E7C888',
      accentColor: '#C59B43',
      glassOpacity: 0.9,
      roughness: 0.16,
      metalness: 0.62,
      textureSwirlColor: '#F8ECD9',
    },
    baseMatchScore: 93,
    staggerTall: true,
  },
  {
    id: 'cle-de-peau-retinol-concentrate',
    slug: 'cle-de-peau-supreme-retinol-contour-elixir',
    brandId: 'cle-de-peau',
    brandName: 'Clé de Peau Beauté',
    name: 'Supreme Wrinkle Smoothing Retinol Elixir',
    subtitle: {
      id: 'Eliksir Malam Pure Retinol untuk Garis Dalam & Kontur Mata-Bibit',
      en: 'Pure Retinol Night Elixir for Deep Expression Lines & Firmness',
    },
    volume: '30 ml / 1.0 FL. OZ.',
    priceIdr: 4950000,
    priceUsd: 325,
    rating: 4.8,
    reviewCount: 97,
    categories: ['anti-aging', 'lifting'],
    ritualSlot: 'elixir',
    timeOfUse: 'PM',
    poeticDescription: {
      id: 'Perawatan malam terfokus dengan Pure Stabilized Retinol yang menstimulasi pembaruan kolagen epidermis untuk menghaluskan garis ekspresi dalam di sekitar mata, dahi, dan garis senyum.',
      en: 'Targeted nocturnal treatment powered by Pure Stabilized Retinol to accelerate epidermal renewal and visibly iron deep expression lines around forehead and smile contours.',
    },
    signatureActive: 'Pure Stabilized Retinol & Hyaluronic Illuminator',
    timelineWeeks: {
      id: '4 minggu untuk pengurangan kedalaman kerutan secara klinis',
      en: '4 weeks for clinically measured reduction in wrinkle depth',
    },
    benefits: [
      {
        title: { id: 'Koreksi Kerutan & Garis Senyum Dalam', en: 'Deep Wrinkle & Fold Correction' },
        detail: {
          id: 'Mempercepat pergantian sel malam hari untuk meratakan garis lipatan nasolabial dan dahi.',
          en: 'Accelerates nocturnal cellular turnover to smooth stubborn nasolabial and forehead creases.',
        },
      },
      {
        title: { id: 'Peningkatan Kepadatan Dermis', en: 'Dermal Density Boost' },
        detail: {
          id: 'Menjaga elastisitas kontur bawah mata dan rahang dengan pelepasan retinol bertahap.',
          en: 'Sustains contour firmness through encapsulated time-release retinoid delivery.',
        },
      },
    ],
    risks: {
      comedogenicLevel: 1,
      comedogenicNote: {
        id: 'Tidak menyumbat pori; bahkan membantu menjaga pori tetap bersih melalui regenerasi sel.',
        en: 'Non-comedogenic; actively keeps pores clear via regulated cellular turnover.',
      },
      hasFragrance: true,
      fragranceNote: {
        id: 'Mengandung parfum lembut; batasi frekuensi 2–3x seminggu di awal jika kulit sensitif.',
        en: 'Lightly fragranced; introduce 2–3 nights weekly if your barrier is sensitive.',
      },
      purgingOrFermentRisk: 'active-turnover',
      purgingNote: {
        id: 'Potensi purging ringan atau kulit kering pada 2 minggu pertama (retinization); wajib gunakan SPF pagi hari.',
        en: 'May trigger mild retinization flaking or purging in weeks 1–2; broad-spectrum SPF mandatory by day.',
      },
      pregnancySafe: false,
      pregnancyNote: {
        id: 'TIDAK DIREKOMENDASIKAN untuk ibu hamil atau menyusui karena mengandung turunan Vitamin A (Pure Retinol).',
        en: 'NOT RECOMMENDED during pregnancy or nursing due to Pure Retinol (Vitamin A derivative).',
      },
    },
    activeGroups: ['retinol'],
    inciHighlights: [
      'Pure Retinol',
      'Dipropylene Glycol',
      'Sodium Acetylated Hyaluronate',
      'Squalane',
      'Tocopheryl Acetate',
    ],
    dosage: {
      id: '2 tetes kecil khusus malam hari pada garis halus, hindari penggabungan dengan AHA/BHA',
      en: '2 micro-drops at night only over target lines; avoid layering with AHA/BHA acids',
    },
    massageTechnique: {
      title: { id: 'Precision Line Ironing', en: 'Precision Line Ironing' },
      targetZone: { id: 'Garis Dahi, Sudut Mata & Nasolabial', en: 'Forehead Lines, Crow’s Feet & Smile Folds' },
      steps: [
        {
          id: 'Regangkan sangat lembut kulit di sekitar garis senyum dengan dua jari, lalu tepukkan eliksir secara presisi.',
          en: 'Gently support skin beside expression folds with two fingers and press elixir along the crease.',
        },
        {
          id: 'Akhiri dengan krim pelembap barrier (seperti Crème de la Mer) untuk mengunci hidrasi.',
          en: 'Follow with a barrier-sealing cream to buffer hydration overnight.',
        },
      ],
    },
    textureNotes: {
      id: 'Eliksir satin keemasan pekat yang langsung melembutkan garis kering.',
      en: 'Concentrated golden-satin serum-emulsion that cushions dry expression lines immediately.',
    },
    vessel: {
      shape: 'dropper-elixir',
      bodyColor: '#1E2538',
      secondaryColor: '#C59B43',
      capColor: '#D6B36A',
      accentColor: '#C59B43',
      glassOpacity: 0.9,
      roughness: 0.14,
      metalness: 0.86,
      textureSwirlColor: '#F3DFB4',
    },
    baseMatchScore: 89,
    staggerTall: false,
  },
  {
    id: 'chanel-sublimage-aha-essence',
    slug: 'chanel-sublimage-lessence-lumiere-aha',
    brandId: 'chanel-sublimage',
    brandName: 'Chanel Sublimage',
    name: "Sublimage L'Essence Lumière (AHA Concentrate)",
    subtitle: {
      id: 'Konsentrat Pencerah Noda Hitam & Eksfoliasi Halus Anthyllis-AHA',
      en: 'Botanical Anthyllis & Gentle AHA Resurfacing Radiance Concentrate',
    },
    volume: '40 ml / 1.35 FL. OZ.',
    priceIdr: 7150000,
    priceUsd: 450,
    rating: 4.8,
    reviewCount: 118,
    categories: ['brightening', 'anti-aging'],
    ritualSlot: 'elixir',
    timeOfUse: 'AM',
    poeticDescription: {
      id: 'Memadukan ekstrak Anthyllis pegunungan Alpen dan AHA botanikal terkalibrasi untuk mengangkat sel kulit mati kusam, menyamarkan hiperpigmentasi, dan meratakan pantulan cahaya wajah.',
      en: 'Pairs Alpine Anthyllis extract with calibrated botanical AHAs to sweep away dull surface cells, fade dark spots, and refine glass-like skin luminosity.',
    },
    signatureActive: 'Alpine Anthyllis & Micro-Dosed Botanical AHA',
    timelineWeeks: {
      id: '2–3 minggu untuk memudarkan noda hitam & kusam',
      en: '2–3 weeks for brighter tone uniformity and refined pores',
    },
    benefits: [
      {
        title: { id: 'Koreksi Hiperpigmentasi & Kusam', en: 'Hyperpigmentation & Dullness Refinement' },
        detail: {
          id: 'Mengangkat sel permukaan berpigmen secara lembut agar rona kulit tampak jernih merata.',
          en: 'Gently resurfaces pigmented corneocytes for crystal-even radiance across cheeks.',
        },
      },
      {
        title: { id: 'Penghalus Tekstur Permukaan', en: 'Micro-Relief Smoothing' },
        detail: {
          id: 'Menjadikan permukaan kulit lebih rata tanpa rasa perih eksfoliasi kasar.',
          en: 'Polishes uneven skin texture without harsh chemical stripping.',
        },
      },
    ],
    risks: {
      comedogenicLevel: 1,
      comedogenicNote: {
        id: 'Gel-fluida ringan yang justru membantu membersihkan sumbatan pori permukaan.',
        en: 'Lightweight fluid-gel actively decongests surface pores.',
      },
      hasFragrance: true,
      fragranceNote: {
        id: 'Aroma floral-vanilla halus; hindari pada kulit yang sedang iritasi terbuka.',
        en: 'Subtle floral-vanilla notes; pause use if skin barrier is actively compromised.',
      },
      purgingOrFermentRisk: 'active-turnover',
      purgingNote: {
        id: 'Mengandung AHA eksfoliasi; berpotensi memicu purging ringan & meningkatkan sensitivitas sinar UV.',
        en: 'Contains resurfacing AHAs; may cause brief purging and increases UV sensitivity—pair with SPF.',
      },
      pregnancySafe: true,
      pregnancyNote: {
        id: 'Konsentrasi AHA botanikal rendah (<5%) umumnya aman, namun konsultasikan dengan dokter kandungan Anda.',
        en: 'Low-concentration botanical AHA (<5%); consult your physician during pregnancy if sensitive.',
      },
    },
    activeGroups: ['aha-bha', 'niacinamide-bright'],
    inciHighlights: [
      'Anthyllis Vulneraria Flower Extract',
      'Glycolic & Lactic Botanical AHA',
      'Vanilla Planifolia Water',
      'Niacinamide',
      'Glycerin',
    ],
    dosage: {
      id: '2 pompa pada pagi hari (wajib diikuti tabir surya SPF 50)',
      en: '2 pumps in the morning ritual (always follow with broad-spectrum SPF 50)',
    },
    massageTechnique: {
      title: { id: 'Lumière Polishing Glide', en: 'Lumière Polishing Glide' },
      targetZone: { id: 'Tulang Pipi Atas & Area Hiperpigmentasi', en: 'High Cheekbones & Uneven Tone Zones' },
      steps: [
        {
          id: 'Usapkan rata dari bagian tengah hidung ke arah tulang pipi atas tempat cahaya jatuh alami.',
          en: 'Glide outward from the bridge of the nose across the high cheekbones where light naturally catches.',
        },
        {
          id: 'Hindari area kelopak mata tipis; lanjutkan dengan pelembap dan SPF.',
          en: 'Avoid the delicate eyelid margin and seal immediately with moisturizer and UV protection.',
        },
      ],
    },
    textureNotes: {
      id: 'Emulsi emas mutiara ringan yang memberikan efek kilau sehat seketika.',
      en: 'Pearlescent champagne-gold fluid that imparts immediate optical clarity.',
    },
    vessel: {
      shape: 'dropper-elixir',
      bodyColor: '#F2E5C9',
      secondaryColor: '#141414',
      capColor: '#141414',
      accentColor: '#C59B43',
      glassOpacity: 0.78,
      roughness: 0.12,
      metalness: 0.8,
      textureSwirlColor: '#FAF3E3',
    },
    baseMatchScore: 90,
    staggerTall: true,
  },
];

export const STUDIO_SCAN_PRESETS: FaceScanResult[] = [
  {
    id: 'preset-sculpt-dry',
    timestamp: '2026-12-07T09:30:00.000Z',
    mode: 'studio-preset',
    presetLabel: 'Dehydrated & Jawline Softness',
    landmarkCount: 478,
    lightingStatus: 'optimal',
    primaryFocus: 'lifting',
    summaryHeadline: {
      id: 'Kontur Rahang & Hidrasi Rendah Terdeteksi',
      en: 'Mandibular Softness & Dehydration Detected',
    },
    metrics: {
      jawlineSymmetry: 82,
      cheekElasticity: 78,
      hydration: 44,
      barrierHealth: 66,
      underEyeVitality: 74,
      tZoneOiliness: 36,
      rednessSensitivity: 48,
      fineLinesSmoothness: 76,
    },
  },
  {
    id: 'preset-sensitive-barrier',
    timestamp: '2026-12-07T09:40:00.000Z',
    mode: 'studio-preset',
    presetLabel: 'Sensitive Barrier & Redness',
    landmarkCount: 478,
    lightingStatus: 'optimal',
    primaryFocus: 'barrier',
    summaryHeadline: {
      id: 'Kemerahan Pipi & Barrier Sensitif Terdeteksi',
      en: 'Cheek Redness & Compromised Barrier Detected',
    },
    metrics: {
      jawlineSymmetry: 89,
      cheekElasticity: 85,
      hydration: 39,
      barrierHealth: 46,
      underEyeVitality: 79,
      tZoneOiliness: 32,
      rednessSensitivity: 78,
      fineLinesSmoothness: 84,
    },
  },
  {
    id: 'preset-dull-tzone',
    timestamp: '2026-12-07T09:50:00.000Z',
    mode: 'studio-preset',
    presetLabel: 'T-Zone Shine & Dullness',
    landmarkCount: 478,
    lightingStatus: 'optimal',
    primaryFocus: 'brightening',
    summaryHeadline: {
      id: 'Minyak T-Zone & Rona Kusam Terdeteksi',
      en: 'T-Zone Sebum & Surface Dullness Detected',
    },
    metrics: {
      jawlineSymmetry: 87,
      cheekElasticity: 84,
      hydration: 68,
      barrierHealth: 79,
      underEyeVitality: 71,
      tZoneOiliness: 79,
      rednessSensitivity: 34,
      fineLinesSmoothness: 81,
    },
  },
];

export const COMPLIMENTARY_SAMPLES: ComplimentarySample[] = [
  {
    id: 'sample-lamer-eye',
    brand: 'La Mer',
    name: 'The Eye Concentrate Vial',
    volume: '3 ml Deluxe Miniature',
    tag: { id: 'Bawah Mata', en: 'Under-Eye' },
  },
  {
    id: 'sample-laprairie-serum',
    brand: 'La Prairie',
    name: 'Skin Caviar Liquid Lift',
    volume: '5 ml Couture Vial',
    tag: { id: 'Kontur Lifting', en: 'Contour Lift' },
  },
  {
    id: 'sample-dior-nectar',
    brand: 'Dior Prestige',
    name: 'Le Nectar Premier',
    volume: '5 ml Flaconnette',
    tag: { id: 'Regenerasi', en: 'Regeneration' },
  },
  {
    id: 'sample-skii-mask',
    brand: 'SK-II',
    name: 'Facial Treatment Mask (1 Sheet)',
    volume: 'Single Couture Mask',
    tag: { id: 'Pencerah Instan', en: 'Instant Radiance' },
  },
];
