import { AppShell } from "@/components/app-shell";
import { ReviewBoard } from "@/components/review-board";

export default function Page() {
  return (
    <AppShell title="Review Center">
      <div className="space-y-4">
        <p className="text-zinc-300">
          Unified saved-word queue from Watch and Read (localStorage-backed for MVP).
        </p>
        <ReviewBoard />
      </div>
    </AppShell>
  );
}
