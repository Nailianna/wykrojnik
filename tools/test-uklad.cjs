const W=require('../engine.js'),assert=require('node:assert/strict');require('../cutting.js');require('../tiles-import.js');
const r=(id,w,h,n,fold=false)=>({id,name:id,cut:'wytnij '+n+'×'+(fold?' ze złożenia':''),prims:[{t:'poly',s:'cut',pts:[[0,0],[w,0],[w,h],[0,h],[0,0]]},...(fold?[{t:'poly',s:'fold',pts:[[0,0],[0,h]]}]:[])]});
for(const width of [110,140,150])for(const flatOnly of [false,true]){
 const pcs=[r('góra',20,38,1,true),r('tyły',25,35,2),r('dol',46,72,2,true)];
 const p=W.fabricPlan(pcs,width,flatOnly);assert(p.len>0);assert(!flatOnly||!p.folded);
 for(const [i,a] of p.placements.entries()){
  assert(a.x>=0&&a.x+a.w<=p.width+.01);if(a.lock)assert.equal(a.x,0);
  for(const b of p.placements.slice(i+1))assert(a.x+a.w<=b.x||a.y+a.h<=b.y||b.x+b.w<=a.x||b.y+b.h<=a.y);
 }
}
assert.equal(W.fabricPlan([r('szeroki',160,200,1)],140).len,null);
const pages=[{pn:1,x0:0,w:21,h:29.7},{pn:2,x0:24,w:21,h:29.7}];
const paths=[{pn:1,l:'S',pts:[[20,6],[18,6],[18,12],[20,12]]},{pn:2,l:'S',pts:[[25,12],[29,12],[29,6],[25,6]]}];
const joined=W.joinTiles({pages,paths,all:[],sizes:['S']},{first:1,last:2,cols:2,left:1,right:1,top:1,bottom:1,layer:'S'});
assert.equal(joined.width,38);assert.equal(joined.paths.length,1);
const pts=joined.paths[0].pts;assert.deepEqual(pts[0],pts.at(-1));
assert.equal(Math.max(...pts.map(p=>p[0]))-Math.min(...pts.map(p=>p[0])),6);
console.log('Plan beli i składanie dwóch kartek z kontrolą wymiarów OK.');
