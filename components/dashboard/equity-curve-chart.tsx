"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { EquityPoint } from "@/lib/types";
import { formatUsd } from "@/lib/formatters";

interface EquityCurveChartProps {
  data: EquityPoint[];
  isLoading: boolean;
}

function formatDateTick(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function EquityCurveChart({ data, isLoading }: EquityCurveChartProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Equity Curve</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[300px] w-full" />
        </CardContent>
      </Card>
    );
  }

  const lastPoint = data[data.length - 1];
  const isPositive = lastPoint ? lastPoint.cumulativePnl >= 0 : true;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">
            Equity Curve &amp; Drawdown
          </CardTitle>
          {lastPoint && (
            <span
              className={`text-sm font-semibold ${isPositive ? "text-emerald-500" : "text-red-500"}`}
            >
              {formatUsd(lastPoint.cumulativePnl)}
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart
            data={data}
            margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
          >
            <defs>
              <linearGradient id="equityGreen" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="equityRed" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="drawdownFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              className="stroke-muted/30"
            />
            <XAxis
              dataKey="timestamp"
              tickFormatter={formatDateTick}
              tick={{ fontSize: 11 }}
              className="text-muted-foreground"
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tickFormatter={(v) => `$${v.toLocaleString()}`}
              tick={{ fontSize: 11 }}
              className="text-muted-foreground"
              tickLine={false}
              axisLine={false}
              width={70}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const point = payload[0].payload as EquityPoint;
                return (
                  <div className="bg-popover rounded-lg border px-3 py-2 shadow-md">
                    <p className="text-muted-foreground text-xs">
                      {new Date(point.timestamp).toLocaleDateString()}
                    </p>
                    <p
                      className={`text-sm font-semibold ${point.cumulativePnl >= 0 ? "text-emerald-500" : "text-red-500"}`}
                    >
                      PnL: {formatUsd(point.cumulativePnl)}
                    </p>
                    {point.drawdown > 0 && (
                      <p className="text-xs text-red-400">
                        Drawdown: -{formatUsd(point.drawdown)}
                      </p>
                    )}
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="cumulativePnl"
              stroke={isPositive ? "#10b981" : "#ef4444"}
              strokeWidth={2}
              fill={isPositive ? "url(#equityGreen)" : "url(#equityRed)"}
            />
            <Area
              type="monotone"
              dataKey="drawdown"
              stroke="transparent"
              fill="url(#drawdownFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
