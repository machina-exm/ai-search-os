"use client";

import { useState } from "react";
import type { ComponentType } from "react";
import {
  RiArrowRightLine,
  RiCheckLine,
  RiEraserLine,
  RiExternalLinkLine,
  RiLightbulbFlashLine,
  RiLinkedinBoxLine,
  RiLinksLine,
  RiMediumLine,
  RiNewspaperLine,
  RiQuillPenLine,
  RiRedditLine,
  RiTimeLine,
  RiTwitterXLine,
  RiYoutubeLine,
} from "@remixicon/react";
import { Line, LineChart, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip as ChartTooltip, XAxis, YAxis } from "recharts";
import { Focusable } from "react-aria-components";

import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { LinkButton } from "@/components/base/buttons/link-button";
import { Meter } from "@/components/base/meter/meter";
import { ProgressTrack } from "@/components/base/progress/progress";
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@/components/base/table/table";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { useOs } from "@/components/os/os-data";
import { useOsNav } from "@/components/os/os-nav";
import { ActiveDot, AXIS_TICK, CHART, ChartTooltipCard, InsightStrip, LINE_CURSOR } from "@/components/os/ui/chart-kit";
import { Explainer, Step } from "@/components/os/ui/page";
import { Segmented } from "@/components/os/ui/segmented";
import { articleStage, freshnessTone } from "@/components/os/ui/status";
import { EmptyState, Fact, LegendDot, Panel, Sheet, Tile } from "@/components/os/ui/surface";
import { ContentPipelineSheet, PromptGapsSheet } from "@/components/os/workspaces/lane2/content";
import { Glossary, ModuleIntro, YesNo } from "@/components/os/workspaces/lane2/parts";
import { formatNumber } from "@/lib/format";
import type { ArticleItem, Client, MoneyPageBlitz } from "@/lib/os-types";
import { cx } from "@/utils/cx";

type IconComponent = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

/** Pages over this length are padded. The pipeline trims them back. */
const WORD_CAP = 1200;
const FRESH_WINDOW_DAYS = 30;

const SURFACE_ICONS: Record<string, IconComponent> = {
  YouTube: RiYoutubeLine,
  Reddit: RiRedditLine,
  LinkedIn: RiLinkedinBoxLine,
  Medium: RiMediumLine,
  "X Articles": RiTwitterXLine,
  "Press Release": RiNewspaperLine,
};

/**
 * Module 4: the article engine. A buyer question becomes a short, proof-backed
 * page AI engines can quote, and one to three money pages get thirty days of
 * concentrated links, updates and backlinks to reach the top 3.
 */
export function ArticlesModule({ client }: { client: Client }) {
  const articles = client.articleEngine.articles;
  const waiting = articles.filter((article) => article.slopTellsFound > 0).length;

  return (
    <div className="flex w-full flex-col gap-4">
      <ModuleIntro
        title="Articles & 30-Day Blitz"
        cadence="Weekly"
        aside={
          <Chip variant="subtle" color={waiting > 0 ? "yellow" : "soft"} className="tabular-nums">
            {waiting > 0 ? `${waiting} ${waiting === 1 ? "draft needs" : "drafts need"} the anti-slop pass` : "Every draft is clean"}
          </Chip>
        }
      />

      <Explainer
        icon={RiQuillPenLine}
        aside={
          <>
            <Fact label="Length cap" value={`${formatNumber(WORD_CAP)} words`} />
            <Fact label="Anti-slop pass" value="20 patterns" />
            <Fact label="AI freshness window" value={`${FRESH_WINDOW_DAYS} days`} />
          </>
        }
      >
        Writes short, proof-backed pages AI engines actually quote: direct 40-word answers, question headings, zero filler. Then pushes 1 to 3
        money pages into the top 3 over 30 days.
      </Explainer>

      <BlitzHero key={client.slug} blitzes={client.moneyPageBlitz} />
      <ArticlePipeline client={client} />
      <PromptGapsSheet client={client} />
      <ContentPipelineSheet client={client} />

      <Glossary
        items={[
          { term: "Query fan-out", meaning: "AI engines split one buyer question into dozens of smaller ones. The page has to answer the whole set, not one keyword." },
          { term: "Atomic sections", meaning: "Each section makes sense on its own, so it still reads correctly when an AI engine quotes just that part." },
          { term: "20-pattern anti-slop pass", meaning: "A check for 20 habits of AI writing, such as stock openers, hype words and buried answers. A page ships at 0 found." },
          { term: "Multi-surface consensus", meaning: "The same facts posted on YouTube, Reddit, LinkedIn and more. AI engines trust a claim they see on several sites." },
        ]}
      />
    </div>
  );
}

