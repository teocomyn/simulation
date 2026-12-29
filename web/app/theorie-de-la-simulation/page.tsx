import Link from "next/link";
import type { ReactNode } from "react";
import { CopyLink } from "@/components/CopyLink";
import { JsonLd } from "@/components/JsonLd";
import { VerdictTag } from "@/components/VerdictTag";
import { docHref, getDoc } from "@/lib/catalog";
import { frenchSpacing } from "@/lib/copy";
import { asked, askedGroups, askedHref } from "@/lib/data/asked";
import { latestUpdate } from "@/lib/dates";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/schema";
import { formatDateFr, pageMeta } from "@/lib/seo";

const PATH = "/theorie-de-la-simulation";
const TITLE = "La théorie de la simulation, sans croire ni se moquer";
const DESCRIPTION =
  "La théorie de la simulation expliquée simplement : l'argument de Bostrom, les preuves annoncées, la probabilité réelle et ce que la science en dit.";

export const metadata = pageMeta({
  title: "Théorie de la simulation : ce qui tient, ce qui ne tient pas",
  description: DESCRIPTION,
  path: PATH,
  type: "article",
  image: "/og/theorie-de-la-simulation",
});

/** Textes du corpus sur lesquels cette page s'appuie. Elle n'ajoute aucune affirmation. */
const SOURCES = [
  "synthese",
  "argument/trilemme-bostrom",
  "argument/probabilite",
  "physique/arguments-populaires",
  "physique/arguments-contre",
  "physique/signatures-testables",
  "conscience/probleme-difficile",
  "ethique/si-c-etait-vrai",
];

const STEPS = [
  {
    title: "Le monde est-il fait de calcul ou d'information ?",
    body: "Une vraie question de physique, encore ouverte.",
  },
  {
    title: "Quelqu'un l'a-t-il fabriqué ?",
    body: "Une question distincte. Répondre oui à la première ne répond pas à celle-ci.",
  },
  {
    title: "Ce quelqu'un peut-il intervenir ?",
    body: "Une idée venue surtout de la fiction. Rien de tel n'a été observé.",
  },
  {
    title: "Qu'est-ce que cela changerait ?",
    body: "Beaucoup moins qu'on ne croit : ce que nous vivons resterait réel.",
  },
];

const CLAIMS: { claim: string; verdict: string; tone: "good" | "warn" | "bad"; slug: string }[] = [
  { claim: "L'argument de Bostrom est logiquement valide", verdict: "Oui, sous conditions", tone: "good", slug: "argument-de-bostrom" },
  { claim: "Une expérience pourrait trouver un indice", verdict: "Une seule tentée, négative", tone: "warn", slug: "prouver-que-nous-ne-sommes-pas-simules" },
  { claim: "Nous avons 50 % de chances d'être simulés", verdict: "Chiffre mal compris", tone: "warn", slug: "probabilite-de-vivre-dans-une-simulation" },
  { claim: "La physique quantique le montre", verdict: "Faux", tone: "bad", slug: "physique-quantique-et-simulation" },
  { claim: "Un scientifique l'a prouvé", verdict: "Non, travaux contestés", tone: "bad", slug: "un-scientifique-a-prouve-la-simulation" },
  { claim: "Des physiciens ont prouvé le contraire", verdict: "Non plus", tone: "bad", slug: "des-physiciens-ont-prouve-le-contraire" },
];

function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="text-brass underline underline-offset-4">
      {children}
    </Link>
  );
}

