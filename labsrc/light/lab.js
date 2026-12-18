const bi=(en,ar)=>({en,ar});
let lang='en';
try{if(localStorage.getItem('site-lang')==='ar')lang='ar'}catch{}
const tr=(en,ar)=>lang==='ar'?ar:en;
const isolate=text=>`\u2066${text}\u2069`;
const math=text=>`<bdi dir="ltr">${text}</bdi>`;

const names={
 lamp:bi("Lamp","السطوع"),
 colour:bi("Colour","مزج الألوان"),
 filters:bi("Filters","الاستقطاب"),
 shift:bi("Shift","الانزياح الأحمر"),
 chal:bi("Challenge","تحدٍّ")
};
const related=()=>`<a href="optics-lab.html">${tr('Mirrors and lenses','المرايا والعدسات')} ↗</a>`;
// Inspire G11 M15, lessons 1–2. OWN NUMBERS: exploration ranges and quiz variations.
const scenes={
 lamp:{
  presets:[['Example 1','مثال ١',{flux:1750,r:2.5}],['1 m','متر',{flux:1750,r:1}],['2 m','متران',{flux:1750,r:2}],['Sheets','الحواجز',{flux:1750,r:1,sheet:1}]],
  fields:s=>s.sheet?[['sheet','Sheet','الحاجز',1,3,1,'']]:[['flux','Light output P','التدفق الضوئي P',0,4000,25,'lm'],['r','Height r','الارتفاع r',.5,10,.05,'m',2]],
  extra:s=>s.sheet?`<div class="switches">${sheets.map(([a,b],i)=>control(''+(i+1),a,b,s.sheet===i+1)).join('')}</div>`:
   control('double',s.r<=5?'Double the height':'Halve the height',s.r<=5?'ضاعف الارتفاع':'اخفض الارتفاع إلى النصف'),
  act(s,key){if(key==='double'){s.r*=s.r<=5?2:.5;s.selected=s.r===1?1:s.r===2?2:0}else s.sheet=+key},
  tip:s=>s.sheet?tr('A luminous lamp emits light. An illuminated desk reflects it. Rays travel straight in air.','يصدر المصباح المضيء الضوء ويعكسه المكتب المستضاء. تسير الأشعة في خطوط مستقيمة في الهواء.'):tr('The point source shines equally in all directions. Measure directly below it. Double the height and compare the lux readings.','يشعّ المصدر النقطي بالتساوي في كل الاتجاهات. قِس الاستضاءة تحته مباشرة ثم ضاعف الارتفاع وقارن القراءتين.'),
  render:lamp
 },
 colour:{
  modes:true,
  presets:[['Lights','أضواء',{a:100,b:100,c:100}],['Paints','أصباغ',{paint:true,a:100,b:100,c:100}],['Leaf','ورقة نبات',{leaf:true,a:100,b:100,c:100}],['Prism','منشور',{prism:true}]],
  fields:s=>s.prism?[]:(s.paint?[['Cyan','سماوي'],['Magenta','أرجواني'],['Yellow','أصفر']]:[['Red','أحمر'],['Green','أخضر'],['Blue','أزرق']]).map(([en,ar],i)=>['abc'[i],en,ar,0,100,100,'%']),
  extra:s=>s.prism?'':`<div class="switches">${(s.paint?[['Cyan','سماوي'],['Magenta','أرجواني'],['Yellow','أصفر']]:[['Red','أحمر'],['Green','أخضر'],['Blue','أزرق']]).map(([en,ar],i)=>control('abc'[i],en,ar,!!s['abc'[i]])).join('')}</div>`,
  act(s,k){s[k]=100-s[k]},
  tip:s=>s.prism?tr('A prism separates white light into colours. In a vacuum, wavelength times frequency gives the speed of light.','يفصل المنشور الضوء الأبيض إلى ألوانه. في الفراغ يساوي حاصل ضرب الطول الموجي في التردد سرعة الضوء.'):s.leaf?tr('Chlorophyll absorbs mainly red and blue. Switch off green. Our ideal green leaf then looks black.','يمتص الكلوروفيل أساسًا الأحمر والأزرق. أطفئ الأخضر فتبدو الورقة الخضراء المثالية سوداء.'):s.paint?tr('Pigments absorb some colours and reflect the rest. Remove magenta. What do cyan and yellow reflect together?','تمتص الأصباغ بعض الألوان وتعكس الباقي. أزل الأرجواني. ما اللون الذي تعكسه الصبغتان السماوية والصفراء معًا؟'):tr('Switch off blue to make yellow. Add blue again. Complementary colours combine to make white.','أطفئ الأزرق لتحصل على الأصفر. أعد تشغيله. يعطي جمع لونين متكاملين ضوءًا أبيض.'),
  render:colour
 },
 filters:{
  presets:[['Parallel','متوازيان',{angle:0}],['Half','النصف',{angle:45}],['Crossed','متعامدان',{angle:90}],['Glare','الوهج',{angle:0,glare:true}]],
  fields:()=>[['angle','Angle θ','الزاوية بين المحورين θ',0,180,1,'°']],
  tip:s=>s.glare?tr('Water can reflect horizontally polarized glare. Turn the analyzer to 90° to block that component.','قد ينعكس عن الماء وهج مستقطب أفقيًا. أدر المحلّل إلى 90° لحجب هذه المركبة.'):tr('The first filter polarizes the light. The graph compares the output with the intensity just after that filter.','يستقطب المرشّح الأول الضوء. يقارن الرسم شدة الخرج بالشدة بعد المرشّح الأول مباشرة.'),
  render:filters
 },
 shift:{
  presets:[['Galaxy','المجرة',{speed:6.55}],['At rest','سكون',{speed:0}],['Approaching','اقتراب',{speed:-6.55}]],
  fields:()=>[['speed','Speed v (+ away)','السرعة الشعاعية v (+ ابتعاد)',-10,10,.05,'× 10⁶ m/s',2]],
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
 bar(155,271,70,13,ink)+path(`M274 ${y}h20M284 ${y}V284m-10 0h20`,accent,3)+label(307,(y+284)/2,'r','num')+label(190,329,r.toFixed(2)+' m','num')+graph}`;
 if(sheet)return {svg,title:tr('Which rays reach the desk?','أي الأشعة تصل إلى المكتب؟'),meters:[[tr('Sheet','الحاجز'),plate],[tr('Light transmitted','الضوء النافذ'),[null,tr('Direct','مباشر'),tr('Scattered','مشتت'),tr('None','لا شيء')][sheet]]],eq:plate,why:scenes.lamp.tip({sheet}),steps:[tr('Clear → scattered → blocked','مباشر ← مشتت ← محجوب')]};
 return {svg,title:tr('How much light reaches the desk?','ما الاستضاءة على المكتب؟'),
 meters:[[tr('Light output P','التدفق P'),flux+' lm'],[tr('Height r','الارتفاع r'),r.toFixed(2)+' m'],[tr('Illuminance E','الاستضاءة E'),sig(E)+' lx']],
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
 meters:[[tr('Angle θ','الزاوية θ'),angle+'°'],[tr('Light through I₂ / I₁','الضوء النافذ I₂ / I₁'),percent+'%']],
 eq:`I₂ = I₁ cos²(${angle}°) = ${percent}% × I₁`,why:scenes.filters.tip({glare}),
 steps:[`cos(${angle}°) ≈ ${fmt(Math.cos(angle*deg),4)}`,`I₂ / I₁ ≈ ${fmt(fraction,4)}`]};
}
function shift({speed}){
 // Keep both frequency and wavelength to first order in v/c.
 const z=speed/300,delta=486*z,wave=486+delta,x=360+delta*16;
 const motion=speed>0?tr('Red shift','انزياح أحمر'):speed<0?tr('Blue shift','انزياح أزرق'):tr('At rest','سكون');
 const strip=(y,pos,title,nm)=>label(185,y-15,title)+label(585,y-15,nm+' nm','num')+
  bar(44,y,632,68,'url(#spectrum-'+tab+')')+bar(pos-5,y,10,68,'black',0)+path(`M${pos} ${y+68}v11`,ink);
 const svg=`<defs><linearGradient id="spectrum-${tab}"><stop stop-color="rgb(0,99,255)"/><stop offset=".5" stop-color="rgb(0,194,247)"/><stop offset="1" stop-color="rgb(0,228,182)"/></linearGradient></defs>
 ${strip(50,360,tr('Hydrogen in the lab','الهيدروجين في المختبر'),486)}
 ${path('M360 118V236',muted,2,dash)}${arrow(360,153,x-360,0,hot)}
 ${strip(227,x,tr('Galaxy','المجرة'),fmt(wave,1))}
 ${repeat(5,i=>label(104+128*i,330,470+8*i,'small'))}${label(683,330,'nm','small')}`;
 return {svg,title:tr('Track the hydrogen line','تتبّع خط الهيدروجين'),
 meters:[[tr('Shift Δλ','الانزياح Δλ'),(delta>0?'+':'')+fmt(delta,1)+' nm'],[tr('Motion','الحركة'),motion],[tr('Wavelength λ','الطول الموجي λ'),fmt(wave,1)+' nm']],
 eq:`Δλ ≈ λ₀ v / c = 486 × (${fmt(speed)} / 300) nm ≈ ${fmt(delta,1)} nm`,
 why:tr('Receding light sources have lower observed frequencies and longer wavelengths. Colours are approximate.','عند ابتعاد المصدر يقل التردد المرصود ويزداد الطول الموجي. الألوان تقريبية.'),
 steps:['c = 3.00 × 10⁸ m/s','fobs ≈ f (1 − v/c)',`fobs ≈ ${sci(3e8/(486e-9)*(1-z))} Hz`,`λobs ≈ 486 nm + Δλ ≈ ${Math.round(wave)} nm`]};
}


function buildModel({T,box,ball,rod,arrow,group,put,mesh,tr,mark,hit,zone},id,s){
 const steel=0x32495d,brass=0xeda323,teal=0x038398,silver=0xc6dbe2,white=0xffffff;
 const view={width:12,height:7.4,pitch:.14,yaw:-.16};
 function pane(o,opacity){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=opacity;return o}
 if(id==='lamp'){
  const y=s.sheet?2: -.72+s.r*.32;
  box(0xbd8050,[0,-2.1,0],[7,.22,3.5]);
  for(const x of [-2.8,2.8])for(const z of [-1.35,1.35])box(steel,[x,-2.9,z],[.24,1.6,.24]);
  rod(steel,[0,y+.35,0],[0,3.5,0],.047);
  rod(steel,[0,y+.19,0],[0,y+.55,0],.33,undefined,.63);
  ball(s.flux?brass:silver,[0,y,0],.28);
  if(s.flux)put(new T.PointLight(0xffdd84,s.flux/1200,8),[0,y-.36,0]);
  const sensor=box(steel,[0,-1.83,0],[1.65,.31,1]);
  if(s.sheet)zone('sheet',[0,.17,0],[5,.48,2.5]);
  else{
   mark(sensor,'spot');zone('spot',[0,-2.1,0],[7,.22,3.5]);
   zone('lamp',[0,y+.1,0],[1.35,1.14,1.22]);
   rod(teal,[2.45,y,0],[2.45,-1.96,0],.046);
   for(const h of [y,-1.96])rod(teal,[2.19,h,0],[2.71,h,0],.05);
   hit('distance',[2.45,y,0],[2.45,-1.96,0],.31);
  }

  if(s.sheet)pane(box(teal,[0,.17,0],[5,.12,2.5]),[0,.22,.63,1][s.sheet]);
  if(s.flux)for(let i=-2;i<=2;i++){
   const mid=[i*.48,.2,0],end=[i*.98,-1.71,0];
   if(s.sheet===2)end[0]=[.3,-2,1.45,-.63,2.22][i+2];
   rod(brass,[0,y,0],s.sheet?mid:end,.023);
   if(!s.sheet)hit('distance',[0,y-.34,0],end,.105);
   if(s.sheet&&s.sheet!==3)rod(brass,mid,end,.023);
  }
  const pulse=ball(white,[0,y,0],.085);
  pulse.visible=!!s.flux&&!s.sheet;
  return {...view,width:8.6,height:8.4,animate(t){pulse.position.y=y-(y+1.7)*(t%1)}};
 }
 if(id==='colour'){
  if(s.prism){
   const tri=new T.Shape();tri.moveTo(-1.7,-1.6);tri.lineTo(0,1.65);tri.lineTo(1.7,-1.6);tri.closePath();
   pane(mesh(new T.ExtrudeGeometry(tri,{depth:1.4,bevelEnabled:false}),0x76d9ee,[0,0,-.7]),.44);
   zone('prism',[0,0,0],[3.2,3.2,1.45]);
   rod(white,[-5,1,0],[-.93,-.15,0],.095);
   [0xff3030,0xff8811,0xffd810,0x10cc40,0x10aeff,0x3344ff,0x962acc].forEach((c,i)=>{
    const edge=[1.15,-.42-i*.07,0];
    rod(c,[-.93,-.15,0],edge,.036);rod(c,edge,[5,-.68-i*.37,0],.055);hit('prism',edge,[5,-.68-i*.37,0],.14);
   });

   return view;
  }
  // Draw the actual overlap pattern on a wall in object space.
  const cv=document.createElement('canvas');cv.width=560;cv.height=428;
  const ctx=cv.getContext('2d');ctx.fillStyle=s.paint?'white':'black';ctx.fillRect(0,0,560,428);
  ctx.globalCompositeOperation=s.paint?'multiply':'screen';
  const palette=s.paint?['cyan','magenta','yellow']:['red','lime','blue'];
  const beams=[[280,140],[199,274],[361,274]];
  beams.forEach(([u,v],i)=>{
   const p=[(u-280)*.049,(214-v)*.036,3],end=[(u-280)/70,(214-v)/70,.1];
   const target=ball(steel,end,1.91);target.scale.z=.09;target.visible=false;mark(target,'abc'[i]);
   if(!s.paint){
    mark(rod(steel,p,[p[0],p[1],3.62],.31),'abc'[i]);
    hit('abc'[i],p,end,.23);
   }
   if(!s['abc'[i]])return;
   ctx.fillStyle=palette[i];ctx.beginPath();ctx.arc(u,v,132,0,2*Math.PI);ctx.fill();
   if(!s.paint){

    rod([0xff0000,0x00ff00,0x0000ff][i],p,[(u-280)/70,(214-v)/70,.1],.085);
   }
  });
  box(steel,[0,0,-.12],[8.2,6.31,.21]);
  const tex=new T.CanvasTexture(cv);
  put(new T.Mesh(new T.PlaneGeometry(8,6.11),new T.MeshBasicMaterial({map:tex})),[0,0,.01]);
  if(s.leaf){
   const leaf=ball(s.b?0x13bb41:0x080909,[2.88,0,.43],1);leaf.scale.set(.67,1.25,.13);leaf.rotation.z=-.48;mark(leaf,'leaf');
   rod(steel,[2.14,-1.48,.6],[3.2,.7,.6],.04);
  }
  return {...view,width:11.3,height:8.1,pitch:.08,yaw:-.21};
 }
 if(id==='filters'){
  box(steel,[0,-2.3,0],[9,.2,2]);
  if(s.glare){zone('filter',[-3,-.85,0],[2.7,.5,1.9]);box(teal,[-3,-.85,0],[2.7,.2,1.9]);rod(brass,[-4.5,1.5,0],[-3,-.73,0],.07);rod(brass,[-3,-.73,0],[-.35,0,0],.06)}
  else{
   for(let i=0;i<4;i++)rod(brass,[-4.3,.6*Math.cos(i*.785),.6*Math.sin(i*.785)],[-4.3,-.6*Math.cos(i*.785),-.6*Math.sin(i*.785)],.026);
   rod(brass,[-4.3,0,0],[.82,0,0],.07);
  }
  for(const x of s.glare?[.82]:[-2.05,.82]){
   rod(steel,[x,-2.2,0],[x,-1.31,0],.085);
   const disc=mark(group([x,0,0]),x>0?'polarizer':'filter');disc.rotation.x=(x>0?s.angle:0)*deg+(s.glare?Math.PI/2:0);
   pane(rod(teal,[-.07,0,0],[.07,0,0],1.45,disc),.44);
   for(let i=-4;i<=4;i++){const z=i*.3,y=Math.sqrt(1.96-z*z);rod(steel,[.1,-y,z],[.1,y,z],.035,disc)}
   arrow(brass,[.15,-1.25,0],[.15,1.25,0],.07,disc);
  }
  const frac=Math.cos(s.angle*deg)**2;
  if(frac>1e-6)rod(brass,[.83,0,0],[3.5,0,0],.13*Math.sqrt(frac));
  const screen=box(white,[3.5,0,0],[.1,3,2.4]);box(steel,[3.57,0,0],[.08,3.2,2.6]);mark(screen,'output');hit('output',[1,0,0],[3.5,0,0],.23);screen.material=screen.material.clone();screen.material.color.setScalar(frac);

  return {...view,yaw:.61,pitch:.28,width:10.8};
 }
 const z=s.speed/300;
 const galaxy=mark(group([-3.7,.36,0]),'galaxy');zone('galaxy',[-3.7,.36,0],[3.3,3.2,1.2]);galaxy.rotation.x=.97;
 for(let i=0;i<120;i++){
  const t=i*.091,a=t+(i%2)*Math.PI;
  ball(i%3?silver:brass,[.15*t*Math.cos(a),.15*t*Math.sin(a),.2*Math.sin(i*11)],.065,galaxy);
 }
 ball(brass,[0,0,0],.38,galaxy);ball(teal,[4,.36,0],.58);
 arrow(s.speed<0?teal:brass,[-3.7,2.05,0],[-3.7-s.speed*.17,2.05,0],.06);
 for(let i=0;i<90;i++){
  const p=j=>[-2.4+j*.064,.36+.53*Math.sin(j*.33/(1+z)),0];
  rod(0x08a7c9,p(i),p(i+1),.034);hit('line',p(i),p(i+1),.16);
 }

 // The marker tracks the same hydrogen line as the flat spectrum.
 const lineX=486*z*.21;
 for(let i=0;i<60;i++)box(new T.Color().setHSL(.61-i*.003,1,.51),[(i-29.5)*.13,-1.45,0],[.132,.68,.09]);
 box(steel,[lineX,-1.45,.13],[.13,.83,.12]);zone('line',[0,-1.45,0],[8,1,.44]);
 hit('galaxy',[-3.7,2.05,0],[-3.7-s.speed*.17,2.05,0],.26);
 return {...view,yaw:0,pitch:.12,height:5.7,animate(t){galaxy.rotation.z=t*.09}};
}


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


function cardLabel(key,p,name){return p.key==='line'?tr('Wavelength λ','الطول الموجي λ'):name}
function cardValue(key,s,input,p){
 // Each step shifts the line by moving the source. Keep the rest line fixed.
 return p.key==='line'?lightValues(s).wave.toFixed(2)+' nm':input.getAttribute('aria-valuetext');
}
function valueText(k,s,input){
 if(k==='sheet')return tr(...sheets[s.sheet-1]);
 return s[k].toFixed(+input.dataset.dp)+' '+input.dataset.unit;
}
function lightValues(s){
 return {E:s.flux/(4*Math.PI*s.r*s.r),fraction:Math.cos(s.angle*deg)**2,
  wave:486*(1+s.speed/300)};
}
function partList(id,s){
 const {E,fraction,wave}=lightValues(s);
 if(id==='lamp'){
  if(s.sheet)return [part('sheet',tr('Sheet','الحاجز'),tr('A sheet lets light pass, scatters it or blocks it.','يسمح الحاجز بمرور الضوء أو يشتّته أو يحجبه.'),['sheet'])];
  return [
   part('lamp',tr('Lamp · P','المصباح · P'),tr('Luminous flux is the total light the lamp gives out, in lumens.','التدفق الضوئي هو مجموع الضوء الصادر من المصباح باللومن.'),['flux']),
   part('distance',tr('Distance · r','المسافة · r'),tr('Measure from the lamp to the spot directly below it.','قِس المسافة من المصباح إلى النقطة تحته مباشرة.'),['r']),
   part('spot',tr('Desk spot · E','بقعة الضوء · E'),tr('Illuminance is the light reaching each square metre of the desk.','الاستضاءة هي التدفق الضوئي الذي يصل إلى كل متر مربع من المكتب.'),['r'],'E = '+sig(E)+' lx')
  ];
 }
 if(id==='colour'){
  if(s.prism)return [part('prism',tr('Prism','المنشور'),tr('A prism bends different colours by different amounts.','يكسر المنشور الألوان بزوايا مختلفة.'),[],'c = λf')];
  const labels=s.paint?[['Cyan','سماوي'],['Magenta','أرجواني'],['Yellow','أصفر']]:[['Red','أحمر'],['Green','أخضر'],['Blue','أزرق']];
  const list=labels.map((pair,i)=>part('abc'[i],tr(...pair),s.paint?
   tr('This paint absorbs '+['red','green','blue'][i]+' light.','يمتص هذا الصبغ الضوء '+['الأحمر','الأخضر','الأزرق'][i]+'.'):
   tr('This beam adds light where the colours overlap.','تضيف هذه الحزمة ضوءًا حيث تتداخل الألوان.'),['abc'[i]]));
  if(s.leaf)list.push(part('leaf',tr('Leaf','الورقة'),tr('The leaf looks green when it reflects green light.','تبدو الورقة خضراء عندما تعكس الضوء الأخضر.'),['b']));
  return list;
 }
 if(id==='filters')return [
  part('filter',s.glare?tr('Water','الماء'):tr('First filter','المرشّح الأول'),s.glare?tr('Glare is bright light reflected from water.','الوهج ضوء ساطع ينعكس عن الماء.'):tr('A polarizer lets light vibrating in one direction through.','يمرّر المستقطب الضوء المهتز في اتجاه واحد.'),['angle']),
  part('polarizer',tr('Second filter · θ','المرشّح الثاني · θ'),tr('Turn the second filter to change the angle between the two directions.','أدر المرشّح الثاني لتغيير الزاوية بين الاتجاهين.'),['angle'],'I₂ / I₁ = '+fmt(100*fraction,1)+'%'),
  part('output',tr('Light through','الضوء النافذ'),tr('Intensity is light power per unit area. Compare the light in and out.','الشدة هي القدرة الضوئية لكل وحدة مساحة. قارن شدة الضوء الداخل والخارج.'),['angle'],'I₂ / I₁ = '+fmt(100*fraction,1)+'%')
 ];
 return [
  part('galaxy',tr('Galaxy · v','المجرة · v'),tr('A galaxy is a group of stars. Positive speed here means moving away.','المجرة مجموعة من النجوم. الإشارة الموجبة هنا تعني الابتعاد.'),['speed']),
  part('line',tr('Spectrum line · λ','خط الطيف · λ'),tr('Wavelength is the distance between two wave peaks. Speed shifts the line.','الطول الموجي هو المسافة بين قمتين متتاليتين. تُزيح السرعة الخط.'),['speed'],'v = '+fmt(s.speed)+' × 10⁶ m/s')
 ];
}
function tip(id,s){
 if(id==='lamp')return s.sheet?tr('Tap the sheet to change it.','اضغط على الحاجز لتغييره.'):tr('Tap the lamp or the distance line.','اضغط على المصباح أو خط المسافة.');
 if(id==='colour')return s.prism?tr('Tap the glass to see how it works.','اضغط على الزجاج لتعرف كيف يعمل.'):tr('Tap a colour to change the mix.','اضغط على لون لتغيير المزيج.');
 if(id==='filters')return tr('Tap the second filter to turn it.','اضغط على المرشّح الثاني لتدويره.');
 return tr('Tap the galaxy to change its speed.','اضغط على المجرة لتغيير سرعتها.');
}
function glossary(id,s){
 if(id==='lamp')return s.sheet?tr('Clear lets light through. Opaque blocks it.','يمرّر الشفاف الضوء ويحجبه المعتم.'):tr('P = light given out (lm)   ·   r = distance (m)   ·   E = light per square metre (lx)','P التدفق باللومن  ·  r المسافة بالمتر  ·  E الاستضاءة باللوكس');
 if(id==='colour'&&s.prism)return tr('c = speed of light in vacuum   ·   λ = wavelength   ·   f = waves per second','c سرعة الضوء في الفراغ  ·  λ الطول الموجي  ·  f عدد الموجات في الثانية');
 if(id==='colour')return (s.paint?tr('C cyan · M magenta · Y yellow · ','C سماوي · M أرجواني · Y أصفر · '):'')+tr('R red · G green · B blue','R أحمر · G أخضر · B أزرق');
 if(id==='filters')return tr('θ = angle between directions   ·   I₁ = light intensity in   ·   I₂ = light intensity out','θ الزاوية بين الاتجاهين  ·  I₁ شدة الضوء الداخل  ·  I₂ شدة الضوء الخارج');
 return tr('λ = wavelength (nm)   ·   Δλ = change in wavelength · v = speed toward or away from us · c = speed of light','λ الطول الموجي بالنانومتر · Δλ تغيره · v السرعة نحونا أو بعيدًا عنا  ·  c سرعة الضوء');
}
function targets(id,s){
 const full=[[0,0,720,360]];
 if(id==='lamp'){
  if(s.sheet)return {frames:[[0,0,382,360]],hits:hitBox('sheet',52,131,276,54)};
  const y=230-19*s.r;
  return {frames:[[0,0,382,360],[390,10,330,350]],hits:hitBox('spot',36,260,308,45)+hitLine('distance',284,y,284,284,48)+hitDisc('lamp',190,y,34)+hitBox('spot',415,69,290,216)};
 }
 if(id==='colour'){
  if(s.prism)return {frames:full,hits:hitBox('prism',23,63,648,268)};
  const hits=hitDisc('a',218,98,88)+hitDisc('b',135,237,95)+hitDisc('c',302,237,95)+
   (s.leaf?hitBox('leaf',473,60,190,175):'')+repeat(3,i=>hitBox('abc'[i],450,241+i*33,243,33));
  return {frames:[[0,0,435,360],[440,0,275,360]],hits};
 }
 if(id==='filters')return {frames:[[0,0,370,360],[380,0,340,360]],hits:
  hitDisc('filter',90,147,79)+hitDisc('polarizer',287,147,76)+hitDisc('output',182,281,53)+hitBox('output',400,44,297,236)};
 const x=360+486*s.speed/300*16;
 return {frames:full,hits:hitBox('galaxy',40,187,640,112)+hitBox('line',42,40,636,91)+hitBox('line',x-25,220,50,83)};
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
  const portrait=id==='filters'&&aspect<.9&&mode===0&&area.classList.contains('sk-expanded');
  const {width,height,yaw,pitch}=portrait?{...view,yaw:.8,pitch:.65,width:8.65}:view;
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
    init:()=>({time:0}),step(dt,P,S){S.time+=dt},readout:()=>[],
    draw2d(){area.classList.remove('has-model')},three:stage(id,area)
   }});
  const bar=area.querySelector('.transport');
  bar.querySelector('button[lang]').onclick=()=>language(tr('ar','en'));
  bar.querySelector('button[lang]').previousElementSibling.hidden=true;
  bar.querySelector('button[lang]').previousElementSibling.classList.add('unused-sound');
  area.querySelector('.play').insertAdjacentHTML('afterbegin','<h2 class="question"></h2>');
 }else{
  area.innerHTML='<div class="play"><h2 class="question"></h2><div class="scene"></div></div><aside class="panel"></aside>';
 }
 const scene=area.querySelector('.scene');
 scene.insertAdjacentHTML('beforeend','<div class="diagram" dir="ltr"></div>');
 scene.insertAdjacentHTML('afterend','<div class="key"></div>');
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
  <div class="extras"></div>${sliders}<p class="story"></p><div class="maths"></div><p class="reason"></p>${related()}<button type="button" class="btn" data-help>${tr('Help','مساعدة')}</button>
  </div></details>`;
}
function paint(){
 const area=host(),id=topic(),s=state[id],lesson=scenes[id],model=lesson.render(s);
 const diagram=area.querySelector('.diagram');
 diagram.innerHTML=drawing(id,s,model);
 area.querySelector('.question').textContent=model.title;
 area.querySelector('.tip').textContent=tip(id,s);
 area.querySelector('.story').textContent=lesson.tip(s);
 area.querySelector('.extras').innerHTML=lesson.extra?.(s)||'';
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
 closePart();
 for(const [k,kit] of Object.entries(kits))kit.setActive(k===tab);
 if(tab==='chal'){renderQuiz();return}
 const area=host(),id=topic(),s=state[id];
 if(!area.dataset.ready){
  mount(area,id);
  area.querySelector('.key').insertAdjacentHTML('afterend','<p class="gloss"></p>');
 }
 area.lang=lang;area.dir=rtl();
 const panel=area.querySelector('.panel'),help=panel.querySelector('.lg-help'),open=panel.querySelector('details')?.open;
 if(kits[tab]&&panel.lang!==lang)kits[tab].setLang(lang);
 panel.lang=lang;panel.dir=rtl();
 panel.innerHTML=panelHTML(id,s);
 if(help)panel.prepend(help);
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
 const id=topic();state[id]={...state[id],[k]:+e.target.value};paint();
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
 const key='light:view',stage=$('.screens');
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
