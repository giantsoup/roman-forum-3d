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
