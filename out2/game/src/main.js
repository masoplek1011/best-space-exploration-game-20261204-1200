// Star Atlas — game loop and state machine.
// Title -> playing -> won / lost -> restart. The simulation advances on a
// fixed 1/60 step with an accumulator, so play is identical for a given
// input history. With ?shot= in the URL the game renders one deterministic
// staged scene instead of starting the loop (used for the screenshots).
import {
  CAMERA_ZOOM,
  SEED_DEFAULT,
  STEP,
  VIEW_HEIGHT,
  VIEW_WIDTH,
} from './config.js';
import { addDiscovery, atlasComplete, createAtlas } from './atlas.js';
import {
  ensureAudio,
  playDiscovery,
  playEmptyScan,
  playLose,
  playScan,
  playWin,
} from './audio.js';
import { burnFuel, createFuel, fuelEmpty, payScan } from './fuel.js';
import { predictTrajectory } from './gravity.js';
import { drawEnd, drawHud, drawTitle } from './hud.js';
import { attachInput, consumePresses, createInput } from './input.js';
import { stepProbe } from './physics.js';
import { renderScene } from './render.js';
import { nearestBody, tryScan } from './scanner.js';
import { SHOT_TIME, buildShotState } from './shots.js';
import { generateSystem } from './worldgen.js';

function newGame(seed) {
  const system = generateSystem(seed);
  const probe = {
    x: 430, y: -150, vx: 20, vy: 6, angle: 0.3, fuel: 100,
  };
  // The title camera sits offset so the probe rests bottom-right, clear of
  // the title text; it glides back onto the probe when play starts.
  const camera = { x: probe.x - 436, y: probe.y - 400, zoom: CAMERA_ZOOM };
  return {
    system,
    probe,
    fuel: createFuel(),
    atlas: createAtlas(system),
    phase: 'title',
    camera,
    trajectory: [],
    scanBeam: null,
    scanFlash: null,
    scanFlashTime: 0,
    scanCooldown: 0,
    particles: [],
    nearest: null,
    thrusting: false,
    won: false,
  };
}

function spawnDiscoveryBurst(state, body) {
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    state.particles.push({
      x: body.x + Math.cos(a) * body.radius,
      y: body.y + Math.sin(a) * body.radius,
      vx: Math.cos(a) * 60,
      vy: Math.sin(a) * 60,
      life: 0.9,
      maxLife: 0.9,
      size: 2.5,
      color: '#8affc1',
    });
  }
}

function updateParticles(state, dt) {
  for (const particle of state.particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
}

function stepGame(state, input, dt) {
  const pressed = consumePresses(input);
  if (state.phase === 'title') {
    if (pressed.confirm || input.mouseDown) {
      state.phase = 'playing';
      ensureAudio();
    }
    return;
  }
  if (state.phase === 'won' || state.phase === 'lost') {
    if (pressed.restart || pressed.confirm) Object.assign(state, newGame(state.system.seed));
    return;
  }

  // R restarts the survey at any point, from play or from an end screen.
  if (pressed.restart) {
    Object.assign(state, newGame(state.system.seed));
    return;
  }

  // Mouse aim: holding the mouse steers the nose toward the cursor and
  // thrusts toward it. Keyboard thrust still works independently.
  let mouseThrust = false;
  if (input.mouseDown && input.mouseMoved) {
    const screenX = (state.probe.x - state.camera.x) * state.camera.zoom + VIEW_WIDTH / 2;
    const screenY = (state.probe.y - state.camera.y) * state.camera.zoom + VIEW_HEIGHT / 2;
    const dx = input.mouseX - screenX;
    const dy = input.mouseY - screenY;
    if (Math.hypot(dx, dy) > 24) {
      const want = Math.atan2(dy, dx);
      let diff = want - state.probe.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      state.probe.angle += Math.max(-0.12, Math.min(0.12, diff));
      mouseThrust = true;
    }
  }

  const flightInput = { ...input, thrust: input.thrust || mouseThrust };
  state.thrusting = stepProbe(state.probe, flightInput, state.system, dt);
  burnFuel(state.fuel, state.thrusting, dt);
  state.probe.fuel = state.fuel.amount;

  if (state.scanCooldown > 0) state.scanCooldown -= dt;
  if (state.scanBeam !== null) {
    state.scanBeam.remaining -= dt;
    if (state.scanBeam.remaining <= 0) state.scanBeam = null;
  }
  if (state.scanFlash !== null) {
    state.scanFlashTime -= dt;
    if (state.scanFlashTime <= 0) state.scanFlash = null;
  }

  if (pressed.scan) {
    const before = state.atlas.entries.length;
    const found = tryScan(state);
    if (found !== null) {
      payScan(state.fuel);
      addDiscovery(state.atlas, found, state.fuel.amount);
      spawnDiscoveryBurst(state, found);
      playScan();
      playDiscovery();
      state.scanFlashTime = 2.2;
      if (atlasComplete(state.atlas)) {
        state.phase = 'won';
        state.won = true;
        playWin();
      }
    } else if (state.atlas.entries.length === before) {
      playEmptyScan();
      state.scanFlashTime = 1.6;
    }
  }

  updateParticles(state, dt);
  state.trajectory = predictTrajectory(state.probe, state.system);
  state.nearest = nearestBody(state.probe, state.system);

  // Camera follows the probe.
  state.camera.x += (state.probe.x - state.camera.x) * 0.08;
  state.camera.y += (state.probe.y - state.camera.y) * 0.08;

  if (fuelEmpty(state.fuel)) {
    state.phase = 'lost';
    playLose();
  }
}

function render(ctx, state, time) {
  renderScene(ctx, state, time);
  if (state.phase === 'playing' || state.phase === 'won' || state.phase === 'lost') {
    drawHud(ctx, state);
  }
  if (state.phase === 'title') drawTitle(ctx, state);
  if (state.phase === 'won') drawEnd(ctx, state, true);
  if (state.phase === 'lost') drawEnd(ctx, state, false);
}

function main() {
  const params = new URLSearchParams(window.location.search);
  const seed = Number(params.get('seed') || SEED_DEFAULT) || SEED_DEFAULT;
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  const shot = params.get('shot');
  if (shot !== null) {
    const state = buildShotState(shot, seed);
    render(ctx, state, SHOT_TIME);
    document.title = `Star Atlas — ${shot}`;
    return;
  }

  const state = newGame(seed);
  const input = createInput();
  attachInput(input, canvas);
  state.trajectory = predictTrajectory(state.probe, state.system);
  state.nearest = nearestBody(state.probe, state.system);

  let last = performance.now();
  let accumulator = 0;
  let time = 0;
  function frame(now) {
    const elapsed = Math.min(0.1, (now - last) / 1000);
    last = now;
    accumulator += elapsed;
    while (accumulator >= STEP) {
      stepGame(state, input, STEP);
      accumulator -= STEP;
      time += STEP;
    }
    render(ctx, state, time);
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);
}

main();
