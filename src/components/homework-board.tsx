"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useDemoUserId } from "@/lib/demo-user";

function weekKeyFromDate(date: Date) {
  const day = (date.getUTCDay() + 6) % 7;
  const monday = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() - day));
  return monday.toISOString().slice(0, 10);
}

function itemLabel(type: string) {
  if (type === "lesson") return "Lesson";
  if (type === "watch") return "Watch";
  if (type === "read") return "Read";
  if (type === "game") return "Game Pack";
  if (type === "review") return "Review";
  return type;
}

export function HomeworkBoard() {
  const userId = useDemoUserId();
  const weekKey = useMemo(() => weekKeyFromDate(new Date()), []);
  const bundleResult = useQuery(api.homework.getHomeworkBundle, userId ? { userId, weekKey } : "skip");
  const generateBundle = useMutation(api.homework.generateHomeworkBundle);
  const setStatus = useMutation(api.homework.setHomeworkItemStatus);

  const [isGenerating, setIsGenerating] = useState(false);
  const [updatingRef, setUpdatingRef] = useState<string | null>(null);

  const bundle = bundleResult?.bundle;
  const completeCount = bundle?.items.filter((item) => item.status === "done").length ?? 0;
  const totalCount = bundle?.items.length ?? 0;

  async function onGenerate() {
    if (!userId) return;
    setIsGenerating(true);
    try {
      await generateBundle({ userId, weekKey });
    } finally {
      setIsGenerating(false);
    }
  }

  async function onToggle(refKey: string, nextStatus: "todo" | "done") {
    if (!userId) return;
    setUpdatingRef(refKey);
    try {
      await setStatus({
        userId,
        weekKey,
        refKey,
        status: nextStatus,
      });
    } finally {
      setUpdatingRef(null);
    }
  }

  if (!userId) {
    return <p className="text-sm text-zinc-400">Preparing profile…</p>;
  }

  return (
    <div className="space-y-4">
      <section className="rounded-lg border border-zinc-700 bg-zinc-800/40 p-4">
        <h3 className="font-semibold">Weekly bundle</h3>
        <p className="mt-1 text-sm text-zinc-300">Week of {weekKey}. Auto-generated from weak domains + mixed practice.</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            onClick={onGenerate}
            disabled={isGenerating || Boolean(bundle)}
            className="rounded-md border border-zinc-600 bg-zinc-900 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          >
            {bundle ? "Bundle ready" : isGenerating ? "Generating..." : "Generate weekly bundle"}
          </button>
          <p className="text-sm text-zinc-300">
            Progress: <span className="font-semibold text-zinc-100">{completeCount}/{totalCount}</span>
          </p>
        </div>
      </section>

      <section className="rounded-lg border border-zinc-700 bg-zinc-800/40 p-4">
        <h3 className="mb-2 font-semibold">Tasks</h3>
        {!bundle ? (
          <p className="text-sm text-zinc-400">No bundle yet for this week. Generate one to start.</p>
        ) : (
          <ul className="space-y-2">
            {bundle.items.map((item) => {
              const done = item.status === "done";
              return (
                <li key={item.refKey} className="flex items-center justify-between rounded-md border border-zinc-700 bg-zinc-900/60 p-3">
                  <div>
                    <p className="text-sm font-medium text-zinc-100">{itemLabel(item.type)}</p>
                    <p className="text-xs text-zinc-400">{item.refKey}</p>
                  </div>
                  <button
                    onClick={() => onToggle(item.refKey, done ? "todo" : "done")}
                    disabled={updatingRef === item.refKey}
                    className={`rounded-md px-3 py-1 text-sm ${
                      done ? "bg-emerald-600/20 text-emerald-300" : "bg-zinc-700 text-zinc-100"
                    } disabled:opacity-50`}
                  >
                    {updatingRef === item.refKey ? "Saving..." : done ? "Done" : "Mark done"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
