"use client";

import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { recommendTodayPath } from "@/lib/skill-engine";
import { initialSkillNodes } from "@/lib/skill-data";

const dayNodes = [
  { day: 1, type: "star" },
  { day: 2, type: "chest" },
  { day: 3, type: "star" },
  { day: 4, type: "xp" },
  { day: 5, type: "star" },
  { day: 6, type: "chest" },
  { day: 7, type: "star" },
] as const;

function icon(type: (typeof dayNodes)[number]["type"]) {
  if (type === "chest") return "📦";
  if (type === "xp") return "⚡";
  return "⭐";
}

export default function Home() {
  const [selectedDay, setSelectedDay] = useState(1);
  const path = recommendTodayPath(initialSkillNodes);

  const activities = useMemo(() => {
    const weak = path.weak[selectedDay % Math.max(path.weak.length, 1)];
    const maint = path.maintenance[0];
    return [
      weak ? `Focus: ${weak.name}` : "Focus: Accusative Basics",
      `Watch: ${path.media?.name ?? "Café Dialogues"}`,
      maint ? `Maintain: ${maint.name}` : "Maintain: Shopping Vocabulary",
      "Quick game: sentence ordering",
    ];
  }, [path, selectedDay]);

  return (
    <AppShell title="Daily Czech Path">
      <section className="rounded-2xl border border-[#619B8A88] bg-[#1f3543] p-4 shadow-lg">
        <p className="text-xs uppercase tracking-[0.2em] text-[#FCCA46]">Unit 1</p>
        <p className="mt-1 text-sm text-zinc-300">Tap a day-circle and complete the auto-generated plan.</p>
      </section>

      <section className="rounded-2xl border border-[#619B8A66] bg-[#1f3543cc] p-4">
        <p className="text-sm text-zinc-300">Day {selectedDay} activities</p>
        <ul className="mt-2 space-y-2 text-sm">
          {activities.map((a) => (
            <li key={a} className="rounded-lg border border-[#619B8A66] bg-[#233D4D] px-3 py-2">
              {a}
            </li>
          ))}
        </ul>
        <button className="mt-3 w-full rounded-xl bg-[#FCCA46] px-4 py-2 font-semibold text-[#233D4D]">
          Complete Day {selectedDay}
        </button>
      </section>

      <section className="relative rounded-2xl border border-[#619B8A66] bg-[#1a2e3a] px-6 py-8">
        <div className="absolute left-1/2 top-6 h-[84%] w-1 -translate-x-1/2 rounded bg-[#619B8A66]" />
        <div className="relative space-y-6">
          {dayNodes.map((node, i) => (
            <div key={node.day} className={`flex ${i % 2 === 0 ? "justify-start" : "justify-end"}`}>
              <button
                onClick={() => setSelectedDay(node.day)}
                className={`h-16 w-16 rounded-full border-4 text-2xl shadow-md transition ${
                  selectedDay === node.day
                    ? "border-[#FCCA46] bg-[#FE7F2D]"
                    : "border-[#A1C181] bg-[#619B8A]"
                }`}
                title={`Day ${node.day}`}
              >
                {icon(node.type)}
              </button>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
