import { frenchSpacing } from "../copy";

/**
 * Les questions que les gens posent, une page chacune (/questions/<slug>).
 *
 * La réponse courte est écrite ici. Le développement n'est jamais recopié : il est
 * extrait du corpus à la construction, section par section (voir lib/extract.ts).
 * Un test échoue si une section citée change de titre ou disparaît.
 */
export type AskedSource = {
  /** Slug du texte dans lib/catalog.ts. */
  doc: string;
  /** Début du titre de la section à extraire. */
  heading: string;
  /** Intertitre affiché sur la page de la question. */
  label: string;
};

export type Asked = {
  slug: string;
  /** Titre de la page, formulé comme la question est posée. */
  question: string;
  /** Titre court pour les résultats de recherche. */
  metaTitle: string;
  verdict: string;
  tone: "bad" | "warn" | "good" | "info";
  /** Réponse directe, lisible seule. */
  answer: string;
  sources: AskedSource[];
  /** Argument populaire correspondant (lib/data/arguments.ts). */
  argument?: string;
  /** Piège de raisonnement en jeu (lib/data/traps.ts). */
  trap?: string;
  related: string[];
  group: "L'essentiel" | "Les preuves annoncées" | "Les arguments courants" | "Culture et conséquences";
};

export const askedGroups: Asked["group"][] = [
  "L'essentiel",
  "Les preuves annoncées",
  "Les arguments courants",
  "Culture et conséquences",
];

