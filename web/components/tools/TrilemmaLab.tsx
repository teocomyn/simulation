"use client";

import { useMemo, useState } from "react";
import { useLocationSearch, writeQuery } from "@/lib/query-state";
import {
  TRILEMMA_DEFAULTS,
  frCount,
  frNumber,
  pctLabel,
  shareHref,
  sharePct,
  trilemmaFromSearch,
  trilemmaResult,
  trilemmaToSearch,
  type TrilemmaParams,
} from "@/lib/trilemma";
import { ShareResult } from "./ShareResult";

export function TrilemmaLab() {
  const search = useLocationSearch();
  const [override, setOverride] = useState<TrilemmaParams | null>(null);
  const params = override ?? trilemmaFromSearch(search);
  const { fp, fi, n: nSlide, p1 } = params;

  function update(patch: Partial<TrilemmaParams>) {
    const next = { ...params, ...patch };
    setOverride(next);
    writeQuery(trilemmaToSearch(next));
  }

  const { simulations, kappa, fsim } = trilemmaResult(params);

  const branch = useMemo(() => {
    if (!p1) return "P1 retiré : les simulés ne sont pas dans notre classe. f_sim n'a plus d'objet.";
    if (fp < 0.02) return "Branche (1) : presque aucune civilisation n'atteint le stade posthumain, le Grand Filtre.";
    if (fi < 0.02) return "Branche (2) : les civilisations posthumaines n'ont pas intérêt à simuler des ancêtres conscients.";
    if (fsim > 0.9) return "Branche (3) : si les conditions tiennent, la fraction simulée tend vers 1. Cela ne dit toujours pas où nous sommes.";
    return "Les trois branches restent ouvertes. Aucun chiffre inconditionnel n'est dérivé.";
  }, [fp, fi, fsim, p1]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-6 border border-line bg-bg-2 p-6">
        <label className="block">
          <div className="flex justify-between gap-4 text-sm">
            <span className="text-ink">f_p · civilisations qui atteignent un stade très avancé</span>
            <span className="font-mono text-brass">{frNumber(fp, 3)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.001}
            value={fp}
            onChange={(e) => update({ fp: Number(e.target.value) })}
            className="mt-2 w-full accent-[var(--brass)]"
          />
        </label>
        <label className="block">
          <div className="flex justify-between gap-4 text-sm">
            <span className="text-ink">f_I · parmi elles, celles qui simulent leurs ancêtres</span>
            <span className="font-mono text-brass">{frNumber(fi, 3)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.001}
            value={fi}
            onChange={(e) => update({ fi: Number(e.target.value) })}
            className="mt-2 w-full accent-[var(--brass)]"
          />
        </label>
        <label className="block">
          <div className="flex justify-between gap-4 text-sm">
            <span className="text-ink">N̄ · simulations lancées par chacune, en moyenne</span>
            <span className="font-mono text-brass">{frCount(simulations)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={nSlide}
            onChange={(e) => update({ n: Number(e.target.value) })}
            className="mt-2 w-full accent-[var(--brass)]"
          />
        </label>
        <label className="flex items-center gap-3 text-sm text-ink">
          <input
            type="checkbox"
            checked={p1}
            onChange={(e) => update({ p1: e.target.checked })}
            className="accent-[var(--brass)]"
          />
          P1 · un calcul peut être conscient (substrat-indépendance)
        </label>
        <button
          type="button"
          className="text-sm text-brass underline underline-offset-4"
          onClick={() => update(TRILEMMA_DEFAULTS)}
        >
          Réinitialiser
        </button>
      </div>
      <div className="border border-line bg-bg-2 p-6">
        <p className="kicker">Résultat conditionnel</p>
        <p className="mt-4 font-mono text-sm text-muted">κ = f_p · f_I · N̄ = {kappa < 100 ? frNumber(kappa, 2) : frCount(kappa)}</p>
        <p className="mt-2 font-display text-5xl text-ink">{frNumber(fsim * 100, 2)}&nbsp;%</p>
        <p className="mt-1 text-sm text-muted">f_sim = κ / (κ + 1)</p>
        <p className="mt-6 text-sm leading-6 text-ink-2">{branch}</p>
        <p className="mt-6 border-t border-line pt-4 text-sm leading-6 text-muted">
          C&apos;est P(simulé | P1 ∧ … ∧ P5). Ce n&apos;est pas P(simulé). f_I est
          structurellement inaccessible : préférences d&apos;entités hypothétiques.
        </p>
        <div className="mt-6">
          <ShareResult
            href={shareHref(params)}
            text={
              p1
                ? `Sous mes hypothèses, ${pctLabel(sharePct(fsim))} des esprits comme les nôtres seraient simulés. Et sous les vôtres ?`
                : "Et si un calcul ne pouvait pas être conscient ? L'argument de la simulation n'a plus d'objet."
            }
          />
        </div>
      </div>
    </div>
  );
}
