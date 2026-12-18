const bi=(en,ar)=>({en,ar});
let lang='en';
try{if(localStorage.getItem('site-lang')==='ar')lang='ar'}catch{}
const tr=(en,ar)=>lang==='ar'?ar:en;
const isolate=text=>`\u2066${text}\u2069`;
const math=text=>`<bdi dir="ltr">${text}</bdi>`;

const fmt=(n,d=2)=>Number(n.toFixed(d)).toString().replace('-','−');
const sig=n=>n===0?'0':Math.abs(n).toPrecision(3).replace(/e\+(\d+)/,(_,e)=>' × 10'+sup(e));
const deg=Math.PI/180;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const label=(x,y,t,cls='')=>`<text x="${x}" y="${y}" class="${cls}">${t}</text>`;
const path=(d,c='var(--ink)',width=3,more='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const disk=(x,y,r,fill,edge='none',w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${edge}" stroke-width="${w}"/>`;
const ink='var(--ink)',paper='var(--stage)',soft='var(--accent-soft)',accent='var(--accent)',hot='var(--c-terra)',gold='var(--c-ochre)',line='var(--line)',muted='var(--muted)';
const dash='stroke-dasharray="7 8"';
const bar=(x,y,w,h,fill,r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}"/>`;
function arrow(x,y,u,v,c){
 const len=Math.hypot(u,v),a=Math.atan2(v,u)/deg;
 if(len<1)return '';
 return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${Math.min(len/20,1)})">${path('M0 0H'+(Math.max(len,20)-10),c,5)}<path transform="translate(${Math.max(len,20)} 0)" d="M0 0L-17 -8V8Z" fill="${c}"/></g>`;
}

// The same named targets work with touch on the drawing and Enter in the key.
const part=(key,title,note,fields=[],value='')=>({key,title,note,fields,value});
const pickShape=(key,shape)=>`<g data-part="${key}" class="target">${shape}</g>`;
const hitBox=(key,x,y,w,h)=>pickShape(key,bar(x,y,w,h,'transparent',0));
const hitDisc=(key,x,y,r)=>pickShape(key,disk(x,y,r,'transparent'));
const hitLine=(key,x,y,u,v,w=36)=>pickShape(key,path(`M${x} ${y}L${u} ${v}`,'transparent',w));
function drawing(id,s,model){
 const {svg}=model;
 const {frames,hits}=targets(id,s);
 const view=frames.map(([x,y,w,h])=>`<svg viewBox="${x} ${y} ${w} ${h}" role="img" aria-label="${model.title}" preserveAspectRatio="xMidYMid meet" style="--aspect:${w}/${h}">
  <svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden">${svg}${hits}</svg></svg>`);
 return view.join('');
}
function tools(T,world){
 const V=(...p)=>new T.Vector3(...p),lite=false,mats=new Map(),shapes=new Map();
  function reuse(key,fn){
   if(!shapes.has(key))shapes.set(key,fn());
   return shapes.get(key);
  }
  function material(c){
   if(c.isMaterial)return c;
   if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.42,metalness:.12}));
   return mats.get(c);
  }
  function put(o,p,g=world){o.position.set(...p);g.add(o);return o}
  function group(p=[0,0,0],g){return put(new T.Group(),p,g)}
  function mesh(geo,c,p=[0,0,0],g){return put(new T.Mesh(geo,material(c)),p,g)}
  function box(c,p,size,g){
   const o=mesh(reuse('box',()=>new T.BoxGeometry()),c,p,g);o.scale.set(...size);return o;
  }
  function ball(c,p,r,g){
   const o=mesh(reuse('ball',()=>new T.SphereGeometry(1,lite?12:28,lite?9:20)),c,p,g);
   o.scale.setScalar(r);return o;
  }
  function rod(c,a,b,r,g,tip=1){
   const v=V(...b).sub(V(...a)),m=v.clone().multiplyScalar(.5).add(V(...a));
   const o=mesh(reuse('cyl'+tip,()=>new T.CylinderGeometry(tip,1,1,lite?12:28)),c,m.toArray(),g);
   o.scale.set(r,v.length(),r);o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o;
  }
  function arrow(c,a,b,r=.045,g){
   const v=V(...b).sub(V(...a)),l=v.length();
   if(l<.001)return;
   const q=V(...b).addScaledVector(v,-Math.min(.38,5*r/l)).toArray();
   rod(c,a,q,r,g);rod(c,q,b,r*2.6,g,0);
  }

 // A separate invisible solid makes a thin line easier to hit at any zoom.
 function mark(o,key){o.userData.part=key;return o}
 function hit(key,a,b,r=.19,g){
  const o=rod(0,a,b,r,g);o.visible=false;return mark(o,key);
 }
 function zone(key,p,size,g){
  const o=box(0,p,size,g);o.visible=false;return mark(o,key);
 }
 return {T,box,rod,group,ball,arrow,tr,mesh,put,mark,hit,zone};
}



const names={
 heat:bi('Temperature','درجة الحرارة'),specific:bi('Specific heat','الحرارة النوعية'),
 cup:bi('Calorimeter','المسعر'),curve:bi('Changes of state','تغيرات الحالة'),
 engine:bi('Heat engine','المحرك الحراري'),chal:bi('Challenge','تحدٍّ')
};
const related=()=>topic()==='engine'?`<nav class="related">
 <a href="enthalpy-lab.html">${tr('Enthalpy','المحتوى الحراري')} ↗</a>
 <a href="states-of-matter-lab.html">${tr('States of matter','حالات المادة')} ↗</a>
 <a href="entropy-lab.html">${tr('Entropy','الإنتروبي')} ↗</a></nav>`:'';

