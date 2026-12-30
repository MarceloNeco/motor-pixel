// Says, for each point of the base mesh, its small region and which face of it, from the joints of the same mesh.
// The regions are ours, by position: good enough to say where it hurts, not an anatomy atlas.
'use strict';
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
// how far along the bone (0 to 1, free beyond the ends) and how far from it
function bone(p, a, b) { const d = sub(b, a), t = dot(sub(p, a), d) / dot(d, d), k = Math.min(1, Math.max(0, t)); return { t, d: Math.hypot(...sub(p, [a[0] + d[0] * k, a[1] + d[1] * k, a[2] + d[2] * k])) }; }

module.exports = function classify(points, normals, joints, ids) {
  const J = (n) => joints[n], id = (name) => { const k = ids.indexOf(name); if (k < 0) throw new Error(name); return k; };
  const FINGERS = ['thumb', 'index', 'middle', 'ring', 'little'], chain = (kind, n, last) => Array.from({ length: last - 1 }, (_, k) => [J(`l-${kind}-${n}-${k + 1}`), J(`l-${kind}-${n}-${k + 2}`)]);
  const fingers = [1, 2, 3, 4, 5].map((n) => chain('finger', n, 4)), toes = [1, 2, 3, 4, 5].map((n) => chain('toe', n, n === 1 ? 3 : 4));
  const nearest = (p, list) => list.map((c, k) => ({ k, d: Math.min(...c.map(([a, b]) => bone(p, a, b).d)), t: bone(p, c[0][0], c[c.length - 1][1]).t })).sort((a, b) => a.d - b.d)[0];
  const palmWay = unit(cross(sub(J('l-finger-5-1'), J('l-hand')), sub(J('l-finger-2-1'), J('l-hand'))));
  if (palmWay[0] > 0) palmWay.forEach((v, k) => { palmWay[k] = -v; }); // the palms look at the body
  const regions = [], faces = [];
  points.forEach(([px, y, z], i) => {
    const x = Math.abs(px), p = [x, y, z], n = [normals[i][0] * (px < 0 ? -1 : 1), normals[i][1], normals[i][2]];
    const front = n[2] > 0, side = Math.abs(n[0]) > .72;
    const face = () => (Math.abs(n[2]) > .62 ? (front ? 1 : 2) : n[1] > .8 ? 5 : n[0] > 0 ? 3 : 4), round = () => (Math.abs(n[2]) > .55 ? (front ? 1 : 2) : 9);
    let r, f = 0;
    const upper = bone(p, J('l-shoulder'), J('l-elbow')), lower = bone(p, J('l-elbow'), J('l-hand'));
    const hand = x > 3.3 && z > .9 && y < 2.9, arm = hand || (x > 1.3 && y > 1 && Math.min(upper.d, lower.d) < 1 && (upper.t > .3 || x > 2));
    if (hand && lower.t > .86) {
      const q = nearest(p, fingers), palm = dot(n, palmWay) > 0;
      if (lower.t < 1.06 && q.d > .2) { r = 'wrist'; f = palm ? 7 : 2; } else if (q.t > (q.k === 0 ? .16 : .06) && q.d < .3) { r = FINGERS[q.k]; f = q.k ? (palm ? 7 : 8) : 0; } else r = palm ? 'palm' : 'handBack';
      if (r === 'wrist' && !palm) f = 10;
    } else if (arm) {
      if (upper.t < .3) r = 'shoulder'; else if (upper.t < .84) r = 'upperArm'; else if (lower.t < .16) r = 'elbow'; else r = 'forearm';
      f = face();
    } else if (y > 6.35 + (z < .3 ? .05 : 0) || (y > 5.95 && z > .75)) {
      if (Math.hypot(x - .31, y - 7.28) < .2 && z > .9) r = 'eye'; else if (x > .7 && y > 6.6 && y < 7.5 && z > -.35 && z < .5) r = 'ear';
      else if (y < 6.62 && z > .1) r = 'jaw'; else if (z > .75 && y > 7.55 && y < 8.25) r = 'forehead'; else if (z > .75 && y <= 7.55) r = 'face'; else { r = 'skull'; f = z < -.3 && n[2] < .1 ? 2 : n[1] > .75 ? 5 : side ? 9 : 0; }
    } else if (y > 5.42 && x < .62 + (y < 5.7 ? .12 : .3) && Math.hypot(x, z) < 1.25) { r = y > 5.86 ? 'neckUp' : 'neckLow'; f = round(); } else if (y > 3.9 && x > 1.22 && Math.hypot(x - 1.68, y - 5.25) < .95 && (y > 4.7 || x > 1.6)) { r = 'shoulder'; f = face(); } else if (y > 1.05) {
      if (side && y < 4.4 && y > 2.3) r = 'ribs'; else if (front) r = y > 3.85 ? 'chest' : y > 2.35 ? 'bellyUp' : 'bellyLow'; else r = y > 4.1 ? 'backUp' : y > 2.75 ? 'backMid' : 'lumbar';
      if (side && y <= 2.3) r = front ? 'bellyLow' : 'lumbar';
    } else if (y > -3.05) {
      if (y > -.25 && n[0] > .62) r = 'hip'; else if (front && y > -.45 && y < 1.05) r = x < 1.05 ? 'groin' : 'hip'; else if (!front && y > -.85) r = 'glute'; else { r = 'thigh'; f = face(); }
      if (r === 'groin' && y > .75) r = 'bellyLow'; if (r === 'hip') f = front && Math.abs(n[2]) > .6 ? 1 : n[2] < -.6 ? 2 : 3;
    } else if (y > -4.3) { r = 'knee'; f = face(); } else if (y > -6.95) {
      // the front half of the lower leg is the shin; the leg leans, so the middle is taken from the knee to the ankle
      const t = (y - J('l-knee')[1]) / (J('l-ankle')[1] - J('l-knee')[1]), mid = J('l-knee')[2] + (J('l-ankle')[2] - J('l-knee')[2]) * t, out = J('l-knee')[0] + (J('l-ankle')[0] - J('l-knee')[0]) * t;
      r = z > mid + .02 ? 'shin' : 'calf'; f = Math.abs(n[2]) > .62 ? 0 : x > out ? 3 : 4;
    } else {
      const q = nearest(p, toes);
      if (q.t > .05 && q.d < .32 && z > 1.3 - .02 * q.k) { r = 'toe' + (q.k + 1); f = n[1] > .1 ? 5 : n[1] < -.3 ? 6 : 0; } else if (y > -7.62 && z < .75) { r = 'ankle'; f = face(); } else if (n[1] < -.6 && y < -7.95) r = z < -.05 ? 'heel' : 'sole'; else if (z < .1) r = 'heel'; else { r = 'instep'; f = Math.abs(n[0]) > .72 ? (n[0] > 0 ? 3 : 4) : 0; }
      if (r === 'heel') f = n[1] < -.6 ? 6 : 0;
    }
    regions.push(id(r)); faces.push(f);
  });
  return { regions, faces };
};
