import type { ProductIngredientDossier, Texture3DType } from '@/lib/ingredient-profiles';

export type UserRole = 'ADMIN' | 'BUYER';
export type AdminSubRole = 'SUPER_ADMIN' | 'MERCHANDISER' | 'FULFILLMENT';
export type CurrencyCode = 'IDR' | 'USD' | 'SGD' | 'EUR';
export type DiscountType = 'PERCENTAGE' | 'FIXED';
export type PaymentStatus = 'PENDING' | 'PAID' | 'REFUNDED';
export type OrderStatus =
  | 'PACKING'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';
export type StockMovementType =
  | 'STOCK_IN'
  | 'ORDER_DEDUCT'
  | 'CANCEL_RESTOCK'
  | 'ADJUSTMENT';

export type BottleSilhouette3D =
  | 'tapered-jar'
  | 'moon-jar'
  | 'double-wall-cube'
  | 'pebble-jar'
  | 'diamond-prism'
  | 'column-pump'
  | 'couture-flacon'
  | 'emerald-dropper'
  | 'eye-jar'
  | 'cleanser-tube';

export interface Studio3DConfig {
  silhouette: BottleSilhouette3D;
  bodyColor: string;
  innerColor: string;
  capColor: string;
  accentColor: string;
  labelBg: string;
  labelInk: string;
  labelBorder: string;
  monogram: string;
  countryLabel: string;
  glassy: boolean;
  pearlsColor?: string;
  textureType: Texture3DType;
}

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  adminSubRole?: AdminSubRole | null;
  phone?: string | null;
  createdAt: string;
}

export interface AddressDTO {
  id: string;
  userId: string;
  label: string;
  recipientName: string;
  phone: string;
  fullAddress: string;
  city: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  isDefault: boolean;
}

export interface BrandDTO {
  id: string;
  name: string;
  slug: string;
  country: string;
  description: string;
  logoUrl?: string | null;
  accentColor: string;
  showOnHomepage: boolean;
  productCount?: number;
}

export interface ProductVariantDTO {
  id: string;
  productId: string;
  sizeLabel: string;
  sku: string;
  priceIdr: number;
  stock: number;
  weightGram: number;
}

export interface ReviewDTO {
  id: string;
  userId: string;
  userName: string;
  productId: string;
  productName?: string;
  orderId?: string | null;
  rating: number;
  comment: string;
  isVerifiedPurchase: boolean;
  isFeatured?: boolean;
  isHidden?: boolean;
  conciergeReply?: string | null;
  conciergeRepliedAt?: string | null;
  createdAt: string;
}

export interface ProductDTO {
  id: string;
  brandId: string;
  brandName: string;
  brandSlug: string;
  brandCountry: string;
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
  images: string[];
  studio3dConfig?: Studio3DConfig | null;
  inciDossier?: ProductIngredientDossier | null;
  variants: ProductVariantDTO[];
  minPriceIdr: number;
  totalStock: number;
  createdAt: string;
  reviews?: ReviewDTO[];
}

export interface CartItemDTO {
  id: string;
  variantId: string;
  productId: string;
  productSlug: string;
  brandName: string;
  productName: string;
  category: string;
  sizeLabel: string;
  sku: string;
  priceIdr: number;
  stockAvailable: number;
  quantity: number;
  imageUrl: string;
  engravingText?: string | null;
}

export interface VoucherDTO {
  id: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  minPurchase: number;
  maxDiscount?: number | null;
  targetEmail?: string | null;
  isActive: boolean;
  expiresAt: string;
}

export interface OrderItemDTO {
  id: string;
  variantId?: string | null;
  productId: string;
  productSlug: string;
  brandName: string;
  productName: string;
  sizeLabel: string;
  priceAtPurchase: number;
  quantity: number;
  imageUrl: string;
  engravingText?: string | null;
}

