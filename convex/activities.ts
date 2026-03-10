import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

function updateMasteryScore(oldScore: number, accuracy: number) {
  const bounded = Math.max(0, Math.min(1, accuracy));
  return Math.round(0.8 * oldScore + 0.2 * bounded * 100);
}

export const recordActivity = mutation({
  args: {
    userId: v.id("users"),
    source: v.union(v.literal("watch"), v.literal("read"), v.literal("lesson"), v.literal("game"), v.literal("review")),
    skillKeys: v.array(v.string()),
    accuracy: v.number(),
    numItems: v.optional(v.number()),
    durationSec: v.optional(v.number()),
    createdAt: v.string(),
  },
  handler: async (ctx, args) => {
    const activityId = await ctx.db.insert("activityResults", args);

    for (const skillKey of args.skillKeys) {
      const existing = await ctx.db
        .query("userSkillState")
        .withIndex("by_user_skill", (q) => q.eq("userId", args.userId).eq("skillKey", skillKey))
        .first();

      const prior = existing?.masteryScore ?? 40;
      const next = updateMasteryScore(prior, args.accuracy);

      if (existing) {
        await ctx.db.patch(existing._id, {
          masteryScore: next,
          updatedAt: args.createdAt,
        });
      } else {
        await ctx.db.insert("userSkillState", {
          userId: args.userId,
          skillKey,
          masteryScore: next,
          updatedAt: args.createdAt,
        });
      }
    }

    return activityId;
  },
});

export const listRecentActivity = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("activityResults")
      .withIndex("by_user_created", (q) => q.eq("userId", args.userId))
      .order("desc")
      .take(50);
  },
});

function toIsoDay(value: string) {
  return value.slice(0, 10);
}

function dayDiff(a: string, b: string) {
  const aMs = Date.parse(`${a}T00:00:00.000Z`);
  const bMs = Date.parse(`${b}T00:00:00.000Z`);
  return Math.round((aMs - bMs) / (1000 * 60 * 60 * 24));
}

