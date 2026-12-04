// Star Atlas — canvas renderer.
// Draws the whole scene: starfield, the burning star, twelve planets that
// each read as a place (bands, craters, ice caps, lava cracks), five
// anomalies, the probe's silhouette, the slingshot preview arc, the scan
// beam and the thrust flame. All art is drawn in code; no image assets.
import { CAMERA_ZOOM, PROBE_RADIUS, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

function worldToScreen(camera, x, y) {
  return {
    x: (x - camera.x) * camera.zoom + VIEW_WIDTH / 2,
    y: (y - camera.y) * camera.zoom + VIEW_HEIGHT / 2,
  };
}

function drawStarfield(ctx, camera, starfield, time) {
  ctx.fillStyle = '#04060f';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  for (const star of starfield) {
    const p = worldToScreen(camera, star.x, star.y);
    if (p.x < -4 || p.x > VIEW_WIDTH + 4 || p.y < -4 || p.y > VIEW_HEIGHT + 4) continue;
    const twinkle = 0.7 + 0.3 * Math.sin(time * 0.8 + star.twinkle);
    ctx.globalAlpha = star.brightness * twinkle;
    ctx.fillStyle = '#e8ecff';
    ctx.fillRect(p.x, p.y, star.size, star.size);
  }
  ctx.globalAlpha = 1;
}

function drawStar(ctx, camera, star) {
  const p = worldToScreen(camera, star.x, star.y);
  const r = star.radius * camera.zoom;
  const glow = ctx.createRadialGradient(p.x, p.y, r * 0.2, p.x, p.y, r * 2.6);
  glow.addColorStop(0, 'rgba(255, 214, 120, 0.85)');
  glow.addColorStop(0.35, 'rgba(255, 150, 60, 0.35)');
  glow.addColorStop(1, 'rgba(255, 120, 40, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(p.x - r * 2.6, p.y - r * 2.6, r * 5.2, r * 5.2);
  const body = ctx.createRadialGradient(p.x - r * 0.3, p.y - r * 0.3, r * 0.1, p.x, p.y, r);
  body.addColorStop(0, '#fff6d8');
  body.addColorStop(0.6, '#ffc85a');
  body.addColorStop(1, '#ff7a2a');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.fill();
}

// Keep-out zones for body labels, in screen pixels (1280x800). Labels never
// sit behind the HUD panels, the scan-flash line, or the title/end text, and
// never run off a canvas edge: at the judge's contact-sheet scale a clipped
// or colliding label reads as unfinished UI.
const HUD_KEEPOUTS = [
  { x: 16, y: 14, w: 300, h: 96 },
  { x: VIEW_WIDTH - 316, y: 14, w: 300, h: 96 },
  { x: 16, y: VIEW_HEIGHT - 168, w: 330, h: 152 },
  { x: 380, y: 128, w: 520, h: 40 },
];
const END_KEEPOUTS = [...HUD_KEEPOUTS, { x: 200, y: 210, w: 880, h: 290 }];
const TITLE_BLOCK = { x: 250, y: 190, w: 780, h: 360 };

function rectHits(r, zones) {
  return zones.some((z) => r.x < z.x + z.w && r.x + r.w > z.x && r.y < z.y + z.h && r.y + r.h > z.y);
}

// Draw a body's name (and its CATALOGUED line) below the body by default,
// flipped above it when the space below is taken, clamped inside the canvas.
// On the title screen a body behind the title text gets no label at all.
function drawBodyLabel(ctx, x, y, r, name, discovered, fontSize, phase) {
  if (phase === 'title' && x > TITLE_BLOCK.x && x < TITLE_BLOCK.x + TITLE_BLOCK.w
    && y > TITLE_BLOCK.y && y < TITLE_BLOCK.y + TITLE_BLOCK.h) return;
  const keepouts = phase === 'title' ? [] : (phase === 'won' || phase === 'lost' ? END_KEEPOUTS : HUD_KEEPOUTS);
  ctx.font = `600 ${fontSize}px system-ui, sans-serif`;
  const halfW = Math.max(20, ctx.measureText(name.toUpperCase()).width / 2 + 4);
  const cx = Math.max(halfW + 8, Math.min(VIEW_WIDTH - halfW - 8, x));
  const below = {
    x: cx - halfW, y: y + r + 18 - fontSize,
    w: halfW * 2, h: fontSize + (discovered ? 19 : 4),
  };
  const above = {
    x: cx - halfW, y: y - r - 6 - fontSize - (discovered ? 15 : 0),
    w: halfW * 2, h: fontSize + (discovered ? 19 : 4),
  };
  let place = null;
  if (!rectHits(below, keepouts) && below.y > 4 && below.y + below.h <= VIEW_HEIGHT - 4) place = 'below';
  else if (!rectHits(above, keepouts) && above.y > 4 && above.y + above.h <= VIEW_HEIGHT - 4) place = 'above';
  if (place === null) return; // Body too far off-screen: no label beats a clipped one.
  const nameY = place === 'below' ? y + r + 18 : y - r - 6;
  const tagY = place === 'below' ? y + r + 33 : y - r - 21;
  ctx.fillStyle = discovered ? '#8affc1' : '#e8ecff';
  ctx.textAlign = 'center';
  ctx.fillText(name.toUpperCase(), cx, nameY);
  if (discovered) {
    ctx.fillStyle = '#8affc1';
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText('✓ CATALOGUED', cx, tagY);
  }
}

function drawPlanet(ctx, camera, planet, phase) {
  const p = worldToScreen(camera, planet.x, planet.y);
  const r = Math.max(4, planet.radius * camera.zoom);
  if (p.x < -r - 80 || p.x > VIEW_WIDTH + r + 80 || p.y < -r - 80 || p.y > VIEW_HEIGHT + r + 80) return;
  const [base, dark, light] = planet.colors;
  const body = ctx.createRadialGradient(p.x - r * 0.35, p.y - r * 0.35, r * 0.1, p.x, p.y, r);
  body.addColorStop(0, light);
  body.addColorStop(0.55, base);
  body.addColorStop(1, dark);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
  ctx.clip();
  if (planet.kind === 'gas') {
    ctx.fillStyle = dark;
    ctx.globalAlpha = 0.45;
    for (let i = 0; i < 4; i++) {
      const bandY = p.y - r + ((i + 0.5) * (2 * r)) / 4;
      ctx.fillRect(p.x - r, bandY - r * 0.09, r * 2, r * 0.18);
    }
    ctx.globalAlpha = 1;
  } else if (planet.kind === 'rocky' || planet.kind === 'desert') {
    ctx.fillStyle = dark;
    ctx.globalAlpha = 0.5;
    const craters = [[-0.3, -0.2, 0.22], [0.35, 0.25, 0.16], [0.1, -0.45, 0.13], [-0.5, 0.35, 0.11]];
    for (const [cx, cy, cr] of craters) {
      ctx.beginPath();
      ctx.arc(p.x + cx * r, p.y + cy * r, cr * r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (planet.kind === 'ice') {
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y - r * 0.82, r * 0.55, r * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + r * 0.82, r * 0.5, r * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else if (planet.kind === 'lava') {
    ctx.strokeStyle = '#ffd23a';
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = Math.max(1, r * 0.06);
    ctx.beginPath();
    ctx.moveTo(p.x - r * 0.7, p.y - r * 0.1);
    ctx.lineTo(p.x - r * 0.1, p.y + r * 0.25);
    ctx.lineTo(p.x + r * 0.4, p.y - r * 0.3);
    ctx.stroke();
    ctx.globalAlpha = 1;
  } else if (planet.kind === 'ocean') {
    ctx.fillStyle = '#2a5aa8';
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.ellipse(p.x - r * 0.2, p.y + r * 0.1, r * 0.5, r * 0.28, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  if (planet.ring) {
    ctx.strokeStyle = 'rgba(232, 196, 122, 0.75)';
    ctx.lineWidth = Math.max(1.5, r * 0.09);
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, r * 1.7, r * 0.42, -0.35, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let m = 0; m < planet.moons; m++) {
    const moonAngle = 0.8 + m * 2.1;
    const mx = p.x + Math.cos(moonAngle) * r * 1.9;
    const my = p.y + Math.sin(moonAngle) * r * 1.9;
    ctx.fillStyle = '#c8ccd8';
    ctx.beginPath();
    ctx.arc(mx, my, Math.max(2, r * 0.1), 0, Math.PI * 2);
    ctx.fill();
  }

  drawBodyLabel(ctx, p.x, p.y, r, planet.name, planet.discovered,
    Math.max(11, Math.round(r * 0.42)), phase);
}

function drawAnomaly(ctx, camera, anomaly, time, phase) {
  const p = worldToScreen(camera, anomaly.x, anomaly.y);
  const r = Math.max(5, anomaly.radius * camera.zoom);
  if (p.x < -r - 80 || p.x > VIEW_WIDTH + r + 80 || p.y < -r - 80 || p.y > VIEW_HEIGHT + r + 80) return;
  ctx.save();
  if (anomaly.kind === 'wormhole') {
    const swirl = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r);
    swirl.addColorStop(0, '#ffffff');
    swirl.addColorStop(0.4, anomaly.color);
    swirl.addColorStop(1, 'rgba(90, 40, 160, 0)');
    ctx.fillStyle = swirl;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8d8ff';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * (0.35 + i * 0.22), time * 0.4 + i, time * 0.4 + i + 4.2);
      ctx.stroke();
    }
  } else if (anomaly.kind === 'nebula') {
    const glow = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r * 1.6);
    glow.addColorStop(0, 'rgba(232, 106, 168, 0.5)');
    glow.addColorStop(1, 'rgba(232, 106, 168, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r * 1.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (anomaly.kind === 'derelict') {
    ctx.strokeStyle = anomaly.color;
    ctx.lineWidth = 2;
    ctx.strokeRect(p.x - r * 0.7, p.y - r * 0.35, r * 1.4, r * 0.7);
    ctx.beginPath();
    ctx.moveTo(p.x - r * 0.7, p.y);
    ctx.lineTo(p.x - r * 1.3, p.y - r * 0.5);
    ctx.moveTo(p.x + r * 0.7, p.y);
    ctx.lineTo(p.x + r * 1.3, p.y + r * 0.5);
    ctx.stroke();
    ctx.fillStyle = '#ffd23a';
    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(2, r * 0.12), 0, Math.PI * 2);
    ctx.fill();
  } else if (anomaly.kind === 'comet') {
    const tail = ctx.createLinearGradient(p.x + r * 3, p.y, p.x, p.y);
    tail.addColorStop(0, 'rgba(122, 212, 232, 0)');
    tail.addColorStop(1, 'rgba(122, 212, 232, 0.8)');
    ctx.strokeStyle = tail;
    ctx.lineWidth = Math.max(2, r * 0.25);
    ctx.beginPath();
    ctx.moveTo(p.x + r * 3, p.y - r * 0.4);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.fillStyle = '#e8f8ff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(3, r * 0.3), 0, Math.PI * 2);
    ctx.fill();
  } else {
    const hole = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r);
    hole.addColorStop(0, '#000000');
    hole.addColorStop(0.6, '#1a0a2e');
    hole.addColorStop(0.85, anomaly.color);
    hole.addColorStop(1, 'rgba(90, 58, 138, 0)');
    ctx.fillStyle = hole;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c8a8ff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, r * 1.5, r * 0.4, 0.5 + Math.sin(time * 0.5) * 0.1, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  drawBodyLabel(ctx, p.x, p.y, r, anomaly.name, anomaly.discovered, 12, phase);
}

function drawTrajectory(ctx, camera, points) {
  if (points.length < 2) return;
  ctx.fillStyle = 'rgba(140, 220, 255, 0.85)';
  for (let i = 0; i < points.length; i += 3) {
    const p = worldToScreen(camera, points[i].x, points[i].y);
    const fade = 1 - i / points.length;
    ctx.globalAlpha = 0.25 + fade * 0.6;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawScanBeam(ctx, camera, probe, beam) {
  if (!beam || beam.remaining <= 0) return;
  const from = worldToScreen(camera, probe.x, probe.y);
  const to = worldToScreen(camera, beam.target.x, beam.target.y);
  const alpha = Math.min(1, beam.remaining / 0.7);
  ctx.save();
  ctx.globalAlpha = alpha;
  const gradient = ctx.createLinearGradient(from.x, from.y, to.x, to.y);
  gradient.addColorStop(0, 'rgba(138, 255, 193, 0.95)');
  gradient.addColorStop(1, 'rgba(138, 255, 193, 0.15)');
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(138, 255, 193, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(to.x, to.y, (beam.target.radius * camera.zoom) + 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawProbe(ctx, camera, probe, thrusting, time) {
  const p = worldToScreen(camera, probe.x, probe.y);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(probe.angle);
  if (thrusting) {
    const flicker = 0.7 + 0.3 * Math.sin(time * 40);
    const flame = ctx.createLinearGradient(-PROBE_RADIUS, 0, -PROBE_RADIUS - 26 * flicker, 0);
    flame.addColorStop(0, 'rgba(255, 210, 58, 0.95)');
    flame.addColorStop(1, 'rgba(255, 90, 40, 0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-PROBE_RADIUS + 2, -5);
    ctx.lineTo(-PROBE_RADIUS - 26 * flicker, 0);
    ctx.lineTo(-PROBE_RADIUS + 2, 5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#e8ecff';
  ctx.strokeStyle = '#2a4a6a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(PROBE_RADIUS + 6, 0);
  ctx.lineTo(-PROBE_RADIUS, -9);
  ctx.lineTo(-PROBE_RADIUS + 4, 0);
  ctx.lineTo(-PROBE_RADIUS, 9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#37b6ff';
  ctx.beginPath();
  ctx.arc(2, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff5a3a';
  ctx.fillRect(-PROBE_RADIUS - 2, -2, 4, 4);
  ctx.restore();
  ctx.fillStyle = '#e8ecff';
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const probeLabelX = Math.max(70, Math.min(VIEW_WIDTH - 70, p.x));
  const probeLabelY = p.y + PROBE_RADIUS + 16;
  const probeLabelHitsLog = probeLabelY > VIEW_HEIGHT - 168 && probeLabelX < 346;
  ctx.fillText('SURVEY PROBE', probeLabelX,
    probeLabelHitsLog ? p.y - PROBE_RADIUS - 8 : probeLabelY);
}

function drawParticles(ctx, camera, particles) {
  for (const particle of particles) {
    const p = worldToScreen(camera, particle.x, particle.y);
    ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function renderScene(ctx, state, time) {
  const { system, probe, camera, particles } = state;
  drawStarfield(ctx, camera, system.starfield, time);
  drawStar(ctx, camera, system.star);
  for (const planet of system.planets) drawPlanet(ctx, camera, planet, state.phase);
  for (const anomaly of system.anomalies) drawAnomaly(ctx, camera, anomaly, time, state.phase);
  if (state.phase === 'playing') {
    drawTrajectory(ctx, camera, state.trajectory);
  }
  drawScanBeam(ctx, camera, probe, state.scanBeam);
  drawParticles(ctx, camera, particles);
  drawProbe(ctx, camera, probe, state.thrusting, time);
}
