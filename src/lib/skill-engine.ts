export type SkillDomain =
  | "vocab"
  | "cases"
  | "grammar"
  | "aspect"
  | "listening"
  | "speaking"
  | "reading";

export type CefrLevel = "A1" | "A2" | "B1";

export interface SkillNode {
  id: string;
  name: string;
  domain: SkillDomain;
  level: CefrLevel;
  prerequisites: string[];
  masteryScore: number;
  tags: string[];
}

export interface ActivityResult {
  skillIds: string[];
  accuracy: number; // 0-1
  completedAt: string;
}

export const LOW_SKILL_THRESHOLD = 40;
export const HIGH_SKILL_THRESHOLD = 70;

export function updateMasteryScore(oldScore: number, accuracy: number) {
  const bounded = Math.max(0, Math.min(1, accuracy));
  return Math.round(0.8 * oldScore + 0.2 * (bounded * 100));
}

export function toMasteryBand(score: number) {
  if (score < LOW_SKILL_THRESHOLD) return "weak" as const;
  if (score <= HIGH_SKILL_THRESHOLD) return "medium" as const;
  return "strong" as const;
}

export function recommendTodayPath(nodes: SkillNode[]) {
  const sorted = [...nodes].sort((a, b) => a.masteryScore - b.masteryScore);
  const weak = sorted.filter((n) => n.masteryScore < LOW_SKILL_THRESHOLD).slice(0, 2);
  const maintenance = sorted.filter((n) => n.masteryScore > HIGH_SKILL_THRESHOLD).slice(0, 1);
  const media = sorted.find((n) => n.domain === "listening") ?? sorted[0];

  return {
    weak,
    maintenance,
    media,
    explain: {
      weak: weak.map((w) => `${w.name} is below ${LOW_SKILL_THRESHOLD}`),
      maintenance: maintenance.map((m) => `${m.name} is above ${HIGH_SKILL_THRESHOLD}`),
      media: media ? `${media.name} selected for daily media exposure` : "",
    },
  };
}
