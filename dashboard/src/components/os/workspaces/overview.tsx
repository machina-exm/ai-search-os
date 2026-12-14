"use client";

import type { ComponentType } from "react";
import {
  RiAlarmWarningLine,
  RiArrowRightLine,
  RiBrain2Line,
  RiCursorLine,
  RiGitMergeLine,
  RiInboxLine,
  RiMoneyDollarCircleLine,
  RiRefreshLine,
  RiRobot2Line,
  RiRocket2Line,
  RiSparkling2Fill,
  RiTimerLine,
  RiToolsLine,
  RiTrophyLine,
  RiUserSearchLine,
} from "@remixicon/react";

import { Avatar } from "@/components/base/avatar/avatar";
import { Chip } from "@/components/base/badges/chip";
import type { ChipColor } from "@/components/base/badges/chip";
import { Counter } from "@/components/base/badges/counter";
import { Button } from "@/components/base/buttons/button";
import { ProgressTrack } from "@/components/base/progress/progress";
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@/components/base/table/table";
import { useOs } from "@/components/os/os-data";
import { useOsNav } from "@/components/os/os-nav";
import type { WorkspaceKey } from "@/components/os/os-nav";
import { useShell } from "@/components/os/shell/shell-context";
import { useBriefTarget } from "@/components/os/shell/use-brief-target";
import { KpiCard } from "@/components/os/ui/kpi-card";
import { PageHeader } from "@/components/os/ui/page";
import { tierColor } from "@/components/os/ui/status";
import { EmptyState, Panel, SectionHeading, Sheet, Tile } from "@/components/os/ui/surface";
import { GrowthChartCard, ShareOfVoiceCard } from "@/components/os/workspaces/overview-charts";
import { useCountIn } from "@/hooks/use-count-in";
import { avatarColorOf, deltaColor, formatDelta, formatMoney, formatMoneyCompact, initialsOf } from "@/lib/format";
import type { BriefItem } from "@/lib/os-types";
import { cx } from "@/utils/cx";

type IconComponent = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

const SEVERITY: Record<string, { label: string; color: ChipColor; icon: IconComponent; tile: string }> = {
  high: { label: "Act today", color: "rose", icon: RiAlarmWarningLine, tile: "bg-chart-3-active" },
  medium: { label: "Review", color: "yellow", icon: RiRefreshLine, tile: "bg-chart-8-active" },
  low: { label: "When free", color: "blue", icon: RiInboxLine, tile: "bg-chart-6-active" },
};

