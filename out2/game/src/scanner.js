// Star Atlas — the scanner.
// A scan answers: the nearest undiscovered body inside SCAN_RANGE is
// catalogued and a log entry is written. A scan of empty space finds
// nothing and still costs fuel, so the pilot scans only when close.
import { SCAN_COOLDOWN, SCAN_RANGE } from './config.js';
import { distanceTo } from './physics.js';

export function nearestScannable(probe, system) {
  let best = null;
  let bestDistance = Infinity;
  for (const body of [...system.planets, ...system.anomalies]) {
    if (body.discovered) continue;
    const d = distanceTo(probe, body) - body.radius;
    if (d < SCAN_RANGE && d < bestDistance) {
      best = body;
      bestDistance = d;
    }
  }
  return best === null ? null : { body: best, distance: bestDistance };
}

export function nearestBody(probe, system) {
  let best = null;
  let bestDistance = Infinity;
  for (const body of [...system.planets, ...system.anomalies]) {
    const d = distanceTo(probe, body) - body.radius;
    if (d < bestDistance) {
      best = body;
      bestDistance = d;
    }
  }
  return { body: best, distance: bestDistance };
}

export function tryScan(state) {
  if (state.scanCooldown > 0) return null;
  state.scanCooldown = SCAN_COOLDOWN;
  const found = nearestScannable(state.probe, state.system);
  if (found === null) {
    state.scanFlash = { text: 'SCAN: nothing in range', good: false };
    return null;
  }
  found.body.discovered = true;
  state.scanBeam = { target: found.body, remaining: 0.7 };
  state.scanFlash = { text: `SCAN: ${found.body.name} catalogued`, good: true };
  return found.body;
}
