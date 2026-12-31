// Builds the two bodies (same mesh, two shapes) and the muscle weights for the still picture.
// Usage: node laboratorio/corpo/build.js <folder with the MakeHuman data (mpfb2/src/mpfb/data)> <output json>
// The MakeHuman base mesh and targets are CC0; they are read from outside this repository.
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const [dataDir, outFile] = process.argv.slice(2);
if (!dataDir || !outFile) { console.error('usage: build.js <data dir> <out.json>'); process.exit(1); }

function readObj(file) {
  const v = []; const groups = {}; let cur = '';
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (line.startsWith('v ')) { const p = line.split(/\s+/); v.push([+p[1], +p[2], +p[3]]); }
    else if (line.startsWith('g ')) cur = line.split(/\s+/)[1];
    else if (line.startsWith('f ')) (groups[cur] = groups[cur] || []).push(line.trim().split(/\s+/).slice(1).map((s) => parseInt(s, 10) - 1));
  }
  return { v, groups };
}

function readTarget(rel) {
  const txt = zlib.gunzipSync(fs.readFileSync(path.join(dataDir, 'targets', rel))).toString('utf8');
  const out = [];
  for (const line of txt.split('\n')) {
    if (!line || line[0] === '#') continue;
    const p = line.trim().split(/\s+/);
    if (p.length === 4) out.push([+p[0], +p[1], +p[2], +p[3]]);
  }
  return out;
}

function shape(base, mix) {
  const v = base.map((p) => p.slice());
  for (const [rel, w] of mix) for (const [i, x, y, z] of readTarget(rel)) { v[i][0] += x * w; v[i][1] += y * w; v[i][2] += z * w; }
  return v;
}

const obj = readObj(path.join(dataDir, '3dobjs', 'base.obj'));
const third = 1 / 3;
const mixOf = (sex, muscle, extra) => [
  [`macrodetails/african-${sex}-young.target.gz`, third],
  [`macrodetails/asian-${sex}-young.target.gz`, third],
  [`macrodetails/caucasian-${sex}-young.target.gz`, third],
  [`macrodetails/universal-${sex}-young-maxmuscle-averageweight.target.gz`, muscle],
].concat(extra || []);
// The see-through picture (glass.html) needs more relief, so it uses a more trained version of the same two shapes.
const trained = (k) => ['arms/@-upperarm-muscle-incr', 'arms/@-lowerarm-muscle-incr', 'arms/@-upperarm-shoulder-muscle-incr',
  'legs/@-upperleg-muscle-incr', 'legs/@-lowerleg-muscle-incr'].flatMap((t) => ['l', 'r'].map((s) => [t.replace('@', s) + '.target.gz', k]));
// The woman of the laboratory page has her own frame, she is not the man in another size. The man stays as the owner approved him (30/12/2026).
const both = (list) => list.flatMap(([t, k]) => (t.includes('@') ? ['l', 'r'].map((s) => [t.replace('@', s) + '.target.gz', k]) : [[t + '.target.gz', k]]));
const WOMAN = both([['macrodetails/universal-female-young-averagemuscle-averageweight', .65], ['macrodetails/universal-female-young-maxmuscle-averageweight', .35], ['macrodetails/proportions/female-young-averagemuscle-averageweight-idealproportions', .6],
  ['breast/female-young-averagemuscle-averageweight-maxcup-averagefirmness', .5], ['torso/measure-shoulder-dist-decr', .4], ['torso/measure-waist-circ-decr', .5], ['torso/measure-hips-circ-incr', .4], ['buttocks/buttocks-volume-incr', .12],
  ['neck/measure-neck-circ-decr', .6], ['head/head-oval', .6], ['chin/chin-width-decr', .5], ['hands/@-hand-scale-decr', .4], ['arms/measure-upperarm-circ-decr', .3]]);
const bodies = {
  him: shape(obj.v, mixOf('male', 0.6)), her: shape(obj.v, mixOf('female', 0.3)),
  himFit: shape(obj.v, mixOf('male', 1, trained(0.35))), herFit: shape(obj.v, mixOf('female', 0).concat(WOMAN)),
};

// Only the body: helpers and joint markers stay out of the picture.
const faces = obj.groups.body;
const used = new Map(); const order = [];
for (const f of faces) for (const i of f) if (!used.has(i)) { used.set(i, order.length); order.push(i); }
const index = [];
for (const f of faces) { const [a, b, c, d] = f.map((i) => used.get(i)); index.push(a, b, c, a, c, d); }

const joint = (v, name) => {
  const ids = new Set(); for (const f of obj.groups[name]) for (const i of f) ids.add(i);
  const c = [0, 0, 0]; for (const i of ids) for (let k = 0; k < 3; k++) c[k] += v[i][k] / ids.size; return c;
};

// Vertex normals of the base, to tell front from back.
function normals(v) {
  const n = order.map(() => [0, 0, 0]);
  for (let t = 0; t < index.length; t += 3) {
    const [a, b, c] = [index[t], index[t + 1], index[t + 2]];
    const A = v[order[a]], B = v[order[b]], C = v[order[c]];
    const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], w = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
    const x = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    for (const i of [a, b, c]) for (let k = 0; k < 3; k++) n[i][k] += x[k];
  }
  return n.map((p) => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; });
}

const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

