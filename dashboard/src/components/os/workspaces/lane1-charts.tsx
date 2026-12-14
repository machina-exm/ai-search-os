"use client";

import { useState } from "react";
import { RiLightbulbFlashLine } from "@remixicon/react";
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Chip } from "@/components/base/badges/chip";
import { AXIS_TICK, BAR_CURSOR, CHART, ChartTooltipCard, InsightStrip } from "@/components/os/ui/chart-kit";
import { EmptyState, LegendDot } from "@/components/os/ui/surface";
import { useCountIn } from "@/hooks/use-count-in";
import type { FunnelStage, Prospect } from "@/lib/os-types";
import { cx } from "@/utils/cx";

/* ----------------------------------------------------------------- funnel */

/**
 * The acquisition funnel as horizontal bars, widest at the top: how many
 * companies made it through each step, from "fits our ideal buyer" down to
 * "signed a retainer". Hover a step to see how much of the step before it
 * carried through.
 */
export function FunnelCard({ funnel, className }: { funnel: FunnelStage[]; className?: string }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const top = funnel[0]?.count ?? 0;
  const closed = funnel[funnel.length - 1]?.count ?? 0;
  const rolled = useCountIn(closed);

  const data = funnel.map((stage, index) => {
    const previous = index > 0 ? funnel[index - 1].count : stage.count;
    return {
      stage: stage.stage,
      count: stage.count,
      ofTop: top ? (stage.count / top) * 100 : 0,
      ofPrevious: previous ? (stage.count / previous) * 100 : 0,
    };
  });

  if (data.length === 0) {
    return (
      <section className={cx("flex min-h-[340px] min-w-0 flex-col rounded-2xl bg-background-secondary-default p-4", className)}>
        <EmptyState title="No funnel yet" description="Qualify your first prospect in Claude Code and each step of the funnel fills in here." className="flex-1" />
      </section>
    );
  }

  return (
    <section className={cx("flex min-w-0 flex-col gap-4 rounded-2xl bg-background-secondary-default px-4 pt-4 pb-3", className)}>
      <div className="flex w-full items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-body-medium text-text-secondary">Acquisition conversion funnel</p>
          <div className="flex items-center gap-2">
            <p className="text-title-1-medium whitespace-nowrap text-text-primary tabular-nums">{`${rolled} closed retainers`}</p>
            <Chip variant="bold" color="lime" className="tabular-nums">
              {`${top ? ((closed / top) * 100).toFixed(1) : 0}% of qualified`}
            </Chip>
          </div>
          <p className="text-body-2-medium text-text-tertiary tabular-nums">{`From ${top} companies that fit the ideal buyer profile`}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5 pt-0.5">
          <LegendDot className="bg-chart-6-active">Still in the funnel</LegendDot>
          <LegendDot className="bg-chart-7-active">Signed</LegendDot>
        </div>
      </div>

      <div className="min-h-[248px] w-full flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 0, right: 56, bottom: 0, left: 0 }}
            barCategoryGap="22%"
            onMouseMove={(state) => {
              const next = Number(state?.activeTooltipIndex);
              if (state?.isTooltipActive && Number.isFinite(next)) setActiveIndex(next);
            }}
            onMouseLeave={() => setActiveIndex(null)}
          >
            <XAxis type="number" hide domain={[0, top]} />
            <YAxis
              type="category"
              dataKey="stage"
              width={148}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 13, fill: "var(--color-text-secondary)" }}
            />
            <Tooltip
              cursor={BAR_CURSOR}
              wrapperStyle={{ outline: "none", zIndex: 20 }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const row = payload[0]?.payload as (typeof data)[number];
                return (
                  <ChartTooltipCard
                    title={row.stage}
                    rows={[
                      { label: "Companies", value: row.count },
                      { label: "Of the step before", value: `${row.ofPrevious.toFixed(1)}%` },
                      { label: "Of all qualified", value: `${row.ofTop.toFixed(1)}%` },
                    ]}
                  />
                );
              }}
            />
            <Bar dataKey="count" radius={[4, 6, 6, 4]} isAnimationActive animationDuration={450}>
              {data.map((row, index) => (
                <Cell
                  key={row.stage}
                  fill={index === data.length - 1 ? CHART.lift : CHART.google}
                  fillOpacity={activeIndex === null || activeIndex === index ? 1 : 0.45}
                />
              ))}
              <LabelList
                dataKey="count"
                position="right"
                offset={10}
                style={{ fontSize: 13, fontWeight: 500, fill: "var(--color-text-primary)" }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <InsightStrip icon={<RiLightbulbFlashLine className="mt-px size-4 shrink-0 text-chart-8-active" aria-hidden />}>
        <span className="text-text-primary">Every email is approved by a human first.</span>
        {" Nothing is sent on its own, which is why replies stay far above generic cold outreach."}
      </InsightStrip>
    </section>
  );
}

