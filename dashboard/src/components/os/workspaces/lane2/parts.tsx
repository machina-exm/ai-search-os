import type { ReactNode } from "react";
import { RiCheckboxCircleFill, RiCloseCircleLine } from "@remixicon/react";

import { Chip } from "@/components/base/badges/chip";
import type { ChipColor } from "@/components/base/badges/chip";
import { cx } from "@/utils/cx";

/**
 * The heading every Lane 2 module opens with: its name, when it runs, and one
 * plain-English sentence on what it does for the client.
 */
export function ModuleIntro({
  title,
  cadence,
  cadenceColor = "blue",
  children,
  aside,
}: {
  title: string;
  /** When this work happens: "Day 1", "Weekly", "Monthly". */
  cadence: string;
  cadenceColor?: ChipColor;
  /** The one-sentence plain-English subtitle. Leave it out when an Explainer follows the heading. */
  children?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="flex w-full flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex items-center gap-2">
          <h2 className="text-title-3-medium text-text-primary">{title}</h2>
          <Chip variant="caption" color={cadenceColor}>
            {cadence}
          </Chip>
        </div>
        {children && <p className="max-w-3xl text-body-regular text-text-secondary">{children}</p>}
      </div>
      {aside && <div className="flex shrink-0 items-center gap-2">{aside}</div>}
    </div>
  );
}

/** A filled green check for "yes", a muted outline for "not yet". */
export function YesNo({ value, label }: { value: boolean; label: string }) {
  return value ? (
    <RiCheckboxCircleFill className="size-5 text-notification-success-foreground" aria-label={`${label}: yes`} />
  ) : (
    <RiCloseCircleLine className="size-5 text-foreground-icon-tertiary" aria-label={`${label}: not yet`} />
  );
}

/** A short definition of a term used in a table, shown as a row of small cards under it. */
export function Glossary({ items, className }: { items: { term: string; meaning: string }[]; className?: string }) {
  return (
    <dl className={cx("grid w-full grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4", className)}>
      {items.map((item) => (
        <div key={item.term} className="flex min-w-0 flex-col gap-0.5 rounded-2lg bg-background-secondary-default p-3">
          <dt className="text-body-2-medium text-text-primary">{item.term}</dt>
          <dd className="text-body-2-regular text-text-secondary">{item.meaning}</dd>
        </div>
      ))}
    </dl>
  );
}
