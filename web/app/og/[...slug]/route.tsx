import { docs, getDoc, getSection } from "@/lib/catalog";
import { asked, getAsked } from "@/lib/data/asked";
import { ogCard, type OgCard } from "@/lib/og-card";
import { SHARE_PCTS, pctLabel } from "@/lib/trilemma";

export const dynamic = "force-static";
export const dynamicParams = false;

/** Cartes des pages qui ne sont ni un texte, ni une question, ni un résultat. */
const PAGES: Record<string, OgCard> = {
  "theorie-de-la-simulation": {
    kicker: "L'essentiel",
    title: "La théorie de la simulation : ce qui tient, ce qui ne tient pas",
    body: "Une idée sérieuse, aucune preuve, et une question que presque personne ne pose.",
  },
  questions: {
    kicker: "Questions et réponses",
    title: "Vivons-nous dans une simulation ?",
    body: `${asked.length} questions, une réponse courte à chacune, et les sources pour vérifier.`,
  },
  corrections: {
    kicker: "Méthode",
    title: "Ce que nous avions écrit de faux",
    body: "Chaque erreur corrigée depuis la mise en ligne, avec la version d'avant et celle d'après.",
  },
};

export function generateStaticParams() {
  return [
    ...docs.map((d) => d.slug),
    ...asked.map((q) => `questions/${q.slug}`),
    ...SHARE_PCTS.map((pct) => `trilemme/${pct}`),
    ...Object.keys(PAGES),
  ].map((slug) => ({ slug: slug.split("/") }));
}

function cardFor(slug: string): OgCard | null {
  if (PAGES[slug]) return PAGES[slug];

  if (slug.startsWith("questions/")) {
    const question = getAsked(slug.slice("questions/".length));
    if (!question) return null;
    return {
      kicker: "Question",
      title: question.question,
      verdict: { label: question.verdict, tone: question.tone },
      body: "",
    };
  }

  if (slug.startsWith("trilemme/")) {
    const pct = Number(slug.slice("trilemme/".length));
    if (!SHARE_PCTS.includes(pct)) return null;
    return {
      kicker: "Laboratoire du trilemme",
      figure: pctLabel(pct),
      title: "des esprits comme les nôtres seraient simulés, sous ces hypothèses",
      body: "Ce n'est pas la probabilité que vous le soyez. Et avec les vôtres ?",
    };
  }

  const doc = getDoc(slug);
  if (!doc) return null;
  const section = getSection(doc.section);
  return {
    kicker: `${section?.number ?? ""} · ${section?.title ?? ""}`,
    corner: doc.starred ? "Texte pivot" : "",
    title: doc.title,
    body: doc.thesis,
  };
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const card = cardFor(slug.join("/"));
  if (!card) return new Response("Not found", { status: 404 });
  return ogCard(card);
}
