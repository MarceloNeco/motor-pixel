/* Motor Pixel 1.1: made from 1.0/motor.js by ferramentas/make-1.1.js, for the browsers of 2021 TVs. Read and change that one, never this. */
const BASE = new URL("./", import.meta.url);
const carregados = /* @__PURE__ */ new Map();
let manifesto = null;
async function lerManifesto() {
  if (!manifesto) {
    const resp = await fetch(new URL("manifesto.json", BASE));
    if (!resp.ok) throw new Error("Motor: manifesto não encontrado");
    manifesto = await resp.json();
  }
  return manifesto;
}
async function carregar(nome) {
  if (carregados.has(nome)) return carregados.get(nome);
  const promessa = (async () => {
    const m = await lerManifesto();
    const info = m.modulos[nome];
    if (!info) throw new Error(`Motor: módulo desconhecido "${nome}"`);
    for (const dep of info.depende || []) await carregar(dep);
    const modulo = await import(new URL(info.arquivo, BASE).href);
    if (typeof modulo.iniciar === "function") await modulo.iniciar({ motor: Motor });
    return modulo;
  })();
  carregados.set(nome, promessa);
  return promessa;
}
const Motor = {
  versao: "1.1.0",
  /** Carrega um ou mais módulos e devolve um objeto { nome: módulo }. */
  async usar(...nomes) {
    const lista = await Promise.all(nomes.map(carregar));
    return Object.fromEntries(nomes.map((n, i) => [n, lista[i]]));
  },
  /** Modo leve: aparelho fraco ou pedido do usuário. */
  modoLeve() {
    const pouca = (navigator.deviceMemory || 4) <= 2 || (navigator.hardwareConcurrency || 4) <= 2;
    const pediu = localStorage.getItem("motor.modoLeve") === "1";
    return pouca || pediu;
  }
};
export {
  Motor
};
