import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "..");
const DASHBOARD = path.join(ROOT, "dashboard");
const DATA_DIR = path.join(ROOT, "data");
const BRAIN_DIR = path.join(ROOT, "brain");
const CLAUDE_DIR = path.join(ROOT, ".claude");
const CLIENTS_DIR = path.join(ROOT, "clients");
const API_DIR = path.join(DASHBOARD, "src", "app", "api");
const API_BACKUP = path.join(DASHBOARD, ".api-route-backup");
const PROJECT_NAME = "ai-search-os-demo";

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

function buildSanitizedSnapshot() {
  const agency = readJson(path.join(DATA_DIR, "agency.json"));
  const pipeline = readJson(path.join(DATA_DIR, "pipeline.json"));
  const clientsWrap = readJson(path.join(DATA_DIR, "clients.json"));
  const scale = readJson(path.join(DATA_DIR, "scale.json"));

  const brainFiles = [];
  const claudeMd = path.join(ROOT, "CLAUDE.md");
  if (fs.existsSync(claudeMd)) {
    const stat = fs.statSync(claudeMd);
    brainFiles.push({
      name: "CLAUDE.md",
      relativePath: "CLAUDE.md",
      content: fs.readFileSync(claudeMd, "utf8"),
      updatedAt: stat.mtime.toISOString(),
      sizeBytes: stat.size,
    });
  }
  for (const f of fs.readdirSync(BRAIN_DIR).sort()) {
    if (!f.endsWith(".md")) continue;
    const full = path.join(BRAIN_DIR, f);
    const stat = fs.statSync(full);
    brainFiles.push({
      name: f,
      relativePath: `brain/${f}`,
      content: fs.readFileSync(full, "utf8"),
      updatedAt: stat.mtime.toISOString(),
      sizeBytes: stat.size,
    });
  }

  const skillChildren = fs
    .readdirSync(path.join(CLAUDE_DIR, "skills"))
    .filter((d) => fs.statSync(path.join(CLAUDE_DIR, "skills", d)).isDirectory())
    .sort()
    .map((d) => ({
      id: `skill-${d}`,
      name: `${d}/SKILL.md`,
      path: `.claude/skills/${d}/SKILL.md`,
      kind: "file",
      description: d === "boardui" ? "BoardUI design system skill for Claude Code" : `Reusable /${d} Claude Code workflow`,
    }));

  const agentChildren = fs
    .readdirSync(path.join(CLAUDE_DIR, "agents"))
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((f) => ({
      id: `agent-${f}`,
      name: f,
      path: `.claude/agents/${f}`,
      kind: "file",
      description: `Parallel subagent definition (${f.replace(".md", "")})`,
    }));

  const clientChildren = fs
    .readdirSync(CLIENTS_DIR)
    .filter((d) => fs.statSync(path.join(CLIENTS_DIR, d)).isDirectory())
    .sort()
    .map((d) => ({
      id: `client-${d}`,
      name: `${d}/proof-kb.md`,
      path: `clients/${d}/proof-kb.md`,
      kind: "file",
      description: `Ground-truth facts, benchmarks & verified proof cards for ${d}`,
    }));

  const workspaceTree = [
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
      children: brainFiles
        .filter((f) => f.relativePath.startsWith("brain/"))
        .map((f) => ({
          id: `brain-${f.name}`,
          name: f.name,
          path: f.relativePath,
          kind: "file",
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
        kind: "file",
        description: "Live synced state file",
      })),
    },
  ];

  // Clean demo-fallback statuses (zero personal handles or local credentials).
  // The copy is the same file the local dashboard reads, so the two cannot drift.
  const integrations = readJson(path.join(DASHBOARD, "src", "lib", "integrations.json")).map((copy) => ({
    ...copy,
    connected: false,
    mode: "demo_fallback",
    maskedCredential: "Demo fallback active",
    mcpConfigured: false,
  }));

  return {
    loadedAt: new Date().toISOString(),
    workspacePath: "~/ai-search-os",
    agency,
    pipeline,
    clients: clientsWrap.clients ?? [],
    scale,
    brainFiles,
    workspaceTree,
    integrations,
  };
}

const snapshot = buildSanitizedSnapshot();
fs.writeFileSync(path.join(DASHBOARD, "public", "demo-state.json"), JSON.stringify(snapshot, null, 2) + "\n", "utf8");
console.log("Wrote sanitized dashboard/public/demo-state.json");

let movedApi = false;
try {
  if (fs.existsSync(API_DIR)) {
    fs.renameSync(API_DIR, API_BACKUP);
    movedApi = true;
  }
  fs.rmSync(path.join(DASHBOARD, ".next"), { recursive: true, force: true });
  fs.rmSync(path.join(DASHBOARD, "out"), { recursive: true, force: true });

  execSync("npm run build", {
    cwd: DASHBOARD,
    stdio: "inherit",
    env: { ...process.env, STATIC_EXPORT: "1", NEXT_PUBLIC_STATIC_DEMO: "true" },
  });
} finally {
  if (movedApi && fs.existsSync(API_BACKUP)) {
    fs.renameSync(API_BACKUP, API_DIR);
  }
}

try {
  execSync(`wrangler pages project create ${PROJECT_NAME} --production-branch main`, { stdio: "ignore" });
} catch {
  // project already exists
}

execSync(
  `wrangler pages deploy "${path.join(DASHBOARD, "out")}" --project-name ${PROJECT_NAME} --branch main --commit-dirty=true`,
  { stdio: "inherit" }
);
