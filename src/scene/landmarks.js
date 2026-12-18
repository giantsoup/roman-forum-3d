import * as THREE from 'three';
import { getTerrainHeight } from './terrain.js';

// Shared low-poly architectural primitives for crisp look & mobile performance
const colShaftGeo = new THREE.CylinderGeometry(0.42, 0.48, 1, 10);
const colBaseGeo = new THREE.BoxGeometry(1.22, 0.25, 1.22);
const colCapGeo = new THREE.CylinderGeometry(0.68, 0.45, 0.36, 10);

function makeColumn(height, radius, mat) {
  const g = new THREE.Group();
  const s = radius / 0.45;

  const base = new THREE.Mesh(colBaseGeo, mat);
  base.scale.set(s, 1, s);
  base.position.y = 0.125;
  g.add(base);

  const shaft = new THREE.Mesh(colShaftGeo, mat);
  shaft.scale.set(s, Math.max(0.2, height - 0.56), s);
  shaft.position.y = 0.25 + (height - 0.56) * 0.5;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  g.add(shaft);

  const cap = new THREE.Mesh(colCapGeo, mat);
  cap.scale.set(s, 1, s);
  cap.position.y = height - 0.18;
  g.add(cap);

  return g;
}

function makePediment(width, height, depth, mat) {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(0, height);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function makeGabledRoof(width, ridgeHeight, length, mat) {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(0, ridgeHeight);
  shape.lineTo(width / 2, 0);
  shape.lineTo(width / 2 - 0.35, 0);
  shape.lineTo(0, ridgeHeight - 0.35);
  shape.lineTo(-width / 2 + 0.35, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false });
  geo.translate(0, 0, -length / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

/**
 * Triumphal arch with 1 or 3 vaulted openings (oriented so traffic passes through Z axis by default)
 */
function makeTriumphalArch({
  width = 10,
  height = 9.5,
  depth = 3.2,
  triple = false,
  mat,
  atticMat
}) {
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

  return g;
}

/**
 * Stylized gilded bronze quadriga (4-horse chariot statue) for Ancient triumphal arches
 */
function makeQuadriga(goldMat) {
  const g = new THREE.Group();
  // Pedestal
  const ped = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.6, 1.8), goldMat);
  ped.position.y = 0.3;
  g.add(ped);
  // Chariot + driver
  const chariot = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.1, 1.1), goldMat);
  chariot.position.set(0, 1.1, -0.3);
  g.add(chariot);
  const driver = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.4, 7), goldMat);
  driver.position.set(0, 1.8, -0.35);
  g.add(driver);
  // 4 stylized horses
  for (let i = -1.5; i <= 1.5; i += 1) {
    const horse = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.9, 1.1), goldMat);
    horse.position.set(i * 0.72, 1.1, 0.45);
    g.add(horse);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.5, 0.38), goldMat);
    head.position.set(i * 0.72, 1.65, 0.85);
    g.add(head);
  }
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
  const pickableMeshes = [];
  let vestaFlameMesh = null;

  function registerLandmark(group, stopId) {
    if (stopId) {
      tagStop(group, stopId);
      group.traverse((obj) => {
        if (obj.isMesh) pickableMeshes.push(obj);
      });
    }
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
  // ORIENTATION LANDMARK: THE COLOSSEUM (East, x = 108, z = -4)
  // =========================================================================
  {
    const g = new THREE.Group();
    const cx = 108;
    const cz = -4;
    const cy = getTerrainHeight(cx, cz);
    g.position.set(cx, cy - 0.4, cz);

    const rx = 20;
    const rz = 16;
    const tiers = 3;
    const segs = 28;

    // Inner lower elliptical wall (complete ring)
    const innerRingGeo = new THREE.CylinderGeometry(1, 1, 8.5, segs, 1, true);
    innerRingGeo.scale(rx * 0.86, 1, rz * 0.86);
    const innerRing = new THREE.Mesh(innerRingGeo, mats.now.travertineDark);
    innerRing.position.y = 4.25;
    innerRing.material = mats.now.travertineDark.clone();
    innerRing.material.side = THREE.DoubleSide;
    g.add(innerRing);

    // Arena floor
    const arenaGeo = new THREE.CylinderGeometry(1, 1, 0.4, 22);
    arenaGeo.scale(rx * 0.56, 1, rz * 0.56);
    const arena = new THREE.Mesh(arenaGeo, mats.now.concreteCore);
    arena.position.y = 0.6;
    g.add(arena);

    // Outer stepped travertine piers (iconic cutaway on the south/west side in Now mode)
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const x = Math.cos(a) * rx;
      const z = Math.sin(a) * rz;
      // North/east wall survives taller (4 tiers), south-west cutaway (2 tiers)
      const isTallNow = Math.sin(a) < 0.22;
      const nowH = isTallNow ? 14.5 : 8.2;

      const pier = new THREE.Mesh(new THREE.BoxGeometry(2.6, nowH, 1.9), mats.now.travertine);
      pier.position.set(x, nowH / 2, z);
      pier.rotation.y = -a + Math.PI / 2;
      pier.castShadow = true;
      g.add(pier);

      // Horizontal cornice rings
      for (let t = 1; t <= (isTallNow ? tiers : 2); t++) {
        const band = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.55, 2.2), mats.now.travertine);
        band.position.set(x, t * 3.8, z);
        band.rotation.y = -a + Math.PI / 2;
        g.add(band);
      }
    }

    // Ancient reconstruction completes the cutaway 4th story & velarium masts
    const anc = addAncient(g);
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const x = Math.cos(a) * rx;
      const z = Math.sin(a) * rz;
      const isTallNow = Math.sin(a) < 0.22;
      if (!isTallNow) {
        const upper = new THREE.Mesh(new THREE.BoxGeometry(4.5, 6.8, 2.1), mats.ancient.travertine);
        upper.position.set(x, 8.2 + 3.4, z);
        upper.rotation.y = -a + Math.PI / 2;
        anc.add(upper);
      }
      // Velarium masts around the attic
      if (i % 2 === 0) {
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 3.2, 5), mats.ancient.gold);
        mast.position.set(x, 16.0, z);
        anc.add(mast);
      }
    }

    registerLandmark(g, null);
  }

  // =========================================================================
  // STOP 1: VIA DI SAN GREGORIO GATE & ARCH OF CONSTANTINE
  // =========================================================================
  {
    const g = new THREE.Group();
    // Arch of Constantine sits SW of Colosseum at (90, y, 22)
    const ax = 90;
    const az = 22;
    const ay = getTerrainHeight(ax, az);
    const archGroup = new THREE.Group();
    archGroup.position.set(ax, ay - 0.2, az);
    archGroup.rotation.y = 0.22; // faces north-south along Via di San Gregorio

    const arch = makeTriumphalArch({
      width: 11.5,
      height: 10.2,
      depth: 3.4,
      triple: true,
      mat: mats.now.marble,
      atticMat: mats.now.travertine
    });
    archGroup.add(arch);

    // 4 detached Corinthian columns on front & back
    [-4.6, -1.7, 1.7, 4.6].forEach((cx) => {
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

    // Via di San Gregorio entrance gate & ticket pergola (x = 74, z = 36)
    const gx = 74;
    const gz = 36;
    const gy = getTerrainHeight(gx, gz);
    const gate = new THREE.Group();
    gate.position.set(gx, gy - 0.15, gz);
    gate.rotation.y = -0.5;

    const wallL = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.6, 1.2), mats.now.brick);
    wallL.position.set(-3.4, 1.8, 0);
    const wallR = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.6, 1.2), mats.now.brick);
    wallR.position.set(3.4, 1.8, 0);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.35, 2.6), mats.now.travertine);
    canopy.position.set(0, 3.8, 0);
    gate.add(wallL, wallR, canopy);
    g.add(gate);

    registerLandmark(g, 1);
  }

  // =========================================================================
  // STOP 2: CLAUDIAN AQUEDUCT & PALATINE STADIUM (DOMITIAN'S HIPPODROME)
  // =========================================================================
  {
    const g = new THREE.Group();

    // Claudian Aqueduct double-tier brick arches climbing onto SE Palatine
    const aqGroup = new THREE.Group();
    const aqStart = new THREE.Vector2(74, 72);
    const aqEnd = new THREE.Vector2(50, 62);
    const arches = 5;
    for (let i = 0; i < arches; i++) {
      const t = i / (arches - 1);
      const px = THREE.MathUtils.lerp(aqStart.x, aqEnd.x, t);
      const pz = THREE.MathUtils.lerp(aqStart.y, aqEnd.y, t);
      const py = getTerrainHeight(px, pz);
      const topY = 20.5;
      const h = Math.max(4, topY - py);

      const bay = makeTriumphalArch({
        width: 5.8,
        height: h,
        depth: 2.0,
        triple: false,
        mat: mats.now.brick
      });
      bay.position.set(px, py - 0.4, pz);
      bay.rotation.y = Math.atan2(aqEnd.y - aqStart.y, aqEnd.x - aqStart.x) + Math.PI;
      aqGroup.add(bay);
    }
    // Top water channel (specus)
    const specus = new THREE.Mesh(new THREE.BoxGeometry(28, 1.1, 1.8), mats.now.brickDark);
    specus.position.set(62, 20.8, 67);
    specus.rotation.y = Math.atan2(-10, -24);
    aqGroup.add(specus);
    g.add(aqGroup);

    // Palatine Stadium (sunken elongated oval courtyard at x=38, z=66)
    const sx = 38;
    const sz = 66;
    const sy = getTerrainHeight(sx, sz);
    const stad = new THREE.Group();
    stad.position.set(sx, sy - 0.2, sz);
    stad.rotation.y = 0.24;

    // Sunken garden floor
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(11.5, 0.3, 28),
      new THREE.MeshStandardMaterial({ color: 0x7b9358, roughness: 0.94 })
    );
    floor.position.y = 0.15;
    stad.add(floor);

    // Brick perimeter retaining walls
    const wallW = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.8, 28), mats.now.brick);
    wallW.position.set(-6.4, 1.9, 0);
    const wallE = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.8, 28), mats.now.brick);
    wallE.position.set(6.4, 1.9, 0);
    const wallN = new THREE.Mesh(new THREE.BoxGeometry(14.2, 3.6, 1.4), mats.now.brick);
    wallN.position.set(0, 1.8, -14.2);
    stad.add(wallW, wallE, wallN);

    // Iconic curved imperial viewing box (exedra) on the east wall (+X)
    const exedraGeo = new THREE.CylinderGeometry(4.5, 4.5, 5.2, 14, 1, true, 0, Math.PI);
    const exedraMat = mats.now.brick.clone();
    exedraMat.side = THREE.DoubleSide;
    const exedra = new THREE.Mesh(exedraGeo, exedraMat);
    exedra.position.set(6.4, 2.6, 0);
    stad.add(exedra);

    // Curved south apse (+Z)
    const apseGeo = new THREE.CylinderGeometry(6.4, 6.4, 3.6, 14, 1, true, -Math.PI / 2, Math.PI);
    const apse = new THREE.Mesh(apseGeo, exedraMat);
    apse.position.set(0, 1.8, 14);
    stad.add(apse);

    // Ancient reconstruction: 2-tier marble colonnade & domed exedra pavilion
    const anc = addAncient(stad);
    for (let z = -11; z <= 11; z += 4.4) {
      const cL = makeColumn(4.2, 0.28, mats.ancient.marble);
      cL.position.set(-5.0, 0.3, z);
      const cR = makeColumn(4.2, 0.28, mats.ancient.marble);
      cR.position.set(5.0, 0.3, z);
      anc.add(cL, cR);
    }
    const roofL = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.6, 28), mats.ancient.roof);
    roofL.position.set(-5.6, 4.8, 0);
    const roofR = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.6, 28), mats.ancient.roof);
    roofR.position.set(5.6, 4.8, 0);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(4.5, 14, 10, 0, Math.PI, 0, Math.PI / 2),
      mats.ancient.roof
    );
    dome.position.set(6.5, 5.2, 0);
    anc.add(roofL, roofR, dome);

    g.add(stad);
    registerLandmark(g, 2);
  }

  // =========================================================================
  // STOP 3: DOMUS AUGUSTANA & CIRCUS MAXIMUS OVERLOOK
  // =========================================================================
  {
    const g = new THREE.Group();
    const x = 18;
    const z = 72;
    const y = getTerrainHeight(x, z);
    g.position.set(x, y - 0.3, z);
    g.rotation.y = 0.2;

    // Multi-level brick palace block around sunken peristyle courtyard
    const wingN = new THREE.Mesh(new THREE.BoxGeometry(18, 5.2, 4.2), mats.now.brick);
    wingN.position.set(0, 2.6, -8.5);
    const wingW = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.8, 16), mats.now.brick);
    wingW.position.set(-8.2, 2.4, -0.5);
    const wingE = new THREE.Mesh(new THREE.BoxGeometry(4.2, 5.5, 16), mats.now.brick);
    wingE.position.set(8.2, 2.75, -0.5);
    wingN.castShadow = wingW.castShadow = wingE.castShadow = true;
    g.add(wingN, wingW, wingE);

    // Sunken water basin + tiny island shrine
    const pool = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.25, 9.5), mats.now.water);
    pool.position.set(0, 0.25, -1);
    const island = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.75, 3.2), mats.now.travertine);
    island.position.set(0, 0.55, -1);
    g.add(pool, island);

    // Iconic sweeping curved exedra overlooking Circus Maximus (south edge)
    const curveGeo = new THREE.CylinderGeometry(8.5, 8.5, 5.2, 18, 1, true, -Math.PI * 0.42, Math.PI * 0.84);
    const curveMat = mats.now.brickDark.clone();
    curveMat.side = THREE.DoubleSide;
    const exedra = new THREE.Mesh(curveGeo, curveMat);
    exedra.position.set(0, 2.6, 5.2);
    g.add(exedra);

    // Ancient reconstruction: full imperial palace upper story & curved marble loggia
    const anc = addAncient(g);
    const upperN = new THREE.Mesh(new THREE.BoxGeometry(19, 4.5, 5.2), mats.ancient.marble);
    upperN.position.set(0, 7.2, -8.5);
    const roofN = makeGabledRoof(6.2, 1.8, 19.5, mats.ancient.roof);
    roofN.rotation.y = Math.PI / 2;
    roofN.position.set(0, 9.45, -8.5);

    const upperW = new THREE.Mesh(new THREE.BoxGeometry(5.0, 4.0, 17), mats.ancient.marble);
    upperW.position.set(-8.2, 6.8, -0.5);
    const roofW = makeGabledRoof(5.6, 1.5, 17.5, mats.ancient.roof);
    roofW.position.set(-8.2, 8.8, -0.5);

    const upperE = new THREE.Mesh(new THREE.BoxGeometry(5.0, 4.0, 17), mats.ancient.marble);
    upperE.position.set(8.2, 6.8, -0.5);
    const roofE = makeGabledRoof(5.6, 1.5, 17.5, mats.ancient.roof);
    roofE.position.set(8.2, 8.8, -0.5);

    // Curved imperial balcony roof
    const balconyRing = new THREE.Mesh(
      new THREE.TorusGeometry(8.5, 0.6, 6, 18, Math.PI * 0.84),
      mats.ancient.roof
    );
    balconyRing.rotation.x = Math.PI / 2;
    balconyRing.rotation.z = Math.PI * 0.08;
    balconyRing.position.set(0, 5.5, 5.2);

    anc.add(upperN, roofN, upperW, roofW, upperE, roofE, balconyRing);
    registerLandmark(g, 3);
  }

  // =========================================================================
  // STOP 4: DOMUS FLAVIA (IMPERIAL STATE PALACE & OCTAGONAL FOUNTAIN)
  // =========================================================================
  {
    const g = new THREE.Group();
    const x = 6;
    const z = 48;
    const y = getTerrainHeight(x, z);
    g.position.set(x, y - 0.15, z);
    g.rotation.y = 0.2;

    // Courtyard paving
    const court = new THREE.Mesh(new THREE.BoxGeometry(18, 0.35, 18), mats.now.travertineDark);
    court.position.y = 0.18;
    g.add(court);

    // Signature Octagonal Labyrinth Fountain in the center!
    const octOuter = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, 0.9, 8), mats.now.brick);
    octOuter.position.y = 0.65;
    const octWater = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 0.96, 8), mats.now.water);
    octWater.position.y = 0.65;
    const octInner = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 1.05, 8), mats.now.brick);
    octInner.position.y = 0.68;
    const octCore = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.25, 8), mats.now.marble);
    octCore.position.y = 0.75;
    g.add(octOuter, octWater, octInner, octCore);

    // Aula Regia (Monumental Throne Room ruin walls to the north)
    const aulaL = new THREE.Mesh(new THREE.BoxGeometry(2.0, 6.2, 10), mats.now.brick);
    aulaL.position.set(-7.5, 3.1, -13.5);
    const aulaR = new THREE.Mesh(new THREE.BoxGeometry(2.0, 5.4, 10), mats.now.brick);
    aulaR.position.set(7.5, 2.7, -13.5);
    const aulaBack = new THREE.Mesh(new THREE.BoxGeometry(17, 4.2, 2.0), mats.now.brick);
    aulaBack.position.set(0, 2.1, -18.5);
    g.add(aulaL, aulaR, aulaBack);

    // Triclinium (Imperial Banquet Hall ruin to the south)
    const tricBase = new THREE.Mesh(new THREE.BoxGeometry(13, 1.2, 8), mats.now.travertine);
    tricBase.position.set(0, 0.6, 13.5);
    g.add(tricBase);

    // Ancient reconstruction: full marble peristyle colonnade + towering coffered Aula Regia hall!
    const anc = addAncient(g);
    for (let i = -7; i <= 7; i += 3.5) {
      [
        [i, -7.5],
        [i, 7.5],
        [-7.5, i],
        [7.5, i]
      ].forEach(([cx, cz]) => {
        const col = makeColumn(4.8, 0.28, mats.ancient.marble);
        col.position.set(cx, 0.35, cz);
        anc.add(col);
      });
    }
    const aulaHall = new THREE.Mesh(new THREE.BoxGeometry(16.6, 9.2, 10.6), mats.ancient.marble);
    aulaHall.position.set(0, 4.6, -13.5);
    const aulaRoof = makeGabledRoof(17.6, 3.4, 11.4, mats.ancient.roof);
    aulaRoof.position.set(0, 9.2, -13.5);

    const tricHall = new THREE.Mesh(new THREE.BoxGeometry(13.5, 6.8, 8.5), mats.ancient.marble);
    tricHall.position.set(0, 4.0, 13.5);
    const tricRoof = makeGabledRoof(14.5, 2.6, 9.2, mats.ancient.roof);
    tricRoof.position.set(0, 7.4, 13.5);

    anc.add(aulaHall, aulaRoof, tricHall, tricRoof);
    registerLandmark(g, 4);
  }

  // =========================================================================
  // STOP 5: FARNESE GARDENS & PALATINE BELVEDERE OVERLOOK
  // =========================================================================
  {
    const g = new THREE.Group();
    const x = -12;
    const z = 29;
    const y = getTerrainHeight(x, z);
    g.position.set(x, y - 0.15, z);

    // Retaining terrace masonry facing down into the Roman Forum
    const cliffWall = new THREE.Mesh(new THREE.BoxGeometry(22, 6.5, 2.2), mats.now.brick);
    cliffWall.position.set(0, -2.6, -6.5);
    g.add(cliffWall);

    // Projecting Belvedere viewing balcony with stone balustrade
    const balcony = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.0, 4.2), mats.now.travertine);
    balcony.position.set(0, 0.3, -6.8);
    const railFront = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.9, 0.45), mats.now.travertine);
    railFront.position.set(0, 1.1, -8.7);
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, 4.2), mats.now.travertine);
    railL.position.set(-5.0, 1.1, -6.8);
    const railR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, 4.2), mats.now.travertine);
    railR.position.set(5.0, 1.1, -6.8);
    g.add(balcony, railFront, railL, railR);

    // Twin Renaissance aviary pavilions framing the garden
    [-7.5, 7.5].forEach((px) => {
      const pav = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.8, 3.4), mats.now.travertine);
      pav.position.set(px, 1.9, -4.5);
      const dome = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.8, 4), mats.now.brick);
      dome.rotation.y = Math.PI / 4;
      dome.position.set(px, 4.7, -4.5);
      g.add(pav, dome);
    });

    // Geometric manicured garden hedges & fountain
    [
      [-4.2, 2.2],
      [4.2, 2.2],
      [-4.2, 7.2],
      [4.2, 7.2]
    ].forEach(([hx, hz]) => {
      const hedge = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.7, 3.4), mats.now.gardenHedge);
      hedge.position.set(hx, 0.45, hz);
      g.add(hedge);
    });
    const fountain = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 0.7, 12), mats.now.travertine);
    fountain.position.set(0, 0.45, 4.7);
    const fWater = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.76, 12), mats.now.water);
    fWater.position.set(0, 0.46, 4.7);
    g.add(fountain, fWater);

    // Ancient reconstruction: Palace of Tiberius marble colonnade crowning the northern ridge!
    const anc = addAncient(g);
    const tibBase = new THREE.Mesh(new THREE.BoxGeometry(22, 6.2, 14), mats.ancient.marble);
    tibBase.position.set(0, 3.1, 2.5);
    const tibRoof = makeGabledRoof(23, 3.0, 15, mats.ancient.roof);
    tibRoof.position.set(0, 6.2, 2.5);
    anc.add(tibBase, tibRoof);

    registerLandmark(g, 5);
  }

  // =========================================================================
  // STOP 6: ARCH OF TITUS (Summit of Via Sacra)
  // =========================================================================
  {
    const g = new THREE.Group();
    const x = 46;
    const z = 4;
    const y = getTerrainHeight(x, z);
    g.position.set(x, y - 0.1, z);
    // Oriented so Via Sacra passes right through it east-west!
    g.rotation.y = Math.PI / 2 - 0.24;

    const arch = makeTriumphalArch({
      width: 8.0,
      height: 8.6,
      depth: 2.8,
      triple: false,
      mat: mats.now.marble,
      atticMat: mats.now.travertine
    });
    g.add(arch);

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
    const x = 68;
    const z = -12;
    const y = getTerrainHeight(x, z);
    g.position.set(x, y - 0.2, z);
    g.rotation.y = -0.18;

    const terrace = new THREE.Mesh(new THREE.BoxGeometry(26, 2.4, 16), mats.now.travertineDark);
    terrace.position.y = 1.2;
    g.add(terrace);

    // Surviving back-to-back brick apses
    const apseMat = mats.now.brick.clone();
    apseMat.side = THREE.DoubleSide;
    const apseW = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 6.2, 12, 1, true, -Math.PI / 2, Math.PI), apseMat);
    apseW.position.set(-1.5, 5.4, 0);
    const apseE = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 6.2, 12, 1, true, Math.PI / 2, Math.PI), apseMat);
    apseE.position.set(1.5, 5.4, 0);
    g.add(apseW, apseE);

    // Partial grey granite columns along terrace edge
    for (let cx = -10; cx <= 10; cx += 4) {
      const c = makeColumn(4.8, 0.3, mats.now.graniteGrey);
      c.position.set(cx, 2.4, 6.8);
      g.add(c);
    }

    const anc = addAncient(g);
    const cella = new THREE.Mesh(new THREE.BoxGeometry(19, 8.4, 11.5), mats.ancient.marble);
    cella.position.set(0, 6.6, 0);
    const roof = makeGabledRoof(14.5, 3.2, 23, mats.ancient.roof);
    roof.rotation.y = Math.PI / 2;
    roof.position.set(0, 10.8, 0);
    anc.add(cella, roof);

    registerLandmark(g, null);
  }

  // =========================================================================
  // STOP 7: BASILICA OF MAXENTIUS & CONSTANTINE
  // =========================================================================
  {
    const g = new THREE.Group();
    const x = 34;
    const z = -26;
    const y = getTerrainHeight(x, z);
    g.position.set(x, y - 0.25, z);
    g.rotation.y = -0.22;

    // Platform
    const base = new THREE.Mesh(new THREE.BoxGeometry(26, 1.4, 18), mats.now.concreteCore);
    base.position.set(0, 0.7, 3);
    g.add(base);

    // Today's 3 COLOSSAL surviving north-aisle coffered concrete barrel vaults!
    const northAisle = makeTriumphalArch({
      width: 24,
      height: 15.5,
      depth: 6.2,
      triple: true,
      mat: mats.now.brick,
      atticMat: mats.now.brickDark
    });
    northAisle.position.set(0, 1.2, -3.6);
    g.add(northAisle);

    // Back wall sealing the north side of the 3 bays
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(24.2, 15.6, 1.0), mats.now.brickDark);
    backWall.position.set(0, 9.0, -6.9);
    g.add(backWall);

    // Ancient reconstruction: reveals the MASSIVE missing 2/3 — central 35m nave + south aisle + golden roof!
    const anc = addAncient(g);
    // Towering central nave soaring far above the surviving north aisle!
    const centralNave = new THREE.Mesh(new THREE.BoxGeometry(24.5, 21.0, 9.4), mats.ancient.marble);
    centralNave.position.set(0, 11.7, 4.2);
    const naveRoof = makeGabledRoof(11.0, 3.6, 25.2, mats.ancient.gold);
    naveRoof.rotation.y = Math.PI / 2;
    naveRoof.position.set(0, 22.2, 4.2);

    // Missing south aisle mirroring the north aisle
    const southAisle = makeTriumphalArch({
      width: 24,
      height: 15.5,
      depth: 5.8,
      triple: true,
      mat: mats.ancient.marble
    });
    southAisle.position.set(0, 1.2, 11.4);

    // Western colossal apse (where Constantine's 12m marble statue sat!)
    const westApse = new THREE.Mesh(
      new THREE.CylinderGeometry(4.5, 4.5, 14, 12, 1, false, Math.PI, Math.PI),
      mats.ancient.marble
    );
    westApse.position.set(-12.2, 8.2, 4.2);

    anc.add(centralNave, naveRoof, southAisle, westApse);
    registerLandmark(g, 7);
  }

  // =========================================================================
  // STOP 8: TEMPLE OF ANTONINUS & FAUSTINA
  // =========================================================================
  {
    const g = new THREE.Group();
    const x = -2;
    const z = -24;
    const y = getTerrainHeight(x, z);
    g.position.set(x, y - 0.1, z);
    g.rotation.y = -0.18;

    // High stepped podium
    const podium = new THREE.Mesh(new THREE.BoxGeometry(10.5, 2.8, 14.5), mats.now.travertineDark);
    podium.position.set(0, 1.4, 0);
    g.add(podium);

    // Front stairs descending toward Via Sacra (+Z)
    for (let s = 0; s < 4; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.55, 1.0), mats.now.travertine);
      step.position.set(0, 0.28 + s * 0.55, 8.8 - s * 0.7);
      g.add(step);
    }

    // 10 green-veined cipollino marble columns (6 across front + 2 return each side)
    const colPositions = [
      [-4.2, 6.2], [-2.52, 6.2], [-0.84, 6.2], [0.84, 6.2], [2.52, 6.2], [4.2, 6.2],
      [-4.2, 4.2], [4.2, 4.2],
      [-4.2, 2.2], [4.2, 2.2]
    ];
    colPositions.forEach(([cx, cz]) => {
      const col = makeColumn(7.4, 0.4, mats.now.cipollino);
      col.position.set(cx, 2.8, cz);
      g.add(col);
    });

    // Surviving marble entablature & side cella walls
    const entab = new THREE.Mesh(new THREE.BoxGeometry(10.4, 1.2, 5.6), mats.now.marble);
    entab.position.set(0, 10.6, 4.2);
    const cellaNow = new THREE.Mesh(new THREE.BoxGeometry(9.4, 7.6, 8.6), mats.now.travertine);
    cellaNow.position.set(0, 6.6, -2.5);
    g.add(entab, cellaNow);

    // Ruin-only: 17th-century Baroque curved church gable of San Lorenzo in Miranda!
    const ruinOnly = addRuinOnly(g);
    const baroqueWall = new THREE.Mesh(new THREE.BoxGeometry(9.2, 3.6, 1.2), mats.ruinOnly.baroquePlaster);
    baroqueWall.position.set(0, 11.4, 1.4);
    const baroqueCurve = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.4, 1.2, 12), mats.ruinOnly.baroquePlaster);
    baroqueCurve.rotation.x = Math.PI / 2;
    baroqueCurve.position.set(0, 13.0, 1.4);
    // Floating medieval green door high above the ancient stairs!
    const floatingDoor = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 3.2, 0.3),
      new THREE.MeshStandardMaterial({ color: 0x4b5c47, roughness: 0.8 })
    );
    floatingDoor.position.set(0, 6.8, 1.9);
    ruinOnly.add(baroqueWall, baroqueCurve, floatingDoor);

    // Ancient reconstruction: classical triangular marble pediment + terracotta tiled roof!
    const anc = addAncient(g);
    const ped = makePediment(10.8, 2.8, 1.2, mats.ancient.marble);
    ped.position.set(0, 11.2, 6.2);
    const roof = makeGabledRoof(11.0, 2.9, 14.4, mats.ancient.roof);
    roof.position.set(0, 11.2, -0.4);
    anc.add(ped, roof);

    registerLandmark(g, 8);
  }

  // =========================================================================
  // STOP 9: HOUSE OF THE VESTAL VIRGINS & TEMPLE OF VESTA
  // =========================================================================
  {
    const g = new THREE.Group();

    // 1. Circular Temple of Vesta (x = -4, z = 4)
    const vx = -4;
    const vz = 4;
    const vy = getTerrainHeight(vx, vz);
    const vesta = new THREE.Group();
    vesta.position.set(vx, vy - 0.05, vz);

    const vPodium = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.7, 1.6, 20), mats.now.travertine);
    vPodium.position.y = 0.8;
    vesta.add(vPodium);

    // Today's reconstructed 1/3 curved colonnade segment (5 white marble columns + curved entablature)
    for (let i = 0; i < 5; i++) {
      const a = -0.8 + i * 0.36;
      const col = makeColumn(4.8, 0.25, mats.now.marble);
      col.position.set(Math.cos(a) * 3.7, 1.6, Math.sin(a) * 3.7);
      vesta.add(col);
    }
    const arcEntab = new THREE.Mesh(
      new THREE.TorusGeometry(3.7, 0.42, 6, 12, 1.55),
      mats.now.marble
    );
    arcEntab.rotation.x = Math.PI / 2;
    arcEntab.rotation.z = -0.85;
    arcEntab.position.y = 6.55;
    vesta.add(arcEntab);

    // Ancient reconstruction: complete circular colonnade, conical roof & glowing eternal flame!
    const ancVesta = addAncient(vesta);
    for (let i = 5; i < 16; i++) {
      const a = -0.8 + i * 0.39;
      const col = makeColumn(4.8, 0.25, mats.ancient.marble);
      col.position.set(Math.cos(a) * 3.7, 1.6, Math.sin(a) * 3.7);
      ancVesta.add(col);
    }
    const cellaCyl = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 5.2, 16), mats.ancient.marble);
    cellaCyl.position.y = 4.2;
    const coneRoof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.8, 20), mats.ancient.roof);
    coneRoof.position.y = 8.0;
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.8, 8), mats.ancient.flame);
    flame.position.y = 10.1;
    vestaFlameMesh = flame;
    ancVesta.add(cellaCyl, coneRoof, flame);
    g.add(vesta);

    // 2. House of the Vestal Virgins (Atrium Vestae, x = 13, z = 10)
    const hx = 13;
    const hz = 10;
    const hy = getTerrainHeight(hx, hz);
    const house = new THREE.Group();
    house.position.set(hx, hy - 0.1, hz);
    house.rotation.y = -0.15;

    const courtyard = new THREE.Mesh(new THREE.BoxGeometry(24, 0.35, 11.5), mats.now.travertineDark);
    courtyard.position.y = 0.18;
    house.add(courtyard);

    // 3 reflecting pools running down the center
    [-6.5, 0, 6.5].forEach((px) => {
      const rim = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.45, 3.2), mats.now.marble);
      rim.position.set(px, 0.4, 0);
      const water = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.48, 2.5), mats.now.water);
      water.position.set(px, 0.42, 0);
      house.add(rim, water);
    });

    // Rose beds & rows of marble Vestal statues along north & south edges
    for (let sx = -8; sx <= 8; sx += 3.2) {
      [-3.8, 3.8].forEach((sz) => {
        const ped = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.9, 0.75), mats.now.marble);
        ped.position.set(sx, 0.8, sz);
        const statue = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 1.3, 7), mats.now.marble);
        statue.position.set(sx, 1.9, sz);
        house.add(ped, statue);
      });
    }

    // Brick residence walls framing the courtyard
    const wallS = new THREE.Mesh(new THREE.BoxGeometry(25, 4.4, 1.8), mats.now.brick);
    wallS.position.set(0, 2.2, 6.2);
    const wallE = new THREE.Mesh(new THREE.BoxGeometry(2.4, 4.8, 13.5), mats.now.brick);
    wallE.position.set(12.2, 2.4, 0);
    house.add(wallS, wallE);

    // Ancient reconstruction: 2-story marble portico wrapping the Atrium Vestae
    const ancHouse = addAncient(house);
    const wingN = new THREE.Mesh(new THREE.BoxGeometry(24, 5.2, 2.6), mats.ancient.marble);
    wingN.position.set(0, 2.8, -6.2);
    const wingSRoof = new THREE.Mesh(new THREE.BoxGeometry(25.5, 1.2, 3.4), mats.ancient.roof);
    wingSRoof.position.set(0, 5.6, 6.2);
    const wingNRoof = new THREE.Mesh(new THREE.BoxGeometry(24.5, 1.2, 3.2), mats.ancient.roof);
    wingNRoof.position.set(0, 5.8, -6.2);
    ancHouse.add(wingN, wingSRoof, wingNRoof);

    g.add(house);
    registerLandmark(g, 9);
  }

  // =========================================================================
  // STOP 10: TEMPLE OF JULIUS CAESAR
  // =========================================================================
  {
    const g = new THREE.Group();
    const x = -16;
    const z = -8;
    const y = getTerrainHeight(x, z);
    g.position.set(x, y - 0.05, z);
    // Faces west (-X) directly across the Forum Piazza toward the Rostra!
    g.rotation.y = -Math.PI / 2;

    // Concrete podium core with recessed curved niche at the front
    const podL = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.0, 7.6), mats.now.concreteCore);
    podL.position.set(-3.1, 1.0, 0);
    const podR = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.0, 7.6), mats.now.concreteCore);
    podR.position.set(3.1, 1.0, 0);
    const podBack = new THREE.Mesh(new THREE.BoxGeometry(9.4, 2.2, 4.8), mats.now.concreteCore);
    podBack.position.set(0, 1.1, -1.6);
    g.add(podL, podR, podBack);

    // Caesar's rounded stone cremation altar + fresh red flowers!
    const altar = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.2, 1.1, 12), mats.now.travertineDark);
    altar.position.set(0, 0.55, 2.2);
    g.add(altar);

    [
      [-0.3, 2.3],
      [0.25, 2.1],
      [0.0, 2.45],
      [0.4, 2.35]
    ].forEach(([fx, fz]) => {
      const rose = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 6), mats.now.flowerRed);
      rose.position.set(fx, 1.2, fz);
      g.add(rose);
    });

    // Ruin-only: modest protective corrugated shelter roof over Caesar's altar
    const ruinOnly = addRuinOnly(g);
    const roofSheet = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 3.2), mats.ruinOnly.modernShelter);
    roofSheet.position.set(0, 2.6, 2.2);
    roofSheet.rotation.x = 0.14;
    [-1.6, 1.6].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.5, 6), mats.ruinOnly.modernShelter);
      post.position.set(px, 1.25, 3.4);
      ruinOnly.add(post);
    });
    ruinOnly.add(roofSheet);

    // Ancient reconstruction: 6-column Ionic marble temple of Divus Iulius!
    const anc = addAncient(g);
    for (let i = -3.6; i <= 3.6; i += 1.44) {
      const col = makeColumn(5.8, 0.28, mats.ancient.marble);
      col.position.set(i, 2.2, 1.8);
      anc.add(col);
    }
    const cella = new THREE.Mesh(new THREE.BoxGeometry(7.6, 5.8, 5.2), mats.ancient.marble);
    cella.position.set(0, 5.1, -1.6);
    const ped = makePediment(8.8, 2.2, 1.0, mats.ancient.marble);
    ped.position.set(0, 8.0, 1.8);
    const roof = makeGabledRoof(9.0, 2.3, 7.6, mats.ancient.roof);
    roof.position.set(0, 8.0, -1.3);
    anc.add(cella, ped, roof);

    registerLandmark(g, 10);
  }

  // =========================================================================
  // STOP 11: TEMPLE OF CASTOR & POLLUX (The Iconic 3 Columns!)
  // =========================================================================
  {
    const g = new THREE.Group();
    const x = -16;
    const z = 8;
    const y = getTerrainHeight(x, z);
    g.position.set(x, y - 0.05, z);
    g.rotation.y = -0.18;

    // High concrete-core podium
    const podium = new THREE.Mesh(new THREE.BoxGeometry(10.5, 3.0, 15.5), mats.now.concreteCore);
    podium.position.set(0, 1.5, 0);
    g.add(podium);

    // The 3 FAMOUS standing Corinthian marble columns on the east flank + architrave!
    [-2.4, 0, 2.4].forEach((cz) => {
      const col = makeColumn(8.4, 0.42, mats.now.marble);
      col.position.set(4.2, 3.0, cz);
      g.add(col);
    });
    const architrave = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.25, 6.4), mats.now.marble);
    architrave.position.set(4.2, 12.0, 0);
    architrave.castShadow = true;
    g.add(architrave);

    // Ancient reconstruction: full grand peripteral marble temple wrapping around those 3 columns!
    const anc = addAncient(g);
    for (let cx = -4.2; cx <= 4.2; cx += 2.1) {
      [-6.5, 6.5].forEach((cz) => {
        const col = makeColumn(8.4, 0.38, mats.ancient.marble);
        col.position.set(cx, 3.0, cz);
        anc.add(col);
      });
    }
    for (let cz = -4.5; cz <= 4.5; cz += 2.25) {
      const colW = makeColumn(8.4, 0.38, mats.ancient.marble);
      colW.position.set(-4.2, 3.0, cz);
      anc.add(colW);
    }
    const cella = new THREE.Mesh(new THREE.BoxGeometry(6.8, 8.0, 9.6), mats.ancient.marble);
    cella.position.set(0, 7.0, 0);
    const ped = makePediment(10.6, 2.8, 1.2, mats.ancient.marble);
    ped.position.set(0, 11.4, -6.6);
    const roof = makeGabledRoof(10.8, 2.9, 14.8, mats.ancient.roof);
    roof.position.set(0, 11.4, 0);
    anc.add(cella, ped, roof);

    registerLandmark(g, 11);
  }

  // =========================================================================
  // STOP 12: BASILICA JULIA & COLUMN OF PHOCAS
  // =========================================================================
  {
    const g = new THREE.Group();

    // Basilica Julia stepped marble platform (south side of Piazza)
    const bx = -40;
    const bz = 5;
    const by = getTerrainHeight(bx, bz);
    const bas = new THREE.Group();
    bas.position.set(bx, by - 0.05, bz);
    bas.rotation.y = -0.18;

    const step1 = new THREE.Mesh(new THREE.BoxGeometry(30, 0.5, 12.5), mats.now.marble);
    step1.position.y = 0.25;
    const step2 = new THREE.Mesh(new THREE.BoxGeometry(28.8, 0.5, 11.3), mats.now.marble);
    step2.position.y = 0.72;
    bas.add(step1, step2);

    // Reconstructed low brick pier stubs across the platform
    for (let px = -12; px <= 12; px += 4) {
      [-3.8, 0, 3.8].forEach((pz) => {
        const h = 1.0 + ((Math.abs(px * 3 + pz) % 3) * 0.55);
        const stub = new THREE.Mesh(new THREE.BoxGeometry(0.95, h, 0.95), mats.now.brick);
        stub.position.set(px, 0.95 + h / 2, pz);
        bas.add(stub);
      });
    }

    // Ancient reconstruction: full 2-story arched marble courthouse!
    const ancBas = addAncient(bas);
    const lowerHall = new THREE.Mesh(new THREE.BoxGeometry(28.2, 6.2, 10.6), mats.ancient.marble);
    lowerHall.position.y = 4.1;
    const upperClearstory = new THREE.Mesh(new THREE.BoxGeometry(24.0, 3.8, 6.2), mats.ancient.marble);
    upperClearstory.position.y = 9.0;
    const basRoof = makeGabledRoof(7.2, 2.2, 24.8, mats.ancient.roof);
    basRoof.rotation.y = Math.PI / 2;
    basRoof.position.y = 10.9;
    ancBas.add(lowerHall, upperClearstory, basRoof);
    g.add(bas);

    // Column of Phocas (solitary fluted column in center-west of Piazza)
    const fx = -44;
    const fz = -9;
    const fy = getTerrainHeight(fx, fz);
    const phocas = new THREE.Group();
    phocas.position.set(fx, fy, fz);

    for (let s = 0; s < 3; s++) {
      const w = 3.2 - s * 0.65;
      const st = new THREE.Mesh(new THREE.BoxGeometry(w, 0.55, w), mats.now.marble);
      st.position.y = 0.27 + s * 0.55;
      phocas.add(st);
    }
    const phPed = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.4, 1.3), mats.now.marble);
    phPed.position.y = 2.35;
    const phCol = makeColumn(7.4, 0.42, mats.now.marble);
    phCol.position.y = 3.05;
    phocas.add(phPed, phCol);

    const ancPh = addAncient(phocas);
    const statue = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 1.6, 8), mats.ancient.gold);
    statue.position.y = 11.2;
    ancPh.add(statue);
    g.add(phocas);

    registerLandmark(g, 12);
  }

  // =========================================================================
  // BONUS BACKGROUND: BASILICA AEMILIA RUINS (North edge of Piazza)
  // =========================================================================
  {
    const g = new THREE.Group();
    const x = -22;
    const z = -23;
    const y = getTerrainHeight(x, z);
    g.position.set(x, y - 0.05, z);
    g.rotation.y = -0.18;

    const base = new THREE.Mesh(new THREE.BoxGeometry(22, 0.8, 9), mats.now.travertineDark);
    base.position.y = 0.4;
    g.add(base);
    for (let px = -9; px <= 9; px += 3.6) {
      const stump = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.8, 1.1), mats.now.brick);
      stump.position.set(px, 1.5, 2.8);
      g.add(stump);
    }

    const anc = addAncient(g);
    const hall = new THREE.Mesh(new THREE.BoxGeometry(21.5, 7.6, 8.6), mats.ancient.marble);
    hall.position.y = 4.6;
    const roof = makeGabledRoof(9.2, 2.4, 22, mats.ancient.roof);
    roof.rotation.y = Math.PI / 2;
    roof.position.y = 8.4;
    anc.add(hall, roof);

    registerLandmark(g, null);
  }

  // =========================================================================
  // STOP 13: CURIA JULIA (ROMAN SENATE HOUSE)
  // =========================================================================
  {
    const g = new THREE.Group();
    const x = -42;
    const z = -30;
    const y = getTerrainHeight(x, z);
    g.position.set(x, y - 0.1, z);
    g.rotation.y = -0.22;

    // Intact tall brick Senate hall!
    const hall = new THREE.Mesh(new THREE.BoxGeometry(9.6, 10.6, 13.5), mats.now.brick);
    hall.position.y = 5.3;
    hall.castShadow = true;
    hall.receiveShadow = true;
    g.add(hall);

    const gable = makePediment(9.6, 2.6, 13.5, mats.now.brick);
    gable.position.y = 10.6;
    g.add(gable);

    // Classic dark bronze Senate doors & 3 iconic upper windows
    const door = new THREE.Mesh(new THREE.BoxGeometry(2.4, 4.2, 0.3), mats.now.bronze);
    door.position.set(0, 2.5, 6.75);
    g.add(door);

    [-2.5, 0, 2.5].forEach((wx) => {
      const win = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 2.2, 0.25),
        new THREE.MeshStandardMaterial({ color: 0x3a2f28, roughness: 0.9 })
      );
      win.position.set(wx, 7.8, 6.76);
      g.add(win);
    });

    // Entrance steps
    const steps = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.65, 2.0), mats.now.travertine);
    steps.position.set(0, 0.32, 7.6);
    g.add(steps);

    // Ancient reconstruction: gleaming white marble stucco veneer + front colonnaded porch!
    const anc = addAncient(g);
    const veneer = new THREE.Mesh(new THREE.BoxGeometry(10.0, 10.8, 13.8), mats.ancient.marble);
    veneer.position.y = 5.4;
    const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.65, 3.0), mats.ancient.roof);
    porchRoof.position.set(0, 5.2, 8.2);
    [-4.0, -1.4, 1.4, 4.0].forEach((cx) => {
      const col = makeColumn(4.8, 0.26, mats.ancient.marble);
      col.position.set(cx, 0.4, 9.2);
      anc.add(col);
    });
    const roof = makeGabledRoof(10.4, 2.9, 14.4, mats.ancient.roof);
    roof.position.y = 10.6;
    anc.add(veneer, porchRoof, roof);

    registerLandmark(g, 13);
  }

  // =========================================================================
  // STOP 14: ARCH OF SEPTIMIUS SEVERUS & THE ROSTRA
  // =========================================================================
  {
    const g = new THREE.Group();

    // 1. Arch of Septimius Severus (x = -56, z = -22)
    const sx = -56;
    const sz = -22;
    const sy = getTerrainHeight(sx, sz);
    const archGroup = new THREE.Group();
    archGroup.position.set(sx, sy - 0.1, sz);
    // Faces SE toward the Forum Piazza!
    archGroup.rotation.y = Math.PI / 2 - 0.25;

    const arch = makeTriumphalArch({
      width: 11.2,
      height: 10.6,
      depth: 3.4,
      triple: true,
      mat: mats.now.marble,
      atticMat: mats.now.travertine
    });
    archGroup.add(arch);

    [-4.4, -1.65, 1.65, 4.4].forEach((cx) => {
      [-2.05, 2.05].forEach((cz) => {
        const col = makeColumn(6.0, 0.33, mats.now.marble);
        col.position.set(cx, 1.4, cz);
        archGroup.add(col);
      });
    });

    const ancArch = addAncient(archGroup);
    const quad = makeQuadriga(mats.ancient.gold);
    quad.position.set(0, 10.8, 0);
    quad.scale.setScalar(1.25);
    ancArch.add(quad);
    g.add(archGroup);

    // 2. The Rostra (speaker's platform directly SE in front of Severus Arch)
    const rx = -55;
    const rz = -12;
    const ry = getTerrainHeight(rx, rz);
    const rostra = new THREE.Group();
    rostra.position.set(rx, ry, rz);
    rostra.rotation.y = -0.22;

    const platform = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.2, 9.6), mats.now.brick);
    platform.position.y = 1.1;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.35, 10.0), mats.now.marble);
    deck.position.y = 2.25;
    rostra.add(platform, deck);

    // Bronze warship prows ("rostra") jutting out on the east (+X) speaker's face!
    for (let pz = -3.6; pz <= 3.6; pz += 1.8) {
      const ram = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.0, 5), mats.now.bronze);
      ram.rotation.z = -Math.PI / 2;
      ram.position.set(2.05, 1.35, pz);
      rostra.add(ram);
    }

    const ancRostra = addAncient(rostra);
    const marbleFace = new THREE.Mesh(new THREE.BoxGeometry(3.55, 2.2, 9.8), mats.ancient.marble);
    marbleFace.position.y = 1.1;
    [-3.2, 0, 3.2].forEach((pz) => {
      const col = makeColumn(4.4, 0.24, mats.ancient.marble);
      col.position.set(-1.0, 2.4, pz);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 1.2, 7), mats.ancient.gold);
      st.position.set(-1.0, 7.2, pz);
      ancRostra.add(col, st);
    });
    ancRostra.add(marbleFace);
    g.add(rostra);

    registerLandmark(g, 14);
  }

  // =========================================================================
  // STOP 15: TEMPLE OF SATURN & TABULARIUM (CAPITOLINE BACKDROP)
  // =========================================================================
  {
    const g = new THREE.Group();

    // 1. Temple of Saturn (8 iconic granite columns + surviving pediment!)
    const tx = -68;
    const tz = -10;
    const ty = getTerrainHeight(tx, tz);
    const saturn = new THREE.Group();
    saturn.position.set(tx, ty - 0.15, tz);
    // Faces NE toward the Forum Piazza
    saturn.rotation.y = Math.PI / 2 - 0.32;

    const podium = new THREE.Mesh(new THREE.BoxGeometry(10.2, 3.4, 13.5), mats.now.travertine);
    podium.position.set(0, 1.7, -1.0);
    saturn.add(podium);

    // 6 front granite columns (alternating grey & pink Egyptian granite!) + 2 return columns
    const frontCols = [-4.2, -2.52, -0.84, 0.84, 2.52, 4.2];
    frontCols.forEach((cx, i) => {
      const mat = i % 2 === 0 ? mats.now.graniteGrey : mats.now.granitePink;
      const col = makeColumn(7.6, 0.4, mat);
      col.position.set(cx, 3.4, 4.8);
      saturn.add(col);
    });
    [-4.2, 4.2].forEach((cx) => {
      const col = makeColumn(7.6, 0.4, mats.now.granitePink);
      col.position.set(cx, 3.4, 2.6);
      saturn.add(col);
    });

    // Surviving marble entablature + inscribed triangular pediment!
    const entab = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1.15, 3.6), mats.now.marble);
    entab.position.set(0, 11.4, 3.8);
    const ped = makePediment(10.5, 2.6, 1.1, mats.now.marble);
    ped.position.set(0, 11.95, 4.8);
    saturn.add(entab, ped);

    // Ancient reconstruction: complete marble cella & terracotta roof behind the 8 columns!
    const ancSat = addAncient(saturn);
    const cella = new THREE.Mesh(new THREE.BoxGeometry(8.8, 7.8, 8.8), mats.ancient.marble);
    cella.position.set(0, 7.3, -2.5);
    const roof = makeGabledRoof(10.8, 2.75, 12.6, mats.ancient.roof);
    roof.position.set(0, 11.95, -1.3);
    ancSat.add(cella, roof);
    g.add(saturn);

    // 2. Tabularium (dramatic arched Capitoline backdrop directly behind Temple of Saturn!)
    const tabX = -86;
    const tabZ = -20;
    const tabY = getTerrainHeight(tabX, tabZ);
    const tab = new THREE.Group();
    tab.position.set(tabX, tabY - 1.5, tabZ);
    tab.rotation.y = Math.PI / 2 - 0.25;

    const substruct = new THREE.Mesh(new THREE.BoxGeometry(32, 7.5, 8.0), mats.now.travertineDark);
    substruct.position.y = 3.75;
    tab.add(substruct);

    // Arched stone gallery (iconic Tabularium arcade overlooking the Forum!)
    for (let i = -2; i <= 2; i++) {
      const bay = makeTriumphalArch({
        width: 5.8,
        height: 6.0,
        depth: 3.4,
        triple: false,
        mat: mats.now.travertine
      });
      bay.position.set(i * 5.8, 7.5, 2.2);
      tab.add(bay);
    }

    // Upper Renaissance Palazzo Senatorio silhouette rising above Tabularium
    const senatorio = new THREE.Mesh(new THREE.BoxGeometry(30, 5.5, 6.5), mats.now.travertine);
    senatorio.position.set(0, 16.0, -0.5);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(3.6, 7.5, 3.6), mats.now.travertine);
    tower.position.set(0, 21.5, -0.5);
    tab.add(senatorio, tower);

    g.add(tab);
    registerLandmark(g, 15);
  }

  return {
    root,
    ancientGroups,
    ruinOnlyGroups,
    pickableMeshes,
    animate: (time) => {
      if (vestaFlameMesh && vestaFlameMesh.parent?.visible) {
        const flicker = 1 + Math.sin(time * 9.0) * 0.12 + Math.cos(time * 14.0) * 0.08;
        vestaFlameMesh.scale.set(1, flicker, 1);
      }
    }
  };
}
