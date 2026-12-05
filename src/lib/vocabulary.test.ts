import { describe, expect, it } from "vitest";
import { acceptedMeanings, isReadingCorrect } from "./quiz";
import { filterVocabulary } from "./search";
import { filterVerbGroups, getVerbForms } from "./verb-forms";
import { getEntryCategory, getVocabulary } from "./vocabulary";

describe("vocabulary and grammar dataset", () => {
  const entries = getVocabulary();
  const verbGroups = getVerbForms();

  it("has unique ids and unique headwords across all entries", () => {
    const ids = entries.map((entry) => entry.id);
    const headwords = entries.map((entry) => entry.kanji);

    expect(new Set(ids).size).toBe(entries.length);
    expect(new Set(headwords).size).toBe(entries.length);
  });

  it("contains expanded N1 words and N1 grammar rules", () => {
    const words = entries.filter((entry) => getEntryCategory(entry) === "word");
    const grammar = entries.filter(
      (entry) => getEntryCategory(entry) === "grammar",
    );

    expect(words.length).toBeGreaterThanOrEqual(300);
    expect(grammar.length).toBeGreaterThanOrEqual(140);
  });

  it("keeps readings and bilingual meanings valid for quiz review", () => {
    for (const entry of entries) {
      expect(entry.kanji.trim().length).toBeGreaterThan(0);
      expect(entry.kana.trim().length).toBeGreaterThan(0);
      expect(entry.meaning.trim().length).toBeGreaterThan(0);
      expect(entry.meaningFr.trim().length).toBeGreaterThan(0);
      expect(isReadingCorrect(entry.kana, entry.kana)).toBe(true);
      expect(acceptedMeanings(entry).size).toBeGreaterThan(0);
    }
  });

  it("includes nuances, examples, and formations on all expanded entries", () => {
    const expanded = entries.filter((entry) => entry.id >= 306);
    expect(expanded.length).toBe(185);

    for (const entry of expanded) {
      expect(entry.nuance.trim().length).toBeGreaterThan(0);
      expect(entry.example.trim().length).toBeGreaterThan(0);
      expect(entry.category === "word" || entry.category === "grammar").toBe(
        true,
      );
      if (entry.category === "grammar") {
        expect(entry.formation?.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("searches grammar formations as well as headwords and meanings", () => {
    const matches = filterVocabulary(entries, "Vる + が早いか");
    expect(matches.some((entry) => entry.kanji === "が早いか")).toBe(true);
  });

  it("keeps four distinct forms in every verb-form group", () => {
    expect(verbGroups.length).toBeGreaterThanOrEqual(14);
    expect(new Set(verbGroups.map((group) => group.id)).size).toBe(
      verbGroups.length,
    );

    for (const group of verbGroups) {
      expect(group.forms).toHaveLength(4);
      expect(new Set(group.forms.map((form) => form.form)).size).toBe(4);
      expect(group.pattern.trim().length).toBeGreaterThan(0);
      expect(group.patternFr.trim().length).toBeGreaterThan(0);
      expect(group.example.trim().length).toBeGreaterThan(0);
    }

    expect(filterVerbGroups(verbGroups, "せざるを得ない")).toHaveLength(1);
  });
});
