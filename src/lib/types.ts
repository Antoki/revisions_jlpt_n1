export type VocabularyCategory = "word" | "grammar";

export type VocabularyEntry = {
  id: number;
  kanji: string;
  kana: string;
  meaning: string;
  meaningFr: string;
  nuance: string;
  example: string;
  group: string;
  category?: VocabularyCategory;
  formation?: string;
};
