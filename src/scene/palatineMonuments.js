import { site } from '../data/site.js';
import * as THREE from 'three';
import { getTerrainHeight } from './terrain.js';
import { arcade, block } from './architecture.js';

const PI = Math.PI;
const sides = [-1, 1];

function place(parent, object, x, y, z, angle = 0) {
  object.position.set(x, y, z);
  object.rotation.y = angle;
  parent.add(object);
  return object;
}

function drum(parent, mat, x, y, z, radius, height, count = 12, top = radius) {
  const geo = new THREE.CylinderGeometry(top, radius, height, count);
  return place(parent, new THREE.Mesh(geo, mat), x, y, z);
}

// Tangent frames let balustrades, niches and porticoes follow the same curve.
function curve(parent, x, z, radius, start, sweep, count, build) {
  const step = sweep / count;
  for (let i = 0; i < count; i++) {
    const a = start + (i + 0.5) * step;
    const r = radius * Math.cos(step / 2);
    const bay = place(parent, new THREE.Group(), x + r * Math.sin(a), 0, z + r * Math.cos(a), a);
    build(bay, 2 * radius * Math.sin(step / 2), i);
  }
}

function terrace(x, z, angle, width, north, south) {
  const group = new THREE.Group();
  group.rotation.y = angle;
  let highest = -Infinity;
  for (let u = -width / 2; u <= width / 2; u++) {
    for (let v = north; v <= south; v++) {
      const wx = x + u * Math.cos(angle) + v * Math.sin(angle);
      const wz = z - u * Math.sin(angle) + v * Math.cos(angle);
      highest = Math.max(highest, getTerrainHeight(wx, wz));
    }
  }
  group.position.set(x, highest + 0.16, z);
  return group;
}

