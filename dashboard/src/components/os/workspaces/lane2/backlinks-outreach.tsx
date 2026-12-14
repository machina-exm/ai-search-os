"use client";

import { useState } from "react";
import { RiArrowRightLine, RiCheckLine, RiMailSendLine, RiScissorsCutLine, RiSkipForwardLine } from "@remixicon/react";

import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader } from "@/components/base/drawer/drawer";
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@/components/base/table/table";
import { useOs } from "@/components/os/os-data";
import { Segmented } from "@/components/os/ui/segmented";
import { linkOutreachStatus, relationshipColor } from "@/components/os/ui/status";
import { EmptyState, Fact, Sheet } from "@/components/os/ui/surface";
import { formatNumber } from "@/lib/format";
import type { Client, LinkProspect } from "@/lib/os-types";

type Filter = "all" | "SEND" | "CUT";

/** Who the pitch goes to depends on how the client already knows the site. */
const ROUTES: Record<string, { label: string; approach: string }> = {
  Partner: { label: "Integration Partner", approach: "Goes to the team that owns their docs or integrations page, with the entry already written in their format." },
  Customer: { label: "Customer", approach: "Goes to the team that already uses the product, asking for a link that helps their own readers." },
  "Cold Editor": { label: "Cold Editor", approach: "Goes to the editor with a fact they can check for themselves. The link is offered, never demanded." },
};

const routeOf = (relationship: string) => ROUTES[relationship] ?? { label: relationship, approach: "" };

/**
 * Track 2 of the backlinks engine: the vetted outreach batch. SEND rows open a
 * drawer with the plain-text pitch for one-click approval. CUT rows stay in
 * the table with the reason, so the judgement is visible.
 */
