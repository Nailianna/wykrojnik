  // ---------- wykroje z bazy ----------
  // Wykrój z bazy to prywatny plik użytkowniczki: gotowe elementy w kilku rozmiarach z opisem krawędzi, nacinków i fałd.
  // Geometria nie jest częścią aplikacji. Plik zostaje w przeglądarce (IndexedDB) na tym komputerze.
  const WZ = { list: /** @type {any[]} */ ([]) };
  const wzOn = () => WZ_ON || (TEST && !!window['__wzOn']);
  const wzGet = (id) => WZ.list.find((k) => k.id === id) || null;
  const wzDb = () => new Promise((res, rej) => { const q = indexedDB.open('wykrojnik-wzory', 1); q.onupgradeneeded = () => q.result.createObjectStore('wzory', { keyPath: 'id' }); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
  function wzValid(o) { return !!o && o.format === 'wykrojnik-wzor' && typeof o.id === 'string' && typeof o.nazwa === 'string' && Array.isArray(o.el) && o.el.length > 0 && o.tabela && Array.isArray(o.tabela[o.klucz]) && o.el.every((e) => Array.isArray(e.pkt) && e.pkt.length === o.rozmiary.length && Array.isArray(e.kraw)); }
  function wzAdopt(o) { const i = WZ.list.findIndex((k) => k.id === o.id); if (i >= 0) WZ.list[i] = o; else WZ.list.push(o); }
  // Wykroje dołączone do prywatnej kopii aplikacji (plik wzory-prywatne.js, którego nie ma w repozytorium). Wygrywają z zapisanymi na komputerze, żeby poprawki docierały z wydaniem.
  const wzOwn = () => { const a = window['WZORY_PRYWATNE']; let n = 0; if (Array.isArray(a)) for (const o of a) if (wzValid(o)) { wzAdopt(o); n++; } return n; };
  function wzBoot() { if (!wzOn()) return; wzDb().then((db) => { const q = db.transaction('wzory').objectStore('wzory').getAll(); q.onsuccess = () => { for (const o of q.result || []) if (wzValid(o)) wzAdopt(o); wzOwn(); wzFill(); if (state.style === 'import' && state.imp && state.imp.wz) draw(true); }; }).catch(() => { if (wzOwn()) wzFill(); }); }
  function wzAdd(text) {
    let o = null; try { o = JSON.parse(text); } catch (e) { o = null; }
    if (!wzValid(o)) { say('To nie jest plik wykroju z bazy Wykrojnika.', true); return; }
    wzAdopt(o); wzDb().then((db) => { db.transaction('wzory', 'readwrite').objectStore('wzory').put(o); }).catch(() => say('Wykrój działa, ale nie udało się go zapamiętać na tym komputerze.', true));
    wzFill(); say('Dodałam wykrój „' + o.nazwa + '” do Twojej bazy.');
  }
  // ułamkowy numer rozmiaru dla wymiaru, który steruje wykrojem; najwyżej pół rozmiaru poza tabelą
  function wzT(k, m) { const tab = k.tabela[k.klucz], v = k.klucz === 'talia' ? m.ot : k.klucz === 'biodra' ? m.ob : m.og, n = tab.length; if (n < 2) return 0; if (v <= tab[0]) return Math.max(-0.5, (v - tab[0]) / (tab[1] - tab[0])); for (let i = 1; i < n; i++) if (v <= tab[i]) return i - 1 + (v - tab[i - 1]) / (tab[i] - tab[i - 1]); return Math.min(n - 0.5, n - 1 + (v - tab[n - 1]) / (tab[n - 1] - tab[n - 2])); }
  const wzL = (arr, t) => { const n = arr.length, i = Math.max(0, Math.min(n - 2, Math.floor(t))), f = t - i; return arr[i] + (arr[i + 1] - arr[i]) * f; };
  const wzPts = (el, t) => { const n = el.pkt.length, i = Math.max(0, Math.min(n - 2, Math.floor(t))), f = t - i, A = el.pkt[i], B = el.pkt[i + 1]; return A.map((p, j) => [p[0] + (B[j][0] - p[0]) * f, p[1] + (B[j][1] - p[1]) * f]); };
  // ---------- dopasowanie do modelki ----------
  // Każdy wymiar dobiera swój rozmiar: biust, talia i biodra mogą wypaść w różnych rozmiarach, a forma przechodzi między nimi płynnie.
  // Długość idzie za wzrostem: dół jest wydłużany albo skracany wzdłuż szwów, tak żeby kończył się w tym samym miejscu sylwetki.
  let wzM = null; const wzMod = () => wzM || cur();
  function wzTk(k, key, m) { const tab = k.tabela[key]; if (!tab || tab.length < 2) return null; const v = key === 'talia' ? m.ot : key === 'biodra' ? m.ob : m.og, n = tab.length; if (v <= tab[0]) return Math.max(-0.5, (v - tab[0]) / (tab[1] - tab[0])); for (let i = 1; i < n; i++) if (v <= tab[i]) return i - 1 + (v - tab[i - 1]) / (tab[i] - tab[i - 1]); return Math.min(n - 0.5, n - 1 + (v - tab[n - 1]) / (tab[n - 1] - tab[n - 2])); }
  function wzZones(k, m, t) { const z = { biust: wzTk(k, 'biust', m), talia: wzTk(k, 'talia', m), biodra: wzTk(k, 'biodra', m) }; for (const key in z) if (z[key] === null) z[key] = t; return z; }
  function wzDelta(k, t, m) { const tw = k.tabela.wzrost; if (!k.dlSkala || !tw || !m.wzrost) return 0; const f = Math.max(0.8, Math.min(1.25, m.wzrost / wzL(tw, t))); return Math.abs(f - 1) < 0.01 ? 0 : wzL(k.dlSkala, t) * (f - 1); }
  function wzRing(k, el, t) {
    const m = wzMod(); let P = wzPts(el, t);
    if (el.strefy) { const z = wzZones(k, m, t), yb = wzL(el.strefy.biust, t), yw = wzL(el.strefy.talia, t), yh = wzL(el.strefy.biodra, t), xa = (j, tx) => { const n = el.pkt.length, i = Math.max(0, Math.min(n - 2, Math.floor(tx))), f = tx - i; return el.pkt[i][j][0] + (el.pkt[i + 1][j][0] - el.pkt[i][j][0]) * f; };
      P = P.map((q, j) => { const y = q[1], tx = y <= yb ? z.biust : y <= yw ? z.biust + (z.talia - z.biust) * (y - yb) / Math.max(0.1, yw - yb) : y <= yh ? z.talia + (z.biodra - z.talia) * (y - yw) / Math.max(0.1, yh - yw) : z.biodra; return [xa(j, tx), y]; }); }
    const d = el.rola === 'F' || el.rola === 'B' ? wzDelta(k, t, m) : 0;
    if (d) { let o = 0; const ranges = el.kraw.map((kr) => { const r = [o, o + kr.n]; o += kr.n; return r; }), di = el.kraw.findIndex((kr) => kr.typ === 'dol');
      if (di >= 0) { const N = P.length, a = ranges[di][0], b = ranges[di][1], at = (i) => P[((i % N) + N) % N], un = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
        const dA = un(at(a - 1), at(a)), dB = un(at(b + 1), at(b)), len = []; let L = 0; for (let i = a; i <= b; i++) { if (i > a) L += Math.hypot(at(i)[0] - at(i - 1)[0], at(i)[1] - at(i - 1)[1]); len.push(L); }
        const Q = P.map((q) => [q[0], q[1]]); for (let i = a; i <= b; i++) { const sfr = L ? len[i - a] / L : 0, dx = dA[0] + (dB[0] - dA[0]) * sfr, dy = dA[1] + (dB[1] - dA[1]) * sfr, l = Math.hypot(dx, dy) || 1, idx = ((i % N) + N) % N; Q[idx] = [P[idx][0] + dx / l * d, P[idx][1] + dy / l * d]; } P = Q; } }
    return P;
  }
  // miary kontrolne z pliku wzoru, po dopasowaniu: obwody z rozmiaru swojej strefy, długości z poprawką na wzrost, obwód dołu z gotowych form
  function wzG(k, t, m) { const M = k.miary || {}, z = k.el.some((e) => e.strefy) ? wzZones(k, m, t) : null, d = wzDelta(k, t, m);
    const hem = () => k.el.filter((e) => e.rola === 'F' || e.rola === 'B').reduce((sm, el) => { const P = wzRing(k, el, t); let o = 0, L = 0; for (const kr of el.kraw) { if (kr.typ === 'dol') for (let j = 0; j < kr.n; j++) { const p = P[(o + j) % P.length], q = P[(o + j + 1) % P.length]; L += Math.hypot(q[0] - p[0], q[1] - p[1]); } o += kr.n; } return sm + L * (el.tryb === 'zlozenie' ? 2 : el.ile); }, 0);
    return (n) => { if (!M[n]) return 0; if (n === 'dol' && d) return hem(); const tn = z ? (n === 'biust' ? z.biust : n === 'talia' ? z.talia : n === 'dol' ? z.biodra : t) : t; return wzL(M[n], tn) + (d && /^(dl|dlS|dlP|dlT|bokP|bokT)$/.test(n) ? d : 0); }; }
  function wzFitNote(k, t, m) { const out = [], nm = (tt) => { const n = k.rozmiary.length, i = Math.max(0, Math.min(n - 1, Math.round(tt))); return Math.abs(tt - i) < 0.06 ? k.rozmiary[i] : tt < 0 ? 'poniżej ' + k.rozmiary[0] : tt > n - 1 ? 'powyżej ' + k.rozmiary[n - 1] : k.rozmiary[Math.floor(tt)] + '/' + k.rozmiary[Math.floor(tt) + 1]; };
    if (k.el.some((e) => e.strefy)) { const z = wzZones(k, m, t); if (Math.abs(z.biust - z.talia) > 0.06 || Math.abs(z.talia - z.biodra) > 0.06) out.push('Dopasowałam formę do modelki: biust jak rozmiar ' + nm(z.biust) + ', talia jak ' + nm(z.talia) + ', biodra jak ' + nm(z.biodra) + '.'); const lim = (v) => v <= -0.5 + 1e-6 || v >= k.rozmiary.length - 0.5 - 1e-6; const bad = ['biust', 'talia', 'biodra'].filter((key) => lim(z[key])); if (bad.length) out.push('Poza zakresem wykroju: ' + bad.join(', ') + '. W tym miejscu forma kończy się na skrajnym rozmiarze i nie będzie pasować.'); }
    const d = wzDelta(k, t, m); if (d) out.push((d > 0 ? 'Wydłużyłam' : 'Skróciłam') + ' dół o ' + f1(Math.abs(d)) + ' cm, bo wykrój jest na wzrost ' + f1(wzL(k.tabela.wzrost, t)) + ' cm, a modelka ma ' + f1(m.wzrost) + ' cm.');
    for (const o of out) if (!wzFit.includes(o)) wzFit += (wzFit ? ' ' : '') + o;
    { const nn = $('wzFitN'); if (nn && wzFit) nn.textContent = wzFit; }
    return out.length ? ' ' + out.join(' ') : ''; }
  function wzSizeName(k, t) { const n = k.rozmiary.length, i = Math.max(0, Math.min(n - 1, Math.round(t))), d = t - i; return Math.abs(d) < 0.06 ? 'rozmiar ' + k.rozmiary[i] : t < 0 ? 'mniejszy niż ' + k.rozmiary[0] : t > n - 1 ? 'większy niż ' + k.rozmiary[n - 1] : 'między ' + k.rozmiary[Math.floor(t)] + ' a ' + k.rozmiary[Math.floor(t) + 1]; }
  // punkt na krawędzi w odległości d od początku (ujemne d: od końca) i kierunek krawędzi w tym miejscu
  function wzAt(pts, d) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); let s = d < 0 ? L + d : d; s = Math.max(0, Math.min(L, s)); for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s <= l || i === pts.length - 1) { const f = l ? s / l : 0; return { p: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], u: l ? [(b[0] - a[0]) / l, (b[1] - a[1]) / l] : [1, 0] }; } s -= l; } return { p: pts[0], u: [1, 0] }; }
  function wzPiece(k, el, t, ov) { // ov: forma zmieniona przy łączeniu (inny obrys, krawędzie, nazwa)
    const P = ov && ov.P ? ov.P : wzRing(k, el, t), sa = k.zapas || { szew: 1, dol: 2 }, edges = []; let o = 0, A2 = 0;
    for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; A2 += a[0] * b[1] - b[0] * a[1]; } const sg = A2 > 0 ? 1 : -1; // znak obiegu: z niego wynika, która strona krawędzi jest wnętrzem
    (ov && ov.kraw ? ov.kraw : el.kraw).forEach((kr, ei) => { const pts = []; for (let j = 0; j <= kr.n; j++) pts.push(P[(o + j) % P.length]); o += kr.n; const fold = kr.typ === 'zlozenie' || el.zloz === ei; edges.push({ pts, sa: fold ? 0 : kr.typ === 'dol' ? sa.dol : sa.szew, fold, lab: kr.lab || '', typ: kr.typ }); });
    const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), extra = [];
    const inn = (u) => [-sg * u[1], sg * u[0]], line = (pts, s) => ({ t: 'poly', s: s || 'aux', pts }), txt = (x, y, text, anchor) => ({ t: 'text', x, y, text, size: 'S', anchor: anchor || 'middle' });
    const notch = (e, d) => { const q = wzAt(e.pts, d), n = inn(q.u), len = Math.min(0.7, e.sa || 0.7); return { t: 'poly', s: 'notch', pts: [q.p, [q.p[0] - n[0] * len, q.p[1] - n[1] * len]] }; };
    for (const nc of (ov && ov.nac ? ov.nac : el.nac || [])) { const e = edges[nc.k], d = wzL(nc.t, t); extra.push(notch(e, d)); if (nc.opis && d !== 0) { const q = wzAt(e.pts, d), n = inn(q.u); extra.push(txt(q.p[0] + n[0] * 1.2, q.p[1] + n[1] * 1.2 + 0.3, nc.opis, n[0] > 0.5 ? 'start' : n[0] < -0.5 ? 'end' : 'middle')); } }
    for (const ln of el.linie || []) { const n = ln.pkt.length, i = Math.max(0, Math.min(n - 2, Math.floor(t))), f = t - i, pts = ln.pkt[i].map((q, j) => [q[0] + (ln.pkt[i + 1][j][0] - q[0]) * f, q[1] + (ln.pkt[i + 1][j][1] - q[1]) * f]); extra.push(line(pts, ln.s || 'aux')); if (ln.opis) { const mid = pts[Math.floor(pts.length / 2)]; extra.push(txt(mid[0] - 1, mid[1] + 0.3, ln.opis, 'end')); } }
    for (const fd of el.faldy || []) { // kontrafałda: nacinki brzegów schodzą się na nacinku środkowym
      const e = edges[fd.k], a = wzL(fd.a, t), mm = wzL(fd.m, t), b = wzL(fd.b, t), qm = wzAt(e.pts, mm), n = inn(qm.u), apex = [qm.p[0] + n[0] * 4, qm.p[1] + n[1] * 4];
      if (!fd.pol) { extra.push(notch(e, a), notch(e, mm), notch(e, b), line([wzAt(e.pts, a).p, apex, wzAt(e.pts, b).p]), txt(apex[0], apex[1] + 1.1, 'kontrafałda: złóż brzegi do środka')); }
      else { const qb = wzAt(e.pts, b); extra.push(notch(e, b), line([qb.p, apex]), txt(apex[0] + qb.u[0] * 0.6, apex[1] + 1.1, 'pół kontrafałdy: złóż do środka', 'start')); }
    }
    const fe = edges.find((e) => e.fold), cut = 'wytnij ' + el.ile + '×' + (el.tryb === 'zlozenie' ? ' ze złożenia' : ''), name = String((ov && ov.nazwa) || el.nazwa).toUpperCase();
    const vert = fe && Math.abs(fe.pts[0][0] - fe.pts[fe.pts.length - 1][0]) < 0.01, gx = fe && vert ? fe.pts[0][0] + (x1 - x0) * 0.22 : x0 + (x1 - x0) * 0.22;
    if (fe && !vert) extra.push(txt((fe.pts[0][0] + fe.pts[fe.pts.length - 1][0]) / 2, fe.pts[0][1] + sg * 0 + 1.1, 'złożenie tkaniny'));
    const pc = W.mkPiece({ id: 'wz-' + ((ov && ov.pre) || '') + el.id, name, lines: [cut], edges, extra, small: !!el.waski, labelRot: el.waski ? -90 : 0, label: el.waski ? [(x0 + x1) / 2 - 0.5, (y0 + y1) / 2] : [(x0 + x1) / 2 + (x1 - x0) * 0.08, y0 + (y1 - y0) * 0.5],
      grain: y1 - y0 > 12 ? { x: el.waski ? x0 + (x1 - x0) * 0.8 : gx, y0: y0 + (y1 - y0) * 0.2, y1: y1 - (y1 - y0) * 0.2 } : null, foldText: fe && vert ? [fe.pts[0][0] + 1.1, (y0 + y1) / 2] : null });
    pc.wz = el.id; return pc;
  }
  function wzDraft(imp, m) {
    const k = wzGet(imp.wz); wzM = m; wzFit = '';
    if (k && imp.wz2 && wzGet(imp.wz2)) return wzJoin(imp, m, k, wzGet(imp.wz2));
    if (!k) { const d = emptyDraft(m); d.info.warn = 'Ten projekt korzysta z wykroju z Twojej bazy, a nie ma go na tym komputerze. Dodaj plik wykroju w panelu Fason.'; d.title = imp.name || 'wykrój z bazy'; d.empty = false; d.wz = true; return d; }
    const t = wzT(k, m), sa = k.zapas || { szew: 1, dol: 2 }, sz = wzSizeName(k, t), tab = k.tabela[k.klucz], kv = k.klucz === 'talia' ? m.ot : k.klucz === 'biodra' ? m.ob : m.og, out = kv < tab[0] - 0.5 * (tab[1] - tab[0]) || kv > tab[tab.length - 1] + 0.5 * (tab[1] - tab[0]), kn = k.klucz === 'talia' ? 'talii' : k.klucz === 'biodra' ? 'bioder' : 'biustu';
    const base = 'Wykrój z Twojej bazy, ' + sz + ' według obwodu ' + kn + '. ' + (out ? 'Obwód ' + kn + ' modelki wypada poza zakres tego wykroju, więc nie będzie pasował. ' : '') + 'Dodałam zapasy: ' + f1(sa.szew) + ' cm na szwy i ' + f1(sa.dol) + ' cm na dole, na złożeniu bez zapasu. ' + (k.cechy || '') + (k.uwagi ? ' ' + k.uwagi : '') + (k.podglad ? ' ' + k.podglad : '') + wzFitNote(k, t, m);
    if (k.typ !== 'spodnica' || !k.el.some((e) => (e.faldy || []).length)) return wzDress(imp, m, k, t, sz, sa, base); // spódnica bez fałd idzie ogólną ścieżką z miarami z pliku
    return wzSkirt(imp, m, k, t, sz, sa);
  }
  // sukienka albo góra: miary kontrolne są w pliku wzoru, bryłę 3D daje najbliższa konstrukcja własna ustawiona na wymiary wykroju
  function wzDress(imp, m, k, t, sz, sa, warn) {
    const pieces = k.el.map((el) => wzPiece(k, el, t)), M = k.miary || {}, g = wzG(k, t, m), rows = [];
    if (M.biust) rows.push(['Biust w wykroju', g('biust'), null], ['Luz w biuście', g('biust') - m.og, null]); // luz z instrukcji jest orientacyjny, więc pokazujemy rzeczywisty, bez oceniania
    if (M.talia) rows.push(['Talia w wykroju', g('talia'), null]);
    if (M.gora) rows.push(['Góra spódnicy', g('gora'), null]); if (M.pasek) rows.push(['Pasek bez gumy', g('pasek'), null]);
    if (M.biodra) rows.push(['Obwód w biodrach', g('biodra'), null], ['Luz w biodrach', g('biodra') - m.ob, null]); if (M.dl) rows.push(['Długość z paskiem', g('dl'), null]);
    if (M.dol) rows.push(['Obwód dołu', g('dol'), null]); if (M.dlP) rows.push(['Długość przodu od dekoltu', g('dlP'), null]); if (M.dlT) rows.push(['Długość środka tyłu', g('dlT'), null]);
    if (M.bokP && M.bokT) rows.push(['Szew boczny: przód i tył', g('bokP'), g('bokT')]);
    let sil = null;
    try { if (k.d3 && k.d3.rodzaj === 'spodnica-klosz') { // spódnica rozszerzana od talii: tkanina wisi od paska, obwód dołu i długość z wykroju
        const a = W.full(m), dl = g('dlS') || 60, hemC = g('dol'), ph = k.pasekH || 0, p3 = Object.assign({}, DEF_P, { dl, kn: 0, gf: 0, ff: 1, flare: 0, tren: 0, rozp: 0, pasek: ph, pasT: 0, zakK: 0, luzT: 0, luzB: 4, fac: 'brak', extras: [], kol: 'brak' });
        sil = { top: 'waist', lower: 'circle', frac: Math.max(0.08, (hemC - m.ot) / (2 * Math.PI * dl)), hemC, seams: { side: true, cb: k.el.some((e) => e.rola === 'B' && e.tryb !== 'zlozenie') }, approxP: p3, a, neckGap: 99, lowerArm: 0 };
      } else if (k.d3 && k.d3.rodzaj === 'top-ramiaczka') { // dopasowany top na ramiączkach: bryłę daje własny top ustawiony na wymiary wykroju
        const dl = Math.max(4, g('dlT') - ((k.el.find((e) => e.rola === 'F').nac || []).filter((n) => n.opis === 'talia').map((n) => wzL(n.t, t))[0] || 16));
        const p3 = Object.assign({}, DEF_P, { gora: 'bez', bk: 'luk', bh: 8, ram: 'cienkie', ramW: 1, bok: 0, kol: 'brak', rek: 'brak', dl, luzG: g('biust') - m.og, luzT: M.talia ? g('talia') - m.ot : 0, luzB: Math.min(0, g('dol') - m.ob), flare: 0, fit: 'slim', extras: [], rozp: 0, pasek: 0, falN: false, fac: 'brak', sciag: false });
        const d0 = W.draft(m, p3, 'to_ramiaczka'); if (d0 && d0.sil) { sil = d0.sil; sil.approxP = p3; sil.seams = Object.assign({}, sil.seams, { cb: k.el.some((e) => e.rola === 'B' && e.tryb !== 'zlozenie'), cf: false }); /* tył ze złożenia nie ma szwu środka */ }
      } else { const a = W.full(m), dl = Math.max(30, g('dlT') - (a.Dt || 40)), p3 = Object.assign({}, DEF_P, { gora: 'ramiona', nk: 'okragly', nkb: 'okragly', nd: 1, nw: 0.4, nb: 2, bok: 2.5, kol: 'brak', ram: 'brak', rek: 'brak', dl, luzG: k.luz || 4, luzT: 6, luzB: 6, flare: 0, fit: 'regular', extras: [], rozp: 0, pasek: 0, falN: false, fac: 'brak' });
      /* luźna sukienka wisi od biustu: tkanina jest przypięta pod biustem i dalej układa ją symulacja, zamiast pogrubiać sylwetkę o luz w talii i biodrach */
      const d0 = W.draft(m, p3, 'su_empire'); if (d0 && d0.sil) { sil = d0.sil; sil.approxP = p3; sil.frac = 0; sil.seamC = Math.max(sil.seamC, g('biust')); if (M.dol) sil.hemC = g('dol'); sil.seams = { side: true, cb: true, rings: [] };
        if (k.d3 && k.d3.rodzaj === 'trapez-szyja') sil.halter = true, sil.bok = Math.max(0, a.Sb / 2 - 0.3 - ((a.os / 5 + p3.nw * 0.9) * 0.95 + ((k.d3.plisa || 3) - 1))); /* pachy wycięte skośnie aż do plisy przy szyi */ } } } catch (e) { sil = null; }
    return { pieces, info: { rows, darts: [], cut: pieces.map((q) => [q.name, q.cut.replace(/^wytnij /, '')]), warn }, wz: true, cover: [['Wykrój', k.nazwa + ', ' + sz], ['Zapasy na szwy', 'szwy ' + f1(sa.szew) + ' cm, dół ' + f1(sa.dol) + ' cm, na złożeniu bez zapasu']],
      sil: sil || undefined, title: (imp.name || k.nazwa) + ' · ' + sz, notions: (k.dodatki || []).map((x) => [x[0], x[1]]), bases: {} };
  }
  function wzSkirt(imp, m, k, t, sz, sa) {
    const pieces = k.el.map((el) => wzPiece(k, el, t)), F = k.el.find((e) => e.rola === 'F'), B = k.el.find((e) => e.rola === 'B'), rows = [], waist = wzL(k.talia, t), a = W.full(m);
    const edge = (el, typ) => { const P = wzRing(k, el, t); let o = 0; for (const kr of el.kraw) { if (kr.typ === typ) { let L = 0; for (let j = 0; j < kr.n; j++) { const p = P[(o + j) % P.length], q = P[(o + j + 1) % P.length]; L += Math.hypot(q[0] - p[0], q[1] - p[1]); } return L; } o += kr.n; } return 0; };
    const fold = (el) => (el.faldy || []).reduce((s, fd) => s + (wzL(fd.b, t) - wzL(fd.a, t)), 0), mul = (el) => (el.tryb === 'zlozenie' ? 2 : el.ile);
    const top = mul(F) * (edge(F, 'gora') - fold(F)) + mul(B) * (edge(B, 'gora') - fold(B)), hemC = mul(F) * edge(F, 'dol') + mul(B) * edge(B, 'dol'), Pf = wzRing(k, F, t), H = Math.max(...Pf.map((p) => p[1])) - Math.min(...Pf.map((p) => p[1])), dl = H + (k.pasekH || 0);
    rows.push(['Pasek w talii', waist, m.ot], ['Talia po złożeniu fałd', top, null], ['Obwód dołu', hemC, null], ['Długość z paskiem', dl, null], ['Szew boczny: przód i tył', edge(F, 'bok'), edge(B, 'bok')]);
    const tab = k.tabela[k.klucz], out = m.ot < tab[0] - 0.5 * (tab[1] - tab[0]) || m.ot > tab[tab.length - 1] + 0.5 * (tab[1] - tab[0]);
    const warn = 'Wykrój z Twojej bazy, ' + sz + ' według obwodu talii. ' + (out ? 'Talia modelki wypada poza zakres tego wykroju, więc pasek nie będzie pasował. ' : '') + 'Dodałam zapasy: ' + f1(sa.szew) + ' cm na szwy i ' + f1(sa.dol) + ' cm na dole, na złożeniu bez zapasu. ' + (k.cechy || '') + (k.podglad ? ' ' + k.podglad : '') + wzFitNote(k, t, m) + (F.faldy.some((fd) => fd.wyliczona) ? ' Środkową kontrafałdę przodu wyliczyłam z długości paska, na arkuszu ma tylko nacinek środka.' : '');
    const intake = mul(F) * fold(F) + mul(B) * fold(B), p3 = Object.assign({}, DEF_P, { dl: H, kn: 0, gf: 0, ff: 1, flare: 0, tren: 0, rozp: 0, pasek: k.pasekH || 0, pasT: 0, zakK: 0, luzT: waist - m.ot, luzB: 4, fac: 'brak', extras: [], kol: 'brak' });
    return { pieces, info: { rows, darts: [], cut: pieces.map((q) => [q.name, q.cut.replace(/^wytnij /, '')]), warn }, wz: true, cover: [['Wykrój', k.nazwa + ', ' + sz], ['Zapasy na szwy', 'szwy ' + f1(sa.szew) + ' cm, dół ' + f1(sa.dol) + ' cm, na złożeniu bez zapasu']],
      sil: { top: 'waist', lower: 'circle', pleat: true, pleatOpen: hemC - 0.6 * intake, frac: Math.max(0.08, (hemC - 0.6 * intake - waist) / (2 * Math.PI * H)), hemC, seams: { side: true, cb: true }, approxP: p3, a, neckGap: 99, lowerArm: 0 }, title: (imp.name || k.nazwa) + ' · ' + sz, notions: (k.dodatki || []).map((x) => [x[0], x[1]]), bases: {} };
  }
  // ---------- góra z jednego wykroju i dół z drugiego ----------
  // Góra jest odcinana na nacinku talii, dół zostaje bez zmian, a pasek dołu staje się tunelem na gumę wszytym w szew talii.
  function wzCut(k, el, t) {
    const P = wzRing(k, el, t), nc = (el.nac || []).find((n) => n.opis === 'talia'); if (!nc) return null; let o = 0; const E = [];
    for (const kr of el.kraw) { const pts = []; for (let j = 0; j <= kr.n; j++) pts.push(P[(o + j) % P.length]); o += kr.n; E.push({ kr, pts }); }
    const bi = E.findIndex((e) => e.kr.typ === 'bok'), d = wzL(nc.t, t), C = wzAt(E[bi].pts, d).p, yn = C[1], out = [];
    const cutSide = (pts) => { const res = [], fromStart = d >= 0; let acc = 0; const L = pts.reduce((sm, q, i) => (i ? sm + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0), 0), lim = fromStart ? d : L + d;
      for (let i = 0; i < pts.length; i++) { if (i) acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (fromStart ? acc < lim - 1e-6 : acc > lim + 1e-6) res.push(pts[i]); } if (fromStart) res.push(C); else res.unshift(C); return res; };
    const cutFold = (pts) => { const keep = pts.filter((q) => q[1] < yn - 1e-6), x = pts[0][0], down = pts[0][1] < pts[pts.length - 1][1]; if (down) keep.push([x, yn]); else keep.unshift([x, yn]); return keep; };
    for (const e of E) { if (e.kr.typ === 'dol') out.push(null); else out.push({ kr: e.kr, pts: e.kr.typ === 'bok' ? cutSide(e.pts) : e.kr.typ === 'zlozenie' || e.kr.lab === 'środek tyłu' ? cutFold(e.pts) : e.pts }); }
    const n = out.length, wi = out.indexOf(null), prev = out[(wi + n - 1) % n], next = out[(wi + 1) % n]; out[wi] = { kr: { typ: 'szew', lab: 'talia: szew z dołem' }, pts: [prev.pts[prev.pts.length - 1], next.pts[0]] };
    const ring = [], kraw = []; for (const e of out) { for (let i = 0; i < e.pts.length - 1; i++) ring.push(e.pts[i]); kraw.push(Object.assign({}, e.kr, { n: e.pts.length - 1 })); }
    return { P: ring, kraw, nac: [], w: Math.hypot(out[wi].pts[1][0] - out[wi].pts[0][0], out[wi].pts[1][1] - out[wi].pts[0][1]), yn };
  }
  function wzJoin(imp, m, kt, kb) {
    const tt = wzT(kt, m), tb = wzT(kb, m), sa = kt.zapas || { szew: 1, dol: 2 }, pieces = [], rows = [], gb = wzG(kb, tb, m); let topW = 0, okCut = true, dlTop = 0;
    for (const el of kt.el) { const cut = el.rola === 'F' || el.rola === 'B' ? wzCut(kt, el, tt) : null; if ((el.rola === 'F' || el.rola === 'B') && !cut) okCut = false;
      if (cut) { topW += cut.w * (el.tryb === 'zlozenie' ? 2 : el.ile); if (el.rola === 'F') dlTop = cut.yn - Math.min(...cut.P.filter((q) => Math.abs(q[0]) < 0.05).map((q) => q[1])); }
      pieces.push(wzPiece(kt, el, tt, cut ? { P: cut.P, kraw: cut.kraw, nac: [], pre: 'g-', nazwa: el.nazwa + ' góry' } : { pre: 'g-' })); }
    for (const el of kb.el) pieces.push(wzPiece(kb, el, tb, { pre: 'd-', nazwa: el.rola === 'pasek' ? 'Tunel na gumę' : el.rola === 'F' || el.rola === 'B' ? el.nazwa + ' dołu' : el.nazwa }));
    const skW = gb('gora'), tun = gb('pasek'), diff = topW - skW;
    rows.push(['Talia góry po odcięciu', topW, null], ['Góra spódnicy', skW, null]); if (tun) rows.push(['Tunel na gumę', tun, null]);
    rows.push(['Różnica w szwie talii', Math.abs(diff), null], ['Długość przodu od dekoltu', dlTop + gb('dlS'), null], ['Obwód dołu', gb('dol'), null]);
    const szT = wzSizeName(kt, tt), szB = wzSizeName(kb, tb);
    const warn = 'Sukienka z dwóch wykrojów z Twojej bazy: góra „' + kt.nazwa + '” (' + szT + '), dół „' + kb.nazwa + '” (' + szB + '). ' + (okCut ? 'Górę odcięłam na nacinku talii i dodałam tam ' + f1(sa.szew) + ' cm zapasu. ' : 'Ta góra nie ma nacinka talii, więc nie wiem, gdzie ją odciąć. ') +
      'Pasek dołu zostaje jako tunel na gumę: złożony na pół wszywasz go w szew talii razem z górą i dołem, po lewej stronie, a w jego krótkim szwie zostawiasz 2 cm otworu na gumę. ' +
      (Math.abs(diff) > 0.05 * skW ? 'Uwaga: góra i dół różnią się w talii o ' + f1(Math.abs(diff)) + ' cm, to więcej, niż da się wdać bez marszczenia. ' : '') + (Math.abs(diff) >= 0.5 ? (diff > 0 ? 'Góra jest w talii o ' + f1(diff) + ' cm szersza niż dół, tę różnicę wdajesz przy szyciu.' : 'Dół jest w talii o ' + f1(-diff) + ' cm szerszy niż góra, tę różnicę wdajesz przy szyciu.') : 'Góra i dół mają w talii tę samą szerokość.') + ' Podgląd 3D pokazuje krój i długość, tunelu z gumą na nim nie widać.' + wzFitNote(kt, tt, m) + wzFitNote(kb, tb, m);
    let sil = null;
    try { const gt = wzG(kt, tt, m), dl = gb('dlS') || 60, hemC = gb('dol'), p3 = Object.assign({}, DEF_P, { gora: 'bez', bk: 'luk', bh: 8, ram: 'cienkie', ramW: 1, bok: 0, kol: 'brak', rek: 'brak', dl, luzG: gt('biust') - m.og, luzT: 0, luzB: 4, flare: 0, fit: 'slim', extras: [], rozp: 0, pasek: 0, falN: false, fac: 'brak', sciag: false });
      const d0 = W.draft(m, p3, 'su_kolo'); if (d0 && d0.sil) { sil = d0.sil; sil.approxP = p3; sil.frac = Math.max(0.08, (hemC - m.ot) / (2 * Math.PI * dl)); sil.hemC = hemC; sil.seams = Object.assign({}, sil.seams, { side: true, cb: kb.el.some((e) => e.rola === 'B' && e.tryb !== 'zlozenie'), cf: false }); } } catch (e) { sil = null; }
    const dod = (kt.dodatki || []).concat(kb.dodatki || []).map((x) => [x[0], x[1]]);
    return { pieces, info: { rows, darts: [], cut: pieces.map((q) => [q.name, q.cut.replace(/^wytnij /, '')]), warn }, wz: true, cover: [['Wykrój', 'góra: ' + kt.nazwa + ', ' + szT + '; dół: ' + kb.nazwa + ', ' + szB], ['Zapasy na szwy', 'szwy ' + f1(sa.szew) + ' cm, dół ' + f1((kb.zapas || sa).dol) + ' cm, na złożeniu bez zapasu']],
      sil: sil || undefined, title: imp.name || 'Sukienka z bazy', notions: dod, bases: {} };
  }
  function wzJoinOpen(idTop, idBot) {
    const kt = wzGet(idTop), kb = wzGet(idBot); if (!kt || !kb) return; const name = ('Sukienka: ' + kt.nazwa + ' + ' + kb.nazwa).slice(0, 60), sn = freshLook(snap(), { id: kt.tkaninaId, kolor: kt.kolor || kb.kolor }); sn.style = 'import'; sn.imp = { name, sizes: [], size: '', pieces: [], an: null, lib: true, wz: idTop, wz2: idBot }; sn.sel = {}; sn.layers = [{ role: 'wierzch' }];
    addProj(name, sn); fillForm(); homeShow(false); goPanel('wgrane'); say('Połączyłam górę „' + kt.nazwa + '” z dołem „' + kb.nazwa + '”.');
  }
  function wzOpen(id) {
    const k = wzGet(id); if (!k) return; const name = k.nazwa.slice(0, 60), sn = freshLook(snap(), { id: k.tkaninaId, kolor: k.kolor }); sn.style = 'import'; sn.imp = { name, sizes: [], size: '', pieces: [], an: null, lib: true, wz: id }; sn.sel = {}; sn.layers = [{ role: 'wierzch' }];
    addProj(name, sn); fillForm(); homeShow(false); goPanel('wgrane'); say('Otworzyłam wykrój „' + k.nazwa + '” dla modelki „' + (cur().name || 'bez imienia') + '”.');
  }
  function wzFill() {
    const box = $('wzBox'); if (!box) return; box.hidden = !wzOn(); if (!wzOn()) return; const gal = $('wzGal'); gal.textContent = '';
    for (const k of WZ.list) { const b = document.createElement('button'); b.setAttribute('aria-pressed', state.style === 'import' && !!state.imp && state.imp.wz === k.id ? 'true' : 'false'); let svg = '';
      try { const lay = W.layout(k.el.map((el) => wzPiece(k, el, wzT(k, cur()))), 3); svg = `<svg viewBox="0 0 ${lay.w} ${lay.h}" aria-hidden="true">` + lay.prims.filter((q) => q.t === 'poly' && q.s === 'cut').map((q) => `<path d="M${q.pts.map((a) => a[0].toFixed(1) + ' ' + a[1].toFixed(1)).join('L')}Z"/>`).join('') + '</svg>'; } catch (e) {}
      const th = document.createElement('span'); th.className = 'th'; th.style.setProperty('--tint', TINTS[WZ.list.indexOf(k) % TINTS.length]); th.innerHTML = svg; const s = document.createElement('span'); s.className = 'nm'; s.textContent = k.nazwa; b.append(th, s); b.addEventListener('click', () => { if (state.style === 'import' && state.imp && state.imp.wz === k.id) return; wzOpen(k.id); }); gal.appendChild(b); }
    $('wzNone').hidden = WZ.list.length > 0;
    // łączenie: przy otwartej górze z nacinkiem talii pokazujemy doły z bazy
    const cur0 = state.style === 'import' && state.imp && state.imp.wz && !state.imp.wz2 ? wzGet(state.imp.wz) : null, canTop = !!cur0 && cur0.typ !== 'spodnica' && cur0.el.some((e) => e.rola === 'F' && (e.nac || []).some((n) => n.opis === 'talia'));
    const bots = canTop ? WZ.list.filter((k) => k.typ === 'spodnica' && k.miary && k.miary.gora) : [], jb = $('wzJoinBox'), jl = $('wzJoinL'); jb.hidden = !bots.length; jl.textContent = '';
    for (const k of bots) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = 'Połącz z dołem „' + k.nazwa + '”'; b.addEventListener('click', () => wzJoinOpen(cur0.id, k.id)); jl.appendChild(b); }
  }
  if ($('wzFile')) $('wzFile').addEventListener('change', () => { // plik bazy trafia do Twoich wykrojów, arkusz wykroju (PDF, JPG, PNG) do analizy
    const all = Array.from($('wzFile').files || []), isJ = (f) => /\.json$/i.test(f.name) || f.type === 'application/json', js = all.filter(isJ), rest = all.filter((f) => !isJ(f)); $('wzFile').value = '';
    for (const f of js) f.text().then(wzAdd); if (rest.length) { anOpen(); anAdd(rest); } });
  // Wgrane wykroje jako przykłady dla analizatora: sama budowa (elementy, krawędzie, nacinki, fałdy, zaszewki), bez nazw i bez geometrii.
  function wzHint() {
    if (!wzOn() || !WZ.list.length) return [];
    const TYP = { spodnica: 'spódnica', sukienka: 'sukienka', gora: 'góra' }, TRYB = { zlozenie: 'ze złożenia', para: 'w lustrzanej parze' }, uq = (a) => a.filter((x, i) => x && a.indexOf(x) === i), out = [];
    for (const k of WZ.list.slice(0, 8)) {
      const els = (k.el || []).map((e) => { const kr = uq((e.kraw || []).map((c) => c.lab || (c.typ === 'zlozenie' ? 'złożenie' : ''))), nac = uq((e.nac || []).map((n) => n.opis)), dart = (e.linie || []).filter((l) => l.s === 'dart').length, fl = (e.faldy || []).length;
        return e.id + ' ×' + (e.ile || 1) + (TRYB[e.tryb] ? ' ' + TRYB[e.tryb] : '') + (kr.length ? ', krawędzie: ' + kr.join(', ') : '') + (nac.length ? ', nacinki: ' + nac.join(', ') : '') + (dart ? ', zaszewki: ' + dart : '') + (fl ? ', fałdy: ' + fl : ''); });
      const z = k.zapas || {};
      out.push((out.length + 1) + ') ' + (TYP[k.typ] || 'ubranie') + (k.tkanina ? ', ' + k.tkanina : '') + (k.cechy ? '. ' + String(k.cechy).slice(0, 260) : '.') + ' Rozmiar dobiera się po: ' + (k.klucz || 'brak danych') + (isFinite(k.luz) ? ', luz ' + k.luz + ' cm' : '') + '. Zapasy ' + (z.wliczony ? 'wliczone' : 'niewliczone') + (isFinite(z.szew) ? ': szwy ' + z.szew + ' cm, dół ' + z.dol + ' cm' : '') + '. Elementy: ' + els.join('; ') + '.');
    }
    let tx = out.join('\n'); if (tx.length > 3600) tx = tx.slice(0, 3600);
    return ['Wykroje, które użytkowniczka ma już sprawdzone w swojej bazie. To przykłady budowy, nie opis tego arkusza: korzystaj z nich, gdy rozpoznajesz role elementów, krawędzie do zszycia, znaczenie nacinków, fałdy i zaszewki, bo te same rozwiązania powtarzają się w wielu ubraniach. Niczego z nich nie przepisuj, jeśli arkusz i instrukcja tego nie potwierdzają.\n' + tx];
  }
  if (TEST) window['__wz'] = { WZ, wzAdd, wzOpen, wzBoot, wzJoinOpen, wzHint };
  setTimeout(wzBoot, 0);
