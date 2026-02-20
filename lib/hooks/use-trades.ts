"use client";

import { useQuery } from "@tanstack/react-query";
import { useWallet } from "@solana/wallet-adapter-react";
import { useDashboardStore } from "../store";
import { generateMockTrades } from "../mock/generator";
import type { Trade } from "../types";

async function fetchLiveTrades(wallet: string): Promise<Trade[]> {
  const res = await fetch("/api/deriverse/trades", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ wallet }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? `Failed to fetch trades: ${res.statusText}`);
  }

  return res.json();
}

export function useTrades() {
  const isDemoMode = useDashboardStore((s) => s.isDemoMode);
  const { publicKey } = useWallet();
  const walletAddress = publicKey?.toBase58() ?? null;

  return useQuery<Trade[]>({
    queryKey: [
      "trades",
      { mode: isDemoMode ? "demo" : "live", wallet: walletAddress },
    ],
    queryFn: () => {
      if (isDemoMode) {
        return generateMockTrades();
      }
      if (!walletAddress) {
        return [];
      }
      return fetchLiveTrades(walletAddress);
    },
    staleTime: isDemoMode ? Infinity : 5 * 60 * 1000,
    gcTime: isDemoMode ? Infinity : 30 * 60 * 1000,
    enabled: isDemoMode || !!walletAddress,
  });
}
