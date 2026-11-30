/* Składanie wektorowych stron arkusza w jednostkach źródła (cm). */
(function(root){
  'use strict';
  function clip(a,b,r){
    let lo=0,hi=1;
    for(let axis=0;axis<2;axis++){
      const d=b[axis]-a[axis];
      if(Math.abs(d)<1e-10){if(a[axis]<r[axis]||a[axis]>r[axis+2])return null;continue;}
      const t0=(r[axis]-a[axis])/d,t1=(r[axis+2]-a[axis])/d;
      lo=Math.max(lo,Math.min(t0,t1));hi=Math.min(hi,Math.max(t0,t1));
    }
    if(hi<=lo+1e-9)return null;
    return [lo,hi].map(t=>a.map((x,i)=>x+t*(b[i]-x)));
  }
  const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.035;
  function assemble(data,opts){
    const {first,last,cols,left,right,top,bottom,layer}=opts;
    const pages=data.pages.filter(p=>p.pn>=first&&p.pn<=last);
    if(!pages.length||!Number.isInteger(cols)||cols<1)throw Error('Sprawdź zakres stron i liczbę kolumn.');
    const w=pages[0].w-left-right,h=pages[0].h-top-bottom;
    if(w<=1||h<=1||pages.some(p=>Math.abs(p.w-pages[0].w)>.04||Math.abs(p.h-pages[0].h)>.04))throw Error('Strony muszą mieć wspólny format i dodatnie pole po przycięciu.');
    const out=[],texts=[],byPage=new Map(pages.map((p,i)=>[p.pn,{p,i}]));
    const edgeKey=a=>Math.round(a[0]*50)+','+Math.round(a[1]*50);
    // Łącz tylko jednoznaczne końce z sąsiednich kartek. Węzły z kilkoma odnogami pozostają rozdzielone.
    for(const path of data.paths){
      const ref=byPage.get(path.pn);if(!ref||(path.l&&data.sizes.includes(path.l)&&path.l!==layer))continue;
      const {p,i}=ref,ox=p.x0+left,oy=top,dx=i%cols*w-ox,dy=Math.floor(i/cols)*h-oy;
      const move=v=>[v[0]+dx,v[1]+dy],r=[ox,oy,ox+w,oy+h];let segment=null;
      for(let j=1;j<path.pts.length;j++){
        const pair=clip(path.pts[j-1],path.pts[j],r);
        if(!pair){segment=null;continue;}
        if(pair.every(v=>Math.abs(v[0]-ox)<.02)||pair.every(v=>Math.abs(v[0]-ox-w)<.02)||pair.every(v=>Math.abs(v[1]-oy)<.02)||pair.every(v=>Math.abs(v[1]-oy-h)<.02)){segment=null;continue;}
        const [a,b]=pair.map(move);
        if(segment&&near(segment.pts.at(-1),a))segment.pts.push(b);
        else{segment={...path,pts:[a,b]};out.push(segment);}
      }
    }
    const ends=new Map();
    for(const [i,q] of out.entries())if(!near(q.pts[0],q.pts.at(-1)))for(const end of [0,-1]){
      const k=[q.l,q.c,q.d,edgeKey(q.pts.at(end))].join('|');
      if(!ends.has(k))ends.set(k,[]);ends.get(k).push({i,end});
    }
    const used=new Set(),merged=[];
    for(let i=0;i<out.length;i++){
      if(used.has(i))continue;let q=out[i],pts=q.pts.slice();used.add(i);
      for(const reverse of [false,true]){
        if(reverse)pts.reverse();let current=i;
        for(;;){const key=[q.l,q.c,q.d,edgeKey(pts.at(-1))].join('|'),endsAt=ends.get(key)||[];
          if(endsAt.length!==2)break;
          const e=endsAt.find(e=>!used.has(e.i)&&out[e.i].pn!==out[current].pn);
          if(!e)break;const more=out[e.i].pts;pts=pts.concat((e.end===0?more:more.slice().reverse()).slice(1));used.add(e.i);current=e.i;
        }
      }
      merged.push({...q,pts});
    }
    for(const txt of data.all||[]){
      const ref=byPage.get(txt.pn);if(!ref)continue;const x=txt.x-ref.p.x0-left,y=txt.y-top;
      if(x>=0&&x<=w&&y>=0&&y<=h)texts.push({...txt,x:x+ref.i%cols*w,y:y+Math.floor(ref.i/cols)*h});
    }
    return {width:Math.min(pages.length,cols)*w,height:Math.ceil(pages.length/cols)*h,paths:merged,texts};
  }
  root.Wykroj.joinTiles=assemble;
})(typeof window==='undefined'?globalThis:window);
