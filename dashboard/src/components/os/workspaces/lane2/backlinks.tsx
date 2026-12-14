"use client";

import { useState } from "react";
import {
  RiArrowRightUpLine,
  RiCheckLine,
  RiExternalLinkLine,
  RiLinksLine,
  RiShieldCheckLine,
  RiShoppingBag3Line,
} from "@remixicon/react";
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis } from "recharts";

import { Chip } from "@/components/base/badges/chip";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { useOs } from "@/components/os/os-data";
import { AXIS_TICK_LARGE, BAR_CURSOR, CHART, ChartTooltipCard, InsightStrip } from "@/components/os/ui/chart-kit";
import { MiniStat } from "@/components/os/ui/kpi-card";
import { Explainer, Step } from "@/components/os/ui/page";
import { linkdrOrderStatus } from "@/components/os/ui/status";
import { EmptyState, Fact, LegendDot, Panel, PanelHeader, SectionHeading, Tile } from "@/components/os/ui/surface";
import { LinkOutreach } from "@/components/os/workspaces/lane2/backlinks-outreach";
import { Glossary, ModuleIntro } from "@/components/os/workspaces/lane2/parts";
import { formatMoney } from "@/lib/format";
import { LINKDR_MONTHLY_DISCOUNT_PCT, LINKDR_TIERS, LINKDR_URL } from "@/lib/linkdr";
import type { AnchorShare, Client, LinkdrOrder } from "@/lib/os-types";
import { cx } from "@/utils/cx";

const STATUS_ORDER: Record<string, number> = { awaiting_approval: 0, ordered: 1, live: 2 };
const ANCHOR_SEGMENTS = ["bg-chart-6-active", "bg-chart-4-active", "bg-chart-cursor"];

const orderPrice = (order: LinkdrOrder) => `${formatMoney(order.totalUsd)}${order.billing === "monthly" ? "/mo" : ""}`;

/**
 * Module 5: authority from other sites. Track 1 buys vetted editorial links
 * through LinkDR, with a person approving every order. Track 2 earns links by
 * pitching pages that already rank and that the product genuinely improves.
 */
