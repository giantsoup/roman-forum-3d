import { site, approach, palatinePath, sacredWay } from '../data/site.js';
import { maps, surface } from './textures.js';
import { addSurroundings } from './landscape.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as THREE from 'three';

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

// The long axis of the valley is the local X axis. The broad upper terrace
// narrows toward the Forum, with a gentler approach from San Gregorio.
export function getTerrainHeight(x, z) {
  const ridge = 6.2 * Math.exp(-(((x - 45) / 30) ** 2 + ((z + 2) / 34) ** 2));
  const west = smoothstep(-31 + 0.19 * z, -12 + 0.19 * z, x);
  const east = 1 - smoothstep(71 + z * 0.1, 92 + z * 0.1, x);
  const toe = 10 + 0.002 * (x - 8) ** 2;
  const north = smoothstep(toe, toe + 14 + 0.28 * Math.max(0, x - 22), z);
  const south = 1 - smoothstep(100 + 0.09 * x, 115 + 0.09 * x, z);
  const plateau = west * east * north * south * (14.9 + 0.22 * Math.sin(x * 0.1) * Math.cos(z * 0.07));
  const capitoline =
    (1 - smoothstep(-91, -71, x)) * smoothstep(-62, -36, z) * (1 - smoothstep(14, 41, z)) * 17.5;
  const bank = (1 - smoothstep(-60, -36, z)) * 5.2;
  let h = Math.max(plateau, capitoline, bank, ridge, smoothstep(67, 90, x) * 1.8);
  h += 0.1 * Math.sin(x * 0.09) * Math.sin(z * 0.09);
  // Keep the Forum pavement, the Colosseum apron and the racecourse level.
  h = THREE.MathUtils.lerp(0.04, h, smoothstep(0, 12, Math.max(x + 1, -x - 71, -z - 32, z - 12)));
  h = THREE.MathUtils.lerp(1.8, h, smoothstep(25, 33, Math.hypot(x - 115, z + 28)));
  h = THREE.MathUtils.lerp(h, 0.45, smoothstep(110, 120, z));

  // Flat excavation beneath the surviving northern aisle and the ancient nave.
  const [mx, mz, angle] = site.maxentius;
  const bx = (x - mx) * Math.cos(angle) - (z - mz) * Math.sin(angle);
  const bz = (x - mx) * Math.sin(angle) + (z - mz) * Math.cos(angle);
  const edge = Math.max(Math.abs(bx) - 13, Math.abs(bz - 3.7) - 11);
  return THREE.MathUtils.lerp(1.92, h, smoothstep(0.3, 4.5, edge));
}

