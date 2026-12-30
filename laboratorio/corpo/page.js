// The laboratory page: buttons, finger and words. The body itself is in figure.js.
import { createFigure } from './figure.js';

const NAMES = { chest: 'Peito', shoulders: 'Ombros', arms: 'Braços', back: 'Costas', belly: 'Abdômen', legs: 'Pernas' };
const FILES = ['body.bin', 'relief-front.webp', 'relief-back.webp', 'heat-front.webp', 'heat-back.webp', 'places-front.png', 'places-back.png'];
const files = window.__files || Object.fromEntries(FILES.map((f) => [f, new URL('data/' + f, import.meta.url).href]));
const $ = (id) => document.getElementById(id), canvas = $('body'), less = matchMedia('(prefers-reduced-motion: reduce)');
const say = (text) => { $('say').textContent = text; };
let mode = 'muscle';

const chips = Object.entries(NAMES).map(([group, name]) => {
  const b = Object.assign(document.createElement('button'), { type: 'button', className: 'chip' }); b.dataset.group = group;
  b.innerHTML = '<i class="heat" aria-hidden="true"></i><span></span><i class="hurt" aria-hidden="true"></i>'; b.querySelector('span').textContent = name; $('groups').append(b); return b;
});

createFigure(canvas, files, { calm: () => less.matches }).then((figure) => {
  const show = () => {
    const s = figure.state();
    for (const b of chips) { const g = b.dataset.group, on = s.lit.includes(g), bad = s.pain.includes(g); b.classList.toggle('on', on); b.classList.toggle('bad', bad); b.setAttribute('aria-pressed', String(mode === 'pain' ? bad : on)); }
    for (const [id, on] of [['him', s.who === 'him'], ['her', s.who === 'her'], ['muscle', mode === 'muscle'], ['pain', mode === 'pain']]) $(id).setAttribute('aria-pressed', String(on));
    document.body.dataset.mode = mode; $('flip').textContent = s.back ? 'Ver de frente' : 'Ver de costas';
  };
  // a touch on the body gives the point; a button does not
  const change = (group, vertex) => {
    const s = figure.state(), name = NAMES[group];
    if (mode === 'pain') {
      const on = vertex === undefined ? !s.pain.includes(group) : !figure.near(group, vertex);
      if (on && vertex === undefined && !figure.sees(group)) figure.face(group === 'back');
      figure.hurt(group, on, vertex); say(on ? `${name}: dói aqui` : `${name}: sem dor`);
    } else {
      const on = !s.lit.includes(group);
      if (on && vertex === undefined && !figure.sees(group)) figure.face(group === 'back');
      figure.light(group, on); say(on ? `${name}: aceso` : `${name}: apagado`);
    }
    show();
  };
  for (const b of chips) b.addEventListener('click', () => change(b.dataset.group));
  for (const who of ['him', 'her']) $(who).addEventListener('click', () => { figure.who(who); show(); });
  for (const m of ['muscle', 'pain']) $(m).addEventListener('click', () => { mode = m; say(m === 'pain' ? 'Toque onde dói' : 'Toque num músculo'); show(); });
  $('left').addEventListener('click', () => { figure.turn(-Math.PI / 4); show(); });
  $('right').addEventListener('click', () => { figure.turn(Math.PI / 4); show(); });
  $('flip').addEventListener('click', () => { figure.face(!figure.back()); show(); });
  $('clear').addEventListener('click', () => { for (const g of Object.keys(NAMES)) { figure.light(g, false); figure.hurt(g, false); } say('Tudo apagado'); show(); });

  // one finger: a short touch chooses, a drag turns
  let finger = null;
  canvas.addEventListener('pointerdown', (e) => { if (finger) { finger.turned = true; return; } if (e.button > 0) return; // a second finger is not a touch on a muscle
    finger = { id: e.pointerId, x: e.clientX, y: e.clientY, last: e.clientX, turned: false }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!finger || e.pointerId !== finger.id) return;
    if (!finger.turned && Math.hypot(e.clientX - finger.x, e.clientY - finger.y) < 9) return;
    finger.turned = true; figure.drag((e.clientX - finger.last) * .012); finger.last = e.clientX; show();
  });
  canvas.addEventListener('pointerup', (e) => {
    if (!finger || e.pointerId !== finger.id) return; const f = finger; finger = null; if (f.turned) return;
    const box = canvas.getBoundingClientRect(), hit = figure.pick(e.clientX - box.left, e.clientY - box.top); if (!hit) return;
    if (hit.group) change(hit.group, hit.vertex); else say('Esta parte ainda não acende');
  });
  for (const gone of ['pointercancel', 'lostpointercapture']) canvas.addEventListener(gone, (e) => { if (finger && e.pointerId === finger.id) finger = null; });

  change('chest'); say('Toque num músculo ou arraste');
  document.body.classList.add('ready');
  const place = (p) => { const r = canvas.getBoundingClientRect(); return p && { x: p.x + r.left, y: p.y + r.top }; };
  window.__lab = { state: () => ({ ...figure.state(), ready: figure.state().frames > 0 }), spot: (g) => place(figure.spot(g)) }; // for the tests
}).catch((e) => { document.body.classList.add('without'); if (!/webgl/i.test(e.message)) $('sorry').textContent = 'Não consegui carregar o boneco. Confira a internet e abra de novo.'; $('sorry').hidden = false; console.warn(e.message); });
