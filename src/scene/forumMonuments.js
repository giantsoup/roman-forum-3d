import { site } from '../data/site.js';
import * as THREE from 'three';
import { arcade, block, inscription } from './architecture.js';
import { getTerrainHeight } from './terrain.js';

const sides = [-1, 1];
const halfTurn = Math.PI;
const quarterTurn = Math.PI / 2;

function place(parent, object, x, y, z, yaw = 0) {
  object.position.set(x, y, z);
  object.rotation.y = yaw;
  parent.add(object);
  return object;
}

function foundation([x, z, yaw], offset = -0.1) {
  const g = new THREE.Group();
  g.position.set(x, getTerrainHeight(x, z) + offset, z);
  g.rotation.y = yaw;
  return g;
}

function drum(g, mat, x, y, z, top, bottom, height, segments = 12) {
  return place(g, new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, segments), mat), x, y, z);
}

const stone = new THREE.IcosahedronGeometry(1, 0);
function oval(g, mat, x, y, z, w, h, d) {
  const m = place(g, new THREE.Mesh(stone, mat), x, y, z);
  m.scale.set(w, h, d);
  return m;
}

// Local +Z points out of the entrance. Each tread rests on the ground.
function stairs(g, mat, width, height, edge, run, count, x = 0) {
  for (let i = 0; i < count; i++) {
    const h = (height * (count - i)) / count;
    block(g, mat, x, h / 2 - 0.15, edge + ((i + 0.5) * run) / count, width, h + 0.3, run / count);
  }
}

// Alternating long courses and short fractures along the exposed wall crest.
function remnant(g, mat, x, y, z, width, depth, heights, yaw = 0) {
  const shape = new THREE.Shape();
  const step = width / heights.length;
  shape.moveTo(-width / 2, 0);
  heights.forEach((h, i) => {
    const start = i * step - width / 2;
    shape.lineTo(start, h * 0.94);
    shape.lineTo(start + 0.16 * step, h);
    shape.lineTo(start + 0.82 * step, h - 0.045);
    shape.lineTo(start + step, h * 0.86);
  });
  shape.lineTo(width / 2, 0);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 12, uv.getY(i) / 12);
  return place(g, new THREE.Mesh(geo, mat), x, y, z, yaw);
}

function figure(parent, mat, x, y, z, size, yaw = 0, head = true) {
  const g = place(parent, new THREE.Group(), x, y, z, yaw);
  g.scale.setScalar(size);
  drum(g, mat, 0, 0.48, 0, 0.185, 0.31, 0.96, 8);
  drum(g, mat, 0, 1.08, 0, 0.27, 0.18, 0.43, 8);
  for (const s of sides) {
    oval(g, mat, s * 0.25, 1.08, 0, 0.112, 0.3, 0.15).rotation.z = s * 0.28;
    oval(g, mat, s * 0.16, 0.97 + s * 0.055, 0.195, 0.25, 0.093, 0.1).rotation.z = 0.38;
  }
  for (let i = -1; i <= 1; i++) {
    oval(g, mat, i * 0.123, 0.45, 0.221 - 0.036 * i * i, 0.066, 0.52, 0.077).rotation.x = -0.13;
  }
  if (head) veiledHead(g, mat);
  return g;
}

function veiledHead(g, mat) {
  oval(g, mat, 0, 1.42, -0.075, 0.205, 0.31, 0.177);
  oval(g, mat, 0.016, 1.485, 0.068, 0.163, 0.218, 0.163);
}

function portal(g, frame, door, x, y, z, width, height) {
  block(g, door, x, y + height / 2, z + 0.045, width, height, 0.1);
  for (const s of sides) {
    block(g, frame, x + s * (width / 2 + 0.095), y + height / 2, z + 0.105, 0.21, height, 0.26);
    for (let i = 0; i < 3; i++) {
      block(
        g,
        door,
        x + s * width * 0.25,
        y + ((i + 0.5) * height) / 3,
        z + 0.13,
        width * 0.405,
        height * 0.26,
        0.09
      );
    }
  }
  block(g, frame, x, y + height + 0.12, z + 0.12, width + 0.7, 0.24, 0.44);
  block(g, frame, x, y + 0.038, z + 0.16, width + 0.48, 0.08, 0.43);
}

// A fascia, projecting fillet, frieze and dentilled corona.
function beam(g, mat, x, y, z, length, depth, yaw = 0) {
  const b = place(g, new THREE.Group(), x, y, z, yaw);
  block(b, mat, 0, 0.49, 0, length, 0.98, depth);
  // Side runs meet the projecting front cornice at a butt joint.
  const trim = yaw === 0 ? 0.38 : -0.42;
  block(b, mat, 0, 0.28, 0, length + (yaw === 0 ? 0.08 : -0.11), 0.075, depth + 0.11);
  block(b, mat, 0, 1.14, 0, length + trim, 0.2, depth + 0.42);
  const count = Math.floor(length / 0.35);
  for (let i = 0; i < count; i++) {
    block(b, mat, ((i + 0.5) / count - 0.5) * length, 0.991, 0, 0.15, 0.15, depth + 0.25);
  }
  return b;
}

// Annular sector with flat soffit, vertical faces and square ends.
function sector(g, mat, inner, outer, y, height, start, end) {
  const path = new THREE.Shape();
  path.absarc(0, 0, outer, start, end, false);
  path.absarc(0, 0, inner, end, start, true);
  path.closePath();
  const geo = new THREE.ExtrudeGeometry(path, {
    depth: height,
    bevelEnabled: false,
    curveSegments: Math.ceil((end - start) * 3)
  });
  geo.rotateX(quarterTurn);
  place(g, new THREE.Mesh(geo, mat), 0, y + height, 0);
}

