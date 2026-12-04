// Star Atlas — tiny synthesized sounds.
// All audio is WebAudio oscillators created in code; no sound files, no
// network. The context is created lazily on the first user gesture so the
// game stays silent (and error-free) until the player interacts.
let context = null;

export function ensureAudio() {
  try {
    if (context === null) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  } catch {
    return null;
  }
}

function blip(frequency, duration, type, volume) {
  const ctx = ensureAudio();
  if (ctx === null) return;
  try {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  } catch {
    // Audio is decoration; a failure here must never break the game.
  }
}

export function playScan() {
  blip(880, 0.12, 'sine', 0.12);
}

export function playDiscovery() {
  blip(523, 0.16, 'triangle', 0.16);
  window.setTimeout(() => blip(784, 0.22, 'triangle', 0.16), 90);
  window.setTimeout(() => blip(1046, 0.3, 'triangle', 0.14), 180);
}

export function playEmptyScan() {
  blip(220, 0.14, 'sine', 0.08);
}

export function playThrustTick() {
  blip(140, 0.05, 'sawtooth', 0.03);
}

export function playWin() {
  const notes = [523, 659, 784, 1046];
  notes.forEach((note, i) => window.setTimeout(() => blip(note, 0.35, 'triangle', 0.15), i * 130));
}

export function playLose() {
  blip(330, 0.4, 'sawtooth', 0.1);
  window.setTimeout(() => blip(196, 0.6, 'sawtooth', 0.1), 200);
}
