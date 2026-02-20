"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AnalyticsSummary } from "@/lib/types";
import { formatPnl, formatUsd } from "@/lib/formatters";

interface WinLossAnalysisProps {
  summary: AnalyticsSummary;
}

export function WinLossAnalysis({ summary }: WinLossAnalysisProps) {
  const total = summary.winCount + summary.lossCount;
  const winPct = total > 0 ? (summary.winCount / total) * 100 : 0;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">
          Win / Loss Breakdown
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="mb-1.5 flex justify-between text-xs font-medium">
            <span className="text-emerald-500">
              {summary.winCount} Wins ({winPct.toFixed(1)}%)
            </span>
            <span className="text-red-500">
              {summary.lossCount} Losses ({(100 - winPct).toFixed(1)}%)
            </span>
          </div>
          <div className="flex h-3 overflow-hidden rounded-full">
            <div
              className="bg-emerald-500 transition-all"
              style={{ width: `${winPct}%` }}
            />
            <div
              className="bg-red-500 transition-all"
              style={{ width: `${100 - winPct}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Avg Win</span>
              <span className="font-medium text-emerald-500">
                {formatUsd(summary.avgWin)}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Best Trade</span>
              <span className="font-medium text-emerald-500">
                {formatPnl(summary.bestTrade)}
              </span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Avg Loss</span>
              <span className="font-medium text-red-500">
                {formatUsd(Math.abs(summary.avgLoss))}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Worst Trade</span>
              <span className="font-medium text-red-500">
                {formatPnl(summary.worstTrade)}
              </span>
            </div>
          </div>
        </div>

        <div className="border-t pt-3">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground text-xs">
              Profit Factor
            </span>
            <span className="text-sm font-bold">
              {summary.profitFactor === Infinity
                ? "∞"
                : summary.profitFactor.toFixed(2)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground text-xs">Avg PnL/Trade</span>
            <span className={`text-sm font-bold ${summary.avgPnl >= 0 ? "text-emerald-500" : "text-red-500"}`}>
              {formatPnl(summary.avgPnl)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
