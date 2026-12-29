// Pose sheet and short video of each exercise, for a person to look at.
// Run from the repository root: node laboratorio/movimentos/tools/sheet.cjs <output folder>
// Needs Playwright (the environment's Chromium) and ffmpeg. Nothing is written inside the repository.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { abrir } = require('../../../ferramentas/servidor.js');

(async () => {
  const out = path.resolve(process.argv[2] || 'out');
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'sheet-'));
  fs.mkdirSync(out, { recursive: true });
  const { chromium } = require('playwright');
  const { srv, base } = await abrir();
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const pg = await b.newPage({ viewport: { width: 540, height: 540 }, deviceScaleFactor: 2 });
    for (const id of ['squat', 'push-up', 'side-plank']) {
      await pg.goto(base + 'laboratorio/movimentos/index.html?e=' + id);
      await pg.waitForFunction(() => window.__lab && window.__lab.ready);
      await pg.addStyleTag({ content: '#bar{display:none}' });
      const shot = async (u, file) => { await pg.evaluate((x) => window.__lab.freeze(x), u); await pg.waitForTimeout(120); await pg.screenshot({ path: file }); };
      const poses = [0, 0.17, 0.33, 0.5].map((u, i) => path.join(tmp, id + '-pose-' + i + '.png'));
      for (let i = 0; i < 4; i++) await shot([0, 0.17, 0.33, 0.5][i], poses[i]);
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...poses.flatMap((p) => ['-i', p]), '-filter_complex', 'hstack=inputs=4,scale=2160:-1', path.join(out, id + '-poses.png')]);
      const N = 60;
      for (let i = 0; i < N; i++) await shot(i / N, path.join(tmp, id + '-f-' + String(i).padStart(3, '0') + '.png'));
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-stream_loop', '1', '-framerate', '20', '-i', path.join(tmp, id + '-f-%03d.png'), '-vf', 'scale=720:720', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-crf', '24', path.join(out, id + '.mp4')]);
      console.log(id + ': done');
    }
  } finally { await b.close(); srv.close(); fs.rmSync(tmp, { recursive: true, force: true }); }
})().catch((e) => { console.error(e); process.exit(1); });
