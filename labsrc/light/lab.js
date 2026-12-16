const bi=(en,ar)=>({en,ar});
let lang='en';
try{if(localStorage.getItem('site-lang')==='ar')lang='ar'}catch{}
const tr=(en,ar)=>lang==='ar'?ar:en;
const isolate=text=>`\u2066${text}\u2069`;
const math=text=>`<bdi dir="ltr">${text}</bdi>`;

const names={
 lamp:bi("Lamp","المصباح"),
 colour:bi("Colour","الألوان"),
 filters:bi("Polarizers","الاستقطاب"),
 shift:bi("Red shift","الانزياح الأحمر"),
 chal:bi("Challenge","تحدٍّ")
};
const related=()=>`<a href="optics-lab.html">${tr('Mirrors and lenses','المرايا والعدسات')} ↗</a>`;
// Worked presets use older McGraw-Hill examples pending Saudi edition review.
// OWN NUMBERS: comparison presets, ranges and challenge variations.
const scenes={
 lamp:{
  presets:[['Example 1','مثال ١',{flux:1750,r:2.5}],['Twice as far','ضعف البعد',{flux:1750,r:5}],['Half as far','نصف البعد',{flux:1750,r:1.25}]],
  fields:()=>[['flux','Luminous flux','التدفق الضوئي',0,4000,25,'lm'],['r','Distance','البعد',.5,5,.05,'m',2]],
  tip:()=>tr('The point source shines equally in all directions. The sensor faces the lamp. Double the distance and watch the dot.','يشعّ المصدر النقطي بالتساوي في كل الاتجاهات. يواجه المستشعر المصباح. ضاعف البعد وراقب النقطة.'),
  render:lamp
 },
 colour:{
  modes:true,
  presets:[['Lights','أضواء',{paint:false,a:100,b:100,c:100}],['Paints','أصباغ',{paint:true,a:100,b:100,c:100}]],
  fields:s=>(s.paint?[['Cyan','سماوي'],['Magenta','أرجواني'],['Yellow','أصفر']]:[['Red','أحمر'],['Green','أخضر'],['Blue','أزرق']]).map(([en,ar],i)=>['abc'[i],en,ar,0,100,5,'%']),
  tip:s=>s.paint?tr('Ideal paints on white paper absorb parts of white light. Set magenta to zero. Real pigments vary.','تمتص الأصباغ المثالية على ورق أبيض أجزاء من الضوء الأبيض. اجعل الأرجواني صفرًا. تختلف الأصباغ الحقيقية.'):tr('Each beam adds light to the dark screen. Turn blue down to zero and look at the centre.','تضيف كل حزمة ضوءًا إلى الشاشة الداكنة. اخفض الأزرق إلى الصفر وراقب المركز.'),
  render:colour
 },
 filters:{
  presets:[['Parallel','متوازيان',{angle:0}],['Half','النصف',{angle:45}],['Crossed','متعامدان',{angle:90}]],
  fields:()=>[['angle','Angle between axes','الزاوية بين المحورين',0,180,1,'°']],
  tip:()=>tr('Unpolarized light first passes an ideal polarizer. Use the intensity after it as I₁ in Malus’s law.','يمر ضوء غير مستقطب أولًا عبر مستقطب مثالي. استخدم الشدة بعده في قانون مالوس.'),
  render:filters
 },
 shift:{
  presets:[['Galaxy','المجرة',{wave:491}],['At rest','سكون',{wave:486}],['Approaching','اقتراب',{wave:481}]],
  fields:()=>[['wave','Observed wavelength','الطول الموجي المرصود',476,496,.5,'nm',1]],
  tip:()=>tr('Compare the same hydrogen line in both spectra. This Doppler estimate assumes radial motion much slower than light.','قارن خط الهيدروجين نفسه في الطيفين. يفترض تقريب دوبلر حركة شعاعية أبطأ بكثير من الضوء.'),
  render:shift
 }
};
function lamp({flux,r}){
 const E=flux/(4*Math.PI*r*r),x=86+r*67,h=r*24;
 const gx=d=>490+40*d,gy=d=>282-192*(flux/4000)*(.5/d)**2;
 const glow=flux/4000;
 const points=repeat(151,i=>(i?'L':'M')+gx(.5+.03*i)+' '+gy(.5+.03*i));
 const svg=`<defs><radialGradient id="halo"><stop stop-color="${gold}"/><stop offset="1" stop-color="${gold}" stop-opacity="0"/></radialGradient></defs>
 ${bar(12,26,441,310,soft,20)}
 <g opacity="${glow**.4}">${disk(86,158,110,'url(#halo)')}
 <path d="M86 158L${x} ${158-h}v${2*h}Z" fill="${gold}" opacity=".23"/>
 ${repeat(5,i=>path(`M86 158L${x} ${158+h*(i-2)/2}`,gold,2))}</g>
 ${bar(45,271,82,9,muted)}${bar(80,201,12,72,ink)}
 ${disk(86,158,30,flux?'url(#halo)':paper,ink,3)}
 ${path('M75 191L78 152L85 162L94 152L97 191',ink)}
 ${bar(67,184,38,24,ink)}${path('M67 192h38M67 200h38',muted,3)}
 ${bar(x,145-h,14,26+2*h,ink)}${bar(x-4,158-h,8,2*h,gold)}
 ${path(`M86 292v12m0 -6H${x}m0 -6v12`,muted,2)}
 ${label((86+x)/2+Math.max(0,30-15*r),326,r.toFixed(2)+' m','num')}
 ${label(586,54,tr('Illuminance','الاستضاءة'))}
 ${path('M490 77V282H704',muted,2)}
 ${path(points,accent,4)}${path(`M${gx(r)} 282V${gy(r)}H490`,hot,2,dash)}
 ${disk(gx(r),gy(r),8,hot,paper,3)}
 ${[1,2,3,4,5].map(n=>label(gx(n),307,n,'small')).join('')}
 ${label(594,338,tr('Distance (m)','المسافة (m)'),'small')}
 ${label(608,125,'E ∝ 1/r²','num')}${label(567,80,'1273 lx','small')}`;
 return {title:tr('How much light reaches the sensor?','كم من الضوء يصل إلى المستشعر؟'),svg,
 meters:[[tr('Flux','التدفق'),flux+' lm'],[tr('Distance','البعد'),r.toFixed(2)+' m'],[tr('Illuminance','الاستضاءة'),sig(E)+' lx']],
 eq:`E = P / (4πr²) = ${sig(E)} lx`,
 why:tr('Twice the distance spreads the same light over four times the area.','عند مضاعفة البعد يتوزع الضوء نفسه على أربعة أمثال المساحة.'),
 steps:[`A = 4π × ${r.toFixed(2)}² ≈ ${fmt(4*Math.PI*r*r)} m²`,`E = ${flux} / (4π × ${r.toFixed(2)}²)`,`E ≈ ${sig(E)} lm/m²`]};
}
function colour(s){
 const p=s.paint,levels=[s.a,s.b,s.c],rgb=levels.map(n=>p?100-n:n);
 const names=p?['C','M','Y']:['R','G','B'];
 // Encode linear channel intensities for display on an sRGB screen.
 const channel=n=>Math.round(255*(n<=.0031308?12.92*n:1.055*n**(1/2.4)-.055));
 const fill=vals=>'rgb('+vals.map(v=>channel(v/100)).join(',')+')';
 const centres=[[218,118],[157,223],[279,223]];
 const svg=`<g style="isolation:isolate">${bar(10,5,416,350,p?'white':'black',22)}
 ${centres.map(([x,y],i)=>`<g style="mix-blend-mode:${p?'multiply':'screen'}">${disk(x,y,109,fill(rgb.map((v,j)=>i===j?v:p?100:0)))}</g>`).join('')}</g>
 ${centres.map(([x,y],i)=>disk(x+(i===0?0:i===1?-68:68),y+(i===0?-61:47),19,paper,muted)+label(x+(i===0?0:i===1?-68:68),y+(i===0?-54:54),names[i])).join('')}
 ${label(574,49,tr('Centre mix','لون المركز'))}
 ${disk(574,149,77,fill(rgb),muted,3)}
 ${rgb.map((v,i)=>label(472,267+i*33,'RGB'[i])+bar(494,252+i*33,194,14,line)+bar(494,252+i*33,1.94*v,14,fill(rgb.map((_,j)=>i===j?100:0)))).join('')}`;
 return {svg,title:p?tr('Mix paints on white paper','امزج الأصباغ على ورق أبيض'):tr('Overlap three beams of light','اجمع ثلاث حزم ضوئية'),
 meters:rgb.map((v,i)=>[[tr('Red','أحمر'),tr('Green','أخضر'),tr('Blue','أزرق')][i],v+'%']),
 eq:p?'R = 100% − C      G = 100% − M      B = 100% − Y':'R + G + B → '+tr('mixed light','ضوء مركب'),
 why:p?tr('Cyan removes red. Magenta removes green. Yellow removes blue.','يمتص السماوي الأحمر والأرجواني الأخضر والأصفر الأزرق.'):tr('All three beams at full intensity make white. No light gives black.','ينتج الأبيض عند جمع الحزم الثلاث بكامل شدتها. وفي غياب الضوء نرى الأسود.'),
 steps:rgb.map((v,i)=>'RGB'[i]+' = '+(p?'100% − '+levels[i]+'% = ':'')+v+'%')};
}
function filters({angle}){
 const fraction=Math.cos(angle*deg)**2,percent=fmt(50*fraction,1);
 function filter(x,turn){
  return `<g transform="translate(${x} 158)">
   ${bar(-8,89,16,66,muted)}${bar(-61,151,122,11,ink)}
   ${disk(0,0,102,soft,ink,6)}
   <g transform="rotate(${turn})">
    ${repeat(11,i=>{const u=16*(i-5),v=Math.sqrt(91**2-u**2);return path(`M${u} ${-v}V${v}`,accent,3)})}
    ${arrow(0,85,0,-173,ink)}${disk(0,-102,9,hot,paper,2)}
   </g></g>`;
 }
 const svg=`${label(133,30,tr('Polarizer','المستقطب'))}${label(390,30,tr('Analyzer','المحلّل'))}
 ${filter(133,0)}${filter(390,angle)}
 ${arrow(243,158,37,0,accent)}${arrow(502,158,37,0,accent)}
 ${label(624,30,tr('Output','الضوء النافذ'))}
 ${disk(624,158,77,'black',muted,4)}
 <g opacity="${Math.sqrt(fraction)}">${disk(624,158,74,'white')}</g>
 ${label(624,270,percent+'%','num')}
 ${label(133,348,'0°')}${label(390,348,angle+'°')}`;
 return {svg,title:tr('Turn the second polarizer','أدر المستقطب الثاني'),
 meters:[[tr('Incident','الساقط'),'100%'],[tr('After first','بعد الأول'),'50%'],[tr('After both','بعد الاثنين'),percent+'%']],
 eq:`I₂ = I₁ cos²(${angle}°) = ${fmt(100*fraction,1)}% × I₁`,
 why:tr('The output meter compares with the original unpolarized light.','يقارن مقياس الخرج الشدة بشدة الضوء الأصلي غير المستقطب.'),
 steps:['I₁ = ½ I₀',`I₂ / I₁ = cos²(${angle}°) ≈ ${fmt(fraction,4)}`,`I₂ / I₀ ≈ ${percent}%`]};
}
function shift({wave}){
 const delta=wave-486,z=delta/486,v=z*3e8;
 const x=360+delta*26;
 const motion=delta>0?tr('Receding','ابتعاد'):delta<0?tr('Approaching','اقتراب'):tr('No radial motion','لا حركة شعاعية');
 const speed=v===0?'0 m/s':sci(Math.abs(v))+' m/s';
 const strip=(y,pos,title,nm)=>label(185,y-15,title)+label(585,y-15,nm+' nm','num')+
  bar(44,y,632,68,'url(#spectrum)')+bar(pos-5,y,10,68,'black',0)+path(`M${pos} ${y+68}v11`,ink);
 const svg=`<defs><linearGradient id="spectrum"><stop stop-color="rgb(0,99,255)"/><stop offset=".5" stop-color="rgb(0,194,247)"/><stop offset="1" stop-color="rgb(0,228,182)"/></linearGradient></defs>
 ${strip(50,360,tr('Hydrogen in the lab','الهيدروجين في المختبر'),486)}
 ${path('M360 118V236',muted,2,dash)}${arrow(360,153,x-360,0,hot)}
 ${strip(227,x,tr('Galaxy','المجرة'),wave)}
 ${repeat(5,i=>label(100+130*i,330,476+5*i,'small'))}${label(663,330,'nm','small')}`;
 return {svg,title:tr('Track the hydrogen line','تتبّع خط الهيدروجين'),
 meters:[[tr('Shift','الانزياح'),(delta>0?'+':'')+fmt(delta)+' nm'],[tr('Motion','الحركة'),motion],[tr('Speed','السرعة'),speed]],
 eq:`z = (λobs − λ₀) / λ₀ ≈ ${fmt(z,5)}`,
 why:tr('Longer waves mean a red shift. The line can still be blue. Colours are approximate.','تعني زيادة الطول الموجي انزياحًا نحو الأحمر ولو بقي الخط أزرق. الألوان تقريبية.'),
 steps:[`Δλ = ${wave} − 486 = ${fmt(delta)} nm`,`v ≈ c Δλ / λ₀`,`v ≈ 3.00 × 10⁸ × (${fmt(delta)} / 486)`,`v ≈ ${v<0?'−':''}${speed}`]};
}


