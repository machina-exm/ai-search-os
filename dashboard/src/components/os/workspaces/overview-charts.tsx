"use client";

import { useId, useState } from "react";
import { RiLightbulbFlashLine } from "@remixicon/react";
import { Area, Bar, BarChart, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Chip } from "@/components/base/badges/chip";
import { ActiveDot, AXIS_TICK, AXIS_TICK_LARGE, BAR_CURSOR, CHART, ChartTooltipCard, InsightStrip, LINE_CURSOR, niceAxis } from "@/components/os/ui/chart-kit";
import { Segmented } from "@/components/os/ui/segmented";
import { EmptyState, LegendDot } from "@/components/os/ui/surface";
import { useCountUp } from "@/hooks/use-count-up";
import { deltaColor, formatCompact, formatDelta, formatMoney, formatNumber } from "@/lib/format";
import type { AgencyEngine, MonthPoint } from "@/lib/os-types";
import { cx } from "@/utils/cx";

/* ------------------------------------------------------------ growth chart */

type Metric = "revenue" | "citations" | "clicks" | "prs";

const MONTHS_FULL: Record<string, string> = {
  Jan: "January",
  Feb: "February",
  Mar: "March",
  Apr: "April",
  May: "May",
  Jun: "June",
  Jul: "July",
  Aug: "August",
  Sep: "September",
  Oct: "October",
  Nov: "November",
  Dec: "December",
};

const METRICS: Record<
  Metric,
  {
    tab: string;
    label: string;
    explain: string;
    pick: (point: MonthPoint) => number;
    format: (value: number) => string;
    axis: (value: number) => string;
    line: string;
    fill: string;
    dot: string;
  }
> = {
  revenue: {
    tab: "Revenue",
    label: "Monthly recurring revenue",
    explain: "What clients pay every month, against the same month last year.",
    pick: (point) => point.mrr,
    format: formatMoney,
    axis: (value) => `$${formatCompact(value)}`,
    line: CHART.revenue,
    fill: CHART.revenueFill,
    dot: "bg-chart-2-active",
  },
  citations: {
    tab: "AI citations",
    label: "AI search citations",
    explain: "Times an AI engine named or linked a client in an answer that month.",
    pick: (point) => point.aiCitations,
    format: formatNumber,
    axis: formatCompact,
    line: CHART.ai,
    fill: CHART.aiFill,
    dot: "bg-chart-5-active",
  },
  clicks: {
    tab: "Google clicks",
    label: "Google organic clicks",
    explain: "Visitors who clicked through to client sites from Google search.",
    pick: (point) => point.googleClicks,
    format: formatNumber,
    axis: formatCompact,
    line: CHART.google,
    fill: CHART.googleFill,
    dot: "bg-chart-6-active",
  },
  prs: {
    tab: "Merged PRs",
    label: "Pull requests merged",
    explain: "Finished pieces of work that went live on client sites that month.",
    pick: (point) => point.mergedPrs,
    format: formatNumber,
    axis: formatCompact,
    line: CHART.shipped,
    fill: CHART.shippedFill,
    dot: "bg-chart-1-active",
  },
};

const METRIC_OPTIONS = (Object.keys(METRICS) as Metric[]).map((id) => ({ id, label: METRICS[id].tab }));

