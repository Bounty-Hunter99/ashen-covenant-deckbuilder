// Ashen Covenant — a roguelike deckbuilder. Climb three acts of a burning
// cathedral: draft cards, read enemy intents, spend energy, take relics,
// and kill the boss at the top of each branching map.
import { makeRng, hashSeed } from './rng.js';
import { CARDS, CARD_BY_ID, STARTER_DECK, cardInstance, cardDef, rewardPool } from './cards.js';
import { ACT_POOLS, spawnEnemy, intentOf, intentText } from './enemies.js';
import { RELICS, RELIC_BY_ID, POTIONS, POTION_BY_ID, relicFx } from './relics.js';
import { ACTS, NODE_ICONS, generateMap } from './map-gen.js';
import { startCombat, playCard, endTurn, usePotion } from './combat.js';
import { enemyArt, heroArt, cardArt, backdropHtml } from './art.js';
import { sfx, setMuted, isMuted } from './audio.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
let rng = makeRng(hashSeed(params.get('seed') || 'ashen-covenant'));
let run = null;
let screen = 'title';
let combat = null;
let selectedCard = -1;
let floats = [];
let overlay = null; // 'deck' | 'upgrade' | 'remove'
let reward = null;
let shopStock = null;
let eventState = null;
let stats = { slain: 0, floors: 0, cardsPlayed: 0, goldEarned: 0 };

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function newRun(seedText, mode) {
  rng = makeRng(hashSeed(seedText || ('run-' + Date.now())));
  run = {
    hp: mode === 'ascension' ? 60 : 75, maxHp: mode === 'ascension' ? 60 : 75, gold: mode === 'daily' ? 150 : 99,
    deck: STARTER_DECK.map((id) => cardInstance(id)),
    relics: ['lantern'], potions: ['heal'], potionSlots: 3,
    act: 0, map: null, currentNode: null, seedText: seedText || 'ashen',
    mode: mode || 'climb', ascension: mode === 'ascension' ? 5 : 0,
  };
  stats = { slain: 0, floors: 0, cardsPlayed: 0, goldEarned: 0 };
  run.map = generateMap(rng, 0);
  screen = 'map';
}
function availableNodes() {
  if (!run.currentNode) return run.map.rowNodes[0];
  return run.map.byId[run.currentNode].next;
}
function gainRelic(id) {
  if (!run.relics.includes(id)) run.relics.push(id);
  const fx = RELIC_BY_ID[id].fx;
  if (fx.maxHp) { run.maxHp += fx.maxHp; run.hp += fx.maxHp; }
  if (fx.potionSlot) run.potionSlots += fx.potionSlot;
}
function randomRelic() {
  const pool = RELICS.filter((r) => !run.relics.includes(r.id));
  return pool.length ? rng.pick(pool).id : null;
}
function gainPotion() {
  if (run.potions.length < run.potionSlots) run.potions.push(rng.pick(POTIONS).id);
}
function gainGold(n) {
  const bonus = 1 + (relicFx(run.relics).goldBonus || 0) / 100;
  const got = Math.round(n * bonus);
  run.gold += got; stats.goldEarned += got; return got;
}

// ---------------- node dispatch ----------------
function chooseNode(id) {
  if (!availableNodes().includes(id)) return;
  const node = run.map.byId[id];
  run.currentNode = id;
  node.visited = true;
  stats.floors++;
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') startFight(node.type);
  else if (node.type === 'shop') { makeShop(); screen = 'shop'; }
  else if (node.type === 'rest') screen = 'rest';
  else if (node.type === 'event') { eventState = makeEvent(); screen = 'event'; }
  render();
}
function startFight(kind) {
  const pool = ACT_POOLS[run.act];
  let enemies;
  if (kind === 'boss') enemies = [spawnEnemy(pool.boss, run.act, rng)];
  else if (kind === 'elite') enemies = [spawnEnemy(pool.elite, run.act, rng)];
  else {
    const count = rng.chance(0.45) ? 2 : rng.chance(0.2) ? 3 : 1;
    enemies = Array.from({ length: count }, () => spawnEnemy(rng.pick(pool.normal), run.act, rng));
  }
  if (run.ascension) for (const e of enemies) { e.maxHp = Math.round(e.maxHp * 1.25); e.hp = e.maxHp; }
  combat = startCombat(run, enemies, rng);
  combat.kind = kind;
  selectedCard = -1; floats = [];
  screen = 'combat';
}
function combatWon() {
  const kind = combat.kind;
  stats.slain += combat.enemies.length;
  const fx = relicFx(run.relics);
  if (fx.healAfterCombat) run.hp = Math.min(run.maxHp, run.hp + fx.healAfterCombat);
  const gold = gainGold(kind === 'boss' ? 95 : kind === 'elite' ? rng.range(45, 65) : rng.range(14, 28));
  reward = {
    gold, cards: rewardPool(rng, 3),
    relic: kind !== 'combat' ? randomRelic() : null,
    potion: rng.chance(0.45),
    boss: kind === 'boss',
  };
  if (reward.relic) gainRelic(reward.relic);
  if (reward.potion) gainPotion();
  sfx.victory();
  screen = 'reward';
}
function afterReward(cardId) {
  if (cardId) run.deck.push(cardInstance(cardId));
  reward = null;
  if (run.map.byId[run.currentNode].type === 'boss') {
    if (run.act >= 2) { screen = 'victory'; render(); return; }
    run.act++;
    run.map = generateMap(rng, run.act);
    run.currentNode = null;
    run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.25));
  }
  screen = 'map';
  render();
}

