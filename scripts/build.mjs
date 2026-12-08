import { mkdir, copyFile, writeFile } from 'node:fs/promises';
import { discs } from '../src/catalogue.mjs';
import { gallery, missing } from '../src/pages.mjs';

const root = new URL('../', import.meta.url);
const output = new URL('dist/', root);
await Promise.all(['assets/', 'media/'].map(folder => mkdir(new URL(folder, output), { recursive: true })));
await Promise.all([
  copyFile(new URL('media/paper.png', root), new URL('assets/paper.png', output)),
  copyFile(new URL('media/favicon.png', root), new URL('favicon.png', output)),
  ...['styles.css', 'app.mjs', 'catalogue.mjs', 'physics.mjs', 'stage.mjs'].map(file =>
    copyFile(new URL('src/' + file, root), new URL('assets/' + file, output))),
  ...[...new Set(discs.map(disc => disc.art))].map(art =>
    copyFile(new URL('media/' + art + '.jpg', root), new URL('media/' + art + '.jpg', output))),
  writeFile(new URL('index.html', output), gallery()),
  writeFile(new URL('404.html', output), missing()),
]);
console.log('Built the DVD gallery.');
