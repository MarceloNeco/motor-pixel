// Motor Pixel 1.1: the engine that opens on the browsers of 2021 TVs (spec docs/specs/motor-1.1-tv-antiga.md, CA-1 to CA-9).
// From the repository root: node --test teste/old-tv.test.js
// CA-5 needs a real Chromium 79: CHROMIUM79=/path/to/chrome. CA-9 needs esbuild: ESBUILD=/path/to/node_modules/esbuild. Without them those two are skipped.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), crypto = require('crypto'), os = require('os');
const { abrir } = require('../ferramentas/servidor.js');
const root = path.join(__dirname, '..'), OLD = path.join(root, '1.0'), NEW = path.join(root, '1.1');
const walk = (d, base = d, out = []) => { for (const f of fs.readdirSync(d).sort()) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p, base, out); else out.push(path.relative(base, p).split(path.sep).join('/')); } return out; };
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const made = () => assert.ok(fs.existsSync(path.join(NEW, 'motor.js')), 'the folder 1.1/ does not exist yet');
const manifest = () => JSON.parse(fs.readFileSync(path.join(NEW, 'manifesto.json'), 'utf8'));
const ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];

test('CA-1: the folder 1.0/ is the one that was published, byte for byte', () => {
  const kept = JSON.parse(fs.readFileSync(path.join(__dirname, '1.0.sha256.json'), 'utf8'));
  assert.deepStrictEqual(walk(OLD), Object.keys(kept).sort(), 'a file came or went in 1.0/');
  for (const f of Object.keys(kept)) assert.strictEqual(sha(path.join(OLD, f)), kept[f], '1.0/' + f + ' changed');
});

test('CA-2: 1.1/ has the same files as 1.0/', () => { made(); assert.deepStrictEqual(walk(NEW), walk(OLD)); });

