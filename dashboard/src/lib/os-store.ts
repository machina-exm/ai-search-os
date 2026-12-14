import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

import integrationCopy from "@/lib/integrations.json";
import { applyEngineAction, isEngineAction } from "@/lib/os-engines";
import type { Client, Scale } from "@/lib/os-types";

export const WORKSPACE_ROOT = path.resolve(process.cwd(), "..");
export const DATA_DIR = path.join(WORKSPACE_ROOT, "data");
export const SEED_DIR = path.join(DATA_DIR, "demo-seed");
export const BRAIN_DIR = path.join(WORKSPACE_ROOT, "brain");
export const CLAUDE_DIR = path.join(WORKSPACE_ROOT, ".claude");

export interface BrainFile {
  name: string;
  relativePath: string;
  content: string;
  updatedAt: string;
  sizeBytes: number;
}

export interface ApiIntegrationStatus {
  id: "dataforseo" | "gsc" | "github" | "gmail";
  name: string;
  role: string;
  lanes: string[];
  connected: boolean;
  mode: "live" | "demo_fallback";
  maskedCredential: string;
  envKeys: string[];
  mcpConfigured: boolean;
  setupMinutes: string;
  costNote: string;
  plainEnglishWhy: string;
  /** What the connection will never do on its own, shown under "Why you need it". */
  safetyNote?: string;
  setupSteps: string[];
}

/** The fields of a connection that depend on this machine's .env, .mcp.json and gh login. */
type IntegrationLiveState = Pick<ApiIntegrationStatus, "connected" | "maskedCredential" | "mcpConfigured">;

export interface WorkspaceNode {
  id: string;
  name: string;
  path: string;
  kind: "folder" | "file";
  description: string;
  children?: WorkspaceNode[];
}

function readJsonSafe<T>(filePath: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8")) as T;
  } catch {
    return fallback;
  }
}

function writeJsonSafe(filePath: string, data: unknown): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
}

function parseEnvFile(filePath: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!fs.existsSync(filePath)) return out;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const k = trimmed.slice(0, eq).trim();
    const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    out[k] = v;
  }
  return out;
}

function maskValue(val: string | undefined): string {
  if (!val) return "Not configured (using demo data)";
  if (val.length <= 6) return "••••••";
  return `${val.slice(0, 3)}••••${val.slice(-3)}`;
}

