import type { ReactNode } from "react";

import { cx } from "@/utils/cx";

/**
 * Shared chart conventions, lifted from BoardUI's revenue and orders chart
 * cards so every Recharts chart in the Control Center reads as one system:
 * tertiary 12/13px axis labels, no axis or tick lines, a dashed cursor, and
 * series colours only from the `--color-chart-*` tokens.
 */

export const AXIS_TICK = { fontSize: 12, fill: "var(--color-text-tertiary)" } as const;
export const AXIS_TICK_LARGE = { fontSize: 13, fill: "var(--color-text-tertiary)" } as const;
export const LINE_CURSOR = { stroke: "var(--color-chart-cursor)", strokeWidth: 1, strokeDasharray: "4 4" } as const;
export const BAR_CURSOR = { fill: "var(--color-chart-track)", opacity: 0.5 } as const;
export const GRID_STROKE = "var(--color-separator-border)";

/** Series colours by role. `var()` strings, for Recharts' `fill` and `stroke`. */
export const CHART = {
  // The comparison series. chart-cursor is chart-neutral's grey in light mode
  // and one step lighter in dark, where chart-neutral sinks into the card.
  neutral: "var(--color-chart-cursor)",
  track: "var(--color-chart-track)",
  revenue: "var(--color-chart-2-active)",
  revenueFill: "var(--color-chart-2)",
  ai: "var(--color-chart-5-active)",
  aiFill: "var(--color-chart-5)",
  google: "var(--color-chart-6-active)",
  googleFill: "var(--color-chart-6)",
  shipped: "var(--color-chart-1-active)",
  shippedFill: "var(--color-chart-1)",
  ours: "var(--color-chart-9-active)",
  competitor: "var(--color-chart-cursor)",
  lift: "var(--color-chart-7-active)",
  warning: "var(--color-chart-8-active)",
  surface: "var(--color-background-secondary-default)",
} as const;

const NICE_STEPS = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];

/**
 * A round axis for a series that tops out at `max`: `intervals` equal steps
 * of a tidy size (15k, 500, 20...), so labels read "$15k / $30k / $45k / $60k"
 * instead of whatever the data happened to peak at.
 */
export function niceAxis(max: number, intervals = 4) {
  if (!(max > 0)) return { max: intervals, ticks: Array.from({ length: intervals + 1 }, (_, index) => index) };
  const rough = max / intervals;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = (NICE_STEPS.find((candidate) => candidate * magnitude >= rough) ?? 10) * magnitude;
  return { max: step * intervals, ticks: Array.from({ length: intervals + 1 }, (_, index) => Math.round(step * index * 1000) / 1000) };
}

export interface ChartTooltipRow {
  label: ReactNode;
  value: ReactNode;
  /** Tailwind background class for the series dot, e.g. `bg-chart-2-active`. */
  dotClassName?: string;
}

/** Hover readout on BoardUI's tooltip surface: a small heading over one row per series. */
export function ChartTooltipCard({
  title,
  rows,
  footer,
  className,
}: {
  title?: ReactNode;
  rows: ChartTooltipRow[];
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cx(
        "pointer-events-none flex min-w-[168px] flex-col gap-1.5 rounded-xl border border-border-button-default bg-background-primary-default px-3 py-2.5 shadow-dropdown",
        className,
      )}
    >
      {title && <p className="text-caption-1-medium text-text-tertiary">{title}</p>}
      <div className="flex flex-col gap-1">
        {rows.map((row, index) => (
          <div key={index} className="flex items-center justify-between gap-4">
            <span className="flex min-w-0 items-center gap-1.5 text-body-2-medium text-text-secondary">
              {row.dotClassName && <span className={cx("size-2 shrink-0 rounded-full", row.dotClassName)} aria-hidden />}
              <span className="truncate">{row.label}</span>
            </span>
            <span className="shrink-0 text-body-2-semibold text-text-primary tabular-nums">{row.value}</span>
          </div>
        ))}
      </div>
      {footer && <p className="border-t border-separator-border pt-1.5 text-caption-1-medium text-text-secondary">{footer}</p>}
    </div>
  );
}

/** The active point's marker on a line: a soft halo around a ringed dot. */
export function ActiveDot({ cx: x, cy: y, color }: { cx?: number; cy?: number; color: string }) {
  if (x === undefined || y === undefined) return null;
  return (
    <g>
      <circle cx={x} cy={y} r={7} fill={color} opacity={0.25} />
      <circle cx={x} cy={y} r={4} fill={color} stroke={CHART.surface} strokeWidth={2} />
    </g>
  );
}

/** A plain-English reading of the chart above it, on an inner tile. */
export function InsightStrip({ icon, children, className }: { icon?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div
      className={cx(
        "flex w-full items-start gap-2.5 rounded-2lg bg-background-inner-default px-3 py-2.5 text-body-2-regular text-text-secondary shadow-card",
        className,
      )}
    >
      {icon}
      <p className="min-w-0">{children}</p>
    </div>
  );
}
