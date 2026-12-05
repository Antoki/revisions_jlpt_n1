import type { Metadata } from "next";
import { cookies } from "next/headers";
import { ExamNote } from "@/components/exam-note/ExamNote";
import { NOTE_LOCALE_KEY, type NoteLocale } from "@/lib/exam-note";

export const metadata: Metadata = {
  title: "5-minute note",
  description:
    "A five-minute JLPT N1 brief, in English and French, for just before the exam.",
};

export default async function NotePage() {
  const saved = (await cookies()).get(NOTE_LOCALE_KEY)?.value;
  const locale: NoteLocale = saved === "fr" ? "fr" : "en";

  return <ExamNote initialLocale={locale} />;
}
