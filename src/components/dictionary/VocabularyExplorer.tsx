"use client";

import { SearchX } from "lucide-react";
import { useMemo, useState } from "react";
import { filterVocabulary } from "@/lib/search";
import type { VocabularyEntry } from "@/lib/types";
import { filterVerbGroups, type VerbGroup } from "@/lib/verb-forms";
import { getEntryCategory } from "@/lib/vocabulary";
import { SearchBar } from "./SearchBar";
import { VerbForms } from "./VerbForms";
import { VocabCard } from "./VocabCard";

type DictionaryFilter = "all" | "word" | "grammar" | "verbs";

export function VocabularyExplorer({
  entries,
  verbGroups,
}: {
  entries: VocabularyEntry[];
  verbGroups: VerbGroup[];
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<DictionaryFilter>("all");

  const wordCount = useMemo(
    () => entries.filter((entry) => getEntryCategory(entry) === "word").length,
    [entries],
  );
  const grammarCount = entries.length - wordCount;

  const scopedEntries = useMemo(() => {
    if (filter === "verbs") return [];
    if (filter === "word") {
      return entries.filter((entry) => getEntryCategory(entry) === "word");
    }
    if (filter === "grammar") {
      return entries.filter((entry) => getEntryCategory(entry) === "grammar");
    }
    return entries;
  }, [entries, filter]);

  const results = useMemo(
    () => filterVocabulary(scopedEntries, query),
    [scopedEntries, query],
  );
  const groups = useMemo(() => {
    if (filter === "word") return [];
    return filterVerbGroups(verbGroups, query);
  }, [verbGroups, query, filter]);

  const searching = query.trim().length > 0;
  const showVerbForms =
    filter === "verbs" || (searching && (filter === "all" || filter === "grammar"));
  const resultCount =
    filter === "verbs"
      ? groups.length
      : results.length + (showVerbForms ? groups.length : 0);

  const idleLabel =
    filter === "word"
      ? `${wordCount} words`
      : filter === "grammar"
        ? `${grammarCount} grammar rules`
        : filter === "verbs"
          ? `${verbGroups.length} verb groups`
          : `${wordCount} words · ${grammarCount} grammar rules · ${verbGroups.length} verb groups`;

  const filterTabs: { id: DictionaryFilter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "word", label: `Words (${wordCount})` },
    { id: "grammar", label: `Grammar (${grammarCount})` },
    { id: "verbs", label: `Verb forms (${verbGroups.length})` },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter dictionary">
        {filterTabs.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(tab.id)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                active
                  ? "border-accent bg-accent text-paper"
                  : "border-line bg-surface text-muted hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <SearchBar
        value={query}
        onChange={setQuery}
        resultCount={resultCount}
        totalCount={entries.length}
        idleLabel={idleLabel}
      />

      {showVerbForms ? (
        <VerbForms groups={groups} defaultOpen={searching} />
      ) : null}

      {results.length > 0 ? (
        <ul className="space-y-3">
          {results.map((entry) => (
            <li key={entry.id}>
              <VocabCard entry={entry} />
            </li>
          ))}
        </ul>
      ) : !showVerbForms || groups.length === 0 ? (
        <div role="status" className="px-4 py-16 text-center">
          <SearchX className="mx-auto size-8 text-muted" aria-hidden="true" />
          <h2 className="mt-3 text-sm font-medium text-ink">No matching entries</h2>
          <p className="mt-1 text-sm text-muted">
            Try a kanji, reading, grammar pattern, or part of the English or French meaning.
          </p>
        </div>
      ) : null}
    </div>
  );
}
