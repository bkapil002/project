import type { Chain, LegInput, OptionType } from './types';

export type PresetKind = 'straddle' | 'bull-call' | 'iron-condor';

export const PRESET_LABELS: Record<PresetKind, string> = {
  straddle: 'Long straddle',
  'bull-call': 'Bull call spread',
  'iron-condor': 'Iron condor',
};

function sorted(chain: Chain, type: OptionType) {
  return chain.rows
    .filter((row) => row.type === type)
    .sort((a, b) => a.strike - b.strike);
}

function ltpFor(chain: Chain, type: OptionType, strike: number): number {
  const row = chain.rows.find(
    (candidate) => candidate.type === type && candidate.strike === strike,
  );
  return row?.ltp ?? 0;
}

function closestStrike(chain: Chain): number {
  const strikes = [...new Set(chain.rows.map((row) => row.strike))].sort(
    (a, b) => a - b,
  );
  return strikes.reduce(
    (best, strike) =>
      Math.abs(strike - chain.spot) < Math.abs(best - chain.spot)
        ? strike
        : best,
    strikes[0],
  );
}

function nearestBelow(strikes: number[], target: number): number {
  const below = strikes.filter((strike) => strike <= target);
  return below.length > 0 ? below[below.length - 1] : strikes[0];
}

function nearestAbove(strikes: number[], target: number): number {
  const above = strikes.filter((strike) => strike >= target);
  return above.length > 0 ? above[0] : strikes[strikes.length - 1];
}

/**
 * Builds preset legs from the uploaded chain. Throws a readable error when the
 * chain does not contain enough strikes for the chosen structure.
 */
export function makePreset(kind: PresetKind, chain: Chain): LegInput[] {
  const ce = sorted(chain, 'CE');
  const pe = sorted(chain, 'PE');
  const atm = closestStrike(chain);

  if (kind === 'straddle') {
    return [
      {
        side: 'BUY',
        type: 'CE',
        strike: atm,
        lots: 1,
        ltp: ltpFor(chain, 'CE', atm),
      },
      {
        side: 'BUY',
        type: 'PE',
        strike: atm,
        lots: 1,
        ltp: ltpFor(chain, 'PE', atm),
      },
    ];
  }

  if (kind === 'bull-call') {
    const buyIndex = ce.findIndex((row) => row.strike >= atm);
    const sellIndex = Math.min(buyIndex + 1, ce.length - 1);
    if (buyIndex < 0 || sellIndex === buyIndex) {
      throw new Error(
        'The chain needs at least two call strikes above the spot',
      );
    }
    return [
      {
        side: 'BUY',
        type: 'CE',
        strike: ce[buyIndex].strike,
        lots: 1,
        ltp: ce[buyIndex].ltp,
      },
      {
        side: 'SELL',
        type: 'CE',
        strike: ce[sellIndex].strike,
        lots: 1,
        ltp: ce[sellIndex].ltp,
      },
    ];
  }

  // Iron condor: buy a wing, sell a nearer strike on each side of spot.
  const putStrikes = pe.map((row) => row.strike);
  const callStrikes = ce.map((row) => row.strike);
  if (putStrikes.length < 2 || callStrikes.length < 2) {
    throw new Error('The chain needs at least two put and two call strikes');
  }

  const shortPut = nearestBelow(putStrikes, chain.spot * 0.99);
  const longPut = nearestBelow(putStrikes, shortPut - 1);
  const shortCall = nearestAbove(callStrikes, chain.spot * 1.01);
  const longCall = nearestAbove(callStrikes, shortCall + 1);

  if (longPut >= shortPut || longCall <= shortCall) {
    throw new Error('The chain is too narrow for an iron condor');
  }

  return [
    {
      side: 'BUY',
      type: 'PE',
      strike: longPut,
      lots: 1,
      ltp: ltpFor(chain, 'PE', longPut),
    },
    {
      side: 'SELL',
      type: 'PE',
      strike: shortPut,
      lots: 1,
      ltp: ltpFor(chain, 'PE', shortPut),
    },
    {
      side: 'SELL',
      type: 'CE',
      strike: shortCall,
      lots: 1,
      ltp: ltpFor(chain, 'CE', shortCall),
    },
    {
      side: 'BUY',
      type: 'CE',
      strike: longCall,
      lots: 1,
      ltp: ltpFor(chain, 'CE', longCall),
    },
  ];
}
