import type { Metadata } from 'next';
import type { ReactNode } from 'react';

// Strategy pages can contain user-entered positions and should never appear in
// search results, even if a crawler reaches a shared browser session.
export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

export default function ApplicationLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
