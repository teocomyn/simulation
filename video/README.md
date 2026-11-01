# Teaser vidéo du Dossier Simulation

Vidéo de 25 secondes qui résume la thèse du dossier, dans le style d'un montage
« voyage intérieur » : œil en macro, sphère filaire, bruit vidéo, microscope, IRM,
galaxie, et un personnage en chute qui revient d'un plan à l'autre.

Toutes les images sont dessinées par code (Canvas 2D, rendu image par image avec
Remotion) et la bande-son est synthétisée par `scripts/sound.py`. Aucune image, vidéo
ou musique externe : rien n'est soumis à des droits tiers.

## Fichiers

| Fichier | Rôle |
|---|---|
| `timeline.json` | Ordre et durée des scènes, en images à 30 i/s. Lu par la vidéo et par la bande-son |
| `src/Film.tsx` | Les scènes et leurs textes |
| `src/lib/draw.ts` | Les dessins : œil, sphère, lignes bleues, microscope, grille, IRM, galaxie, personnage |
| `src/components.tsx` | Polices, calque canvas, grain de pellicule, textes à apparition glitch |
| `scripts/sound.py` | Bande-son calée sur `timeline.json` |

## Commandes

```bash
npm install
npm run audio            # régénère public/sound.wav après un changement de timeline
npm run studio           # aperçu interactif dans le navigateur
npm run render:vertical  # out/simulation-vertical.mp4, 1080 × 1920
npm run render:paysage   # out/simulation-paysage.mp4, 1920 × 1080
```

Modifier un texte : éditer la scène dans `src/Film.tsx`. Changer une durée : éditer
`timeline.json`, puis relancer `npm run audio` pour recaler le son.

Le rendu utilise le navigateur sans interface de Remotion. Avec le Chrome installé,
certaines images sortent avec la moitié basse dupliquée.

Licence Remotion : gratuite pour un particulier ou une entreprise de trois salariés au
plus ; au-delà, une licence entreprise est requise.
