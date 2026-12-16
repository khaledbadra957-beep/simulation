const bi=(en,ar)=>({en,ar});
let lang='en';
try{if(localStorage.getItem('site-lang')==='ar')lang='ar'}catch{}
const tr=(en,ar)=>lang==='ar'?ar:en;
const isolate=text=>`\u2066${text}\u2069`;
const math=text=>`<bdi dir="ltr">${text}</bdi>`;

const names={
 lamp:bi("Brightness","السطوع"),
 colour:bi("Colour mixing","مزج الألوان"),
 filters:bi("Polarizers","الاستقطاب"),
 shift:bi("Red shift","الانزياح الأحمر"),
 chal:bi("Challenge","تحدٍّ")
};
const related=()=>`<a href="optics-lab.html">${tr('Mirrors and lenses','المرايا والعدسات')} ↗</a>`;
// Inspire G11 M15, lessons 1–2. OWN NUMBERS: exploration ranges and quiz variations.
const scenes={
 lamp:{
  presets:[['Example 1','مثال ١',{flux:1750,r:2.5}],['1 m','متر',{flux:1750,r:1}],['2 m','متران',{flux:1750,r:2}],['Sheets','الحواجز',{flux:1750,r:1,sheet:1}]],
  fields:s=>s.sheet?[]:[['flux','Luminous flux','التدفق الضوئي',0,4000,25,'lm'],['r','Height','الارتفاع',.5,10,.05,'m',2]],
  extra:s=>s.sheet?`<div class="switches">${sheets.map(([a,b],i)=>control(''+(i+1),a,b,s.sheet===i+1)).join('')}</div>`:
   control('double',s.r<=5?'Double the height':'Halve the height',s.r<=5?'ضاعف الارتفاع':'اخفض الارتفاع إلى النصف'),
  act(s,key){if(key==='double'){s.r*=s.r<=5?2:.5;s.selected=-1}else s.sheet=+key},
  tip:s=>s.sheet?tr('A luminous lamp emits light. An illuminated desk reflects it. Rays travel straight in air.','يصدر المصباح المضيء الضوء ويعكسه المكتب المستضاء. تسير الأشعة في خطوط مستقيمة في الهواء.'):tr('The point source shines equally in all directions. Measure directly below it. Double the height and compare the lux readings.','يشعّ المصدر النقطي بالتساوي في كل الاتجاهات. قِس الاستضاءة تحته مباشرة ثم ضاعف الارتفاع وقارن القراءتين.'),
  render:lamp
 },
 colour:{
  modes:true,
  presets:[['Lights','أضواء',{a:100,b:100,c:100}],['Paints','أصباغ',{paint:true,a:100,b:100,c:100}],['Leaf','ورقة نبات',{leaf:true,a:100,b:100,c:100}],['Prism','منشور',{prism:true}]],
  fields:()=>[],
  extra:s=>s.prism?'':`<div class="switches">${(s.paint?[['Cyan','سماوي'],['Magenta','أرجواني'],['Yellow','أصفر']]:[['Red','أحمر'],['Green','أخضر'],['Blue','أزرق']]).map(([en,ar],i)=>control('abc'[i],en,ar,!!s['abc'[i]])).join('')}</div>`,
  act(s,k){s[k]=100-s[k]},
  tip:s=>s.prism?tr('A prism separates white light into colours. In a vacuum, wavelength times frequency gives the speed of light.','يفصل المنشور الضوء الأبيض إلى ألوانه. في الفراغ يساوي حاصل ضرب الطول الموجي في التردد سرعة الضوء.'):s.leaf?tr('Chlorophyll absorbs mainly red and blue. Switch off green. Our ideal green leaf then looks black.','يمتص الكلوروفيل أساسًا الأحمر والأزرق. أطفئ الأخضر فتبدو الورقة الخضراء المثالية سوداء.'):s.paint?tr('Pigments absorb some colours and reflect the rest. Remove magenta. What do cyan and yellow reflect together?','تمتص الأصباغ بعض الألوان وتعكس الباقي. أزل الأرجواني. ما اللون الذي تعكسه الصبغتان السماوية والصفراء معًا؟'):tr('Switch off blue to make yellow. Add blue again. Complementary colours combine to make white.','أطفئ الأزرق لتحصل على الأصفر. أعد تشغيله. يعطي جمع لونين متكاملين ضوءًا أبيض.'),
  render:colour
 },
 filters:{
  presets:[['Parallel','متوازيان',{angle:0}],['Half','النصف',{angle:45}],['Crossed','متعامدان',{angle:90}],['Glare','الوهج',{angle:0,glare:true}]],
  fields:()=>[['angle','Angle between axes','الزاوية بين المحورين',0,180,1,'°']],
  tip:s=>s.glare?tr('Water can reflect horizontally polarized glare. Turn the analyzer to 90° to block that component.','قد ينعكس عن الماء وهج مستقطب أفقيًا. أدر المحلّل إلى 90° لحجب هذه المركبة.'):tr('The first filter polarizes the light. The graph compares the output with the intensity just after that filter.','يستقطب المرشّح الأول الضوء. يقارن الرسم شدة الخرج بالشدة بعد المرشّح الأول مباشرة.'),
  render:filters
 },
 shift:{
  presets:[['Galaxy','المجرة',{speed:6.55}],['At rest','سكون',{speed:0}],['Approaching','اقتراب',{speed:-6.55}]],
  fields:()=>[['speed','Radial speed (+ away)','السرعة الشعاعية (+ ابتعاد)',-10,10,.05,'× 10⁶ m/s',2]],
  tip:()=>tr('Track the same hydrogen line. At speeds much lower than c, use the first-order Doppler approximation. Positive velocity means moving away.','تتبّع خط الهيدروجين نفسه. نستخدم تقريب دوبلر للسرعات الصغيرة مقارنة بسرعة الضوء. تشير الإشارة الموجبة إلى الابتعاد.'),
  render:shift
 }
};
const sheets=[['Transparent','شفاف'],['Translucent','شبه شفاف'],['Opaque','معتم']];
function lamp({flux,r,sheet}){
 const E=flux/(4*Math.PI*r*r),y=sheet?65:230-19*r;
 const gx=d=>425+26*d,gy=d=>276-190*flux/4000*(.5/d)**2;
 const plate=sheet?tr(...sheets[sheet-1]):'';
 const rays=repeat(5,i=>{
  const x=i-2;
  return path(`M190 ${y}L${190+x*26} ${sheet?158:284}`,gold,3)+
   (sheet&&sheet!==3?path(`M${190+x*26} 158L${190+(sheet===1?x*61:[-35,60,-95,17,115][i])} 284`,gold,3):'');
 });
 const graph=path('M425 78V276H702',muted,2)+path(repeat(161,i=>{const d=.5+9.5*i/160;return (i?'L':'M')+gx(d)+' '+gy(d)}),accent,4)+
  disk(gx(r),gy(r),8,hot,paper,3)+label(546,54,tr('Illuminance (lx)','الاستضاءة (lx)'))+label(475,91,'1273','small')+
  label(593,139,'E ∝ 1/r²','num')+repeat(6,i=>label(gx(i*2),302,i*2,'small'))+label(560,338,tr('Height (m)','الارتفاع (m)'));
 const svg=`${bar(8,5,365,345,soft,20)}${path(`M190 6V${y-12}`,muted,4)}
 <g opacity="${Math.sqrt(flux/4000)}">${rays}</g>
 ${disk(190,y,17,flux?gold:paper,ink)}${bar(178,y-26,24,12,ink)}
 ${bar(39,284,302,14,muted)}${bar(60,295,16,45,ink)}${bar(307,295,16,45,ink)}
 ${sheet?bar(55,150,270,16,[null,accent,muted,ink][sheet])+label(551,174,plate,'num'):
 bar(155,271,70,13,ink)+label(190,329,r.toFixed(2)+' m','num')+graph}`;
 if(sheet)return {svg,title:tr('Which rays reach the desk?','أي الأشعة تصل إلى المكتب؟'),meters:[[tr('Sheet','الحاجز'),plate],[tr('Light transmitted','الضوء النافذ'),[null,tr('Direct','مباشر'),tr('Scattered','مشتت'),tr('None','لا شيء')][sheet]]],eq:plate,why:scenes.lamp.tip({sheet}),steps:[tr('Clear → scattered → blocked','مباشر ← مشتت ← محجوب')]};
 return {svg,title:tr('How much light reaches the desk?','ما الاستضاءة على المكتب؟'),
 meters:[[tr('Flux','التدفق'),flux+' lm'],[tr('Height','الارتفاع'),r.toFixed(2)+' m'],[tr('Illuminance','الاستضاءة'),sig(E)+' lx']],
 eq:`E = P / (4πr²) = ${flux} / (4π × ${r.toFixed(2)}²) ≈ ${sig(E)} lx`,
 why:tr('Twice the height spreads light over four times the area. Illuminance falls to one quarter.','عند مضاعفة الارتفاع يتوزع الضوء على أربعة أمثال المساحة فتصبح الاستضاءة ربع قيمتها.'),
 steps:[`A = 4π × ${r.toFixed(2)}² ≈ ${fmt(4*Math.PI*r*r)} m²`,`E ≈ ${sig(E)} lm/m²`]};
}
function colour(s){
 if(s.prism)return {title:tr('Split white light','تحليل الضوء الأبيض'),svg:bar(2,4,716,352,'black',18)+path('M26 144L313 180','white',10)+
  '<path d="M246 287L360 66L478 287Z" fill="skyblue" fill-opacity=".3" stroke="white" stroke-width="3"/>'+
  ['red','orange','yellow','lime','cyan','blue','violet'].map((c,i)=>path(`M313 180L430 ${198+i*4}L669 ${219+17*i}`,c,5)).join(''),
  meters:[[tr('Input','الدخل'),tr('White','أبيض')],[tr('Output','الخرج'),tr('Spectrum','طيف')]],eq:'c = λf = 3.00 × 10⁸ m/s',why:scenes.colour.tip(s),steps:['f = c / λ','λ = c / f']};
 const p=s.paint,levels=[s.a,s.b,s.c],rgb=levels.map((n,i)=>p?100-n:s.leaf&&i!==1?0:n);
 const names=p?['C','M','Y']:['R','G','B'];
 // Encode linear channel intensities for display on an sRGB screen.
 const channel=n=>Math.round(255*(n<=.0031308?12.92*n:1.055*n**(1/2.4)-.055));
 const fill=vals=>'rgb('+vals.map(v=>channel(v/100)).join(',')+')';
 const centres=[[218,118],[157,223],[279,223]];
 const svg=`<g style="isolation:isolate">${bar(10,5,416,350,p?'white':'black',22)}
 ${centres.map(([x,y],i)=>`<g style="mix-blend-mode:${p?'multiply':'screen'}">${disk(x,y,109,fill((s.leaf?levels:rgb).map((v,j)=>i===j?v:p?100:0)))}</g>`).join('')}</g>
 ${centres.map(([x,y],i)=>disk(x+(i===0?0:i===1?-68:68),y+(i===0?-61:47),19,paper,muted)+label(x+(i===0?0:i===1?-68:68),y+(i===0?-54:54),names[i])).join('')}
 ${label(574,49,s.leaf?tr('Green leaf','ورقة خضراء'):tr('Centre mix','لون المركز'))}
 ${s.leaf?`<path d="M517 207Q470 70 640 72Q657 230 517 207Z" fill="${fill(rgb)}" stroke="${muted}" stroke-width="3"/>${path('M496 236L606 112',muted,4)}`:disk(574,149,77,fill(rgb),muted,3)}
 ${rgb.map((v,i)=>label(472,267+i*33,'RGB'[i])+bar(494,252+i*33,194,14,line)+bar(494,252+i*33,1.94*v,14,fill(rgb.map((_,j)=>i===j?100:0)))).join('')}`;
 return {svg,title:p?tr('Mix paints on white paper','امزج الأصباغ على ورق أبيض'):tr('Overlap three beams of light','اجمع ثلاث حزم ضوئية'),
 meters:rgb.map((v,i)=>[[tr('Red','أحمر'),tr('Green','أخضر'),tr('Blue','أزرق')][i],v+'%']),
 eq:s.leaf?'R = 0    G = '+s.b+'%    B = 0':p?'R = 100% − C      G = 100% − M      B = 100% − Y':'R + G + B → '+tr('mixed light','ضوء مركب'),
 why:s.leaf?scenes.colour.tip(s):p?tr('Cyan removes red. Magenta removes green. Yellow removes blue.','يمتص السماوي الأحمر والأرجواني الأخضر والأصفر الأزرق.'):tr('All three beams at full intensity make white. No light gives black.','ينتج الأبيض عند جمع الحزم الثلاث بكامل شدتها. وفي غياب الضوء نرى الأسود.'),
 steps:rgb.map((v,i)=>'RGB'[i]+' = '+(p?'100% − '+levels[i]+'% = ':'')+v+'%')};
}
function filters({angle,glare}){
 const fraction=Math.cos(angle*deg)**2,percent=fmt(100*fraction,1),axis=glare?90:0;
 function disc(x,a){
  return `<g transform="translate(${x} 147) rotate(${a})">${disk(0,0,66,soft,ink,5)}
  ${repeat(7,i=>{const u=(i-3)*15,v=Math.sqrt(55**2-u*u);return path(`M${u} ${-v}V${v}`,accent)})}${arrow(0,53,0,-110,ink)}${disk(0,-65,8,hot)}</g>`;
 }
 const svg=`${glare?bar(21,161,143,27,accent)+path('M12 75L80 161L170 114',gold,5):disc(90,0)}
 ${label(90,46,glare?tr('Water','الماء'):tr('Polarizer','المستقطب'))}
 ${arrow(168,146,40,0,accent)}${disc(287,angle+axis)}${label(287,46,tr('Analyzer','المحلّل'))}
 ${disk(182,281,43,'black',muted)}<g opacity="${Math.sqrt(fraction)}">${disk(182,281,41,'white')}</g>
 ${label(299,287,percent+'%','num')}
 ${path('M414 54V276H699',muted)}${label(544,37,'I₂ / I₁ (%)') }
 ${path(repeat(181,i=>(i?'L':'M')+(414+1.5*i)+' '+(276-200*Math.cos(i*deg)**2)),accent,4)}
 ${disk(414+angle*1.5,276-200*fraction,8,hot,paper,2)}
 ${repeat(5,i=>label(414+67.5*i,307,i*45+'°','small'))}${label(547,98,'100%')}${label(550,345,'θ')}`;
 return {svg,title:glare?tr('Reduce reflected glare','خفّف وهج الضوء المنعكس'):tr('Turn the second polarizer','أدر المستقطب الثاني'),
 meters:[[tr('Angle','الزاوية'),angle+'°'],['I₂ / I₁',percent+'%']],
 eq:`I₂ = I₁ cos²(${angle}°) = ${percent}% × I₁`,why:scenes.filters.tip({glare}),
 steps:[`cos(${angle}°) ≈ ${fmt(Math.cos(angle*deg),4)}`,`I₂ / I₁ ≈ ${fmt(fraction,4)}`]};
}
function shift({speed}){
 // Keep both frequency and wavelength to first order in v/c.
 const z=speed/300,delta=486*z,wave=486+delta,x=360+delta*16;
 const motion=speed>0?tr('Red shift','انزياح أحمر'):speed<0?tr('Blue shift','انزياح أزرق'):tr('At rest','سكون');
 const strip=(y,pos,title,nm)=>label(185,y-15,title)+label(585,y-15,nm+' nm','num')+
  bar(44,y,632,68,'url(#spectrum)')+bar(pos-5,y,10,68,'black',0)+path(`M${pos} ${y+68}v11`,ink);
 const svg=`<defs><linearGradient id="spectrum"><stop stop-color="rgb(0,99,255)"/><stop offset=".5" stop-color="rgb(0,194,247)"/><stop offset="1" stop-color="rgb(0,228,182)"/></linearGradient></defs>
 ${strip(50,360,tr('Hydrogen in the lab','الهيدروجين في المختبر'),486)}
 ${path('M360 118V236',muted,2,dash)}${arrow(360,153,x-360,0,hot)}
 ${strip(227,x,tr('Galaxy','المجرة'),wave)}
 ${repeat(5,i=>label(104+128*i,330,470+8*i,'small'))}${label(663,330,'nm','small')}`;
 return {svg,title:tr('Track the hydrogen line','تتبّع خط الهيدروجين'),
 meters:[[tr('Shift','الانزياح'),(delta>0?'+':'')+fmt(delta,1)+' nm'],[tr('Motion','الحركة'),motion],[tr('Observed','المرصود'),fmt(wave,1)+' nm']],
 eq:`Δλ ≈ λ₀ v / c = 486 × (${fmt(speed)} / 300) nm ≈ ${fmt(delta,1)} nm`,
 why:tr('Receding light sources have lower observed frequencies and longer wavelengths. Colours are approximate.','عند ابتعاد المصدر يقل التردد المرصود ويزداد الطول الموجي. الألوان تقريبية.'),
 steps:['c = 3.00 × 10⁸ m/s','fobs ≈ f (1 − v/c)',`fobs ≈ ${sci(3e8/(486e-9)*(1-z))} Hz`,`λobs ≈ 486 nm + Δλ ≈ ${Math.round(wave)} nm`]};
}


