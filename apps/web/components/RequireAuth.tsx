'use client';

import { useRouter } from 'next/navigation';
import { ReactNode, useEffect, useState } from 'react';
import { getToken } from '@/lib/api';

/** Client-side gate: protected pages redirect to /login without a token. */
export default function RequireAuth({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      router.replace('/login');
    } else {
      setReady(true);
    }
  }, [router]);

  if (!ready) {
    return (
      <div className="container">
        <p className="muted">Checking your session…</p>
      </div>
    );
  }

  return <>{children}</>;
}
