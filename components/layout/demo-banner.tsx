"use client";

import { AlertCircle } from "lucide-react";
import { useDashboardStore } from "@/lib/store";

export function DemoBanner() {
  const isDemoMode = useDashboardStore((s) => s.isDemoMode);

  if (!isDemoMode) return null;

  return (
    <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-1.5 text-center text-xs font-medium text-amber-600 dark:text-amber-400">
      <AlertCircle className="mr-1.5 inline h-3.5 w-3.5" />
      Viewing Demo Data — Connect your wallet and switch to Live Mode to see
      real trades
    </div>
  );
}