export function BacklinksModule({ client }: { client: Client }) {
  const { summary, linkdrOrders, outreachBatch } = client.backlinks;
  const awaitingOrders = linkdrOrders.filter((order) => order.status === "awaiting_approval").length;
  const awaitingPitches = outreachBatch.filter((prospect) => prospect.status === "awaiting_approval").length;
  const awaiting = awaitingOrders + awaitingPitches;

  return (
    <div className="flex w-full flex-col gap-4">
      <ModuleIntro
        title="Backlinks: LinkDR + Outreach"
        cadence="Monthly"
        cadenceColor="cyan"
        aside={
          <Chip variant="subtle" color={awaiting > 0 ? "yellow" : "soft"} className="tabular-nums">
            {awaiting > 0 ? `${awaiting} ${awaiting === 1 ? "decision is" : "decisions are"} waiting on you` : "Nothing waiting on you"}
          </Chip>
        }
      />

      <Explainer
        icon={RiLinksLine}
        aside={
          <>
            <Fact label="Bought links" value="Traffic-verified" />
            <Fact label="Earned links" value="SEND or CUT gate" />
            <Fact label="Auto-charged" value="Never" />
          </>
        }
      >
        Content alone stalls on Page 2. We pair vetted editorial backlinks via LinkDR (traffic-verified sites, zero PBNs) with honest outreach
        to already-ranking pages.
      </Explainer>

      <div className="grid w-full grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-5">
        <Panel className="justify-center">
          <MiniStat label="Live referring domains" value={summary.liveReferringDomains} hint="Separate websites linking to this client today." />
        </Panel>
        <Panel className="justify-center">
          <MiniStat
            label="Dofollow links, 90 days"
            value={summary.dofollowAdded90d}
            format={(value) => `+${Math.round(value)}`}
            hint="Links that pass ranking strength."
          />
        </Panel>
        <Panel className="justify-center">
          <MiniStat
            label="Monthly LinkDR budget"
            value={summary.monthlyLinkdrBudgetUsd}
            format={(value) => `${formatMoney(value)}/mo`}
            hint={`After the ${LINKDR_MONTHLY_DISCOUNT_PCT}% monthly-plan discount.`}
          />
        </Panel>
        <Panel className="justify-center">
          <MiniStat label="Average DR, new links" value={summary.avgDr} format={(value) => `DR ${Math.round(value)}`} hint="Domain Rating: a 0 to 100 score of a site's authority." />
        </Panel>
        <Panel className="col-span-2 justify-center lg:col-span-1">
          <MiniStat
            label="Outreach reply rate"
            value={summary.outreachReplyRatePct}
            format={(value) => `${Math.round(value)}%`}
            hint="Of honest pitches sent, how many editors answered."
          />
        </Panel>
      </div>

      <SectionHeading
        title="1. Buy vetted backlinks"
        description="Contextual dofollow links on real editorial sites, pointed straight at a money page. Claude Code plans the order. You approve it and pay in LinkDR's own checkout."
        actions={
          <ButtonLink variant="secondary" size="small" href={LINKDR_URL} target="_blank" rel="noopener noreferrer" trailingIcon={RiArrowRightUpLine}>
            linkdr.com
          </ButtonLink>
        }
        className="pt-2"
      />
      <div className="grid w-full grid-cols-1 items-start gap-4 xl:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-4 xl:col-span-5">
          <TierPricingCard orders={linkdrOrders} />
          <OrderSteps />
        </div>
        <OrderQueue client={client} awaiting={awaitingOrders} className="xl:col-span-7" />
      </div>

      <SectionHeading
        title="2. Honest link outreach"
        description="Earned links. Every prospect is one exact page that already ranks, never a homepage, and each passes a SEND or CUT gate before an email is written."
        className="pt-2"
      />
      <LinkOutreach client={client} />

      <Glossary
        items={[
          { term: "Domain Rating (DR)", meaning: "A 0 to 100 score of how strong a site's own link profile is. A link from a higher DR site carries more weight." },
          { term: "Traffic floor", meaning: "The minimum real Google visits a site must get each month. It rules out link farms built only to sell links." },
          { term: "PBN", meaning: "Private blog network: fake sites that exist to pass links. Google ignores or penalises them, so none are ever used." },
          { term: "SEND or CUT gate", meaning: "A pitch is only sent when the product solves a real step on a page that ranks. Anything else is cut." },
        ]}
      />
    </div>
  );
}

/* ------------------------------------------------------------ tier pricing */

