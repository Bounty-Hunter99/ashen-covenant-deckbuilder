// Enemy catalogue: 12 regular foes, 3 elites, 3 bosses (one per act).
// moves: {kind:'attack',dmg,hits} | {kind:'defend',block} | {kind:'buff',strength}
//        | {kind:'debuff',weak|vuln|frail} | {kind:'attackDebuff',dmg,weak}
// pattern: indices into moves cycled in order (intent is always shown).
const E = (id, name, hp, art, moves, pattern, tier) =>
  ({ id, name, hp, art, moves, pattern, tier: tier || 'normal' });

export const ENEMIES = [
  E('acolyte', 'Ash Acolyte', 42, 'acolyte', [
    { kind: 'attack', dmg: 7 }, { kind: 'debuff', weak: 1 }, { kind: 'attack', dmg: 9 },
  ], [0, 1, 2, 0]),
  E('hound', 'Cinder Hound', 38, 'hound', [
    { kind: 'attack', dmg: 5, hits: 2 }, { kind: 'attack', dmg: 10 },
  ], [0, 1, 0, 0]),
  E('sentry', 'Bronze Sentry', 52, 'sentry', [
    { kind: 'defend', block: 10 }, { kind: 'attack', dmg: 11 },
  ], [0, 1, 1, 0]),
  E('widow', 'Veil Widow', 44, 'widow', [
    { kind: 'attackDebuff', dmg: 6, weak: 1 }, { kind: 'attack', dmg: 12 },
  ], [0, 1, 0, 1]),
  E('leech', 'Silt Leech', 36, 'leech', [
    { kind: 'attack', dmg: 6 }, { kind: 'buff', strength: 2 },
  ], [0, 1, 0, 0]),
  E('cultist', 'Choir Cultist', 48, 'cultist', [
    { kind: 'buff', strength: 3 }, { kind: 'attack', dmg: 8 },
  ], [0, 1, 1, 1]),
  E('gargoyle', 'Gargoyle', 58, 'gargoyle', [
    { kind: 'attack', dmg: 13 }, { kind: 'defend', block: 12 }, { kind: 'attack', dmg: 8, hits: 2 },
  ], [0, 1, 2]),
  E('revenant', 'Drowned Revenant', 55, 'revenant', [
    { kind: 'attackDebuff', dmg: 8, vuln: 1 }, { kind: 'attack', dmg: 14 },
  ], [0, 1, 1]),
  E('imp', 'Ledger Imp', 34, 'imp', [
    { kind: 'attack', dmg: 4, hits: 3 }, { kind: 'debuff', vuln: 1 },
  ], [0, 1, 0]),
  E('knight', 'Hollow Knight', 68, 'knight', [
    { kind: 'attack', dmg: 12 }, { kind: 'defend', block: 14 }, { kind: 'attack', dmg: 7, hits: 2 },
  ], [0, 1, 2, 0]),
  E('oracle', 'Blind Oracle', 50, 'oracle', [
    { kind: 'debuff', weak: 2 }, { kind: 'attack', dmg: 15 }, { kind: 'buff', strength: 2 },
  ], [0, 1, 2, 1]),
  E('colossus', 'Furnace Colossus', 80, 'colossus', [
    { kind: 'attack', dmg: 16 }, { kind: 'attack', dmg: 6, hits: 3 }, { kind: 'defend', block: 16 },
  ], [0, 1, 2]),
  // elites
  E('inquisitor', 'Inquisitor Vane', 105, 'inquisitor', [
    { kind: 'attackDebuff', dmg: 10, vuln: 2 }, { kind: 'attack', dmg: 18 }, { kind: 'buff', strength: 3 },
  ], [0, 1, 2, 1], 'elite'),
  E('matriarch', 'Silt Matriarch', 120, 'matriarch', [
    { kind: 'attack', dmg: 7, hits: 3 }, { kind: 'defend', block: 18 }, { kind: 'attack', dmg: 20 },
  ], [0, 1, 2, 0], 'elite'),
  E('warden', 'Clock Warden', 135, 'warden', [
    { kind: 'attack', dmg: 15 }, { kind: 'debuff', weak: 2 }, { kind: 'attack', dmg: 9, hits: 2 }, { kind: 'buff', strength: 4 },
  ], [0, 1, 2, 3, 0], 'elite'),
  // bosses
  E('bishop', 'The Ashen Bishop', 160, 'bishop', [
    { kind: 'attack', dmg: 14 }, { kind: 'buff', strength: 3 }, { kind: 'attack', dmg: 8, hits: 2 }, { kind: 'debuff', vuln: 2 },
  ], [0, 1, 2, 0, 3], 'boss'),
  E('leviathan', 'The Drowned Leviathan', 210, 'leviathan', [
    { kind: 'attack', dmg: 18 }, { kind: 'defend', block: 22 }, { kind: 'attack', dmg: 10, hits: 3 }, { kind: 'attackDebuff', dmg: 12, weak: 2 },
  ], [0, 1, 2, 3, 0], 'boss'),
  E('architect', 'The Clockwork Architect', 260, 'architect', [
    { kind: 'attack', dmg: 20 }, { kind: 'buff', strength: 4 }, { kind: 'attack', dmg: 12, hits: 3 }, { kind: 'debuff', weak: 2, vuln: 1 }, { kind: 'defend', block: 26 },
  ], [0, 1, 2, 3, 0, 4], 'boss'),
];
export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));
export const ACT_POOLS = [
  { normal: ['acolyte', 'hound', 'sentry', 'widow', 'leech', 'cultist'], elite: 'inquisitor', boss: 'bishop' },
  { normal: ['gargoyle', 'revenant', 'imp', 'knight', 'widow', 'cultist'], elite: 'matriarch', boss: 'leviathan' },
  { normal: ['knight', 'oracle', 'colossus', 'gargoyle', 'revenant', 'imp'], elite: 'warden', boss: 'architect' },
];
export function spawnEnemy(id, act, rng) {
  const base = ENEMY_BY_ID[id];
  const scale = 1 + act * 0.18;
  const hp = Math.round(base.hp * scale * (0.92 + rng.next() * 0.16));
  return {
    id, name: base.name, art: base.art, tier: base.tier,
    hp, maxHp: hp, block: 0, strength: 0,
    vuln: 0, weak: 0, poison: 0, moveIdx: rng.int(base.pattern.length),
    uid: Math.random().toString(36).slice(2, 9),
  };
}
export function intentOf(enemy) {
  const base = ENEMY_BY_ID[enemy.id];
  return base.moves[base.pattern[enemy.moveIdx % base.pattern.length]];
}
export function intentText(enemy) {
  const m = intentOf(enemy);
  const dmg = (m.dmg || 0) + (m.kind.includes('attack') ? enemy.strength : 0);
  if (m.kind === 'attack') return `⚔ ${dmg}${m.hits > 1 ? '×' + m.hits : ''}`;
  if (m.kind === 'attackDebuff') return `⚔ ${dmg} + ${m.weak ? 'Weak' : 'Vuln'}`;
  if (m.kind === 'defend') return `🛡 ${m.block}`;
  if (m.kind === 'buff') return `▲ Str +${m.strength}`;
  return `☠ ${m.weak ? 'Weak ' + m.weak : 'Vuln ' + m.vuln}`;
}
