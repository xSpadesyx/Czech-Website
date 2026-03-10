"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { sampleWatchItem, SubtitleToken } from "@/lib/watch-data";
import { loadSavedItems, upsertSavedItem } from "@/lib/review-store";
import { applyActivityResult } from "@/lib/skill-store";
import { useDemoUserId } from "@/lib/demo-user";

export function WatchPlayer() {
  const item = sampleWatchItem;
  const userId = useDemoUserId();
  const saveItem = useMutation(api.review.saveItem);
  const recordActivity = useMutation(api.activities.recordActivity);

  const [selectedLineId, setSelectedLineId] = useState(item.subtitles[0]?.id ?? "");
  const [selectedToken, setSelectedToken] = useState<SubtitleToken | null>(
    item.subtitles[0]?.tokens[0] ?? null,
  );
  const [savedCount, setSavedCount] = useState(() => loadSavedItems().length);
  const [speed, setSpeed] = useState<"1x" | "0.75x" | "0.5x">("1x");
  const [isPlaying, setIsPlaying] = useState(false);
  const [playSec, setPlaySec] = useState(0);

  const selectedLine = useMemo(
    () => item.subtitles.find((line) => line.id === selectedLineId) ?? item.subtitles[0],
    [item.subtitles, selectedLineId],
  );

  useEffect(() => {
    if (!isPlaying) return;
    const mult = speed === "1x" ? 1 : speed === "0.75x" ? 0.75 : 0.5;
    const id = window.setInterval(() => {
      setPlaySec((s) => {
        const next = s + 0.5 * mult;
        const active = item.subtitles.find((l) => next >= l.startSec && next <= l.endSec);
        if (active) setSelectedLineId(active.id);
        const maxEnd = item.subtitles[item.subtitles.length - 1]?.endSec ?? 15;
        return next > maxEnd ? 0 : next;
      });
    }, 500);
    return () => window.clearInterval(id);
  }, [isPlaying, speed, item.subtitles, item.durationLabel.length]);

  const saveSelectedToken = () => {
    if (!selectedToken) return;

    const next = upsertSavedItem({
      id: `watch:${selectedToken.lemma}:${selectedToken.text}`,
      text: selectedToken.text,
      lemma: selectedToken.lemma,
      translation: selectedToken.translation,
      source: "watch",
      grammar: selectedToken.grammar,
    });
    setSavedCount(next.length);

    applyActivityResult({
      skillIds: item.skillIds,
      accuracy: 0.8,
      completedAt: new Date().toISOString(),
    });

    if (userId) {
      void saveItem({
        userId,
        source: "watch",
        text: selectedToken.text,
        lemma: selectedToken.lemma,
        translation: selectedToken.translation,
        grammar: selectedToken.grammar,
        createdAt: new Date().toISOString(),
      });

      void recordActivity({
        userId,
        source: "watch",
        skillKeys: item.skillIds,
        accuracy: 0.8,
        numItems: 1,
        durationSec: 15,
        createdAt: new Date().toISOString(),
      });
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
      <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">{/* ... */}
        <header className="space-y-1">
          <h3 className="text-lg font-semibold">{item.title}</h3>
          <p className="text-sm text-zinc-300">
            {item.cefr} • {item.topic} • {item.durationLabel}
          </p>
          <p className="text-xs text-zinc-400">Grammar focus: {item.grammarFocus.join(", ")}</p>
          <p className="text-xs text-zinc-500">Skill IDs: {item.skillIds.join(", ")}</p>
        </header>

        <div className="aspect-video rounded-lg border border-zinc-700 bg-zinc-950 p-4 text-sm text-zinc-400">
          Video player placeholder (timed subtitle sync is active)
          <div className="mt-2 flex items-center gap-2 text-xs">
            <button onClick={() => setIsPlaying((p) => !p)} className="rounded bg-zinc-800 px-2 py-1">{isPlaying ? "Pause" : "Play"}</button>
            <button onClick={() => { setPlaySec(selectedLine?.startSec ?? 0); }} className="rounded bg-zinc-800 px-2 py-1">Loop selected line</button>
            <span>t={playSec.toFixed(1)}s</span>
          </div>
          <div className="mt-3 flex gap-2">
            {(["1x", "0.75x", "0.5x"] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setSpeed(opt)}
                className={`rounded px-2 py-1 text-xs ${
                  speed === opt ? "bg-cyan-500 text-zinc-950" : "bg-zinc-800 text-zinc-200"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="font-medium">Interactive subtitles</h4>
          {item.subtitles.map((line) => (
            <button
              key={line.id}
              type="button"
              onClick={() => {
                setSelectedLineId(line.id);
                setSelectedToken(line.tokens[0] ?? null);
              }}
              className={`block w-full rounded-lg border px-3 py-2 text-left text-sm ${
                selectedLine?.id === line.id
                  ? "border-cyan-500 bg-cyan-500/10"
                  : "border-zinc-700 bg-zinc-800/40"
              }`}
            >
              <div className="text-zinc-200">{line.text}</div>
              <div className="text-xs text-zinc-400">
                {line.startSec}s–{line.endSec}s • click line to loop/replay (stub)
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">
        <h4 className="font-medium">Word detail panel</h4>
        <div className="rounded-lg border border-zinc-700 bg-zinc-800/40 p-3">
          <p className="mb-2 text-xs text-zinc-400">From selected subtitle line:</p>
          <div className="flex flex-wrap gap-2">
            {selectedLine?.tokens.map((token) => (
              <button
                key={`${selectedLine.id}-${token.text}`}
                type="button"
                onClick={() => setSelectedToken(token)}
                className={`rounded-md px-2 py-1 text-sm ${
                  selectedToken?.text === token.text
                    ? "bg-cyan-500 text-zinc-950"
                    : "bg-zinc-700 text-zinc-100"
                }`}
              >
                {token.text}
              </button>
            ))}
          </div>
        </div>

        {selectedToken ? (
          <div className="space-y-1 rounded-lg border border-zinc-700 bg-zinc-800/40 p-3 text-sm">
            <p><span className="text-zinc-400">Czech:</span> {selectedToken.text}</p>
            <p><span className="text-zinc-400">Lemma:</span> {selectedToken.lemma}</p>
            <p><span className="text-zinc-400">Translation:</span> {selectedToken.translation}</p>
            <p><span className="text-zinc-400">Part of speech:</span> {selectedToken.partOfSpeech}</p>
            {selectedToken.grammar ? <p><span className="text-zinc-400">Grammar:</span> {selectedToken.grammar}</p> : null}
            <button type="button" onClick={saveSelectedToken} className="mt-2 rounded-md bg-cyan-500 px-3 py-2 text-sm font-medium text-zinc-950">Save word/phrase</button>
          </div>
        ) : (
          <p className="text-sm text-zinc-400">Select a token to inspect details.</p>
        )}

        <div>
          <h5 className="mb-2 text-sm font-medium">Saved (shared review store)</h5>
          <p className="text-sm text-zinc-300">Total saved items: {savedCount}</p>
        </div>
      </section>
    </div>
  );
}
