# Église de Saint-Basile — Reconstruction 3D

Étude volumétrique interactive de l'église de Saint-Basile-de-Portneuf (Québec), réalisée avec Three.js, TypeScript strict et Vite.

Version **0.2** — géométrie recalibrée sur les quatre élévations photographiques de référence (façade, flancs gauche/droit, chevet).

## Démarrer

```bash
npm install
npm run dev
```

Ouvrir l'URL locale affichée par Vite.

## Commandes

- `npm run dev` — serveur de développement
- `npm run build` — vérification TypeScript + compilation
- `npm run preview` — prévisualisation du build

## Contrôles

- Glisser dans la vue : orbiter autour de l'édifice
- Molette : zoom
- Barre inférieure : façade, flanc gauche, arrière, vue aérienne
- Bouton ↺ : revenir à la vue sélectionnée

## État de la reconstruction — V0.2

La scène reprend les masses et la **bichromie** visibles sur les photos :

- **Socle** en pierre sombre (murs bas, base de la façade)
- **Étages supérieurs** en cladding clair (façade, clocher, parties hautes de la nef)
- **Nef** longue avec rythme de ~7 baies cintrées + oculi
- **Façade** à trois portails, baie centrale haute, rose, tourelles d'angle
- **Clocher** à étages décroissants, ouvertures de beffroi, flèche élancée + croix
- **Chevet** semi-circulaire + annexes / sacristies à toitures métalliques
- Toiture à joints debout (standing-seam) de teinte claire

**Important :** il s'agit toujours d'une maquette d'interprétation. Les dimensions absolues, les proportions cachées et les détails de menuiserie ne sont pas encore relevés sur site. Ce modèle ne constitue pas un relevé architectural certifié.

## Prochaines étapes

1. Relevé des dimensions extérieures et des niveaux
2. Photos rapprochées du clocher, des baies et du chevet
3. Textures de pierre, joints, couvertures métalliques et menuiserie
4. Affinage du chevet et des annexes à partir de mesures
5. Éventuelle conversion vers un pipeline glTF pour itérations plus fines

## Stack

- Three.js
- TypeScript strict
- Vite
- WebGL
