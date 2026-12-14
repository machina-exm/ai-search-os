"use client";

import { useId, useState } from "react";
import { RiLightbulbFlashLine } from "@remixicon/react";
import { Area, Bar, BarChart, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Chip } from "@/components/base/badges/chip";
import { ProgressTrack } from "@/components/base/progress/progress";
import { ActiveDot, AXIS_TICK, AXIS_TICK_LARGE, BAR_CURSOR, CHART, ChartTooltipCard, InsightStrip, LINE_CURSOR, niceAxis } from "@/components/os/ui/chart-kit";
import { MiniStat } from "@/components/os/ui/kpi-card";
import { EmptyState, LegendDot, Panel, PanelHeader, Tile } from "@/components/os/ui/surface";
import { ModuleIntro } from "@/components/os/workspaces/lane2/parts";
import { useCountUp } from "@/hooks/use-count-up";
import { deltaColor, formatCompact, formatDelta, formatNumber } from "@/lib/format";
import type { Client } from "@/lib/os-types";

/**
 * Module 1: is the work paying off? Google clicks and AI citations climbing
 * week by week, then the client's share of AI answers against its strongest
 * competitor on each of the five engines.
 */
export function PerformanceModule({ client }: { client: Client }) {
  return (
    <div className="flex w-full flex-col gap-4">
      <ModuleIntro title="Performance & AI Search" cadence="Always on" cadenceColor="lime">
        Are more buyers finding this client? This tracks visitors arriving from Google and how often AI engines name the client in their
        answers.
      </ModuleIntro>

      <div className="grid w-full grid-cols-1 gap-4 xl:grid-cols-12">
        <TrendCard client={client} />
        <div className="grid min-w-0 grid-cols-2 gap-4 xl:col-span-4 xl:grid-cols-1">
          <Panel className="justify-center">
            <MiniStat
              label="Google clicks, last 30 days"
              value={client.googleClicks30d / 1000}
              scale={10}
              format={(value) => `${value.toFixed(1)}k`}
              chip={formatDelta(client.googleClicksDelta)}
              chipColor={deltaColor(client.googleClicksDelta)}
              hint="Visitors from normal Google search."
            />
          </Panel>
          <Panel className="justify-center">
            <MiniStat
              label="AI citation share"
              value={client.aiCitationShare}
              scale={10}
              format={(value) => `${value.toFixed(1)}%`}
              chip={formatDelta(client.aiCitationDelta)}
              chipColor={deltaColor(client.aiCitationDelta)}
              hint="Of tracked buyer questions where an AI engine names this client."
            />
          </Panel>
          <Panel className="col-span-2 justify-center xl:col-span-1">
            <MiniStat
              label="Work shipped, last 30 days"
              value={client.mergedPrs30d}
              format={(value) => `${Math.round(value)} PRs merged`}
              chip={`${client.openPrs} open`}
              chipColor={client.openPrs > 0 ? "yellow" : "neutral"}
              hint="Every result on this screen traces back to a merged pull request."
            />
          </Panel>
        </div>
      </div>

      <EnginesRow client={client} />
    </div>
  );
}

/* ------------------------------------------------------------ 90-day trend */

