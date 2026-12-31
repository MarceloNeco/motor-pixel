// The muscle map of the see-through body: outlines written by hand on the base mesh, front and back, one side only
// (the other side is the mirror). Units are those of the MakeHuman base mesh. Rough shapes for a picture to approve:
// they must be checked against an anatomy atlas before any real use.
// [name, closed outline, role]; role: 'main', 'help' or nothing.
export const FRONT = [
  ['chest', [[.07, 5.1], [.5, 5.32], [1.05, 5.4], [1.5, 5.28], [1.72, 5.02], [1.46, 4.74], [1.22, 4.34], [.92, 4.08], [.5, 4.0], [.1, 4.14]], 'main'],
  ['shoulder', [[1.15, 5.56], [1.6, 5.72], [1.98, 5.6], [2.36, 5.2], [2.52, 4.82], [2.42, 4.58], [2.15, 4.8], [1.86, 5.08], [1.52, 5.36]], 'help'],
  ['biceps', [[1.96, 4.92], [2.25, 4.72], [2.62, 4.36], [2.92, 3.95], [2.96, 3.62], [2.7, 3.64], [2.3, 4.08], [1.98, 4.5]]],
  ['forearm out', [[3.02, 3.92], [3.4, 3.62], [3.82, 3.12], [4.12, 2.66], [3.84, 2.8], [3.4, 3.2], [3.04, 3.56]]],
  ['forearm in', [[2.94, 3.44], [3.3, 3.12], [3.74, 2.72], [3.98, 2.5], [3.6, 2.68], [3.14, 3.0], [2.88, 3.24]]],
  ['neck', [[.42, 6.12], [.6, 5.9], [1.05, 5.74], [.86, 5.6], [.5, 5.68]]],
  ['neck front', [[.1, 5.5], [.24, 5.5], [.42, 6.05], [.46, 6.4], [.36, 6.3], [.22, 5.9]]],
  ['abs 1', [[.05, 3.5], [.34, 3.56], [.52, 3.36], [.5, 3.06], [.28, 2.96], [.05, 3.0]]],
  ['abs 2', [[.05, 2.92], [.28, 2.88], [.51, 2.94], [.52, 2.52], [.28, 2.4], [.05, 2.44]]],
  ['abs 3', [[.05, 2.36], [.28, 2.32], [.52, 2.42], [.52, 1.98], [.3, 1.84], [.12, 1.96]]],
  ['abs 4', [[.12, 1.68], [.32, 1.76], [.54, 1.88], [.52, 1.2], [.34, .62], [.05, .36], [.05, 1.1]]],
  ['side 1', [[.98, 3.74], [1.2, 3.96], [1.28, 3.72], [1.12, 3.54]]],
  ['side 2', [[.86, 3.46], [1.1, 3.5], [1.24, 3.36], [1.04, 3.2]]],
  ['side 3', [[.74, 3.14], [1.0, 3.14], [1.18, 2.98], [.96, 2.84]]],
  ['side 4', [[.64, 2.76], [.9, 2.76], [1.14, 2.6], [1.2, 2.2], [1.3, 1.82], [.96, 1.5], [.66, 1.7]]],
  ['thigh middle', [[1.12, .6], [1.36, -.3], [1.46, -1.5], [1.36, -2.7], [1.2, -2.86], [1.02, -2.2], [.94, -1.1], [.96, -.1]]],
  ['thigh out', [[1.56, .2], [1.84, -.9], [1.88, -2.1], [1.78, -3.0], [1.6, -3.1], [1.5, -2.5], [1.56, -1.2]]],
  ['thigh in', [[.82, -1.4], [.96, -2.2], [1.16, -2.92], [1.2, -3.3], [1.08, -3.46], [.96, -3.0], [.82, -2.2]]],
  ['knee', [[1.44, -3.18], [1.62, -3.4], [1.6, -3.72], [1.42, -3.86], [1.26, -3.66], [1.26, -3.36]]],
  ['shin', [[1.72, -4.3], [1.98, -5.0], [2.18, -6.0], [2.16, -6.8], [2.0, -6.3], [1.8, -5.4], [1.64, -4.7]]],
  ['calf edge out', [[2.0, -4.1], [2.24, -4.6], [2.32, -5.5], [2.24, -5.7], [2.08, -4.9]]],
  ['calf edge in', [[1.3, -4.4], [1.48, -4.7], [1.68, -5.5], [1.8, -6.1], [1.62, -5.8], [1.4, -5.1]]],
];
export const BACK = [
  ['neck back', [[.04, 6.35], [.36, 6.2], [.6, 5.94], [.7, 5.66], [.4, 5.5], [.04, 5.46]]],
  ['upper back', [[.04, 5.4], [.4, 5.44], [.76, 5.6], [1.1, 5.72], [1.42, 5.56], [1.06, 5.3], [.58, 4.86], [.26, 4.1], [.04, 3.4]]],
  ['shoulder back', [[1.3, 5.44], [1.62, 5.68], [2.0, 5.56], [2.32, 5.2], [2.48, 4.84], [2.36, 4.68], [2.0, 4.94], [1.6, 5.14]], 'help'],
  ['triceps out', [[2.04, 4.86], [2.38, 4.62], [2.74, 4.2], [2.94, 3.84], [2.78, 3.8], [2.5, 4.02], [2.2, 4.44]], 'help'],
  ['triceps in', [[1.72, 4.82], [1.98, 4.82], [2.14, 4.44], [2.44, 4.0], [2.66, 3.7], [2.56, 3.56], [2.2, 3.92], [1.84, 4.4]], 'help'],
  ['forearm out', [[3.04, 3.94], [3.4, 3.64], [3.84, 3.14], [4.14, 2.72], [3.8, 2.94], [3.36, 3.32], [3.0, 3.64]]],
  ['forearm in', [[2.86, 3.44], [3.24, 3.26], [3.7, 2.86], [4.0, 2.54], [3.6, 2.72], [3.1, 3.02]]],
  ['shoulder blade', [[.66, 4.78], [1.06, 5.14], [1.48, 5.08], [1.6, 4.8], [1.3, 4.5], [.92, 4.34], [.7, 4.46]]],
  ['back wing', [[.34, 3.94], [.62, 4.3], [1.0, 4.26], [1.42, 4.36], [1.34, 3.7], [1.16, 3.0], [.76, 2.4], [.4, 2.04], [.34, 2.9]]],
  ['spine', [[.05, 3.2], [.24, 3.6], [.27, 2.6], [.32, 1.9], [.2, 1.5], [.05, 1.4]]],
  ['side back', [[1.12, 2.74], [1.22, 2.3], [1.38, 1.8], [1.0, 1.56], [.62, 1.76], [.62, 2.06], [.9, 2.36]]],
  ['thigh back out', [[1.3, -.5], [1.64, -.9], [1.76, -2.2], [1.8, -3.2], [1.68, -3.5], [1.5, -2.7], [1.34, -1.6]]],
  ['thigh back in', [[.62, -.8], [1.14, -.7], [1.24, -1.8], [1.36, -2.8], [1.24, -3.5], [1.08, -3.2], [.88, -2.2]]],
  ['calf out', [[1.76, -3.9], [2.08, -4.1], [2.32, -4.7], [2.3, -5.3], [2.08, -5.66], [1.86, -5.3], [1.76, -4.6]]],
  ['calf in', [[1.26, -4.1], [1.54, -3.92], [1.68, -4.4], [1.8, -5.3], [1.74, -5.8], [1.52, -5.5], [1.32, -4.8]]],
  ['glute', [[.12, .95], [.5, 1.2], [1.1, 1.0], [1.52, .4], [1.5, -.15], [1.12, -.5], [.5, -.55], [.14, -.2]]],
  ['heel cord', [[1.84, -5.9], [2.06, -5.86], [2.24, -6.6], [2.3, -7.3], [2.16, -7.3], [2.0, -6.6]]],
];
// Where the fibres of a lit muscle run to.
export const PULL = { chest: [2.2, 5.0], shoulder: [2.6, 4.4], 'shoulder back': [2.6, 4.4], 'triceps out': [3.1, 3.5], 'triceps in': [2.9, 3.3] };

