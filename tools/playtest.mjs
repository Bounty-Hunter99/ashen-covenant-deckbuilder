// Headless playtest + screenshot capture for Ashen Covenant.
// Serves game/, drives headless Chrome over CDP, captures the four staged
// scenes into screenshots/, then actually plays: title -> map -> combat ->
// play a card by keyboard -> end turn, asserting state moves, 0 page errors.
//   node tools/playtest.mjs
import { spawn } from 'node:child_process';
import { mkdirSync, statSync, writeFileSync } from 'node:fs';

const PORT = 8949;
const CDP_PORT = 9353;
const BASE = `http://127.0.0.1:${PORT}`;
const SHOT_DIR = new URL('../screenshots/', import.meta.url).pathname;
mkdirSync(SHOT_DIR, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const server = spawn('node', ['serve.ts', '--port', String(PORT)], { stdio: 'ignore' });
const chrome = spawn(
  process.env.CHROME_BIN || '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1200/chrome-headless-shell-linux64/chrome-headless-shell',
  ['--headless=new', '--disable-gpu', '--no-sandbox',
    `--remote-debugging-port=${CDP_PORT}`, '--window-size=1280,800',
    '--user-data-dir=/tmp/ashen-profile', '--hide-scrollbars', 'about:blank'],
  { stdio: 'ignore' },
);

async function connect() {
  for (let i = 0; i < 80; i++) {
    try {
      const targets = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json`)).json();
      const page = targets.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch { /* chrome not up yet */ }
    await sleep(250);
  }
  throw new Error('chrome did not start');
}
const ws = new WebSocket(await connect());
await new Promise((resolve) => ws.addEventListener('open', resolve, { once: true }));
let nextId = 1;
const pending = new Map();
const pageErrors = [];
ws.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  if (msg.method === 'Runtime.exceptionThrown') pageErrors.push(msg.params.exceptionDetails?.text || 'exception');
  if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') pageErrors.push(msg.params.entry.text);
});
function send(method, params = {}) {
  const id = nextId++;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve) => pending.set(id, resolve));
}
async function evaluate(expression) {
  const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (res.result?.exceptionDetails) throw new Error(JSON.stringify(res.result.exceptionDetails).slice(0, 300));
  return res.result?.result?.value;
}
async function goto(url) {
  await send('Page.navigate', { url });
  await sleep(900);
}
async function click(x, y) {
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  await sleep(350);
}
async function clickSelector(sel) {
  const pt = await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(sel)});
    if (!el) return null; const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
  if (!pt) throw new Error('no element ' + sel);
  await click(pt.x, pt.y);
}

await send('Page.enable');
await send('Runtime.enable');
await send('Log.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });

await goto(`${BASE}/?shot=title`);
await sleep(800);
const shots = [
  ['1-cover.jpg', 'cover'],
  ['2-map.jpg', 'map'],
  ['3-shop.jpg', 'shop'],
  ['4-title.jpg', 'title'],
];
for (const [name, scene] of shots) {
  await goto(`${BASE}/?shot=${scene}`);
  for (let i = 0; i < 40; i++) {
    if (await evaluate('Boolean(window.__ashen)').catch(() => false)) break;
    await sleep(250);
  }
  await sleep(1400);
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 84 });
  writeFileSync(SHOT_DIR + name, Buffer.from(shot.result.data, 'base64'));
  console.log(name, statSync(SHOT_DIR + name).size, 'bytes');
}

// Play a real slice: title -> start -> map node -> combat -> card -> end turn.
await goto(`${BASE}/`);
await clickSelector('[data-action="start"]');
const screenAfterStart = await evaluate('window.__ashen.screen');
await evaluate(`document.querySelector('[data-action="node"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))`);
await sleep(400);
const screenCombat = await evaluate('window.__ashen.screen');
const handBefore = await evaluate('window.__ashen.combat.hand.length');
await evaluate(`document.querySelector('.hand .card').dispatchEvent(new MouseEvent('click', { bubbles: true }))`);
await sleep(400);
// if a target selection is pending, click the first enemy
await evaluate(`(() => { const e = document.querySelector('.fighter.targetable');
  if (e) e.dispatchEvent(new MouseEvent('click', { bubbles: true })); })()`);
await sleep(400);
const handAfterCard = await evaluate('window.__ashen.combat.hand.length');
await clickSelector('[data-action="end-turn"]');
await sleep(1400);
const turnAfter = await evaluate('window.__ashen.combat.turn');
const handAfterTurn = await evaluate('window.__ashen.combat.hand.length');
console.log(JSON.stringify({ screenAfterStart, screenCombat, handBefore, handAfterCard, turnAfter, handAfterTurn, pageErrors }));
const ok = screenAfterStart === 'map' && screenCombat === 'combat'
  && handBefore === 5 && handAfterCard < 5 && turnAfter === 2 && handAfterTurn === 5
  && pageErrors.length === 0;
console.log(ok ? 'playtest OK' : 'playtest FAILED');
ws.close();
chrome.kill();
server.kill();
process.exit(ok ? 0 : 1);
