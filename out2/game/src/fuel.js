// Star Atlas — fuel, the clock.
// Fuel only ever goes down. Thrust burns it fastest, idling sips it, and
// every scan costs a flat amount. When it reaches zero the probe can drift
// but never thrust again, and the survey ends.
import {
  FUEL_IDLE_PER_SECOND,
  FUEL_SCAN_COST,
  FUEL_START,
  FUEL_THRUST_PER_SECOND,
} from './config.js';

export function createFuel() {
  return { amount: FUEL_START, start: FUEL_START };
}

export function burnFuel(fuel, thrusting, dt) {
  const rate = thrusting ? FUEL_THRUST_PER_SECOND : FUEL_IDLE_PER_SECOND;
  fuel.amount = Math.max(0, fuel.amount - rate * dt);
  return fuel.amount;
}

export function payScan(fuel) {
  fuel.amount = Math.max(0, fuel.amount - FUEL_SCAN_COST);
  return fuel.amount;
}

export function fuelEmpty(fuel) {
  return fuel.amount <= 0;
}

export function fuelFraction(fuel) {
  return fuel.amount / fuel.start;
}

export function fuelText(fuel) {
  return `${Math.ceil(fuel.amount)}`;
}
