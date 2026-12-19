const bi=(en,ar)=>({en,ar});
let lang='en';
try{if(localStorage.getItem('site-lang')==='ar')lang='ar'}catch{}
const tr=(en,ar)=>lang==='ar'?ar:en;
const isolate=text=>`\u2066${text}\u2069`;
const math=text=>`<bdi dir="ltr">${text}</bdi>`;

const names={
 work:bi("Work","الشغل"),
 power:bi("Power","القدرة"),
 machines:bi("Machines","الآلات"),
 bike:bi("Bike","الدراجة"),
 chal:bi("Challenge","تحدٍّ")
};
const related=()=>`<a href="roller-coaster-lab.html">${tr('Roller Coaster Energy','طاقة الأفعوانية')} ↗</a>`;
// Inspire Grade 10, Module 10, lessons 1 and 4.
// OWN NUMBERS: exploration ranges, comparison settings and quiz variations.
const scenes={
 work:{
  modes:true,
  presets:[['Crate','الصندوق',{kind:'crate',mass:10,F:125,a:25,d:1}],['1 · Puck','١ · القرص',{kind:'puck',F:4.5,a:0,d:.15}],['2 · Boat','٢ · القارب',{kind:'boat',F:255,a:25,d:30}]],
  fields:s=>[
   ...(s.kind==='crate'?[['mass','Practice mass m','كتلة للتدريب m',1,40,1,'kg']]:[]),
   s.kind==='puck'?['F','Force F','القوة F',0,10,.05,'N',2]:['F','Force F','القوة F',0,500,1,'N'],
   ['a','Force angle θ','زاوية القوة θ',0,180,.5,'°',1],
   s.kind==='puck'?['d','Distance','المسافة',.005,.4,.005,'m',3]:['d','Distance','المسافة',.1,s.kind==='crate'?4:40,.1,'m',1]],
  tip:s=>s.kind==='puck'?tr('Example 1. A 105 g puck starts at rest. With no friction, the net work equals the change in kinetic energy.','مثال ١. يبدأ قرص كتلته 105 g من السكون. في غياب الاحتكاك يساوي الشغل الكلي التغير في الطاقة الحركية.'):s.kind==='boat'?tr('Example 2. A sailor pulls the boat with a rope. Only the component along the displacement does work.','مثال ٢. يسحب بحّار القارب بحبل. تبذل مركبة الشد الموازية للإزاحة شغلًا.'):tr('Compare 25°, 90° and 150°. A force against the displacement does negative work.','قارن بين الزوايا 25° و90° و150°. تبذل القوة المعاكسة للإزاحة شغلًا سالبًا.'),
  render:work
 },
 power:{
  presets:[['3 · Elevator','٣ · المصعد',{F:12000,h:9,t:15}],['Forklifts','الرافعتان',{fork:true,F:12000,h:9,t:15}]],
  fields:()=>[['F','Upward force','القوة الرأسية',1000,20000,100,'N'],['h','Height','الارتفاع',1,12,.25,'m',2],['t','Lift time t','زمن الرفع t',2,30,.5,'s',1]],
  tip:s=>s.fork?tr('Both forklifts lift the same load to the same height. B takes half the time. Compare the power.','ترفع الرافعتان الحمل نفسه إلى الارتفاع نفسه. تستغرق الثانية نصف الزمن. قارن القدرتين.'):tr('Example 3. The motor lifts the elevator at constant speed. Halve the time and compare the work and power.','مثال ٣. يرفع المحرك المصعد بسرعة ثابتة. اخفض الزمن إلى النصف وقارن الشغل والقدرة.'),
  render:power
 },
 machines:{
  modes:true,
  presets:[['Fixed','ثابتة',{n:1}],['Movable','متحركة',{n:2}],['System','مجموعة',{n:4}],['Lever','رافعة',{lever:true,re:60,rr:20}],['Wheel','عجلة',{wheel:true,re:30,rr:5}]].map(([en,ar,s])=>[en,ar,{...s,load:400,lift:10,loss:0}]),
  fields:s=>[
   ...(s.n>2?[['n','Supporting strands','الأجزاء الحاملة',4,8,2,'']]:s.n?[]:[['re',s.lever?'Effort arm':'Wheel radius',s.lever?'ذراع القوة':'نصف قطر العجلة',15,80,1,'cm'],['rr',s.lever?'Load arm':'Axle radius',s.lever?'ذراع المقاومة':'نصف قطر المحور',5,s.lever?60:14,1,'cm']]),
   ['load','Load force Fᵣ','قوة المقاومة Fᵣ',50,800,10,'N'],['lift','Load travel','مسافة المقاومة',1,20,1,'cm'],['loss','Friction loss','الفقد بالاحتكاك',0,60,1,'%']],
  tip:s=>s.lever?tr('A lever trades force for distance. Compare the two arms. Distances follow the arcs.','تبادل الرافعة بين القوة والمسافة. قارن الذراعين. تُقاس المسافات على القوسين.'):s.wheel?tr('A steering wheel turns an axle. Six simple machines are the lever, pulley, wheel and axle, inclined plane, wedge and screw.','تدير عجلة القيادة محورًا. الآلات البسيطة الست هي الرافعة والبكرة والعجلة والمحور والمستوى المائل والإسفين والبرغي.'):tr('Count the strands supporting the load. A fixed pulley alone changes the direction. Add friction and compare the required effort.','عدّ أجزاء الحبل الحاملة للثقل. تغيّر البكرة الثابتة وحدها اتجاه القوة. أضف احتكاكًا وقارن القوة المطلوبة.'),
  render:machines
 },
 bike:{
  presets:[['7 · Bicycle','٧ · الدراجة',{gear:4,rim:35.6}],['Double gear radius','ضاعف نصف قطر الترس',{gear:8,rim:35.6}]],
  fields:()=>[['gear','Rear gear radius','نصف قطر الترس الخلفي',2,12,.25,'cm',2],['rim','Wheel radius','نصف قطر العجلة',20,50,.1,'cm',1]],
  tip:()=>tr('Example 7. The wheel radius is 35.6 cm. A 155 N chain pull moves the rim 14.0 cm at 95.0% efficiency. Change the rear gear.','مثال ٧. نصف قطر العجلة 35.6 cm. تشدّ السلسلة بقوة 155 N فتتحرك الحافة 14.0 cm بكفاءة 95.0%. غيّر الترس الخلفي.'),
  render:bike
 }
};
const piece=(n,u)=>sig(Math.abs(n))+' '+u;
const signed=n=>(n<0?'−':'')+sig(Math.abs(n));
const resolveForce=(F,a)=>Math.abs(a-90)<1e-8?0:F*Math.cos(a*deg);
function work({F,a,d,kind,mass}){
 const fx=resolveForce(F,a),fy=a===180?0:F*Math.sin(a*deg),W=fx*d,puck=kind==='puck';
 const draw=F/(puck?10:500),u=160*Math.sqrt(draw)*Math.cos(a*deg),v=-160*Math.sqrt(draw)*Math.sin(a*deg);
 const h=100*fx/(puck?10:500),w=240*d/(puck?.4:kind==='crate'?4:40);
 const object=puck?bar(125,204,130,42,ink,20):kind==='boat'?'<path fill="var(--accent)" d="M60 182H320L260 245H115Z"/>'+bar(140,142,82,40,muted):
  bar(126,128,128,117,gold)+path('M135 137L245 236M135 236L245 137',paper,6)+label(190,108,mass+' kg');
 const svg=object+path('M25 247H355',muted,5)+arrow(53,280,265,0,ink)+label(180,324,d+' m')+
  path(`M190 181h${u}v${v}`,muted,3,dash)+arrow(190,181,u,0,accent)+arrow(190,181,0,v,gold)+arrow(190,181,u,v,hot)+
  label(536,34,tr('Force along motion','القوة الموازية للحركة'))+
  bar(408,166-Math.max(0,h),w,Math.abs(h),soft,0)+path('M408 62V278M408 166H682',muted,2)+
  path(`M408 ${166-h}h${w}v${h}`,accent,4)+label(552,h>0?214:115,signed(fx)+' N','num')+label(408+w,284,fmt(d,3),'small')+label(536,316,tr('Distance (m)','المسافة (m)'))+
  label(538,345,'W = '+signed(W)+' J','num');
 const steps=[`Fₓ = ${F} cos(${a}°) ≈ ${signed(fx)} N`,`Fᵧ = ${F} sin(${a}°) ≈ ${sig(fy)} N`,`W = Fₓ d ≈ ${signed(W)} J`];
 if(puck&&W>=0)steps.push('105 g = 0.105 kg','Wnet = ΔKE = ½mv²',`v = √(2W / m) ≈ ${piece(Math.sqrt(2*W/.105),'m/s')}`);
 const why=puck?(W>=0?tr('From rest, the final speed is ','من السكون، السرعة النهائية ')+isolate(steps.at(-1).split('≈ ')[1]):tr('This force alone cannot start a resting puck in the chosen direction.','لا تستطيع هذه القوة وحدها تحريك القرص من السكون في الاتجاه المحدد.')):tr('The signed area under the force line equals the work.','المساحة الجبرية تحت منحنى القوة تساوي الشغل.');
 return {svg,title:tr('Which part of the force does work?','أي مركبة للقوة تبذل شغلًا؟'),meters:[[tr('Along path Fₓ','القوة الموازية Fₓ'),signed(fx)+' N'],[tr('Work W','الشغل W'),signed(W)+' J'],
  kind==='crate'?[tr('Acceleration aₓ','التسارع aₓ'),signed(fx/mass)+' m/s²']:puck&&W>=0?[tr('Speed v','السرعة v'),piece(Math.sqrt(2*W/.105),'m/s')]:[tr('Vertical Fᵧ','القوة الرأسية Fᵧ'),piece(fy,'N')]],eq:`W = Fd cos θ = ${F} × ${d} × cos(${a}°) ≈ ${signed(W)} J`,why,steps};
}
function power({F,h,t,fork}){
 const W=F*h,P=W/t,v=h/t,y=252-h*17;
 function lift(x,name,time){
  return bar(x-92,293,184,14,muted)+bar(x-70,24,10,270,ink)+
   (fork?bar(x-58,246,110,44,gold)+disk(x-36,286,16,ink)+disk(x+29,286,16,ink)+bar(x-65,y+34,135,8,muted)+bar(x-48,y-23,93,57,accent):
    bar(x+61,24,10,270,ink)+bar(x-60,24,121,10,ink)+path(`M${x} 32V${y}`,ink)+bar(x-49,y-13,98,67,accent)+bar(x-4,y,8,54,paper))+
   arrow(x+96,267,0,-h*17,hot)+label(x,341,name+'  '+time+' s');
 }
 const svg=lift(166,fork?'A':'',t)+(fork?lift(523,'B',t/2):bar(345,47,350,228,soft,18)+label(520,104,'W = Fh')+label(520,153,sci(W)+' J','num')+label(520,206,'P = Fv')+label(520,250,piece(P/1000,'kW'),'num'));
 return {svg,title:fork?tr('Same lift, different times','الرفع نفسه في زمنين مختلفين'):tr('Lift the elevator','ارفع المصعد'),
 meters:[[tr('Work W','الشغل W'),piece(W/1000,'kJ')],[fork?tr('Power Pₐ','القدرة Pₐ'):tr('Speed v','السرعة v'),fork?piece(P/1000,'kW'):piece(v,'m/s')],[fork?tr('Power Pᵦ','القدرة Pᵦ'):tr('Power P','القدرة P'),piece((fork?2:1)*P/1000,'kW')]],
 eq:`P = Fv = W / t = ${W} / ${t} W = ${piece(P/1000,'kW')}`,
 why:fork?tr('B does the same work in half the time. Its power doubles.','تنجز الرافعة الثانية الشغل نفسه في نصف الزمن فتتضاعف قدرتها.'):tr('At constant speed, power is force times speed.','عند ثبات السرعة تساوي القدرة حاصل ضرب القوة في السرعة.'),
 steps:[`W = ${F} × ${h} = ${sci(W)} J`,`v = ${h} / ${t} ≈ ${piece(v,'m/s')}`,`P = Fv ≈ ${piece(P/1000,'kW')}`,...(fork?[`Pᵦ = 2Pₐ ≈ ${piece(2*P/1000,'kW')}`]:[])]};
}
// One continuous rope. Each movable sheave adds two supporting segments.
function ropeLayout(n,lift){
 const pitch=264/Math.max(4,n),start=193-pitch*(n-1)/2,y=233-lift*5/n;
 const wheels=[],lines=[];
 for(let i=0;i<n;i++){
  const x=start+pitch*i,top=n===1||i%2===1;
  lines.push([x,top||i?69:31,x,y]);
  wheels.push([x+pitch/2,top?69:y,pitch/2,top]);
 }
 lines.push([start+pitch*n,69,start+pitch*n,137+lift*5]);
 return {wheels,lines,y};
}
function machines(s){
 const {n,load,lift,loss,re,rr}=s,ima=n||re/rr,eta=1-loss/100,ma=ima*eta,effort=load/ma,de=ima*lift;
 let svg;
 if(n){
  const {wheels,lines,y}=ropeLayout(n,lift);
  svg=bar(24,18,391,15,ink)+lines.map(([x,a,u,b])=>path(`M${x} ${a}V${b}`,gold,4)).join('')+
   wheels.map(([x,v,r,top])=>path(`M${x} ${v}V${top?28:y+49}`,muted,6)+disk(x,v,r-2,soft,accent,3)+disk(x,v,5,ink)+path(`M${x-r} ${v}a${r} ${r} 0 0 ${top?1:0} ${2*r} 0`,gold,4)).join('')+
   bar(n===1?188:58,y+47,n===1?10:270,8,ink)+bar(147,y+53,92,46,accent)+label(193,y+84,load+' N','white')+
   arrow(lines.at(-1)[0],lines.at(-1)[3],0,40+loss/2,hot);
  if(n===1)svg+=path(`M193 ${y}v49`,gold,4);
 }else if(s.lever){
  const x=32+332*re/(re+rr);
  svg=bar(32,160,332,16,accent)+`<path d="M${x} 176l-34 60h68Z" fill="${muted}"/>`+arrow(32,56,0,96,hot)+arrow(364,151,0,-90,accent)+label((32+x)/2,284,re+' cm')+label((x+364)/2,320,rr+' cm');
 }else{
  svg=disk(185,185,137,soft,ink,9)+repeat(6,i=>path(`M185 185l${130*Math.cos(i*Math.PI/3)} ${130*Math.sin(i*Math.PI/3)}`,muted,7))+
   disk(185,185,137*rr/re,accent,ink)+arrow(48,185,0,125,hot)+arrow(185+137*rr/re,185,0,-125,ink);
 }
 svg+=bar(424,22,282,315,soft,16)+label(565,62,tr('Effort force','القوة المبذولة'))+label(565,103,piece(effort,'N'),'num')+
  label(565,162,tr('Effort travel','مسافة القوة'))+label(565,201,piece(de,'cm'),'num')+label(565,259,tr('Load travel','مسافة المقاومة'))+label(565,299,lift+' cm','num');
 return {svg,title:tr('Trade force for distance','العلاقة بين القوة والمسافة'),
 meters:[[tr('Ideal ratio IMA','الفائدة المثالية IMA'),sig(ima)],[tr('Force ratio MA','الفائدة الميكانيكية MA'),sig(ma)],[tr('Pull Fₑ','القوة المبذولة Fₑ'),piece(effort,'N')]],
 eq:`IMA = ${n?'dₑ / dᵣ':'rₑ / rᵣ'} ≈ ${sig(ima)}     MA = Fᵣ / Fₑ ≈ ${sig(ma)}`,
 why:tr('Effort force × effort distance gives the input work. Friction increases this work.','شغل الدخل هو حاصل ضرب القوة المبذولة في مسافتها. يزيد الاحتكاك هذا الشغل.'),
 steps:[`dₑ = IMA × dᵣ ≈ ${piece(de,'cm')}`,`Fₑ = Fᵣ / MA ≈ ${piece(effort,'N')}`,`η = MA / IMA × 100% = ${100-loss}%`,`Wᵢₙ ≈ ${piece(effort*de/100,'J')}`,`Wₒᵤₜ ≈ ${piece(load*lift/100,'J')}`]};
}
function bike({gear,rim}){
 const ima=gear/rim,ma=.95*ima,force=155*ma,travel=14*ima,r=146*ima;
 const svg=disk(193,178,146,paper,ink,14)+repeat(18,i=>path(`M193 178l${139*Math.cos(i*Math.PI/9)} ${139*Math.sin(i*Math.PI/9)}`,muted,2))+
  disk(193,178,r,gold,ink,3)+disk(193,178,6,ink)+path(`M409 ${178-r}H193a${r} ${r} 0 0 0 0 ${2*r}H409`,ink,6,dash)+
  arrow(254,169-r,139,0,hot)+label(372,139-r,'155 N')+arrow(193,332,-135,0,accent)+
  bar(430,18,275,326,soft,16)+label(568,59,tr('Gear radius','نصف قطر الترس'))+label(568,98,gear.toFixed(2)+' cm','num')+
  label(568,161,tr('Chain travel','حركة السلسلة'))+label(568,206,piece(travel,'cm'),'num')+
  label(568,263,tr('Rim travel','حركة الحافة'))+label(568,304,'14.0 cm','num');
 return {svg,title:tr('Change the rear gear','غيّر الترس الخلفي'),meters:[[tr('Ideal ratio IMA','الفائدة المثالية IMA'),sig(ima)],[tr('Force ratio MA','الفائدة الميكانيكية MA'),sig(ma)],[tr('Rim force Fᵣ','قوة الحافة Fᵣ'),piece(force,'N')]],
 eq:`IMA = ${gear.toFixed(2)} / ${rim.toFixed(1)} ≈ ${sig(ima)}    MA = 0.950 × IMA ≈ ${sig(ma)}`,
 why:tr('A larger rear gear increases the force at the rim. The chain must travel farther.','يزيد الترس الخلفي الأكبر القوة عند الحافة ويجعل السلسلة تقطع مسافة أطول.'),
 steps:[`Fᵣ = 155 × MA ≈ ${piece(force,'N')}`,`dₑ = 14.0 × IMA ≈ ${piece(travel,'cm')}`]};
}


