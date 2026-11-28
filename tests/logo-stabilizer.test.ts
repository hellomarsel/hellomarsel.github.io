import test from 'node:test';
import assert from 'node:assert/strict';
import { createLogoStabilizer } from '../src/lib/logo-stabilizer.ts';

for (const direction of [-1, 1]) test('logo rotates freely at speed and aligns progressively while slowing: ' + direction, () => {
  const stabilizer = createLogoStabilizer();
  let angle = 0;
  const original = stabilizer.reset(angle);
  let local = original;
  for (let frame = 0; frame < 130; frame++) {
    angle += direction * .15;
    local = stabilizer.step(angle, 1000 / 60, 12);
    assert.ok(Math.abs(local - original) < 1, 'support must not cancel a fast spin');
  }
  angle = direction * 1.5; stabilizer.reset(0);
  const tilt = Math.abs(angle);
  for (let frame = 0; frame < 60; frame++) local = stabilizer.step(angle, 1000 / 60, .8);
  assert.ok(Math.abs(Math.atan2(Math.sin(angle + local), Math.cos(angle + local))) < tilt * .3, 'stabilization starts before complete rest');
  for (let frame = 0; frame < 180; frame++) local = stabilizer.step(angle, 1000 / 60, 0);
  assert.ok(Math.abs(Math.sin(angle + local)) < .001);
  assert.ok(Math.cos(angle + local) > .999);
  assert.ok(stabilizer.sleeping);
});

test('reset keeps the logo upright when resizing or using reduced motion', () => {
  const stabilizer = createLogoStabilizer();
  for (const angle of [0, Math.PI, -12, 30]) assert.equal(angle + stabilizer.reset(angle), 0);
  assert.ok(stabilizer.sleeping);
});
