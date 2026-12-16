/* Module 18 • examples use the supplied Saudi edition constants.
   All particle counts and animation speeds are schematic. */
const K=9.0e9, elementary=1.60e-19, spacing=.012;
const pair=(en,ar)=>({en,ar});
let lang='en';
try{if(localStorage.getItem('site-lang')==='ar')lang='ar';}catch{}
const tr=(en,ar)=>lang==='ar'?ar:en;
const names={
 rub:pair('Rub and charge','الدلك والشحن'),scope:pair('Electroscope','الكشّاف الكهربائي'),
 force:pair('Coulomb force','قوة كولوم'),drop:pair('Millikan drop','قطرة مليكان'),chal:pair('Challenge','التحدّي')
};
const fmt=(n,d=2)=>String(+n.toFixed(d)).replace('-','−');
const signed=n=>n>0?'+'+fmt(n):fmt(n);
const isolate=s=>'\u2066'+s+'\u2069';
const units=(n,u)=>signed(n)+' '+u;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function scene(stage,en,ar,caption,arabic,set={}){
 return {label:pair(en,ar),caption:pair(caption,arabic),set:{stage,...set},play:true,act:'prepare'};
}
const slider=(id,en,ar,min,max,step,value,display)=>({id,label:pair(en,ar),min,max,step,value,fmt:display});
const first={a:6,b:-3,r:4};
const specs={
 rub:{
  params:[],
  beats:[
   scene(0,'Rubber and wool','المطاط والصوف','Neutral atoms have equal opposite charges. Rub to move electrons onto rubber.','تتساوى الشحنات الموجبة والسالبة في الذرّة المتعادلة. ادلك المطاط لينتقل إليه بعض إلكترونات الصوف.'),
   scene(1,'Comb and hair','المشط والشعر','Rub the comb through dry hair. Watch which object loses electrons.','مرّر المشط في شعر جاف ولاحظ أيّ الجسمين يفقد الإلكترونات.'),
   scene(2,'Two tape strips','شريطان لاصقان','Like charges repel. Reverse one sign to test attraction.','تتنافر الشحنات المتشابهة. غيّر إشارة أحد الشريطين لاختبار التجاذب.'),
   scene(3,'A metal sphere','كرة فلزية','Touch the metal with a charged rod. Charge spreads across the conductor.','المس الفلز بقضيب مشحون. تنتشر الشحنة على سطح الموصل.'),
   scene(4,'A plastic sphere','كرة بلاستيكية','Touch the plastic sphere. Charge stays near the contact point.','المس الكرة البلاستيكية. تبقى الشحنة قرب موضع التلامس على العازل.'),
   scene(5,'Before lightning','قبل حدوث البرق','A charged cloud separates ground charges. The ground can remain neutral overall.','تفصل سحابة مشحونة بين الشحنات في الأرض. قد تبقى الشحنة الكلية للأرض صفرًا.')
  ]
 },
 scope:{
  params:[],
  beats:[
   scene(0,'Charge by contact','الشحن بالتوصيل','Touch the knob with a negative rod. Electrons enter. Both leaves spread apart.','المس القرص بقضيب سالب. تنتقل إلكترونات إلى الكشّاف، فتتباعد الورقتان.'),
   scene(1,'Test a negative electroscope','اختبر كشّافًا سالبًا','Bring each rod near without touching. Compare the leaf angles.','قرّب كل قضيب دون ملامسة القرص. قارن بين زاويتي انفراج الورقتين.'),
   scene(2,'Induction · approach','الحث · التقريب','Bring a negative rod near. Electrons move into the leaves. Total charge stays zero.','قرّب قضيبًا سالبًا. تنتقل إلكترونات إلى الورقتين وتبقى الشحنة الكلية صفرًا.'),
   scene(3,'Induction · ground','الحث · التأريض','Keep the rod near. Electrons flow into Earth. The leaves close.','أبقِ القضيب قريبًا. تنتقل إلكترونات إلى الأرض فتنطبق الورقتان.'),
   scene(4,'Disconnect Earth first','افصل التأريض أولًا','Remove the ground connection first. The electroscope retains positive charge.','افصل التأريض أولًا مع إبقاء القضيب قريبًا. يحتفظ الكشّاف بشحنة موجبة.'),
   scene(5,'Withdraw the rod','أبعد القضيب','Positive charge spreads over both leaves. They repel again.','تتوزع الشحنة الموجبة على الورقتين فتتنافران من جديد.'),
   scene(6,'Two touching spheres','كرتان متلامستان','A negative rod repels electrons. They move to the farther sphere.','يدفع القضيب السالب الإلكترونات إلى الكرة الأبعد.'),
   scene(7,'Separate the spheres','افصل الكرتين','Separate them before removing the rod. The spheres retain opposite charges.','افصل الكرتين قبل إبعاد القضيب. تحتفظ الكرتان بشحنتين متعاكستين.')
  ]
 },
 force:{
  params:[
   slider('a','Charge A','الشحنة A',-12,12,.5,6,v=>units(v,'µC')),
   slider('b','Charge B','الشحنة B',-12,12,.5,-3,v=>units(v,'µC')),
   slider('r','Distance r','المسافة r',2,12,.5,4,v=>v.toFixed(1)+' cm')
  ],
  beats:[
   scene(0,'Attraction','التجاذب','Unlike charges pull together. Arrows show equal and opposite forces.','تتجاذب الشحنتان المختلفتان. يبيّن السهمان قوتين متساويتين مقدارًا ومتعاكستين اتجاهًا.',first),
   scene(1,'Double the distance','ضاعف المسافة','Compare 8 cm with 4 cm. Force falls to one quarter.','قارن القوة عند مسافتَي 8 cm و4 cm. تنخفض القوة إلى ربع قيمتها.',{...first,r:8}),
   scene(2,'Reverse one sign','اعكس إشارة إحدى الشحنتين','Both charges are now positive. The arrows point apart.','أصبحت الشحنتان موجبتين. يتجه السهمان إلى الخارج.',{...first,b:3}),
   scene(3,'Example 1 · Three charges','مثال 1 · ثلاث شحنات','B attracts A to the right. C repels A upward. Add the two vectors.','تجذب B الشحنة A نحو اليمين، وتدفعها C إلى أعلى. اجمع متّجهي القوّتين.',first)
  ]
 },
 drop:{
  params:[
   slider('volts','Voltage V','الجهد V',0,1800,.5,300,v=>fmt(v,1)+' V'),
   slider('weight','Weight F','الوزن F',1.2,4.8,.6,2.4,v=>v.toFixed(1)+' × 10⁻¹⁴ N')
  ],
  beats:[
   scene(0,'Find the balance','أوجد جهد الاتزان','Adjust voltage until the drop stays still. Match electric force to weight.','اضبط الجهد حتى تسكن القطرة وتتساوى القوة الكهربائية مع وزنها.',{volts:300,weight:2.4,n:4}),
   scene(1,'Example 5 · Suspended drop','مثال 5 · القطرة المعلّقة','At 450 V the forces balance. Divide weight by field strength.','تتوازن القوتان عند 450 V. اقسم الوزن على شدة المجال.',{volts:450,weight:2.4,n:4}),
   scene(2,'Try another drop','جرّب قطرة أخرى','This drop has less charge. Find its balance voltage.','شحنة هذه القطرة أصغر. أوجد الجهد اللازم لاتزانها.',{volts:450,weight:2.4,n:2}),
   scene(3,'Charge comes in steps','الشحنة مكمّاة','Balance several drops. Each charge is a multiple of e.','وازن عدة قطرات. شحنة كل قطرة مضاعف صحيح للشحنة الأولية.',{volts:450,weight:2.4,n:6})
  ]
 }
};
function coulomb(a,b,cm){
 return K*(a*1e-6)*(b*1e-6)/(cm/100)**2;
}
function exampleOne(){
 const x=-coulomb(first.a,first.b,first.r),y=coulomb(first.a,1.5,3);
 return {x,y,net:Math.hypot(x,y),angle:Math.atan2(y,x)*180/Math.PI};
}
function dropValues(p){
 const field=p.volts/spacing,weight=p.weight*1e-14;
 const balance=weight*spacing/(p.n*elementary);
 const electric=field*p.n*elementary,still=Math.abs(p.volts-balance)<1e-7;
 // Weight is the electric force only at equilibrium.
 return {field,balance,electric,still,q:still?weight/field:null,
  direction:still?0:Math.sign(electric-weight)};
}
const chargeWord=q=>q>0?tr('Positive','موجبة'):q<0?tr('Negative','سالبة'):tr('Neutral','متعادلة');
function scopeState(s,p){
 const i=p.stage;
 const rod=i===0?(s.touch?-1:0):i===1?s.test:i===5?0:-1;
 const total=i===0?(s.touch?-1:0):i===1?-1:i===2?0:1;
 const leaf=i===1?(rod===-1?-3:rod===1?-1:-2):i===2?-2:i===3||i===4?0:total*2;
 const knob=i===2?1:i===1&&rod===-1?0:total;
 return {rod,total,leaf,knob};
}
function resetState(s){
 Object.assign(s,{count:0,touch:false,flip:false,test:0,t:0,y:0,from:0});
}
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function tick(id,s,p,dt){
 s.t+=dt;
 if(id==='drop'){
  const d=dropValues(p);
  s.y=d.still?0:motion.matches?d.direction*.62:clamp(s.y+dt*clamp((p.volts/d.balance-1)*1.3,-1,1),-.86,.86);
 }
}
const progress=s=>motion.matches?1:Math.min(1,s.t/.85);
const objectNames=p=>p.stage===0?[tr('Wool','الصوف'),tr('Rubber rod','قضيب مطاطي')]:[tr('Hair','الشعر'),tr('Comb','المشط')];
const forceWord=p=>p.a*p.b<0?tr('Attract','تجاذب'):p.a*p.b>0?tr('Repel','تنافر'):tr('Zero force','القوة صفر');
function readings(id,s,p){
 if(id==='rub'){
  if(p.stage<2)return objectNames(p).map((name,i)=>[name,signed(i?-s.count:s.count)+'e']);
  if(p.stage===2)return [['A','−'],['B',s.flip?'+':'−']];
  if(p.stage===5)return [[tr('Cloud base','قاعدة السحابة'),'−'],[tr('Ground total','صافي شحنة الأرض'),'0']];
  return [[tr('Material','المادة'),p.stage===3?tr('Conductor','موصل'):tr('Insulator','عازل')],[tr('Sphere','الكرة'),s.touch?'−':'0']];
 }
 if(id==='scope'){
  if(p.stage>=6)return [['A','+'],['B','−']];
  const {total,leaf}=scopeState(s,p);
  return [[tr('Total charge','الشحنة الكلية'),chargeWord(total)],[tr('Leaves','الورقتان'),chargeWord(leaf)]];
 }
 if(id==='force'){
  const e=exampleOne();
  return p.stage===3?[['B → A',fmt(e.x)+' N →'],['C → A',fmt(e.y)+' N ↑'],['ΣF',fmt(e.net,1)+' N'],['θ',fmt(e.angle,1)+'°']]:
   [['|F|',fmt(Math.abs(coulomb(p.a,p.b,p.r)),4)+' N'],[tr('Interaction','التأثير'),forceWord(p)]];
 }
 const d=dropValues(p);
 return [['E',fmt(d.field,1)+' N/C'],['|q|',d.still?Math.round(d.q/elementary)+'e':'?']];
}