// ---------------- shop / rest / events ----------------
function makeShop() {
  const discount = 1 - (relicFx(run.relics).shopDiscount || 0) / 100;
  const price = (base) => Math.max(1, Math.round(base * discount));
  shopStock = {
    cards: rewardPool(rng, 5).map((id) => ({
      id, price: price(CARD_BY_ID[id].rarity === 'Rare' ? 150 : CARD_BY_ID[id].rarity === 'Uncommon' ? 90 : 55),
      sold: false,
    })),
    relic: randomRelic(), relicPrice: price(160), relicSold: false,
    potion: rng.pick(POTIONS).id, potionPrice: price(50), potionSold: false,
    removePrice: price(75),
  };
}
const EVENTS = [
  {
    title: 'The Weeping Statue', art: '🗿',
    text: 'A statue weeps black tears into a basin. The water smells of iron and incense.',
    choices: [
      { label: 'Drink deep — heal 25 HP', apply: () => { run.hp = Math.min(run.maxHp, run.hp + 25); return 'Warmth spreads through your limbs.'; } },
      { label: 'Fill a vial — gain a random potion', apply: () => { gainPotion(); return 'The vial hums faintly.'; } },
      { label: 'Smash it — gain 60 gold, lose 6 HP', apply: () => { gainGold(60); run.hp -= 6; return 'Coins spill from the hollow chest.'; } },
    ],
  },
  {
    title: 'The Confessional', art: '⛪',
    text: 'A voice behind the lattice offers absolution — for a price you choose.',
    choices: [
      { label: 'Confess a sin — remove a card from your deck', apply: () => { overlay = 'remove'; return 'Name the sin.'; } },
      { label: 'Pay 50 gold — upgrade a random card', apply: () => {
        if (run.gold < 50) return 'You cannot pay.';
        run.gold -= 50;
        const c = rng.pick(run.deck.filter((d) => !d.upgraded));
        if (c) c.upgraded = true;
        return 'The lattice glows. A card feels heavier, truer.';
      } },
      { label: 'Walk away', apply: () => 'The voice sighs and fades.' },
    ],
  },
  {
    title: 'A Shrine of Embers', art: '🔥',
    text: 'Embers spell your name. The shrine wants a memory in trade.',
    choices: [
      { label: 'Offer blood — lose 8 HP, gain a relic', apply: () => {
        run.hp -= 8; const r = randomRelic(); if (r) gainRelic(r);
        return r ? `The embers give up the ${RELIC_BY_ID[r].name}.` : 'The embers only hiss.';
      } },
      { label: 'Offer gold — pay 40 gold, heal 20 HP', apply: () => {
        if (run.gold < 40) return 'You cannot pay.';
        run.gold -= 40; run.hp = Math.min(run.maxHp, run.hp + 20);
        return 'Ash knits your wounds closed.';
      } },
      { label: 'Leave the embers be', apply: () => 'Your name cools to grey.' },
    ],
  },
  {
    title: 'The Drowned Library', art: '📚',
    text: 'Books float in black water, pages turning on their own.',
    choices: [
      { label: 'Read a drowned tome — add a random Rare card', apply: () => {
        const rares = CARDS.filter((c) => c.rarity === 'Rare');
        const c = rng.pick(rares); run.deck.push(cardInstance(c.id));
        return `You learn ${c.name}.`;
      } },
      { label: 'Search the stacks — gain 45 gold', apply: () => { gainGold(45); return 'A purse, still dry inside.'; } },
    ],
  },
];
function makeEvent() { return { ...rng.pick(EVENTS), result: null }; }

