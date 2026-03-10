import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const listSkillNodes = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("skillNodes").collect();
  },
});

export const listUserSkillState = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("userSkillState")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
  },
});

export const upsertUserSkillState = mutation({
  args: {
    userId: v.id("users"),
    skillKey: v.string(),
    masteryScore: v.number(),
    updatedAt: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("userSkillState")
      .withIndex("by_user_skill", (q) => q.eq("userId", args.userId).eq("skillKey", args.skillKey))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        masteryScore: args.masteryScore,
        updatedAt: args.updatedAt,
      });
      return existing._id;
    }

    return await ctx.db.insert("userSkillState", args);
  },
});
