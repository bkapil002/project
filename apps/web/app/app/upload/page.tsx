'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import RequireAuth from '@/components/RequireAuth';
import { ApiError, apiFetch, toIstIso } from '@/lib/api';
import type { Chain } from '@/lib/types';

interface RowError {
  row: number;
  message: string;
}

function rowErrors(error: unknown): RowError[] {
  if (error instanceof ApiError) {
    const details = error.details as { errors?: RowError[] } | undefined;
    return details?.errors ?? [];
  }
  return [];
}

function UploadInner() {
  const router = useRouter();
  const [spot, setSpot] = useState('24000');
  const [lotSize, setLotSize] = useState('75');
  const [snapshot, setSnapshot] = useState('2026-12-01T09:20');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<RowError[]>([]);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setFields([]);
    if (!file) {
      setError('Choose a CSV file first.');
      return;
    }

    const form = new FormData();
    form.append('file', file);
    form.append('spot', spot);
    form.append('lotSize', lotSize);
    form.append('snapshotTime', toIstIso(snapshot));

    setBusy(true);
    try {
      const chain = await apiFetch<Chain>('/chains', {
        method: 'POST',
        body: form,
      });
      router.push(`/app/builder?chainId=${chain.id}`);
    } catch (caught) {
      setError((caught as Error).message);
      setFields(rowErrors(caught));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 760 }}>
      <div className="card-head" style={{ marginBottom: '1.2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.9rem' }}>Upload an option chain</h1>
          <p className="muted" style={{ marginBottom: 0 }}>
            The CSV must contain{' '}
            <code>symbol,expiry,strike,type,ltp,bid,ask,oi</code>.
          </p>
        </div>
        <Link href="/app" className="btn btn-ghost">
          Back to dashboard
        </Link>
      </div>

      <div className="alert alert-info">
        New here?{' '}
        <a href="/sample-option-chain.csv" download>
          Download the sample NIFTY chain
        </a>{' '}
        and upload it with spot <code>24000</code>, lot size <code>75</code> and
        snapshot <code>2026-12-01 09:20 IST</code>.
      </div>

      <form className="card" onSubmit={submit}>
        <div className="form-grid">
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label htmlFor="file">Option chain CSV</label>
            <input
              id="file"
              type="file"
              accept=".csv,text/csv"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="spot">Spot price</label>
            <input
              id="spot"
              type="number"
              min="0.01"
              step="0.05"
              value={spot}
              onChange={(event) => setSpot(event.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="lotSize">Lot size</label>
            <input
              id="lotSize"
              type="number"
              min="1"
              step="1"
              value={lotSize}
              onChange={(event) => setLotSize(event.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="snapshot">Snapshot time (IST)</label>
            <input
              id="snapshot"
              type="datetime-local"
              value={snapshot}
              onChange={(event) => setSnapshot(event.target.value)}
              required
            />
          </div>
        </div>

        <div className="actions">
          <button className="btn btn-primary" type="submit" disabled={busy}>
            {busy ? 'Validating…' : 'Upload and validate'}
          </button>
        </div>

        {error && (
          <div className="alert alert-error">
            {error}
            {fields.length > 0 && (
              <ul>
                {fields.map((field, index) => (
                  <li key={`${field.row}-${index}`}>
                    {field.row > 0 ? `Row ${field.row}: ` : ''}
                    {field.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </form>
    </div>
  );
}

export default function UploadPage() {
  return (
    <RequireAuth>
      <UploadInner />
    </RequireAuth>
  );
}
