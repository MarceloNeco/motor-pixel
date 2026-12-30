// Prepares the light files the laboratory page reads: node laboratorio/corpo/bake.cjs <body.json from build.js>
// data/body.bin: two numbers (points, triangles), then three sets of points (him, her, base; thousandths), the triangles
// and, for each point, one byte for its region and one for the face of it (numbers of regions.js).
// data/*.webp: muscle relief and heat, front and back. data/places-*.png: the group of each place (exact greys).
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { abrir } = require(path.join(__dirname, '..', '..', 'ferramentas', 'servidor.js'));
const OUT = path.join(__dirname, 'data');

(async () => {
  const body = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  fs.mkdirSync(OUT, { recursive: true });
  const points = (a) => Buffer.from(Int16Array.from(a, (x) => Math.round(x * 1000)).buffer);
  const { REGIONS } = await import(path.join(__dirname, 'regions.js')), three = (a) => Array.from({ length: a.length / 3 }, (_, i) => a.slice(i * 3, i * 3 + 3));
  const { regions, faces } = require('./classify.cjs')(three(body.base), three(body.normals), body.joints, REGIONS.map((r) => r.id));
  fs.writeFileSync(path.join(OUT, 'body.bin'), Buffer.concat([
    Buffer.from(Uint32Array.of(body.base.length / 3, body.index.length / 3).buffer),
    points(body.himFit), points(body.herFit), points(body.base), Buffer.from(Uint16Array.from(body.index).buffer), Buffer.from(regions), Buffer.from(faces)]));
  const server = await abrir(), browser = await chromium.launch(), page = await browser.newPage();
  await page.goto(server.base + 'laboratorio/corpo/LEIA-ME.md');
  const files = await page.evaluate(async (address) => {
    const m = await import(address), out = {};
    const small = (source, channel, w, type) => {
      const c = Object.assign(document.createElement('canvas'), { width: w, height: Math.round(w * source.height / source.width) }), g = c.getContext('2d');
      g.imageSmoothingEnabled = channel !== null; g.imageSmoothingQuality = 'high'; g.drawImage(source, 0, 0, c.width, c.height);
      if (channel !== null) { const d = g.getImageData(0, 0, c.width, c.height); for (let i = 0; i < d.data.length; i += 4) d.data[i] = d.data[i + 1] = d.data[i + 2] = d.data[i + channel]; g.putImageData(d, 0, 0); }
      return c.toDataURL(type, .86).split(',')[1];
    };
    for (const [side, list] of [['front', m.FRONT], ['back', m.BACK]]) {
      const grouped = list.map(([name, points]) => [name, points, m.LOOSE.includes(name) ? undefined : 'main']), sheet = m.paint(grouped, null, 'fit');
      out[`relief-${side}.webp`] = small(sheet, 0, 640, 'image/webp'); out[`heat-${side}.webp`] = small(sheet, 1, 640, 'image/webp');
      out[`places-${side}.png`] = small(m.places(list), null, 320, 'image/png');
    }
    return out;
  }, server.base + 'laboratorio/corpo/muscles.js');
  for (const [name, b64] of Object.entries(files)) fs.writeFileSync(path.join(OUT, name), Buffer.from(b64, 'base64'));
  await browser.close(); server.srv.close();
  for (const f of fs.readdirSync(OUT)) console.log(f, (fs.statSync(path.join(OUT, f)).size / 1024).toFixed(0) + ' KB');
})();
