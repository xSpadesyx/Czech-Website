import { AppShell } from "@/components/app-shell";
import { SkillTreeBoard } from "@/components/skill-tree-board";

export default function Page() {
  return (
    <AppShell title="Skill Tree">
      <div className="space-y-4">
        <p className="text-zinc-300">
          Mastery color bands are now driven by persisted scores updated from Watch/Read activity.
        </p>
        <SkillTreeBoard />
      </div>
    </AppShell>
  );
}
