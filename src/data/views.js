// Second composition at each stop. Coordinates belong to the schematic model.
const views = [
  [
    [51, 38, 40],
    [-14, 6, -11]
  ], // along the Via Sacra
  [
    [92, 33, 25],
    [108, 6, -4]
  ], // Colosseum seats and arena
  [
    [40, 19.3, 76],
    [37.4, 17.4, 63]
  ], // stadium from its curved end
  [
    [14.3, 26, 75],
    [18, 16.4, 72]
  ],
  [
    [9.3, 19.4, 52.6],
    [6, 16, 48]
  ],
  [
    [-21, 30, 21],
    [-49, 6, -14]
  ], // Forum panorama from the Farnese terrace
  [
    [49.6, 8.6, 3.7],
    [45.7, 7.83, 5.59]
  ], // Titus relief
  [
    [25.6, 7, -15.8],
    [27, 11.8, -28.4]
  ],
  [
    [-8, 17, -8],
    [-2, 10.2, -20]
  ],
  [
    [-10, 8, 12],
    [-4, 3.8, 4]
  ],
  [
    [-24.2, 2.55, -7.4],
    [-19.5, 1.25, -8]
  ],
  [
    [-5, 11, 17],
    [-12, 8.5, 8]
  ],
  [
    [-33, 10.8, -15],
    [-44, 6.8, -9]
  ],
  [
    [-46, 4.6, -16],
    [-43.5, 2.8, -23.3]
  ],
  [
    [-42, 9, -6],
    [-55, 3, -12]
  ],
  [
    [-32, 43, 19],
    [-75, 19, -14]
  ]
];
export function secondaryView(stop) {
  const [cam, target] = views[stop || 0];
  return { cam, target };
}
