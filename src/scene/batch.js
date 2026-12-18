import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Project textures in model units. A brick course keeps its size across
// the different lengths and heights of adjacent wall segments.
const spans = {
  field: [9, 9],
  canopy: [3, 3],
  brick: [4.75, 1.86],
  stone: [6.3, 4.6],
  marble: [4.3, 5.1],
  tile: [5.4, 5.4],
  rock: [5.5, 5.5],
  paving: [5, 5]
};

function bakePart(node) {
  const part = node.geometry.clone();
  if (!part.index) {
    const count = part.attributes.position.count;
    part.setIndex(
      new THREE.BufferAttribute(
        Uint32Array.from({ length: count }, (_, i) => i),
        1
      )
    );
  }
  if (!part.attributes.normal) part.computeVertexNormals();
  if (!part.attributes.uv)
    part.setAttribute(
      'uv',
      new THREE.BufferAttribute(new Float32Array(part.attributes.position.count * 2), 2)
    );
  const name = node.material.map?.name;
  const span = spans[name];
  const { position, normal, uv } = part.attributes;
  // Keep tile courses parallel to the eaves in each roof's local frame.
  // Vertical edges need their own projection or they sample a single row.
  if (name === 'tile' && (node.geometry.type === 'ExtrudeGeometry' || part.userData.hipRoof)) {
    for (let i = 0; i < position.count; i++) {
      const end = Math.abs(normal.getZ(i)) > Math.abs(normal.getX(i));
      const across = end ? position.getX(i) : position.getZ(i);
      const down = end ? position.getZ(i) : position.getX(i);
      const outward = end ? normal.getZ(i) : normal.getX(i);
      const along = Math.abs(normal.getY(i)) < 0.1 ? position.getY(i) : outward < 0 ? -down : down;
      uv.setXY(i, across / span[0], along / span[1]);
    }
    return part.applyMatrix4(node.matrixWorld);
  }
  part.applyMatrix4(node.matrixWorld);
  if (span) {
    for (let i = 0; i < position.count; i++) {
      const side = Math.abs(normal.getX(i)) > Math.abs(normal.getZ(i));
      const top = Math.abs(normal.getY(i)) > 0.72;
      uv.setXY(
        i,
        (!top && side ? position.getZ(i) : position.getX(i)) / span[0],
        (top ? position.getZ(i) : position.getY(i)) / span[1]
      );
    }
  }
  return part;
}

export function batchLandmarks({ root, ancientGroups, ruinOnlyGroups }) {
  root.updateMatrixWorld(true);
  const layers = new Set([...ancientGroups, ...ruinOnlyGroups]);
  for (const landmark of [...root.children]) {
    const batches = new Map();
    function visit(node, layer) {
      if (layers.has(node)) layer = node;
      if (node.isMesh) {
        const key = layer.id + '/' + node.material.id;
        if (!batches.has(key))
          batches.set(key, { layer, material: node.material, id: node.userData.stopId, parts: [] });
        batches.get(key).parts.push(bakePart(node));
      }
      for (const child of node.children) visit(child, layer);
    }
    visit(landmark, landmark);
    landmark.clear();
    landmark.position.set(0, 0, 0);
    landmark.rotation.set(0, 0, 0);
    landmark.scale.setScalar(1);
    for (const { layer, material, id, parts } of batches.values()) {
      if (layer !== landmark && layer.parent !== landmark) {
        layer.clear();
        layer.position.set(0, 0, 0);
        layer.rotation.set(0, 0, 0);
        layer.scale.setScalar(1);
        landmark.add(layer);
      }
      const mesh = new THREE.Mesh(mergeGeometries(parts), material);
      mesh.castShadow = mesh.receiveShadow = true;
      layer.add(mesh);
      if (id) mesh.userData.stopId = id;
    }
  }
}
