"use client";

import { useState } from "react";
import { RiCheckLine, RiFileCodeLine, RiGitBranchLine, RiGitMergeLine, RiGitPullRequestLine, RiTimeLine } from "@remixicon/react";

import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { useOs } from "@/components/os/os-data";
import { DiffView } from "@/components/os/ui/diff-view";
import { prCategoryColor, prStatus } from "@/components/os/ui/status";
import { EmptyState, Panel, Sheet } from "@/components/os/ui/surface";
import { ModuleIntro } from "@/components/os/workspaces/lane2/parts";
import type { Client, PullRequest } from "@/lib/os-types";
import { cx } from "@/utils/cx";

/**
 * Module 7: where the work is approved. A list of this client's pull
 * requests beside the selected one's summary and diff. "Approve & merge"
 * writes the merge to the workspace and every KPI in the app follows.
 */
export function PullRequestsModule({ client }: { client: Client }) {
  const prs = [...client.pullRequests].sort((a, b) => Number(a.status === "merged") - Number(b.status === "merged"));
  const [selectedId, setSelectedId] = useState<string | null>(prs[0]?.id ?? null);
  const selected = prs.find((pr) => pr.id === selectedId) ?? prs[0] ?? null;
  const open = prs.filter((pr) => pr.status === "open").length;

  return (
    <div className="flex w-full flex-col gap-4">
      <ModuleIntro
        title="Pull Request Queue"
        cadence="Ship code, not PDFs"
        cadenceColor="lime"
        aside={
          <Chip variant="subtle" color={open > 0 ? "yellow" : "lime"} className="tabular-nums">
            {open > 0 ? `${open} waiting for your review` : "Nothing waiting on you"}
          </Chip>
        }
      >
        A pull request is a proposed change to the client&apos;s website, shown line by line. Nothing goes live until you approve it here.
      </ModuleIntro>

      {prs.length === 0 || !selected ? (
        <Panel>
          <EmptyState
            icon={RiGitPullRequestLine}
            title="No pull requests for this client"
            description="When the weekly or monthly run finishes a piece of work, it lands here as a pull request with its full diff."
          />
        </Panel>
      ) : (
        <div className="grid w-full grid-cols-1 items-start gap-4 xl:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-2 xl:col-span-4">
            {prs.map((pr) => (
              <PullRequestRow key={pr.id} pr={pr} selected={pr.id === selected.id} onSelect={() => setSelectedId(pr.id)} />
            ))}
          </div>
          <PullRequestDetail key={selected.id} client={client} pr={selected} />
        </div>
      )}
    </div>
  );
}

function DiffStat({ additions, deletions }: { additions: number; deletions: number }) {
  return (
    <span className="flex items-center gap-1.5 font-mono text-caption-1-medium tabular-nums">
      <span className="text-status-lime-text">{`+${additions}`}</span>
      <span className="text-status-rose-text">{`-${deletions}`}</span>
    </span>
  );
}

function PullRequestRow({ pr, selected, onSelect }: { pr: PullRequest; selected: boolean; onSelect: () => void }) {
  const status = prStatus(pr.status);
  const merged = pr.status === "merged";
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cx(
        "flex w-full cursor-pointer flex-col gap-2 rounded-2xl border p-3 text-start outline-none",
        "transition-colors duration-150 ease focus-visible:ring-2 focus-visible:ring-border-focus-ring",
        selected
          ? "border-accent-500 bg-background-primary-default shadow-xs"
          : "border-transparent bg-background-secondary-default hover:bg-background-secondary-hover",
      )}
    >
      <div className="flex w-full items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 font-mono text-body-2-medium text-text-secondary">
          {merged ? (
            <RiGitMergeLine className="size-4 text-status-purple-text" aria-hidden />
          ) : (
            <RiGitPullRequestLine className="size-4 text-notification-success-foreground" aria-hidden />
          )}
          {pr.id}
        </span>
        <Chip variant="caption" color={status.color}>
          {status.label}
        </Chip>
      </div>
      <p className="line-clamp-2 text-body-medium text-text-primary">{pr.title}</p>
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <Chip variant="caption" color={prCategoryColor(pr.category)}>
          {pr.category}
        </Chip>
        <span className="flex items-center gap-2.5 text-caption-1-medium text-text-tertiary">
          <span className="tabular-nums">{`${pr.filesChanged} files`}</span>
          <DiffStat additions={pr.additions} deletions={pr.deletions} />
        </span>
      </div>
    </button>
  );
}

function PullRequestDetail({ client, pr }: { client: Client; pr: PullRequest }) {
  const { run, isPending } = useOs();
  const merged = pr.status === "merged";
  const busy = isPending(`merge_pr:${pr.id}`);
  const status = prStatus(pr.status);

  const merge = () => void run({ action: "merge_pr", payload: { clientSlug: client.slug, prId: pr.id } }, `merge_pr:${pr.id}`);

  return (
    <Sheet className="xl:col-span-8">
      <div className="flex w-full flex-col gap-3 px-4 pt-4 pb-3">
        <div className="flex w-full items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-body-2-medium text-text-secondary">{pr.id}</span>
              <Chip variant="caption" color={status.color}>
                {status.label}
              </Chip>
              <Chip variant="caption" color={prCategoryColor(pr.category)}>
                {pr.category}
              </Chip>
            </div>
            <h3 className="text-headline-medium text-text-primary">{pr.title}</h3>
          </div>
          <Button
            leadingIcon={merged ? RiCheckLine : RiGitMergeLine}
            variant={merged ? "secondary" : "primary"}
            disabled={merged || busy}
            onClick={merge}
            className="shrink-0"
          >
            {merged ? "Merged" : busy ? "Merging" : "Approve & merge PR"}
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-body-2-regular text-text-secondary">
          <span className="flex items-center gap-1.5">
            <RiGitBranchLine className="size-4 text-foreground-icon-secondary" aria-hidden />
            <code dir="ltr" className="rounded-md bg-background-secondary-default px-1.5 py-0.5 font-mono text-caption-1-medium text-text-primary">
              {pr.branch}
            </code>
          </span>
          <span className="flex items-center gap-1.5 tabular-nums">
            <RiFileCodeLine className="size-4 text-foreground-icon-secondary" aria-hidden />
            {`${pr.filesChanged} files changed`}
          </span>
          <DiffStat additions={pr.additions} deletions={pr.deletions} />
          <span className="flex items-center gap-1.5">
            <RiTimeLine className="size-4 text-foreground-icon-secondary" aria-hidden />
            {`Opened ${pr.createdAt}`}
          </span>
        </div>

        <div className="flex flex-col gap-1 rounded-2lg bg-background-secondary-default p-3">
          <p className="text-caption-1-semibold text-text-tertiary">What this change does</p>
          <p className="text-body-regular text-text-primary">{pr.summary}</p>
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-border-table px-4 pt-3 pb-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-body-2-medium text-text-primary">Unified diff</p>
          <p className="flex items-center gap-3 text-caption-1-medium text-text-tertiary">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-xs bg-status-lime-text" aria-hidden />
              Added
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-xs bg-status-rose-text" aria-hidden />
              Removed
            </span>
          </p>
        </div>
        <DiffView diff={pr.diff} />
      </div>
    </Sheet>
  );
}
