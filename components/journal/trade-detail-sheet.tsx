"use client";

import { useState, useEffect } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Save, Trash2 } from "lucide-react";
import type { Trade } from "@/lib/types";
import { useDashboardStore } from "@/lib/store";
import {
  formatDateTime,
  formatDuration,
  formatPnl,
  formatRoi,
  formatUsd,
  pnlColorClass,
} from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface TradeDetailSheetProps {
  trade: Trade | null;
  open: boolean;
  onClose: () => void;
}

export function TradeDetailSheet({
  trade,
  open,
  onClose,
}: TradeDetailSheetProps) {
  const notes = useDashboardStore((s) => s.notes);
  const setNote = useDashboardStore((s) => s.setNote);
  const deleteNote = useDashboardStore((s) => s.deleteNote);

  const [localNote, setLocalNote] = useState("");

  useEffect(() => {
    if (trade) {
      setLocalNote(notes[trade.id] ?? "");
    }
  }, [trade, notes]);

  if (!trade) return null;

  const handleSave = () => {
    if (localNote.trim()) {
      setNote(trade.id, localNote.trim());
      toast.success("Note saved");
    } else {
      deleteNote(trade.id);
      toast.info("Note removed");
    }
  };

  const handleDelete = () => {
    deleteNote(trade.id);
    setLocalNote("");
    toast.info("Note removed");
  };

  const hasUnsavedChanges = localNote !== (notes[trade.id] ?? "");

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <span>{trade.symbol}</span>
            <Badge
              variant={trade.side === "long" ? "default" : "destructive"}
              className="text-[10px] uppercase"
            >
              {trade.side}
            </Badge>
            <Badge
              variant={
                trade.status === "liquidated"
                  ? "destructive"
                  : trade.status === "open"
                    ? "default"
                    : "secondary"
              }
              className="text-[10px]"
            >
              {trade.status}
            </Badge>
          </SheetTitle>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          <div className="text-center">
            <p className="text-muted-foreground text-sm">Realized PnL</p>
            <p
              className={cn(
                "text-3xl font-bold tracking-tight",
                pnlColorClass(trade.pnl)
              )}
            >
              {formatPnl(trade.pnl)}
            </p>
            <p
              className={cn(
                "text-sm font-medium",
                pnlColorClass(trade.roi)
              )}
            >
              {formatRoi(trade.roi)}
            </p>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <DetailRow label="Date" value={formatDateTime(trade.timestamp)} />
            <DetailRow
              label="Order Type"
              value={trade.orderType.charAt(0).toUpperCase() + trade.orderType.slice(1)}
            />
            <DetailRow
              label="Size"
              value={formatUsd(trade.sizeUsd)}
            />
            <DetailRow label="Leverage" value={`${trade.leverage}x`} />
            <DetailRow
              label="Entry Price"
              value={`$${trade.entryPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`}
            />
            <DetailRow
              label="Exit Price"
              value={`$${trade.exitPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`}
            />
            <DetailRow label="Fee" value={formatUsd(trade.fee)} />
            <DetailRow
              label="Duration"
              value={formatDuration(trade.durationSeconds)}
            />
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Trade Notes</h3>
              {notes[trade.id] && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 gap-1 text-xs text-red-500 hover:text-red-600"
                  onClick={handleDelete}
                >
                  <Trash2 className="h-3 w-3" />
                  Delete
                </Button>
              )}
            </div>

            <textarea
              value={localNote}
              onChange={(e) => setLocalNote(e.target.value)}
              placeholder="Why did you take this trade? What was the setup? What would you do differently?"
              className="bg-muted/50 min-h-[120px] w-full rounded-md border p-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />

            <Button
              onClick={handleSave}
              disabled={!hasUnsavedChanges}
              className="w-full gap-2"
              size="sm"
            >
              <Save className="h-3.5 w-3.5" />
              {hasUnsavedChanges ? "Save Note" : "Saved"}
            </Button>
          </div>

          <div className="text-center">
            <p className="text-muted-foreground break-all font-mono text-[10px]">
              ID: {trade.id}
            </p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}
