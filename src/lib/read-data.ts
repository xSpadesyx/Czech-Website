export interface ReaderToken {
  text: string;
  lemma: string;
  translation: string;
  partOfSpeech: "noun" | "verb" | "adj" | "pron" | "adv" | "other";
  grammar?: string;
}

export interface ReaderSentence {
  id: string;
  cs: string;
  en: string;
  tokens: ReaderToken[];
}

export interface ReadingItem {
  id: string;
  title: string;
  cefr: "A1" | "A2" | "B1";
  topic: string;
  grammarFocus: string[];
  skillIds: string[];
  sentences: ReaderSentence[];
}

export const sampleReadingItem: ReadingItem = {
  id: "a1-microstory-cafe",
  title: "Krátký příběh: Ráno v kavárně",
  cefr: "A1",
  topic: "Daily life / café",
  grammarFocus: ["accusative", "present tense"],
  skillIds: ["reading-microstories-a1", "cases-accusative-a1"],
  sentences: [
    {
      id: "r1",
      cs: "Anna jde do kavárny a objedná si čaj.",
      en: "Anna goes to a café and orders tea.",
      tokens: [
        {
          text: "Anna",
          lemma: "Anna",
          translation: "Anna",
          partOfSpeech: "noun",
          grammar: "nominative, feminine",
        },
        {
          text: "jde",
          lemma: "jít",
          translation: "goes",
          partOfSpeech: "verb",
          grammar: "present, imperfective",
        },
        {
          text: "kavárny",
          lemma: "kavárna",
          translation: "café",
          partOfSpeech: "noun",
          grammar: "genitive singular, feminine",
        },
        {
          text: "objedná si",
          lemma: "objednat si",
          translation: "orders",
          partOfSpeech: "verb",
          grammar: "present, perfective",
        },
        {
          text: "čaj",
          lemma: "čaj",
          translation: "tea",
          partOfSpeech: "noun",
          grammar: "accusative singular, masculine inanimate",
        },
      ],
    },
    {
      id: "r2",
      cs: "Pak čte krátký článek a učí se nová slova.",
      en: "Then she reads a short article and learns new words.",
      tokens: [
        {
          text: "čte",
          lemma: "číst",
          translation: "reads",
          partOfSpeech: "verb",
          grammar: "present, imperfective",
        },
        {
          text: "článek",
          lemma: "článek",
          translation: "article",
          partOfSpeech: "noun",
          grammar: "accusative singular, masculine inanimate",
        },
        {
          text: "učí se",
          lemma: "učit se",
          translation: "learns",
          partOfSpeech: "verb",
          grammar: "present, imperfective",
        },
        {
          text: "slova",
          lemma: "slovo",
          translation: "words",
          partOfSpeech: "noun",
          grammar: "accusative plural, neuter",
        },
      ],
    },
  ],
};
