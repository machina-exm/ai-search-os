"use client";

import { useMemo, useState } from "react";
import type { ComponentType, ReactNode } from "react";
import type { Key } from "react-aria-components";
import {
  RiArrowGoBackLine,
  RiArrowRightLine,
  RiBrain2Line,
  RiFileCopyLine,
  RiFileLockLine,
  RiLock2Line,
  RiRocket2Line,
  RiSave3Line,
  RiTerminalBoxLine,
  RiToolsLine,
  RiUserSearchLine,
} from "@remixicon/react";

import { Chip } from "@/components/base/badges/chip";
import { Breadcrumb, BreadcrumbItem } from "@/components/base/breadcrumb/breadcrumb";
import { Button } from "@/components/base/buttons/button";
import { RadioCard } from "@/components/base/radio/radio-card";
import { RadioGroup } from "@/components/base/radio/radio";
import { Textarea } from "@/components/base/textarea/textarea";
import { toast } from "@/components/base/toast/toast";
import { TreeView, TreeViewItem } from "@/components/base/tree-view/tree-view";
import { useOs } from "@/components/os/os-data";
import { useOsNav } from "@/components/os/os-nav";
import type { WorkspaceKey } from "@/components/os/os-nav";
import { Explainer, PageHeader } from "@/components/os/ui/page";
import { EmptyState, Panel, SectionHeading, Sheet, Tile } from "@/components/os/ui/surface";
import { formatBytes, formatTimestamp } from "@/lib/format";
import type { BrainFile, WorkspaceNode } from "@/lib/os-types";

type IconComponent = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

/** What each Brain file is for and which lanes read it, in plain words. */
const FILE_NOTES: Record<string, { controls: string; readers: string[] }> = {
  "CLAUDE.md": {
    controls: "The operating manual: the rules Claude Code must follow, the approval gates that keep you in control, and the commands that run each lane.",
    readers: ["Every lane"],
  },
  "brain/icp.md": {
    controls: "Your ideal buyer. It decides which companies are worth contacting and which get skipped.",
    readers: ["Lane 1"],
  },
  "brain/offer.md": {
    controls: "What you sell and exactly what a client receives every month.",
    readers: ["Lane 1", "Lane 2"],
  },
  "brain/pricing.md": {
    controls: "Your retainer tiers, target margins and how many clients one operator can run.",
    readers: ["Lane 1", "Lane 3"],
  },
  "brain/voice.md": {
    controls: "How everything you publish should sound, and the filler phrases that must never ship.",
    readers: ["Lane 1", "Lane 2"],
  },
  "brain/swap-guide.md": {
    controls: "How to point this same OS at a different kind of business.",
    readers: ["Every lane"],
  },
};

const DATA_TARGETS: Record<string, { label: string; view: WorkspaceKey }> = {
  "data/agency.json": { label: "Open Overview", view: "overview" },
  "data/pipeline.json": { label: "Open Lane 1", view: "lane1" },
  "data/clients.json": { label: "Open Lane 2", view: "lane2" },
  "data/scale.json": { label: "Open Lane 3", view: "lane3" },
};

function findNode(nodes: WorkspaceNode[], id: string): WorkspaceNode | null {
  for (const node of nodes) {
    if (node.id === id) return node;
    const child = node.children ? findNode(node.children, id) : null;
    if (child) return child;
  }
  return null;
}

