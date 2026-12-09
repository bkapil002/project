import Link from 'next/link';
import { ReactNode } from 'react';

/**
 * Two-column shell for the login and sign-up pages: a short marketing panel on
 * the left and the form card on the right. Server component, no client JS.
 */
export default function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="container auth-shell">
      <aside className="auth-aside">
        <Link href="/" className="brand" aria-label="OptionLens home">
          <span className="brand-mark" aria-hidden="true">
            OL
          </span>
          <span className="brand-text">
            Option<span>Lens</span>
          </span>
        </Link>
        <h2>Price every leg. See every risk.</h2>
        <p className="muted small">
          OptionLens turns a raw option chain into a strategy you can actually
          reason about — before you place the trade.
        </p>
        <ul className="auth-points">
          <li>Exact payoff, max profit/loss and breakevens</li>
          <li>Implied volatility solved per leg, plus an IV smile</li>
          <li>Per-leg and net Greeks scaled by lots and lot size</li>
          <li>A plain-English explanation grounded in the saved numbers</li>
        </ul>
        <p className="auth-aside-foot">
          A hiring-assignment build. Not investment advice.
        </p>
      </aside>

      <section className="auth-card card" aria-labelledby="auth-title">
        <span className="eyebrow">{eyebrow}</span>
        <h1 id="auth-title">{title}</h1>
        <p className="muted">{subtitle}</p>
        {children}
        <div className="auth-footer">{footer}</div>
      </section>
    </div>
  );
}
