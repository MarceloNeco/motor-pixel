/* Motor Pixel 1.1: made from 1.0/modulos/nucleo/index.js by ferramentas/make-1.1.js, for the browsers of 2021 TVs. Read and change that one, never this. */
function modoLeve() {
  const pouca = (navigator.deviceMemory || 4) <= 2 || (navigator.hardwareConcurrency || 4) <= 2;
  let pediu = false;
  try {
    pediu = localStorage.getItem("motor.modoLeve") === "1";
  } catch {
  }
  return pouca || pediu;
}
function reduzirMovimento() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function nitidez() {
  return Math.min(devicePixelRatio || 1, modoLeve() ? 1 : 2);
}
const inscritos = /* @__PURE__ */ new Set();
let rodando = false, anterior = 0;
function quadro(t) {
  const dt = Math.min((t - anterior) / 1e3, 0.05);
  anterior = t;
  for (const f of inscritos) f(dt, t);
  if (inscritos.size && !document.hidden) requestAnimationFrame(quadro);
  else rodando = false;
}
function aCadaQuadro(funcao) {
  inscritos.add(funcao);
  if (!rodando) {
    rodando = true;
    anterior = performance.now();
    requestAnimationFrame(quadro);
  }
  return () => inscritos.delete(funcao);
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && inscritos.size && !rodando) {
    rodando = true;
    anterior = performance.now();
    requestAnimationFrame(quadro);
  }
});
function aoMudarTamanho(elemento, funcao) {
  const ro = new ResizeObserver(() => funcao(elemento.clientWidth, elemento.clientHeight));
  ro.observe(elemento);
  funcao(elemento.clientWidth, elemento.clientHeight);
  return () => ro.disconnect();
}
export {
  aCadaQuadro,
  aoMudarTamanho,
  modoLeve,
  nitidez,
  reduzirMovimento
};
