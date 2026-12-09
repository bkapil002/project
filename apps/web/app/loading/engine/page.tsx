import type { Metadata } from 'next';
import LoadingCard from '@/components/loading/LoadingCard';

export const metadata: Metadata = {
  title: 'Calculating strategy · OptionLens',
  robots: { index: false, follow: false },
};

export default function EngineLoadingPage() {
  return <LoadingCard />;
}
