import { Matrix4, Ray, Vector3 } from 'three';
import { MeshBVH, ObjectBVH } from 'three-mesh-bvh';

function solid(mesh) {
  if (!mesh.material.visible || !mesh.material.depthWrite) return false;
  for (let node = mesh; node; node = node.parent) {
    if (!node.visible) return false;
  }
  return true;
}

// Buildings, terrain and vegetation stay fixed while the camera moves.
// Index instances and triangles once rather than scanning the scene for every pin.
export function createPinVisibility(roots) {
  for (const root of roots) root.updateWorldMatrix(true, true);
  const sceneIndex = new ObjectBVH(roots);
  const trees = new Map();
  const parts = new Map();
  for (const mesh of sceneIndex.objects) {
    const {
      geometry,
      userData: { stopId }
    } = mesh;
    if (stopId) {
      if (!parts.has(stopId)) parts.set(stopId, []);
      parts.get(stopId).push(mesh);
    }
    if (!trees.has(geometry)) trees.set(geometry, new MeshBVH(geometry, { indirect: true }));
  }

  const ray = new Ray();
  const point = new Vector3();
  const inverse = new Matrix4();
  const local = new Ray();
  const localEnd = new Vector3();

  function blocked(start, end) {
    ray.origin.copy(start);
    ray.direction.subVectors(end, start).normalize();
    const lengthSq = start.distanceToSquared(end);
    return sceneIndex.shapecast({
      intersectsBounds(box) {
        return (
          box.containsPoint(start) ||
          (ray.intersectBox(box, point) !== null && start.distanceToSquared(point) < lengthSq)
        );
      },
      intersectsObject(mesh, instance) {
        if (!solid(mesh)) return false;
        if (mesh.isInstancedMesh) {
          mesh.getMatrixAt(instance, inverse);
          inverse.premultiply(mesh.matrixWorld);
        } else {
          inverse.copy(mesh.matrixWorld);
        }
        inverse.invert();
        local.copy(ray).applyMatrix4(inverse);
        localEnd.copy(end).applyMatrix4(inverse);
        const far = local.origin.distanceTo(localEnd);
        return trees.get(mesh.geometry).raycastFirst(local, mesh.material.side, 0, far) !== null;
      }
    });
  }

  // The batches use world coordinates. Lift anchors out of their own solid
  // roofs and nearby columns without exempting any walls from tests.
  function anchorHeight(stopId, x, z, base) {
    let y = base;
    for (const mesh of parts.get(stopId) || []) {
      if (!solid(mesh)) continue;
      const { min, max } = mesh.geometry.boundingBox;
      const dx = Math.max(0, min.x - x, x - max.x);
      const dz = Math.max(0, min.z - z, z - max.z);
      if (dx * dx + dz * dz <= 25) y = Math.max(y, max.y + 2);
    }
    return y;
  }

  return { blocked, anchorHeight };
}
