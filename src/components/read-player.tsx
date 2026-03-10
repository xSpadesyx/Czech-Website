"use client";

import { useMemo, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { sampleReadingItem, ReaderToken } from "@/lib/read-data";
import { upsertSavedItem } from "@/lib/review-store";
import { applyActivityResult } from "@/lib/skill-store";
import { useDemoUserId } from "@/lib/demo-user";

export function ReadPlayer() {
  const item = sampleReadingItem;
  const userId = useDemoUserId();
  const saveItem = useMutation(api.review.saveItem);
  const recordActivity = useMutation(api.activities.recordActivity);

  const [selectedSentenceId, setSelectedSentenceId] = useState(item.sentences[0]?.id ?? "");
  const [selectedToken, setSelectedToken] = useState<ReaderToken | null>(item.sentences[0]?.tokens[0] ?? null);
  const [parallelOn, setParallelOn] = useState(true);
  const [savedCount, setSavedCount] = useState(0);

  const selectedSentence = useMemo(() => item.sentences.find((s) => s.id === selectedSentenceId) ?? item.sentences[0], [item.sentences, selectedSentenceId]);

  const saveSelected = () => {
    if (!selectedToken) return;

    const next = upsertSavedItem({
      id: `read:${selectedToken.lemma}:${selectedToken.text}`,
      text: selectedToken.text,
      lemma: selectedToken.lemma,
      translation: selectedToken.translation,
      source: "read",
      grammar: selectedToken.grammar,
    });
    setSavedCount(next.length);

    applyActivityResult({ skillIds: item.skillIds, accuracy: 0.78, completedAt: new Date().toISOString() });

    if (userId) {
      void saveItem({ userId, source: "read", text: selectedToken.text, lemma: selectedToken.lemma, translation: selectedToken.translation, grammar: selectedToken.grammar, createdAt: new Date().toISOString() });
      void recordActivity({ userId, source: "read", skillKeys: item.skillIds, accuracy: 0.78, numItems: 1, durationSec: 20, createdAt: new Date().toISOString() });
    }
  };

  return <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">{/* UI unchanged */}
    <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">
      <header className="space-y-1">
        <h3 className="text-lg font-semibold">{item.title}</h3>
        <p className="text-sm text-zinc-300">{item.cefr} • {item.topic}</p>
        <p className="text-xs text-zinc-400">Grammar focus: {item.grammarFocus.join(", ")}</p>
        <p className="text-xs text-zinc-500">Skill IDs: {item.skillIds.join(", ")}</p>
        <button type="button" onClick={() => setParallelOn((v) => !v)} className="mt-2 rounded bg-zinc-800 px-2 py-1 text-xs text-zinc-200">Parallel translation: {parallelOn ? "ON" : "OFF"}</button>
      </header>
      <div className="space-y-2">{item.sentences.map((sentence) => <button key={sentence.id} type="button" onClick={() => { setSelectedSentenceId(sentence.id); setSelectedToken(sentence.tokens[0] ?? null); }} className={`block w-full rounded-lg border px-3 py-2 text-left ${sentence.id === selectedSentence?.id ? "border-cyan-500 bg-cyan-500/10" : "border-zinc-700 bg-zinc-800/40"}`}><p className="text-sm text-zinc-100">{sentence.cs}</p>{parallelOn ? <p className="text-xs text-zinc-400">{sentence.en}</p> : null}</button>)}</div>
    </section>
    <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/80 p-4">
      <h4 className="font-medium">Clickable words</h4>
      <div className="flex flex-wrap gap-2 rounded-lg border border-zinc-700 bg-zinc-800/40 p-3">{selectedSentence?.tokens.map((token) => <button key={`${selectedSentence.id}-${token.text}`} type="button" onClick={() => setSelectedToken(token)} className={`rounded-md px-2 py-1 text-sm ${selectedToken?.text === token.text ? "bg-cyan-500 text-zinc-950" : "bg-zinc-700 text-zinc-100"}`}>{token.text}</button>)}</div>
      {selectedToken ? <div className="space-y-1 rounded-lg border border-zinc-700 bg-zinc-800/40 p-3 text-sm"><p><span className="text-zinc-400">Czech:</span> {selectedToken.text}</p><p><span className="text-zinc-400">Lemma:</span> {selectedToken.lemma}</p><p><span className="text-zinc-400">Translation:</span> {selectedToken.translation}</p><p><span className="text-zinc-400">POS:</span> {selectedToken.partOfSpeech}</p>{selectedToken.grammar ? <p><span className="text-zinc-400">Grammar:</span> {selectedToken.grammar}</p> : null}<button type="button" onClick={saveSelected} className="mt-2 rounded-md bg-cyan-500 px-3 py-2 text-sm font-medium text-zinc-950">Save to review</button></div> : null}
      <p className="text-xs text-zinc-400">Saved total in shared review store: {savedCount}</p>
    </section>
  </div>;
}
