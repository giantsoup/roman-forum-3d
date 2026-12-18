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
    // The long restored watercourse crosses a gap between two surviving runs.
    const fragment = place(addRuinOnly(g), new THREE.Group(), ax, 0, az, angle);
    place(fragment, arcade(20.1, 18.8, 2.48, 3, n.brick, 0.7, 0.76), 5.95, 0, 0);
    for (let i = 0; i < 4; i++) {
      const x = -4.1 + i * 6.7;
      const pier = x + (i === 0 ? 0.5 : i === 3 ? -0.5 : 0);
      const width = i === 0 || i === 3 ? 1.22 : 2.16;
      block(fragment, n.brickDark, pier, 7.08, 0, width, 14.16, 2.76);
      for (const y of [12.55, 14.22]) block(fragment, n.brick, pier, y, 0, width + 0.28, 0.22, 3.02);
      if (i === 3) break;
      for (const side of sides) {
        for (let k = -6; k <= 6; k++) {
          const t = (k * PI) / 13;
          block(
            fragment,
            k % 4 ? n.brickDark : n.brick,
            x + 3.35 + 2.68 * Math.sin(t),
            14.29 + 2.68 * Math.cos(t),
            side * 1.26,
            0.64,
            0.68,
            0.18
          ).rotation.z = -t;
        }
      }
      block(fragment, n.brick, x + 3.35, 18.77, 0, 6.7, 0.3 + i * 0.21, 2.41);
    }
    // A shorter, double opening is partly buried at the uphill end.
    place(fragment, arcade(8, 14.2, 3, 1, n.brickDark, 0.54, 0.76), -12.2, 0, 0);
    place(fragment, arcade(8, 5.8, 2.88, 1, n.brick, 0.5, 0.43), -12.2, 14.2, 0);
    brokenWall(place(fragment, new THREE.Group(), -12.2, 20, 0), 0, 0, 8, 2.69, 0.86, 7);
    for (const side of sides) {
      block(fragment, n.brickDark, -12.2 + side * 3, 13.5, 0, 2.12, 10, 3.18);
      block(fragment, n.brick, -12.2 + side * 3, 14.18, 0, 2.29, 0.29, 3.35);
    }
    const viaduct = place(anc, new THREE.Group(), ax, 0, az, angle);
    place(viaduct, arcade(32.5, 15.1, 2.5, 5, a.travertine, 0.71, 0.72), 0, 0, 0);
    place(viaduct, arcade(32.5, 5.25, 2, 5, a.travertine, 0.75, 0.46), 0, 15.1, 0);
    block(viaduct, frescoRed, 0, 15.1, 0, 32.5, 0.38, 2.74);
    block(viaduct, a.travertine, 0, 20.35, 0, 32.5, 0.28, 2.25);
    for (let i = 0; i <= 5; i++) {
      const x = (i - 2.5) * 6.5;
      const center = i === 0 ? x + 0.45 : i === 5 ? x - 0.45 : x;
      const w = i === 0 || i === 5 ? 1 : 1.97;
      block(viaduct, frescoRed, center, 5.35, 0, w, 10.7, 2.78);
      block(viaduct, a.travertine, center, 10.82, 0, w + 0.24, 0.32, 2.98);
      block(viaduct, frescoRed, center, 17.47, 0, w * 0.93, 0.23, 2.25);
      if (i === 5) continue;
      for (const sign of sides) {
        block(viaduct, a.travertine, x + 3.25, 20.85, sign * 0.76, 6.5, 0.74, 0.44);
        for (const [y, r, d] of [
          [10.87, 2.46, 1.26],
          [17.515, 2.57, 1.01]
        ]) {
          for (let k = -5; k <= 5; k++) {
            const t = (k * PI) / 11;
            const stone = block(
              viaduct,
              k ? frescoRed : a.travertine,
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
    block(viaduct, a.travertine, 0, 21.33, 0, 32.6, 0.25, 2.1);

    const [sx, sz, yaw] = site.stadium;
    const base = terrace(sx, sz, yaw, 14, -16, 20);
    g.add(base);
    const field = addRuinOnly(base);
    const restored = place(anc, new THREE.Group(), sx, base.position.y, sz, yaw);
    base.scale.set(0.81, 1, 1.14);
    restored.scale.copy(base.scale);
    block(base, n.brickDark, 0, -1.2, -1.5, 14, 2.3, 25);
    drum(base, n.brickDark, 0, -3.85, 11, 7, 7.5, 24);
    block(base, n.travertineDark, 0, -0.07, -1.5, 13.96, 0.14, 25);
    drum(base, n.travertineDark, 0, -0.08, 11, 6.97, 0.14, 24);
    block(base, n.lawn, 0, 0.03, -0.5, 8, 0.08, 23);
    drum(base, n.lawn, 0, 0.024, 11, 4, 0.07, 16);
    // Low later oval and the scattered marble along the grass margins.
    const oval = place(field, new THREE.Group(), 0, 0, 8.3);
    oval.scale.z = 1.37;
    curve(oval, 0, 0, 3.76, 0, PI * 2, 28, (bay, width, i) => {
      if (i === 7 || i === 18) return;
      const h = 0.29 + 0.17 * Math.cos(i * 1.6);
      block(bay, n.brickDark, 0, h / 2 + 0.05, 0, width + 0.04, h, 0.29);
      if (i % 3) block(bay, n.concreteCore, 0.06, h + 0.09, 0, width * 0.82, 0.09, 0.24);
    });
    for (const s of sides) {
      for (let i = 0; i < 17; i++) {
        const z = -11.1 + i * 1.45;
        const h = 0.24 + 0.71 * Math.pow(Math.sin(i * 1.58 + s * 0.73), 2);
        if (i % 2 === 0 && (s < 0 || Math.abs(z + 1.25) > 1.6))
          drum(field, n.brickDark, s * 4.85, h / 2, z, 0.39, h, 9, 0.35);
        if (i % 4 === 0) continue;
        for (let j = 0; j < 3; j++) {
          const t = i * 19 + j * 4 + s;
          block(
            field,
            j ? n.travertine : n.concreteCore,
            s * (2.85 + Math.cos(t)),
            0.15,
            z * 0.48 + Math.sin(t),
            0.34 + j * 0.13,
            0.19,
            0.32
          ).rotation.y = t;
        }
      }
      const bank = place(field, new THREE.Group(), s * 6.42, 3.17, -1.25, PI / 2);
      for (const x of [-8.5, 8.5]) {
        block(bank, n.brick, x, 0.38, 0, 8, 0.87, 1.02);
        brokenWall(bank, x, 0, 8, 0.91, 1.46, 6);
      }
    }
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
    // High pierced screen beyond the oval at the south end.
    curve(field, 0, 11, 6.42, -PI / 2, PI, 12, (bay, w, i) => {
      const height = 1.45 + 4.69 * Math.sin((PI * i) / 11);
      if (i < 2 || i > 9) {
        block(bay, n.brickDark, 0, height / 2, 0.03, w + 0.15, height, 0.96);
        return;
      }
      const sill = i % 3 === 1 ? 0 : height - 2.19;
      if (sill) block(bay, n.brick, 0, sill / 2, 0.05, w + 0.17, sill, 0.96);
      place(bay, arcade(w + 0.17, height - sill, 0.96, 1, n.brick, 0.54, 0.58), 0, sill, 0.05);
      block(bay, n.brickDark, 0, height, 0.03, w + 0.16, 0.31, 1.01);
      block(bay, n.concreteCore, -0.12, height + 0.21, 0, w * 0.82, 0.17, 0.97);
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
    // The broken upper shell towers above the retaining walls.
    curve(field, 6.4, -1.25, 4.06, 0, PI, 9, (bay, w, i) => {
      const bottom = 3.45 + 1.25 * Math.sin((i * PI) / 8);
      const rise = 1.06 + 2.58 * Math.sin((i * PI) / 8);
      const crown = bottom + rise;
      if (i % 2) {
        place(bay, arcade(w + 0.29, rise, 0.88, 1, n.brick, 0.62), 0, bottom, 0);
      } else {
        block(bay, n.brick, 0, bottom + rise / 2, 0, w + 0.29, rise, 0.88);
      }
      block(bay, n.concreteCore, -0.09, crown + 0.1, 0, w, 0.29, 0.76);
      block(bay, n.brickDark, -w / 2, crown / 2, 0.45, 0.53, crown, 0.82);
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
    // The water now runs between four solid, scalloped islands. The
    // reconstruction retains the marble outlines and central ornament.
    const court = addRuinOnly(g);
    block(court, n.lawn, 0, 0.015, -0.5, 12.25, 0.03, 12.25);
    const pelta = new THREE.Shape();
    pelta.moveTo(-2.18, 3.75);
    pelta.bezierCurveTo(-2.16, 0.88, 2.16, 0.88, 2.18, 3.75);
    pelta.lineTo(1.72, 3.75);
    pelta.bezierCurveTo(1.76, 3.06, 0.38, 2.91, 0.23, 3.76);
    pelta.lineTo(-0.23, 3.76);
    pelta.bezierCurveTo(-0.38, 2.91, -1.76, 3.06, -1.72, 3.75);
    pelta.closePath();
    const island = new THREE.ExtrudeGeometry(pelta, { depth: 0.31, bevelEnabled: false, curveSegments: 9 });
    island.rotateX(PI / 2);
    for (let i = 0; i < 4; i++) {
      const quadrant = place(court, new THREE.Group(), 0, 0, -0.5, (i * PI) / 2);
      place(quadrant, new THREE.Mesh(island, n.concreteCore), 0, 0.44, 0);
      block(quadrant, n.bronze, 0, 0.22, 4.44, 8.91, 0.14, 0.1);
      curve(quadrant, 0, 3.63, 2.61, PI / 2, PI, 14, (bay, w) => {
        block(bay, n.travertineDark, 0, 0.26, 0, w + 0.05, 0.28, 0.32);
      });
      block(quadrant, n.concreteCore, 2.69, 0.27, 2.69, 0.49, 0.27, 2.58).rotation.y = PI / 4;
      for (const s of sides) {
        for (let j = 0; j < 5; j++) {
          block(
            quadrant,
            n.travertine,
            s * (1.4 + j * 0.64),
            0.15,
            5.49 + 0.21 * Math.sin(j + i),
            0.48,
            0.23,
            0.38
          ).rotation.y = j + i;
        }
      }
      drum(quadrant, n.bronze, 2.8, 1.05, 2.8, 0.035, 1.57, 5);
      for (const dx of [-1.38, 0.52]) {
        const jet = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(2.8, 1.82, 2.8),
          new THREE.Vector3(2.8 + dx / 2, 3.45, 2.5),
          new THREE.Vector3(2.8 + dx, 0.17, 2.2)
        );
        quadrant.add(new THREE.Mesh(new THREE.TubeGeometry(jet, 9, 0.019, 3, false), n.water));
      }
    }
    for (let i = 0; i < 4; i++) {
      const shield = place(anc, new THREE.Group(), 0, 0, -0.5, (i * PI) / 2);
      curve(shield, 0, 2.04, 1.93, -PI / 2, PI, 12, (bay, w) => {
        block(bay, a.travertine, 0, 0.29, 0, w + 0.12, 0.58, 0.57);
        block(bay, marble, 0, 0.61, 0, w + 0.14, 0.1, 0.61);
      });
      for (const sign of sides) {
        drum(shield, a.travertine, sign * 1.59, 0.35, 2.25, 0.44, 0.7, 10);
        drum(shield, frescoRed, sign * 1.59, 0.73, 2.25, 0.24, 0.09, 10);
      }
      drum(shield, marble, 0, 0.34, 3.54, 0.48, 0.68, 10, 0.35);
    }
    drum(court, n.concreteCore, 0, 0.22, -0.5, 1.03, 0.29, 8);
    drum(court, n.bronze, 0, 0.37, -0.5, 0.39, 0.04, 8);
    drum(anc, a.travertine, 0, 0.32, -0.5, 0.86, 0.64, 8);
    drum(anc, gold, 0, 0.96, -0.5, 0.19, 0.64, 10, 0.38);

    function apartments(x, z, angle, length, bays) {
      const lower = place(g, new THREE.Group(), x, 0, z, angle);
      const upper = place(anc, new THREE.Group(), x, 0, z, angle);
      const ruins = place(court, new THREE.Group(), x, 0, z, angle);
      const span = length / bays;
      // Partially infilled ground-floor arches and the surviving rooms above.
      for (let j = 0; j < bays; j++) {
        const u = (j + 0.5) * span - length / 2;
        const h = 1.2 + 2.43 * Math.abs(Math.cos(0.8 * j + x));
        if (j % 3 !== 1) {
          block(ruins, n.brick, u, 1.87, 1.18, span * 0.91, 3.74, 1.34);
          if (j % 2) block(ruins, n.concreteCore, u - 0.18, 0.75, 1.88, 1.49, 1.5, 0.09);
        }
        block(ruins, n.brickDark, u, 3.73, -0.18, span, 0.37, 3.51);
        if (h > 2.6) {
          place(ruins, arcade(span, h, 0.97, 1, n.brick, 0.67, 0.47), u, 3.91, 0.89);
          block(ruins, n.brickDark, u, 3.91 + h / 2, -1.39, span, h, 0.94);
        } else {
          block(ruins, n.brick, u, 3.91 + h / 2, 0.89, span, h, 0.97);
        }
        block(ruins, n.concreteCore, u, h + 4, 0.89, span - 0.09, 0.21, 0.86);
        for (const s of sides) {
          block(ruins, n.brickDark, u + s * span * 0.43, 4.04 + h / 2, -0.16, 0.39, h, 3.27);
          for (const y of [2.74, 3.27, 4.45])
            block(ruins, n.bronze, u + s * span * 0.41, y, y > 4 ? 1.39 : 1.95, 0.115, 0.125, 0.06);
        }
      }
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
    // Shallow interrupted octagons around a grassy island. Leave passages
    // between adjacent rings at alternating corners.
    block(ruins, n.lawn, 0, 0.025, 0, 13.66, 0.05, 13.66);
    drum(ruins, n.travertineDark, 0, 0.06, 0, 5.97, 0.06, 8);
    drum(ruins, n.lawn, 0, 0.095, 0, 3.03, 0.06, 8);
    for (let ring = 0; ring < 5; ring++) {
      curve(ruins, 0, 0, 5.88 - ring * 0.72, 0, 2 * PI, 8, (bay, w, i) => {
        const dir = (ring + i) % 2 ? -1 : 1;
        const gap = (ring + i) % 3 ? 0 : 0.65;
        const h = 0.19 + 0.075 * Math.cos(i * 4 + ring) + (ring === 0 ? 0.16 : 0);
        block(bay, n.brick, (dir * gap) / 2, 0.09 + h / 2, 0, w + 0.08 - gap, h, 0.18);
        block(bay, n.concreteCore, (dir * gap) / 2, h + 0.11, 0, w - gap, 0.055, 0.16);
        if (ring < 4 && !gap) block(bay, n.brickDark, dir * w * 0.3, 0.19, -0.33, 0.17, 0.22, 0.69);
      });
    }
    drum(ruins, n.brick, 0, 0.24, 0, 0.39, 0.31, 8);
    drum(anc, a.travertine, 0, 0.1, 0, 4.68, 0.2, 8);
    drum(anc, n.water, 0, 0.24, 0, 4.31, 0.13, 8);
    for (const [r, h, mat] of [
      [4.47, 0.61, frescoRed],
      [3.25, 0.48, a.travertine],
      [2.11, 0.53, frescoRed]
    ]) {
      curve(anc, 0, 0, r, 0, 2 * PI, 8, (bay, w, i) => {
        block(bay, mat, 0, h / 2, 0, w + 0.14, h, 0.34);
        if (r > 4) block(bay, a.travertine, 0, h + 0.05, 0, w + 0.18, 0.12, 0.42);
        const dir = r === 3.25 ? -1 : 1;
        if (r > 3) block(bay, frescoRed, dir * (i % 2 ? 0.62 : -0.62), 0.24, -0.56, 0.24, 0.48, 1.14);
      });
    }
    drum(anc, a.travertine, 0, 0.35, 0, 1.16, 0.7, 8);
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
        drum(stumps, n.marble, x, 0.42, 7.2, 0.48, 0.14, 12);
        drum(stumps, n.travertineDark, x, 0.54, 7.2, 0.42, 0.11, 12, 0.36);
        if ((i + j) % 3 === 0) drum(stumps, n.cipollino, x, 0.98, 7.2, 0.31, 0.84, 9);
        if (j % 2) {
          const height = 0.44 + 0.73 * Math.abs(Math.cos(i + j));
          block(stumps, n.brick, x + 1.44, height / 2, 8.47, 2.88, height, 0.68);
          block(stumps, n.brickDark, x, height * 0.59, 8.32, 0.77, height * 1.18, 0.99);
        }
      }
      block(edge, marble, 0, 4.5, 7.2, 14.6, 0.32, 1.05);
      block(edge, frescoRed, 0, 4.77, 7.2, 14.8, 0.24, 1.17);
      block(edge, roof, 0, 5, 7.42, 15.9, 0.26, 2.3);
      block(edge, n.granitePink, 0, 0.012, 5.91, 11.9, 0.04, 0.22);
    }

    // Grass fills the audience hall between the surviving tall wall piers.
    block(ruins, n.lawn, 0, 0.025, -13.19, 13.5, 0.06, 9.76);
    for (const z of [-16.75, -11.1]) {
      const h = z < -14 ? 8.42 : 7.37;
      block(ruins, n.brickDark, -7.49, h / 2, z, 1.69, h, 1.53);
      block(ruins, n.brick, -6.61, h * 0.47, z, 0.78, h * 0.94, 0.79);
      block(ruins, n.concreteCore, -7.55, h + 0.09, z, 1.52, 0.23, 1.34);
      for (let i = 0; i < 4; i++)
        block(
          ruins,
          n.brick,
          -7.41 + 0.19 * Math.sin(i),
          h + 0.18,
          z - 0.51 + i * 0.34,
          1.2,
          0.57 + i * 0.1,
          0.35
        );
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
    // Elliptical nymphaeum beside the dining room, with fluted brick core.
    const basin = place(ruins, new THREE.Group(), 7.57, 0, 11.49);
    basin.scale.x = 0.47;
    drum(basin, n.brickDark, 0, 0.19, 0, 2.55, 0.38, 24);
    drum(basin, n.lawn, 0, 0.4, 0, 2.34, 0.06, 24);
    drum(basin, n.brick, 0, 0.77, 0, 1.68, 0.88, 24);
    drum(basin, n.lawn, 0, 1.22, 0, 1.53, 0.05, 24);
    curve(basin, 0, 0, 1.67, 0, 2 * PI, 18, (bay) => {
      block(bay, n.brickDark, 0, 0.81, 0, 0.18, 0.89, 0.32);
    });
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
    // Central grotto and the two flights climbing to the aviaries.
    block(garden, n.travertine, 0, 0.08, -7.09, 5.29, 0.31, 4.26);
    place(garden, arcade(5.14, 4.24, 0.69, 1, plaster, 0.66, 0.49), 0, -4.18, -8.83);
    block(garden, n.brickDark, 0, -2.05, -8.31, 3.57, 3.79, 0.26);
    const rock = new THREE.IcosahedronGeometry(1);
    for (let i = -4; i <= 4; i++) {
      for (const y of [-1.87, -2.94]) {
        const lump = place(
          garden,
          new THREE.Mesh(rock, n.concreteCore),
          i * 0.36,
          y + 0.12 * Math.cos(i * 5),
          -8.9,
          i
        );
        lump.scale.set(0.33, 0.38 + 0.16 * Math.sin(i), 0.51);
      }
    }
    for (let i = -6; i <= 6; i++) {
      const x = i * 0.41;
      if (i % 3 === 0) {
        block(garden, n.travertine, x, 0.68, -9, 0.3, 0.94, 0.36);
      } else {
        drum(garden, n.marble, x, 0.47, -9, 0.13, 0.49, 7, 0.06);
        drum(garden, n.marble, x, 0.89, -9, 0.06, 0.36, 7, 0.13);
      }
    }
    block(garden, n.travertine, 0, 1.1, -9, 5.32, 0.2, 0.39);
    for (const s of sides) {
      block(garden, plaster, s * 5.1, -2.01, -8.39, 5.11, 4.11, 0.72);
      block(garden, n.graniteGrey, s * 5.1, -0.84, -8.78, 4.71, 1.17, 0.09);
      for (let i = 0; i < 14; i++) {
        const h = 0.26 * (i + 1);
        block(garden, n.travertineDark, s * (2.78 + i * 0.35), -3.64 + h / 2, -9.18, 0.36, h, 0.99);
      }
      block(garden, plaster, s * 5.06, -1.62, -9.63, 6.14, 0.32, 0.18).rotation.z = s * 0.64;

      // Three screened arches and an outboard blind panel on the short faces.
      const pav = place(garden, new THREE.Group(), s * 5.1, 0, -5.71);
      block(pav, plaster, 0, 0.35, 0, 5.1, 0.7, 5.95);
      for (let j = 0; j < 4; j++) {
        const face = place(pav, new THREE.Group(), 0, 0, 0, (j * PI) / 2);
        const bays = j % 2 ? 5 : 4;
        const span = j % 2 ? 1.18 : 1.27;
        const depth = j % 2 ? 2.41 : 2.84;
        place(face, arcade(span * bays, 2.79, 0.29, bays, plaster, 0.78, 0.71), 0, 0.69, depth);
        for (let k = 0; k < bays; k++) {
          const x = (k - (bays - 1) / 2) * span;
          block(face, n.graniteGrey, x, 0.37, depth + 0.15, span - 0.2, 0.43, 0.06);
          block(face, n.travertine, x - span / 2, 2.03, depth + 0.16, 0.115, 2.83, 0.1);
          if (j % 2 === 0 && x * s * (j ? -1 : 1) > span) {
            block(face, n.graniteGrey, x, 1.99, depth - 0.14, span, 2.77, 0.16);
            block(face, plaster, x, 2.65, depth + 0.08, span - 0.18, 0.08, 0.13);
            continue;
          }
          // Short diagonal rails fill the opening without protruding at the jambs.
          for (const dir of sides) {
            for (let row = 0; row < 9; row++) {
              block(face, n.bronze, x, 0.89 + row * 0.26, depth - 0.04, 1.31, 0.033, 0.04).rotation.z =
                dir * 0.61;
            }
          }
        }
      }
      block(pav, n.travertine, 0, 3.45, 0, 5.32, 0.17, 6.14);
      block(pav, plaster, 0, 3.61, 0, 5.19, 0.19, 6.03);
      block(pav, n.travertine, 0, 3.78, 0, 5.48, 0.19, 6.27);
      const hip = drum(pav, mats.ruinOnly.aviaryRoof, 0, 4.16, 0, 3.75, 0.62, 4, 0.47);
      const vertices = hip.geometry.attributes.position;
      for (let i = 0; i < vertices.count; i++) {
        const x = vertices.getX(i),
          z = vertices.getZ(i);
        const stretch = vertices.getY(i) > 0 ? 0.54 : 0.31;
        const delta = (Math.sign(z - x) * stretch) / Math.SQRT2;
        vertices.setXYZ(i, x - delta, vertices.getY(i), z + delta);
      }
      // Separate the four slopes so adjacent faces can have different tile directions.
      hip.geometry = hip.geometry.rotateY(PI / 4).toNonIndexed();
      hip.geometry.computeVertexNormals();
      hip.geometry.userData.hipRoof = true;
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
          for (let i = -2; i <= 2; i++) {
            const y = 0.68 + 0.17 * Math.sin(i * 2 + sign);
            drum(bed, n.gardenHedge, sign * 1.72, y / 2, i * 0.43, 0.22, y, 6, 0.28);
            place(
              bed,
              new THREE.Mesh(rock, i % 2 ? n.flowerRed : n.granitePink),
              sign * 1.72,
              y,
              i * 0.43
            ).scale.setScalar(0.135);
          }
        }
        drum(bed, n.brickDark, 0, 0.96, 0, 0.15, 1.85, 7, 0.1);
        for (let j = 0; j < 4; j++) {
          const angle = (j * PI) / 2;
          place(
            bed,
            new THREE.Mesh(rock, n.gardenHedge),
            0.48 * Math.cos(angle),
            2.14 + 0.25 * Math.sin(j * 3.8),
            0.48 * Math.sin(angle),
            angle
          ).scale.set(1.03, 1.08, 1.04);
        }
      }
      for (const z of [-2.85, 3.65, 7.66]) {
        block(garden, n.travertine, s * 7.36, 0.33, z, 0.52, 0.66, 2.1);
        block(garden, n.marble, s * 7.36, 0.71, z, 0.86, 0.19, 2.39);
      }
    }
    const pool = place(garden, new THREE.Group(), 0, 0, 3.65);
    drum(pool, n.travertineDark, 0, 0.26, 0, 1.41, 0.52, 8).rotation.y = PI / 8;
    drum(pool, n.water, 0, 0.52, 0, 1.25, 0.045, 8).rotation.y = PI / 8;
    drum(pool, n.travertineDark, 0, 0.71, 0, 0.21, 0.42, 8, 0.14);
    drum(pool, n.travertine, 0, 0.99, 0, 0.18, 0.18, 10, 0.38);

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
