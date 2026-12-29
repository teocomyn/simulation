import { statusPattern } from "./status";

export type ExtractedSection = {
  /** Titre tel qu'écrit dans le corpus, sans ses étiquettes de statut. */
  heading: string;
  /** Étiquettes de statut portées par le titre : elles doivent rester affichées. */
  statuses: string[];
  body: string;
};

/** « A1 » désigne la section A1, jamais A10. */
export function headingMatches(heading: string, prefix: string) {
  return heading.startsWith(prefix) && !/^\d/.test(heading.slice(prefix.length));
}

/**
 * Extrait du markdown la section dont le titre commence par `prefix`,
 * jusqu'au prochain titre de même niveau ou de niveau supérieur.
 * Les titres situés dans un bloc de code sont ignorés.
 */
export function extractSection(markdown: string, prefix: string): ExtractedSection | null {
  const lines = markdown.split("\n");
  let fenced = false;
  let start = -1;
  let depth = 0;
  let raw = "";
  let end = lines.length;

  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i].startsWith("```")) fenced = !fenced;
    if (fenced) continue;
    const match = /^(#{1,6})\s+(.*)$/.exec(lines[i]);
    if (!match) continue;
    if (start < 0) {
      if (headingMatches(match[2], prefix)) {
        start = i + 1;
        depth = match[1].length;
        raw = match[2];
      }
    } else if (match[1].length <= depth) {
      end = i;
      break;
    }
  }
  if (start < 0) return null;

  const body = lines
    .slice(start, end)
    .join("\n")
    .replace(/(\n\s*---\s*)+\s*$/, "")
    .trim();
  const statuses = raw.match(statusPattern()) ?? [];
  const heading = raw.replace(statusPattern(), "").replace(/`\s*`/g, "").replace(/`+\s*$/, "").trim();
  return { heading, statuses, body };
}

/**
 * Hors de son texte, « voir §3 » ne mène nulle part. Chaque renvoi interne devient un
 * lien vers la section du texte source. Les renvois qui suivent déjà un lien, et ceux
 * qui visent un document externe (section absente du texte), restent inchangés.
 */
export function linkInternalRefs(body: string, href: string, headingIds: Set<string>) {
  return body
    .split(/(```[\s\S]*?```)/)
    .map((part) =>
      part.startsWith("```")
        ? part
        : part.replace(/(?<!\)\s*)§\s?(\d+)(?:\.(\d+))?/g, (match, major: string, minor?: string) => {
            const id = minor ? `${major}-${minor}` : major;
            return headingIds.has(id) ? `[${match}](${href}#${id})` : match;
          }),
    )
    .join("");
}
