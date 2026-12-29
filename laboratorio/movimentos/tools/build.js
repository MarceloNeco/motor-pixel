// Writes every data file of the block test: skeleton, muscles, the three exercises and the outside reference.
// Run from the repository root: node laboratorio/movimentos/tools/build.js
// The data files are never typed by hand: change the numbers here and run it again (a test compares both).
import { solve, rotation, mul, inverseDirection, direction, DEG } from '../kinematics.js';

const H = 1.7; // metres
const r1 = (v) => Math.round(v * 10) / 10;
const r4 = (v) => Math.round(v * 10000) / 10000;

// ---------- skeleton ----------
// Body sizes as shares of the height: Drillis and Contini (1966), as published in Winter, "Biomechanics and Motor
// Control of Human Movement" (2009). Joint limits: AAOS table of normal ranges, except where "note" says otherwise.
function skeleton() {
  const bones = [
    { name: 'pelvis', parent: null, offset: [0, 0.53, 0] },
    { name: 'spine', parent: 'pelvis', offset: [0, 0.04, 0], dofs: { lateral: { axis: 'z', sign: -1, min: -35, max: 35 }, flexion: { axis: 'x', sign: 1, min: -25, max: 80 }, rotation: { axis: 'y', sign: 1, min: -45, max: 45 } } },
    { name: 'neck', parent: 'spine', offset: [0, 0.25, 0], dofs: { lateral: { axis: 'z', sign: -1, min: -45, max: 45 }, flexion: { axis: 'x', sign: 1, min: -45, max: 45 }, rotation: { axis: 'y', sign: 1, min: -60, max: 60 } } },
  ];
  for (const [side, s] of [['l', 1], ['r', -1]]) {
    bones.push(
      { name: 'upperarm_' + side, parent: 'spine', offset: [s * 0.1295, 0.248, 0], dofs: { abduction: { axis: 'z', sign: s, min: -30, max: 180 }, flexion: { axis: 'x', sign: -1, min: -60, max: 180 }, rotation: { axis: 'y', sign: s, min: -90, max: 90 } } },
      { name: 'forearm_' + side, parent: 'upperarm_' + side, offset: [0, -0.186, 0], dofs: { flexion: { axis: 'x', sign: -1, min: 0, max: 150 }, pronation: { axis: 'y', sign: s, min: -80, max: 80 } } },
      { name: 'hand_' + side, parent: 'forearm_' + side, offset: [0, -0.146, 0], dofs: { extension: { axis: 'x', sign: -1, min: -80, max: 90, note: 'AAOS says 70 without load; 90 with the body weight on the palm: to be confirmed by the professional' } } },
      { name: 'thigh_' + side, parent: 'pelvis', offset: [s * 0.0955, 0, 0], dofs: { abduction: { axis: 'z', sign: s, min: -30, max: 45 }, flexion: { axis: 'x', sign: -1, min: -30, max: 120 }, rotation: { axis: 'y', sign: s, min: -45, max: 45 } } },
      { name: 'shank_' + side, parent: 'thigh_' + side, offset: [0, -0.245, 0], dofs: { flexion: { axis: 'x', sign: 1, min: 0, max: 135 } } },
      { name: 'foot_' + side, parent: 'shank_' + side, offset: [0, -0.246, 0], dofs: { dorsiflexion: { axis: 'x', sign: -1, min: -50, max: 35, note: 'AAOS says 20 without load; 35 with the body weight on the foot: to be confirmed by the professional' } } },
    );
  }
  const points = [
    { name: 'pelvis', bone: 'pelvis', at: [0, 0, 0] }, { name: 'belly', bone: 'pelvis', at: [0, 0.03, 0.055] },
    { name: 'sternum', bone: 'spine', at: [0, 0.19, 0.06] }, { name: 'neck', bone: 'neck', at: [0, 0, 0] },
    { name: 'head_top', bone: 'neck', at: [0, 0.15, 0] }, { name: 'nose', bone: 'neck', at: [0, 0.085, 0.055] },
  ];
  for (const [side, s] of [['l', 1], ['r', -1]]) {
    points.push(
      { name: 'shoulder_' + side, bone: 'upperarm_' + side, at: [0, 0, 0] }, { name: 'elbow_' + side, bone: 'forearm_' + side, at: [0, 0, 0] },
      { name: 'wrist_' + side, bone: 'hand_' + side, at: [0, 0, 0] }, { name: 'hand_tip_' + side, bone: 'hand_' + side, at: [0, -0.1, 0] },
      { name: 'hip_' + side, bone: 'thigh_' + side, at: [0, 0, 0] }, { name: 'knee_' + side, bone: 'shank_' + side, at: [0, 0, 0] },
      { name: 'ankle_' + side, bone: 'foot_' + side, at: [0, 0, 0] }, { name: 'heel_' + side, bone: 'foot_' + side, at: [0, -0.039, -0.04] },
      { name: 'toe_' + side, bone: 'foot_' + side, at: [0, -0.039, 0.112] }, { name: 'outer_' + side, bone: 'foot_' + side, at: [s * 0.028, -0.02, 0.036] },
    );
  }
  // Mass share of each body part (Winter, 2009), for the centre of mass.
  const segments = [{ from: 'neck', to: 'head_top', mass: 0.081 }, { from: 'pelvis', to: 'neck', mass: 0.497 }];
  for (const side of ['l', 'r']) segments.push(
    { from: 'shoulder_' + side, to: 'elbow_' + side, mass: 0.028 }, { from: 'elbow_' + side, to: 'wrist_' + side, mass: 0.016 },
    { from: 'wrist_' + side, to: 'hand_tip_' + side, mass: 0.006 }, { from: 'hip_' + side, to: 'knee_' + side, mass: 0.1 },
    { from: 'knee_' + side, to: 'ankle_' + side, mass: 0.0465 }, { from: 'heel_' + side, to: 'toe_' + side, mass: 0.0145 },
  );
  // The block mannequin: grey boxes for the body and one thin plate for each muscle group, named "<group>_<side>".
  const shapes = [
    { bone: 'pelvis', center: [0, 0.03, 0], size: [0.2, 0.1, 0.11] }, { bone: 'spine', center: [0, 0.125, 0], size: [0.22, 0.25, 0.11] },
    { bone: 'neck', center: [0, 0.015, 0], size: [0.05, 0.04, 0.05] }, { bone: 'neck', center: [0, 0.09, 0.005], size: [0.085, 0.12, 0.1] },
  ];
  for (const [side, s] of [['l', 1], ['r', -1]]) {
    const body = (bone, center, size) => shapes.push({ bone: bone + '_' + side, center, size });
    const plate = (muscle, bone, center, size) => shapes.push({ bone: bone === 'pelvis' || bone === 'spine' ? bone : bone + '_' + side, muscle: muscle + '_' + side, center, size });
    body('upperarm', [0, -0.093, 0], [0.055, 0.186, 0.055]); body('forearm', [0, -0.073, 0], [0.045, 0.146, 0.045]); body('hand', [0, -0.05, 0], [0.02, 0.1, 0.045]);
    body('thigh', [0, -0.1225, 0], [0.075, 0.245, 0.08]); body('shank', [0, -0.123, 0], [0.055, 0.246, 0.06]); body('foot', [0, -0.022, 0.036], [0.05, 0.034, 0.152]);
    plate('quadriceps', 'thigh', [0, -0.11, 0.041], [0.065, 0.17, 0.006]); plate('hamstrings', 'thigh', [0, -0.12, -0.041], [0.065, 0.17, 0.006]);
    plate('hip_adductors', 'thigh', [-s * 0.038, -0.08, 0], [0.006, 0.12, 0.06]); plate('calves', 'shank', [0, -0.09, -0.031], [0.05, 0.13, 0.006]);
    plate('tibialis', 'shank', [0, -0.1, 0.031], [0.035, 0.14, 0.006]); plate('glutes', 'pelvis', [s * 0.05, 0.02, -0.056], [0.09, 0.09, 0.006]);
    plate('glute_medius', 'pelvis', [s * 0.101, 0.045, 0], [0.006, 0.06, 0.07]); plate('abdominals', 'spine', [s * 0.035, 0.07, 0.056], [0.065, 0.13, 0.006]);
    plate('obliques', 'spine', [s * 0.111, 0.07, 0], [0.006, 0.12, 0.09]); plate('chest', 'spine', [s * 0.055, 0.195, 0.056], [0.1, 0.09, 0.006]);
    plate('lower_back', 'spine', [s * 0.035, 0.06, -0.056], [0.06, 0.11, 0.006]); plate('lats', 'spine', [s * 0.06, 0.15, -0.056], [0.1, 0.07, 0.006]);
    plate('trapezius', 'spine', [s * 0.05, 0.225, -0.056], [0.1, 0.05, 0.006]); plate('deltoid_front', 'upperarm', [0, -0.03, 0.029], [0.05, 0.06, 0.006]);
    plate('deltoid_rear', 'upperarm', [0, -0.03, -0.029], [0.05, 0.06, 0.006]); plate('biceps', 'upperarm', [0, -0.125, 0.029], [0.045, 0.1, 0.006]);
    plate('triceps', 'upperarm', [0, -0.115, -0.029], [0.045, 0.12, 0.006]); plate('forearms', 'forearm', [0, -0.06, 0.024], [0.038, 0.1, 0.006]);
  }
  return {
    version: 1, height: H,
    sources: { sizes: 'Drillis and Contini (1966), in Winter, Biomechanics and Motor Control of Human Movement (2009)', limits: 'AAOS table of normal joint ranges; two limits carry a note and wait for the professional' },
    bones, points, segments, shapes,
  };
}

