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

  // Visibility can stop at the first intersection. For a tap, keep the
  // nearest solid surface, including terrain in front of a monument.
  function trace(start, end, nearest) {
    ray.origin.copy(start);
    ray.direction.subVectors(end, start).normalize();
    const length = start.distanceTo(end);
    let closest = length;
    let hit = null;
    const found = sceneIndex.shapecast({
      intersectsBounds(box) {
        return (
          box.containsPoint(start) ||
          (ray.intersectBox(box, point) !== null && start.distanceToSquared(point) < closest * closest)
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
        const surface = trees.get(mesh.geometry).raycastFirst(local, mesh.material.side, 0, far);
        if (!surface) return false;
        if (!nearest) return true;
        const distance = (length * surface.distance) / far;
        if (distance < closest) {
          closest = distance;
          hit = { mesh, point: ray.at(distance, new Vector3()) };
        }
        return false;
      }
    });
    return nearest ? hit : found;
  }

  function blocked(start, end) {
    return trace(start, end, false);
  }

  function pick(viewRay, far) {
    return trace(viewRay.origin, viewRay.at(far, new Vector3()), true);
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

  return { blocked, anchorHeight, pick };
}
