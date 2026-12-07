import { getIngredientDossier, Texture3DType } from '@/lib/ingredient-profiles';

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

function toDataUrl(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// SLIDE 1: Couture Hero Studio Bottle Portrait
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
  const bgTop = angle === 'front' ? '#FBF9F5' : '#F4EFE5';
  const bgBot = angle === 'front' ? '#ECE6DC' : '#E2D8C8';

  let vesselSvg = '';

  if (brandSlug === 'chanel-sublimage' && (category === 'Cream' || category === 'Mask')) {
    vesselSvg = `
      <ellipse cx="200" cy="348" rx="92" ry="13" fill="#1A1816" opacity="0.14"/>
      <rect x="108" y="138" width="184" height="42" rx="6" fill="#1A1816"/>
      <rect x="116" y="144" width="28" height="30" rx="3" fill="#FFFFFF" opacity="0.14"/>
      <rect x="112" y="180" width="176" height="9" fill="#C5A059"/>
      <rect x="102" y="189" width="196" height="150" rx="10" fill="${pal.primary}" stroke="#D8C8A7" stroke-width="2"/>
      <rect x="122" y="206" width="156" height="114" rx="8" fill="#DFC48E" opacity="0.72"/>
      <rect x="112" y="198" width="14" height="132" rx="6" fill="#FFFFFF" opacity="0.45"/>
      <rect x="132" y="236" width="136" height="58" rx="4" fill="#FAF8F5" opacity="0.92" stroke="#C5A059" stroke-width="0.9"/>
      <text x="200" y="259" text-anchor="middle" font-family="Georgia, serif" font-size="10.5" font-weight="600" letter-spacing="2.4" fill="#1A1816">${upperBrand}</text>
      <text x="200" y="278" text-anchor="middle" font-family="system-ui, sans-serif" font-size="8.5" fill="#6E675F">${shortName}</text>
    `;
  } else if (brandSlug === 'sulwhasoo' && (category === 'Cream' || category === 'Mask')) {
    vesselSvg = `
      <ellipse cx="200" cy="348" rx="86" ry="12" fill="#1A1816" opacity="0.14"/>
      <rect x="128" y="134" width="144" height="44" rx="14" fill="url(#capGrad)" stroke="#C5A059" stroke-width="1"/>
      <rect x="134" y="176" width="132" height="8" fill="#C5A059"/>
      <ellipse cx="200" cy="258" rx="98" ry="78" fill="url(#bodyGrad)"/>
      <ellipse cx="158" cy="240" rx="18" ry="44" fill="#FFFFFF" opacity="0.24"/>
      <rect x="148" y="330" width="104" height="14" rx="6" fill="${pal.secondary}"/>
      <text x="200" y="254" text-anchor="middle" font-family="Georgia, serif" font-size="12" font-weight="600" letter-spacing="2.6" fill="#FFFFFF">${upperBrand}</text>
      <text x="200" y="274" text-anchor="middle" font-family="system-ui, sans-serif" font-size="8.5" fill="#FAF8F5" opacity="0.9">${shortName}</text>
    `;
  } else if (category === 'Cream' || category === 'Mask') {
    vesselSvg = `
      <ellipse cx="200" cy="348" rx="95" ry="14" fill="#1A1816" opacity="0.13"/>
      <rect x="108" y="136" width="184" height="48" rx="10" fill="url(#capGrad)" stroke="${pal.accent}" stroke-width="1.2"/>
      <rect x="114" y="182" width="172" height="11" fill="${pal.accent}"/>
      <rect x="102" y="192" width="196" height="148" rx="26" fill="url(#bodyGrad)"/>
      <rect x="118" y="204" width="18" height="122" rx="9" fill="#FFFFFF" opacity="0.32"/>
      <rect x="124" y="236" width="152" height="64" rx="8" fill="${pal.secondary}" opacity="0.18" stroke="${pal.accent}" stroke-width="0.7"/>
      <text x="200" y="262" text-anchor="middle" font-family="Georgia, serif" font-size="11" font-weight="600" letter-spacing="2.5" fill="${pal.labelInk}">${upperBrand}</text>
      <text x="200" y="282" text-anchor="middle" font-family="system-ui, sans-serif" font-size="9" letter-spacing="0.5" fill="${pal.labelInk}" opacity="0.88">${shortName}</text>
    `;
  } else if (category === 'Eye Care') {
    vesselSvg = `
      <ellipse cx="200" cy="346" rx="72" ry="12" fill="#1A1816" opacity="0.13"/>
      <rect x="142" y="146" width="116" height="54" rx="12" fill="url(#capGrad)" stroke="${pal.accent}" stroke-width="1.2"/>
      <rect x="146" y="198" width="108" height="9" fill="${pal.accent}"/>
      <rect x="134" y="206" width="132" height="132" rx="22" fill="url(#bodyGrad)"/>
      <rect x="148" y="216" width="14" height="108" rx="7" fill="#FFFFFF" opacity="0.34"/>
      <text x="200" y="266" text-anchor="middle" font-family="Georgia, serif" font-size="9.5" font-weight="600" letter-spacing="2" fill="${pal.labelInk}">${upperBrand}</text>
      <text x="200" y="284" text-anchor="middle" font-family="system-ui, sans-serif" font-size="8.2" fill="${pal.labelInk}" opacity="0.88">${shortName}</text>
    `;
  } else if (category === 'Cleanser') {
    vesselSvg = `
      <ellipse cx="200" cy="354" rx="68" ry="12" fill="#1A1816" opacity="0.12"/>
      <path d="M150 96 L250 96 L238 298 L162 298 Z" fill="url(#bodyGrad)"/>
      <rect x="164" y="298" width="72" height="46" rx="8" fill="url(#capGrad)" stroke="${pal.accent}" stroke-width="1"/>
      <rect x="150" y="94" width="100" height="10" rx="4" fill="${pal.accent}"/>
      <text x="200" y="185" text-anchor="middle" font-family="Georgia, serif" font-size="10" font-weight="600" letter-spacing="2.2" fill="${pal.labelInk}">${upperBrand}</text>
      <text x="200" y="205" text-anchor="middle" font-family="system-ui, sans-serif" font-size="8.5" fill="${pal.labelInk}" opacity="0.86">${shortName}</text>
    `;
  } else {
    const width = category === 'Essence' || category === 'Lotion' ? 116 : 98;
    const x = 200 - width / 2;
    const rosePearls =
      brandSlug === 'dior-prestige' || brandSlug === 'la-prairie'
        ? `<g fill="#E6B86E" opacity="0.65">
             <circle cx="176" cy="176" r="5"/><circle cx="212" cy="188" r="4.5"/>
             <circle cx="188" cy="204" r="5.5"/><circle cx="222" cy="212" r="4"/>
             <circle cx="174" cy="296" r="5"/><circle cx="208" cy="312" r="5"/>
             <circle cx="224" cy="292" r="4.5"/><circle cx="192" cy="322" r="4"/>
           </g>`
        : '';
    vesselSvg = `
      <ellipse cx="200" cy="354" rx="74" ry="12" fill="#1A1816" opacity="0.14"/>
      <rect x="170" y="68" width="60" height="54" rx="8" fill="url(#capGrad)" stroke="${pal.accent}" stroke-width="1.1"/>
      <rect x="166" y="120" width="68" height="12" fill="${pal.accent}"/>
      <rect x="${x}" y="132" width="${width}" height="214" rx="18" fill="url(#bodyGrad)"/>
      ${rosePearls}
      <rect x="${x + 12}" y="144" width="13" height="186" rx="6.5" fill="#FFFFFF" opacity="0.36"/>
      <rect x="${x}" y="224" width="${width}" height="60" fill="${pal.secondary}" opacity="0.24"/>
      <text x="200" y="250" text-anchor="middle" font-family="Georgia, serif" font-size="9.5" font-weight="600" letter-spacing="2" fill="${pal.labelInk}">${upperBrand}</text>
      <text x="200" y="268" text-anchor="middle" font-family="system-ui, sans-serif" font-size="8.2" fill="${pal.labelInk}" opacity="0.9">${shortName}</text>
    `;
  }

  return toDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 420" fill="none">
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
  </svg>`);
}

// SLIDE 2: Bespoke Macro Texture Swatch Photo
function generateTextureSwatchSlide(
  brandName: string,
  textureType: Texture3DType,
  textureTitle: string,
  colorHex: string,
  accentHex: string
): string {
  let macroArt = '';

  if (textureType === 'watery-essence') {
    macroArt = `
      <circle cx="200" cy="196" r="118" fill="#FFFFFF" opacity="0.72" stroke="#D5E3EE" stroke-width="2"/>
      <circle cx="200" cy="196" r="92" fill="none" stroke="${accentHex}" stroke-width="2.5" opacity="0.8"/>
      <circle cx="200" cy="196" r="64" fill="none" stroke="${accentHex}" stroke-width="2" opacity="0.7"/>
      <circle cx="200" cy="196" r="34" fill="#FFFFFF" opacity="0.85" stroke="#C5A059" stroke-width="1"/>
      <circle cx="132" cy="146" r="12" fill="#FFFFFF" opacity="0.9"/>
      <circle cx="268" cy="238" r="16" fill="#FFFFFF" opacity="0.85"/>
      <circle cx="255" cy="140" r="8" fill="#FFFFFF" opacity="0.9"/>
    `;
  } else if (textureType === 'micro-pearl-serum') {
    const beads = Array.from({ length: 24 })
      .map((_, i) => {
        const a = (i / 24) * Math.PI * 2 * 2.2;
        const r = 18 + (i % 6) * 14;
        const cx = 200 + Math.cos(a) * r;
        const cy = 196 + Math.sin(a) * r;
        const rad = 6 + (i % 3) * 2.5;
        return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${rad}" fill="${accentHex}" stroke="#FFFFFF" stroke-width="1.2" opacity="0.92"/>`;
      })
      .join('');
    macroArt = `
      <ellipse cx="200" cy="196" rx="116" ry="96" fill="${colorHex}" stroke="#FFFFFF" stroke-width="3" opacity="0.9"/>
      ${beads}
      <path d="M135 162 Q175 128 242 150" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" opacity="0.5"/>
    `;
  } else if (textureType === 'golden-oil') {
    macroArt = `
      <ellipse cx="200" cy="200" rx="114" ry="86" fill="${colorHex}" opacity="0.88"/>
      <ellipse cx="182" cy="186" rx="76" ry="54" fill="${accentHex}" opacity="0.5"/>
      <circle cx="290" cy="140" r="22" fill="${colorHex}" stroke="#FFF7DF" stroke-width="2"/>
      <circle cx="114" cy="252" r="16" fill="${colorHex}" stroke="#FFF7DF" stroke-width="2"/>
      <path d="M138 178 Q194 142 252 178" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity="0.65"/>
    `;
  } else if (textureType === 'silk-foam') {
    const bubbles = Array.from({ length: 28 })
      .map((_, i) => {
        const cx = 130 + ((i * 37) % 145);
        const cy = 130 + ((i * 29) % 130);
        const r = 16 + (i % 4) * 7;
        return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFFFFF" stroke="#DCE5EC" stroke-width="1.2" opacity="0.95"/>`;
      })
      .join('');
    macroArt = `${bubbles}`;
  } else if (textureType === 'eye-cryo-gel') {
    macroArt = `
      <ellipse cx="176" cy="208" rx="76" ry="52" fill="${colorHex}" stroke="#FFFFFF" stroke-width="2.5"/>
      <path d="M134 196 Q172 174 214 196" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity="0.75"/>
      <rect x="210" y="132" width="18" height="148" rx="9" transform="rotate(34 219 206)" fill="#D4D8DF" stroke="#8F97A5" stroke-width="1.2"/>
      <circle cx="258" cy="148" r="16" fill="#E6EAEF" stroke="#C5A059" stroke-width="2"/>
    `;
  } else {
    // Rich Balm or Velvet Mask whipped swatch wave
    macroArt = `
      <path d="M84 236 C96 156, 178 122, 248 142 C308 158, 326 214, 286 254 C242 296, 134 294, 84 236 Z" fill="${colorHex}" stroke="#E6DDD0" stroke-width="2"/>
      <path d="M114 226 C144 174, 224 162, 274 202 C252 248, 168 264, 114 226 Z" fill="#FFFFFF" opacity="0.58"/>
      <path d="M142 206 C176 178, 226 184, 244 208" stroke="${accentHex}" stroke-width="4" stroke-linecap="round" opacity="0.55"/>
    `;
  }

  return toDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 420" fill="none">
    <rect width="400" height="420" fill="#F7F4EE"/>
    <circle cx="200" cy="196" r="144" fill="#FFFFFF" stroke="#E6E0D6" stroke-width="1.5"/>
    <circle cx="200" cy="196" r="134" fill="none" stroke="#C5A059" stroke-width="0.8" stroke-dasharray="3 4"/>
    ${macroArt}
    <text x="200" y="366" text-anchor="middle" font-family="Georgia, serif" font-size="14" font-weight="600" fill="#1A1816">${escapeXml(textureTitle.slice(0, 34))}</text>
    <text x="200" y="388" text-anchor="middle" font-family="system-ui, sans-serif" font-size="9" letter-spacing="2.4" fill="#6E675F">${escapeXml(brandName.toUpperCase())} • SENSORY TEXTURE</text>
  </svg>`);
}

// SLIDE 3: Bio-Active Molecular Ingredient Blueprint
function generateIngredientsBlueprintSlide(
  brandName: string,
  heroIngredient: string,
  phRange: string,
  fragranceStatus: string,
  actives: string[]
): string {
  const rows = actives
    .slice(0, 3)
    .map(
      (a, idx) => `
      <rect x="44" y="${156 + idx * 54}" width="312" height="42" rx="12" fill="#FFFFFF" stroke="#E6E0D6"/>
      <circle cx="66" cy="${177 + idx * 54}" r="6" fill="#C5A059"/>
      <text x="82" y="${181 + idx * 54}" font-family="system-ui, sans-serif" font-size="10.5" font-weight="600" fill="#1A1816">${escapeXml(a.slice(0, 42))}</text>
    `
    )
    .join('');

  return toDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 420" fill="none">
    <rect width="400" height="420" fill="#FAF8F5"/>
    <rect x="24" y="24" width="352" height="372" rx="24" fill="#F4F0EA" stroke="#E6E0D6"/>
    <text x="200" y="64" text-anchor="middle" font-family="system-ui, sans-serif" font-size="9.5" font-weight="700" letter-spacing="3" fill="#C5A059">CLINICAL ACTIVE BLUEPRINT</text>
    <text x="200" y="96" text-anchor="middle" font-family="Georgia, serif" font-size="20" font-weight="600" fill="#1A1816">${escapeXml(brandName)}</text>
    <text x="200" y="124" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10.5" fill="#6E675F">${escapeXml(heroIngredient.slice(0, 48))}</text>
    ${rows}
    <rect x="44" y="328" width="150" height="40" rx="12" fill="#1A1816"/>
    <text x="119" y="352" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10" font-weight="700" fill="#C5A059">${escapeXml(phRange.slice(0, 18))}</text>
    <rect x="206" y="328" width="150" height="40" rx="12" fill="#FFFFFF" stroke="#C5A059"/>
    <text x="281" y="352" text-anchor="middle" font-family="system-ui, sans-serif" font-size="9.5" font-weight="600" fill="#1A1816">${escapeXml(fragranceStatus.slice(0, 22))}</text>
  </svg>`);
}

