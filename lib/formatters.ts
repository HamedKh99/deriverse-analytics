import {
  COMPACT_CURRENCY_FORMATTER,
  CURRENCY_FORMATTER,
  PERCENT_FORMATTER,
} from "./constants";

/** Format USD value: $1,234.56 */
export function formatUsd(value: number): string {
  return CURRENCY_FORMATTER.format(value);
}

/** Format compact USD: $1.2K, $45.3K, $1.2M */
export function formatUsdCompact(value: number): string {
  return COMPACT_CURRENCY_FORMATTER.format(value);
}

/** Format percentage: value is already in %, e.g., 53.2 → "53.2%" */
export function formatPercent(value: number): string {
  return PERCENT_FORMATTER.format(value / 100);
}

/** Format ROI with sign: "+5.2%" or "-3.1%" */
export function formatRoi(roi: number): string {
  const sign = roi >= 0 ? "+" : "";
  return `${sign}${roi.toFixed(1)}%`;
}

/** Format PnL with sign and color class: "+$1,234.56" */
export function formatPnl(pnl: number): string {
  const sign = pnl >= 0 ? "+" : "";
  return `${sign}${formatUsd(pnl)}`;
}

/** Format duration from seconds to human-readable */
export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)}s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
  if (seconds < 86400) {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.round((seconds % 3600) / 60);
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }
  const days = Math.floor(seconds / 86400);
  const hours = Math.round((seconds % 86400) / 3600);
  return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
}

/** Format timestamp to locale date string */
export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** Format timestamp to locale date+time string */
export function formatDateTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/** Get Tailwind color class for PnL value */
export function pnlColorClass(pnl: number): string {
  if (pnl > 0) return "text-emerald-500";
  if (pnl < 0) return "text-red-500";
  return "text-muted-foreground";
}

/** Truncate a Solana address: "7nYB...kF4q" */
export function truncateAddress(address: string, chars = 4): string {
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}
