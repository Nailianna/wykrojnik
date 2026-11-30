  // ---------- druk: wybór elementów, papier, zużycie tkaniny, dodatki ----------
  // elementy bez przypisanej warstwy (pasek, szarfy i inne dodatki) należą do wierzchu: inaczej znikały z metrażu i z listy krojenia
  function lyFix(d) { if (!d.layers || d.layers.fixed) return; d.layers.fixed = true; const top = W.ROLES.wierzch, c = d.layers.cut.find((x) => x.name === top); for (const pc of d.pieces) if (!d.layers.notes[pc.id]) { d.layers.notes[pc.id] = [top.toLowerCase()]; if (c) c.items.push(pc.name.charAt(0) + pc.name.slice(1).toLowerCase() + ': ' + (pc.cut || 'według opisu')); }  if (c && d.info && d.info.cut) for (const r of d.info.cut) if (!d.pieces.some((pc) => pc.name.toLowerCase() === String(r[0]).toLowerCase())) c.items.push(r[0] + ': ' + r[1]); }
  const pcName = (n) => n.charAt(0) + n.slice(1).toLowerCase();
  // elementy, które nie mieszczą się na wybranej beli albo mieszczą się z zapasem poniżej 3 cm: mówię wprost, który i o ile
  const FIT_MIN = 3;
  function fitWarnings(pcs, width) {
    const f = W.widthFit(pcs, width), out = [], cm = (v) => f1(Math.abs(v)) + ' cm', q = (n) => '„' + pcName(n) + '”';
    if (!f.fits) { for (const x of f.parts) if (x.margin < -0.01) out.push('Element ' + q(x.name) + ' nie mieści się na beli ' + width + ' cm nawet na tkaninie rozłożonej płasko. Brakuje ' + cm(x.margin) + ', więc weź szerszą tkaninę albo podziel element dodatkowym szwem.'); return out; }
    for (const x of f.foldShort) out.push('Element ' + q(x.name) + ' nie mieści się na tkaninie ' + width + ' cm złożonej na pół, brakuje ' + cm(x.margin) + '. Dlatego metraż liczę dla tkaniny rozłożonej płasko.');
    const where = f.folded ? 'na tkaninie ' + width + ' cm złożonej na pół' : 'na beli ' + width + ' cm';
    for (const x of f.parts) if (x.margin >= -0.01 && x.margin < FIT_MIN) out.push('Element ' + q(x.name) + ' mieści się ' + where + ' z zapasem tylko ' + cm(x.margin) + '. Zostaw miejsce na brzeg beli i sprawdź szerokość tkaniny przed zakupem.');
    return out;
  }
  function fabricRows(d, warn) {
    lyFix(d);
    const rows = [], m = (v) => (Math.ceil(v / 10) / 10).toFixed(1).replace('.', ',') + ' m';
    const one = (label, pcs) => {
      if (!pcs.length) return; const u = W.fabricPlan(pcs,state.fabW,state.style==='import'); if (warn) warn.push(...fitWarnings(pcs, state.fabW));
      rows.push([label, u.len == null ? 'elementy szersze niż bela' : 'około ' + m(u.len), u.len == null ? (u.wide||[]).join(', ') : u.folded ? 'tkanina złożona na pół' : 'tkanina rozłożona płasko']);
    };
    if (d.layers) for (const L of state.layers) { const rn = W.ROLES[L.role].toLowerCase(); if (L.role === 'halka') continue; one(W.ROLES[L.role], d.pieces.filter((pc) => (d.layers.notes[pc.id] || []).includes(rn))); }
    else one('Tkanina wierzchnia', d.pieces);
    return rows;
  }
  // zapas dołu z geometrii części: ten sam opis trafia na okładkę PDF i do panelu Krojenie
  function hemCover(d, want) {
    const gr = W.hemAllowance(d.pieces);
    if (!gr.length) return f1(want);
    if (gr.length === 1) return f1(gr[0].sa);
    return gr.map((g) => f1(g.sa) + ' (' + g.names.map((n) => n.toLowerCase()).join(', ') + ')').join(', ');
  }
  function hemNote(d, want) {
    return W.hemAllowance(d.pieces).filter((g) => Math.abs(g.sa - want) > 0.05).map((g) => {
      const many = g.names.length > 1, list = g.names.map((n) => '„' + pcName(n) + '”');
      return (many ? 'Elementy ' + list.slice(0, -1).join(', ') + ' i ' + list[list.length - 1] + ' mają' : 'Element ' + list[0] + ' ma') + ' na wykroju zapas dołu ' + f1(g.sa) + ' cm, a nie ' + f1(want) + ' cm. Tyle podwiń przy szyciu.';
    }).join(' ');
  }
  function renderPrint(mo) {
    const d = mo.d, box = $('selList'); box.textContent = '';
    for (const pc of d.pieces) {
      const l = document.createElement('label'), c = document.createElement('input'), sm = document.createElement('small'); l.className = 'chk'; c.type = 'checkbox'; c.checked = !state.sel[pc.id];
      c.addEventListener('change', () => { if (c.checked) delete state.sel[pc.id]; else state.sel[pc.id] = 1; if (!d.pieces.some((q) => !state.sel[q.id])) { delete state.sel[pc.id]; say('Do druku musi zostać przynajmniej jeden element.'); } persist(); draw(true); });
      sm.textContent = Math.round(pc.box.x1 - pc.box.x0) + ' × ' + Math.round(pc.box.y1 - pc.box.y0) + ' cm';
      l.append(c, pc.name.charAt(0) + pc.name.slice(1).toLowerCase(), sm); box.appendChild(l);
    }
    const dl2 = (id, rows) => { const el = $(id); el.textContent = ''; for (const r of rows) { const a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = r[0]; b.textContent = r[1]; if (r[2]) { const s2 = document.createElement('small'); s2.textContent = r[2]; b.appendChild(s2); } el.append(a, b); } };
    fabricDiagram(d);
    const fw = []; dl2('usage', fabricRows(d, fw)); dl2('notions', d.notions || []);
    $('fabWarn').textContent = fw.join(' '); $('fabWarn').hidden = !fw.length;
    { const t = hemNote(d, state.p.saDol); $('saDolNote').textContent = t; $('saDolNote').hidden = !t; }
  }
  $('paper').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { state.paper = b.dataset.pp; fillForm(); persist(); draw(true); }));
  $('fabW').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { state.fabW = +b.dataset.fw; fillForm(); persist(); draw(); }));
  $('packT').addEventListener('change', () => { state.pack = $('packT').checked; persist(); draw(true); });

  const cv = $('cv');
  cv.addEventListener('wheel', (e) => {
    e.preventDefault();
    const r = cv.getBoundingClientRect(), k = Math.exp(e.deltaY * 0.0015), nw = Math.min(900, Math.max(8, vb.w * k)), kk = nw / vb.w;
    const px = vb.x + ((e.clientX - r.left) / r.width) * vb.w, py = vb.y + ((e.clientY - r.top) / r.height) * vb.h;
    vb = { x: px - (px - vb.x) * kk, y: py - (py - vb.y) * kk, w: nw, h: vb.h * kk }; applyVb();
  }, { passive: false });
  let drag = null;
  cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, vx: vb.x, vy: vb.y }; cv.setPointerCapture(e.pointerId); cv.classList.add('drag'); });
  cv.addEventListener('pointermove', (e) => { if (!drag) return; const r = cv.getBoundingClientRect(); vb.x = drag.vx - ((e.clientX - drag.x) / r.width) * vb.w; vb.y = drag.vy - ((e.clientY - drag.y) / r.height) * vb.h; applyVb(); });
  const endDrag = () => { drag = null; cv.classList.remove('drag'); };
  cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);
  $('fitV').addEventListener('click', () => { if (state.view === '3d') { cam.yaw = 0; cam.pitch = 0.06; } draw(true); });
  $('zoom').addEventListener('input', () => {
    const z = Math.pow(2, $('zoom').value / 100);
    if (state.view === '3d') { cam.dist = fitDist / z; paint3d(); showZoom(); return; }
    const r = cv.getBoundingClientRect(), nw = r.width / (fitScale * z), k = nw / vb.w, cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2;
    vb = { x: cx - (vb.w * k) / 2, y: cy - (vb.h * k) / 2, w: nw, h: vb.h * k }; applyVb();
  });
  // panele i motyw
  const FLOW = ['modelka', 'fason', 'tkanina', 'druk', 'wydruk'];
  { // Druk jako osobny panel: wybór elementów, papier i układ; metraż, pasmanteria i lista krojenia zostają w Krojeniu
    const sec = /** @type {HTMLElement} */ (document.querySelector('[data-sec=druk]')), nw = mkEl('div'), hs = [...sec.querySelectorAll('h3')], from = hs.find((h) => h.textContent === 'Elementy do druku'), to = hs.find((h) => h.textContent === 'Ile tkaniny'); nw.dataset.sec = 'wydruk'; nw.hidden = true;
    if (from) { let n = /** @type {any} */ (from); while (n && n !== to) { const nx = n.nextElementSibling; nw.appendChild(n); n = nx; } } sec.after(nw); }
  // prawy panel: Dopasowanie i Sprawdzenie jako dwie zakładki, stale widoczne obok wykroju i podglądu
  let rt = 'fit';
  { const fitSec = /** @type {HTMLElement} */ (document.querySelector('[data-sec=wymiary]')), cb = $('card').querySelector('.body'), chk = mkEl('div'), fit = mkEl('div'), hd = $('card').querySelector('.head'), tabs = mkEl('div');
    chk.id = 'rtChk'; fit.id = 'rtFit'; while (cb.firstChild) chk.appendChild(cb.firstChild); fitSec.removeAttribute('data-sec'); fitSec.hidden = false; fit.appendChild(fitSec); cb.append(fit, chk);
    tabs.className = 'seg'; tabs.id = 'rtTab'; for (const [k, t] of [['fit', 'Dopasowanie'], ['chk', 'Sprawdzenie']]) { const b = mkEl('button'); b.dataset.rt = k; b.textContent = t; b.addEventListener('click', () => { rt = k; rtUi(); }); tabs.appendChild(b); }
    hd.querySelector('h2').replaceWith(tabs); $('cardX').hidden = true; }
  function rtUi() { { let n = $('wzFitN'); const on = state.style === 'import' && !!state.imp && !!state.imp.wz; if (on && !n) { n = mkEl('p'); n.id = 'wzFitN'; n.className = 'note'; $('rtFit').prepend(n); } if (n) { n.hidden = !on; n.textContent = wzFit || 'Ten wykrój dobieram do wymiarów modelki. Zmień modelkę albo jej wymiary, a przeliczę elementy.'; } }
    $('rtFit').hidden = rt !== 'fit'; $('rtChk').hidden = rt !== 'chk'; $('rtTab').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.rt === rt))); }
  const PT = { proj: 'Projekty', wydruk: 'Druk', druk: 'Krojenie', insp: 'Inspiracja', tkanina: 'Tkanina', fason: 'Fason', wgrane: 'Wgrane wykroje', wymiary: 'Dopasowanie', modelka: 'Modelka' };
  function cardUi() { const none = state.style === 'pusty' || state.panel === 'proj'; state.card = true; $('card').toggleAttribute('hidden', none); $('cardBtn').hidden = true; rtUi(); }
  // poziom aplikacji: Projekty (pulpit), Katalog fasonów i Modelki z górnego paska oraz Ze zdjęcia to strony na cały ekran, nie panele obok wykroju
  const PAGES = ['fason', 'modelka', 'insp'];
  function appbarUi() {
    const pg = PAGES.includes(state.panel) ? state.panel : '', home = !$('home').hidden;
    if (pg) document.body.dataset.page = pg; else delete document.body.dataset.page;
    document.querySelectorAll('#appbar [data-go]').forEach((b) => b.setAttribute('aria-pressed', String(home ? b.dataset.go === 'proj' : b.dataset.go === pg)));
  }
  function layoutUi() {
    const refOff = state.ref ? ['fason', 'wgrane', 'wymiary', 'druk'] : []; if (refOff.includes(state.panel)) state.panel = '';
    document.querySelectorAll('nav [data-panel]').forEach((b) => (/** @type {HTMLElement} */ (b).hidden = refOff.includes(/** @type {HTMLElement} */ (b).dataset.panel)));
    $('panel').toggleAttribute('hidden', !state.panel); document.body.dataset.panel = state.panel || ''; // w Projektach widać samą listę, bez wykroju i podglądu
    if (state.panel === 'wymiary') state.panel = ''; if (state.panel && !PT[state.panel]) state.panel = 'druk'; // starsze zapisy: Warstwy i Zapasy na szwy są teraz w jednym panelu
    if (state.panel) { $('panelT').textContent = ({ fason: 'Katalog fasonów', modelka: 'Modelki', insp: 'Ze zdjęcia' })[state.panel] || PT[state.panel]; document.querySelectorAll('[data-sec]').forEach((el) => (el.hidden = el.dataset.sec !== state.panel)); }
    document.querySelectorAll('nav [data-panel]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.panel === state.panel));
    { const fl = FLOW.filter((x) => !refOff.includes(x)), k = fl.indexOf(state.panel), nx = state.panel === 'wgrane' ? 'tkanina' : k >= 0 && k < fl.length - 1 ? fl[k + 1] : null; $('panelF').hidden = !nx; $('next').textContent = nx ? 'Dalej: ' + PT[nx].toLowerCase() : ''; $('next').dataset.to = nx || ''; }
    cardUi();
    const ins = insets(), gl0 = ins.l > 12 ? ins.l - 12 : 0, gr0 = ins.r > 12 ? ins.r - 12 : 0; $('gl').style.left = gl0 + 'px'; $('gl').style.width = 'calc(100% - ' + (gl0 + gr0) + 'px)';
    $('mini').style.left = ins.l + 'px';

    document.documentElement.dataset.theme = state.theme === 'dark' ? 'dark' : 'light';
    appbarUi(); tabsUi();
  }
  function goPanel(id) { if (id === 'proj') { homeShow(true); return; } if (id && !$('home').hidden) $('home').hidden = true; state.panel = id; if (id === 'tkanina' && state.view !== '3d') { layoutUi(); setView('3d'); return; } if (id === 'druk' && state.view !== '2d') { layoutUi(); setView('2d'); return; } layoutUi(); persist(true); draw(true); }
  document.querySelectorAll('#appbar [data-go]').forEach((b) => b.addEventListener('click', () => goPanel(b.dataset.go)));
  document.querySelectorAll('nav [data-panel]').forEach((b) => b.addEventListener('click', () => goPanel(state.panel === b.dataset.panel && $('home').hidden ? null : b.dataset.panel)));
  $('next').addEventListener('click', () => { if ($('next').dataset.to) { goPanel($('next').dataset.to); document.querySelector('#panel .body').scrollTop = 0; } });
  $('views').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { cam.yaw = +b.dataset.yaw; cam.pitch = 0.06; paint3d(); }));
  $('panelX').addEventListener('click', () => { state.panel = null; layoutUi(); persist(); draw(true); });
  $('cardX').addEventListener('click', () => { state.card = false; layoutUi(); persist(); draw(true); });
  $('cardBtn').addEventListener('click', () => { state.card = true; layoutUi(); persist(); draw(true); });
  $('theme').addEventListener('click', () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; layoutUi(); persist(); });
  window.addEventListener('resize', () => draw(true));

