import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getOrCreateDemoUser = mutation({
  args: {
    email: v.string(),
    displayName: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();

    if (existing) return existing._id;

    return await ctx.db.insert("users", {
      email: args.email,
      displayName: args.displayName,
      cefrTarget: "B1",
      createdAt: new Date().toISOString(),
    });
  },
});

export const getUserById = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.userId);
  },
});
