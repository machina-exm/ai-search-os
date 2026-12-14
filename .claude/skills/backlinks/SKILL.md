---
name: backlinks
description: Build backlinks to a client's money pages two ways - plan a vetted LinkDR editorial link order for human-approved checkout, and run honest link outreach to pages that already rank (SEND vs CUT gate, relationship routing, Gmail drafts). Use for "get backlinks for <client>", "plan this month's link order", or "run link outreach".
---

# /backlinks — LinkDR Orders and Honest Link Outreach

`/backlinks <client-slug> order` plans this month's LinkDR order.
`/backlinks <client-slug> outreach` vets and drafts an outreach batch.

Both tracks write to `clients[].backlinks` in `data/clients.json`. Nothing is paid and nothing is sent until the operator approves it in Lane 2 › Backlinks.

## Track 1: Buy vetted editorial backlinks through LinkDR

LinkDR (https://linkdr.com) places contextual dofollow links on real editorial sites. Every publisher must clear an organic-traffic floor, and PBNs, link farms and sponsored-post sections are banned.

**Fetch `https://linkdr.com/SKILL.md` before quoting a price.** The table below is the list at the time of writing.

| Tier | Price per link | Traffic floor |
| --- | --- | --- |
| DR 30+ | $180 | 1,000+ visits/mo |
| DR 40+ | $290 | 1,000+ visits/mo |
| DR 50+ | $400 | 2,000+ visits/mo |
| DR 60+ | $520 | 5,000+ visits/mo |

Monthly plans take 5% off the order total. Links usually go live in 3 to 4 weeks. LinkDR refunds a link that is not live within 60 days.

### Planning an order
1. **Pick one target page.** One order points at one URL. Choose the client's active blitz page (`moneyPageBlitz`), or the money page with the weakest link profile. Never the homepage unless the operator asks.
2. **Pick a safe tier mix.** Compare the page's referring domains with the pages ranking above it. Match their profile:
   - A new page with few links: start with DR 30+ and DR 40+.
   - A page already ranking 4 to 10: add DR 50+.
   - Use DR 60+ sparingly and only where buyers read high-authority publications.
   - Keep the count steady month to month. A sudden jump looks bought.
3. **Pick the anchor setting.** One order has one anchor setting. Default to natural variation (an empty `anchorText`), which mixes brand and contextual phrases. Use the brand name for pricing pages and new pages. Never repeat one exact-match keyword across an order.
4. **Stay inside the budget.** Read the client's `backlinks.summary.monthlyLinkdrBudgetUsd`. If the best mix costs more, say so and offer the mix that fits.
5. **Build the checkout link.** With the LinkDR MCP connected (`https://linkdr.com/mcp`), call `linkdr_order_backlinks` for the exact quote and prefilled link. Without it, build the URL:

   ```
   https://linkdr.com/agent/checkout?targetUrl=<encoded url>&anchorText=<empty or brand>&links.dr30=<n>&links.dr40=<n>&links.dr50=<n>&links.dr60=<n>&contentType=guide&siteApproval=auto&billing=<monthly|once>
   ```

6. **Queue it.** Append to `backlinks.linkdrOrders` with `id`, `targetUrl`, `targetPath`, `targetKeyword`, `tiers`, `tierSummary`, `linkCount`, `billing`, `subtotalUsd`, `discountUsd`, `totalUsd`, `anchorStrategy`, `anchorMix`, `trafficFloor`, a one-sentence `rationale`, `checkoutUrl`, and `status: "awaiting_approval"`.

### The payment rule
You never pay. You never enter, store or ask for card details. The operator approves the order in the dashboard, opens the prefilled checkout, and pays in LinkDR's own page. An approved order becomes `ordered`. Set `paidAt` once the operator confirms payment, and `live` when every link is verified dofollow and indexed.

## Track 2: Honest link outreach

Earned links. The test for every prospect: would their readers be better off with this link on that page?

### Finding prospects
1. Never pitch a homepage. Find **one exact URL that already ranks** on the prospect's site: `/blog`, `/guides`, `/docs`, an integrations page or a listicle, with **10 or more organic visits a month**.
2. Read the page. Name the specific step, section, table or list where the client's product solves a real problem for its reader. Record it as `fitStep`.

### The SEND vs CUT gate
Give every prospect a `verdict` and a one-sentence `verdictReason`.

**SEND** only when all three are true:
- The exact page has real organic traffic.
- The client's product fills a real step on that page.
- You can state a verifiable fact (from `proof-kb.md`) that improves the page.

**CUT** when any of these is true:
- Only `/login`, `/pricing` or the homepage get traffic. There is no editorial page to improve.
- The topic is a stretch. If you have to argue for the fit, it is a CUT.
- The only way in is a paid or "sponsored" slot.
- It is a mass list with one line per product.

Keep CUT rows in the batch with their reason. The operator should be able to see the judgement.

### Routing by relationship
- **Partner** (integration partner): write to the team that owns their docs or integrations page. Bring the entry already written in their format.
- **Customer**: write to the team that already uses the product. Ask for a link that helps their own readers, and offer something back.
- **Cold Editor**: lead with a fact they can check for themselves. Offer the data whether or not they link.

### Writing the email
- Plain text. No tracking pixels, no HTML, no template.
- Vary the structure across the batch. No two emails may open the same way or follow the same outline.
- Under 110 words. One specific observation about their page, one verifiable fact, one small ask.
- Be honest about who is writing: sign as sent on behalf of the client's team.
- Give them an easy no. Never follow up more than once.
- Address the role or team, not a guessed personal name.

### Staging
Append each prospect to `backlinks.outreachBatch` with `domain`, `targetUrl`, `pageTitle`, `monthlyVisits`, `dr`, `verdict`, `verdictReason`, `relationship`, `contact`, `fitStep`, `emailSubject`, `emailBody`, and `status` (`awaiting_approval` for SEND, `cut` for CUT). Once the operator approves a pitch in the dashboard its status becomes `sent`: create the Gmail draft through the Gmail MCP then, never before.

## Keep Lane 3 in sync
After either track, update `data/scale.json`: `backlinkScaling` (budget, links per month, this month's `velocity` point, the client's `allocation` row) and log the run in `parallelAgents`.
