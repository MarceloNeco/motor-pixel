/* Module transicoes: one set of screen transitions for every app (spec docs/specs/transicoes-de-tela.md).
   The times and the curves live here and nowhere else. Every function returns a promise:
   true  = the movement ended, the app may hide or remove the element now;
   false = a newer movement on the same element took its place: hide nothing.
   Written for this engine; no dependency, no CSS file, nothing newer than Chromium 79. */
import { modoLeve, reduzirMovimento } from '../../1.0/modulos/nucleo/index.js';

export const TEMPOS = { sair: 150, entrar: 220, festa: 450 };   // ms; "festa" is for games only
export const CURVAS = { suave: 'cubic-bezier(.2,.8,.2,1)', salto: 'cubic-bezier(.3,1.6,.5,1)' };

/* reduzir / leve: null follows the device; true or false is the choice the person made inside the app.
   ritmo: 1 is normal; a bigger number is slow motion, for the lab page only. */
const cfg = { reduzir: null, leve: null, ritmo: 1 };
export function configurar(o) { for (const k in cfg) if (k in o) cfg[k] = o[k]; }
export function semMovimento() { return cfg.reduzir === null ? reduzirMovimento() : cfg.reduzir; }
const weak = () => (cfg.leve === null ? modoLeve() : cfg.leve);

const running = new WeakMap();
const afterPaint = (f) => requestAnimationFrame(() => requestAnimationFrame(f));

/** The one place that moves things. "transform" in the frames is added to the place the element already has. */
export function mover(el, frames, o = {}) {
  const before = running.get(el), css = getComputedStyle(el);
  const base = before ? before.base : (css.transform === 'none' ? '' : css.transform + ' ');
  let first = null;
  if (before && !before.done) { first = {}; for (const k in frames[0]) if (k !== 'offset') first[k] = css[k]; }
  if (before) before.stop();
  if (semMovimento()) return Promise.resolve(true);
  const keys = frames.map((f) => (f.transform === undefined ? f : Object.assign({}, f, { transform: base + f.transform })));
  if (first) keys[0] = first;
  const ms = (o.ms || TEMPOS.entrar) * cfg.ritmo, held = {};
  const hold = Object.assign({}, o.segurar, o.saindo ? { pointerEvents: 'none' } : null);
  for (const k in hold) { held[k] = el.style[k] || ''; el.style[k] = hold[k]; }
  const a = el.animate(keys, { duration: ms, easing: o.curva || CURVAS.suave, fill: 'both' });
  return new Promise((answer) => {
    const me = { base, full: o.full, done: false, stop() { end(false); clear(); } };
    const clear = () => { a.cancel(); if (running.get(el) === me) running.delete(el); };
    const end = (ok) => {
      if (me.done) return;
      me.done = true; clearTimeout(timer);
      for (const k in held) el.style[k] = held[k];
      answer(ok);
      if (ok) afterPaint(clear);   // the last frame stays until the app has hidden the element
    };
    const timer = setTimeout(() => end(true), ms + 200);   // a page in the background may never say it ended
    a.onfinish = () => end(true);
    running.set(el, me);
  });
}

const OUT = { ms: TEMPOS.sair, saindo: true };
const rest = 'translate(0px,0px)';
const shade = (el, on) => { if (el) mover(el, on ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], on ? {} : OUT); };
const pair = (away) => [Object.assign({ opacity: 0 }, away), { opacity: 1, transform: rest }];
const back = (frames) => frames.slice().reverse();

/* 1. Side menu: slides from its edge while the background darkens. o.lado: 'esquerda' (default) or 'direita'. */
const edge = (o) => [{ transform: `translateX(${o && o.lado === 'direita' ? 105 : -105}%)` }, { transform: 'translateX(0%)' }];
export function abrirGaveta(painel, fundo, o) { shade(fundo, true); return mover(painel, edge(o)); }
export function fecharGaveta(painel, fundo, o) { shade(fundo, false); return mover(painel, back(edge(o)), OUT); }

