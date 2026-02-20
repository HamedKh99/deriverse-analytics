"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AnalyticsSummary } from "@/lib/types";
import { formatPercent, formatPnl, pnlColorClass } from "@/lib/formatters";
import { cn } from "@/lib/utils";

interface LongShortAnalysisProps {
  summary: AnalyticsSummary;
}

export function LongShortAnalysis({ summary }: LongShortAnalysisProps) {
  const total = summary.longCount + summary.shortCount;
  const longPct = total > 0 ? (summary.longCount / total) * 100 : 50;
  const shortPct = 100 - longPct;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">
          Long / Short Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="mb-1.5 flex justify-between text-xs font-medium">
            <span className="text-emerald-500">
              Long {longPct.toFixed(1)}%
            </span>
            <span className="text-red-500">Short {shortPct.toFixed(1)}%</span>
          </div>
          <div className="flex h-3 overflow-hidden rounded-full">
            <div
              className="bg-emerald-500 transition-all"
              style={{ width: `${longPct}%` }}
            />
            <div
              className="bg-red-500 transition-all"
              style={{ width: `${shortPct}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <p className="text-muted-foreground text-xs">Long Trades</p>
            <p className="text-lg font-bold">{summary.longCount}</p>
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">PnL</span>
                <span className={cn("font-medium", pnlColorClass(summary.longPnl))}>
                  {formatPnl(summary.longPnl)}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Win Rate</span>
                <span className="font-medium">
                  {formatPercent(summary.longWinRate)}
                </span>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-muted-foreground text-xs">Short Trades</p>
            <p className="text-lg font-bold">{summary.shortCount}</p>
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">PnL</span>
                <span className={cn("font-medium", pnlColorClass(summary.shortPnl))}>
                  {formatPnl(summary.shortPnl)}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Win Rate</span>
                <span className="font-medium">
                  {formatPercent(summary.shortWinRate)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