/* -------------------------------------------------------------- blind spot */

/**
 * The pitch in one chart: each prospect's Google score beside its AI
 * visibility score. The gap between the two bars is what the teardown email
 * points at.
 */
export function BlindSpotCard({ prospects, className }: { prospects: Prospect[]; className?: string }) {
  const data = prospects.map((prospect) => ({
    name: prospect.company,
    google: prospect.googleScore,
    ai: prospect.aiVisibilityScore,
  }));
  const average = (pick: (row: (typeof data)[number]) => number) =>
    data.length ? Math.round(data.reduce((sum, row) => sum + pick(row), 0) / data.length) : 0;
  const google = average((row) => row.google);
  const ai = average((row) => row.ai);

  if (data.length === 0) {
    return (
      <section className={cx("flex min-h-[320px] min-w-0 flex-col rounded-2xl bg-background-secondary-default p-4", className)}>
        <EmptyState title="No teardowns yet" description="Each prospect's Google score and AI visibility score will be compared here." className="flex-1" />
      </section>
    );
  }

  return (
    <section className={cx("flex min-w-0 flex-col gap-4 rounded-2xl bg-background-secondary-default px-4 pt-4 pb-3", className)}>
      <div className="flex w-full items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-body-medium text-text-secondary">The AI blind spot, prospect by prospect</p>
          <div className="flex items-center gap-2">
            <p className="text-title-1-medium whitespace-nowrap text-text-primary tabular-nums">{`${google} vs ${ai}`}</p>
            <Chip variant="bold" color="rose" className="tabular-nums">
              {`${google - ai} point gap`}
            </Chip>
          </div>
          <p className="text-body-2-medium text-text-tertiary">Average Google score against average AI visibility score, out of 100</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5 pt-0.5">
          <LegendDot className="bg-chart-6-active">Google score</LegendDot>
          <LegendDot className="bg-chart-3-active">AI visibility</LegendDot>
        </div>
      </div>

      <div className="min-h-[248px] w-full flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }} barCategoryGap="24%" barGap={3}>
            <YAxis width={32} domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickLine={false} axisLine={false} tick={AXIS_TICK} />
            <XAxis dataKey="name" tickLine={false} axisLine={false} tickMargin={10} interval={0} tick={{ ...AXIS_TICK, fontSize: 11 }} />
            <Tooltip
              cursor={BAR_CURSOR}
              wrapperStyle={{ outline: "none", zIndex: 20 }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const row = payload[0]?.payload as (typeof data)[number];
                return (
                  <ChartTooltipCard
                    title={String(label)}
                    rows={[
                      { label: "Google score", value: `${row.google}/100`, dotClassName: "bg-chart-6-active" },
                      { label: "AI visibility", value: `${row.ai}/100`, dotClassName: "bg-chart-3-active" },
                    ]}
                    footer={`${row.google - row.ai} points of visibility lost in AI answers`}
                  />
                );
              }}
            />
            <Bar dataKey="google" fill={CHART.google} radius={[4, 4, 0, 0]} isAnimationActive animationDuration={450} />
            <Bar dataKey="ai" fill="var(--color-chart-3-active)" radius={[4, 4, 0, 0]} isAnimationActive animationDuration={450} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <InsightStrip icon={<RiLightbulbFlashLine className="mt-px size-4 shrink-0 text-chart-8-active" aria-hidden />}>
        <span className="text-text-primary">These companies already rank on Google.</span>
        {" When a buyer asks ChatGPT or Perplexity the same question, a competitor gets named instead. That gap is the reason they reply."}
      </InsightStrip>
    </section>
  );
}
