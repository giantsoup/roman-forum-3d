import { site } from '../data/site.js';
import { buildForum } from './forumMonuments.js';
import { buildPalatine } from './palatineMonuments.js';
import { inscription, decorateArch, arcade, amphitheatre, basilicaVaults, block } from './architecture.js';
import * as THREE from 'three';
import { getTerrainHeight } from './terrain.js';

import { makeColumn, makePediment, makeGabledRoof, makeQuadriga } from './orders.js';

/**
 * Triumphal arch with 1 or 3 vaulted openings (oriented so traffic passes through Z axis by default)
 */
function makeTriumphalArch({ width = 10, height = 9.5, depth = 3.2, triple = false, mat, atticMat }) {
  const shape = new THREE.Shape();
  const hw = width / 2;
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, height);
  shape.lineTo(-hw, height);
  shape.closePath();

  const addOpening = (cx, openW, springY) => {
    const r = openW / 2;
    const hole = new THREE.Path();
    hole.moveTo(cx - r, 0);
    hole.lineTo(cx - r, springY);
    hole.absarc(cx, springY, r, Math.PI, 0, true);
    hole.lineTo(cx + r, 0);
    hole.closePath();
    shape.holes.push(hole);
  };

  if (triple) {
    addOpening(0, width * 0.28, height * 0.42);
    addOpening(-width * 0.31, width * 0.16, height * 0.32);
    addOpening(width * 0.31, width * 0.16, height * 0.32);
  } else {
    addOpening(0, width * 0.42, height * 0.45);
  }

  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 12 });
  geo.translate(0, 0, -depth / 2);
  const g = new THREE.Group();
  const body = new THREE.Mesh(geo, mat);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Cornice & Attic
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(width + 0.7, 0.55, depth + 0.7), atticMat || mat);
  cornice.position.y = height * 0.74;
  g.add(cornice);

  const topCornice = new THREE.Mesh(new THREE.BoxGeometry(width + 0.6, 0.45, depth + 0.6), atticMat || mat);
  topCornice.position.y = height + 0.2;
  g.add(topCornice);
  if (atticMat) decorateArch(g, width, height, depth, triple, mat, atticMat);

  return g;
}

function tagStop(group, stopId) {
  if (!stopId) return;
  group.traverse((obj) => {
    if (obj.isMesh) {
      obj.userData.stopId = stopId;
    }
  });
}

