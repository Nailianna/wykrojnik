/* Wykrojnik: interfejs */
(function () {
  'use strict';
  const BUILD = { v: '0.119.0', n: 149, date: '2026-11-30' };
  const DIAG = { err: '', sim: 0 }; window.addEventListener('error', (e) => { DIAG.err = String((e && e.message) || e).slice(0, 200) + (e && e.filename ? ' @' + String(e.filename).split('/').pop() + ':' + e.lineno : ''); });
  /* warstwa samych opisów i oznaczeń bywa w pliku obok warstw rozmiarów: nie jest rozmiarem i nie można jej wybrać */
  const realSizes = (zs) => (zs || []).filter((z) => !/indicat|instruc|annot|notes?\b|guide|oznacz|wskaz/i.test(z));
  /* rozmiar wybierany na start: środkowy z listy, a gdy wypadnie na warstwę opisów, środkowy z prawdziwych rozmiarów */
  const midSize = (zs) => { const a = zs || [], s0 = a[Math.floor(a.length / 2)] || '', r = realSizes(a); return !s0 || realSizes([s0]).length ? s0 : r[Math.floor(r.length / 2)] || ''; };
  /* kolor z nazwy wykroju albo pliku, gdy pliki nie mają kolorowej ilustracji: „ivory”, „black”, „granatowa” itd. */
  const NAME_COL = [[/ivory|ecru|kremow|cream|off.?white|śmietank/i, '#efe9da'], [/white|bia[łl]/i, '#f4f2ec'], [/black|czarn/i, '#1f1f22'], [/navy|granat/i, '#1f2a44'], [/burgund|bordo|wine|maroon/i, '#6b1f2e'], [/red\b|czerwon|scarlet/i, '#b3262d'], [/blush|pudrow|powder/i, '#e3bdb8'], [/pink|r[oó][zż]ow|rose\b/i, '#d9779a'], [/emerald|szmaragd/i, '#1f6b52'], [/sage|sza[łl]wi/i, '#9aa88e'], [/olive|oliwk|khaki/i, '#6f6f3f'], [/mint|mi[eę]t/i, '#a9d6c2'], [/green|zielon/i, '#3f7a4f'], [/sky|b[łl][eę]kit/i, '#8fb8dc'], [/blue|niebiesk|cobalt|kobalt/i, '#2f5fa8'], [/lilac|lila\b|lavender|lawend/i, '#b9a4d6'], [/violet|purple|fiolet/i, '#6a3f8f'], [/mustard|musztard/i, '#c79a2b'], [/yellow|[zż][oó][łl]t/i, '#e6c94a'], [/orange|pomara[nń]cz/i, '#d9772b'], [/chocolate|czekolad|brown|br[aą]z/i, '#5b3a29'], [/camel|caramel|karmel|beige|be[zż]|sand|piask|nude/i, '#d2b48c'], [/grey|gray|szar|silver|srebr/i, '#8d9096'], [/gold|z[łl]ot/i, '#c9a24a']];
  const nameColor = (t) => { for (const q of NAME_COL) if (/** @type {RegExp} */ (q[0]).test(String(t || ''))) return String(q[1]); return ''; };
  const CALICO = '#e4dccb'; /* wykrój z pliku bez wskazanego koloru pokazuję w kolorze surówki, a nie w kolorze ostatniego projektu */
  let wzFit = ''; /* co dopasowałam w wykroju z bazy przy ostatnim przeliczeniu */ // wersja: główna.funkcje.poprawki; build rośnie przy każdej publikacji
  // katalog ograniczony do sprawdzonych fasonów podstawowych; kolejne wracają pojedynczo, po przejściu audytu
  const BASE = ['sk_prosta', 'sk_olowkowa', 'sk_kolo', 'su_2kola', 'to_ramiaczka', 'to_tshirt_k', 'to_tshirt'];
  window.Wykroj.STYLES.splice(0, window.Wykroj.STYLES.length, ...window.Wykroj.STYLES.filter((x) => BASE.includes(x.id)));
  // fason odebrany tylko w jednym wariancie: silnik umie więcej, ale pozostałe opcje czekają na odbiór Marty
  // su_2kola: sukienka odcinana w talii, dół z dwóch kół, góra jak top na cienkich ramiączkach (bez ramion, bez paska w talii)
  const LOCK = { su_2kola: { set: { gora: 'bez', pasT: 0 }, hide: ['#fOpts [data-g=ramiona]', '#p_pasT'] } };
  { const st = window.Wykroj.STYLES.find((x) => x.id === 'su_2kola'); if (st) st.preset = { gora: 'bez', bk: 'prosta', bh: 8, ram: 'cienkie', ramW: 1, pasT: 0, luzG: 0 }; } // luz w biuście 0 jak po kliknięciu „Bez ramiączek”
  const W = window.Wykroj, $ = /** @type {(id: string) => any} */ ((id) => document.getElementById(id));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mkEl = /** @type {(tag: string) => any} */ ((tag) => document.createElement(tag));
  const LIB = { list: /** @type {any[]} */ ([]), when: 0 }; // biblioteka konstrukcji użytkowniczki: wczytywana z jej pliku, nigdy nie jest częścią aplikacji
  const f1 = (v) => W.fmt(v, 1);
  const KEY = 'wykrojnik.v3', FILE = '~/Documents/Wykrojnik/wykrojnik.json';
  let desktop = null, downloads = null, fileOk = false;
  const TEST = !!window['__wkTest'];
  // liczebnik z rzeczownikiem po polsku: 1 element, 2 elementy, 5 elementów
  const plN = (n, one, few, many) => n + ' ' + (n === 1 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many); // furtki do testów działają tylko wtedy, gdy strona została otwarta z tą flagą

  const FAB = {
    szyfon: { name: 'Szyfon, jedwab', st: 0.05, wt: 0.2 }, wiskoza: { name: 'Wiskoza, krepa', st: 0.2, wt: 0.55 }, dzersej: { name: 'Dżersej', st: 0.15, wt: 0.75 },
    bawelna: { name: 'Bawełna, popelina', st: 0.5, wt: 0.5 }, welna: { name: 'Wełna, dżins', st: 0.7, wt: 0.9 }, tafta: { name: 'Tafta, satyna duchesse', st: 0.82, wt: 0.4 }, tiul: { name: 'Tiul, organza', st: 0.95, wt: 0.05 },
  };
  let state = {
    profiles: [
      { id: 'p1', name: 'Modelka przykładowa', og: 85, ot: 65, ob: 88, wb: 20, wzrost: 176, adv: {} },
    ],
    active: 'p1', style: 'sk_prosta',
    p: /** @type {WParams} */ ({ dl: 58, kn: 55, gf: 9, fac: 'laczone', facW: 5, flare: 0, gora: 'ramiona', bk: 'prosta', bh: 6, gr: 5, gh: 9, gd: 11, gg: 5, gp: 6, ram: 'brak', ramW: 1, rekL: 0, dol: '', fit: 'regular', baza: 'wlasna', extras: [], falN: false, falR: false, marsz: false, sciag: false, tren: 0, kop: false, pasT: 0, zakK: 2.5, rek: 'brak', mank: false, bok: 0, ff: 1, zp: 'bok', kol: 'brak', kolW: 3, rozp: 0, nk: 'okragly', nkb: 'okragly', nd: 0, nw: 0, nb: 0, luzG: 4, luzB: 2, luzT: 1, saSzew: 1.5, saTalia: 1, saDol: 4, pasek: 3 }),
    grid: false, tiles: true, view: '2d', color: '#d9447d', fabric: 'bawelna', bust: true, seams: true, figure: false, labels: true, layers: [{ role: 'wierzch' }], print: 'gladka', color2: '#fff4e2', pscale: 100, panel: 'fason', card: true, theme: 'dark',
    inspH: [], wish: [], sim: true, sel: {}, paper: 'a4', pack: true, fabW: 140, printImg: null, projects: [], proj: null,
  };
  const DEF_P = JSON.parse(JSON.stringify(state.p));
  // projekt = fason, parametry, modelka, tkanina i ustawienia druku; modelki są wspólne dla wszystkich projektów
  const PK = ['ref', 'imp', 'style', 'p', 'active', 'fabric', 'color', 'color2', 'print', 'pscale', 'layers', 'printImg', 'sel', 'paper', 'pack', 'fabW'];
  // nowy projekt nie dziedziczy tkaniny, koloru ani wzoru po poprzednim; look: materiał i kolor odczytane z plików wykroju
  const LOOK0 = { fabric: 'bawelna', color: '#d9447d', color2: '#fff4e2', print: 'gladka', pscale: 100 };
  const freshLook = (sn, look) => { Object.assign(sn, LOOK0); sn.printImg = null; if (look && look.id && FAB[look.id]) sn.fabric = look.id; if (look && typeof look.kolor === 'string' && /^#[0-9a-f]{6}$/i.test(look.kolor)) sn.color = look.kolor.toLowerCase(); return sn; };
  const snap = () => { const o = {}; for (const k of PK) o[k] = state[k]; return JSON.parse(JSON.stringify(o)); };
  const projCur = () => state.projects.find((x) => x.id === state.proj);
  // rozmiary standardowe są wbudowane i stałe: biust, talia i biodra rosną co 4 cm, wzrost 168
  const STD = [34, 36, 38, 40].map((n, i) => ({ id: 'std' + n, name: 'Rozmiar ' + n, og: 84 + 4 * i, ot: 66 + 4 * i, ob: 90 + 4 * i, wb: 20, wzrost: 168, adv: {}, std: true }));
  function ensureStd() { const own = (state.profiles || []).filter((x) => x && !x.std && String(x.id).indexOf('std') !== 0 && !(x.id === 'p2' && x.name === 'Rozmiar 38' && x.og === 88 && x.ot === 68)); state.profiles = STD.map((x) => JSON.parse(JSON.stringify(x))).concat(own); if (!state.profiles.some((x) => x.id === state.active)) state.active = (own[0] || state.profiles[0]).id; for (const q of state.projects || []) if (q.snap && !state.profiles.some((x) => x.id === q.snap.active)) q.snap.active = 'std38'; }
  let droppedN = 0; const WZ_ON = true, BLENDER_ON = true, CMD_ON = false, HOME_MORE = false;
  function ensureProjects() {
    ensureStd(); state.sim = true; state.grid = true; state.tiles = true; state.labels = true; // symulacja, siatka, strony i opisy są zawsze włączone
    if (!Array.isArray(state.projects)) state.projects = [];
    state.projects = state.projects.filter((x) => x && x.id && x.snap && x.snap.p);
    { // projekty z wyłączonych fasonów, z biblioteki, z inspiracji bez fasonu i z modelu 3D znikają z listy; ich kopia zostaje w pamięci przeglądarki
      const live = (q) => { const sn = q.snap; if (sn.ref) return false; if (sn.style === 'import') return !!(sn.imp && sn.imp.pieces && (!sn.imp.lib || sn.imp.wz)); return sn.style === 'pusty' || BASE.includes(sn.style); }, gone = state.projects.filter((q) => !live(q));
      if (gone.length) { try { const old = JSON.parse(localStorage.getItem('wykrojnik.usuniete') || '[]'); localStorage.setItem('wykrojnik.usuniete', JSON.stringify(old.concat(gone))); } catch (e) { /* bez kopii, lista i tak ma być czysta */ } state.projects = state.projects.filter(live); droppedN = gone.length; } }
    if (!BASE.includes(state.style) && state.style !== 'pusty' && state.style !== 'import') state.style = 'sk_prosta'; if (state.ref) state.ref = null; if (state.style === 'import' && state.imp && state.imp.lib && !state.imp.wz) { state.style = 'pusty'; state.imp = null; }
    if (!state.projects.length) { const id = 'j' + Date.now(); state.projects = [{ id, name: 'Pierwszy projekt', updated: Date.now(), snap: snap() }]; state.proj = id; }
    if (!projCur()) state.proj = state.projects[0].id;
    if (!state.sel || typeof state.sel !== 'object') state.sel = {};
    if (state.uiV !== 2) { state.uiV = 2; state.theme = 'dark'; } // nowy wygląd startuje w ciemnym motywie, potem decyduje przełącznik
  }
  function adopt(raw) {
    try {
      const s = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (!s || !Array.isArray(s.profiles) || !s.profiles.length || !s.p) return false;
      s.p = Object.assign({}, state.p, s.p);
      s.profiles.forEach((x) => { if (!isFinite(x.og)) x.og = 85; if (!isFinite(x.wzrost)) x.wzrost = 172; if (!x.adv) x.adv = {}; });
      state = Object.assign(state, s);
      if (state.style !== 'pusty' && !(state.style === 'import' && state.imp && state.imp.pieces) && !W.STYLES.some((x) => x.id === state.style)) state.style = 'sk_prosta';
      return true;
    } catch (e) { return false; }
  }
  try { if (!adopt(localStorage.getItem(KEY)) && adopt(localStorage.getItem('wykrojnik.v2'))) { state.theme = 'light'; state.panel = 'fason'; state.card = true; } } catch (e) {}
  ensureProjects();
  let saveT = 0, hist = [], hi = -1, histT = 0;
  const hsnap = () => { const o = snap(); delete o.printImg; delete o.imp; o.profiles = state.profiles; return JSON.stringify(o); };
  function histUi() { $('undo').disabled = hi <= 0; $('redo').disabled = hi >= hist.length - 1; }
  function histPush(now) {
    clearTimeout(histT);
    const f = () => { const j = hsnap(); if (hist[hi] === j) return; hist = hist.slice(0, hi + 1); hist.push(j); if (hist.length > 120) hist.shift(); hi = hist.length - 1; histUi(); };
    if (now) f(); else histT = setTimeout(f, 450);
  }
  function histReset() { clearTimeout(histT); hist = [hsnap()]; hi = 0; histUi(); }
  function histGo(dir) {
    histPush(true);
    const ni = hi + dir; if (ni < 0 || ni >= hist.length) return;
    hi = ni; const img = state.printImg, im0 = state.imp; Object.assign(state, JSON.parse(hist[hi])); state.printImg = img; state.imp = im0;
    if (!state.profiles.some((x) => x.id === state.active)) state.active = state.profiles[0].id;
    persist(true); fillForm(); layoutUi(); draw(true); histUi();
  }
  // wskaźnik pracy: co aplikacja właśnie robi i od jak dawna; kilka zadań naraz pokazuje ostatnie
  const busyQ = []; let busyT = 0;
  function busyDraw() { const top = busyQ[busyQ.length - 1]; $('busy').hidden = !top; if (!top) { clearInterval(busyT); busyT = 0; return; } const s = Math.floor((Date.now() - top.t0) / 1000); $('busyTx').textContent = top.text; $('busyTm').textContent = s >= 4 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : ''; if (!busyT) busyT = setInterval(busyDraw, 1000); }
  function busyOn(text) { const o = { text, t0: Date.now() }; busyQ.push(o); busyDraw(); return o; }
  function busySet(o, text) { o.text = text; busyDraw(); }
  function busyOff(o) { const i = busyQ.indexOf(o); if (i >= 0) busyQ.splice(i, 1); busyDraw(); }
  const paintTick = () => new Promise((r) => setTimeout(r, 40)); // chwila na narysowanie wskaźnika przed ciężką pracą
  // gdzie byłaś ostatnio: po przeładowaniu (aktualizacja, zgoda na pliki) aplikacja wraca do projektu zamiast na pulpit
  const UIK = 'wykrojnik.ui';
  let uiReady = false; // przed startem nie zapisujemy, żeby nie nadpisać tego, co zostało po poprzedniej sesji
  function uiMark() { if (!uiReady) return; try { localStorage.setItem(UIK, JSON.stringify({ home: !$('home').hidden, t: Date.now() })); } catch (e) {} }
  function uiResume() { try { const u = JSON.parse(localStorage.getItem(UIK) || 'null'); return !!u && u.home === false && Date.now() - u.t < 30 * 60e3; } catch (e) { return false; } }
  let saveBad = false;
  function saveState(ok) { if (saveBad === !ok) return; saveBad = !ok; const w = document.getElementById('saveWarn'); if (w) w.hidden = ok; }
  window.addEventListener('beforeunload', (e) => { if (saveBad) { e.preventDefault(); e.returnValue = ''; } });
  function persist(noHist) {
    const pr = projCur(); if (pr) { const ns = snap(), k = snapKey(ns); if (pr.key === undefined) pr.key = k; else if (pr.key !== k) { pr.key = k; pr.updated = Date.now(); } pr.snap = ns; }
    if (!noHist) histPush();
    const json = JSON.stringify(state);
    let lsOk = true; try { localStorage.setItem(KEY, json); } catch (e) { lsOk = false; }
    uiMark(); if (pr && pr.thumbKey !== pr.key) shotPlan();
    // zapis uznaję za udany dopiero wtedy, gdy przyjęło go trwałe miejsce: plik w Dokumentach albo pamięć przeglądarki
    if (fileOk) { clearTimeout(saveT); saveT = setTimeout(() => desktop.fs.writeFile(FILE, json, 'utf8').then(() => saveState(true), () => saveState(lsOk)), 400); } else saveState(lsOk);
  }
  const GRP = { 'Spódnice': 'Spódnica: ', 'Sukienki': 'Sukienka: ', 'Gorsety': 'Gorset: ', 'Topy': 'Top: ' };
  const tabOf = (s) => (s.indexOf('su_') === 0 ? 'suk' : s.indexOf('sk_') === 0 ? 'doly' : 'gory'), ODC = ['su_polkole', 'su_kolo', 'su_2kola', 'su_zakl'];
  const cur = () => state.profiles.find((x) => x.id === state.active) || state.profiles[0];
  const flags = () => {
    const s = state.style, top = s === 'to_stanik', dress = s.indexOf('su_') === 0 || s.indexOf('to_') === 0, circ = /kol|polkole|zakl/.test(s), corset = s.indexOf('go_') === 0;
    const kliny = s === 'su_rybka_kliny', bez = dress && state.p.gora === 'bez', dolC = (s === 'su_empire' || s === 'su_princeska') && ['polkole', 'kolo', 'kolo2'].includes(state.p.dol); return { rekOn: dress && !bez && !!state.p.rek && state.p.rek !== 'brak' && !(state.p.bok > 0), tren: ['su_dopasowana', 'su_trapez', 'su_zakl'].includes(s), odcTop: dress && !bez && (ODC.includes(s) || s === 'to_stanik'), odc: ODC.includes(s), zakl: s === 'su_zakl', rek34: dress && !bez && state.p.rek === '34', dolsel: s.indexOf('su_') === 0 && !kliny, kol: dress && !bez && (state.p.kol === 'stojka' || state.p.kol === 'bebe'), zpok: dress && !bez && !/princeska|kliny|tshirt/.test(s), corsetU: s === 'go_pod', luz: !corset, bez, tee: s.indexOf('to_tshirt') === 0 && s !== 'to_tshirt_s', rozp: ['sk_prosta', 'sk_olowkowa', 'sk_trapez', 'su_dopasowana', 'su_trapez'].includes(s), ram: bez && (state.p.ram === 'cienkie' || state.p.ram === 'szyja'), rekLen: dress && !bez && !!state.p.rek && state.p.rek !== 'brak' && state.p.rek !== 'bufka' && !(state.p.bok > 0), corset, len: !corset && !top, waist: !corset && !(s.indexOf('to_tshirt') === 0 && state.p.fit !== 'slim'), facw: dress && !bez && state.p.fac === 'osobne', straps: dress && !bez, nostraps: bez || s === 'go_nad', dress, circ, flare: !circ && !kliny && !corset && !top && !dolC, hip: !circ && !corset && !top && !dolC, pasek: !dress && !corset, rybka: s === 'su_rybka' || kliny, kliny };
  };

