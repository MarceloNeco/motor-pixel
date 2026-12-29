// Movement library, block test (spec: docs/specs/movimentos-teste.md). Run from the repository root:
// node --test teste/movimentos.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { abrir } = require('../ferramentas/servidor.js');

const root = path.join(__dirname, '..');
const LAB = path.join(root, 'laboratorio', 'movimentos');
const DATA = path.join(LAB, 'data');
const IDS = ['squat', 'push-up', 'side-plank'];
const LANGS = ['pt', 'en', 'es'];
const json = (f) => JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8'));
const lib = (f) => import('file://' + path.join(LAB, f));
const copy = (o) => JSON.parse(JSON.stringify(o));
const kinds = (r) => [...new Set(r.failures.map((f) => f.kind))];

async function load() {
  const [{ check, checkMuscles }, k] = await Promise.all([lib('checks.js'), lib('kinematics.js')]);
  const skel = json('skeleton.json'), muscles = json('muscles.json'), reference = json('reference-muscles.json');
  const moves = Object.fromEntries(IDS.map((id) => [id, json('exercises/' + id + '.move.json')]));
  return { check, checkMuscles, k, skel, muscles, reference, moves };
}
const only = (r, kind) => r.failures.filter((f) => f.kind === kind).map((f) => f.detail);

test('CA-1 data: three exercises, up to 30 KB each, three languages, known muscles', async () => {
  const { muscles, moves } = await load();
  const groups = new Set(muscles.groups.map((g) => g.id));
  assert.ok(muscles.groups.length >= 15, 'at least 15 muscle groups');
  for (const g of muscles.groups) for (const l of LANGS) assert.ok(g.names[l] && g.names[l].trim(), g.id + ': name in ' + l);
  for (const id of IDS) {
    const size = fs.statSync(path.join(DATA, 'exercises', id + '.move.json')).size;
    assert.ok(size <= 30 * 1024, id + ': ' + size + ' bytes is over 30 KB');
    const m = moves[id];
    assert.strictEqual(m.id, id);
    assert.strictEqual(m.status, 'draft', id + ': stays a draft until a professional signs it');
    for (const l of LANGS) assert.ok(m.names[l] && m.names[l].trim(), id + ': name in ' + l);
    assert.ok(m.muscles.primary.length >= 1, id + ': has a primary muscle');
    for (const x of [...m.muscles.primary, ...m.muscles.secondary, ...(m.muscles.unconfirmed || [])]) assert.ok(groups.has(x), id + ': unknown muscle ' + x);
    assert.ok(m.keyframes.length >= 2 && m.keyframes[0].t === 0 && m.keyframes[m.keyframes.length - 1].t === 1, id + ': keyframes go from 0 to 1');
  }
});

for (const [ca, kind, what] of [
  ['CA-2', 'limit', 'no joint goes past its limit'],
  ['CA-3', 'rule', 'posture rules hold'],
  ['CA-4', 'contact', 'supports stay on the floor and do not slide'],
  ['CA-4', 'floor', 'nothing goes through the floor'],
  ['CA-5', 'loop', 'the loop closes'],
  ['CA-5', 'smooth', 'no jump between frames'],
  ['CA-5', 'symmetry', 'both sides do the same'],
  ['CA-6', 'balance', 'the centre of mass stays over the supports'],
]) {
  test(ca + ' ' + what, async () => {
    const { check, skel, moves } = await load();
    for (const id of IDS) {
      const r = check(skel, moves[id]);
      assert.ok(r.samples >= 120, id + ': checked on at least 120 frames');
      assert.deepStrictEqual(only(r, kind), [], id);
    }
  });
}

test('CA-3 every exercise carries its own posture rules and supports', async () => {
  const { moves } = await load();
  const types = (id) => moves[id].rules.map((r) => r.type);
  assert.ok(types('squat').includes('track') && types('squat').includes('angleAt') && types('squat').includes('jointAlways'), 'squat: knee over foot, thigh parallel, straight spine');
  assert.ok(types('push-up').includes('collinear') && types('push-up').includes('jointAt'), 'push-up: body in line, elbow really bends');
  assert.ok(types('side-plank').includes('collinear') && types('side-plank').includes('over'), 'side plank: body in line, elbow under shoulder');
  const pts = (id) => moves[id].contacts.flatMap((c) => c.points);
  for (const p of ['heel_l', 'heel_r', 'toe_l', 'toe_r']) assert.ok(pts('squat').includes(p), 'squat support ' + p);
  for (const p of ['toe_l', 'toe_r', 'wrist_l', 'wrist_r']) assert.ok(pts('push-up').includes(p), 'push-up support ' + p);
  for (const p of ['outer_l', 'elbow_l']) assert.ok(pts('side-plank').includes(p), 'side plank support ' + p);
});

