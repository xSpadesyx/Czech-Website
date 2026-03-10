import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    email: v.string(),
    displayName: v.string(),
    cefrTarget: v.union(v.literal("A1"), v.literal("A2"), v.literal("B1")),
    createdAt: v.string(),
  }).index("by_email", ["email"]),

  skillNodes: defineTable({
    key: v.string(),
    name: v.string(),
    domain: v.union(
      v.literal("vocab"),
      v.literal("cases"),
      v.literal("grammar"),
      v.literal("aspect"),
      v.literal("listening"),
      v.literal("speaking"),
      v.literal("reading"),
    ),
    level: v.union(v.literal("A1"), v.literal("A2"), v.literal("B1")),
    prerequisites: v.array(v.string()),
    tags: v.array(v.string()),
  }).index("by_domain", ["domain"]),

  userSkillState: defineTable({
    userId: v.id("users"),
    skillKey: v.string(),
    masteryScore: v.number(),
    updatedAt: v.string(),
  })
    .index("by_user", ["userId"])
    .index("by_user_skill", ["userId", "skillKey"]),

  watchItems: defineTable({
    key: v.string(),
    title: v.string(),
    cefr: v.union(v.literal("A1"), v.literal("A2"), v.literal("B1")),
    topic: v.string(),
    grammarFocus: v.array(v.string()),
    skillKeys: v.array(v.string()),
    durationSec: v.number(),
  }).index("by_cefr", ["cefr"]),

  subtitleLines: defineTable({
    watchItemKey: v.string(),
    lineId: v.string(),
    startSec: v.number(),
    endSec: v.number(),
    text: v.string(),
    tokens: v.array(
      v.object({
        text: v.string(),
        lemma: v.string(),
        translation: v.string(),
        partOfSpeech: v.string(),
        grammar: v.optional(v.string()),
      }),
    ),
  }).index("by_watch_item", ["watchItemKey"]),

  readingItems: defineTable({
    key: v.string(),
    title: v.string(),
    cefr: v.union(v.literal("A1"), v.literal("A2"), v.literal("B1")),
    topic: v.string(),
    grammarFocus: v.array(v.string()),
    skillKeys: v.array(v.string()),
  }).index("by_cefr", ["cefr"]),

  readingSentences: defineTable({
    readingItemKey: v.string(),
    sentenceId: v.string(),
    cs: v.string(),
    en: v.string(),
    tokens: v.array(
      v.object({
        text: v.string(),
        lemma: v.string(),
        translation: v.string(),
        partOfSpeech: v.string(),
        grammar: v.optional(v.string()),
      }),
    ),
  }).index("by_reading_item", ["readingItemKey"]),

  activityResults: defineTable({
    userId: v.id("users"),
    source: v.union(v.literal("watch"), v.literal("read"), v.literal("lesson"), v.literal("game"), v.literal("review")),
    skillKeys: v.array(v.string()),
    accuracy: v.number(),
    numItems: v.optional(v.number()),
    durationSec: v.optional(v.number()),
    createdAt: v.string(),
  }).index("by_user_created", ["userId", "createdAt"]),

  savedItems: defineTable({
    userId: v.id("users"),
    source: v.union(v.literal("watch"), v.literal("read")),
    text: v.string(),
    lemma: v.string(),
    translation: v.string(),
    grammar: v.optional(v.string()),
    createdAt: v.string(),
  })
    .index("by_user", ["userId"])
    .index("by_user_lemma", ["userId", "lemma"]),

  homeworkBundles: defineTable({
    userId: v.id("users"),
    weekKey: v.string(),
    items: v.array(
      v.object({
        type: v.string(),
        refKey: v.string(),
        status: v.union(v.literal("todo"), v.literal("done")),
      }),
    ),
    generatedAt: v.string(),
  }).index("by_user_week", ["userId", "weekKey"]),
});
