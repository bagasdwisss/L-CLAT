import { generateLuxuryBottleDataUrl, ProductCategory } from '@/lib/bottle-artwork';

export const SCBD_ATELIER_HQ = {
  name: "L'ÉCLAT Atelier HQ, District 8 Treasury Tower Lt. 28, SCBD Lot 28, Kebayoran Baru, Jakarta Selatan 12190",
  shortName: "L'ÉCLAT Atelier HQ — District 8 SCBD, Jakarta Selatan",
  latitude: -6.2279,
  longitude: 106.8065,
};

export const INDONESIAN_CITY_COORDS: {
  city: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  isJabodetabek: boolean;
}[] = [
  { city: 'Jakarta Selatan (Kebayoran / Pondok Indah)', postalCode: '12310', latitude: -6.2655, longitude: 106.7843, isJabodetabek: true },
  { city: 'Jakarta Pusat (Menteng / Thamrin)', postalCode: '10310', latitude: -6.1964, longitude: 106.8341, isJabodetabek: true },
  { city: 'Jakarta Utara (PIK / Kelapa Gading)', postalCode: '14470', latitude: -6.1098, longitude: 106.7405, isJabodetabek: true },
  { city: 'Tangerang Selatan (BSD / Alam Sutera)', postalCode: '15345', latitude: -6.3016, longitude: 106.6534, isJabodetabek: true },
  { city: 'Bandung (Dago / Ciumbuleuit)', postalCode: '40135', latitude: -6.8852, longitude: 107.6137, isJabodetabek: false },
  { city: 'Surabaya (Pakuwon / Gubeng)', postalCode: '60216', latitude: -7.2756, longitude: 112.6726, isJabodetabek: false },
  { city: 'Yogyakarta (Sleman / Malioboro)', postalCode: '55281', latitude: -7.7829, longitude: 110.3671, isJabodetabek: false },
  { city: 'Semarang (Candisari / Simpang Lima)', postalCode: '50252', latitude: -6.9932, longitude: 110.4203, isJabodetabek: false },
  { city: 'Denpasar / Badung (Seminyak, Bali)', postalCode: '80361', latitude: -8.6869, longitude: 115.1583, isJabodetabek: false },
  { city: 'Medan (Polonia)', postalCode: '20157', latitude: 3.5752, longitude: 98.6722, isJabodetabek: false },
  { city: 'Makassar (Losari)', postalCode: '90112', latitude: -5.1477, longitude: 119.4327, isJabodetabek: false },
];

export const COMPLIMENTARY_SAMPLES_CATALOG = [
  { id: 'smp-lamer', brand: 'La Mer', name: 'The Concentrate Deluxe Vial (3 ml)' },
  { id: 'smp-laprairie', brand: 'La Prairie', name: 'Skin Caviar Liquid Lift Miniature (5 ml)' },
  { id: 'smp-dior', brand: 'Dior Prestige', name: 'La Micro-Huile de Rose Sachet (5 ml)' },
  { id: 'smp-bader', brand: 'Augustinus Bader', name: 'The Rich Cream Travel Tube (7 ml)' },
  { id: 'smp-skii', brand: 'SK-II', name: 'Facial Treatment Essence Mini (10 ml)' },
];

export interface SeedBrand {
  id: string;
  name: string;
  slug: string;
  country: string;
  description: string;
}

export interface SeedVariantDef {
  sizeLabel: string;
  sku: string;
  priceIdr: number;
  stock: number;
  weightGram: number;
}

export interface SeedProductDef {
  brandSlug: string;
  name: string;
  slug: string;
  category: ProductCategory;
  description: string;
  heroIngredient: string;
  howToUse: string;
  bpomNumber: string;
  ratingAvg: number;
  reviewCount: number;
  isFeatured: boolean;
  variants: SeedVariantDef[];
}

export const SEED_BRANDS: SeedBrand[] = [
  {
    id: 'brd-la-mer',
    name: 'La Mer',
    slug: 'la-mer',
    country: 'United States',
    description: 'Pionir bio-fermentasi kelautan dengan Miracle Broth™ legendaris untuk pemulihan skin barrier dan ketenangan kulit.',
  },
  {
    id: 'brd-la-prairie',
    name: 'La Prairie',
    slug: 'la-prairie',
    country: 'Switzerland',
    description: 'Rekayasa seluler haute-rejuvenation asal Montreux, Swiss yang memadukan Caviar Premier, Platinum, dan emas murni.',
  },
  {
    id: 'brd-cle-de-peau',
    name: 'Clé de Peau Beauté',
    slug: 'cle-de-peau-beaute',
    country: 'Japan',
    description: ' Puncak sains kecerdasan sel kulit Jepang dengan Skin-Empowering Illuminator dan Platinum Golden Silk.',
  },
  {
    id: 'brd-dior-prestige',
    name: 'Dior Prestige',
    slug: 'dior-prestige',
    country: 'France',
    description: 'Kemewahan nutrisi mikro-molekuler dari Rose de Granville yang dibudidayakan secara organik di tebing Normandia.',
  },
  {
    id: 'brd-chanel-sublimage',
    name: 'Chanel Sublimage',
    slug: 'chanel-sublimage',
    country: 'France',
    description: 'Mahakarya regenerasi kulit dari Vanilla Planifolia polifraksi Madagaskar dengan konsentrasi molekul aktif 40x lipat.',
  },
  {
    id: 'brd-sulwhasoo',
    name: 'Sulwhasoo',
    slug: 'sulwhasoo',
    country: 'South Korea',
    description: 'Warisan holistik ginseng Korea yang diperkuat bioteknologi Ginsenomics™ 6.000x untuk ketahanan kolagen kulit.',
  },
  {
    id: 'brd-sk-ii',
    name: 'SK-II',
    slug: 'sk-ii',
    country: 'Japan',
    description: 'Rumah esens bio-fermentasi Pitera™ murni yang mentransformasi tekstur kulit menjadi sebening kristal.',
  },
  {
    id: 'brd-sisley-paris',
    name: 'Sisley Paris',
    slug: 'sisley-paris',
    country: 'France',
    description: 'Keahlian phyto-cosmetology Prancis yang memurnikan ekstrak tumbuhan langka untuk vitalitas kulit jangka panjang.',
  },
  {
    id: 'brd-guerlain',
    name: 'Guerlain Orchidée Impériale',
    slug: 'guerlain-orchidee-imperiale',
    country: 'France',
    description: 'Lebih dari 15 tahun riset Orchidarium di Jenewa untuk memperpanjang umur seluler kulit melalui molekul anggrek langka.',
  },
  {
    id: 'brd-augustinus-bader',
    name: 'Augustinus Bader',
    slug: 'augustinus-bader',
    country: 'Germany',
    description: 'Inovasi biomedis Profesor Augustinus Bader berbasis teknologi pemicu pembaruan sel TFC8® pemenang penghargaan.',
  },
  {
    id: 'brd-valmont-hr',
    name: 'Valmont & Helena Rubinstein',
    slug: 'valmont-helena-rubinstein',
    country: 'Switzerland & France',
    description: 'Kolaborasi kurasi klinik seluler Pegunungan Alpen Swiss (DNA Triple & Air Gletser) dan perawatan pasca-estetika klinis.',
  },
];

