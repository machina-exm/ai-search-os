"use client";

import type { ReactNode } from "react";

import { useCountIn, useEntered } from "@/hooks/use-count-in";
import { cx } from "@/utils/cx";

/**
 * Large score ring: BoardUI's ProgressCircle drawn at any size (the base
 * component stops at 32px), with the number rolling in the middle. Same
 * track colour, round caps and ease as Progress; the arc sweeps in on mount.
 *
 * Colour comes from the text colour, e.g. `text-accent-500`.
 */

export type ScoreTone = "accent" | "success" | "warning" | "error" | "neutral";

const TONES: Record<ScoreTone, string> = {
  accent: "text-accent-500",
  success: "text-notification-success-foreground",
  warning: "text-chart-8-active",
  error: "text-notification-error-foreground",
  neutral: "text-foreground-icon-tertiary",
};

/** 80+ reads healthy, 50 to 79 needs attention, under 50 is a problem. */
export function scoreTone(score: number): ScoreTone {
  if (score >= 80) return "success";
  if (score >= 50) return "warning";
  return "error";
}

export function ScoreRing({
  value,
  max = 100,
  size = 148,
  thickness = 10,
  tone = "accent",
  colorClassName,
  label,
  caption,
  showMax = true,
  className,
}: {
  value: number;
  max?: number;
  size?: number;
  thickness?: number;
  tone?: ScoreTone;
  /** A text colour that replaces the tone, for a ring that matches a chart series (`text-chart-6-active`). */
  colorClassName?: string;
  /** Accessible name, e.g. "Technical health score". */
  label: string;
  /** Small line under the number. */
  caption?: ReactNode;
  /** Show "/100" after the number. */
  showMax?: boolean;
  className?: string;
}) {
  const entered = useEntered();
  const rolled = useCountIn(Math.round(value));
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const share = Math.min(1, Math.max(0, value / max));
  const large = size >= 120;

  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      className={cx("relative inline-flex shrink-0 items-center justify-center", colorClassName ?? TONES[tone], className)}
      style={{ width: size, height: size }}
    >
      <svg aria-hidden width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={thickness} className="stroke-border-button-default" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={thickness}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - (entered ? share : 0))}
          className="transition-[stroke-dashoffset] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className={cx("whitespace-nowrap text-text-primary tabular-nums", large ? "text-display-4-medium" : "text-title-2-medium")}>
          {rolled}
          {showMax && (
            <span className={cx("text-text-tertiary", large ? "text-headline-medium" : "text-caption-1-medium")}>/{max}</span>
          )}
        </p>
        {caption && <p className="text-caption-1-medium text-text-secondary">{caption}</p>}
      </div>
    </div>
  );
}
