// Tiny WebAudio synth: card snap, hit thud, coin, heal chime, victory arp.
let ctx = null;
let muted = false;
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g).connect(a.destination);
  o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  card: () => tone(620, 0.07, 'triangle', 0.05, 240),
  hit: () => tone(140, 0.14, 'square', 0.07, -70),
  block: () => tone(300, 0.1, 'triangle', 0.06),
  coin: () => { tone(990, 0.08, 'sine', 0.05); setTimeout(() => tone(1320, 0.12, 'sine', 0.05), 60); },
  heal: () => tone(520, 0.25, 'sine', 0.06, 260),
  hurt: () => tone(110, 0.2, 'sawtooth', 0.06, -40),
  victory: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.07), i * 120)),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.07), i * 160)),
};
