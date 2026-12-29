"use client";

import Link from "next/link";
import { useLocationSearch } from "@/lib/query-state";
import { frCount, frPercent, sharePct, trilemmaFromSearch, trilemmaResult, trilemmaToSearch } from "@/lib/trilemma";

/** Les réglages de la personne qui partage, lus dans l'adresse. Masqués s'ils ne donnent pas ce résultat. */
export function SharedHypotheses({ pct }: { pct: number }) {
  const search = useLocationSearch();
  const params = trilemmaFromSearch(search);
  const { simulations, fsim } = trilemmaResult(params);
  const consistent = search !== "" && params.p1 && sharePct(fsim) === pct;

  return (
    <>
      {consistent ? (
        <section className="mt-10 border border-line bg-paper p-5 sm:p-6" aria-labelledby="hypotheses">
          <h2 id="hypotheses" className="font-display text-xl text-ink">
            Les hypothèses choisies
          </h2>
          <dl className="mt-4 grid gap-3 text-base leading-7">
            {[
              ["Civilisations qui atteignent un stade très avancé", frPercent(params.fp)],
              ["Parmi elles, celles qui simulent leurs ancêtres", frPercent(params.fi)],
              ["Simulations lancées par chacune, en moyenne", frCount(simulations)],
              ["Un calcul peut être conscient", "Supposé vrai"],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-wrap items-baseline justify-between gap-x-6 border-b border-line pb-3 last:border-0 last:pb-0">
                <dt className="text-muted">{label}</dt>
                <dd className="font-mono text-brass">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href={consistent ? `/outils/trilemme?${trilemmaToSearch(params)}` : "/outils/trilemme"}
          className="btn btn-primary"
        >
          Essayer avec mes hypothèses
        </Link>
        <Link href="/questions/probabilite-de-vivre-dans-une-simulation" className="btn btn-ghost">
          Et la vraie probabilité&nbsp;?
        </Link>
      </div>
    </>
  );
}
