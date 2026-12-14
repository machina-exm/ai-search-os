"use client";

import type { ReactNode } from "react";
import { RiSearchLine, RiSignalTowerFill, RiTerminalBoxLine } from "@remixicon/react";

import { ThemeToggle } from "@/components/application/theme/theme-toggle";
import { Announcement } from "@/components/base/announcement/announcement";
import { Avatar } from "@/components/base/avatar/avatar";
import { Counter } from "@/components/base/badges/counter";
import { StatusDot } from "@/components/base/badges/status-dot";
import { Kbd } from "@/components/base/kbd/kbd";
import { Skeleton } from "@/components/base/skeleton/skeleton";
import { useOsData } from "@/components/os/os-data";
import { useOsNav } from "@/components/os/os-nav";
import type { WorkspaceKey } from "@/components/os/os-nav";
import { WORKSPACES } from "@/components/os/workspaces";
import { avatarColorOf, initialsOf } from "@/lib/format";
import { cx } from "@/utils/cx";

/**
 * The floating sidebar, on BoardUI's sidebar recipe (rounded-3xl panel,
 * shadow-sidebar, gradient selected row): brand, the ⌘K trigger, the six
 * workspaces with live counters, a jump list of clients, and a footer with
 * the Claude Code sync status and the theme toggle.
 */

/** A green dot that pulses while the file watcher is connected. */
export function LiveDot({ live, className }: { live: boolean; className?: string }) {
  return (
    <span className={cx("relative flex size-3 shrink-0", className)}>
      {live && <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-status-dot-green-halo motion-reduce:hidden" />}
      <StatusDot color={live ? "green" : "yellow"} className="relative" />
    </span>
  );
}

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cx(
        "flex size-9 shrink-0 items-center justify-center rounded-2lg bg-linear-to-b from-accent-500 to-accent-600 shadow-nav-selected",
        className,
      )}
    >
      <RiSignalTowerFill className="size-5 text-white" aria-hidden />
    </span>
  );
}

