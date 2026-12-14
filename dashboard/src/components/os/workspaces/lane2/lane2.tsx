"use client";

import {
  RiExternalLinkLine,
  RiGitPullRequestLine,
  RiLineChartLine,
  RiLinksLine,
  RiQuillPenLine,
  RiRobot2Line,
  RiShieldCheckLine,
  RiSpeedUpLine,
  RiToolsLine,
  RiVerifiedBadgeLine,
} from "@remixicon/react";

import { Avatar } from "@/components/base/avatar/avatar";
import { Chip } from "@/components/base/badges/chip";
import { Counter } from "@/components/base/badges/counter";
import { StatusDot } from "@/components/base/badges/status-dot";
import { Button } from "@/components/base/buttons/button";
import { ProgressCircle } from "@/components/base/progress/progress";
import { Select, SelectItem } from "@/components/base/select/select";
import { Tab, TabList, TabPanel, Tabs } from "@/components/base/tabs/tabs";
import { useOs } from "@/components/os/os-data";
import { LANE2_TABS, useOsNav } from "@/components/os/os-nav";
import type { Lane2Tab } from "@/components/os/os-nav";
import { Explainer, PageHeader } from "@/components/os/ui/page";
import { tierColor } from "@/components/os/ui/status";
import { EmptyState, Fact, Sheet } from "@/components/os/ui/surface";
import { ArticlesModule } from "@/components/os/workspaces/lane2/articles";
import { BacklinksModule } from "@/components/os/workspaces/lane2/backlinks";
import { LinksModule } from "@/components/os/workspaces/lane2/links";
import { PerformanceModule } from "@/components/os/workspaces/lane2/performance";
import { ProofModule } from "@/components/os/workspaces/lane2/proof";
import { PullRequestsModule } from "@/components/os/workspaces/lane2/prs";
import { StrikingModule } from "@/components/os/workspaces/lane2/striking";
import { TechnicalModule } from "@/components/os/workspaces/lane2/technical";
import { LANE2_TAB_LABELS } from "@/components/os/workspaces";
import { avatarColorOf, deltaColor, formatCompact, formatDelta, formatMoney, initialsOf } from "@/lib/format";
import type { Client } from "@/lib/os-types";

const TAB_ICONS = {
  performance: RiLineChartLine,
  technical: RiShieldCheckLine,
  proof: RiVerifiedBadgeLine,
  content: RiQuillPenLine,
  backlinks: RiExternalLinkLine,
  links: RiLinksLine,
  striking: RiSpeedUpLine,
  prs: RiGitPullRequestLine,
} satisfies Record<Lane2Tab, unknown>;

export function Lane2Workspace() {
  const { state } = useOs();
  const nav = useOsNav();
  const { clients } = state;
  const client = clients.find((candidate) => candidate.slug === nav.client) ?? clients[0];

  if (!client) {
    return (
      <>
        <PageHeader eyebrow="Lane 2" title="Deliver Service" description="Where client work ships: fixes, pages and proof, all as pull requests you approve." />
        <Sheet>
          <EmptyState
            icon={RiToolsLine}
            title="No clients to deliver for yet"
            description="Close a retainer in Lane 1, or restore the 7-client demo from APIs & Setup, and this workspace fills with their delivery modules."
            action={
              <Button variant="secondary" onClick={() => nav.go("apis")}>
                Open APIs &amp; Setup
              </Button>
            }
            className="min-h-[420px]"
          />
        </Sheet>
      </>
    );
  }

  const open = (tab: Lane2Tab, slug = client.slug) => nav.go("lane2", { client: slug, tab });
  const warnings = client.techChecks.filter((check) => check.status !== "pass").length;
  const openPrs = client.pullRequests.filter((pr) => pr.status === "open").length;
  // Tabs with a decision waiting count the decisions: drafts to clean, orders and pitches to approve.
  const draftsToClean = client.articleEngine.articles.filter((article) => article.slopTellsFound > 0).length;
  const linkDecisions =
    client.backlinks.linkdrOrders.filter((order) => order.status === "awaiting_approval").length +
    client.backlinks.outreachBatch.filter((prospect) => prospect.status === "awaiting_approval").length;
  const counts: Partial<Record<Lane2Tab, number>> = {
    technical: warnings || undefined,
    proof: client.proofCards.length || undefined,
    content: draftsToClean || undefined,
    backlinks: linkDecisions || undefined,
    striking: client.strikingDistance.length || undefined,
    prs: openPrs || undefined,
  };

  return (
    <>
      <PageHeader
        eyebrow="Lane 2"
        title="Deliver Service"
        description="Everything a client pays for, in eight modules. The work ends in pull requests, link orders and pitches, and nothing goes out until you approve it."
      />

      <Explainer icon={RiToolsLine}>
        Search has two front pages now: Google, and the answers AI engines give. This lane makes a client show up on both. It fixes what blocks
        robots from reading the site, publishes pages that answer real buyer questions, and proves the lift every month.
      </Explainer>

      <Tabs selectedKey={nav.tab} onSelectionChange={(key) => open(String(key) as Lane2Tab)} className="gap-5">
        <div className="sticky top-0 z-20 -mx-1 flex flex-col gap-3 bg-background-full px-1 pt-1">
          <ClientHeader client={client} clients={clients} onSelect={(slug) => open(nav.tab, slug)} />
          <div className="overflow-x-auto [scrollbar-width:none]">
            <TabList aria-label="Delivery modules" className="min-w-max">
              {LANE2_TABS.map((tab) => (
                <Tab key={tab} id={tab} icon={TAB_ICONS[tab]} count={counts[tab]} className="px-2">
                  {LANE2_TAB_LABELS[tab]}
                </Tab>
              ))}
            </TabList>
          </div>
        </div>

        {/* Keyed by client, so charts and selections reset when the client changes. */}
        <TabPanel id="performance">
          <PerformanceModule key={client.slug} client={client} />
        </TabPanel>
        <TabPanel id="technical">
          <TechnicalModule key={client.slug} client={client} />
        </TabPanel>
        <TabPanel id="proof">
          <ProofModule key={client.slug} client={client} />
        </TabPanel>
        <TabPanel id="content">
          <ArticlesModule key={client.slug} client={client} />
        </TabPanel>
        <TabPanel id="backlinks">
          <BacklinksModule key={client.slug} client={client} />
        </TabPanel>
        <TabPanel id="links">
          <LinksModule key={client.slug} client={client} />
        </TabPanel>
        <TabPanel id="striking">
          <StrikingModule key={client.slug} client={client} />
        </TabPanel>
        <TabPanel id="prs">
          <PullRequestsModule key={client.slug} client={client} />
        </TabPanel>
      </Tabs>
    </>
  );
}

