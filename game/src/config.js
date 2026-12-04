// Star Atlas — shared tuning numbers for the whole game.
// Every value here is a plain constant so the rest of the code can stay
// free of magic numbers. Nothing in this file touches the DOM or the clock.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;

export const SEED_DEFAULT = 1;
export const STEP = 1 / 60;

export const PLANET_COUNT = 12;
export const ANOMALY_COUNT = 5;
export const MIN_PLANET_SEPARATION = 230;
export const SYSTEM_INNER_RADIUS = 320;
export const SYSTEM_OUTER_RADIUS = 2350;

export const STAR_RADIUS = 110;
export const STAR_GRAVITY = 52000;
export const PLANET_GRAVITY = 9000;
export const GRAVITY_SOFTENING = 900;

export const PROBE_THRUST = 150;
export const PROBE_TURN_SPEED = 3.4;
export const PROBE_MAX_SPEED = 420;
export const PROBE_RADIUS = 11;

export const FUEL_START = 100;
export const FUEL_THRUST_PER_SECOND = 0.35;
export const FUEL_IDLE_PER_SECOND = 0.02;
export const FUEL_SCAN_COST = 1;

export const SCAN_RANGE = 280;
export const SCAN_COOLDOWN = 0.5;
export const SCAN_BEAM_SECONDS = 0.7;

export const TRAJECTORY_STEPS = 110;
export const TRAJECTORY_STEP_SECONDS = 1 / 30;

export const CAMERA_ZOOM = 0.55;
export const STARFIELD_COUNT = 420;
export const STARFIELD_SPREAD = 5200;
