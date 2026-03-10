import { ActivityResult, SkillNode, updateMasteryScore } from "./skill-engine";
import { initialSkillNodes } from "./skill-data";

const SKILLS_KEY = "czech-platform:skills";
const ACTIVITY_KEY = "czech-platform:activity-log";

function hasWindow() {
  return typeof window !== "undefined";
}

export function loadSkills(): SkillNode[] {
  if (!hasWindow()) return initialSkillNodes;
  const raw = window.localStorage.getItem(SKILLS_KEY);
  if (!raw) return initialSkillNodes;

  try {
    const parsed = JSON.parse(raw) as SkillNode[];
    return Array.isArray(parsed) ? parsed : initialSkillNodes;
  } catch {
    return initialSkillNodes;
  }
}

export function saveSkills(nodes: SkillNode[]) {
  if (!hasWindow()) return;
  window.localStorage.setItem(SKILLS_KEY, JSON.stringify(nodes));
}

export function loadActivityLog(): ActivityResult[] {
  if (!hasWindow()) return [];
  const raw = window.localStorage.getItem(ACTIVITY_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as ActivityResult[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveActivityLog(log: ActivityResult[]) {
  if (!hasWindow()) return;
  window.localStorage.setItem(ACTIVITY_KEY, JSON.stringify(log));
}

export function applyActivityResult(result: ActivityResult) {
  const currentSkills = loadSkills();
  const nextSkills = currentSkills.map((skill) => {
    if (!result.skillIds.includes(skill.id)) return skill;

    return {
      ...skill,
      masteryScore: updateMasteryScore(skill.masteryScore, result.accuracy),
    };
  });

  const nextLog = [result, ...loadActivityLog()].slice(0, 200);
  saveSkills(nextSkills);
  saveActivityLog(nextLog);

  return { nextSkills, nextLog };
}
