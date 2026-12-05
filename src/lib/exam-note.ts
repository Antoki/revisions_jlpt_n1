export const NOTE_LOCALES = ["en", "fr"] as const;

export type NoteLocale = (typeof NOTE_LOCALES)[number];

export const NOTE_LOCALE_KEY = "jlpt-note-locale";

export type NoteListItem = {
  text: string;
  children?: NoteListItem[];
};

export type NoteBlock =
  | {
      type: "patterns";
      id: string;
      title: string;
      legend: string;
      rows: { form: string; meaning: string; trap: string }[];
    }
  | {
      type: "keywords";
      id: string;
      title: string;
      items: { term: string; gloss: string }[];
    }
  | {
      type: "list";
      id: string;
      title: string;
      items: NoteListItem[];
    };

export type ExamNoteCopy = {
  title: string;
  subtitle: string;
  languageLabel: string;
  blocks: NoteBlock[];
};

export type NoteTextPart = { type: "text" | "ja"; value: string };

const JA_MARK = /\{ja\}([\s\S]*?)\{\/ja\}/g;

export function splitNoteText(text: string): NoteTextPart[] {
  const parts: NoteTextPart[] = [];
  let last = 0;

  for (const match of text.matchAll(JA_MARK)) {
    const index = match.index ?? 0;
    if (index > last) {
      parts.push({ type: "text", value: text.slice(last, index) });
    }
    parts.push({ type: "ja", value: match[1] ?? "" });
    last = index + match[0].length;
  }

  if (last < text.length) {
    parts.push({ type: "text", value: text.slice(last) });
  }

  if (parts.length === 0) {
    parts.push({ type: "text", value: text });
  }

  return parts;
}

