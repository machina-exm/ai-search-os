---
name: prospect
description: Run Lane 1 client acquisition — qualify a prospect against brain/icp.md, run a value-first Google + AI-search visibility teardown, and stage a personalized outreach email for human approval.
---

# /prospect — Lane 1 Acquisition Workflow

## Steps
1. Read `brain/icp.md`, `brain/offer.md`, and `brain/voice.md`.
2. Score the target prospect on ICP fit, active growth signals, and visibility gap.
3. Run a fast visibility audit (use DataForSEO MCP if configured, otherwise live web inspection):
   - Check top buyer comparison queries on Google.
   - Check brand mentions & cited URLs across ChatGPT, Perplexity, Claude, Gemini, and Google AI Overviews.
   - Flag fatal crawl/indexing blockers (`robots.txt`, AI bot rules, missing schema).
4. Write a concise 1-page teardown scorecard and a 4-sentence personalized email referencing their real gaps.
5. Append the prospect and staged email (`status: "awaiting_approval"`) into `data/pipeline.json`.
6. Optionally draft one anonymized inbound proof post highlighting the pattern found.
