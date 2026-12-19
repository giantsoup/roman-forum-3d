import * as THREE from 'three';
import { surface } from './textures.js';

export function createMaterials() {
  // Persistent "Now" materials (today's ruins)
  const now = {
    travertine: new THREE.MeshStandardMaterial({
      ...surface('stone', 0.36),
      color: 0xfff7ee,
      roughness: 0.85,
      metalness: 0.02
    }),
    travertineDark: new THREE.MeshStandardMaterial({
      ...surface('stone', 0.36),
      color: 0xddc5a8,
      roughness: 0.9,
      metalness: 0.02
    }),
    brick: new THREE.MeshStandardMaterial({
      ...surface('brick', 0.44),
      color: 0xfff6eb,
      roughness: 0.9,
      metalness: 0.02
    }),
    brickDark: new THREE.MeshStandardMaterial({
      ...surface('brick', 0.44),
      color: 0xd3c0ac,
      roughness: 0.92,
      metalness: 0.02
    }),
    marble: new THREE.MeshStandardMaterial({
      ...surface('marble'),
      color: 0xf4efe4,
      roughness: 0.55,
      metalness: 0.04
    }),
    cipollino: new THREE.MeshStandardMaterial({
      ...surface('marble'),
      color: 0x9ead93,
      roughness: 0.58,
      metalness: 0.05
    }),
    graniteGrey: new THREE.MeshStandardMaterial({
      ...surface('marble'),
      color: 0xaaa9ae,
      roughness: 0.72,
      metalness: 0.06
    }),
    granitePink: new THREE.MeshStandardMaterial({
      ...surface('marble'),
      color: 0xe4b6ab,
      roughness: 0.72,
      metalness: 0.06
    }),
    concreteCore: new THREE.MeshStandardMaterial({
      ...surface('rock'),
      color: 0xf5ece2,
      roughness: 0.96,
      metalness: 0.0
    }),
    water: new THREE.MeshStandardMaterial({
      ...surface('marble'),
      name: 'Pool',
      color: 0x429ba6,
      roughness: 0.39,
      metalness: 0.04
    }),
    bronze: new THREE.MeshStandardMaterial({
      color: 0x687762,
      emissive: 0x151610,
      roughness: 0.42,
      metalness: 0.36
    }),
    basaltRoad: new THREE.MeshStandardMaterial({
      ...surface('basalt', 0.57, 1.55),
      color: 0xebe7e1,
      roughness: 0.92
    }),
    flowerRed: new THREE.MeshStandardMaterial({
      color: 0xd64545,
      roughness: 0.7
    }),
    terracotta: new THREE.MeshStandardMaterial({
      ...surface('tile', 0.4),
      color: 0xc2d0da,
      roughness: 0.92
    }),
    lawn: new THREE.MeshStandardMaterial({
      ...surface('field'),
      color: 0xf5eda7,
      roughness: 1
    }),
    gardenHedge: new THREE.MeshStandardMaterial({
      ...surface('canopy'),
      color: 0x91a767,
      roughness: 0.9
    })
  };

  // Ruin-only materials (modern roof over Caesar, Baroque church facade, etc.)
  // Fade out smoothly when switching to full Ancient mode!
  const ruinOnly = {
    // The aviaries have much paler, weathered tiles than the Curia.
    aviaryRoof: new THREE.MeshStandardMaterial({
      ...surface('tile', 0.27),
      color: new THREE.Color(0.47, 0.98, 1.63),
      roughness: 0.95,
      transparent: true
    }),
    baroquePlaster: new THREE.MeshStandardMaterial({
      ...surface('marble'),
      color: 0xfff2db,
      roughness: 0.8,
      transparent: true,
      opacity: 1
    }),
    modernShelter: new THREE.MeshStandardMaterial({
      color: 0x7c766e,
      roughness: 0.75,
      transparent: true,
      opacity: 1
    })
  };

  // Ancient reconstruction materials (invisible in Now, luminous gold ghost in Blend, solid marble/terracotta in Ancient)
  const ancient = {
    marble: new THREE.MeshStandardMaterial({
      ...surface('marble'),
      color: 0xfbf7ee,
      roughness: 0.42,
      metalness: 0.05,
      transparent: true,
      opacity: 0
    }),
    travertine: new THREE.MeshStandardMaterial({
      ...surface('stone', 0.36),
      color: 0xf0e3ca,
      roughness: 0.55,
      metalness: 0.04,
      transparent: true,
      opacity: 0
    }),
    roof: new THREE.MeshStandardMaterial({
      ...surface('tile', 0.83),
      color: 0xfff4e2,
      roughness: 0.72,
      metalness: 0.04,
      transparent: true,
      opacity: 0
    }),
    gold: new THREE.MeshStandardMaterial({
      color: 0xf0c24b,
      emissive: 0x3f2b06,
      roughness: 0.36,
      metalness: 0.22,
      transparent: true,
      opacity: 0
    }),
    frescoRed: new THREE.MeshStandardMaterial({
      color: 0xa63c2c,
      roughness: 0.7,
      transparent: true,
      opacity: 0
    })
  };

  const ancientBaseColors = new Map();
  Object.values(ancient).forEach((m) => {
    ancientBaseColors.set(m, m.color.clone());
  });
  const ghostGold = new THREE.Color(0xf4cf78);
  const ghostEmissive = new THREE.Color(0xc98a20);
  const zeroEmissive = new THREE.Color(0x000000);

  /**
   * eraValue: 0.0 = Now, 0.5 = Blend, 1.0 = Ancient
   */
  function updateEraMaterials(eraValue, ancientGroups, ruinOnlyGroups) {
    const showAncient = eraValue > 0.015;
    for (const g of ancientGroups) {
      g.visible = showAncient;
    }

    // Ruin-only fades out between 0.55 and 0.95
    const ruinAlpha = 1 - THREE.MathUtils.smoothstep(eraValue, 0.55, 0.95);
    const showRuinOnly = ruinAlpha > 0.02;
    for (const g of ruinOnlyGroups) {
      g.visible = showRuinOnly;
    }
    Object.values(ruinOnly).forEach((m) => {
      m.opacity = ruinAlpha;
      m.depthWrite = ruinAlpha > 0.85;
    });

    if (!showAncient) return;

    // Ghostliness peaks around eraValue = 0.5, becomes solid near 1.0
    const ghostFactor = Math.sin(Math.min(1, eraValue) * Math.PI); // 0 at 0, 1 at 0.5, 0 at 1
    let opacity;
    if (eraValue <= 0.5) {
      opacity = THREE.MathUtils.lerp(0.0, 0.29, eraValue / 0.5);
    } else {
      opacity = THREE.MathUtils.lerp(0.29, 1.0, (eraValue - 0.5) / 0.5);
    }
    const isSolid = eraValue >= 0.94;

    Object.entries(ancient).forEach(([key, mat]) => {
      const base = ancientBaseColors.get(mat);
      if (mat.transparent === isSolid) mat.needsUpdate = true;
      mat.opacity = opacity;
      mat.transparent = !isSolid;
      mat.depthWrite = isSolid;
      // Blend toward warm luminous gold in Blend mode so ruins shine through clearly
      mat.color.copy(base).lerp(ghostGold, ghostFactor * 0.58);
      if (mat.emissive) {
        mat.emissive.copy(zeroEmissive).lerp(ghostEmissive, ghostFactor * 0.36);
      }
    });
  }

  return { now, ruinOnly, ancient, updateEraMaterials };
}