function change(current: number, previous: number | undefined) {
  if (previous === undefined || previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

/**
 * Agency growth over the year, one metric at a time. Built on the revenue
 * chart card's recipe: a count-up headline with a delta chip that swaps to
 * the hovered month, a gradient area under a solid line, and (for revenue)
 * last year as a dashed line behind it.
 */
export function GrowthChartCard({ history, className }: { history: MonthPoint[]; className?: string }) {
  const [metric, setMetric] = useState<Metric>("revenue");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const gradientId = useId();
  const config = METRICS[metric];

  const data = history.map((point) => ({
    label: point.month,
    current: config.pick(point),
    previous: metric === "revenue" ? point.lastYearMrr : undefined,
  }));

  const hovering = activeIndex !== null && activeIndex < data.length;
  const index = hovering ? activeIndex : data.length - 1;
  const point = data[index];
  const headline = point?.current ?? 0;
  const display = useCountUp(Math.round(headline));

  // Revenue compares to the same month last year; everything else to the month before.
  const comparison = metric === "revenue" ? point?.previous : data[index - 1]?.current;
  const delta = point ? change(point.current, comparison) : null;
  const first = data[0];
  const axis = niceAxis(Math.max(1, ...data.map((d) => Math.max(d.current, d.previous ?? 0))));

  if (data.length === 0) {
    return (
      <section className={cx("flex min-h-[380px] min-w-0 flex-col rounded-2xl bg-background-secondary-default p-4", className)}>
        <EmptyState title="No history yet" description="Monthly revenue, citations, clicks and merged work will chart here once the first month closes." className="flex-1" />
      </section>
    );
  }

  return (
    <section className={cx("flex h-[396px] min-w-0 flex-col gap-5 rounded-2xl bg-background-secondary-default px-4 pt-4 pb-3", className)}>
      <div className="flex w-full flex-col gap-2">
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="min-w-0 truncate text-body-medium text-text-secondary">{config.label}</p>
          <Segmented aria-label="Growth metric" value={metric} onChange={setMetric} options={METRIC_OPTIONS} className="shrink-0" />
        </div>
        <div className="flex w-full items-end justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex items-center gap-2">
              <p key={`${metric}-${activeIndex ?? "latest"}`} className="animate-number-fade text-title-1-medium whitespace-nowrap text-text-primary tabular-nums">
                {config.format(display)}
              </p>
              {delta !== null && (
                <Chip variant="bold" color={deltaColor(delta)} className="tabular-nums">
                  {formatDelta(delta)}
                </Chip>
              )}
            </div>
            <p className="truncate text-body-2-medium text-text-tertiary tabular-nums">
              {`${MONTHS_FULL[point.label] ?? point.label} · `}
              {metric === "revenue"
                ? `${formatMoney(point.previous ?? 0)} in the same month last year`
                : hovering && comparison !== undefined
                  ? `${config.format(comparison)} the month before`
                  : `up from ${config.format(first.current)} in ${MONTHS_FULL[first.label] ?? first.label}`}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-4 pb-0.5">
            <LegendDot className={config.dot}>This year</LegendDot>
            {metric === "revenue" && <LegendDot className="bg-chart-cursor">Last year</LegendDot>}
          </div>
        </div>
      </div>

      <div className="min-h-0 w-full flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 6, right: 8, bottom: 0, left: 0 }}
            onMouseMove={(state) => {
              const next = Number(state?.activeTooltipIndex);
              if (state?.isTooltipActive && Number.isFinite(next)) setActiveIndex(next);
            }}
            onMouseLeave={() => setActiveIndex(null)}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={config.fill} stopOpacity={0.38} />
                <stop offset="100%" stopColor={config.fill} stopOpacity={0} />
              </linearGradient>
            </defs>
            <YAxis
              width={48}
              domain={[0, axis.max]}
              ticks={axis.ticks}
              tickFormatter={config.axis}
              tickLine={false}
              axisLine={false}
              tick={AXIS_TICK}
            />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={12} interval="preserveStartEnd" tick={AXIS_TICK_LARGE} />
            <Tooltip
              cursor={LINE_CURSOR}
              wrapperStyle={{ outline: "none", zIndex: 20 }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const row = payload[0]?.payload as (typeof data)[number];
                return (
                  <ChartTooltipCard
                    title={MONTHS_FULL[String(label)] ?? String(label)}
                    rows={[
                      { label: "This year", value: config.format(row.current), dotClassName: config.dot },
                      ...(row.previous !== undefined
                        ? [{ label: "Last year", value: config.format(row.previous), dotClassName: "bg-chart-cursor" }]
                        : []),
                    ]}
                    footer={config.explain}
                    className="max-w-[240px]"
                  />
                );
              }}
            />
            {metric === "revenue" && (
              <Line
                type="monotone"
                dataKey="previous"
                stroke={CHART.neutral}
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
                activeDot={false}
                isAnimationActive
                animationDuration={450}
              />
            )}
            <Area type="monotone" dataKey="current" stroke="none" fill={`url(#${gradientId})`} isAnimationActive animationDuration={450} />
            <Line
              type="monotone"
              dataKey="current"
              stroke={config.line}
              strokeWidth={2.5}
              dot={false}
              activeDot={<ActiveDot color={config.line} />}
              isAnimationActive
              animationDuration={450}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

/* ----------------------------------------------------- share of voice chart */

const ENGINE_SHORT: Record<string, string> = { "Google AI Overviews": "AI Overviews" };

/**
 * How often each AI engine names the agency's clients when buyers ask for a
 * recommendation, beside the strongest competitor. Bars pair up per engine,
 * as on the orders chart card, and a plain-English reading sits underneath.
 */
export function ShareOfVoiceCard({ engines, className }: { engines: AgencyEngine[]; className?: string }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const data = engines.map((engine) => ({
    label: ENGINE_SHORT[engine.engine] ?? engine.engine,
    full: engine.engine,
    ours: engine.clientShare,
    competitor: engine.competitorTop,
    prompts: engine.promptsTracked,
    citations: engine.citationsThisMonth,
    delta: engine.deltaPct,
  }));

  const average = (pick: (row: (typeof data)[number]) => number) =>
    data.length ? data.reduce((sum, row) => sum + pick(row), 0) / data.length : 0;
  const hovering = activeIndex !== null && activeIndex < data.length;
  const row = hovering ? data[activeIndex] : null;
  const ours = row ? row.ours : average((r) => r.ours);
  const theirs = row ? row.competitor : average((r) => r.competitor);
  const display = useCountUp(Math.round(ours * 10));
  const lead = Math.round((ours - theirs) * 10) / 10;

  const biggest = [...data].sort((a, b) => b.ours - b.competitor - (a.ours - a.competitor))[0];
  const closest = [...data].sort((a, b) => a.ours - a.competitor - (b.ours - b.competitor))[0];

  if (data.length === 0) {
    return (
      <section className={cx("flex min-h-[380px] min-w-0 flex-col rounded-2xl bg-background-secondary-default p-4", className)}>
        <EmptyState title="No AI engines tracked yet" description="Once clients are tracked, this compares how often each AI engine names them against their top competitor." className="flex-1" />
      </section>
    );
  }

  return (
    <section className={cx("flex h-[396px] min-w-0 flex-col gap-4 rounded-2xl bg-background-secondary-default px-4 pt-4 pb-3", className)}>
      <div className="flex w-full items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="w-full truncate text-body-medium text-text-secondary">
            AI search share of voice
            <span className="text-text-tertiary">{` · ${row ? row.full : "5-engine average"}`}</span>
          </p>
          <div className="flex w-full items-center gap-2">
            <p key={activeIndex ?? "average"} className="animate-number-fade text-title-1-medium whitespace-nowrap text-text-primary tabular-nums">
              {(display / 10).toFixed(1)}%
            </p>
            <Chip variant="bold" color={lead >= 0 ? "lime" : "rose"} className="tabular-nums">
              {`${lead >= 0 ? "+" : ""}${lead} pts ${lead >= 0 ? "ahead" : "behind"}`}
            </Chip>
          </div>
          <p className="text-body-2-medium text-text-tertiary tabular-nums">{`Top competitor: ${theirs.toFixed(1)}% of answers`}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5 pt-0.5">
          <LegendDot className="bg-chart-9-active">Our clients</LegendDot>
          <LegendDot className="bg-chart-cursor">Top competitor</LegendDot>
        </div>
      </div>

      <div className="min-h-0 w-full flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 4, right: 4, bottom: 0, left: 0 }}
            barCategoryGap="26%"
            barGap={4}
            onMouseMove={(state) => {
              const next = Number(state?.activeTooltipIndex);
              if (state?.isTooltipActive && Number.isFinite(next)) setActiveIndex(next);
            }}
            onMouseLeave={() => setActiveIndex(null)}
          >
            <YAxis width={40} domain={[0, 60]} tickCount={4} tickFormatter={(value) => `${value}%`} tickLine={false} axisLine={false} tick={AXIS_TICK} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={10} interval={0} tick={AXIS_TICK} />
            <Tooltip
              cursor={BAR_CURSOR}
              wrapperStyle={{ outline: "none", zIndex: 20 }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const item = payload[0]?.payload as (typeof data)[number];
                return (
                  <ChartTooltipCard
                    title={item.full}
                    rows={[
                      { label: "Our clients", value: `${item.ours}%`, dotClassName: "bg-chart-9-active" },
                      { label: "Top competitor", value: `${item.competitor}%`, dotClassName: "bg-chart-cursor" },
                      { label: "Citations this month", value: formatNumber(item.citations) },
                    ]}
                    footer={`${formatNumber(item.prompts)} buyer questions tracked · ${formatDelta(item.delta)} this quarter`}
                  />
                );
              }}
            />
            <Bar dataKey="competitor" fill={CHART.competitor} radius={[4, 4, 0, 0]} isAnimationActive animationDuration={450} />
            <Bar dataKey="ours" fill={CHART.ours} radius={[4, 4, 0, 0]} isAnimationActive animationDuration={450} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <InsightStrip icon={<RiLightbulbFlashLine className="mt-px size-4 shrink-0 text-chart-8-active" aria-hidden />}>
        <span className="text-text-primary">{`Biggest lead: ${biggest.full}.`}</span>
        {` Clients are named in ${biggest.ours}% of tracked buyer questions; the closest competitor gets ${biggest.competitor}%. Closest race: ${closest.full} (${closest.ours}% vs ${closest.competitor}%).`}
      </InsightStrip>
    </section>
  );
}
