import { DashboardView } from "@/components/dashboard/dashboard-view";
import { AppHeader } from "@/components/layout/app-header";
import { DemoBanner } from "@/components/layout/demo-banner";

export default function Home() {
  return (
    <div className="bg-background min-h-screen">
      <AppHeader />
      <DemoBanner />
      <main className="mx-auto max-w-screen-2xl px-4 py-6 md:px-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Trading Dashboard
          </h1>
          <p className="text-muted-foreground text-sm">
            Comprehensive analytics for your Deriverse perpetual trading
            performance
          </p>
        </div>
        <DashboardView />
      </main>
    </div>
  );
}
