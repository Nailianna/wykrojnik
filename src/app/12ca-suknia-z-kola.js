  // Dopasowany korpus z pełnym symetrycznym przodem, dwuczęściowym tyłem
  // i marszczonym kołem. Każdy wymiar i każda zaszewka pochodzą z wybranej warstwy.
  function circleOutline(pc) {
    const ring = swRing(pc);
    if (!ring || !ring.sa) return [];
    const corners = swCorners(ring.pts).idx;
    return corners.map((i, k) => swSub(ring.pts, i, corners[(k + 1) % corners.length]));
  }

  function circleSector(pc, sweep) {
    const edges = circleOutline(pc);
    if (edges.length !== 4) return null;
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const curve = edges.filter(e => swLen(e) > 1.035 * dist(e[0], e[e.length - 1])).sort((a, b) => swLen(a) - swLen(b));
    if (curve.length !== 2) return null;
    const radius = curve.map(e => swLen(e) / sweep);
    const straight = edges.filter(e => !curve.includes(e));
    if (radius[0] < 4 || radius[1] - radius[0] < 16 || straight.some(e => Math.abs(swLen(e) - (radius[1] - radius[0])) > 0.6)) return null;
    // Sprawdź także punkty pośrednie: zgodne długości czterech krawędzi nie wystarczą, by uznać klin za wycinek koła.
    for (let i = 0; i < 2; i++) {
      const e = curve[i], a = e[0], b = e[e.length - 1], c = ptOn(e, .5);
      const sag = dist(c, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
      if (Math.abs(sag - radius[i] * (1 - Math.cos(sweep / 2))) > .45) return null;
    }
    return radius;
  }

  function circleBodice(pc, full) {
    const edges = circleOutline(pc), n = edges.length;
    if (n !== (full ? 8 : 6)) return null;
    const shoulder = edges.map((e, i) => ({i, len: swLen(e)})).sort((a, b) => a.len - b.len)[0];
    if (shoulder.len < 1.4 || shoulder.len > 11) return null;
    for (const step of [1, -1]) {
      const edge = offset => {
        const e = edges[(shoulder.i + step * offset + n) % n];
        return step === 1 ? e : e.slice().reverse();
      };
      const sh = edge(0), arm = edge(1), side = edge(2);
      let neck = edge(-1), waist = edge(3);
      if (full) {
        if (Math.abs(swLen(edge(-2)) - shoulder.len) > .45 || Math.abs(swLen(edge(-3)) - swLen(arm)) > .8) continue;
        neck = plSub(neck, .5, 1); waist = plSub(waist, 0, .5);
      }
      if (swLen(arm) < 13 || swLen(arm) < swLen(neck) * 1.10) continue;
      const origin = waist[waist.length - 1], top = neck[0], L = Math.hypot(top[0]-origin[0],top[1]-origin[1]);
      if (L < 18 || L > 70) continue;
      const dy = [(origin[0]-top[0])/L,(origin[1]-top[1])/L], ux = [dy[1],-dy[0]];
      const dot = (p,v) => (p[0]-origin[0])*v[0]+(p[1]-origin[1])*v[1];
      const sign = Math.sign(dot(waist[0],ux));
      const point = p => [sign*dot(p,ux),dot(p,dy)];
      if (Math.abs(point(waist[0])[1]) > .25*swLen(waist)) continue;
      const outline = [neck,sh,arm,side,waist,full ? [origin,top] : edge(4)];
      return {ed: outline.map((e,i) => ({tag:['neck','shoulder','arm','side','waist','center'][i],pts:e.map(point)})),point, paper:p=>[origin[0]+sign*p[0]*ux[0]+p[1]*dy[0],origin[1]+sign*p[0]*ux[1]+p[1]*dy[1]]};
    }
    return null;
  }

  // Pozycja wejścia ramienia zaszewki na linii szycia, a nie na zewnętrznej linii cięcia.
  function circleProject(p, pts) {
    let best = {dist: Infinity, f: 0}, at = 0;
    const L = swLen(pts);
    for (let i=1;i<pts.length;i++) {
      const a=pts[i-1], b=pts[i], dx=b[0]-a[0], dy=b[1]-a[1], len=Math.hypot(dx,dy);
      if (!len) continue;
      const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(len*len)));
      const dist=Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy);
      if(dist<best.dist) best={dist, f:(at+t*len)/L};
      at+=len;
    }
    return best;
  }

  function circleDart(edge, prims, point, full) {
    const groups=[];
    for(const q of prims) {
      if(!q.pts || q.pts.length<2 || swLen(q.pts)>30 || swLen(q.pts)<4) continue;
      const ends=[point(q.pts[0]),point(q.pts[q.pts.length-1])];
      // Pozostałe ramię symetrycznej zaszewki bywa zapisane jako osobny kontur.
      if(full) for(const p of ends) p[0]=Math.abs(p[0]);
      const feet=ends.map(p=>circleProject(p,edge.pts));
      const i=feet[0].dist<feet[1].dist ? 0 : 1, foot=feet[i], tip=ends[1-i];
      if(foot.dist>1.65 || feet[1-i].dist<4 || foot.f<=.02 || foot.f>=.98) continue;
      let g=groups.find(q=>Math.hypot(q.tip[0]-tip[0],q.tip[1]-tip[1])<.35);
      if(!g){g={tip,feet:[]};groups.push(g);} g.feet.push(foot.f);
    }
    for(const g of groups) {
      const lo=Math.min(...g.feet),hi=Math.max(...g.feet),intake=(hi-lo)*swLen(edge.pts);
      if(intake<1.1 || intake>8) continue;
      const left=plSub(edge.pts,0,lo),right=plSub(edge.pts,hi,1);
      return [{tag:edge.tag,pts:left},{tag:edge.tag+'-1',pts:[left[left.length-1],g.tip]},{tag:edge.tag+'-2',pts:[g.tip,right[0]]},{tag:edge.tag,pts:right}];
    }
    return null;
  }

  function circleDressPlan(imp) {
    const an=imp.an, pcs=imp.pieces, sy=an && an.syl;
    if(!sy || an.typ!=='sukienka' || sy.dol!=='kolo' || sy.rekaw!=='brak' || sy.talia!=='odcieta' || sy.kopertowa || (an.trzym && an.trzym!=='ramiona')) return null;
    const A=pcs.find(p=>swRoleOf(p)==='F'),B=pcs.find(p=>swRoleOf(p)==='B');
    const skirts=pcs.filter(p=>/sp[oó]dnic|skirt/i.test(p.name) && !/odszy|facing|podszew|lining/i.test(p.name));
    const E=skirts.find(p=>apxCopies(p)===1),F=skirts.find(p=>apxCopies(p)===2);
    if(!A || !B || skirts.length!==2 || !E || !F || apxCopies(A)!==1 || apxCopies(B)!==2) return null;
    const front=circleBodice(A,true),back=circleBodice(B,false),er=circleSector(E,Math.PI),fr=circleSector(F,Math.PI/2);
    if(!front || !back || !er || !fr || er.some((r,i)=>Math.abs(r-fr[i])>.5)) return null;
    const len=(b,t)=>b.ed.filter(e=>e.tag===t).reduce((s,e)=>s+swLen(e.pts),0);
    const seams=[], pair=(k1,t1,k2,t2,rev=false)=>seams.push({a:{key:k1,tag:t1},b:{key:k2,tag:t2},rev});
    // Osobne, otwarte oznaczenia zaszewek mogą nie należeć do grupy obrysu w PDF-ie.
    const marks=pcs.flatMap(pc=>pc.prims.filter(q=>q.pts && q.pts.length>1 && Math.hypot(q.pts[0][0]-q.pts[q.pts.length-1][0],q.pts[0][1]-q.pts[q.pts.length-1][1])>3));
    for(const {bod,key,full} of [{bod:front,key:'A',full:true},{bod:back,key:'B',full:false}]) {
      const ed=[];
      for(const e of bod.ed) {
        const d=(e.tag==='waist' || e.tag==='side') && circleDart(e,marks,bod.point,full);
        if(d) {ed.push(...d);pair(key,e.tag+'-1',key,e.tag+'-2',true);}
        else ed.push(e);
      }
      bod.ed=ed;
    }
    if(Math.abs(len(front,'shoulder')-len(back,'shoulder'))>.8 || Math.abs(len(front,'side')-len(back,'side'))>1.65) return null;
    const ri=(er[0]+fr[0])/2,ro=(er[1]+fr[1])/2,dl=ro-ri;
    const waist=2*(len(front,'waist')+len(back,'waist'));
    if(waist<=0 || ri*2*Math.PI<waist*.98 || ri*2*Math.PI>waist*2.5) return null;
    const sector=(key,r) => {
      const arc=(radius,rev)=>Array.from({length:49},(_,i)=>{const a=(rev?48-i:i)*Math.PI/96;return [radius*Math.sin(a),radius*Math.cos(a)];});
      const w=arc(r[0],true),h=arc(r[1],false);
      return {key,ed:[{tag:'waist',pts:w},{tag:'center',pts:[w[48],h[0]]},{tag:'hem',pts:h},{tag:'side',pts:[h[48],w[0]]}]};
    };
    pair('A','shoulder','B','shoulder');pair('A','side','B','side');
    pair('A','waist','E','waist');pair('B','waist','F','waist');pair('E','side','F','side');
    const parts=[{key:'A',ed:front.ed},{key:'B',ed:back.ed},sector('E',er),sector('F',fr)];
    const used=[A,B,E,F];
    return {plan:{parts,seams,hold:[front,back].map((b,i)=>({key:i?'B':'A',at:ptOn(b.ed.find(e=>e.tag==='shoulder').pts,.5)})),area:Math.PI*(ro*ro-ri*ri),circle:{ri,ro,waist,frontWidth:front.ed.find(e=>e.tag==='arm').pts.slice(-1)[0][0],backWidth:back.ed.find(e=>e.tag==='arm').pts.slice(-1)[0][0],frontTop:-Math.min(...front.ed.flatMap(e=>e.pts.map(p=>p[1]))),backTop:-Math.min(...back.ed.flatMap(e=>e.pts.map(p=>p[1]))) }},
      used:used.map(p=>p.name),skip:pcs.filter(p=>!used.includes(p)).map(p=>p.name),partial:false,lenAx:[],dl,hemC:2*Math.PI*ro,strap:false};
  }

  // Przed symulacją rozłóż sektor według promienia i kąta. Owinięcie płaskiej ćwiartki
  // jak prostokąt ściąga oba brzegi do środka pleców i odwraca część trójkątów.
  function circleDressPosition(c, mt, shoulderY, section, shoulderSurface) {
    const back=mt.pk==='B' || mt.pk==='F',skirt=mt.pk==='E' || mt.pk==='F';
    let f,y,rho=0;
    if(skirt) {
      const r=Math.hypot(mt.u,mt.v), d=Math.max(0,r-c.ri);
      f=Math.atan2(Math.max(0,mt.u),Math.max(0,mt.v))/(Math.PI/2);
      const phi=(back?Math.PI-f*Math.PI/2:f*Math.PI/2)*mt.sx;
      rho=d*(.275+.126*Math.cos(12*phi+.62*Math.sin(3*phi))+.028*Math.cos(7*phi+.46));
      y=-d*.93;
    } else {
      const width=back?c.backWidth:c.frontWidth, height=back?c.backTop:c.frontTop;
      f=Math.max(0,Math.min(1,mt.u/Math.max(1,width)));
      y=Math.min(shoulderY,-mt.v*shoulderY/height);
    }
    const a=(back?-Math.PI/2:Math.PI/2)+(back?1:-1)*mt.sx*f*Math.PI/2;
    const q=section(skirt?0:y,a);
    if (skirt) return [q[0]+rho*Math.cos(a),y,q[2]+rho*Math.sin(a)];
    if (shoulderSurface && y>shoulderY-4.5) {
      const x=mt.sx*mt.u, z=q[2]*.12, top=shoulderSurface(x,z);
      if(top>shoulderY-10 && top<shoulderY+3) {
        const t=Math.min(1,(y-shoulderY+4.5)/3.4);
        return [q[0]+(x-q[0])*t,q[1]+(top+.45-q[1])*t,q[2]+(z-q[2])*t];
      }
    }
    return q;
  }
  
  // Kilka promieni z jednego wierzchołka to zapis zaszewki, jeśli ich podstawy
  // trafiają w obrzeże rozpoznanego korpusu, a wierzchołek leży wewnątrz.
  function swMergeDartMarks(pieces) {
    const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    const result=pieces.slice();
    for (const pc of pieces) {
      if(pc.role || !/^element [0-9]+$/i.test(pc.name || '')) continue;
      const rays=pc.prims.filter(q=>q.pts);
      if(rays.length<2 || rays.length>4 || rays.some(q=>q.pts.length!==2)) continue;
      const end=rays[0].pts.find(t=>rays.every(q=>q.pts.some(p=>dist(t,p)<.2)));
      if(!end) continue;
      const feet=rays.map(q=>dist(q.pts[0],end)>.2?q.pts[0]:q.pts[1]);
      const spread=Math.max(...feet.flatMap(a=>feet.map(b=>dist(a,b))));
      if(spread<1.1 || spread>8) continue;
      const host=result.find(p=>{
        if(!p || !['F','B'].includes(p.role)) return false;
        const b=p.box;
        if(end[0]<=b.x0 || end[0]>=b.x1 || end[1]<=b.y0 || end[1]>=b.y1) return false;
        const ring=swRing(p); if(!ring) return false;
        const closed=ring.pts.concat([ring.pts[0]]);
        let inside=false;
        for(let i=1;i<closed.length;i++) {
          const a=closed[i-1],z=closed[i];
          if((a[1]>end[1])!==(z[1]>end[1]) && end[0]<(z[0]-a[0])*(end[1]-a[1])/(z[1]-a[1])+a[0]) inside=!inside;
        }
        return inside && feet.every(q=>circleProject(q,closed).dist<1.65);
      });
      if(host) {result[result.indexOf(host)]=Object.assign({},host,{prims:host.prims.concat(rays.map(q=>Object.assign({},q,{s:'aux'})))});result[result.indexOf(pc)]=null;}
    }
    return result.includes(null)?result.filter(Boolean):pieces;
  }
