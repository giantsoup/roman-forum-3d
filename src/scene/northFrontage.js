import * as THREE from 'three';

const stone = 0xe1cdb0,
  brick = 0xaa7052,
  shadow = 0x463e37;
const stucco = [0xdba776, 0xe1c398, 0xc88766, 0xd9b796, 0xe6d2af, 0xc99d7e];

// Unit hipped roof, ridge along the long street face.
function roofGeometry() {
  const a = [-0.5, 0, 0.5],
    b = [0.5, 0, 0.5],
    c = [0.5, 0, -0.5],
    d = [-0.5, 0, -0.5];
  const l = [-0.29, 1, 0],
    r = [0.29, 1, 0];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([a, b, r, a, r, l, b, c, r, c, d, l, c, l, r, d, a, l].flat(), 3)
  );
  geo.computeVertexNormals();
  return geo;
}

export function addNorthFrontage(group, height) {
  const boxes = [],
    roofs = [],
    shafts = [],
    panes = [],
    arches = [];
  const tmp = new THREE.Object3D();
  function batch(name, items, geometry) {
    const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshLambertMaterial(), items.length);
    mesh.name = name;
    items.forEach(([x, y, z, w, h, d, yaw, color], i) => {
      tmp.position.set(x, y, z);
      tmp.rotation.y = yaw;
      tmp.scale.set(w, h, d);
      tmp.updateMatrix();
      mesh.setMatrixAt(i, tmp.matrix);
      mesh.setColorAt(i, new THREE.Color(color));
    });
    mesh.receiveShadow = true;
    mesh.castShadow = items !== panes;
    group.add(mesh);
  }

  // Local origin is the foot of the facade. Negative depth goes into the lot.
  function face(x, z, angle = 0) {
    const y = height(x, z),
      s = Math.sin(angle),
      c = Math.cos(angle);
    return (u, v, t, w, h, d, color, items = boxes, turn = 0) =>
      items.push([x + c * u - s * t, y + v, z + s * u + c * t, w, h, d, -angle + turn, color]);
  }

  function house(x, z, endX, endZ, depth, floors, tint) {
    const width = Math.hypot(endX - x, endZ - z);
    const put = face((x + endX) / 2, (z + endZ) / 2, Math.atan2(endZ - z, endX - x));
    const top = 1.36 * floors + 0.42,
      mid = -depth / 2;
    put(0, top / 2 - 0.5, mid, width, top + 1, depth, stucco[tint]);
    put(0, 0.53, mid, width + 0.05, 1.34, depth + 0.05, 0xbda58b);
    put(0, 1.28, mid, width + 0.13, 0.1, depth + 0.13, stone);
    put(0, top - 0.09, mid, width + 0.26, 0.21, depth + 0.26, stone);
    put(
      0,
      top,
      mid,
      width + 0.24,
      depth * 0.17,
      depth + 0.24,
      [0xb26a4b, 0x985844, 0xbd7956][tint % 3],
      roofs
    );
    put(width * 0.31, top + depth * 0.09, mid + 0.35, 0.48, depth * 0.27, 0.48, 0xbc896d);
    put(width * 0.31, top + depth * 0.225, mid + 0.35, 0.62, 0.14, 0.62, stone);
    const bays = Math.max(3, Math.round(width / 1.22));
    for (let i = 0; i < bays; i++) {
      const u = width * ((i + 0.5) / bays - 0.5);
      const entry = i === Math.floor(bays / 2);
      put(u, 0.5, 0.035, entry ? 0.85 : 0.65, 1.06, 0.05, entry ? 0x50382d : shadow);
      if (tint % 2 === 0 && !entry) put(u, 1.07, 0.21, 0.91, 0.09, 0.46, 0x63684e);
      for (let f = 1; f < floors; f++) {
        const v = 0.75 + 1.36 * f;
        put(u, v, 0.015, 0.69, 0.88, 1, stone, panes);
        put(u, v, 0.026, 0.48, 0.77, 1, 0x38403d, panes);
        put(u, v - 0.42, 0.066, 0.8, 0.075, 0.16, stone);
        if ((i + f + tint) % 3) {
          for (const side of [-1, 1]) put(u + side * 0.34, v, 0.048, 0.18, 0.78, 1, 0x596052, panes);
        }
      }
    }
    for (const side of [-1, 1]) {
      for (let f = 1; f < floors; f++) {
        for (let t = 0.8; t < depth - 0.35; t += 1.34)
          put(
            side * (width / 2 + 0.015),
            0.75 + 1.36 * f,
            -t,
            0.47,
            0.74,
            1,
            shadow,
            panes,
            (side * Math.PI) / 2
          );
      }
    }
  }

  // Largo Corrado Ricci and Monti. The diagonal returns leave Via Cavour
  // open, with a second line of roofs behind the narrow street blocks.
  for (const lot of [
    [-1, -52.1, 4.1, -51.3, 4.2, 4, 0],
    [4.3, -51.3, 11, -50.3, 5, 5, 3],
    [11.5, -50.3, 17.4, -50, 4.3, 4, 2],
    [4, -57, 11, -57, 4, 4, 4],
    [11.4, -56.4, 18, -55.4, 4.3, 3, 1],
    [23, -51.6, 31, -49.2, 4.6, 4, 1],
    [32.7, -49.3, 36.8, -50, 3.6, 3, 4],
    [19, -59.1, 26, -56.9, 4.1, 4, 5],
    [27, -56.6, 36, -54.3, 3.6, 4, 2],
    [18.4, -72.1, 23, -70.1, 4.4, 4, 3],
    [23.2, -70, 31, -67.2, 4.2, 5, 0],
    [31.2, -67.1, 39, -64.4, 4.6, 4, 4],
    [39.3, -64.3, 45.6, -62.1, 4.1, 4, 2],
    [24.4, -78.2, 29, -76.2, 4, 4, 2],
    [29.3, -76, 37, -73, 5, 5, 1],
    [37.3, -72.9, 43, -70.4, 3.5, 4, 3],
    [49.7, -62.2, 56.6, -56.8, 4.1, 5, 2],
    [56.8, -56.6, 63, -51.5, 4, 5, 0],
    [63.2, -51.4, 69.6, -46.6, 4.4, 5, 3],
    [73.6, -50, 77.6, -53.6, 4.1, 5, 1],
    [52.8, -67.5, 61.3, -59.6, 4.6, 5, 4],
    [61.6, -59.4, 69.7, -52, 4.5, 5, 1],
    [48.3, -68.9, 55, -75.8, 4.1, 5, 3],
    [55.2, -76, 60, -80.8, 4.7, 5, 4],
    [37.5, -80.5, 44, -74, 4, 4, 1],
    [31, -87, 37.2, -80.8, 4, 4, 2],
    [71.7, -78, 78.9, -71, 4.5, 5, 1],
    [79.2, -70.7, 85.1, -65, 4, 5, 3],
    [75.6, -81.6, 84, -74, 4.4, 4, 0],
    [93.2, -71.2, 99.3, -67.2, 4.2, 4, 4],
    [95.5, -78.5, 103, -73.7, 4.6, 4, 3],
    [-19, -68.3, -12.2, -66.4, 4.7, 4, 2],
    [-12, -66.3, -5.1, -64.5, 4.4, 4, 4],
    [-2.7, -65.4, 2, -66.9, 4, 5, 0],
    [-22, -74, -13, -72, 5, 4, 1],
    [-12.8, -72, -4, -70.4, 5, 5, 3],
    [-2, -71.5, 5, -73, 4, 4, 2],
    [5.6, -73.2, 11, -75.2, 4, 4, 4],
    [-5, -79, 4, -81.4, 4, 4, 1]
  ])
    house(...lot);

  // Travertine station facade below the parapet on Via Nicola Salvi.
  const metro = face(121, -57, -0.095);
  metro(0, 0.15, -1.55, 21, 4.68, 3.1, 0xb9a58d);
  metro(0, 2.49, -1.55, 21.24, 0.19, 3.32, stone);
  metro(0, 2.81, -0.12, 21, 0.52, 0.23, 0xcfbda6);
  metro(0, 3.1, -0.12, 21.2, 0.1, 0.33, stone);
  for (let i = -6; i <= 6; i++) {
    metro(i * 1.53, 0.25, 0.03, 1.31, 3.2, 0.09, Math.abs(i) < 3 ? 0x292725 : 0x716558);
    metro(i * 1.53, 0.21, 0.1, 0.055, 3.2, 0.1, 0x958675);
    metro(i * 1.53, 1.41, 0.1, 1.32, 0.065, 0.09, 0xb0a38f);
    metro(i * 1.53 + 0.76, 0.35, 0.11, 0.19, 3.6, 0.3, stone);
  }
  metro(0, 2.02, 0.35, 8, 0.14, 1.05, stone);
  metro(0, 2.26, 0.72, 7.8, 0.38, 0.14, 0x3c4045);
  // Metro sign's white M on a red square.
  metro(0, 2.53, 0.83, 1.1, 1.1, 0.12, 0xc62826);
  for (const side of [-1, 1]) {
    metro(side * 0.34, 2.53, 0.91, 0.12, 0.74, 0.04, 0xffffff);
    for (let j = 0; j < 5; j++)
      metro(side * (0.28 - j * 0.065), 2.84 - j * 0.09, 0.91, 0.13, 0.16, 0.04, 0xffffff);
  }

  // Imperial fora: low broken taberna walls and open paved courts.
  for (const [x, z, n, angle] of [
    [-82, -66, 7, 0.14],
    [-51, -63, 8, 0.18],
    [-30, -58, 6, 0.16]
  ]) {
    const put = face(x, z, angle);
    for (let i = 0; i < n; i++) {
      const h = 0.43 + ((i * 7) % 5) * 0.16;
      put(i * 2.36, h / 2 - 0.22, 0, 2.3, h + 0.44, 0.49, i % 3 ? brick : 0xb49276);
      put(i * 2.36 - 1, h * 0.35 - 0.22, 1.55, 0.36, h * 0.7 + 0.44, 3.1, 0xb98a68);
      if (i % 3 !== 1) put(i * 2.36, 0.11, 4.2, 1.25, 0.55, 0.75, stone);
    }
  }
  function column(put, u, t, h, r) {
    put(u, 0.1, t, r * 3, 0.65, r * 3, stone);
    put(u, h / 2 + 0.28, t, r, h, r, 0xd1ba9c, shafts);
    put(u, h + 0.32, t, r * 2.8, 0.36, r * 2.8, stone);
  }
  const augustus = face(-33, -69, 0.16);
  augustus(0, 0.3, 0, 12, 1.46, 8, 0xb29980);
  for (let i = -1; i <= 1; i++) column(augustus, i * 1.95, 2.8, 6.1, 0.44);
  augustus(0, 6.91, 2.8, 5.45, 1.05, 1.2, stone);
  for (let i = -3; i <= 3; i++) {
    const h = [4, 6, 7, 6.7, 5.9, 4.2, 3.3][i + 3];
    augustus(i * 2.5, h / 2, -4.4, 2.52, h + 0.6, 1.55, 0x877365);
  }
  const nerva = face(-18, -54.9, 0.13);
  nerva(0, 1.73, -0.44, 5.6, 4.2, 0.92, 0xa4866b);
  for (const i of [-1, 1]) column(nerva, i * 1.36, 0.53, 3.67, 0.32);
  nerva(0, 4.28, 0.5, 4.3, 0.72, 1.17, stone);

  // Curved brick hemicycle of Trajan's Markets and stepped Torre delle Milizie.
  for (let i = -8; i <= 8; i++) {
    const a = i * 0.17;
    const put = face(-63 + 10 * Math.sin(a), -70 - 10 * Math.cos(a), a);
    put(0, 2.24, -2, 2.4, 5.5, 3.9, brick);
    for (let f = 0; f < 2; f++) {
      put(0, 0.82 + f * 2.15, 0.02, 1.05, 1.22, 0.08, shadow);
      put(0, 1.43 + f * 2.15, 0.06, 0.53, 0.53, 1, shadow, arches);
      put(0, 2.04 + f * 2.15, 0, 1.79, 0.14, 0.33, 0xc89570);
    }
    put(0, 5, -2, 2.4, 0.19, 4.2, 0xca966f);
  }
  // Open loggia of the Casa dei Cavalieri di Rodi.
  const loggia = face(-44, -70, 0.17);
  loggia(0, 2.15, -2.4, 8.8, 5.4, 4.8, 0xb08869);
  loggia(0, 5.96, -3.4, 8.8, 2.25, 2.8, 0xd1aa80);
  loggia(0, 4.88, -2.4, 9.05, 0.26, 5, stone);
  for (let i = -3; i <= 3; i++) loggia(i * 1.39, 6, -0.25, 0.12, 2.16, 0.12, stone, shafts);
  loggia(0, 7.1, -2.4, 9.2, 0.26, 5.15, stone);
  loggia(0, 7.22, -2.4, 9.3, 0.99, 5.2, brick, roofs);
  const tower = face(-50, -81, 0.19);
  for (const [v, w, h] of [
    [3.5, 5.4, 8],
    [9.2, 4.52, 3.6],
    [12.1, 3.8, 2.2]
  ]) {
    tower(0, v, 0, w, h, w, 0x996244);
    tower(0, v + h / 2, 0, w + 0.17, 0.19, w + 0.17, brick);
    for (const u of [-0.8, 0.8]) tower(u, v + 0.36, w / 2, 0.28, 0.72, 0.08, shadow);
  }
  const trajan = face(-81, -72);
  column(trajan, 0, 0, 10.7, 0.64);
  trajan(0, 0.64, 0, 2.75, 1.8, 2.75, stone);
  trajan(0, 11.68, 0, 0.36, 1.03, 0.36, 0x526358, shafts);

  batch('North frontage masonry', boxes, new THREE.BoxGeometry());
  batch('Monti shutters and windows', panes, new THREE.PlaneGeometry());
  batch('Monti tile roofs', roofs, roofGeometry());
  batch('Market arches', arches, new THREE.CircleGeometry(1, 10, 0, Math.PI));
  batch('Imperial forum columns', shafts, new THREE.CylinderGeometry(0.91, 1, 1, 12));
}
