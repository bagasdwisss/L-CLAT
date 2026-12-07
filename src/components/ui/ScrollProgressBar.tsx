'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

export function ScrollProgressBar() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  if (pathname.startsWith('/admin')) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed left-0 top-0 z-50 h-[2px] w-full bg-transparent pointer-events-none no-print"
    >
      <div
        className="h-full bg-[#C5A059] transition-[width] duration-150 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
