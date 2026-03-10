import { AppShell } from "@/components/app-shell";
import { LessonsBoard } from "@/components/lessons-board";

export default function Page() {
  return (
    <AppShell title="Lessons">
      <div className="space-y-4">
        <p className="text-zinc-300">Modular lesson blocks with completion scoring are active.</p>
        <LessonsBoard />
      </div>
    </AppShell>
  );
}
