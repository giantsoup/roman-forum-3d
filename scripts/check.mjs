import { chapters } from '../src/data/chapters.js';
import { walking } from '../src/data/walking.js';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import * as THREE from 'three';
import { getTerrainHeight, createMediterraneanTrees } from '../src/scene/terrain.js';
import { addGroundDetails } from '../src/scene/grounds.js';
import { addStreetDetails } from '../src/scene/streets.js';
import { createLandmarks } from '../src/scene/landmarks.js';
import { makeGabledRoof } from '../src/scene/orders.js';
import { motionBudget } from '../src/scene/finish.js';
import { applyShade } from '../src/scene/shade.js';
import { createSceneryDraw } from '../src/scene/scenery.js';
import { batchLandmarks } from '../src/scene/batch.js';
import { createMaterials } from '../src/scene/materials.js';
import { createPinVisibility } from '../src/scene/pinVisibility.js';
import { createRoutePath } from '../src/scene/routePath.js';
import { STOPS } from '../src/data/stops.js';
import { scriptFor, sectionsFor } from './narration.mjs';
import { addNorthFrontage } from '../src/scene/northFrontage.js';
import { addCityBlocks } from '../src/scene/cityBlocks.js';
import { site, walkSections } from '../src/data/site.js';
import { streets } from '../src/data/streets.js';
import { secondaryView, cameraPosition, streetViews } from '../src/data/views.js';

// Every face of the tiled gable, including thin vertical edges, needs UV area.
{
  const map = new THREE.Texture();
  map.name = 'tile';
  const roof = makeGabledRoof(10, 1.8, 14, new THREE.MeshBasicMaterial({ map }));
  const shell = roof.children[0].geometry.attributes.position.count;
  const root = new THREE.Group().add(roof);
  batchLandmarks({ root, ancientGroups: [], ruinOnlyGroups: [] });
  const { uv } = roof.children[0].geometry.attributes;
  for (let i = 0; i < shell; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => new THREE.Vector2().fromBufferAttribute(uv, i + k));
    assert(Math.abs(b.sub(a).cross(c.sub(a))) > 1e-8, 'Stretched gable texture');
  }
}

// A single hitch should not soften the image. Sustained slow motion gets a
// smaller target and a later, smooth gesture restores the normal budget.
{
  const budget = motionBudget(475000);
  assert.equal(budget(true, 1), 475000);
  assert.equal(budget(true, 68), 475000);
  assert.equal(budget(true, 85), 475000);
  for (let i = 1; i <= 5; i++) budget(true, 85 + i * 33);
  assert.equal(budget(true, 283), 323000);
  assert.equal(budget(false, 300), 475000);
  assert.equal(budget(true, 1000), 323000);
  for (let i = 1; i <= 32; i++) budget(true, 1000 + i * 17);
  budget(false, 1600);
  assert.equal(budget(true, 2100), 475000);
}

// Cull off-screen scenery in the color pass only. Preserve the exact original
// instance buffers for the spatial index, including when a draw fails.
{
  const root = new THREE.Group();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  const batch = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 32, 24),
    new THREE.MeshBasicMaterial(),
    10
  );
  for (let i = 0; i < batch.count; i++) {
    batch.setMatrixAt(i, new THREE.Matrix4().makeTranslation(0, 0, i === 7 ? -9 : 9));
    batch.setColorAt(i, new THREE.Color(i === 7 ? 0xff0000 : 0xffffff));
  }
  root.add(batch);
  const original = batch.instanceMatrix;
  const tint = batch.instanceColor;
  const results = [];
  const draw = createSceneryDraw(root, () => {
    const color = new THREE.Color();
    batch.getColorAt(0, color);
    results.push([batch.count, batch.instanceMatrix.array[14], color.getHex()]);
  });
  draw(root, camera, true, false);
  draw(root, camera, false, true);
  camera.rotation.y = Math.PI;
  draw(root, camera, true, false);
  assert.deepEqual(results, [
    [1, -9, 0xff0000],
    [10, 9, 0xffffff],
    [9, 9, 0xffffff]
  ]);
  const fail = createSceneryDraw(root, () => {
    throw new Error('draw interrupted');
  });
  assert.throws(() => fail(root, camera, true, false), /draw interrupted/);
  assert.equal(batch.instanceMatrix, original);
  assert.equal(batch.instanceColor, tint);
  assert.equal(batch.count, 10);
}

