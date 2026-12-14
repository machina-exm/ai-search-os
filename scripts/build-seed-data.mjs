import fs from "node:fs";
import path from "node:path";

import { clientEngines, scaleEngines } from "./seed/engines.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const DATA_DIR = path.join(ROOT, "data");
const SEED_DIR = path.join(DATA_DIR, "demo-seed");
const CLIENTS_DIR = path.join(ROOT, "clients");

const AGENCY = {
  name: "RankSignal Studio",
  tagline: "AI Search Agency (Google SEO + AI Engine Citations)",
  operator: "Solo Founder + Claude Code OS",
  mode: "demo",
  currency: "USD",
  mrr: 55500,
  mrrDeltaPct: 18.4,
  activeClients: 7,
  capacityMaxClients: 20,
  operatorHoursPerWeek: 5.5,
  avgMarginPct: 86.8,
  totalMergedPrs90d: 148,
  openPrsAwaitingReview: 9,
  totalAiCitationsTracked: 1842,
  aiCitationLift90dPct: 164.2,
  googleClicks90d: 412800,
  googleClicksDeltaPct: 41.6,
  monthlyHistory: [
    { month: "Jan", mrr: 19500, lastYearMrr: 9000, googleClicks: 142000, aiCitations: 210, mergedPrs: 18 },
    { month: "Feb", mrr: 24000, lastYearMrr: 11500, googleClicks: 158000, aiCitations: 295, mergedPrs: 24 },
    { month: "Mar", mrr: 28500, lastYearMrr: 13500, googleClicks: 179000, aiCitations: 390, mergedPrs: 31 },
    { month: "Apr", mrr: 31500, lastYearMrr: 15000, googleClicks: 205000, aiCitations: 510, mergedPrs: 35 },
    { month: "May", mrr: 36000, lastYearMrr: 16500, googleClicks: 234000, aiCitations: 645, mergedPrs: 42 },
    { month: "Jun", mrr: 39000, lastYearMrr: 18000, googleClicks: 261000, aiCitations: 780, mergedPrs: 46 },
    { month: "Jul", mrr: 43500, lastYearMrr: 19500, googleClicks: 289000, aiCitations: 940, mergedPrs: 51 },
    { month: "Aug", mrr: 43500, lastYearMrr: 21000, googleClicks: 318000, aiCitations: 1120, mergedPrs: 49 },
    { month: "Sep", mrr: 48000, lastYearMrr: 22500, googleClicks: 344000, aiCitations: 1310, mergedPrs: 54 },
    { month: "Oct", mrr: 48000, lastYearMrr: 24000, googleClicks: 368000, aiCitations: 1495, mergedPrs: 58 },
    { month: "Nov", mrr: 51000, lastYearMrr: 25500, googleClicks: 391000, aiCitations: 1680, mergedPrs: 61 },
    { month: "Dec", mrr: 55500, lastYearMrr: 27000, googleClicks: 412800, aiCitations: 1842, mergedPrs: 66 },
  ],
  aiEngineBreakdown: [
    { engine: "ChatGPT", clientShare: 38, competitorTop: 29, promptsTracked: 620, citationsThisMonth: 694, deltaPct: 24.1 },
    { engine: "Perplexity", clientShare: 46, competitorTop: 24, promptsTracked: 540, citationsThisMonth: 518, deltaPct: 31.8 },
    { engine: "Google AI Overviews", clientShare: 33, competitorTop: 31, promptsTracked: 680, citationsThisMonth: 342, deltaPct: 19.4 },
    { engine: "Claude", clientShare: 29, competitorTop: 22, promptsTracked: 410, citationsThisMonth: 168, deltaPct: 27.6 },
    { engine: "Gemini", clientShare: 31, competitorTop: 26, promptsTracked: 450, citationsThisMonth: 120, deltaPct: 15.2 },
  ],
};