// ---------- muscles ----------
function muscles() {
  const g = (id, view, pt, en, es) => ({ id, view, names: { pt, en, es } });
  return { version: 1, groups: [
    g('trapezius', 'back', 'Trapézio', 'Trapezius', 'Trapecio'), g('deltoid_front', 'front', 'Ombro (frente)', 'Front shoulder', 'Hombro (delante)'),
    g('deltoid_rear', 'back', 'Ombro (trás)', 'Rear shoulder', 'Hombro (detrás)'), g('chest', 'front', 'Peitoral', 'Chest', 'Pectoral'),
    g('biceps', 'front', 'Bíceps', 'Biceps', 'Bíceps'), g('triceps', 'back', 'Tríceps', 'Triceps', 'Tríceps'),
    g('forearms', 'front', 'Antebraço', 'Forearm', 'Antebrazo'), g('abdominals', 'front', 'Abdômen', 'Abdominals', 'Abdominales'),
    g('obliques', 'front', 'Oblíquos', 'Obliques', 'Oblicuos'), g('lats', 'back', 'Dorsal', 'Lats', 'Dorsal'),
    g('lower_back', 'back', 'Lombar', 'Lower back', 'Lumbar'), g('glutes', 'back', 'Glúteos', 'Glutes', 'Glúteos'),
    g('glute_medius', 'back', 'Glúteo médio', 'Hip abductors', 'Glúteo medio'), g('hip_adductors', 'front', 'Adutores', 'Adductors', 'Aductores'),
    g('quadriceps', 'front', 'Quadríceps', 'Quadriceps', 'Cuádriceps'), g('hamstrings', 'back', 'Posterior de coxa', 'Hamstrings', 'Isquiotibiales'),
    g('calves', 'back', 'Panturrilha', 'Calves', 'Gemelos'), g('tibialis', 'front', 'Canela', 'Shin', 'Tibial'),
  ] };
}