export function buildPalatine({
  mats,
  registerLandmark,
  addAncient,
  addRuinOnly,
  makeColumn,
  makePediment,
  makeGabledRoof
}) {
  const { now: n, ancient: a } = mats;
  const { marble, roof, gold, frescoRed } = a;

  function brokenWall(parent, x, z, width, depth, h, count) {
    const w = width / count;
    for (let i = 0; i < count; i++) {
      const cx = x - width / 2 + (i + 0.5) * w;
      const top = h * (0.72 + 0.22 * Math.sin(i * 1.72 + x + z));
      block(parent, n.brick, cx, top / 2, z, w, top, depth);
      block(parent, n.concreteCore, cx, 0.09 + top, z, w * 0.94, 0.2, depth * 0.91);
      block(parent, n.brickDark, cx + w * 0.12, top + 0.27, z, w * 0.51, 0.18, depth * 0.8);
    }
  }

  function fountain(parent, x, z, stone, water, trim) {
    drum(parent, stone, x, 0.15, z, 1.48, 0.3, 16, 1.38);
    drum(parent, water, x, 0.308, z, 1.19, 0.05, 16);
    drum(parent, stone, x, 0.7, z, 0.32, 0.82, 8, 0.16);
    drum(parent, stone, x, 1.2, z, 0.18, 0.32, 12, 0.78);
    drum(parent, water, x, 1.365, z, 0.63, 0.04);
    drum(parent, trim, x, 1.56, z, 0.16, 0.4, 8, 0.07);
  }

  // Stop 2. The two orders of the aqueduct share a level impost even as
  // the lower arches disappear into the hillside.
  {
    const g = new THREE.Group();
    const anc = addAncient(g);
    const [ax, az, angle] = site.aqueduct;
    const viaduct = place(g, new THREE.Group(), ax, 0, az, angle);
    const channel = place(anc, new THREE.Group(), ax, 0, az, angle);
    place(viaduct, arcade(32.5, 15.1, 2.5, 5, n.brick, 0.71, 0.72), 0, 0, 0);
    place(viaduct, arcade(32.5, 5.25, 2, 5, n.brick, 0.75, 0.46), 0, 15.1, 0);
    block(viaduct, n.brickDark, 0, 15.1, 0, 32.5, 0.38, 2.74);
    block(viaduct, n.travertineDark, 0, 20.35, 0, 32.5, 0.28, 2.25);
    for (let i = 0; i <= 5; i++) {
      const x = (i - 2.5) * 6.5;
      const center = i === 0 ? x + 0.45 : i === 5 ? x - 0.45 : x;
      const w = i === 0 || i === 5 ? 1 : 1.97;
      block(viaduct, n.brickDark, center, 5.35, 0, w, 10.7, 2.78);
      block(viaduct, n.travertineDark, center, 10.82, 0, w + 0.24, 0.32, 2.98);
      block(viaduct, n.brickDark, center, 17.47, 0, w * 0.93, 0.23, 2.25);
      if (i === 5) continue;
      for (const sign of sides) {
        block(viaduct, n.brick, x + 3.25, 20.85, sign * 0.76, 6.5, 0.74, 0.44);
        for (const [y, r, d] of [
          [10.87, 2.46, 1.26],
          [17.515, 2.57, 1.01]
        ]) {
          for (let k = -5; k <= 5; k++) {
            const t = (k * PI) / 11;
            const stone = block(
              viaduct,
              k ? n.brickDark : n.travertine,
              x + 3.25 + r * Math.sin(t),
              y + r * Math.cos(t),
              sign * d,
              0.65,
              k ? 0.29 : 0.52,
              0.13
            );
            stone.rotation.z = -t;
          }
        }
      }
    }
    block(channel, a.travertine, 0, 21.33, 0, 32.6, 0.25, 2.1);

    const [sx, sz, yaw] = site.stadium;
    const base = terrace(sx, sz, yaw, 14, -16, 20);
    g.add(base);
    const restored = place(anc, new THREE.Group(), sx, base.position.y, sz, yaw);
    base.scale.set(0.81, 1, 1.14);
    restored.scale.copy(base.scale);
    block(base, n.brickDark, 0, -1.2, -1.5, 14, 2.3, 25);
    drum(base, n.brickDark, 0, -3.85, 11, 7, 7.5, 24);
    block(base, n.travertineDark, 0, -0.07, -1.5, 13.96, 0.14, 25);
    drum(base, n.travertineDark, 0, -0.08, 11, 6.97, 0.14, 24);
    block(base, n.gardenHedge, 0, 0.03, -0.5, 8, 0.08, 23);
    drum(base, n.gardenHedge, 0, 0.024, 11, 4, 0.07, 16);
    place(base, arcade(14, 3.45, 1, 5, n.brick), 0, 0, -13.5);
    block(base, n.brickDark, 0, 3.51, -13.5, 14, 0.2, 1.13);
    for (const sign of sides) {
      const wall = place(base, new THREE.Group(), sign * 6.46, 0, -1.25, PI / 2);
      for (const z of [-8.5, 8.5]) {
        place(wall, arcade(8, 3.05, 1, 3, n.brick), z, 0, 0);
        block(wall, n.brickDark, z, 3.12, 0, 8, 0.22, 1.12);
      }
      if (sign < 0) brokenWall(wall, 0, 0, 9, 1, 3.45, 7);
      for (let i = 0; i < 9; i++) {
        const z = -12.5 + i * 2.9;
        if (sign > 0 && Math.abs(z + 1.25) < 1.6) continue;
        block(base, n.travertine, sign * 4.85, 0.22, z, 0.9, 0.44, 0.9);
        place(restored, makeColumn(3.56, 0.24, marble), sign * 4.85, 0.44, z);
        if (i % 2 === 0) {
          drum(base, n.travertineDark, sign * 4.85, 0.69, z, 0.25, 0.5, 8);
        }
      }
      block(restored, marble, sign * 5.75, 3.62, -1.25, 2.5, 0.82, 25);
      block(restored, frescoRed, sign * 5.75, 4.08, -1.25, 2.85, 0.22, 25);
      block(restored, roof, sign * 5.75, 4.31, -1.25, 3.08, 0.26, 25);
      for (const z of [-8, -3, 2, 7]) {
        block(restored, n.gardenHedge, sign * 2.72, 0.34, z, 1.1, 0.55, 3.7);
        for (let i = -2; i <= 2; i++) {
          drum(restored, n.flowerRed, sign * 2.72, 0.65, z + i * 0.62, 0.23, 0.14, 6);
        }
      }
    }
    curve(base, 0, 11, 6.42, -PI / 2, PI, 12, (bay, w, i) => {
      brokenWall(bay, 0, 0, w + 0.26, 1, 1.5 + Math.cos(i * 0.81), 2);
      block(bay, n.brickDark, -w / 2, 0.56, -0.58, 0.45, 1.12, 0.62);
    });
    curve(restored, 0, 11, 5.75, -PI / 2, PI, 8, (bay, w) => {
      place(bay, makeColumn(4, 0.23, marble), 0, 0, -0.82);
      block(bay, marble, 0, 3.78, 0, w + 0.53, 0.46, 2.7);
      block(bay, roof, 0, 4.22, 0, w + 0.64, 0.44, 3);
    });
    // Deep open exedra with a raised dais and a half dome.
    for (const [mat, y, h, r] of [
      [n.brickDark, -0.41, 2.18, 4.51],
      [n.travertine, 0.74, 0.14, 4.48]
    ]) {
      const platform = new THREE.CylinderGeometry(r, r, h, 12, 1, false, 0, PI);
      place(base, new THREE.Mesh(platform, mat), 6.4, y, -1.25);
    }
    block(base, n.travertine, 6.06, 0.4, -1.25, 0.7, 0.81, 8.84);
    curve(base, 6.4, -1.25, 4.06, 0, PI, 9, (bay, w, i) => {
      const h = 3.45 + 1.25 * Math.sin((i * PI) / 8);
      block(bay, n.brick, 0, h / 2, 0, w + 0.32, h, 0.85);
      block(bay, n.concreteCore, 0, h + 0.1, 0, w, 0.2, 0.8);
      block(bay, n.brickDark, -w / 2, h * 0.42, -0.49, 0.38, h * 0.84, 0.5);
    });
    curve(restored, 6.4, -1.25, 4.05, 0, PI, 9, (bay, w) => {
      block(bay, frescoRed, 0, 2.92, -0.6, w, 4.25, 0.44);
      block(bay, marble, 0, 5, 0, w + 0.42, 0.44, 1.78);
    });
    block(restored, marble, 6.4, 5.06, -1.25, 0.72, 0.38, 9.06);
    for (const sign of sides) place(restored, makeColumn(4.11, 0.28, marble), 6.4, 0.81, -1.25 + sign * 3.53);
    const dome = new THREE.SphereGeometry(4.58, 12, 6, PI / 2, PI, 0, PI / 2);
    place(restored, new THREE.Mesh(dome, roof), 6.4, 5.18, -1.25).scale.y = 0.7;
    for (let i = 0; i < 3; i++)
      block(base, n.travertine, 5.01 + i * 0.31, 0.135 * (i + 1), -1.25, 0.37, 0.27 * (i + 1), 2.6);
    registerLandmark(g, 2);
  }

  // Stop 3. The private apartments wrap three sides of the lower court.
  {
    const g = terrace(...site.augustana, 20, -10, 10);
    const anc = addAncient(g);
    block(g, n.brickDark, 0, -2.2, -0.5, 20, 4.2, 19);
    block(g, n.travertineDark, 0, -0.08, -0.5, 20, 0.16, 19);
    for (const sign of sides) {
      block(g, n.travertine, sign * 4.72, 0.13, -0.5, 0.43, 0.26, 9.86);
      block(g, n.travertine, 0, 0.13, -0.5 + sign * 4.72, 9, 0.26, 0.43);
      block(anc, frescoRed, sign * 5.22, 0.02, -0.5, 0.19, 0.06, 10.6);
      block(anc, frescoRed, 0, 0.02, -0.5 + sign * 5.22, 10.25, 0.06, 0.19);
    }
    block(g, n.water, 0, 0.08, -0.5, 9.06, 0.16, 9.06);
    // Four peltae with inward-facing cusps and paired scroll ends.
    for (let i = 0; i < 4; i++) {
      const shield = place(g, new THREE.Group(), 0, 0, -0.5, (i * PI) / 2);
      curve(shield, 0, 2.04, 1.93, -PI / 2, PI, 12, (bay, w) => {
        block(bay, n.travertine, 0, 0.29, 0, w + 0.12, 0.58, 0.57);
        block(bay, n.marble, 0, 0.61, 0, w + 0.14, 0.1, 0.61);
      });
      for (const sign of sides) {
        drum(shield, n.travertine, sign * 1.59, 0.35, 2.25, 0.44, 0.7, 10);
        drum(shield, n.granitePink, sign * 1.59, 0.73, 2.25, 0.24, 0.09, 10);
      }
      drum(shield, n.marble, 0, 0.34, 3.54, 0.48, 0.68, 10, 0.35);
    }
    drum(g, n.travertine, 0, 0.32, -0.5, 0.86, 0.64, 8);
    drum(anc, gold, 0, 0.96, -0.5, 0.19, 0.64, 10, 0.38);

    function apartments(x, z, angle, length, bays) {
      const lower = place(g, new THREE.Group(), x, 0, z, angle);
      const upper = place(anc, new THREE.Group(), x, 0, z, angle);
      const span = length / bays;
      place(lower, arcade(length, 3.76, 1, bays, n.brick), 0, 0, 1.44);
      brokenWall(lower, 0, -1.6, length, 0.79, 4.1, bays * 2);
      block(lower, n.brickDark, 0, 3.82, 1.44, length, 0.2, 1.12);
      for (let j = 0; j <= bays; j++) {
        const u = j * span - length / 2;
        block(lower, n.brickDark, u, 1.6, 0, 0.51, 3.2, 3.96);
        block(lower, n.travertine, u, 2.14, 1.99, 0.8, 0.21, 0.34);
        place(upper, makeColumn(3.22, 0.21, marble), u, 4.28, 1.53);
        if (j === bays) continue;
        block(upper, frescoRed, u + span / 2, 5.91, -1.18, span, 3.36, 0.36);
        block(upper, a.travertine, u + span / 2, 5.97, -0.97, span * 0.67, 2.52, 0.14);
        block(upper, frescoRed, u + span / 2, 5.97, -0.86, span * 0.55, 2.28, 0.12);
        block(upper, marble, u + span / 2, 4.63, 1.55, span, 0.72, 0.22);
      }
      block(upper, marble, 0, 4.08, 0, length + 0.15, 0.46, 4.22);
      block(upper, marble, 0, 7.61, 0, length + 0.45, 0.31, 4.35);
      block(upper, gold, 0, 7.8, 0, length + 0.48, 0.09, 4.4);
      place(upper, makeGabledRoof(4.8, 1.22, length + 0.54, roof), 0, 7.83, 0, PI / 2);
      for (const sign of sides) {
        place(upper, makePediment(4.42, 1.17, 0.22, marble), (sign * length) / 2, 7.82, 0, PI / 2);
      }
    }
    apartments(0, -8, 0, 19.6, 6);
    for (const s of sides) apartments(s * 8, 1.34, (-s * PI) / 2, 14.5, 5);

    // Concave façade overlooking the Circus. Keep the middle low for the
    // tour camera looking back into the fountain court.
    const sweep = 1.68;
    curve(g, 0, 15.8, 10, PI - sweep / 2, sweep, 10, (bay, w, i) => {
      const h = 0.85 + 0.09 * (i - 4.5) ** 2;
      block(bay, n.brick, 0, h / 2, 0, w + 0.11, h, 1.15);
      block(bay, n.travertineDark, 0, h + 0.09, 0, w + 0.14, 0.2, 1.25);
      block(bay, n.brickDark, -w / 2, 0.46 * h, -0.6, 0.38, h * 0.92, 0.47);
    });
    curve(anc, 0, 15.8, 10, PI - sweep / 2, sweep, 10, (bay, w) => {
      block(bay, marble, 0, 1.62, -0.67, w + 0.06, 3.26, 0.32);
      block(bay, marble, 0, 3.26, 0, w + 0.2, 0.31, 2.07);
      place(bay, makeColumn(2.7, 0.17, marble), -w / 2, 3.4, -0.54);
      block(bay, gold, 0, 6.15, 0, w + 0.19, 0.18, 2.12);
      block(bay, roof, 0, 6.38, 0, w + 0.23, 0.32, 2.42);
    });
    registerLandmark(g, 3);
  }

  // Stop 4. Open the dining room to the viewer so the couches and inlaid
  // floor remain legible from the southwest.
  {
    const g = terrace(...site.flavia, 18, -20, 14);
    const anc = addAncient(g);
    const ruins = addRuinOnly(g);
    block(g, n.brickDark, 0, -1.9, -5.5, 18, 3.6, 29);
    block(g, n.travertineDark, 0, -0.09, -5.5, 18, 0.18, 29);
    drum(g, n.brickDark, 0, 0.1, 0, 4.68, 0.2, 8);
    drum(anc, n.water, 0, 0.24, 0, 4.31, 0.13, 8);
    for (const [r, h, mat] of [
      [4.47, 0.61, n.brick],
      [3.25, 0.48, n.travertine],
      [2.11, 0.53, n.brick]
    ]) {
      curve(g, 0, 0, r, 0, 2 * PI, 8, (bay, w, i) => {
        block(bay, mat, 0, h / 2, 0, w + 0.14, h, 0.34);
        if (r > 4) block(bay, n.travertine, 0, h + 0.05, 0, w + 0.18, 0.12, 0.42);
        const dir = r === 3.25 ? -1 : 1;
        if (r > 3) block(bay, n.brickDark, dir * (i % 2 ? 0.62 : -0.62), 0.24, -0.56, 0.24, 0.48, 1.14);
      });
    }
    drum(g, n.travertine, 0, 0.35, 0, 1.16, 0.7, 8);
    drum(anc, marble, 0, 1.03, 0, 0.44, 0.72, 8, 0.27);
    drum(anc, gold, 0, 1.52, 0, 0.24, 0.36, 12, 0.92);
    for (let j = 0; j < 4; j++) {
      const edge = place(anc, new THREE.Group(), 0, 0, 0, (j * PI) / 2);
      const remains = place(g, new THREE.Group(), 0, 0, 0, (j * PI) / 2);
      const stumps = place(ruins, new THREE.Group(), 0, 0, 0, (j * PI) / 2);
      for (let i = 0; i < 5; i++) {
        const x = -7.2 + i * 2.88;
        block(remains, n.travertine, x, 0.18, 7.2, 0.94, 0.36, 0.94);
        place(edge, makeColumn(4.01, 0.27, marble), x, 0.36, 7.2);
        if ((i + j) % 3 === 0) drum(stumps, n.cipollino, x, 0.78, 7.2, 0.31, 0.84, 9);
      }
      block(edge, marble, 0, 4.5, 7.2, 14.6, 0.32, 1.05);
      block(edge, frescoRed, 0, 4.77, 7.2, 14.8, 0.24, 1.17);
      block(edge, roof, 0, 5, 7.42, 15.9, 0.26, 2.3);
      block(edge, n.granitePink, 0, 0.012, 5.91, 11.9, 0.04, 0.22);
    }

    for (const sign of sides) {
      const side = place(g, new THREE.Group(), sign * 7.53, 0, -13.7, PI / 2);
      brokenWall(side, 0, 0, 10.25, 1.38, sign < 0 ? 6.4 : 5.45, 8);
      for (const u of [-4, -1.3, 1.3, 4]) {
        block(side, n.brickDark, u, 1.7, -sign * 0.76, 0.83, 3.4, 0.72);
        block(side, n.travertineDark, u, 3.45, -sign * 0.76, 0.92, 0.19, 0.87);
      }
      brokenWall(g, sign * 5.51, -18.4, 5.36, 1.1, 4.25, 4);
      block(anc, a.travertine, sign * 7.48, 4.54, -13.68, 1.63, 9.1, 10.52);
      for (const z of [-17, -14, -11]) {
        block(anc, frescoRed, sign * 6.61, 4.47, z, 0.16, 6.78, 2.43);
        place(anc, makeColumn(6.92, 0.32, marble), sign * 6.15, 0, z - 1.32);
      }
      block(anc, marble, sign * 5.56, 4.5, -18.52, 5.52, 9, 1.39);
    }
    curve(g, 0, -17, 2.65, PI / 2, PI, 10, (bay, w) => {
      block(bay, n.brick, 0, 1.67, 0, w + 0.29, 3.34, 0.8);
      block(bay, n.concreteCore, 0, 3.4, 0, w + 0.26, 0.16, 0.84);
    });
    curve(anc, 0, -17, 2.65, PI / 2, PI, 10, (bay, w) => {
      block(bay, frescoRed, 0, 4.5, -0.42, w + 0.12, 9, 0.21);
    });
    for (let i = 0; i < 3; i++)
      block(g, n.travertine, 0, 0.15 * (i + 1), -16.6 - i * 0.4, 4.5 - i * 0.34, 0.3 * (i + 1), 2.5);
    block(anc, gold, 0, 1.35, -17.5, 1.58, 0.93, 1.25);
    block(anc, frescoRed, 0, 2.06, -18, 1.5, 1.88, 0.34);
    for (const sign of sides) block(anc, gold, sign * 0.76, 2.08, -18, 0.16, 2.2, 0.45);
    place(anc, arcade(16.4, 8.91, 1, 3, marble, 0.77, 0.6), 0, 0, -8.86);
    for (const s of sides) block(anc, marble, s * 6.17, 7.82, -14.31, 1.05, 1.84, 8.44);
    block(anc, marble, 0, 9, -14.31, 16.9, 0.46, 12.26);
    block(anc, gold, 0, 9.3, -14.31, 17, 0.16, 12.34);
    place(anc, makePediment(16.9, 3.03, 0.49, marble), 0, 9.35, -8.51);
    place(anc, makePediment(13.5, 2.29, 0.18, frescoRed), 0, 9.57, -8.19);
    place(anc, makeGabledRoof(17.64, 3.21, 12.81, roof), 0, 9.36, -14.31);
    block(g, n.travertine, 0, 0.22, 11.52, 13, 0.44, 5.38);
    for (let i = -4; i <= 4; i++)
      for (const z of [10.16, 11.52, 12.88]) {
        block(g, i % 2 ? n.granitePink : n.cipollino, i * 1.37, 0.45, z, 0.91, 0.04, 0.91).rotation.y =
          PI / 4;
      }
    for (const s of sides) {
      const end = place(g, new THREE.Group(), s * 6.06, 0.44, 11.49, PI / 2);
      brokenWall(end, 0, 0, 5.29, 0.78, 2.48, 4);
      for (const x of [2.11, 4.31]) {
        block(anc, gold, x * s, 0.78, 11.58, 1.41, 0.64, 3.19);
        block(anc, frescoRed, x * s, 1.21, 11.58, 1.48, 0.26, 3.23);
        block(anc, marble, x * s, 1.48, 12.89, 1.4, 0.37, 0.52);
      }
    }
    drum(anc, marble, 0, 0.92, 11.55, 0.42, 0.94, 8, 0.26);
    drum(anc, gold, 0, 1.43, 11.55, 1.02, 0.13);
    registerLandmark(g, 4);
  }

  // Stop 5. An inset terrace keeps the eastern aviary clear of the Aula.
  {
    const g = terrace(...site.farnese, 16, -8, 9);
    const garden = addRuinOnly(g);
    const anc = addAncient(g);
    const plaster = mats.ruinOnly.baroquePlaster;
    block(g, n.brickDark, 0, -6, 0.8, 16, 11.56, 16.3);
    place(g, arcade(16, 10.9, 1.22, 6, n.brick, 0.7, 0.73), 0, -11.18, -7.58);
    block(g, n.brickDark, 0, -0.55, -7.57, 16.18, 0.42, 1.57);
    block(g, n.travertine, 0, -0.18, 0.33, 16.23, 0.36, 17.31);
    for (let i = -3; i <= 3; i++) {
      block(g, n.brickDark, i * 2.63, -6, -8.16, 0.61, 11.18, 0.79);
      block(g, n.travertineDark, i * 2.63, -3.2, -8.2, 0.84, 0.27, 0.91);
    }
    block(garden, n.travertine, 0, 0.08, -7.09, 7.8, 0.31, 4.26);
    for (let i = -3; i <= 3; i++) {
      block(garden, n.travertineDark, i * 1.18, -0.42, -8.56, 0.36, 0.74, 1.13).rotation.x = 0.45;
    }
    for (let i = -9; i <= 9; i++) {
      const x = i * 0.41;
      if (i % 3 === 0) {
        block(garden, n.travertine, x, 0.85, -9, 0.31, 1.26, 0.36);
        drum(garden, n.marble, x, 1.54, -9, 0.23, 0.2, 8, 0.11);
      } else {
        drum(garden, n.marble, x, 0.54, -9, 0.14, 0.66, 7, 0.07);
        drum(garden, n.marble, x, 1.06, -9, 0.07, 0.42, 7, 0.14);
      }
    }
    block(garden, n.travertine, 0, 1.32, -9, 7.83, 0.2, 0.39);
    for (const s of sides) {
      const pav = place(garden, new THREE.Group(), s * 5.81, 0, -5.92);
      block(pav, n.travertine, 0, 0.33, 0, 3.82, 0.66, 3.82);
      for (let j = 0; j < 4; j++) {
        const face = place(pav, new THREE.Group(), 0, 0, 0, (j * PI) / 2);
        place(face, arcade(3.55, 3.24, 0.34, 1, plaster, 0.74, 0.52), 0, 0.64, 1.61);
        for (let k = -4; k <= 4; k++) {
          block(face, n.bronze, k * 0.27, 2.14, 1.56, 0.045, 3, 0.05);
        }
        block(face, n.bronze, 0, 2.1, 1.56, 2.91, 0.065, 0.065);
        block(face, n.travertine, 1.54, 2.2, 1.72, 0.31, 3.21, 0.32);
        block(face, n.travertine, 1.54, 2.36, 1.72, 0.43, 0.22, 0.48);
      }
      block(pav, n.travertine, 0, 3.94, 0, 3.99, 0.31, 3.99);
      drum(pav, n.brick, 0, 4.77, 0, 2.93, 1.41, 4, 0.37).rotation.y = PI / 4;
      drum(pav, n.travertine, 0, 5.65, 0, 0.27, 0.42, 8, 0.1);
      for (const z of [1.01, 6.3]) {
        const bed = place(garden, new THREE.Group(), s * 3.92, 0, z);
        block(bed, n.concreteCore, 0, 0.06, 0, 5.47, 0.12, 4.08);
        for (const sign of sides) {
          block(bed, n.gardenHedge, 0, 0.34, sign * 1.78, 5.35, 0.56, 0.4);
          block(bed, n.gardenHedge, sign * 2.46, 0.34, 0, 0.42, 0.56, 3.21);
          for (const dir of sides) {
            block(bed, n.gardenHedge, sign * 0.93, 0.35, dir * 0.71, 2.29, 0.53, 0.32).rotation.y =
              -sign * dir * 0.65;
            const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.53), n.gardenHedge);
            place(bed, bush, sign * 2.39, 0.65, dir * 1.71);
          }
          for (let i = -2; i <= 2; i++) drum(bed, n.flowerRed, sign * 1.72, 0.27, i * 0.43, 0.22, 0.31, 6);
        }
        drum(bed, n.travertine, 0, 0.54, 0, 0.43, 0.95, 8, 0.27);
        drum(bed, n.brick, 0, 1.17, 0, 0.24, 0.44, 8, 0.52);
        place(bed, new THREE.Mesh(new THREE.IcosahedronGeometry(0.55), n.gardenHedge), 0, 1.64, 0);
      }
      for (const z of [-2.85, 3.65, 7.66]) {
        block(garden, n.travertine, s * 7.36, 0.33, z, 0.52, 0.66, 2.1);
        block(garden, n.marble, s * 7.36, 0.71, z, 0.86, 0.19, 2.39);
      }
    }
    fountain(garden, 0, 3.65, n.travertine, n.water, n.bronze);

    // Tiberian palace: a two-storey loggia faces down into the Forum.
    place(anc, arcade(15.81, 4.38, 0.94, 7, a.travertine), 0, 0, -7.21);
    block(anc, frescoRed, 0, 3.85, -4.47, 15.5, 7.7, 0.58);
    block(anc, marble, 0, 4.44, -5.97, 16.08, 0.34, 4.28);
    for (let i = 0; i <= 7; i++) {
      place(anc, makeColumn(3.3, 0.24, marble), (i - 3.5) * 2.18, 4.6, -7.41);
    }
    for (const s of sides) {
      place(anc, makePediment(4.53, 1.11, 0.26, marble), s * 8, 8.25, -5.97, PI / 2);
    }
    block(anc, marble, 0, 8, -5.97, 16.16, 0.29, 4.3);
    block(anc, gold, 0, 8.2, -5.97, 16.2, 0.13, 4.35);
    place(anc, makeGabledRoof(4.88, 1.15, 16.45, roof), 0, 8.25, -5.97, PI / 2);
    for (const s of sides) {
      const wing = place(anc, new THREE.Group(), s * 6.53, 0, 2.34, (-s * PI) / 2);
      place(wing, arcade(12.74, 4.51, 0.84, 5, marble), 0, 0, 0.91);
      block(wing, a.travertine, 0, 2.27, -1, 12.74, 4.54, 0.68);
      block(wing, marble, 0, 4.61, 0, 12.86, 0.26, 3.01);
      place(wing, makeGabledRoof(3.48, 1, 13.21, roof), 0, 4.73, 0, PI / 2);
    }
    fountain(anc, 0, 2.21, marble, n.water, gold);
    registerLandmark(g, 5);
  }
}
