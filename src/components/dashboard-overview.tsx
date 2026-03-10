"use client";

import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { recommendTodayPath, toMasteryBand } from "@/lib/skill-engine";
import { initialSkillNodes } from "@/lib/skill-data";
import { loadActivityLog, loadSkills } from "@/lib/skill-store";
import { useDemoUserId } from "@/lib/demo-user";

export function DashboardOverview() {
  const userId = useDemoUserId();
  const skillNodes = useQuery(api.skills.listSkillNodes, {});
  const userState = useQuery(api.skills.listUserSkillState, userId ? { userId } : "skip");
  const activityRemote = useQuery(api.activities.listRecentActivity, userId ? { userId } : "skip");

  const [fallbackSkills] = useState(() => loadSkills());
  const [fallbackActivity] = useState(() => loadActivityLog());

  const mergedSkills = useMemo(() => {
    if (!skillNodes || !userState) return fallbackSkills.length ? fallbackSkills : initialSkillNodes;
    const scoreByKey = new Map(userState.map((s) => [s.skillKey, s.masteryScore]));
    return skillNodes.map((s) => ({
      id: s.key,
      name: s.name,
      domain: s.domain,
      level: s.level,
      prerequisites: s.prerequisites,
      tags: s.tags,
      masteryScore: scoreByKey.get(s.key) ?? 40,
    }));
  }, [skillNodes, userState, fallbackSkills]);

  const path = useMemo(() => recommendTodayPath(mergedSkills), [mergedSkills]);
  const weakCount = mergedSkills.filter((s) => toMasteryBand(s.masteryScore) === "weak").length;
  const strongCount = mergedSkills.filter((s) => toMasteryBand(s.masteryScore) === "strong").length;
  const activityCount = activityRemote?.length ?? fallbackActivity.length;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-zinc-700 bg-zinc-800/40 p-3 text-sm"><p className="text-zinc-400">Weak domains</p><p className="text-xl font-semibold text-red-300">{weakCount}</p></div>
        <div className="rounded-lg border border-zinc-700 bg-zinc-800/40 p-3 text-sm"><p className="text-zinc-400">Strong domains</p><p className="text-xl font-semibold text-emerald-300">{strongCount}</p></div>
        <div className="rounded-lg border border-zinc-700 bg-zinc-800/40 p-3 text-sm"><p className="text-zinc-400">Recent activities</p><p className="text-xl font-semibold text-cyan-300">{activityCount}</p></div>
      </div>
      <div className="rounded-lg border border-zinc-700 bg-zinc-800/40 p-4">
        <h3 className="mb-2 text-lg font-semibold">Today&apos;s Path</h3>
        <ul className="space-y-1 text-sm text-zinc-200">
          {path.weak.map((node) => <li key={node.id}>Weak-skill focus: {node.name} ({node.masteryScore})</li>)}
          {path.maintenance.map((node) => <li key={node.id}>Maintenance: {node.name} ({node.masteryScore})</li>)}
          {path.media ? <li>Media: {path.media.name}</li> : null}
        </ul>
        <p className="mt-2 text-xs text-zinc-400">Why: {[...path.explain.weak, ...path.explain.maintenance, path.explain.media].filter(Boolean).join(" • ")}</p>
      </div>
    </div>
  );
}
