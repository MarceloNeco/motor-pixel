// The see-through body on the screen: one mesh with two shapes, muscles that light up from inside, pain in rings.
// Look approved by the owner on 30/12/2026 (boneco-mistura.png); spec: docs/specs/boneco-laboratorio.md.
import * as THREE from '../../1.0/libs/three.module.js';
import { BOX, GROUPS, groupAt } from './muscles.js';

const NAMES = Object.keys(GROUPS);
const EDGE = [.03, .34, 1.35], DEEP = [.002, .016, .1]; // light added on black: outline and inside of the body
const PAIN = .6; // radius of the outer ring, in units of the mesh (the body is about 17 tall)
// Where each group is looked for: a place of the base mesh, in front and behind (null: that side does not show it).
const PLACES = { chest: [[.9, 4.75], null], shoulders: [[2.0, 5.15], [2.0, 5.2]], arms: [[2.5, 4.2], [2.45, 4.2]], back: [null, [.8, 3.4]], belly: [[.28, 2.65], null], legs: [[1.2, -2.1], [1.08, -2.3]] };

const VERT = `
  attribute vec3 rest, restNormal; varying vec3 vRest, vRestN, vN, vAt, vEye;
  void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vAt = position; vRest = rest; vRestN = restNormal; vN = normalMatrix * normal; vEye = -p.xyz; gl_Position = projectionMatrix * p; }`;
const FRAG = `
  uniform sampler2D reliefF, reliefB, heatF, heatB, placeF, placeB; uniform vec3 deep, edge; uniform vec3 box; uniform float side, top, lit[7]; uniform vec4 pain[6]; uniform vec3 painN[6];
  varying vec3 vRest, vRestN, vN, vAt, vEye;
  float band(float v, float at, float w) { return exp(-pow((v - at) / w, 2.0)); }
  // muscle: brown, orange, yellow; never pink, so that it stays away from the colour of pain
  vec3 ramp(float v) { return mix(mix(vec3(.3, .05, .0), vec3(1.1, .27, .0), smoothstep(.1, .45, v)), vec3(1.9, 1.15, .1), smoothstep(.45, 1.0, v)); }
  void main() {
    float nz = abs(dot(normalize(vN), normalize(vEye)));
    vec2 uv = vec2(abs(vRest.x) / box.x, (vRest.y - box.z) / (box.y - box.z));
    vec3 rn = normalize(vRestN);
    bool ahead = rn.z > 0.0 || (abs(vRest.x) < 1.25 && vRest.y > 3.3 && vRest.y < 5.6 && vRest.z > .2); // the fold under the chest looks down
    float rf = texture2D(reliefF, uv).r, rb = texture2D(reliefB, uv).r, hf = texture2D(heatF, uv).r, hb = texture2D(heatB, uv).r, pf = texture2D(placeF, uv).r, pb = texture2D(placeB, uv).r;
    float relief = (ahead ? rf : rb) * smoothstep(.06, .4, abs(rn.z));
    float heat = (ahead ? hf : hb) * max(smoothstep(.0, .2, abs(rn.z)), ahead && rn.z < .1 && abs(vRest.x) < 1.25 ? 1.0 : 0.0);
    heat *= lit[int((ahead ? pf : pb) * 255.0 / 40.0 + .5)];
    // clothes: shorts for both, a top for her
    float ax = abs(vRest.x), y = vRest.y;
    float hem = -1.75 + 0.03 * sin(ax * 5.0), waist = 1.42;
    float shorts = smoothstep(hem - .015, hem + .015, y) * (1.0 - smoothstep(waist - .015, waist + .015, y)) * (1.0 - step(2.6, ax));
    float upper = 4.86 + .5 * smoothstep(.55, 1.0, ax), lower = 3.34;
    float bra = top * smoothstep(lower - .015, lower + .015, y) * (1.0 - smoothstep(upper - .015, upper + .015, y)) * (1.0 - smoothstep(1.62, 1.64, ax));
    float strap = top * step(4.8, y) * smoothstep(.78, .80, ax) * (1.0 - smoothstep(1.02, 1.04, ax));
    float cloth = clamp(max(shorts, max(bra, strap)), 0.0, 1.0);
    float seam = max(band(y, hem, .022), max(band(y, waist, .022), .6 * band(y, waist - .26, .014))) * (1.0 - step(2.6, ax))
      + top * (band(y, lower, .02) + .5 * band(y, lower + .2, .012)) * (1.0 - step(1.62, ax));
    float folds = shorts * .05 * pow(.5 + .5 * sin(ax * 13.0 + y * 2.2 + sin(y * 3.0)), 6.0);
    float inside = side < .5 ? 1.0 - smoothstep(6.0, 6.3, y) : 1.0; // the inside of the mouth stays out
    float rim = pow(1.0 - nz, 2.6), line = pow(1.0 - nz, 9.0);
    vec3 c = deep * (.55 + .9 * (1.0 - nz)) + edge * (rim * .95 + relief * (1.0 - cloth) * .34 + seam * .5 + folds);
    c += (edge + vec3(.35, .45, .5) * length(edge)) * line * .9;
    float hurt = 0.0; // goes in the alpha: the screen pass keeps the orange light away from the pain
    if (side > .5) { // the far side shows neither muscle nor pain: it would confuse front and back
      float through = mix(1.0, .8, cloth);
      c *= 1.0 - .97 * clamp(heat, 0.0, 1.0) * through;
      c += ramp(clamp(heat * 1.12, 0.0, 1.0)) * smoothstep(.02, .2, heat) * through * (.55 + .45 * nz);
      // pain: another colour and another shape, so it is never read as a working muscle
      for (int i = 0; i < 6; i++) {
        float r = pain[i].w; if (r <= 0.0 || dot(rn, painN[i]) < -.1) continue;
        float d = distance(vAt, pain[i].xyz), area = 1.0 - smoothstep(r, r * 1.12, d);
        c = mix(c, c * .12 + vec3(.1, .0, .1), area); hurt = max(hurt, area);
        c += vec3(1.9, .06, 1.35) * area * (1.1 * exp(-pow(d / (r * .26), 2.0)) + band(d, r * .52, r * .06) + band(d, r * .78, r * .05) * .8 + band(d, r, r * .045) * .7);
      }
    }
    gl_FragColor = vec4(c * side * inside, hurt);
  }`;

