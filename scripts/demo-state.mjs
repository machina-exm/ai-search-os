import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const DATA_DIR = path.join(ROOT, "data");
const SEED_DIR = path.join(DATA_DIR, "demo-seed");

const mode = process.argv[2] || "seed";

if (mode === "seed") {
  for (const name of ["agency.json", "pipeline.json", "clients.json", "scale.json"]) {
    fs.copyFileSync(path.join(SEED_DIR, name), path.join(DATA_DIR, name));
  }
  console.log("Restored full agency demo dataset (7 clients, 8 prospects, 12-month history).");
} else if (mode === "reset") {
  const emptyAgency = {
    name: "My AI Business OS",
    tagline: "1 Shared Brain + 3 Lanes running inside Claude Code",
    operator: "Solo Operator + Claude Code",
    mode: "blank",
    currency: "USD",
    mrr: 0,
    mrrDeltaPct: 0,
    activeClients: 0,
    capacityMaxClients: 20,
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
  const emptyPipeline = {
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
  const emptyScale = {
    founderBrief: {
      date: new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", year: "numeric" }),
      estimatedReviewMinutes: 0,
      headline: "Fresh workspace ready. Edit brain/ files or run /prospect <domain> in Claude Code to start.",
      urgentAttention: [],
      winsReadyForCaseStudy: [],
    },
    parallelAgents: [],
    monthlyReports: [],
    compoundingLoop: [],
    backlinkScaling: {
      totalMonthlyBudgetUsd: 0,
      linksOrderedPerMonth: 0,
      outreachLinksEarnedPerMonth: 0,
      velocity: [],
      allocation: [],
    },
    freshnessAndBlitz: {
      freshWindowDays: 30,
      warnAtDays: 25,
      pages: [],
      blitzes: [],
    },
  };
  fs.writeFileSync(path.join(DATA_DIR, "agency.json"), JSON.stringify(emptyAgency, null, 2) + "\n");
  fs.writeFileSync(path.join(DATA_DIR, "pipeline.json"), JSON.stringify(emptyPipeline, null, 2) + "\n");
  fs.writeFileSync(path.join(DATA_DIR, "clients.json"), JSON.stringify({ clients: [] }, null, 2) + "\n");
  fs.writeFileSync(path.join(DATA_DIR, "scale.json"), JSON.stringify(emptyScale, null, 2) + "\n");
  console.log("Reset workspace to clean starter state. Run `npm run demo:seed` anytime to restore demo data.");
} else {
  console.error("Usage: node scripts/demo-state.mjs [seed|reset]");
  process.exit(1);
}
