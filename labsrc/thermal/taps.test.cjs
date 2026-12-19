const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(__dirname+'/lab.js','utf8');
const lessons=src.slice(0,src.indexOf('const kits='));
const quiz=src.slice(src.indexOf('const pick=list'),src.indexOf('let round='));
const {scenes,table,heatFor,heating,unknown,balance,mix,snow,blocks,firstLaw,partList,GEN,energy}=vm.runInNewContext(
 lessons+quiz+'\n;({scenes,table,heatFor,heating,unknown,balance,mix,snow,blocks,firstLaw,partList,GEN,energy})',
 {tab:'curve',sup:e=>String(e).split('').map(k=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+k]).join('')});
const preset=(id,i=0)=>scenes[id].presets[i][2];
test('Every bilingual story has bounded controls, part cards and up to three readings',()=>{
 for(const [id,lesson] of Object.entries(scenes)){
  for(const [en,ar,s] of lesson.presets){
   assert.ok(en&&ar);
   const fields=lesson.fields(s);
   for(const [k,,,min,max] of fields)assert.ok(s[k]>=min&&s[k]<=max,k);
   for(const p of partList(id,s)){
    assert.ok(p.title&&p.note);
    for(const k of p.fields)assert.ok(fields.some(f=>f[0]===k),k);
   }
   const model=lesson.render(s);
   assert.ok(model.meters.length<=3&&!/NaN|undefined|Infinity/.test(JSON.stringify(model)));
  }
 }
});
test('Table 1, the 5 K water calculation and Example 1',()=>{
 assert.deepEqual(Array.from(table,row=>row[2]),[897,376,710,385,840,2060,450,130,2450,235,2020,4180,388]);
 assert.equal(heatFor(preset('specific')),209000);
 assert.equal(energy(heatFor(preset('specific',1))),'1.79 × 10⁵ J');
});
test('Identical blocks equilibrate at the midpoint',()=>{
 const [a,b]=blocks({...preset('heat',1),p:100});assert.equal(a,320);assert.equal(a,b);
});
test('Example 2 balances heat throughout the transfer and identifies iron',()=>{
 const C=unknown(.50,.10,15,62,16);
 assert.equal(Math.round(C),454);
 assert.equal(balance(.5,.1,15,62,C),16);
 assert.equal([...table].sort((a,b)=>Math.abs(a[2]-C)-Math.abs(b[2]-C))[0][0],'Iron');
 for(const p of [0,15,50,100]){
  const {warm,Q}=mix({...preset('cup'),p});assert.ok(Math.abs(.1*C*(62-warm)-Q)<1e-9);
 }
});
test('Constant heat rate, two plateaus and Example 3',()=>{
 const v=heating(1,0);
 assert.equal(v.T,243);assert.deepEqual(Array.from(v.q.slice(0,4)),[61800,334000,418000,2260000]);
 for(const q of [70000,390000,900000,3000000])assert.equal(heating(1,q*100/v.total).T,q<400000?273:373);
 const [a,b]=snow(1.5,70);
 assert.equal(energy(a),'5.01 × 10⁵ J');assert.equal(energy(b),'4.39 × 10⁵ J');
 assert.equal(energy(a+b),'9.40 × 10⁵ J');assert.equal(heating(1.5,100,70).T,343);
});
test('Work out reduces internal energy, work in increases it',()=>{
 assert.equal(firstLaw(600,200),400);assert.equal(firstLaw(0,-200),200);
});
test('All ten randomized questions offer four distinct answers',()=>{
 assert.equal(GEN.length,10);
 for(let i=0;i<100;i++)for(const make of GEN){
  const [q,options,why]=make();assert.ok(q.en&&q.ar&&why);
  assert.equal(new Set(options).size,4);assert.doesNotMatch(options.join(),/NaN|Infinity/);
 }
});
