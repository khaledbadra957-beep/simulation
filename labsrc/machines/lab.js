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
 bike:bi("Bicycle","الدراجة"),
 chal:bi("Challenge","تحدٍّ")
};
const related=()=>`<a href="roller-coaster-lab.html">${tr('Roller Coaster Energy','طاقة الأفعوانية')} ↗</a>`;
// Inspire Grade 10, Module 10, lessons 1 and 4.
// OWN NUMBERS: exploration ranges, comparison settings and quiz variations.
const scenes={
 work:{
  modes:true,
  presets:[['Crate','الصندوق',{kind:'crate',F:125,a:25,d:1}],['1 · Puck','١ · القرص',{kind:'puck',F:4.5,a:0,d:.15}],['2 · Boat','٢ · القارب',{kind:'boat',F:255,a:25,d:30}]],
  fields:s=>[
   s.kind==='puck'?['F','Force','القوة',0,10,.05,'N',2]:['F','Force','القوة',0,500,1,'N'],
   ['a','Force angle','زاوية القوة',0,180,.5,'°',1],
   s.kind==='puck'?['d','Distance','المسافة',.005,.4,.005,'m',3]:['d','Distance','المسافة',.1,s.kind==='crate'?4:40,.1,'m',1]],
  tip:s=>s.kind==='puck'?tr('Example 1. A 105 g puck starts at rest. With no friction, the net work equals the change in kinetic energy.','مثال ١. يبدأ قرص كتلته 105 g من السكون. في غياب الاحتكاك يساوي الشغل الكلي التغير في الطاقة الحركية.'):s.kind==='boat'?tr('Example 2. A sailor pulls the boat with a rope. Only the component along the displacement does work.','مثال ٢. يسحب بحّار القارب بحبل. تبذل مركبة الشد الموازية للإزاحة شغلًا.'):tr('Compare 25°, 90° and 150°. A force against the displacement does negative work.','قارن بين الزوايا 25° و90° و150°. تبذل القوة المعاكسة للإزاحة شغلًا سالبًا.'),
  render:work
 },
 power:{
  presets:[['3 · Elevator','٣ · المصعد',{F:12000,h:9,t:15}],['Forklifts','الرافعتان',{fork:true,F:12000,h:9,t:15}]],
  fields:()=>[['F','Upward force','القوة الرأسية',1000,20000,100,'N'],['h','Height','الارتفاع',1,12,.25,'m',2],['t','Lift time','زمن الرفع',2,30,.5,'s',1]],
  tip:s=>s.fork?tr('Both forklifts lift the same load to the same height. B takes half the time. Compare the power.','ترفع الرافعتان الحمل نفسه إلى الارتفاع نفسه. تستغرق الثانية نصف الزمن. قارن القدرتين.'):tr('Example 3. The motor lifts the elevator at constant speed. Halve the time and compare the work and power.','مثال ٣. يرفع المحرك المصعد بسرعة ثابتة. اخفض الزمن إلى النصف وقارن الشغل والقدرة.'),
  render:power
 },
 machines:{
  modes:true,
  presets:[['Fixed','ثابتة',{n:1}],['Movable','متحركة',{n:2}],['System','مجموعة',{n:4}],['Lever','رافعة',{lever:true,re:60,rr:20}],['Wheel','عجلة',{wheel:true,re:30,rr:5}]].map(([en,ar,s])=>[en,ar,{...s,load:400,lift:10,loss:0}]),
  fields:s=>[
   ...(s.n>2?[['n','Supporting strands','الأجزاء الحاملة',4,8,2,'']]:s.n?[]:[['re',s.lever?'Effort arm':'Wheel radius',s.lever?'ذراع القوة':'نصف قطر العجلة',15,80,1,'cm'],['rr',s.lever?'Load arm':'Axle radius',s.lever?'ذراع المقاومة':'نصف قطر المحور',5,s.lever?60:14,1,'cm']]),
   ['load','Load force','قوة المقاومة',50,800,10,'N'],['lift','Load travel','مسافة المقاومة',1,20,1,'cm'],['loss','Friction loss','الفقد بالاحتكاك',0,60,1,'%']],
  tip:s=>s.lever?tr('A lever trades force for distance. Compare the two arms. Distances follow the arcs.','تبادل الرافعة بين القوة والمسافة. قارن الذراعين. تُقاس المسافات على القوسين.'):s.wheel?tr('A steering wheel turns an axle. Six simple machines are the lever, pulley, wheel and axle, inclined plane, wedge and screw.','تدير عجلة القيادة محورًا. الآلات البسيطة الست هي الرافعة والبكرة والعجلة والمحور والمستوى المائل والإسفين والبرغي.'):tr('Count the strands supporting the load. A fixed pulley alone changes the direction. Add friction and compare the required effort.','عدّ أجزاء الحبل الحاملة للثقل. تغيّر البكرة الثابتة وحدها اتجاه القوة. أضف احتكاكًا وقارن القوة المطلوبة.'),
  render:machines
 },
 bike:{
  presets:[['7 · Bicycle','٧ · الدراجة',{gear:4}],['Double gear radius','ضاعف نصف قطر الترس',{gear:8}]],
  fields:()=>[['gear','Rear gear radius','نصف قطر الترس الخلفي',2,12,.25,'cm',2]],
  tip:()=>tr('Example 7. The wheel radius is 35.6 cm. A 155 N chain pull moves the rim 14.0 cm at 95.0% efficiency. Change the rear gear.','مثال ٧. نصف قطر العجلة 35.6 cm. تشدّ السلسلة بقوة 155 N فتتحرك الحافة 14.0 cm بكفاءة 95.0%. غيّر الترس الخلفي.'),
  render:bike
 }
};
const piece=(n,u)=>sig(Math.abs(n))+' '+u;
const signed=n=>(n<0?'−':'')+sig(Math.abs(n));
const resolveForce=(F,a)=>Math.abs(a-90)<1e-8?0:F*Math.cos(a*deg);
function work({F,a,d,kind}){
 const fx=resolveForce(F,a),fy=a===180?0:F*Math.sin(a*deg),W=fx*d,puck=kind==='puck';
 const draw=F/(puck?10:500),u=160*Math.sqrt(draw)*Math.cos(a*deg),v=-160*Math.sqrt(draw)*Math.sin(a*deg);
 const h=100*fx/(puck?10:500),w=240*d/(puck?.4:kind==='crate'?4:40);
 const object=puck?bar(125,204,130,42,ink,20):kind==='boat'?'<path fill="var(--accent)" d="M60 182H320L260 245H115Z"/>'+bar(140,142,82,40,muted):
  bar(126,128,128,117,gold)+path('M135 137L245 236M135 236L245 137',paper,6);
 const svg=object+path('M25 247H355',muted,5)+arrow(53,280,265,0,ink)+label(180,324,d+' m')+
  path(`M190 181h${u}v${v}`,muted,3,dash)+arrow(190,181,u,0,accent)+arrow(190,181,0,v,gold)+arrow(190,181,u,v,hot)+
  label(536,34,tr('Force along motion','القوة الموازية للحركة'))+
  bar(408,166-Math.max(0,h),w,Math.abs(h),soft,0)+path('M408 62V278M408 166H682',muted,2)+
  path(`M408 ${166-h}h${w}v${h}`,accent,4)+label(552,h>0?214:115,signed(fx)+' N','num')+label(408+w,284,fmt(d,3),'small')+label(536,316,tr('Distance (m)','المسافة (m)'))+
  label(538,345,'W = '+signed(W)+' J','num');
 const steps=[`Fₓ = ${F} cos(${a}°) ≈ ${signed(fx)} N`,`Fᵧ = ${F} sin(${a}°) ≈ ${sig(fy)} N`,`W = Fₓ d ≈ ${signed(W)} J`];
 if(puck&&W>=0)steps.push('105 g = 0.105 kg','Wnet = ΔKE = ½mv²',`v = √(2W / m) ≈ ${piece(Math.sqrt(2*W/.105),'m/s')}`);
 const why=puck?(W>=0?tr('From rest, the final speed is ','من السكون، السرعة النهائية ')+isolate(steps.at(-1).split('≈ ')[1]):tr('This force alone cannot start a resting puck in the chosen direction.','لا تستطيع هذه القوة وحدها تحريك القرص من السكون في الاتجاه المحدد.')):tr('The signed area under the force line equals the work.','المساحة الجبرية تحت منحنى القوة تساوي الشغل.');
 return {svg,title:tr('Which part of the force does work?','أي مركبة للقوة تبذل شغلًا؟'),meters:[['Fₓ',signed(fx)+' N'],['Fᵧ',piece(fy,'N')],[tr('Work','الشغل'),signed(W)+' J']],eq:`W = Fd cos θ = ${F} × ${d} × cos(${a}°) ≈ ${signed(W)} J`,why,steps};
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
 meters:[[tr('Work','الشغل'),piece(W/1000,'kJ')],[fork?'Pₐ':tr('Speed','السرعة'),fork?piece(P/1000,'kW'):piece(v,'m/s')],[fork?'Pᵦ':tr('Power','القدرة'),piece((fork?2:1)*P/1000,'kW')]],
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
   arrow(lines.at(-1)[0],lines.at(-1)[3],0,44,hot);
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
 meters:[['IMA',sig(ima)],['MA',sig(ma)],[tr('Efficiency','الكفاءة'),(100-loss)+'%']],
 eq:`IMA = ${n?'dₑ / dᵣ':'rₑ / rᵣ'} ≈ ${sig(ima)}     MA = Fᵣ / Fₑ ≈ ${sig(ma)}`,
 why:tr('Effort force × effort distance gives the input work. Friction increases this work.','شغل الدخل هو حاصل ضرب القوة المبذولة في مسافتها. يزيد الاحتكاك هذا الشغل.'),
 steps:[`dₑ = IMA × dᵣ ≈ ${piece(de,'cm')}`,`Fₑ = Fᵣ / MA ≈ ${piece(effort,'N')}`,`η = MA / IMA × 100% = ${100-loss}%`,`Wᵢₙ ≈ ${piece(effort*de/100,'J')}`,`Wₒᵤₜ ≈ ${piece(load*lift/100,'J')}`]};
}
function bike({gear}){
 const ima=gear/35.6,ma=.95*ima,force=155*ma,travel=14*ima,r=146*ima;
 const svg=disk(193,178,146,paper,ink,14)+repeat(18,i=>path(`M193 178l${139*Math.cos(i*Math.PI/9)} ${139*Math.sin(i*Math.PI/9)}`,muted,2))+
  disk(193,178,r,gold,ink,3)+disk(193,178,6,ink)+path(`M409 ${178-r}H193a${r} ${r} 0 0 0 0 ${2*r}H409`,ink,6,dash)+
  arrow(254,169-r,139,0,hot)+label(351,140-r,'155 N')+arrow(193,332,-135,0,accent)+
  bar(430,18,275,326,soft,16)+label(568,59,tr('Gear radius','نصف قطر الترس'))+label(568,98,gear.toFixed(2)+' cm','num')+
  label(568,161,tr('Chain travel','حركة السلسلة'))+label(568,206,piece(travel,'cm'),'num')+
  label(568,263,tr('Rim travel','حركة الحافة'))+label(568,304,'14.0 cm','num');
 return {svg,title:tr('Change the rear gear','غيّر الترس الخلفي'),meters:[['IMA',sig(ima)],['MA',sig(ma)],[tr('Rim force','قوة الحافة'),piece(force,'N')]],
 eq:`IMA = ${gear.toFixed(2)} / 35.6 ≈ ${sig(ima)}    MA = 0.950 × IMA ≈ ${sig(ma)}`,
 why:tr('A larger rear gear increases the force at the rim. The chain must travel farther.','يزيد الترس الخلفي الأكبر القوة عند الحافة ويجعل السلسلة تقطع مسافة أطول.'),
 steps:[`Fᵣ = 155 × MA ≈ ${piece(force,'N')}`,`dₑ = 14.0 × IMA ≈ ${piece(travel,'cm')}`]};
}


