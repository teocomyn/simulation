import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { VerdictTag } from "@/components/VerdictTag";
import { asked, askedGroups, askedHref } from "@/lib/data/asked";
import { breadcrumbJsonLd, faqFromAsked } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";

const DESCRIPTION =
  "Probabilité, preuves annoncées, physique quantique, Matrix, Elon Musk : une réponse courte et sourcée à chaque question sur la théorie de la simulation.";

export const metadata = pageMeta({
  title: "Vivons-nous dans une simulation ? Questions et réponses",
  description: DESCRIPTION,
  path: "/questions",
  image: "/og/questions",
});

export default function QuestionsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <JsonLd data={faqFromAsked()} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Questions", path: "/questions" },
        ])}
      />
      <p className="kicker">Questions et réponses</p>
      <h1 className="display mt-3 text-4xl text-ink sm:text-5xl">Vivons-nous dans une simulation&nbsp;?</h1>
      <p className="answer-block mt-5 max-w-3xl text-lg leading-8 text-muted">
        Personne ne le sait, et aucune preuve n&apos;existe dans un sens ou dans l&apos;autre. En
        revanche, on peut dire précisément ce que vaut chaque argument. Voici {asked.length}{" "}
        questions, avec une réponse courte et les sources pour vérifier.
      </p>
      {askedGroups.map((group) => (
        <section key={group} className="mt-14" aria-label={group}>
          <h2 className="font-display text-2xl text-ink">{group}</h2>
          <ul className="mt-5 grid gap-4 md:grid-cols-2">
            {asked
              .filter((q) => q.group === group)
              .map((q) => (
                <li key={q.slug}>
                  <Link href={askedHref(q.slug)} className="surface group flex h-full flex-col p-6">
                    <h3 className="font-display text-xl leading-snug text-ink group-hover:text-brass">{q.question}</h3>
                    <p className="mt-3">
                      <VerdictTag tone={q.tone}>{q.verdict}</VerdictTag>
                    </p>
                    <p className="mt-4 text-sm leading-6 text-muted">{q.answer}</p>
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
      <div className="mt-14 flex flex-wrap gap-3 border-t border-line pt-8">
        <Link href="/theorie-de-la-simulation" className="btn btn-primary">
          L&apos;essentiel en 5 minutes
        </Link>
        <Link href="/synthese" className="btn btn-ghost">
          Lire la synthèse complète
        </Link>
      </div>
    </main>
  );
}
