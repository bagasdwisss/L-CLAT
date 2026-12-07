'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { PRODUCTS, STUDIO_SCAN_PRESETS } from '@/data/catalog';
import { detectIngredientConflicts } from '@/lib/recommendation-engine';
import {
  BilingualText,
  CartItem,
  FaceScanResult,
  IngredientConflict,
  Language,
  Product,
} from '@/types/skincare';

interface StoreContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (text: BilingualText | { id: string; en: string }) => string;
  latestScan: FaceScanResult | null;
  setLatestScan: (scan: FaceScanResult | null) => void;
  savedScans: FaceScanResult[];
  saveScanToTracker: (scan: FaceScanResult) => void;
  deleteSavedScan: (id: string) => void;
  cart: CartItem[];
  cartProducts: { product: Product; quantity: number }[];
  cartCount: number;
  cartConflicts: IngredientConflict[];
  addToCart: (productId: string, openDrawer?: boolean) => void;
  updateCartQuantity: (productId: string, delta: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  giftWrap: boolean;
  setGiftWrap: (val: boolean) => void;
  giftNote: string;
  setGiftNote: (val: string) => void;
  selectedSamples: string[];
  toggleSample: (sampleId: string) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isConciergeOpen: boolean;
  setIsConciergeOpen: (open: boolean) => void;
  isTrackerOpen: boolean;
  setIsTrackerOpen: (open: boolean) => void;
  isVerifierOpen: boolean;
  setIsVerifierOpen: (open: boolean) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const STORAGE_KEYS = {
  LANG: 'leclat_lang',
  CART: 'leclat_cart',
  WISHLIST: 'leclat_wishlist',
  TRACKER: 'leclat_skin_tracker',
  ACTIVE_SCAN: 'leclat_session_scan',
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>('id');
  const [latestScan, setLatestScanState] = useState<FaceScanResult | null>(STUDIO_SCAN_PRESETS[0]);
  const [savedScans, setSavedScans] = useState<FaceScanResult[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>(['la-prairie-skin-caviar']);
  const [giftWrap, setGiftWrap] = useState<boolean>(true);
  const [giftNote, setGiftNote] = useState<string>('');
  const [selectedSamples, setSelectedSamples] = useState<string[]>(['sample-laprairie-serum']);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isConciergeOpen, setIsConciergeOpen] = useState(false);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [isVerifierOpen, setIsVerifierOpen] = useState(false);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(STORAGE_KEYS.LANG) as Language | null;
      if (savedLang === 'id' || savedLang === 'en') setLangState(savedLang);

      const savedCart = localStorage.getItem(STORAGE_KEYS.CART);
      if (savedCart) setCart(JSON.parse(savedCart));

      const savedWish = localStorage.getItem(STORAGE_KEYS.WISHLIST);
      if (savedWish) setWishlist(JSON.parse(savedWish));

      const savedTracker = localStorage.getItem(STORAGE_KEYS.TRACKER);
      if (savedTracker) {
        const parsed: FaceScanResult[] = JSON.parse(savedTracker);
        setSavedScans(parsed);
      } else {
        // Seed one 30-day baseline entry so users can inspect timeline comparison immediately
        const baseline: FaceScanResult = {
          id: 'baseline-30d-ago',
          timestamp: '2026-11-07T09:00:00.000Z',
          mode: 'studio-preset',
          presetLabel: '30-Day Baseline',
          landmarkCount: 478,
          lightingStatus: 'optimal',
          primaryFocus: 'lifting',
          summaryHeadline: {
            id: 'Baseline Awal 30 Hari Lalu',
            en: 'Initial 30-Day Baseline',
          },
          metrics: {
            jawlineSymmetry: 76,
            cheekElasticity: 72,
            hydration: 38,
            barrierHealth: 58,
            underEyeVitality: 69,
            tZoneOiliness: 42,
            rednessSensitivity: 55,
            fineLinesSmoothness: 71,
          },
        };
        setSavedScans([baseline]);
      }

      const sessionScan = sessionStorage.getItem(STORAGE_KEYS.ACTIVE_SCAN);
      if (sessionScan) {
        setLatestScanState(JSON.parse(sessionScan));
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  const setLang = (next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEYS.LANG, next);
    } catch {}
  };

  const setLatestScan = (scan: FaceScanResult | null) => {
    setLatestScanState(scan);
    try {
      if (scan) {
        sessionStorage.setItem(STORAGE_KEYS.ACTIVE_SCAN, JSON.stringify(scan));
      } else {
        sessionStorage.removeItem(STORAGE_KEYS.ACTIVE_SCAN);
      }
    } catch {}
  };

  const saveScanToTracker = (scan: FaceScanResult) => {
    setSavedScans((prev) => {
      const exists = prev.some((s) => s.id === scan.id);
      const next = exists ? prev : [scan, ...prev];
      try {
        localStorage.setItem(STORAGE_KEYS.TRACKER, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const deleteSavedScan = (id: string) => {
    setSavedScans((prev) => {
      const next = prev.filter((s) => s.id !== id);
      try {
        localStorage.setItem(STORAGE_KEYS.TRACKER, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const persistCart = (next: CartItem[]) => {
    setCart(next);
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(next));
    } catch {}
  };

  const addToCart = (productId: string, openDrawer = true) => {
    setCart((prev) => {
      const idx = prev.findIndex((item) => item.productId === productId);
      const next =
        idx >= 0
          ? prev.map((item, i) => (i === idx ? { ...item, quantity: item.quantity + 1 } : item))
          : [...prev, { productId, quantity: 1 }];
      try {
        localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(next));
      } catch {}
      return next;
    });
    if (openDrawer) setIsCartOpen(true);
  };

  const updateCartQuantity = (productId: string, delta: number) => {
    setCart((prev) => {
      const next = prev
        .map((item) =>
          item.productId === productId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0);
      try {
        localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const removeFromCart = (productId: string) => {
    persistCart(cart.filter((item) => item.productId !== productId));
  };

  const clearCart = () => {
    persistCart([]);
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const next = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      try {
        localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const toggleSample = (sampleId: string) => {
    setSelectedSamples((prev) => {
      if (prev.includes(sampleId)) return prev.filter((id) => id !== sampleId);
      if (prev.length >= 2) return [prev[1], sampleId];
      return [...prev, sampleId];
    });
  };

  const cartProducts = useMemo(() => {
    return cart
      .map((item) => {
        const product = PRODUCTS.find((p) => p.id === item.productId);
        return product ? { product, quantity: item.quantity } : null;
      })
      .filter((entry): entry is { product: Product; quantity: number } => entry !== null);
  }, [cart]);

  const cartCount = useMemo(
    () => cartProducts.reduce((acc, item) => acc + item.quantity, 0),
    [cartProducts]
  );

  const cartConflicts = useMemo(
    () => detectIngredientConflicts(cartProducts.map((c) => c.product)),
    [cartProducts]
  );

  const t = (text: BilingualText | { id: string; en: string }) => text[lang];

  return (
    <StoreContext.Provider
      value={{
        lang,
        setLang,
        t,
        latestScan,
        setLatestScan,
        savedScans,
        saveScanToTracker,
        deleteSavedScan,
        cart,
        cartProducts,
        cartCount,
        cartConflicts,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        wishlist,
        toggleWishlist,
        giftWrap,
        setGiftWrap,
        giftNote,
        setGiftNote,
        selectedSamples,
        toggleSample,
        isCartOpen,
        setIsCartOpen,
        isConciergeOpen,
        setIsConciergeOpen,
        isTrackerOpen,
        setIsTrackerOpen,
        isVerifierOpen,
        setIsVerifierOpen,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