function TrendCard({ client }: { client: Client }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const gradientId = useId();
  const data = client.trend90d;

  const hovering = activeIndex !== null && activeIndex < data.length;
  const point = data[hovering ? activeIndex : data.length - 1];
  const first = data[0];
  const clicks = useCountUp(point?.clicks ?? 0);
  const citations = useCountUp(point?.citations ?? 0);

  if (data.length === 0 || !point || !first) {
    return (
      <Panel className="min-h-[380px] xl:col-span-8">
        <EmptyState title="No trend yet" description="Weekly Google clicks and AI citations chart here once tracking has a few weeks of history." className="flex-1" />
      </Panel>
    );
  }

  const clicksAxis = niceAxis(Math.max(...data.map((d) => d.clicks)));
  const citationsAxis = niceAxis(Math.max(...data.map((d) => d.citations)));
  const growth = (now: number, then: number) => (then ? ((now - then) / then) * 100 : 0);

  return (
    <section className="flex h-[400px] min-w-0 flex-col gap-5 rounded-2xl bg-background-secondary-default px-4 pt-4 pb-3 xl:col-span-8">
      <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-2">
          <p className="text-body-medium text-text-secondary">
            90-day Google clicks vs AI citations
            <span className="text-text-tertiary">{` · ${hovering ? `week ${point.week.replace(/\D/g, "")}` : "latest week"}`}</span>
          </p>
          <div className="flex flex-wrap items-end gap-x-8 gap-y-2">
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <p key={`clicks-${activeIndex ?? "latest"}`} className="animate-number-fade text-title-1-medium whitespace-nowrap text-text-primary tabular-nums">
                  {formatNumber(clicks)}
                </p>
                <Chip variant="bold" color={deltaColor(growth(point.clicks, first.clicks))} className="tabular-nums">
                  {formatDelta(growth(point.clicks, first.clicks))}
                </Chip>
              </div>
              <LegendDot className="bg-chart-6-active">Google clicks that week</LegendDot>
            </div>
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <p key={`citations-${activeIndex ?? "latest"}`} className="animate-number-fade text-title-1-medium whitespace-nowrap text-text-primary tabular-nums">
                  {formatNumber(citations)}
                </p>
                <Chip variant="bold" color={deltaColor(growth(point.citations, first.citations))} className="tabular-nums">
                  {formatDelta(growth(point.citations, first.citations))}
                </Chip>
              </div>
              <LegendDot className="bg-chart-5-active">AI citations that week</LegendDot>
            </div>
          </div>
        </div>
        <p className="shrink-0 text-body-2-medium text-text-tertiary">Change shown since week 1</p>
      </div>

      <div className="min-h-0 w-full flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 6, right: 0, bottom: 0, left: 0 }}
            onMouseMove={(state) => {
              const next = Number(state?.activeTooltipIndex);
              if (state?.isTooltipActive && Number.isFinite(next)) setActiveIndex(next);
            }}
            onMouseLeave={() => setActiveIndex(null)}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART.googleFill} stopOpacity={0.35} />
                <stop offset="100%" stopColor={CHART.googleFill} stopOpacity={0} />
              </linearGradient>
            </defs>
            <YAxis
              yAxisId="clicks"
              width={44}
              domain={[0, clicksAxis.max]}
              ticks={clicksAxis.ticks}
              tickFormatter={formatCompact}
              tickLine={false}
              axisLine={false}
              tick={AXIS_TICK}
            />
            <YAxis
              yAxisId="citations"
              orientation="right"
              width={40}
              domain={[0, citationsAxis.max]}
              ticks={citationsAxis.ticks}
              tickFormatter={formatCompact}
              tickLine={false}
              axisLine={false}
              tick={AXIS_TICK}
            />
            <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={12} tick={AXIS_TICK_LARGE} />
            <Tooltip
              cursor={LINE_CURSOR}
              wrapperStyle={{ outline: "none", zIndex: 20 }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const row = payload[0]?.payload as (typeof data)[number];
                return (
                  <ChartTooltipCard
                    title={`Week ${String(label).replace(/\D/g, "")} of 9`}
                    rows={[
                      { label: "Google clicks", value: formatNumber(row.clicks), dotClassName: "bg-chart-6-active" },
                      { label: "AI citations", value: formatNumber(row.citations), dotClassName: "bg-chart-5-active" },
                    ]}
                  />
                );
              }}
            />
            <Area yAxisId="clicks" type="monotone" dataKey="clicks" stroke="none" fill={`url(#${gradientId})`} isAnimationActive animationDuration={450} />
            <Line
              yAxisId="clicks"
              type="monotone"
              dataKey="clicks"
              stroke={CHART.google}
              strokeWidth={2.5}
              dot={false}
              activeDot={<ActiveDot color={CHART.google} />}
              isAnimationActive
              animationDuration={450}
            />
            <Line
              yAxisId="citations"
              type="monotone"
              dataKey="citations"
              stroke={CHART.ai}
              strokeWidth={2.5}
              dot={false}
              activeDot={<ActiveDot color={CHART.ai} />}
              isAnimationActive
              animationDuration={450}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

/* ------------------------------------------------------- five-engine share */

