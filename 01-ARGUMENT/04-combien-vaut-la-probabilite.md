# Combien vaut la probabilité ?

> « Une chance sur des milliards », « 50-50 », « probabilité substantielle » : plusieurs
> chiffres circulent. Un seul vient d'un calcul publié, et ce calcul rend exactement le
> pari qu'on y a mis au départ. Ce texte montre pourquoi, avec les sources.

## 1. Les chiffres qui circulent

| Qui | Ce qui est dit | D'où vient le chiffre |
|---|---|---|
| **Elon Musk**, Code Conference, juin 2016 | Une chance sur des milliards d'être dans la réalité de base | Un dénombrement de consoles de jeu. Aucun calcul sur des observateurs : voir [02-PHYSIQUE/04](../02-PHYSIQUE/04-fact-check-arguments-populaires.md), A8 |
| **David Kipping**, *Universe* 6(8), 109, 2020 | **Moins de 50 %** d'être simulé, et une limite à 50 % quand le nombre de simulations devient immense | Un calcul bayésien publié, avec un pari de départ à une chance sur deux |
| **Nick Bostrom**, FAQ v2.0, 2025 | Une probabilité « substantielle » | Un jugement personnel. Il s'abstient de donner un chiffre, pour ne pas suggérer une fausse précision |

Le deuxième chiffre s'est répandu sous la forme « 50-50 », depuis un titre de *Scientific
American* du 13 octobre 2020. L'article de presse précise pourtant que la balance penche
très légèrement vers la réalité de base. Dans le papier, 50 % est un plafond, jamais
atteint.

## 2. Ce que Kipping calcule exactement `[PUBLIÉ, CONTESTÉ]`

**D. Kipping, *A Bayesian Approach to the Simulation Argument*, Universe 6(8), 109, 2020 ;
arXiv:2008.12254.**

Il regroupe les trois branches de Bostrom en deux hypothèses :

```
H_P   hypothèse physique        aucune simulation de ce type n'est produite
H_S   hypothèse de simulation   une réalité de base produit N_sim réalités simulées
```

Sous `H_P`, nous sommes dans la réalité de base à coup sûr. Sous `H_S`, nous n'y sommes
qu'avec une chance sur `N_sim + 1`. Il fait ensuite la moyenne des deux, en donnant à
chaque hypothèse le même poids de départ, une chance sur deux (éq. 22) :

```
P(réalité de base)  =  1/2  +  1 / ( 2 (N_sim + 1) )      toujours supérieur à 1/2
P(simulé)           =  1/2  ·  N_sim / (N_sim + 1)        toujours inférieur à 1/2
```

Il refait le calcul en ajoutant ce que nous savons, que notre civilisation ne produit pas
encore de telles simulations. La limite reste la même.

*Note de lecture.* Deux phrases du papier, à la fin du §2.9 et dans la discussion, inversent
« réalité de base » et « réalité simulée ». Les équations 22, 27 et 32 et le résumé sont sans
ambiguïté : c'est la probabilité d'être simulé qui reste sous 50 %.

**Ce que ce travail corrige.** Le raisonnement populaire compte les réalités simulées et
s'arrête là. Il suppose donc déjà que `H_S` est vraie. Kipping réintroduit le doute sur
`H_S`, et la quasi-certitude disparaît. C'est la même correction que celle de
[la faille probabiliste](02-la-faille-probabiliste.md) : une probabilité calculée sous
condition n'est pas la probabilité tout court.

## 3. D'où vient le 50 % `[DÉRIVÉ]`

Le calcul se refait avec un pari de départ quelconque, noté `π = P(H_S)` :

```
P(simulé)  =  π · N_sim / (N_sim + 1)      →   π      quand N_sim devient immense
```

| Pari de départ sur `H_S` | Résultat, avec un nombre immense de simulations |
|---|---|
| 50 % (le choix de Kipping) | 50 % |
| 10 % | 10 % |
| 1 % | 1 % |

**Le résultat est le pari de départ.** Le nombre de simulations, si grand soit-il, ne peut
que s'en approcher par en dessous. Le 50 % ne mesure donc rien sur l'univers : il
enregistre le choix de mettre les deux hypothèses à égalité.

Kipping le dit lui-même en discussion. Mettre les deux hypothèses à égalité peut être jugé
trop généreux envers `H_S`, qui est de loin la plus complexe des deux. Il présente une
chance sur deux comme la valeur la plus généreuse que l'on puisse accorder à l'idée. Dans
l'article de *Scientific American*, Bostrom conteste de son côté ce choix de départ. Les
deux critiques vont dans des sens opposés, et c'est logique : elles portent sur le seul
nombre qui compte dans le calcul.

Son facteur de Bayes confirme le résultat central du dossier. Le fait que nous n'ayons pas
encore créé de simulations donne un facteur proche de 1, avec une légère préférence pour
`H_P`. Presque aucune information, donc : voir
[11-MATHEMATIQUES/04](../11-MATHEMATIQUES/04-sous-determination.md).

## 4. Le cas où le chiffre basculerait

Le même calcul contient une prédiction conditionnelle nette. Si notre civilisation se
mettait à produire des simulations peuplées d'êtres conscients, `H_P` serait réfutée. Il ne
resterait que `H_S`, et la probabilité d'être simulé deviendrait très élevée.

Trois réserves :

1. **La condition porte sur la conscience, pas sur l'image.** Un jeu vidéo parfait n'y
   suffit pas. Il faudrait savoir que les êtres simulés ressentent quelque chose, et
   personne ne sait l'établir : voir
   [03-CONSCIENCE/01](../03-CONSCIENCE/01-probleme-difficile-et-substrat.md).
2. **Ce point est contesté.** Teruji Thomas (*Erkenntnis* 91, 2026) réfute l'idée courante
   selon laquelle découvrir ou lancer beaucoup de simulations augmenterait forcément nos
   chances d'être simulés. `[DÉBATTU]`
3. **Le principe d'indifférence reste nécessaire.** Passer d'une proportion de réalités à
   une probabilité pour nous suppose toujours un tirage au sort que rien n'impose.

## 5. La réponse honnête

**Aucun chiffre n'est dérivable aujourd'hui.** Pas parce que les données manquent : parce
que toutes les méthodes connues rendent ce qu'on y met, soit un pari de départ, soit une
classe de référence, soit une mesure sur des ensembles infinis.

| Pour obtenir un vrai chiffre, il faudrait | État |
|---|---|
| Savoir si un calcul peut être conscient | Aucune théorie validée |
| Savoir si des civilisations avancées simulent leurs ancêtres | Inaccessible par principe |
| Une règle acceptée pour se situer parmi des observateurs | Débat ouvert, voir [10-ACTUALISATION](../10-ACTUALISATION/01-etat-de-l-art-2026.md) §12 |
| Une prédiction qui diffère de la physique ordinaire | Une seule formulée, négative à ce jour : voir [02-PHYSIQUE/02](../02-PHYSIQUE/02-signatures-testables.md) §1 |

Répondre « on ne sait pas, et voici exactement pourquoi » n'est pas une dérobade. C'est la
seule réponse que les calculs publiés autorisent.
