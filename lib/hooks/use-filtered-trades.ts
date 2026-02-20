"use client";

import { useMemo } from "react";
import { useDashboardStore } from "../store";
import { useTrades } from "./use-trades";
import type { Trade } from "../types";

function getDateRangeStart(range: string): number {
  const now = Date.now();
  switch (range) {
    case "last7":
      return now - 7 * 24 * 60 * 60 * 1000;
    case "last30":
      return now - 30 * 24 * 60 * 60 * 1000;
    default:
      return 0;
  }
}

export function useFilteredTrades() {
  const { data: trades, isLoading, error, isError } = useTrades();
  const dateRange = useDashboardStore((s) => s.dateRange);
  const symbolFilter = useDashboardStore((s) => s.symbolFilter);
  const sideFilter = useDashboardStore((s) => s.sideFilter);

  const filtered = useMemo(() => {
    if (!trades) return [];

    const rangeStart = getDateRangeStart(dateRange);

    return trades.filter((trade: Trade) => {
      if (trade.timestamp < rangeStart) return false;
      if (symbolFilter && trade.symbol !== symbolFilter) return false;
      if (sideFilter && trade.side !== sideFilter) return false;
      return true;
    });
  }, [trades, dateRange, symbolFilter, sideFilter]);

  return { trades: filtered, isLoading, error, isError };
}
