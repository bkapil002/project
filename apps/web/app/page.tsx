import Link from 'next/link';
import BackgroundOrbs from '@/components/marketing/BackgroundOrbs';
import Footer from '@/components/Footer';
import FeatureCard from '@/components/marketing/FeatureCard';
import Hero from '@/components/marketing/Hero';
import Navbar from '@/components/marketing/Navbar';
import {
  ArrowRightIcon,
  ChartIcon,
  ChatIcon,
  SigmaIcon,
} from '@/components/marketing/icons';

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-optionlens-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-optionlens-bg';

const steps = [
  {
    title: 'Upload a chain',
    body: 'Drop in a CSV snapshot with spot, lot size and expiry. Bad rows are rejected with their line number.',
  },
  {
    title: 'Build the strategy',
    body: 'Add up to four legs, or start from a preset. Premiums come from the chain and stay editable.',
  },
  {
    title: 'Read the result',
    body: 'See exact payoff, max profit and loss, breakevens, per-leg Greeks and a plain-English explanation.',
  },
];

export default function LandingPage() {
  return (
    <div className="marketing relative isolate min-h-screen overflow-hidden bg-optionlens-bg font-sans text-optionlens-text">
      <BackgroundOrbs />

      <div className="relative">
        <Navbar />

        <Hero />

        <section
          id="features"
          className="relative scroll-mt-24 pt-20 sm:pt-28"
          aria-labelledby="features-heading"
        >
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
            <div className="max-w-[620px]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-optionlens-cyan">
                Inside the lens
              </p>
              <h2
                id="features-heading"
                className="mt-3 text-[2rem] font-bold tracking-[-0.035em] sm:text-[2.5rem]"
              >
                The numbers, not the narrative.
              </h2>
              <p className="mt-4 text-[1.02rem] leading-7 text-optionlens-muted">
                Every output is tied to the chain you uploaded and the legs you
                built. No sampled chart, no invented figures.
              </p>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-3 md:gap-5">
              <FeatureCard
                icon={<ChartIcon className="h-5 w-5" />}
                title="Payoff and breakevens"
              >
                Corners are evaluated exactly at every strike, so max profit,
                max loss and both breakevens come from the arithmetic — not a
                sampled line.
              </FeatureCard>
              <FeatureCard
                icon={<SigmaIcon className="h-5 w-5" />}
                title="Greeks per leg and net"
              >
                Delta, gamma, theta and vega for each leg, signed for sold
                positions and scaled by lots and lot size, with a net row.
              </FeatureCard>
              <FeatureCard
                icon={<ChatIcon className="h-5 w-5" />}
                title="Plain-English explanation"
              >
                Send the saved strategy to the explainer and get the bet, the
                worst case and how time and volatility change the result.
              </FeatureCard>
            </div>
          </div>
        </section>

        <section
          id="how"
          className="relative scroll-mt-24 pt-20 sm:pt-28"
          aria-labelledby="how-heading"
        >
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
            <div className="rounded-[28px] border border-white/[0.14] bg-white/[0.06] p-6 shadow-glass backdrop-blur-[18px] sm:p-8 lg:p-10">
              <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-14">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-optionlens-cyan">
                    How it works
                  </p>
                  <h2
                    id="how-heading"
                    className="mt-3 text-[1.8rem] font-bold leading-tight tracking-[-0.03em] sm:text-[2.1rem]"
                  >
                    From chain to decision in three steps.
                  </h2>
                  <p className="mt-4 text-sm leading-6 text-optionlens-muted">
                    Time is measured to 15:30 IST on expiry. Implied volatility
                    is solved from each leg’s last price, and the same inputs
                    drive both the expiry and today curves.
                  </p>
                </div>

                <ol className="grid gap-3 sm:grid-cols-3">
                  {steps.map((step, index) => (
                    <li
                      key={step.title}
                      className="rounded-[18px] border border-white/[0.07] bg-[#0B1220]/30 p-4"
                    >
                      <span className="grid h-9 w-9 place-items-center rounded-full border border-optionlens-cyan/25 bg-optionlens-cyan/[0.08] font-mono text-xs font-semibold text-optionlens-cyan">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <h3 className="mt-4 text-sm font-semibold tracking-[-0.01em] text-optionlens-text">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-[13px] leading-5 text-optionlens-muted">
                        {step.body}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        <section
          className="relative pt-20 sm:pt-28"
          aria-labelledby="cta-heading"
        >
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
            <div className="relative overflow-hidden rounded-[28px] border border-white/[0.14] bg-white/[0.06] px-6 py-12 text-center shadow-glass backdrop-blur-[18px] sm:px-10 sm:py-16">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-28 left-1/2 h-64 w-[38rem] -translate-x-1/2 rounded-full bg-[#5B6CFF]/20 blur-[110px]"
              />
              <div className="relative">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-optionlens-cyan">
                  Ready when you are
                </p>
                <h2
                  id="cta-heading"
                  className="mt-3 text-[2rem] font-bold tracking-[-0.035em] sm:text-[2.5rem]"
                >
                  Try it with the sample chain
                </h2>
                <p className="mx-auto mt-4 max-w-[520px] text-[15px] leading-7 text-optionlens-muted">
                  Open the demo, upload the NIFTY snapshot and run an iron
                  condor. The full payoff, Greeks and explanation are one click
                  away.
                </p>
                <Link
                  href="/login"
                  className={`mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-[14px] bg-primary-button px-6 text-sm font-semibold text-white shadow-primary transition hover:brightness-110 ${focusRing}`}
                >
                  Open the demo
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <p className="mt-5 text-xs text-optionlens-muted">
                  Demo login{' '}
                  <span className="font-mono text-optionlens-text">
                    demo@optionlens.app
                  </span>{' '}
                  /{' '}
                  <span className="font-mono text-optionlens-text">
                    demo1234
                  </span>
                </p>
              </div>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </div>
  );
}
