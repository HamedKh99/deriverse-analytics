import type { Metadata } from "next";
import { JournalView } from "@/components/journal/journal-view";
import { AppHeader } from "@/components/layout/app-header";
import { DemoBanner } from "@/components/layout/demo-banner";

export const metadata: Metadata = {
  title: "Trade Journal",
};

export default function JournalPage() {
  return (
    <div className="bg-background min-h-screen">
      <AppHeader />
      <DemoBanner />
      <main className="mx-auto max-w-screen-2xl px-4 py-6 md:px-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Trade Journal
          </h1>
          <p className="text-muted-foreground text-sm">
            Detailed trade history with annotation capabilities — click any
            trade to add notes
          </p>
        </div>
        <JournalView />
      </main>
    </div>
  );
}
