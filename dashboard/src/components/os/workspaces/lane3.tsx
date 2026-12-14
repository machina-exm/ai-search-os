"use client";

import { useState } from "react";
import type { ComponentType } from "react";
import {
  RiArrowRightLine,
  RiBrain2Line,
  RiFileCopyLine,
  RiFileList3Line,
  RiGitPullRequestLine,
  RiLoopLeftLine,
  RiMegaphoneLine,
  RiRobot2Line,
  RiRocket2Line,
  RiTimerLine,
} from "@remixicon/react";
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { AgentThinking } from "@/components/application/agent-thinking/agent-thinking";
import { Chip } from "@/components/base/badges/chip";
import type { ChipColor } from "@/components/base/badges/chip";
import { Counter } from "@/components/base/badges/counter";
import { Button } from "@/components/base/buttons/button";
import { Meter } from "@/components/base/meter/meter";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { ProgressTrack } from "@/components/base/progress/progress";
import { SwitchCard } from "@/components/base/switch/switch-card";
import { toast } from "@/components/base/toast/toast";
import { useOs } from "@/components/os/os-data";
import { useOsNav } from "@/components/os/os-nav";
import type { WorkspaceKey } from "@/components/os/os-nav";
import { useShell } from "@/components/os/shell/shell-context";
import { AXIS_TICK, BAR_CURSOR, ChartTooltipCard, niceAxis } from "@/components/os/ui/chart-kit";
import { MiniStat } from "@/components/os/ui/kpi-card";
import { Explainer, PageHeader } from "@/components/os/ui/page";
import { AGENT_ROLES, agentColor, reportStatus, tierColor } from "@/components/os/ui/status";
import { GrowthEngines } from "@/components/os/workspaces/lane3-growth";
import { EmptyState, LegendDot, Panel, PanelHeader, SectionHeading, Tile } from "@/components/os/ui/surface";
import { formatCompact, formatMoney, formatMoneyCompact } from "@/lib/format";
import type { Client, CompoundingEvent, MonthlyReport } from "@/lib/os-types";
import { cx } from "@/utils/cx";

type IconComponent = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

const WEEKS_PER_MONTH = 4.33;

