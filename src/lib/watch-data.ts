export interface SubtitleToken {
  text: string;
  lemma: string;
  translation: string;
  partOfSpeech: "noun" | "verb" | "adj" | "pron" | "adv" | "other";
  grammar?: string;
}

export interface SubtitleLine {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
  tokens: SubtitleToken[];
}

export interface WatchItem {
  id: string;
  title: string;
  cefr: "A1" | "A2" | "B1";
  topic: string;
  grammarFocus: string[];
  skillIds: string[];
  durationLabel: string;
  subtitles: SubtitleLine[];
}

export const sampleWatchItem: WatchItem = {
  id: "cafe-dialogue-01",
  title: "V kavárně: krátký dialog",
  cefr: "A1",
  topic: "Café",
  grammarFocus: ["accusative", "basic word order"],
  skillIds: ["listening-cafe-a1", "cases-accusative-a1"],
  durationLabel: "2:10",
  subtitles: [
    {
      id: "l1",
      startSec: 2,
      endSec: 5,
      text: "Dobrý den, dám si kávu.",
      tokens: [
        {
          text: "Dobrý den",
          lemma: "dobrý den",
          translation: "Good day / Hello",
          partOfSpeech: "other",
        },
        {
          text: "dám si",
          lemma: "dát si",
          translation: "I will have",
          partOfSpeech: "verb",
          grammar: "present, perfective",
        },
        {
          text: "kávu",
          lemma: "káva",
          translation: "coffee",
          partOfSpeech: "noun",
          grammar: "accusative, feminine",
        },
      ],
    },
    {
      id: "l2",
      startSec: 6,
      endSec: 8,
      text: "S mlékem, nebo bez?",
      tokens: [
        {
          text: "S mlékem",
          lemma: "mléko",
          translation: "with milk",
          partOfSpeech: "noun",
          grammar: "instrumental, neuter",
        },
        {
          text: "nebo",
          lemma: "nebo",
          translation: "or",
          partOfSpeech: "other",
        },
        {
          text: "bez",
          lemma: "bez",
          translation: "without",
          partOfSpeech: "other",
        },
      ],
    },
    {
      id: "l3",
      startSec: 9,
      endSec: 12,
      text: "Prosím, s mlékem.",
      tokens: [
        {
          text: "Prosím",
          lemma: "prosím",
          translation: "please",
          partOfSpeech: "other",
        },
        {
          text: "s mlékem",
          lemma: "mléko",
          translation: "with milk",
          partOfSpeech: "noun",
          grammar: "instrumental, neuter",
        },
      ],
    },
  ],
};