function EnginesRow({ client }: { client: Client }) {
  const engines = client.engines;
  if (engines.length === 0) return null;

  const data = engines.map((engine) => ({
    label: engine.engine,
    ours: engine.share,
    competitor: engine.competitorShare,
    competitorName: engine.topCompetitor,
    citations: engine.citations,
  }));
  const leading = data.filter((row) => row.ours > row.competitor).length;
  const closest = [...data].sort((a, b) => a.ours - a.competitor - (b.ours - b.competitor))[0];

  return (
    <div className="grid w-full grid-cols-1 gap-4 xl:grid-cols-12">
      <section className="flex min-h-[380px] min-w-0 flex-col gap-4 rounded-2xl bg-background-secondary-default px-4 pt-4 pb-3 xl:col-span-7">
        <div className="flex w-full items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-body-medium text-text-secondary">5-engine AI citation share</p>
            <div className="flex items-center gap-2">
              <p className="text-title-1-medium whitespace-nowrap text-text-primary tabular-nums">{`Ahead on ${leading} of ${data.length}`}</p>
              <Chip variant="bold" color={leading === data.length ? "lime" : "yellow"}>
                {leading === data.length ? "Leading everywhere" : "Gaps to close"}
              </Chip>
            </div>
            <p className="text-body-2-medium text-text-tertiary">Share of tracked buyer questions where each engine names the brand</p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1.5 pt-0.5">
            <LegendDot className="bg-chart-9-active">{client.name}</LegendDot>
            <LegendDot className="bg-chart-cursor">Top competitor</LegendDot>
          </div>
        </div>
        <div className="min-h-[200px] w-full flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }} barCategoryGap="28%" barGap={4}>
              <YAxis width={40} domain={[0, 60]} ticks={[0, 20, 40, 60]} tickFormatter={(value) => `${value}%`} tickLine={false} axisLine={false} tick={AXIS_TICK} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={10} interval={0} tick={AXIS_TICK_LARGE} />
              <Tooltip
                cursor={BAR_CURSOR}
                wrapperStyle={{ outline: "none", zIndex: 20 }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const row = payload[0]?.payload as (typeof data)[number];
                  return (
                    <ChartTooltipCard
                      title={row.label}
                      rows={[
                        { label: client.name, value: `${row.ours}%`, dotClassName: "bg-chart-9-active" },
                        { label: row.competitorName, value: `${row.competitor}%`, dotClassName: "bg-chart-cursor" },
                        { label: "Citations this month", value: formatNumber(row.citations) },
                      ]}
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
          <span className="text-text-primary">{`Closest race: ${closest.label}.`}</span>
          {` ${client.name} is named in ${closest.ours}% of answers and ${closest.competitorName} in ${closest.competitor}%. New comparison pages target that gap first.`}
        </InsightStrip>
      </section>

      <Panel className="gap-3 xl:col-span-5">
        <PanelHeader title="Engine by engine" description="Who each AI engine recommends most often instead, and how far ahead this client is." />
        <div className="flex flex-col gap-2">
          {data.map((row) => {
            const lead = row.ours - row.competitor;
            return (
              <Tile key={row.label} className="flex flex-col gap-2 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-body-medium text-text-primary">{row.label}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-body-2-regular text-text-tertiary tabular-nums">{`${formatNumber(row.citations)} citations`}</span>
                    <Chip variant="caption" color={lead > 0 ? "lime" : "rose"} className="tabular-nums">
                      {`${lead > 0 ? "+" : ""}${lead} pts`}
                    </Chip>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-9 shrink-0 text-caption-1-semibold text-text-primary tabular-nums">{`${row.ours}%`}</span>
                  <ProgressTrack percentage={(row.ours / 60) * 100} size="sm" className="text-chart-9-active" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-9 shrink-0 text-caption-1-semibold text-text-tertiary tabular-nums">{`${row.competitor}%`}</span>
                  <ProgressTrack percentage={(row.competitor / 60) * 100} size="sm" className="text-foreground-icon-tertiary" />
                  <span className="w-24 shrink-0 truncate text-end text-caption-1-medium text-text-tertiary">{row.competitorName}</span>
                </div>
              </Tile>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
