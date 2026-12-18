// WebAudio only — no audio files. A soft bell for every deed.
let ctx = null;
export let soundOn = true;
export function toggleSound() { soundOn = !soundOn; return soundOn; }
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur = 0.18, type = 'sine', gain = 0.08, when = 0) {
  if (!soundOn) return;
  try {
    const a = ac(), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, a.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + when + dur);
    o.connect(g).connect(a.destination);
    o.start(a.currentTime + when); o.stop(a.currentTime + when + dur + 0.02);
  } catch { /* silence is also a sound */ }
}
export const sfx = {
  deal: () => tone(520, 0.09, 'triangle', 0.05),
  play: () => { tone(660, 0.14, 'triangle', 0.09); tone(990, 0.2, 'sine', 0.06, 0.06); },
  counter: () => { tone(880, 0.12, 'square', 0.04); tone(1320, 0.22, 'sine', 0.08, 0.07); },
  combo: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.26, 'triangle', 0.09, i * 0.09)),
  hurt: () => tone(160, 0.35, 'sawtooth', 0.07),
  heal: () => { tone(740, 0.2, 'sine', 0.07); tone(1108, 0.3, 'sine', 0.06, 0.1); },
  win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.5, 'triangle', 0.1, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.55, 'sine', 0.09, i * 0.17)),
  draft: () => { tone(784, 0.2, 'triangle', 0.08); tone(1175, 0.34, 'sine', 0.07, 0.09); },
};
