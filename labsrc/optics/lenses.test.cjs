// node --test labsrc/optics/*.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'lab.js'),'utf8');
function part(first,last){
 const i=src.indexOf(first),j=src.indexOf(last,i+1);
 assert.ok(i>=0&&j>i,first);
 return src.slice(i,j);
}
const {thinLens,bendAngles,shortNumber,lensFrame,indices,quiz}=vm.runInNewContext(
 part('const rad=','function alpha2(')+part('const word=','const laws=')+
 part('function lensImage(','function mirrorBaseCm(')+part('function transmit(','function refractionBench(')+
 part('function shortNumber(','function revealTab(')+'const opticsLang="en";'+
 part('const quiz=','let question=')+
 '({thinLens,bendAngles,shortNumber,lensFrame,indices,quiz:GEN.map(q=>q())})');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' ≠ '+b);
test('Readout precision leaves signs and whole centimetres intact',()=>{
 assert.equal(shortNumber(37.143),'37.1');
 assert.equal(shortNumber(-1.857,2),'−1.86');
 assert.equal(shortNumber(30),'30');
 assert.equal(shortNumber(-0.001),'0');
});
test('Example 5 uses full precision for the image and rounds only the readout',()=>{
 const {image}=thinLens(8,32,3);
 near(image.di,32/3);near(image.m,-1/3);near(image.hi,-1);
 assert.equal(shortNumber(image.di),'10.7');
 assert.equal(shortNumber(image.m,2),'−0.33');
});
test('The three principal rays meet at the calculated image or its backward extension',()=>{
 for(const f of [-15,-8,-3,3,8,15])for(const d of [1,.5*Math.abs(f),1.5*Math.abs(f),2*Math.abs(f),45]){
  const {image,rays}=thinLens(f,d,3);
  near(1/f,1/d+1/image.di);near(image.m,-image.di/d);
  near(image.hi/3,image.m);
  assert.equal(rays.length,3);
  for(const {hit,slope} of rays){
   near(hit+image.di*slope,image.hi);
   near(slope,(hit-3)/d-hit/f);
  }
  assert.equal(image.di<0,f<0||d<f);
  if(f<0)assert.ok(image.m>0&&image.m<1);
  if(d===2*f)near(image.m,-1);
 }
});
test('At F the convex lens has parallel outgoing rays and no finite image',()=>{
 const {image,rays}=thinLens(8,8,3);
 assert.equal(image,null);assert.equal(rays.length,2);near(rays[0].slope,rays[1].slope);
 assert.ok(thinLens(-8,8,3).image);
});
test('F, 2F, object and focal handle stay in the drawing on phone and laptop',()=>{
 for(const w of [353,368,1082])for(const f of [-15,-3,3,8,15])for(const d of [1,3,7.9,8,8.1,30,45]){
  const h=7,{image}=thinLens(f,d,h);
  const {centre,k,u,axis}=lensFrame(w,276,{d,f,h},image);
  for(const x of [-d,-2*f,-f,f,2*f])assert.ok(centre+k*x>=24&&centre+k*x<=w-24);
  assert.ok(axis-u*h>=44);
 }
});
test('Module 16 media, angles and existing Challenge choices agree',()=>{
 const check=(question,expected)=>{
  const [,answers,index]=quiz.find(([q])=>q.includes(question));
  assert.equal(answers[index],expected);
 };
 assert.equal(indices[0],1);assert.equal(indices[1],1.33);
 assert.equal(indices[3],1.52);assert.equal(indices[6],2.42);
 const glass=bendAngles(0,3,30);
 assert.equal(glass.refracted.toFixed(1),'19.2');assert.equal(glass.critical,null);
 assert.equal(bendAngles(1,0,30).critical.toFixed(1),'48.8');
 assert.equal(bendAngles(6,0,15).critical.toFixed(1),'24.4');
 check('float glass from air','19.2°');check('critical angle from water','48.8°');
 check('24.4° critical','Diamond');check('Example 5','10.7 cm');
});
test('Snell’s law, grazing transmission and total internal reflection for all media pairs',()=>{
 indices.forEach((n1,from)=>indices.forEach((n2,to)=>{
  for(let angle=0;angle<=89;angle++){
   const {critical,refracted}=bendAngles(from,to,angle);
   assert.equal(critical===null,n1<=n2);
   if(critical!==null&&angle>critical)assert.equal(refracted,null);
   else near(n1*Math.sin(angle*Math.PI/180),n2*Math.sin(refracted*Math.PI/180));
  }
  if(n1>n2){
   const {critical}=bendAngles(from,to,0);
   assert.ok(Math.abs(bendAngles(from,to,critical).refracted-90)<.00001);
   assert.equal(bendAngles(from,to,critical+.001).refracted,null);
  }
 }));
});
