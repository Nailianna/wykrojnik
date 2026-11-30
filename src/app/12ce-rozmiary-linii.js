  const strokeKey=p=>[p.c||'0,0,0',p.ds||'',Math.round(100*(p.w||0))/100].join('|');
  let strokeSrc=null;
  function strokeForm(){
    const data=impCache[state.proj],box=$('strokeBox');
    box.hidden=!data||data.raster||!!data.sizes?.length&&!data.strokeMap;
    if(box.hidden||!box.open||data===strokeSrc)return;strokeSrc=data;
    const rows=$('strokeRows');rows.replaceChildren();
    const counts=new Map();for(const p of data.paths){const k=strokeKey(p);counts.set(k,(counts.get(k)||0)+1);}
    for(const [k,n] of counts){
      const [rgb,dash,w]=k.split('|'),row=mkEl('label');row.className='f2';
      const sample=mkEl('span');sample.textContent=(dash?'Kreski '+dash:'Ciągła')+' · '+w+' · '+n+' linii';sample.style.borderBottom='3px '+(dash?'dashed':'solid')+' rgb('+rgb+')';
      const inp=mkEl('input');inp.placeholder='Rozmiar z legendy';inp.maxLength=30;inp.dataset.stroke=k;inp.value=data.strokeMap?.[k]||'';row.append(sample,inp);rows.append(row);
    }
  }
  $('strokeBox').ontoggle=strokeForm;
  $('strokeSave').onclick=async()=>{
    const data=impCache[state.proj];if(!data)return;
    const map=Object.fromEntries(Array.from($('strokeRows').querySelectorAll('input')).map((node)=>{const q=/** @type {HTMLInputElement} */(node);return [q.dataset.stroke,q.value.trim()];}));
    const sizes=Array.from(new Set(Object.values(map).filter(Boolean)));
    if(!sizes.length){say('Wpisz rozmiar przy przynajmniej jednym rodzaju linii.');return;}
    const cand={...data,strokeMap:map,sizes,paths:data.paths.map(p=>({...p,l:map[strokeKey(p)]||null}))};
    const size=sizes.includes(state.imp.size)?state.imp.size:sizes[0],pcs=anApply(window.PatImport.pick(cand,size),state.imp.an);
    if(!pcs.length){say('Z wybranych linii nie powstał żaden kontur. Sprawdź legendę.');return;}
    state.imp={...state.imp,sizes,size,pieces:pcs};state.sel={};storeSource(state.proj,cand);impAdjC=null;impSewC=null;
    impFill();persist();draw(true);
  };
