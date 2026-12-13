// Original SVG art: enemy portraits and card illustrations, drawn as
// layered silhouettes with gradient bodies, crowns, wings and glowing
// accents. No external assets. v4: richer detail so fighters read at
// thumbnail size — big silhouettes, bright rims, glowing eyes.
const PALETTES = {
  acolyte: ['#7a55b8', '#ffd27a'], hound: ['#c25a2e', '#ffb34b'], sentry: ['#7a5f42', '#ffe9a8'],
  widow: ['#5f3a9e', '#d0a8ff'], leech: ['#23a06e', '#8affc0'], cultist: ['#b03a5e', '#ff8aa8'],
  gargoyle: ['#7086a8', '#c0e8ff'], revenant: ['#23889e', '#8affec'], imp: ['#c07a1c', '#ffd23c'],
  knight: ['#3d4654', '#e8f2ff'], oracle: ['#453a63', '#ffd27a'], colossus: ['#63331c', '#ffab5e'],
  inquisitor: ['#521e2e', '#ff8a8a'], matriarch: ['#1fae66', '#a8ffc8'], warden: ['#36445a', '#ffe9a8'],
  bishop: ['#472242', '#ffc93c'], leviathan: ['#1c9ab5', '#7affdd'], architect: ['#3a3350', '#ffd27a'],
};
const SHAPES = {
  hound: '<path d="M14 84 L30 46 L50 26 L80 30 L100 50 L110 84 L92 84 L84 64 L42 64 L34 84Z"/><path d="M50 26 L40 6 L62 20Z M80 30 L92 12 L96 34Z"/><circle cx="74" cy="42" r="5" fill="#fff"/><path d="M84 56 L100 58 L88 66Z" fill="#fff"/><path d="M14 84 Q4 60 16 44" stroke-width="7" fill="none"/>',
  leech: '<ellipse cx="62" cy="64" rx="46" ry="28"/><path d="M24 58 Q62 34 100 58" stroke-width="6" fill="none"/><circle cx="90" cy="52" r="6" fill="#fff"/><circle cx="72" cy="46" r="4" fill="#fff"/><path d="M28 82 Q62 100 98 82" stroke-width="6" fill="none"/><path d="M40 40 L34 22 M62 34 L62 14 M84 40 L92 22" stroke-width="5"/>',
  imp: '<path d="M34 96 L42 62 L82 62 L90 96Z"/><circle cx="62" cy="44" r="28"/><path d="M38 30 L20 2 L52 20Z M86 30 L104 2 L72 20Z"/><circle cx="51" cy="42" r="5" fill="#fff"/><circle cx="73" cy="42" r="5" fill="#fff"/><path d="M46 60 Q62 74 78 60 L72 66 L62 60 L52 66Z" fill="#fff"/><path d="M42 74 L16 88 M82 74 L108 60" stroke-width="9"/><path d="M90 96 Q112 92 106 72" stroke-width="6" fill="none"/>',
  gargoyle: '<path d="M62 14 L90 42 L98 96 L26 96 L34 42Z"/><path d="M34 42 L2 16 L12 66Z M90 42 L122 16 L112 66Z"/><path d="M48 16 L42 2 L58 12Z M76 16 L82 2 L66 12Z"/><circle cx="50" cy="46" r="5" fill="#fff"/><circle cx="74" cy="46" r="5" fill="#fff"/><path d="M48 64 L62 74 L76 64" stroke-width="5" fill="none"/><path d="M40 96 L46 78 M84 96 L78 78" stroke-width="6"/>',
  colossus: '<rect x="32" y="26" width="60" height="70" rx="12"/><path d="M32 26 L44 8 L56 22 L68 8 L80 22 L92 26" fill="none" stroke-width="7"/><circle cx="62" cy="64" r="15"/><circle cx="62" cy="64" r="7" fill="#fff"/><path d="M32 46 L8 72 M92 46 L116 72" stroke-width="12"/><circle cx="50" cy="42" r="5" fill="#fff"/><circle cx="74" cy="42" r="5" fill="#fff"/>',
  leviathan: '<path d="M4 78 Q30 26 72 30 Q110 34 120 68 Q94 56 86 76 Q62 102 30 92 Q10 88 4 78Z"/><path d="M40 38 L28 10 L56 28Z M66 32 L62 8 L82 26Z"/><circle cx="94" cy="50" r="6" fill="#fff"/><path d="M96 66 L112 68 L100 76Z" fill="#fff"/><path d="M24 84 Q50 96 78 84" stroke-width="5" fill="none"/>',
  bishop: '<path d="M62 4 L88 38 L96 100 L28 100 L36 38Z"/><path d="M44 14 L62 2 L80 14 L74 30 L50 30Z"/><circle cx="62" cy="42" r="8" fill="#fff"/><path d="M62 56 L62 90 M46 70 L78 70" stroke-width="7"/><path d="M36 62 L12 82 M88 62 L112 44" stroke-width="9"/>',
  architect: '<circle cx="62" cy="50" r="38"/><circle cx="62" cy="50" r="23" fill="none" stroke-width="7"/><path d="M62 50 L62 26 M62 50 L82 62" stroke-width="7"/><circle cx="62" cy="50" r="6" fill="#fff"/><path d="M26 100 L98 100 L86 80 L38 80Z"/><path d="M24 34 L8 18 M100 34 L116 18" stroke-width="6"/>',
  matriarch: '<path d="M62 16 L88 40 L96 100 L28 100 L36 40Z"/><path d="M38 22 L48 4 L58 18 L66 2 L76 18 L86 6 L88 26 L36 26Z"/><circle cx="62" cy="38" r="14"/><circle cx="56" cy="37" r="3.5" fill="#fff"/><circle cx="68" cy="37" r="3.5" fill="#fff"/><path d="M36 58 L8 84 M88 58 L116 36" stroke-width="10"/><path d="M48 100 L54 66 M76 100 L70 66" stroke-width="5"/><circle cx="62" cy="62" r="7" fill="#fff"/>',
};
function humanoid(accent) {
  return `<path d="M62 8 L86 34 L94 100 L30 100 L38 34Z"/>
    <path d="M44 16 L62 4 L80 16 L74 30 L50 30Z"/>
    <circle cx="62" cy="34" r="13"/>
    <circle cx="56" cy="33" r="3.5" fill="#fff"/><circle cx="68" cy="33" r="3.5" fill="#fff"/>
    <path d="M62 52 L62 90" stroke="${accent}" stroke-width="6"/>
    <path d="M38 58 L12 82 M86 58 L112 38" stroke-width="10"/>
    <circle cx="62" cy="64" r="6" fill="#fff"/>
    <path d="M44 100 L50 72 M80 100 L74 72" stroke-width="5"/>`;
}
export function enemyArt(art, size = 245, tier = 'normal') {
  const [body, accent] = PALETTES[art] || ['#3d4654', '#ffd27a'];
  const shape = SHAPES[art] || humanoid(accent);
  const gid = `g-${art}-${tier}`;
  const crown = tier !== 'normal'
    ? `<path d="M40 2 L50 16 L62 0 L74 16 L84 2 L82 22 L42 22Z" fill="#ffd23c" stroke="#8a5a14" stroke-width="2.5" stroke-linejoin="round"/>`
    : '';
  const aura = tier === 'boss' ? `<circle cx="62" cy="54" r="52" fill="none" stroke="${accent}" stroke-opacity=".45" stroke-width="5" stroke-dasharray="8 7"/>` : '';
  return `<svg viewBox="0 0 124 106" width="${size}" height="${Math.round(size * 0.855)}" aria-hidden="true">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${accent}" stop-opacity=".55"/>
      <stop offset=".45" stop-color="${body}"/>
      <stop offset="1" stop-color="#120a24"/>
    </linearGradient></defs>
    <ellipse cx="62" cy="101" rx="46" ry="6" fill="rgba(0,0,0,.5)"/>
    <circle cx="62" cy="54" r="48" fill="${accent}" opacity=".16"/>
    ${aura}
    <g fill="url(#${gid})" stroke="${accent}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">${shape}</g>
    ${crown}
  </svg>`;
}
const CARD_ICONS = {
  flame: '🔥', shield: '🛡', spark: '✦', fangs: '🦷', censer: '🏺', hook: '🪝', venom: '🧪',
  sword: '⚔', bell: '🔔', ash: '🌫', cloak: '🧥', candle: '🕯', wind: '🌪', salt: '🧂',
  water: '💧', blood: '🩸', axe: '🪓', fire: '☄', serpent: '🐍', wall: '🧱', boots: '🥾',
  psalm: '🎵', eye: '👁', offering: '🙏', wave: '🌊', fist: '👊', ghost: '👻', demon: '😈',
  crow: '🐦‍⬛', burst: '💥',
};
export function cardArt(art, type) {
  const hues = { Attack: '#e05a35', Skill: '#23a8c8', Power: '#a85ee0' };
  return `<div class="card-art" style="background:radial-gradient(circle at 50% 32%, ${hues[type] || '#444'}, #2c1a3d 85%)">
    <span>${CARD_ICONS[art] || '✦'}</span></div>`;
}
export function heroArt(size = 265) {
  return `<svg viewBox="0 0 124 106" width="${size}" height="${Math.round(size * 0.855)}" aria-hidden="true">
    <defs><linearGradient id="g-hero" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5ee0d2" stop-opacity=".5"/>
      <stop offset=".45" stop-color="#2b4a7a"/>
      <stop offset="1" stop-color="#101a30"/>
    </linearGradient></defs>
    <ellipse cx="62" cy="101" rx="44" ry="6" fill="rgba(0,0,0,.5)"/>
    <circle cx="62" cy="54" r="48" fill="#ffd27a" opacity=".18"/>
    <g fill="url(#g-hero)" stroke="#ffd27a" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">
      <path d="M62 6 L88 34 L96 100 L28 100 L36 34Z"/>
      <path d="M44 14 L62 2 L80 14 L74 28 L50 28Z"/>
      <circle cx="62" cy="32" r="13"/>
      <path d="M36 54 L10 28 M88 54 L108 82" stroke-width="10"/>
      <path d="M108 82 L118 100" stroke="#e8f2ff" stroke-width="6"/>
      <path d="M46 100 L52 70 M78 100 L72 70" stroke-width="5"/>
    </g>
    <circle cx="56" cy="31" r="3.5" fill="#fff"/><circle cx="68" cy="31" r="3.5" fill="#fff"/>
    <circle cx="10" cy="24" r="10" fill="#ffb34b"/>
    <circle cx="10" cy="24" r="19" fill="#ffb34b" opacity=".3"/>
    <circle cx="10" cy="24" r="5" fill="#fff3d6"/>
    <path d="M62 48 L62 90" stroke="#ffd27a" stroke-width="6"/>
    <circle cx="62" cy="62" r="6" fill="#fff"/>
  </svg>`;
}
