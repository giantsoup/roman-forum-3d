// Authoring only. Run after changing monument geometry or batching order.
// The phone gets four bits of indirect shade per vertex, never the ray tracer.
import { writeFileSync } from 'node:fs';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshBVH } from 'three-mesh-bvh';
import { createLandmarks } from '../src/scene/landmarks.js';
import { createMaterials } from '../src/scene/materials.js';
import { batchLandmarks } from '../src/scene/batch.js';

const model = createLandmarks(createMaterials());
batchLandmarks(model);
const meshes = [];
model.root.traverse((mesh) => {
  if (mesh.material?.isMeshStandardMaterial) meshes.push(mesh);
});
const ancient = new Set(model.ancientGroups);
const modern = new Set(model.ruinOnlyGroups);
function buildIndex(reject) {
  const geometry = mergeGeometries(meshes.filter((m) => !reject.has(m.parent)).map((m) => m.geometry));
  return new MeshBVH(geometry);
}
const ruins = buildIndex(ancient);
const restored = buildIndex(modern);

// Fixed Fibonacci directions give neighbouring faces consistent light.
// A normal offset avoids self-intersection on rounded shafts and carvings.
const directions = Array.from({ length: 48 }, (_, i) => {
  const y = (2 * i + 1) / 48 - 1;
  const r = Math.sqrt(1 - y * y);
  return new THREE.Vector3(r * Math.cos(i * 2.399963), y, r * Math.sin(i * 2.399963));
});
const ray = new THREE.Ray();
const normal = new THREE.Vector3();
function sample(index) {
  ray.origin.addScaledVector(normal, 0.026);
  let blocked = 0,
    total = 0;
  for (const dir of directions) {
    const weight = normal.dot(dir) * (1 + dir.y * 0.54);
    if (weight <= 0) continue;
    total += weight;
    ray.direction.copy(dir);
    const hit = index.raycastFirst(ray, THREE.DoubleSide, 0.008, 4);
    if (hit) blocked += (weight * (1 - hit.distance / 4)) / (1 + hit.distance * 0.86);
  }
  return Math.round((15 * blocked) / total);
}

const bytes = [];
for (const mesh of meshes) {
  const { position, normal: normals } = mesh.geometry.attributes;
  const cache = new Map();
  const packed = Buffer.alloc(4 + Math.ceil(position.count / 2));
  packed.writeUInt32LE(position.count);
  const bvh = ancient.has(mesh.parent) ? restored : ruins;
  for (let i = 0; i < position.count; i++) {
    ray.origin.fromBufferAttribute(position, i);
    normal.fromBufferAttribute(normals, i).normalize();
    if (!normal.lengthSq()) continue;
    const key = [ray.origin.x, ray.origin.y, ray.origin.z, normal.x, normal.y, normal.z]
      .map((x) => Math.round(x * 64))
      .join(',');
    if (!cache.has(key)) cache.set(key, sample(bvh));
    packed[4 + (i >> 1)] |= cache.get(key) << ((i & 1) * 4);
  }
  bytes.push(packed);
}
const output = Buffer.concat(bytes);
writeFileSync('src/scene/shade.bin', output);
console.log(meshes.length, 'batches,', output.length, 'bytes');
