/* Inspire Physics, Module 23. Illustrative settings are kept separate
   from the supplied examples. Particle counts are schematic. */
const siliconDrop=.70, bookResistance=470;
const ledDrop=2, beta=100, lampLimit=6;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const pair=(en,ar)=>({en,ar});
let lang='en';
try{if(localStorage.getItem('site-lang')==='ar')lang='ar';}catch{}
const tr=(en,ar)=>lang==='ar'?ar:en;
const names={
 bands:pair('Bands','النطاقات'),doping:pair('Doping','التطعيم'),
 diode:pair('Diode','الصمام الثنائي'),transistor:pair('Transistor','الترانزستور'),chal:pair('Challenge','التحدّي')
};
const fmt=(n,d=2)=>String(+n.toFixed(d)).replace('-','−');
const isolate=s=>'\u2066'+s+'\u2069';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function scene(stage,en,ar,caption,arabic,set={}){
 return {label:pair(en,ar),caption:pair(caption,arabic),set:{stage,...set},play:true,act:'prepare'};
}
const slider=(id,en,ar,min,max,step,value,display)=>({id,label:pair(en,ar),min,max,step,value,fmt:display});

const example=()=>tr('Example values','قيم توضيحية');
const scale=n=>n===0?tr('None','لا يوجد'):n<=30?tr('Small','صغير'):n<=65?tr('Medium','متوسط'):tr('Large','كبير');
const specs={
 bands:{
  params:[
   slider('gap','Energy gap','فجوة الطاقة',0,100,1,25,scale),
   slider('heat','Heating','التسخين',0,100,1,60,n=>n<33?tr('Low','منخفض'):n<67?tr('Medium','متوسط'):tr('High','مرتفع'))
  ],
  beats:[
   scene(0,'Compare gaps','قارن الفجوات','Atomic levels split into bands. Narrow the gap. Heat lifts electrons more easily.','تنقسم مستويات طاقة الذرات إلى نطاقات. ضيّق الفجوة ليسهل انتقال الإلكترونات بالتسخين.',{gap:25,heat:60}),
   scene(1,'Example 1 · Copper','المثال ١ · النحاس','Copper conducts. Its free electrons drift slowly. Assume one per atom.','النحاس موصل. تنجرف إلكتروناته الحرة ببطء. افترض إلكترونًا حرًّا واحدًا لكل ذرة.',{gap:0,heat:0}),
   scene(2,'Example 2 · Silicon','المثال ٢ · السيليكون','Pure silicon has a small gap. Heat leaves holes behind. Light can do this too.','للسيليكون النقي فجوة صغيرة. يرفع التسخين إلكترونات فتخلّف فجوات موجبة. وللضوء أثر مماثل.',{gap:25,heat:35}),
   scene(3,'Insulator','العازل','Try heating the insulator. Its wide gap limits conduction.','جرّب تسخين العازل. تحدّ فجوة الطاقة الواسعة من التوصيل.',{gap:95,heat:50})
  ]
 },
 doping:{
  params:[slider('amount','Doping level','مستوى التطعيم',0,4,1,2,n=>n?tr('Level ','المستوى ')+n:tr('Pure','نقي'))],
  beats:[
   scene(0,'Arsenic donors','ذرات الزرنيخ المانحة','Add arsenic to silicon. Each donor supplies an extra electron.','أضف الزرنيخ إلى السيليكون. تمنح كل ذرة مانحة إلكترونًا إضافيًا.',{amount:2}),
   scene(1,'Acceptors','الذرات المستقبلة','An acceptor takes an electron. A mobile hole remains.','تستقبل الذرة المستقبلة إلكترونًا، فتتكوّن فجوة موجبة متحركة.',{amount:2}),
   scene(2,'Pure silicon','السيليكون النقي','Compare the undoped lattice. Heating creates electron–hole pairs.','قارن بشبكة السيليكون غير المطعّم. يُنتج التسخين أزواجًا من الإلكترونات والفجوات.',{amount:0})
  ]
 },
 diode:{
  params:[
   slider('supply','Battery voltage','جهد البطارية',-5,6,.01,1.17,v=>v.toFixed(2)+' V'),
   slider('resistance','Series resistor','مقاومة التوالي',100,1000,10,bookResistance,n=>n+' Ω'),
   slider('target','Choose current','اختر التيار',0,10,.1,0,n=>n?n.toFixed(1)+' mA':tr('Choose','اختر'))
  ],
  beats:[
   scene(0,'Silicon junction','وصلة السيليكون','Reverse bias blocks current. Watch the depletion layer widen. Forward bias narrows it.','يمنع الانحياز العكسي مرور التيار ويوسّع منطقة الاستنزاف. يضيّق الانحياز الأمامي هذه المنطقة.',{supply:1.17,resistance:bookResistance}),
   scene(1,'Example 4 · Find voltage','المثال ٤ · أوجد الجهد','Choose a current for practice. Add both voltage drops.','اختر تيارًا للتدريب. اجمع هبوطي الجهد عبر الصمام والمقاومة.',{target:0,resistance:bookResistance}),
   scene(2,'Light-emitting diode','الصمام الباعث للضوء','Raise the voltage. Watch the LED light up.','ارفع الجهد وراقب إضاءة الصمام الباعث للضوء.',{supply:1.5,resistance:bookResistance})
  ]
 },
 transistor:{
  params:[slider('base','Base current','تيار القاعدة',0,100,1,0,n=>n+' µA')],
  beats:[
   scene(0,'NPN switch','مفتاح من نوع NPN','Raise the base current. The lamp limits the collector current.','زِد تيار القاعدة. يحدّ المصباح من تيار المجمع.',{base:0}),
   scene(1,'NPN amplifier','مضخّم من نوع NPN','Double the base current. Compare both currents.','ضاعف تيار القاعدة وقارن التيارين.',{base:25})
  ]
 }
};
// Relative levels only. No band energies or dopant densities are inferred.
function bands(p){
 const metal=p.gap===0,wide=p.gap>65;
 return {metal,kind:metal?tr('Conductor','موصل'):wide?tr('Insulator','عازل'):tr('Semiconductor','شبه موصل'),
  pairs:metal?0:Math.round(6*(p.heat/100)*Math.max(0,1-p.gap/70))};
}
// Constant-drop model, with R in ohms and current in milliamps.
function junction(p){
 const threshold=p.stage===2?ledDrop:siliconDrop;
 const v=p.stage===1?(p.target?threshold+p.target*bookResistance/1000:null):p.supply;
 const i=Math.max(0,(v-threshold)*1000/p.resistance);
 const bias=v===null?tr('Choose current','اختر التيار'):v<0?tr('Reverse','عكسي'):v>0?tr('Forward','أمامي'):tr('No bias','دون انحياز');
 return {v,i,threshold,bias};
}
function npn(p){
 const active=p.base*beta/1000;
 const i=p.stage===0?Math.min(lampLimit,active):active;
 return {i,gain:p.base?fmt(i*1000/p.base,1):'—',full:p.stage===0&&active>=lampLimit};
}

