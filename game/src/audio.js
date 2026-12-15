// Tiny WebAudio sound kit: no audio files, every blip is synthesised.
// The context is created on the first user gesture, as browsers require.

let audioContext = null;
let muted = false;

export function ensureAudio() {
  if (audioContext) {
    if (audioContext.state === 'suspended') audioContext.resume();
    return audioContext;
  }
  const Factory = window.AudioContext || window.webkitAudioContext;
  if (!Factory) return null;
  audioContext = new Factory();
  return audioContext;
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function tone(frequency, startOffset, duration, type, volume) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + startOffset;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

export function playFoundChime(combo) {
  const base = 620 + Math.min(combo, 10) * 45;
  tone(base, 0, 0.16, 'sine', 0.16);
  tone(base * 1.5, 0.07, 0.2, 'sine', 0.13);
}

export function playMissBuzz() {
  tone(150, 0, 0.22, 'sawtooth', 0.07);
  tone(112, 0.05, 0.24, 'sawtooth', 0.06);
}

export function playHintPing() {
  tone(1180, 0, 0.14, 'triangle', 0.12);
  tone(1560, 0.12, 0.18, 'triangle', 0.1);
}

export function playTickTock() {
  tone(980, 0, 0.05, 'square', 0.035);
}

export function playSceneClearFanfare() {
  for (const [note, offset] of [[523, 0], [659, 0.12], [784, 0.24], [1046, 0.38]]) {
    tone(note, offset, 0.34, 'triangle', 0.15);
  }
}

export function playButtonClick() {
  tone(440, 0, 0.07, 'triangle', 0.08);
}
