"use client";

import { useState, useCallback } from "react";
import { useFilteredTrades } from "@/lib/hooks/use-filtered-trades";
import { useWallet } from "@solana/wallet-adapter-react";
import { useDashboardStore } from "@/lib/store";
import { EmptyState } from "@/components/web3/empty-state";
import { FiltersBar } from "@/components/dashboard/filters-bar";
import { TradeTable } from "./trade-table";
import { TradeDetailSheet } from "./trade-detail-sheet";
import type { Trade } from "@/lib/types";

export function JournalView() {
  const { trades, isLoading, isError, error } = useFilteredTrades();
  const isDemoMode = useDashboardStore((s) => s.isDemoMode);
  const { connected } = useWallet();
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const handleRowClick = useCallback((trade: Trade) => {
    setSelectedTrade(trade);
    setSheetOpen(true);
  }, []);

  const handleCloseSheet = useCallback(() => {
    setSheetOpen(false);
  }, []);

  if (!isDemoMode && !connected) {
    return <EmptyState type="no-wallet" />;
  }

  if (!isDemoMode && isError) {
    return (
      <EmptyState
        type="error"
        message={error instanceof Error ? error.message : undefined}
      />
    );
  }

  if (!isDemoMode && !isLoading && trades.length === 0) {
    return <EmptyState type="no-trades" />;
  }

  return (
    <div className="space-y-6">
      <FiltersBar />

      <TradeTable
        trades={trades}
        isLoading={isLoading}
        onRowClick={handleRowClick}
      />

      <TradeDetailSheet
        trade={selectedTrade}
        open={sheetOpen}
        onClose={handleCloseSheet}
      />
    </div>
  );
}
