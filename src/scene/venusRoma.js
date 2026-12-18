import * as THREE from 'three';
import { arcade, block } from './architecture.js';
import { makeGabledRoof, makePediment } from './orders.js';
import { surface } from './textures.js';

// Local +X faces the Colosseum. The plan origin is the common back wall of
// the sanctuaries, not the centre of the larger, asymmetric platform.
const pi = Math.PI;
function place(parent, mesh, x, y, z, yaw = 0) {
  mesh.position.set(x, y, z);
  mesh.rotation.y = yaw;
  parent.add(mesh);
  return mesh;
}

function shaft(parent, mat, x, y, z, height, radius, capital = false) {
  const foot = radius * 0.72;
  block(parent, mat, x, y + foot / 2, z, radius * 2.85, foot, radius * 2.85);
  const h = height - foot - (capital ? 1.7 * radius : 0);
  const geometry = new THREE.CylinderGeometry(radius * 0.9, radius, h, 12);
  place(parent, new THREE.Mesh(geometry, mat), x, y + foot + h / 2, z);
  if (capital) {
    const crown = new THREE.CylinderGeometry(radius * 1.33, radius * 0.91, radius * 1.4, 10);
    place(parent, new THREE.Mesh(crown, mat), x, y + height - radius, z);
    block(parent, mat, x, y + height - radius * 0.15, z, radius * 2.8, radius * 0.3, radius * 2.8);
  }
}

function platform(group, now) {
  // The hillside rises to the Via Sacra at the west end. Carry the eastern
  // terrace down to the plaza, with the vaulted substructure exposed.
  block(group, now.concreteCore, 0.15, -3.25, 0, 36.5, 6.34, 21.1);
  block(group, now.travertineDark, 0.71, -0.19, 0, 37.7, 0.37, 21.2);
  block(group, now.brickDark, 18.47, -3.3, 0, 0.24, 6, 21.04);
  place(group, arcade(16.6, 3.34, 0.94, 8, now.concreteCore, 0.56, 0.52), 19.04, -3.55, 0, pi / 2);
  block(group, now.concreteCore, 19.04, -4.9, 0, 0.95, 2.8, 16.6);
  for (const side of [-1, 1]) {
    block(group, now.concreteCore, 19.04, -3.28, side * 9.42, 0.95, 6.12, 2.24);
    // Stair flights flank the retaining wall, clear of the centre of the terrace.
    for (let i = 0; i < 20; i++) {
      const h = 5.98 - i * 0.27;
      block(group, now.travertineDark, 19.7 + i * 0.275, h / 2 - 6, side * 9.38, 0.275, h, 1.7);
    }
  }
  for (let i = 0; i < 8; i++) {
    const z = (i - 3.5) * 2.075;
    block(group, now.bronze, 18.62, -2.09, z, 0.06, 2.9, 1.16);
    for (let j = -2; j <= 2; j++) block(group, now.bronze, 18.97, -2.1, z + j * 0.2, 0.035, 2.65, 0.04);
  }
}

