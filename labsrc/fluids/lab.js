/* OWN NUMBERS */ /* Display sizing follows the optics and momentum labs. Site card 49, module order 12.1. */
const ar=L=>L==='ar', tr=(L,en,ar)=>L==='ar'?ar:en;
function panel(x,B,C,hi,title,arf){x.globalAlpha=.93;x.fillStyle=C.surface||'#fff';x.strokeStyle=hi?C.accent:C.line;x.lineWidth=hi?2.5:1;x.beginPath();x.roundRect?x.roundRect(B.x,B.y,B.w,B.h,8):x.rect(B.x,B.y,B.w,B.h);x.fill();x.stroke();x.globalAlpha=1;
 x.fillStyle=C.ink;x.direction=arf?'rtl':'ltr';x.font='700 13px system-ui,"Segoe UI",Tahoma,sans-serif';x.textAlign=arf?'right':'left';x.fillText(title,arf?B.x+B.w-8:B.x+8,B.y+13);x.textAlign='left'}
function label3(TH,text,col,h){const c=document.createElement('canvas');c.width=256;c.height=96;const m=new TH.Sprite(new TH.SpriteMaterial({map:new TH.CanvasTexture(c),transparent:true,depthWrite:false}));m.userData.cv=c;m.scale.set(h*2.67,h,1);relabel(m,text,col);return m}
function relabel(m,text,col,bg){if(m.userData.txt===text+col+bg)return;m.userData.txt=text+col+bg;const c=m.userData.cv,x=c.getContext('2d');x.clearRect(0,0,256,96);x.direction=/[ء-ي]/.test(text)?'rtl':'ltr';
 if(bg){x.fillStyle=bg;x.beginPath();x.roundRect?x.roundRect(4,8,248,80,14):x.rect(4,8,248,80);x.fill()}x.font='700 '+(text.length>8?40:text.length>6?46:56)+'px '+(/[ء-ي]/.test(text)?'system-ui,"Segoe UI",Tahoma,sans-serif':'"IBM Plex Mono",monospace');x.textAlign='center';x.textBaseline='middle';
 if(!bg){x.lineWidth=9;x.lineJoin='round';x.strokeStyle='rgba(255,255,255,.85)';x.strokeText(text,128,50)}x.fillStyle=col;x.fillText(text,128,50);m.material.map.needsUpdate=true}
function lights(TH,sc){sc.add(new TH.HemisphereLight(0xffffff,0x667766,.8));const dl=new TH.DirectionalLight(0xffffff,.6);dl.position.set(20,50,30);sc.add(dl)}
function sceneEl(){return document.querySelector('#p-'+tab+' .scene')}
function clear(c,f){const e=sceneEl();if(e&&e.closest&&e.closest('.sk-nohud'))return c;const w=e?e.clientWidth:1200,d=Math.hypot(c.pos[0]-c.look[0],c.pos[1]-c.look[1],c.pos[2]-c.look[2]),k=f==null?1:f;
 if(w>=640){const s=d*.24*k;c.pos[0]+=s;c.look[0]+=s}else{const s=d*.1*k;c.pos[1]+=s;c.look[1]+=s}return c}
const word=(en,ar)=>({en,ar});
function arrow(x,x0,y0,x1,y1,c,w){const a=Math.atan2(y1-y0,x1-x0);x.strokeStyle=c;x.fillStyle=c;x.lineWidth=w||2.5;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();x.beginPath();x.moveTo(x1,y1);x.lineTo(x1-8*Math.cos(a-.45),y1-8*Math.sin(a-.45));x.lineTo(x1-8*Math.cos(a+.45),y1-8*Math.sin(a+.45));x.fill()}

/* OWN NUMBERS */ // Apparatus sizes, teaching presets, solvable motion and presentation rates are listed in the PR.
const G=9.8, RHO=1000, V400=400e-6, VG=1e-3, FULL=1440/72;
/* OWN NUMBERS */ // Five sample densities for the Wrap-Up, in g/cm³.
const sampleDensities=[.85,.95,1.00,1.10,1.25];
const clamp01=v=>Math.max(0,Math.min(1,v));
const labNames={pressure:word('Pressure','الضغط'),lift:word('Hydraulic lift','الرافعة الهيدروليكية'),buoyancy:word('Buoyancy','الطفو'),flow:word('Flow','الجريان'),solids:word('Solids','المواد الصلبة')};
const options={
 pressure:[word('Three legs','ثلاث أرجل'),word('Two legs','رجلان'),word('Submersible','غواصة')],
 buoyancy:[word('Steel','الفولاذ'),word('Soda can','علبة مشروب'),word('Light block','قالب خفيف'),word('Granite','الجرانيت'),word('Five samples','خمس عينات')],
 flow:[word('Venturi tube','أنبوب فنتوري'),word('Garden hose','خرطوم'),word('Wind tunnel','نفق هوائي')],
 solids:[word('Metal bar','قضيب فلزي'),word('Bridge joint','فاصل جسر'),word('Bonded strip','شريط ثنائي الفلز')]
};
const numberParam=(id,en,ar,min,max,step,value,unit)=>({id,label:word(en,ar),min,max,step,value,fmt:v=>v+' '+unit});
const modeParam=id=>({id:'mode',label:word('Experiment','التجربة'),min:0,max:options[id].length-1,step:1,value:0,fmt:(v,L)=>options[id][v][L]});
const params={
 pressure:[modeParam('pressure'),numberParam('depth','Dive depth','عمق الغوص',0,40,1,10,'m')],
 lift:[numberParam('stroke','Pedal travel','مسافة الدواسة',5,30,1,29,'cm')],
 buoyancy:[modeParam('buoyancy'),{id:'sample',label:word('Track density','الكثافة المختارة'),min:0,max:4,step:1,value:0,fmt:v=>sampleDensities[v].toFixed(2)+' g/cm³'}],
 flow:[modeParam('flow'),numberParam('ratio','Inlet / throat area','نسبة مساحة المدخل إلى الحلق',1,4,1,4,'')],
 solids:[modeParam('solids'),numberParam('temp','Final temperature','درجة الحرارة النهائية',21,84,1,84,'°C')]
};
const beat=(name,arName,en,ar,set,cam='observer')=>({label:word(name,arName),caption:word(en,ar),set,cam,play:true,reset:true,focus:'measure'});
/* OWN NUMBERS */ // Dive depths 10/20 m, pedal strokes 29/15 cm and pipe area ratios 4/2/1 are teaching presets.
const scenes={
 pressure:[
 beat('Three feet on the floor','ثلاث أرجل على الأرض','A 364 N child sits on a 41 N stool. Watch the total load reach the floor.','يجلس طفل وزنه 364 N على مقعد وزنه 41 N. راقب انتقال الحمل إلى الأرض.',{mode:0,depth:10}),
 beat('Rock onto two feet','الارتكاز على رجلين','The same weight now acts on 12.9 cm². Compare the pressure.','يؤثر الوزن نفسه الآن في مساحة 12.9 cm². قارن الضغط.',{mode:1,depth:10}),
 beat('Dive to 10 m','الغوص إلى 10 m','The gauge reads zero at the surface. Watch it rise as the vessel descends.','يقرأ المقياس صفرًا عند السطح. راقب ازدياد القراءة أثناء الغوص.',{mode:2,depth:10}),
 beat('Dive twice as deep','مضاعفة العمق','At 20 m the water adds twice as much pressure. Atmospheric pressure is shown separately.','عند عمق 20 m تتضاعف زيادة الضغط الناتجة عن الماء. يظهر الضغط الجوي في قراءة مستقلة.',{mode:2,depth:20})],
 lift:[
 beat('The dentist’s chair','كرسي طبيب الأسنان','A 1600 N chair sits on a 1440 cm² piston. The pedal pushes a 72 cm² piston, so it needs only F₁ = 1600 × 72 ÷ 1440 = 80 N.','يرتكز كرسي وزنه 1600 N على مكبس مساحته 1440 cm². تدفع الدواسة مكبسًا مساحته 72 cm²، فتكفي قوة F₁ = 1600 × 72 ÷ 1440 = 80 N.',{stroke:29}),
 beat('Follow the oil','تتبّع الزيت','Press the pedal through 15 cm. The same volume of oil leaves the narrow cylinder and enters the wide one, 20 times wider, so the chair rises only 0.75 cm.','اضغط الدواسة مسافة 15 cm. ينتقل الحجم نفسه من الزيت من الأسطوانة الضيقة إلى الواسعة الأعرض بعشرين مرة، فيرتفع الكرسي 0.75 cm فقط.',{stroke:15},'zoom')],
 buoyancy:[
 beat('Drop the steel','أفلت الفولاذ','Release 400 cm³ of steel under water. Compare its weight with the upward force.','أفلت قطعة فولاذ حجمها 400 cm³ تحت الماء. قارن وزنها بقوة الطفو.',{mode:0,sample:0}),
 beat('Suspend the can','العلبة المعلّقة','Release the can at rest. Its weight balances the upthrust.','أفلت العلبة من السكون. يعادل وزنها قوة الطفو.',{mode:1,sample:0}),
 beat('Release the light block','أفلت القالب الخفيف','Watch the block rise. At the surface only the submerged part displaces water.','راقب صعود القالب. عند السطح يزيح الجزء المغمور فقط ماءً.',{mode:2,sample:0}),
 beat('Weigh granite under water','زِن الجرانيت تحت الماء','Lower the scale slowly. Compare its reading in air and under water.','أنزل الميزان ببطء. قارن قراءته في الهواء وتحت الماء.',{mode:3,sample:0}),
 beat('Five samples','خمس عينات','Release all five. Choose a density to follow its forces and final position.','أفلت العينات الخمس. اختر كثافة لتتابع قوتَي الوزن والطفو والموضع النهائي.',{mode:4,sample:0})],
 flow:[
 beat('Trace a dye pulse','تتبّع دفعة صبغة','Follow the dye into the throat. It speeds up there, and the lower middle column shows the drop in static pressure.','تتبّع الصبغة في المقطع الضيق. تزداد سرعتها فيه، ويبيّن انخفاض العمود الأوسط نقص الضغط السكوني.',{mode:0,ratio:4}),
 beat('Widen the throat','وسّع المقطع','Reduce the area ratio. Compare the speeds and the three water levels.','قلّل نسبة المساحتين. قارن السرعات ومناسيب الماء الثلاثة.',{mode:0,ratio:2}),
 beat('Thumb over the hose','الإبهام على الخرطوم','Hold the inlet flow rate constant. A smaller opening sends the water out faster.','ثبّت معدل التدفق عند المدخل. يخرج الماء أسرع من الفتحة الأصغر.',{mode:1,ratio:2}),
 beat('Streamlines over a car','خطوط الانسياب فوق سيارة','A marked pulse of air follows curved paths over the car. The lines show direction.','تتبّع دفعة هواء مميزة في مسارات منحنية فوق السيارة. تبيّن الخطوط اتجاه الجريان.',{mode:2,ratio:1})],
 solids:[
 beat('Heat the bar','سخّن القضيب','Heat a 1.60 m bar from 21 to 84 °C. Read its small length change on the enlarged gauge.','سخّن قضيبًا طوله 1.60 m من 21 إلى 84 °C. اقرأ التغير الصغير في طوله على المؤشر المكبّر.',{mode:0,temp:84}),
 beat('A bridge joint','فاصل التمدد','The two fixed outer ends stay in place. Both warm sections expand into the gap.','يبقى الطرفان الخارجيان ثابتين. يتمدد الجزآن نحو الفجوة عند التسخين.',{mode:1,temp:84}),
 beat('Two bonded metals','فلزّان ملتصقان','The layer that expands more becomes the outside of the bend.','تقع الطبقة الأكثر تمددًا على الجانب الخارجي للانحناء.',{mode:2,temp:84})]
};

