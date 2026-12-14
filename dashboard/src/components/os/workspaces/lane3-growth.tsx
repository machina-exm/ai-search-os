"use client";

import { useState } from "react";
import { RiArrowRightLine, RiCoinsLine, RiFlagLine, RiRefreshLine, RiTimeLine } from "@remixicon/react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { Meter } from "@/components/base/meter/meter";
import { ProgressTrack } from "@/components/base/progress/progress";
import { useOs } from "@/components/os/os-data";
import { useOsNav } from "@/components/os/os-nav";
import { AXIS_TICK, AXIS_TICK_LARGE, BAR_CURSOR, CHART, ChartTooltipCard, niceAxis } from "@/components/os/ui/chart-kit";
import { freshnessTone } from "@/components/os/ui/status";
import { EmptyState, LegendDot, Panel, PanelHeader, SectionHeading, Tile } from "@/components/os/ui/surface";
import { formatMoney } from "@/lib/format";
import type { BacklinkScaling, BlitzRollup, FreshnessAndBlitz, FreshnessPage } from "@/lib/os-types";
import { cx } from "@/utils/cx";

/**
 * Lane 3's controls for the two growth engines across every client: how many
 * backlinks land each month and what they cost, which money pages are about
 * to go stale for AI engines, and every 30-day blitz in flight.
 */
export function GrowthEngines() {
  const { state } = useOs();
  const { backlinkScaling, freshnessAndBlitz } = state.scale;
  const { pages, warnAtDays } = freshnessAndBlitz;
  const stale = pages.filter((page) => page.freshnessDays >= warnAtDays).length;

  return (
    <>
      <div className="flex w-full flex-col gap-4">
        <SectionHeading
          title="Backlinks at scale"
          description="Every client gets links each month from two sources: vetted placements ordered through LinkDR, and links earned by honest outreach."
          actions={
            backlinkScaling.allocation.length > 0 && (
              <Chip variant="subtle" color="soft" className="tabular-nums">
                {`${formatMoney(backlinkScaling.totalMonthlyBudgetUsd)}/mo across ${backlinkScaling.allocation.length} clients`}
              </Chip>
            )
          }
        />
        <div className="grid w-full grid-cols-1 items-stretch gap-4 xl:grid-cols-12">
          <VelocityCard scaling={backlinkScaling} className="xl:col-span-7" />
          <AllocationCard scaling={backlinkScaling} className="xl:col-span-5" />
        </div>
      </div>

      <div className="flex w-full flex-col gap-4">
        <SectionHeading
          title="30-day freshness and money-page blitz monitor"
          description="AI engines favour pages changed in the last 30 days. Autopilot flags a money page at day 25 so it is refreshed before its citations drop."
          actions={
            pages.length > 0 && (
              <Chip variant="subtle" color={stale > 0 ? "yellow" : "lime"} className="tabular-nums">
                {stale > 0 ? `${stale} ${stale === 1 ? "page is" : "pages are"} nearing decay` : "Every money page is fresh"}
              </Chip>
            )
          }
        />
        <div className="grid w-full grid-cols-1 items-start gap-4 xl:grid-cols-12">
          <FreshnessMonitor monitor={freshnessAndBlitz} className="xl:col-span-7" />
          <BlitzMonitor blitzes={freshnessAndBlitz.blitzes} className="xl:col-span-5" />
        </div>
      </div>
    </>
  );
}

/* --------------------------------------------------------- backlink velocity */