export function createTerrain(mats) {
  const group = new THREE.Group();
  group.name = 'Terrain';

  // High-enough resolution heightfield without blowing up triangle budget
  const sizeX = 310;
  const sizeZ = 264;
  const segX = 192;
  const segZ = 162;
  const geo = new THREE.PlaneGeometry(sizeX, sizeZ, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const offsetX = 20;
  const offsetZ = 44;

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
    const plaza = Math.max(Math.abs(x + 26) - 42, Math.abs(z + 7) - 15);
    const arch = Math.hypot(x - 92, z) - 9;
    const colosseum = Math.hypot((x - 115) * 0.86, z + 28) - 23;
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
  const piazzaGeo = new THREE.PlaneGeometry(30, 13);
  piazzaGeo.rotateX(-Math.PI / 2);
  const piazzaMat = new THREE.MeshStandardMaterial({
    ...surface('paving', 0.48, 9, 3.4),
    color: 0xffeedb,
    roughness: 0.88
  });
  const piazza = new THREE.Mesh(piazzaGeo, piazzaMat);
  piazza.position.set(-41, 0.14, -6.6);
  piazza.rotation.y = 0.055;
  piazza.receiveShadow = true;
  group.add(piazza);

  // Via Sacra paved basalt road ribbon hugging the terrain
  const drape = (points) => points.map(([x, z]) => new THREE.Vector3(x, getTerrainHeight(x, z) + 0.22, z));
  const viaSacraPoints = drape(sacredWay);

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

  // Footpaths and perimeter roads use the same site plan as the dashed tour.
  const gravelMat = new THREE.MeshStandardMaterial({
    map: maps.soil,
    color: 0xffedcd,
    roughness: 0.95
  });
  for (const path of [
    palatinePath,
    approach,
    [
      [-11, 15],
      [3, 14],
      [24, 13],
      [39, 9],
      [42, 5]
    ],
    [
      [43, 16],
      [46, 31],
      [48, 42],
      [58, 44],
      [71, 42],
      [81, 36],
      [86, 21],
      [84, 8],
      [68, 6],
      [48, 6]
    ],
    [
      [43, 21],
      [44, 35],
      [47, 45]
    ],
    [
      [4, 30],
      [-8, 31],
      [-7, 44],
      [7, 45],
      [13, 39]
    ],
    [
      [4, 31],
      [4, 44],
      [3, 52],
      [14, 54],
      [19, 43]
    ],
    [
      [18, 42],
      [19, 54],
      [19, 70],
      [21, 82],
      [29, 91]
    ],
    [
      [58, 13],
      [72, 13],
      [72, 33],
      [53, 33],
      [53, 13],
      [58, 13]
    ],
    [
      [48, 43],
      [64, 41],
      [72, 33]
    ],
    [
      [-55, 0],
      [-43, -1.5],
      [-30, -2],
      [-19, -1],
      [-18, -6]
    ],
    [
      [-29, -14],
      [-29, -5],
      [-31, -1]
    ]
  ])
    group.add(createRoadRibbon(drape(path), 1.52, gravelMat, 0.15));
  for (const road of [
    [
      [85, -43],
      [85, -25],
      [87, -8],
      [88, 2],
      [96, 8],
      [99, 16],
      [108, 57],
      [119, 97],
      [125, 121],
      [131, 143],
      [140, 165]
    ],
    [
      [95, 8],
      [104, 5],
      [119, 0],
      [137, -6],
      [151, -11],
      [166, -13]
    ],
    [
      [-104, 68],
      [-73, 74],
      [-30, 102],
      [-21, 106],
      [13, 111],
      [50, 114],
      [89, 117],
      [125, 121]
    ],
    [
      [-118, -65],
      [-74, -48],
      [-41, -43],
      [-7, -41],
      [27, -42],
      [57, -43],
      [85, -43],
      [100, -51],
      [123, -53],
      [146, -50],
      [168, -40]
    ],
    [
      [-65, 18],
      [-64, 32],
      [-67, 49],
      [-54, 66],
      [-30, 102]
    ]
  ])
    group.add(createRoadRibbon(drape(road), 4, mats.now.basaltRoad));

  // Circus Maximus sunken racing track footprint (south orientation landmark)
  const circusGroup = new THREE.Group();
  const [cx, cz, yaw] = site.circus;
  circusGroup.position.set(cx, getTerrainHeight(cx, cz) + 0.25, cz);
  circusGroup.rotation.y = yaw;
  circusGroup.scale.set(1.77, 1, 1.16);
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

function createRoadRibbon(points, width, material, lift = 0.22) {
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
    leftPt.y = getTerrainHeight(leftPt.x, leftPt.z) + lift;
    rightPt.y = getTerrainHeight(rightPt.x, rightPt.z) + lift;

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

  // Crowns follow the belts around the hill. Keep the open Forum, palace
  // courtyards, arena plaza and stadium lawn clear.
  const pineCoords = [
    // Southern edge of the Basilica Julia and Via Nova
    [-57, 16],
    [-51, 16],
    [-45, 17],
    [-40, 16],
    [-35, 16],
    [-30, 17],
    [-22, 19],
    [-12, 18],
    [-4, 17],
    [2, 18],
    [22, 8],
    [28, 7],
    [34, 6],
    [35, -9],
    [40, -12],
    // Farnese grove, west and south of the parterres
    [-12, 25],
    [-7, 23],
    [-3, 24],
    [-15, 34],
    [-10, 37],
    [-16, 41],
    [-11, 47],
    [-6, 51],
    [-2, 49],
    [2, 56],
    [8, 52],
    [12, 58],
    [16, 56],
    [22, 49],
    [24, 44],
    [29, 37],
    [32, 32],
    [31, 27],
    [32, 17],
    [37, 19],
    [36, 35],
    [37, 41],
    // Western slope and the terraces facing the Circus
    [-14, 57],
    [-18, 64],
    [-11, 69],
    [-7, 78],
    [-2, 83],
    [3, 92],
    [8, 94],
    [15, 97],
    [21, 98],
    [27, 103],
    [31, 96],
    [33, 104],
    [40, 107],
    [49, 108],
    [55, 109],
    [77, 109],
    [86, 111],
    // Clivus Palatinus, Vigna Barberini and the San Gregorio approach
    [48, 12],
    [54, 10],
    [62, 9],
    [69, 10],
    [74, 12],
    [80, 14],
    [81, 23],
    [79, 30],
    [74, 38],
    [62, 40],
    [55, 39],
    [49, 35],
    [48, 28],
    [50, 22],
    [57, 48],
    [65, 48],
    [72, 51],
    [77, 56],
    [82, 50],
    [86, 45],
    [91, 39],
    [89, 32],
    [90, 24],
    [102, 12],
    [95, 29],
    [97, 39],
    [99, 48],
    [83, 66],
    [78, 72],
    [84, 76],
    [79, 83],
    [86, 88],
    [90, 94],
    [99, 98],
    [105, 90],
    [112, 103],
    [110, 68],
    [115, 69],
    [112, 52],
    [109, 37],
    [106, 20],
    [113, 9],
    [127, 4],
    [134, 9],
    [-69, -29],
    [-62, -33],
    [-53, -36],
    [-37, -33],
    [-15, -35],
    [0, -33],
    [46, -35],
    [69, -36]
  ];
  const cypressCoords = [
    [0, 28],
    [0, 34],
    [0, 40],
    [7, 48],
    [12, 48],
    [17, 46],
    [25, 22],
    [26, 28],
    [27, 34],
    [38, 24],
    [38, 28],
    [39, 32],
    [39, 36],
    [49, 10],
    [49, 15],
    [49, 20],
    [54, 4],
    [59, 3],
    [64, 2],
    [69, 1],
    [74, 0],
    [79, -1],
    [88, 51],
    [92, 52],
    [96, 52],
    [99, 62],
    [95, 63],
    [91, 65],
    [12, 70],
    [12, 77],
    [14, 85],
    [26, 92],
    [32, 91],
    [-18, 16],
    [-4, 12],
    [6, 11],
    [11, 10]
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
    const s = 0.63 + ((idx * 17) % 10) * 0.034;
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
