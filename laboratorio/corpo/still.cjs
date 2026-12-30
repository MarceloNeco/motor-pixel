// Takes the still picture: node laboratorio/corpo/still.cjs <body.json from build.js> <output.png>
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { abrir } = require(path.join(__dirname, '..', '..', 'ferramentas', 'servidor.js'));

(async () => {
  const [dataFile, outFile] = process.argv.slice(2);
  const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  const server = await abrir();
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1000 }, deviceScaleFactor: 1 });
  page.on('console', (m) => { if (m.type() === 'error') console.error(m.text()); });
  await page.goto(server.base + 'laboratorio/corpo/still.html');
  await page.waitForFunction(() => typeof window.draw === 'function');
  console.log('triangles', await page.evaluate((d) => window.draw(d), data));
  await page.locator('#stage').screenshot({ path: outFile });
  await browser.close();
  server.srv.close();
})();
