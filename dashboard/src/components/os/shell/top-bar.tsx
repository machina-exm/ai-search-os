"use client";

import { RiArrowRightLine, RiMenuLine, RiNotification3Line, RiSearchLine } from "@remixicon/react";

import { AgentThinking } from "@/components/application/agent-thinking/agent-thinking";
import { ThemeToggle } from "@/components/application/theme/theme-toggle";
import { Chip } from "@/components/base/badges/chip";
import { Counter } from "@/components/base/badges/counter";
import { Breadcrumb, BreadcrumbItem } from "@/components/base/breadcrumb/breadcrumb";
import { Button } from "@/components/base/buttons/button";
import { Kbd } from "@/components/base/kbd/kbd";
import { Popover, PopoverHeader, PopoverTrigger } from "@/components/base/popover/popover";
import { useOsData } from "@/components/os/os-data";
import { useOsNav } from "@/components/os/os-nav";
import { useBriefTarget } from "@/components/os/shell/use-brief-target";
import { useShell } from "@/components/os/shell/shell-context";
import { LiveDot } from "@/components/os/shell/sidebar";
import { LANE2_TAB_LABELS, workspaceMeta } from "@/components/os/workspaces";
import { cx } from "@/utils/cx";

const SEVERITY_DOT: Record<string, string> = {
  high: "bg-notification-error-foreground",
  medium: "bg-chart-8-active",
  low: "bg-accent-500",
};

/**
 * The slim bar over every workspace: where you are (breadcrumb), whether the
 * screen is live, what data it is showing, and the items waiting on you.
 */
export function TopBar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { state, live } = useOsData();
  const nav = useOsNav();
  const shell = useShell();
  const briefTarget = useBriefTarget();

  const meta = workspaceMeta(nav.view);
  const client = nav.view === "lane2" ? state?.clients.find((item) => item.slug === nav.client) ?? state?.clients[0] : undefined;
  const alerts = state?.scale.founderBrief.urgentAttention ?? [];
  const blank = state?.agency.mode === "blank";

  return (
    <div className="flex h-14 w-full shrink-0 items-center justify-between gap-3 px-2 lg:px-4">
      <div className="flex min-w-0 items-center gap-2">
        <Button
          variant="secondary"
          size="small"
          iconOnly
          leadingIcon={RiMenuLine}
          aria-label="Open navigation"
          onClick={onOpenMenu}
          className="lg:hidden"
        />
        <Breadcrumb aria-label="Location" className="min-w-0">
          <BreadcrumbItem onClick={() => nav.go("overview")}>{state?.agency.name ?? "RankSignal Studio"}</BreadcrumbItem>
          {client ? (
            <BreadcrumbItem icon={meta.icon} onClick={() => nav.go("lane2", { client: client.slug, tab: "performance" })}>
              {meta.short}
            </BreadcrumbItem>
          ) : (
            <BreadcrumbItem current icon={meta.icon}>
              {meta.short}
            </BreadcrumbItem>
          )}
          {client && <BreadcrumbItem current>{`${client.name} · ${LANE2_TAB_LABELS[nav.tab]}`}</BreadcrumbItem>}
        </Breadcrumb>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {/* Lane 3 shows the sweep in its own header; everywhere else it surfaces here. */}
        {shell.sweeping && nav.view !== "lane3" && (
          <AgentThinking variant="wave" label="Running parallel sweep" tone="accent" className="hidden md:flex" />
        )}

        {state && (
          <Chip variant="caption" color={blank ? "neutral" : "purple"} className="hidden sm:inline-flex">
            {blank ? "Blank workspace" : "Demo data"}
          </Chip>
        )}

        <span
          className="hidden items-center gap-1.5 rounded-full bg-background-secondary-default py-1 ps-2 pe-2.5 text-caption-1-medium text-text-secondary md:flex"
          title={live ? "Connected to the workspace file watcher" : "Reconnecting to the file watcher"}
        >
          <LiveDot live={live} />
          {live ? "Live sync" : "Reconnecting"}
        </span>

        <PopoverTrigger>
          <Button variant="secondary" size="small" leadingIcon={RiNotification3Line} aria-label="Items waiting on you">
            <span className="flex items-center gap-1.5">
              Needs you
              <Counter color={alerts.length > 0 ? "primary" : "neutral"} className="tabular-nums">
                {alerts.length}
              </Counter>
            </span>
          </Button>
          <Popover placement="bottom end" className="w-[380px]">
            {({ close }) => (
              <>
                <PopoverHeader
                  title="Waiting on you today"
                  description={
                    state?.scale.founderBrief.estimatedReviewMinutes
                      ? `About ${state.scale.founderBrief.estimatedReviewMinutes} minutes of review in total.`
                      : "Nothing needs a decision right now."
                  }
                />
                <div className="flex flex-col gap-1.5">
                  {alerts.length === 0 && (
                    <p className="rounded-2lg bg-background-primary-default px-3 py-4 text-center text-body-2-regular text-text-tertiary">
                      All clear. Autopilot will post here when something needs your sign-off.
                    </p>
                  )}
                  {alerts.map((alert, index) => {
                    const target = briefTarget(alert);
                    return (
                      <button
                        key={index}
                        type="button"
                        onClick={() => {
                          target.go();
                          close();
                        }}
                        className="group flex w-full cursor-pointer items-start gap-2.5 rounded-2lg bg-background-primary-default p-2.5 text-start outline-none transition-colors duration-150 ease hover:bg-background-primary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                      >
                        <span className={cx("mt-1.5 size-2 shrink-0 rounded-full", SEVERITY_DOT[alert.severity] ?? SEVERITY_DOT.low)} aria-hidden />
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="text-body-2-medium text-text-primary">{alert.client}</span>
                          <span className="line-clamp-2 text-body-2-regular text-text-secondary">{alert.issue}</span>
                        </span>
                        <RiArrowRightLine
                          className="mt-0.5 size-4 shrink-0 text-foreground-icon-tertiary transition-colors duration-150 group-hover:text-foreground-icon-primary"
                          aria-hidden
                        />
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </Popover>
        </PopoverTrigger>

        <Button
          variant="secondary"
          size="small"
          leadingIcon={RiSearchLine}
          onClick={() => shell.setSearchOpen(true)}
          aria-label="Search or jump"
          className="hidden xl:inline-flex"
        >
          <span className="flex items-center gap-1.5">
            Jump to <Kbd>⌘K</Kbd>
          </span>
        </Button>

        <ThemeToggle collapsed className="lg:hidden" />
      </div>
    </div>
  );
}
