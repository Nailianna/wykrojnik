  // ---------- pulpit: projekty w toku i gotowe, modelki, ostatnie inspiracje ----------
  function hashStr(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; }
  function snapKeyOld(sn) { const o = Object.assign({}, sn); delete o.printImg; return hashStr(JSON.stringify(o)); }
  function snapKey(sn) { const o = Object.assign({}, sn); delete o.printImg; const mo = state.profiles.find((x) => x.id === sn.active); o.model = mo ? [mo.og, mo.ot, mo.ob, mo.wb, mo.wzrost, mo.opx, mo.adv] : null; return hashStr(JSON.stringify(o)); }
  const projDone = (pr) => !!pr.exported && (pr.expV === 2 ? pr.expKey === snapKey(pr.snap) : pr.expKey === snapKeyOld(pr.snap));
  function ago(ts) { const d = Math.floor((Date.now() - (ts || 0)) / 86400000); return !ts ? '' : d <= 0 ? 'dzisiaj' : d === 1 ? 'wczoraj' : d < 14 ? d + ' dni temu' : new Date(ts).toLocaleDateString('pl-PL'); }
  function projThumb(sn) {
    try {
      const mo = state.profiles.find((x) => x.id === sn.active) || state.profiles[0], sid = W.STYLES.some((s) => s.id === sn.style) ? sn.style : 'sk_prosta';
      if (sn.style === 'pusty') return null;
      const d = sn.style === 'import' && sn.imp ? impDraft(sn.imp, mo) : W.draft(mo, Object.assign({}, DEF_P, sn.p, { fac: 'brak', layers: null, extras: [] }), sid), lay = W.layout(d.pieces, 3); let dd = '';
      for (const q of lay.prims) if (q.t === 'poly' && q.s === 'cut') dd += 'M' + q.pts.map((a) => a[0].toFixed(1) + ' ' + a[1].toFixed(1)).join('L') + 'Z';
      const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), pa = document.createElementNS(NS, 'path'); svg.setAttribute('viewBox', '0 0 ' + lay.w.toFixed(1) + ' ' + lay.h.toFixed(1)); svg.setAttribute('aria-hidden', 'true'); pa.setAttribute('d', dd); svg.append(pa);
      return { svg, title: d.title, model: mo.name || 'Bez imienia' };
    } catch (e) { return null; }
  }
  // instalacja: przycisk na pulpicie, gdy da się zainstalować, a w pozostałych przypadkach zdanie, skąd to zrobić
  let instState = '';
  function instFill() {
    const ok = instState === 'available'; $('hInst').hidden = !ok;
    $('hInstNote').hidden = ok || instState === 'installed' || !instState; $('hInstNote').textContent = 'Żeby zainstalować Wykrojnik jako aplikację, otwórz go w aplikacji Claude na komputerze.';
  }
  function homeFill() {
    instFill();
    $('hFoot').textContent = 'Wykrojnik ' + BUILD.v + ' (build ' + BUILD.n + '), ' + BUILD.date;
    const el = (tag, txt, cls) => { const e = document.createElement(tag); if (txt != null) e.textContent = txt; if (cls) e.className = cls; return e; };
    const all = state.projects.filter((x) => !x.tmp).sort((a, b) => (b.updated || 0) - (a.updated || 0)), last = all.find((x) => x.id === state.proj) || all[0] || null;
    const list = all.filter((x) => x !== last), done = list.filter(pr=>pr.exported).sort((a,b)=>b.exported-a.exported), open = list.filter(pr=>!pr.exported);
    const card = (pr) => {
      const w = el('div', null, 'hcard'), b = el('button', null, 'hgo'), th = el('div', null, 'hth'), body = el('div', null, 'hb'), t = projThumb(pr.snap);
      const ill = pr.snap && pr.snap.style === 'import' ? illGet(pr.id) : null; // wgrany wykrój: ilustracja z instrukcji, jeśli jest
      if (ill) { const im = document.createElement('img'); im.src = ill.url; im.alt = ''; im.className = 'hill'; th.append(im); }
      else { if (t && pr.thumb && pr.thumbKey === pr.key && String(pr.thumb).indexOf('data:image/') === 0) { const im = document.createElement('img'); im.src = pr.thumb; im.alt = ''; th.append(im); }
      if (t) th.append(t.svg); }
      body.append(el('b', pr.name || 'Bez nazwy'), el('small', t ? t.title + ' · ' + t.model : ''), el('small', projDone(pr) ? 'PDF zapisany ' + ago(pr.exported) : 'Zmieniany ' + ago(pr.updated)));
      body.append(projDone(pr) ? el('span', 'PDF zapisany', 'hchip ok') : pr.exported ? el('span', 'Zmieniony po zapisie PDF', 'hchip ch') : el('span', 'W toku', 'hchip'));
      b.append(th, body); b.addEventListener('click', () => { if (pr.id !== state.proj) openProj(pr.id); homeShow(false); }); w.append(b);
      if(pr.localPdf){const pdf=el('button','Pobierz PDF');pdf.onclick=()=>reprint(pr);w.append(pdf);}
      {
        const x = el('button', 'Usuń', 'hdel');
        x.addEventListener('click', () => { if (!x.classList.contains('sure')) { x.classList.add('sure'); x.textContent = 'Na pewno usunąć?'; setTimeout(() => { x.classList.remove('sure'); x.textContent = 'Usuń'; }, 3000); return; } delProj(pr.id); });
        w.append(x);
      }
      return w;
    };
    { // Ostatnio otwarty: duża karta z obrazem, nazwą, rozmiarem i wzrostem modelki
      const box = $('hLast'); box.textContent = ''; $('hLastS').hidden = !last;
      if (last) {
        const c = card(last), th = c.querySelector('.hth'), hb = c.querySelector('.hb'), mo = state.profiles.find((x) => x.id === last.snap.active) || state.profiles[0];
        const size = last.snap.style === 'import' && last.snap.imp && last.snap.imp.size ? 'Rozmiar ' + last.snap.imp.size : mo && mo.std ? 'EU ' + String(mo.id).replace('std', '') : (mo && mo.name) || '';
        const wrap = el('div', null, 'hlast'), body = el('div', null, 'hb'), go = el('button', 'Wznów pracę', 'primary');
        go.addEventListener('click', () => { if (last.id !== state.proj) openProj(last.id); homeShow(false); });
        body.append(el('b', last.name || 'Bez nazwy'), el('small', [size, mo && mo.wzrost ? Math.round(mo.wzrost) + ' cm' : ''].filter(Boolean).join(' · ')), el('small', hb ? hb.querySelectorAll('small')[0].textContent : ''), go);
        if (th) { th.addEventListener('click', () => go.click()); wrap.append(th); } wrap.append(body); box.append(wrap);
      }
    }
    $('hOpen').textContent = ''; open.forEach((pr) => $('hOpen').append(card(pr))); $('hOpenS').hidden = false; $('hEmpty').hidden = open.length > 0 || !!last; $('hOpenS').hidden = !open.length && !!last;
    $('hDone').textContent = ''; done.forEach((pr) => $('hDone').append(card(pr))); $('hDoneS').hidden = !done.length;
    if (!HOME_MORE) return; // pulpit pokazuje tylko projekty; modelki są w swoim panelu, inspiracje wrócą razem z funkcją
    $('hMod').textContent = ''; for (const mo of state.profiles) { const b = el('button'); b.append(el('b', mo.name || 'Bez imienia'), el('small', [mo.og, mo.ot, mo.ob].map((v) => f1(v)).join(' / ') + (mo.wzrost ? ' · ' + Math.round(mo.wzrost) + ' cm' : ''))); b.addEventListener('click', () => { state.active = mo.id; fillForm(); persist(); homeShow(false); goPanel('modelka'); }); $('hMod').append(b); }
    $('hIn').textContent = ''; const hi = (state.inspH || []).filter(inspOk).slice(0, 5);
    if (!hi.length) $('hIn').append(el('p', 'Tu pojawią się zdjęcia, z których dobierałaś wykrój.', 'hempty'));
    for (const e of hi) { const b = el('button'), im = document.createElement('img'); im.src = e.img; im.alt = ''; b.setAttribute('aria-label', 'Nowy projekt z tej inspiracji'); b.title = 'Nowy projekt z tej inspiracji'; b.append(im); b.addEventListener('click', () => newFromInsp(e)); $('hIn').append(b); }
  }
  function delProj(id) {
    const wasCur = id === state.proj; state.projects = state.projects.filter((x) => x.id !== id); refDrop(id); illDrop(id);
    if (!state.projects.length) { // usunięty ostatni projekt: zostaje niewidoczny, pusty szkic, a pulpit pokazuje pusty stan
      const sn = freshLook(snap()); sn.style = 'pusty'; sn.imp = null; sn.ref = null; sn.p = JSON.parse(JSON.stringify(DEF_P)); sn.layers = [{ role: 'wierzch' }]; sn.sel = {}; const nid = 'j' + Date.now(); state.projects = [{ id: nid, name: 'Nowy projekt', updated: Date.now(), snap: sn, tmp: true }]; state.proj = nid; loadSnap(sn); histReset(); fillForm(); persist(true); draw(true); homeShow(true); homeFill(); return; }
    if (wasCur) { state.proj = state.projects[state.projects.length - 1].id; loadSnap(projCur().snap); histReset(); fillForm(); persist(true); draw(true); } else { persist(true); fillProj(); }
    homeFill();
  }
  // miniatura projektu: zdjęcie podglądu 3D z ustalonego kąta, robione chwilę po ostatniej zmianie i przy wyjściu na pulpit
  let shotT = 0, shotN = 0;
  function shotPlan() { clearTimeout(shotT); shotN = 0; shotT = setTimeout(() => projShot(false), 2500); }
  function projShot(now) {
    const pr = projCur(); if (!pr || !g3 || state.view !== '3d' || state.style === 'pusty' || !$('home').hidden) return;
    if (pr.thumb && pr.thumbKey === pr.key) return;
    if (!now && g3.top && !g3.top.ready && !g3.top.fail && shotN++ < 8) { shotT = setTimeout(() => projShot(false), 1500); return; } // tkanina jeszcze się układa
    try {
      const keep = Object.assign({}, cam); Object.assign(cam, { yaw: 0.45, pitch: 0.1 }); paint3d();
      const src = g3.canvas, c = document.createElement('canvas'); c.width = 200; c.height = 264;
      const sw = Math.min(src.width, (src.height * c.width) / c.height), sx = (src.width - sw) / 2;
      c.getContext('2d').drawImage(src, sx, 0, sw, src.height, 0, 0, c.width, c.height);
      Object.assign(cam, keep); paint3d();
      pr.thumb = c.toDataURL('image/webp', 0.82); pr.thumbKey = pr.key; persist(true);
    } catch (e) {}
  }
  function homeShow(on) { if (on && $('home').hidden) projShot(true); if (on && PAGES.includes(state.panel)) { state.panel = ''; layoutUi(); } $('home').hidden = !on; if (on) { homeFill(); $('home').scrollTop = 0; } appbarUi(); uiMark(); }
  function newFromInsp(e) {
    const sn = freshLook(snap()); sn.style = 'pusty'; sn.imp = null; sn.p = JSON.parse(JSON.stringify(DEF_P)); sn.layers = [{ role: 'wierzch' }]; sn.sel = {};
    homeShow(false); addProj('Projekt z inspiracji', sn); goPanel('insp'); if (e) inspOpen(e); else { $('inRes').textContent = ''; $('inMoreBox').hidden = true; }
  }
  $('hNew').addEventListener('click', () => { homeShow(false); newProj(); if (state.view !== '3d') setView('3d'); goPanel('fason'); draw(true); });
  $('hInsp').addEventListener('click', () => newFromInsp(null));
  $('prHome').addEventListener('click', () => homeShow(true));
  $('hBk').addEventListener('click', () => $('bkIn').click());
  $('prSave').addEventListener('click', () => { const pr = projCur(); if (pr) pr.tmp = false; persist(true); fillProj(); say(saveBad ? 'Nie udało się zapisać projektu.' : 'Zapisałam projekt „' + (projCur().name || 'Bez nazwy') + '”.'); });
  // ekran startowy: znika po niecałych trzech sekundach albo po kliknięciu
  (function () {
    const sp = $('splash'); if (!sp) return; const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const out = () => { if (sp.classList.contains('out')) return; sp.classList.add('out'); setTimeout(() => { const v = $('spV'); if (v) { try { v.pause(); } catch (e) {} } sp.remove(); }, 700); };
    sp.addEventListener('pointerdown', out); document.addEventListener('keydown', out, { once: true }); setTimeout(out, calm ? 900 : 2900);
    const v = $('spV'); if (v && v.play) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); }
  })();

