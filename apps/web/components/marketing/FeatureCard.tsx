import type { ReactNode } from 'react';

type FeatureCardProps = {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  className?: string;
};

export default function FeatureCard({
  icon,
  title,
  children,
  className = '',
}: FeatureCardProps) {
  return (
    <article
      className={`group rounded-[22px] border border-white/[0.14] bg-white/[0.06] p-5 shadow-glass backdrop-blur-[18px] transition duration-300 hover:-translate-y-1 hover:border-white/[0.22] hover:bg-white/[0.08] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-6 ${className}`}
    >
      <span className="grid h-11 w-11 place-items-center rounded-[13px] border border-optionlens-indigo/25 bg-optionlens-indigo/[0.12] text-[#AAB7FF]">
        {icon}
      </span>
      <h3 className="mt-5 text-[1.02rem] font-semibold tracking-[-0.015em] text-optionlens-text">
        {title}
      </h3>
      <p className="mt-2.5 text-sm leading-6 text-optionlens-muted">
        {children}
      </p>
    </article>
  );
}
