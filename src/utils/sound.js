// Locally synthesized arcade sound effects & upbeat Happy Birthday melody via Web Audio API

let sharedCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx || sharedCtx.state === 'closed') {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function playTone(freq, duration = 0.14, type = 'triangle', volume = 0.08, delay = 0) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playPop(pitchOffset = 0) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  const base = 360 + pitchOffset;
  osc.frequency.setValueAtTime(base, now);
  osc.frequency.exponentialRampToValueAtTime(base * 2.1, now + 0.08);
  gain.gain.setValueAtTime(0.11, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.12);
}

export function playCountdownBeep(final = false) {
  playTone(final ? 880 : 520, final ? 0.35 : 0.14, 'square', 0.06);
}

export function playRocketLaunch() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  // White noise thruster whoosh
  const bufferSize = ctx.sampleRate * 1.1;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(220, now);
  filter.frequency.exponentialRampToValueAtTime(1600, now + 0.7);
  filter.frequency.exponentialRampToValueAtTime(300, now + 1.1);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.01, now);
  gain.gain.linearRampToValueAtTime(0.16, now + 0.15);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);

  // Rising synth sweep
  playTone(261.6, 0.25, 'sawtooth', 0.05, 0.05);
  playTone(392.0, 0.25, 'sawtooth', 0.05, 0.18);
  playTone(523.25, 0.35, 'triangle', 0.07, 0.32);
}

export function playUnlock() {
  playTone(523.25, 0.12, 'triangle', 0.08, 0);
  playTone(659.25, 0.12, 'triangle', 0.08, 0.08);
  playTone(783.99, 0.18, 'triangle', 0.09, 0.16);
}

export function playVictory() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => playTone(n, i === 3 ? 0.45 : 0.14, 'triangle', 0.08, i * 0.1));
}

export function playWhoosh() {
  playTone(440, 0.14, 'sine', 0.05, 0);
  playTone(280, 0.16, 'sine', 0.04, 0.05);
}

// Upbeat synth "Happy Birthday" melody sequence (Hz, beat length in ms)
export const BIRTHDAY_MELODY = [
  [392.0, 260], [392.0, 180], [440.0, 420], [392.0, 420], [523.25, 420], [493.88, 760],
  [392.0, 260], [392.0, 180], [440.0, 420], [392.0, 420], [587.33, 420], [523.25, 760],
  [392.0, 260], [392.0, 180], [783.99, 420], [659.25, 420], [523.25, 420], [493.88, 420], [440.0, 680],
  [698.46, 260], [698.46, 180], [659.25, 420], [523.25, 420], [587.33, 420], [523.25, 860],
];