// Inspire Physics G11, Module 11. Table 1 in J/(kg·K).
const table=[
 ['Aluminium','الألومنيوم',897],['Brass','النحاس الأصفر',376],['Carbon','الكربون',710],
 ['Copper','النحاس',385],['Glass','الزجاج',840],['Ice','الجليد',2060],['Iron','الحديد',450],
 ['Lead','الرصاص',130],['Methanol','الميثانول',2450],['Silver','الفضة',235],
 ['Steam','بخار الماء',2020],['Water','الماء',4180],['Zinc','الخارصين',388]
];
const water=table[11][2],iron=table[6][2],fusion=334000,vapor=2260000;
const material=i=>tr(table[i][0],table[i][1]);
const heatFor=({m,mat,delta})=>m*table[mat][2]*delta;
const unknown=(mw,ms,c,h,f)=>mw*water*(f-c)/(ms*(h-f));
const balance=(mw,ms,c,h,C)=>(mw*water*c+ms*C*h)/(mw*water+ms*C);
const firstLaw=(Q,W)=>Q-W;
const snow=(m,end)=>[m*fusion,m*water*end];
const energy=q=>Math.abs(q)>=10000?sig(q)+' J':fmt(q,1)+' J';
// SimKit keeps iso private. Isolate numerical expressions in custom Arabic content too.
const iso=isolate;
const stageNames=[['Warming ice','تسخين الجليد'],['Melting','الانصهار'],['Warming water','تسخين الماء'],['Boiling','الغليان'],['Warming steam','تسخين البخار']];
// A further 30 K for the steam segment is an illustrative extension.
function heating(m,p,end){
 const q=[m*table[5][2]*30,m*fusion,m*water*(end||100),m*vapor,m*table[10][2]*30];
 const levels=[243,273,273,273+(end||100),373,403];
 const first=end?1:0,last=end?2:4;
 const total=q.slice(first,last+1).reduce((a,b)=>a+b,0);
 const used=p*total/100;
 let i=first,remainder=used;
 while(i<last&&remainder>=q[i])remainder-=q[i++];
 const ratio=Math.min(1,remainder/q[i]);
 return {q,levels,used,total,first,last,i,ratio,T:levels[i]+(levels[i+1]-levels[i])*ratio};
}
function mix(s){
 const C=s.mystery?unknown(.5,.1,15,62,16):table[s.mat][2];
 const final=balance(s.mw,s.ms,15,s.hot,C);
 const cold=15+(final-15)*s.p/100,warm=s.hot+(final-s.hot)*s.p/100;
 return {C,final,cold,warm,Q:s.mw*water*(cold-15)};
}
// All other initial values and slider ranges are practice data.
const progress=['p','Progress','التقدم',0,100,1,'%'];
const mass=['m','Mass m','الكتلة m',.1,12,.05,'kg',2];
const mat=['mat','Material','المادة',0,12,1,''];
const scenes={
 heat:{
  presets:[['Particle motion','حركة الجسيمات',{K:300}],['Touching blocks','كتلتان متلامستان',{K:350,p:0,blocks:true}],['Heat transfer','انتقال الحرارة',{K:350,transfer:true}]],
  fields:s=>[['K','Temperature T','درجة الحرارة T',s.blocks||s.transfer?300:0,600,1,'K'],...(s.blocks?[progress]:[])],
  tip:s=>s.blocks?tr('Equal blocks exchange heat until both reach the same temperature.','تتبادل كتلتان متماثلتان الحرارة حتى تتساوى درجتا حرارتهما.'):
   s.transfer?tr('Heat passes through metal, travels with moving water and crosses space as radiation.','تنتقل الحرارة عبر المعدن ومع حركة الماء وبالإشعاع عبر الفراغ.'):
   tr('Temperature reflects average particle motion. A bigger muffin holds more thermal energy than a smaller one at the same temperature.','ترتبط درجة الحرارة بمتوسط طاقة حركة الجسيمات. تحتوي قطعة الكعك الأكبر على طاقة حرارية أكبر عند درجة الحرارة نفسها.')
 },
 specific:{
  presets:[['Water · 10.0 kg','الماء · 10.0 kg',{m:10,mat:11,delta:5,start:80}],['1 · Iron skillet','١ · مقلاة حديدية',{m:5.1,mat:6,delta:78,start:295}],['Equal heat','حرارة متساوية',{m:1,mat:11,delta:5,compare:true}]],
  fields:s=>[...(s.compare?[]:[mat]),mass,['delta','Temperature rise ΔT','الزيادة ΔT',1,100,1,'K']],
  tip:s=>s.compare?tr('Give equal masses the same heat. Iron warms more.','أعطِ كتلتين متساويتين كمية الحرارة نفسها. ترتفع درجة حرارة الحديد أكثر.'):
   tr('Specific heat is the heat needed to warm 1 kg by 1 K.','الحرارة النوعية هي الحرارة اللازمة لرفع درجة حرارة كيلوغرام واحد بمقدار كلفن واحد.')
 },
 cup:{
  presets:[['2 · Mystery sample','٢ · عينة مجهولة',{mw:.5,ms:.1,hot:62,p:0,mystery:true}],['Try a material','جرّب مادة',{mw:.5,ms:.1,hot:62,p:0,mat:3}]],
  fields:s=>[...(s.mystery?[]:[mat]),['mw','Water mass','كتلة الماء',.1,1,.05,'kg',2],['ms','Sample mass','كتلة العينة',.05,.5,.05,'kg',2],['hot','Hot sample','العينة الساخنة',25,95,1,'°C'],progress],
  tip:()=>tr('The cup is insulated. Heat lost by the sample equals heat gained by the water.','المسعر معزول. الحرارة التي تفقدها العينة تساوي الحرارة التي يكتسبها الماء.')
 },
 curve:{
  presets:[['Ice to steam','من الجليد إلى البخار',{m:1,p:0}],['3 · Melting snow','٣ · انصهار الثلج',{m:1.5,p:0,end:70}]],
  fields:s=>[mass,progress,...(s.end?[['end','Final temperature','درجة الحرارة النهائية',5,95,5,'°C']]:[])],
  tip:()=>tr('Heat enters at a steady rate. On a flat section the state changes while the temperature stays the same.','تدخل الحرارة بمعدل ثابت. في الجزء الأفقي تتغير الحالة وتبقى درجة الحرارة ثابتة.')
 },
 engine:{
  presets:[['Engine','المحرك',{q:600,w:200}],['Refrigerator','الثلاجة',{q:600,w:200,fridge:true}],['Second law','القانون الثاني',{q:600,T:300,spread:true}]],
  fields:s=>[['q',s.fridge?'Heat removed':'Heat in',s.fridge?'الحرارة المسحوبة':'الحرارة الداخلة',400,1200,20,'J'],s.spread?['T','Cold reservoir','المستودع البارد',250,390,5,'K']:['w','Work W','الشغل W',20,300,10,'J']],
  tip:s=>s.spread?tr('Heat spreads from hot to cold on its own. Entropy measures how energy spreads.','تنتقل الحرارة تلقائيًا من الساخن إلى البارد. يقيس الإنتروبي مدى انتشار الطاقة.'):
   s.fridge?tr('A refrigerator or heat pump uses work to move heat from cold to hot.','تستخدم الثلاجة أو المضخة الحرارية شغلاً لنقل الحرارة من البارد إلى الساخن.'):
   tr('The engine turns part of the heat into work and releases the rest.','يحوّل المحرك جزءًا من الحرارة إلى شغل ويطرح الباقي.')
 }
};
for(const [id,lesson] of Object.entries(scenes))lesson.render=s=>renderThermal(id,s);

function tip(id,s){
 if(id==='heat'&&!s.blocks&&!s.transfer)return tr('Tap the particles to change their temperature.','اضغط على الجسيمات لتغيير درجة حرارتها.');
 if(id==='specific'&&s.selected===1&&s.mat===6)return tr('Heat the cast-iron skillet from 295 K to '+(295+s.delta)+' K.','سخّن مقلاة الحديد الزهر من 295 K إلى '+(295+s.delta)+' K.');
 if(id==='specific'&&s.mat===11&&!s.selected)return tr('Use the temperature change only. At 80 K, water would be ice at ordinary pressure.','استخدم فرق درجة الحرارة فقط. عند 80 K يكون الماء جليدًا في الضغط العادي.');
 if(id==='curve'&&s.end)return tr('Melt snow at 0.0 °C, then warm the water to '+s.end.toFixed(1)+' °C.','أذب الثلج عند 0.0 °C ثم سخّن الماء إلى '+s.end.toFixed(1)+' °C.');
 if(id==='curve')return tr('Use 2D to trace the curve. Open More settings for heat at each stage.','استخدم الرسم ثنائي الأبعاد لتتبّع المنحنى. افتح إعدادات أخرى لرؤية حرارة كل مرحلة.');
 if(id==='cup'&&s.mystery)return tr('Example 2 starts at 15 °C and 62 °C. Which sample gives 16 °C?','يبدأ المثال ٢ عند 15 °C و62 °C. أي عينة تعطي 16 °C؟');
 return scenes[id].tip(s);
}
function glossary(id,s){
 return ({
  heat:tr('T = temperature · K = kelvin · °C = degrees Celsius','T درجة الحرارة · K كلفن · °C درجة سلسيوس'),
  specific:tr('Q = heat · m = mass · C = specific heat · ΔT = temperature change','Q الحرارة · m الكتلة · C الحرارة النوعية · ΔT تغير درجة الحرارة'),
  cup:tr('C = specific heat · Q = heat transferred · J = joule','C الحرارة النوعية · Q الحرارة المنتقلة · J جول'),
  curve:tr('Q = heat · Hf = heat to melt 1 kg · Hv = heat to boil 1 kg','Q الحرارة · Hf حرارة صهر كيلوغرام · Hv حرارة تبخير كيلوغرام'),
  engine:s.spread?tr('ΔS = entropy change · Q = heat received · T = temperature in kelvin','ΔS تغير الإنتروبي · Q الحرارة المكتسبة · T درجة الحرارة بالكلفن'):
   tr('ΔU = change in internal energy · Q = net heat in · W = work out','ΔU تغير الطاقة الداخلية · Q صافي الحرارة الداخلة · W الشغل المبذول من النظام')
 })[id];
}
function cardLabel(key,p,name){return name}
function cardValue(key,s,input){return input.getAttribute('aria-valuetext')}
function valueText(k,s,input){return k==='mat'?material(s.mat):s[k].toFixed(+input.dataset.dp)+' '+input.dataset.unit}
function partList(id,s){
 const p=(key,en,ar,meaning,arabic,fields,value)=>part(key,tr(en,ar),tr(meaning,arabic),fields,value);
 if(id==='heat'){
  if(s.transfer)return [
   p('rod','Conduction','التوصيل','Heat travels along the metal rod.','تنتقل الحرارة على طول القضيب المعدني.',['K']),
   p('flow','Convection','الحمل','Warm water rises. Cooler water sinks.','يرتفع الماء الدافئ ويهبط الماء الأبرد.',['K']),
   p('lamp','Radiation','الإشعاع','Light carries energy through space.','ينقل الضوء الطاقة عبر الفراغ.',['K'])];
  if(s.blocks)return [p('warm','Warm block','الكتلة الدافئة','Heat leaves the warmer block.','تفقد الكتلة الأدفأ حرارة.',['K']),p('cool','Cool block','الكتلة الباردة','Heat flows until the temperatures match.','تنتقل الحرارة حتى تتساوى درجتا الحرارة.',['p'])];
  return [p('gas','Particles','الجسيمات','Faster motion means more kinetic energy on average.','تعني الحركة الأسرع زيادة متوسط الطاقة الحركية.',['K'],s.K+' K = '+fmt(s.K-273)+' °C')];
 }
 if(id==='specific')return [
  p('sample','Sample','العينة','Mass tells us how much material we heat.','تحدد الكتلة كمية المادة التي نسخنها.',s.compare?['m']:['mat','m'],'C = '+table[s.mat][2]+' J/(kg·K)'),
  p('plate','Hot plate','لوح التسخين','More heat gives a larger temperature rise.','تزيد درجة الحرارة عند إضافة مزيد من الحرارة.',['delta'],'Q = '+energy(heatFor(s)))];
 if(id==='cup')return [
  p('sample','Sample','العينة','The warm sample gives heat to water.','تعطي العينة الدافئة حرارة للماء.',['ms','hot']),
  p('water','Water','الماء','The water starts at 15 °C.','تبدأ درجة حرارة الماء عند 15 °C.',['mw','p'],fmt(mix(s).cold)+' °C')];
 if(id==='curve')return [
  p('ice','Water sample','عينة الماء','More mass needs more heat for each stage.','تحتاج الكتلة الأكبر إلى حرارة أكثر في كل مرحلة.',s.end?['m','end']:['m']),
  p('heater','Heater','السخّان','Follow the heat added at a constant rate.','تتبّع الحرارة المضافة بمعدل ثابت.',['p'],energy(heating(s.m,s.p,s.end).used))];
 return [p('source',s.fridge?'Cold space':'Heat source',s.fridge?'الحيز البارد':'مصدر الحرارة','Heat is energy transferred by a temperature difference.','الحرارة طاقة تنتقل بسبب فرق درجة الحرارة.',['q']),
  s.spread?p('sink','Cold reservoir','المستودع البارد','This large body stays at one temperature.','يبقى هذا الجسم الكبير عند درجة حرارة ثابتة.',['T'],'ΔS = '+fmt(s.q/s.T)+' J/K'):
  p('piston','Piston','المكبس',s.fridge?'Work enters the refrigerator.':'The moving piston delivers work.',s.fridge?'يُبذل شغل على الثلاجة.':'يبذل المكبس المتحرك شغلاً.',['w'])];
}


