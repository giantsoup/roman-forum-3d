import { inscription, decorateArch, arcade, amphitheatre, basilicaVaults, block } from './architecture.js';
import * as THREE from 'three';
import { getTerrainHeight } from './terrain.js';

// Shared low-poly architectural primitives for crisp look & mobile performance
const colShaftGeo = new THREE.CylinderGeometry(0.42, 0.48, 1, 10);
const colBaseGeo = new THREE.BoxGeometry(1.22, 0.25, 1.22);
const collarGeo = new THREE.CylinderGeometry(.57,.58,.14,12);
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
  for(const y of [.31,height-.41]) {
    const ring = new THREE.Mesh(collarGeo,mat);
    ring.position.y=y;
    ring.scale.set(s,1,s);
    g.add(ring);
  }
  block(g,mat,0,height-.05,0,1.35*s,.15,1.35*s);
  if(height>5) {
    for(let i=0;i<8;i++) {
      const a=i*Math.PI/4;
      const leaf=block(g,mat,s*.515*Math.cos(a),height-.25,s*.515*Math.sin(a),.2*s,.36,.22*s);
      leaf.rotation.y=-a;
      leaf.rotation.z=-.32;
    }
  }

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
  if (atticMat) decorateArch(g,width,height,depth,triple,mat,atticMat);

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
  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(.22,1),goldMat);
  head.position.set(0,2.57,-.35);
  g.add(head);
  const chariot = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.1, 1.1), goldMat);
  chariot.position.set(0, 1.1, -0.3);
  g.add(chariot);
  const driver = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.4, 7), goldMat);
  driver.position.set(0, 1.8, -0.35);
  g.add(driver);
  // 4 stylized horses
  for (let i = -1.5; i <= 1.5; i += 1) {
    const horse = new THREE.Mesh(new THREE.IcosahedronGeometry(1,1), goldMat);
    horse.scale.set(.25,.31,.65);
    horse.position.set(i * 0.72, 1.24, 0.45);
    for(const f of [-1,1]) for(const b of [-1,1]) {
      block(g,goldMat,i*.72+f*.126,.88,.43+b*.38,.09,.59,.1).rotation.x=b*.21;
    }
    block(g,goldMat,i*.72,1.57,.88,.24,.68,.26).rotation.x=.32;
    g.add(horse);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.23, 0.5), goldMat);
    head.position.set(i * 0.72, 1.88, 1.12);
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

    amphitheatre(g, addAncient(g), mats);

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
    for(const sign of [-1,1]) inscription(archGroup,['IMP · CAES · FL · CONSTANTINO · MAXIMO','P · F · AVGVSTO · S · P · Q · R'],6.1,1.46,8.92,sign*1.72);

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
    addRuinOnly(g).add(gate);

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

      const bay = new THREE.Group();
      const top = arcade(6.52,5.1,2,1,mats.now.brick,.74,.45);
      top.position.y = h-5.1;
      bay.add(top);
      if(h>6) bay.add(arcade(6.52,h-5.1,2.3,1,mats.now.brick,.72,.56));
      block(bay,mats.now.brickDark,0,h-5.1,0,6.52,.32,2.46);
      bay.position.set(px, py - 0.4, pz);
      bay.rotation.y = -Math.atan2(10,24);
      aqGroup.add(bay);
    }
    // Top water channel (specus)
    const specus = new THREE.Mesh(new THREE.BoxGeometry(32.5, 1.1, 1.8), mats.now.brickDark);
    specus.position.set(62, 20.8, 67);
    specus.rotation.y = -Math.atan2(10, 24);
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
    floor.position.y = .47;
    for(const x of [-5,5]) for(let z=-11;z<14;z+=3) {
      block(stad,mats.now.travertineDark,x,.86,z,.85,.6,.85);
    }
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
    for(const x of [-8,-4,0,4,8]) {
      block(g,mats.now.brickDark,x,2.72,-6.28,.78,5.5,.7);
      block(g,mats.now.travertineDark,x,5.48,-6.28,1,.28,.91);
    }
    for(const side of [-1,1]) for(let z=-4;z<8;z+=3.5) {
      block(g,mats.now.brickDark,side*6.08,2.4,z,.72,4.85,.85);
    }

    // Sunken water basin + tiny island shrine
    const pool = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.25, 9.5), mats.now.water);
    pool.position.set(0, 0.25, -1);
    pool.position.y = .64;
    g.add(pool);
    for(let i=0;i<4;i++) {
      const a = i*Math.PI/2;
      const shield = new THREE.Mesh(new THREE.TorusGeometry(1.78,.34,6,14,Math.PI),mats.now.travertine);
      shield.rotation.x = Math.PI/2;
      shield.rotation.z = a;
      shield.position.set(-2.22*Math.sin(a),.88,-1+2.22*Math.cos(a));
      g.add(shield);
    }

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
    court.scale.y=4;
    court.position.y=.02;
    g.add(court);
    for(let i=-3;i<=3;i++) {
      for(const side of [-1,1]) block(g,mats.now.brick,side*8.48,.96,i*2.38,1,.55,1.2);
    }

    // Signature Octagonal Labyrinth Fountain in the center!
    const octOuter = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, 0.9, 8), mats.now.brick);
    octOuter.position.y = 0.65;
    const octWater = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 0.96, 8), mats.now.water);
    octWater.position.y = 0.65;
    const octInner = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 1.05, 8), mats.now.brick);
    octInner.position.y = 0.68;
    const octCore = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.25, 8), mats.now.marble);
    octCore.position.y = 0.75;
    g.add(octOuter, octInner, octCore);
    const waterLayer = addAncient(g);
    waterLayer.add(octWater);
    for(let i=0;i<8;i++) {
      const a=i*Math.PI/4;
      block(g,mats.now.brickDark,Math.cos(a)*2.81,1.09,Math.sin(a)*2.81,1.43,.26,.23).rotation.y=-a;
    }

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
    cliffWall.scale.y = 2.25;
    cliffWall.position.y = -6.64;
    g.add(cliffWall);
    const garden = addRuinOnly(g);

    // Projecting Belvedere viewing balcony with stone balustrade
    const balcony = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.0, 4.2), mats.now.travertine);
    balcony.position.set(0, 0.3, -6.8);
    const railFront = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.9, 0.45), mats.now.travertine);
    railFront.position.set(0, 1.1, -8.7);
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, 4.2), mats.now.travertine);
    railL.position.set(-5.0, 1.1, -6.8);
    const railR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, 4.2), mats.now.travertine);
    railR.position.set(5.0, 1.1, -6.8);
    garden.add(balcony, railFront, railL, railR);
    for (let i=-5;i<=5;i++) block(garden,mats.now.marble,i,1.56,-8.7,.27,.4,.55);

    // Twin Renaissance aviary pavilions framing the garden
    [-7.5, 7.5].forEach((px) => {
      const pav = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.8, 3.4), mats.now.travertine);
      pav.position.set(px, 1.9, -4.5);
      const dome = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.8, 4), mats.now.brick);
      dome.rotation.y = Math.PI / 4;
      dome.position.set(px, 4.7, -4.5);
      garden.add(pav, dome);
      for(const sign of [-1,1]) {
        block(garden,mats.now.bronze,px,1.96,-4.5+sign*1.71,2.1,2.97,.08);
        for(let i=-3;i<=3;i++) block(garden,mats.now.travertine,px+i*.32,1.96,-4.5+sign*1.78,.06,3,.07);
      }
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
      garden.add(hedge);
    });
    const fountain = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 0.7, 12), mats.now.travertine);
    fountain.position.set(0, 0.45, 4.7);
    const fWater = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.76, 12), mats.now.water);
    fWater.position.set(0, 0.46, 4.7);
    garden.add(fountain, fWater);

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
    inscription(g,['SENATVS','POPVLVSQVE ROMANVS','DIVO TITO DIVI VESPASIANI F','VESPASIANO AVGVSTO'],5.4,1.54,7.55,1.43);
    for(const sign of [-1,1]) for(const cx of [-3.54,-2.24,2.24,3.54]) {
      const col=makeColumn(5.1,.256,mats.now.marble);
      col.position.set(cx,1.14,sign*1.53);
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

    basilicaVaults(g, mats);

    // Ancient reconstruction: reveals the MASSIVE missing 2/3 — central 35m nave + south aisle + golden roof!
    const anc = addAncient(g);
    // Towering central nave soaring far above the surviving north aisle!
    const centralNave = new THREE.Mesh(new THREE.BoxGeometry(24.5, 21.0, 9.4), mats.ancient.marble);
    centralNave.position.set(0, 11.7, 4.2);
    const naveRoof = makeGabledRoof(11.0, 3.6, 25.2, mats.ancient.gold);
    naveRoof.rotation.y = Math.PI / 2;
    naveRoof.position.set(0, 22.2, 4.2);

    // Missing south aisle mirroring the north aisle
    const southAisle = arcade(24,13,5.8,3,mats.ancient.marble,.86,.63);
    southAisle.position.set(0, 1.2, 11.4);

    // Western colossal apse (where Constantine's 12m marble statue sat!)
    const westApse = new THREE.Mesh(
      new THREE.CylinderGeometry(4.5, 4.5, 14, 12, 1, false, Math.PI, Math.PI),
      mats.ancient.marble
    );
    westApse.position.set(-12.2, 8.2, 4.2);

    anc.add(centralNave, naveRoof, southAisle, westApse);
    for (const x of [-8,0,8]) {
      for (const dx of [-1.8,0,1.8]) block(anc,mats.ancient.frescoRed,x+dx,18.6,8.96,1.32,3.8,.22);
      block(anc,mats.ancient.gold,x,15.68,8.96,7.85,.24,.39);
    }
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
    inscription(g,['DIVO · ANTONINO · ET','DIVAE · FAVSTINAE · EX · S · C'],10,1.06,10.65,7.03);
    block(g,mats.now.marble,0,11.25,4.2,10.72,.18,5.94);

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
    block(ruinOnly,mats.ruinOnly.baroquePlaster,0,13,2.05,4.6,3,.41);
    block(ruinOnly,mats.now.bronze,0,13,2.32,1.42,1.92,.12);
    block(ruinOnly,mats.now.marble,0,14.58,2.26,4.98,.26,.7);
    for (const sign of [-1,1]) {
      block(ruinOnly,mats.now.marble,sign*1.67,13,2.34,.46,3,.45);
      block(ruinOnly,mats.now.marble,sign*1.67,14.21,2.34,.71,.23,.7);
    }
    block(ruinOnly,mats.now.bronze,0,16.03,1.5,.11,1.29,.12);
    block(ruinOnly,mats.now.bronze,0,16.21,1.5,.86,.11,.12);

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

    // Reconstructed colonnade and roof vent.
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
    const vent = new THREE.Mesh(new THREE.CylinderGeometry(.58,.8,.56,12,1,true),mats.ancient.gold);
    vent.position.y=9.24;
    ancVesta.add(cellaCyl, coneRoof, vent);
    g.add(vesta);

    // 2. House of the Vestal Virgins (Atrium Vestae, x = 13, z = 10)
    const hx = 13;
    const hz = 10;
    const hy = getTerrainHeight(hx, hz);
    const house = new THREE.Group();
    house.position.set(hx, hy + .76, hz);
    house.rotation.y = -0.15;

    const courtyard = new THREE.Mesh(new THREE.BoxGeometry(24, 2.5, 11.5), mats.now.travertineDark);
    courtyard.position.y = -.9;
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
        const head = new THREE.Mesh(new THREE.IcosahedronGeometry(.193,1),mats.now.marble);
        head.position.set(sx,2.69,sz);
        if(sx>0 || sz<0) house.add(head);
        block(house,mats.now.marble,sx,2.22,sz,.69,.32,.44);
        block(house,mats.now.gardenHedge,sx, .67, sz*1.26,2.89,.63,.86);
        for(let k=-2;k<=2;k++) {
          const flower = new THREE.Mesh(new THREE.IcosahedronGeometry(.148,0),mats.now.flowerRed);
          flower.position.set(sx+k*.49,1.04,sz*1.26+Math.sin(k*3.8)*.26);
          house.add(flower);
        }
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
    const wingN = arcade(24,5.2,2.6,9,mats.ancient.marble);
    wingN.position.set(0, .2, -6.2);
    const wingSRoof = new THREE.Mesh(new THREE.BoxGeometry(25.5, 1.2, 3.4), mats.ancient.roof);
    wingSRoof.position.set(0, 5.6, 6.2);
    const wingNRoof = new THREE.Mesh(new THREE.BoxGeometry(24.5, 1.2, 3.2), mats.ancient.roof);
    wingNRoof.position.set(0, 5.8, -6.2);
    ancHouse.add(wingN, wingSRoof, wingNRoof);
    for(let i=-5;i<=5;i++) {
      block(house,mats.now.brickDark,i*2.23,2.3,5.26,.48,4.5,.39);

    }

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
    const offerings = addRuinOnly(g);

    [
      [-0.3, 2.3],
      [0.25, 2.1],
      [0.0, 2.45],
      [0.4, 2.35]
    ].forEach(([fx, fz]) => {
      const rose = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 6), mats.now.flowerRed);
      rose.position.set(fx, 1.2, fz);
      offerings.add(rose);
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
    [-1.3, 0, 1.3].forEach((cz) => {
      const col = makeColumn(8.4, 0.42, mats.now.marble);
      col.position.set(4.2, 3.0, cz);
      g.add(col);
    });
    for(const cz of [-1.3,0,1.3]) {
      for(let i=0;i<16;i++) {
        const a = i*Math.PI/8;
        const flute = new THREE.Mesh(new THREE.CylinderGeometry(.045,.046,7.45,4),mats.now.marble);
        flute.position.set(4.2+.414*Math.cos(a),7.12,cz+.414*Math.sin(a));
        g.add(flute);
      }
    }
    const architrave = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.25, 4.0), mats.now.marble);
    architrave.position.set(4.2, 12.0, 0);
    architrave.castShadow = true;
    g.add(architrave);
    block(g,mats.now.marble,4.2,12.77,0,1.84,.29,4.35);
    block(g,mats.now.marble,4.2,11.67,0,1.6,.13,4.25);
    for(let j=-5;j<=5;j++) block(g,mats.now.marble,4.2,12.54,j*.375,1.67,.23,.16);

    // Ancient reconstruction: full grand peripteral marble temple wrapping around those 3 columns!
    const anc = addAncient(g);
    for (let n=0;n<8;n++) {
      const cx = -4.2+n*1.2;
      [-6.5, 6.5].forEach((cz) => {
        const col = makeColumn(8.4, 0.38, mats.ancient.marble);
        col.position.set(cx, 3.0, cz);
        anc.add(col);
      });
    }
    for (let n=-4;n<=4;n++) {
      const cz = n*1.3;
      if(Math.abs(n)>1) {
        const east = makeColumn(8.4,.38,mats.ancient.marble);
        east.position.set(4.2,3,cz);
        anc.add(east);
      }
      const colW = makeColumn(8.4, 0.38, mats.ancient.marble);
      colW.position.set(-4.2, 3.0, cz);
      anc.add(colW);
    }
    const cella = new THREE.Mesh(new THREE.BoxGeometry(6.8, 8.0, 9.6), mats.ancient.marble);
    cella.position.set(0, 7.0, 0);
    const ped = makePediment(10.6, 2.8, 1.2, mats.ancient.marble);
    ped.position.set(0, 11.4, -6.6);
    block(anc,mats.ancient.marble,0,12,0,10.34,1.25,14.15);
    ped.position.y=12.62;
    const roof = makeGabledRoof(10.8, 2.9, 14.8, mats.ancient.roof);
    roof.position.set(0, 12.62, 0);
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
    const lowerHall = arcade(28.2,6.2,10.6,7,mats.ancient.marble,.78,.57);
    lowerHall.position.y = 1;
    block(ancBas,mats.ancient.travertine,0,7.22,0,29,.35,11.1);
    for (let x=-10;x<=10;x+=2.5) for(const z of [-3.12,3.12]) {
      block(ancBas,mats.ancient.frescoRed,x,9,z,1.28,1.84,.16);
    }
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
    const hall = arcade(21.5,7.6,8.6,6,mats.ancient.marble,.76,.54);
    hall.position.y = .8;
    block(anc,mats.ancient.travertine,0,8.38,0,22,.36,9);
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
    door.position.set(0, 2.5, 6.94);
    g.add(door);
    for(let i=-4;i<=4;i++) block(g,mats.now.bronze,i*.96,5.59,6.76,.29,.28,.09);
    for(const sign of [-1,1]) {
      block(g,mats.now.travertine,sign*1.32,2.5,6.91,.23,4.5,.38);
      for(let i=0;i<3;i++) block(g,mats.now.bronze,sign*.58,1.41+i*1.12,6.99,.91,.91,.24);
    }
    block(g,mats.now.travertine,0,4.82,6.94,3.21,.26,.54);
    block(g,mats.now.brickDark,0,10.6,0,10.1,.38,14.2);

    [-2.5, 0, 2.5].forEach((wx) => {
      const win = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 2.2, 0.25),
        new THREE.MeshStandardMaterial({ color: 0x3a2f28, roughness: 0.9 })
      );
      win.position.set(wx, 7.8, 6.94);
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

    for(const sign of [-1,1]) {
      inscription(archGroup,['IMP · CAES · LVCIO · SEPTIMIO · SEVERO · PIO · PERTINACI · AVG','…','S · P · Q · R'],9.76,1.64,9.31,sign*1.73);
    }
    [-4.68, -1.96, 1.96, 4.68].forEach((cx) => {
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
    const ancRostra = addAncient(rostra);

    // Bronze warship prows ("rostra") jutting out on the east (+X) speaker's face!
    for (let pz = -3.6; pz <= 3.6; pz += 1.8) {
      const ram = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.0, 5), mats.now.bronze);
      ram.rotation.z = -Math.PI / 2;
      ram.position.set(2.05, 1.35, pz);
      ancRostra.add(ram);
    }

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

    // 6 front granite columns (grey granite with pink returns) + 2 return columns
    const frontCols = [-4.2, -2.52, -0.84, 0.84, 2.52, 4.2];
    frontCols.forEach((cx, i) => {
      const mat = mats.now.graniteGrey;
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
    saturn.add(entab);
    inscription(saturn,['SENATVS · POPVLVSQVE · ROMANVS','INCENDIO · CONSVMPTVM · RESTITVIT'],10,.94,11.42,5.63);
    block(saturn,mats.now.marble,0,11.98,3.8,10.62,.21,3.94);

    // Ancient reconstruction: complete marble cella & terracotta roof behind the 8 columns!
    const ancSat = addAncient(saturn);
    const cella = new THREE.Mesh(new THREE.BoxGeometry(8.8, 7.8, 8.8), mats.ancient.marble);
    cella.position.set(0, 7.3, -2.5);
    const roof = makeGabledRoof(10.8, 2.75, 12.6, mats.ancient.roof);
    roof.position.set(0, 11.95, -1.3);
    ancSat.add(cella, roof, ped);
    g.add(saturn);

    // 2. Tabularium (dramatic arched Capitoline backdrop directly behind Temple of Saturn!)
    const tabX = -86;
    const tabZ = -20;
    const tabY = getTerrainHeight(tabX, tabZ);
    const tab = new THREE.Group();
    tab.position.set(tabX, tabY - 1.5, tabZ);
    tab.rotation.y = Math.PI / 2 - 0.25;

    const substruct = new THREE.Mesh(new THREE.BoxGeometry(32, 16.5, 8.0), mats.now.travertineDark);
    substruct.position.y = -.75;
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
    const modernPalace = addRuinOnly(tab);
    modernPalace.add(senatorio, tower);
    for(let x=-13;x<=13;x+=2.6) {
      block(modernPalace,mats.now.bronze,x,16.4,2.8,1.16,2.26,.18);
      block(modernPalace,mats.now.marble,x,15.22,2.8,1.46,.18,.36);
    }
    block(modernPalace,mats.now.brick,0,18.92,-.5,30.8,.46,7.1);
    block(modernPalace,mats.now.travertine,0,25.2,-.5,4.15,.4,4.15);

    g.add(tab);
    registerLandmark(g, 15);
  }

  return {
    root,
    ancientGroups,
    ruinOnlyGroups,
    pickableMeshes
  };
}
