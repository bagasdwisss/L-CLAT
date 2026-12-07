import React from 'react';

export type BrandLogoVariant = 'horizontal' | 'dark' | 'light' | 'admin' | 'favicon';

export type BrandIconName =
  | 'storefront/authentic-shield'
  | 'storefront/checkout-card'
  | 'storefront/gift-sample'
  | 'storefront/luxury-bag'
  | 'storefront/search'
  | 'storefront/serum-drop'
  | 'storefront/user'
  | 'storefront/voucher'
  | 'storefront/wishlist'
  | 'tracking/delivery-truck'
  | 'tracking/destination-pin'
  | 'tracking/package-box'
  | 'tracking/scbd-atelier'
  | 'admin/analytics'
  | 'admin/inventory'
  | 'admin/low-stock'
  | 'admin/orders';

const LOGO_MAP: Record<BrandLogoVariant, { src: string; width: number; height: number }> = {
  horizontal: { src: '/brand/logos/logo-leclat-horizontal.svg', width: 175, height: 38 },
  dark: { src: '/brand/logos/logo-leclat-dark.svg', width: 220, height: 110 },
  light: { src: '/brand/logos/logo-leclat-light.svg', width: 220, height: 110 },
  admin: { src: '/brand/logos/logo-leclat-admin.svg', width: 196, height: 40 },
  favicon: { src: '/brand/logos/favicon.svg', width: 40, height: 40 },
};

export function BrandLogo({
  variant = 'horizontal',
  className = '',
}: {
  variant?: BrandLogoVariant;
  className?: string;
}) {
  const cfg = LOGO_MAP[variant];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={cfg.src}
      width={cfg.width}
      height={cfg.height}
      alt="L'ÉCLAT Luxury Skincare Atelier"
      className={className}
    />
  );
}

export function BrandIcon({
  name,
  size = 20,
  className = '',
  alt = '',
}: {
  name: BrandIconName;
  size?: number;
  className?: string;
  alt?: string;
}) {
  const [folder, file] = name.split('/');
  const src = `/brand/icons/${folder}/icon-${file}.svg`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      width={size}
      height={size}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      className={`inline-block shrink-0 ${className}`}
    />
  );
}
