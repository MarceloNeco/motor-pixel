// The laboratory page of the see-through body (spec docs/specs/boneco-laboratorio.md). Run: node --test teste/boneco.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const { abrir } = require('../ferramentas/servidor.js');
const LAB = path.join(__dirname, '..', 'laboratorio', 'corpo');
const GROUPS = { chest: 'Peito', shoulders: 'Ombros', arms: 'Braços', back: 'Costas', belly: 'Abdômen', legs: 'Pernas' };
const FLAGS = ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'];

async function lab(options, run) {
  const { address, args = FLAGS, ...context } = options;
  const { srv, base } = await abrir();
  const browser = await chromium.launch({ args });
  try {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true, reducedMotion: 'reduce', ...context });
    const pg = await ctx.newPage(); const errors = [], asked = [];
    pg.on('pageerror', (e) => errors.push(e.message));
    pg.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    pg.on('request', (r) => asked.push(r.url()));
    await pg.goto(address || base + 'laboratorio/corpo/index.html');
    if (args === FLAGS) await pg.waitForFunction(() => window.__lab && window.__lab.state().ready, null, { timeout: 60000 });
    await run(pg, { errors, asked, base });
    if (args === FLAGS) assert.deepStrictEqual(errors, [], 'page errors');
  } finally { await browser.close(); srv.close(); }
}
const state = (pg) => pg.evaluate(() => window.__lab.state());
const press = (pg, name) => pg.getByRole('button', { name, exact: true }).click();
const settle = (pg) => pg.waitForFunction(() => window.__lab.state().resting, null, { timeout: 20000 });
const drag = async (pg, from, by, steps) => { await pg.mouse.move(from.x, from.y); await pg.mouse.down(); for (let k = 1; k <= steps; k++) await pg.mouse.move(from.x + by * k / steps, from.y); await pg.mouse.up(); };
// reads the canvas from a picture of the screen, at one pixel a point: fn(data, width, height) runs in the page
const look = async (pg, fn) => { await settle(pg); const png = (await pg.locator('canvas').screenshot({ scale: 'css' })).toString('base64');
  return pg.evaluate(async ([b64, body]) => { const i = new Image(); i.src = 'data:image/png;base64,' + b64; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }), g = c.getContext('2d'); g.drawImage(i, 0, 0); return new Function('return ' + body)()(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height); }, [png, String(fn)]); };
const topOf = (d, w, h) => { for (let y = 0; y < h; y++) for (let x = Math.round(w * .42); x < w * .58; x++) if (d[(y * w + x) * 4 + 2] > 150) return y; return h; };
const pinks = (d) => { let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 120 && d[i + 2] > d[i + 1] + 70 && d[i] > d[i + 1] + 70) n++; return n; };
// the mean colour of a small square of the real screen
async function colour(pg, { x, y }, half = 3) {
  await settle(pg);
  const png = await pg.screenshot({ clip: { x: x - half, y: y - half, width: half * 2, height: half * 2 } });
  return pg.evaluate(async (b64) => {
    const i = new Image(); i.src = 'data:image/png;base64,' + b64; await i.decode();
    const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }), g = c.getContext('2d'); g.drawImage(i, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data, s = [0, 0, 0]; for (let k = 0; k < d.length; k += 4) for (let q = 0; q < 3; q++) s[q] += d[k + q] * 4 / d.length; return s;
  }, png.toString('base64'));
}
const spot = async (pg, group) => { const p = await pg.evaluate((g) => window.__lab.spot(g), group); assert.ok(p, group + ': can be seen from here'); return p; };
const face = async (pg, group) => { const back = group === 'back'; if ((await state(pg)).back !== back) await press(pg, back ? 'Ver de costas' : 'Ver de frente'); await settle(pg); };

