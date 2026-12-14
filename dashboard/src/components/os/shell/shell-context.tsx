"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { AlertDialog } from "@/components/base/modal/modal";
import { toast } from "@/components/base/toast/toast";
import { useOsData } from "@/components/os/os-data";

/**
 * Actions more than one screen can start: opening the ⌘K palette, running the
 * parallel autopilot sweep, and swapping the workspace between the demo
 * dataset and a blank one. Kept here so the sidebar, the palette and the
 * workspaces all drive the same state (one "sweep running" flag, one reset
 * confirmation).
 */

/** The sweep itself returns at once; hold the indicator long enough to be read. */
const SWEEP_MIN_MS = 1800;

interface ShellValue {
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  sweeping: boolean;
  runSweep: () => Promise<void>;
  restoreDemo: () => Promise<void>;
  /** Opens the confirmation before wiping the workspace to a blank one. */
  requestReset: () => void;
}

const ShellContext = createContext<ShellValue | null>(null);

export function ShellProvider({ children }: { children: ReactNode }) {
  const { run } = useOsData();
  const [searchOpen, setSearchOpen] = useState(false);
  const [sweeping, setSweeping] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  const runSweep = useCallback(async () => {
    if (sweeping) return;
    setSweeping(true);
    try {
      const [result] = await Promise.all([
        run({ action: "run_autopilot_sweep" }, "run_autopilot_sweep", { quiet: true }),
        new Promise((resolve) => setTimeout(resolve, SWEEP_MIN_MS)),
      ]);
      if (result.ok) {
        toast.success("Parallel sweep finished", {
          description: "Crawler access, AI citations and pricing facts checked across every active client.",
        });
      }
    } finally {
      setSweeping(false);
    }
  }, [run, sweeping]);

  const restoreDemo = useCallback(async () => {
    await run({ action: "demo_seed" }, "demo_seed");
  }, [run]);

  const value = useMemo<ShellValue>(
    () => ({ searchOpen, setSearchOpen, sweeping, runSweep, restoreDemo, requestReset: () => setResetOpen(true) }),
    [searchOpen, sweeping, runSweep, restoreDemo],
  );

  return (
    <ShellContext.Provider value={value}>
      {children}
      <AlertDialog
        isOpen={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset to a clean blank workspace?"
        description="This clears every client, prospect, pull request and report from the data folder so you can start with your own business. Your brain files and API keys are not touched. You can restore the full demo any time."
        confirmLabel="Reset workspace"
        pendingLabel="Resetting"
        cancelLabel="Keep my data"
        onConfirm={async () => {
          const result = await run({ action: "demo_reset" }, "demo_reset");
          if (!result.ok) throw new Error(result.message);
        }}
      />
    </ShellContext.Provider>
  );
}

export function useShell() {
  const value = useContext(ShellContext);
  if (!value) throw new Error("useShell must be used inside ShellProvider");
  return value;
}