async function bytes(address) {
  if (!address.startsWith('data:')) { const r = await fetch(address); if (!r.ok) throw new Error(address); return r.arrayBuffer(); }
  return Uint8Array.from(atob(address.slice(address.indexOf(',') + 1)), (c) => c.charCodeAt(0)).buffer;
}

// files: address of each file of data/ by name. calm(): true when the person asked for less motion.
export async function createFigure(canvas, files, { calm }) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: false, antialias: false, powerPreference: 'low-power' });
  renderer.autoClear = false; renderer.setClearColor(0x000000, 0); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

  const loader = new THREE.TextureLoader();
  const picture = async (name, exact) => {
    const t = await loader.loadAsync(files[name]); t.colorSpace = THREE.NoColorSpace;
    if (exact) { t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.NearestFilter; } else t.anisotropy = 4;
    return t;
  };
  const [body, reliefF, reliefB, heatF, heatB, placeF, placeB] = await Promise.all([bytes(files['body.bin']),
    picture('relief-front.webp'), picture('relief-back.webp'), picture('heat-front.webp'), picture('heat-back.webp'), picture('places-front.png', true), picture('places-back.png', true)]);

  // the two shapes, over the same base
  const [points, triangles] = new Uint32Array(body, 0, 2);
  const set = (k) => Float32Array.from(new Int16Array(body, 8 + k * points * 6, points * 3), (v) => v / 1000);
  const index = new THREE.BufferAttribute(new Uint16Array(body.slice(8 + points * 18, 8 + points * 18 + triangles * 6)), 1);
  const shape = (positions) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(positions, 3)); g.setIndex(index); g.computeVertexNormals(); return g; };
  const base = shape(set(2)), rest = base.getAttribute('position'), restNormal = base.getAttribute('normal');
  const shapes = { him: shape(set(0)), her: shape(set(1)) }, feet = {};
  for (const [who, g] of Object.entries(shapes)) { g.setAttribute('rest', rest); g.setAttribute('restNormal', restNormal); g.computeBoundingBox(); g.computeBoundingSphere(); feet[who] = g.boundingBox.min.y; }

  const height = Math.max(...Object.values(shapes).map((g) => g.boundingBox.max.y - g.boundingBox.min.y));

  const shared = { reliefF: { value: reliefF }, reliefB: { value: reliefB }, heatF: { value: heatF }, heatB: { value: heatB }, placeF: { value: placeF }, placeB: { value: placeB },
    deep: { value: DEEP }, edge: { value: EDGE }, box: { value: new THREE.Vector3(BOX.x, BOX.top, BOX.bottom) }, top: { value: 0 }, lit: { value: new Array(7).fill(0) },
    pain: { value: NAMES.map(() => new THREE.Vector4()) }, painN: { value: NAMES.map(() => new THREE.Vector3()) } };
  const skin = (side, amount) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, premultipliedAlpha: true, uniforms: { ...shared, side: { value: amount } } });
  const depth = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4 });
  // its far side first, dim (this is what makes it see-through), then its near side
  const doll = new THREE.Group(), layers = [skin(THREE.BackSide, .2), depth, skin(THREE.FrontSide, 1)].map((m, k) => { const l = new THREE.Mesh(shapes.him, m); l.renderOrder = k; doll.add(l); return l; });
  const scene = new THREE.Scene(); scene.add(doll);
  const camera = new THREE.PerspectiveCamera(18, 1, 10, 200);

  // screen passes: a soft glow at a quarter of the size and the reflection on the floor
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), screen = new THREE.Scene(); quad.frustumCulled = false; screen.add(quad);
  const FLAT = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const pass = (fragment, uniforms) => new THREE.ShaderMaterial({ vertexShader: FLAT, fragmentShader: 'varying vec2 u;' + fragment, uniforms, depthTest: false, depthWrite: false });
  const soft = pass('uniform sampler2D t; uniform vec2 d; void main(){ vec3 s = vec3(0.); float w = 0.; for (int i = -7; i <= 7; i++) { float k = exp(-float(i * i) / 18.); s += texture2D(t, u + d * float(i)).rgb * k; w += k; } gl_FragColor = vec4(s / w, 1.); }', { t: { value: null }, d: { value: new THREE.Vector2() } });
  const last = pass(`uniform sampler2D t, b; uniform float line; uniform vec3 edge;
    void main(){ vec4 p = texture2D(t, u); float hurt = clamp(p.a, 0., 1.); vec3 g = texture2D(b, u).rgb * mix(vec3(1.), vec3(.35, .03, .6), hurt), c = p.rgb + g * .62; float dn = line - u.y;
      if (dn > 0.) { vec2 m = vec2(u.x + .004 * sin(u.y * 900.) * (.3 + dn * 8.), line + dn * 1.35); c += (texture2D(b, m).rgb * .75 + texture2D(t, m).rgb * .2) * exp(-dn * 14.); }
      c.b *= exp(-3. * min(g.r, g.g * 2.) * (1. - hurt)); // the blue of the body must not turn the orange light into pink, the colour of pain
      float spread = exp(-pow((u.x - .5) / .22, 2.)); c += edge * .06 * spread * (dn > 0. ? exp(-dn * 16.) : exp(dn * 60.)); // light on the floor
      c = 1. - exp(-c * 1.5); gl_FragColor = vec4(pow(c, vec3(1. / 1.5)), 1.); }`, { t: { value: null }, b: { value: null }, line: { value: 0 }, edge: { value: EDGE } });
  const half = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType;
  const whole = new THREE.WebGLRenderTarget(1, 1, { type: half, samples: 4 }), a = new THREE.WebGLRenderTarget(1, 1, { type: half, depthBuffer: false }), b = a.clone();

  let who = 'him', yaw = 0, aim = 0, ratio = 0, frames = 0, asked = 0, before = 0, slow = [];
  const glow = new Array(7).fill(0), lit = new Set(), pain = new Map(); // pain: group -> point of the mesh

  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    if (!ratio) ratio = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
    const W = Math.round(w * ratio), H = Math.round(h * ratio); whole.setSize(W, H); for (const t of [a, b]) t.setSize(Math.ceil(W / 4), Math.ceil(H / 4));
    // the whole body fits, with a strip of floor below, whatever it is turned to
    const tall = height + 2.1, wide = 12.2, t = Math.tan(camera.fov * Math.PI / 360);
    camera.aspect = w / h; camera.position.set(0, tall / 2 - 1.8, Math.max(tall / 2 / t, wide / 2 / t / camera.aspect) + 2); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }
  function place() {
    doll.position.y = -feet[who]; doll.rotation.y = yaw; doll.updateMatrixWorld();
    for (const l of layers) l.geometry = shapes[who];
    shared.top.value = who === 'her' ? 1 : 0;
    const at = shapes[who].getAttribute('position');
    NAMES.forEach((g, k) => {
      const v = pain.get(g); shared.pain.value[k].w = v === undefined ? 0 : PAIN; if (v === undefined) return;
      shared.pain.value[k].set(at.getX(v), at.getY(v), at.getZ(v), PAIN); shared.painN.value[k].set(restNormal.getX(v), restNormal.getY(v), restNormal.getZ(v));
    });
    shared.lit.value = glow;
  }
  const through = (material, to) => { quad.material = material; renderer.setRenderTarget(to); renderer.clear(); renderer.render(screen, flat); };
  function paint() {
    place();
    renderer.setRenderTarget(whole); renderer.clear(); renderer.render(scene, camera);
    soft.uniforms.t.value = whole.texture; soft.uniforms.d.value.set(1 / a.width, 0); through(soft, a);
    soft.uniforms.t.value = a.texture; soft.uniforms.d.value.set(0, 1 / a.height); through(soft, b);
    last.uniforms.t.value = whole.texture; last.uniforms.b.value = b.texture; last.uniforms.line.value = new THREE.Vector3(0, 0, 0).project(camera).y / 2 + .5; through(last, null);
    frames++;
  }
  const target = (k) => (lit.has(NAMES[k - 1]) ? 1 : 0);
  const moving = () => yaw !== aim || glow.some((v, k) => k > 0 && v !== target(k));
  function jump() { yaw = aim; for (let k = 1; k < 7; k++) glow[k] = target(k); }
  function frame(now) {
    asked = 0; const dt = before ? Math.min(.05, (now - before) / 1000) : 1 / 60;
    before = now;
    yaw += (aim - yaw) * (1 - Math.exp(-dt * 9)); if (Math.abs(aim - yaw) < .002) yaw = aim;
    for (let k = 1; k < 7; k++) { const t = target(k), step = dt / .28; glow[k] = Math.abs(t - glow[k]) <= step ? t : glow[k] + Math.sign(t - glow[k]) * step; }
    paint();
    requestAnimationFrame((then) => { // how long this picture took: measured one by one, so that a slow finger does not count
      slow.push(then - now); if (slow.length < 12) return;
      if (slow.reduce((s, v) => s + v) / 12 > 45 && ratio > 1) { ratio = Math.max(1, ratio - .5); size(); wake(); } slow = [];
    });
    if (moving()) wake(); else before = 0;
  }
  // nothing is drawn unless something changed
  function wake() { if (calm()) jump(); if (!asked && !document.hidden) asked = requestAnimationFrame(frame); }

  const ray = new THREE.Raycaster(), v3 = new THREE.Vector3(), bary = new THREE.Vector3();
  // what is under a point of the canvas: { group, vertex } (group null outside the six), or null outside the body
  function pick(x, y) {
    place(); const w = canvas.clientWidth, h = canvas.clientHeight;
    ray.setFromCamera(new THREE.Vector2(x / w * 2 - 1, 1 - y / h * 2), camera);
    const hit = ray.intersectObject(layers[2])[0]; if (!hit) return null;
    const { a: i, b: j, c: k } = hit.face, at = shapes[who].getAttribute('position'), here = doll.worldToLocal(hit.point.clone());
    THREE.Triangle.getBarycoord(here, ...[i, j, k].map((n) => new THREE.Vector3().fromBufferAttribute(at, n)), bary);
    const mix = (from) => new THREE.Vector3().addScaledVector(v3.fromBufferAttribute(from, i), bary.x).addScaledVector(v3.fromBufferAttribute(from, j), bary.y).addScaledVector(v3.fromBufferAttribute(from, k), bary.z);
    const r = mix(rest), vertex = [i, j, k].reduce((m, n) => (v3.fromBufferAttribute(at, n).distanceTo(here) < v3.fromBufferAttribute(at, m).distanceTo(here) ? n : m));
    return { group: groupAt(mix(restNormal).z > 0, r.x, r.y), vertex, at: hit.point };
  }
  const sees = (group, angle = aim) => { const c = Math.cos(angle); return PLACES[group][0] && PLACES[group][1] ? true : PLACES[group][0] ? c > .35 : c < -.35; };
  // the points of the mesh nearest to the middle of a group, on the side that is (or will be) turned to the person
  function around(group) {
    const front = PLACES[group][1] === null || (PLACES[group][0] !== null && Math.cos(aim) >= 0), [px, py] = PLACES[group][front ? 0 : 1], list = [];
    for (let i = 0; i < points; i++) if ((restNormal.getZ(i) > .3) === front && Math.abs(restNormal.getZ(i)) > .3) { const d = Math.hypot(Math.abs(rest.getX(i)) - px, rest.getY(i) - py); if (d < .7) list.push([d, i]); }
    return list.sort((p, q) => p[0] - q[0]).map((p) => p[1]);
  }
  // a point of the group that can really be seen once the body has turned: nothing in front of it and not on the edge
  function inSight(group) {
    const now = yaw, at = PLACES[group].filter(Boolean), list = [], normal = shapes[who].getAttribute('normal'); yaw = aim; place();
    for (let i = 0; i < points; i++) if (normal.getZ(i) * Math.cos(aim) - normal.getX(i) * Math.sin(aim) > .75) { const d = Math.min(...at.map(([x, y]) => Math.hypot(Math.abs(rest.getX(i)) - x, rest.getY(i) - y))); if (d < .8) list.push([d, i]); }
    const seen = list.sort((p, q) => p[0] - q[0]).slice(0, 40).find(([, i]) => { const p = project(i), hit = pick(p.x, p.y); return hit && hit.group === group && hit.vertex === i; });
    yaw = now; place(); return seen && seen[1];
  }
  const project = (i) => { const p = v3.fromBufferAttribute(shapes[who].getAttribute('position'), i).clone(); doll.localToWorld(p); p.project(camera); return { x: (p.x + 1) / 2 * canvas.clientWidth, y: (1 - p.y) / 2 * canvas.clientHeight }; };

  size(); wake();
  const watch = new ResizeObserver(() => { size(); wake(); }); watch.observe(canvas);
  const awake = () => { before = 0; wake(); };
  document.addEventListener('visibilitychange', awake); canvas.addEventListener('webglcontextrestored', awake);

  return {
    who(name) { who = name; wake(); },
    turn(by) { aim += by; wake(); },
    drag(by) { yaw += by; aim = yaw; wake(); },
    face(back) { const full = Math.PI * 2, to = back ? Math.PI : 0; aim = to + full * Math.round((aim - to) / full); wake(); },
    back: () => Math.cos(aim) < 0,
    sees, pick,
    light(group, on) { if (on) lit.add(group); else lit.delete(group); wake(); },
    // vertex: where it hurts; without it, the middle of the group
    hurt(group, on, vertex) {
      if (on && vertex === undefined) { vertex = inSight(group); if (vertex === undefined) { this.face(group === 'back'); vertex = inSight(group) ?? around(group)[0]; } }
      if (on) pain.set(group, vertex); else pain.delete(group); wake();
    },
    near(group, vertex) { const at = shapes[who].getAttribute('position'), p = pain.get(group); return p !== undefined && new THREE.Vector3().fromBufferAttribute(at, p).distanceTo(new THREE.Vector3().fromBufferAttribute(at, vertex)) < PAIN * 1.1; },
    spot(group) { place(); for (const i of around(group)) { const p = project(i), hit = pick(p.x, p.y); if (hit && hit.group === group && hit.vertex === i) return p; } return null; },
    state: () => ({ who, yaw, back: Math.cos(aim) < 0, lit: NAMES.filter((g) => lit.has(g)), pain: NAMES.filter((g) => pain.has(g)), glow: Object.fromEntries(NAMES.map((g, k) => [g, glow[k + 1]])), frames, resting: !asked && !moving(), ratio, triangles }),
    dispose() {
      if (asked) cancelAnimationFrame(asked); watch.disconnect(); document.removeEventListener('visibilitychange', awake); canvas.removeEventListener('webglcontextrestored', awake);
      for (const x of [base, ...Object.values(shapes), ...layers.map((l) => l.material), soft, last, quad.geometry, whole, a, b, reliefF, reliefB, heatF, heatB, placeF, placeB, renderer]) x.dispose();
    },
  };
}
