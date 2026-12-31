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
const GROUPS = { neck: 'Pescoço', chest: 'Peito', shoulders: 'Ombros', biceps: 'Bíceps', triceps: 'Tríceps', forearms: 'Antebraços', belly: 'Abdômen', sides: 'Lateral da barriga', backUp: 'Costas, em cima', backSide: 'Costas, nos lados',
  lumbar: 'Lombar', glutes: 'Glúteos', thighFront: 'Coxa, na frente', thighBack: 'Coxa, atrás', calves: 'Panturrilhas', shins: 'Canelas' };
const BEHIND = ['triceps', 'backUp', 'backSide', 'lumbar', 'glutes', 'thighBack', 'calves'];
const chip = (pg, name) => pg.locator('#chips').getByRole('button', { name, exact: true });
const near = (pg, name) => pg.locator('#parts').getByRole('button', { name, exact: true }).click();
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
const face = async (pg, group) => { await press(pg, BEHIND.includes(group) ? 'De costas' : 'De frente'); await settle(pg); };
const where = (pg, region, side, f) => pg.evaluate((a) => window.__lab.place(...a), [region, side, f]);

test('CA-1 opens on a small phone, whole, with named buttons and nothing from outside', { timeout: 120000 }, () => lab({}, async (pg, { asked, base }) => {
  assert.deepStrictEqual(asked.filter((u) => !u.startsWith(base) && !/^(data|blob):/.test(u)), []);
  const size = await pg.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]);
  assert.ok(size[0] <= 360 && size[1] <= 640, 'fits the screen: ' + size);
  const buttons = await pg.getByRole('button').all();
  assert.ok(buttons.length >= 30, 'buttons: ' + buttons.length);
  for (const b of buttons) {
    if (await b.evaluate((e) => !!e.closest('.scroll'))) await b.evaluate((e) => e.scrollIntoView({ inline: 'center' }));
    const r = await b.boundingBox(), name = (await b.getAttribute('aria-label')) || (await b.innerText()).trim();
    assert.ok(name, 'every button has a name');
    assert.ok(r.height >= 44 && r.width >= 44 && r.x >= 0 && r.x + r.width <= 360 && r.y >= 0 && r.y + r.height <= 640, name + ' ' + JSON.stringify(r));
  }
  const box = await pg.locator('canvas').boundingBox(); assert.ok(box.height >= 300, 'the body has room: ' + box.height);
}));

test('CA-2 Ele and Ela', { timeout: 120000 }, () => lab({}, async (pg) => {
  await press(pg, 'Apagar tudo'); await chip(pg, 'Bíceps').click(); await press(pg, 'Dor'); await near(pg, 'Coxa e joelho'); await chip(pg, 'Joelho').click(); await near(pg, 'Corpo todo'); await settle(pg);
  const before = await state(pg), a = await look(pg, topOf);
  await press(pg, 'Ela'); await settle(pg);
  const after = await state(pg), b = await look(pg, topOf);
  assert.strictEqual(before.who, 'him'); assert.strictEqual(after.who, 'her');
  assert.strictEqual(await pg.getByRole('button', { name: 'Ela', exact: true }).getAttribute('aria-pressed'), 'true');
  assert.deepStrictEqual([after.lit, after.pains.length], [['biceps'], 1]); assert.ok(b > a + 8, 'another body, shorter: ' + [a, b]);
}));

test('CA-3 turns by finger and by button', { timeout: 120000 }, () => lab({}, async (pg) => {
  const s0 = await state(pg), p = await spot(pg, 'belly');
  await pg.mouse.move(p.x, p.y); await pg.mouse.down(); await pg.mouse.move(p.x + 40, p.y + 4, { steps: 4 }); await pg.mouse.move(p.x + 90, p.y + 6, { steps: 4 }); await pg.mouse.up(); await settle(pg);
  const s1 = await state(pg); assert.ok(s1.yaw - s0.yaw > 0.4, 'the finger turns it: ' + s0.yaw + ' ' + s1.yaw); assert.deepStrictEqual(s1.lit, s0.lit, 'dragging lights nothing');
  await press(pg, 'Girar para a direita'); await settle(pg); const s2 = await state(pg); assert.ok(s2.yaw > s1.yaw + 0.3);
  await press(pg, 'Girar para a esquerda'); await settle(pg); assert.ok(Math.abs((await state(pg)).yaw - s1.yaw) < 0.01);
}));