export function OverviewWorkspace() {
  const { state } = useOs();
  const shell = useShell();
  const { agency, scale, clients, pipeline } = state;
  const openPrs = clients.reduce((sum, client) => sum + client.openPrs, 0);

  return (
    <>
      <PageHeader
        eyebrow="CEO control tower"
        title="Overview"
        description="The whole agency on one screen: what clients pay, how often AI engines and Google send them buyers, and how much finished work shipped."
        actions={
          <>
            {scale.founderBrief.date && (
              <Chip variant="subtle" color="soft">
                {scale.founderBrief.date}
              </Chip>
            )}
            <Button leadingIcon={RiRobot2Line} onClick={() => void shell.runSweep()} disabled={shell.sweeping}>
              {shell.sweeping ? "Sweep running" : "Run autopilot sweep"}
            </Button>
          </>
        }
      />

      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={RiMoneyDollarCircleLine}
          tone="emerald"
          label="Monthly recurring revenue"
          value={agency.mrr}
          format={formatMoney}
          hint="The total every client pays each month on retainer. Retainers run from $4,500 to $12,000 a month depending on how much work ships."
          caption={`${agency.activeClients} active retainers`}
          chip={formatDelta(agency.mrrDeltaPct)}
          chipColor={deltaColor(agency.mrrDeltaPct)}
        />
        <KpiCard
          icon={RiSparkling2Fill}
          tone="purple"
          label="AI search citations"
          value={agency.totalAiCitationsTracked}
          hint="How many times ChatGPT, Perplexity, Google AI Overviews, Claude and Gemini named or linked a client when a buyer asked a question. This is the new front page."
          caption="Across 5 AI engines"
          chip={formatDelta(agency.aiCitationLift90dPct)}
          chipColor={deltaColor(agency.aiCitationLift90dPct)}
        />
        <KpiCard
          icon={RiCursorLine}
          tone="accent"
          label="Google organic clicks"
          value={agency.googleClicks90d / 1000}
          scale={10}
          format={(value) => (agency.googleClicks90d < 1000 ? String(Math.round(value * 1000)) : `${value.toFixed(1)}k`)}
          hint="Visitors who found a client through a normal Google search and clicked through, added up over the last 90 days."
          caption="90-day total"
          chip={formatDelta(agency.googleClicksDeltaPct)}
          chipColor={deltaColor(agency.googleClicksDeltaPct)}
        />
        <KpiCard
          icon={RiGitMergeLine}
          tone="teal"
          label="Shipped pull requests"
          value={agency.totalMergedPrs90d}
          format={(value) => `${Math.round(value)} merged`}
          hint="Every deliverable is a pull request: a finished change to the client's website that you review and approve. Clients pay for shipped work, not audit PDFs."
          caption="Last 90 days"
          chip={`${openPrs} awaiting review`}
          chipColor={openPrs > 0 ? "yellow" : "neutral"}
        />
      </div>

      <div className="grid w-full grid-cols-1 gap-4 xl:grid-cols-12">
        <GrowthChartCard history={agency.monthlyHistory} className="xl:col-span-7" />
        <ShareOfVoiceCard engines={agency.aiEngineBreakdown} className="xl:col-span-5" />
      </div>

      <div className="grid w-full grid-cols-1 items-start gap-4 xl:grid-cols-12">
        <BriefingCard className="xl:col-span-5" />
        <PortfolioTable className="xl:col-span-7" />
      </div>

      <div className="flex w-full flex-col gap-4">
        <SectionHeading
          title="How one operator runs the whole agency"
          description="One shared Brain and three lanes. Each lane hands its results to the next, and you only step in to approve."
        />
        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <FlowCard
            step="Layer 0"
            icon={RiBrain2Line}
            title="The Brain"
            target="brain"
            stat={`${state.brainFiles.length} files`}
            body="One folder holds your offer, ideal buyers, pricing and writing voice. Every lane reads it before doing anything."
          />
          <FlowCard
            step="Lane 1"
            icon={RiUserSearchLine}
            title="Get Clients"
            target="lane1"
            stat={`${pipeline.summary.emailsAwaitingApproval} emails to approve`}
            body="Finds companies that are invisible in AI answers, proves it with a live teardown, and stages a short email for you."
          />
          <FlowCard
            step="Lane 2"
            icon={RiToolsLine}
            title="Deliver Service"
            target="lane2"
            stat={`${openPrs} pull requests to review`}
            body="Fixes the site, publishes pages that answer real buyer questions, and ships every change for your approval."
          />
          <FlowCard
            step="Lane 3"
            icon={RiRocket2Line}
            title="Scale"
            target="lane3"
            stat={`${agency.activeClients} of ${agency.capacityMaxClients} client slots`}
            body="Checks every client on a schedule, reports results monthly, and feeds what it learns back into the Brain and Lane 1."
            last
          />
        </div>
      </div>
    </>
  );
}

/* --------------------------------------------------------------- briefing */

function BriefingCard({ className }: { className?: string }) {
  const { state } = useOs();
  const nav = useOsNav();
  const brief = state.scale.founderBrief;
  const minutes = useCountIn(brief.estimatedReviewMinutes);

  return (
    <Panel className={cx("gap-3 px-2.5 pt-2.5 pb-2.5", className)}>
      <div className="flex w-full items-start justify-between gap-2 px-1.5 pt-1.5">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-body-medium text-text-secondary">Today&apos;s founder morning briefing</p>
          <div className="flex items-baseline gap-1.5">
            <p className="text-title-1-medium whitespace-nowrap text-text-primary tabular-nums">{minutes} min</p>
            <span className="text-caption-1-medium whitespace-nowrap text-text-secondary">estimated review today</span>
          </div>
        </div>
        <span className="flex shrink-0 items-center gap-1 rounded-md bg-background-inner-default px-1.5 py-1 text-caption-1-medium text-text-secondary shadow-card">
          <RiTimerLine className="size-3.5" aria-hidden />
          {`${brief.urgentAttention.length} decisions`}
        </span>
      </div>

      {brief.headline && <p className="px-1.5 text-body-regular text-text-secondary">{brief.headline}</p>}

      <div className="flex flex-col gap-2">
        {brief.urgentAttention.length === 0 && (
          <Tile>
            <EmptyState
              icon={RiInboxLine}
              title="Nothing needs you right now"
              description="When autopilot opens a pull request or stages an email, it lands here with a one-click path to review it."
              className="min-h-32 py-6"
            />
          </Tile>
        )}
        {brief.urgentAttention.map((item, index) => (
          <BriefingRow key={index} item={item} />
        ))}
      </div>

      {brief.winsReadyForCaseStudy.length > 0 && (
        <Tile className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-body-2-medium text-text-primary">
              <RiTrophyLine className="size-4 text-chart-8-active" aria-hidden />
              Wins ready to become case studies
            </p>
            <Button variant="ghost" size="xs" trailingIcon={RiArrowRightLine} onClick={() => nav.go("lane3")}>
              See the loop
            </Button>
          </div>
          <ul className="flex flex-col gap-1.5">
            {brief.winsReadyForCaseStudy.map((win) => (
              <li key={win} className="flex items-start gap-2 text-body-2-regular text-text-secondary">
                <span className="mt-[7px] size-1 shrink-0 rounded-full bg-foreground-icon-tertiary" aria-hidden />
                {win}
              </li>
            ))}
          </ul>
        </Tile>
      )}
    </Panel>
  );
}

