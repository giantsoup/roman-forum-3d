import { maps } from './textures.js';
import { addNorthFrontage } from './northFrontage.js';
import { addCityBlocks } from './cityBlocks.js';
import { nearStreet } from './streets.js';
import * as THREE from 'three';

// Seeded detail keeps the same landscape on every device.
function randomSeries(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}

export function addSurroundings(group, height) {
  const random = randomSeries(9871);
  const tmp = new THREE.Object3D();
  const blocks = [];
  const roofs = [];
  const woods = [];
  const stones = [];
  const hills = [];
  const shrubs = [];
  const foliage = [];
  const flowers = [];
  const facade = document.createElement('canvas');
  facade.width = 128;
  facade.height = 128;
  const paint = facade.getContext('2d');
  paint.fillStyle = '#fff9f1';
  paint.fillRect(0, 0, 128, 128);
  for (let row = 0; row < 4; row++) {
    paint.fillStyle = '#eaded1';
    paint.fillRect(0, row * 32 + 30, 128, 2);
    for (let col = 0; col < 4; col++) {
      paint.fillStyle = '#ad9989';
      paint.fillRect(10 + 32 * col, 8 + 32 * row, 12, 17);
      paint.fillStyle = '#e9d8c8';
      paint.fillRect(8 + 32 * col, 25 + 32 * row, 16, 2);
    }
  }
  const windowMap = new THREE.CanvasTexture(facade);
  windowMap.colorSpace = THREE.SRGBColorSpace;
  function addBatch(items, geo, shadows = false) {
    const mesh = new THREE.InstancedMesh(
      geo,
      new THREE.MeshLambertMaterial({ flatShading: items !== hills }),
      items.length
    );
    items.forEach(([x, y, z, w, h, d, angle, tint], i) => {
      tmp.position.set(x, y, z);
      tmp.scale.set(w, h, d);
      tmp.rotation.y = angle;
      tmp.updateMatrix();
      mesh.setMatrixAt(i, tmp.matrix);
      mesh.setColorAt(i, new THREE.Color(tint));
    });
    if (items === foliage || items === flowers) {
      mesh.material.side = THREE.DoubleSide;
      mesh.receiveShadow = true;
    }
    if (items === blocks) mesh.material.map = windowMap;
    if (items === stones && maps.rock) {
      mesh.material.map = maps.rock;
      mesh.material.color.setRGB(1.4, 1.65, 1.98);
    }
    if (items === shrubs || items === woods) {
      mesh.material.map = maps.canopy ?? null;
      if (maps.canopy) mesh.material.color.multiplyScalar(2.05);
      if (items === woods) mesh.material.flatShading = false;
    }
    mesh.receiveShadow ||= shadows;
    mesh.castShadow = shadows;
    group.add(mesh);
  }

  const apron = new THREE.Mesh(
    new THREE.CircleGeometry(395, 56),
    new THREE.MeshLambertMaterial({ color: 0x959961 })
  );
  apron.rotation.x = -Math.PI / 2;
  apron.position.y = -0.6;
  group.add(apron);
  // Atmospheric backdrop outside the archaeological model.
  for (let i = 0; i < 42; i++) {
    const a = i * 2.4,
      r = 224 + random() * 100;
    hills.push([
      Math.cos(a) * r,
      -13,
      Math.sin(a) * r,
      78,
      18 + random() * 16,
      62,
      a,
      i % 2 ? 0x889e86 : 0xa2ad91
    ]);
  }
  for (let i = 0; i < 470; i++) {
    const a = i * 2.4,
      r = 1 + random() * 0.86;
    const x = 22 + Math.cos(a) * r * 150,
      z = 37 + Math.sin(a) * r * 128;
    if (x > -49 && x < 132 && z > 87 && z < 167) continue;
    if (x > 76 && x < 153 && z > -61 && z < 40) continue;
    const w = 6 + random() * 11,
      d = 6 + random() * 9,
      h = 4 + random() * 10;
    // Keep the distant skyline beyond the surveyed frontages.
    if ((x > -144 && x < 192 && z > -124 && z < 177) || nearStreet(x, z, Math.hypot(w, d) / 2)) continue;
    const yaw = Math.round(a * 1.5) / 1.5;
    const tint = [0xcaad8e, 0xe5cda7, 0xc99470, 0xd4bda0, 0xcbb5a2][i % 5];
    blocks.push([x, h / 2 - 1, z, w, h, d, yaw, tint]);
    roofs.push([x, h - 0.35, z, w * 0.76, 1.8, d * 0.76, yaw + Math.PI / 4, 0xad6950]);
  }
  addCityBlocks(group, height);
  addNorthFrontage(group, height);

  // The Celio is mostly wooded up to the tram paths, with a break for
  // the pale rectangular building and the nearby garden.
  for (const [cx, cz, rx, rz] of [
    [121, 24, 6, 13],
    [139, 10, 9, 12],
    [150, 4, 7, 17],
    [155, 21, 12, 7],
    [143, 33, 6, 12],
    [133, 67, 5, 5],
    [131, 87, 4, 9],
    [145, 85, 11, 7],
    [99, -72, 6, 6],
    [113, -70, 10, 6],
    [-89, 43, 11, 7],
    [-101, 35, 8, 8]
  ]) {
    for (let i = 0; i < 22; i++) {
      const x = cx + rx * (random() * 2 - 1),
        z = cz + rz * (random() * 2 - 1);
      if (nearStreet(x, z, 1.7)) continue;
      const s = 1.6 + random() * 1.8;
      woods.push([
        x,
        height(x, z) + 1.2,
        z,
        s,
        s * (1 + random() * 0.62),
        s,
        i,
        [0x45663b, 0x576c42, 0x3a5947][i % 3]
      ]);
    }
  }
  for (let i = 0; i < 300; i++) {
    const a = i * 2.399,
      r = 0.88 + random() * 0.35;
    const x = 10 + Math.cos(a) * 140 * r,
      z = 28 + Math.sin(a) * 105 * r;
    if (x > -48 && x < 134 && z > 85) continue;
    if (x > 77 && x < 149 && z > -63 && z < 44) continue;
    if (x < -68 && x > -108 && z < 22 && z > -49) continue;
    if ((x > -140 && x < 188 && z > -107 && z < 172) || nearStreet(x, z, 2.4)) continue;
    const size = 1.6 + random() * 3.3;
    woods.push([
      x,
      height(x, z),
      z,
      size,
      size * (0.85 + random()),
      size,
      a,
      [0x496541, 0x63783c, 0x395d43][i % 3]
    ]);
  }
  // Tumbled limestone blocks at the edges of excavated foundations.
  for (const [cx, cz, length] of [
    [-47, 17, 23],
    [-27, -31, 16],
    [3, -18, 9],
    [21, -11, 17],
    [22, 32, 8],
    [11, 70, 12],
    [62, 63, 10],
    [-64, -24, 9],
    [-39, -35, 15],
    [67, -32, 21],
    [44, 104, 12],
    [83, 97, 14]
  ]) {
    for (let i = 0; i < 26; i++) {
      const x = cx + (random() - 0.5) * length,
        z = cz + (random() - 0.5) * 4;
      const s = 0.25 + random() * 0.84;
      if (nearStreet(x, z, s)) continue;
      stones.push([
        x,
        height(x, z) + s * 0.14,
        z,
        s * 1.5,
        s * 0.62,
        s,
        random() * 3,
        i % 2 ? 0xc1ad90 : 0xe4d4bc
      ]);
    }
  }
  // Irregular beds of low Mediterranean scrub around the excavations.
  for (const [x0, z0, length, dir] of [
    // Narrow planting strips beside the excavations and Via Nova.
    [-45, 15, 28, -0.09],
    [-21, 17, 13, 0.12],
    [-3, 17, 15, 0.1],
    [20, 9, 12, 0.05],
    [32, 5, 12, -0.24],
    [37, -9, 7, -0.25],
    [-68, -24, 16, 1.45],
    [-39, -34, 13, 0.21],
    [-21, -33, 18, 0.05],
    // Formal garden edges and shaded western slope.
    [1, 36, 15, 1.57],
    [-6, 37, 12, 1.57],
    [8, 48, 16, 0.05],
    [25, 28, 13, 1.55],
    [32, 38, 13, -0.15],
    [38, 31, 17, 1.48],
    [-13, 51, 30, 1.4],
    [1, 85, 23, 0.93],
    [18, 98, 22, 0.27],
    [10, 61, 12, 1.4],
    [19, 85, 11, 0.43],
    [40, 106, 17, 0.1],
    // Vigna Barberini, Via di San Gregorio and the stadium slope.
    [61, 9, 23, 0.06],
    [77, 22, 16, 1.35],
    [63, 36, 18, 0.02],
    [50, 23, 16, 1.42],
    [86, 32, 25, 1.56],
    [99, 41, 20, 1.34],
    [78, 50, 13, -0.1],
    [84, 77, 20, 1.54],
    [95, 89, 22, 1.11],
    [112, 51, 24, 1.37],
    [91, 21, 14, 1.29],
    [75, 107, 21, 0.05]
  ]) {
    for (let i = 0; i < length * 2; i++) {
      const t = (random() - 0.5) * length;
      const x = x0 + t * Math.cos(dir) + random() * 2,
        z = z0 + t * Math.sin(dir) + random() * 2;
      const r = 0.28 + random() ** 2 * 0.88;
      if (nearStreet(x, z, r)) continue;
      shrubs.push([
        x,
        height(x, z) + 0.04,
        z,
        r,
        r * (0.65 + random() * 0.63),
        r * 0.84,
        random() * 5,
        [0x728338, 0x556e38, 0x374924, 0x89974c, 0x495d2b][i % 5]
      ]);
    }
  }
  const blades = new THREE.BufferGeometry();
  const vertices = [];
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      dx = Math.cos(a),
      dz = Math.sin(a);
    vertices.push(
      dx * 0.34,
      0.01,
      dz * 0.34,
      dx * 0.34 + 0.19 * dz,
      0.01,
      dz * 0.34 - 0.19 * dx,
      dx * 0.87,
      0.68 + random() * 0.6,
      dz * 0.87
    );
  }
  blades.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  blades.computeVertexNormals();
  for (const [cx, , cz] of shrubs) {
    for (let i = 0; i < 4; i++) {
      const x = cx + random() * 3 - 1.5,
        z = cz + random() * 3 - 1.5;
      const y = height(x, z),
        size = 0.17 + random() * 0.26;
      if (nearStreet(x, z, size)) continue;
      foliage.push([x, y - 0.05, z, size, size, size, random() * 6.28, i % 2 ? 0x929440 : 0xb5aa59]);
      if (random() < 0.17) {
        const tint = random() < 0.63 ? 0xd34122 : 0xffd471;
        flowers.push([x, y + 0.69 * size, z, 0.085, 0.043, 0.093, random() * 6.28, tint]);
      }
    }
  }
  addBatch(foliage, blades);
  addBatch(flowers, new THREE.IcosahedronGeometry(1, 0));
  addBatch(shrubs, new THREE.IcosahedronGeometry(1, 0), true);
  addBatch(stones, new THREE.IcosahedronGeometry(0.64, 0), true);
  addBatch(woods, new THREE.IcosahedronGeometry(1, 1));
  addBatch(hills, new THREE.IcosahedronGeometry(1, 2));
  addBatch(blocks, new THREE.BoxGeometry());
  addBatch(roofs, new THREE.ConeGeometry(1, 1, 4));
}