/* Shared drawing primitives use the kit palette. */
function instruments(x,v,c){
 const {w,h}=v,k=clamp(Math.min(w/720,h/450),.61,1.45);
 const pos=c.rose,neg=c.accent,metal=c.muted;
 const pi=Math.PI;
 function line(color,width,...points){
  x.beginPath();x.strokeStyle=color;x.lineWidth=width;x.lineJoin=x.lineCap='round';
  points.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke();
 }
 function text(t,a,b,size=16,color=c.ink,max=w-12){
  x.font='bold '+Math.max(13,size*k)+'px Tahoma, sans-serif';
  x.textAlign='center';x.textBaseline='middle';x.fillStyle=color;
  x.direction=/[\u0600-\u06ff]/.test(t)?'rtl':'ltr';x.fillText(t,a,b,max);
 }
 function rect(a,b,width,height,r,color,edge){
  x.beginPath();x.roundRect(a,b,width,height,Math.min(r,width/2,height/2));x.fillStyle=color;x.fill();
  if(edge){x.strokeStyle=edge;x.lineWidth=1.7;x.stroke();}
 }
 function dot(a,b,r,color,edge){
  x.beginPath();x.arc(a,b,r,0,2*pi);x.fillStyle=color;x.fill();
  if(edge){x.strokeStyle=edge;x.lineWidth=1.7;x.stroke();}
 }
 function token(a,b,q,r=13*k){
  const color=q>0?pos:neg;
  dot(a,b,r,color);
  text(q>0?'+':'−',a,b,r*1.55/k,c.stage);
 }
 function arrow(a,b,u,z,col,width=3){
  const angle=Math.atan2(z-b,u-a),len=Math.min(Math.hypot(z-b,u-a)*.38,14*k);
  if(len<1)return;
  line(col,width,[a,b],[u,z]);
  x.save();x.translate(u,z);x.rotate(angle);
  line(col,width,[-len,len*.55],[0,0],[-len,-len*.55]);x.restore();
 }
 function dash(...pts){x.setLineDash([5*k,5*k]);line(metal,1.3,...pts);x.setLineDash([]);}
 function label(t,a,b,max=w*.45){
  const height=Math.max(28,32*k);
  x.font='bold '+Math.max(13,16*k)+'px Tahoma,sans-serif';
  const width=Math.min(x.measureText(t).width+24,max);
  rect(a-width/2,b-height/2,width,height,height/2,c.surface,c.line);
  text(t,a,b,16,c.ink,width-10);
 }
 return {x,c,w,h,k,pi,pos,neg,metal,line,text,rect,dot,token,arrow,dash,label};
}