// Build a deep round-ended room, with the vault springing from the exact
// semicircle of the lower wall. Each half faces outwards from a solid spine.
function apse(parent, now) {
  const r = 1.54,
    spring = 3.6,
    depth = 1.78;
  const brick = now.brick;
  const inside = now.concreteCore.clone();
  inside.color.set(0xe4b399);
  inside.side = THREE.BackSide;
  const wall = new THREE.CylinderGeometry(r, r, spring, 28, 1, true, pi, pi);
  place(parent, new THREE.Mesh(wall, inside), depth, spring / 2, 0);
  const vault = new THREE.SphereGeometry(r, 28, 10, -pi / 2, pi, 0, pi / 2);
  place(parent, new THREE.Mesh(vault, inside), depth, spring, 0);
  // Masonry above the arched opening and its two full-depth jambs.
  const face = new THREE.Shape();
  face.moveTo(-r, spring);
  face.absarc(0, spring, r, pi, 0, true);
  face.lineTo(r, 5.58);
  face.lineTo(-r, 5.58);
  face.closePath();
  const crown = new THREE.ExtrudeGeometry(face, { depth, bevelEnabled: false, curveSegments: 14 });
  place(parent, new THREE.Mesh(crown, brick), 0, 0, 0, pi / 2);
  for (const side of [-1, 1]) {
    block(parent, brick, depth / 2, 2.79, side * (r + 0.52), depth, 5.58, 1.04);
    block(parent, now.brickDark, 1.04, 2.13, side * 2.86, 2.08, 4.26, 0.56);
    for (const y of [1.55, 2.26, 2.98, 4.96]) {
      block(parent, now.brickDark, depth + 0.012, y, side * 1.91, 0.04, 0.22, 0.105);
    }
  }
  block(parent, brick, 0.08, spring / 2, 0, 0.16, spring, 3.08);
  block(parent, now.concreteCore, 1.48, 0.24, 0, 1.63, 0.48, 2.3);
  block(parent, now.travertineDark, 1.48, 0.51, 0, 1.69, 0.08, 2.36);

  // Intersecting diagonal mouldings follow the conch, leaving diamond coffers.
  const lining = now.travertine;
  for (const sign of [-1, 1]) {
    for (let i = -4; i <= 14; i++) {
      const points = [];
      for (let j = 0; j <= 24; j++) {
        const a = ((i + (sign * j) / 6) * pi) / 10;
        if (a < 0 || a > pi) continue;
        const b = (j * 1.48) / 24;
        points.push(
          new THREE.Vector3(
            depth - 1.514 * Math.cos(b) * Math.sin(a),
            spring + 1.514 * Math.sin(b),
            1.514 * Math.cos(b) * Math.cos(a)
          )
        );
      }
      if (points.length < 2) continue;
      const rib = new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(points),
        points.length - 1,
        0.028,
        4,
        false
      );
      parent.add(new THREE.Mesh(rib, lining));
    }
  }
  const rim = new THREE.TorusGeometry(r + 0.048, 0.071, 6, 28, pi);
  place(parent, new THREE.Mesh(rim, now.brickDark), depth, spring, 0, pi / 2);
}

function terraceGarden(ruins, now) {
  const turf = new THREE.MeshStandardMaterial({ ...surface('field'), color: 0xb5bc88, roughness: 1 });
  const hedge = now.gardenHedge;
  block(ruins, turf, 0.6, 0.015, 0, 37.33, 0.05, 20.78);
  block(ruins, now.travertineDark, 0, 0.14, 0, 31.1, 0.28, 13.88);
  block(ruins, turf, 0, 0.287, 0, 30.85, 0.04, 13.64);
  for (const side of [-1, 1]) {
    block(ruins, now.travertineDark, 0.55, 0.06, side * 7.41, 37.1, 0.07, 0.82);
    block(ruins, hedge, 0, 0.385, side * 6.72, 30.8, 0.18, 0.17);
    block(ruins, now.travertineDark, 0.55, 0.08, side * 10.06, 37.3, 0.17, 0.76);
    // Bare granite shafts along the outer walks and square markers outlining
    // the lost double colonnade in the lawns.
    const surviving =
      side === 1
        ? [[4, 10]]
        : [
            [-6, 6],
            [5, 6]
          ];
    for (const [start, count] of surviving) {
      for (let i = 0; i < count; i++)
        shaft(
          ruins,
          now.graniteGrey,
          start + i * 1.18,
          0.165,
          side * 10.06,
          i === count - 1 ? 2.5 : 3.68,
          0.19
        );
    }
    for (let i = 0; i < 22; i++) {
      const x = (i - 10.5) * 1.36;
      for (const z of [6.12, 4.76]) {
        if (x < -1 && side === -1) continue;
        block(ruins, now.travertine, x, 0.322, side * z, 0.61, 0.064, 0.61);
      }
    }
    for (const x of [12.92, 14.28]) {
      for (let i = 0; i < 3; i++)
        block(ruins, now.travertine, x, 0.322, side * (i + 0.5) * 1.36, 0.61, 0.064, 0.61);
    }
    for (let i = 0; i < 7; i++) {
      block(
        ruins,
        now.travertineDark,
        side * (15.55 + i * 0.17),
        0.15 - i * 0.019,
        0,
        0.18,
        0.28 - i * 0.038,
        2.5
      );
    }
  }
  block(ruins, now.travertineDark, 17.45, 0.065, 0, 0.96, 0.075, 19.9);
  block(ruins, now.travertineDark, 12.56, 0.316, 0, 5.94, 0.044, 1.76);
  // Rail along the lip and low hedges either side of the approach.
  for (let i = -12; i <= 12; i++) block(ruins, now.bronze, 19.27, 0.25, i * 0.67, 0.04, 0.5, 0.04);
  for (const y of [0.21, 0.48]) block(ruins, now.bronze, 19.27, y, 0, 0.05, 0.04, 16.12);
  for (const side of [-1, 1]) {
    block(ruins, hedge, 18.73, 0.27, side * 7.48, 0.72, 0.46, 1.62);
    // Short lengths of fallen pale stone on the forecourt.
    for (const [x, z] of [
      [8.9, 2.36],
      [10.43, 2.01],
      [11.07, 3.14],
      [12.12, 2.24]
    ]) {
      block(ruins, now.marble, x + side * 0.13, 0.436, side * z, 0.37, 0.24, 0.28).rotation.y = x * side;
    }
  }
  for (const z of [-2.7, 2.7]) block(ruins, hedge, 6.12, 0.47, z, 7.6, 0.36, 0.24);
  for (const z of [-1.93, 1.93]) block(ruins, hedge, 9.94, 0.47, z, 0.27, 0.36, 1.75);
}

