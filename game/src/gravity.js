// Star Atlas — gravity slingshots and the trajectory preview.
// Before the pilot commits thrust, the game draws where gravity alone will
// carry the probe: a dotted arc that bends around the star and planets.
// A slingshot is visible before it happens, so routing past a planet is a
// decision the pilot can see, not a guess.
import { TRAJECTORY_STEPS, TRAJECTORY_STEP_SECONDS } from './config.js';
import { gravityAt } from './physics.js';

export function predictTrajectory(probe, system, steps = TRAJECTORY_STEPS) {
  const points = [];
  let x = probe.x;
  let y = probe.y;
  let vx = probe.vx;
  let vy = probe.vy;
  const dt = TRAJECTORY_STEP_SECONDS;
  for (let i = 0; i < steps; i++) {
    const { ax, ay } = gravityAt(x, y, system);
    vx += ax * dt;
    vy += ay * dt;
    x += vx * dt;
    y += vy * dt;
    points.push({ x, y });
    const toStar = Math.hypot(x - system.star.x, y - system.star.y);
    if (toStar < system.star.radius) break;
  }
  return points;
}

// How much speed a flyby of `body` would add along the probe's path:
// a rough slingshot score the HUD can quote for the nearest planet.
export function slingshotGain(probe, body) {
  const dx = body.x - probe.x;
  const dy = body.y - probe.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 1) return 0;
  const toward = (dx * probe.vx + dy * probe.vy) / dist;
  const speed = Math.hypot(probe.vx, probe.vy);
  if (speed < 1) return 0;
  return Math.max(0, (toward / speed) * (body.radius / Math.max(dist, body.radius)));
}
