/* Motor Pixel 1.1: made from 1.0/modulos/offline/index.js by ferramentas/make-1.1.js, for the browsers of 2021 TVs. Read and change that one, never this. */
const BASE = new URL("../../", import.meta.url);
const PREFIXO = "motor-pixel@1.1-";
let manifesto = null;
async function lerManifesto() {
  if (!manifesto) manifesto = await (await fetch(new URL("manifesto.json", BASE))).json();
  return manifesto;
}
function marca(nome) {
  return new URL(`__guardado__/${nome}`, BASE).href;
}
async function gaveta() {
  return PREFIXO + (await lerManifesto()).versao;
}
function arquivosDe(m, nomes) {
  const vistos = /* @__PURE__ */ new Set(), arquivos = /* @__PURE__ */ new Set([new URL("motor.js", BASE).href, new URL("manifesto.json", BASE).href]);
  const visitar = (n) => {
    if (vistos.has(n)) return;
    vistos.add(n);
    const info = m.modulos[n];
    if (!info) throw new Error(`Motor: módulo desconhecido "${n}"`);
    (info.depende || []).forEach(visitar);
    arquivos.add(new URL(info.arquivo, BASE).href);
    (info.libs || []).forEach((l) => arquivos.add(new URL(l, BASE).href));
  };
  nomes.forEach(visitar);
  return { arquivos: [...arquivos], modulos: [...vistos] };
}
async function listarArquivos(...nomes) {
  return arquivosDe(await lerManifesto(), nomes).arquivos;
}
async function estaGuardado(...nomes) {
  if (typeof caches === "undefined") return false;
  const m = await lerManifesto(), { modulos } = arquivosDe(m, nomes);
  if (!await caches.has(PREFIXO + m.versao)) return false;
  const c = await caches.open(PREFIXO + m.versao);
  for (const n of modulos) if (!await c.match(marca(n))) return false;
  return true;
}
async function guardarNoAparelho(nomes, { aoAndar } = {}) {
  if (typeof caches === "undefined") return false;
  const m = await lerManifesto(), { arquivos, modulos } = arquivosDe(m, [].concat(nomes));
  const c = await caches.open(PREFIXO + m.versao);
  let feitos = 0;
  for (const url of arquivos) {
    if (!await c.match(url)) {
      const r = await fetch(url, { cache: "reload" });
      if (r.status !== 200) return false;
      await c.put(url, r);
    }
    feitos += 1;
    if (aoAndar) aoAndar(feitos, arquivos.length);
  }
  for (const n of modulos) {
    const deste = arquivosDe(m, [n]).arquivos;
    let ok = true;
    for (const url of deste) if (!await c.match(url)) {
      ok = false;
      break;
    }
    if (ok) await c.put(marca(n), new Response(m.versao));
  }
  for (const k of await caches.keys()) if (k.startsWith(PREFIXO) && k !== PREFIXO + m.versao) await caches.delete(k);
  return estaGuardado(...modulos);
}
export {
  estaGuardado,
  gaveta,
  guardarNoAparelho,
  listarArquivos
};
