import { describe, expect, it } from "vitest";
import {
  getExamNote,
  NOTE_LOCALES,
  splitNoteText,
  type ExamNoteCopy,
  type NoteListItem,
} from "./exam-note";

function collectStrings(note: ExamNoteCopy): string[] {
  const strings = [note.title, note.subtitle, note.languageLabel];

  for (const block of note.blocks) {
    strings.push(block.title);
    if (block.type === "patterns") {
      strings.push(block.legend);
      for (const row of block.rows) {
        strings.push(row.form, row.meaning, row.trap);
      }
    } else if (block.type === "keywords") {
      for (const item of block.items) {
        strings.push(item.term, item.gloss);
      }
    } else {
      const walk = (items: NoteListItem[]) => {
        for (const item of items) {
          strings.push(item.text);
          if (item.children) walk(item.children);
        }
      };
      walk(block.items);
    }
  }

  return strings;
}

describe("exam note", () => {
  it("keeps English and French in the same shape", () => {
    const notes = NOTE_LOCALES.map((locale) => getExamNote(locale));
    const [english, french] = notes;

    expect(english?.blocks.map((block) => block.type)).toEqual([
      "patterns",
      "keywords",
      "list",
      "list",
    ]);
    expect(french?.blocks.map((block) => block.id)).toEqual(
      english?.blocks.map((block) => block.id),
    );

    const englishPatterns = english?.blocks.find(
      (block) => block.type === "patterns",
    );
    const frenchPatterns = french?.blocks.find(
      (block) => block.type === "patterns",
    );
    expect(englishPatterns?.type).toBe("patterns");
    expect(frenchPatterns?.type).toBe("patterns");
    if (englishPatterns?.type !== "patterns" || frenchPatterns?.type !== "patterns") {
      return;
    }
    expect(englishPatterns.rows).toHaveLength(14);
    expect(frenchPatterns.rows.map((row) => row.form)).toEqual(
      englishPatterns.rows.map((row) => row.form),
    );

    const englishKeywords = english?.blocks.find(
      (block) => block.type === "keywords",
    );
    const frenchKeywords = french?.blocks.find(
      (block) => block.type === "keywords",
    );
    expect(englishKeywords?.type).toBe("keywords");
    expect(frenchKeywords?.type).toBe("keywords");
    if (englishKeywords?.type !== "keywords" || frenchKeywords?.type !== "keywords") {
      return;
    }
    expect(englishKeywords.items).toHaveLength(6);
    expect(frenchKeywords.items.map((item) => item.term)).toEqual(
      englishKeywords.items.map((item) => item.term),
    );
  });

  it("keeps Japanese markers balanced and non-empty", () => {
    for (const locale of NOTE_LOCALES) {
      for (const text of collectStrings(getExamNote(locale))) {
        expect(text.trim().length).toBeGreaterThan(0);
        const opens = text.match(/\{ja\}/g)?.length ?? 0;
        const closes = text.match(/\{\/ja\}/g)?.length ?? 0;
        expect(closes).toBe(opens);
        for (const part of splitNoteText(text)) {
          expect(part.value.length).toBeGreaterThan(0);
          expect(part.value.includes("{ja}")).toBe(false);
        }
      }
    }
  });

  it("splits mixed sentences around Japanese spans", () => {
    expect(
      splitNoteText("Ex: {ja}親（おや）{/ja} (despite the worry)"),
    ).toEqual([
      { type: "text", value: "Ex: " },
      { type: "ja", value: "親（おや）" },
      { type: "text", value: " (despite the worry)" },
    ]);
  });
});
