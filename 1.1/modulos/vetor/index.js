if(!Element.prototype.replaceChildren){Element.prototype.replaceChildren=function(){while(this.lastChild)this.removeChild(this.lastChild);this.append.apply(this,arguments)}}
/* Motor Pixel 1.1: made from 1.0/modulos/vetor/index.js by ferramentas/make-1.1.js, for the browsers of 2021 TVs. Read and change that one, never this. */
import { reduzirMovimento } from "../nucleo/index.js";
const ESTILO = `
  .mg-ativo { fill: var(--mg-ativo, #FF3B3B) !important; }
  .mg-apoio { fill: var(--mg-apoio, #FF8A8A) !important; }
  .mg-pulsa { animation: mg-pulsa 1.2s ease-in-out infinite; }
  @keyframes mg-pulsa { 50% { opacity: .55; } }
  @media (prefers-reduced-motion: reduce) { .mg-pulsa { animation: none; } }
  .mg-tocavel { cursor: pointer; }
`;
let estiloPosto = false;
function porEstilo() {
  if (estiloPosto) return;
  const s = document.createElement("style");
  s.textContent = ESTILO;
  document.head.append(s);
  estiloPosto = true;
}
async function carregarSVG(url, destino) {
  const texto = await (await fetch(url)).text();
  const doc = new DOMParser().parseFromString(texto, "image/svg+xml");
  const svg = document.importNode(doc.documentElement, true);
  destino.replaceChildren(svg);
  return svg;
}
function realcar(svg, { principal = [], apoio = [], pulsar = true } = {}) {
  var _a;
  porEstilo();
  apagar(svg);
  for (const id of apoio) (_a = svg.querySelector(`#${CSS.escape(id)}`)) == null ? void 0 : _a.classList.add("mg-apoio");
  for (const id of principal) {
    const el = svg.querySelector(`#${CSS.escape(id)}`);
    if (el) {
      el.classList.add("mg-ativo");
      if (pulsar && !reduzirMovimento()) el.classList.add("mg-pulsa");
    }
  }
}
function apagar(svg) {
  svg.querySelectorAll(".mg-ativo,.mg-apoio,.mg-pulsa").forEach((el) => el.classList.remove("mg-ativo", "mg-apoio", "mg-pulsa"));
}
function aoTocarParte(svg, ids, funcao) {
  var _a;
  porEstilo();
  const alvo = new Set(ids);
  for (const id of ids) (_a = svg.querySelector(`#${CSS.escape(id)}`)) == null ? void 0 : _a.classList.add("mg-tocavel");
  const ouvir = (e) => {
    const el = e.target.closest("[id]");
    if (el && alvo.has(el.id)) funcao(el.id, e);
  };
  svg.addEventListener("click", ouvir);
  return () => svg.removeEventListener("click", ouvir);
}
function moverPeca(svg, id, { girar = 0, x = 0, y = 0, eixo = [0, 0], duracao = 600 } = {}) {
  const el = svg.querySelector(`#${CSS.escape(id)}`);
  if (!el) return;
  el.style.transformBox = "view-box";
  el.style.transformOrigin = `${eixo[0]}px ${eixo[1]}px`;
  el.style.transition = reduzirMovimento() ? "none" : `transform ${duracao}ms ease-in-out`;
  el.style.transform = `translate(${x}px, ${y}px) rotate(${girar}deg)`;
}
function mostrarPose(svg, poses, nome, duracao = 250) {
  for (const p of poses) {
    const el = svg.querySelector(`#${CSS.escape(p)}`);
    if (!el) continue;
    el.style.transition = reduzirMovimento() ? "none" : `opacity ${duracao}ms`;
    el.style.opacity = p === nome ? "1" : "0";
  }
}
function neon(svg, cor = "#2F7BFF", ligado = true) {
  const id = "mg-neon";
  let f = svg.querySelector(`#${id}`);
  if (!ligado) {
    svg.style.filter = "";
    return;
  }
  if (!f) {
    const ns = "http://www.w3.org/2000/svg";
    const defs = svg.querySelector("defs") || svg.insertBefore(document.createElementNS(ns, "defs"), svg.firstChild);
    f = document.createElementNS(ns, "filter");
    f.id = id;
    f.innerHTML = `<feGaussianBlur stdDeviation="3" result="b"/><feFlood flood-color="${cor}"/><feComposite in2="b" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge>`;
    defs.append(f);
  }
  svg.style.filter = `url(#${id})`;
}
export {
  aoTocarParte,
  apagar,
  carregarSVG,
  mostrarPose,
  moverPeca,
  neon,
  realcar
};
