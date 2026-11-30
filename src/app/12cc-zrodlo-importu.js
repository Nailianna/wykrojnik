  const restoringSources=new Set(),attemptedSources=new Set();
  let sourceDB;
  function openSources(){
    if(!sourceDB)sourceDB=new Promise((ok,fail)=>{
      const r=indexedDB.open('wykrojnik-zrodla',3);
      r.onupgradeneeded=()=>{for(const name of ['arkusze','wydruki','ilustracje'])if(!r.result.objectStoreNames.contains(name))r.result.createObjectStore(name);};
      // inna karta ze starszą wersją trzyma bazę otwartą i blokuje jej aktualizację: mówię to wprost, a zapis rusza sam, gdy tamta karta się zamknie
      r.onblocked=()=>{$('dbWarn').hidden=false;};
      r.onsuccess=()=>{const db=r.result;$('dbWarn').hidden=true;
        db.onversionchange=()=>{db.close();sourceDB=null;say('Wykrojnik otworzył się w nowszej wersji w innej karcie. Odśwież tę kartę, zanim zapiszesz kolejny arkusz.',true);};
        ok(db);};
      r.onerror=()=>{$('dbWarn').hidden=true;sourceDB=null;fail(r.error);};
    });
    return sourceDB;
  }
  async function storeSource(id,data){
    impCache[id]=data;attemptedSources.delete(id);
    try{
      const db=await openSources();
      await new Promise((ok,fail)=>{const tx=db.transaction('arkusze','readwrite');tx.objectStore('arkusze').put(data,id);tx.oncomplete=()=>ok(undefined);tx.onerror=()=>fail(tx.error);tx.onabort=()=>fail(tx.error);});
    }catch(e){say('Wybrany rozmiar jest w projekcie. Do ponownego wyboru rozmiaru po zamknięciu będzie potrzebny arkusz.',true);}
  }
  async function restoreSource(id){
    if(!id||impCache[id]||attemptedSources.has(id)||restoringSources.has(id))return;
    restoringSources.add(id);
    try{
      const db=await openSources(),data=await new Promise((ok,fail)=>{const r=db.transaction('arkusze').objectStore('arkusze').get(id);r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error);});
      if(data){await anLoadLib();if(window.PatImport)impCache[id]=data;}
    }catch(e){}finally{attemptedSources.add(id);restoringSources.delete(id);if(state.proj===id&&state.style==='import')impFill();}
  }
  let seamMemo=null;
  function withCorrections(imp){
    const cfg=state.p?.seamEdits?.[imp.size||'single'];
    if(!cfg||imp!==state.imp)return imp;
    if(seamMemo?.src===imp&&seamMemo.cfg===cfg)return seamMemo.value;
    const base=imp.an||{},center=base.srodek||{p:[],t:[]};
    const an={...base,szwy:cfg.seams||base.szwy||[],srodek:{p:cfg.p||center.p||[],t:cfg.t||center.t||[]}};
    const val={...imp,an,grade:cfg.grade};seamMemo={src:imp,cfg,value:val};return val;
  }
  let shownEdges=[],edgeOwner=null;
  function seamEditor(){
    if(!$('seamBox').open||state.style!=='import'||!state.imp)return;
    const imp=state.imp;if(edgeOwner!==imp){
      edgeOwner=imp;shownEdges=plAll(imp.pieces);const parts=imp.pieces;
      for(const id of ['seamA','seamB']){
        const sel=$(id);sel.replaceChildren();
        shownEdges.forEach((e,i)=>{const o=mkEl('option');o.value=String(i);o.textContent=parts[e.pi].name+' · '+e.id+' · '+f1(e.len)+' cm';sel.append(o);});
      }
      if(shownEdges.length>1)$('seamB').selectedIndex=1;
    }
    const effective=withCorrections(imp),seams=effective.an?.szwy||[],list=$('seamList');list.replaceChildren();
    const draw=(el,e)=>{
      el.replaceChildren();if(!e)return;
      const part=imp.pieces[e.pi],b=part.box;
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox',[b.x0-3,b.y0-3,b.x1-b.x0+6,b.y1-b.y0+6].join(' '));svg.setAttribute('width','100%');svg.setAttribute('height','100');
      for(const [pts,color] of [[swRing(part)?.pts,'#737f81'],[e.pts,'#cb5238']]){
        if(!pts)continue;const path=document.createElementNS('http://www.w3.org/2000/svg','polyline');path.setAttribute('points',pts.map(p=>p.join(',')).join(' '));path.setAttribute('fill','none');path.setAttribute('stroke',color);path.setAttribute('stroke-width',color==='#cb5238'?'2':'0.7');svg.append(path);
      }
      el.append(svg);
    };
    draw($('edgePictureA'),shownEdges[Number($('seamA').value)]);draw($('edgePictureB'),shownEdges[Number($('seamB').value)]);
    const name=r=>{const e=plNear(shownEdges,r.at||r);return e?imp.pieces[e.pi].name+' '+e.id:'?';};
    seams.forEach((pair,i)=>{const row=mkEl('div'),btn=mkEl('button');btn.type='button';btn.textContent='Usuń';btn.onclick=()=>saveSeamEdit({seams:seams.filter((_,j)=>j!==i)});row.append(pair.a.map(name).join(' + ')+' ↔ '+pair.b.map(name).join(' + ')+' ',btn);list.append(row);});
    for(const [key,title] of [['p','Środek przodu'],['t','Środek tyłu']]){const refs=effective.an?.srodek?.[key]||[];const row=mkEl('p');row.textContent=title+' · '+(refs.map(name).join(', ')||'do wskazania');list.append(row);}
  }
  function saveSeamEdit(delta){
    histPush(true);const key=state.imp.size||'single',all=state.p.seamEdits||{};
    state.p.seamEdits={...all,[key]:{...all[key],...delta}};impAdjC=null;impSewC=null;
    persist();histPush(true);seamEditor();draw(true);
  }
  $('seamBox').ontoggle=seamEditor;$('seamA').onchange=seamEditor;$('seamB').onchange=seamEditor;
  $('seamAdd').onclick=()=>{const a=shownEdges[Number($('seamA').value)],b=shownEdges[Number($('seamB').value)];if(!a||!b||a===b){say('Wybierz dwie różne krawędzie.');return;}
    const pairs=withCorrections(state.imp).an?.szwy||[];saveSeamEdit({seams:[...pairs,{a:[{at:a.mid,i:1}],b:[{at:b.mid,i:1}],g:$('seamGather').checked}]});};
  for(const k of ['p','t'])$('seam-'+k).onclick=()=>{const a=shownEdges[Number($('seamA').value)];if(a)saveSeamEdit({[k]:[{at:a.mid,i:1}]});};
  function manualGrade(imp,m){
    const fit=imp.grade;if(!fit)return null;
    const raw=imp.pieces;
    if(fit.mode==='source')return {pieces:raw,body:null,sleeve:null,fn:{}};
    if(fit.mode!=='custom')return null;
    const pieces=raw.slice(),fn={},rows=[];
    for(const [i,original] of raw.entries()){
      const rules=(fit.rules||[]).filter(r=>r.part===original.id);
      if(!rules.length)continue;
      let current=original,transforms=[];
      for(const r of rules){
        const target=m[r.measure]??W.full(m)[r.measure];
        if(!Number.isFinite(target))continue;
        const dx=r.axis==='x',b=current.box,L=dx?b.x1-b.x0:b.y1-b.y0;
        const ax={o:[b.x0,b.y0],dir:dx?[1,0]:[0,1],cut:L*r.at,room:L*(1-r.at)};
        const delta=Math.max(-ax.room+.2,(target-r.source)*r.share);
        if(Math.abs(delta)<.001)continue;
        current=swStretch(current,ax,delta);transforms.push(swMove(ax,delta));rows.push([original.name+' · '+(dx?'szerokość':'długość'),delta,null]);
      }
      pieces[i]=current;fn[i]=(x,y)=>transforms.reduce((pt,move)=>move(pt[0],pt[1]),[x,y]);
    }
    return {pieces,body:null,sleeve:null,fn,gradeRows:rows};
  }
  function gradeForm(){
    if(!$('gradeBox').open||!state.imp||state.style!=='import')return;
    const key=state.imp.size||'single',cfg=state.p.seamEdits?.[key]?.grade||{};
    $('gradeMode').value=cfg.mode||'auto';$('gradeFields').hidden=cfg.mode!=='custom';
    const sel=$('gradePart'),was=sel.value;sel.replaceChildren();
    for(const p of state.imp.pieces){const o=mkEl('option');o.textContent=p.name;o.value=p.id;sel.append(o);}
    if(state.imp.pieces.some(p=>p.id===was))sel.value=was;
    const box=$('gradeRules');box.replaceChildren();
    (cfg.rules||[]).forEach((r,i)=>{const row=mkEl('div'),b=mkEl('button');b.textContent='Usuń';b.onclick=()=>{saveSeamEdit({grade:{...cfg,rules:cfg.rules.filter((_,j)=>j!==i)}});gradeForm();};
      const label=state.imp.pieces.find(p=>p.id===r.part)?.name||r.part;row.append(label+' · '+r.measure+' · baza '+r.source+' cm × '+r.share+' ',b);box.append(row);});
  }
  $('gradeBox').ontoggle=gradeForm;
  $('gradeMode').onchange=()=>{const key=state.imp.size||'single',g=state.p.seamEdits?.[key]?.grade||{};saveSeamEdit({grade:{...g,mode:$('gradeMode').value}});gradeForm();};
  $('gradeAdd').onclick=()=>{
    const key=state.imp.size||'single',g=state.p.seamEdits?.[key]?.grade||{};
    for(const id of ['gradeBase','gradeShare','gradeAt'])if(!$(id).value||!$(id).checkValidity()){$(id).reportValidity();return;}
    const r={part:$('gradePart').value,measure:$('gradeMeasure').value,source:+$('gradeBase').value,share:+$('gradeShare').value,at:+$('gradeAt').value/100,axis:$('gradeAxis').value};
    saveSeamEdit({grade:{mode:'custom',rules:[...(g.rules||[]),r]}});gradeForm();
  };

  async function lastPdf(id,value=null){
    const db=await openSources();
    return await new Promise((ok,fail)=>{
      const tx=db.transaction('wydruki',value?'readwrite':'readonly'),store=tx.objectStore('wydruki');
      const r=value?store.put(value,id):store.get(id);
      tx.oncomplete=()=>ok(r.result);tx.onerror=()=>fail(tx.error);tx.onabort=()=>fail(tx.error);
    });
  }
  async function reprint(pr){
    try{const doc=await lastPdf(pr.id);if(!doc){say('W tej przeglądarce brakuje kopii ostatniego PDF.');return;}
      await saveFile(doc.name,new Uint8Array(doc.buf),'application/pdf',true,'Zapisano kopię wydruku.','Pobrano kopię wydruku.');
    }catch(e){say('Nie udało się odczytać ostatniego pliku PDF.');}
  }

  // ilustracja gotowego ubrania z instrukcji: ta strona, którą analiza już obejrzała; zostaje tylko w tej przeglądarce, przy projekcie, jak arkusz
  const illCache={};
  async function illStore(id,ill){
    if(!id||!ill||!ill.blob)return;
    try{
      const db=await openSources();
      await new Promise((ok,fail)=>{const tx=db.transaction('ilustracje','readwrite');tx.objectStore('ilustracje').put({blob:ill.blob,src:ill.src||''},id);tx.oncomplete=()=>ok(undefined);tx.onerror=()=>fail(tx.error);tx.onabort=()=>fail(tx.error);});
      illCache[id]={url:URL.createObjectURL(ill.blob),src:ill.src||''};
    }catch(e){illCache[id]=null;}
  }
  /** adres obrazu albo null; undefined znaczy, że jeszcze go szukam, a po odczycie odświeżam panel i pulpit */
  function illGet(id){
    if(!id)return null;if(id in illCache)return illCache[id];
    illCache[id]=undefined;
    openSources().then((db)=>new Promise((ok,fail)=>{const r=db.transaction('ilustracje').objectStore('ilustracje').get(id);r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error);}))
      .then((v)=>{illCache[id]=v&&v.blob?{url:URL.createObjectURL(v.blob),src:v.src||''}:null;},()=>{illCache[id]=null;})
      .then(()=>{if(illCache[id]){refUi();if(!$('home').hidden)homeFill();}});
    return undefined;
  }
  function illDrop(id){const c=illCache[id];if(c&&c.url)URL.revokeObjectURL(c.url);delete illCache[id];openSources().then((db)=>{db.transaction('ilustracje','readwrite').objectStore('ilustracje').delete(id);}).catch(()=>{});}
  // sekcja Referencja w Przymiarce: tylko dla wczytanego wykroju, który ma taki obraz
  function refUi(){
    const box=$('rtRef');if(!box)return;
    const c=state.style==='import'?illGet(state.proj):null;
    box.hidden=!c;if(!c)return;
    if($('refImg').getAttribute('src')!==c.url)$('refImg').src=c.url;
    const m=/^([a-z]+)(?:-\d+)?:(\d+)$/.exec(c.src||'');
    $('refN').textContent=m&&m[1]==='instrukcja'?'Ilustracja ze strony '+m[2]+' instrukcji.':m&&m[1]==='ilustracja'?'Zdjęcie albo rysunek ubrania, które dodałaś do wykroju.':'Ilustracja z plików wykroju.';
  }
