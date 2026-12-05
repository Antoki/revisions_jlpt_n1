"use client";

import { useSyncExternalStore } from "react";
import {
  getExamNote,
  NOTE_LOCALE_KEY,
  splitNoteText,
  type NoteListItem,
  type NoteLocale,
} from "@/lib/exam-note";

const localeListeners = new Set<() => void>();

function emitLocale() {
  for (const listener of localeListeners) listener();
}

function subscribeLocale(listener: () => void) {
  localeListeners.add(listener);
  return () => localeListeners.delete(listener);
}

function readLocale(): NoteLocale {
  const match = document.cookie.match(
    new RegExp(`(?:^|;\\s*)${NOTE_LOCALE_KEY}=(en|fr)(?:;|$)`),
  );
  return match?.[1] === "fr" ? "fr" : "en";
}

function writeLocale(next: NoteLocale) {
  document.cookie = `${NOTE_LOCALE_KEY}=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
  emitLocale();
}

export function ExamNote({ initialLocale }: { initialLocale: NoteLocale }) {
  const locale = useSyncExternalStore(
    subscribeLocale,
    readLocale,
    () => initialLocale,
  );

  const note = getExamNote(locale);

  return (
    <article lang={locale} className="space-y-5">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{note.title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{note.subtitle}</p>
      </header>

      <label className="block" htmlFor="note-locale">
        <span className="text-xs font-medium tracking-wide text-muted uppercase">
          {note.languageLabel}
        </span>
        <select
          id="note-locale"
          value={locale}
          onChange={(event) =>
            writeLocale(event.target.value === "fr" ? "fr" : "en")
          }
          className="mt-1.5 w-full min-h-12 rounded-xl border border-line bg-surface px-3 text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <option value="en">English</option>
          <option value="fr">Français</option>
        </select>
      </label>

      {note.blocks.map((block) => {
        if (block.type === "patterns") {
          return (
            <section key={block.id} id={block.id} className="space-y-3">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">
                  <RichText text={block.title} />
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  {block.legend}
                </p>
              </div>
              <ul className="space-y-2">
                {block.rows.map((row) => (
                  <li
                    key={row.form}
                    className="rounded-xl border border-line bg-surface px-4 py-3"
                  >
                    <h3 lang="ja" className="text-base font-medium tracking-wide">
                      {row.form}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink">
                      <RichText text={row.meaning} />
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      <RichText text={row.trap} />
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          );
        }

        if (block.type === "keywords") {
          return (
            <section key={block.id} id={block.id} className="space-y-3">
              <h2 className="text-lg font-semibold tracking-tight">
                <RichText text={block.title} />
              </h2>
              <ul className="space-y-2">
                {block.items.map((item) => (
                  <li
                    key={item.term}
                    className="rounded-xl border border-line bg-surface px-4 py-3"
                  >
                    <h3 lang="ja" className="text-base font-medium tracking-wide">
                      {item.term}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink">
                      <RichText text={item.gloss} />
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          );
        }

        return (
          <section key={block.id} id={block.id} className="space-y-3">
            <h2 className="text-lg font-semibold tracking-tight">
              <RichText text={block.title} />
            </h2>
            <NoteList items={block.items} />
          </section>
        );
      })}
    </article>
  );
}

function NoteList({
  items,
  nested = false,
}: {
  items: NoteListItem[];
  nested?: boolean;
}) {
  return (
    <ul className={nested ? "mt-2 space-y-2 border-t border-line pt-2" : "space-y-2"}>
      {items.map((item) => (
        <li
          key={item.text}
          className={
            nested
              ? "text-sm leading-relaxed text-ink"
              : "rounded-xl border border-line bg-surface px-4 py-3 text-sm leading-relaxed text-ink"
          }
        >
          <RichText text={item.text} />
          {item.children ? <NoteList items={item.children} nested /> : null}
        </li>
      ))}
    </ul>
  );
}

function RichText({ text }: { text: string }) {
  return splitNoteText(text).map((part, index) =>
    part.type === "ja" ? (
      <span key={index} lang="ja">
        {part.value}
      </span>
    ) : (
      <span key={index}>{part.value}</span>
    ),
  );
}
