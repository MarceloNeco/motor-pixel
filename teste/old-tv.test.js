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
  const NEWER = [[/static\s*\{/, 'static block'], [/\?\.(?!\d)/, '?.'], [/\?\?/, '??'], [/\|\|=|&&=/, 'logical assignment'], [/\.replaceAll\(/, 'replaceAll'], [/Object\.hasOwn\(/, 'Object.hasOwn'], [/structuredClone\(/, 'structuredClone'], [/Promise\.any\(/, 'Promise.any'], [/\.findLast\(/, 'findLast'], [/randomUUID\(/, 'randomUUID']];
  for (const f of walk(NEW).filter((x) => x.endsWith('.js'))) {
    const t = fs.readFileSync(path.join(NEW, f), 'utf8');
    for (const [re, name] of NEWER) assert.doesNotMatch(t, re, '1.1/' + f + ': ' + name);
  }
  // what the old browser lacks may only be used in a file that brings its stand-in in the first lines
  const head = (f) => fs.readFileSync(path.join(NEW, f), 'utf8').slice(0, 900);
  assert.match(head('libs/three.core.js'), /typeof WeakRef==="undefined"[^]*typeof FinalizationRegistry==="undefined"/, 'the stand-ins come first in libs/three.core.js');
  for (const f of walk(NEW).filter((x) => x.endsWith('.js'))) {
    const t = fs.readFileSync(path.join(NEW, f), 'utf8');
    if (/\.replaceChildren\(/.test(t)) assert.match(head(f), /Element\.prototype\.replaceChildren\)/, '1.1/' + f + ' uses replaceChildren without the stand-in');
    if (f !== 'libs/three.core.js') assert.doesNotMatch(t, /typeof (WeakRef|FinalizationRegistry)/, '1.1/' + f + ': stand-in outside three.core.js');
  }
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
    if (mods.length === 10) {   // every module does its work, not only loads
      const { vetor, zoom, efeitos, offline, camera3d, realce3d } = await Motor.usar('vetor', 'zoom', 'efeitos', 'offline', 'camera3d', 'realce3d'), d = document.getElementById('d');
      const svg = await vetor.carregarSVG('/motor-pixel/teste/old-tv.svg', d); out.svg = !!d.querySelector('svg #a');
      vetor.realcar(svg, { principal: ['a'], apoio: ['b'] }); vetor.neon(svg); vetor.moverPeca(svg, 'a', { girar: 5 }); vetor.aoTocarParte(svg, ['a'], () => {}); vetor.apagar(svg);
      const z = zoom.criarZoom(svg); z.focar('a'); z.ajustar();
      efeitos.pulinho(d); efeitos.tremer(d); efeitos.brilhos(1, 1); efeitos.pontos(1, 1);
      out.kept = await offline.guardarNoAparelho(['holograma', 'personagens3d']) && await offline.estaGuardado('holograma');
      const g = new T.Group(), part = new T.Mesh(new T.BoxGeometry(), new T.MeshStandardMaterial()); part.name = 'p'; g.add(part); cena.scene.add(g);
      const lit = realce3d.criarRealce(g, cena); lit.realcar({ principal: ['p'] }); lit.focar('p');
      const cams = camera3d.criarCameras(cena.camera, g, [part], 10); cams.olharDeCima(); cams.atualizar(0.1);
      cena.renderer.render(cena.scene, cena.camera); lit.destruir();
    }
    cena.renderer.render(cena.scene, cena.camera); cena.destruir();
    const holo = holograma.criarCenaHolograma(document.getElementById('h')), ball = new T.Mesh(new T.SphereGeometry(1), new T.MeshBasicMaterial({ color: '#ffffff' }));
    holo.scene.add(ball); holo.camera.lookAt(0, 0, 0); holo.composer.render();   // the glow is drawn here, with its two passes
    const hg = holo.renderer.getContext(), hp = new Uint8Array(4); hg.readPixels(hg.drawingBufferWidth >> 1, hg.drawingBufferHeight >> 1, 1, 1, hg.RGBA, hg.UNSIGNED_BYTE, hp);
    out.glow = [hp[0], hp[1], hp[2]]; out.passes = holo.composer.passes.length;
    out.weak = String(window.WeakRef).indexOf('[native code]') >= 0;
  } catch (e) { out.errors.push(String(e && e.stack || e).slice(0, 400)); }
  return out;
};
const PAGE = '<!doctype html><meta charset="utf-8"><canvas id="c" style="width:320px;height:240px"></canvas><canvas id="h" style="width:320px;height:240px"></canvas><div id="d"></div>';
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
  assert.ok(r.pixel[0] > 200 && r.pixel[1] < 40 && r.pixel[2] < 40, who + ': the box is not on the screen (' + r.pixel + ')'); assert.ok(r.figure, who + ': the figure');
  assert.ok(r.glow[0] + r.glow[1] + r.glow[2] > 300, who + ': the glow drew nothing (' + r.glow + ')'); assert.strictEqual(r.passes, 2, who + ': the glow has its two passes');
  if (Object.keys(r.keys).length === 10) { assert.ok(r.svg, who + ': the vector drawing'); assert.strictEqual(r.kept, true, who + ': kept on the device'); }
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

test('CA-10: the two versions stay kept on the same device', { timeout: 120000 }, async () => {
  made();
  const r = await inPage({ args: ARGS }, '', async () => {
    const a = await import('/motor-pixel/1.0/modulos/offline/index.js'), b = await import('/motor-pixel/1.1/modulos/offline/index.js'), o = { errors: [] };
    o.first = await a.guardarNoAparelho(['cena3d']); o.second = await b.guardarNoAparelho(['cena3d']); o.oldAfterNew = await a.estaGuardado('cena3d');
    o.again = await a.guardarNoAparelho(['cena3d']); o.newAfterOld = await b.estaGuardado('cena3d'); o.drawers = (await caches.keys()).sort();
    await caches.open('motor-pixel@1.1-0.9.9'); await caches.open('other-app-1'); await b.guardarNoAparelho(['cena3d']); o.after = (await caches.keys()).sort();
    return o;
  });
  assert.deepStrictEqual([r.first, r.second, r.oldAfterNew, r.again, r.newAfterOld], [true, true, true, true, true], 'one version threw the other away');
  assert.deepStrictEqual(r.drawers, ['motor-pixel-1.0.0', 'motor-pixel@1.1-1.1.0']);
  assert.deepStrictEqual(r.after, ['motor-pixel-1.0.0', 'motor-pixel@1.1-1.1.0', 'other-app-1'], '1.1 clears only its own older drawers');
  const sw = fs.readFileSync(path.join(NEW, 'sw-motor.js'), 'utf8'); assert.match(sw, /PREFIXO = 'motor-pixel@1\.1-'/); assert.match(sw, /PASTA = '\/motor-pixel\/1\.1\/'/);
});

test('CA-11: without WeakRef, what leaves with dispose() leaves the memory count; the note is written', { timeout: 120000 }, async () => {
  made();
  const r = await inPage({ args: ARGS }, 'delete window.WeakRef; delete window.FinalizationRegistry;', async () => {
    const T = await import('/motor-pixel/1.1/libs/three.module.js'), o = { errors: [] }, renderer = new T.WebGLRenderer({ canvas: document.getElementById('c') }), scene = new T.Scene(), camera = new T.PerspectiveCamera();
    camera.position.z = 3; renderer.render(scene, camera); const count = () => [renderer.info.memory.geometries, renderer.info.memory.textures]; o.before = count();
    const paper = document.createElement('canvas'); paper.width = paper.height = 4; paper.getContext('2d').fillRect(0, 0, 4, 4);
    const tex = new T.CanvasTexture(paper), box = new T.Mesh(new T.BoxGeometry(), new T.MeshBasicMaterial({ map: tex })); scene.add(box); renderer.render(scene, camera); o.with = count();
    scene.remove(box); box.geometry.dispose(); box.material.dispose(); tex.dispose(); renderer.render(scene, camera); o.after = count(); o.weak = String(window.WeakRef).indexOf('[native code]') >= 0;
    return o;
  });
  assert.deepStrictEqual(r.page, []); assert.strictEqual(r.weak, false); assert.deepStrictEqual(r.with, [r.before[0] + 1, r.before[1] + 1], 'the box and its picture were counted'); assert.deepStrictEqual(r.after, r.before, 'dispose() did not free');
  assert.match(fs.readFileSync(path.join(NEW, 'libs/LEIA-ME.md'), 'utf8'), /dispose\(\)[^]*Chromium 84|Chromium 84[^]*dispose\(\)/);
});
