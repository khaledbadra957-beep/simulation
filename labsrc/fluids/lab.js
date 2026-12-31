/* OWN NUMBERS */ /* Fluids calm edition: separate 3D and 2D screens + tap cards in 2D & 3D. Site card 49, module 12.1. */
const ar=L=>L==='ar', tr=(L,en,arTxt)=>L==='ar'?arTxt:en;
const LRI=s=>'\u2066'+String(s).replace(/ /g,'\u00a0')+'\u2069';
const isoAr=(L,s)=>L==='ar'?LRI(s):String(s);
const flClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function label3(TH,text,col,h){const c=document.createElement('canvas');c.width=256;c.height=96;const m=new TH.Sprite(new TH.SpriteMaterial({map:new TH.CanvasTexture(c),transparent:true,depthWrite:false}));m.userData.cv=c;m.scale.set(h*2.67,h,1);relabel(m,text,col);return m}
function relabel(m,text,col,bg){if(m.userData.txt===text+col+bg)return;m.userData.txt=text+col+bg;const c=m.userData.cv,x=c.getContext('2d');x.clearRect(0,0,256,96);x.direction=/[ء-ي]/.test(text)?'rtl':'ltr';
 if(bg){x.fillStyle=bg;x.beginPath();x.roundRect?x.roundRect(4,8,248,80,14):x.rect(4,8,248,80);x.fill()}x.font='700 '+(text.length>8?40:text.length>6?46:56)+'px '+(/[ء-ي]/.test(text)?'system-ui,"Segoe UI",Tahoma,sans-serif':'"IBM Plex Mono",monospace');x.textAlign='center';x.textBaseline='middle';
 if(!bg){x.lineWidth=9;x.lineJoin='round';x.strokeStyle='rgba(255,255,255,.85)';x.strokeText(text,128,50)}x.fillStyle=col;x.fillText(text,128,50);m.material.map.needsUpdate=true}
function lights(TH,sc){sc.add(new TH.HemisphereLight(0xffffff,0x667766,.82));const dl=new TH.DirectionalLight(0xffffff,.62);dl.position.set(20,50,30);sc.add(dl)}
function sceneEl(id){return document.querySelector('#p-'+(id||tab)+' .scene')}
function mkHitMat(TH){return new TH.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:TH.DoubleSide})}
const word=(en,arTxt)=>({en,ar:arTxt});
function arrow(x,x0,y0,x1,y1,c,w){const a=Math.atan2(y1-y0,x1-x0);x.strokeStyle=c;x.fillStyle=c;x.lineWidth=w||2.5;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();x.beginPath();x.moveTo(x1,y1);x.lineTo(x1-8*Math.cos(a-.45),y1-8*Math.sin(a-.45));x.lineTo(x1-8*Math.cos(a+.45),y1-8*Math.sin(a+.45));x.fill()}

/* OWN NUMBERS */ // Book constants, apparatus sizes, teaching presets, solvable motion and presentation rates.
const G=9.8, RHO=1000, V400=400e-6, VG=1e-3, FULL=1440/72;
const sampleDensities=[.85,.95,1.00,1.10,1.25];
const clamp01=v=>Math.max(0,Math.min(1,v));
const labNames={pressure:word('Pressure','الضغط'),lift:word('Hydraulic lift','الرافعة الهيدروليكية'),buoyancy:word('Buoyancy','الطفو'),flow:word('Flow','الجريان'),solids:word('Solids','المواد الصلبة')};
const tabTitles={
 home:word('Home','الرئيسية'),intro:word('Intro','مقدمة'),
 pressure3d:word('Pressure','الضغط'),pressure:word('Pressure','الضغط'),
 lift3d:word('Hydraulic lift','الرافعة الهيدروليكية'),lift:word('Hydraulic lift','الرافعة الهيدروليكية'),
 buoyancy3d:word('Buoyancy','الطفو'),buoyancy:word('Buoyancy','الطفو'),
 flow3d:word('Flow','الجريان'),flow:word('Flow','الجريان'),
 solids3d:word('Solids','المواد الصلبة'),solids:word('Solids','المواد الصلبة'),
 chal:word('Challenge','التحدي')
};
const options={
 pressure:[word('Three legs','ثلاث أرجل'),word('Two legs','رجلان'),word('Submersible','غواصة')],
 buoyancy:[word('Steel','الفولاذ'),word('Soda can','علبة مشروب'),word('Light block','قالب خفيف'),word('Granite','الجرانيت'),word('Five samples','خمس عينات')],
 flow:[word('Venturi tube','أنبوب فنتوري'),word('Garden hose','خرطوم'),word('Wind tunnel','نفق هوائي')],
 solids:[word('Metal bar','قضيب فلزي'),word('Bridge joint','فاصل جسر'),word('Bonded strip','شريط ثنائي الفلز')]
};
const numberParam=(id,en,arTxt,min,max,step,value,unit)=>({id,label:word(en,arTxt),min,max,step,value,fmt:v=>v+(unit?' '+unit:'')});
const modeParam=id=>({id:'mode',label:word('Experiment','التجربة'),min:0,max:options[id].length-1,step:1,value:0,fmt:(v,L)=>options[id][v][L]});
const params={
 pressure:[modeParam('pressure'),numberParam('depth','Dive depth','عمق الغوص',0,40,1,10,'m')],
 lift:[numberParam('stroke','Pedal travel','مسافة الدواسة',5,30,1,29,'cm')],
 buoyancy:[modeParam('buoyancy'),{id:'sample',label:word('Track density','الكثافة المختارة'),min:0,max:4,step:1,value:0,fmt:v=>sampleDensities[v].toFixed(2)+' g/cm³'}],
 flow:[modeParam('flow'),numberParam('ratio','Inlet / throat area','نسبة مساحة المدخل إلى الحلق',1,4,1,4,'')],
 solids:[modeParam('solids'),numberParam('temp','Final temperature','درجة الحرارة النهائية',21,84,1,84,'°C')]
};
const beat=(name,arName,en,arTxt,set,cam='observer')=>({label:word(name,arName),caption:word(en,arTxt),set,cam,play:true,reset:true});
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