test('CA-6 the squat really goes down and the push-up really lowers the chest', async () => {
  const { k, skel, moves } = await load();
  const y = (id, u, p) => k.solve(skel, k.poseAt(moves[id], u * moves[id].duration)).points[p][1];
  assert.ok(y('squat', 0, 'pelvis') - y('squat', 0.5, 'pelvis') > 0.3, 'hips go down more than 30 cm');
  assert.ok(y('push-up', 0, 'mid_shoulder') - y('push-up', 0.5, 'mid_shoulder') > 0.2, 'shoulders go down more than 20 cm');
});

test('CA-7 muscles agree with the outside source', async () => {
  const { checkMuscles, muscles, reference, moves } = await load();
  for (const id of IDS) {
    assert.ok(reference.exercises[id] && reference.exercises[id].sources.length >= 1, id + ': has a source');
    for (const s of reference.exercises[id].sources) assert.match(s.url, /^https:\/\//, id + ': source link');
    assert.deepStrictEqual(checkMuscles(moves[id], muscles, reference).failures, [], id);
  }
});

test('CA-8 test of the test: a broken movement is refused for the right reason', async () => {
  const { check, checkMuscles, skel, muscles, reference, moves } = await load();
  const broken = (id, change) => { const m = copy(moves[id]); change(m); return kinds(check(skel, m)); };
  // knee bending forwards
  assert.ok(broken('squat', (m) => { for (const f of m.keyframes) f.joints.shank_l.flexion = -Math.abs(f.joints.shank_l.flexion) - 5; }).includes('limit'), 'backwards knee');
  // a foot that slides away
  assert.ok(broken('squat', (m) => { m.keyframes[Math.floor(m.keyframes.length / 2)].joints.thigh_r.abduction = 25; }).includes('contact'), 'sliding foot');
  // heels leaving the floor
  assert.ok(broken('squat', (m) => { for (const f of m.keyframes) f.joints.foot_l.dorsiflexion = f.joints.foot_r.dorsiflexion = 0; }).includes('contact'), 'heels up');
  // a squat that stops half way
  assert.ok(broken('squat', (m) => { for (const f of m.keyframes) for (const j of Object.values(f.joints)) for (const d of Object.keys(j)) j[d] *= 0.5; for (const f of m.keyframes) f.root = f.root.map((v) => v * 0.5); }).includes('rule'), 'half squat');
  // sagging hips in the push-up and in the plank
  assert.ok(broken('push-up', (m) => { for (const f of m.keyframes) f.joints.spine.flexion = -20; }).includes('rule'), 'sagging push-up');
  assert.ok(broken('side-plank', (m) => { for (const f of m.keyframes) f.joints.spine.lateral = 20; }).includes('rule'), 'sagging plank');
  // a loop that does not close, a jump and one arm only
  assert.ok(broken('squat', (m) => { m.keyframes[m.keyframes.length - 1].joints.neck.flexion = 30; }).includes('loop'), 'open loop');
  assert.ok(broken('push-up', (m) => { m.duration = 0.2; }).includes('smooth'), 'too fast');
  assert.ok(broken('push-up', (m) => { for (const f of m.keyframes) f.joints.forearm_r.flexion = 10; }).includes('symmetry'), 'one arm only');
  // leaning so far that the body would fall
  assert.ok(broken('squat', (m) => { m.contacts = []; for (const f of m.keyframes) f.root = [60, 0, 0]; }).includes('balance'), 'falling forwards');
  // a wrong muscle
  const wrong = copy(moves.squat); wrong.muscles.primary = ['biceps'];
  assert.ok(checkMuscles(wrong, muscles, reference).failures.length > 0, 'wrong muscle');
  // and the real ones pass everything
  for (const id of IDS) assert.deepStrictEqual(check(skel, moves[id]).failures, [], id + ' passes');
});

test('CA-10 weight and reproducible data', async () => {
  let total = 0;
  const walk = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else total += fs.statSync(p).size; } };
  walk(LAB);
  assert.ok(total <= 1024 * 1024, 'laboratory folder has ' + Math.round(total / 1024) + ' KB, over 1 MB');
  const { build } = await lib('tools/build.js');
  const out = build();
  assert.ok(Object.keys(out).length >= 5, 'the generator writes every data file');
  for (const [rel, text] of Object.entries(out)) assert.strictEqual(fs.readFileSync(path.join(DATA, rel), 'utf8'), text, rel + ' differs from what the generator produces');
});

