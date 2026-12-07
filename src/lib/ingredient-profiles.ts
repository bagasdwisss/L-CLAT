export type Texture3DType =
  | 'rich-balm'
  | 'micro-pearl-serum'
  | 'watery-essence'
  | 'golden-oil'
  | 'velvet-mask'
  | 'eye-cryo-gel'
  | 'silk-foam';

export interface ActiveIngredientDetail {
  name: string;
  role: string;
  origin: string;
  benefit: string;
}

export interface ProductIngredientDossier {
  textureType: Texture3DType;
  textureTitle: string;
  textureDescription: string;
  textureColorHex: string;
  textureAccentHex: string;
  phRange: string;
  comedogenicRating: 1 | 2 | 3 | 4;
  fragranceStatus: 'Fragrance-Free' | 'Botanical Essential Notes' | 'Signature Haute Parfum';
  pregnancySafe: boolean;
  pregnancyNote: string;
  suitableSkinTypes: string[];
  formulatedWithout: string[];
  keyActives: ActiveIngredientDetail[];
  fullInci: string[];
}

interface BrandIngredientCore {
  signatureActives: ActiveIngredientDetail[];
  baseInci: string[];
  fragrance: 'Fragrance-Free' | 'Botanical Essential Notes' | 'Signature Haute Parfum';
  textureColor: string;
  textureAccent: string;
}

