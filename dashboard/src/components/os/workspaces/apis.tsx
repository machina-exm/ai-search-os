"use client";

import { useState } from "react";
import type { ComponentType } from "react";
import {
  RiCheckLine,
  RiDatabase2Line,
  RiDeleteBin6Line,
  RiFileCopyLine,
  RiGithubFill,
  RiGoogleFill,
  RiKey2Line,
  RiMailLine,
  RiPlug2Line,
  RiPulseLine,
  RiSave3Line,
  RiSearchEyeLine,
  RiShieldCheckLine,
  RiTerminalBoxLine,
  RiTimerLine,
} from "@remixicon/react";

import { Accordion, AccordionItem } from "@/components/base/accordion/accordion";
import { Chip } from "@/components/base/badges/chip";
import { StatusDot } from "@/components/base/badges/status-dot";
import { Button } from "@/components/base/buttons/button";
import { Divider } from "@/components/base/divider/divider";
import { Input } from "@/components/base/input/input";
import { Switch } from "@/components/base/switch/switch";
import { toast } from "@/components/base/toast/toast";
import { useOs } from "@/components/os/os-data";
import { useShell } from "@/components/os/shell/shell-context";
import { CodeBlock } from "@/components/os/ui/code-block";
import { Explainer, PageHeader } from "@/components/os/ui/page";
import { Fact, Panel, PanelHeader, Tile } from "@/components/os/ui/surface";
import type { ApiIntegrationStatus } from "@/lib/os-types";

type IconComponent = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

const ICONS: Record<ApiIntegrationStatus["id"], IconComponent> = {
  dataforseo: RiSearchEyeLine,
  gsc: RiGoogleFill,
  github: RiGithubFill,
  gmail: RiMailLine,
};

/** Keys whose value is a secret: typed into a password field and never echoed back. */
const SECRET_KEYS = new Set(["DATAFORSEO_PASSWORD", "GITHUB_TOKEN"]);

const KEY_HINTS: Record<string, string> = {
  DATAFORSEO_LOGIN: "API login email",
  DATAFORSEO_PASSWORD: "API password",
  GSC_MCP_URL: "https://linkdr.com/mcp",
  GSC_SITE_URL: "https://yourclient.com",
  GITHUB_TOKEN: "Personal access token (optional with gh)",
  GITHUB_DEFAULT_ORG: "your-github-org",
  GMAIL_USER: "you@yourdomain.com",
};

/** Mirrors .mcp.json.example in the workspace root. Credentials stay in .env and are referenced by name. */
const MCP_CONFIG = `{
  "mcpServers": {
    "dataforseo": {
      "command": "npx",
      "args": ["-y", "dataforseo-mcp-server"],
      "env": {
        "DATAFORSEO_USERNAME": "\${DATAFORSEO_LOGIN}",
        "DATAFORSEO_PASSWORD": "\${DATAFORSEO_PASSWORD}",
        "ENABLED_MODULES": "SERP,KEYWORDS_DATA,DATAFORSEO_LABS,ONPAGE,AI_OPTIMIZATION"
      }
    },
    "google-search-console": {
      "type": "http",
      "url": "https://linkdr.com/mcp"
    },
    "gmail": {
      "command": "npx",
      "args": ["-y", "@gongrzhe/server-gmail-autoauth-mcp"]
    }
  }
}
`;

const START_COMMAND = "cd ~/ai-search-os && npm run dev";

/**
 * The server already masks keys. An account handle after "@" is masked here
 * as well, so a screen share or recording never shows who is signed in.
 */
function maskHandle(credential: string) {
  return credential.replace(/@([\w.-]+)/g, (_match, handle: string) =>
    handle.length <= 4 ? "@••••" : `@${handle.slice(0, 2)}••••${handle.slice(-2)}`,
  );
}

