/** Display formatting shared by every workspace. Fixed `en-US` so server and client agree. */

export const formatNumber = (value: number) => Math.round(value).toLocaleString("en-US");

export const formatMoney = (value: number) => `$${Math.round(value).toLocaleString("en-US")}`;

/** 412800 → "412.8k", 55500 → "55.5k", 940 → "940". */
export function formatCompact(value: number) {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${trim(value / 1_000_000)}M`;
  if (abs >= 1_000) return `${trim(value / 1_000)}k`;
  return `${Math.round(value)}`;
}

export const formatMoneyCompact = (value: number) => `$${formatCompact(value)}`;

/** 14.8 → "+14.8%", -2.1 → "-2.1%", 0 → "0%". */
export function formatDelta(value: number) {
  const rounded = Math.round(value * 10) / 10;
  if (rounded === 0) return "0%";
  return `${rounded > 0 ? "+" : ""}${rounded}%`;
}

export const deltaColor = (value: number) => (value > 0 ? ("lime" as const) : value < 0 ? ("rose" as const) : ("neutral" as const));

/** "Maya Lin" → "ML", "StackPulse" → "S". */
export function initialsOf(name: string, max = 1) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return parts
    .slice(0, max)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/** 1536 → "1.5 KB". */
export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  return `${trim(bytes / 1024)} KB`;
}

/** ISO timestamp → "Dec 14, 12:45 PM". Client-only: uses the viewer's time zone. */
export function formatTimestamp(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function trim(value: number) {
  const fixed = value.toFixed(1);
  return fixed.endsWith(".0") ? fixed.slice(0, -2) : fixed;
}

/** Stable avatar tint per name, so a client keeps its colour on every screen. */
const AVATAR_COLORS = ["blue", "lime", "pink", "neutral"] as const;
export function avatarColorOf(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}
