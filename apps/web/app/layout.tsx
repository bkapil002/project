import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import TopBar from '@/components/TopBar';
import './globals.css';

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
    <html lang="en">
      <body>
        <TopBar />
        <main>{children}</main>
        <footer>
          <div className="container">
            OptionLens – a demonstration tool for index options. Not investment
            advice.
          </div>
        </footer>
      </body>
    </html>
  );
}