/* OWN NUMBERS */ // Tank water depth, release height, and half-water density for the light block.
const WATERLINE=.32, BED=0;
function submerged(y,h){return clamp01((WATERLINE-y)/h)}
function sampleBody(density){
 const mass=density*V400,h=Math.cbrt(V400);
 return {density,h,mass,y:.16,vy:0,rest:density===RHO};
}
function initial(id,P){
 const s={id,mode:P.mode||0,x:0,t:0,done:false,lang:fluidLang};
 if(id==='buoyancy'&&P.mode!==3){
   const ds=P.mode===4?sampleDensities.map(d=>d*RHO):[[35/G/V400,RHO,RHO/2][P.mode]];
  s.bodies=ds.map(sampleBody);s.done=s.bodies.every(b=>b.rest);
 }
 if(id==='flow'){s.dye=Array.from({length:9},(_,i)=>-pulseLength*i/8);s.x=-pulseLength;}
 document.getElementById('p-'+id).dataset.mode=s.mode;
 return s;
}
/* OWN NUMBERS */ // Linear damping, solver tolerances and slowed playback for visible settling.
function advanceBody(b,dt){
 if(b.rest)return;
 const equilibrium=b.density>=RHO?BED:WATERLINE-b.h*b.density/RHO;
 const a=G*(RHO/b.density*submerged(b.y,b.h)-1)-6*b.vy;
 b.vy+=a*dt;b.y+=b.vy*dt;
 if(b.y<=BED){b.y=BED;b.vy=0;if(b.density>RHO)b.rest=true}
 if(Math.abs(b.y-equilibrium)<.00012&&Math.abs(b.vy)<.001){b.y=equilibrium;b.vy=0;b.rest=true}
}
/* OWN NUMBERS */ // Flow apparatus: metres, m/s, cm² and Pa. The hose discharges 0.20 m above its tray.
const pipeLength=1.2,pulseLength=.16,entrySpeed=1,inletArea=4,basePressure=12000;
function areaFraction(u,ratio,hose){
 const t=hose?clamp01((u-.70)/.25):clamp01((.30-Math.abs(u-.5))/.18);
 return 1-(1-1/ratio)*t*t*(3-2*t);
}
function endPosition(id,P){
 if(id==='pressure')return P.mode===2?P.depth:1;
 if(id==='lift')return P.stroke;
 if(id==='solids')return P.temp-21;
 if(id==='buoyancy')return .16; // lower the suspended cube through the surface
 if(P.mode===1)return pipeLength+P.ratio*entrySpeed*Math.sqrt(2*.20/G);
 return pipeLength;
}
function advance(dt,P,s){
 if(s.done||dt<=0)return;
 s.t+=dt;
 if(s.bodies){
  // Semi-implicit integration in small steps; the rest test uses position AND velocity.
  let left=dt*(P.mode===0?.12:.45);while(left>1e-9){const ds=Math.min(.004,left);for(const b of s.bodies)advanceBody(b,ds);left-=ds}
  s.done=s.bodies.every(b=>b.rest);return;
 }
 const goal=endPosition(s.id,P);
 let rate;
 if(s.id==='flow'){
  s.dye=s.dye.map(x=>Math.min(goal,x+dt*.20*(P.mode===2?1:entrySpeed/areaFraction(clamp01(x/pipeLength),P.ratio,P.mode===1))));
  s.x=s.dye[s.dye.length-1];s.done=s.x>=goal;return;
 }else if(s.id==='pressure')rate=P.mode===2?3:.50;
 else if(s.id==='lift')rate=5;
 else if(s.id==='solids')rate=12;
 else rate=.032;
 s.x=Math.min(goal,s.x+dt*rate);s.done=s.x>=goal;
}
const row=(en,ar,value)=>[word(en,ar),value];
function reading(s,P){
 const x=s.x,rows=[],id=s.id,mode=s.mode;
 let law,status,series=[],metric;
 if(id==='pressure'&&mode<2){
  const weight=41+364*(mode===0?x:1),area=mode===0||x===0?19.3:12.9,pressure=weight/(area*1e-4);
  law='P = F/A';metric=sci(pressure,2)+' Pa';
  rows.push(row('Load','الحمل',weight.toFixed(0)+' N'),row('Contact area','مساحة التلامس',area.toFixed(1)+' cm²'),row('Floor pressure','الضغط على الأرض',metric));
  status=mode===0?word('Three feet in contact','ثلاث أرجل ملامسة'):word('Rock onto two feet','ارتكاز على رجلين');
  series=[[word('Three feet','ثلاث أرجل'),405/.00193/1000],[word('Two feet','رجلان'),405/.00129/1000]];
 }else if(id==='pressure'){
  const p=RHO*G*x;law='ΔP = ρgh';metric=(p/1000).toFixed(1)+' kPa';
  rows.push(row('Depth','العمق',x.toFixed(1)+' m'),row('Gauge pressure','الضغط المقيس',sci(p,1)+' Pa'),row('Absolute pressure','الضغط المطلق',(101.325+p/1000).toFixed(3)+' kPa'));
  status=s.done?word('At target depth','عند العمق المطلوب'):word('Descending','جارٍ الغوص');
  series=[[word('Blood','الدم'),16],[word('Everest','إفرست'),30],[word('Atmosphere','الغلاف الجوي'),101.325],[word('Trench','الخندق المحيطي'),1.1e5]];
 }else if(id==='lift'){
  law='F₂/F₁ = A₂/A₁';metric='1440 cm²';
  rows.push(row('Pedal / load','الدواسة / الحمل','80 N / 1600 N'),row('Area ratio','نسبة المساحتين',FULL.toFixed(0)),row('Input / output area','مساحتا المكبسين','72 cm² / '+metric),row('Input travel','مسافة الدواسة',x.toFixed(1)+' cm'),row('Chair rise','ارتفاع الكرسي',(x/FULL).toFixed(2)+' cm'));
  status=s.done?word('Pedal at stop','بلغت الدواسة نهاية شوطها'):word('Oil transfers volume','ينقل الزيت الحجم المزاح');
  series=[[word('Input travel','مسافة الدواسة'),x],[word('Chair rise','ارتفاع الكرسي'),x/FULL]];
 }else if(id==='buoyancy'){
  const b=s.bodies?.[mode===4?P.sample:0],v=b?V400:VG,h=b?b.h:.10,y=b?b.y:WATERLINE+.03-x;
  const frac=submerged(y,h),weight=b?b.mass*G:2700*VG*G,up=RHO*G*v*frac;
  law='Fᵦ = ρVg';metric=up.toFixed(1)+' N';
  rows.push(row('Object volume','حجم الجسم',b?'400 cm³':'1.00 × 10⁻³ m³'),row('Density','الكثافة',b?(b.density/1000).toFixed(2)+' g/cm³':'2.70 × 10³ kg/m³'),row('Weight','الوزن',weight.toFixed(1)+' N'),row('Buoyant force','قوة الطفو',metric));
  if(!b){law='T = W − Fᵦ';metric=(weight-up).toFixed(1)+' N';rows.push(row('Spring scale','الميزان الزنبركي',metric))}
  else rows.push(row('Submerged volume','الحجم المغمور',(frac*400).toFixed(0)+' cm³'));
  status=!b?word('Spring scale','ميزان زنبركي'):!b.rest?word('Released','بعد الإفلات'):b.y===0?word('On the bottom','على القاع'):b.density===RHO?word('Neutrally buoyant','طفو متعادل'):word('Floating','طافٍ');
  series=[[word('Weight','الوزن'),weight],[word('Buoyancy','الطفو'),up]];
 }else if(id==='flow'){
  if(mode===2){
   law='v ∥ streamline';metric=word('Air pulse','دفعة هواء');
   rows.push(row('Tracer','المتتبّع',word('Air','هواء')),row('Path','المسار',word('Along the streamlines','على امتداد خطوط الانسياب')));
   status=word('Wind tunnel','نفق هوائي');
  }else{
   const v=entrySpeed*P.ratio;law='A₁v₁ = A₂v₂';metric=v.toFixed(1)+' m/s';
   rows.push(row('Inlet / narrow area','مساحة المدخل / المقطع الضيق',inletArea.toFixed(1)+' / '+(inletArea/P.ratio).toFixed(1)+' cm²'),row('Inlet / narrow speed','سرعة المدخل / المقطع الضيق','1.0 / '+metric),row('Flow rate','معدل التدفق',(inletArea*entrySpeed*100).toFixed(0)+' cm³/s'));
   if(mode===0){const throat=basePressure+.5*RHO*(1-v*v);rows.push(row('Gauge pressure · 1 / 2 / 3','الضغط المقيس · 1 / 2 / 3','12.0 / '+(throat/1000).toFixed(1)+' / 12.0 kPa'));series=[[word('Inlet','المدخل'),12],[word('Throat','الحلق'),throat/1000],[word('Outlet','المخرج'),12]]}
   else series=[[word('Inlet','المدخل'),1],[word('Opening','الفتحة'),v]];
   status=s.done?word('Dye has arrived','وصلت الصبغة'):word('Follow the dye','تتبّع الصبغة');
  }
 }else{
  const delta=.0017*x/(84-21);law=mode===2?'ΔL ∝ α':'ΔL = αL₁ΔT';metric=(delta*1000).toFixed(2)+' mm';
  rows.push(row('Temperature','درجة الحرارة',(21+x).toFixed(1)+' °C'));
  if(mode===0)rows.push(row('Initial length','الطول الابتدائي','1.60 m'),row('Extension','الاستطالة',(delta*1000).toFixed(1)+' mm'),row('Expansion coefficient','معامل التمدد','1.7 × 10⁻⁵ °C⁻¹'));
  if(mode===1){metric=(5-2*delta*1000).toFixed(1)+' mm';rows.push(row('Initial gap','الفجوة الابتدائية','5.0 mm'),row('Gap now','الفجوة الآن',metric))}
  if(mode===2){metric=word('Two metals','فلزّان');rows.push(row('Outside of bend','الجانب الخارجي',word('Copper-coloured layer','الطبقة النحاسية اللون')))}
  status=s.done?word('At target temperature','عند درجة الحرارة المطلوبة'):word('Heating','جارٍ التسخين');
 }
 return {law,status,metric,rows,series};
}