for (const who of ['Ele', 'Ela']) test('CA-4 touching the body lights that group only, ' + who, { timeout: 180000 }, () => lab({}, async (pg) => {
  await press(pg, who); await press(pg, 'Apagar tudo');
  for (const g of Object.keys(GROUPS)) {
    await face(pg, g); const p = await spot(pg, g), dark = await colour(pg, p);
    await pg.touchscreen.tap(p.x, p.y); await settle(pg);
    assert.deepStrictEqual((await state(pg)).lit, [g]);
    assert.strictEqual(await chip(pg, GROUPS[g]).getAttribute('aria-pressed'), 'true');
    const [r, gr, b] = await colour(pg, p);
    assert.ok(r > dark[0] + 60 && r > gr && r > b && b < gr + 40, g + ' is warm: ' + [r, gr, b].map(Math.round) + ' before ' + dark.map(Math.round));
    await pg.touchscreen.tap(p.x, p.y); await settle(pg); assert.deepStrictEqual((await state(pg)).lit, []);
  }
}));

test('CA-5 the named buttons light the same groups and turn the body when needed', { timeout: 120000 }, () => lab({}, async (pg) => {
  await press(pg, 'Apagar tudo');
  for (const [g, name] of Object.entries(GROUPS)) {
    await chip(pg, name).click(); await settle(pg);
    assert.deepStrictEqual((await state(pg)).lit, [g]); await spot(pg, g); await chip(pg, name).click(); assert.deepStrictEqual((await state(pg)).lit, []);
  }
  await chip(pg, 'Peito').click(); await chip(pg, 'Ombros').click(); assert.deepStrictEqual((await state(pg)).lit, ['chest', 'shoulders'], 'more than one at a time');
}));

test('CA-6 pain by touch comes and goes, and leaves the muscles alone', { timeout: 180000 }, () => lab({}, async (pg) => {
  await press(pg, 'Apagar tudo'); await chip(pg, 'Canelas').click(); await press(pg, 'Dor');
  for (const [region, view] of [['shoulder', 'De frente'], ['neckLow', 'De costas'], ['lumbar', 'De costas'], ['knee', 'Lado direito']]) {
    await press(pg, view); await settle(pg); const p = await where(pg, region, 'right'); assert.ok(p, region);
    await pg.touchscreen.tap(p.x, p.y); await settle(pg);
    let s = await state(pg); assert.strictEqual(s.pains.length, 1); assert.deepStrictEqual(s.lit, ['shins']);
    const [r, gr, b] = await colour(pg, p, 2); assert.ok(r > 120 && b > gr + 40, region + ' is pink: ' + [r, gr, b].map(Math.round));
    await pg.touchscreen.tap(p.x, p.y); s = await state(pg); assert.deepStrictEqual(s.pains, [], region + ': the same place again takes it away');
  }
}));

test('CA-7 muscle and pain in the same group do not look alike', { timeout: 120000 }, () => lab({ deviceScaleFactor: 2 }, async (pg) => {
  await press(pg, 'Apagar tudo'); await face(pg, 'chest'); const p = await spot(pg, 'chest');
  await chip(pg, 'Peito').click(); const warm = await colour(pg, p, 2);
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
    const lit = await pg.evaluate(() => { document.querySelector('[data-group=calves]').click(); return window.__lab.state().glow; });
    assert.strictEqual(lit.calves, 1, 'lights at once with less motion');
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
    await press(pg, 'Apagar tudo'); await chip(pg, 'Lombar').click(); assert.deepStrictEqual((await state(pg)).lit, ['lumbar']);
  });
});

