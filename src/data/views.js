import { OVERVIEW_VIEW } from './stops.js';
import { at, site } from './site.js';

// The second shot can feature another part of a stop or a distant view.
const views = [
  [
    [55, 38, 21],
    [-15, 6, -6]
  ],
  [[96, 38, 4], at(site.colosseum, 6)],
  [[63, 19.3, 98], at(site.stadium, 17.4, 0, -3)],
  [[41, 26, 93], at(site.augustana, 16.4)],
  [[34, 19.4, 72], at(site.flavia, 16)],
  [
    [10, 32, 18],
    [-43, 5, -7]
  ], // Forum panorama
  [
    [45.2, 8.6, -1.7],
    [42.4, 7.83, 1.6]
  ], // Titus relief
  [
    [17, 7, -14],
    [15, 11.8, -27]
  ],
  [[-13, 17, -5], at(site.faustina, 10.2, 0, 4)],
  [[-16, 10, 13], at(site.vesta, 3.8)],
  [
    [-31.2, 2.55, -6.4],
    [-26.5, 1.25, -7]
  ],
  [[-14, 11, 13], at(site.castor, 8.5, 4, -0.4)],
  [[-35, 11, -12], at(site.phocas, 6.8)],
  [
    [-52, 5, -10],
    [-49, 2.8, -17.6]
  ],
  [[-46, 9, -12], at(site.rostra, 3)],
  [[-37, 43, 25], at(site.tabularium, 19)]
];
export function secondaryView(stop) {
  const [cam, target] = views[stop || 0];
  return { cam, target };
}

export function cameraPosition(camArr, targetArr, aspect, height, alternate = false) {
  if (camArr === OVERVIEW_VIEW.cam) {
    if (aspect < 0.85) {
      const size = Math.max(1, 0.505 / aspect, 680 / height);
      return [targetArr[0] + 186 * size, targetArr[1] + 255 * size, targetArr[2] + 9 * size];
    }
    const size = Math.max(1, 1.34 / aspect);
    return camArr.map((value, i) => targetArr[i] + (value - targetArr[i]) * size);
  }
  if (aspect >= 0.85) return camArr;
  // Pull back in portrait so the monument stays framed.
  const pull = Math.max(1.05, (alternate ? 0.54 : 0.64) / aspect);
  return [
    targetArr[0] + (camArr[0] - targetArr[0]) * pull,
    targetArr[1] + (camArr[1] - targetArr[1]) * (pull * 0.92),
    targetArr[2] + (camArr[2] - targetArr[2]) * pull
  ];
}

// These are unnumbered views. Opening one doesn't count as visiting a stop.
export const streetViews = [
  {
    en: 'San Gregorio · Palatine gate',
    pl: 'San Gregorio · wejście na Palatyn',
    cam: [113.15, 6.66, 53.5],
    target: [101, 4.9, 57]
  },
  {
    en: 'San Gregorio · toward the arch',
    pl: 'San Gregorio · w stronę łuku',
    cam: [98.4, 6.7, 23.6],
    target: [94.1, 5.03, 9.5]
  },
  {
    en: 'Via dei Fori Imperiali · Colosseum',
    pl: 'Via dei Fori Imperiali · Koloseum',
    cam: [41, 8.4, -40.4],
    target: [56, 6.45, -39]
  },
  {
    en: 'Via di San Teodoro · west side',
    pl: 'Via di San Teodoro · strona zachodnia',
    cam: [-31.1, 2.85, 61.5],
    target: [-32.2, 1.29, 47.6]
  },
  {
    en: 'Via dei Cerchi · Circus Maximus',
    pl: 'Via dei Cerchi · Circus Maximus',
    cam: [-15.1, 5.45, 110.5],
    target: [3.2, 3.25, 113.4]
  }
];
