"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useDemoUserId } from "@/lib/demo-user";

const lesson = {
  id: "a1-cafe-lesson",
  title: "A1 Café Survival",
  blocks: ["Intro", "Watch snippet", "Grammar: accusative", "Mini check"],
  skillKeys: ["listening-cafe-a1", "cases-accusative-a1"],
};

export function LessonsBoard() {
  const userId = useDemoUserId();
  const record = useMutation(api.activities.recordActivity);
  const [done, setDone] = useState(false);

  const complete = async () => {
    setDone(true);
    if (!userId) return;
    await record({
      userId,
      source: "lesson",
      skillKeys: lesson.skillKeys,
      accuracy: 0.82,
      numItems: 8,
      durationSec: 180,
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <section className="space-y-3 rounded-xl border border-zinc-700 bg-zinc-900/70 p-4">
      <h3 className="text-lg font-semibold">{lesson.title}</h3>
      <ul className="list-disc pl-5 text-sm text-zinc-300">
        {lesson.blocks.map((b) => <li key={b}>{b}</li>)}
      </ul>
      <button onClick={complete} className="rounded bg-cyan-500 px-3 py-2 text-sm font-medium text-zinc-950">Mark lesson complete</button>
      {done ? <p className="text-sm text-zinc-300">Lesson result recorded to skill engine.</p> : null}
    </section>
  );
}
