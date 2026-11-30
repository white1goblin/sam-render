// node render.mjs <outdir> "<a-b|f1,f2,...>"   (RESUME=1 skips existing)
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
const [,, outDir, spec] = process.argv; fs.mkdirSync(outDir, { recursive: true });
const frames = spec.split(',').flatMap((p) => { const [a, b] = p.split('-').map(Number); return b === undefined || isNaN(b) ? [a] : Array.from({ length: b - a + 1 }, (_, i) => a + i); });
const root = path.resolve(process.env.WEB || 'web'); const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.jpg': 'image/jpeg', '.png': 'image/png', '.ttf': 'font/ttf', '.hdr': 'application/octet-stream' };
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on('console', m => console.log('PAGE', m.text())); pg.on('pageerror', e => console.log('PAGEERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/index.html${process.env.Q || ''}`); await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
const t0 = Date.now(); let n = 0;
for (const f of frames) { const o = path.join(outDir, `f${String(f).padStart(4, '0')}.jpg`); if (process.env.RESUME && fs.existsSync(o)) continue;
  const d = await pg.evaluate((f) => { window.renderFrame(f); return document.getElementById('out').toDataURL('image/jpeg', 0.93); }, f);
  fs.writeFileSync(o, Buffer.from(d.split(',')[1], 'base64')); n++; if (n % 20 === 0) console.log('frame', f, ((Date.now() - t0) / n / 1000).toFixed(2), 's/f'); }
console.log('done', n, 'frames', ((Date.now() - t0) / Math.max(1, n) / 1000).toFixed(2), 's/f'); await b.close(); srv.close();
