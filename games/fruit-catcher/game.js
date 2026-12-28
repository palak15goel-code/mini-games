import { load, save } from '../../shared/services/storage.js';
import { play } from '../../shared/services/sound.js';
import { roundEnded } from '../../shared/services/ads.js';
import { $, muteButton } from '../../shared/ui/game.js';

const canvas = $('canvas');
const ctx = canvas.getContext('2d');
const { width: W, height: H } = canvas;
const FRUIT = ['🍎', '🍌', '🍇', '🍊', '🍓'];
const held = new Set();
let x = W / 2, fruits = [], score = 0, lives = 3, wait = 0, running = false, over = true, last = 0, best = load('fruit:best', 0);
const clamp = (v) => Math.max(40, Math.min(W - 40, v));

function draw() {
  ctx.clearRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.font = '36px system-ui';
  fruits.forEach((f) => ctx.fillText(f.icon, f.x, f.y));
  ctx.font = '64px system-ui';
  ctx.fillText('🧺', x, H - 14);
  if (!running) {
    ctx.fillStyle = '#1b2150';
    ctx.font = 'bold 28px system-ui';
    ctx.fillText(over ? (lives ? 'Press Start' : `Game over: ${score}`) : 'Paused', W / 2, H / 2);
  }
}
function hud() {
  $('hud').textContent = `Score ${score}. Lives ${lives}. Best ${best}.`;
}
function update(dt) {
  if (held.has('arrowleft') || held.has('a')) x = clamp(x - 420 * dt);
  if (held.has('arrowright') || held.has('d')) x = clamp(x + 420 * dt);
  const speed = Math.min(420, 130 + score * 5);
  wait -= dt;
  if (wait <= 0) {
    fruits.push({ x: 30 + Math.random() * (W - 60), y: -10, icon: FRUIT[Math.floor(Math.random() * FRUIT.length)] });
    wait = Math.max(0.55, 1.3 - score * 0.015);
  }
  fruits = fruits.filter((f) => {
    f.y += speed * dt;
    if (f.y >= H - 60 && f.y <= H - 20 && Math.abs(f.x - x) < 44) { score++; play('flip'); hud(); return false; }
    if (f.y > H + 20) { lives--; play('miss'); hud(); return false; }
    return true;
  });
  if (lives <= 0) end();
}
function frame(now) {
  if (!running) return;
  update(Math.min(0.05, (now - last) / 1000));
  last = now;
  draw();
  if (running) requestAnimationFrame(frame);
}
function run(value) {
  running = value;
  held.clear();
  $('pause').textContent = value || over ? 'Pause' : 'Resume';
  $('pause').disabled = over;
  if (value) { last = performance.now(); requestAnimationFrame(frame); }
  draw();
}
function end() {
  over = true;
  lives = 0;
  if (score > best) { best = score; save('fruit:best', best); }
  hud();
  $('start').textContent = 'Play again';
  play('lose');
  roundEnded();
  run(false);
}
$('start').addEventListener('click', () => {
  x = W / 2; fruits = []; score = 0; lives = 3; wait = 0; over = false;
  $('start').textContent = 'Restart';
  $('start').blur();
  hud();
  run(true);
});
$('pause').addEventListener('click', () => run(!running));
const drag = (e) => {
  if (!running) return;
  const box = canvas.getBoundingClientRect();
  x = clamp((e.clientX - box.left) * (W / box.width));
};
canvas.addEventListener('pointerdown', drag);
canvas.addEventListener('pointermove', drag);
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowleft', 'arrowright', 'a', 'd'].includes(k)) { held.add(k); e.preventDefault(); }
});
addEventListener('keyup', (e) => held.delete(e.key.toLowerCase()));
document.addEventListener('visibilitychange', () => { if (document.hidden && running) run(false); });
muteButton($('mute'));
hud();
draw();