// ---------- outside reference (text only; the pictures of that project are not used) ----------
function reference() {
  const src = (primary, secondary, name) => ({ name: 'free-exercise-db', entry: name, url: 'https://github.com/yuhonas/free-exercise-db', license: 'Unlicense (public domain), data only', primary, secondary, read: '2026-12-29' });
  return {
    version: 1,
    note: 'A second source (wger) could not be read in the session of 29/12/2026: still to be compared.',
    map: { quadriceps: ['quadriceps'], glutes: ['glutes'], hamstrings: ['hamstrings'], chest: ['chest'], shoulders: ['deltoid_front', 'deltoid_rear'], triceps: ['triceps'], abdominals: ['abdominals', 'obliques'] },
    exercises: {
      squat: { sources: [src(['quadriceps'], ['glutes', 'hamstrings'], 'Bodyweight Squat')] },
      'push-up': { sources: [src(['chest'], ['shoulders', 'triceps'], 'Pushups')] },
      'side-plank': { sources: [src(['abdominals'], ['shoulders'], 'Side Bridge')] },
    },
  };
}

// ---------- exercises ----------
const SKEL = skeleton();
const SIDES = ['l', 'r'];
const zero = () => {
  const j = { spine: { lateral: 0, flexion: 0, rotation: 0 }, neck: { lateral: 0, flexion: 0, rotation: 0 } };
  for (const s of SIDES) Object.assign(j, {
    ['upperarm_' + s]: { abduction: 0, flexion: 0, rotation: 0 }, ['forearm_' + s]: { flexion: 0, pronation: 0 }, ['hand_' + s]: { extension: 0 },
    ['thigh_' + s]: { abduction: 0, flexion: 0, rotation: 0 }, ['shank_' + s]: { flexion: 0 }, ['foot_' + s]: { dorsiflexion: 0 },
  });
  return j;
};
const both = (j, bone, values) => { for (const s of SIDES) Object.assign(j[bone + '_' + s], values); };
const tidy = (j) => { for (const d of Object.values(j)) for (const k of Object.keys(d)) d[k] = r1(d[k]) + 0; return j; };
/** One repetition: down and up, slow at both ends. n key poses on the way down, the same on the way up. */
function repetition(n, pose) {
  const frames = [];
  for (let i = 0; i <= 2 * n; i++) {
    const t = i / (2 * n), depth = (1 - Math.cos(2 * Math.PI * t)) / 2;
    const p = pose(i === 2 * n ? 0 : depth);
    frames.push({ t: r4(t), root: p.root.map((v) => r1(v) + 0), joints: tidy(p.joints) });
  }
  return frames;
}

