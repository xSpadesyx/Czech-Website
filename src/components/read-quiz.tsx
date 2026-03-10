"use client";

import { useMemo, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useDemoUserId } from "@/lib/demo-user";

type Question = {
  id: string;
  q: string;
  options: string[];
  answer: string;
  skillKeys: string[];
};

const questions: Question[] = [
  {
    id: "q1",
    q: "What case is čaj in: 'objedná si čaj'?",
    options: ["Nominative", "Accusative", "Dative"],
    answer: "Accusative",
    skillKeys: ["cases-accusative-a1"],
  },
  {
    id: "q2",
    q: "What best describes 'učí se'?",
    options: ["Past tense", "Present reflexive", "Future"],
    answer: "Present reflexive",
    skillKeys: ["reading-microstories-a1"],
  },
];

export function ReadQuiz() {
  const userId = useDemoUserId();
  const recordActivity = useMutation(api.activities.recordActivity);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const score = useMemo(() => {
    const correct = questions.filter((q) => answers[q.id] === q.answer).length;
    return questions.length ? correct / questions.length : 0;
  }, [answers]);

  const submit = async () => {
    setSubmitted(true);
    if (!userId) return;

    await recordActivity({
      userId,
      source: "read",
      skillKeys: Array.from(new Set(questions.flatMap((q) => q.skillKeys))),
      accuracy: score,
      numItems: questions.length,
      durationSec: 60,
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <section className="space-y-3 rounded-xl border border-zinc-700 bg-zinc-900/70 p-4">
      <h4 className="font-semibold">Read Quiz</h4>
      {questions.map((q) => (
        <div key={q.id} className="space-y-1">
          <p className="text-sm text-zinc-200">{q.q}</p>
          <div className="flex flex-wrap gap-2">
            {q.options.map((opt) => (
              <button
                key={opt}
                onClick={() => setAnswers((a) => ({ ...a, [q.id]: opt }))}
                className={`rounded px-2 py-1 text-xs ${answers[q.id] === opt ? "bg-cyan-500 text-zinc-950" : "bg-zinc-800"}`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      ))}
      <button onClick={submit} className="rounded bg-emerald-500 px-3 py-2 text-sm font-medium text-zinc-950">
        Submit quiz
      </button>
      {submitted ? <p className="text-sm text-zinc-300">Score: {Math.round(score * 100)}%</p> : null}
    </section>
  );
}