// Use a curved test hill to catch routes interpolated only at the waypoints.
const hill = (x, z) => Math.sin(x / 3) + Math.cos(z / 4);
const route = createRoutePath(hill, 2).group;
assert.equal(route.children.length, 2);
for (const stroke of route.children) {
  assert(stroke.material.depthTest, 'The route must be hidden behind solid scenery');
  assert(!stroke.material.depthWrite);
}
const samples = route.children[0].geometry.getAttribute('instanceStart');
for (let i = 0; i < samples.count; i++) {
  const clearance = samples.getY(i) - hill(samples.getX(i), samples.getZ(i));
  assert(clearance > 0 && clearance < 1, 'Route must stay just above the ground');
}

// A wall and a scaled instance flank a clear sightline. The same index must
// keep working when a reconstruction is hidden or becomes translucent.
const era = new THREE.Group();
const box = new THREE.BoxGeometry();
const wall = new THREE.Mesh(box);
era.add(wall);
const trees = new THREE.InstancedMesh(box, new THREE.MeshBasicMaterial(), 1);
trees.setMatrixAt(0, new THREE.Matrix4().makeScale(2, 1, 1).setPosition(3, 0, 0));
const { blocked } = createPinVisibility([era, trees]);
const sightline = (x, z = -5) => blocked(new THREE.Vector3(x, 0, 5), new THREE.Vector3(x, 0, z));
assert(sightline(0), 'A solid wall should hide a pin');
assert(!sightline(0, 2), 'Scenery behind the pin cannot hide it');
assert(!sightline(1.5), 'A pin in a gap should be visible');
assert(sightline(3.8), 'Scaled tree instances should hide pins');
era.visible = false;
assert(!sightline(0), 'Hidden buildings should not block pins');
era.visible = true;
wall.material.depthWrite = false;
assert(!sightline(0), 'Ghost reconstructions should not block pins');
wall.material.depthWrite = true;
assert(sightline(0), 'Restoring the solid building should hide the pin again');

// Tap targeting shares the occlusion index with the numbered map pins.
const foreground = new THREE.Mesh(box);
foreground.position.z = 3;
const { pick } = createPinVisibility([era, trees, foreground]);
const pickAt = (x) => pick(new THREE.Ray(new THREE.Vector3(x, 0, 5), new THREE.Vector3(0, 0, -1)), 50);
assert.equal(pickAt(0).mesh, foreground);
assert.equal(pickAt(0).point.z, 3.5);
foreground.visible = false;
assert.equal(pickAt(0).mesh, wall);
assert.equal(pickAt(1.5), null);
assert.equal(pickAt(3.8).mesh, trees);
assert(Math.abs(pickAt(3.8).point.z - 0.5) < 0.001);
wall.material.depthWrite = false;
assert.equal(pickAt(0), null);

// Verify the default shot against the actual model. One ray can pass straight
// through an arch, so sample a patch around the orbit center in each era.
const materials = createMaterials();
const model = createLandmarks(materials);
batchLandmarks(model);
const shelter = readFileSync('src/scene/shade.bin');
applyShade(model.root, shelter);
assert(shelter.length < 750000, 'Check the baked shade budget');
let shaded = 0;
model.root.traverse(({ geometry, material }) => {
  if (!material?.isMeshStandardMaterial) return;
  const light = geometry.attributes.shelter;
  assert(light.normalized && light.count === geometry.attributes.position.count);
  if (light.array.some((value) => value > 0)) shaded++;
});
assert(shaded > 100, 'Expected populated shade data across the monuments');
// From either chamber the centre of the apse must recede farther than
// both shoulders. A transverse or offset half-cylinder fails this test.
const temple = model.root.getObjectByName('Temple of Venus and Roma');
const [tx, tz, yaw] = site.venus;
const along = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
const across = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
const templeRay = new THREE.Raycaster();
for (const side of [-1, 1]) {
  const depths = [-1.25, 0, 1.25].map((offset) => {
    const origin = new THREE.Vector3(tx, 9, tz)
      .addScaledVector(along, side * 4)
      .addScaledVector(across, offset);
    templeRay.set(origin, along.clone().multiplyScalar(-side));
    return templeRay.intersectObject(temple)[0]?.distance;
  });
  assert(depths.every(Number.isFinite));
  assert(Math.abs(depths[0] - depths[2]) < 0.05);
  assert(depths[1] > depths[0] + 0.45 && depths[1] < 4);
}
const landmarks = createPinVisibility([model.root]);
// Check the illustrated approaches at walking height, including both sides
// of the line. These are model constraints, not real-world accessibility data.
const surroundings = new THREE.Group();
addGroundDetails(surroundings, getTerrainHeight);
addStreetDetails(surroundings, getTerrainHeight);
const treesInPark = createMediterraneanTrees();
let treeTriangles = 0;
treesInPark.traverse((mesh) => {
  if (!mesh.isInstancedMesh) return;
  const { index, attributes } = mesh.geometry;
  treeTriangles += ((index?.count ?? attributes.position.count) * mesh.count) / 3;
});
assert(treeTriangles > 0 && treeTriangles < 100000, 'Check the instanced tree triangle budget');
surroundings.add(treesInPark);
const obstacles = createPinVisibility([model.root, surroundings]);
const walk = createRoutePath(getTerrainHeight, 1).group.children[0].geometry.attributes;
let previous,
  sections = 0;