test('CA-1 opens on a small phone, whole, with named buttons and nothing from outside', { timeout: 120000 }, () => lab({}, async (pg, { asked, base }) => {
  assert.deepStrictEqual(asked.filter((u) => !u.startsWith(base) && !/^(data|blob):/.test(u)), []);
  const size = await pg.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]);
  assert.ok(size[0] <= 360 && size[1] <= 640, 'fits the screen: ' + size);
  const buttons = await pg.getByRole('button').all();
  assert.ok(buttons.length >= 14, 'buttons: ' + buttons.length);
  for (const b of buttons) {
    const r = await b.boundingBox(), name = (await b.getAttribute('aria-label')) || (await b.innerText()).trim();
    assert.ok(name, 'every button has a name');
    assert.ok(r.height >= 44 && r.width >= 44 && r.x >= 0 && r.x + r.width <= 360 && r.y >= 0 && r.y + r.height <= 640, name + ' ' + JSON.stringify(r));
  }
  const box = await pg.locator('canvas').boundingBox(); assert.ok(box.height >= 300, 'the body has room: ' + box.height);
}));

test('CA-2 Ele and Ela', { timeout: 120000 }, () => lab({}, async (pg) => {
  await press(pg, 'Apagar tudo'); await press(pg, 'Braços'); await press(pg, 'Dor'); await press(pg, 'Pernas'); await settle(pg);
  const before = await state(pg), a = await look(pg, topOf);
  await press(pg, 'Ela'); await settle(pg);
  const after = await state(pg), b = await look(pg, topOf);
  assert.strictEqual(before.who, 'him'); assert.strictEqual(after.who, 'her');
  assert.strictEqual(await pg.getByRole('button', { name: 'Ela', exact: true }).getAttribute('aria-pressed'), 'true');
  assert.deepStrictEqual([after.lit, after.pain], [['arms'], ['legs']]); assert.ok(b > a + 8, 'another body, shorter: ' + [a, b]);
}));

test('CA-3 turns by finger and by button', { timeout: 120000 }, () => lab({}, async (pg) => {
  const s0 = await state(pg), p = await spot(pg, 'belly');
  await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await pg.mouse.move(p.x + 40, p.y + 4, { steps: 4 }); await pg.mouse.move(p.x + 90, p.y + 6, { steps: 4 }); await pg.mouse.up(); await settle(pg);
  const s1 = await state(pg); assert.ok(s1.yaw - s0.yaw > 0.4, 'the finger turns it: ' + s0.yaw + ' ' + s1.yaw); assert.deepStrictEqual(s1.lit, s0.lit, 'dragging lights nothing');
  await press(pg, 'Girar para a direita'); await settle(pg); const s2 = await state(pg); assert.ok(s2.yaw > s1.yaw + 0.3);
  await press(pg, 'Girar para a esquerda'); await settle(pg); assert.ok(Math.abs((await state(pg)).yaw - s1.yaw) < 0.01);
  if ((await state(pg)).back) await press(pg, 'Ver de frente');
  await settle(pg); await press(pg, 'Ver de costas'); await settle(pg); assert.strictEqual((await state(pg)).back, true);
  await press(pg, 'Ver de frente'); await settle(pg); assert.strictEqual((await state(pg)).back, false);
}));

for (const who of ['Ele', 'Ela']) test('CA-4 touching the body lights that group only, ' + who, { timeout: 180000 }, () => lab({}, async (pg) => {
  await press(pg, who); await press(pg, 'Apagar tudo');
  for (const g of Object.keys(GROUPS)) {
    await face(pg, g); const p = await spot(pg, g), dark = await colour(pg, p);
    await pg.touchscreen.tap(p.x, p.y); await settle(pg);
    assert.deepStrictEqual((await state(pg)).lit, [g]);
    assert.strictEqual(await pg.getByRole('button', { name: GROUPS[g], exact: true }).getAttribute('aria-pressed'), 'true');
    const [r, gr, b] = await colour(pg, p);
    assert.ok(r > dark[0] + 60 && r > gr && gr > b, g + ' is warm: ' + [r, gr, b].map(Math.round) + ' before ' + dark.map(Math.round));
    await pg.touchscreen.tap(p.x, p.y); await settle(pg); assert.deepStrictEqual((await state(pg)).lit, []);
  }
}));

