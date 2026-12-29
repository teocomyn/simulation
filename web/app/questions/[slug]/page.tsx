import Link from "next/link";
import { notFound } from "next/navigation";
import { CiteBlock } from "@/components/CiteBlock";
import { CopyLink } from "@/components/CopyLink";
import { JsonLd } from "@/components/JsonLd";
import { MarkdownBody } from "@/components/MarkdownBody";
import { StatusBadge } from "@/components/StatusBadge";
import { VerdictTag } from "@/components/VerdictTag";
import { loadAskedParts } from "@/lib/asked-content";
import { docHref } from "@/lib/catalog";
import { asked, askedHref, getAsked } from "@/lib/data/asked";
import { popularArguments } from "@/lib/data/arguments";
import { traps } from "@/lib/data/traps";
import { latestUpdate } from "@/lib/dates";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/schema";
import { formatDateFr, pageMeta } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return asked.map((q) => ({ slug: q.slug }));
}

/** Premières phrases de la réponse, entières : environ 165 caractères, jamais une description trop courte. */
function metaDescription(answer: string) {
  let out = "";
  for (const sentence of answer.split(/(?<=[.!?])\s+/)) {
    if (out.length >= 90 && `${out} ${sentence}`.length > 165) break;
    out = out ? `${out} ${sentence}` : sentence;
  }
  return out;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const question = getAsked(slug);
  if (!question) return {};
  return pageMeta({
    title: question.metaTitle,
    description: metaDescription(question.answer),
    path: askedHref(slug),
    type: "article",
    image: `/og/questions/${slug}`,
  });
}

export default async function QuestionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const question = getAsked(slug);
  if (!question) notFound();

  const parts = await loadAskedParts(question);
  const sourceDocs = [...new Map(parts.map((p) => [p.doc.slug, p.doc])).values()];
  const updated = latestUpdate(sourceDocs);
  const argument = popularArguments.find((a) => a.id === question.argument);
  const trap = traps.find((t) => t.id === question.trap);
  const related = question.related.map(getAsked).filter((q) => q !== undefined);
  const path = askedHref(slug);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <JsonLd
        data={articleJsonLd({
          title: question.question,
          description: question.answer,
          path,
          dateModified: updated,
          citations: sourceDocs.map((d) => docHref(d.slug)),
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Questions", path: "/questions" },
          { name: question.question, path },
        ])}
      />
      <nav className="text-sm text-muted" aria-label="Fil d'Ariane">
        <Link href="/questions" className="hover:text-ink">
          Questions
        </Link>
        <span className="mx-2 text-dim">/</span>
        <span>{question.group}</span>
      </nav>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,1fr)_16.5rem]">
        <article className="min-w-0">
          <h1 className="display text-3xl text-ink sm:text-5xl">{question.question}</h1>
          <div className="mt-6 border-l-2 border-brass bg-paper px-5 py-5">
            <VerdictTag tone={question.tone}>{question.verdict}</VerdictTag>
            <p className="answer-block mt-4 text-lg leading-8 text-ink">{question.answer}</p>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <p className="text-sm text-muted">
              <time dateTime={updated}>Mis à jour le {formatDateFr(updated)}</time>
            </p>
            <CopyLink path={path} />
          </div>

          {parts.map((part) => (
            <section key={part.label} className="mt-12" aria-label={part.label}>
              <h2 className="font-display text-2xl text-ink sm:text-3xl">{part.label}</h2>
              {part.statuses.length > 0 ? (
                <p className="mt-3 flex flex-wrap gap-2">
                  {part.statuses.map((s) => (
                    <StatusBadge key={s}>{s}</StatusBadge>
                  ))}
                </p>
              ) : null}
              <div className="mt-5">
                <MarkdownBody markdown={part.body} />
              </div>
              <p className="mt-5 text-sm text-muted">
                Extrait de{" "}
                <Link href={part.href} className="text-brass underline underline-offset-4">
                  {part.doc.title}
                </Link>
              </p>
            </section>
          ))}

          <section className="mt-16 border-t border-line pt-8" aria-labelledby="questions-proches">
            <h2 id="questions-proches" className="font-display text-2xl text-ink">
              Questions proches
            </h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-3">
              {related.map((q) => (
                <li key={q.slug}>
                  <Link href={askedHref(q.slug)} className="surface block h-full p-4">
                    <span className="font-display text-lg leading-snug text-ink">{q.question}</span>
                    <span className="mt-2 block text-sm text-muted">{q.verdict}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </article>

        <aside className="h-fit min-w-0 space-y-8 bg-paper p-5 ring-1 ring-line lg:sticky lg:top-24">
          {trap ? (
            <div>
              <p className="kicker">Le piège à repérer</p>
              <h2 className="mt-3 font-display text-xl text-ink">{trap.title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted">{trap.test}</p>
              <Link
                href={`/outils/pieges#${trap.id}`}
                className="mt-3 inline-block text-sm text-brass underline underline-offset-4"
              >
                Voir les 14 pièges
              </Link>
            </div>
          ) : null}
          <div>
            <p className="kicker">Textes complets</p>
            <ul className="mt-4 space-y-2.5">
              {sourceDocs.map((d) => (
                <li key={d.slug}>
                  <Link href={docHref(d.slug)} className="text-sm leading-5 text-brass underline underline-offset-4">
                    {d.title}
                  </Link>
                </li>
              ))}
              {argument ? (
                <li>
                  <Link
                    href={`/outils/arguments?a=${argument.id}`}
                    className="text-sm leading-5 text-brass underline underline-offset-4"
                  >
                    Les 12 arguments populaires
                  </Link>
                </li>
              ) : null}
            </ul>
          </div>
          <CiteBlock title={question.question} path={path} date={updated} />
        </aside>
      </div>
    </main>
  );
}