test('CA-10 without 3D the page says so', { timeout: 60000 }, () => lab({ args: ['--disable-gpu', '--disable-3d-apis'] }, async (pg) => {
  await pg.getByText('Este aparelho não conseguiu abrir o 3D').waitFor({ timeout: 20000 });
}));

test('CA-4 two fingers together light nothing, and the next touch works', { timeout: 120000 }, () => lab({}, async (pg) => {
  await press(pg, 'Apagar tudo'); const a = await spot(pg, 'belly'), b = await spot(pg, 'shins'), cdp = await pg.context().newCDPSession(pg);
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

test('CA-13 every region is on both sides, each finger and toe on its own', async () => {
  const { REGIONS, PARTS } = await import(path.join(LAB, 'regions.js')), raw = fs.readFileSync(path.join(LAB, 'data', 'body.bin'));
  const n = raw.readUInt32LE(0), t = raw.readUInt32LE(4), x = (i) => raw.readInt16LE(8 + n * 12 + i * 6), at = 8 + n * 18 + t * 6, count = REGIONS.map(() => [0, 0]);
  assert.strictEqual(raw.length, at + n * 2); for (let i = 0; i < n; i++) count[raw[at + i]][x(i) > 0 ? 1 : 0]++;
  REGIONS.forEach((r, k) => assert.ok(count[k][0] >= 8 && count[k][1] >= 8, r.id + ' ' + count[k]));
  assert.strictEqual(REGIONS.length, 43); assert.strictEqual(new Set(REGIONS.map((r) => r.name)).size, 43);
  assert.deepStrictEqual(PARTS.slice(1).flatMap((p) => p.regions).filter((id, i, a) => a.indexOf(id) === i).sort(), REGIONS.map((r) => r.id).sort(), 'every region is offered somewhere');
});

const PART = ['Cabeça', 'Pescoço', 'Ombro', 'Braço', 'Mão', 'Peito e barriga', 'Costas', 'Quadril', 'Coxa e joelho', 'Panturrilha e canela', 'Pé'];
for (const [k, who] of ['Ele', 'Ela'].entries()) for (const half of [0, 1]) test(`CA-14 each region of each part, by button and by touch, ${who} ${half + 1}`, { timeout: 180000 }, () => lab({}, async (pg) => {
  const { REGIONS, PARTS } = await import(path.join(LAB, 'regions.js'));
  await press(pg, 'Apagar tudo'); await press(pg, who); await press(pg, 'Dor');
  for (const [i, name] of PART.entries()) {
    if (i % 2 !== half) continue;
    const part = PARTS.find((p) => p.name === name), side = (i >> 1) % 2 === k ? 'right' : 'left';
    await near(pg, name); if (part.sided) await press(pg, side === 'right' ? 'Direito' : 'Esquerdo'); await settle(pg);
    assert.ok((await state(pg)).zoom > 1.5, name + ': closer');
    for (const id of part.regions) {
      const region = REGIONS.find((r) => r.id === id), word = region.kind === 'c' ? '' : ' ' + { m: { right: 'direito', left: 'esquerdo' }, f: { right: 'direita', left: 'esquerda' } }[region.kind][side];
      await chip(pg, region.name).click(); await settle(pg); let s = await state(pg);
      assert.strictEqual(s.pains.length, 1, id); assert.ok(s.pains[0].startsWith(region.name + word), `${id}: ${s.pains[0]}`);
      const n = await look(pg, pinks); assert.ok(n > 40, `${id}: pink in sight, ${n}`);
      await chip(pg, region.name).click(); assert.deepStrictEqual((await state(pg)).pains, []);
      const p = await where(pg, id, region.kind === 'c' ? null : side); assert.ok(p, id + ': can be touched');
      await pg.touchscreen.tap(p.x, p.y); s = await state(pg); assert.strictEqual(s.pains.length, 1, id); assert.ok(s.pains[0].startsWith(region.name + word), `touch ${id}: ${s.pains[0]}`);
      await press(pg, 'Apagar tudo');
    }
  }
}));

test('CA-15 the four sides, and front or behind told from the side', { timeout: 120000 }, () => lab({}, async (pg) => {
  await press(pg, 'Apagar tudo'); await press(pg, 'Dor');
  for (const [name, yaw] of [['De frente', 0], ['De costas', Math.PI], ['Lado direito', Math.PI / 2], ['Lado esquerdo', -Math.PI / 2]]) {
    await press(pg, name); await settle(pg); const s = await state(pg); assert.ok(Math.cos(s.yaw - yaw) > .999, name); assert.strictEqual(await pg.getByRole('button', { name, exact: true }).getAttribute('aria-pressed'), 'true');
    if (name.startsWith('Lado')) assert.ok(await where(pg, 'shoulder', name === 'Lado direito' ? 'right' : 'left'), name + ' shows the shoulder of that side');
  }
  await near(pg, 'Ombro'); await press(pg, 'Direito'); await press(pg, 'Lado direito'); await settle(pg);
  for (const f of [1, 2]) { const p = await where(pg, 'shoulder', 'right', f); assert.ok(p, 'face ' + f); await pg.touchscreen.tap(p.x, p.y); }
  assert.deepStrictEqual((await state(pg)).pains, ['Ombro direito, na frente', 'Ombro direito, atrás']);
}));

test('CA-16 pinch and buttons come closer and go back', { timeout: 120000 }, () => lab({}, async (pg) => {
  await press(pg, 'Apagar tudo'); const a = await spot(pg, 'chest'), cdp = await pg.context().newCDPSession(pg);
  const two = (type, d) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: d === null ? [] : [{ x: a.x - d, y: a.y, id: 0 }, { x: a.x + d, y: a.y, id: 1 }] });
  await two('touchStart', 20); for (const d of [30, 45, 60]) await two('touchMove', d); await two('touchEnd', null); await settle(pg);
  let s = await state(pg); assert.ok(s.zoom > 2 && s.zoom < 4, 'pinch: ' + s.zoom); assert.deepStrictEqual(s.lit, []);
  await press(pg, 'Aproximar'); await settle(pg); assert.ok((await state(pg)).zoom > s.zoom + .3);
  await near(pg, 'Mão'); await settle(pg); assert.strictEqual((await state(pg)).part, 'hand');
  for (let k = 0; k < 9; k++) await press(pg, 'Afastar'); await settle(pg); s = await state(pg); assert.strictEqual(s.zoom, 1); assert.strictEqual(s.part, 'all');
}));

test('CA-17 neck is not back, calf is not thigh', { timeout: 60000 }, () => lab({}, async (pg) => {
  await press(pg, 'Apagar tudo'); await press(pg, 'De costas'); await settle(pg);
  for (const [on, off] of [['neck', 'backUp'], ['calves', 'thighBack']]) {
    const p = await spot(pg, on), q = await spot(pg, off), dark = await colour(pg, q); await pg.touchscreen.tap(p.x, p.y);
    assert.deepStrictEqual((await state(pg)).lit, [on]); const lit = await colour(pg, p), other = await colour(pg, q);
    assert.ok(lit[0] > 120 && other[0] < dark[0] + 40, `${on} ${lit.map(Math.round)}, ${off} ${other.map(Math.round)}`); await chip(pg, GROUPS[on]).click();
  }
}));

test('CA-18 the list of pains', { timeout: 60000 }, () => lab({}, async (pg) => {
  await press(pg, 'Apagar tudo'); await press(pg, 'Dor'); await near(pg, 'Mão'); await press(pg, 'Esquerdo'); await chip(pg, 'Punho').click();
  await near(pg, 'Pescoço'); await chip(pg, 'Base do pescoço').click(); await near(pg, 'Corpo todo');
  const names = (await state(pg)).pains; assert.strictEqual(names.length, 2); for (const n of names) assert.strictEqual(await pg.locator('#chips').getByRole('button', { name: 'Tirar a dor: ' + n }).count(), 1, n);
  await pg.locator('#chips').getByRole('button', { name: 'Tirar a dor: ' + names[0] }).click(); assert.deepStrictEqual((await state(pg)).pains, [names[1]]);
}));

test('CA-14 every muscle offered in a part can be seen there', { timeout: 120000 }, () => lab({}, async (pg) => {
  const { PARTS } = await import(path.join(LAB, 'regions.js'));
  for (const part of PARTS.slice(1)) for (const g of part.muscles) {
    await near(pg, 'Corpo todo'); await press(pg, 'Apagar tudo'); await near(pg, part.name); await chip(pg, GROUPS[g]).click(); await settle(pg);
    const n = await look(pg, (d) => { let c = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 150 && d[i] > d[i + 1] && d[i + 2] < 90) c++; return c; }); assert.ok(n > 2500, `${part.name}, ${g}: ${n} warm points`);
  }
}));

