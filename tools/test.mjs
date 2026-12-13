// Headless logic tests: catalogue sizes, map reachability, combat math,
// piles/energy, intents, poison, relic hooks.   node tools/test.mjs
import { makeRng } from '../game/src/rng.js';
import { CARDS, STARTER_DECK, cardInstance, rewardPool } from '../game/src/cards.js';
import { ENEMIES, spawnEnemy, intentOf } from '../game/src/enemies.js';
import { RELICS, relicFx } from '../game/src/relics.js';
import { generateMap, bossReachable } from '../game/src/map-gen.js';
import { startCombat, playCard, endTurn } from '../game/src/combat.js';

let pass = 0, fail = 0;
const check = (name, cond) => { if (cond) pass++; else { fail++; console.log('FAIL', name); } };

check('45 cards', CARDS.length === 45);
check('unique card ids', new Set(CARDS.map((c) => c.id)).size === CARDS.length);
check('18 enemies', ENEMIES.length === 18);
check('3 bosses', ENEMIES.filter((e) => e.tier === 'boss').length === 3);
check('3 elites', ENEMIES.filter((e) => e.tier === 'elite').length === 3);
check('15 relics', RELICS.length === 15);
check('starter deck 10', STARTER_DECK.length === 10);

for (let seed = 1; seed <= 60; seed++) {
  for (let act = 0; act < 3; act++) {
    const map = generateMap(makeRng(seed * 10 + act), act);
    check(`map boss reachable s${seed}a${act}`, bossReachable(map));
    check(`map has boss+rest s${seed}a${act}`,
      map.nodes.some((n) => n.type === 'boss') && map.nodes.some((n) => n.type === 'rest'));
  }
}

function freshRun(relics = []) {
  return {
    hp: 75, maxHp: 75, gold: 99,
    deck: STARTER_DECK.map((id) => cardInstance(id)),
    relics, potions: [], potionSlots: 3, act: 0,
  };
}
// combat basics
{
  const rng = makeRng(42);
  const run = freshRun(['lantern']);
  const foe = spawnEnemy('acolyte', 0, rng);
  const c = startCombat(run, [foe], rng);
  check('opening hand 5', c.hand.length === 5);
  check('draw pile 5 left', c.drawPile.length === 5);
  check('lantern block 6', c.block === 6);
  check('energy 3', c.energy === 3);
  check('intent exists', !!intentOf(foe).kind);
  const strikeIdx = c.hand.findIndex((i) => i.id === 'strike');
  if (strikeIdx >= 0) {
    const before = foe.hp;
    const res = playCard(run, c, strikeIdx, foe.uid, rng);
    check('strike plays', res.ok && foe.hp === before - 6);
    check('energy spent', c.energy === 2);
  }
  const hpBefore = run.hp;
  endTurn(run, c, rng);
  check('new turn hand 5', c.hand.length === 5);
  check('turn advanced', c.turn === 2);
  check('energy refilled', c.energy === 3);
  check('player took or blocked damage', run.hp <= hpBefore);
}
// vulnerable multiplier + poison tick + kill
{
  const rng = makeRng(7);
  const run = freshRun([]);
  run.deck = [cardInstance('hook'), cardInstance('strike'), cardInstance('venomtip'),
    cardInstance('guard'), cardInstance('guard'), cardInstance('guard')];
  const foe = spawnEnemy('hound', 0, rng);
  foe.hp = foe.maxHp = 40;
  const c = startCombat(run, [foe], rng);
  c.hand = [cardInstance('hook'), cardInstance('strike')];
  c.energy = 3;
  playCard(run, c, 0, foe.uid, rng); // 7 dmg + 1 vuln
  check('hook dmg+vuln', foe.hp === 33 && foe.vuln === 1);
  playCard(run, c, 0, foe.uid, rng); // strike 6 * 1.5 = 9
  check('vulnerable 1.5x', foe.hp === 24);
  foe.poison = 5;
  endTurn(run, c, rng);
  check('poison ticked', foe.hp <= 19);
}
// relic hooks + reward pool
check('crownshard energy', relicFx(['crownshard']).energyPerTurn === 1);
{
  const rng = makeRng(3);
  const pool = rewardPool(rng, 3);
  check('reward pool 3 unique', pool.length === 3 && new Set(pool).size === 3);
}
// full simulated fight: greedy bot should usually win act-0 normal
{
  let wins = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const rng = makeRng(seed * 99);
    const run = freshRun(['lantern']);
    const foe = spawnEnemy('acolyte', 0, rng);
    const c = startCombat(run, [foe], rng);
    let guard = 0;
    while (!c.over && guard++ < 40) {
      let played = true;
      while (played && !c.over) {
        played = false;
        for (let i = 0; i < c.hand.length; i++) {
          const res = playCard(run, c, i, foe.uid, rng);
          if (res.ok) { played = true; break; }
        }
      }
      if (!c.over) endTurn(run, c, rng);
    }
    if (c.won) wins++;
  }
  check(`greedy bot wins most fights (${wins}/30)`, wins >= 24);
}
// Covenant Combo: every 3rd card in a turn refunds 1 Energy, resets next turn
{
  const rng = makeRng(7);
  const run = freshRun([]);
  const foe = spawnEnemy('colossus', 1, rng);
  const c = startCombat(run, [foe], rng);
  c.energy = 9; c.maxEnergy = 9;
  c.hand = [cardInstance('brace'), cardInstance('brace'), cardInstance('brace')];
  playCard(run, c, 0, foe.uid, rng);
  playCard(run, c, 0, foe.uid, rng);
  const before = c.energy;
  const res = playCard(run, c, 0, foe.uid, rng);
  check('combo x3 refunds 1 energy', res.ok && c.combo === 3 && c.energy === before);
  check('combo event fired', res.events.some((e) => e.kind === 'combo'));
  endTurn(run, c, rng);
  check('combo resets next turn', c.combo === 0 && c.bestCombo === 3);
}
console.log(`tests: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