// ---------------- rendering ----------------
function cardHtml(inst, idx, extra = '') {
  const def = cardDef(inst);
  const playable = screen !== 'combat' || def.cost <= combat.energy;
  const sel = idx === selectedCard ? ' selected' : '';
  return `<div class="card rarity-${def.rarity}${playable ? '' : ' unplayable'}${sel}" data-action="card" data-idx="${idx}" ${extra} title="${esc(def.rarity)} ${def.type}">
    <div class="cost">${def.cost}</div>
    <div class="cname">${esc(def.name)}</div>
    ${cardArt(def.art, def.type)}
    <div class="ctype">${def.type} · ${def.rarity}</div>
    <div class="ctext">${esc(def.text)}</div>
  </div>`;
}
function statusHtml(e) {
  const parts = [];
  if (e.strength) parts.push(`<span class="status">💪 ${e.strength}</span>`);
  if (e.vuln) parts.push(`<span class="status">💔 Vuln ${e.vuln}</span>`);
  if (e.weak) parts.push(`<span class="status">🌀 Weak ${e.weak}</span>`);
  if (e.poison) parts.push(`<span class="status">☠ Poison ${e.poison}</span>`);
  return `<div class="status-row">${parts.join('')}</div>`;
}
function mapSvg(map, big = false) {
  const W = big ? 720 : 160, rowH = big ? 62 : 25;
  const H = map.rows * rowH + 16;
  const pos = (n) => [W / 2 + (n.col - 2) * (big ? 130 : 30), H - 14 - n.row * rowH];
  let edges = '', nodes = '';
  for (const n of map.nodes) {
    const [x, y] = pos(n);
    for (const to of n.next) {
      const [x2, y2] = pos(map.byId[to]);
      const taken = n.visited && map.byId[to].visited;
      edges += `<line class="map-edge${taken ? ' taken' : ''}" x1="${x}" y1="${y}" x2="${x2}" y2="${y2}"/>`;
    }
  }
  const avail = new Set(run ? availableNodes() : []);
  for (const n of map.nodes) {
    const [x, y] = pos(n);
    const cls = n.id === run?.currentNode ? 'current' : n.visited ? 'visited' : avail.has(n.id) ? 'available' : '';
    const r = big ? 21 : 11;
    nodes += `<g ${avail.has(n.id) && big ? `data-action="node" data-id="${n.id}" style="cursor:pointer"` : ''}>
      <circle class="map-node-bg ${cls}" cx="${x}" cy="${y}" r="${r}"/>
      <text class="map-node" x="${x}" y="${y + 1}">${NODE_ICONS[n.type]}</text></g>`;
  }
  return `<svg class="map-svg" viewBox="0 0 ${W} ${H}">${edges}${nodes}</svg>`;
}
function hudHtml() {
  if (!run) return '';
  const relics = run.relics.map((id) => `<span class="relic" title="${esc(RELIC_BY_ID[id].name)}: ${esc(RELIC_BY_ID[id].text)}">${RELIC_BY_ID[id].icon}</span>`).join('');
  const potions = Array.from({ length: run.potionSlots }, (_, i) => {
    const p = run.potions[i];
    return p
      ? `<span class="potion" data-action="potion" data-idx="${i}" title="${esc(POTION_BY_ID[p].name)}: ${esc(POTION_BY_ID[p].text)}">${POTION_BY_ID[p].icon}</span>`
      : '<span class="potion empty">·</span>';
  }).join('');
  return `<div class="hud">
    <span class="title">ASHEN COVENANT</span>
    <span class="stat hp">❤ <b>${run.hp}/${run.maxHp}</b></span>
    <span class="stat gold">🪙 <b>${run.gold}</b></span>
    <span class="stat">🃏 Deck <b>${run.deck.length}</b></span>
    <span class="stat">${esc(ACTS[run.act].name.split('—')[0].trim())}</span>
    ${run.ascension ? `<span class="asc-badge">🔥 ASCENSION ${run.ascension}</span>` : run.mode === 'daily' ? '<span class="asc-badge">📅 DAILY RUN</span>' : ''}
    <span class="relic-bar">${relics}</span>
    <span class="spacer"></span>
    <span>${potions}</span>
    <button data-action="deck">Deck (D)</button>
    <button data-action="mute">${isMuted() ? '🔇' : '🔊'}</button>
  </div>`;
}

