
const bi=(en,ar)=>({en,ar});
let lang='en';
try{if(localStorage.getItem('site-lang')==='ar')lang='ar'}catch{}
const tr=(en,ar)=>lang==='ar'?ar:en;
const isolate=text=>`\u2066${text}\u2069`;
const math=text=>`<bdi dir="ltr">${text}</bdi>`;
const sig=(value,n=3)=>value===0?'0':value.toFixed(Math.max(0,n-1-Math.floor(Math.log10(Math.abs(value)))));
const amps=value=>sig(value)+' A';
const volts=value=>sig(value)+' V';
const names={
 power:bi('Power','القدرة'), series:bi('Series','التوالي'), parallel:bi('Parallel','التوازي'),
 domestic:bi('Home','المنزل'), chal:bi('Challenge','تحدٍّ')
};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches;
const appliances=[
 {label:bi('TV','تلفاز'),watts:240},
 {label:bi('Straightening iron','مكواة الشعر'),watts:720},
 {label:bi('Hair dryer','مجفف الشعر'),watts:1440}
];
// Presets restore the entire experiment, including branch switches.
const examples={
 power:[
  {title:bi('Example 3','مثال ٣'),v:120,r:10,time:10},
  {title:bi('30.0 min','30.0 min'),v:120,r:10,time:1800},
  /* OWN NUMBERS */ {title:bi('Double R','ضاعف المقاومة'),v:120,r:20,time:10}
 ],
 series:[
  {title:bi('Example 4','مثال ٤'),v:45,r1:47,r2:82,tap:false},
  {title:bi('Example 5','مثال ٥'),v:9,r1:390,r2:470,tap:true},
  /* OWN NUMBERS */ {title:bi('Fig. 21','الشكل ٢١'),v:9,r1:400,r2:500,tap:true}
 ],
 parallel:[
  {title:bi('Example 6','مثال ٦'),v:90,enabled:[true,true,true]},
  {title:bi('Two branches','فرعان'),v:90,enabled:[true,true,false]},
  {title:bi('One branch','فرع واحد'),v:90,enabled:[true,false,false]}
 ],
 domestic:[
  {title:bi('Fuse','مصهر'),enabled:[true,true,false]},
  {title:bi('Breaker','قاطع'),enabled:[true,true,false]},
  {title:bi('Example 7','مثال ٧'),dryer:false}
 ]
};
const state={};
function preset(id,index){
 const {title,...values}=examples[id][index];
 state[id]={...values,index};
 if(values.enabled)state[id].enabled=values.enabled.slice();
 if(id==='power')state[id].price=state.price??0.25; /* OWN NUMBERS */
}
Object.keys(examples).forEach(id=>preset(id,0));
const host=()=>$('#p-'+tab);
function button(action,label,active){
 const pressed=active===undefined?'':` aria-pressed="${active}"`;
 return `<button type="button" class="btn" data-action="${action}"${pressed}>${label}</button>`;
}
function slider(key,label,min,max,step,unit){
 const id=tab+'-'+key;
 return `<div class="field">
  <div class="field-head"><label for="${id}">${label}</label><output class="val" dir="ltr" for="${id}"></output></div>
  <input id="${id}" data-key="${key}" type="range" min="${min}" max="${max}" step="${step}" data-unit="${unit}" value="${state[tab][key]}">
 </div>`;
}
function note(text){return `<p class="note">${text}</p>`}
function controls(s){
 // Slider ranges and example currency are exploratory, not textbook data.
 /* OWN NUMBERS */
 if(tab==='power')return slider('v',tr('Voltage','فرق الجهد'),0,180,1,'V')+
  slider('r',tr('Resistance','المقاومة'),5,100,1,'Ω')+
  slider('time',tr('Time','الزمن'),0,3600,1,'s')+
  slider('price',tr('Price per kWh','سعر الكيلوواط ساعة'),0,1,.01,'')+
  note(tr('Example price, not from the book.','سعر افتراضي، وليس من الكتاب.'));
 if(tab==='series')return slider('v',tr('Voltage','فرق الجهد'),1,60,1,'V')+
  slider('r1',math('R₁'),1,600,1,'Ω')+slider('r2',math('R₂'),1,600,1,'Ω')+
  button('tap',tr('Voltage divider','مقسّم الجهد'),s.tap)+
  note(tr('Divider resistances in Fig. 21 use example values.','مقاومتا مقسّم الجهد للشكل ٢١ قيمتان افتراضيتان.'));
 if(tab==='parallel')return slider('v',tr('Voltage','فرق الجهد'),0,120,1,'V')+
  [60,30,20].map((r,i)=>button('branch'+i,math(`${r}.0 Ω`),s.enabled[i])).join('');
 if(s.index===2)return button('dryer',tr('Hair dryer','مجفف الشعر'),s.dryer)+
  note(tr('Watch the lamp as the dryer starts.','راقب المصباح عند تشغيل مجفف الشعر.'));
 return appliances.map((a,i)=>button('branch'+i,`${a.label[lang]} ${math(a.watts+' W')}`,s.enabled[i])).join('')+
  button('fault',tr('Short circuit','دائرة قصر'))+
  button('restore',s.index===0?tr('Replace fuse','استبدل المصهر'):tr('Reset breaker','أعد ضبط القاطع'))+
  note(tr('A ground-fault interrupter compares currents. Unequal outgoing and returning currents cut power.',
          'يقارن قاطع التسرب الأرضي التيار الخارج بالتيار العائد، ويفصل الكهرباء عند اختلافهما.'));
}
function story(){
 if(tab==='power')return [
  bi('How fast does the heater transfer energy?','ما معدل انتقال الطاقة في السخّان؟'),
  bi('Compare 10.0 s with 30.0 min. Keep the same power.','قارن بين زمنين مع ثبات القدرة.'),
  bi('Raise the resistance. Watch the power.','زِد المقاومة وراقب القدرة.')
 ];
 if(tab==='series')return [
  bi('Where does the supply voltage go?','كيف يتوزّع جهد المصدر؟'),
  bi('Find the voltage across the second resistor.','أوجد فرق الجهد بين طرفي المقاومة الثانية.'),
  bi('Change the lower resistance. Watch the output.','غيّر المقاومة السفلية وراقب جهد الخرج.')
 ];
 if(tab==='parallel')return [
  bi('How does current split at a junction?','كيف يتفرّع التيار عند نقطة التفرّع؟'),
  bi('Open one branch. Check the other currents.','افتح فرعًا وراقب تيارات الفروع الأخرى.'),
  bi('Reconnect a branch. Compare the total.','أعِد توصيل فرع وقارن التيار الكلي.')
 ];
 return [
  bi('Which switch blows the fuse?','أيّ مفتاح يُسبّب انصهار سلك المصهر؟'),
  bi('Trip the breaker. Reduce the load. Reset it.','جرّب فصل القاطع، ثم خفّف الحمل وأعِد ضبطه.'),
  bi('Why does the lamp dim?','لماذا تخفت إضاءة المصباح؟')
 ];
}


