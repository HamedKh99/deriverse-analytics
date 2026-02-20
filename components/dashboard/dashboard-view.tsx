"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useAnalytics } from "@/lib/hooks/use-analytics";
import { useWallet } from "@solana/wallet-adapter-react";
import { useDashboardStore } from "@/lib/store";
import { EmptyState } from "@/components/web3/empty-state";
import { FiltersBar } from "./filters-bar";
import { KpiCards } from "./kpi-cards";
import { EquityCurveChart } from "./equity-curve-chart";
import { DailyPnlChart } from "./daily-pnl-chart";
import { LongShortAnalysis } from "./long-short-analysis";
import { WinLossAnalysis } from "./win-loss-analysis";
import { OrderTypeAnalysis } from "./order-type-analysis";
import { HourlyHeatmap } from "./hourly-heatmap";
import { SessionPerformance } from "./session-performance";
import { FeeBreakdownCard } from "./fee-breakdown";
import { CumulativeFeeChart } from "./cumulative-fee-chart";

export function DashboardView() {
  const {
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
    isError,
    error,
  } = useAnalytics();

  const isDemoMode = useDashboardStore((s) => s.isDemoMode);
  const { connected } = useWallet();

  if (!isDemoMode && !connected) {
    return <EmptyState type="no-wallet" />;
  }

  if (!isDemoMode && isError) {
    return (
      <EmptyState
        type="error"
        message={error instanceof Error ? error.message : undefined}
      />
    );
  }

  if (!isDemoMode && !isLoading && trades.length === 0) {
    return <EmptyState type="no-trades" />;
  }

  return (
    <div className="space-y-6">
      <FiltersBar />

      <KpiCards summary={summary} isLoading={isLoading} />

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="fees">Fees</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {isLoading ? (
            <div className="grid gap-4 lg:grid-cols-2">
              <Skeleton className="h-[360px]" />
              <Skeleton className="h-[360px]" />
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              <EquityCurveChart data={equityCurve} isLoading={isLoading} />
              <DailyPnlChart data={dailyPnl} isLoading={isLoading} />
            </div>
          )}
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          {isLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-[280px]" />
              ))}
            </div>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <LongShortAnalysis summary={summary} />
                <WinLossAnalysis summary={summary} />
                <OrderTypeAnalysis data={orderTypePerformance} />
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <HourlyHeatmap data={hourlyPerformance} />
                <SessionPerformance data={sessionPerformance} />
              </div>
            </>
          )}
        </TabsContent>

        <TabsContent value="fees" className="space-y-4">
          {isLoading ? (
            <div className="grid gap-4 lg:grid-cols-2">
              <Skeleton className="h-[360px]" />
              <Skeleton className="h-[360px]" />
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              <FeeBreakdownCard
                data={feeBreakdown}
                totalFees={summary.totalFees}
              />
              <CumulativeFeeChart data={cumulativeFees} />
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
