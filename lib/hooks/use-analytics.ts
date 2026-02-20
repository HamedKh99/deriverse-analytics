"use client";

import { useMemo } from "react";
import {
  buildCumulativeFees,
  buildDailyPnl,
  buildEquityCurve,
  buildFeeBreakdown,
  buildHourlyPerformance,
  buildOrderTypePerformance,
  buildSessionPerformance,
  computeAnalytics,
} from "../analytics";
import { useFilteredTrades } from "./use-filtered-trades";

export function useAnalytics() {
  const { trades, isLoading, error, isError } = useFilteredTrades();

  const summary = useMemo(() => computeAnalytics(trades), [trades]);
  const equityCurve = useMemo(() => buildEquityCurve(trades), [trades]);
  const dailyPnl = useMemo(() => buildDailyPnl(trades), [trades]);
  const hourlyPerformance = useMemo(
    () => buildHourlyPerformance(trades),
    [trades]
  );
  const sessionPerformance = useMemo(
    () => buildSessionPerformance(trades),
    [trades]
  );
  const feeBreakdown = useMemo(() => buildFeeBreakdown(trades), [trades]);
  const cumulativeFees = useMemo(() => buildCumulativeFees(trades), [trades]);
  const orderTypePerformance = useMemo(
    () => buildOrderTypePerformance(trades),
    [trades]
  );

  return {
    trades,
    summary,
    equityCurve,
    dailyPnl,
    hourlyPerformance,
    sessionPerformance,
    feeBreakdown,
    cumulativeFees,
    orderTypePerformance,
    isLoading,
    error,
    isError,
  };
}