function drawBands(d,s,p){
 const {x,w,h,k,c,neg,pos,metal,line,rect,dot,text,arrow,label,token}=d;
 const {kind,metal:conducts,pairs}=bands(p),mid=h*.49,gap=h*p.gap*.0038;
 const top=mid-gap/2,bottom=mid+gap/2,left=.18*w,right=.94*w,span=right-left;
 const r=Math.min(w*.024,14*k);
 arrow(.09*w,.84*h,.09*w,.17*h,metal,2);
 text(tr('Energy','الطاقة'),.095*w,.1*h,15,c.ink,.17*w);
 label(kind,.56*w,.079*h,.7*w);
 function band(y,height,col,name,fy){
  const grad=x.createLinearGradient(left,y,right,y+height);
  grad.addColorStop(0,col);grad.addColorStop(1,c.surface);
  x.save();x.globalAlpha=.20;rect(left,y,span,height,10*k,grad);
  for(let j=1;j<10;j++){
   const a=y+height*j/10;
   line(col,1,[left+4,a],[right-4,a]);
  }
  x.restore();line(col,2,[left,fy],[right,fy]);
  label(name,left+span*.5,fy===top?y+height*.25:y+height*.75,span*.9);
 }
 band(.15*h,top-.15*h,neg,tr('Conduction band','نطاق التوصيل'),top);
 band(bottom,.84*h-bottom,pos,tr('Valence band','نطاق التكافؤ'),bottom);
 const high=top-(top-.15*h)*.24,low=bottom+(.84*h-bottom)*.24;
 if(gap>0){
  line(metal,1.6,[left,top],[left,bottom]);
  if(gap>27*k)text(tr('Forbidden gap','الفجوة المحظورة'),left+.5*span,mid,16,c.ink,.42*span);
 }
 const sites=[0,7,1,6,2,5];
 for(let j=0;j<8;j++){
  const a=left+span*(j+.5)/8,idx=sites.indexOf(j),lift=idx>=0&&idx<pairs;
  const f=lift?(reduced.matches?1:clamp((s.t-.055*idx)*1.8,0,1)):0;
  if(lift){
   dot(a,low,r,c.surface,pos);text('+',a,low,16,pos);
   if(idx<2)arrow(a,low-1.4*r,a,high+1.4*r,neg,2);
  }
  if(conducts)token(left+span*((j/8+.04+s.t*.023)%1*.91+.045),high,-1,r);
  token(a,low+(high-low)*f,-1,r);
 }
 token(.21*w,.922*h,-1,r);text(tr('Electron','إلكترون'),.35*w,.922*h,16,c.ink,.21*w);
 dot(.62*w,.922*h,r,c.surface,pos);text('+',.62*w,.922*h,16,pos);
 text(tr('Hole','فجوة موجبة'),.76*w,.922*h,16,c.ink,.21*w);
}
function drawDoping(d,s,p){
 const {x,w,h,k,c,neg,pos,metal,line,rect,dot,text,token,label}=d;
 const accept=p.stage===1,n=p.amount,col=accept?pos:neg;
 const dx=.178*w,dy=.175*h,r=Math.min(.049*w,.066*h);
 const sites=[6,13,8,11];
 label(tr('Silicon lattice','شبكة السيليكون'),.5*w,.077*h,.75*w);
 for(let j=0;j<20;j++){
  const a=.144*w+j%5*dx,b=.22*h+Math.floor(j/5)*dy;
  for(const sign of [-1,1]){
   const off=sign*r*.13;
   if(j%5<4)line(c.line,2,[a,b+off],[a+dx,b+off]);
   if(j<15)line(c.line,2,[a+off,b],[a+off,b+dy]);
  }
 }
 for(let j=0;j<20;j++){
  const a=.144*w+j%5*dx,b=.22*h+Math.floor(j/5)*dy;
  const idx=sites.indexOf(j),doped=idx>=0&&idx<n;
  const g=x.createRadialGradient(a-r*.35,b-r*.45,0,a,b,r);
  g.addColorStop(0,c.surface);g.addColorStop(1,doped?c.grid:c.stage);
  dot(a,b,r,g,doped?(accept?neg:pos):metal);
  text(doped?(accept?'A⁻':'As⁺'):'Si',a,b,17,doped?c.ink:metal,1.76*r);
  if(doped){
   const u=a+dx*(.44+.13*Math.sin(s.t*1.4+idx)),z=b-dy*.46;
   if(accept){dot(u,z,r*.55,c.surface,pos);text('+',u,z,16,pos);}
   else token(u,z,-1,r*.55);
  }
 }
 text(tr('Relative conductivity','الموصلية النسبية'),.5*w,.863*h,17);
 for(let j=0;j<9;j++)rect((.14+j*.081)*w,.91*h,w*.069,h*.039,4,j<=n*2?col:c.line);
}

