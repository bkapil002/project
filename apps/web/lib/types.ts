export type OptionType = 'CE' | 'PE';
export type Side = 'BUY' | 'SELL';

export interface Greeks {
  delta: number;
  gamma: number;
  theta: number;
  vega: number;
}

export interface LegInput {
  side: Side;
  type: OptionType;
  strike: number;
  lots: number;
  ltp: number;
}

export interface LegResult extends LegInput {
  iv: number | null;
  ivError?: string;
  unitGreeks: Greeks | null;
  positionGreeks: Greeks | null;
}

export interface PayoffPoint {
  spot: number;
  expiryPnl: number;
  todayPnl: number | null;
}

export type Money = number | 'Unlimited';

export interface StrategyInput {
  spot: number;
  lotSize: number;
  expiry: string;
  snapshotTime: string;
  rate: number;
  legs: LegInput[];
}

export interface StrategyResult {
  input: StrategyInput;
  timeToExpiryYears: number;
  legs: LegResult[];
  netPremium: number;
  netGreeks: Greeks;
  hasMissingGreeks: boolean;
  maxProfit: Money;
  maxLoss: Money;
  breakevens: number[];
  payoff: PayoffPoint[];
  warnings: string[];
}

export interface ChainRow {
  strike: number;
  type: OptionType;
  ltp: number;
  bid: number;
  ask: number;
  oi: number;
}

export interface Chain {
  id: string;
  symbol: string;
  expiry: string;
  spot: number;
  lotSize: number;
  snapshotTime: string;
  rows: ChainRow[];
  createdAt?: string;
}

export interface SmilePoint {
  strike: number;
  ce: number | null;
  pe: number | null;
}

export interface Smile {
  id: string;
  symbol: string;
  spot: number;
  expiry: string;
  snapshotTime: string;
  points: SmilePoint[];
}

export interface StrategySummary {
  id: string;
  name: string;
  spot: number;
  lotSize: number;
  expiry: string;
  createdAt: string;
  legCount: number;
}

export interface SavedStrategy {
  id: string;
  name: string;
  chainId?: string | null;
  createdAt: string;
  input: StrategyInput;
  result: StrategyResult;
}

export interface AuthUserInfo {
  id: string;
  email: string;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUserInfo;
}

export interface ExplainResponse {
  provider: string;
  explanation: string;
  warning?: string;
  detail?: string;
}
