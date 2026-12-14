---
name: ceo-brief
description: Generate today's 30-second Founder Briefing across active MRR, open PRs waiting for review, client health alerts, and Lane 1 pipeline momentum.
---

# /ceo-brief — Daily Founder Control Tower

1. Aggregate live numbers from `data/agency.json`, `data/pipeline.json`, `data/clients.json`, and `data/scale.json`.
2. Surface the top 3 decisions needing human approval today (open PRs, staged outreach emails, and any client showing a citation or traffic dip).
3. Summarize weekly wins eligible to convert into anonymized Lane 1 case studies.
4. Write the updated briefing into `data/scale.json` (`founderBrief`).