// Diagram coordinates stay left-to-right in both languages.
function wire(path,current=0){
 const speed=Math.max(.85,3.2/(1+Math.sqrt(Math.abs(current))));
 return `<path class="wire" d="${path}"/>`+
  (current>0?`<path class="flow" d="${path}" style="animation-duration:${speed}s"/>`:'');
}
function label(x,y,t,role=''){
 return `<text x="${x}" y="${y}" class="${role}">${t}</text>`;
}
function joint(x,y){return `<circle cx="${x}" cy="${y}" r="6" fill="var(--ink)"/>`}
function supply(v){
 return `<path class="wire" d="M74 129V159 M74 185V215 M42 159H106 M57 185H91"/>
  ${label(31,146,'+','hot')}${label(31,198,'−')}${label(74,340,v,'reading')}`;
}
function resistor(x,y,colour='var(--c-teal)'){
 return `<g transform="translate(${x} ${y})">
  <rect x="-57" y="-17" width="114" height="34" rx="8" fill="var(--surface)" stroke="${colour}" stroke-width="4"/>
  <path d="M-46 0h9l8 -9 14 18L0 -9 15 9 29 -9 37 0h9" stroke="${colour}" stroke-width="4" fill="none"/>
 </g>`;
}
function reading(name,value){
 return `<div><dt>${name}</dt><dd>${math(value)}</dd></div>`;
}
function badge(name,value){
 return `<div class="meter"><dt>${name}</dt><dd>${/\d/.test(value)?math(value):value}</dd></div>`;
}
function result(picture,meters,equation,reason,detail=''){
 const area=host();
 area.querySelector('.apparatus').innerHTML=picture;
 area.querySelector('.meters').innerHTML=meters;
 area.querySelector('.equation').innerHTML=equation;
 area.querySelector('.reason').innerHTML=reason;
 area.querySelector('.values').innerHTML=detail;
}
function drawPower(s){
 const i=s.v/s.r,p=s.v*i,j=p*s.time,kwh=j/3600000;
 const power=v=>v>=1000?sig(v/1000)+' kW':sig(v)+' W';
 const energy=j>=1e6?sig(j/1e6)+' MJ':j>=1000?sig(j/1000)+' kJ':sig(j)+' J';
 const heat=Math.min(1,Math.sqrt(p/2000));
 const coil=Array.from({length:4},(_,n)=>`<path d="M234 ${116+n*36}h196" stroke-linecap="round"/>`).join('');
 const heater=`
  <defs>
   <radialGradient id="heat"><stop stop-color="var(--c-ochre)"/><stop offset="1" stop-color="var(--c-terra)" stop-opacity="0"/></radialGradient>
  </defs>
  ${wire('M74 129V44H526V120H466',i)}
  ${wire('M466 222H526V298H74V215',i)}
  ${supply(s.v.toFixed(1)+' V')}
  <rect x="184" y="70" width="282" height="201" rx="23" fill="var(--sunk)" stroke="var(--border-strong)" stroke-width="3"/>
  <rect x="202" y="86" width="246" height="166" rx="14" fill="var(--ink)"/>
  <rect x="202" y="86" width="246" height="166" rx="14" fill="url(#heat)" opacity="${heat}"/>
  <g stroke="var(--muted)" stroke-width="13">${coil}</g>
  <g stroke="var(--c-terra)" opacity="${heat}" stroke-width="12">${coil}</g>
  <g stroke="var(--c-ochre)" opacity="${heat*heat}" stroke-width="6">${coil}</g>
  <path d="M219 270v10h24v-10M407 270v10h24v-10" fill="var(--muted)"/>
  ${label(304,26,amps(i)+' →','reading')}
  ${label(313,330,s.r.toFixed(1)+' Ω','reading')}`;
 const duration=s.time===1800?'30.0 min':sig(s.time)+' s';
 const book=s.r===10&&s.v===120&&[10,1800].includes(s.time);
 result(heater,
  badge(tr('Power','القدرة'),power(p))+badge(tr('Current','التيار'),amps(i))+badge(tr('Energy','الطاقة'),energy),
  math('P = I ΔV = I²R = ΔV² / R')+`<div>${math(`${power(i*s.v)} = ${power(i*i*s.r)} = ${power(s.v*s.v/s.r)}`)}</div>`,
  math(`E = P × t = ${power(p)} × ${duration} ≈ ${energy}`)+
  (book?`<div>${tr('Checked by calculation.','تم التحقق بالحساب.')}</div>`:''),
  reading(tr('Energy meter','عدّاد الطاقة'),sig(kwh)+' kWh')+
  reading(tr('Example cost','التكلفة الافتراضية'),sig(kwh*s.price)+' '+tr('units','وحدة نقدية')));
}
function drawSeries(s){
 const r=s.r1+s.r2,i=s.v/r,d1=i*s.r1,d2=i*s.r2;
 const source=(s.index===1?s.v.toFixed(1):s.v)+' V';
 const output=s.index===1&&s.v===9&&s.r1===390&&s.r2===470?d2.toFixed(1)+' V':volts(d2);
 const circuit=wire('M74 129V34H326V65',i)+wire('M326 135V211',i)+wire('M326 281V311H74V215',i)+
  supply(source)+
  `<g transform="translate(326 100) rotate(90) scale(.68 1)">${resistor(0,0)}</g>
   <g transform="translate(326 246) rotate(90) scale(.68 1)">${resistor(0,0,'var(--c-violet)')}</g>`+
  label(191,73,amps(i)+' →','reading')+
  label(214,120,`R₁ ${s.r1} Ω`)+label(214,240,`R₂ ${s.r2} Ω`)+
  label(419,108,volts(d1),'reading')+label(419,254,output,'reading')+
  (s.tap?`${wire('M326 173H528 M326 311H528')}${joint(326,173)}${joint(326,311)}
   <path class="measure-line" d="M528 186V298"/>
   ${label(553,189,'+')}${label(553,304,'−')}${label(433,161,tr('Output','الخرج'))}`:'');
 result(circuit,badge(tr('Current','التيار'),amps(i))+badge('ΔV₁',volts(d1))+badge(s.tap?tr('Output','الخرج'):'ΔV₂',output),
  math(`${volts(d1)} + ${output} ≈ ${source}`)+`<div>${math(`+${source} − ΔV₁ − ΔV₂ = 0 V`)}</div>`,
  s.tap?math('ΔV₂ = ΔV × R₂ / (R₁ + R₂)'):tr('The same current flows through both resistors.','يمرّ التيار نفسه في المقاومتين.'),
  reading(tr('Total resistance','المقاومة الكلية'),`${s.r1} Ω + ${s.r2} Ω = ${r} Ω`)+
  reading(tr('Loop sum','مجموع فروق الجهد'), '0 V'));
}
function contact(x,y,closed){
 return `<path d="M${x} ${y}l42 ${closed?0:-26}" class="wire"/>${joint(x,y)}${joint(x+42,y)}`;
}
function drawParallel(s){
 const resistances=[60,30,20];
 const conductance=resistances.reduce((sum,r,i)=>sum+(s.enabled[i]?1/r:0),0);
 const currents=resistances.map((r,i)=>s.enabled[i]?s.v/r:0);
 const total=s.v*conductance;
 let board=supply(s.v.toFixed(1)+' V')+wire('M74 129V24H178',total)+wire('M535 314H74V215',total);
 resistances.forEach((r,n)=>{
  const y=65+109*n,i=currents[n],on=s.enabled[n];
  const incoming=currents.slice(n).reduce((a,b)=>a+b,0);
  board+=wire(`M178 ${n?y-109:24}V${y}`,incoming)+wire(`M535 ${y}V${n===2?314:y+109}`,currents.slice(0,n+1).reduce((a,b)=>a+b,0))+
   joint(178,y)+joint(535,y)+wire(`M178 ${y}H207 M249 ${y}H288 M402 ${y}H535`,i)+
   contact(207,y,on)+resistor(345,y,on?'var(--c-teal)':'var(--muted)')+
   label(345,y-27,r+'.0 Ω')+label(465,y-17,amps(i),'reading');
 });
 result(board,badge(tr('Total current','التيار الكلي'),amps(total))+
  badge(tr('Resistance','المقاومة المكافئة'),conductance?sig(1/conductance)+' Ω':'∞ Ω'),
  math('I = I₁ + I₂ + I₃')+`<div>${math(currents.map(i=>amps(i)).join(' + ')+' ≈ '+amps(total))}</div>`,
  conductance?tr('Each connected branch has the supply voltage.','فرق الجهد بين طرفي كل فرع موصول يساوي جهد المصدر.'):tr('All three branches are open.','الفروع الثلاثة مفتوحة.'),
  reading(tr('Parallel resistance','المقاومة على التوازي'),conductance?'1/R = '+resistances.filter((_,i)=>s.enabled[i]).map(r=>`1/(${r}.0 Ω)`).join(' + '):'1/R = 0 Ω⁻¹'));
}