/* ------------------------------------------------------- 30-day blitz hero */

function BlitzHero({ blitzes }: { blitzes: MoneyPageBlitz[] }) {
  const [activeId, setActiveId] = useState(blitzes[0]?.id ?? "");
  const [hovered, setHovered] = useState<number | null>(null);
  const blitz = blitzes.find((candidate) => candidate.id === activeId) ?? blitzes[0];

  if (!blitz) {
    return (
      <Panel>
        <EmptyState
          title="No money-page blitz running"
          description="Pick one to three pages that bring in revenue. The blitz concentrates 30 days of internal links, updates and backlinks on them."
        />
      </Panel>
    );
  }

  // Two series over one axis: the measured line stops at today and the projected one picks up from that same point.
  const lastMeasured = blitz.trajectory.filter((point) => !point.projected).at(-1);
  const data = blitz.trajectory.map((point) => ({
    day: point.day,
    measured: point.projected ? null : point.rank,
    projected: point.projected || point === lastMeasured ? point.rank : null,
    isProjected: point.projected,
  }));
  const axisMax = Math.ceil((blitz.startRank + 1) / 5) * 5;
  const ticks = [1, blitz.goalRank, ...[5, 10, 15, 20, 25, 30].filter((tick) => tick <= axisMax)];
  const climbed = blitz.startRank - blitz.currentRank;
  const toGo = Math.max(0, blitz.currentRank - blitz.goalRank);
  const reached = toGo === 0;
  const fresh = freshnessTone(blitz.freshnessDays);
  const daysLeft = Math.max(0, blitz.totalDays - blitz.day);
  const liveSurfaces = blitz.consensusChannels.filter((channel) => channel.status === "live").length;
  const point = hovered !== null ? data[hovered] : null;

  return (
    <div className="grid w-full grid-cols-1 gap-4 xl:grid-cols-12">
      <section className="flex min-h-[440px] min-w-0 flex-col gap-4 rounded-2xl bg-background-secondary-default px-4 pt-4 pb-3 xl:col-span-8">
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-body-medium text-text-secondary">
              30-day money-page blitz
              <span className="text-text-tertiary">{point ? ` · day ${point.day}${point.isProjected ? ", projected" : ""}` : ` · day ${blitz.day} of ${blitz.totalDays}`}</span>
            </p>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <p className="flex items-center gap-2 text-title-1-medium whitespace-nowrap text-text-primary tabular-nums">
                <span className="text-text-tertiary">{`#${blitz.startRank}`}</span>
                <RiArrowRightLine className="size-5 text-foreground-icon-tertiary" aria-hidden />
                {`#${point ? (point.measured ?? point.projected) : blitz.currentRank}`}
              </p>
              <Chip variant="bold" color={reached ? "lime" : "blue"} className="tabular-nums">
                {reached ? `${blitz.goal} reached` : `${toGo} ${toGo === 1 ? "place" : "places"} from the ${blitz.goal.toLowerCase()}`}
              </Chip>
            </div>
            <p className="text-body-2-medium text-text-tertiary">
              <span dir="ltr" className="font-mono text-text-secondary">
                {blitz.targetUrl}
              </span>
              {` · "${blitz.keyword}" · ${formatNumber(blitz.monthlySearches)} searches a month`}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
            {blitzes.length > 1 && (
              <Segmented
                aria-label="Money page"
                value={blitz.id}
                onChange={setActiveId}
                options={blitzes.map((candidate) => ({ id: candidate.id, label: <span className="font-mono">{candidate.targetUrl}</span> }))}
              />
            )}
            <div className="flex items-center gap-3">
              <LegendDot className="bg-chart-6-active">Measured Google rank</LegendDot>
              <LegendDot className="bg-chart-cursor">Projected</LegendDot>
              <LegendDot className="bg-chart-7-active">Top 3</LegendDot>
            </div>
          </div>
        </div>

        <div className="min-h-[220px] w-full flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 8, right: 12, bottom: 0, left: 0 }}
              onMouseMove={(state) => {
                const next = Number(state?.activeTooltipIndex);
                if (state?.isTooltipActive && Number.isFinite(next)) setHovered(next);
              }}
              onMouseLeave={() => setHovered(null)}
            >
              <YAxis
                width={40}
                reversed
                domain={[1, axisMax]}
                ticks={ticks}
                interval={0}
                tickFormatter={(value) => `#${value}`}
                tickLine={false}
                axisLine={false}
                tick={AXIS_TICK}
              />
              <XAxis
                dataKey="day"
                type="number"
                domain={[0, blitz.totalDays]}
                ticks={[0, 7, 14, 21, blitz.totalDays]}
                tickFormatter={(value) => (value === 0 ? "Start" : `Day ${value}`)}
                tickLine={false}
                axisLine={false}
                tickMargin={12}
                tick={AXIS_TICK}
              />
              <ReferenceArea y1={1} y2={blitz.goalRank} fill="var(--color-chart-7)" fillOpacity={0.16} stroke="none" ifOverflow="visible" />
              <ReferenceLine y={blitz.goalRank} stroke="var(--color-chart-7-active)" strokeDasharray="4 4" strokeWidth={1} />
              <ReferenceLine x={blitz.day} stroke="var(--color-chart-cursor)" strokeWidth={1} />
              <ChartTooltip
                cursor={LINE_CURSOR}
                wrapperStyle={{ outline: "none", zIndex: 20 }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const row = payload[0]?.payload as (typeof data)[number];
                  return (
                    <ChartTooltipCard
                      title={row.day === 0 ? "Blitz start" : `Day ${row.day} of ${blitz.totalDays}`}
                      rows={[
                        {
                          label: row.isProjected ? "Projected rank" : "Google rank",
                          value: `#${row.measured ?? row.projected}`,
                          dotClassName: row.isProjected ? "bg-chart-cursor" : "bg-chart-6-active",
                        },
                      ]}
                    />
                  );
                }}
              />
              <Line
                type="monotone"
                dataKey="projected"
                stroke={CHART.neutral}
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ r: 3, fill: CHART.surface, stroke: CHART.neutral, strokeWidth: 2, strokeDasharray: "0" }}
                activeDot={<ActiveDot color={CHART.neutral} />}
                connectNulls
                isAnimationActive
                animationDuration={450}
              />
              <Line
                type="monotone"
                dataKey="measured"
                stroke={CHART.google}
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: CHART.surface, stroke: CHART.google, strokeWidth: 2 }}
                activeDot={<ActiveDot color={CHART.google} />}
                connectNulls
                isAnimationActive
                animationDuration={450}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <InsightStrip icon={<RiLightbulbFlashLine className="mt-px size-4 shrink-0 text-chart-8-active" aria-hidden />}>
          <span className="text-text-primary">{`Up ${climbed} places in ${blitz.day} days.`}</span>
          {reached
            ? ` The page holds a top 3 spot. The last ${daysLeft} ${daysLeft === 1 ? "day keeps" : "days keep"} it fresh so the position sticks.`
            : ` All of this month's links, updates and backlinks go to this one page, which is why it moves faster than the rest of the site.`}
        </InsightStrip>
      </section>

      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-3 xl:col-span-4 xl:grid-cols-1">
        <Panel className="justify-center gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-body-medium text-text-secondary">Blitz progress</p>
            <Chip variant="caption" color="soft" className="bg-background-inner-default tabular-nums shadow-card">
              {daysLeft === 0 ? "Final day" : `${daysLeft} days left`}
            </Chip>
          </div>
          <p className="text-title-1-medium whitespace-nowrap text-text-primary tabular-nums">{`Day ${blitz.day} / ${blitz.totalDays}`}</p>
          <Meter aria-label="Blitz day" value={blitz.day} maxValue={blitz.totalDays} variant="dashes" size="md" showValueLabel={false} />
        </Panel>

        <Panel className="justify-center gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-body-medium text-text-secondary">
              <RiTimeLine className="size-4 text-foreground-icon-secondary" aria-hidden />
              Freshness
            </p>
            <Chip variant="caption" color={fresh.color}>
              {blitz.freshnessDays < FRESH_WINDOW_DAYS ? "Inside the 30-day AI window" : "Outside the 30-day AI window"}
            </Chip>
          </div>
          <p className="text-title-1-medium whitespace-nowrap text-text-primary tabular-nums">
            {blitz.freshnessDays === 0 ? "Updated today" : `Updated ${blitz.freshnessDays}d ago`}
          </p>
          <Meter
            aria-label="Days since the page was updated"
            value={blitz.freshnessDays}
            maxValue={FRESH_WINDOW_DAYS}
            size="sm"
            tone={fresh.tone}
            showValueLabel={false}
          />
          <p className="text-body-2-regular text-text-tertiary">{blitz.lastUpdateNote}</p>
        </Panel>

        <Panel className="justify-center gap-3">
          <div className="grid grid-cols-2 gap-2">
            <Tile className="flex flex-col gap-0.5 p-2.5">
              <p className="flex items-center gap-1.5 text-body-2-medium text-text-secondary">
                <RiLinksLine className="size-4 text-foreground-icon-secondary" aria-hidden />
                Internal links
              </p>
              <p className="text-title-2-medium text-text-primary tabular-nums">{`+${blitz.internalLinksAdded}`}</p>
            </Tile>
            <Tile className="flex flex-col gap-0.5 p-2.5">
              <p className="flex items-center gap-1.5 text-body-2-medium text-text-secondary">
                <RiExternalLinkLine className="size-4 text-foreground-icon-secondary" aria-hidden />
                Backlinks
              </p>
              <p className="text-title-2-medium text-text-primary tabular-nums">{`+${blitz.backlinksPointed}`}</p>
            </Tile>
          </div>
          <div className="flex flex-col gap-1.5">
            <p className="text-body-2-medium text-text-secondary tabular-nums">{`Consensus: live on ${liveSurfaces} of ${blitz.consensusChannels.length} surfaces`}</p>
            <div className="flex flex-wrap gap-1.5">
              {blitz.consensusChannels.map((channel) => (
                <SurfaceChip key={channel.channel} channel={channel.channel} live={channel.status === "live"} />
              ))}
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}

