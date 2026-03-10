"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useDemoUserId } from "@/lib/demo-user";

function trendClass(delta: number) {
  if (delta > 0) return "text-emerald-300";
  if (delta < 0) return "text-red-300";
  return "text-zinc-300";
}

export function ProgressBoard() {
  const userId = useDemoUserId();
  const summary = useQuery(api.activities.getProgressSummary, userId ? { userId } : "skip");

  if (!userId) {
    return <p className="text-sm text-zinc-400">Preparing profile…</p>;
  }

  if (!summary) {
    return <p className="text-sm text-zinc-400">Loading progress analytics…</p>;
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <article className="rounded-lg border border-zinc-700 bg-zinc-800/40 p-3">
          <p className="text-xs text-zinc-400">Activities</p>
          <p className="text-xl font-semibold">{summary.totals.activityCount}</p>
        </article>
        <article className="rounded-lg border border-zinc-700 bg-zinc-800/40 p-3">
          <p className="text-xs text-zinc-400">Avg accuracy</p>
          <p className="text-xl font-semibold">{summary.totals.avgAccuracy}%</p>
        </article>
        <article className="rounded-lg border border-zinc-700 bg-zinc-800/40 p-3">
          <p className="text-xs text-zinc-400">Active streak</p>
          <p className="text-xl font-semibold">{summary.streak} days</p>
        </article>
        <article className="rounded-lg border border-zinc-700 bg-zinc-800/40 p-3">
          <p className="text-xs text-zinc-400">Total study time</p>
          <p className="text-xl font-semibold">{summary.totals.minutesTotal}m</p>
        </article>
      </div>

      <section className="grid gap-3 lg:grid-cols-2">
        <article className="rounded-lg border border-zinc-700 bg-zinc-800/40 p-4">
          <h3 className="mb-2 font-semibold">7-day trend</h3>
          <ul className="space-y-1 text-sm text-zinc-200">
            <li>
              Accuracy: {summary.weekly.last7Accuracy}%
              <span className={`ml-2 ${trendClass(summary.weekly.accuracyDelta)}`}>
                ({summary.weekly.accuracyDelta >= 0 ? "+" : ""}
                {summary.weekly.accuracyDelta} vs previous week)
              </span>
            </li>
            <li>
              Minutes: {summary.weekly.last7Minutes}
              <span className={`ml-2 ${trendClass(summary.weekly.minutesDelta)}`}>
                ({summary.weekly.minutesDelta >= 0 ? "+" : ""}
                {summary.weekly.minutesDelta} vs previous week)
              </span>
            </li>
            <li>Active days (last 7): {summary.consistency.activeInLast7}</li>
          </ul>
        </article>

        <article className="rounded-lg border border-zinc-700 bg-zinc-800/40 p-4">
          <h3 className="mb-2 font-semibold">Activity mix</h3>
          <ul className="space-y-1 text-sm text-zinc-200">
            <li>Watch: {summary.sourceStats.watch}</li>
            <li>Read: {summary.sourceStats.read}</li>
            <li>Lessons: {summary.sourceStats.lesson}</li>
            <li>Games: {summary.sourceStats.game}</li>
            <li>Review: {summary.sourceStats.review}</li>
          </ul>
        </article>
      </section>

      <section className="rounded-lg border border-zinc-700 bg-zinc-800/40 p-4">
        <h3 className="mb-3 font-semibold">Skill radar snapshot</h3>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {summary.radar.map((entry) => (
            <article key={entry.domain} className="rounded-md border border-zinc-700/70 bg-zinc-900/60 p-3">
              <p className="text-sm font-medium uppercase tracking-wide text-zinc-300">{entry.domain}</p>
              <p className="text-lg font-semibold text-zinc-100">{entry.mastery}</p>
              <p className={`text-xs ${trendClass(entry.trendDelta)}`}>
                {entry.trendDelta >= 0 ? "+" : ""}
                {entry.trendDelta}% trend (7d)
              </p>
            </article>
          ))}
        </div>
        <p className="mt-3 text-xs text-zinc-400">
          Weak focus: {summary.weakest.map((item) => item.domain).join(", ")} • Strong: {summary.strongest.map((item) => item.domain).join(", ")}
        </p>
      </section>
    </div>
  );
}