function NavRow({
  label,
  icon,
  selected,
  trailing,
  onPress,
}: {
  label: string;
  icon: ReactNode;
  selected: boolean;
  trailing?: ReactNode;
  onPress: () => void;
}) {
  return (
    <button
      type="button"
      aria-current={selected ? "page" : undefined}
      onClick={onPress}
      className={cx(
        "flex w-full cursor-pointer items-center justify-between gap-2 overflow-hidden rounded-2lg p-2 text-start outline-none",
        "transition-colors duration-150 ease focus-visible:ring-2 focus-visible:ring-border-focus-ring",
        selected ? "bg-linear-to-b from-accent-500 to-accent-600 shadow-nav-selected" : "hover:bg-background-secondary-hover",
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        {icon}
        <span className={cx("truncate text-body-medium", selected ? "text-white" : "text-text-secondary")}>{label}</span>
      </span>
      {trailing}
    </button>
  );
}

export function Sidebar({
  onOpenSearch,
  onNavigate,
  className,
}: {
  onOpenSearch: () => void;
  /** Called after any row is picked, e.g. to close the mobile drawer. */
  onNavigate?: () => void;
  className?: string;
}) {
  const { state, live, lastSync } = useOsData();
  const nav = useOsNav();

  const openPrs = state?.clients.reduce((sum, client) => sum + (client.openPrs || 0), 0) ?? 0;
  const autopilotOn = state?.clients.filter((client) => client.autopilotEnabled).length ?? 0;
  const liveApis = state?.integrations.filter((integration) => integration.connected).length ?? 0;
  const totalApis = state?.integrations.length ?? 4;

  const counters: Partial<Record<WorkspaceKey, number>> = {
    lane1: state?.pipeline.summary.emailsAwaitingApproval ?? 0,
    lane2: openPrs,
    lane3: autopilotOn,
  };

  const go = (view: WorkspaceKey, target?: Parameters<typeof nav.go>[1]) => {
    nav.go(view, target);
    onNavigate?.();
  };

  return (
    <aside
      className={cx(
        "flex h-full w-[264px] shrink-0 flex-col overflow-hidden rounded-3xl border border-border-button-white bg-background-secondary-default p-[5px] shadow-sidebar",
        className,
      )}
    >
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-1.5 pt-1.5 pb-1">
        <BrandMark />
        <div className="flex min-w-0 flex-col">
          <p className="truncate text-body-medium text-text-primary">{state?.agency.name ?? "RankSignal Studio"}</p>
          <p className="truncate text-body-2-regular text-text-secondary">AI Search OS</p>
        </div>
      </div>

      {/* ⌘K trigger */}
      <div className="px-1.5 pt-3">
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-full bg-background-tertiary-default p-2 outline-none transition-colors duration-150 ease hover:bg-background-tertiary-hover/55 focus-visible:ring-2 focus-visible:ring-border-focus-ring"
        >
          <span className="flex min-w-0 items-center gap-2">
            <RiSearchLine className="size-5 shrink-0 text-foreground-icon-secondary" aria-hidden />
            <span className="truncate text-body-medium text-text-secondary">Search or jump...</span>
          </span>
          <Kbd>⌘K</Kbd>
        </button>
      </div>

      {/* Workspaces + clients */}
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-1.5 pt-3 pb-2 [scrollbar-width:none]">
        <nav aria-label="Workspaces" className="flex flex-col gap-0.5">
          {WORKSPACES.map((workspace) => {
            const selected = nav.view === workspace.key;
            const count = counters[workspace.key];
            return (
              <NavRow
                key={workspace.key}
                label={workspace.label}
                selected={selected}
                onPress={() => go(workspace.key)}
                icon={
                  <workspace.icon
                    className={cx("size-5 shrink-0", selected ? "text-white" : "text-foreground-icon-secondary")}
                    aria-hidden
                  />
                }
                trailing={
                  workspace.key === "apis" ? (
                    <span className="flex shrink-0 items-center gap-1.5">
                      <span className={cx("text-caption-1-semibold tabular-nums", selected ? "text-white" : "text-text-tertiary")}>
                        {liveApis}/{totalApis} live
                      </span>
                      <StatusDot color={liveApis > 0 ? "green" : "yellow"} />
                    </span>
                  ) : count !== undefined && state ? (
                    <Counter color={selected ? "primary" : "neutral"} className="shrink-0 tabular-nums">
                      {count}
                    </Counter>
                  ) : undefined
                }
              />
            );
          })}
        </nav>

        <div className="flex flex-col gap-1.5">
          <p className="px-2 text-caption-1-medium text-text-tertiary">Clients on retainer</p>
          <div className="flex flex-col gap-0.5">
            {!state &&
              Array.from({ length: 5 }, (_, index) => (
                <div key={index} className="flex items-center gap-2 p-2">
                  <Skeleton shape="circle" className="size-5 shrink-0" />
                  <Skeleton shape="text" className="h-3.5 w-28" />
                </div>
              ))}
            {state?.clients.map((client) => {
              const current = nav.view === "lane2" && nav.client === client.slug;
              return (
                <button
                  key={client.slug}
                  type="button"
                  onClick={() => go("lane2", { client: client.slug, tab: nav.tab })}
                  className={cx(
                    "flex w-full cursor-pointer items-center justify-between gap-2 rounded-2lg px-2 py-1.5 text-start outline-none",
                    "transition-colors duration-150 ease focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                    current ? "bg-background-secondary-hover" : "hover:bg-background-secondary-hover",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Avatar size="xs" color={avatarColorOf(client.name)} initials={initialsOf(client.name)} />
                    <span className="truncate text-body-2-medium text-text-secondary">{client.name}</span>
                  </span>
                  {client.openPrs > 0 && (
                    <Counter className="shrink-0 tabular-nums" title={`${client.openPrs} open pull requests`}>
                      {client.openPrs}
                    </Counter>
                  )}
                </button>
              );
            })}
            {state && state.clients.length === 0 && (
              <p className="px-2 py-1 text-body-2-regular text-text-tertiary">No clients yet. Restore the demo data in APIs &amp; Setup.</p>
            )}
          </div>
        </div>
      </div>

      {/* Footer: live sync + theme */}
      <div className="flex flex-col gap-1 px-1.5 pb-1.5">
        <Announcement
          icon={RiTerminalBoxLine}
          title={
            <span className="flex items-center justify-between gap-2">
              Claude Code live sync
              <LiveDot live={live} />
            </span>
          }
          description={
            live
              ? lastSync
                ? `Last change picked up: ${lastSync}`
                : "Edit any file from the terminal and this screen updates on its own."
              : "Reconnecting to the file watcher..."
          }
        />
        <ThemeToggle />
      </div>
    </aside>
  );
}