function blocks(s){
 const change=(s.K-290)*s.p/200;
 return [s.K-change,290+change];
}
function renderThermal(id,s){
 let title,svg,eq,steps=[],meters,why=scenes[id].tip(s);
 const meter=(en,ar,value)=>[tr(en,ar),value];
 const num=(x,y,t)=>label(x,y,t,'num');
 if(id==='heat'){
  title=tr('What changes when we add heat?','ماذا يتغير عندما نضيف حرارة؟');
  eq=`T = (${s.K-273} + 273) K = ${s.K} K`;
  meters=[meter('Temperature T','درجة الحرارة T',s.K+' K'),meter('Celsius','سلسيوس',fmt(s.K-273)+' °C')];
  svg=bar(30,55,380,235,soft,18)+repeat(28,i=>{
   const x=60+i%7*53,y=92+Math.floor(i/7)*53,j=s.K/600;
   return arrow(x,y,(i%2?-1:1)*24*j,(i%3-1)*21*j,hot)+disk(x,y,9,accent);
  })+num(220,33,s.K+' K')+num(220,329,fmt(s.K-273)+' °C');
  why=tr('0 K is absolute zero. The motion is a simplified model.','الصفر المطلق هو 0 K. الحركة نموذج مبسّط.');
  if(s.blocks){
   const [a,b]=blocks(s);
   title=tr('When does heat stop flowing?','متى يتوقف انتقال الحرارة؟');
   svg=bar(30,78,190,200,hot)+bar(220,78,190,200,accent)+label(126,192,fmt(a,1)+' K','white')+label(315,192,fmt(b,1)+' K','white')+
    (a>b?arrow(135,52,170,0,gold):num(220,52,tr('Equilibrium','اتزان حراري')))+num(220,323,`T = ${(s.K+290)/2} K`);
   eq=`T = (${s.K} + 290) / 2 = ${(s.K+290)/2} K`;
   meters=[meter('Warm block','الكتلة الدافئة',fmt(a,1)+' K'),meter('Cool block','الكتلة الباردة',fmt(b,1)+' K'),meter('At equilibrium','عند الاتزان',(s.K+290)/2+' K')];why=scenes.heat.tip(s);
  }else if(s.transfer){
   title=tr('How does heat travel?','كيف تنتقل الحرارة؟');
   svg=bar(17,93,116,25,muted)+disk(27,105,18,hot)+arrow(38,62,80,0,hot)+
    path('M162 48V153H276V48',muted,6)+bar(166,73,106,76,soft)+arrow(192,135,0,-50,hot)+arrow(245,84,0,50,accent)+
    disk(365,102,32,gold)+repeat(8,i=>`<g transform="rotate(${45*i} 365 102)">${path('M365 53v-16',gold,5)}</g>`)+
    partList(id,s).map((p,i)=>label(75+i*145,205,p.title)).join('')+num(220,293,s.K+' K');
   why=scenes.heat.tip(s);
  }
 }else if(id==='specific'){
  title=s.compare?tr('Which warms more?','أيهما يسخن أكثر؟'):tr('How much heat does the sample need?','كم تحتاج العينة من الحرارة؟');
  const Q=heatFor(s),C=table[s.mat][2],other=Q/(s.m*iron);
  eq=`Q = mCΔT = ${s.m.toFixed(2)} × ${C} × ${s.delta}`;
  steps=[`Q = ${energy(Q)}`];
  meters=[meter('Specific heat C','الحرارة النوعية C',C+' J/(kg·K)'),meter('Rise ΔT','التغير ΔT',s.delta+' K'),meter('Heat Q','الحرارة Q',energy(Q))];
  svg=bar(50,266,340,53,muted)+bar(66,250,308,16,hot)+disk(350,293,10,gold)+num(220,350,energy(Q));
  if(s.compare){
   svg+=bar(66,114,136,136,soft)+bar(238,114,136,136,line)+num(134,185,s.delta+' K')+num(306,185,fmt(other,1)+' K')+label(134,90,material(11))+label(306,90,material(6));
   meters[0]=meter('Iron ΔT','تغير الحديد',fmt(other,1)+' K');meters[1]=meter('Water ΔT','تغير الماء',s.delta+' K');steps.push(`ΔT = ${fmt(Q)} / (${s.m} × 450)`);
  }else{
   if(s.selected===1&&s.mat===6)svg+=bar(70,172,240,78,ink,27)+bar(286,170,145,22,muted,11);
   else svg+=bar(116,100,208,150,soft,20)+repeat(4,i=>arrow(150+i*47,222,0,-s.delta*.84-8,hot));
   svg+=label(220,45,material(s.mat))+num(220,80,s.m.toFixed(2)+' kg')+num(220,138,'ΔT = '+s.delta+' K');
   steps.unshift(`ΔT = ${s.start+s.delta} − ${s.start} = ${s.delta} K`);
   if(!s.selected&&s.mat===11&&s.delta===5)why=tr('The book uses 80 K to 85 K. Use the 5 K change for the calculation. At ordinary pressure water would be ice here.','يستخدم الكتاب 80 K و85 K. نستخدم الفرق 5 K للحساب. عند الضغط العادي يكون الماء جليدًا هنا.');
  }
 }else if(id==='cup'){
  const {cold,warm,Q,final,C}=mix(s);
  title=tr('Where did the heat go?','أين ذهبت الحرارة؟');
  svg=bar(69,62,302,254,ink,26)+bar(84,76,272,220,paper)+bar(84,145,272,151,soft)+
   bar(127,157,100,77,hot)+label(177,201,fmt(warm,1)+' °C','white')+num(274,269,fmt(cold,1)+' °C')+
   path('M290 32V210',muted,14)+path(`M290 210V${210-1.6*cold}`,hot,7)+disk(290,210,13,hot)+label(163,44,s.ms.toFixed(2)+' kg')+label(220,344,s.mw.toFixed(2)+' kg');
  meters=[meter('Sample','العينة',fmt(warm,2)+' °C'),meter('Water','الماء',fmt(cold,2)+' °C'),meter('Lost = gained','المفقودة = المكتسبة',energy(Q))];
  eq='m₁C₁(T − 15) = m₂C₂(T₂ − T)';
  steps=[`T = ${fmt(final,3)} °C`,`Q = ${s.mw} × 4180 × ${fmt(final-15,4)} J`];
  if(s.mystery){
   steps.push(`C = Q / (${s.ms} × (${s.hot} − ${fmt(final,4)}))`,`C ≈ ${Math.round(C)} J/(kg·K)`);
   why=tr('Compare with Table 1. Iron at 450 is closest.','قارن بالجدول ١. الحديد هو الأقرب بقيمة 450.');
  }else why=material(s.mat)+' · '+C+' J/(kg·K)';
 }else if(id==='curve'){
  const v=heating(s.m,s.p,s.end);
  title=tr('Why does the temperature stay flat?','لماذا تثبت درجة الحرارة؟');
  const y=T=>292-(T-243)*1.45,x=q=>57+350*q/v.total;
  let q=0,d=`M57 ${y(v.levels[v.first])}`;
  svg=path('M57 33V292H411',muted)+label(32,28,'T (K)')+label(220,344,tr('Heat added (J)','الحرارة المضافة (J)'));
  for(let i=v.first;i<=v.last;i++){
   const T=v.levels[i+1];q+=v.q[i];d+=`L${x(q)} ${y(T)}`;
   if(i===1||i===3)svg+=label(24,y(T)+6,T)+label(i===1?116:254,y(T)+(i===1?28:-16),tr(...stageNames[i]));
   steps.push(`${i===1?'mHf':i===3?'mHv':'mCΔT'} = ${energy(v.q[i])}`);
  }
  svg+=path(d,line,8)+path(d,accent,6,`clip-path="url(#trace-${tab})"`)+disk(x(v.used),y(v.T),10,hot)+num(222,30,fmt(v.T,1)+' K');
  // Clip by heat (horizontal distance), not arc length, so the trace and marker coincide.
  svg+=`<defs><clipPath id="trace-${tab}"><rect width="${x(v.used)}" height="360"/></clipPath></defs>`;
  meters=[meter('Stage','المرحلة',tr(...stageNames[v.i])),meter('Temperature','درجة الحرارة',fmt(v.T,1)+' K'),meter('Heat added Q','الحرارة المضافة Q',energy(v.used))];
  eq=`ΣQ = ${energy(v.total)}`;
  why=tr('Melting uses 334000 J/kg. Boiling uses 2260000 J/kg.','يتطلب الانصهار 334000 J/kg والغليان 2260000 J/kg.');
 }else{
  const {q,w,fridge:f,spread}=s,loss=f?q+w:q-w;
  const top=spread?'400 K':(f?loss:q)+' J',base=spread?s.T+' K':(f?q:loss)+' J';
  title=spread?tr('Which way does heat flow?','في أي اتجاه تنتقل الحرارة؟'):tr('Where does the energy go?','إلى أين تنتقل الطاقة؟');
  svg=bar(35,12,300,60,hot)+label(185,50,tr('Hot','ساخن')+' · '+top,'white')+
   bar(35,287,300,60,accent)+label(185,325,tr('Cold','بارد')+' · '+base,'white');
  if(spread){
   svg+=arrow(185,90,0,178,gold)+num(300,180,q+' J');
   eq=`ΔS = Q/T = ${q}/${s.T}`;steps=[`ΔS = ${fmt(q/s.T,3)} J/K`];
   meters=[meter('Heat Q','الحرارة Q',q+' J'),meter('Cold side ΔS','تغير إنتروبي البارد',fmt(q/s.T,3)+' J/K'),meter('Total ΔS','التغير الكلي',fmt(q/s.T-q/400,3)+' J/K')];
  }else{
   svg+=disk(185,180,53,soft,accent,4)+label(185,187,f?tr('Cool','تبريد'):tr('Work','شغل'))+
    arrow(185,f?121:77,0,f?-44:44,hot)+arrow(185,f?282:239,0,f?-43:43,accent)+
    arrow(f?395:249,180,f?-146:146,0,gold)+num(328,155,w+' J');
   const W=f?-w:w;
   eq=`ΔU = Q − W = ${W} − (${W}) = ${firstLaw(W,W)} J`;
   steps=[f?`${q} + ${w} = ${loss} J`:`${q} − ${w} = ${loss} J`];
   meters=[meter(f?'Heat removed':'Heat in',f?'الحرارة المسحوبة':'الحرارة الداخلة',q+' J'),meter(f?'Work in':'Work out',f?'الشغل الداخل':'الشغل الناتج',w+' J'),meter('Heat released','الحرارة المطروحة',loss+' J')];
   why=tr('After one cycle the engine returns to the same state. Its internal energy has no net change.','بعد دورة كاملة يعود الجهاز إلى حالته الأولى فلا تتغير طاقته الداخلية.');
  }
 }
 return {svg,title,meters,steps,why,eq};
}
function targets(id,s){
 const keys=partList(id,s).map(p=>p.key);
 const bounds=id==='heat'?s.blocks?[[25,60,195,230],[220,60,195,230]]:keys.map((_,i)=>[i*440/keys.length,0,440/keys.length,360]):
  id==='specific'?[[25,0,410,250],[25,250,390,110]]:
  id==='cup'?[[119,147,111,94],[72,244,292,90]]:
  id==='curve'?[[0,0,440,292],[0,292,440,68]]:
  [s.fridge?[25,277,340,83]:[25,0,340,83],s.spread?[25,277,340,83]:[120,118,292,124]];
 return {frames:[[0,0,440,360]],hits:keys.map((k,i)=>hitBox(k,...bounds[i])).join('')};
}


