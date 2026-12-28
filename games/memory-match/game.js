import { LEVELS, createGame, flip, update, score } from './logic.js';
import { load, save } from '../../shared/services/storage.js';
import * as sound from '../../shared/services/sound.js';
import { roundEnded } from '../../shared/services/ads.js';

const SYMBOLS = [
  ['star', '#e8590c', 'M50 6l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 38l31-4z'],
  ['circle', '#1c7ed6', 'M50 10a40 40 0 1 0 .1 0z'],
  ['triangle', '#2b8a3e', 'M50 10l42 76H8z'],
  ['square', '#9c36b5', 'M16 16h68v68H16z'],
  ['heart', '#e03131', 'M50 90C-20 45 20-5 50 27 80-5 120 45 50 90z'],
  ['diamond', '#0c8599', 'M50 4l34 46-34 46-34-46z'],
  ['plus', '#c2255c', 'M36 8h28v28h28v28H64v28H36V64H8V36h28z'],
  ['moon', '#5f3dc4', 'M65 8a44 44 0 1 0 27 62A36 36 0 0 1 65 8z'],
  ['bolt', '#b35c00', 'M58 4L18 58h26l-6 38 44-56H54z'],
  ['drop', '#1864ab', 'M50 5C75 40 82 52 82 64a32 30 0 0 1-64 0c0-12 7-24 32-59z'],
  ['house', '#5c7c0f', 'M50 8l44 38H82v46H60V66H40v26H18V46H6z'],
  ['ring', '#343a40', 'M50 8a42 42 0 1 0 .1 0zm0 22a20 20 0 1 1-.1 0z'],
];
const $ = (id) => document.getElementById(id);
const board = $('board');
const dialog = $('dialog');
let level = load('memory:level', 'easy');
if (!Object.hasOwn(LEVELS, level)) level = 'easy';
let state;
let best = 0;
let last = performance.now();

const bests = () => load('memory:best', {});
const seconds = () => Math.ceil(state.timeLeft / 1000);

function layout() {
  let { cols, rows } = LEVELS[level];
  if (cols > rows && innerHeight > innerWidth && cols === 6) [cols, rows] = [rows, cols];
  board.style.setProperty('--cols', cols);
  board.style.setProperty('--rows', rows);
}

function render() {
  state.cards.forEach((card, i) => {
    const button = board.children[i];
    const shown = card.up || card.matched;
    button.classList.toggle('up', shown);
    button.classList.toggle('matched', card.matched);
    const face = shown ? SYMBOLS[card.symbol][0] + (card.matched ? ', matched' : '') : 'face down';
    button.setAttribute('aria-label', `Card ${i + 1}, ${face}`);
  });
  $('time').textContent = seconds();
  $('moves').textContent = state.moves;
  $('score').textContent = score(state);
  $('best').textContent = best;
  $('pause').disabled = state.status !== 'playing';
}

function start() {
  if (dialog.open) dialog.close();
  state = createGame(level);
  best = Number(bests()[level]) || 0;
  board.replaceChildren(...state.cards.map((card, i) => {
    const [, colour, path] = SYMBOLS[card.symbol];
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'card';
    button.innerHTML = `<span class="inner"><span class="back">?</span><span class="front"><svg viewBox="0 0 100 100" fill="${colour}" fill-rule="evenodd" aria-hidden="true"><path d="${path}"/></svg></span></span>`;
    button.addEventListener('click', () => choose(i));
    return button;
  }));
  document.querySelectorAll('[data-level]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.level === level));
  $('status').textContent = 'Flip a card to start the clock.';
  layout();
  render();
}

function choose(index) {
  tick();
  const result = flip(state, index);
  if (!result) return;
  sound.play(result);
  // Announce symbols: screen readers may not re-read a label that changes under focus.
  const name = (i) => SYMBOLS[state.cards[i].symbol][0];
  if (result === 'flip') $('status').textContent = `${name(index)}. Pick a second card.`;
  if (result === 'match') $('status').textContent = `Matched: ${name(index)}.`;
  if (result === 'miss') $('status').textContent = `No match: ${state.open.map(name).join(' and ')}.`;
  if (result === 'win') $('status').textContent = 'All pairs matched.';
  render();
  if (result === 'win') finish();
}

function show(title, text, action) {
  $('dialog-title').textContent = title;
  $('dialog-text').textContent = text;
  $('dialog-action').textContent = action;
  $('dialog-restart').hidden = !state.paused;
  if (!dialog.open) dialog.showModal();
}

function finish() {
  const points = score(state);
  const all = bests();
  const record = state.status === 'won' && points > best;
  if (record) {
    best = points;
    save('memory:best', { ...all, [level]: points });
  }
  render();
  roundEnded();
  const ended = state;
  setTimeout(() => {
    if (ended !== state) return;
    if (state.status === 'won') show('You win!', `${points} points in ${state.moves} moves.${record ? ' New best score!' : ''}`, 'Play again');
    else show('Time’s up', `You found ${state.matches} of ${state.cards.length / 2} pairs.`, 'Try again');
  }, 500);
}

function pause() {
  tick();
  if (state.status !== 'playing' || state.paused) return;
  state.paused = true;
  board.classList.add('hidden');
  show('Paused', 'The clock is stopped.', 'Resume');
}

function resume() {
  state.paused = false;
  last = performance.now();
  board.classList.remove('hidden');
  dialog.close();
}

// Settles elapsed time. Also runs before taps and pauses, so no time is lost between intervals.
function tick() {
  const now = performance.now();
  const result = update(state, now - last);
  last = now;
  if (result === 'lose') { sound.play('lose'); render(); finish(); }
  else if (result === 'hide') render();
  else if (state.status === 'playing' && !state.paused) $('time').textContent = seconds();
}
setInterval(tick, 100);

function showMute() {
  $('mute').textContent = sound.muted ? 'Sound off' : 'Sound on';
}
$('mute').addEventListener('click', () => { sound.toggleMute(); showMute(); });
$('pause').addEventListener('click', pause);
$('restart').addEventListener('click', () => { board.classList.remove('hidden'); start(); });
$('dialog-action').addEventListener('click', () => {
  if (state.paused) return resume();
  start();
  board.firstChild.focus();
});
$('dialog-restart').addEventListener('click', () => { board.classList.remove('hidden'); start(); });
dialog.addEventListener('cancel', (event) => { event.preventDefault(); if (state.paused) resume(); });
dialog.addEventListener('close', () => { if (state.paused && !dialog.open) resume(); });
document.querySelectorAll('[data-level]').forEach((button) => button.addEventListener('click', () => {
  level = button.dataset.level;
  save('memory:level', level);
  start();
}));
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
// Never move cards mid-game: players remember positions.
addEventListener('resize', () => { if (state.status === 'ready') layout(); });
showMute();
start();
