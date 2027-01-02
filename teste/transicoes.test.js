// Screen transitions (spec docs/specs/transicoes-de-tela.md, CA-1 to CA-11). From the repository root: node --test teste/transicoes.test.js
// No browser here: a small stand-in for the page records what the module asks for. What the eye sees is checked on the lab page.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, '..', 'laboratorio', 'transicoes', 'index.js');
const TEN = ['abrirGaveta', 'fecharGaveta', 'abrirMenu', 'fecharMenu', 'abrirJanela', 'fecharJanela', 'mostrarAviso', 'tirarAviso', 'trocarPagina',
  'abrirCartao', 'fecharCartao', 'abrirParte', 'fecharParte', 'entrarItem', 'sairItem', 'cobrirTela', 'premiar'];

let log = [], frames = [], reduce = false, autoFinish = true;
const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));
const paint = () => { const f = frames; frames = []; f.forEach((x) => x()); };
class El {
  constructor(rect = { left: 0, top: 0, width: 100, height: 40 }, css = {}) {
    this.style = {}; this.rect = rect; this.css = Object.assign({ transform: 'none', opacity: '1', height: rect.height + 'px', borderTopLeftRadius: '12px' }, css); this.kids = []; this.live = [];
  }
  getBoundingClientRect() { const r = this.rect; return Object.assign({ right: r.left + r.width, bottom: r.top + r.height }, r); }
  animate(keys, timing) {
    const a = { el: this, keys, timing, cancelled: false, cancel() { a.cancelled = true; a.el.live = a.el.live.filter((x) => x !== a); } };
    this.live.push(a); log.push(a); if (autoFinish) setTimeout(() => { if (!a.cancelled && a.onfinish) a.onfinish(); }, 0); return a;
  }
  setAttribute() {} appendChild(c) { this.kids.push(c); c.parent = this; } remove() { if (this.parent) this.parent.kids = this.parent.kids.filter((x) => x !== this); this.parent = null; }
  get clientWidth() { return this.rect.width; } get clientHeight() { return this.rect.height; }
}
Object.assign(globalThis, { innerWidth: 360, innerHeight: 640, devicePixelRatio: 2,
  matchMedia: () => ({ matches: reduce }), getComputedStyle: (e) => e.css, requestAnimationFrame: (f) => { frames.push(f); },
  document: { body: new El({ left: 0, top: 0, width: 360, height: 640 }), createElement: () => new El(), addEventListener() {}, hidden: false },
  localStorage: { getItem: () => null } });
const load = async () => { assert.ok(fs.existsSync(FILE), 'the module does not exist yet'); const m = await import(FILE); m.configurar({ reduzir: null, leve: false, ritmo: 1 }); log = []; frames = []; reduce = false; autoFinish = true; return m; };
const all = (m, a, b) => ({ abrirGaveta: () => m.abrirGaveta(a, b), fecharGaveta: () => m.fecharGaveta(a, b), abrirMenu: () => m.abrirMenu(a, b), fecharMenu: () => m.fecharMenu(a),
  abrirJanela: () => m.abrirJanela(a, b), fecharJanela: () => m.fecharJanela(a, b), mostrarAviso: () => m.mostrarAviso(a), tirarAviso: () => m.tirarAviso(a), trocarPagina: () => m.trocarPagina(a, b, 1),
  abrirCartao: () => m.abrirCartao(a, b), fecharCartao: () => m.fecharCartao(a, b), abrirParte: () => m.abrirParte(a), fecharParte: () => m.fecharParte(a), entrarItem: () => m.entrarItem(a), sairItem: () => m.sairItem(a),
  cobrirTela: () => m.cobrirTela(() => {}), premiar: () => m.premiar(a) });

