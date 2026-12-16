// node --test labsrc/optics/mirrors.test.cjs
// Mr Khaled's curved-mirror reference sheet. Use the same model as the generated lab.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'lab.js'),'utf8');
const start=src.indexOf(' const cases=',src.indexOf('const mirrorLesson='));
const end=src.indexOf(' function drawing()',start);
assert.ok(start>0 && end>start);
const model=vm.runInNewContext(src.slice(start,end)+
 '\n({cases,solve,principal,reflectBeam,bounce,doubleMirror,fullBody,imageLayout,projection})');
const {cases,solve,principal,reflectBeam,bounce,doubleMirror,fullBody,imageLayout,projection}=model;
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' ≠ '+b);

test('1. Angles from the normal and the surface',()=>{
 const r=bounce(30);
 near(r.out,30);near(r.fromSurface,60);
});
test('2. Two plane mirrors',()=>{
 const {first,second}=doubleMirror();
 near(first.fromNormal,60);near(second.fromNormal,70);near(second.fromSurface,20);
});
test('3. Specular reflection',()=>{
 near(bounce(45).out,45);
 for(const tilt of [-10,0,8]){
  const r=bounce(45,tilt);near(r.out+tilt,r.fromNormal);
 }
});
test('4. Full body in a plane mirror',()=>{
 /* OWN NUMBERS */
 for(const d of [60,150,280]){
  const p=fullBody(170,155,d);
  near(p.di,-d);near(p.hi,170);near(p.top-p.bottom,85);
 }
});
function checkIntersection(p){
 const img=solve(p);
 for(let id=0;id<4;id++){
  const r=principal(p,id);
  if(r)near(r.hit-img.di*r.slope,img.hi);
 }
}
test('5. All five concave zones and parallel illumination',()=>{
 const f=10,h=5;
 for(const [d,di,m] of [[30,15,-.5],[20,20,-1],[15,30,-2],[5,-10,2]]){
  const p={d,f,h},img=solve(p);
  near(img.di,di);near(img.m,m);checkIntersection(p);
 }
 assert.equal(solve({f,d:f,h}),null);
 near(solve({f,far:true}).di,f);
});
test('6. Convex images lie behind the mirror between V and F',()=>{
 for(const f of [-4,-6,-10])for(let d=1;d<=45;d++){
  const p={f,d,h:3},{di,m}=solve(p);
  assert.ok(f<di&&di<0&&m>0&&m<1);checkIntersection(p);
 }
});
test('7. Marginal spherical rays cross closer to V, parabolic rays meet at F',()=>{
 const f=10;
 let last=f;
 for(const y of [1,4,8,12]){
  const s=reflectBeam(f,y,false);
  near(Math.hypot(s.nx,s.ny),1);near(Math.hypot(s.dx,s.dy),1);
  assert.ok(s.nx<0&&s.dx<0&&-s.focus<last&&s.focus<0);
  last=-s.focus;
  for(const h of [y,-y])near(reflectBeam(f,h,true).focus,-f);
 }
});
const expected=[[30,-2,-10],[-10,2,8],[12,-.5,-2],null,[-2,2/3],[6,-.5,-1.5],[-3,.25,.75]];
expected.forEach((target,i)=>test((i+8)+'. Worked example',()=>{
 const [f,d,h=4]=cases[i],p={f,d,h},img=solve(p);
 if(!target){
  assert.equal(img,null);assert.equal(solve({...p,d:f*1.0005}),null);
  near(principal(p,0).slope,principal(p,1).slope);
  assert.equal(principal(p,2),null);return;
 }
 near(img.di,target[0]);near(img.m,target[1]);
 if(target.length>2)near(img.hi,target[2]);
 checkIntersection(p);
}));

test('Dragging through F keeps the virtual image visible at half the focal length',()=>{
 for(const [w,h] of [[353,232],[368,243],[1082,536],[1536,712]]){
  const p={f:10,d:15,h:5},frame=imageLayout(w,h,p,solve(p));
  const heights=[9.9,10,10.1].map(d=>{
   const at={...p,d};return imageLayout(w,h,at,solve(at),frame).u;
  });
  near(heights[0],heights[1]);near(heights[1],heights[2]);
  p.d=5;
  const view=imageLayout(w,h,p,solve(p),frame);
  assert.ok(view.I>view.V&&view.I<w-13&&!view.off);
  near(view.I,imageLayout(w,h,p,solve(p)).I);
 }
});
test('A 35 cm image fits vertically and distant images keep an edge indicator',()=>{
 for(const [w,h] of [[353,232],[1082,536]]){
  const p={f:10,d:14,h:5},img=solve(p),view=imageLayout(w,h,p,img);
  near(img.di,35);near(img.hi,-12.5);
  assert.ok(!view.off&&Math.abs(view.u*img.hi)<h/2-18);
  for(const d of [9.9,10.1]){
   p.d=d;assert.ok(imageLayout(w,h,p,solve(p)).off);
  }
 }
});
test('The projection distinguishes actual light from virtual extensions',()=>{
 for(const [f,d,expected] of [[-4,12,'dark'],[10,5,'dark'],[10,10,'unfocused'],[10,14,'inverted']]){
  assert.equal(projection(solve({f,d,h:5}),false),expected);
 }
 assert.equal(projection(solve({f:10,far:true}),true),'point');
});

