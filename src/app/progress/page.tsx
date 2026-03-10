import { AppShell } from "@/components/app-shell";
import { ProgressBoard } from "@/components/progress-board";

export default function Page() {
  return (
    <AppShell title="Progress">
      <div className="space-y-4">
        <p className="text-zinc-300">Live progress analytics powered by activity + skill state.</p>
        <ProgressBoard />
      </div>
    </AppShell>
  );
}
