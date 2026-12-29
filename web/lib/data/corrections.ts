/**
 * Erreurs corrigées après la mise en ligne du 13 septembre 2026.
 * Chaque entrée correspond à une modification du corpus visible dans l'historique git.
 */
export type Correction = {
  date: string;
  /** Slug du texte corrigé (lib/catalog.ts). */
  doc: string;
  title: string;
  before: string;
  after: string;
  why: string;
  kind: "Erreur" | "Précision";
};

export const corrections: Correction[] = [
  {
    date: "2026-12-29",
    doc: "argument/trilemme-bostrom",
    title: "Ce que Bostrom pense de sa propre hypothèse",
    before: "Bostrom a répété qu'il n'attribuait pas une probabilité élevée à la troisième branche.",
    after:
      "Il attribue une probabilité « substantielle » à l'hypothèse de simulation et refuse de donner un chiffre.",
    why: "L'affirmation était écrite sans source. La FAQ v2.0 de Bostrom (2025), lue en texte intégral, dit autre chose.",
    kind: "Erreur",
  },
  {
    date: "2026-12-29",
    doc: "physique/arguments-populaires",
    title: "L'espace découpé en cases n'est pas entièrement exclu",
    before: "Les photons gamma excluent plusieurs modèles d'espace-temps discret.",
    after:
      "Ils excluent les modèles à effet linéaire. Le cas quadratique, celui d'un réseau régulier, reste très peu contraint.",
    why: "La phrase laissait croire que la question était réglée. Les données de LHAASO (2024) ne la règlent que pour une famille de modèles.",
    kind: "Précision",
  },
  {
    date: "2026-10-25",
    doc: "mathematiques/decoherence-boltzmann",
    title: "Température de l'espace vide en expansion",
    before: "T = 2,8 × 10⁻³⁰ K",
    after: "T = 2,2 × 10⁻³⁰ K",
    why: "Le calcul utilisait la constante de Hubble d'aujourd'hui. Il faut prendre sa valeur asymptotique, celle d'un univers dominé par l'énergie noire.",
    kind: "Erreur",
  },
  {
    date: "2026-10-25",
    doc: "mathematiques/decoherence-boltzmann",
    title: "Source de l'estimation sur les cerveaux de Boltzmann",
    before: "Estimation attribuée à Don Page, Physical Review D, 2008.",
    after: "Elle vient de Don Page, JCAP, 2007. L'article de 2008 ne la contient pas.",
    why: "L'attribution avait été faite sans ouvrir les deux articles.",
    kind: "Erreur",
  },
  {
    date: "2026-10-25",
    doc: "mathematiques/decoherence-boltzmann",
    title: "La borne des « 20 milliards d'années »",
    before: "Présentée comme le résultat d'un comptage limité à notre horizon.",
    after: "Elle résulte d'un comptage par volume sur l'univers entier, qui est une autre méthode.",
    why: "Les deux méthodes donnent des conclusions très différentes. Les confondre changeait le sens du résultat.",
    kind: "Erreur",
  },
  {
    date: "2026-10-25",
    doc: "mathematiques/formalisme-anthropique",
    title: "Bostrom et les cerveaux de Boltzmann",
    before: "La différence de traitement entre les deux raisonnements « n'est justifiée par rien ».",
    after: "Une justification a été publiée par David Chalmers en 2024, et elle est contestée.",
    why: "La littérature de 2024 à 2026 n'avait pas été relue sur ce point.",
    kind: "Erreur",
  },
  {
    date: "2026-10-25",
    doc: "synthese",
    title: "Le coût d'une expérience consciente",
    before: "Le coût de simuler l'expérience elle-même est « non calculable ».",
    after: "Personne ne l'a jamais chiffré, faute de savoir ce qu'il faudrait calculer.",
    why: "« Non calculable » a un sens mathématique précis, que rien ne démontre ici.",
    kind: "Erreur",
  },
  {
    date: "2026-10-25",
    doc: "physique/arguments-contre",
    title: "Un nom d'auteur oublié dans un tableau",
    before: "Le tableau récapitulatif citait encore « Struzik » pour les contraintes astrophysiques.",
    after: "L'auteur est Franco Vazza.",
    why: "L'erreur d'attribution était déjà signalée dans le texte, mais le tableau n'avait pas suivi.",
    kind: "Erreur",
  },
];
