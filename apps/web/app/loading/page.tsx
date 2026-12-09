import type { Metadata } from 'next';
import Link from 'next/link';
import BackgroundOrbs from '@/components/marketing/BackgroundOrbs';
import { LogoMark } from '@/components/marketing/Logo';
import { ArrowRightIcon } from '@/components/marketing/icons';

export const metadata: Metadata = {
  title: 'Loading states · OptionLens',
  robots: { index: false, follow: false },
};

const previews = [
  {
    href: '/loading/engine',
    title: 'Engine calculation',
    body: 'Full-screen card with progress, step states and a cancel link while implied volatility and Greeks are solved.',
  },
  {
    href: '/loading/results',
    title: 'Results skeleton',
    body: 'The results layout as shimmering glass cards while the saved strategy and payoff curve are fetched.',
  },
];

export default function LoadingIndexPage() {
  return (
    <div className="marketing relative isolate min-h-screen overflow-hidden bg-optionlens-bg px-5 py-14 font-sans text-optionlens-text sm:px-8">
      <BackgroundOrbs variant="loading" />
      <div className="relative mx-auto max-w-[880px]">
        <div className="flex items-center gap-2.5">
          <LogoMark className="h-9 w-9" />
          <span className="text-sm font-semibold">
            OptionLens loading states
          </span>
        </div>
        <h1 className="mt-8 text-[2rem] font-bold tracking-[-0.035em] sm:text-[2.5rem]">
          Two loading screens, one design system.
        </h1>
        <p className="mt-3 max-w-[560px] text-sm leading-6 text-optionlens-muted">
          These routes preview the engine and results loading states in
          isolation. They are excluded from search engines.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {previews.map((preview) => (
            <Link
              key={preview.href}
              href={preview.href}
              className="group rounded-[22px] border border-white/[0.14] bg-white/[0.06] p-5 shadow-glass backdrop-blur-[18px] transition hover:-translate-y-1 hover:border-white/[0.22] hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-optionlens-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-optionlens-bg motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[1.02rem] font-semibold">
                  {preview.title}
                </h2>
                <ArrowRightIcon className="h-4 w-4 text-optionlens-muted transition group-hover:translate-x-0.5 group-hover:text-optionlens-cyan" />
              </div>
              <p className="mt-2 text-sm leading-6 text-optionlens-muted">
                {preview.body}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