/* OWN NUMBERS */ // The bench, cutaway housings, figures, tracer seeds and camera framing use illustrative stage units.
const paint={deck:'#244450',rim:'#517582',metal:'#b1c9cc',dark:'#233842',water:'#29b8d6',oil:'#e4ad44',tracer:'#fff095',force:'#ee875d',green:'#72d1a3',oak:'#c39261',ivory:'#e7e7ce',skin:'#bb8666',blue:'#4da3b7'};
function apparatus(s,P){
 const shapes=[],L=s.lang,c=paint;
 function shape(type,colour,x,y,z,w,h,d,extra={}){
  shapes.push({type,colour,x,y,z,w,h,d,...extra});
 }
 const box=(x,y,z,w,h,d,col,extra)=>shape('box',col,x,y,z,w,h,d,extra);
 const oval=(x,y,z,w,h,d,col,extra)=>shape('oval',col,x,y,z,w,h,d,extra);
 const disk=(x,y,z,w,h,d,col,extra)=>shape('cylinder',col,x,y,z,w,h,d,extra);
 const rod=(a,b,r,col,extra)=>shapes.push({type:'rod',a,b,r,colour:col,...extra});
 function path(pts,r,col,extra){for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],r,col,extra)}
 const tag=(x,y,z,en,ar,w=.75)=>shape('tag','#d9e8e6',x,y,z,w,.24,1,{text:tr(L,en,ar)});
 function pointer(a,b,col){
  rod(a,b,.026,col);const d=b.map((v,i)=>v-a[i]),len=Math.hypot(...d)||1;
  shapes.push({type:'tip',colour:col,a:b.map((v,i)=>v-.21*d[i]/len),b,r:.10});
 }
 function feet(x,y,z,scale,shirt){
  function p(a,b,d){return [x+a*scale,y+b*scale,z+d*scale]}
  oval(...p(0,1.26,0),.39*scale,.46*scale,.38*scale,c.skin);
  oval(...p(-.02,1.44,-.01),.40*scale,.18*scale,.39*scale,c.dark);
  oval(...p(0,.79,0),.48*scale,.66*scale,.38*scale,shirt);
  for(const side of [-1,1]){
   path([p(side*.13,.52,0),p(side*.18,.48,.36),p(side*.18,.05,.39)],.087*scale,c.dark);
   oval(...p(side*.18,.05,.44),.20*scale,.14*scale,.32*scale,c.dark);
   path([p(side*.22,.99,.02),p(side*.30,.68,.18),p(side*.18,.59,.36)],.065*scale,shirt);
  }
 }
 function tank(){
  box(0,0,0,5.65,.17,2.17,c.rim);
  box(0,1.22,-.98,5.45,2.38,.04,c.water,{opacity:.25});
  box(0,1.13,0,5.41,2.04,1.93,c.water,{opacity:.095});
  for(const x of [-2.72,2.72]){
   box(x,1.31,0,.055,2.60,1.98,c.metal,{opacity:.30});
   for(const z of [-.99,.99])rod([x,.06,z],[x,2.60,z],.035,c.metal);
  }
  box(0,2.16,0,5.42,.018,1.94,c.water,{opacity:.38});
  for(const z of [-.98,.98])rod([-2.72,2.16,z],[2.72,2.16,z],.018,c.water);
  for(let i=0;i<=8;i++)box(-2.55,.12+i*.25,.91,i%2?.13:.22,.018,.04,c.ivory);
 }
 const baseY=s.id==='flow'?-.01:-.19;
 box(0,baseY,0,6.55,.21,2.9,c.deck);
 box(0,baseY-.13,0,6.3,.055,2.75,c.rim);
 for(const x of [-2.98,2.98])for(const z of [-1.22,1.22])disk(x,baseY+.12,z,.10,.025,.10,c.metal);
 if(s.id==='pressure'&&P.mode!==2){
  const rock=P.mode===1?s.x*.21:0;
  function tilt(x,y,z){const zz=z+.45;return [x,y*Math.cos(rock)+zz*Math.sin(rock),-.45+zz*Math.cos(rock)-y*Math.sin(rock)]}
  for(const [x,z] of [[-.57,-.45],[.57,-.45],[0,.75]]){
   disk(x,-.035,z,.55,.06,.55,(z<0||!rock)?c.force:c.metal);
   rod(tilt(x,0,z),tilt(x*.76,1.14,z*.74),.087,c.oak);
  }
  disk(...tilt(0,1.14,0),1.65,.14,1.45,c.oak,{rx:-rock});
  const fall=P.mode===0?(1-s.x)*.34:0;
  feet(...tilt(0,.75+fall,0),1.04,c.blue);
  tag(-1.65,.34,.48,P.mode===0?'19.3 cm²':'12.9 cm²',P.mode===0?'19.3 cm²':'12.9 cm²',1.20);
  pointer([1.38,2.05,.1],[1.38,.70,.1],c.force);
 }else if(s.id==='pressure'){
  tank();const y=2.18-s.x*.047;
  oval(0,y,0,2.03,.67,.67,c.oil);oval(-.02,y+.15,.07,.70,.62,.58,c.oil);
  for(const x of [-.48,0,.48]){oval(x,y,.31,.31,.31,.09,c.ivory);oval(x,y,.37,.22,.22,.05,c.dark)}
  for(const x of [-.50,.50])rod([x,y-.28,-.19],[x,y-.41,-.19],.035,c.metal);
  rod([-.70,y-.4,-.19],[.70,y-.4,-.19],.047,c.dark);
  box(.91,y+.08,0,.15,.64,.10,c.force);tag(-1.70,2.4,0,'0 m','0 m');tag(1.65,y,0,s.x.toFixed(1)+' m',s.x.toFixed(1)+' m');
  const dial=[-1.65,1.18,.67],radius=.35;
  oval(...dial,.85,.85,.11,c.metal);oval(dial[0],dial[1],.75,.75,.75,.05,c.dark);
  for(let i=0;i<=8;i++){const a=Math.PI*(1.22-i*.18);
   rod([dial[0]+.30*Math.cos(a),dial[1]+.30*Math.sin(a),.79],[dial[0]+radius*Math.cos(a),dial[1]+radius*Math.sin(a),.79],.012,c.ivory)}
  const angle=Math.PI*(1.22-1.44*s.x/40);
  rod([dial[0],dial[1],.81],[dial[0]+.29*Math.cos(angle),dial[1]+.29*Math.sin(angle),.81],.023,c.force);
  oval(dial[0],dial[1],.82,.08,.08,.04,c.oil);
 }else if(s.id==='lift'){
  const pedal=1.63-s.x*.038,seatY=.95+s.x/FULL*.038;
  const left=-1.75,right=1.05,smallR=.15,largeR=smallR*Math.sqrt(FULL);
  rod([left,.18,0],[right,.18,0],.115,c.oil);
  for(const [x,r,y] of [[left,smallR,pedal],[right,largeR,seatY]]){
   disk(x,y/2+.09,0,r*2,y-.18,r*2,c.oil,{opacity:.84});
   disk(x,y+.045,0,r*2+.07,.10,r*2+.07,c.metal);
   for(const side of [-1,1])rod([x+side*(r+.04),.12,0],[x+side*(r+.04),x===left?1.80:1.20,0],.028,c.rim);
   disk(x,.16,0,r*2+.20,.095,r*2+.20,c.dark);
  }
  box(left,pedal+.20,0,.64,.09,.65,c.force);
  disk(right,seatY+.28,0,.27,.5,.27,c.metal);
  box(right,seatY+.58,0,1.18,.20,.97,c.blue);
  box(right,seatY+.98,-.41,1.16,.83,.17,c.blue,{rx:-.17});
  feet(right,seatY+.19,.05,.95,c.green);
  tag(left,2.35,0,'80 N','80 N');tag(right,2.98,0,'1600 N','1600 N');pointer([left-.53,pedal+.72,0],[left-.53,pedal+.22,0],c.force);
 }else if(s.id==='buoyancy'){
  tank();const gran=P.mode===3;
  const bodies=gran?[{y:WATERLINE+.03-s.x,h:.10}]:s.bodies;
  bodies.forEach((b,i)=>{
   const x=bodies.length>1?(i-2)*.91:0,h=b.h*6.35,y=.13+b.y*6.35;
   const colour=gran?'#a69991':P.mode===1?'#cc7161':P.mode===0?'#96aab5':P.mode===2?c.oak:['#c59a64','#a2bf7c','#59aebe','#ac98bb','#d38e79'][i];
   if(P.mode===1){disk(x,y+h/2,.1,h,h,h,colour);for(const dy of [.03,h-.03])disk(x,y+dy,.1,h*1.03,.04,h*1.03,c.metal)}
   else{box(x,y+h/2,.1,h,h,h,colour);box(x,y+h*.70,.1,h*1.003,.033,h*1.003,c.ivory)}
   if(P.mode===4)tag(x,.20,1.17,sampleDensities[i].toFixed(2),sampleDensities[i].toFixed(2),.65);
   if(gran){
    const load=(2700-RHO*submerged(b.y,.1))*VG*G,lower=y+h+.11,upper=lower+.38+load*.018;
    rod([x,lower-.12,0],[x,lower,0],.026,c.metal);
    const coil=Array.from({length:55},(_,j)=>{const t=j/54;return [x+.10*Math.sin(t*Math.PI*12),lower+(upper-lower)*t,.10*Math.cos(t*Math.PI*12)]});path(coil,.020,c.oil);
    rod([0,upper,0],[0,upper+.22,0],.035,c.metal);box(0,upper+.22,0,.58,.10,.30,c.metal);
    rod([-1.70,.15,-.62],[-1.70,4.24,-.62],.060,c.rim);
    path([[-1.70,4.24,-.62],[0,4.24,-.62],[0,4.24,0]],.06,c.metal);
    rod([0,4.24,0],[0,upper+.22,0],.022,c.metal);
    tag(.51,upper+.09,.16,load.toFixed(1)+' N',load.toFixed(1)+' N',1.02);
   }else if(bodies.length===1||i===P.sample){
    const frac=submerged(b.y,b.h);
    pointer([x-.37,y+h*.57,.42],[x-.37,y+h*.57+.17+.58*frac,.42],c.green);
    pointer([x+.37,y+h*.42,.42],[x+.37,y+h*.42-.17-.58*Math.min(2,b.density/RHO),.42],c.force);
   }
  });
 }else if(s.id==='flow')drawFlow(s,P,{box,oval,disk,path,rod,tag});
 else drawSolid(s,P,{box,rod,path,tag,disk});
 return shapes;
}

