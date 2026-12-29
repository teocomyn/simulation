/** Calcul du trilemme de Bostrom, partagé par le laboratoire et les pages de résultat. */

/** Curseur N̄ par défaut : environ 28 simulations, soit κ ≈ 1 et f_sim ≈ 50 %, là où le résultat est le plus sensible. */
const DEFAULT_N_SLIDE = 12;

export type TrilemmaParams = { fp: number; fi: number; n: number; p1: boolean };

export const TRILEMMA_DEFAULTS: TrilemmaParams = { fp: 0.2, fi: 0.2, n: DEFAULT_N_SLIDE, p1: true };

export function trilemmaFromSearch(search: string): TrilemmaParams {
  const q = new URLSearchParams(search);
  const num = (key: string, fallback: number, min: number, max: number) => {
    const value = Number(q.get(key));
    return q.has(key) && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
  };
  return {
    fp: num("fp", TRILEMMA_DEFAULTS.fp, 0, 1),
    fi: num("fi", TRILEMMA_DEFAULTS.fi, 0, 1),
    n: num("n", TRILEMMA_DEFAULTS.n, 0, 100),
    p1: q.has("p1") ? q.get("p1") !== "0" : TRILEMMA_DEFAULTS.p1,
  };
}

export function trilemmaToSearch(p: TrilemmaParams) {
  return new URLSearchParams({ fp: String(p.fp), fi: String(p.fi), n: String(p.n), p1: p.p1 ? "1" : "0" });
}

/** N̄ parcourt 1 à 10¹² sur une échelle logarithmique. */
export function simulationsPerCivilization(slide: number) {
  return 10 ** ((slide / 100) * 12);
}

export function trilemmaResult(p: TrilemmaParams) {
  const simulations = simulationsPerCivilization(p.n);
  const kappa = p.fp * p.fi * simulations;
  return { simulations, kappa, fsim: p.p1 ? kappa / (kappa + 1) : 0 };
}

/** Pourcentage entier porté par l'adresse de partage, de 0 à 100. */
export function sharePct(fsim: number) {
  return Math.round(Math.min(1, Math.max(0, fsim)) * 100);
}

/** f_sim n'atteint jamais 1 : les deux bornes arrondies se disent en toutes lettres. */
export function pctLabel(pct: number) {
  if (pct <= 0) return "moins de 1\u00a0%";
  if (pct >= 100) return "plus de 99\u00a0%";
  return `${pct}\u00a0%`;
}

/** Sans P1, f_sim n'a plus d'objet : on partage alors le réglage, pas un pourcentage. */
export function shareHref(p: TrilemmaParams) {
  const query = trilemmaToSearch(p).toString();
  if (!p.p1) return `/outils/trilemme?${query}`;
  return `/trilemme/${sharePct(trilemmaResult(p).fsim)}?${query}`;
}

export const SHARE_PCTS = Array.from({ length: 101 }, (_, i) => i);

/** « 20 % », « 1,3 % » : la décimale n'apparaît que si elle est utile. */
export function frPercent(fraction: number) {
  return `${frNumber(fraction * 100, 1).replace(",0", "")}\u00a0%`;
}

/** « 0,2 » : écriture française, identique au rendu serveur et dans le navigateur. */
export function frNumber(value: number, digits: number) {
  return value.toFixed(digits).replace(".", ",");
}

/** Nombre de simulations lisible : « 27 », puis « 3,2 × 10⁹ ». */
export function frCount(value: number) {
  if (value < 10_000) return Math.round(value).toString().replace(/\B(?=(\d{3})+$)/g, " ");
  const exponent = Math.floor(Math.log10(value) + 1e-9);
  const digits = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const mantissa = frNumber(value / 10 ** exponent, 1).replace(",0", "");
  const power = `10${[...String(exponent)].map((c) => digits[Number(c)]).join("")}`;
  return mantissa === "1" ? power : `${mantissa} × ${power}`;
}
