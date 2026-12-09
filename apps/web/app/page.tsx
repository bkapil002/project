import Link from 'next/link';

const stats = [
  { value: '1–4', label: 'legs per strategy' },
  { value: 'Exact', label: 'payoff & breakevens' },
  { value: 'Per leg', label: 'implied volatility' },
  { value: '0', label: 'figures invented by the model' },
];

const features = [
  {
    index: '01',
    title: 'Upload a chain',
    body: 'Bring a CSV with symbol, expiry, strike, type, ltp, bid, ask and oi. Every bad row is rejected with its line number — bid above ask, negative prices and duplicate strikes never reach the database.',
  },
  {
    index: '02',
    title: 'Build a strategy',
    body: 'Add one to four BUY/SELL legs, or start from a preset: long straddle, bull call spread or iron condor. Premiums come straight from the uploaded chain and stay editable.',
  },
  {
    index: '03',
    title: 'Read the risk',
    body: 'Exact breakevens, max profit and max loss (with “Unlimited” when it is truly unbounded), net premium, and per-leg Greeks signed for sold positions and scaled by lots.',
  },
  {
    index: '04',
    title: 'Explain it',
    body: 'One click sends the saved numbers to a provider that explains the bet, the worst case and how time and volatility bite. A deterministic mock runs without an API key.',
  },
];

const steps = [
  {
    title: 'Snapshot in',
    body: 'Upload the sample chain with spot 24,000, lot size 75 and an IST snapshot time.',
  },
  {
    title: 'Solve the legs',
    body: 'Each leg’s IV is solved from its LTP with Newton–Raphson and a bisection fallback.',
  },
  {
    title: 'Draw the payoff',
    body: 'Corners are evaluated exactly at every strike, so breakevens and extremes are not read off a sampled chart.',
  },
  {
    title: 'Explain the trade',
    body: 'The explainer only sees the stored result, never numbers typed into the browser.',
  },
];

export default function LandingPage() {
  return (
    <div className="landing">
      <section className="container hero hero-grid">
        <div className="hero-copy">
          <span className="eyebrow">Index options · NIFTY / BANKNIFTY</span>
          <h1 className="gradient-text">
            See the payoff before you place the trade.
          </h1>
          <p className="lead">
            OptionLens turns an option-chain snapshot into a multi-leg strategy,
            prices every leg with Black–Scholes, and shows exact payoff, maximum
            profit and loss, breakevens and Greeks — at expiry and today.
          </p>
          <div className="actions">
            <Link href="/login" className="btn btn-primary">
              Open the demo
            </Link>
            <Link href="/signup" className="btn btn-ghost">
              Create an account
            </Link>
            <a
              href="/sample-option-chain.csv"
              className="btn btn-ghost"
              download
            >
              Download sample CSV
            </a>
          </div>
          <p className="hero-note muted small">
            Demo login: <code>demo@optionlens.app</code> / <code>demo1234</code>
          </p>
        </div>

        <div className="hero-art" aria-hidden="true">
          <div className="hero-panel">
            <div className="hero-panel-head">
              <span>Bull call spread</span>
              <span className="badge badge-buy">+₹8,335 max</span>
            </div>
            <svg
              viewBox="0 0 320 170"
              className="hero-chart"
              role="presentation"
            >
              <defs>
                <linearGradient id="payoffFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5b8cff" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#5b8cff" stopOpacity="0" />
                </linearGradient>
              </defs>
              <line
                x1="0"
                y1="120"
                x2="320"
                y2="120"
                stroke="#24304d"
                strokeWidth="1"
              />
              <line
                x1="120"
                y1="8"
                x2="120"
                y2="162"
                stroke="#24304d"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <line
                x1="200"
                y1="8"
                x2="200"
                y2="162"
                stroke="#24304d"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <polygon
                points="0,150 120,150 200,60 320,60 320,170 0,170"
                fill="url(#payoffFill)"
              />
              <polyline
                points="0,150 120,150 200,60 320,60"
                fill="none"
                stroke="#5b8cff"
                strokeWidth="3"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <circle cx="120" cy="150" r="4.5" fill="#2fd18b" />
              <circle cx="200" cy="60" r="4.5" fill="#2fd18b" />
            </svg>
            <div className="hero-panel-foot">
              <span>
                <span className="dot dot-green" />
                Breakeven 24,089
              </span>
              <span>
                <span className="dot dot-blue" />
                Expiry P&amp;L
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="container hero-stats" aria-label="At a glance">
        {stats.map((stat) => (
          <div className="hero-stat" key={stat.label}>
            <strong>{stat.value}</strong>
            <span>{stat.label}</span>
          </div>
        ))}
      </section>

      <section id="features" className="container section">
        <div className="section-head">
          <span className="eyebrow">Inside OptionLens</span>
          <h2>From a raw chain to a defensible risk view</h2>
          <p className="lead">
            Four steps, no spreadsheet gymnastics and no hand-waved numbers.
          </p>
        </div>
        <div className="feature-grid">
          {features.map((feature) => (
            <article className="card feature-card" key={feature.index}>
              <span className="feature-index">{feature.index}</span>
              <h3>{feature.title}</h3>
              <p className="muted small">{feature.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="how" className="container section">
        <div className="section-head">
          <span className="eyebrow">How it works</span>
          <h2>The engine, in four moves</h2>
          <p className="lead">
            Time is measured to 15:30 IST on expiry. Everything else follows
            from the arithmetic.
          </p>
        </div>
        <div className="step-grid">
          {steps.map((step, index) => (
            <div className="step" key={step.title}>
              <span className="feature-index">{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </div>
          ))}
        </div>

        <div className="cta-band">
          <div>
            <h2>Try it with the sample chain</h2>
            <p className="muted small">
              Log in with the demo account, upload the CSV, and run a preset.
            </p>
          </div>
          <div className="actions">
            <Link href="/login" className="btn btn-primary">
              Open the demo
            </Link>
            <a
              href="/sample-option-chain.csv"
              className="btn btn-ghost"
              download
            >
              Download CSV
            </a>
          </div>
        </div>

        <p className="muted small section-note">
          Read the full write-up, including a hand-calculated bull call spread
          and the engine tests, in the project README.
        </p>
      </section>
    </div>
  );
}
