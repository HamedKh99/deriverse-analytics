"use client";

import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useDashboardStore } from "@/lib/store";
import { useWallet } from "@solana/wallet-adapter-react";
import { toast } from "sonner";

export function ModeToggle() {
  const isDemoMode = useDashboardStore((s) => s.isDemoMode);
  const setDemoMode = useDashboardStore((s) => s.setDemoMode);
  const { connected } = useWallet();

  function handleToggle(checked: boolean) {
    const goingLive = !checked;

    if (goingLive && !connected) {
      toast.error("Connect your wallet first to use Live Mode");
      return;
    }

    setDemoMode(checked);

    if (goingLive) {
      toast.success("Switched to Live Mode — fetching on-chain data");
    } else {
      toast.info("Switched to Demo Mode");
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Badge
        variant={isDemoMode ? "secondary" : "default"}
        className="text-[10px]"
      >
        {isDemoMode ? "DEMO" : "LIVE"}
      </Badge>
      <Switch
        checked={isDemoMode}
        onCheckedChange={handleToggle}
        aria-label="Toggle demo/live mode"
      />
    </div>
  );
}
