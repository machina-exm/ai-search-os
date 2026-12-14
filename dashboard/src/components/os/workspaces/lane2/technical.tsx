"use client";

import type { ComponentType } from "react";
import { RiCheckboxCircleFill, RiCloseCircleFill, RiErrorWarningFill, RiRobot2Line, RiShieldCheckLine } from "@remixicon/react";

import { Accordion, AccordionItem } from "@/components/base/accordion/accordion";
import { Chip } from "@/components/base/badges/chip";
import { StatusDot } from "@/components/base/badges/status-dot";
import { ProgressBar } from "@/components/base/progress/progress";
import { ScoreRing, scoreTone } from "@/components/os/ui/score-ring";
import { EmptyState, Panel, PanelHeader, Tile } from "@/components/os/ui/surface";
import { ModuleIntro } from "@/components/os/workspaces/lane2/parts";
import type { Client, TechCheck } from "@/lib/os-types";
import { cx } from "@/utils/cx";

type IconProps = { className?: string; "aria-hidden"?: boolean | "true" | "false" };

/** A status glyph that keeps its own colour wherever a component places it. */
const tinted = (Icon: ComponentType<IconProps>, color: string) => {
  const Tinted = ({ className, ...props }: IconProps) => <Icon className={cx(className, color)} {...props} />;
  Tinted.displayName = "TintedStatusIcon";
  return Tinted;
};

/**
 * Each technical check in words anyone can follow: what it is, and what goes
 * wrong for the client when it fails. Matched on the check's name.
 */
const PLAIN: { match: RegExp; what: string; why: string }[] = [
  {
    match: /ai crawler/i,
    what: "AI engines send robots to read a website. If the site turns them away, the AI has nothing to quote.",
    why: "A single blocked robot can remove a company from every answer that engine gives.",
  },
  {
    match: /llms\.txt/i,
    what: "A short index file that tells AI engines which pages matter most, like a table of contents written for robots.",
    why: "It points AI engines at pricing and benchmark pages first, instead of leaving them to guess.",
  },
  {
    match: /server-side/i,
    what: "Pages arrive as finished HTML, so a robot can read every word without running any code.",
    why: "Many AI robots do not run code. Content that only appears after loading is invisible to them.",
  },
  {
    match: /schema/i,
    what: "Hidden labels that tell Google and AI engines what a page is: a product, a comparison, a list of questions and answers.",
    why: "Labelled pages get quoted more accurately and earn richer search listings.",
  },
  {
    match: /firewall|scraper/i,
    what: "Blocks abusive bots that copy or overload the site, while still letting real search engines through.",
    why: "Too strict and you lock Google out. Too loose and scrapers slow the site for real visitors.",
  },
  {
    match: /web vitals/i,
    what: "Google's three speed checks: how fast the page shows, how steady it stays, and how quickly it reacts to a tap.",
    why: "Slow pages rank lower and lose visitors before they read anything.",
  },
  {
    match: /redirect/i,
    what: "Old links should jump straight to the new page. A chain of jumps slows readers down and leaks ranking strength.",
    why: "Each extra hop loses a little of the trust the old page had earned.",
  },
  {
    match: /orphan/i,
    what: "A money page, like pricing or a comparison, that no other page links to. Robots rarely find it.",
    why: "Pages need links pointing at them to be discovered and to rank.",
  },
  {
    match: /fact sync|pricing/i,
    what: "Watches recent product changes for new prices and updates any page still quoting the old numbers.",
    why: "AI engines repeat whatever the site says. Stale prices become wrong answers.",
  },
  {
    match: /citation slip|competitor/i,
    what: "Watches for a competitor overtaking the client in AI answers, so a counter-update ships fast.",
    why: "Citation share moves weekly. Catching a slip early is far cheaper than winning it back.",
  },
];

const explain = (check: TechCheck) => PLAIN.find((entry) => entry.match.test(check.check));

const STATUS = {
  pass: { label: "Passed", color: "lime" as const, icon: tinted(RiCheckboxCircleFill, "text-notification-success-foreground") },
  warning: { label: "Needs attention", color: "yellow" as const, icon: tinted(RiErrorWarningFill, "text-chart-8-active") },
  fail: { label: "Failing", color: "rose" as const, icon: tinted(RiCloseCircleFill, "text-notification-error-foreground") },
};

/** The robots a site must let in. Names come from the crawler check when it lists them. */
const DEFAULT_ROBOTS = ["GPTBot", "PerplexityBot", "ClaudeBot"];
const ROBOT_OWNER: Record<string, string> = {
  GPTBot: "ChatGPT",
  PerplexityBot: "Perplexity",
  ClaudeBot: "Claude",
  Googlebot: "Google Search and AI Overviews",
};

const statusOf = (status: string) => STATUS[status as keyof typeof STATUS] ?? STATUS.warning;

/**
 * Module 2: the Day 1 foundation. One score for the site's technical health,
 * then every check behind it with a plain-English explanation.
 */
