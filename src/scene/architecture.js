import * as THREE from 'three';

export function block(parent, mat, x, y, z, w, h, d) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

// Build the edge as a continuous scalloped contour. Holes touching an
// exterior edge can leave spurious triangles in an extruded shape.
export function arcade(width, height, depth, count, mat, opening = 0.78, spring = 0.57) {
  const shape = new THREE.Shape();
  const span = width / count;
  const radius = Math.min((span * opening) / 2, height * (0.95 - spring));
  shape.moveTo(-width / 2, 0);
  for (let i = 0; i < count; i++) {
    const center = -width / 2 + (i + 0.5) * span;
    shape.lineTo(center - radius, 0);
    shape.lineTo(center - radius, height * spring);
    shape.absarc(center, height * spring, radius, Math.PI, 0, true);
    shape.lineTo(center + radius, 0);
  }
  shape.lineTo(width / 2, 0);
  shape.lineTo(width / 2, height);
  shape.lineTo(-width / 2, height);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth, curveSegments: 6, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 14, uv.getY(i) / 14);
  return new THREE.Mesh(geo, mat);
}

// Sweep a stone moulding around an arch or ellipse. The profile is ordered
// from the intrados outwards for arches, up the outside for horizontal rings.
function sweep(parent, mat, segments, profile, point) {
  const positions = [],
    uv = [],
    indices = [];
  const stride = profile.length;
  for (let i = 0; i <= segments; i++) {
    for (let j = 0; j < stride; j++) {
      const [x, y, z] = point(i / segments, ...profile[j]);
      positions.push(x, y, z);
      uv.push((x + z * 0.42) / 12, (y + z * 0.73) / 12);
      if (i && j) {
        const p = i * stride + j;
        indices.push(p - stride - 1, p - stride, p, p - stride - 1, p, p - 1);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  const flat = geo.toNonIndexed();
  flat.computeVertexNormals();
  const mesh = new THREE.Mesh(flat, mat);
  parent.add(mesh);
  return mesh;
}

function archivolt(parent, mat, x, y, z, profile, segments = 24, start = 0, end = Math.PI) {
  return sweep(parent, mat, segments, profile, (t, r, d) => {
    const a = start + t * (end - start);
    return [x + r * Math.cos(a), y + r * Math.sin(a), z + d];
  });
}

function frame(parent, x, y, z, angle = 0) {
  const local = new THREE.Group();
  local.position.set(x, y, z);
  local.rotation.y = angle;
  parent.add(local);
  return local;
}

export function amphitheatre(group, ancient, mats) {
  const stone = mats.now.travertine,
    shadow = mats.now.travertineDark;
  const restored = mats.ancient.travertine;
  const n = 48,
    arc = (2 * Math.PI) / n;
  const ring = (i) => new THREE.Vector3(20 * Math.cos(i * arc), 0, 16 * Math.sin(i * arc));
  const oval = (parent, mat, profile) =>
    sweep(parent, mat, n, profile, (t, r, y) => [
      20 * r * Math.cos(t * Math.PI * 2),
      y,
      16 * r * Math.sin(t * Math.PI * 2)
    ]);

  // A second, recessed arcade remains visible where the facade has fallen.
  // The broad ledges between walls are the floors of the ambulatories.
  for (const y of [0, 3.6, 7.2]) {
    oval(group, shadow, [
      [0.976, y - 0.22],
      [0.976, y + 0.05],
      [0.84, y + 0.05],
      [0.84, y - 0.22]
    ]);
  }
  const bay = arcade(1, 1.55, 1, 1, stone, 0.69, 0.58);
  const inner = arcade(1, 1.55, 1, 1, shadow, 0.62, 0.58);
  for (let i = 0; i < n; i++) {
    const start = ring(i),
      end = ring(i + 1);
    const middle = start.clone().lerp(end, 0.5);
    const angle = Math.atan2(end.z - start.z, start.x - end.x);
    const width = start.distanceTo(end);
    const edge = Math.min(i, n / 2 - 1 - i);
    const surviving = i >= n / 2 ? 4 : edge < 1 ? 3 : edge < 3 ? 2 : edge < 5 ? 1 : 0;
    for (let level = 0; level < 3; level++) {
      const y = level * 3.6;
      if (level < 2) {
        const gallery = inner.clone();
        gallery.scale.set(width * 0.871 + 0.08, 3.6 / 1.55, 0.83);
        gallery.rotation.y = angle;
        gallery.position.copy(middle).multiplyScalar(0.871);
        gallery.position.y = y;
        group.add(gallery);
      }
      const present = level < surviving;
      const mat = present ? stone : restored;
      const local = frame(present ? group : ancient, middle.x, y, middle.z, angle);
      const wall = bay.clone();
      wall.material = mat;
      wall.scale.set(width + 0.1, 3.6 / 1.55, 1.03);
      local.add(wall);
      const r = (width + 0.1) * 0.345;
      const rise = (0.345 * 3.6) / 1.55;
      const moulding = archivolt(
        local,
        mat,
        0,
        0,
        0.51,
        [
          [r, 0],
          [r, 0.086],
          [r + 0.123, 0.086],
          [r + 0.123, 0]
        ],
        8
      );
      moulding.scale.y = rise / r;
      moulding.position.y = 2.088;
      block(local, mat, 0, 2.12 + rise, 0.595, 0.18, 0.265, 0.205);
      // Engaged shafts sit on the joints between bays.
      const x = width / 2;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.175, 2.64, 8, 1, true), mat);
      shaft.position.set(x, 1.61, 0.565);
      local.add(shaft);
      block(local, mat, x, 0.17, 0.53, 0.436, 0.34, 0.48);
      block(local, mat, x, 2.97, 0.53, 0.48, 0.22, 0.5);
      block(local, present ? shadow : mat, 0, 3.22, 0, width + 0.13, 0.21, 1.24);
      block(local, mat, 0, 3.49, 0, width + 0.154, 0.22, 1.56);
    }

    const full = surviving === 4;
    const mat = full ? stone : restored;
    const attic = frame(full ? group : ancient, middle.x, 10.8, middle.z, angle);
    if (i % 2 === 0) {
      for (const side of [-1, 1]) {
        block(attic, mat, (side * (width + 0.81)) / 4, 1.35, 0, (width - 0.59) / 2, 2.7, 1.01);
      }
      block(attic, mat, 0, 0.43, 0, 0.7, 0.86, 1.01);
      block(attic, mat, 0, 2.32, 0, 0.7, 0.76, 1.01);
      block(attic, mat, 0, 0.84, 0.51, 1.02, 0.14, 0.25);
    } else {
      block(attic, mat, 0, 1.35, 0, width + 0.11, 2.7, 1.01);
    }
    block(attic, mat, width / 2, 1.36, 0.506, 0.32, 2.68, 0.25);
    block(attic, mat, 0, 2.73, 0, width + 0.15, 0.28, 1.63);
    // Paired corbels below the velarium poles.
    for (const side of [-1, 1]) block(attic, mat, side * width * 0.31, 2.28, 0.61, 0.21, 0.26, 0.38);
    block(ancient, restored, start.x, 14.74, start.z, 0.094, 3.05, 0.094);
  }

  // Horizontal treads and vertical risers leave a deep retaining wall around
  // the arena. Radial stairs divide the cavea into wedges.
  const seating = [
    [0.85, 6.96],
    [0.83, 6.96]
  ];
  for (let i = 11; i >= 0; i--) {
    const r = 0.44 + i * 0.0325,
      y = 1.68 + i * 0.44;
    seating.push([r + 0.0325, y], [r, y]);
  }
  seating.push([0.44, 0]);
  oval(group, shadow, seating);
  oval(group, stone, [
    [0.447, 1.68],
    [0.447, 1.93],
    [0.433, 1.93],
    [0.433, 1.62]
  ]);
  for (let i = 0; i < n; i += 3) {
    const p = ring(i);
    const stairs = frame(group, 0, 0, 0, Math.atan2(p.x, p.z));
    for (let j = 0; j < 12; j++) {
      block(
        stairs,
        stone,
        0,
        1.54 + j * 0.44,
        (0.45625 + j * 0.0325) * p.length(),
        0.48,
        0.42,
        0.0325 * p.length()
      );
    }
    const entrance = frame(stairs, 0, 4.82, 0.7 * p.length());
    const passage = arcade(1.48, 1.72, 1.17, 1, stone, 0.72, 0.56);
    entrance.add(passage);
    block(entrance, mats.now.graniteGrey, 0, 0.62, 0.27, 1.1, 1.24, 0.08);
  }

  // Exposed hypogeum with a central service corridor and cross partitions.
  const floor = (layer, mat, top) => {
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.28, n), mat);
    disk.scale.set(8.8, 1, 7.04);
    disk.position.y = top - 0.14;
    layer.add(disk);
  };
  floor(group, mats.now.concreteCore, 0.48);
  floor(ancient, restored, 1.55);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      const z = 0.83 + 1.26 * j,
        half = 8.65 * Math.sqrt(1 - (z / 7) ** 2);
      block(group, mats.now.brickDark, 0, 0.88, side * z, half * 2, 0.85, 0.24);
      for (let k = -3; k <= 3; k++) {
        if (Math.abs(k * 2.06) + 0.45 < half - 1.05) {
          block(group, shadow, k * 2.06 + 0.4, 0.91, side * (z + 0.63), 0.22, 0.89, 1.24);
        }
      }
    }
  }
}

