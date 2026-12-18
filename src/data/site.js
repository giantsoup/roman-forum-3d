// Local plan in model units. +X follows the Forum toward the Colosseum
// (approximately 120° true), +Z climbs toward the Palatine. Each footprint
// is [x, z, Three.js yaw]. See README for the imagery dates and limits.
export const gridBearing = Math.PI / 6;
export const site = {
  colosseum: [115, -28, 0.15],
  constantine: [92, 0, 0.34],
  gate: [101, 57, Math.PI / 2 + 0.3],
  aqueduct: [101, 78, 0.26],
  stadium: [65, 86, -0.2],
  augustana: [45, 91, -0.2],
  flavia: [32, 67, -0.2],
  farnese: [15, 29, -0.12],
  circus: [51, 138, -0.09],
  titus: [42, 0, Math.PI / 2 + 0.18],
  venus: [58.4, -16.5, 0.19],
  maxentius: [22, -27, 0.1],
  faustina: [-10, -22, 0.02],
  vesta: [-15, 1, 0.1],
  vestals: [2, 4, 0.12],
  caesar: [-23, -7, -Math.PI / 2],
  castor: [-25, 8, 0.1],
  julia: [-46, 8, 0.13],
  phocas: [-49, -5, 0.1],
  aemilia: [-29, -22, 0.03],
  curia: [-47, -24, -0.32],
  severus: [-59, -15, Math.PI / 2 - 0.04],
  rostra: [-56, -4, 0.05],
  saturn: [-66, 7, Math.PI - 0.1],
  tabularium: [-81, -7, Math.PI / 2 - 0.08]
};

export function at([x, z], height, dx = 0, dz = 0) {
  return [x + dx, height, z + dz];
}

// Approximate walking corridors, separated from the centers of the ruins.
export const approach = [
  [94, 5.7], // public side of Constantine’s perimeter fence
  [95.2, 8],
  [100.5, 28.8],
  [101.3, 34],
  [107.9, 54.2],
  [106.5, 55.3],
  [101, 57],
  [97.6, 58]
];

// Leave breaks for the signed uphill and downhill routes. A line connecting
// elevations directly here would cut through steep banks in the model.
export const palatinePath = [
  [74, 62],
  [68, 66], // stadium overlook
  [60, 66],
  [56, 71],
  [54, 80],
  [49, 79],
  [43, 78], // Augustana
  [43, 70],
  [46, 62],
  [48, 53],
  [47, 45],
  [28, 43], // Flavia
  [18, 42],
  [12, 41],
  [6, 40],
  [4, 34],
  [5, 27] // upper gardens. Return on the open path for the descent.
];
export const descent = [
  [42, 0],
  [33, 0],
  [26, -2],
  [21, -7],
  [13, -8],
  [3, -7],
  [-10, -8]
];
export const sacredWay = [
  [86, -9],
  [77, -7],
  [62, -4],
  [49, -1.3],
  ...descent,
  [-16, -10],
  [-21, -14],
  [-31, -14],
  [-43, -14],
  [-53, -15],
  [-59, -15],
  [-66, -15]
];
// The road geometry goes beneath the arches. Visitor approaches stop
// outside them and stay on the Forum side of the barriers.
export const clivusApproach = [
  [44, 12],
  [43, 8],
  [41.5, 6],
  [38.4, 4.8],
  [36.8, 2.2]
];
export const forumPath = [
  ...clivusApproach,
  ...descent.slice(1),
  [-14, -7],
  [-15, -4.5],
  [-9, -3],
  [-6, -3] // view of the Vestals from the street
];
export const squareEdge = [
  [-30, -4], // Caesar viewed from the square
  [-32, -2.5],
  [-38, -1.8],
  [-46, -1.3] // Basilica Julia, with a view across to Saturn
];
export const curiaApproach = [
  [-32, -14],
  [-43, -14],
  [-48, -12.6],
  [-53.5, -12.9] // stay east of the arch and north of the Rostra
];

export const walkSections = [approach, palatinePath, forumPath, squareEdge, curiaApproach];
