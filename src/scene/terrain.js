import { maps, surface } from './textures.js';
import { addSurroundings } from './landscape.js';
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

  // The excavated platform cuts into the Velian slope.
  const bx = (x - 34) * 0.976 - (z + 26) * 0.218;
  const bz = (x - 34) * 0.218 + (z + 26) * 0.976;
  const edge = Math.max(Math.abs(bx) - 13, Math.abs(bz - 3.7) - 11);
  h = THREE.MathUtils.lerp(1.92, h, smoothstep(0.3, 4.5, edge));
  return h;
}

export function createTerrain(mats) {
  const group = new THREE.Group();
  group.name = 'Terrain';

  // High-enough resolution heightfield without blowing up triangle budget
  const sizeX = 280;
  const sizeZ = 220;
  const segX = 160;
  const segZ = 130;
  const geo = new THREE.PlaneGeometry(sizeX, sizeZ, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  // Offset center so terrain frames X: [-115, 165], Z: [-70, 150]
  const offsetX = 20;
  const offsetZ = 34;

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  // Blend plants, ochre soil and exposed rock by slope and excavation extent.
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + offsetX,
      z = pos.getZ(i) + offsetZ;
    const y = getTerrainHeight(x, z);
    pos.setXYZ(i, x, y, z);
    const slope = Math.hypot(getTerrainHeight(x + 1, z) - y, getTerrainHeight(x, z + 1) - y);
    const wave = Math.sin(x * 0.33 + z * 0.4) * Math.cos(z * 0.64) + Math.sin(x * 0.7 - z * 0.2) * 0.45;
    const plaza = Math.max(Math.abs(x + 18) - 45, Math.abs(z + 8) - 22);
    const arch = Math.hypot(x - 90, z - 22) - 8;
    const colosseum = Math.hypot((x - 108) * 0.86, z + 4) - 18;
    const soil = 1 - smoothstep(-1, 5, Math.min(plaza, arch, colosseum) + wave * 1.8);
    colors.set(
      [Math.max(soil, 0.09 + 0.13 * wave), smoothstep(0.36, 0.98, slope), 0.92 + 0.11 * wave],
      i * 3
    );
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const terrainMat = new THREE.MeshStandardMaterial({ vertexColors: true, map: maps.field, roughness: 1 });
  terrainMat.onBeforeCompile = (shader) => {
    shader.uniforms.soilMap = { value: maps.soil };
    shader.uniforms.cliffMap = { value: maps.rock };
    shader.fragmentShader =
      'uniform sampler2D soilMap, cliffMap;\n' +
      shader.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
      vec2 uvGround=vMapUv*vec2(26.,20.);
      vec3 field=texture2D(map,uvGround).rgb*vec3(.92,1.16,.82);
      vec3 earth=texture2D(soilMap,uvGround*1.52).rgb;
      vec3 cliff=texture2D(cliffMap,uvGround*.68).rgb;
      float breakup=(texture2D(map,uvGround*.35).g-.24)*.6;
      diffuseColor.rgb=mix(mix(field,earth,clamp(vColor.r+breakup,0.,1.)),cliff,vColor.g)*vColor.b;
    `
        )
        .replace('#include <color_fragment>', '');
  };
  const terrainMesh = new THREE.Mesh(geo, terrainMat);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // Forum Piazza travertine stone pavement
  const piazzaGeo = new THREE.PlaneGeometry(58, 22);
  piazzaGeo.rotateX(-Math.PI / 2);
  const piazzaMat = new THREE.MeshStandardMaterial({
    ...surface('paving', 0.48, 9, 3.4),
    color: 0xffeedb,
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
  // Edge stones pick out the road in shadow and follow its slope.
  const line = new THREE.CatmullRomCurve3(viaSacraPoints);
  const stoneCount = Math.floor(line.getLength() / 1.1);
  const edging = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 1),
    mats.now.travertineDark,
    stoneCount * 2
  );
  const offset = new THREE.Vector3();
  const tmp = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < stoneCount; i++) {
    const t = (i + 0.5) / stoneCount;
    const mid = line.getPointAt(t);
    const tangent = line.getTangentAt(t);
    offset.crossVectors(tangent, up).normalize();
    for (const side of [-1, 1]) {
      tmp.position.copy(mid).addScaledVector(offset, side * 1.99);
      const { x, z } = tmp.position;
      const curb = (y) => getTerrainHeight(x + tangent.x * y, z + tangent.z * y);
      tmp.position.y = curb(0) + 0.13;
      tmp.rotation.set(-Math.atan(curb(0.5) - curb(-0.5)), Math.atan2(tangent.x, tangent.z), 0, 'YXZ');
      tmp.scale.set(0.245, 0.29 + 0.075 * Math.cos(i * 27), 1.072);
      tmp.updateMatrix();
      const j = i * 2 + Number(side > 0);
      edging.setMatrixAt(j, tmp.matrix);
      edging.setColorAt(j, new THREE.Color().setScalar(0.78 + 0.19 * Math.cos(j * 44)));
    }
  }
  edging.receiveShadow = true;
  group.add(edging);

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
    map: maps.soil,
    color: 0xffedcd,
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
    new THREE.MeshStandardMaterial({ ...surface('soil', 0, 0.12), color: 0xfddbae, roughness: 0.95 })
  );
  trackMesh.receiveShadow = true;
  circusGroup.add(trackMesh);

  // Central grassy spina divider in Circus Maximus
  const spina = new THREE.Mesh(
    new THREE.BoxGeometry(46, 0.55, 2.4),
    new THREE.MeshStandardMaterial({ ...surface('field', 0, 7, 0.4), roughness: 0.92 })
  );
  spina.position.set(0, 0.3, 0);
  circusGroup.add(spina);

  // Subtle curved southern seating embankment
  const bankMat = new THREE.MeshStandardMaterial({ ...surface('field', 0, 12, 1), roughness: 0.95 });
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
    uvs.push(0, t * 42, 1, t * 42);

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
    [82, 42],
    [78, 48],
    [70, 44],
    [64, 34],
    [58, 42],
    [52, 54],
    [48, 84],
    [32, 86],
    [4, 84],
    [-10, 62],
    [-16, 48],
    [-26, 34],
    [-26, 22],
    [34, 32],
    [54, 24],
    [62, 18],
    [80, -24],
    [58, -32],
    [14, -36],
    [-18, -40],
    [-60, -38],
    [-76, 12],
    [-56, 24],
    [-38, 28],
    [24, 22],
    [48, 22],
    [72, 62],
    [68, 76],
    ...Array.from({ length: 31 }, (_, i) => [i * 5.4 - 81, -49 + Math.sin(i * 27) * 5]),
    ...Array.from({ length: 23 }, (_, i) => [-34 - Math.sin(i * 37) * 7, 28 + i * 2.9]),
    ...Array.from({ length: 23 }, (_, i) => [108 + Math.sin(i * 13) * 8, 22 + i * 3.2]),
    ...Array.from({ length: 19 }, (_, i) => [-20 + i * 4.3, 91 + Math.sin(i * 76) * 3])
  ];

  // Tall slender Italian cypresses (Farnese Gardens, Via di San Gregorio, Vestals edge)
  const cypressCoords = [
    [76, 31],
    [72, 33],
    [79, 39],
    [68, 39],
    [-23.8, 28],
    [-23.4, 32],
    [-5, 26],
    [-5, 30],
    [-23, 35],
    [-5, 36],
    [-20, 38],
    [-2, 38],
    [22, 21],
    [14, 21],
    [4, 21],
    [36, 44],
    [28, 46],
    [-26, 46],
    [-24, 54],
    [56, 78],
    [76, 16],
    [103, 35],
    [58, -18],
    [16, -24]
  ];

  const trunkMat = new THREE.MeshStandardMaterial({ map: maps.rock, color: 0x966a51, roughness: 1 });
  const pineCrownMat = new THREE.MeshStandardMaterial({
    ...surface('field', 0, 1.6),
    color: 0x95b77b,
    roughness: 1
  });
  const cypressMat = new THREE.MeshStandardMaterial({
    ...surface('field', 0, 1.5, 3),
    color: 0x619479,
    roughness: 1
  });
  const branches = [new THREE.CylinderGeometry(0.19, 0.34, 6.5, 8).translate(0, 1.82, 0)];
  const lobes = [];
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4,
      r = i < 3 ? 0.84 : 1.98 + 0.23 * Math.sin(i * 84);
    const center = new THREE.Vector3(
      Math.cos(a) * r,
      (i < 3 ? 6.4 : 5.65) + 0.27 * Math.sin(i * 21),
      Math.sin(a) * r
    );
    const start = new THREE.Vector3(0, 3.55 + Math.cos(i * 83) * 0.62, 0);
    const delta = center.clone().sub(start);
    const branch = new THREE.CylinderGeometry(0.045, 0.135, delta.length(), 5, 1, true);
    branch.applyQuaternion(
      new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize())
    );
    branch.translate(...center.clone().lerp(start, 0.5).toArray());
    branches.push(branch);
    const lobe = new THREE.IcosahedronGeometry(1, 1);
    const p = lobe.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const x = p.getX(j),
        y = p.getY(j),
        z = p.getZ(j);
      const scale =
        1 + 0.15 * Math.sin(15 * x + i) * Math.cos(z * 15 + 9 * y) + 0.07 * Math.sin(x * 16 + z * 7);
      p.setXYZ(j, x * scale, y * scale, z * scale);
    }
    lobes.push(
      lobe
        .scale(1.51, 0.96, 1.35)
        .rotateY(a)
        .translate(...center.toArray())
    );
  }
  const pineTrunkGeo = mergeGeometries(branches);
  const pineCrownGeo = mergeGeometries(lobes);
  const pineTrunks = new THREE.InstancedMesh(pineTrunkGeo, trunkMat, pineCoords.length);
  const pineCrowns = new THREE.InstancedMesh(pineCrownGeo, pineCrownMat, pineCoords.length);
  pineTrunks.castShadow = pineCrowns.receiveShadow = pineCrowns.castShadow = true;

  const dummy = new THREE.Object3D();
  pineCoords.forEach(([x, z], idx) => {
    const y = Math.min(
      getTerrainHeight(x, z),
      getTerrainHeight(x + 1.5, z),
      getTerrainHeight(x - 1.5, z),
      getTerrainHeight(x, z - 1.5),
      getTerrainHeight(x, z + 1.5)
    );
    const s = 0.85 + ((idx * 17) % 10) * 0.04;
    dummy.position.set(x, y - 0.15, z);
    dummy.scale.set(s, s, s);
    dummy.rotation.y = idx * 1.1;
    dummy.updateMatrix();
    pineTrunks.setMatrixAt(idx, dummy.matrix);
    pineCrowns.setMatrixAt(idx, dummy.matrix);
    pineCrowns.setColorAt(idx, new THREE.Color([0xf2efbe, 0xced9cc, 0xe9ffc1, 0xc1e5e2][idx % 4]));
  });
  treeGroup.add(pineTrunks, pineCrowns);

  // Cypress instanced meshes
  const cypGeo = new THREE.LatheGeometry(
    [
      [0.08, -2.8],
      [0.64, -2.3],
      [0.8, -1],
      [0.58, 1.2],
      [0.22, 2.7],
      [0, 3.3]
    ].map((p) => new THREE.Vector2(...p)),
    8
  );
  const coords = cypGeo.attributes.position;
  for (let i = 0; i < coords.count; i++) {
    const n = 1 + 0.13 * Math.sin(coords.getX(i) * 28 + coords.getY(i) * 2 + coords.getZ(i) * 17);
    coords.setXYZ(i, coords.getX(i) * n, coords.getY(i), coords.getZ(i) * n);
  }
  cypGeo.translate(0, 3.0, 0);
  const cypTrunkGeo = new THREE.CylinderGeometry(0.14, 0.2, 1.0, 5);
  cypTrunkGeo.translate(0, 0.5, 0);

  const cypCrowns = new THREE.InstancedMesh(cypGeo, cypressMat, cypressCoords.length);
  const cypTrunks = new THREE.InstancedMesh(cypTrunkGeo, trunkMat, cypressCoords.length);
  cypCrowns.castShadow = true;

  cypressCoords.forEach(([x, z], idx) => {
    const y = Math.min(
      getTerrainHeight(x, z),
      getTerrainHeight(x + 1.5, z),
      getTerrainHeight(x - 1.5, z),
      getTerrainHeight(x, z - 1.5),
      getTerrainHeight(x, z + 1.5)
    );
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
