import * as THREE from 'three';
import { block } from './architecture.js';

const stoneLeaf = new THREE.IcosahedronGeometry(1, 0);
const ball = new THREE.IcosahedronGeometry(1, 1);

function ornament(parent, geometry, mat, x, y, z, w, h, d) {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(x, y, z);
  mesh.scale.set(w, h, d);
  parent.add(mesh);
  return mesh;
}

export function makeColumn(height, radius, mat) {
  const g = new THREE.Group();
  const tall = height > 4.5;
  const carved = tall && mat.color.g > 0.78;
  const r = radius;
  const foot = Math.min(r * 1.5, height * 0.11);
  const crown = Math.min(r * 2.05, height * 0.14);
  const neck = height - crown;
  block(g, mat, 0, foot * 0.16, 0, 2.76 * r, foot * 0.32, 2.76 * r);
  const profile = [
    [1.34, foot * 0.32],
    [1.39, foot * 0.45],
    [1.29, foot * 0.58],
    [1.11, foot * 0.63],
    [1.2, foot * 0.85],
    [1.03, foot],
    [1.01, foot + 0.04],
    [0.91, neck - 0.06],
    [1.03, neck],
    [1.02, neck + crown * 0.1],
    [0.93, neck + crown * 0.14],
    [1.08, neck + crown * 0.55],
    [1.34, neck + crown * 0.79],
    [1.36, neck + crown * 0.87]
  ];
  const shaft = new THREE.LatheGeometry(
    profile.map(([x, y]) => new THREE.Vector2(r * x, y)),
    tall ? 16 : 9
  );
  if (carved) {
    // Leave the collars smooth and fit the recessed channels between them.
    const p = shaft.attributes.position;
    for (let i = 0; i < p.count; i++)
      if ([6, 7].includes(i % profile.length)) p.setXYZ(i, p.getX(i) * 0.939, p.getY(i), p.getZ(i) * 0.939);
    const grooves = new THREE.CylinderGeometry(0.91 * r, 1.01 * r, neck - foot - 0.082, 48, 1, true);
    const v = grooves.attributes.position;
    for (let i = 0; i < v.count; i++) {
      const f = (i % 49) % 3 === 0 ? 1.022 : 0.962;
      v.setXYZ(i, v.getX(i) * f, v.getY(i), v.getZ(i) * f);
    }
    const carvedStone = grooves.toNonIndexed();
    carvedStone.computeVertexNormals();
    g.add(new THREE.Mesh(carvedStone.translate(0, (neck + foot) / 2, 0), mat));
  }
  g.add(new THREE.Mesh(shaft, mat));
  if (tall)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const leaf = ornament(
        g,
        stoneLeaf,
        mat,
        1.08 * r * Math.cos(a),
        neck + 0.44 * crown,
        1.08 * r * Math.sin(a),
        r * 0.26,
        crown * 0.34,
        r * 0.315
      );
      leaf.rotation.order = 'YXZ';
      leaf.rotation.y = -a;
      leaf.rotation.z = -0.42;
      if (i % 3 === 0) continue;
      const b = a + Math.PI / 12;
      ornament(
        g,
        stoneLeaf,
        mat,
        1.36 * r * Math.cos(b),
        neck + 0.74 * crown,
        1.36 * r * Math.sin(b),
        0.28 * r,
        0.29 * r,
        0.28 * r
      );
    }
  block(g, mat, 0, height - 0.075 * crown, 0, 2.82 * r, 0.16 * crown, 2.82 * r);
  return g;
}

export function makePediment(width, height, depth, mat) {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(0, height);
  shape.closePath();
  const g = new THREE.Group();
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  g.add(new THREE.Mesh(geo.translate(0, 0, -depth / 2), mat));
  const rim = Math.min(0.16, 0.14 * height);
  for (const s of [-1, 1]) {
    block(
      g,
      mat,
      (s * width) / 4,
      height * 0.51,
      0,
      Math.hypot(width / 2, height) + rim,
      rim,
      depth + rim * 2
    ).rotation.z = -s * Math.atan2(height, width / 2);
  }
  block(g, mat, 0, 0.008, 0, width + rim, rim, depth + rim * 2.5);
  return g;
}

