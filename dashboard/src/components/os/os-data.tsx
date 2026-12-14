"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";

import { toast } from "@/components/base/toast/toast";
import { applyEngineAction, isEngineAction } from "@/lib/os-engines";
import { emptyScaleEngines, normalizeOsState } from "@/lib/os-types";
import type { OsAction, OsMutationResult, OsState } from "@/lib/os-types";

/**
 * The live workspace:
 * - Local mode (`npm run dev`): fetches `GET /api/os`, subscribes to SSE `/api/events`,
 *   and persists every mutation via `POST /api/os` to real local files.
 * - Static Cloudflare Pages demo mode (`NEXT_PUBLIC_STATIC_DEMO=true`): loads
 *   `/demo-state.json` and executes every mutation interactively in memory + localStorage.
 */

const STATIC_DEMO = process.env.NEXT_PUBLIC_STATIC_DEMO === "true";
/** Bump the version whenever the snapshot gains fields, so returning visitors load the new one. */
const DEMO_STORAGE_KEY = "ai-search-os-static-demo-v2";

type Status = "loading" | "ready" | "error";

interface RunOptions {
  /** Skip the success toast, for callers that show their own. */
  quiet?: boolean;
}

interface OsDataValue {
  state: OsState | null;
  status: Status;
  error: string | null;
  /** The file watcher stream is connected (or static demo live). */
  live: boolean;
  /** Last file Claude Code changed from the terminal, e.g. "data/clients.json". */
  lastSync: string | null;
  /** Keys of mutations in flight, e.g. "merge_pr:PR-227". */
  pending: ReadonlySet<string>;
  isPending: (key: string) => boolean;
  run: (action: OsAction, key?: string, options?: RunOptions) => Promise<OsMutationResult>;
  refresh: () => Promise<void>;
}

const OsDataContext = createContext<OsDataValue | null>(null);

type LoadResult = { ok: true; state: OsState } | { ok: false; error: string };

async function loadStaticSnapshot(): Promise<OsState> {
  const response = await fetch("/demo-state.json", { cache: "no-store" });
  if (!response.ok) throw new Error("Could not load demo snapshot");
  return normalizeOsState(await response.json());
}

async function loadOsState(): Promise<LoadResult> {
  try {
    if (STATIC_DEMO) {
      try {
        const cached = window.localStorage.getItem(DEMO_STORAGE_KEY);
        if (cached) return { ok: true, state: normalizeOsState(JSON.parse(cached)) };
      } catch {
        // ignore storage read errors
      }
      return { ok: true, state: await loadStaticSnapshot() };
    }
    const response = await fetch("/api/os", { cache: "no-store" });
    const body = await response.json();
    if (!response.ok || body?.error) throw new Error(body?.error || "Could not load the workspace");
    return { ok: true, state: normalizeOsState(body) };
  } catch (cause) {
    return { ok: false, error: cause instanceof Error ? cause.message : "Could not load the workspace" };
  }
}

