import test from 'node:test';
import assert from 'node:assert/strict';
import Matter from 'matter-js';
import { createContactPhysics as createPhysics } from '../src/lib/contact-physics.ts';
import { seededRandom } from './helpers/random.ts';
import { createContactLayout } from '../src/lib/contact-layout.ts';
import { CONTACT_PIECES } from '../src/data/contact-pieces.ts';

const createContactPhysics = (width: number, height: number) => createPhysics(width, height, { random: seededRandom(42) });

import { isPricePath, priceShareUrl } from '../src/hooks/usePriceRoute.ts';

for (const width of [320, 520, 700]) test(`physics settles inside a ${width}px container`, () => {
  const height = width < 400 ? 300 : 390;
  const world = createContactPhysics(width, height);
  world.settle();
  for (const body of world.bodies) {
    assert.ok(Number.isFinite(body.position.x) && Number.isFinite(body.angle));
    assert.ok(body.bounds.min.x > -3 && body.bounds.max.x < width + 3, `horizontal bounds ${JSON.stringify(body.bounds)}`);
    assert.ok(body.bounds.min.y > -3 && body.bounds.max.y < height + 3, `vertical bounds ${JSON.stringify(body.bounds)}`);
  }
  assert.ok(world.sleeping);
  world.dispose();
});
test('pieces wake for dragging and return to the simulation after release', () => {
  const world = createContactPhysics(520, 390);
  world.settle();
  const body = world.bodies[0];
  const initialY = body.position.y;
  assert.ok(world.grab(body.position.x, body.position.y));
  world.move(260, 80);
  for (let i = 0; i < 60; i++) world.step(1000 / 60);
  assert.ok(body.position.y < initialY - 30);
  world.release();
  for (let i = 0; i < 500; i++) world.step(1000 / 60);
  assert.ok(body.bounds.max.y < 393);
  world.dispose();
});
test('price route supports static-host trailing slash and any origin', () => {
  assert.ok(isPricePath('/price'));
  assert.ok(isPricePath('/price/'));
  assert.equal(isPricePath('/pricing'), false);
  assert.equal(isPricePath('/price/other'), false);
  assert.equal(priceShareUrl('http://127.0.0.1:3000'), 'http://127.0.0.1:3000/price');
  assert.equal(priceShareUrl('https://example.com'), 'https://example.com/price');
});

function isolatedPiece() {
  const world = createContactPhysics(700, 500);
  world.settle();
  const body = world.bodies.find(body => body.circleRadius)!;
  Matter.Body.setPosition(body, { x: 350, y: 130 });
  world.grab(350, 130);
  return { world, body };
}

test('small throws retain momentum and strong throws have a smooth speed limit', () => {
  const velocities = [20, 80, 240].map(distance => {
    const { world, body } = isolatedPiece();
    // Measure release momentum without a random neighbour immediately catching the disc.
    world.bodies.filter(other => other !== body).forEach((other, i) => {
      Matter.Body.setPosition(other, { x: 2500 + i * 400, y: -1000 });
      Matter.Sleeping.set(other, true);
    });
    for (let i = 1; i <= 12; i++) {
      world.move(350 + distance * i / 12, 130);
      world.step(1000 / 120);
    }
    world.release();
    const velocity = Math.hypot(body.velocity.x, body.velocity.y);
    const before = body.position.x;
    world.step(1000 / 60);
    assert.ok(body.position.x > before, 'release continues the actual hand motion');
    assert.ok(velocity <= 13.01, 'fast gesture cannot launch a piece uncontrollably');
    world.dispose();
    return velocity;
  });
  assert.ok(velocities[0] > 1);
  assert.ok(velocities[1] > velocities[0]);
  assert.ok(velocities[2] >= velocities[1] - .01);
});

test('holding against a wall stays still and does not store a launch impulse', () => {
  const { world, body } = isolatedPiece();
  world.move(2000, 130);
  for (let i = 0; i < 180; i++) world.step(1000 / 60);
  const position = { ...body.position };
  for (let i = 0; i < 120; i++) world.step(1000 / 60);
  assert.ok(Math.hypot(body.position.x - position.x, body.position.y - position.y) < .05);
  assert.ok(body.bounds.max.x <= 700);
  world.release();
  assert.ok(Math.hypot(body.velocity.x, body.velocity.y) < .05);
  world.dispose();
});

test('pressing into the pile does not escape the floor or accumulate shaking', () => {
  const { world, body } = isolatedPiece();
  world.move(350, 1000);
  for (let i = 0; i < 300; i++) world.step(1000 / 60);
  const positions: number[] = [];
  for (let i = 0; i < 120; i++) { world.step(1000 / 60); positions.push(body.position.y); }
  assert.ok(Math.max(...positions) - Math.min(...positions) < 1);
  world.release();
  for (let i = 0; i < 300; i++) world.step(1000 / 60);
  for (const piece of world.bodies) assert.ok(piece.bounds.max.y < 503);
  world.dispose();
});

