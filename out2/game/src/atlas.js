// Star Atlas — the atlas log.
// Every discovery is written into the atlas: a running record of what the
// probe found, where, and in what order. The atlas is the game's memory
// and its win condition: fill all seventeen entries before the fuel runs out.
import { totalBodies } from './worldgen.js';

export function createAtlas(system) {
  return {
    entries: [],
    total: totalBodies(system),
  };
}

export function addDiscovery(atlas, body, fuelLeft) {
  const entry = {
    name: body.name,
    kind: body.kind,
    fuel: Math.max(0, Math.round(fuelLeft)),
    index: atlas.entries.length + 1,
  };
  atlas.entries.push(entry);
  return entry;
}

export function discoveredCount(atlas) {
  return atlas.entries.length;
}

export function atlasComplete(atlas) {
  return atlas.entries.length >= atlas.total;
}

export function atlasProgressText(atlas) {
  return `${atlas.entries.length}/${atlas.total}`;
}