// SLIDE 4: Application Ritual & Facial Contour Massage Map
function generateRitualContourSlide(brandName: string, category: string): string {
  return toDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 420" fill="none">
    <rect width="400" height="420" fill="#1A1816"/>
    <text x="200" y="54" text-anchor="middle" font-family="system-ui, sans-serif" font-size="9.5" font-weight="700" letter-spacing="3" fill="#C5A059">ATELIER APPLICATION RITUAL</text>
    <text x="200" y="82" text-anchor="middle" font-family="Georgia, serif" font-size="21" fill="#FAF8F5">${escapeXml(brandName)} • ${escapeXml(category)}</text>
    <path d="M200 108 C148 108, 122 152, 125 206 C128 262, 156 308, 200 326 C244 308, 272 262, 275 206 C278 152, 252 108, 200 108 Z" stroke="#FAF8F5" stroke-opacity="0.35" stroke-width="1.5" stroke-dasharray="4 4"/>
    <path d="M192 316 Q156 296 138 250" stroke="#C5A059" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M208 316 Q244 296 262 250" stroke="#C5A059" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M182 240 Q152 228 136 202" stroke="#C5A059" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M218 240 Q248 228 264 202" stroke="#C5A059" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="200" cy="318" r="4.5" fill="#C5A059"/>
    <circle cx="138" cy="248" r="4.5" fill="#C5A059"/>
    <circle cx="262" cy="248" r="4.5" fill="#C5A059"/>
    <text x="200" y="366" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10.5" fill="#FAF8F5" opacity="0.88">Tekan lembut &amp; angkat ke atas menyusuri garis rahang (AM / PM)</text>
    <text x="200" y="388" text-anchor="middle" font-family="system-ui, sans-serif" font-size="9" letter-spacing="2" fill="#C5A059">SCULPTING CONTOUR GESTURE</text>
  </svg>`);
}

// SLIDE 5: Atelier Gift Packaging & BPOM Authenticity Seal
function generatePackagingCertificateSlide(
  brandName: string,
  bpomNumber: string,
  sku: string
): string {
  return toDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 420" fill="none">
    <rect width="400" height="420" fill="#F6F2EB"/>
    <rect x="64" y="74" width="272" height="222" rx="16" fill="#FFFFFF" stroke="#E6E0D6" stroke-width="2"/>
    <rect x="188" y="74" width="24" height="222" fill="#C5A059" opacity="0.88"/>
    <rect x="64" y="172" width="272" height="24" fill="#C5A059" opacity="0.88"/>
    <circle cx="200" cy="184" r="34" fill="#1A1816" stroke="#C5A059" stroke-width="2"/>
    <text x="200" y="188" text-anchor="middle" font-family="Georgia, serif" font-size="13" font-weight="600" letter-spacing="2" fill="#FAF8F5">L'ÉCLAT</text>
    <rect x="52" y="318" width="296" height="66" rx="16" fill="#1A1816"/>
    <text x="200" y="344" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10" font-weight="700" letter-spacing="2" fill="#C5A059">100% BPOM AUTHENTIC • COLD-CHAIN 18°C</text>
    <text x="200" y="366" text-anchor="middle" font-family="monospace" font-size="10.5" fill="#FAF8F5">${escapeXml(brandName.toUpperCase())} • ${escapeXml(bpomNumber)} • ${escapeXml(sku)}</text>
  </svg>`);
}