function buildModel({T,box,ball,rod,arrow,group,mesh,mark,zone,hit},id,s){
 const steel=0x354d63,cyan=0x058aa3,blue=0x72dbeb,red=0xe55335,gold=0xf8af35,cream=0xf5eacb;
 const view={width:9.4,height:7.9,yaw:-.28,pitch:.24};
 const cylinder=(x,y,r,h,c,g)=>rod(c,[x,y-h/2,0],[x,y+h/2,0],r,g);
 function ring(x,y,r,c,g){
  const rim=mesh(new T.TorusGeometry(r,.075,10,56),c,[x,y,0],g);rim.rotation.x=Math.PI/2;return rim;
 }
 function jar(x,y,r,h,g){
  const wall=mesh(new T.CylinderGeometry(r,r,h,48,1,true),new T.MeshStandardMaterial({color:blue,side:T.DoubleSide,transparent:true,opacity:.2,depthWrite:false}),[x,y,0],g);
  ring(x,y+h/2,r,steel,g);ring(x,y-h/2,r,steel,g);
  for(let j=0;j<7;j++)box(steel,[x+.3,y-h*.36+j*h*.12,r],[j%2?.24:.5,.045,.04],g);
  return wall;
 }
 if(id==='heat'){
  if(s.blocks){
   const a=mark(box(red,[-1.86,0,0],[3.7,3.2,3]),'warm'),b=mark(box(cyan,[1.86,0,0],[3.7,3.2,3]),'cool');
   const dots=Array.from({length:5},(_,i)=>ball(gold,[0,1.85,i*.45-1],.13));
   return {...view,animate(t){
    const f=s.p/200;
    a.material.color.setHex(red).lerp(new T.Color(cyan),f);
    b.material.color.setHex(cyan).lerp(new T.Color(red),f);
    dots.forEach((o,i)=>{o.visible=s.p<100;o.position.x=4*((t*.45+i*.21)%1)-2});
   }};
  }
  if(s.transfer){
   const lamp=mark(group([3,0,0]),'lamp');
   ball(gold,[0,.7,0],.85,lamp);cylinder(0,-.5,.48,1,steel,lamp);
   for(let j=0;j<7;j++){
    const a=j*.64-.35;rod(gold,[Math.cos(a),.7+Math.sin(a),0],[1.32*Math.cos(a),.7+1.32*Math.sin(a),0],.04,lamp);
   }
   jar(0,0,1.3,3.5);zone('flow',[0,0,0],[2.6,3.5,2.6]);
   const liquid=cylinder(0,-.3,1.24,2.8,blue);liquid.material=liquid.material.clone();liquid.material.transparent=true;liquid.material.opacity=.34;
   const cold=new T.MeshStandardMaterial({color:cyan});
   const current=Array.from({length:12},(_,i)=>ball(i<6?red:cyan,[0,0,0],.15));
   const bar=mark(group([-3,0,0]),'rod');
   cylinder(0,0,.27,3.7,steel,bar);cylinder(0,-1.55,.55,.68,red,bar);
   const bands=Array.from({length:6},(_,i)=>cylinder(0,-1+i*.49,.285,.26,new T.Color(red).lerp(new T.Color(steel),i/6),bar));
   return {...view,width:10.8,animate(t){
    current.forEach((o,i)=>{const a=i*Math.PI/6+t*s.K/250;o.position.set(-.75*Math.cos(a),-.31+Math.sin(a),.25);o.material=o.position.x<0?bands[0].material:cold});
    bands.forEach((o,i)=>o.material.color.setHex(red).lerp(new T.Color(steel),Math.max(0,1-Math.min(t*s.K/1200,1)*s.K/600+i*.05)));
   }};
  }
  const gas=mark(group(),'gas');
  const wall=box(blue,[0,0,0],[6.8,4.7,3.9],gas);
  wall.material=wall.material.clone();wall.material.transparent=true;wall.material.opacity=.13;wall.material.depthWrite=false;
  for(const sign of [-1,1])for(const z of [-1.95,1.95]){
   rod(steel,[-3.4,sign*2.35,z],[3.4,sign*2.35,z],.05,gas);
   rod(steel,[sign*3.4,-2.35,z],[sign*3.4,2.35,z],.05,gas);
   rod(steel,[sign*3.4,Math.sign(z)*2.35,-1.95],[sign*3.4,Math.sign(z)*2.35,1.95],.05,gas);
  }
  const dots=Array.from({length:45},(_,i)=>ball(i%6?cyan:gold,[0,0,0],.19,gas));
  const bounce=(d,r)=>Math.abs((d+1000*r)%(4*r)-2*r)-r;
  return {...view,animate(t){
   dots.forEach((o,i)=>{
    const a=i*2.4,d=t*s.K/95;
    o.position.set(bounce(i*3.1+d*Math.cos(a),3.17),bounce(i*2.31+d*Math.sin(a),2.1),bounce(i*.79+d*Math.cos(3*a),1.7));
   });
  }};
 }
 if(id==='specific'){
  const plate=mark(group(),'plate');
  box(steel,[0,-1.85,0],[6.4,1,4.8],plate);box(red,[0,-1.32,0],[5.9,.13,4.2],plate);
  rod(gold,[2,-1.85,2.4],[2,-1.85,2.7],.3,plate);
  for(let i=0;i<6;i++)box(i*17<s.delta?gold:cyan,[-2.4+i*.45,-1.85,2.415],[.3,.25,.07],plate);
  const sample=mark(group(),'sample');
  if(s.selected===1&&s.mat===6){
   cylinder(-.7,-1,1.95,.45,steel,sample);ring(-.7,-.6,1.95,steel,sample);
   rod(steel,[1,-.7,0],[4.2,-.2,0],.21,sample);
  }else{
   const height=1.6+1.4*Math.sqrt(s.m/12);
   if(s.compare||s.mat===8||(s.selected&&s.mat===11)){
    const x=s.compare?-1.45:0;
    jar(x,.48,1.36,3.4,sample);cylinder(x,-1.2+height/2,1.3,height,cyan,sample);
   }
   if(s.compare||!s.selected&&s.mat===11||![8,11].includes(s.mat))box([0xbdcddd,0xcb8f44,steel,0xc97545,0x94bbcb,blue,steel,0x5d6b7a,blue,0xbfcbbc,cream,blue,0x7b8fa5][s.compare?6:s.mat],[s.compare?1.45:0,-1.2+height/2,0],[2.25,height,2.25],sample);
  }
  return {...view,pitch:.45};
 }
 if(id==='cup'){
  const cup=mark(group(),'water');
  cylinder(0,-2.3,2.1,.4,steel,cup);jar(0,-.7,2.02,3.1,cup);
  cylinder(0,-1.55,1.94,1.1,cyan,cup);ring(0,.88,2.07,gold,cup);
  const sample=mark(box(red,[-.6,2,0],[1.22,1.22,1.22]),'sample');
  rod(steel,[1.15,-1,.15],[1.15,3,.15],.12,cup);
  const mercury=box(gold,[1.15,1,.28],[.13,1,.13],cup);
  return {...view,width:7.2,pitch:.4,animate(){
   sample.position.y=2.2-2.6*Math.min(1,s.p/12);
   sample.material.color.setHex(red).lerp(new T.Color(cyan),s.p/100);
   mercury.scale.y=1+(mix(s).cold-15)/25;
  }};
 }
 if(id==='curve'){
  const plate=mark(group(),'heater');box(steel,[0,-2.6,0],[5.4,.75,4.5],plate);
  for(let i=0;i<4;i++)ring(0,-2.18,.54+i*.42,red,plate);
  const sample=mark(group(),'ice');jar(0,-.4,1.88,3.35,sample);
  const ice=Array.from({length:4},(_,i)=>box(blue,[i%2? .68:-.68,-1.28,i<2?.68:-.68],[1,1,1],sample));
  const liquid=cylinder(0,-2,1.79,1,cyan,sample);
  const steam=Array.from({length:12},(_,i)=>ball(0x9bb8c4,[Math.cos(i*3)*1.2,2,Math.sin(i)*.6],.14,sample));
  return {...view,width:7,height:8.7,animate(t){
   const {i,ratio}=heating(s.m,s.p,s.end);
   const solid=i===0?1:i===1?1-ratio:0,gas=i===4?1:i===3?ratio:0;
   ice.forEach(o=>{o.visible=solid>0;o.scale.setScalar(1.22*Math.cbrt(solid));o.position.y=-1.33+(1-solid)*1.32});
   const height=2.1*(1-solid-gas);
   liquid.visible=height>.001;liquid.scale.y=height;liquid.position.y=-2.05+height/2;
   steam.forEach((o,j)=>{o.visible=i>=3&&j<=gas*12+2;o.position.y=1.25+((j*.47+t*.95)%2.2)});
  }};
 }
 const top=mark(box(red,[-.7,2.85,0],[5,.84,2.4]),'source');
 const base=mark(box(cyan,[-.7,-2.85,0],[5,.84,2.4]),s.spread?'sink':'source');
 if(s.spread){
  arrow(gold,[-.7,2.38,0],[-.7,-2.34,0],.16);hit('source',[-.7,2.38,0],[-.7,-2.34,0],.36);
  return {...view,animate(t){top.position.y=2.85+.035*Math.cos(t*3);base.position.y=-top.position.y}};
 }
 const machine=mark(group([-.7,0,0]),'piston');
 for(const y of [-1,1])rod(steel,[-1.55,y,0],[1.5,y,0],.13,machine);
 const piston=box(gold,[0,0,0],[.5,1.9,1.85],machine);
 const shaft=rod(steel,[0,0,0],[2.46,0,0],.15,machine);
 for(const sign of [-1,1]){
  const a=[-.7,sign*2.4,0],b=[-.7,sign*1.12,0];
  const rev=(sign===1)===!!s.fridge;
  arrow(sign>0?red:cyan,rev?b:a,rev?a:b,.11);hit('source',a,b,.26);
 }
 const a=[2.08,0,0],b=[4.12,0,0];
 arrow(gold,s.fridge?b:a,s.fridge?a:b,.14);hit('piston',a,b,.28);
 return {...view,pitch:.17,height:8.7,animate(t){
  piston.position.x=.77*Math.sin((s.fridge?-1:1)*t*3);shaft.position.x=1.23+piston.position.x;
 }};
}


