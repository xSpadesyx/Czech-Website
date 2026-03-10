import { AppShell } from "@/components/app-shell";
import { WatchPlayer } from "@/components/watch-player";

export default function Page() {
  return (
    <AppShell title="Watch / Listen">
      <div className="space-y-4">
        <p className="text-zinc-300">
          MVP vertical slice: interactive subtitles, token-level details, and save-to-review action.
        </p>
        <WatchPlayer />
      </div>
    </AppShell>
  );
}
