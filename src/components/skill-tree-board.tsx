"use client";

import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toMasteryBand } from "@/lib/skill-engine";
import { loadSkills } from "@/lib/skill-store";
import { useDemoUserId } from "@/lib/demo-user";

function bandClass(score: number) {
  const band = toMasteryBand(score);
  if (band === "weak") return "border-red-500/70 bg-red-500/10";
  if (band === "medium") return "border-yellow-500/70 bg-yellow-500/10";
  return "border-emerald-500/70 bg-emerald-500/10";
}

export function SkillTreeBoard() {
  const userId = useDemoUserId();
  const skillNodes = useQuery(api.skills.listSkillNodes, {});
  const userState = useQuery(api.skills.listUserSkillState, userId ? { userId } : "skip");
  const [fallback] = useState(() => loadSkills());

  const skills = useMemo(() => {
    if (!skillNodes || !userState) return fallback;
    const scoreByKey = new Map(userState.map((s) => [s.skillKey, s.masteryScore]));
    return skillNodes.map((s) => ({
      id: s.key,
      domain: s.domain,
      level: s.level,
      name: s.name,
      tags: s.tags,
      masteryScore: scoreByKey.get(s.key) ?? 40,
    }));
  }, [skillNodes, userState, fallback]);

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {skills.map((skill) => (
        <article key={skill.id} className={`rounded-lg border p-3 ${bandClass(skill.masteryScore)}`}>
          <p className="text-sm text-zinc-300">{skill.domain.toUpperCase()} • {skill.level}</p>
          <h3 className="font-semibold text-zinc-100">{skill.name}</h3>
          <p className="text-sm text-zinc-200">Mastery: {skill.masteryScore}</p>
          <p className="text-xs text-zinc-400">Tags: {skill.tags.join(", ")}</p>
        </article>
      ))}
    </div>
  );
}