/* A front elevation keeps charge signs and vector directions readable at phone size. */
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
 function ball(a,b,r,q=0){
  const g=x.createRadialGradient(a-r*.32,b-r*.44,r*.06,a,b,r);
  g.addColorStop(0,c.surface);g.addColorStop(.62,c.stage);g.addColorStop(1,c.line);
  const col=q>0?pos:q<0?neg:metal;
  dot(a,b,r,g,col);
  if(q)text(q>0?'+':'−',a,b,r*1.3/k,col);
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
 return {x,c,w,h,k,pi,pos,neg,metal,line,text,rect,dot,ball,token,arrow,dash,label};
}
function drawRub(d,s,p){
 const {x,c,w,h,k,pi,pos,neg,metal,line,text,rect,dot,ball,token,arrow,label}=d;
 const t=progress(s),r=13*k;
 if(p.stage<=1){
  const [source,target]=objectNames(p),u=w*.24,v=w*.76,cy=h*.49;
  const shift=s.count?Math.sin(t*4*pi)*28*k:0;
  const reach=s.count?Math.sin(pi*t)*w*.17:0;
  label(source,u,h*.12);label(target,v,h*.12);
  x.save();x.translate(u+reach,cy+shift);
  if(p.stage===0){
   for(let i=0;i<18;i++){
    const a=i*pi/9;
    dot(66*k*Math.cos(a),83*k*Math.sin(a),23*k,c.surface,c.brass);
   }
   rect(-72*k,-86*k,144*k,172*k,58*k,c.surface);
   for(let j=-2;j<=2;j++)line(c.line,2,[-62*k,j*30*k],[58*k,(j*30+9)*k]);
  }else{
   for(let i=-7;i<=7;i++){
    x.beginPath();x.moveTo(i*8*k,-93*k);
    x.bezierCurveTo((i*8+48)*k,-32*k,(i*8-44)*k,6*k,(i*8+3)*k,95*k);
    x.lineWidth=5*k;x.strokeStyle=i%2?c.brass:metal;x.stroke();
   }
  }
  x.restore();
  x.save();x.translate(v-reach,cy-shift);
  if(p.stage===1){
   for(let n=-6;n<=5;n++)rect(-72*k,n*15*k,121*k,8*k,4*k,neg);
   rect(38*k,-105*k,28*k,210*k,10*k,neg);
  }else{
   rect(-39*k,-109*k,78*k,218*k,26*k,metal);
   rect(-29*k,-97*k,9*k,194*k,4*k,c.line);
  }
  x.restore();
  for(let i=0;i<s.count;i++){
   const y=cy+(i-1.5)*41*k;
   token(u+reach,y+shift,1);
   const f=i===s.count-1?t:1;
   token(u+reach+(v-u-2*reach)*f,y+shift*(1-2*f)-Math.sin(pi*f)*52*k,-1);
  }
  if(t===1||!s.count){arrow(w*.425,cy,w*.575,cy,neg);text('e⁻',w/2,cy-26*k,21,neg);}
  for(const [a,n] of [[u,4-s.count],[v,4+s.count]]){
   text('+ 4',a-34*k,h*.83,19,pos);text('− '+n,a+34*k,h*.83,19,neg);
   text(n===4?tr('Neutral','متعادل'):signed(4-n)+'e',a,h*.92,18);
  }
 }else if(p.stage===2){
  const f=t*t*(3-2*t),dx=(s.from+(Number(s.flip)-s.from)*f);
  for(const sign of [-1,1]){
   const a=w*(.5+sign*.17),end=w*(.5+sign*(.295-.21*dx));
   const b=h*.23,z=h*.76,q=sign===1&&s.flip?1:-1;
   line(metal,7*k,[a-39*k,b],[a+39*k,b]);
   line(c.brass,32*k,[a,b+12*k],[end,z]);
   for(let i=0;i<4;i++){
    const u=(i+.65)/4;token(a+(end-a)*u,b+(z-b)*u,q);
   }
   text(sign<0?'A':'B',a,h*.13,20);
   const origin=(a+end)/2+sign*(s.flip?-23:23)*k;
   arrow(origin,h*.5,origin+w*.078*sign*(s.flip?-1:1),h*.5,q>0?pos:neg);
  }
  label(s.flip?tr('Unlike charges attract','الشحنتان المختلفتان تتجاذبان'):tr('Like charges repel','الشحنتان المتشابهتان تتنافران'),w/2,h*.91,w*.91);
 }else if(p.stage<=4){
  const a=w*.63,b=h*.48,R=Math.min(w*.225,h*.285);
  if(p.stage===3)ball(a,b,R);
  else rect(a-R,b-R,2*R,2*R,R,c.surface,c.brass);
  const tip=a-R-(s.touch?Math.abs(2*t-1):1)*w*.12;
  rect(tip-w*.265,b-23*k,w*.265,46*k,18*k,metal);
  for(let i=0;i<3;i++)if(!s.touch||t<.5)token(tip-18*k-i*32*k,b,-1);
  if(s.touch&&t>=.5){
   for(const i of [-1,0,1]){
    const angle=pi+i*(p.stage===3?(t-.5)*4*pi/3:.37);
    token(a+(R-15*k)*Math.cos(angle),b+(R-15*k)*Math.sin(angle),-1);
   }
  }
  label(p.stage===3?tr('Metal · conductor','فلز · موصل'):tr('Plastic · insulator','بلاستيك · عازل'),a,h*.12,w*.64);
  text(!s.touch?tr('Touch the sphere','المس الكرة'):p.stage===3?tr('Charge spreads out','تنتشر الشحنة'):tr('Charge stays near contact','تبقى الشحنة قرب موضع التلامس'),w/2,h*.89,19);
 }else{
  for(let i=-2;i<=2;i++)dot(w/2+i*60*k,h*.25-Math.cos(i)*24*k,68*k,c.line);
  rect(w*.17,h*.62,w*.66,h*.29,14*k,c.surface,metal);
  for(let i=-2;i<=2;i++){
   const a=w/2+i*56*k;
   token(a,h*.31,-1);token(a,h*.69,1);token(a,h*.84,-1);
  }
  text(tr('Charge separation','فصل الشحنات'),w*.5,h*.5,20);
 }
}
function drawScope(d,s,p){
 const {x,c,w,h,k,pi,pos,neg,metal,line,text,rect,dot,ball,token,arrow,label}=d;
 const i=p.stage,t=progress(s);
 if(i>=6){
  const R=Math.min(w*.14,h*.2),a=w*.59-R-(i===7?t*w*.084:0),b=w*.59+R+(i===7?t*w*.084:0);
  ball(a,h*.51,R);ball(b,h*.51,R);
  if(i===6||t<.65){
   const tip=a-R-16*k;
   rect(tip-Math.min(125*k,tip-2),h*.51-19*k,Math.min(125*k,tip-2),38*k,18*k,metal);
   for(let j=0;j<3;j++)token(tip-17*k-j*30*k,h*.51,-1);
  }
  for(let j=-1;j<=1;j++){
   const f=i===6?t:1;
   token(a-R*.36,h*.51+j*R*.5,1);
   token(a+R*.15+f*(b-a+R*.18),h*.51+j*R*.5,-1);
  }
  text('A  +',a,h*.21,21,pos);text('B  −',b,h*.21,21,neg);
  label(i===6?tr('Touching · net zero','متلامستان · المجموع صفر'):tr('Separated · opposite charges','منفصلتان · شحنتان متعاكستان'),w*.5,h*.87,w*.87);
  return;
 }
 const {rod,total,knob,leaf}=scopeState(s,p);
 const a=w*.51,b=h*.215,R=39*k,pivot=h*.55;
 const spread=Math.abs(leaf)*.27*(i===0?t:1);
 const height=h*.27;
 rect(a-w*.255,h*.398,w*.51,h*.496,24*k,c.surface,c.line);
 rect(a-w*.26,h*.88,w*.52,13*k,5*k,metal);
 rect(a-46*k,h*.36,92*k,21*k,5*k,c.brass);
 line(metal,11*k,[a,b],[a,pivot]);ball(a,b,R);
 if(knob)token(a,b,knob,16*k);
 for(const sign of [-1,1]){
  const u=sign*Math.sin(spread)*height;
  const z=Math.cos(spread)*height;
  line(c.brass,11*k,[a+sign*6*k,pivot],[a+sign*6*k+u,pivot+z]);
  for(let j=0;j<Math.abs(leaf);j++){
   const f=1-j*.28;
   token(a+sign*6*k+u*f,pivot+z*f,leaf,10*k);
  }
 }
 dot(a,pivot,10*k,metal);
 if(rod){
  const tip=a-R-(i===0?0:30*k);
  rect(tip-w*.274,b-19*k,w*.274,38*k,16*k,metal);
  for(let j=0;j<3;j++)token(tip-17*k-j*31*k,b,rod);
  text(tr('Rod','القضيب'),tip-w*.14,b-43*k);
 }
 if(i===3){
  const u=w*.87;
  line(metal,4,[a+4*k,h*.32],[u,h*.32],[u,h*.59]);
  for(let n=0;n<3;n++)line(metal,3,[u-(28-9*n)*k,h*.59+n*9*k],[u+(28-9*n)*k,h*.59+n*9*k]);
  token(a+(u-a)*t,h*.32,-1);text(tr('Earth','الأرض'),u,h*.76);
 }else if(i===0&&s.touch&&t<1)token(a,b+(pivot-b)*t,-1);
 label(tr('Net','الصافي')+'  '+(total>0?'+':total<0?'−':'0'),w*.82,h*.125,w*.3);
 text(!leaf?tr('Closed','منطبقتان'):tr('Leaves repel','تتنافر الورقتان'),a,h*.956,16);
}

