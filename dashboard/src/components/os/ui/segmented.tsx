"use client";

import type { ReactNode } from "react";

import { SegmentedControl, SegmentedControlItem } from "@/components/base/segmented-control/segmented-control";
import type { SegmentedControlVariant } from "@/components/base/segmented-control/segmented-control";

/**
 * BoardUI's SegmentedControl with a single string value: the control is a
 * React Aria toggle group that speaks in key sets, and every use here picks
 * exactly one option.
 */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  variant,
  className,
  "aria-label": ariaLabel,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { id: T; label: ReactNode }[];
  variant?: SegmentedControlVariant;
  className?: string;
  "aria-label": string;
}) {
  return (
    <SegmentedControl
      aria-label={ariaLabel}
      variant={variant}
      className={className}
      selectedKeys={[value]}
      onSelectionChange={(keys) => {
        const next = [...keys][0];
        if (next !== undefined) onChange(String(next) as T);
      }}
    >
      {options.map((option) => (
        <SegmentedControlItem key={option.id} id={option.id}>
          {option.label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}