interface RawProductEntry {
  brandSlug: string;
  codePrefix: string;
  name: string;
  category: ProductCategory;
  heroIngredient: string;
  basePriceIdr: number;
  sizes: [string, string] | [string, string, string];
  isFeatured?: boolean;
  lowStockFirst?: boolean;
  description: string;
}

const RAW_72_CATALOG: RawProductEntry[] = [
  // 1. LA MER (8 Products)
  {
    brandSlug: 'la-mer',
    codePrefix: 'LM',
    name: 'Crème de la Mer Moisturizing Cream',
    category: 'Cream',
    heroIngredient: 'Miracle Broth™ & Lime Tea Concentrate',
    basePriceIdr: 3650000,
    sizes: ['30 ml', '60 ml', '100 ml'],
    isFeatured: true,
    description: 'Krim ultra-kaya ikonik yang meredakan kekeringan ekstrem, menenangkan kemerahan tampak, dan mengunci perbaikan skin barrier.',
  },
  {
    brandSlug: 'la-mer',
    codePrefix: 'LM',
    name: 'The Concentrate Barrier Repair Serum',
    category: 'Serum',
    heroIngredient: 'Concentrated Miracle Broth™',
    basePriceIdr: 6950000,
    sizes: ['30 ml', '50 ml'],
    isFeatured: true,
    description: 'Serum beludru penyelamat kulit rapuh dan pasca-tindakan estetika dengan antioksidan ganda penangkal iritasi.',
  },
  {
    brandSlug: 'la-mer',
    codePrefix: 'LM',
    name: 'The Treatment Lotion Hydrating Energy',
    category: 'Lotion',
    heroIngredient: 'Revitalizing Ferment & Liquid Hydrogel',
    basePriceIdr: 2550000,
    sizes: ['100 ml', '150 ml'],
    description: 'Lotion cair berenergi tinggi yang membanjiri epidermis dengan hidrasi sepanjang hari sebagai langkah pembuka ritual.',
  },
  {
    brandSlug: 'la-mer',
    codePrefix: 'LM',
    name: 'The Eye Concentrate',
    category: 'Eye Care',
    heroIngredient: 'Triple Concentrated Miracle Broth™',
    basePriceIdr: 4350000,
    sizes: ['15 ml', '30 ml'],
    description: 'Krim mata mewah yang menyamarkan lingkaran gelap dalam 21 hari serta melembutkan garis halus area orbital.',
  },
  {
    brandSlug: 'la-mer',
    codePrefix: 'LM',
    name: 'Genaissance de la Mer The Serum Essence',
    category: 'Essence',
    heroIngredient: 'Crystal Miracle Broth™ & Red Algae',
    basePriceIdr: 11800000,
    sizes: ['30 ml', '50 ml'],
    lowStockFirst: true,
    description: 'Esens-serum kristalin paling langka dari La Mer untuk mempercepat peremajaan tekstur, kemurnian rona, dan kekencangan.',
  },
  {
    brandSlug: 'la-mer',
    codePrefix: 'LM',
    name: 'The Moisturizing Soft Cream',
    category: 'Cream',
    heroIngredient: 'Multi-Sized Moisturizing Spheres & Miracle Broth™',
    basePriceIdr: 3650000,
    sizes: ['30 ml', '60 ml'],
    description: 'Interpretasi selembut awan dari Crème de la Mer dengan mikrosfer lipid yang meleleh ringan tanpa rasa berat.',
  },
  {
    brandSlug: 'la-mer',
    codePrefix: 'LM',
    name: 'The Regenerating Serum',
    category: 'Serum',
    heroIngredient: 'Metabolic Ferment & Marine Plant Stem Cells',
    basePriceIdr: 6450000,
    sizes: ['30 ml', '75 ml'],
    description: 'Serum kolagen berdaya kerja cepat untuk menyamarkan tampilan kerutan ekspresi dan merapatkan tampilan pori.',
  },
  {
    brandSlug: 'la-mer',
    codePrefix: 'LM',
    name: 'The Essence Foaming Cleanser',
    category: 'Cleanser',
    heroIngredient: 'Sea Algae Fibers & White Pearl Powder',
    basePriceIdr: 1950000,
    sizes: ['125 ml', '200 ml'],
    description: 'Pembersih wajah berbusa lembut yang mengangkat polutan mikro tanpa mengikis keseimbangan kelembapan alami kulit.',
  },

  // 2. LA PRAIRIE (8 Products)
  {
    brandSlug: 'la-prairie',
    codePrefix: 'LP',
    name: 'Skin Caviar Luxe Cream',
    category: 'Cream',
    heroIngredient: 'Caviar Premier™ & Caviar Micro-Nutrients',
    basePriceIdr: 6850000,
    sizes: ['30 ml', '50 ml', '100 ml'],
    isFeatured: true,
    description: 'Mahakarya lifting seluler Swiss yang mengangkat kontur garis rahang, memulihkan volume pipi, dan menghaluskan kulit.',
  },
  {
    brandSlug: 'la-prairie',
    codePrefix: 'LP',
    name: 'Skin Caviar Liquid Lift Serum',
    category: 'Serum',
    heroIngredient: 'Caviar Premier™ & Caviar Absolute',
    basePriceIdr: 8450000,
    sizes: ['30 ml', '50 ml'],
    isFeatured: true,
    description: 'Serum pengencang anti-gravitasi dengan mutiara kaviar ikonik yang teraktivasi segar pada tekanan pertama.',
  },
  {
    brandSlug: 'la-prairie',
    codePrefix: 'LP',
    name: 'White Caviar Pearl Infusion',
    category: 'Serum',
    heroIngredient: 'Lumidose™ & Swiss Golden Caviar Extract',
    basePriceIdr: 9250000,
    sizes: ['30 ml', '50 ml'],
    description: 'Infusi pencerah berpresisi tinggi yang menargetkan noda pigmentasi, kemerahan, dan rona keabu-abuan akibat polusi.',
  },
  {
    brandSlug: 'la-prairie',
    codePrefix: 'LP',
    name: 'Platinum Rare Haute-Rejuvenation Cream',
    category: 'Cream',
    heroIngredient: 'Platinum Multi-Peptide & Exclusive Cellular Complex™',
    basePriceIdr: 16900000,
    sizes: ['30 ml', '50 ml'],
    lowStockFirst: true,
    description: 'Puncak kemewahan haute-rejuvenation La Prairie yang memperbarui matriks ekstraseluler di setiap lapisan epidermis.',
  },
  {
    brandSlug: 'la-prairie',
    codePrefix: 'LP',
    name: 'Skin Caviar Eye Lift',
    category: 'Eye Care',
    heroIngredient: 'Caviar Premier™ Dual-Phase Complex',
    basePriceIdr: 6150000,
    sizes: ['15 ml', '20 ml'],
    description: 'Serum pengangkat kelopak mata atas dan alis pertama yang mengencangkan seluruh arsitektur kontur mata.',
  },
  {
    brandSlug: 'la-prairie',
    codePrefix: 'LP',
    name: 'Pure Gold Radiance Concentrate',
    category: 'Serum',
    heroIngredient: 'Pure Gold Diffusion System',
    basePriceIdr: 11200000,
    sizes: ['30 ml', '50 ml'],
    description: 'Konsentrat revitalisasi berpartikel emas 24 karat untuk mengembalikan cahaya hangat dan kepadatan kulit devitalisasi.',
  },
  {
    brandSlug: 'la-prairie',
    codePrefix: 'LP',
    name: 'Cellular Swiss Ice Crystal Dry Oil',
    category: 'Serum',
    heroIngredient: 'Swiss Ice Crystal Complex (Purple Saxifrage)',
    basePriceIdr: 5650000,
    sizes: ['30 ml', '50 ml'],
    description: 'Minyak kering sehalus sutra dari tanaman ekstrem Pegunungan Alpen untuk mengunci ketahanan penghalang lipid.',
  },
  {
    brandSlug: 'la-prairie',
    codePrefix: 'LP',
    name: 'Foam Cleanser Botanical Purifier',
    category: 'Cleanser',
    heroIngredient: 'Natural Plant Extracts & Swiss Glacier Water',
    basePriceIdr: 1850000,
    sizes: ['125 ml', '200 ml'],
    description: 'Mousse pembersih berair gletser Swiss murni yang melarutkan riasan dan meninggalkan kesegaran beludru.',
  },

  // 3. CLÉ DE PEAU BEAUTÉ (7 Products)
  {
    brandSlug: 'cle-de-peau-beaute',
    codePrefix: 'CP',
    name: 'La Crème Regenerative Night Couture',
    category: 'Cream',
    heroIngredient: 'CeraFerment Extract & 60+ Botanical Actives',
    basePriceIdr: 8950000,
    sizes: ['30 ml', '50 ml'],
    isFeatured: true,
    description: 'Krim malam legendaris berdesain permata yang memaksimalkan kecerdasan regenerasi sel saat kulit beristirahat.',
  },
  {
    brandSlug: 'cle-de-peau-beaute',
    codePrefix: 'CP',
    name: 'Le Sérum (The Serum)',
    category: 'Serum',
    heroIngredient: 'Tri-Algae Kelplex & Skin-Empowering Illuminator',
    basePriceIdr: 3450000,
    sizes: ['30 ml', '50 ml', '75 ml'],
    isFeatured: true,
    description: 'Serum langkah pertama yang membangunkan daya serap kulit dan menghadirkan kekenyalan bercahaya sejak hari pertama.',
  },
  {
    brandSlug: 'cle-de-peau-beaute',
    codePrefix: 'CP',
    name: 'Hydro-Softening Lotion n',
    category: 'Lotion',
    heroIngredient: 'SupFlex & Platinum Golden Silk',
    basePriceIdr: 1950000,
    sizes: ['170 ml', '250 ml'],
    description: 'Lotion pelembap kaya nutrisi yang menghilangkan kekasaran mikro dan menjaga kejernihan kulit selama 24 jam.',
  },
  {
    brandSlug: 'cle-de-peau-beaute',
    codePrefix: 'CP',
    name: 'Intensive Fortifying Emulsion n',
    category: 'Lotion',
    heroIngredient: 'Time-Tune Complex Night & Japanese Pearl',
    basePriceIdr: 2450000,
    sizes: ['125 ml', '175 ml'],
    description: 'Emulsi malam penguat ketahanan epidermis untuk kulit tampak segar, kencang, dan beristirahat penuh di pagi hari.',
  },
  {
    brandSlug: 'cle-de-peau-beaute',
    codePrefix: 'CP',
    name: 'Eye Contour Cream Supreme',
    category: 'Eye Care',
    heroIngredient: 'Lempuyang Extract & Retinol ACE',
    basePriceIdr: 4150000,
    sizes: ['15 ml', '20 ml'],
    description: 'Krim kontur mata tiga dimensi dengan aplikator berlapis platinum untuk mengangkat tampilan cekungan bawah mata.',
  },
  {
    brandSlug: 'cle-de-peau-beaute',
    codePrefix: 'CP',
    name: 'Firming Serum Supreme',
    category: 'Serum',
    heroIngredient: '4D-Boosting Technology & Root Hybrid Complex',
    basePriceIdr: 4650000,
    sizes: ['40 ml', '75 ml'],
    description: 'Serum pengencang 4D yang merawat definisi kontur V-line wajah dari sudut pandang depan maupun profil samping.',
  },
  {
    brandSlug: 'cle-de-peau-beaute',
    codePrefix: 'CP',
    name: 'Softening Cleansing Foam',
    category: 'Cleanser',
    heroIngredient: 'ResiliLock Technology & Raspberry Extract',
    basePriceIdr: 1150000,
    sizes: ['125 ml', '180 ml'],
    description: 'Busa pembersih padat kaya antioksidan untuk kulit kering yang mendambakan kelembutan ekstra seusai mencuci wajah.',
  },

  // 4. DIOR PRESTIGE (7 Products)
  {
    brandSlug: 'dior-prestige',
    codePrefix: 'DP',
    name: 'La Micro-Huile de Rose Activated Serum',
    category: 'Serum',
    heroIngredient: 'Nutri-Rosapeptide & 10,000 Rose Micro-Pearls',
    basePriceIdr: 4850000,
    sizes: ['30 ml', '50 ml', '75 ml'],
    isFeatured: true,
    description: 'Suplemen mikro-nutrisi ikonik dengan 10.000 mutiara Rose de Granville untuk mengisi kekenyalan pipi dan garis senyum.',
  },
  {
    brandSlug: 'dior-prestige',
    codePrefix: 'DP',
    name: 'La Crème Texture Essentielle',
    category: 'Cream',
    heroIngredient: 'Rosapeptide™ Intensive Repair Complex',
    basePriceIdr: 6350000,
    sizes: ['50 ml', '100 ml'],
    description: 'Krim pembalik tanda penuaan bertekstur beludru mawar yang menghaluskan struktur kulit pada tiga level epidermis.',
  },
  {
    brandSlug: 'dior-prestige',
    codePrefix: 'DP',
    name: 'Le Nectar Premier',
    category: 'Serum',
    heroIngredient: 'Rosapeptide Premier (First Rose Buds)',
    basePriceIdr: 8250000,
    sizes: ['30 ml', '50 ml'],
    lowStockFirst: true,
    description: 'Serum konsentrat kuncup pertama mawar musim semi yang menargetkan pemicu awal penuaan seluler secara intensif.',
  },
  {
    brandSlug: 'dior-prestige',
    codePrefix: 'DP',
    name: 'Le Micro-Sérum de Rose Yeux Advanced',
    category: 'Eye Care',
    heroIngredient: 'Rose Hip Micro-Nutrients & 11 Rotating Ceramic Pearls',
    basePriceIdr: 3650000,
    sizes: ['15 ml', '20 ml'],
    description: 'Serum mata menyegarkan dengan aplikator 11 mutiara keramik berputar emas untuk mengempiskan kantung mata lelah.',
  },
  {
    brandSlug: 'dior-prestige',
    codePrefix: 'DP',
    name: 'La Micro-Lotion de Rose Advanced Formula',
    category: 'Lotion',
    heroIngredient: 'Rosabiotics (Micronized Rose Oil & Yeast Extract)',
    basePriceIdr: 2350000,
    sizes: ['150 ml', '200 ml'],
    description: 'Lotion penyeimbang mikrobioma dengan jutaan tetesan mikro minyak mawar untuk pori rapat dan hidrasi bebas kilap.',
  },
  {
    brandSlug: 'dior-prestige',
    codePrefix: 'DP',
    name: 'Le Baume Démaquillant',
    category: 'Cleanser',
    heroIngredient: 'Rose de Granville Wax & Silky Oils',
    basePriceIdr: 1750000,
    sizes: ['150 ml', '200 ml'],
    description: 'Balm-to-milk pembersih riasan mewah yang meleleh menjadi susu lembut beraroma mawar segar.',
  },
  {
    brandSlug: 'dior-prestige',
    codePrefix: 'DP',
    name: 'Le Concentré Yeux Regenerating Eye Care',
    category: 'Eye Care',
    heroIngredient: 'Rosapeptide™ & Yeast Extract',
    basePriceIdr: 3850000,
    sizes: ['15 ml', '25 ml'],
    description: 'Krim mata regeneratif bertekstur balm lembut yang merawat kelopak mata, sudut crow’s feet, serta bulu mata.',
  },

  // 5. CHANEL SUBLIMAGE (7 Products)
  {
    brandSlug: 'chanel-sublimage',
    codePrefix: 'CS',
    name: "Sublimage L'Extrait de Nuit",
    category: 'Serum',
    heroIngredient: 'Fermented Vanilla Planifolia & Chronopeptide',
    basePriceIdr: 10450000,
    sizes: ['30 ml', '40 ml'],
    isFeatured: true,
    description: 'Konsentrat kronobiologi malam dengan ribuan tetesan mikro minyak tersuspensi untuk pemulihan kulit ekstra cepat.',
  },
  {
    brandSlug: 'chanel-sublimage',
    codePrefix: 'CS',
    name: 'Sublimage La Crème Texture Suprême',
    category: 'Cream',
    heroIngredient: 'Polyfractioned Vanilla Planifolia (40x Active)',
    basePriceIdr: 6850000,
    sizes: ['50 g', '100 g'],
    isFeatured: true,
    description: 'Krim haute-couture ikonik dalam kemasan kaca isi ulang yang menutrisi ketahanan, kilau, dan kehalusan kulit kering.',
  },
  {
    brandSlug: 'chanel-sublimage',
    codePrefix: 'CS',
    name: 'Sublimage La Crème Lumière',
    category: 'Cream',
    heroIngredient: 'Alpine Anthyllis Extract & Intense Vanilla Planifolia Water',
    basePriceIdr: 6850000,
    sizes: ['50 g', '100 g'],
    description: 'Krim pencerah regeneratif yang menyamarkan noda gelap penuaan sekaligus meratakan pantulan cahaya tulang pipi.',
  },
  {
    brandSlug: 'chanel-sublimage',
    codePrefix: 'CS',
    name: "Sublimage L'Essence Fondamentale",
    category: 'Serum',
    heroIngredient: 'French Golden Champa & Solidago Botanical Extract',
    basePriceIdr: 7450000,
    sizes: ['40 ml', '75 ml'],
    description: 'Konsentrat redensifikasi kontur wajah yang memperkuat kepadatan jaringan kulit dan mempertegas garis rahang.',
  },
  {
    brandSlug: 'chanel-sublimage',
    codePrefix: 'CS',
    name: 'Sublimage La Lotion Suprême',
    category: 'Lotion',
    heroIngredient: 'Intense Vanilla Planifolia Milk & Magnetic Water Complex',
    basePriceIdr: 2550000,
    sizes: ['125 ml', '200 ml'],
    description: 'Lotion bertekstur sutra susu yang memulihkan pelindung asam kulit dan menggandakan efektivitas krim berikutnya.',
  },
  {
    brandSlug: 'chanel-sublimage',
    codePrefix: 'CS',
    name: 'Sublimage Le Masque Ultimate Regenerating Mask',
    category: 'Mask',
    heroIngredient: 'Polyfractioned Vanilla Planifolia & Biomimetic Lipids',
    basePriceIdr: 5250000,
    sizes: ['50 g', '75 g'],
    description: 'Masker beludru dengan kuas eksklusif untuk memanjakan kulit lelah agar seketika tampak kenyal dan beristirahat.',
  },
  {
    brandSlug: 'chanel-sublimage',
    codePrefix: 'CS',
    name: 'Sublimage La Crème Yeux',
    category: 'Eye Care',
    heroIngredient: 'Polyfractioned Vanilla Planifolia Eye Complex',
    basePriceIdr: 4250000,
    sizes: ['15 g', '25 g'],
    description: 'Perawatan mata menyeluruh bebas parfum untuk mengencangkan kelopak dan mencerahkan bayangan gelap bawah mata.',
  },

  // 6. SULWHASOO (7 Products)
  {
    brandSlug: 'sulwhasoo',
    codePrefix: 'SW',
    name: 'Concentrated Ginseng Rejuvenating Cream',
    category: 'Cream',
    heroIngredient: 'Ginsenomics™ 6,000x Saponin & Ginseng Peptides',
    basePriceIdr: 2350000,
    sizes: ['30 ml', '60 ml'],
    isFeatured: true,
    description: 'Krim anti-aging nomor satu Sulwhasoo yang memulihkan kolagen alami dalam 48 jam untuk elastisitas tahan lama.',
  },
  {
    brandSlug: 'sulwhasoo',
    codePrefix: 'SW',
    name: 'First Care Activating Serum VI',
    category: 'Serum',
    heroIngredient: 'SULWHASOO MASTER COMPLEX™ (500-Hour Aged Ginseng)',
    basePriceIdr: 1450000,
    sizes: ['60 ml', '90 ml'],
    description: 'Serum langkah pertama legendaris Korea yang mengaktifkan sirkulasi hidrasi segera setelah membersihkan wajah.',
  },
  {
    brandSlug: 'sulwhasoo',
    codePrefix: 'SW',
    name: 'The Ultimate S Timetreasure Invigorating Cream',
    category: 'Cream',
    heroIngredient: 'Ginseng Berry SR™ (1,000-Day Rare Harvest)',
    basePriceIdr: 6450000,
    sizes: ['30 ml', '60 ml'],
    description: 'Mahakarya patung porselen Sulwhasoo yang mengangkat sudut pipi, sudut mata, dan garis bibir yang mengendur.',
  },
  {
    brandSlug: 'sulwhasoo',
    codePrefix: 'SW',
    name: 'Concentrated Ginseng Rejuvenating Serum',
    category: 'Serum',
    heroIngredient: '100,000 Ginsenomics™ Micro-Capsules',
    basePriceIdr: 2150000,
    sizes: ['30 ml', '50 ml'],
    description: 'Serum berkapsul mikro saponin ginseng yang langsung meleleh di kulit untuk efek pengencangan tiga lapis.',
  },
  {
    brandSlug: 'sulwhasoo',
    codePrefix: 'SW',
    name: 'Gentle Cleansing Oil Herbal',
    category: 'Cleanser',
    heroIngredient: 'Korean Camellia, Apricot Kernel & Plum Seed Oils',
    basePriceIdr: 680000,
    sizes: ['200 ml', '400 ml'],
    description: 'Minyak pembersih botani ringan yang mengemulsi kotoran pori dan tabir surya tahan air tanpa meninggalkan residu.',
  },
  {
    brandSlug: 'sulwhasoo',
    codePrefix: 'SW',
    name: 'Overnight Vitalizing Mask',
    category: 'Mask',
    heroIngredient: 'Nutritive RED Date & Pomegranate Complex',
    basePriceIdr: 820000,
    sizes: ['120 ml', '180 ml'],
    description: 'Masker tidur tradisional Korea yang membangun selaput bernapas di malam hari demi rona cerah keesokan pagi.',
  },
  {
    brandSlug: 'sulwhasoo',
    codePrefix: 'SW',
    name: 'Essential Comfort Balancing Water',
    category: 'Lotion',
    heroIngredient: 'JAUM Moisturizing Complex™ (5 Soothing Herbs)',
    basePriceIdr: 950000,
    sizes: ['150 ml', '250 ml'],
    description: 'Toner gel menenangkan yang langsung meredam rasa kering tertarik dan menyiapkan kulit sensitif.',
  },

  // 7. SK-II (6 Products)
  {
    brandSlug: 'sk-ii',
    codePrefix: 'SK',
    name: 'Facial Treatment Essence (Pitera™)',
    category: 'Essence',
    heroIngredient: '90.7% Pure Pitera™ Bio-Ferment Filtrate',
    basePriceIdr: 1350000,
    sizes: ['75 ml', '160 ml', '230 ml'],
    isFeatured: true,
    description: 'Miracle Water ikonik dengan 50+ mikro-nutrisi yang menyelaraskan sebum, menghaluskan pori, dan mencerahkan wajah.',
  },
  {
    brandSlug: 'sk-ii',
    codePrefix: 'SK',
    name: 'GenOptics Ultraura Essence',
    category: 'Essence',
    heroIngredient: 'SDL Pro, White Lotus Complex & Pitera™',
    basePriceIdr: 2650000,
    sizes: ['30 ml', '50 ml'],
    description: 'Serum esens pencerah generasi baru untuk memudarkan kekusaman kuning-kecokelatan dan bintik matahari.',
  },
  {
    brandSlug: 'sk-ii',
    codePrefix: 'SK',
    name: 'SKINPOWER Advanced Cream',
    category: 'Cream',
    heroIngredient: 'Kinren Extract, White Peony Root & Pitera™',
    basePriceIdr: 2250000,
    sizes: ['50 g', '80 g'],
    description: 'Krim beludru pengisi energi seluler yang menargetkan pemicu penuaan dini agar pori tampak rapat dan kenyal.',
  },
  {
    brandSlug: 'sk-ii',
    codePrefix: 'SK',
    name: 'LXP Ultimate Perfecting Cream',
    category: 'Cream',
    heroIngredient: '8x Highest Concentrated Golden Pitera™ & Centella',
    basePriceIdr: 5450000,
    sizes: ['50 g', '80 g'],
    lowStockFirst: true,
    description: 'Koleksi masterpiece tertinggi SK-II dengan Pitera™ paling terkonsentrasi untuk transformasi kekencangan dalam 3 hari.',
  },
  {
    brandSlug: 'sk-ii',
    codePrefix: 'SK',
    name: 'Facial Treatment Clear Lotion',
    category: 'Lotion',
    heroIngredient: 'Pitera™ & Gentle Triple AHA Complex',
    basePriceIdr: 1180000,
    sizes: ['160 ml', '230 ml'],
    description: 'Toner penyempurna pembersihan dengan AHA lembut yang menyapu sel kulit mati agar Pitera™ meresap optimal.',
  },
  {
    brandSlug: 'sk-ii',
    codePrefix: 'SK',
    name: 'Facial Treatment Mask Couture Box',
    category: 'Mask',
    heroIngredient: 'Intensive Pitera™ Soaked Cotton Sheet',
    basePriceIdr: 1650000,
    sizes: ['6 Sheets', '10 Sheets'],
    description: 'Masker lembar katun tebal berisi rendaman Pitera™ penuh untuk penyelamatan kilau instan sebelum acara penting.',
  },

  // 8. SISLEY PARIS (6 Products)
  {
    brandSlug: 'sisley-paris',
    codePrefix: 'SP',
    name: "Sisleÿa L'Intégral Anti-Âge Cream",
    category: 'Cream',
    heroIngredient: 'Persian Acacia, Lindera & Yeast-Soy Protein Complex',
    basePriceIdr: 5950000,
    sizes: ['30 ml', '50 ml'],
    isFeatured: true,
    description: 'Krim anti-penuaan komprehensif yang menargetkan faktor genetik, lingkungan, sekaligus penuaan akibat gaya hidup.',
  },
  {
    brandSlug: 'sisley-paris',
    codePrefix: 'SP',
    name: 'Black Rose Cream Mask',
    category: 'Mask',
    heroIngredient: 'Black Rose Extract, Padina Pavonica & Alkekengi Calyx',
    basePriceIdr: 2550000,
    sizes: ['60 ml', '100 ml'],
    description: 'Masker "Instant Youth" 15 menit yang mengembalikan volume pipi segar dan menghapus jejak kelelahan seketika.',
  },
  {
    brandSlug: 'sisley-paris',
    codePrefix: 'SP',
    name: 'Ecological Compound Advanced Formula',
    category: 'Lotion',
    heroIngredient: 'Centella Asiatica, Ginseng, Hops, Horsetail & Burdock',
    basePriceIdr: 2650000,
    sizes: ['60 ml', '125 ml'],
    description: 'Emulsi esensial penyeimbang ekologi mikrobioma kulit untuk pertahanan optimal terhadap polusi dan stres.',
  },
  {
    brandSlug: 'sisley-paris',
    codePrefix: 'SP',
    name: 'Black Rose Skin Infusion Cream',
    category: 'Cream',
    heroIngredient: 'Aqueous & Oily Black Rose Extracts + Hibiscus Flower',
    basePriceIdr: 3350000,
    sizes: ['50 ml', '75 ml'],
    description: 'Krim harian berteknologi water-drop yang pecah menjadi ribuan butir embun mawar menyegarkan saat menyentuh kulit.',
  },
  {
    brandSlug: 'sisley-paris',
    codePrefix: 'SP',
    name: 'Supremÿa At Night The Supreme Anti-Aging',
    category: 'Serum',
    heroIngredient: 'Fundamental Regeneration Complex',
    basePriceIdr: 9850000,
    sizes: ['30 ml', '50 ml'],
    description: 'Perawatan kronobiologi malam hari untuk menyinkronkan kembali mekanisme perbaikan DNA alami sel kulit.',
  },
  {
    brandSlug: 'sisley-paris',
    codePrefix: 'SP',
    name: 'Eye Contour Mask Express Smoothing',
    category: 'Eye Care',
    heroIngredient: 'Ginkgo Biloba, Arnica, Horse Chestnut & Linden Blossom',
    basePriceIdr: 2250000,
    sizes: ['30 ml', '50 ml'],
    description: 'Masker gel ekspres 10 menit tanpa bilas untuk menyegarkan bengkak bawah mata setelah penerbangan panjang.',
  },

  // 9. GUERLAIN ORCHIDÉE IMPÉRIALE (5 Products)
  {
    brandSlug: 'guerlain-orchidee-imperiale',
    codePrefix: 'GO',
    name: 'Orchidée Impériale The Cream',
    category: 'Cream',
    heroIngredient: 'Orchid Totum™ Molecular Extract (Duo of Rare Orchids)',
    basePriceIdr: 6250000,
    sizes: ['30 ml', '50 ml'],
    isFeatured: true,
    description: 'Krim umur panjang seluler generasi kelima yang mengaktifkan enzim peremajaan dari akar anggrek langka.',
  },
  {
    brandSlug: 'guerlain-orchidee-imperiale',
    codePrefix: 'GO',
    name: 'Orchidée Impériale The Micro-Lift Concentrate',
    category: 'Serum',
    heroIngredient: '6,000 Micro-Sculptors & 6,000 Micro-Fillers',
    basePriceIdr: 7950000,
    sizes: ['30 ml', '50 ml'],
    description: 'Serum tri-konsentrat revolusioner dengan ribuan mikro-kapsul pengangkat kontur wajah berdefinisi tinggi.',
  },
  {
    brandSlug: 'guerlain-orchidee-imperiale',
    codePrefix: 'GO',
    name: 'Orchidée Impériale Black The Cream',
    category: 'Cream',
    heroIngredient: 'Blackimmune™ Technology (Peruvian Black Orchid)',
    basePriceIdr: 18500000,
    sizes: ['30 ml', '50 ml'],
    lowStockFirst: true,
    description: 'Porselen hitam buatan tangan Bernardaud berisi krim pertahanan seluler tertinggi dari Anggrek Hitam Andes.',
  },
  {
    brandSlug: 'guerlain-orchidee-imperiale',
    codePrefix: 'GO',
    name: 'Orchidée Impériale The Essence-in-Lotion',
    category: 'Essence',
    heroIngredient: '22% Orchid Essential Water Complex',
    basePriceIdr: 2350000,
    sizes: ['125 ml', '200 ml'],
    description: 'Esens dalam lotion selembut susu yang menghidrasi sepuluh lapisan permukaan epidermis secara intens.',
  },
  {
    brandSlug: 'guerlain-orchidee-imperiale',
    codePrefix: 'GO',
    name: 'Orchidée Impériale The Molecular Eye Cream',
    category: 'Eye Care',
    heroIngredient: 'Nano-Concentration™ Orchid Totum Eye Extract',
    basePriceIdr: 4950000,
    sizes: ['15 ml', '20 ml'],
    description: 'Krim kontur mata dan bibir berteknologi nano-droplet yang mengangkat sudut mata turun dengan pijatan giok.',
  },

  // 10. AUGUSTINUS BADER (5 Products)
  {
    brandSlug: 'augustinus-bader',
    codePrefix: 'AB',
    name: 'The Rich Cream with TFC8®',
    category: 'Cream',
    heroIngredient: 'TFC8® (Trigger Factor Complex) & Evening Primrose Oil',
    basePriceIdr: 3250000,
    sizes: ['30 ml', '50 ml', '100 ml'],
    isFeatured: true,
    description: 'Krim biomedis pemenang penghargaan dunia bebas parfum yang memandu pembaruan sel alami menggunakan asam amino TFC8®.',
  },
  {
    brandSlug: 'augustinus-bader',
    codePrefix: 'AB',
    name: 'The Cream Lightweight Cellular',
    category: 'Cream',
    heroIngredient: 'TFC8®, Aloe Vera & Stabilized Vitamin A/C/B5',
    basePriceIdr: 3250000,
    sizes: ['30 ml', '50 ml'],
    description: 'Emulsi hidrasi cepat serap berteknologi TFC8® yang ideal untuk iklim tropis lembap dan kulit kombinasi.',
  },
  {
    brandSlug: 'augustinus-bader',
    codePrefix: 'AB',
    name: 'The Retinol Serum Pure Renewal',
    category: 'Serum',
    heroIngredient: 'Pure Microbiome-Friendly Retinol & TFC8®',
    basePriceIdr: 3650000,
    sizes: ['15 ml', '30 ml'],
    description: 'Serum retinol murni tanpa kemerahan berkat sinergi TFC8® yang memperhalus garis dalam dan tekstur bekas jerawat.',
  },
  {
    brandSlug: 'augustinus-bader',
    codePrefix: 'AB',
    name: 'The Essence 3-in-1 Exfoliating Toner',
    category: 'Essence',
    heroIngredient: 'Phytic Acid, Salicylic Acid, Gluconolactone (PHA) & TFC8®',
    basePriceIdr: 1650000,
    sizes: ['100 ml', '150 ml'],
    description: 'Esens hibrida tiga fungsi (eksfoliator lembut, toner penyeimbang pori, dan pengunci kelembapan) bebas alkohol.',
  },
  {
    brandSlug: 'augustinus-bader',
    codePrefix: 'AB',
    name: 'The Eye Cream',
    category: 'Eye Care',
    heroIngredient: 'TFC8®, French Seaweed & Pennywort Extract',
    basePriceIdr: 3550000,
    sizes: ['15 ml', '30 ml'],
    description: 'Krim mata klinis tanpa pewangi yang meningkatkan kekencangan bawah mata dan meredakan sembap secara terukur.',
  },

  // 11. VALMONT & HELENA RUBINSTEIN (6 Products)
  {
    brandSlug: 'valmont-helena-rubinstein',
    codePrefix: 'VH',
    name: 'Valmont Prime Renewing Pack ("Happy Mask")',
    category: 'Mask',
    heroIngredient: 'Triple DNA, Liposome RNA & Peptide+ Cocktail',
    basePriceIdr: 4250000,
    sizes: ['50 ml', '75 ml'],
    isFeatured: true,
    description: 'Masker krim seluler terlaris dunia dari Swiss yang memberikan efek wajah segar bagai tidur 8 jam hanya dalam 15 menit.',
  },
  {
    brandSlug: 'valmont-helena-rubinstein',
    codePrefix: 'VH',
    name: "Valmont L'Elixir des Glaciers Votre Visage",
    category: 'Cream',
    heroIngredient: 'Swiss Glacier Spring Water, Sturgeon DNA & Alpine Herbs',
    basePriceIdr: 9650000,
    sizes: ['30 ml', '50 ml'],
    description: 'Krim ultra-eksklusif produksi terbatas dari air gletser murni Valais untuk efek lifting halus nan aristokrat.',
  },
  {
    brandSlug: 'valmont-helena-rubinstein',
    codePrefix: 'VH',
    name: 'Valmont Hydra3 Regenetic Serum',
    category: 'Serum',
    heroIngredient: 'PHA Hyaluronic Acid Precursor & DNA Liposomes',
    basePriceIdr: 3950000,
    sizes: ['30 ml', '50 ml'],
    description: 'Konsentrat pengaktif cadangan air tiga dimensi yang memulihkan kemampuan kulit memproduksi asam hialuronat sendiri.',
  },
  {
    brandSlug: 'valmont-helena-rubinstein',
    codePrefix: 'VH',
    name: 'Helena Rubinstein Re-Plasty Age Recovery Night Cream',
    category: 'Cream',
    heroIngredient: '30% Pro-Xylane™ Solution ("Black Bandage")',
    basePriceIdr: 6950000,
    sizes: ['50 ml', '100 ml'],
    isFeatured: true,
    description: 'Krim malam legendaris "Black Bandage" hasil kolaborasi Laclinic-Montreux dengan konsentrasi Pro-Xylane™ 30% tertinggi.',
  },
  {
    brandSlug: 'valmont-helena-rubinstein',
    codePrefix: 'VH',
    name: 'Helena Rubinstein Powercell Skinmunity Serum',
    category: 'Serum',
    heroIngredient: 'Native Samphire Vegetal Stem Cells',
    basePriceIdr: 3650000,
    sizes: ['50 ml', '75 ml'],
    description: 'Serum sel punca tumbuhan laut dalam flakon zamrud untuk memperkuat ketahanan kulit terhadap ritme hidup intens.',
  },
  {
    brandSlug: 'valmont-helena-rubinstein',
    codePrefix: 'VH',
    name: 'Helena Rubinstein Prodigy Cellglow Radiant Essence',
    category: 'Essence',
    heroIngredient: 'Supreme Edelweiss Cellular Extract (Swiss Alps)',
    basePriceIdr: 2850000,
    sizes: ['125 ml', '200 ml'],
    description: 'Esens embun bunga Edelweiss Alpen yang menyelimuti wajah dengan cahaya merah muda sehat dan hidrasi berlapis.',
  },
];

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function buildSeedProducts(): SeedProductDef[] {
  return RAW_72_CATALOG.map((item, idx) => {
    const brand = SEED_BRANDS.find((b) => b.slug === item.brandSlug)!;
    const slug = slugify(`${brand.name}-${item.name}`);
    const bpomSeq = String(240100101 + idx * 7);
    const bpomNumber = `NA26${bpomSeq}`;

    const imgFront = generateLuxuryBottleDataUrl(
      brand.slug,
      brand.name,
      item.name,
      item.category,
      'front'
    );
    const imgDetail = generateLuxuryBottleDataUrl(
      brand.slug,
      brand.name,
      item.name,
      item.category,
      'detail'
    );

    const multipliers = item.sizes.length === 3 ? [1, 1.62, 2.45] : [1, 1.55];
    const weights = item.sizes.length === 3 ? [180, 260, 380] : [200, 310];

    const variants: SeedVariantDef[] = item.sizes.map((sizeLabel, vIdx) => {
      const rawPrice = Math.round((item.basePriceIdr * multipliers[vIdx]) / 50000) * 50000;
      const stock =
        item.lowStockFirst && vIdx === 0
          ? 3 + (idx % 2)
          : 14 + ((idx * 3 + vIdx * 5) % 22);

      return {
        sizeLabel,
        sku: `${item.codePrefix}-${String(idx + 1).padStart(3, '0')}-V${vIdx + 1}`,
        priceIdr: rawPrice,
        stock,
        weightGram: weights[vIdx],
      };
    });

    return {
      brandSlug: item.brandSlug,
      name: item.name,
      slug,
      category: item.category,
      description: item.description,
      heroIngredient: item.heroIngredient,
      howToUse:
        'Aplikasikan pagi dan malam hari pada wajah serta leher yang telah dibersihkan. Hangatkan produk di ujung jari, lalu tekan perlahan mengikuti garis kontur rahang ke arah atas untuk penyerapan optimal.',
      bpomNumber,
      ratingAvg: Number((4.8 + (idx % 3) * 0.05).toFixed(2)),
      reviewCount: 24 + ((idx * 13) % 140),
      isFeatured: Boolean(item.isFeatured),
      images: [imgFront, imgDetail],
      variants,
    } as SeedProductDef & { images: string[] };
  });
}

export const SEED_VOUCHERS = [
  {
    code: 'LECLAT10',
    discountType: 'PERCENTAGE' as const,
    discountValue: 10,
    minPurchase: 3000000,
    maxDiscount: 2500000,
    isActive: true,
    expiresAt: '2027-12-31T23:59:59.000Z',
  },
  {
    code: 'WELCOME500K',
    discountType: 'FIXED' as const,
    discountValue: 500000,
    minPurchase: 4500000,
    maxDiscount: 500000,
    isActive: true,
    expiresAt: '2027-12-31T23:59:59.000Z',
  },
  {
    code: 'SCBDVIP',
    discountType: 'PERCENTAGE' as const,
    discountValue: 15,
    minPurchase: 10000000,
    maxDiscount: 5000000,
    isActive: true,
    expiresAt: '2027-12-31T23:59:59.000Z',
  },
];
