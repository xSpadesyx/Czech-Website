import { AppShell } from "@/components/app-shell";
import { PagePlaceholder } from "@/components/page-placeholder";

export default function Page() {
  return (
    <AppShell title="Settings">
      <PagePlaceholder
        description="Profile and learning preferences."
        bullets={[
          "Subtitle language defaults",
          "Playback speed preference",
          "Theme and privacy controls",
        ]}
      />
    </AppShell>
  );
}
