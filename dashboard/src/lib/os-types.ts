import type { ApiIntegrationStatus, BrainFile, WorkspaceNode } from "@/lib/os-store";

/**
 * Client-side shape of the live workspace state returned by `GET /api/os`.
 * Mirrors the JSON files in `../data` (agency, pipeline, clients, scale) plus
 * the brain files, folder tree and integration status the server derives.
 *
 * Every list is optional-safe at the call sites: a blank workspace
 * (`demo_reset`) ships empty arrays and zeroed numbers.
 */

export type { ApiIntegrationStatus, BrainFile, WorkspaceNode };

export interface MonthPoint {
  month: string;
  mrr: number;
  lastYearMrr: number;
  googleClicks: number;
  aiCitations: number;
  mergedPrs: number;
}

export interface AgencyEngine {
  engine: string;
  clientShare: number;
  competitorTop: number;
  promptsTracked: number;
  citationsThisMonth: number;
  deltaPct: number;
}

export interface Agency {
  name: string;
  tagline: string;
  operator: string;
  mode: "demo" | "blank" | string;
  currency: string;
  mrr: number;
  mrrDeltaPct: number;
  activeClients: number;
  capacityMaxClients: number;
  operatorHoursPerWeek: number;
  avgMarginPct: number;
  totalMergedPrs90d: number;
  openPrsAwaitingReview: number;
  totalAiCitationsTracked: number;
  aiCitationLift90dPct: number;
  googleClicks90d: number;
  googleClicksDeltaPct: number;
  monthlyHistory: MonthPoint[];
  aiEngineBreakdown: AgencyEngine[];
}

export type OutreachStatus = "awaiting_approval" | "sent" | "sent_replied" | "call_booked" | "skipped";

export interface Prospect {
  id: string;
  company: string;
  domain: string;
  category: string;
  icpScore: number;
  estimatedRetainer: number;
  contactName: string;
  contactRole: string;
  contactEmail: string;
  googleScore: number;
  aiVisibilityScore: number;
  competitorCitingInstead: string[];
  fatalBlockers: string[];
  topMissedPrompts: string[];
  outreachStatus: OutreachStatus | string;
  emailSubject: string;
  emailBody: string;
  createdAt: string;
}

export interface FunnelStage {
  stage: string;
  count: number;
  conversionPct: number;
}

export interface InboundPost {
  id: string;
  channel: string;
  title: string;
  sourceClientWin: string;
  status: "published" | "ready_to_publish" | string;
  impressions: number;
  inboundLeads: number;
  publishedAt: string;
}

export interface Pipeline {
  summary: {
    prospectsQualified: number;
    teardownsGenerated: number;
    emailsAwaitingApproval: number;
    emailsSent30d: number;
    replyRatePct: number;
    callsBooked30d: number;
    pipelineValueMonthly: number;
    inboundPostsPublished: number;
  };
  funnel: FunnelStage[];
  prospects: Prospect[];
  inboundPosts: InboundPost[];
}

export interface ClientEngine {
  engine: string;
  share: number;
  topCompetitor: string;
  competitorShare: number;
  citations: number;
}

export interface TrendPoint {
  week: string;
  clicks: number;
  citations: number;
}

export interface TechCheck {
  check: string;
  status: "pass" | "warning" | "fail" | string;
  detail: string;
}

export interface ProofCard {
  id: string;
  title: string;
  metric: string;
  source: string;
  syncedPages: number;
  verified: boolean;
}

export interface MissedPrompt {
  prompt: string;
  enginesMissing: string[];
  topCited: string;
  monthlyDemand: number;
  action: string;
}

export interface ContentItem {
  title: string;
  route: string;
  type: string;
  directAnswer40w: boolean;
  antiSlopScore: number;
  chartsAttached: boolean;
  proofCardsUsed: number;
  status: "pr_open" | "merged" | "qa_review" | string;
}

export interface InternalLink {
  targetPage: string;
  currentInbound: number;
  recommendedAdditions: number;
  status: "healthy" | "pr_queued" | "needs_links" | string;
}

