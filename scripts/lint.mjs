import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const folders = ['src', 'scripts', 'tests'];
let count = 0;
for (const folder of folders) {
  const directory = new URL('../' + folder + '/', import.meta.url);
  for (const name of await readdir(directory)) {
    if (!/\.(mjs|css)$/.test(name)) continue;
    const file = new URL(name, directory);
    const source = await readFile(file, 'utf8');
    if (/[^\S\r\n]+\r?$/m.test(source) || !source.endsWith('\n')) {
      throw new Error('Unexpected whitespace in ' + folder + '/' + name);
    }
    if (name.endsWith('.mjs')) {
      const result = spawnSync(process.execPath, ['--check', fileURLToPath(file)], { stdio: 'inherit' });
      if (result.error) throw result.error;
      if (result.status !== 0) process.exit(result.status || 1);
    }
    count++;
  }
}
console.log('Checked syntax and source whitespace in ' + count + ' files.');