function squat() {
  const anchor = { point: 'heel_l', at: [r4(0.0955 * H), 0, r4(-0.04 * H)] };
  const pose = (d) => {
    const j = zero();
    both(j, 'thigh', { flexion: 118 * d }); both(j, 'shank', { flexion: 120 * d }); both(j, 'foot', { dorsiflexion: 30 * d });
    both(j, 'upperarm', { flexion: 85 * d }); j.neck.flexion = -20 * d;
    return { root: [28 * d, 0, 0], joints: j };
  };
  return {
    version: 1, id: 'squat', status: 'draft', names: { pt: 'Agachamento', en: 'Squat', es: 'Sentadilla' },
    duration: 3.2, loop: true, symmetric: true,
    muscles: { primary: ['quadriceps'], secondary: ['glutes', 'hamstrings'], unconfirmed: ['hip_adductors', 'lower_back'] },
    anchor, keyframes: repetition(6, pose),
    contacts: [{ points: ['heel_l', 'heel_r', 'toe_l', 'toe_r'], tolHeight: 0.01, tolSlide: 0.01 }],
    rules: [
      { type: 'track', a: 'knee_l', b: 'toe_l', tol: 0.03, why: 'knee in the direction of the foot' }, { type: 'track', a: 'knee_r', b: 'toe_r', tol: 0.03, why: 'knee in the direction of the foot' },
      { type: 'jointAlways', joint: 'spine', dof: 'flexion', min: -5, max: 5, why: 'straight spine' },
      { type: 'angleAt', phase: 0.5, from: 'hip_l', to: 'knee_l', toHorizontal: 0, tol: 6, why: 'thigh parallel to the floor at the bottom' },
    ],
  };
}