async function copyText(text: string, label: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${label} copied`);
  } catch {
    toast.error("Could not copy to the clipboard");
  }
}

export function ApisWorkspace() {
  const { state, isPending } = useOs();
  const shell = useShell();
  const { integrations, agency, clients, pipeline } = state;
  const live = integrations.filter((integration) => integration.connected).length;
  const blank = agency.mode === "blank";
  const openPrs = clients.reduce((sum, client) => sum + client.openPrs, 0);

  return (
    <>
      <PageHeader
        eyebrow="Setup"
        title="APIs & Setup"
        description="The four connections behind the OS. Each one swaps a slice of sample data for the real thing, and you can add them in any order."
        actions={
          <Chip variant="subtle" color={live === integrations.length ? "lime" : "soft"} className="tabular-nums">
            {`${live} of ${integrations.length} live · ${integrations.length - live} on demo data`}
          </Chip>
        }
      />

      <Explainer
        icon={RiPlug2Line}
        aside={
          <>
            <Fact label="Connections" value={integrations.length} />
            <Fact label="Total setup" value="About 3 min" />
            <Fact label="Cost to start" value="$0" />
          </>
        }
      >
        Only 4 connections run the entire agency, and everything works out of the box with sample data until you plug in your keys.
      </Explainer>

      <div className="grid w-full grid-cols-1 gap-4 xl:grid-cols-2">
        {integrations.map((integration) => (
          <IntegrationCard key={integration.id} integration={integration} />
        ))}
      </div>

      <div className="grid w-full grid-cols-1 items-start gap-4 xl:grid-cols-12">
        <Panel className="gap-3 xl:col-span-7">
          <PanelHeader
            icon={RiTerminalBoxLine}
            title="Ready-to-use .mcp.json"
            description="This one file tells Claude Code how to reach every tool. Your keys stay in .env and are only referenced by name here."
            actions={
              <Button variant="secondary" size="small" leadingIcon={RiFileCopyLine} onClick={() => void copyText(MCP_CONFIG, "Config")}>
                Copy config
              </Button>
            }
          />
          <CodeBlock code={MCP_CONFIG} language="json" />
          <p className="text-body-2-regular text-text-secondary">
            The <code className="font-mono text-body-2-medium text-text-primary">google-search-console</code> entry points at linkdr.com/mcp, which serves
            both the free Search Console data and prefilled LinkDR backlink quotes. GitHub needs no entry: Claude Code uses the GitHub CLI you are
            already signed in to.
          </p>
        </Panel>

        <Panel className="gap-3 xl:col-span-5">
          <PanelHeader
            icon={RiDatabase2Line}
            title="Workspace data controls"
            description="Switch between the full demo and an empty workspace of your own. Brain files and API keys are never touched."
            actions={
              <Chip variant="caption" color={blank ? "neutral" : "purple"}>
                {blank ? "Blank workspace" : "Demo data"}
              </Chip>
            }
          />
          <div className="grid grid-cols-3 gap-2">
            <Tile className="p-2.5">
              <Fact label="Clients" value={clients.length} />
            </Tile>
            <Tile className="p-2.5">
              <Fact label="Prospects" value={pipeline.prospects.length} />
            </Tile>
            <Tile className="p-2.5">
              <Fact label="Open PRs" value={openPrs} />
            </Tile>
          </div>
          <Tile className="flex flex-col gap-2.5">
            <div className="flex flex-col gap-0.5">
              <p className="text-body-medium text-text-primary">Restore full 7-client demo data</p>
              <p className="text-body-2-regular text-text-secondary">Seven clients, eight prospects and a year of history. Use it to explore or to present.</p>
            </div>
            <Button variant="secondary" leadingIcon={RiDatabase2Line} disabled={isPending("demo_seed")} onClick={() => void shell.restoreDemo()} className="w-full">
              {isPending("demo_seed") ? "Restoring" : "Restore full 7-client demo data"}
            </Button>
          </Tile>
          <Tile className="flex flex-col gap-2.5">
            <div className="flex flex-col gap-0.5">
              <p className="text-body-medium text-text-primary">Reset to clean blank workspace</p>
              <p className="text-body-2-regular text-text-secondary">Clears the data folder so the first client you add is your own. Asks before it does anything.</p>
            </div>
            <Button variant="danger" leadingIcon={RiDeleteBin6Line} onClick={shell.requestReset} className="w-full">
              Reset to clean blank workspace
            </Button>
          </Tile>
          <Divider>Start command</Divider>
          <div className="flex items-center gap-2">
            <code dir="ltr" className="min-w-0 flex-1 truncate rounded-2lg bg-background-inner-default px-3 py-2 font-mono text-body-2-medium text-text-primary shadow-card">
              {START_COMMAND}
            </code>
            <Button variant="secondary" iconOnly leadingIcon={RiFileCopyLine} aria-label="Copy start command" onClick={() => void copyText(START_COMMAND, "Command")} />
          </div>
        </Panel>
      </div>
    </>
  );
}

/* ------------------------------------------------------------- integration */

function IntegrationCard({ integration }: { integration: ApiIntegrationStatus }) {
  const { run, isPending } = useOs();
  const Icon = ICONS[integration.id];
  const [values, setValues] = useState<Record<string, string>>({});
  const [test, setTest] = useState<{ ok: boolean; message: string } | null>(null);

  const saving = isPending(`save:${integration.id}`);
  const testing = isPending(`test:${integration.id}`);
  const filled = Object.entries(values).filter(([, value]) => value.trim() !== "");

  const save = async () => {
    const result = await run({ action: "save_api_config", payload: { env: Object.fromEntries(filled) } }, `save:${integration.id}`);
    if (result.ok) setValues({});
  };

  const runTest = async () => {
    const result = await run({ action: "test_api", payload: { id: integration.id } }, `test:${integration.id}`, { quiet: true });
    setTest({ ok: result.ok, message: maskHandle(result.message) });
    if (result.ok) toast.success(`${integration.name} connection checked`, { description: maskHandle(result.message) });
    else toast.error(`${integration.name} is not connected yet`, { description: maskHandle(result.message) });
  };

  return (
    <Panel className="gap-3">
      <div className="flex w-full items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-2lg bg-background-inner-default shadow-card">
            <Icon className="size-5 text-foreground-icon-primary" aria-hidden />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h3 className="text-headline-medium text-text-primary">{integration.name}</h3>
            <p className="text-body-2-regular text-text-secondary">{integration.role}</p>
          </div>
        </div>
        <Chip variant="caption" color={integration.connected ? "lime" : "yellow"} className="shrink-0 gap-1.5">
          <StatusDot color={integration.connected ? "green" : "yellow"} halo={false} />
          {integration.connected ? "Live" : "Demo fallback"}
        </Chip>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Chip variant="caption" color="soft" className="gap-1 bg-background-inner-default shadow-card">
          <RiTimerLine className="size-3.5" aria-hidden />
          {`${integration.setupMinutes} setup`}
        </Chip>
        <Chip variant="caption" color="soft" className="bg-background-inner-default shadow-card">
          {integration.costNote}
        </Chip>
        {integration.lanes.map((lane) => (
          <Chip key={lane} variant="caption" color="blue">
            {lane}
          </Chip>
        ))}
      </div>

      <Tile className="flex flex-col gap-1">
        <p className="text-caption-1-semibold text-text-tertiary">Why you need it</p>
        <p className="text-body-regular text-text-primary">{integration.plainEnglishWhy}</p>
        {integration.safetyNote && (
          <p className="mt-1.5 flex items-start gap-2 rounded-lg bg-background-secondary-default px-2.5 py-2 text-body-2-regular text-text-secondary">
            <RiShieldCheckLine className="mt-0.5 size-4 shrink-0 text-notification-success-foreground" aria-hidden />
            {integration.safetyNote}
          </p>
        )}
      </Tile>

      <Tile className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <p className="flex min-w-0 items-center gap-1.5 text-body-2-medium text-text-secondary">
            <RiKey2Line className="size-4 shrink-0 text-foreground-icon-secondary" aria-hidden />
            Current credential
          </p>
          <code dir="ltr" className="truncate rounded-md bg-background-secondary-default px-1.5 py-0.5 font-mono text-caption-1-medium text-text-primary">
            {maskHandle(integration.maskedCredential)}
          </code>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {integration.envKeys.map((key) =>
            key === "GMAIL_MCP_CONNECTED" ? (
              <div key={key} className="flex flex-col justify-end gap-1.5">
                <span className="font-mono text-caption-1-medium text-text-secondary">{key}</span>
                <div className="flex h-9 items-center">
                  <Switch
                    size="sm"
                    isSelected={values[key] === "true"}
                    onChange={(selected) => setValues((current) => ({ ...current, [key]: selected ? "true" : "false" }))}
                  >
                    Gmail sign-in completed
                  </Switch>
                </div>
              </div>
            ) : (
              <Input
                key={key}
                size="small"
                label={<span className="font-mono text-caption-1-medium text-text-secondary">{key}</span>}
                type={SECRET_KEYS.has(key) ? "password" : "text"}
                autoComplete="off"
                inputDir="ltr"
                placeholder={KEY_HINTS[key] ?? "Value"}
                value={values[key] ?? ""}
                onChange={(value) => setValues((current) => ({ ...current, [key]: value }))}
              />
            ),
          )}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="min-w-0 text-body-2-regular text-text-tertiary">
            {test ? (
              <span className="flex items-start gap-1.5 text-text-secondary">
                <StatusDot color={test.ok ? "green" : "yellow"} className="mt-0.5" />
                {test.message}
              </span>
            ) : (
              "Saved to a local .env file that git ignores."
            )}
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <Button variant="secondary" size="small" leadingIcon={testing ? undefined : RiPulseLine} disabled={testing} onClick={() => void runTest()}>
              {testing ? "Testing" : "Test connection"}
            </Button>
            <Button size="small" leadingIcon={saving ? undefined : filled.length ? RiSave3Line : RiCheckLine} disabled={filled.length === 0 || saving} onClick={() => void save()}>
              {saving ? "Saving" : "Save"}
            </Button>
          </div>
        </div>
      </Tile>

      <Tile className="mt-auto py-0">
        <Accordion variant="divided" className="w-full">
        <AccordionItem id="steps" title={`Setup steps (${integration.setupSteps.length})`} description="Start to finish in under a minute.">
          <ol className="flex flex-col gap-2.5">
            {integration.setupSteps.map((step, index) => (
              <li key={step} className="flex items-start gap-2.5">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-background-tertiary-default text-caption-1-semibold text-text-secondary tabular-nums">
                  {index + 1}
                </span>
                <span className="text-body-2-regular text-text-primary">{step}</span>
              </li>
            ))}
          </ol>
        </AccordionItem>
        </Accordion>
      </Tile>
    </Panel>
  );
}
