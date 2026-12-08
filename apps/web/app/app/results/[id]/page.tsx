'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import RequireAuth from '@/components/RequireAuth';
import ResultView from '@/components/ResultView';
import { ApiError, apiFetch } from '@/lib/api';
import { formatDate, formatExpiry, formatPrice } from '@/lib/format';
import type { ExplainResponse, SavedStrategy } from '@/lib/types';

function ResultsInner() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id);

  const [saved, setSaved] = useState<SavedStrategy | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [explanation, setExplanation] = useState<ExplainResponse | null>(null);
  const [explainError, setExplainError] = useState<string | null>(null);
  const [explaining, setExplaining] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiFetch<SavedStrategy>(`/strategies/${id}`)
      .then((loaded) => {
        if (!cancelled) setSaved(loaded);
      })
      .catch((caught) => {
        if (caught instanceof ApiError && caught.status === 401) {
          router.replace('/login');
          return;
        }
        if (!cancelled) setError((caught as Error).message);
      });
    return () => {
      cancelled = true;
    };
  }, [id, router]);

  const explain = async () => {
    setExplaining(true);
    setExplainError(null);
    try {
      setExplanation(
        await apiFetch<ExplainResponse>('/explain', {
          method: 'POST',
          body: JSON.stringify({ strategyId: id }),
        }),
      );
    } catch (caught) {
      setExplainError((caught as Error).message);
    } finally {
      setExplaining(false);
    }
  };

  if (error) {
    return (
      <div className="container">
        <div className="alert alert-error">{error}</div>
        <Link href="/app" className="btn btn-ghost">
          Back to dashboard
        </Link>
      </div>
    );
  }

  if (!saved) {
    return (
      <div className="container">
        <p className="muted">Loading results…</p>
      </div>
    );
  }

  const { result, input } = saved;
  const days = result.timeToExpiryYears * 365;

  return (
    <div className="container">
      <div className="card-head" style={{ marginBottom: '1.2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.9rem' }}>{saved.name}</h1>
          <p className="muted" style={{ marginBottom: 0 }}>
            Spot {formatPrice(input.spot)} · lot size {input.lotSize} · expiry{' '}
            {formatExpiry(input.expiry)} · 15:30 IST · {days.toFixed(1)} days to
            expiry · rate {(input.rate * 100).toFixed(2)}%
          </p>
          <p className="muted small" style={{ marginBottom: 0 }}>
            Snapshot {formatDate(input.snapshotTime)} · saved{' '}
            {formatDate(saved.createdAt)}
          </p>
        </div>
        <div className="actions" style={{ marginTop: 0 }}>
          <Link href="/app" className="btn btn-ghost">
            Dashboard
          </Link>
          <Link href="/app/upload" className="btn btn-ghost">
            New strategy
          </Link>
        </div>
      </div>

      <ResultView result={result} />

      <div className="card">
        <div className="card-head">
          <div>
            <h2>Explain this strategy</h2>
            <p className="muted small" style={{ marginBottom: 0 }}>
              The prompt only receives the numbers above and is told not to give
              investment advice.
            </p>
          </div>
          <button
            className="btn btn-primary"
            onClick={explain}
            disabled={explaining}
          >
            {explaining ? 'Asking the model…' : 'Explain in plain English'}
          </button>
        </div>

        {explainError && (
          <div className="alert alert-error">{explainError}</div>
        )}
        {explanation && (
          <>
            <div style={{ marginBottom: '0.6rem' }}>
              <span className="badge badge-ce">
                provider: {explanation.provider}
              </span>
            </div>
            {explanation.warning && (
              <div className="alert alert-warn">{explanation.warning}</div>
            )}
            <p className="explain">{explanation.explanation}</p>
          </>
        )}
        {!explanation && !explainError && !explaining && (
          <p className="muted small">
            Uses the saved strategy, so the model never sees numbers typed by
            the browser.
          </p>
        )}
      </div>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <RequireAuth>
      <ResultsInner />
    </RequireAuth>
  );
}
