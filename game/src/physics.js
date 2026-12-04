// Star Atlas — probe flight physics.
// Thrust accelerates along the probe's nose, gravity pulls toward the star
// and every planet, and velocity persists: the probe drifts. Integration is
// a fixed-step semi-implicit Euler so a run is identical every time.
import {
  GRAVITY_SOFTENING,
  PLANET_GRAVITY,
  PROBE_MAX_SPEED,
  PROBE_THRUST,
  PROBE_TURN_SPEED,
  STAR_GRAVITY,
  STEP,
} from './config.js';

export function gravityAt(x, y, system) {
  let ax = 0;
  let ay = 0;
  const starDx = system.star.x - x;
  const starDy = system.star.y - y;
  const starDistSq = starDx * starDx + starDy * starDy + GRAVITY_SOFTENING;
  const starPull = STAR_GRAVITY / starDistSq;
  const starDist = Math.sqrt(starDistSq);
  ax += (starDx / starDist) * starPull;
  ay += (starDy / starDist) * starPull;
  for (const planet of system.planets) {
    const dx = planet.x - x;
    const dy = planet.y - y;
    const distSq = dx * dx + dy * dy + GRAVITY_SOFTENING;
    const pull = PLANET_GRAVITY / distSq;
    const dist = Math.sqrt(distSq);
    ax += (dx / dist) * pull;
    ay += (dy / dist) * pull;
  }
  return { ax, ay };
}

export function stepProbe(probe, input, system, dt = STEP) {
  if (input.turnLeft) probe.angle -= PROBE_TURN_SPEED * dt;
  if (input.turnRight) probe.angle += PROBE_TURN_SPEED * dt;
  const { ax, ay } = gravityAt(probe.x, probe.y, system);
  let thrustX = 0;
  let thrustY = 0;
  if (input.thrust && probe.fuel > 0) {
    thrustX = Math.cos(probe.angle) * PROBE_THRUST;
    thrustY = Math.sin(probe.angle) * PROBE_THRUST;
  }
  probe.vx += (ax + thrustX) * dt;
  probe.vy += (ay + thrustY) * dt;
  const speed = Math.hypot(probe.vx, probe.vy);
  if (speed > PROBE_MAX_SPEED) {
    probe.vx = (probe.vx / speed) * PROBE_MAX_SPEED;
    probe.vy = (probe.vy / speed) * PROBE_MAX_SPEED;
  }
  probe.x += probe.vx * dt;
  probe.y += probe.vy * dt;
  return input.thrust && probe.fuel > 0;
}

export function speedOf(probe) {
  return Math.hypot(probe.vx, probe.vy);
}

export function distanceTo(probe, body) {
  return Math.hypot(body.x - probe.x, body.y - probe.y);
}