function planText(c) {
  const incoming = c.enemies.filter((e) => e.hp > 0).reduce((sum, e) => {
    const it = intentOf(e);
    return sum + (it.kind.includes('attack') ? ((it.dmg || 0) + (e.strength || 0)) * (it.hits || 1) : 0);
  }, 0);
  const take = Math.max(0, incoming - c.block);
  return `PLAN: Block <b>${c.block}</b> vs incoming <b>${incoming}</b> → you take <b>${take}</b>${take === 0 ? ' — fully covered' : ''} · Energy ${c.energy}/${c.maxEnergy} · Hand ${c.hand.length}`;
}
function combatHtml() {
  const c = combat;
  const enemies = c.enemies.map((e) => {
    const intent = intentOf(e);
    const intentCls = intent.kind === 'defend' ? ' defend' : intent.kind === 'buff' || intent.kind === 'debuff' ? ' buff' : '';
    const myFloats = floats.filter((f) => f.target === e.uid)
      .map((f) => `<div class="dmg-float ${f.cls}" ${f.still ? 'style="animation:none;opacity:1"' : ''}>${f.text}</div>`).join('');
    return `<div class="fighter ${e.hp <= 0 ? 'dead' : ''} ${selectedCard >= 0 && e.hp > 0 ? 'targetable' : ''}" data-action="enemy" data-uid="${e.uid}">
      ${e.hp > 0 ? `<div class="intent${intentCls}" title="Intent">${intentText(e)}${e.hp <= 24 ? ' <span class="lethal">LETHAL</span>' : ''}</div>` : '<div class="intent">💀</div>'}
      <div class="name">${e.tier === 'boss' ? '<span class="tier-badge boss">👑 BOSS</span> ' : e.tier === 'elite' ? '<span class="tier-badge elite">★ ELITE</span> ' : ''}${esc(e.name)}</div>
      ${enemyArt(e.art, e.tier === 'boss' ? 240 : e.tier === 'elite' ? 212 : 178, e.tier)}
      ${myFloats}
      <div>${e.block > 0 ? `<span class="block-badge">${e.block}</span>` : ''}<span class="hpbar" style="display:inline-block;vertical-align:middle">
        <div class="fill" style="width:${Math.max(0, e.hp / e.maxHp * 100)}%"></div><span>${Math.max(0, e.hp)}/${e.maxHp}</span></span></div>
      ${statusHtml(e)}
    </div>`;
  }).join('');
  const heroFloats = floats.filter((f) => f.target === 'hero')
    .map((f) => `<div class="dmg-float ${f.cls}" ${f.still ? 'style="animation:none;opacity:1"' : ''}>${f.text}</div>`).join('');
  const heroStatus = [
    c.strength ? `<span class="status">💪 Str ${c.strength}</span>` : '',
    c.dexterity ? `<span class="status">🪶 Dex ${c.dexterity}</span>` : '',
    c.thorns ? `<span class="status">🌵 Thorns ${c.thorns}</span>` : '',
    c.regen ? `<span class="status">🌿 Regen ${c.regen}</span>` : '',
    c.vuln ? `<span class="status">💔 Vuln ${c.vuln}</span>` : '',
    c.weak ? `<span class="status">🌀 Weak ${c.weak}</span>` : '',
  ].join('');
  return `<div class="stage ${ACTS[run.act].theme}">${backdropHtml()}
    <div class="floor"></div>
    <div class="turn-label">ACT ${['I','II','III'][run.act]} · FLOOR ${stats.floors + 5} · TURN ${c.turn}${c.combo >= 2 ? ` <span class="combo-badge">🔥 COMBO ×${c.combo}</span>` : ''}</div>
    <div class="mech-banner">COVENANT COMBO ×${Math.max(c.combo,1)} — every 3rd card: <b>+1 Energy</b>, Attacks <b>+${c.combo * 2} dmg</b> · Forecast: ${esc(c.enemies.find((e) => e.hp > 0)?.name || '—')} strikes next</div>
    <div class="plan-banner">${planText(c)}</div>
    <div class="combat-log">${c.log.slice(-5).map((l) => `<div>${esc(l)}</div>`).join('') || '<div>Read their intents. Spend your energy well.</div>'}</div>
    <div class="minimap"><h4>${esc(ACTS[run.act].name.split('—')[1].trim().toUpperCase())} MAP</h4>${mapSvg(run.map)}</div>
    <div class="combat-row">
      <div class="hero-side"><div class="fighter">
        <div class="name"><span class="tier-badge you">YOU</span> Lantern Knight</div>
        ${heroArt(196)}${heroFloats}
        <div>${c.block > 0 ? `<span class="block-badge">${c.block}</span>` : ''}<span class="hpbar" style="display:inline-block;vertical-align:middle">
          <div class="fill hero" style="width:${Math.max(0, run.hp / run.maxHp * 100)}%"></div><span>${run.hp}/${run.maxHp}</span></span></div>
        <div class="status-row">${heroStatus}</div>
      </div></div>
      <div class="enemy-side">${enemies}</div>
    </div>
    <div class="hand-zone">
      <div class="pile draw">Draw pile<b>${c.drawPile.length}</b>🂠</div>
      <div class="energy-orb"><b>${c.energy}/${c.maxEnergy}</b><span>ENERGY</span></div>
      <div class="hand">${c.hand.map((inst, i) => cardHtml(inst, i)).join('')}</div>
      <button class="end-turn" data-action="end-turn">End Turn ⏎</button>
      <div class="pile discard">Discard<b>${c.discardPile.length}</b>🂡</div>
    </div>
    <div class="depth-strip">60 cards (upgradable) · 18 foes + 3 elites + 3 bosses · 15 relics · 3 acts branching maps · shops · rest · events · Ascension · Daily · seed ${esc(run.seedText)}</div>
  </div>`;
}
function screenHtml() {
  const theme = run ? ACTS[run.act].theme : 'nave';
  if (screen === 'title') return `<div class="stage nave"><div class="screen">
    <div>${heroArt(190)}</div>
    <h1>ASHEN COVENANT</h1>
    <p>A roguelike deckbuilder. Climb three acts of a burning cathedral —
    draft cards into a plan, read every enemy's intent, spend your energy,
    collect relics, and kill the boss at the top of each branching map.</p>
    <p>🃏 60 cards · 👹 18 enemies · 🏺 15 relics · 🔥 Covenant Combo · 🗺 3 acts · ⚔ elites &amp; bosses · 🛒 shops · 🔥 rest sites</p>
    <div class="choice-row">
      <button class="btn primary big" data-action="start">⚔ Begin the Climb</button>
      <button class="btn big" data-action="start-ascension">🔥 Ascension 5</button>
      <button class="btn big" data-action="start-daily">📅 Daily Run</button>
    </div>
    <p>Ascension: tougher enemies, less HP, bigger glory · Daily: same seed for everyone today · Rare cards are foil</p>
    <p style="font-size:15px">Mouse: click a card, then click its target · Keys 1–9 play cards · Enter ends turn · D views deck</p>
  </div></div>`;
  if (screen === 'map') return `<div class="stage ${theme}"><div class="screen">
    <h2>${esc(ACTS[run.act].name)}</h2>
    <p>Choose your road. ⚔ combat · 💀 elite (relic) · 🛒 shop · 🔥 rest · ❓ event · 👑 boss — the map ends the run.</p>
    <div class="panel big-map">${mapSvg(run.map, true)}</div>
  </div></div>`;
  if (screen === 'combat') return combatHtml();
  if (screen === 'reward') return `<div class="stage ${theme}"><div class="screen">
    <h2>Victory!</h2>
    <p>+${reward.gold} gold${reward.relic ? ` · Relic: ${RELIC_BY_ID[reward.relic].icon} ${esc(RELIC_BY_ID[reward.relic].name)}` : ''}${reward.potion ? ' · +1 potion' : ''}</p>
    <p>Choose a card to add to your deck:</p>
    <div class="choice-row">${reward.cards.map((id) => cardHtml(cardInstance(id), -1, `data-reward="${id}"`)).join('')}</div>
    <button class="btn" data-action="skip-reward">Skip card</button>
  </div></div>`;
  if (screen === 'shop') {
    const s = shopStock;
    return `<div class="stage ${theme}"><div class="screen">
    <h2>🛒 The Reliquary Merchant</h2>
    <p>“Cards, relics, potions — everything the spire no longer needs.” You have 🪙 ${run.gold}.</p>
    <div class="choice-row">${s.cards.map((item, i) => `<div class="shop-item">
      ${item.sold ? '<div class="card" style="align-items:center;justify-content:center;font-size:22px">SOLD</div>' : cardHtml(cardInstance(item.id), -1, `data-shop="${i}"`)}
      <div class="price">🪙 ${item.price}</div></div>`).join('')}
    </div>
    <div class="choice-row">
      ${s.relic && !s.relicSold ? `<button class="btn" data-action="buy-relic">${RELIC_BY_ID[s.relic].icon} ${esc(RELIC_BY_ID[s.relic].name)} — 🪙 ${s.relicPrice}<br><small>${esc(RELIC_BY_ID[s.relic].text)}</small></button>` : ''}
      ${!s.potionSold ? `<button class="btn" data-action="buy-potion">${POTION_BY_ID[s.potion].icon} ${esc(POTION_BY_ID[s.potion].name)} — 🪙 ${s.potionPrice}</button>` : ''}
      <button class="btn" data-action="buy-remove">✂ Remove a card — 🪙 ${s.removePrice}</button>
      <button class="btn primary" data-action="leave">Leave shop</button>
    </div></div></div>`;
  }
  if (screen === 'rest') return `<div class="stage ${theme}"><div class="screen">
    <h2>🔥 Rest Site</h2>
    <p>A cold hearth, a whetstone, a moment of quiet. HP ${run.hp}/${run.maxHp}.</p>
    <div class="choice-row">
      <button class="btn primary big" data-action="rest-heal">Rest — heal ${Math.round(run.maxHp * 0.3)} HP</button>
      <button class="btn big" data-action="rest-upgrade">Smith — upgrade a card</button>
    </div></div></div>`;
  if (screen === 'event') {
    const ev = eventState;
    return `<div class="stage ${theme}"><div class="screen">
    <div style="font-size:84px">${ev.art}</div>
    <h2>${esc(ev.title)}</h2><p>${esc(ev.text)}</p>
    ${ev.result !== null && !overlay
      ? `<p><i>${esc(ev.result)}</i></p><button class="btn primary big" data-action="leave">Continue</button>`
      : `<div class="event-choices">${ev.choices.map((ch, i) =>
          `<button class="btn" data-action="event" data-idx="${i}">${esc(ch.label)}</button>`).join('')}</div>`}
  </div></div>`;
  }
  if (screen === 'victory' || screen === 'gameover') {
    const win = screen === 'victory';
    return `<div class="stage ${theme}"><div class="screen">
    <h1>${win ? '👑 THE COVENANT KEPT' : '💀 THE ASHES CLAIM YOU'}</h1>
    <p>${win ? 'The Architect falls silent. The cathedral cools, and your lantern is the only light left burning.'
             : `You fell in ${esc(ACTS[run.act].name)}. The spire reshuffles your deck and waits.`}</p>
    <div class="summary-stats">
      <span><b>${stats.floors}</b>rooms climbed</span>
      <span><b>${stats.slain}</b>enemies slain</span>
      <span><b>${run.deck.length}</b>cards in deck</span>
      <span><b>${run.relics.length}</b>relics</span>
      <span><b>${stats.goldEarned}</b>gold earned</span>
    </div>
    <button class="btn primary big" data-action="start">New Run</button>
  </div></div>`;
  }
  return '';
}
function overlayHtml() {
  if (!overlay) return '';
  if (overlay === 'deck') return `<div class="overlay">
    <h2 style="color:#ffd27a">Your Deck (${run.deck.length} cards)</h2>
    <div class="deck-grid">${run.deck.map((inst) => cardHtml(inst, -1)).join('')}</div>
    <button class="btn primary" data-action="close-overlay">Close (Esc)</button></div>`;
  const title = overlay === 'upgrade' ? 'Choose a card to upgrade' : 'Choose a card to remove';
  return `<div class="overlay"><h2 style="color:#ffd27a">${title}</h2>
    <div class="deck-grid">${run.deck.map((inst, i) =>
      overlay === 'upgrade' && inst.upgraded ? '' : cardHtml(inst, i, `data-pick="${i}"`)).join('')}</div>
    <button class="btn" data-action="close-overlay">Cancel</button></div>`;
}
function render() {
  app.innerHTML = (screen === 'title' ? '' : hudHtml()) + screenHtml() + overlayHtml();
}

