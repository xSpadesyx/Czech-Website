import { AppShell } from "@/components/app-shell";
import { DashboardOverview } from "@/components/dashboard-overview";

export default function Page() {
  return (
    <AppShell title="Dashboard">
      <div className="space-y-4">
        <p className="text-zinc-300">
          Live rule-based recommendations from current mastery + activity log.
        </p>
        <DashboardOverview />
      </div>
    </AppShell>
  );
}