function extraContent(id,s){
 if(id==='curve'){
  const v=heating(s.m,s.p,s.end);
  return `<ol class="stages">${v.q.map((q,i)=>i<v.first||i>v.last?'':`<li${i===v.i?' aria-current="step"':''}>${tr(...stageNames[i])} ${math(energy(q))}</li>`).join('')}</ol>`;
 }
 if(id==='cup'||id==='specific')return `<table class="materials"><caption>${tr('Table 1 · Specific heat','الجدول ١ · الحرارة النوعية')} ${math('J/(kg·K)')}</caption><tbody>${table.map((r,i)=>`<tr><th>${material(i)}</th><td>${r[2]}</td></tr>`).join('')}</tbody></table>`;
 return '';
}
// Advance by equal portions of the heat budget for a constant-rate heater.
function advance(id,dt){
 const s=state[id];
 if(s.p===undefined||s.p>=100||topic()!==id)return;
 s.elapsed=(s.elapsed??s.p)+dt*(id==='curve'?4:13);
 const n=Math.min(100,Math.floor(s.elapsed));
 if(n!==s.p){s.p=n;paint()}
}
function flatPlay(area,id){
 const controls=area.querySelector('.transport');
 let frame,last;
 function play(){
  const active=area===host()&&!area.hidden;
  if(!active){stop();return}
  const now=performance.now();
  advance(id,Math.min(.08,(now-last)/1000));
  last=now;
  if(state[id].p<100)frame=requestAnimationFrame(play);
  else stop();
 }
 function stop(){
  cancelAnimationFrame(frame);frame=0;
  controls.firstElementChild.textContent=tr('Play','تشغيل');
 }
 area.stopFlat=stop;
 controls.firstElementChild.onclick=()=>{
  if(frame)return stop();
  if(state[id].p===100)state[id].elapsed=state[id].p=0;
  last=performance.now();controls.firstElementChild.textContent=tr('Pause','إيقاف مؤقت');play();
 };
 controls.lastElementChild.onclick=()=>{stop();state[id].elapsed=state[id].p=0;paint()};
 area.resetPlayback=()=>{stop();controls.hidden=state[id].p===undefined;controls.lastElementChild.textContent=tr('Restart','إعادة')};
}


