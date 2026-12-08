import assert from 'node:assert/strict';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { test } from 'node:test';
import { discs, imageUrl } from '../src/catalogue.mjs';

test('preview serves every document and media item with the expected HTTP behavior', { timeout: 60000 }, async (t) => {
  const port = 4317;
  const processOptions = { stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, PORT: String(port) } };
  const build = spawn(process.execPath, ['scripts/build.mjs'], processOptions);
  const [built] = await once(build, 'exit');
  assert.equal(built, 0);

  const server = spawn(process.execPath, ['scripts/serve.mjs'], processOptions);
  t.after(() => server.kill());
  const ready = new Promise((resolve, reject) => {
    server.stdout.once('data', resolve);
    server.once('exit', (code) => reject(new Error('Preview exited with code ' + code)));
    server.once('error', reject);
  });
  await ready;
  const get = (path, options) => fetch('http://127.0.0.1:' + port + path, options);

  for (const path of ['/']) {
    const response = await get(path);
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get('content-type'), /^text\/html/);
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    assert.match(response.headers.get('content-security-policy'), /media-src 'none'/);
    assert.match(response.headers.get('content-security-policy'), /frame-src 'none'/);
    assert.match(await response.text(), /<main [^>]*id="main"/);
  }

  for (const disc of discs) {
    const response = await get(imageUrl(disc));
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), 'image/jpeg');
    assert.equal(new Uint8Array(await response.arrayBuffer())[0], 0xff);

  }
  for (const script of ['app', 'stage', 'catalogue', 'physics']) {
    const response = await get('/assets/' + script + '.mjs', { method: 'HEAD' });
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /^text\/javascript/);
    assert.equal(await response.text(), '');
  }

  assert.equal((await get('/archive/')).status,404);
  assert.equal((await get('/track/lollypop-lagelu/')).status,404);
  assert.equal((await get('/assets/library.mjs')).status,404);
  const asset = await get(imageUrl(discs[0]),{headers:{Range:'bytes=0-2'}});
  assert.equal(asset.status,206);
  assert.equal((await asset.arrayBuffer()).byteLength,3);
  assert.equal((await get('/track/tidal-echo/')).status,404);
  assert.equal((await get('/audio/tidal-echo.wav')).status,404);
  const missing = await get('/track/unknown/');
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /Page not found/);
  assert.equal((await get('/', { method: 'POST' })).status, 405);
  assert.equal((await get('/%5csecret')).status, 400);
});
