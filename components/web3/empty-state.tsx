"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, Wallet, ArrowRight } from "lucide-react";
import { useDashboardStore } from "@/lib/store";

interface EmptyStateProps {
  type: "no-wallet" | "no-trades" | "error";
  message?: string;
}

export function EmptyState({ type, message }: EmptyStateProps) {
  const setDemoMode = useDashboardStore((s) => s.setDemoMode);

  if (type === "no-wallet") {
    return (
      <Card className="mx-auto max-w-md">
        <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
          <div className="bg-muted flex h-14 w-14 items-center justify-center rounded-full">
            <Wallet className="text-muted-foreground h-7 w-7" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">No Wallet Connected</h3>
            <p className="text-muted-foreground mt-1 text-sm">
              Connect your Solana wallet to view your live trading data from
              Deriverse.
            </p>
          </div>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => setDemoMode(true)}
          >
            <BarChart3 className="h-4 w-4" />
            Try Demo Mode Instead
            <ArrowRight className="h-4 w-4" />
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (type === "no-trades") {
    return (
      <Card className="mx-auto max-w-md">
        <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
          <div className="bg-muted flex h-14 w-14 items-center justify-center rounded-full">
            <BarChart3 className="text-muted-foreground h-7 w-7" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">No Trades Found</h3>
            <p className="text-muted-foreground mt-1 text-sm">
              We couldn&apos;t find any Deriverse trading history for this
              wallet on Devnet. Start trading on Deriverse to see your
              analytics here.
            </p>
          </div>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => setDemoMode(true)}
          >
            <BarChart3 className="h-4 w-4" />
            Try Demo Mode to Explore the Dashboard
            <ArrowRight className="h-4 w-4" />
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mx-auto max-w-md">
      <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10">
          <BarChart3 className="h-7 w-7 text-red-500" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">Something Went Wrong</h3>
          <p className="text-muted-foreground mt-1 text-sm">
            {message ||
              "Failed to fetch your trading data. Please try again later."}
          </p>
        </div>
        <Button
          variant="outline"
          className="gap-2"
          onClick={() => setDemoMode(true)}
        >
          <BarChart3 className="h-4 w-4" />
          Switch to Demo Mode
          <ArrowRight className="h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );
}