function drawFlow(s,P,k){
 const {box,oval,path,rod,tag,disk}=k,c=paint,hose=P.mode===1,car=P.mode===2;
 const stageX=u=>-2.68+u*(hose?2.8:4.30);
 const half=u=>.31*Math.sqrt(areaFraction(u,P.ratio,hose));
 const pipeY=.87,curve=u=>.50+1.1*Math.exp(-((u-.52)**2)/.045);
 if(car){
  // Simple car; the 3D view swaps in the Sculta car (models/flow-car.glb) once it loads. The 2D view keeps these shapes.
  const car3={car:true};
  for(const x of [-.88,.90])for(const z of [-.45,.45]){
   oval(x,.45,z,.57,.57,.24,c.dark,car3);oval(x,.45,z+.08,.31,.31,.12,c.metal,car3)}
  box(0,.66,0,2.72,.38,1.02,c.blue,car3);
  oval(.06,.95,0,1.98,.77,.90,c.blue,car3);oval(.10,1.05,.03,1.55,.61,.87,c.dark,car3);
  box(-1.27,.70,.32,.18,.13,.18,c.ivory,car3);
  for(const side of [-1,1]){box(-.92,.87,side*.51,.42,.075,.06,c.ivory,car3);
   box(1.25,.73,side*.35,.12,.13,.14,c.force,car3);box(.47,.83,side*.52,.19,.035,.03,c.metal,car3)}
  for(let n=0;n<4;n++){const pts=Array.from({length:31},(_,j)=>{const u=j/30;return [-2.7+5.4*u,curve(u)+.25*n+.43,.16]});path(pts,.013,c.water)}
 }else{
  const stations=32;
  for(let i=0;i<stations;i++){const u=(i+.5)/stations,r=half(u);
   rod([stageX(i/stations),pipeY,0],[stageX((i+1)/stations),pipeY,0],r*.96,c.water,{opacity:.24})}
  // A continuous cutaway shows the actual throat profile. Circular hoops show its cross section.
  for(const z of [-.13,.13])for(const side of [-1,1]){
   const pts=Array.from({length:stations+1},(_,i)=>[stageX(i/stations),pipeY+side*half(i/stations),z]);
   path(pts,.026,c.metal);
  }
  for(const u of [0,.18,.5,.82,1]){
   const x=stageX(u),r=half(u),ring=Array.from({length:25},(_,i)=>[x,pipeY+r*Math.sin(i*Math.PI/12),r*Math.cos(i*Math.PI/12)]);
   path(ring,.017,c.rim);
  }
  for(const u of [.10,.90]){const x=stageX(u);box(x,.39,0,.11,.51,.8,c.rim);box(x,.14,0,.63,.10,.99,c.metal)}
  if(!hose){
   [.10,.5,.90].forEach((u,i)=>{
    const x=stageX(u),v=entrySpeed/areaFraction(u,P.ratio,false);
    const pressure=basePressure+.5*RHO*(entrySpeed**2-v*v),meniscus=pipeY+pressure/(RHO*G);
    for(const side of [-1,1])rod([x+side*.09,pipeY+.08,0],[x+side*.09,2.30,0],.013,c.metal);
    rod([x,pipeY,0],[x,meniscus,0],.059,c.water);disk(x,meniscus,0,.15,.022,.15,c.ivory);tag(x,2.58,0,String(i+1),String(i+1),.4);
   });
  }else{
   oval(stageX(1),1.22,-.05,.48,.70,.40,c.skin,{rz:-.48});
   box(1.58,.11,0,3.16,.09,.95,c.water);
   const flight=Math.sqrt(2*.20/G),speed=entrySpeed*P.ratio;
   const stream=Array.from({length:21},(_,i)=>{const t=flight*i/20;return [stageX(1)+3.55*speed*t,pipeY-3.55*.5*G*t*t,0]});
   path(stream,.048,c.water,{opacity:.62});
  }
 }
 s.dye.forEach((pos,i)=>{
  if(pos<0)return;
  const u=pos/pipeLength,clamped=Math.min(1,u);
  let x=car?-2.7+5.4*clamped:stageX(clamped),y=pipeY;
  if(hose&&pos>pipeLength){const flight=(pos-pipeLength)/(entrySpeed*P.ratio);x+=(pos-pipeLength)*3.55;y-=.5*G*flight**2*3.55}
  if(car){
   for(let n=0;n<4;n++)oval(x,curve(clamped)+n*.25+.43,.16,.072,.072,.072,c.tracer);
  }else oval(x,y+.025*Math.sin(i),.03,.097,.081,.081,c.tracer);
 });
}
function drawSolid(s,P,k){
 const {box,rod,path,tag,disk}=k,c=paint,heat=s.x/63;
 if(P.mode===0){
  const length=4.1,extension=.55*heat;
  box(0,.57,0,5,.12,.86,c.dark);box(-2.05,.81,0,.16,.71,.76,c.metal);
  box(-2.05+(length+extension)/2,1.01,0,length+extension,.19,.39,c.oak);
  for(let i=0;i<=10;i++)box(2.05+i*.055,.66,.34,.011,i%5===0?.17:.09,.04,c.ivory);
  rod([2.05+extension,.75,.26],[2.05+extension,1.31,.26],.025,c.force);
  tag(.2,1.62,0,'1.60 m','1.60 m',1);tag(2.14,1.82,0,'ΔL','ΔL');
 }else if(P.mode===1){
  const gap=1.02*(5-3.4*heat)/5;
  for(const sign of [-1,1]){const end=sign*gap/2,start=sign*2.75,mid=(end+start)/2,w=Math.abs(end-start);
   box(mid,1.02,0,w,.20,1.2,c.metal);box(mid,1.16,0,w,.083,1.16,c.dark);box(sign*2.2,.55,0,.49,.86,.83,c.rim);
   for(const z of [-.53,.53])rod([start,1.50,z],[end,1.50,z],.032,c.oil);
   for(const x of [start,mid,end])rod([x,1.18,-.53],[x,1.50,-.53],.023,c.oil);
  }tag(0,1.86,0,'Δx','Δx');
 }else{
  box(-2.12,1.12,0,.38,2.14,.79,c.metal);
  for(const layer of [0,1]){
   const pts=Array.from({length:27},(_,i)=>{const t=i/26,angle=t*heat*1.1,len=3.95,dx=heat?len*Math.sin(angle)/(heat*1.1):len*t,dy=heat?len*(Math.cos(angle)-1)/(heat*1.1):0;
    const offset=layer?.052:-.052;return [-2+dx+offset*Math.sin(angle),2.13+dy+offset*Math.cos(angle),.04]});
   path(pts,.065,layer?c.oak:c.metal);
  }
 }
}

