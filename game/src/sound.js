// Tiny synthesized sounds for Sunset Cup Soccer, made with the Web Audio
// API at run time. No audio files are shipped: every sound is an oscillator
// or a burst of filtered noise built in code, so the game stays offline.
let audioContext = null;

function context() {
  if (!audioContext) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  }
  if (audioContext.state === 'suspended') void audioContext.resume();
  return audioContext;
}

/** Call from the first user gesture so later sounds are allowed to play. */
export function unlockSound() {
  context();
}

function tone(frequency, seconds, type, gainValue, when = 0) {
  const ctx = context();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  const start = ctx.currentTime + when;
  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

function noiseBurst(seconds, gainValue) {
  const ctx = context();
  if (!ctx) return;
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.value = gainValue;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 900;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();
}

/** A soft thump when a foot meets the ball. */
export function playKick() {
  tone(150, 0.08, 'sine', 0.25);
}

/** The crowd roars after a goal: noise plus a rising whistle. */
export function playGoalCheer() {
  noiseBurst(1.2, 0.35);
  tone(880, 0.35, 'triangle', 0.12, 0.05);
  tone(1174, 0.5, 'triangle', 0.12, 0.25);
}

/** Referee's whistle: two short blasts, or one long blast at full time. */
export function playWhistle(long = false) {
  if (long) {
    tone(2100, 0.9, 'square', 0.06);
    return;
  }
  tone(2100, 0.16, 'square', 0.06);
  tone(2100, 0.16, 'square', 0.06, 0.22);
}
