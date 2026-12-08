'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import RequireAuth from '@/components/RequireAuth';
import { ApiError, apiFetch } from '@/lib/api';
import { formatDate, formatExpiry, formatPrice } from '@/lib/format';
import type { StrategySummary } from '@/lib/types';

function Dashboard() {
  const router = useRouter();
  const [strategies, setStrategies] = useState<StrategySummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setStrategies(await apiFetch<StrategySummary[]>('/strategies'));
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 401) {
        router.replace('/login');
        return;
      }
      setError((caught as Error).message);
    }
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  const remove = async (id: string) => {
    if (!window.confirm('Delete this saved strategy?')) return;
    setDeleting(id);
    try {
      await apiFetch(`/strategies/${id}`, { method: 'DELETE' });
      setStrategies((current) =>
        current ? current.filter((item) => item.id !== id) : current,
      );
    } catch (caught) {
      setError((caught as Error).message);
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="container">
      <div className="card-head" style={{ marginBottom: '1.2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.9rem' }}>Your strategies</h1>
          <p className="muted" style={{ marginBottom: 0 }}>
            Upload an option chain, build a strategy and come back to its saved
            results.
          </p>
        </div>
        <div className="actions" style={{ marginTop: 0 }}>
          <Link href="/app/upload" className="btn btn-primary">
            Upload option chain
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {strategies === null ? (
          <p className="muted">Loading strategies…</p>
        ) : strategies.length === 0 ? (
          <div className="empty">
            <p>No strategies yet.</p>
            <p className="small">
              Start by downloading the{' '}
              <a href="/sample-option-chain.csv" download>
                sample chain
              </a>{' '}
              and uploading it.
            </p>
            <Link href="/app/upload" className="btn btn-primary">
              Upload your first chain
            </Link>
          </div>
        ) : (
          <div className="list">
            {strategies.map((strategy) => (
              <div className="list-row" key={strategy.id}>
                <div>
                  <h3>{strategy.name}</h3>
                  <div className="muted small">
                    {strategy.legCount} leg{strategy.legCount === 1 ? '' : 's'}{' '}
                    · spot {formatPrice(strategy.spot)} · expiry{' '}
                    {formatExpiry(strategy.expiry)} · saved{' '}
                    {formatDate(strategy.createdAt)}
                  </div>
                </div>
                <div className="actions" style={{ marginTop: 0 }}>
                  <Link
                    href={`/app/results/${strategy.id}`}
                    className="btn btn-ghost btn-sm"
                  >
                    Open results
                  </Link>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => remove(strategy.id)}
                    disabled={deleting === strategy.id}
                  >
                    {deleting === strategy.id ? 'Deleting…' : 'Delete'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <Dashboard />
    </RequireAuth>
  );
}
