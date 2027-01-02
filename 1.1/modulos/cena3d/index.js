/* Motor Pixel 1.1: made from 1.0/modulos/cena3d/index.js by ferramentas/make-1.1.js, for the browsers of 2021 TVs. Read and change that one, never this. */
import * as THREE from "../../libs/three.module.js";
import { OrbitControls } from "../../libs/three-addons/controls/OrbitControls.js";
import { modoLeve, nitidez, aCadaQuadro, aoMudarTamanho } from "../nucleo/index.js";
function criarCena(canvas, { fundo = "#BFE6FF", neblina = null, sombra = true, girar = false, camera: posCamera = [0, 1.6, 4], alvo = [0, 1, 0] } = {}) {
  const leve = modoLeve();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !leve, alpha: fundo === null });
  renderer.setPixelRatio(nitidez());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = sombra && !leve;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  if (fundo !== null) scene.background = new THREE.Color(fundo);
  if (neblina) scene.fog = new THREE.Fog(fundo || "#000000", neblina[0], leve ? neblina[1] * 0.6 : neblina[1]);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 200);
  camera.position.set(...posCamera);
  camera.lookAt(...alvo);
  scene.add(new THREE.HemisphereLight("#FFFDF8", "#8A7BB0", 1.1));
  const sol = new THREE.DirectionalLight("#FFF1D6", 2.2);
  sol.position.set(-6, 10, 6);
  sol.castShadow = renderer.shadowMap.enabled;
  sol.shadow.mapSize.set(1024, 1024);
  scene.add(sol);
  let controles = null;
  if (girar) {
    controles = new OrbitControls(camera, canvas);
    controles.target.set(...alvo);
    controles.enableDamping = true;
    controles.enablePan = false;
    controles.minDistance = 0.6;
    controles.maxDistance = 8;
  }
  const desligarTamanho = aoMudarTamanho(canvas, (w, h) => {
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();
  });
  const aCada = /* @__PURE__ */ new Set();
  const desligarLaco = aCadaQuadro((dt) => {
    for (const f of aCada) f(dt);
    controles == null ? void 0 : controles.update();
    renderer.render(scene, camera);
  });
  return {
    THREE,
    renderer,
    scene,
    camera,
    sol,
    controles,
    leve,
    /** Função chamada a cada quadro com o tempo desde o último (segundos). */
    aCadaQuadro(f) {
      aCada.add(f);
      return () => aCada.delete(f);
    },
    /** Desliga tudo e libera a memória da placa de vídeo. */
    destruir() {
      desligarLaco();
      desligarTamanho();
      controles == null ? void 0 : controles.dispose();
      renderer.dispose();
    }
  };
}
export {
  THREE,
  criarCena
};
