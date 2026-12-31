// The laboratory page: buttons, fingers and words. The body itself is in figure.js; the lists of parts and regions, in regions.js.
import { createFigure } from './figure.js';
import { PARTS, REGIONS } from './regions.js';

const MUSCLES = { neck: 'Pescoço', chest: 'Peito', shoulders: 'Ombros', biceps: 'Bíceps', triceps: 'Tríceps', forearms: 'Antebraços', belly: 'Abdômen', sides: 'Lateral da barriga', backUp: 'Costas, em cima', backSide: 'Costas, nos lados',
  lumbar: 'Lombar', glutes: 'Glúteos', thighFront: 'Coxa, na frente', thighBack: 'Coxa, atrás', calves: 'Panturrilhas', shins: 'Canelas' };
const FILES = ['body.bin', 'relief-front.webp', 'relief-back.webp', 'heat-front.webp', 'heat-back.webp', 'places-front.png', 'places-back.png'];
const files = window.__files || Object.fromEntries(FILES.map((f) => [f, new URL('data/' + f, import.meta.url).href]));
const $ = (id) => document.getElementById(id), canvas = $('body'), less = matchMedia('(prefers-reduced-motion: reduce)');
const say = (text) => { $('say').textContent = text; };
let mode = 'muscle', left = false, drawn = '';

function button(text, className) { const b = document.createElement('button'); b.type = 'button'; if (className) b.className = className; b.textContent = text; return b; }
function chip(text, run) {
  const b = button('', 'chip'), dot = (c) => Object.assign(document.createElement('i'), { className: c, ariaHidden: 'true' }), words = document.createElement('span');
  words.textContent = text; b.append(dot('heat'), words, dot('hurt')); b.addEventListener('click', run); return b;
}
const parts = PARTS.map((p) => { const b = button(p.name); b.dataset.part = p.id; $('parts').append(b); return b; });