// The drawing and model share one experiment. Each preset stays intact until
// a student changes a value, and switching dimensions keeps that change.
const kits={},state={},host=()=>$('#p-'+tab);
const topic=()=>tab.replace(/3d$/,'');
const rtl=()=>lang==='ar'?'rtl':'ltr';
const spatial=()=>tab.endsWith('3d');
function preset(id,i){
 state[id]={...scenes[id].presets[i][2],selected:i};
}
for(const id in scenes){
 preset(id,0);
 names[id+'3d']=names[id];
}
function dispose(root){
 const assets=new Set();
 root.traverse(o=>{
  if(o.geometry)assets.add(o.geometry);
  if(o.material){assets.add(o.material);if(o.material.map)assets.add(o.material.map)}
 });
 assets.forEach(a=>a.dispose());
}
function stage(id,area){
 let scene,world,view,previous;
 const stationary=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const board=()=>area.querySelector('.scene');
 function rebuild(T){
  if(world){world.parent?.remove(world);dispose(world)}
  world=new T.Group();scene.add(world);
  previous=state[id];
  view=buildModel(tools(T,world),id,previous);
 }
 function camera(mode){
  const el=board(),aspect=el.clientWidth/Math.max(1,el.clientHeight);
  const {width,height,yaw,pitch}=view;
  const a=mode===1?0:mode===2?.62:-yaw,b=mode===1?.03:mode===2?.55:pitch;
  const full=area.classList.contains('sk-expanded');
  const d=Math.max(height,width/Math.max(.2,aspect))*(full?1.09:1.14)+(full?.55:1);
  return {pos:[Math.sin(a)*d*Math.cos(b),Math.sin(b)*d,Math.cos(a)*d*Math.cos(b)],look:[0,0,0]};
 }
 return {
  build(T,sc){
   scene=sc;
   // Our cameras fit width and height already. Skip the kit's second portrait zoom.
   board().querySelector('canvas.stage').setAttribute('data-bench3d','');
   const sun=new T.DirectionalLight(0xffefd9,.94),rim=new T.DirectionalLight(0x99d7ff,.65);
   sun.position.set(-4,7,6);rim.position.set(4,2,-6);
   sc.add(new T.HemisphereLight(0xf4faff,0xa2b5d4,.85),sun,rim);
   rebuild(T);area.classList.add('has-model');
  },
  update(T,S){
   if(previous!==state[id])rebuild(T);
   view.animate?.(stationary?0:S.time);
   // A slow introductory turn reveals the depth of static apparatus.
   if(!view.animate&&!stationary)
    world.rotation.y=.18*Math.sin(Math.min(1,S.time/5)*Math.PI*2);
  },
  observer:()=>camera(0),zoom:()=>camera(1),ride:()=>camera(2),
  tap(part,S,P,info){
   if(!part||dragged)closePart();
   else openPart(part,info.x,info.y,info.scene);
  }
 };
}
function mount(area,id){
 const help=area.querySelector('.lg-help');
 if(spatial()){
  const kit=kits[tab]=SimKit.mount(area,{id:tab,lang,title:names[tab],
   ui:{en:{observer:'Orbit',zoom:'Front',ride:'Above'},ar:{observer:'دوران',zoom:'الأمام',ride:'من أعلى'}},
   module:{
    init:()=>({time:0}),step(dt,P,S){S.time+=dt;advance(id,dt)},readout:()=>[],
    draw2d(){area.classList.remove('has-model')},three:stage(id,area)
   }});
  const bar=area.querySelector('.transport');
  bar.querySelectorAll('button')[1].addEventListener('click',()=>{
   const s=state[id];if(s.p!==undefined){s.elapsed=s.p=0;paint();kit.play(true)}
  });
  bar.querySelector('button[lang]').onclick=()=>language(tr('ar','en'));
  bar.querySelector('button[lang]').previousElementSibling.hidden=true;
  bar.querySelector('button[lang]').previousElementSibling.classList.add('unused-sound');
  area.querySelector('.play').insertAdjacentHTML('afterbegin','<h2 class="question"></h2>');
 }else{
  area.innerHTML='<div class="play"><h2 class="question"></h2><div class="scene"></div><div class="transport" hidden><button class="btn primary"></button><button class="btn"></button></div></div><aside class="panel"></aside>';
 }
 const scene=area.querySelector('.scene');
 scene.insertAdjacentHTML('beforeend','<div class="diagram" dir="ltr"></div>');
 scene.insertAdjacentHTML('afterend','<div class="key"></div>');
 if(!spatial())flatPlay(area,id);
 if(help)area.querySelector('.panel').prepend(help);
 viewSwitch.mount(area);
 area.dataset.ready='true';
}
// The guide injects its own help button at the panel root. Keep a single
// route to the same dialog inside the collapsed settings.
let activePart,dragged=false,down;
const card=document.createElement('section');
card.className='part-card';card.setAttribute('role','dialog');
function closePart(back=false){
 const source=activePart?.source;
 if(activePart)card.closest('.lesson-board')?.removeAttribute('data-detail');
 activePart=null;card.remove();
 if(back&&source?.isConnected)source.focus({preventScroll:true});
}
function placeCard(){
 if(!activePart)return;
 const scene=host().querySelector('.scene'),w=scene.clientWidth,h=scene.clientHeight;
 const dock=w<560;
 card.classList.toggle('docked',dock);
 if(dock){
  if(card.previousElementSibling!==scene)scene.after(card);
  return;
 }
 if(card.parentElement!==scene)scene.append(card);
 const {x,y}=activePart;
 const left=x*w+(x<.5?-card.offsetWidth-48:48);
 card.style.left=Math.max(8,Math.min(w-card.offsetWidth-8,left))+'px';
 card.style.top=Math.max(scene.closest(".view-full")?70:8,Math.min(h-card.offsetHeight-8,y*h-card.offsetHeight/2))+'px';
}
function openPart(key,x,y,source,keyboard=false){
 const scene=host().querySelector('.scene'),r=scene.getBoundingClientRect();
 const part=parts().find(p=>p.key===key);
 if(!part)return closePart();
 host().dataset.detail=key;
 activePart={key,x:(x-r.left)/r.width,y:(y-r.top)/r.height,source};
 card.dir=rtl();card.lang=lang;card.setAttribute('aria-label',part.title);
 card.innerHTML=`<header><strong>${part.title}</strong><button type="button" data-close aria-label="${tr('Close','إغلاق')}">×</button></header>
  <p>${part.note}</p><div class="results"></div>`+part.fields.map(key=>{
   const [,en,ar]=fields().find(f=>f[0]===key),name=cardLabel(key,part,tr(en,ar));
   const step=(dir,text,label)=>`<button type="button" data-step="${key}" data-dir="${dir}" aria-label="${label+' '+name}">${text}</button>`;
   return `<div class="adjust"><span>${name}</span><div dir="ltr">${step(-1,'−',tr('Decrease','أنقص'))}<output data-out="${key}"></output>${step(1,'+',tr('Increase','زد'))}</div></div>`;
  }).join('');
 refreshCard();placeCard();
 if(keyboard)(card.querySelector('[data-step]:enabled')||card.querySelector('[data-close]')).focus({preventScroll:true});
 if(card.classList.contains('docked')&&!host().closest('.view-full')){
  scene.scrollIntoView({block:'start',behavior:'instant'});
 }
}
function refreshCard(){
 if(!activePart)return;
 const part=parts().find(p=>p.key===activePart.key);
 if(!part)return closePart();
 card.querySelector('.results').innerHTML=part.value?math(part.value):'';
 for(const [key,,,min,max] of fields()){
  const out=card.querySelector('[data-out="'+key+'"]');
  if(!out)continue;
  const input=host().querySelector('[data-key="'+key+'"]');
  out.textContent=cardValue(key,state[topic()],input,part);
  out.previousElementSibling.disabled=+input.value<=min;
  out.nextElementSibling.disabled=+input.value>=max;
 }
}
card.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-close'))return closePart(true);
 const input=host().querySelector('[data-key="'+b.dataset.step+'"]');
 input.stepUp(+b.dataset.dir);
 input.dispatchEvent(new Event('input',{bubbles:true}));
};
for(const type of ['pointerdown','pointerup','pointermove','wheel','keydown'])card.addEventListener(type,e=>e.stopPropagation());
document.addEventListener('keydown',e=>{
 if(activePart&&e.key==='Escape'){e.preventDefault();e.stopPropagation();closePart(true)}
},true);
document.addEventListener('pointerdown',e=>{
 if(card.contains(e.target))return;
 dragged=false;down=[e.clientX,e.clientY];
 if(!e.target.closest('.scene'))closePart();
},true);
document.addEventListener('pointermove',e=>{
 if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>=5)dragged=true;
},true);
document.addEventListener('pointerup',e=>{
 down=null;
 if((e.target.closest('.diagram')||e.target.matches('.lesson-board:not(.has-model) .scene'))&&!dragged){
  const shape=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-part]');
  if(shape)openPart(shape.dataset.part,e.clientX,e.clientY,shape);
  else closePart();
 }
},true);
document.addEventListener('pointercancel',()=>{down=null;dragged=true},true);
addEventListener('resize',placeCard);