// --- arm solver for a hand resting on a fixed place ---
const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Angles of the left arm that put the wrist at "wrist" with the elbow towards "pole" and the fingers along "fingers". */
function leftArm(frame, shoulder, wrist, pole, fingers) {
  const a = 0.186 * H, b = 0.146 * H, to = sub(wrist, shoulder), d = Math.min(Math.hypot(...to), (a + b) * 0.9999), n = norm(to);
  const along = (a * a - b * b + d * d) / (2 * d), out = Math.sqrt(Math.max(a * a - along * along, 0));
  const side = norm(add(pole, n, -dot(pole, n)));
  const elbow = add(add(shoulder, n, along), side, out);
  const u = inverseDirection(frame, norm(sub(elbow, shoulder)));
  const flexion = Math.asin(Math.max(-1, Math.min(1, u[2]))) / DEG, abduction = Math.atan2(u[0], -u[1]) / DEG;
  const R1 = mul(rotation('z', abduction), rotation('x', -flexion));
  const v = inverseDirection(R1, inverseDirection(frame, norm(sub(wrist, elbow))));
  const rotationY = Math.atan2(v[0], v[2]) / DEG, bend = Math.atan2(Math.hypot(v[0], v[2]), -v[1]) / DEG;
  const R2 = mul(mul(R1, rotation('y', rotationY)), rotation('x', -bend));
  const h = inverseDirection(R2, inverseDirection(frame, norm(fingers)));
  const pronation = Math.atan2(h[0], h[2]) / DEG, extension = Math.atan2(Math.hypot(h[0], h[2]), -h[1]) / DEG;
  return { upperarm: { abduction, flexion, rotation: rotationY }, forearm: { flexion: bend, pronation }, hand: { extension } };
}

function pushUp() {
  const anchor = { point: 'toe_l', at: [r4(0.0955 * H), 0, 0] };
  const WRIST = 0.03, WIDER = 0.1, DORSI = 12;
  const body = (incline) => { const j = zero(); both(j, 'foot', { dorsiflexion: DORSI }); return { root: [90 - incline, 0, 0], joints: j, anchor }; };
  const shoulderAt = (incline) => solve(SKEL, body(incline));
  // Top: arms almost straight (elbow 14 degrees), wrist under the shoulder. Bottom: shoulders 22 cm from the floor.
  const reach = Math.sqrt((0.186 * H) ** 2 + (0.146 * H) ** 2 + 2 * 0.186 * H * 0.146 * H * Math.cos(14 * DEG));
  const find = (f, lo, hi) => { for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; } return (lo + hi) / 2; };
  const top = find((x) => { const s = shoulderAt(x).points.shoulder_l; return Math.hypot(WIDER, s[1] - WRIST) - reach; }, 0, 45);
  const bottom = find((x) => shoulderAt(x).points.shoulder_l[1] - 0.22, -5, 45);
  const s0 = shoulderAt(top).points.shoulder_l, wrist = [s0[0] + WIDER, WRIST, s0[2]];
  const pose = (d) => {
    const p = body(top + (bottom - top) * d), k = solve(SKEL, p);
    const arm = leftArm(k.matrices.spine, k.points.shoulder_l, wrist, norm([0.75, 0.15, -0.65]), [0, 0, 1]);
    both(p.joints, 'upperarm', arm.upperarm); both(p.joints, 'forearm', arm.forearm); both(p.joints, 'hand', arm.hand);
    p.joints.neck.flexion = -15;
    return p;
  };
  return {
    version: 1, id: 'push-up', status: 'draft', names: { pt: 'Flexão', en: 'Push-up', es: 'Flexión' },
    duration: 3, loop: true, symmetric: true,
    muscles: { primary: ['chest'], secondary: ['deltoid_front', 'triceps'], unconfirmed: ['abdominals'] },
    anchor, keyframes: repetition(8, pose),
    contacts: [{ points: ['toe_l', 'toe_r'], tolHeight: 0.01, tolSlide: 0.01 }, { points: ['wrist_l', 'wrist_r'], height: WRIST, tolHeight: 0.01, tolSlide: 0.01 }],
    rules: [
      { type: 'collinear', points: ['mid_shoulder', 'pelvis', 'mid_ankle'], maxDeg: 5, why: 'shoulder, hip and ankle in line' },
      { type: 'jointAt', phase: 0.5, joint: 'forearm_l', dof: 'flexion', min: 85, max: 150, why: 'the elbow really bends at the bottom' },
      { type: 'jointAt', phase: 0, joint: 'forearm_l', dof: 'flexion', min: 0, max: 25, why: 'arms almost straight at the top' },
    ],
  };
}