export interface OffpageItem {
  channel: string;
  target: string;
  rankSignal: string;
  draftSummary: string;
  status: "ready_to_post" | "posted" | "in_progress" | string;
}

export interface StrikingItem {
  keyword: string;
  url: string;
  position: number;
  impressions: number;
  ctr: number;
  projectedClickLift: number;
  action: string;
}

export interface PullRequest {
  id: string;
  title: string;
  branch: string;
  category: string;
  filesChanged: number;
  additions: number;
  deletions: number;
  status: "open" | "merged" | string;
  createdAt: string;
  summary: string;
  diff: string;
}

/* --------------------------------------------- Engine A: articles and blitz */

/** Where an article sits in the four-step pipeline. "PR Ready" is clean and waiting for its pull request. */
export type ArticleStage = "Fan-Out" | "Proof Grounded" | "AEO Draft" | "Anti-Slop QA" | "PR Ready" | "PR Pushed";

export interface ArticleItem {
  id: string;
  title: string;
  route: string;
  kind: "Article" | "Money Page" | string;
  /** The buyer prompt the query fan-out started from. */
  buyerPrompt: string;
  /** Sub-questions the prompt splits into, and how many the page answers. */
  fanOutQueries: number;
  fanOutCovered: number;
  fanOutSample: string[];
  stage: ArticleStage | string;
  wordCount: number;
  /** The direct answer sits in the first 40 words (bottom line up front). */
  bluf40w: boolean;
  /** Every section stands on its own when an AI engine quotes it out of context. */
  atomicSections: boolean;
  questionH2Count: number;
  comparisonTables: number;
  proofCardsUsed: number;
  /** AI writing tells still in the draft. 0 after the 20-pattern anti-slop pass. */
  slopTellsFound: number;
  slopTellSamples: string[];
  antiSlopScore: number;
  /** Days since the live page last changed. 0 for pages not published yet. */
  freshnessDays: number;
  schema: string[];
  internalLinksAdded: number;
  prId: string | null;
  distributionChannels: string[];
}

export interface ArticleEngine {
  articles: ArticleItem[];
}

export interface RankPoint {
  day: number;
  label: string;
  rank: number;
  projected: boolean;
}

export interface ConsensusChannel {
  channel: string;
  status: "live" | "queued" | string;
}

export interface MoneyPageBlitz {
  id: string;
  targetUrl: string;
  keyword: string;
  monthlySearches: number;
  startRank: number;
  currentRank: number;
  goalRank: number;
  goal: string;
  day: number;
  totalDays: number;
  trajectory: RankPoint[];
  internalLinksAdded: number;
  backlinksPointed: number;
  freshnessDays: number;
  lastUpdateNote: string;
  consensusChannels: ConsensusChannel[];
  status: "on_track" | "goal_reached" | string;
}

/* ----------------------------------------------------- Engine B: backlinks */

export interface BacklinkSummary {
  liveReferringDomains: number;
  dofollowAdded90d: number;
  monthlyLinkdrBudgetUsd: number;
  avgDr: number;
  outreachReplyRatePct: number;
}

export interface LinkdrTierLine {
  tier: string;
  qty: number;
  unitUsd: number;
}

export interface AnchorShare {
  label: string;
  pct: number;
}

export type LinkdrOrderStatus = "awaiting_approval" | "ordered" | "live";

export interface LinkdrOrder {
  id: string;
  /** Full URL of the one money page every link in the order points at. */
  targetUrl: string;
  targetPath: string;
  targetKeyword: string;
  tiers: LinkdrTierLine[];
  tierSummary: string;
  linkCount: number;
  billing: "monthly" | "once" | string;
  subtotalUsd: number;
  discountUsd: number;
  totalUsd: number;
  anchorStrategy: string;
  anchorMix: AnchorShare[];
  trafficFloor: string;
  rationale: string;
  status: LinkdrOrderStatus | string;
  linksLive: number;
  /** When the order was paid on linkdr.com. Missing while it is only approved. */
  paidAt?: string;
  placedNote?: string;
  /** Prefilled linkdr.com checkout. The card is only ever charged there, by a person. */
  checkoutUrl: string;
}

