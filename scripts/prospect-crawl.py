#!/usr/bin/env python3
"""One-shot crawl audit for /prospect: AI-crawler rules, llms.txt, sitemap
comparison coverage, and schema on comparison pages, for a prospect and rivals.

Usage: python3 scripts/prospect-crawl.py <prospect-domain> [<rival-domain> ...] [<prospect-page-url> ...]
Domains are bare (doppler.com). Full https:// URLs are extra prospect pages to
check (e.g. comparison pages found in the SERP but not linked from the homepage).
Prints one JSON report to stdout. Standard library only. Runs in ~10-30s.
"""
import json
import re
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urljoin, urlparse

UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 Chrome/131 Safari/537.36"
AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "ClaudeBot",
           "Claude-Web", "anthropic-ai", "Google-Extended", "CCBot", "Applebot-Extended"]
COMPARE_RE = re.compile(r"(-vs-|/vs/|/vs-|/compare|/comparison|alternative)", re.I)
MAX_SITEMAPS = 40
MAX_PAGE_CHECKS = 25


def fetch(url, limit=8_000_000):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.status, r.geturl(), r.read(limit).decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, url, ""
    except Exception as e:  # DNS, TLS, timeout
        return 0, url, f"ERROR: {e}"


def robots_report(text):
    groups, current, seen_rule = [], None, True
    for raw in text.splitlines():
        line = raw.split("#", 1)[0].strip()
        if ":" not in line:
            continue
        key, val = (s.strip() for s in line.split(":", 1))
        key = key.lower()
        if key == "user-agent":
            if seen_rule or current is None:
                current = {"agents": [], "disallow": [], "allow": []}
                groups.append(current)
                seen_rule = False
            current["agents"].append(val)
        elif key in ("disallow", "allow") and current is not None:
            seen_rule = True
            if val:
                current[key].append(val)
    blocked = {}
    for bot in AI_BOTS + ["*"]:
        for g in groups:
            if any(a.lower() == bot.lower() for a in g["agents"]) and g["disallow"]:
                blocked[bot] = g["disallow"]
    star_groups = sum(1 for g in groups if "*" in g["agents"])
    sitemaps = re.findall(r"(?im)^\s*sitemap:\s*(\S+)", text)
    return {
        "ai_bots_named": sorted({a for g in groups for a in g["agents"] if a.lower() in {b.lower() for b in AI_BOTS}}),
        "disallow_rules_by_agent": blocked,
        "duplicate_star_groups": star_groups > 1,
        "sitemaps_declared": sitemaps,
        "mentions_llms_txt": "llms.txt" in text,
    }


def collect_sitemap_urls(start_urls):
    urls, queue, seen = [], list(start_urls), set()
    while queue and len(seen) < MAX_SITEMAPS:
        sm = queue.pop(0)
        if sm in seen:
            continue
        seen.add(sm)
        status, _, body = fetch(sm)
        if status != 200:
            continue
        locs = re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", body)
        if "<sitemapindex" in body:
            queue.extend(locs)
        else:
            urls.extend(locs)
    lastmods = set(re.findall(r"<lastmod>([^<]+)</lastmod>", "".join(fetch(s)[2] for s in list(seen)[:3])))
    return urls, sorted(seen), len(lastmods)


def page_check(url, sitemap_set):
    status, final, html = fetch(url, limit=3_000_000)
    title = re.search(r"<title[^>]*>(.*?)</title>", html, re.S | re.I)
    types = sorted(set(re.findall(r'"@type"\s*:\s*"([A-Za-z]+)"', html)))
    robots_meta = re.search(r'<meta[^>]+name="robots"[^>]+content="([^"]+)"', html, re.I)
    norm = lambda u: u.rstrip("/").replace("://www.", "://")
    return {
        "url": url,
        "status": status,
        "in_sitemap": norm(url) in sitemap_set or norm(final) in sitemap_set,
        "title": title.group(1).strip() if title else None,
        "jsonld_blocks": html.count("application/ld+json"),
        "jsonld_types": types,
        "meta_robots": robots_meta.group(1) if robots_meta else None,
    }


def audit(domain, extra_pages=()):
    domain = domain.removeprefix("https://").removeprefix("http://").strip("/")
    status, home_url, home = fetch(f"https://{domain}/")
    base = f"{urlparse(home_url).scheme}://{urlparse(home_url).netloc}"
    bare = urlparse(base).netloc.removeprefix("www.")

    r_status, _, r_text = fetch(f"{base}/robots.txt")
    robots = robots_report(r_text) if r_status == 200 else {}
    llms = {}
    for u in (f"{base}/llms.txt", f"{base}/llms-full.txt", f"https://docs.{bare}/llms.txt"):
        s, _, body = fetch(u)
        is_text = s == 200 and not body.lstrip().lower().startswith(("<!doctype", "<html"))
        llms[u] = {"status": s, "real_file": is_text, "bytes": len(body) if is_text else 0}

    starts = robots.get("sitemaps_declared") or [f"{base}/sitemap.xml"]
    urls, sitemap_files, distinct_lastmods = collect_sitemap_urls(starts)
    sitemap_set = {u.rstrip("/").replace("://www.", "://") for u in urls}
    sitemap_compare = [u for u in urls if COMPARE_RE.search(urlparse(u).path)]

    home_links = {urljoin(base, h) for h in re.findall(r'href="([^"#?]+)"', home)}
    home_compare = sorted(u for u in home_links
                          if urlparse(u).netloc.removeprefix("www.") == bare and COMPARE_RE.search(urlparse(u).path))

    # Money comparison pages first (linked from home, not blog), then other sitemap ones.
    to_check = list(dict.fromkeys(list(extra_pages) + home_compare
                                  + [u for u in sitemap_compare if "/blog/" not in u]))
    with ThreadPoolExecutor(8) as ex:
        pages = list(ex.map(lambda u: page_check(u, sitemap_set), to_check[:MAX_PAGE_CHECKS]))

    return {
        "domain": bare,
        "homepage_status": status,
        "robots_txt": {"status": r_status, **robots},
        "llms_txt": llms,
        "sitemap": {
            "files_read": len(sitemap_files),
            "total_urls": len(urls),
            "distinct_lastmod_values_sampled": distinct_lastmods,
            "comparison_urls_count": len(sitemap_compare),
            "comparison_urls": sitemap_compare,
        },
        "homepage_linked_comparison_pages": home_compare,
        "comparison_page_checks": pages,
    }


def main():
    domains = [a for a in sys.argv[1:] if not a.startswith("http")]
    extra = [a for a in sys.argv[1:] if a.startswith("http")]
    if not domains:
        sys.exit(__doc__)
    with ThreadPoolExecutor(len(domains)) as ex:
        reports = list(ex.map(lambda i: audit(domains[i], extra if i == 0 else ()), range(len(domains))))
    print(json.dumps({"prospect": reports[0], "rivals": reports[1:]}, indent=1))


if __name__ == "__main__":
    main()
