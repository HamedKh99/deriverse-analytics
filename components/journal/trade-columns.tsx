"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, MessageSquare } from "lucide-react";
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

export function getTradeColumns(
  onRowClick: (trade: Trade) => void,
  notes: Record<string, string>
): ColumnDef<Trade>[] {
  return [
    {
      accessorKey: "timestamp",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3 h-8"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Date
          <ArrowUpDown className="ml-1.5 h-3.5 w-3.5" />
        </Button>
      ),
      cell: ({ row }) => (
        <span className="text-xs whitespace-nowrap">
          {formatDateTime(row.original.timestamp)}
        </span>
      ),
    },
    {
      accessorKey: "symbol",
      header: "Symbol",
      cell: ({ row }) => (
        <span className="text-xs font-medium">{row.original.symbol}</span>
      ),
      filterFn: "equals",
    },
    {
      accessorKey: "side",
      header: "Side",
      cell: ({ row }) => (
        <Badge
          variant={row.original.side === "long" ? "default" : "destructive"}
          className="text-[10px] uppercase"
        >
          {row.original.side}
        </Badge>
      ),
      filterFn: "equals",
    },
    {
      accessorKey: "orderType",
      header: "Order",
      cell: ({ row }) => (
        <span className="text-muted-foreground text-xs capitalize">
          {row.original.orderType}
        </span>
      ),
    },
    {
      accessorKey: "sizeUsd",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3 h-8"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Size
          <ArrowUpDown className="ml-1.5 h-3.5 w-3.5" />
        </Button>
      ),
      cell: ({ row }) => (
        <span className="text-xs">{formatUsd(row.original.sizeUsd)}</span>
      ),
    },
    {
      accessorKey: "leverage",
      header: "Lev.",
      cell: ({ row }) => (
        <span className="text-xs">{row.original.leverage}x</span>
      ),
    },
    {
      accessorKey: "entryPrice",
      header: "Entry",
      cell: ({ row }) => (
        <span className="text-xs font-mono">
          ${row.original.entryPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      ),
    },
    {
      accessorKey: "exitPrice",
      header: "Exit",
      cell: ({ row }) => (
        <span className="text-xs font-mono">
          ${row.original.exitPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      ),
    },
    {
      accessorKey: "pnl",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3 h-8"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          PnL
          <ArrowUpDown className="ml-1.5 h-3.5 w-3.5" />
        </Button>
      ),
      cell: ({ row }) => (
        <span
          className={cn(
            "text-xs font-semibold",
            pnlColorClass(row.original.pnl)
          )}
        >
          {formatPnl(row.original.pnl)}
        </span>
      ),
    },
    {
      accessorKey: "roi",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3 h-8"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          ROI
          <ArrowUpDown className="ml-1.5 h-3.5 w-3.5" />
        </Button>
      ),
      cell: ({ row }) => (
        <span
          className={cn(
            "text-xs font-medium",
            pnlColorClass(row.original.roi)
          )}
        >
          {formatRoi(row.original.roi)}
        </span>
      ),
    },
    {
      accessorKey: "fee",
      header: "Fee",
      cell: ({ row }) => (
        <span className="text-muted-foreground text-xs">
          {formatUsd(row.original.fee)}
        </span>
      ),
    },
    {
      accessorKey: "durationSeconds",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3 h-8"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Duration
          <ArrowUpDown className="ml-1.5 h-3.5 w-3.5" />
        </Button>
      ),
      cell: ({ row }) => (
        <span className="text-muted-foreground text-xs">
          {formatDuration(row.original.durationSeconds)}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.original.status;
        return (
          <Badge
            variant={
              status === "liquidated"
                ? "destructive"
                : status === "open"
                  ? "default"
                  : "secondary"
            }
            className="text-[10px]"
          >
            {status}
          </Badge>
        );
      },
    },
    {
      id: "notes",
      header: "",
      cell: ({ row }) => {
        const hasNote = !!notes[row.original.id];
        return (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={(e) => {
              e.stopPropagation();
              onRowClick(row.original);
            }}
            title={hasNote ? "View/Edit note" : "Add note"}
          >
            <MessageSquare
              className={cn(
                "h-3.5 w-3.5",
                hasNote
                  ? "fill-primary text-primary"
                  : "text-muted-foreground"
              )}
            />
          </Button>
        );
      },
      enableSorting: false,
    },
  ];
}
