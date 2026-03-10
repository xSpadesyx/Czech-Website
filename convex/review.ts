import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const listSavedItems = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("savedItems")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
  },
});

export const saveItem = mutation({
  args: {
    userId: v.id("users"),
    source: v.union(v.literal("watch"), v.literal("read")),
    text: v.string(),
    lemma: v.string(),
    translation: v.string(),
    grammar: v.optional(v.string()),
    createdAt: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("savedItems")
      .withIndex("by_user_lemma", (q) => q.eq("userId", args.userId).eq("lemma", args.lemma))
      .first();

    if (existing) return existing._id;
    return await ctx.db.insert("savedItems", args);
  },
});
