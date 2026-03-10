import { SkillNode } from "./skill-engine";

export const initialSkillNodes: SkillNode[] = [
  {
    id: "cases-accusative-a1",
    name: "Accusative Basics",
    domain: "cases",
    level: "A1",
    prerequisites: [],
    masteryScore: 34,
    tags: ["accusative", "masc-animate"],
  },
  {
    id: "listening-cafe-a1",
    name: "Café Dialogues",
    domain: "listening",
    level: "A1",
    prerequisites: [],
    masteryScore: 48,
    tags: ["food", "daily-speech"],
  },
  {
    id: "grammar-word-order-a1",
    name: "Word Order Basics",
    domain: "grammar",
    level: "A1",
    prerequisites: [],
    masteryScore: 61,
    tags: ["svo", "questions"],
  },
  {
    id: "vocab-shopping-a1",
    name: "Shopping Vocabulary",
    domain: "vocab",
    level: "A1",
    prerequisites: [],
    masteryScore: 74,
    tags: ["shopping", "numbers"],
  },
  {
    id: "reading-microstories-a1",
    name: "A1 Micro-Stories",
    domain: "reading",
    level: "A1",
    prerequisites: [],
    masteryScore: 57,
    tags: ["comprehension"],
  },
];
