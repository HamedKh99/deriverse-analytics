import type { DateRange } from "./types";

export const SYMBOLS = ["SOL-PERP", "BTC-PERP", "ETH-PERP"] as const;
export type Symbol = (typeof SYMBOLS)[number];

export const SYMBOL_CONFIG: Record<
  Symbol,
  { label: string; priceRange: [number, number]; color: string }
> = {
  "SOL-PERP": {
    label: "SOL-PERP",
    priceRange: [140, 180],
    color: "#9945FF",
  },
  "BTC-PERP": {
    label: "BTC-PERP",
    priceRange: [60000, 70000],
    color: "#F7931A",
  },
  "ETH-PERP": {
    label: "ETH-PERP",
    priceRange: [3000, 4000],
    color: "#627EEA",
  },
};

export const LEVERAGE_TIERS = [
  { value: 2, weight: 0.3 },
  { value: 5, weight: 0.35 },
  { value: 10, weight: 0.25 },
  { value: 20, weight: 0.1 },
] as const;

export const DATE_RANGE_OPTIONS: { value: DateRange; label: string }[] = [
  { value: "last7", label: "Last 7 Days" },
  { value: "last30", label: "Last 30 Days" },
  { value: "all", label: "All Time" },
];

export const MOCK_CONFIG = {
  totalTrades: 500,
  timeSpanDays: 90,
  baseWinRate: 0.53,
  feeRate: 0.0006,
  liquidationRate: 0.03,
  symbolWeights: {
    "SOL-PERP": 0.6,
    "BTC-PERP": 0.25,
    "ETH-PERP": 0.15,
  } as Record<Symbol, number>,
} as const;

export const DERIVERSE_CONFIG = {
  programId:
    process.env.NEXT_PUBLIC_DERIVERSE_PROGRAM_ID ??
    "Drvrseg8AQLP8B96DBGmHRjFGviFNYTkHueY9g3k27Gu",
  version: Number(process.env.DERIVERSE_VERSION ?? 1),
  maxTransactionsPerFetch: 200,
} as const;

export const SOLANA_NETWORK = "devnet" as const;
export const SOLANA_RPC_ENDPOINT =
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL ??
  "https://api.devnet.solana.com";

export const CURRENCY_FORMATTER = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const COMPACT_CURRENCY_FORMATTER = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export const PERCENT_FORMATTER = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