// Optical bench. Use the same presets, projection and labels as the running lab.
const benchModel=vm.runInNewContext(
 src.slice(src.indexOf('const qn='),src.indexOf('function alpha2('))+
 src.slice(src.indexOf('const rad='),src.indexOf('const qn='))+
 src.slice(src.indexOf('const word='),src.indexOf('function transmit('))+
 src.slice(src.indexOf('function makeModel('),src.indexOf('/* OWN NUMBERS */ // Visual design: rail'))+
 src.slice(src.indexOf('function project2('),src.indexOf('function mirrorSymbols('))+
 src.slice(src.indexOf('function lensLabels('),src.indexOf('function diagram('))+
 '\n({imageBench,mirrorPlot,project2,lensLabels,makeModel,turnMirror,mirrorBaseCm,benchReadings,editBench})'
);
test('The security mirror keeps the forklift, image, F and C in the graph',()=>{
 const m=benchModel.imageBench({mode:3,distance:40},true);
 assert.deepEqual(Array.from(m.rows,r=>r[1]),['2.0 m','−0.50 m','−0.40 m','0.200','0.40 m','1.00 m']);
 const {map,marks}=benchModel.mirrorPlot({w:486,h:467},m);
 const forklift=m.items.find(o=>o.kind==='forklift');
 const image=m.items.find(o=>o.kind==='forkliftImage');
 assert.ok(map([0,0])[1]-map([0,forklift.size])[1]>150);
 const [f,c]=marks.map(p=>map([p.x,0])[0]);
 assert.ok(map([0,0])[0]<map([image.x,0])[0]&&map([image.x,0])[0]<f&&f<c);
});
test('The bench keeps the same scale on both axes throughout the distance slider',()=>{
 for(const mode of [0,2,3])for(let distance=10;distance<=200;distance+=.5){
  const m=benchModel.imageBench({mode,distance},true);
  for(const [w,h] of [[353,268],[486,467],[690,695]]){
   const {map,marks}=benchModel.mirrorPlot({w,h},m);
   near(map([1,0])[0]-map([0,0])[0],map([0,0])[1]-map([0,1])[1]);
   const points=m.rays.flatMap(r=>r.points.slice(0,2)).concat(m.extensions.map(e=>e.b),marks.map(p=>[p.x,0]));
   for(const point of points){
    const [x,y]=map(point);
    assert.ok(x>=0&&x<=w&&y>=0&&y<=h-40);
   }
  }
 }
});

test('The turning mirror normal is perpendicular and bisects the actual rays',()=>{
 for(let turn=-35;turn<=35;turn++){
  const m=benchModel.turnMirror({turn}),{angle,turn:a}=m.reflection;
  const t=m.items.find(o=>o.kind==='mirror').angle;
  const nx=-Math.cos(a),ny=-Math.sin(a);
  near(-nx*Math.sin(t)+ny*Math.cos(t),0);
  const [source,,end]=m.rays[0].points;
  for(const [x,y] of [source,end])near((nx*x+ny*y)/Math.hypot(x,y),Math.cos(angle));
  near(angle*180/Math.PI,52-turn);
  assert.equal(m.rows[1][1],'90°');
  assert.equal(m.rows[2][1],m.rows[3][1]);
  const {map}=benchModel.mirrorPlot({w:340,h:265},m);
  near(map([1,0])[0]-map([0,0])[0],map([0,0])[1]-map([0,1])[1]);
 }
});
test('Centimetres reach the concave focus and centre, and preserve security mirror metres',()=>{
 function at(mode,cm){
  const distance=Number((cm*100/benchModel.mirrorBaseCm(mode)).toPrecision(15));
  return benchModel.imageBench({mode,distance},true);
 }
 assert.equal(at(2,10).rows[2][1],'∞');
 assert.equal(at(2,20).rows[2][1],'20.0 cm');
 assert.equal(at(2,12.5).rows[2][1],'50.0 cm');
 assert.equal(at(0,15).rows[1][1],'−15.0 cm');
 assert.equal(at(3,200).rows[0][1],'2.0 m');
 assert.equal(at(3,200).rows[2][1],'−0.40 m');
});

