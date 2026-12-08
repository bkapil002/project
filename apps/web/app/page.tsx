import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="container">
      <section className="hero">
        <span className="eyebrow">Index options · NIFTY / BANKNIFTY</span>
        <h1 className="gradient-text">
          See the payoff before you place the trade.
        </h1>
        <p className="lead">
          OptionLens turns an option-chain snapshot into a multi-leg strategy,
          prices every leg with Black-Scholes, and shows exact payoff, maximum
          profit and loss, breakevens and Greeks — at expiry and today.
        </p>
        <div className="actions">
          <Link href="/login" className="btn btn-primary">
            Open the demo
          </Link>
          <Link href="/signup" className="btn btn-ghost">
            Create an account
          </Link>
          <a href="/sample-option-chain.csv" className="btn btn-ghost" download>
            Download sample CSV
          </a>
        </div>
        <p className="muted small" style={{ marginTop: '1rem' }}>
          Demo login: <code>demo@optionlens.app</code> / <code>demo1234</code>
        </p>
      </section>

      <div className="feature-grid">
        <div className="card">
          <h2>1 · Upload a chain</h2>
          <p className="muted">
            Bring a CSV with{' '}
            <code>symbol, expiry, strike, type, ltp, bid, ask, oi</code>. Every
            bad row is rejected with its line number — bid above ask, negative
            prices and duplicate strikes are caught before anything is saved.
          </p>
        </div>
        <div className="card">
          <h2>2 · Build a strategy</h2>
          <p className="muted">
            Add one to four BUY/SELL legs, or start from a preset: long
            straddle, bull call spread or iron condor. Premiums come straight
            from the uploaded chain.
          </p>
        </div>
        <div className="card">
          <h2>3 · Read the risk</h2>
          <p className="muted">
            Exact breakevens, max profit and max loss (with “Unlimited” when it
            is truly unbounded), a net-premium summary and per-leg Greeks signed
            for sold positions.
          </p>
        </div>
        <div className="card">
          <h2>4 · Explain it</h2>
          <p className="muted">
            One click sends the numbers to an LLM that explains the bet, the
            worst case and how time and volatility bite — using only the figures
            it was given. A deterministic mock provider runs without an API key.
          </p>
        </div>
      </div>

      <section className="card" style={{ marginTop: '2.5rem' }}>
        <h2>How the engine works</h2>
        <p className="muted">
          Time to expiry is measured to 15:30 IST on the expiry date. Each
          leg&apos;s implied volatility is solved from its LTP with
          Newton-Raphson (bisection fallback). Payoff at expiry is piecewise
          linear between strikes, so breakevens and extremes are computed
          exactly rather than read from a sampled chart. The “today” curve
          re-prices every leg with Black-Scholes at the same IVs.
        </p>
        <p className="muted small">
          Read the full write-up, including a hand-calculated bull call spread,
          in the project README.
        </p>
      </section>
    </div>
  );
}