function TierPricingCard({ orders, className }: { orders: LinkdrOrder[]; className?: string }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  // The mix that is planned or in flight: everything not yet live.
  const planned = orders.filter((order) => order.status !== "live");
  const data = LINKDR_TIERS.map((tier) => ({
    ...tier,
    qty: planned.reduce((sum, order) => sum + (order.tiers.find((line) => line.tier === tier.tier)?.qty ?? 0), 0),
  }));
  const links = data.reduce((sum, row) => sum + row.qty, 0);
  const top = Math.max(...data.map((row) => row.unitUsd));

  return (
    <section className={cx("flex min-w-0 flex-col gap-4 rounded-2xl bg-background-secondary-default px-4 pt-4 pb-3", className)}>
      <div className="flex w-full items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-body-medium text-text-secondary">DR-tier pricing and this client&apos;s mix</p>
          <div className="flex items-center gap-2">
            <p className="text-title-1-medium whitespace-nowrap text-text-primary tabular-nums">{`${links} ${links === 1 ? "link" : "links"} planned`}</p>
            <Chip variant="bold" color="lime">{`${LINKDR_MONTHLY_DISCOUNT_PCT}% off monthly`}</Chip>
          </div>
          <p className="text-body-2-medium text-text-tertiary">Price per link, by the publishing site&apos;s authority</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5 pt-0.5">
          <LegendDot className="bg-chart-6-active">In the mix</LegendDot>
          <LegendDot className="bg-chart-cursor">Not used</LegendDot>
        </div>
      </div>

      <div className="flex w-full flex-col gap-2">
        <div className="h-[212px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 24, right: 0, bottom: 0, left: 0 }}
              barCategoryGap="24%"
              onMouseMove={(state) => {
                const next = Number(state?.activeTooltipIndex);
                if (state?.isTooltipActive && Number.isFinite(next)) setActiveIndex(next);
              }}
              onMouseLeave={() => setActiveIndex(null)}
            >
              <XAxis dataKey="tier" tickLine={false} axisLine={false} tickMargin={10} interval={0} tick={AXIS_TICK_LARGE} />
              <Tooltip
                cursor={BAR_CURSOR}
                wrapperStyle={{ outline: "none", zIndex: 20 }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const row = payload[0]?.payload as (typeof data)[number];
                  return (
                    <ChartTooltipCard
                      title={`${row.tier} publishers`}
                      rows={[
                        { label: "Price per link", value: formatMoney(row.unitUsd), dotClassName: row.qty > 0 ? "bg-chart-6-active" : "bg-chart-cursor" },
                        { label: "On a monthly plan", value: formatMoney(Math.round(row.unitUsd * (1 - LINKDR_MONTHLY_DISCOUNT_PCT / 100))) },
                        { label: "Traffic floor", value: `${row.trafficFloor} visits/mo` },
                        { label: "Planned for this client", value: `${row.qty}×` },
                      ]}
                    />
                  );
                }}
              />
              <Bar dataKey="unitUsd" radius={[6, 6, 2, 2]} isAnimationActive animationDuration={450} maxBarSize={72}>
                {data.map((row, index) => (
                  <Cell
                    key={row.tier}
                    fill={row.qty > 0 ? CHART.google : CHART.neutral}
                    fillOpacity={activeIndex === null || activeIndex === index ? 1 : 0.45}
                  />
                ))}
                <LabelList
                  dataKey="unitUsd"
                  position="top"
                  offset={8}
                  formatter={(value) => formatMoney(Number(value))}
                  style={{ fontSize: 13, fontWeight: 500, fill: "var(--color-text-primary)" }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        {/* One cell per bar: the chart has no y-axis, so four equal columns line up with the four bands. */}
        <div className="grid grid-cols-4 gap-1">
          {data.map((row) => (
            <div key={row.tier} className="flex flex-col items-center gap-0.5 text-center">
              <Chip variant="caption" color={row.qty > 0 ? "blue" : "soft"} className={cx("tabular-nums", row.qty === 0 && "bg-background-inner-default text-text-tertiary shadow-card")}>
                {row.qty > 0 ? `${row.qty}× planned` : "Not used"}
              </Chip>
              <span className="text-caption-1-regular text-text-tertiary tabular-nums">{`${row.trafficFloor} visits/mo`}</span>
            </div>
          ))}
        </div>
        <p className="sr-only">
          {`Price per link: ${data.map((row) => `${row.tier} ${formatMoney(row.unitUsd)}`).join(", ")}. Most expensive tier ${formatMoney(top)}.`}
        </p>
      </div>

      <InsightStrip icon={<RiShieldCheckLine className="mt-px size-4 shrink-0 text-notification-success-foreground" aria-hidden />}>
        <span className="text-text-primary">Every site must clear a real traffic floor.</span>
        {" The number under each tier is the monthly Google visits a publisher needs. Private blog networks and link farms are banned outright."}
      </InsightStrip>
    </section>
  );
}

/* -------------------------------------------------------------- order steps */

