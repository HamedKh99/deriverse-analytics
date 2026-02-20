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
import type { CumulativeFeePoint } from "@/lib/types";
import { formatUsd } from "@/lib/formatters";

interface CumulativeFeeChartProps {
  data: CumulativeFeePoint[];
}

function formatDateTick(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function CumulativeFeeChart({ data }: CumulativeFeeChartProps) {
  const lastPoint = data[data.length - 1];

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">
            Cumulative Fees Over Time
          </CardTitle>
          {lastPoint && (
            <span className="text-sm font-semibold text-amber-500">
              {formatUsd(lastPoint.cumulativeFees)}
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
              <linearGradient id="feeFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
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
              width={60}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const point = payload[0].payload as CumulativeFeePoint;
                return (
                  <div className="bg-popover rounded-lg border px-3 py-2 shadow-md">
                    <p className="text-muted-foreground text-xs">
                      {new Date(point.timestamp).toLocaleDateString()}
                    </p>
                    <p className="text-sm font-semibold text-amber-500">
                      Fees: {formatUsd(point.cumulativeFees)}
                    </p>
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="cumulativeFees"
              stroke="#f59e0b"
              strokeWidth={2}
              fill="url(#feeFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
