import type { Metadata } from 'next';
import './globals.css';
import { EcommerceProvider } from '@/context/EcommerceProvider';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar';
import { CartSlideOverDrawer } from '@/components/storefront/CartSlideOverDrawer';
import { ProductCompareDrawer } from '@/components/storefront/ProductCompareDrawer';
import { GlobalSearchCommandModal } from '@/components/storefront/GlobalSearchCommandModal';

export const metadata: Metadata = {
  title: "L'ÉCLAT — Haute Skincare E-Commerce Atelier | SCBD Jakarta",
  description:
    'Platform e-commerce ultra-luxury skincare dengan 72+ koleksi resmi BPOM dari 11 rumah mode dunia, studio botol 3D 360° dengan ukiran monogram, AM/PM Ritual Builder, dan pelacakan kurir SCBD real-time.',
  icons: {
    icon: '/brand/logos/favicon.svg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          crossOrigin=""
        />
      </head>
      <body className="flex min-h-dvh flex-col bg-[#FAF8F5] text-[#1A1816] antialiased">
        <EcommerceProvider>
          <ScrollProgressBar />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartSlideOverDrawer />
          <ProductCompareDrawer />
          <GlobalSearchCommandModal />
        </EcommerceProvider>
      </body>
    </html>
  );
}