function device(i,x,y,on){
 const fill=on?'var(--accent-soft)':'var(--sunk)';
 const art=[
  `<rect x="-39" y="-26" width="78" height="48" rx="6" fill="${fill}"/>
   <path d="M0 22v8m-19 0h38 M-24 -3l14 -11m-7 19L6 -13"/>`,
  `<g transform="rotate(-15)"><path d="M-45 -23L34 3q16 7 0 17h-79v-12h70l-74 -19z" fill="${fill}"/><circle cx="31" cy="11" r="3"/></g>`,
  `<path d="M-39 -17L7 -28a24 24 0 1 1 1 46L-7 16l8 25h-14l-10 -28 -16 -3z" fill="${fill}"/>
   <circle cx="13" cy="-5" r="13"/><path d="M7 -10l12 10M7 0l12 -10"/>`
 ];
 return `<g transform="translate(${x} ${y})" fill="none" stroke="${on?'var(--accent)':'var(--muted)'}" stroke-width="4" stroke-linejoin="round">${art[i]}</g>`;
}
function drawCombination(s){
 const pair=1/(1/125+(s.dryer?1/12:0));
 const i=125/(1.5+pair),drop=i*1.5,v=125-drop,lamp=v/125;
 const board=supply('125 V')+
  wire('M74 129V47H195 M309 47H425V108',i)+resistor(252,47)+label(252,22,'1.50 Ω')+
  label(252,99,volts(drop),'reading')+wire('M425 108H345V174 M345 244V296H425',lamp)+
  wire('M425 108H518V139 M518 181V185 M518 246V296H425',s.dryer?v/12:0)+
  `<g transform="translate(518 139) rotate(90)">${contact(0,0,s.dryer)}</g>`+
  wire('M425 296V310H74V215',i)+joint(425,108)+joint(425,296)+
  `<circle cx="345" cy="209" r="65" fill="var(--c-ochre)" opacity="${s.dryer ? .09 : .33}"/>
   <circle cx="345" cy="209" r="36" stroke="var(--ink)" stroke-width="4" fill="var(--c-ochre)" fill-opacity="${lamp*lamp}"/>
   <path d="M320 184l50 50m0 -50l-50 50" class="wire"/>`+
  device(2,518,209,s.dryer)+label(264,273,'125 Ω')+label(453,273,'12.0 Ω')+
  label(205,171,tr('Lamp','المصباح'))+label(205,207,amps(lamp),'reading');
 result(board,badge(tr('Lamp current','تيار المصباح'),amps(lamp))+badge(tr('Lamp voltage','جهد المصباح'),volts(v))+
  badge(tr('Wire drop','هبوط جهد السلك'),volts(drop)),
  math(`ΔV = ${volts(drop)} + ${volts(v)} ≈ 125 V`),
  s.dryer?tr('More current increases the wire drop. The lamp gets less voltage.','يزداد هبوط الجهد في السلك بزيادة التيار، فينخفض جهد المصباح.'):
   tr('Switch on the dryer. Watch the lamp.','شغّل المجفف وراقب إضاءة المصباح.'),
  reading(tr('Wire current','تيار السلك'),amps(i))+reading(tr('Lamp power','قدرة المصباح'),sig(lamp*v)+' W'));
}
function demand(s){
 return appliances.reduce((sum,a,i)=>sum+(s.enabled[i]?a.watts/120:0),0);
}
function drawHome(s){
 if(s.index===2)return drawCombination(s);
 const requested=demand(s),total=s.tripped?0:requested,fuse=s.index===0;
 const open=s.tripped;
 const stateText=open?(fuse?tr('Fuse blown','انصهر سلك المصهر'):tr('Breaker tripped','فصل القاطع')):tr('Connected','متصل');
 const link=fuse?`<rect x="146" y="44" width="98" height="32" rx="10" class="housing"/>
  <path class="link ${open?'blown':''}" d="${open?'M146 60h29l9 -8M244 60h-29l-9 8':'M146 60h98'}"/>`:
  `<path class="strip ${open?'bent':''}" d="${open?'M146 60Q190 65 228 24':'M146 60H244'}"/>
   ${joint(146,60)}${joint(244,60)}`;
 let board=wire('M62 147V60H146 M244 60H300',total)+wire('M300 304H62V219',total)+
  `<circle cx="62" cy="183" r="36" class="housing"/><path class="wire" d="M41 183q10 -28 21 0t21 0"/>`+
  label(146,193,'120 V','reading')+link+label(192,110,'15 A')+
  (s.flash?`<g class="spark"><path d="M195 37V16M168 37l-15 -17M218 38l16 -15M177 79l-11 11M215 79l10 11"/></g>`:'');
 const currents=appliances.map((a,i)=>!open&&s.enabled[i]?a.watts/120:0);
 appliances.forEach((a,i)=>{
  const x=300+115*i,flow=currents[i];
  if(i>0){
   const rest=currents.slice(i).reduce((a,b)=>a+b,0);
   board+=wire(`M${x-115} 60h115 M${x} 304h-115`,rest);
  }
  board+=joint(x,60)+joint(x,304)+wire(`M${x} 60V94 M${x} 136V${[162,179,161][i]} M${x} ${[218,209,205][i]}V304`,flow)+
   `<g transform="translate(${x} 94) rotate(90)">${contact(0,0,s.enabled[i])}</g>`+
   device(i,x,188,flow>0)+label(x,340,flow?flow.toFixed(flow<10?1:0)+' A':'0 A','reading');
 });
 if(s.fault)board+=`<path class="wire bypass" d="M300 60H246V304H300"/>${joint(246,60)}${joint(246,304)}`;
 const message=s.fault?tr('A short bypasses the loads. Current surges.','يتجاوز التيار الأحمال عند القصر فيزداد بشدة.'):
  open?(fuse?tr('The fuse melted. Current stopped.','انصهر سلك المصهر فتوقف التيار.'):tr('The bimetallic strip bent. Current stopped.','انحنى الشريط ثنائي الفلز فتوقف التيار.')):
  fuse?tr('The fuse melts above 15 A.',`ينصهر سلك المصهر إذا تجاوز التيار ${isolate('15 A')}.`):
  tr('A heated bimetallic strip bends. The breaker opens.','ينحني الشريط ثنائي الفلز عند تسخينه فيفصل القاطع.');
 const restore=host().querySelector('[data-action="restore"]');
 restore.disabled=!open||requested>15;
 host().querySelector('[data-action="fault"]').disabled=!!open;
 const currentText=open&&!s.fault?`${s.atTrip} A → 0 A`:total+' A';
 result(board,badge(tr('Total current','التيار الكلي'),currentText)+badge(tr('Protection','الحماية'),stateText),
  s.fault?tr('Short circuit','دائرة قصر'):math((open?s.atTrip:requested)+' A '+(open?'>':'≤')+' 15 A'),
  message+(open?' '+(requested>15?tr('Switch off an appliance first.','أطفئ أحد الأجهزة أولًا.'):tr('Restore power when ready.','أعِد توصيل التيار عندما تكون مستعدًا.')):''),
  reading(tr('Selected load','الحمل المختار'),requested+' A'));
 s.flash=false;
}
const views={power:drawPower,series:drawSeries,parallel:drawParallel,domestic:drawHome};
function update(){
 const area=host(),s=state[tab];
 area.querySelectorAll('input').forEach(input=>{
  const key=input.dataset.key;
  let value=s[key].toFixed(key==='price'?2:1);
  if(key==='time')value=sig(s.time);
  if(tab==='series'&&!(key==='v'&&s.index===1))value=String(s[key]);
  const unit=input.dataset.unit||tr('units','وحدة نقدية');
  const display=key==='time'&&s.time===1800?'30.0 min':`${value} ${unit}`;
  area.querySelector(`output[for="${input.id}"]`).textContent=display;
  input.setAttribute('aria-valuetext',display);
 });
 area.querySelectorAll('.controls [aria-pressed]').forEach(b=>{
  const key=b.dataset.action;
  const on=key.startsWith('branch')?s.enabled[Number(key.at(-1))]:s[key];
  b.setAttribute('aria-pressed',String(on));
  b.querySelector('.toggle-state').textContent=on?tr('On','تشغيل'):tr('Off','إيقاف');
 });
 views[tab](s);
}
// Keep keyboard focus between the sticky circuit and the bottom navigation.
$('.screens').addEventListener('focusin',e=>{
 const el=e.target;
 if(innerWidth>860||!el.matches(':focus-visible'))return;
 requestAnimationFrame(()=>{
  if(document.activeElement!==el)return;
  const scene=host().querySelector('.scene');
  const top=scene&&getComputedStyle(scene).position==='sticky'?
   scene.getBoundingClientRect().bottom:$('.topbar').getBoundingClientRect().bottom;
  const bottom=$('.lg-nav').getBoundingClientRect().top;
  const rect=el.getBoundingClientRect();
  if(rect.top<top+8)window.scrollBy(0,rect.top-top-8);
  else if(rect.bottom>bottom-8)window.scrollBy(0,rect.bottom-bottom+8);
 });
});
function drawAll(){
 if(tab==='chal'){renderQuiz();return}
 const s=state[tab],area=host();
 area.dir=lang==='ar'?'rtl':'ltr';
 area.lang=lang;
 const titles=story(),help=area.querySelector('.panel > .lg-help');
 area.innerHTML=`<div class="play">
  <div class="scene">
   <h2>${titles[s.index][lang]}</h2>
   <svg class="apparatus" viewBox="0 0 600 350" role="img" aria-label="${names[tab][lang]}" dir="ltr"></svg>
   <dl class="meters"></dl>
  </div>
  <div class="summary group"><div class="equation"></div><div class="reason" role="status"></div></div>
  <div class="transport">
   ${reduced.matches?'':button('pause',paused?tr('Play','تشغيل'):tr('Pause','إيقاف مؤقت'))}
   <a href="hands-on-circuits.html">${tr('See also: Circuit Builder','انظر أيضًا: بناء الدوائر الكهربائية')}</a>
   ${button('language',tr('العربية','English'))}
  </div>
 </div>
 <aside class="panel">
  <section class="group">
   <h2>${tr('Guided scenes','مشاهد موجّهة')}</h2>
   <div class="presets">${examples[tab].map((e,i)=>button('preset'+i,tab==='power'&&i===1?math(e.title[lang]):e.title[lang],s.index===i)).join('')}</div>
  </section>
  <section class="group controls"><h2>${tr('Controls','أدوات التحكّم')}</h2>${controls(s)}</section>
  <dl class="group values"></dl>
 </aside>`;
 if(help)area.querySelector('.panel').prepend(help);
 area.querySelectorAll('.controls [aria-pressed]').forEach(b=>b.insertAdjacentHTML('beforeend','<span class="toggle-state"></span>'));
 update();
}
$('.screens').addEventListener('input',e=>{
 const key=e.target.dataset.key;
 if(!key)return;
 state[tab][key]=Number(e.target.value);
 if(key==='price')state.price=state.power.price;
 update();
});
$('.screens').addEventListener('click',e=>{
 const action=e.target.closest('button')?.dataset.action;
 if(!action)return;
 const s=state[tab];
 if(action.startsWith('preset')){
  preset(tab,Number(action.at(-1)));
  drawAll();
  host().querySelector(`[data-action="${action}"]`).focus({preventScroll:true});
  return;
 }
 if(action==='language'){language(tr('ar','en'));host().querySelector('[data-action="language"]').focus({preventScroll:true});return}
 if(action==='pause'){
  paused=!paused;root.classList.toggle('paused',paused);
  e.target.textContent=paused?tr('Play','تشغيل'):tr('Pause','إيقاف مؤقت');
  return;
 }
 if(action.startsWith('branch')){
  const i=Number(action.at(-1));
  s.enabled[i]=!s.enabled[i];
 }else if(action==='tap'||action==='dryer')s[action]=!s[action];
 if(tab==='domestic'&&s.index!==2){
  if(action==='restore'&&demand(s)<=15){s.tripped=false;s.fault=false}
  if(!s.tripped&&(demand(s)>15||action==='fault')){
   s.atTrip=demand(s);s.tripped=true;s.flash=true;s.fault=action==='fault';
  }
 }
 update();
});