function monastery(ruins, now) {
  const tile = new THREE.MeshStandardMaterial({ ...surface('tile'), color: 0xadeeff, roughness: 0.94 });
  const plaster = new THREE.MeshStandardMaterial({ color: 0xd4b49d, roughness: 0.95 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x403332, roughness: 1 });
  function wing(x, z, w, d, h, across = false, windowRows = 3) {
    block(ruins, plaster, x, h / 2 + 0.25, z, w, h, d);
    const span = across ? w : d;
    const roofHeight = span * 0.22;
    const roof = place(ruins, new THREE.Group(), x, h + 0.25, z, across ? 0 : pi / 2);
    const length = across ? d : w;
    const pitch = Math.atan2(roofHeight, span / 2);
    for (const side of [-1, 1]) {
      block(
        roof,
        tile,
        (side * span) / 4,
        roofHeight / 2,
        0,
        Math.hypot(span / 2, roofHeight) + 0.19,
        0.13,
        length + 0.24
      ).rotation.z = -side * pitch;
      place(roof, makePediment(span, roofHeight, 0.07, plaster), 0, -0.04, (side * length) / 2);
    }
    block(roof, tile, 0, roofHeight, 0, 0.16, 0.16, length + 0.27);
    block(ruins, now.travertineDark, x, h + 0.17, z, w + 0.14, 0.13, d + 0.14);
    for (let i = 0; i < Math.floor(w / 1.45); i++)
      for (let y = 1.24; y < h - 0.25; y += 1.4) {
        const wx = x - w / 2 + 0.78 + i * 1.45;
        block(ruins, dark, wx, y, z + d / 2 + 0.012, 0.32, 0.64, 0.05);
        block(ruins, now.travertine, wx, y - 0.33, z + d / 2 + 0.035, 0.42, 0.065, 0.13);
      }
    for (let i = 0; i < Math.floor(d / 1.24); i++)
      for (let y = 1.31; y < Math.min(h - 0.25, windowRows * 1.45); y += 1.45)
        block(ruins, dark, x + w / 2 + 0.012, y, z - d / 2 + 0.71 + i * 1.24, 0.048, 0.66, 0.35);
  }
  // Santa Francesca Romana and the roofs around the former convent courtyard.
  block(ruins, now.concreteCore, -17.59, -2.9, -1.39, 8.02, 6.36, 4.18);
  wing(-17.59, -1.39, 7.95, 4.16, 5.22);
  wing(-15.04, 0.65, 2.98, 7.12, 3.64, true);
  wing(-9.46, -5.91, 14.74, 3.24, 4.54);
  wing(-9.04, -0.75, 1.78, 7.2, 3.93, true);
  wing(-5, 3.27, 10.98, 1.45, 3.06);
  wing(-12.03, 3.27, 4.36, 1.45, 3.06);
  wing(0.64, -4.49, 4.86, 2.75, 4.26, false, 1);
  // Pale pilasters and high central window overlooking the Venus sanctuary.
  for (const z of [-5.71, -3.27]) block(ruins, now.travertine, 3.135, 2.29, z, 0.14, 4.45, 0.16);
  block(ruins, now.travertine, 3.13, 3.44, -4.49, 0.17, 1.31, 0.97);
  block(ruins, dark, 3.24, 3.44, -4.49, 0.07, 1.11, 0.74);
  for (const y of [3.23, 3.66]) block(ruins, now.bronze, 3.29, y, -4.49, 0.05, 0.046, 0.74);
  wing(-2.65, -7.87, 4.36, 1.22, 3.16);
  block(ruins, now.travertineDark, -11.69, 0.39, -1.18, 3.76, 0.21, 5.46);
  place(ruins, arcade(3.87, 1.73, 0.44, 4, now.travertine), -11.73, 0.45, -3.8);
  // The belfry rises behind the sanctuary when seen from the Colosseum.
  const tower = place(ruins, new THREE.Group(), -14.84, 0, -3.34);
  block(tower, now.brick, 0, 3.31, 0, 1.89, 6.62, 1.89);
  for (let floor = 0; floor < 3; floor++) {
    const y = 6.62 + floor * 0.96;
    for (let side = 0; side < 4; side++) {
      const a = (side * pi) / 2;
      place(
        tower,
        arcade(1.87, 0.89, 0.19, 3, now.brick, 0.69, 0.6),
        Math.sin(a) * 0.84,
        y,
        Math.cos(a) * 0.84,
        a
      );
    }
    block(tower, now.travertineDark, 0, y + 0.92, 0, 2.02, 0.1, 2.02);
  }
  const cap = new THREE.ConeGeometry(1.57, 0.75, 4);
  place(tower, new THREE.Mesh(cap, tile), 0, 9.91, 0, pi / 4);
}