const host=()=>$('#p-'+tab);
const state={};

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
function preset(id,i){
 state[id]={...scenes[id].presets[i][2],selected:i};
}
for(const id in scenes)preset(id,0);
function paint(){
 const area=host(),s=state[tab],model=scenes[tab].render(s);
 area.querySelector('.apparatus').innerHTML=model.svg;
 area.querySelector('.apparatus').setAttribute('aria-label',model.title+' — '+model.why);
 area.querySelector('h2').textContent=model.title;
 area.querySelector('.meters').innerHTML=model.meters.map(([name,v])=>`<div class="meter"><dt>${name}</dt><dd><bdi>${v}</bdi></dd></div>`).join('');
 area.querySelector('.equation').innerHTML=math(model.eq);
 area.querySelector('.reason').textContent=model.why;
 area.querySelector('.steps').innerHTML=model.steps.map(t=>`<div>${math(t)}</div>`).join('');
 area.querySelectorAll('[data-key]').forEach(input=>{
  const key=input.dataset.key;
  const value=s[key].toFixed(+input.dataset.dp)+' '+input.dataset.unit;
  input.value=s[key];input.setAttribute('aria-valuetext',value);
  input.previousElementSibling.querySelector('output').value=value;
 });
 area.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.preset===s.selected));
}
function drawAll(){
 if(tab==='chal'){renderQuiz();return}
 const area=host(),scene=scenes[tab],s=state[tab];
 area.lang=lang;area.dir=lang==='ar'?'rtl':'ltr';
 const help=area.querySelector('.panel > .lg-help'),open=area.querySelector('details')?.open;
 area.innerHTML=`<div class="play">
  <div class="scene"><h2></h2>
   <svg class="apparatus" viewBox="0 0 720 360" role="img" dir="ltr"></svg>
   <dl class="meters"></dl>
  </div>
  <div class="summary group"><div class="equation"></div><div class="reason" role="status"></div></div>
  <div class="transport">
   <button class="btn" data-reset>${tr('Reset','إعادة')}</button>
   <div class="related">${related()}</div>
   <button class="btn" data-lang>${tr('العربية','English')}</button>
  </div>
 </div>
 <aside class="panel">
  <section class="group"><h2>${tr('Try it','جرّب')}</h2>
   <div class="presets">${scene.presets.map(([en,ar],i)=>`<button class="btn" data-preset="${i}">${tr(en,ar)}</button>`).join('')}</div>
  </section>
  <section class="group controls">
   ${scene.fields(s).map(([k,en,ar,min,max,step,unit,dp=0])=>{
    const id=tab+'-'+k;
    return `<div class="field"><div class="field-head"><label for="${id}">${tr(en,ar)}</label><output for="${id}" dir="ltr" class="val"></output></div>
     <input type="range" id="${id}" dir="ltr" data-key="${k}" data-dp="${dp}" data-unit="${unit}" min="${min}" max="${max}" step="${step}"></div>`;
   }).join('')}
   <p class="note">${scene.tip(s)}</p>
  </section>
  <details class="group" ${open?'open':''}><summary>${tr('Show the steps','خطوات الحل')}</summary><div class="steps" dir="ltr"></div></details>
 </aside>`;
 if(help)area.querySelector('.panel').prepend(help);
 paint();
}
$('.screens').addEventListener('input',e=>{
 const k=e.target.dataset.key;
 if(!k)return;
 const s=state[tab];s[k]=+e.target.value;if(!scenes[tab].modes)s.selected=-1;paint();
});
$('.screens').addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b||tab==='chal')return;
 if(b.hasAttribute('data-lang')){language(tr('ar','en'));host().querySelector('[data-lang]').focus({preventScroll:true});return}
 if(b.hasAttribute('data-reset')||b.hasAttribute('data-preset')){
  const idx=+(b.dataset.preset||0);
  preset(tab,idx);drawAll();
  host().querySelector(`[data-preset="${idx}"]`).focus({preventScroll:true});
 }
});
LAB.reset=()=>{if(tab==='chal')restartQuiz();else{preset(tab,0);drawAll()}};


