// Relics (15) and potions (6). Relic hooks are read by combat/run code:
// startBlock, startEnergy, startStrength, startDex, drawBonus, healOnRest,
// goldBonus (%), shopDiscount (%), maxHp, thorns, regen, potionSlot.
export const RELICS = [
  { id: 'lantern', name: 'Pilgrim Lantern', icon: '🏮', text: 'Start each combat with 6 Block.', fx: { startBlock: 6 } },
  { id: 'emberheart', name: 'Ember Heart', icon: '🔥', text: '+12 Max HP. Heal 12 now.', fx: { maxHp: 12 } },
  { id: 'whetstone', name: 'Whetstone', icon: '🪨', text: 'Start each combat with 1 Strength.', fx: { startStrength: 1 } },
  { id: 'feather', name: 'Grave Feather', icon: '🪶', text: 'Start each combat with 1 Dexterity.', fx: { startDex: 1 } },
  { id: 'chalice', name: 'Drowned Chalice', icon: '🏆', text: 'Heal 6 HP after every combat.', fx: { healAfterCombat: 6 } },
  { id: 'coinpurse', name: 'Coin Purse', icon: '👛', text: 'Gain 35% more Gold.', fx: { goldBonus: 35 } },
  { id: 'merchantsseal', name: "Merchant's Seal", icon: '🧾', text: 'Shop prices are 25% lower.', fx: { shopDiscount: 25 } },
  { id: 'hourglass', name: 'Ashen Hourglass', icon: '⏳', text: 'Draw 1 extra card on turn 1.', fx: { drawBonus: 1 } },
  { id: 'thorncrown', name: 'Thorn Crown', icon: '👑', text: 'Gain 3 Thorns in every combat.', fx: { thorns: 3 } },
  { id: 'vialbelt', name: 'Vial Belt', icon: '🧪', text: 'Gain an extra potion slot.', fx: { potionSlot: 1 } },
  { id: 'ironrosary', name: 'Iron Rosary', icon: '📿', text: 'Start each combat with 1 extra Energy on turn 1.', fx: { startEnergy: 1 } },
  { id: 'bloodvial', name: 'Blood Vial', icon: '🩸', text: 'Heal 2 HP at the start of each combat.', fx: { regenStart: 2 } },
  { id: 'warbanner', name: 'War Banner', icon: '🚩', text: 'Elites and bosses take 2 Vulnerable at combat start.', fx: { bossVuln: 2 } },
  { id: 'soulcage', name: 'Soul Cage', icon: '🕯', text: 'Gain 1 Regen in every combat.', fx: { regen: 1 } },
  { id: 'crownshard', name: 'Crown Shard', icon: '💎', text: '+1 Energy every turn. The spire notices you.', fx: { energyPerTurn: 1 } },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export const POTIONS = [
  { id: 'heal', name: 'Healing Draught', icon: '🧪', text: 'Heal 18 HP.', fx: { heal: 18 } },
  { id: 'fire', name: 'Fire Potion', icon: '🍾', text: 'Deal 20 damage to an enemy.', fx: { dmg: 20 } },
  { id: 'block', name: 'Stone Skin', icon: '🫙', text: 'Gain 14 Block.', fx: { block: 14 } },
  { id: 'energy', name: 'Cinder Tonic', icon: '⚗️', text: 'Gain 2 Energy.', fx: { energy: 2 } },
  { id: 'strength', name: 'Giant Strength', icon: '💪', text: 'Gain 3 Strength.', fx: { strength: 3 } },
  { id: 'poison', name: 'Venom Flask', icon: '☠️', text: 'Apply 10 Poison to an enemy.', fx: { poison: 10 } },
];
export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

export function relicFx(relicIds) {
  const total = {};
  for (const id of relicIds) {
    const fx = RELIC_BY_ID[id]?.fx || {};
    for (const [k, v] of Object.entries(fx)) total[k] = (total[k] || 0) + v;
  }
  return total;
}
