import { QUESTIONS } from './questions.js';
import { load, save } from '../../shared/services/storage.js';
import { play } from '../../shared/services/sound.js';
import { roundEnded } from '../../shared/services/ads.js';
import { $, muteButton } from '../../shared/ui/game.js';

const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
let category, round, index, points, left, hinted, open, review;
const view = (id) => ['menu', 'quiz', 'results'].forEach((v) => ($(v).hidden = v !== id));
const button = (text, action) => {
  const b = document.createElement('button');
  b.textContent = text;
  b.addEventListener('click', action);
  return b;
};
const info = () => ($('info').textContent = `Question ${index + 1} of ${round.length}. Time ${Math.ceil(left)}. Score ${points}.`);

function menu() {
  view('menu');
  $('cats').replaceChildren(...Object.keys(QUESTIONS).map((name) =>
    button(`${name} (best ${load(`quiz:${name}`, 0)})`, () => {
      category = name;
      round = shuffle(QUESTIONS[name]);
      index = points = 0;
      review = [];
      view('quiz');
      ask();
    })));
}
function ask() {
  const [clue, answer] = round[index];
  left = 20;
  hinted = false;
  open = true;
  $('clue').textContent = clue;
  $('note').textContent = '';
  $('hint').disabled = false;
  $('next').hidden = true;
  const others = shuffle(round.map((q) => q[1]).filter((a) => a !== answer)).slice(0, 3);
  $('options').replaceChildren(...shuffle([answer, ...others]).map((a) => button(a, () => choose(a))));
  info();
}
function choose(choice) {
  if (!open) return;
  open = false;
  const [clue, answer] = round[index];
  const right = choice === answer;
  if (right) points += Math.round((100 + Math.ceil(left) * 5) / (hinted ? 2 : 1));
  review.push(`${right ? '✓' : '✗'} ${clue} ${answer}`);
  [...$('options').children].forEach((b) => (b.disabled = true));
  $('note').textContent = right ? 'Correct!' : `${choice ? 'Not quite.' : 'Time’s up.'} It was ${answer}.`;
  play(right ? 'match' : 'miss');
  info();
  $('hint').disabled = true;
  $('next').hidden = false;
  $('next').textContent = index === round.length - 1 ? 'See results' : 'Next';
}
$('hint').addEventListener('click', () => {
  hinted = true;
  $('hint').disabled = true;
  $('note').textContent = `Starts with “${round[index][1][0]}”. This question is now worth half.`;
});
$('next').addEventListener('click', () => {
  if (++index < round.length) return ask();
  const best = load(`quiz:${category}`, 0);
  if (points > best) save(`quiz:${category}`, points);
  $('total').textContent = `${points} points${points > best ? ', a new best!' : ''}`;
  $('review').replaceChildren(...review.map((text) => Object.assign(document.createElement('li'), { textContent: text })));
  view('results');
  play('win');
  roundEnded();
});
$('again').addEventListener('click', menu);
setInterval(() => {
  if (!open || $('quiz').hidden || document.hidden) return;
  left = Math.max(0, left - 0.1);
  info();
  if (left === 0) choose(null);
}, 100);
muteButton($('mute'));
menu();
