import * as THREE from 'three';

// Hand-traced wings in the aerial reference frame. Keeping the four corners
// independent preserves the bends in the street walls and the inner courts.
function survey(u, v) {
  const e = (u / 1.25 - 671.775) / 4.019622;
  const s = (v / 1.25 - 387.886) / 4.019622;
  return new THREE.Vector3(0.8660254 * e + 0.5 * s, 0, -0.5 * e + 0.8660254 * s);
}

const plaster = [0xe2c8a6, 0xc78e69, 0xd8ac7e, 0xe9d9bf, 0xc7ad94];
const tiles = [0xad6950, 0xbf8060, 0xa66149, 0xc28b70, 0x99634e];
const limestone = 0xe6d4b9;
const lift = (p, y) => p.clone().setY(y);
const between = (a, b, t) => a.clone().lerp(b, t);

export function addCityBlocks(group, height) {
  const positions = [],
    colors = [];
  const tint = new THREE.Color();
  function face(color, a, b, c, d) {
    tint.setHex(color);
    for (const p of d ? [a, b, c, a, c, d] : [a, b, c]) {
      positions.push(p.x, p.y, p.z);
      colors.push(tint.r, tint.g, tint.b);
    }
  }

  function facade(a, b, base, top, floors, wall) {
    const length = a.distanceTo(b);
    const along = b.clone().sub(a).normalize();
    const out = new THREE.Vector3(along.z, 0, -along.x);
    function panel(x, width, bottom, y, offset, color) {
      const l = a
        .clone()
        .addScaledVector(along, x - width / 2)
        .addScaledVector(out, offset);
      const r = l.clone().addScaledVector(along, width);
      face(color, lift(l, bottom), lift(l, y), lift(r, y), lift(r, bottom));
    }
    panel(length / 2, length, Math.min(base, height(a.x, a.z), height(b.x, b.z)) - 1, top, 0, wall);
    if (!floors) return;
    const pitch = (top - base - 0.24) / floors;
    const bays = Math.max(1, Math.floor(length / 1.38));
    panel(length / 2, length, base - 0.35, base + 0.24, 0.015, 0xb49c82);
    for (let j = 0; j < floors; j++) {
      for (let i = 0; i < bays; i++) {
        const x = ((i + 0.5) * length) / bays;
        const door = j === 0 && bays >= 4 && i === Math.floor(bays / 2);
        const y = base + pitch * j;
        const sill = y + pitch * 0.31;
        panel(
          x,
          door ? 0.83 : 0.5,
          door ? base - 0.23 : sill,
          y + pitch * 0.82,
          0.028,
          door ? 0x62493a : (i + j) % 4 ? 0x56534a : 0x73695a
        );
        if (!door) panel(x, 0.65, sill - 0.075, sill, 0.04, limestone);
      }
    }
  }

  function wing(h, floors, finish, ...coords) {
    let corners = [0, 2, 4, 6].map((i) => survey(coords[i], coords[i + 1]));
    const center = between(between(corners[0], corners[1], 0.5), between(corners[2], corners[3], 0.5), 0.5);
    const base = height(center.x, center.z);
    const top = base + h;
    // Run the ridge between the two shorter ends.
    if (corners[0].distanceTo(corners[1]) < corners[1].distanceTo(corners[2])) corners.push(corners.shift());
    const eaves = corners.map((p) =>
      lift(p.clone().addScaledVector(p.clone().sub(center).normalize(), 0.17), top)
    );
    const [a, b, c, d] = eaves;
    const span = (a.distanceTo(d) + b.distanceTo(c)) / 2;
    const rise = Math.min(1.42, span * 0.215);
    const inset = Math.min(0.44, (0.39 * span) / a.distanceTo(b));
    const l = lift(between(a, d, 0.5), top + rise);
    const r = lift(between(b, c, 0.5), top + rise);
    const left = between(l, r, inset),
      right = between(r, l, inset);
    for (let i = 0; i < 4; i++) {
      const next = (i + 1) % 4;
      facade(corners[i], corners[next], base, top, floors, plaster[finish]);
      const p = eaves[i],
        q = eaves[next];
      face(limestone, lift(p, top - 0.19), p, q, lift(q, top - 0.19));
      face(
        0x99775c,
        lift(corners[i], top - 0.19),
        lift(p, top - 0.19),
        lift(q, top - 0.19),
        lift(corners[next], top - 0.19)
      );
    }
    const tile = tiles[finish];
    face(tile, a, left, right, b);
    face(tile, c, right, left, d);
    face(tile, b, right, c);
    face(tile, d, left, a);
  }

  // Piazza della Consolazione, long court and the wedge toward the bend.
  wing(6.3, 3, 0, 476, 485, 527, 428, 541, 438, 489, 498);
  wing(6.5, 3, 2, 541, 438, 593, 471, 581, 485, 528, 453);
  wing(7.1, 4, 3, 566, 475, 581, 485, 520, 555, 504, 544);
  wing(5.7, 3, 4, 489, 498, 504, 510, 495, 526, 477, 511);
  wing(5.2, 3, 1, 518, 471, 536, 482, 501, 526, 489, 517);
  wing(4.7, 2, 2, 424, 522, 458, 501, 471, 514, 438, 534);
  wing(5.9, 3, 0, 438, 534, 471, 514, 483, 529, 451, 550);
  wing(6.4, 3, 1, 451, 550, 483, 529, 497, 551, 466, 564);
  wing(5.1, 3, 3, 466, 564, 497, 551, 508, 567, 493, 586);

  // Two diagonal rows, interrupted by a series of narrow light wells.
  wing(6.1, 3, 4, 593, 475, 617, 489, 604, 509, 577, 493);
  wing(7.4, 4, 2, 617, 489, 633, 498, 610, 544, 593, 534);
  wing(6.8, 4, 0, 593, 534, 610, 544, 586, 587, 569, 578);
  wing(7.2, 4, 3, 569, 578, 586, 587, 572, 612, 551, 603);
  wing(6.6, 3, 1, 577, 493, 590, 501, 553, 545, 540, 535);
  wing(5.9, 3, 0, 540, 535, 553, 545, 519, 585, 505, 576);
  wing(5.5, 3, 2, 505, 576, 515, 565, 551, 603, 542, 614);
  wing(5.4, 3, 4, 553, 545, 566, 532, 591, 546, 582, 562);
  wing(5, 2, 1, 529, 574, 541, 560, 569, 578, 561, 592);
  wing(5.6, 3, 0, 542, 614, 551, 603, 572, 612, 565, 619);

  // Western edge of the piazza and the pair of cloister gardens.
  wing(5.7, 3, 2, 362, 586, 383, 555, 397, 563, 380, 589);
  wing(6.3, 3, 0, 383, 555, 425, 568, 430, 586, 397, 575);
  wing(6, 3, 3, 362, 586, 430, 586, 437, 601, 360, 601);
  wing(4.8, 2, 1, 362, 604, 435, 603, 437, 624, 361, 622);
  wing(5.1, 3, 0, 354, 628, 387, 628, 390, 649, 354, 647);
  wing(4.9, 2, 2, 420, 624, 437, 624, 441, 648, 423, 649);
  wing(4, 2, 1, 391, 652, 444, 650, 443, 668, 395, 664);
  wing(5.8, 3, 3, 439, 599, 458, 603, 468, 658, 446, 664);
  wing(5, 2, 4, 460, 605, 536, 625, 529, 644, 464, 623);
  wing(6.8, 3, 1, 544, 620, 562, 626, 544, 661, 526, 654);
  wing(6.3, 3, 0, 526, 654, 544, 661, 524, 696, 504, 690);
  wing(5.3, 3, 3, 502, 708, 521, 713, 508, 736, 495, 734);
  wing(4.6, 2, 2, 468, 741, 495, 734, 508, 736, 502, 741);
  wing(4, 2, 0, 454, 720, 468, 719, 468, 747, 454, 749);
  wing(4.2, 2, 4, 356, 673, 391, 680, 391, 692, 357, 688);
  wing(4.9, 2, 1, 356, 690, 375, 693, 376, 719, 357, 718);
  wing(3.8, 2, 2, 380, 692, 397, 694, 398, 729, 381, 728);
  wing(4.3, 2, 3, 357, 731, 397, 731, 400, 751, 357, 749);

  // Stepped civic buildings on the opposite side of Via dei Fienili.
  wing(7.8, 4, 0, 288, 556, 331, 556, 332, 580, 288, 579);
  wing(8.1, 4, 4, 311, 580, 332, 580, 334, 679, 310, 679);
  wing(7.6, 4, 3, 233, 633, 310, 616, 310, 635, 239, 651);
  wing(7.5, 4, 2, 239, 651, 255, 647, 261, 669, 245, 675);
  wing(7.9, 4, 0, 245, 675, 310, 659, 310, 679, 251, 692);
  wing(5.8, 3, 4, 265, 714, 296, 706, 301, 725, 271, 735);
  wing(6.6, 3, 0, 296, 706, 340, 701, 341, 718, 301, 725);
  wing(6.2, 3, 3, 325, 719, 341, 718, 342, 748, 325, 747);

  // Four open passages of the Arch of Janus. Each face spans two
  // corner piers, with a semicircular soffit returning into the crossing.
  const crossing = survey(309, 763);
  const ground = height(crossing.x, crossing.z);
  for (let side = 0; side < 4; side++) {
    const angle = (side * Math.PI) / 2 + 0.44;
    const along = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
    const out = new THREE.Vector3(along.z, 0, -along.x);
    const at = (x, y, z = 2.55) =>
      lift(crossing, ground + y)
        .addScaledVector(along, x)
        .addScaledVector(out, z);
    for (const sign of [-1, 1]) {
      const a = sign * 1.03,
        b = sign * 2.55;
      face(limestone, at(a, -0.4), at(b, -0.4), at(b, 4.37), at(a, 4.37));
      face(0xc9b89e, at(a, -0.4), at(a, -0.4, 1.03), at(a, 2.35, 1.03), at(a, 2.35));
    }
    for (let i = 0; i < 10; i++) {
      const t = (i * Math.PI) / 10,
        next = ((i + 1) * Math.PI) / 10;
      const x = 1.03 * Math.cos(t),
        y = 2.35 + 1.03 * Math.sin(t);
      const u = 1.03 * Math.cos(next),
        v = 2.35 + 1.03 * Math.sin(next);
      face(limestone, at(x, y), at(u, v), at(u, 4.37), at(x, 4.37));
      face(0xbfac91, at(x, y), at(u, v), at(u, v, 1.03), at(x, y, 1.03));
    }
    face(0xd2bfa4, at(-2.55, 4.37), at(2.55, 4.37), at(2.55, 4.37, 1.03), at(-2.55, 4.37, 1.03));
  }
  // Brick campanile rising above the low nave.
  wing(8.8, 5, 1, 359, 732, 369, 732, 369, 742, 359, 742);

  // Via dei Cerchi end, the folded street wall and octagonal lantern.
  wing(5.4, 3, 0, 365, 771, 407, 770, 413, 791, 375, 802);
  wing(4, 2, 3, 409, 770, 431, 771, 439, 790, 415, 796);
  wing(5.4, 3, 4, 452, 778, 488, 767, 487, 786, 457, 797);
  wing(6.5, 3, 2, 488, 760, 509, 755, 498, 824, 481, 820);
  wing(5.7, 3, 1, 481, 820, 498, 824, 489, 885, 474, 874);
  wing(4.6, 2, 0, 381, 816, 406, 805, 418, 824, 398, 835);
  wing(5.5, 3, 2, 410, 837, 425, 826, 487, 888, 478, 907);
  wing(4.1, 2, 4, 425, 813, 457, 803, 464, 819, 433, 830);

  function drum(u, v, radius, bottom, top, rise, sides, color) {
    const center = survey(u, v);
    const ring = Array.from({ length: sides }, (_, i) => {
      const angle = (i * 2 * Math.PI) / sides;
      return survey(u + radius * Math.cos(angle), v + radius * Math.sin(angle));
    });
    for (let i = 0; i < sides; i++) {
      const a = ring[i],
        b = ring[(i + 1) % sides];
      facade(a, b, bottom, top, 0, color);
      face(0xb89477, lift(a, top), lift(center, top + rise), lift(b, top));
    }
  }
  drum(465, 849, 21, 0, 4.8, 1.2, 8, 0xd8c5ab);
  drum(465, 849, 8, 5.7, 6.55, 0.7, 8, limestone);

  // The two courtyard blocks immediately west of the Circus Maximus.
  wing(6.3, 3, 3, 342, 866, 441, 934, 430, 949, 332, 882);
  wing(5.8, 3, 0, 332, 882, 347, 893, 322, 928, 306, 917);
  wing(6.1, 3, 3, 305, 918, 318, 901, 344, 918, 335, 938);
  wing(6.1, 3, 0, 347, 919, 360, 899, 376, 910, 362, 930);
  wing(5.1, 3, 4, 361, 930, 375, 912, 417, 942, 405, 958);
  wing(6.4, 3, 3, 418, 942, 431, 950, 375, 1032, 358, 1021);
  wing(5.5, 3, 2, 321, 977, 336, 955, 375, 985, 359, 1006);
  wing(4.8, 2, 0, 271, 965, 296, 930, 309, 938, 284, 976);
  wing(6, 3, 1, 285, 977, 300, 961, 326, 978, 316, 995);
  wing(5.5, 3, 4, 317, 995, 328, 981, 365, 1013, 355, 1024);

  // The long wall on the Palatine side of Via dei Cerchi. The circus
  // side of this road is intentionally open, unlike the Teodoro blocks.
  wing(4.6, 2, 4, 510, 891, 536, 915, 525, 927, 506, 909);
  wing(5.4, 3, 2, 537, 914, 572, 940, 563, 953, 526, 926);
  wing(4.6, 2, 0, 570, 938, 609, 967, 598, 978, 563, 952);
  wing(4.3, 2, 3, 603, 963, 633, 987, 624, 996, 596, 977);

  // Capitoline museums frame the open square behind the existing clock tower.
  wing(6.9, 3, 0, 391, 147, 462, 173, 456, 193, 382, 165);
  wing(6.6, 3, 3, 377, 226, 434, 268, 420, 284, 365, 243);
  wing(6.5, 3, 0, 322, 198, 364, 224, 352, 243, 313, 218);
  wing(6.2, 3, 3, 314, 219, 331, 231, 306, 272, 288, 259);
  wing(6.4, 3, 1, 306, 271, 322, 252, 350, 273, 335, 292);
  wing(6.1, 3, 0, 335, 292, 369, 250, 381, 260, 348, 303);
  wing(6.7, 3, 3, 370, 304, 386, 281, 428, 315, 408, 338);

  // Set back from the eastern tree line is a long, pale flat roof with
  // two dark skylights. The open lawn on its north side is a useful cue.
  const flat = [survey(1232, 967), survey(1267, 975), survey(1251, 1056), survey(1215, 1048)];
  const floor = height(124, 51),
    roof = floor + 3.4;
  flat.forEach((a, i) => facade(a, flat[(i + 1) % 4], floor, roof, 2, 0xe1cfb3));
  face(0xe2ded1, ...flat.map((p) => lift(p, roof)));
  for (const v of [0.43, 0.65]) {
    const a = between(flat[0], flat[3], v),
      b = between(flat[1], flat[2], v);
    const c = between(flat[0], flat[3], v + 0.075),
      d = between(flat[1], flat[2], v + 0.075);
    face(
      0x655d56,
      ...[between(a, b, 0.54), between(a, b, 0.72), between(c, d, 0.72), between(c, d, 0.54)].map((p) =>
        lift(p, roof + 0.06)
      )
    );
  }
  // Garden lodges above the bend, then the cloister and ochre wings
  // flanking the open courts higher on the Celio.
  wing(3.6, 2, 1, 1218, 1136, 1246, 1124, 1252, 1138, 1223, 1150);
  wing(4.3, 2, 0, 1253, 1140, 1280, 1151, 1271, 1171, 1246, 1162);
  wing(4.8, 2, 3, 1280, 1151, 1291, 1145, 1300, 1171, 1283, 1178);
  wing(5, 2, 2, 1406, 1045, 1475, 1025, 1479, 1039, 1412, 1058);
  wing(5, 2, 0, 1408, 1057, 1423, 1054, 1431, 1071, 1417, 1075);
  wing(5, 2, 1, 1463, 1042, 1478, 1039, 1484, 1060, 1470, 1064);
  wing(5.6, 3, 3, 1417, 1075, 1484, 1059, 1488, 1075, 1422, 1091);
  wing(5.5, 3, 0, 1436, 1111, 1535, 1085, 1543, 1104, 1441, 1131);
  wing(6.2, 3, 1, 1468, 1165, 1553, 1142, 1560, 1160, 1474, 1186);
  wing(5.5, 3, 0, 1415, 1110, 1432, 1106, 1461, 1178, 1443, 1182);
  wing(6.7, 2, 3, 1353, 1163, 1419, 1172, 1410, 1208, 1348, 1199);
  wing(4.7, 2, 1, 1360, 1210, 1460, 1232, 1457, 1242, 1358, 1220);
  drum(1387, 1148, 10, 0, 6, 1.55, 12, limestone);
  drum(1387, 1148, 3, 7.25, 8, 0.5, 8, limestone);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })
  );
  mesh.name = 'Velabro, Capitoline and Caelian frontages';
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
}