/* OWN NUMBERS */ // Orthographic drawing and 3D framing are shared by all five instruments.
const arabicFont='system-ui,"Segoe UI",Tahoma,sans-serif';
function drawInstrument(x,V,s,P){
 const objects=apparatus(s,P),wide=V.w>=640,graphOff=!!sceneEl()?.closest('.sk-nohud');
 const width=wide&&!graphOff?V.w*.69:V.w;
 const headroom=wide||graphOff?0:54;
 const k=Math.min(width/7.7,(V.h-headroom)/4.95);
 const project=(x,y,z)=>[width*.5+(x+.19*z)*k,headroom+(V.h-headroom)*.74-(y-.12*z)*k];
 x.fillStyle='#163440';x.fillRect(0,0,V.w,V.h);
 for(const o of objects){
  x.save();x.globalAlpha=o.opacity??1;x.fillStyle=o.colour;x.strokeStyle=o.colour;
  if(o.a){const a=project(...o.a),b=project(...o.b);
   if(o.type==='tip')arrow(x,...a,...b,o.colour,2);
   else{x.lineWidth=Math.max(1,2*o.r*k);x.lineCap='round';x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke()}
  }else{
   const [xx,yy]=project(o.x,o.y,o.z);x.translate(xx,yy);if(o.rz)x.rotate(-o.rz);
   if(o.type==='tag'){
    x.font='600 14px '+arabicFont;x.direction=/[ء-ي]/.test(o.text)?'rtl':'ltr';x.textAlign='center';x.fillText(o.text,0,0);
   }else if(o.type==='oval'){
    x.beginPath();x.ellipse(0,0,o.w*k/2,o.h*k/2,0,0,Math.PI*2);x.fill();
   }else{
    const w=o.w*k,h=o.h*k;x.fillRect(-w/2,-h/2,w,h);
    x.fillStyle='rgba(235,250,245,.23)';
    if(o.type==='cylinder'){x.beginPath();x.ellipse(0,-h/2,w/2,Math.max(1,o.d*k*.065),0,0,Math.PI*2);x.fill()}
    else x.fillRect(-w/2,-h/2,w,Math.min(h*.18,3));
   }
  }x.restore();
 }
}
function stage(id){
 let scene,rig,batches=new Map(),tags=[],geometry,stamp,oldState,car=null;
 const objectKey=o=>[o.type,o.colour,o.opacity??1].join('/');
 function release(){
  if(!rig)return;car=null;
  for(const mesh of batches.values()){mesh.dispose?.();mesh.material.dispose()}
  for(const tag of tags){tag.material.map.dispose();tag.material.dispose()}
  for(const g of Object.values(geometry))g.dispose();
  scene.remove(rig);batches.clear();tags=[];rig=null;
 }
 function build(T,sc){
  release();scene=sc;lights(T,sc);rig=new T.Group();sc.add(rig);oldState=null;
  geometry={box:new T.BoxGeometry(1,1,1),oval:new T.SphereGeometry(.5,20,14),cylinder:new T.CylinderGeometry(.5,.5,1,24),rod:new T.CylinderGeometry(1,1,1,10),tip:new T.ConeGeometry(1,1,12)};
  if(id==='flow'&&window.ModelKit){const here=rig,c=paint;
   // Sculta car for the Flow tab's car mode. Same size and place; every colour comes from the lab's palette.
   ModelKit.mount(T,'flow-car',()=>rig===here,parts=>{const g=new T.Group(),mats={},use={body:c.blue,roof:c.blue,cabin:c.dark,bumpers:c.dark,tyres:c.dark,rims:c.metal,heads:c.ivory,tails:c.force};
    for(const n in use){const p=parts[n];if(!p)continue;const m=mats[use[n]]||(mats[use[n]]=new T.MeshStandardMaterial({color:use[n],roughness:.56,metalness:.13}));p.traverse(o=>{if(o.isMesh)o.material=m});g.add(p)}
    g.visible=false;rig.add(g);car=g;stamp=null});
  }
 }
 function update(T,s,P){
  const key=s.t+'|'+s.lang+'|'+P.sample;if(s===oldState&&key===stamp)return;
  oldState=s;stamp=key;
  const shapes=apparatus(s,P),groups=new Map(),dummy=new T.Object3D(),axis=new T.Vector3(0,1,0),v=new T.Vector3();
  let numTags=0,hasCar=false;
  for(const o of shapes){
   if(o.car){hasCar=true;if(car)continue}
   if(o.type==='tag'){
    let t=tags[numTags];if(!t){t=label3(T,'','#d6efed',.25);rig.add(t);tags.push(t)}
    relabel(t,o.text,'#e8f4ef','#243f49');t.position.set(o.x,o.y,o.z);t.scale.set(o.w,.26,1);t.visible=true;numTags++;continue;
   }
   const key=objectKey(o);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(o);
  }
  tags.slice(numTags).forEach(t=>t.visible=false);if(car)car.visible=hasCar;
  for(const [key,m] of batches)if(!groups.has(key))m.count=0;
  for(const [key,items] of groups){
   const first=items[0],opacity=first.opacity??1;
   let m=batches.get(key);
   if(!m||m.instanceMatrix.count<items.length){
    if(m){rig.remove(m);m.material.dispose();m.dispose?.()}
    const mat=new T.MeshStandardMaterial({color:first.colour,roughness:.56,metalness:.13,transparent:opacity<1,opacity,depthWrite:opacity===1});
    m=new T.InstancedMesh(geometry[first.type],mat,Math.max(items.length,12));m.frustumCulled=false;rig.add(m);batches.set(key,m);
   }
   m.count=items.length;
   items.forEach((o,i)=>{
    dummy.rotation.set(o.rx||0,0,o.rz||0);
    if(o.a){
     v.set(o.b[0]-o.a[0],o.b[1]-o.a[1],o.b[2]-o.a[2]);const len=v.length();dummy.quaternion.setFromUnitVectors(axis,v.normalize());
     dummy.position.set((o.a[0]+o.b[0])/2,(o.a[1]+o.b[1])/2,(o.a[2]+o.b[2])/2);dummy.scale.set(o.r,len,o.r);
    }else{dummy.position.set(o.x,o.y,o.z);dummy.scale.set(o.w,o.h,o.d)}
    dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);
   });m.instanceMatrix.needsUpdate=true;
  }
 }
 function camera(factor){
  const e=sceneEl(),aspect=e?e.clientWidth/Math.max(1,e.clientHeight):1.5;
  const d=Math.max(6.25,6.1/Math.max(.5,aspect))*factor;
  return clear({pos:[.21*d,1.32+.32*d,d],look:[0,1.20,0]},.68);
 }
 const ride={
 pressure:()=>clear({pos:[-3,1.25,2.9],look:[0,1.08,0]},.34),
 lift:()=>clear({pos:[-1.9,2.15,3.75],look:[.06,1.12,0]},.38),
 buoyancy:()=>clear({pos:[.30,1.17,4.05],look:[0,1.43,0]},.34),
 flow:s=>{const u=clamp01(s.dye[0]/pipeLength),x=-2.68+u*3.4;return clear({pos:[x-.48,1.27,2.65],look:[x+.45,1.15,0]},.30)},
 solids:()=>clear({pos:[2.3,1.72,3.7],look:[.65,1.29,0]},.32)
 };
 return {build,update,observer:()=>camera(1.15),zoom:()=>camera(.91),ride:ride[id]};
}

