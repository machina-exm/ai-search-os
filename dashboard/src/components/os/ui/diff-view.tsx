"use client";

import { useMemo } from "react";
import { Highlight } from "prism-react-renderer";
import type { PrismTheme } from "prism-react-renderer";

import { cx } from "@/utils/cx";

/**
 * Unified git diff, the way a code host shows it: old and new line numbers,
 * a +/- gutter, green added lines and red removed ones, with the code itself
 * syntax highlighted. Every colour is a theme token, so it follows dark mode.
 */

/** Syntax colours on chart tokens, shared with CodeBlock. */
export const CODE_THEME: PrismTheme = {
  plain: { color: "var(--color-text-primary)", backgroundColor: "transparent" },
  styles: [
    { types: ["comment", "prolog", "doctype", "cdata"], style: { color: "var(--color-text-tertiary)", fontStyle: "italic" } },
    { types: ["keyword", "atrule", "selector", "important"], style: { color: "var(--color-chart-5-active)" } },
    { types: ["string", "char", "attr-value", "template-string", "inserted"], style: { color: "var(--color-chart-7-active)" } },
    { types: ["number", "boolean", "constant", "symbol"], style: { color: "var(--color-chart-3-active)" } },
    { types: ["function", "class-name", "tag", "builtin"], style: { color: "var(--color-chart-6-active)" } },
    { types: ["attr-name", "property", "variable"], style: { color: "var(--color-chart-4-active)" } },
    { types: ["punctuation", "operator"], style: { color: "var(--color-text-secondary)" } },
  ],
};

type LineKind = "file" | "hunk" | "add" | "remove" | "context";

interface DiffLine {
  kind: LineKind;
  text: string;
  oldNumber: number | null;
  newNumber: number | null;
  language: string;
}

const LANGUAGES: Record<string, string> = {
  ts: "tsx",
  tsx: "tsx",
  js: "jsx",
  jsx: "jsx",
  mjs: "jsx",
  json: "json",
  md: "markdown",
  mdx: "markdown",
  css: "css",
  yml: "yaml",
  yaml: "yaml",
  html: "markup",
  xml: "markup",
  txt: "markup",
};

function languageOf(path: string) {
  const extension = path.split(".").pop()?.toLowerCase() ?? "";
  return LANGUAGES[extension] ?? "tsx";
}

function parseDiff(diff: string): DiffLine[] {
  const lines: DiffLine[] = [];
  let oldNumber = 0;
  let newNumber = 0;
  let language = "tsx";

  for (const raw of diff.replace(/\n$/, "").split("\n")) {
    if (raw.startsWith("+++") || raw.startsWith("---")) {
      const path = raw.slice(4).replace(/^[ab]\//, "");
      if (raw.startsWith("+++") && path !== "/dev/null") language = languageOf(path);
      lines.push({ kind: "file", text: raw, oldNumber: null, newNumber: null, language });
      continue;
    }
    if (raw.startsWith("@@")) {
      const match = raw.match(/@@ -(\d+)(?:,\d+)? \+(\d+)/);
      if (match) {
        oldNumber = Number(match[1]);
        newNumber = Number(match[2]);
      }
      lines.push({ kind: "hunk", text: raw, oldNumber: null, newNumber: null, language });
      continue;
    }
    if (raw.startsWith("+")) {
      lines.push({ kind: "add", text: raw.slice(1), oldNumber: null, newNumber: newNumber++, language });
      continue;
    }
    if (raw.startsWith("-")) {
      lines.push({ kind: "remove", text: raw.slice(1), oldNumber: oldNumber++, newNumber: null, language });
      continue;
    }
    lines.push({ kind: "context", text: raw.replace(/^ /, ""), oldNumber: oldNumber++, newNumber: newNumber++, language });
  }
  return lines;
}

const ROW: Record<LineKind, string> = {
  file: "bg-background-secondary-default text-text-secondary",
  hunk: "bg-status-blue-background/40 text-status-blue-text",
  add: "bg-status-lime-background/45",
  remove: "bg-status-rose-background/45",
  context: "",
};

const GUTTER: Record<LineKind, string> = {
  file: "",
  hunk: "",
  add: "text-status-lime-text",
  remove: "text-status-rose-text",
  context: "text-text-tertiary",
};

export function DiffView({ diff, className }: { diff: string; className?: string }) {
  const lines = useMemo(() => parseDiff(diff), [diff]);

  return (
    <div
      dir="ltr"
      className={cx(
        "w-full overflow-x-auto rounded-2lg border border-border-table bg-background-full py-1.5 font-mono text-caption-1-regular [scrollbar-width:thin]",
        className,
      )}
    >
      <table className="w-full min-w-max border-collapse">
        <tbody>
          {lines.map((line, index) => {
            if (line.kind === "file" || line.kind === "hunk") {
              return (
                <tr key={index} className={ROW[line.kind]}>
                  <td colSpan={4} className="px-3 py-1 whitespace-pre">
                    {line.text}
                  </td>
                </tr>
              );
            }
            return (
              <tr key={index} className={ROW[line.kind]}>
                <td className="w-9 select-none ps-3 pe-1.5 text-end align-top text-text-tertiary tabular-nums">{line.oldNumber ?? ""}</td>
                <td className="w-9 select-none px-1.5 text-end align-top text-text-tertiary tabular-nums">{line.newNumber ?? ""}</td>
                <td className={cx("w-5 select-none text-center align-top", GUTTER[line.kind])}>
                  {line.kind === "add" ? "+" : line.kind === "remove" ? "-" : ""}
                </td>
                <td className="pe-4 whitespace-pre">
                  <Highlight theme={CODE_THEME} code={line.text || " "} language={line.language}>
                    {({ tokens, getTokenProps }) => (
                      <>
                        {tokens[0]?.map((token, tokenIndex) => {
                          const { key: _key, ...tokenProps } = getTokenProps({ token }) as ReturnType<typeof getTokenProps> & { key?: unknown };
                          void _key;
                          return <span key={tokenIndex} {...tokenProps} />;
                        })}
                      </>
                    )}
                  </Highlight>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