// The local +Z axis points down into the passage. A raised lip and sloping
// inner reveal surround each recessed stone panel.
function coffers(parent, trim, shade, x, y, radius, z, depth, rows, cols, sides) {
  const pitch = depth / cols;
  const size = Math.min((radius * Math.PI) / rows, pitch) * 0.475;
  const lip = size / Math.cos(Math.PI / sides);
  for (let row = 0; row < rows; row++) {
    const angle = ((row + 0.5) * Math.PI) / rows;
    for (let j = 0; j < cols; j++) {
      const tile = frame(
        parent,
        x + radius * Math.cos(angle),
        y + radius * Math.sin(angle),
        z - pitch * (j + 0.5)
      );
      tile.rotation.order = 'ZXY';
      tile.rotation.z = angle + Math.PI / 2;
      tile.rotation.x = -Math.PI / 2;
      const phase = Math.PI / sides;
      archivolt(
        tile,
        trim,
        0,
        0,
        0,
        [
          [lip * 0.65, 0],
          [lip * 0.8, size * 0.22],
          [lip, size * 0.22],
          [lip, -size * 0.18]
        ],
        sides,
        phase,
        phase + 2 * Math.PI
      );
      const inset = new THREE.Mesh(new THREE.CircleGeometry(lip * 0.67, sides, phase), shade);
      tile.add(inset);
    }
  }
}