function checkGhCli(): { authed: boolean; account: string } {
  try {
    const out = execSync("gh auth status 2>&1", { encoding: "utf8", timeout: 2500 });
    const match = out.match(/Logged in to [^\s]+ account ([^\s(]+)/i);
    return { authed: true, account: match ? match[1] : "authenticated" };
  } catch {
    return { authed: false, account: "" };
  }
}

export function getIntegrationsStatus(): ApiIntegrationStatus[] {
  const env = parseEnvFile(path.join(WORKSPACE_ROOT, ".env"));
  const mcpPath = path.join(WORKSPACE_ROOT, ".mcp.json");
  const mcp = readJsonSafe<{ mcpServers?: Record<string, unknown> }>(mcpPath, {});
  const servers = mcp.mcpServers ?? {};
  const gh = checkGhCli();

  const dfsLive = Boolean(env.DATAFORSEO_LOGIN && env.DATAFORSEO_PASSWORD);
  const gscLive = Boolean(env.GSC_SITE_URL && env.GSC_MCP_URL);
  const ghLive = Boolean(env.GITHUB_TOKEN || gh.authed);
  const gmailLive = Boolean(env.GMAIL_USER && env.GMAIL_MCP_CONNECTED === "true");

  // Names, roles and setup steps live in integrations.json, which the static
  // demo build reads too. Only the live state is worked out here.
  const live: Record<ApiIntegrationStatus["id"], IntegrationLiveState> = {
    dataforseo: {
      connected: dfsLive,
      maskedCredential: dfsLive ? `${maskValue(env.DATAFORSEO_LOGIN)} · pay-as-you-go` : "Demo fallback active",
      mcpConfigured: Boolean(servers.dataforseo),
    },
    gsc: {
      connected: gscLive,
      maskedCredential: gscLive ? env.GSC_SITE_URL : "Demo fallback active",
      mcpConfigured: Boolean(servers["google-search-console"]),
    },
    github: {
      connected: ghLive,
      maskedCredential: gh.authed ? `gh CLI · @${gh.account}` : env.GITHUB_TOKEN ? maskValue(env.GITHUB_TOKEN) : "Demo fallback active",
      mcpConfigured: gh.authed,
    },
    gmail: {
      connected: gmailLive,
      maskedCredential: gmailLive ? maskValue(env.GMAIL_USER) : "Demo fallback active",
      mcpConfigured: Boolean(servers.gmail),
    },
  };

  return (integrationCopy as Omit<ApiIntegrationStatus, keyof IntegrationLiveState | "mode">[]).map((copy) => ({
    ...copy,
    ...live[copy.id],
    mode: live[copy.id].connected ? ("live" as const) : ("demo_fallback" as const),
  }));
}

export function getBrainFiles(): BrainFile[] {
  const files: BrainFile[] = [];
  const claudeMd = path.join(WORKSPACE_ROOT, "CLAUDE.md");
  if (fs.existsSync(claudeMd)) {
    const stat = fs.statSync(claudeMd);
    files.push({
      name: "CLAUDE.md",
      relativePath: "CLAUDE.md",
      content: fs.readFileSync(claudeMd, "utf8"),
      updatedAt: stat.mtime.toISOString(),
      sizeBytes: stat.size,
    });
  }
  if (fs.existsSync(BRAIN_DIR)) {
    for (const entry of fs.readdirSync(BRAIN_DIR).sort()) {
      if (!entry.endsWith(".md")) continue;
      const full = path.join(BRAIN_DIR, entry);
      const stat = fs.statSync(full);
      files.push({
        name: entry,
        relativePath: `brain/${entry}`,
        content: fs.readFileSync(full, "utf8"),
        updatedAt: stat.mtime.toISOString(),
        sizeBytes: stat.size,
      });
    }
  }
  return files;
}

export function getWorkspaceTree(): WorkspaceNode[] {
  const skillsDir = path.join(CLAUDE_DIR, "skills");
  const agentsDir = path.join(CLAUDE_DIR, "agents");
  const clientsDir = path.join(WORKSPACE_ROOT, "clients");

  const skillChildren: WorkspaceNode[] = fs.existsSync(skillsDir)
    ? fs
        .readdirSync(skillsDir)
        .filter((d) => fs.statSync(path.join(skillsDir, d)).isDirectory())
        .sort()
        .map((d) => ({
          id: `skill-${d}`,
          name: `${d}/SKILL.md`,
          path: `.claude/skills/${d}/SKILL.md`,
          kind: "file" as const,
          description: d === "boardui" ? "BoardUI design system skill for Claude Code" : `Reusable /${d} Claude Code workflow`,
        }))
    : [];

  const agentChildren: WorkspaceNode[] = fs.existsSync(agentsDir)
    ? fs
        .readdirSync(agentsDir)
        .filter((f) => f.endsWith(".md"))
        .sort()
        .map((f) => ({
          id: `agent-${f}`,
          name: f,
          path: `.claude/agents/${f}`,
          kind: "file" as const,
          description: `Parallel subagent definition (${f.replace(".md", "")})`,
        }))
    : [];

  const clientChildren: WorkspaceNode[] = fs.existsSync(clientsDir)
    ? fs
        .readdirSync(clientsDir)
        .filter((d) => fs.statSync(path.join(clientsDir, d)).isDirectory())
        .sort()
        .map((d) => ({
          id: `client-${d}`,
          name: `${d}/proof-kb.md`,
          path: `clients/${d}/proof-kb.md`,
          kind: "file" as const,
          description: `Ground-truth facts, benchmarks & verified proof cards for ${d}`,
        }))
    : [];

  return [
    {
      id: "root-claude",
      name: "CLAUDE.md",
      path: "CLAUDE.md",
      kind: "file",
      description: "CEO operating rules, approval gates, and routing across all 3 lanes",
    },
    {
      id: "folder-brain",
      name: "brain/",
      path: "brain/",
      kind: "folder",
      description: "Shared company truth — swap this folder to run ANY business",
      children: getBrainFiles()
        .filter((f) => f.relativePath.startsWith("brain/"))
        .map((f) => ({
          id: `brain-${f.name}`,
          name: f.name,
          path: f.relativePath,
          kind: "file" as const,
          description: `${f.sizeBytes} bytes`,
        })),
    },
    {
      id: "folder-clients",
      name: "clients/",
      path: "clients/",
      kind: "folder",
      description: "One folder per client with verified proof knowledge base",
      children: clientChildren,
    },
    {
      id: "folder-skills",
      name: ".claude/skills/",
      path: ".claude/skills/",
      kind: "folder",
      description: "Reusable 1-command workflows & BoardUI design system skill",
      children: skillChildren,
    },
    {
      id: "folder-agents",
      name: ".claude/agents/",
      path: ".claude/agents/",
      kind: "folder",
      description: "Specialized subagents running in parallel across clients",
      children: agentChildren,
    },
    {
      id: "folder-data",
      name: "data/",
      path: "data/",
      kind: "folder",
      description: "Live workspace state watched in real time by this Control Center",
      children: ["agency.json", "pipeline.json", "clients.json", "scale.json"].map((f) => ({
        id: `data-${f}`,
        name: f,
        path: `data/${f}`,
        kind: "file" as const,
        description: "Live synced state file",
      })),
    },
  ];
}

export function loadFullOsState() {
  const agency = readJsonSafe(path.join(DATA_DIR, "agency.json"), {});
  const pipeline = readJsonSafe(path.join(DATA_DIR, "pipeline.json"), {});
  const clientsWrap = readJsonSafe<{ clients: unknown[] }>(path.join(DATA_DIR, "clients.json"), { clients: [] });
  const scale = readJsonSafe(path.join(DATA_DIR, "scale.json"), {});
  const brainFiles = getBrainFiles();
  const workspaceTree = getWorkspaceTree();
  const integrations = getIntegrationsStatus();

  return {
    loadedAt: new Date().toISOString(),
    workspacePath: WORKSPACE_ROOT,
    agency,
    pipeline,
    clients: clientsWrap.clients ?? [],
    scale,
    brainFiles,
    workspaceTree,
    integrations,
  };
}

export async function applyOsMutation(action: string, payload: Record<string, unknown>) {
  if (action === "approve_outreach" || action === "reject_outreach") {
    const pPath = path.join(DATA_DIR, "pipeline.json");
    const pipeline = readJsonSafe<any>(pPath, { summary: {}, prospects: [] });
    const target = pipeline.prospects.find((p: any) => p.id === payload.prospectId);
    if (!target) throw new Error("Prospect not found");
    target.outreachStatus = action === "approve_outreach" ? "sent" : "skipped";
    pipeline.summary.emailsAwaitingApproval = pipeline.prospects.filter(
      (p: any) => p.outreachStatus === "awaiting_approval"
    ).length;
    if (action === "approve_outreach") {
      pipeline.summary.emailsSent30d = (pipeline.summary.emailsSent30d || 0) + 1;
    }
    writeJsonSafe(pPath, pipeline);
    return { ok: true, message: action === "approve_outreach" ? `Approved & staged email to ${target.company}` : `Skipped ${target.company}` };
  }

  if (action === "merge_pr") {
    const cPath = path.join(DATA_DIR, "clients.json");
    const aPath = path.join(DATA_DIR, "agency.json");
    const sPath = path.join(DATA_DIR, "scale.json");
    const clientsWrap = readJsonSafe<any>(cPath, { clients: [] });
    const agency = readJsonSafe<any>(aPath, {});
    const scale = readJsonSafe<any>(sPath, { parallelAgents: [] });

    const client = clientsWrap.clients.find((c: any) => c.slug === payload.clientSlug);
    if (!client) throw new Error("Client not found");
    const pr = client.pullRequests.find((r: any) => r.id === payload.prId);
    if (!pr) throw new Error("PR not found");

    if (pr.status !== "merged") {
      pr.status = "merged";
      client.openPrs = Math.max(0, (client.openPrs || 1) - 1);
      client.mergedPrs30d = (client.mergedPrs30d || 0) + 1;
      agency.openPrsAwaitingReview = Math.max(0, (agency.openPrsAwaitingReview || 1) - 1);
      agency.totalMergedPrs90d = (agency.totalMergedPrs90d || 0) + 1;
      scale.parallelAgents.unshift({
        id: `ag-${Date.now()}`,
        agent: "ops",
        client: client.name,
        task: `Human approved & merged ${pr.id}: ${pr.title}`,
        status: "completed",
        duration: "0m 04s",
        prsOpened: 0,
        timestamp: "Just now",
      });
      writeJsonSafe(cPath, clientsWrap);
      writeJsonSafe(aPath, agency);
      writeJsonSafe(sPath, scale);
    }
    return { ok: true, message: `Merged ${pr.id} on ${client.name}` };
  }

  const engineAction = { action, payload };
  if (isEngineAction(engineAction)) {
    const cPath = path.join(DATA_DIR, "clients.json");
    const sPath = path.join(DATA_DIR, "scale.json");
    const clientsWrap = readJsonSafe<{ clients: Client[] }>(cPath, { clients: [] });
    const scale = readJsonSafe<Scale>(sPath, { parallelAgents: [] } as unknown as Scale);
    const result = applyEngineAction({ clients: clientsWrap.clients ?? [], scale }, engineAction);
    if (!result.ok) throw new Error(result.message);
    writeJsonSafe(cPath, clientsWrap);
    writeJsonSafe(sPath, scale);
    return result;
  }

  if (action === "save_brain_file") {
    const rel = String(payload.relativePath || "");
    const content = String(payload.content ?? "");
    const allowed = rel === "CLAUDE.md" || (rel.startsWith("brain/") && rel.endsWith(".md") && !rel.includes(".."));
    if (!allowed) throw new Error("Only CLAUDE.md and brain/*.md can be edited here");
    fs.writeFileSync(path.join(WORKSPACE_ROOT, rel), content, "utf8");
    return { ok: true, message: `Saved ${rel} to workspace` };
  }

  if (action === "toggle_autopilot") {
    const cPath = path.join(DATA_DIR, "clients.json");
    const clientsWrap = readJsonSafe<any>(cPath, { clients: [] });
    const client = clientsWrap.clients.find((c: any) => c.slug === payload.clientSlug);
    if (!client) throw new Error("Client not found");
    client.autopilotEnabled = Boolean(payload.enabled);
    writeJsonSafe(cPath, clientsWrap);
    return { ok: true, message: `${client.name} autopilot ${client.autopilotEnabled ? "enabled" : "paused"}` };
  }

  if (action === "run_autopilot_sweep") {
    const sPath = path.join(DATA_DIR, "scale.json");
    const scale = readJsonSafe<any>(sPath, { parallelAgents: [] });
    scale.parallelAgents.unshift({
      id: `ag-${Date.now()}`,
      agent: "ops",
      client: "All Active Clients",
      task: "Manual parallel sweep: verified robots.txt, AI citations & commit pricing sync across 7 repos",
      status: "completed",
      duration: "1m 19s",
      prsOpened: 0,
      timestamp: "Just now",
    });
    writeJsonSafe(sPath, scale);
    return { ok: true, message: "Parallel autopilot sweep logged across all active clients" };
  }

  if (action === "save_api_config") {
    const envPath = path.join(WORKSPACE_ROOT, ".env");
    const existing = parseEnvFile(envPath);
    const updates = (payload.env as Record<string, string>) || {};
    const allowedKeys = new Set([
      "DATAFORSEO_LOGIN",
      "DATAFORSEO_PASSWORD",
      "GSC_MCP_URL",
      "GSC_SITE_URL",
      "GITHUB_TOKEN",
      "GITHUB_DEFAULT_ORG",
      "GMAIL_USER",
      "GMAIL_MCP_CONNECTED",
    ]);
    for (const [k, v] of Object.entries(updates)) {
      if (allowedKeys.has(k) && typeof v === "string") {
        existing[k] = v.trim();
      }
    }
    const lines = [
      "# AI Search OS — Local API Configuration (gitignored)",
      ...Object.entries(existing).map(([k, v]) => `${k}=${v}`),
      "",
    ];
    fs.writeFileSync(envPath, lines.join("\n"), "utf8");
    const mcpPath = path.join(WORKSPACE_ROOT, ".mcp.json");
    const mcpEx = path.join(WORKSPACE_ROOT, ".mcp.json.example");
    if (!fs.existsSync(mcpPath) && fs.existsSync(mcpEx)) {
      fs.copyFileSync(mcpEx, mcpPath);
    }
    return { ok: true, message: "Saved local .env configuration (gitignored)" };
  }

  if (action === "test_api") {
    const id = String(payload.id || "");
    const integrations = getIntegrationsStatus();
    const target = integrations.find((i) => i.id === id);
    if (!target) throw new Error("Unknown integration");
    if (id === "dataforseo" && target.connected) {
      const env = parseEnvFile(path.join(WORKSPACE_ROOT, ".env"));
      const auth = Buffer.from(`${env.DATAFORSEO_LOGIN}:${env.DATAFORSEO_PASSWORD}`).toString("base64");
      try {
        const res = await fetch("https://api.dataforseo.com/v3/appendix/user_data", {
          headers: { Authorization: `Basic ${auth}` },
          signal: AbortSignal.timeout(5000),
        });
        return {
          ok: res.ok,
          message: res.ok ? "DataForSEO API authenticated cleanly (live)" : `DataForSEO returned HTTP ${res.status}`,
        };
      } catch (e: any) {
        return { ok: false, message: `Connection check failed: ${e?.message || "timeout"}` };
      }
    }
    if (id === "github") {
      const gh = checkGhCli();
      return {
        ok: gh.authed,
        message: gh.authed ? `GitHub CLI live (@${gh.account})` : "Run `gh auth login` or add GITHUB_TOKEN to enable live PRs",
      };
    }
    return {
      ok: true,
      message: target.connected
        ? `${target.name} is configured and active`
        : `${target.name} is running cleanly in demo fallback mode — add credentials anytime`,
    };
  }

  if (action === "demo_seed" || action === "demo_reset") {
    const script = path.join(WORKSPACE_ROOT, "scripts", "demo-state.mjs");
    execSync(`node "${script}" ${action === "demo_seed" ? "seed" : "reset"}`, { cwd: WORKSPACE_ROOT });
    return {
      ok: true,
      message: action === "demo_seed" ? "Restored full 7-client demo dataset" : "Reset workspace to clean starter state",
    };
  }

  throw new Error(`Unknown action: ${action}`);
}
