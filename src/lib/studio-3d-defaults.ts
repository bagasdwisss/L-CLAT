import { getIngredientDossier } from '@/lib/ingredient-profiles';
import type { BottleSilhouette3D, Studio3DConfig } from '@/types/ecommerce';

const DEFAULT_BRAND_VISUALS: Record<
  string,
  Omit<Studio3DConfig, 'silhouette' | 'textureType'>
> = {
  'la-mer': {
    bodyColor: '#F5F2EA',
    innerColor: '#E5EFE9',
    capColor: '#D4B26A',
    accentColor: '#1B4D3E',
    labelBg: '#F9F7F2',
    labelInk: '#1A1816',
    labelBorder: '#1B4D3E',
    monogram: 'LM',
    countryLabel: 'NEW YORK • MARINE BIO-FERMENT',
    glassy: false,
  },
  'la-prairie': {
    bodyColor: '#132C63',
    innerColor: '#0A193B',
    capColor: '#D6DBE3',
    accentColor: '#C5A059',
    labelBg: '#0E224F',
    labelInk: '#F5F7FA',
    labelBorder: '#C9D0DB',
    monogram: 'LP',
    countryLabel: 'SWITZERLAND • CELLULAR SCIENCE',
    glassy: true,
    pearlsColor: '#E5C068',
  },
  'cle-de-peau-beaute': {
    bodyColor: '#E6CB97',
    innerColor: '#C59A4B',
    capColor: '#DFC078',
    accentColor: '#1E243B',
    labelBg: '#1C2238',
    labelInk: '#F4DFB0',
    labelBorder: '#D4AF5A',
    monogram: 'CdP',
    countryLabel: 'TOKYO • RADIANCE INTELLIGENCE',
    glassy: true,
  },
  'dior-prestige': {
    bodyColor: '#F4D2D8',
    innerColor: '#E9B1BC',
    capColor: '#D9B66C',
    accentColor: '#C5A059',
    labelBg: '#FBF5F6',
    labelInk: '#1A1816',
    labelBorder: '#C5A059',
    monogram: 'CD',
    countryLabel: 'PARIS • ROSE DE GRANVILLE',
    glassy: true,
    pearlsColor: '#E8B372',
  },
  'chanel-sublimage': {
    bodyColor: '#EFE4CE',
    innerColor: '#DFC48A',
    capColor: '#151413',
    accentColor: '#C5A059',
    labelBg: '#FAF7F0',
    labelInk: '#1A1816',
    labelBorder: '#1A1816',
    monogram: 'CS',
    countryLabel: 'PARIS • VANILLA PLANIFOLIA',
    glassy: true,
  },
  sulwhasoo: {
    bodyColor: '#D58735',
    innerColor: '#A85C16',
    capColor: '#E7C785',
    accentColor: '#C5A059',
    labelBg: '#9F5818',
    labelInk: '#FDF7EC',
    labelBorder: '#E7C785',
    monogram: 'SW',
    countryLabel: 'SEOUL • HERITAGE GINSENG',
    glassy: true,
  },
  'sk-ii': {
    bodyColor: '#F0EDE7',
    innerColor: '#E8ECEE',
    capColor: '#D2D6DC',
    accentColor: '#991B24',
    labelBg: '#FAF8F5',
    labelInk: '#991B24',
    labelBorder: '#991B24',
    monogram: 'SK-II',
    countryLabel: 'KYOTO • PITERA™ ESSENCE',
    glassy: true,
  },
  'sisley-paris': {
    bodyColor: '#F3EEE7',
    innerColor: '#4E1F34',
    capColor: '#D6B46A',
    accentColor: '#4E1F34',
    labelBg: '#FAF7F4',
    labelInk: '#3D1829',
    labelBorder: '#C5A059',
    monogram: 'SP',
    countryLabel: 'PARIS • PHYTO-COSMETOLOGY',
    glassy: false,
  },
  'guerlain-orchidee-imperiale': {
    bodyColor: '#162246',
    innerColor: '#0C142B',
    capColor: '#D6B159',
    accentColor: '#D6B159',
    labelBg: '#121D3D',
    labelInk: '#F6E7C3',
    labelBorder: '#D6B159',
    monogram: 'G',
    countryLabel: 'PARIS • ORCHIDÉE IMPÉRIALE',
    glassy: true,
  },
  'augustinus-bader': {
    bodyColor: '#143366',
    innerColor: '#0E244A',
    capColor: '#C07C47',
    accentColor: '#C07C47',
    labelBg: '#143366',
    labelInk: '#FAF8F5',
    labelBorder: '#C07C47',
    monogram: 'AB',
    countryLabel: 'GERMANY • TFC8® BIOMEDICAL',
    glassy: false,
  },
  'valmont-helena-rubinstein': {
    bodyColor: '#F3F1EC',
    innerColor: '#1D4435',
    capColor: '#1A1816',
    accentColor: '#C5A059',
    labelBg: '#FAF8F5',
    labelInk: '#1A1816',
    labelBorder: '#1D4435',
    monogram: 'VH',
    countryLabel: 'SWITZERLAND • CELLULAR CLINIC',
    glassy: false,
  },
};

export function resolveDefaultStudio3DConfig(input: {
  brandSlug: string;
  name: string;
  category: string;
  heroIngredient: string;
}): Studio3DConfig {
  const base = DEFAULT_BRAND_VISUALS[input.brandSlug] ?? DEFAULT_BRAND_VISUALS['la-mer'];
  const dossier = getIngredientDossier(input);
  const lower = input.name.toLowerCase();
  const isJar = input.category === 'Cream' || input.category === 'Mask';
  const isDarkBandage = lower.includes('re-plasty') || lower.includes('black the cream');

  let silhouette: BottleSilhouette3D = 'couture-flacon';
  if (isJar && input.brandSlug === 'chanel-sublimage') silhouette = 'double-wall-cube';
  else if (isJar && input.brandSlug === 'sulwhasoo') silhouette = 'moon-jar';
  else if (isJar && input.brandSlug === 'guerlain-orchidee-imperiale') silhouette = 'pebble-jar';
  else if (isJar) silhouette = 'tapered-jar';
  else if (input.category === 'Eye Care') silhouette = 'eye-jar';
  else if (input.category === 'Cleanser') silhouette = 'cleanser-tube';
  else if (input.brandSlug === 'cle-de-peau-beaute') silhouette = 'diamond-prism';
  else if (input.brandSlug === 'augustinus-bader') silhouette = 'column-pump';
  else if (input.brandSlug === 'la-mer' && input.category === 'Serum') silhouette = 'emerald-dropper';

  return {
    ...base,
    bodyColor: isDarkBandage ? '#191817' : base.bodyColor,
    labelBg: isDarkBandage ? '#181716' : base.labelBg,
    labelInk: isDarkBandage ? '#F5E7C6' : base.labelInk,
    labelBorder: isDarkBandage ? '#C5A059' : base.labelBorder,
    silhouette,
    textureType: dossier.textureType,
  };
}
