export const LEVELS = {
  easy: { cols: 4, rows: 3, time: 60, mult: 1 },
  medium: { cols: 4, rows: 4, time: 90, mult: 1.5 },
  hard: { cols: 6, rows: 4, time: 150, mult: 2 },
};
export const MISMATCH_MS = 800;

export function createGame(level, random = Math.random) {
  const { cols, rows, time } = LEVELS[level];
  const cards = Array.from({ length: cols * rows }, (_, i) => ({ symbol: i >> 1, up: false, matched: false }));
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return { level, cards, open: [], moves: 0, matches: 0, timeLeft: time * 1000, wait: 0, status: 'ready', paused: false };
}

/** Returns 'flip', 'match', 'miss', 'win' or null if the tap is ignored. */
export function flip(state, index) {
  const card = state.cards[index];
  if (!card || state.paused || state.wait > 0 || card.up || card.matched) return null;
  if (state.status === 'won' || state.status === 'lost') return null;
  state.status = 'playing';
  card.up = true;
  state.open.push(index);
  if (state.open.length < 2) return 'flip';
  state.moves++;
  const [a, b] = state.open.map((i) => state.cards[i]);
  if (a.symbol !== b.symbol) {
    state.wait = MISMATCH_MS;
    return 'miss';
  }
  a.matched = b.matched = true;
  state.open = [];
  state.matches++;
  if (state.matches < state.cards.length / 2) return 'match';
  state.status = 'won';
  return 'win';
}

/** Advances the clock. Returns 'lose', 'hide' or null. */
export function update(state, ms) {
  if (state.paused || state.status !== 'playing') return null;
  state.timeLeft = Math.max(0, state.timeLeft - ms);
  if (state.timeLeft === 0) {
    state.status = 'lost';
    return 'lose';
  }
  if (state.wait > 0) {
    state.wait -= ms;
    if (state.wait <= 0) {
      state.wait = 0;
      state.open.forEach((i) => (state.cards[i].up = false));
      state.open = [];
      return 'hide';
    }
  }
  return null;
}

export function score(state) {
  const pairs = state.cards.length / 2;
  let points = state.matches * 100;
  if (state.status === 'won') {
    points += Math.ceil(state.timeLeft / 1000) * 10 + Math.max(0, pairs * 3 - state.moves) * 20;
  }
  return Math.round(points * LEVELS[state.level].mult);
}