for (let i = 0; i < walk.instanceStart.count; i++) {
  const a = new THREE.Vector3().fromBufferAttribute(walk.instanceStart, i);
  const b = new THREE.Vector3().fromBufferAttribute(walk.instanceEnd, i);
  if (!previous || previous.distanceTo(a) > 0.01) sections++;
  previous = b;
  const span = Math.hypot(a.x - b.x, a.z - b.z);
  assert(span > 0 && span < 0.6 && Math.abs(a.y - b.y) < 0.24 * span, 'Route jumps or crosses a steep bank');
  for (const [x, z, clearance] of [
    [...site.constantine.slice(0, 2), 5],
    [...site.titus.slice(0, 2), 5],
    [...site.severus.slice(0, 2), 5]
  ]) {
    assert(Math.hypot(x - a.x, z - a.z) > clearance, 'Keep the walk outside the arches');
  }
  for (const lateral of [-0.15, 0, 0.15]) {
    for (const height of [-0.2, 0, 0.22]) {
      const offset = new THREE.Vector3(b.z - a.z, 0, a.x - b.x).multiplyScalar(lateral / span);
      offset.y = height;
      assert(
        !obstacles.blocked(a.clone().add(offset), b.clone().add(offset)),
        `Route obstructed at sample ${i}`
      );
    }
  }
}
assert.equal(sections, walkSections.length, 'Do not bridge unsigned links between approaches');
const camera = new THREE.PerspectiveCamera(46, 1);
const ray = new THREE.Raycaster();
for (const era of [0, 1]) {
  materials.updateEraMaterials(era, model.ancientGroups, model.ruinOnlyGroups);
  for (const [width, height] of [
    [1024, 768],
    [375, 634],
    [375, 812]
  ]) {
    camera.aspect = width / height;
    camera.fov = camera.aspect < 0.85 ? 58 : 46;
    camera.updateProjectionMatrix();
    for (const stop of STOPS) {
      camera.position.set(...cameraPosition(stop.cam, stop.target, camera.aspect, height));
      camera.lookAt(...stop.target);
      camera.updateMatrixWorld();
      let hits = 0;
      for (let x = -2; x <= 2; x++) {
        for (let y = -2; y <= 2; y++) {
          ray.setFromCamera(
            { x: (x * 0.1) / Math.max(1, camera.aspect), y: y * 0.1 * Math.min(1, camera.aspect) },
            camera
          );
          const id = landmarks.pick(ray.ray, camera.far)?.mesh.userData.stopId;
          if (id === stop.id) hits++;
        }
      }
      assert(
        hits > 12,
        `Stop ${stop.id} camera misses ${stop.en.title} at ${width}×${height} in ${era ? 'Ancient' : 'Now'}`
      );
    }
  }
}

// Sample both sides of the street as well as the center. A roof extending
// across a lane is hard to spot in a camera test facing down the street.
const city = new THREE.Group();
addCityBlocks(city, getTerrainHeight);
addNorthFrontage(city, getTerrainHeight);
const facades = createPinVisibility([city]);
for (const [name, { width, points }] of Object.entries(streets)) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const steps = Math.ceil(curve.getLength() * 2);

  for (let i = 0; i <= steps; i++) {
    const center = curve.getPointAt(i / steps);
    const t = curve.getTangentAt(i / steps);
    for (const factor of [-0.45, 0, 0.45]) {
      const x = center.x - t.z * factor * width,
        z = center.z + t.x * factor * width;
      assert(
        !facades.blocked(new THREE.Vector3(x, 60, z), new THREE.Vector3(x, getTerrainHeight(x, z) + 0.18, z)),
        `Building crosses ${name} at ${x.toFixed(1)}, ${z.toFixed(1)}`
      );
    }
  }
}
for (const { en, pl, cam, target } of streetViews) {
  assert(en && pl);
  assert(cam[1] > getTerrainHeight(cam[0], cam[2]), en);
  assert(!facades.blocked(new THREE.Vector3(...cam), new THREE.Vector3(...target)), en);
}

