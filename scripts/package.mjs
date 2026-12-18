import { createHash } from 'node:crypto';
import { readFile, writeFile, copyFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';

// Vite puts the entire inline module in the head. Stream the small loading UI
// first so progress and retry controls work even during a slow download.
const built = await readFile('dist/index.html', 'utf8');
const start = built.indexOf('<script type="module"');
const end = built.indexOf('</script>', start) + '</script>'.length;
if (start < 0 || end <= start) throw new Error('Expected an inline guide module');
const startup = await readFile('public/startup.js', 'utf8');
const html = (built.slice(0, start) + built.slice(end))
  .replace(/<script id="startup"[^>]*><\/script>/, () => `<script id="startup">${startup}</script>`)
  .replace('</body>', () => built.slice(start, end) + '</body>');
const sha = (data) => createHash('sha256').update(data).digest('hex');
const worker = await readFile('scripts/sw.js', 'utf8');
const version = sha(html + worker + (await readFile('public/update.html', 'utf8'))).slice(0, 16);
const bundle = html.replaceAll('__GUIDE_VERSION__', version);
await writeFile('dist/index.html', bundle);
await writeFile('dist/sw.js', worker);
await writeFile('dist/guide.json', JSON.stringify({ version, sha256: sha(bundle) }));
await copyFile('dist/index.html', 'roman-forum-walkthrough.html');
for (const lang of ['en', 'pl']) {
  const manifest = {
    id: './',
    name: 'Forum Romanum 3D',
    short_name: 'Forum 3D',
    lang,
    start_url: './?lang=' + lang + '&installed=1',
    scope: './',
    display: 'standalone',
    theme_color: '#9c361c',
    background_color: '#9c361c',
    icons: [192, 512].map((n) => ({
      src: './forum-' + n + '.png',
      sizes: n + 'x' + n,
      type: 'image/png'
    }))
  };
  await writeFile('dist/guide-' + lang + '.webmanifest', JSON.stringify(manifest));
}
execFileSync('zip', [
  '-q',
  '-j',
  '-X',
  'dist/roman-forum.zip',
  'dist/START-HERE.pdf',
  'roman-forum-walkthrough.html'
]);