const entries: Asked[] = [
  {
    slug: "probabilite-de-vivre-dans-une-simulation",
    question: "Quelle est la probabilité que nous vivions dans une simulation ?",
    metaTitle: "Quelle probabilité de vivre dans une simulation ?",
    verdict: "Aucun chiffre fiable",
    tone: "warn",
    answer:
      "Personne ne sait la calculer aujourd'hui. Le seul calcul publié, celui de l'astronome David Kipping en 2020, donne moins de 50 %. Ce plafond est exactement le pari de départ qu'il s'est donné : avec 10 % au départ, la même méthode rend 10 %.",
    sources: [
      { doc: "argument/probabilite", heading: "1. Les chiffres", label: "Les chiffres qui circulent" },
      { doc: "argument/probabilite", heading: "3. D'où vient", label: "D'où vient le 50 %" },
      { doc: "argument/probabilite", heading: "5. La réponse", label: "La réponse honnête" },
    ],
    trap: "P4",
    related: ["elon-musk-une-chance-sur-des-milliards", "argument-de-bostrom", "prouver-que-nous-ne-sommes-pas-simules"],
    group: "L'essentiel",
  },
  {
    slug: "argument-de-bostrom",
    question: "Que dit vraiment l'argument de Nick Bostrom ?",
    metaTitle: "L'argument de la simulation de Nick Bostrom",
    verdict: "Valide, mais conditionnel",
    tone: "info",
    answer:
      "Il dit qu'au moins une de ces trois propositions est vraie. Presque aucune civilisation n'atteint un stade très avancé. Ou celles qui l'atteignent ne simulent presque jamais leurs ancêtres. Ou presque tous les êtres comme nous sont simulés. Il ne dit pas laquelle.",
    sources: [
      { doc: "argument/trilemme-bostrom", heading: "2. L'argument exact", label: "L'argument exact" },
      { doc: "argument/trilemme-bostrom", heading: "4. Ce que Bostrom ne dit pas", label: "Ce que Bostrom ne dit pas" },
      { doc: "argument/trilemme-bostrom", heading: "6. Où l'argument est fort", label: "Où l'argument est fort" },
    ],
    related: ["probabilite-de-vivre-dans-une-simulation", "elon-musk-une-chance-sur-des-milliards", "matrix-et-la-simulation"],
    group: "L'essentiel",
  },
  {
    slug: "prouver-que-nous-ne-sommes-pas-simules",
    question: "Peut-on prouver que nous ne sommes pas dans une simulation ?",
    metaTitle: "Peut-on prouver que nous ne sommes pas simulés ?",
    verdict: "Non, et cela ne prouve rien",
    tone: "bad",
    answer:
      "Non. Mais ne pas pouvoir écarter une idée ne la rend pas probable. Une hypothèse compatible avec toutes les observations possibles n'apprend rien sur le monde. Le travail utile consiste à en construire une version qui prédise quelque chose de différent.",
    sources: [
      { doc: "physique/arguments-populaires", heading: "A12", label: "Ce que vaut cet argument" },
      { doc: "protocole/programme-de-recherche", heading: "La règle à ajouter", label: "La règle qui rendrait la question scientifique" },
      { doc: "physique/signatures-testables", heading: "1. Beane", label: "Le seul test sérieux à ce jour" },
    ],
    argument: "A12",
    trap: "P3",
    related: ["bug-dans-la-simulation", "un-scientifique-a-prouve-la-simulation", "simuler-un-univers-couterait-trop-cher"],
    group: "L'essentiel",
  },
  {
    slug: "si-nous-etions-dans-une-simulation",
    question: "Qu'est-ce que cela changerait si nous étions dans une simulation ?",
    metaTitle: "Et si nous étions vraiment dans une simulation ?",
    verdict: "Moins qu'on ne croit",
    tone: "info",
    answer:
      "Rien dans ce que nous vivons. La faim resterait la faim et la douleur resterait la douleur : le monde serait réel, fait d'autre chose que ce qu'on croyait. Ce qui changerait, c'est la physique fondamentale, qui chercherait à déduire les propriétés du support depuis l'intérieur.",
    sources: [
      { doc: "ethique/si-c-etait-vrai", heading: "1. Ce qui ne changerait pas", label: "Ce qui ne changerait pas" },
      { doc: "ethique/si-c-etait-vrai", heading: "2. Ce qui changerait", label: "Ce qui changerait" },
      { doc: "ethique/si-c-etait-vrai", heading: "5. Ce qui ne serait pas résolu", label: "Ce qui resterait sans réponse" },
    ],
    related: ["matrix-et-la-simulation", "argument-de-bostrom", "platon-et-les-sagesses-anciennes"],
    group: "L'essentiel",
  },
  {
    slug: "un-scientifique-a-prouve-la-simulation",
    question: "Un scientifique a-t-il prouvé que nous vivons dans une simulation ?",
    metaTitle: "La simulation a-t-elle été prouvée ? Le cas Vopson",
    verdict: "Non, travaux contestés",
    tone: "bad",
    answer:
      "Non. Melvin Vopson, de l'université de Portsmouth, a publié en 2023 et en 2025 des travaux qu'il interprète ainsi. La physicienne Sabine Hossenfelder y relève des erreurs mathématiques et une contradiction avec la thermodynamique. Aucun résultat n'est acquis.",
    sources: [{ doc: "physique/signatures-testables", heading: "4. Le cas Vopson", label: "Le cas Vopson" }],
    argument: "A10",
    trap: "P12",
    related: ["des-physiciens-ont-prouve-le-contraire", "univers-fait-d-information", "prouver-que-nous-ne-sommes-pas-simules"],
    group: "Les preuves annoncées",
  },
  {
    slug: "des-physiciens-ont-prouve-le-contraire",
    question: "Des physiciens ont-ils prouvé que nous ne vivons pas dans une simulation ?",
    metaTitle: "Des physiciens ont-ils réfuté la simulation ?",
    verdict: "Non, papier surinterprété",
    tone: "bad",
    answer:
      "Non. L'étude de Ringel et Kovrizhin (2017) montre que certains systèmes quantiques ne se simulent pas efficacement sur un ordinateur classique. Elle ne parle pas de l'hypothèse de simulation. La presse a commis la même erreur que pour les prétendues preuves, en sens inverse.",
    sources: [{ doc: "physique/arguments-contre", heading: "1. Ringel", label: "Ce que l'étude dit, et ce qu'on lui a fait dire" }],
    argument: "A11",
    trap: "P12",
    related: ["un-scientifique-a-prouve-la-simulation", "simuler-un-univers-couterait-trop-cher", "physique-quantique-et-simulation"],
    group: "Les preuves annoncées",
  },
  {
    slug: "bug-dans-la-simulation",
    question: "Peut-on trouver un bug dans la simulation ?",
    metaTitle: "Peut-on trouver un bug dans la simulation ?",
    verdict: "Pas de cette façon",
    tone: "bad",
    answer:
      "Pas en cherchant des anomalies au hasard. Sans théorie du support, rien ne distingue un bug d'une physique encore inconnue, et le déjà-vu est un phénomène neurologique documenté. La seule démarche cohérente prédit d'abord quelle anomalie chercher, et où.",
    sources: [{ doc: "physique/signatures-testables", heading: "5. Pourquoi la recherche", label: "Pourquoi la chasse aux bugs ne peut pas marcher" }],
    trap: "P11",
    related: ["milliardaires-et-simulation", "prouver-que-nous-ne-sommes-pas-simules", "echelle-de-planck-pixel"],
    group: "Les preuves annoncées",
  },
  {
    slug: "simuler-un-univers-couterait-trop-cher",
    question: "Simuler un univers entier coûterait-il trop d'énergie ?",
    metaTitle: "Simuler un univers est-il physiquement possible ?",
    verdict: "Objection publiée, contestée",
    tone: "warn",
    answer:
      "C'est ce que calcule l'astrophysicien Franco Vazza (2025) : avec nos lois physiques, les besoins en énergie sont démesurés. Mais rien n'oblige un éventuel simulateur à suivre nos lois. L'argument montre donc qu'il aurait d'autres lois, pas qu'il n'existe pas.",
    sources: [
      { doc: "physique/arguments-contre", heading: "3. Le problème structurel", label: "Le défaut commun aux réfutations par le coût" },
      { doc: "physique/arguments-contre", heading: "4. Vazza", label: "Le calcul de Vazza et la réplique" },
    ],
    trap: "P13",
    related: ["calcul-uniquement-de-ce-qu-on-regarde", "des-physiciens-ont-prouve-le-contraire", "argument-de-bostrom"],
    group: "Les preuves annoncées",
  },
  {
    slug: "physique-quantique-et-simulation",
    question: "La physique quantique montre-t-elle que la réalité n'existe que si on la regarde ?",
    metaTitle: "Physique quantique et théorie de la simulation",
    verdict: "Faux",
    tone: "bad",
    answer:
      "Non. En physique quantique, « observer » veut dire interagir : une molécule d'air suffit, aucun humain n'est requis. Un objet du quotidien interagit sans arrêt avec son environnement. Il n'attend pas d'être regardé pour exister, et l'analogie avec un jeu vidéo ne tient pas.",
    sources: [{ doc: "physique/arguments-populaires", heading: "A1", label: "Pourquoi l'analogie avec un jeu vidéo ne tient pas" }],
    argument: "A1",
    trap: "P7",
    related: ["calcul-uniquement-de-ce-qu-on-regarde", "echelle-de-planck-pixel", "cerveau-et-realite"],
    group: "Les arguments courants",
  },
  {
    slug: "echelle-de-planck-pixel",
    question: "L'échelle de Planck est-elle le pixel de l'univers ?",
    metaTitle: "L'échelle de Planck est-elle le pixel de l'univers ?",
    verdict: "Faux",
    tone: "bad",
    answer:
      "Non. La longueur de Planck combine trois constantes et marque la limite de nos théories actuelles. Ce n'est pas une taille de grain mesurée. Aucune expérience n'a mis en évidence un espace découpé en cases, même si toutes les formes de découpage ne sont pas exclues.",
    sources: [
      { doc: "physique/arguments-populaires", heading: "A3", label: "Ce que l'échelle de Planck est, et n'est pas" },
      { doc: "physique/arguments-physiques", heading: "2. La discrétisation", label: "Ce que l'on sait d'un espace découpé en cases" },
    ],
    argument: "A3",
    related: ["physique-quantique-et-simulation", "univers-fait-d-information", "bug-dans-la-simulation"],
    group: "Les arguments courants",
  },
  {
    slug: "univers-fait-d-information",
    question: "Si l'univers est fait d'information, est-ce une simulation ?",
    metaTitle: "Un univers fait d'information est-il simulé ?",
    verdict: "Conclusion qui ne suit pas",
    tone: "bad",
    answer:
      "Non, la conclusion ne suit pas. Que l'on puisse décrire l'univers en termes d'information est solide. Dire que c'est un calcul, puis que quelqu'un l'exécute, ajoute deux affirmations sans preuve. Une structure mathématique n'a pas besoin d'un calculateur.",
    sources: [
      { doc: "physique/arguments-populaires", heading: "A4", label: "Les deux sauts de l'argument" },
      { doc: "ontologie/information-regression", heading: "1. Les trois familles", label: "Trois idées qu'il faut cesser de confondre" },
    ],
    argument: "A4",
    trap: "P1",
    related: ["un-scientifique-a-prouve-la-simulation", "echelle-de-planck-pixel", "argument-de-bostrom"],
    group: "Les arguments courants",
  },
  {
    slug: "elon-musk-une-chance-sur-des-milliards",
    question: "Elon Musk a-t-il raison de parler d'une chance sur des milliards ?",
    metaTitle: "Elon Musk et la simulation : une sur des milliards ?",
    verdict: "Chiffre sans contenu",
    tone: "bad",
    answer:
      "Non. En 2016, il estime à une sur des milliards la chance d'être dans la réalité de base, parce que les jeux deviendront indiscernables du réel. Mais compter des consoles de jeu n'est pas compter des êtres conscients. Le seul calcul publié donne moins de 50 % d'être simulé.",
    sources: [
      { doc: "physique/arguments-populaires", heading: "A8", label: "Ce que le chiffre suppose sans le dire" },
      { doc: "argument/probabilite", heading: "2. Ce que Kipping", label: "Ce que donne un vrai calcul" },
    ],
    argument: "A8",
    trap: "P4",
    related: ["probabilite-de-vivre-dans-une-simulation", "jeux-video-et-simulation", "milliardaires-et-simulation"],
    group: "Les arguments courants",
  },
  {
    slug: "jeux-video-et-simulation",
    question: "Les progrès des jeux vidéo prouvent-ils qu'on peut simuler un univers ?",
    metaTitle: "Jeux vidéo : la preuve qu'on peut simuler un univers ?",
    verdict: "Motive l'idée, ne prouve rien",
    tone: "warn",
    answer:
      "Non. Ils prouvent que nous savons produire des images de plus en plus convaincantes. Ils ne disent rien sur la possibilité de créer des êtres qui ressentent quelque chose. Entre une image parfaite et une conscience, il y a tout le problème de la conscience.",
    sources: [
      { doc: "physique/arguments-populaires", heading: "A2", label: "Ce que la trajectoire établit" },
      { doc: "conscience/probleme-difficile", heading: "1. Le problème difficile", label: "Le vrai obstacle : la conscience" },
    ],
    argument: "A2",
    trap: "P2",
    related: ["elon-musk-une-chance-sur-des-milliards", "calcul-uniquement-de-ce-qu-on-regarde", "matrix-et-la-simulation"],
    group: "Les arguments courants",
  },
  {
    slug: "calcul-uniquement-de-ce-qu-on-regarde",
    question: "Une simulation ne calculerait-elle que ce que nous regardons ?",
    metaTitle: "Une simulation ne calcule-t-elle que ce qu'on voit ?",
    verdict: "Cohérent, sans indice",
    tone: "warn",
    answer:
      "C'est une vraie technique informatique, et l'idée est ingénieuse. Mais rien ne l'appuie : la relativité explique déjà ce que l'argument invoque, et aucune trace d'une telle économie n'a été observée. Le coût principal, les consciences, ne pourrait de toute façon pas être économisé.",
    sources: [{ doc: "physique/arguments-populaires", heading: "A7", label: "Trois objections à l'idée d'économie de calcul" }],
    argument: "A7",
    related: ["physique-quantique-et-simulation", "simuler-un-univers-couterait-trop-cher", "jeux-video-et-simulation"],
    group: "Les arguments courants",
  },
  {
    slug: "cerveau-et-realite",
    question: "Si notre cerveau reconstruit la réalité, est-elle une simulation ?",
    metaTitle: "Le cerveau fabrique-t-il la réalité ?",
    verdict: "Prémisse vraie, conclusion fausse",
    tone: "warn",
    answer:
      "Notre cerveau reconstruit bien le monde à partir de signaux incomplets, c'est établi. Cela reste vrai que nous soyons simulés ou non. Le fait ne départage donc pas les deux hypothèses : notre image du monde est une reconstruction, ce qui ne dit rien du monde lui-même.",
    sources: [
      { doc: "physique/arguments-populaires", heading: "A6", label: "Deux niveaux à ne pas confondre" },
      { doc: "mathematiques/sous-determination", heading: "1. L'énoncé", label: "Pourquoi un fait peut ne rien apprendre" },
    ],
    argument: "A6",
    trap: "P6",
    related: ["physique-quantique-et-simulation", "platon-et-les-sagesses-anciennes", "prouver-que-nous-ne-sommes-pas-simules"],
    group: "Les arguments courants",
  },
  {
    slug: "matrix-et-la-simulation",
    question: "Matrix raconte-t-il la théorie de la simulation ?",
    metaTitle: "Matrix raconte-t-il la théorie de la simulation ?",
    verdict: "En partie, avec un contresens",
    tone: "warn",
    answer:
      "Il l'a popularisée en 1999, avec un contresens durable. Dans le film, la simulation est une prison avec un dehors où s'évader. Dans l'hypothèse sérieuse, nous serions faits de calcul : aucun corps n'attend ailleurs, et il n'y a rien dont on puisse sortir.",
    sources: [{ doc: "argument/genealogie-du-doute", heading: "4. Les fictions", label: "Les fictions, et ce qu'elles ont apporté" }],
    related: ["platon-et-les-sagesses-anciennes", "si-nous-etions-dans-une-simulation", "milliardaires-et-simulation"],
    group: "Culture et conséquences",
  },
  {
    slug: "platon-et-les-sagesses-anciennes",
    question: "Platon et les sagesses anciennes parlaient-ils déjà de la simulation ?",
    metaTitle: "Platon, māyā : la simulation avant l'heure ?",
    verdict: "Même question, autre réponse",
    tone: "warn",
    answer:
      "Ils posaient une question voisine : l'apparence est-elle le fond des choses ? Ils n'y répondaient pas par un calcul. La vacuité bouddhiste est presque l'inverse d'une thèse sur un niveau caché. Se ressembler sur la question ne confirme aucune réponse.",
    sources: [
      { doc: "physique/arguments-populaires", heading: "A5", label: "Une convergence sur la question" },
      { doc: "argument/genealogie-du-doute", heading: "5. Le lien avec les traditions", label: "Ce que disent vraiment ces traditions" },
    ],
    argument: "A5",
    trap: "P9",
    related: ["matrix-et-la-simulation", "cerveau-et-realite", "argument-de-bostrom"],
    group: "Culture et conséquences",
  },
  {
    slug: "milliardaires-et-simulation",
    question: "Des milliardaires ont-ils payé pour nous faire sortir de la simulation ?",
    metaTitle: "Des milliardaires paient-ils pour sortir de la simulation ?",
    verdict: "Réel, souvent déformé",
    tone: "warn",
    answer:
      "Le New Yorker l'a écrit en octobre 2016 : deux milliardaires de la tech auraient engagé en secret des scientifiques pour nous en faire sortir. L'article ne donne aucun nom. Celui de Musk est une déduction de journalistes, et il n'est pas question de « trouver le bug ».",
    sources: [{ doc: "physique/arguments-populaires", heading: "A9", label: "Ce que dit l'article d'origine" }],
    argument: "A9",
    related: ["bug-dans-la-simulation", "elon-musk-une-chance-sur-des-milliards", "matrix-et-la-simulation"],
    group: "Culture et conséquences",
  },
];

export const asked: Asked[] = entries.map((q) => ({
  ...q,
  question: frenchSpacing(q.question),
  metaTitle: frenchSpacing(q.metaTitle),
  verdict: frenchSpacing(q.verdict),
  answer: frenchSpacing(q.answer),
  sources: q.sources.map((s) => ({ ...s, label: frenchSpacing(s.label) })),
}));

export function getAsked(slug: string) {
  return asked.find((q) => q.slug === slug);
}

export function askedHref(slug: string) {
  return `/questions/${slug}`;
}

/** Page de la question correspondant à un argument populaire (A1 à A12). */
export function askedForArgument(id: string) {
  return asked.find((q) => q.argument === id);
}
