// Zrzuty miejsc, których nie obejmuje główny przebieg: okno „Wykrój z pliku”, strona „Ze zdjęcia”, Modelki,
// komunikaty na dole, Pasmanteria i Dodatki oraz wąskie okno. Oba motywy.
//   node qa/zrzuty-zakamarki.js <folder-wyjściowy>
// Do oglądania przy poprawkach wyglądu; nie sprawdza niczego automatycznie poza błędami strony.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), OUT = path.resolve(process.argv[2] || path.join(ROOT, 'wyniki-qa', 'zakamarki'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = http.createServer((req, res) => { const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html', f = path.join(ROOT, rel); if (!f.startsWith(ROOT) || rel.startsWith('wzory-prywatne') || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), errors = [];
  for (const theme of ['dark', 'light']) for (const [w, h] of [[1440, 900], [860, 900]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } }), pg = await ctx.newPage(), tag = (theme === 'dark' ? 'ciemny' : 'jasny') + '-' + w;
    pg.on('pageerror', (e) => errors.push(tag + ': ' + e.message));
    const shot = (n) => pg.screenshot({ path: path.join(OUT, tag + '-' + n + '.png') });
    await pg.goto(base + 'index.html'); await pg.waitForSelector('#home:not([hidden])'); await pg.waitForFunction(() => !document.getElementById('splash'), null, { timeout: 8000 }).catch(() => {}); await sleep(300);
    if ((await pg.evaluate(() => document.documentElement.dataset.theme)) !== theme) { await pg.click('#theme'); await sleep(300); }
    await shot('1-projekty');
    await pg.click('#hPdf'); await pg.waitForSelector('#anBox:not([hidden])'); await sleep(300); await shot('2-wykroj-z-pliku'); await pg.click('#anX');
    await pg.click('#appbar [data-go=proj]'); await pg.click('#hInsp'); await sleep(500); await shot('3-ze-zdjecia');
    await pg.click('#appbar [data-go=modelka]'); await sleep(400); await pg.evaluate(() => { const d = document.querySelector('#advBox, details'); if (d) d.open = true; }); await sleep(200); await shot('4-modelki');
    await pg.click('#appbar [data-go=fason]'); await pg.click('#fTab [data-t=suk]'); await pg.click('#galSu button >> nth=0'); await sleep(350); await shot('5-komunikat');
    await pg.evaluate(() => { const b = document.getElementById('busy'); document.getElementById('busyTx').textContent = 'Układam tkaninę na sylwetce.'; b.hidden = false; }); await sleep(200); await shot('6-praca-w-tle'); await pg.evaluate(() => { document.getElementById('busy').hidden = true; });
    await pg.evaluate(() => { const d = document.querySelector('#exBox details'); if (d) { d.open = true; d.scrollIntoView(); } }); await sleep(300); await shot('7-dodatki');
    await pg.click('#ptabs [data-tab=kroj]'); await sleep(800); await pg.evaluate(() => { const h = [...document.querySelectorAll('#rtKroj h3')].find((x) => x.textContent === 'Pasmanteria'); if (h) h.scrollIntoView(); }); await sleep(300); await shot('8-pasmanteria');
    await pg.click('#ptabs [data-tab=prz]'); await sleep(1200); await shot('9-przymiarka');
    await ctx.close();
  }
  await browser.close(); srv.close();
  console.log('zrzuty w ' + OUT + (errors.length ? '\nbłędy strony:\n' + errors.join('\n') : ', bez błędów strony'));
})();