function SurfaceChip({ channel, live }: { channel: string; live: boolean }) {
  const Icon = SURFACE_ICONS[channel];
  return (
    <Chip
      variant="caption"
      color={live ? "lime" : "soft"}
      className={cx("gap-1", !live && "bg-background-inner-default text-text-tertiary shadow-card")}
      title={live ? `${channel}: takeaways live` : `${channel}: queued`}
    >
      {Icon && <Icon className="size-3.5" aria-hidden />}
      {channel}
      {live && <RiCheckLine className="size-3.5" aria-hidden />}
    </Chip>
  );
}

/* --------------------------------------------------------- article pipeline */

const PIPELINE_STEPS = [
  { title: "Query fan-out research", body: "One buyer prompt splits into dozens of sub-questions. The whole cluster is mapped so the site covers the topic, not one keyword." },
  { title: "Proof injection", body: "Metrics, pricing math and benchmarks come from the client's Proof Base. No proof card, no number." },
  { title: "AEO-native drafting", body: "The answer in the first 40 words, question headings, sections that stand alone, HTML tables, under 1,200 words." },
  { title: "Push to repo and consensus", body: "Shipped as a pull request with FAQ and Article schema, then the takeaways go out on six trusted surfaces." },
];

function ArticlePipeline({ client }: { client: Client }) {
  const articles = client.articleEngine.articles;

  return (
    <Sheet>
      <div className="flex flex-col gap-0.5 px-4 pt-4 pb-3">
        <h3 className="text-body-medium text-text-primary">AEO article and money-page pipeline</h3>
        <p className="text-body-2-regular text-text-secondary">
          Every page moves through the same four steps. A draft with AI tells left in it stops at the anti-slop pass until you run it.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-x-5 gap-y-3 border-y border-border-table bg-background-secondary-default px-4 py-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {PIPELINE_STEPS.map((step, index) => (
          <Step key={step.title} index={index + 1} title={step.title}>
            {step.body}
          </Step>
        ))}
      </div>

      {articles.length === 0 ? (
        <EmptyState icon={RiQuillPenLine} title="No articles in the pipeline" description="Run the article skill on a missed buyer prompt and the page appears here at the fan-out step." />
      ) : (
        <Table aria-label="AEO article pipeline" selectionMode="none" className="min-w-[1040px]">
          <TableHeader>
            <TableColumn id="page" isRowHeader>
              Page
            </TableColumn>
            <TableColumn id="fanout">Query fan-out cluster</TableColumn>
            <TableColumn id="words">Words</TableColumn>
            <TableColumn id="bluf">BLUF 40w</TableColumn>
            <TableColumn id="atomic">Atomic</TableColumn>
            <TableColumn id="slop">Anti-slop score</TableColumn>
            <TableColumn id="fresh">Freshness</TableColumn>
          </TableHeader>
          <TableBody>
            {articles.map((article) => (
              <ArticleRow key={article.id} article={article} clientSlug={client.slug} />
            ))}
          </TableBody>
        </Table>
      )}
    </Sheet>
  );
}

