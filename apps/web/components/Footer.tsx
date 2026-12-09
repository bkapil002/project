import Link from 'next/link';

/**
 * Multi-column site footer. Kept as a server component so it ships no JS.
 * The API origin is deliberately never rendered in the UI.
 */
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link href="/" className="brand" aria-label="OptionLens home">
            <span className="brand-mark" aria-hidden="true">
              OL
            </span>
            <span className="brand-text">
              Option<span>Lens</span>
            </span>
          </Link>
          <p className="muted small">
            An options strategy analyser for NIFTY/BANKNIFTY-style index
            options. Upload a chain, build a strategy, and read the exact
            payoff, breakevens and Greeks.
          </p>
          <p className="footer-note">
            Demonstration tool for a hiring assignment. Nothing here is
            investment advice.
          </p>
        </div>

        <div className="footer-col">
          <h4>Product</h4>
          <Link href="/app">Dashboard</Link>
          <Link href="/app/upload">Upload a chain</Link>
          <a href="/sample-option-chain.csv" download>
            Sample CSV
          </a>
          <Link href="/signup">Create an account</Link>
        </div>

        <div className="footer-col">
          <h4>Learn</h4>
          <Link href="/#features">Features</Link>
          <Link href="/#how">How it works</Link>
          <Link href="/login">Open the demo</Link>
          <a
            href="https://github.com/bkapil002/project"
            target="_blank"
            rel="noopener noreferrer"
          >
            Source code
          </a>
        </div>

        <div className="footer-col">
          <h4>Under the hood</h4>
          <span className="muted small">
            Next.js and NestJS, PostgreSQL for users and strategies, MongoDB for
            chain snapshots.
          </span>
          <span className="muted small">
            Black–Scholes pricing with a Newton–Raphson IV solver.
          </span>
          <span className="muted small">Full Stack Developer – Round 1.</span>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} OptionLens</span>
        <span>Markets carry risk. This is a demo, not advice.</span>
      </div>
    </footer>
  );
}
