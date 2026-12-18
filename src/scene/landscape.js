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
    const x = 12 + Math.cos(a) * r * 142,
      z = 28 + Math.sin(a) * r * 114;
    const w = 6 + random() * 11,
      d = 6 + random() * 9,
      h = 4 + random() * 10;
    const yaw = Math.round(a * 1.5) / 1.5;
    const tint = [0xcaad8e, 0xe5cda7, 0xc99470, 0xd4bda0, 0xcbb5a2][i % 5];
    blocks.push([x, h / 2 - 1, z, w, h, d, yaw, tint]);
    roofs.push([x, h - 0.35, z, w * 0.76, 1.8, d * 0.76, yaw + Math.PI / 4, 0xad6950]);
  }
  for (let i = 0; i < 300; i++) {
    const a = i * 2.399,
      r = 0.88 + random() * 0.35;
    const x = 10 + Math.cos(a) * 140 * r,
      z = 28 + Math.sin(a) * 105 * r;
    if ((z > 88 && Math.abs(x) < 50) || (x < -68 && x > -108 && z < 22 && z > -49)) continue;
    const size = 1.6 + random() * 3.3;
    woods.push([
      x,
      Math.min(height(x, z), 5),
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
    [-40, 14, 28],
    [-23, -16, 17],
    [8, -17, 12],
    [42, -6, 10],
    [18, 29, 18],
    [-6, 57, 15],
    [39, 45, 13],
    [-58, -31, 11],
    [-37, -40, 18],
    [62, 1, 13]
  ]) {
    for (let i = 0; i < 26; i++) {
      const x = cx + (random() - 0.5) * length,
        z = cz + (random() - 0.5) * 4;
      const s = 0.25 + random() * 0.84;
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
    [50, 10, 17, 0.21],
    [52, -2, 15, 0.19],
    [58, 12, 16, 0.21],
    [75, 30, 12, 0.7],
    [86, 37, 18, 1.08],
    [93, 12, 11, 0.22],
    [-59, 14, 28, 0.11],
    [11, -34, 15, -0.17],
    [52, -34, 19, 0.23],
    [53, 37, 18, 1.5],
    [0, 19, 21, -0.3],
    [-75, 3, 15, 0.82],
    [-61, -33, 17, 1.21],
    [6, -21, 8, 1.4],
    [-30, 47, 51, 1.16],
    [-41, -47, 33, -0.21],
    [28, 37, 19, 0.73],
    [36, 91, 43, 0.21],
    [-26, 63, 35, 1.5]
  ]) {
    for (let i = 0; i < length * 3; i++) {
      const t = (random() - 0.5) * length;
      const x = x0 + t * Math.cos(dir) + random() * 2,
        z = z0 + t * Math.sin(dir) + random() * 2;
      const r = 0.28 + random() ** 2 * 0.88;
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
  addBatch(hills, new THREE.IcosahedronGeometry(1, 3));
  addBatch(blocks, new THREE.BoxGeometry());
  addBatch(roofs, new THREE.ConeGeometry(1, 1, 4));
}
