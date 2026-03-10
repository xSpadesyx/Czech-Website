"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useDemoUserId } from "@/lib/demo-user";

export function GamesBoard() {
  const userId = useDemoUserId();
  const record = useMutation(api.activities.recordActivity);
  const [msg, setMsg] = useState("");

  const run = async (source: "cases" | "sentence" | "vocab", accuracy: number, skillKeys: string[]) => {
    setMsg(`${source} completed: ${Math.round(accuracy * 100)}%`);
    if (!userId) return;
    await record({
      userId,
      source: "game",
      skillKeys,
      accuracy,
      numItems: 10,
      durationSec: 90,
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <button className="rounded-lg border border-zinc-700 p-4 text-left" onClick={() => run("cases", 0.8, ["cases-accusative-a1"])}>
        <h4 className="font-semibold">Case Endings Game</h4><p className="text-xs text-zinc-400">Accusative-focused drill</p>
      </button>
      <button className="rounded-lg border border-zinc-700 p-4 text-left" onClick={() => run("sentence", 0.7, ["grammar-word-order-a1"])}>
        <h4 className="font-semibold">Sentence Ordering</h4><p className="text-xs text-zinc-400">Word order and clitic basics</p>
      </button>
      <button className="rounded-lg border border-zinc-700 p-4 text-left" onClick={() => run("vocab", 0.9, ["vocab-shopping-a1"])}>
        <h4 className="font-semibold">Vocabulary Recall</h4><p className="text-xs text-zinc-400">Topic pack: shopping</p>
      </button>
      {msg ? <p className="sm:col-span-3 text-sm text-zinc-300">{msg}</p> : null}
    </div>
  );
}