function archStones(parent, mat, x, y, z, r, width, count, depth) {
  for (let i = 0; i < count; i++) {
    const key = i === (count - 1) / 2;
    const outer = r + width * (key ? 1.3 : 1);
    const face = depth * (key ? 1.65 : 1);
    const a = Math.PI / count;
    const left = (i + 0.025) * a,
      right = (i + 0.975) * a;
    const wedge = new THREE.Shape();
    wedge.moveTo(r * Math.cos(left), r * Math.sin(left));
    wedge.lineTo(outer * Math.cos(left), outer * Math.sin(left));
    wedge.lineTo(outer * Math.cos(right), outer * Math.sin(right));
    wedge.lineTo(r * Math.cos(right), r * Math.sin(right));
    wedge.closePath();
    const geo = new THREE.ExtrudeGeometry(wedge, { depth: face, bevelEnabled: false });
    const uv = geo.attributes.uv;
    for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) / 14, uv.getY(j) / 14);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    parent.add(mesh);
  }
}

export function basilicaVaults(group, mats) {
  const { brick, brickDark: shade, concreteCore: trim } = mats.now;
  const vault = arcade(24, 13, 6.2, 3, brick, 0.86, 0.63);
  vault.position.set(0, 1.2, -3.6);
  group.add(vault);
  for (const x of [-8, 0, 8]) {
    coffers(group, trim, shade, x, 9.39, 3.37, -0.56, 5.94, 9, 5, 8);
    archStones(group, shade, x, 9.39, -0.505, 3.44, 0.46, 29, 0.2);
    archivolt(
      group,
      trim,
      x,
      9.39,
      -0.51,
      [
        [3.41, 0],
        [3.41, 0.25],
        [3.52, 0.25],
        [3.54, 0]
      ],
      36
    );
    archivolt(
      group,
      brick,
      x,
      9.39,
      -0.51,
      [
        [3.94, 0],
        [3.94, 0.14],
        [4.02, 0.14],
        [4.02, 0]
      ],
      36
    );
    if (x !== 0) {
      for (const y of [1.2, 5.95]) {
        const windows = arcade(8, 4.75, 0.75, 3, shade, 0.65, 0.62);
        windows.position.set(x, y, -6.9);
        group.add(windows);
        for (const dx of [-8 / 3, 0, 8 / 3]) {
          archivolt(
            group,
            brick,
            x + dx,
            y + 2.945,
            -6.54,
            [
              [0.865, 0],
              [0.865, 0.15],
              [1.06, 0.15],
              [1.06, 0]
            ],
            12
          );
          block(group, trim, x + dx, y + 0.17, -6.5, 2.04, 0.25, 0.37);
        }
      }
      block(group, shade, x, 12.4, -6.9, 8, 3.4, 0.75);
      block(group, brick, x, 5.94, -6.53, 7.72, 0.26, 0.38);
    } else {
      // Thick semicircular exedra with inward and outward facing masonry.
      const apse = (mat, profile) =>
        sweep(group, mat, 24, profile, (t, r, h) => [
          -r * Math.cos(t * Math.PI),
          h,
          -6.5 - r * Math.sin(t * Math.PI)
        ]);
      const dais = new THREE.Mesh(
        new THREE.CylinderGeometry(3.74, 3.74, 1.42, 24, 1, false, Math.PI / 2, Math.PI),
        trim
      );
      dais.position.set(0, 0.71, -6.5);
      group.add(dais);
      apse(shade, [
        [4.02, 0],
        [4.02, 11.72],
        [3.65, 11.72],
        [3.65, 1.2]
      ]);
      apse(trim, [
        [3.68, 9.66],
        [3.39, 9.66],
        [3.39, 9.32],
        [3.68, 9.32]
      ]);
      apse(brick, [
        [3.68, 2.19],
        [3.33, 2.19],
        [3.33, 1.33],
        [3.68, 1.33]
      ]);
      block(group, shade, 0, 12.9, -6.9, 8, 2.5, 0.8);
      for (let i = -3; i <= 3; i++) {
        const a = i * 0.46;
        const pier = frame(group, 3.5 * Math.sin(a), 0, -6.5 - 3.5 * Math.cos(a), -a);
        block(pier, brick, 0, 5.75, 0, 0.45, 7.15, 0.45);
        block(pier, trim, 0, 9.15, 0, 0.7, 0.36, 0.68);
        block(pier, trim, 0, 2.38, 0, 0.64, 0.38, 0.63);
      }
    }
  }
  for (const x of [-11.6, -4, 4, 11.6]) {
    block(group, shade, x, 5.28, -0.38, 1, 8.2, 0.59);
    block(group, brick, x, 5.18, -0.08, 0.73, 7.74, 0.28);
    block(group, trim, x, 1.75, -0.28, 1.36, 0.78, 1.02);
    block(group, trim, x, 9.36, -0.38, 1.38, 0.34, 1.06);
    block(group, shade, x, 9.07, -0.38, 1.18, 0.24, 0.91);
    for (const y of [3.2, 5.86, 8.52]) block(group, brick, x, y, -0.32, 1.05, 0.13, 0.86);
  }
  block(group, shade, 0, 14.4, -3.6, 24.3, 0.46, 6.55);
  block(group, brick, 0, 14.09, -0.48, 24.16, 0.22, 0.63);
  // Broken parapet above the three crowns.
  for (let i = 0; i < 27; i++) {
    const h = 0.18 + 0.52 * Math.pow(Math.sin(i * 0.64 + 0.6), 2) + 0.21 * Math.sin(i * 7.1);
    block(group, i % 4 === 0 ? trim : brick, (i - 13) * 0.883, 14.62 + h / 2, -2.4, 0.87, h, 3.8);
  }
}