// The muscle weights are measured on the base mesh, once, and serve both bodies (same mesh).
// Groups for this picture: chest (main), front shoulder and triceps (helpers). Rough regions, to be painted
// properly against an anatomy atlas before any real use.
function weights() {
  const v = obj.v; const n = normals(v);
  const sh = joint(v, 'joint-l-shoulder'), el = joint(v, 'joint-l-elbow'), s1 = joint(v, 'joint-spine-1'), s2 = joint(v, 'joint-spine-2');
  const arm = [el[0] - sh[0], el[1] - sh[1], el[2] - sh[2]]; const armLen = Math.hypot(...arm); const ax = arm.map((k) => k / armLen);
  const chest = [], delt = [], tri = [];
  order.forEach((src, i) => {
    const p = v[src]; const x = Math.abs(p[0]); const nz = n[i][2];
    // chest: front of the upper trunk, from the breastbone to the armpit
    const cy = (sh[1] + s2[1]) / 2 + 0.3, ry = (sh[1] - s2[1]) / 2 * 0.74;
    const cx = sh[0] * 0.52, rx = sh[0] * 0.6;
    const d = Math.hypot((x - cx) / rx, (p[1] - cy) / ry);
    chest.push((1 - smooth(0.7, 1.05, d)) * smooth(-0.05, 0.45, nz) * smooth(0.03, 0.2, x));
    // along the arm
    const r = [x - sh[0], p[1] - sh[1], p[2] - sh[2]];
    const t = (r[0] * ax[0] + r[1] * ax[1] + r[2] * ax[2]) / armLen;
    const off = [r[0] - ax[0] * t * armLen, r[1] - ax[1] * t * armLen, r[2] - ax[2] * t * armLen];
    const rad = Math.hypot(...off);
    const onArm = rad < 0.95 ? 1 : 0;
    // shoulder cap, front and side
    const dd = Math.hypot(r[0] - 0.15, r[1] + 0.05, r[2]);
    delt.push((1 - smooth(0.62, 0.8, dd)) * smooth(-0.35, 0.05, nz) * smooth(-0.25, -0.05, r[0] - 0.0 + (p[1] - sh[1]) * 0.6));
    // back of the upper arm
    tri.push(onArm * smooth(0.22, 0.36, t) * (1 - smooth(0.8, 0.95, t)) * smooth(0.1, 0.45, -nz));
  });
  return { chest, delt, tri };
}

// A neutral mannequin: small anatomical detail on the chest and between the legs is smoothed away.
function neutral(v) {
  const near = order.map(() => new Set());
  for (let t = 0; t < index.length; t += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { near[index[t + a]].add(index[t + b]); near[index[t + b]].add(index[t + a]); }
  const sh = joint(obj.v, 'joint-l-shoulder'), s2 = joint(obj.v, 'joint-spine-2'), leg = joint(obj.v, 'joint-l-upper-leg');
  const relax = (mask, passes, k) => {
    for (let pass = 0; pass < passes; pass++) {
      order.forEach((src, i) => {
        if (mask[i] <= 0) return;
        const c = [0, 0, 0]; for (const j of near[i]) for (let q = 0; q < 3; q++) c[q] += v[order[j]][q] / near[i].size;
        v[src] = v[src].map((p, q) => p + (c[q] - p) * k * mask[i]);
      });
    }
  };
  // between the legs: a light pass
  relax(order.map((src) => {
    const p = obj.v[src]; const x = Math.abs(p[0]);
    return (1 - smooth(0.5, 0.9, x)) * smooth(leg[1] - 1.6, leg[1] - 1.1, p[1]) * (1 - smooth(leg[1] - 0.1, leg[1] + 0.4, p[1]));
  }), 14, 0.6);
  // chest: a small disc around the tip of each side is rebuilt as a smooth patch held by its rim
  for (const side of [1, -1]) {
    let tip = -1;
    order.forEach((src, i) => {
      const p = v[src]; const x = p[0] * side;
      if (x > 0.4 && x < sh[0] && p[1] > s2[1] + 0.2 && p[1] < sh[1] - 0.6 && (tip < 0 || p[2] > v[order[tip]][2])) tip = i;
    });
    const c = v[order[tip]].slice();
    relax(order.map((src) => (Math.hypot(v[src][0] - c[0], v[src][1] - c[1], v[src][2] - c[2]) < 0.42 ? 1 : 0)), 400, 1);
  }
}
Object.values(bodies).forEach(neutral);

const w = weights();
const round = (a, k) => a.map((x) => Math.round(x * k) / k);
const joints = Object.fromEntries(Object.keys(obj.groups).filter((g) => g.startsWith('joint-') && !g.startsWith('joint-r-')).map((g) => [g.slice(6), joint(obj.v, g).map((x) => Math.round(x * 1000) / 1000)]));
const out = {
  note: 'Generated by build.js from the MakeHuman base mesh (CC0). Never edited by hand.',
  index, joints, normals: round(normals(obj.v).flat(), 1000),
  him: round(order.flatMap((i) => bodies.him[i]), 1000),
  her: round(order.flatMap((i) => bodies.her[i]), 1000),
  himFit: round(order.flatMap((i) => bodies.himFit[i]), 1000),
  herFit: round(order.flatMap((i) => bodies.herFit[i]), 1000),
  base: round(order.flatMap((i) => obj.v[i]), 1000),
  main: round(w.chest, 100),
  help: round(w.delt.map((d, i) => Math.max(d, w.tri[i])), 100),
};
fs.writeFileSync(outFile, JSON.stringify(out));
console.log('vertices', order.length, 'triangles', index.length / 3, 'bytes', fs.statSync(outFile).size);
