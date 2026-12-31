// Her hair: only drawing (a touch goes through it), tied in a high bun, so that her neck stays in sight.
import * as THREE from '../../1.0/libs/three.module.js';

// How far inside the hair a point of the base mesh is (below zero: skin). The line goes from the forehead, over the ear, to the nape.
function depthAt(x, y, z, nape) {
  const front = Math.min(1, Math.max(0, (z - .35) / 1.05)), back = Math.min(1, Math.max(0, (.35 - z) / .6));
  const temple = .16 * Math.exp(-Math.pow((Math.abs(x) - .5) / .14, 2)) * front;
  return y - (7.38 + .72 * front * front + temple - (7.38 - nape) * back);
}

const s = { nape: 6.5, thick: .08, top: .07, from: [0, 8.42, -.12], lines: 46, bun: .5 };

const VERT = `
  attribute float inside, strand; attribute vec3 rest; varying vec3 vRest; varying float vIn, vStrand; varying vec3 vN, vEye, vAt;
  void main() { vAt = position; vec4 p = modelViewMatrix * vec4(position, 1.0); vIn = inside; vRest = rest; vStrand = strand; vN = normalMatrix * normal; vEye = -p.xyz; gl_Position = projectionMatrix * p; }`;
const FRAG = `
  uniform vec3 edge; uniform vec4 pain[12]; varying vec3 vRest; varying float vIn, vStrand; varying vec3 vN, vEye, vAt;
  void main() {
    float nz = abs(dot(normalize(vN), normalize(vEye))), x = abs(vRest.x), y = vRest.y, z = vRest.z;
    // the same line as depthAt, worked out at each point of the screen, or the edge would follow the triangles; and a round space for the ear
    float front = clamp((z - .35) / 1.05, 0.0, 1.0), back = clamp((.35 - z) / .6, 0.0, 1.0), d = y - (7.38 + .72 * front * front + .16 * exp(-pow((x - .5) / .14, 2.0)) * front - ${(7.38 - 6.5).toFixed(2)} * back);
    if (x > .5) d = min(d, (length(vec2((z - .34) / .24, (y - 7.12) / .4)) - 1.0) * .3);
    float on = vIn > 5.0 ? 1.0 : smoothstep(.0, .07, d);
    for (int i = 0; i < 12; i++) if (pain[i].w > 0.0) on *= .12 + .88 * smoothstep(pain[i].w, pain[i].w * 1.25, distance(vAt, pain[i].xyz)); // the pain shows through
    float hair = pow(.5 + .5 * sin(vStrand), 3.0) * .6 + pow(.5 + .5 * sin(vStrand * 2.7 + 1.0), 6.0) * .4;
    gl_FragColor = vec4((edge * (.16 + hair * .5 + pow(1.0 - nz, 2.2) * .8) + vec3(.02, .05, .08) * hair) * on, 0.0);
  }`;

// shape: the body on the screen; rest: the base mesh; skip(i): points the hair never covers (the ears).
export function createHair(shape, rest, edge, skip) {
  const at = shape.getAttribute('position'), normal = shape.getAttribute('normal'), index = shape.getIndex(), P = [], IN = [], STRAND = [], I = [], REST = [], made = new Map();
  const depth = (i) => Math.min(depthAt(rest.getX(i), rest.getY(i), rest.getZ(i), s.nape), skip(i) ? -.01 : 9);
  // the strands leave from one point (the bun)
  const strand = (x, y, z) => Math.atan2(x - s.from[0], (z - s.from[2]) * .8 - (8.42 - y) * .6) * s.lines;
  const point = (i) => {
    if (!made.has(i)) {
      const d = depth(i), t = s.thick * Math.min(1, Math.max(0, d / .25)) + s.top * Math.min(1, Math.max(0, d - .3));
      made.set(i, P.length / 3); P.push(at.getX(i) + normal.getX(i) * t, at.getY(i) + normal.getY(i) * t, at.getZ(i) + normal.getZ(i) * t); IN.push(d); REST.push(rest.getX(i), rest.getY(i), rest.getZ(i)); STRAND.push(strand(Math.abs(rest.getX(i)), rest.getY(i), rest.getZ(i)));
    }
    return made.get(i);
  };
  for (let t = 0; t < index.count; t += 3) { const f = [index.getX(t), index.getX(t + 1), index.getX(t + 2)]; if (f.some((i) => depth(i) > -.1) && f.every((i) => depth(i) > -.5)) I.push(...f.map(point)); }
  {
    // a round knot on the skin nearest to where the strands meet
    let best = 0, least = 9; for (let i = 0; i < rest.count; i++) { const d = Math.hypot(rest.getX(i), rest.getY(i) - s.from[1], rest.getZ(i) - s.from[2]); if (d < least) { least = d; best = i; } }
    const ball = new THREE.SphereGeometry(s.bun, 28, 20), b = ball.getAttribute('position'), first = P.length / 3, way = new THREE.Vector3().fromBufferAttribute(normal, best).setX(0).normalize(), c = new THREE.Vector3().fromBufferAttribute(at, best).setX(0).addScaledVector(way, s.bun * .62);
    const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way), v = new THREE.Vector3();
    for (let i = 0; i < b.count; i++) { v.fromBufferAttribute(b, i); const spin = Math.atan2(v.z, v.x), high = v.y / s.bun; v.y *= .8; v.applyQuaternion(turn).add(c); P.push(v.x, v.y, v.z); IN.push(9); REST.push(0, 0, 0); STRAND.push(high * 22 + Math.sin(spin) * 3); }
    for (const i of ball.getIndex().array) I.push(first + i); ball.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('inside', new THREE.Float32BufferAttribute(IN, 1)); g.setAttribute('rest', new THREE.Float32BufferAttribute(REST, 3)); g.setAttribute('strand', new THREE.Float32BufferAttribute(STRAND, 1)); g.setIndex(I); g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, premultipliedAlpha: true, uniforms: { edge: { value: edge } } }));
  mesh.renderOrder = 3; return mesh;
}