// Draw letters into a tiny local texture so the inscriptions remain legible
// when zoomed in, without loading fonts or extruding individual glyphs.
export function inscription(parent, lines, width, height, y, z) {
  if (typeof document === 'undefined') return; // Geometry-only checks have no canvas.
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = Math.max(72, Math.round((768 * height) / width));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f6eedb';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lineHeight = canvas.height / (lines.length + 0.38);
  ctx.font = 'bold ' + Math.round(lineHeight * 0.86) + 'px Georgia, serif';
  ctx.fillStyle = '#6a5441';
  lines.forEach((line, i) => ctx.fillText(line, 384, lineHeight * (i + 0.72), 708));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshLambertMaterial({ map: texture })
  );
  panel.position.set(0, y, z);
  if (z < 0) panel.rotation.y = Math.PI;
  parent.add(panel);
}

// Faceted, shallow stone carving. Keep all relief faces in local +Z so
// the same sculpture can be mounted on either facade or inside the vault.
const stoneOval = new THREE.IcosahedronGeometry(1, 1);
function boss(parent, mat, x, y, z, w, h, d, angle = 0) {
  const mesh = new THREE.Mesh(stoneOval, mat);
  mesh.position.set(x, y, z);
  mesh.scale.set(w, h, d);
  mesh.rotation.z = angle;
  parent.add(mesh);
}

