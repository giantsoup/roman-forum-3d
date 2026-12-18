import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import * as THREE from 'three';

/**
 * Builds the continuous glowing 3D walking route connecting Stops 1 -> 15
 * as an overview guide. Local signs take precedence.
 */
export function createRoutePath(getTerrainHeight, pixelRatio) {
  const group = new THREE.Group();
  group.name = 'WalkingRoute';

  // Illustrative waypoints (Palatine ramp -> Stadium -> Augustana -> Flavia -> Belvedere -> Clivus Palatinus -> Arch of Titus -> Via Sacra -> Forum Piazza)
  const rawPts = [
    [76, 35], // Stop 1: Via di San Gregorio Gate
    [68, 48],
    [58, 66],
    [40, 66], // Stop 2: Aqueduct & Stadium
    [26, 74],
    [18, 72], // Stop 3: Domus Augustana & Circus Maximus Overlook
    [12, 60],
    [6, 48], // Stop 4: Domus Flavia
    [-4, 38],
    [-12, 29], // Stop 5: Farnese Gardens & Belvedere
    [4, 24],
    [24, 16],
    [40, 8],
    [46, 4], // Stop 6: Arch of Titus
    [34, -10],
    [34, -22], // Stop 7: Basilica of Maxentius
    [14, -12],
    [-2, -16], // Stop 8: Temple of Antoninus & Faustina
    [2, 2],
    [8, 8], // Stop 9: Vestal Virgins & Temple of Vesta
    [-6, 0],
    [-16, -8], // Stop 10: Temple of Julius Caesar
    [-16, 4], // Stop 11: Temple of Castor & Pollux
    [-28, 4],
    [-40, 0], // Stop 12: Basilica Julia & Column of Phocas
    [-42, -18],
    [-42, -24], // Stop 13: Curia Julia
    [-54, -17], // Stop 14: Arch of Septimius Severus & Rostra
    [-64, -11] // Stop 15: Temple of Saturn & Tabularium
  ];

  // Drape the whole curve over the hillside, including the steep slopes between stops.
  const points3D = rawPts.map(([x, z]) => new THREE.Vector3(x, 0, z));
  const curve = new THREE.CatmullRomCurve3(points3D, false, 'catmullrom', 0.35);

  const positions = curve.getSpacedPoints(380).flatMap(({ x, z }) => [x, getTerrainHeight(x, z) + 0.65, z]);
  const geometry = new LineGeometry().setPositions(positions);

  // Both strokes test against the scene. Neither writes depth, so the border
  // and center can share the same surface without hiding one another.
  for (const [order, color, width] of [
    [20, 0xfff4d6, 4.7],
    [21, 0xba3610, 2.6]
  ]) {
    const line = new Line2(
      geometry,
      new LineMaterial({
        color,
        linewidth: width * Math.min(pixelRatio, 1.9),
        depthTest: true,
        depthWrite: false,
        transparent: true,
        opacity: 0.93,
        fog: false,
        dashed: true,
        dashSize: 3.4,
        gapSize: 1.15
      })
    );
    line.computeLineDistances();
    line.renderOrder = order;
    group.add(line);
  }
  return { group };
}
