"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageSquare } from "lucide-react";
import type { Trade } from "@/lib/types";
import {
  formatDateTime,
  formatDuration,
  formatPnl,
  formatRoi,
  formatUsd,
  pnlColorClass,
} from "@/lib/formatters";
import { cn } from "@/lib/utils";

interface TradeCardMobileProps {
  trade: Trade;
  hasNote: boolean;
  onClick: () => void;
}

export function TradeCardMobile({
  trade,
  hasNote,
  onClick,
}: TradeCardMobileProps) {
  return (
    <Card
      className="cursor-pointer transition-colors hover:bg-muted/50"
      onClick={onClick}
    >
      <CardContent className="p-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">{trade.symbol}</span>
            <Badge
              variant={trade.side === "long" ? "default" : "destructive"}
              className="text-[10px] uppercase"
            >
              {trade.side}
            </Badge>
            {trade.status === "liquidated" && (
              <Badge variant="destructive" className="text-[10px]">
                LIQ
              </Badge>
            )}
            {hasNote && (
              <MessageSquare className="text-primary h-3.5 w-3.5 fill-current" />
            )}
          </div>
          <div className="text-right">
            <p
              className={cn(
                "text-sm font-bold",
                pnlColorClass(trade.pnl)
              )}
            >
              {formatPnl(trade.pnl)}
            </p>
            <p
              className={cn(
                "text-[10px] font-medium",
                pnlColorClass(trade.roi)
              )}
            >
              {formatRoi(trade.roi)}
            </p>
          </div>
        </div>

        <div className="text-muted-foreground mt-2 flex items-center justify-between text-[11px]">
          <span>{formatDateTime(trade.timestamp)}</span>
          <div className="flex items-center gap-3">
            <span>{formatUsd(trade.sizeUsd)}</span>
            <span>{trade.leverage}x</span>
            <span>{formatDuration(trade.durationSeconds)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
