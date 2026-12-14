# AI Search OS — 1 Brain + 3 Lanes Business OS for Claude Code

A complete, working **AI Business Operating System** built for **Claude Code**, demonstrated on an **AI Search Agency (SEO + GEO)** with a live file-backed **BoardUI Control Center**.

## Architecture
- **Layer 0 — The Brain (`CLAUDE.md` + `brain/`):** Company rules, offer, ICP, pricing, writing voice, and the swap guide to run this exact OS on *any* business.
- **Lane 1 — Get Clients (`data/pipeline.json` + `/prospect`):** Prospect qualification, live site & AI-search visibility teardowns, human-approved outreach staging, and inbound proof posts.
- **Lane 2 — Deliver Service (`clients/` + `data/clients.json` + `/deliver`):** Day 1 technical/AI-crawler fixes & verified proof base, Weekly Google + AI Search pages & authority queues, Monthly page-2 ranking refreshes — shipping review-ready Pull Requests instead of audit PDFs.
- **Lane 3 — Scale (`data/scale.json` + `/autopilot` + `/ceo-brief`):** Parallel multi-client autopilot, automated monthly ROI reporting, daily Founder Briefing, and the double compounding loop.

## Quickstart (60 Seconds)

```bash
# 1. Install dashboard dependencies
npm --prefix dashboard install

# 2. Launch the live Control Center (pre-loaded with realistic agency data)
npm run dev
```

Open **http://localhost:3000** in your browser. Any edit Claude Code makes to `brain/` or `data/` updates the dashboard live in real time.

## Plug In Your 4 Real APIs (Optional — Works Out of the Box Without Keys)

```bash
cp .env.example .env
cp .mcp.json.example .mcp.json
```

1. **DataForSEO MCP** — Google SERPs, keywords, and **LLM mentions & citations** across ChatGPT, Perplexity, Claude, Gemini, and Google AI Overviews.
2. **Google Search Console + LinkDR MCP (`https://linkdr.com/mcp`)** — Free read-only clicks, impressions, rankings and page-2 keywords, plus prefilled LinkDR backlink quotes. It never charges a card: you approve and pay in the browser.
3. **GitHub CLI (`gh auth login`)** — Opens real Pull Requests and diffs directly on client repositories.
4. **Gmail MCP** — Stages personalized outreach drafts and monthly client ROI reports.

## Switching Between Demo Data & Clean Workspace

```bash
npm run demo:seed    # Restore full agency demo dataset (7 clients, 10 prospects, 12-month history)
npm run demo:reset   # Wipe to a clean starter state for your own business
```