function lamp(d,a,b,r,level,led=false){
 const {x,dot,c,line}=d;
 if(level){
  const g=x.createRadialGradient(a,b,r*.3,a,b,r*2.6);
  g.addColorStop(0,c.brass);g.addColorStop(1,'transparent');
  x.save();x.globalAlpha=.3+.7*level;dot(a,b,r*2.6,g);x.restore();
 }
 if(led){
  // Domed LED package with two leads.
  for(const side of [-1,1])line(c.muted,2,[a+side*.37*r,b],[a+side*.37*r,b+1.42*r]);
  x.beginPath();x.arc(a,b,r,Math.PI,2*Math.PI);x.lineTo(a+r,b+.56*r);x.lineTo(a-r,b+.56*r);x.closePath();
  x.fillStyle=level?c.brass:c.surface;x.fill();x.strokeStyle=c.ink;x.lineWidth=1.6;x.stroke();
  line(c.ink,2,[a-1.13*r,b+.56*r],[a+1.13*r,b+.56*r]);
  return;
 }
 dot(a,b,r,c.surface,c.ink);
 x.save();x.globalAlpha=level;dot(a,b,r*.94,c.brass);x.restore();
 const t=.65*r;
 line(c.ink,2,[a-t,b-t],[a+t,b+t]);line(c.ink,2,[a-t,b+t],[a+t,b-t]);
}
function drawDiode(d,s,p){
 const {x,w,h,k,c,neg,pos,metal,line,rect,dot,text,arrow,label,token,dash}=d;
 const {v,i,threshold,bias}=junction(p),led=p.stage===2;
 const depth=(.11-.055*clamp(v/threshold,-3,1))*w;
 const a=w*.5-depth,b=w*.5+depth,r=Math.min(w*.02,h*.026);
 const y=.244*h;
 label(tr('Depletion layer','منطقة الاستنزاف'),w*.5,.073*h,w*.54);
 if(led){
  lamp(d,.89*w,.066*h,.035*h,Math.min(1,i/8),true);
  text('LED',.806*w,.077*h,15);
 }
 rect(.1*w,.15*h,.8*w,.19*h,8,c.surface,metal);
 x.save();x.globalAlpha=.14;
 rect(.1*w,.15*h,a-.1*w,.19*h,6,pos);
 rect(b,.15*h,.9*w-b,.19*h,6,neg);x.restore();
 for(const u of [a,b])dash([u,.135*h],[u,.36*h]);
 for(let j=0;j<3;j++){
  const z=y+(j-1)*.06*h;
  text('−',.5*w-depth/2,z,17,neg);text('+',.5*w+depth/2,z,17,pos);
 }
 for(let j=0;j<4;j++){
  const phase=i?(s.t*Math.min(1,i/10)+j/4)%1:(j+.5)/4;
  const u=.1*w+(.18+.64*phase)*(a-.1*w),z=y+(j%2?.04:-.04)*h;
  dot(u,z,r,c.surface,pos);text('+',u,z,15,pos);token(w-u,z,-1,r);
 }
 text('p',.06*w,y,21);text('n',.94*w,y,21);
 text(v?(v>0?'+':'−'):'',.05*w,.39*h,22);text(v?(v>0?'−':'+'):'',.95*w,.39*h,22);
 text(bias,.5*w,.406*h,18);
 // I–V for the series circuit. The horizontal axis is the supply voltage.
 const maximum=3*Math.ceil((6-threshold)*1000/p.resistance/3);
 const X=u=>w*(.1+.84*(u+5)/11),Y=m=>h*(.82-.29*m/maximum);
 for(let m=maximum/3;m<=maximum;m+=maximum/3){
  line(c.line,1,[X(-5),Y(m)],[X(6),Y(m)]);
  text(String(m),X(-5)-.05*w,Y(m),14,metal);
 }
 arrow(X(-5),Y(0),X(-5),Y(maximum*1.12),metal,2);
 text('I (mA)',.21*w,Y(maximum*1.12),15);
 line(metal,2,[X(-5),Y(0)],[X(6),Y(0)]);
 dash([X(0),Y(0)],[X(0),Y(maximum)]);
 dash([X(threshold),Y(0)],[X(threshold),Y(maximum*.9)]);
 text(threshold.toFixed(2)+' V',X(threshold),Y(maximum*1.04),16);
 line(neg,4,[X(-5),Y(0)],[X(threshold),Y(0)],[X(6),Y((6-threshold)*1000/p.resistance)]);
 if(v!==null)dot(X(v),Y(i),8*k,c.surface,pos);
 for(const u of [-5,0,6])text(fmt(u),X(u),.875*h,15);
 text(tr('Supply voltage','جهد المصدر')+' (V)',w*.5,.949*h,16);
}
function drawTransistor(d,s,p){
 const {x,w,h,k,c,neg,pos,metal,line,rect,dot,text,arrow,label}=d;
 const {i,full}=npn(p),X=.438*w,Y=.5*h,r=Math.min(.15*w,.19*h);
 const load=p.stage===0,wire=i?neg:metal;
 const lead=(u,z)=>[X+r*u,Y+r*z];
 line(wire,3,lead(.57,-.66),[X+.57*r,.16*h],[.87*w,.16*h]);
 line(wire,3,lead(.57,.66),[X+.57*r,.84*h]);
 for(let j=0;j<3;j++){
  const a=(.04-j*.013)*w;
  line(metal,2,[X+.57*r-a,(.84+.018*j)*h],[X+.57*r+a,(.84+.018*j)*h]);
 }
 if(load)lamp(d,.72*w,.16*h,h*.048,i/lampLimit);
 else rect(.658*w,.135*h,.124*w,.05*h,3,c.surface,metal);
 text('+',.91*w,.16*h,23);
 dot(X,Y,r,c.surface,metal);
 line(c.ink,6,lead(-.32,-.59),lead(-.32,.59));
 line(c.ink,3,lead(-.32,-.18),lead(.57,-.66));
 arrow(...lead(-.32,.18),...lead(.57,.66),c.ink,3);
 line(p.base?pos:metal,3,[w*.08,Y],lead(-.32,0));
 if(p.base){
  arrow(w*.12,Y,w*.245,Y,pos,3);
  arrow(X+.57*r,.19*h,X+.57*r,.29*h,wire,4);
  const phase=s.t*.65%1;
  dot(.08*w+phase*(X-.32*r-.08*w),Y,5*k,pos);
  dot(X+.57*r,(.165+(.335-.66*r/h)*phase)*h,5*k,wire);
 }
 text(tr('Base','القاعدة'),w*.16,Y-.085*h,18);
 text(p.base+' µA',w*.16,Y+.085*h,18);
 text(tr('Collector','المجمّع'),w*.771,h*.339,18);
 text(fmt(i)+' mA',w*.771,h*.414,18);
 text(tr('Emitter','الباعث'),w*.771,h*.68,18);
 label('NPN',w*.225,h*.16);
 const status=load?(full?tr('Fully on','إضاءة كاملة'):i?tr('Dim','إضاءة خافتة'):tr('Off','مطفأ')):tr('Amplifier','مضخّم');
 label(status,w*.72,h*.057,w*.42);
 text(tr('Collector current','تيار المجمّع'),.25*w,.826*h,16,c.ink,.42*w);
 rect(.08*w,.917*h,.84*w,.034*h,6,c.line);
 if(i)rect(.08*w,.917*h,.84*w*i/(load?lampLimit:10),.034*h,6,neg);
}