function BriefingRow({ item }: { item: BriefItem }) {
  const target = useBriefTarget()(item);
  const severity = SEVERITY[item.severity] ?? SEVERITY.low;

  return (
    <Tile className="flex flex-col gap-2.5 p-2.5">
      <div className="flex items-start gap-2.5">
        <span className={cx("flex size-8 shrink-0 items-center justify-center rounded-full", severity.tile)}>
          <severity.icon className="size-[18px] text-white" aria-hidden />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-body-medium text-text-primary">{item.client}</p>
            <Chip variant="caption" color={severity.color} className="shrink-0">
              {severity.label}
            </Chip>
          </div>
          <p className="text-body-2-regular text-text-secondary">{item.issue}</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 rounded-lg bg-background-secondary-default py-1.5 ps-2.5 pe-1.5">
        <p className="min-w-0 text-body-2-medium text-text-primary">{item.action}</p>
        <Button variant="secondary" size="small" trailingIcon={RiArrowRightLine} onClick={target.go} className="shrink-0">
          {target.label}
        </Button>
      </div>
    </Tile>
  );
}

/* -------------------------------------------------------------- portfolio */

/** What each retainer tier includes, from brain/pricing.md, in plain words. */
const TIERS = [
  { name: "Growth", price: 4500, buys: "4 shipped pages or fixes a month, a monthly page-2 refresh and an ROI report." },
  { name: "Scale", price: 7500, buys: "8 shipped assets a month, full AI citation tracking and weekly autopilot PRs." },
  { name: "Category Leader", price: 12000, buys: "Dedicated parallel agents, a full comparison-page matrix and a weekly executive brief." },
];

