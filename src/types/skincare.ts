export type Language = 'id' | 'en';

export type BrandId =
  | 'la-mer'
  | 'la-prairie'
  | 'cle-de-peau'
  | 'dior-prestige'
  | 'chanel-sublimage'
  | 'sulwhasoo'
  | 'sk-ii';

export type ContourCategory =
  | 'lifting'
  | 'barrier'
  | 'brightening'
  | 'anti-aging'
  | 'calming';

export type VesselShape =
  | 'ceramic-jar'
  | 'caviar-jar'
  | 'faceted-serum'
  | 'rose-flacon'
  | 'square-jar'
  | 'ginseng-jar'
  | 'crystal-essence'
  | 'dropper-elixir';

export type ActiveGroup =
  | 'retinol'
  | 'aha-bha'
  | 'ferment'
  | 'peptide-caviar'
  | 'marine-broth'
  | 'rose-lipid'
  | 'ginseng-saponin'
  | 'niacinamide-bright';

export type RitualSlot = 'essence' | 'serum' | 'elixir' | 'cream';

export interface BilingualText {
  id: string;
  en: string;
}

export interface VesselConfig {
  shape: VesselShape;
  bodyColor: string;
  secondaryColor: string;
  capColor: string;
  accentColor: string;
  glassOpacity: number;
  roughness: number;
  metalness: number;
  textureSwirlColor: string;
}

export interface ClinicalBenefit {
  title: BilingualText;
  detail: BilingualText;
}

export interface RiskMatrix {
  comedogenicLevel: 1 | 2 | 3 | 4; // 1 = non-comedogenic, 4 = rich occlusive
  comedogenicNote: BilingualText;
  hasFragrance: boolean;
  fragranceNote: BilingualText;
  purgingOrFermentRisk: 'none' | 'mild-ferment' | 'active-turnover';
  purgingNote: BilingualText;
  pregnancySafe: boolean;
  pregnancyNote: BilingualText;
}

export interface Product {
  id: string;
  slug: string;
  brandId: BrandId;
  brandName: string;
  name: string;
  subtitle: BilingualText;
  volume: string;
  priceIdr: number;
  priceUsd: number;
  rating: number;
  reviewCount: number;
  categories: ContourCategory[];
  ritualSlot: RitualSlot;
  timeOfUse: 'AM_PM' | 'AM' | 'PM';
  poeticDescription: BilingualText;
  signatureActive: string;
  timelineWeeks: BilingualText;
  benefits: ClinicalBenefit[];
  risks: RiskMatrix;
  activeGroups: ActiveGroup[];
  inciHighlights: string[];
  dosage: BilingualText;
  massageTechnique: {
    title: BilingualText;
    steps: BilingualText[];
    targetZone: BilingualText;
  };
  textureNotes: BilingualText;
  vessel: VesselConfig;
  baseMatchScore: number;
  staggerTall?: boolean;
}

export interface FaceScanMetrics {
  jawlineSymmetry: number; // 0-100 (higher = firmer/more symmetrical)
  cheekElasticity: number; // 0-100
  hydration: number; // 0-100 (lower = dehydrated)
  barrierHealth: number; // 0-100
  underEyeVitality: number; // 0-100
  tZoneOiliness: number; // 0-100 (higher = oilier)
  rednessSensitivity: number; // 0-100 (higher = more sensitive/red)
  fineLinesSmoothness: number; // 0-100 (lower = more visible fine lines)
}

export interface FaceScanResult {
  id: string;
  timestamp: string;
  mode: 'live-camera' | 'studio-preset';
  presetLabel?: string;
  landmarkCount: number;
  lightingStatus: 'optimal' | 'moderate' | 'low';
  primaryFocus: ContourCategory;
  summaryHeadline: BilingualText;
  metrics: FaceScanMetrics;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface IngredientConflict {
  id: string;
  severity: 'high' | 'moderate';
  productIds: [string, string];
  productNames: [string, string];
  title: BilingualText;
  explanation: BilingualText;
  resolution: BilingualText;
}

export interface ComplimentarySample {
  id: string;
  brand: string;
  name: string;
  volume: string;
  tag: BilingualText;
}

export interface BatchVerificationResult {
  code: string;
  isValid: boolean;
  brand: string;
  atelierOrigin: string;
  productionDate: string;
  expiryDate: string;
  freshnessMonthsRemaining: number;
  authorizedDistributor: string;
  notes: BilingualText;
}
