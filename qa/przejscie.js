// Testy przejścia przez interfejs w przeglądarce. Uruchomienie z katalogu repozytorium:
//   node qa/przejscie.js
// Tylko wybrane testy: QA_TYLKO='stary zapis' node qa/przejscie.js
// Wymaga Playwright dla Node.js z przeglądarką Chromium (zmienna CHROMIUM może wskazać inną binarkę).
// Testy nie używają kupionych wykrojów ani pliku wzory-prywatne.js: jego pobranie jest blokowane,
// a jedyny wczytywany wykrój to PDF na jednej stronie, który test sam generuje w Wykrojniku.
// Zrzuty z nieudanych testów trafiają do wyniki-qa/przejscie (folder poza repozytorium).
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'wyniki-qa', 'przejscie');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.json': 'application/json', '.pdf': 'application/pdf' };
const FAMILIES = [['gory', 'galGo'], ['doly', 'galSk'], ['suk', 'galSu'], ['spodnie', 'galSp'], ['okrycia', 'galOk'], ['gorsety', 'galCor']];

function serve() {
  const srv = http.createServer((req, res) => {
    const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html', file = path.join(ROOT, rel);
    if (!file.startsWith(ROOT) || rel.startsWith('wzory-prywatne') || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
  });
  return new Promise((ok) => srv.listen(0, '127.0.0.1', () => ok(srv)));
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function check(cond, msg) { if (!cond) throw new Error(msg); }

async function open(browser, base, theme) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage(), errors = [];
  await ctx.route('**/*', (r) => { const u = r.request().url(); if (/wzory-prywatne/.test(u)) return r.abort(); if (u.startsWith(base) || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); errors.push('żądanie poza aplikację: ' + u); return r.abort(); });
  page.on('pageerror', (e) => errors.push('błąd strony: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|wzory-prywatne|ERR_FAILED/.test(m.text())) errors.push('konsola: ' + m.text()); });
  await page.addInitScript(() => { window.__wkTest = true; });
  await page.goto(base + 'index.html'); await page.waitForSelector('#home:not([hidden])', { timeout: 15000 }); await sleep(800);
  if (theme === 'light' && (await page.evaluate(() => document.documentElement.dataset.theme)) !== 'light') { await page.click('#theme'); await sleep(300); }
  return { ctx, page, errors };
}
const st = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('wykrojnik.v3') || 'null'));
const tab = (page) => page.evaluate(() => document.body.dataset.tab);
async function home(page) { await page.click('#appbar [data-go=proj]'); await page.waitForSelector('#home:not([hidden])'); }
async function has3d(page) { return page.waitForFunction(() => { const g = window.__bl && window.__bl.g3; const c = document.getElementById('gl'); return !!(g && g.group) && c && !c.hidden && c.getBoundingClientRect().width > 50; }, null, { timeout: 20000 }).then(() => true, () => false); }
async function pickFromCatalog(page, t, gal, i = 0) {
  await page.click('#appbar [data-go=fason]'); await page.waitForSelector('body[data-page=fason]');
  await page.click(`#fTab [data-t="${t}"]`); await page.click(`#${gal} button >> nth=${i}`); await sleep(600);
}

const TESTS = [
  ['start, strona Projekty i trzy wejścia', async ({ page }) => {
    check(await page.isVisible('#home h1'), 'brak nagłówka strony Projekty');
    for (const id of ['hNew', 'hPdf', 'hInsp']) check(await page.isVisible('#' + id), 'brak wejścia #' + id);
    await page.click('#hNew'); await page.waitForSelector('body[data-page=fason]'); check(await page.isVisible('#fTab'), 'Z katalogu nie otwiera katalogu');
    await home(page); await page.click('#hPdf'); await page.waitForSelector('#anBox:not([hidden])'); check(await page.isVisible('#anDrop'), 'Wczytaj wykrój nie otwiera okna wykroju z pliku');
    await page.click('#anX'); await home(page);
    await page.click('#hInsp'); await page.waitForSelector('body[data-page=insp]'); check(await page.isVisible('#inGo'), 'Ze zdjęcia nie otwiera strony inspiracji');
    await home(page);
  }],
  ['Katalog: po jednym fasonie z każdej z sześciu rodzin, 2D i 3D', async ({ page }) => {
    for (const [t, gal] of FAMILIES) {
      await pickFromCatalog(page, t, gal);
      check((await tab(page)) === 'prz', t + ': wybór nie otwiera Przymiarki');
      check(await page.evaluate(() => document.querySelectorAll('#cv path.cut').length > 0), t + ': brak rysunku 2D');
      check(await has3d(page), t + ': brak podglądu 3D');
    }
  }],
  ['zakładki Wykrój, Przymiarka, Krojenie i powrót; 3D i #blImg w tym samym prostokącie', async ({ page }) => {
    await pickFromCatalog(page, 'doly', 'galSk', 1); check(await has3d(page), 'brak 3D');
    for (const [t, want] of [['wykroj', 'wykroj'], ['kroj', 'kroj'], ['prz', 'prz'], ['wykroj', 'wykroj'], ['prz', 'prz']]) { await page.click(`#ptabs [data-tab=${t}]`); await sleep(500); check((await tab(page)) === want, 'zakładka ' + t + ' nie działa'); }
    // render z Blendera wymaga zainstalowanej aplikacji; jego miejsce sprawdzam, pokazując #blImg z obrazem testowym tak, jak robi to blPut
    await page.evaluate(() => new Promise((ok) => { const im = document.getElementById('blImg'); im.onload = () => ok(undefined); im.style.left = im.style.top = im.style.width = im.style.height = ''; im.hidden = false; im.src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII='; }));
    check(await page.evaluate(() => document.querySelector('#rtKroj') && document.querySelector('#rtDruk')) !== null, 'brak sekcji Krojenie albo Druk');
    const r = await page.evaluate(() => [document.getElementById('gl'), document.getElementById('blImg')].map((e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(Math.round); }));
    check(JSON.stringify(r[0]) === JSON.stringify(r[1]), 'płótno 3D ' + r[0] + ' i #blImg ' + r[1] + ' mają różne prostokąty');
  }],
  ['Eksport PDF i projekt w „Po eksporcie PDF” z przyciskiem „Pobierz PDF”', async ({ page }) => {
    await pickFromCatalog(page, 'suk', 'galSu'); const name = await page.textContent('#crumbName');
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.click('#pdf')]); check(/\.pdf$/.test(dl.suggestedFilename()), 'pobrany plik nie jest PDF');
    await sleep(2500); await home(page); await sleep(500);
    const proj = (await st(page)).proj, last = await page.evaluate(() => document.querySelector('#hLast .hlast b') && document.querySelector('#hLast .hlast b').textContent);
    check(last === name, 'eksportowany projekt nie jest ostatnio otwartym');
    const row = await page.evaluate((id) => [...document.querySelectorAll('#hDone .hcard')].map((c) => ({ name: c.querySelector('.hb b') && c.querySelector('.hb b').textContent, btn: [...c.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Pobierz PDF') })), proj);
    check(row.some((x) => x.name === name && x.btn), 'projekt po eksporcie nie stoi w „Po eksporcie PDF” z przyciskiem „Pobierz PDF”: ' + JSON.stringify(row));
  }],
  ['odświeżenie wraca do tego samego projektu i zakładki', async ({ page }) => {
    await pickFromCatalog(page, 'doly', 'galSk', 4); await page.click('#ptabs [data-tab=kroj]'); await sleep(800);
    const before = { proj: (await st(page)).proj, name: await page.textContent('#crumbName') };
    await page.reload(); await sleep(3500);
    const after = { proj: (await st(page)).proj, name: await page.textContent('#crumbName'), tab: await tab(page), home: await page.evaluate(() => !document.getElementById('home').hidden) };
    check(!after.home, 'po odświeżeniu widać stronę Projekty zamiast projektu');
    check(after.proj === before.proj && after.name === before.name, 'po odświeżeniu inny projekt');
    check(after.tab === 'kroj', 'po odświeżeniu zakładka ' + after.tab + ' zamiast Krojenie');
  }],
  ['stary zapis z panelem Krojenie, Druk albo Tkanina otwiera właściwą zakładkę', async ({ page }) => {
    await pickFromCatalog(page, 'doly', 'galSk', 1); await page.click('#ptabs [data-tab=wykroj]'); await sleep(600);
    for (const [panel, want] of [['druk', 'kroj'], ['wydruk', 'kroj'], ['tkanina', 'prz']]) {
      await page.evaluate((pn) => { const s = JSON.parse(localStorage.getItem('wykrojnik.v3')); delete s.tab; s.panel = pn; s.view = '2d'; localStorage.setItem('wykrojnik.v3', JSON.stringify(s)); localStorage.setItem('wykrojnik.ui', JSON.stringify({ home: false, t: Date.now() })); }, panel);
      await page.reload(); await page.waitForFunction(() => document.body.dataset.tab, null, { timeout: 15000 }); await sleep(2500);
      check((await tab(page)) === want, 'zapis z panelem ' + panel + ' otwiera zakładkę ' + (await tab(page)) + ' zamiast ' + want);
      check(await page.evaluate(() => document.getElementById('panel').hidden), 'zapis z panelem ' + panel + ' zostawia pusty panel');
    }
  }],
  ['druga karta ze starszą bazą: komunikat zamiast cichego braku zapisu', async ({ page, ctx }) => {
    // stara karta: trzyma otwartą bazę źródeł w wersji 2 i nie oddaje jej przy aktualizacji
    await page.evaluate(() => new Promise((ok) => indexedDB.deleteDatabase('wykrojnik-zrodla').onsuccess = ok));
    const old = await ctx.newPage(); await old.goto(page.url().replace(/index\.html.*$/, 'fonts/fonts.css'));
    await old.evaluate(() => new Promise((ok) => { const r = indexedDB.open('wykrojnik-zrodla', 2); r.onupgradeneeded = () => { r.result.createObjectStore('arkusze'); r.result.createObjectStore('wydruki'); }; r.onsuccess = () => { window.__db = r.result; ok(undefined); }; }));
    await importOne(page);
    await page.waitForSelector('#dbWarn:not([hidden])', { timeout: 10000 }).catch(() => {});
    check(await page.isVisible('#dbWarn'), 'brak komunikatu o innej karcie, gdy baza jest zablokowana');
    check(/Zamknij pozostałe karty Wykrojnika/.test(await page.textContent('#dbWarn')), 'komunikat nie mówi, co zrobić');
    await old.close(); await page.waitForSelector('#dbWarn', { state: 'hidden', timeout: 10000 }).catch(() => {});
    check(!(await page.isVisible('#dbWarn')), 'komunikat nie znika po zamknięciu starej karty');
    const n = await page.evaluate(() => new Promise((ok) => { const r = indexedDB.open('wykrojnik-zrodla'); r.onsuccess = () => { const db = r.result, q = db.transaction('arkusze').objectStore('arkusze').count(); q.onsuccess = () => { ok([db.version, q.result]); db.close(); }; }; }));
    check(n[0] === 3 && n[1] > 0, 'po zamknięciu starej karty arkusz nie zapisał się w bazie (wersja ' + n[0] + ', arkuszy ' + n[1] + ')');
  }],
  ['wczytanie wykroju bez analizy z PDF wygenerowanego przez Wykrojnik', async ({ page }) => {
    await importOne(page);
    const s = await st(page); check(s.style === 'import' && s.imp && s.imp.pieces && s.imp.pieces.length > 0, 'projekt nie jest wczytanym wykrojem z elementami');
    check(await page.evaluate(() => document.querySelectorAll('#cv path').length > 0), 'brak rysunku wczytanego wykroju');
  }],
];
// wczytanie bez analizy przyjmuje arkusz na jednej stronie, więc najpierw robię taki PDF w Wykrojniku: Krojenie, papier „Jedna strona”, Eksport PDF
async function importOne(page) {
    await pickFromCatalog(page, 'doly', 'galSk', 1); await page.click('#ptabs [data-tab=kroj]'); await page.click('#paper [data-pp=one]'); await sleep(600);
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.click('#pdf')]); fs.mkdirSync(OUT, { recursive: true }); const pdf = path.join(OUT, 'jedna-strona.pdf'); await dl.saveAs(pdf); await sleep(1500);
    await home(page); await page.click('#hPdf'); await page.waitForSelector('#anBox:not([hidden])');
    await page.setInputFiles('#anFiles', pdf); await page.waitForSelector('#anDocs select', { timeout: 20000 }); await sleep(1500);
    if ((await page.inputValue('#anDocs select >> nth=0')) !== 'arkusz') { await page.selectOption('#anDocs select >> nth=0', 'arkusz'); await sleep(1500); }
    await page.waitForFunction(() => !document.getElementById('anRaw').disabled, null, { timeout: 30000 });
    await page.click('#anRaw'); await page.waitForFunction(() => document.getElementById('anBox').hidden, null, { timeout: 30000 }); await sleep(2500);
}

(async () => {
  const srv = await serve(), base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const results = [];
  const only = process.env.QA_TYLKO || ''; // QA_TYLKO=fragment nazwy uruchamia tylko pasujące testy
  for (const theme of ['dark', 'light']) for (const [name, fn] of TESTS.filter((t) => !only || t[0].includes(only))) {
    const label = (theme === 'dark' ? 'ciemny' : 'jasny') + ' · ' + name, t0 = Date.now(); let env;
    try {
      env = await open(browser, base, theme);
      check((await env.page.evaluate(() => document.documentElement.dataset.theme)) === theme, 'motyw nie przełączył się na ' + theme);
      await fn(env);
      if (env.errors.length) throw new Error(env.errors.slice(0, 5).join(' | '));
      results.push([true, label, Date.now() - t0]);
    } catch (e) {
      results.push([false, label, Date.now() - t0, e.message]);
      try { fs.mkdirSync(OUT, { recursive: true }); await env.page.screenshot({ path: path.join(OUT, label.replace(/[^a-z0-9ąćęłńóśźż]+/gi, '-').slice(0, 80) + '.png') }); } catch (e2) {}
    } finally { if (env) await env.ctx.close(); }
    const r = results[results.length - 1]; console.log((r[0] ? 'OK    ' : 'BŁĄD  ') + r[1] + ' (' + (r[2] / 1000).toFixed(1) + ' s)' + (r[3] ? '\n      ' + r[3] : ''));
  }
  await browser.close(); srv.close();
  const bad = results.filter((r) => !r[0]).length;
  console.log('\n' + (results.length - bad) + ' z ' + results.length + ' testów przeszło.');
  process.exit(bad ? 1 : 0);
})();
