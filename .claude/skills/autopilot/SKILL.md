---
name: autopilot
description: Run Lane 3 multi-client autopilot across all active clients in parallel — health checks, commit fact-checks, ranking drop alerts, and review-ready Pull Requests.
---

# /autopilot — Lane 3 Multi-Client Scaling Workflow

1. Read every active client in `data/clients.json`.
2. Fan out parallel `ops` + `builder` subagents across active clients:
   - Check crawl & AI-crawler health.
   - Verify published numbers/pricing against recent product commits.
   - Detect slipping Google positions or lost AI citations.
   - Queue clean Pull Requests for human sign-off.
   - **Freshness sweep:** read `freshnessAndBlitz.pages` in `data/scale.json`. Any money page at day 25 or later of the 30-day window gets a refresh pull request (re-check prices, dates and benchmarks against `proof-kb.md`) before its AI citations drop. Reset its `freshnessDays` to 0 and set `refreshQueued`.
   - **Blitz check:** advance each active `moneyPageBlitz` by a day, record the rank checkpoint, and flag any blitz that has not moved in 7 days.
   - **Backlinks:** on the first run of the month, plan each client's LinkDR order with `/backlinks <slug> order`. Orders wait at `awaiting_approval`. Never pay for one and never send a pitch.
3. Log every run, duration, agent count, and PR created into `data/scale.json`, and keep `backlinkScaling` (budget, monthly velocity, per-client allocation) current.
4. Feed any recurring human PR edit back into `brain/` or `.claude/skills/` and log the permanent upgrade in `data/scale.json` (`compoundingLoop`).