function buildModel({T,box,ball,rod,arrow,group,tag,put,mesh,tr},id,s){
 const steel=0x32495d,brass=0xeda323,teal=0x038398,silver=0xc6dbe2,white=0xffffff;
 const view={width:12,height:7.4,pitch:.14,yaw:-.16};
 function pane(o,opacity){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=opacity;return o}
 if(id==='lamp'){
  const y=s.sheet?2: -1.25+s.r*.39;
  box(0xbd8050,[0,-2.1,0],[7,.22,3.5]);
  for(const x of [-2.8,2.8])for(const z of [-1.35,1.35])box(steel,[x,-2.9,z],[.24,1.6,.24]);
  rod(steel,[0,y+.35,0],[0,3.5,0],.047);
  rod(steel,[0,y+.19,0],[0,y+.55,0],.33,undefined,.63);
  ball(s.flux?brass:silver,[0,y,0],.28);
  if(s.flux)put(new T.PointLight(0xffdd84,s.flux/1200,8),[0,y-.36,0]);
  box(steel,[0,-1.83,0],[1.65,.31,1]);
  tag(s.sheet?tr(...sheets[s.sheet-1]):sig(s.flux/(4*Math.PI*s.r*s.r))+' lx',[0,-2.54,1.85],.62);
  if(s.sheet)pane(box(teal,[0,.17,0],[5,.12,2.5]),[0,.22,.63,1][s.sheet]);
  if(s.flux)for(let i=-2;i<=2;i++){
   const mid=[i*.48,.2,0],end=[i*.98,-1.71,0];
   if(s.sheet===2)end[0]=[.3,-2,1.45,-.63,2.22][i+2];
   rod(brass,[0,y,0],s.sheet?mid:end,.023);
   if(s.sheet&&s.sheet!==3)rod(brass,mid,end,.023);
  }
  return {...view,width:8,height:8.2,graph:s.sheet?undefined:'331 38 289 310'};
 }
 if(id==='colour'){
  if(s.prism){
   const tri=new T.Shape();tri.moveTo(-1.7,-1.6);tri.lineTo(0,1.65);tri.lineTo(1.7,-1.6);tri.closePath();
   pane(mesh(new T.ExtrudeGeometry(tri,{depth:1.4,bevelEnabled:false}),0x76d9ee,[0,0,-.7]),.44);
   rod(white,[-5,1,0],[-.93,-.15,0],.095);
   [0xff3030,0xff8811,0xffd810,0x10cc40,0x10aeff,0x3344ff,0x962acc].forEach((c,i)=>{
    const edge=[1.15,-.42-i*.07,0];
    rod(c,[-.93,-.15,0],edge,.036);rod(c,edge,[5,-.68-i*.37,0],.055);
   });
   tag('c = λf',[0,2.5,0],.68);
   return view;
  }
  // Draw the actual overlap pattern on a wall in object space.
  const cv=document.createElement('canvas');cv.width=560;cv.height=428;
  const ctx=cv.getContext('2d');ctx.fillStyle=s.paint?'white':'black';ctx.fillRect(0,0,560,428);
  ctx.globalCompositeOperation=s.paint?'multiply':'screen';
  const palette=s.paint?['cyan','magenta','yellow']:['red','lime','blue'];
  const beams=[[280,140],[199,274],[361,274]];
  beams.forEach(([u,v],i)=>{
   if(!s['abc'[i]])return;
   ctx.fillStyle=palette[i];ctx.beginPath();ctx.arc(u,v,132,0,2*Math.PI);ctx.fill();
   if(!s.paint){
    const p=[(u-280)*.049,(214-v)*.036,3];
    rod(steel,p,[p[0],p[1],3.62],.31);
    rod([0xff0000,0x00ff00,0x0000ff][i],p,[(u-280)/70,(214-v)/70,.1],.085);
   }
  });
  box(steel,[0,0,-.12],[8.2,6.31,.21]);
  const tex=new T.CanvasTexture(cv);
  put(new T.Mesh(new T.PlaneGeometry(8,6.11),new T.MeshBasicMaterial({map:tex})),[0,0,.01]);
  if(s.leaf){
   const leaf=ball(s.b?0x13bb41:0x080909,[2.88,0,.43],1);leaf.scale.set(.67,1.25,.13);leaf.rotation.z=-.48;
   rod(steel,[2.14,-1.48,.6],[3.2,.7,.6],.04);
  }
  return {...view,pitch:.08,yaw:-.24};
 }
 if(id==='filters'){
  box(steel,[0,-2.3,0],[9,.2,2]);
  if(s.glare){box(teal,[-3,-.85,0],[2.7,.2,1.9]);rod(brass,[-4.5,1.5,0],[-3,-.73,0],.07);rod(brass,[-3,-.73,0],[-.35,0,0],.06)}
  else{
   for(let i=0;i<4;i++)rod(brass,[-4.3,.6*Math.cos(i*.785),.6*Math.sin(i*.785)],[-4.3,-.6*Math.cos(i*.785),-.6*Math.sin(i*.785)],.026);
   rod(brass,[-4.3,0,0],[.82,0,0],.07);
  }
  for(const x of s.glare?[.82]:[-2.05,.82]){
   rod(steel,[x,-2.2,0],[x,-1.31,0],.085);
   const disc=group([x,0,0]);disc.rotation.x=(x>0?s.angle:0)*deg+(s.glare?Math.PI/2:0);
   pane(rod(teal,[-.07,0,0],[.07,0,0],1.45,disc),.44);
   for(let i=-4;i<=4;i++){const z=i*.3,y=Math.sqrt(1.96-z*z);rod(steel,[.1,-y,z],[.1,y,z],.035,disc)}
   arrow(brass,[.15,-1.25,0],[.15,1.25,0],.07,disc);
  }
  const frac=Math.cos(s.angle*deg)**2;
  if(frac>1e-6)rod(brass,[.83,0,0],[3.5,0,0],.13*Math.sqrt(frac));
  const screen=box(white,[3.5,0,0],[.1,3,2.4]);screen.material=screen.material.clone();screen.material.color.setScalar(frac);
  tag(fmt(100*frac,1)+'%',[3.2,2.05,0],.68);
  return {...view,yaw:.61,pitch:.28,width:10.8,graph:'331 38 289 310'};
 }
 const z=s.speed/300;
 const galaxy=group([-3.7,.36,0]);galaxy.rotation.x=.97;
 for(let i=0;i<120;i++){
  const t=i*.091,a=t+(i%2)*Math.PI;
  ball(i%3?silver:brass,[.15*t*Math.cos(a),.15*t*Math.sin(a),.2*Math.sin(i*11)],.065,galaxy);
 }
 ball(brass,[0,0,0],.38,galaxy);ball(teal,[4,.36,0],.58);
 arrow(s.speed<0?teal:brass,[-3.7,2.05,0],[-3.7-s.speed*.17,2.05,0],.06);
 for(let i=0;i<90;i++){
  const p=j=>[-2.4+j*.064,.36+.53*Math.sin(j*.33/(1+z)),0];
  rod(0x08a7c9,p(i),p(i+1),.034);
 }
 tag('486 nm',[-3.7,-1.58,0]);tag(fmt(486*(1+z),1)+' nm',[4,-1.58,0]);
 return {...view,graph:'0 37 620 311',yaw:0,pitch:.12,height:5.7};
}