function instrumentHud(x,V,C,s,P,L){
 const r=reading(s,P),small=V.w<640,A=ar(L);
 const w=small?Math.min(260,V.w-24):Math.min(288,V.w*.31),h=small?53:Math.min(218,100+r.series.length*27);
 const B={x:small?10:V.w-w-12,y:small?10:22,w,h};
 x.save();panel(x,B,C,false,r.status[L],A);
 x.direction='ltr';x.textAlign='left';x.fillStyle=C.ink;x.font='600 15px '+arabicFont;
 x.fillText(r.law,B.x+12,B.y+42,w-24);
 if(small&&typeof r.metric==='string'){
  x.textAlign='right';x.fillStyle=C.accent;x.fillText(r.metric,B.x+w-10,B.y+42,w*.43);
 }
 if(!small){
  const metric=typeof r.metric==='string'?r.metric:r.metric[L];
  x.font='700 23px '+arabicFont;x.direction=/[ء-ي]/.test(metric)?'rtl':'ltr';x.textAlign=A?'right':'left';
  x.fillText(metric,A?B.x+w-12:B.x+12,B.y+73,w-24);
  const labels=r.series,max=Math.max(1,...labels.map(p=>p[1])),log=s.id==='pressure'&&P.mode===2;
  labels.forEach(([label,value],i)=>{
   const y=B.y+94+27*i,left=B.x+12,br=B.w-24;
   x.font='13px '+arabicFont;x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';x.fillStyle=C.ink;
   x.fillText(label[L],A?left+br:left,y,br*.56);
   x.direction='ltr';x.textAlign=A?'left':'right';
   const unit=s.id==='pressure'||(s.id==='flow'&&P.mode===0)?' kPa':s.id==='lift'?' cm':s.id==='buoyancy'?' N':' m/s';
   const shown=log?(value===110000?'1.1 × 10⁵':String(value)):s.id==='buoyancy'?value.toFixed(1):s.id==='pressure'?(value).toFixed(0):Number(value.toFixed(2)).toString();
   x.fillText(shown+unit,A?left:left+br,y,br*.45);
   const frac=log?Math.log10(value+1)/Math.log10(max+1):value/max;
   x.fillStyle=C.line;x.fillRect(left,y+4,br,4);x.fillStyle=s.id==='buoyancy'?[paint.force,paint.green][i]:['#4eacbd','#d79055','#69b098','#b295c8'][i];x.fillRect(left,y+4,br*frac,4);
  });
 }
 x.restore();
}

