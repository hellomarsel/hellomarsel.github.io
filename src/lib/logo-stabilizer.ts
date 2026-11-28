const wrapAngle = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

// Gentle support during motion, stronger alignment as the disc slows down.
export function createLogoStabilizer() {
  let localAngle = 0;
  let velocity = 0;
  let settled = true;
  return {
    reset(angle: number) { localAngle = -angle; velocity = 0; settled = true; return localAngle; },
    get sleeping() { return settled; },
    step(angle: number, deltaMs: number, speed = 0, held = false) {
      const duration = Math.max(.001, Math.min(deltaMs / 1000, .05));
      const calm = 1 / (1 + Math.pow(Math.max(0, speed) / 1.5, 2));
      const support = held ? .02 : .035 + .965 * calm;
      const stiffness = 42 * support;
      const damping = 10 * Math.sqrt(support);
      const target = localAngle - wrapAngle(angle + localAngle);
      const steps = Math.max(1, Math.ceil(duration * 120));
      const dt = duration / steps;
      for (let i = 0; i < steps; i++) {
        velocity += ((target - localAngle) * stiffness - velocity * damping) * dt;
        localAngle += velocity * dt;
      }
      settled = speed < .05 && !held && Math.abs(wrapAngle(angle + localAngle)) < .0005 && Math.abs(velocity) < .002;
      if (settled) { localAngle = target; velocity = 0; }
      return localAngle;
    },
  };
}