function VelocityCard({ scaling, className }: { scaling: BacklinkScaling; className?: string }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const data = scaling.velocity;

  if (data.length === 0) {
    return (
      <Panel className={cx("min-h-[220px]", className)}>
        <EmptyState title="No backlink history yet" description="Links ordered and links earned chart here month by month once the first client is running." className="flex-1" />
      </Panel>
    );
  }

  const hovering = activeIndex !== null && activeIndex < data.length;
  const point = data[hovering ? activeIndex : data.length - 1];
  const first = data[0];
  const total = point.linkdr + point.earned;
  const axis = niceAxis(Math.max(...data.map((row) => row.linkdr + row.earned)));
  const multiple = first.linkdr + first.earned > 0 ? total / (first.linkdr + first.earned) : 0;

  return (
    <section className={cx("flex min-h-[440px] min-w-0 flex-col gap-4 rounded-2xl bg-background-secondary-default px-4 pt-4 pb-3", className)}>
      <div className="flex w-full items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-body-medium text-text-secondary">
            Monthly backlink velocity
            <span className="text-text-tertiary">{` · ${hovering ? point.month : "this month"}`}</span>
          </p>
          <div className="flex items-center gap-2">
            <p className="text-title-1-medium whitespace-nowrap text-text-primary tabular-nums">{`${total} new links`}</p>
            {multiple > 1 && (
              <Chip variant="bold" color="lime" className="tabular-nums">
                {`${multiple.toFixed(1)}× since ${first.month}`}
              </Chip>
            )}
          </div>
          <p className="text-body-2-medium text-text-tertiary tabular-nums">{`${point.linkdr} ordered through LinkDR · ${point.earned} earned by outreach`}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5 pt-0.5">
          <LegendDot className="bg-chart-6-active">LinkDR editorial links</LegendDot>
          <LegendDot className="bg-chart-7-active">Earned outreach links</LegendDot>
        </div>
      </div>
      <div className="min-h-[240px] w-full flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 4, right: 4, bottom: 0, left: 0 }}
            barCategoryGap="34%"
            onMouseMove={(state) => {
              const next = Number(state?.activeTooltipIndex);
              if (state?.isTooltipActive && Number.isFinite(next)) setActiveIndex(next);
            }}
            onMouseLeave={() => setActiveIndex(null)}
          >
            <YAxis width={32} domain={[0, axis.max]} ticks={axis.ticks} tickLine={false} axisLine={false} tick={AXIS_TICK} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} interval={0} tick={AXIS_TICK_LARGE} />
            <Tooltip
              cursor={BAR_CURSOR}
              wrapperStyle={{ outline: "none", zIndex: 20 }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const row = payload[0]?.payload as (typeof data)[number];
                return (
                  <ChartTooltipCard
                    title={row.month}
                    rows={[
                      { label: "LinkDR editorial links", value: row.linkdr, dotClassName: "bg-chart-6-active" },
                      { label: "Earned outreach links", value: row.earned, dotClassName: "bg-chart-7-active" },
                      { label: "Total", value: row.linkdr + row.earned },
                    ]}
                  />
                );
              }}
            />
            <Bar dataKey="linkdr" stackId="links" fill={CHART.google} radius={[0, 0, 3, 3]} isAnimationActive animationDuration={450} />
            <Bar dataKey="earned" stackId="links" fill={CHART.lift} radius={[5, 5, 0, 0]} isAnimationActive animationDuration={450} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

/* --------------------------------------------------------- budget allocation */

