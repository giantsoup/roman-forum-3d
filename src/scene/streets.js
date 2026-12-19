import * as THREE from 'three';
import { approach, clivusApproach, palatinePath } from '../data/site.js';
import { streets } from '../data/streets.js';

// One set of sampled curves drives the surface, street furniture and setbacks.
// The raster is generated locally. It has the same UVs as the heightfield,
// so streets meet cleanly at junctions and cannot float or clip into hills.
function sample(points) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  return curve.getSpacedPoints(Math.ceil(curve.getLength() * 1.5)).map(({ x, z }) => [x, z]);
}
const routes = Object.entries(streets).map(([name, r]) => ({ name, ...r, line: sample(r.points) }));
const carriageways = routes.filter((r) => r.name !== 'promenade');
const walk = routes.find((r) => r.name === 'promenade').line;

export function nearStreet(x, z, radius = 0) {
  for (const { width, walk, line } of routes) {
    const limit = (width / 2 + walk + radius) ** 2;
    for (let i = 0; i < line.length; i++) {
      const p = line[i];
      if ((x - p[0]) ** 2 + (z - p[1]) ** 2 < limit) return true;
    }
  }
  return false;
}

// Positive offsets are to the right, in map coordinates.
function along(line, index, offset = 0) {
  const a = line[Math.max(index - 1, 0)],
    b = line[Math.min(index + 1, line.length - 1)];
  const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return [line[index][0] - Math.sin(angle) * offset, line[index][1] + Math.cos(angle) * offset, angle];
}

