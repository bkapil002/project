'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import Footer from '@/components/Footer';
import TopBar from '@/components/TopBar';

/**
 * Keeps the authenticated app chrome out of the marketing and loading
 * screens. App routes keep the existing header, footer and main padding.
 */
export default function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '/';
  const isBare =
    pathname === '/' ||
    pathname === '/loading' ||
    pathname.startsWith('/loading/');

  if (isBare) {
    return <main id="main">{children}</main>;
  }

  return (
    <>
      <TopBar />
      <main id="main" className="app-main">
        {children}
      </main>
      <Footer />
    </>
  );
}
