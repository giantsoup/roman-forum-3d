import { groundTexture, addSurroundings } from './landscape.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as THREE from 'three';

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Schematic elevation model:
 * - Forum Valley floor: y ≈ 0 (x: -66..16, z: -34..18)
 * - Velian Ridge (Arch of Titus & Basilica of Maxentius): rises gently to y ≈ 6.2 around x=48
 * - Colosseum Valley: slopes back to y ≈ 2.0 at x=95..120
 * - Palatine Hill Plateau: rises steeply south of z=20 to y ≈ 14.5..15.5 (x: -24..58, z: 26..86)
 * - Circus Maximus Valley: drops down south of z=90 to y ≈ 1.0 (z: 96..126)
 * - Capitoline Hill Ridge: rises west of x=-72 to y ≈ 17
 */
export function getTerrainHeight(x, z) {
  let h = 0;

  // 1. Velian Saddle (Arch of Titus & Temple of Venus & Roma)
  const velianX = Math.exp(-Math.pow((x - 52) / 30, 2));
  const velianZ = Math.exp(-Math.pow((z + 2) / 34, 2));
  h += 6.2 * velianX * velianZ;

  // 2. Gentle eastern Colosseum basin rise
  const eastBase = smoothstep(55, 90, x) * 1.8;
  h += eastBase;

  // 3. Palatine Hill elevated plateau (south of Forum, north of Circus Maximus)
  const palWest = smoothstep(-36, -18, x);
  const palEast = 1 - smoothstep(48, 72, x);
  const palNorth = smoothstep(14, 28, z);
  const palSouth = 1 - smoothstep(78, 94, z);
  const palMask = palWest * palEast * palNorth * palSouth;
  const palUndulation = 0.5 * Math.sin(x * 0.06) * Math.cos(z * 0.07);
  h = Math.max(h, palMask * (14.8 + palUndulation));

  // Smooth ramp up from Via di San Gregorio (SE Palatine entrance)
  const rampX = smoothstep(44, 78, x) * (1 - smoothstep(78, 98, x));
  const rampZ = smoothstep(26, 46, z) * (1 - smoothstep(68, 86, z));
  const rampH = (1 - smoothstep(46, 78, x)) * 12.5 * rampX * rampZ;
  h = Math.max(h, rampH);

  // 4. Capitoline Hill ridge on the west side (behind Temple of Saturn & Tabularium)
  const capMask = 1 - smoothstep(-94, -68, x);
  const capZ = smoothstep(-62, -40, z) * (1 - smoothstep(14, 42, z));
  h = Math.max(h, capMask * capZ * 17.5);

  // 5. Slight northern terrace along Via dei Fori Imperiali (behind Curia & Antoninus)
  const northBank = 1 - smoothstep(-56, -34, z);
  h = Math.max(h, northBank * 5.2);

  // 6. Subtle organic micro-variation on outskirts
  h += 0.14 * Math.sin(x * 0.09) * Math.sin(z * 0.09);

  // Keep central Forum Piazza crisp & flat near y = 0
  const piazzaFlat =
    smoothstep(-62, -52, x) *
    (1 - smoothstep(4, 16, x)) *
    smoothstep(-26, -18, z) *
    (1 - smoothstep(10, 18, z));
  h = THREE.MathUtils.lerp(h, 0.05, piazzaFlat * 0.85);

  return h;
}

