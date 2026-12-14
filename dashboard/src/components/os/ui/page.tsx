import type { ComponentType, ReactNode } from "react";
import { RiTranslate2 } from "@remixicon/react";

import { Chip } from "@/components/base/badges/chip";
import { cx } from "@/utils/cx";

type IconComponent = ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

/** The top of a workspace: where you are, what this screen is, and its main actions. */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  /** Small label over the title, e.g. "Lane 1". */
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cx("flex w-full flex-col gap-4 lg:flex-row lg:items-end lg:justify-between", className)}>
      <div className="flex min-w-0 flex-col gap-1">
        {eyebrow && <p className="text-body-2-medium text-accent-600">{eyebrow}</p>}
        <h1 className="text-title-1-medium text-text-primary">{title}</h1>
        {description && <p className="max-w-3xl text-body-regular text-text-secondary">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

/**
 * The plain-English explainer every workspace opens with: one or two
 * sentences on what this part of the OS does, written for someone who has
 * never heard the jargon.
 */
export function Explainer({
  icon: Icon = RiTranslate2,
  label = "In plain English",
  children,
  aside,
  className,
}: {
  icon?: IconComponent;
  label?: string;
  children: ReactNode;
  /** Optional content on the far side, e.g. a short list of facts. */
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cx(
        "flex w-full flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-4 lg:flex-row lg:items-center lg:justify-between",
        className,
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-2lg bg-button-ghost-background">
          <Icon className="size-5 text-button-ghost-foreground" aria-hidden />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <Chip variant="caption" color="blue" className="w-fit">
            {label}
          </Chip>
          <p className="max-w-4xl text-headline-regular text-text-primary">{children}</p>
        </div>
      </div>
      {aside && <div className="flex shrink-0 items-center gap-6">{aside}</div>}
    </div>
  );
}

/** A numbered step in a "how it works" strip. */
export function Step({
  index,
  title,
  children,
  className,
}: {
  index: number;
  title: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("flex min-w-0 items-start gap-2.5", className)}>
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-background-tertiary-default text-caption-1-semibold text-text-secondary tabular-nums">
        {index}
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="text-body-medium text-text-primary">{title}</p>
        <p className="text-body-2-regular text-text-secondary">{children}</p>
      </div>
    </div>
  );
}
