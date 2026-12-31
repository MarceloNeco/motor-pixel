/* Motor Pixel 1.1: made from 1.0/modulos/personagens3d/index.js by ferramentas/make-1.1.js, for the browsers of 2021 TVs. Read and change that one, never this. */
import * as THREE from "../../libs/three.module.js";
import { GLTFLoader } from "../../libs/three-addons/loaders/GLTFLoader.js";
const NOMES = {
  parado: ["Idle", "parado"],
  correr: ["Run", "correr"],
  pular: ["Jump", "pular"],
  comemorar: ["Victory", "Wave", "comemorar"],
  batida: ["HitReact", "batida"]
};
async function criarPersonagem(loader, url, scene) {
  const gltf = await (loader || new GLTFLoader()).loadAsync(url);
  const raiz = gltf.scene;
  raiz.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  scene.add(raiz);
  const mixer = new THREE.AnimationMixer(raiz);
  const acoes = {};
  for (const [nosso, possiveis] of Object.entries(NOMES)) {
    const clip = gltf.animations.find((c) => possiveis.includes(c.name));
    if (clip) acoes[nosso] = mixer.clipAction(clip);
  }
  const rostos = [];
  raiz.traverse((o) => {
    if (o.isMesh && o.morphTargetDictionary) rostos.push(o);
  });
  const alvo = {};
  let atual = null;
  let tempoPiscar = 3;
  function tocar(nome, fade = 0.25) {
    const nova = acoes[nome];
    if (!nova || nova === atual) return;
    nova.reset().setEffectiveWeight(1).fadeIn(fade).play();
    if (atual) atual.fadeOut(fade);
    atual = nova;
  }
  function tocarUmaVez(nome, depois = "parado") {
    const a = acoes[nome];
    if (!a) return;
    a.setLoop(THREE.LoopOnce, 1);
    a.clampWhenFinished = true;
    tocar(nome, 0.15);
    const fim = (e) => {
      if (e.action === a) {
        mixer.removeEventListener("finished", fim);
        tocar(depois);
      }
    };
    mixer.addEventListener("finished", fim);
  }
  function expressao(nome, valor = 1) {
    for (const k of Object.keys(alvo)) alvo[k] = 0;
    alvo[nome] = valor;
  }
  function atualizar(dt) {
    mixer.update(dt);
    tempoPiscar -= dt;
    if (tempoPiscar <= 0) {
      alvo.piscar = 1;
      setTimeout(() => alvo.piscar = 0, 120);
      tempoPiscar = 3 + Math.random() * 2;
    }
    for (const rosto of rostos) {
      for (const [nome, i] of Object.entries(rosto.morphTargetDictionary)) {
        const desejado = alvo[nome] || 0;
        rosto.morphTargetInfluences[i] += (desejado - rosto.morphTargetInfluences[i]) * Math.min(1, dt * 12);
      }
    }
  }
  const lista = () => ({ animacoes: Object.keys(acoes), expressoes: rostos.flatMap((r) => Object.keys(r.morphTargetDictionary)) });
  return { raiz, tocar, tocarUmaVez, expressao, atualizar, lista };
}
export {
  criarPersonagem
};
