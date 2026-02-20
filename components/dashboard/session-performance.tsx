"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SessionPerformance as SessionPerformanceType } from "@/lib/types";
import {
  formatPercent,
  formatPnl,
  formatUsdCompact,
  pnlColorClass,
} from "@/lib/formatters";
import { cn } from "@/lib/utils";

interface SessionPerformanceProps {
  data: SessionPerformanceType[];
}

const SESSION_COLORS: Record<string, string> = {
  asian: "bg-blue-500",
  european: "bg-amber-500",
  us: "bg-violet-500",
};

const SESSION_EMOJIS: Record<string, string> = {
  asian: "🌏",
  european: "🌍",
  us: "🌎",
};

export function SessionPerformance({ data }: SessionPerformanceProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">
          Trading Session Performance
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {data.map((session) => (
            <div key={session.session} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      "h-2 w-2 rounded-full",
                      SESSION_COLORS[session.session]
                    )}
                  />
                  <span className="text-sm font-medium">
                    {SESSION_EMOJIS[session.session]} {session.label}
                  </span>
                </div>
                <span
                  className={cn(
                    "text-sm font-semibold",
                    pnlColorClass(session.pnl)
                  )}
                >
                  {formatPnl(session.pnl)}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-muted-foreground">Trades</span>
                  <p className="font-medium">{session.trades}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Win Rate</span>
                  <p className="font-medium">
                    {formatPercent(session.winRate)}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Volume</span>
                  <p className="font-medium">
                    {formatUsdCompact(session.volume)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
