import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, createGame, flip, update, score } from '../games/memory-match/logic.js';

const pair = (game, symbol) => game.cards.flatMap((c, i) => (c.symbol === symbol ? [i] : []));

for (const [name, { cols, rows }] of Object.entries(LEVELS)) {
  test(`${name}: every symbol twice, can be won`, () => {
    const game = createGame(name);
    assert.equal(game.cards.length, cols * rows);
    for (let s = 0; s < cols * rows / 2; s++) {
      const [a, b] = pair(game, s);
      assert.equal(pair(game, s).length, 2);
      flip(game, a);
      flip(game, b);
    }
    assert.equal(game.status, 'won');
    assert.ok(score(game) > 0);
  });
}
test('miss flips back and blocks a third card', () => {
  const game = createGame('easy');
  flip(game, pair(game, 0)[0]);
  assert.equal(flip(game, pair(game, 1)[0]), 'miss');
  assert.equal(flip(game, pair(game, 2)[0]), null);
  assert.equal(update(game, 800), 'hide');
  assert.ok(game.cards.every((c) => !c.up));
});
test('pause stops clock and input; timeout loses', () => {
  const game = createGame('easy');
  flip(game, 0);
  game.paused = true;
  update(game, 999999);
  assert.equal(game.timeLeft, 60000);
  assert.equal(flip(game, 1), null);
  game.paused = false;
  assert.equal(update(game, 60000), 'lose');
  assert.equal(flip(game, 1), null);
});