function drawForce(d,s,p){
 const {x,c,w,h,k,pi,pos,neg,metal,line,text,rect,dot,ball,arrow,dash,label}=d;
 if(p.stage===3){
  const e=exampleOne(),a=w*.265,b=h*.48;
  const unit=Math.min(w*.119,h*.108),r=24*k;
  const scale=unit*2.75/e.x,end=a+e.x*scale,top=b-e.y*scale;
  dash([a,b],[a+unit*4,b]);dash([a,b],[a,b+3*unit]);
  dash([a,top],[end,top],[end,b]);
  arrow(a,b,end,b,neg,4*k);arrow(a,b,a,top,pos,4*k);arrow(a,b,end,top,c.ink,5*k);
  x.strokeStyle=c.ink;x.lineWidth=1.8;x.beginPath();x.arc(a,b,1.62*r,-Math.atan2(e.y,e.x),0);x.stroke();
  ball(a,b,r,1);ball(a+unit*4,b,r,-1);ball(a,b+3*unit,r,1);
  text('A',a-r*1.65,b,18);text('B',a+4*unit+r*1.65,b,18);text('C',a-r*1.65,b+3*unit,18);
  text('90 N',a-41*k,top+26*k,17,pos);
  text('101.25 N',end,b+31*k,17,neg);
  label('1.4 × 10² N  ↗',end+34*k,top-29*k,w*.38);
  text('42°',a+2.4*r,b-.82*r,16);
  text('4.0 cm',a+2*unit,b+64*k,16,metal);
  text('3.0 cm',a-45*k,b+1.66*unit,16,metal);
  text('A +6.0 µC     B −3.0 µC     C +1.5 µC',w/2,h*.936,16);
  return;
 }
 const force=Math.abs(coulomb(p.a,p.b,p.r)),sign=Math.sign(p.a*p.b);
 const a=w/2,cy=h*.245,R=27*k,sep=w*(.14+.013*p.r);
 const len=Math.min(sep-R-6,w*.5-sep-R-10)*(1-1/(1+Math.sqrt(force/12)));
 for(const n of [-1,1]){
  const q=n===-1?p.a:p.b,u=a+n*sep;
  ball(u,cy,R,q);
  text((n<0?'A  ':'B  ')+units(q,'µC'),u,h*.085,16);
  const dir=n*sign;
  if(dir)arrow(u+dir*(R+3),cy,u+dir*(R+Math.max(14,len)),cy,n<0?neg:pos,4*k);
 }
 dash([a-sep,cy+R+10],[a+sep,cy+R+10]);
 label(p.r.toFixed(1)+' cm',a,cy+R+10,w*.27);
 const left=Math.max(60,w*.12),right=w*.92,top=h*.545,bottom=h*.86;
 const max=Math.abs(coulomb(p.a,p.b,2))||1;
 const px=cm=>left+(cm-2)*(right-left)/10;
 const py=f=>bottom-(bottom-top)*f/max;
 text(tr('Force against distance','القوة بدلالة المسافة'),w/2,h*.465,17);
 for(const ratio of [0,.5,1]){
  const y=py(max*ratio);
  line(c.line,1,[left,y],[right,y]);
  text(fmt(max*ratio,2),left/2,y,14,metal,left-8);
 }
 text('|F| (N)',left/2,top-23*k,14);
 for(let cm=2;cm<=12;cm+=2){
  line(c.line,1,[px(cm),bottom],[px(cm),top]);
  text(String(cm),px(cm),bottom+17*k,14);
 }
 line(metal,1.8,[left,top],[left,bottom],[right,bottom]);
 text('r (cm)',(left+right)/2,h*.969,14);
 x.lineWidth=3;x.strokeStyle=neg;x.beginPath();
 for(let j=0;j<=200;j++){
  const cm=2+j*.05;
  x.lineTo(px(cm),py(Math.abs(coulomb(p.a,p.b,cm))));
 }
 x.stroke();
 const y=py(force);
 dash([px(p.r),bottom],[px(p.r),y],[left,y]);
 dot(px(p.r),y,7*k,pos,c.stage);
}
function drawDrop(d,s,p){
 const {c,w,h,k,pos,neg,metal,line,text,rect,dot,ball,arrow,dash,label}=d;
 const data=dropValues(p),u=w*.47,cy=h*.5,dropY=cy-h*.25*s.y;
 for(const sign of [-1,1]){
  const y=cy+sign*h*.347,col=sign>0?pos:neg;
  rect(w*.1,y-14*k,w*.74,28*k,7*k,p.volts?col:metal);
  for(let j=1;j<=7;j++)text(p.volts?(sign>0?'+':'−'):'0',w*(.1+.092*j),y,19,c.stage);
 }
 for(const a of [.17,.27,.67,.77]){
  if(p.volts)arrow(w*a,h*.745,w*a,h*.255,neg,1.8*k);
 }
 const dist=w*.89;
 dash([dist,h*.155],[dist,h*.415]);dash([dist,h*.585],[dist,h*.845]);
 text('1.2',dist,h*.47,15);text('cm',dist,h*.54,15);
 const down=clamp(.138*p.weight/2.4,.075,.19)*h;
 const up=Math.min(h*.2,down*p.volts/data.balance);
 const R=22*k;
 const start=Math.min(h*.735,Math.max(h*.265,dropY));
 if(p.volts)arrow(u-27*k,start,u-27*k,Math.max(h*.2,start-up),neg,3.5*k);
 arrow(u+27*k,start,u+27*k,Math.min(h*.8,start+down),pos,3.5*k);
 text('qE',u-60*k,start-16*k,17,neg);
 text('F',u+53*k,start+12*k,17,pos);
 ball(u,dropY,R,1);
 label(data.still?tr('Balanced','متّزنة'):data.direction>0?tr('Rises','ترتفع'):tr('Falls','تهبط'),u,h*.061);
 text(tr('Plate voltage','جهد اللوحين')+'  '+isolate(fmt(p.volts,1)+' V'),u,h*.94,17);
}

