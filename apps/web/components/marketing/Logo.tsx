import Link from 'next/link';

type LogoMarkProps = {
  className?: string;
};

export function LogoMark({ className = 'h-9 w-9' }: LogoMarkProps) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-[11px] bg-logo-gradient shadow-[0_6px_18px_rgba(91,108,255,0.35)] ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="white"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-[62%] w-[62%]"
      >
        <path d="M4 17.5 9 11l3.2 3.2L20 5.5" />
        <path d="M4 20h16" opacity="0.45" strokeWidth={1.5} />
      </svg>
    </span>
  );
}

type LogoProps = {
  href?: string;
  className?: string;
  markClassName?: string;
};

export default function Logo({
  href = '/',
  className = '',
  markClassName = 'h-9 w-9',
}: LogoProps) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2.5 rounded-lg text-optionlens-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-optionlens-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-optionlens-bg ${className}`}
      aria-label="OptionLens home"
    >
      <LogoMark className={markClassName} />
      <span className="text-[1.08rem] font-bold tracking-[-0.025em]">
        OptionLens
      </span>
    </Link>
  );
}