export interface OrderTrackingLogDTO {
  id: string;
  orderId: string;
  statusCode: OrderStatus;
  title: string;
  message: string;
  locationName: string;
  latitude: number;
  longitude: number;
  timestamp: string;
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
  userId: string;
  customerName?: string;
  customerEmail?: string;
  address: {
    label: string;
    recipientName: string;
    phone: string;
    fullAddress: string;
    city: string;
    postalCode: string;
    latitude: number;
    longitude: number;
  };
  courierName: string;
  subtotal: number;
  shippingCost: number;
  insuranceCost: number;
  discountAmount: number;
  voucherCode?: string | null;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  giftWrap: boolean;
  giftNote?: string | null;
  selectedSamples: string[];
  trackingNumber: string;
  createdAt: string;
  items: OrderItemDTO[];
  trackingLogs: OrderTrackingLogDTO[];
  reviewedProductIds?: string[];
}

export interface CourierConfig {
  id: string;
  name: string;
  costIdr: number;
  eta: string;
  isColdChain: boolean;
}

export interface StoreSettingsDTO {
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  announcementText: string;
  showAnnouncement: boolean;
  originName: string;
  originLat: number;
  originLng: number;
  insuranceRate: number;
  giftWrapFee: number;
  vipFreeShippingMin: number;
  couriers: CourierConfig[];
  currencyRates: Record<CurrencyCode, number>; // IDR per 1 unit
}

export interface CmsSectionDTO {
  id: string;
  sectionKey: string;
  title: string;
  subtitle: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
  sortOrder: number;
  status: 'DRAFT' | 'PUBLISHED';
}

export interface DeluxeSampleDTO {
  id: string;
  brand: string;
  name: string;
  sizeLabel: string;
  stock: number;
  isActive: boolean;
}

export interface InventoryBatchDTO {
  id: string;
  variantId: string;
  sku: string;
  productName: string;
  brandName: string;
  sizeLabel: string;
  batchCode: string;
  manufacturedAt: string;
  expiresAt: string;
  daysToExpiry: number;
  quantity: number;
  vaultLocation: string;
}

export interface StockMovementDTO {
  id: string;
  variantId: string;
  sku: string;
  productName: string;
  type: StockMovementType;
  delta: number;
  balanceAfter: number;
  reason: string;
  actorEmail: string;
  createdAt: string;
}

export interface AdminAuditLogDTO {
  id: string;
  actorId?: string | null;
  actorEmail: string;
  action: string;
  entity: string;
  entityId: string;
  summary: string;
  beforeJson?: string | null;
  afterJson?: string | null;
  createdAt: string;
}

export interface AtelierAppointmentDTO {
  id: string;
  userId?: string | null;
  customerName: string;
  customerEmail: string;
  phone: string;
  sessionType: 'SCBD_PRIVATE' | 'VIDEO_CONCIERGE';
  preferredDate: string;
  preferredTime: string;
  skinConcern: string;
  status: 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
}

export interface CustomerCrmDTO {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  createdAt: string;
  orderCount: number;
  lifetimeValueIdr: number;
  aovIdr: number;
  wishlistCount: number;
  addressCount: number;
  tier: 'Silver' | 'Gold' | 'Privé Noir';
}

export interface AdminAnalyticsDTO {
  totalRevenue: number;
  netRevenue: number;
  totalDiscountGiven: number;
  averageOrderValue: number;
  revenueGrowthPct: number;
  totalOrders: number;
  ordersNeedDispatch: number;
  activeProductsCount: number;
  totalSkusCount: number;
  totalCustomersCount: number;
  expiringBatchesCount: number;
  revenueTrend: { date: string; revenue: number; orders: number }[];
  revenueByBrand: { brand: string; revenue: number; units: number }[];
  categoryDistribution: { category: string; count: number; revenue: number }[];
  topProducts: {
    productId: string;
    productName: string;
    brandName: string;
    unitsSold: number;
    revenue: number;
  }[];
  lowStockVariants: {
    variantId: string;
    productId: string;
    productName: string;
    brandName: string;
    sizeLabel: string;
    sku: string;
    stock: number;
  }[];
  databaseMode: 'neon-postgresql' | 'dynamic-memory-store';
}
