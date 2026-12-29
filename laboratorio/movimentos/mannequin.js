// The block mannequin on a Three.js stage: grey boxes for the body, one thin plate for each muscle group.
// It only draws: where each bone is comes from kinematics.js, so the picture and the tests read the same numbers.
import { solve } from './kinematics.js';

export const PALETTE = { body: '#c3c8d1', off: '#a9afba' };

export function createMannequin(THREE, skeleton) {
  const H = skeleton.height, group = new THREE.Group(), bones = {}, plates = {};
  const body = new THREE.MeshStandardMaterial({ color: PALETTE.body, roughness: 0.75 });
  const off = new THREE.MeshStandardMaterial({ color: PALETTE.off, roughness: 0.8 });
  for (const b of skeleton.bones) {
    const g = new THREE.Group();
    g.name = 'bone:' + b.name; g.matrixAutoUpdate = false;
    bones[b.name] = g; group.add(g);
  }
  for (const s of skeleton.shapes) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(s.size[0] * H, s.size[1] * H, s.size[2] * H), s.muscle ? off : body);
    mesh.position.set(s.center[0] * H, s.center[1] * H, s.center[2] * H);
    mesh.castShadow = true; mesh.receiveShadow = true;
    if (s.muscle) { mesh.name = s.muscle; plates[s.muscle] = mesh; }
    bones[s.bone].add(mesh);
  }
  return {
    group, plates,
    /** Puts every block where the pose says. Returns the solved points (metres). */
    pose(p) {
      const k = solve(skeleton, p);
      for (const [name, m] of Object.entries(k.matrices)) { bones[name].matrix.fromArray(m); bones[name].matrixWorldNeedsUpdate = true; }
      return k.points;
    },
    /** Colour of every muscle plate now, as "#rrggbb". */
    colors() { const o = {}; for (const [n, m] of Object.entries(plates)) o[n] = '#' + m.material.color.getHexString(); return o; },
  };
}