function figure(parent, mat, x, y, size, pose = 0) {
  const body = frame(parent, x, y, 0);
  body.scale.setScalar(size);
  const stride = pose * 0.041;
  for (const side of [-1, 1]) {
    boss(body, mat, side * (0.08 + stride), 0.205, 0.048, 0.067, 0.245, 0.087, -side * stride * 2);
    boss(body, mat, side * (0.08 + stride * 1.42) + pose * 0.024, 0.03, 0.081, 0.078, 0.04, 0.079);
    boss(body, mat, side * 0.163, 0.615, 0.05, 0.075, 0.215, 0.089, side * 0.38 + pose * 0.57);
  }
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.197, 0.31, 10), mat);
  robe.position.set(0, 0.44, 0.044);
  robe.scale.z = 0.54;
  body.add(robe);
  boss(body, mat, 0, 0.662, 0.053, 0.183, 0.216, 0.124);
  for (const s of [-1, 0, 1]) boss(body, mat, s * 0.084, 0.439, 0.118, 0.03, 0.155, 0.046, s * 0.19);
  boss(body, mat, 0, 0.566, 0.144, 0.144, 0.024, 0.042);
  boss(body, mat, 0.021 * pose, 0.916, 0.08, 0.097, 0.128, 0.112);
  boss(body, mat, 0.021 * pose, 0.988, 0.06, 0.118, 0.094, 0.128);
  boss(body, mat, 0.021 * pose, 0.958, 0.115, 0.126, 0.024, 0.098);
  boss(body, mat, 0.043 * pose, 0.9, 0.18, 0.024, 0.04, 0.024, -pose * 0.18);
  boss(body, mat, 0.012, 0.695, 0.158, 0.17, 0.027, 0.045, 0.63 * pose);
  return body;
}