export function LinkOutreach({ client }: { client: Client }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const batch = client.backlinks.outreachBatch;
  const rows = filter === "all" ? batch : batch.filter((prospect) => prospect.verdict === filter);
  const count = (verdict: string) => batch.filter((prospect) => prospect.verdict === verdict).length;

  const options: { id: Filter; label: React.ReactNode }[] = [
    { id: "all", label: "All" },
    { id: "SEND", label: <FilterLabel label="SEND" count={count("SEND")} /> },
    { id: "CUT", label: <FilterLabel label="CUT" count={count("CUT")} /> },
  ];

  return (
    <>
      <Sheet>
        <div className="flex w-full flex-col gap-3 px-4 pt-4 pb-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-col gap-0.5">
            <h3 className="text-body-medium text-text-primary">Vetted outreach batch</h3>
            <p className="text-body-2-regular text-text-secondary">
              Pages with at least 10 organic visits a month where the product solves a real step. Open a SEND row to read and approve its pitch.
            </p>
          </div>
          <Segmented aria-label="Filter by verdict" value={filter} onChange={setFilter} options={options} />
        </div>

        {rows.length === 0 ? (
          <EmptyState
            icon={RiMailSendLine}
            title={batch.length === 0 ? "No prospects vetted yet" : "Nothing matches this filter"}
            description={
              batch.length === 0
                ? "Run the backlinks skill and each ranking page it finds is listed here with a SEND or CUT verdict."
                : "Switch the filter back to All to see the whole batch."
            }
          />
        ) : (
          <Table
            aria-label="Vetted link outreach batch"
            selectionMode="none"
            className="min-w-[1000px]"
            onRowAction={(key) => {
              const prospect = batch.find((candidate) => candidate.id === String(key));
              if (prospect?.verdict === "SEND") setOpenId(prospect.id);
            }}
          >
            <TableHeader>
              <TableColumn id="page" isRowHeader>
                Ranking page
              </TableColumn>
              <TableColumn id="visits">Visits / mo</TableColumn>
              <TableColumn id="dr">DR</TableColumn>
              <TableColumn id="relationship">Relationship</TableColumn>
              <TableColumn id="verdict">Verdict and reason</TableColumn>
              <TableColumn id="action">
                <span className="sr-only">Review</span>
              </TableColumn>
            </TableHeader>
            <TableBody>
              {rows.map((prospect) => {
                const send = prospect.verdict === "SEND";
                const status = linkOutreachStatus(prospect.status);
                const awaiting = prospect.status === "awaiting_approval";
                return (
                  <TableRow key={prospect.id} id={prospect.id} className={send ? "cursor-pointer hover:bg-background-primary-hover" : undefined}>
                    <TableCell>
                      <div className="flex w-[236px] flex-col gap-0.5 py-1">
                        <span className="truncate text-body-medium text-text-primary">{prospect.domain}</span>
                        <span dir="ltr" className="truncate font-mono text-caption-1-regular text-text-secondary">
                          {prospect.targetUrl}
                        </span>
                        <span className="truncate text-caption-1-regular text-text-tertiary">{prospect.pageTitle}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-body-medium text-text-primary tabular-nums">{formatNumber(prospect.monthlyVisits)}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-body-medium text-text-primary tabular-nums">{prospect.dr}</span>
                    </TableCell>
                    <TableCell>
                      <Chip variant="caption" color={relationshipColor(prospect.relationship)}>
                        {routeOf(prospect.relationship).label}
                      </Chip>
                    </TableCell>
                    <TableCell>
                      <div className="flex w-[336px] items-start gap-2.5 py-1">
                        <Chip variant="bold" color={send ? "lime" : "rose"} className="mt-px w-[52px] shrink-0 text-body-2-semibold">
                          {prospect.verdict}
                        </Chip>
                        <span className="text-body-2-regular whitespace-normal text-text-secondary">{prospect.verdictReason}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end">
                        {send && !awaiting && (
                          <Chip variant="caption" color={status.color} className="me-2 hidden shrink-0 2xl:inline-flex">
                            {status.label}
                          </Chip>
                        )}
                        {send ? (
                          <Button variant={awaiting ? "primary" : "secondary"} size="small" trailingIcon={RiArrowRightLine} onClick={() => setOpenId(prospect.id)}>
                            {awaiting ? "Review pitch" : "View pitch"}
                          </Button>
                        ) : (
                          <span className="flex items-center gap-1.5 text-body-2-medium whitespace-nowrap text-text-tertiary">
                            <RiScissorsCutLine className="size-4" aria-hidden />
                            No email
                          </span>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Sheet>

      <PitchDrawer client={client} openId={openId} onClose={() => setOpenId(null)} />
    </>
  );
}

function FilterLabel({ label, count }: { label: string; count: number }) {
  return (
    <span className="flex items-center gap-1.5">
      {label}
      <span className="text-text-tertiary tabular-nums">{count}</span>
    </span>
  );
}

/* ------------------------------------------------------------------ drawer */

function PitchDrawer({ client, openId, onClose }: { client: Client; openId: string | null; onClose: () => void }) {
  const { run, isPending } = useOs();
  const active = client.backlinks.outreachBatch.find((prospect) => prospect.id === openId) ?? null;

  // Keep the last pitch on screen while the drawer slides out.
  const [shown, setShown] = useState<LinkProspect | null>(active);
  if (active && active !== shown) setShown(active);

  const decide = async (action: "approve_link_outreach" | "skip_link_outreach", prospect: LinkProspect) => {
    const result = await run({ action, payload: { clientSlug: client.slug, prospectId: prospect.id } }, `link-outreach:${prospect.id}`);
    if (result.ok) onClose();
  };

  return (
    <Drawer isOpen={active !== null} onOpenChange={(open) => !open && onClose()} size="lg" aria-label="Link outreach pitch">
      {shown && (
        <PitchContent
          prospect={shown}
          clientName={client.name}
          busy={isPending(`link-outreach:${shown.id}`)}
          onApprove={() => void decide("approve_link_outreach", shown)}
          onSkip={() => void decide("skip_link_outreach", shown)}
          onClose={onClose}
        />
      )}
    </Drawer>
  );
}

function PitchContent({
  prospect,
  clientName,
  busy,
  onApprove,
  onSkip,
  onClose,
}: {
  prospect: LinkProspect;
  clientName: string;
  busy: boolean;
  onApprove: () => void;
  onSkip: () => void;
  onClose: () => void;
}) {
  const status = linkOutreachStatus(prospect.status);
  const awaiting = prospect.status === "awaiting_approval";
  const route = routeOf(prospect.relationship);

  return (
    <>
      <DrawerHeader title={`Pitch to ${prospect.domain}`} description={`${clientName} · ${route.label} · ${prospect.pageTitle}`} />
      <DrawerBody>
        <div className="flex flex-col gap-4 pb-1">
          <div className="flex flex-col gap-3 rounded-2xl bg-background-secondary-default p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span dir="ltr" className="truncate font-mono text-body-2-medium text-text-primary">{`${prospect.domain}${prospect.targetUrl}`}</span>
              <Chip variant="caption" color={status.color} className="shrink-0">
                {status.label}
              </Chip>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Fact label="Organic visits / mo" value={formatNumber(prospect.monthlyVisits)} />
              <Fact label="Domain Rating" value={prospect.dr} />
              <Fact
                label="Relationship"
                value={
                  <Chip variant="caption" color={relationshipColor(prospect.relationship)} className="py-0.5">
                    {route.label}
                  </Chip>
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1 rounded-2xl border border-border-button-default p-3.5">
              <div className="flex items-center gap-2">
                <Chip variant="bold" color="lime" className="text-body-2-semibold">
                  SEND
                </Chip>
                <p className="text-body-2-medium text-text-secondary">Why it passed the gate</p>
              </div>
              <p className="text-body-2-regular text-text-primary">{prospect.verdictReason}</p>
            </div>
            <div className="flex flex-col gap-1 rounded-2xl border border-border-button-default p-3.5">
              <p className="py-0.5 text-body-2-medium text-text-secondary">Where the product fits</p>
              <p className="text-body-2-medium text-text-primary">{prospect.fitStep}</p>
              <p className="text-body-2-regular text-text-secondary">{route.approach}</p>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-body-medium text-text-primary">Plain-text email draft</p>
              <p className="text-body-2-regular text-text-tertiary">No tracking pixels, no template</p>
            </div>
            <div className="flex flex-col overflow-hidden rounded-2xl border border-border-button-default">
              <div className="flex flex-col gap-1.5 border-b border-separator-border bg-background-secondary-default px-3.5 py-3">
                <div className="flex items-baseline gap-2">
                  <span className="w-14 shrink-0 text-caption-1-medium text-text-tertiary">To</span>
                  <span className="truncate text-body-2-medium text-text-primary">{prospect.contact}</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="w-14 shrink-0 text-caption-1-medium text-text-tertiary">Subject</span>
                  <span className="text-body-2-medium text-text-primary">{prospect.emailSubject}</span>
                </div>
              </div>
              <p className="px-3.5 py-3 text-body-regular whitespace-pre-line text-text-primary">{prospect.emailBody}</p>
            </div>
          </div>
        </div>
      </DrawerBody>
      <DrawerFooter>
        {awaiting ? (
          <>
            <Button variant="secondary" leadingIcon={RiSkipForwardLine} disabled={busy} onClick={onSkip}>
              Skip
            </Button>
            <Button leadingIcon={RiCheckLine} disabled={busy} onClick={onApprove}>
              {busy ? "Staging" : "Approve & Stage Pitch"}
            </Button>
          </>
        ) : (
          <>
            <p className="me-auto text-body-2-regular text-text-secondary">{`Already handled: ${status.label.toLowerCase()}.`}</p>
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
          </>
        )}
      </DrawerFooter>
    </>
  );
}
