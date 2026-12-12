// Original SVG art: enemy portraits and card illustrations, drawn as
// layered silhouettes with glowing accents. No external assets.
const PALETTES = {
  acolyte: ['#3a2b4f', '#e8b34b'], hound: ['#4f2418', '#ff7a3c'], sentry: ['#5a4632', '#ffd27a'],
  widow: ['#241a33', '#b388ff'], leech: ['#173a2e', '#5ee0a0'], cultist: ['#402030', '#ff5e7a'],
  gargoyle: ['#333a45', '#9fd8ff'], revenant: ['#16303a', '#5ee0d2'], imp: ['#3d2c14', '#ffc93c'],
  knight: ['#2c313a', '#cfd8e3'], oracle: ['#2e2440', '#e8b34b'], colossus: ['#452214', '#ff8c42'],
  inquisitor: ['#3a1420', '#ff5e5e'], matriarch: ['#14352b', '#7dffb0'], warden: ['#26303f', '#ffd27a'],
  bishop: ['#33182e', '#ffb34b'], leviathan: ['#0f2e3d', '#4be0c3'], architect: ['#2a2438', '#ffd27a'],
};
const SHAPES = {
  hound: '<path d="M20 78 L34 44 L52 30 L78 34 L96 52 L104 78 L88 78 L82 62 L44 62 L36 78Z"/><circle cx="72" cy="42" r="4" fill="#fff"/><path d="M52 30 L44 14 L62 24Z"/>',
  leech: '<ellipse cx="62" cy="62" rx="42" ry="26"/><circle cx="88" cy="52" r="5" fill="#fff"/><path d="M30 78 Q62 96 96 78" stroke-width="5" fill="none"/>',
  imp: '<circle cx="62" cy="46" r="26"/><path d="M40 30 L28 8 L52 22Z M84 30 L96 8 L72 22Z"/><circle cx="52" cy="44" r="4" fill="#fff"/><circle cx="72" cy="44" r="4" fill="#fff"/><path d="M48 62 Q62 72 76 62" stroke-width="4" fill="none"/>',
  gargoyle: '<path d="M62 18 L88 44 L96 92 L28 92 L36 44Z"/><path d="M36 44 L6 24 L18 62Z M88 44 L118 24 L106 62Z"/><circle cx="50" cy="48" r="4" fill="#fff"/><circle cx="74" cy="48" r="4" fill="#fff"/>',
  colossus: '<rect x="34" y="30" width="56" height="62" rx="10"/><circle cx="62" cy="62" r="14"/><path d="M34 44 L12 66 M90 44 L112 66" stroke-width="10"/><circle cx="50" cy="42" r="4" fill="#fff"/><circle cx="74" cy="42" r="4" fill="#fff"/>',
  leviathan: '<path d="M8 74 Q34 30 72 34 Q108 38 116 66 Q92 56 84 74 Q60 96 30 88 Q12 84 8 74Z"/><circle cx="92" cy="50" r="5" fill="#fff"/><path d="M40 40 L30 16 L54 32Z"/>',
  bishop: '<path d="M62 6 L86 40 L92 98 L32 98 L38 40Z"/><circle cx="62" cy="34" r="7" fill="#fff"/><path d="M62 48 L62 84 M48 62 L76 62" stroke-width="6"/>',
  architect: '<circle cx="62" cy="52" r="36"/><circle cx="62" cy="52" r="22" fill="none" stroke-width="6"/><path d="M62 52 L62 30 M62 52 L80 62" stroke-width="6"/><path d="M30 96 L94 96 L84 78 L40 78Z"/>',
};
function humanoid(accent) {
  return `<path d="M62 10 L84 34 L92 98 L32 98 L40 34Z"/><circle cx="62" cy="32" r="13"/><circle cx="56" cy="31" r="3" fill="#fff"/><circle cx="68" cy="31" r="3" fill="#fff"/><path d="M62 50 L62 86" stroke="${accent}" stroke-width="5"/><path d="M40 58 L16 78 M84 58 L108 40" stroke-width="9"/>`;
}
export function enemyArt(art, size = 150) {
  const [body, accent] = PALETTES[art] || ['#333', '#e8b34b'];
  const shape = SHAPES[art] || humanoid(accent);
  return `<svg viewBox="0 0 124 104" width="${size}" height="${Math.round(size * 0.84)}" aria-hidden="true">
    <ellipse cx="62" cy="98" rx="42" ry="6" fill="rgba(0,0,0,.45)"/>
    <g fill="${body}" stroke="${accent}" stroke-width="2.5" stroke-linejoin="round">${shape}</g>
    <circle cx="62" cy="52" r="46" fill="none" stroke="${accent}" stroke-opacity=".25" stroke-width="8"/>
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
  const hues = { Attack: '#7a2b1d', Skill: '#1d4a5a', Power: '#4a2b6b' };
  return `<div class="card-art" style="background:radial-gradient(circle at 50% 35%, ${hues[type] || '#333'}, #14101c 78%)">
    <span>${CARD_ICONS[art] || '✦'}</span></div>`;
}
export function heroArt(size = 150) {
  return `<svg viewBox="0 0 124 104" width="${size}" height="${Math.round(size * 0.84)}" aria-hidden="true">
    <ellipse cx="62" cy="98" rx="40" ry="6" fill="rgba(0,0,0,.45)"/>
    <g fill="#2b3a55" stroke="#ffd27a" stroke-width="2.5" stroke-linejoin="round">
      <path d="M62 8 L86 36 L94 98 L30 98 L38 36Z"/><circle cx="62" cy="30" r="13"/>
      <path d="M38 54 L12 30 M86 54 L104 78" stroke-width="9"/>
    </g>
    <circle cx="56" cy="29" r="3" fill="#fff"/><circle cx="68" cy="29" r="3" fill="#fff"/>
    <circle cx="14" cy="26" r="9" fill="#ffb34b" opacity=".9"/>
    <circle cx="14" cy="26" r="16" fill="#ffb34b" opacity=".25"/>
    <path d="M62 48 L62 88" stroke="#ffd27a" stroke-width="5"/>
  </svg>`;
}