export function Lane3Workspace() {
  const { state } = useOs();
  const shell = useShell();
  const { agency, clients, scale } = state;
  const used = agency.capacityMaxClients ? (agency.activeClients / agency.capacityMaxClients) * 100 : 0;
  const openSlots = Math.max(0, agency.capacityMaxClients - agency.activeClients);
  const averageRetainer = agency.activeClients ? agency.mrr / agency.activeClients : 0;
  const perHour = agency.operatorHoursPerWeek ? agency.mrr / (agency.operatorHoursPerWeek * WEEKS_PER_MONTH) : 0;

  return (
    <>
      <PageHeader
        eyebrow="Lane 3"
        title="Scale"
        description="How one operator runs 20+ clients: the routine work repeats on a schedule, several AI workers run at once, and you approve what they finish."
        actions={
          <>
            {shell.sweeping && <AgentThinking variant="infinity" label="Agents working in parallel" tone="accent" />}
            <Button leadingIcon={RiRobot2Line} disabled={shell.sweeping} onClick={() => void shell.runSweep()}>
              {shell.sweeping ? "Sweep running" : "Run parallel autopilot sweep"}
            </Button>
          </>
        }
      />

      <Explainer icon={RiRocket2Line}>
        Once a client is set up, their weekly and monthly work no longer needs you to start it. Autopilot checks every client on a schedule,
        opens pull requests for anything it finds, and writes the monthly report. Your job shrinks to a short daily review.
      </Explainer>

      {/* Capacity and efficiency */}
      <div className="grid w-full grid-cols-1 gap-4 xl:grid-cols-12">
        <Panel className="gap-3 xl:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <MiniStat
              label="Operator capacity"
              value={agency.activeClients}
              format={(value) => `${Math.round(value)} / ${agency.capacityMaxClients} active clients`}
              chip={`${Math.round(used)}% capacity used`}
              chipColor="blue"
            />
          </div>
          <Meter aria-label="Client capacity used" value={agency.activeClients} maxValue={Math.max(1, agency.capacityMaxClients)} variant="dashes" size="lg" showValueLabel={false} />
          <Tile className="mt-auto flex items-center justify-between gap-3 py-2.5">
            <p className="text-body-2-regular text-text-secondary">
              <span className="text-body-2-medium text-text-primary tabular-nums">{`${openSlots} open slots.`}</span>
              {` Filling them at the current average retainer adds about `}
              <span className="text-body-2-medium text-text-primary tabular-nums">{`${formatMoneyCompact(openSlots * averageRetainer)}/mo`}</span>
              {` with no new hires.`}
            </p>
          </Tile>
        </Panel>

        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-3 xl:col-span-7">
          <Panel className="justify-between">
            <span className="flex w-fit items-center rounded-md bg-stat-card-icon-background p-1.5">
              <RiTimerLine className="size-5 text-foreground-icon-primary" aria-hidden />
            </span>
            <MiniStat
              label="Operator time"
              value={agency.operatorHoursPerWeek}
              scale={10}
              format={(value) => `${value.toFixed(1)} hrs/week`}
              hint="Reviewing pull requests, approving emails and reading the morning briefing."
            />
          </Panel>
          <Panel className="justify-between">
            <span className="flex w-fit items-center rounded-md bg-stat-card-icon-background p-1.5">
              <RiFileList3Line className="size-5 text-foreground-icon-primary" aria-hidden />
            </span>
            <MiniStat
              label="Average margin"
              value={agency.avgMarginPct}
              scale={10}
              format={(value) => `${value.toFixed(1)}%`}
              hint="What is left of each retainer after tool and API costs."
            />
          </Panel>
          <Panel className="justify-between">
            <span className="flex w-fit items-center rounded-md bg-stat-card-icon-background p-1.5">
              <RiRocket2Line className="size-5 text-foreground-icon-primary" aria-hidden />
            </span>
            <MiniStat
              label="Revenue per hour worked"
              value={perHour}
              format={(value) => formatMoney(value)}
              hint="Monthly revenue divided by the hours you put in."
            />
          </Panel>
        </div>
      </div>

      {/* Autopilot grid */}
      <div className="flex w-full flex-col gap-4">
        <SectionHeading
          title="Multi-client autopilot"
          description="One switch per client. When it is on, that client is checked every morning and any fix is opened as a pull request for you."
          actions={
            <Chip variant="subtle" color="soft" className="tabular-nums">
              {`${clients.filter((client) => client.autopilotEnabled).length} of ${clients.length} on autopilot`}
            </Chip>
          }
        />
        {clients.length === 0 ? (
          <Panel>
            <EmptyState icon={RiRobot2Line} title="No clients on autopilot yet" description="Each client you sign appears here with its own switch." />
          </Panel>
        ) : (
          <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {clients.map((client) => (
              <AutopilotCard key={client.slug} client={client} />
            ))}
          </div>
        )}
      </div>

      <GrowthEngines />

      <div className="grid w-full grid-cols-1 items-start gap-4 xl:grid-cols-12">
        <RevenueByClientCard clients={clients} className="xl:col-span-7" />
        <AgentRolesCard className="xl:col-span-5" />
      </div>

      <div className="grid w-full grid-cols-1 items-start gap-4 xl:grid-cols-12">
        <ActivityLog className="xl:col-span-7" />
        <ReportsCard reports={scale.monthlyReports} className="xl:col-span-5" />
      </div>

      <CompoundingLoop events={scale.compoundingLoop} />
    </>
  );
}

/* --------------------------------------------------------------- autopilot */

