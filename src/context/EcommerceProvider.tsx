'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { SessionProvider, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import type {
  CartItemDTO,
  CurrencyCode,
  OrderDTO,
  ProductDTO,
  StoreSettingsDTO,
  UserRole,
} from '@/types/ecommerce';

const DEFAULT_RATES: Record<CurrencyCode, number> = {
  IDR: 1,
  USD: 15800,
  SGD: 11800,
  EUR: 17100,
};

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  href: string;
  timestamp: string;
  unread?: boolean;
}

interface EcommerceContextValue {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  formatPrice: (priceIdr: number) => string;
  storeSettings: StoreSettingsDTO | null;
  user: { id: string; name: string; email: string; role: UserRole } | null;
  isAuthenticated: boolean;
  cartItems: CartItemDTO[];
  cartCount: number;
  cartSubtotalIdr: number;
  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (v: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (v: boolean) => void;
  compareProducts: ProductDTO[];
  toggleCompareProduct: (product: ProductDTO) => void;
  clearCompareProducts: () => void;
  isCompareOpen: boolean;
  setIsCompareOpen: (v: boolean) => void;
  refreshCart: () => Promise<void>;
  addToCartGuarded: (
    variantId: string,
    quantity: number,
    callbackPath: string,
    engravingText?: string | null
  ) => Promise<{ ok: boolean; error?: string }>;
  updateCartQty: (
    variantId: string,
    quantity: number
  ) => Promise<{ ok: boolean; error?: string }>;
  buyNowGuarded: (
    variantId: string,
    quantity: number,
    callbackPath: string,
    engravingText?: string | null
  ) => Promise<void>;
  wishlistIds: string[];
  toggleWishlistGuarded: (productId: string, callbackPath: string) => Promise<void>;
  recentlyViewedSlugs: string[];
  recordRecentlyViewed: (slug: string) => void;
  notifications: AppNotification[];
  refreshNotifications: () => Promise<void>;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const EcommerceContext = createContext<EcommerceContextValue | undefined>(undefined);

function EcommerceInnerProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [currency, setCurrencyState] = useState<CurrencyCode>('IDR');
  const [storeSettings, setStoreSettings] = useState<StoreSettingsDTO | null>(null);
  const [cartItems, setCartItems] = useState<CartItemDTO[]>([]);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [compareProducts, setCompareProducts] = useState<ProductDTO[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [recentlyViewedSlugs, setRecentlyViewedSlugs] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const sessionUser = session?.user as
    | { id?: string; name?: string | null; email?: string | null; role?: UserRole }
    | undefined;

  const user =
    status === 'authenticated' && sessionUser?.email
      ? {
          id: sessionUser.id ?? sessionUser.email,
          name: sessionUser.name ?? 'Pelanggan L’ÉCLAT',
          email: sessionUser.email,
          role: sessionUser.role ?? 'BUYER',
        }
      : null;

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  useEffect(() => {
    try {
      const savedCurr = localStorage.getItem('leclat_currency') as CurrencyCode | null;
      if (savedCurr && ['IDR', 'USD', 'SGD', 'EUR'].includes(savedCurr)) {
        setCurrencyState(savedCurr);
      }
      const savedRecent = localStorage.getItem('leclat_recent_slugs');
      if (savedRecent) setRecentlyViewedSlugs(JSON.parse(savedRecent));
    } catch {}

    fetch('/api/settings', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { settings?: StoreSettingsDTO }) => {
        if (d.settings) setStoreSettings(d.settings);
      })
      .catch(() => {});
  }, []);

  const setCurrency = (c: CurrencyCode) => {
    setCurrencyState(c);
    try {
      localStorage.setItem('leclat_currency', c);
    } catch {}
  };

  const formatPrice = useCallback(
    (priceIdr: number) => {
      const rates = storeSettings?.currencyRates ?? DEFAULT_RATES;
      if (currency === 'USD') {
        const val = priceIdr / (rates.USD || 15800);
        return '$' + val.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
      }
      if (currency === 'SGD') {
        const val = priceIdr / (rates.SGD || 11800);
        return 'S$' + val.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
      }
      if (currency === 'EUR') {
        const val = priceIdr / (rates.EUR || 17100);
        return '€' + val.toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
      }
      return 'Rp ' + Math.round(priceIdr).toLocaleString('id-ID');
    },
    [currency, storeSettings]
  );

  const refreshCart = useCallback(async () => {
    if (status !== 'authenticated') {
      setCartItems([]);
      return;
    }
    try {
      const res = await fetch('/api/cart', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { items: CartItemDTO[] };
        setCartItems(data.items ?? []);
      }
    } catch {}
  }, [status]);

  const refreshWishlist = useCallback(async () => {
    if (status !== 'authenticated') {
      setWishlistIds([]);
      return;
    }
    try {
      const res = await fetch('/api/wishlist', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { productIds: string[] };
        setWishlistIds(data.productIds ?? []);
      }
    } catch {}
  }, [status]);

  const refreshNotifications = useCallback(async () => {
    if (status !== 'authenticated') {
      setNotifications([]);
      return;
    }
    try {
      const res = await fetch('/api/orders', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { orders: OrderDTO[] };
        const items: AppNotification[] = [];
        for (const ord of (data.orders ?? []).slice(0, 4)) {
          const latestLog = ord.trackingLogs[ord.trackingLogs.length - 1];
          if (ord.paymentStatus === 'PENDING') {
            items.push({
              id: `notif-pay-${ord.id}`,
              title: `Menunggu Pembayaran • ${ord.orderNumber}`,
              message: `Selesaikan pembayaran ${ord.paymentMethod} Anda.`,
              href: `/orders/${ord.orderNumber}`,
              timestamp: ord.createdAt,
              unread: true,
            });
          } else if (latestLog) {
            items.push({
              id: `notif-trk-${latestLog.id}`,
              title: `${latestLog.title} • ${ord.orderNumber}`,
              message: latestLog.message,
              href: `/orders/${ord.orderNumber}/track`,
              timestamp: latestLog.timestamp,
              unread: ord.orderStatus !== 'DELIVERED' && ord.orderStatus !== 'CANCELLED',
            });
          }
        }
        setNotifications(items);
      }
    } catch {}
  }, [status]);

  useEffect(() => {
    if (status === 'authenticated') {
      refreshCart();
      refreshWishlist();
      refreshNotifications();
    } else if (status === 'unauthenticated') {
      setCartItems([]);
      setWishlistIds([]);
      setNotifications([]);
    }
  }, [status, refreshCart, refreshWishlist, refreshNotifications]);

  const addToCartGuarded = async (
    variantId: string,
    quantity: number,
    callbackPath: string,
    engravingText?: string | null
  ): Promise<{ ok: boolean; error?: string }> => {
    if (status !== 'authenticated') {
      router.push(`/login?callbackUrl=${encodeURIComponent(callbackPath)}`);
      return { ok: false, error: 'Redirecting to login' };
    }
    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        variantId,
        quantity,
        mode: 'add',
        engravingText: engravingText?.trim() || undefined,
      }),
    });
    const data = (await res.json()) as { items?: CartItemDTO[]; error?: string };
    if (!res.ok) {
      showToast(data.error ?? 'Gagal menambahkan ke keranjang.');
      return { ok: false, error: data.error };
    }
    setCartItems(data.items ?? []);
    setIsCartDrawerOpen(true);
    showToast(
      engravingText?.trim()
        ? `Ditambahkan ke Tas Belanja dengan ukiran "${engravingText.trim().toUpperCase()}".`
        : 'Produk berhasil ditambahkan ke Tas Belanja.'
    );
    return { ok: true };
  };

  const updateCartQty = async (
    variantId: string,
    quantity: number
  ): Promise<{ ok: boolean; error?: string }> => {
    const res = await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ variantId, quantity, mode: 'set' }),
    });
    const data = (await res.json()) as { items?: CartItemDTO[]; error?: string };
    if (!res.ok) {
      showToast(data.error ?? 'Batas stok tercapai.');
      return { ok: false, error: data.error };
    }
    setCartItems(data.items ?? []);
    return { ok: true };
  };

  const buyNowGuarded = async (
    variantId: string,
    quantity: number,
    callbackPath: string,
    engravingText?: string | null
  ) => {
    if (status !== 'authenticated') {
      router.push(`/login?callbackUrl=${encodeURIComponent(callbackPath)}`);
      return;
    }
    const res = await addToCartGuarded(variantId, quantity, callbackPath, engravingText);
    if (res.ok) {
      setIsCartDrawerOpen(false);
      router.push('/checkout');
    }
  };

  const toggleWishlistGuarded = async (productId: string, callbackPath: string) => {
    if (status !== 'authenticated') {
      router.push(`/login?callbackUrl=${encodeURIComponent(callbackPath)}`);
      return;
    }
    const res = await fetch('/api/wishlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId }),
    });
    if (res.ok) {
      const data = (await res.json()) as { wished: boolean; productIds: string[] };
      setWishlistIds(data.productIds);
      showToast(
        data.wished
          ? 'Disimpan ke daftar Wishlist Anda.'
          : 'Dihapus dari daftar Wishlist.'
      );
    }
  };

  const toggleCompareProduct = useCallback(
    (product: ProductDTO) => {
      setCompareProducts((prev) => {
        const exists = prev.some((p) => p.id === product.id);
        if (exists) {
          showToast(`${product.name} dihapus dari perbandingan.`);
          return prev.filter((p) => p.id !== product.id);
        }
        if (prev.length >= 3) {
          showToast('Maksimal 3 produk dapat dibandingkan sekaligus.');
          return [...prev.slice(1), product];
        }
        showToast(`${product.name} ditambahkan ke tabel perbandingan.`);
        return [...prev, product];
      });
    },
    [showToast]
  );

  const clearCompareProducts = useCallback(() => {
    setCompareProducts([]);
    setIsCompareOpen(false);
  }, []);

  const recordRecentlyViewed = useCallback((slug: string) => {
    setRecentlyViewedSlugs((prev) => {
      const next = [slug, ...prev.filter((s) => s !== slug)].slice(0, 6);
      try {
        localStorage.setItem('leclat_recent_slugs', JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotalIdr = cartItems.reduce(
    (sum, item) => sum + item.priceIdr * item.quantity,
    0
  );

  return (
    <EcommerceContext.Provider
      value={{
        currency,
        setCurrency,
        formatPrice,
        storeSettings,
        user,
        isAuthenticated: Boolean(user),
        cartItems,
        cartCount,
        cartSubtotalIdr,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        isSearchOpen,
        setIsSearchOpen,
        compareProducts,
        toggleCompareProduct,
        clearCompareProducts,
        isCompareOpen,
        setIsCompareOpen,
        refreshCart,
        addToCartGuarded,
        updateCartQty,
        buyNowGuarded,
        wishlistIds,
        toggleWishlistGuarded,
        recentlyViewedSlugs,
        recordRecentlyViewed,
        notifications,
        refreshNotifications,
        toastMessage,
        showToast,
      }}
    >
      {children}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 max-w-sm rounded-full bg-[#1A1816] px-5 py-3 text-xs font-medium text-[#FAF8F5] shadow-xl border border-[#C5A059]/60"
        >
          {toastMessage}
        </div>
      )}
    </EcommerceContext.Provider>
  );
}

export function EcommerceProvider({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <EcommerceInnerProvider>{children}</EcommerceInnerProvider>
    </SessionProvider>
  );
}

export function useEcommerce() {
  const ctx = useContext(EcommerceContext);
  if (!ctx) throw new Error('useEcommerce must be used inside EcommerceProvider');
  return ctx;
}
