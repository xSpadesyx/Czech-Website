import { query } from "./_generated/server";
import { v } from "convex/values";

export const listWatchItems = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("watchItems").collect();
  },
});

export const getWatchSubtitles = query({
  args: { watchItemKey: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("subtitleLines")
      .withIndex("by_watch_item", (q) => q.eq("watchItemKey", args.watchItemKey))
      .collect();
  },
});

export const listReadingItems = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("readingItems").collect();
  },
});

export const getReadingSentences = query({
  args: { readingItemKey: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("readingSentences")
      .withIndex("by_reading_item", (q) => q.eq("readingItemKey", args.readingItemKey))
      .collect();
  },
});
