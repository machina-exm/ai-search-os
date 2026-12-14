import type { AgentRun, Client, EngineAction, OsMutationResult, Scale } from "@/lib/os-types";

/**
 * The mutations of the two growth engines (AEO articles + 30-day blitz, and
 * backlinks), written once as plain functions over workspace state.
 *
 * Two adapters call in: `os-store.ts` loads `clients.json` and `scale.json`,
 * applies the action and writes them back; the static demo in `os-data.tsx`
 * applies it to its in-memory copy. Neither holds any engine logic of its
 * own, so local mode and the hosted demo cannot drift apart.
 *
 * `applyEngineAction` edits the state it is handed and reports what happened.
 * A result with `ok: false` means nothing was changed.
 */

export interface EngineState {
  clients: Client[];
  scale: Scale;
}

const ENGINE_ACTIONS: ReadonlySet<string> = new Set<EngineAction["action"]>([
  "run_antislop_pass",
  "approve_linkdr_order",
  "approve_link_outreach",
  "skip_link_outreach",
  "trigger_freshness_refresh",
]);

export function isEngineAction(action: { action: string }): action is EngineAction {
  return ENGINE_ACTIONS.has(action.action);
}

/** A clean draft scores at least this after the anti-slop pass. */
const CLEAN_SCORE_FLOOR = 97;
/** Roughly how many filler words one removed tell takes with it. */
const WORDS_PER_TELL = 14;
const MIN_WORDS = 850;

const fail = (message: string): OsMutationResult => ({ ok: false, message });
const done = (message: string): OsMutationResult => ({ ok: true, message });

function logRun(state: EngineState, run: Pick<AgentRun, "agent" | "client" | "task" | "duration" | "prsOpened">) {
  state.scale.parallelAgents ??= [];
  state.scale.parallelAgents.unshift({ id: `ag-${Date.now()}`, status: "completed", timestamp: "Just now", ...run });
}

export function applyEngineAction(state: EngineState, action: EngineAction): OsMutationResult {
  if (action.action === "trigger_freshness_refresh") return refreshPage(state, action.payload.pageId);

  const client = state.clients.find((candidate) => candidate.slug === action.payload.clientSlug);
  if (!client) return fail("Client not found");

  switch (action.action) {
    case "run_antislop_pass":
      return runAntiSlopPass(state, client, action.payload.articleId);
    case "approve_linkdr_order":
      return approveLinkdrOrder(state, client, action.payload.orderId);
    case "approve_link_outreach":
      return decideOutreach(state, client, action.payload.prospectId, true);
    case "skip_link_outreach":
      return decideOutreach(state, client, action.payload.prospectId, false);
  }
}

/** Clears every AI tell from a draft, which makes it ready for its pull request. */
function runAntiSlopPass(state: EngineState, client: Client, articleId: string): OsMutationResult {
  const article = client.articleEngine?.articles?.find((candidate) => candidate.id === articleId);
  if (!article) return fail("Article not found");
  const removed = article.slopTellsFound;
  if (removed === 0) return done(`${article.route} is already clean`);

  article.slopTellsFound = 0;
  article.slopTellSamples = [];
  article.antiSlopScore = Math.max(article.antiSlopScore, CLEAN_SCORE_FLOOR + (article.title.length % 3));
  article.wordCount = Math.max(MIN_WORDS, article.wordCount - removed * WORDS_PER_TELL);
  // A buried answer and sections that lean on each other are two of the twenty patterns.
  article.bluf40w = true;
  article.atomicSections = true;
  article.stage = "PR Ready";

  logRun(state, {
    agent: "qa",
    client: client.name,
    task: `Anti-slop pass on ${article.route}: ${removed} AI tells removed, ${article.antiSlopScore}/100, ready for its pull request`,
    duration: "0m 41s",
    prsOpened: 0,
  });
  return done(`Removed ${removed} AI tells from ${article.route}. Now ${article.antiSlopScore}/100 and PR ready.`);
}

/** Records the human sign-off on a LinkDR order. Payment still happens in LinkDR's own checkout. */
function approveLinkdrOrder(state: EngineState, client: Client, orderId: string): OsMutationResult {
  const order = client.backlinks?.linkdrOrders?.find((candidate) => candidate.id === orderId);
  if (!order) return fail("LinkDR order not found");
  if (order.status !== "awaiting_approval") return done(`${order.id} was already approved`);

  order.status = "ordered";
  order.placedNote = "Approved just now. Pay in the LinkDR checkout to start outreach. Nothing is charged from here";
  const price = `$${order.totalUsd.toLocaleString("en-US")}${order.billing === "monthly" ? "/mo" : ""}`;

  logRun(state, {
    agent: "ops",
    client: client.name,
    task: `Human approved LinkDR order ${order.id}: ${order.tierSummary} to ${order.targetPath} (${price}). Prefilled checkout ready, the card is only charged in the browser`,
    duration: "0m 03s",
    prsOpened: 0,
  });
  return done(`Approved ${order.id} for ${client.name}. The checkout link is ready and nothing was charged.`);
}

/** Stages an approved pitch, or cuts the prospect from the batch. */
function decideOutreach(state: EngineState, client: Client, prospectId: string, approve: boolean): OsMutationResult {
  const prospect = client.backlinks?.outreachBatch?.find((candidate) => candidate.id === prospectId);
  if (!prospect) return fail("Outreach prospect not found");
  if (!approve) {
    prospect.status = "cut";
    return done(`Skipped ${prospect.domain}. No email will be sent.`);
  }
  if (prospect.verdict !== "SEND") return fail(`${prospect.domain} did not pass the SEND gate`);

  prospect.status = "sent";
  logRun(state, {
    agent: "scout",
    client: client.name,
    task: `Link pitch to ${prospect.domain}${prospect.targetUrl} approved and staged as a Gmail draft (${prospect.relationship})`,
    duration: "0m 05s",
    prsOpened: 0,
  });
  return done(`Pitch to ${prospect.domain} approved and staged in Gmail.`);
}

/** Resets a money page's freshness clock and queues the refresh pull request. */
function refreshPage(state: EngineState, pageId: string): OsMutationResult {
  const page = state.scale.freshnessAndBlitz?.pages?.find((candidate) => candidate.id === pageId);
  if (!page) return fail("Money page not found");
  if (page.refreshQueued) return done(`A refresh for ${page.url} is already queued`);

  const age = page.freshnessDays;
  page.freshnessDays = 0;
  page.refreshQueued = true;
  page.lastRefreshNote = `Refresh PR queued at day ${age}`;

  // The same page can appear on the client's own screens: keep their clocks in step.
  const client = state.clients.find((candidate) => candidate.slug === page.slug);
  for (const article of client?.articleEngine?.articles ?? []) {
    if (article.route === page.url) article.freshnessDays = 0;
  }
  for (const blitz of client?.moneyPageBlitz ?? []) {
    if (blitz.targetUrl === page.url) blitz.freshnessDays = 0;
  }

  const window = state.scale.freshnessAndBlitz.freshWindowDays;
  logRun(state, {
    agent: "builder",
    client: page.client,
    task: `Freshness refresh queued for ${page.url} at day ${age} of ${window}: facts, prices and dates re-checked against the proof base`,
    duration: "1m 12s",
    prsOpened: 1,
  });
  return done(`Refresh queued for ${page.client} ${page.url}. Freshness clock reset to day 0.`);
}
