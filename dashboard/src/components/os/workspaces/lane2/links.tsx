"use client";

import { RiChat3Line, RiCompass3Line, RiLinksLine, RiRedditLine } from "@remixicon/react";

import { Chip } from "@/components/base/badges/chip";
import { Meter } from "@/components/base/meter/meter";
import { linkStatus, offpageStatus } from "@/components/os/ui/status";
import { EmptyState, Panel, PanelHeader, Tile } from "@/components/os/ui/surface";
import { ModuleIntro } from "@/components/os/workspaces/lane2/parts";
import type { Client } from "@/lib/os-types";

const LINK_TONE = { healthy: "success", pr_queued: "accent", needs_links: "error" } as const;

/**
 * Module 5: authority. Inside the site, the pages that earn money need links
 * pointing at them. Outside it, the client needs to be mentioned where buyers
 * and AI engines already look.
 */
export function LinksModule({ client }: { client: Client }) {
  const links = client.internalLinks;
  const queue = client.offpageQueue;
  const toAdd = links.reduce((sum, link) => sum + link.recommendedAdditions, 0);

  return (
    <div className="flex w-full flex-col gap-4">
      <ModuleIntro title="Internal Links & Off-Page Authority" cadence="Weekly">
        Points more of the site&apos;s own pages at the ones that make money, and gets the client mentioned in the places buyers and AI engines
        already trust.
      </ModuleIntro>

      <div className="grid w-full grid-cols-1 items-start gap-4 xl:grid-cols-12">
        <Panel className="gap-3 xl:col-span-5">
          <PanelHeader
            icon={RiLinksLine}
            title="Money page link equity"
            description="How many other pages link to each money page today, and how many more are recommended. More links in means more ranking strength."
            actions={
              <Chip variant="caption" color="blue" className="tabular-nums">
                {`+${toAdd} links to add`}
              </Chip>
            }
          />
          {links.length === 0 && (
            <Tile>
              <EmptyState title="No money pages mapped" description="Pricing and comparison pages show here with their link counts." className="min-h-28 py-4" />
            </Tile>
          )}
          {links.map((link) => {
            const status = linkStatus(link.status);
            const target = link.currentInbound + link.recommendedAdditions;
            return (
              <Tile key={link.targetPage} className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span dir="ltr" className="truncate font-mono text-body-2-medium text-text-primary">
                    {link.targetPage}
                  </span>
                  <Chip variant="caption" color={status.color} className="shrink-0">
                    {status.label}
                  </Chip>
                </div>
                <Meter
                  aria-label={`Inbound links to ${link.targetPage}`}
                  value={link.currentInbound}
                  maxValue={Math.max(1, target)}
                  variant="dashes"
                  size="sm"
                  tone={LINK_TONE[link.status as keyof typeof LINK_TONE] ?? "accent"}
                  showValueLabel={false}
                />
                <div className="flex items-center justify-between text-body-2-regular text-text-secondary tabular-nums">
                  <span>{`${link.currentInbound} links pointing in today`}</span>
                  <span className="text-body-2-medium text-text-primary">{`+${link.recommendedAdditions} recommended`}</span>
                </div>
              </Tile>
            );
          })}
        </Panel>

        <Panel className="gap-3 xl:col-span-7">
          <PanelHeader
            icon={RiChat3Line}
            title="Off-page citation queue"
            description="Threads and directories that already rank on Google page 1 or get quoted by AI engines. Each has a helpful, non-promotional reply drafted for you to post."
          />
          {queue.length === 0 && (
            <Tile>
              <EmptyState title="Queue is empty" description="High-ranking threads worth answering will be listed here with a draft reply." className="min-h-28 py-4" />
            </Tile>
          )}
          {queue.map((item) => {
            const status = offpageStatus(item.status);
            const Icon = item.channel === "Reddit" ? RiRedditLine : RiCompass3Line;
            return (
              <Tile key={item.target} className="flex flex-col gap-2.5">
                <div className="flex items-start gap-2.5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-background-secondary-default">
                    <Icon className="size-[18px] text-foreground-icon-primary" aria-hidden />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Chip variant="caption" color="soft" className="bg-background-secondary-default">
                          {item.channel}
                        </Chip>
                        <Chip variant="caption" color="blue">
                          {item.rankSignal}
                        </Chip>
                      </div>
                      <Chip variant="caption" color={status.color} className="shrink-0">
                        {status.label}
                      </Chip>
                    </div>
                    <p className="text-body-medium text-text-primary">{item.target}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-0.5 rounded-lg bg-background-secondary-default px-3 py-2">
                  <p className="text-caption-1-semibold text-text-tertiary">{item.channel === "Reddit" ? "Drafted reply" : "Submission status"}</p>
                  <p className="text-body-2-regular text-text-primary">{item.draftSummary}</p>
                </div>
              </Tile>
            );
          })}
        </Panel>
      </div>
    </div>
  );
}