export function createLandmarks(mats) {
  const root = new THREE.Group();
  root.name = 'Landmarks';

  const ancientGroups = [];
  const ruinOnlyGroups = [];

  function registerLandmark(group, stopId) {
    tagStop(group, stopId);
    root.add(group);
  }

  function addAncient(parent) {
    const g = new THREE.Group();
    g.visible = false;
    parent.add(g);
    ancientGroups.push(g);
    return g;
  }

  function addRuinOnly(parent) {
    const g = new THREE.Group();
    parent.add(g);
    ruinOnlyGroups.push(g);
    return g;
  }

  // =========================================================================
  // ORIENTATION LANDMARK: THE COLOSSEUM
  // =========================================================================
  {
    const g = new THREE.Group();
    const [cx, cz, yaw] = site.colosseum;
    g.rotation.y = yaw;
    g.scale.set(1.16, 1, 1.16);
    const cy = getTerrainHeight(cx, cz);
    g.position.set(cx, cy - 0.4, cz);

    amphitheatre(g, addAncient(g), mats);

    registerLandmark(g, null);
  }

  // =========================================================================
  // STOP 1: VIA DI SAN GREGORIO GATE & ARCH OF CONSTANTINE
  // =========================================================================
  {
    const g = new THREE.Group();
    const [ax, az, archYaw] = site.constantine;
    const ay = getTerrainHeight(ax, az);
    const archGroup = new THREE.Group();
    archGroup.position.set(ax, ay - 0.2, az);
    archGroup.rotation.y = archYaw;

    const arch = makeTriumphalArch({
      width: 11.5,
      height: 10.2,
      depth: 3.4,
      triple: true,
      mat: mats.now.marble,
      atticMat: mats.now.travertine
    });
    archGroup.add(arch);
    for (const sign of [-1, 1])
      inscription(
        archGroup,
        ['IMP · CAES · FL · CONSTANTINO · MAXIMO', 'P · F · AVGVSTO · S · P · Q · R'],
        6.1,
        1.46,
        8.92,
        sign * 1.72
      );

    // 4 detached Corinthian columns on front & back
    [-4.81, -2.01, 2.01, 4.81].forEach((cx) => {
      [-2.0, 2.0].forEach((cz) => {
        const col = makeColumn(6.2, 0.34, mats.now.travertine);
        col.position.set(cx, 1.2, cz);
        archGroup.add(col);
      });
    });

    const ancArch = addAncient(archGroup);
    const quad = makeQuadriga(mats.ancient.gold);
    quad.position.set(0, 10.4, 0);
    quad.scale.setScalar(1.2);
    ancArch.add(quad);
    g.add(archGroup);

    // Via di San Gregorio: two-storey Farnese portal in the ochre wall
    const [gx, gz, gateYaw] = site.gate;
    const gy = getTerrainHeight(gx, gz);
    const gate = new THREE.Group();
    gate.position.set(gx, gy - 0.15, gz);
    gate.rotation.y = gateYaw;

    const stone = mats.now.travertine,
      trim = mats.now.travertineDark;
    gate.add(arcade(5.36, 3.53, 1.15, 1, stone, 0.305, 0.54));
    const upper = arcade(2.56, 2.21, 0.91, 1, stone, 0.46, 0.49);
    upper.position.y = 3.63;
    gate.add(upper);
    const ochre = new THREE.MeshStandardMaterial({ color: 0xb7633d, roughness: 0.98 });
    for (const side of [-1, 1]) {
      block(gate, ochre, side * 5.3, 1.41, 0, 5.25, 3.17, 0.54);
      block(gate, trim, side * 5.3, 3, 0, 5.3, 0.15, 0.78);
      block(gate, trim, side * 5.3, 0.3, 0, 5.3, 0.64, 0.78);
      for (const x of [1.14, 2.48]) {
        for (let j = 0; j < 11; j++)
          block(gate, j % 2 ? stone : trim, side * x, 0.19 + j * 0.274, 0.65, 0.54, 0.255, 0.33);
        block(gate, stone, side * x, 3.08, 0.66, 0.68, 0.15, 0.48);
      }
      block(gate, trim, side * 1.92, 1.38, 0.59, 0.71, 1.63, 0.05);
      block(gate, stone, side * 0.99, 4.92, 0.49, 0.31, 1.8, 0.21);
      block(gate, trim, side * 0.99, 5.75, 0.5, 0.47, 0.18, 0.3);
      for (let j = 0; j < 6; j++)
        block(gate, stone, side * (1.34 + j * 0.145), 3.82, 0.03, 0.18, 1.82 - j * 0.29, 0.7);
    }
    for (let i = 0; i < 15; i++) {
      const a = ((i + 0.5) * Math.PI) / 15;
      block(
        gate,
        i % 2 ? stone : trim,
        0.962 * Math.cos(a),
        1.9 + 0.962 * Math.sin(a),
        0.62,
        0.332,
        0.193,
        0.23
      ).rotation.z = a;
      const t = (i - 7) * 0.112;
      block(gate, stone, 1.83 * Math.sin(t), 4.73 + 1.83 * Math.cos(t), 0, 0.222, 0.28, 0.76).rotation.z = -t;
    }
    block(gate, stone, 0, 3.57, 0, 5.85, 0.22, 1.72);
    block(gate, trim, 0, 3.31, 0.58, 5.63, 0.13, 0.46);
    block(gate, stone, 0, 5.93, 0, 2.94, 0.19, 1.1);
    block(gate, trim, 0, 6.07, 0, 2.26, 0.34, 0.68);
    block(gate, stone, 0, 6.31, 0, 1.67, 0.22, 0.68);
    block(gate, trim, 0, 6.61, 0.4, 0.44, 0.52, 0.25);
    for (let i = -4; i <= 4; i++) block(gate, stone, i * 0.19, 3.83, 0.75, 0.09, 0.4, 0.12);
    block(gate, trim, 0, 4.06, 0.75, 2.64, 0.11, 0.17);
    // Low entrance canopy behind the portal. The middle bay is open.
    block(gate, trim, 0, 2.32, -4.4, 6.1, 0.17, 2.7);
    for (const side of [-1, 1]) {
      block(gate, stone, side * 2.45, 1, -4.4, 1.15, 2.5, 2.4);
      block(gate, mats.now.bronze, side * 2.45, 1.5, -3.18, 0.96, 0.68, 0.1);
      block(gate, mats.now.bronze, side * 1.4, 1, -3.32, 0.08, 2.5, 0.08);
    }
    addRuinOnly(g).add(gate);

    registerLandmark(g, 1);
  }

  // =========================================================================
  const api = {
    mats,
    registerLandmark,
    addAncient,
    addRuinOnly,
    makeColumn,
    makePediment,
    makeGabledRoof,
    makeTriumphalArch,
    makeQuadriga
  };
  buildPalatine(api);

  // STOP 6: ARCH OF TITUS (Summit of Via Sacra)
  // =========================================================================
  {
    const g = new THREE.Group();
    const [x, z, yaw] = site.titus;
    const y = getTerrainHeight(x, z);
    g.position.set(x, y - 0.1, z);
    g.rotation.y = yaw;

    const arch = makeTriumphalArch({
      width: 8.0,
      height: 8.6,
      depth: 2.8,
      triple: false,
      mat: mats.now.marble,
      atticMat: mats.now.travertine
    });
    g.add(arch);
    inscription(
      g,
      ['SENATVS', 'POPVLVSQVE ROMANVS', 'DIVO TITO DIVI VESPASIANI F', 'VESPASIANO AVGVSTO'],
      5.4,
      1.54,
      7.55,
      1.43
    );
    for (const sign of [-1, 1])
      for (const cx of [-3.54, -2.24, 2.24, 3.54]) {
        const col = makeColumn(5.1, 0.256, mats.now.marble);
        col.position.set(cx, 1.14, sign * 1.53);
        g.add(col);
      }

    const anc = addAncient(g);
    const quad = makeQuadriga(mats.ancient.gold);
    quad.position.set(0, 8.8, 0);
    anc.add(quad);

    registerLandmark(g, 6);
  }

  // =========================================================================
  // ORIENTATION LANDMARK: TEMPLE OF VENUS & ROMA (between Arch of Titus & Colosseum)
  // =========================================================================
  {
    const g = new THREE.Group();
    const [x, z, yaw] = site.venus;
    const y = getTerrainHeight(x, z);
    g.position.set(x, y - 0.2, z);
    g.rotation.y = yaw;
    g.scale.set(1.36, 1, 1.19);

    const terrace = new THREE.Mesh(new THREE.BoxGeometry(26, 2.4, 16), mats.now.travertineDark);
    terrace.position.y = 1.2;
    g.add(terrace);

    // Surviving back-to-back brick apses
    const apseMat = mats.now.brick.clone();
    apseMat.side = THREE.DoubleSide;
    const apseW = new THREE.Mesh(
      new THREE.CylinderGeometry(4.2, 4.2, 6.2, 12, 1, true, -Math.PI / 2, Math.PI),
      apseMat
    );
    apseW.position.set(-1.5, 5.4, 0);
    const apseE = new THREE.Mesh(
      new THREE.CylinderGeometry(4.2, 4.2, 6.2, 12, 1, true, Math.PI / 2, Math.PI),
      apseMat
    );
    apseE.position.set(1.5, 5.4, 0);
    g.add(apseW, apseE);

    const ruins = addRuinOnly(g);
    // Partial grey granite columns along terrace edge
    for (let cx = -10; cx <= 10; cx += 4) {
      const c = makeColumn(4.8, 0.3, mats.now.graniteGrey);
      c.position.set(cx, 2.4, 6.8);
      ruins.add(c);
    }

    const anc = addAncient(g);
    const cella = new THREE.Mesh(new THREE.BoxGeometry(19, 8.4, 11.5), mats.ancient.marble);
    cella.position.set(0, 6.6, 0);
    const roof = makeGabledRoof(14.5, 3.2, 23, mats.ancient.roof);
    roof.rotation.y = Math.PI / 2;
    roof.position.set(0, 10.8, 0);
    anc.add(cella, roof);
    block(anc, mats.ancient.travertine, 0, 10.45, 0, 23, 0.72, 14.3);
    for (const side of [-1, 1]) {
      const face = makePediment(14, 3, 0.42, mats.ancient.marble);
      face.position.set(side * 11.25, 10.84, 0);
      face.rotation.y = Math.PI / 2;
      anc.add(face);
      for (let i = 0; i < 15; i++) {
        const c = makeColumn(7.7, 0.31, mats.ancient.marble);
        c.position.set((i - 7) * 1.54, 2.4, side * 6.55);
        anc.add(c);
      }
      for (let i = 1; i < 9; i++) {
        const c = makeColumn(7.7, 0.31, mats.ancient.marble);
        c.position.set(side * 10.78, 2.4, (i - 4.5) * 1.455);
        anc.add(c);
      }
      for (let i = 0; i < 6; i++)
        block(g, mats.now.travertine, side * (13 + i * 0.36), 1.07 - i * 0.18, 0, 0.42, 2.14 - i * 0.36, 10);
    }

    registerLandmark(g, null);
  }

  // =========================================================================
  // STOP 7: BASILICA OF MAXENTIUS & CONSTANTINE
  // =========================================================================
  {
    const g = new THREE.Group();
    const [x, z, yaw] = site.maxentius;
    const y = getTerrainHeight(x, z);
    g.position.set(x, y - 0.25, z);
    g.rotation.y = yaw;

    // Platform
    const base = new THREE.Mesh(new THREE.BoxGeometry(26, 1.4, 18), mats.now.concreteCore);
    base.position.set(0, 0.7, 3);
    g.add(base);

    basilicaVaults(g, mats);

    const anc = addAncient(g);
    const a = mats.ancient;
    // Open nave, pierced clerestory and marble revetment.
    block(g, mats.now.travertine, 0, 1.427, 5.6, 24.8, 0.09, 12.6);
    for (const side of [-1, 1]) {
      const z = 4.2 + side * 4.55;
      const nave = arcade(24, 14, 0.86, 3, a.marble, 0.91, 0.67);
      nave.position.set(0, 1.4, z);
      const windows = arcade(24, 5.93, 0.86, 9, a.travertine, 0.73, 0.56);
      windows.position.set(0, 16.2, z);
      anc.add(nave, windows);
      block(anc, a.marble, 0, 15.84, z, 24.6, 1.07, 1.36);
      block(anc, a.gold, 0, 16.27, z, 24.7, 0.14, 1.5);
      block(anc, a.travertine, 0, 22.04, z, 25.12, 0.34, 1.62);
      for (const x of [-12, -4, 4, 12]) {
        const col = makeColumn(13.9, 0.61, a.marble);
        col.position.set(x, 1.47, z - side * 1.04);
        anc.add(col);
        block(anc, a.marble, x, 15.71, z - side * 1.04, 1.9, 0.84, 1.93);
      }
      const top = makePediment(10.35, 3.4, 0.48, a.marble);
      top.position.set(side * 12, 22.2, 4.2);
      top.rotation.y = Math.PI / 2;
      const end = arcade(9.1, 20.82, 0.64, 1, a.marble, 0.74, 0.51);
      end.position.set(side * 11.95, 1.4, 4.2);
      end.rotation.y = Math.PI / 2;
      anc.add(top, end);
      const aisleRoof = makeGabledRoof(6.55, 1.28, 24.84, a.roof);
      aisleRoof.rotation.y = Math.PI / 2;
      aisleRoof.position.set(0, 14.6, 4.2 + side * 7.2);
      anc.add(aisleRoof);
    }
    const naveRoof = makeGabledRoof(11, 3.6, 25.2, a.roof);
    naveRoof.rotation.y = Math.PI / 2;
    naveRoof.position.set(0, 22.2, 4.2);
    const southAisle = arcade(24, 13, 5.8, 3, a.marble, 0.86, 0.63);
    southAisle.position.set(0, 1.4, 11.4);
    block(anc, a.travertine, 0, 0.65, 13.39, 24.82, 1.58, 3.1);
    for (let i = 0; i < 6; i++) {
      const height = 1.43 - i * 0.24;
      block(anc, a.travertine, 0, height / 2, 15.04 + i * 0.32, 8.44, height, 0.35);
    }
    block(anc, a.travertine, 0, 14.4, 11.4, 24.7, 0.44, 6.39);
    for (const x of [-11.84, -4, 4, 11.84]) {
      block(anc, a.travertine, x, 5.53, 14.52, 1.22, 8.25, 0.6);
      block(anc, a.marble, x, 9.6, 14.52, 1.57, 0.38, 0.92);
      block(anc, a.frescoRed, x, 5.56, 14.86, 0.61, 7.56, 0.11);
    }
    const westApse = new THREE.Mesh(
      new THREE.CylinderGeometry(4.5, 4.5, 14, 24, 1, false, Math.PI, Math.PI),
      a.marble
    );
    westApse.position.set(-12.2, 8.2, 4.2);
    anc.add(naveRoof, southAisle, westApse);
    registerLandmark(g, 7);
  }

  // =========================================================================
  buildForum(api);

  return {
    root,
    ancientGroups,
    ruinOnlyGroups
  };
}