/* 2. Menu of options: grows from the button that opened it. */
export function abrirMenu(menu, botao) {
  if (botao) {
    const m = menu.getBoundingClientRect(), b = botao.getBoundingClientRect();
    const x = Math.round(Math.max(0, Math.min(m.width, b.left + b.width / 2 - m.left)));
    menu.style.transformOrigin = `${x}px ${b.top + b.height / 2 <= m.top + m.height / 2 ? 0 : Math.round(m.height)}px`;
  }
  return mover(menu, pair({ transform: 'scale(.94)' }).map((f, i) => (i ? { opacity: 1, transform: 'scale(1)' } : f)));
}
export function fecharMenu(menu) { return mover(menu, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.97)' }], OUT); }

/* 3. Window: on a phone it rises from the bottom as a sheet, on a wide screen it settles in the middle. o.folha decides by hand. */
const win = (o) => ((o && o.folha !== undefined ? o.folha : innerWidth <= 600)
  ? [{ transform: 'translateY(100%)' }, { transform: 'translateY(0%)' }]
  : [{ opacity: 0, transform: 'translateY(12px) scale(.97)' }, { opacity: 1, transform: 'translateY(0px) scale(1)' }]);
export function abrirJanela(caixa, fundo, o) { shade(fundo, true); return mover(caixa, win(o)); }
export function fecharJanela(caixa, fundo, o) { shade(fundo, false); return mover(caixa, back(win(o)), OUT); }

/* 4. Notice ("Salvo", "Desfazer"): rises, and leaves without calling attention. */
const note = pair({ transform: 'translate(0px,16px)' });
export function mostrarAviso(el) { return mover(el, note); }
export function tirarAviso(el) { return mover(el, [note[1], { opacity: 0, transform: 'translate(0px,8px)' }], OUT); }

/* 5. Page or tab: forward (1) comes from the right, back (-1) from the left, 0 only fades. "sai" may be null (one container).
   The page that leaves is gone before the end, but both end together, so the app hides the old one in time. */
const step = (d) => pair({ transform: `translateX(${24 * d}px)` }).map((f, i) => (i ? { opacity: 1, transform: 'translateX(0px)' } : f));
export function trocarPagina(sai, entra, direcao = 1) {
  const s = step(-direcao), gone = sai ? mover(sai, [s[1], Object.assign({ offset: 0.6 }, s[0]), s[0]], { saindo: true }) : null;
  return entra ? mover(entra, step(direcao)) : gone || Promise.resolve(true);
}

/* 6. Card that opens: the page is born from the card, and goes back into it. */
function born(card, page) {
  const c = card.getBoundingClientRect(), p = page.getBoundingClientRect(), px = (n) => `${Math.round(Math.max(0, n))}px`;
  const r = getComputedStyle(card).borderTopLeftRadius || '0px';
  return [{ opacity: 0, transform: `translate(${Math.round(c.left - p.left)}px,${Math.round(c.top - p.top)}px)`, clipPath: `inset(0px ${px(p.width - c.width)} ${px(p.height - c.height)} 0px round ${r})` },
    { opacity: 1, transform: rest, clipPath: 'inset(0px 0px 0px 0px round 0px)' }];
}
export function abrirCartao(cartao, pagina) { return !cartao || weak() ? trocarPagina(null, pagina, 1) : mover(pagina, born(cartao, pagina)); }
export function fecharCartao(cartao, pagina) { return !cartao || weak() ? trocarPagina(pagina, null, -1) : mover(pagina, back(born(cartao, pagina)), OUT); }

/* 7 and 8. A part that opens and closes, and an item that comes into or leaves a list: the rest makes room. */
function folded(el) {
  const s = getComputedStyle(el), now = running.get(el), open = { opacity: 1 }, shut = { opacity: 0 };
  if (now && !now.done && now.full) return now.full;   // in the middle of a movement: keep the real size
  if (parseFloat(s.height) > innerHeight * 1.5) return [shut, open];   // too tall: only fades, or a slow device stutters
  for (const k of ['height', 'paddingTop', 'paddingBottom', 'marginTop', 'marginBottom']) { open[k] = s[k] || '0px'; shut[k] = '0px'; }
  return [shut, open];
}
const clip = (full, more) => Object.assign({ full, segurar: { overflow: 'hidden' } }, more);
export function abrirParte(el) { const f = folded(el); return mover(el, f, clip(f)); }
export function fecharParte(el) { const f = folded(el); return mover(el, back(f), clip(f, OUT)); }
export function entrarItem(el) { return abrirParte(el); }
export function sairItem(el) {
  const f = folded(el);
  return mover(el, [f[1], Object.assign({}, f[1], { opacity: 0, offset: 0.4 }), f[0]], clip(f, { saindo: true }));
}

/* 9. Games: a bubble covers the screen, aoCobrir() changes the phase behind it, and the bubble goes away. o: { x, y, cor, em } */
export async function cobrirTela(aoCobrir, o = {}) {
  if (semMovimento()) { await aoCobrir(); return true; }
  const box = o.em || document.body, w = o.em ? box.clientWidth : innerWidth, h = o.em ? box.clientHeight : innerHeight;
  const x = o.x === undefined ? w / 2 : o.x, y = o.y === undefined ? h / 2 : o.y;
  const size = Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) / 2);   // drawn at a quarter of the size: light on a weak tablet
  const el = document.createElement('div');
  Object.assign(el.style, { position: o.em ? 'absolute' : 'fixed', left: `${x - size / 2}px`, top: `${y - size / 2}px`, width: `${size}px`, height: `${size}px`,
    borderRadius: '50%', background: o.cor || '#F6C453', zIndex: 9998, willChange: 'transform' });
  el.setAttribute('aria-hidden', 'true'); box.appendChild(el);
  try {
    await mover(el, [{ transform: 'scale(.01)' }, { transform: 'scale(4.1)' }], { ms: TEMPOS.festa });
    el.style.transform = 'scale(4.1)';
    await aoCobrir();
    await mover(el, [{ opacity: 1 }, { opacity: 0 }]);
  } finally { el.remove(); }
  return true;
}

/* 10. Games: the prize jumps in. */
export function premiar(el) { return mover(el, [{ opacity: 0, transform: 'scale(.3) rotate(-8deg)' }, { opacity: 1, transform: 'scale(1) rotate(0deg)' }], { ms: TEMPOS.festa, curva: CURVAS.salto }); }
