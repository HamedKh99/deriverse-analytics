"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  TrendingUp,
  TrendingDown,
  Target,
  DollarSign,
  Clock,
  BarChart3,
  ArrowUpDown,
  Activity,
} from "lucide-react";
import type { AnalyticsSummary } from "@/lib/types";
import {
  formatDuration,
  formatPercent,
  formatPnl,
  formatUsd,
  formatUsdCompact,
  pnlColorClass,
} from "@/lib/formatters";
import { cn } from "@/lib/utils";

interface KpiCardsProps {
  summary: AnalyticsSummary;
  isLoading: boolean;
}

export function KpiCards({ summary, isLoading }: KpiCardsProps) {
  const cards = [
    {
      label: "Total PnL",
      value: formatPnl(summary.totalPnl),
      icon: summary.totalPnl >= 0 ? TrendingUp : TrendingDown,
      colorClass: pnlColorClass(summary.totalPnl),
    },
    {
      label: "Win Rate",
      value: formatPercent(summary.winRate),
      icon: Target,
      colorClass:
        summary.winRate >= 50 ? "text-emerald-500" : "text-red-500",
    },
    {
      label: "Profit Factor",
      value:
        summary.profitFactor === Infinity
          ? "∞"
          : summary.profitFactor.toFixed(2),
      icon: Activity,
      colorClass:
        summary.profitFactor >= 1 ? "text-emerald-500" : "text-red-500",
    },
    {
      label: "Total Trades",
      value: summary.totalTrades.toLocaleString(),
      icon: BarChart3,
      colorClass: "text-blue-500",
    },
    {
      label: "Total Volume",
      value: formatUsdCompact(summary.totalVolume),
      icon: ArrowUpDown,
      colorClass: "text-purple-500",
    },
    {
      label: "Total Fees",
      value: formatUsd(summary.totalFees),
      icon: DollarSign,
      colorClass: "text-amber-500",
    },
    {
      label: "Max Drawdown",
      value: formatUsd(summary.maxDrawdown),
      icon: TrendingDown,
      colorClass: "text-red-500",
    },
    {
      label: "Avg Duration",
      value: formatDuration(summary.avgDuration),
      icon: Clock,
      colorClass: "text-cyan-500",
    },
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {Array.from({ length: 8 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <Skeleton className="mb-2 h-3 w-16" />
              <Skeleton className="h-6 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardContent className="p-4">
            <div className="text-muted-foreground mb-1 flex items-center gap-1.5 text-xs font-medium">
              <card.icon className="h-3.5 w-3.5" />
              {card.label}
            </div>
            <p className={cn("text-lg font-bold tracking-tight", card.colorClass)}>
              {card.value}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
