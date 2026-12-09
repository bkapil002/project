import type { StrategyResult } from '@/lib/types';
import {
  formatGreek,
  formatPercent,
  formatPrice,
  formatRupees,
} from '@/lib/format';
import PayoffChart from './PayoffChart';

export default function ResultView({ result }: { result: StrategyResult }) {
  const premiumLabel =
    result.netPremium >= 0 ? 'Net premium paid' : 'Net premium received';
  const hasUnlimitedLoss = result.maxLoss === 'Unlimited';

  return (
    <>
      {hasUnlimitedLoss && (
        <div className="alert alert-error" role="alert">
          <strong>Unlimited-loss risk.</strong> This expiry payoff has no
          theoretical maximum loss. Review the sold option legs before relying
          on this analysis.
        </div>
      )}

      {result.hasMissingGreeks && (
        <div className="alert alert-warn" role="status">
          <strong>Partial Greek calculation.</strong> At least one leg has no
          valid implied volatility, so the net Greeks and today P&amp;L curve
          exclude that leg. See the leg warning below.
        </div>
      )}

      <div className="stat-grid">
        <div className="stat">
          <span className="stat-label">{premiumLabel}</span>
          <span className="stat-value">
            {formatRupees(Math.abs(result.netPremium))}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Max profit</span>
          <span className="stat-value profit">
            {formatRupees(result.maxProfit)}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Max loss</span>
          <span className="stat-value loss">
            {formatRupees(result.maxLoss)}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">
            Breakeven{result.breakevens.length === 1 ? '' : 's'}
          </span>
          <span className="stat-value">
            {result.breakevens.length > 0
              ? result.breakevens
                  .map((value) => Math.round(value).toLocaleString('en-IN'))
                  .join(' / ')
              : '—'}
          </span>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <h2>P&amp;L at expiry vs today</h2>
          <span className="muted small">
            Today = Black-Scholes mark-to-market at each leg&apos;s solved IV
          </span>
        </div>
        <PayoffChart result={result} />
      </div>

      <div className="card">
        <h2>Legs and position Greeks</h2>
        <p className="muted small">
          Greeks are signed for sold legs and multiplied by lots × lot size.
          Theta is per calendar day; vega is per 1 IV point.
        </p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Leg</th>
                <th>Lots</th>
                <th>LTP</th>
                <th>IV</th>
                <th>Delta</th>
                <th>Gamma</th>
                <th>Theta / day</th>
                <th>Vega / pt</th>
              </tr>
            </thead>
            <tbody>
              {result.legs.map((leg, index) => (
                <tr key={`${leg.side}-${leg.strike}-${leg.type}-${index}`}>
                  <td>
                    <span
                      className={`badge ${
                        leg.side === 'BUY' ? 'badge-buy' : 'badge-sell'
                      }`}
                    >
                      {leg.side}
                    </span>{' '}
                    {leg.strike.toLocaleString('en-IN')}{' '}
                    <span
                      className={`badge ${
                        leg.type === 'CE' ? 'badge-ce' : 'badge-pe'
                      }`}
                    >
                      {leg.type}
                    </span>
                  </td>
                  <td>{leg.lots}</td>
                  <td>{formatPrice(leg.ltp)}</td>
                  <td title={leg.ivError}>{formatPercent(leg.iv)}</td>
                  <td>
                    {leg.positionGreeks
                      ? formatGreek(leg.positionGreeks.delta)
                      : '—'}
                  </td>
                  <td>
                    {leg.positionGreeks
                      ? formatGreek(leg.positionGreeks.gamma, 4)
                      : '—'}
                  </td>
                  <td>
                    {leg.positionGreeks
                      ? formatGreek(leg.positionGreeks.theta)
                      : '—'}
                  </td>
                  <td>
                    {leg.positionGreeks
                      ? formatGreek(leg.positionGreeks.vega)
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>Net</td>
                <td colSpan={3} />
                <td>{formatGreek(result.netGreeks.delta)}</td>
                <td>{formatGreek(result.netGreeks.gamma, 4)}</td>
                <td>{formatGreek(result.netGreeks.theta)}</td>
                <td>{formatGreek(result.netGreeks.vega)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {result.warnings.length > 0 && (
        <div className="alert alert-warn">
          <strong>Some legs could not be priced.</strong>
          <ul>
            {result.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