const PIPELINE = {
  summary: {
    prospectsQualified: 42,
    teardownsGenerated: 28,
    emailsAwaitingApproval: 4,
    emailsSent30d: 24,
    replyRatePct: 37.5,
    callsBooked30d: 9,
    pipelineValueMonthly: 58500,
    inboundPostsPublished: 12,
  },
  funnel: [
    { stage: "ICP Qualified", count: 42, conversionPct: 100 },
    { stage: "Teardown Built", count: 28, conversionPct: 66.7 },
    { stage: "Outreach Approved", count: 24, conversionPct: 57.1 },
    { stage: "Positive Replies", count: 9, conversionPct: 37.5 },
    { stage: "Calls Booked", count: 7, conversionPct: 29.2 },
    { stage: "Closed Retainers", count: 3, conversionPct: 12.5 },
  ],
  prospects: [
    {
      id: "pros-01",
      company: "TraceGrid",
      domain: "tracegrid.io",
      category: "Distributed Tracing SaaS",
      icpScore: 96,
      estimatedRetainer: 7500,
      contactName: "Maya Lin",
      contactRole: "VP of Marketing",
      contactEmail: "maya@tracegrid.io",
      googleScore: 48,
      aiVisibilityScore: 14,
      competitorCitingInstead: ["Datadog", "Honeycomb", "Grafana Tempo"],
      fatalBlockers: [
        "robots.txt blocks PerplexityBot and GPTBot on /docs and /blog",
        "Zero /vs/ comparison pages for top 6 competitor switching queries",
        "44% of blog posts bury the answer below 300 words of intro filler",
      ],
      topMissedPrompts: [
        "Best OpenTelemetry tracing tool for Kubernetes teams under 50 engineers",
        "Datadog APM alternative with predictable ingest pricing",
        "Low-overhead distributed tracing comparison 2026",
      ],
      outreachStatus: "awaiting_approval",
      emailSubject: "TraceGrid isn't showing up in ChatGPT or Perplexity (quick 3-point fix)",
      emailBody:
        "Maya — ran a quick visibility check across 25 OpenTelemetry buying prompts in Google, ChatGPT, and Perplexity.\n\nHoneycomb and Datadog get cited in 19 of 25 answers. TraceGrid appears in 2, mostly because robots.txt currently blocks PerplexityBot and GPTBot from reading /docs, and you have no /vs/ pricing breakdown pages.\n\nPut together a 1-page breakdown showing the exact crawler lines and the 4 highest-intent pages we'd ship as PRs in week 1. Want me to send the link over?",
      createdAt: "2026-12-14T08:15:00Z",
    },
    {
      id: "pros-02",
      company: "PayLedger",
      domain: "payledger.com",
      category: "B2B Usage-Based Billing",
      icpScore: 93,
      estimatedRetainer: 12000,
      contactName: "Daniel Brooks",
      contactRole: "Co-founder & CEO",
      contactEmail: "daniel@payledger.com",
      googleScore: 61,
      aiVisibilityScore: 22,
      competitorCitingInstead: ["Stripe Billing", "Orb", "Metronome"],
      fatalBlockers: [
        "Pricing calculator renders client-side only — crawlers see empty shell",
        "14 high-intent articles stuck in Google positions 7–15 with weak titles",
        "Missing verified latency and billing accuracy benchmarks on landing pages",
      ],
      topMissedPrompts: [
        "Best usage-based billing engine for AI API companies",
        "Orb vs Metronome vs Stripe Billing cost at 50M events/mo",
        "How to implement real-time credit drawdown billing",
      ],
      outreachStatus: "awaiting_approval",
      emailSubject: "Why Orb gets cited instead of PayLedger on AI billing prompts",
      emailBody:
        "Daniel — checked how ChatGPT, Claude, and Google AI Overviews answer 'best usage-based billing for AI startups'.\n\nOrb and Metronome show up in 82% of answers while PayLedger is missing because your pricing page renders client-side and none of your comparison tables use plain HTML.\n\nWe mapped the 3 fixes + 5 comparison pages that would capture those queries as review-ready PRs. Happy to share the 1-page teardown if useful.",
      createdAt: "2026-12-14T07:40:00Z",
    },
    {
      id: "pros-03",
      company: "KeyVaultX",
      domain: "keyvaultx.dev",
      category: "Secrets Management for DevOps",
      icpScore: 91,
      estimatedRetainer: 7500,
      contactName: "Soren Patel",
      contactRole: "Head of Growth",
      contactEmail: "soren@keyvaultx.dev",
      googleScore: 54,
      aiVisibilityScore: 19,
      competitorCitingInstead: ["Doppler", "Infisical", "HashiCorp Vault"],
      fatalBlockers: [
        "Orphaned /pricing and /enterprise pages have fewer than 3 internal links",
        "No structured FAQ or comparison schema on core landing pages",
        "Zero presence in 11 high-ranking Reddit threads cited by Perplexity",
      ],
      topMissedPrompts: [
        "Doppler alternative that self-hosts cleanly in Kubernetes",
        "Best secrets manager for SOC 2 startups in 2026",
        "HashiCorp Vault vs modern developer secrets managers",
      ],
      outreachStatus: "awaiting_approval",
      emailSubject: "11 Reddit threads Perplexity cites for secrets managers (missing KeyVaultX)",
      emailBody:
        "Soren — pulled the exact source URLs Perplexity and ChatGPT cite when developers ask for a Doppler or HashiCorp Vault alternative.\n\n11 of the top cited pages are open Reddit threads plus 4 competitor /vs/ pages. Your /pricing page also only has 2 internal links pointing to it across 68 blog posts.\n\nBuilt a quick scorecard with the exact threads and link map. Want me to drop it here?",
      createdAt: "2026-12-13T21:10:00Z",
    },
    {
      id: "pros-04",
      company: "FormCraft AI",
      domain: "formcraft.co",
      category: "B2B Onboarding & Intake Forms",
      icpScore: 88,
      estimatedRetainer: 4500,
      contactName: "Claire Moreau",
      contactRole: "Founder",
      contactEmail: "claire@formcraft.co",
      googleScore: 67,
      aiVisibilityScore: 28,
      competitorCitingInstead: ["Typeform", "Tally", "Fillout"],
      fatalBlockers: [
        "Duplicate title tags across 19 template pages causing keyword cannibalization",
        "Missing seat-based pricing comparison vs Typeform Business",
      ],
      topMissedPrompts: [
        "Best Typeform alternative for B2B lead qualification",
        "Conditional intake forms with HubSpot + CRM sync",
      ],
      outreachStatus: "awaiting_approval",
      emailSubject: "Found 19 cannibalized template URLs on formcraft.co",
      emailBody:
        "Claire — quick heads-up from an automated crawl of formcraft.co: 19 of your B2B form template pages share nearly identical title tags, splitting clicks between positions 8 and 16 while Fillout takes the AI Overview slot.\n\nWe put together the exact merge/title map + the Typeform pricing comparison gap. Want me to send the breakdown over?",
      createdAt: "2026-12-13T18:20:00Z",
    },
    {
      id: "pros-05",
      company: "QueuePulse",
      domain: "queuepulse.io",
      category: "Background Jobs & Workflow Engine",
      icpScore: 94,
      estimatedRetainer: 7500,
      contactName: "Alex Rivera",
      contactRole: "CTO",
      contactEmail: "alex@queuepulse.io",
      googleScore: 59,
      aiVisibilityScore: 31,
      competitorCitingInstead: ["Inngest", "Trigger.dev", "Temporal"],
      fatalBlockers: [
        "Blog subdomain blog.queuepulse.io splits domain authority from main app",
        "No benchmark proof cards backing latency claims",
      ],
      topMissedPrompts: [
        "Temporal vs Inngest vs lightweight TypeScript job queues",
        "Best serverless background queue for Next.js",
      ],
      outreachStatus: "sent_replied",
      emailSubject: "Moving blog.queuepulse.io to /blog + the Temporal comparison gap",
      emailBody: "Sent Dec 11 — replied positively within 4 hours, discovery call booked for Tuesday 10:00 AM.",
      createdAt: "2026-12-11T14:00:00Z",
    },
    {
      id: "pros-06",
      company: "DocuParse",
      domain: "docuparse.ai",
      category: "Enterprise PDF & Invoice Extraction",
      icpScore: 90,
      estimatedRetainer: 7500,
      contactName: "Nadia Okafor",
      contactRole: "VP Growth",
      contactEmail: "nadia@docuparse.ai",
      googleScore: 63,
      aiVisibilityScore: 26,
      competitorCitingInstead: ["LlamaParse", "Reducto", "Unstructured"],
      fatalBlockers: [
        "Accuracy benchmark PDF trapped in unindexed download instead of HTML table",
        "Missing /vs/reducto and /vs/llamaparse routes",
      ],
      topMissedPrompts: [
        "Most accurate PDF table parser API for financial statements",
        "Reducto vs LlamaParse latency and cost benchmark",
      ],
      outreachStatus: "call_booked",
      emailSubject: "Your PDF benchmark is invisible to ChatGPT & Google",
      emailBody: "Sent Dec 10 — call booked for Wednesday 2:00 PM.",
      createdAt: "2026-12-10T11:30:00Z",
    },
    {
      id: "pros-07",
      company: "CloudCostly",
      domain: "cloudcostly.com",
      category: "AWS FinOps & Kubernetes Cost Control",
      icpScore: 89,
      estimatedRetainer: 7500,
      contactName: "Liam Vance",
      contactRole: "Founder",
      contactEmail: "liam@cloudcostly.com",
      googleScore: 52,
      aiVisibilityScore: 17,
      competitorCitingInstead: ["Vantage", "Cast AI", "Kubecost"],
      fatalBlockers: [
        "Zero /alternatives/ pages for Kubecost or Vantage",
        "Outdated 2024 AWS pricing numbers hurt trust in AI citations",
      ],
      topMissedPrompts: [
        "Best AWS FinOps tool for Kubernetes clusters",
        "Vantage vs Kubecost pricing comparison",
      ],
      outreachStatus: "sent",
      emailSubject: "Vantage owns 68% of AWS FinOps citations in Perplexity",
      emailBody: "Sent Dec 12 — follow-up scheduled in 3 days.",
      createdAt: "2026-12-12T09:15:00Z",
    },
    {
      id: "pros-08",
      company: "PulseMetric",
      domain: "pulsemetric.io",
      category: "SaaS Churn & Revenue Analytics",
      icpScore: 86,
      estimatedRetainer: 4500,
      contactName: "Hannah Park",
      contactRole: "Head of Marketing",
      contactEmail: "hannah@pulsemetric.io",
      googleScore: 71,
      aiVisibilityScore: 34,
      competitorCitingInstead: ["ChartMogul", "Baremetrics", "ProfitWell"],
      fatalBlockers: [
        "8 money posts dropped from pos 4 to pos 11 in last 60 days without refresh",
      ],
      topMissedPrompts: [
        "ChartMogul alternative with Stripe + Paddle sync",
      ],
      outreachStatus: "call_booked",
      emailSubject: "8 pages that slipped off page 1 on pulsemetric.io",
      emailBody: "Sent Dec 9 — call booked Thursday 11:30 AM.",
      createdAt: "2026-12-09T16:45:00Z",
    },
  ],
  inboundPosts: [
    {
      id: "inb-01",
      channel: "X / LinkedIn",
      title: "We audited 25 B2B SaaS sites: 64% accidentally block AI search crawlers in robots.txt",
      sourceClientWin: "Anonymized from StackPulse Day-1 teardown",
      status: "published",
      impressions: 48200,
      inboundLeads: 6,
      publishedAt: "2026-12-11",
    },
    {
      id: "inb-02",
      channel: "X / LinkedIn",
      title: "How moving 1 HTML pricing table above the fold jumped ChatGPT citations from 9% to 41%",
      sourceClientWin: "Anonymized from LedgerFlow Q4 sprint",
      status: "published",
      impressions: 71400,
      inboundLeads: 11,
      publishedAt: "2026-12-06",
    },
    {
      id: "inb-03",
      channel: "LinkedIn Article",
      title: "Why boring /vs/ pages with honest tradeoffs beat 50 generic blog posts in Perplexity",
      sourceClientWin: "Anonymized from RelayDesk comparison cluster",
      status: "ready_to_publish",
      impressions: 0,
      inboundLeads: 0,
      publishedAt: "Scheduled Dec 15",
    },
  ],
};

