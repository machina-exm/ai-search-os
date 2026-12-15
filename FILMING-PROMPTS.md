# Filming Cheat Sheet — Live Claude Code Chat Prompts

## Pre-Flight (Before Hitting Record)
1. **Start the local live-sync Control Center:**
   ```bash
   cd ~/ai-search-os && npm run dev
   ```
   Open **http://localhost:3000** on the right half of your screen.
2. **Add your DataForSEO credentials once** (either in `~/ai-search-os/.env` or inside **APIs & Setup** on `localhost:3000`):
   ```env
   DATAFORSEO_LOGIN=your_email@domain.com
   DATAFORSEO_PASSWORD=your_api_password
   ```
   *(The DataForSEO MCP wrapper `./scripts/run-dataforseo-mcp.sh` loads `.env` automatically — zero shell exports needed.)*
3. **Open Claude Code in `~/ai-search-os`** on the left half of your screen:
   ```bash
   cd ~/ai-search-os && claude
   ```
4. **Reset cleanly between takes anytime:**
   ```bash
   npm run demo:seed
   ```

---

## Live Prompt 1 — Section 1: The Shared Brain (Live Dashboard Sync)
*Dashboard screen: **The Brain** (`brain/voice.md` selected)*

```text
Add one new rule to brain/voice.md: "Always include an honest 'Where the Competitor Wins' row on every /vs/ comparison page so buyers and AI engines trust the verdict." Keep it short.
```
**What happens on camera:** Claude edits `brain/voice.md` → 1 second later the Control Center flashes **"Synced live change from Claude Code"** and updates `The Brain` live.

---

## Live Prompt 2 — Section 2: Lane 1 Invisible Brand Audit (Live DataForSEO Request)
*Dashboard screen: **Lane 1: Get Clients***

```text
Run /prospect on doppler.com. Check their live robots.txt and llms.txt, compare their /vs/ sitemap coverage against rival infisical.com, use the DataForSEO MCP to pull real Google rankings + AI search visibility gaps, and add the finished teardown + 4-sentence outreach email into data/pipeline.json awaiting my approval.
```
**What happens on camera:** Viewers watch Claude Code check `doppler.com` live (404 `llms.txt`, duplicate `User-agent: *` rules in `robots.txt`, `0` `/vs/` pages vs `infisical.com`'s 24) + fire real DataForSEO requests, then the new **Doppler** prospect card + teardown + email draft pops live into **Lane 1** on the right. Click the row to open the Drawer and click **Approve & Stage Email**.

---

## Live Prompt 3 — Section 3: Lane 2 AEO Article & Backlink Plan (Optional Bonus Terminal Beat)
*Dashboard screen: **Lane 2: Deliver Service** (`Articles & Blitz` or `Backlinks`)*

```text
Use DataForSEO to check top competitor keywords for stackpulse.io around "datadog alternative for kubernetes", then run /backlinks to verify our LinkDR tier mix and 3 SEND vs CUT outreach targets for /vs/datadog.
```
**What happens on camera:** Shows real live DataForSEO keyword + competitor data feeding directly into the Lane 2 workflows, while you demo **Run Anti-Slop Pass**, **Approve LinkDR Order**, and **Approve & Merge PR** in the Control Center.

---

## Live Prompt 4 — Section 4: Lane 3 Founder Morning Briefing (`/ceo-brief`)
*Dashboard screen: **Overview** (`Today's Founder Morning Briefing`)*

```text
Run /ceo-brief across all 7 clients in data/clients.json and our Lane 1 pipeline. Update data/scale.json with today's 30-second Founder Briefing highlighting the top 3 approvals I need to sign off on today.
```
**What happens on camera:** Claude reads all workspace files, writes the fresh briefing to `data/scale.json`, and **Overview** live-updates on screen.