test('cancelled drag drops without a throw', () => {
  const { world, body } = isolatedPiece();
  world.move(450, 80);
  world.step(1000 / 60);
  world.release(false);
  assert.ok(Math.hypot(body.velocity.x, body.velocity.y) < .01);
  assert.ok(!body.isStatic);
  world.dispose();
});

test('quick back-and-forth gestures follow the pointer without a speed bottleneck', () => {
  const world = createContactPhysics(1000, 800);
  world.settle();
  const body = world.bodies.find(body => body.circleRadius)!;
  Matter.Body.setPosition(body, { x: 300, y: 140 });
  assert.ok(world.grab(300, 140));
  for (const direction of [1, -1, 1]) {
    const start = direction === 1 ? 300 : 720;
    for (let i = 1; i <= 12; i++) {
      const pointerX = start + direction * i * 35;
      world.move(pointerX, 140);
      world.step(1000 / 120);
      if (i > 4) assert.ok(Math.abs(body.position.x - pointerX) < 6, 'the piece catches up during a 4200px/s gesture');
      assert.ok(Math.abs(body.position.x - pointerX) < 36, 'even a direction reversal stays within one physics step of the hand');
    }
  }
  world.release();
  assert.ok(Math.hypot(body.velocity.x, body.velocity.y) <= 13.01);
  world.dispose();
});

test('lifting a rectangle by either edge lets its opposite end hang down', () => {
  for (const edge of [-1, 1]) {
    const world = createContactPhysics(1000, 800);
    world.settle();
    const body = world.bodies[0];
    Matter.Body.setPosition(body, { x: 500, y: 150 });
    Matter.Body.setAngle(body, 0);
    const hand = { x: 500 + edge * 85, y: 150 };
    assert.ok(world.grab(hand.x, hand.y));
    for (let i = 0; i < 120; i++) world.step(1000 / 120);
    assert.ok(Math.abs(Math.sin(body.angle)) > .5, 'an edge grab starts swinging within a second');
    for (let i = 0; i < 480; i++) world.step(1000 / 120);
    assert.ok(!body.isStatic, 'holding must preserve a dynamic body');
    assert.ok(body.position.y > hand.y + 65, 'the centre of mass hangs below the held edge');
    assert.ok(Math.abs(body.position.x - hand.x) < 12, 'the piece settles underneath the hand');
    assert.ok(Math.abs(Math.sin(body.angle)) > .95, 'the long side swings into a vertical position');
    world.release();
    world.dispose();
  }
});

test('holding either edge of a resting piece does not lift it without pointer movement', () => {
  for (const width of [320, 700, 1000]) for (const edge of [-1, 1]) {
    const world = createContactPhysics(width, 800);
    world.settle();
    const body = world.bodies[0];
    world.bodies.slice(1).forEach((other, i) => {
      Matter.Body.setPosition(other, { x: 2500 + i * 400, y: -1000 });
      Matter.Sleeping.set(other, true);
    });
    Matter.Body.setAngle(body, 0);
    const floorY = 800 - 32 * world.scale;
    Matter.Body.setPosition(body, { x: width / 2, y: floorY });
    Matter.Body.setVelocity(body, { x: 0, y: 0 });
    Matter.Body.setAngularVelocity(body, 0);
    assert.ok(world.grab(width / 2 + edge * 82 * world.scale, floorY));
    for (let frame = 0; frame < 360; frame++) {
      world.step(1000 / 120);
      assert.ok(body.position.y > floorY - 1, 'a stationary hand does not pull the piece upwards');
      assert.ok(Math.abs(body.angle) < .025, 'the piece stays on the floor');
    }
    world.dispose();
  }
});

test('staggered pieces enter without collision correction jumps during free fall', () => {
  for (const width of [320, 520, 700]) {
    // Put every entrance in the same lane: the next piece must wait for clearance.
    // This isolates insertion from legitimate collisions in mixed random layouts.
    const layout = createContactLayout(seededRandom(42));
    layout.positions.fill(.5);
    layout.angles.fill(0);
    layout.pieces = CONTACT_PIECES.map(piece => ({ ...piece }));
    const world = createPhysics(width, 800, { layout });
    const previous = world.bodies.map(body => body.position.y);
    const displacement = previous.map(() => 0);
    for (let frame = 0; frame < 400; frame++) {
      world.step(1000 / 120);
      world.bodies.forEach((body, index) => {
        const dy = body.position.y - previous[index];
        if (body.position.y > 0 && body.position.y < 150) {
          assert.ok(Math.abs(dy - displacement[index]) < .15, 'new pieces must not push falling neighbours sideways or upwards');
        }
        previous[index] = body.position.y;
        displacement[index] = dy;
      });
    }
    world.dispose();
  }
});


