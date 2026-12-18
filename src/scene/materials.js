import * as THREE from 'three';

function makeCanvasTexture(width, height, drawFn, repeatX = 1, repeatY = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createTravertineTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#DFCFAE';
    ctx.fillRect(0, 0, w, h);
    // Horizontal ashlar courses
    const rows = 8;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      const offset = (r % 2) * 32;
      for (let x = -32; x < w; x += 64) {
        const shade = (Math.sin(r * 7.1 + x * 0.13) * 0.5 + 0.5) * 14 - 7;
        ctx.fillStyle = `rgb(${222 + shade}, ${205 + shade}, ${174 + shade})`;
        ctx.fillRect(x + offset + 1, y + 1, 62, rh - 2);
      }
      ctx.fillStyle = 'rgba(130, 108, 82, 0.28)';
      ctx.fillRect(0, y, w, 1.5);
    }
    // Subtle pores
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(110,90,65,0.12)' : 'rgba(255,248,235,0.14)';
      ctx.fillRect((i * 53) % w, (i * 97) % h, 5, 1.5);
    }
  }, 2, 2);
}

function createBrickTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#A86246';
    ctx.fillRect(0, 0, w, h);
    const rows = 16;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      const offset = (r % 2) * 24;
      for (let x = -24; x < w; x += 48) {
        const v = ((r * 17 + x * 3) % 23) - 11;
        ctx.fillStyle = `rgb(${178 + v}, ${103 + v * 0.6}, ${74 + v * 0.5})`;
        ctx.fillRect(x + offset + 1, y + 1, 46, rh - 2.2);
      }
      ctx.fillStyle = 'rgba(218, 200, 176, 0.35)';
      ctx.fillRect(0, y, w, 1.8);
    }
  }, 3, 3);
}

function createMarbleTexture(tint = '#F4EFE4', vein = 'rgba(165, 155, 138, 0.22)') {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = vein;
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      let y = (i * 29) % h;
      ctx.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) {
        y += Math.sin(x * 0.04 + i * 1.7) * 8;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }, 2, 2);
}

function createRoofTileTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#C45A38';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) {
      ctx.fillStyle = 'rgba(255, 195, 150, 0.18)';
      ctx.fillRect(x + 2, 0, 5, h);
      ctx.fillStyle = 'rgba(85, 28, 15, 0.24)';
      ctx.fillRect(x + 12, 0, 3, h);
    }
    for (let y = 0; y < h; y += 24) {
      ctx.fillStyle = 'rgba(70, 22, 12, 0.2)';
      ctx.fillRect(0, y, w, 2);
    }
  }, 3, 3);
}

function createBasaltRoadTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#8F877B';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 26) {
      for (let x = 0; x < w; x += 30) {
        const jx = ((x * 13 + y * 7) % 7) - 3;
        const jy = ((x * 5 + y * 11) % 7) - 3;
        const v = ((x + y * 3) % 24) - 12;
        ctx.fillStyle = `rgb(${128 + v}, ${123 + v}, ${116 + v})`;
        ctx.beginPath();
        ctx.roundRect(x + jx + 2, y + jy + 2, 24, 20, 5);
        ctx.fill();
      }
    }
  }, 4, 24);
}