const BRAND_CORE_PROFILES: Record<string, BrandIngredientCore> = {
  'la-mer': {
    signatureActives: [
      {
        name: 'Miracle Broth™ (Bio-Fermented Giant Sea Kelp)',
        role: 'Barrier & Cellular Renewal',
        origin: 'Pacific Ocean Bio-Fermentation (3–4 Months)',
        benefit: 'Menenangkan kemerahan tampak, mempercepat pemulihan skin barrier, dan memasok energi seluler.',
      },
      {
        name: 'Lime Tea Concentrate',
        role: 'Antioxidant Urban Shield',
        origin: 'Cold-Extracted Citrus Aurantifolia Peel',
        benefit: 'Menetralkan radikal bebas dari polusi perkotaan dan sinar biru sebelum memicu penuaan dini.',
      },
      {
        name: 'Marine Mineral & Vitamin Bio-Complex',
        role: 'Deep Lipid Cushioning',
        origin: 'Calcium, Magnesium, Potassium & Alfalfa',
        benefit: 'Menjaga keseimbangan elektrolit epidermis agar kelembapan terkunci sepanjang hari.',
      },
    ],
    baseInci: [
      'Algae (Seaweed) Extract',
      'Aqua (Water)',
      'Sesamum Indicum (Sesame) Seed Oil',
      'Medicago Sativa (Alfalfa) Seed Powder',
      'Helianthus Annuus (Sunflower) Seedcake',
      'Prunus Amygdalus Dulcis (Sweet Almond) Seed Meal',
      'Eucalyptus Globulus (Eucalyptus) Leaf Oil',
      'Sodium Gluconate',
      'Copper Gluconate',
      'Calcium Gluconate',
      'Magnesium Gluconate',
      'Zinc Gluconate',
      'Tocopheryl Succinate',
      'Niacin',
      'Citrus Aurantifolia (Lime) Peel Extract',
      'Panthenol',
      'Glycerin',
      'Squalane',
    ],
    fragrance: 'Botanical Essential Notes',
    textureColor: '#FAF8F3',
    textureAccent: '#D8E3DC',
  },
  'la-prairie': {
    signatureActives: [
      {
        name: 'Caviar Premier™ & Caviar Micro-Nutrients',
        role: 'Mandibular Contour Lifting',
        origin: 'Swiss Aquaculture & Cellular Extraction, Montreux',
        benefit: 'Menyuplai 300+ mikro-nutrisi biomimetik untuk mengencangkan garis rahang dan menopang kepadatan kolagen.',
      },
      {
        name: 'Exclusive Cellular Complex™',
        role: 'Cellular Longevity Activator',
        origin: 'Laboratoires La Prairie, Switzerland',
        benefit: 'Kompleks glikoprotein, akar ginseng, dan ekor kuda yang menstimulasi metabolisme sel kulit.',
      },
      {
        name: 'Biomimetic Firming Peptides',
        role: 'Dermal Elasticity Matrix',
        origin: 'Swiss Peptide Synthesis',
        benefit: 'Meningkatkan tegangan elastis jaringan kulit untuk efek lifting jangka panjang.',
      },
    ],
    baseInci: [
      'Aqua (Water)',
      'Glycerin',
      'Caviar Extract',
      'Glycoproteins',
      'Panax Ginseng Root Extract',
      'Equisetum Arvense (Horsetail) Extract',
      'Saccharomyces Cerevisiae Extract',
      'Lactobacillus Ferment',
      'Palmitoyl Tripeptide-1',
      'Palmitoyl Tetrapeptide-7',
      'Sodium Hyaluronate',
      'Butyrospermum Parkii (Shea) Butter',
      'Squalane',
      'Ceramide NP',
      'Tocopherol',
      'Sodium DNA',
      'Pullulan',
      'Caprylic/Capric Triglyceride',
    ],
    fragrance: 'Signature Haute Parfum',
    textureColor: '#F5EFE2',
    textureAccent: '#E2C274',
  },
  'cle-de-peau-beaute': {
    signatureActives: [
      {
        name: 'Skin-Empowering Illuminator',
        role: 'Skin Intelligence Radiance',
        origin: 'Shiseido Ginza Research, Japan',
        benefit: 'Memadukan Platinum Golden Silk, Mutiara Jepang, Theanine, Perilla, dan Angelica untuk kilau alami dari dalam.',
      },
      {
        name: 'Kelplex Tri-Algae Complex',
        role: 'Epidermal Renewal Booster',
        origin: 'Red, Yellow & Green Japanese Sea Kelp',
        benefit: 'Mengaktifkan daya serap kulit dan mempercepat regenerasi permukaan epidermis.',
      },
      {
        name: '4MSK (Potassium Methoxysalicylate)',
        role: 'Luminosity & Tone Refining',
        origin: 'Patented Japanese Brightening Molecule',
        benefit: 'Menyamarkan kekusaman dan meratakan pantulan cahaya pada tulang pipi.',
      },
    ],
    baseInci: [
      'Aqua (Water)',
      'Butylene Glycol',
      'Glycerin',
      'Dipropylene Glycol',
      'Trehalose',
      'Hydrolyzed Silk (Platinum Golden Silk)',
      'Hydrolyzed Conchiolin Protein (Japanese Pearl)',
      'Theanine',
      'Perilla Ocymoides Leaf Extract',
      'Angelica Acutiloba Root Extract',
      'Eucheuma Serra / Grateloupia Sparsa Algae Extract',
      'Potassium Methoxysalicylate (4MSK)',
      'Sodium Acetylated Hyaluronate',
      'Squalane',
      'Tocopheryl Acetate',
      'Xylitol',
      'Erythritol',
      'Betaine',
    ],
    fragrance: 'Signature Haute Parfum',
    textureColor: '#F7EBD5',
    textureAccent: '#D9B66D',
  },
  'dior-prestige': {
    signatureActives: [
      {
        name: 'Rosapeptide™ & Rose de Granville Sap',
        role: 'Deep Dermal Plumping',
        origin: 'Organic Rose Garden, Granville, Normandy, France',
        benefit: 'Menggabungkan 88 molekul mawar vital dengan peptida pemicu kolagen untuk mengisi kepadatan pipi.',
      },
      {
        name: '22 Micro-Nutrients Rose Micro-Pearls',
        role: 'Omega & Mineral Revitalization',
        origin: 'Cold-Pressed Rose Hip & Petal Infusion',
        benefit: 'Melepaskan asam lemak esensial omega 3-6-9 tepat saat menyentuh kulit tanpa rasa berminyak.',
      },
      {
        name: 'Biomimetic Hyaluronic Matrix',
        role: 'Multi-Depth Hydration',
        origin: 'Bio-Fermented Low & High Molecular HA',
        benefit: 'Menghidrasi cekungan garis senyum dan menjaga kekenyalan selama 24 jam.',
      },
    ],
    baseInci: [
      'Aqua (Water)',
      'Glycerin',
      'Propanediol',
      'Squalane',
      'Rosa Centifolia Flower Extract',
      'Rosa Canina Fruit Oil',
      'Limnanthes Alba (Meadowfoam) Seed Oil',
      'Acetyl Hexapeptide-8',
      'Palmitoyl Pentapeptide-4',
      'Adenosine',
      'Sodium Hyaluronate',
      'Betaine',
      'Malva Sylvestris (Mallow) Extract',
      'Tocopherol',
      'Ascorbyl Glucoside',
      'Caprylic/Capric Triglyceride',
      'Pentylene Glycol',
      'Helianthus Annuus Seed Oil',
    ],
    fragrance: 'Signature Haute Parfum',
    textureColor: '#FAE5E8',
    textureAccent: '#E4A8B4',
  },
  'chanel-sublimage': {
    signatureActives: [
      {
        name: 'Polyfractioned Vanilla Planifolia (40x)',
        role: 'Cellular Regeneration Master',
        origin: 'Madagascar Open-Sky Laboratory & Pantin Atelier',
        benefit: 'Konsentrasi polyketones aktif 40x lebih tinggi untuk memperbarui kepadatan, kehalusan, dan cahaya kulit.',
      },
      {
        name: 'Éphémères of Planifolia',
        role: 'Vitality Enzyme Activator',
        origin: 'Transient Vanilla Fruit Molecules',
        benefit: 'Memperkuat kemampuan alami sel kulit beregenerasi dari stres oksidatif.',
      },
      {
        name: 'Alpine Anthyllis & Camellia Lipids',
        role: 'Velvet Texture & Radiance',
        origin: 'Southern French Alps & Gaujacq Camellia',
        benefit: 'Menyatukan kecerahan warna kulit dengan kelembutan kasmir yang tahan lama.',
      },
    ],
    baseInci: [
      'Vanilla Planifolia Fruit Water',
      'Aqua (Water)',
      'Glycerin',
      'Squalane',
      'Camellia Oleifera Seed Oil',
      'Vanilla Planifolia Fruit Oil',
      'Vanilla Planifolia Flower Extract',
      'Anthyllis Vulneraria Flower Extract',
      'Butyrospermum Parkii (Shea) Butter',
      'Canola Oil',
      'Jojoba Esters',
      'Phytosteryl/Octyldodecyl Lauroyl Glutamate',
      'Sodium Hyaluronate',
      'Adenosine',
      'Niacinamide',
      'Tocopherol',
      'Panthenol',
      'Dipropylene Glycol',
    ],
    fragrance: 'Signature Haute Parfum',
    textureColor: '#F7EEDB',
    textureAccent: '#D8B978',
  },
  sulwhasoo: {
    signatureActives: [
      {
        name: 'Ginsenomics™ (6,000x Concentrated Saponin)',
        role: '48-Hour Collagen Resilience',
        origin: 'Amorepacific Heritage Ginseng Science, Korea',
        benefit: 'Bio-konversi Compound K langka untuk mengisi ulang kolagen alami dan mengencangkan pori kendur.',
      },
      {
        name: 'Ginseng Peptide™ & Ginseng Berry SR™',
        role: 'Anti-Gravity Elasticity',
        origin: '1,000-Day Rare Ginseng Harvest',
        benefit: 'Mengangkat kontur sudut pipi dan meredakan mikro-inflamasi penuaan dini.',
      },
      {
        name: 'JAUM Activator™ (5 Korean Medicinal Herbs)',
        role: 'Holistic Skin Equilibrium',
        origin: 'Peony, Sacred Lotus, Solomon’s Seal, White Lily, Rehmannia',
        benefit: 'Menyeimbangkan hidrasi, sirkulasi, dan ketahanan penghalang kulit.',
      },
    ],
    baseInci: [
      'Aqua (Water)',
      'Butylene Glycol',
      'Glycerin',
      'Panax Ginseng Root Water',
      'Hydrolyzed Ginseng Saponins (Ginsenomics™)',
      'Panax Ginseng Berry Extract',
      'Panax Ginseng Peptide Complex',
      'Paeonia Albiflora Root Extract',
      'Nelumbo Nucifera Flower Extract',
      'Polygonatum Officinale Rhizome Extract',
      'Rehmannia Glutinosa Root Extract',
      'Squalane',
      'Phytosteryl/Behenyl/Octyldodecyl Lauroyl Glutamate',
      'Niacinamide',
      'Adenosine',
      'Sodium Hyaluronate',
      'Limnanthes Alba Seed Oil',
      'Tocopherol',
    ],
    fragrance: 'Botanical Essential Notes',
    textureColor: '#F7E8D0',
    textureAccent: '#D48A3B',
  },
  'sk-ii': {
    signatureActives: [
      {
        name: '90.7% Pure Pitera™ (Galactomyces Ferment Filtrate)',
        role: 'Crystal Clear Texture & Sebum Balance',
        origin: 'Shiga Biotechnical Fermentation Vault, Japan',
        benefit: 'Kaya 50+ mikro-nutrisi (asam amino, vitamin, mineral, asam organik) yang menyerupai NMF alami kulit.',
      },
      {
        name: 'Kinren & White Peony Bio-Extract',
        role: 'Cellular Energy & Pore Refinement',
        origin: 'Botanical Extraction, Japan',
        benefit: 'Melindungi kulit dari pemicu stres harian agar pori-pori tampak lebih halus dan kenyal.',
      },
      {
        name: 'Niacinamide (Vitamin B3) & SDL Pro',
        role: 'Optical Luminosity',
        origin: 'Clinical Grade Dermo-Brightener',
        benefit: 'Mengurangi kekusaman kekuningan dan meningkatkan kejernihan rona wajah.',
      },
    ],
    baseInci: [
      'Galactomyces Ferment Filtrate (Pitera™)',
      'Aqua (Water)',
      'Butylene Glycol',
      'Pentylene Glycol',
      'Niacinamide',
      'Tropaeolum Majus (Kinren) Flower Extract',
      'Paeonia Albiflora Root Extract',
      'Centella Asiatica Extract',
      'Sodium Benzoate',
      'Methylparaben-Free Preservative System',
      'Panthenol',
      'Sodium Hyaluronate',
      'Inositol',
      'Sorbic Acid',
      'Citric Acid',
      'Glycerin',
    ],
    fragrance: 'Fragrance-Free',
    textureColor: '#F7F8F9',
    textureAccent: '#D9E4EC',
  },
  'sisley-paris': {
    signatureActives: [
      {
        name: 'Persian Acacia, Lindera & Black Rose Extracts',
        role: 'Phyto-Cellular Chronobiology',
        origin: 'Sisley Phyto-Cosmetology Labs, France',
        benefit: 'Memulihkan ritme sirkadian sel kulit, merangsang energi mitokondria, dan memberi efek plumping instan.',
      },
      {
        name: 'Padina Pavonica & Alkekengi Calyx',
        role: 'Hydro-Plumping Matrix',
        origin: 'Mediterranean Brown Algae & Botanical Calyx',
        benefit: 'Meningkatkan sintesis glikosaminoglikan untuk bantalan kelembapan pipi yang kenyal.',
      },
      {
        name: 'Centella Asiatica & Ginkgo Biloba',
        role: 'Microbiome & Micro-Circulation',
        origin: 'Standardized Pharmaceutical Phyto-Extracts',
        benefit: 'Memperkuat pertahanan ekologi kulit dan meredakan sembab lelah.',
      },
    ],
    baseInci: [
      'Aqua (Water)',
      'Butyrospermum Parkii (Shea) Butter',
      'Glycerin',
      'Squalane',
      'Rosa Hybrid (Black Rose) Flower Extract',
      'Albizia Julibrissin (Persian Acacia) Bark Extract',
      'Lindera Strychnifolia Root Extract',
      'Padina Pavonica Thallus Extract',
      'Physalis Alkekengi Calyx Extract',
      'Centella Asiatica Leaf Extract',
      'Ginkgo Biloba Leaf Extract',
      'Panax Ginseng Root Extract',
      'Rosa Damascena Flower Oil',
      'Magnolia Michelia Alba Leaf Oil',
      'Pelargonium Graveolens Oil',
      'Tocopheryl Acetate',
      'Panthenol',
      'Adenosine',
    ],
    fragrance: 'Botanical Essential Notes',
    textureColor: '#F6E2E8',
    textureAccent: '#B5697E',
  },
  'guerlain-orchidee-imperiale': {
    signatureActives: [
      {
        name: 'Orchid Totum™ Molecular Extract',
        role: 'Cellular Longevity (PHD3 Regulator)',
        origin: 'Guerlain Orchidarium, Geneva & Yunnan Reserve',
        benefit: 'Ekstrak molekuler dari dua anggrek langka (Gastrodia Elata & Dendrobium) untuk memperpanjang vitalitas sel.',
      },
      {
        name: 'Orchid Essential Water & Blackimmune™',
        role: 'Self-Defense & Deep Hydration',
        origin: 'Peruvian Black Orchid Biotechnology',
        benefit: 'Memperkuat pertahanan imunologis epidermis hingga 95% terhadap stres lingkungan.',
      },
      {
        name: 'High-Density Botanical Squalane & Peptides',
        role: 'Sculpted Micro-Lift',
        origin: 'Olive-Derived Bio-Lipids',
        benefit: 'Menghaluskan garis ekspresi dan menjaga kekencangan kontur wajah.',
      },
    ],
    baseInci: [
      'Aqua (Water)',
      'Squalane',
      'Glycerin',
      'Orchid Extract (Gastrodia Elata & Phalaenopsis)',
      'Cycnoches Cooperi (Black Orchid) Flower/Leaf Extract',
      'Caprylic/Capric Triglyceride',
      'Pentylene Glycol',
      'Butylene Glycol',
      'Sodium Hyaluronate',
      'Adenosine',
      'Avena Sativa (Oat) Kernel Extract',
      'Tropaeolum Majus Flower/Leaf/Stem Extract',
      'Diamond Powder (Micro-Luminosity)',
      'Jojoba Esters',
      'Ceramide NP',
      'Tocopherol',
      'Ectoin',
      'Palmitoyl Tripeptide-1',
    ],
    fragrance: 'Signature Haute Parfum',
    textureColor: '#F5F0E4',
    textureAccent: '#D4AF5A',
  },
  'augustinus-bader': {
    signatureActives: [
      {
        name: 'TFC8® (Trigger Factor Complex)',
        role: 'Biomedical Cellular Renewal',
        origin: 'Prof. Augustinus Bader Lab, Leipzig, Germany',
        benefit: '40+ asam amino alami, vitamin tinggi, dan peptida sintetis yang memandu nutrisi tepat ke lokasi perbaikan sel.',
      },
      {
        name: 'Evening Primrose, Argan & Avocado Lipids',
        role: 'Fragrance-Free Barrier Lock',
        origin: 'Cold-Pressed Botanical Oils',
        benefit: 'Mengurangi kehilangan air transepidermal secara klinis tanpa memicu iritasi parfum.',
      },
      {
        name: 'Hydrolyzed Rice Protein & Vitamin E/B5',
        role: 'Soothing & Dermal Bounce',
        origin: 'Clean Clinical Formulation',
        benefit: 'Menenangkan kulit reaktif sekaligus meningkatkan elastisitas kulit secara terukur.',
      },
    ],
    baseInci: [
      'Aqua (Water)',
      'Helianthus Annuus (Sunflower) Seed Oil',
      'Pentylene Glycol',
      'Squalane',
      'Octyldodecanol',
      'Argania Spinosa Kernel Oil',
      'Persea Gratissima (Avocado) Oil',
      'Oenothera Biennis (Evening Primrose) Oil',
      'Butyrospermum Parkii (Shea) Butter',
      'Hydrolyzed Rice Protein',
      'Panthenol (Vitamin B5)',
      'Tocopheryl Acetate (Vitamin E)',
      'Alanyl Glutamine (TFC8® Amino Complex)',
      'Arginine',
      'Oligopeptide-177',
      'Bisabolol',
      'Sodium Hyaluronate',
      'Ceramide NP',
    ],
    fragrance: 'Fragrance-Free',
    textureColor: '#FAF7F0',
    textureAccent: '#C2804A',
  },
  'valmont-helena-rubinstein': {
    signatureActives: [
      {
        name: 'Triple DNA & Liposome RNA / 30% Pro-Xylane™',
        role: 'Post-Aesthetic Cellular Reconstruction',
        origin: 'Swiss Alpine Clinic & Laclinic-Montreux',
        benefit: 'Menahan kelembapan 10.000x berat molekulnya dan mempercepat pemulihan struktur epidermis malam hari.',
      },
      {
        name: 'Swiss Glacier Spring Water & Edelweiss Stem Cells',
        role: 'Mineral Purity & Anti-Stress Shield',
        origin: 'Valais Alps Glacier (2,000m Altitude)',
        benefit: 'Meningkatkan pertukaran oksigen antar sel dan meredakan tanda kelelahan kronis.',
      },
      {
        name: 'Native Samphire & Centella Bio-Complex',
        role: 'Barrier Bandage Repair',
        origin: 'Coastal Alpine Botanicals',
        benefit: 'Menyelimuti kulit rapuh bagai perban sutra yang menenangkan dan mengencangkan.',
      },
    ],
    baseInci: [
      'Aqua (Swiss Glacier Spring Water)',
      'Hydroxypropyl Tetrahydropyrantriol (Pro-Xylane™)',
      'Glycerin',
      'Propylene Glycol',
      'Sodium DNA (Triple DNA)',
      'Magnesium DNA',
      'Calcium DNA',
      'RNA Liposomes',
      'Leontopodium Alpinum (Edelweiss) Callus Culture Extract',
      'Crithmum Maritimum (Samphire) Extract',
      'Vaccinium Myrtillus Fruit Extract',
      'Sodium Hyaluronate',
      'Squalane',
      'Urea',
      'Tocopherol',
      'Adenosine',
      'Panthenol',
      'Bisabolol',
    ],
    fragrance: 'Botanical Essential Notes',
    textureColor: '#F7F6F3',
    textureAccent: '#C5A059',
  },
};

