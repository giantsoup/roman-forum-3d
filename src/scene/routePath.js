import { walkSections } from '../data/site.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import * as THREE from 'three';

// Draw separate approaches. A continuous spline would bridge unverified
// connections and cut across the protected centre of the Forum.
export function createRoutePath(getTerrainHeight, pixelRatio) {
  const group = new THREE.Group();
  group.name = 'WalkingRoute';

  const positions = [];
  for (const section of walkSections) {
    const path = section.map(([x, z]) => new THREE.Vector3(x, 0, z));
    const curve = new THREE.CatmullRomCurve3(path, false, 'catmullrom', 0.35);
    const samples = curve.getSpacedPoints(Math.ceil(curve.getLength() * 2));
    for (let i = 1; i < samples.length; i++) {
      for (const { x, z } of [samples[i - 1], samples[i]])
        positions.push(x, getTerrainHeight(x, z) + 0.65, z);
    }
  }
  const geometry = new LineSegmentsGeometry().setPositions(positions);

  // Both strokes test against the scene. Neither writes depth, so the border
  // and center can share the same surface without hiding one another.
  for (const [order, color, width] of [
    [20, 0xfff4d6, 4.7],
    [21, 0xba3610, 2.6]
  ]) {
    const line = new LineSegments2(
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