async function applyStaticMutation(current: OsState, action: OsAction): Promise<{ next: OsState; result: OsMutationResult }> {
  const next: OsState = structuredClone(current);
  const act = action.action;

  if (isEngineAction(action)) return { next, result: applyEngineAction(next, action) };

  if (act === "approve_outreach" || act === "reject_outreach") {
    const id = action.payload.prospectId;
    const target = next.pipeline.prospects.find((p) => p.id === id);
    if (!target) return { next, result: { ok: false, message: "Prospect not found" } };
    target.outreachStatus = act === "approve_outreach" ? "sent" : "skipped";
    next.pipeline.summary.emailsAwaitingApproval = next.pipeline.prospects.filter((p) => p.outreachStatus === "awaiting_approval").length;
    if (act === "approve_outreach") next.pipeline.summary.emailsSent30d += 1;
    return {
      next,
      result: { ok: true, message: act === "approve_outreach" ? `Approved & staged email to ${target.company}` : `Skipped ${target.company}` },
    };
  }

  if (act === "merge_pr") {
    const client = next.clients.find((c) => c.slug === action.payload.clientSlug);
    const pr = client?.pullRequests.find((r) => r.id === action.payload.prId);
    if (!client || !pr) return { next, result: { ok: false, message: "Pull request not found" } };
    if (pr.status !== "merged") {
      pr.status = "merged";
      client.openPrs = Math.max(0, client.openPrs - 1);
      client.mergedPrs30d += 1;
      next.agency.openPrsAwaitingReview = Math.max(0, next.agency.openPrsAwaitingReview - 1);
      next.agency.totalMergedPrs90d += 1;
      next.scale.parallelAgents.unshift({
        id: `ag-${Date.now()}`,
        agent: "ops",
        client: client.name,
        task: `Human approved & merged ${pr.id}: ${pr.title}`,
        status: "completed",
        duration: "0m 04s",
        prsOpened: 0,
        timestamp: "Just now",
      });
    }
    return { next, result: { ok: true, message: `Merged ${pr.id} on ${client.name}` } };
  }

  if (act === "save_brain_file") {
    const file = next.brainFiles.find((f) => f.relativePath === action.payload.relativePath);
    if (file) {
      file.content = action.payload.content;
      file.updatedAt = new Date().toISOString();
      file.sizeBytes = new TextEncoder().encode(action.payload.content).length;
    }
    return { next, result: { ok: true, message: `Saved ${action.payload.relativePath} in interactive demo` } };
  }

  if (act === "toggle_autopilot") {
    const client = next.clients.find((c) => c.slug === action.payload.clientSlug);
    if (!client) return { next, result: { ok: false, message: "Client not found" } };
    client.autopilotEnabled = action.payload.enabled;
    return { next, result: { ok: true, message: `${client.name} autopilot ${client.autopilotEnabled ? "enabled" : "paused"}` } };
  }

  if (act === "run_autopilot_sweep") {
    next.scale.parallelAgents.unshift({
      id: `ag-${Date.now()}`,
      agent: "ops",
      client: "All Active Clients",
      task: "Manual parallel sweep: verified robots.txt, AI citations & commit pricing sync across 7 repos",
      status: "completed",
      duration: "1m 19s",
      prsOpened: 0,
      timestamp: "Just now",
    });
    return { next, result: { ok: true, message: "Parallel autopilot sweep logged across all active clients" } };
  }

  if (act === "save_api_config") {
    return { next, result: { ok: true, message: "Preview mode — clone the repo locally to store real API keys in .env" } };
  }

  if (act === "test_api") {
    const target = next.integrations.find((i) => i.id === action.payload.id);
    return {
      next,
      result: {
        ok: true,
        message: target
          ? `${target.name} is running cleanly in demo fallback mode — clone locally to plug in live keys`
          : "Integration check complete",
      },
    };
  }

  if (act === "demo_seed") {
    const fresh = await loadStaticSnapshot();
    return { next: fresh, result: { ok: true, message: "Restored full 7-client demo dataset" } };
  }

  if (act === "demo_reset") {
    next.agency = {
      ...next.agency,
      name: "My AI Business OS",
      tagline: "1 Shared Brain + 3 Lanes running inside Claude Code",
      mode: "blank",
      mrr: 0,
      mrrDeltaPct: 0,
      activeClients: 0,
      operatorHoursPerWeek: 0,
      avgMarginPct: 0,
      totalMergedPrs90d: 0,
      openPrsAwaitingReview: 0,
      totalAiCitationsTracked: 0,
      aiCitationLift90dPct: 0,
      googleClicks90d: 0,
      googleClicksDeltaPct: 0,
      monthlyHistory: [],
      aiEngineBreakdown: [],
    };
    next.pipeline = {
      summary: {
        prospectsQualified: 0,
        teardownsGenerated: 0,
        emailsAwaitingApproval: 0,
        emailsSent30d: 0,
        replyRatePct: 0,
        callsBooked30d: 0,
        pipelineValueMonthly: 0,
        inboundPostsPublished: 0,
      },
      funnel: [],
      prospects: [],
      inboundPosts: [],
    };
    next.clients = [];
    next.scale = {
      founderBrief: {
        date: next.scale.founderBrief.date,
        estimatedReviewMinutes: 0,
        headline: "Fresh workspace ready. Edit brain/ files or run /prospect in Claude Code to start.",
        urgentAttention: [],
        winsReadyForCaseStudy: [],
      },
      parallelAgents: [],
      monthlyReports: [],
      compoundingLoop: [],
      ...emptyScaleEngines(),
    };
    return { next, result: { ok: true, message: "Reset workspace to clean starter state" } };
  }

  return { next, result: { ok: true, message: "Done" } };
}