function AutopilotCard({ client }: { client: Client }) {
  const { run, isPending } = useOs();
  const busy = isPending(`autopilot:${client.slug}`);

  return (
    <SwitchCard
      icon={RiRobot2Line}
      title={
        <span className="flex items-center gap-2">
          {client.name}
          <Chip variant="caption" color={tierColor(client.tier)} className="py-0.5">
            {client.tier}
          </Chip>
        </span>
      }
      description={
        <span className="block whitespace-normal">
          {`Health ${client.healthScore} · ${client.openPrs} open ${client.openPrs === 1 ? "PR" : "PRs"}`}
          <span className="block text-body-2-regular text-text-tertiary">{`Last run ${client.lastAutopilotRun}`}</span>
        </span>
      }
      isSelected={client.autopilotEnabled}
      isDisabled={busy}
      onChange={(enabled) => void run({ action: "toggle_autopilot", payload: { clientSlug: client.slug, enabled } }, `autopilot:${client.slug}`)}
    />
  );
}

/* ------------------------------------------------------------ revenue chart */

const TIER_FILL: Record<string, string> = {
  Growth: "var(--color-chart-4-active)",
  Scale: "var(--color-chart-6-active)",
  "Category Leader": "var(--color-chart-5-active)",
};

const TIER_DOT: Record<string, string> = {
  Growth: "bg-chart-4-active",
  Scale: "bg-chart-6-active",
  "Category Leader": "bg-chart-5-active",
};

