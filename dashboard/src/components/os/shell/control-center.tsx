"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { RiRefreshLine, RiWifiOffLine } from "@remixicon/react";

import { Button } from "@/components/base/buttons/button";
import { Drawer } from "@/components/base/drawer/drawer";
import { Skeleton, SkeletonText } from "@/components/base/skeleton/skeleton";
import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
import { OsDataProvider, useOsData } from "@/components/os/os-data";
import { OsNavProvider, useOsNav } from "@/components/os/os-nav";
import { CommandMenu } from "@/components/os/shell/command-menu";
import { ShellProvider, useShell } from "@/components/os/shell/shell-context";
import { Sidebar } from "@/components/os/shell/sidebar";
import { TopBar } from "@/components/os/shell/top-bar";
import { EmptyState } from "@/components/os/ui/surface";
import { ApisWorkspace } from "@/components/os/workspaces/apis";
import { BrainWorkspace } from "@/components/os/workspaces/brain";
import { Lane1Workspace } from "@/components/os/workspaces/lane1";
import { Lane2Workspace } from "@/components/os/workspaces/lane2/lane2";
import { Lane3Workspace } from "@/components/os/workspaces/lane3";
import { OverviewWorkspace } from "@/components/os/workspaces/overview";

/**
 * The AI Search OS Control Center: a floating sidebar, a slim top bar, and
 * one scrolling workspace at a time. All data comes from the live workspace
 * files through `OsDataProvider`; the URL hash says which workspace is open.
 */
export function ControlCenter() {
  return (
    <OsDataProvider>
      <OsNavProvider>
        <ShellProvider>
          <Shell />
        </ShellProvider>
      </OsNavProvider>
    </OsDataProvider>
  );
}

function Shell() {
  const { status, error, refresh } = useOsData();
  const nav = useOsNav();
  const shell = useShell();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex h-dvh w-full gap-2 overflow-hidden bg-background-full p-2">
      <Sidebar onOpenSearch={() => shell.setSearchOpen(true)} className="hidden lg:flex" />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onOpenMenu={() => setMenuOpen(true)} />
        {/* Keyed by workspace, so each one opens scrolled to the top with a fresh fade. */}
        <ScrollArea key={nav.view}>
          {status === "loading" && <WorkspaceSkeleton />}
          {status === "error" && (
            <EmptyState
              icon={RiWifiOffLine}
              title="Could not load the workspace"
              description={error ?? "The Control Center could not read the data folder."}
              action={
                <Button variant="secondary" leadingIcon={RiRefreshLine} onClick={() => void refresh()}>
                  Try again
                </Button>
              }
              className="min-h-[60vh]"
            />
          )}
          {status === "ready" && (
            <div className="flex w-full flex-col gap-6 transition-[opacity,translate,filter] duration-300 ease-out starting:opacity-0 motion-safe:starting:translate-y-1.5 motion-safe:starting:blur-[2px]">
              {nav.view === "overview" && <OverviewWorkspace />}
              {nav.view === "brain" && <BrainWorkspace />}
              {nav.view === "lane1" && <Lane1Workspace />}
              {nav.view === "lane2" && <Lane2Workspace />}
              {nav.view === "lane3" && <Lane3Workspace />}
              {nav.view === "apis" && <ApisWorkspace />}
            </div>
          )}
        </ScrollArea>
      </div>

      <Drawer
        isOpen={menuOpen}
        onOpenChange={setMenuOpen}
        placement="start"
        size="sm"
        aria-label="Navigation"
        className="gap-0 border-0 bg-transparent py-0 shadow-none"
      >
        <Sidebar
          onOpenSearch={() => {
            setMenuOpen(false);
            shell.setSearchOpen(true);
          }}
          onNavigate={() => setMenuOpen(false)}
          className="w-full"
        />
      </Drawer>

      <CommandMenu />
    </div>
  );
}

/** The workspace's scroll region, with BoardUI's progressive blur at the top edge once scrolled. */
function ScrollArea({ children }: { children: ReactNode }) {
  const fade = useScrollFade();
  return (
    <div className="relative min-h-0 flex-1">
      {/* No top padding on the scroller itself: a sticky header inside (Lane 2's
          client bar) must sit flush with the scrollport, or rows slide through
          the gap above it. */}
      {/* `relative` makes the scroller the containing block for the absolutely
          positioned, visually hidden inputs React Aria renders (switches,
          radios). Without it they are laid out against the page and make the
          whole document scroll. */}
      <main onScroll={fade.onScroll} className="relative h-full overflow-y-auto overscroll-contain px-2 pb-12 lg:px-4">
        <div className="mx-auto w-full max-w-[1320px] pt-1">{children}</div>
      </main>
      <ScrollFade progress={fade.progress} surfaceClassName="from-background-full" />
    </div>
  );
}

function WorkspaceSkeleton() {
  return (
    <div aria-busy className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Skeleton shape="text" className="h-6 w-48" />
        <Skeleton shape="text" className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-[172px] w-full rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-12">
        <Skeleton className="h-[380px] w-full rounded-2xl xl:col-span-7" />
        <Skeleton className="h-[380px] w-full rounded-2xl xl:col-span-5" />
      </div>
      <div className="rounded-2xl bg-background-secondary-default p-4">
        <SkeletonText lines={4} />
      </div>
    </div>
  );
}
