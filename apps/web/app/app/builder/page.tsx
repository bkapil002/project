'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import RequireAuth from '@/components/RequireAuth';
import ResultView from '@/components/ResultView';
import SmileChart from '@/components/SmileChart';
import { ApiError, apiFetch } from '@/lib/api';
import { formatPrice } from '@/lib/format';
import { PRESET_LABELS, PresetKind, makePreset } from '@/lib/presets';
import type {
  Chain,
  LegInput,
  OptionType,
  Side,
  Smile,
  StrategyInput,
  StrategyResult,
} from '@/lib/types';

interface DraftLeg extends LegInput {
  key: string;
}

let sequence = 0;
const nextKey = () => `leg-${++sequence}`;
const toDraft = (leg: LegInput): DraftLeg => ({ ...leg, key: nextKey() });

function BuilderInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const chainId = searchParams.get('chainId');

  const [chain, setChain] = useState<Chain | null>(null);
  const [smile, setSmile] = useState<Smile | null>(null);
  const [legs, setLegs] = useState<DraftLeg[]>([]);
  const [name, setName] = useState('');
  const [ratePercent, setRatePercent] = useState('6.5');
  const [result, setResult] = useState<StrategyResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!chainId) {
      setError('Open this page from an uploaded option chain.');
      return;
    }
    let cancelled = false;
    apiFetch<Chain>(`/chains/${chainId}`)
      .then((loaded) => {
        if (cancelled) return;
        setChain(loaded);
        setName(`${loaded.symbol} strategy`);
        try {
          setLegs(makePreset('straddle', loaded).map(toDraft));
        } catch {
          const strike = loaded.rows[0]?.strike ?? loaded.spot;
          setLegs([
            {
              key: nextKey(),
              side: 'BUY',
              type: 'CE',
              strike,
              lots: 1,
              ltp: loaded.rows[0]?.ltp ?? 0,
            },
          ]);
        }
      })
      .catch((caught) => {
        if (!cancelled) setError((caught as Error).message);
      });
    apiFetch<Smile>(`/chains/${chainId}/smile`)
      .then((loaded) => {
        if (!cancelled) setSmile(loaded);
      })
      .catch(() => {
        // The smile is a nice-to-have; the builder still works without it.
      });
    return () => {
      cancelled = true;
    };
  }, [chainId]);

  const strikes = useMemo(() => {
    if (!chain) return [] as number[];
    return [...new Set(chain.rows.map((row) => row.strike))].sort(
      (a, b) => a - b,
    );
  }, [chain]);

  const applyPreset = (kind: PresetKind) => {
    if (!chain) return;
    try {
      setLegs(makePreset(kind, chain).map(toDraft));
      setResult(null);
      setError(null);
    } catch (caught) {
      setError((caught as Error).message);
    }
  };

  const updateLeg = (key: string, patch: Partial<LegInput>) => {
    setLegs((current) =>
      current.map((leg) => {
        if (leg.key !== key) return leg;
        const next = { ...leg, ...patch };
        if (chain && (patch.type || patch.strike)) {
          const row = chain.rows.find(
            (candidate) =>
              candidate.type === next.type && candidate.strike === next.strike,
          );
          if (row) next.ltp = row.ltp;
        }
        return next;
      }),
    );
    setResult(null);
  };

  const addLeg = () => {
    if (!chain || legs.length >= 4) return;
    const atm = strikes.reduce(
      (best, strike) =>
        Math.abs(strike - chain.spot) < Math.abs(best - chain.spot)
          ? strike
          : best,
      strikes[0] ?? chain.spot,
    );
    const row = chain.rows.find(
      (candidate) => candidate.type === 'CE' && candidate.strike === atm,
    );
    setLegs((current) => [
      ...current,
      {
        key: nextKey(),
        side: 'BUY',
        type: 'CE',
        strike: atm,
        lots: 1,
        ltp: row?.ltp ?? 0,
      },
    ]);
    setResult(null);
  };

  const removeLeg = (key: string) => {
    setLegs((current) => current.filter((leg) => leg.key !== key));
    setResult(null);
  };

  const buildInput = (): StrategyInput | null => {
    if (!chain) return null;
    return {
      spot: chain.spot,
      lotSize: chain.lotSize,
      expiry: chain.expiry,
      snapshotTime: chain.snapshotTime,
      rate: Number(ratePercent) / 100,
      legs: legs.map((leg) => ({
        side: leg.side,
        type: leg.type,
        strike: Number(leg.strike),
        lots: Number(leg.lots),
        ltp: Number(leg.ltp),
      })),
    };
  };

  const preview = async () => {
    const input = buildInput();
    if (!input) return;
    setBusy(true);
    setError(null);
    try {
      setResult(
        await apiFetch<StrategyResult>('/engine/preview', {
          method: 'POST',
          body: JSON.stringify(input),
        }),
      );
    } catch (caught) {
      setResult(null);
      setError((caught as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    const input = buildInput();
    if (!input) return;
    if (!name.trim()) {
      setError('Give the strategy a name before saving.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const saved = await apiFetch<{ id: string }>('/strategies', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          chainId: chain?.id,
          ...input,
        }),
      });
      router.push(`/app/results/${saved.id}`);
    } catch (caught) {
      if (caught instanceof ApiError) setError(caught.message);
      else setError((caught as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (!chain) {
    return (
      <div className="container">
        <p className="muted">Loading option chain…</p>
        {error && <div className="alert alert-error">{error}</div>}
        <Link href="/app/upload" className="btn btn-ghost">
          Upload a chain
        </Link>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card-head" style={{ marginBottom: '1.2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.9rem' }}>Strategy builder</h1>
          <p className="muted" style={{ marginBottom: 0 }}>
            {chain.symbol} · spot {formatPrice(chain.spot)} · lot size{' '}
            {chain.lotSize} · expiry {chain.expiry} · {chain.rows.length} chain
            rows
          </p>
        </div>
        <Link href="/app" className="btn btn-ghost">
          Back to dashboard
        </Link>
      </div>

      <div className="card">
        <div className="form-grid">
          <div className="field">
            <label htmlFor="name">Strategy name</label>
            <input
              id="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={80}
            />
          </div>
          <div className="field">
            <label htmlFor="rate">Risk-free rate (%)</label>
            <input
              id="rate"
              type="number"
              min="0"
              step="0.1"
              value={ratePercent}
              onChange={(event) => setRatePercent(event.target.value)}
            />
          </div>
        </div>

        <hr />

        <div className="preset-row">
          {(Object.keys(PRESET_LABELS) as PresetKind[]).map((kind) => (
            <button
              key={kind}
              type="button"
              className="pill"
              onClick={() => applyPreset(kind)}
            >
              {PRESET_LABELS[kind]}
            </button>
          ))}
        </div>

        <div className="legs">
          {legs.map((leg, index) => (
            <div className="leg-row" key={leg.key}>
              <div className="field">
                <label>Leg {index + 1} side</label>
                <select
                  value={leg.side}
                  onChange={(event) =>
                    updateLeg(leg.key, {
                      side: event.target.value as Side,
                    })
                  }
                >
                  <option value="BUY">BUY</option>
                  <option value="SELL">SELL</option>
                </select>
              </div>
              <div className="field">
                <label>Type</label>
                <select
                  value={leg.type}
                  onChange={(event) =>
                    updateLeg(leg.key, {
                      type: event.target.value as OptionType,
                    })
                  }
                >
                  <option value="CE">CE (call)</option>
                  <option value="PE">PE (put)</option>
                </select>
              </div>
              <div className="field">
                <label>Strike</label>
                <select
                  value={leg.strike}
                  onChange={(event) =>
                    updateLeg(leg.key, {
                      strike: Number(event.target.value),
                    })
                  }
                >
                  {strikes.map((strike) => (
                    <option key={strike} value={strike}>
                      {strike.toLocaleString('en-IN')}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Lots</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={leg.lots}
                  onChange={(event) =>
                    updateLeg(leg.key, {
                      lots: Number(event.target.value),
                    })
                  }
                />
              </div>
              <div className="field">
                <label>Premium / unit</label>
                <input
                  type="number"
                  min="0"
                  step="0.05"
                  value={leg.ltp}
                  onChange={(event) =>
                    updateLeg(leg.key, {
                      ltp: Number(event.target.value),
                    })
                  }
                />
              </div>
              <button
                type="button"
                className="btn btn-danger btn-sm leg-remove"
                onClick={() => removeLeg(leg.key)}
                disabled={legs.length === 1}
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        <div className="actions">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={addLeg}
            disabled={legs.length >= 4}
          >
            + Add leg ({legs.length}/4)
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={preview}
            disabled={busy}
          >
            {busy ? 'Calculating…' : 'Preview payoff'}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={save}
            disabled={saving}
          >
            {saving ? 'Saving…' : 'Save strategy'}
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        <p className="muted small" style={{ marginTop: '0.8rem' }}>
          Premiums are pre-filled from the chain when you change a strike or
          type, and remain editable. Snapshot time is {chain.snapshotTime}.
        </p>
      </div>

      {smile && smile.points.length > 0 && (
        <div className="card">
          <div className="card-head">
            <h2>Implied volatility smile</h2>
            <span className="muted small">
              One solved IV per strike from the uploaded LTPs (risk-free rate{' '}
              {((Number(ratePercent) || 0) / 100).toFixed(3)})
            </span>
          </div>
          <SmileChart smile={smile} />
          <p className="muted small" style={{ marginBottom: 0 }}>
            Calls and puts use the same spot, expiry and rate, so differences
            between the two curves are pure skew in the quoted premiums. Missing
            points are strikes whose LTP had no positive implied volatility.
          </p>
        </div>
      )}

      {result && (
        <section>
          <div className="card-head">
            <h2 style={{ fontSize: '1.4rem' }}>Preview</h2>
            <span className="muted small">
              Nothing is saved until you press “Save strategy”.
            </span>
          </div>
          <ResultView result={result} />
        </section>
      )}
    </div>
  );
}

export default function BuilderPage() {
  return (
    <RequireAuth>
      <Suspense
        fallback={
          <div className="container">
            <p className="muted">Loading builder…</p>
          </div>
        }
      >
        <BuilderInner />
      </Suspense>
    </RequireAuth>
  );
}