const ORDER_STEPS = [
  { title: "Claude Code plans the order", body: "It picks the money page, a tier mix that matches the pages ranking above it, and the anchor setting." },
  { title: "You approve it here", body: "Approval only records your sign-off and prepares a prefilled checkout link." },
  { title: "You pay on linkdr.com", body: "The card is entered and charged in LinkDR's checkout, by you. Nothing here can spend money." },
  { title: "Links are verified live", body: "Usually in 3 to 4 weeks. Each one is checked for dofollow and indexing before it counts." },
];

function OrderSteps() {
  return (
    <Panel className="gap-3">
      <PanelHeader title="How an order moves" description="Four steps, two of them yours. LinkDR refunds any link that is not live within 60 days." />
      <Tile className="flex flex-col gap-3.5">
        {ORDER_STEPS.map((step, index) => (
          <Step key={step.title} index={index + 1} title={step.title}>
            {step.body}
          </Step>
        ))}
      </Tile>
    </Panel>
  );
}

/* -------------------------------------------------------------- order queue */

function OrderQueue({ client, awaiting, className }: { client: Client; awaiting: number; className?: string }) {
  const orders = [...client.backlinks.linkdrOrders].sort((a, b) => (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9));

  return (
    <Panel className={cx("gap-3", className)}>
      <PanelHeader
        icon={RiShoppingBag3Line}
        title="LinkDR order queue"
        description="Each order targets one money page with a safe mix of tiers. Approving it prepares a prefilled checkout. Your card is never charged from here."
        actions={
          <Chip variant="caption" color={awaiting > 0 ? "yellow" : "soft"} className={cx("tabular-nums", awaiting === 0 && "bg-background-inner-default shadow-card")}>
            {awaiting > 0 ? `${awaiting} awaiting approval` : "All approved"}
          </Chip>
        }
      />
      {orders.length === 0 && (
        <Tile>
          <EmptyState title="No orders planned" description="Run the backlinks skill and the recommended order for this client's money page appears here." className="min-h-28 py-4" />
        </Tile>
      )}
      {orders.map((order) =>
        order.status === "live" ? <LiveOrderRow key={order.id} order={order} /> : <OrderCard key={order.id} order={order} clientSlug={client.slug} />,
      )}
    </Panel>
  );
}