// Correct answers come first. The displayed order is shuffled once per question.
const GEN=[
 [bi('Which expressions all give power?','أي مجموعة تعبّر كلّها عن القدرة؟'),
  ['I ΔV, I²R, ΔV²/R','I ΔV, IR, ΔV/R','I/ΔV, I²R, ΔV²R','I ΔV, I²/R, ΔV²R'],
  bi('Use Ohm’s law in the power equation.','عوّض بقانون أوم في معادلة القدرة.')],
 [bi('10.0 Ω heater, 120.0 V. Find power.','سخّان مقاومته 10.0 Ω وجهده 120.0 V. ما قدرته؟'),
  ['1.44 kW','12.0 W','144 kW','0.120 kW'],
  bi('Divide voltage squared by resistance.','اقسم مربّع فرق الجهد على المقاومة.')],
 [bi('1440 W for 30.0 min. Find energy.','ما الطاقة المستهلكة بقدرة 1440 W خلال 30.0 min؟'),
  ['0.720 kWh','720 kWh','43.2 kWh','1.44 kWh'],
  bi('Multiply 1.44 kW by 0.500 h.','اضرب 1.44 kW في 0.500 h.')],
 [bi('How does current behave?','كيف يتوزّع التيار؟'),
  [bi('Same in series. Branch currents add in parallel.','يتساوى في التوالي، وتُجمع تيارات الفروع في التوازي.'),
   bi('Add in series. Equal in parallel.','يُجمع في التوالي ويتساوى في التوازي.'),
   bi('Always equal in both.','يتساوى دائمًا في الحالتين.'),
   bi('Always split equally.','ينقسم دائمًا بالتساوي.')],
  bi('Current entering a junction equals current leaving.','مجموع التيارات الداخلة يساوي مجموع التيارات الخارجة.')],
 [bi('60.0 Ω, 30.0 Ω, 20.0 Ω in parallel. Find resistance.','مقاومات 60.0 Ω و30.0 Ω و20.0 Ω على التوازي. ما المقاومة المكافئة؟'),
  ['10.0 Ω','110 Ω','0.100 Ω','20.0 Ω'],
  bi('Add reciprocals, then invert the sum.','اجمع المقلوبات ثم خذ مقلوب المجموع.')],
 [bi('390 Ω and 470 Ω share 9.0 V in series. Find the 470 Ω drop.','وُصلت مقاومتان 390 Ω و470 Ω على التوالي بمصدر 9.0 V. ما الجهد على المقاومة 470 Ω؟'),
  ['4.9 V','9.0 V','4.1 V','4.5 V'],
  bi('Multiply 9.0 V by 470/860.','اضرب 9.0 V في النسبة 470/860.')],
 [bi('20 A through a 15 A fuse. What happens?','ماذا يحدث عند مرور 20 A في مصهر مقنّن عند 15 A؟'),
  [bi('The fuse melts. Current stops.','ينصهر سلك المصهر وينقطع التيار.'),bi('Current stays at 15 A.','يبقى التيار عند 15 A.'),bi('The fuse resets itself.','يعود المصهر للعمل تلقائيًا.'),bi('Current stays at 20 A.','يبقى التيار عند 20 A.')],
  bi('The current exceeds the fuse rating.','تجاوز التيار القيمة المقنّنة للمصهر.')],
 [bi('What happens during a short circuit?','ماذا يحدث عند قصر الدائرة؟'),
  [bi('A low-resistance path draws excessive current.','يسري تيار كبير في مسار منخفض المقاومة.'),bi('Resistance immediately increases.','تزداد مقاومة الدائرة فورًا.'),bi('The supply voltage doubles.','يتضاعف جهد المصدر.'),bi('All loads share current equally.','تتقاسم الأحمال التيار بالتساوي.')],
  bi('Lower resistance increases current at fixed voltage.','عند ثبات الجهد، يزداد التيار بانخفاض المقاومة.')],
 [bi('Why does starting the dryer dim lights?','لماذا تخفت الإضاءة عند تشغيل المجفف؟'),
  [bi('The wire drops more voltage.','يزداد هبوط الجهد في السلك.'),bi('The wire loses all resistance.','تنعدم مقاومة السلك.'),bi('The lamp receives more voltage.','يزداد جهد المصباح.'),bi('The fuse melts.','ينصهر سلك المصهر.')],
  bi('Less voltage reaches the lamp.','ينخفض فرق الجهد بين طرفي المصباح.')],
 [bi('Where do the meters go?','كيف نصل جهازي القياس؟'),
  [bi('Ammeter in series. Voltmeter in parallel.','الأميتر على التوالي والفولتميتر على التوازي.'),bi('Ammeter in parallel. Voltmeter in series.','الأميتر على التوازي والفولتميتر على التوالي.'),bi('Both in series.','كلاهما على التوالي.'),bi('Both in parallel.','كلاهما على التوازي.')],
  bi('Ammeter resistance is very low. Voltmeter resistance is very high.','مقاومة الأميتر صغيرة جدًا ومقاومة الفولتميتر كبيرة جدًا.')]
];
function bilingual(value){
 if(typeof value==='string')return isolate(value);
 return value[lang].replace(/\d+\/\d+|\d+(?:\.\d+)? (?:kWh|kW|W|V|A|Ω|min|h|s)/gu,isolate);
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
 const [prompt,answers,why]=GEN[question];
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
function restartQuiz(){question=points=0;choice=null;order=shuffle();renderQuiz();}
$('#qNext').onclick=()=>{
 if(question===GEN.length)restartQuiz();
 else if(choice!==null){question++;order=shuffle();choice=null;renderQuiz();}
 $('#qText').focus();
};
$('#qLang').onclick=()=>language(tr('ar','en'));


function language(value){
 lang=value;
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
 const title=tr('Electric Power and Household Circuits','القدرة الكهربائية والدوائر المنزلية');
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
LAB.reset=()=>{
 if(tab==='chal')restartQuiz();
 else{
  if(tab==='power')delete state.price;
  preset(tab,0);drawAll();
 }
};
LAB.onScreen=()=>{
 if(innerWidth<=860)window.scrollTo(0,0);
 window.Tour?.dismissOffer();
 const panel=host().querySelector('.panel');
 if(panel)panel.scrollTop=0;
};
addEventListener('DOMContentLoaded',()=>{
 language(lang);
 $('.lg-nav .home').addEventListener('click',()=>queueMicrotask(()=>language(lang)));
});
reduced.addEventListener('change',()=>{
 paused=reduced.matches;root.classList.toggle('paused',paused);drawAll();
});
root.classList.toggle('paused',paused);
themeLabel();