const html = readFileSync('dist/index.html');
const sw = readFileSync('dist/sw.js', 'utf8');
assert.equal(STOPS.length, 15);
assert.deepEqual(html, readFileSync('roman-forum-walkthrough.html'));
assert.deepEqual(
  html,
  execFileSync('unzip', ['-p', 'dist/roman-forum.zip', 'roman-forum-walkthrough.html'], {
    maxBuffer: html.byteLength + 1024
  })
);
assert.equal(sw, readFileSync('scripts/sw.js', 'utf8'));
const edition = JSON.parse(readFileSync('dist/guide.json', 'utf8'));
assert.equal(edition.sha256, createHash('sha256').update(html).digest('hex'));
assert.deepEqual(readFileSync('dist/update.html'), readFileSync('public/update.html'));

// A browser can install a new worker and report connectivity while the
// previous edition is the only reachable copy. Neither step may go online.
{
  const scope = 'https://example.org/roman-forum-3d/';
  const old = 'roman-forum-3d-0123456789abcdef';
  const cached = { ok: true };
  const handlers = {};
  const requests = [];
  runInNewContext(sw, {
    self: {
      registration: { scope },
      navigator: { onLine: true },
      addEventListener: (type, handler) => {
        handlers[type] = handler;
      },
      skipWaiting: async () => {},
      clients: { claim: async () => {} }
    },
    caches: {
      keys: async () => [old, 'unrelated-cache'],
      match: async (url, { cacheName }) => (url === scope && cacheName === old ? cached : undefined)
    },
    fetch: async (url) => {
      requests.push(url);
      throw new Error('Unreachable');
    },
    AbortSignal
  });
  const dispatch = (type, event) =>
    new Promise((resolve) => {
      handlers[type]({ ...event, waitUntil: resolve, respondWith: resolve });
    });
  await dispatch('install');
  await dispatch('activate');
  let reply;
  await dispatch('message', {
    data: 'save-guide',
    ports: [
      {
        postMessage: (value) => {
          reply = value;
        }
      }
    ]
  });
  assert.equal(reply, 'current');
  for (const query of ['?installed=1&lang=pl', 'index.html?lang=en', '?v=latest']) {
    const request = { method: 'GET', mode: 'navigate', url: scope + query };
    assert.equal(await dispatch('fetch', { request }), cached);
  }
  assert.deepEqual(requests, [], 'A saved launch must not try the network');
}
const bundle = html.toString();
assert(bundle.includes(shelter.toString('base64')), 'Shade data must be available offline');
assert(!bundle.includes('__GUIDE_VERSION__'));
assert(!/<script[^>]+src=|<link[^>]+rel="stylesheet"/.test(bundle));
// These opaque VP8 maps ship in the standalone document. Measure pixels
// as well as download bytes since WebGL expands each map on the device.
const surfaces =
  'bark basalt basalt-n brick brick-n canopy field marble paving paving-n rock sky soil stone stone-n tile tile-n';
let pixels = 0,
  encoded = 0;
for (const name of surfaces.split(' ')) {
  const data = readFileSync('src/textures/' + name + '.webp');
  assert.equal(data.toString('ascii', 8, 16), 'WEBPVP8 ', name);
  const width = data.readUInt16LE(26) & 0x3fff;
  const height = data.readUInt16LE(28) & 0x3fff;
  assert(width && height && width === height * (name === 'sky' ? 4 : 1), name);
  assert(bundle.includes('data:image/webp;base64,' + data.toString('base64')), name);
  pixels += width * height;
  encoded += data.length;
}
assert(pixels <= 11_000_000 && encoded <= 3_500_000, 'Review mobile texture memory and download size');
const pdf = execFileSync('unzip', ['-p', 'dist/roman-forum.zip', 'START-HERE.pdf']);
assert.deepEqual(pdf, readFileSync('dist/START-HERE.pdf'));
assert(bundle.includes('id="open-in-browser"'));
for (const chapter of ['story', 'facts', 'visit']) {
  assert(bundle.includes('data-chapter="' + chapter + '"'));
}
// A slow or truncated model download must still leave the user with the
// complete loading screen, including its independent retry logic.
const moduleStart = bundle.indexOf('<script type="module"');
assert(moduleStart > 0);
const earlyPage = bundle.slice(0, moduleStart);
assert(earlyPage.includes('id="load-steps"') && earlyPage.includes('id="load-retry"'));
assert(earlyPage.includes(readFileSync('public/startup.js', 'utf8')));
const build = earlyPage.match(/name="guide-version" content="([a-f0-9]{16})"/)?.[1];
assert.equal(edition.version, build, 'The screenshot build identifier must match the offline edition');
for (const id of ['load-report', 'report-error', 'report-device', 'report-operation', 'load-continue']) {
  assert(earlyPage.includes('id="' + id + '"'), 'Missing startup diagnostic ' + id);
}
assert(!earlyPage.includes('data:audio/') && !earlyPage.includes('data:image/webp'));

