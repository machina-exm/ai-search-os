"use client";

import { useMemo, useState } from "react";
import {
  RiArrowRightLine,
  RiCalendarCheckLine,
  RiCheckLine,
  RiCloseCircleFill,
  RiDoubleQuotesL,
  RiMailCheckLine,
  RiMailSendLine,
  RiMegaphoneLine,
  RiMoneyDollarCircleLine,
  RiQuestionAnswerLine,
  RiSkipForwardLine,
  RiUserSearchLine,
} from "@remixicon/react";

import { StatCards } from "@/components/application/dashboard/stat-cards";
import type { Stat } from "@/components/application/dashboard/stat-cards";
import { Avatar } from "@/components/base/avatar/avatar";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { Divider } from "@/components/base/divider/divider";
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader } from "@/components/base/drawer/drawer";
import { Meter } from "@/components/base/meter/meter";
import { ProgressTrack } from "@/components/base/progress/progress";
import { SearchField } from "@/components/base/search-field/search-field";
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@/components/base/table/table";
import { useOs } from "@/components/os/os-data";
import { useOsNav } from "@/components/os/os-nav";
import { Explainer, PageHeader, Step } from "@/components/os/ui/page";
import { ScoreRing } from "@/components/os/ui/score-ring";
import { Segmented } from "@/components/os/ui/segmented";
import { outreachStatus, postStatus } from "@/components/os/ui/status";
import { EmptyState, Fact, Panel, PanelHeader, Sheet, Tile } from "@/components/os/ui/surface";
import { BlindSpotCard, FunnelCard } from "@/components/os/workspaces/lane1-charts";
import { avatarColorOf, formatCompact, formatMoney, formatMoneyCompact, initialsOf } from "@/lib/format";
import type { InboundPost, Prospect } from "@/lib/os-types";
import { cx } from "@/utils/cx";

type Filter = "all" | "awaiting" | "calls" | "sent";

const FILTERS: { id: Filter; label: string; match: (status: string) => boolean }[] = [
  { id: "all", label: "All", match: () => true },
  { id: "awaiting", label: "Awaiting approval", match: (status) => status === "awaiting_approval" },
  { id: "calls", label: "Calls booked", match: (status) => status === "call_booked" },
  { id: "sent", label: "Sent", match: (status) => status === "sent" || status === "sent_replied" },
];