// The groups a person can light, in the order of their number in data/places-*.png. An outline of no group is only drawn (LOOSE).
export const GROUPS = {
  neck: ['neck', 'neck front', 'neck back'], chest: ['chest'], shoulders: ['shoulder', 'shoulder back'], biceps: ['biceps'], triceps: ['triceps out', 'triceps in'], forearms: ['forearm out', 'forearm in'],
  belly: ['abs 1', 'abs 2', 'abs 3', 'abs 4'], sides: ['side 4', 'side 1', 'side 2', 'side 3'],
  backUp: ['upper back', 'shoulder blade'], backSide: ['back wing'], lumbar: ['spine', 'side back'], glutes: ['glute'],
  thighFront: ['thigh middle', 'thigh out', 'thigh in'], thighBack: ['thigh back in', 'thigh back out'], calves: ['calf in', 'calf out', 'calf edge out', 'calf edge in'], shins: ['shin'],
};
export const LOOSE = ['knee', 'heel cord'];
export const STEP = 15; // from one group to the next, in the greys of places-*.png

const middle = (points) => points.reduce((s, p) => [s[0] + p[0] / points.length, s[1] + p[1] / points.length], [0, 0]);
// Without a written target the fibres run to the end of the muscle farthest from its middle.
const pullOf = (points) => {
  const m = middle(points), far = points.reduce((a, b) => (Math.hypot(b[0] - m[0], b[1] - m[1]) > Math.hypot(a[0] - m[0], a[1] - m[1]) ? b : a));
  return [m[0] + (far[0] - m[0]) * 1.25, m[1] + (far[1] - m[1]) * 1.25];
};