const experiment=window.ExperimentView(buildModel,tr,()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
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
 area.querySelector('.apparatus').innerHTML=`<g transform="translate(0 37.5) scale(.861111)">${model.svg}</g>`;
 experiment.sync(s,model.title);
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
 experiment.detach();
 if(tab==='chal'){renderQuiz();return}
 const area=host(),scene=scenes[tab],s=state[tab];
 area.lang=lang;area.dir=lang==='ar'?'rtl':'ltr';
 const help=area.querySelector('.panel > .lg-help'),open=area.querySelector('details')?.open;
 area.innerHTML=`<div class="play">
  <div class="scene"><h2></h2>
   <svg class="apparatus" viewBox="0 0 620 385" role="img" dir="ltr"></svg>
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
   ${scene.extra?.(s)||''}
   ${scene.fields(s).map(([k,en,ar,min,max,step,unit,dp=0])=>{
    const id=tab+'-'+k;
    return `<div class="field"><div class="field-head"><label for="${id}">${tr(en,ar)}</label><output for="${id}" dir="ltr" class="val"></output></div>
     <input type="range" id="${id}" dir="ltr" data-key="${k}" data-dp="${dp}" data-unit="${unit}" min="${min}" max="${max}" step="${step}"></div>`;
   }).join('')}
   <p class="note">${scene.tip(s)}</p>
  </section>
  <details class="group" ${open?'open':''}><summary>${tr('Show the steps','خطوات الحل')}</summary><div class="steps" dir="ltr"></div></details>
 </aside>`;
 experiment.mount(area,tab);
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
 if(b.dataset.action){
  scenes[tab].act(state[tab],b.dataset.action);
  drawAll();host().querySelector('[data-action="'+b.dataset.action+'"]')?.focus({preventScroll:true});return;
 }
 if(b.hasAttribute('data-lang')){language(tr('ar','en'));host().querySelector('[data-lang]').focus({preventScroll:true});return}
 if(b.hasAttribute('data-reset')||b.hasAttribute('data-preset')){
  const idx=+(b.dataset.preset||0);
  preset(tab,idx);experiment.reset();experiment.replay();drawAll();
  host().querySelector(`[data-preset="${idx}"]`).focus({preventScroll:true});
 }
});
LAB.reset=()=>{experiment.reset();experiment.replay();if(tab==='chal')restartQuiz();else{preset(tab,0);drawAll()}};