function sanctuaries(ruins, now) {
  const floor = 0.57;
  block(ruins, now.travertineDark, 0, 0.43, 0, 19.28, 0.28, 5.5);
  for (const side of [-1, 1]) {
    const half = place(ruins, new THREE.Group(), 0, floor, 0, side === 1 ? 0 : pi);
    apse(half, now);
  }
  // Roma's more enclosed western hall retains its red columns and patterned floor.
  const porphyry = new THREE.MeshStandardMaterial({ ...surface('marble'), color: 0x843c37, roughness: 0.51 });
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 4; j++) {
      const x = -2.66 - i * 0.95,
        z = (j - 1.5) * 0.95;
      block(ruins, now.marble, x, floor + 0.014, z, 0.89, 0.045, 0.89);
      block(
        ruins,
        (i + j) % 2 ? now.cipollino : porphyry,
        x,
        floor + 0.044,
        z,
        0.53,
        0.026,
        0.53
      ).rotation.y = pi / 4;
    }
  for (const side of [-1, 1]) {
    block(ruins, now.brick, -4.99, 2.66, side * 2.52, 6.68, 4.18, 0.44);
    for (let i = 0; i < 5; i++)
      shaft(ruins, porphyry, -2.28 - i * 1.25, floor, side * 1.94, 3.49, 0.155, true);
    block(ruins, now.travertine, -4.78, 4.1, side * 1.94, 5.72, 0.14, 0.41);
    // Only short stretches of the long walls still stand beside Venus.
    const heights =
      side === 1 ? [4.97, 3.89, 3.48, 3.03, 2.75, 1.65, 1.21, 0.43] : [2.86, 2.08, 1.33, 0.52, 0.27];
    heights.forEach((h, i) => {
      const x = 2.39 + i * 0.68;
      block(ruins, now.brick, x, floor + h / 2, side * 2.47, 0.68, h, 0.52);
      block(ruins, now.concreteCore, x - 0.07, floor + h + 0.029, side * 2.46, 0.52, 0.11, 0.45);
    });
    for (const x of [3, 4.62, 6.24, 7.86, 9.18]) {
      block(ruins, now.marble, x, floor + 0.1, side * 1.99, 0.48, 0.2, 0.47);
      if (x === 3 || x === 7.86)
        shaft(ruins, now.travertine, x, floor + 0.2, side * 1.99, x === 3 ? 0.64 : 0.25, 0.14);
    }
  }
}

