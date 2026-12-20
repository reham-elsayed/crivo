import type { ReactNode } from 'react';
import { Card } from '../ui/Card';

export interface AuthShellProps {
  title: string;
  description: string;
  topSlot?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}

const STAR_POINTS = [
  { left: '14%', top: '12%', size: 'size-1' },
  { left: '78%', top: '14%', size: 'size-1.5' },
  { left: '34%', top: '26%', size: 'size-1' },
  { left: '86%', top: '36%', size: 'size-1' },
  { left: '22%', top: '54%', size: 'size-1.5' },
  { left: '66%', top: '62%', size: 'size-1' },
  { left: '44%', top: '78%', size: 'size-1' },
  { left: '82%', top: '84%', size: 'size-1.5' },
];

/**
 * Shared two-column Cirvo authentication layout matching the Figma Auth frames
 * (left starry Art panel + right form surface).
 */
export function AuthShell({
  title,
  description,
  topSlot,
  children,
  footer,
}: AuthShellProps) {
  return (
    <div className="grid min-h-screen w-full grid-cols-1 bg-surface-default font-sans text-text-black lg:grid-cols-[minmax(380px,44%)_1fr]">
      {/* Left Starry Art Panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-surface-card bg-linear-to-b from-surface-card to-surface-card-linear p-10 text-text-inverse lg:flex">
        {/* Ambient starfield & glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 size-80 rounded-pill bg-brand-purple/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 size-96 rounded-pill bg-brand-cyan/15 blur-3xl"
        />
        {STAR_POINTS.map((star, index) => (
          <span
            key={index}
            aria-hidden="true"
            style={{ left: star.left, top: star.top }}
            className={[
              'pointer-events-none absolute rounded-pill bg-text-inverse/60',
              star.size,
            ].join(' ')}
          />
        ))}

        {/* Brand mark */}
        <div className="relative z-10 flex items-center gap-3">
          <svg
            className="size-9 shrink-0"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="auth-cirvo-grad"
                x1="2"
                y1="2"
                x2="30"
                y2="30"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="var(--color-brand-purple)" />
                <stop offset="50%" stopColor="var(--color-brand-cyan)" />
                <stop offset="100%" stopColor="var(--color-brand-blue)" />
              </linearGradient>
            </defs>
            <path
              d="M16 3C8.82 3 3 8.82 3 16s5.82 13 13 13c4.47 0 8.42-2.26 10.76-5.7l-4.24-2.83A7.98 7.98 0 0 1 16 24a8 8 0 1 1 6.52-12.63l4.24-2.83A12.97 12.97 0 0 0 16 3Z"
              fill="url(#auth-cirvo-grad)"
            />
            <circle cx="24" cy="16" r="3" fill="var(--color-brand-blue)" />
          </svg>
          <span className="font-display text-2xl font-bold tracking-tight text-text-inverse">
            cirvo
          </span>
        </div>

        {/* Center orbital visual */}
        <div className="relative z-10 my-auto flex flex-col gap-6 py-12">
          <div className="inline-flex w-fit items-center gap-2 rounded-pill border border-text-inverse/15 bg-text-inverse/5 px-3.5 py-1.5 text-xs font-medium text-text-inverse/90">
            <span className="size-2 rounded-pill bg-brand-cyan" aria-hidden="true" />
            Virtual Office for Cohorts &amp; Teams
          </div>

          <h2 className="font-display text-4xl font-bold leading-tight text-text-inverse">
            One live workspace for attendance, sessions, and mentorship.
          </h2>
          <p className="max-w-md text-base leading-relaxed text-text-inverse/75">
            Step into rooms, track cohort punctuality in real time, and keep
            every session organized from a single hub.
          </p>
        </div>

        <p className="relative z-10 text-xs text-text-inverse/60">
          Cirvo Workspace · Role-based portal for Admins, Mentors &amp; Students
        </p>
      </aside>

      {/* Right Form Column */}
      <main className="flex flex-col items-center justify-center bg-bg-default px-4 py-10 sm:px-8 lg:bg-surface-default">
        <div className="w-full max-w-[540px]">
          {/* Mobile brand header */}
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex size-8 items-center justify-center rounded-md bg-brand-primary font-display text-sm font-bold text-text-inverse">
              C
            </div>
            <span className="font-display text-xl font-bold text-text-black">
              cirvo
            </span>
          </div>

          <Card
            variant="default"
            className="border-border-subtle/70 p-6 sm:p-8 lg:border-none lg:shadow-none lg:p-2"
          >
            {topSlot && <div className="mb-5">{topSlot}</div>}

            <div className="mb-7 flex flex-col gap-2">
              <h1 className="font-display text-3xl font-bold tracking-tight text-text-black">
                {title}
              </h1>
              <p className="text-sm leading-5 text-text-disabled">{description}</p>
            </div>

            {children}

            {footer && <div className="mt-6">{footer}</div>}
          </Card>
        </div>
      </main>
    </div>
  );
}
