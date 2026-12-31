// The see-through body on the screen: one mesh with two shapes, muscles that light up from inside, pain in rings.
// Look approved by the owner on 30/12/2026 (boneco-mistura.png); spec: docs/specs/boneco-laboratorio.md.
import * as THREE from '../../1.0/libs/three.module.js';
import { BOX, GROUPS, STEP, groupAt, middles } from './muscles.js';
import { createHair } from './hair.js';
import { REGIONS, PARTS, placeName } from './regions.js';

const NAMES = Object.keys(GROUPS);
const EDGE = [.03, .34, 1.35], DEEP = [.002, .016, .1]; // light added on black: outline and inside of the body
const SPOTS = 12; // pains at the same time
const CLOSEST = 16;
const PLACES = Object.fromEntries(NAMES.map((g) => [g, middles(g)]));

const VERT = `
  attribute vec3 rest, restNormal; varying vec3 vRest, vRestN, vN, vAt, vEye;
  void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vAt = position; vRest = rest; vRestN = restNormal; vN = normalMatrix * normal; vEye = -p.xyz; gl_Position = projectionMatrix * p; }`;
const FRAG = `
  uniform sampler2D reliefF, reliefB, heatF, heatB, placeF, placeB; uniform vec3 deep, edge; uniform vec3 box; uniform float side, top, lit[${NAMES.length + 1}]; uniform vec4 pain[${SPOTS}]; uniform vec3 painN[${SPOTS}];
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
    relief *= 1.0 - .5 * top; // her muscles are drawn more softly while they are not lit
    float heat = (ahead ? hf : hb) * max(smoothstep(.0, .2, abs(rn.z)), ahead && rn.z < .1 && abs(vRest.x) < 1.25 ? 1.0 : 0.0);
    heat *= lit[int((ahead ? pf : pb) * 255.0 / ${STEP}.0 + .5)];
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
      for (int i = 0; i < ${SPOTS}; i++) {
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
  const extra = 8 + points * 18 + triangles * 6, regionOf = new Uint8Array(body, extra, points), faceOf = new Uint8Array(body, extra + points, points);
  const shape = (positions) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(positions, 3)); g.setIndex(index); g.computeVertexNormals(); return g; };
  const base = shape(set(2)), rest = base.getAttribute('position'), restNormal = base.getAttribute('normal');
  const shapes = { him: shape(set(0)), her: shape(set(1)) }, feet = {};
  for (const [who, g] of Object.entries(shapes)) { g.setAttribute('rest', rest); g.setAttribute('restNormal', restNormal); g.computeBoundingBox(); g.computeBoundingSphere(); feet[who] = g.boundingBox.min.y; }

  const height = Math.max(...Object.values(shapes).map((g) => g.boundingBox.max.y - g.boundingBox.min.y));

  const shared = { reliefF: { value: reliefF }, reliefB: { value: reliefB }, heatF: { value: heatF }, heatB: { value: heatB }, placeF: { value: placeF }, placeB: { value: placeB },
    deep: { value: DEEP }, edge: { value: EDGE }, box: { value: new THREE.Vector3(BOX.x, BOX.top, BOX.bottom) }, top: { value: 0 }, lit: { value: new Array(NAMES.length + 1).fill(0) },
    pain: { value: Array.from({ length: SPOTS }, () => new THREE.Vector4()) }, painN: { value: Array.from({ length: SPOTS }, () => new THREE.Vector3()) } };
  const skin = (side, amount) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, premultipliedAlpha: true, uniforms: { ...shared, side: { value: amount } } });
  const depth = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4 });
  // its far side first, dim (this is what makes it see-through), then its near side
  const doll = new THREE.Group(), layers = [skin(THREE.BackSide, .2), depth, skin(THREE.FrontSide, 1)].map((m, k) => { const l = new THREE.Mesh(shapes.him, m); l.renderOrder = k; doll.add(l); return l; });
  const ear = REGIONS.findIndex((r) => r.id === 'ear'), hair = createHair(shapes.her, rest, EDGE, (i) => regionOf[i] === ear); doll.add(hair); hair.material.uniforms.pain = shared.pain;
  const scene = new THREE.Scene(); scene.add(doll);
  const camera = new THREE.PerspectiveCamera(18, 1, 10, 200);

  // screen passes: a soft glow at a quarter of the size and the reflection on the floor
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), screen = new THREE.Scene(); quad.frustumCulled = false; screen.add(quad);
  const FLAT = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const pass = (fragment, uniforms) => new THREE.ShaderMaterial({ vertexShader: FLAT, fragmentShader: 'varying vec2 u;' + fragment, uniforms, depthTest: false, depthWrite: false });
  const soft = pass('uniform sampler2D t; uniform vec2 d; void main(){ vec3 s = vec3(0.); float w = 0.; for (int i = -7; i <= 7; i++) { float k = exp(-float(i * i) / 18.); s += texture2D(t, u + d * float(i)).rgb * k; w += k; } gl_FragColor = vec4(s / w, 1.); }', { t: { value: null }, d: { value: new THREE.Vector2() } });
  const last = pass(`uniform sampler2D t, b; uniform float line, ground; uniform vec3 edge;
    void main(){ vec4 p = texture2D(t, u); float hurt = clamp(p.a, 0., 1.); vec3 g = texture2D(b, u).rgb * mix(vec3(1.), vec3(.35, .03, .6), hurt), c = p.rgb + g * .62; float dn = line - u.y;
      if (dn > 0.) { vec2 m = vec2(u.x + .004 * sin(u.y * 900.) * (.3 + dn * 8.), line + dn * 1.35); c += (texture2D(b, m).rgb * .75 + texture2D(t, m).rgb * .2) * exp(-dn * 14.) * ground; }
      c.b *= exp(-3. * min(g.r, g.g * 2.) * (1. - hurt)); // the blue of the body must not turn the orange light into pink, the colour of pain
      float spread = exp(-pow((u.x - .5) / .22, 2.)); c += ground * edge * .06 * spread * (dn > 0. ? exp(-dn * 16.) : exp(dn * 60.)); // light on the floor
      c = 1. - exp(-c * 1.5); gl_FragColor = vec4(pow(c, vec3(1. / 1.5)), 1.); }`, { t: { value: null }, b: { value: null }, line: { value: 0 }, ground: { value: 1 }, edge: { value: EDGE } });
  const half = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType;
  const whole = new THREE.WebGLRenderTarget(1, 1, { type: half, samples: 4 }), a = new THREE.WebGLRenderTarget(1, 1, { type: half, depthBuffer: false }), b = a.clone();

  let pace = 9; // how fast the body goes where it was sent: slower after the finger lets it go
  let who = 'him', part = PARTS[0], left = false, chosen = false, ratio = 0, frames = 0, asked = 0, before = 0, slow = [], visible = 1;
  // where the person looks from, now and where it is going: turn, height, closeness, the point of the body in the middle and how much of what is in front of it is taken away
  const now = { yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0, z: 0, cut: 9 }, aim = { ...now }, KEYS = Object.keys(now);
  const glow = new Array(NAMES.length + 1).fill(0), lit = new Set(), pains = []; // pains: points of the mesh
  const SMALL = { yaw: .002, pitch: .002, zoom: .004, x: .002, y: .002, z: .002, cut: .01 };

  const tall = height + 2.1, wide = 12.2, tan = Math.tan(camera.fov * Math.PI / 360);
  const eye = new THREE.Vector3(), v3 = new THREE.Vector3(), normalOf = (i) => new THREE.Vector3().fromBufferAttribute(shapes[who].getAttribute('normal'), i), pointOf = (i) => new THREE.Vector3().fromBufferAttribute(shapes[who].getAttribute('position'), i);
  const middleY = () => tall / 2 - 1.8 + feet[who]; // the whole body, with a strip of floor below
  let far = 60;
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    if (!ratio) ratio = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
    const W = Math.round(w * ratio), H = Math.round(h * ratio); whole.setSize(W, H); for (const t of [a, b]) t.setSize(Math.ceil(W / 4), Math.ceil(H / 4));
    camera.aspect = w / h; far = Math.max(tall / 2 / tan, wide / 2 / tan / camera.aspect) + 2; visible = 2 * far * tan;
    if (part.id !== 'all' && !chosen) frameIt();
  }
  const unit = (zoom) => visible / zoom / Math.max(1, canvas.clientHeight); // size of a point of the screen, in units of the mesh
  // a pain is never drawn too small to be seen from afar
  const wideOf = (i, zoom = now.zoom) => Math.max(REGIONS[regionOf[i]].size, 9 * unit(zoom));
  function place(at = now) {
    doll.position.y = -feet[who]; doll.rotation.y = at.yaw; doll.updateMatrixWorld();
    doll.localToWorld(eye.set(at.x, at.y, at.z));
    camera.position.set(eye.x, eye.y + Math.sin(at.pitch) * far, eye.z + Math.cos(at.pitch) * far); camera.lookAt(eye);
    camera.zoom = at.zoom; camera.near = Math.max(1, far - at.cut); camera.far = far + 20; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }
  function dress() {
    for (const l of layers) l.geometry = shapes[who];
    hair.visible = who === 'her';
    shared.top.value = who === 'her' ? 1 : 0; shared.lit.value = glow;
    for (let k = 0; k < SPOTS; k++) {
      const i = pains[k]; if (i === undefined) { shared.pain.value[k].w = 0; continue; }
      const p = pointOf(i); shared.pain.value[k].set(p.x, p.y, p.z, wideOf(i)); shared.painN.value[k].fromBufferAttribute(restNormal, i);
    }
  }
  const through = (material, to) => { quad.material = material; renderer.setRenderTarget(to); renderer.clear(); renderer.render(screen, flat); };
  function paint() {
    place(); dress();
    renderer.setRenderTarget(whole); renderer.clear(); renderer.render(scene, camera);
    soft.uniforms.t.value = whole.texture; soft.uniforms.d.value.set(1 / a.width, 0); through(soft, a);
    soft.uniforms.t.value = a.texture; soft.uniforms.d.value.set(0, 1 / a.height); through(soft, b);
    last.uniforms.t.value = whole.texture; last.uniforms.b.value = b.texture; last.uniforms.line.value = new THREE.Vector3(0, 0, 0).project(camera).y / 2 + .5;
    last.uniforms.ground.value = Math.max(0, 1 - (now.zoom - 1) * 3) * Math.max(0, 1 - Math.abs(now.pitch) * 5); through(last, null);
    frames++;
  }
  const target = (k) => (lit.has(NAMES[k - 1]) ? 1 : 0);
  const moving = () => KEYS.some((k) => now[k] !== aim[k]) || glow.some((v, k) => k > 0 && v !== target(k));
  function jump() { Object.assign(now, aim); for (let k = 1; k < glow.length; k++) glow[k] = target(k); }
  function frame(start) {
    asked = 0; const dt = before ? Math.min(.05, (start - before) / 1000) : 1 / 60; before = start;
    for (const k of KEYS) { now[k] += (aim[k] - now[k]) * (1 - Math.exp(-dt * (k === 'yaw' ? pace : 9))); if (Math.abs(aim[k] - now[k]) < SMALL[k]) now[k] = aim[k]; }
    for (let k = 1; k < glow.length; k++) { const t = target(k), step = dt / .28; glow[k] = Math.abs(t - glow[k]) <= step ? t : glow[k] + Math.sign(t - glow[k]) * step; }
    paint();
    requestAnimationFrame((then) => { // how long this picture took: measured one by one, so that a slow finger does not count
      slow.push(then - start); if (slow.length < 12) return;
      if (slow.reduce((s, v) => s + v) / 12 > 45 && ratio > 1) { ratio = Math.max(1, ratio - .5); size(); wake(); } slow = [];
    });
    if (moving()) wake(); else before = 0;
  }
  // nothing is drawn unless something changed
  function wake() { if (calm()) jump(); if (!asked && !document.hidden) asked = requestAnimationFrame(frame); }

  const ray = new THREE.Raycaster(), bary = new THREE.Vector3();
  // what is under a point of the canvas: { group, vertex } (group: muscle, or null), or null outside the body
  function pick(x, y, at = now) {
    place(at); dress(); const w = canvas.clientWidth, h = canvas.clientHeight;
    ray.setFromCamera(new THREE.Vector2(x / w * 2 - 1, 1 - y / h * 2), camera); ray.near = camera.near; ray.far = camera.far;
    const hit = ray.intersectObject(layers[2])[0];
    if (!hit) { // her bun stands above the head: a touch on it is a touch on the skull under it
      const bun = who === 'her' && ray.intersectObject(hair)[0]; if (!bun) return null; const p = doll.worldToLocal(bun.point.clone()); let near = -1, least = 9;
      for (let i = 0; i < points; i++) if (REGIONS[regionOf[i]].id === 'skull') { const d = pointOf(i).distanceTo(p); if (d < least) { least = d; near = i; } }
      return least < 1.6 ? { group: null, vertex: near } : null;
    }
    const { a: i, b: j, c: k } = hit.face, here = doll.worldToLocal(hit.point.clone());
    THREE.Triangle.getBarycoord(here, pointOf(i), pointOf(j), pointOf(k), bary);
    const mix = (from) => new THREE.Vector3().addScaledVector(v3.fromBufferAttribute(from, i), bary.x).addScaledVector(v3.fromBufferAttribute(from, j), bary.y).addScaledVector(v3.fromBufferAttribute(from, k), bary.z);
    const r = mix(rest), vertex = [i, j, k].reduce((m, n) => (pointOf(n).distanceTo(here) < pointOf(m).distanceTo(here) ? n : m)), kind = REGIONS[regionOf[vertex]].id;
    return { group: /^(hand|palm|thumb|index|middle|ring|little|toe|sole|heel|instep|skull|forehead|eye|ear|face|jaw)/.test(kind) ? null : groupAt(mix(restNormal).z > 0, r.x, r.y), vertex };
  }
  const project = (i) => { const p = doll.localToWorld(pointOf(i)).project(camera); return { x: (p.x + 1) / 2 * canvas.clientWidth, y: (1 - p.y) / 2 * canvas.clientHeight }; };
  // the first point of a list that can really be seen from there: turned to the person, on the screen, with nothing in front of it
  function seen(list, at, facing = .7) {
    place(at); const eyeWay = new THREE.Vector3(-Math.sin(at.yaw) * Math.cos(at.pitch), Math.sin(at.pitch), Math.cos(at.yaw) * Math.cos(at.pitch));
    let tries = 0;
    for (const i of list) {
      if (normalOf(i).dot(eyeWay) < facing) continue; if (++tries > 14) break;
      place(at); const p = project(i); if (p.x < 6 || p.y < 6 || p.x > canvas.clientWidth - 6 || p.y > canvas.clientHeight - 6) continue;
      const hit = pick(p.x, p.y, at); if (hit && hit.vertex === i) { place(at); return i; }
    }
    return undefined;
  }
  // points of a muscle group, the ones nearest to its middle first
  function ofGroup(group) {
    const list = [];
    for (let i = 0; i < points; i++) { const m = PLACES[group][restNormal.getZ(i) > 0 ? 0 : 1]; if (!m) continue; const d = Math.hypot(Math.abs(rest.getX(i)) - m[0], rest.getY(i) - m[1]); if (d < .8 && groupAt(restNormal.getZ(i) > 0, rest.getX(i), rest.getY(i), 0) === group) list.push([d, i]); }
    return list.sort((p, q) => p[0] - q[0]).map((p) => p[1]);
  }
  // points of a region, on one side when it has sides, the ones nearest to its middle first; face: only that face
  function ofRegion(id, isLeft, face) {
    const k = REGIONS.findIndex((r) => r.id === id), both = REGIONS[k].kind === 'c', list = [], c = [0, 0, 0];
    for (let i = 0; i < points; i++) if (regionOf[i] === k && (both || (rest.getX(i) > 0) === isLeft) && (face === undefined || faceOf[i] === face)) list.push(i);
    for (const i of list) { c[0] += (both ? Math.abs(rest.getX(i)) : rest.getX(i)) / list.length; c[1] += rest.getY(i) / list.length; c[2] += rest.getZ(i) / list.length; }
    if (id === 'skull') c.splice(0, 3, .3, 7.9, -.2); // its middle is beside the ear: the back of the head tells it better
    const d = (i) => Math.hypot((both ? Math.abs(rest.getX(i)) : rest.getX(i)) - c[0], rest.getY(i) - c[1], rest.getZ(i) - c[2]) + (both && isLeft === rest.getX(i) < 0 ? .01 : 0);
    return list.sort((p, q) => d(p) - d(q));
  }
  const nearestTurn = (yaw) => yaw + Math.PI * 2 * Math.round((aim.yaw - yaw) / (Math.PI * 2));
  const WAYS = [[0, 0], [Math.PI, 0], [Math.PI / 2, 0], [-Math.PI / 2, 0], [0, -1.1], [0, 1.1], [Math.PI, -.9]];
  // turns the body, only if needed, until a point of the list is in sight; the ways are tried from the nearest to the present one
  function reveal(all, share = .35) {
    const list = all.slice(0, Math.max(8, Math.ceil(all.length * share))); let i = seen(list, aim); if (i !== undefined) return i;
    for (const [yaw, pitch] of WAYS) { const way = { ...aim, yaw: nearestTurn(yaw), pitch }; i = seen(list, way); if (i !== undefined) { Object.assign(aim, way); return i; } }
    return list[0];
  }
  // comes close to the part: its regions fill the picture and what passes in front of them is taken away
  function frameIt() {
    if (part.id === 'all') { Object.assign(aim, { zoom: 1, x: 0, y: middleY(), z: 0, cut: 9 }); return; }
    const ids = part.regions.map((id) => REGIONS.findIndex((r) => r.id === id)), box = new THREE.Box3();
    for (let i = 0; i < points; i++) if (ids.includes(regionOf[i]) && (!part.sided || part.whole || (rest.getX(i) > 0) === left)) box.expandByPoint(pointOf(i));
    if (part.id === 'head' && who === 'her') box.max.y += .8; // her bun
    const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3()), across = Math.max(s.x, s.z);
    Object.assign(aim, { x: c.x, y: c.y, z: c.z, cut: Math.hypot(across, s.y) / 2 + .15, zoom: Math.min(CLOSEST, Math.max(1.3, Math.min(visible / (s.y * 1.25), visible * camera.aspect / (across * 1.2)))) });
  }
  // free closeness (fingers or buttons); all the way back is the whole body again
  function closer(by) {
    chosen = true; // from here on the closeness is the person's: a new size of the screen does not change it
    aim.zoom = Math.min(CLOSEST, Math.max(1, aim.zoom * by)); if (aim.zoom < 1.04) { part = PARTS[0]; frameIt(); aim.pitch = 0; } else if (aim.zoom < 1.4) aim.cut = 9;
  }

  size(); frameIt(); Object.assign(now, aim); wake();
  const watch = new ResizeObserver(() => { size(); wake(); }); watch.observe(canvas);
  const awake = () => { before = 0; wake(); };
  document.addEventListener('visibilitychange', awake); canvas.addEventListener('webglcontextrestored', awake);
  const nameOf = (i) => placeName(regionOf[i], rest.getX(i), faceOf[i]);
  const under = (vertex) => pains.findIndex((i) => pointOf(i).distanceTo(pointOf(vertex)) < wideOf(i) * 1.05);
  const inRegion = (id, isLeft) => pains.filter((i) => REGIONS[regionOf[i]].id === id && (REGIONS[regionOf[i]].kind === 'c' || (rest.getX(i) > 0) === isLeft));

  return {
    who(name) { who = name; chosen = false; frameIt(); if (part.id === 'all') Object.assign(now, { x: aim.x, y: aim.y, z: aim.z }); wake(); },
    turn(by) { pace = 9; aim.yaw += by; wake(); },
    // straight to one side of the body
    look(yaw) { pace = 9; aim.yaw = nearestTurn(yaw); aim.pitch = 0; wake(); },
    // by finger, at once: turn and height, in points of the screen. The closer, the slower, so that the skin goes about as far as the finger
    drag(dx, dy) { const k = Math.pow(now.zoom, -.75); aim.yaw = now.yaw + dx * .011 * k; aim.pitch = Math.max(-1.25, Math.min(1.25, now.pitch + dy * .008 * k)); now.yaw = aim.yaw; now.pitch = aim.pitch; wake(); },
    // a finger on a body that slides stops it: true when it did; a turn asked by button goes on
    hold() { const sliding = pace === 4 && Math.abs(aim.yaw - now.yaw) > .03; if (sliding) aim.yaw = now.yaw; return sliding; },
    // the finger lets go, at so many points a second: the body slides on and stops softly; seen whole, it stands straight again
    release(speed) { if (!calm() && speed) { pace = 4; aim.yaw = now.yaw + Math.max(-1.5, Math.min(1.5, speed * .011 * Math.pow(now.zoom, -.75) / pace)); } if (part.id === 'all' && now.zoom < 1.3) aim.pitch = 0; wake(); },
    // two fingers: closer or away, and sideways. x, y: the middle of the fingers on the canvas; what is there stays there
    pinch(by, dx, dy, x, y) {
      const from = aim.zoom; closer(by); const more = aim.zoom / from - 1; dx -= (x - canvas.clientWidth / 2) * more; dy -= (y - canvas.clientHeight / 2) * more;
      if (part.id !== 'all' || aim.zoom > 1.04) {
        const u = unit(aim.zoom), move = new THREE.Vector3(-dx * u, dy * u * Math.cos(aim.pitch), -dy * u * Math.sin(aim.pitch)).applyAxisAngle(new THREE.Vector3(0, 1, 0), -aim.yaw);
        aim.x = Math.max(-6, Math.min(6, aim.x + move.x)); aim.y = Math.max(-9, Math.min(9, aim.y + move.y)); aim.z = Math.max(-4, Math.min(4, aim.z + move.z));
      }
      Object.assign(now, aim); wake();
    },
    closer(by) { closer(by); wake(); },
    go(id, isLeft) { part = PARTS.find((p) => p.id === id); left = isLeft; chosen = false; pace = 9; frameIt(); if (part.id === 'all') { aim.pitch = 0; aim.yaw = nearestTurn(Math.cos(aim.yaw) < -.5 ? Math.PI : 0); } else { aim.yaw = nearestTurn(part.back ? Math.PI : 0); aim.pitch = 0; } wake(); },
    pick,
    light(group, on, turn) { if (on) { lit.add(group); if (turn) reveal(ofGroup(group)); } else lit.delete(group); wake(); },
    // a touch: takes away the pain that is there or marks a new one; gives the words, or null when there is no room for more
    hurt(vertex) { const k = under(vertex); if (k >= 0) { const [i] = pains.splice(k, 1); wake(); return { on: false, name: nameOf(i) }; } if (pains.length >= SPOTS) return null; pains.push(vertex); wake(); return { on: true, name: nameOf(vertex) }; },
    // a button: marks the region where it can be seen, or takes away what is marked in it
    hurtRegion(id, isLeft) {
      const there = inRegion(id, isLeft); if (there.length) { for (const i of there) pains.splice(pains.indexOf(i), 1); wake(); return { on: false, name: nameOf(there[0]) }; }
      if (pains.length >= SPOTS) return null; const i = reveal(ofRegion(id, isLeft), id === 'skull' ? .12 : .35); pains.push(i); wake(); return { on: true, name: nameOf(i) };
    },
    hurts: (id, isLeft) => inRegion(id, isLeft).length > 0,
    heal(k) { const [i] = pains.splice(k, 1); wake(); return nameOf(i); },
    clear() { lit.clear(); pains.length = 0; wake(); },
    spot(group) { const i = seen(ofGroup(group), now); return i === undefined ? null : project(i); },
    place(id, side, face) { const i = seen(ofRegion(id, side === 'left', face), now, face === undefined ? .7 : .3); return i === undefined ? null : project(i); },
    painFrom: (id, side) => Math.min(...ofRegion(id, side === 'left').map((i) => pointOf(i).distanceTo(pointOf(pains[0])))), // for the tests
    state: () => ({ who, yaw: now.yaw, pitch: now.pitch, zoom: now.zoom, aimYaw: aim.yaw, aimPitch: aim.pitch, part: part.id, left, lit: NAMES.filter((g) => lit.has(g)), pains: pains.map(nameOf), glow: Object.fromEntries(NAMES.map((g, k) => [g, glow[k + 1]])), frames, resting: !asked && !moving(), ratio, triangles }),
    dispose() {
      if (asked) cancelAnimationFrame(asked); watch.disconnect(); document.removeEventListener('visibilitychange', awake); canvas.removeEventListener('webglcontextrestored', awake);
      for (const x of [base, ...Object.values(shapes), ...layers.map((l) => l.material), hair.geometry, hair.material, soft, last, quad.geometry, whole, a, b, reliefF, reliefB, heatF, heatB, placeF, placeB, renderer]) x.dispose();
    },
  };
}
