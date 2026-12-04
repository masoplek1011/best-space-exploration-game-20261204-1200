// Star Atlas — heads-up display and screens.
// The HUD is the fiction's instrument panel: a fuel gauge, the distance to
// the nearest uncatalogued body, the atlas progress and the running log of
// discoveries. Title and end screens are drawn here too, over the scene.
import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { atlasProgressText } from './atlas.js';
import { fuelFraction, fuelText } from './fuel.js';
import { speedOf } from './physics.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(6, 12, 26, 0.72)';
  ctx.strokeStyle = 'rgba(120, 180, 255, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
}

function fuelColor(fraction) {
  if (fraction > 0.5) return '#37d67a';
  if (fraction > 0.25) return '#ffd23a';
  return '#ff5a3a';
}

export function drawHud(ctx, state) {
  const { probe, atlas, fuel, nearest } = state;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  panel(ctx, 16, 14, 300, 96);
  ctx.fillStyle = '#e8ecff';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText('STAR ATLAS', 30, 38);
  ctx.fillStyle = '#9ab8e8';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('SURVEY PROBE · SEED ' + state.system.seed, 30, 56);

  const fraction = fuelFraction(fuel);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(30, 68, 220, 12);
  ctx.fillStyle = fuelColor(fraction);
  ctx.fillRect(30, 68, Math.max(0, 220 * fraction), 12);
  ctx.fillStyle = '#e8ecff';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText(`FUEL ${fuelText(fuel)}`, 30, 98);
  ctx.fillStyle = '#9ab8e8';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(`SPEED ${Math.round(speedOf(probe))} u/s`, 150, 98);

  panel(ctx, VIEW_WIDTH - 316, 14, 300, 96);
  ctx.fillStyle = '#e8ecff';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText(`ATLAS  ${atlasProgressText(atlas)}`, VIEW_WIDTH - 302, 38);
  ctx.fillStyle = '#9ab8e8';
  ctx.font = '12px system-ui, sans-serif';
  if (nearest && nearest.body) {
    const label = nearest.body.discovered
      ? `${nearest.body.name} — catalogued`
      : `NEAREST: ${nearest.body.name} — ${Math.round(nearest.distance)} u`;
    ctx.fillText(label, VIEW_WIDTH - 302, 60);
  }
  ctx.fillStyle = '#8affc1';
  ctx.font = '12px system-ui, sans-serif';
  const last = atlas.entries[atlas.entries.length - 1];
  ctx.fillText(last ? `LAST: ${last.name} (${last.kind})` : 'LAST: — nothing catalogued yet', VIEW_WIDTH - 302, 82);
  ctx.fillStyle = '#9ab8e8';
  ctx.fillText('W thrust · A/D turn · SPACE scan · R restart', VIEW_WIDTH - 302, 100);

  panel(ctx, 16, VIEW_HEIGHT - 168, 330, 152);
  ctx.fillStyle = '#e8ecff';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText('SURVEY LOG', 30, VIEW_HEIGHT - 142);
  ctx.font = '12px system-ui, sans-serif';
  const entries = atlas.entries.slice(-5);
  if (entries.length === 0) {
    ctx.fillStyle = '#9ab8e8';
    ctx.fillText('No discoveries yet. Fly close and scan.', 30, VIEW_HEIGHT - 118);
    ctx.fillText('Planets and anomalies glow when in scan range.', 30, VIEW_HEIGHT - 98);
  } else {
    entries.forEach((entry, i) => {
      ctx.fillStyle = '#8affc1';
      ctx.fillText(
        `#${entry.index} ${entry.name} — ${entry.kind} · fuel ${entry.fuel}`,
        30,
        VIEW_HEIGHT - 118 + i * 20,
      );
    });
  }

  if (state.scanFlash) {
    ctx.fillStyle = state.scanFlash.good ? '#8affc1' : '#ffb03a';
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.scanFlash.text, VIEW_WIDTH / 2, 150);
    ctx.textAlign = 'left';
  }
}

export function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(4, 6, 15, 0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8ecff';
  ctx.font = '800 64px system-ui, sans-serif';
  ctx.fillText('STAR ATLAS', VIEW_WIDTH / 2, 240);
  ctx.fillStyle = '#9ab8e8';
  ctx.font = '400 22px system-ui, sans-serif';
  ctx.fillText('12 planets · 5 anomalies · gravity slingshots · one fuel clock', VIEW_WIDTH / 2, 285);
  ctx.fillStyle = '#ffd23a';
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillText('Catalogue the whole system before your fuel runs out.', VIEW_WIDTH / 2, 330);
  ctx.fillStyle = '#e8ecff';
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillText('W / ↑ thrust      A / D turn      SPACE scan      mouse: aim + hold to thrust', VIEW_WIDTH / 2, 420);
  ctx.fillStyle = '#8affc1';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText('Press ENTER or click to launch the survey', VIEW_WIDTH / 2, 480);
  ctx.fillStyle = '#9ab8e8';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Slingshot around planets to save fuel — the dotted arc shows where gravity will take you.', VIEW_WIDTH / 2, 520);
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, state, won) {
  ctx.fillStyle = 'rgba(4, 6, 15, 0.62)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#8affc1' : '#ff8a6a';
  ctx.font = '800 54px system-ui, sans-serif';
  ctx.fillText(won ? 'ATLAS COMPLETE' : 'OUT OF FUEL', VIEW_WIDTH / 2, 250);
  ctx.fillStyle = '#e8ecff';
  ctx.font = '400 21px system-ui, sans-serif';
  ctx.fillText(
    won
      ? `Every world catalogued — ${state.atlas.entries.length} of ${state.atlas.total} bodies surveyed.`
      : `The probe drifts silent — ${state.atlas.entries.length} of ${state.atlas.total} bodies surveyed.`,
    VIEW_WIDTH / 2,
    300,
  );
  ctx.fillStyle = '#9ab8e8';
  ctx.font = '15px system-ui, sans-serif';
  const names = state.atlas.entries.map((e) => e.name).join(' · ');
  ctx.fillText(names.length > 0 ? names : 'No discoveries logged.', VIEW_WIDTH / 2, 350);
  ctx.fillStyle = '#ffd23a';
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillText(`Fuel remaining: ${fuelText(state.fuel)}`, VIEW_WIDTH / 2, 400);
  ctx.fillStyle = '#e8ecff';
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText('Press R to survey again', VIEW_WIDTH / 2, 470);
  ctx.textAlign = 'left';
}
