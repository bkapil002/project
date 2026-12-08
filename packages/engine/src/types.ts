/**
 * Shared domain types for the OptionLens pricing engine.
 * Everything here is plain data – the engine has no database or HTTP code.
 */

export type OptionType = 'CE' | 'PE';
export type Side = 'BUY' | 'SELL';

/** One leg as entered by the user. `ltp` is the premium per unit. */
export interface LegInput {
  side: Side;
  type: OptionType;
  strike: number;
  lots: number;
  ltp: number;
}

export interface StrategyInput {
  /** Spot price of the underlying at snapshot time. */
  spot: number;
  /** Units per lot, e.g. 75 for NIFTY. */
  lotSize: number;
  /** Expiry date, `YYYY-MM-DD`. Expiry is always 15:30 IST. */
  expiry: string | Date;
  /** ISO timestamp of the chain snapshot, e.g. `2026-12-01T09:20:15+05:30`. */
  snapshotTime: string | Date;
  /** Continuously compounded risk-free rate, e.g. 0.065 for 6.5%. */
  rate: number;
  legs: LegInput[];
}

/** Raw Black-Scholes Greeks per unit of the underlying. */
export interface Greeks {
  /** Change in option value per 1.0 move in spot. */
  delta: number;
  /** Change in delta per 1.0 move in spot. */
  gamma: number;
  /** Change in option value per calendar day. */
  theta: number;
  /** Change in option value per 1 IV point (1 percentage point = 0.01 vol). */
  vega: number;
}

export interface LegResult extends LegInput {
  /** Solved implied volatility, or null when no valid IV exists. */
  iv: number | null;
  /** Why IV could not be solved, if applicable. */
  ivError?: string;
  /** Long-convention Greeks per unit, before side sign and position size. */
  unitGreeks: Greeks | null;
  /** Greeks for this leg's position: side sign applied, × lots × lot size. */
  positionGreeks: Greeks | null;
}

export interface PayoffPoint {
  spot: number;
  /** Strategy P&L at expiry (rupees). */
  expiryPnl: number;
  /**
   * Mark-to-market P&L today using each leg's solved IV (rupees).
   * Null when no leg had a usable IV.
   */
  todayPnl: number | null;
}

export type Money = number | 'Unlimited';

export interface StrategyResult {
  input: StrategyInput;
  /** Time from snapshot to 15:30 IST on expiry, in years. */
  timeToExpiryYears: number;
  legs: LegResult[];
  /** Positive = net debit paid, negative = net credit received (rupees). */
  netPremium: number;
  /** Net position Greeks (sold legs already signed, scaled by lots × lot size). */
  netGreeks: Greeks;
  /** True when at least one leg had no IV, so net Greeks are partial. */
  hasMissingGreeks: boolean;
  /** Maximum possible P&L in rupees, or 'Unlimited'. */
  maxProfit: Money;
  /** Maximum possible loss in rupees as a positive number, or 'Unlimited'. */
  maxLoss: Money;
  /** Exact breakeven spot prices, ascending. */
  breakevens: number[];
  /** Chart-ready P&L samples for expiry and for today. */
  payoff: PayoffPoint[];
  warnings: string[];
}