const UNIT = 236;
export const BOX = { x: 5.2, top: 8.7, bottom: -8.6 };
const px = ([x, y]) => [x * UNIT, (BOX.top - y) * UNIT];

function outline(points) {
  const p = points.map(px), n = p.length, path = new Path2D();
  path.moveTo(...p[0]);
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [p[(i + n - 1) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]];
    path.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
  path.closePath();
  return path;
}

const sheet = () => Object.assign(document.createElement('canvas'), { width: Math.round(BOX.x * UNIT), height: Math.round((BOX.top - BOX.bottom) * UNIT) });

// heat: the lit muscle is hottest in its belly and cools towards the edge, instead of one flat colour.
// heat 'fit': the same, with the belly in proportion to each muscle, so that small ones get hot too.
// One picture per side. Red: the light that gathers at the edge of each muscle. Green: main. Blue: helper.
export function paint(list, only, heat) {
  const out = sheet(), g = out.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, out.width, out.height);
  g.globalCompositeOperation = 'lighter';
  for (const [name, points, role] of list) {
    const path = outline(points);
    g.save(); g.clip(path);
    for (const [w, blur, a] of [[34, 15, .5], [9, 4, .8]]) { g.filter = `blur(${blur}px)`; g.lineWidth = w; g.strokeStyle = `rgba(255,0,0,${a})`; g.stroke(path); }
    g.restore();
    if (!role || (only && !only.test(name))) continue;
    const [r, l] = role === 'main' ? ['rgba(0,215,0,1)', 'rgba(0,0,0,.62)'] : ['rgba(0,0,215,1)', 'rgba(0,0,0,.62)'];
    const lit = sheet(), q = lit.getContext('2d');
    if (heat) {
      q.save(); q.clip(path); q.fillStyle = role === 'main' ? 'rgb(0,60,0)' : 'rgb(0,0,60)'; q.fillRect(0, 0, lit.width, lit.height);
      const wide = role === 'main' ? 46 : 26, half = Math.min(...points.map((p) => Math.hypot(p[0] - middle(points)[0], p[1] - middle(points)[1])));
      q.filter = `blur(${heat === 'fit' ? Math.min(wide, half * UNIT * .3) : wide}px)`; q.fillStyle = r; q.fill(path); q.restore();
    } else { q.filter = 'blur(5px)'; q.fillStyle = r; q.fill(path); }
    q.filter = 'blur(1.4px)';
    q.globalCompositeOperation = 'source-atop'; q.strokeStyle = l; q.lineWidth = 3.4;
    const to = px(PULL[name] || pullOf(points)), from = points.map(px);
    const mid = middle(from);
    const base = Math.atan2(mid[1] - to[1], mid[0] - to[0]);
    for (let k = -22; k <= 22; k++) {
      const t = base + k * .052, far = 640;
      if (heat !== 'fit' || k === -22) q.beginPath();
      q.moveTo(...to);
      q.quadraticCurveTo(to[0] + Math.cos(t * .7 + base * .3) * far * .5, to[1] + Math.sin(t * .7 + base * .3) * far * .5, to[0] + Math.cos(t) * far, to[1] + Math.sin(t) * far);
      if (heat !== 'fit' || k === 22) q.stroke(); // one stroke for all is much faster when every muscle is painted
    }
    g.drawImage(lit, 0, 0);
  }
  return out;
}

