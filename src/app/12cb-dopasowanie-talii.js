  // Te same przekształcenia linii szycia zasilają druk i plan układania tkaniny.
  function fitPath(points, move) {
    const line = [move(points[0])];
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i], n = Math.ceil(Math.hypot(b[0]-a[0], b[1]-a[1]) / 1.5) || 1;
      for (let j = 1; j <= n; j++) line.push(move([a[0] + (b[0]-a[0])*j/n, a[1] + (b[1]-a[1])*j/n]));
    }
    return line;
  }

  function fitPaper(pc, move) {
    const ring = swRing(pc).pts, closed = ring.concat([ring[0]]);
    // Zapas przenosimy względem stycznej do linii szycia. Wartość zapasu i nacięcia
    // na brzegu nie skalują się razem z obwodem ubrania.
    function moveCut(p) {
      let best = Infinity, base = p, tangent = [1, 0];
      for (let i = 1; i < closed.length; i++) {
        const a = closed[i-1], b = closed[i], dx = b[0]-a[0], dy = b[1]-a[1], l = Math.hypot(dx,dy);
        if (l < .0001) continue;
        const t = Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(l*l)));
        const foot = [a[0]+t*dx,a[1]+t*dy], distance = Math.hypot(p[0]-foot[0],p[1]-foot[1]);
        if (distance < best) { best = distance; base = foot; tangent = [dx/l,dy/l]; }
      }
      if (best < .03 || best > 1.9) return move(p);
      const b = move(base), t = move([base[0]+.01*tangent[0],base[1]+.01*tangent[1]]);
      const dx=t[0]-b[0],dy=t[1]-b[1],l=Math.hypot(dx,dy)||1;
      const cs=(dx*tangent[0]+dy*tangent[1])/l,sn=(dy*tangent[0]-dx*tangent[1])/l;
      const u=p[0]-base[0],v=p[1]-base[1]; return [b[0]+cs*u-sn*v,b[1]+sn*u+cs*v];
    }
    const prims = pc.prims.map(q => {
      if (q.pts && q.pts.length) {
        const boundary = q.s==='cut' && q.pts.length>3 && Math.abs(swArea(q.pts))>Math.abs(swArea(ring))*1.015;
        const stitch=q.s==='cut' && !boundary && swLen(q.pts)>1 && q.pts.every(p=>circleProject(p,closed).dist<.04);
        return Object.assign({},q,{s:stitch?'sew':q.s,pts:fitPath(q.pts,boundary?moveCut:move)});
      }
      if (Number.isFinite(q.x)) { const p=move([q.x,q.y]); return Object.assign({},q,{x:p[0],y:p[1]}); }
      return q;
    });
    const pts = prims.filter(p=>p.s==='cut').flatMap(p=>p.pts);
    const box = { x0:Math.min(...pts.map(p=>p[0])), x1:Math.max(...pts.map(p=>p[0])),
      y0:Math.min(...pts.map(p=>p[1])), y1:Math.max(...pts.map(p=>p[1])) };
    return Object.assign({},pc,{prims,box,w:box.x1-box.x0,h:box.y1-box.y0});
  }

  // Rejestracja odszycia z korpusem na podstawie ramienia i końca pachy,
  // niezależnie od obrotu oraz odbicia części w układzie arkusza.
  function fitFacingFrame(pc, panel) {
    const outline=circleOutline(pc), shoulder=panel.ed.find(e=>e.tag==='shoulder').pts;
    const arm=panel.ed.find(e=>e.tag==='arm').pts, target=arm[arm.length-1];
    let best=null, error=Infinity;
    for(let i=0;i<outline.length;i++) for(const step of [-1,1]) {
      const e=step===1?outline[i]:outline[i].slice().reverse();
      if(Math.abs(swLen(e)-swLen(shoulder))>.3) continue;
      const next=outline[(i+step+outline.length)%outline.length], end=next[step===1?next.length-1:0];
      const unit=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y);return [x/l,y/l];};
      const a=e[0],b=shoulder[0],s=unit(a,e[e.length-1]),t=unit(b,shoulder[shoulder.length-1]);
      for(const flip of [-1,1]) {
        const map=(p,o,z,v,w)=>{const x=p[0]-o[0],y=p[1]-o[1],u=x*v[0]+y*v[1],n=flip*(y*v[0]-x*v[1]);return [z[0]+u*w[0]-n*w[1],z[1]+u*w[1]+n*w[0]];};
        const point=p=>map(p,a,b,s,t), paper=p=>map(p,b,a,t,s);
        const q=point(end),diff=Math.hypot(q[0]-target[0],q[1]-target[1])+Math.abs(swLen(next)-swLen(arm));
        if(diff<error){error=diff;best={point,paper};}
      }
    }
    return error<.6?best:null;
  }

  function fitSectorOrigin(pc) {
    const rays=circleOutline(pc).filter(e=>swLen(e)<1.01*Math.hypot(e[0][0]-e[e.length-1][0],e[0][1]-e[e.length-1][1]));
    if(rays.length!==2) return null;
    const inner=circleOutline(pc).filter(e=>swLen(e)>1.035*Math.hypot(e[0][0]-e[e.length-1][0],e[0][1]-e[e.length-1][1])).sort((a,b)=>swLen(a)-swLen(b))[0];
    // Dla półkola końce łuku talii są końcami średnicy. Dla ćwiartki promienie przecinają się w środku.
    const a=rays[0][0],b=rays[0][rays[0].length-1],c=rays[1][0],d=rays[1][rays[1].length-1];
    const dx=b[0]-a[0],dy=b[1]-a[1],ex=d[0]-c[0],ey=d[1]-c[1],det=dx*ey-dy*ex;
    if(Math.abs(det)<.01*Math.hypot(dx,dy)*Math.hypot(ex,ey)) {
      const end=inner[inner.length-1];return [(inner[0][0]+end[0])/2,(inner[0][1]+end[1])/2];
    }
    const t=((c[0]-a[0])*ey-(c[1]-a[1])*ex)/det;return [a[0]+t*dx,a[1]+t*dy];
  }

  function circleFitDraft(imp,m) {
    if(!imp || !m || !imp.an || !imp.an.syl || imp.an.syl.dol!=='kolo') return null;
    const src=circleDressPlan(imp);
    if(!src) return null;
    const body=W.full(m),chart=imp.an.body || {}, c=src.plan.circle, pcs=imp.pieces;
    const raw=src.plan.parts, lengths=[body.Dps,body.Dts], heights=[c.frontTop,c.backTop];
    const extra=Number(imp.adj && imp.adj.b)||0;
    // Dps i Dts zaczynają się przy szyi. W łódce szew ramienia zaczyna się
    // niżej i dalej od osi ciała. Odejmij spadek na tej odległości po linii barku.
    const shoulderDrop=raw.slice(0,2).map(panel=>{
      const points=panel.ed.find(e=>e.tag==='shoulder').pts, a=points[0], b=points[points.length-1];
      const slope=Math.max(0,(b[1]-a[1])/(b[0]-a[0] || 1));
      return Math.max(0,a[0]-body.os/6)*slope;
    });
    const goals=lengths.map((x,i)=>x-shoulderDrop[i]+extra);
    const diffs=goals.map((x,i)=>x-heights[i]);
    const common=(diffs[0]+diffs[1])/2;
    const bustWidth=2*(c.frontWidth+c.backWidth);
    const bustScale=chart.b>0 ? 1+(m.og-chart.b)/bustWidth : 1;
    const waistScale=chart.t>0 ? 1+(m.ot-chart.t)/c.waist : 1;
    const pieces=pcs.slice(), parts=[], changes=[];
    const clamp=x=>Math.max(0,Math.min(1,x));
    const edge=(p,tag)=>p.ed.find(e=>e.tag===tag).pts;
    const edgeLen=(p,tag)=>p.ed.filter(e=>e.tag===tag).reduce((s,e)=>s+swLen(e.pts),0);
    function place(pc,frame,transform) {
      pieces[pcs.indexOf(pc)]=fitPaper(pc,p=>frame.paper(transform(frame.point(p))));
    }
    for(let i=0;i<2;i++) {
      const pc=pcs.find(p=>p.name===src.used[i]), panel=raw[i], frame=circleBodice(pc,i===0);
      const arm=edge(panel,'arm'), pit=-arm[arm.length-1][1], shoulder=-edge(panel,'shoulder')[0][1];
      function transform(p,balance) {
        const y=-p[1], below=clamp(y/pit), above=clamp((y-pit)/(shoulder-pit-1.8));
        const bust=clamp(y/Math.max(5,pit*.8)), scale=waistScale+(bustScale-waistScale)*bust;
        // Rozmiar biustu zanika na wysokości barku, zachowując szerokość dekoltu i szew ramienia.
        const width=1+(scale-1)*(1-above);
        return [p[0]*width,p[1]-(common+balance)*below-(diffs[i]-common-balance)*above];
      }
      const edges=balance=>panel.ed.map(e=>({tag:e.tag,pts:fitPath(e.pts,p=>transform(p,balance))}));
      let balance=0;
      if(i===1) {
        const target=edgeLen(parts[0],'side');
        let lo=-pit*.65,hi=pit*.65;
        for(let j=0;j<18;j++){const mid=(lo+hi)/2; if(edgeLen({ed:edges(mid)},'side')>target) hi=mid;else lo=mid;}
        balance=(lo+hi)/2;
      }
      const part={key:panel.key,ed:edges(balance)};parts.push(part);
      const move=p=>transform(p,balance);
      place(pc,frame,move);
      const facing=pcs.find(p=>/odszy|facing/i.test(p.name) && apxCopies(p)===(i?2:1));
      if(facing) {
        const registration=fitFacingFrame(facing,frame);
        if(!registration) return null;
        place(facing,registration,move);
      }
      changes.push(Math.max(...part.ed.flatMap(e=>e.pts.map(p=>-p[1])))-heights[i]);
    }
    const waist=2*(edgeLen(parts[0],'waist')+edgeLen(parts[1],'waist'));
    const ratio=waist/c.waist, delta=c.ri*(ratio-1);
    const radial=(p,origin)=>{const dx=p[0]-origin[0],dy=p[1]-origin[1],r=Math.hypot(dx,dy);
      return r>.001?[p[0]+delta*dx/r,p[1]+delta*dy/r]:p.slice();};
    for(let i=2;i<4;i++) {
      const pc=pcs.find(p=>p.name===src.used[i]),origin=fitSectorOrigin(pc);
      if(!origin) return null;
      pieces[pcs.indexOf(pc)]=fitPaper(pc,p=>radial(p,origin));
      parts.push({key:raw[i].key,ed:raw[i].ed.map(e=>({tag:e.tag,pts:e.pts.map(p=>radial(p,[0,0]))}))});
    }
    const high=p=>Math.max(...p.ed.flatMap(e=>e.pts.map(q=>-q[1])));
    const wide=p=>{const ar=edge(p,'arm');return ar[ar.length-1][0];};
    const circle={...c,waist,fitAtWaist:Math.abs(extra)<.001,ri:c.ri+delta,ro:c.ro+delta,frontTop:high(parts[0]),backTop:high(parts[1]),frontWidth:wide(parts[0]),backWidth:wide(parts[1])};
    const plan={...src.plan,parts,circle,area:Math.PI*(circle.ro**2-circle.ri**2),hold:parts.slice(0,2).map(p=>({key:p.key,at:ptOn(edge(p,'shoulder'),.5)}))};
    const fit={hipRoom:2*Math.PI*(circle.ri+m.wb)-m.ob,front:changes[0],back:changes[1],waist,before:c.waist,measuredFront:!!(m.adv && m.adv.Dps>0),measuredBack:!!(m.adv && m.adv.Dts>0),chartBust:chart.b||null,chartWaist:chart.t||null,waistToHip:m.wb};
    return {pieces,fit,circle:{...src,plan,hemC:2*Math.PI*circle.ro},fn:{},body:{min:-Math.floor(Math.min(...lengths)*.25),d:extra,auto:0,H0:0,plan:false},sleeve:null};
  }

  function circleFitNote(fit) {
    const change=v=>(v>0?'+':'')+f1(v)+' cm';
    const source=measured=>measured?'pomiar':'oszacowanie';
    return 'Korpus do naturalnej talii. Zmiana długości przodu '+change(fit.front)+' ('+source(fit.measuredFront)+'), tyłu '+change(fit.back)+' ('+source(fit.measuredBack)+'). Obwód po zszyciu zaszewek '+f1(fit.waist)+' cm. Podgląd i wydruk korzystają z tych samych poprawek.'+
      (fit.hipRoom<0?' Obwód wykroju na wysokości bioder jest mniejszy od obwodu modelki.':'')+
      (!fit.chartWaist || !fit.chartBust?' Brak odpowiednich obwodów ciała w tabeli producenta ogranicza dopasowanie szerokości.':'');
  }

  // Linia przymiarki na rzeczywistym przekroju manekina. Podział według długości
  // zszytych odcinków pozwala zostawić inny udział przodu i tyłu w obwodzie talii.
  function fitWaistSection(circumference, centerZ, fitSurface) {
    const points=[], distance=[0], n=128;
    for (let i=0;i<=n;i++) {
      const angle=i*2*Math.PI/n, q=fitSurface([Math.sin(angle)*10,0,centerZ+Math.cos(angle)*10],0,1);
      points.push(q);
      if(i) distance.push(distance[i-1]+Math.hypot(q[0]-points[i-1][0],q[2]-points[i-1][2]));
    }
    const per=distance[n], scale=circumference/per;
    return f=>{
      const s=(((f%1)+1)%1)*per;
      let i=1;while(i<n && distance[i]<s)i++;
      const t=(s-distance[i-1])/(distance[i]-distance[i-1]||1);
      const a=points[i-1],b=points[i];
      return [(a[0]+t*(b[0]-a[0]))*scale,0,centerZ+(a[2]+t*(b[2]-a[2])-centerZ)*scale];
    };
  }