export type OutreachVerdict = "SEND" | "CUT";

export interface LinkProspect {
  id: string;
  domain: string;
  /** The exact page that already ranks: a /blog, /guides, /docs or listicle URL, never a homepage. */
  targetUrl: string;
  pageTitle: string;
  monthlyVisits: number;
  dr: number;
  verdict: OutreachVerdict | string;
  verdictReason: string;
  relationship: "Partner" | "Customer" | "Cold Editor" | string;
  contact: string;
  /** The step on their page the client's product actually solves. */
  fitStep: string;
  emailSubject: string;
  emailBody: string;
  status: "awaiting_approval" | "sent" | "cut" | string;
}

export interface Backlinks {
  summary: BacklinkSummary;
  linkdrOrders: LinkdrOrder[];
  outreachBatch: LinkProspect[];
}

export interface Client {
  slug: string;
  name: string;
  domain: string;
  category: string;
  tier: string;
  mrr: number;
  healthScore: number;
  aiCitationShare: number;
  aiCitationDelta: number;
  googleClicks30d: number;
  googleClicksDelta: number;
  /** "demo" marks a fictional seed client whose domain belongs to someone else. Skills skip live checks and paid orders for it. */
  dataSource?: "demo" | "live";
  openPrs: number;
  mergedPrs30d: number;
  autopilotEnabled: boolean;
  lastAutopilotRun: string;
  engines: ClientEngine[];
  trend90d: TrendPoint[];
  techChecks: TechCheck[];
  proofCards: ProofCard[];
  missedPrompts: MissedPrompt[];
  contentPipeline: ContentItem[];
  internalLinks: InternalLink[];
  offpageQueue: OffpageItem[];
  strikingDistance: StrikingItem[];
  pullRequests: PullRequest[];
  articleEngine: ArticleEngine;
  moneyPageBlitz: MoneyPageBlitz[];
  backlinks: Backlinks;
}

export interface BriefItem {
  severity: "high" | "medium" | "low" | string;
  client: string;
  issue: string;
  action: string;
}

export interface AgentRun {
  id: string;
  agent: "ops" | "builder" | "qa" | "scout" | string;
  client: string;
  task: string;
  status: string;
  duration: string;
  prsOpened: number;
  timestamp: string;
}

export interface MonthlyReport {
  client: string;
  period: string;
  googleClicksChange: string;
  aiCitationsChange: string;
  mergedPrs: number;
  topWin: string;
  status: "sent" | "ready_to_send" | string;
}

export interface CompoundingEvent {
  id: string;
  type: "sop_upgrade" | "proof_to_lane1" | string;
  date: string;
  trigger: string;
  permanentChange: string;
  impact: string;
}

export interface VelocityPoint {
  month: string;
  /** Vetted editorial links ordered through LinkDR. */
  linkdr: number;
  /** Links earned through honest outreach. */
  earned: number;
}

export interface BudgetAllocation {
  client: string;
  slug: string;
  tier: string;
  monthlyBudgetUsd: number;
  linksPerMonth: number;
  tierMix: string;
  targetPage: string;
}

export interface BacklinkScaling {
  totalMonthlyBudgetUsd: number;
  linksOrderedPerMonth: number;
  outreachLinksEarnedPerMonth: number;
  velocity: VelocityPoint[];
  allocation: BudgetAllocation[];
}

export interface FreshnessPage {
  id: string;
  client: string;
  slug: string;
  url: string;
  keyword: string;
  freshnessDays: number;
  chatgptCitations30d: number;
  refreshQueued: boolean;
  lastRefreshNote: string;
}

export interface BlitzRollup {
  id: string;
  client: string;
  slug: string;
  targetUrl: string;
  keyword: string;
  startRank: number;
  currentRank: number;
  goalRank: number;
  day: number;
  totalDays: number;
  status: string;
}

export interface FreshnessAndBlitz {
  /** AI engines favour pages changed inside this window. */
  freshWindowDays: number;
  /** Autopilot flags a page for refresh from this day on. */
  warnAtDays: number;
  pages: FreshnessPage[];
  blitzes: BlitzRollup[];
}