// Which group each place belongs to, as flat greys (STEP), a little wider than the outline so that its soft edge is covered.
export function places(list) {
  const out = sheet(), g = out.getContext('2d'), names = Object.keys(GROUPS);
  g.fillStyle = '#000'; g.fillRect(0, 0, out.width, out.height); g.lineJoin = 'round';
  const step = (name) => (names.findIndex((k) => GROUPS[k].includes(name)) + 1) * STEP;
  for (const wide of [16, 0]) for (const [name, points] of list) {
    const v = step(name); if (!v) continue;
    g.fillStyle = g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = wide; const path = outline(points);
    if (wide) g.stroke(path); g.fill(path);
  }
  // the canvas softens the edges, and a mean of two greys is the number of a third muscle: each point takes the grey most seen around it
  const w = out.width, h = out.height, from = g.getImageData(0, 0, w, h), to = g.createImageData(w, h), count = new Uint8Array(256), R = 4;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let best = 0, most = 0; count.fill(0);
    for (let b = Math.max(0, y - R); b <= Math.min(h - 1, y + R); b += 2) for (let a = Math.max(0, x - R); a <= Math.min(w - 1, x + R); a += 2) { const v = from.data[(b * w + a) * 4]; if (++count[v] > most) { most = count[v]; best = v; } }
    const i = (y * w + x) * 4; to.data[i] = to.data[i + 1] = to.data[i + 2] = best; to.data[i + 3] = 255;
  }
  g.putImageData(to, 0, 0);
  return out;
}

// The group under a place of the base mesh (front or back), or the nearest one up to `reach` away; null when there is none.
export function groupAt(front, x, y, reach = .4) {
  let best = null, near = reach; x = Math.abs(x);
  for (const [name, p] of front ? FRONT : BACK) {
    const group = Object.keys(GROUPS).find((k) => GROUPS[k].includes(name)); if (!group) continue;
    let inside = false, d = 99;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [ax, ay] = p[j], [bx, by] = p[i];
      if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
      const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
      d = Math.min(d, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)));
    }
    if (inside) return group;
    if (d < near) { near = d; best = group; }
  }
  return best;
}

// The middle of a group in front and behind (null where that side does not show it): of the first outline of its list found there.
export const middles = (group) => [FRONT, BACK].map((list) => { const name = GROUPS[group].find((n) => list.some((l) => l[0] === n)); return name ? middle(list.find((l) => l[0] === name)[1]) : null; });
