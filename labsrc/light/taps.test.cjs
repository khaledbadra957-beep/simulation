// Exercise the actual card definitions and lesson calculations without a browser.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const src=fs.readFileSync(__dirname+'/lab.js','utf8');
const end=src.indexOf('const kits=');
assert.ok(end>0);
const {scenes,parts,values}=vm.runInNewContext(src.slice(0,end)+
 '\n({scenes,parts:partList,values:lightValues})',{tab:'test',sup:String,sci:n=>String(n)});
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
test('An isotropic 1750 lm lamp gives the three Example 1 readings',()=>{
 for(const [r,lux] of [[1,139],[2,34.8],[2.5,22.3]]){
  const s={...preset('lamp'),r};
  near(+values(s).E.toPrecision(3),lux);
  assert.equal(parts('lamp',s).find(p=>p.key==='spot').value,'E = '+lux+' lx');
  assert.equal(scenes.lamp.render(s).meters[2][1],lux+' lx');
 }
});
test('Malus’s law covers aligned, half light and crossed axes',()=>{
 for(const [angle,f] of [[0,1],[45,.5],[90,0],[135,.5],[180,1]])near(values({angle}).fraction,f);
});
test('Hydrogen shifts to longer wavelengths for recession',()=>{
 const s=preset('shift');
 near(values(s).wave,496.611);
 assert.equal(scenes.shift.render(s).meters[2][1],'496.6 nm');
 near(values({speed:0}).wave,486);
 assert.ok(values({speed:-s.speed}).wave<486);
});
