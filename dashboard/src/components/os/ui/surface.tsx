import type { ComponentType, HTMLAttributes, ReactNode } from "react";

import { cx } from "@/utils/cx";

/**
 * The Control Center's surfaces, all on BoardUI's own recipes:
 *
 *   Panel  the gray tray the stat and chart cards sit on (rounded-2xl,
 *          background/secondary), for anything that is a "card"
 *   Tile   the white inner tile inside a Panel (rounded-2lg, shadow-card)
 *   Sheet  an outlined, page-coloured frame for tables and editors
 */

type IconComponent = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

export function Panel({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <section
      className={cx("flex min-w-0 flex-col gap-4 rounded-2xl bg-background-secondary-default p-4", className)}
      {...props}
    />
  );
}

export function Tile({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cx("min-w-0 rounded-2lg bg-background-inner-default p-3 shadow-card", className)}
      {...props}
    />
  );
}

export function Sheet({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <section
      className={cx(
        "flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border-table bg-background-full",
        className,
      )}
      {...props}
    />
  );
}

/** Card heading: a title, the plain-English line under it, and actions on the far side. */
export function PanelHeader({
  title,
  description,
  icon: Icon,
  actions,
  className,
}: {
  title: ReactNode;
  /** One plain-English sentence: what this is and why it matters. */
  description?: ReactNode;
  icon?: IconComponent;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("flex w-full flex-col gap-3 sm:flex-row sm:items-start sm:justify-between", className)}>
      <div className="flex min-w-0 items-start gap-2.5">
        {Icon && (
          <span className="mt-px flex shrink-0 items-center rounded-md bg-stat-card-icon-background p-1.5">
            <Icon className="size-5 text-foreground-icon-primary" aria-hidden />
          </span>
        )}
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="text-body-medium text-text-primary">{title}</h3>
          {description && <p className="text-body-2-regular text-text-secondary">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}

/** The heading over a group of cards inside a workspace. */
export function SectionHeading({
  title,
  description,
  actions,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("flex w-full flex-col gap-3 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="text-title-3-medium text-text-primary">{title}</h2>
        {description && <p className="max-w-3xl text-body-regular text-text-secondary">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}

/** A coloured dot and its label, the legend entry every chart card uses. */
export function LegendDot({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span className="flex items-center gap-1.5 text-body-2-medium whitespace-nowrap text-text-secondary">
      <span className={cx("size-2 shrink-0 rounded-full", className)} aria-hidden />
      {children}
    </span>
  );
}

/** Label over a value: the small readout used in headers, drawers and report cards. */
export function Fact({
  label,
  value,
  className,
}: {
  label: ReactNode;
  value: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("flex min-w-0 flex-col gap-0.5", className)}>
      <p className="truncate text-body-2-medium text-text-secondary">{label}</p>
      <div className="flex min-w-0 items-center gap-1.5 text-body-medium text-text-primary tabular-nums">{value}</div>
    </div>
  );
}

/** Centered note for a list or chart that has nothing to show yet. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon?: IconComponent;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("flex min-h-40 w-full flex-col items-center justify-center gap-3 px-6 py-10 text-center", className)}>
      {Icon && (
        <span className="flex size-10 items-center justify-center rounded-full bg-background-tertiary-default">
          <Icon className="size-5 text-foreground-icon-secondary" aria-hidden />
        </span>
      )}
      <div className="flex max-w-md flex-col gap-1">
        <p className="text-body-medium text-text-primary">{title}</p>
        {description && <p className="text-body-regular text-text-secondary">{description}</p>}
      </div>
      {action}
    </div>
  );
}
