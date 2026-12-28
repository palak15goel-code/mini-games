import { result, computerMove } from './logic.js';
import { load, save } from '../../shared/services/storage.js';
import { play } from '../../shared/services/sound.js';
import { roundEnded } from '../../shared/services/ads.js';
import { $, muteButton } from '../../shared/ui/game.js';

let board, turn, timer, starter = 'X';
const cells = Array.from({ length: 9 }, (_, i) => {
  const button = document.createElement('button');
  button.style.cssText = 'aspect-ratio:1;border-radius:18px;font-size:2.5rem;padding:0';
  button.addEventListener('click', () => move(i));
  $('board').append(button);
  return button;
});
const solo = () => $('mode').value !== 'two';
const key = () => `ttt:${$('mode').value}`;
const tally = () => load(key(), { X: 0, O: 0, draw: 0 });

function render() {
  const end = result(board);
  cells.forEach((cell, i) => {
    cell.textContent = board[i];
    cell.setAttribute('aria-label', `Square ${i + 1}, ${board[i] || 'empty'}`);
    cell.style.background = end?.line.includes(i) ? '#ffd23f' : '';
    cell.disabled = Boolean(end || board[i] || (solo() && turn === 'O'));
  });
  $('status').textContent = end ? (end.winner === 'draw' ? 'Draw!' : `${end.winner} wins!`) : solo() ? (turn === 'X' ? 'Your turn (X)' : 'Computer is thinking…') : `${turn}’s turn`;
  const t = tally();
  $('tally').textContent = `X: ${t.X}   O: ${t.O}   Draws: ${t.draw}`;
}
function move(i) {
  board[i] = turn;
  turn = turn === 'X' ? 'O' : 'X';
  const end = result(board);
  if (end) {
    const t = tally();
    t[end.winner]++;
    save(key(), t);
    roundEnded();
  }
  play(end ? (end.winner === 'draw' ? 'miss' : solo() && end.winner === 'O' ? 'lose' : 'win') : 'flip');
  render();
  if (!end) reply();
}
function reply() {
  if (solo() && turn === 'O') timer = setTimeout(() => move(computerMove(board, $('mode').value)), 400);
}
function start() {
  clearTimeout(timer);
  board = Array(9).fill('');
  turn = starter;
  render();
  reply();
}
$('again').addEventListener('click', () => {
  if (result(board)) starter = starter === 'X' ? 'O' : 'X'; // take turns going first
  start();
});
$('reset').addEventListener('click', () => { save(key(), { X: 0, O: 0, draw: 0 }); render(); });
$('mode').addEventListener('change', () => { starter = 'X'; start(); });
muteButton($('mute'));
start();