export function buildForum({
  mats,
  registerLandmark,
  addAncient,
  addRuinOnly,
  makeColumn,
  makePediment,
  makeGabledRoof,
  makeTriumphalArch,
  makeQuadriga
}) {
  const { now: n, ancient: a, ruinOnly: r } = mats;

  function templeRoof(g, width, rise, y, front, back) {
    const middle = (front + back) / 2;
    const length = front - back;
    place(g, makeGabledRoof(width, rise, length, a.roof), 0, y, middle);
    for (const s of sides) {
      const z = middle + s * (length / 2 - 0.3);
      place(g, makePediment(width - 0.24, rise - 0.12, 0.62, a.marble), 0, y, z);
      for (const sign of sides) {
        block(
          g,
          a.marble,
          (sign * width) / 4,
          y + rise / 2,
          z + s * 0.34,
          Math.hypot(width / 2, rise),
          0.18,
          0.22
        ).rotation.z = -sign * Math.atan2(rise, width / 2);
      }
      block(g, a.marble, 0, y + rise + 0.06, z, 0.62, 0.23, 0.62);
      oval(g, a.gold, 0, y + rise + 0.4, z, 0.24, 0.35, 0.24);
    }
  }

  // 8 · Antoninus and Faustina. Leave the top of the pronaos open today.
  {
    const g = foundation(site.faustina);
    const church = addRuinOnly(g);
    const anc = addAncient(g);
    block(g, n.travertineDark, 0, 1.12, 0, 10.48, 2.92, 14.5);
    block(g, n.travertine, 0, 2.69, 0, 10.72, 0.22, 14.68);
    stairs(anc, a.travertine, 8.3, 2.8, 7.25, 3.3, 11);
    for (const s of sides) {
      remnant(
        g,
        n.travertineDark,
        s * 4.67,
        -0.14,
        8.86,
        3.22,
        0.95,
        [2.98, 2.85, 2.3, 1.62, 0.98, 0.57],
        -quarterTurn
      );
      for (const z of [2.2, 4.2, 6.2]) place(g, makeColumn(7.4, 0.4, n.cipollino), s * 4.2, 2.8, z);
      for (const x of [0.84, 2.52]) place(g, makeColumn(7.4, 0.4, n.cipollino), s * x, 2.8, 6.2);
      const rail = beam(g, n.marble, s * 4.2, 10.2, 3.5, 4, 1.32, s * quarterTurn);
      for (let j = -2; j <= 2; j++) {
        const scroll = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.044, 4, 8, 5.2), n.travertine);
        place(rail, scroll, j * 0.73, 0.62, 0.68).rotation.z = j % 2 ? 0 : halfTurn;
        oval(rail, n.marble, j * 0.73 + 0.27, 0.62, 0.69, 0.09, 0.25, 0.09).rotation.z = -0.63;
      }
    }
    beam(g, n.marble, 0, 10.2, 6.2, 9.98, 1.4);
    inscription(g, ['DIVO · ANTONINO · ET', 'DIVAE · FAVSTINAE · EX · S · C'], 9.55, 0.81, 10.75, 6.97);
    block(g, n.travertine, 0, 6.5, -2.8, 9.4, 7.4, 8.6);
    block(g, n.marble, 0, 10.81, -2.81, 9.67, 1.22, 8.6);
    const plaster = r.baroquePlaster;
    // The church door hangs well above the excavated portico floor.
    block(church, n.brickDark, 0, 3.7, 1.6, 9.3, 1.8, 0.19);
    block(church, plaster, 0, 8.18, 1.59, 9.3, 7.16, 0.19);
    portal(church, n.travertine, n.bronze, 0, 4.82, 1.69, 1.36, 2.52);
    block(church, n.travertineDark, 0, 7.78, 1.84, 2.01, 0.39, 0.39);
    const hood = new THREE.TorusGeometry(1.34, 0.114, 5, 12, 1.88);
    place(church, new THREE.Mesh(hood, n.travertine), 0, 7.16, 1.98).rotation.z = 0.63;
    block(church, plaster, 0, 13.18, 1.25, 5.44, 2.86, 0.88);
    block(church, n.bronze, 0, 12.68, 1.71, 0.84, 1.68, 0.12);
    for (let k = 1; k <= 3; k++)
      block(church, n.travertineDark, 0, 11.84 + k * 0.42, 1.79, 0.84, 0.043, 0.06);
    block(church, n.travertineDark, 0, 12.68, 1.79, 0.05, 1.68, 0.06);
    place(church, makePediment(1.63, 0.39, 0.43, n.travertine), 0, 13.64, 1.84);
    for (const s of sides) {
      block(church, n.travertine, s * 0.56, 12.71, 1.82, 0.2, 1.79, 0.26);
      for (const x of [1.88, 3.46]) {
        block(church, n.travertine, s * x, 7.98, 1.8, 0.39, 6.76, 0.34);
        block(church, n.marble, s * x, 11.36, 1.8, 0.71, 0.29, 0.54);
      }
      for (const x of [0.95, 1.21, 2.19, 2.46]) {
        block(church, n.travertineDark, s * x, 13.08, 1.74, 0.19, 2.53, 0.17);
        block(church, n.travertine, s * x, 14.2, 1.79, 0.28, 0.21, 0.28);
      }
      block(church, plaster, s * 2.84, 12.75, 1.28, 0.49, 2.19, 0.59).rotation.z = s * 0.32;
      // Two detached curved cornice ends, open to the sky around the cross.
      const wing = place(church, new THREE.Group(), s * 1.37, 14.68, 1.3);
      if (s < 0) wing.rotation.y = halfTurn;
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.lineTo(1.43, 0);
      shape.quadraticCurveTo(1.11, 1.03, 0, 1.22);
      shape.quadraticCurveTo(0.69, 0.34, 0, 0);
      const body = new THREE.ExtrudeGeometry(shape, { depth: 0.67, bevelEnabled: false, curveSegments: 7 });
      place(wing, new THREE.Mesh(body, plaster), 0, 0, -0.33);
      for (const [radius, y, thickness] of [
        [1.78, -0.5, 0.105],
        [1.65, -0.53, 0.055]
      ]) {
        const rim = new THREE.TorusGeometry(radius, thickness, 5, 10, 1.02);
        place(wing, new THREE.Mesh(rim, n.travertineDark), -0.32, y, s * 0.37).rotation.z = 0.36;
      }
      for (const y of [3.72, 8.73])
        drum(church, n.graniteGrey, s * 4.2, y, 6.2, y < 5 ? 0.42 : 0.39, y < 5 ? 0.42 : 0.39, 0.063, 16);
    }
    block(church, n.travertineDark, 0, 14.46, 1.3, 5.74, 0.25, 1.36);
    block(church, n.travertine, 0, 14.64, 1.3, 5.95, 0.13, 1.54);
    block(church, plaster, 0, 15, 1.35, 0.72, 0.65, 0.65);
    drum(church, n.travertineDark, 0, 15.35, 1.35, 0.42, 0.32, 0.17);
    oval(church, n.travertine, 0, 15.57, 1.35, 0.23, 0.24, 0.23);
    block(church, n.bronze, 0, 16.1, 1.35, 0.075, 1.05, 0.09);
    block(church, n.bronze, 0, 16.27, 1.35, 0.69, 0.075, 0.09);
    stairs(church, n.brickDark, 8.26, 2.82, 7.27, 3.32, 11);
    for (const s of sides) block(church, n.brick, s * 4.66, 0.74, 9.49, 1.03, 1.77, 2.08);
    place(church, makeGabledRoof(9.7, 1.97, 8.4, n.brickDark), 0, 11.36, -2.94);
    place(church, makePediment(9.4, 1.84, 0.45, plaster), 0, 11.38, -6.9);
    block(church, n.marble, 0, 11.71, 1.51, 9.62, 0.23, 0.77);
    portal(anc, a.travertine, a.frescoRed, 0, 2.8, 1.5, 2.6, 5.6);
    block(anc, a.marble, 0, 11.3, 3.5, 6.93, 0.26, 4);
    templeRoof(anc, 10.84, 2.65, 11.44, 7.21, -7.58);
    registerLandmark(g, 8);
  }

  // 9 · Vesta and the Atrium Vestae
  {
    const g = new THREE.Group();
    const v = foundation(site.vesta);
    const anc = addAncient(v);
    const ruins = addRuinOnly(v);
    const span = Math.PI / 10;
    drum(v, n.travertineDark, 0, 0.45, 0, 4.37, 4.6, 1.4, 40);
    drum(v, n.travertine, 0, 1.31, 0, 4.22, 4.32, 0.32, 40);
    drum(v, n.marble, 0, 1.535, 0, 4.34, 4.34, 0.13, 40);
    const approach = place(v, new THREE.Group(), 0, 0, 0, -quarterTurn);
    stairs(approach, n.travertine, 2.33, 1.6, 4.11, 2.08, 7);
    for (let i = 0; i < 20; i++) {
      const angle = (i - 2.5) * span;
      const x = Math.cos(angle),
        z = Math.sin(angle);
      const standing = i >= 1 && i <= 3;
      const layer = standing ? v : anc;
      place(layer, makeColumn(4.8, 0.25, standing ? n.marble : a.marble), x * 3.7, 1.6, z * 3.7, -angle);
      block(v, n.travertine, x * 4.39, 0.63, z * 4.39, 0.44, 1.24, 0.72).rotation.y = -angle;
      if (!standing && i !== 12) {
        const h = i === 0 ? 1.22 : [0.31, 0.52, 0.26, 0.97][i % 4];
        drum(ruins, n.marble, x * 3.7, 1.6 + h / 2, z * 3.7, 0.26, 0.3, h);
      }
      if (i <= 4 || i === 19) {
        const bay = place(ruins, new THREE.Group(), x * 4.4, 0, z * 4.4, -angle);
        block(bay, n.marble, 0.12, 0.77, 0, 0.32, 1.16, 0.78);
        block(bay, n.travertineDark, 0.29, 0.77, 0, 0.04, 0.94, 0.54);
        block(bay, n.travertine, 0.32, 0.77, 0, 0.04, 0.79, 0.41);
        for (const y of [0.14, 1.41]) block(bay, n.marble, 0.04, y, 0, 0.74, 0.23, 0.96);
      }
      if (standing) {
        for (const y of [2.92, 4.27, 5.54]) {
          const radius = 0.27 - (y - 2) * 0.006;
          drum(ruins, n.travertineDark, x * 3.7, y, z * 3.7, radius, radius, 0.038, 16);
        }
      }
    }
    // The outer order extends beyond the surviving cella on one side.
    for (const [layer, mat, start, end] of [
      [v, n.marble, -2 * span, span],
      [anc, a.marble, span, 18 * span]
    ]) {
      sector(layer, mat, 3.34, 4.06, 6.4, 0.6, start, end);
      sector(layer, mat, 3.22, 4.19, 7, 0.17, start, end);
    }
    sector(v, n.marble, 2.29, 2.61, 1.6, 5.57, -2 * span, 0);
    sector(anc, a.marble, 2.29, 2.61, 1.6, 5.57, 0, 18 * span);
    sector(ruins, n.brick, 2.24, 2.63, 1.6, 0.57, 0, 18 * span);
    sector(ruins, n.travertine, 2.25, 2.6, 2.17, 1.39, 0, 2 * span);
    for (let i = 1; i <= 9; i++)
      sector(ruins, n.travertineDark, 2.58, 2.63, 1.6 + i * 0.49, 0.023, -2 * span, 0);
    for (const angle of [-1.92 * span, -0.07 * span])
      place(
        ruins,
        makeColumn(4.8, 0.18, n.marble),
        2.63 * Math.cos(angle),
        1.6,
        2.63 * Math.sin(angle),
        -angle
      );
    sector(ruins, n.travertine, 2.27, 3.42, 6.57, 0.38, -2 * span, 0);
    sector(ruins, n.travertine, 3.26, 4.14, 6.51, 0.08, -2 * span, span);
    sector(ruins, n.travertineDark, 3.21, 4.29, 7.17, 0.23, -1.51 * span, 0.62 * span);
    sector(ruins, n.marble, 3.17, 4.53, 7.4, 0.16, -1.12 * span, 0.51 * span);
    for (let j = -6; j <= 3; j++) {
      const t = j * 0.052;
      block(ruins, n.marble, 4.32 * Math.cos(t), 7.33, 4.32 * Math.sin(t), 0.27, 0.2, 0.13).rotation.y = -t;
    }
    const tiles = new THREE.CylinderGeometry(0.62, 4.47, 2.21, 40, 1, true);
    place(anc, new THREE.Mesh(tiles, a.roof), 0, 8.275, 0);
    sector(anc, a.gold, 0.51, 0.69, 9.34, 0.28, 0, 2 * Math.PI);
    for (let i = 0; i < 20; i++) {
      const rib = place(anc, new THREE.Group(), 0, 0, 0, i * span);
      block(rib, a.roof, 0, 8.3, 2.54, 0.091, 0.11, 4.47).rotation.x = 0.521;
    }

    const house = foundation(site.vestals, 1.28);
    const gallery = addAncient(house);
    const remains = addRuinOnly(house);
    block(house, n.travertineDark, 0, -1.33, 0, 24, 3.36, 11.5);
    block(house, n.travertine, 0, 0.385, 0, 23.8, 0.07, 11.39);
    const west = place(house, new THREE.Group(), 0, -2.41, 0, -quarterTurn);
    stairs(west, n.travertine, 2.36, 2.83, 12, 2.93, 11, 3.47);
    // Three unequally spaced basins leave a long open patch of lawn.
    // Keep the old pool surfaces below the lawn while both eras are visible.
    block(remains, n.gardenHedge, 0, 0.523, 0, 20.94, 0.202, 4.24);
    for (const [layer, basins] of [
      [
        gallery,
        [
          [-6.5, 4.65],
          [0, 5.85],
          [6.5, 4.65]
        ]
      ],
      [
        remains,
        [
          [-8.44, 2.29],
          [-3.75, 5.76],
          [8.66, 2.13]
        ]
      ]
    ]) {
      for (const [x, w] of basins) {
        const rim = layer === gallery ? a.marble : n.travertineDark;
        const lift = layer === gallery ? 0 : 0.085;
        block(layer, n.water, x, 0.518 + lift, 0, w, 0.17, layer === gallery ? 2.44 : 2.42);
        for (const s of sides) {
          block(layer, rim, x, 0.56 + lift, s * 1.33, w + 0.42, 0.28, layer === gallery ? 0.22 : 0.235);
          block(layer, rim, x + s * (w / 2 + 0.1), 0.56 + lift, 0, 0.21, 0.28, 2.44);
        }
      }
    }
    for (const s of sides) {
      block(remains, n.brickDark, 0, 0.44, s * 2.52, 21.36, 0.054, 0.8);
      for (let i = 0; i < 6; i++) {
        const x = (i - 2.5) * 3.2;
        const z = s * 3.15;
        block(house, n.marble, x, 0.86, z, 0.72, 0.88, 0.72);
        block(house, n.marble, x, 1.35, z, 0.91, 0.12, 0.91);
        const intact = s < 0 && (i === 0 || i === 4);
        const empty = (s > 0 && i % 2 === 0) || i === 2;
        const yaw = s > 0 ? halfTurn : 0;
        if (empty) {
          figure(gallery, a.marble, x, 1.41, z, 0.92, yaw, i % 4 !== 1);
        } else {
          figure(house, n.marble, x, 1.41, z, 0.92, yaw, intact);
          if (!intact && i % 4 !== 1) {
            const head = place(gallery, new THREE.Group(), x, 1.41, z, yaw);
            head.scale.setScalar(0.92);
            veiledHead(head, a.marble);
          }
        }
        block(remains, n.travertine, x, 0.52, z, 0.89, 0.19, 0.89);
        block(remains, n.travertineDark, x, 1.22, z, 0.81, 0.09, 0.81);
        block(remains, n.brick, x, 0.59, s * 2.12, 2.64, 0.32, 0.23);
        if ((i + s) % 3 === 0) {
          for (let k = -2; k <= 2; k++) {
            oval(remains, n.gardenHedge, x + k * 0.4, 0.77, s * 4, 0.55, 0.51, 0.44);
            oval(remains, n.flowerRed, x + k * 0.4, 1.13, s * 3.86, 0.1, 0.11, 0.1);
          }
        }
      }
      const crest =
        s > 0
          ? [4, 3.7, 1.6, 2.4, 1, 1.7, 3.5, 2.9, 3.6, 4.5]
          : [0.48, 1.07, 0.34, 0.83, 0.49, 0.32, 0.67, 1.16, 1.82, 2.21];
      remnant(
        remains,
        n.brick,
        0,
        -0.8,
        s * 5.89,
        24,
        1.17,
        crest.map((h) => h + 0.8)
      );
      for (let i = -5; i <= 5; i++) {
        const h = crest[Math.min(i + 5, 9)] + 0.57;
        block(remains, n.brickDark, i * 2.33, h / 2, s * 5.24, 0.52, h, 0.55);
      }
      for (let level = 0; level < 2; level++) {
        const y = 0.42 + level * 2.96;
        place(gallery, arcade(21, 2.96, 0.55, 9, a.marble, 0.79, 0.53), 0, y, s * 4.29);
        place(gallery, arcade(8.58, 2.96, 0.55, 4, a.marble, 0.76, 0.53), s * 10.5, y, 0, quarterTurn);
        block(gallery, a.travertine, 0, y + 2.88, s * 5.29, 24.1, 0.16, 2.8);
        block(gallery, a.travertine, s * 11.12, y + 2.88, 0, 2.12, 0.16, 7.78);
      }
      block(gallery, a.frescoRed, 0, 2.72, s * 6.24, 24, 7.22, 0.48);
      block(gallery, a.marble, s * 11.78, 2.72, 0, 0.48, 7.22, 12);
      block(gallery, a.roof, 0, 6.61, s * 5.3, 24.45, 0.26, 3.03).rotation.x = -0.21 * s;
      block(gallery, a.roof, s * 11.13, 6.61, 0, 2.25, 0.26, 7.65).rotation.z = 0.21 * s;
    }
    remnant(remains, n.brick, 11.67, -0.8, 0, 10.63, 1.16, [5.2, 5.5, 3, 2.3, 3.7, 4.4], quarterTurn);
    // Deep brick door reveals and projecting room partitions on the high side.
    for (const x of [-9.42, 6.94, 9.31]) {
      block(remains, n.bronze, x, 1.41, 5.27, 1.41, 2.02, 0.12);
      place(remains, arcade(2.32, 2.67, 0.52, 1, n.brickDark, 0.6, 0.52), x, 0.42, 5.06);
    }
    for (const z of [-3.6, -1.2, 1.2, 3.6])
      remnant(remains, n.brickDark, 10.97, 0.42, z, 1.81, 0.46, [0.93, 1.7, 2.07], 0);
    g.add(v, house);
    registerLandmark(g, 9);
  }

  // 10 · Divus Iulius. The altar sits inside a semicircular cut in the platform.
  {
    const g = foundation(site.caesar);
    const ruins = addRuinOnly(g);
    const anc = addAncient(g);
    const plan = new THREE.Shape();
    plan.moveTo(-4.7, -3.8);
    plan.lineTo(-1.56, -3.8);
    plan.absarc(0, -3.8, 1.56, halfTurn, 0, true);
    plan.lineTo(4.7, -3.8);
    plan.lineTo(4.7, -0.72);
    plan.lineTo(-4.7, -0.72);
    plan.closePath();
    const core = new THREE.ExtrudeGeometry(plan, { depth: 2.5, bevelEnabled: false, curveSegments: 9 });
    core.rotateX(-quarterTurn);
    place(g, new THREE.Mesh(core, n.concreteCore), 0, -0.3, 0);
    block(anc, a.travertine, 0, 0.95, -1.74, 9.4, 2.5, 4.92);
    // Separate, deeply eroded concrete masses behind the dressed front platform.
    for (const [x, z, w, d, h] of [
      [-3.7, -0.55, 1.95, 2.63, 3.53],
      [-1.12, -0.55, 2.33, 2.54, 2.65],
      [2.26, -0.31, 3.87, 2.16, 3.18],
      [-3.34, -3.29, 2.46, 1.77, 2.38],
      [0.12, -2.88, 2.52, 2.74, 3.65],
      [3.42, -3.38, 2.24, 1.71, 1.97]
    ]) {
      remnant(ruins, n.concreteCore, x, -0.31, z, w, d, [h * 0.84, h, h * 0.93, h * 0.8], x * 0.028);
      for (let k = 0; k < 7; k++) {
        const t = k * 2.4;
        oval(
          ruins,
          n.concreteCore,
          x + 0.43 * w * Math.cos(t),
          h * (0.37 + 0.24 * Math.sin(3 * t)),
          z + 0.43 * d * Math.sin(t),
          0.56,
          h * 0.37,
          0.58
        );
      }
      oval(ruins, n.gardenHedge, x + w * 0.44, 0.13, z - 0.66, 0.6, 0.39, 0.8);
    }
    drum(g, n.travertineDark, 0, 0.32, 3.54, 1.09, 1.21, 0.94, 18);
    drum(anc, a.travertine, 0, 0.89, 3.54, 1.01, 1.06, 0.2, 18);
    drum(ruins, n.concreteCore, 0, 0.87, 3.54, 0.97, 1.12, 0.26, 13);
    for (let i = 0; i < 13; i++) {
      const t = (i * 2 * halfTurn) / 13;
      oval(ruins, n.concreteCore, Math.sin(t), 0.59, 3.54 + Math.cos(t), 0.25, 0.45, 0.26);
    }
    for (let i = 0; i < 11; i++) {
      const x = Math.sin(i * 2.4) * (0.16 + i * 0.049);
      const z = 3.54 + Math.cos(i * 2.4) * 0.45;
      oval(ruins, n.gardenHedge, x, 1.01, z, 0.08, 0.07, 0.27).rotation.y = i;
      oval(ruins, n.flowerRed, x, 1.08, z, 0.127, 0.12, 0.126);
    }
    for (const s of sides) {
      const frame = r.modernShelter;
      block(ruins, frame, s * 1.81, 1.37, 4.55, 0.1, 3.04, 0.1);
      block(ruins, frame, s * 1.81, 2.56, 3.3, 0.1, 0.68, 0.1);
      block(ruins, frame, s * 1.81, 2.85, 3.91, 0.13, 0.13, 1.51);
      block(ruins, frame, s * 0.62, 3.12, 4.68, 1.34, 0.09, 0.1).rotation.z = s * 0.33;
      // The blocking wall hides most of the flower-covered altar from the path.
      for (let row = 0; row < 3; row++) {
        for (let j = 0; j < 2; j++) {
          if (row === 2 && j === 0) continue;
          const x = s * (0.34 + j * 0.67);
          block(ruins, n.travertineDark, x, 0.18 + row * 0.45, 4.74, 0.65, 0.44, 0.49).rotation.z = 0.035 * s;
          oval(ruins, n.concreteCore, x, 0.28 + row * 0.45, 4.9, 0.39, 0.27, 0.19);
        }
      }
      for (let j = 1; j <= 4; j++) block(ruins, frame, s * j * 0.99, 0.32, 5.5, 0.044, 0.94, 0.044);
      for (let j = 0; j < 3; j++) {
        const x = s * (2.08 + j * 0.98);
        block(anc, a.gold, x, 1.13, 4, 0.28, 0.31, 0.62);
        block(anc, a.gold, x, 1.03, 4.27, 0.37, 0.105, 0.5);
      }
      const flank = place(anc, new THREE.Group(), 0, 0, 0, s * quarterTurn);
      stairs(flank, a.travertine, 2.14, 2.2, 4.7, 2.42, 9, -s * 2.37);
    }
    for (const y of [0.34, 0.77]) block(ruins, r.modernShelter, 0, y, 5.5, 7.96, 0.04, 0.04);
    block(ruins, r.modernShelter, 0, 2.87, 4.68, 4.16, 0.12, 0.12);
    block(ruins, r.modernShelter, 0, 3.24, 4.68, 0.1, 0.75, 0.1);
    block(ruins, n.travertine, -2.4, 1.55, 3.83, 1.01, 0.63, 0.08);
    // Half of a shallow polygonal cone. The open gable faces the Forum.
    const canopy = new THREE.CylinderGeometry(0, 2.22, 0.79, 8, 1, true, quarterTurn, halfTurn);
    // Give the visible underside its own inward-facing surface.
    const underside = canopy.clone();
    const indices = underside.index.array;
    for (let i = 0; i < indices.length; i += 3) [indices[i], indices[i + 1]] = [indices[i + 1], indices[i]];
    underside.computeVertexNormals();
    place(ruins, new THREE.Mesh(underside, r.modernShelter), 0, 3.29, 4.74);
    place(ruins, new THREE.Mesh(canopy, r.modernShelter), 0, 3.29, 4.74);
    for (let k = 0; k <= 8; k++) {
      const rib = place(ruins, new THREE.Group(), 0, 0, 4.74, quarterTurn + (k * halfTurn) / 8);
      block(rib, r.modernShelter, 0, 3.29, 1.11, 0.067, 0.087, 2.36).rotation.x = 0.347;
    }
    for (let i = 0; i < 6; i++) place(anc, makeColumn(5.8, 0.28, a.marble), (i - 2.5) * 1.44, 2.2, 1.55);
    block(anc, a.marble, 0, 5.1, -1.77, 7.84, 5.8, 4.68);
    portal(anc, a.travertine, a.frescoRed, 0, 2.2, 0.57, 2.34, 4.46);
    beam(anc, a.marble, 0, 8, 1.55, 8.26, 1.08);
    block(anc, a.marble, 0, 8.62, -1.65, 8.26, 1.24, 5.32);
    templeRoof(anc, 8.99, 2.17, 9.24, 2.39, -4.54);
    for (let i = 0; i < 4; i++) {
      block(anc, a.gold, 0, 10.04, 2.433, 0.117, 1.13, 0.095).rotation.z = (i * Math.PI) / 4;
    }
    registerLandmark(g, 10);
  }

  // 11 · Castor and Pollux. Three columns of the eastern order survive.
  {
    const g = foundation(site.castor);
    const ruins = addRuinOnly(g);
    const anc = addAncient(g);
    block(g, n.concreteCore, 0, 0.71, 0, 10.3, 2.18, 15.14);
    block(g, n.concreteCore, 0, 2.39, 0, 8.98, 1.22, 13.95);
    for (const s of sides) {
      remnant(
        ruins,
        n.travertineDark,
        s * 4.59,
        1.8,
        0,
        14.91,
        0.88,
        [0.29, 0.76, 0.48, 0.99, 1.21, 1.2, 1.16, 0.49, 0.84, 0.25],
        quarterTurn
      );
      remnant(
        ruins,
        n.concreteCore,
        s * 2.84,
        3,
        0.4,
        9,
        1.25,
        [0.35, 0.62, 0.45, 1.18, 0.77, 0.28],
        quarterTurn
      );
      for (let i = 0; i < 9; i++) {
        const z = (i - 4) * 1.3;
        const x = s * 4.2;
        const standing = s > 0 && [2, 4, 6].includes(i);
        place(
          standing ? g : anc,
          makeColumn(8.4, standing ? 0.42 : 0.38, standing ? n.marble : a.marble),
          x,
          3,
          z
        );
        if (standing) {
          block(g, n.travertine, x, 2.86, z, 1.39, 0.28, 1.29);
          // Closely fitted drums with thin weathered joint lines.
          for (const y of [5.28, 7.92, 9.72]) {
            const radius = 0.435 - (y - 3.6) * 0.006;
            drum(ruins, n.travertineDark, x, y, z, radius, radius, 0.049, 24);
          }
          for (const sign of sides)
            block(ruins, n.travertineDark, x + sign * 0.48, 11.34, z, 0.41, 0.17, 1.34);
        } else if (i % 3 !== 1 && (s < 0 || Math.abs(i - 4) > 2)) {
          block(ruins, n.travertine, x, 3.065, z, 1.02, 0.13, 1.03);
          drum(ruins, n.marble, x, 3.23, z, 0.4, 0.48, 0.2);
        }
      }
      for (let i = 0; i < 8; i++) place(anc, makeColumn(8.4, 0.38, a.marble), (i - 3.5) * 1.2, 3, s * 6.5);
      beam(anc, a.marble, 0, 11.4, s * 6.5, 9.8, 1.32);
      beam(anc, a.marble, 4.2, 11.4, s * 3.93, 3.82, 1.32, quarterTurn);
    }
    beam(anc, a.marble, 4.2, 11.4, 0, 4.04, 1.32, quarterTurn);
    // Each successive course ends sooner. From the reverse the broken
    // entablature reads as steps, with a vertical joint near its centre.
    for (const [y, height, width, length, offset] of [
      [11.39, 0.33, 1.09, 5.48, 0],
      [11.72, 0.13, 1.22, 5.33, -0.04],
      [11.85, 0.39, 1.36, 4.65, 0.11],
      [12.24, 0.11, 1.55, 4.48, 0.1],
      [12.35, 0.43, 1.41, 3.92, 0.19],
      [12.78, 0.12, 1.66, 3.78, 0.16],
      [12.9, 0.37, 1.88, 2.89, 0.03]
    ]) {
      for (const s of sides)
        block(
          ruins,
          n.marble,
          4.2,
          y + height / 2 + 0.005,
          offset + (s * length) / 4,
          width,
          height,
          length / 2 - 0.028
        );
    }
    for (let i = -6; i <= 6; i++) block(ruins, n.travertine, 4.89, 12.73, i * 0.273, 0.33, 0.16, 0.13);
    for (const s of sides) {
      for (let i = 0; i < 11; i++) {
        const z = (i - 5) * 1.31;
        const h = 0.75 + 0.53 * Math.cos(i * 1.9 + s);
        oval(ruins, n.concreteCore, s * 5.06, 0.7, z, 0.53, 1 + h, 0.87);
        if (i % 3 === 0)
          block(ruins, n.travertineDark, s * 5.34, 0.24, z, 0.91, 0.65, 1.32).rotation.y = 0.28 * s;
      }
    }
    for (const s of sides) {
      block(anc, a.marble, 4.2, 12.54, s * 2.02, 1.74, 0.2, 0.42);
      block(anc, a.marble, 4.2, 11.68, s * 2.02, 1.43, 0.075, 0.11);
    }
    beam(anc, a.marble, -4.2, 11.4, 0, 11.68, 1.32, quarterTurn);
    for (const s of sides) {
      block(anc, a.travertine, s * 4.85, 2.38, 0, 0.72, 1.24, 15.24);
      block(anc, a.travertine, 0, 2.38, s * 7.3, 8.98, 1.24, 0.65);
      remnant(
        ruins,
        n.travertineDark,
        0,
        1.8,
        s * 7.24,
        8.26,
        0.56,
        [0.98, 0.82, 0.33, 0.17, 0.29, 0.56, 0.87, 0.93]
      );
      const fragment = drum(ruins, n.marble, s * 1.64, 3.41, s * 3.13, 0.39, 0.42, 1.71);
      fragment.rotation.set(quarterTurn, 0, s * 0.46);
    }
    block(anc, a.marble, 0, 7.2, 0.54, 6.52, 8.4, 9.91);
    const entrance = place(anc, new THREE.Group(), 0, 0, 0, halfTurn);
    stairs(entrance, a.travertine, 8.77, 3, 7.62, 3.27, 12);
    portal(entrance, a.travertine, a.frescoRed, 0, 3, 4.416, 2.75, 6.08);
    block(anc, a.marble, 0, 12.015, 0, 7.08, 1.23, 11.63);
    templeRoof(anc, 10.56, 2.8, 12.64, 7.52, -7.52);
    registerLandmark(g, 11);
  }

  // The two basilicas share an open perimeter arcade and a raised nave.
  function basilica(g, width, depth, count, floor, julia) {
    const ruins = addRuinOnly(g);
    const hall = addAncient(g);
    const span = width / count;
    const height = julia ? 4.95 : 4.45;
    const ledge = floor + height;
    const upper = ledge + 2.83;
    const stoneMat = julia ? n.marble : n.travertine;
    stairs(
      place(g, new THREE.Group(), 0, 0, 0, julia ? halfTurn : 0),
      stoneMat,
      width + 0.6,
      floor,
      depth / 2 + 0.44,
      1.56,
      4
    );
    block(g, stoneMat, 0, floor / 2 - 0.27, 0, width + 1.09, floor + 0.54, depth + 0.88);
    for (let i = 0; i <= count; i++) {
      const x = i * span - width / 2;
      for (const s of sides) {
        const z = (s * depth) / 2;
        const h = 0.43 + ((i * 11 + s * 7 + 19) % 9) * 0.21;
        block(ruins, n.travertineDark, x, floor + 0.135, z, 1.06, 0.27, 1.03);
        if (julia) {
          // Square brick cores carry much paler, often displaced pier fragments.
          const base = 0.29 + h * 0.31;
          block(ruins, n.brick, x, floor + 0.27 + base / 2, z, 0.93, base, 0.93);
          if ((i + s) % 4 !== 0) {
            remnant(ruins, n.travertine, x + 0.07 * s, floor + 0.27 + base, z, 0.72, 0.74, [
              0.19 + h * 0.23,
              0.27 + h * 0.32,
              0.24
            ]);
            block(ruins, n.marble, x, floor + 0.3 + base, z, 0.86, 0.11, 0.84);
          }
        } else {
          remnant(ruins, n.brick, x, floor + 0.27, z, 0.86, 0.83, [h * 0.72, h, h * 0.89]);
        }
        block(ruins, n.travertine, x, floor + 0.12, z * 0.54, 0.89, 0.24, 0.9);
        if (i % 2 === 0)
          drum(ruins, julia ? n.marble : n.granitePink, x, floor + 0.44, z * 0.54, 0.31, 0.36, 0.4);
        block(hall, a.travertine, x, floor + height * 0.275, z, 0.76, height * 0.55, 0.94);
        block(hall, a.marble, x, floor + height * 0.55, z, 0.97, 0.19, 1.11);
      }
    }
    for (const s of sides) {
      place(hall, arcade(width, height, 0.72, count, a.marble, 0.77, 0.54), 0, floor, (s * depth) / 2);
      place(
        hall,
        arcade(depth, height, 0.68, 3, a.marble, 0.76, 0.54),
        (s * width) / 2,
        floor,
        0,
        quarterTurn
      );
      place(
        hall,
        arcade(width - 1.2, 2.58, 0.38, count + 2, a.travertine, 0.63, 0.49),
        0,
        ledge + 0.2,
        s * depth * 0.3
      );
      block(hall, a.roof, 0, ledge + 0.46, s * depth * 0.421, width + 1.36, 0.23, depth * 0.266).rotation.x =
        s * 0.23;
      block(hall, a.marble, s * (width / 2 - 0.69), ledge + 1.49, 0, 0.29, 2.58, depth * 0.59);
      place(
        hall,
        makePediment(depth * 0.62, 1.49, 0.37, a.marble),
        s * (width / 2 - 0.69),
        upper,
        0,
        quarterTurn
      );
    }
    block(hall, a.travertine, 0, ledge + 0.1, 0, width + 1.2, 0.25, depth + 1.03);
    block(hall, a.marble, 0, upper - 0.06, 0, width - 0.64, 0.23, depth * 0.66);
    place(hall, makeGabledRoof(depth * 0.69, 1.73, width - 0.34, a.roof), 0, upper, 0, quarterTurn);
    if (julia) {
      // The west end still has a tall isolated pier with an engaged shaft.
      const pier = place(ruins, new THREE.Group(), -width / 2, floor + 0.95, -depth / 2);
      block(pier, n.travertine, 0, 1.67, 0, 0.86, 3.34, 0.8);
      drum(pier, n.marble, 0, 1.69, -0.39, 0.24, 0.29, 3.38);
      block(pier, n.marble, 0, 3.36, -0.12, 1.02, 0.19, 1.19);
      remnant(pier, n.travertine, 0.14, 3.45, 0, 1.17, 0.84, [0.38, 0.31, 0.12]);
      block(ruins, n.gardenHedge, 0, floor + 0.01, 0, width - 1.3, 0.04, 5.05);
      for (const side of sides) {
        for (let i = 0; i < count; i++) {
          const x = (i + 0.5) * span - width / 2;
          block(ruins, n.travertineDark, x, floor + 0.047, side * 4.49, span - 0.04, 0.1, 1.59);
          const fragment = block(
            ruins,
            i % 2 ? n.travertine : n.marble,
            x + 0.33 * side,
            floor + 0.19,
            side * (2.42 + 0.54 * (i % 3)),
            0.67 + 0.16 * (i % 4),
            0.31,
            0.49
          );
          fragment.rotation.y = Math.sin(i * 7 + side) * 0.8;
        }
      }
      for (const x of [-7, 0, 7]) block(hall, a.frescoRed, x, floor + 2.44, 0, 0.13, 4.88, 5.2);
      for (const x of [-8.6, -1.9, 5.2]) {
        const board = new THREE.Mesh(new THREE.RingGeometry(0.145, 0.16, 16), n.travertineDark);
        place(ruins, board, x, floor + 0.009, -depth / 2 - 0.63).rotation.x = -quarterTurn;
        for (let j = 0; j < 4; j++)
          block(ruins, n.travertineDark, x, floor + 0.007, -depth / 2 - 0.63, 0.3, 0.008, 0.013).rotation.y =
            (j * Math.PI) / 4;
      }
    } else {
      remnant(
        ruins,
        n.brickDark,
        0,
        floor,
        -depth / 2 + 0.68,
        width,
        0.44,
        [1.91, 0.48, 0.54, 1.06, 0.82, 1.68, 2.33]
      );
      for (let i = 0; i < count; i++) {
        const x = -width / 2 + (i + 0.5) * span;
        drum(ruins, n.granitePink, x, floor + 0.32, 1.23, 0.29, 0.35, 1.56).rotation.z = quarterTurn;
      }
    }
  }

  // 12 · Basilica Julia and Phocas
  {
    const g = new THREE.Group();
    const bas = foundation(site.julia);
    basilica(bas, 28, 11.4, 8, 1, true);
    const ph = foundation(site.phocas);
    for (let i = 0; i < 5; i++) {
      const w = 4.22 - i * 0.38;
      block(ph, i % 2 ? n.travertineDark : n.travertine, 0, i * 0.21 + 0.015, 0, w, 0.25, w);
    }
    block(ph, n.brickDark, 0, 1.15, 0, 2.32, 0.36, 2.32);
    block(ph, n.brick, 0, 1.51, 0, 1.82, 0.38, 1.82);
    block(ph, n.travertine, 0, 1.72, 0, 1.7, 0.14, 1.7);
    block(ph, n.marble, 0, 2.45, 0, 1.49, 1.42, 1.49);
    inscription(ph, ['D · N · FOCAE', 'PERPETVO · AVG'], 1.31, 0.52, 2.47, 0.754);
    block(ph, n.marble, 0, 3.26, 0, 1.73, 0.21, 1.73);
    place(ph, makeColumn(7.4, 0.42, n.marble), 0, 3.36, 0);
    const weathering = addRuinOnly(ph);
    for (const side of sides) {
      remnant(
        weathering,
        n.brick,
        side * 1.07,
        0.84,
        -0.19,
        2.37,
        0.41,
        [0.18, 0.33, 0.49, 0.43, 0.19],
        quarterTurn
      );
      block(weathering, n.travertineDark, side * 0.75, 2.61, 0, 0.09, 0.055, 1.49);
    }
    for (let i = 1; i <= 6; i++) {
      const radius = 0.432 - 0.006 * i;
      drum(weathering, n.travertineDark, 0, 3.94 + i * 0.86, 0, radius, radius, 0.031, 24);
    }
    remnant(weathering, n.travertineDark, 0, 10.76, 0, 0.87, 0.8, [0.11, 0.18, 0.08]);
    figure(addAncient(ph), a.gold, 0, 10.76, 0, 1.06);
    g.add(bas, ph);
    registerLandmark(g, 12);
  }

  // Basilica Aemilia
  {
    const g = foundation(site.aemilia);
    basilica(g, 23, 10.2, 6, 0.8, false);
    registerLandmark(g, null);
  }

  // 13 · Curia Julia
  {
    const g = foundation(site.curia);
    const anc = addAncient(g);
    const ruins = addRuinOnly(g);
    block(g, n.brick, 0, 5.08, 0, 9.6, 11.04, 13.5);
    place(g, makePediment(9.6, 1.71, 13.5, n.brick), 0, 10.6, 0);
    place(g, makeGabledRoof(10.12, 1.8, 14.24, n.brickDark), 0, 10.76, 0);
    block(g, n.brickDark, 0, 10.53, 0, 10.06, 0.27, 14.03);
    for (let i = -17; i <= 17; i++) {
      const x = i * 0.285;
      block(g, n.travertineDark, x, 10.34, 6.91, 0.13, 0.18, 0.35);
      block(g, n.travertineDark, x, 12.22 - Math.abs(x) * 0.356, 6.96, 0.14, 0.23, 0.37).rotation.z =
        -Math.sign(x) * 0.342;
    }
    block(g, n.travertine, 0, 0.17, 0, 9.98, 0.68, 13.95);
    stairs(g, n.travertine, 5.6, 0.51, 6.94, 1.76, 3);
    portal(g, n.travertine, n.bronze, 0, 0.51, 6.75, 2.43, 4.03);
    for (const s of sides) {
      for (const y of [1.78, 3.14]) {
        drum(g, n.travertineDark, s * 0.24, y, 6.96, 0.073, 0.073, 0.09, 8).rotation.x = quarterTurn;
      }
      for (let i = -2; i <= 2; i++) {
        block(g, n.brickDark, s * 4.78, 5.43, i * 2.98, 0.27, 9.86, 0.47);
        block(g, n.bronze, s * 4.81, 8.01, i * 2.49 + 0.78, 0.05, 1.84, 0.78);
      }
      block(anc, a.marble, s * 4.85, 2.82, 0, 0.24, 4.63, 13.62);
      block(anc, a.marble, s * 3.16, 2.82, 6.81, 3.41, 4.63, 0.15);
    }
    // Four groups of paired putlog rows break up the bare brick above the door.
    for (const side of sides) {
      for (const x of [1.27, 3.52]) {
        for (let i = 0; i < 4; i++) {
          for (const y of [5.08, 5.65]) {
            block(ruins, n.basaltRoad, side * (x + i * 0.32), y, 6.766, 0.15, 0.17, 0.05);
          }
        }
      }
      for (const x of [2.07, 3.28]) {
        block(ruins, n.brickDark, side * x, 2.58, 6.761, 0.96, 0.44, 0.04);
        block(ruins, n.travertineDark, side * x, 2.43, 6.79, 0.82, 0.15, 0.055);
      }
      for (let i = 0; i < 5; i++) {
        block(ruins, n.travertine, side * (1.88 + i * 0.58), 0.68, 6.82, 0.55, 0.3 + 0.16 * (i % 3), 0.18);
      }
    }
    for (const x of [-2.21, 0, 2.21]) {
      const grille = place(g, new THREE.Group(), x, 5.81, 6.765);
      const width = x === 0 ? 1.56 : 1.36;
      block(grille, n.basaltRoad, 0, 0.98, 0, width, 1.96, 0.065);
      // Short segmental heads and diagonal ironwork across each pane.
      for (let i = -4; i <= 4; i++) {
        const y = 1.99 - 0.006 * i * i;
        block(grille, n.brickDark, (i * width) / 9, y, 0.056, width / 9, 0.13, 0.13).rotation.z = -i * 0.07;
      }
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 5; j++) {
          for (const side of sides) {
            block(
              grille,
              n.graniteGrey,
              ((i - 1.5) * width) / 4,
              0.19 + j * 0.38,
              0.057,
              0.035,
              Math.hypot(width / 4, 0.38),
              0.034
            ).rotation.z = side * Math.atan2(width / 4, 0.38);
          }
        }
      }
    }
    block(anc, a.travertine, 0, 0.105, 8.38, 10.07, 0.84, 2.81);
    stairs(anc, a.marble, 9.87, 0.525, 9.785, 0.95, 3);
    for (const x of [-4, -1.4, 1.4, 4]) place(anc, makeColumn(4.73, 0.26, a.marble), x, 0.51, 9.18);
    block(anc, a.marble, 0, 5.39, 9.18, 9.66, 0.3, 0.95);
    block(anc, a.roof, 0, 5.81, 8.32, 10.12, 0.29, 3.23).rotation.x = 0.18;
    registerLandmark(g, 13);
  }

  // 14 · Septimius Severus and the Rostra
  {
    const g = new THREE.Group();
    const arch = foundation(site.severus);
    const exposed = addRuinOnly(arch);
    place(
      arch,
      makeTriumphalArch({
        width: 11.2,
        height: 10.6,
        depth: 3.4,
        triple: true,
        mat: n.marble,
        atticMat: n.travertine
      }),
      0,
      0,
      0
    );
    for (const s of sides) {
      inscription(
        arch,
        [
          'IMP · CAES · LVCIO · SEPTIMIO · SEVERO · PIO · PERTINACI · AVG',
          'ET · IMP · CAES · M · AVRELIO · ANTONINO · AVG · PIO · FELICI',
          'OB · REM · PVBLICAM · RESTITVTAM · IMPERIVMQVE · POPVLI · ROMANI',
          'PROPAGATVM · INSIGNIBVS · VIRTVTIBVS · EORVM · DOMI · FORISQVE · S · P · Q · R'
        ],
        9.76,
        1.63,
        9.3,
        s * 1.73
      );
      for (const x of [-4.68, -1.96, 1.96, 4.68])
        place(arch, makeColumn(6.08, 0.33, n.marble), x, 1.42, s * 2.02);
      for (const sign of sides) {
        // Projecting corners frame the recessed inscription on both faces.
        const face = place(exposed, new THREE.Group(), 0, 0, s * 1.7, s < 0 ? halfTurn : 0);
        block(face, n.marble, sign * 5.28, 9.33, 0.18, 0.56, 2.47, 0.48);
        block(face, n.travertine, sign * 5.28, 10.65, 0.22, 0.78, 0.29, 0.64);
        for (const x of [sign * 4.68, sign * 1.96]) {
          block(face, n.travertine, x, 7.53, 0.39, 1.02, 0.16, 0.91);
          block(face, n.marble, x, 8.24, 0.43, 1.22, 0.11, 1.03);
          block(face, n.travertineDark, x, 0.81, 0.69, 0.79, 0.93, 0.07);
          for (const dx of [-0.21, 0, 0.21]) {
            const captive = figure(face, n.travertine, x + dx, 0.39, 0.73, dx ? 0.44 : 0.51);
            captive.scale.z = 0.26;
            captive.rotation.z = dx * 0.65;
          }
        }
        stairs(face, n.travertineDark, 1.77, 0.53, 0, 0.87, 4, sign * 3.47);
        block(face, n.marble, sign * 3.47, 5.03, 0.13, 1.96, 0.095, 0.31);
        // Narrow frieze between the side archivolt and the larger relief.
        for (let j = -3; j <= 3; j++) {
          const x = sign * 3.47 + j * 0.217;
          oval(arch, n.travertine, x, 4.78, s * 1.735, 0.091, 0.19, 0.073);
          oval(arch, n.marble, x, 4.99, s * 1.735, 0.075, 0.082, 0.082);
        }
      }
    }
    place(addAncient(arch), makeQuadriga(a.gold), 0, 11.02, 0).scale.setScalar(1.25);

    const rostra = foundation(site.rostra);
    const anc = addAncient(rostra);
    const ruins = addRuinOnly(rostra);
    block(rostra, n.brick, 0, 0.77, 0, 3.4, 2.13, 9.6);
    // Long, nearly level coping. The end closest to the arch is patched in brick.
    const tuff = n.concreteCore.clone();
    tuff.color.setHex(0xb88c72);
    const front = place(ruins, new THREE.Group(), 1.7, 0, 0, quarterTurn);
    for (let i = 0; i < 10; i++) {
      const x = i * 0.96 - 4.32;
      if (i < 8) {
        block(front, tuff, x, 0.32, 0.047, 0.947, 0.79, 0.18);
        block(front, tuff, x, 1.02, 0.055, 0.947, 0.58, 0.19);
        block(front, tuff, x, 1.571, 0.044, 0.947, 0.49, 0.17);
        block(front, n.brickDark, x - 0.25, 0.92, 0.154, 0.094, 0.82, 0.028);
        for (const y of [0.44, 1.42])
          drum(front, n.basaltRoad, x + 0.19, y, 0.16, 0.056, 0.056, 0.03, 7).rotation.x = quarterTurn;
      }
      const cap = block(front, i % 3 ? n.travertineDark : n.marble, x, 1.91, 0, 0.93, 0.18, 0.55);
      if (i === 8) cap.rotation.z = -0.14;
    }
    remnant(front, n.concreteCore, 3.34, 0, 0.04, 0.63, 0.14, [1.73, 1.44, 0.87, 0.62]);
    remnant(
      ruins,
      n.concreteCore,
      -0.94,
      1.835,
      0,
      9.4,
      0.79,
      [0.12, 0.32, 0.16, 0.36, 0.19, 0.12, 0.28, 0.14],
      quarterTurn
    );
    block(anc, a.marble, 0, 1.02, 0, 3.57, 2.36, 9.88);
    block(anc, a.travertine, 0, 2.32, 0, 3.91, 0.24, 10.12);
    stairs(place(anc, new THREE.Group(), 0, 0, 0, -quarterTurn), a.marble, 5.9, 2.44, 1.78, 2.65, 9);
    for (let i = -3; i <= 3; i++) {
      const z = i * 1.36;
      block(anc, a.gold, 2.14, 1.23, z, 0.89, 0.33, 0.36);
      for (const dy of [-0.18, 0, 0.18]) block(anc, a.gold, 2.46, 1.23 + dy, z, 0.71, 0.087, 0.51);
    }
    for (const z of [-3.68, 0, 3.68]) {
      place(anc, makeColumn(3.61, 0.227, a.marble), -1.05, 2.44, z);
      figure(anc, a.gold, -1.05, 6.05, z, 0.89, quarterTurn);
    }
    g.add(arch, rostra);
    registerLandmark(g, 14);
  }

  // 15 · Saturn. The return beams leave sky visible behind the inscription.
  {
    const g = new THREE.Group();
    const saturn = foundation(site.saturn);
    const ruins = addRuinOnly(saturn);
    const anc = addAncient(saturn);
    block(saturn, n.travertineDark, 0, 1.05, -1, 10.2, 3.04, 13.5);
    block(saturn, n.travertine, 0, 2.91, -1, 9.87, 0.68, 13.44);
    block(saturn, n.marble, 0, 3.325, -1, 10.13, 0.15, 13.61);
    // Smooth granite shafts meet pale Ionic capitals with paired scrolls.
    function ionic(x, z, shaft, bands) {
      const column = place(saturn, new THREE.Group(), x, 3.4, z);
      block(column, n.travertine, 0, 0.12, 0, 1.16, 0.24, 1.16);
      drum(column, n.marble, 0, 0.29, 0, 0.49, 0.57, 0.13, 16);
      drum(column, n.travertine, 0, 0.41, 0, 0.46, 0.51, 0.13, 16);
      drum(column, shaft, 0, 3.77, 0, 0.37, 0.434, 6.62, 20);
      drum(column, n.marble, 0, 7.15, 0, 0.51, 0.391, 0.19, 16);
      block(column, n.marble, 0, 7.36, 0, 0.96, 0.25, 0.88);
      block(column, n.travertine, 0, 7.54, 0, 1.14, 0.12, 1.07);
      for (const side of sides) {
        drum(column, n.travertine, side * 0.39, 7.31, 0, 0.18, 0.18, 0.94, 12).rotation.x = quarterTurn;
        for (const end of sides)
          drum(column, n.travertineDark, side * 0.39, 7.31, end * 0.48, 0.083, 0.083, 0.035, 9).rotation.x =
            quarterTurn;
      }
      for (const y of bands) {
        const radius = 0.45 - y * 0.0097;
        drum(ruins, n.basaltRoad, x, 3.4 + y, z, radius, radius, 0.065, 20);
      }
    }
    const repairs = [[], [3.32, 3.56, 4.21], [], [3.71, 4.68], [], [5.66]];
    for (let i = 0; i < 6; i++) ionic((i - 2.5) * 1.68, 4.8, n.graniteGrey, repairs[i]);
    remnant(
      ruins,
      n.brickDark,
      -0.27,
      12.24,
      4.78,
      5.47,
      1.22,
      [0.14, 0.33, 0.39, 0.96, 1.03, 1.14, 0.97, 0.32, 0.16]
    );
    block(ruins, n.travertineDark, 0, 13.37, 4.78, 0.94, 0.23, 1.26);
    block(ruins, n.basaltRoad, 0, 12.72, 4.15, 0.46, 0.89, 0.06);
    for (let row = 0; row < 5; row++) {
      const count = row % 2 ? 8 : 7;
      for (let i = 0; i < count; i++) {
        const x = ((i + 0.5 - count / 2) * 9.86) / count;
        block(
          ruins,
          (row + i) % 4 ? n.travertineDark : n.concreteCore,
          x,
          0.35 + row * 0.65,
          5.81,
          9.86 / count - 0.027,
          0.628,
          0.26 + 0.043 * (i % 3)
        );
      }
    }
    beam(saturn, n.marble, 0, 11, 4.8, 10.04, 1.51);
    inscription(
      saturn,
      ['SENATVS · POPVLVSQVE · ROMANVS', 'INCENDIO · CONSVMPTVM · RESTITVIT'],
      9.75,
      0.805,
      11.55,
      5.618
    );
    for (const s of sides) {
      ionic(s * 4.2, 2.6, n.granitePink, []);
      beam(saturn, n.marble, s * 4.2, 11, 3, 2.09, 1.39, quarterTurn);
      remnant(
        ruins,
        n.travertineDark,
        s * 3.91,
        3.4,
        -2.61,
        7.91,
        1.47,
        [0.28, 0.67, 1.28, 0.74, 0.32, 0.96],
        quarterTurn
      );
      remnant(ruins, n.travertine, s * 4.27, -0.29, 6.88, 2.27, 1.18, [3.53, 3.31, 2.34, 1.67], -quarterTurn);
      block(anc, a.travertine, s * 4.33, 1.61, 7.25, 1.09, 3.59, 3.06);
    }
    for (let i = -2; i <= 2; i++) {
      const h = [0.63, 1.48, 0.82, 0.53, 1.09][i + 2];
      block(ruins, n.travertine, i * 1.39, 3.4 + h / 2, -5.63, 1.32, h, 1.39);
    }
    stairs(anc, a.marble, 7.58, 3.4, 5.75, 3.91, 13);
    block(anc, a.marble, 0, 7.2, -3.06, 9.28, 7.6, 9.07);
    portal(anc, a.travertine, a.frescoRed, 0, 3.4, 1.475, 2.96, 5.92);
    block(anc, a.marble, 0, 11.62, -2.85, 9.79, 1.24, 9.61);
    block(anc, a.marble, 0, 12.12, 2.99, 7.01, 0.24, 2.09);
    templeRoof(anc, 10.84, 2.67, 12.24, 5.95, -7.96);

    const tab = foundation(site.tabularium, -1.5);
    const palace = addRuinOnly(tab);
    const gallery = addAncient(tab);
    block(tab, n.travertineDark, 0, -0.75, 0, 32, 16.5, 8);
    block(tab, n.travertine, 0, 7.33, 0, 32.4, 0.39, 8.49);
    for (let i = -3; i <= 3; i++) {
      const x = i * 4.28;
      block(tab, n.bronze, x, 4.32, 4.01, 0.61, 1.45, 0.09);
      block(tab, n.travertine, x, 5.18, 4.08, 1.14, 0.24, 0.31);
      block(tab, n.travertine, x, 3.55, 4.07, 0.86, 0.16, 0.22);
    }
    block(tab, n.brickDark, 0, 10.54, -2.18, 30.1, 6.06, 3.49);
    place(tab, arcade(30, 6.01, 2.87, 7, n.travertine, 0.72, 0.54), 0, 7.5, 2.41);
    for (let i = 0; i <= 7; i++) {
      const x = (i / 7 - 0.5) * 30;
      block(tab, n.travertineDark, x, 10.31, 3.87, 0.71, 5.61, 0.54);
      block(tab, n.travertine, x, 13.11, 3.87, 0.99, 0.38, 0.72);
      block(tab, n.travertine, x, 10.72, 3.87, 1.15, 0.2, 0.66);
    }
    block(tab, n.marble, 0, 13.53, 0, 31.65, 0.44, 8.54);
    place(gallery, arcade(29.5, 4.57, 6.59, 9, a.marble, 0.75, 0.52), 0, 13.75, 0);
    place(gallery, makeGabledRoof(7.97, 1.84, 30.75, a.roof), 0, 18.32, 0, quarterTurn);
    // Seen from the Forum, the senator's palace has three ranks of plain
    // windows and a displaced, two-tier belfry. The clock faces the piazza.
    const plaster = n.marble.clone();
    plaster.color.setHex(0xd4ad8a);
    const wall = n.marble.clone();
    wall.color.setHex(0x947d6a);
    for (const i of [-3, -1, 1, 3]) {
      block(palace, wall, 4.28 * i, 10.44, 3.79, 3.87, 5.93, 0.38);
      if (i % 3 === 0) block(palace, n.bronze, i * 4.28, 9.8, 4.02, 0.54, 1.12, 0.18);
    }
    for (const i of [-2, 0, 2]) {
      const window = arcade(3.24, 5.88, 0.58, 1, wall, 0.63, 0.58);
      place(palace, window, i * 4.28, 7.49, 3.73);
    }
    block(palace, plaster, -0.3, 17.23, -0.08, 29.74, 7.19, 7.86);
    const tiles = a.roof.clone();
    tiles.opacity = 1;
    tiles.transparent = false;
    place(palace, makeGabledRoof(8.55, 0.93, 30.52, tiles), -0.34, 20.82, -0.1, quarterTurn);
    const glazing = new THREE.MeshLambertMaterial({ color: 0x3d3836 });
    for (let row = 0; row < 3; row++) {
      for (const x of [-13.73, -12.2, -10.43, -8.06, -5.49, -3, -0.29, 2.38, 4.09, 6.13, 8.41, 10.24]) {
        if (x === -13.73 && row !== 2) continue;
        const y = 15.65 + row * 1.98;
        block(palace, n.marble, x, y, 3.89, 0.94, 1.4, 0.095);
        block(palace, glazing, x, y, 3.956, 0.71, 1.15, 0.062);
        block(palace, wall, x, y, 3.99, 0.044, 1.16, 0.035);
      }
    }
    block(palace, wall, 13.83, 14.85, 2.52, 3.68, 14.86, 3.78);
    for (let i = 0; i < 5; i++) block(palace, wall, 12.3 + i * 0.76, 22.52, 4.16, 0.52, 0.61, 0.51);
    for (const h of [16.55, 19.16]) block(palace, glazing, 13.82, h, 4.43, 0.57, 1.04, 0.11);
    const belfry = place(palace, new THREE.Group(), 2.41, 20.31, -1.8);
    block(belfry, wall, 0, 0.98, 0, 3.02, 1.96, 3.02);
    for (const h of [1.92, 5.12]) {
      block(belfry, n.marble, 0, h, 0, 3.41, 0.17, 3.41);
      for (const s of sides) {
        place(belfry, arcade(3, 3.16, 0.46, 1, wall, 0.355, 0.62), 0, h + 0.08, s * 1.27);
        place(belfry, arcade(2.16, 3.16, 0.46, 1, wall, 0.49, 0.62), s * 1.27, h + 0.08, 0, quarterTurn);
        block(belfry, n.travertine, s * 1.17, h + 1.56, 1.52, 0.22, 3.15, 0.16);
        block(belfry, n.marble, 0, h + 0.47, s * 1.48, 1.17, 0.11, 0.16);
      }
      drum(belfry, n.bronze, 0, h + 1.68, 0, 0.22, 0.44, 0.66);
    }
    block(belfry, n.marble, 0, 8.4, 0, 3.49, 0.33, 3.49);
    block(belfry, wall, 0, 8.83, 0, 2.9, 0.63, 2.9);
    drum(belfry, n.travertine, 0, 9.54, 0, 0.22, 0.77, 0.96);
    drum(belfry, n.bronze, 0, 10.63, 0, 0.04, 0.07, 1.63);
    g.add(saturn, tab);
    registerLandmark(g, 15);
  }
}