function AllocationCard({ scaling, className }: { scaling: BacklinkScaling; className?: string }) {
  const nav = useOsNav();
  const rows = scaling.allocation;
  const top = Math.max(1, ...rows.map((row) => row.monthlyBudgetUsd));

  return (
    <Panel className={cx("gap-3", className)}>
      <PanelHeader
        icon={RiCoinsLine}
        title="LinkDR budget by client"
        description="This month's spend and the links it buys. Bigger retainers get higher-authority placements."
      />
      {rows.length === 0 ? (
        <Tile>
          <EmptyState title="No budget set" description="Each client's monthly LinkDR order is listed here once it is planned." className="min-h-28 py-4" />
        </Tile>
      ) : (
        <Tile className="flex flex-1 flex-col p-0">
          <ul className="flex flex-1 flex-col divide-y divide-separator-border">
            {rows.map((row) => (
              <li key={row.slug} className="flex flex-1 items-center gap-3 px-3 py-2">
                <button
                  type="button"
                  onClick={() => nav.go("lane2", { client: row.slug, tab: "backlinks" })}
                  className="flex min-w-0 flex-1 cursor-pointer flex-col rounded-md text-start outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                >
                  <span className="truncate text-body-2-medium text-text-primary">{row.client}</span>
                  <span className="truncate text-caption-1-regular text-text-tertiary tabular-nums">
                    {row.tierMix}
                    <span dir="ltr" className="font-mono">{` → ${row.targetPage}`}</span>
                  </span>
                </button>
                <ProgressTrack percentage={(row.monthlyBudgetUsd / top) * 100} size="sm" className="hidden w-16 shrink-0 text-chart-6-active sm:block" />
                <span className="w-[68px] shrink-0 text-end text-body-2-medium text-text-primary tabular-nums">{formatMoney(row.monthlyBudgetUsd)}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between gap-3 border-t border-separator-border px-3 py-2.5">
            <span className="text-body-2-medium text-text-secondary tabular-nums">{`Total · ${scaling.linksOrderedPerMonth} links a month`}</span>
            <span className="text-body-medium text-text-primary tabular-nums">{`${formatMoney(scaling.totalMonthlyBudgetUsd)}/mo`}</span>
          </div>
        </Tile>
      )}
    </Panel>
  );
}

/* ---------------------------------------------------------------- freshness */

function FreshnessMonitor({ monitor, className }: { monitor: FreshnessAndBlitz; className?: string }) {
  const { pages, warnAtDays, freshWindowDays } = monitor;
  // Pages that need a decision, oldest first. A page just queued keeps its place until the list is next loaded.
  const attention = pages
    .filter((page) => page.freshnessDays >= warnAtDays || page.refreshQueued)
    .sort((a, b) => Number(a.refreshQueued) - Number(b.refreshQueued) || b.freshnessDays - a.freshnessDays);
  const fresh = pages.filter((page) => page.freshnessDays < warnAtDays && !page.refreshQueued).sort((a, b) => b.freshnessDays - a.freshnessDays);

  return (
    <Panel className={cx("gap-3", className)}>
      <PanelHeader
        icon={RiTimeLine}
        title="Money-page freshness"
        description={`Days since each money page last changed, out of the ${freshWindowDays}-day window. Queue a refresh and autopilot re-checks the facts and opens the pull request.`}
        actions={
          <Chip variant="caption" color="soft" className="bg-background-inner-default tabular-nums shadow-card">
            {`${pages.length} pages watched`}
          </Chip>
        }
      />
      {pages.length === 0 && (
        <Tile>
          <EmptyState title="No money pages watched yet" description="Each client's pricing and comparison pages are tracked here from the day they ship." className="min-h-28 py-4" />
        </Tile>
      )}
      {attention.map((page) => (
        <FreshnessRow key={page.id} page={page} warnAtDays={warnAtDays} freshWindowDays={freshWindowDays} />
      ))}
      {fresh.length > 0 && (
        <Tile className="flex flex-col gap-2.5">
          <p className="text-body-2-medium text-text-secondary tabular-nums">{`${fresh.length} pages inside the window`}</p>
          <ul className="flex flex-col gap-2">
            {fresh.map((page) => (
              <li key={page.id} className="flex min-w-0 items-center justify-between gap-2">
                <span className="min-w-0 truncate text-body-2-regular text-text-primary">
                  {page.client}
                  <span dir="ltr" className="font-mono text-caption-1-regular text-text-tertiary">{` ${page.url}`}</span>
                </span>
                <Chip variant="caption" color="lime" className="shrink-0 py-0.5 tabular-nums">
                  {`${page.freshnessDays}d`}
                </Chip>
              </li>
            ))}
          </ul>
        </Tile>
      )}
    </Panel>
  );
}

function FreshnessRow({ page, warnAtDays, freshWindowDays }: { page: FreshnessPage; warnAtDays: number; freshWindowDays: number }) {
  const { run, isPending } = useOs();
  const busy = isPending(`refresh:${page.id}`);
  const tone = freshnessTone(page.freshnessDays, warnAtDays, freshWindowDays);
  const daysLeft = Math.max(0, freshWindowDays - page.freshnessDays);

  return (
    <Tile className="flex flex-col gap-2.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="truncate text-body-medium text-text-primary">
            {page.client}
            <span dir="ltr" className="font-mono text-body-2-regular text-text-secondary">{` ${page.url}`}</span>
          </p>
          <p className="truncate text-body-2-regular text-text-tertiary tabular-nums">
            {page.refreshQueued ? page.lastRefreshNote : `${page.chatgptCitations30d} ChatGPT citations in the last 30 days at stake`}
          </p>
        </div>
        {page.refreshQueued ? (
          <Chip variant="caption" color="blue" className="shrink-0">
            Refresh PR queued
          </Chip>
        ) : (
          <Button
            size="small"
            leadingIcon={busy ? undefined : RiRefreshLine}
            disabled={busy}
            onClick={() => void run({ action: "trigger_freshness_refresh", payload: { pageId: page.id } }, `refresh:${page.id}`)}
            className="shrink-0"
          >
            {busy ? "Queueing" : "Queue Freshness Refresh"}
          </Button>
        )}
      </div>
      <div className="flex items-center gap-3">
        <Meter
          aria-label={`Days since ${page.url} was updated`}
          value={page.freshnessDays}
          maxValue={freshWindowDays}
          size="sm"
          tone={tone.tone}
          showValueLabel={false}
        />
        <span className="shrink-0 text-body-2-medium whitespace-nowrap text-text-primary tabular-nums">
          {page.refreshQueued ? "Day 0" : `Day ${page.freshnessDays} of ${freshWindowDays}`}
          <span className="text-text-tertiary">{page.refreshQueued ? " · clock reset" : ` · ${daysLeft}d left`}</span>
        </span>
      </div>
    </Tile>
  );
}

/* ------------------------------------------------------------------ blitzes */

function BlitzMonitor({ blitzes, className }: { blitzes: BlitzRollup[]; className?: string }) {
  const nav = useOsNav();
  const rows = [...blitzes].sort((a, b) => b.day - a.day);
  const reached = rows.filter((blitz) => blitz.currentRank <= blitz.goalRank).length;

  return (
    <Panel className={cx("gap-3", className)}>
      <PanelHeader
        icon={RiFlagLine}
        title="Active 30-day blitzes"
        description="One to three money pages per client get a month of concentrated links and updates. Furthest along first."
        actions={
          <Chip variant="caption" color="soft" className="bg-background-inner-default tabular-nums shadow-card">
            {`${reached} of ${rows.length} in the top 3`}
          </Chip>
        }
      />
      {rows.length === 0 && (
        <Tile>
          <EmptyState title="No blitz running" description="Start one from a client's Articles & Blitz tab in Lane 2." className="min-h-28 py-4" />
        </Tile>
      )}
      {rows.map((blitz) => {
        const done = blitz.currentRank <= blitz.goalRank;
        return (
          <Tile key={blitz.id} className="flex flex-col gap-2 p-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="min-w-0 truncate text-body-2-medium text-text-primary">
                {blitz.client}
                <span dir="ltr" className="font-mono text-caption-1-regular text-text-tertiary">{` ${blitz.targetUrl}`}</span>
              </p>
              <div className="flex shrink-0 items-center gap-1.5">
                <span className="flex items-center gap-1 text-body-2-medium text-text-primary tabular-nums">
                  <span className="text-text-tertiary">{`#${blitz.startRank}`}</span>
                  <RiArrowRightLine className="size-3.5 text-foreground-icon-tertiary" aria-hidden />
                  {`#${blitz.currentRank}`}
                </span>
                <Chip variant="caption" color={done ? "lime" : "blue"} className="py-0.5">
                  {done ? "Top 3 reached" : "On track"}
                </Chip>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Meter aria-label={`Blitz day for ${blitz.targetUrl}`} value={blitz.day} maxValue={blitz.totalDays} variant="dashes" size="sm" tone={done ? "success" : "accent"} showValueLabel={false} />
              <span className="w-[76px] shrink-0 text-end text-caption-1-medium text-text-secondary tabular-nums">{`Day ${blitz.day} / ${blitz.totalDays}`}</span>
              <Button
                variant="secondary"
                size="xs"
                iconOnly
                leadingIcon={RiArrowRightLine}
                aria-label={`Open ${blitz.client} in Lane 2`}
                onClick={() => nav.go("lane2", { client: blitz.slug, tab: "content" })}
              />
            </div>
          </Tile>
        );
      })}
    </Panel>
  );
}