export interface Scale {
  founderBrief: {
    date: string;
    estimatedReviewMinutes: number;
    headline: string;
    urgentAttention: BriefItem[];
    winsReadyForCaseStudy: string[];
  };
  parallelAgents: AgentRun[];
  monthlyReports: MonthlyReport[];
  compoundingLoop: CompoundingEvent[];
  backlinkScaling: BacklinkScaling;
  freshnessAndBlitz: FreshnessAndBlitz;
}

export interface OsState {
  loadedAt: string;
  workspacePath: string;
  agency: Agency;
  pipeline: Pipeline;
  clients: Client[];
  scale: Scale;
  brainFiles: BrainFile[];
  workspaceTree: WorkspaceNode[];
  integrations: ApiIntegrationStatus[];
}

/** Mutations of the article, blitz and backlink engines. Applied by `applyEngineAction` in `os-engines.ts`. */
export type EngineAction =
  | { action: "run_antislop_pass"; payload: { clientSlug: string; articleId: string } }
  | { action: "approve_linkdr_order"; payload: { clientSlug: string; orderId: string } }
  | { action: "approve_link_outreach"; payload: { clientSlug: string; prospectId: string } }
  | { action: "skip_link_outreach"; payload: { clientSlug: string; prospectId: string } }
  | { action: "trigger_freshness_refresh"; payload: { pageId: string } };

/** Every mutation `POST /api/os` understands, with its payload. */
export type OsAction =
  | { action: "approve_outreach"; payload: { prospectId: string } }
  | { action: "reject_outreach"; payload: { prospectId: string } }
  | { action: "merge_pr"; payload: { clientSlug: string; prId: string } }
  | { action: "save_brain_file"; payload: { relativePath: string; content: string } }
  | { action: "toggle_autopilot"; payload: { clientSlug: string; enabled: boolean } }
  | { action: "run_autopilot_sweep"; payload?: Record<string, never> }
  | EngineAction
  | { action: "save_api_config"; payload: { env: Record<string, string> } }
  | { action: "test_api"; payload: { id: string } }
  | { action: "demo_seed"; payload?: Record<string, never> }
  | { action: "demo_reset"; payload?: Record<string, never> };

export interface OsMutationResult {
  ok: boolean;
  message: string;
}

/** The agency-wide engine rollups of a workspace with no clients yet. */
export function emptyScaleEngines(): Pick<Scale, "backlinkScaling" | "freshnessAndBlitz"> {
  return {
    backlinkScaling: { totalMonthlyBudgetUsd: 0, linksOrderedPerMonth: 0, outreachLinksEarnedPerMonth: 0, velocity: [], allocation: [] },
    freshnessAndBlitz: { freshWindowDays: 30, warnAtDays: 25, pages: [], blitzes: [] },
  };
}

/**
 * Fills the gaps of a partial or blank workspace so every screen can render
 * without null checks: missing lists become empty, missing numbers zero.
 */
