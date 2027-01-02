/* Motor Pixel 1.1: made from 1.0/modulos/camera3d/index.js by ferramentas/make-1.1.js, for the browsers of 2021 TVs. Read and change that one, never this. */
import * as THREE from "../../libs/three.module.js";
function criarCameras(camera, alvo, paredes, tamanhoMundo) {
  let modo = "atras";
  let tempoCima = 0;
  let usosCima = 3;
  const raio = new THREE.Raycaster();
  const desejada = new THREE.Vector3();
  const olhar = new THREE.Vector3();
  const frente = new THREE.Vector3();
  function trocar() {
    modo = modo === "atras" ? "dentro" : "atras";
    return modo;
  }
  function olharDeCima() {
    if (modo === "cima" || usosCima <= 0) return false;
    usosCima -= 1;
    modo = "cima";
    tempoCima = 1.5 + 3 + 1.5;
    return true;
  }
  function atualizar(dt) {
    frente.set(Math.sin(alvo.rotation.y), 0, Math.cos(alvo.rotation.y));
    if (modo === "dentro") {
      desejada.copy(alvo.position).add(new THREE.Vector3(0, 1.1, 0));
      olhar.copy(desejada).addScaledVector(frente, 5);
      camera.fov = 75;
    } else if (modo === "atras" || modo === "cima") {
      desejada.copy(alvo.position).addScaledVector(frente, -3.5).add(new THREE.Vector3(0, 2, 0));
      olhar.copy(alvo.position).add(new THREE.Vector3(0, 1, 0));
      const origem = olhar.clone();
      const dir = desejada.clone().sub(origem);
      const dist = dir.length();
      raio.set(origem, dir.normalize());
      raio.far = dist;
      const bate = raio.intersectObjects(paredes, false)[0];
      if (bate) desejada.copy(origem).addScaledVector(dir, Math.max(0.6, bate.distance - 0.3));
      camera.fov = 60;
    }
    if (modo === "cima") {
      tempoCima -= dt;
      const total = 6;
      const t = total - tempoCima;
      const subir = Math.min(1, t / 1.5);
      const descer = Math.min(1, Math.max(0, tempoCima) / 1.5);
      const k = Math.min(subir, descer);
      const suave = k * k * (3 - 2 * k);
      const topo = new THREE.Vector3(alvo.position.x, tamanhoMundo * 1.2, alvo.position.z + 0.01);
      desejada.lerp(topo, suave);
      olhar.lerp(new THREE.Vector3(alvo.position.x, 0, alvo.position.z), suave);
      if (tempoCima <= 0) modo = "atras";
    }
    camera.position.lerp(desejada, Math.min(1, dt * (modo === "dentro" ? 20 : 6)));
    camera.updateProjectionMatrix();
    camera.lookAt(olhar);
  }
  return { trocar, olharDeCima, atualizar, get modo() {
    return modo;
  }, get usosCima() {
    return usosCima;
  } };
}
export {
  criarCameras
};