export default function TheoriePage() {
  const sourceDocs = SOURCES.map(getDoc).filter((d) => d !== undefined);
  const updated = latestUpdate(sourceDocs);

  return (
    <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <JsonLd
        data={articleJsonLd({
          title: "Théorie de la simulation : ce qui tient, ce qui ne tient pas",
          description: DESCRIPTION,
          path: PATH,
          dateModified: updated,
          citations: sourceDocs.map((d) => docHref(d.slug)),
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Théorie de la simulation", path: PATH },
        ])}
      />
      <p className="kicker">L&apos;essentiel en 5 minutes</p>
      <h1 className="display mt-4 text-4xl text-ink sm:text-5xl">{TITLE}</h1>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        <p className="text-sm text-muted">
          <time dateTime={updated}>Mis à jour le {formatDateFr(updated)}</time>
        </p>
        <CopyLink path={PATH} />
      </div>

      <div className="answer-block mt-6 border-l-2 border-brass bg-paper px-5 py-5 text-lg leading-8 text-ink">
        <p>
          La théorie de la simulation est l&apos;idée que notre univers serait calculé par un système
          extérieur, comme un programme. Aucune observation ne la confirme, aucune ne la réfute, et
          personne ne sait en calculer la probabilité.
        </p>
        <p className="mt-4">
          L&apos;obstacle principal n&apos;est pas la puissance des ordinateurs. C&apos;est que
          personne ne sait si un calcul peut ressentir quelque chose.
        </p>
      </div>

      <div className="prose-dossier mt-12">
        <h2 id="mot">Théorie, hypothèse ou argument&nbsp;?</h2>
        <p>
          On dit souvent «&nbsp;théorie de la simulation&nbsp;». En science, une théorie est une explication
          testée à de nombreuses reprises, comme la relativité. Ce n&apos;est pas le cas ici. Le terme
          juste est <strong>hypothèse de simulation</strong>, et c&apos;est celui que ce dossier
          emploie.
        </p>
        <p>
          L&apos;<strong>argument de la simulation</strong> est encore autre chose&nbsp;: le raisonnement
          publié par le philosophe Nick Bostrom en 2003. Il ne dit pas que nous sommes simulés.
        </p>

        <h2 id="bostrom">Ce que dit Nick Bostrom</h2>
        <p>Selon lui, au moins une de ces trois propositions est vraie&nbsp;:</p>
        <ol>
          <li>presque aucune civilisation n&apos;atteint un stade technologique très avancé&nbsp;;</li>
          <li>celles qui l&apos;atteignent ne simulent presque jamais leurs ancêtres&nbsp;;</li>
          <li>presque tous les êtres comme nous sont simulés.</li>
        </ol>
        <p>
          Le raisonnement est solide, mais il ne dit pas laquelle est vraie. Il suppose aussi
          qu&apos;un calcul peut être conscient. Retirez ce point et il ne reste rien :{" "}
          <A href="/outils/trilemme">faites l&apos;essai dans le laboratoire</A>.
        </p>

        <h2 id="questions">Quatre questions mélangées en une seule</h2>
        <p>
          «&nbsp;Sommes-nous dans une simulation&nbsp;?&nbsp;» mélange quatre questions indépendantes. C&apos;est la
          source de presque tous les malentendus.
        </p>
      </div>
      <ol className="mt-6 grid gap-3 sm:grid-cols-2">
        {STEPS.map((s, i) => (
          <li key={frenchSpacing(s.title)} className="border border-line bg-paper p-5">
            <span className="font-mono text-sm text-brass">{i + 1}</span>
            <p className="mt-2 font-display text-lg leading-snug text-ink">{frenchSpacing(s.title)}</p>
            <p className="mt-2 text-sm leading-6 text-muted">{frenchSpacing(s.body)}</p>
          </li>
        ))}
      </ol>

      <section className="mt-14" aria-labelledby="verdicts">
        <h2 id="verdicts" className="font-display text-2xl font-semibold tracking-tight text-ink">
          Ce qu&apos;on entend, et ce que ça vaut
        </h2>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {CLAIMS.map((c) => (
            <li key={c.slug}>
              <Link
                href={askedHref(c.slug)}
                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4 hover:bg-paper"
              >
                <span className="text-lg text-ink">{frenchSpacing(c.claim)}</span>
                <VerdictTag tone={c.tone}>{c.verdict}</VerdictTag>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="prose-dossier mt-14">
        <h2 id="probabilite">Quelle probabilité&nbsp;?</h2>
        <p>
          Le seul calcul publié est celui de l&apos;astronome David Kipping, en 2020. Il donne moins de
          50&nbsp;%, et la presse en a fait «&nbsp;une chance sur deux&nbsp;». Mais ce plafond de 50&nbsp;% est exactement
          le pari de départ du calcul. Avec un pari de 10&nbsp;%, la même méthode rend 10&nbsp;%.{" "}
          <A href="/questions/probabilite-de-vivre-dans-une-simulation">Le détail, avec les sources</A>.
        </p>

        <h2 id="verrou">Le vrai obstacle&nbsp;: la conscience</h2>
        <p>
          Les jeux vidéo montrent que nous savons produire des images convaincantes. Ils ne montrent
          pas que nous savons créer des êtres qui ressentent quelque chose. On décrit bien ce que fait
          le cerveau. On ne sait pas pourquoi cela s&apos;accompagne d&apos;une expérience vécue. Tant
          que cette question reste ouverte, celle de la simulation l&apos;est aussi.{" "}
          <A href={docHref("conscience/probleme-difficile")}>Lire le texte sur la conscience</A>.
        </p>

        <h2 id="consequences">Et si c&apos;était vrai&nbsp;?</h2>
        <p>
          La faim resterait la faim, l&apos;amour resterait l&apos;amour. Une chaise ne cesse pas
          d&apos;être une chaise parce qu&apos;on découvre de quoi elle est faite. Il n&apos;y aurait
          pas non plus de dehors où s&apos;évader, contrairement à ce que raconte{" "}
          <A href="/questions/matrix-et-la-simulation">Matrix</A>.{" "}
          <A href="/questions/si-nous-etions-dans-une-simulation">Ce qui changerait vraiment</A>.
        </p>
      </div>

      <section className="mt-16 border-t border-line pt-10" aria-labelledby="toutes">
        <h2 id="toutes" className="font-display text-2xl font-semibold tracking-tight text-ink">
          Toutes les questions
        </h2>
        {askedGroups.map((group) => (
          <div key={group} className="mt-8">
            <h3 className="text-sm text-dim">{group}</h3>
            <ul className="mt-2">
              {asked
                .filter((q) => q.group === group)
                .map((q) => (
                  <li key={q.slug}>
                    <Link href={askedHref(q.slug)} className="inline-flex min-h-11 items-center text-ink-2 hover:text-brass">
                      {q.question}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </section>

      <div className="mt-12 flex flex-wrap gap-3 border-t border-line pt-8">
        <Link href="/synthese" className="btn btn-primary">
          Lire la synthèse complète
        </Link>
        <Link href="/outils/trilemme" className="btn btn-ghost">
          Essayer le laboratoire
        </Link>
      </div>
    </main>
  );
}
