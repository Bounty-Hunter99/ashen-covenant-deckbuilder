// Original layered SVG illustration: armored fighters with cloaks, wings,
// horns, weapons, gradient shading and rim light; card art as small
// painted scenes (no emoji). No external assets. v5 art overhaul.
const PALETTES = {
  acolyte: ['#7a55b8', '#ffd27a'], hound: ['#c25a2e', '#ffb34b'], sentry: ['#7a5f42', '#ffe9a8'],
  widow: ['#5f3a9e', '#d0a8ff'], leech: ['#23a06e', '#8affc0'], cultist: ['#b03a5e', '#ff8aa8'],
  gargoyle: ['#7086a8', '#c0e8ff'], revenant: ['#23889e', '#8affec'], imp: ['#c07a1c', '#ffd23c'],
  knight: ['#3d4654', '#e8f2ff'], oracle: ['#453a63', '#ffd27a'], colossus: ['#63331c', '#ffab5e'],
  inquisitor: ['#521e2e', '#ff8a8a'], matriarch: ['#1fae66', '#a8ffc8'], warden: ['#36445a', '#ffe9a8'],
  bishop: ['#472242', '#ffc93c'], leviathan: ['#1c9ab5', '#7affdd'], architect: ['#3a3350', '#ffd27a'],
};
// body archetypes: robe (cultist-like), beast, winged, brute, serpent
const ARCH = {
  hound: 'beast', leech: 'serpent', leviathan: 'serpent', imp: 'winged', gargoyle: 'winged',
  widow: 'winged', colossus: 'brute', matriarch: 'robe', bishop: 'robe', architect: 'robe',
  oracle: 'robe', acolyte: 'robe', cultist: 'robe', inquisitor: 'robe', warden: 'brute',
  knight: 'brute', sentry: 'brute', revenant: 'robe',
};
function defs(id, body, accent) {
  return `<defs>
    <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${accent}"/><stop offset=".35" stop-color="${body}"/>
      <stop offset="1" stop-color="#0d0618"/></linearGradient>
    <linearGradient id="${id}c" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${body}"/><stop offset="1" stop-color="#0d0618"/></linearGradient>
    <radialGradient id="${id}g" cx=".5" cy=".45" r=".55">
      <stop offset="0" stop-color="${accent}" stop-opacity=".5"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
  </defs>`;
}
function robe(id, body, accent, tier) {
  return `
  <path d="M100 34 L138 70 L156 188 L124 176 L100 190 L76 176 L44 188 L62 70Z" fill="url(#${id}c)" stroke="${accent}" stroke-width="3"/>
  <path d="M100 34 L122 66 L132 172 L100 184 L68 172 L78 66Z" fill="url(#${id}b)" opacity=".92"/>
  <path d="M78 66 L100 92 L122 66 L116 52 L100 66 L84 52Z" fill="${accent}" opacity=".85"/>
  <path d="M62 78 L22 128 L34 140 L70 104Z" fill="url(#${id}c)" stroke="${accent}" stroke-width="2.5"/>
  <path d="M138 78 L182 44 L190 58 L148 104Z" fill="url(#${id}c)" stroke="${accent}" stroke-width="2.5"/>
  <circle cx="28" cy="136" r="9" fill="${accent}"/><circle cx="188" cy="50" r="9" fill="${accent}"/>
  <path d="M188 50 L196 8" stroke="#e8f2ff" stroke-width="6" stroke-linecap="round"/>
  <path d="M196 8 L186 30 L202 26Z" fill="${accent}"/>
  <circle cx="100" cy="44" r="24" fill="url(#${id}b)" stroke="${accent}" stroke-width="3"/>
  <path d="M76 40 Q100 8 124 40 L116 24 Q100 14 84 24Z" fill="${accent}"/>
  <circle cx="91" cy="44" r="6" fill="#fff"/><circle cx="109" cy="44" r="6" fill="#fff"/><circle cx="91" cy="45" r="3" fill="#140a24"/><circle cx="109" cy="45" r="3" fill="#140a24"/><circle cx="82" cy="56" r="5" fill="#ff9aa8" opacity=".55"/><circle cx="118" cy="56" r="5" fill="#ff9aa8" opacity=".55"/>
  <path d="M88 60 Q100 68 112 60" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle cx="100" cy="104" r="11" fill="${accent}"/><circle cx="100" cy="104" r="5.5" fill="#fff"/>
  <path d="M80 128 L120 128" stroke="#2a1650" stroke-width="9"/><rect x="92" y="121" width="16" height="14" rx="3" fill="#ffd23c" stroke="#8a5a14" stroke-width="2"/><path d="M88 148 L112 148" stroke="${accent}" stroke-width="4" stroke-linecap="round" opacity=".8"/><path d="M70 186 L92 186 L92 196 L64 196Z M108 186 L130 186 L136 196 L108 196Z" fill="#1a0f30"/>
  ${tier !== 'normal' ? `<path d="M72 22 L84 2 L96 18 L104 -2 L112 18 L124 2 L130 24 L70 24Z" fill="#ffd23c" stroke="#8a5a14" stroke-width="2.5" transform="translate(0,6)"/>` : ''}`;
}
function winged(id, body, accent, tier) {
  return `
  <path d="M78 70 L8 18 L26 78 L4 62 L34 118 L70 104Z" fill="url(#${id}c)" stroke="${accent}" stroke-width="2.5" opacity=".95"/>
  <path d="M122 70 L192 18 L174 78 L196 62 L166 118 L130 104Z" fill="url(#${id}c)" stroke="${accent}" stroke-width="2.5" opacity=".95"/>
  <path d="M100 52 L134 84 L146 188 L118 176 L100 190 L82 176 L54 188 L66 84Z" fill="url(#${id}b)" stroke="${accent}" stroke-width="3"/>
  <path d="M74 96 L126 96 L118 140 L82 140Z" fill="#0d0618" opacity=".35"/>
  <path d="M66 92 L30 138 M134 92 L172 128" stroke="${accent}" stroke-width="11" stroke-linecap="round"/>
  <path d="M172 128 L188 118 M172 128 L190 134 M30 138 L14 130 M30 138 L12 146" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
  <circle cx="100" cy="46" r="27" fill="url(#${id}b)" stroke="${accent}" stroke-width="3"/>
  <path d="M78 30 L58 2 L90 20Z M122 30 L142 2 L110 20Z" fill="${accent}"/>
  <circle cx="89" cy="44" r="7" fill="#fff"/><circle cx="111" cy="44" r="7" fill="#fff"/><circle cx="89" cy="45" r="3.4" fill="#140a24"/><circle cx="111" cy="45" r="3.4" fill="#140a24"/><circle cx="79" cy="57" r="5" fill="#ff9aa8" opacity=".5"/><circle cx="121" cy="57" r="5" fill="#ff9aa8" opacity=".5"/>
  <path d="M82 62 Q100 78 118 62 L110 72 L100 64 L90 72Z" fill="#fff"/>
  <circle cx="100" cy="112" r="10" fill="${accent}"/><circle cx="100" cy="112" r="5" fill="#fff"/>
  ${tier !== 'normal' ? `<path d="M74 24 L86 4 L97 20 L104 0 L112 20 L124 4 L128 26 L72 26Z" fill="#ffd23c" stroke="#8a5a14" stroke-width="2.5"/>` : ''}`;
}
function brute(id, body, accent, tier) {
  return `
  <path d="M52 66 L148 66 L160 188 L122 176 L100 190 L78 176 L40 188Z" fill="url(#${id}c)" stroke="${accent}" stroke-width="3"/>
  <path d="M58 62 Q100 34 142 62 L148 128 Q100 150 52 128Z" fill="url(#${id}b)" stroke="${accent}" stroke-width="3"/>
  <path d="M52 74 L14 132 L30 144 L62 108Z M148 74 L188 120 L172 134 L138 108Z" fill="url(#${id}c)" stroke="${accent}" stroke-width="2.5"/>
  <circle cx="22" cy="140" r="11" fill="${accent}"/><circle cx="180" cy="128" r="11" fill="${accent}"/>
  <path d="M180 128 L196 66" stroke="#e8f2ff" stroke-width="8" stroke-linecap="round"/>
  <path d="M196 66 L182 88 L204 84Z" fill="${accent}"/>
  <path d="M66 84 L134 84 M72 108 L128 108" stroke="${accent}" stroke-width="5" opacity=".75"/>
  <circle cx="100" cy="112" r="14" fill="${accent}"/><circle cx="100" cy="112" r="7" fill="#fff"/>
  <circle cx="100" cy="44" r="25" fill="url(#${id}b)" stroke="${accent}" stroke-width="3"/>
  <path d="M76 36 L124 36 L118 18 L82 18Z" fill="${accent}"/>
  <circle cx="90" cy="46" r="6" fill="#fff"/><circle cx="110" cy="46" r="6" fill="#fff"/><circle cx="90" cy="47" r="3" fill="#140a24"/><circle cx="110" cy="47" r="3" fill="#140a24"/>
  <path d="M86 62 L114 62" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
  ${tier !== 'normal' ? `<path d="M72 18 L84 -2 L96 14 L104 -4 L112 14 L124 -2 L128 20 L72 20Z" fill="#ffd23c" stroke="#8a5a14" stroke-width="2.5" transform="translate(0,4)"/>` : ''}`;
}
function beast(id, body, accent, tier) {
  return `
  <path d="M28 168 L44 104 L84 74 L140 78 L176 112 L184 168 L150 168 L140 132 L66 132 L54 168Z" fill="url(#${id}b)" stroke="${accent}" stroke-width="3"/>
  <path d="M84 74 L70 34 L102 62Z M128 76 L150 40 L152 82Z" fill="${accent}"/>
  <path d="M140 78 L186 96 L196 124 L158 122Z" fill="url(#${id}b)" stroke="${accent}" stroke-width="2.5"/>
  <circle cx="158" cy="100" r="6" fill="#fff"/>
  <path d="M168 118 L188 120 L174 132Z M150 120 L162 122 L154 132Z" fill="#fff"/>
  <path d="M28 168 Q6 128 26 96" stroke="${accent}" stroke-width="10" fill="none" stroke-linecap="round"/>
  <path d="M56 108 L150 108" stroke="${accent}" stroke-width="5" opacity=".7"/>
  <circle cx="104" cy="96" r="9" fill="${accent}"/><circle cx="104" cy="96" r="4.5" fill="#fff"/>
  ${tier !== 'normal' ? `<path d="M92 66 L102 44 L112 62 L122 42 L130 66Z" fill="#ffd23c" stroke="#8a5a14" stroke-width="2.5"/>` : ''}`;
}
function serpent(id, body, accent, tier) {
  return `
  <path d="M14 176 Q60 128 104 150 Q150 172 186 128 Q196 92 160 76 Q118 58 92 84 Q70 106 96 122" fill="none" stroke="url(#${id}b)" stroke-width="34" stroke-linecap="round"/>
  <path d="M14 176 Q60 128 104 150 Q150 172 186 128" fill="none" stroke="${accent}" stroke-width="5" opacity=".8"/>
  <path d="M160 76 L196 52 L188 92 Q172 104 154 94Z" fill="url(#${id}b)" stroke="${accent}" stroke-width="3"/>
  <circle cx="176" cy="72" r="6" fill="#fff"/>
  <path d="M188 88 L204 92 L190 100Z" fill="#fff"/>
  <path d="M96 84 L84 48 L112 70Z M126 72 L128 36 L146 64Z" fill="${accent}"/>
  <circle cx="70" cy="150" r="8" fill="${accent}"/><circle cx="122" cy="158" r="8" fill="${accent}"/>
  ${tier !== 'normal' ? `<path d="M150 58 L160 36 L170 54 L180 34 L186 60Z" fill="#ffd23c" stroke="#8a5a14" stroke-width="2.5"/>` : ''}`;
}
const BUILDERS = { robe, winged, brute, beast, serpent };
export function enemyArt(art, size = 260, tier = 'normal') {
  const [body, accent] = PALETTES[art] || ['#3d4654', '#ffd27a'];
  const id = `e${art}${tier}`;
  const build = BUILDERS[ARCH[art] || 'robe'];
  const sparks = tier !== 'normal'
    ? '<circle cx="34" cy="52" r="4" fill="#ffd23c"/><circle cx="170" cy="40" r="3.5" fill="#ffd23c"/><circle cx="184" cy="96" r="3" fill="#fff"/><circle cx="18" cy="104" r="3" fill="#fff"/>'
    : '<circle cx="30" cy="60" r="3" fill="#fff" opacity=".8"/><circle cx="172" cy="52" r="3" fill="#fff" opacity=".8"/>';
  return `<svg viewBox="0 0 200 200" width="${size}" height="${size}" aria-hidden="true">
    ${defs(id, body, accent)}
    <circle cx="100" cy="100" r="94" fill="url(#${id}g)"/>
    <ellipse cx="100" cy="190" rx="72" ry="9" fill="rgba(0,0,0,.55)"/>
    ${tier === 'boss' ? `<circle cx="100" cy="100" r="90" fill="none" stroke="${accent}" stroke-opacity=".55" stroke-width="5" stroke-dasharray="10 8"/>` : ''}
    ${build(id, body, accent, tier)}${sparks}
  </svg>`;
}
export function heroArt(size = 280) {
  const id = 'hero5';
  return `<svg viewBox="0 0 200 200" width="${size}" height="${size}" aria-hidden="true">
    ${defs(id, '#2b4a7a', '#ffd27a')}
    <circle cx="100" cy="100" r="94" fill="url(#${id}g)"/>
    <ellipse cx="100" cy="190" rx="70" ry="9" fill="rgba(0,0,0,.55)"/>
    <path d="M74 66 L16 30 L30 92 L8 76 L44 126 L72 104Z" fill="#1d3a5f" stroke="#5ee0d2" stroke-width="2.5"/>
    <path d="M100 36 L140 72 L158 188 L126 176 L100 190 L74 176 L42 188 L60 72Z" fill="url(#${id}c)" stroke="#ffd27a" stroke-width="3"/>
    <path d="M100 36 L124 68 L134 172 L100 184 L66 172 L76 68Z" fill="url(#${id}b)"/>
    <path d="M76 68 L100 96 L124 68 L117 54 L100 68 L83 54Z" fill="#ffd27a"/>
    <path d="M62 80 L24 118 L36 132 L70 104Z" fill="url(#${id}c)" stroke="#ffd27a" stroke-width="2.5"/>
    <circle cx="26" cy="126" r="17" fill="#ffb34b" opacity=".35"/><circle cx="26" cy="126" r="10" fill="#ffb34b"/><circle cx="26" cy="126" r="5" fill="#fff3d6"/>
    <path d="M138 80 L176 128 L162 140 L130 104Z" fill="url(#${id}c)" stroke="#ffd27a" stroke-width="2.5"/>
    <path d="M168 134 L192 188" stroke="#e8f2ff" stroke-width="8" stroke-linecap="round"/>
    <path d="M192 188 L178 164 L198 168Z" fill="#ffd27a"/>
    <circle cx="100" cy="46" r="25" fill="#ffd9b8" stroke="#ffd27a" stroke-width="3"/>
    <path d="M75 42 Q100 10 125 42 L117 26 Q100 16 83 26Z" fill="#ffd27a"/>
    <circle cx="91" cy="46" r="6" fill="#fff"/><circle cx="109" cy="46" r="6" fill="#fff"/><circle cx="91" cy="47" r="3" fill="#140a24"/><circle cx="109" cy="47" r="3" fill="#140a24"/><circle cx="82" cy="58" r="5" fill="#ff9aa8" opacity=".7"/><circle cx="118" cy="58" r="5" fill="#ff9aa8" opacity=".7"/><path d="M78 72 Q100 86 122 72 L126 88 Q100 100 74 88Z" fill="#c22e3e"/>
    <path d="M89 62 Q100 69 111 62" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="108" r="11" fill="#ffd27a"/><circle cx="100" cy="108" r="5.5" fill="#fff"/>
    <path d="M80 132 L120 132" stroke="#2a1650" stroke-width="9"/><rect x="92" y="125" width="16" height="14" rx="3" fill="#ffd23c" stroke="#8a5a14" stroke-width="2"/><path d="M88 154 L112 154" stroke="#ffd27a" stroke-width="4" stroke-linecap="round"/><path d="M70 186 L92 186 L92 196 L64 196Z M108 186 L130 186 L136 196 L108 196Z" fill="#1a0f30"/>
    <circle cx="40" cy="44" r="3.5" fill="#fff"/><circle cx="164" cy="52" r="3" fill="#fff"/><circle cx="152" cy="22" r="2.5" fill="#ffd23c"/>
  </svg>`;
}
// Card art: painted SVG scenes per motif, framed, no emoji.
const MOTIFS = {
  flame: '<path d="M50 84 Q22 58 38 30 Q44 44 52 36 Q50 14 68 4 Q66 26 78 40 Q90 62 72 80 Q60 90 50 84Z" fill="#ff7a2e"/><path d="M52 80 Q38 62 50 44 Q56 56 62 48 Q72 64 62 78 Q56 84 52 80Z" fill="#ffd23c"/>',
  shield: '<path d="M50 6 L84 18 L84 48 Q84 76 50 92 Q16 76 16 48 L16 18Z" fill="#3a7ab8" stroke="#cfe8ff" stroke-width="4"/><path d="M50 16 L50 84 M28 34 L72 34" stroke="#cfe8ff" stroke-width="5"/>',
  spark: '<path d="M56 2 L24 54 L46 54 L38 94 L78 40 L54 40Z" fill="#ffd23c" stroke="#fff3d6" stroke-width="3"/>',
  fangs: '<path d="M22 12 L36 66 L48 24Z M78 12 L64 66 L52 24Z" fill="#fff" stroke="#c8b8a8" stroke-width="3"/><path d="M14 16 Q50 34 86 16 L82 4 Q50 18 18 4Z" fill="#b03a5e"/>',
  sword: '<path d="M72 4 L84 16 L40 66 L28 54Z" fill="#e8f2ff"/><path d="M24 58 L42 76 M30 82 L18 94" stroke="#ffd23c" stroke-width="7" stroke-linecap="round"/>',
  axe: '<path d="M34 94 L62 18" stroke="#8a5a2e" stroke-width="8" stroke-linecap="round"/><path d="M48 6 Q94 2 92 42 Q70 26 54 34 Q46 20 48 6Z" fill="#c8d4e4" stroke="#fff" stroke-width="3"/>',
  fire: '<path d="M50 90 Q14 62 32 28 Q40 46 50 34 Q48 8 70 0 Q66 28 82 44 Q94 70 70 86 Q60 94 50 90Z" fill="#ff5a2e"/><path d="M52 84 Q36 64 50 42 Q58 58 66 48 Q76 68 62 82Z" fill="#ffd23c"/>',
  serpent: '<path d="M16 78 Q44 44 66 58 Q88 70 76 38" fill="none" stroke="#23a06e" stroke-width="15" stroke-linecap="round"/><circle cx="78" cy="32" r="13" fill="#2ec87e"/><circle cx="82" cy="29" r="3.5" fill="#fff"/><path d="M90 36 L102 40" stroke="#ff5a7a" stroke-width="4"/>',
  bell: '<path d="M50 10 Q78 26 78 58 L86 74 L14 74 L22 58 Q22 26 50 10Z" fill="#e8a41c" stroke="#fff3d6" stroke-width="3"/><circle cx="50" cy="84" r="8" fill="#ffd23c"/>',
  venom: '<path d="M40 8 L60 8 L60 30 L76 66 Q80 88 50 88 Q20 88 24 66 L40 30Z" fill="#2ec87e" opacity=".9"/><circle cx="42" cy="66" r="6" fill="#c8ffd8"/><circle cx="60" cy="54" r="4.5" fill="#c8ffd8"/>',
  ghost: '<path d="M24 88 L24 44 Q24 12 50 12 Q76 12 76 44 L76 88 L63 74 L50 88 L37 74Z" fill="#eaf6ff" opacity=".92"/><circle cx="40" cy="42" r="5" fill="#2c3a5a"/><circle cx="60" cy="42" r="5" fill="#2c3a5a"/>',
  demon: '<circle cx="50" cy="52" r="32" fill="#a33b2e"/><path d="M28 34 L14 6 L42 24Z M72 34 L86 6 L58 24Z" fill="#ffd23c"/><circle cx="39" cy="48" r="5" fill="#fff"/><circle cx="61" cy="48" r="5" fill="#fff"/><path d="M36 68 Q50 80 64 68" stroke="#fff" stroke-width="4" fill="none"/>',
  crow: '<path d="M18 66 Q44 22 78 26 L94 34 L76 42 Q80 68 52 78 L66 92 L38 84 Q16 80 18 66Z" fill="#23233a" stroke="#8a9ac8" stroke-width="3"/><circle cx="70" cy="36" r="4" fill="#ffd23c"/>',
  wall: '<rect x="12" y="26" width="76" height="56" fill="#7a6a8a" stroke="#e8d8ff" stroke-width="3"/><path d="M12 45 L88 45 M12 64 L88 64 M36 26 L36 45 M62 45 L62 64 M36 64 L36 82" stroke="#3a2c4d" stroke-width="4"/>',
  wave: '<path d="M4 62 Q24 30 44 56 Q64 82 84 48 L96 62 L96 90 L4 90Z" fill="#23a8c8"/><path d="M4 44 Q28 16 52 40" fill="none" stroke="#a8ecff" stroke-width="7" stroke-linecap="round"/>',
  eye: '<path d="M6 50 Q50 8 94 50 Q50 92 6 50Z" fill="#fff"/><circle cx="50" cy="50" r="19" fill="#6b3fa0"/><circle cx="50" cy="50" r="8" fill="#140a24"/><circle cx="56" cy="43" r="3.5" fill="#fff"/>',
  candle: '<rect x="38" y="42" width="24" height="48" rx="4" fill="#f3e5c3"/><path d="M50 8 Q64 26 50 40 Q36 26 50 8Z" fill="#ffb34b"/><circle cx="50" cy="28" r="5" fill="#fff3d6"/>',
  blood: '<path d="M50 4 Q82 44 82 64 Q82 90 50 90 Q18 90 18 64 Q18 44 50 4Z" fill="#c22e3e"/><ellipse cx="38" cy="62" rx="8" ry="13" fill="#ff8a9a" opacity=".8"/>',
  fist: '<path d="M26 88 L26 48 Q26 30 42 30 L42 22 Q54 14 62 24 L74 30 Q84 40 80 58 L74 88Z" fill="#e8a87a" stroke="#8a5a3a" stroke-width="3"/>',
  wind: '<path d="M8 34 Q52 14 78 30 Q92 40 80 52 Q70 60 62 50 M8 62 Q48 44 84 58" fill="none" stroke="#a8ecff" stroke-width="8" stroke-linecap="round"/>',
  burst: '<path d="M50 2 L60 34 L94 22 L70 46 L98 60 L64 62 L76 94 L50 70 L24 94 L36 62 L2 60 L30 46 L6 22 L40 34Z" fill="#ff9a3c" stroke="#ffd23c" stroke-width="3"/>',
};
const FALLBACK = '<circle cx="50" cy="48" r="30" fill="#ffd23c"/><path d="M50 18 L58 40 L82 40 L63 54 L70 78 L50 63 L30 78 L37 54 L18 40 L42 40Z" fill="#fff3d6"/>';
export function cardArt(art, type) {
  const hues = { Attack: ['#e05a35', '#4d1408'], Skill: ['#23a8c8', '#0d2c4d'], Power: ['#a85ee0', '#2c104d'] };
  const [a, b] = hues[type] || hues.Skill;
  const motif = MOTIFS[art] || FALLBACK;
  return `<div class="card-art" style="background:radial-gradient(circle at 50% 30%, ${a}, ${b} 88%)">
    <svg viewBox="0 0 100 96" width="92" height="88" aria-hidden="true">${motif}</svg></div>`;
}
export function backdropHtml() {
  // v6: dark atmospheric cathedral — deep indigo night, ember moon,
  // arched stained-glass silhouettes, candle glow, drifting ash.
  const arch = (x, glow) => `<g transform="translate(${x},0)">
    <path d="M0 560 L0 150 Q60 30 120 150 L120 560Z" fill="#120a26"/>
    <path d="M14 560 L14 168 Q60 74 106 168 L106 560Z" fill="${glow}" opacity=".34"/>
    <path d="M60 92 L60 560 M14 250 L106 250 M14 380 L106 380" stroke="#0a0618" stroke-width="8"/>
    <circle cx="60" cy="196" r="26" fill="#ffe9c8" opacity=".28"/></g>`;
  const candles = Array.from({ length: 26 }, (_, i) => {
    const x = 30 + (i * 197) % 1220, y = 470 + (i * 53) % 90;
    return `<circle cx="${x}" cy="${y}" r="${7 + (i % 3) * 4}" fill="#ffb34b" opacity=".16"/><circle cx="${x}" cy="${y}" r="2.6" fill="#ffd9a0" opacity=".9"/>`;
  }).join('');
  const ash = Array.from({ length: 70 }, (_, i) =>
    `<circle cx="${(i * 173) % 1280}" cy="${(i * 97) % 560}" r="${1.4 + (i % 3)}" fill="${i % 4 ? '#cfd8ff' : '#ffb34b'}" opacity="${.25 + (i % 4) * .16}"/>`).join('');
  return `<svg class="backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <circle cx="640" cy="104" r="74" fill="#ff9a3c" opacity=".18"/>
    <circle cx="640" cy="104" r="46" fill="#ffd9a0" opacity=".8"/>
    <circle cx="622" cy="92" r="40" fill="#2a1650" opacity=".55"/>
    ${arch(40, '#7a4ae0')}${arch(300, '#1d8ca8')}${arch(580, '#c24a6b')}${arch(860, '#e08a2e')}${arch(1120, '#3a7ab8')}
    <path d="M0 560 L1280 560 L1280 720 L0 720Z" fill="#0d0720"/>
    <path d="M0 560 L1280 560" stroke="#e8b34b" stroke-opacity=".35" stroke-width="3"/>
    ${candles}${ash}
  </svg>`;
}