export function createMaterials() {
  const travTex = createTravertineTexture();
  const brickTex = createBrickTexture();
  const marbleTex = createMarbleTexture('#F5F0E6', 'rgba(165, 155, 140, 0.22)');
  const cipollinoTex = createMarbleTexture('#CED6C6', 'rgba(78, 108, 84, 0.32)');
  const roofTex = createRoofTileTexture();
  const basaltTex = createBasaltRoadTexture();

  // Persistent "Now" materials (today's ruins)
  const now = {
    travertine: new THREE.MeshStandardMaterial({
      map: travTex,
      color: 0xe6d7b9,
      roughness: 0.85,
      metalness: 0.02
    }),
    travertineDark: new THREE.MeshStandardMaterial({
      map: travTex,
      color: 0xc2b192,
      roughness: 0.9,
      metalness: 0.02
    }),
    brick: new THREE.MeshStandardMaterial({
      map: brickTex,
      color: 0xf4d8c8,
      roughness: 0.9,
      metalness: 0.02
    }),
    brickDark: new THREE.MeshStandardMaterial({
      map: brickTex,
      color: 0xd9b39d,
      roughness: 0.92,
      metalness: 0.02
    }),
    marble: new THREE.MeshStandardMaterial({
      map: marbleTex,
      color: 0xf4efe4,
      roughness: 0.55,
      metalness: 0.04
    }),
    cipollino: new THREE.MeshStandardMaterial({
      map: cipollinoTex,
      color: 0xd0d9c8,
      roughness: 0.58,
      metalness: 0.05
    }),
    graniteGrey: new THREE.MeshStandardMaterial({
      color: 0x9a9894,
      roughness: 0.72,
      metalness: 0.06
    }),
    granitePink: new THREE.MeshStandardMaterial({
      color: 0xb99d91,
      roughness: 0.72,
      metalness: 0.06
    }),
    concreteCore: new THREE.MeshStandardMaterial({
      color: 0xb59c7c,
      roughness: 0.96,
      metalness: 0.0
    }),
    water: new THREE.MeshStandardMaterial({
      color: 0x4f9da6,
      roughness: 0.18,
      metalness: 0.15
    }),
    bronze: new THREE.MeshStandardMaterial({
      color: 0x5c4a32,
      roughness: 0.42,
      metalness: 0.65
    }),
    basaltRoad: new THREE.MeshStandardMaterial({
      map: basaltTex,
      color: 0x9e9588,
      roughness: 0.92
    }),
    flowerRed: new THREE.MeshStandardMaterial({
      color: 0xd64545,
      roughness: 0.7
    }),
    gardenHedge: new THREE.MeshStandardMaterial({
      color: 0x4a6b3d,
      roughness: 0.9
    })
  };

  // Ruin-only materials (modern roof over Caesar, Baroque church facade, etc.)
  // Fade out smoothly when switching to full Ancient mode!
  const ruinOnly = {
    baroquePlaster: new THREE.MeshStandardMaterial({
      color: 0xe8d4b0,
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
      map: marbleTex,
      color: 0xfbf7ee,
      roughness: 0.42,
      metalness: 0.05,
      transparent: true,
      opacity: 0
    }),
    travertine: new THREE.MeshStandardMaterial({
      map: travTex,
      color: 0xf0e3ca,
      roughness: 0.55,
      metalness: 0.04,
      transparent: true,
      opacity: 0
    }),
    roof: new THREE.MeshStandardMaterial({
      map: roofTex,
      color: 0xd1613b,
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
    }),
    flame: new THREE.MeshBasicMaterial({
      color: 0xffa62b,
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
      opacity = THREE.MathUtils.lerp(0.0, 0.44, eraValue / 0.5);
    } else {
      opacity = THREE.MathUtils.lerp(0.44, 1.0, (eraValue - 0.5) / 0.5);
    }
    const isSolid = eraValue >= 0.94;

    Object.entries(ancient).forEach(([key, mat]) => {
      const base = ancientBaseColors.get(mat);
      if (key === 'flame') {
        mat.opacity = Math.min(1, eraValue * 1.4);
        return;
      }
      mat.opacity = opacity;
      mat.transparent = !isSolid;
      mat.depthWrite = isSolid;
      // Blend toward warm luminous gold in Blend mode so ruins shine through clearly
      mat.color.copy(base).lerp(ghostGold, ghostFactor * 0.58);
      if (mat.emissive) {
        mat.emissive.copy(zeroEmissive).lerp(ghostEmissive, ghostFactor * 0.36);
      }
      mat.needsUpdate = false;
    });
  }

  return { now, ruinOnly, ancient, updateEraMaterials };
}
