import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import SiteChrome from '@/components/SiteChrome';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'OptionLens – options strategy analyser',
  description:
    'Build NIFTY-style option strategies, price them with Black-Scholes, and see payoff, risk and Greeks.',
  applicationName: 'OptionLens',
  keywords: [
    'options strategy analyser',
    'NIFTY options',
    'BANKNIFTY options',
    'options payoff chart',
    'Black-Scholes calculator',
    'option Greeks',
  ],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: '/',
    siteName: 'OptionLens',
    title: 'OptionLens | Options strategy analyser',
    description:
      'Turn an option-chain snapshot into an explainable multi-leg strategy with exact payoff and Greeks.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OptionLens | Options strategy analyser',
    description:
      'Exact payoff, breakevens, implied volatility and Greeks for multi-leg index option strategies.',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body>
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