function ArticleRow({ article, clientSlug }: { article: ArticleItem; clientSlug: string }) {
  const { run, isPending } = useOs();
  const nav = useOsNav();
  const stage = articleStage(article.stage);
  const drafted = article.wordCount > 0;
  const live = article.stage === "PR Pushed";
  const fresh = freshnessTone(article.freshnessDays);
  const busy = isPending(`antislop:${article.id}`);
  const coverage = article.fanOutQueries ? (article.fanOutCovered / article.fanOutQueries) * 100 : 0;

  return (
    <TableRow id={article.id}>
      <TableCell>
        <div className="flex w-[256px] flex-col gap-1.5 py-1">
          <span className="text-body-medium whitespace-normal text-text-primary">{article.title}</span>
          <div className="flex flex-wrap items-center gap-1.5">
            <Chip variant="caption" color={stage.color} className="py-0.5">
              {stage.label}
            </Chip>
            <Chip variant="caption" color={article.kind === "Money Page" ? "purple" : "soft"} className="py-0.5">
              {article.kind}
            </Chip>
            <span dir="ltr" className="truncate font-mono text-caption-1-regular text-text-tertiary">
              {article.route}
            </span>
          </div>
        </div>
      </TableCell>
      <TableCell>
        <div className="flex w-[156px] flex-col gap-1.5">
          <span className="text-body-2-medium text-text-primary tabular-nums">
            {`${article.fanOutCovered} of ${article.fanOutQueries} sub-questions`}
          </span>
          <ProgressTrack percentage={coverage} size="sm" className="text-chart-5-active" />
          <span className="truncate text-caption-1-regular text-text-tertiary" title={article.fanOutSample.join(" · ")}>
            {article.fanOutSample[0]}
          </span>
        </div>
      </TableCell>
      <TableCell>
        {drafted ? (
          <div className="flex flex-col">
            <span className={cx("text-body-medium tabular-nums", article.wordCount > WORD_CAP ? "text-text-error-primary" : "text-text-primary")}>
              {formatNumber(article.wordCount)}
            </span>
            <span className="text-caption-1-regular whitespace-nowrap text-text-tertiary tabular-nums">{`${article.questionH2Count} question H2s`}</span>
          </div>
        ) : (
          <span className="text-body-2-regular text-text-tertiary">Not drafted</span>
        )}
      </TableCell>
      <TableCell>
        <YesNo value={article.bluf40w} label="Direct answer in the first 40 words" />
      </TableCell>
      <TableCell>
        <YesNo value={article.atomicSections} label="Atomic standalone sections" />
      </TableCell>
      <TableCell>
        {drafted ? (
          <div className="flex w-[184px] flex-col items-start gap-1.5 py-1">
            <div className="flex w-full items-center gap-2">
              <Meter
                aria-label={`Anti-slop score for ${article.route}`}
                value={article.antiSlopScore}
                size="sm"
                tone={article.antiSlopScore >= 90 ? "success" : article.antiSlopScore >= 75 ? "warning" : "error"}
                showValueLabel={false}
              />
              <span className="shrink-0 text-body-medium text-text-primary tabular-nums">{article.antiSlopScore}</span>
              <SlopTells article={article} />
            </div>
            {article.slopTellsFound > 0 && (
              <Button
                size="small"
                leadingIcon={busy ? undefined : RiEraserLine}
                disabled={busy}
                onClick={() => void run({ action: "run_antislop_pass", payload: { clientSlug, articleId: article.id } }, `antislop:${article.id}`)}
                className="w-full"
              >
                {busy ? "Cleaning" : "Run Anti-Slop Pass"}
              </Button>
            )}
          </div>
        ) : (
          <span className="text-body-2-regular text-text-tertiary">After the draft</span>
        )}
      </TableCell>
      <TableCell>
        {live ? (
          <div className="flex flex-col items-start gap-1.5">
            <div className="flex items-center gap-2">
              <Chip variant="caption" color={fresh.color} className="py-0.5 tabular-nums">
                {article.freshnessDays === 0 ? "Today" : `${article.freshnessDays}d ago`}
              </Chip>
              {article.prId && (
                <LinkButton variant="secondary" size="xs" onClick={() => nav.go("lane2", { client: clientSlug, tab: "prs" })}>
                  {article.prId}
                </LinkButton>
              )}
            </div>
            <div className="flex items-center gap-1" aria-label={`Shared on ${article.distributionChannels.join(", ")}`}>
              {article.distributionChannels.map((channel) => {
                const Icon = SURFACE_ICONS[channel];
                return Icon ? <Icon key={channel} className="size-3.5 text-foreground-icon-tertiary" aria-hidden /> : null;
              })}
            </div>
          </div>
        ) : (
          <span className="text-body-2-regular whitespace-nowrap text-text-tertiary">
            {article.stage === "PR Ready" ? "Clean, PR next" : article.slopTellsFound > 0 ? "Needs the pass" : "Not live yet"}
          </span>
        )}
      </TableCell>
    </TableRow>
  );
}

/** The count of AI tells left in a draft. Hover or focus it to see which ones. */
function SlopTells({ article }: { article: ArticleItem }) {
  if (article.slopTellsFound === 0) {
    return (
      <Chip variant="caption" color="soft" className="shrink-0 py-0.5 tabular-nums">
        0 tells
      </Chip>
    );
  }
  return (
    <TooltipTrigger delay={100}>
      <Focusable>
        <span role="button" tabIndex={0} className="shrink-0 cursor-help rounded-md outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring">
          <Chip variant="caption" color="rose" className="py-0.5 tabular-nums">
            {`${article.slopTellsFound} AI tells`}
          </Chip>
        </span>
      </Focusable>
      <Tooltip size="md" className="max-w-xs">
        <span className="flex flex-col gap-1 text-start">
          {article.slopTellSamples.map((sample) => (
            <span key={sample}>{`· ${sample}`}</span>
          ))}
          {article.slopTellsFound > article.slopTellSamples.length && (
            <span className="opacity-70">{`and ${article.slopTellsFound - article.slopTellSamples.length} more`}</span>
          )}
        </span>
      </Tooltip>
    </TooltipTrigger>
  );
}