test('CA-5 the named buttons light the same groups and turn the body when needed', { timeout: 120000 }, () => lab({}, async (pg) => {
  await press(pg, 'Apagar tudo');
  for (const [g, name] of Object.entries(GROUPS)) {
    await press(pg, name); await settle(pg);
    const s = await state(pg); assert.deepStrictEqual(s.lit, [g]);
    if (g === 'back') assert.strictEqual(s.back, true); if (g === 'chest' || g === 'belly') assert.strictEqual(s.back, false);
    await spot(pg, g); await press(pg, name); assert.deepStrictEqual((await state(pg)).lit, []);
  }
  await press(pg, 'Peito'); await press(pg, 'Ombros'); assert.deepStrictEqual((await state(pg)).lit, ['chest', 'shoulders'], 'more than one at a time');
}));

test('CA-6 pain by touch and by button', { timeout: 180000 }, () => lab({}, async (pg) => {
  await press(pg, 'Apagar tudo'); await press(pg, 'Pernas'); await press(pg, 'Dor');
  for (const g of Object.keys(GROUPS)) {
    await face(pg, g); const p = await spot(pg, g);
    await pg.touchscreen.tap(p.x, p.y); await settle(pg);
    let s = await state(pg); assert.deepStrictEqual([s.lit, s.pain], [['legs'], [g]]);
    const [r, gr, b] = await colour(pg, p, 2); assert.ok(r > 120 && b > gr + 40, g + ' is pink: ' + [r, gr, b].map(Math.round));
    await pg.touchscreen.tap(p.x, p.y); s = await state(pg); assert.deepStrictEqual(s.pain, [], g + ': the same place again takes it away');
    await press(pg, GROUPS[g]); await settle(pg); assert.deepStrictEqual((await state(pg)).pain, [g]);
    await press(pg, GROUPS[g]); assert.deepStrictEqual((await state(pg)).pain, []);
  }
}));

test('CA-7 muscle and pain in the same group do not look alike', { timeout: 120000 }, () => lab({ deviceScaleFactor: 2 }, async (pg) => {
  await press(pg, 'Apagar tudo'); await face(pg, 'chest'); const p = await spot(pg, 'chest');
  await press(pg, 'Peito'); const warm = await colour(pg, p, 2);
  await press(pg, 'Dor'); await pg.touchscreen.tap(p.x, p.y); const pink = await colour(pg, p, 2);
  assert.ok(warm[1] > warm[2] + 30, 'muscle: ' + warm); assert.ok(pink[2] > pink[1] + 40, 'pain: ' + pink);
  // rings: walking away from the middle the pink gets weak and strong again
  const walk = []; for (let k = 0; k <= 13; k += .5) walk.push((await colour(pg, { x: p.x, y: p.y + k }, 0.5))[0]);
  let peaks = 0, low = walk[0], up = false; for (const v of walk) { if (!up && v > low + 25) { up = true; peaks++; low = v; } else if (up && v > low) low = v; else if (up && v < low - 25) { up = false; low = v; } else if (!up) low = Math.min(low, v); }
  assert.ok(peaks >= 2, 'there are rings: ' + peaks + ' in ' + walk.map(Math.round));
}));

test('CA-8 draws only when something changes, and moves softly unless asked not to', { timeout: 120000 }, async () => {
  await lab({}, async (pg) => {
    await settle(pg); const a = (await state(pg)).frames; await pg.waitForTimeout(600); assert.strictEqual((await state(pg)).frames, a, 'at rest');
    const yaw = (await state(pg)).yaw; const jumped = await pg.evaluate(() => { document.querySelector('[aria-label="Girar para a direita"]').click(); return window.__lab.state().yaw; });
    assert.ok(Math.abs(jumped - yaw) > 0.3, 'at once with less motion');
    const lit = await pg.evaluate(() => { document.querySelector('[data-group=legs]').click(); return window.__lab.state().glow; });
    assert.strictEqual(lit.legs, 1, 'lights at once with less motion');
  });
  await lab({ reducedMotion: 'no-preference' }, async (pg) => {
    await settle(pg); const yaw = (await state(pg)).yaw;
    const soon = await pg.evaluate(() => { document.querySelector('[aria-label="Girar para a direita"]').click(); return window.__lab.state().yaw; });
    assert.ok(Math.abs(soon - yaw) < 0.3, 'not at once'); await settle(pg); assert.ok(Math.abs((await state(pg)).yaw - yaw) > 0.3);
    const a = (await state(pg)).frames; await pg.waitForTimeout(600); assert.strictEqual((await state(pg)).frames, a, 'at rest');
  });
});

