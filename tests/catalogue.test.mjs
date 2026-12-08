import assert from 'node:assert/strict';
import { test } from 'node:test';
import { discs, imageUrl } from '../src/catalogue.mjs';
import { gallery } from '../src/pages.mjs';
import { springStep, wrap, openingPose, openingDuration, shelfCenter } from '../src/physics.mjs';

test('the DVD shelf keeps all 15 illustrated discs and contains no playback UI', () => {
  assert.equal(discs.length, 15);
  assert.equal(new Set(discs.map(disc => disc.id)).size, 15);
  assert.ok(discs.every(disc => imageUrl(disc).startsWith('/media/')));
  const html = gallery();
  assert.match(html, /3D DVD carousel/);
  assert.match(html, /Flip disc/);
  assert.doesNotMatch(html, /<audio|<video|<iframe|youtube|Add music|Tracklist/i);
});
test('a three-disc fling settles smoothly and wraps at both ends', () => {
  assert.equal(wrap(-1, discs.length), 14);
  assert.equal(wrap(discs.length, discs.length), 0);
  for (const delta of [1 / 30, 1 / 60, 1 / 120]) {
    let state = { position: 0, velocity: 4 };
    for (let i = 0; i < Math.round(.5 / delta); i++) {
      const next = springStep(state.position, state.velocity, 3, delta, 14);
      assert.ok(next.position >= state.position && next.position < 3);
      state = next;
    }
    assert.ok(Math.abs(state.position - 3) < .022);
  }
});

test('the introduction leads with one disc and brings neighbors in later', () => {
  assert.equal(openingPose(300, 0).visible, true);
  assert.equal(openingPose(300, 1).visible, false);
  assert.equal(openingPose(440, 1).visible, true);
  assert.equal(openingPose(440, -1).visible, false);
  for (const offset of [-3, -1, 0, 1, 3]) assert.equal(openingPose(openingDuration, offset).rest, 0);
});
test('the desktop shelf matches the asymmetric framing of the reference', () => {
  const hubs = [-2, -1, 0, 1].map(offset => shelfCenter(offset, 2.3));
  const targets = [[.072, .682], [.265, .593], [.5, .43], [.83, .166]];
  for (let i = 0; i < hubs.length; i++) {
    assert.ok(Math.abs(hubs[i].x + .5 - targets[i][0]) < .014);
    assert.ok(Math.abs(hubs[i].y - targets[i][1]) < .014);
  }
  assert.ok(shelfCenter(1, .61).x > .6);
});
