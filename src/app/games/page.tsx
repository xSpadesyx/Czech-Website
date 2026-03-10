import { AppShell } from "@/components/app-shell";
import { GamesBoard } from "@/components/games-board";

export default function Page() {
  return (
    <AppShell title="Games">
      <div className="space-y-4">
        <p className="text-zinc-300">Three MVP game loops now log scored results to the skill engine.</p>
        <GamesBoard />
      </div>
    </AppShell>
  );
}