test('CA-16 the closeness chosen by the person stays when the phone turns', { timeout: 60000 }, () => lab({}, async (pg) => {
  await near(pg, 'Mão'); await press(pg, 'Aproximar'); await settle(pg); const z = (await state(pg)).zoom;
  await pg.setViewportSize({ width: 640, height: 360 }); await pg.waitForTimeout(400); await settle(pg); assert.strictEqual((await state(pg)).zoom, z);
}));

test('CA-1 on a tall phone the list of muscles shows that it goes on', { timeout: 60000 }, () => lab({ viewport: { width: 412, height: 915 } }, async (pg) => {
  const cut = await pg.locator('#chips').evaluate((e) => { const b = e.getBoundingClientRect(); return [...e.children].some((c) => { const r = c.getBoundingClientRect(); return r.top < b.bottom - 12 && r.bottom > b.bottom + 6; }); });
  assert.ok(cut, 'a row is seen in part');
}));

test('CA-1 on the narrowest phone every button of a part fits', { timeout: 60000 }, () => lab({ viewport: { width: 320, height: 568 } }, async (pg) => {
  await near(pg, 'Mão'); const b = await pg.locator('#clear').boundingBox(); assert.ok(b.x + b.width <= 320, b.x + b.width);
}));

test('CA-19 he and she have different proportions, not only another size', () => {
  const raw = fs.readFileSync(path.join(LAB, 'data', 'body.bin')), n = raw.readUInt32LE(0), at = (k, i, a) => raw.readInt16LE(8 + k * n * 6 + i * 6 + a * 2) / 1000;
  const size = (k) => {
    const all = Array.from({ length: n }, (_, i) => i), span = (list, a) => { const v = list.map((i) => at(k, i, a)); return Math.max(...v) - Math.min(...v); }, tall = span(all, 1);
    const slice = (from, to, most, a) => { const list = all.filter((i) => at(2, i, 1) > from && at(2, i, 1) < to && Math.abs(at(2, i, 0)) < most); return list.length ? span(list, a) / tall : null; };
    const slices = (from, to, step, most) => { const out = []; for (let y = from; y < to; y += .1) { const v = slice(y, y + step, most, 0); if (v) out.push(v); } return out; };
    return { shoulder: slice(4.6, 5.5, 2.3, 0), waist: Math.min(...slices(1.2, 3, .25, 1.7)), hip: Math.max(...slices(-1.2, 1, .25, 2.4)), neck: Math.min(...slices(5.5, 6.2, .3, 1)), chest: slice(3.6, 4.7, 1.2, 2) };
  };
  const him = size(0), her = size(1), told = JSON.stringify([him, her]);
  assert.ok(him.shoulder / him.hip >= 1.35 && her.shoulder / her.hip <= 1.22, 'shoulder and hip ' + told);
  assert.ok(her.waist / her.hip <= .59 && him.waist / him.hip >= .64, 'waist ' + told);
  assert.ok(her.neck <= him.neck * .8, 'neck ' + told); assert.ok(her.chest > him.chest, 'chest ' + told);
  assert.strictEqual(require('crypto').createHash('sha256').update(raw.subarray(8, 8 + n * 6)).digest('hex').slice(0, 16), 'b94e673ca30e3e78', 'his body is the one the owner approved');
});

