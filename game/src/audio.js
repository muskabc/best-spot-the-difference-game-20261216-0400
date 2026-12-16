// audio.js — tiny WebAudio synth: no audio files, everything is oscillators.
// A soft pentatonic pluck rises with your streak; mistakes thud; winning
// plays a short arpeggio. Created lazily on the first user gesture.

let ctx = null;
let master = null;
let enabled = true;

function ensure() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return true;
}

function tone(freq, { type = 'sine', dur = 0.22, gain = 0.16, delay = 0, slide = 0 } = {}) {
  if (!enabled || !ensure()) return;
  if (ctx.state === 'suspended') ctx.resume();
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export const sound = {
  get enabled() { return enabled; },
  toggle() { enabled = !enabled; if (enabled) this.click(); return enabled; },
  click() { tone(740, { type: 'triangle', dur: 0.07, gain: 0.07 }); },
  found(streak = 0) {
    const base = SCALE[Math.min(streak, SCALE.length - 1)];
    tone(base, { type: 'triangle', dur: 0.3, gain: 0.18 });
    tone(base * 1.5, { dur: 0.34, gain: 0.1, delay: 0.06 });
    tone(base * 2, { dur: 0.4, gain: 0.06, delay: 0.12 });
  },
  miss() {
    tone(150, { type: 'sawtooth', dur: 0.22, gain: 0.07, slide: -70 });
    tone(98, { type: 'square', dur: 0.2, gain: 0.045, delay: 0.02 });
  },
  hint() {
    tone(1567.98, { dur: 0.5, gain: 0.07 });
    tone(2093, { dur: 0.6, gain: 0.05, delay: 0.1 });
  },
  win() {
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) =>
      tone(f, { type: 'triangle', dur: 0.55, gain: 0.15, delay: i * 0.11 }));
    tone(261.63, { dur: 1.1, gain: 0.08, delay: 0.05 });
  },
};
