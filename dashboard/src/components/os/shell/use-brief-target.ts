"use client";

import { useCallback } from "react";

import { useOsData } from "@/components/os/os-data";
import { useOsNav } from "@/components/os/os-nav";
import type { BriefItem } from "@/lib/os-types";

/**
 * Turns a founder-briefing item into the screen that resolves it: an item
 * about a client opens that client's pull request queue, anything else opens
 * the Lane 1 approval queue.
 */
export function useBriefTarget() {
  const { state } = useOsData();
  const nav = useOsNav();

  return useCallback(
    (item: BriefItem) => {
      const client = state?.clients.find((candidate) => candidate.name.toLowerCase() === item.client.toLowerCase());
      if (client) {
        return {
          label: client.openPrs > 0 ? "Review PR" : "Open client",
          go: () => nav.go("lane2", { client: client.slug, tab: client.openPrs > 0 ? "prs" : "performance" }),
        };
      }
      return { label: "Open queue", go: () => nav.go("lane1") };
    },
    [state, nav],
  );
}
