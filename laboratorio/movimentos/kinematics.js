// Forward kinematics of the block mannequin. Pure numbers: no screen, no clock, no library.
// Axes: X to the mannequin's left, Y up, Z to its front. Matrices are 4x4, column-major (the layout Three.js uses).
export const DEG = Math.PI / 180;

export const identity = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
export function mul(a, b) {
  const o = new Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
}
export function rotation(axis, deg) {
  const c = Math.cos(deg * DEG), s = Math.sin(deg * DEG);
  if (axis === 'x') return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1];
  if (axis === 'y') return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1];
  return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
}
export const translation = (v) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, v[0], v[1], v[2], 1];
export const point = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
export const direction = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2], m[1] * p[0] + m[5] * p[1] + m[9] * p[2], m[2] * p[0] + m[6] * p[1] + m[10] * p[2]];
/** A world direction seen from inside a frame (rotation part transposed). */
export const inverseDirection = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[4] * p[0] + m[5] * p[1] + m[6] * p[2], m[8] * p[0] + m[9] * p[1] + m[10] * p[2]];

/** Rotation of the whole body: [pitch about X, yaw about Y, roll about Z], in degrees. Roll is applied first. */
export const rootRotation = (r) => mul(mul(rotation('y', r[1]), rotation('x', r[0])), rotation('z', r[2]));

/** Rotation of one joint from its clinical angles. Fixed order: Z (to the side), then X (bend), then Y (twist). */
export function jointRotation(bone, angles = {}) {
  let m = identity();
  for (const axis of ['z', 'x', 'y']) for (const [name, d] of Object.entries(bone.dofs || {})) if (d.axis === axis) m = mul(m, rotation(axis, d.sign * (angles[name] || 0)));
  return m;
}

/**
 * Where every bone and every named point is, in metres.
 * pose = { root: [pitch, yaw, roll], joints: { bone: { dof: degrees } }, anchor: { point, at: [x, y, z] } }
 */
export function solve(skeleton, pose) {
  const H = skeleton.height, matrices = {}, points = {};
  for (const b of skeleton.bones) {
    const local = b.parent ? jointRotation(b, pose.joints && pose.joints[b.name]) : rootRotation(pose.root || [0, 0, 0]);
    const at = translation(b.offset.map((v) => v * H));
    matrices[b.name] = b.parent ? mul(mul(matrices[b.parent], at), local) : mul(at, local);
  }
  for (const p of skeleton.points) points[p.name] = point(matrices[p.bone], p.at.map((v) => v * H));
  if (pose.anchor) {
    const d = pose.anchor.at.map((v, i) => v - points[pose.anchor.point][i]);
    for (const p of Object.values(points)) { p[0] += d[0]; p[1] += d[1]; p[2] += d[2]; }
    for (const m of Object.values(matrices)) { m[12] += d[0]; m[13] += d[1]; m[14] += d[2]; }
  }
  for (const name of Object.keys(points)) {
    if (!name.endsWith('_l')) continue;
    const base = name.slice(0, -2), r = points[base + '_r'];
    if (r) points['mid_' + base] = points[name].map((v, i) => (v + r[i]) / 2);
  }
  return { matrices, points };
}

const mix = (a, b, k) => a + (b - a) * k;

/** The pose of a movement at a moment (seconds). Straight line between the two nearest key poses. */
export function poseAt(move, seconds) {
  const u = move.loop === false ? Math.min(Math.max(seconds / move.duration, 0), 1) : (((seconds / move.duration) % 1) + 1) % 1;
  const f = move.keyframes;
  let i = 0;
  while (i < f.length - 2 && f[i + 1].t <= u) i++;
  const a = f[i], b = f[i + 1], k = b.t === a.t ? 0 : Math.min(Math.max((u - a.t) / (b.t - a.t), 0), 1);
  const joints = {};
  for (const [bone, dofs] of Object.entries(a.joints)) {
    joints[bone] = {};
    for (const [dof, v] of Object.entries(dofs)) joints[bone][dof] = mix(v, b.joints[bone][dof], k);
  }
  return { phase: u, root: a.root.map((v, n) => mix(v, b.root[n], k)), joints, anchor: move.anchor };
}

/** Centre of mass from the mass share of each body part (the middle of each part). */
export function centerOfMass(skeleton, points) {
  const c = [0, 0, 0];
  let total = 0;
  for (const s of skeleton.segments) {
    const a = points[s.from], b = points[s.to];
    for (let i = 0; i < 3; i++) c[i] += s.mass * (a[i] + b[i]) / 2;
    total += s.mass;
  }
  return c.map((v) => v / total);
}