export const getProgressSummary = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const [activities, skillState, skillNodes] = await Promise.all([
      ctx.db
        .query("activityResults")
        .withIndex("by_user_created", (q) => q.eq("userId", args.userId))
        .order("desc")
        .take(250),
      ctx.db
        .query("userSkillState")
        .withIndex("by_user", (q) => q.eq("userId", args.userId))
        .collect(),
      ctx.db.query("skillNodes").collect(),
    ]);

    const now = new Date();
    const nowMs = now.getTime();
    const dayMs = 1000 * 60 * 60 * 24;

    const totals = {
      activityCount: activities.length,
      minutesTotal: Math.round(activities.reduce((sum, item) => sum + (item.durationSec ?? 0), 0) / 60),
      itemsTotal: activities.reduce((sum, item) => sum + (item.numItems ?? 0), 0),
      avgAccuracy: activities.length
        ? Math.round((activities.reduce((sum, item) => sum + item.accuracy, 0) / activities.length) * 100)
        : 0,
    };

    const sourceStats = {
      watch: 0,
      read: 0,
      lesson: 0,
      game: 0,
      review: 0,
    };

    let last7AccuracySum = 0;
    let last7Count = 0;
    let prev7AccuracySum = 0;
    let prev7Count = 0;
    let last7Minutes = 0;
    let prev7Minutes = 0;

    for (const activity of activities) {
      sourceStats[activity.source] += 1;
      const ageDays = Math.floor((nowMs - Date.parse(activity.createdAt)) / dayMs);
      if (ageDays <= 6) {
        last7AccuracySum += activity.accuracy;
        last7Count += 1;
        last7Minutes += Math.round((activity.durationSec ?? 0) / 60);
      } else if (ageDays <= 13) {
        prev7AccuracySum += activity.accuracy;
        prev7Count += 1;
        prev7Minutes += Math.round((activity.durationSec ?? 0) / 60);
      }
    }

    const last7Accuracy = last7Count ? Math.round((last7AccuracySum / last7Count) * 100) : 0;
    const prev7Accuracy = prev7Count ? Math.round((prev7AccuracySum / prev7Count) * 100) : 0;

    const uniqueDays = new Set(activities.map((item) => toIsoDay(item.createdAt)));
    const sortedDays = [...uniqueDays].sort((a, b) => (a < b ? 1 : -1));
    const today = now.toISOString().slice(0, 10);
    const yesterday = new Date(nowMs - dayMs).toISOString().slice(0, 10);
    let streak = 0;
    let cursor = sortedDays[0] === today || sortedDays[0] === yesterday ? sortedDays[0] : null;

    while (cursor && uniqueDays.has(cursor)) {
      streak += 1;
      const prevDate = new Date(Date.parse(`${cursor}T00:00:00.000Z`) - dayMs).toISOString().slice(0, 10);
      cursor = prevDate;
      if (!uniqueDays.has(cursor)) break;
    }

    const skillByKey = new Map(skillState.map((skill) => [skill.skillKey, skill.masteryScore]));
    const domainMap = new Map<
      string,
      {
        domain: string;
        scores: number[];
        recentAccuracySum: number;
        recentCount: number;
        previousAccuracySum: number;
        previousCount: number;
      }
    >();

    for (const node of skillNodes) {
      const bucket = domainMap.get(node.domain) ?? {
        domain: node.domain,
        scores: [],
        recentAccuracySum: 0,
        recentCount: 0,
        previousAccuracySum: 0,
        previousCount: 0,
      };
      bucket.scores.push(skillByKey.get(node.key) ?? 40);
      domainMap.set(node.domain, bucket);
    }

    const nodeByKey = new Map(skillNodes.map((node) => [node.key, node]));

    for (const activity of activities) {
      const ageDays = Math.floor((nowMs - Date.parse(activity.createdAt)) / dayMs);
      const targetWindow = ageDays <= 6 ? "recent" : ageDays <= 13 ? "previous" : null;
      if (!targetWindow) continue;

      const uniqueDomains = new Set(activity.skillKeys.map((skillKey) => nodeByKey.get(skillKey)?.domain));

      for (const domain of uniqueDomains) {
        if (!domain) continue;
        const bucket = domainMap.get(domain);
        if (!bucket) continue;

        if (targetWindow === "recent") {
          bucket.recentAccuracySum += activity.accuracy;
          bucket.recentCount += 1;
        } else {
          bucket.previousAccuracySum += activity.accuracy;
          bucket.previousCount += 1;
        }
      }
    }

    const radar = [...domainMap.values()]
      .map((bucket) => {
        const mastery = bucket.scores.length
          ? Math.round(bucket.scores.reduce((sum, score) => sum + score, 0) / bucket.scores.length)
          : 40;
        const recent = bucket.recentCount ? Math.round((bucket.recentAccuracySum / bucket.recentCount) * 100) : null;
        const previous = bucket.previousCount ? Math.round((bucket.previousAccuracySum / bucket.previousCount) * 100) : null;

        return {
          domain: bucket.domain,
          mastery,
          trendDelta: recent !== null && previous !== null ? recent - previous : 0,
        };
      })
      .sort((a, b) => a.domain.localeCompare(b.domain));

    const weakest = [...radar].sort((a, b) => a.mastery - b.mastery).slice(0, 3);
    const strongest = [...radar].sort((a, b) => b.mastery - a.mastery).slice(0, 3);

    return {
      totals,
      sourceStats,
      weekly: {
        last7Accuracy,
        prev7Accuracy,
        accuracyDelta: last7Accuracy - prev7Accuracy,
        last7Minutes,
        prev7Minutes,
        minutesDelta: last7Minutes - prev7Minutes,
      },
      streak,
      activeDays: uniqueDays.size,
      radar,
      weakest,
      strongest,
      latestActivityAt: activities[0]?.createdAt ?? null,
      consistency: {
        activeInLast7: [...uniqueDays].filter((day) => dayDiff(today, day) <= 6).length,
        activeInLast14: [...uniqueDays].filter((day) => dayDiff(today, day) <= 13).length,
      },
    };
  },
});