const kits={},panels={};
const math=s=>'<bdi dir="ltr">'+s+'</bdi>';
const metric=(title,value)=>'<div><strong>'+title+'</strong>'+math(value)+'</div>';
const note=s=>'<p class="note">'+s+'</p>';
function detail(id,p){
 if(id==='bands'){
  if(p.stage===1)return metric(tr('Copper mass','كتلة النحاس'),'1 cm³ × 8.92 g/cm³ = 8.92 g')+
   metric(tr('Molar mass','الكتلة المولية'),'63.55 g/mol')+
   metric(tr('Free electrons','الإلكترونات الحرة'),'8.45 × 10²² / cm³')+
   note(tr('Divide mass by molar mass. Multiply by Avogadro’s constant.','اقسم الكتلة على الكتلة المولية، ثم اضرب الناتج في ثابت أفوجادرو.'));
  if(p.stage===2)return metric(tr('Book value · free electrons','قيمة الكتاب · الإلكترونات الحرة'),'1.45 × 10¹⁰ / cm³')+
   note(tr('Only a small fraction become free.','لا يتحرّر إلا جزء صغير من الإلكترونات.'));
  return note(tr('Heat or light creates electron–hole pairs. Applications include thermistors and light meters.','يولّد التسخين أو الضوء أزواجًا من الإلكترونات والفجوات. من التطبيقات المقاومات الحرارية ومقاييس الضوء.'));
 }
 if(id==='doping'){
  const a=p.stage===1;
  return metric(tr('Fixed ions','الأيونات الثابتة'),p.amount+' × '+(a?'A⁻':'As⁺'))+
   metric(a?tr('Added holes','الفجوات المضافة'):tr('Added electrons','الإلكترونات المضافة'),p.amount+' × '+(a?'+':'−'))+
   metric(tr('Net charge','صافي الشحنة'),'0')+
   note(tr('Counts are illustrative. Fixed ions balance mobile charges.','الأعداد تمثيلية. توازن الأيونات الثابتة شحنات الحاملات المتحركة.'));
 }
 if(id==='diode'){
  const {v,i,threshold}=junction(p);
  if(p.stage===1)return metric(tr('Supply voltage','جهد المصدر'),'V = 0.70 V + I × 470 Ω')+
   (v===null?note(tr('Choose a positive practice current.','اختر قيمة موجبة للتيار للتدريب.')):metric(example(),'0.70 + '+fmt(p.target/1000,4)+' × 470 = '+fmt(v,4)+' V'));
  return metric(example(),v.toFixed(2)+' V · '+p.resistance+' Ω')+
   metric(tr('Series current','تيار الدائرة'),i?'1000 × ('+v.toFixed(2)+' − '+threshold.toFixed(2)+') / '+p.resistance+' ≈ '+fmt(i,3)+' mA':'0 mA')+
   note(p.stage===2?tr('LED threshold is illustrative. Barcode scanners can use diode lasers.','جهد عتبة الصمام الباعث للضوء توضيحي. قد تستخدم قارئات الرموز الشريطية ليزر الصمام الثنائي.'):tr('Silicon threshold is about 0.6–0.7 V. This model uses a constant drop.','تبلغ عتبة السيليكون نحو '+isolate('0.6–0.7 V')+'، ويفترض النموذج هبوط جهد ثابتًا.'));
 }
 const {gain,full}=npn(p);
 return metric(example(),'β = '+beta+(p.stage===0?' · '+lampLimit+' mA '+tr('limit','حدّ أقصى'):''))+
  metric(tr('Current gain','كسب التيار'),'I<sub>C</sub> / I<sub>B</sub> = '+gain)+
  note(full?tr('The lamp limits the current now.','يحدّ المصباح الآن من التيار.'):tr('Small base currents control larger currents.','تتحكم تيارات قاعدة صغيرة في تيارات أكبر.'))+
  note(p.stage?tr('Silicon wafers carry integrated circuits. CPUs use these circuits.','تُصنع الدوائر المتكاملة على رقائق السيليكون وتُستخدم في وحدات المعالجة المركزية.'):tr('NPN and PNP are transistor types.','من أنواع الترانزستورات '+isolate('NPN')+' و'+isolate('PNP')+'.'));
}
function readings(id,p){
 if(id==='bands'){
  const b=bands(p);
  return [[tr('Material','المادة'),b.kind],[tr('Gap','الفجوة'),scale(p.gap)],
   [tr('Model free electrons','إلكترونات النموذج الحرة'),b.metal?tr('Many','كثيرة'):b.pairs],[tr('Model holes','فجوات النموذج'),b.pairs]];
 }
 if(id==='doping')return [[tr('Type','النوع'),!p.amount?tr('Intrinsic','ذاتي'):p.stage===1?'p':'n'],
  [tr('Material','المادة'),tr('Neutral','متعادل')]];
 if(id==='diode'){
  const {v,i,bias,threshold}=junction(p);
  return [[tr('Bias','الانحياز'),bias],[tr('Threshold','العتبة'),threshold.toFixed(2)+' V'],
   [tr('Supply','المصدر'),v===null?'—':fmt(v,4)+' V'],[tr('Current','التيار'),v===null?'—':fmt(i,3)+' mA']];
 }
 return [[tr('Base','القاعدة'),p.base+' µA'],[tr('Collector','المجمّع'),fmt(npn(p).i)+' mA']];
}
function refresh(id,p){
 const ui=panels[id];if(!ui)return;
 const content=detail(id,p);
 if(content!==ui.content){ui.info.innerHTML=content;ui.content=content;}
 const state=lang+p.stage;
 if(state!==ui.mode){
  const modes={
   bands:[tr('Compare','قارن'),tr('Copper','النحاس'),tr('Silicon','السيليكون'),tr('Insulator','العازل')],
   doping:[tr('Donor · n','مانح · n'),tr('Acceptor · p','مستقبل · p'),tr('Pure','نقي')],
   diode:[tr('Silicon','السيليكون'),tr('Example 4','المثال ٤'),'LED'],
   transistor:[tr('Switch','مفتاح'),tr('Amplifier','مضخّم')]
  };
  ui.buttons.innerHTML=modes[id].map((t,j)=>'<button type="button" class="btn" data-action="'+j+'" aria-pressed="'+(p.stage===j)+'">'+t+'</button>').join('');
  ui.mode=state;
 }
 const hide=(key,flag)=>{
  const field=$('#sk-'+id+'-'+key).closest('.field');
  if(field.hidden!==flag)field.hidden=flag;
 };
 if(id==='bands'){hide('gap',p.stage!==0);hide('heat',p.stage===1);}
 if(id==='doping')hide('amount',p.stage===2);
 if(id==='diode'){
  hide('supply',p.stage===1);hide('resistance',p.stage===1);hide('target',p.stage!==1);
 }
}