export function makeGabledRoof(width, ridgeHeight, length, mat) {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  const eave = Math.min(0.25, ridgeHeight * 0.21);
  shape.moveTo(-width / 2, 0);
  shape.lineTo(0, ridgeHeight);
  shape.lineTo(width / 2, 0);
  shape.lineTo(width / 2, -eave);
  shape.lineTo(0, ridgeHeight - eave);
  shape.lineTo(-width / 2, -eave);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false });
  g.add(new THREE.Mesh(geo.translate(0, 0, -length / 2), mat));
  const ridge = new THREE.CylinderGeometry(eave * 0.85, eave * 0.85, length + 0.14, 10);
  g.add(new THREE.Mesh(ridge.rotateX(Math.PI / 2).translate(0, ridgeHeight, 0), mat));
  for (const s of [-1, 1]) {
    block(g, mat, (s * width) / 2, -0.08, 0, 0.18, 0.21, length + 0.08);
    for (let i = 0; i < length; i++) {
      ornament(g, stoneLeaf, mat, (s * width) / 2, 0.04, i - (length - 1) / 2, 0.13, 0.18, 0.14);
    }
  }
  return g;
}

export function makeQuadriga(mat) {
  const g = new THREE.Group();
  function form(...args) {
    return ornament(g, ball, mat, ...args);
  }
  function link(a, b, r, t = r) {
    const dir = new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(t, r, dir.length(), 6, 1, true), mat);
    mesh.position.set(...a).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    g.add(mesh);
  }
  block(g, mat, 0, 0.26, 0, 3.48, 0.52, 2.24);
  block(g, mat, 0, 0.52, 0, 3.62, 0.09, 2.36);
  form(0, 1.21, -0.56, 0.68, 0.47, 0.48);
  link([0, 1.36, -0.65], [0, 2.34, -0.5], 0.293, 0.208);
  form(0, 2.54, -0.5, 0.154, 0.207, 0.167);
  for (const s of [-1, 1]) {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.048, 6, 20), mat);
    wheel.position.set(s * 0.64, 1.02, -0.61);
    wheel.rotation.y = Math.PI / 2;
    g.add(wheel);
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI) / 5;
      const h = 0.42 * Math.sin(a),
        z = 0.42 * Math.cos(a);
      link([s * 0.64, 1.02 + h, -0.61 + z], [s * 0.64, 1.02 - h, -0.61 - z], 0.025);
    }
    link([s * 0.15, 2.26, -0.5], [s * 0.31, 2.06, -0.18], 0.102, 0.067);
    link([s * 0.31, 2.06, -0.18], [s * 0.29, 2.17, 0.16], 0.071, 0.056);
    for (const k of [0.36, 1.08]) {
      const x = s * k;
      form(x, 1.32, 0.44, 0.266, 0.32, 0.64);
      form(x, 1.42, 0.8, 0.236, 0.327, 0.27);
      form(x, 1.694, 0.879, 0.173, 0.42, 0.209).rotation.x = 0.4;
      form(x, 1.991, 1.112, 0.14, 0.162, 0.288).rotation.x = 0.52;
      form(x, 1.86, 1.31, 0.117, 0.113, 0.108);
      link([s * 0.29, 2.17, 0.16], [x, 1.85, 1.24], 0.018);
      link([x, 1.38, -0.05], [x, 1.01, -0.359], 0.105, 0.044);
      for (const side of [-1, 1]) {
        link([x + side * 0.067, 2.043, 0.98], [x + side * 0.089, 2.254, 0.965], 0.061, 0.008);
        for (const front of [-1, 1]) {
          const u = x + side * 0.132;
          const lifted = side === s && front > 0;
          const z = 0.43 + front * 0.363;
          const knee = [u, lifted ? 1.12 : 0.927, z + front * (lifted ? 0.36 : 0.11)];
          link([u, 1.336, z], knee, 0.116, 0.066);
          link(knee, [u, lifted ? 0.82 : 0.55, knee[2] - 0.16], 0.059, 0.042);
        }
      }
    }
  }
  return g;
}
