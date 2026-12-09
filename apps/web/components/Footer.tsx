import { LogoMark } from '@/components/marketing/Logo';

/**
 * Shared footer for every route. Deliberately minimal so the marketing page
 * and the authenticated app keep the same bottom edge.
 */
export default function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-optionlens-bg py-8">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-3 px-5 text-[13px] text-optionlens-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex items-center gap-2.5">
          <LogoMark className="h-7 w-7 rounded-[8px]" />
          <span>© 2026 OptionLens</span>
        </div>
        <p className="mb-0">For learning only. Not investment advice.</p>
      </div>
    </footer>
  );
}
