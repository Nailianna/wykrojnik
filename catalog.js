/* Katalog pracowni. Wszystkie odległości na liniach szycia są w cm. */
(function (root) {
  'use strict';
  const W = root.Wykroj, originalDraft = W.draft;
  const existing = Object.fromEntries(W.STYLES.map(s => [s.id,s]));
  const entries = [];
  function model(id, group, name, base, preset={}, dl, extra={}) {
    const prev=existing[id]||{};
    entries.push({...prev,id,group,name,base:base||id,preset:{...prev.preset,...preset},dl:dl||prev.dl,...extra});
  }
  const sk='Spódnice', top='Topy', su='Sukienki', leg='Spodnie', jacket='Okrycia';
  model('sk_prosta',sk,'Podstawowa prosta');
  model('sk_olowkowa',sk,'Ołówkowa');
  model('sk_trapez',sk,'Trapezowa');
  model('sk_polkole',sk,'Z półkola'); model('sk_kolo',sk,'Z pełnego koła'); model('sk_2kola',sk,'Z dwóch pełnych kół');
  model('sk_wrap',sk,'Kopertowa','sk_prosta');
  model('sk_pleat',sk,'Z zakładkami lub kontrafałdami','sk_prosta');
  model('to_klasyczny',top,'Bluzka bazowa z tkaniny');
  model('to_tshirt_k',top,'T-shirt'); model('to_tshirt',top,'Longsleeve');
  model('to_ramiaczka',top,'Top na cienkich ramiączkach'); model('to_bokserka',top,'Bokserka');
  model('to_raglan',top,'Bluzka raglanowa','to_tshirt',{...existing.to_tshirt.preset,rek:'dlugi'},26);
  model('to_wrap',top,'Bluzka kopertowa','to_klasyczny',{gora:'ramiona',kop:true,zp:'bok',nk:'v'},24);
  model('to_shirt',top,'Koszula klasyczna','to_klasyczny',{gora:'ramiona',rek:'dlugi',mank:true,luzG:10,luzT:12,luzB:8,kol:'stojka'},30);
  model('su_shift',su,'Prosta','su_dopasowana',{gora:'ramiona',luzG:9,luzT:17,luzB:10});
  model('su_trapez',su,'Trapezowa'); model('su_dopasowana',su,'Etui');
  model('su_polkole',su,'Odcinana w talii');
  model('su_shirt',su,'Szmizjerka','su_dopasowana',{gora:'ramiona',rek:'bufka',kol:'stojka',luzG:6,luzT:6,luzB:5},56); // krótka bufka, dół przy kolanie, sylwetka przy ciele
  model('su_wrap',su,'Kopertowa','su_polkole',{gora:'ramiona',kop:true,zp:'bok',nk:'v'},62);
  model('sp_classic',leg,'Klasyczne proste','sk_prosta',{},100);
  model('sp_slim',leg,'Cygaretki','sk_prosta',{},92);
  model('sp_wide',leg,'Palazzo','sk_prosta',{},105);
  model('sp_knit',leg,'Legginsy','sk_prosta',{luzB:-5,luzT:-2},93);
  model('sp_short',leg,'Szorty klasyczne','sk_prosta',{},40);
  model('to_sweat',jacket,'Bluza dresowa','to_tshirt',{...existing.to_tshirt.preset,rek:'dlugi',luzG:16,luzT:14,luzB:10},25);
  model('to_hood',jacket,'Bluza z kapturem','to_tshirt',{...existing.to_tshirt.preset,rek:'dlugi',luzG:16,luzT:14,luzB:10},27);
  model('to_jacket',jacket,'Żakiet jednorzędowy','to_klasyczny',{gora:'ramiona',rek:'dlugi',luzG:10,luzT:7,luzB:9,kol:'brak'},28);
  model('go_pod','Gorsety','Underbust'); model('go_nad','Gorsety','Overbust');
  const catalog=Object.fromEntries(entries.map(x=>[x.id,x]));
  for (const e of entries) if (!existing[e.id]) W.STYLES.push(e); else Object.assign(existing[e.id],e);

  const len=pts=>pts.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]),0);
  const line=(pts,lab,sa=1,more={})=>({pts,lab,sa,...more});
  const mark=(x,y,label)=>[{t:'poly',s:'notch',pts:[[x-.45,y],[x+.45,y]]},{t:'text',s:'aux',x:x+1,y,text:label,size:'S',anchor:'start'}];
  const lerp=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
  function along(points,distance) {
    for(let i=1;i<points.length;i++){
      const a=points[i-1], b=points[i], l=len([a,b]);
      if(distance<=l && l>0)return lerp(a,b,distance/l);
      distance-=l;
    }
    return points[points.length-1];
  }
  function bez(a,b,c,d,n=16){
    return Array.from({length:n+1},(_,i)=>{const t=i/n,s=1-t;return a.map((v,k)=>s*s*s*v+3*s*s*t*b[k]+3*s*t*t*c[k]+t*t*t*d[k]);});
  }
  function piece(id,name,edges,cut,extra=[],part='both'){
    const pts=edges.flatMap(e=>e.pts), xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
    const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    const o={id,name,edges,lines:[cut],label:[(x0+x1)/2,(y0+y1)/2],extra,small:Math.min(x1-x0,y1-y0)<9};
    if(y1-y0>13)o.grain={x:x0+.62*(x1-x0),y0:y0+.35*(y1-y0),y1:y0+.73*(y1-y0)};
    const q=W.mkPiece(o);q.part=part;return q;
  }
  function poly(id,name,pts,cut,p,part='both',extra=[]){
    const edges=pts.map((a,i)=>line([a,pts[(i+1)%pts.length]],'',p.saSzew));
    return piece(id,name,edges,cut,extra,part);
  }
  function band(id,name,w,h,n,p,part='both'){
    return poly(id,name,[[0,0],[w,0],[w,h],[0,h]],'wytnij '+n+'×',p,part);
  }
  function add(d,pc){d.pieces.push(pc);}
  function trousers(d,m,p,id,c){
    const hip=m.ob+(id==='sp_knit'?-Math.abs(p.luzB||5):Math.max(2,p.luzB)), waist=m.ot+p.luzT;
    const rise=Math.max(15,Math.min(p.dl-8,c.rise||(.24*m.ob+3))), D=Math.max(rise+6,p.dl);
    const ankle=c.ankle||({sp_slim:33,sp_wide:58,sp_knit:21,sp_short:54}[id]||44);
    const knee=rise+(D-rise)*.48;
    d.pieces=[];d.sil.pants={rise,D,ankle,hip,waist};d.sil.seams=null;
    for(const back of [false,true]){
      const hipQ=hip/4+(back?1:-1), foldedDart=id==='sp_knit'?0:back?2.5:1.5;
      const tuck=!back&&id==='sp_short'&&c.tuck?3:0;
      const bodyW=tuck+waist/4+(back?1:-1)+foldedDart;
      const ext=hip*(back?.102:.048), center=[hipQ,back?-2:1], inner=[hipQ+ext,rise];
      const mid=hipQ*.52, hemHalf=ankle/4+(back?.5:-.5), halfKnee=id==='sp_short'?hemHalf:Math.max(hemHalf,hip*.123);
      const sideWaist=[hipQ-bodyW,0], kneeOut=[mid-halfKnee,knee], kneeIn=[mid+halfKnee,knee];
      const hemOut=[mid-hemHalf,D], hemIn=[mid+hemHalf,D], hipPt=[0,Math.min(rise*.7,m.wb)];
      const outSide=bez(sideWaist,[sideWaist[0],7],[0,hipPt[1]-4],hipPt).concat([kneeOut,hemOut]);
      const crotch=bez(inner,[hipQ+ext*.15,rise],[hipQ-1,rise*.8],center);
      const edges=[line([center,sideWaist],'talia',p.saTalia),line(outSide,'szew boczny',p.saSzew),line([hemOut,hemIn],'dół',p.saDol),line([hemIn,kneeIn,inner],'szew wewnętrzny',p.saSzew),line(crotch,'szew kroku',p.saSzew)];
      const x=hipQ-bodyW*.5, extra=foldedDart?[{t:'poly',s:'dart',pts:[[x,0],[x+foldedDart/2,back?12:8],[x+foldedDart,0]]}]:[];
      if(tuck)extra.push({t:'poly',s:'dart',pts:[[x-6,0],[x-4.5,7],[x-3,0]]},...mark(x-4.5,8,'zakładka'));
      add(d,piece(back?'sp-back':'sp-front',back?'TYŁ NOGAWKI':'PRZÓD NOGAWKI',edges,'wytnij 2× lustrzanie',extra,'bottom'));
    }
    add(d,band('sp-waist','PASEK',waist+(id==='sp_knit'?0:3),6,1,p));
    d.info.rows=[['Talia po zamknięciu zaszewek',waist,null],['Wysokość kroku',rise,null],['Obwód dołu jednej nogawki',ankle,null]];
    d.info.warn='Konstrukcja próbna. Sprawdź wysokość siedzenia, krok i obwód uda na próbce.';
  }
  function skirts(d,m,p,kind,c){
    const waist=m.ot+p.luzT,D=p.dl,q=waist/4;
    if(kind==='wrap'){
      const lap=Math.min(26,Math.max(10,waist*.23));
      const back=d.pieces.find(pc=>pc.id==='tyl'),origin=d.pieces.find(pc=>pc.id==='przod'),o=origin.draftSpec;
      const edge=o.edges[0],hem=o.edges[2],a=edge.pts[0],h=hem.pts.at(-1),ew=[a[0]-lap,a[1]],eh=[h[0]-lap,h[1]-2];
      const front=remade(origin,{id:'wrap-front',name:'PRZÓD Z ZAKŁADEM',foldText:null,
        lines:['wytnij 2× lustrzanie'],edges:[{...edge,pts:[ew,...edge.pts]},o.edges[1],{...hem,pts:[...hem.pts,eh]},line([eh,ew],'brzeg koperty',p.saSzew)],
        extra:[...(o.extra||[]).map(e=>({...e})),...mark(a[0],a[1]+1,'środek przodu')]});front.part='bottom';back.part='bottom';
      d.pieces=[front,back];
      add(d,band('ties','WIĄZANIE',waist*.65,5,2,p));d.sil.wrapSkirt=true;
    }else{
      const N=c.pleats||3,depth=c.depth||2.5, w=q+2*N*depth;
      d.pieces=[];
      for(const back of [false,true]){
        const extra=[];
        for(let i=0;i<N;i++){
          const x=(i+.5)*q/N+i*2*depth;
          for(const dist of (c.foldKind==='box'?[0,depth/2,depth,depth*1.5,2*depth]:[0,depth,2*depth]))extra.push({t:'poly',s:dist===depth?'aux':'dart',pts:[[x+dist,0],[x+dist,11]]});
          extra.push(...mark(x+depth,12,c.foldKind==='box'?'kontrafałda · złóż do środka':'zakładka →'));
        }
        const a=[0,0],b=[w,0],e=[w,D],f=[0,D];
        add(d,piece(back?'pleat-back':'pleat-front',back?'TYŁ Z ZAKŁADKAMI':'PRZÓD Z ZAKŁADKAMI',
          [line([a,b],'talia',p.saTalia),line([b,e],'szew boczny',p.saSzew),line([e,f],'dół',p.saDol),line([f,a],'środek',back?p.saSzew:0,{fold:!back})],
          back?'wytnij 2× lustrzanie':'wytnij 1× ze złożenia',extra,'bottom'));
      }
      add(d,band('pleat-band','PASEK',waist+3,6,1,p));
      d.sil.pleat=true;d.sil.hemC=4*w;d.info.rows=[['Talia po złożeniu',waist,null],['Głębokość zakładki',depth,null]];
    }
  }
  function pocket(d,p,type){
    if(!type||type==='brak')return;
    const skirt=d.pieces.filter(pc=>!pc.part||pc.part==='bottom'||pc.part==='both');
    const eligible=skirt.filter(pc=>pc.ed?.some(e=>(e.tag==='side'||(pc.id==='klosz'&&e.tag==='free')))&&!/pasek|odszy|lam|kiesz/i.test(pc.name));
    const hosts=eligible.length?eligible:d.pieces.filter(pc=>pc.ed?.some(e=>(e.tag==='side'||(pc.id==='klosz'&&e.tag==='free')))).slice(0,2);
    if(!hosts.length){d.info.warn+=' Kieszeń wymaga wskazania szwu gospodarza.';return;}
    const entry=14;
    if(type==='boczna'){
      const bag=piece('pocket-bag','WOREK KIESZENI BOCZNEJ',[line([[0,0],[0,entry]],'otwór',p.saSzew),line(bez([0,entry],[2,29],[26,29],[18,10]),'worek',p.saSzew),line(bez([18,10],[16,4],[7,0],[0,0]),'worek',p.saSzew)],'wytnij 4× (2 lustrzane pary)',[],'both');
      const seams=hosts.map(pc=>{const e=pc.ed.find(e=>(e.tag==='side'||(pc.id==='klosz'&&e.tag==='free')));let pts=e.pts.slice();if(pc.id!=='klosz'&&pts[0][1]>pts[pts.length-1][1])pts.reverse();return {pc,pts};});
      if(seams.some(({pts})=>len(pts)<entry+5)){d.info.warn+=' Za krótki szew dla otworu kieszeni 14 cm.';return;}
      for(const {pc,pts} of seams){
        for(const [dist,label] of [[3,'początek kieszeni'],[3+entry,'koniec kieszeni']]){
          let [x,y]=along(pts,dist);if(pc.box.x1<=3&&x>0)x=-x;
          pc.prims.push(...mark(x,y,label));
        }
      }
      add(d,bag);
    }else{
      const kang=type==='kangurka', welt=type==='wypustka', slant=type==='skosna';
      const w=kang?32:17,h=kang?19:20;
      let pts= kang?[[7,0],[w-7,0],[w,8],[w,h],[0,h],[0,8]]:slant?[[0,0],[w,0],[w,h-3],[w-4,h],[0,h]]:[[0,0],[w,0],[w,h-2],[w/2,h],[0,h-2]];
      add(d,poly('pocket-'+type,kang?'KIESZEŃ KANGURKA':welt||slant?'WOREK KIESZENI':'KIESZEŃ NASZYWANA',pts,kang?'wytnij 1×':(welt||slant?'wytnij 4× lustrzanie':'wytnij 2×'),p));
      if(welt||slant)add(d,band('pocket-facing',welt?'WYPUSTKA':'ODSZYĆ OTWÓR SKOŚNY',entry+2,4,2,p));
      const front=hosts.find(pc=>/przód/i.test(pc.name))||hosts[0];
      const a=front.box,x=(a.x0+a.x1)/2,y=Math.max(a.y0+5,Math.min(a.y1-12,5));
      front.prims.push({t:'poly',s:'aux',pts:[[x-6,y],[x+6,y+(slant?7:0)]]},...mark(x,y,'miejsce kieszeni'));
    }
  }
  function remade(old,patch) {
    const base=old.draftSpec;
    const spec={...base,extra:(base.extra||[]).map(q=>({...q})),...patch};
    const out=W.mkPiece(spec);
    out.part=old.part;
    return out;
  }
  function raglan(d,p){
    if(!d.sil.sleeve)return;
    for(const id of ['przod','tyl']){
      const index=d.pieces.findIndex(x=>x.id===id);
      if(index<0)continue;
      const pc=d.pieces[index],spec=pc.draftSpec,edges=spec.edges;
      const ni=edges.findIndex(e=>e.lab==='dekolt'), ai=edges.findIndex(e=>e.lab==='pacha');
      if(ni<0||ai<=ni)continue;
      const neck=edges[ni].pts, k=Math.max(1,Math.min(neck.length-2,Math.floor(neck.length*.67)));
      const a=neck[k], arm=edges[ai].pts,b=arm[arm.length-1], path=bez(a,lerp(a,b,.32),[b[0]-3,b[1]-5],b);
      const seam=line(path,'raglan '+id,p.saSzew);
      const torso=[...edges.slice(0,ni),{...edges[ni],pts:neck.slice(0,k+1)},seam,...edges.slice(ai+1)];
      const notch=along(path,len(path)*.5);
      d.pieces[index]=remade(pc,{edges:torso,extra:[...(spec.extra||[]).map(q=>({...q})),...mark(...notch,'R')]});
      const wedge=[{...edges[ni],pts:neck.slice(k)},...edges.slice(ni+1,ai+1),{...seam,pts:path.slice().reverse()}];
      add(d,piece('raglan-'+id,'RAGLAN · '+pc.name,wedge,'wytnij 2× lustrzanie',mark(...notch,'R'),'top'));
      d.info.rows.push(['Szew raglanowy · '+pc.name,len(path),len(path)]);
    }
    d.sil.raglan=true;
  }
  function frontOpening(d,p,kind) {
    const i=d.pieces.findIndex(pc=>pc.id==='przod');
    if(i<0)return;
    const pc=d.pieces[i],spec=pc.draftSpec,edges=spec.edges.map(e=>e.fold?{...e,fold:false,sa:p.saSzew,lab:'środek przodu'}:e);
    const center=edges.find(e=>e.lab==='środek przodu'); if(!center)return;
    const L=len(center.pts),zip=['zip','invisible'].includes(kind), coat=kind==='jacket',n=coat?2:Math.max(3,Math.round(L/8));
    const marks=[];
    if(!zip)for(let j=0;j<n;j++)marks.push(...mark(...along(center.pts,L*(.1+(coat?.45:.8)*j/(n-1))),kind==='snaps'?'napa':coat?'guzik klapy':'guzik'));
    d.pieces[i]=remade(pc,{edges,foldText:null,lines:['wytnij 2× lustrzanie',...spec.lines.slice(1)],extra:[...(spec.extra||[]).map(q=>({...q})),...marks]});
    add(d,band('front-band',zip?'ODSZYĆ ZAMEK':coat?'ODSZYĆ PRZODY':'LISTWA GUZIKOWA',L,zip?4:coat?7:6,2,p,'top'));
    d.notions=d.notions.filter(r=>!/zamek|haftka/i.test(r[0]));
    d.notions.push(zip?[kind==='invisible'?'Zamek kryty':'Zamek rozdzielczy','dopasuj do '+L.toFixed(1)+' cm przodu']:[kind==='snaps'?'Napy':'Guziki',n+(p.mank?2:0)+' szt.']);
    if(coat){
      add(d,poly('lapel','KLAPA',[[0,0],[6,1],[9,7],[3,19],[0,23]],'wytnij 4× lustrzanie',p,'top'));
    }
    d.sil.opening=kind;
  }
  function hood(d,p) {
    const H=(d.sil.a?.os||36)*.85, base=d.bases.dekolt*.5;
    const a=[0,0],b=[base,0],c=[base-2,-H],e=[2,-H+2];
    add(d,piece('hood','KAPTUR',[
      line([a,b],'wszycie w dekolt',p.saSzew),line([b,c],'brzeg twarzy',p.saDol),
      line(bez(c,[base*.55,-H-3],[0,-H],e),'szew kaptura',p.saSzew),
      line(bez(e,[-3,-H*.72],[-2,-H*.2],a),'szew kaptura',p.saSzew)],'wytnij 2× lustrzanie',[],'top'));
    d.pieces=d.pieces.filter(q=>q.id!=='sciagacz-dekolt');d.sil.hood=H;
  }
  function addSkirtToCorset(d,m,p,c){
    const waist=2*d.pieces.filter(pc=>pc.id.startsWith('gorset-')).reduce((sum,pc)=>sum+len(pc.draftSpec.edges[2].pts),0),frac={polkole:.5,kolo:1,kolo2:2}[c.lower];
    if(!frac)return;
    const id=frac===2?'sk_2kola':frac===1?'sk_kolo':'sk_polkole';
    const lower=originalDraft({...m,ot:waist},{...p,pasek:0,dl:c.skirtLength||60,luzT:0,layers:null,extras:[]},id);
    for(const pc of lower.pieces){pc.part='bottom';add(d,pc);}
    d.info.rows.push(['Linia doszycia spódnicy do dołu gorsetu',waist,lower.info.rows[0][1]]);
    d.sil.studioSkirt={frac,L:c.skirtLength||60};
    d.info.warn+=' Zostaw otwarcie spódnicy pod sznurowaniem. Sprawdź położenie dołu gorsetu na próbce.';
  }
  function finishWaist(d,m,p,c){
    const kind=c.finish,Wt=m.ot+p.luzT;
    if(!kind)return;
    d.pieces=d.pieces.filter(pc=>!['pasek','sp-waist','pleat-band','ties'].includes(pc.id));
    if(kind==='facing'){
      // Odszycie po zamknięciu zaszewek. Pasek modelowany jest osobną częścią.
      const q=Wt/4,h=5,end=q+((m.ob+p.luzB)-Wt)*h/(4*Math.max(8,m.wb));
      for(const back of [false,true]){
        const a=[0,0],b=[q,-.5],f=[end,h-.5],g=[0,h];
        add(d,piece('waist-face-'+(back?'b':'f'),back?'ODSZYCIE TALII TYŁ':'ODSZYCIE TALII PRZÓD',
          [line([a,b],'talia',p.saTalia),line([b,f],'szew boczny',p.saSzew),line([f,g],'brzeg',0),line([g,a],'środek',back?p.saSzew:0,{fold:!back})],back?'wytnij 2× lustrzanie':'wytnij 1× ze złożenia'));
      }
    }else if(kind==='elastic'){
      add(d,band('waist-channel','TUNEL NA GUMĘ',Wt,7,1,p));d.notions.push(['Guma 2,5 cm','odmierz na sylwetce i dodaj zakład na zszycie']);
    }else if(kind==='tie'){
      add(d,band('waist-tie','PASEK DO WIĄZANIA',Wt/2+45,8,2,p));d.notions.push(['Taśma stabilizująca w talii',Wt.toFixed(1)+' cm']);
    }else add(d,band('waist-sewn','PASEK WSZYWANY',Wt+3,6,1,p));
  }
  function studioDraft(m,params,id){
    const entry=catalog[id],c=params.studio||{};
    if(!entry&&!['su_2kola','su_kolo','su_zakl'].includes(id))return originalDraft(m,params,id);
    const p={...params},base=entry?.base||id;
    const corset=base.startsWith('go_'), leg=id.startsWith('sp_'), dress=base.startsWith('su_');
    let useBase=base;
    if(id==='su_polkole'&&c.lower)useBase=({polkole:'su_polkole',kolo:'su_kolo',kolo2:'su_2kola',zakl:'su_zakl'})[c.lower]||base;
    if(id==='su_polkole'&&c.upper==='straps')Object.assign(p,{gora:'bez',ram:'cienkie',rek:'brak',kop:false});
    if(id==='su_polkole'&&c.upper==='wrap')Object.assign(p,{kop:true,gora:'ramiona',zp:'bok',nk:'v'});
    
    const isRag=id==='to_raglan'||c.sleeve==='raglan';
    if(c.sleeve==='bell'&&p.rek==='brak')p.rek='dlugi';
    if(isRag)Object.assign(p,{gora:'ramiona',bok:0,zp:'bok',rek:p.rek==='brak'?'dlugi':p.rek,fac:'brak'});
    if(id==='to_shirt'||id==='su_shirt'||id==='to_jacket')p.fac='brak';
    if(c.collar==='golf')Object.assign(p,{kol:'stojka',kolW:6});
    if(c.collar==='hood')p.kol='brak';
    if(id==='su_polkole'&&['under','over'].includes(c.upper)){
      const d=studioDraft(m,{...p,studio:{...c,upper:null,lower:c.lower||'polkole',skirtLength:p.dl}},c.upper==='under'?'go_pod':'go_nad');
      d.title='Sukienka z gorsetem';return d;
    }
    const d=originalDraft(m,p,useBase);
    if(entry&&id!==entry.base)d.title=entry.name;
    const changed=leg||['sk_wrap','sk_pleat','to_wrap','to_shirt','to_sweat','to_hood','to_jacket','su_shirt','su_wrap','to_raglan'].includes(id)||c.pocket||c.finish||c.closure||isRag||c.collar||corset&&c.lower;
    if(leg){
      trousers(d,m,p,id,c);
      d.notions=id==='sp_knit'?[['Guma do paska','dopasuj do obwodu talii'],['Igła stretch','1 szt.']]:[['Zamek do szwu bocznego','18–22 cm'],['Guzik do paska','1 szt.'],['Nici','1 szpulka']];
    }
    if(id==='sk_wrap'||id==='sk_pleat')skirts(d,m,p,id==='sk_wrap'?'wrap':'pleat',c);
    if(id==='su_wrap'){
      const upper=d.pieces.filter(pc=>pc.id!=='klosz');
      const lower=originalDraft(m,{...p,pasek:0,layers:null,extras:[]},'sk_prosta');skirts(lower,m,p,'wrap',c);
      for(const pc of lower.pieces)pc.id='dol-'+pc.id;
      d.pieces=upper.concat(lower.pieces);
      d.sil.lower='straight';d.sil.frac=0;d.sil.hemC=m.ob+p.luzB+16;d.sil.wrapSkirt=true;
    }
    if(['to_wrap','sk_wrap','su_wrap'].includes(id)){
      if(!d.pieces.some(q=>q.id.endsWith('ties')))add(d,band('ties','WIĄZANIA',m.ot*.65,5,2,p));
      d.notions=[['Nici w kolorze tkaniny','1 szpulka'],['Zatrzask wewnętrzny','1 szt. (opcjonalnie)']];
    }
    if(isRag)raglan(d,p);
    if(['to_shirt','su_shirt','to_jacket'].includes(id))frontOpening(d,p,id==='to_jacket'?'jacket':'shirt');
    if(['to_shirt','su_shirt'].includes(id)){
      const w=d.bases.dekolt*.5;
      add(d,piece('shirt-collar','KOŁNIERZ KOSZULOWY',[line([[0,0],[w,0]],'wszycie w stójkę',p.saTalia),line([[w,0],[w+2,-6]],'',p.saSzew),line([[w+2,-6],[0,-5]],'',p.saSzew),line([[0,-5],[0,0]],'złożenie',0,{fold:true})],'wytnij 2× ze złożenia',[],'top'));
    }
    if(id==='to_hood'||c.collar==='hood')hood(d,p);
    if(id==='to_hood'&&c.zip)frontOpening(d,p,'zip');
    if(['to_hood','to_sweat'].includes(id)){
      add(d,band('knit-bottom','ŚCIĄGACZ DOŁU',d.sil.hemC*.85,10,1,p));
      if(d.sil.sleeve&&!d.pieces.some(q=>/mankiet/.test(q.id)))add(d,band('knit-cuffs','ŚCIĄGACZE RĘKAWÓW',d.sil.sleeve.hem*.85,10,2,p));
    }
    if(c.collar==='golf'&&d.bases.dekolt){
      d.pieces=d.pieces.filter(q=>!/kolnierz|sciagacz-dekolt|stojka/.test(q.id));
      add(d,band('golf','GOLF Z DZIANINY',d.bases.dekolt*.9,28,1,p,'top'));d.sil.collar={type:'stojka',w:13};
    }
    if(corset&&c.lower)addSkirtToCorset(d,m,p,c);
    if(c.closure&&d.bod&&!d.sil.opening&&!d.sil.wrap&&!d.sil.strap)frontOpening(d,p,c.closure);
    if(c.finish)finishWaist(d,m,p,c);
    if(c.pocket&&c.pocket!=='brak'){
      if(c.pocket==='boczna'&&d.sil.lower==='circle'&&d.sil.frac===.5){
        d.info.warn+=' Półkole w tej konstrukcji ma jeden szew z tyłu. Do kieszeni bocznych wybierz dół z koła lub dwóch kół.';
      }else pocket(d,p,c.pocket);
    }
    if(changed){
      d.info.cut=d.pieces.map(pc=>[pc.name,pc.cut]);
      if(p.layers&&p.layers.length>1)d.layers=W.buildLayers(p.layers,d,m,p,p.fabName||(x=>x));
    }
    if(c.upper||isRag||c.collar)d.sil.approxP={...p};
    return d;
  }
  W.catalog=entries;W.draft=studioDraft;
})(typeof window==='undefined'?globalThis:window);
