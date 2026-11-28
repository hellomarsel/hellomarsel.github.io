import assert from 'node:assert/strict';
import test from 'node:test';
import { rebaseCarousel, visibleCarouselSlots, wrapCarouselIndex } from '../src/lib/carousel-motion.ts';

test('visible slots preserve the centre, neighbours and wrap seam for small and large galleries', () => {
  assert.deepEqual(visibleCarouselSlots(0, 0, false), []);
  assert.deepEqual(visibleCarouselSlots(0, 3, false), [{ index: 0, offset: 0 }, { index: 1, offset: 1 }, { index: 2, offset: 2 }]);
  for (const count of [5, 6, 17, 10000]) {
    for (const position of [0, .5, count - .5, count, -1, -count - .25]) {
      const slots = visibleCarouselSlots(position, count, true);
      assert.ok(slots.length <= 9);
      assert.equal(new Set(slots.map(slot => slot.index)).size, slots.length);
      assert.ok(slots.every(slot => slot.index >= 0 && slot.index < count && Math.abs(slot.offset) <= 4 && Math.abs(slot.offset) < count / 2));
      const centre = slots.find(slot => slot.index === wrapCarouselIndex(Math.round(position), count));
      assert.ok(centre && Math.abs(centre.offset) <= .5);
    }
  }
});

test('rebasing during 100000 uninterrupted steps preserves movement and gallery geometry', () => {
  const count = 17;
  for (const direction of [-1, 1]) {
    let position = 0; let target = 0;
    for (let i = 0; i < 100000; i++) {
      target += direction;
      position += (target - position) * .7;
      const remaining = target - position;
      const before = visibleCarouselSlots(position, count, true);
      const rebased = rebaseCarousel(position, target, count);
      assert.ok(Math.abs(rebased.position) < count);
      assert.ok(Math.abs((rebased.target - rebased.position) - remaining) < 1e-10);
      const after = visibleCarouselSlots(rebased.position, count, true);
      assert.deepEqual(after.map(slot => slot.index), before.map(slot => slot.index));
      after.forEach((slot, index) => assert.ok(Math.abs(slot.offset - before[index].offset) < 1e-10));
      position = rebased.position; target = rebased.target;
    }
  }
});
