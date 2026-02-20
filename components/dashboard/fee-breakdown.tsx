"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { FeeBreakdown as FeeBreakdownType } from "@/lib/types";
import { formatUsd } from "@/lib/formatters";
import { SYMBOL_CONFIG } from "@/lib/constants";
import type { Symbol } from "@/lib/constants";

interface FeeBreakdownProps {
  data: FeeBreakdownType[];
  totalFees: number;
}

export function FeeBreakdownCard({ data, totalFees }: FeeBreakdownProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">
            Fee Breakdown by Symbol
          </CardTitle>
          <span className="text-muted-foreground text-xs">
            Total: {formatUsd(totalFees)}
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {data.map((item) => {
            const pct = totalFees > 0 ? (item.totalFees / totalFees) * 100 : 0;
            const color =
              (SYMBOL_CONFIG as Record<string, { color: string }>)[item.symbol]
                ?.color ?? "#888";

            return (
              <div key={item.symbol} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    <span className="font-medium">{item.symbol}</span>
                  </div>
                  <span className="text-muted-foreground">
                    {formatUsd(item.totalFees)} ({pct.toFixed(1)}%)
                  </span>
                </div>
                <div className="bg-muted h-2 overflow-hidden rounded-full">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: color,
                      opacity: 0.7,
                    }}
                  />
                </div>
                <div className="text-muted-foreground flex justify-between text-[10px]">
                  <span>{item.tradeCount} trades</span>
                  <span>Avg: {formatUsd(item.avgFee)}/trade</span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
