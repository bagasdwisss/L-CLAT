import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/context/StoreContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/modals/CartDrawer';
import { BeautyConciergeDrawer } from '@/components/modals/BeautyConciergeDrawer';
import { SkinProgressModal } from '@/components/modals/SkinProgressModal';
import { BatchVerifierModal } from '@/components/modals/BatchVerifierModal';

export const metadata: Metadata = {
  title: "L'ÉCLAT — Luxury Skincare E-Commerce & AI Face Contour Analyzer",
  description:
    'Organic Minimalist Luxury Skincare E-Commerce featuring real-time 468-point MediaPipe Face Contour Analysis, interactive 3D procedural vessels, and transparent Clinical Benefit & Risk matrices.',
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
      </head>
      <body className="flex min-h-dvh flex-col bg-[#F5F4F2] text-[#141414] antialiased">
        <StoreProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <BeautyConciergeDrawer />
          <SkinProgressModal />
          <BatchVerifierModal />
        </StoreProvider>
      </body>
    </html>
  );
}