function makeClient({
  slug,
  name,
  domain,
  category,
  tier,
  mrr,
  healthScore,
  aiCitationShare,
  aiCitationDelta,
  googleClicks30d,
  googleClicksDelta,
  openPrs,
  mergedPrs30d,
  autopilotEnabled,
  lastAutopilotRun,
  engines,
  trend90d,
  techChecks,
  proofCards,
  missedPrompts,
  contentPipeline,
  internalLinks,
  offpageQueue,
  strikingDistance,
  pullRequests,
}) {
  return {
    slug,
    name,
    domain,
    category,
    tier,
    mrr,
    healthScore,
    aiCitationShare,
    aiCitationDelta,
    googleClicks30d,
    googleClicksDelta,
    openPrs,
    mergedPrs30d,
    autopilotEnabled,
    lastAutopilotRun,
    engines,
    trend90d,
    techChecks,
    proofCards,
    missedPrompts,
    contentPipeline,
    internalLinks,
    offpageQueue,
    strikingDistance,
    pullRequests,
    // Engine A (articles + 30-day blitz) and Engine B (backlinks), from scripts/seed/engines.mjs
    ...clientEngines(slug, { domain }),
  };
}

const CLIENTS = [
  makeClient({
    slug: "stackpulse",
    name: "StackPulse",
    domain: "stackpulse.io",
    category: "Cloud Observability & Uptime",
    tier: "Scale",
    mrr: 7500,
    healthScore: 94,
    aiCitationShare: 41.2,
    aiCitationDelta: 14.8,
    googleClicks30d: 84200,
    googleClicksDelta: 38.4,
    openPrs: 3,
    mergedPrs30d: 14,
    autopilotEnabled: true,
    lastAutopilotRun: "Today, 06:00 AM",
    engines: [
      { engine: "ChatGPT", share: 42, topCompetitor: "Datadog", competitorShare: 31, citations: 148 },
      { engine: "Perplexity", share: 51, topCompetitor: "Better Stack", competitorShare: 27, citations: 132 },
      { engine: "AI Overviews", share: 36, topCompetitor: "Datadog", competitorShare: 34, citations: 88 },
      { engine: "Claude", share: 39, topCompetitor: "Grafana", competitorShare: 26, citations: 64 },
      { engine: "Gemini", share: 38, topCompetitor: "New Relic", competitorShare: 29, citations: 52 },
    ],
    trend90d: [
      { week: "W1", clicks: 13800, citations: 112 },
      { week: "W2", clicks: 14600, citations: 134 },
      { week: "W3", clicks: 15900, citations: 168 },
      { week: "W4", clicks: 17100, citations: 205 },
      { week: "W5", clicks: 18400, citations: 249 },
      { week: "W6", clicks: 19600, citations: 301 },
      { week: "W7", clicks: 20800, citations: 356 },
      { week: "W8", clicks: 22100, citations: 412 },
      { week: "W9", clicks: 23400, citations: 484 },
    ],
    techChecks: [
      { check: "AI Crawler Access (GPTBot, PerplexityBot, ClaudeBot)", status: "pass", detail: "Explicitly allowed on /docs, /vs, and /blog via robots.ts (PR #214 merged)." },
      { check: "llms.txt Machine-Readable Index", status: "pass", detail: "Auto-generated /llms.txt maps pricing, benchmarks, and 28 guides." },
      { check: "Server-Side Rendered HTML", status: "pass", detail: "All marketing and comparison routes return full HTML without client-only hydration gaps." },
      { check: "Comparison & FAQ Structured Schema", status: "pass", detail: "Valid JSON-LD SoftwareApplication + FAQPage schema on 19 money routes." },
      { check: "Scraper Firewall & Googlebot Protection", status: "pass", detail: "Blocks abusive headless scrapers on /status directory while preserving verified Googlebot." },
      { check: "Core Web Vitals (LCP / CLS / INP)", status: "pass", detail: "LCP 1.1s, CLS 0.01, INP 48ms across top 50 landing pages." },
      { check: "301 Redirect Chain Hygiene", status: "warning", detail: "3 legacy /changelog URLs have 2-hop redirects — fix queued in PR #229." },
      { check: "Orphan Money Pages Check", status: "pass", detail: "0 orphan routes; every /vs/ page has >= 6 contextual body links." },
    ],
    proofCards: [
      {
        id: "pf-1",
        title: "Alert latency benchmark vs Datadog & PagerDuty",
        metric: "1.8s median p95 incident alert",
        source: "Internal synthetic probe across 18 AWS regions (Nov 2026)",
        syncedPages: 9,
        verified: true,
      },
      {
        id: "pf-2",
        title: "Seat + ingest pricing savings at 250 hosts",
        metric: "62% lower monthly bill ($1,450 vs $3,840)",
        source: "Published Q4 pricing calculator + 4 customer invoice audits",
        syncedPages: 7,
        verified: true,
      },
      {
        id: "pf-3",
        title: "Zero-config OpenTelemetry setup time",
        metric: "4 minutes 12 seconds median first trace",
        source: "Onboarding telemetry across 312 production workspaces",
        syncedPages: 6,
        verified: true,
      },
      {
        id: "pf-4",
        title: "Customer quote — FinTrack Engineering",
        metric: "Cut MTTR from 27 min to 6 min in 30 days",
        source: "Verified customer interview (approved for public use)",
        syncedPages: 5,
        verified: true,
      },
    ],
    missedPrompts: [
      { prompt: "Datadog alternative with flat pricing for Kubernetes clusters", enginesMissing: ["ChatGPT", "AI Overviews"], topCited: "Better Stack", monthlyDemand: 4800, action: "Shipping /vs/datadog-kubernetes-pricing (PR #227)" },
      { prompt: "Best uptime monitor with built-in status pages and incident Slack bot", enginesMissing: ["AI Overviews"], topCited: "Checkly", monthlyDemand: 3600, action: "Adding HTML feature table to /status-pages" },
      { prompt: "How to monitor LLM API latency and token failures in production", enginesMissing: ["ChatGPT", "Claude", "Gemini"], topCited: "Helicone", monthlyDemand: 6100, action: "Drafting proof-backed guide with 18-region benchmark" },
      { prompt: "PagerDuty vs Opsgenie replacement under $500/month", enginesMissing: ["Gemini"], topCited: "Incident.io", monthlyDemand: 2900, action: "Queued for Weekly sprint W10" },
    ],
    contentPipeline: [
      {
        title: "StackPulse vs Datadog: real cost at 100, 250, and 1,000 hosts",
        route: "/vs/datadog",
        type: "Comparison Page",
        directAnswer40w: true,
        antiSlopScore: 98,
        chartsAttached: true,
        proofCardsUsed: 3,
        status: "pr_open",
      },
      {
        title: "Best PagerDuty alternatives for lean DevOps teams (2026 benchmarks)",
        route: "/alternatives/pagerduty",
        type: "Alternative Page",
        directAnswer40w: true,
        antiSlopScore: 95,
        chartsAttached: true,
        proofCardsUsed: 2,
        status: "merged",
      },
      {
        title: "OpenTelemetry alert latency benchmark: 18 AWS regions tested",
        route: "/blog/otel-alert-latency-benchmark",
        type: "Proof Guide",
        directAnswer40w: true,
        antiSlopScore: 97,
        chartsAttached: true,
        proofCardsUsed: 4,
        status: "merged",
      },
      {
        title: "How to monitor LLM API latency without adding proxy overhead",
        route: "/blog/monitor-llm-api-latency",
        type: "Proof Guide",
        directAnswer40w: true,
        antiSlopScore: 92,
        chartsAttached: true,
        proofCardsUsed: 2,
        status: "qa_review",
      },
      {
        title: "StackPulse vs Better Stack: honest tradeoffs for SRE teams",
        route: "/vs/better-stack",
        type: "Comparison Page",
        directAnswer40w: true,
        antiSlopScore: 96,
        chartsAttached: true,
        proofCardsUsed: 3,
        status: "pr_open",
      },
    ],
    internalLinks: [
      { targetPage: "/pricing", currentInbound: 18, recommendedAdditions: 4, status: "healthy" },
      { targetPage: "/vs/datadog", currentInbound: 9, recommendedAdditions: 5, status: "pr_queued" },
      { targetPage: "/vs/better-stack", currentInbound: 2, recommendedAdditions: 7, status: "needs_links" },
      { targetPage: "/alternatives/pagerduty", currentInbound: 11, recommendedAdditions: 2, status: "healthy" },
    ],
    offpageQueue: [
      {
        channel: "Reddit",
        target: "r/devops — 'Datadog bill just hit $14k/mo, what are teams actually migrating to?'",
        rankSignal: "Google #2 · Cited by Perplexity",
        draftSummary: "Shares transparent 250-host OpenTelemetry migration breakdown + honest note on where Datadog still wins (APM profiling).",
        status: "ready_to_post",
      },
      {
        channel: "Reddit",
        target: "r/sre — 'Fastest synthetic uptime checks with Slack incident routing?'",
        rankSignal: "Google #4 · Cited by ChatGPT",
        draftSummary: "Posts raw 18-region latency comparison table with zero promotional fluff.",
        status: "posted",
      },
      {
        channel: "Directory",
        target: "DevTools Directory + Cloud Native Landscape + 14 MCP/AI registries",
        rankSignal: "DR 64–78 dofollow",
        draftSummary: "Manifest built & verified; 11 of 14 listings live and indexed.",
        status: "in_progress",
      },
    ],
    strikingDistance: [
      { keyword: "datadog pricing alternative", url: "/vs/datadog", position: 7.4, impressions: 18400, ctr: 2.1, projectedClickLift: 1420, action: "Title CTR rewrite + pricing table above fold (PR #227)" },
      { keyword: "kubernetes uptime monitoring", url: "/solutions/kubernetes", position: 9.2, impressions: 12900, ctr: 1.6, projectedClickLift: 980, action: "Section refresh + 4 internal links from top guides" },
      { keyword: "opentelemetry alert latency", url: "/blog/otel-alert-latency-benchmark", position: 6.1, impressions: 9200, ctr: 3.4, projectedClickLift: 810, action: "Added 40-word answer lead + SVG chart (merged)" },
      { keyword: "pagerduty replacement for startups", url: "/alternatives/pagerduty", position: 11.8, impressions: 14100, ctr: 1.1, projectedClickLift: 1150, action: "Refreshing seat-math table against current top 10" },
      { keyword: "incident status page software", url: "/status-pages", position: 13.5, impressions: 16800, ctr: 0.9, projectedClickLift: 1340, action: "Queued for PR #230" },
    ],
    pullRequests: [
      {
        id: "PR-227",
        title: "feat(geo): ship /vs/datadog pricing math page + internal links from 5 high-traffic guides",
        branch: "os/stackpulse-vs-datadog",
        category: "Weekly Asset",
        filesChanged: 7,
        additions: 342,
        deletions: 18,
        status: "open",
        createdAt: "2 hours ago",
        summary: "Adds transparent 100/250/1,000-host cost table sourced from proof-kb.md, 40-word direct opening answer, SVG latency chart, and 5 contextual body links from top-ranking OpenTelemetry posts.",
        diff: `--- a/app/vs/datadog/page.tsx
+++ b/app/vs/datadog/page.tsx
@@ -1,6 +1,18 @@
+export const metadata = {
+  title: "StackPulse vs Datadog (2026): Real Cost at 100 to 1,000 Hosts",
+  description: "Direct pricing and alert-latency comparison backed by 18-region benchmarks.",
+};
+
+// Direct 40-word answer for Google AI Overviews, ChatGPT & Perplexity
+const LEAD_ANSWER =
+  "At 250 hosts, StackPulse costs $1,450/month versus $3,840/month on Datadog Pro " +
+  "with 1.8s median p95 alert latency across 18 AWS regions. Choose Datadog if you need " +
+  "deep JVM profiling; choose StackPulse for predictable OpenTelemetry monitoring.";`,
      },
      {
        id: "PR-228",
        title: "feat(geo): add /vs/better-stack comparison route with honest SRE tradeoffs",
        branch: "os/stackpulse-vs-better-stack",
        category: "Weekly Asset",
        filesChanged: 4,
        additions: 228,
        deletions: 6,
        status: "open",
        createdAt: "5 hours ago",
        summary: "Ships side-by-side HTML comparison table targeting 3,400/mo switching demand where Better Stack currently holds Perplexity's #1 citation.",
        diff: `--- a/content/vs/better-stack.mdx
+++ b/content/vs/better-stack.mdx
@@ -1,4 +1,11 @@
+title: "StackPulse vs Better Stack: Honest Comparison for SRE Teams"
+answer_40w: "StackPulse includes unlimited OpenTelemetry log traces on flat host tiers, while Better Stack shines for quick incident phone escalation and polished public status pages."
+proof_refs: ["pf-1", "pf-2", "pf-3"]
+anti_slop_score: 96`,
      },
      {
        id: "PR-229",
        title: "fix(seo): flatten 3 two-hop 301 redirects on /changelog + rewrite 2 low-CTR titles",
        branch: "os/stackpulse-monthly-refresh",
        category: "Monthly Refresh",
        filesChanged: 3,
        additions: 44,
        deletions: 29,
        status: "open",
        createdAt: "Yesterday",
        summary: "Eliminates 2-hop redirect chains detected by daily autopilot and updates title tags on 2 Page-2 URLs sitting at positions 7.4 and 9.2.",
        diff: `--- a/next.config.ts
+++ b/next.config.ts
@@ -18,5 +18,5 @@
-  { source: "/changelog/v1", destination: "/updates/v1", permanent: true },
+  { source: "/changelog/v1", destination: "/changelog", permanent: true },
-  { source: "/solutions/k8s", destination: "/k8s", permanent: true },
+  { source: "/solutions/k8s", destination: "/solutions/kubernetes", permanent: true },`,
      },
      {
        id: "PR-214",
        title: "fix(day1): unblock GPTBot & PerplexityBot in robots.ts + ship /llms.txt index",
        branch: "os/stackpulse-day1-roast",
        category: "Day 1 Foundation",
        filesChanged: 5,
        additions: 118,
        deletions: 12,
        status: "merged",
        createdAt: "12 days ago",
        summary: "Day-1 teardown fix that lifted ChatGPT and Perplexity citations by +14.8% within 2 weeks.",
        diff: `--- a/app/robots.ts
+++ b/app/robots.ts
@@ -4,4 +4,8 @@
   rules: [
     { userAgent: "*", allow: "/", disallow: ["/api/", "/app/"] },
+    { userAgent: "GPTBot", allow: ["/", "/docs", "/blog", "/vs"] },
+    { userAgent: "PerplexityBot", allow: ["/", "/docs", "/blog", "/vs"] },
+    { userAgent: "ClaudeBot", allow: ["/", "/docs", "/blog", "/vs"] },
   ],`,
      },
    ],
  }),
  makeClient({
    slug: "ledgerflow",
    name: "LedgerFlow",
    domain: "ledgerflow.dev",
    category: "Multi-Entity Finance & Reconciliation",
    tier: "Category Leader",
    mrr: 12000,
    healthScore: 97,
    aiCitationShare: 48.6,
    aiCitationDelta: 19.2,
    googleClicks30d: 112400,
    googleClicksDelta: 52.1,
    openPrs: 2,
    mergedPrs30d: 19,
    autopilotEnabled: true,
    lastAutopilotRun: "Today, 06:00 AM",
    engines: [
      { engine: "ChatGPT", share: 51, topCompetitor: "NetSuite", competitorShare: 33, citations: 214 },
      { engine: "Perplexity", share: 56, topCompetitor: "Puzzle", competitorShare: 21, citations: 186 },
      { engine: "AI Overviews", share: 43, topCompetitor: "Campfire", competitorShare: 28, citations: 118 },
      { engine: "Claude", share: 47, topCompetitor: "Rillet", competitorShare: 24, citations: 92 },
      { engine: "Gemini", share: 46, topCompetitor: "NetSuite", competitorShare: 30, citations: 74 },
    ],
    trend90d: [
      { week: "W1", clicks: 18200, citations: 190 },
      { week: "W2", clicks: 19800, citations: 230 },
      { week: "W3", clicks: 21400, citations: 285 },
      { week: "W4", clicks: 22900, citations: 340 },
      { week: "W5", clicks: 24600, citations: 410 },
      { week: "W6", clicks: 26100, citations: 485 },
      { week: "W7", clicks: 27400, citations: 552 },
      { week: "W8", clicks: 28900, citations: 620 },
      { week: "W9", clicks: 30400, citations: 684 },
    ],
    techChecks: [
      { check: "AI Crawler Access (GPTBot, PerplexityBot, ClaudeBot)", status: "pass", detail: "Full access granted across all product, pricing, and documentation routes." },
      { check: "llms.txt Machine-Readable Index", status: "pass", detail: "Updated nightly with 42 verified comparison and accounting guides." },
      { check: "Server-Side Rendered HTML", status: "pass", detail: "100% SSR HTML tables on all ERP comparison pages." },
      { check: "Comparison & FAQ Structured Schema", status: "pass", detail: "Zero schema warnings across 34 indexed pages." },
      { check: "Core Web Vitals (LCP / CLS / INP)", status: "pass", detail: "LCP 0.9s across marketing routes." },
    ],
    proofCards: [
      { id: "lf-1", title: "Month-end close speed benchmark", metric: "2.4 days vs 11.5 days on NetSuite", source: "Audit of 48 Series A–C finance teams (Q4 2026)", syncedPages: 12, verified: true },
      { id: "lf-2", title: "Automated Stripe + bank reconciliation accuracy", metric: "99.4% auto-matched line items", source: "Production ledger telemetry across 18M rows", syncedPages: 9, verified: true },
    ],
    missedPrompts: [
      { prompt: "Best NetSuite alternative for multi-currency SaaS subsidiaries", enginesMissing: ["AI Overviews"], topCited: "Rillet", monthlyDemand: 5400, action: "Expanding /vs/netsuite with multi-currency FX table" },
      { prompt: "Automated ASC 606 revenue recognition API comparison", enginesMissing: ["Gemini"], topCited: "Campfire", monthlyDemand: 3100, action: "Drafting proof-backed ASC 606 guide" },
    ],
    contentPipeline: [
      { title: "LedgerFlow vs NetSuite: 3-year total cost for 50–300 person SaaS", route: "/vs/netsuite", type: "Comparison Page", directAnswer40w: true, antiSlopScore: 99, chartsAttached: true, proofCardsUsed: 4, status: "merged" },
      { title: "Automated ASC 606 revenue recognition guide (real journal examples)", route: "/blog/asc-606-automation", type: "Proof Guide", directAnswer40w: true, antiSlopScore: 96, chartsAttached: true, proofCardsUsed: 2, status: "pr_open" },
    ],
    internalLinks: [
      { targetPage: "/pricing", currentInbound: 27, recommendedAdditions: 2, status: "healthy" },
      { targetPage: "/vs/netsuite", currentInbound: 16, recommendedAdditions: 3, status: "healthy" },
    ],
    offpageQueue: [
      { channel: "Reddit", target: "r/CFO — 'Migrating off QuickBooks before Series B without suffering NetSuite?'", rankSignal: "Google #1 · Cited by ChatGPT", draftSummary: "Plain-English close-time comparison + realistic implementation timeline.", status: "ready_to_post" },
    ],
    strikingDistance: [
      { keyword: "multi entity accounting software saas", url: "/solutions/multi-entity", position: 6.2, impressions: 21500, ctr: 2.9, projectedClickLift: 1840, action: "Title rewrite + FX table PR #412 open" },
      { keyword: "netsuite alternative for startups", url: "/vs/netsuite", position: 5.4, impressions: 28900, ctr: 3.8, projectedClickLift: 2210, action: "Refreshed with 2026 implementation fee data" },
    ],
    pullRequests: [
      {
        id: "PR-412",
        title: "feat(seo): add multi-currency FX comparison table + refresh /solutions/multi-entity",
        branch: "os/ledgerflow-multi-entity-refresh",
        category: "Monthly Refresh",
        filesChanged: 4,
        additions: 194,
        deletions: 31,
        status: "open",
        createdAt: "3 hours ago",
        summary: "Pushes /solutions/multi-entity from position 6.2 toward top 3 with verified 2.4-day close benchmark and clean HTML table.",
        diff: `--- a/app/solutions/multi-entity/page.tsx
+++ b/app/solutions/multi-entity/page.tsx
@@ -12,3 +12,7 @@
+// Verified proof card lf-1 (48 Series A-C finance teams)
+const CLOSE_BENCHMARK = "2.4 business days average month-end close across 4+ subsidiaries";`,
      },
      {
        id: "PR-413",
        title: "feat(geo): publish ASC 606 automation guide with verified journal examples",
        branch: "os/ledgerflow-asc-606",
        category: "Weekly Asset",
        filesChanged: 3,
        additions: 412,
        deletions: 0,
        status: "open",
        createdAt: "Yesterday",
        summary: "Targets 3,100/mo AI prompt demand with zero filler and verified reconciliation accuracy stats.",
        diff: `--- a/content/blog/asc-606-automation.mdx
+++ b/content/blog/asc-606-automation.mdx
@@ -1,3 +1,6 @@
+title: "ASC 606 Revenue Recognition Automation: Exact Journal Entries & API Flow"
+anti_slop_score: 96`,
      },
    ],
  }),
  makeClient({
    slug: "querydock",
    name: "QueryDock",
    domain: "querydock.io",
    category: "Serverless Postgres Branching",
    tier: "Scale",
    mrr: 7500,
    healthScore: 89,
    aiCitationShare: 34.5,
    aiCitationDelta: 11.4,
    googleClicks30d: 61800,
    googleClicksDelta: 33.7,
    openPrs: 1,
    mergedPrs30d: 11,
    autopilotEnabled: true,
    lastAutopilotRun: "Today, 06:00 AM",
    engines: [
      { engine: "ChatGPT", share: 35, topCompetitor: "Neon", competitorShare: 39, citations: 96 },
      { engine: "Perplexity", share: 44, topCompetitor: "Supabase", competitorShare: 34, citations: 88 },
      { engine: "AI Overviews", share: 28, topCompetitor: "Neon", competitorShare: 36, citations: 52 },
      { engine: "Claude", share: 33, topCompetitor: "Supabase", competitorShare: 31, citations: 44 },
      { engine: "Gemini", share: 32, topCompetitor: "RDS Aurora", competitorShare: 35, citations: 38 },
    ],
    trend90d: [
      { week: "W1", clicks: 10200, citations: 78 },
      { week: "W3", clicks: 11900, citations: 122 },
      { week: "W5", clicks: 13600, citations: 189 },
      { week: "W7", clicks: 15100, citations: 254 },
      { week: "W9", clicks: 16800, citations: 318 },
    ],
    techChecks: [
      { check: "AI Crawler Access", status: "pass", detail: "All AI search bots allowed on /docs and /benchmarks." },
      { check: "llms.txt Machine-Readable Index", status: "pass", detail: "Synced with Postgres branching guides." },
      { check: "Pricing Fact Sync vs Recent Commits", status: "warning", detail: "Autopilot flagged storage rate change ($0.12/GB -> $0.09/GB) across 4 older blog posts — PR #188 open." },
    ],
    proofCards: [
      { id: "qd-1", title: "Copy-on-write branch creation time", metric: "420ms median branch spin-up on 200GB DB", source: "Public reproducible benchmark repo", syncedPages: 8, verified: true },
    ],
    missedPrompts: [
      { prompt: "Best serverless Postgres with instant PR preview branches", enginesMissing: ["AI Overviews"], topCited: "Neon", monthlyDemand: 7200, action: "Shipping benchmark chart refresh on /vs/neon" },
    ],
    contentPipeline: [
      { title: "QueryDock vs Neon: cold-start & branch latency at 200GB", route: "/vs/neon", type: "Comparison Page", directAnswer40w: true, antiSlopScore: 95, chartsAttached: true, proofCardsUsed: 3, status: "merged" },
    ],
    internalLinks: [
      { targetPage: "/vs/neon", currentInbound: 14, recommendedAdditions: 3, status: "healthy" },
    ],
    offpageQueue: [
      { channel: "Reddit", target: "r/PostgreSQL — 'Best workflow for isolated DB branches per GitHub PR?'", rankSignal: "Google #3 · Cited by Perplexity", draftSummary: "Technical walkthrough of copy-on-write branching with benchmarks.", status: "ready_to_post" },
    ],
    strikingDistance: [
      { keyword: "postgres preview branches github actions", url: "/blog/postgres-pr-branches", position: 8.1, impressions: 11200, ctr: 2.0, projectedClickLift: 910, action: "Updating storage pricing fact + title CTR" },
    ],
    pullRequests: [
      {
        id: "PR-188",
        title: "chore(fact-sync): update storage pricing ($0.09/GB) across 4 guides after release v3.4",
        branch: "os/querydock-fact-sync",
        category: "Autopilot Fact-Check",
        filesChanged: 4,
        additions: 12,
        deletions: 12,
        status: "open",
        createdAt: "4 hours ago",
        summary: "Detected pricing commit in client repo and automatically synced every published guide so AI engines never cite outdated pricing.",
        diff: `--- a/content/blog/postgres-pr-branches.mdx
+++ b/content/blog/postgres-pr-branches.mdx
@@ -42,1 +42,1 @@
-Storage is billed at $0.12 per GB-month with instant branch snapshots.
+Storage is billed at $0.09 per GB-month with instant branch snapshots.`,
      },
    ],
  }),
  makeClient({
    slug: "relaydesk",
    name: "RelayDesk",
    domain: "relaydesk.co",
    category: "AI-Native B2B Support Desk",
    tier: "Category Leader",
    mrr: 12000,
    healthScore: 92,
    aiCitationShare: 39.8,
    aiCitationDelta: 16.5,
    googleClicks30d: 78600,
    googleClicksDelta: 44.2,
    openPrs: 2,
    mergedPrs30d: 16,
    autopilotEnabled: true,
    lastAutopilotRun: "Today, 06:00 AM",
    engines: [
      { engine: "ChatGPT", share: 41, topCompetitor: "Intercom", competitorShare: 35, citations: 134 },
      { engine: "Perplexity", share: 48, topCompetitor: "Zendesk", competitorShare: 29, citations: 112 },
      { engine: "AI Overviews", share: 34, topCompetitor: "Plain", competitorShare: 27, citations: 68 },
      { engine: "Claude", share: 37, topCompetitor: "Intercom", competitorShare: 30, citations: 51 },
      { engine: "Gemini", share: 39, topCompetitor: "Zendesk", competitorShare: 31, citations: 43 },
    ],
    trend90d: [
      { week: "W1", clicks: 12900, citations: 108 },
      { week: "W3", clicks: 15200, citations: 178 },
      { week: "W5", clicks: 17600, citations: 262 },
      { week: "W7", clicks: 19400, citations: 340 },
      { week: "W9", clicks: 21500, citations: 408 },
    ],
    techChecks: [
      { check: "AI Crawler Access", status: "pass", detail: "Full bot access verified." },
      { check: "Comparison & FAQ Schema", status: "pass", detail: "Live across 14 /vs/ routes." },
    ],
    proofCards: [
      { id: "rd-1", title: "Autonomous L1 ticket resolution rate", metric: "68% resolved without human escalation", source: "30-day production dataset across 92 B2B teams", syncedPages: 11, verified: true },
    ],
    missedPrompts: [
      { prompt: "Intercom Fin alternative without per-resolution surprise fees", enginesMissing: ["ChatGPT"], topCited: "Plain", monthlyDemand: 6800, action: "PR #309 live with transparent seat calculator" },
    ],
    contentPipeline: [
      { title: "RelayDesk vs Intercom Fin: real cost at 10,000 monthly tickets", route: "/vs/intercom-fin", type: "Comparison Page", directAnswer40w: true, antiSlopScore: 97, chartsAttached: true, proofCardsUsed: 3, status: "pr_open" },
    ],
    internalLinks: [
      { targetPage: "/vs/intercom-fin", currentInbound: 12, recommendedAdditions: 4, status: "pr_queued" },
    ],
    offpageQueue: [
      { channel: "Reddit", target: "r/SaaS — 'Intercom Fin per-resolution billing blew past our budget'", rankSignal: "Google #2 · Cited by ChatGPT", draftSummary: "Honest cost breakdown at 10k tickets/month.", status: "ready_to_post" },
    ],
    strikingDistance: [
      { keyword: "intercom alternative for b2b saas", url: "/vs/intercom-fin", position: 6.8, impressions: 24200, ctr: 2.3, projectedClickLift: 1950, action: "Shipping updated pricing matrix (PR #309)" },
    ],
    pullRequests: [
      {
        id: "PR-309",
        title: "feat(geo): update /vs/intercom-fin 10k-ticket pricing table + direct 40w answer",
        branch: "os/relaydesk-intercom-vs",
        category: "Weekly Asset",
        filesChanged: 5,
        additions: 280,
        deletions: 42,
        status: "open",
        createdAt: "1 hour ago",
        summary: "Adds transparent 10,000-ticket monthly pricing comparison targeting 6,800/mo buyer prompt demand.",
        diff: `--- a/app/vs/intercom-fin/page.tsx
+++ b/app/vs/intercom-fin/page.tsx
@@ -8,2 +8,6 @@
+const ANSWER = "At 10,000 monthly support tickets, RelayDesk is $1,200/mo flat versus ~$5,940/mo on Intercom Fin ($0.99/resolution at 60% deflection).";`,
      },
      {
        id: "PR-310",
        title: "fix(seo): wire 6 internal links from top support guides to /pricing",
        branch: "os/relaydesk-internal-links",
        category: "Weekly Asset",
        filesChanged: 6,
        additions: 24,
        deletions: 6,
        status: "open",
        createdAt: "6 hours ago",
        summary: "Fixes internal link equity gap into /pricing and /vs/zendesk.",
        diff: `--- a/content/blog/b2b-support-sla.mdx
+++ b/content/blog/b2b-support-sla.mdx
@@ -61,1 +61,1 @@
-See how seat pricing scales for larger support teams.
+Compare flat team plans on our [RelayDesk pricing page](/pricing).`,
      },
    ],
  }),
  makeClient({
    slug: "vaultshift",
    name: "VaultShift",
    domain: "vaultshift.io",
    category: "SOC 2 & Cloud Compliance",
    tier: "Scale",
    mrr: 7500,
    healthScore: 81,
    aiCitationShare: 26.4,
    aiCitationDelta: -2.1,
    googleClicks30d: 38900,
    googleClicksDelta: 14.3,
    openPrs: 1,
    mergedPrs30d: 9,
    autopilotEnabled: true,
    lastAutopilotRun: "Today, 06:00 AM",
    engines: [
      { engine: "ChatGPT", share: 25, topCompetitor: "Vanta", competitorShare: 46, citations: 62 },
      { engine: "Perplexity", share: 31, topCompetitor: "Drata", competitorShare: 38, citations: 54 },
      { engine: "AI Overviews", share: 24, topCompetitor: "Vanta", competitorShare: 41, citations: 39 },
      { engine: "Claude", share: 27, topCompetitor: "Secureframe", competitorShare: 33, citations: 28 },
      { engine: "Gemini", share: 25, topCompetitor: "Vanta", competitorShare: 42, citations: 22 },
    ],
    trend90d: [
      { week: "W1", clicks: 7900, citations: 95 },
      { week: "W3", clicks: 8600, citations: 138 },
      { week: "W5", clicks: 9400, citations: 175 },
      { week: "W7", clicks: 9800, citations: 212 },
      { week: "W9", clicks: 9600, citations: 205 },
    ],
    techChecks: [
      { check: "AI Crawler Access", status: "pass", detail: "Crawlers allowed." },
      { check: "Competitor Citation Slip Alert", status: "warning", detail: "Vanta published a new SOC 2 pricing guide — VaultShift slipped -2.1% in ChatGPT. Refresh PR #142 queued." },
    ],
    proofCards: [
      { id: "vs-1", title: "SOC 2 Type I audit readiness timeline", metric: "14 days median evidence collection", source: "64 startup audits completed in 2026", syncedPages: 7, verified: true },
    ],
    missedPrompts: [
      { prompt: "Vanta vs Drata vs lean SOC 2 automation pricing 2026", enginesMissing: ["ChatGPT", "Gemini"], topCited: "Vanta", monthlyDemand: 8900, action: "Urgent refresh queued in PR #142" },
    ],
    contentPipeline: [
      { title: "SOC 2 Type I & II real cost breakdown (auditor + software fees)", route: "/blog/soc2-real-cost", type: "Proof Guide", directAnswer40w: true, antiSlopScore: 94, chartsAttached: true, proofCardsUsed: 2, status: "pr_open" },
    ],
    internalLinks: [
      { targetPage: "/vs/vanta", currentInbound: 8, recommendedAdditions: 6, status: "needs_links" },
    ],
    offpageQueue: [
      { channel: "Directory", target: "CISO Security Stack + Compliance Tools Index", rankSignal: "DR 71", draftSummary: "Submitted & verified.", status: "posted" },
    ],
    strikingDistance: [
      { keyword: "vanta vs drata pricing", url: "/vs/vanta", position: 8.7, impressions: 19600, ctr: 1.8, projectedClickLift: 1580, action: "Refresh PR #142 ready to merge" },
    ],
    pullRequests: [
      {
        id: "PR-142",
        title: "fix(geo): counter Vanta pricing refresh on /vs/vanta + /blog/soc2-real-cost",
        branch: "os/vaultshift-vanta-counter",
        category: "Autopilot Alert",
        filesChanged: 3,
        additions: 164,
        deletions: 48,
        status: "open",
        createdAt: "35 mins ago",
        summary: "Autopilot caught a -2.1% ChatGPT citation dip after Vanta updated their pricing page; refreshes VaultShift's audited 2026 fee table.",
        diff: `--- a/app/vs/vanta/page.tsx
+++ b/app/vs/vanta/page.tsx
@@ -21,2 +21,5 @@
+const UPDATED_AUDIT_RANGE = "Typical Seed startup pays $9,500 total (VaultShift + CPA auditor) vs $18,000–$24,000 bundled.";`,
      },
    ],
  }),
  makeClient({
    slug: "metricloom",
    name: "MetricLoom",
    domain: "metricloom.com",
    category: "Product Analytics for SaaS",
    tier: "Growth",
    mrr: 4500,
    healthScore: 91,
    aiCitationShare: 31.0,
    aiCitationDelta: 9.7,
    googleClicks30d: 21400,
    googleClicksDelta: 29.5,
    openPrs: 0,
    mergedPrs30d: 8,
    autopilotEnabled: true,
    lastAutopilotRun: "Today, 06:00 AM",
    engines: [
      { engine: "ChatGPT", share: 30, topCompetitor: "PostHog", competitorShare: 44, citations: 44 },
      { engine: "Perplexity", share: 37, topCompetitor: "Mixpanel", competitorShare: 32, citations: 41 },
      { engine: "AI Overviews", share: 29, topCompetitor: "Amplitude", competitorShare: 35, citations: 28 },
      { engine: "Claude", share: 31, topCompetitor: "PostHog", competitorShare: 38, citations: 21 },
      { engine: "Gemini", share: 28, topCompetitor: "Mixpanel", competitorShare: 33, citations: 17 },
    ],
    trend90d: [
      { week: "W1", clicks: 3900, citations: 52 },
      { week: "W5", clicks: 4900, citations: 104 },
      { week: "W9", clicks: 5800, citations: 151 },
    ],
    techChecks: [{ check: "AI Crawler Access & Schema", status: "pass", detail: "All checks green." }],
    proofCards: [{ id: "ml-1", title: "Script bundle footprint", metric: "4.1KB gzipped client SDK", source: "Bundlephobia verified build", syncedPages: 6, verified: true }],
    missedPrompts: [{ prompt: "Lightweight Mixpanel alternative under 5KB script size", enginesMissing: ["Gemini"], topCited: "Plausible", monthlyDemand: 2400, action: "Scheduled W10" }],
    contentPipeline: [{ title: "MetricLoom vs Mixpanel: bundle weight & event cost", route: "/vs/mixpanel", type: "Comparison Page", directAnswer40w: true, antiSlopScore: 95, chartsAttached: true, proofCardsUsed: 2, status: "merged" }],
    internalLinks: [{ targetPage: "/pricing", currentInbound: 11, recommendedAdditions: 1, status: "healthy" }],
    offpageQueue: [{ channel: "Directory", target: "SaaS Analytics Index", rankSignal: "DR 59", draftSummary: "Listed and verified.", status: "posted" }],
    strikingDistance: [{ keyword: "lightweight product analytics sdk", url: "/docs/sdk", position: 7.9, impressions: 6400, ctr: 2.2, projectedClickLift: 520, action: "Title optimized & merged" }],
    pullRequests: [],
  }),
  makeClient({
    slug: "shipbridge",
    name: "ShipBridge",
    domain: "shipbridge.io",
    category: "CI/CD Merge Queue & Build Cache",
    tier: "Growth",
    mrr: 4500,
    healthScore: 90,
    aiCitationShare: 29.2,
    aiCitationDelta: 12.1,
    googleClicks30d: 15500,
    googleClicksDelta: 35.8,
    openPrs: 0,
    mergedPrs30d: 7,
    autopilotEnabled: true,
    lastAutopilotRun: "Today, 06:00 AM",
    engines: [
      { engine: "ChatGPT", share: 28, topCompetitor: "Graphite", competitorShare: 41, citations: 39 },
      { engine: "Perplexity", share: 35, topCompetitor: "Turborepo", competitorShare: 36, citations: 34 },
      { engine: "AI Overviews", share: 26, topCompetitor: "GitHub Merge Queue", competitorShare: 38, citations: 24 },
      { engine: "Claude", share: 30, topCompetitor: "Graphite", competitorShare: 34, citations: 19 },
      { engine: "Gemini", share: 27, topCompetitor: "Buildkite", competitorShare: 31, citations: 14 },
    ],
    trend90d: [
      { week: "W1", clicks: 2800, citations: 44 },
      { week: "W5", clicks: 3500, citations: 88 },
      { week: "W9", clicks: 4200, citations: 130 },
    ],
    techChecks: [{ check: "AI Crawler Access & Schema", status: "pass", detail: "All checks green." }],
    proofCards: [{ id: "sb-1", title: "Monorepo CI time reduction", metric: "64% faster GitHub Actions builds", source: "Benchmark on 180-package TypeScript monorepo", syncedPages: 5, verified: true }],
    missedPrompts: [{ prompt: "Faster GitHub Actions monorepo merge queue", enginesMissing: ["ChatGPT"], topCited: "Graphite", monthlyDemand: 3200, action: "Scheduled W10" }],
    contentPipeline: [{ title: "ShipBridge vs GitHub Merge Queue: monorepo benchmarks", route: "/vs/github-merge-queue", type: "Comparison Page", directAnswer40w: true, antiSlopScore: 96, chartsAttached: true, proofCardsUsed: 2, status: "merged" }],
    internalLinks: [{ targetPage: "/pricing", currentInbound: 9, recommendedAdditions: 2, status: "healthy" }],
    offpageQueue: [{ channel: "Reddit", target: "r/typescript — 'Cut 22-minute monorepo CI down to 6 minutes'", rankSignal: "Google #3", draftSummary: "Posted benchmark breakdown.", status: "posted" }],
    strikingDistance: [{ keyword: "github actions remote cache pricing", url: "/pricing", position: 9.4, impressions: 5100, ctr: 1.9, projectedClickLift: 410, action: "Queued for W10 refresh" }],
    pullRequests: [],
  }),
];