const notes: Record<NoteLocale, ExamNoteCopy> = {
  en: {
    title: "5-minute note",
    subtitle: "The TLDR for just before the exam.",
    languageLabel: "Language",
    blocks: [
      {
        type: "patterns",
        id: "patterns",
        title: "1. Classic N1 forms that look alike (and trap you)",
        legend: "Exact meaning first. The line under it is the trap.",
        rows: [
          {
            form: "〜をよそに",
            meaning: "Without concern for",
            trap: "Ex: {ja}親（おや）の心配（しんぱい）をよそに{/ja} (despite the worry)",
          },
          {
            form: "〜を皮切り（かわきり）に",
            meaning: "Starting with",
            trap: "Sets off a series of events",
          },
          {
            form: "〜を限り（かぎり）に",
            meaning: "Up through [a date], then it is over",
            trap: "Marks a definitive end (≠ {ja}境（さかい）に{/ja} = a turning point)",
          },
          {
            form: "〜を余儀（よぎ）なくされる",
            meaning: "To be forced to",
            trap: "Always something you undergo; negative or formal context",
          },
          {
            form: "〜ずにはおかない",
            meaning: "Cannot fail to / bound to",
            trap: "Ex: {ja}感動（かんどう）させずにはおかない{/ja} (sure to move you)",
          },
          {
            form: "〜ずにはすまない",
            meaning: "Cannot get away without",
            trap: "A social or moral obligation (apologize, pay…)",
          },
          {
            form: "〜かたわら",
            meaning: "While also doing (in parallel)",
            trap: "A main activity plus a regular side activity",
          },
          {
            form: "〜かたがた",
            meaning: "While taking the opportunity to",
            trap: "Very formal ({ja}お礼（れい）かたがた伺う（うかがう）{/ja})",
          },
          {
            form: "〜まじき",
            meaning: "Unworthy of",
            trap: "Preceded by a status ({ja}教師（きょうし）にあるまじき行為（こうい）{/ja})",
          },
          {
            form: "〜べく / 〜べくもない",
            meaning: "In order to / no way to",
            trap: "{ja}勝つ（かつ）べく努力（どりょく）する{/ja} vs {ja}知る（しる）べくもない{/ja}",
          },
          {
            form: "〜きらいがある",
            meaning: "To have a tendency to",
            trap: "Always negative (a flaw, a bias)",
          },
          {
            form: "〜んばかりに",
            meaning: "To the point of almost…",
            trap: "A visual exaggeration ({ja}泣かん（なかん）ばかりに{/ja})",
          },
          {
            form: "〜そばから",
            meaning: "No sooner done than…",
            trap: "Always frustrating ({ja}覚える（おぼえる）そばから忘れる（わすれる）{/ja})",
          },
          {
            form: "〜かねる / 〜かねない",
            meaning: "Hard to / quite likely to",
            trap: "{ja}分かり（わかり）かねます{/ja} (polite) vs {ja}事故（じこ）になりかねない{/ja} (danger)",
          },
        ],
      },
      {
        type: "keywords",
        id: "keywords",
        title: "2. The 6 keywords that reverse a sentence",
        items: [
          {
            term: "あながち〜ない",
            gloss: "not entirely false / not necessarily… (trap: this is NOT a total negation)",
          },
          {
            term: "まんざら〜ない",
            gloss: "not so bad / quietly pleased deep down (ex: {ja}まんざらでもない顔（かお）{/ja} = a secretly delighted look)",
          },
          {
            term: "一概（いちがい）に〜ない",
            gloss: "you cannot generalize (the favorite correct answer in {ja}読解（どっかい）{/ja})",
          },
          {
            term: "強いて（しいて）言えば（いえば）",
            gloss: "if I really had to choose / at a pinch",
          },
          {
            term: "おぼつかない",
            gloss: "uncertain, unsteady, in jeopardy (ex: {ja}開催（かいさい）がおぼつかない{/ja})",
          },
          {
            term: "〜に越した（こした）ことはない",
            gloss: "nothing better than… (preferable, out of caution)",
          },
        ],
      },
      {
        type: "list",
        id: "reading",
        title: "3. Reading hacks ({ja}読解（どっかい）{/ja}): the free points",
        items: [
          {
            text: "Time budget: Do not spend more than 30–35 min on Vocabulary + Grammar (out of the 110 min).",
          },
          {
            text: "Lock in the information search ({ja}情報検索（じょうほうけんさく）{/ja} — the very last exercise): Read the question and the character’s criteria first, then eliminate in the table.",
          },
          {
            text: "Throw out the absolutes: Choices containing {ja}必ず（かならず）、すべて、まったく、～しかない、～だけ{/ja} are almost always wrong. Nuanced choices ({ja}～傾向（けいこう）がある、～可能性（かのうせい）がある、～とも言える（ともいえる）{/ja}) win very often.",
          },
          {
            text: "Where the answer hides:",
            children: [
              {
                text: "The author’s view comes right after the pivots: {ja}しかし、ところが、むしろ、一方で（いっぽうで）、にもかかわらず{/ja}.",
              },
              {
                text: "For an underlined sentence ({ja}下線部（かせんぶ）{/ja}), the answer is almost always the rephrase just before or just after ({ja}つまり、すなわち、言い換えれば（いいかえれば）{/ja}).",
              },
            ],
          },
          {
            text: "Comparative texts (A vs B): Read the question first so you know whether it asks for a similarity or a difference, and spot each author’s stance verbs.",
          },
        ],
      },
      {
        type: "list",
        id: "listening",
        title: "4. Listening hacks ({ja}聴解（ちょうかい）{/ja}): avoid careless lost points",
        items: [
          {
            text: "Immediate action ({ja}問題（もんだい）1{/ja}): Nearly all 4 options are mentioned. The trap is the one offered first; the right answer comes after {ja}ただ、でも、まずは、とりあえず{/ja} (what to do right away).",
          },
          {
            text: "Quick responses ({ja}問題（もんだい）4{/ja}) — keigo reflex: In one second, check who does the action.",
            children: [
              {
                text: "Me (humble): {ja}お/ご〜する、いただく、いたす、伺う（うかがう）、拝見（はいけん）する、申し上げる（もうしあげる）{/ja}",
              },
              {
                text: "The other person (honorific): {ja}お/ご〜になる、なさる、いらっしゃる、おっしゃる、ご覧（ごらん）になる{/ja}",
              },
              {
                text: "Classic: {ja}〜させていただけますか{/ja} = “May I do X?” (I am the one acting).",
              },
            ],
          },
          {
            text: "Last long exercise ({ja}問題（もんだい）5{/ja}): Take ultra-short notes (1, 2, 3, 4 with ✓ / ✗ on the criteria) as soon as they present the options.",
          },
        ],
      },
    ],
  },
  fr: {
    title: "Fiche 5 minutes",
    subtitle: "L’essentiel juste avant l’examen.",
    languageLabel: "Langue",
    blocks: [
      {
        type: "patterns",
        id: "patterns",
        title: "1. Les classiques N1 qui se ressemblent (et piègent)",
        legend: "Le sens exact d’abord. La ligne en dessous est le piège.",
        rows: [
          {
            form: "〜をよそに",
            meaning: "Sans se soucier de",
            trap: "Ex : {ja}親（おや）の心配（しんぱい）をよそに{/ja} (malgré l’inquiétude)",
          },
          {
            form: "〜を皮切り（かわきり）に",
            meaning: "À commencer par",
            trap: "Déclenche une série d’événements",
          },
          {
            form: "〜を限り（かぎり）に",
            meaning: "Jusqu’à [date] inclus, puis fini",
            trap: "Marque une fin définitive (≠ {ja}境（さかい）に{/ja} = tournant)",
          },
          {
            form: "〜を余儀（よぎ）なくされる",
            meaning: "Être contraint de",
            trap: "Toujours subi, contexte négatif/formel",
          },
          {
            form: "〜ずにはおかない",
            meaning: "Ne peut manquer de / forcément",
            trap: "Ex : {ja}感動（かんどう）させずにはおかない{/ja} (émeut à coup sûr)",
          },
          {
            form: "〜ずにはすまない",
            meaning: "Ne peut s’en tirer sans",
            trap: "Obligation sociale/morale (s’excuser, payer…)",
          },
          {
            form: "〜かたわら",
            meaning: "Tout en faisant (en parallèle)",
            trap: "Activité principale + activité secondaire régulière",
          },
          {
            form: "〜かたがた",
            meaning: "En profitant de l’occasion pour",
            trap: "Très formel ({ja}お礼（れい）かたがた伺う（うかがう）{/ja})",
          },
          {
            form: "〜まじき",
            meaning: "Indigne de",
            trap: "Précédé d’un statut ({ja}教師（きょうし）にあるまじき行為（こうい）{/ja})",
          },
          {
            form: "〜べく / 〜べくもない",
            meaning: "Afin de / Impossible de",
            trap: "{ja}勝つ（かつ）べく努力（どりょく）する{/ja} vs {ja}知る（しる）べくもない{/ja}",
          },
          {
            form: "〜きらいがある",
            meaning: "Avoir la tendance à",
            trap: "Toujours négatif (défaut, biais)",
          },
          {
            form: "〜んばかりに",
            meaning: "Au point de presque…",
            trap: "Exagération visuelle ({ja}泣かん（なかん）ばかりに{/ja})",
          },
          {
            form: "〜そばから",
            meaning: "À peine fait que déjà…",
            trap: "Toujours frustrant ({ja}覚える（おぼえる）そばから忘れる（わすれる）{/ja})",
          },
          {
            form: "〜かねる / 〜かねない",
            meaning: "Difficile de / Risque bien de",
            trap: "{ja}分かり（わかり）かねます{/ja} (poli) vs {ja}事故（じこ）になりかねない{/ja} (danger)",
          },
        ],
      },
      {
        type: "keywords",
        id: "keywords",
        title: "2. Les 6 mots-clés qui inversent le sens d’une phrase",
        items: [
          {
            term: "あながち〜ない",
            gloss: "pas entièrement faux / pas nécessairement… (piège : ce n’est PAS une négation totale)",
          },
          {
            term: "まんざら〜ない",
            gloss: "pas si mal / plutôt content au fond (ex : {ja}まんざらでもない顔（かお）{/ja} = l’air secrètement ravi)",
          },
          {
            term: "一概（いちがい）に〜ない",
            gloss: "on ne peut pas généraliser (favori absolu des bonnes réponses en {ja}読解（どっかい）{/ja})",
          },
          {
            term: "強いて（しいて）言えば（いえば）",
            gloss: "si je devais vraiment choisir / à la rigueur",
          },
          {
            term: "おぼつかない",
            gloss: "incertain, mal assuré, compromis (ex : {ja}開催（かいさい）がおぼつかない{/ja})",
          },
          {
            term: "〜に越した（こした）ことはない",
            gloss: "rien de mieux que… (préférable par prudence)",
          },
        ],
      },
      {
        type: "list",
        id: "reading",
        title:
          "3. Hacks {ja}読解（どっかい）{/ja} (Lecture) : les points gratuits",
        items: [
          {
            text: "Budget temps : Ne passe pas plus de 30–35 min sur Vocabulaire + Grammaire (sur les 110 min).",
          },
          {
            text: "Sécurise la recherche d’infos ({ja}情報検索（じょうほうけんさく）{/ja} — tout dernier exo) : Lis d’abord la question et les critères du personnage, puis élimine dans le tableau.",
          },
          {
            text: "Élimine les absolus : Les choix contenant {ja}必ず（かならず）、すべて、まったく、～しかない、～だけ{/ja} sont presque toujours faux. Les choix nuancés ({ja}～傾向（けいこう）がある、～可能性（かのうせい）がある、～とも言える（ともいえる）{/ja}) gagnent très souvent.",
          },
          {
            text: "Où se cache la réponse :",
            children: [
              {
                text: "L’avis de l’auteur arrive juste après les pivots : {ja}しかし、ところが、むしろ、一方で（いっぽうで）、にもかかわらず{/ja}.",
              },
              {
                text: "Pour une phrase soulignée ({ja}下線部（かせんぶ）{/ja}), la réponse est presque toujours dans la reformulation juste avant ou juste après ({ja}つまり、すなわち、言い換えれば（いいかえれば）{/ja}).",
              },
            ],
          },
          {
            text: "Textes comparatifs (A vs B) : Lis la question avant pour savoir si on te demande un point commun ou une différence, et repère les verbes de position de chaque auteur.",
          },
        ],
      },
      {
        type: "list",
        id: "listening",
        title:
          "4. Hacks {ja}聴解（ちょうかい）{/ja} (Écoute) : éviter les pertes bêtes",
        items: [
          {
            text: "L’action immédiate ({ja}問題（もんだい）1{/ja}) : Les 4 options sont presque toutes mentionnées. L’option piège est celle proposée en premier ; la bonne réponse arrive après {ja}ただ、でも、まずは、とりあえず{/ja} (ce qu’il faut faire tout de suite).",
          },
          {
            text: "Réponses rapides ({ja}問題（もんだい）4{/ja}) — réflexe Keigo : Vérifie en une seconde qui fait l’action.",
            children: [
              {
                text: "Moi (humble) : {ja}お/ご〜する、いただく、いたす、伺う（うかがう）、拝見（はいけん）する、申し上げる（もうしあげる）{/ja}",
              },
              {
                text: "L’autre (honorifique) : {ja}お/ご〜になる、なさる、いらっしゃる、おっしゃる、ご覧（ごらん）になる{/ja}",
              },
              {
                text: "Classique : {ja}〜させていただけますか{/ja} = « Puis-je faire X ? » (c’est moi qui agis).",
              },
            ],
          },
          {
            text: "Dernier exercice long ({ja}問題（もんだい）5{/ja}) : Prends des notes ultra-courtes (1, 2, 3, 4 avec ✓ / ✗ sur les critères) dès qu’ils présentent les options.",
          },
        ],
      },
    ],
  },
};

export function getExamNote(locale: NoteLocale): ExamNoteCopy {
  return notes[locale];
}
