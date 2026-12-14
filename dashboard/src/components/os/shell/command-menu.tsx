"use client";

import {
  RiContrast2Line,
  RiDatabase2Line,
  RiDeleteBin6Line,
  RiGitPullRequestLine,
  RiMailSendLine,
  RiRobot2Line,
  RiUser3Line,
} from "@remixicon/react";

import { applyThemeWithTransition, useThemeMode } from "@/components/application/theme/theme-toggle";
import { CommandPalette, CommandPaletteItem, CommandPaletteSection } from "@/components/base/command-palette/command-palette";
import { useOsData } from "@/components/os/os-data";
import { useOsNav } from "@/components/os/os-nav";
import type { WorkspaceKey } from "@/components/os/os-nav";
import { useShell } from "@/components/os/shell/shell-context";
import { WORKSPACES } from "@/components/os/workspaces";

/**
 * ⌘K: jump to any workspace, any client or any prospect awaiting approval,
 * and run the global actions (autopilot sweep, theme, demo data) without
 * leaving the keyboard.
 */
export function CommandMenu() {
  const { state } = useOsData();
  const nav = useOsNav();
  const shell = useShell();
  const theme = useThemeMode();

  const onAction = (key: string | number) => {
    const [kind, id] = String(key).split(":");
    if (kind === "go") nav.go(id as WorkspaceKey);
    if (kind === "client") nav.go("lane2", { client: id, tab: "performance" });
    if (kind === "prs") nav.go("lane2", { client: id, tab: "prs" });
    if (kind === "prospect") nav.go("lane1", { prospect: id });
    if (kind === "action") {
      if (id === "sweep") {
        nav.go("lane3");
        void shell.runSweep();
      }
      if (id === "theme") void applyThemeWithTransition(theme === "dark" ? "light" : "dark");
      if (id === "seed") void shell.restoreDemo();
      if (id === "reset") shell.requestReset();
    }
  };

  const clients = state?.clients ?? [];
  const awaiting = state?.pipeline.prospects.filter((prospect) => prospect.outreachStatus === "awaiting_approval") ?? [];
  const withOpenPrs = clients.filter((client) => client.openPrs > 0);

  return (
    <CommandPalette
      isOpen={shell.searchOpen}
      onOpenChange={shell.setSearchOpen}
      onAction={onAction}
      placeholder="Jump to a workspace, client or action..."
      emptyState="Nothing matches that. Try a client name or a lane."
    >
      <CommandPaletteSection title="Workspaces">
        {WORKSPACES.map((workspace) => (
          <CommandPaletteItem
            key={workspace.key}
            id={`go:${workspace.key}`}
            icon={workspace.icon}
            description={workspace.summary}
            textValue={`${workspace.label} ${workspace.summary}`}
          >
            {workspace.label}
          </CommandPaletteItem>
        ))}
      </CommandPaletteSection>

      {clients.length > 0 && (
        <CommandPaletteSection title="Clients">
          {clients.map((client) => (
            <CommandPaletteItem
              key={client.slug}
              id={`client:${client.slug}`}
              icon={RiUser3Line}
              description={client.domain}
              textValue={`${client.name} ${client.domain} ${client.category}`}
            >
              {client.name}
            </CommandPaletteItem>
          ))}
        </CommandPaletteSection>
      )}

      {(withOpenPrs.length > 0 || awaiting.length > 0) && (
        <CommandPaletteSection title="Waiting on you">
          {withOpenPrs.map((client) => (
            <CommandPaletteItem
              key={client.slug}
              id={`prs:${client.slug}`}
              icon={RiGitPullRequestLine}
              description={`${client.openPrs} to review`}
              textValue={`Review pull requests ${client.name}`}
            >
              {`Review ${client.name} pull requests`}
            </CommandPaletteItem>
          ))}
          {awaiting.map((prospect) => (
            <CommandPaletteItem
              key={prospect.id}
              id={`prospect:${prospect.id}`}
              icon={RiMailSendLine}
              description="Email staged"
              textValue={`Approve outreach email ${prospect.company} ${prospect.domain}`}
            >
              {`Approve outreach to ${prospect.company}`}
            </CommandPaletteItem>
          ))}
        </CommandPaletteSection>
      )}

      <CommandPaletteSection title="Actions">
        <CommandPaletteItem id="action:sweep" icon={RiRobot2Line} description="All active clients" textValue="Run parallel autopilot sweep">
          Run parallel autopilot sweep
        </CommandPaletteItem>
        <CommandPaletteItem id="action:theme" icon={RiContrast2Line} textValue="Toggle theme light dark mode">
          {theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        </CommandPaletteItem>
        <CommandPaletteItem id="action:seed" icon={RiDatabase2Line} description="7 clients, 8 prospects" textValue="Restore full demo data seed">
          Restore full demo data
        </CommandPaletteItem>
        <CommandPaletteItem id="action:reset" icon={RiDeleteBin6Line} description="Asks first" textValue="Reset to clean blank workspace">
          Reset to a blank workspace
        </CommandPaletteItem>
      </CommandPaletteSection>
    </CommandPalette>
  );
}
