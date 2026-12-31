// Makes the folder 1.1/ from 1.0/ (spec docs/specs/motor-1.1-tv-antiga.md): the same engine, written the way the browser of 2021 TVs (Chromium 79) reads.
// Nobody edits 1.1/ by hand. From the repository root: ESBUILD=<path to node_modules/esbuild> node ferramentas/make-1.1.js [output folder]
// esbuild is a tool of the workshop only (npm install --no-save esbuild@0.28.2 in any folder); nothing of it goes to the site.
const fs = require('fs'), path = require('path');
const esbuild = require(process.env.ESBUILD || 'esbuild');
const root = path.join(__dirname, '..'), FROM = path.join(root, '1.0'), TO = path.resolve(process.argv[2] || path.join(root, '1.1'));
const VERSION = ['1.0.0', '1.1.0'], FOLDER = [/motor-pixel\/1\.0\//g, 'motor-pixel/1.1/'];
// What Chromium 79 does not have and the 3D library asks for. They exist only where the browser has none of its own.
// Without them a geometry or a texture that is thrown away is not noticed by itself: the game still frees it with dispose(), as before.
const STAND_INS = '/* Motor Pixel 1.1: stand-ins for browsers before Chromium 84 */' +
  'if(typeof WeakRef==="undefined"){globalThis.WeakRef=function(t){this.t=t};globalThis.WeakRef.prototype.deref=function(){return this.t}}' +
  'if(typeof FinalizationRegistry==="undefined"){globalThis.FinalizationRegistry=function(){};globalThis.FinalizationRegistry.prototype.register=function(){};globalThis.FinalizationRegistry.prototype.unregister=function(){return false}}\n';
const walk = (d, out = []) => { for (const f of fs.readdirSync(d).sort()) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p, out); else out.push(path.relative(FROM, p)); } return out; };

fs.rmSync(TO, { recursive: true, force: true });
for (const f of walk(FROM)) {
  const to = path.join(TO, f), lib = f.split(path.sep)[0] === 'libs'; fs.mkdirSync(path.dirname(to), { recursive: true });
  let text = fs.readFileSync(path.join(FROM, f));
  if (f === 'sw-motor.js' || f.endsWith('.json') || f.endsWith('.md')) text = String(text).replace(FOLDER[0], FOLDER[1]);   // a classic script and the texts: only the address
  else if (f.endsWith('.js')) {
    text = esbuild.transformSync(String(text), { target: 'chrome79', format: 'esm', minify: lib, charset: 'utf8', legalComments: 'inline' }).code.replace(FOLDER[0], FOLDER[1]);
    if (f === path.join('libs', 'three.core.js')) text = STAND_INS + text;
    else if (!lib) text = '/* Motor Pixel 1.1: made from 1.0/' + f.split(path.sep).join('/') + ' by ferramentas/make-1.1.js, for the browsers of 2021 TVs. Read and change that one, never this. */\n' + text;
  }
  if (f === 'motor.js' || f === 'manifesto.json') { text = String(text); if (!text.includes(VERSION[0])) throw new Error(f + ': version not found'); text = text.replace(VERSION[0], VERSION[1]); }
  fs.writeFileSync(to, text);
}
console.log('1.1/ made in ' + TO + ': ' + walk(FROM).length + ' files');
