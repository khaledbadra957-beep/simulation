// Exercise the actual card definitions and lesson calculations without a browser.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const src=fs.readFileSync(__dirname+'/lab.js','utf8');
const end=src.indexOf('const kits=');
assert.ok(end>0);
const {scenes,parts,values}=vm.runInNewContext(src.slice(0,end)+
 '\n({scenes,parts:partList,values:machineValues})',{tab:'test',sup:String,sci:n=>String(n)});
const near=(a,b,tolerance=1e-8)=>assert.ok(Math.abs(a-b)<tolerance,a+' vs '+b);
const preset=(id,i=0)=>scenes[id].presets[i][2];

test('Each card is linked to the current preset and no more than two inputs',()=>{
 for(const [id,lesson] of Object.entries(scenes)){
  for(const [,,s] of lesson.presets){
   const inputs=lesson.fields(s).map(f=>f[0]);
   const cards=parts(id,s);
   assert.ok(cards.length);
   assert.equal(new Set(cards.map(p=>p.key)).size,cards.length);
   for(const card of cards){
    assert.ok(card.note&&card.title&&!/NaN|undefined/.test(card.value));
    assert.ok(card.fields.length<=2);
    for(const key of card.fields)assert.ok(inputs.includes(key)&&Number.isFinite(s[key]),key);
   }
   assert.ok(lesson.render(s).meters.length<=3);
  }
 }
});
test('Work is signed area and only the component along motion counts',()=>{
 const crate=preset('work'),puck=values(preset('work',1)),boat=values(preset('work',2));
 near(Math.round(values(crate).fx),113);
 near(puck.W,.675);
 near(Math.sqrt(2*puck.W/.105),3.59,.005);
 near(+boat.W.toPrecision(3),6930);
 near(values({...crate,a:90}).W,0);
 assert.ok(values({...crate,a:150}).W<0);
 near(values({...crate,mass:2*crate.mass}).acc,values(crate).acc/2);
});
test('The elevator does the same work in half the time at twice the power',()=>{
 const s=preset('power');
 near(s.F*s.h,108000);
 near(values(s).power,7200);
 near(values({...s,t:s.t/2}).power,14400);
});
test('Strands or lever lengths set ideal advantage and losses increase effort',()=>{
 for(const [i,ima] of [1,2,4,3,6].entries()){
  const s=preset('machines',i);
  near(values(s).ima,ima);
  near(values({...s,loss:50}).effort,2*s.load/ima);
 }
});
test('Example 7 preserves the four results before either radius is changed',()=>{
 const s=preset('bike'),v=values(s);
 near(+v.ratio.toPrecision(3),.112);
 near(+v.bikeMA.toPrecision(3),.107);
 near(+v.force.toPrecision(3),16.5);
 near(+v.travel.toPrecision(3),1.57);
 near(values({...s,rim:s.rim*2}).travel,v.travel/2);
});