function OrderCard({ order, clientSlug }: { order: LinkdrOrder; clientSlug: string }) {
  const { run, isPending } = useOs();
  const awaiting = order.status === "awaiting_approval";
  const paid = Boolean(order.paidAt);
  // "Approved" covers two moments: signed off but not paid yet, and paid with outreach under way.
  const status = paid && order.status === "ordered" ? { label: "Paid, in outreach", color: "blue" as const } : linkdrOrderStatus(order.status);
  const busy = isPending(`linkdr:${order.id}`);

  return (
    <Tile className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="flex min-w-0 items-center gap-2">
            <span dir="ltr" className="truncate font-mono text-body-medium text-text-primary">
              {order.targetPath}
            </span>
            <span className="shrink-0 font-mono text-caption-1-regular text-text-tertiary">{order.id}</span>
          </div>
          <p className="truncate text-body-2-regular text-text-secondary">{`Target keyword: "${order.targetKeyword}"`}</p>
        </div>
        <Chip variant="caption" color={status.color} className="shrink-0">
          {status.label}
        </Chip>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {order.tiers.map((line) => (
          <Chip key={line.tier} variant="caption" color="blue" className="tabular-nums">
            {`${line.qty}× ${line.tier} · ${formatMoney(line.unitUsd)}`}
          </Chip>
        ))}
        <Chip variant="caption" color="soft" className="bg-background-secondary-default">
          {order.billing === "monthly" ? `Monthly plan · ${LINKDR_MONTHLY_DISCOUNT_PCT}% off` : "One-time order"}
        </Chip>
      </div>

      <div className="grid grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-[1fr_1.4fr_auto]">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-caption-1-semibold text-text-tertiary">Traffic floor</p>
          <p className="text-body-2-regular text-text-primary">{order.trafficFloor}</p>
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-caption-1-semibold text-text-tertiary">Anchor strategy</p>
          <p className="text-body-2-regular text-text-primary">{order.anchorStrategy}</p>
          <AnchorMixBar mix={order.anchorMix} />
        </div>
        <div className="flex flex-col gap-0.5 sm:items-end">
          <p className="text-caption-1-semibold text-text-tertiary">Total</p>
          <p className="text-title-2-medium whitespace-nowrap text-text-primary tabular-nums">{orderPrice(order)}</p>
          {order.discountUsd > 0 && (
            <p className="text-caption-1-regular whitespace-nowrap text-text-tertiary tabular-nums">{`${formatMoney(order.subtotalUsd)} before the discount`}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-0.5 rounded-lg bg-background-secondary-default px-3 py-2">
        <p className="text-caption-1-semibold text-text-tertiary">Why this mix</p>
        <p className="text-body-2-regular text-text-primary">{order.rationale}</p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="min-w-0 text-body-2-regular text-text-tertiary">
          {awaiting ? "Approving records your sign-off and opens the way to checkout. Payment happens on linkdr.com." : order.placedNote}
        </p>
        <div className="flex shrink-0 items-center gap-2">
          {awaiting && (
            <Button
              size="small"
              leadingIcon={busy ? undefined : RiCheckLine}
              disabled={busy}
              onClick={() => void run({ action: "approve_linkdr_order", payload: { clientSlug, orderId: order.id } }, `linkdr:${order.id}`)}
            >
              {busy ? "Approving" : "Approve LinkDR Order"}
            </Button>
          )}
          {order.status === "ordered" && paid && (
            <Chip variant="caption" color="soft" className="bg-background-secondary-default tabular-nums">
              {`${order.linksLive} of ${order.linkCount} links live`}
            </Chip>
          )}
          {order.status === "ordered" && !paid && (
            <ButtonLink variant="secondary" size="small" href={order.checkoutUrl} target="_blank" rel="noopener noreferrer" trailingIcon={RiExternalLinkLine}>
              Open prefilled checkout
            </ButtonLink>
          )}
        </div>
      </div>
    </Tile>
  );
}

/** A finished order needs no decision, so it folds down to one line of proof. */
function LiveOrderRow({ order }: { order: LinkdrOrder }) {
  return (
    <Tile className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex min-w-0 items-center gap-2">
          <span dir="ltr" className="truncate font-mono text-body-medium text-text-primary">
            {order.targetPath}
          </span>
          <span className="shrink-0 font-mono text-caption-1-regular text-text-tertiary">{order.id}</span>
        </div>
        <p className="truncate text-body-2-regular text-text-secondary tabular-nums">{`${order.tierSummary} · ${orderPrice(order)}`}</p>
        {order.placedNote && <p className="text-body-2-regular text-text-tertiary">{order.placedNote}</p>}
      </div>
      <Chip variant="caption" color="lime" className="shrink-0 tabular-nums">
        {`${order.linksLive} of ${order.linkCount} links live`}
      </Chip>
    </Tile>
  );
}

/** The share of anchor types the links will use, as one segmented bar with its key. */
function AnchorMixBar({ mix }: { mix: AnchorShare[] }) {
  if (mix.length === 0) return null;
  return (
    <div className="flex flex-col gap-1 pt-0.5">
      <div className="flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full" aria-hidden>
        {mix.map((share, index) => (
          <span key={share.label} className={cx("h-full rounded-full", ANCHOR_SEGMENTS[index % ANCHOR_SEGMENTS.length])} style={{ width: `${share.pct}%` }} />
        ))}
      </div>
      <p className="text-caption-1-regular text-text-tertiary tabular-nums">{mix.map((share) => `${share.label} ${share.pct}%`).join(" · ")}</p>
    </div>
  );
}
