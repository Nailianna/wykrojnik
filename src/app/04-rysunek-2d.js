  // ---------- rysunek 2D ----------
  // wykrój wczytany z PDF: gotowe elementy jednego rozmiaru zamiast konstrukcji z wymiarów
  function impDraft(imp, m) {
    if (imp && imp.wz) return wzDraft(imp, m); /* wykrój z bazy ma własną, pełną konstrukcję */
    if(imp)imp=withCorrections(imp);
    const lr = /** @type {any} */ (null); // projekt z biblioteki: elementy przeliczone na bieżące wymiary modelki
    const adjK = JSON.stringify((imp && imp.adj) || {}) + JSON.stringify([m.og, m.ot, m.ob, m.wzrost, m.wb, m.opx, m.adv]) + (lr ? lr.key : ''), planAx = lr ? null : impAxes(imp, m); if (!impAdjC || impAdjC.imp !== imp || impAdjC.k !== adjK) impAdjC = { imp, k: adjK, r: impAdj(imp, planAx, m) };
    const pcs = impAdjC.r.pieces, an = imp.an || null, sa = an && an.sa, bd = an && an.body;
    // opisy cięcia, zapas i wymiary ciała dla rozmiaru pochodzą z analizy arkusza
    const fit = bd && bd.b ? ' Rozmiar ' + bd.n + ' jest szyty na biust ' + f1(bd.b) + (bd.t ? ', talię ' + f1(bd.t) : '') + (bd.h ? ', biodra ' + f1(bd.h) : '') + ' cm; modelka ma ' + [m.og, m.ot, m.ob].map((v) => f1(v)).join(' / ') + '.' : '';
    const saT = !sa ? 'Linie i zapasy na szwy są takie jak w oryginale, Wykrojnik ich nie przelicza.' : (sa.inc ? 'Zapas na szwy jest wliczony w linie' + (sa.cm !== null ? ': ' + f1(sa.cm) + ' cm' : ', ale arkusz nie podaje, ile wynosi') : 'Linie nie zawierają zapasu na szwy' + (sa.cm !== null ? ', dodaj ' + f1(sa.cm) + ' cm' : '')) + (sa.ex && sa.ex.length ? ' (' + sa.ex.map((w) => w.gdzie + ': ' + f1(w.cm) + ' cm').join(', ') + ')' : '') + '.' + (an.skos ? ' Wykrój jest cięty ze skosu.' : '');
    // zszyte elementy do podglądu 3D: liczone raz na wykrój i modelkę
    const sk = adjK + (imp.size || '') + '|' + pcs.length + '|' + (pcs[0] ? pcs[0].name + pcs[0].w : '') + '|' + JSON.stringify([m.og, m.ot, m.ob, m.wzrost, m.wb, m.opx, m.adv]);
    if (!impSewC || impSewC.k !== sk + (lr ? lr.key : '') || impSewC.imp !== imp) { let sw; if (lr && lr.sew) sw = lr.sew; else if (impAdjC.r.circle || planAx) sw = { err: 'plan' }; else try { sw = impSew(Object.assign({}, imp, { pieces: pcs }), m); } catch (e) { sw = { err: 'Nie umiem jeszcze zszyć tego fasonu.' }; }
      if ((sw.err || (TEST && window['__forcePlan'])) && an && ((an.szwy && an.szwy.length) || (an.syl && an.syl.dol === 'kolo'))) { // kształt nie pasuje do znanych krojów: szyję według szwów wskazanych przez analizę
        let pl = impAdjC.r.circle; try { if (!pl) pl = impPlan(imp, m, impAdjC.r.fn, pcs); } catch (e) { pl = null; }
        if (pl && !pl.err && pl.dl > m.wzrost * 0.62 + 3) pl = { err: 'Zszycie według szwów z analizy dało ubranie dłuższe niż sylwetka (' + f1(pl.dl) + ' cm od talii), więc go nie pokazuję.' }; // bramka jakości: lepsza przybliżona bryła niż pognieciona tkanina na podłodze
        if (pl && !pl.err && !pl.partial && an.syl && an.syl.dlugosc) { /* druga bramka: zszyte ubranie dużo krótsze niż na ilustracji znaczy, że dół się nie doszył albo całość się zmięła */ const aF = W.full(m), WF = m.wzrost - aF.Dts - 22, want = WF * ({ biodra: 0.19, mini: 0.4, kolano: 0.56, midi: 0.74, maxi: 0.92, ziemia: 1 })[an.syl.dlugosc]; if (want > 30 && pl.dl < 0.55 * want) pl = { err: 'Zszycie według szwów z analizy dało ubranie dużo krótsze niż na ilustracji (' + f1(pl.dl) + ' cm od talii zamiast około ' + f1(want) + ' cm), więc go nie pokazuję.' }; }
        if (pl && !pl.err) sw = { partial: pl.partial, plan: pl.plan, used: pl.used, pieces: [], dl: pl.dl, hemC: pl.hemC, sleeve: null, gather: null, skip: pl.skip, strap: pl.strap ? { F: true, B: true, yMax: pl.plan.yMax } : null, byPlan: true };
        else if (pl && pl.err) sw = { err: (sw.err === 'plan' ? '' : sw.err + ' ') + pl.err }; else if (sw.err === 'plan') sw = { err: 'Po tej zmianie nie umiem zszyć wykroju według szwów z analizy.' };
      } impSewC = { k: sk + (lr ? lr.key : ''), imp, sw }; }
    const sw = impSewC.sw; let ap = null; if (!imp.lib && (sw.err || sw.partial)) { try { ap = impApprox(imp, m, pcs); }  /* konstrukcji z biblioteki nie przybliżam bryłą: zgadnięty kształt udawałby inny fason */ catch (e) { ap = null; } }
    const low = !sw.err && sw.partial && ap && ap.how === 'dol' ? ap : null; if (!sw.err) ap = null; // zszyta góra z przybliżonym dołem: bryła dołu z elementów, których nie udało się doszyć // elementów nie da się zszyć: podgląd pokaże przybliżoną bryłę zamiast odmowy
    const sew3 = low ? ' Podgląd 3D pokazuje górę zszytą według szwów z analizy' + (sw.strap ? ', na ramiączkach' : '') + (sw.used && sw.used.length ? ' (' + sw.used.map((x) => x.toLowerCase()).join(', ') + ')' : '') + '. Dołu nie udało się doszyć, więc ma przybliżoną bryłę: długość od talii ' + low.dl + ' cm' + (low.floor ? ' (sięga podłogi)' : '') + ', obwód dołu ' + low.hemC + ' cm.' : ap ? ' Elementów nie udało się zszyć, więc podgląd 3D pokazuje przybliżoną bryłę' + (ap.syl ? ' opartą na ilustracji z instrukcji' : '') + ': długość od talii ' + ap.dl + ' cm, obwód dołu ' + ap.hemC + ' cm.' : !sw.err ? (sw.byPlan ? (sw.plan && sw.plan.circle ? ' Podgląd 3D łączy korpus z marszczonym kołem według linii szycia wykroju' : ' Podgląd 3D jest zszyty według szwów z analizy') + (sw.strap ? ', na ramiączkach' : '') : ' Podgląd 3D pokazuje przód' + (sw.strap ? (sw.strap.F && sw.strap.B ? ' i tył na ramiączkach' : ' i tył z górną krawędzią przytrzymaną na miejscu') : ', tył') + (sw.kim ? ' razem z rękawami' : sw.sleeve ? ' i rękawy' + (sw.gather ? ' zmarszczone do długości mankietu' : '') : '') + '') + (impSideG() ? '. Boki są marszczone, więc zebrałam korpus' + (impSideG().fin ? ' do długości gotowej ' + f1(impSideG().fin) + ' cm' : '') + '; samych fałdek podgląd nie rysuje' : '') + (sw.used && sw.used.length ? '. Zszyte elementy: ' + sw.used.map((x) => x.toLowerCase()).join(', ') : '') + (sw.skip.length ? '; bez elementów: ' + sw.skip.join(', ').toLowerCase() : '') + '.' : '';
    return { fit: impAdjC.r.fit || null, pieces: pcs, sewn: sw.err ? null : { pieces: sw.pieces, plan: sw.plan || null }, sewErr: sw.err || '', info: { rows: impAdjC.r.gradeRows||[], darts: [], cut: pcs.map((q) => [q.name, q.cut ? q.cut.replace(/^wytnij /, '') : 'według oryginału']), warn: (imp.lib ? 'Konstrukcja z biblioteki przeliczona na wymiary modelki. ' : 'Wykrój wczytany z pliku, rozmiar ' + (imp.size || 'jedyny') + '. ') + saT + (imp.lib ? '' : fit) + (impAdjC.r.fit ? ' ' + circleFitNote(impAdjC.r.fit) : '') + sew3 },
      approx: !!ap, sil: ap ? ap.sil : sw.err ? { top: 'import', lower: 'none', hemC: 0, a: W.full(m), neckGap: 99, lowerArm: 0 } : low ? { top: 'dress', lower: 'circle', imported: true, partial: true, impDl: low.dl, frac: Math.max(0.08, low.sil.frac || 0), hemC: low.hemC, pleat: false, a: W.full(m), neckGap: 99, lowerArm: 0, sleeve: null, kim: null, strap: sw.strap || null, gather: null, seams: { side: true } } : { top: 'dress', lower: 'straight', imported: true, impDl: sw.dl, frac: 0, hemC: sw.hemC, a: W.full(m), neckGap: 99, lowerArm: 0, sleeve: sw.sleeve, kim: sw.kim || null, strap: sw.strap || null, gather: sw.gather, seams: { side: true } }, title: (imp.name || 'Wykrój z pliku') + (imp.size ? ' · ' + imp.size : ''), notions: an && an.pasm ? an.pasm.map((x) => [x, '']) : [], bases: {}, imported: true };
  }
  // nowy projekt zaczyna od pustego manekina: fason wybiera się dopiero w panelu
  function emptyDraft(m) { return { pieces: [], info: { rows: [], darts: [], cut: [], warn: '' }, sil: { top: 'waist', lower: 'none', empty: true, hemC: 0, a: W.full(m), neckGap: 99, lowerArm: 0 }, title: 'bez fasonu', notions: [], bases: {}, empty: true }; }
  let impSewC = null, impAdjC = null, impAxC = null;
  // czy ubranie jest szyte według planu z analizy (kroju nie da się rozpoznać z kształtu) i które elementy zmieniają wtedy długość; liczone na oryginalnych elementach, raz na wykrój i modelkę
  function impAxes(imp, m) {
    const k = JSON.stringify([m.og, m.ot, m.ob, m.wzrost, m.wb, m.opx, m.adv]); if (impAxC && impAxC.pcs === imp.pieces && impAxC.an === imp.an && impAxC.k === k) return impAxC.ax;
    let ax = null; if (imp.an && imp.an.szwy && imp.an.szwy.length) { let g; try { g = TEST && window['__forcePlan'] ? { err: 1 } : impSew(Object.assign({}, imp, { adj: null }), m); } catch (e) { g = { err: 1 }; } if (g.err) { let pl = null; try { pl = impPlan(Object.assign({}, imp, { adj: null }), m); } catch (e) { pl = null; } if (pl && !pl.err && pl.lenAx.length) ax = pl.lenAx; } }
    impAxC = { pcs: imp.pieces, an: imp.an, k, ax }; return ax;
  }
  const impCache = {}; // pełne dane ostatnio wczytanych plików (wszystkie rozmiary), tylko na czas sesji
  async function impLoad(file) {
    if (!file) return; const bz = busyOn('Czytam wykrój z pliku.'); await paintTick();
    try {
      await new Promise((r) => { if (window.PatImport) r(undefined); else { const sc = document.createElement('script'); sc.src = 'importer.js'; sc.onload = r; sc.onerror = r; document.head.appendChild(sc); } });
      if (!window.PatImport) throw new Error('Nie udało się wczytać modułu importu.');
      const data = await window.PatImport.load(file), size = midSize(data.sizes), pieces = window.PatImport.pick(data, size);
      if (!pieces.length) throw new Error('Nie znalazłam w tym pliku elementów wykroju.');
      const sn = freshLook(snap(), { id: '', kolor: nameColor(data.name) || CALICO }); sn.style = 'import'; sn.imp = Object.assign({ name: data.name, sizes: data.sizes, size, pieces }, data.raster ? { raster: true } : {}); sn.sel = {}; sn.layers = [{ role: 'wierzch' }];
      addProj(data.name, sn); storeSource(state.proj,data); impFill(); if (state.view !== '2d') setView('2d'); goPanel('wgrane');
      say('Wczytałam ' + plN(pieces.length, 'element', 'elementy', 'elementów') + (data.sizes.length ? ' w rozmiarze ' + size + '. Rozmiar zmienisz w panelu Fason.' : '.'));
    } catch (e) { say(e && e.message ? e.message : 'Nie udało się wczytać tego pliku.', true); } finally { busyOff(bz); }
  }
  function impFill() {
    const on = state.style === 'import' && !!state.imp, box = $('impBox'), gal = on && !!state.imp.wz; // projekt z biblioteki zostawia galerię fasonów, żeby dało się przejść do innego
    box.hidden = !on || gal; if (!on) $('dopImp').hidden = true; if (on) $('fOpts').hidden = true; if (!on) return;
    restoreSource(state.proj);seamEditor();gradeForm();strokeForm();
    const sel = $('impSize'); sel.textContent = ''; for (const z of realSizes(state.imp.sizes)) { const o = document.createElement('option'); o.value = z; const row = state.imp.an && (state.imp.an.rozm || []).find(x=>x.w===z); o.textContent = row ? row.n : z; sel.appendChild(o); } sel.value = state.imp.size || ''; sel.disabled = !(state.imp.sizes || []).length; $('impSizeRow').hidden = sel.disabled;
    { const uw = (state.imp.an && state.imp.an.uw) || [], nb = $('impNotesB'); $('impNotes').hidden = !uw.length; nb.textContent = ''; for (const [k, title] of [['spr', 'Do sprawdzenia'], ['zapas', 'Zapasy na szwy'], ['druk', 'Druk'], ['material', 'Materiał']]) { const it = uw.filter((u) => u.k === k); if (!it.length) continue; const b = document.createElement('b'); b.textContent = title; nb.appendChild(b); it.forEach((u) => { const p = document.createElement('p'); p.textContent = u.t + (u.s ? ' (' + u.s + ')' : ''); nb.appendChild(p); }); } }
    $('impTitle').textContent = state.imp.lib ? 'Wykrój z bazy' : 'Wykrój z pliku';
    if (state.imp.lib) $('dopImp').hidden = true; else { // długość: suwaki działają, gdy wiem, który element jest przodem, tyłem i rękawem
      const r = impAdj(state.imp, impAxes(state.imp, cur()), cur()), adj = state.imp.adj || {}, set = (id, o, v) => { for (const e of [$('i_' + id), $('is_' + id)]) { e.min = o ? o.min : 0; if (document.activeElement !== e) e.value = o ? o.d : 0; } };
      $('dopImp').hidden = false; $('impLbT').textContent = r.body && r.body.plan ? 'Dół dłuższy o' : 'Przód i tył dłuższe o'; $('impLenBox').hidden = !r.body && !r.sleeve; $('i_lb').closest('label').hidden = !r.body; $('impLsRow').hidden = !r.sleeve; set('lb', r.body, adj.b); set('ls', r.sleeve, adj.s);
      $('impLenN').textContent = (r.body && r.body.auto ? (r.body.auto < 0 ? 'Skróciłam' : 'Wydłużyłam') + ' przód i tył o ' + f1(Math.abs(r.body.auto)) + ' cm, bo modelka ma ' + f1(cur().wzrost) + ' cm wzrostu, a wykrój jest liczony na ' + f1(r.body.H0) + ' cm. Suwakiem dodasz do tego własną poprawkę. ' : '') + (!r.body && !r.sleeve ? (state.imp.an ? 'W tym wykroju nie umiem wskazać przodu, tyłu ani rękawa, więc długości tu nie zmienisz.' : 'Długość zmienisz po analizie wykroju, bo muszę wiedzieć, który element jest przodem, tyłem i rękawem.')
        : r.body && r.body.plan ? 'Wydłużam i skracam elementy sięgające dołu, w połowie ich długości, więc dół i jego szerokość zostają jak w oryginale. Elementy doszyte luzem popraw ręcznie.' : (r.body && r.body.loose ? (state.imp.an ? 'W tym fasonie nie ma pachy, więc wydłużam i skracam w dolnej połowie elementu.' : 'Bez analizy nie wiem, gdzie w tym wykroju są pachy i talia, więc wydłużam i skracam w dolnej połowie przodu i tyłu. Wymiarów modelki tu nie uwzględniam.') + ' Sprawdź na rysunku, czy zmienił się właściwy koniec.' : 'Wydłużam i skracam pod pachą, więc dół i jego szerokość zostają jak w oryginale.') + (!r.body ? ' Przodu i tyłu nie rozpoznałam, zmienisz tylko rękaw.' : '') + ' Podszewkę i odszycia popraw ręcznie.');
      if (r.fit) { $('impLenN').textContent = circleFitNote(r.fit); $('impLbT').textContent = 'Dodatkowa długość korpusu'; }
    }
    $('impNote').textContent = state.imp.lib ? 'Ten projekt powstał z biblioteki konstrukcji. Wczytaj ją w „Nowy z biblioteki”, żeby zmieniać fason i dopasowanie.' : state.imp.raster ? 'Ten wykrój pochodzi z obrazu, więc ma jeden rozmiar: zewnętrzny obrys każdego elementu.' : sel.disabled ? 'Ten plik zawiera jeden rozmiar.' : impCache[state.proj] ? '' : 'Żeby zmienić rozmiar, wczytaj plik jeszcze raz. Zapisuję tylko wybrany rozmiar.';
  }
  let model = null, vb = null, rafD = 0;
  function drawSoon() { if (rafD) return; rafD = requestAnimationFrame(() => { rafD = 0; draw(); }); }
  function compute() {
    if (!Array.isArray(state.layers) || !state.layers.length || state.layers[0].role !== 'wierzch') state.layers = [{ role: 'wierzch' }];
    const lys = state.layers.map((L) => (L.role === 'wierzch' ? { role: 'wierzch', fabric: state.fabric } : Object.assign({}, L)));
    const d = state.style === 'pusty' ? emptyDraft(cur()) : state.style === 'import' ? impDraft(state.imp, cur()) : W.draft(cur(), Object.assign({}, state.p, { layers: lys, fabName: (id) => (FAB[id] ? FAB[id].name.toLowerCase() : id) }), state.style);
    const pick = d.pieces.filter((pc) => !state.sel[pc.id]), use = pick.length ? pick : d.pieces;
    const lay = state.pack && state.paper !== 'one' ? W.pack(use, 2, state.paper) : W.layout(use, 2), tl = W.tiles(lay, state.paper);
    return { d, lay, tl, use };
  }
  function fitView() {
    const r = $('cv').getBoundingClientRect(), pad = 3, T = model.tl, ins = insets();
    const ew = state.tiles ? Math.max(model.lay.w, T.cols * T.tw) : model.lay.w, eh = state.tiles ? Math.max(model.lay.h, T.rows * T.th) : model.lay.h;
    const w = ew + 2 * pad, h = eh + 2 * pad, avW = Math.max(120, r.width - ins.l - ins.r), avH = Math.max(120, r.height - 24);
    const sc = Math.min(avW / w, avH / h);
    fitScale = sc;
    vb = { x: -pad - (ins.l + (avW - w * sc) / 2) / sc, y: -pad - (12 + (avH - h * sc) / 2) / sc, w: r.width / sc, h: r.height / sc };
  }
  let fitScale = 1, fitDist = 230;
  function insets() {
    const wide = $('stage').getBoundingClientRect().width > 760;
    if (state.tab === 'prz') return { l: 12, r: 12 }; // w Przymiarce wykrój ma własną kolumnę
    if (state.tab === 'kroj' && wide && state.style !== 'pusty') return { l: 12, r: $('stage').getBoundingClientRect().width <= 900 ? 372 : 452 }; // w Krojeniu prawy panel jest szerszy, bo mieści rozłożenie na beli
    return { l: state.panel && wide ? 348 : 12, r: wide && state.style !== 'pusty' && state.panel !== 'proj' ? 348 : 12 };
  }
  function showZoom() {
    let z = 1;
    if (state.view === '3d') z = fitDist / cam.dist; else if (vb) z = $('cv').getBoundingClientRect().width / vb.w / fitScale;
    $('zoom').value = Math.round(Math.log2(z) * 100); $('zoomV').textContent = Math.round(z * 100) + '%';
  }
  function applyVb() { $('cv').setAttribute('viewBox', [vb.x, vb.y, vb.w, vb.h].join(' ')); showZoom(); }
  function draw(refit) {
    try { model = compute(); } catch (e) { say('Z tych wymiarów nie da się zbudować wykroju. Sprawdź wpisane wartości.'); return; }
    const { d, lay, tl } = model;
    if (d.fit) $('impLenN').textContent = circleFitNote(d.fit);
    $('emptyN').hidden = !d.empty || !$('home').hidden || !!state.ref; cardUi();
    if (state.view === '3d' && d.imported && !d.sewn && !d.approx) { say(d.sewErr || 'Tego wykroju nie umiem pokazać w 3D.', true); setView('2d'); return; } // po zmianie ustawień wykrój przestał się zszywać: zamiast przypadkowej bryły wraca rysunek
    { const mb = $('miniS').closest('.float') || $('miniS').parentElement; if (mb) mb.style.display = d.empty ? 'none' : ''; }
    $('sub').textContent = '';
    if (state.view === '3d') {
      $('miniS').innerHTML = `<svg viewBox="0 0 ${lay.w} ${lay.h}" aria-hidden="true">` + lay.prims.filter((q) => q.t === 'poly' && q.s === 'cut').map((q) => `<path d="M${q.pts.map((a) => a[0].toFixed(1) + ' ' + a[1].toFixed(1)).join('L')}Z"/>`).join('') + '</svg>';
      render3d(refit);
    }
    if (state.view !== '3d' || state.tab === 'prz') { // w Przymiarce rysunek 2D stoi obok podglądu 3D
      if (!vb || refit) fitView();
      let s = '';
      if (state.tiles) for (const t of tl.pages) s += `<rect class="sheet" x="${t.x}" y="${t.y}" width="${tl.tw}" height="${tl.th}"/>`;
      // na ekranie strzałka nitki prostej stoi tuż przy nazwie, w środku elementu; PDF rysuje ją po staremu
      const hideG = new Set(), arrows = [], pk = (q) => q.t === 'poly' ? q.pts.map((a) => a[0].toFixed(2) + ',' + a[1].toFixed(2)).join(' ') : q.x.toFixed(2) + ',' + q.y.toFixed(2) + q.text;
      { const used = new Set();
        for (const bx of lay.boxes || []) {
          const i = d.pieces.findIndex((p, k) => p.id === bx.id && !used.has(k)); if (i < 0) continue; used.add(i);
          const pc = d.pieces[i], dx = bx.x0 - pc.box.x0, dy = bx.y0 - pc.box.y0, nm = (pc.prims || []).find((q) => q.t === 'text' && q.size === 'L'), g = (pc.prims || []).find((q) => q.t === 'poly' && q.s === 'grain' && q.pts.length === 2);
          if (!nm || nm.rot || !g) continue;
          const [a, b] = g.pts, len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 4) continue;
          const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, L = Math.min(len, 16, Math.max(6, (bx.y1 - bx.y0) * 0.35)), half = String(nm.text).length * 0.48;
          const cx = nm.x + dx + (nm.anchor === 'middle' ? half : nm.anchor === 'end' ? 0 : 2 * half) + 1.8, cy = nm.y + dy + 0.6, A = [cx - ux * L / 2, cy - uy * L / 2], B = [cx + ux * L / 2, cy + uy * L / 2];
          const head = (P, s) => [[P[0] - s * ux * 1 + uy * 0.5, P[1] - s * uy * 1 - ux * 0.5], P, [P[0] - s * ux * 1 - uy * 0.5, P[1] - s * uy * 1 + ux * 0.5]];
          arrows.push([A, B], head(B, 1), head(A, -1));
          for (const q of pc.prims) if ((q.t === 'poly' && q.s === 'grain') || (q.t === 'text' && q.text === 'nitka prosta')) hideG.add(pk(q.t === 'poly' ? { t: 'poly', pts: q.pts.map((a) => [a[0] + dx, a[1] + dy]) } : { t: 'text', x: q.x + dx, y: q.y + dy, text: q.text }));
        } }
      for (const q of lay.prims) {
        if (hideG.size && (q.s === 'grain' || q.text === 'nitka prosta') && hideG.has(pk(q))) continue;
        if (q.t === 'poly') {
          if (q.s === 'grid' && !state.grid) continue;
          s += `<path class="${q.s}${q.closed ? ' zam' : ''}" d="M${q.pts.map((a) => a[0].toFixed(3) + ' ' + a[1].toFixed(3)).join('L')}${q.closed ? 'Z' : ''}"/>`; // wypełniam tylko zamknięty obrys elementu
        } else if (!q.lab || state.labels) {
          s += `<text ${q.lab ? 'class="lb" ' : ''}x="${q.x}" y="${q.y}" font-size="${q.size === 'L' ? 1.5 : 0.75}" ${q.size === 'L' ? 'font-weight="600"' : ''} text-anchor="${q.anchor || 'start'}"${q.rot ? ` transform="rotate(${q.rot} ${q.x} ${q.y})"` : ''}>${esc(q.text)}</text>`;
        }
      }
      for (const ar of arrows) s += `<path class="grain" d="M${ar.map((a) => a[0].toFixed(3) + ' ' + a[1].toFixed(3)).join('L')}"/>`;
      if (state.tiles) for (const t of tl.pages) s += `<path class="tile" d="M${t.x} ${t.y}h${tl.tw}v${tl.th}h${-tl.tw}Z"/><text class="tl" x="${t.x + 0.6}" y="${t.y + 1.7}" font-size="1.2">${t.label}</text>`;
      $('cv').innerHTML = s; applyVb();
    }
    const dl = (id, rows) => {
      const el = $(id); el.textContent = '';
      for (const r of rows) {
        const a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = r[0]; b.textContent = r[1];
        if (r[2] === true) b.className = 'ok'; else if (r[2]) { const sm = document.createElement('small'); sm.textContent = r[2]; b.appendChild(sm); }
        el.append(a, b);
      }
    };
    const i = d.info;
    const chk = i.rows.filter((r) => r[2] != null), rest = i.rows.filter((r) => r[2] == null), tol = d.wz ? 0.5 : 0.15 /* wykrój z bazy ma własne, gotowe wymiary: drobna różnica to nie błąd */, bad = chk.filter((r) => Math.abs(r[1] - r[2]) >= tol).length;
    dl('info', chk.map((r) => [r[0], f1(r[1]) + ' cm', Math.abs(r[1] - r[2]) < tol ? true : (/Szew/.test(r[0]) ? 'druga strona: ' : 'modelka + luz: ') + f1(r[2])]));
    $('verdict').textContent = bad ? (bad === 1 ? 'Jeden wymiar odbiega od modelki.' : 'Wymiary odbiegające od modelki: ' + bad + '.') : d.empty ? 'Wybierz fason, a pokażę wykrój i sprawdzę wymiary.' : d.imported ? (state.imp && state.imp.lib ? 'Konstrukcja z biblioteki, przeliczona na wymiary modelki.' : 'Wykrój z pliku. Dopasowania do modelki jeszcze nie sprawdzam.') : 'Wykrój zgadza się z wymiarami modelki.'; $('verdict').classList.toggle('bad', !!bad);
    dl('info2', rest.map((r) => [r[0], f1(r[1]) + ' cm'])); $('moreBox').hidden = !rest.length;
    $('warn').textContent = i.warn; $('anCopyRow').hidden = !(state.style === 'import' && state.imp && state.imp.an);
    $('dartsH').hidden = !i.darts.length; dl('darts', i.darts);
    dl('cutlist', i.cut);
    renderLayers(d); renderPrint(model); renderExtras(d);
    const pg = tl.single ? 'Jedna strona ' + Math.ceil(tl.tw + 2) + ' × ' + Math.ceil(tl.th + 2) + ' cm' : (tl.pages.length + 1) + ' stron ' + tl.fmt.toUpperCase() + ', ' + (tl.landscape ? 'poziomo' : 'pionowo');
    $('pagesN').textContent = pg + (tl.single ? '. Do plotera albo projektora.' : ', razem ze stroną tytułową.');
  }

