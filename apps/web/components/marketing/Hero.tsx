import Link from 'next/link';
import PayoffChartCard from '@/components/marketing/PayoffChartCard';
import { ArrowRightIcon, CheckIcon } from '@/components/marketing/icons';

const ticks = [
  'Black–Scholes pricing',
  'Exact breakevens',
  'No investment advice',
];

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-optionlens-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-optionlens-bg';

export default function Hero() {
  return (
    <section className="relative pt-14 sm:pt-20 lg:pt-24">
      <div className="mx-auto grid max-w-[1200px] items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.04fr_0.96fr] lg:gap-16">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.05] px-3.5 py-1.5 text-[11.5px] font-medium text-optionlens-muted backdrop-blur-[18px]">
            <span
              className="h-1.5 w-1.5 rounded-full bg-optionlens-cyan"
              aria-hidden="true"
            />
            Options strategy analyser
          </span>

          <h1 className="mt-6 max-w-[620px] text-[2.6rem] font-bold leading-[1.04] tracking-[-0.04em] text-optionlens-text sm:text-[3.2rem] lg:text-[3.5rem]">
            See the risk before you place the trade.
          </h1>

          <p className="mt-5 max-w-[540px] text-[1.02rem] leading-7 text-optionlens-muted sm:text-lg sm:leading-8">
            Build a straddle, a bull call spread or an iron condor from a real
            option chain. OptionLens prices every leg and shows exact payoff,
            breakevens and Greeks — at expiry and today.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href="/login"
              className={`inline-flex h-12 items-center justify-center gap-2 rounded-[14px] bg-primary-button px-5 text-sm font-semibold text-white shadow-primary transition hover:brightness-110 ${focusRing}`}
            >
              Try the demo
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <a
              href="#how"
              className={`inline-flex h-12 items-center justify-center rounded-[14px] border border-white/[0.14] bg-white/[0.06] px-5 text-sm font-semibold text-optionlens-text backdrop-blur-[18px] transition hover:border-white/[0.22] hover:bg-white/[0.09] ${focusRing}`}
            >
              See how it works
            </a>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-[13px] text-optionlens-muted">
            {ticks.map((tick) => (
              <li key={tick} className="inline-flex items-center gap-2">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-optionlens-profit/[0.1] text-optionlens-profit ring-1 ring-inset ring-optionlens-profit/25">
                  <CheckIcon className="h-3 w-3" />
                </span>
                {tick}
              </li>
            ))}
          </ul>
        </div>

        <div className="pb-8 lg:pb-6">
          <PayoffChartCard />
        </div>
      </div>
    </section>
  );
}
