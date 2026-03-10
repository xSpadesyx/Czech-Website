import { AppShell } from "@/components/app-shell";
import { HomeworkBoard } from "@/components/homework-board";

export default function Page() {
  return (
    <AppShell title="Homework">
      <div className="space-y-4">
        <p className="text-zinc-300">Weekly self-study bundle generated from current weak areas.</p>
        <HomeworkBoard />
      </div>
    </AppShell>
  );
}
