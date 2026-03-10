import { AppShell } from "@/components/app-shell";
import { ReadPlayer } from "@/components/read-player";
import { ReadQuiz } from "@/components/read-quiz";

export default function Page() {
  return (
    <AppShell title="Read">
      <div className="space-y-4">
        <p className="text-zinc-300">
          MVP reading slice: clickable words, parallel translation toggle, and shared save-to-review.
        </p>
        <ReadPlayer />
        <ReadQuiz />
      </div>
    </AppShell>
  );
}