function parts(){return partList(topic(),state[topic()])}
function fields(){return scenes[topic()].fields(state[topic()])}
function panelHTML(id,s){
 const lesson=scenes[id],i=s.selected;
 const select=`<select data-story aria-label="${tr('Guided story','القصة الموجهة')}">${lesson.presets.map(([en,ar],j)=>
  `<option value="${j}" ${j===i?'selected':''}>${j+1} · ${tr(en,ar)}</option>`).join('')}</select>`;
 const next=spatial()?`<button class="btn" data-next>${tr('Next','التالي')}</button>`:`<button type="button" class="btn" data-lang>${tr('العربية','English')}</button>`;
 const sliders=fields().map(([key,en,ar,min,max,step,unit,dp=0])=>{
  const name=tab+'-'+key;
  return `<div class="field"><div class="field-head"><label for="${name}">${tr(en,ar)}</label><output dir="ltr" for="${name}"></output></div>
   <input type="range" dir="ltr" id="${name}" data-key="${key}" data-unit="${unit}" data-dp="${dp}" min="${min}" max="${max}" step="${step}"></div>`;
 }).join('');
 return `<section class="group lesson"><h2>${spatial()?tr('Guided story','القصة الموجهة'):tr('Try it','جرّب')}</h2>
  <div class="picker">${select}${next}</div><p class="tip"></p></section>
  <section class="group"><h2>${tr('Right now','الآن')}</h2><dl class="now"></dl></section>
  <details class="settings"><summary>${tr('More settings','إعدادات أخرى')}</summary><div class="group">
  ${sliders}<p class="story"></p><div class="maths"></div><p class="reason"></p><div class="extras"></div>${related()}<button type="button" class="btn" data-help>${tr('Help','مساعدة')}</button>
  </div></details>`;
}
function paint(){
 const area=host(),id=topic(),s=state[id],lesson=scenes[id],model=lesson.render(s);
 const diagram=area.querySelector('.diagram');
 diagram.innerHTML=drawing(id,s,model);
 area.querySelector('.question').textContent=model.title;
 area.querySelector('.tip').textContent=tip(id,s).replace(/\d+(?:\.\d+)? (?:kg|K|°C)/g,iso);
 area.querySelector('.story').textContent=lesson.tip(s);
 const extras=area.querySelector('.extras'),contents=extraContent(id,s);
 if(extras.dataset.last!==contents){extras.innerHTML=contents;extras.dataset.last=contents}
 area.querySelector('.reason').textContent=model.why;
 area.querySelector('.maths').innerHTML=[model.eq,...model.steps].map(text=>'<div>'+math(text)+'</div>').join('');
 area.querySelector('.now').innerHTML=model.meters.slice(0,3).map(([label,value])=>`<div><dt>${label}</dt><dd><bdi>${value}</bdi></dd></div>`).join('');
 area.querySelectorAll('[data-key]').forEach(input=>{
  const key=input.dataset.key;
  input.value=s[key];
  const text=valueText(key,s,input);
  input.setAttribute('aria-valuetext',text);
  input.previousElementSibling.querySelector('output').value=text;
 });
 const key=area.querySelector('.key');
 const markup=parts().map(p=>`<button type="button" data-part="${p.key}"><b>${p.title}</b><span aria-hidden="true">⌄</span></button>`).join('');
 if(key.dataset.content!==markup){key.innerHTML=markup;key.dataset.content=markup}
 key.dataset.hint=tr('Tap a part','اضغط على جزء');
 area.querySelector('.gloss').textContent=glossary(id,s);
 refreshCard();
}
function drawAll(){
 for(const other of document.querySelectorAll('.lesson-board[hidden]'))other.stopFlat?.();
 closePart();
 for(const [k,kit] of Object.entries(kits))kit.setActive(k===tab);
 if(tab==='chal'){renderQuiz();return}
 const area=host(),id=topic(),s=state[id];
 if(!area.dataset.ready){
  mount(area,id);
  area.querySelector('.key').insertAdjacentHTML('afterend','<p class="gloss"></p>');
 }
 area.lang=lang;area.dir=rtl();area.resetPlayback?.();
 const panel=area.querySelector('.panel'),help=panel.querySelector('.lg-help'),open=panel.querySelector('details')?.open;
 if(kits[tab]&&panel.lang!==lang)kits[tab].setLang(lang);
 panel.lang=lang;panel.dir=rtl();
 panel.innerHTML=panelHTML(id,s);
 if(help)panel.prepend(help);
 panel.querySelector('[data-help]').hidden=!help;
 if(open)panel.querySelector('details').open=true;
 viewSwitch.label();
 paint();
}
function choose(i){
 preset(topic(),i);
 if(kits[tab]){kits[tab].state.time=0;kits[tab].play(true);kits[tab].setCam('observer')}
 drawAll();
}
$('.screens').addEventListener('input',e=>{
 const k=e.target.dataset.key;if(!k)return;
 const id=topic();
 if(k==='p'){state[id].elapsed=state[id].p=+e.target.value;kits[tab]?.play(false);host().resetPlayback?.()}
 else state[id]={...state[id],[k]:+e.target.value};
 paint();
});
$('.screens').addEventListener('change',e=>{
 if(!e.target.hasAttribute('data-story'))return;
 choose(+e.target.value);host().querySelector('[data-story]').focus({preventScroll:true});
});
$('.screens').addEventListener('click',e=>{
 if(tab==='chal'||card.contains(e.target))return;
 const b=e.target.closest('button,[data-part]');
 if(e.target.closest('.diagram'))return;
 if(b?.dataset.part){
  if(dragged&&e.detail)return;
  const r=host().querySelector('.scene').getBoundingClientRect(),fromKey=b.closest('.key');
  openPart(b.dataset.part,fromKey?r.right-32:e.clientX,fromKey?r.top+r.height*.31:e.clientY,b,!e.detail);
 }else if(b?.hasAttribute('data-next')){
  choose((state[topic()].selected+1)%scenes[topic()].presets.length);
  host().querySelector('[data-next]').focus({preventScroll:true});
 }else if(b?.dataset.action){
  const id=topic(),s={...state[id]};scenes[id].act(s,b.dataset.action);state[id]=s;
  paint();host().querySelector('[data-action="'+b.dataset.action+'"]')?.focus({preventScroll:true});
 }else if(b?.hasAttribute('data-help'))host().querySelector('.panel>.lg-help')?.click();
 else if(b?.hasAttribute('data-lang'))language(tr('ar','en'));
});
LAB.reset=()=>{if(tab==='chal')restartQuiz();else choose(0)};


const pick=list=>list[Math.floor(Math.random()*list.length)];
function numeric(prompt,values,unit,why){
 return [prompt,values.map(n=>fmt(n,3)+' '+unit),why];
}



// Practice variations. The first value is correct before shuffle().
const GEN=[
 ()=>{const c=pick([-20,0,15,62,100]);return numeric(bi(`Convert ${c} °C to kelvin.`,`حوّل ${c} °C إلى كلفن.`),[c+273,c-273,c,2*273+c],'K','T = °C + 273')},
 ()=>{const k=pick([243,295,373]);return numeric(bi(`Convert ${k} K to Celsius.`,`حوّل ${k} K إلى سلسيوس.`),[k-273,k+273,k,273-k],'°C','°C = T − 273')},
 ()=>{const m=pick([2,5,10]),d=pick([5,10]),q=m*water*d;
  return numeric(bi(`${m} kg of water warms by ${d} K. C = 4180 J/(kg·K). Find Q.`,`سُخّن ${m} kg من الماء بمقدار ${d} K. احسب Q إذا كانت C = 4180 J/(kg·K).`),[q,q/1000,m*water*(273+d),q/m],'J','Q = mCΔT')},
 ()=>{const m=pick([2.5,5.1,1.5]),q=m*iron*78;
  return numeric(bi(`Iron, ${m} kg, warms from 295 K to 373 K. C = 450 J/(kg·K). Find Q.`,`كتلة الحديد ${m} kg. ارتفعت حرارته من 295 K إلى 373 K. احسب Q إذا كانت C = 450 J/(kg·K).`),[q,q/1000,q/m,m*iron*373],'J','ΔT = 373 − 295 = 78 K')},
 ()=>{const m=pick([.1,.2,.25]),C=unknown(.5,m,15,62,16);
  return numeric(bi(`Water (0.50 kg, C = 4180) warms from 15 to 16 °C. A ${m} kg sample cools from 62 to 16 °C. Find its specific heat.`,`ارتفعت حرارة 0.50 kg من الماء من 15 إلى 16 °C. حرارته النوعية 4180. بردت عينة كتلتها ${m} kg من 62 إلى 16 °C. احسب حرارتها النوعية.`),[C,C/1000,2090/(m*47),2090/m],'J/(kg·K)','C = 0.50 × 4180 × 1 / (m × 46)')},
 ()=>{const m=pick([1,1.5,2]),q=m*fusion;
  return numeric(bi(`Melt ${m} kg of ice at 273 K. Hf = 334000 J/kg. Find Q.`,`أذب ${m} kg من الجليد عند 273 K. احسب Q إذا كانت Hf = 334000 J/kg.`),[q,m*vapor,q/1000,0],'J','Q = mHf')},
 ()=>{const m=pick([.5,1,2]),q=m*vapor;
  return numeric(bi(`Boil away ${m} kg of water at 373 K. Hv = 2260000 J/kg. Find Q.`,`بخّر ${m} kg من الماء عند 373 K. احسب Q إذا كانت Hv = 2260000 J/kg.`),[q,m*fusion,0,q/1000],'J','Q = mHv')},
 ()=>{const m=pick([1,1.5,2]),[a,b]=snow(m,70);
  return numeric(bi(`Melt ${m} kg of snow at 0 °C and warm the water to 70 °C. Hf = 334000 J/kg, C = 4180 J/(kg·K). Find total heat.`,`أذب ${m} kg من الثلج عند 0 °C ثم سخّن الماء إلى 70 °C. احسب الحرارة الكلية إذا كانت Hf = 334000 J/kg و C = 4180 J/(kg·K).`),[a+b,a,b,b+m*vapor],'J','Q = mHf + mCΔT')},
 ()=>{const q=pick([450,600,720]),w=pick([90,120]);
  return numeric(bi(`A gas takes in ${q} J and does ${w} J of work. Find ΔU.`,`امتص غاز ${q} J وبذل شغلاً مقداره ${w} J. احسب ΔU.`),[firstLaw(q,w),q+w,w-q,q],'J','ΔU = Q − W')},
 ()=>{const q=pick([400,600,800]),T=pick([250,300]);
  return numeric(bi(`A reservoir at ${T} K absorbs ${q} J. Find ΔS.`,`امتص مستودع حراري عند ${T} K حرارة مقدارها ${q} J. احسب ΔS.`),[q/T,q/(T-273),q*T,T/q],'J/K','ΔS = Q / T')}
];


let round=GEN.map(make=>make());

