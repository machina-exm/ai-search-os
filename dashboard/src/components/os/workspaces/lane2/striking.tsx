"use client";

import { useState } from "react";
import { RiLightbulbFlashLine } from "@remixicon/react";
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Chip } from "@/components/base/badges/chip";
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@/components/base/table/table";
import { BAR_CURSOR, CHART, ChartTooltipCard, InsightStrip } from "@/components/os/ui/chart-kit";
import { EmptyState, LegendDot, Panel, Sheet } from "@/components/os/ui/surface";
import { ModuleIntro } from "@/components/os/workspaces/lane2/parts";
import { useCountIn } from "@/hooks/use-count-in";
import { formatNumber } from "@/lib/format";
import type { Client } from "@/lib/os-types";

/**
 * Module 6: the monthly quick wins. Pages already ranking 5th to 20th on
 * Google are one refresh away from the top results, where most clicks go.
 */
export function StrikingModule({ client }: { client: Client }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const items = [...client.strikingDistance].sort((a, b) => b.projectedClickLift - a.projectedClickLift);
  const totalLift = items.reduce((sum, item) => sum + item.projectedClickLift, 0);
  const totalImpressions = items.reduce((sum, item) => sum + item.impressions, 0);
  const rolled = useCountIn(totalLift);
  const top = items[0];

  return (
    <div className="flex w-full flex-col gap-4">
      <ModuleIntro title="Page-2 Striking Distance" cadence="Monthly" cadenceColor="cyan">
        Finds pages Google already ranks just below the top results, then rewrites the title or a section to push them up, where the clicks
        are.
      </ModuleIntro>

      {items.length === 0 ? (
        <Panel>
          <EmptyState title="No striking-distance pages" description="The monthly run lists every page ranked 5th to 20th on Google with its projected lift." />
        </Panel>
      ) : (
        <>
          <section className="flex min-w-0 flex-col gap-4 rounded-2xl bg-background-secondary-default px-4 pt-4 pb-3">
            <div className="flex w-full items-start justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className="text-body-medium text-text-secondary">Click-lift opportunity</p>
                <div className="flex items-center gap-2">
                  <p className="text-title-1-medium whitespace-nowrap text-text-primary tabular-nums">{`+${formatNumber(rolled)} clicks a month`}</p>
                  <Chip variant="bold" color="lime" className="tabular-nums">
                    {`${items.length} pages queued`}
                  </Chip>
                </div>
                <p className="text-body-2-medium text-text-tertiary tabular-nums">
                  {`Projected if every queued refresh lands · ${formatNumber(totalImpressions)} monthly impressions already there`}
                </p>
              </div>
              <LegendDot className="bg-chart-7-active">Projected extra clicks per month</LegendDot>
            </div>

            <div className="w-full" style={{ height: Math.max(120, items.length * 46) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={items}
                  layout="vertical"
                  margin={{ top: 0, right: 64, bottom: 0, left: 0 }}
                  barCategoryGap="26%"
                  onMouseMove={(state) => {
                    const next = Number(state?.activeTooltipIndex);
                    if (state?.isTooltipActive && Number.isFinite(next)) setActiveIndex(next);
                  }}
                  onMouseLeave={() => setActiveIndex(null)}
                >
                  <XAxis type="number" hide domain={[0, Math.max(1, top.projectedClickLift)]} />
                  <YAxis
                    type="category"
                    dataKey="keyword"
                    width={252}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 13, fill: "var(--color-text-secondary)" }}
                  />
                  <Tooltip
                    cursor={BAR_CURSOR}
                    wrapperStyle={{ outline: "none", zIndex: 20 }}
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const row = payload[0]?.payload as (typeof items)[number];
                      return (
                        <ChartTooltipCard
                          title={row.keyword}
                          rows={[
                            { label: "Current Google rank", value: `#${row.position.toFixed(1)}` },
                            { label: "Monthly impressions", value: formatNumber(row.impressions) },
                            { label: "Current click rate", value: `${row.ctr}%` },
                            { label: "Projected lift", value: `+${formatNumber(row.projectedClickLift)}`, dotClassName: "bg-chart-7-active" },
                          ]}
                          footer={row.action}
                          className="max-w-[280px]"
                        />
                      );
                    }}
                  />
                  <Bar dataKey="projectedClickLift" radius={[4, 6, 6, 4]} isAnimationActive animationDuration={450}>
                    {items.map((item, index) => (
                      <Cell key={item.keyword} fill={CHART.lift} fillOpacity={activeIndex === null || activeIndex === index ? 1 : 0.45} />
                    ))}
                    <LabelList
                      dataKey="projectedClickLift"
                      position="right"
                      offset={10}
                      formatter={(value) => `+${formatNumber(Number(value))}`}
                      style={{ fontSize: 13, fontWeight: 500, fill: "var(--color-text-primary)" }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <InsightStrip icon={<RiLightbulbFlashLine className="mt-px size-4 shrink-0 text-chart-8-active" aria-hidden />}>
              <span className="text-text-primary">{`Biggest win: "${top.keyword}".`}</span>
              {` It sits at position ${top.position.toFixed(1)} with ${formatNumber(top.impressions)} people seeing it each month but only ${top.ctr}% clicking. Moving it into the top results is worth about ${formatNumber(top.projectedClickLift)} extra visitors.`}
            </InsightStrip>
          </section>

          <Sheet>
            <div className="flex flex-col gap-0.5 px-4 pt-4 pb-3">
              <h3 className="text-body-medium text-text-primary">Refresh queue</h3>
              <p className="text-body-2-regular text-text-secondary">
                Each page, where it ranks now, how many people see it, and the exact change queued to lift it.
              </p>
            </div>
            <Table aria-label="Page-2 refresh queue" selectionMode="none" className="min-w-[1000px]">
              <TableHeader>
                <TableColumn id="keyword" isRowHeader>
                  Keyword
                </TableColumn>
                <TableColumn id="url">Page</TableColumn>
                <TableColumn id="rank">Google rank</TableColumn>
                <TableColumn id="impressions">Monthly impressions</TableColumn>
                <TableColumn id="ctr">Click rate</TableColumn>
                <TableColumn id="lift">Projected lift</TableColumn>
                <TableColumn id="action">Refresh queued</TableColumn>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.keyword} id={item.keyword}>
                    <TableCell>
                      <span className="text-body-medium text-text-primary">{item.keyword}</span>
                    </TableCell>
                    <TableCell>
                      <span dir="ltr" className="font-mono text-body-2-regular text-text-secondary">
                        {item.url}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Chip variant="bold" color={item.position <= 10 ? "yellow" : "neutral"} className="tabular-nums">
                        {`#${item.position.toFixed(1)}`}
                      </Chip>
                    </TableCell>
                    <TableCell>
                      <span className="text-body-medium text-text-primary tabular-nums">{formatNumber(item.impressions)}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-body-medium text-text-primary tabular-nums">{`${item.ctr}%`}</span>
                    </TableCell>
                    <TableCell>
                      <Chip variant="bold" color="lime" className="tabular-nums">
                        {`+${formatNumber(item.projectedClickLift)}`}
                      </Chip>
                    </TableCell>
                    <TableCell>
                      <span className="block max-w-[300px] text-body-regular whitespace-normal text-text-secondary">{item.action}</span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Sheet>
        </>
      )}
    </div>
  );
}