test('CA-9 every outline has its place, the data is light and the single file opens alone', { timeout: 180000 }, async () => {
  const m = await import(path.join(LAB, 'muscles.js'));
  assert.deepStrictEqual(Object.keys(m.GROUPS), Object.keys(GROUPS));
  for (const [name] of [...m.FRONT, ...m.BACK]) assert.strictEqual(Object.values(m.GROUPS).filter((l) => l.includes(name)).length + m.LOOSE.includes(name), 1, name);
  const kb = fs.readdirSync(path.join(LAB, 'data')).reduce((s, f) => s + fs.statSync(path.join(LAB, 'data', f)).size / 1024, 0);
  assert.ok(kb > 50 && kb <= 700, 'data: ' + kb.toFixed(0) + ' KB');
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'boneco-')), 'boneco.html');
  execFileSync('node', [path.join(LAB, 'pack.cjs'), file]);
  assert.ok(fs.statSync(file).size <= 2 * 1024 * 1024, 'single file: ' + fs.statSync(file).size);
  await lab({ address: 'file://' + file }, async (pg, { asked }) => {
    assert.deepStrictEqual(asked.filter((u) => !/^(file|data|blob):/.test(u)), []);
    await press(pg, 'Apagar tudo'); await press(pg, 'Costas'); assert.deepStrictEqual((await state(pg)).lit, ['back']);
  });
});

test('CA-10 without 3D the page says so', { timeout: 60000 }, () => lab({ args: ['--disable-gpu', '--disable-3d-apis'] }, async (pg) => {
  await pg.getByText('Este aparelho não conseguiu abrir o 3D').waitFor({ timeout: 20000 });
}));

test('CA-6 pain by button is always in sight, whatever way the body is turned', { timeout: 180000 }, () => lab({}, async (pg) => {
  await press(pg, 'Apagar tudo'); await press(pg, 'Dor');
  for (const g of Object.keys(GROUPS)) for (const turns of [2, 3, 1]) {
    for (let k = 0; k < turns; k++) await press(pg, 'Girar para a esquerda');
    await press(pg, GROUPS[g]); const n = await look(pg, pinks); assert.ok(n > 60, `${g}: pink in sight, ${n}`); await press(pg, GROUPS[g]);
  }
}));

test('CA-4 two fingers together light nothing, and the next touch works', { timeout: 120000 }, () => lab({}, async (pg) => {
  await press(pg, 'Apagar tudo'); const a = await spot(pg, 'belly'), b = await spot(pg, 'legs'), cdp = await pg.context().newCDPSession(pg);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...a, id: 0 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...a, id: 0 }, { ...b, id: 1 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await settle(pg); assert.deepStrictEqual((await state(pg)).lit, []);
  await pg.touchscreen.tap(a.x, a.y); assert.deepStrictEqual((await state(pg)).lit, ['belly']);
}));

test('CA-8 on a slow device the picture gets simpler, by finger too', { timeout: 120000 }, () => lab({ deviceScaleFactor: 2, reducedMotion: 'no-preference' }, async (pg) => {
  const cdp = await pg.context().newCDPSession(pg); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  assert.strictEqual((await state(pg)).ratio, 2); const p = await spot(pg, 'chest');
  for (let k = 0; k < 6 && (await state(pg)).ratio === 2; k++) await drag(pg, p, k % 2 ? 90 : -90, 14);
  assert.ok((await state(pg)).ratio < 2, 'ratio');
}));

test('CA-1 on a small phone lying down the words stay on one line, off the body', { timeout: 60000 }, () => lab({ viewport: { width: 568, height: 320 } }, async (pg) => {
  const words = await pg.locator('#say').boundingBox(), body = await pg.locator('canvas').boundingBox(); assert.ok(words.height < 24 && words.y + words.height <= body.y + 2, JSON.stringify([words, body]));
}));
