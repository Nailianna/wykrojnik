(function(root){
  'use strict';
  const W=root.Wykroj;
  // Odkładamy konserwatywne prostokąty ograniczające, rysujemy rzeczywiste obrysy.
  function shape(pc){
    let pts=pc.prims.find(x=>x.t==='poly'&&x.s==='cut')?.pts;
    if(!pts?.length)return null;
    const needsFold=/złożeni|złożon|zgięciu/i.test(pc.cut||'');
    let axis=pc.prims.find(x=>x.t==='poly'&&x.s==='fold')?.pts;
    const grain=pc.prims.filter(q=>q.t==='poly'&&q.s==='grain'&&q.pts.length===2).map(q=>q.pts).sort((a,b)=>Math.hypot(b[1][0]-b[0][0],b[1][1]-b[0][1])-Math.hypot(a[1][0]-a[0][0],a[1][1]-a[0][1]))[0];
    const wanted=/ze skosu/i.test(pc.cut||'')?Math.PI/4:/w poprzek/i.test(pc.cut||'')?0:Math.PI/2;
    const angle=grain?Math.atan2(grain[1][1]-grain[0][1],grain[1][0]-grain[0][0]):Math.PI/2;
    const t=wanted-angle,rotate=([x,y])=>[x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t)];
    if(Math.abs(t)>.00001){pts=pts.map(rotate);if(axis)axis=axis.map(rotate);}
    const foldMissing=needsFold&&!axis;
    const copies=Number(/(\d+)\s*[×x]/i.exec(pc.cut||'')?.[1]||1);
    return {name:pc.name,id:pc.id,pts,axis:needsFold?axis:null,foldMissing,copies};
  }
  function reflected(pts,a,b){
    const dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy;
    if(l2<1e-8)return null;
    return pts.map(([x,y])=>{const t=((x-a[0])*dx+(y-a[1])*dy)/l2;return [2*(a[0]+t*dx)-x,2*(a[1]+t*dy)-y];});
  }
  function run(items,width,folded){
    const w=folded?width/2:width,rects=[],bad=[];
    for(const item of items){
      let pts=item.pts,mirror=null,lock=false,n=item.copies,turned=false;
      if(item.foldMissing){bad.push(item.name+' (brak linii złożenia)');continue;}
      if(item.axis){
        const a=item.axis[0],b=item.axis.at(-1);
        if(!folded)mirror=reflected(pts,a,b);
        else{
          if(Math.abs(b[0]-a[0])>.08){bad.push(item.name);continue;}
          const inside=pts.reduce((s,p)=>s+p[0]-a[0],0);if(inside<0){pts=pts.map(([x,y])=>[-x,y]);turned=true;}
          lock=true;
        }
      }else if(folded){if(n%2){bad.push(item.name);continue;}n/=2;}
      for(let i=0;i<n;i++){
        const pair=!folded&&!item.axis&&n>1&&i%2===1;
        const outlines=[pts,...(mirror?[mirror]:[])].map(path=>pair?path.map(([x,y])=>[-x,y]):path);
        let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
        for(const path of outlines)for(const [x,y] of path){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
        const rw=x1-x0,rh=y1-y0;
        if(rw>w+.01){bad.push(item.name);break;}
        rects.push({name:item.name,id:item.id,lock,w:rw,h:rh,copy:i+1,outlines:outlines.map(path=>path.map(([x,y])=>[x-x0,y-y0])),turned});
      }
    }
    if(bad.length)return {len:null,wide:[...new Set(bad)],folded,width:w};
    rects.sort((a,b)=>Number(b.lock)-Number(a.lock)||b.h-a.h);
    const rows=[];let length=0;
    for(const r of rects){
      let shelf=rows.find(s=>!r.lock&&s.h>=r.h&&s.used+r.w<=w+.001);
      if(!shelf){shelf={y:length,h:r.h,used:0};rows.push(shelf);length+=r.h+1;}
      r.x=shelf.used;r.y=shelf.y;shelf.used+=r.w+1;
    }
    return {len:length*1.05,length,placements:rects,width:w,folded};
  }
  function plan(pcs,width,flatOnly){
    const items=pcs.map(shape).filter(Boolean),flat=run(items,width,false);
    if(flatOnly)return flat;
    const fold=run(items,width,true);
    return fold.len!==null&&(flat.len===null||fold.len<=flat.len)?fold:flat;
  }
  W.fabricPlan=plan;W.usage=plan;
})(typeof window==='undefined'?globalThis:window);