const kits={},panels={};
const math=s=>'<bdi dir="ltr">'+s+'</bdi>';
const metric=(title,value)=>'<div><strong>'+title+'</strong>'+math(value)+'</div>';
const note=s=>'<p class="note">'+s+'</p>';
function detail(id,s,p){
 if(id==='rub'){
  if(p.stage<=1)return metric(tr('Electrons transferred','الإلكترونات المنتقلة'),String(s.count))+
   metric(tr('Net charge','صافي الشحنة'),'0')+note(tr('Counts represent a small model. Only electrons move between objects.','الأعداد تمثيلية. تنتقل الإلكترونات وحدها بين الجسمين.'));
  if(p.stage===2)return metric(tr('Strip A','الشريط A'),'−')+metric(tr('Strip B','الشريط B'),s.flip?'+':'−');
  if(p.stage===5)return note(tr('Electrons move away from the surface. Positive charge remains near the surface.','تظهر شحنة موجبة قرب السطح وتبتعد الإلكترونات عنه.'));
  return note(tr('The rod transfers electrons by contact.','ينقل القضيب إلكترونات بالتلامس.'));
 }
 if(id==='scope'){
  if(p.stage>=6)return metric(tr('Near sphere','الكرة القريبة'),'A  +')+metric(tr('Far sphere','الكرة البعيدة'),'B  −');
  const {total,leaf,knob}=scopeState(s,p);
  const sign=q=>q>0?'+':q<0?'−':'0';
  return metric(tr('Knob','القرص'),sign(knob))+metric(tr('Leaves','الورقتان'),sign(leaf)+'    '+sign(leaf))+
   metric(tr('Net charge','صافي الشحنة'),sign(total))+
   (p.stage===1?note(!s.test?tr('Rod away. Compare this starting spread.','القضيب بعيد. قارن بالحالة الابتدائية.'):s.test<0?tr('More electrons move into the leaves.','تنتقل إلكترونات إضافية إلى الورقتين.'):tr('Electrons move toward the knob.','تتجه الإلكترونات نحو القرص.')):'');
 }
 if(id==='force'){
  if(p.stage===3){
   const e=exampleOne();
   return metric(tr('Right','يمينًا'),fmt(e.x)+' N')+metric(tr('Up','إلى أعلى'),fmt(e.y)+' N')+
    metric(tr('Net force on A','محصّلة القوى على A'),'√(101.25² + 90²) ≈ '+fmt(e.net,2)+' N')+
    metric(tr('Above AB','فوق المستقيم AB'),'tan⁻¹(90 / 101.25) ≈ '+fmt(e.angle,1)+'°')+
    note(tr('Keep both components to get 140 N. Rounding first to 100 N gives 130 N.','المحصّلة 140 N عند التقريب في النهاية. تقريب المركّبة الأفقية أولًا إلى 100 N يعطي محصّلة مقدارها 130 N.'));
  }
  const f=coulomb(p.a,p.b,p.r);
  return metric(math('F = K q<sub>A</sub> q<sub>B</sub> / r²'),'K = 9.0 × 10⁹ N·m²/C²')+
   metric(tr('Force magnitude','مقدار القوة'),'9.0 × 10⁹ × '+Math.abs(p.a)+' × '+Math.abs(p.b)+' × 10⁻¹² / '+(p.r/100).toFixed(3)+'²')+
   metric(forceWord(p),'|F| ≈ '+fmt(Math.abs(f),4)+' N');
 }
 const d=dropValues(p);
 return metric('E = V / d',fmt(p.volts,1)+' / 0.012 ≈ '+(d.field===37500?'3.75 × 10⁴':fmt(d.field,1))+' N/C')+
  (d.still?metric('q = F / E',p.weight.toFixed(1)+' × 10⁻¹⁴ / '+fmt(d.field,1)+'<br>'+fmt(d.q*1e19,1)+' × 10⁻¹⁹ C = '+Math.round(d.q/elementary)+'e'):
    metric(tr('Adjust voltage','عدّل الجهد'),d.direction<0?'V ↑':'V ↓'))+
  note(math('e = 1.60 × 10⁻¹⁹ C')+' · '+math('1 C = 6.24 × 10¹⁸ e'));
}
function buttons(id,s,p){
 const btn=(key,label,prime=false,pressed=null,disabled=false)=>
  '<button class="btn'+(prime?' primary':'')+'" type="button" data-action="'+key+'"'+
  (pressed===null?'':' aria-pressed="'+pressed+'"')+(disabled?' disabled':'')+'>'+label+'</button>';
 const choose=(key,title,step)=>btn(key,title,false,p.stage===step);
 const next=(title)=>btn('next',title,true);
 if(id==='rub'){
  if(p.stage<2)return choose('0',tr('Rod','القضيب'),0)+choose('1',tr('Comb','المشط'),1)+btn('rub',tr('Rub','ادلك'),true,null,s.count===4)+btn('reset',tr('Neutralize','عادِل الشحنة'));
  if(p.stage===2)return btn('flip',tr('Reverse strip B','اعكس شحنة B'),true);
  if(p.stage===5)return btn('0',tr('Rub again','ادلك مجددًا'));
  return choose('3',tr('Metal','فلز'),3)+choose('4',tr('Plastic','بلاستيك'),4)+btn(s.touch?'reset':'touch',s.touch?tr('Reset sphere','أعد الكرة'):tr('Touch sphere','المس الكرة'),true);
 }
 if(id==='scope'){
  if(p.stage===0)return btn(s.touch?'reset':'touch',s.touch?tr('Neutralize','عادِل الشحنة'):tr('Touch with rod','المس القرص بالقضيب'),true)+btn('1',tr('Test rods','اختبر القضيبين'))+btn('2',tr('Induction','الحث'));
  if(p.stage===1)return btn('minus',tr('Negative rod','قضيب سالب'),false,s.test===-1)+btn('away',tr('Remove','أبعده'),false,!s.test)+btn('plus',tr('Positive rod','قضيب موجب'),false,s.test===1);
  const action=[null,null,tr('Ground','صِل بالأرض'),tr('Disconnect Earth','افصل التأريض'),tr('Remove rod','أبعد القضيب'),tr('Two spheres','كرتان'),tr('Separate spheres','افصل الكرتين')];
  return p.stage===7?btn('6',tr('Repeat','كرّر')):next(action[p.stage]);
 }
 if(id==='force'){
  if(p.stage===3)return btn('0',tr('Two charges','شحنتان'));
  return btn('double',tr('Double r','ضاعف المسافة'),false,null,p.r>6)+btn('half',tr('Halve r','نصّف المسافة'),false,null,p.r<4||p.r%1!==0)+btn('3',tr('Example 1','مثال 1'),true);
 }
 return btn('balance',tr('Balance drop','وازن القطرة'),true)+btn('new',tr('Another drop','قطرة أخرى'))+btn('1',tr('Example 5','مثال 5'));
}
function refresh(id,s,p){
 const ui=panels[id];if(!ui)return;
 const content=detail(id,s,p),controls=buttons(id,s,p);
 if(content!==ui.content){ui.info.innerHTML=content;ui.content=content;}
 if(controls!==ui.controls){ui.buttons.innerHTML=controls;ui.controls=controls;}
 if(id==='force'){
  const section=$('#sk-force-a').closest('.group');
  if(section.hidden!==(p.stage===3))section.hidden=p.stage===3;
 }
}
function input(id,key,value){
 const el=$('#sk-'+id+'-'+key);
 el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));
}
function operate(id,key){
 const kit=kits[id],p=kit.P,s=kit.state;
 if(/^\d+$/.test(key))kit.goBeat(+key);
 else if(key==='next')kit.goBeat(p.stage+1);
 else if(key==='reset')resetState(s);
 else if(key==='rub'){s.t=0;s.count=Math.min(4,s.count+1);}
 else if(key==='flip'){s.t=0;s.from=Number(s.flip);s.flip=!s.flip;}
 else if(key==='touch'){s.t=0;s.touch=true;}
 else if(key==='minus'||key==='plus'||key==='away')s.test=key==='minus'?-1:key==='plus'?1:0;
 else if(key==='double'||key==='half')input('force','r',p.r*(key==='double'?2:.5));
 else if(key==='balance')input('drop','volts',Math.round(dropValues(p).balance*2)/2);
 else if(key==='new'){
  const old=p.n;
  if(p.stage!==3)kit.goBeat(3);
  const order=[4,2,3,6];
  p.n=order[(order.indexOf(old)+1)%order.length];
  s.y=0;input('drop','volts',300);
 }
 refresh(id,s,p);
}