// Each first answer is correct. Shuffle the display order once per question.
const GEN=[
 [pair('Which change makes electron excitation easier?','أيّ تغيير يسهّل إثارة الإلكترونات؟'),
  [pair('Narrow the gap','تضييق فجوة الطاقة'),pair('Widen the gap','توسيع فجوة الطاقة'),pair('Remove the light','حجب الضوء'),pair('Cool the material','تبريد المادة')],
  pair('A narrower gap requires less energy.','يتطلب عبور فجوة أضيق طاقة أقل.')],
 [pair('Which material has a large forbidden gap?','أيّ مادة لها فجوة طاقة محظورة واسعة؟'),
  [pair('An insulator','العازل'),pair('A conductor','الموصل'),pair('A semiconductor','شبه الموصل'),pair('Copper','النحاس')],
  pair('Few electrons cross an insulator’s gap.','لا يعبر فجوة العازل إلا عدد قليل من الإلكترونات.')],
 [pair('What is a hole?','ما الفجوة الموجبة؟'),
  [pair('A missing valence electron','موضع إلكترون مفقود في نطاق التكافؤ'),pair('A moving proton','بروتون متحرك'),pair('A missing atom','ذرة مفقودة'),pair('An extra electron','إلكترون إضافي')],
  pair('An electron leaves an empty state.','يترك الإلكترون حالة طاقة شاغرة.')],
 [pair('Arsenic donates electrons. What forms?','يمنح الزرنيخ إلكترونات. ماذا ينتج؟'),
  [pair('Neutral n-type silicon','سيليكون متعادل من النوع n'),pair('Negatively charged silicon','سيليكون سالب الشحنة'),pair('Neutral p-type silicon','سيليكون متعادل من النوع p'),pair('Positively charged silicon','سيليكون موجب الشحنة')],
  pair('Positive donor ions balance free electrons.','توازن الأيونات المانحة الموجبة شحنة الإلكترونات الحرة.')],
 [pair('Which bias narrows the depletion layer?','أيّ انحياز يضيّق منطقة الاستنزاف؟'),
  [pair('Forward bias','الانحياز الأمامي'),pair('Reverse bias','الانحياز العكسي'),pair('Neither bias','لا يضيّقها أيّ منهما'),pair('Both biases','كلاهما')],
  pair('Reverse bias widens the layer.','يوسّع الانحياز العكسي منطقة الاستنزاف.')],
 [pair('Which threshold suits this silicon model?','ما جهد العتبة في نموذج السيليكون هذا؟'),
  ['0.70 V','0.07 V','7.0 V','−0.70 V'],
  pair('Silicon typically conducts around 0.6–0.7 V.','يبدأ التوصيل عادةً عند نحو 0.6–0.7 V في السيليكون.')],
 [pair('Example values. Supply 5.40 V. Diode drop 0.70 V. Find current through 470 Ω.','قيم توضيحية. جهد المصدر 5.40 V وهبوط الجهد عبر الصمام 0.70 V. ما التيار المارّ في مقاومة 470 Ω؟'),
  ['10 mA','11.49 mA','12.98 mA','0.01 mA'],
  pair('The resistor gets 4.70 V. Divide by 470 Ω.','جهد المقاومة 4.70 V. اقسمه على 470 Ω.')],
 [pair('When does this LED light up?','متى يضيء هذا الصمام الباعث للضوء؟'),
  [pair('Forward voltage exceeds its threshold','عندما يتجاوز الجهد الأمامي جهد العتبة'),pair('Any small forward voltage','عند أي جهد أمامي صغير'),pair('Reverse bias','عند الانحياز العكسي'),pair('Zero voltage','عند انعدام الجهد')],
  pair('Forward current makes the LED glow.','يُضيء الصمام عند مرور تيار أمامي فيه.')],
 [pair('Which current controls this NPN switch?','أيّ تيار يتحكم في هذا المفتاح من نوع NPN؟'),
  [pair('Base current','تيار القاعدة'),pair('Collector current','تيار المجمّع'),pair('Emitter current','تيار الباعث'),pair('No current is needed','لا حاجة إلى تيار')],
  pair('Base current controls collector current.','يتحكم تيار القاعدة في تيار المجمّع.')],
 [pair('Which carriers dominate in p-type silicon?','ما حاملات الشحنة الغالبة في السيليكون من النوع p؟'),
  [pair('Holes','الفجوات الموجبة'),pair('Free electrons','الإلكترونات الحرة'),pair('Protons','البروتونات'),pair('Moving acceptor ions','أيونات مستقبلة متحركة')],
  pair('Acceptors leave mobile holes behind.','تخلّف الذرات المستقبلة فجوات موجبة متحركة.')]
];
function shuffle(){
 const list=[0,1,2,3];
 for(let n=list.length-1;n>0;n--){
  const j=Math.floor(Math.random()*(n+1));
  [list[n],list[j]]=[list[j],list[n]];
 }
 return list;
}
let question=0,points=0,choice=null,order=shuffle();
function bilingual(value){
 const t=SimKit.T(value,lang);
 return lang==='ar'?t.replace(/[+−]?\d+(?:\.\d+)?(?: × 10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)?(?: (?:mA|V|Ω))?/g,isolate):t;
}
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