createFigure(canvas, files, { calm: () => less.matches }).then((figure) => {
  const FULL = 'Já são 12 dores marcadas. Tire uma para marcar outra';
  const told = (r) => say(r ? (r.on ? r.name + ': dói aqui' : r.name + ': sem dor') : FULL);
  const show = () => {
    const s = figure.state(), part = PARTS.find((p) => p.id === s.part), whole = part.id === 'all';
    for (const b of parts) b.setAttribute('aria-pressed', String(b.dataset.part === s.part));
    for (const b of document.querySelectorAll('[data-yaw]')) b.setAttribute('aria-pressed', String(Math.abs(s.aimPitch) < .2 && Math.cos(s.aimYaw - b.dataset.yaw * Math.PI / 2) > .97));
    for (const [id, on] of [['him', s.who === 'him'], ['her', s.who === 'her'], ['muscle', mode === 'muscle'], ['pain', mode === 'pain'], ['r', !left], ['l', left]]) $(id).setAttribute('aria-pressed', String(on));
    document.body.dataset.mode = mode; $('sides').hidden = !part.sided;
    // the chips are made again only when the list is another one, so that the finger and the focus stay where they are
    const list = [mode, s.part, mode === 'pain' && whole ? s.pains.join('|') : ''].join('/');
    if (list !== drawn) {
      drawn = list; $('chips').replaceChildren(); $('chips').scrollLeft = 0;
      if (mode === 'muscle') for (const g of whole ? Object.keys(MUSCLES) : part.muscles) { const b = chip(MUSCLES[g], () => muscle(g, true)); b.dataset.group = g; $('chips').append(b); }
      else if (whole) s.pains.forEach((name, k) => { const b = chip(name + ' ✕', () => { say(figure.heal(k) + ': sem dor'); show(); }); b.setAttribute('aria-label', 'Tirar a dor: ' + name); b.classList.add('bad'); $('chips').append(b); });
      else for (const id of part.regions) { const b = chip(REGIONS.find((r) => r.id === id).name, () => { told(figure.hurtRegion(id, left)); show(); }); b.dataset.region = id; $('chips').append(b); }
      if (!$('chips').childElementCount) $('chips').append(Object.assign(document.createElement('p'), { textContent: mode === 'pain' ? 'Toque onde dói ou escolha uma parte acima' : 'Sem músculo desenhado nesta parte' }));
    }
    for (const b of document.querySelectorAll('#chips .chip')) {
      if (b.dataset.group) { const on = s.lit.includes(b.dataset.group); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }
      if (b.dataset.region) { const on = figure.hurts(b.dataset.region, left); b.classList.toggle('bad', on); b.setAttribute('aria-pressed', String(on)); }
    }
  };
  // from a button the body turns until the muscle is in sight; from a touch it already is
  const muscle = (g, turn) => { const on = !figure.state().lit.includes(g); figure.light(g, on, turn); say((on ? 'Acendeu: ' : 'Apagou: ') + MUSCLES[g]); show(); };
  const go = (id) => { figure.go(id, left); const p = PARTS.find((q) => q.id === id); say(id === 'all' ? 'Corpo todo' : p.name + (p.sided ? (left ? ', lado esquerdo' : ', lado direito') : '')); show(); };
  for (const b of parts) b.addEventListener('click', () => go(b.dataset.part));
  for (const [id, is] of [['r', false], ['l', true]]) $(id).addEventListener('click', () => { left = is; go(figure.state().part); });
  for (const b of document.querySelectorAll('[data-yaw]')) b.addEventListener('click', () => { figure.look(b.dataset.yaw * Math.PI / 2); show(); });
  for (const who of ['him', 'her']) $(who).addEventListener('click', () => { figure.who(who); show(); });
  for (const m of ['muscle', 'pain']) $(m).addEventListener('click', () => { mode = m; say(m === 'pain' ? 'Toque onde dói' : 'Toque num músculo'); show(); });
  $('left').addEventListener('click', () => { figure.turn(-Math.PI / 4); show(); });
  $('right').addEventListener('click', () => { figure.turn(Math.PI / 4); show(); });
  $('in').addEventListener('click', () => { figure.closer(1.5); show(); });
  $('out').addEventListener('click', () => { figure.closer(1 / 1.5); show(); });
  $('clear').addEventListener('click', () => { figure.clear(); say('Tudo apagado'); show(); });

  // one finger: a short touch chooses, a drag turns. Two fingers: closer, away and sideways, and never a choice
  const fingers = new Map(); let turned = false, spent = false, way = '', trail = [], caught = false; // way: turn or lean, decided when the finger starts; spent: two fingers were here, the one left does nothing; caught: this touch stopped the sliding
  const span = () => { const [p, q] = [...fingers.values()]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, d: Math.max(20, Math.hypot(p.x - q.x, p.y - q.y)) }; };
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button > 0 || fingers.size === 2) return; if (!fingers.size) { turned = spent = false; way = ''; trail = []; caught = figure.hold(); } else turned = spent = true;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, fromX: e.clientX, fromY: e.clientY }); canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    const f = fingers.get(e.pointerId); if (!f) return;
    if (fingers.size === 2) { const a = span(); f.x = e.clientX; f.y = e.clientY; const b = span(), r = canvas.getBoundingClientRect(); figure.pinch(b.d / a.d, b.x - a.x, b.y - a.y, b.x - r.left, b.y - r.top); show(); return; }
    if (spent) return;
    if (!turned && Math.hypot(e.clientX - f.fromX, e.clientY - f.fromY) < 9) return;
    if (!turned) { turned = true; way = Math.abs(e.clientY - f.fromY) > Math.abs(e.clientX - f.fromX) * 1.2 ? 'lean' : 'turn'; f.x = e.clientX; f.y = e.clientY; return; } // from here on, without a jump
    if (way === 'turn') { figure.drag(e.clientX - f.x, 0); trail.push([e.timeStamp, e.clientX]); if (trail.length > 6) trail.shift(); } else figure.drag(0, e.clientY - f.y);
    f.x = e.clientX; f.y = e.clientY; show();
  });
  canvas.addEventListener('pointerup', (e) => {
    if (!fingers.delete(e.pointerId)) return;
    if (turned) {
      if (spent) { if (!fingers.size) { figure.release(0); show(); } return; } // thrown: it was still moving when it left (a slow phone sends few points, so the speed is taken from the last fifth of a second of movement)
      const q = trail[trail.length - 1], p = q && trail.find((t) => q[0] - t[0] < 200);
      figure.release(p && e.timeStamp - q[0] < 110 && q[0] - p[0] > 8 ? (q[1] - p[1]) / (q[0] - p[0]) * 1000 : 0); show(); return;
    }
    if (caught) { figure.release(0); return; }
    const box = canvas.getBoundingClientRect(), hit = figure.pick(e.clientX - box.left, e.clientY - box.top); if (!hit) return;
    if (mode === 'pain') { told(figure.hurt(hit.vertex)); show(); } else if (hit.group) muscle(hit.group, false); else say('Sem músculo desenhado aqui');
  });
  for (const gone of ['pointercancel', 'lostpointercapture']) canvas.addEventListener(gone, (e) => { if (fingers.delete(e.pointerId) && !fingers.size) { figure.release(0); show(); } });
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); figure.closer(Math.exp(-e.deltaY * .002)); show(); }, { passive: false });

  muscle('chest', false); say('Toque num músculo ou arraste');
  document.body.classList.add('ready');
  const place = (p) => { const r = canvas.getBoundingClientRect(); return p && { x: p.x + r.left, y: p.y + r.top }; };
  window.__lab = { state: () => ({ ...figure.state(), ready: figure.state().frames > 0 }), spot: (g) => place(figure.spot(g)), place: (...a) => place(figure.place(...a)), painFrom: figure.painFrom }; // for the tests
}).catch((e) => { document.body.classList.add('without'); if (!/webgl/i.test(e.message)) $('sorry').textContent = 'Não consegui carregar o boneco. Confira a internet e abra de novo.'; $('sorry').hidden = false; console.warn(e.message); });