test('CA-1: every movement uses only the three times and the two curves of the module', async () => {
  const m = await load(); assert.deepStrictEqual([m.TEMPOS.sair, m.TEMPOS.entrar], [150, 220]);
  const times = Object.values(m.TEMPOS), curves = Object.values(m.CURVAS);
  for (const n of TEN) { log = []; assert.strictEqual(await all(m, new El(), new El())[n](), true, n); assert.ok(log.length, n + ' moved nothing');
    for (const a of log) { assert.ok(times.includes(a.timing.duration), n + ': ' + a.timing.duration + ' ms'); assert.ok(curves.includes(a.timing.easing), n + ': ' + a.timing.easing); if (!['cobrirTela', 'premiar'].includes(n)) assert.ok(a.timing.duration <= 250, n + ' is slow'); } }
});
test('CA-2: closing in the middle of opening starts from where it was, and the old promise says false', async () => {
  const m = await load(); autoFinish = false; const a = new El(), first = m.abrirGaveta(a); a.css.transform = 'matrix(1, 0, 0, 1, -40, 0)'; autoFinish = true;
  const second = m.fecharGaveta(a); assert.strictEqual(await first, false); assert.strictEqual(log[1].keys[0].transform, 'matrix(1, 0, 0, 1, -40, 0)'); assert.strictEqual(await second, true); assert.ok(log[0].cancelled);
});
test('CA-3: with less motion nothing moves, and the app still gets its answer and its callback', async () => {
  const m = await load(); reduce = true; for (const n of TEN) assert.strictEqual(await all(m, new El(), new El())[n](), true, n);
  let called = 0; await m.cobrirTela(() => { called++; }); assert.strictEqual(called, 1); assert.strictEqual(log.length, 0);
  reduce = false; m.configurar({ reduzir: true }); await m.abrirMenu(new El(), new El()); assert.strictEqual(log.length, 0, 'the setting inside the app counts too');
  reduce = true; m.configurar({ reduzir: false }); await m.abrirMenu(new El(), new El()); assert.strictEqual(log.length, 1);
});
test('CA-4: if the browser never says it ended, the screen is not stuck', async () => {
  const m = await load(); autoFinish = false; const t = Date.now(); assert.strictEqual(await m.fecharJanela(new El(), new El()), true); assert.ok(Date.now() - t < 600);
});
test('CA-5: while leaving it takes no tap; afterwards the styles are back and nothing is left running', async () => {
  const m = await load(), a = new El(); a.style.pointerEvents = 'auto'; const p = m.fecharJanela(a, new El()); assert.strictEqual(a.style.pointerEvents, 'none'); await p;
  assert.strictEqual(a.style.pointerEvents, 'auto'); assert.strictEqual(a.live.length, 1, 'holds the last frame until the app hides it'); paint(); paint(); assert.strictEqual(a.live.length, 0);
  const b = new El(); b.style.overflow = ''; const q = m.abrirParte(b); assert.strictEqual(b.style.overflow, 'hidden'); await q; assert.strictEqual(b.style.overflow, '');
});
test('CA-6: an element that is placed with transform (a centred notice) stays in its place', async () => {
  const m = await load(), a = new El(undefined, { transform: 'matrix(1, 0, 0, 1, -50, 0)' }); await m.mostrarAviso(a); for (const k of log[0].keys) assert.match(k.transform, /^matrix\(1, 0, 0, 1, -50, 0\)/);
});
test('CA-7: going forward and going back move to opposite sides; one container alone also works', async () => {
  const m = await load(), x = (k) => Number(k.transform.match(/translateX\((-?[\d.]+)px\)/)[1]); await m.trocarPagina(null, new El(), 1); await m.trocarPagina(null, new El(), -1);
  assert.ok(x(log[0].keys[0]) > 0 && x(log[1].keys[0]) < 0); assert.strictEqual(log.length, 2);
});
test('CA-8: the page is born from the card; on a weak device it only slides', async () => {
  const m = await load(), card = new El({ left: 20, top: 200, width: 150, height: 90 }), page = () => new El({ left: 0, top: 0, width: 360, height: 640 }); await m.abrirCartao(card, page());
  const k = log[0].keys[0]; assert.match(k.transform, /translate\(20px, ?200px\)/); assert.match(k.clipPath, /inset\(0px 210px 550px 0px round 12px\)/);
  log = []; m.configurar({ leve: true }); await m.abrirCartao(card, page()); assert.ok(!log[0].keys[0].clipPath);
});
test('CA-9: the phase changes once, only when the screen is covered, and the cover always goes away', async () => {
  const m = await load(), body = document.body; let seen = -1; await m.cobrirTela(() => { seen = log.length; assert.strictEqual(body.kids.length, 1); }); assert.strictEqual(seen, 1); assert.strictEqual(body.kids.length, 0);
  await assert.rejects(m.cobrirTela(() => { throw new Error('phase'); }), /phase/); assert.strictEqual(body.kids.length, 0);
});
test('CA-10: the menu grows from the side of its button', async () => {
  const m = await load(), menu = new El({ left: 200, top: 60, width: 150, height: 200 }); await m.abrirMenu(menu, new El({ left: 310, top: 10, width: 40, height: 40 })); assert.strictEqual(menu.style.transformOrigin, '130px 0px');
});
test('CA-12: reopening a part that was still closing goes back to its full size, and the page that leaves does not blink', async () => {
  const m = await load(), a = new El({ left: 0, top: 0, width: 300, height: 200 }); autoFinish = false; m.fecharParte(a); a.css.height = '60px'; autoFinish = true; await m.abrirParte(a);
  assert.strictEqual(log[1].keys[0].height, '60px'); assert.strictEqual(log[1].keys[log[1].keys.length - 1].height, '200px');
  log = []; await m.trocarPagina(new El(), new El(), 1); assert.strictEqual(log[0].timing.duration, log[1].timing.duration, 'both pages end together, so the app hides the old one in time');
});
test('CA-11: light, no network, no app name, nothing newer than Chromium 79', () => {
  assert.ok(fs.existsSync(FILE), 'the module does not exist yet'); const t = fs.readFileSync(FILE, 'utf8'); assert.ok(t.length <= 10240, (t.length / 1024).toFixed(1) + ' KB');
  for (const re of [/https?:/, /fetch\(/, /bolinho|riseone|omnilife|purpurina|guiaxpert/i, /\?\.(?!\d)/, /\?\?/, /replaceAll|commitStyles|\.finished\b|getAnimations|startViewTransition|linear\(/]) assert.doesNotMatch(t, re);
});
