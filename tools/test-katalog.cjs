const assert=require('node:assert/strict');
const W=require('../engine.js');require('../catalog.js');
const models=[
  {name:'Niski profil testowy',og:84,ot:68,ob:92,wb:15,wzrost:154,adv:{Dps:40,Dts:36}},
  {name:'Wysoki profil testowy',og:90,ot:70,ob:100,wb:22,wzrost:178,adv:{Dps:47,Dts:42}},
  {name:'Inne proporcje',og:108,ot:98,ob:104,wb:17,wzrost:158,adv:{Dps:46,Dts:37}}
];
const defaults={dl:58,kn:55,gf:9,fac:'laczone',facW:5,flare:0,gora:'ramiona',bk:'prosta',bh:6,gr:5,gh:9,gd:11,gg:5,gp:6,ram:'brak',ramW:1,rekL:0,dol:'',fit:'regular',baza:'wlasna',extras:[],rek:'brak',mank:false,bok:0,ff:1,zp:'bok',kol:'brak',kolW:3,rozp:0,nk:'okragly',nkb:'okragly',nd:0,nw:0,nb:0,luzG:4,luzB:2,luzT:1,saSzew:1.5,saTalia:1,saDol:4,pasek:3};
let n=0;
function draft(id,m,studio={},changes={}){
 const st=W.catalog.find(s=>s.id===id),p={...defaults,dl:st.dl||58,flare:st.flare||0,...st.preset,studio,...changes};
 const d=W.draft(m,p,id);assert(d.pieces.length,id);
 assert.equal(new Set(d.pieces.map(x=>x.id)).size,d.pieces.length,id+' duplikat części');
 for(const q of d.pieces){
  assert(q.box.x1>q.box.x0 && q.box.y1>q.box.y0,id+' '+q.id+' rozmiar');
  for(const prim of q.prims.filter(x=>x.t==='poly'))assert(prim.pts.flat().every(Number.isFinite),id+' '+q.id+' kontur');
 }
 n++;return d;
}
assert.equal(W.catalog.filter(e=>e.group!=='Gorsety').length,30);
for(const m of models){
 for(const s of W.catalog)draft(s.id,m);
 const combined=draft('su_polkole',m,{upper:'straps',lower:'kolo2',pocket:'boczna'});
 const plain=draft('su_polkole',m,{upper:'straps',lower:'kolo2'});
 const small=draft('su_polkole',m,{upper:'straps',lower:'kolo2'},{dl:53});
 const ring=d=>d.pieces.find(x=>x.id==='klosz');
 assert.equal(combined.sil.frac,2);assert(combined.pieces.find(x=>x.id==='stanik-ramiaczko'));
 assert(combined.pieces.find(x=>x.id==='pocket-bag'));assert(!plain.pieces.find(x=>x.id==='pocket-bag'));
 assert(ring(combined).prims.some(x=>x.text==='koniec kieszeni'));
 assert(Math.abs(ring(plain).box.x1-ring(small).box.x1-5)<.01);
 assert.deepEqual(ring(plain).ed[0],ring(small).ed[0]);
 const rag=draft('to_raglan',m);assert(rag.pieces.some(x=>x.id==='raglan-przod'));assert(rag.pieces.some(x=>x.id==='raglan-tyl'));
 for(const id of ['go_pod','go_nad']){
  const d=draft(id,m,{lower:'kolo2',skirtLength:66});
  assert(ring(d));const row=d.info.rows.find(r=>r[0].startsWith('Linia doszycia'));assert(Math.abs(row[1]-row[2])<.01);
 }
 for(const id of ['to_shirt','to_jacket','to_hood'])assert(draft(id,m,{zip:'on'}).pieces.some(x=>x.id==='front-band'),id+' otwarcie');
}
console.log(n+' konstrukcji katalogowych na 3 profilach. Kontury, składanie, kieszenie, raglan i gorsety OK.');