function buildModel({T,box,rod,group,ball,tag,arrow,tr,mesh},id,s){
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
  box(boat?teal:silver,[0,-1.55,0],[10.6,.27,4]);
  if(boat){
   rod(wood,[0,-1.4,0],[0,-.55,0],.92,obj,1.5).scale.x*=1.6;
   box(silver,[0,-.21,0],[1.3,.68,1],obj);
   rod(steel,[0,.06,0],[0,.75,0],.06,obj);
  }else if(puck){
   rod(steel,[0,-1.41,0],[0,-1.07,0],.8,obj);
   box(wood,[-1.3,-1.24,0],[1,.3,.26],obj);
   rod(wood,[-1.74,-1.24,0],[-2.8,.45,0],.11,obj);
  }else crate(obj,0,-.47,1.86);
  const y=puck?-1:-.22,r=3.4*Math.sqrt(s.F/(puck?10:500)),x=r*Math.cos(s.a*deg),v=r*Math.sin(s.a*deg);
  const pt=[0,y,1.12];
  arrow(teal,pt,[x,y,1.12],.065,obj);
  arrow(gold,pt,[0,y+v,1.12],.065,obj);
  arrow(red,pt,[x,y+v,1.12],.075,obj);
  if(boat&&r)rod(steel,[0,0,0],[x,y+v,1.11],.035,obj);
  tag(s.F+' N',[x,y+v+.43,1.18],.52,obj);
  arrow(steel,[-3.7,-1.98,1],[3.7,-1.98,1],.06);
  tag(s.d+' m',[0,-2.48,1]);
  return {...view,width:12.5,height:9,graph:'316 37 304 312',hint:tr('Red shows the applied force. Teal is horizontal and gold is vertical. Motion is schematic.','الأحمر للقوة المؤثرة والأزرق المخضر للمركبة الأفقية والذهبي للرأسية. الحركة توضيحية.'),
   animate(t){const p=stationary||(puck&&resolveForce(s.F,s.a)<=0)?1:Math.min(t/2.4,1);obj.position.x=(p-1)*Math.min(1.9,s.d*(puck?10:1));return p<1}};
 }
 if(id==='power'){
  const loads=[];
  box(silver,[0,-2.95,0],[12,.25,3]);
  for(const x of s.fork?[-3,3]:[0]){
   const rig=group([x,0,0]),lift=group([0,0,0],rig);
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
    tag((x<0?'A  ':'B  ')+piece(s.F*s.h/s.t*(x<0?1:2)/1000,'kW'),[0,3.18,0],.59,rig);
   }else{
    for(const u of [-1.68,1.68])box(steel,[u,.03,0],[.15,5.8,.65],rig);
    box(steel,[0,2.88,0],[3.52,.24,.83],rig);wheel(0,3.08,.46,rig);
    box(teal,[0,.89,0],[2.88,1.83,1.9],lift);
    for(const u of [-.61,.61])box(silver,[u,.82,.96],[1.13,1.52,.08],lift);
    arrow(red,[2.13,0,.23],[2.13,1.7,.23],.08,lift);
    tag(piece(s.F*s.h/s.t/1000,'kW'),[-3.32,.7,0],.63);
    tag(s.h.toFixed(2)+' m',[3.72,0,0],.62);
   }
   const cable=s.fork?null:box(steel,[0,0,0],[.08,1,.08]);
   loads.push({lift,cable,rate:x>0?2:1});
  }
  return {...view,width:13.5,height:8.6,hint:tr('The lift animation uses compressed time. Compare the meters.','زمن الحركة مختصر للعرض. قارن القراءات.'),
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
    wheel(u,h,r/42,undefined,teal);
    rod(steel,[u,h,.32],[u,top?3.35:Y(y+49),.32],.056);
    const arc=Array.from({length:33},(_,i)=>[u-r/42*Math.cos(i*Math.PI/32),h+(top?1:-1)*r/42*Math.sin(i*Math.PI/32),0]);
    for(let i=1;i<arc.length;i++)rod(gold,arc[i-1],arc[i],.05);
   }
   for(const [x,a,u,b] of lines)rod(gold,[X(x),Y(a),0],[X(u),Y(b),0],.05);
   if(s.n===1)rod(gold,[0,Y(y),0],[0,Y(y+49),0],.05);
   box(steel,[0,Y(y+49),.14],[s.n===1?.44:6.3,.16,.6]);
   box(teal,[0,Y(y+76),0],[2.05,1.16,1.2]);tag(s.load+' N',[0,Y(y+76),.69]);
   const [x,,,b]=lines.at(-1);
   arrow(red,[X(x),Y(b),0],[X(x),Y(b)-1,0],.074);
  }else if(s.lever){
   const x=8*s.re/(s.re+s.rr)-4;
   rod(steel,[x,-1.86,0],[x,0,0],1.23,undefined,.055);
   box(wood,[0,.18,0],[8.46,.36,1]);crate(group(),4,1.04,1.36);
   arrow(red,[-4,2.8,0],[-4,.38,0],.085);arrow(teal,[4,.45,1],[4,2.82,1],.085);
   tag(s.re+' cm',[(x-4)/2,-1,1]);tag(s.rr+' cm',[(x+4)/2,-1,1]);
  }else{
   mesh(new T.TorusGeometry(2.72,.18,12,64),steel);
   for(let a=0;a<6;a++)rod(teal,[0,0,0],[2.68*Math.cos(a*Math.PI/3),2.68*Math.sin(a*Math.PI/3),0],.087);
   rod(gold,[0,0,-1],[0,0,1.3],2.72*s.rr/s.re);
   arrow(red,[-2.9,0,0],[-2.9,-2.17,0],.078);
  }
  return {...view,width:11.8,height:9.5,graph:'364 38 256 310'};
 }
 const radius=3*s.gear/35.6;
 mesh(new T.TorusGeometry(3,.19,14,72),steel,[-1,0,0]);
 for(let i=0;i<20;i++)rod(silver,[-1,0,0],[3*Math.cos(i*Math.PI/10)-1,3*Math.sin(i*Math.PI/10),0],.032);
 wheel(-1,0,radius,undefined,gold,.32);
 for(let k=0;k<2;k++)for(let j=0;j<27;j++){
  const y=(k?1:-1)*radius;
  rod(j%2?steel:silver,[-1+j*.21,y,.34],[-.79+j*.21,y,.34],.068);
 }
 for(let i=0;i<15;i++)ball(steel,[-1-radius*Math.sin(i*Math.PI/14),radius*Math.cos(i*Math.PI/14),.34],.069);
 arrow(red,[1.4,radius+.28,.4],[4.44,radius+.28,.4],.06);
 tag('155 N',[3.3,radius+.77,.4]);tag(piece(14*s.gear/35.6,'cm'),[3.4,-radius-.6,.4]);
 return {...view,width:11.7,height:8.4,graph:'360 38 260 310'};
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
