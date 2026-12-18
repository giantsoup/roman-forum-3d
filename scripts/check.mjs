import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { STOPS } from '../src/data/stops.js';
import { secondaryView } from '../src/data/views.js';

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
  'Checked both languages, stop order, 30 camera views, embedded maps, ZIP contents and offline checksum.'
);
