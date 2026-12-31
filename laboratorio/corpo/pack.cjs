// Puts the laboratory page in one file that opens alone, without a server: node laboratorio/corpo/pack.cjs <output.html>
'use strict';
const fs = require('fs');
const path = require('path');
const read = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');
const LIBS = '../../1.0/libs/';
const pairs = (list) => list.split(',').map((s) => s.trim()).filter(Boolean).map((s) => { const [a, b = a] = s.split(/\s+as\s+/); return [a, b]; });

// Each module becomes a function that returns what it exports; only the forms used by these files are understood.
function module(code, names) {
  const out = [];
  code = code.replace(/(?:^|(?<=[;\n}/]))\s*(import|export)\s*\{([^}]*)\}\s*from\s*["']([^"']+)["'];?/g, (_, kind, list, from) => {
    const source = names[path.basename(from)]; if (!source) throw new Error('unknown module ' + from);
    if (kind === 'import') return `const {${pairs(list).map(([a, b]) => `${a}:${b}`)}}=${source};`;
    out.push(...pairs(list).map(([a, b]) => `${b}:${source}.${a}`)); return '';
  });
  code = code.replace(/import \* as (\w+) from\s*["']([^"']+)["'];?/g, (_, as, from) => `const ${as}=${names[path.basename(from)]};`);
  code = code.replace(/(?:^|(?<=[;\n}/]))\s*export\s*\{([^}]*)\};?/g, (_, list) => { out.push(...pairs(list).map(([a, b]) => `${b}:${a}`)); return ''; });
  code = code.replace(/^export ((?:async )?function|const) (\w+)/gm, (_, kind, name) => { out.push(name); return `${kind} ${name}`; });
  if (/(^|[;}\/])\s*(import|export)\s*[{*]/m.test(code)) throw new Error('a form of import or export was not understood');
  return `(()=>{${code}\nreturn {${out}};})()`;
}
const TYPES = { '.bin': 'application/octet-stream', '.webp': 'image/webp', '.png': 'image/png' };
const files = Object.fromEntries(fs.readdirSync(path.join(__dirname, 'data')).map((f) => [f, `data:${TYPES[path.extname(f)]};base64,` + fs.readFileSync(path.join(__dirname, 'data', f)).toString('base64')]));
const names = { 'three.core.js': 'core', 'three.module.js': 'three', 'muscles.js': 'muscles', 'regions.js': 'regions', 'hair.js': 'hair', 'figure.js': 'figure' };
const page = module(read('page.js').replace(/^const files = .*$/m, 'const files = window.__files;'), names);
const script = `"use strict";window.__files=${JSON.stringify(files)};
const core=${module(read(LIBS + 'three.core.js'), names)};
const three=${module(read(LIBS + 'three.module.js'), names)};
const muscles=${module(read('muscles.js'), names)};
const regions=${module(read('regions.js'), names)};
const hair=${module(read('hair.js'), names)};
const figure=${module(read('figure.js'), names)};
${page};`.replace(/<\/script/gi, '<\\/script');
const html = read('index.html').replace('<script type="module" src="page.js"></script>', () => `<script>(()=>{${script}})()</script>`);
fs.writeFileSync(process.argv[2], html);
console.log((html.length / 1024).toFixed(0) + ' KB');