function PortfolioTable({ className }: { className?: string }) {
  const { state } = useOs();
  const nav = useOsNav();
  const { clients } = state;

  return (
    <Sheet className={className}>
      <div className="flex w-full items-start justify-between gap-3 px-4 pt-4 pb-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="text-body-medium text-text-primary">Active retainer portfolio</h3>
          <p className="text-body-2-regular text-text-secondary">Every paying client and how they are doing. Click a row to open their delivery workspace.</p>
        </div>
        <Chip variant="subtle" color="soft" className="shrink-0 tabular-nums">
          {`${clients.length} clients · ${formatMoneyCompact(clients.reduce((sum, client) => sum + client.mrr, 0))}/mo`}
        </Chip>
      </div>

      {clients.length === 0 ? (
        <EmptyState
          title="No clients yet"
          description="Close your first retainer in Lane 1, or restore the 7-client demo from APIs & Setup to see a full portfolio."
          action={
            <Button variant="secondary" onClick={() => nav.go("apis")}>
              Open APIs &amp; Setup
            </Button>
          }
        />
      ) : (
        <Table
          aria-label="Active retainer portfolio"
          selectionMode="none"
          className="min-w-[620px]"
          onRowAction={(key) => nav.go("lane2", { client: String(key), tab: "performance" })}
        >
          <TableHeader>
            <TableColumn id="client" isRowHeader>
              Client
            </TableColumn>
            <TableColumn id="tier">Retainer</TableColumn>
            <TableColumn id="health">Health</TableColumn>
            <TableColumn id="share">AI citation share</TableColumn>
            <TableColumn id="prs">Open PRs</TableColumn>
          </TableHeader>
          <TableBody>
            {clients.map((client) => (
              <TableRow key={client.slug} id={client.slug} className="cursor-pointer hover:bg-background-primary-hover">
                <TableCell>
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar size="md" color={avatarColorOf(client.name)} initials={initialsOf(client.name)} />
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-body-medium text-text-primary">{client.name}</span>
                      <span className="truncate text-body-2-regular text-text-tertiary">{client.domain}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col items-start gap-1">
                    <span className="text-body-medium text-text-primary tabular-nums">{`${formatMoney(client.mrr)}/mo`}</span>
                    <Chip variant="caption" color={tierColor(client.tier)} className="py-0.5">
                      {client.tier}
                    </Chip>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex w-[88px] flex-col gap-1.5">
                    <span className="text-body-medium text-text-primary tabular-nums">{client.healthScore}</span>
                    <ProgressTrack
                      percentage={client.healthScore}
                      size="sm"
                      className={client.healthScore >= 85 ? "text-notification-success-foreground" : "text-chart-8-active"}
                    />
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span className="text-body-medium text-text-primary tabular-nums">{client.aiCitationShare.toFixed(1)}%</span>
                    <Chip variant="bold" color={deltaColor(client.aiCitationDelta)} className="tabular-nums">
                      {formatDelta(client.aiCitationDelta)}
                    </Chip>
                  </div>
                </TableCell>
                <TableCell>
                  <Counter color={client.openPrs > 0 ? "primary" : "neutral"} className="tabular-nums">
                    {client.openPrs}
                  </Counter>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {clients.length > 0 && (
        <div className="grid grid-cols-1 gap-px border-t border-border-table bg-border-table sm:grid-cols-3">
          {TIERS.map((tier) => {
            const count = clients.filter((client) => client.tier === tier.name).length;
            return (
              <div key={tier.name} className="flex min-w-0 flex-col gap-1.5 bg-background-full p-4">
                <div className="flex items-center justify-between gap-2">
                  <Chip variant="caption" color={tierColor(tier.name)}>
                    {tier.name}
                  </Chip>
                  <span className="text-body-2-medium text-text-tertiary tabular-nums">{`${count} ${count === 1 ? "client" : "clients"}`}</span>
                </div>
                <p className="text-headline-medium text-text-primary tabular-nums">
                  {formatMoney(tier.price)}
                  <span className="text-body-2-regular text-text-tertiary">/mo</span>
                </p>
                <p className="text-body-2-regular text-text-secondary">{tier.buys}</p>
              </div>
            );
          })}
        </div>
      )}
    </Sheet>
  );
}

/* ------------------------------------------------------------------- flow */

function FlowCard({
  step,
  icon: Icon,
  title,
  body,
  stat,
  target,
  last = false,
}: {
  step: string;
  icon: IconComponent;
  title: string;
  body: string;
  stat: string;
  target: WorkspaceKey;
  last?: boolean;
}) {
  const nav = useOsNav();
  return (
    <button
      type="button"
      onClick={() => nav.go(target)}
      className="group relative flex min-w-0 cursor-pointer flex-col gap-3 rounded-2xl bg-background-secondary-default p-4 text-start outline-none transition-colors duration-150 ease hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
    >
      <div className="flex w-full items-center justify-between">
        <span className="flex items-center rounded-md bg-stat-card-icon-background p-1.5">
          <Icon className="size-5 text-foreground-icon-primary" aria-hidden />
        </span>
        <Chip variant="caption" color="soft" className="bg-background-inner-default shadow-card">
          {step}
        </Chip>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-headline-medium text-text-primary">{title}</p>
        <p className="text-body-2-regular text-text-secondary">{body}</p>
      </div>
      <div className="mt-auto flex w-full items-center justify-between gap-2 rounded-2lg bg-background-inner-default py-1.5 ps-2.5 pe-2 shadow-card">
        <p className="truncate text-body-2-medium text-text-primary tabular-nums">{stat}</p>
        <RiArrowRightLine
          className="size-4 shrink-0 text-foreground-icon-tertiary transition-[color,translate] duration-150 group-hover:translate-x-0.5 group-hover:text-foreground-icon-primary"
          aria-hidden
        />
      </div>
      {!last && (
        <span
          aria-hidden
          className="absolute top-1/2 -end-[13px] z-10 hidden size-[22px] -translate-y-1/2 items-center justify-center rounded-full border border-border-button-default bg-background-full xl:flex"
        >
          <RiArrowRightLine className="size-3 text-foreground-icon-secondary" />
        </span>
      )}
    </button>
  );
}
