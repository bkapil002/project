import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import TopBar from '@/components/TopBar';
import './globals.css';

export const metadata: Metadata = {
  title: 'OptionLens – options strategy analyser',
  description:
    'Build NIFTY-style option strategies, price them with Black-Scholes, and see payoff, risk and Greeks.',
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