// the outline of the body in a grid of 100 rows, whatever its size on the screen: for each row, its first and last bright point, from the middle of the head
const outline = (d, w, h) => {
  const on = (x, y) => d[(y * w + x) * 4 + 2] > 110, floor = Math.round(h * .97), rows = [];
  let top = 0, end = floor; while (top < h && !Array.from({ length: w }, (_, x) => on(x, top)).some(Boolean)) top++;
  while (end > top && !Array.from({ length: Math.round(w * .3) }, (_, x) => on(x + Math.round(w * .35), end)).some(Boolean)) end--;
  for (let k = 0; k < 100; k++) { const y = Math.round(top + (end - top) * (k + .5) / 100); let a = -1, b = -1; for (let x = 0; x < w; x++) if (on(x, y)) { if (a < 0) a = x; b = x; } rows.push(a < 0 ? [0, 0] : [(a - w / 2) / (end - top) * 100, (b - w / 2) / (end - top) * 100]); }
  return rows;
};
test('CA-20 the outline of the two is not the same', { timeout: 60000 }, () => lab({ viewport: { width: 700, height: 1100 } }, async (pg) => {
  await press(pg, 'Apagar tudo');
  for (const [view, from, to] of [['De frente', 12, 55], ['Lado direito', 12, 55]]) {
    await press(pg, view); const two = []; for (const who of ['Ele', 'Ela']) { await press(pg, who); two.push(await look(pg, outline)); }
    let both = 0, any = 0; for (let k = from; k < to; k++) { const [a, b] = [two[0][k], two[1][k]]; both += Math.max(0, Math.min(a[1], b[1]) - Math.max(a[0], b[0])); any += Math.max(a[1], b[1]) - Math.min(a[0], b[0]); }
    assert.ok(both / any <= .88, `${view}: ${(both / any).toFixed(3)} in common`);
  }
}));

