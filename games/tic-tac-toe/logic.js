const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
export function result(b) {
  const line = LINES.find(([x, y, z]) => b[x] && b[x] === b[y] && b[x] === b[z]);
  if (line) return { winner: b[line[0]], line };
  return b.every(Boolean) ? { winner: 'draw', line: [] } : null;
}
const free = (b) => b.flatMap((v, i) => (v ? [] : [i]));
const after = (b, i, p) => b.map((v, j) => (j === i ? p : v));
const other = (p) => (p === 'X' ? 'O' : 'X');
function value(b, player) {
  const r = result(b);
  if (r) return r.winner === 'draw' ? 0 : -1; // the previous mover won
  return Math.max(...free(b).map((i) => -value(after(b, i, player), other(player))));
}
export function computerMove(b, level, player = 'O', random = Math.random) {
  const moves = free(b);
  const pick = (list) => list[Math.floor(random() * list.length)];
  if (level === 'easy') return pick(moves);
  if (level === 'medium') {
    const wins = (p) => moves.find((i) => result(after(b, i, p))?.winner === p);
    return wins(player) ?? wins(other(player)) ?? pick(moves);
  }
  const scores = moves.map((i) => -value(after(b, i, player), other(player)));
  const best = Math.max(...scores);
  return pick(moves.filter((_, i) => scores[i] === best));
}
