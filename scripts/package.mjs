import { createHash } from 'node:crypto';
import { readFile, writeFile, copyFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';

const html = await readFile('dist/index.html', 'utf8');
const sha = (data) => createHash('sha256').update(data).digest('hex');
const worker = await readFile('scripts/sw.js', 'utf8');
const version = sha(html + worker).slice(0, 16);
const bundle = html.replaceAll('__GUIDE_VERSION__', version);
await writeFile('dist/index.html', bundle);
await writeFile(
  'dist/sw.js',
  worker.replaceAll('__GUIDE_VERSION__', version).replace('__GUIDE_DIGEST__', sha(bundle))
);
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
