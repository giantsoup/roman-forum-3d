import { site } from '../data/site.js';
import { buildVenusRoma } from './venusRoma.js';
import { buildForum } from './forumMonuments.js';
import { buildPalatine } from './palatineMonuments.js';
import {
  inscription,
  decorateArch,
  archOpenings,
  decoratePortal,
  arcade,
  amphitheatre,
  basilicaVaults,
  block
} from './architecture.js';
import * as THREE from 'three';
import { getTerrainHeight } from './terrain.js';

import { makeColumn, makePediment, makeGabledRoof, makeQuadriga } from './orders.js';

/**
 * Triumphal arch with 1 or 3 vaulted openings (oriented so traffic passes through Z axis by default)
 */
function makeTriumphalArch({ width = 10, height = 9.5, depth = 3.2, triple = false, mat, atticMat }) {
  // Trace the intrados as part of the outline so the openings reach the pavement.
  const openings = archOpenings(width, height, triple);
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  for (const [cx, y, r] of openings) {
    shape.lineTo(cx - r, 0);
    shape.lineTo(cx - r, y);
    shape.absarc(cx, y, r, Math.PI, 0, true);
    shape.lineTo(cx + r, 0);
  }
  shape.lineTo(width / 2, 0);
  shape.lineTo(width / 2, height);
  shape.lineTo(-width / 2, height);
  shape.closePath();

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

  const topCornice = new THREE.Mesh(new THREE.BoxGeometry(width + 0.38, 0.24, depth + 0.52), atticMat || mat);
  topCornice.position.y = height + 0.11;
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
        [
          'IMP · CAES · FL · CONSTANTINO · MAXIMO',
          'P · F · AVGVSTO · S · P · Q · R',
          'QVOD · INSTINCTV · DIVINITATIS · MENTIS',
          'MAGNITVDINE · CVM · EXERCITV · SVO',
          'TAM · DE · TYRANNO · QVAM · DE · OMNI · EIVS',
          'FACTIONE · VNO · TEMPORE · IVSTIS',
          'REM · PVBLICAM · VLTVS · EST · ARMIS',
          'ARCVM · TRIVMPHIS · INSIGNEM · DICAVIT'
        ],
        3.68,
        1.67,
        9.04,
        sign * 1.72
      );

    // 4 detached Corinthian columns on front & back
    [-5.08, -2.22, 2.22, 5.08].forEach((cx) => {
      [-2.0, 2.0].forEach((cz) => {
        const col = makeColumn(5.49, 0.277, mats.now.marble);
        col.position.set(cx, 1.62, cz);
        archGroup.add(col);
      });
    });

    const fence = addRuinOnly(archGroup);
    const iron = new THREE.MeshStandardMaterial({ color: 0x494740, roughness: 0.85 });
    for (const side of [-1, 1]) {
      // The visitor approach ends outside the iron perimeter.
      for (const y of [0.38, 1.08]) block(fence, iron, 0, y, side * 3.78, 1.46, 0.038, 0.038);
      for (let i = -4; i <= 4; i++) block(fence, iron, i * 0.16, 0.67, side * 3.78, 0.025, 1.09, 0.032);
      for (const flank of [-1, 1]) {
        const rail = new THREE.Group();
        rail.position.set(flank * 3.72, 0, side * 3.78);
        fence.add(rail);
        for (const y of [0.38, 1.08]) block(rail, iron, 0, y, 0, 6, 0.038, 0.038);
        for (let i = -18; i <= 18; i++) block(rail, iron, i / 6, 0.67, 0, i % 6 ? 0.022 : 0.05, 1.09, 0.032);
      }
      for (const y of [0.38, 1.08]) block(fence, iron, side * 6.72, y, 0, 0.038, 0.038, 7.56);
      for (let i = -22; i <= 22; i++) block(fence, iron, side * 6.72, 0.67, i * 0.17, 0.03, 1.09, 0.03);
    }
    const ancArch = addAncient(archGroup);
    const quad = makeQuadriga(mats.ancient.gold);
    quad.position.set(0, 10.43, 0);
    quad.scale.setScalar(1.2);
    ancArch.add(quad);
    g.add(archGroup);

    // Via di San Gregorio: two-storey Farnese portal in the ochre wall
    const [gx, gz, gateYaw] = site.gate;
    const gy = getTerrainHeight(gx, gz);
    const gate = new THREE.Group();
    gate.position.set(gx, gy - 0.15, gz);
    gate.rotation.y = gateYaw;

    const stone = mats.now.marble,
      trim = mats.now.travertine;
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
        for (let j = 0; j < 11; j++) block(gate, stone, side * x, 0.19 + j * 0.274, 0.65, 0.54, 0.255, 0.33);
        block(gate, stone, side * x, 3.08, 0.66, 0.68, 0.15, 0.48);
      }
      block(gate, stone, side * 1.88, 0.49, 0.66, 1.05, 0.6, 0.19);
      block(gate, stone, side * 0.99, 4.92, 0.49, 0.31, 1.8, 0.21);
      block(gate, trim, side * 0.99, 5.75, 0.5, 0.47, 0.18, 0.3);
    }
    for (let i = 0; i < 15; i++) {
      const a = ((i + 0.5) * Math.PI) / 15;
      block(
        gate,
        stone,
        0.962 * Math.cos(a),
        1.9 + 0.962 * Math.sin(a),
        0.62,
        0.332,
        0.193,
        0.23
      ).rotation.z = a;
    }
    decoratePortal(gate, stone, trim);
    // Low entrance canopy behind the portal. The middle bay is open.
    block(gate, trim, 0, 2.32, -4.4, 6.1, 0.17, 2.7);
    for (const side of [-1, 1]) {
      block(gate, stone, side * 2.45, 1, -4.4, 1.15, 2.5, 2.4);
      block(gate, mats.now.bronze, side * 2.45, 1.5, -3.18, 0.96, 0.68, 0.1);
      block(gate, mats.now.bronze, side * 1.4, 1, -3.32, 0.08, 2.5, 0.08);
    }
    for (const side of [-1, 1]) {
      block(gate, stone, side * 0.85, 1.14, -0.49, 0.07, 2.24, 0.76);
      for (let i = 0; i < 10; i++) block(gate, iron, side * 0.78, 1.15, -0.2 - i * 0.12, 0.026, 2.25, 0.028);
      for (const h of [0.23, 1.54, 2.22]) block(gate, iron, side * 0.78, h, -0.74, 0.045, 0.046, 1.16);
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
      4.24,
      1.48,
      7.55,
      1.43
    );
    // The Forum face commemorates the restoration, not the ancient dedication.
    inscription(
      addRuinOnly(g),
      [
        'INSIGNE · RELIGIONIS · ATQVE · ARTIS · MONVMENTVM',
        'VETVSTATE · FATISCENS',
        'PIVS · SEPTIMVS · PONTIFEX · MAX',
        'NOVIS · OPERIBVS · PRISCVM · EXEMPLAR · IMITANTIBVS',
        'FVLCIRI · SERVARIQVE · IVSSIT',
        'ANNO · SACRI · PRINCIPATVS · EIVS · XXIIII'
      ],
      4.24,
      1.48,
      7.55,
      -1.43
    );
    for (const sign of [-1, 1])
      for (const cx of [-3.73, -2.12, 2.12, 3.73]) {
        const col = makeColumn(4.53, 0.212, Math.abs(cx) > 3 ? mats.now.travertine : mats.now.marble);
        col.position.set(cx, 1.43, sign * 1.47);
        g.add(col);
      }

    const anc = addAncient(g);
    const quad = makeQuadriga(mats.ancient.gold);
    quad.position.set(0, 8.83, 0);
    anc.add(quad);

    registerLandmark(g, 6);
  }

  // =========================================================================
  // ORIENTATION LANDMARK: TEMPLE OF VENUS & ROMA (between Arch of Titus & Colosseum)
  // =========================================================================
  {
    const g = new THREE.Group();
    const [x, z, yaw] = site.venus;
    g.name = 'Temple of Venus and Roma';
    g.position.set(x, 6.45, z);
    g.rotation.y = yaw;
    buildVenusRoma(g, addRuinOnly(g), addAncient(g), mats);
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

    basilicaVaults(g, addRuinOnly(g), mats);

    const anc = addAncient(g);
    const a = mats.ancient;
    // Continue the surviving springing up to the reconstructed aisle roof.
    block(anc, a.travertine, 0, 13.01, -3.6, 24.68, 3.15, 6.32);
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
