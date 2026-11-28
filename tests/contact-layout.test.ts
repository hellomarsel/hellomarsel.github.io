import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { CONTACT_PIECES } from '../src/data/contact-pieces.ts';
import { createContactLayout } from '../src/lib/contact-layout.ts';
import { createContactPhysics } from '../src/lib/contact-physics.ts';
import { seededRandom } from './helpers/random.ts';

test('each drop varies artwork sizes and order while preserving proportions and text tiles', () => {
  const first = createContactLayout(seededRandom(42));
  const second = createContactLayout(seededRandom(99));
  assert.notDeepEqual(first.spawnOrder, second.spawnOrder);
  assert.notDeepEqual(first.pieces.map(piece => piece.width), second.pieces.map(piece => piece.width));
  assert.equal(new Set(first.spawnOrder).size, CONTACT_PIECES.length);
  first.pieces.forEach((piece, i) => {
    const original = CONTACT_PIECES[i];
    assert.ok(Math.abs(piece.width / piece.height - original.width / original.height) < .000001);
    if (piece.kind === 'artwork') assert.ok(piece.width >= original.width * .85 && piece.width <= original.width * 1.9);
    else assert.equal(piece.width, original.width);
  });
  const kinds = first.spawnOrder.map(index => first.pieces[index].kind === 'artwork');
  assert.ok(kinds.slice(0, 9).some(Boolean), 'SVG shapes also enter before the text tiles');
  assert.ok(kinds.slice(9).some(kind => !kind), 'text tiles also enter among the later SVG shapes');
});

test('phone drops vary both categories and instantiate eight to ten objects', () => {
  const selections = new Set<string>();
  const counts = new Set<number>();
  for (let seed = 1; seed <= 80; seed++) {
    const layout = createContactLayout(seededRandom(Math.imul(seed, 2654435761)), { mobile: true });
    const graphics = layout.pieces.filter(piece => piece.kind === 'artwork').length;
    const text = layout.pieces.filter(piece => !piece.kind || piece.kind === 'file').length;
    assert.ok(graphics >= 3 && graphics <= 4);
    assert.ok(text >= 4 && text <= 5);
    assert.ok(layout.pieces.length >= 8 && layout.pieces.length <= 10);
    assert.ok(layout.pieces.some(piece => piece.label === 'Good design'));
    assert.equal(layout.pieces.filter(piece => piece.kind === 'logo').length, 1);
    assert.equal(new Set(layout.sourceIndices).size, layout.pieces.length);
    layout.sourceIndices.forEach((source, index) => assert.equal(layout.pieces[index].label, CONTACT_PIECES[source].label));
    selections.add(layout.sourceIndices.join(',')); counts.add(layout.pieces.length);
  }
  assert.ok(selections.size > 30);
  assert.equal(counts.size, 3);
});

test('varied layouts settle within desktop and mobile bounds and survive a resize', () => {
  for (const width of [320, 520, 700]) for (const seed of [1, 42, 99, 617]) {
    const height = width < 400 ? 300 : 390;
    const world = createContactPhysics(width, height, { random: seededRandom(seed) });
    world.settle();
    assert.ok(world.sleeping, `all shuffled pieces have entered and settled: ${width}, ${seed}`);
    for (const body of world.bodies) {
      assert.ok(Number.isFinite(body.angle));
      assert.ok(body.bounds.min.x > -3 && body.bounds.max.x < width + 3);
      assert.ok(body.bounds.min.y > -3 && body.bounds.max.y < height + 3);
      assert.ok(world.grab(body.position.x, body.position.y));
      assert.ok(world.isHeld(body), 'shuffled spawning still grabs the visible matching body');
      world.release(false);
    }
    const resized = createContactPhysics(width + 40, height, { layout: world.layout });
    assert.equal(resized.layout, world.layout, 'resizing preserves artwork sizes and drop order');
    resized.dispose(); world.dispose();
  }
});


test('pieces become visible only after entering the active simulation', () => {
  const world = createContactPhysics(700, 450, { random: seededRandom(42) });
  assert.ok(world.bodies.every(body => !world.isActive(body)));
  world.step(1000 / 120);
  assert.equal(world.bodies.filter(body => world.isActive(body)).length, 1);
  assert.ok(world.isActive(world.bodies[world.layout.spawnOrder[0]]));
  world.settle();
  assert.ok(world.bodies.every(body => world.isActive(body)));
  world.dispose();
});

test('phone pieces fall, settle and remain draggable at both fast and slow frame rates', () => {
  for (const width of [272, 342, 382]) for (const seed of [1, 42, 99]) for (const delta of [1000 / 60, 1000 / 20]) {
    const world = createContactPhysics(width, 340, { mobile: true, random: seededRandom(seed) });
    const desktop = createContactPhysics(width, 340, { random: seededRandom(seed) });
    assert.equal(world.scale, desktop.scale * 1.34);
    const first = world.bodies[world.layout.spawnOrder[0]];
    const startY = first.position.y;
    for (let i = 0; i < Math.ceil(800 / delta); i++) world.step(delta);
    assert.ok(first.position.y > startY + 30, 'gravity advances instead of leaving a hanging piece');
    for (let i = 0; i < Math.ceil(25000 / delta); i++) world.step(delta);
    assert.ok(world.sleeping, 'pieces settle naturally without force-sleeping');
    assert.ok(world.bodies.every(body => world.isActive(body)));
    assert.ok(world.bodies.every(body => body.bounds.min.x > -3 && body.bounds.max.x < width + 3 && body.bounds.min.y > -3 && body.bounds.max.y < 343));
    const top = [...world.bodies].sort((a, b) => a.position.y - b.position.y)[0];
    assert.ok(world.grab(top.position.x, top.position.y));
    world.move(width / 2, 50);
    for (let i = 0; i < 50; i++) world.step(1000 / 60);
    assert.ok(world.isHeld(top), 'touch dragging wakes a settled phone piece');
    world.release(false);
    world.dispose(); desktop.dispose();
  }
});


test('the flower collision envelope contains every visible petal', () => {
  const svg = readFileSync(new URL('../public/assets/contact/shapes/flower.svg', import.meta.url), 'utf8');
  const path = svg.match(/d="([^"]+)"/)![1].split('Z')[0];
  const numbers = path.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
  const hull = CONTACT_PIECES.find(piece => piece.label === 'Flower')!.outline!;
  let from = numbers.slice(0, 2);
  for (let i = 2; i < numbers.length; i += 6) {
    const [ax, ay, bx, by, cx, cy] = numbers.slice(i, i + 6);
    for (let sample = 0; sample <= 100; sample++) {
      const t = sample / 100; const u = 1 - t;
      const x = (u ** 3 * from[0] + 3 * u ** 2 * t * ax + 3 * u * t ** 2 * bx + t ** 3 * cx) / 212;
      const y = (u ** 3 * from[1] + 3 * u ** 2 * t * ay + 3 * u * t ** 2 * by + t ** 3 * cy) / 235;
      hull.forEach(([a, b], edge) => {
        const [c, d] = hull[(edge + 1) % hull.length];
        assert.ok((c - a) * (y - b) - (d - b) * (x - a) >= -1e-6, 'a petal extends beyond the collision envelope');
      });
    }
    from = [cx, cy];
  }
});
