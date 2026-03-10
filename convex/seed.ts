import { mutation } from "./_generated/server";

const skillSeed = [
  { key: "cases-accusative-a1", name: "Accusative Basics", domain: "cases", level: "A1", prerequisites: [], tags: ["accusative", "masc-animate"] },
  { key: "listening-cafe-a1", name: "Café Dialogues", domain: "listening", level: "A1", prerequisites: [], tags: ["food", "daily-speech"] },
  { key: "grammar-word-order-a1", name: "Word Order Basics", domain: "grammar", level: "A1", prerequisites: [], tags: ["svo", "questions"] },
  { key: "vocab-shopping-a1", name: "Shopping Vocabulary", domain: "vocab", level: "A1", prerequisites: [], tags: ["shopping", "numbers"] },
  { key: "reading-microstories-a1", name: "A1 Micro-Stories", domain: "reading", level: "A1", prerequisites: [], tags: ["comprehension"] },
] as const;

export const seedMvp = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("skillNodes").collect();
    if (existing.length > 0) {
      return { ok: true, inserted: 0, note: "Seed skipped (already populated)." };
    }

    for (const node of skillSeed) {
      await ctx.db.insert("skillNodes", {
        key: node.key,
        name: node.name,
        domain: node.domain,
        level: node.level,
        prerequisites: [...node.prerequisites],
        tags: [...node.tags],
      });
    }

    await ctx.db.insert("watchItems", {
      key: "cafe-dialogue-01",
      title: "V kavárně: krátký dialog",
      cefr: "A1",
      topic: "Café",
      grammarFocus: ["accusative", "basic word order"],
      skillKeys: ["listening-cafe-a1", "cases-accusative-a1"],
      durationSec: 130,
    });

    await ctx.db.insert("readingItems", {
      key: "a1-microstory-cafe",
      title: "Krátký příběh: Ráno v kavárně",
      cefr: "A1",
      topic: "Daily life / café",
      grammarFocus: ["accusative", "present tense"],
      skillKeys: ["reading-microstories-a1", "cases-accusative-a1"],
    });

    return { ok: true, inserted: skillSeed.length + 2 };
  },
});
