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
execFileSync('zip', ['-q', '-X', 'dist/roman-forum.zip', 'roman-forum-walkthrough.html']);