export function Lane1Workspace() {
  const { state } = useOs();
  const nav = useOsNav();
  const { summary, funnel, prospects, inboundPosts } = state.pipeline;
  const nextUp = prospects.find((prospect) => prospect.outreachStatus === "awaiting_approval");

  const stats: Stat[] = [
    {
      icon: RiQuestionAnswerLine,
      label: "Reply rate",
      value: `${summary.replyRatePct}%`,
      delta: `${summary.emailsSent30d} sent`,
      deltaColor: "lime",
    },
    {
      icon: RiCalendarCheckLine,
      label: "Calls booked",
      value: String(summary.callsBooked30d),
      delta: "30 days",
      deltaColor: "neutral",
    },
    {
      icon: RiMoneyDollarCircleLine,
      label: "Pipeline value",
      value: `${formatMoneyCompact(summary.pipelineValueMonthly)}/mo`,
      delta: `${prospects.length} open`,
      deltaColor: "neutral",
    },
    {
      icon: RiMailSendLine,
      label: "Emails awaiting approval",
      value: String(summary.emailsAwaitingApproval),
      delta: summary.emailsAwaitingApproval > 0 ? "Needs you" : "All clear",
      deltaColor: summary.emailsAwaitingApproval > 0 ? "rose" : "lime",
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Lane 1"
        title="Get Clients"
        description="The acquisition engine. It finds companies that are invisible in AI answers, proves it with their own site, and starts the conversation."
        actions={
          <Button leadingIcon={RiMailCheckLine} disabled={!nextUp} onClick={() => nextUp && nav.setProspect(nextUp.id)}>
            {nextUp ? `Review next email (${summary.emailsAwaitingApproval})` : "No emails waiting"}
          </Button>
        }
      />

      <Explainer icon={RiUserSearchLine}>
        Instead of blasting generic cold emails, Claude Code qualifies ideal prospects, runs a live Google + AI visibility teardown on their site,
        and stages a 4-sentence email for your 1-click approval.
      </Explainer>

      <div className="grid w-full grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-4 xl:col-span-5">
          <StatCards variant="plain" columns={2} stats={stats} />
          <Panel className="flex-1 gap-3">
            <PanelHeader title="How a prospect becomes a client" description="Four steps. You only do the last one." />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Step index={1} title="Qualify">
                Scores each company against your ideal buyer in the Brain.
              </Step>
              <Step index={2} title="Tear down">
                Checks their site on Google and across 5 AI engines, live.
              </Step>
              <Step index={3} title="Draft">
                Writes a 4-sentence email built on what the teardown found.
              </Step>
              <Step index={4} title="You approve">
                One click stages it in Gmail. Nothing sends without you.
              </Step>
            </div>
          </Panel>
        </div>
        <FunnelCard funnel={funnel} className="xl:col-span-7" />
      </div>

      <ProspectTable prospects={prospects} />

      <div className="grid w-full grid-cols-1 gap-4 xl:grid-cols-12">
        <BlindSpotCard prospects={prospects} className="xl:col-span-7" />
        <InboundEngine posts={inboundPosts} published={summary.inboundPostsPublished} className="xl:col-span-5" />
      </div>

      <TeardownDrawer prospects={prospects} />
    </>
  );
}

/* ------------------------------------------------------------------ table */

function VisibilityBars({ google, ai }: { google: number; ai: number }) {
  return (
    <div className="flex w-[148px] flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <span className="w-12 shrink-0 text-caption-1-medium text-text-tertiary">Google</span>
        <ProgressTrack percentage={google} size="sm" className="text-chart-6-active" />
        <span className="w-6 shrink-0 text-end text-caption-1-semibold text-text-primary tabular-nums">{google}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-12 shrink-0 text-caption-1-medium text-text-tertiary">AI</span>
        <ProgressTrack percentage={ai} size="sm" className="text-chart-3-active" />
        <span className="w-6 shrink-0 text-end text-caption-1-semibold text-text-primary tabular-nums">{ai}</span>
      </div>
    </div>
  );
}

function ProspectTable({ prospects }: { prospects: Prospect[] }) {
  const nav = useOsNav();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const rows = useMemo(() => {
    const match = FILTERS.find((candidate) => candidate.id === filter)?.match ?? (() => true);
    const needle = query.trim().toLowerCase();
    return prospects.filter(
      (prospect) =>
        match(prospect.outreachStatus) &&
        (!needle ||
          [prospect.company, prospect.domain, prospect.category, prospect.contactName].some((field) => field.toLowerCase().includes(needle))),
    );
  }, [prospects, query, filter]);

  const options = FILTERS.map((candidate) => ({
    id: candidate.id,
    label:
      candidate.id === "all" ? (
        candidate.label
      ) : (
        <span className="flex items-center gap-1.5">
          {candidate.label}
          <span className="text-text-tertiary tabular-nums">{prospects.filter((prospect) => candidate.match(prospect.outreachStatus)).length}</span>
        </span>
      ),
  }));

  return (
    <Sheet>
      <div className="flex w-full flex-col gap-3 px-4 pt-4 pb-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="text-body-medium text-text-primary">Prospects and teardowns</h3>
          <p className="text-body-2-regular text-text-secondary">
            Each row is a company that fits your ideal buyer. The two bars show how visible they are on Google against AI answers.
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center">
          <SearchField aria-label="Search prospects" placeholder="Search company or contact" value={query} onChange={setQuery} size="small" className="w-full sm:w-[240px]" />
          <Segmented aria-label="Filter by outreach status" value={filter} onChange={setFilter} options={options} />
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={RiUserSearchLine}
          title={prospects.length === 0 ? "No prospects yet" : "No prospects match"}
          description={
            prospects.length === 0
              ? "Run a prospect teardown in Claude Code and it appears here with its email ready for approval."
              : "Try a different filter or clear the search."
          }
        />
      ) : (
        <Table aria-label="Prospects and teardowns" selectionMode="none" className="min-w-[1020px]" onRowAction={(key) => nav.setProspect(String(key))}>
          <TableHeader>
            <TableColumn id="company" isRowHeader>
              Company and contact
            </TableColumn>
            <TableColumn id="category">Category</TableColumn>
            <TableColumn id="icp">Ideal-buyer fit</TableColumn>
            <TableColumn id="visibility">Google vs AI visibility</TableColumn>
            <TableColumn id="deal">Est. retainer and status</TableColumn>
            <TableColumn id="action">
              <span className="sr-only">Review</span>
            </TableColumn>
          </TableHeader>
          <TableBody>
            {rows.map((prospect) => {
              const status = outreachStatus(prospect.outreachStatus);
              const awaiting = prospect.outreachStatus === "awaiting_approval";
              return (
                <TableRow key={prospect.id} id={prospect.id} className="cursor-pointer hover:bg-background-primary-hover">
                  <TableCell>
                    <div className="flex w-[216px] min-w-0 items-center gap-2.5">
                      <Avatar size="md" color={avatarColorOf(prospect.company)} initials={initialsOf(prospect.company)} />
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate text-body-medium text-text-primary">{prospect.company}</span>
                        <span className="truncate text-body-2-regular text-text-tertiary">{`${prospect.contactName} · ${prospect.contactRole}`}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="line-clamp-2 block w-[136px] text-body-2-regular whitespace-normal text-text-secondary">{prospect.category}</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex w-[88px] items-center gap-2">
                      <Meter
                        aria-label={`Ideal-buyer fit for ${prospect.company}`}
                        value={prospect.icpScore}
                        variant="dashes"
                        size="sm"
                        tone={prospect.icpScore >= 85 ? "success" : "warning"}
                        showValueLabel={false}
                      />
                      <span className="shrink-0 text-body-medium text-text-primary tabular-nums">{prospect.icpScore}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <VisibilityBars google={prospect.googleScore} ai={prospect.aiVisibilityScore} />
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col items-start gap-1">
                      <span className="text-body-medium text-text-primary tabular-nums">{`${formatMoney(prospect.estimatedRetainer)}/mo`}</span>
                      <Chip variant="caption" color={status.color} className="py-0.5">
                        {status.label}
                      </Chip>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                      <Button
                        variant={awaiting ? "primary" : "secondary"}
                        size="small"
                        trailingIcon={RiArrowRightLine}
                        onClick={() => nav.setProspect(prospect.id)}
                      >
                        {awaiting ? "Review teardown & email" : "View teardown"}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </Sheet>
  );
}

/* ----------------------------------------------------------------- drawer */

function TeardownDrawer({ prospects }: { prospects: Prospect[] }) {
  const nav = useOsNav();
  const { run, isPending } = useOs();
  const active = prospects.find((prospect) => prospect.id === nav.prospect) ?? null;

  // Keep the last prospect on screen while the drawer slides out.
  const [shown, setShown] = useState<Prospect | null>(active);
  if (active && active !== shown) setShown(active);

  const close = () => nav.setProspect(null);

  const decide = async (action: "approve_outreach" | "reject_outreach", prospect: Prospect) => {
    const result = await run({ action, payload: { prospectId: prospect.id } }, `outreach:${prospect.id}`);
    if (result.ok) close();
  };

  return (
    <Drawer isOpen={active !== null} onOpenChange={(open) => !open && close()} size="lg" aria-label="Prospect teardown">
      {shown && (
        <TeardownContent
          prospect={shown}
          busy={isPending(`outreach:${shown.id}`)}
          onApprove={() => void decide("approve_outreach", shown)}
          onSkip={() => void decide("reject_outreach", shown)}
          onClose={close}
        />
      )}
    </Drawer>
  );
}

function TeardownContent({
  prospect,
  busy,
  onApprove,
  onSkip,
  onClose,
}: {
  prospect: Prospect;
  busy: boolean;
  onApprove: () => void;
  onSkip: () => void;
  onClose: () => void;
}) {
  const status = outreachStatus(prospect.outreachStatus);
  const awaiting = prospect.outreachStatus === "awaiting_approval";
  const gap = prospect.googleScore - prospect.aiVisibilityScore;

  return (
    <>
      <DrawerHeader title={`${prospect.company} teardown`} description={`${prospect.domain} · ${prospect.category}`} />
      <DrawerBody>
        <div className="flex flex-col gap-5 pb-2">
          {/* Who and how good a fit */}
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-background-secondary-default p-3">
            <div className="flex min-w-0 items-center gap-3">
              <Avatar size="lg" color={avatarColorOf(prospect.contactName)} initials={initialsOf(prospect.contactName, 2)} className="text-body-medium" />
              <div className="flex min-w-0 flex-col">
                <p className="truncate text-body-medium text-text-primary">{prospect.contactName}</p>
                <p className="truncate text-body-2-regular text-text-secondary">{prospect.contactRole}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-5">
              <Fact label="Ideal-buyer fit" value={`${prospect.icpScore}/100`} />
              <Fact label="Est. retainer" value={`${formatMoney(prospect.estimatedRetainer)}/mo`} />
              <Chip variant="bold" color={status.color}>
                {status.label}
              </Chip>
            </div>
          </div>

          {/* The two scores */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col items-center gap-3 rounded-2xl bg-background-secondary-default p-4">
              <ScoreRing value={prospect.googleScore} size={120} thickness={9} colorClassName="text-chart-6-active" label="Google search score" />
              <div className="flex flex-col items-center gap-0.5 text-center">
                <p className="text-body-medium text-text-primary">Google score</p>
                <p className="text-body-2-regular text-text-secondary">How well they rank in normal Google search.</p>
              </div>
            </div>
            <div className="flex flex-col items-center gap-3 rounded-2xl bg-background-secondary-default p-4">
              <ScoreRing value={prospect.aiVisibilityScore} size={120} thickness={9} colorClassName="text-chart-3-active" label="AI visibility score" />
              <div className="flex flex-col items-center gap-0.5 text-center">
                <p className="text-body-medium text-text-primary">AI visibility score</p>
                <p className="text-body-2-regular text-text-secondary">How often AI engines name them in answers.</p>
              </div>
            </div>
          </div>
          <p className="-mt-2 rounded-2lg bg-status-rose-background/50 px-3 py-2 text-body-2-medium text-text-primary">
            {gap > 0
              ? `${gap} points of visibility disappear when buyers ask an AI engine instead of Google. That gap is the pitch.`
              : "This company is as visible in AI answers as it is on Google."}
          </p>

          {/* Blockers */}
          <div className="flex flex-col gap-2">
            <p className="text-body-medium text-text-primary">Fatal blockers found</p>
            <ul className="flex flex-col gap-1.5">
              {prospect.fatalBlockers.map((blocker) => (
                <li key={blocker} className="flex items-start gap-2 text-body-regular text-text-secondary">
                  <RiCloseCircleFill className="mt-0.5 size-4 shrink-0 text-notification-error-foreground" aria-hidden />
                  {blocker}
                </li>
              ))}
            </ul>
          </div>

          {/* Missed prompts */}
          <div className="flex flex-col gap-2">
            <p className="text-body-medium text-text-primary">Buyer prompts where competitors get cited instead</p>
            <ul className="flex flex-col gap-1.5">
              {prospect.topMissedPrompts.map((prompt) => (
                <li key={prompt} className="flex items-start gap-2 rounded-2lg bg-background-secondary-default px-2.5 py-2 text-body-regular text-text-primary">
                  <RiDoubleQuotesL className="mt-0.5 size-4 shrink-0 text-foreground-icon-tertiary" aria-hidden />
                  {prompt}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-body-2-regular text-text-secondary">Named instead:</span>
              {prospect.competitorCitingInstead.map((competitor) => (
                <Chip key={competitor} variant="caption" color="rose">
                  {competitor}
                </Chip>
              ))}
            </div>
          </div>

          <Divider>Staged 4-sentence outreach email</Divider>

          {/* Email */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default">
            <div className="flex flex-col gap-1.5 border-b border-separator-border px-3.5 py-3">
              <div className="flex items-baseline gap-2">
                <span className="w-14 shrink-0 text-caption-1-medium text-text-tertiary">To</span>
                <span dir="ltr" className="truncate text-body-2-medium text-text-primary">{`${prospect.contactName} <${prospect.contactEmail}>`}</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="w-14 shrink-0 text-caption-1-medium text-text-tertiary">Subject</span>
                <span className="text-body-2-medium text-text-primary">{prospect.emailSubject}</span>
              </div>
            </div>
            <p className="px-3.5 py-3 text-body-regular whitespace-pre-line text-text-primary">{prospect.emailBody}</p>
          </div>
        </div>
      </DrawerBody>
      <DrawerFooter>
        {awaiting ? (
          <>
            <Button variant="secondary" leadingIcon={RiSkipForwardLine} disabled={busy} onClick={onSkip}>
              Skip prospect
            </Button>
            <Button leadingIcon={RiCheckLine} disabled={busy} onClick={onApprove}>
              {busy ? "Saving" : "Approve & stage email"}
            </Button>
          </>
        ) : (
          <>
            <p className="me-auto text-body-2-regular text-text-secondary">{`Already handled: ${status.label.toLowerCase()}.`}</p>
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
          </>
        )}
      </DrawerFooter>
    </>
  );
}

/* --------------------------------------------------------- inbound engine */

function InboundEngine({ posts, published, className }: { posts: InboundPost[]; published: number; className?: string }) {
  const impressions = posts.reduce((sum, post) => sum + post.impressions, 0);
  const leads = posts.reduce((sum, post) => sum + post.inboundLeads, 0);

  return (
    <Panel className={cx("gap-3", className)}>
      <PanelHeader
        icon={RiMegaphoneLine}
        title="Inbound proof engine"
        description="Every client win is stripped of names and turned into a teardown post for X and LinkedIn. Buyers who read it reach out first."
      />
      <div className="grid grid-cols-3 gap-2">
        <Tile className="p-2.5">
          <Fact label="Posts published" value={published} />
        </Tile>
        <Tile className="p-2.5">
          <Fact label="Impressions" value={formatCompact(impressions)} />
        </Tile>
        <Tile className="p-2.5">
          <Fact label="Inbound leads" value={leads} />
        </Tile>
      </div>
      {posts.length === 0 && (
        <Tile>
          <EmptyState title="No posts yet" description="The first client win will be drafted into a post here." className="min-h-28 py-4" />
        </Tile>
      )}
      {posts.map((post) => {
        const status = postStatus(post.status);
        return (
          <Tile key={post.id} className="flex flex-col gap-2 p-3">
            <div className="flex items-center justify-between gap-2">
              <Chip variant="caption" color="soft" className="bg-background-secondary-default">
                {post.channel}
              </Chip>
              <Chip variant="caption" color={status.color}>
                {status.label}
              </Chip>
            </div>
            <p className="text-body-medium text-text-primary">{post.title}</p>
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <p className="text-body-2-regular text-text-tertiary">{post.sourceClientWin}</p>
              <p className="text-body-2-medium text-text-secondary tabular-nums">
                {post.status === "published"
                  ? `${formatCompact(post.impressions)} impressions · ${post.inboundLeads} leads`
                  : post.publishedAt}
              </p>
            </div>
          </Tile>
        );
      })}
    </Panel>
  );
}
