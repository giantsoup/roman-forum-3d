// Optional authoring step. The offline guide only loads the resulting WebPs.
// Run from the project root with a cache directory (see src/textures/credits.md).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const cache = process.argv[2];
if (!cache) throw new Error('Supply a source cache directory');
mkdirSync(cache, { recursive: true });
const output = 'src/textures';
const photos = new Map();

function scan(id, size, map = 'Diffuse') {
  const file = join(cache, id + '-' + map + '.jpg');
  const key = file + '/' + size;
  if (!photos.has(key)) {
    if (!existsSync(file)) {
      const fetch = (url) =>
        execFileSync('curl', ['-fsSL', '--retry', '2', '-A', 'RomanForum3D/1.0', url], {
          maxBuffer: 10_000_000
        });
      const meta = JSON.parse(fetch('https://api.polyhaven.com/files/' + id));
      const url = meta[map]['1k'].jpg.url;
      if (!url.startsWith('https://dl.polyhaven.org/')) throw new Error(url);
      writeFileSync(file, fetch(url));
    }
    const pixels = execFileSync(
      'ffmpeg',
      [
        '-v',
        'error',
        '-i',
        file,
        '-vf',
        'scale=' + size + ':' + size + ':flags=lanczos',
        '-pix_fmt',
        'rgb24',
        '-f',
        'rawvideo',
        '-'
      ],
      { maxBuffer: 4_000_000 }
    );
    if (pixels.length !== size * size * 3) throw new Error(file);
    photos.set(key, pixels);
  }
  return photos.get(key);
}

function save(name, size, pixels, quality, height = size) {
  const input = Buffer.concat([Buffer.from('P6\n' + size + ' ' + height + '\n255\n'), Buffer.from(pixels)]);
  execFileSync(
    'cwebp',
    ['-quiet', '-q', String(quality), '-m', '5', '-o', join(output, name + '.webp'), '--', '-'],
    { input }
  );
}

// Each recipe keeps the main photograph's joints aligned with its OpenGL
// normals. Secondary scans contribute fine pits, mineral stains and dirt.
function bake(name, size, rgb, layers, normalSize = 0) {
  const pixels = new Float32Array(size * size * 3);
  for (const [id, weight, tint = 0.35] of layers) {
    const source = scan(id, size);
    const avg = [0, 0, 0];
    for (let i = 0; i < source.length; i += 3) for (let c = 0; c < 3; c++) avg[c] += source[i + c];
    for (let c = 0; c < 3; c++) avg[c] /= size * size;
    for (let i = 0; i < source.length; i += 3) {
      const light = source[i + 1] - avg[1];
      for (let c = 0; c < 3; c++) pixels[i + c] += weight * (light + tint * (source[i + c] - avg[c] - light));
    }
  }
  const result = new Uint8ClampedArray(pixels.length);
  for (let i = 0; i < pixels.length; i++) result[i] = rgb[i % 3] + pixels[i];
  save(name, size, result, 86);
  if (normalSize) save(name + '-n', normalSize, scan(layers[0][0], normalSize, 'nor_gl'), 83);
}

bake(
  'brick',
  1024,
  [171, 135, 112],
  [
    ['church_bricks_03', 0.57, 0.77],
    ['rock_pitted_mossy', 0.52],
    ['broken_brick_wall', 0.54]
  ],
  512
);
bake(
  'stone',
  1024,
  [191, 180, 161],
  [
    ['sandstone_blocks_05', 0.64],
    ['sandstone_cracks', 0.54],
    ['mossy_sandstone', 0.76]
  ],
  640
);
bake(
  'marble',
  768,
  [213, 208, 197],
  [
    ['marble_rock_01', 0.31],
    ['rock_pitted_mossy', 0.47],
    ['sandstone_cracks', 0.4]
  ]
);
bake(
  'rock',
  768,
  [163, 142, 120],
  [
    ['rock_pitted_mossy', 0.93],
    ['rock_face_03', 0.92],
    ['mossy_sandstone', 0.61]
  ]
);
bake(
  'paving',
  768,
  [187, 174, 154],
  [
    ['large_sandstone_blocks_01', 0.94],
    ['rock_pitted_mossy', 0.43]
  ],
  512
);
bake(
  'basalt',
  768,
  [110, 108, 105],
  [
    ['cobblestone_floor_03', 1.08],
    ['grass_path_3', 0.4]
  ],
  512
);
bake(
  'tile',
  768,
  [169, 104, 70],
  [
    ['clay_roof_tiles_02', 1.15, 0.88],
    ['mossy_sandstone', 0.67]
  ],
  512
);
bake(
  'field',
  1024,
  [134, 142, 77],
  [
    ['grass_ground', 1.25],
    ['leafy_grass', 0.48, 0.8],
    ['sparse_grass', 0.81, 0.9],
    ['grass_path_3', 0.23]
  ]
);
bake(
  'soil',
  768,
  [191, 162, 132],
  [
    ['gravelly_sand', 1.09],
    ['grass_path_2', 0.73],
    ['sandstone_cracks', 0.45]
  ]
);
bake(
  'canopy',
  512,
  [146, 160, 130],
  [
    ['forest_leaves_03', 1.14, 0.67],
    ['leafy_grass', 0.43]
  ]
);
bake(
  'bark',
  256,
  [117, 100, 85],
  [
    ['pine_bark', 1.74, 0.9],
    ['sandstone_cracks', 0.63]
  ]
);

// Crop the upper hemisphere from the original 2:1 panorama.
const sky = join(cache, 'sky.jpg');
if (!existsSync(sky))
  execFileSync('curl', [
    '-fsSL',
    '--retry',
    '2',
    '-A',
    'RomanForum3D/1.0',
    '-o',
    sky,
    'https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/sunflowers_puresky.jpg'
  ]);
save(
  'sky',
  2560,
  execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-i',
      sky,
      '-vf',
      'scale=2560:1280:flags=lanczos,crop=2560:640:0:0',
      '-pix_fmt',
      'rgb24',
      '-f',
      'rawvideo',
      '-'
    ],
    { maxBuffer: 6_000_000 }
  ),
  88,
  640
);
