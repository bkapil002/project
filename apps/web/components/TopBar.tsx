'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { clearSession, getUser } from '@/lib/api';

function isActive(pathname: string, href: string): boolean {
  if (href === '/app') return pathname === '/app';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function TopBar() {
  const [email, setEmail] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
    setEmail(getUser()?.email ?? null);
    setOpen(false);
  }, [pathname]);

  const logout = () => {
    clearSession();
    setEmail(null);
    setOpen(false);
    router.push('/login');
  };

  return (
    <header className="topbar">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="container topbar-inner">
        <Link href="/" className="brand" aria-label="OptionLens home">
          <span className="brand-mark" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 17.5 9 11l3.2 3.2L20 5.5" />
              <path d="M4 20h16" opacity="0.45" strokeWidth={1.5} />
            </svg>
          </span>
          <span className="brand-text">OptionLens</span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="primary-nav"
          onClick={() => setOpen((value) => !value)}
        >
          <span
            className={`nav-toggle-bars${open ? ' is-open' : ''}`}
            aria-hidden="true"
          />
        </button>

        <nav
          id="primary-nav"
          className={`nav-menu${open ? ' is-open' : ''}`}
          aria-label="Primary"
        >
          {!mounted ? (
            <span className="nav-skeleton" aria-hidden="true" />
          ) : email ? (
            <>
              <Link
                href="/app"
                className={`nav-link${isActive(pathname, '/app') ? ' is-active' : ''}`}
              >
                Dashboard
              </Link>
              <Link
                href="/app/upload"
                className={`nav-link${isActive(pathname, '/app/upload') ? ' is-active' : ''}`}
              >
                Upload chain
              </Link>
              <span className="nav-divider" aria-hidden="true" />
              <span className="user-chip" title={email}>
                <span className="user-avatar" aria-hidden="true">
                  {email.slice(0, 1).toUpperCase()}
                </span>
                <span className="user-email">{email}</span>
              </span>
              <button className="btn btn-ghost btn-sm" onClick={logout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={`nav-link${isActive(pathname, '/login') ? ' is-active' : ''}`}
              >
                Log in
              </Link>
              <Link href="/signup" className="btn btn-primary btn-sm">
                Get started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