const special={pressure:word('At the gauge','عند المقياس'),lift:word('At the pedal','عند الدواسة'),buoyancy:word('Inside the tank','داخل الحوض'),flow:word('Ride the pulse','رافق الدفعة'),solids:word('At the joint','عند الوصلة')};
const notes={
 pressure:word('Use total contact area. The dive gauge measures the pressure added by the water.','استخدم مساحة التلامس الكلية. يقيس مؤشر الغوص زيادة الضغط الناتجة عن الماء.'),
 lift:word('Slow strokes in an ideal lift. Equal pressure changes reach both pistons. Compare the displaced volumes.','شوط بطيء في رافعة مثالية. يصل تغير الضغط نفسه إلى المكبسين. قارن الحجمين المزاحين.'),
 buoyancy:word('Green points up and orange points down. Use only the displaced volume in the buoyant force.','يشير الأخضر إلى أعلى والبرتقالي إلى أسفل. استخدم الحجم المزاح فقط لحساب قوة الطفو.'),
 flow:word('Follow one marked pulse. The pipe and hose models assume steady, incompressible flow. Car streamlines are illustrative.','تتبّع دفعة مميزة. يفترض نموذج الأنبوب والخرطوم جريانًا مستقرًا غير قابل للانضغاط. خطوط الانسياب حول السيارة توضيحية.'),
 solids:word('Length changes and bending are enlarged so they can be seen. Use the readings for actual sizes.','كُبّرت الاستطالة والانحناء ليمكن رؤيتهما. استخدم القراءات للحصول على الأبعاد الفعلية.')
};
const principles={
 pressure:[word('Pressure','الضغط'),word('One pascal is one newton per square metre. In water, use ρ = 1000 kg/m³ and g = 9.8 m/s².','الباسكال يساوي نيوتنًا واحدًا لكل متر مربع. للماء استخدم ρ = 1000 kg/m³ و g = 9.8 m/s².')],
 lift:[word('Pascal’s principle','مبدأ باسكال'),word('A change in pressure passes through the confined oil. Conserving volume also gives A₁d₁ = A₂d₂.','ينتقل تغير الضغط عبر الزيت المحصور. ويعطي حفظ الحجم العلاقة A₁d₁ = A₂d₂.')],
 buoyancy:[word('Archimedes’ principle','مبدأ أرخميدس'),word('The buoyant force equals the weight of displaced water. A floating object displaces its own weight of water.','تساوي قوة الطفو وزن الماء المزاح. يزيح الجسم الطافي ماءً يساوي وزنه وزن الجسم.')],
 flow:[word('Bernoulli’s principle','مبدأ برنولي'),word('At the same height along a streamline in steady ideal flow, P + ½ρv² stays constant. The open tubes measure static gauge pressure.','عند الارتفاع نفسه على خط انسياب في جريان مثالي مستقر، يبقى المقدار P + ½ρv² ثابتًا. تقيس الأعمدة الضغط السكوني بالنسبة إلى الضغط الجوي.')],
 solids:[word('Linear expansion','التمدد الطولي'),word('For a small temperature change, extension is proportional to the initial length and the temperature change.','عندما يكون تغير درجة الحرارة صغيرًا، تتناسب الاستطالة طرديًا مع الطول الابتدائي والتغير في درجة الحرارة.')]
};
let fluidLang='en';
const fluidKits=window.fluidKits={};
const specs=Object.fromEntries(Object.keys(labNames).map(id=>[id,{
 id,title:labNames[id],lang:fluidLang,params:params[id],beats:scenes[id],cam:'observer',alt:labNames[id],
 ui:{en:{ride:special[id].en},ar:{ride:special[id].ar}},
 elements:[{id:'measure',label:word('Measure','قِس'),note:notes[id]},{id:'principle',label:principles[id][0],note:principles[id][1]}],
 module:{
  init:P=>initial(id,P),
  onParam(key,v,s,P){if(id==='buoyancy'&&key==='sample')return;Object.assign(s,initial(id,P));if(id==='buoyancy'&&P.mode===3)delete s.bodies},
  step:advance,
  readout(s,P,L){
   if(tab===id&&fluidLang!==L)changeLanguage(L,id);
   return reading(s,P).rows.map(([label,value])=>[label[L],typeof value==='string'?value:value[L]]);
  },
  badge(s,P,L){return reading(s,P).status[L]},
  hud:(x,V,C,s,P,L)=>instrumentHud(x,V,C,s,P,L),
  draw2d:(x,V,C,s,P)=>drawInstrument(x,V,s,P),
  three:stage(id)
 }
}]));
function changeLanguage(L,origin){
 fluidLang=L;
 Object.entries(fluidKits).forEach(([id,kit])=>{kit.state.lang=L;if(id!==origin)kit.setLang(L)});
 for(const spec of Object.values(specs))spec.lang=L;
 document.documentElement.lang=L;
 document.querySelector('.tb-tag').textContent=tr(L,'Physics · G11','الفيزياء · الصف الحادي عشر');
 const toolLabels={'fs':word('Full screen','ملء الشاشة'),'theme':isDark()?word('Light','فاتح'):word('Dark','داكن')};
 for(const [tool,name] of Object.entries(toolLabels)){const span=document.querySelector('[data-tool="'+tool+'"] span');if(span)span.textContent=name[L]}
 const guide=document.querySelector('.lg-btn .gtxt');if(guide)guide.textContent=tr(L,'Guide','الدليل');
 const reset=document.querySelector('.lg-nav .btn-reset');if(reset){reset.title=tr(L,'Reset','إعادة الضبط');reset.setAttribute('aria-label',reset.title)}
 const titles={home:word('Home','الرئيسية'),intro:word('Intro','مقدمة'),...labNames,chal:word('Challenge','التحدي')};
 document.querySelector('.topbar h1').textContent=tr(L,'Fluids: Pressure, Buoyancy and Flow','الموائع: الضغط والطفو والجريان');
 document.querySelectorAll('[data-tab]').forEach(b=>{if(titles[b.dataset.tab])b.textContent=titles[b.dataset.tab][L]});
 document.querySelectorAll('.lg-nav .ph').forEach(b=>{const key=b.dataset.screen||b.dataset.ph;const t=titles[key];if(t&&b.lastChild?.nodeType===3)b.lastChild.nodeValue=t[L]});
 document.querySelector('#p-chal .solo-in').dir=ar(L)?'rtl':'ltr';renderQuiz();
}
function drawAll(){if(!C.ink)readColors();
 for(const [id,spec] of Object.entries(specs)){
  if(tab===id&&!fluidKits[id]){
   const host=$('#p-'+id);fluidKits[id]=SimKit.mount(host,spec);
  }
  if(fluidKits[id])fluidKits[id].setActive(tab===id);
 }
}