export function buildFullProductGallery(input: {
  brandSlug: string;
  brandName: string;
  productName: string;
  category: ProductCategory;
  heroIngredient: string;
  bpomNumber: string;
  sku: string;
  existingImages?: string[];
}): { url: string; caption: string }[] {
  const dossier = getIngredientDossier({
    brandSlug: input.brandSlug,
    name: input.productName,
    category: input.category,
    heroIngredient: input.heroIngredient,
  });

  const primaryCustom = input.existingImages?.find(
    (img) => img && !img.startsWith('data:image/svg+xml')
  );

  const slide1 =
    primaryCustom ??
    generateLuxuryBottleDataUrl(
      input.brandSlug,
      input.brandName,
      input.productName,
      input.category,
      'front'
    );

  const slide2 = generateTextureSwatchSlide(
    input.brandName,
    dossier.textureType,
    dossier.textureTitle,
    dossier.textureColorHex,
    dossier.textureAccentHex
  );

  const slide3 = generateIngredientsBlueprintSlide(
    input.brandName,
    input.heroIngredient,
    dossier.phRange,
    dossier.fragranceStatus,
    dossier.keyActives.map((a) => a.name)
  );

  const slide4 = generateRitualContourSlide(input.brandName, input.category);

  const slide5 = generatePackagingCertificateSlide(
    input.brandName,
    input.bpomNumber,
    input.sku
  );

  return [
    { url: slide1, caption: 'Tampak Utama Botol Studio' },
    { url: slide2, caption: `Makro Tekstur — ${dossier.textureTitle}` },
    { url: slide3, caption: 'Blueprint Bahan Aktif & pH Klinis' },
    { url: slide4, caption: 'Panduan Pijat Kontur Wajah' },
    { url: slide5, caption: 'Kotak Hadiah Sutra & Sertifikat BPOM' },
  ];
}