test('CA-21 she has her hair tied, he has none, and a touch on it finds the head', { timeout: 60000 }, () => lab({}, async (pg) => {
  await press(pg, 'Apagar tudo'); await press(pg, 'Dor'); const deep = [], top = [];
  for (const who of ['Ele', 'Ela']) {
    await press(pg, who); await near(pg, 'Cabeça'); await press(pg, 'Direito'); await press(pg, 'Lado direito'); await settle(pg);
    const p = await where(pg, 'skull', 'right'); top.push((await colour(pg, { x: p.x, y: p.y - 30 }, 9)).reduce((x, y) => x + y));
    await pg.touchscreen.tap(p.x, p.y); const s = await state(pg); assert.strictEqual(s.pains.length, 1); assert.match(s.pains[0], /^Cabeça/); await press(pg, 'Apagar tudo');
    const y = await look(pg, (d, w, h) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 2] > 110) return y; }), box = await pg.locator('canvas').boundingBox(); deep.push((p.y - box.y - y) / (await state(pg)).zoom);
  }
  assert.ok(deep[1] > deep[0] * 1.3, 'the bun stands above the head: ' + deep); assert.ok(top[1] > top[0] * 1.2, 'the hair is lighter than his bare head: ' + top);
}));

const fingers = async (pg) => { const cdp = await pg.context().newCDPSession(pg); return (type, ...list) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: list.map(([x, y], id) => ({ x, y, id })) }); };
// moves one finger in small steps; rest: how long it stays still before it leaves
const swipe = async (pg, touch, [x, y], [dx, dy], rest = 200) => { await touch('touchStart', [x, y]); for (let k = 1; k <= 10; k++) { await touch('touchMove', [x + dx * k / 10, y + dy * k / 10]); await pg.waitForTimeout(12); } const held = rest && await state(pg); if (rest) await pg.waitForTimeout(rest); await touch('touchEnd'); return held; };
test('CA-22 one finger turns or leans, slower from close, and stops softly', { timeout: 90000 }, async () => {
  await lab({}, async (pg) => {
    const touch = await fingers(pg); let a = await state(pg), b = await swipe(pg, touch, [130, 250], [100, 22]); const far = b.yaw - a.yaw;
    assert.ok(far > .6 && far < 1.6, 'turns ' + far); assert.strictEqual(b.pitch, 0, 'a crooked finger does not lean the body');
    await press(pg, 'De frente'); await settle(pg); a = await state(pg); b = await swipe(pg, touch, [180, 200], [15, 80]);
    assert.strictEqual(b.yaw, a.yaw, 'leaning does not turn'); assert.ok(b.pitch > .2, 'leans ' + b.pitch); await settle(pg); assert.strictEqual((await state(pg)).pitch, 0, 'the whole body stands straight again');
    await near(pg, 'Mão'); await settle(pg); a = await state(pg); b = await swipe(pg, touch, [130, 250], [100, 0]); assert.ok(b.yaw - a.yaw > .1 && b.yaw - a.yaw < far / 2, 'slower from close: ' + (b.yaw - a.yaw));
    a = await state(pg); await swipe(pg, touch, [180, 200], [0, 60]); await settle(pg); b = await state(pg); assert.ok(b.pitch > .05, 'from close it stays leaned');
    await near(pg, 'Corpo todo'); await press(pg, 'De frente'); await settle(pg); await swipe(pg, touch, [130, 250], [100, 0], 0); await settle(pg); assert.ok(Math.abs((await state(pg)).yaw - far) < .15, 'less motion: no sliding');
  });
  await lab({ reducedMotion: 'no-preference' }, async (pg) => {
    const touch = await fingers(pg); const a = await swipe(pg, touch, [130, 250], [100, 0], 300); await settle(pg); let b = await state(pg); assert.ok(Math.abs(b.yaw - a.yaw) < .02, 'a finger that rested first does not throw the body: ' + (b.yaw - a.yaw));
    await press(pg, 'De frente'); await settle(pg); await swipe(pg, touch, [130, 250], [100, 0], 0); await settle(pg); const slid = (await state(pg)).yaw - a.yaw; assert.ok(slid > .1 && slid < 1.7, 'slides on: ' + slid);
  });
});