/* ----------------------------------------------------------- client header */

function ClientHeader({ client, clients, onSelect }: { client: Client; clients: Client[]; onSelect: (slug: string) => void }) {
  return (
    <section className="flex w-full flex-col gap-4 rounded-2xl bg-background-secondary-default p-3 xl:flex-row xl:items-center xl:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        <Avatar size="lg" color={avatarColorOf(client.name)} initials={initialsOf(client.name)} />
        <div className="flex min-w-0 flex-col gap-1">
          <Select
            aria-label="Client"
            selectedKey={client.slug}
            onSelectionChange={(key) => key != null && onSelect(String(key))}
            triggerClassName="w-[232px]"
            renderValue={<span className="truncate text-body-medium text-text-primary">{client.name}</span>}
          >
            {clients.map((candidate) => (
              <SelectItem key={candidate.slug} id={candidate.slug} textValue={candidate.name}>
                <Avatar size="xs" color={avatarColorOf(candidate.name)} initials={initialsOf(candidate.name)} />
                <span className="truncate">{candidate.name}</span>
                <span className="ms-auto ps-3 text-body-2-regular text-text-tertiary">{candidate.domain}</span>
              </SelectItem>
            ))}
          </Select>
          <p className="truncate ps-0.5 text-body-2-regular text-text-secondary">
            <span dir="ltr">{client.domain}</span>
            {` · ${client.category}`}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 xl:flex xl:items-center xl:gap-7">
        <Fact
          label="Retainer"
          value={
            <>
              {`${formatMoney(client.mrr)}/mo`}
              <Chip variant="caption" color={tierColor(client.tier)} className="py-0.5">
                {client.tier}
              </Chip>
            </>
          }
        />
        <Fact
          label="Health score"
          value={
            <>
              <ProgressCircle aria-label="Health score" value={client.healthScore} size="sm" className="text-notification-success-foreground" />
              {`${client.healthScore}/100`}
            </>
          }
        />
        <Fact
          label="AI citation share"
          value={
            <>
              {`${client.aiCitationShare.toFixed(1)}%`}
              <Chip variant="bold" color={deltaColor(client.aiCitationDelta)} className="text-body-2-medium">
                {formatDelta(client.aiCitationDelta)}
              </Chip>
            </>
          }
        />
        <Fact
          label="Google clicks (30d)"
          value={
            <>
              {formatCompact(client.googleClicks30d)}
              <Chip variant="bold" color={deltaColor(client.googleClicksDelta)} className="text-body-2-medium">
                {formatDelta(client.googleClicksDelta)}
              </Chip>
            </>
          }
        />
        <Fact
          label="Open PRs"
          value={
            <Counter color={client.openPrs > 0 ? "primary" : "neutral"} className="tabular-nums">
              {client.openPrs}
            </Counter>
          }
        />
        <Fact
          label="Autopilot"
          value={
            <>
              <StatusDot color={client.autopilotEnabled ? "green" : "yellow"} />
              <span className="flex items-center gap-1">
                <RiRobot2Line className="size-4 text-foreground-icon-secondary" aria-hidden />
                {client.autopilotEnabled ? "On" : "Paused"}
              </span>
            </>
          }
        />
      </div>
    </section>
  );
}
