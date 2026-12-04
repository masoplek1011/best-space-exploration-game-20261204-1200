// Star Atlas — deterministic staged scenes for screenshots.
// Each ?shot= scene is built from the same seeded system and fixed numbers,
// so the same URL always renders the same frame. No input, no clock, no
// randomness: the cover, the slingshot and the end screen are reproducible.
import { CAMERA_ZOOM, FUEL_START } from './config.js';
import { addDiscovery, createAtlas } from './atlas.js';
import { createFuel } from './fuel.js';
import { predictTrajectory } from './gravity.js';
import { nearestBody } from './scanner.js';
import { generateSystem } from './worldgen.js';

function baseState(system, probe, fuelAmount, phase) {
  const fuel = createFuel();
  fuel.amount = fuelAmount;
  const atlas = createAtlas(system);
  const state = {
    system,
    probe,
    fuel,
    atlas,
    phase,
    camera: { x: probe.x, y: probe.y, zoom: CAMERA_ZOOM },
    trajectory: [],
    scanBeam: null,
    scanFlash: null,
    scanCooldown: 0,
    particles: [],
    nearest: null,
    thrusting: false,
    won: false,
  };
  state.nearest = nearestBody(probe, system);
  return state;
}

function markDiscovered(state, bodies) {
  for (const body of bodies) {
    body.discovered = true;
    addDiscovery(state.atlas, body, state.fuel.amount);
  }
}

export function buildShotState(shot, seed) {
  const system = generateSystem(seed);
  if (shot === 'start') {
    const probe = {
      x: 420, y: -160, vx: 24, vy: 8, angle: 0.4, fuel: FUEL_START,
    };
    const state = baseState(system, probe, FUEL_START, 'title');
    // Shift the camera so the probe sits bottom-right, clear of the title text.
    state.camera = { x: probe.x - 436, y: probe.y - 400, zoom: CAMERA_ZOOM };
    state.trajectory = predictTrajectory(probe, system);
    return state;
  }

  if (shot === 'cover') {
    const target = system.planets[2];
    const probe = {
      x: target.x - target.radius - 130,
      y: target.y - 60,
      vx: 70, vy: -25, angle: 0.15, fuel: 78,
    };
    const state = baseState(system, probe, 78, 'playing');
    markDiscovered(state, [system.planets[0], system.planets[1], target, system.anomalies[0]]);
    state.scanBeam = { target, remaining: 0.7 };
    state.scanFlash = { text: `SCAN: ${target.name} catalogued`, good: true };
    state.thrusting = true;
    state.trajectory = predictTrajectory(probe, system);
    state.nearest = nearestBody(probe, system);
    return state;
  }

  if (shot === 'slingshot') {
    const probe = {
      x: 480, y: 260, vx: -30, vy: -150, angle: -1.85, fuel: 61,
    };
    const state = baseState(system, probe, 61, 'playing');
    markDiscovered(state, [system.planets[4], system.anomalies[2]]);
    state.scanFlash = { text: 'SLINGSHOT: riding the star gravity well', good: true };
    state.trajectory = predictTrajectory(probe, system);
    state.nearest = nearestBody(probe, system);
    return state;
  }

  if (shot === 'end') {
    const probe = {
      x: system.planets[7].x - 160,
      y: system.planets[7].y - 90,
      vx: 8, vy: 4, angle: -0.3, fuel: 12,
    };
    const state = baseState(system, probe, 12, 'won');
    markDiscovered(state, [...system.planets, ...system.anomalies]);
    state.won = true;
    state.scanFlash = { text: 'ATLAS COMPLETE — every body catalogued', good: true };
    state.trajectory = predictTrajectory(probe, system);
    state.nearest = nearestBody(probe, system);
    return state;
  }

  // Unknown shot name: fall back to the title scene.
  return buildShotState('start', seed);
}

export const SHOT_TIME = 1.2;