function bilingual(value){
 if(typeof value==='string')return isolate(value);
 return value[lang].replace(/\d+(?:\.\d+)?(?: × 10[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)? (?:kg|K|J|°C)/gu,isolate);
}

function shuffle(){
 const list=[0,1,2,3];
 for(let n=list.length-1;n>0;n--){
  const j=Math.floor(Math.random()*(n+1));
  [list[n],list[j]]=[list[j],list[n]];
 }
 return list;
}
let question=0,points=0,choice=null,order=shuffle();
function renderQuiz(){
 const box=$('#chalBox'),done=question===GEN.length,answered=choice!==null,next=$('#qNext');
 const key=$('.word-help');
 key.querySelector('summary').textContent=tr('Symbol key','معاني الرموز');
 key.querySelector('div').innerHTML=Object.keys(scenes).map(id=>'<p>'+glossary(id,scenes[id].presets[0][2])+'</p>').join('');
 box.dir=lang==='ar'?'rtl':'ltr';box.lang=lang;
 $('#chalH2').textContent=names.chal[lang]+(done?'':' · '+isolate((question+1)+' / 10'));
 $('#score').textContent=tr('Score ','النتيجة ')+isolate(points+' / 10');
 $('#progress').value=question+Number(answered);
 $('#qLang').textContent=tr('العربية','English');
 next.disabled=!done&&!answered;
 next.textContent=done?tr('Try again','أعد المحاولة'):question===9?tr('See score','اعرض النتيجة'):tr('Next question','السؤال التالي');
 const opts=$('#qOpts');opts.replaceChildren();
 $('#qStatus').textContent='';
 if(done){$('#qText').textContent=tr('You finished all ten questions.','أكملت الأسئلة العشرة.');return;}
 const [prompt,answers,why]=round[question];
 $('#qText').textContent=bilingual(prompt);
 for(const n of order){
  const b=document.createElement('button');
  b.type='button';b.disabled=answered;b.className='btn';
  b.textContent=bilingual(answers[n]);
  if(typeof answers[n]==='string')b.dir='ltr';
  if(answered&&(n===0||n===choice)){
   b.classList.add(n===0?'right':'wrong');b.textContent=(n===0?'✓ ':'✕ ')+b.textContent;
  }
  b.onclick=()=>{
   if(choice!==null)return;
   choice=n;if(n===0)points++;
   renderQuiz();next.focus();
  };
  opts.appendChild(b);
 }
 if(answered)$('#qStatus').textContent=(choice===0?tr('Correct. ','إجابة صحيحة. '):tr('Check this. ','راجع إجابتك. '))+bilingual(why);
}
function restartQuiz(){round=GEN.map(make=>make());question=points=0;choice=null;order=shuffle();renderQuiz();}
$('#qNext').onclick=()=>{
 if(question===GEN.length)restartQuiz();
 else if(choice!==null){question++;order=shuffle();choice=null;renderQuiz();}
 $('#qText').focus();
};
$('#qLang').onclick=()=>language(tr('ar','en'));


function revealCurrentTab(){
 $('.lg-nav .scr .ph[aria-current=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
}
function language(value){
 requestAnimationFrame(revealCurrentTab);
 lang=value;document.documentElement.lang=lang;
 const direction=lang==='ar'?'rtl':'ltr';
 try{localStorage.setItem('site-lang',lang)}catch{}
 for(const item of LAB.screens){
  item.name=names[item.id][lang];
  $('#p-'+item.id).setAttribute('aria-label',item.name);
  const nav=$(`.lg-nav [data-ph="${item.id}"]`);
  if(nav){nav.lastChild.textContent=item.name;nav.lang=lang}
 }
 const home=$('.lg-nav .home'),picker=$('.lg-home');
 if(home){
  home.lastChild.textContent=tr('Menu','القائمة');
  home.parentElement.dir=direction;
 }
 const title=tr('Thermal Energy: Heat, Calorimetry and Engines','الطاقة الحرارية والقياس الحراري والمحركات');
 $('.topbar h1').textContent=title;
 if(picker){
  picker.dir=direction;picker.lang=lang;
  picker.querySelector('h1').textContent=title;
  picker.querySelector('.back').textContent=tr('← All simulations','جميع المختبرات →');
  picker.querySelectorAll('[data-ph]').forEach(b=>b.querySelector('b').textContent=names[b.dataset.ph][lang]);
  let toggle=picker.querySelector('.lang-btn');
  if(!toggle){
   toggle=document.createElement('button');toggle.className='btn lang-btn';
   toggle.onclick=()=>language(tr('ar','en'));
   picker.querySelector('h1').after(toggle);
  }
  toggle.textContent=tr('العربية','English');
 }
 drawAll();
}

LAB.onScreen=()=>{
 viewSwitch.changed();
 requestAnimationFrame(revealCurrentTab);
 if(innerWidth<=860)window.scrollTo(0,0);
 window.Tour?.dismissOffer();
 const panel=host().querySelector('.panel');
 if(panel)panel.scrollTop=0;
 closePart();
};
addEventListener('DOMContentLoaded',()=>{
 language(lang);
 $('.lg-nav .scr').addEventListener('focusin',e=>{
  if(e.target.matches(':focus-visible'))e.target.scrollIntoView({block:'nearest',inline:'nearest'});
 });
 $('.lg-nav .home').addEventListener('click',()=>queueMicrotask(()=>language(lang)));
});



// VIEW SWITCH — the guide keeps both deep links, but shows one topic button.
// Fullscreen belongs to the common stage so changing views never needs a
// second browser permission or a second fullscreen transition.
const viewSwitch=(()=>{
 const key='thermal:view',stage=$('.screens');
 let initial=true,mode='3d',routing=false,expanded=false,scroll=0;
 try{if(localStorage.getItem(key)==='2d')mode='2d'}catch{}
 function route(id){
  routing=true;
  try{$('.lg-nav [data-ph="'+id+'"]').click()}finally{routing=false}
 }
 function label(){
  if(tab==='chal')return;
  const area=host(),pill=area.querySelector('.opt-view');
  if(!pill)return;
  pill.setAttribute('aria-label',tr('View','العرض'));
  for(const b of pill.children){
   const flat=b.dataset.view==='2d';
   b.setAttribute('aria-pressed',String(flat!==spatial()));
   b.title=flat?tr('Flat drawing','رسم مسطّح'):tr('3D model','نموذج ثلاثي الأبعاد');
  }
  const full=area.querySelector('.opt-full-btn');
  const name=expanded?tr('Exit full screen','الخروج من ملء الشاشة'):tr('Full screen','ملء الشاشة');
  full.title=name;full.setAttribute('aria-label',name);
  for(const b of document.querySelectorAll('.lg-nav [data-ph]'))
   b.setAttribute('aria-current',String(b.dataset.ph===topic()+'3d'));
 }
 function mount(area){
  const scene=area.querySelector('.scene');
  const row=document.createElement('div');row.className='opt-bar';
  row.innerHTML='<button class="opt-full-btn" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg></button>'+
   '<div class="opt-view" role="group"><button type="button" data-view="2d">2D</button><button type="button" data-view="3d">3D</button></div>';
  if(spatial()){
   scene.append(row);
   // Keep the kit's native icon and route it to this lab's fullscreen stage.
   area.querySelector('.sk-expand').onclick=toggle;
   area.querySelector('.sk-fs-exit').onclick=toggle;
  }else scene.before(row);
  row.querySelector('.opt-full-btn').onclick=toggle;
  row.onpointerdown=e=>e.stopPropagation();
  row.onclick=e=>{
   const v=e.target.closest('[data-view]')?.dataset.view;
   if(!v||(v==='3d')===spatial())return;
   route(topic()+(v==='3d'?'3d':''));
   host().querySelector('[data-view="'+v+'"]').focus({preventScroll:true});
  };
 }
 function sync(){
  for(const a of stage.querySelectorAll('.sk-expanded')){
   if(!expanded||a!==host())a.classList.remove('sk-expanded','sk-clean');
  }
  if(expanded&&spatial()&&tab!=='chal'){
   host().classList.add('sk-expanded');
   FloatingLab.connect(host());
  }
  label();
  window.dispatchEvent(new Event('resize'));
 }
 function finish(){
  if(!expanded)return;
  closePart();expanded=false;stage.classList.remove('view-full');sync();
  (host().querySelector('.sk-expand:not([hidden])')||host().querySelector('.opt-full-btn'))?.focus({preventScroll:true});
  window.scrollTo(0,scroll);
 }
 async function toggle(){
  if(expanded){
   if(document.fullscreenElement===stage)await document.exitFullscreen();
   finish();return;
  }
  closePart();scroll=window.scrollY;expanded=true;stage.classList.add('view-full');sync();
  try{if(document.fullscreenEnabled)await stage.requestFullscreen()}catch{/* CSS fills mobile browsers without native fullscreen. */}
 }
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)finish()});
 document.addEventListener('keydown',e=>{
  if(expanded&&e.key==='Escape'&&!document.fullscreenElement&&!host().dataset.tool)finish();
 });
 document.addEventListener('click',e=>{
  if(routing)return;
  if(e.target.closest('.topbar [data-tool="fs"]')&&tab!=='chal'&&!$('.lg-home')){
   e.preventDefault();e.stopPropagation();toggle();return;
  }
  const id=e.target.closest('.lg-nav [data-ph],.lg-home [data-ph]')?.dataset.ph;
  if(id?.endsWith('3d')&&mode==='2d'&&scenes[id.slice(0,-2)]){
   e.preventDefault();e.stopPropagation();route(id.slice(0,-2));
  }
 },true);
 function changed(){
  if(tab!=='chal'&&(!initial||location.hash)){
   mode=spatial()?'3d':'2d';
   try{localStorage.setItem(key,mode)}catch{}
  }
  initial=false;sync();
 }
 return {mount,changed,label};
})();


themeLabel();
