import { StrategyResult } from '@optionlens/engine';
import { ExplainPayload } from './prompt';

export interface ExplainOutput {
  provider: string;
  explanation: string;
  warning?: string;
  detail?: string;
}

/**
 * One interface, two providers (mock and real LLM).
 * The env var EXPLAIN_PROVIDER selects which one is wired in.
 */
export abstract class ExplainService {
  abstract explain(payload: ExplainPayload): Promise<ExplainOutput>;
}

export function formatRupees(value: number | 'Unlimited'): string {
  if (value === 'Unlimited') return 'unlimited';
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}

export function describeDirection(result: StrategyResult): string {
  const delta = result.netGreeks.delta;
  if (Math.abs(delta) < 1e-6) return 'roughly neutral on direction';
  return delta > 0
    ? 'bullish (it gains if the index rises)'
    : 'bearish (it gains if the index falls)';
}
