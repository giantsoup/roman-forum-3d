import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Preserve independent visibility for each era and hit targets for each stop.
// Bake static transforms once instead of submitting each column and brick separately.
export function batchLandmarks({ root, ancientGroups, ruinOnlyGroups, pickableMeshes }) {
  root.updateMatrixWorld(true);
  const layers = new Set([...ancientGroups, ...ruinOnlyGroups]);
  pickableMeshes.length = 0;
  for (const landmark of [...root.children]) {
    const batches = new Map();
    const visit = (node, layer) => {
      if (layers.has(node)) layer = node;
      if (node.isMesh) {
        const key = layer.id + '/' + node.material.id;
        if (!batches.has(key)) batches.set(key, {layer, material: node.material, id: node.userData.stopId, parts: []});
        const part = node.geometry.index ? node.geometry.toNonIndexed() : node.geometry.clone();
        part.applyMatrix4(node.matrixWorld);
        if (node.geometry.type === 'BoxGeometry' && node.material.map) {
          const {position,normal,uv} = part.attributes;
          for(let i=0;i<position.count;i++) {
            const side = Math.abs(normal.getX(i)) > .7;
            const top = Math.abs(normal.getY(i)) > .7;
            uv.setXY(i,(side ? position.getZ(i) : position.getX(i))/15,
              (top ? position.getZ(i) : position.getY(i))/15);
          }
        }
        batches.get(key).parts.push(part);
      }
      for (const child of node.children) visit(child,layer);
    };
    visit(landmark, landmark);
    landmark.clear();
    landmark.position.set(0,0,0);
    landmark.rotation.set(0,0,0);
    for (const {layer,material,id,parts} of batches.values()) {
      if (layer !== landmark && layer.parent !== landmark) {
        layer.clear();
        landmark.add(layer);
      }
      const mesh = new THREE.Mesh(mergeGeometries(parts),material);
      mesh.castShadow = mesh.receiveShadow = true;
      layer.add(mesh);
      if (id) {
        mesh.userData.stopId = id;
        pickableMeshes.push(mesh);
      }
    }
  }
}