export function createTerrain(mats) {
  const group = new THREE.Group();
  group.name = 'Terrain';

  // High-enough resolution heightfield without blowing up triangle budget (~12k tris)
  const sizeX = 280;
  const sizeZ = 220;
  const segX = 92;
  const segZ = 74;
  const geo = new THREE.PlaneGeometry(sizeX, sizeZ, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  // Offset center so terrain frames X: [-115, 165], Z: [-70, 150]
  const offsetX = 20;
  const offsetZ = 34;

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cSand = new THREE.Color(0xdcc8a2);      // warm dusty Forum earth
  const cGrass = new THREE.Color(0x81924d);     // sunlit Mediterranean grass
  const cHillGrass = new THREE.Color(0x829653); // lush Palatine & Farnese green
  const cSlope = new THREE.Color(0xb89b72);     // warm ochre tuff cliffs
  const cCircus = new THREE.Color(0x87984e);    // grassy Circus Maximus valley
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const wx = pos.getX(i) + offsetX;
    const wz = pos.getZ(i) + offsetZ;
    const wy = getTerrainHeight(wx, wz);
    pos.setXYZ(i, wx, wy, wz);

    // Estimate slope for natural hillside coloring
    const hx = getTerrainHeight(wx + 2, wz) - wy;
    const hz = getTerrainHeight(wx, wz + 2) - wy;
    const slope = Math.hypot(hx, hz) / 2;

    if (wz > 92) {
      tmp.copy(cCircus);
    } else if (wy > 10.5 && wz > 20 && wz < 88) {
      tmp.copy(cHillGrass);
      if (wx < 0 && wz < 42) tmp.lerp(new THREE.Color(0x5d7a42), 0.45); // Farnese Gardens
    } else if (slope > 0.34) {
      tmp.copy(cSlope);
    } else if (wx > -66 && wx < 28 && wz > -32 && wz < 16) {
      tmp.copy(cSand);
    } else {
      tmp.copy(cGrass).lerp(cSand, 0.35);
    }

    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: groundTexture(),
    roughness: 0.94,
    metalness: 0.0
  });
  const terrainMesh = new THREE.Mesh(geo, terrainMat);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // Forum Piazza travertine stone pavement
  const piazzaGeo = new THREE.PlaneGeometry(58, 22);
  piazzaGeo.rotateX(-Math.PI / 2);
  const pavement = mats.now.travertine.map.clone();
  pavement.repeat.set(6, 2.25);
  const piazzaMat = new THREE.MeshStandardMaterial({
    color: 0xfff8e9,
    map: pavement,
    roughness: 0.88
  });
  const piazza = new THREE.Mesh(piazzaGeo, piazzaMat);
  piazza.position.set(-36, 0.14, -7);
  piazza.receiveShadow = true;
  group.add(piazza);

  // Via Sacra paved basalt road ribbon hugging the terrain
  const viaSacraPoints = [
    [96, 10],
    [82, 10],
    [66, 7],
    [46, 4],
    [28, -4],
    [10, -8],
    [-8, -11],
    [-26, -13],
    [-46, -15],
    [-58, -16],
    [-66, -11]
  ].map(([x, z]) => new THREE.Vector3(x, getTerrainHeight(x, z) + 0.22, z));

  group.add(createRoadRibbon(viaSacraPoints, 3.8, mats.now.basaltRoad));

  // Secondary Palatine walking path (Via di San Gregorio -> Stadium -> Domus Flavia -> Farnese -> Arch of Titus)
  const palPathPts = [
    [89, 19],
    [84, 30],
    [74, 36],
    [66, 52],
    [56, 49],
    [40, 47],
    [25, 57],
    [12, 59],
    [-5, 52],
    [-6, 36],
    [-12, 29],
    [8, 24],
    [28, 16],
    [44, 6]
  ].map(([x, z]) => new THREE.Vector3(x, getTerrainHeight(x, z) + 0.2, z));

  const gravelMat = new THREE.MeshStandardMaterial({
    color: 0xd9c6a3,
    roughness: 0.95
  });
  group.add(createRoadRibbon(palPathPts, 2.5, gravelMat));

  // Circus Maximus sunken racing track footprint (south orientation landmark)
  const circusGroup = new THREE.Group();
  circusGroup.position.set(10, getTerrainHeight(10, 112) + 0.25, 112);
  const trackShape = new THREE.Shape();
  const tw = 58;
  const th = 14;
  trackShape.absarc(-tw / 2, 0, th, Math.PI / 2, (3 * Math.PI) / 2, false);
  trackShape.lineTo(tw / 2, -th);
  trackShape.absarc(tw / 2, 0, th, -Math.PI / 2, Math.PI / 2, false);
  trackShape.closePath();

  const trackGeo = new THREE.ShapeGeometry(trackShape, 24);
  trackGeo.rotateX(-Math.PI / 2);
  const trackMesh = new THREE.Mesh(
    trackGeo,
    new THREE.MeshStandardMaterial({ color: 0xcab88e, roughness: 0.95 })
  );
  trackMesh.receiveShadow = true;
  circusGroup.add(trackMesh);

  // Central grassy spina divider in Circus Maximus
  const spina = new THREE.Mesh(
    new THREE.BoxGeometry(46, 0.55, 2.4),
    new THREE.MeshStandardMaterial({ color: 0x798f55, roughness: 0.92 })
  );
  spina.position.set(0, 0.3, 0);
  circusGroup.add(spina);

  // Subtle curved southern seating embankment
  const bankMat = new THREE.MeshStandardMaterial({ color: 0x7e9257, roughness: 0.95 });
  const southBank = new THREE.Mesh(new THREE.BoxGeometry(72, 2.2, 5), bankMat);
  southBank.position.set(0, 1.0, 16.5);
  circusGroup.add(southBank);

  group.add(circusGroup);

  // Instanced Mediterranean Stone Pines (Pinus pinea) & Italian Cypresses
  group.add(createMediterraneanTrees());
  addSurroundings(group, getTerrainHeight);

  return group;
}