function control(key,en,ar,pressed){
 return `<button type="button" class="btn" data-action="${key}" ${pressed===undefined?'':`aria-pressed="${pressed}"`}>${tr(en,ar)}</button>`;
}
// Each round keeps its numbers during language and theme changes.
const pick=list=>list[Math.floor(Math.random()*list.length)];
function numeric(prompt,values,unit,why){
 return [prompt,values.map(n=>fmt(n,3)+' '+unit),why];
}


const colours=[bi('Red','أحمر'),bi('Green','أخضر'),bi('Blue','أزرق'),bi('Cyan','سماوي'),bi('Magenta','أرجواني'),bi('Yellow','أصفر')];
function pairQuiz(paint){
 const i=pick([0,1,2]),a=colours[(i+1)%3+(paint?3:0)],b=colours[(i+2)%3+(paint?3:0)];
 return [bi(`Mix ${a.en} and ${b.en} ${paint?'paints under white light':'lights'}. What do you see?`,`ما ناتج مزج ${paint?'صبغتين في ضوء أبيض':'ضوءين'} (${a.ar} + ${b.ar})؟`),
 [colours[i+(paint?0:3)],colours[i+(paint?3:0)],a,b],paint?bi('Each pigment absorbs one primary colour.','يمتص كل صبغ لونًا أساسيًا.'):bi('The two light channels add.','تُجمع شدتا الضوءين.')];
}
const GEN=[
 ()=>{const r=pick([2,2.5,4]),E=1750/(4*Math.PI*r*r);
 return numeric(bi(`A 1750 lm lamp hangs ${r} m above the desk. Find E in lux. Give three significant figures.`,`مصباح تدفقه 1750 lm على ارتفاع ${r} m فوق مكتب. احسب الاستضاءة بثلاثة أرقام معنوية.`),[E,E*r,E*(r===2?4:2),r===2||r===4?E/2:E*4].map(n=>+n.toPrecision(3)),'lx','E = P / (4πr²)')},
 ()=>{const k=pick([2,3,4]);return [bi(`Multiply the height by ${k}. What fraction of E remains?`,`زاد الارتفاع إلى ${k} أمثاله. ما الكسر المتبقي من الاستضاءة؟`),['1/'+k**2,'1/'+k,''+k,''+k**2],'E ∝ 1/r²']},
 ()=>pairQuiz(false),()=>pairQuiz(true),
 ()=>{const i=pick([0,1,2]),a=colours[i];return [bi(`Which light adds to ${a.en} to make white?`,`أي ضوء يكمل اللون (${a.ar}) ليعطي ضوءًا أبيض؟`),[colours[i+3],a,colours[(i+1)%3],colours[(i+2)%3]],bi('Supply the two missing channels.','أضف اللونين الأساسيين الناقصين.')]},
 ()=>{const a=pick([30,45,60]),c=Math.cos(a*deg);return numeric(bi(`At ${a}°, what percentage of I₁ passes the analyzer?`,`ما النسبة المئوية النافذة من شدة الضوء المستقطب عند زاوية ${a}°؟`),[100*c*c,100*c,50*c*c,100],'%','I₂ / I₁ = cos² θ')},
 ()=>{const i=pick([0,1,2,3,4]);return [bi(`Which angle transmits ${100-i*25}% of I₁?`,`ما الزاوية التي تسمح بمرور ${100-i*25}% من الشدة بعد المستقطب الأول؟`),[0,1,2,3].map(j=>[0,30,45,60,90][(i+j)%5]+'°'),'I₂ / I₁ = cos² θ']},
 ()=>{const away=pick([true,false]);return [bi(away?'A galaxy recedes. Which shift occurs?':'A galaxy approaches. Which shift occurs?',away?'ما الانزياح عند ابتعاد المجرة؟':'ما الانزياح عند اقتراب المجرة؟'),[...(away?[bi('Red','أحمر'),bi('Blue','أزرق')]:[bi('Blue','أزرق'),bi('Red','أحمر')]),bi('No shift','لا انزياح'),bi('Both','كلاهما')],'Δλ / λ ≈ v / c']},
 ()=>{const u=pick([-6.55,6.55,3]),d=486*u/300;return numeric(bi(`A 486 nm line has v = ${u} × 10⁶ m/s (+ away). Estimate the observed wavelength to 0.1 nm.`,`لخط طوله 486 nm سرعة شعاعية ${u} × 10⁶ m/s والموجب للابتعاد. قدّر الطول المرصود لأقرب عُشر نانومتر.`),[486+d,486-d,Math.abs(d),486].map(n=>+n.toFixed(1)),'nm','λobs ≈ λ₀ (1 + v/c)')},
 ()=>{const n=pick([400,500,600]);return numeric(bi(`Light has wavelength ${n} nm in a vacuum. Find f in THz.`,`طول موجة ضوئية في الفراغ ${n} nm. احسب التردد بالتيراهرتز.`),[300000/n,300/n,n,30000/n],'THz','f = c / λ   ·   1 THz = 10¹² Hz')}
];
let round=GEN.map(make=>make());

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
 const title=tr('Light: Brightness, Colour and Polarization','الضوء والسطوع واللون والاستقطاب');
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
