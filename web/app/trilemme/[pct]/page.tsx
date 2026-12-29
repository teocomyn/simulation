import Link from "next/link";
import { SharedHypotheses } from "@/components/tools/SharedHypotheses";
import { pageMeta } from "@/lib/seo";
import { SHARE_PCTS, pctLabel } from "@/lib/trilemma";

export const dynamicParams = false;

export function generateStaticParams() {
  return SHARE_PCTS.map((pct) => ({ pct: String(pct) }));
}

export async function generateMetadata({ params }: { params: Promise<{ pct: string }> }) {
  const { pct } = await params;
  const meta = pageMeta({
    title: `Sous ces hypothèses, ${pctLabel(Number(pct))} des esprits seraient simulés`,
    description:
      "Le résultat d'un réglage du trilemme de Bostrom. Ce n'est pas la probabilité que nous soyons simulés. Essayez avec vos propres hypothèses.",
    path: `/trilemme/${pct}`,
    image: `/og/trilemme/${pct}`,
  });
  // Page faite pour être partagée, pas pour les moteurs : l'outil reste la page de référence.
  return { ...meta, alternates: { canonical: "/outils/trilemme" }, robots: { index: false, follow: true } };
}

export default async function SharedTrilemmaPage({ params }: { params: Promise<{ pct: string }> }) {
  const pct = Number((await params).pct);
  return (
    <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <p className="kicker">Résultat partagé</p>
      <h1 className="mt-4 text-ink">
        <span className="display block text-6xl sm:text-8xl">{pctLabel(pct)}</span>
        <span className="mt-4 block font-display text-2xl leading-snug sm:text-3xl">
          des esprits comme les nôtres seraient simulés, sous ces hypothèses
        </span>
      </h1>
      <p className="mt-6 border-l-2 border-brass bg-paper px-5 py-4 text-lg leading-8 text-ink-2">
        Ce n&apos;est pas la probabilité que vous le soyez. L&apos;argument de Bostrom calcule une
        proportion à partir d&apos;hypothèses que personne ne sait vérifier. Changez-les, et le
        résultat passe de presque rien à presque tout.
      </p>
      <SharedHypotheses pct={pct} />
      <p className="mt-10 text-sm text-muted">
        Comprendre le calcul :{" "}
        <Link href="/questions/argument-de-bostrom" className="text-brass underline underline-offset-4">
          que dit vraiment l&apos;argument de Nick Bostrom ?
        </Link>
      </p>
    </main>
  );
}