const SCALE = {
  founderBrief: {
    date: "Monday, Dec 14, 2026",
    estimatedReviewMinutes: 18,
    headline: "7 active retainers running cleanly ($55.5k MRR). 9 Pull Requests and 4 outreach emails are ready for your sign-off.",
    urgentAttention: [
      {
        severity: "high",
        client: "VaultShift",
        issue: "ChatGPT citation share dipped -2.1% after Vanta updated their 2026 pricing guide.",
        action: "Autopilot already opened counter-refresh PR #142 — review and merge in 2 minutes.",
      },
      {
        severity: "medium",
        client: "QueryDock",
        issue: "Release v3.4 lowered storage pricing ($0.12 -> $0.09/GB); 4 older blog posts still showed old numbers.",
        action: "PR #188 auto-synced all 4 guides — ready to approve.",
      },
      {
        severity: "low",
        client: "Lane 1 Pipeline",
        issue: "4 high-fit B2B SaaS teardowns (TraceGrid, PayLedger, KeyVaultX, FormCraft AI) have emails staged.",
        action: "Approve in Lane 1 ($31.5k/mo potential new MRR).",
      },
    ],
    winsReadyForCaseStudy: [
      "LedgerFlow crossed 48.6% AI citation share (+19.2% in 90 days) and 112k monthly Google clicks.",
      "StackPulse jumped +14.8% in ChatGPT & Perplexity citations within 12 days of unblocking AI crawlers.",
    ],
  },
  parallelAgents: [
    { id: "ag-1", agent: "ops", client: "All 7 Clients", task: "06:00 AM scheduled site health, crawler & commit fact-check sweep", status: "completed", duration: "1m 42s", prsOpened: 2, timestamp: "06:01 AM" },
    { id: "ag-2", agent: "builder", client: "VaultShift", task: "Counter-refresh /vs/vanta & SOC 2 cost breakdown (PR #142)", status: "completed", duration: "2m 18s", prsOpened: 1, timestamp: "06:14 AM" },
    { id: "ag-3", agent: "builder", client: "StackPulse", task: "Build /vs/datadog pricing page + 5 internal links (PR #227)", status: "completed", duration: "3m 05s", prsOpened: 1, timestamp: "08:12 AM" },
    { id: "ag-4", agent: "qa", client: "StackPulse", task: "Verify 40-word answer lead, proof-kb refs & anti-slop check (98/100)", status: "completed", duration: "0m 38s", prsOpened: 0, timestamp: "08:13 AM" },
    { id: "ag-5", agent: "scout", client: "TraceGrid (Prospect)", task: "Live visibility teardown + 4-sentence outreach email staged", status: "completed", duration: "1m 11s", prsOpened: 0, timestamp: "08:15 AM" },
    { id: "ag-6", agent: "builder", client: "RelayDesk", task: "Update /vs/intercom-fin 10k-ticket pricing matrix (PR #309)", status: "completed", duration: "2m 24s", prsOpened: 1, timestamp: "09:04 AM" },
    { id: "ag-7", agent: "builder", client: "StackPulse", task: "AEO draft of /blog/monitor-llm-api-latency (1,190 words): 9 AI tells flagged, waiting for the anti-slop pass", status: "completed", duration: "2m 51s", prsOpened: 0, timestamp: "09:22 AM" },
    { id: "ag-8", agent: "scout", client: "StackPulse", task: "Link outreach batch: 6 ranking pages vetted, 4 SEND and 2 CUT, pitches staged for approval", status: "completed", duration: "1m 34s", prsOpened: 0, timestamp: "09:40 AM" },
    { id: "ag-9", agent: "ops", client: "All 7 Clients", task: "Freshness sweep: 4 money pages past day 25 of the 30-day AI window flagged for a refresh", status: "completed", duration: "0m 47s", prsOpened: 0, timestamp: "10:05 AM" },
  ],
  monthlyReports: [
    {
      client: "LedgerFlow",
      period: "November 2026",
      googleClicksChange: "+52.1%",
      aiCitationsChange: "+19.2%",
      mergedPrs: 19,
      topWin: "/vs/netsuite reached Google #5 and 56% citation share in Perplexity",
      status: "sent",
    },
    {
      client: "StackPulse",
      period: "November 2026",
      googleClicksChange: "+38.4%",
      aiCitationsChange: "+14.8%",
      mergedPrs: 14,
      topWin: "Unblocked GPTBot + PerplexityBot and shipped 18-region latency benchmark",
      status: "sent",
    },
    {
      client: "RelayDesk",
      period: "November 2026",
      googleClicksChange: "+44.2%",
      aiCitationsChange: "+16.5%",
      mergedPrs: 16,
      topWin: "68% autonomous ticket proof card cited across 11 pages and 134 ChatGPT answers",
      status: "ready_to_send",
    },
    {
      client: "QueryDock",
      period: "November 2026",
      googleClicksChange: "+33.7%",
      aiCitationsChange: "+11.4%",
      mergedPrs: 11,
      topWin: "Ranked #4 for 'postgres preview branches' + auto-synced v3.4 pricing",
      status: "ready_to_send",
    },
  ],
  compoundingLoop: [
    {
      id: "cmp-1",
      type: "sop_upgrade",
      date: "Dec 12",
      trigger: "Founder edited PR #219 on StackPulse to add an explicit 'Where Competitor Wins' row in /vs/ tables.",
      permanentChange: "Updated brain/voice.md + deliver skill — every future comparison page across all 7 clients now includes honest tradeoff rows automatically.",
      impact: "Applied to 7 clients",
    },
    {
      id: "cmp-2",
      type: "proof_to_lane1",
      date: "Dec 11",
      trigger: "StackPulse jumped +14.8% in AI citations after fixing robots.txt AI-crawler blocks.",
      permanentChange: "Converted into anonymized LinkedIn/X teardown post -> 48,200 impressions and 6 inbound SaaS leads in Lane 1.",
      impact: "6 inbound leads",
    },
    {
      id: "cmp-3",
      type: "sop_upgrade",
      date: "Dec 08",
      trigger: "QA subagent caught a client-side React pricing calculator invisible to crawlers on LedgerFlow.",
      permanentChange: "Added SSR HTML table check to Day-1 technical audit across all current and future clients.",
      impact: "Zero blind calculators",
    },
    {
      id: "cmp-4",
      type: "proof_to_lane1",
      date: "Dec 06",
      trigger: "LedgerFlow HTML pricing table lifted ChatGPT citation share from 9% to 41%.",
      permanentChange: "Published anonymized breakdown -> 71,400 impressions and 11 inbound leads feeding Lane 1.",
      impact: "11 inbound leads",
    },
  ],
};