// ---------------- interaction ----------------
function pushFloats(events) {
  floats = [];
  for (const e of events || []) {
    if (e.kind === 'dmg') floats.push({ target: e.target, text: e.amount > 0 ? `-${e.amount}` : 'Blocked', cls: '' });
    if (e.kind === 'poison') floats.push({ target: e.target, text: `☠-${e.amount}`, cls: 'poison' });
    if (e.kind === 'hurt') floats.push({ target: 'hero', text: e.amount > 0 ? `-${e.amount}` : 'Blocked', cls: 'hurt' });
    if (e.kind === 'kill') floats.push({ target: e.target, text: '💀', cls: '' });
  }
}
function afterCombatAction(events) {
  pushFloats(events);
  selectedCard = -1;
  if (combat.over) {
    render();
    setTimeout(() => {
      if (combat.won) combatWon();
      else { screen = 'gameover'; sfx.defeat(); }
      render();
    }, 650);
    return;
  }
  render();
}
function tryPlayCard(idx) {
  const inst = combat.hand[idx];
  if (!inst) return;
  const def = cardDef(inst);
  if (def.cost > combat.energy) return;
  const aliveEnemies = combat.enemies.filter((e) => e.hp > 0);
  if (def.target === 'enemy' && aliveEnemies.length > 1 && selectedCard !== idx) {
    selectedCard = idx; sfx.card(); render(); return;
  }
  const res = playCard(run, combat, idx, aliveEnemies[0]?.uid, rng);
  if (res.ok) { stats.cardsPlayed++; sfx.card(); if (res.events.some((e) => e.kind === 'dmg')) sfx.hit(); afterCombatAction(res.events); }
}
app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'start') { newRun(params.get('seed') || undefined); sfx.card(); render(); }
  if (action === 'start-ascension') { newRun(undefined, 'ascension'); sfx.card(); render(); }
  if (action === 'start-daily') { newRun('daily-' + new Date().toISOString().slice(0, 10), 'daily'); sfx.card(); render(); }
  else if (action === 'mute') { setMuted(!isMuted()); render(); }
  else if (action === 'deck') { overlay = 'deck'; render(); }
  else if (action === 'close-overlay') { overlay = null; render(); }
  else if (action === 'node') chooseNode(el.dataset.id);
  else if (action === 'card') {
    if (el.dataset.reward) afterReward(el.dataset.reward);
    else if (el.dataset.shop !== undefined && screen === 'shop') {
      const item = shopStock.cards[Number(el.dataset.shop)];
      if (!item.sold && run.gold >= item.price) {
        run.gold -= item.price; item.sold = true;
        run.deck.push(cardInstance(item.id)); sfx.coin(); render();
      }
    } else if (el.dataset.pick !== undefined && overlay) {
      const i = Number(el.dataset.pick);
      if (overlay === 'upgrade') { run.deck[i].upgraded = true; overlay = null; screen = 'map'; }
      else if (overlay === 'remove') {
        run.deck.splice(i, 1); overlay = null;
        if (screen === 'event') { /* stay on event result */ } else if (screen === 'shop') { /* stay */ }
      }
      sfx.heal(); render();
    } else if (screen === 'combat' && !overlay) tryPlayCard(Number(el.dataset.idx));
  }
  else if (action === 'enemy' && screen === 'combat' && selectedCard >= 0) {
    const res = playCard(run, combat, selectedCard, el.dataset.uid, rng);
    if (res.ok) { stats.cardsPlayed++; sfx.hit(); afterCombatAction(res.events); }
  }
  else if (action === 'end-turn' && screen === 'combat' && !combat.over) {
    const events = endTurn(run, combat, rng);
    combat.log.push(`— Turn ${combat.turn} —`);
    if (events.some((e) => e.kind === 'hurt' && e.amount > 0)) sfx.hurt();
    afterCombatAction(events);
  }
  else if (action === 'potion' && screen === 'combat') {
    const i = Number(el.dataset.idx);
    const potion = POTION_BY_ID[run.potions[i]];
    if (potion) {
      run.potions.splice(i, 1);
      const events = usePotion(run, combat, potion, combat.enemies.find((e) => e.hp > 0)?.uid);
      sfx.heal(); afterCombatAction(events);
    }
  }
  else if (action === 'skip-reward') afterReward(null);
  else if (action === 'buy-relic') {
    if (run.gold >= shopStock.relicPrice) {
      run.gold -= shopStock.relicPrice; gainRelic(shopStock.relic);
      shopStock.relicSold = true; sfx.coin(); render();
    }
  }
  else if (action === 'buy-potion') {
    if (run.gold >= shopStock.potionPrice && run.potions.length < run.potionSlots) {
      run.gold -= shopStock.potionPrice; run.potions.push(shopStock.potion);
      shopStock.potionSold = true; sfx.coin(); render();
    }
  }
  else if (action === 'buy-remove') {
    if (run.gold >= shopStock.removePrice) { run.gold -= shopStock.removePrice; overlay = 'remove'; render(); }
  }
  else if (action === 'leave') { screen = 'map'; render(); }
  else if (action === 'rest-heal') {
    run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
    sfx.heal(); screen = 'map'; render();
  }
  else if (action === 'rest-upgrade') { overlay = 'upgrade'; render(); }
  else if (action === 'event') {
    const ch = eventState.choices[Number(el.dataset.idx)];
    eventState.result = ch.apply();
    if (run.hp <= 0) { screen = 'gameover'; sfx.defeat(); }
    render();
  }
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { overlay = null; selectedCard = -1; render(); return; }
  if (ev.key.toLowerCase() === 'd' && run && screen !== 'title') { overlay = overlay === 'deck' ? null : 'deck'; render(); return; }
  if (screen !== 'combat' || overlay) return;
  if (ev.key === 'Enter' || ev.key.toLowerCase() === 'e') {
    if (!combat.over) afterCombatAction(endTurn(run, combat, rng));
  }
  const n = Number(ev.key);
  if (n >= 1 && n <= 9) tryPlayCard(n - 1);
});

