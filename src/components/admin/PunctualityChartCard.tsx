import { useState } from 'react';
import { Card, CardContent, CardHeader } from '../ui/Card';
import type { PunctualityDayPoint } from '../../data/adminData';

export interface PunctualityChartCardProps {
  data: PunctualityDayPoint[];
  isLoading?: boolean;
}

const CHART_HEIGHT_PX = 210;

/**
 * Stacked bar chart card displaying 14-day punctuality breakdown (`On time`, `Late`, `Absent`).
 */
export function PunctualityChartCard({
  data,
  isLoading = false,
}: PunctualityChartCardProps) {
  const [hoveredDay, setHoveredDay] = useState<PunctualityDayPoint | null>(null);

  const maxTotal = Math.max(
    1,
    ...data.map((point) => point.onTime + point.late + point.absent),
  );

  return (
    <Card variant="default" className="flex h-full flex-col justify-between rounded-xl">
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold leading-6 text-text-black">
            Punctuality, last 14 days
          </h2>

          <div className="flex flex-wrap items-center gap-5 text-sm text-text-black">
            <span className="inline-flex items-center gap-2">
              <span className="size-3 rounded-2xs bg-brand-blue" aria-hidden="true" />
              On time
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="size-3 rounded-2xs bg-text-on-warning" aria-hidden="true" />
              Late
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="size-3 rounded-2xs bg-text-on-error" aria-hidden="true" />
              Absent
            </span>
          </div>
        </div>

        <p className="min-h-5 text-xs text-text-disabled">
          {hoveredDay
            ? `${hoveredDay.fullDate}: ${hoveredDay.onTime} on time · ${hoveredDay.late} late · ${hoveredDay.absent} absent`
            : 'Hover or focus any day bar to inspect counts.'}
        </p>
      </CardHeader>

      <CardContent className="pb-6">
        {isLoading ? (
          <div
            className="flex items-end justify-between gap-2 pt-4"
            style={{ height: `${CHART_HEIGHT_PX + 28}px` }}
            aria-label="Loading chart"
          >
            {Array.from({ length: 14 }).map((_, idx) => (
              <div
                key={idx}
                className="h-full flex-1 animate-pulse rounded-sm bg-bg-subtle"
              />
            ))}
          </div>
        ) : data.length === 0 ? (
          <div className="flex h-56 items-center justify-center rounded-lg border border-dashed border-border-subtle bg-bg-subtle px-4 text-center text-sm text-text-disabled">
            No punctuality history available for this period.
          </div>
        ) : (
          <div className="relative pt-4">
            {/* Horizontal grid lines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-4 flex flex-col justify-between"
              style={{ height: `${CHART_HEIGHT_PX}px` }}
            >
              {[0, 1, 2, 3].map((line) => (
                <div key={line} className="w-full border-b border-border-subtle/60" />
              ))}
            </div>

            {/* Bars */}
            <div
              className="relative z-10 flex items-end justify-between gap-1.5 sm:gap-2.5"
              style={{ height: `${CHART_HEIGHT_PX}px` }}
            >
              {data.map((point) => {
                const total = point.onTime + point.late + point.absent;
                const heightScale = total / maxTotal;
                const onTimePct = total > 0 ? (point.onTime / total) * 100 : 0;
                const latePct = total > 0 ? (point.late / total) * 100 : 0;
                const absentPct = total > 0 ? (point.absent / total) * 100 : 0;

                return (
                  <button
                    key={point.id}
                    type="button"
                    onMouseEnter={() => setHoveredDay(point)}
                    onMouseLeave={() => setHoveredDay(null)}
                    onFocus={() => setHoveredDay(point)}
                    onBlur={() => setHoveredDay(null)}
                    aria-label={`${point.fullDate}: ${point.onTime} on time, ${point.late} late, ${point.absent} absent`}
                    className="group flex h-full flex-1 cursor-pointer flex-col justify-end rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focused"
                  >
                    <div
                      className="flex w-full flex-col-reverse gap-0.5 transition-opacity group-hover:opacity-85"
                      style={{ height: `${Math.round(heightScale * 100)}%` }}
                    >
                      {point.onTime > 0 && (
                        <div
                          className="w-full rounded-b-xs bg-brand-blue"
                          style={{ height: `${onTimePct}%` }}
                        />
                      )}
                      {point.late > 0 && (
                        <div
                          className="w-full bg-text-on-warning"
                          style={{ height: `${latePct}%` }}
                        />
                      )}
                      {point.absent > 0 && (
                        <div
                          className="w-full rounded-t-xs bg-text-on-error"
                          style={{ height: `${absentPct}%` }}
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Day axis labels */}
            <div className="mt-2 flex items-center justify-between gap-1.5 sm:gap-2.5">
              {data.map((point) => (
                <span
                  key={point.id}
                  className="flex-1 text-center text-caption-1 text-text-disabled"
                >
                  {point.label}
                </span>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
