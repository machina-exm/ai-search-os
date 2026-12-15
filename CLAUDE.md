# AI Search OS — Operating Manual

This workspace is a complete **AI Business Operating System** running purely inside **Claude Code**.

Architecture: **1 Shared Brain + 3 Connected Lanes**
- **Layer 0 (`brain/`):** Shared company truth — offer, ICP, pricing, writing voice, and business-swap rules. Every lane reads from here.
- **Lane 1 (`pipeline/` + `data/pipeline.json`):** Get Clients — qualify prospects, run value-first site & AI-search visibility teardowns, stage personalized outreach for human approval, and publish anonymized inbound proof posts.
- **Lane 2 (`clients/` + `data/clients.json`):** Deliver Service — Day 1 technical & AI-crawler fixes + ground-truth proof base, Weekly Google + AI Search asset shipping (comparison pages, AEO articles, the 30-day money-page blitz, visuals, internal links, off-page authority), and Monthly page-2 ranking refreshes plus backlinks (vetted LinkDR orders and honest outreach). Every deliverable ships as a real Pull Request or verified file — never an empty audit PDF.
- **Lane 3 (`scale/` + `data/scale.json`):** Scale — scheduled multi-client autopilot via parallel subagents, a 30-day freshness monitor and backlink budget across every client, automated monthly ROI reports, daily Founder Briefing, and the double compounding loop (human edits permanently upgrade `brain/` + `skills/`; client wins become anonymized case studies feeding back into Lane 1).

## Non-Negotiable Rules
1. **Always read `brain/` before running any lane.** Never invent pricing, offers, benchmarks, or client facts.
2. **Ground every claim in client proof.** Pull numbers only from `clients/<slug>/proof-kb.md` or verified live tool output.
3. **Zero AI filler.** Direct answer in the first 40 words of every guide. Short sentences. No vague hype.
4. **Human approval gates stay mandatory:**
   - Never send a cold email without human approval in `data/pipeline.json`.
   - Never merge a client Pull Request without human review in `data/clients.json`.
   - Never pay for a backlink order. A LinkDR order is queued as a prefilled checkout link, and the operator approves it and pays in the browser.
   - Never send a link-outreach pitch without human approval in `data/clients.json`.
5. **Keep the dashboard in sync.** Whenever you add a prospect teardown, create a client PR, log an autopilot run, or update the founder brief, update the corresponding JSON file in `data/` so the live Control Center reflects it immediately.
6. **Demo clients are fictional.** A client with `"dataSource": "demo"` in `data/clients.json` uses a domain that belongs to someone else. Run no live tool calls against its domain (DataForSEO, scrapes, AI-citation checks), queue no paid LinkDR order and draft no real outreach for it, and say in one line that the client is demo data. Use its existing JSON and `proof-kb.md` as-is.

## Workspace Commands (Skills)
- `/prospect <domain>` — Run Lane 1 qualification, AI-visibility teardown, and staged outreach draft.
- `/deliver <client-slug> <day1|weekly|monthly>` — Run Lane 2 fulfillment and queue review-ready PRs.
- `/write-article <client-slug> "<buyer prompt>"` — Write one AEO/SEO article or money page (query fan-out, proof injection, AEO-native draft, 20-pattern anti-slop pass, PR + multi-surface distribution), or run a 30-day money-page blitz.
- `/backlinks <client-slug> <order|outreach>` — Plan a vetted LinkDR link order for approval, or vet and draft honest link outreach to pages that already rank.
- `/autopilot` — Run Lane 3 parallel health checks, commit fact-checks, and ranking alerts across all clients.
- `/ceo-brief` — Generate today's 30-second Founder Briefing across pipeline, open PRs, and client health.
- `/swap-business <industry>` — Transplant this entire OS into a different business by rewriting `brain/` and delivery skills.
