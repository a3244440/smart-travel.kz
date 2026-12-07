// Рендер ролика: node tools/reel/cert/render.mjs <out_dir> [fps] [times...]
// Нужен локальный сервер из корня репозитория: python3 -m http.server 8765
import { createRequire } from 'module'; import { execSync } from 'child_process';
const root = execSync('npm root -g').toString().trim();
const { chromium } = createRequire(import.meta.url)(root + '/playwright');
const [out, fpsArg, ...times] = process.argv.slice(2); const fps = +(fpsArg || 30);
const b = await chromium.launch(); const p = await b.newPage({ viewport:{ width:1080, height:1920 }, deviceScaleFactor:1 });
const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('requestfailed', r => errs.push('fail ' + r.url()));
await p.goto('http://localhost:8765/tools/reel/cert/reel.html', { waitUntil:'networkidle' });
await p.evaluate(() => document.fonts.ready);
const D = await p.evaluate(() => window.DURATION);
const list = times.length ? times.map(Number) : Array.from({ length: Math.round(D * fps) }, (_, i) => i / fps);
let i = 0;
for (const t of list) { await p.evaluate(t => window.seek(t), t);
  await p.screenshot({ path: `${out}/${times.length ? 't' + t : 'f' + String(i).padStart(4, '0')}.png` }); i++; }
await b.close(); console.log('frames', i, errs);