export function BrainWorkspace() {
  const { state } = useOs();
  const tree = state.workspaceTree;
  const brainFiles = state.brainFiles;
  const folderName = state.workspacePath.split("/").filter(Boolean).pop() ?? "workspace";

  const firstFile = tree.find((node) => node.kind === "file")?.id ?? null;
  const [selectedId, setSelectedId] = useState<string | null>(firstFile);
  const [expanded, setExpanded] = useState<Set<Key>>(new Set(["folder-brain"]));

  const selected = selectedId ? findNode(tree, selectedId) : null;
  const file = selected ? brainFiles.find((candidate) => candidate.relativePath === selected.path) ?? null : null;

  return (
    <>
      <PageHeader
        eyebrow="Layer 0"
        title="The Brain"
        description="The shared memory every lane reads before it does anything. Edit a file here and it is saved straight to disk."
        actions={
          <Chip variant="subtle" color="soft" className="font-mono">
            {`${folderName}/`}
          </Chip>
        }
      />

      <Explainer icon={RiBrain2Line}>
        One shared folder holds your company&apos;s rules, offer, ideal buyers, pricing, and writing voice. Every lane reads from here. Swap this
        folder and the exact same OS runs any business.
      </Explainer>

      <div className="grid w-full grid-cols-1 items-start gap-4 xl:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-3 xl:col-span-4">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="flex min-w-0 flex-col gap-0.5">
              <h3 className="text-body-medium text-text-primary">Live workspace folder</h3>
              <p className="text-body-2-regular text-text-secondary">The real files on disk. Pick one to read or edit it.</p>
            </div>
            <Chip variant="caption" color="lime" className="shrink-0">
              Live
            </Chip>
          </div>
          <TreeView
            aria-label="Workspace files"
            size="sm"
            selectionMode="single"
            selectedKeys={selectedId ? [selectedId] : []}
            expandedKeys={expanded}
            onExpandedChange={(keys) => setExpanded(new Set(keys))}
            onSelectionChange={(keys) => {
              if (keys === "all") return;
              const next = [...keys][0];
              if (next === undefined) return;
              const node = findNode(tree, String(next));
              if (!node) return;
              // A folder row opens and closes; only a file becomes the selection.
              if (node.kind === "folder") {
                setExpanded((current) => {
                  const copy = new Set(current);
                  if (copy.has(node.id)) copy.delete(node.id);
                  else copy.add(node.id);
                  return copy;
                });
                return;
              }
              setSelectedId(node.id);
            }}
          >
            {tree.map((node) => (
              <TreeNode key={node.id} node={node} editable={brainFiles} />
            ))}
          </TreeView>
        </div>

        <div className="min-w-0 xl:col-span-8">
          {file ? (
            // Keyed by path and saved time, so picking another file or a live
            // change from the terminal reloads the draft.
            <FileEditor key={`${file.relativePath}:${file.updatedAt}`} file={file} folderName={folderName} />
          ) : (
            <ReadOnlyFile node={selected} folderName={folderName} />
          )}
        </div>
      </div>

      <SwapExplorer />
    </>
  );
}

/* -------------------------------------------------------------------- tree */

function TreeNode({ node, editable }: { node: WorkspaceNode; editable: BrainFile[] }) {
  const file = editable.find((candidate) => candidate.relativePath === node.path);
  if (node.kind === "folder") {
    return (
      <TreeViewItem id={node.id} label={node.name} trailingContent={node.children?.length ?? 0}>
        {node.children?.map((child) => <TreeNode key={child.id} node={child} editable={editable} />)}
      </TreeViewItem>
    );
  }
  return (
    <TreeViewItem
      id={node.id}
      label={node.name}
      iconClassName={file ? "text-accent-600 opacity-100" : undefined}
      trailingContent={file ? formatBytes(file.sizeBytes) : undefined}
    />
  );
}

/* ------------------------------------------------------------------ editor */

function FileHeader({ path, folderName, children }: { path: string; folderName: string; children?: ReactNode }) {
  const parts = path.split("/").filter(Boolean);
  return (
    <div className="flex w-full flex-col gap-3 border-b border-border-table px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <Breadcrumb aria-label="File path" className="min-w-0">
        <BreadcrumbItem>{folderName}</BreadcrumbItem>
        {parts.map((part, index) =>
          index === parts.length - 1 ? (
            <BreadcrumbItem key={part} current>
              <span className="text-text-primary">{part}</span>
            </BreadcrumbItem>
          ) : (
            <BreadcrumbItem key={part}>{part}</BreadcrumbItem>
          ),
        )}
      </Breadcrumb>
      {children && <div className="flex shrink-0 items-center gap-2">{children}</div>}
    </div>
  );
}