test('CA-23 two fingers: closer to the place between them, and the finger left does nothing', { timeout: 60000 }, () => lab({}, async (pg) => {
  await pg.evaluate(() => { window.__down = []; document.querySelector('canvas').addEventListener('pointerdown', (e) => window.__down.push(e.pointerId)); });
  await press(pg, 'De costas'); await settle(pg); const p = await spot(pg, 'calves'), touch = await fingers(pg);
  await touch('touchStart', [p.x - 20, p.y], [p.x + 20, p.y]); for (const d of [25, 30, 40, 50, 60]) await touch('touchMove', [p.x - d, p.y], [p.x + d, p.y]); await settle(pg);
  const q = await spot(pg, 'calves'), a = await state(pg); assert.ok(a.zoom > 2.4, a.zoom); assert.ok(q && Math.hypot(q.x - p.x, q.y - p.y) < 14, 'the calf stays between the fingers: ' + JSON.stringify([p, q]));
  await pg.evaluate(() => document.querySelector('canvas').dispatchEvent(new PointerEvent('pointerup', { pointerId: window.__down.at(-1) }))); // the second finger leaves
  for (const d of [40, 20, 0]) await touch('touchMove', [p.x - d, p.y]); await touch('touchEnd'); await settle(pg);
  const b = await state(pg); assert.deepStrictEqual([b.yaw, b.pitch, b.zoom, b.lit], [a.yaw, a.pitch, a.zoom, a.lit]);
}));