export function normalizeOsState(raw: Partial<OsState> | null | undefined): OsState {
  const agency = (raw?.agency ?? {}) as Partial<Agency>;
  const pipeline = (raw?.pipeline ?? {}) as Partial<Pipeline>;
  const scale = (raw?.scale ?? {}) as Partial<Scale>;
  const brief = (scale.founderBrief ?? {}) as Partial<Scale["founderBrief"]>;
  const emptyEngines = emptyScaleEngines();
  const backlinkScaling = (scale.backlinkScaling ?? {}) as Partial<BacklinkScaling>;
  const freshness = (scale.freshnessAndBlitz ?? {}) as Partial<FreshnessAndBlitz>;

  return {
    loadedAt: raw?.loadedAt ?? "",
    workspacePath: raw?.workspacePath ?? "",
    agency: {
      name: agency.name ?? "AI Search OS",
      tagline: agency.tagline ?? "",
      operator: agency.operator ?? "",
      mode: agency.mode ?? "demo",
      currency: agency.currency ?? "USD",
      mrr: agency.mrr ?? 0,
      mrrDeltaPct: agency.mrrDeltaPct ?? 0,
      activeClients: agency.activeClients ?? 0,
      capacityMaxClients: agency.capacityMaxClients ?? 20,
      operatorHoursPerWeek: agency.operatorHoursPerWeek ?? 0,
      avgMarginPct: agency.avgMarginPct ?? 0,
      totalMergedPrs90d: agency.totalMergedPrs90d ?? 0,
      openPrsAwaitingReview: agency.openPrsAwaitingReview ?? 0,
      totalAiCitationsTracked: agency.totalAiCitationsTracked ?? 0,
      aiCitationLift90dPct: agency.aiCitationLift90dPct ?? 0,
      googleClicks90d: agency.googleClicks90d ?? 0,
      googleClicksDeltaPct: agency.googleClicksDeltaPct ?? 0,
      monthlyHistory: agency.monthlyHistory ?? [],
      aiEngineBreakdown: agency.aiEngineBreakdown ?? [],
    },
    pipeline: {
      summary: {
        prospectsQualified: pipeline.summary?.prospectsQualified ?? 0,
        teardownsGenerated: pipeline.summary?.teardownsGenerated ?? 0,
        emailsAwaitingApproval: pipeline.summary?.emailsAwaitingApproval ?? 0,
        emailsSent30d: pipeline.summary?.emailsSent30d ?? 0,
        replyRatePct: pipeline.summary?.replyRatePct ?? 0,
        callsBooked30d: pipeline.summary?.callsBooked30d ?? 0,
        pipelineValueMonthly: pipeline.summary?.pipelineValueMonthly ?? 0,
        inboundPostsPublished: pipeline.summary?.inboundPostsPublished ?? 0,
      },
      funnel: pipeline.funnel ?? [],
      prospects: pipeline.prospects ?? [],
      inboundPosts: pipeline.inboundPosts ?? [],
    },
    clients: (raw?.clients ?? []).map((client) => ({
      ...client,
      engines: client.engines ?? [],
      trend90d: client.trend90d ?? [],
      techChecks: client.techChecks ?? [],
      proofCards: client.proofCards ?? [],
      missedPrompts: client.missedPrompts ?? [],
      contentPipeline: client.contentPipeline ?? [],
      internalLinks: client.internalLinks ?? [],
      offpageQueue: client.offpageQueue ?? [],
      strikingDistance: client.strikingDistance ?? [],
      pullRequests: client.pullRequests ?? [],
      articleEngine: { articles: client.articleEngine?.articles ?? [] },
      moneyPageBlitz: client.moneyPageBlitz ?? [],
      backlinks: {
        summary: {
          liveReferringDomains: client.backlinks?.summary?.liveReferringDomains ?? 0,
          dofollowAdded90d: client.backlinks?.summary?.dofollowAdded90d ?? 0,
          monthlyLinkdrBudgetUsd: client.backlinks?.summary?.monthlyLinkdrBudgetUsd ?? 0,
          avgDr: client.backlinks?.summary?.avgDr ?? 0,
          outreachReplyRatePct: client.backlinks?.summary?.outreachReplyRatePct ?? 0,
        },
        linkdrOrders: client.backlinks?.linkdrOrders ?? [],
        outreachBatch: client.backlinks?.outreachBatch ?? [],
      },
    })),
    scale: {
      founderBrief: {
        date: brief.date ?? "",
        estimatedReviewMinutes: brief.estimatedReviewMinutes ?? 0,
        headline: brief.headline ?? "",
        urgentAttention: brief.urgentAttention ?? [],
        winsReadyForCaseStudy: brief.winsReadyForCaseStudy ?? [],
      },
      parallelAgents: scale.parallelAgents ?? [],
      monthlyReports: scale.monthlyReports ?? [],
      compoundingLoop: scale.compoundingLoop ?? [],
      backlinkScaling: { ...emptyEngines.backlinkScaling, ...backlinkScaling },
      freshnessAndBlitz: { ...emptyEngines.freshnessAndBlitz, ...freshness },
    },
    brainFiles: raw?.brainFiles ?? [],
    workspaceTree: raw?.workspaceTree ?? [],
    integrations: raw?.integrations ?? [],
  };
}
