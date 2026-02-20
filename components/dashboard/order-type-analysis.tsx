"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { OrderTypePerformance } from "@/lib/types";
import {
  formatDuration,
  formatPercent,
  formatPnl,
  pnlColorClass,
} from "@/lib/formatters";
import { cn } from "@/lib/utils";

interface OrderTypeAnalysisProps {
  data: OrderTypePerformance[];
}

export function OrderTypeAnalysis({ data }: OrderTypeAnalysisProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">
          Order Type Performance
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {data.map((item) => (
            <div key={item.orderType} className="space-y-2">
              <div className="flex items-center gap-2">
                <div
                  className={cn(
                    "h-2 w-2 rounded-full",
                    item.orderType === "market"
                      ? "bg-blue-500"
                      : "bg-violet-500"
                  )}
                />
                <span className="text-sm font-semibold capitalize">
                  {item.orderType}
                </span>
                <span className="text-muted-foreground text-xs">
                  ({item.trades} trades)
                </span>
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">PnL</span>
                  <span className={cn("font-medium", pnlColorClass(item.pnl))}>
                    {formatPnl(item.pnl)}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Win Rate</span>
                  <span className="font-medium">
                    {formatPercent(item.winRate)}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Avg PnL</span>
                  <span className={cn("font-medium", pnlColorClass(item.avgPnl))}>
                    {formatPnl(item.avgPnl)}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Avg Duration</span>
                  <span className="font-medium">
                    {formatDuration(item.avgDuration)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
