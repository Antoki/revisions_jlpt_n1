import type { VocabularyEntry } from "./types";

export const SESSION_SIZE = 10;
export const MAX_HEARTS = 3;
export const FAIL_WEIGHT_BUMP = 2;

export type CardOutcome = "answering" | "passed" | "failed";

export type CardAttempt = {
  hearts: number;
  readingCorrect: boolean;
  meaningCorrect: boolean;
  status: CardOutcome;
};

export type QuizWeights = Record<number, number>;

const KATAKANA_START = 0x30a1;
const KATAKANA_END = 0x30f6;
const KATAKANA_TO_HIRAGANA = 0x60;

export function toHiragana(value: string): string {
  let result = "";
  for (const char of value) {
    const code = char.charCodeAt(0);
    if (code >= KATAKANA_START && code <= KATAKANA_END) {
      result += String.fromCharCode(code - KATAKANA_TO_HIRAGANA);
    } else {
      result += char;
    }
  }
  return result;
}

export function normalizeReading(value: string): string {
  return toHiragana(value.normalize("NFKC"))
    .replace(/[\s〜~～・]+/g, "")
    .trim();
}

export function stripDiacritics(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "");
}

export function normalizeMeaning(value: string): string {
  return stripDiacritics(value)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[()[\]{}（）]/g, " ")
    .replace(/[/|,;:!?、。·•]/g, " ")
    .replace(/[''`´]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function acceptedMeanings(entry: Pick<VocabularyEntry, "meaning" | "meaningFr">): Set<string> {
  const accepted = new Set<string>();

  for (const source of [entry.meaning, entry.meaningFr]) {
    if (!source?.trim()) continue;

    const full = normalizeMeaning(source);
    if (full) accepted.add(full);

    for (const part of source.split(/[,;、]+|\s\/\s/)) {
      const cleaned = normalizeMeaning(part);
      if (cleaned) {
        accepted.add(cleaned);
        const bareVerb = cleaned.replace(/^to\s+/, "");
        if (bareVerb) accepted.add(bareVerb);
      }

      const withoutParens = normalizeMeaning(part.replace(/\([^)]*\)/g, " "));
      if (withoutParens) {
        accepted.add(withoutParens);
        const bareWithoutParens = withoutParens.replace(/^to\s+/, "");
        if (bareWithoutParens) accepted.add(bareWithoutParens);
      }
    }

    for (const match of source.matchAll(/\(([^)]+)\)/g)) {
      const inner = normalizeMeaning(match[1]);
      if (inner) accepted.add(inner);
    }
  }

  return accepted;
}

export function isReadingCorrect(input: string, kana: string): boolean {
  const guess = normalizeReading(input);
  const expected = normalizeReading(kana);
  return guess.length > 0 && guess === expected;
}

/**
 * A gloss scores 1 when it matches a stored meaning. Partial and paraphrased
 * answers score lower. At 0.85, the answer is still supported by the gloss:
 * what the learner wrote lines up with it, and the informative words are covered.
 * "a clue" passes for "a clue that it might be yours"; "abandon" does not pass
 * for "abandonment".
 */
export const MEANING_SIMILARITY_THRESHOLD = 0.85;

const STOPWORDS = new Set([
  "a",
  "an",
  "the",
  "to",
  "of",
  "for",
  "and",
  "or",
  "but",
  "that",
  "it",
  "its",
  "be",
  "is",
  "are",
  "was",
  "were",
  "been",
  "being",
  "as",
  "this",
  "these",
  "those",
  "you",
  "my",
  "me",
  "we",
  "our",
  "they",
  "them",
  "if",
  "than",
  "then",
  "so",
  "about",
  "between",
  "among",
  "through",
  "per",
  "via",
  "one",
  "ones",
  "two",
  "three",
  "le",
  "la",
  "les",
  "un",
  "une",
  "des",
  "de",
  "du",
  "et",
  "ou",
  "que",
  "qui",
  "dont",
  "dans",
  "sur",
  "sous",
  "pour",
  "avec",
  "par",
  "en",
  "au",
  "aux",
  "ce",
  "cet",
  "cette",
  "ces",
  "mon",
  "ma",
  "mes",
  "ton",
  "ta",
  "tes",
  "son",
  "sa",
  "ses",
  "ne",
  "pas",
  "est",
  "etre",
  "sont",
  "se",
  "ca",
  "cela",
  "moi",
  "toi",
  "il",
  "elle",
  "on",
  "nous",
  "vous",
  "ils",
  "elles",
  "je",
  "tu",
  "mais",
  "donc",
  "car",
  "ni",
  "chez",
  "vers",
  "quand",
  "si",
]);

const LIGHT_WORDS = new Set([
  "have",
  "has",
  "had",
  "having",
  "do",
  "does",
  "did",
  "doing",
  "done",
  "something",
  "someone",
  "somebody",
  "anything",
  "anyone",
  "everything",
  "everyone",
  "often",
  "usually",
  "really",
  "very",
  "also",
  "please",
  "could",
  "would",
  "should",
  "can",
  "may",
  "well",
  "quelque",
  "chose",
  "choses",
  "avoir",
  "fais",
  "fait",
  "bien",
]);

const GENERIC_WORDS = new Set([
  "without",
  "out",
  "up",
  "down",
  "off",
  "away",
  "even",
  "also",
  "just",
  "still",
  "already",
  "always",
  "never",
  "ever",
  "order",
  "way",
  "thing",
  "things",
  "get",
  "gets",
  "got",
  "do",
  "does",
  "did",
  "done",
  "make",
  "makes",
  "come",
  "go",
  "let",
  "like",
  "time",
  "people",
  "person",
  "any",
  "some",
  "other",
  "more",
  "most",
  "such",
  "same",
  "own",
  "bien",
  "when",
  "while",
  "where",
  "what",
  "who",
  "whom",
  "whose",
  "how",
  "yours",
  "your",
  "their",
  "his",
  "her",
  "ours",
  "mine",
  "theirs",
  "hers",
]);

const WEAK_WORDS = new Set([
  "might",
  "using",
  "used",
  "in",
  "on",
  "at",
  "with",
  "by",
  "from",
  "into",
]);

const VOWELS = new Set(["a", "e", "i", "o", "u", "y"]);

function stemToken(token: string): string {
  if (token.length > 5 && token.endsWith("ies")) return `${token.slice(0, -3)}y`;
  if (token.length > 5 && token.endsWith("ing")) {
    const base = token.slice(0, -3);
    if (LIGHT_WORDS.has(base) || GENERIC_WORDS.has(base)) return base;
    if (LIGHT_WORDS.has(`${base}e`) || GENERIC_WORDS.has(`${base}e`)) return `${base}e`;
  }
  if (token.length > 3 && token.endsWith("s") && !token.endsWith("ss")) {
    const base = token.slice(0, -1);
    if (base.length >= 3) return base;
  }
  return token;
}

function tokenVariants(token: string): string[] {
  const stemmed = stemToken(token);
  return stemmed === token ? [token] : [token, stemmed];
}

function levenshtein(left: string, right: string): number {
  if (left === right) return 0;
  if (left.length === 0) return right.length;
  if (right.length === 0) return left.length;

  let previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  let current = new Array<number>(right.length + 1);

  for (let i = 1; i <= left.length; i += 1) {
    current[0] = i;
    const leftChar = left[i - 1];
    for (let j = 1; j <= right.length; j += 1) {
      const cost = leftChar === right[j - 1] ? 0 : 1;
      current[j] = Math.min(
        current[j - 1] + 1,
        previous[j] + 1,
        previous[j - 1] + cost,
      );
    }
    [previous, current] = [current, previous];
  }

  return previous[right.length];
}

function isVowelEdit(left: string, right: string): boolean {
  if (left.length === right.length) {
    let differences = 0;
    for (let index = 0; index < left.length; index += 1) {
      if (left[index] === right[index]) continue;
      if (!VOWELS.has(left[index]) || !VOWELS.has(right[index])) return false;
      differences += 1;
    }
    return differences === 1;
  }

  const shorter = left.length < right.length ? left : right;
  const longer = left.length < right.length ? right : left;
  let shortIndex = 0;
  let longIndex = 0;
  let extra = "";

  while (shortIndex < shorter.length && longIndex < longer.length) {
    if (shorter[shortIndex] === longer[longIndex]) {
      shortIndex += 1;
      longIndex += 1;
      continue;
    }
    if (extra) return false;
    extra = longer[longIndex];
    longIndex += 1;
  }

  if (!extra && longIndex < longer.length) extra = longer[longIndex];
  return extra === "e";
}

function tokensLooselyEqual(left: string, right: string): boolean {
  const leftVariants = tokenVariants(left);
  const rightVariants = tokenVariants(right);

  for (const leftVariant of leftVariants) {
    for (const rightVariant of rightVariants) {
      if (leftVariant === rightVariant && leftVariant.length >= 3) return true;

      const shorter = Math.min(leftVariant.length, rightVariant.length);
      const longer = Math.max(leftVariant.length, rightVariant.length);
      if (shorter < 4 || longer - shorter > 1) continue;
      if (leftVariant.slice(0, 3) !== rightVariant.slice(0, 3)) continue;
      if (levenshtein(leftVariant, rightVariant) !== 1) continue;
      if (shorter >= 6 || isVowelEdit(leftVariant, rightVariant)) return true;
    }
  }

  return false;
}

function rawTokens(normalized: string): string[] {
  return normalized.split(/[^a-z0-9]+/).filter((token) => token.length > 1);
}

function isListedToken(token: string, list: Set<string>): boolean {
  return list.has(token) || list.has(stemToken(token));
}

function contentTokens(normalized: string): string[] {
  return rawTokens(normalized).filter(
    (token) =>
      !isListedToken(token, STOPWORDS) &&
      !isListedToken(token, LIGHT_WORDS) &&
      !isListedToken(token, GENERIC_WORDS),
  );
}

function tokenWeight(token: string): number {
  return isListedToken(token, WEAK_WORDS) ? 1 : 2;
}

function tokenOverlapScore(guess: string, candidate: string): number {
  const left = contentTokens(guess);
  const right = contentTokens(candidate);
  if (left.length === 0 || right.length === 0) return 0;

  const used = new Set<number>();
  let matchedGuess = 0;
  let matchedExpected = 0;

  for (const token of left) {
    let bestIndex = -1;
    let bestRank = 0;
    for (let index = 0; index < right.length; index += 1) {
      if (used.has(index)) continue;
      const exact = tokenVariants(token).some((variant) =>
        tokenVariants(right[index]).includes(variant),
      );
      const rank = exact ? 2 : tokensLooselyEqual(token, right[index]) ? 1 : 0;
      if (rank > bestRank) {
        bestRank = rank;
        bestIndex = index;
      }
    }

    if (bestIndex < 0) continue;
    used.add(bestIndex);
    matchedGuess += tokenWeight(token);
    matchedExpected += tokenWeight(right[bestIndex]);
  }

  const guessWeight = left.reduce((sum, token) => sum + tokenWeight(token), 0);
  const expectedWeight = right.reduce((sum, token) => sum + tokenWeight(token), 0);
  if (guessWeight === 0 || expectedWeight === 0 || matchedGuess === 0) return 0;

  const precision = matchedGuess / guessWeight;
  const recall = matchedExpected / expectedWeight;
  return Math.round((0.6 * precision + 0.4 * recall) * 1000) / 1000;
}

function spellingSimilarity(guess: string, candidate: string): number {
  const left = rawTokens(guess).join("");
  const right = rawTokens(candidate).join("");
  const shorter = Math.min(left.length, right.length);
  const longer = Math.max(left.length, right.length);
  if (shorter < 6 || longer === 0 || shorter / longer < 0.8) return 0;
  const ratio = 1 - levenshtein(left, right) / longer;
  if (ratio < 0.88) return 0;
  return Math.round(ratio * 1000) / 1000;
}

function phraseSimilarity(guess: string, candidate: string): number {
  if (guess === candidate) return 1;
  if (contentTokens(guess).length === 0 || contentTokens(candidate).length === 0) return 0;
  return Math.max(
    tokenOverlapScore(guess, candidate),
    spellingSimilarity(guess, candidate),
  );
}

export function meaningSimilarity(
  input: string,
  entry: Pick<VocabularyEntry, "meaning" | "meaningFr">,
): number {
  const guess = normalizeMeaning(input);
  if (!guess) return 0;

  let best = 0;
  for (const candidate of acceptedMeanings(entry)) {
    best = Math.max(best, phraseSimilarity(guess, candidate));
    if (best >= 1) return 1;
  }
  return best;
}

export function isMeaningCorrect(
  input: string,
  entry: Pick<VocabularyEntry, "meaning" | "meaningFr">,
): boolean {
  const guess = normalizeMeaning(input);
  if (!guess) return false;
  if (acceptedMeanings(entry).has(guess)) return true;
  return meaningSimilarity(input, entry) >= MEANING_SIMILARITY_THRESHOLD;
}

export function initialAttempt(): CardAttempt {
  return {
    hearts: MAX_HEARTS,
    readingCorrect: false,
    meaningCorrect: false,
    status: "answering",
  };
}

export function applyCheck(
  attempt: CardAttempt,
  entry: Pick<VocabularyEntry, "kana" | "meaning" | "meaningFr">,
  reading: string,
  meaning: string,
): CardAttempt {
  if (attempt.status !== "answering") {
    return attempt;
  }

  const readingCorrect =
    attempt.readingCorrect || isReadingCorrect(reading, entry.kana);
  const meaningCorrect =
    attempt.meaningCorrect || isMeaningCorrect(meaning, entry);

  if (readingCorrect && meaningCorrect) {
    return {
      ...attempt,
      readingCorrect,
      meaningCorrect,
      status: "passed",
    };
  }

  const hearts = attempt.hearts - 1;
  return {
    ...attempt,
    readingCorrect,
    meaningCorrect,
    hearts,
    status: hearts <= 0 ? "failed" : "answering",
  };
}

export function weightFor(weights: QuizWeights, id: number): number {
  const value = weights[id];
  return Number.isFinite(value) && value > 0 ? value : 1;
}

export function recordOutcome(
  weights: QuizWeights,
  id: number,
  passed: boolean,
): QuizWeights {
  const current = weightFor(weights, id);
  const next = passed
    ? Math.max(1, current - 1)
    : current + FAIL_WEIGHT_BUMP;

  if (next === 1) {
    const rest = { ...weights };
    delete rest[id];
    return rest;
  }

  return { ...weights, [id]: next };
}

export function pickWeightedBatch<T extends { id: number }>(
  entries: T[],
  weights: QuizWeights,
  size: number = SESSION_SIZE,
  random: () => number = Math.random,
): T[] {
  const pool = entries.map((entry) => ({
    entry,
    weight: weightFor(weights, entry.id),
  }));
  const selected: T[] = [];
  const count = Math.min(size, pool.length);

  while (selected.length < count && pool.length > 0) {
    const total = pool.reduce((sum, item) => sum + item.weight, 0);
    let ticket = random() * total;

    let index = pool.length - 1;
    for (let i = 0; i < pool.length; i += 1) {
      ticket -= pool[i].weight;
      if (ticket <= 0) {
        index = i;
        break;
      }
    }

    selected.push(pool[index].entry);
    pool.splice(index, 1);
  }

  return selected;
}
