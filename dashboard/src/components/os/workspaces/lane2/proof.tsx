"use client";

import { RiFileShield2Line, RiLinksLine, RiVerifiedBadgeFill } from "@remixicon/react";

import { Chip } from "@/components/base/badges/chip";
import { Counter } from "@/components/base/badges/counter";
import { ProgressTrack } from "@/components/base/progress/progress";
import { Explainer } from "@/components/os/ui/page";
import { MiniStat } from "@/components/os/ui/kpi-card";
import { EmptyState, Panel, Tile } from "@/components/os/ui/surface";
import { ModuleIntro } from "@/components/os/workspaces/lane2/parts";
import type { Client } from "@/lib/os-types";

/**
 * Module 3: the facts everything else is written from. Each proof card is a
 * verified number with its source, and a count of the live pages citing it.
 */
export function ProofModule({ client }: { client: Client }) {
  const cards = client.proofCards;
  const verified = cards.filter((card) => card.verified).length;
  const syncedPages = cards.reduce((sum, card) => sum + card.syncedPages, 0);
  const mostUsed = Math.max(1, ...cards.map((card) => card.syncedPages));
  const quoted = client.contentPipeline.reduce((sum, item) => sum + item.proofCardsUsed, 0);

  return (
    <div className="flex w-full flex-col gap-4">
      <ModuleIntro
        title="Ground-Truth Proof Base"
        cadence="Day 1"
        cadenceColor="purple"
        aside={
          <Chip variant="subtle" color="soft" className="font-mono">
            {`clients/${client.slug}/proof-kb.md`}
          </Chip>
        }
      >
        A locked list of true facts about the client: benchmarks, prices and customer results. Nothing gets published unless it traces back to
        one of these.
      </ModuleIntro>

      <Explainer icon={RiFileShield2Line}>
        Before writing a single word, Claude locks real benchmarks, pricing math, and customer proof here so zero made-up AI filler ever ships.
      </Explainer>

      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
        <Panel>
          <MiniStat label="Verified proof cards" value={verified} chip={`of ${cards.length}`} chipColor="neutral" hint="Each one checked against its original source." />
        </Panel>
        <Panel>
          <MiniStat label="Live pages citing them" value={syncedPages} hint="Change a fact once and every page quoting it updates." />
        </Panel>
        <Panel>
          <MiniStat
            label="Proof quoted in this month's pages"
            value={quoted}
            chip={`${client.contentPipeline.length} pages`}
            chipColor="neutral"
            hint="A page that states a number with no proof card behind it does not ship."
          />
        </Panel>
      </div>

      {cards.length === 0 ? (
        <Panel>
          <EmptyState icon={RiVerifiedBadgeFill} title="No proof cards yet" description="The Day 1 run collects the client's real numbers and lists them here." />
        </Panel>
      ) : (
        <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-2">
          {cards.map((card) => (
            <Panel key={card.id} className="gap-3">
              <div className="flex items-start justify-between gap-3">
                <p className="min-w-0 text-body-medium text-text-secondary">{card.title}</p>
                <Chip variant="caption" color={card.verified ? "lime" : "yellow"} className="shrink-0 gap-1">
                  {card.verified && <RiVerifiedBadgeFill className="size-3.5" aria-hidden />}
                  {card.verified ? "Verified" : "Needs checking"}
                </Chip>
              </div>
              <p className="text-title-2-medium text-text-primary">{card.metric}</p>
              <Tile className="flex flex-col gap-2.5">
                <div className="flex flex-col gap-0.5">
                  <p className="text-caption-1-semibold text-text-tertiary">Original source</p>
                  <p className="text-body-2-regular text-text-primary">{card.source}</p>
                </div>
                <div className="flex items-center gap-2.5">
                  <RiLinksLine className="size-4 shrink-0 text-foreground-icon-secondary" aria-hidden />
                  <p className="shrink-0 text-body-2-medium text-text-secondary">Synced across</p>
                  <Counter color="primary" className="tabular-nums">
                    {card.syncedPages}
                  </Counter>
                  <p className="shrink-0 text-body-2-medium text-text-secondary">live pages</p>
                  <ProgressTrack percentage={(card.syncedPages / mostUsed) * 100} size="sm" className="ms-1 text-accent-500" />
                </div>
              </Tile>
            </Panel>
          ))}
        </div>
      )}
    </div>
  );
}
