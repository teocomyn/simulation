/** Garde-fous des pages de questions, des corrections et du résultat partageable. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { getDoc } from "./catalog";
import { frenchSpacing, stripEmDashes } from "./copy";
import { popularArguments } from "./data/arguments";
import { asked, askedGroups, getAsked } from "./data/asked";
import { corrections } from "./data/corrections";
import { traps } from "./data/traps";
import { extractSection, linkInternalRefs } from "./extract";
import { extractHeadings } from "./links";
import {
  TRILEMMA_DEFAULTS,
  frCount,
  pctLabel,
  shareHref,
  sharePct,
  simulationsPerCivilization,
  trilemmaFromSearch,
  trilemmaResult,
  trilemmaToSearch,
} from "./trilemma";

const REPO = path.resolve(__dirname, "..", "..");
/** Même texte que celui affiché : lib/content.ts retire les tirets longs à la lecture. */
const read = (file: string) => stripEmDashes(readFileSync(path.join(REPO, file), "utf8"));

describe("pages de questions", () => {
  it("chaque section citée existe dans le corpus et n'est pas vide", () => {
    for (const q of asked) {
      assert.ok(q.sources.length > 0, `${q.slug} : aucune source`);
      for (const s of q.sources) {
        const doc = getDoc(s.doc);
        assert.ok(doc, `${q.slug} : texte absent du catalogue (${s.doc})`);
        const section = extractSection(read(doc.file), s.heading);
        assert.ok(section && section.body.length > 200, `${q.slug} : section introuvable ou vide (${s.doc} : ${s.heading})`);
      }
    }
  });

  it("slugs uniques, voisins existants, groupes connus", () => {
    assert.equal(new Set(asked.map((q) => q.slug)).size, asked.length);
    for (const q of asked) {
      assert.match(q.slug, /^[a-z0-9-]+$/);
      assert.ok(askedGroups.includes(q.group));
      for (const r of q.related) assert.ok(getAsked(r) && r !== q.slug, `${q.slug} : question proche inconnue (${r})`);
      if (q.trap) assert.ok(traps.some((t) => t.id === q.trap), `${q.slug} : piège inconnu`);
    }
  });

  it("chaque argument populaire a sa page", () => {
    for (const a of popularArguments) assert.ok(asked.some((q) => q.argument === a.id), `sans page : ${a.id}`);
  });

  it("titres et réponses gardent une longueur lisible", () => {
    for (const q of asked) {
      assert.ok(q.metaTitle.length <= 62, `${q.slug} : titre de ${q.metaTitle.length} caractères`);
      assert.ok(q.answer.length <= 300, `${q.slug} : réponse de ${q.answer.length} caractères`);
    }
  });
});

describe("extraction de section", () => {
  const md = "# T\n\n## 1. Un `[DÉBATTU]`\ntexte\n\n### 1.1 Sous\nplus\n\n```\n## faux titre\n```\n\n---\n\n## 2. Deux\nautre";

  it("s'arrête au titre suivant de même niveau et ignore les blocs de code", () => {
    const s = extractSection(md, "1. Un");
    assert.equal(s?.heading, "1. Un");
    assert.deepEqual(s?.statuses, ["[DÉBATTU]"]);
    assert.match(s?.body ?? "", /faux titre/);
    assert.doesNotMatch(s?.body ?? "", /autre|---/);
  });

  it("« A1 » ne désigne jamais la section A10", () => {
    assert.equal(extractSection("## A10, dix\nx\n## A1, un\ny", "A1")?.body, "y");
  });

  it("ne transforme en lien que les renvois internes au texte", () => {
    const ids = new Set(extractHeadings(md).map((h) => h.id));
    assert.equal(linkInternalRefs("voir §2.", "/d/x", ids), "voir [§2](/d/x#2).");
    assert.equal(linkInternalRefs("[autre](y.md) §2", "/d/x", ids), "[autre](y.md) §2");
    assert.equal(linkInternalRefs("fin du §2.9 du papier", "/d/x", ids), "fin du §2.9 du papier");
  });
});

describe("espaces insécables", () => {
  it("colle les signes doubles sans toucher au code ni aux tableaux", () => {
    assert.equal(frenchSpacing("« Vrai » : 10 % ?"), "«\u00a0Vrai\u00a0»\u00a0: 10\u00a0%\u00a0?");
    assert.equal(frenchSpacing("`a ? b : c` et\n```\nx : y ?\n```"), "`a ? b : c` et\n```\nx : y ?\n```");
    assert.equal(frenchSpacing("| a | b |\n| :--- | :---: |"), "| a | b |\n| :--- | :---: |");
  });
});

describe("corrections", () => {
  it("chaque correction vise un texte existant, de la plus récente à la plus ancienne", () => {
    for (const c of corrections) assert.ok(getDoc(c.doc), `texte inconnu : ${c.doc}`);
    const dates = corrections.map((c) => c.date);
    assert.deepEqual(dates, [...dates].sort().reverse());
  });
});

describe("résultat du trilemme", () => {
  it("f_sim = κ / (κ + 1), et rien sans P1", () => {
    const { kappa, fsim } = trilemmaResult({ fp: 0.1, fi: 0.5, n: 25, p1: true });
    assert.ok(Math.abs(kappa - 50) < 1e-9);
    assert.ok(Math.abs(fsim - 50 / 51) < 1e-12);
    assert.equal(trilemmaResult({ ...TRILEMMA_DEFAULTS, p1: false }).fsim, 0);
  });

  it("l'adresse partagée redonne exactement les mêmes hypothèses", () => {
    const params = { fp: 0.013, fi: 0.4, n: 61, p1: true };
    const [pathname, query] = shareHref(params).split("?");
    assert.deepEqual(trilemmaFromSearch(`?${query}`), params);
    assert.equal(pathname, `/trilemme/${sharePct(trilemmaResult(params).fsim)}`);
    assert.ok(shareHref({ ...params, p1: false }).startsWith("/outils/trilemme?"));
    assert.equal(trilemmaToSearch(params).get("p1"), "1");
  });

  it("n'annonce jamais 0 % ni 100 %", () => {
    assert.equal(pctLabel(sharePct(0.9999)), "plus de 99\u00a0%");
    assert.equal(pctLabel(sharePct(0.0001)), "moins de 1\u00a0%");
    assert.equal(pctLabel(sharePct(0.5242)), "52\u00a0%");
  });

  it("écrit les grands nombres à la française", () => {
    assert.equal(frCount(simulationsPerCivilization(0)), "1");
    assert.equal(frCount(simulationsPerCivilization(100)), "10¹²");
    assert.equal(frCount(12_345), "1,2 × 10⁴");
  });
});
