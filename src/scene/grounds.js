import * as THREE from 'three';
import { maps } from './textures.js';

// Ground-level cues between the landmark terraces. All coordinates are in
// the local site plan, with the walking corridors left open.
export function addGroundDetails(group, height) {
  let seed = 1294;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const blocks = [],
    leaves = [],
    tussocks = [];
  const dummy = new THREE.Object3D();
  function batch(name, items, geometry, options = {}) {
    const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshLambertMaterial(options), items.length);
    mesh.name = name;
    items.forEach(([x, y, z, w, h, d, yaw, color], i) => {
      dummy.position.set(x, y, z);
      dummy.rotation.y = yaw;
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, new THREE.Color(color));
    });
    mesh.receiveShadow = true;
    mesh.castShadow = items !== tussocks;
    group.add(mesh);
  }

  function grass(x, z, count, spread) {
    for (let i = 0; i < count; i++) {
      const px = x + (random() - 0.5) * spread;
      const pz = z + (random() - 0.5) * spread;
      const r = 0.17 + random() * 0.29;
      tussocks.push([
        px,
        height(px, pz) - 0.05,
        pz,
        r,
        r,
        r,
        random() * 6.28,
        [0x91934b, 0x727e38, 0xb3a758, 0x686e30][i % 4]
      ]);
    }
  }

  // Short steps with buried bases keep exposed courses continuous on slopes.
  function row(x, z, endX, endZ, rise, width, hedge = false) {
    const dx = endX - x,
      dz = endZ - z;
    const length = Math.hypot(dx, dz);
    const count = Math.ceil(length / (hedge ? 1.3 : 0.94));
    const yaw = -Math.atan2(dz, dx);
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const px = x + dx * t,
        pz = z + dz * t;
      const y = height(px, pz);
      const h = rise * (hedge ? 0.96 + random() * 0.08 : 0.58 + random() * 0.55);
      const depth =
        0.15 +
        Math.max(
          Math.abs(height(px + dx / count, pz + dz / count) - y),
          Math.abs(height(px, pz + width) - y)
        );
      const tint = hedge ? [0x51642e, 0x536933] : [0xb5805d, 0x996347, 0xc2906b, 0xa87454];
      blocks.push([
        px,
        y + (h - depth) / 2,
        pz,
        length / count + 0.015,
        h + depth,
        width,
        yaw,
        tint[Math.floor(random() * tint.length)]
      ]);
      if (!hedge && random() < 0.52) {
        blocks.push([px, y + h, pz, (length / count) * 0.89, 0.12, width * 0.93, yaw, 0xd2bb97]);
      }
      if (i % 2 === 0) grass(px, pz, 5, width + 0.95);
    }
  }

  // Vigna Barberini. The slightly skewed enclosure fits inside the loop,
  // with an opening in its western side and a worn inner line of masonry.
  const lawn = new THREE.PlaneGeometry(10.1, 9.4, 14, 13);
  lawn.rotateX(-Math.PI / 2);
  lawn.rotateY(0.16);
  lawn.translate(64.5, 0, 24.55);
  const { position, uv } = lawn.attributes;
  for (let i = 0; i < position.count; i++) {
    position.setY(i, height(position.getX(i), position.getZ(i)) + 0.07);
    uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * 2);
  }
  lawn.computeVertexNormals();
  const turf = new THREE.Mesh(
    lawn,
    new THREE.MeshLambertMaterial({
      map: maps.field ?? null,
      color: 0x92ca98
    })
  );
  turf.name = 'Vigna Barberini lawn';
  turf.receiveShadow = true;
  group.add(turf);
  row(58.75, 20.7, 68.75, 19.1, 0.72, 0.58);
  row(68.75, 19.1, 70.25, 28.4, 0.59, 0.51);
  row(70.25, 28.4, 60.25, 30, 0.65, 0.57);
  row(58.75, 20.7, 59.32, 24.25, 0.85, 0.62);
  row(59.76, 27, 60.25, 30, 0.54, 0.54);
  row(60.25, 21.8, 67.5, 20.65, 0.24, 0.32);
  row(67.5, 20.65, 68.56, 27.25, 0.28, 0.31);
  row(68.56, 27.25, 61.4, 28.4, 0.22, 0.34);

  // Clipped borders flank the Farnese garden and an adjoining citrus walk.
  for (const x of [-4.6, 2]) {
    row(x, 33, x, 42, 0.64, 0.54, true);
    for (const z of [33, 37.5, 42]) {
      leaves.push([x, height(x, z) + 0.83, z, 0.56, 0.59, 0.56, 0, 0x97b66e]);
    }
  }
  row(25, 24, 24.3, 31, 0.76, 0.65, true);
  row(24.1, 33, 23.4, 39, 0.76, 0.65, true);
  row(27.6, 39.7, 35.6, 40.7, 0.55, 0.58, true);

  // Fragmentary western room outlines, interrupted by open grass and trees.
  for (const line of [
    [-5, 60, 2, 61],
    [4, 61.3, 15.6, 63],
    [15.6, 63, 14.8, 68],
    [8.7, 62, 7.85, 67.8],
    [8, 66.8, 14.8, 67.8],
    [3, 65, 1.7, 73.8],
    [-3.6, 73, 8, 74.8],
    [10.2, 75.1, 14, 75.7],
    [14, 75.7, 14.7, 71.2],
    [6.8, 74.6, 6.2, 79],
    [6.2, 79, 13.4, 80.1],
    [16, 87, 21, 88],
    [20, 88, 19, 94],
    [19, 94, 27, 95.5],
    [51, 48, 59, 49.6],
    [61, 50, 64, 50.6],
    [64, 50.6, 62.5, 58],
    [62, 60, 61.5, 62.5],
    [61.5, 62.5, 52, 60.5],
    [52, 60.5, 52.7, 57]
  ])
    row(...line, 0.42 + random() * 0.72, 0.5 + random() * 0.38);

  for (const [x0, z0, cols, rows, step] of [
    [-2.9, 34.5, 2, 3, 2.75],
    [-3.6, 51, 2, 3, 3.4],
    [6, 83, 3, 3, 3.45]
  ]) {
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const x = x0 + i * step - j * 0.32,
          z = z0 + j * step + i * 0.29;
        const y = height(x, z);
        blocks.push([x, y + 0.55, z, 0.19, 1.65, 0.22, random(), 0x725039]);
        const r = 0.77 + random() * 0.34;
        leaves.push([x, y + 1.75, z, r, r * 1.1, r, random() * 3, 0x97be71]);
        leaves.push([x + 0.42, y + 1.92, z - 0.22, r * 0.82, r * 0.81, r * 0.85, random(), 0xc5d88c]);
        grass(x, z, 6, 1.5);
      }
    }
  }

  const blades = new THREE.BufferGeometry();
  const vertices = [];
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4,
      u = Math.cos(a),
      v = Math.sin(a);
    vertices.push(
      0.23 * u,
      0,
      0.23 * v,
      0.23 * u + 0.23 * v,
      0,
      0.23 * v - 0.23 * u,
      0.71 * u,
      0.65 + random() * 0.7,
      0.71 * v
    );
  }
  blades.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  blades.computeVertexNormals();
  batch('Palatine borders and foundations', blocks, new THREE.BoxGeometry());
  batch('Palatine orchard', leaves, new THREE.IcosahedronGeometry(1), { map: maps.canopy ?? null });
  batch('Palatine verge grasses', tussocks, blades, { side: THREE.DoubleSide });
}