function createRoadRibbon(points, width, material) {
  const curve = new THREE.CatmullRomCurve3(points);
  const steps = points.length * 10;
  const positions = [];
  const uvs = [];
  const indices = [];
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const p = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(tangent, up).normalize();
    const half = width * 0.5;
    const leftPt = p.clone().addScaledVector(right, -half);
    const rightPt = p.clone().addScaledVector(right, half);
    // Re-sample ground height slightly to stay flush
    leftPt.y = getTerrainHeight(leftPt.x, leftPt.z) + 0.22;
    rightPt.y = getTerrainHeight(rightPt.x, rightPt.z) + 0.22;

    positions.push(leftPt.x, leftPt.y, leftPt.z, rightPt.x, rightPt.y, rightPt.z);
    uvs.push(0, t * 14, 1, t * 14);

    if (i < steps) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = true;
  return mesh;
}

function createMediterraneanTrees() {
  const treeGroup = new THREE.Group();
  treeGroup.name = 'Trees';

  // Iconic Rome umbrella stone pine coordinates (carefully avoiding monuments & paths)
  const pineCoords = [
    [82, 42], [78, 48], [70, 44], [64, 34], [58, 42],
    [52, 54], [48, 84], [32, 86], [4, 84], [-10, 62],
    [-16, 48], [-22, 34], [-26, 22], [18, 34], [34, 32],
    [54, 24], [62, 18], [80, -24], [58, -32], [14, -36],
    [-18, -40], [-60, -38], [-76, 12], [-56, 24], [-38, 28],
    [24, 22], [48, 22], [72, 62], [68, 76],
    ...Array.from({length: 31}, (_,i) => [i*5.4-81,-49+Math.sin(i*27)*5]),
    ...Array.from({length: 23}, (_,i) => [-34-Math.sin(i*37)*7,28+i*2.9]),
    ...Array.from({length: 23}, (_,i) => [97+Math.sin(i*13)*8,22+i*3.2]),
    ...Array.from({length: 19}, (_,i) => [-20+i*4.3,91+Math.sin(i*76)*3])
  ];

  // Tall slender Italian cypresses (Farnese Gardens, Via di San Gregorio, Vestals edge)
  const cypressCoords = [
    [76, 31], [72, 33], [79, 39], [68, 39],
    [-18, 28], [-15, 26], [-8, 26], [-5, 28], [-14, 35], [-8, 35],
    [-20, 38], [-2, 38], [22, 21], [14, 21], [4, 21],
    [36, 44], [28, 46], [-26, 46], [-24, 54], [56, 78],
    [81, 16], [97, 32], [58, -18], [16, -24]
  ];

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6e4e35, roughness: 0.95 });
  const pineCrownMat = new THREE.MeshStandardMaterial({ color: 0x547c43, flatShading:true, roughness: 0.88 });
  const cypressMat = new THREE.MeshStandardMaterial({ color: 0x2f5130, roughness: 0.9 });

  // Stone Pine instanced meshes
  const pineTrunkGeo = new THREE.CylinderGeometry(0.22, 0.36, 6.0, 6);
  pineTrunkGeo.translate(0, 1.6, 0);
  const pineCrownGeo = mergeGeometries(Array.from({length:6}, (_,i) => {
    const a = i*2*Math.PI/5;
    const lobe = new THREE.IcosahedronGeometry(1,0);
    lobe.scale(1.86,1.08,1.66);
    lobe.rotateY(a);
    lobe.translate(i?1.5*Math.cos(a):0, i?5.1+.27*Math.sin(i*14):5.9, i?1.5*Math.sin(a):0);
    return lobe;
  }));

  const pineTrunks = new THREE.InstancedMesh(pineTrunkGeo, trunkMat, pineCoords.length);
  const pineCrowns = new THREE.InstancedMesh(pineCrownGeo, pineCrownMat, pineCoords.length);
  pineCrowns.castShadow = true;

  const dummy = new THREE.Object3D();
  pineCoords.forEach(([x, z], idx) => {
    const y = Math.min(getTerrainHeight(x, z),getTerrainHeight(x+1.5,z),getTerrainHeight(x-1.5,z),getTerrainHeight(x,z-1.5),getTerrainHeight(x,z+1.5));
    const s = 0.85 + ((idx * 17) % 10) * 0.04;
    dummy.position.set(x, y - 0.15, z);
    dummy.scale.set(s, s, s);
    dummy.rotation.y = idx * 1.1;
    dummy.updateMatrix();
    pineTrunks.setMatrixAt(idx, dummy.matrix);
    pineCrowns.setMatrixAt(idx, dummy.matrix);
    pineCrowns.setColorAt(idx, new THREE.Color([0xf2efbe,0xced9cc,0xe9ffc1,0xc1e5e2][idx%4]));
  });
  treeGroup.add(pineTrunks, pineCrowns);

  // Cypress instanced meshes
  const cypGeo = new THREE.LatheGeometry([[.08,-2.8],[.64,-2.3],[.8,-1],[.58,1.2],[.22,2.7],[0,3.3]].map(p => new THREE.Vector2(...p)),8);
  cypGeo.translate(0, 3.0, 0);
  const cypTrunkGeo = new THREE.CylinderGeometry(0.14, 0.2, 1.0, 5);
  cypTrunkGeo.translate(0, 0.5, 0);

  const cypCrowns = new THREE.InstancedMesh(cypGeo, cypressMat, cypressCoords.length);
  const cypTrunks = new THREE.InstancedMesh(cypTrunkGeo, trunkMat, cypressCoords.length);
  cypCrowns.castShadow = true;

  cypressCoords.forEach(([x, z], idx) => {
    const y = Math.min(getTerrainHeight(x, z),getTerrainHeight(x+1.5,z),getTerrainHeight(x-1.5,z),getTerrainHeight(x,z-1.5),getTerrainHeight(x,z+1.5));
    const s = 0.82 + ((idx * 13) % 8) * 0.05;
    dummy.position.set(x, y - 0.1, z);
    dummy.scale.set(s, s, s);
    dummy.rotation.y = idx * 0.7;
    dummy.updateMatrix();
    cypCrowns.setMatrixAt(idx, dummy.matrix);
    cypTrunks.setMatrixAt(idx, dummy.matrix);
  });
  treeGroup.add(cypTrunks, cypCrowns);

  return treeGroup;
}