function sidePlank() {
  const anchor = { point: 'outer_l', at: [0, 0, 0] };
  const ELBOW = 0.035;
  const pose = (incline) => {
    const j = zero();
    j.upperarm_l = { abduction: 90 - incline, flexion: 0, rotation: 0 }; j.forearm_l.flexion = 90;
    j.thigh_r.abduction = -6; // the top leg rests on the bottom one
    return { root: [0, 0, -(90 - incline)], joints: j, anchor };
  };
  let lo = 0, hi = 45;
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (solve(SKEL, pose(m)).points.elbow_l[1] > ELBOW) hi = m; else lo = m; }
  const p = pose((lo + hi) / 2), frame = { root: p.root.map((v) => r1(v) + 0), joints: tidy(p.joints) };
  return {
    version: 1, id: 'side-plank', status: 'draft', names: { pt: 'Prancha lateral', en: 'Side plank', es: 'Plancha lateral' },
    duration: 4, loop: true, symmetric: false, hold: true,
    muscles: { primary: ['obliques'], secondary: ['deltoid_front', 'deltoid_rear'], unconfirmed: ['glute_medius', 'lower_back'] },
    anchor, keyframes: [{ t: 0, ...frame }, { t: 1, ...frame }],
    contacts: [{ points: ['outer_l'], tolHeight: 0.01, tolSlide: 0.01 }, { points: ['elbow_l'], height: ELBOW, tolHeight: 0.01, tolSlide: 0.01 }],
    balance: { points: ['outer_l', 'heel_l', 'toe_l', 'elbow_l', 'wrist_l', 'hand_tip_l'] }, balanceMargin: 0.02,
    rules: [
      { type: 'collinear', points: ['neck', 'pelvis', 'mid_ankle'], maxDeg: 5, why: 'neck, hip and ankle in line' },
      { type: 'over', a: 'elbow_l', b: 'shoulder_l', tol: 0.03, why: 'elbow under the shoulder' },
      { type: 'jointAlways', joint: 'spine', dof: 'lateral', min: -5, max: 5, why: 'hips do not sag' },
    ],
  };
}

const text = (o) => JSON.stringify(o, null, 1) + '\n';
export function build() {
  return {
    'skeleton.json': text(SKEL), 'muscles.json': text(muscles()), 'reference-muscles.json': text(reference()),
    'exercises/squat.move.json': text(squat()), 'exercises/push-up.move.json': text(pushUp()), 'exercises/side-plank.move.json': text(sidePlank()),
  };
}

if (typeof process !== 'undefined' && process.argv[1] && import.meta.url.endsWith(process.argv[1].split(/[\\/]/).pop())) {
  const fs = await import('node:fs'), path = await import('node:path'), url = await import('node:url');
  const data = path.join(path.dirname(url.fileURLToPath(import.meta.url)), '..', 'data');
  for (const [rel, body] of Object.entries(build())) { fs.mkdirSync(path.dirname(path.join(data, rel)), { recursive: true }); fs.writeFileSync(path.join(data, rel), body); console.log(rel + ': ' + body.length + ' bytes'); }
}
