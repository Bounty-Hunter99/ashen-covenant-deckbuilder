// Branching room map per act: rows of nodes, edges to the next row,
// one boss node on top. Node types: combat, elite, shop, rest, event, boss.
export const ACTS = [
  { name: 'Act I — The Ashen Nave', theme: 'nave' },
  { name: 'Act II — The Drowned Cloister', theme: 'cloister' },
  { name: 'Act III — The Clockwork Spire', theme: 'spire' },
];
export const NODE_ICONS = {
  combat: '⚔', elite: '💀', shop: '🛒', rest: '🔥', event: '❓', boss: '👑', start: '🏮',
};

export function generateMap(rng, act) {
  const rows = 9;
  const nodes = [];
  const byId = {};
  const add = (row, col, type) => {
    const node = { id: `a${act}r${row}c${col}`, row, col, type, next: [], visited: false };
    nodes.push(node); byId[node.id] = node; return node;
  };
  // row 0: three entry combats; middle rows mix; row 7 rest; row 8 boss
  const rowNodes = [];
  for (let row = 0; row < rows; row++) {
    const cols = row === rows - 1 ? [2] : [0, 1, 2, 3, 4].filter(() => rng.chance(0.78));
    if (!cols.length) cols.push(rng.int(5));
    if (row === 0 && cols.length < 3) cols.push(0, 2, 4);
    const uniq = [...new Set(cols)].sort((a, b) => a - b);
    rowNodes.push(uniq.map((col) => {
      let type = 'combat';
      if (row === rows - 1) type = 'boss';
      else if (row === rows - 2) type = 'rest';
      else if (row > 0) {
        const roll = rng.next();
        if (roll < 0.14) type = 'elite';
        else if (roll < 0.26) type = 'event';
        else if (roll < 0.36) type = 'shop';
        else if (roll < 0.46) type = 'rest';
      }
      return add(row, col, type);
    }));
  }
  // edges: each node links to 1-2 nearest nodes in the next row;
  // then guarantee every next-row node has at least one incoming edge.
  for (let row = 0; row < rows - 1; row++) {
    const cur = rowNodes[row], nxt = rowNodes[row + 1];
    for (const node of cur) {
      const sorted = nxt.slice().sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.45)) node.next.push(sorted[1].id);
      node.next = [...new Set(node.next)];
    }
    for (const target of nxt) {
      if (!cur.some((n) => n.next.includes(target.id))) {
        const nearest = cur.slice().sort((a, b) => Math.abs(a.col - target.col) - Math.abs(b.col - target.col))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return { act, rows, nodes, byId, rowNodes: rowNodes.map((r) => r.map((n) => n.id)) };
}

export function reachableFrom(map, nodeId) {
  const seen = new Set();
  const stack = [nodeId];
  while (stack.length) {
    const id = stack.pop();
    if (seen.has(id)) continue;
    seen.add(id);
    for (const n of map.byId[id]?.next || []) stack.push(n);
  }
  return seen;
}
export function bossReachable(map) {
  const boss = map.nodes.find((n) => n.type === 'boss');
  return map.rowNodes[0].some((id) => reachableFrom(map, id).has(boss.id));
}