function reconstruction(ancient, a) {
  // Seven steps carry a double ring of columns. Both short fronts have
  // ten shafts and the long sides follow the 22-column reconstruction.
  for (let i = 0; i < 7; i++)
    block(ancient, a.travertine, 0, 0.054 + i * 0.105, 0, 31.1 - i * 0.32, 0.106, 14.78 - i * 0.32);
  const base = 0.736,
    top = 6.56;
  for (const side of [-1, 1]) {
    for (const row of [0, 1]) {
      for (let i = row; i < 22 - row; i++)
        shaft(ancient, a.marble, (i - 10.5) * 1.34, base, side * (4.5 - row) * 1.34, top - base, 0.24, true);
      for (let j = 1 + row; j < 9 - row; j++)
        shaft(ancient, a.marble, side * (10.5 - row) * 1.34, base, (j - 4.5) * 1.34, top - base, 0.24, true);
    }
    block(ancient, a.marble, 0, 3.67, side * 3.06, 20.95, 5.9, 0.54);
    for (const z of [-2.15, 2.15]) block(ancient, a.marble, side * 10.21, 3.67, z, 0.53, 5.9, 1.82);
    block(ancient, a.marble, side * 10.21, 5.72, 0, 0.53, 1.71, 2.56);
    for (const z of [-0.65, 0.65]) {
      block(ancient, a.frescoRed, side * 10.3, 2.8, z, 0.17, 4.12, 1.29);
      for (const y of [1.79, 3.77]) block(ancient, a.gold, side * 10.4, y, z, 0.08, 0.12, 1.13);
    }
    place(ancient, makePediment(13.4, 1.99, 0.36, a.marble), side * 14.58, 7.54, 0, (side * pi) / 2);
    // Covered outer walks along the two sides of the precinct.
    for (let i = 0; i < 29; i++)
      shaft(ancient, a.travertine, -17 + i * 1.25, 0, side * 9.95, 3.82, 0.18, true);
    block(ancient, a.marble, 0.5, 4.02, side * 9.93, 35.99, 0.44, 0.87);
    for (const slope of [-1, 1])
      block(ancient, a.roof, 0.5, 4.42, side * 9.93 + slope * 0.42, 36.08, 0.15, 0.99).rotation.x =
        slope * 0.4;
  }
  block(ancient, a.marble, 0, 6.9, 0, 28.95, 0.69, 12.88);
  block(ancient, a.gold, 0, 7.23, 0, 29.08, 0.095, 13.02);
  block(ancient, a.marble, 0, 7.42, 0, 29.63, 0.29, 13.35);
  place(ancient, makeGabledRoof(13.84, 2.09, 30, a.roof), 0, 7.75, 0, pi / 2);
}

export function buildVenusRoma(group, ruins, ancient, mats) {
  platform(group, mats.now);
  terraceGarden(ruins, mats.now);
  sanctuaries(ruins, mats.now);
  monastery(ruins, mats.now);
  reconstruction(ancient, mats.ancient);
}
