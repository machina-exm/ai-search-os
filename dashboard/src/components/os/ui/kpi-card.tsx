"use client";

import { useState } from "react";
import type { ComponentType, ReactNode } from "react";
import { RiInformationFill } from "@remixicon/react";
import { Focusable } from "react-aria-components";

import { Chip } from "@/components/base/badges/chip";
import type { ChipColor } from "@/components/base/badges/chip";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { useCountIn } from "@/hooks/use-count-in";
import { cx } from "@/utils/cx";

/**
 * Headline KPI card on the stat cards' "footer" recipe: a gradient icon tile,
 * a display-size number, and a white band carrying the comparison caption and
 * a delta chip. The number rolls in from zero on mount and re-rolls whenever
 * the live workspace changes it.
 */

type IconComponent = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

export type KpiTone = "accent" | "purple" | "emerald" | "sky" | "pink" | "yellow" | "indigo" | "teal";

/** Icon tile gradients, each a chart token pair so they follow the theme. */
const TILE_TONES: Record<KpiTone, string> = {
  accent: "from-accent-500 to-accent-600",
  purple: "from-chart-5 to-chart-5-active",
  emerald: "from-chart-7 to-chart-7-active",
  sky: "from-chart-4 to-chart-4-active",
  pink: "from-chart-3 to-chart-3-active",
  yellow: "from-chart-8 to-chart-8-active",
  indigo: "from-chart-9 to-chart-9-active",
  teal: "from-chart-1 to-chart-1-active",
};

export interface KpiCardProps {
  icon: IconComponent;
  tone?: KpiTone;
  label: string;
  /** The number to count to. */
  value: number;
  /** Writes the rolling number, e.g. `(n) => "$" + n.toLocaleString()`. */
  format?: (value: number) => string;
  /** Count in tenths (37.5 → pass 375 with `scale={10}`) so decimals roll too. */
  scale?: number;
  /** Plain-English explanation shown on the info glyph. */
  hint?: string;
  /** Comparison caption in the footer band. */
  caption: ReactNode;
  chip?: ReactNode;
  chipColor?: ChipColor;
  className?: string;
}

export function KpiCard({
  icon: Icon,
  tone = "accent",
  label,
  value,
  format = (n) => n.toLocaleString("en-US"),
  scale = 1,
  hint,
  caption,
  chip,
  chipColor = "lime",
  className,
}: KpiCardProps) {
  const rolled = useCountIn(Math.round(value * scale));

  return (
    <section className={cx("flex min-w-0 flex-col rounded-2xl bg-background-secondary-default p-2", className)}>
      <div className="flex w-full items-start justify-between gap-2.5 p-2">
        <span className={cx("flex size-10 shrink-0 items-center justify-center rounded-2lg bg-linear-to-b", TILE_TONES[tone])}>
          <Icon className="size-5 shrink-0 text-white" aria-hidden />
        </span>
        {hint && <InfoHint label={label} hint={hint} />}
      </div>

      <div className="flex flex-col gap-0.5 px-2 pt-2.5 pb-3.5">
        <p className="truncate text-body-medium text-text-secondary">{label}</p>
        <p className="text-display-4-medium whitespace-nowrap text-text-primary tabular-nums">{format(rolled / scale)}</p>
      </div>

      <div className="mt-auto flex w-full items-center justify-between gap-2 rounded-2lg bg-background-inner-default py-1.5 pe-1.5 ps-2.5 shadow-card">
        <p className="truncate text-body-regular text-text-secondary">{caption}</p>
        {chip != null && (
          <Chip variant="bold" color={chipColor} className="shrink-0 tabular-nums">
            {chip}
          </Chip>
        )}
      </div>
    </section>
  );
}

/** Info glyph with a tooltip. Opens on hover, focus and click, as the stat cards' own hint does. */
export function InfoHint({ label, hint, className }: { label: string; hint: string; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <TooltipTrigger delay={150} isOpen={open} onOpenChange={setOpen}>
      <Focusable>
        <button
          type="button"
          aria-label={`About ${label}`}
          onClick={() => setOpen((isOpen) => !isOpen)}
          className={cx(
            "flex shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground-icon-tertiary outline-none transition-colors duration-150 ease hover:text-foreground-icon-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring",
            className,
          )}
        >
          <RiInformationFill className="size-5" aria-hidden />
        </button>
      </Focusable>
      <Tooltip size="md" className="max-w-xs">
        {hint}
      </Tooltip>
    </TooltipTrigger>
  );
}

/** Compact stat for strips inside a card: label, rolling number, optional chip. */
export function MiniStat({
  label,
  value,
  format = (n) => n.toLocaleString("en-US"),
  scale = 1,
  chip,
  chipColor = "lime",
  hint,
  className,
}: {
  label: string;
  value: number;
  format?: (value: number) => string;
  scale?: number;
  chip?: ReactNode;
  chipColor?: ChipColor;
  hint?: ReactNode;
  className?: string;
}) {
  const rolled = useCountIn(Math.round(value * scale));
  return (
    <div className={cx("flex min-w-0 flex-col gap-0.5", className)}>
      <p className="truncate text-body-medium text-text-secondary">{label}</p>
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-title-1-medium whitespace-nowrap text-text-primary tabular-nums">{format(rolled / scale)}</p>
        {chip != null && (
          <Chip variant="bold" color={chipColor} className="tabular-nums">
            {chip}
          </Chip>
        )}
      </div>
      {hint && <p className="text-body-2-regular text-text-tertiary">{hint}</p>}
    </div>
  );
}
