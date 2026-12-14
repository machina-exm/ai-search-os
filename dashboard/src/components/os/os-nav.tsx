"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import type { ReactNode } from "react";

/**
 * Which workspace is on screen, kept in the URL hash so any screen can be
 * linked to and survives a reload:
 *
 *   #overview            #brain            #lane3            #apis
 *   #lane1               #lane1/pros-01    (teardown drawer open)
 *   #lane2/stackpulse/prs
 */

export type WorkspaceKey = "overview" | "brain" | "lane1" | "lane2" | "lane3" | "apis";

export type Lane2Tab = "performance" | "technical" | "proof" | "content" | "backlinks" | "links" | "striking" | "prs";

export const WORKSPACE_KEYS: WorkspaceKey[] = ["overview", "brain", "lane1", "lane2", "lane3", "apis"];
export const LANE2_TABS: Lane2Tab[] = ["performance", "technical", "proof", "content", "backlinks", "links", "striking", "prs"];

export interface NavState {
  view: WorkspaceKey;
  /** Lane 2: the selected client's slug. */
  client: string | null;
  /** Lane 2: the open module. */
  tab: Lane2Tab;
  /** Lane 1: the prospect whose teardown drawer is open. */
  prospect: string | null;
}

interface NavValue extends NavState {
  go: (view: WorkspaceKey, target?: Partial<Omit<NavState, "view">>) => void;
  setClient: (slug: string) => void;
  setTab: (tab: Lane2Tab) => void;
  setProspect: (id: string | null) => void;
}

const DEFAULT_NAV: NavState = { view: "overview", client: null, tab: "performance", prospect: null };

const NavContext = createContext<NavValue | null>(null);

function parseHash(hash: string): NavState {
  const [view, second, third] = hash.replace(/^#/, "").split("/").filter(Boolean);
  if (!WORKSPACE_KEYS.includes(view as WorkspaceKey)) return DEFAULT_NAV;
  const next: NavState = { ...DEFAULT_NAV, view: view as WorkspaceKey };
  if (next.view === "lane2") {
    next.client = second ?? null;
    if (LANE2_TABS.includes(third as Lane2Tab)) next.tab = third as Lane2Tab;
  }
  if (next.view === "lane1") next.prospect = second ?? null;
  return next;
}

function toHash(nav: NavState) {
  if (nav.view === "lane2") return `#lane2${nav.client ? `/${nav.client}/${nav.tab}` : ""}`;
  if (nav.view === "lane1") return `#lane1${nav.prospect ? `/${nav.prospect}` : ""}`;
  return `#${nav.view}`;
}

const NAV_EVENT = "os:nav";

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener(NAV_EVENT, onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener(NAV_EVENT, onChange);
  };
}

export function OsNavProvider({ children }: { children: ReactNode }) {
  // The hash is browser-only: the server (and hydration) see the default
  // view, and the real one lands right after, before any data has loaded.
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    () => "",
  );
  const nav = useMemo(() => parseHash(hash), [hash]);

  const commit = useCallback((next: NavState, push: boolean) => {
    const target = toHash(next);
    if (window.location.hash === target) return;
    if (push) window.history.pushState(null, "", target);
    else window.history.replaceState(null, "", target);
    window.dispatchEvent(new Event(NAV_EVENT));
  }, []);

  const value = useMemo<NavValue>(
    () => ({
      ...nav,
      go: (view, target) => commit({ ...nav, prospect: null, ...target, view }, view !== nav.view),
      setClient: (slug) => commit({ ...nav, client: slug }, false),
      setTab: (tab) => commit({ ...nav, tab }, false),
      setProspect: (id) => commit({ ...nav, prospect: id }, false),
    }),
    [nav, commit],
  );

  return <NavContext.Provider value={value}>{children}</NavContext.Provider>;
}

export function useOsNav() {
  const value = useContext(NavContext);
  if (!value) throw new Error("useOsNav must be used inside OsNavProvider");
  return value;
}
