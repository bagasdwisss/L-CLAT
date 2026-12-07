export type ProductCategory =
  | 'Cream'
  | 'Serum'
  | 'Essence'
  | 'Eye Care'
  | 'Cleanser'
  | 'Mask'
  | 'Lotion';

interface MaisonPalette {
  primary: string;
  secondary: string;
  cap: string;
  accent: string;
  labelInk: string;
}

const MAISON_PALETTES: Record<string, MaisonPalette> = {
  'la-mer': {
    primary: '#F5F2EB',
    secondary: '#1B4D3E',
    cap: '#C9A86A',
    accent: '#1B4D3E',
    labelInk: '#1A1816',
  },
  'la-prairie': {
    primary: '#163068',
    secondary: '#0D1E42',
    cap: '#D5DAE2',
    accent: '#C5A059',
    labelInk: '#FFFFFF',
  },
  'cle-de-peau-beaute': {
    primary: '#E6CC99',
    secondary: '#1D2238',
    cap: '#D4AF63',
    accent: '#C5A059',
    labelInk: '#1A1816',
  },
  'dior-prestige': {
    primary: '#F2CED4',
    secondary: '#DFABB4',
    cap: '#D5B065',
    accent: '#C5A059',
    labelInk: '#1A1816',
  },
  'chanel-sublimage': {
    primary: '#EADAC0',
    secondary: '#1A1816',
    cap: '#1A1816',
    accent: '#C5A059',
    labelInk: '#1A1816',
  },
  sulwhasoo: {
    primary: '#D4883A',
    secondary: '#9E5816',
    cap: '#E5C687',
    accent: '#C5A059',
    labelInk: '#FFFFFF',
  },
  'sk-ii': {
    primary: '#EFECE6',
    secondary: '#991B24',
    cap: '#D1D4DA',
    accent: '#991B24',
    labelInk: '#1A1816',
  },
  'sisley-paris': {
    primary: '#F6F3EE',
    secondary: '#4A2033',
    cap: '#D8B76E',
    accent: '#4A2033',
    labelInk: '#1A1816',
  },
  'guerlain-orchidee-imperiale': {
    primary: '#182449',
    secondary: '#0F1731',
    cap: '#D4AF5A',
    accent: '#D4AF5A',
    labelInk: '#FAF8F5',
  },
  'augustinus-bader': {
    primary: '#163567',
    secondary: '#B87844',
    cap: '#C2804A',
    accent: '#C2804A',
    labelInk: '#FFFFFF',
  },
  'valmont-helena-rubinstein': {
    primary: '#F3F1EC',
    secondary: '#1E4637',
    cap: '#1A1816',
    accent: '#C5A059',
    labelInk: '#1A1816',
  },
};

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function generateLuxuryBottleDataUrl(
  brandSlug: string,
  brandName: string,
  productName: string,
  category: ProductCategory,
  angle: 'front' | 'detail' = 'front'
): string {
  const pal = MAISON_PALETTES[brandSlug] ?? MAISON_PALETTES['la-mer'];
  const upperBrand = escapeXml(brandName.toUpperCase().slice(0, 22));
  const shortName = escapeXml(
    productName.length > 26 ? productName.slice(0, 25) + '…' : productName
  );
  const bgTop = angle === 'front' ? '#FBF9F5' : '#F5F0E6';
  const bgBot = angle === 'front' ? '#ECE6DC' : '#E3DACB';

  let vesselSvg = '';

  if (category === 'Cream' || category === 'Mask') {
    // Couture Wide Luxury Jar
    vesselSvg = `
      <ellipse cx="200" cy="348" rx="95" ry="14" fill="#1A1816" opacity="0.13"/>
      <rect x="108" y="136" width="184" height="48" rx="10" fill="url(#capGrad)" stroke="${pal.accent}" stroke-width="1.2"/>
      <rect x="114" y="182" width="172" height="11" fill="${pal.accent}"/>
      <rect x="102" y="192" width="196" height="148" rx="24" fill="url(#bodyGrad)"/>
      <rect x="118" y="204" width="18" height="122" rx="9" fill="#FFFFFF" opacity="0.32"/>
      <rect x="126" y="242" width="148" height="58" rx="8" fill="${pal.secondary}" opacity="0.16"/>
      <text x="200" y="266" text-anchor="middle" font-family="Georgia, serif" font-size="11" font-weight="600" letter-spacing="2.5" fill="${pal.labelInk}">${upperBrand}</text>
      <text x="200" y="285" text-anchor="middle" font-family="system-ui, sans-serif" font-size="9.5" letter-spacing="0.6" fill="${pal.labelInk}" opacity="0.88">${shortName}</text>
    `;
  } else if (category === 'Eye Care') {
    // Petite Sculpted Eye Concentrate Jar / Wand
    vesselSvg = `
      <ellipse cx="200" cy="346" rx="72" ry="12" fill="#1A1816" opacity="0.13"/>
      <rect x="142" y="146" width="116" height="54" rx="12" fill="url(#capGrad)" stroke="${pal.accent}" stroke-width="1.2"/>
      <rect x="146" y="198" width="108" height="9" fill="${pal.accent}"/>
      <rect x="134" y="206" width="132" height="132" rx="22" fill="url(#bodyGrad)"/>
      <rect x="148" y="216" width="14" height="108" rx="7" fill="#FFFFFF" opacity="0.34"/>
      <text x="200" y="268" text-anchor="middle" font-family="Georgia, serif" font-size="9.5" font-weight="600" letter-spacing="2" fill="${pal.labelInk}">${upperBrand}</text>
      <text x="200" y="286" text-anchor="middle" font-family="system-ui, sans-serif" font-size="8.5" fill="${pal.labelInk}" opacity="0.88">${shortName}</text>
    `;
  } else if (category === 'Cleanser') {
    // Sleek Couture Pump / Tube Cleanser
    vesselSvg = `
      <ellipse cx="200" cy="354" rx="68" ry="12" fill="#1A1816" opacity="0.12"/>
      <path d="M150 96 L250 96 L238 298 L162 298 Z" rx="14" fill="url(#bodyGrad)"/>
      <rect x="164" y="298" width="72" height="46" rx="8" fill="url(#capGrad)" stroke="${pal.accent}" stroke-width="1"/>
      <rect x="150" y="94" width="100" height="10" rx="4" fill="${pal.accent}"/>
      <text x="200" y="185" text-anchor="middle" font-family="Georgia, serif" font-size="10" font-weight="600" letter-spacing="2.2" fill="${pal.labelInk}">${upperBrand}</text>
      <text x="200" y="205" text-anchor="middle" font-family="system-ui, sans-serif" font-size="8.5" fill="${pal.labelInk}" opacity="0.86">${shortName}</text>
    `;
  } else {
    // Tall Haute Flacon for Serum, Essence, Lotion
    const width = category === 'Essence' || category === 'Lotion' ? 116 : 98;
    const x = 200 - width / 2;
    vesselSvg = `
      <ellipse cx="200" cy="354" rx="74" ry="12" fill="#1A1816" opacity="0.14"/>
      <rect x="170" y="68" width="60" height="54" rx="8" fill="url(#capGrad)" stroke="${pal.accent}" stroke-width="1.1"/>
      <rect x="166" y="120" width="68" height="12" fill="${pal.accent}"/>
      <rect x="${x}" y="132" width="${width}" height="214" rx="18" fill="url(#bodyGrad)"/>
      <rect x="${x + 12}" y="144" width="13" height="186" rx="6.5" fill="#FFFFFF" opacity="0.36"/>
      <rect x="${x}" y="226" width="${width}" height="56" fill="${pal.secondary}" opacity="0.22"/>
      <text x="200" y="250" text-anchor="middle" font-family="Georgia, serif" font-size="9.5" font-weight="600" letter-spacing="2" fill="${pal.labelInk}">${upperBrand}</text>
      <text x="200" y="268" text-anchor="middle" font-family="system-ui, sans-serif" font-size="8.2" fill="${pal.labelInk}" opacity="0.9">${shortName}</text>
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 420" fill="none">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${bgTop}"/>
        <stop offset="100%" stop-color="${bgBot}"/>
      </linearGradient>
      <linearGradient id="bodyGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${pal.primary}"/>
        <stop offset="68%" stop-color="${pal.primary}"/>
        <stop offset="100%" stop-color="${pal.secondary}"/>
      </linearGradient>
      <linearGradient id="capGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="${pal.cap}"/>
        <stop offset="50%" stop-color="#FFFDF8"/>
        <stop offset="100%" stop-color="${pal.cap}"/>
      </linearGradient>
    </defs>
    <rect width="400" height="420" fill="url(#bg)"/>
    <circle cx="200" cy="195" r="145" fill="#FFFFFF" opacity="0.55"/>
    ${vesselSvg}
    <text x="200" y="394" text-anchor="middle" font-family="system-ui, sans-serif" font-size="9" letter-spacing="3" fill="#6E675F">L'ÉCLAT ATELIER • ${escapeXml(category.toUpperCase())}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