// ---------------- staged screenshot scenes (?shot=) ----------------
function stageRun() {
  newRun('ashen-covenant-cover');
  run.act = 1;
  run.map = generateMap(makeRng(hashSeed('cover-map')), 1);
  run.maxHp = 82; run.hp = 54; run.gold = 213;
  run.deck = [
    ...STARTER_DECK.map((id) => cardInstance(id)),
    cardInstance('executioner', true), cardInstance('immolate'), cardInstance('serpent'),
    cardInstance('inflame'), cardInstance('ironwall'), cardInstance('adrenaline'),
    cardInstance('twinfangs', true), cardInstance('shockwave'),
  ];
  run.relics = ['lantern', 'whetstone', 'hourglass', 'thorncrown', 'crownshard'];
  run.potions = ['heal', 'fire', 'energy'];
  // walk a visible path up the map to an elite-ish node on row 5
  let cur = run.map.rowNodes[0][0];
  for (let step = 0; step < 5; step++) {
    run.map.byId[cur].visited = true;
    cur = run.map.byId[cur].next[0];
  }
  run.currentNode = cur;
  run.map.byId[cur].visited = true;
  run.map.byId[cur].type = 'elite';
  run.ascension = 5; run.mode = 'ascension';
  stats = { slain: 14, floors: 6, cardsPlayed: 61, goldEarned: 312 };
}
function stageShot(name) {
  if (name === 'title') { screen = 'title'; render(); return; }
  stageRun();
  if (name === 'map') { screen = 'map'; render(); return; }
  if (name === 'shop') { makeShop(); screen = 'shop'; render(); return; }
  if (name === 'boss') {
    run.act = 2; run.hp = 47; run.maxHp = 82;
    const boss = [spawnEnemy('architect', 2, rng)];
    boss[0].hp = 168; boss[0].maxHp = 240; boss[0].vuln = 1; boss[0].poison = 9;
    combat = startCombat(run, boss, rng);
    combat.kind = 'boss'; combat.turn = 6;
    combat.hand = [cardInstance('bludgeon', true), cardInstance('demonform'),
      cardInstance('impervious'), cardInstance('fiendfire'), cardInstance('adrenaline', true)];
    combat.drawPile = run.deck.slice(0, 6); combat.discardPile = run.deck.slice(6, 14);
    combat.energy = 4; combat.maxEnergy = 4; combat.block = 18;
    combat.strength = 4; combat.combo = 3; combat.bestCombo = 4;
    combat.log = ['The Architect winds the final hour!', 'Combo ×3 — +1 Energy!', 'Kill the boss. End the climb.'];
    floats = [{ target: boss[0].uid, text: '-38', cls: '', still: true }];
    screen = 'combat'; render(); return;
  }
  // cover: mid-fight against the Act II elite + a minion, rich hand
  const enemies = [spawnEnemy('matriarch', 1, rng), spawnEnemy('imp', 1, rng)];
  enemies[0].hp = 74; enemies[0].maxHp = 132; enemies[0].vuln = 2; enemies[0].poison = 6; enemies[0].strength = 2;
  enemies[0].moveIdx = 2; // intent: attack 20 (+2 strength)
  enemies[1].hp = 21; enemies[1].maxHp = 40; enemies[1].weak = 1;
  combat = startCombat(run, enemies, rng);
  combat.kind = 'elite';
  combat.turn = 4;
  combat.hand = [
    cardInstance('executioner', true), cardInstance('immolate'),
    cardInstance('brace'), cardInstance('serpent'), cardInstance('adrenaline'), cardInstance('twinfangs', true),
  ];
  combat.drawPile = run.deck.slice(0, 7);
  combat.discardPile = run.deck.slice(7, 13);
  combat.energy = 3; combat.maxEnergy = 4;
  combat.block = 12; combat.strength = 2; combat.dexterity = 1; combat.thorns = 3;
  combat.combo = 3; combat.bestCombo = 3;
  combat.log = ['Executioner\'s Toll+ hits Matriarch for 24', 'Poison ticks: Matriarch -6', 'Combo ×3 — +1 Energy!', 'Silt Matriarch intends ⚔ 22', 'Your move — read the intents'];
  floats = [
    { target: enemies[0].uid, text: '-24', cls: '', still: true },
    { target: 'hero', text: 'Blocked!', cls: 'hurt small', still: true },
  ];
  screen = 'combat';
  render();
}
const shot = params.get('shot');
if (shot) stageShot(shot);
else render();
window.__ashen = { get run() { return run; }, get screen() { return screen; }, get combat() { return combat; } };
