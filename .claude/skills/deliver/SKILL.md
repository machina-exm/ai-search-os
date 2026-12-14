---
name: deliver
description: Run Lane 2 client fulfillment (Day 1 onboarding & blocker PR, Weekly Google + AI Search asset shipping with AEO articles and the 30-day money-page blitz, or Monthly page-2 ranking refreshes and backlinks) grounded in client proof-kb.
---

# /deliver — Lane 2 Service Delivery Workflow

## Stage A: Day 1 — Onboard & Fix Fatal Blockers
1. Create/update `clients/<slug>/proof-kb.md` with verified product facts, benchmarks, pricing, and customer proof cards.
2. Audit crawlability, `robots.txt`, AI crawler rules (`GPTBot`, `PerplexityBot`, `ClaudeBot`), `llms.txt`, SSR HTML, and schema.
3. Ship an immediate PR fixing fatal blockers and generate a revenue-ordered roadmap in `data/clients.json`.

## Stage B: Weekly — Ship Google + AI Search Assets
1. Map buyer keywords and AI search prompts across awareness stages (via DataForSEO MCP when connected).
2. Identify high-intent prompts where competitors get cited and the client does not.
3. Ship high-intent `/vs/[competitor]` pages and proof-backed guides with:
   - Direct 40-word answer at the top
   - Verified data from `proof-kb.md`
   - Clean internal links into `/pricing` and `/vs/` pages
   - Zero AI filler words (pass `qa` review)
4. Queue off-page authority placements (high-ranking Reddit discussions + curated directory listings).
5. Write each new page with `/write-article <slug> "<buyer prompt>"`: query fan-out, proof injection, AEO-native draft, the 20-pattern anti-slop pass, then a pull request and multi-surface distribution.
6. Keep the client's 30-day money-page blitz moving (`/write-article <slug> blitz <route>`): weekly internal links and a freshness update on 1 to 3 money pages.

## Stage C: Monthly — Push Page 2 into Top 3
1. Pull positions 5–20 and CTR leaks via Google Search Console MCP (or `data/clients.json` snapshot).
2. Rewrite weak title tags/H1s and refresh outdated sections against the current top 10.
3. Open review-ready Pull Requests in `data/clients.json`.
4. Plan the month's backlinks with `/backlinks <slug> order` (a vetted LinkDR order waiting for the operator's approval and checkout) and `/backlinks <slug> outreach` (honest pitches to pages that already rank, staged for one-click approval).

## Approval gates
- Never merge a pull request, pay for a LinkDR order, or send a link pitch. Queue each one in `data/clients.json` for the operator.