test('CA-22 the whole body stands straight again also after a second finger or a cut touch', { timeout: 60000 }, () => lab({}, async (pg) => {
  const cdp = await pg.context().newCDPSession(pg), touch = (type, ...list) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: list.map(([x, y], id) => ({ x, y, id })) });
  for (const how of ['touchCancel', 'second']) {
    await touch('touchStart', [180, 200]); for (const y of [230, 260, 300]) await touch('touchMove', [180, y]); assert.ok((await state(pg)).pitch > .2);
    if (how === 'second') { await touch('touchMove', [180, 300], [240, 300]); await touch('touchEnd'); } else await touch('touchCancel');
    await settle(pg); assert.strictEqual((await state(pg)).pitch, 0, how);
  }
}));

test('CA-22 a touch stops the sliding and chooses nothing; it does not cut a turn asked by button', { timeout: 60000 }, () => lab({ reducedMotion: 'no-preference' }, async (pg) => {
  await press(pg, 'Apagar tudo'); const touch = await fingers(pg);
  await pg.evaluate(() => { document.querySelector('[data-yaw="2"]').click(); }); await touch('touchStart', [20, 120]); await touch('touchEnd'); await settle(pg); assert.ok(Math.cos((await state(pg)).yaw) < -.999, 'the turn goes to its end');
  await swipe(pg, touch, [100, 250], [160, 0], 0); await touch('touchStart', [180, 200]); await touch('touchEnd'); await settle(pg); assert.deepStrictEqual((await state(pg)).lit, []);
  await touch('touchStart', [180, 200]); await touch('touchEnd'); await settle(pg); assert.strictEqual((await state(pg)).lit.length, 1, 'the next touch chooses');
}));

test('CA-21 a touch on the bun is a touch on the head; the pain under the hair is as clear as his', { timeout: 60000 }, () => lab({}, async (pg) => {
  await press(pg, 'Apagar tudo'); await press(pg, 'Dor'); const seen = [];
  for (const who of ['Ele', 'Ela']) {
    await press(pg, who); await near(pg, 'Cabeça'); await press(pg, 'De costas'); await settle(pg); const p = await where(pg, 'skull', 'right');
    await pg.touchscreen.tap(p.x, p.y); await settle(pg); seen.push(await look(pg, pinks) / (await state(pg)).zoom ** 2); await press(pg, 'Apagar tudo');
  }
  assert.ok(seen[1] > seen[0] * .6, 'pink points: ' + seen);
  const y = await look(pg, (d, w, h) => { for (let k = 0; k < h; k++) if (d[(k * w + (w >> 1)) * 4 + 2] > 110) return k; }), box = await pg.locator('canvas').boundingBox();
  await pg.touchscreen.tap(box.x + box.width / 2, box.y + y + 12); assert.match((await state(pg)).pains[0] || 'nothing', /^Cabeça/);
}));

test('CA-14 the button of the head marks the skull, not the ear', { timeout: 60000 }, () => lab({}, async (pg) => {
  await press(pg, 'Apagar tudo'); await press(pg, 'Dor'); await near(pg, 'Cabeça'); await press(pg, 'De frente'); await chip(pg, 'Cabeça').click(); await settle(pg);
  const ear = await pg.evaluate(() => window.__lab.painFrom("ear", "right")); assert.ok(ear > .5, 'distance from the ear: ' + ear);
}));

test('CA-4 no loose point of a muscle inside another', { timeout: 60000 }, () => lab({}, async (pg) => {
  for (const side of ['front', 'back']) assert.strictEqual(await pg.evaluate(async (name) => {
    const i = new Image(); i.src = 'data/' + name; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }), g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data;
    let alone = 0; for (let y = 1; y < c.height - 1; y++) for (let x = 1; x < c.width - 1; x++) { const v = d[(y * c.width + x) * 4]; let same = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (d[((y + a) * c.width + x + b) * 4] === v) same++; if (v && same < 3) alone++; }
    return alone;
  }, `places-${side}.png`), 0, side);
}));
