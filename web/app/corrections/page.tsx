import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { docHref, getDoc } from "@/lib/catalog";
import { corrections } from "@/lib/data/corrections";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/schema";
import { formatDateFr, pageMeta } from "@/lib/seo";

const DESCRIPTION =
  "Les erreurs du Dossier Simulation corrigées depuis sa mise en ligne : ce qui était écrit, ce qui le remplace, et pourquoi.";

export const metadata = pageMeta({
  title: "Corrections",
  description: DESCRIPTION,
  path: "/corrections",
  image: "/og/corrections",
});

export default function CorrectionsPage() {
  const dates = [...new Set(corrections.map((c) => c.date))].sort().reverse();
  return (
    <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <JsonLd
        data={webPageJsonLd({ title: "Corrections", description: DESCRIPTION, path: "/corrections", dateModified: dates[0] })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Méthode", path: "/methode" },
          { name: "Corrections", path: "/corrections" },
        ])}
      />
      <nav className="text-sm text-muted" aria-label="Fil d'Ariane">
        <Link href="/methode" className="hover:text-ink">
          Méthode
        </Link>
        <span className="mx-2 text-dim">/</span>
        <span className="text-ink">Corrections</span>
      </nav>
      <h1 className="display mt-8 text-4xl text-ink sm:text-5xl">Ce que nous avions écrit de faux</h1>
      <p className="answer-block mt-6 text-lg leading-8 text-muted">
        Un dossier qui vérifie les affirmations des autres doit montrer ses propres erreurs. Voici
        celles qui ont été corrigées depuis la mise en ligne, le {formatDateFr("2026-09-13")}. Les
        fautes de frappe et les simples ajouts n&apos;y figurent pas.
      </p>
      {dates.map((date) => (
        <section key={date} className="mt-12" aria-label={`Corrections du ${formatDateFr(date)}`}>
          <h2 className="font-display text-2xl text-ink">
            <time dateTime={date}>{formatDateFr(date)}</time>
          </h2>
          <ul className="mt-5 grid gap-5">
            {corrections
              .filter((c) => c.date === date)
              .map((c) => (
                <li key={c.title} className="border border-line bg-paper p-5 sm:p-6">
                  <p className={`text-sm ${c.kind === "Erreur" ? "text-bad" : "text-warn"}`}>{c.kind}</p>
                  <h3 className="mt-1 font-display text-xl text-ink">{c.title}</h3>
                  <dl className="mt-4 grid gap-3 text-base leading-7">
                    <div className="grid gap-0.5 sm:grid-cols-[5.5rem_minmax(0,1fr)] sm:gap-4">
                      <dt className="text-sm leading-7 text-dim">Avant</dt>
                      <dd className="text-muted">{c.before}</dd>
                    </div>
                    <div className="grid gap-0.5 sm:grid-cols-[5.5rem_minmax(0,1fr)] sm:gap-4">
                      <dt className="text-sm leading-7 text-dim">Maintenant</dt>
                      <dd className="text-ink">{c.after}</dd>
                    </div>
                    <div className="grid gap-0.5 sm:grid-cols-[5.5rem_minmax(0,1fr)] sm:gap-4">
                      <dt className="text-sm leading-7 text-dim">Pourquoi</dt>
                      <dd className="text-ink-2">{c.why}</dd>
                    </div>
                  </dl>
                  <Link
                    href={docHref(c.doc)}
                    className="mt-4 inline-block text-sm text-brass underline underline-offset-4"
                  >
                    {getDoc(c.doc)?.title}
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
      <p className="mt-12 border-t border-line pt-8 text-base leading-7 text-muted">
        Les 51 affirmations du corpus de départ ont été vérifiées à part, une à une, avant la mise en
        ligne : voir{" "}
        <Link href="/outils/fact-check" className="text-brass underline underline-offset-4">
          leur vérification complète
        </Link>
        .
      </p>
    </main>
  );
}
