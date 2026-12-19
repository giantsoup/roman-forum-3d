import { Box3, DynamicDrawUsage, Frustum, Matrix4, Sphere } from 'three';

// A single InstancedMesh can span the entire park. Cull small groups of
// instances without splitting the batch into dozens of extra draw calls.
function makeBatch(mesh) {
  const cells = new Map();
  const transform = new Matrix4();
  const sphere = new Sphere();
  const bounds = new Box3();
  if (!mesh.boundingSphere) mesh.computeBoundingSphere();
  const { instanceMatrix, instanceColor, count } = mesh;
  for (let i = 0; i < count; i++) {
    mesh.getMatrixAt(i, transform);
    sphere.copy(mesh.geometry.boundingSphere).applyMatrix4(transform.premultiply(mesh.matrixWorld));
    const { x, z } = sphere.center;
    const key = Math.floor(x / 18) + '/' + Math.floor(z / 18);
    if (!cells.has(key)) cells.set(key, { box: new Box3(), ids: [], visible: true });
    const cell = cells.get(key);
    cell.box.union(sphere.getBoundingBox(bounds));
    cell.ids.push(i);
  }
  const matrices = instanceMatrix.clone().setUsage(DynamicDrawUsage);
  const colors = instanceColor?.clone().setUsage(DynamicDrawUsage);
  let drawn = count;

  function select(frustum) {
    let changed = false;
    for (const cell of cells.values()) {
      const visible = !frustum || frustum.intersectsBox(cell.box);
      if (cell.visible !== visible) changed = true;
      cell.visible = visible;
    }
    if (changed) {
      drawn = 0;
      for (const cell of cells.values()) {
        if (!cell.visible) continue;
        for (const i of cell.ids) {
          matrices.copyAt(drawn, instanceMatrix, i);
          if (colors) colors.copyAt(drawn, instanceColor, i);
          drawn++;
        }
      }
      for (const attr of [matrices, colors]) {
        if (!attr || !drawn) continue;
        attr.clearUpdateRanges();
        attr.addUpdateRange(0, drawn * attr.itemSize);
        attr.needsUpdate = true;
      }
    }
    mesh.instanceMatrix = matrices;
    mesh.instanceColor = colors ?? null;
    mesh.count = drawn;
  }
  function restore() {
    mesh.instanceMatrix = instanceMatrix;
    mesh.instanceColor = instanceColor;
    mesh.count = count;
  }
  return { select, restore };
}

export function createSceneryDraw(root, draw) {
  const batches = [];
  const frustum = new Frustum();
  const projection = new Matrix4();
  root.updateWorldMatrix(true, true);
  root.traverse((mesh) => {
    if (!mesh.isInstancedMesh) return;
    const geo = mesh.geometry;
    const triangles = (mesh.count * (geo.index?.count ?? geo.attributes.position.count)) / 3;
    if (triangles > 10000) batches.push(makeBatch(mesh));
  });
  return (scene, camera, moving, refreshShadows) => {
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(
      projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    );
    // Offscreen trees can cast shadows on visible paths. Include all cells
    // when updating the sun map. Picking always uses the original instances.
    try {
      for (const batch of batches) batch.select(refreshShadows ? null : frustum);
      draw(scene, camera, moving);
    } finally {
      for (const batch of batches) batch.restore();
    }
  };
}