// The same spelling can call for different vowels or stresses within the tour.
for (const [stop, phrase] of [
  [2, '[[wˈaʊnd]] through'],
  [3, 'usually [[jˈuːz]] it'],
  [4, '[[jˈuːz]] the fountain'],
  [8, 'Read them'],
  [8, 'doorway [[ɹɪkˈɔːɹdz]]'],
  [10, 'herald [[ɹˈɛd]] out'],
  [11, '[[jˈuːz]] the gap'],
  [12, 'can still read'],
  [14, '[[bˈaʊz]] of warships']
]) {
  assert(
    scriptFor(stop, 'en').some((line) => line.includes(phrase)),
    'Check pronunciation at stop ' + stop
  );
}

for (const lang of ['en', 'pl']) {
  const tracks = JSON.parse(readFileSync('src/audio/' + lang + '/tracks.json', 'utf8'));
  for (const id of [0, ...STOPS.map((stop) => stop.id)]) {
    const { seconds, voice, starts } = tracks[id];
    assert.equal(voice, lang === 'en' ? 'kokoro-v1.0-af_heart' : 'pl_PL-gosia-medium');
    if (id) {
      assert.equal(starts.story, 0);
      assert(starts.facts > 0 && starts.visit > starts.facts && seconds > starts.visit);
      const parts = sectionsFor(id, lang);
      assert.equal(parts.facts.length, 4);
      for (const name of ['story', 'facts', 'visit']) {
        assert.equal(parts[name][0], chapters[lang][name] + '.');
      }
      assert(walking[id][lang].length && parts.visit.length === 4);
    }
    const digest = createHash('sha256').update(scriptFor(id, lang).join('\n')).digest('hex');
    assert.equal(tracks[id].script, digest, `Regenerate the ${lang} narration for stop ${id}`);
    const clip = readFileSync(`src/audio/${lang}/${id}.m4a`);
    // Mono HE-AAC VBR (~22–25 kbps), much smaller than 40 kbps MP3 while preserving voice clarity.
    assert(seconds > 10 && clip.length > seconds * 2200 && clip.length < seconds * 3600);
    if (starts) {
      for (const offset of [starts.facts, starts.visit]) {
        assert(bundle.includes(String(offset)), `Missing chapter time for ${lang} stop ${id}`);
      }
    }
    assert(
      bundle.includes('data:audio/mp4;base64,' + clip.toString('base64')),
      `Missing embedded recording for ${lang} stop ${id}`
    );
  }
  const url = 'https://giantsoup.github.io/roman-forum-3d/?lang=' + lang + '&setup=1';
  assert(pdf.includes('/URI (' + url + ')'));
  assert(bundle.replaceAll('&amp;', '&').includes(url));
  const manifest = JSON.parse(readFileSync('dist/guide-' + lang + '.webmanifest', 'utf8'));
  assert.equal(manifest.start_url, './?lang=' + lang + '&installed=1');
  assert.equal(manifest.display, 'standalone');
  for (const icon of manifest.icons) assert(readFileSync('dist/' + icon.src).length > 0);
}
for (const [i, stop] of STOPS.entries()) {
  assert.equal(stop.id, i + 1);
  assert(stop.walkMin < 240 && (!i || stop.walkMin > STOPS[i - 1].walkMin));
  for (const view of [stop, secondaryView(stop.id)]) {
    assert([...view.cam, ...view.target].every(Number.isFinite));
    assert.equal(view.cam.length + view.target.length, 6);
  }
  for (const lang of ['en', 'pl']) {
    const { title, subtitle, story, facts, look, tip } = stop[lang];
    assert(story.length >= 4);
    assert.equal(new Set(facts).size, 3);
    assert([title, subtitle, ...story, ...facts, look, tip].every((s) => s.trim().length > 0));
  }
  assert(stop.sources.length && stop.sources.every((url) => new URL(url).protocol === 'https:'));
}
console.log(
  'Checked perimeter streets, building clearance, street viewpoints, early loading screen, orbit picking, pin occlusion, both languages, stop order, all 15 camera targets against both eras, all 32 recordings and 90 chapter markers, embedded maps, ZIP contents, iPhone launch links, app manifests and offline checksum.'
);
