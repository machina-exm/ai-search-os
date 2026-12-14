import type { ComponentType } from "react";
import {
  RiBrain2Line,
  RiDashboardHorizontalLine,
  RiPlug2Line,
  RiRocket2Line,
  RiToolsLine,
  RiUserSearchLine,
} from "@remixicon/react";

import type { Lane2Tab, WorkspaceKey } from "@/components/os/os-nav";

type IconComponent = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

export interface WorkspaceMeta {
  key: WorkspaceKey;
  /** Sidebar label. */
  label: string;
  /** Short name for breadcrumbs and the command palette. */
  short: string;
  /** One plain-English line on what the workspace is for. */
  summary: string;
  icon: IconComponent;
}

export const WORKSPACES: WorkspaceMeta[] = [
  {
    key: "overview",
    label: "Overview",
    short: "Overview",
    summary: "Revenue, visibility and shipped work across every client",
    icon: RiDashboardHorizontalLine,
  },
  {
    key: "brain",
    label: "The Brain",
    short: "The Brain",
    summary: "Your offer, buyers, pricing and voice in one folder",
    icon: RiBrain2Line,
  },
  {
    key: "lane1",
    label: "Lane 1: Get Clients",
    short: "Get Clients",
    summary: "Qualify prospects and approve outreach",
    icon: RiUserSearchLine,
  },
  {
    key: "lane2",
    label: "Lane 2: Deliver Service",
    short: "Deliver Service",
    summary: "Ship Google and AI search work as pull requests",
    icon: RiToolsLine,
  },
  {
    key: "lane3",
    label: "Lane 3: Scale",
    short: "Scale",
    summary: "Run every client on autopilot",
    icon: RiRocket2Line,
  },
  {
    key: "apis",
    label: "APIs & Setup",
    short: "APIs & Setup",
    summary: "The 4 connections that power the OS",
    icon: RiPlug2Line,
  },
];

export const workspaceMeta = (key: WorkspaceKey) => WORKSPACES.find((workspace) => workspace.key === key) ?? WORKSPACES[0];

export const LANE2_TAB_LABELS: Record<Lane2Tab, string> = {
  performance: "Performance",
  technical: "Technical",
  proof: "Proof",
  content: "Articles & Blitz",
  backlinks: "Backlinks",
  links: "Internal Links",
  striking: "Page-2 Wins",
  prs: "Pull Requests",
};