function FileEditor({ file, folderName }: { file: BrainFile; folderName: string }) {
  const { run, isPending } = useOs();
  const [draft, setDraft] = useState(file.content);
  const dirty = draft !== file.content;
  const saving = isPending(`save:${file.relativePath}`);
  const note = FILE_NOTES[file.relativePath];
  const words = useMemo(() => draft.trim().split(/\s+/).filter(Boolean).length, [draft]);

  const save = async () => {
    await run({ action: "save_brain_file", payload: { relativePath: file.relativePath, content: draft } }, `save:${file.relativePath}`);
  };

  return (
    <Sheet>
      <FileHeader path={file.relativePath} folderName={folderName}>
        <Chip variant="caption" color="soft" className="tabular-nums">
          {formatBytes(file.sizeBytes)}
        </Chip>
        <Chip variant="caption" color="soft" className="tabular-nums">
          {`Updated ${formatTimestamp(file.updatedAt)}`}
        </Chip>
      </FileHeader>

      {note && (
        <div className="flex w-full flex-col gap-2 border-b border-border-table bg-background-secondary-default px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="min-w-0 text-body-2-regular text-text-secondary">
            <span className="text-body-2-medium text-text-primary">What this file controls. </span>
            {note.controls}
          </p>
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="text-caption-1-medium text-text-tertiary">Read by</span>
            {note.readers.map((reader) => (
              <Chip key={reader} variant="caption" color="blue">
                {reader}
              </Chip>
            ))}
          </div>
        </div>
      )}

      <div className="p-3">
        <Textarea
          aria-label={`Contents of ${file.relativePath}`}
          value={draft}
          onChange={setDraft}
          rows={18}
          resize="vertical"
          inputClassName="font-mono text-body-2-regular"
        />
      </div>

      <div className="flex w-full flex-col gap-3 border-t border-border-table px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-body-2-regular text-text-secondary tabular-nums">
          <Chip variant="caption" color={dirty ? "yellow" : "lime"}>
            {dirty ? "Unsaved changes" : "Saved to disk"}
          </Chip>
          <span>{`${words.toLocaleString("en-US")} words · ${draft.split("\n").length} lines`}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" leadingIcon={RiArrowGoBackLine} disabled={!dirty || saving} onClick={() => setDraft(file.content)}>
            Revert
          </Button>
          <Button leadingIcon={RiSave3Line} disabled={!dirty || saving} onClick={() => void save()}>
            {saving ? "Saving" : "Save changes to workspace"}
          </Button>
        </div>
      </div>
    </Sheet>
  );
}

function ReadOnlyFile({ node, folderName }: { node: WorkspaceNode | null; folderName: string }) {
  const nav = useOsNav();
  const { state } = useOs();

  if (!node) {
    return (
      <Sheet>
        <EmptyState icon={RiFileLockLine} title="Pick a file" description="Choose CLAUDE.md or any file in brain/ to read and edit it here." className="min-h-[420px]" />
      </Sheet>
    );
  }

  const dataTarget = DATA_TARGETS[node.path];
  const clientSlug = node.path.startsWith("clients/") ? node.path.split("/")[1] : null;
  const client = clientSlug ? state.clients.find((candidate) => candidate.slug === clientSlug) : null;

  return (
    <Sheet>
      <FileHeader path={node.path} folderName={folderName}>
        <Chip variant="caption" color="soft">
          Managed by Claude Code
        </Chip>
      </FileHeader>
      <EmptyState
        icon={RiFileLockLine}
        title={node.name}
        description={
          <>
            {node.description}.{" "}
            {dataTarget
              ? "This is live state: change it from its workspace and the file updates on its own."
              : client
                ? "Claude Code keeps it in step with the client's verified facts. Its contents show up as proof cards in Lane 2."
                : "Claude Code reads it when it runs a lane. Open it in your editor to change how that lane behaves."}
          </>
        }
        action={
          dataTarget ? (
            <Button variant="secondary" trailingIcon={RiArrowRightLine} onClick={() => nav.go(dataTarget.view)}>
              {dataTarget.label}
            </Button>
          ) : client ? (
            <Button variant="secondary" trailingIcon={RiArrowRightLine} onClick={() => nav.go("lane2", { client: client.slug, tab: "proof" })}>
              {`Open ${client.name} proof base`}
            </Button>
          ) : undefined
        }
        className="min-h-[420px]"
      />
    </Sheet>
  );
}

/* ----------------------------------------------------------- swap explorer */

interface BusinessModel {
  id: string;
  name: string;
  tagline: string;
  lane1: string;
  lane2: string;
  lane3: string;
}

