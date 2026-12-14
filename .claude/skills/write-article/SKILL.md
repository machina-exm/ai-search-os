---
name: write-article
description: Write one AEO/SEO article or money page for a client (query fan-out, proof injection, AEO-native draft, 20-pattern anti-slop pass, pull request plus multi-surface distribution), or run a 30-day money-page blitz. Use for "write an article for <client>", "start a blitz on <page>", or any missed buyer prompt in data/clients.json.
---

# /write-article — AEO/SEO Article Writer and 30-Day Money-Page Blitz

`/write-article <client-slug> "<buyer prompt>"` writes one page.
`/write-article <client-slug> blitz <route>` starts or advances a 30-day blitz.

Read `brain/voice.md` and `clients/<slug>/proof-kb.md` before either. Every stage change is written to `data/clients.json` so the Control Center shows it live.

## Part 1: One page, four steps

Each article lives in `clients[].articleEngine.articles` and moves through `stage`:
`Fan-Out` → `Proof Grounded` → `AEO Draft` → `Anti-Slop QA` → `PR Ready` → `PR Pushed`.

### Step 1. Query fan-out research
AI engines split one buyer prompt into dozens of sub-questions and answer from whichever pages cover them. Covering one keyword is not enough.

1. Start from a prompt in `missedPrompts` (or the one given).
2. List every sub-question a buyer would need answered: price, setup time, limits, comparisons, migration, "is X included". Use DataForSEO (`AI_OPTIMIZATION`, `KEYWORDS_DATA`) when connected. Aim for 25 to 50.
3. Mark which sub-questions an existing page already answers. The rest are this page's job or a sibling page's.
4. Write `buyerPrompt`, `fanOutQueries`, `fanOutCovered` and three `fanOutSample` questions. Set `stage: "Fan-Out"`.

### Step 2. Proof injection
1. For every number the page will state, find its proof card in `proof-kb.md`.
2. No proof card, no number. Cut the claim or ask the operator for the source. Never estimate, round up or invent a statistic.
3. Record `proofCardsUsed`. Set `stage: "Proof Grounded"`.

### Step 3. AEO-native drafting
The page must pass all of these before it leaves this step:

- **BLUF in 40 words.** The direct answer, with its number, is the first 40 words. No scene-setting above it.
- **Question H2s.** Each heading is a sub-question from the fan-out, phrased the way a buyer types it.
- **Atomic sections.** Every section makes sense quoted alone. No "as mentioned above", no pronoun that points at another section.
- **HTML comparison tables.** Real `<table>` markup, never an image or a client-rendered widget. Include a row where the competitor wins.
- **Under 1,200 words.** Target 850 to 1,200. Longer drafts are padded: cut until every sentence carries a fact.
- **Schema and links.** `FAQPage` and `Article` JSON-LD, plus contextual internal links into `/pricing` and the nearest `/vs/` page.

Record `wordCount`, `bluf40w`, `atomicSections`, `questionH2Count`, `comparisonTables`. Set `stage: "AEO Draft"`.

### Step 4. The 20-pattern anti-slop pass
Score the draft out of 100. Every tell found costs points, and the page ships at **0 found**. Record `slopTellsFound`, up to three `slopTellSamples`, and `antiSlopScore`. A draft with tells left sits at `stage: "Anti-Slop QA"` until the operator runs the pass from the dashboard or you fix it and set `stage: "PR Ready"`.

The 20 patterns:

1. A stock opener ("In today's…", "In the ever-evolving world of…").
2. The answer buried below the first 40 words.
3. Hype adjectives with no number beside them (seamless, robust, blazing fast, game-changing).
4. "It's not just X, it's Y" contrast frames.
5. Rule-of-three lists that carry no data.
6. Em-dash asides, more than one per section.
7. "Let's dive in", "Here's the thing" and other throat-clearing transitions.
8. A rhetorical question the next sentence answers.
9. Sentences starting with "Moreover", "Furthermore" or "Additionally".
10. "Not only… but also".
11. Hedge stacks (may, might, could potentially) in one sentence.
12. A bold phrase opening every bullet.
13. A closing paragraph that restates the intro.
14. A heading that says "Conclusion", "Final thoughts" or "Overview".
15. A section that ends on a one-line moral.
16. "Unlock", "supercharge", "elevate", "leverage", "navigate the complex".
17. A statistic with no proof card behind it.
18. A section that depends on another section to make sense.
19. A numbered list where every item opens with the same verb form.
20. Filler that could be deleted without losing a fact.

### Step 5. Push to repo and build consensus
1. Open a pull request in the client repo with the page, its schema and its internal links. Add the PR to `pullRequests` and set the article's `prId` and `stage: "PR Pushed"`. Never merge: the operator approves in Lane 2.
2. AI engines trust a claim they see on several trusted domains. Rewrite the page's key takeaways, natively for each surface, and queue them: **YouTube, Reddit, LinkedIn, Medium, X Articles, Press Release**. Same facts, same numbers, different format. Never paste the article.
3. Record each surface in `distributionChannels` once it is live.

## Part 2: The 30-day money-page blitz

Content alone stalls on page 2. A blitz concentrates a month of work on **1 to 3 money pages** per client to push each from page 2 into the top 3.

1. **Pick the pages.** Highest revenue intent, currently ranked 8 to 20, with impressions already there (`strikingDistance`). Never more than three at once.
2. **Internal links.** Every week, add contextual body links from the client's strongest pages to the blitz page.
3. **Freshness.** Change the page meaningfully at least every 7 days: a re-checked price, a new benchmark row, a new sub-question answered. ChatGPT strongly favours pages updated inside the last 30 days, so `freshnessDays` must never reach 30.
4. **Backlinks.** Point the month's link budget at the blitz page. Use `/backlinks` for the order and the outreach batch.
5. **Consensus.** Push the page's takeaways to the six surfaces above.
6. **Track it.** Keep `moneyPageBlitz[]` current: `startRank`, `currentRank`, `day`, the `trajectory` checkpoints, `internalLinksAdded`, `backlinksPointed`, `freshnessDays`, `consensusChannels`. Mirror the headline numbers in `data/scale.json` under `freshnessAndBlitz.blitzes`.
7. **Day 30.** If the page holds the top 3, set `status: "goal_reached"` and move the budget to the next money page. If not, write what blocked it in the founder brief before extending.

## Approval gates
- Never merge a pull request. Never publish to a client's social account without the operator's sign-off.
- Never state a number that is not in `proof-kb.md`.
