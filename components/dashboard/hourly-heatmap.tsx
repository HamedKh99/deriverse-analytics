"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { HourlyPerformance } from "@/lib/types";
import { formatPnl, formatPercent } from "@/lib/formatters";
import { cn } from "@/lib/utils";

interface HourlyHeatmapProps {
  data: HourlyPerformance[];
}

function getHeatColor(pnl: number, maxAbsPnl: number): string {
  if (maxAbsPnl === 0) return "bg-muted";
  const intensity = Math.min(Math.abs(pnl) / maxAbsPnl, 1);

  if (pnl > 0) {
    if (intensity > 0.7) return "bg-emerald-500/80";
    if (intensity > 0.4) return "bg-emerald-500/50";
    if (intensity > 0.1) return "bg-emerald-500/25";
    return "bg-emerald-500/10";
  } else if (pnl < 0) {
    if (intensity > 0.7) return "bg-red-500/80";
    if (intensity > 0.4) return "bg-red-500/50";
    if (intensity > 0.1) return "bg-red-500/25";
    return "bg-red-500/10";
  }
  return "bg-muted";
}

function formatHour(hour: number): string {
  if (hour === 0) return "12am";
  if (hour < 12) return `${hour}am`;
  if (hour === 12) return "12pm";
  return `${hour - 12}pm`;
}

export function HourlyHeatmap({ data }: HourlyHeatmapProps) {
  const maxAbsPnl = Math.max(...data.map((d) => Math.abs(d.pnl)), 1);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">
          Time-of-Day Performance (UTC)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <TooltipProvider>
          <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-12 md:grid-cols-24">
            {data.map((item) => (
              <Tooltip key={item.hour}>
                <TooltipTrigger asChild>
                  <div
                    className={cn(
                      "flex aspect-square cursor-default items-center justify-center rounded-md text-[10px] font-medium transition-colors",
                      getHeatColor(item.pnl, maxAbsPnl),
                      item.trades === 0 && "bg-muted/50"
                    )}
                  >
                    {formatHour(item.hour).replace("am", "").replace("pm", "")}
                  </div>
                </TooltipTrigger>
                <TooltipContent className="text-xs">
                  <p className="font-semibold">{formatHour(item.hour)}</p>
                  <p>Trades: {item.trades}</p>
                  <p className={item.pnl >= 0 ? "text-emerald-400" : "text-red-400"}>
                    PnL: {formatPnl(item.pnl)}
                  </p>
                  <p>Win Rate: {formatPercent(item.winRate)}</p>
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        </TooltipProvider>

        <div className="mt-3 flex items-center justify-center gap-4 text-[10px]">
          <div className="flex items-center gap-1">
            <div className="h-2.5 w-2.5 rounded-sm bg-red-500/70" />
            <span className="text-muted-foreground">Loss</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="bg-muted h-2.5 w-2.5 rounded-sm" />
            <span className="text-muted-foreground">Neutral</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="h-2.5 w-2.5 rounded-sm bg-emerald-500/70" />
            <span className="text-muted-foreground">Profit</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