function border(parent, mat, x, y, z, w, h, size) {
  for (const side of [-1, 1]) {
    block(parent, mat, x, y + (side * (h - size)) / 2, z, w, size, size * 1.6);
    block(parent, mat, x + (side * (w - size)) / 2, y, z, size, h - size * 2, size * 1.6);
  }
}

function procession(parent, mat, trim, w, h, menorah = false) {
  block(parent, trim, 0, 0, 0.029, w, h, 0.066);
  border(parent, mat, 0, 0, 0.083, w, h, 0.067);
  for (let i = -2; i <= 2; i++) {
    const x = i * w * 0.17,
      base = -h * 0.425;
    const size = h * (menorah ? 0.45 : 0.56 + 0.09 * Math.cos(i * 2));
    const soldier = figure(parent, mat, x, base, size, i % 2 ? 1 : -1);
    soldier.position.z = 0.062;
    if (!menorah && i % 2) {
      block(soldier, mat, 0.24, 0.69, 0.09, 0.035, 1.31, 0.04).rotation.z = -0.13;
      boss(soldier, trim, -0.12, 0.49, 0.19, 0.186, 0.275, 0.089);
    }
  }
  if (menorah) {
    block(parent, mat, 0, 0.044, 0.15, w * 0.78, 0.07, 0.105);
    block(parent, mat, 0, h * 0.235, 0.148, 0.052, h * 0.38, 0.073);
    for (let j = 1; j <= 3; j++) {
      const r = j * h * 0.091;
      archivolt(
        parent,
        mat,
        0,
        0.392 * h,
        0.106,
        [
          [r - 0.022, 0],
          [r - 0.022, 0.07],
          [r + 0.022, 0.07],
          [r + 0.022, 0]
        ],
        10,
        Math.PI,
        2 * Math.PI
      );
    }
  }
}

function tondo(parent, mat, trim, x, y, pose) {
  const panel = frame(parent, x, y, 0);
  archivolt(
    panel,
    mat,
    0,
    0,
    0,
    [
      [0.36, 0],
      [0.36, 0.11],
      [0.43, 0.11],
      [0.456, 0]
    ],
    16,
    0,
    2 * Math.PI
  );
  const field = new THREE.Mesh(new THREE.CircleGeometry(0.38, 16), trim);
  field.position.z = 0.032;
  panel.add(field);
  // Horse and rider.
  boss(panel, mat, 0, -0.075, 0.08, 0.28, 0.103, 0.093);
  boss(panel, mat, pose * 0.19, 0.012, 0.08, 0.062, 0.134, 0.069, pose * -0.38);
  boss(panel, mat, pose * 0.25, 0.088, 0.09, 0.083, 0.05, 0.052, pose * -0.34);
  for (const side of [-1, 1]) {
    boss(panel, mat, side * 0.13, -0.18, 0.083, 0.038, 0.124, 0.045, side * 0.48);
  }
  figure(panel, mat, -pose * 0.054, -0.081, 0.38, pose).position.z = 0.069;
}

