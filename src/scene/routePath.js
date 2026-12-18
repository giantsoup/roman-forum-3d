import { approach, palatinePath, descent, forumPath } from '../data/site.js';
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

  const rawPts = [...approach.slice(0, -1), ...palatinePath, ...descent.slice(1), ...forumPath];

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