function buildModel({T,box,rod,group,ball,arrow,tr,mesh,mark,hit,zone},id,s){
 const steel=0x283e52,teal=0x048598,gold=0xf4ac33,silver=0xb8d1da,red=0xe8512f,wood=0xb36b32;
 const view={width:12.4,height:7.9,yaw:-.25,pitch:.18};
 const stationary=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function wheel(x,y,r,g,c=steel,z=0){
  rod(c,[x,y,z-.22],[x,y,z+.22],r,g);
  rod(silver,[x,y,z-.25],[x,y,z+.25],r*.35,g);
 }
 function crate(o,x,y,r){
  box(wood,[x,y,0],[r,r,r],o);
  for(const sign of [-1,1]){
   box(gold,[x+sign*r*.43,y,0],[.085,r*1.02,r*1.02],o);
   rod(gold,[x-r*.45,y+sign*r*.45,r*.5],[x+r*.45,y-sign*r*.45,r*.5],.055,o);
  }
 }
 if(id==='work'){
  const boat=s.kind==='boat',puck=s.kind==='puck',obj=group();
  box(boat?teal:steel,[0,-1.55,0],[9.4,.27,3.8]);
  if(boat){
   rod(wood,[0,-1.4,0],[0,-.55,0],.92,obj,1.5).scale.x*=1.6;
   box(silver,[0,-.21,0],[1.3,.68,1],obj);
   rod(steel,[0,.06,0],[0,.75,0],.06,obj);
  }else if(puck){
   rod(steel,[0,-1.41,0],[0,-1.07,0],.8,obj);
   box(wood,[-1.3,-1.24,0],[1,.3,.26],obj);
   rod(wood,[-1.74,-1.24,0],[-2.8,.45,0],.11,obj);
  }else{
   // Practice mass changes the size of the crate, never the applied work.
   const edge=1.9+.011*s.mass;
   crate(obj,0,-1.41+edge/2,edge);
  }
  const y=puck?-1:-.22,r=3.4*Math.sqrt(s.F/(puck?10:500)),x=r*Math.cos(s.a*deg),v=r*Math.sin(s.a*deg);
  const pt=[0,y,1.27];
  mark(obj,'object');
  hit('force',pt,[x,y+v,1.27],.24,obj);
  zone('force',[x,y+v,1.27],[.48,.48,.46],obj);
  hit('distance',[-3.45,-2.15,2.1],[3.45,-2.15,2.1],.25);
  // A floor strip shows the displacement. Its length tracks the input.
  const size=s.d/(puck?.4:boat?40:4);
  mark(box(teal,[-3.7+3.7*size,-1.398,1.62],[7.4*size,.04,.61]),'area');
  arrow(teal,pt,[x,y,1.12],.065,obj);
  arrow(gold,pt,[0,y+v,1.12],.065,obj);
  arrow(red,pt,[x,y+v,1.27],.075,obj);
  if(boat&&r)rod(steel,[0,0,0],[x,y+v,1.11],.035,obj);

  arrow(teal,[-3.45,-2.15,2.1],[3.45,-2.15,2.1],.06);

  return {...view,width:11,height:7,pitch:.32,hint:tr('Red shows the applied force. Teal is horizontal and gold is vertical. Motion is schematic.','الأحمر للقوة المؤثرة والأزرق المخضر للمركبة الأفقية والذهبي للرأسية. الحركة توضيحية.'),
   animate(t){const p=stationary||(puck&&resolveForce(s.F,s.a)<=0)?1:Math.min(t/2.4,1);obj.position.x=(p-1)*Math.min(1.9,s.d*(puck?10:1));return p<1}};
 }
 if(id==='power'){
  const loads=[];
  box(silver,[0,-2.95,0],[s.fork?12:5.5,.25,3]);
  for(const x of s.fork?[-3,3]:[0]){
   const rig=mark(group([x,0,0]),x>0?'second':'motor'),lift=mark(group([0,0,0],rig),'load');
   if(s.fork){
    box(gold,[-.75,-2.1,0],[2.65,1.07,1.52],rig);
    box(steel,[-1.04,-.52,0],[1.85,.14,1.65],rig);
    for(const z of [-.68,.68]){
     for(const u of [-1.6,.18])wheel(u,-2.36,.49,rig,steel,z);
     for(const u of [-1.77,-.24])box(steel,[u,-1,z],[.12,1.2,.1],rig);
     box(steel,[.66,-.06,z],[.22,5.45,.16],rig);
     box(teal,[1.58,0,z],[2,.13,.2],lift);
    }
    crate(lift,1.61,.82,1.46);

   }else{
    for(const u of [-1.68,1.68])box(steel,[u,.03,0],[.15,5.8,.65],rig);
    box(steel,[0,2.88,0],[3.52,.24,.83],rig);wheel(0,3.08,.46,rig);
    box(teal,[0,.89,0],[2.88,1.83,1.9],lift);
    for(const u of [-.61,.61])box(silver,[u,.82,.96],[1.13,1.52,.08],lift);
    hit('load',[2.13,0,.23],[2.13,1.7,.23],.23,lift);
    arrow(red,[2.13,0,.23],[2.13,1.7,.23],.08,lift);


   }
   const cable=s.fork?null:box(steel,[0,0,0],[.08,1,.08]);
   if(cable)mark(cable,'motor');
   loads.push({lift,cable,rate:x>0?2:1});
  }
  return {...view,width:s.fork?13.5:7,height:8.6,hint:tr('The lift animation uses compressed time. Compare the meters.','زمن الحركة مختصر للعرض. قارن القراءات.'),
   animate(t){
    for(const {lift,cable,rate} of loads){
     const y=-2.62+(stationary?1:Math.min(1,rate*t*5/s.t))*.28*s.h;
     lift.position.y=y;
     if(cable){cable.scale.y=3.08-(y+1.8);cable.position.y=3.08-cable.scale.y/2}
    }
    return !stationary&&t*5<s.t;
   }};
 }
 if(id==='machines'){
  if(s.n){
   const {lines,wheels,y}=ropeLayout(s.n,s.lift);
   const X=x=>(x-193)/42,Y=y=>(166-y)/42;
   box(steel,[0,3.37,0],[9.7,.3,.85]);
   for(const [x,v,r,top] of wheels){
    const u=X(x),h=Y(v);
    wheel(u,h,r/42,mark(group(),'rope'),teal);
    rod(steel,[u,h,.32],[u,top?3.35:Y(y+49),.32],.056);
    const arc=Array.from({length:33},(_,i)=>[u-r/42*Math.cos(i*Math.PI/32),h+(top?1:-1)*r/42*Math.sin(i*Math.PI/32),0]);
    for(let i=1;i<arc.length;i++)rod(gold,arc[i-1],arc[i],.05);
   }
   for(const [x,a,u,b] of lines){
    rod(gold,[X(x),Y(a),0],[X(u),Y(b),0],.05);
    hit('rope',[X(x),Y(a),0],[X(u),Y(b),0],.19);
   }
   if(s.n===1)rod(gold,[0,Y(y),0],[0,Y(y+49),0],.05);
   box(steel,[0,Y(y+49),.14],[s.n===1?.44:6.3,.16,.6]);
   mark(box(teal,[0,Y(y+76),0],[1.35+s.load/580,1.16,1.2]),'load');
   const [x,,,b]=lines.at(-1);
   hit('rope',[X(x),Y(b),0],[X(x),Y(b)-1,0]);
   arrow(red,[X(x),Y(b),0],[X(x),Y(b)-.68-s.loss/80,0],.074);
  }else if(s.lever){
   const x=8*s.re/(s.re+s.rr)-4;
   rod(steel,[x,-1.86,0],[x,0,0],1.23,undefined,.055);
   box(wood,[0,.18,0],[8.46,.36,1]);crate(mark(group(),'load'),4,1.04,1.36);
   zone('effort',[(x-4)/2,.18,0],[x+4,.68,1.18]);
   zone('resist',[(x+4)/2,.18,0],[4-x,.68,1.18]);
   hit('effort',[-4,2.8,0],[-4,.38,0]);hit('resist',[4,.45,1],[4,2.82,1]);
   arrow(red,[-4,2.8,0],[-4,.38,0],.085);arrow(teal,[4,.45,1],[4,2.82,1],.085);

  }else{
   mark(mesh(new T.TorusGeometry(2.72,.18,12,64),steel),'effort');
   hit('load',[-2.9,0,0],[-2.9,-2.17,0],.23);
   for(let a=0;a<6;a++)rod(teal,[0,0,0],[2.68*Math.cos(a*Math.PI/3),2.68*Math.sin(a*Math.PI/3),0],.087);
   mark(rod(gold,[0,0,-1],[0,0,1.3],2.72*s.rr/s.re),'resist');
   arrow(red,[-2.9,0,0],[-2.9,-2.17,0],.078);
  }
  return {...view,width:s.wheel?7:10.8,height:s.n?9.1:7};
 }
 const radius=3*s.gear/s.rim;
 mark(mesh(new T.TorusGeometry(3,.19,14,72),steel,[-1,0,0]),'wheel');
 const hub=mark(group(),'gear'),spokes=mark(group([-1,0,0]),'wheel');
 hit('chain',[1.4,radius+.28,.4],[4.44,radius+.28,.4],.2);
 for(const sign of [-1,1])hit('chain',[-1+radius,sign*radius,.34],[4.46,sign*radius,.34],.18);
 for(let i=0;i<20;i++)rod(silver,[0,0,0],[3*Math.cos(i*Math.PI/10),3*Math.sin(i*Math.PI/10),0],.032,spokes);
 wheel(-1,0,radius,hub,gold,.32);
 for(let k=0;k<2;k++)for(let j=0;j<27;j++){
  const y=(k?1:-1)*radius;
  rod(j%2?steel:silver,[-1+j*.21,y,.34],[-.79+j*.21,y,.34],.068);
 }
 for(let i=0;i<15;i++)ball(steel,[-1-radius*Math.sin(i*Math.PI/14),radius*Math.cos(i*Math.PI/14),.34],.069);
 arrow(red,[1.4,radius+.28,.4],[4.44,radius+.28,.4],.06);

 return {...view,width:10.4,height:7.7,animate(t){if(!stationary)spokes.rotation.z=-t*.65}};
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


function cardLabel(key,p,name){return p.key==='second'?tr('Time for B','زمن B'):name}
function cardValue(key,s,input,p){
 return p.key==='second'?fmt(s.t/2)+' s':input.getAttribute('aria-valuetext');
}
function valueText(key,s,input){return s[key].toFixed(+input.dataset.dp)+' '+input.dataset.unit}
function machineValues(s){
 const fx=resolveForce(s.F,s.a),W=fx*s.d,ima=s.n||s.re/s.rr,ma=ima*(1-s.loss/100);
 const ratio=s.gear/s.rim;
 return {fx,W,acc:fx/s.mass,power:s.F*s.h/s.t,ima,ma,effort:s.load/ma,
  ratio,bikeMA:.95*ratio,force:155*.95*ratio,travel:14*ratio};
}
function partList(id,s){
 const v=machineValues(s);
 if(id==='work')return [
  part('object',s.kind==='puck'?tr('Puck','القرص'):s.kind==='boat'?tr('Boat','القارب'):tr('Crate · m','الصندوق · m'),
   s.kind==='crate'?tr('Mass tells how hard it is to speed up the crate. Ignore friction here.','كلما زادت الكتلة صعب تسريع الصندوق. نهمل الاحتكاك هنا.'):tr('Only the pull along the path does work.','تبذل مركبة القوة على طول المسار شغلًا.'),
   s.kind==='crate'?['mass']:['F'],s.kind==='crate'?'aₓ = '+signed(v.acc)+' m/s²':'Fₓ = '+signed(v.fx)+' N'),
  part('force',tr('Force · F','القوة · F'),tr('A force is a push or pull. The angle is measured from the direction of travel.','القوة دفع أو سحب. نقيس الزاوية من اتجاه الحركة.'),['F','a'],'Fₓ = '+signed(v.fx)+' N'),
  part('distance',tr('Distance · d','المسافة · d'),tr('This is how far the object moves in a straight line.','هذه هي المسافة التي يقطعها الجسم في خط مستقيم.'),['d']),
  part('area',tr('Work · W','الشغل · W'),tab.endsWith('3d')?tr('The strip shows how far the force acts. Work transfers energy.','يبيّن الشريط المسافة التي تؤثر خلالها القوة. ينقل الشغل الطاقة.'):tr('Work transfers energy. Area below the zero line counts as negative work.','ينقل الشغل الطاقة. المساحة تحت خط الصفر تمثل شغلًا سالبًا.'),['d'],'W = '+signed(v.W)+' J')
 ];
 if(id==='power')return [
  part('motor',s.fork?tr('Forklift A','الرافعة A'):tr('Motor · P','المحرك · P'),tr('Power is the work done each second.','القدرة هي الشغل المبذول في كل ثانية.'),['t'],'P = '+piece(v.power/1000,'kW')),
  ...(s.fork?[part('second',tr('Forklift B','الرافعة B'),tr('B takes half the time of A for the same work.','تستغرق B نصف زمن A لإنجاز الشغل نفسه.'),['t'],'Pᵦ = '+piece(2*v.power/1000,'kW'))]:[]),
  part('load',tr('Lift · h','الرفع · h'),tr('The upward force lifts the load through height h.','ترفع القوة الرأسية الحمل مسافة رأسية h.'),['h','F'],'W = '+piece(s.F*s.h/1000,'kJ'))
 ];
 if(id==='machines'){
  const force='Fₑ = '+piece(v.effort,'N');
  const arms=s.lever?[tr('Effort arm','ذراع القوة'),tr('Load arm','ذراع المقاومة')]:[tr('Wheel','العجلة'),tr('Axle','المحور')];
  return [
   ...(s.n?[part('rope',tr('Rope · Fₑ','الحبل · Fₑ'),tr('Effort is the pull you apply. Resistance is the force of the load.','القوة المبذولة هي سحبك للحبل. المقاومة هي قوة الحمل.'),s.n>2?['load','n']:['load','loss'],force)]:
    [part('effort',arms[0],tr('The effort acts this far from the turning point.','هذه مسافة تأثير القوة المبذولة عن محور الدوران.'),['re'],force),
     part('resist',arms[1],tr('The load acts this far from the turning point.','هذه مسافة تأثير المقاومة عن محور الدوران.'),['rr'],'IMA = '+sig(v.ima))]),
   part('load',tr('Load · Fᵣ','الحمل · Fᵣ'),tr('The load resists your pull. Lift it farther to do more work.','يقاوم الحمل سحبك. ارفعه مسافة أكبر لتبذل شغلًا أكبر.'),['load','lift'],'dₑ = '+piece(v.ima*s.lift,'cm'))
  ];
 }
 return [
  part('gear',tr('Gear','الترس'),tr('The chain turns this small toothed wheel.','تدير السلسلة هذه العجلة المسننة الصغيرة.'),['gear'],'IMA = '+sig(v.ratio)),
  part('wheel',tr('Wheel','العجلة'),tr('The radius runs from the centre to the rim.','يمتد نصف القطر من المركز إلى الحافة.'),['rim'],'Fᵣ = '+piece(v.force,'N')),
  part('chain',tr('Chain','السلسلة'),tr('The chain pulls the gear as the wheel turns.','تسحب السلسلة الترس أثناء دوران العجلة.'),['gear'],'dₑ = '+piece(v.travel,'cm'))
 ];
}
function tip(id,s){
 if(id==='work')return tr('Tap the red arrow to change the push.','اضغط على السهم الأحمر لتغيّر القوة.');
 if(id==='power')return s.fork?tr('Tap a forklift to change the time.','اضغط على رافعة لتغيير الزمن.'):tr('Tap the motor to change the lift time.','اضغط على المحرك لتغيير زمن الرفع.');
 if(id==='machines')return s.n?tr('Tap the rope to change the load.','اضغط على الحبل لتغيير الحمل.'):tr('Tap either side to change its length.','اضغط على أي جانب لتغيير طوله.');
 return tr('Tap the gear or the wheel to resize it.','اضغط على الترس أو العجلة لتغيير الحجم.');
}
function glossary(id,s){
 if(id==='work')return tr('F = push or pull · θ = angle · Fₓ = force along motion · d = distance · W = work (J)','F القوة · θ الزاوية · Fₓ القوة في اتجاه الحركة · d المسافة · W الشغل بالجول')+
  (s.kind==='crate'?tr(' · m = mass · aₓ = change in velocity per second',' · m الكتلة · aₓ التسارع الأفقي'):tr(' · Fᵧ = vertical force · v = speed',' · Fᵧ القوة الرأسية · v السرعة'));
 if(id==='power')return tr('F = lifting force · h = height · W = work · t = time · P = work each second (watts) · v = speed','F قوة الرفع · h الارتفاع · W الشغل · t الزمن · P الشغل في كل ثانية بالواط · v السرعة');
 return tr('Fₑ = effort · Fᵣ = load force · dₑ, dᵣ = distances they move · MA = force ratio (Fᵣ/Fₑ) · IMA = ideal ratio (dₑ/dᵣ)',
 'Fₑ القوة المبذولة · Fᵣ المقاومة · dₑ وdᵣ مسافتا حركتهما · MA الفائدة الميكانيكية (نسبة القوتين) · IMA الفائدة المثالية (نسبة المسافتين)')+
 (!s.n?tr(' · rₑ, rᵣ = distances from the axis',' · rₑ وrᵣ البعدان عن المحور'):'');
}
function targets(id,s){
 if(id==='work'){
  const r=160*Math.sqrt(s.F/(s.kind==='puck'?10:500));
  return {frames:[[0,0,380,360],[373,0,345,360]],hits:
   hitBox('object',110,128,160,119)+hitLine('force',190,181,190+r*Math.cos(s.a*deg),181-r*Math.sin(s.a*deg),46)+
   hitBox('distance',32,252,315,90)+hitBox('area',396,50,294,230)};
 }
 if(id==='power'){
  const y=252-s.h*17;
  return {frames:s.fork?[[40,0,265,360],[395,0,265,360]]:[[28,0,270,360]],
   hits:hitBox('motor',75,16,185,300)+(s.fork?hitBox('second',428,15,185,300):'')+
    (s.fork?[166,523]:[166]).map(x=>hitBox('load',x-48,y-16,96,70)+hitBox('load',x+74,36,45,242)).join('')};
 }
 if(id==='machines'){
  let hits='';
  if(s.n){
   const {lines,y,wheels}=ropeLayout(s.n,s.lift);
   hits=lines.map(([x,a,u,b])=>hitLine('rope',x,a,u,b)).join('')+wheels.map(([x,v,r])=>hitDisc('rope',x,v,r+8)).join('')+
    hitBox('load',138,y+48,110,58);
  }else if(s.lever){
   const x=32+332*s.re/(s.re+s.rr);
   hits=hitBox('effort',12,43,x-12,165)+hitBox('resist',x,48,392-x,160)+hitBox('load',335,45,56,104);
  }else hits=hitDisc('effort',185,185,147)+hitDisc('resist',185,185,Math.max(24,137*s.rr/s.re))+hitBox('load',15,158,62,174);
  return {frames:[[0,0,420,360]],hits};
 }
 const r=146*s.gear/s.rim;
 return {frames:[[0,0,420,360]],hits:hitDisc('wheel',193,178,157)+hitBox('chain',195,129-r,217,72+2*r)+hitDisc('gear',193,178,Math.max(25,r))};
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


const GEN=[
 ()=>{const F=pick([125,255,100]),a=pick([25,30,60]),d=pick([2,3,5]);
 return numeric(bi(`A ${F} N force acts at ${a}° over ${d} m. Find its work to the nearest joule.`,`تؤثر قوة ${F} N بزاوية ${a}° مع إزاحة ${d} m. احسب الشغل لأقرب جول.`),[F*d*Math.cos(a*deg),F*d*Math.sin(a*deg),F*d,-F*d*Math.cos(a*deg)].map(Math.round),'J','W = Fd cos θ')},
 ()=>{const F=pick([20,40,60]),cm=pick([25,50,75]);
 return numeric(bi(`A horizontal F–d line stays at ${F} N from 0 to ${cm} cm. Find the area in joules.`,`يمثل الرسم قوة ثابتة ${F} N من الصفر إلى ${cm} cm. احسب المساحة بالجول.`),[F*cm/100,F*cm,F*cm/200,F*100/cm],'J','W = F × (d in cm / 100)')},
 ()=>{const m=pick([105,125,200]),v=pick([2,4,6]),W=.5*m/1000*v**2;
 return numeric(bi(`A ${m} g puck starts at rest and reaches ${v} m/s. Find the net work.`,`انطلق قرص كتلته ${m} g من السكون وبلغت سرعته ${v} m/s. احسب الشغل الكلي.`),[W,W*1000,2*W,W/v],'J','Wnet = ΔKE = ½(m / 1000)v²   ·   m in g')},
 ()=>{const t=pick([10,15,20]),w=108;
 return numeric(bi(`An elevator motor does ${w} kJ in ${t} s. Find average power.`,`يبذل محرك مصعد شغلًا ${w} kJ في ${t} s. احسب متوسط القدرة.`),[w/t,w*t,t/w,1000*w/t],'kW','P = W / t')},
 ()=>{const F=pick([200,400,600]),v=pick([2,3,4]);return numeric(bi(`Lift with ${F} N at ${v} m/s upward. Find power.`,`ترفع قوة ${F} N حملًا بسرعة ${v} m/s إلى أعلى. احسب القدرة.`),[F*v,F/v,F,v/F],'W','P = Fv')},
 ()=>{const k=pick([2,3,4]),f=pick([50,100,125]);return numeric(bi(`Effort is ${f} N. Load is ${k*f} N. Find MA.`,`القوة المبذولة ${f} N والمقاومة ${k*f} N. احسب الفائدة الآلية.`),[k,1/k,k*f-f,k*f+f],'','MA = Fᵣ / Fₑ')},
 ()=>{const d=pick([20,30,40]);return numeric(bi(`Pull ${d} cm to raise a load 5 cm. Find IMA.`,`اسحب الحبل ${d} cm لرفع حمل 5 cm. ما الفائدة الآلية المثالية؟`),[d/5,5/d,d-5,d*5],'','IMA = dₑ / dᵣ')},
 ()=>{const ma=pick([2,3,4]);return numeric(bi(`MA is ${ma}. IMA is 5. Find efficiency.`,`الفائدة الآلية ${ma} والمثالية 5. احسب الكفاءة.`),[20*ma,500/ma,ma/5,ma*5],'%','η = MA / IMA × 100%')},
 ()=>{const n=pick([1,2,4,6]);return numeric(bi(`Lift a 600 N load with ${600/n} N using ideal pulleys. How many strands support it?`,`تُرفع مقاومة 600 N بقوة ${600/n} N ببكرات مثالية. كم جزءًا من الحبل يحمل الثقل؟`),[n,...[1,2,4,6].filter(x=>x!==n)],'','n = Fᵣ / Fₑ')},
 ()=>{const r=pick([4,6,8]);return numeric(bi(`A rear gear radius is ${r} cm. The wheel radius is 35.6 cm. Find IMA to three decimal places.`,`نصف قطر الترس ${r} cm ونصف قطر العجلة 35.6 cm. احسب الفائدة المثالية لثلاث منازل عشرية.`),[r/35.6,35.6/r,.95*r/35.6,r*35.6],'','IMA = rₑ / rᵣ')}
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
 const title=tr('Work, Power and Machines','الشغل والقدرة والآلات');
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
 const key='machines:view',stage=$('.screens');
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