const WATERLINE=.32, BED=0;
function submerged(y,h){return clamp01((WATERLINE-y)/h)}
function sampleBody(density){
 const mass=density*V400,h=Math.cbrt(V400);
 return {density,h,mass,y:.16,vy:0,rest:density===RHO};
}
function initial(specId,baseId,P){
 const s={id:baseId,specId,mode:P.mode||0,x:0,t:0,done:false,lang:fluidLang,rects:{},geo:null};
 if(baseId==='buoyancy'&&P.mode!==3){
  const ds=P.mode===4?sampleDensities.map(d=>d*RHO):[[35/G/V400,RHO,RHO/2][P.mode]];
  s.bodies=ds.map(sampleBody);s.done=s.bodies.every(b=>b.rest);
 }
 if(baseId==='flow'){s.dye=Array.from({length:9},(_,i)=>-pulseLength*i/8);s.x=-pulseLength}
 const sec=document.getElementById('p-'+specId);if(sec)sec.dataset.mode=s.mode;
 return s;
}
function advanceBody(b,dt){
 if(b.rest)return;
 const equilibrium=b.density>=RHO?BED:WATERLINE-b.h*b.density/RHO;
 const a=G*(RHO/b.density*submerged(b.y,b.h)-1)-6*b.vy;
 b.vy+=a*dt;b.y+=b.vy*dt;
 if(b.y<=BED){b.y=BED;b.vy=0;if(b.density>RHO)b.rest=true}
 if(Math.abs(b.y-equilibrium)<.00012&&Math.abs(b.vy)<.001){b.y=equilibrium;b.vy=0;b.rest=true}
}
const pipeLength=1.2,pulseLength=.16,entrySpeed=1,inletArea=4,basePressure=12000;
function areaFraction(u,ratio,hose){
 const t=hose?clamp01((u-.70)/.25):clamp01((.30-Math.abs(u-.5))/.18);
 return 1-(1-1/ratio)*t*t*(3-2*t);
}
function endPosition(id,P){
 if(id==='pressure')return P.mode===2?P.depth:1;
 if(id==='lift')return P.stroke;
 if(id==='solids')return P.temp-21;
 if(id==='buoyancy')return .16;
 if(P.mode===1)return pipeLength+P.ratio*entrySpeed*Math.sqrt(2*.20/G);
 return pipeLength;
}
function advance(dt,P,s){
 if(s.done||dt<=0)return;
 s.t+=dt;
 if(s.bodies){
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
const row=(en,arTxt,value)=>[word(en,arTxt),value];
function reading(s,P,L){
 const x=s.x,rows=[],id=s.id,mode=s.mode;
 let status,series=[],metric;
 if(id==='pressure'&&mode<2){
  const weight=41+364*(mode===0?x:1),area=mode===0||x===0?19.3:12.9,pressure=weight/(area*1e-4);
  metric=sci(pressure,2)+' Pa';
  rows.push(
   row('Floor pressure P','الضغط على الأرض P',isoAr(L,metric)),
   row('Contact area A','مساحة التلامس A',isoAr(L,area.toFixed(1)+' cm²')),
   row('Total load F','الحمل الكلي F',isoAr(L,weight.toFixed(0)+' N'))
  );
  status=mode===0?word('Three feet in contact','ثلاث أرجل ملامسة'):word('Rock onto two feet','ارتكاز على رجلين');
  series=[[word('Three feet','ثلاث أرجل'),405/.00193/1000],[word('Two feet','رجلان'),405/.00129/1000]];
 }else if(id==='pressure'){
  const p=RHO*G*x;metric=(p/1000).toFixed(1)+' kPa';
  rows.push(
   row('Gauge pressure ΔP','الضغط المقيس ΔP',isoAr(L,metric+' ('+sci(p,1)+' Pa)')),
   row('Dive depth h','عمق الغوص h',isoAr(L,x.toFixed(1)+' m')),
   row('Absolute pressure P','الضغط المطلق P',isoAr(L,(101.325+p/1000).toFixed(3)+' kPa'))
  );
  status=s.done?word('At target depth','عند العمق المطلوب'):word('Descending','جارٍ الغوص');
  series=[[word('Blood','الدم'),16],[word('Everest','إفرست'),30],[word('Atmosphere','الغلاف الجوي'),101.325],[word('Dive ΔP','ضغط الماء ΔP'),p/1000]];
 }else if(id==='lift'){
  metric=(x/FULL).toFixed(2)+' cm';
  rows.push(
   row('Pedal / chair F₁, F₂','الدواسة / الكرسي F₁, F₂',isoAr(L,'80 N / 1600 N')),
   row('Input travel d₁','مسافة الدواسة d₁',isoAr(L,x.toFixed(1)+' cm')),
   row('Chair rise d₂','ارتفاع الكرسي d₂',isoAr(L,metric))
  );
  status=s.done?word('Pedal at stop','بلغت الدواسة نهاية شوطها'):word('Oil transfers volume','ينقل الزيت الحجم المزاح');
  series=[[word('Input travel','مسافة الدواسة'),x],[word('Chair rise','ارتفاع الكرسي'),x/FULL]];
 }else if(id==='buoyancy'){
  const b=s.bodies?.[mode===4?P.sample:0],v=b?V400:VG,h=b?b.h:.10,y=b?b.y:WATERLINE+.03-x;
  const frac=submerged(y,h),weight=b?b.mass*G:2700*VG*G,up=RHO*G*v*frac;
  metric=!b?(weight-up).toFixed(1)+' N':up.toFixed(1)+' N';
  rows.push(
   row('Weight W','الوزن W',isoAr(L,weight.toFixed(1)+' N')),
   row('Buoyant force Fᵦ','قوة الطفو Fᵦ',isoAr(L,up.toFixed(1)+' N')),
   !b?row('Spring scale T','الميزان الزنبركي T',isoAr(L,(weight-up).toFixed(1)+' N'))
     :row('Submerged V & ρ','المغمور V والكثافة ρ',isoAr(L,(frac*400).toFixed(0)+' cm³ · '+(b.density/1000).toFixed(2)+' g/cm³'))
  );
  status=!b?word('Spring scale','ميزان زنبركي'):!b.rest?word('Released','بعد الإفلات'):b.y===0?word('On the bottom','على القاع'):b.density===RHO?word('Neutrally buoyant','طفو متعادل'):word('Floating','طافٍ');
  series=[[word('Weight W','الوزن W'),weight],[word('Buoyancy Fᵦ','الطفو Fᵦ'),up]];
 }else if(id==='flow'){
  if(mode===2){
   metric=word('Air pulse','دفعة هواء');
   rows.push(
    row('Tracer','المتتبّع',word('Air pulse','دفعة هواء')),
    row('Path','المسار',word('Along streamlines','على امتداد خطوط الانسياب')),
    row('Velocity','السرعة',isoAr(L,'v ∥ streamline'))
   );
   status=word('Wind tunnel','نفق هوائي');
   series=[[word('Inlet','المدخل'),1],[word('Roof','السقف'),1.3]];
  }else{
   const v=entrySpeed*P.ratio,throat=basePressure+.5*RHO*(1-v*v);
   metric=v.toFixed(1)+' m/s';
   rows.push(
    row('Speed v₁ / v₂','السرعة v₁ / v₂',isoAr(L,'1.0 / '+metric)),
    mode===0?row('Pressure P₁ / P₂ / P₃','الضغط P₁ / P₂ / P₃',isoAr(L,'12.0 / '+(throat/1000).toFixed(1)+' / 12.0 kPa'))
            :row('Area A₁ / A₂','المساحة A₁ / A₂',isoAr(L,inletArea.toFixed(1)+' / '+(inletArea/P.ratio).toFixed(1)+' cm²')),
    row('Flow rate Q','معدل التدفق Q',isoAr(L,(inletArea*entrySpeed*100).toFixed(0)+' cm³/s'))
   );
   if(mode===0)series=[[word('Inlet 1','المدخل 1'),12],[word('Throat 2','الحلق 2'),throat/1000],[word('Outlet 3','المخرج 3'),12]];
   else series=[[word('Inlet v₁','المدخل v₁'),1],[word('Opening v₂','الفتحة v₂'),v]];
   status=s.done?word('Dye has arrived','وصلت الصبغة'):word('Follow the dye','تتبّع الصبغة');
  }
 }else{
  const delta=.0017*x/(84-21);metric=(delta*1000).toFixed(1)+' mm';
  if(mode===0){
   rows.push(
    row('Extension ΔL','الاستطالة ΔL',isoAr(L,(delta*1000).toFixed(1)+' mm')),
    row('Temperature T','درجة الحرارة T',isoAr(L,(21+x).toFixed(1)+' °C')),
    row('Bar L₁ & α','القضيب L₁ و α',isoAr(L,'1.60 m · 1.7 × 10⁻⁵ °C⁻¹'))
   );
   series=[[word('At 21 °C','عند 21 °C'),0],[word('Now ΔL','الآن ΔL'),delta*1000]];
  }else if(mode===1){
   metric=(5-2*delta*1000).toFixed(1)+' mm';
   rows.push(
    row('Gap now Δx','الفجوة الآن Δx',isoAr(L,metric)),
    row('Temperature T','درجة الحرارة T',isoAr(L,(21+x).toFixed(1)+' °C')),
    row('Initial gap','الفجوة الابتدائية',isoAr(L,'5.0 mm'))
   );
   series=[[word('Initial gap','الفجوة الابتدائية'),5],[word('Gap now','الفجوة الآن'),5-2*delta*1000]];
  }else{
   metric=word('Copper outside','النحاس في الخارج');
   rows.push(
    row('Outside of bend','الجانب الخارجي',word('Copper-coloured layer','الطبقة النحاسية اللون')),
    row('Temperature T','درجة الحرارة T',isoAr(L,(21+x).toFixed(1)+' °C')),
    row('Expansion','التمدد',isoAr(L,'ΔL ∝ α'))
   );
   series=[[word('Steel α','الفولاذ α'),1.2],[word('Copper α','النحاس α'),1.7]];
  }
  status=s.done?word('At target temperature','عند درجة الحرارة المطلوبة'):word('Heating','جارٍ التسخين');
 }
 return {status,metric,rows,series};
}

/* OWN NUMBERS */ // Apparatus geometry shared by 2D cutaway and 3D stage.
const paint={deck:'#244450',rim:'#517582',metal:'#b1c9cc',dark:'#233842',water:'#29b8d6',oil:'#e4ad44',tracer:'#fff095',force:'#ee875d',green:'#72d1a3',oak:'#c39261',ivory:'#e7e7ce',skin:'#bb8666',blue:'#4da3b7'};
function apparatus(s,P){
 const shapes=[],L=s.lang,c=paint;
 function shape(type,colour,x,y,z,w,h,d,extra={}){shapes.push({type,colour,x,y,z,w,h,d,...extra})}
 const box=(x,y,z,w,h,d,col,extra)=>shape('box',col,x,y,z,w,h,d,extra);
 const oval=(x,y,z,w,h,d,col,extra)=>shape('oval',col,x,y,z,w,h,d,extra);
 const disk=(x,y,z,w,h,d,col,extra)=>shape('cylinder',col,x,y,z,w,h,d,extra);
 const rod=(a,b,r,col,extra)=>shapes.push({type:'rod',a,b,r,colour:col,...extra});
 function path(pts,r,col,extra){for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],r,col,extra)}
 const tag=(x,y,z,en,arTxt,w=.75)=>shape('tag','#d9e8e6',x,y,z,w,.24,1,{text:tr(L,en,arTxt)});
 function pointer(a,b,col){rod(a,b,.026,col);const d=b.map((v,i)=>v-a[i]),len=Math.hypot(...d)||1;shapes.push({type:'tip',colour:col,a:b.map((v,i)=>v-.21*d[i]/len),b,r:.10})}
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
  if(car){for(let n=0;n<4;n++)oval(x,curve(clamped)+n*.25+.43,.16,.072,.072,.072,c.tracer)}
  else oval(x,y+.025*Math.sin(i),.03,.097,.081,.081,c.tracer);
 });
}
function drawSolid(s,P,k){
 const {box,rod,path,tag}=k,c=paint,heat=s.x/63;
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

/* ---------- Big 2D Flat Board renderer (large cutaway + clean comparison bars, no formula boxes) ---------- */
const arabicFont='system-ui,"Segoe UI",Tahoma,sans-serif';
function drawFlat2D(baseId,x,V,C,s,P){
 const W=V.w,H=V.h,wide=W>=620,pad=wide?14:8;
 const fX=pad,fY=pad;
 const fW=wide?(W*.68-pad*1.5):(W-pad*2);
 const fH=wide?(H-pad*2):(H*.56-pad);
 const dX=wide?(fX+fW+pad):pad;
 const dY=wide?pad:(fY+fH+pad);
 const dW=wide?(W-dX-pad):(W-pad*2);
 const dH=wide?(H-pad*2):(H-dY-pad);

 x.save();x.direction='ltr';
 x.fillStyle='#10222a';x.fillRect(0,0,W,H);

 /* Large apparatus cutaway panel */
 x.save();
 x.beginPath();x.rect(fX,fY,fW,fH);x.clip();
 x.fillStyle='#163440';x.fillRect(fX,fY,fW,fH);
 const objects=apparatus(s,P);
 const k=Math.min(fW/7.1,fH/4.55);
 const baseYc=baseId==='buoyancy'&&P.mode===3?fY+fH*.82:fY+fH*.77;
 const project=(px,py,pz)=>[fX+fW*.5+(px+.16*pz)*k,baseYc-(py-.10*pz)*k];
 for(const o of objects){
  x.save();x.globalAlpha=o.opacity??1;x.fillStyle=o.colour;x.strokeStyle=o.colour;
  if(o.a){
   const a=project(...o.a),b=project(...o.b);
   if(o.type==='tip')arrow(x,...a,...b,o.colour,2.5);
   else{x.lineWidth=Math.max(1.5,2*o.r*k);x.lineCap='round';x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke()}
  }else{
   const [xx,yy]=project(o.x,o.y,o.z);x.translate(xx,yy);if(o.rz)x.rotate(-o.rz);
   if(o.type==='tag'){
    x.font='700 14px '+arabicFont;x.direction=/[ء-ي]/.test(o.text)?'rtl':'ltr';x.textAlign='center';x.fillStyle='#e6f5f5';x.fillText(o.text,0,0);
   }else if(o.type==='oval'){
    x.beginPath();x.ellipse(0,0,o.w*k/2,o.h*k/2,0,0,Math.PI*2);x.fill();
   }else{
    const w=o.w*k,h=o.h*k;x.fillRect(-w/2,-h/2,w,h);
    x.fillStyle='rgba(235,250,245,.23)';
    if(o.type==='cylinder'){x.beginPath();x.ellipse(0,-h/2,w/2,Math.max(1,o.d*k*.065),0,0,Math.PI*2);x.fill()}
    else x.fillRect(-w/2,-h/2,w,Math.min(h*.18,3));
   }
  }
  x.restore();
 }
 x.restore();
 x.strokeStyle='#365765';x.lineWidth=1.5;x.strokeRect(fX,fY,fW,fH);

 /* Clean right/bottom comparison chart panel */
 const r=reading(s,P,s.lang),A=ar(s.lang);
 x.fillStyle='#0b1920';x.strokeStyle='#365765';x.lineWidth=1.5;
 x.beginPath();x.roundRect?x.roundRect(dX,dY,dW,dH,10):x.rect(dX,dY,dW,dH);x.fill();x.stroke();
 x.fillStyle='#a8cdd2';x.font='700 14px '+arabicFont;x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
 x.fillText(r.status[s.lang],A?dX+dW-12:dX+12,dY+(wide?22:20),wide?dW-24:dW*.55);
 const metric=typeof r.metric==='string'?r.metric:r.metric[s.lang];
 x.fillStyle='#e6f5f5';x.font=(wide?'700 22px ':'700 15px ')+arabicFont;
 x.direction=/[ء-ي]/.test(metric)?'rtl':'ltr';
 if(wide){x.textAlign=A?'right':'left';x.fillText(metric,A?dX+dW-12:dX+12,dY+52,dW-24)}
 else{x.textAlign=A?'left':'right';x.fillText(metric,A?dX+12:dX+dW-12,dY+20,dW*.42)}

 const bars=r.series,maxV=Math.max(1,...bars.map(p=>p[1]));
 const unit=baseId==='pressure'||(baseId==='flow'&&P.mode===0)?' kPa':baseId==='lift'?' cm':baseId==='buoyancy'?' N':baseId==='solids'?(P.mode===2?'':' mm'):' m/s';
 const barTop=dY+(wide?82:44),stepY=wide?Math.min(54,(dH-100)/Math.max(1,bars.length)):Math.max(26,(dH-48)/Math.max(1,bars.length));
 bars.forEach(([lbl,val],i)=>{
  const y=barTop+i*stepY,left=dX+12,bw=dW-24;
  if(y+14>dY+dH)return;
  x.font=(wide?'600 14px ':'600 13px ')+arabicFont;x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';x.fillStyle='#dcebe5';
  x.fillText(lbl[s.lang],A?left+bw:left,y,bw*.58);
  x.direction='ltr';x.textAlign=A?'left':'right';x.fillStyle='#83ccd1';
  const shown=baseId==='buoyancy'?val.toFixed(1):baseId==='pressure'?val.toFixed(0):Number(val.toFixed(2)).toString();
  x.fillText(shown+unit,A?left:left+bw,y,bw*.40);
  const frac=clamp01(val/maxV);
  x.fillStyle='#1f3c48';x.fillRect(left,y+6,bw,wide?9:6);
  x.fillStyle=baseId==='buoyancy'?[paint.force,paint.green][i]:['#4eacbd','#d79055','#69b098','#b295c8'][i%4];
  x.fillRect(left,y+6,bw*frac,wide?9:6);
 });

 /* Compute exact tap regions + draggable handle coordinates */
 const pt=(px,py,pz)=>{const [cx,cy]=project(px,py,pz);return {x:cx,y:cy}};
 s.geo={fX,fY,fW,fH,mainW:W-pad*2,mainH:H-pad*2,project,k};
 if(baseId==='pressure'){
  if(P.mode<2){
   const pLoad=pt(0,1.55,0),pFoot=pt(0,.15,0),pFloor=pt(1.4,1.2,0);
   s.rects={
    load:{x:pLoad.x,y:pLoad.y,w:110,h:110},
    depth:{x:pFoot.x,y:pFoot.y,val:P.mode,text:P.mode?'2 legs':'3 legs'},
    liquid:{x:pFloor.x,y:pFloor.y,w:84,h:96}
   };
  }else{
   const subY=2.18-s.x*.047,pSub=pt(0,subY,0),pDial=pt(-1.65,1.18,.67),pDepth=pt(1.95,subY,0);
   s.rects={
    load:{x:pSub.x,y:pSub.y,w:120,h:76},
    depth:{x:pDepth.x,y:pDepth.y,val:P.depth,text:P.depth+' m'},
    liquid:{x:pDial.x,y:pDial.y,w:88,h:88}
   };
  }
 }else if(baseId==='lift'){
  const pedal=1.63-s.x*.038,seatY=.95+s.x/FULL*.038;
  const p1=pt(-1.75,pedal+.20,0),pOil=pt(-.35,.22,0),p2=pt(1.05,seatY+.15,0),pLoad=pt(1.05,seatY+1.15,0);
  s.rects={
   piston1:{x:p1.x,y:p1.y,val:P.stroke,text:P.stroke+' cm'},
   oil:{x:pOil.x,y:pOil.y,w:130,h:56},
   piston2:{x:p2.x,y:p2.y,w:104,h:68},
   load:{x:pLoad.x,y:pLoad.y,w:110,h:104}
  };
 }else if(baseId==='buoyancy'){
  const gran=P.mode===3,b=gran?{y:WATERLINE+.03-s.x,h:.10}:(s.bodies?.[P.mode===4?P.sample:0]||{y:.16,h:.074});
  const bx=P.mode===4?(P.sample-2)*.91:0,by=.13+b.y*6.35+b.h*3.17;
  const pObj=pt(bx,by,.1),pLiq=pt(-2.0,1.45,0),pBuoy=pt(bx-.65,by+.35,.2),pWt=pt(bx+.65,gran?by+1.15:by-.35,.2);
  s.rects={
   object:{x:pObj.x,y:pObj.y,val:P.mode===4?P.sample:P.mode,text:options.buoyancy[P.mode].en},
   liquid:{x:pLiq.x,y:pLiq.y,w:96,h:110},
   buoy:{x:pBuoy.x,y:pBuoy.y,w:68,h:88},
   weight:{x:pWt.x,y:pWt.y,w:72,h:96}
  };
 }else if(baseId==='flow'){
  const hose=P.mode===1,car=P.mode===2;
  const pWide=car?pt(-1.6,.95,0):pt(-2.1,.87,0);
  const pNar=car?pt(0,1.35,0):hose?pt(.12,.87,0):pt(-.53,.87,0);
  const pGauge=car?pt(1.3,1.25,0):hose?pt(1.5,.65,0):pt(-.53,2.05,0);
  const pDye=car?pt(0,.65,0):pt(1.1,.87,0);
  s.rects={
   wide:{x:pWide.x,y:pWide.y,w:88,h:76},
   narrow:{x:pNar.x,y:pNar.y,val:P.ratio,text:'A₁/A₂ = '+P.ratio},
   gauge:{x:pGauge.x,y:pGauge.y,w:96,h:84},
   dye:{x:pDye.x,y:pDye.y,w:96,h:72}
  };
 }else{
  const heat=s.x/63,pBar=pt(-.4,1.05,0),pTemp=pt(-1.95,1.05,0),pGap=P.mode===0?pt(2.05+.55*heat,1.15,0):P.mode===1?pt(0,1.35,0):pt(1.4,1.8,0);
  s.rects={
   bar:{x:pBar.x,y:pBar.y,w:150,h:76},
   temp:{x:pTemp.x,y:pTemp.y,val:P.temp,text:P.temp+' °C'},
   gap:{x:pGap.x,y:pGap.y,w:88,h:88}
  };
 }
 x.restore();
}

/* ---------- 3D Apparatus Stage (with transparent mesh.userData.part hit meshes for 3D tap cards!) ---------- */
window.__fl3dScene={};
function stage(baseId,specId,tapCb){
 let scene,rig,batches=new Map(),tags=[],geometry,stamp,oldState,car=null,hits={};
 const objectKey=o=>[o.type,o.colour,o.opacity??1].join('/');
 function release(){
  if(!rig)return;car=null;
  for(const mesh of batches.values()){mesh.dispose?.();mesh.material.dispose()}
  for(const tag of tags){tag.material.map.dispose();tag.material.dispose()}
  for(const h of Object.values(hits)){h.geometry.dispose();h.material.dispose()}
  for(const g of Object.values(geometry))g.dispose();
  scene.remove(rig);batches.clear();tags=[];hits={};rig=null;
 }
 function addHit(T,partId,w,h,d){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),mkHitMat(T));
  m.userData.part=partId;rig.add(m);hits[partId]=m;return m;
 }
 function build(T,sc){
  release();scene=sc;lights(T,sc);rig=new T.Group();sc.add(rig);oldState=null;
  geometry={box:new T.BoxGeometry(1,1,1),oval:new T.SphereGeometry(.5,20,14),cylinder:new T.CylinderGeometry(.5,.5,1,24),rod:new T.CylinderGeometry(1,1,1,10),tip:new T.ConeGeometry(1,1,12)};
  if(baseId==='pressure'){addHit(T,'load',1.8,1.5,1.6);addHit(T,'depth',1.5,.9,1.5);addHit(T,'liquid',1.3,1.5,1.2)}
  else if(baseId==='lift'){addHit(T,'piston1',1.0,1.6,1.0);addHit(T,'oil',1.9,.65,.8);addHit(T,'piston2',1.4,.9,1.2);addHit(T,'load',1.5,1.6,1.2)}
  else if(baseId==='buoyancy'){addHit(T,'object',1.1,1.1,1.1);addHit(T,'liquid',1.3,2.0,1.4);addHit(T,'buoy',.8,1.2,.9);addHit(T,'weight',.9,1.3,.9)}
  else if(baseId==='flow'){addHit(T,'wide',1.4,1.1,1.1);addHit(T,'narrow',1.3,1.0,1.1);addHit(T,'gauge',1.2,1.2,1.0);addHit(T,'dye',1.4,1.0,1.1)}
  else{addHit(T,'bar',2.4,.9,1.1);addHit(T,'temp',1.1,1.4,1.1);addHit(T,'gap',1.2,1.2,1.1)}
  window.__fl3dScene[specId]={scene:sc,hits};
  if(baseId==='flow'&&window.ModelKit){const here=rig,c=paint;
   ModelKit.mount(T,'flow-car',()=>rig===here,parts=>{const g=new T.Group(),mats={},use={body:c.blue,roof:c.blue,cabin:c.dark,bumpers:c.dark,tyres:c.dark,rims:c.metal,heads:c.ivory,tails:c.force};
    for(const n in use){const p=parts[n];if(!p)continue;const m=mats[use[n]]||(mats[use[n]]=new T.MeshStandardMaterial({color:use[n],roughness:.56,metalness:.13}));p.traverse(o=>{if(o.isMesh){o.material=m;o.userData.part='narrow'}});g.add(p)}
    g.visible=false;rig.add(g);car=g;stamp=null});
  }
 }
 function syncHits(s,P){
  if(baseId==='pressure'){
   if(P.mode<2){hits.load.position.set(0,1.6,0);hits.depth.position.set(0,.25,.2);hits.liquid.position.set(1.45,1.25,.1)}
   else{const y=2.18-s.x*.047;hits.load.position.set(0,y,0);hits.depth.position.set(1.7,y,.1);hits.liquid.position.set(-1.65,1.18,.6)}
  }else if(baseId==='lift'){
   const pedal=1.63-s.x*.038,seatY=.95+s.x/FULL*.038;
   hits.piston1.position.set(-1.75,pedal+.1,0);hits.oil.position.set(-.35,.25,0);hits.piston2.position.set(1.05,seatY+.1,0);hits.load.position.set(1.05,seatY+1.25,0);
  }else if(baseId==='buoyancy'){
   const gran=P.mode===3,b=gran?{y:WATERLINE+.03-s.x,h:.10}:(s.bodies?.[P.mode===4?P.sample:0]||{y:.16,h:.074});
   const bx=P.mode===4?(P.sample-2)*.91:0,by=.13+b.y*6.35+b.h*3.17;
   hits.object.position.set(bx,by,.25);hits.liquid.position.set(-2.0,1.3,0);hits.buoy.position.set(bx-.85,by+.55,.45);hits.weight.position.set(bx+.85,gran?by+1.2:by-.3,.45);
  }else if(baseId==='flow'){
   const hose=P.mode===1,carM=P.mode===2;
   hits.wide.position.set(carM?-1.8:-2.2,.95,0);hits.narrow.position.set(carM?0:hose?.1:-.53,.95,0);hits.gauge.position.set(carM?1.4:hose?1.5:-.53,carM?1.4:hose?.6:2.1,0);hits.dye.position.set(carM?0:1.15,.95,0);
  }else{
   const heat=s.x/63;hits.bar.position.set(-.2,1.05,0);hits.temp.position.set(-2.05,1.1,0);hits.gap.position.set(P.mode===0?2.1+.5*heat:P.mode===1?0:1.5,P.mode===2?1.8:1.25,0);
  }
 }
 function update(T,s,P){
  const key=s.t+'|'+s.lang+'|'+P.sample+'|'+P.mode+'|'+P.depth+'|'+P.stroke+'|'+P.ratio+'|'+P.temp;
  if(s===oldState&&key===stamp)return;
  oldState=s;stamp=key;
  syncHits(s,P);
  const shapes=apparatus(s,P),groups=new Map(),dummy=new T.Object3D(),axis=new T.Vector3(0,1,0),v=new T.Vector3();
  let numTags=0,hasCar=false;
  for(const o of shapes){
   if(o.car){hasCar=true;if(car)continue}
   if(o.type==='tag'){
    let t=tags[numTags];if(!t){t=label3(T,'','#d6efed',.25);rig.add(t);tags.push(t)}
    relabel(t,o.text,'#e8f4ef','#243f49');t.position.set(o.x,o.y,o.z);t.scale.set(o.w,.26,1);t.visible=true;numTags++;continue;
   }
   const k2=objectKey(o);if(!groups.has(k2))groups.set(k2,[]);groups.get(k2).push(o);
  }
  tags.slice(numTags).forEach(t=>t.visible=false);if(car)car.visible=hasCar;
  for(const [k2,m] of batches)if(!groups.has(k2))m.count=0;
  for(const [k2,items] of groups){
   const first=items[0],opacity=first.opacity??1;
   let m=batches.get(k2);
   if(!m||m.instanceMatrix.count<items.length){
    if(m){rig.remove(m);m.material.dispose();m.dispose?.()}
    const mat=new T.MeshStandardMaterial({color:first.colour,roughness:.56,metalness:.13,transparent:opacity<1,opacity,depthWrite:opacity===1});
    m=new T.InstancedMesh(geometry[first.type],mat,Math.max(items.length,12));m.frustumCulled=false;rig.add(m);batches.set(k2,m);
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
  const e=sceneEl(specId),aspect=e?e.clientWidth/Math.max(1,e.clientHeight):1.5;
  const effAspect=(e&&e.closest('.fc-live')&&aspect<1)?1.35:aspect;
  const d=Math.max(6.1,5.9/Math.max(.5,effAspect))*factor*(e&&e.closest('.fc-live')&&aspect<1?.76:1);
  return {pos:[.18*d,1.35+.30*d,d],look:[0,1.15,0]};
 }
 const ride={
  pressure:()=>({pos:[-2.8,1.28,2.9],look:[0,1.08,0]}),
  lift:()=>({pos:[-1.8,2.10,3.6],look:[.06,1.12,0]}),
  buoyancy:()=>({pos:[.30,1.17,3.95],look:[0,1.40,0]}),
  flow:s=>{const u=clamp01(s.dye[0]/pipeLength),x=-2.68+u*3.4;return {pos:[x-.48,1.27,2.65],look:[x+.45,1.15,0]}},
  solids:()=>({pos:[2.3,1.72,3.7],look:[.65,1.29,0]})
 };
 return {build,update,tap:tapCb,observer:()=>camera(1.10),zoom:()=>camera(.86),ride:ride[baseId]};
}

/* ---------- Calm UI scaffolding (panel, below note+key, tap cards, 2D overlay) ---------- */
function syncKnob(kit,id,val){
 if(!kit)return;kit.P[id]=val;
 const host=kit.el&&kit.el.closest('.screen');
 const inp=host&&host.querySelector(`input[id$="-${id}"]`);
 if(inp){inp.value=String(val);inp.dispatchEvent(new Event('input',{bubbles:true}))}
}
function ensureBelow(host){
 const play=host.querySelector('.play')||host;
 let box=play.querySelector('.fl-below');
 if(!box){
  box=document.createElement('div');box.className='fl-below';
  box.innerHTML='<p class="fl-note"></p><p class="fl-key"></p>';
  const scene=play.querySelector('.scene');
  if(scene&&scene.nextSibling)play.insertBefore(box,scene.nextSibling);else play.appendChild(box);
 }
 return {box,note:box.querySelector('.fl-note'),key:box.querySelector('.fl-key')};
}
function ensureCalmPanel(host,opts){
 const panel=host.querySelector('.panel');if(!panel)return null;
 const groups=Array.from(panel.querySelectorAll(':scope > section.group'));
 const ctlGrp=groups.find(g=>g.querySelector('.field'))||groups[0];if(!ctlGrp)return null;
 let tip=ctlGrp.querySelector('.fl-tip');
 if(!tip){const h2=ctlGrp.querySelector('h2');tip=document.createElement('p');tip.className='fl-tip';if(h2&&h2.nextSibling)ctlGrp.insertBefore(tip,h2.nextSibling);else ctlGrp.prepend(tip)}
 let acts=ctlGrp.querySelector('.fl-acts');
 if(!acts&&opts.actions&&opts.actions.length){
  acts=document.createElement('div');acts.className='fl-acts';
  opts.actions.forEach(a=>{const b=document.createElement('button');b.type='button';b.className='btn';b.dataset.act=a.id;b.onclick=()=>a.onClick();acts.appendChild(b)});
  tip.insertAdjacentElement('afterend',acts);
 }
 let more=ctlGrp.querySelector('.fl-more');
 if(!more){
  more=document.createElement('details');more.className='fl-more';
  const sum=document.createElement('summary');sum.className='fl-more-sum';more.appendChild(sum);
  const body=document.createElement('div');body.className='fl-more-body';more.appendChild(body);
  Array.from(ctlGrp.querySelectorAll(':scope > .field')).forEach(f=>body.appendChild(f));
  const calc=document.createElement('div');calc.className='fl-calc';
  calc.innerHTML='<p class="fl-calc-h"></p><p class="fl-calc-lines"></p>';
  body.appendChild(calc);
  ctlGrp.appendChild(more);
 }
 return {tip,acts,more,sum:more.querySelector('.fl-more-sum'),calcH:more.querySelector('.fl-calc-h'),calcLines:more.querySelector('.fl-calc-lines')};
}
function makeCardCtrl(host,getCardData,onChanged){
 const play=host.querySelector('.play')||host,scene=play.querySelector('.scene');
 let card=play.querySelector('.fl-card');
 if(!card){card=document.createElement('div');card.className='fl-card tr';card.hidden=true;card.setAttribute('role','dialog');card.setAttribute('aria-modal','false');scene.appendChild(card)}
 const ctrl={openId:null,pt:null,lang:'en',el:card,
  place(){
   if(!ctrl.openId)return;
   const narrow=(scene.clientWidth||window.innerWidth)<560;
   card.classList.remove('tr','tl','br','bl','dock');
   if(narrow){
    if(card.parentNode!==play){const below=play.querySelector('.fl-below');if(below)play.insertBefore(card,below);else play.appendChild(card)}
    card.classList.add('dock');
   }else{
    if(card.parentNode!==scene)scene.appendChild(card);
    const vw=scene.clientWidth||700,vh=scene.clientHeight||440;
    const px=ctrl.pt?ctrl.pt.x:vw*.5,py=ctrl.pt?ctrl.pt.y:vh*.5;
    card.classList.add((py>vh*.52?'t':'b')+(px>vw*.52?'l':'r'));
   }
  },
  render(focusFirst){
   if(!ctrl.openId){card.hidden=true;return}
   const L=ctrl.lang,A=L==='ar',d=getCardData(ctrl.openId,L);
   if(!d){ctrl.close();return}
   card.hidden=false;card.setAttribute('dir',A?'rtl':'ltr');card.setAttribute('aria-label',d.title);
   card.innerHTML='';
   const top=document.createElement('div');top.className='fl-card-top';
   const h=document.createElement('h3');h.className='fl-card-t';h.textContent=d.title;
   const x=document.createElement('button');x.type='button';x.className='fl-card-x';x.textContent='×';
   x.setAttribute('aria-label',A?'إغلاق':'Close');x.onclick=e=>{e.stopPropagation();ctrl.close()};
   top.append(h,x);card.appendChild(top);
   const p=document.createElement('p');p.className='fl-card-d';p.textContent=d.desc;card.appendChild(p);
   if(d.rows)d.rows.forEach(r=>{
    const rowEl=document.createElement('div');rowEl.className='fl-card-row';
    const v=document.createElement('span');v.className='fl-card-v';v.textContent=r.val;
    const bs=document.createElement('div');bs.className='fl-card-btns';
    if(r.minus){const bm=document.createElement('button');bm.type='button';bm.className='fl-card-b';bm.textContent='−';bm.setAttribute('aria-label',(A?'إنقاص ':'Decrease ')+d.title);bm.onclick=e=>{e.stopPropagation();r.minus();ctrl.render(false);if(onChanged)onChanged()};bs.appendChild(bm)}
    if(r.plus){const bp=document.createElement('button');bp.type='button';bp.className='fl-card-b';bp.textContent='+';bp.setAttribute('aria-label',(A?'زيادة ':'Increase ')+d.title);bp.onclick=e=>{e.stopPropagation();r.plus();ctrl.render(false);if(onChanged)onChanged()};bs.appendChild(bp)}
    if(r.choices)r.choices.forEach(ch=>{const bc=document.createElement('button');bc.type='button';bc.className='fl-card-b txt';bc.textContent=ch.label;if(ch.active)bc.setAttribute('aria-pressed','true');bc.onclick=e=>{e.stopPropagation();ch.onClick();ctrl.render(false);if(onChanged)onChanged()};bs.appendChild(bc)});
    rowEl.append(v,bs);card.appendChild(rowEl);
   });
   if(d.readonly){const ro=document.createElement('div');ro.className='fl-card-ro';ro.textContent=d.readonly;card.appendChild(ro)}
   ctrl.place();
   if(focusFirst){const first=card.querySelector('.fl-card-b')||card.querySelector('.fl-card-x');if(first)first.focus()}
  },
  open(id,pt,focusFirst){ctrl.openId=id;if(pt)ctrl.pt=pt;ctrl.render(!!focusFirst)},
  refresh(L){if(L)ctrl.lang=L;if(ctrl.openId)ctrl.render(false)},
  close(){ctrl.openId=null;card.hidden=true}
 };
 card.addEventListener('pointerdown',e=>e.stopPropagation());
 card.addEventListener('click',e=>e.stopPropagation());
 if(!host.__escBound){host.__escBound=true;window.addEventListener('keydown',e=>{if(e.key==='Escape'&&ctrl.openId)ctrl.close()});window.addEventListener('resize',()=>{if(ctrl.openId)ctrl.place()})}
 return ctrl;
}
function createTapBoard(host,cardCtrl,parts){
 const view=host.querySelector('.scene');
 let ov=view.querySelector('.fl-ov');if(!ov){ov=document.createElement('div');ov.className='fl-ov';view.appendChild(ov)}
 const els={};
 parts.forEach(pt=>{
  const b=document.createElement('button');b.type='button';b.className=pt.drag?'fl-handle':'fl-hit';b.dataset.part=pt.id;
  if(pt.drag){b.setAttribute('role','slider');b.setAttribute('aria-valuemin',String(pt.min));b.setAttribute('aria-valuemax',String(pt.max))}
  else b.setAttribute('role','button');
  let down=null,moved=false;
  b.addEventListener('pointerdown',e=>{e.stopPropagation();down={x:e.clientX,y:e.clientY};moved=false;if(b.setPointerCapture)try{b.setPointerCapture(e.pointerId)}catch(_){}});
  b.addEventListener('pointermove',e=>{
   if(!down)return;if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>=5)moved=true;
   if(pt.drag&&moved){const rc=view.getBoundingClientRect(),k=SimKit.viewScale(view);pt.onDrag((e.clientX-rc.left)/k,(e.clientY-rc.top)/k,rc.width/k,rc.height/k);if(cardCtrl.openId===pt.id)cardCtrl.refresh()}
  });
  b.addEventListener('pointerup',e=>{if(!down)return;const was=moved;down=null;moved=false;if(!was){const rc=view.getBoundingClientRect();cardCtrl.open(pt.id,{x:e.clientX-rc.left,y:e.clientY-rc.top},false)}});
  b.addEventListener('pointercancel',()=>{down=null;moved=false});
  b.addEventListener('keydown',e=>{
   if(pt.drag&&(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();pt.onKey((e.key==='ArrowRight'||e.key==='ArrowDown')?1:-1);if(cardCtrl.openId===pt.id)cardCtrl.refresh();return}
   if(e.key==='Enter'||e.key===' '){e.preventDefault();const rc=view.getBoundingClientRect(),br=b.getBoundingClientRect();cardCtrl.open(pt.id,{x:br.left+br.width/2-rc.left,y:br.top+br.height/2-rc.top},true)}
  });
  ov.appendChild(b);els[pt.id]=b;
 });
 let vDown=null;
 view.addEventListener('pointerdown',e=>{if(e.target.closest('.fl-card,.fl-hit,.fl-handle'))return;vDown={x:e.clientX,y:e.clientY}});
 view.addEventListener('pointerup',e=>{if(!vDown)return;const d=Math.hypot(e.clientX-vDown.x,e.clientY-vDown.y);vDown=null;if(d<5&&cardCtrl.openId)cardCtrl.close()});
 return {
  ov,els,
  sync(rects,L){
   parts.forEach(pt=>{
    const b=els[pt.id],r=rects&&rects[pt.id];if(!b||!r)return;
    b.style.left=r.x+'px';b.style.top=r.y+'px';
    if(!pt.drag){b.style.width=Math.max(44,r.w||64)+'px';b.style.height=Math.max(44,r.h||64)+'px'}
    else{b.setAttribute('aria-valuenow',String(r.val??0));b.setAttribute('aria-valuetext',String(r.text??''))}
    b.setAttribute('aria-label',pt.label(L));
   });
  }
 };
}

/* ---------- Tap card content for all 5 topics (shared identically between 2D and 3D!) ---------- */
function cardDataFor(baseId,kit,partId,L){
 const P=kit.P,s=kit.state,A=L==='ar';
 if(baseId==='pressure'){
  const area=P.mode===0?19.3:12.9,pFloor=405/(area*1e-4),pWater=RHO*G*P.depth;
  if(partId==='load')return {
   title:tr(L,P.mode===2?'Submersible hull':'Load on the stool (force F)',P.mode===2?'هيكل الغواصة':'الحمل على المقعد (القوة F)'),
   desc:tr(L,'Pressure is force divided by contact area (P = F / A). Rocking onto two legs keeps F = 405 N but shrinks the area.','الضغط يساوي القوة مقسومة على مساحة التلامس (P = F / A). الارتكاز على رجلين يبقي F = 405 N ويقلل المساحة.'),
   rows:[{val:tr(L,'Setup','التجربة'),choices:[
    {label:tr(L,'3 legs','3 أرجل'),active:P.mode===0,onClick:()=>syncKnob(kit,'mode',0)},
    {label:tr(L,'2 legs','رجلان'),active:P.mode===1,onClick:()=>syncKnob(kit,'mode',1)},
    {label:tr(L,'Dive','غواصة'),active:P.mode===2,onClick:()=>syncKnob(kit,'mode',2)}
   ]}],
   readonly:P.mode===2?isoAr(L,`h = ${P.depth} m · ΔP = ${(pWater/1000).toFixed(1)} kPa`):isoAr(L,`F = 364 + 41 = 405 N · P = ${sci(pFloor,2)} Pa`)
  };
  if(partId==='depth')return {
   title:tr(L,P.mode===2?'Dive depth h':'Contact area A',P.mode===2?'عمق الغوص h':'مساحة التلامس A'),
   desc:tr(L,P.mode===2?'Deeper water puts more fluid weight above you: gauge pressure ΔP = ρgh increases linearly with depth h.':'The same 405 N load spread on 12.9 cm² instead of 19.3 cm² raises the floor pressure from 2.10 × 10⁵ to 3.14 × 10⁵ Pa.',
    P.mode===2?'زيادة العمق h تعني عمود ماء أكبر فوق الغواصة، فيزداد الضغط المقيس ΔP = ρgh خطيًا.':'توزيع القوة 405 N على 12.9 cm² بدل 19.3 cm² يرفع الضغط على الأرض من 2.10 × 10⁵ إلى 3.14 × 10⁵ Pa.'),
   rows:P.mode===2?[
    {val:isoAr(L,`h = ${P.depth} m`),minus:()=>syncKnob(kit,'depth',flClamp(P.depth-2,0,40)),plus:()=>syncKnob(kit,'depth',flClamp(P.depth+2,0,40))},
    {val:tr(L,'Preset','ضبط سريع'),choices:[{label:'10 m',active:P.depth===10,onClick:()=>syncKnob(kit,'depth',10)},{label:'20 m',active:P.depth===20,onClick:()=>syncKnob(kit,'depth',20)}]}
   ]:[
    {val:isoAr(L,`A = ${area.toFixed(1)} cm²`),choices:[
     {label:tr(L,'3 legs (19.3)','3 أرجل'),active:P.mode===0,onClick:()=>syncKnob(kit,'mode',0)},
     {label:tr(L,'2 legs (12.9)','رجلان'),active:P.mode===1,onClick:()=>syncKnob(kit,'mode',1)},
     {label:tr(L,'Dive h','غوص h'),active:false,onClick:()=>syncKnob(kit,'mode',2)}
    ]}
   ]
  };
  if(partId==='liquid')return {
   title:tr(L,P.mode===2?'Water density ρ & gauge':'Floor pressure P',P.mode===2?'كثافة الماء ρ والمقياس':'الضغط على الأرض P'),
   desc:tr(L,'Fresh water has density ρ = 1000 kg/m³. Gauge pressure ΔP = ρgh measures pressure added above atmospheric pressure (101.325 kPa).','كثافة الماء العذب ρ = 1000 kg/m³. يقيس الضغط المقيس ΔP = ρgh الزيادة فوق الضغط الجوي (101.325 kPa).'),
   rows:[{val:tr(L,'Dive','غوص'),choices:[
    {label:'10 m',active:P.mode===2&&P.depth===10,onClick:()=>{syncKnob(kit,'mode',2);syncKnob(kit,'depth',10)}},
    {label:'20 m',active:P.mode===2&&P.depth===20,onClick:()=>{syncKnob(kit,'mode',2);syncKnob(kit,'depth',20)}}
   ]}],
   readonly:P.mode===2?isoAr(L,`ρ = 1000 kg/m³ · ΔP = ${(pWater/1000).toFixed(1)} kPa · P = ${(101.325+pWater/1000).toFixed(3)} kPa`):isoAr(L,`P = ${sci(pFloor,2)} Pa`)
  };
 }
 if(baseId==='lift'){
  if(partId==='piston1')return {
   title:tr(L,'Input piston & pedal (F₁, A₁)','مكبس الدخل والدواسة (F₁, A₁)'),
   desc:tr(L,'Push the small 72 cm² piston with F₁ = 80 N. Pushing it farther pumps more oil into the wide cylinder.','ادفع المكبس الصغير (72 cm²) بقوة F₁ = 80 N. زيادة مسافة الدواسة تضخ حجمًا أكبر من الزيت.'),
   rows:[
    {val:isoAr(L,`d₁ = ${P.stroke} cm`),minus:()=>syncKnob(kit,'stroke',flClamp(P.stroke-2,5,30)),plus:()=>syncKnob(kit,'stroke',flClamp(P.stroke+2,5,30))},
    {val:tr(L,'Preset','ضبط'),choices:[{label:'15 cm',active:P.stroke===15,onClick:()=>syncKnob(kit,'stroke',15)},{label:'29 cm',active:P.stroke===29,onClick:()=>syncKnob(kit,'stroke',29)}]}
   ]
  };
  if(partId==='oil')return {
   title:tr(L,'Confined hydraulic oil','الزيت الهيدروليكي المحصور'),
   desc:tr(L,'Pascal’s principle: pressure added to a confined fluid transmits equally everywhere (ΔP = F₁/A₁ = F₂/A₂). Equal oil volumes move (A₁d₁ = A₂d₂).','مبدأ باسكال: ينتقل تغير الضغط بالتساوي عبر السائل المحصور (ΔP = F₁/A₁ = F₂/A₂)، ويتساوى حجم الزيت المزاح (A₁d₁ = A₂d₂).'),
   readonly:isoAr(L,`ΔP = 11.1 kPa · A₂ / A₁ = 20`)
  };
  if(partId==='piston2')return {
   title:tr(L,'Output piston (A₂ = 1440 cm²)','مكبس الخرج (A₂ = 1440 cm²)'),
   desc:tr(L,'Because A₂ is 20 times larger than A₁, the upward force is 20 times larger (1600 N) while the rise d₂ is 20 times smaller.','لأن مساحة A₂ أكبر 20 مرة من A₁، تتضاعف القوة 20 مرة (1600 N) بينما يقل الارتفاع d₂ عشرين مرة.'),
   readonly:isoAr(L,`d₂ = d₁ ÷ 20 = ${(P.stroke/FULL).toFixed(2)} cm`)
  };
  if(partId==='load')return {
   title:tr(L,'Dentist’s chair (F₂ = 1600 N)','كرسي طبيب الأسنان (F₂ = 1600 N)'),
   desc:tr(L,'The hydraulic lift multiplies force by 20 without creating extra work: F₁d₁ = F₂d₂.','تضاعف الرافعة الهيدروليكية القوة 20 مرة مع حفظ الشغل: F₁d₁ = F₂d₂.'),
   rows:[{val:tr(L,'Stroke','الشوط'),choices:[{label:'15 cm → 0.75',active:P.stroke===15,onClick:()=>syncKnob(kit,'stroke',15)},{label:'29 cm → 1.45',active:P.stroke===29,onClick:()=>syncKnob(kit,'stroke',29)}]}],
   readonly:isoAr(L,`F₁ = 80 N · F₂ = 1600 N`)
  };
 }
 if(baseId==='buoyancy'){
  const b=s.bodies?.[P.mode===4?P.sample:0],v=b?V400:VG,h=b?b.h:.10,y=b?b.y:WATERLINE+.03-s.x;
  const frac=submerged(y,h),weight=b?b.mass*G:2700*VG*G,up=RHO*G*v*frac;
  if(partId==='object')return {
   title:tr(L,'Submerged or floating object','الجسم المغمور أو الطافي'),
   desc:tr(L,'An object sinks if its density exceeds water (1.00 g/cm³), hovers if equal, and floats if less dense.','يغوص الجسم إذا فاقت كثافته كثافة الماء (1.00 g/cm³)، ويبقى معلقًا إذا تساوت، ويطفو إذا كانت أقل.'),
   rows:[
    {val:tr(L,'Object','الجسم'),choices:[
     {label:tr(L,'Steel','فولاذ'),active:P.mode===0,onClick:()=>syncKnob(kit,'mode',0)},
     {label:tr(L,'Can','علبة'),active:P.mode===1,onClick:()=>syncKnob(kit,'mode',1)},
     {label:tr(L,'Light','خفيف'),active:P.mode===2,onClick:()=>syncKnob(kit,'mode',2)},
     {label:tr(L,'Granite','جرانيت'),active:P.mode===3,onClick:()=>syncKnob(kit,'mode',3)},
     {label:tr(L,'5','5'),active:P.mode===4,onClick:()=>syncKnob(kit,'mode',4)}
    ]},
    ...(P.mode===4?[{val:isoAr(L,`ρ = ${sampleDensities[P.sample].toFixed(2)} g/cm³`),minus:()=>syncKnob(kit,'sample',flClamp(P.sample-1,0,4)),plus:()=>syncKnob(kit,'sample',flClamp(P.sample+1,0,4))}]:[])
   ],
   readonly:isoAr(L,`V = ${b?'400 cm³':'1.00 × 10⁻³ m³'} · W = ${weight.toFixed(1)} N`)
  };
  if(partId==='liquid')return {
   title:tr(L,'Water (density ρ = 1000 kg/m³)','الماء (الكثافة ρ = 1000 kg/m³)'),
   desc:tr(L,'Archimedes’ principle: the displaced water’s weight equals the upward buoyant force Fᵦ = ρVg.','مبدأ أرخميدس: يساوي وزن الماء المزاح قوة الطفو المتجهة لأعلى Fᵦ = ρVg.'),
   readonly:isoAr(L,`V_sub = ${(b?frac*400:frac*1000).toFixed(0)} cm³ · Fᵦ = ${up.toFixed(1)} N`)
  };
  if(partId==='buoy')return {
   title:tr(L,'Buoyant force Fᵦ (green arrow)','قوة الطفو Fᵦ (السهم الأخضر)'),
   desc:tr(L,'Water pushes upward with a force equal to the weight of fluid pushed aside by the submerged part.','يدفع الماء الجسم لأعلى بقوة تساوي وزن الماء المزاح بواسطة الجزء المغمور فقط.'),
   readonly:isoAr(L,`Fᵦ = ρVg = ${up.toFixed(1)} N`)
  };
  if(partId==='weight')return {
   title:tr(L,P.mode===3?'Weight W & spring scale T':'Weight W (orange arrow)',P.mode===3?'الوزن W والميزان الزنبركي T':'الوزن W (السهم البرتقالي)'),
   desc:tr(L,P.mode===3?'In air the scale reads W = 26.5 N. Under water, buoyancy supplies 9.8 N upward so the scale reads T = W − Fᵦ = 16.7 N.':'Gravity pulls the object downward with W = mg. Compare W with Fᵦ to predict whether it rises or sinks.',
    P.mode===3?'في الهواء يقرأ الميزان 26.5 N. تحت الماء يوفّر الطفو 9.8 N لأعلى فيقرأ الميزان T = W − Fᵦ = 16.7 N.':'تسحب الجاذبية الجسم لأسفل بوزن W = mg. قارن W بقوة الطفو Fᵦ لمعرفة هل يصعد أم يغوص.'),
   readonly:P.mode===3?isoAr(L,`W = 26.5 N · Fᵦ = ${up.toFixed(1)} N · T = ${(weight-up).toFixed(1)} N`):isoAr(L,`W = ${weight.toFixed(1)} N · Fᵦ = ${up.toFixed(1)} N`)
  };
 }
 if(baseId==='flow'){
  const v2=entrySpeed*P.ratio,throat=basePressure+.5*RHO*(1-v2*v2);
  if(partId==='wide')return {
   title:tr(L,'Wide inlet pipe (A₁, v₁)','الأنبوب الواسع عند المدخل (A₁, v₁)'),
   desc:tr(L,'Water enters the 4.0 cm² inlet at v₁ = 1.0 m/s (flow rate Q = A₁v₁ = 400 cm³/s).','يدخل الماء المقطع الواسع (4.0 cm²) بسرعة v₁ = 1.0 m/s ومعدل تدفق Q = A₁v₁ = 400 cm³/s.'),
   rows:[{val:tr(L,'Setup','التجربة'),choices:[
    {label:tr(L,'Venturi','فنتوري'),active:P.mode===0,onClick:()=>syncKnob(kit,'mode',0)},
    {label:tr(L,'Hose','خرطوم'),active:P.mode===1,onClick:()=>syncKnob(kit,'mode',1)},
    {label:tr(L,'Car','سيارة'),active:P.mode===2,onClick:()=>syncKnob(kit,'mode',2)}
   ]}],
   readonly:isoAr(L,`A₁ = 4.0 cm² · v₁ = 1.0 m/s · P₁ = 12.0 kPa`)
  };
  if(partId==='narrow')return {
   title:tr(L,'Narrow throat (A₂, v₂)','المقطع الضيق / الحلق (A₂, v₂)'),
   desc:tr(L,'Continuity (A₁v₁ = A₂v₂): squeezing the pipe forces the same volume through a smaller area, so the speed v₂ increases.','معادلة الاستمرارية (A₁v₁ = A₂v₂): تضييق المقطع يرفع سرعة الجريان v₂ ليحافظ على معدل التدفق نفسه.'),
   rows:P.mode===2?[{val:tr(L,'Switch','التبديل'),choices:[{label:tr(L,'Venturi','فنتوري'),active:false,onClick:()=>syncKnob(kit,'mode',0)}]}]:[
    {val:isoAr(L,`A₁/A₂ = ${P.ratio} (v₂ = ${v2.toFixed(1)} m/s)`),minus:()=>syncKnob(kit,'ratio',flClamp(P.ratio-1,1,4)),plus:()=>syncKnob(kit,'ratio',flClamp(P.ratio+1,1,4))}
   ]
  };
  if(partId==='gauge')return {
   title:tr(L,'Static pressure tubes (1, 2, 3)','أعمدة الضغط السكوني (1، 2، 3)'),
   desc:tr(L,'Bernoulli’s principle (P + ½ρv² = const): where fluid speeds up in the narrow throat, its static pressure drops, lowering tube 2.','مبدأ برنولي (P + ½ρv² = ثابت): حين تزداد السرعة في المقطع الضيق ينخفض الضغط السكوني فينخفض عمود الماء 2.'),
   readonly:P.mode===0?isoAr(L,`P₁ = 12.0 kPa · P₂ = ${(throat/1000).toFixed(1)} kPa · P₃ = 12.0 kPa`):isoAr(L,`v₂ = ${v2.toFixed(1)} m/s`)
  };
  if(partId==='dye')return {
   title:tr(L,'Marked dye pulse (flow rate Q)','دفعة الصبغة المميزة (معدل التدفق Q)'),
   desc:tr(L,'The dye pulse stretches as it speeds up through the throat and slows down again at the wide outlet.','تتمدد دفعة الصبغة حين تتسارع في الحلق ثم تتباطأ عند المخرج الواسع.'),
   rows:[{val:isoAr(L,`Q = 400 cm³/s`),choices:[{label:tr(L,'Replay pulse','إعادة الدفعة'),active:false,onClick:()=>kit.el?.closest('.screen')?.querySelector('.transport .btn:nth-child(2)')?.click()}]}]
  };
 }
 if(baseId==='solids'){
  const delta=.0017*(P.temp-21)/(84-21);
  if(partId==='bar')return {
   title:tr(L,'Solid specimen (L₁ = 1.60 m)','العينة الصلبة (L₁ = 1.60 m)'),
   desc:tr(L,'Solids expand when heated: ΔL = αL₁ΔT. Different metals have different expansion coefficients α.','تتمدد المواد الصلبة بالتسخين وفق ΔL = αL₁ΔT، ولكل فلز معامل تمدد طولي α مختلف.'),
   rows:[{val:tr(L,'Setup','التجربة'),choices:[
    {label:tr(L,'Bar','قضيب'),active:P.mode===0,onClick:()=>syncKnob(kit,'mode',0)},
    {label:tr(L,'Bridge','جسر'),active:P.mode===1,onClick:()=>syncKnob(kit,'mode',1)},
    {label:tr(L,'Strip','شريط'),active:P.mode===2,onClick:()=>syncKnob(kit,'mode',2)}
   ]}],
   readonly:isoAr(L,`L₁ = 1.60 m · α = 1.7 × 10⁻⁵ °C⁻¹`)
  };
  if(partId==='temp')return {
   title:tr(L,'Final temperature T','درجة الحرارة النهائية T'),
   desc:tr(L,'Raising temperature from 21 °C to 84 °C (ΔT = 63 °C) makes the 1.60 m bar grow by 1.7 mm.','رفع درجة الحرارة من 21 °C إلى 84 °C (ΔT = 63 °C) يزيد طول القضيب 1.60 m بمقدار 1.7 mm.'),
   rows:[
    {val:isoAr(L,`T = ${P.temp} °C (ΔT = ${P.temp-21} °C)`),minus:()=>syncKnob(kit,'temp',flClamp(P.temp-7,21,84)),plus:()=>syncKnob(kit,'temp',flClamp(P.temp+7,21,84))},
    {val:tr(L,'Preset','ضبط'),choices:[{label:'21 °C',active:P.temp===21,onClick:()=>syncKnob(kit,'temp',21)},{label:'84 °C',active:P.temp===84,onClick:()=>syncKnob(kit,'temp',84)}]}
   ]
  };
  if(partId==='gap')return {
   title:tr(L,P.mode===1?'Expansion gap Δx':P.mode===2?'Bimetallic bend':'Length change ΔL',P.mode===1?'فجوة التمدد Δx':P.mode===2?'انحناء الشريط':'تغير الطول ΔL'),
   desc:tr(L,P.mode===1?'Bridge joints leave space so warm sections expand into the gap without buckling.':'Enlarged on the diagram so you can see the millimetre-scale expansion clearly.',
    P.mode===1?'تُترك فواصل في الجسور ليتمدد الجزءان داخل الفجوة دون تقوّس.':'تُكبّر الاستطالة في الرسم لتظهر بوضوح بينما تقرأ القيمة الحقيقية بالمليمتر.'),
   readonly:P.mode===1?isoAr(L,`Gap = ${(5-2*delta*1000).toFixed(1)} mm (start 5.0 mm)`):P.mode===2?tr(L,'Copper layer expands more (outside)','طبقة النحاس تتمدد أكثر (في الخارج)'):isoAr(L,`ΔL = ${(delta*1000).toFixed(1)} mm`)
  };
 }
 return null;
}

/* ---------- Notes, symbol keys, tips, and worked calculations ---------- */
const calmCopy={
 pressure:{
  note:word('Pressure grows when force rises, contact area shrinks, or dive depth increases.','يزداد الضغط بزيادة القوة أو نقص مساحة التلامس أو زيادة عمق الغوص.'),
  key:word('<b>P</b> pressure (Pa) · <b>F</b> load force (N) · <b>A</b> contact area (cm²) · <b>ρ</b> water density · <b>h</b> depth (m)','<b>P</b> الضغط (Pa) · <b>F</b> القوة (N) · <b>A</b> المساحة (cm²) · <b>ρ</b> كثافة الماء · <b>h</b> العمق (m)'),
  tip2d:word('Tap the load or gauge, or drag the handle to switch legs / dive depth h.','انقر على الحمل أو المقياس، أو اسحب المقبض لتبديل الأرجل أو عمق الغوص h.'),
  tip3d:word('Tap the stool, feet or submersible in 3D to inspect or change them.','انقر على المقعد أو الغواصة في العرض ثلاثي الأبعاد لتغييرها.'),
  calc:(P,L)=>P.mode===2
   ?tr(L,`ΔP = ρgh = 1000 × 9.8 × ${P.depth} = ${(RHO*G*P.depth/1000).toFixed(1)} kPa\nP_abs = 101.325 + ${(RHO*G*P.depth/1000).toFixed(1)} = ${(101.325+RHO*G*P.depth/1000).toFixed(3)} kPa`,
        `ΔP = ρgh = 1000 × 9.8 × ${P.depth} = ${(RHO*G*P.depth/1000).toFixed(1)} kPa\nالضغط المطلق = ${(101.325+RHO*G*P.depth/1000).toFixed(3)} kPa`)
   :tr(L,`F = 364 + 41 = 405 N\nA = ${P.mode?12.9:19.3} cm² = ${P.mode?'12.9':'19.3'} × 10⁻⁴ m²\nP = F ÷ A = ${sci(405/((P.mode?12.9:19.3)*1e-4),2)} Pa`,
        `F = 364 + 41 = 405 N\nA = ${P.mode?12.9:19.3} cm²\nP = F ÷ A = ${isoAr(L,sci(405/((P.mode?12.9:19.3)*1e-4),2)+' Pa')}`)
 },
 lift:{
  note:word('Equal pressure reaches both pistons (F₁/A₁ = F₂/A₂), and equal oil volumes move (A₁d₁ = A₂d₂).','يصل تغير الضغط نفسه إلى المكبسين (F₁/A₁ = F₂/A₂)، ويتساوى حجم الزيت المزاح (A₁d₁ = A₂d₂).'),
  key:word('<b>F₁, F₂</b> piston forces (N) · <b>A₁, A₂</b> piston areas (cm²) · <b>d₁</b> pedal travel · <b>d₂</b> chair rise','<b>F₁, F₂</b> قوتَا المكبسين · <b>A₁, A₂</b> مساحتا المكبسين · <b>d₁</b> مسافة الدواسة · <b>d₂</b> ارتفاع الكرسي'),
  tip2d:word('Tap the oil, pistons or chair, or drag the pedal handle up/down to set d₁.','انقر على الزيت أو المكبسين أو الكرسي، أو اسحب مقبض الدواسة لتغيير d₁.'),
  tip3d:word('Tap the pedal, oil, wide piston or chair in 3D to inspect or change stroke d₁.','انقر على الدواسة أو الزيت أو الكرسي في العرض ثلاثي الأبعاد لتغيير الشوط d₁.'),
  calc:(P,L)=>tr(L,`F₁ = F₂ × (A₁ ÷ A₂) = 1600 × (72 ÷ 1440) = 80 N\nd₂ = d₁ ÷ 20 = ${P.stroke} ÷ 20 = ${(P.stroke/FULL).toFixed(2)} cm`,
   `F₁ = 1600 × (72 ÷ 1440) = 80 N\nd₂ = d₁ ÷ 20 = ${(P.stroke/FULL).toFixed(2)} cm`)
 },
 buoyancy:{
  note:word('Green pushes up (buoyancy Fᵦ = ρVg of displaced water); orange pulls down (weight W).','الأخضر يدفع لأعلى (الطفو Fᵦ = ρVg للماء المزاح) والبرتقالي يسحب لأسفل (الوزن W).'),
  key:word('<b>W</b> weight (N) · <b>Fᵦ</b> buoyant force (N) · <b>T</b> spring scale (W − Fᵦ) · <b>ρ</b> density · <b>V</b> displaced volume','<b>W</b> الوزن · <b>Fᵦ</b> قوة الطفو · <b>T</b> قراءة الميزان · <b>ρ</b> الكثافة · <b>V</b> الحجم المزاح'),
  tip2d:word('Tap the object, water or force arrows, or drag the object handle to switch samples.','انقر على الجسم أو الماء أو أسهم القوة، أو اسحب مقبض الجسم لتبديل العينات.'),
  tip3d:word('Tap the object, tank water or force arrows in 3D to compare W and Fᵦ.','انقر على الجسم أو الماء أو أسهم القوة في العرض ثلاثي الأبعاد لمقارنة W و Fᵦ.'),
  calc:(P,L)=>P.mode===3
   ?tr(L,`W = ρVg = 2700 × 1.00×10⁻³ × 9.8 = 26.5 N\nFᵦ = 1000 × 1.00×10⁻³ × 9.8 = 9.8 N\nT = W − Fᵦ = 26.5 − 9.8 = 16.7 N`,
        `W = 26.5 N\nFᵦ = 9.8 N\nT = W − Fᵦ = 16.7 N`)
   :tr(L,`Fᵦ = ρ_water × V_sub × g\nFull 400 cm³ submerged: 1000 × 0.000400 × 9.8 = 3.9 N`,
        `Fᵦ = ρ_water × V_sub × g\nعند الغمر الكامل لحجم 400 cm³: Fᵦ = 3.9 N`)
 },
 flow:{
  note:word('In a narrow throat, fluid speeds up (A₁v₁ = A₂v₂) and its static pressure drops (Bernoulli).','في المقطع الضيق تزداد سرعة المائع (A₁v₁ = A₂v₂) وينخفض ضغطه السكوني (برنولي).'),
  key:word('<b>A₁, A₂</b> pipe areas (cm²) · <b>v₁, v₂</b> speeds (m/s) · <b>P₁, P₂</b> gauge pressures (kPa) · <b>Q</b> flow rate','<b>A₁, A₂</b> مساحتا المقطع · <b>v₁, v₂</b> السرعتان · <b>P₁, P₂</b> الضغط المقيس · <b>Q</b> معدل التدفق'),
  tip2d:word('Tap the inlet, pressure tubes or dye, or drag the throat handle to change A₁/A₂.','انقر على المدخل أو أعمدة الضغط أو الصبغة، أو اسحب مقبض الحلق لتغيير A₁/A₂.'),
  tip3d:word('Tap the inlet, narrow throat, pressure tubes or dye pulse in 3D to inspect or change them.','انقر على المدخل أو الحلق أو الأعمدة أو الصبغة في العرض ثلاثي الأبعاد لتغييرها.'),
  calc:(P,L)=>{const v2=entrySpeed*P.ratio,p2=(basePressure+.5*RHO*(1-v2*v2))/1000;
   return tr(L,`v₂ = (A₁ ÷ A₂) × v₁ = ${P.ratio} × 1.0 = ${v2.toFixed(1)} m/s\nP₂ = P₁ + ½ρ(v₁² − v₂²) = 12.0 + 0.5(1 − ${(v2*v2).toFixed(0)}) = ${p2.toFixed(1)} kPa`,
    `v₂ = ${P.ratio} × 1.0 = ${v2.toFixed(1)} m/s\nP₂ = ${p2.toFixed(1)} kPa`)}
 },
 solids:{
  note:word('Heating makes a solid expand slightly (ΔL = αL₁ΔT); bridges leave gaps and bonded strips bend.','يؤدي التسخين لتمدد المواد الصلبة (ΔL = αL₁ΔT)، فتُترك فواصل في الجسور وتنحني الأشرطة الثنائية.'),
  key:word('<b>L₁</b> initial length (m) · <b>ΔL</b> extension (mm) · <b>ΔT</b> temperature change (°C) · <b>α</b> expansion coefficient','<b>L₁</b> الطول الابتدائي · <b>ΔL</b> الاستطالة · <b>ΔT</b> تغير الحرارة · <b>α</b> معامل التمدد'),
  tip2d:word('Tap the bar or gap, or drag the temperature handle to heat from 21 to 84 °C.','انقر على القضيب أو الفجوة، أو اسحب مقبض الحرارة للتسخين من 21 إلى 84 °C.'),
  tip3d:word('Tap the specimen, left clamp or extension gauge in 3D to change temperature T.','انقر على العينة أو المشبك أو المؤشر في العرض ثلاثي الأبعاد لتغيير الحرارة T.'),
  calc:(P,L)=>{const d=(.0017*(P.temp-21)/63*1000).toFixed(1);
   return tr(L,`ΔT = ${P.temp} − 21 = ${P.temp-21} °C\nΔL = αL₁ΔT = 1.7×10⁻⁵ × 1.60 × ${P.temp-21} = ${d} mm`,
    `ΔT = ${P.temp} − 21 = ${P.temp-21} °C\nΔL = ${d} mm`)}
 }
};

function parts2dFor(baseId,kit){
 if(baseId==='pressure')return [
  {id:'load',label:L=>tr(L,'Load / submersible','الحمل / الغواصة')},
  {id:'depth',drag:true,min:0,max:40,label:L=>tr(L,'Contact area / dive depth handle','مقبض مساحة التلامس / العمق'),
   onDrag:(px,py)=>{const g=kit.state.geo;if(!g)return;
    if(kit.P.mode===2)syncKnob(kit,'depth',flClamp(Math.round(clamp01((py-g.fY)/g.fH)*40),0,40));
    else syncKnob(kit,'mode',px>g.fX+g.fW*.52?1:0);
   },
   onKey:dir=>{if(kit.P.mode===2)syncKnob(kit,'depth',flClamp(kit.P.depth+dir*2,0,40));else syncKnob(kit,'mode',(kit.P.mode+(dir>0?1:2))%3)}},
  {id:'liquid',label:L=>tr(L,'Floor pressure / water gauge','الضغط / مقياس الماء')}
 ];
 if(baseId==='lift')return [
  {id:'piston1',drag:true,min:5,max:30,label:L=>tr(L,'Input piston pedal travel handle','مقبض مسافة دواسة المكبس الصغير'),
   onDrag:(px,py)=>{const g=kit.state.geo;if(!g)return;syncKnob(kit,'stroke',flClamp(Math.round(5+clamp01((py-g.fY)/g.fH)*25),5,30))},
   onKey:dir=>syncKnob(kit,'stroke',flClamp(kit.P.stroke+dir*2,5,30))},
  {id:'oil',label:L=>tr(L,'Confined hydraulic oil','الزيت الهيدروليكي المحصور')},
  {id:'piston2',label:L=>tr(L,'Output piston A₂','مكبس الخرج A₂')},
  {id:'load',label:L=>tr(L,'Dentist’s chair 1600 N','كرسي طبيب الأسنان')}
 ];
 if(baseId==='buoyancy')return [
  {id:'object',drag:true,min:0,max:4,label:L=>tr(L,'Object handle (drag to switch sample)','مقبض الجسم (اسحب لتبديل العينة)'),
   onDrag:px=>{const g=kit.state.geo;if(!g)return;const idx=flClamp(Math.floor(clamp01((px-g.fX)/g.fW)*5),0,4);
    if(kit.P.mode===4)syncKnob(kit,'sample',idx);else syncKnob(kit,'mode',idx);},
   onKey:dir=>{if(kit.P.mode===4)syncKnob(kit,'sample',flClamp(kit.P.sample+dir,0,4));else syncKnob(kit,'mode',(kit.P.mode+(dir>0?1:4))%5)}},
  {id:'liquid',label:L=>tr(L,'Water tank (density ρ)','حوض الماء (الكثافة ρ)')},
  {id:'buoy',label:L=>tr(L,'Buoyant force Fᵦ','قوة الطفو Fᵦ')},
  {id:'weight',label:L=>tr(L,'Weight W / spring scale T','الوزن W / الميزان الزنبركي T')}
 ];
 if(baseId==='flow')return [
  {id:'wide',label:L=>tr(L,'Wide inlet pipe A₁','الأنبوب الواسع A₁')},
  {id:'narrow',drag:true,min:1,max:4,label:L=>tr(L,'Narrow throat area ratio handle','مقبض نسبة مساحة الحلق'),
   onDrag:(px,py)=>{const g=kit.state.geo;if(!g)return;if(kit.P.mode===2)syncKnob(kit,'mode',0);syncKnob(kit,'ratio',flClamp(Math.round(1+clamp01((py-g.fY)/g.fH)*3),1,4))},
   onKey:dir=>syncKnob(kit,'ratio',flClamp(kit.P.ratio+dir,1,4))},
  {id:'gauge',label:L=>tr(L,'Static pressure tubes','أعمدة الضغط السكوني')},
  {id:'dye',label:L=>tr(L,'Marked dye pulse','دفعة الصبغة')}
 ];
 return [
  {id:'bar',label:L=>tr(L,'Solid specimen','العينة الصلبة')},
  {id:'temp',drag:true,min:21,max:84,label:L=>tr(L,'Final temperature T handle','مقبض درجة الحرارة النهائية T'),
   onDrag:px=>{const g=kit.state.geo;if(!g)return;syncKnob(kit,'temp',flClamp(Math.round(21+clamp01((px-g.fX)/g.fW)*63),21,84))},
   onKey:dir=>syncKnob(kit,'temp',flClamp(kit.P.temp+dir*7,21,84))},
  {id:'gap',label:L=>tr(L,'Extension ΔL / gap','الاستطالة ΔL / الفجوة')}
 ];
}

const special={pressure:word('At the gauge','عند المقياس'),lift:word('At the pedal','عند الدواسة'),buoyancy:word('Inside the tank','داخل الحوض'),flow:word('Ride the pulse','رافق الدفعة'),solids:word('At the joint','عند الوصلة')};
let fluidLang='en';
const fluidKits=window.fluidKits={};
const fluidCards=window.fluidCards={};
const fluidBoards={};

function makeActions(baseId,getKit){
 if(baseId==='pressure')return [
  {id:'mode',label:(P,L)=>tr(L,P.mode===0?'Rock to 2 legs':P.mode===1?'Dive to 10 m':'Back to 3 legs',P.mode===0?'ارتكز على رجلين':P.mode===1?'غوص إلى 10 m':'عودة لثلاث أرجل'),
   onClick:()=>{const k=getKit();if(!k)return;syncKnob(k,'mode',(k.P.mode+1)%3);if(k.P.mode===2)syncKnob(k,'depth',10)}},
  {id:'deep',label:(P,L)=>tr(L,'Dive 20 m','غوص 20 m'),
   onClick:()=>{const k=getKit();if(!k)return;syncKnob(k,'mode',2);syncKnob(k,'depth',20)}}
 ];
 if(baseId==='lift')return [
  {id:'s15',label:(P,L)=>tr(L,'15 cm stroke','شوط 15 cm'),onClick:()=>{const k=getKit();if(k)syncKnob(k,'stroke',15)}},
  {id:'s29',label:(P,L)=>tr(L,'29 cm stroke','شوط 29 cm'),onClick:()=>{const k=getKit();if(k)syncKnob(k,'stroke',29)}}
 ];
 if(baseId==='buoyancy')return [
  {id:'next',label:(P,L)=>tr(L,'Next object','الجسم التالي'),onClick:()=>{const k=getKit();if(k)syncKnob(k,'mode',(k.P.mode+1)%5)}},
  {id:'gran',label:(P,L)=>tr(L,'Weigh granite','زِن الجرانيت'),onClick:()=>{const k=getKit();if(k)syncKnob(k,'mode',3)}}
 ];
 if(baseId==='flow')return [
  {id:'next',label:(P,L)=>tr(L,'Next setup','التجربة التالية'),onClick:()=>{const k=getKit();if(k)syncKnob(k,'mode',(k.P.mode+1)%3)}},
  {id:'widen',label:(P,L)=>tr(L,P.ratio===4?'Widen throat (2×)':'Narrow throat (4×)',P.ratio===4?'وسّع الحلق (2×)':'ضيّق الحلق (4×)'),
   onClick:()=>{const k=getKit();if(!k)return;if(k.P.mode===2)syncKnob(k,'mode',0);syncKnob(k,'ratio',k.P.ratio===4?2:4)}}
 ];
 return [
  {id:'next',label:(P,L)=>tr(L,'Next setup','التجربة التالية'),onClick:()=>{const k=getKit();if(k)syncKnob(k,'mode',(k.P.mode+1)%3)}},
  {id:'heat',label:(P,L)=>tr(L,P.temp>50?'Cool to 21 °C':'Heat to 84 °C',P.temp>50?'برّد إلى 21 °C':'سخّن إلى 84 °C'),
   onClick:()=>{const k=getKit();if(k)syncKnob(k,'temp',k.P.temp>50?21:84)}}
 ];
}

function makeSpec(baseId,is3d){
 const specId=is3d?baseId+'3d':baseId;
 const getKit=()=>fluidKits[specId];
 const actions=makeActions(baseId,getKit);
 const syncUI=(s,P,L)=>{
  const host=document.getElementById('p-'+specId);if(!host)return;
  const copy=calmCopy[baseId];
  const below=ensureBelow(host);
  below.note.textContent=copy.note[L];
  below.key.innerHTML=copy.key[L];
  below.box.setAttribute('dir',ar(L)?'rtl':'ltr');
  const cp=ensureCalmPanel(host,{actions});
  if(cp){
   cp.tip.textContent=is3d?copy.tip3d[L]:copy.tip2d[L];
   cp.sum.textContent=tr(L,'More settings','مزيد من الإعدادات');
   cp.calcH.textContent=tr(L,'How to calculate','طريقة الحساب');
   cp.calcLines.textContent=copy.calc(P,L);
   if(cp.acts)actions.forEach(a=>{const b=cp.acts.querySelector(`[data-act="${a.id}"]`);if(b)b.textContent=a.label(P,L)});
  }
  const card=fluidCards[specId];if(card){card.lang=L;if(card.openId)card.refresh(L)}
 };
 const tapCb=is3d?(partId,s,P,info)=>{
  const card=fluidCards[specId];if(!card)return;
  if(!partId){card.close();return}
  card.open(partId,info?{x:info.x,y:info.y}:null,false);
 }:null;
 return {
  id:specId,title:tabTitles[specId],lang:fluidLang,params:params[baseId],
  beats:is3d?scenes[baseId]:[],
  cam:'observer',no3d:!is3d,alt:tabTitles[specId],
  ui:{en:{ride:special[baseId].en},ar:{ride:special[baseId].ar}},
  module:{
   init:P=>initial(specId,baseId,P),
   onParam(key,v,s,P){
    if(baseId==='buoyancy'&&key==='sample')return;
    Object.assign(s,initial(specId,baseId,P));
    if(baseId==='buoyancy'&&P.mode===3)delete s.bodies;
   },
   step:advance,
   readout(s,P,L){
    if(tab===specId&&fluidLang!==L)changeLanguage(L,specId);
    s.lang=L;
    syncUI(s,P,L);
    return reading(s,P,L).rows.map(([label,value])=>[label[L],typeof value==='string'?value:value[L]]);
   },
   badge(s,P,L){return reading(s,P,L).status[L]},
   hud(){},
   draw2d(x,V,C,s,P){
    drawFlat2D(baseId,x,V,C,s,P);
    if(!is3d&&fluidBoards[specId])fluidBoards[specId].sync(s.rects,s.lang);
   },
   three:is3d?stage(baseId,specId,tapCb):undefined
  }
 };
}

const specs={};
for(const baseId of Object.keys(labNames)){
 specs[baseId+'3d']=makeSpec(baseId,true);
 specs[baseId]=makeSpec(baseId,false);
}

function syncChromeLang(L){
 document.documentElement.lang=L;
 document.querySelector('.tb-tag').textContent=tr(L,'Physics · G11','الفيزياء · الصف الحادي عشر');
 const toolLabels={'fs':word('Full screen','ملء الشاشة'),'theme':isDark()?word('Light','فاتح'):word('Dark','داكن')};
 for(const [tool,name] of Object.entries(toolLabels)){const span=document.querySelector('[data-tool="'+tool+'"] span');if(span)span.textContent=name[L]}
 const guide=document.querySelector('.lg-btn .gtxt');if(guide)guide.textContent=tr(L,'Guide','الدليل');
 const reset=document.querySelector('.lg-nav .btn-reset');if(reset){reset.title=tr(L,'Reset','إعادة الضبط');reset.setAttribute('aria-label',reset.title)}
 document.querySelector('.topbar h1').textContent=tr(L,'Fluids: Pressure, Buoyancy and Flow','الموائع: الضغط والطفو والجريان');
 document.querySelectorAll('[data-tab]').forEach(b=>{if(tabTitles[b.dataset.tab])b.textContent=tabTitles[b.dataset.tab][L]});
 const nav=document.querySelector('.lg-nav');
 if(nav)nav.setAttribute('dir',ar(L)?'rtl':'ltr');
 document.querySelectorAll('.lg-nav .ph').forEach(b=>{
  const key=b.dataset.ph||b.dataset.screen;
  const t=tabTitles[key];
  if(t&&b.lastChild&&b.lastChild.nodeType===3)b.lastChild.nodeValue=t[L];
 });
 if(window.LAB&&LAB.screens){LAB.screens.forEach(entry=>{if(tabTitles[entry.id])entry.name=tabTitles[entry.id][L]})}
 document.querySelector('#p-chal .solo-in').dir=ar(L)?'rtl':'ltr';
 if(viewSwitch)viewSwitch.label();
}
function changeLanguage(L,origin){
 fluidLang=L;
 Object.entries(fluidKits).forEach(([id,kit])=>{kit.state.lang=L;if(id!==origin)kit.setLang(L)});
 for(const spec of Object.values(specs))spec.lang=L;
 syncChromeLang(L);
 renderQuiz();
}
function mountIfNeeded(id){
 if(!specs[id]||fluidKits[id])return;
 const host=$('#p-'+id);if(!host)return;
 const is3d=id.endsWith('3d'),baseId=is3d?id.slice(0,-2):id;
 const kit=SimKit.mount(host,specs[id]);
 fluidKits[id]=kit;
 const card=makeCardCtrl(host,(partId,L)=>cardDataFor(baseId,kit,partId,L),()=>kit.draw&&kit.draw());
 card.lang=fluidLang;
 fluidCards[id]=card;
 if(!is3d)fluidBoards[id]=createTapBoard(host,card,parts2dFor(baseId,kit));
 kit.setLang(fluidLang);
}
function drawAll(){
 if(!C.ink)readColors();
 const activeId=tab==='intro'?'pressure3d':tab;
 if(specs[activeId])mountIfNeeded(activeId);
 for(const id of Object.keys(specs)){
  if(fluidKits[id])fluidKits[id].setActive(activeId===id);
  if(activeId!==id&&fluidCards[id])fluidCards[id].close();
 }
 syncChromeLang(fluidLang);
}
window.__flScreen=function(id){
 if(id&&id!=='chal')tab=id==='intro'?'pressure3d':id;
 else if(id==='chal')tab='chal';
 drawAll();
 if(viewSwitch)viewSwitch.mount();
};

/* OWN NUMBERS */ // All 12 book Challenge questions preserved unchanged.
const quiz=(en,arTxt,opts,exEn,exAr)=>()=>[tr(fluidLang,en,arTxt),opts.map(o=>typeof o==='string'?o:o[fluidLang]),0,tr(fluidLang,exEn,exAr)];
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
LAB.reset=()=>{if(tab==='chal'){attempts=pointsScored=0;nextQ()}else{const id=tab==='intro'?'pressure3d':tab;fluidKits[id]?.goBeat(0)}};
addEventListener('resize',drawAll);readColors();nextQ();themeLabel();drawAll();

/* VIEW SWITCH (Mr Khaled, Dec 19): one page per topic. Each topic shows ONE view at a time, 2D or 3D,
   with a 2D/3D switch on the view and in full screen. The lab still has a screen for each view
   (so old links like #pressure keep working), but the bar shows one button per topic. */
var viewSwitch=(()=>{
 const to2={pressure3d:'pressure',lift3d:'lift',buoyancy3d:'buoyancy',flow3d:'flow',solids3d:'solids'};
 const to3={pressure:'pressure3d',lift:'lift3d',buoyancy:'buoyancy3d',flow:'flow3d',solids:'solids3d'};
 const KEY='fluids:view',root=document.documentElement,t=(en,arb)=>tr(fluidLang,en,arb);
 let mode='3d';try{mode=localStorage.getItem(KEY)==='2d'?'2d':'3d'}catch(e){}
 const screen=()=>root.dataset.screen||'';
 const save=v=>{mode=v;try{localStorage.setItem(KEY,v)}catch(e){}};
 const isFull=()=>!!(document.fullscreenElement||document.querySelector('.screen.sk-expanded')||root.classList.contains('fl-full'));
 function fireResize(){
  requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
  setTimeout(()=>window.dispatchEvent(new Event('resize')),120);
 }
 function pill(){
  const g=document.createElement('div');g.className='fl-view';g.setAttribute('role','group');
  g.innerHTML='<button type="button" data-view="2d">2D</button><button type="button" data-view="3d">3D</button>';
  g.addEventListener('pointerdown',e=>e.stopPropagation());
  g.addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)go(b.dataset.view)});
  return g;
 }
 function fullButton(){
  const b=document.createElement('button');b.type='button';b.className='fl-full-btn';
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg><span></span>';
  b.addEventListener('pointerdown',e=>e.stopPropagation());
  b.onclick=()=>{if(isFull())leave();else enter2d()};
  return b;
 }
 function stage(){return document.querySelector('.screen.fl-2d:not([hidden]) .play')}
 function enter2d(){
  const st=stage();if(!st)return;
  root.classList.add('fl-full');st.classList.add('fl-full-on');
  if(document.fullscreenEnabled&&st.requestFullscreen)st.requestFullscreen().catch(()=>{});
  label();fireResize();
 }
 async function leave(){
  if(document.fullscreenElement){try{await document.exitFullscreen()}catch(e){}}
  document.querySelectorAll('dialog[open]').forEach(d=>{if(d.querySelector('.screen.sk-expanded'))d.close()});
  root.classList.remove('fl-full');document.querySelectorAll('.fl-full-on').forEach(e=>e.classList.remove('fl-full-on'));
  label();fireResize();
 }
 async function go(v){
  const cur=screen(),base=cur==='intro'?'pressure3d':cur;
  const next=v==='2d'?to2[base]||(to3[base]&&base):to3[base]||(to2[base]&&base);
  save(v);if(!next||next===cur){label();return}
  const full=isFull();
  if(full)await leave();
  if(location.hash.slice(1)!==next)location.hash=next;
  await new Promise(r=>setTimeout(r,100));
  mount();
  if(full){
   if(v==='3d')document.querySelector('.screen:not([hidden]) .sk-expand')?.click();
   else enter2d();
  }
  label();
 }
 function label(){
  const cur=screen();
  if(cur==='intro'||to2[cur])save('3d');else if(to3[cur])save('2d');
  document.querySelectorAll('.fl-view').forEach(g=>{
   g.setAttribute('aria-label',t('View','العرض'));
   g.querySelectorAll('[data-view]').forEach(b=>{
    const on=b.dataset.view===mode;b.setAttribute('aria-pressed',String(on));
    b.title=b.dataset.view==='2d'?t('Flat drawing','رسم مسطّح'):t('3D model','نموذج ثلاثي الأبعاد');
   });
  });
  const full=root.classList.contains('fl-full');
  document.querySelectorAll('.fl-full-btn').forEach(b=>{
   const s=full?t('Exit full screen','الخروج من ملء الشاشة'):t('Full screen','ملء الشاشة');
   const sp=b.querySelector('span');if(sp)sp.textContent=s;
   const path=b.querySelector('path');
   if(path)path.setAttribute('d',full?'M9 4v5H4M15 4v5h5M20 15h-5v5M4 15h5v5':'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5');
   b.setAttribute('aria-label',s);b.title=s;
  });
 }
 function mount(){
  document.querySelectorAll('.screen.fl-3d .scene').forEach(sc=>{if(!sc.querySelector('.fl-view'))sc.append(pill())});
  document.querySelectorAll('.screen.fl-2d .scene').forEach(sc=>{
   if(sc.previousElementSibling?.classList.contains('fl-bar'))return;
   const row=document.createElement('div');row.className='fl-bar';row.append(pill(),fullButton());sc.before(row);
  });
  label();
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('.lg-nav [data-ph],.lg-home [data-ph]');if(!b)return;
  const id=b.dataset.ph,want=mode==='2d'?to2[id]:to3[id];
  if(want&&want!==id){e.preventDefault();e.stopPropagation();document.querySelector('.lg-home')?.remove();location.hash=want}
 },true);
 document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement&&root.classList.contains('fl-full')){
   root.classList.remove('fl-full');document.querySelectorAll('.fl-full-on').forEach(e=>e.classList.remove('fl-full-on'));label();fireResize();
  }
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('fl-full')&&!document.fullscreenElement)leave()});
 new MutationObserver(()=>{mount()}).observe(root,{attributes:true,attributeFilter:['data-screen','lang']});
 return {mount,label};
})();
setTimeout(viewSwitch.mount,0);

/* The part that each slider changes: its tag stands there in the 3D view (sim-kit.js, stage-tags.js).
   'part id' or a place, and where the tag stands: < left, > right, _ below; else above. */
window.TAG_ON={pressure3d:{mode:'load'},lift3d:{stroke:'piston1<'},flow3d:{ratio:'narrow_'},solids3d:{temp:[0.36,-.09,1.03,'_']}};
