---
name: prospect
description: Run Lane 1 client acquisition — qualify a prospect against brain/icp.md, run a value-first Google + AI-search visibility teardown, and stage a personalized outreach email for human approval.
---

# /prospect — Lane 1 Acquisition Workflow

A full run is about 15 tool calls and under 6 minutes. Each step below is one command or one parallel batch. Before each step, post one line to the user: what you are starting and what the last step found.

## Steps

1. **Load the brain.** Read `brain/icp.md`, `brain/offer.md` and `brain/voice.md` in a single `cat`. Done when you can name the prospect's category and its rival. The rival is the one the user named. If none was named, run the `<brand> alternatives` SERP from step 3 first and take the competitor with the highest-ranking page.

2. **Crawl audit: one command.** Run `python3 scripts/prospect-crawl.py <prospect> <rival> > <scratchpad>/crawl-<prospect>.json`, then summarize the JSON with one `python3 -I` script. It takes about 5 seconds. For every domain it reports robots.txt AI-bot rules, llms.txt at the root and on `docs.<domain>`, sitemap totals and comparison-URL counts, and for each comparison page: HTTP status, whether it is in the sitemap, JSON-LD types and title. Comparison pages often live outside `/vs/`. Doppler keeps them at `/doppler-vs-<rival>` and links them only from the footer, and the script finds them through homepage links. Done when you hold those fields for the prospect and the rival.

3. **Google rankings: one parallel batch.** Send the five SERP calls and the gap-keyword call from the recipes below in a single message. Done when every buyer query has the prospect's position (or "not in top 10") and the domain at #1. If the SERP shows a prospect comparison page the crawl missed (for example `/alternatives`), rerun step 2 with that full URL appended as an extra argument.

4. **AI visibility: one parallel batch.** Send both `cross_aggregated_metrics` calls (`chat_gpt` and `google`) and both `search` calls in one message, and tell the user they take up to 2 minutes. Done when you hold prospect and rival citation counts per platform and three real buyer questions, with their answers' cited sources. DataForSEO covers ChatGPT and Google AI Overviews only. State that scope in the teardown, and claim nothing about Perplexity, Claude or Gemini without a live check of those engines.

5. **Score and write the teardown** to `pipeline/teardowns/<domain>.md`, one page. Use the scores defined under "Scores". Rank fatal blockers by revenue impact, list the top missed prompts and the rivals cited instead, and name the four week-1 PRs from `brain/offer.md` that fix them. Every number traces to the crawl JSON or a DataForSEO response. Where the prospect beats the rival, say so plainly. Done when each claim in the file has its source next to it.

6. **Draft the email.** It has exactly four sentences and follows `brain/voice.md`. Name the contact, give two real gaps with their numbers, and end with an offer to send the teardown. For the contact, look for a named Head of Growth, VP Marketing or founder on the prospect's public about, team or leadership page. When the page names nobody, set `contactName` to `"Contact not found"`, `contactRole` to `"To confirm"` and `contactEmail` to `""`, and tell the user. Done when the email has four sentences and every number in it appears in the teardown.

7. **Append to `data/pipeline.json`.** Copy the key set of the last entry in `prospects`. Use the next `pros-NN` id, set `outreachStatus` to `"awaiting_approval"` and set `createdAt` to the current UTC time. Fill every string field with a string, never `null`: the dashboard calls `.toLowerCase()` on them. Add 1 each to `summary.prospectsQualified`, `summary.teardownsGenerated` and `summary.emailsAwaitingApproval`. Done when the file parses with `python3 -c "import json;json.load(open('data/pipeline.json'))"` and the new entry is last.

8. **Optional:** draft one anonymized inbound proof post on the pattern found, as an entry in `inboundPosts` with `status: "draft"`.

## Scores

`googleScore` (0–100): the average over the step 3 buyer queries of 100 for a prospect position of 1–3, 50 for 4–10, and 0 outside the top 10.

`aiVisibilityScore` (0–100): for each platform, prospect citations ÷ (prospect citations + rival citations) × 100, averaged across `chat_gpt` and `google`. Report the raw counts next to the score, because the samples are small (often under 20 mentions).

`icpScore` (0–100): your judgment against `brain/icp.md`, with a one-line reason in the teardown.

## DataForSEO recipes

These rules exist because breaking them cost 8 minutes on the first Doppler run:

1. Every `/live` endpoint takes exactly one task per call, and extra tasks in the body are silently dropped. Run calls in parallel by sending several tool calls in one message (Labs allows 30 at once).
2. Labs rows weigh about 3 KB each, even in the AI-optimized output. Keep `limit` at 10 or below, with a comparison-intent filter. Larger results go past the tool's output cap and get saved to a file.
3. When a result is saved to a file, parse that file with one `python3 -I` script. Never send the same query again.
4. LLM Mentions calls take up to 120 seconds, so send them together and early.
5. Use `location_code: 2840` and `language_code: "en"`. ChatGPT data exists for the US and English only.

**Google SERP:** `POST /v3/serp/google/organic/live/regular`, one call per query, with the body `[{"keyword":"<q>","location_code":2840,"language_code":"en","depth":10}]`. Run these five queries: `<brand> alternatives`, `<brand> vs <rival>`, `<rival> alternatives`, `best <category> tools`, and `<category> for <the ICP use case from the prospect's homepage>`.

**Gap keywords** (the rival ranks and the prospect does not): `POST /v3/dataforseo_labs/google/domain_intersection/live` with the body
`[{"target1":"<rival>","target2":"<prospect>","location_code":2840,"language_code":"en","intersections":false,"limit":10,"filters":[["keyword_data.keyword","like","%alternative%"],"or",["keyword_data.keyword","like","% vs %"],"or",["keyword_data.keyword","like","%best %"]],"order_by":["keyword_data.keyword_info.search_volume,desc"]}]`

**AI citations, prospect vs rival:** `POST /v3/ai_optimization/llm_mentions/cross_aggregated_metrics/live`, once with `"platform":"chat_gpt"` and once with `"platform":"google"`, with the body
`[{"platform":"<p>","location_code":2840,"language_code":"en","internal_list_limit":5,"targets":[{"aggregation_key":"<prospect>","target":[{"domain":"<prospect>","search_scope":["sources"]}]},{"aggregation_key":"<rival>","target":[{"domain":"<rival>","search_scope":["sources"]}]}]}]`
Read `items[].platform[0].mentions` for each key. `total.sources_domain` gives the other domains that get cited.

**Missed buyer questions** (category answers that do not cite the prospect): `POST /v3/ai_optimization/llm_mentions/search/live`, once per platform, with the body
`[{"platform":"<p>","location_code":2840,"language_code":"en","limit":5,"order_by":["ai_search_volume,desc"],"target":[{"keyword":"<category phrase>","search_scope":["question"]},{"domain":"<prospect>","search_filter":"exclude","search_scope":["sources"]}]}]`
Each item carries `question`, `answer` and `search_results`. Quote the question, and name the brands the answer recommends.
