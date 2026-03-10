import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

function currentWeekKey() {
  const now = new Date();
  const day = (now.getUTCDay() + 6) % 7;
  const monday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - day));
  return monday.toISOString().slice(0, 10);
}

export const getHomeworkBundle = query({
  args: {
    userId: v.id("users"),
    weekKey: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const weekKey = args.weekKey ?? currentWeekKey();
    const bundle = await ctx.db
      .query("homeworkBundles")
      .withIndex("by_user_week", (q) => q.eq("userId", args.userId).eq("weekKey", weekKey))
      .first();

    return {
      weekKey,
      bundle,
    };
  },
});

export const generateHomeworkBundle = mutation({
  args: {
    userId: v.id("users"),
    weekKey: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const weekKey = args.weekKey ?? currentWeekKey();

    const existing = await ctx.db
      .query("homeworkBundles")
      .withIndex("by_user_week", (q) => q.eq("userId", args.userId).eq("weekKey", weekKey))
      .first();

    if (existing) {
      return { bundleId: existing._id, created: false, weekKey };
    }

    const [userSkills, skillNodes, watchItems, readingItems] = await Promise.all([
      ctx.db
        .query("userSkillState")
        .withIndex("by_user", (q) => q.eq("userId", args.userId))
        .collect(),
      ctx.db.query("skillNodes").collect(),
      ctx.db.query("watchItems").collect(),
      ctx.db.query("readingItems").collect(),
    ]);

    const scoreBySkill = new Map(userSkills.map((item) => [item.skillKey, item.masteryScore]));
    const byDomain = new Map<string, number[]>();

    for (const node of skillNodes) {
      const current = byDomain.get(node.domain) ?? [];
      current.push(scoreBySkill.get(node.key) ?? 40);
      byDomain.set(node.domain, current);
    }

    const rankedDomains = [...byDomain.entries()]
      .map(([domain, scores]) => ({
        domain,
        avg: scores.length ? scores.reduce((sum, score) => sum + score, 0) / scores.length : 40,
      }))
      .sort((a, b) => a.avg - b.avg);

    const weakDomain = rankedDomains[0]?.domain ?? "grammar";

    const watch =
      watchItems.find((item) =>
        item.skillKeys.some((skillKey) => (skillNodes.find((node) => node.key === skillKey)?.domain ?? "") === weakDomain),
      ) ?? watchItems[0];

    const read =
      readingItems.find((item) =>
        item.skillKeys.some((skillKey) => (skillNodes.find((node) => node.key === skillKey)?.domain ?? "") === weakDomain),
      ) ?? readingItems[0];

    const items = [
      { type: "lesson", refKey: `lesson:${weakDomain}`, status: "todo" as const },
      { type: "watch", refKey: watch?.key ?? "watch:pending", status: "todo" as const },
      { type: "read", refKey: read?.key ?? "read:pending", status: "todo" as const },
      { type: "game", refKey: `game:${weakDomain}`, status: "todo" as const },
      { type: "review", refKey: `review:${weakDomain}`, status: "todo" as const },
    ];

    const bundleId = await ctx.db.insert("homeworkBundles", {
      userId: args.userId,
      weekKey,
      items,
      generatedAt: new Date().toISOString(),
    });

    return { bundleId, created: true, weekKey };
  },
});

export const setHomeworkItemStatus = mutation({
  args: {
    userId: v.id("users"),
    weekKey: v.string(),
    refKey: v.string(),
    status: v.union(v.literal("todo"), v.literal("done")),
  },
  handler: async (ctx, args) => {
    const bundle = await ctx.db
      .query("homeworkBundles")
      .withIndex("by_user_week", (q) => q.eq("userId", args.userId).eq("weekKey", args.weekKey))
      .first();

    if (!bundle) return { ok: false };

    const nextItems = bundle.items.map((item) =>
      item.refKey === args.refKey
        ? {
            ...item,
            status: args.status,
          }
        : item,
    );

    await ctx.db.patch(bundle._id, {
      items: nextItems,
    });

    return { ok: true };
  },
});