const GEN=[
 [bi("Double the lamp distance. What fraction of the illuminance remains?","ضاعف بُعد المصباح. ما الكسر المتبقي من الاستضاءة؟"),
  ["¼", "½", "2", "4"],
  bi("The lit area grows by a factor of four.","تزداد المساحة المضاءة إلى أربعة أمثالها.")],
 [bi("Which unit measures illuminance?","ما وحدة الاستضاءة؟"),
  ["lx", "lm", "W", "nm"],
  bi("One lux is one lumen per square metre.","اللوكس يساوي لومنًا لكل متر مربع.")],
 [bi("A 1750 lm lamp is 2.50 m from a facing surface. Find the illuminance.","يبعد مصدر نقطي تدفقه 1750 lm عن سطح مواجه له مسافة 2.50 m. ما الاستضاءة؟"),
  ["22.3 lx", "55.7 lx", "280 lx", "700 lx"],
  "E = 1750 / (4π × 2.50²) ≈ 22.3 lx"],
 [bi("Mix equal red and green light. What do you see?","ما ناتج مزج ضوء أحمر وآخر أخضر متساويين في الشدة؟"),
  [bi("Yellow","أصفر"), bi("Cyan","سماوي"), bi("Blue","أزرق"), bi("White","أبيض")],
  bi("Adding red and green light produces yellow.","ينتج الضوء الأصفر من جمع الأحمر والأخضر.")],
 [bi("Mix ideal cyan and yellow paints in white light. Which colour remains?","امزج صبغتين مثاليتين سماوية وصفراء في ضوء أبيض. ما اللون المتبقي؟"),
  [bi("Green","أخضر"), bi("Red","أحمر"), bi("White","أبيض"), bi("Blue","أزرق")],
  bi("Cyan absorbs red. Yellow absorbs blue.","تمتص السماوية الأحمر وتمتص الصفراء الأزرق.")],
 [bi("How much unpolarized light passes one ideal polarizer?","ما نسبة الضوء غير المستقطب التي تمر عبر مستقطب مثالي واحد؟"),
  ["50%", "100%", "25%", "0%"],
  bi("All vibration directions are equally likely. The average of cos² is one half.","جميع اتجاهات الاهتزاز متساوية الاحتمال ومتوسط مربع جيب التمام يساوي النصف.")],
 [bi("Two polarizers cross at 90°. How much light passes both?","محورا مستقطبين مثاليين متعامدان. ما نسبة الضوء النافذ؟"),
  ["0%", "50%", "100%", "25%"],
  "cos²(90°) = 0"],
 [bi("What fraction of aligned polarized light passes an analyzer at 60°?","ما نسبة الضوء المستقطب النافذ من محلل يميل محوره بزاوية 60° عن اتجاه الاستقطاب؟"),
  ["25%", "50%", "75%", "100%"],
  "cos²(60°) = 0.25"],
 [bi("A 486 nm line appears at 491 nm. Find the wavelength change.","ظهر خط طوله الموجي 486 nm عند 491 nm. ما التغير في الطول الموجي؟"),
  ["+5 nm", "−5 nm", "+491 nm", "+977 nm"],
  "Δλ = 491 nm − 486 nm = +5 nm"],
 [bi("A hydrogen line shifts to a shorter wavelength due to motion. Which way does the source move?","انزاح خط الهيدروجين إلى طول موجي أقصر بسبب الحركة. كيف يتحرك المصدر؟"),
  [bi("Toward us","يقترب منا"), bi("Away from us","يبتعد عنا"), bi("At rest","ساكن"), bi("Only sideways","عرضيًا فقط")],
  bi("An approaching source gives a blue shift.","يحدث انزياح نحو الأزرق عند اقتراب المصدر.")]
];
function bilingual(value){
 if(typeof value==='string')return isolate(value);
 return value[lang].replace(/\d+(?:\.\d+)?(?: × 10[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)? (?:m\/s|T|Hz|nm)/gu,isolate);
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


function revealCurrentTab(){
 $('.lg-nav .scr .ph[aria-current=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
}
function language(value){
 requestAnimationFrame(revealCurrentTab);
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
 const title=tr('Light','الضوء');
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
 requestAnimationFrame(revealCurrentTab);
 if(innerWidth<=860)window.scrollTo(0,0);
 window.Tour?.dismissOffer();
 const panel=host().querySelector('.panel');
 if(panel)panel.scrollTop=0;
};
addEventListener('DOMContentLoaded',()=>{
 language(lang);
 $('.lg-nav .scr').addEventListener('focusin',e=>{
  if(e.target.matches(':focus-visible'))e.target.scrollIntoView({block:'nearest',inline:'nearest'});
 });
 $('.lg-nav .home').addEventListener('click',()=>queueMicrotask(()=>language(lang)));
});


themeLabel();
