import type { Metadata } from 'next';
import ResultsSkeleton from '@/components/loading/ResultsSkeleton';

export const metadata: Metadata = {
  title: 'Loading results · OptionLens',
  robots: { index: false, follow: false },
};

export default function ResultsLoadingPage() {
  return <ResultsSkeleton standalone />;
}