const MODELS: BusinessModel[] = [
  {
    id: "agency",
    name: "AI Search Agency",
    tagline: "The default setup",
    lane1: "A live Google and AI visibility teardown of the prospect's site, plus a 4-sentence email staged for your approval.",
    lane2: "Technical fixes, comparison pages and proof-backed guides, each shipped as a pull request the client can review.",
    lane3: "Scheduled health checks across every client, monthly ROI reports, and client wins turned into inbound posts.",
  },
  {
    id: "studio",
    name: "Web & Landing Page Studio",
    tagline: "Design and build shop",
    lane1: "A conversion teardown of the prospect's landing page with the three fixes that would lift sign-ups the most.",
    lane2: "Page builds plus speed and conversion audits, shipped as pull requests instead of mock-ups.",
    lane3: "Scheduled speed checks, monthly conversion reports, and before-and-after case studies that sell the next project.",
  },
  {
    id: "saas",
    name: "B2B SaaS",
    tagline: "Software company",
    lane1: "New sign-ups scored against your ideal buyer, with a personal onboarding email staged for the best fits.",
    lane2: "Onboarding flows, help docs, support triage and changelog posts, kept current with every release.",
    lane3: "Churn-risk sweeps across accounts, monthly usage reports, and customer wins turned into case studies.",
  },
  {
    id: "ecommerce",
    name: "Ecommerce Brand",
    tagline: "Online store",
    lane1: "Creator and wholesale partners matched to your products, with a pitch built on your best-selling proof.",
    lane2: "Product page improvements, ad creative briefs and retention email flows, shipped every week.",
    lane3: "Daily store health checks, monthly revenue reports, and five-star reviews turned into new ads.",
  },
  {
    id: "local",
    name: "Local Service",
    tagline: "Trades and clinics",
    lane1: "Every new enquiry answered within minutes, with a tailored quote drafted for your sign-off.",
    lane2: "Instant lead follow-up, quoting, scheduling and review requests after each finished job.",
    lane3: "Missed-lead sweeps, monthly booked-jobs reports, and happy customers turned into local proof.",
  },
];

function SwapExplorer() {
  const [modelId, setModelId] = useState(MODELS[0].id);
  const model = MODELS.find((candidate) => candidate.id === modelId) ?? MODELS[0];
  const command = `/swap-business ${model.name.toLowerCase()}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      toast.success("Command copied", { description: "Paste it into Claude Code to rewrite the Brain." });
    } catch {
      toast.error("Could not copy", { description: command });
    }
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <SectionHeading
        title="Swap this OS for any business"
        description="The Brain and the three lanes never change shape. Pick a business below to see what each lane produces once the Brain is rewritten for it."
      />

      <RadioGroup aria-label="Business model" value={modelId} onChange={setModelId} className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-5">
        {MODELS.map((candidate) => (
          <RadioCard
            key={candidate.id}
            value={candidate.id}
            aria-label={candidate.name}
            title={<span className="block whitespace-normal">{candidate.name}</span>}
            description={candidate.tagline}
            className="items-start pe-4"
          />
        ))}
      </RadioGroup>

      <div key={model.id} className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SwapCard
          icon={RiLock2Line}
          label="What stays identical"
          title="Brain + Claude Code + Dashboard"
          body="The same folder layout, the same approval gates and this same Control Center. Nothing to rebuild."
          tone="neutral"
        />
        <SwapCard icon={RiUserSearchLine} label="Lane 1 acquisition asset" title="How you win customers" body={model.lane1} tone="blue" />
        <SwapCard icon={RiToolsLine} label="Lane 2 core delivery output" title="What you ship" body={model.lane2} tone="purple" />
        <SwapCard icon={RiRocket2Line} label="Lane 3 scaling loop" title="How it compounds" body={model.lane3} tone="lime" />
      </div>

      <Panel className="flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex shrink-0 items-center rounded-md bg-stat-card-icon-background p-1.5">
            <RiTerminalBoxLine className="size-5 text-foreground-icon-primary" aria-hidden />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-body-medium text-text-primary">Make the swap in about 2 minutes</p>
            <p className="text-body-2-regular text-text-secondary">
              Run this in Claude Code. It rewrites the Brain files for your business and leaves everything else in place.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <code className="rounded-2lg bg-background-inner-default px-3 py-2 font-mono text-body-2-medium text-text-primary shadow-card">{command}</code>
          <Button variant="secondary" leadingIcon={RiFileCopyLine} onClick={() => void copy()}>
            Copy
          </Button>
        </div>
      </Panel>
    </div>
  );
}

function SwapCard({
  icon: Icon,
  label,
  title,
  body,
  tone,
}: {
  icon: IconComponent;
  label: string;
  title: string;
  body: string;
  tone: "neutral" | "blue" | "purple" | "lime";
}) {
  return (
    <Panel className="gap-3 transition-[opacity,translate,filter] duration-300 ease-out starting:opacity-0 motion-safe:starting:translate-y-1 motion-safe:starting:blur-[2px]">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center rounded-md bg-stat-card-icon-background p-1.5">
          <Icon className="size-5 text-foreground-icon-primary" aria-hidden />
        </span>
        <Chip variant="caption" color={tone}>
          {label}
        </Chip>
      </div>
      <Tile className="flex flex-1 flex-col gap-1">
        <p className="text-body-medium text-text-primary">{title}</p>
        <p className="text-body-2-regular text-text-secondary">{body}</p>
      </Tile>
    </Panel>
  );
}