/** How long after one of our own writes a file-change event is treated as an echo of it. */
const OWN_WRITE_WINDOW_MS = 1500;

export function OsDataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<OsState | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<string | null>(null);
  const [live, setLive] = useState(STATIC_DEMO);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [pending, setPending] = useState<ReadonlySet<string>>(new Set());
  const ownWriteAt = useRef(0);
  const stateRef = useRef<OsState | null>(null);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const apply = useCallback((result: LoadResult) => {
    if (result.ok) {
      setState(result.state);
      setStatus("ready");
      setError(null);
    } else {
      setError(result.error);
      setStatus((current) => (current === "ready" ? "ready" : "error"));
    }
  }, []);

  const refresh = useCallback(async () => apply(await loadOsState()), [apply]);

  useEffect(() => {
    let cancelled = false;
    void loadOsState().then((result) => {
      if (!cancelled) apply(result);
    });
    return () => {
      cancelled = true;
    };
  }, [apply]);

  useEffect(() => {
    if (STATIC_DEMO) {
      setLive(true);
      return;
    }
    const source = new EventSource("/api/events");
    const onOpen = () => setLive(true);
    const onError = () => setLive(false);
    const onChange = (event: MessageEvent) => {
      if (Date.now() - ownWriteAt.current < OWN_WRITE_WINDOW_MS) return;
      let file = "workspace";
      try {
        const data = JSON.parse(event.data) as { folder?: string; filename?: string };
        file = data.filename && data.filename !== "workspace" ? `${data.folder}/${data.filename}` : `${data.folder ?? "workspace"}/`;
      } catch {
        // keep generic label
      }
      setLastSync(file);
      void refresh();
      toast.info("Synced live change from Claude Code", { id: "os-live-sync", description: file, duration: 3500 });
    };
    source.addEventListener("open", onOpen);
    source.addEventListener("connected", onOpen);
    source.addEventListener("error", onError);
    source.addEventListener("file-changed", onChange);
    return () => {
      source.removeEventListener("open", onOpen);
      source.removeEventListener("connected", onOpen);
      source.removeEventListener("error", onError);
      source.removeEventListener("file-changed", onChange);
      source.close();
    };
  }, [refresh]);

  const run = useCallback<OsDataValue["run"]>(async (action, key, options) => {
    const pendingKey = key ?? action.action;
    setPending((current) => new Set(current).add(pendingKey));
    ownWriteAt.current = Date.now();
    try {
      if (STATIC_DEMO && stateRef.current) {
        const { next, result } = await applyStaticMutation(stateRef.current, action);
        setState(next);
        try {
          window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore storage quota
        }
        if (!options?.quiet) {
          if (result.ok) toast.success(result.message);
          else toast.error(result.message);
        }
        return result;
      }

      const response = await fetch("/api/os", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: action.action, payload: action.payload ?? {} }),
      });
      const body = await response.json();
      ownWriteAt.current = Date.now();
      if (body?.state) setState(normalizeOsState(body.state));
      if (!response.ok || body?.error) {
        const message = body?.error || "That action did not go through";
        toast.error("Action failed", { description: message });
        return { ok: false, message };
      }
      const result: OsMutationResult = { ok: body?.ok !== false, message: String(body?.message ?? "Done") };
      if (!options?.quiet) {
        if (result.ok) toast.success(result.message);
        else toast.error(result.message);
      }
      return result;
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Network error";
      toast.error("Action failed", { description: message });
      return { ok: false, message };
    } finally {
      setPending((current) => {
        const next = new Set(current);
        next.delete(pendingKey);
        return next;
      });
    }
  }, []);

  const value = useMemo<OsDataValue>(
    () => ({
      state,
      status,
      error,
      live,
      lastSync,
      pending,
      isPending: (key) => pending.has(key),
      run,
      refresh,
    }),
    [state, status, error, live, lastSync, pending, run, refresh],
  );

  return <OsDataContext.Provider value={value}>{children}</OsDataContext.Provider>;
}

export function useOsData() {
  const value = useContext(OsDataContext);
  if (!value) throw new Error("useOsData must be used inside OsDataProvider");
  return value;
}

/** The loaded workspace. Only call under the shell, which renders workspaces once the state is ready. */
export function useOs() {
  const { state, ...rest } = useOsData();
  if (!state) throw new Error("useOs must be used after the workspace has loaded");
  return { ...rest, state };
}