/* Keep all ten questions and the same choice order when switching languages. */
const GEN=[
 [pair('Two negatively charged strips hang freely. What happens?','عُلّق شريطان سالبا الشحنة بحرية. ماذا يحدث؟'),
  [pair('They repel.','يتنافران.'),pair('They attract.','يتجاذبان.'),pair('Both become neutral.','يتعادلان.'),pair('No force acts.','لا تؤثر قوة.')],
  pair('Like charges repel each other.','تتنافر الشحنات المتشابهة.')],
 [pair('Rubber gains negative charge from wool. What moved into the rubber?','اكتسب المطاط شحنة سالبة بالدلك بالصوف. ما الذي انتقل إلى المطاط؟'),
  [pair('Electrons','الإلكترونات'),pair('Protons','البروتونات'),pair('Neutral atoms','ذرّات متعادلة'),pair('Positive charges','شحنات موجبة')],
  pair('Electrons transfer between the objects.','تنتقل الإلكترونات بين الجسمين.')],
 [pair('Which material lets charge spread easily?','أيّ المواد تسمح بانتشار الشحنة بسهولة؟'),
  [pair('Metal','الفلز'),pair('Plastic','البلاستيك'),pair('Rubber','المطاط'),pair('All equally','جميعها بالتساوي')],
  pair('Charge moves freely through a conductor.','تتحرك الشحنات بحرية في الموصل.')],
 [pair('Hold a negative rod nearby. Ground a neutral electroscope. Disconnect Earth, then remove the rod. Which charge remains?','قرّب قضيبًا سالبًا من كشّاف متعادل ثم صِله بالأرض. افصل التأريض ثم أبعد القضيب. ما شحنة الكشّاف؟'),
  [pair('Positive','موجبة'),pair('Negative','سالبة'),pair('Zero','صفر'),pair('It alternates.','تتناوب إشارتها.')],
  pair('The rod repels electrons into Earth.','يدفع القضيب الإلكترونات نحو الأرض.')],
 [pair('Double the separation. Keep both charges fixed. What is the new force magnitude?','ضاعف المسافة مع ثبات الشحنتين. ما مقدار القوة الجديد؟'),
  ['F / 4','F / 2','2F','4F'],pair('Doubling distance quadruples the denominator.','مضاعفة المسافة تجعل المقام أربعة أمثاله.')],
 [pair('Double only the first charge. What happens to the force magnitude?','ضاعف الشحنة الأولى فقط. كيف يتغيّر مقدار القوة؟'),
  ['2F','4F','F / 2','F'],pair('Force scales directly with either charge.','تتناسب القوة طرديًا مع كل شحنة.')],
 [pair('Charges are +6.0 µC and −3.0 µC. Their separation is 4.0 cm. Find the magnitude to one decimal.','شحنتان مقدارهما +6.0 µC و−3.0 µC تفصل بينهما مسافة 4.0 cm. احسب مقدار القوة لأقرب عُشر.'),
  ['101.3 N','0.0101 N','4.05 N','−101.3 N'],pair('Square the distance in metres.','ربّع المسافة بعد تحويلها إلى أمتار.')],
 [pair('Forces act along one line. One pulls 101 N right. Another pulls 90 N left. Find the net force.','تؤثر قوتان على خط واحد، إحداهما 101 N يمينًا والأخرى 90 N يسارًا. ما المحصّلة؟'),
  [pair('11 N right','11 N يمينًا'),pair('191 N right','191 N يمينًا'),pair('11 N left','11 N يسارًا'),pair('191 N left','191 N يسارًا')],
  pair('Subtract opposing forces and keep direction.','اطرح المقدارين وخذ اتجاه القوة الأكبر.')],
 [pair('Plates are 1.2 cm apart. Voltage is 450 V. Find the field strength.','المسافة بين اللوحين 1.2 cm، والجهد 450 V. احسب شدة المجال.'),
  ['3.75 × 10⁴ N/C','375 N/C','5.4 N/C','3.75 × 10³ N/C'],pair('Divide 450 V by 0.012 m.','اقسم 450 V على 0.012 m.')],
 [pair('A drop hangs still. Weight is 2.4 × 10⁻¹⁴ N. Field strength is 3.75 × 10⁴ N/C. Find its charge magnitude.','قطرة ساكنة وزنها 2.4 × 10⁻¹⁴ N في مجال شدته 3.75 × 10⁴ N/C. ما مقدار شحنتها؟'),
  ['4e','0.4e','40e','6.4e'],pair('Divide weight by field, then by e.','اقسم الوزن على شدة المجال ثم على الشحنة الأولية.')]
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
 return lang==='ar'?t.replace(/[+−]?\d+(?:\.\d+)?(?: × 10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)?(?: (?:N\/C|µC|cm|N|V|m))?/g,isolate):t;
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

const painters={rub:drawRub,scope:drawScope,force:drawForce,drop:drawDrop};
function model(id){
 return {
  init(p){
   Object.assign(p,specs[id].beats[0].set);
   const s={};resetState(s);return s;
  },
  act(name,s){resetState(s);},
  onParam(key,value,s){if(id==='drop')s.y=0;},
  step(dt,p,s){tick(id,s,p,dt);},
  readout(s,p){refresh(id,s,p);return readings(id,s,p);},
  draw2d(x,v,c,s,p){
   x.save();painters[id](instruments(x,v,c),s,p);x.restore();
  }
 };
}
function setup(id){
 const host=$('#p-'+id);
 const kit=kits[id]=SimKit.mount(host,{id,lang,title:names[id],...specs[id],module:model(id),
  ui:{en:{explore:'Explore',restartStory:'Guided scenes',free:'Try the controls below the diagram.'},
   ar:{explore:'استكشف',restartStory:'المشاهد',free:'جرّب أدوات التحكم أسفل الرسم.'}}});
 const bar=host.querySelector('.transport');
 const info=document.createElement('div'),buttons=document.createElement('div');
 info.className='measure';buttons.className='experiment';
 panels[id]={info,buttons};
 bar.before(info,buttons);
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
  const key=button.dataset.action;operate(id,key);
  if(!button.isConnected)(buttons.querySelector('[data-action="'+key+'"]:enabled')||buttons.querySelector('button:enabled'))?.focus({preventScroll:true});
 };
 if(id==='rub'){
  // One completed swipe transfers one model electron.
  let point=null;
  kit.el.addEventListener('pointerdown',e=>{
   if(kit.P.stage>1)return;
   kit.el.setPointerCapture(e.pointerId);point=[e.clientX,e.clientY];
  });
  kit.el.addEventListener('pointermove',e=>{
   if(!point||Math.hypot(point[0]-e.clientX,point[1]-e.clientY)<38)return;
   point=null;
   if(kit.state.count<4)operate('rub','rub');
  });
  for(const type of ['pointerup','pointercancel'])kit.el.addEventListener(type,()=>point=null);
 }
 localize(id);
}
function localize(id){
 const host=$('#p-'+id),kit=kits[id];
 if(host.querySelector('.panel').lang!==lang)kit.setLang(lang);
 host.lang=lang;
 host.setAttribute('aria-label',names[id][lang]);
 host.querySelector('.related').innerHTML='<span>'+tr('See also','انظر أيضًا')+'</span>'+
  '<a href="hands-on-fields.html">'+tr('Electric Fields','المجالات الكهربائية')+'</a>'+
  '<a href="capacitors-lab.html">'+tr('Capacitors','المكثّفات')+'</a>';
 refresh(id,kit.state,kit.P);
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
 const title=tr("Charge and Coulomb's Law",'الشحنة وقانون كولوم');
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
