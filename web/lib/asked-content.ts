import { docHref, type Doc } from "./catalog";
import { loadDoc } from "./content";
import type { Asked } from "./data/asked";
import { extractSection, headingMatches, linkInternalRefs } from "./extract";
import { extractHeadings } from "./links";

export type AskedPart = { doc: Doc; label: string; statuses: string[]; body: string; href: string };

/** Développement d'une question : les sections du corpus citées par lib/data/asked.ts. */
export async function loadAskedParts(question: Asked): Promise<AskedPart[]> {
  return Promise.all(
    question.sources.map(async (source) => {
      const doc = await loadDoc(source.doc);
      if (!doc) throw new Error(`${question.slug} : texte introuvable (${source.doc})`);
      const section = extractSection(doc.markdown, source.heading);
      if (!section) throw new Error(`${question.slug} : section introuvable (${source.doc} : ${source.heading})`);
      const headings = extractHeadings(doc.markdown);
      const anchor = headings.find((h) => headingMatches(h.text, source.heading))?.id;
      const href = docHref(doc.slug);
      return {
        doc,
        label: source.label,
        statuses: section.statuses,
        body: linkInternalRefs(section.body, href, new Set(headings.map((h) => h.id))),
        href: anchor ? `${href}#${anchor}` : href,
      };
    }),
  );
}
