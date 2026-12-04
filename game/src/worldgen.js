// Star Atlas — procedural star system generation.
// One seeded pass builds the star, twelve planets and five anomalies.
// Planets keep a minimum separation from each other so no two worlds crowd
// the same patch of sky and every slingshot lane stays readable.
import {
  ANOMALY_COUNT,
  MIN_PLANET_SEPARATION,
  PLANET_COUNT,
  STARFIELD_COUNT,
  STARFIELD_SPREAD,
  STAR_RADIUS,
  SYSTEM_INNER_RADIUS,
  SYSTEM_OUTER_RADIUS,
} from './config.js';
import { angle, mulberry32, pick, range } from './random.js';

const PLANET_NAMES = [
  'Vireo', 'Kestrel', 'Thale', 'Ondine', 'Bram', 'Sable',
  'Ilyra', 'Corvin', 'Mirelle', 'Tarn', 'Solenne', 'Pell',
];
const PLANET_KINDS = ['rocky', 'gas', 'ice', 'lava', 'ocean', 'desert'];
const PLANET_PALETTES = {
  rocky: ['#b5764a', '#8a5a3b', '#c98d5f'],
  gas: ['#d8a35a', '#c98d6b', '#e8c07a'],
  ice: ['#a8d4e6', '#7fb8d4', '#d4ecf5'],
  lava: ['#e05a2a', '#8a2a1a', '#f08a3a'],
  ocean: ['#3a7ad4', '#2a5aa8', '#6aa8e8'],
  desert: ['#d4b06a', '#b8924a', '#e8cf8a'],
};
const ANOMALY_TYPES = [
  { type: 'wormhole', label: 'Wormhole', color: '#b06ae8', radius: 34 },
  { type: 'derelict', label: 'Derelict Station', color: '#c8c8d0', radius: 26 },
  { type: 'nebula', label: 'Nebula Bloom', color: '#e86aa8', radius: 58 },
  { type: 'comet', label: 'Comet Trail', color: '#7ad4e8', radius: 22 },
  { type: 'remnant', label: 'Black Hole Remnant', color: '#5a3a8a', radius: 30 },
];

function farEnough(candidate, placed, minDistance) {
  for (const other of placed) {
    const dx = candidate.x - other.x;
    const dy = candidate.y - other.y;
    if (Math.hypot(dx, dy) < minDistance) return false;
  }
  return true;
}

export function generateSystem(seed) {
  const rng = mulberry32(seed);
  const starfield = [];
  for (let i = 0; i < STARFIELD_COUNT; i++) {
    starfield.push({
      x: range(rng, -STARFIELD_SPREAD / 2, STARFIELD_SPREAD / 2),
      y: range(rng, -STARFIELD_SPREAD / 2, STARFIELD_SPREAD / 2),
      size: range(rng, 0.6, 2.2),
      brightness: range(rng, 0.25, 1),
      twinkle: range(rng, 0, Math.PI * 2),
    });
  }

  const planets = [];
  const usedNames = [...PLANET_NAMES];
  for (let i = 0; i < PLANET_COUNT; i++) {
    let candidate = null;
    for (let attempt = 0; attempt < 60 && candidate === null; attempt++) {
      const orbit = range(rng, SYSTEM_INNER_RADIUS, SYSTEM_OUTER_RADIUS);
      const theta = angle(rng);
      const trial = { x: Math.cos(theta) * orbit, y: Math.sin(theta) * orbit };
      if (farEnough(trial, planets, MIN_PLANET_SEPARATION)) candidate = trial;
    }
    if (candidate === null) candidate = { x: SYSTEM_INNER_RADIUS + i * 170, y: 0 };
    const kind = pick(rng, PLANET_KINDS);
    const palette = PLANET_PALETTES[kind];
    const nameIndex = Math.floor(rng() * usedNames.length);
    planets.push({
      id: `planet-${i}`,
      name: usedNames.splice(nameIndex, 1)[0],
      kind,
      x: candidate.x,
      y: candidate.y,
      radius: range(rng, 20, 48),
      colors: palette,
      ring: kind === 'gas' && rng() > 0.4,
      moons: kind === 'gas' ? Math.floor(range(rng, 1, 3)) : 0,
      orbit: Math.hypot(candidate.x, candidate.y),
      discovered: false,
    });
  }

  const anomalies = [];
  for (let i = 0; i < ANOMALY_COUNT; i++) {
    const spec = ANOMALY_TYPES[i];
    let candidate = null;
    for (let attempt = 0; attempt < 60 && candidate === null; attempt++) {
      const orbit = range(rng, SYSTEM_INNER_RADIUS + 120, SYSTEM_OUTER_RADIUS + 150);
      const theta = angle(rng);
      const trial = { x: Math.cos(theta) * orbit, y: Math.sin(theta) * orbit };
      if (farEnough(trial, [...planets, ...anomalies], MIN_PLANET_SEPARATION)) candidate = trial;
    }
    if (candidate === null) candidate = { x: -SYSTEM_OUTER_RADIUS, y: (i - 2) * 320 };
    anomalies.push({
      id: `anomaly-${i}`,
      name: spec.label,
      kind: spec.type,
      x: candidate.x,
      y: candidate.y,
      radius: spec.radius,
      color: spec.color,
      discovered: false,
    });
  }

  return {
    seed,
    star: { x: 0, y: 0, radius: STAR_RADIUS },
    starfield,
    planets,
    anomalies,
  };
}

export function totalBodies(system) {
  return system.planets.length + system.anomalies.length;
}
