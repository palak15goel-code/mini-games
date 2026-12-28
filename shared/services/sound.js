import { load, save } from './storage.js';
let context;
export let muted = load('muted', false);
export function toggleMute() {
  muted = !muted;
  save('muted', muted);
  return muted;
}
const NOTES = { flip: [440], match: [523, 784], miss: [220, 175], win: [523, 659, 784, 1047], lose: [330, 262, 196] };
export function play(name) {
  if (muted || !NOTES[name]) return;
  try {
    context ??= new AudioContext();
    context.resume();
    NOTES[name].forEach((frequency, i) => {
      const start = context.currentTime + i * 0.11;
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.12, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.15);
      osc.connect(gain).connect(context.destination);
      osc.start(start);
      osc.stop(start + 0.16);
    });
  } catch { /* no audio support */ }
}