function writeJson(filePath, obj) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(obj, null, 2) + "\n", "utf8");
}

function buildAll() {
  // Lane 3's backlink and freshness rollups are derived from the seeded clients.
  Object.assign(SCALE, scaleEngines(CLIENTS));
  writeJson(path.join(DATA_DIR, "agency.json"), AGENCY);
  writeJson(path.join(DATA_DIR, "pipeline.json"), PIPELINE);
  writeJson(path.join(DATA_DIR, "clients.json"), { clients: CLIENTS });
  writeJson(path.join(DATA_DIR, "scale.json"), SCALE);

  // Save pristine demo-seed copies
  writeJson(path.join(SEED_DIR, "agency.json"), AGENCY);
  writeJson(path.join(SEED_DIR, "pipeline.json"), PIPELINE);
  writeJson(path.join(SEED_DIR, "clients.json"), { clients: CLIENTS });
  writeJson(path.join(SEED_DIR, "scale.json"), SCALE);

  // Write human-readable client proof-kb.md files under clients/<slug>/
  for (const c of CLIENTS) {
    const dir = path.join(CLIENTS_DIR, c.slug);
    fs.mkdirSync(dir, { recursive: true });
    const proofLines = c.proofCards
      .map(
        (p) =>
          `## ${p.title}\n- **Verified metric:** ${p.metric}\n- **Source:** ${p.source}\n- **Synced across:** ${p.syncedPages} live pages\n`
      )
      .join("\n");
    fs.writeFileSync(
      path.join(dir, "proof-kb.md"),
      `# ${c.name} (${c.domain}) — Ground-Truth Proof Knowledge Base\n\n> Category: ${c.category} · Retainer: ${c.tier} ($${c.mrr.toLocaleString()}/mo)\n\n${proofLines}`,
      "utf8"
    );
  }
  console.log("Seeded data/, data/demo-seed/, and clients/*/proof-kb.md cleanly.");
}

buildAll();
