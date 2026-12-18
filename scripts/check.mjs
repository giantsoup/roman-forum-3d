import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRoutePath } from '../src/scene/routePath.js';
import { STOPS } from '../src/data/stops.js';
import { secondaryView } from '../src/data/views.js';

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

const html = readFileSync('dist/index.html');
const sw = readFileSync('dist/sw.js', 'utf8');
assert.equal(STOPS.length, 15);
assert.deepEqual(html, readFileSync('roman-forum-walkthrough.html'));
assert.deepEqual(
  html,
  execFileSync('unzip', ['-p', 'dist/roman-forum.zip', 'roman-forum-walkthrough.html'], { maxBuffer: 25e6 })
);
assert(sw.includes(createHash('sha256').update(html).digest('hex')));
const bundle = html.toString();
assert(!bundle.includes('__GUIDE_VERSION__'));
assert(!/<script[^>]+src=|<link[^>]+rel="stylesheet"/.test(bundle));
assert((bundle.match(/data:image\/webp;base64,/g) || []).length >= 15);
const pdf = execFileSync('unzip', ['-p', 'dist/roman-forum.zip', 'START-HERE.pdf']);
assert.deepEqual(pdf, readFileSync('dist/START-HERE.pdf'));
assert(bundle.includes('id="open-in-browser"'));
for (const lang of ['en', 'pl']) {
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
    const { title, subtitle, story, look, tip } = stop[lang];
    assert([title, subtitle, ...story, look, tip].every((s) => s.length > 0));
  }
  assert(stop.sources.length && stop.sources.every((url) => new URL(url).protocol === 'https:'));
}
console.log(
  'Checked both languages, stop order, 30 camera views, embedded maps, ZIP contents, iPhone launch links, app manifests and offline checksum.'
);
