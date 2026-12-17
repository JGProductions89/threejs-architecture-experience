# Église de Saint-Basile — Reconstruction 3D

Première étude volumétrique interactive de l'église de Saint-Basile-de-Portneuf, réalisée avec Three.js, TypeScript et Vite.

## Démarrer

```bash
npm install
npm run dev
```

Ouvrir l'URL locale affichée par Vite.

## Commandes

- `npm run dev` : serveur de développement.
- `npm run build` : vérification TypeScript et compilation.
- `npm run preview` : prévisualisation du build.

## Contrôles

- Glisser dans la vue : orbiter autour de l'édifice.
- Molette : zoom.
- Barre inférieure : façade, flanc gauche, arrière et vue aérienne.
- Bouton ↺ : revenir à la vue sélectionnée.

## État de la reconstruction — V0.1

La scène établit les masses principales : nef, toiture à deux versants, façade à trois accès, ouvertures cintrées, clocher à étages, flèches latérales et volumes arrière simplifiés. Le terrain et quelques silhouettes d'arbres donnent une première échelle au bâtiment.

**Important :** il s'agit d'une maquette d'interprétation basée sur quatre vues photographiques. Les dimensions, proportions cachées, détails du chevet, hauteurs et matériaux ne sont pas encore relevés. Ce modèle ne constitue pas un relevé architectural certifié.

## Prochaine étape : précision historique

1. Relever les dimensions extérieures et les niveaux.
2. Documenter les détails du clocher et des ouvertures avec des photos rapprochées.
3. Calibrer les proportions à partir des quatre élévations photographiques.
4. Ajouter les textures de pierre, les joints, les couvertures métalliques et les détails de menuiserie.
5. Remplacer les volumes arrière provisoires par une géométrie fidèle.

## Stack

- Three.js
- TypeScript strict
- Vite
- WebGL