/* OWN NUMBERS */ // Distractors represent a missed unit conversion, an inverted ratio or the wrong force.
const quiz=(en,ar,options,exEn,exAr)=>()=>[tr(fluidLang,en,ar),options.map(o=>typeof o==='string'?o:o[fluidLang]),0,tr(fluidLang,exEn,exAr)];
const GEN=[
 quiz('What total force do the child and stool exert on the floor?','ما القوة الكلية التي يؤثر بها الطفل والمقعد في الأرض؟',['405 N','364 N','323 N','41 N'],'364 + 41 = 405 N.','364 + 41 = 405 N.'),
 quiz('Three feet cover 19.3 cm². What pressure does 405 N produce?','تغطي الأرجل الثلاث مساحة 19.3 cm². ما الضغط الناتج عن قوة 405 N؟',['2.10 × 10⁵ Pa','21.0 Pa','2.10 × 10³ Pa','6.30 × 10⁵ Pa'],'P = 405 / (19.3 × 10⁻⁴) = 2.10 × 10⁵ Pa.','P = 405 / (19.3 × 10⁻⁴) = 2.10 × 10⁵ Pa.'),
 quiz('The stool rocks onto two feet. What pressure acts on 12.9 cm²?','ارتكز المقعد على رجلين. ما الضغط المؤثر في مساحة 12.9 cm²؟',['3.14 × 10⁵ Pa','2.10 × 10⁵ Pa','31.4 Pa','1.57 × 10⁵ Pa'],'P = 405 / (12.9 × 10⁻⁴) = 3.14 × 10⁵ Pa.','P = 405 / (12.9 × 10⁻⁴) = 3.14 × 10⁵ Pa.'),
 quiz('How much pressure does 10 m of fresh water add?','ما الزيادة في الضغط عند عمق 10 m من الماء العذب؟',['98 kPa','9.8 kPa','101.325 kPa','199.325 kPa'],'ΔP = 1000 × 9.8 × 10 = 98 000 Pa.','ΔP = 1000 × 9.8 × 10 = 98 000 Pa.'),
 quiz('A 1600 N dentist’s chair sits on a 1440 cm² piston. The input piston is 72 cm². What force must act on the input piston?','كرسي طبيب أسنان وزنه 1600 N يرتكز على مكبس مساحته 1440 cm²، ومساحة مكبس الدخل 72 cm². ما القوة اللازمة على مكبس الدخل؟',['80 N','3.2 × 10⁴ N','20 N','1600 N'],'F₁ = F₂ × A₁/A₂ = 1600 × 72/1440 = 80 N.','F₁ = F₂ × A₁/A₂ = 1600 × 72/1440 = 80 N.'),
 quiz('A mechanic pushes with 55 N on a 0.015 m² piston. The car sits on a 2.4 m² piston. What is the car’s weight?','يؤثر ميكانيكي بقوة 55 N في مكبس مساحته 0.015 m²، وترتكز السيارة على مكبس مساحته 2.4 m². ما وزن السيارة؟',['8.8 × 10³ N','0.34 N','3.6 × 10² N','55 N'],'F₂ = F₁ × A₂/A₁ = 55 × 2.4/0.015 = 8800 N.','F₂ = F₁ × A₂/A₁ = 55 × 2.4/0.015 = 8800 N.'),
 quiz('What is the buoyant force on a fully submerged 400 cm³ object?','ما قوة الطفو المؤثرة في جسم حجمه 400 cm³ مغمور كليًا في الماء؟',['3.9 N','35 N','0.4 N','39 N'],'Fᵦ = 1000 × 0.000400 × 9.8 ≈ 3.9 N.','Fᵦ = 1000 × 0.000400 × 9.8 ≈ 3.9 N.'),
 quiz('Find the weight of 1.00 × 10⁻³ m³ of granite with density 2.70 × 10³ kg/m³.','ما وزن قطعة جرانيت حجمها 1.00 × 10⁻³ m³ وكثافتها 2.70 × 10³ kg/m³؟',['26.5 N','2.70 N','9.8 N','16.7 N'],'W = ρVg = 2.70 × 9.8 ≈ 26.5 N.','W = ρVg = 2.70 × 9.8 ≈ 26.5 N.'),
 quiz('The granite is completely under water. What does the scale read?','غُمِرت قطعة الجرانيت كليًا. ما قراءة الميزان؟',['16.7 N','26.5 N','36.3 N','9.8 N'],'T = W − Fᵦ = 26.5 − 9.8 = 16.7 N.','T = W − Fᵦ = 26.5 − 9.8 = 16.7 N.'),
 quiz('Which sample stays suspended when released at rest in fresh water?','أي عينة تبقى معلقة إذا أُفلتت من السكون في الماء العذب؟',['1.00 g/cm³','0.85 g/cm³','0.95 g/cm³','1.25 g/cm³'],'When the densities match, W = Fᵦ.','إذا تساوت الكثافتان تساوى الوزن وقوة الطفو.'),
 quiz('Water enters a 4.0 cm² pipe at 1.0 m/s. Find the speed at 1.0 cm².','يدخل الماء أنبوبًا مساحته 4.0 cm² بسرعة 1.0 m/s. ما سرعته عند مساحة 1.0 cm²؟',['4.0 m/s','0.25 m/s','1.0 m/s','16 m/s'],'v₂ = A₁v₁/A₂ = 4.0 m/s.','v₂ = A₁v₁/A₂ = 4.0 m/s.'),
 quiz('A 1.60 m bar grows 1.7 mm from 21 to 84 °C. Find α.','استطال قضيب طوله 1.60 m بمقدار 1.7 mm عند تسخينه من 21 إلى 84 °C. ما معامل تمدده؟',['1.7 × 10⁻⁵ °C⁻¹','1.7 × 10⁻² °C⁻¹','1.3 × 10⁻⁵ °C⁻¹','1.7 × 10⁻³ °C⁻¹'],'α = 0.0017 / (1.60 × 63) ≈ 1.7 × 10⁻⁵ °C⁻¹.','α = 0.0017 / (1.60 × 63) ≈ 1.7 × 10⁻⁵ °C⁻¹.')
];
let question=0,order=[],chosen=null,pointsScored=0,attempts=0;
function nextQ(){const prev=question;question=(prev+1+Math.floor(Math.random()*(GEN.length-1)))%GEN.length;order=[0,1,2,3];
 for(let i=3;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 chosen=null;renderQuiz();
}
function renderQuiz(){
 const [q,opts,correct,ex]=GEN[question](),L=fluidLang;
 $('#quizHeading').textContent=tr(L,'Challenge','التحدي');$('#qNext').textContent=tr(L,'Next question','السؤال التالي');
 $('#quizLang').textContent=tr(L,'العربية','English');$('#score').textContent=tr(L,'Score ','النتيجة ')+pointsScored+' / '+attempts;
 $('#qText').textContent=q;$('#qOpts').replaceChildren(...order.map(i=>{
  const b=document.createElement('button');b.type='button';b.dir='auto';b.textContent=opts[i];if(chosen!==null){b.disabled=true;if(i===correct)b.className='right';else if(i===chosen)b.className='wrong'}
  b.onclick=()=>{chosen=i;attempts++;if(i===correct)pointsScored++;renderQuiz()};return b;
 }));const s=$('#qStatus');s.hidden=chosen===null;s.textContent=(chosen===correct?tr(L,'Correct. ','صحيح. '):tr(L,'Check the result. ','راجع النتيجة. '))+ex;
}
$('#qNext').onclick=nextQ;$('#quizLang').onclick=()=>changeLanguage(ar(fluidLang)?'en':'ar','chal');
LAB.reset=()=>{if(tab==='chal'){attempts=pointsScored=0;nextQ()}else fluidKits[tab]?.goBeat(0)};
addEventListener('resize',drawAll);readColors();nextQ();themeLabel();drawAll();
