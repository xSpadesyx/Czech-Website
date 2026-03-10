"use client";

import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { loadSavedItems, SavedReviewItem } from "@/lib/review-store";
import { useDemoUserId } from "@/lib/demo-user";

export function ReviewBoard() {
  const userId = useDemoUserId();
  const remoteItems = useQuery(api.review.listSavedItems, userId ? { userId } : "skip");
  const [localItems] = useState<SavedReviewItem[]>(() => loadSavedItems());
  const [mode, setMode] = useState<"all" | "watch" | "read">("all");

  const items = (remoteItems?.length ? remoteItems : localItems).map((x) => ({
    id: "_id" in x ? String(x._id) : x.id,
    text: x.text,
    lemma: x.lemma,
    translation: x.translation,
    source: x.source,
    grammar: x.grammar,
  }));

  const filtered = useMemo(() => {
    if (mode === "all") return items;
    return items.filter((item) => item.source === mode);
  }, [items, mode]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {(["all", "watch", "read"] as const).map((opt) => (
          <button key={opt} type="button" onClick={() => setMode(opt)} className={`rounded px-2 py-1 text-xs ${mode === opt ? "bg-cyan-500 text-zinc-950" : "bg-zinc-800 text-zinc-200"}`}>
            {opt}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? <p className="text-sm text-zinc-400">No saved items yet. Save words from Watch/Read first.</p> : (
        <ul className="space-y-2">
          {filtered.map((item) => (
            <li key={item.id} className="rounded-lg border border-zinc-700 bg-zinc-800/40 p-3 text-sm">
              <p><span className="text-zinc-400">Czech:</span> {item.text}</p>
              <p><span className="text-zinc-400">Lemma:</span> {item.lemma}</p>
              <p><span className="text-zinc-400">Translation:</span> {item.translation}</p>
              <p><span className="text-zinc-400">Source:</span> {item.source}</p>
              {item.grammar ? <p><span className="text-zinc-400">Grammar:</span> {item.grammar}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