export function getIngredientDossier(input: {
  brandSlug: string;
  name: string;
  category: string;
  heroIngredient: string;
}): ProductIngredientDossier {
  const core = BRAND_CORE_PROFILES[input.brandSlug] ?? BRAND_CORE_PROFILES['la-mer'];
  const lowerName = input.name.toLowerCase();
  const lowerHero = input.heroIngredient.toLowerCase();

  const hasRetinol = lowerName.includes('retinol') || lowerHero.includes('retinol');
  const hasAha =
    lowerHero.includes('aha') ||
    lowerHero.includes('salicylic') ||
    lowerHero.includes('phytic') ||
    lowerName.includes('clear lotion');

  // Determine exact 3D sensory texture sculpture type per product!
  let textureType: Texture3DType = 'rich-balm';
  let textureTitle = 'Whipped Couture Velvet Cream';
  let textureDescription =
    'Krim bertekstur beludru padat yang meleleh halus saat dihangatkan di ujung jari, membentuk lapisan kasmir penahan kelembapan.';
  let textureColorHex = core.textureColor;
  let textureAccentHex = core.textureAccent;
  let comedogenicRating: 1 | 2 | 3 | 4 = 2;
  let phRange = 'pH 5.2 – 5.8';

  if (input.category === 'Cleanser') {
    if (lowerName.includes('oil') || lowerName.includes('balm')) {
      textureType = 'golden-oil';
      textureTitle = 'Silky Botanical Cleansing Oil-Balm';
      textureDescription =
        'Minyak botani keemasan sehalus sutra yang langsung mengemulsi menjadi susu pembersih lembut saat bertemu air hangat.';
      textureColorHex = '#F1CA78';
      textureAccentHex = '#C99432';
      comedogenicRating = 1;
    } else {
      textureType = 'silk-foam';
      textureTitle = 'Whipped Micro-Bubble Pearl Foam';
      textureDescription =
        'Busa mikro padat selembut awan sutra yang mengangkat polutan mikro tanpa menarik kelembapan alami kulit.';
      textureColorHex = '#FCFDFD';
      textureAccentHex = '#E5ECF0';
      comedogenicRating = 1;
      phRange = 'pH 5.5 – 6.2';
    }
  } else if (input.category === 'Eye Care') {
    textureType = 'eye-cryo-gel';
    textureTitle = 'Luminous Eye Concentrate & Cryo-Wand';
    textureDescription =
      'Gel-krim mata berkilau halus yang dirancang bersama aplikator logam dingin untuk mengempiskan sembap dan mengangkat kontur kelopak.';
    comedogenicRating = 1;
    phRange = 'pH 6.4 – 7.0 (Ophthalmologist Tested)';
  } else if (input.category === 'Essence' || input.category === 'Lotion') {
    textureType = 'watery-essence';
    textureTitle = 'Crystalline Water-Light Bio-Essence';
    textureDescription =
      'Cairan bio-aktif sebening kristal berkecepatan serap tinggi yang langsung membanjiri lapisan epidermis tanpa residu lengket.';
    textureColorHex = input.brandSlug === 'dior-prestige' ? '#FCEFF2' : '#F3F7FA';
    textureAccentHex = '#D7E7F2';
    comedogenicRating = 1;
    phRange = hasAha ? 'pH 3.8 – 4.4' : 'pH 4.8 – 5.5';
  } else if (
    lowerName.includes('oil') ||
    lowerName.includes('extrait de nuit') ||
    lowerName.includes('pure gold')
  ) {
    textureType = 'golden-oil';
    textureTitle = 'Liquid Gold Botanical Elixir';
    textureDescription =
      'Eliksir minyak kering berwarna emas cair yang langsung menyerap dalam 5 detik meninggalkan kilau sehat bercahaya.';
    textureColorHex = '#E9BE62';
    textureAccentHex = '#C59233';
    comedogenicRating = 2;
  } else if (
    input.category === 'Serum' &&
    (lowerName.includes('pearl') ||
      lowerName.includes('micro') ||
      lowerName.includes('caviar') ||
      lowerName.includes('ginseng') ||
      input.brandSlug === 'dior-prestige' ||
      input.brandSlug === 'la-prairie')
  ) {
    textureType = 'micro-pearl-serum';
    textureTitle = 'Micro-Pearl Suspended Gel-Serum';
    textureDescription =
      'Gel serum kristal bertabur ribuan mikro-mutiara bio-aktif tersuspensi yang pecah segar tepat saat diaplikasikan ke kulit.';
    textureColorHex =
      input.brandSlug === 'dior-prestige'
        ? '#FDECEF'
        : input.brandSlug === 'la-prairie'
          ? '#F6F3EA'
          : '#FAF3E4';
    textureAccentHex =
      input.brandSlug === 'dior-prestige'
        ? '#E8A5B2'
        : lowerName.includes('white caviar')
          ? '#ECEFF4'
          : '#DFB65D';
    comedogenicRating = 1;
  } else if (input.category === 'Mask' || lowerName.includes('soft cream') || lowerName.includes('infusion')) {
    textureType = 'velvet-mask';
    textureTitle =
      input.brandSlug === 'sisley-paris'
        ? 'Blush Black-Rose Mousse Cream'
        : 'Whipped Glacier Soufflé Cream-Mask';
    textureDescription =
      'Tekstur soufflé lembut seperti awan yang seketika menyejukkan kulit lelah dan memulihkan volume pipi dalam 15 menit.';
    textureColorHex =
      input.brandSlug === 'sisley-paris' ? '#F3D6DF' : core.textureColor;
    comedogenicRating = 2;
  } else if (input.category === 'Serum') {
    textureType = 'micro-pearl-serum';
    textureTitle = 'Silken Concentrated Cellular Serum';
    textureDescription =
      'Serum emulsi mutiara ringan berpenetrasi dalam yang langsung menghaluskan tekstur kulit tanpa menyumbat pori.';
    comedogenicRating = 1;
  } else {
    // Rich Cream / Balm
    textureType = 'rich-balm';
    const isUltraRich =
      lowerName.includes('crème de la mer') ||
      lowerName.includes('rich cream') ||
      lowerName.includes('re-plasty') ||
      lowerName.includes('suprême');
    textureTitle = isUltraRich
      ? 'Ultra-Rich Sculpted Barrier Balm'
      : 'Cashmere Satin Lifting Cream';
    textureDescription = isUltraRich
      ? 'Balm mewah berdensitas tinggi yang mengunci perbaikan penghalang lipid secara intensif — wajib dihangatkan di antara jari hingga transparan.'
      : 'Krim satin lembut yang menyelimuti kontur rahang dan tulang pipi dengan kenyamanan kasmir tanpa kilap berlebih.';
    comedogenicRating = isUltraRich ? 3 : 2;
  }

  // Enrich INCI list with specific product actives
  const extraInci: string[] = [];
  if (hasRetinol) extraInci.unshift('Retinol (Stabilized Pure Vitamin A)', 'Bisabolol');
  if (hasAha) extraInci.unshift('Glycolic Acid', 'Lactic Acid', 'Salicylic Acid (BHA)');
  if (lowerName.includes('platinum')) extraInci.unshift('Colloidal Platinum', 'Decapeptide-4');
  if (lowerName.includes('gold')) extraInci.unshift('Colloidal Gold (24K)', 'Mica');
  if (lowerName.includes('eye')) extraInci.push('Caffeine', 'Hesperidin Methyl Chalcone');

  const fullInci = Array.from(new Set([...extraInci, ...core.baseInci]));

  const suitableSkinTypes =
    textureType === 'watery-essence' || textureType === 'silk-foam'
      ? ['Semua Jenis Kulit', 'Kombinasi', 'Berminyak', 'Sensitif']
      : textureType === 'rich-balm'
        ? ['Kering', 'Sangat Kering', 'Dewasa / Mature', 'Barrier Lemah']
        : ['Normal', 'Kering', 'Kombinasi', 'Tanda Penuaan Dini'];

  return {
    textureType,
    textureTitle,
    textureDescription,
    textureColorHex,
    textureAccentHex,
    phRange,
    comedogenicRating,
    fragranceStatus: core.fragrance,
    pregnancySafe: !hasRetinol,
    pregnancyNote: hasRetinol
      ? 'Mengandung turunan Retinol (Vitamin A) — tidak disarankan selama masa kehamilan atau menyusui.'
      : 'Bebas Retinoid & hidrokuinon — aman dikonsultasikan untuk pemakaian harian maupun ibu hamil/menyusui.',
    suitableSkinTypes,
    formulatedWithout: [
      'Parabens',
      'Sulfates (SLS/SLES)',
      'Phthalates',
      'Formaldehyde Donors',
      'Hydroquinone',
    ],
    keyActives: [
      {
        name: input.heroIngredient,
        role: 'Primary Hero Complex',
        origin: `Signature ${input.category} Formulation`,
        benefit: `Inti bahan aktif utama pada ${input.name} untuk efikasi klinis maksimal.`,
      },
      ...core.signatureActives,
    ],
    fullInci,
  };
}
