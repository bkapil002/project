'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Logo from '@/components/marketing/Logo';
import { CloseIcon, MenuIcon } from '@/components/marketing/icons';

const navLinks = [
  { href: '#features', label: 'Features' },
  { href: '#how', label: 'How it works' },
];

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-optionlens-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-optionlens-bg';

export default function Navbar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener('hashchange', close);
    return () => window.removeEventListener('hashchange', close);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-optionlens-bg/75 backdrop-blur-xl">
      <a
        href="#main"
        className="absolute left-4 top-0 z-50 -translate-y-full rounded-b-md bg-optionlens-indigo px-3 py-2 text-sm font-semibold text-white transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-8 lg:h-[72px]">
        <Logo />

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium text-optionlens-muted transition-colors hover:bg-white/[0.04] hover:text-optionlens-text ${focusRing}`}
            >
              {link.label}
            </a>
          ))}
          <Link
            href="/login"
            className={`ml-1 rounded-lg px-3 py-2 text-sm font-medium text-optionlens-muted transition-colors hover:bg-white/[0.04] hover:text-optionlens-text ${focusRing}`}
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className={`ml-2 inline-flex h-10 items-center justify-center rounded-[12px] bg-primary-button px-4 text-sm font-semibold text-white shadow-primary transition hover:brightness-110 ${focusRing}`}
          >
            Get started
          </Link>
        </nav>

        <button
          type="button"
          className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.06] text-optionlens-text transition hover:bg-white/[0.1] md:hidden ${focusRing}`}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? (
            <CloseIcon className="h-5 w-5" />
          ) : (
            <MenuIcon className="h-5 w-5" />
          )}
        </button>
      </div>

      {open ? (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="border-t border-white/[0.08] bg-optionlens-bg/95 px-5 pb-5 pt-3 backdrop-blur-xl md:hidden"
        >
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`rounded-lg px-3 py-2.5 text-sm font-medium text-optionlens-muted transition-colors hover:bg-white/[0.05] hover:text-optionlens-text ${focusRing}`}
              >
                {link.label}
              </a>
            ))}
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className={`rounded-lg px-3 py-2.5 text-sm font-medium text-optionlens-muted transition-colors hover:bg-white/[0.05] hover:text-optionlens-text ${focusRing}`}
            >
              Log in
            </Link>
            <Link
              href="/signup"
              onClick={() => setOpen(false)}
              className={`mt-2 inline-flex h-11 items-center justify-center rounded-[12px] bg-primary-button px-4 text-sm font-semibold text-white shadow-primary transition hover:brightness-110 ${focusRing}`}
            >
              Get started
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
