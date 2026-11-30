  function studioForm(){
    const host=$('studioOptions'),id=state.style;
    host.replaceChildren();
    if(!W.catalog.some(x=>x.id===id))return;
    const c=state.p.studio||{}, dress=id==='su_polkole',corset=id.startsWith('go_');
    function control(k,title,options,value,min=0,max=0,step=1){
      const row=mkEl('label');row.className='f2';
      const name=mkEl('span');name.textContent=title;
      const input=mkEl(options?'select':'input');input.id='studio-'+k;
      if(options)for(const [key,label] of options){const o=mkEl('option');o.value=key;o.textContent=label;input.append(o);}
      else {input.type='number';input.min=min;input.max=max;input.step=step;}
      input.value=c[k]??value;
      input.addEventListener('change',()=>{
        if(!options&&(!input.value||!input.checkValidity())){input.reportValidity();return;}
        const v=options?input.value:Number(input.value);
        state.p.studio={...(state.p.studio||{}),[k]:v};
        if(k==='upper'){
          state.p.gora=v==='straps'?'bez':'ramiona';state.p.ram=v==='straps'?'cienkie':'brak';state.p.kop=v==='wrap';
          if(v==='straps')state.p.rek='brak';
          if(['over','under'].includes(v)&&state.p.studio.lower==='zakl')state.p.studio.lower='polkole';
        }
        persist();fillForm();draw(true);
      });
      row.append(name,input);host.append(row);
    }
    if(dress)control('upper','Góra sukienki',[['woven','Bluzka z zaszewkami'],['straps','Top na cienkich ramiączkach'],['wrap','Kopertowa'],['over','Gorset overbust'],['under','Gorset underbust']],'woven');
    if(corset||dress){
      const hem=[['polkole','Półkole'],['kolo','Koło'],['kolo2','Dwa pełne koła']];
      if(dress&&!['over','under'].includes(c.upper))hem.push(['zakl','Zakładki']);
      if(corset)hem.unshift(['','Sam gorset']);
      control('lower','Doszywana spódnica',hem,dress?'polkole':'');
      if(corset&&c.lower)control('skirtLength','Długość spódnicy (cm)',null,60,20,160);
    }
    if(!corset||c.lower)control('pocket','Kieszenie',[['brak','Bez kieszeni'],['boczna','W szwie bocznym'],['naszywana','Naszywane'],['skosna','Skośne'],['wypustka','Z wypustką'],['kangurka','Kangurka']],'brak');
    if(id==='to_ramiaczka'||(dress&&c.upper==='straps')){control('strapShift','Przesunięcie mocowania na stronę (cm)',null,0,-4,4,.5);control('strapExtra','Korekta długości ramiączka (cm)',null,0,-8,10,.5);}
    if(id==='sk_pleat'){
      control('pleats','Zakładki na ćwiartkę',null,3,1,8);control('depth','Głębokość zakładki (cm)',null,2.5,1,8,.5);
      control('foldKind','Układ zakładek',[['parallel','Jednostronne'],['box','Kontrafałdy']],'parallel');
    }
    if(id.startsWith('sp_')){
      control('rise','Wysokość siedzenia (cm)',null,Math.round(.24*cur().ob+3),15,45,.5);
      control('ankle','Obwód dołu nogawki (cm)',null,({sp_slim:33,sp_wide:58,sp_knit:21,sp_short:54})[id]||44,14,110,.5);
      if(id==='sp_short')control('tuck','Zakładka z przodu',[['','Bez zakładki'],['on','Z zakładką']],'');
    }
    if((id.startsWith('sk_')&&id!=='sk_wrap')||id.startsWith('sp_'))control('finish','Wykończenie talii',[['','Według fasonu'],['sewn','Pasek wszywany'],['facing','Odszycie modelowane'],['elastic','Tunel na gumę'],['tie','Wiązany pasek']],'');
    if(['to_klasyczny','su_shift','su_dopasowana','su_trapez'].includes(id))control('closure','Zapięcie',[['','Według fasonu'],['invisible','Zamek kryty z przodu'],['zip','Zamek rozdzielczy z przodu'],['buttons','Guziki na listwie'],['snaps','Napy na listwie']],'');
    if(id==='to_hood')control('zip','Zapięcie bluzy',[['','Przez głowę'],['on','Zamek rozdzielczy']],'');
    if((id.startsWith('to_')||id.startsWith('su_'))&&!(dress&&['straps','under','over'].includes(c.upper))&&!['to_ramiaczka','to_bokserka'].includes(id)){
      if(!['to_raglan','to_jacket'].includes(id))control('sleeve','Konstrukcja rękawa',[['','Według fasonu'],['raglan','Raglan z panelami ramienia'],['bell','Rękaw dzwonowy']],'');
      if(id!=='to_hood')control('collar','Dodatkowe wykończenie szyi',[['','Według fasonu'],['golf','Golf z dzianiny'],['hood','Kaptur']],'');
    }
  }
  function setupSample(){
    let request=0,file=null,page=1,owner=null;
    const cv=$('sampleCanvas'),sel=$('sampleFile'),note=$('sampleNote'),palette=$('sampleSwatches');
    const rgb=arr=>'#'+arr.map(n=>Math.round(n).toString(16).padStart(2,'0')).join('');
    function apply(hex,xy=null){
      if(!file||owner!==state.proj)return;
      const target=$('sampleTargetRow').hidden?'main':$('sampleTarget').value;
      const src={source:file.name+(/\.pdf$/i.test(file.name)?' · str. '+page:''),color:hex,position:xy,page};
      if(target==='lower')state.p.studio={...state.p.studio,skirtLook:{...state.p.studio?.skirtLook,on:true,color:hex,sample:src}};
      else{state.color=hex;state.fabricSample=src;}
      persist();fillFabricPanel();draw(true);
    }
    function close(){request++;sel.value='';file=null;owner=null;cv.hidden=true;palette.replaceChildren();$('samplePageRow').hidden=true;}
    async function render(){
      const token=++request,f=file;
      cv.hidden=true;palette.replaceChildren();if(!f)return;
      const isPdf=/\.pdf$/i.test(f.name)||f.type==='application/pdf';
      try{
        let blob=f;note.textContent='Wczytuję obraz…';
        if(isPdf){
          await anLoadLib();const api=window.PatImport;if(!api)throw Error('moduł PDF jest niedostępny');
          const meta=await api.info(f);if(token!==request)return;
          $('samplePage').max=meta.n;page=Math.max(1,Math.min(meta.n,page));$('samplePage').value=page;
          const shots=await api.shots(f,[],n=>n===page?1:0);if(!shots.length)throw Error('brak obrazu strony');blob=shots[0].blob;
        }
        const bitmap=await createImageBitmap(blob);
        if(token!==request||owner!==state.proj){bitmap.close();return;}
        const scale=Math.min(1,900/Math.max(bitmap.width,bitmap.height));
        cv.width=Math.max(1,Math.round(bitmap.width*scale));cv.height=Math.max(1,Math.round(bitmap.height*scale));
        const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(bitmap,0,0,cv.width,cv.height);bitmap.close();
        cv.hidden=false;$('samplePageRow').hidden=!isPdf;
        const px=ctx.getImageData(0,0,cv.width,cv.height).data,bins=new Map();
        const skip=Math.max(1,Math.floor(cv.width*cv.height/14000));
        for(let i=0;i<px.length;i+=4*skip){
          const r=px[i],g=px[i+1],b=px[i+2],k=(r>>5)*64+(g>>5)*8+(b>>5);
          const a=bins.get(k)||[0,0,0,0];a[0]++;a[1]+=r;a[2]+=g;a[3]+=b;bins.set(k,a);
        }
        const colors=Array.from(bins.values()).sort((a,b)=>b[0]-a[0]).slice(0,7);
        for(const a of colors){const hex=rgb(a.slice(1).map(n=>n/a[0])),b=mkEl('button');b.type='button';b.style.backgroundColor=hex;b.title=hex;b.setAttribute('aria-label','Zastosuj kolor '+hex);b.onclick=()=>apply(hex);palette.append(b);}
        note.textContent='Wybierz miejsce na materiale lub kolor z palety.';
      }catch(e){if(token===request)note.textContent='Nie udało się odczytać pliku. '+e.message;}
    }
    sel.onchange=()=>{file=sel.files[0];owner=state.proj;page=1;$('samplePageRow').hidden=true;render();};
    $('samplePage').onchange=()=>{page=Math.round(Number($('samplePage').value))||1;render();};
    cv.onclick=e=>{
      const r=cv.getBoundingClientRect(),x=Math.max(0,Math.min(cv.width-1,Math.floor((e.clientX-r.left)*cv.width/r.width))),y=Math.max(0,Math.min(cv.height-1,Math.floor((e.clientY-r.top)*cv.height/r.height)));
      const ctx=cv.getContext('2d'),left=Math.max(0,x-2),top=Math.max(0,y-2),arr=ctx.getImageData(left,top,Math.min(5,cv.width-left),Math.min(5,cv.height-top)).data;
      const channels=[[],[],[]];for(let i=0;i<arr.length;i+=4)channels.forEach((ch,k)=>ch.push(arr[i+k]));
      apply(rgb(channels.map(ch=>ch.sort((a,b)=>a-b)[Math.floor(ch.length/2)])),[x/cv.width,y/cv.height]);
    };
    return close;
  }
  const resetSample=setupSample();

  function fabricDiagram(d){
    const out=$('cutDrawing');out.replaceChildren();
    if(!$('cutMap').open)return;
    const layers=d.layers?state.layers.filter(l=>l.role!=='halka').map(l=>[W.ROLES[l.role],d.pieces.filter(pc=>(d.layers.notes[pc.id]||[]).includes(W.ROLES[l.role].toLowerCase()))]):[['Tkanina wierzchnia',d.pieces]];
    for(const [label,pcs] of layers){
      if(!pcs.length)continue;
      const plan=W.fabricPlan(pcs,state.fabW,state.style==='import'),caption=mkEl('p');caption.textContent=label+' · '+(plan.folded?'na złożeniu':'jedna warstwa');out.append(caption);
      if(plan.len===null){caption.textContent+=' · '+plan.wide.join(', ');continue;}
      const svgNode=name=>document.createElementNS('http://www.w3.org/2000/svg',name);
      const svg=svgNode('svg');svg.setAttribute('viewBox','0 0 '+plan.width+' '+plan.length);svg.setAttribute('width','100%');svg.setAttribute('aria-label',label+' na beli '+state.fabW+' cm');svg.style.border='1px solid currentColor';
      for(const [i,pc] of plan.placements.entries()){
        for(const path of pc.outlines){const polygon=svgNode('polygon');polygon.setAttribute('points',path.map(pt=>[pc.x+pt[0],pc.y+pt[1]].join(',')).join(' '));polygon.setAttribute('fill',['#aacfc0','#efb798','#afbfda','#d6c19e'][i%4]);polygon.setAttribute('stroke','#263c36');polygon.setAttribute('stroke-width','.3');const title=svgNode('title');title.textContent=pc.name;polygon.append(title);svg.append(polygon);}
        const txt=svgNode('text');txt.setAttribute('x',pc.x+pc.w/2);txt.setAttribute('y',pc.y+pc.h/2);txt.setAttribute('text-anchor','middle');txt.setAttribute('font-size','3.2');txt.setAttribute('fill','#192d30');txt.textContent=String(i+1);svg.append(txt);
      }
      out.append(svg);const key=mkEl('p');key.className='note';key.textContent=plan.placements.map((pc,i)=>(i+1)+'. '+pc.name).join(' · ');out.append(key);
    }
  }
  $('cutMap').addEventListener('toggle',()=>{if(model)fabricDiagram(model.d);});

  function skirtLookUi(){
    const id=state.style,c=state.p.studio||{},ok=ODC.includes(id)||id.startsWith('go_')&&!!c.lower||id==='import'&&state.imp?.an?.syl?.dol==='kolo';
    $('separateSkirt').hidden=!ok;$('sampleTargetRow').hidden=!ok;
    const l=c.skirtLook||{},s=$('skirtFabric');
    if(!s.options.length)for(const [k,f] of Object.entries(FAB)){const o=mkEl('option');o.value=k;o.textContent=f.name;s.append(o);}
    $('ownSkirtLook').checked=!!l.on;s.value=l.fabric||state.fabric;$('skirtTint').value=l.color||state.color;
    s.disabled=$('skirtTint').disabled=!l.on;
  }
  function updateSkirtLook(delta){
    const c=state.p.studio||{};state.p.studio={...c,skirtLook:{color:state.color,fabric:state.fabric,...c.skirtLook,...delta}};
    persist();skirtLookUi();draw(true);
  }
  $('ownSkirtLook').onchange=()=>updateSkirtLook({on:$('ownSkirtLook').checked});
  $('skirtFabric').onchange=()=>updateSkirtLook({fabric:$('skirtFabric').value});
  $('skirtTint').oninput=()=>updateSkirtLook({color:$('skirtTint').value});
