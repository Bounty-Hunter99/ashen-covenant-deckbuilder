// Combat engine: piles, energy, statuses, intents, card resolution.
// Pure logic (no DOM) so tools/test.mjs can drive it headlessly.
import { cardDef } from './cards.js';
import { intentOf } from './enemies.js';
import { relicFx } from './relics.js';

export function startCombat(run, enemies, rng) {
  const fx = relicFx(run.relics);
  const c = {
    enemies,
    drawPile: rng.shuffle(run.deck),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 3 + (fx.energyPerTurn || 0), maxEnergy: 3 + (fx.energyPerTurn || 0),
    block: fx.startBlock || 0,
    strength: fx.startStrength || 0, dexterity: fx.startDex || 0,
    thorns: fx.thorns || 0, regen: fx.regen || 0,
    vuln: 0, weak: 0, turn: 1, log: [], over: false, won: false,
    combo: 0, bestCombo: 0, // Covenant Combo: every 3rd card in a turn refunds 1 Energy
    firstTurnDraw: 5 + (fx.drawBonus || 0),
    startEnergyBonus: fx.startEnergy || 0,
  };
  if (fx.regenStart) run.hp = Math.min(run.maxHp, run.hp + fx.regenStart);
  if (fx.bossVuln) for (const e of enemies) if (e.tier !== 'normal') e.vuln += fx.bossVuln;
  drawCards(c, rng, c.firstTurnDraw);
  c.energy += c.startEnergyBonus;
  return c;
}

export function drawCards(c, rng, n) {
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discardPile.length) return;
      c.drawPile = rng.shuffle(c.discardPile);
      c.discardPile = [];
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
    else c.discardPile.push(c.drawPile.pop());
  }
}

const alive = (c) => c.enemies.filter((e) => e.hp > 0);

function damageEnemy(run, c, enemy, raw, events) {
  let dmg = raw;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  events.push({ kind: 'dmg', target: enemy.uid, amount: dealt, blocked });
  if (enemy.hp <= 0) events.push({ kind: 'kill', target: enemy.uid, name: enemy.name });
  return dealt;
}

export function playCard(run, c, handIdx, targetUid, rng) {
  const inst = c.hand[handIdx];
  if (!inst || c.over) return { ok: false, reason: 'no card' };
  const def = cardDef(inst);
  if (def.cost > c.energy) return { ok: false, reason: 'energy' };
  const events = [];
  c.energy -= def.cost;
  c.hand.splice(handIdx, 1);
  const fx = def.fx;
  const targets = def.target === 'all' ? alive(c)
    : def.target === 'enemy'
      ? [c.enemies.find((e) => e.uid === targetUid && e.hp > 0) || alive(c)[0]]
      : [];
  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (const t of targets) {
      for (let h = 0; h < hits && t.hp > 0; h++) {
        let raw = fx.dmg + c.strength;
        if (c.weak > 0) raw = Math.floor(raw * 0.75);
        damageEnemy(run, c, t, Math.max(0, raw), events);
      }
    }
  }
  for (const t of targets) {
    if (fx.vuln) t.vuln += fx.vuln;
    if (fx.weak) t.weak += fx.weak;
    if (fx.poison) t.poison += fx.poison;
  }
  if (fx.block) c.block += fx.block + c.dexterity;
  if (fx.strength) c.strength += fx.strength;
  if (fx.dexterity) c.dexterity += fx.dexterity;
  if (fx.thorns) c.thorns += fx.thorns;
  if (fx.regen) c.regen += fx.regen;
  if (fx.energy) c.energy += fx.energy;
  if (fx.gold) run.gold += fx.gold;
  if (fx.heal) run.hp = Math.max(0, Math.min(run.maxHp, run.hp + fx.heal));
  if (fx.purge) { c.vuln = 0; c.weak = 0; }
  if (fx.draw) drawCards(c, rng, fx.draw);
  (fx.exhaustSelf || def.type === 'Power' ? c.exhaustPile : c.discardPile).push(inst);
  c.combo = (c.combo || 0) + 1;
  c.bestCombo = Math.max(c.bestCombo || 0, c.combo);
  if (c.combo % 3 === 0) { c.energy += 1; events.push({ kind: 'combo', combo: c.combo }); }
  c.log.push(`Played ${def.name}`);
  if (!alive(c).length) { c.over = true; c.won = true; }
  if (run.hp <= 0) { c.over = true; c.won = false; }
  return { ok: true, events, def };
}

export function endTurn(run, c, rng) {
  const events = [];
  c.discardPile.push(...c.hand);
  c.hand = [];
  // poison ticks at enemy turn start
  for (const e of alive(c)) {
    if (e.poison > 0) {
      e.hp -= e.poison;
      events.push({ kind: 'poison', target: e.uid, amount: e.poison });
      e.poison = Math.max(0, e.poison - 1);
      if (e.hp <= 0) events.push({ kind: 'kill', target: e.uid, name: e.name });
    }
  }
  if (!alive(c).length) { c.over = true; c.won = true; return events; }
  for (const e of alive(c)) {
    e.block = 0;
    const m = intentOf(e);
    e.moveIdx++;
    if (m.kind === 'defend') { e.block += m.block; events.push({ kind: 'block', target: e.uid, amount: m.block }); }
    if (m.kind === 'buff') { e.strength += m.strength; events.push({ kind: 'buff', target: e.uid }); }
    if (m.kind === 'debuff' || m.kind === 'attackDebuff') {
      if (m.weak) c.weak += m.weak;
      if (m.vuln) c.vuln += m.vuln;
    }
    if (m.kind === 'attack' || m.kind === 'attackDebuff') {
      const hits = m.hits || 1;
      for (let h = 0; h < hits; h++) {
        let raw = m.dmg + e.strength;
        if (e.weak > 0) raw = Math.floor(raw * 0.75);
        if (c.vuln > 0) raw = Math.floor(raw * 1.5);
        const blocked = Math.min(c.block, raw);
        c.block -= blocked;
        const dealt = raw - blocked;
        run.hp -= dealt;
        events.push({ kind: 'hurt', amount: dealt, blocked, from: e.name });
        if (c.thorns > 0 && dealt >= 0) damageEnemy(run, c, e, c.thorns, events);
        if (run.hp <= 0) break;
      }
    }
    if (run.hp <= 0) break;
  }
  if (run.hp <= 0) { c.over = true; c.won = false; return events; }
  if (!alive(c).length) { c.over = true; c.won = true; return events; }
  // new player turn
  c.turn++;
  c.combo = 0;
  c.block = 0;
  if (c.regen > 0) run.hp = Math.min(run.maxHp, run.hp + c.regen);
  for (const e of c.enemies) { e.vuln = Math.max(0, e.vuln - 1); e.weak = Math.max(0, e.weak - 1); }
  c.vuln = Math.max(0, c.vuln - 1);
  c.weak = Math.max(0, c.weak - 1);
  c.energy = c.maxEnergy;
  drawCards(c, rng, 5);
  return events;
}

export function usePotion(run, c, potion, targetUid) {
  const events = [];
  const fx = potion.fx;
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + fx.heal);
  if (fx.block) c.block += fx.block;
  if (fx.energy) c.energy += fx.energy;
  if (fx.gold) run.gold += fx.gold;
  if (fx.strength) c.strength += fx.strength;
  const t = c.enemies.find((e) => e.uid === targetUid && e.hp > 0) || alive(c)[0];
  if (t && fx.dmg) damageEnemy(run, c, t, fx.dmg, events);
  if (t && fx.poison) t.poison += fx.poison;
  if (!alive(c).length) { c.over = true; c.won = true; }
  return events;
}
