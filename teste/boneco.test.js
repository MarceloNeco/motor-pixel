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
  const before = await state(pg), a = await pg.locator('canvas').screenshot();
  await press(pg, 'Ela'); await settle(pg);
  const after = await state(pg), b = await pg.locator('canvas').screenshot();
  assert.strictEqual(before.who, 'him'); assert.strictEqual(after.who, 'her');
  assert.strictEqual(await pg.getByRole('button', { name: 'Ela', exact: true }).getAttribute('aria-pressed'), 'true');
  assert.deepStrictEqual([after.lit, after.pain], [['arms'], ['legs']]); assert.ok(!a.equals(b), 'the picture changed');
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
  const walk = []; for (let k = 0; k <= 12; k++) { const c = await colour(pg, { x: p.x, y: p.y - k }, 0.5); walk.push(c[2] - c[1]); }
  let rises = 0; for (let k = 1; k < walk.length; k++) if (walk[k] > walk[k - 1] + 8) rises++;
  assert.ok(rises >= 1, 'there are rings: ' + walk.map(Math.round));
  const other = await spot(pg, 'chest'); assert.ok(other);
}));

test('CA-8 draws only when something changes, and moves softly unless asked not to', { timeout: 120000 }, async () => {
  await lab({}, async (pg) => {
    await settle(pg); const a = (await state(pg)).frames; await pg.waitForTimeout(600); assert.strictEqual((await state(pg)).frames, a, 'at rest');
    const yaw = (await state(pg)).yaw; const jumped = await pg.evaluate(() => { document.querySelector('[aria-label="Girar para a direita"]').click(); return window.__lab.state().yaw; });
    assert.ok(Math.abs(jumped - yaw) > 0.3, 'at once with less motion');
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