function RevenueByClientCard({ clients, className }: { clients: Client[]; className?: string }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const data = [...clients].sort((a, b) => b.mrr - a.mrr).map((client) => ({ name: client.name, mrr: client.mrr, tier: client.tier, merged: client.mergedPrs30d }));
  const total = data.reduce((sum, row) => sum + row.mrr, 0);
  const axis = niceAxis(Math.max(1, ...data.map((row) => row.mrr)), 3);
  const tiers = [...new Set(data.map((row) => row.tier))];

  if (data.length === 0) {
    return (
      <Panel className={cx("min-h-[320px]", className)}>
        <EmptyState title="No retainers yet" description="Each client's monthly retainer will chart here, coloured by tier." className="flex-1" />
      </Panel>
    );
  }

  return (
    <section className={cx("flex h-[348px] min-w-0 flex-col gap-4 rounded-2xl bg-background-secondary-default px-4 pt-4 pb-3", className)}>
      <div className="flex w-full items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-body-medium text-text-secondary">Monthly retainer by client</p>
          <div className="flex items-center gap-2">
            <p className="text-title-1-medium whitespace-nowrap text-text-primary tabular-nums">{formatMoney(total)}</p>
            <Chip variant="bold" color="lime" className="tabular-nums">
              {`${data.length} retainers`}
            </Chip>
          </div>
          <p className="text-body-2-medium text-text-tertiary">One operator, no account managers. Colour shows the retainer tier.</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5 pt-0.5">
          {tiers.map((tier) => (
            <LegendDot key={tier} className={TIER_DOT[tier] ?? "bg-chart-cursor"}>
              {tier}
            </LegendDot>
          ))}
        </div>
      </div>
      <div className="min-h-0 w-full flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 4, right: 4, bottom: 0, left: 0 }}
            barCategoryGap="30%"
            onMouseMove={(state) => {
              const next = Number(state?.activeTooltipIndex);
              if (state?.isTooltipActive && Number.isFinite(next)) setActiveIndex(next);
            }}
            onMouseLeave={() => setActiveIndex(null)}
          >
            <YAxis width={44} domain={[0, axis.max]} ticks={axis.ticks} tickFormatter={(value) => `$${formatCompact(value)}`} tickLine={false} axisLine={false} tick={AXIS_TICK} />
            <XAxis dataKey="name" tickLine={false} axisLine={false} tickMargin={10} interval={0} tick={AXIS_TICK} />
            <Tooltip
              cursor={BAR_CURSOR}
              wrapperStyle={{ outline: "none", zIndex: 20 }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const row = payload[0]?.payload as (typeof data)[number];
                return (
                  <ChartTooltipCard
                    title={row.name}
                    rows={[
                      { label: row.tier, value: `${formatMoney(row.mrr)}/mo`, dotClassName: TIER_DOT[row.tier] ?? "bg-chart-cursor" },
                      { label: "PRs merged, 30 days", value: row.merged },
                    ]}
                  />
                );
              }}
            />
            <Bar dataKey="mrr" radius={[4, 4, 0, 0]} isAnimationActive animationDuration={450}>
              {data.map((row, index) => (
                <Cell key={row.name} fill={TIER_FILL[row.tier] ?? "var(--color-chart-cursor)"} fillOpacity={activeIndex === null || activeIndex === index ? 1 : 0.45} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- agent roles */

function AgentRolesCard({ className }: { className?: string }) {
  const { state } = useOs();
  const runs = state.scale.parallelAgents;
  const rows = Object.keys(AGENT_ROLES).map((agent) => {
    const mine = runs.filter((run) => run.agent === agent);
    return { agent, role: AGENT_ROLES[agent], runs: mine.length, prs: mine.reduce((sum, run) => sum + (run.prsOpened || 0), 0) };
  });
  const busiest = Math.max(1, ...rows.map((row) => row.runs));

  return (
    <Panel className={cx("gap-3", className)}>
      <PanelHeader
        icon={RiRobot2Line}
        title="Four specialist agents, working at once"
        description="Each one has a single job. Running them side by side is what lets one person cover many clients."
      />
      <div className="flex flex-col gap-2">
        {rows.map((row) => (
          <Tile key={row.agent} className="flex flex-col gap-2 p-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <Chip variant="caption" color={agentColor(row.agent)} className="font-mono">
                  {row.agent}
                </Chip>
                <p className="truncate text-body-2-medium text-text-primary">{row.role}</p>
              </div>
              <p className="shrink-0 text-body-2-regular text-text-tertiary tabular-nums">{`${row.runs} ${row.runs === 1 ? "run" : "runs"} · ${row.prs} ${row.prs === 1 ? "PR" : "PRs"}`}</p>
            </div>
            <ProgressTrack percentage={(row.runs / busiest) * 100} size="sm" className="text-chart-9-active" />
          </Tile>
        ))}
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------ activity log */

function ActivityLog({ className }: { className?: string }) {
  const { state } = useOs();
  const shell = useShell();
  const runs = state.scale.parallelAgents;

  return (
    <Panel className={cx("gap-3", className)}>
      <PanelHeader
        icon={RiLoopLeftLine}
        title="Parallel subagent activity"
        description="Every run today, newest first: which agent, for which client, how long it took and what it produced."
        actions={
          <Chip variant="caption" color="soft" className="bg-background-inner-default tabular-nums shadow-card">
            {`${runs.length} runs`}
          </Chip>
        }
      />
      {shell.sweeping && (
        <Tile className="flex items-center justify-between gap-3 py-2.5">
          <AgentThinking variant="wave" label="Sweeping every active client" tone="accent" />
          <p className="text-body-2-regular text-text-tertiary">The new run will appear here</p>
        </Tile>
      )}
      {runs.length === 0 && !shell.sweeping && (
        <Tile>
          <EmptyState title="No runs yet" description="Run a parallel sweep and it is logged here the moment it finishes." className="min-h-28 py-4" />
        </Tile>
      )}
      <div className="flex flex-col gap-2">
        {runs.map((run) => (
          <Tile
            key={run.id}
            className="flex items-start gap-3 p-2.5 transition-[opacity,translate,filter] duration-300 ease-out starting:opacity-0 motion-safe:starting:-translate-y-1 motion-safe:starting:blur-[2px]"
          >
            <Chip variant="caption" color={agentColor(run.agent)} className="mt-px w-[58px] shrink-0 font-mono">
              {run.agent}
            </Chip>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <p className="text-body-2-medium text-text-primary">{run.client}</p>
              <p className="text-body-2-regular text-text-secondary">{run.task}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <p className="text-caption-1-medium whitespace-nowrap text-text-tertiary tabular-nums">{run.timestamp}</p>
              <div className="flex items-center gap-2">
                <span className="text-caption-1-medium whitespace-nowrap text-text-secondary tabular-nums">{run.duration}</span>
                {run.prsOpened > 0 && (
                  <span className="flex items-center gap-1 text-caption-1-medium whitespace-nowrap text-text-secondary">
                    <RiGitPullRequestLine className="size-3.5" aria-hidden />
                    <Counter color="primary" className="tabular-nums">
                      {run.prsOpened}
                    </Counter>
                  </span>
                )}
              </div>
            </div>
          </Tile>
        ))}
      </div>
    </Panel>
  );
}

/* ----------------------------------------------------------------- reports */

function reportText(report: MonthlyReport) {
  return [
    `${report.client}: ${report.period} results`,
    "",
    `Google clicks: ${report.googleClicksChange}`,
    `AI citations: ${report.aiCitationsChange}`,
    `Pull requests merged: ${report.mergedPrs}`,
    "",
    `Top win: ${report.topWin}`,
  ].join("\n");
}

function ReportsCard({ reports, className }: { reports: MonthlyReport[]; className?: string }) {
  const [active, setActive] = useState<MonthlyReport | null>(null);
  // Keep the last report rendered while the modal closes.
  const [shown, setShown] = useState<MonthlyReport | null>(null);
  if (active && active !== shown) setShown(active);

  const copy = async (report: MonthlyReport) => {
    try {
      await navigator.clipboard.writeText(reportText(report));
      toast.success("Report copied", { description: `${report.client} · ${report.period}` });
    } catch {
      toast.error("Could not copy the report");
    }
  };

  return (
    <Panel className={cx("gap-3", className)}>
      <PanelHeader
        icon={RiFileList3Line}
        title="Zero-churn monthly ROI reports"
        description="One page per client, written for a busy executive: what went up, what shipped, and the biggest win. Clients who see results stay."
      />
      {reports.length === 0 && (
        <Tile>
          <EmptyState title="No reports yet" description="The first report is drafted at the end of a client's first month." className="min-h-28 py-4" />
        </Tile>
      )}
      <div className="flex flex-col gap-2">
        {reports.map((report) => {
          const status = reportStatus(report.status);
          return (
            <Tile key={`${report.client}-${report.period}`} className="flex flex-col gap-2.5 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 flex-col">
                  <p className="truncate text-body-medium text-text-primary">{report.client}</p>
                  <p className="text-body-2-regular text-text-tertiary">{report.period}</p>
                </div>
                <Chip variant="caption" color={status.color} className="shrink-0">
                  {status.label}
                </Chip>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Chip variant="caption" color="lime" className="tabular-nums">{`Clicks ${report.googleClicksChange}`}</Chip>
                  <Chip variant="caption" color="purple" className="tabular-nums">{`AI ${report.aiCitationsChange}`}</Chip>
                  <Chip variant="caption" color="soft" className="bg-background-secondary-default tabular-nums">{`${report.mergedPrs} PRs`}</Chip>
                </div>
                <Button variant="secondary" size="small" onClick={() => setActive(report)} className="shrink-0">
                  Preview report
                </Button>
              </div>
            </Tile>
          );
        })}
      </div>

      <Modal isOpen={active !== null} onOpenChange={(open) => !open && setActive(null)} size="lg">
        {shown && (
          <>
            <ModalHeader
              icon={RiFileList3Line}
              title={`${shown.client}: ${shown.period} results`}
              description="The executive summary your client receives. Three numbers and one win, no jargon."
            />
            <ModalBody>
              <div className="flex flex-col gap-3 pb-1">
                <div className="grid grid-cols-3 gap-2">
                  <ReportStat label="Google clicks" value={shown.googleClicksChange} note="vs the month before" color="lime" />
                  <ReportStat label="AI citations" value={shown.aiCitationsChange} note="across 5 AI engines" color="purple" />
                  <ReportStat label="Merged PRs" value={String(shown.mergedPrs)} note="changes shipped live" color="blue" />
                </div>
                <div className="flex flex-col gap-1 rounded-2xl bg-background-secondary-default p-3.5">
                  <p className="text-caption-1-semibold text-text-tertiary">Top win this month</p>
                  <p className="text-headline-medium text-text-primary">{shown.topWin}</p>
                </div>
                <p className="text-body-regular text-text-secondary">
                  {shown.status === "sent"
                    ? "This report has already been sent to the client."
                    : "Ready for your sign-off. Claude Code stages it as a Gmail draft through the Gmail connection, and it only sends once you approve it."}
                </p>
              </div>
            </ModalBody>
            <ModalFooter>
              <Button variant="secondary" onClick={() => setActive(null)}>
                Close
              </Button>
              <Button leadingIcon={RiFileCopyLine} onClick={() => void copy(shown)}>
                Copy report text
              </Button>
            </ModalFooter>
          </>
        )}
      </Modal>
    </Panel>
  );
}

function ReportStat({ label, value, note, color }: { label: string; value: string; note: string; color: ChipColor }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-2xl bg-background-secondary-default p-3.5">
      <p className="truncate text-body-2-medium text-text-secondary">{label}</p>
      <Chip variant="bold" color={color} className="w-fit px-2 py-1 text-title-2-medium tabular-nums">
        {value}
      </Chip>
      <p className="truncate text-body-2-regular text-text-tertiary">{note}</p>
    </div>
  );
}

/* -------------------------------------------------------- compounding loop */

function CompoundingLoop({ events }: { events: CompoundingEvent[] }) {
  const sop = events.filter((event) => event.type === "sop_upgrade");
  const proof = events.filter((event) => event.type === "proof_to_lane1");

  return (
    <div className="flex w-full flex-col gap-4">
      <SectionHeading
        title="The double compounding loop"
        description="Two feedback loops make every month easier than the last. Your corrections improve delivery for all clients, and client wins bring in the next one."
      />
      <div className="grid w-full grid-cols-1 items-start gap-4 xl:grid-cols-2">
        <LoopColumn
          icon={RiBrain2Line}
          title="SOP upgrades flow back to The Brain"
          description="When you edit a pull request, the lesson is written into the Brain. Every client gets the better version from then on."
          target="brain"
          targetLabel="Open The Brain"
          events={sop}
          chipColor="purple"
        />
        <LoopColumn
          icon={RiMegaphoneLine}
          title="Client wins flow back to Lane 1"
          description="Each ranking or citation jump becomes an anonymized post. Buyers who read it arrive already convinced."
          target="lane1"
          targetLabel="Open Lane 1"
          events={proof}
          chipColor="lime"
        />
      </div>
    </div>
  );
}

function LoopColumn({
  icon,
  title,
  description,
  target,
  targetLabel,
  events,
  chipColor,
}: {
  icon: IconComponent;
  title: string;
  description: string;
  target: WorkspaceKey;
  targetLabel: string;
  events: CompoundingEvent[];
  chipColor: ChipColor;
}) {
  const nav = useOsNav();
  return (
    <Panel className="gap-3">
      <PanelHeader
        icon={icon}
        title={title}
        description={description}
        actions={
          <Button variant="secondary" size="small" trailingIcon={RiArrowRightLine} onClick={() => nav.go(target)}>
            {targetLabel}
          </Button>
        }
      />
      {events.length === 0 && (
        <Tile>
          <EmptyState title="Nothing logged yet" description="The first loop closes after your first reviewed pull request or client win." className="min-h-28 py-4" />
        </Tile>
      )}
      {events.map((event) => (
        <Tile key={event.id} className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-caption-1-semibold text-text-tertiary tabular-nums">{event.date}</p>
            <Chip variant="caption" color={chipColor}>
              {event.impact}
            </Chip>
          </div>
          <div className="flex flex-col gap-0.5">
            <p className="text-caption-1-semibold text-text-tertiary">What happened</p>
            <p className="text-body-2-regular text-text-primary">{event.trigger}</p>
          </div>
          <div className="flex items-start gap-2 rounded-lg bg-background-secondary-default px-2.5 py-2">
            <RiArrowRightLine className="mt-0.5 size-4 shrink-0 text-foreground-icon-secondary" aria-hidden />
            <div className="flex flex-col gap-0.5">
              <p className="text-caption-1-semibold text-text-tertiary">What changed for good</p>
              <p className="text-body-2-regular text-text-primary">{event.permanentChange}</p>
            </div>
          </div>
        </Tile>
      ))}
    </Panel>
  );
}
