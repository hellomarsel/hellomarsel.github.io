import Matter from 'matter-js';
import { createContactLayout, type ContactLayout } from './contact-layout';

const { Bodies, Body, Composite, Constraint, Engine, Query, Sleeping } = Matter;
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const limit = (x: number, y: number, max: number) => {
  const ratio = Math.min(1, max / (Math.hypot(x, y) || 1));
  return { x: x * ratio, y: y * ratio };
};

function convexHull(points: Matter.Vector[]) {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  const cross = (a: Matter.Vector, b: Matter.Vector, c: Matter.Vector) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  const half = (vertices: Matter.Vector[]) => {
    const result: Matter.Vector[] = [];
    for (const point of vertices) {
      while (result.length > 1 && cross(result[result.length - 2], result[result.length - 1], point) <= 0) result.pop();
      result.push(point);
    }
    result.pop();
    return result;
  };
  return [...half(sorted), ...half([...sorted].reverse())];
}

export function createContactPhysics(width: number, height: number, options: { layout?: ContactLayout; random?: () => number; mobile?: boolean } = {}) {
  const layout = options.layout ?? createContactLayout(options.random, { mobile: options.mobile });
  const mobile = options.mobile === true;
  const scale = Math.min(1, width / 600, (mobile ? Math.max(360, height) : height) / 450) * (mobile ? 1.34 : 1);
  const engine = Engine.create({ enableSleeping: true, positionIterations: mobile ? 8 : 12, velocityIterations: mobile ? 6 : 10, constraintIterations: mobile ? 3 : 4 });
  engine.gravity.y = .85;
  const walls = [
    Bodies.rectangle(width / 2, height + 50, width + 200, 100, { isStatic: true, friction: .6 }),
    Bodies.rectangle(-50, height / 2, 100, height + 1000, { isStatic: true }),
    Bodies.rectangle(width + 50, height / 2, 100, height + 1000, { isStatic: true }),
    Bodies.rectangle(width / 2, -250, width + 200, 100, { isStatic: true }),
  ];
  const renderOffsets: Matter.Vector[] = [];
  const bodies = layout.pieces.map((piece, index) => {
    const w = piece.width * scale; const h = piece.height * scale;
    const ratio = layout.positions[index];
    const x = clamp(ratio * width, w / 2 + 8, width - w / 2 - 8);
    const options = { restitution: .2, friction: piece.circle ? .18 : .4, frictionStatic: .7, frictionAir: .008, density: .002, sleepThreshold: 70 };
    // Convex envelopes follow the SVG silhouettes; no invisible rectangular tiles.
    const points = piece.outline?.map(([px, py]) => ({ x: px * w, y: py * h }));
    const hull = points ? convexHull(points) : undefined;
    const centre = hull ? Matter.Vertices.centre(hull) : { x: w / 2, y: h / 2 };
    renderOffsets.push({ x: w / 2 - centre.x, y: h / 2 - centre.y });
    const body = piece.circle ? Bodies.circle(x, -h, w / 2, options) : hull ? Bodies.fromVertices(x, -h, [hull], options) : Bodies.rectangle(x, -h, w, h, { ...options, chamfer: { radius: Math.min((piece.kind === 'file' ? 14 : 22) * scale, h / 2) } });
    Body.setAngle(body, layout.angles[index]);
    // Matter inflates polygon inertia fourfold; use the geometric inertia here.
    Body.setInertia(body, body.inertia / 4);
    return body;
  });
  const previousPoses = new Map(bodies.map(body => [body, { x: body.position.x, y: body.position.y, angle: body.angle }]));
  Composite.add(engine.world, walls);
  let elapsed = 0;
  let spawned = 0;
  const activeBodies: Matter.Body[] = [];
  let accumulator = 0;
  let held: { body: Matter.Body; joint: Matter.Constraint; local: Matter.Vector; target: Matter.Vector; air: number } | null = null;
  // One step per 60 Hz frame on phones; desktop precision remains unchanged.
  const fixedStep = 1000 / (mobile ? 60 : 120);

  // A real off-centre joint leaves inertia and gravity active while dragging.
  // Follow the hand directly; bound long jumps without throttling every pointer move.
  const dragStep = () => {
    if (!held) return;
    const { body, joint, target } = held;
    Sleeping.set(body, false);
    const offset = Matter.Vector.rotate(held.local, body.angle);
    const anchor = { x: body.position.x + offset.x, y: body.position.y + offset.y };
    // Matter bounds include velocity padding. Using them here moves a stationary
    // anchor as soon as gravity acts and can lift an edge off the floor.
    const minX = body.circleRadius ? -body.circleRadius : Math.min(...body.vertices.map(vertex => vertex.x)) - body.position.x;
    const maxX = body.circleRadius ? body.circleRadius : Math.max(...body.vertices.map(vertex => vertex.x)) - body.position.x;
    const minY = body.circleRadius ? -body.circleRadius : Math.min(...body.vertices.map(vertex => vertex.y)) - body.position.y;
    const maxY = body.circleRadius ? body.circleRadius : Math.max(...body.vertices.map(vertex => vertex.y)) - body.position.y;
    const desired = {
      x: clamp(target.x, -minX + offset.x + 1, width - maxX + offset.x - 1),
      y: clamp(target.y, -minY + offset.y - .5, height - maxY + offset.y + .5),
    };
    const reach = limit(desired.x - anchor.x, desired.y - anchor.y, 96 * scale);
    joint.pointA = { x: anchor.x + reach.x, y: anchor.y + reach.y };
  };
  const step = (delta: number) => {
    accumulator += Math.min(delta, 50);
    while (accumulator >= fixedStep) {
      elapsed += fixedStep;
      while (spawned < bodies.length && elapsed >= spawned * 170) {
        const body = bodies[layout.spawnOrder[spawned]];
        // Wait for a clear entrance instead of inserting a new body through a
        // falling neighbour and letting collision correction push them apart.
        if (Query.collides(body, activeBodies).length) break;
        Composite.add(engine.world, body);
        activeBodies.push(body);
        Body.setAngularVelocity(body, (spawned % 2 ? -1 : 1) * .008);
        Body.setVelocity(body, { x: (spawned % 2 ? -1 : 1) * .4, y: 0 });
        spawned++;
      }
      dragStep();
      for (const body of activeBodies) {
        const pose = previousPoses.get(body)!;
        pose.x = body.position.x; pose.y = body.position.y; pose.angle = body.angle;
      }
      Engine.update(engine, fixedStep);
      for (const body of activeBodies) {
        if (body.isStatic) continue;
        const maxSpeed = (held?.body === body ? 60 : 14) * scale;
        const velocity = limit(body.velocity.x, body.velocity.y, maxSpeed);
        if (Math.hypot(body.velocity.x, body.velocity.y) > maxSpeed) Body.setVelocity(body, velocity);
        if (Math.abs(body.angularVelocity) > .14) Body.setAngularVelocity(body, clamp(body.angularVelocity, -.14, .14));
      }
      accumulator -= fixedStep;
    }
  };
  const release = (throwPiece = true) => {
    if (!held) return;
    const { body, joint, air } = held;
    Composite.remove(engine.world, joint);
    body.frictionAir = air;
    Sleeping.set(body, false);
    // Preserve the body's motion, including its natural rotation, without a boost.
    Body.setVelocity(body, throwPiece ? limit(body.velocity.x, body.velocity.y, 13 * scale) : { x: 0, y: 0 });
    Body.setAngularVelocity(body, throwPiece ? clamp(body.angularVelocity, -.12, .12) : 0);
    held = null;
  };
  return {
    bodies, renderOffsets, layout, scale, step, mobile,
    renderPose(body: Matter.Body) {
      if (!mobile) return { x: body.position.x, y: body.position.y, angle: body.angle };
      const previous = previousPoses.get(body)!;
      // Paint between fixed physics ticks, including on 90/120 Hz screens.
      const alpha = accumulator / fixedStep;
      return {
        x: previous.x + (body.position.x - previous.x) * alpha,
        y: previous.y + (body.position.y - previous.y) * alpha,
        angle: previous.angle + (body.angle - previous.angle) * alpha,
      };
    },
    isActive(body: Matter.Body) { return activeBodies.includes(body); },
    isHeld(body: Matter.Body) { return held?.body === body; },
    get sleeping() { return spawned === bodies.length && !held && bodies.every(body => body.isSleeping); },
    settle() { for (let i = 0; i < 600; i++) step(1000 / 60); bodies.forEach(body => Sleeping.set(body, true)); },
    grab(x: number, y: number) {
      release(false);
      const body = Query.point(bodies.filter(body => activeBodies.includes(body)), { x, y }).at(-1);
      if (!body) return false;
      Sleeping.set(body, false);
      const offset = { x: x - body.position.x, y: y - body.position.y };
      const joint = Constraint.create({ bodyB: body, pointB: { ...offset }, pointA: { x, y }, length: 0, stiffness: .12, damping: .04 });
      held = { body, joint, local: Matter.Vector.rotate(offset, -body.angle), target: { x, y }, air: body.frictionAir };
      body.frictionAir = .012;
      Composite.add(engine.world, joint);
      return true;
    },
    move(x: number, y: number) { if (held) held.target = { x, y }; },
    release,
    dispose() { release(false); Composite.clear(engine.world, false); Engine.clear(engine); },
  };
}
