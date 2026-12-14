"use client";

import { Highlight } from "prism-react-renderer";

import { CODE_THEME } from "@/components/os/ui/diff-view";
import { cx } from "@/utils/cx";

/** A read-only, syntax-highlighted snippet with line numbers, on the diff viewer's surface. */
export function CodeBlock({ code, language, className }: { code: string; language: string; className?: string }) {
  return (
    <Highlight theme={CODE_THEME} code={code.replace(/\n$/, "")} language={language}>
      {({ tokens, getTokenProps }) => (
        <pre
          dir="ltr"
          className={cx(
            "w-full overflow-x-auto rounded-2lg border border-border-table bg-background-full py-2.5 font-mono text-caption-1-regular [scrollbar-width:thin]",
            className,
          )}
        >
          {tokens.map((line, lineIndex) => (
            <div key={lineIndex} className="flex">
              <span className="w-10 shrink-0 select-none pe-3 text-end text-text-tertiary tabular-nums">{lineIndex + 1}</span>
              <span className="pe-4 whitespace-pre">
                {line.map((token, tokenIndex) => {
                  const { key: _key, ...tokenProps } = getTokenProps({ token }) as ReturnType<typeof getTokenProps> & { key?: unknown };
                  void _key;
                  return <span key={tokenIndex} {...tokenProps} />;
                })}
              </span>
            </div>
          ))}
        </pre>
      )}
    </Highlight>
  );
}