export function decorateArch(g, width, height, depth, triple, mat, trim) {
  const r = width * (triple ? 0.14 : 0.21),
    spring = height * (triple ? 0.42 : 0.45);
  const constantine = triple && width > 11.4;
  const supports = triple ? [0.175, 0.418] : [0.28, 0.443];
  const openings = [[0, spring, r]];
  if (triple) for (const side of [-1, 1]) openings.push([side * width * 0.31, height * 0.32, width * 0.08]);
  coffers(g, mat, trim, 0, spring, r - 0.046, depth / 2 - 0.05, depth - 0.1, 9, 5, 4);
  for (const sign of [1, -1]) {
    const face = frame(g, 0, 0, (sign * depth) / 2, sign === 1 ? 0 : Math.PI);
    for (const [cx, y, radius] of openings) {
      const band = cx === 0 ? 0.205 : 0.14;
      archStones(face, trim, cx, y, -0.005, radius, band, cx === 0 ? 19 : 13, 0.11);
      archivolt(
        face,
        mat,
        cx,
        y,
        0,
        [
          [radius, 0],
          [radius, 0.14],
          [radius + 0.045, 0.14],
          [radius + 0.06, 0.1]
        ],
        24
      );
      for (const side of [-1, 1]) {
        const x = cx + side * (radius + band / 2);
        block(face, trim, x, y / 2, 0.051, band, y, 0.124);
        block(face, mat, x, y, 0.098, band * 1.8, 0.137, 0.25);
      }
    }

    for (const side of [-1, 1]) {
      for (const factor of supports) {
        const x = width * factor * side;
        const size = triple ? 0.91 : 0.79;
        block(face, trim, x, height * 0.063, 0.226, size, height * 0.126, size);
        block(face, mat, x, 0.14, 0.23, size + 0.12, 0.28, size + 0.14);
        block(face, mat, x, height * 0.126, 0.23, size + 0.12, 0.14, size + 0.14);
        block(face, trim, x, height * 0.739, 0.233, size + 0.16, 0.49, size + 0.22);
        block(face, mat, x, height * 0.775, 0.23, size + 0.27, 0.16, size + 0.32);
      }
      // Flying Victories in the spandrels, each with a fan of swept feathers.
      const wing = frame(face, side * (r - 0.39), spring + r + 0.082, 0.012);
      wing.rotation.z = -side * 0.86;
      figure(wing, trim, 0, -0.33, 0.63, side);
      for (let j = 0; j < 3; j++) {
        boss(
          wing,
          trim,
          side * (0.14 + j * 0.064),
          0.058 - j * 0.046,
          0.046,
          0.058,
          0.228,
          0.067,
          -side * (0.34 + j * 0.22)
        );
      }

      if (triple) {
        const x = side * width * 0.31;
        if (constantine) {
          for (const j of [-1, 1]) tondo(face, mat, trim, x + j * 0.493, height * 0.591, j);
          block(face, trim, x, height * 0.502, 0.059, 1.95, 0.403, 0.135);
          for (let j = -3; j <= 3; j++) {
            boss(face, mat, x + j * 0.248, height * 0.498, 0.14, 0.112, 0.145, 0.059, j * 0.12);
            boss(face, mat, x + j * 0.248, height * 0.517, 0.14, 0.06, 0.067, 0.053);
          }
          const panel = frame(face, side * 4.29, height * 0.882, 0);
          procession(panel, mat, trim, 1.82, 1.64);
          for (const factor of supports) {
            const captive = frame(face, side * factor * width, height * 0.79, 0.46);
            block(captive, trim, 0, 0.05, 0, 0.71, 0.13, 0.64);
            figure(captive, trim, 0, 0.11, 1.56);
          }
        } else {
          const panel = frame(face, x, height * 0.568, 0);
          procession(panel, mat, trim, 1.92, 1.92);
        }
      } else {
        border(face, trim, side * 2.91, height * 0.372, 0.053, 0.78, 3.48, 0.064);
      }
    }

    // Frame the existing inscription planes without covering their lettering.
    const plaque = constantine ? [6.27, 1.61, 8.92] : triple ? [9.93, 1.8, 9.31] : [5.56, 1.67, 7.55];
    border(face, trim, 0, plaque[2], 0.053, plaque[0], plaque[1], 0.071);
    block(face, trim, 0, height * 0.689, 0.116, width + 0.22, 0.134, 0.41);
    for (let i = -15; i <= 15; i++)
      block(face, mat, (i * width) / 31, height * 0.703, 0.34, 0.143, 0.14, 0.18);
    block(face, mat, 0, height * 0.979, 0.09, width + 0.17, 0.136, 0.38);

    const panel = frame(g, -sign * r, spring * 0.498, 0, (sign * Math.PI) / 2);
    procession(panel, mat, trim, depth * 0.87, spring * 0.49, !triple && sign === 1);
    block(panel, trim, 0, spring * 0.484, 0.04, depth, 0.142, 0.18);
  }
}
