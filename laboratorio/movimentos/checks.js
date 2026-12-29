// The automatic conference of a movement: joint limits, posture, supports, loop, both sides and balance.
// Pure numbers. Every failure says its kind, so a test can ask "was it refused for the right reason?".
import { solve, poseAt, centerOfMass, DEG } from './kinematics.js';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const angleBetween = (a, b) => Math.acos(Math.min(1, Math.max(-1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (len(a) * len(b) || 1)))) / DEG;
const round = (v) => Math.round(v * 1000) / 1000;

/** Convex outline of points on the floor ([x, z] pairs), counter-clockwise. */
function outline(pts) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list) => { const h = []; for (const q of list) { while (h.length >= 2 && cross(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
  return [...half(p), ...half(p.reverse())];
}
/** How far a point is outside the outline (0 or less = inside). */
function outside(hull, q) {
  if (hull.length < 3) {
    const [a, b] = [hull[0], hull[hull.length - 1]];
    const ab = [b[0] - a[0], b[1] - a[1]], l2 = ab[0] * ab[0] + ab[1] * ab[1];
    const k = l2 ? Math.min(1, Math.max(0, ((q[0] - a[0]) * ab[0] + (q[1] - a[1]) * ab[1]) / l2)) : 0;
    return Math.hypot(q[0] - a[0] - ab[0] * k, q[1] - a[1] - ab[1] * k);
  }
  let worst = -Infinity;
  for (let i = 0; i < hull.length; i++) {
    const a = hull[i], b = hull[(i + 1) % hull.length], e = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(e[0], e[1]) || 1;
    worst = Math.max(worst, ((q[0] - a[0]) * e[1] - (q[1] - a[1]) * e[0]) / l);
  }
  return worst;
}

function flat(pose) {
  const o = { 'root.pitch': pose.root[0], 'root.yaw': pose.root[1], 'root.roll': pose.root[2] };
  for (const [bone, dofs] of Object.entries(pose.joints)) for (const [dof, v] of Object.entries(dofs)) o[bone + '.' + dof] = v;
  return o;
}

export function check(skeleton, move, { samples = 120, maxSpeed = 300 } = {}) {
  const failures = [], seen = new Set();
  const fail = (kind, detail) => { const key = kind + '|' + detail.replace(/[-\d.]+/g, '#'); if (!seen.has(key)) { seen.add(key); failures.push({ kind, detail }); } };
  const bones = Object.fromEntries(skeleton.bones.map((b) => [b.name, b]));
  const frames = [];
  for (let i = 0; i < samples; i++) {
    const pose = poseAt(move, (i / samples) * move.duration);
    frames.push({ u: i / samples, pose, ...solve(skeleton, pose) });
  }
  const near = (phase) => frames.reduce((a, b) => (Math.abs(b.u - phase) < Math.abs(a.u - phase) ? b : a));

  // 1. joint limits, on the sampled frames and on the key poses themselves
  const limit = (joints, where) => {
    for (const [bone, dofs] of Object.entries(joints)) for (const [dof, v] of Object.entries(dofs)) {
      const d = bones[bone] && bones[bone].dofs && bones[bone].dofs[dof];
      if (!d) { fail('limit', bone + '.' + dof + ' does not exist in the skeleton'); continue; }
      if (v < d.min - 1e-6 || v > d.max + 1e-6) fail('limit', bone + '.' + dof + ' = ' + round(v) + ' is outside ' + d.min + ' to ' + d.max + ' (' + where + ')');
    }
  };
  for (const f of frames) limit(f.pose.joints, 'frame');
  for (const k of move.keyframes) limit(k.joints, 'key pose');

  // 2. posture rules written in the movement itself
  for (const r of move.rules || []) {
    const list = r.phase === undefined ? frames : [near(r.phase)];
    for (const f of list) {
      const P = f.points;
      if (r.type === 'collinear') {
        const a = angleBetween(sub(P[r.points[1]], P[r.points[0]]), sub(P[r.points[2]], P[r.points[1]]));
        if (a > r.maxDeg) fail('rule', r.points.join(', ') + ' are ' + round(a) + ' degrees out of line (limit ' + r.maxDeg + ')');
      } else if (r.type === 'over') {
        const d = Math.hypot(P[r.a][0] - P[r.b][0], P[r.a][2] - P[r.b][2]);
        if (d > r.tol) fail('rule', r.a + ' is ' + round(d) + ' m away from over ' + r.b + ' (limit ' + r.tol + ')');
      } else if (r.type === 'track') {
        const d = Math.abs(P[r.a][0] - P[r.b][0]);
        if (d > r.tol) fail('rule', r.a + ' is ' + round(d) + ' m to the side of ' + r.b + ' (limit ' + r.tol + ')');
      } else if (r.type === 'angleAt') {
        const v = sub(P[r.to], P[r.from]), a = Math.asin(Math.min(1, Math.max(-1, v[1] / (len(v) || 1)))) / DEG;
        if (Math.abs(a - r.toHorizontal) > r.tol) fail('rule', r.from + ' to ' + r.to + ' is at ' + round(a) + ' degrees from the floor, expected ' + r.toHorizontal + ' (tolerance ' + r.tol + ')');
      } else if (r.type === 'jointAt' || r.type === 'jointAlways') {
        const v = f.pose.joints[r.joint][r.dof];
        if (v < r.min || v > r.max) fail('rule', r.joint + '.' + r.dof + ' = ' + round(v) + ', expected ' + r.min + ' to ' + r.max);
      } else fail('rule', 'unknown rule type ' + r.type);
    }
  }

  // 3. supports stay where they are; nothing goes through the floor
  for (const c of move.contacts || []) for (const name of c.points) {
    const first = frames[0].points[name], height = c.height || 0;
    for (const f of frames) {
      const p = f.points[name];
      if (Math.abs(p[1] - height) > c.tolHeight) fail('contact', name + ' is at ' + round(p[1]) + ' m, expected ' + height + ' (tolerance ' + c.tolHeight + ')');
      const slide = Math.hypot(p[0] - first[0], p[2] - first[2]);
      if (slide > c.tolSlide) fail('contact', name + ' slides ' + round(slide) + ' m (tolerance ' + c.tolSlide + ')');
    }
  }
  for (const f of frames) for (const [name, p] of Object.entries(f.points)) if (p[1] < -0.01) fail('floor', name + ' is ' + round(-p[1]) + ' m under the floor');

  // 4. the loop closes and there is no jump
  if (move.loop !== false) {
    const a = flat({ root: move.keyframes[0].root, joints: move.keyframes[0].joints });
    const z = move.keyframes[move.keyframes.length - 1];
    const b = flat({ root: z.root, joints: z.joints });
    for (const k of Object.keys(a)) if (Math.abs(a[k] - b[k]) > 0.01) fail('loop', k + ' starts at ' + round(a[k]) + ' and ends at ' + round(b[k]));
  }
  const dt = move.duration / samples;
  for (let i = 0; i < frames.length; i++) {
    const a = flat(frames[i].pose), b = flat(frames[(i + 1) % frames.length].pose);
    if (move.loop === false && i === frames.length - 1) break;
    for (const k of Object.keys(a)) {
      const speed = Math.abs(b[k] - a[k]) / dt;
      if (speed > maxSpeed) fail('smooth', k + ' turns at ' + Math.round(speed) + ' degrees a second (limit ' + maxSpeed + ')');
    }
  }

  // 5. both sides do the same, when the movement says it is symmetric
  if (move.symmetric) for (const k of move.keyframes) for (const [bone, dofs] of Object.entries(k.joints)) {
    if (!bone.endsWith('_l')) continue;
    const other = k.joints[bone.slice(0, -2) + '_r'] || {};
    for (const [dof, v] of Object.entries(dofs)) if (Math.abs(v - (other[dof] ?? NaN)) > 0.01 || Number.isNaN(other[dof] ?? NaN)) fail('symmetry', bone + '.' + dof + ' is not the same on the right side');
  }

  // 6. balance: the centre of mass stays over the supports
  const margin = move.balanceMargin || 0;
  const supports = (move.balance && move.balance.points) || (move.contacts || []).flatMap((c) => c.points);
  for (const f of frames) {
    const c = centerOfMass(skeleton, f.points);
    if (!supports.length) { if (Math.hypot(c[0] - frames[0].points[move.anchor.point][0], c[2] - frames[0].points[move.anchor.point][2]) > 0.35) fail('balance', 'the centre of mass is far from the anchored point'); continue; }
    const d = outside(outline(supports.map((n) => [f.points[n][0], f.points[n][2]])), [c[0], c[2]]);
    if (d > margin) fail('balance', 'the centre of mass is ' + round(d) + ' m outside the supports (margin ' + margin + ')');
  }
  return { failures, samples: frames.length };
}

/** Muscles against the outside source: same primary; every support the source names is in our list. */
export function checkMuscles(move, muscles, reference) {
  const failures = [], fail = (detail) => failures.push({ kind: 'muscle', detail });
  const known = new Set(muscles.groups.map((g) => g.id));
  const ref = reference.exercises[move.id];
  if (!ref) return { failures: [{ kind: 'muscle', detail: 'no source for ' + move.id }] };
  const ours = (list) => new Set(list.flatMap((x) => reference.map[x] || []));
  for (const x of [...move.muscles.primary, ...move.muscles.secondary]) if (!known.has(x)) fail('unknown muscle ' + x);
  for (const s of ref.sources) {
    const primary = ours(s.primary), secondary = ours(s.secondary);
    for (const x of move.muscles.primary) if (!primary.has(x)) fail(x + ' is primary here but not in ' + s.name);
    if (!move.muscles.primary.some((x) => primary.has(x))) fail('no primary muscle of ' + s.name + ' is primary here');
    for (const name of s.secondary) if (!(reference.map[name] || []).some((x) => move.muscles.secondary.includes(x) || move.muscles.primary.includes(x))) fail(name + ' is a support in ' + s.name + ' and is missing here');
    for (const x of move.muscles.secondary) if (!secondary.has(x) && !primary.has(x)) fail(x + ' is a support here but not in ' + s.name + ' (move it to "unconfirmed")');
  }
  return { failures };
}
