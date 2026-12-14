"use client";

import { RiArticleLine, RiDoubleQuotesL } from "@remixicon/react";

import { Chip } from "@/components/base/badges/chip";
import { Counter } from "@/components/base/badges/counter";
import { Meter } from "@/components/base/meter/meter";
import { ProgressTrack } from "@/components/base/progress/progress";
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@/components/base/table/table";
import { contentStatus } from "@/components/os/ui/status";
import { EmptyState, Sheet } from "@/components/os/ui/surface";
import { YesNo } from "@/components/os/workspaces/lane2/parts";
import { formatNumber } from "@/lib/format";
import type { Client } from "@/lib/os-types";

const TYPE_COLOR: Record<string, "blue" | "purple" | "cyan"> = {
  "Comparison Page": "blue",
  "Alternative Page": "purple",
  "Proof Guide": "cyan",
};

/**
 * Where an article starts: the buyer questions typed into AI engines where a
 * competitor is recommended instead. Each one seeds a query fan-out.
 */
export function PromptGapsSheet({ client }: { client: Client }) {
  const prompts = client.missedPrompts;
  const topDemand = Math.max(1, ...prompts.map((prompt) => prompt.monthlyDemand));
  const totalDemand = prompts.reduce((sum, prompt) => sum + prompt.monthlyDemand, 0);

  return (
      <Sheet>
        <div className="flex flex-col gap-0.5 px-4 pt-4 pb-3">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-body-medium text-text-primary">Missed AI buyer prompts</h3>
            <Chip variant="caption" color="soft" className="shrink-0 tabular-nums">
              {`${formatNumber(totalDemand)} buyer questions a month up for grabs`}
            </Chip>
          </div>
          <p className="text-body-2-regular text-text-secondary">
            Real questions typed into ChatGPT, Perplexity and Google where someone else is named today. Each one seeds the next query fan-out.
          </p>
        </div>
        {prompts.length === 0 ? (
          <EmptyState title="No gaps found" description="Every tracked buyer question currently names this client." />
        ) : (
          <Table aria-label="Missed AI buyer prompts" selectionMode="none" className="min-w-[960px]">
            <TableHeader>
              <TableColumn id="prompt" isRowHeader>
                What the buyer asks
              </TableColumn>
              <TableColumn id="demand">Monthly demand</TableColumn>
              <TableColumn id="missing">Missing from</TableColumn>
              <TableColumn id="cited">Cited instead</TableColumn>
              <TableColumn id="action">Planned action</TableColumn>
            </TableHeader>
            <TableBody>
              {prompts.map((prompt) => (
                <TableRow key={prompt.prompt} id={prompt.prompt}>
                  <TableCell>
                    <div className="flex max-w-[360px] items-start gap-2">
                      <RiDoubleQuotesL className="mt-0.5 size-4 shrink-0 text-foreground-icon-tertiary" aria-hidden />
                      <span className="text-body-medium whitespace-normal text-text-primary">{prompt.prompt}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex w-[120px] flex-col gap-1.5">
                      <span className="text-body-medium text-text-primary tabular-nums">{formatNumber(prompt.monthlyDemand)}</span>
                      <ProgressTrack percentage={(prompt.monthlyDemand / topDemand) * 100} size="sm" className="text-chart-5-active" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {prompt.enginesMissing.map((engine) => (
                        <Chip key={engine} variant="caption" color="yellow">
                          {engine}
                        </Chip>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Chip variant="caption" color="rose">
                      {prompt.topCited}
                    </Chip>
                  </TableCell>
                  <TableCell>
                    <span className="block max-w-[260px] text-body-regular whitespace-normal text-text-secondary">{prompt.action}</span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Sheet>
  );
}

/** The comparison pages and proof guides shipped so far, each with its quality checks. */
export function ContentPipelineSheet({ client }: { client: Client }) {
  const pipeline = client.contentPipeline;

  return (
      <Sheet>
        <div className="flex flex-col gap-0.5 px-4 pt-4 pb-3">
          <h3 className="text-body-medium text-text-primary">Comparison and proof-backed content pipeline</h3>
          <p className="text-body-2-regular text-text-secondary">
            Every page being built or already live. A page only ships once it passes all four quality checks.
          </p>
        </div>
        {pipeline.length === 0 ? (
          <EmptyState icon={RiArticleLine} title="Nothing in the pipeline" description="The weekly run queues the next comparison page or guide here." />
        ) : (
          <Table aria-label="Content pipeline" selectionMode="none" className="min-w-[1040px]">
            <TableHeader>
              <TableColumn id="page" isRowHeader>
                Page
              </TableColumn>
              <TableColumn id="type">Type</TableColumn>
              <TableColumn id="answer">40-word answer</TableColumn>
              <TableColumn id="slop">Anti-slop quality</TableColumn>
              <TableColumn id="charts">Charts</TableColumn>
              <TableColumn id="proof">Proof cited</TableColumn>
              <TableColumn id="status">Status</TableColumn>
            </TableHeader>
            <TableBody>
              {pipeline.map((item) => {
                const status = contentStatus(item.status);
                return (
                  <TableRow key={item.route} id={item.route}>
                    <TableCell>
                      <div className="flex max-w-[380px] flex-col gap-0.5">
                        <span className="text-body-medium whitespace-normal text-text-primary">{item.title}</span>
                        <span dir="ltr" className="font-mono text-caption-1-regular text-text-tertiary">
                          {item.route}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Chip variant="caption" color={TYPE_COLOR[item.type] ?? "neutral"}>
                        {item.type}
                      </Chip>
                    </TableCell>
                    <TableCell>
                      <YesNo value={item.directAnswer40w} label="Direct 40-word answer" />
                    </TableCell>
                    <TableCell>
                      <div className="flex w-[132px] items-center gap-2">
                        <Meter
                          aria-label={`Anti-slop quality for ${item.route}`}
                          value={item.antiSlopScore}
                          size="sm"
                          tone={item.antiSlopScore >= 90 ? "success" : "warning"}
                          showValueLabel={false}
                        />
                        <span className="shrink-0 text-body-medium text-text-primary tabular-nums">{item.antiSlopScore}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <YesNo value={item.chartsAttached} label="Custom charts attached" />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Counter color={item.proofCardsUsed > 0 ? "primary" : "neutral"} className="tabular-nums">
                          {item.proofCardsUsed}
                        </Counter>
                        <span className="text-body-2-regular text-text-tertiary">cards</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Chip variant="bold" color={status.color}>
                        {status.label}
                      </Chip>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Sheet>
  );
}