async function browser() {
  const { chromium } = require('playwright');
  return chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
}

test('CA-9 page: named buttons, a click changes the exercise and lights its muscles', { timeout: 120000 }, async () => {
  const { srv, base } = await abrir();
  const b = await browser();
  try {
    const pg = await b.newPage({ viewport: { width: 360, height: 760 } }), errors = [];
    pg.on('pageerror', (e) => errors.push(e.message));
    pg.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await pg.goto(base + 'laboratorio/movimentos/index.html');
    await pg.waitForFunction(() => window.__lab && window.__lab.ready, null, { timeout: 60000 });
    const names = { squat: 'Agachamento', 'push-up': 'Flexão', 'side-plank': 'Prancha lateral' };
    let before = null;
    for (const id of IDS) {
      const move = json('exercises/' + id + '.move.json');
      const button = pg.getByRole('button', { name: names[id] });
      assert.strictEqual(await button.count(), 1, 'one button called ' + names[id]);
      await button.click();
      await pg.waitForFunction((x) => window.__lab.state().exercise === x, id, { timeout: 20000 });
      const s = await pg.evaluate(() => window.__lab.state());
      assert.strictEqual(await button.getAttribute('aria-pressed'), 'true', id + ': the button shows it is chosen');
      for (const g of move.muscles.primary) for (const side of ['_l', '_r']) assert.strictEqual(s.colors[g + side], s.palette.primary, id + ': ' + g + side + ' lit as primary');
      for (const g of move.muscles.secondary) for (const side of ['_l', '_r']) assert.strictEqual(s.colors[g + side], s.palette.secondary, id + ': ' + g + side + ' lit as support');
      const lit = Object.entries(s.colors).filter(([, c]) => c !== s.palette.off).length;
      assert.strictEqual(lit, 2 * (move.muscles.primary.length + move.muscles.secondary.length), id + ': nothing else is lit');
      assert.notDeepStrictEqual(s.colors, before, id + ': colours changed without a reload');
      before = s.colors;
      assert.ok(s.meshes >= 50, 'the block mannequin is on the stage');
    }
    // it moves
    await pg.getByRole('button', { name: names.squat }).click();
    const y1 = await pg.evaluate(() => window.__lab.state().pelvisY);
    await pg.waitForFunction((y) => Math.abs(window.__lab.state().pelvisY - y) > 0.02, y1, { timeout: 20000 });
    // the picture is not empty: the middle of the canvas is not the background colour everywhere
    const painted = await pg.evaluate(() => window.__lab.painted());
    assert.ok(painted > 0.02, 'the mannequin covers part of the picture (' + painted + ')');
    assert.deepStrictEqual(errors, [], 'page errors');
  } finally { await b.close(); srv.close(); }
});

test('CA-9 with "reduce motion" the mannequin stands still on the middle pose', { timeout: 120000 }, async () => {
  const { srv, base } = await abrir();
  const b = await browser();
  try {
    const ctx = await b.newContext({ reducedMotion: 'reduce', viewport: { width: 360, height: 760 } });
    const pg = await ctx.newPage();
    await pg.goto(base + 'laboratorio/movimentos/index.html');
    await pg.waitForFunction(() => window.__lab && window.__lab.ready, null, { timeout: 60000 });
    await pg.getByRole('button', { name: 'Agachamento' }).click();
    await pg.waitForFunction(() => window.__lab.state().exercise === 'squat');
    const a = await pg.evaluate(() => window.__lab.state());
    await pg.waitForTimeout(700);
    const c = await pg.evaluate(() => window.__lab.state());
    assert.strictEqual(a.pelvisY, c.pelvisY, 'it does not move');
    assert.ok(a.phase > 0.45 && a.phase < 0.55, 'it shows the middle of the movement');
  } finally { await b.close(); srv.close(); }
});