test('CA-3: nothing in 1.1/ is newer than Chromium 79', () => {
  made();
  const NEWER = [[/static\s*\{/, 'static block'], [/\?\.(?!\d)/, '?.'], [/\?\?/, '??'], [/\|\|=|&&=/, 'logical assignment'], [/\.replaceAll\(/, 'replaceAll'], [/Object\.hasOwn\(/, 'Object.hasOwn'], [/structuredClone\(/, 'structuredClone']];
  for (const f of walk(NEW).filter((x) => x.endsWith('.js'))) {
    const t = fs.readFileSync(path.join(NEW, f), 'utf8');
    for (const [re, name] of NEWER) assert.doesNotMatch(t, re, '1.1/' + f + ': ' + name);
  }
  const core = fs.readFileSync(path.join(NEW, 'libs/three.core.js'), 'utf8'), stand = core.indexOf('typeof WeakRef'), reg = core.indexOf('typeof FinalizationRegistry');
  assert.ok(stand >= 0 && stand < 400 && reg >= 0 && reg < 800, 'the substitutes come first in libs/three.core.js');
  for (const f of walk(NEW).filter((x) => x.endsWith('.js') && x !== 'libs/three.core.js')) assert.doesNotMatch(fs.readFileSync(path.join(NEW, f), 'utf8'), /typeof (WeakRef|FinalizationRegistry)/, '1.1/' + f + ': substitute outside three.core.js');
});

// what a page does with one version of the engine: every module, a scene with one box, the figure, the glow
const USE = async ([version, mods]) => {
  const out = { keys: {}, errors: [] };
  try {
    const { Motor } = await import('/motor-pixel/' + version + '/motor.js'); out.version = Motor.versao;
    for (const n of mods) { try { out.keys[n] = Object.keys((await Motor.usar(n))[n]).sort().join(' '); } catch (e) { out.keys[n] = 'ERROR ' + e.message; } }
    const { cena3d, personagens3d, holograma } = await Motor.usar('cena3d', 'personagens3d', 'holograma'), T = cena3d.THREE, canvas = document.getElementById('c');
    const cena = cena3d.criarCena(canvas, { fundo: '#000000', sombra: false, camera: [0, 0, 3], alvo: [0, 0, 0] });
    const box = new T.Mesh(new T.BoxGeometry(1.5, 1.5, 1.5), new T.MeshBasicMaterial({ color: '#ff0000' })); cena.scene.add(box);
    cena.renderer.render(cena.scene, cena.camera);
    const gl = cena.renderer.getContext(), px = new Uint8Array(4); gl.readPixels(gl.drawingBufferWidth >> 1, gl.drawingBufferHeight >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); out.pixel = [px[0], px[1], px[2]];
    const fig = await personagens3d.criarPersonagem(null, '/motor-pixel/exemplos/modelos/boneco.glb', cena.scene); out.figure = !!fig;
    cena.renderer.render(cena.scene, cena.camera); cena.destruir();
    const holo = holograma.criarCenaHolograma(document.getElementById('h')); await new Promise((ok) => setTimeout(ok, 400)); out.glow = !!holo; if (holo && holo.destruir) holo.destruir();
    out.weak = String(window.WeakRef).indexOf('[native code]') >= 0;
  } catch (e) { out.errors.push(String(e && e.stack || e).slice(0, 400)); }
  return out;
};
const PAGE = '<!doctype html><meta charset="utf-8"><canvas id="c" style="width:320px;height:240px"></canvas><canvas id="h" style="width:320px;height:240px"></canvas>';
async function inPage(launch, before, fn, arg) {
  const { chromium } = require('playwright'), { srv, base } = await abrir(), b = await chromium.launch(launch);
  try {
    const pg = await (await b.newContext()).newPage(), errors = []; pg.on('pageerror', (e) => errors.push(e.message));
    await pg.route('**/old-tv.html', (r) => r.fulfill({ contentType: 'text/html', body: PAGE + (before ? '<script>' + before + '</script>' : '') }));
    await pg.goto(base + 'teste/old-tv.html');
    const r = await pg.evaluate(fn, arg); r.page = errors; return r;
  } finally { await b.close(); srv.close(); }
}
// The same in a browser too old for the test driver: the page runs by itself and tells the result to a small server of this test.
function inOld(chrome, fn, arg) {
  const http = require('http'), { spawn } = require('child_process'), MIME = { '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary' };
  const html = PAGE + '<script>var E=[];onerror=function(m){E.push(String(m))};function tell(r){r.page=E;var x=new XMLHttpRequest();x.open("POST","/result");x.send(JSON.stringify(r))}</script>' +
    '<script type="module">(' + fn + ')(' + JSON.stringify(arg === undefined ? null : arg) + ').then(tell,function(e){tell({errors:[String(e)],keys:{}})})</script>';
  return new Promise((ok, no) => {
    let child; const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'old-tv-')), end = (f, v) => { clearTimeout(clock); if (child) child.kill(); srv.close(); f(v); };
    const srv = http.createServer((q, r) => {
      if (q.url === '/result') { let d = ''; q.on('data', (c) => { d += c; }); q.on('end', () => { r.end(); end(ok, JSON.parse(d)); }); return; }
      const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/motor-pixel/teste/old-tv.html') { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end(html); }
      const f = path.join(root, u.replace(/^\/motor-pixel\//, '')); if (!u.startsWith('/motor-pixel/') || !f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
    }).listen(0, '127.0.0.1', () => { child = spawn(chrome, ['--headless', '--no-sandbox', '--use-gl=swiftshader', '--remote-debugging-port=0', '--user-data-dir=' + dir, 'http://127.0.0.1:' + srv.address().port + '/motor-pixel/teste/old-tv.html'], { stdio: 'ignore' }); });
    const clock = setTimeout(() => end(no, new Error('the old browser did not answer in 45 s')), 45000);
  });
}
const drew = (r, who) => {
  assert.deepStrictEqual(r.errors, [], who + ': ' + r.errors.join(' | ')); assert.deepStrictEqual(r.page, [], who + ': error on the page');
  for (const [n, k] of Object.entries(r.keys)) assert.doesNotMatch(k, /^ERROR/, who + ': ' + n + ' ' + k);
  assert.ok(r.pixel[0] > 200 && r.pixel[1] < 40 && r.pixel[2] < 40, who + ': the box is not on the screen (' + r.pixel + ')'); assert.ok(r.figure, who + ': the figure'); assert.ok(r.glow, who + ': the glow');
};

test('CA-4: in a browser of today, 1.1/ gives the same functions as 1.0/ and draws', { timeout: 120000 }, async () => {
  made();
  const mods = Object.keys(manifest().modulos), a = await inPage({ args: ARGS }, '', USE, ['1.0', mods]), b = await inPage({ args: ARGS }, '', USE, ['1.1', mods]);
  drew(a, '1.0'); drew(b, '1.1'); assert.deepStrictEqual(b.keys, a.keys); assert.strictEqual(Object.keys(b.keys).length, 10);
});

test('CA-5: in a real Chromium 79, 1.0/ does not open and 1.1/ draws', { timeout: 120000, skip: process.env.CHROMIUM79 ? false : 'laboratory only: CHROMIUM79=<path to chrome>' }, async () => {
  made();
  const chrome = process.env.CHROMIUM79;
  const old = await inOld(chrome, async () => ({ ua: navigator.userAgent, opens: await import('/motor-pixel/1.0/libs/three.module.js').then(() => true, () => false) }));
  assert.match(old.ua, /Chrome\/79\./); assert.strictEqual(old.opens, false, 'this browser reads 1.0/: it is not the old one');
  const r = await inOld(chrome, USE, ['1.1', Object.keys(manifest().modulos)]);
  drew(r, '1.1 on Chromium 79'); assert.strictEqual(r.version, '1.1.0'); assert.strictEqual(r.weak, false, 'the substitute of WeakRef is in use');
});

test('CA-6: the substitutes exist only where the browser has none', { timeout: 120000 }, async () => {
  made();
  const mods = ['cena3d', 'personagens3d', 'holograma'], now = await inPage({ args: ARGS }, '', USE, ['1.1', mods]); drew(now, 'today'); assert.strictEqual(now.weak, true, 'the WeakRef of the browser was replaced');
  const none = await inPage({ args: ARGS }, 'delete window.WeakRef; delete window.FinalizationRegistry;', USE, ['1.1', mods]); drew(none, 'without WeakRef'); assert.strictEqual(none.weak, false);
  const lost = await inPage({ args: ARGS }, 'delete window.WeakRef; delete window.FinalizationRegistry;', USE, ['1.0', mods]); assert.ok(lost.errors.length || lost.page.length, 'the page without WeakRef draws with 1.0/: this test proves nothing');
});

test('CA-7: versions and addresses', () => {
  made();
  const v = (d) => fs.readFileSync(path.join(d, 'motor.js'), 'utf8').match(/versao: ["']([^"']+)["']/)[1];
  assert.strictEqual(manifest().versao, '1.1.0'); assert.strictEqual(v(NEW), '1.1.0'); assert.strictEqual(v(OLD), '1.0.0');
  assert.match(fs.readFileSync(path.join(root, 'MUDANCAS.md'), 'utf8'), /## 1\.1\.0/);
  for (const f of walk(NEW)) assert.doesNotMatch(fs.readFileSync(path.join(NEW, f), 'utf8'), /motor-pixel\/1\.0\//, '1.1/' + f + ' points to 1.0/');
});

test('CA-8: weight and the rules of always', () => {
  made();
  const M = manifest(), kb = (f) => fs.statSync(path.join(NEW, f)).size / 1024;
  for (const [n, info] of Object.entries(M.modulos)) {
    assert.ok(fs.existsSync(path.join(NEW, info.arquivo)), n); assert.ok(kb(info.arquivo) <= info.pesoMaxKB, n + ': ' + kb(info.arquivo).toFixed(1) + ' KB over ' + info.pesoMaxKB);
    const libs = info.libs || []; for (const l of libs) assert.ok(fs.existsSync(path.join(NEW, l)), n + ': ' + l);
    if (info.pesoLibsKB) { const t = libs.reduce((s, l) => s + kb(l), 0); assert.ok(t <= info.pesoLibsKB, n + ': libraries with ' + t.toFixed(0) + ' KB over ' + info.pesoLibsKB); }
  }
  for (const f of walk(NEW).filter((x) => x.endsWith('.js'))) {
    const t = fs.readFileSync(path.join(NEW, f), 'utf8');
    assert.doesNotMatch(t, /from\s*["']three(\/[^"']*)?["']/, f + ': loose import of three'); assert.doesNotMatch(t, /https?:\/\/(?!threejs\.org|github\.com|www\.w3\.org|jcgt\.org|[a-z.]*khronos\.org)[a-z0-9.-]+\.[a-z]{2,}\/[^\s"'`)]*\.m?js/i, f + ': a script from another site');
    if (!f.startsWith('libs/')) { assert.doesNotMatch(t, /bolinho|riseone|h-rraaa|vruuum|purpurina|labirinto/i, f + ': app name'); assert.doesNotMatch(t, /(api[_-]?key|secret|token)\s*[:=]\s*['"][^'"]{8,}/i, f + ': looks like a key'); }
  }
});

test('CA-9: the tool makes the same 1.1/ again', { timeout: 120000, skip: process.env.ESBUILD ? false : 'needs esbuild: ESBUILD=<path to node_modules/esbuild>' }, () => {
  made();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'motor11-'));
  require('child_process').execFileSync(process.execPath, [path.join(root, 'ferramentas/make-1.1.js'), tmp], { env: process.env });
  assert.deepStrictEqual(walk(tmp), walk(NEW)); for (const f of walk(NEW)) assert.strictEqual(sha(path.join(tmp, f)), sha(path.join(NEW, f)), '1.1/' + f + ' is not what the tool makes');
});