const painters={bands:drawBands,doping:drawDoping,diode:drawDiode,transistor:drawTransistor};
function model(id){
 return {
  init(p){Object.assign(p,specs[id].beats[0].set);return {t:0};},
  act(name,s){s.t=0;},
  onParam(key,value,s){if(id==='bands')s.t=kits[id]?.playing===false?1:0;},
  step(dt,p,s,snd){
   if(!reduced.matches)s.t+=dt;
   if(id==='diode'){
    const on=junction(p).i>0;
    if(on&&s.on===false)snd.blip(680,.045,.035);
    s.on=on;
   }
  },
  readout(s,p){refresh(id,p);return readings(id,p);},
  draw2d(x,v,c,s,p){
   x.save();painters[id](instruments(x,v,c),s,p);x.restore();
  }
 };
}
function setup(id){
 const host=$('#p-'+id);
 const kit=kits[id]=SimKit.mount(host,{id,lang,title:names[id],...specs[id],module:model(id),
  ui:{en:{explore:'Explore',restartStory:'Guided scenes',free:'Try the controls and compare results.'},
   ar:{explore:'استكشف',restartStory:'المشاهد',free:'جرّب أدوات التحكم وقارن النتائج.'}}});
 const bar=host.querySelector('.transport');
 const info=document.createElement('div'),buttons=document.createElement('div');
 info.className='measure';buttons.className='experiment';
 panels[id]={info,buttons};
 bar.before(info,buttons);
 if(id==='diode')bar.querySelector(':scope > button[aria-pressed]').classList.add('tick');
 host.addEventListener('click',e=>{
  if(e.target.closest('.sk-nav,.sk-dots,.experiment')){
   window.Tour?.dismissOffer();
   if(innerWidth<=860&&kit.el.getBoundingClientRect().top<55)window.scrollTo(0,0);
  }
 });
 const links=document.createElement('div');links.className='related';bar.prepend(links);
 bar.lastElementChild.addEventListener('click',()=>language(host.querySelector('.panel').lang));
 buttons.onclick=e=>{
  const button=e.target.closest('button');if(!button)return;
  const key=button.dataset.action;kit.goBeat(+key);
  if(!button.isConnected)(buttons.querySelector('[data-action="'+key+'"]:enabled')||buttons.querySelector('button:enabled'))?.focus({preventScroll:true});
 };
 localize(id);
}
function localize(id){
 const host=$('#p-'+id),kit=kits[id];
 if(host.querySelector('.panel').lang!==lang)kit.setLang(lang);
 host.lang=lang;
 host.querySelector('canvas.stage').setAttribute('aria-label',names[id][lang]);
 host.setAttribute('aria-label',names[id][lang]);
 host.querySelector('.related').innerHTML='<span>'+tr('See also','انظر أيضًا')+'</span>'+
  '<a href="hands-on-circuits.html">'+tr('Circuit Builder','بناء الدوائر الكهربائية')+'</a>';
 refresh(id,kit.P);
}
function revealCurrentTab(){
 $('.lg-nav .scr .ph[aria-current=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
}
function language(value){
 requestAnimationFrame(revealCurrentTab);
 lang=value;Object.keys(kits).forEach(localize);
 for(const item of LAB.screens){
  item.name=names[item.id][lang];
  const button=$('.lg-nav [data-ph="'+item.id+'"]');
  if(button){button.lastChild.textContent=item.name;button.lang=lang;}
 }
 const home=$('.lg-nav .home'),picker=$('.lg-home');
 if(home)home.lastChild.textContent=tr('Home','الرئيسية');
 const title=tr('Semiconductors and Diodes','أشباه الموصلات والصمامات الثنائية');
 $('.topbar h1').textContent=title;
 if(picker){
  picker.dir=lang==='ar'?'rtl':'ltr';picker.lang=lang;
  picker.querySelector('h1').textContent=title;
  picker.querySelector('.back').textContent=tr('← All simulations','جميع المختبرات →');
  picker.querySelectorAll('[data-ph]').forEach(b=>b.querySelector('b').textContent=names[b.dataset.ph][lang]);
 }
 renderQuiz();
}
LAB.reset=()=>{if(tab==='chal')restartQuiz();else kits[tab].goBeat(0);};
LAB.onScreen=()=>{
 requestAnimationFrame(revealCurrentTab);
 if(innerWidth<=860)window.scrollTo(0,0);
 window.Tour?.dismissOffer();
 const panel=$('#p-'+tab+' .panel');if(panel)panel.scrollTop=0;
};
function drawAll(){
 if(tab!=='chal'&&!kits[tab])setup(tab);
 for(const [key,kit] of Object.entries(kits))kit.setActive(key===tab);
}
addEventListener('DOMContentLoaded',()=>{
 language(lang);
 $('.lg-nav .scr').addEventListener('focusin',e=>{
  if(e.target.matches(':focus-visible'))e.target.scrollIntoView({block:'nearest',inline:'nearest'});
 });
 $('.lg-nav .home').addEventListener('click',()=>queueMicrotask(()=>language(lang)));
});
addEventListener('resize',drawAll);
readColors();renderQuiz();themeLabel();
