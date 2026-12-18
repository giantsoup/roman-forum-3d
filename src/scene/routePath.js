import * as THREE from 'three';
import { getTerrainHeight } from './terrain.js';

/**
 * Builds the continuous glowing 3D walking route connecting Stops 1 -> 15
 * along the real walkways, plus animated directional pulses flowing forward.
 */
export function createRoutePath() {
  const group = new THREE.Group();
  group.name = 'WalkingRoute';

  // Waypoints carefully routed along real paths (Palatine ramp -> Stadium -> Augustana -> Flavia -> Belvedere -> Clivus Palatinus -> Arch of Titus -> Via Sacra -> Forum Piazza)
  const rawPts = [
    [76, 35],  // Stop 1: Via di San Gregorio Gate
    [68, 48],
    [58, 66],
    [40, 66],  // Stop 2: Aqueduct & Stadium
    [26, 74],
    [18, 72],  // Stop 3: Domus Augustana & Circus Maximus Overlook
    [12, 60],
    [6, 48],   // Stop 4: Domus Flavia
    [-4, 38],
    [-12, 29], // Stop 5: Farnese Gardens & Belvedere
    [4, 24],
    [24, 16],
    [40, 8],
    [46, 4],   // Stop 6: Arch of Titus
    [34, -10],
    [34, -22], // Stop 7: Basilica of Maxentius
    [14, -12],
    [-2, -16], // Stop 8: Temple of Antoninus & Faustina
    [2, 2],
    [8, 8],    // Stop 9: Vestal Virgins & Temple of Vesta
    [-6, 0],
    [-16, -8], // Stop 10: Temple of Julius Caesar
    [-16, 4],  // Stop 11: Temple of Castor & Pollux
    [-28, 4],
    [-40, 0],  // Stop 12: Basilica Julia & Column of Phocas
    [-42, -18],
    [-42, -24],// Stop 13: Curia Julia
    [-54, -17],// Stop 14: Arch of Septimius Severus & Rostra
    [-64, -11] // Stop 15: Temple of Saturn & Tabularium
  ];

  const points3D = rawPts.map(([x, z]) => new THREE.Vector3(x, getTerrainHeight(x, z) + 0.65, z));
  const curve = new THREE.CatmullRomCurve3(points3D, false, 'catmullrom', 0.35);

  // Warm terracotta-gold walking ribbon tube
  const tubeGeo = new THREE.TubeGeometry(curve, 180, 0.36, 6, false);
  const tubeMat = new THREE.MeshStandardMaterial({
    color: 0xd95829,
    emissive: 0x7c260d,
    emissiveIntensity: 0.45,
    roughness: 0.4,
    metalness: 0.1
  });
  const tube = new THREE.Mesh(tubeGeo, tubeMat);
  group.add(tube);

  // Animated bright gold traveler orbs gliding smoothly along the path so walk direction is obvious
  const orbCount = 14;
  const orbGeo = new THREE.SphereGeometry(0.62, 10, 10);
  const orbMat = new THREE.MeshBasicMaterial({ color: 0xffdf7d });
  const orbs = [];
  for (let i = 0; i < orbCount; i++) {
    const m = new THREE.Mesh(orbGeo, orbMat);
    group.add(m);
    orbs.push({ mesh: m, offset: i / orbCount });
  }

  // Active stop glowing ground beacon ring
  const ringGeo = new THREE.RingGeometry(2.2, 3.1, 28);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xe35d2e,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.85
  });
  const activeRing = new THREE.Mesh(ringGeo, ringMat);
  activeRing.visible = false;
  group.add(activeRing);

  function setActiveStop(stop) {
    if (!stop) {
      activeRing.visible = false;
      return;
    }
    const [x, , z] = stop.pos;
    activeRing.position.set(x, getTerrainHeight(x, z) + 0.45, z);
    activeRing.visible = true;
  }

  function animate(time) {
    for (const o of orbs) {
      const t = (o.offset + time * 0.022) % 1;
      const p = curve.getPointAt(t);
      o.mesh.position.set(p.x, p.y + 0.15, p.z);
    }
    if (activeRing.visible) {
      const pulse = 1 + Math.sin(time * 3.4) * 0.14;
      activeRing.scale.set(pulse, 1, pulse);
      ringMat.opacity = 0.65 + Math.sin(time * 3.4) * 0.25;
    }
  }

  return { group, setActiveStop, animate };
}
