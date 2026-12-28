import test from 'node:test';
import assert from 'node:assert/strict';
import { result, computerMove } from '../games/tic-tac-toe/logic.js';

test('hard computer never loses', () => {
  const walk = (board) => {
    for (let i = 0; i < 9; i++) {
      if (board[i]) continue;
      const next = [...board];
      next[i] = 'X';
      if (!result(next)) next[computerMove(next, 'hard', 'O', () => 0)] = 'O';
      const end = result(next);
      assert.notEqual(end?.winner, 'X');
      if (!end) walk(next);
    }
  };
  walk(Array(9).fill(''));
});
