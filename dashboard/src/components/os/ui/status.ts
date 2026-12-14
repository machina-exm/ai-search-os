import type { ChipColor } from "@/components/base/badges/chip";

/**
 * Every status string the data files use, mapped once to the words and chip
 * colour the Control Center shows for it. Unknown values fall back to a
 * neutral chip with the raw value made readable.
 */

interface StatusStyle {
  label: string;
  color: ChipColor;
}

const fallback = (value: string): StatusStyle => ({
  label: value.replace(/_/g, " ").replace(/^\w/, (letter) => letter.toUpperCase()),
  color: "neutral",
});

const lookup = (map: Record<string, StatusStyle>) => (value: string) => map[value] ?? fallback(value);

export const outreachStatus = lookup({
  awaiting_approval: { label: "Awaiting approval", color: "yellow" },
  sent: { label: "Sent", color: "blue" },
  sent_replied: { label: "Replied", color: "cyan" },
  call_booked: { label: "Call booked", color: "lime" },
  skipped: { label: "Skipped", color: "neutral" },
});

export const prStatus = lookup({
  open: { label: "Awaiting review", color: "yellow" },
  merged: { label: "Merged", color: "lime" },
});

export const contentStatus = lookup({
  pr_open: { label: "PR open", color: "yellow" },
  qa_review: { label: "In QA", color: "blue" },
  merged: { label: "Live", color: "lime" },
});

export const linkStatus = lookup({
  healthy: { label: "Healthy", color: "lime" },
  pr_queued: { label: "PR queued", color: "blue" },
  needs_links: { label: "Needs links", color: "rose" },
});

export const offpageStatus = lookup({
  ready_to_post: { label: "Ready to post", color: "yellow" },
  posted: { label: "Posted", color: "lime" },
  in_progress: { label: "In progress", color: "blue" },
});

export const articleStage = lookup({
  "Fan-Out": { label: "Fan-out", color: "neutral" },
  "Proof Grounded": { label: "Proof grounded", color: "cyan" },
  "AEO Draft": { label: "AEO draft", color: "blue" },
  "Anti-Slop QA": { label: "Anti-slop QA", color: "yellow" },
  "PR Ready": { label: "PR ready", color: "purple" },
  "PR Pushed": { label: "PR pushed", color: "lime" },
});

export const linkdrOrderStatus = lookup({
  awaiting_approval: { label: "Awaiting your approval", color: "yellow" },
  ordered: { label: "Approved", color: "blue" },
  live: { label: "Links live", color: "lime" },
});

export const linkOutreachStatus = lookup({
  awaiting_approval: { label: "Pitch drafted", color: "yellow" },
  sent: { label: "Staged in Gmail", color: "blue" },
  cut: { label: "Cut", color: "neutral" },
});

export const relationshipColor = (relationship: string): ChipColor =>
  relationship === "Partner" ? "purple" : relationship === "Customer" ? "cyan" : "soft";

/** How old a live page is against the 30-day window AI engines favour. */
export function freshnessTone(days: number, warnAt = 25, window = 30): { color: ChipColor; tone: "success" | "warning" | "error"; label: string } {
  if (days >= window) return { color: "rose", tone: "error", label: "Outside the window" };
  if (days >= warnAt) return { color: "yellow", tone: "warning", label: "Nearing decay" };
  return { color: "lime", tone: "success", label: "Fresh" };
}

export const reportStatus = lookup({
  sent: { label: "Sent", color: "lime" },
  ready_to_send: { label: "Ready to send", color: "yellow" },
});

export const postStatus = lookup({
  published: { label: "Published", color: "lime" },
  ready_to_publish: { label: "Ready to publish", color: "yellow" },
});

export const tierColor = (tier: string): ChipColor =>
  tier === "Category Leader" ? "purple" : tier === "Scale" ? "blue" : tier === "Growth" ? "cyan" : "neutral";

export const prCategoryColor = (category: string): ChipColor => {
  if (category.startsWith("Day 1")) return "purple";
  if (category.startsWith("Weekly")) return "blue";
  if (category.startsWith("Monthly")) return "cyan";
  if (category.startsWith("Autopilot")) return "orange";
  return "neutral";
};

export const agentColor = (agent: string): ChipColor =>
  agent === "ops" ? "blue" : agent === "builder" ? "purple" : agent === "qa" ? "lime" : agent === "scout" ? "orange" : "neutral";

/** What each parallel subagent does, in a few plain words. */
export const AGENT_ROLES: Record<string, string> = {
  ops: "Checks site health and facts",
  builder: "Writes pages and opens PRs",
  qa: "Reviews quality before you see it",
  scout: "Researches and qualifies prospects",
};
