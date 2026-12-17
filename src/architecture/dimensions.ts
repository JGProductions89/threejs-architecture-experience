/**
 * Dimensions relatives centralisées — Église de Saint-Basile-de-Portneuf
 * Aucune cote « magique » dans les builders. Unités arbitraires cohérentes.
 * Système : X = largeur, Y = hauteur, Z = longueur (façade = Z négatif).
 */

export const DIM = {
  groundY: 0,

  nave: {
    width: 14.2,
    length: 34.0,
    stoneHeight: 4.35,
    wallHeight: 9.0,
    ridgeHeight: 13.05,
    zCenter: 3.0,
    bayCount: 7,
    baySpacing: 4.05,
    firstBayZ: -11.15,
  },

  facade: {
    z: -14.55,
    width: 14.6,
    stoneHeight: 4.5,
    totalHeight: 10.4,
    centralBayWidth: 8.9,
    centralBayDepth: 0.95,
    portalXs: [-4.35, 0, 4.35] as const,
    portalWidths: [1.55, 2.0, 1.55] as const,
    portalHeight: 3.15,
    portalCentralHeight: 3.45,
  },

  cornerTurret: {
    x: 6.95,
    baseWidth: 0.55,
    shaftHeight: 2.5,
    shaftRadius: 0.34,
    spireHeight: 1.75,
    spireRadius: 0.55,
  },

  tower: {
    z: -15.15,
    stages: [
      { w: 5.05, d: 4.65, h: 4.1, y: 10.15 },
      { w: 4.4, d: 4.2, h: 3.45, y: 14.25 },
      { w: 3.6, d: 3.55, h: 3.85, y: 17.7 },
      { w: 3.0, d: 3.0, h: 2.85, y: 21.55 },
    ] as const,
    cupolaRadius: 1.48,
    cupolaY: 24.45,
    spireHeight: 6.5,
    spireRadius: 0.78,
    spireY: 28.5,
    crossHeight: 2.05,
  },

  apse: {
    z: 21.3,
    width: 10.9,
    stoneHeight: 4.15,
    claddingHeight: 3.55,
    depth: 6.6,
    roofRadius: 6.15,
    roofHeight: 2.75,
    roofY: 9.0,
  },

  annex: {
    right: { x: 5.9, z: 24.6, w: 6.3, d: 5.6, stoneH: 3.7, cladH: 2.55 },
    left: { x: -5.3, z: 23.9, w: 5.6, d: 4.9, stoneH: 3.55, cladH: 2.35 },
  },

  secondaryTurret: {
    x: -3.5,
    z: 18.4,
    w: 2.45,
    h: 3.25,
    y: 10.15,
    spireH: 2.55,
    spireR: 1.3,
  },

  window: {
    sideWidth: 1.18,
    sideHeight: 3.3,
    sideSillY: 2.3,
    oculusRadius: 0.38,
    oculusY: 7.5,
    facadeCentralWidth: 1.55,
    facadeCentralHeight: 4.0,
    facadeCentralY: 5.85,
  },
} as const;

export type Dimensions = typeof DIM;