export function TechnicalModule({ client }: { client: Client }) {
  const checks = client.techChecks;
  const passed = checks.filter((check) => check.status === "pass").length;
  const warnings = checks.filter((check) => check.status === "warning").length;
  const failed = checks.length - passed - warnings;
  const firstIssue = checks.find((check) => check.status !== "pass");
  const crawlerCheck = checks.find((check) => /ai crawler/i.test(check.check));
  const named = crawlerCheck?.check.match(/\(([^)]+)\)/)?.[1].split(",").map((name) => name.trim()) ?? DEFAULT_ROBOTS;
  const robots = [...named, "Googlebot"];
  const crawlersOpen = crawlerCheck?.status === "pass";

  return (
    <div className="flex w-full flex-col gap-4">
      <ModuleIntro title="Technical & AI Crawlers" cadence="Day 1" cadenceColor="purple">
        Before any writing starts, this makes sure Google and AI robots can reach, read and understand the client&apos;s website.
      </ModuleIntro>

      <div className="grid w-full grid-cols-1 items-start gap-4 xl:grid-cols-12">
        <Panel className="gap-4 xl:col-span-4">
          <PanelHeader icon={RiShieldCheckLine} title="Technical health score" description="One number for how ready the site is to be found and quoted." />
          <div className="flex flex-col items-center gap-4 py-2">
            <ScoreRing value={client.healthScore} size={176} thickness={12} tone={scoreTone(client.healthScore)} label="Technical health score" caption="health score" />
            <div className="grid w-full grid-cols-3 gap-2">
              <Tile className="flex flex-col items-center gap-0.5 p-2.5">
                <p className="text-title-2-medium text-text-primary tabular-nums">{passed}</p>
                <p className="text-caption-1-medium text-text-secondary">Passed</p>
              </Tile>
              <Tile className="flex flex-col items-center gap-0.5 p-2.5">
                <p className="text-title-2-medium text-text-primary tabular-nums">{warnings}</p>
                <p className="text-caption-1-medium text-text-secondary">Warnings</p>
              </Tile>
              <Tile className="flex flex-col items-center gap-0.5 p-2.5">
                <p className="text-title-2-medium text-text-primary tabular-nums">{failed}</p>
                <p className="text-caption-1-medium text-text-secondary">Failing</p>
              </Tile>
            </div>
          </div>
          <Tile>
            <ProgressBar
              label="Checks passing"
              value={passed}
              maxValue={Math.max(1, checks.length)}
              valueLabel={`${passed} of ${checks.length}`}
              description={
                warnings + failed === 0
                  ? "Nothing is blocking robots or readers right now."
                  : "Every warning already has a fix queued as a pull request."
              }
            />
          </Tile>

          {crawlerCheck && (
            <Tile className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-body-medium text-text-primary">
                  <RiRobot2Line className="size-4 text-foreground-icon-secondary" aria-hidden />
                  Who can read this site
                </p>
                <Chip variant="caption" color={crawlersOpen ? "lime" : "yellow"}>
                  {crawlersOpen ? "All allowed" : "Check access"}
                </Chip>
              </div>
              <ul className="flex flex-col gap-1.5">
                {robots.map((robot) => (
                  <li key={robot} className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2">
                      <StatusDot color={crawlersOpen || robot === "Googlebot" ? "green" : "yellow"} />
                      <span className="font-mono text-body-2-medium text-text-primary">{robot}</span>
                    </span>
                    <span className="truncate text-body-2-regular text-text-tertiary">{ROBOT_OWNER[robot] ?? "AI engine"}</span>
                  </li>
                ))}
              </ul>
            </Tile>
          )}
        </Panel>

        <div className="flex min-w-0 flex-col gap-3 xl:col-span-8">
          {checks.length === 0 ? (
            <Panel>
              <EmptyState title="No checks run yet" description="The Day 1 audit lists every technical check here with its result." />
            </Panel>
          ) : (
            <Accordion
              variant="separated"
              allowsMultipleExpanded
              defaultExpandedKeys={firstIssue ? [firstIssue.check] : [checks[0].check]}
              className="w-full"
            >
              {checks.map((check) => {
                const status = statusOf(check.status);
                const plain = explain(check);
                return (
                  <AccordionItem
                    key={check.check}
                    id={check.check}
                    icon={status.icon}
                    title={
                      <span className="flex items-center justify-between gap-3">
                        <span className="min-w-0 truncate">{check.check}</span>
                        <Chip variant="caption" color={status.color} className="shrink-0">
                          {status.label}
                        </Chip>
                      </span>
                    }
                    description={plain?.what}
                  >
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div className="flex flex-col gap-1 rounded-2lg bg-background-secondary-default p-3">
                        <p className="text-caption-1-semibold text-text-tertiary">What we found</p>
                        <p className="text-body-2-regular text-text-primary">{check.detail}</p>
                      </div>
                      <div className="flex flex-col gap-1 rounded-2lg bg-background-secondary-default p-3">
                        <p className="text-caption-1-semibold text-text-tertiary">Why it matters</p>
                        <p className="text-body-2-regular text-text-primary">
                          {plain?.why ?? "It affects whether search engines and AI engines can read and trust the site."}
                        </p>
                      </div>
                    </div>
                  </AccordionItem>
                );
              })}
            </Accordion>
          )}
        </div>
      </div>
    </div>
  );
}
