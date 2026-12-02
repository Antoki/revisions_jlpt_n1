import vocabularyJson from "../../data/vocabulary.json";
import type { VocabularyCategory, VocabularyEntry } from "./types";

export function getVocabulary(): VocabularyEntry[] {
  return vocabularyJson as VocabularyEntry[];
}

export function getEntryCategory(
  entry: Pick<VocabularyEntry, "group" | "category">,
): VocabularyCategory {
  if (entry.category) return entry.category;
  return entry.group === "29" ? "grammar" : "word";
}
