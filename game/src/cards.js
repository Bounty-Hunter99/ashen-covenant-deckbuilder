// Card catalogue for Ashen Covenant: 60 unique cards.
// fx keys: dmg, hits, block, draw, energy, vuln, weak, poison, strength,
// dexterity, heal, all (hit every enemy), exhaustSelf, retain, thorns,
// regen, gold, frail (enemy weak+frail flavour), purge (remove debuffs).
// target: 'enemy' | 'self' | 'all'
const C = (id, name, cost, type, rarity, target, fx, text, art, up) =>
  ({ id, name, cost, type, rarity, target, fx, text, art, up: up || {} });

export const CARDS = [
  // --- starter deck ---
  C('strike', 'Cinder Strike', 1, 'Attack', 'Starter', 'enemy', { dmg: 6 }, 'Deal 6 damage.', 'flame', { fx: { dmg: 9 } }),
  C('guard', 'Ashen Guard', 1, 'Skill', 'Starter', 'self', { block: 5 }, 'Gain 5 Block.', 'shield', { fx: { block: 8 } }),
  C('kindle', 'Kindle', 0, 'Skill', 'Starter', 'self', { energy: 1, exhaustSelf: 1 }, 'Gain 1 Energy. Exhaust.', 'spark', { fx: { energy: 2, exhaustSelf: 1 } }),
  // --- common attacks ---
  C('emberjab', 'Ember Jab', 0, 'Attack', 'Common', 'enemy', { dmg: 4 }, 'Deal 4 damage.', 'flame', { fx: { dmg: 6 } }),
  C('twinfangs', 'Twin Fangs', 1, 'Attack', 'Common', 'enemy', { dmg: 4, hits: 2 }, 'Deal 4 damage twice.', 'fangs', { fx: { dmg: 5, hits: 2 } }),
  C('sweep', 'Censer Sweep', 1, 'Attack', 'Common', 'all', { dmg: 5, all: 1 }, 'Deal 5 damage to ALL enemies.', 'censer', { fx: { dmg: 7, all: 1 } }),
  C('hook', 'Grave Hook', 1, 'Attack', 'Common', 'enemy', { dmg: 7, vuln: 1 }, 'Deal 7 damage. Apply 1 Vulnerable.', 'hook', { fx: { dmg: 9, vuln: 2 } }),
  C('venomtip', 'Venom Tip', 1, 'Attack', 'Common', 'enemy', { dmg: 3, poison: 3 }, 'Deal 3 damage. Apply 3 Poison.', 'venom', { fx: { dmg: 4, poison: 5 } }),
  C('pommel', 'Pommel Oath', 1, 'Attack', 'Common', 'enemy', { dmg: 8, draw: 1 }, 'Deal 8 damage. Draw 1 card.', 'sword', { fx: { dmg: 10, draw: 1 } }),
  C('shove', 'Bell Shove', 1, 'Attack', 'Common', 'enemy', { dmg: 6, weak: 1 }, 'Deal 6 damage. Apply 1 Weak.', 'bell', { fx: { dmg: 8, weak: 2 } }),
  C('lunge', 'Pilgrim Lunge', 2, 'Attack', 'Common', 'enemy', { dmg: 13 }, 'Deal 13 damage.', 'sword', { fx: { dmg: 17 } }),
  C('flurry', 'Ash Flurry', 1, 'Attack', 'Common', 'enemy', { dmg: 2, hits: 3 }, 'Deal 2 damage 3 times.', 'ash', { fx: { dmg: 3, hits: 3 } }),
  // --- common skills ---
  C('brace', 'Brace', 1, 'Skill', 'Common', 'self', { block: 8 }, 'Gain 8 Block.', 'shield', { fx: { block: 11 } }),
  C('shrug', 'Shrug It Off', 1, 'Skill', 'Common', 'self', { block: 6, draw: 1 }, 'Gain 6 Block. Draw 1 card.', 'cloak', { fx: { block: 9, draw: 1 } }),
  C('meditate', 'Candle Meditation', 1, 'Skill', 'Common', 'self', { draw: 2 }, 'Draw 2 cards.', 'candle', { fx: { draw: 3 } }),
  C('secondwind', 'Second Wind', 1, 'Skill', 'Common', 'self', { energy: 1, draw: 1, exhaustSelf: 1 }, 'Gain 1 Energy. Draw 1. Exhaust.', 'wind', { cost: 0 }),
  C('ward', 'Salt Ward', 1, 'Skill', 'Common', 'self', { block: 4, thorns: 2 }, 'Gain 4 Block and 2 Thorns.', 'salt', { fx: { block: 6, thorns: 3 } }),
  C('cleanse', 'Cleanse', 1, 'Skill', 'Common', 'self', { purge: 1, block: 4 }, 'Remove your debuffs. Gain 4 Block.', 'water', { cost: 0 }),
  C('tithe', 'Blood Tithe', 0, 'Skill', 'Common', 'self', { heal: -3, energy: 2, exhaustSelf: 1 }, 'Lose 3 HP. Gain 2 Energy. Exhaust.', 'blood', { fx: { heal: -3, energy: 3, exhaustSelf: 1 } }),
  // --- uncommon ---
  C('executioner', "Executioner's Toll", 2, 'Attack', 'Uncommon', 'enemy', { dmg: 16, vuln: 2 }, 'Deal 16 damage. Apply 2 Vulnerable.', 'axe', { fx: { dmg: 20, vuln: 2 } }),
  C('immolate', 'Immolate', 2, 'Attack', 'Uncommon', 'all', { dmg: 11, all: 1, heal: -2 }, 'Deal 11 to ALL. Lose 2 HP.', 'fire', { fx: { dmg: 14, all: 1, heal: -2 } }),
  C('serpent', 'Serpent Litany', 1, 'Attack', 'Uncommon', 'enemy', { poison: 6 }, 'Apply 6 Poison.', 'serpent', { fx: { poison: 9 } }),
  C('riposte', 'Riposte', 1, 'Attack', 'Uncommon', 'enemy', { dmg: 6, block: 6 }, 'Deal 6 damage. Gain 6 Block.', 'sword', { fx: { dmg: 8, block: 8 } }),
  C('ironwall', 'Iron Confessional', 2, 'Skill', 'Uncommon', 'self', { block: 16 }, 'Gain 16 Block.', 'wall', { fx: { block: 20 } }),
  C('footwork', 'Footwork', 1, 'Power', 'Uncommon', 'self', { dexterity: 2 }, 'Gain 2 Dexterity.', 'boots', { fx: { dexterity: 3 } }),
  C('inflame', 'Inflame', 1, 'Power', 'Uncommon', 'self', { strength: 2 }, 'Gain 2 Strength.', 'flame', { fx: { strength: 3 } }),
  C('regen', 'Mending Psalm', 1, 'Power', 'Uncommon', 'self', { regen: 3 }, 'Gain 3 Regen.', 'psalm', { fx: { regen: 4 } }),
  C('battletrance', 'Battle Trance', 0, 'Skill', 'Uncommon', 'self', { draw: 3, exhaustSelf: 1 }, 'Draw 3 cards. Exhaust.', 'eye', { fx: { draw: 4, exhaustSelf: 1 } }),
  C('offering', 'Offering', 0, 'Skill', 'Uncommon', 'self', { heal: -4, energy: 2, draw: 2, exhaustSelf: 1 }, 'Lose 4 HP. Gain 2 Energy. Draw 2. Exhaust.', 'offering', { fx: { heal: -4, energy: 2, draw: 3, exhaustSelf: 1 } }),
  C('shockwave', 'Shockwave', 2, 'Skill', 'Uncommon', 'all', { weak: 2, vuln: 2, all: 1, exhaustSelf: 1 }, 'Apply 2 Weak and 2 Vulnerable to ALL. Exhaust.', 'wave', { cost: 1 }),
  C('cloakdagger', 'Cloak and Dagger', 1, 'Skill', 'Uncommon', 'self', { block: 6, draw: 1, energy: 0 }, 'Gain 6 Block. Draw 1. Next attack +3 (Strength 1 this turn is permanent in this shrine).', 'cloak', { fx: { block: 8, draw: 1, strength: 1 } }),
  C('uppercut', 'Uppercut', 2, 'Attack', 'Uncommon', 'enemy', { dmg: 12, weak: 1, vuln: 1 }, 'Deal 12 damage. Apply 1 Weak, 1 Vulnerable.', 'fist', { fx: { dmg: 14, weak: 2, vuln: 2 } }),
  C('whirlwind', 'Whirlwind', 2, 'Attack', 'Uncommon', 'all', { dmg: 4, hits: 2, all: 1 }, 'Deal 4 damage to ALL twice.', 'wind', { fx: { dmg: 5, hits: 2, all: 1 } }),
  C('spotweak', 'Spot Weakness', 1, 'Skill', 'Uncommon', 'enemy', { strength: 3 }, 'Gain 3 Strength.', 'eye', { fx: { strength: 4 } }),
  C('ghostarmor', 'Ghost Armor', 1, 'Skill', 'Uncommon', 'self', { block: 10, retain: 1 }, 'Gain 10 Block.', 'ghost', { fx: { block: 13, retain: 1 } }),
  // --- rare ---
  C('bludgeon', 'Cathedral Bell', 3, 'Attack', 'Rare', 'enemy', { dmg: 30 }, 'Deal 30 damage.', 'bell', { fx: { dmg: 38 } }),
  C('demonform', 'Demon Form', 3, 'Power', 'Rare', 'self', { strength: 3, regen: 1 }, 'Gain 3 Strength and 1 Regen.', 'demon', { fx: { strength: 4, regen: 1 } }),
  C('barricade', 'Barricade', 3, 'Power', 'Rare', 'self', { dexterity: 2, thorns: 3, block: 10 }, 'Gain 10 Block, 2 Dexterity, 3 Thorns.', 'wall', { cost: 2 }),
  C('feed', 'Feast of Crows', 1, 'Attack', 'Rare', 'enemy', { dmg: 10, heal: 4, exhaustSelf: 1 }, 'Deal 10 damage. Heal 4 HP. Exhaust.', 'crow', { fx: { dmg: 12, heal: 6, exhaustSelf: 1 } }),
  C('corpseburst', 'Corpse Burst', 2, 'Attack', 'Rare', 'all', { dmg: 9, poison: 4, all: 1 }, 'Deal 9 and apply 4 Poison to ALL.', 'burst', { fx: { dmg: 11, poison: 5, all: 1 } }),
  C('adrenaline', 'Adrenaline', 0, 'Skill', 'Rare', 'self', { energy: 1, draw: 2, exhaustSelf: 1 }, 'Gain 1 Energy. Draw 2. Exhaust.', 'spark', { fx: { energy: 2, draw: 2, exhaustSelf: 1 } }),
  C('impervious', 'Impervious', 2, 'Skill', 'Rare', 'self', { block: 30, exhaustSelf: 1 }, 'Gain 30 Block. Exhaust.', 'shield', { fx: { block: 38, exhaustSelf: 1 } }),
  C('catalyst', 'Catalyst', 1, 'Skill', 'Rare', 'enemy', { poison: 8, exhaustSelf: 1 }, 'Apply 8 Poison. Exhaust.', 'venom', { fx: { poison: 12, exhaustSelf: 1 } }),
  C('limitbreak', 'Limit Break', 1, 'Skill', 'Rare', 'self', { strength: 4, exhaustSelf: 1 }, 'Gain 4 Strength. Exhaust.', 'fist', { fx: { strength: 6, exhaustSelf: 1 } }),
  C('fiendfire', 'Fiend Fire', 2, 'Attack', 'Rare', 'enemy', { dmg: 7, hits: 3, exhaustSelf: 1 }, 'Deal 7 damage 3 times. Exhaust.', 'fire', { fx: { dmg: 8, hits: 3, exhaustSelf: 1 } }),
  // --- v5 expansion: covenant cycle ---
  C('pyre', 'Pyre Offering', 1, 'Attack', 'Common', 'enemy', { dmg: 9, heal: -1 }, 'Deal 9 damage. Lose 1 HP.', 'flame', { fx: { dmg: 12, heal: -1 } }),
  C('lanternward', 'Lantern Ward', 1, 'Skill', 'Common', 'self', { block: 7, thorns: 1 }, 'Gain 7 Block and 1 Thorns.', 'candle', { fx: { block: 10, thorns: 2 } }),
  C('gravedig', 'Gravedigger', 1, 'Skill', 'Common', 'self', { draw: 1, gold: 6 }, 'Draw 1 card. Gain 6 gold.', 'hook', { fx: { draw: 2, gold: 6 } }),
  C('siltbite', 'Silt Bite', 1, 'Attack', 'Common', 'enemy', { dmg: 5, poison: 2 }, 'Deal 5 damage. Apply 2 Poison.', 'serpent', { fx: { dmg: 7, poison: 3 } }),
  C('choir', 'Choir of Ash', 2, 'Attack', 'Uncommon', 'all', { dmg: 8, all: 1, draw: 1 }, 'Deal 8 to ALL. Draw 1 card.', 'psalm', { fx: { dmg: 10, all: 1, draw: 1 } }),
  C('glassknife', 'Glass Knife', 1, 'Attack', 'Uncommon', 'enemy', { dmg: 11, exhaustSelf: 1 }, 'Deal 11 damage. Exhaust.', 'sword', { fx: { dmg: 15, exhaustSelf: 1 } }),
  C('bulwark', 'Bulwark Psalm', 2, 'Skill', 'Uncommon', 'self', { block: 13, regen: 1 }, 'Gain 13 Block and 1 Regen.', 'wall', { fx: { block: 17, regen: 1 } }),
  C('hexbell', 'Hex Bell', 1, 'Skill', 'Uncommon', 'all', { weak: 1, vuln: 1, all: 1 }, 'Apply 1 Weak and 1 Vulnerable to ALL.', 'bell', { fx: { weak: 2, vuln: 1, all: 1 } }),
  C('emberheart', 'Ember Heart', 1, 'Power', 'Uncommon', 'self', { strength: 1, thorns: 2 }, 'Gain 1 Strength and 2 Thorns.', 'flame', { fx: { strength: 2, thorns: 2 } }),
  C('tidecaller', 'Tidecaller', 2, 'Attack', 'Uncommon', 'all', { dmg: 6, weak: 1, all: 1 }, 'Deal 6 and apply 1 Weak to ALL.', 'wave', { fx: { dmg: 8, weak: 1, all: 1 } }),
  C('saints', "Saint's Verdict", 3, 'Attack', 'Rare', 'enemy', { dmg: 24, vuln: 3 }, 'Deal 24 damage. Apply 3 Vulnerable.', 'eye', { fx: { dmg: 30, vuln: 3 } }),
  C('phoenix', 'Phoenix Covenant', 2, 'Power', 'Rare', 'self', { regen: 4, strength: 1 }, 'Gain 4 Regen and 1 Strength.', 'crow', { fx: { regen: 5, strength: 2 } }),
  C('voidbell', 'Void Bell', 2, 'Attack', 'Rare', 'all', { dmg: 14, all: 1, exhaustSelf: 1 }, 'Deal 14 to ALL. Exhaust.', 'burst', { fx: { dmg: 18, all: 1, exhaustSelf: 1 } }),
  C('gilded', 'Gilded Tithe', 0, 'Skill', 'Rare', 'self', { gold: 25, draw: 1, exhaustSelf: 1 }, 'Gain 25 gold. Draw 1. Exhaust.', 'spark', { fx: { gold: 40, draw: 1, exhaustSelf: 1 } }),
  C('lastlight', 'Last Light', 1, 'Skill', 'Rare', 'self', { block: 12, energy: 1, exhaustSelf: 1 }, 'Gain 12 Block and 1 Energy. Exhaust.', 'candle', { fx: { block: 16, energy: 1, exhaustSelf: 1 } }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const STARTER_DECK = [
  'strike', 'strike', 'strike', 'strike', 'strike',
  'guard', 'guard', 'guard', 'guard', 'kindle',
];
export function cardInstance(id, upgraded = false) {
  return { id, upgraded: !!upgraded, uid: Math.random().toString(36).slice(2, 9) };
}
export function cardDef(inst) {
  const base = CARD_BY_ID[inst.id];
  if (!inst.upgraded) return base;
  return {
    ...base,
    name: base.name + '+',
    cost: base.up.cost ?? base.cost,
    fx: { ...base.fx, ...(base.up.fx || {}) },
    text: describeFx({ ...base.fx, ...(base.up.fx || {}) }, base.target),
  };
}
export function rewardPool(rng, n = 3) {
  const weighted = [];
  for (const c of CARDS) {
    if (c.rarity === 'Starter') continue;
    const w = c.rarity === 'Rare' ? 1 : c.rarity === 'Uncommon' ? 3 : 6;
    for (let i = 0; i < w; i++) weighted.push(c.id);
  }
  const out = [];
  while (out.length < n) {
    const id = rng.pick(weighted);
    if (!out.includes(id)) out.push(id);
  }
  return out;
}

export function describeFx(fx, target) {
  const parts = [];
  if (fx.dmg) parts.push(`Deal ${fx.dmg} damage${fx.hits > 1 ? ' ' + fx.hits + ' times' : ''}${target === 'all' ? ' to ALL enemies' : ''}.`);
  if (fx.block) parts.push(`Gain ${fx.block} Block.`);
  if (fx.vuln) parts.push(`Apply ${fx.vuln} Vulnerable${target === 'all' ? ' to ALL' : ''}.`);
  if (fx.weak) parts.push(`Apply ${fx.weak} Weak${target === 'all' ? ' to ALL' : ''}.`);
  if (fx.poison) parts.push(`Apply ${fx.poison} Poison${target === 'all' ? ' to ALL' : ''}.`);
  if (fx.strength) parts.push(`Gain ${fx.strength} Strength.`);
  if (fx.dexterity) parts.push(`Gain ${fx.dexterity} Dexterity.`);
  if (fx.thorns) parts.push(`Gain ${fx.thorns} Thorns.`);
  if (fx.regen) parts.push(`Gain ${fx.regen} Regen.`);
  if (fx.energy) parts.push(`Gain ${fx.energy} Energy.`);
  if (fx.draw) parts.push(`Draw ${fx.draw} card${fx.draw > 1 ? 's' : ''}.`);
  if (fx.heal > 0) parts.push(`Heal ${fx.heal} HP.`);
  if (fx.heal < 0) parts.push(`Lose ${-fx.heal} HP.`);
  if (fx.gold) parts.push(`Gain ${fx.gold} gold.`);
  if (fx.purge) parts.push('Remove your debuffs.');
  if (fx.exhaustSelf) parts.push('Exhaust.');
  return parts.join(' ');
}
