export type UserRole = 'ADMIN' | 'BUYER';
export type CurrencyCode = 'IDR' | 'USD';
export type DiscountType = 'PERCENTAGE' | 'FIXED';
export type PaymentStatus = 'PENDING' | 'PAID';
export type OrderStatus =
  | 'PACKING'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED';

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: UserRole;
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
  orderId?: string | null;
  rating: number;
  comment: string;
  isVerifiedPurchase: boolean;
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
}

export interface VoucherDTO {
  id: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  minPurchase: number;
  maxDiscount?: number | null;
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

export interface AdminAnalyticsDTO {
  totalRevenue: number;
  totalOrders: number;
  ordersNeedDispatch: number;
  activeProductsCount: number;
  totalSkusCount: number;
  totalCustomersCount: number;
  revenueTrend: { date: string; revenue: number; orders: number }[];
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
