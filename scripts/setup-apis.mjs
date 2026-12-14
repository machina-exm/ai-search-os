import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const envExample = path.join(ROOT, ".env.example");
const envPath = path.join(ROOT, ".env");
const mcpExample = path.join(ROOT, ".mcp.json.example");
const mcpPath = path.join(ROOT, ".mcp.json");

if (!fs.existsSync(envPath)) {
  fs.copyFileSync(envExample, envPath);
  console.log("Created .env from .env.example — fill in your keys to switch from sample data to live APIs.");
} else {
  console.log(".env already exists — keeping your current keys.");
}

if (!fs.existsSync(mcpPath)) {
  fs.copyFileSync(mcpExample, mcpPath);
  console.log("Created .mcp.json from .mcp.json.example — Claude Code will load DataForSEO, GSC, and Gmail MCPs.");
} else {
  console.log(".mcp.json already exists — keeping your current MCP config.");
}

console.log("\nNext steps:");
console.log("  1. Add DATAFORSEO_LOGIN + DATAFORSEO_PASSWORD in .env (covers Google SEO + LLM Citations)");
console.log("  2. Connect Google Search Console at https://linkdr.com/gsc (1-click free MCP)");
console.log("  3. Run `gh auth login` for GitHub Pull Requests");
console.log("  4. Run Claude Code in this folder and authorize Gmail MCP when prompted");