export function streetTexture(sizeX, sizeZ, centerX, centerZ, treeBases = []) {
  const canvas = document.createElement('canvas');
  const density = 8;
  canvas.width = sizeX * density;
  canvas.height = sizeZ * density;
  const ctx = canvas.getContext('2d');
  ctx.scale(density, density);
  ctx.translate(sizeX / 2 - centerX, sizeZ / 2 - centerZ);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  function trace(points) {
    ctx.beginPath();
    for (const [x, z] of points) ctx.lineTo(x, z);
  }
  function stroke(line, w, c, offset = 0, dash = []) {
    trace(offset ? line.map((_, i) => along(line, i, offset)) : line);
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.setLineDash(dash);
    ctx.stroke();
  }
  function area(color, points) {
    trace(points);
    ctx.fillStyle = color;
    ctx.fill();
  }
  // Darken the soil under each crown once, beneath paths and paved streets.
  for (const [x, z, radius] of treeBases) {
    const shade = ctx.createRadialGradient(x, z, 0, x, z, radius);
    shade.addColorStop(0, '#49371dbc');
    shade.addColorStop(0.4, '#39382260');
    shade.addColorStop(1, '#39382200');
    ctx.fillStyle = shade;
    ctx.fillRect(x - radius, z - radius, 2 * radius, 2 * radius);
  }

  // Only show the signed approaches on the slope, without a terrace shortcut.
  const paths = [
    approach.slice(-3),
    palatinePath,
    clivusApproach,
    [
      [-11, 15],
      [3, 14],
      [24, 13],
      [39, 9],
      [42, 5]
    ],
    [
      [43, 16],
      [46, 31],
      [48, 42],
      [58, 44],
      [71, 42],
      [81, 36],
      [86, 21],
      [84, 8],
      [68, 6],
      [48, 6]
    ],
    [
      [43, 21],
      [44, 35],
      [47, 45]
    ],
    [
      [4, 30],
      [-8, 31],
      [-7, 44],
      [7, 45],
      [13, 39]
    ],
    [
      [4, 31],
      [4, 44],
      [3, 52],
      [14, 54],
      [19, 43]
    ],
    [
      [18, 42],
      [19, 54],
      [19, 70],
      [21, 82],
      [29, 91]
    ],
    [
      [58, 13],
      [72, 13],
      [72, 33],
      [53, 33],
      [53, 13],
      [58, 13]
    ],
    [
      [48, 43],
      [64, 41],
      [72, 33]
    ],
    [
      [-55, 0],
      [-43, -1.5],
      [-30, -2],
      [-19, -1],
      [-18, -6]
    ],
    [
      [-29, -14],
      [-29, -5],
      [-31, -1]
    ]
  ].map(sample);
  // Wear fades out into the turf. Paint each band across all paths so
  // their junctions stay continuous, including at the garden forks.
  for (const [width, tone] of [
    [2.06, '#96794742'],
    [1.76, '#ae885989'],
    [1.48, '#c59f70da'],
    [1.17, '#d9b989db']
  ]) {
    for (const path of paths) stroke(path, width, tone);
  }
  // Blocks and excavations on the far side of the park.
  area('#aa967d99', [
    [-127, 0],
    [-100, -73],
    [80, -90],
    [86, -47],
    [65, -37],
    [-64, -44],
    [-80, -14],
    [-70, 38],
    [-60, 19],
    [-33, 20],
    [-31, 68],
    [-16, 108],
    [-23, 141],
    [-53, 140],
    [-110, 73]
  ]);
  // Paths radiating from the circular clearing on the Caelian slope.
  area('#839050', [
    [131, 22],
    [144, 19],
    [150, 49],
    [147, 65],
    [138, 65]
  ]);
  stroke(
    [
      [132, 23],
      [144, 53],
      [145, 65]
    ],
    0.68,
    '#decdb2'
  );
  for (const [x, z] of [
    [132.6, 31],
    [134.5, 37],
    [136, 43],
    [138, 55]
  ])
    stroke(
      [
        [x, z],
        [x + 10, z - 3.8]
      ],
      0.56,
      '#decdb2'
    );
  ctx.beginPath();
  ctx.arc(144, 53, 2.4, 0, Math.PI * 2);
  ctx.fillStyle = '#ddceb7';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(144, 53, 1.86, 0, Math.PI * 2);
  ctx.fillStyle = '#988c76';
  ctx.fill();
  // Colosseum stone apron and the pedestrian fan either side of Constantine.
  ctx.beginPath();
  ctx.ellipse(115, -28, 32.2, 24.7, -0.15, 0, Math.PI * 2);
  ctx.fillStyle = '#c9bbab';
  ctx.fill();
  area('#998e82', [
    [78, -38],
    [102, -46],
    [111, -16],
    [119, -2],
    [102, 3],
    [102.5, 32],
    [99, 32],
    [85, 2],
    [80, -22]
  ]);
  area('#788e48', [
    [82, -28],
    [88.8, -30],
    [96.4, -4.7],
    [86.6, -1.6]
  ]);
  area('#657e42', [
    [100, 4],
    [115, 0.3],
    [105, 15],
    [103.2, 25],
    [99.3, 12]
  ]);
  area('#768e44', [
    [88, 4],
    [94, 6],
    [100, 28],
    [96, 31]
  ]);
  stroke(
    [
      [82, -28],
      [87, -29],
      [94, -7]
    ],
    0.57,
    '#b4b489'
  );
  stroke(
    [
      [100, 15],
      [104, 6],
      [112, 2]
    ],
    0.61,
    '#ccb99e'
  );
  stroke(
    [
      [98.5, 58],
      [109, 54.8]
    ],
    4.5,
    '#cfb998'
  );
  // Cream pavements, thin dark gutters and asphalt. Paint each layer across
  // the network before the next to leave the joining streets open.
  for (const { width, walk, line } of carriageways) {
    stroke(line, width + 2 * walk + 0.14, '#877c70');
    stroke(line, width + 2 * walk, '#c2b5a3');
  }
  for (const { width, line } of carriageways) stroke(line, width + 0.28, '#6f6862');
  for (const { name, width, line } of carriageways)
    stroke(line, width, name === 'teodoro' || width < 1.9 ? '#8b8277' : '#716d6b');
  ctx.lineCap = 'butt';
  for (const { name, line, width } of carriageways) {
    if (width < 2.5) continue;
    const interior = line.slice(5, -5);
    stroke(interior, 0.108, '#e5decc', 0, [1.18, 1.55]);
    if (width >= 3 || name === 'gregorio') {
      for (const s of [-1, 1]) stroke(interior, 0.086, '#dcd3bc', s * (width / 2 - 0.19));
    }
  }
  // Pale pedestrian and cycling strip, parallel to the darker carriageway.
  const cycle = walk.filter(([, z]) => z >= 31);
  stroke(walk, 2.36, '#a19888');
  stroke(cycle, 2.55, '#d7c3a6');
  stroke(cycle, 1.06, '#b89e7b', -0.26);
  for (const s of [-0.82, 0.3]) stroke(cycle, 0.095, '#fffaee', s);
  stroke(cycle, 0.088, '#fffaee', -0.26, [0.79, 0.81]);
  const south = carriageways.find((r) => r.name === 'cerchi').line;
  stroke(south.slice(5, -6), 0.86, '#d2b997', 1.81);
  // Crossings perpendicular to the carriageway, at the entrances and forks.
  for (const [name, stops] of [
    ['gregorio', [35, 54]],
    ['celioVibenna', [-3, 27]],
    ['fori', [-16, 56, 87]],
    ['cerchi', [-11, 122]],
    ['annibaldi', [-56]],
    ['petroselli', [72, 107]]
  ]) {
    const { width, line } = carriageways.find((r) => r.name === name);
    const axis = name === 'fori' || name === 'cerchi' ? 0 : 1;
    for (const value of stops) {
      const i = line.findIndex((p) => p[axis] >= value);
      if (i < 0) continue;
      const [x, z, angle] = along(line, i);
      ctx.save();
      ctx.translate(x, z);
      ctx.rotate(angle);
      ctx.fillStyle = '#f1ecdc';
      for (let j = -width / 2 + 0.1; j < width / 2 - 0.1; j += 0.31) ctx.fillRect(-0.46, j, 0.92, 0.15);
      ctx.restore();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// Sightline cues at eye level. Use a single instanced batch for the parapets,
// ironwork and lamps, and leave gaps at the paths into the excavations.
export function addStreetDetails(group, height) {
  const parts = [];
  const iron = 0x343532,
    stone = 0xc9b191,
    brick = 0x97573d;
  function part(x, y, z, w, h, d, yaw, color) {
    parts.push([x, y, z, w, h, d, yaw, color]);
  }
  function barrier(path, high) {
    const points = sample(path);
    for (let i = 1; i < points.length; i++) {
      const [a, b] = points[i - 1],
        [c, d] = points[i];
      const x = (a + c) / 2,
        z = (b + d) / 2;
      const yaw = -Math.atan2(d - b, c - a),
        len = Math.hypot(c - a, d - b);
      const y = height(x, z),
        rise = high ? 0.66 : 0.34;
      const embed = Math.abs(height(a, b) - height(c, d)) + 0.25;
      part(x, y + (rise - embed) / 2, z, len + 0.025, rise + embed, 0.29, yaw, high ? brick : stone);
      part(x, y + rise, z, len + 0.03, 0.1, 0.37, yaw, stone);
      part(x, y + rise + 0.49, z, len + 0.025, 0.047, 0.063, yaw, iron);
      for (const t of [0, 0.5]) {
        part(a + (c - a) * t, y + rise + 0.25, b + (d - b) * t, 0.045, 0.54, 0.045, yaw, iron);
      }
    }
  }
  barrier(
    [
      [98.8, 33],
      [102, 43],
      [105.3, 53.6],
      [100.2, 54.8]
    ],
    true
  );
  barrier(
    [
      [101.9, 59.6],
      [107.7, 59.1],
      [114.4, 81],
      [119, 97],
      [124, 115]
    ],
    true
  );
  barrier(
    [
      [101, 4],
      [111, 1],
      [120, -3]
    ],
    false
  );
  barrier(
    [
      [-27, 33],
      [-26.6, 52],
      [-25.9, 67],
      [-17, 91]
    ],
    true
  );
  barrier(
    [
      [-17, 106],
      [10, 109.9],
      [44, 113.6],
      [76, 115.9],
      [105, 118]
    ],
    false
  );
  barrier(
    [
      [-59, -49],
      [-43, -46],
      [-27, -44]
    ],
    false
  );
  barrier(
    [
      [-20, -43.2],
      [3, -40.4],
      [34, -36.6],
      [56, -33.8]
    ],
    false
  );
  barrier(
    [
      [62, -33],
      [72, -32.5],
      [78, -34]
    ],
    false
  );
  function lamp(x, z, yaw) {
    const y = height(x, z);
    part(x, y + 0.24, z, 0.24, 0.61, 0.24, yaw, iron);
    part(x, y + 1.77, z, 0.082, 2.7, 0.082, yaw, iron);
    part(x, y + 2.92, z, 1.09, 0.068, 0.075, yaw, iron);
    for (const sign of [-1, 1]) {
      const u = x + sign * 0.49 * Math.cos(yaw),
        v = z - sign * 0.49 * Math.sin(yaw);
      part(u, y + 2.79, v, 0.17, 0.23, 0.17, yaw, 0xf2e0af);
      part(u, y + 2.91, v, 0.26, 0.1, 0.26, yaw, iron);
    }
  }
  for (const { name, line, width } of carriageways) {
    if (!['gregorio', 'fori', 'cerchi', 'celioVibenna', 'teodoro'].includes(name)) continue;
    for (let i = 7; i < line.length - 6; i += 14) {
      const [x, z, a] = along(line, i, width / 2 + 0.35);
      if (x < -90 || x > 151 || (name === 'fori' && x > 80 && x < 107)) continue;
      if (name === 'gregorio' && z > 50 && z < 58) continue;
      lamp(x, z, -a - Math.PI / 2);
    }
  }
  // Marble street-name plaques, deliberately small enough to stay on their posts.
  function plaque(name, x, z, yaw) {
    if (typeof document === 'undefined') return;
    const panel = document.createElement('canvas');
    panel.width = 512;
    panel.height = 108;
    const ctx = panel.getContext('2d');
    ctx.fillStyle = '#f5e9d6';
    ctx.fillRect(0, 0, 512, 108);
    ctx.strokeStyle = ctx.fillStyle = '#473c32';
    ctx.lineWidth = 4;
    ctx.strokeRect(7, 7, 498, 94);
    ctx.textAlign = 'center';
    ctx.font = 'bold 39px Georgia,serif';
    ctx.fillText(name, 256, 67, 466);
    const map = new THREE.CanvasTexture(panel);
    map.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(3, 0.63, 0.09), new THREE.MeshLambertMaterial({ map }));
    const y = height(x, z);
    mesh.position.set(x, y + 1.94, z);
    mesh.rotation.y = yaw;
    part(x, y + 0.78, z, 0.09, 1.76, 0.09, yaw, iron);
    group.add(mesh);
  }
  plaque('VIA DI SAN GREGORIO', 103.35, 51.3, 1.25);
  plaque('VIA DEI CERCHI', -9, 107.6, -0.1);
  plaque('VIA DI SAN TEODORO', -29.7, 36, -1.57);
  plaque('VIA DEI FORI IMPERIALI', -19, -43.4, Math.PI - 0.12);
  plaque('VIA CELIO VIBENNA', 119.2, -1.1, 0.55);
  const mesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(),
    new THREE.MeshLambertMaterial(),
    parts.length
  );
  const dummy = new THREE.Object3D();
  parts.forEach(([x, y, z, w, h, d, angle, tint], i) => {
    dummy.position.set(x, y, z);
    dummy.scale.set(w, h, d);
    dummy.rotation.y = angle;
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, new THREE.Color(tint));
  });
  mesh.name = 'Perimeter walls, lamps and railings';
  mesh.receiveShadow = mesh.castShadow = true;
  group.add(mesh);
}
