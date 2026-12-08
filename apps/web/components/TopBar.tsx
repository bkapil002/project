'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { clearSession, getUser } from '@/lib/api';

export default function TopBar() {
  const [email, setEmail] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
    setEmail(getUser()?.email ?? null);
  }, [pathname]);

  const logout = () => {
    clearSession();
    setEmail(null);
    router.push('/login');
  };

  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <Link href="/" className="brand">
          Option<span>Lens</span>
        </Link>
        <nav className="nav-links">
          {mounted && email ? (
            <>
              <Link href="/app">Dashboard</Link>
              <Link href="/app/upload">Upload chain</Link>
              <span className="muted small">{email}</span>
              <button className="btn btn-ghost btn-sm" onClick={logout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login">Log in</Link>
              <Link href="/signup" className="btn btn-primary btn-sm">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