// Ruler origins are illustrative. /* OWN NUMBERS */
function exercise(mode,mirror=true){
 let params={mode,distance:100};
 return {
  read(){return benchModel.imageBench(params,mirror).readings},
  enter(key,n){
   const edit=benchModel.editBench(this.read(),mirror,key,n);
   if(edit.error)return edit.error;
   params={...params,...edit};
  }
 };
}
test('Example 8 on a ruler: C sets F and an image distance is not a ruler mark',()=>{
 const b=exercise(2);
 b.enter('v',40);b.enter('object',25);b.enter('twice',20);
 const r=b.read();
 near(r.d,15);near(r.focus,30);near(r.f,10);near(r.di,30);near(r.image,10);
 b.enter('focus',32);near(b.read().twice,24);
 b.enter('object',32);assert.equal(b.read().image,Infinity);
 b.enter('object',36);near(b.read().image,48);
});
test('The mirror type fixes the side of C. Invalid edits preserve the construction',()=>{
 const b=exercise(3);
 b.enter('radius',12);b.enter('cm',3);
 const r=b.read();near(r.f,-6);near(r.di,-2);near(r.image,r.v+2);
 assert.equal(b.enter('twice',r.v-12),'side');
 assert.equal(b.enter('object',r.v),'object');
 assert.equal(b.enter('f',6),'sign');near(b.read().f,-6);
 b.enter('twice',r.v+16);near(b.read().focus,r.v+8);
});
test('Lens readings work on either side. Moving the lens keeps its focal length',()=>{
 const b=exercise(0,false);
 b.enter('v',50);b.enter('object',20);b.enter('focus',35);
 near(b.read().image,80);near(b.read().twice,20);
 b.enter('twice',80);near(b.read().focus,65);near(b.read().image,80);
 b.enter('v',60);near(b.read().object,20);near(b.read().f,15);near(b.read().image,84);
 const negative=exercise(1,false);negative.enter('focus',24);
 near(negative.read().di,-6.4);near(negative.read().image,25.6);
});
test('A plane mirror has no finite focal mark and its image is behind the mirror',()=>{
 const b=exercise(0);b.enter('v',25);b.enter('object',5);
 assert.equal(b.read().f,Infinity);near(b.read().image,45);
});

test('The lens inset separates an object at 2F from the 2F label',()=>{
 const {makeModel,project2,lensLabels}=benchModel;
 // The object and its image are each 30 cm from a 15 cm lens. /* OWN NUMBERS */
 const m=makeModel('lenses',{mode:0,distance:93.75,bench:{v:50,f:15,side:-1}});
 for(const lang of ['en','ar']){
  const labels=[],V={w:322,h:206};
  const ctx={measureText:text=>({width:text.length*8}),beginPath(){},moveTo(){},lineTo(){},stroke(){},arc(){},fill(){},strokeText(){},
   fillText(text,x,y){labels.push({text,x,y})}};
  lensLabels(ctx,V,m,project2(V,m),lang);
  assert.equal(labels.filter(p=>p.text==='2F').length,2);
  const object=labels.find(p=>p.text===(lang==='ar'?'الجسم':'Object'));
  for(const mark of labels.filter(p=>p.text==='2F'))assert.ok(Math.abs(mark.y-object.y)>=18);
 }
});

test('Changing candle height scales the image without moving its focus',()=>{
 const p={mode:2,distance:100,objectHeight:4};
 const m=benchModel.imageBench(p,true);
 near(m.readings.f,10);
 near(m.readings.di,15);
 assert.equal(m.rows.find(([k])=>k.en==='Image height')[1],'−2.0 cm');
 const object=m.items.find(o=>o.kind==='candle'),image=m.items.find(o=>o.kind==='image');
 near(image.size/object.size,-.5);
});

test('Ray visibility keeps the optical construction and virtual image unchanged',()=>{
 for(const [mode,mirror] of [[0,true],[2,true],[3,true],[0,false],[1,false]]){
  const params={mode,distance:100,objectHeight:1.5};
  const base=benchModel.imageBench(params,mirror);
  for(const hiddenRays of [1,2,4,7]){
   const m=benchModel.imageBench({...params,hiddenRays},mirror);
   assert.equal(m.hiddenRays,hiddenRays);
   assert.deepEqual(m.rays,base.rays);
   assert.deepEqual(m.extensions,base.extensions);
   assert.deepEqual(m.rows,base.rows);
   near(m.end,base.end);
  }
 }
});
