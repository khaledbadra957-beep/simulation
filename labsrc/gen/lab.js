/* =========================================================
   GENERATORS AND TRANSFORMERS — Calm Edition (Inspire Physics G12, Module 21, Lessons 1–2).
   Separate 3D and 2D screens per topic + tap-a-part cards in 2D & 3D + 2D/3D view switch.
   All physics, worked Examples 1–2, guided stories, Arabic text, sound blips, and 10 Challenge questions preserved verbatim.
   ========================================================= */
const pair=(en,ar)=>({en,ar}), tr=(en,ar)=>lang==='ar'?ar:en;
let lang='en';
try { if(localStorage.getItem('site-lang')==='ar')lang='ar'; } catch {}
const tau=2*Math.PI, rad=degrees=>degrees*tau/360;
const pretty=(x,n=3)=>String(+x.toFixed(n)).replace('-','−');
const gnClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const param=(id,en,ar,min,max,step,value,fmt)=>({id,label:pair(en,ar),min,max,step,value,fmt});
const beat=(en,ar,a,b,set,cam='observer')=>({label:pair(en,ar),caption:pair(a,b),set,cam,play:false,act:'start'});
const example1={v:7,B:.08,L:.2,R:.5};
const example2={Np:200,Ns:3000,Vp:90,Is:2};

/* ---------- Preserved specs, params, and guided stories ---------- */
const specs={
 wire:{
  params:[
   param('v','Wire velocity v','سرعة السلك المتجهة v',-14,14,.5,7,v=>v.toFixed(1)+' m/s'),
   param('B','Field B','المجال B',.01,.16,.01,.08,v=>v.toFixed(2)+' T'),
   param('L','Length L','الطول L',.1,.5,.01,.2,v=>v.toFixed(2)+' m'),
   param('R','Resistance R','المقاومة R',.1,2,.05,.5,v=>v.toFixed(2)+' Ω')
  ],
  beats:[
   beat('Example 1 · Pull right','مثال 1 · السحب يمينًا','Press Play or drag the wire. Use 0.11 V for current.','اضغط تشغيل أو اسحب السلك. استخدم القيمة المقرّبة 0.11 V لحساب التيار.',example1),
   beat('Reverse the motion','اعكس الحركة','Use the right-hand rule. Point your thumb along motion. Fingers follow the field. Your palm faces the current direction.','طبّق قاعدة اليد اليمنى. وجّه الإبهام مع الحركة والأصابع مع المجال. يشير باطن الكف إلى اتجاه التيار الحثي.',{...example1,v:-7}),
   beat('Stop the wire','أوقف السلك','The wire stops cutting field lines. Both readings fall to zero.','لم يعد السلك يقطع خطوط المجال. تصبح القراءتان صفرًا.',{...example1,v:0}),
   beat('Change resistance','غيّر المقاومة','Double the resistance. Compare voltage and current.','ضاعف المقاومة وقارن بين الجهد والتيار.',{...example1,R:1})
  ]
 },
 ac:{
  params:[
   param('angle','Crank angle θ','زاوية الذراع θ',0,360,1,55,v=>v+'°'),
   param('speed','Side speed','سرعة ضلع الملف',0,14,.5,7,v=>v.toFixed(1)+' m/s')
  ],
  beats:[
   beat('Turn the crank','أدر الذراع','Move the angle slider. Follow the dot on the graph.','حرّك منزلق الزاوية وتتبّع النقطة على الرسم.',{angle:55,speed:7}),
   beat('Zero EMF','القوة الدافعة تساوي صفرًا','The loop is perpendicular to the field.','مستوى الحلقة عمودي على المجال.',{angle:0,speed:7}),
   beat('Peak EMF','القيمة العظمى','The loop is parallel to the field. Current magnitude also peaks.','مستوى الحلقة موازٍ للمجال. تبلغ شدة التيار قيمتها العظمى أيضًا.',{angle:90,speed:7}),
   beat('Reverse the current','انعكاس التيار','Turn another half turn. The current reverses direction.','أدر الذراع نصف دورة أخرى. ينعكس اتجاه التيار.',{angle:270,speed:7}),
   beat('Slip rings','حلقتا الانزلاق','Each brush touches one ring. Press Play to follow both contacts.','تلامس كل فرشاة حلقة واحدة. اضغط تشغيل لمتابعة نقطتي التلامس.',{angle:45,speed:7},'zoom'),
   beat('Effective voltage','الجهد الفعّال','Turn faster. Multiply peak voltage by 0.707. Apply this factor to peak current.','زد السرعة. اضرب الجهد الأعظمي في 0.707. ينطبق العامل نفسه على شدة التيار العظمى.',{angle:90,speed:14})
  ]
 },
 lenz:{
  params:[],
  beats:[
   beat('Open circuit','دائرة مفتوحة','Press Play to turn the crank. The bulb stays dark.','اضغط تشغيل لتدوير الذراع. يبقى المصباح مطفأً.',{mode:0,closed:0}),
   beat('Connect the bulb','صِل المصباح','Induced current opposes the change. Turning now takes more effort.','يعاكس التيار الحثي التغيّر المسبّب له. يتطلّب التدوير الآن جهدًا أكبر.',{mode:0,closed:1}),
   beat('Continuous aluminium ring','حلقة ألومنيوم متصلة','Switch on the electromagnet. The changing field launches the ring.','شغّل المغناطيس الكهربائي. يدفع المجال المتغيّر الحلقة إلى أعلى.',{mode:1,closed:1}),
   beat('Cut ring','حلقة مشقوقة','The cut breaks the current path. The ring stays down.','يقطع الشق مسار التيار. تبقى الحلقة في مكانها.',{mode:1,closed:0}),
   beat('Solid plate','صفيحة مصمتة','Release the metal plate. Eddy currents oppose its motion.','أفلت الصفيحة المعدنية. تعاكس التيارات الدوامية حركتها.',{mode:2,closed:1}),
   beat('Slotted plate','صفيحة مشقوقة','Slots interrupt eddy current paths. The plate swings longer.','تقطع الشقوق مسارات التيارات الدوامية. يستمر التأرجح مدة أطول.',{mode:2,closed:0})
  ]
 },
 transformer:{
  params:[
   param('Np','Primary turns Nₚ','لفات الملف الابتدائي Nₚ',100,3000,100,200),
   param('Ns','Secondary turns Nₛ','لفات الملف الثانوي Nₛ',100,3000,100,3000),
   param('Vp','Primary voltage Vₚ','الجهد الابتدائي Vₚ',10,180,5,90,v=>v.toFixed(1)+' V'),
   param('Is','Secondary current Iₛ','التيار الثانوي Iₛ',.5,5,.5,2,v=>v.toFixed(1)+' A')
  ],
  beats:[
   beat('Example 2 · Step up','مثال 2 · رفع الجهد','Divide 3000 turns by 200. Multiply 90.0 V by that ratio.','اقسم 3000 لفة على 200 لفة. اضرب 90.0 V في النسبة الناتجة.',example2),
   beat('Find primary current','احسب التيار الابتدائي','Use the same ratio for Iₚ/Iₛ. Multiply 2.0 A by 15.','استخدم النسبة نفسها للتيار الابتدائي إلى الثانوي. اضرب 2.0 A في 15.',example2,'ride'),
   beat('Swap the coils','بدّل الملفين','Fewer secondary turns reduce voltage. Compare the two currents.','ينخفض الجهد عندما تقلّ لفات الملف الثانوي. قارن التيارين.',{...example2,Np:3000,Ns:200}),
   beat('Equal turns','لفات متساوية','Both coils have equal turns. Compare the two voltages.','يتساوى عدد لفات الملفين. قارن بين الجهدين.',{...example2,Ns:200})
  ]
 }
};

/* ---------- Preserved Physics ---------- */
// The worked example divides the rounded EMF by R. Preserve small nonzero readings.
function wireValues(p){
 const exact=p.B*p.L*Math.abs(p.v);
 const emf=+exact.toPrecision(2);
 return {emf,current:+(emf/p.R).toPrecision(2)};
}
// One loop with two active sides moving through the Example 1 field.
function acValues(s,p){
 const peak=2*example1.B*example1.L*p.speed;
 const instant=peak*Math.sin(rad(s.angle));
 return {peak,instant,effective:.707*peak};
}
function transformerValues(p){
 const ratio=p.Ns/p.Np;
 return {ratio,voltage:ratio*p.Vp,current:ratio*p.Is,
  kind:ratio===1?tr('Equal turns','لفات متساوية'):ratio>1?tr('Step-up','رافع للجهد'):tr('Step-down','خافض للجهد')};
}
const modes=[pair('Load','الحِمل'),pair('Ring','الحلقة'),pair('Brake','المكبح')];
const samples=[
 [pair('Open','مفتوحة'),pair('Connected','موصولة')],
 [pair('Cut','مشقوقة'),pair('Continuous','متصلة')],
 [pair('Slotted','مشقوقة'),pair('Solid','مصمتة')]
];
function effect(p){
 return [
  [tr('Less effort','جهد أقل'),tr('More effort','جهد أكبر')],
  [tr('No jump','لا تقفز'),tr('Ring jumps','تقفز الحلقة')],
  [tr('Weaker braking','كبح أضعف'),tr('Stronger braking','كبح أقوى')]
 ][p.mode][p.closed];
}
function brightness(s,p){
 const speed=p.speed??4;
 return Math.min(1,Math.pow(speed/14,.72)*Math.abs(Math.sin(rad(s.angle))));
}
function start(s){
 Object.assign(s,{time:0,angle:55,x:0,lift:0,swing:.8,tone:0});
}
function advance(baseId,dt,p,s,snd){
 s.time+=dt;
 if(baseId==='wire'){
  s.x+=dt*p.v*.13;
  if(Math.abs(s.x)>1.55)s.x=-Math.sign(s.x)*1.55;
 }else if(baseId==='ac'||(baseId==='lenz'&&!p.mode)){
  const speed=baseId==='ac'?p.speed:(p.closed?4:9);
  s.angle=(s.angle+dt*speed*18)%360;
  if(speed&&snd.on&&s.time>=s.tone){snd.blip(70+speed*6,.14,.024);s.tone=s.time+.14;}
 }else if(baseId==='lenz'){
  const t=Math.min(1,s.time/1.45);
  s.lift=p.mode===1&&p.closed?4*t*(1-t):0;
  if(p.mode===2)s.swing=.8*Math.cos(s.time*4)*Math.exp(-s.time*(p.closed?1.7:.19));
 }
}

/* Calm readouts: <= 3 rows per screen, plain words with symbols */
function readings(baseId,s,p){
 if(baseId==='wire'){
  const w=wireValues(p);
  const dir=p.v===0?tr('None (stopped)','لا يوجد (متوقف)'):p.v>0?tr('⊗ Into page','⊗ إلى الداخل'):tr('⊙ Out of page','⊙ إلى الخارج');
  return [
   [tr('Induced EMF (BLv)','القوة الدافعة (BLv)'),pretty(w.emf,6)+' V'],
   [tr('Current I (EMF/R)','التيار I (EMF/R)'),pretty(w.current,6)+' A'],
   [tr('Current direction','اتجاه التيار'),dir]
  ];
 }
 if(baseId==='ac'){
  const a=acValues(s,p);
  return [
   [tr('Instant EMF (at θ)','الجهد اللحظي (عند θ)'),pretty(a.instant,4)+' V ('+Math.round(s.angle)+'°)'],
   [tr('Peak voltage Vₘₐₓ','الجهد الأعظمي Vₘₐₓ'),pretty(a.peak,4)+' V'],
   [tr('Effective Vₑff (0.707 Vₘₐₓ)','الجهد الفعّال Vₑff'),pretty(a.effective,4)+' V']
  ];
 }
 if(baseId==='lenz'){
  return [
   [tr('Demo & setup','التجربة والإعداد'),modes[p.mode][lang]+' · '+samples[p.mode][p.closed][lang]],
   [tr('Opposing effect','الأثر المعاكس'),effect(p)]
  ];
 }
 const t=transformerValues(p);
 return [
  [tr('Secondary voltage Vₛ','الجهد الثانوي Vₛ'),pretty(t.voltage)+' V'],
  [tr('Primary current Iₚ','التيار الابتدائي Iₚ'),pretty(t.current,4)+' A'],
  [tr('Ratio Nₛ/Nₚ & type','النسبة Nₛ/Nₚ والنوع'),pretty(t.ratio,4)+' · '+t.kind]
 ];
}

/* ---------- 3D Apparatus & Part Tagging ---------- */
const materials={
 wood:0xc58e55,edge:0x98532e,steel:0x94a8b7,iron:0x354951,copper:0xe57d38,
 brass:0xe8b657,north:0xd4353e,south:0x2266bc,ceramic:0xf5ead5,
 carbon:0x25323e,teal:0x087b83,amber:0xffbf30,aluminium:0xd3e1ec
};
function mkHitMat(T){return new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide})}
function tagPart(obj,partId){
 if(!obj)return;
 obj.userData.part=partId;
 if(obj.traverse)obj.traverse(m=>{if(m.isMesh)m.userData.part=partId});
}
function workshop(T,scene){
 scene.add(new T.HemisphereLight(0xfff7ed,0xb7cee4,.56));
 for(const [x,y,z,intensity] of [[4,8,6,.54],[-5,4,-3,.35]]){
  const light=new T.DirectionalLight(0xffffff,intensity);
  light.position.set(x,y,z);scene.add(light);
 }
 const mats={};
 function surface(key){
  if(typeof key!=='string')return key;
  if(!mats[key])mats[key]=new T.MeshStandardMaterial({
   color:materials[key],roughness:.4,metalness:['steel','aluminium','copper','brass'].includes(key) ? .35 : .06
  });
  return mats[key];
 }
 function place(parent,obj,x=0,y=0,z=0){obj.position.set(x,y,z);parent.add(obj);return obj;}
 const group=(parent,...p)=>place(parent,new T.Group(),...p);
 const mesh=(parent,shape,key,...p)=>place(parent,new T.Mesh(shape,surface(key)),...p);
 const box=(parent,key,w,h,d,...p)=>mesh(parent,new T.BoxGeometry(w,h,d),key,...p);
 function cylinder(parent,key,r,h,x,y,z,axis='y',segments=32){
  const m=mesh(parent,new T.CylinderGeometry(r,r,h,segments),key,x,y,z);
  if(axis==='x')m.rotation.z=Math.PI/2;
  if(axis==='z')m.rotation.x=Math.PI/2;
  return m;
 }
 function cable(parent,key,points,r=.038){
  const path=new T.CurvePath();
  for(let i=1;i<points.length;i++)path.add(new T.LineCurve3(new T.Vector3(...points[i-1]),new T.Vector3(...points[i])));
  return mesh(parent,new T.TubeGeometry(path,Math.max(30,points.length*10),r,10,false),key);
 }
 function arc(parent,key,r,t,x,y,z,open=0){
  const ring=mesh(parent,new T.TorusGeometry(r,t,10,48,tau-open),key,x,y,z);
  ring.rotation.x=Math.PI/2;ring.rotation.z=Math.PI/2+open/2;return ring;
 }
 function mark(parent,label,x,y,z,size=.5){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d');ctx.font='bold 102px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle=label==='N'?'#a5242c':'#174fa5';
  ctx.beginPath();ctx.arc(64,64,63,0,tau);ctx.fill();
  ctx.fillStyle='#ffffff';ctx.fillText(label,64,69);
  const sprite=place(parent,new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas),depthTest:false,depthWrite:false})),x,y,z);
  sprite.renderOrder=2;sprite.scale.set(size,size,1);sprite.raycast=()=>{};return sprite;
 }
 function arrow(parent,key,dir,len,...pos){
  return place(parent,new T.ArrowHelper(new T.Vector3(...dir),new T.Vector3(),len,materials[key],.24,.18),...pos);
 }
 function board(parent,width,depth,y){
  box(parent,'edge',width,.18,depth,0,y-.18,0);
  box(parent,'wood',width+.045,.1,depth+.04,0,y-.05,0);
  for(const x of [-1,1])for(const z of [-1,1]){
   const u=x*(width/2-.24),v=z*(depth/2-.22);
   cylinder(parent,'steel',.076,.025,u,y,v,'y',8);
   box(parent,'iron',.105,.008,.016,u,y+.015,v);
   cylinder(parent,'carbon',.22,.18,u,y-.35,v);
  }
 }
 return {group,mesh,box,cylinder,cable,arc,mark,arrow,board,surface,place};
}

function generator(T,g,parent,forLenz){
 const {box,cylinder,group,cable,mesh,mark,board,place}=g;
 const pMag='magnet', pCoil=forLenz?'motion':'coil', pRings=forLenz?'sample':'rings', pLamp=forLenz?'sample':'lamp';
 board(parent,9.6,5.2,-2);
 const rotor=group(parent);
 const axle=cylinder(rotor,'steel',.116,8.15,0,0,0,'x');tagPart(axle,pCoil);
 for(const x of [-2.85,2.01]){
  box(parent,'iron',.76,.14,.86,x,-1.93,0);
  box(parent,'steel',.32,1.88,.44,x,-.95,0);
  cylinder(parent,'iron',.33,.38,x,0,0,'x');
  cylinder(parent,'brass',.23,.45,x,0,0,'x');
  for(const z of [-.32,.32])cylinder(parent,'steel',.07,.05,x,-1.84,z,'y',6);
 }
 const crankG=group(rotor);
 box(crankG,'steel',.2,1.27,.22,-4,.54,0);
 for(const y of [0,1.13])cylinder(crankG,'steel',.16,.22,-4,y,0,'x');
 cylinder(crankG,'edge',.17,1.04,-4.6,1.13,0,'x');
 cylinder(crankG,'brass',.18,.12,-4.16,1.13,0,'x');
 tagPart(crankG,pCoil);

 const plain=[];
 for(const sign of [1,-1]){
  const key=sign===1?'north':'south',pole=group(parent,-.47,0,0);
  const shape=new T.Shape();
  shape.moveTo(-1.27,-1.07);
  shape.quadraticCurveTo(-2.3,0,-1.27,1.07);
  shape.lineTo(-1.75,1.07);shape.quadraticCurveTo(-2.78,0,-1.75,-1.07);shape.closePath();
  const m=mesh(pole,new T.ExtrudeGeometry(shape,{depth:1.62,bevelThickness:.035,bevelSize:.035,bevelSegments:3}),key,-.81*sign,0,0);
  m.rotation.y=sign*Math.PI/2;
  plain.push(m,box(pole,key,1.65,.94,.48,0,-1.51,sign*1.57));
  box(pole,'steel',1.98,.11,.94,0,-1.94,sign*1.58);
  mark(pole,sign===1?'N':'S',0,1.42,sign*1.62,.69);
  tagPart(pole,pMag);
 }
 const coil=group(rotor);
 cable(coil,'copper',[[2.62,.31,0],[2.5,.2,0],[1.29,.2,0],[1.29,1.26,0],[1.19,1.36,0],[-2.04,1.36,0],[-2.14,1.26,0],[-2.14,-1.26,0],[-2.04,-1.36,0],[1.19,-1.36,0],[1.29,-1.26,0],[1.29,-.2,0],[3.25,-.2,0],[3.42,-.31,0]],.085);
 for(const x of [-2.14,1.29])cylinder(rotor,'brass',.25,.24,x,0,0,'x');
 tagPart(coil,pCoil);
 const coilHit=place(coil,new T.Mesh(new T.BoxGeometry(3.6,2.8,.6),mkHitMat(T)),-.45,0,0);tagPart(coilHit,pCoil);

 const rings=group(parent), brushes=[];
 for(const [x,sign] of [[2.65,1],[3.46,-1]]){
  const rc=cylinder(rotor,'carbon',.32,.36,x,0,0,'x');tagPart(rc,pRings);
  const cu=cylinder(rotor,'copper',.4,.275,x,0,0,'x');tagPart(cu,pRings);plain.push(cu);
  const br=box(rotor,'brass',.08,.05,.055,x,.4,0);tagPart(br,pRings);
  const brush=group(rings,x,0,0);brushes.push(brush);
  plain.push(box(brush,'carbon',.2,.22,.68,0,0,sign*.74),
             box(brush,'brass',.33,.33,.28,0,0,sign*1.01));
  box(brush,'iron',.16,1.92,.18,0,-1,sign*1.01);
  box(brush,'brass',.42,.11,.46,0,-1.94,sign*1.01);
  tagPart(brush,pRings);
  const u=2.58+sign*.32;
  const wireLead=cable(parent,sign===1?'north':'carbon',[[x,0,sign*1.06],[x,-.24,sign*1.35],[x,-1.78,sign*1.35],[x,-1.89,sign*1.4],[4.05,-1.89,sign*1.4],[4.05,-1.89,sign===1?1.7:2.25],[u,-1.89,sign===1?1.7:2.25],[u,-1.8,1.95]],.047);
  tagPart(wireLead,pRings);
 }
 const ringsHit=place(rings,new T.Mesh(new T.BoxGeometry(1.6,1.6,2.2),mkHitMat(T)),3.05,-.2,0);tagPart(ringsHit,pRings);

 plain.push(...coil.children.filter(c=>c!==coilHit));
 ModelKit.mount(T,'ac-generator',()=>!!parent.parent,parts=>{
  for(const key of ['north','south']){
   parts[key].material=g.surface(key);
   tagPart(parts[key],pMag);
   parent.add(parts[key]);
  }
  for(const key of ['armature','ringA','ringB'])parts[key].material=g.surface('copper');
  tagPart(parts.armature,pCoil);
  tagPart(parts.ringA,pRings);tagPart(parts.ringB,pRings);
  coil.add(parts.armature);
  rotor.add(parts.ringA,parts.ringB);
  brushes.forEach((pivot,i)=>{
   for(const key of ['brush','holder']){
    const contact=parts[key].clone();
    contact.material=g.surface(key==='brush'?'carbon':'brass');
    contact.rotation.y=i*Math.PI;
    tagPart(contact,pRings);
    pivot.add(contact);
   }
  });
  plain.forEach(mesh=>mesh.visible=false);
 });

 const lamp=group(parent,2.58,-2,1.95);
 cylinder(lamp,'ceramic',.5,.22,0,.12,0);
 cylinder(lamp,'brass',.27,.38,0,.4,0);
 for(let i=0;i<4;i++)cylinder(lamp,'iron',.28,.034,0,.3+i*.08,0);
 const glass=new T.MeshPhongMaterial({color:0xffe39c,transparent:true,opacity:.28,depthWrite:false,shininess:95});
 mesh(lamp,new T.SphereGeometry(.49,32,24),glass,0,.99,0);
 const filament=new T.MeshStandardMaterial({color:0x563721,emissive:0xffc52b});
 cable(lamp,filament,[[-.1,.5,0],[-.18,1,0],[-.08,1.11,0],[0,.99,0],[.08,1.11,0],[.18,1,0],[.1,.5,0]],.032);
 const lampHit=place(lamp,new T.Mesh(new T.SphereGeometry(.85,12,10),mkHitMat(T)),0,.85,0);
 tagPart(lamp,pLamp);tagPart(lampHit,pLamp);
 const light=new T.PointLight(0xffbe36,0,3.8);lamp.add(light);light.position.y=1.1;

 return (s,p,hi)=>{
  rotor.rotation.x=-rad(s.angle);
  const connected=p.closed!==0;
  brushes[0].position.z=connected?0:.34;
  const k=connected?brightness(s,p):0;
  filament.emissiveIntensity=3*k;light.intensity=k*1.8;glass.opacity=.24+k*.56;
  coil.scale.setScalar(hi==='coil'?1.04:1);
  rings.scale.y=hi==='rings'?1.06:1;
  lamp.scale.setScalar(hi==='lamp'?1.1:1);
 };
}

function movingWire(T,g,parent){
 const {box,group,cylinder,cable,mark,arrow,board,place}=g;
 board(parent,8,4,-2.15);
 const magnet=[];
 for(const sign of [1,-1]){
  const y=sign*1.53;
  const pBox=box(parent,sign===1?'north':'south',4.6,.57,2.65,0,y,0);tagPart(pBox,'magnet');magnet.push(pBox);
  mark(parent,sign===1?'N':'S',0,y,1.37);
  const yk=box(parent,'iron',.44,.46,1.48,-2.46,y,0);tagPart(yk,'magnet');magnet.push(yk);
 }
 const spine=box(parent,'iron',.45,3.92,1.5,-2.72,-.12,0);tagPart(spine,'magnet');magnet.push(spine);
 ModelKit.mount(T,'wire-magnet',()=>!!parent.parent,parts=>{
  for(const key of ['north','south'])parts[key].material=g.surface(key);
  parts.yoke.material=g.surface('iron');
  magnet.forEach(m=>m.visible=false);
  for(const key of ['north','south','yoke','shoes','bolts'])if(parts[key]){tagPart(parts[key],'magnet');parent.add(parts[key]);}
 });
 const field=group(parent);
 for(let i=-2;i<=2;i++)arrow(field,'teal',[0,-1,0],2.04,i*.94,1.03,-.3);
 tagPart(field,'magnet');
 const rails=group(parent);
 for(const z of [-1,1])cylinder(rails,'steel',.06,4.95,.51,-.11,z,'x');
 cable(rails,'iron',[[2.96,-.1,-1],[2.96,-.1,1]],.055);
 cylinder(rails,'ceramic',.2,.88,2.96,-.1,0,'z');
 for(const z of [-.26,0,.26])cylinder(rails,'edge',.21,.08,2.96,-.1,z,'z');
 const resHit=place(rails,new T.Mesh(new T.BoxGeometry(1.1,1.1,2.2),mkHitMat(T)),2.96,-.1,0);
 tagPart(rails,'resistor');tagPart(resHit,'resistor');

 const rod=group(parent);
 cylinder(rod,'copper',.12,2.55,0,.04,0,'z');
 const rodHit=place(rod,new T.Mesh(new T.BoxGeometry(.75,.75,2.7),mkHitMat(T)),0,.04,0);
 const curr=group(rod,-.18,.25,0);
 cylinder(curr,'north',.044,1.35,0,0,.12,'z');
 const head=g.mesh(curr,new T.ConeGeometry(.13,.34,20),'north',0,0,-.68);
 head.rotation.x=-Math.PI/2;
 const speed=arrow(rod,'teal',[1,0,0],1.1,0,.04,1.4);
 tagPart(rod,'rod');tagPart(rodHit,'rod');

 return (s,p,hi)=>{
  const sign=Math.sign(p.v), length=.5+2.5*p.L;
  rod.position.x=s.x;rod.scale.z=rails.scale.z=length;
  curr.visible=speed.visible=!!sign;
  curr.rotation.y=sign<0?Math.PI:0;
  speed.setDirection(new T.Vector3(sign||1,0,0));
  speed.setLength(.55+Math.abs(p.v)/16,.23,.17);
  rod.scale.y=hi==='rod'?1.35:1;
  field.scale.y=hi==='field'?1.15:.65+p.B*3;
 };
}

function ringDemo(T,g,parent){
 const {cylinder,arc,board,group,place}=g;
 const baseG=group(parent);board(baseG,5,3.5,-2.1);tagPart(baseG,'motion');
 const emG=group(parent);
 cylinder(emG,'iron',.5,3.5,0,-.35,0);
 cylinder(emG,'carbon',1.18,.24,0,-1.94,0);
 for(let n=0;n<11;n++)arc(emG,'copper',.95,.085,0,-1.7+n*.155,0);
 cylinder(emG,'iron',1.15,.17,0,.04,0);
 tagPart(emG,'magnet');
 const rings=[.58,0].map(gap=>{const r=arc(parent,'aluminium',.81,.155,0,.29,0,gap);tagPart(r,'sample');return r;});
 const ringHit=place(parent,new T.Mesh(new T.CylinderGeometry(1.1,1.1,.7,16),mkHitMat(T)),0,.29,0);tagPart(ringHit,'sample');
 return (s,p)=>{
  const y=.29+2.04*s.lift;
  rings.forEach((r,i)=>{r.visible=i===p.closed;r.position.y=y;});
  ringHit.position.y=y;
 };
}

function plateDemo(T,g,parent){
 const {group,box,cylinder,board,mark,place}=g;
 board(parent,7,3.8,-2.35);
 const postM=box(parent,'iron',.19,4.65,.24,0,0,-1.36);tagPart(postM,'motion');
 const pivM=cylinder(parent,'brass',.15,1.65,0,2.12,-.63,'z');tagPart(pivM,'motion');
 const fixed=[postM,pivM];
 const arm=group(parent,0,2.12,0);
 const stem=box(arm,'steel',.17,2.93,.12,0,-1.51,0);tagPart(stem,'motion');
 const solid=box(arm,'brass',1.58,1.34,.11,0,-3.42,0);tagPart(solid,'sample');
 const slots=group(arm);
 box(slots,'brass',1.58,.3,.11,0,-2.9,0);
 for(let i=-3;i<=3;i++)box(slots,'brass',.185,1.04,.11,i*.23,-3.57,0);
 tagPart(slots,'sample');
 const plateHit=place(arm,new T.Mesh(new T.BoxGeometry(1.9,1.6,.55),mkHitMat(T)),0,-3.42,0);tagPart(plateHit,'sample');
 for(const sign of [1,-1]){
  const pm=box(parent,sign===1?'north':'south',1.4,1.12,.54,0,-1.75,sign*.72);tagPart(pm,'magnet');
  fixed.push(pm);
  mark(parent,sign===1?'N':'S',0,-1.25,sign*.99,.48);
 }
 ModelKit.mount(T,'eddy-brake',()=>!!parent.parent,parts=>{
  for(const key of ['north','south'])parts[key].material=g.surface(key);
  parts.post.material=g.surface('iron');parts.rod.material=g.surface('brass');
  fixed.forEach(m=>m.visible=false);
  for(const key of ['north','south','shoes','yoke'])if(parts[key]){tagPart(parts[key],'magnet');parent.add(parts[key]);}
  for(const key of ['post','foot','bearing','rod','caps'])if(parts[key]){tagPart(parts[key],'motion');parent.add(parts[key]);}
 });
 return (s,p)=>{arm.rotation.z=s.swing;solid.visible=!!p.closed;slots.visible=!p.closed;};
}

function transformer(T,g,parent){
 const {group,box,arc,board,cable,arrow,place}=g;
 board(parent,7.3,3.7,-2.38);
 const core=group(parent);
 for(const sign of [-1,1]){
  box(core,'iron',5.6,.64,1.04,0,sign*1.97,0);
  box(core,'iron',.87,3.32,1.04,sign*2.36,0,0);
  for(let i=0;i<4;i++)box(core,'steel',5.6,.024,1.05,0,sign*(1.75+.13*i),0);
 }
 const coreHit=place(core,new T.Mesh(new T.BoxGeometry(3.2,4.4,1.3),mkHitMat(T)),0,0,0);
 tagPart(core,'core');tagPart(coreHit,'core');

 const windings=[-1,1].map(sign=>{
  const pId=sign===-1?'primary':'secondary';
  const key=sign===-1?'copper':'teal',coil=group(parent,sign*2.36,0,0);
  const loops=Array.from({length:30},()=>arc(coil,key,.81,.067,0,0,0));
  for(const n of [-1,1])cable(coil,key,[[sign*.8,n*1.32,0],[sign*1.06,n*1.32,0],[sign*1.06,n*1.32,1.08]],.065);
  const hit=place(coil,new T.Mesh(new T.BoxGeometry(2.1,3.2,2.1),mkHitMat(T)),0,0,0);
  tagPart(coil,pId);tagPart(hit,pId);
  return loops;
 });

 ModelKit.mount(T,'transformer',()=>!!parent.parent,parts=>{
  const plain=core.children.filter(c=>c!==coreHit);
  parts.core.material=g.surface('iron');
  parts.straps.material=g.surface('steel');
  const lower=parts.straps.clone();
  lower.rotation.x=Math.PI;
  tagPart(parts.core,'core');tagPart(parts.straps,'core');tagPart(lower,'core');
  core.add(parts.core,parts.straps,lower);
  windings.forEach((loops,i)=>{
   const pId=i?'secondary':'primary';
   const turn=i?parts.secondary:parts.primary;
   for(const loop of loops){
    loop.geometry.dispose();
    loop.geometry=turn.geometry;
    loop.name=turn.name;
    loop.rotation.set(0,0,0);
    loop.userData.keepShape=true;
    loop.userData.part=pId;
   }
  });
  plain.forEach(mesh=>mesh.visible=false);
 });
 const flux=arrow(parent,'brass',[1,0,0],1.6,-.8,1.97,.64);
 return (s,p,hi)=>{
  windings.forEach((loops,i)=>{
   const count=Math.round(Math.sqrt((i?p.Ns:p.Np)/3000)*24);
   loops.forEach((m,j)=>{
    m.visible=j<count;m.position.y=-1.32+j*2.64/(count-1);
    m.scale.setScalar(hi===(i?'secondary':'primary')?1.08:1);
   });
  });
  core.scale.z=hi==='core'?1.25:1;
  const dir=Math.cos(s.time*4)>=0?1:-1;
  flux.position.x=-.8*dir;flux.setDirection(new T.Vector3(dir,0,0));
 };
}

function isPortraitFull(screenId){
 const sc=document.querySelector('#p-'+screenId);
 if(!sc||!sc.classList.contains('fc-live'))return false;
 const el=sc.querySelector('.scene');
 return !!(el&&el.clientWidth<el.clientHeight);
}

function apparatus(baseId,screenId,tapCb){
 let update;
 const views={
  wire:[[3.5,3.4,10.5],[2,2.6,6.5],[0,.1,10.5]],
  ac:[[5.8,8.4,10.6],[5.9,2.55,4.4],[12,2.6,1.1]],
  lenz:[[5.8,8.4,10.6],[3,3.7,7.9],[0,1.1,12]],
  transformer:[[3.2,4.1,10.7],[-2.3,2.4,7.1],[0,0,10]]
 };
 function view(i,s,p){
  const scene=$('#p-'+screenId+' .scene');
  const aspect=(scene?.clientWidth||600)/Math.max(1,scene?.clientHeight||400);
  const focus=baseId==='ac'&&i===1?[2.77,-.44,.37]:[0,baseId==='transformer'?-.2:-.56,0];
  const base=(baseId==='lenz'&&p.mode===1 ? .72 : baseId==='lenz'&&p.mode===2 ? .86 : 1);
  // In portrait full screen sim-kit already scales zoom by w/h, so pull in slightly to keep models big on phones.
  const size=isPortraitFull(screenId)?base*.74:base*Math.max(1,1.25/Math.max(1,aspect));
  return {pos:views[baseId][i].map((x,j)=>focus[j]+(x-focus[j])*size),look:focus};
 }
 return {
  tap:tapCb,
  build(T,scene){
   if(this.root){scene.add(this.root);return;}
   this.root=new T.Group();scene.add(this.root);
   const g=workshop(T,this.root);
   const fns={
    wire:[movingWire],
    ac:[(T,g,n)=>generator(T,g,n,false)],
    lenz:[(T,g,n)=>generator(T,g,n,true),ringDemo,plateDemo],
    transformer:[transformer]
   };
   const models=fns[baseId].map(fn=>{const node=g.group(this.root);return {node,draw:fn(T,g,node)};});
   update=(s,p,hi)=>models.forEach(({node,draw},i)=>{
    node.visible=(p.mode||0)===i;
    if(node.visible)draw(s,p,hi);
   });
  },
  update(T,s,p,c,hi){update(s,p,hi);},
  fov:()=>42,observer:(s,p)=>view(0,s,p),zoom:(s,p)=>view(1,s,p),ride:(s,p)=>view(2,s,p)
 };
}

/* ---------- Big Flat 2D Drawings + Tap/Handle Placement ---------- */
const geom2D={wire:{},ac:{},lenz:{},transformer:{}};
const gnBoards={}, gnCards={};

function diagram(baseId,x,v,c,s,p){
 x.save();
 x.fillStyle=c.dark?'#0f202b':'#f4f8fb';x.fillRect(0,0,v.w,v.h);
 const compact=v.w<520;
 const acGraphH=(baseId==='ac')?(compact?122:118):0;
 const drawH=v.h-acGraphH;
 const cx0=v.w/2, cy0=drawH/2;
 const low=baseId==='ac'&&v.w>drawH*4;   // a phone held sideways: the words go beside the drawing, so it can be bigger
 const k=low?(drawH-16)/260:Math.min((v.w-24)/690,(drawH-28)/390);
 const toPx=(lx,ly)=>[cx0+lx*k,cy0+ly*k];
 geom2D[baseId]={cx0,cy0,k,w:v.w,h:v.h,drawH};

 x.translate(cx0,cy0);
 x.scale(k,k);
 const ink=c.ink, north=c.dark?'#ff777b':'#c92d37', south=c.dark?'#66afff':'#1c59a8';
 const copper=c.dark?'#ffa767':'#a5460b', metal=c.dark?'#afc5d6':'#526978';
 function stroke(color,w,...pts){
  x.lineJoin='round';x.lineCap='round';x.strokeStyle=color;x.lineWidth=w;x.beginPath();
  pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke();
 }
 function rect(col,a,b,w,h){x.fillStyle=col;x.fillRect(a,b,w,h);}
 function circle(col,a,b,r,w=0,gap=0){
  x.beginPath();x.arc(a,b,r,Math.PI/2+gap,Math.PI*2.5-gap);
  if(w){x.lineWidth=w;x.strokeStyle=col;x.stroke();}else{x.fillStyle=col;x.fill();}
 }
 function label(t,a,b,col=ink,sz=20,al='center'){
  x.textAlign=al;x.textBaseline='middle';x.font='bold '+Math.max(sz,13/k)+'px system-ui';x.fillStyle=col;x.fillText(t,a,b);
 }
 function vector(col,a,b,u,w){
  stroke(col,5,[a,b],[u,w]);x.save();x.translate(u,w);x.rotate(Math.atan2(w-b,u-a));
  stroke(col,5,[-13,8],[0,0],[-13,-8]);x.restore();
 }

 let rects={};
 if(baseId==='wire'){
  for(const n of [-1,1]){
   rect(n<0?north:south,-240,n*147-24,440,48);
   label(n<0?'N':'S',-20,n*147,'#ffffff');
  }
  for(let i=-2;i<=2;i++)vector(c.accent,92*i-20,-103,92*i-20,103);
  // Circuit rails & resistor R on right
  stroke(metal,5,[-200,-22],[265,-22],[265,22],[-200,22]);
  rect(c.dark?'#3d3528':'#efe3cc',238,-48,54,96);
  stroke(copper,4,[238,-48],[292,-48],[292,48],[238,48],[238,-48]);
  label('R',265,-8,ink,19);
  label(p.R.toFixed(2)+' Ω',265,18,c.muted,15);
  const wv=wireValues(p);
  label('EMF = '+pretty(wv.emf,6)+' V · I = '+pretty(wv.current,6)+' A',-10,-190,ink,18);

  const u=-20+s.x*105;
  circle(copper,u,0,31);circle(c.dark?'#0f202b':'#f4f8fb',u,0,22);
  if(p.v){
   label(p.v>0?'⊗':'⊙',u,0,ink,24);
   const vxTip=u+92*Math.sign(p.v);
   vector(ink,u,-54,vxTip,-54);
   label('v = '+p.v.toFixed(1)+' m/s',u+46*Math.sign(p.v),-80,ink,17);
   label('I',u,54,north,20);
  }else{
   label('v = 0',u,-52,c.muted,17);
  }
  // Draggable velocity handle positioned at right/left of wire according to v
  const hxL=gnClamp(u+p.v*11,-210,185), hyL=-54;
  const pRod=toPx(hxL,hyL), pMag=toPx(-20,-147), pRes=toPx(265,0);
  rects={
   rod:{x:gnClamp(pRod[0],28,v.w-28),y:gnClamp(pRod[1],28,v.h-28),val:p.v,text:'v = '+p.v.toFixed(1)+' m/s'},
   magnet:{x:gnClamp(pMag[0],28,v.w-28),y:gnClamp(pMag[1],28,v.h-28),w:180,h:50},
   resistor:{x:gnClamp(pRes[0],28,v.w-28),y:gnClamp(pRes[1],28,v.h-28),w:64,h:84}
  };
 }else if(baseId==='transformer'){
  for(const sign of [-1,1]){
   rect(metal,-190,sign*142-19,380,38);rect(metal,sign*170-20,-143,40,286);
   const count=Math.round(Math.sqrt((sign<0?p.Np:p.Ns)/3000)*22);
   const col=sign<0?copper:c.accent;
   for(let j=0;j<count;j++)stroke(col,7,[sign*170-44,-105+j*210/(count-1)],[sign*170+44,-101+j*210/(count-1)]);
   for(const n of [-1,1])stroke(col,6,[sign*186,n*104],[sign*285,n*104],[sign*285,n*62]);
   label(sign<0?'Nₚ':'Nₛ',sign*273,-24,ink,20);
   label(String(sign<0?p.Np:p.Ns),sign*273,14,col,20);
  }
  const tv=transformerValues(p);
  const far=compact?183:0;   // on a phone the numbers go above and below the coils, not on them
  label('Vₚ = '+p.Vp.toFixed(1)+' V',far?-190:-273,far||56,copper,16);
  label('Vₛ = '+pretty(tv.voltage)+' V',far?190:273,far||56,c.accent,16);
  label('Iₚ = '+pretty(tv.current,4)+' A',far?-190:-273,far?-far:-62,c.muted,15);
  label('Iₛ = '+p.Is.toFixed(1)+' A',far?190:273,far?-far:-62,c.muted,15);
  label(tv.kind,0,0,ink,18);
  const d=Math.cos(s.time*4)>=0?1:-1;vector(c.dark?'#0f202b':'#ffffff',-58*d,-142,58*d,-142);

  // Draggable secondary turns handle along right coil height
  const nsFrac=(p.Ns-100)/2900;
  const pSecH=toPx(170,105-nsFrac*210), pPri=toPx(-170,0), pCore=toPx(0,-142);
  rects={
   secondary:{x:gnClamp(pSecH[0],28,v.w-28),y:gnClamp(pSecH[1],28,v.h-28),val:p.Ns,text:'Nₛ = '+p.Ns},
   primary:{x:gnClamp(pPri[0],28,v.w-28),y:gnClamp(pPri[1],28,v.h-28),w:90,h:150},
   core:{x:gnClamp(pCore[0],28,v.w-28),y:gnClamp(pCore[1],28,v.h-28),w:140,h:52}
  };
 }else if(baseId==='lenz'&&p.mode===1){
  rect(metal,-19,-159,38,314);
  for(let j=0;j<10;j++)rect(copper,-80,28+j*13,160,9);
  rect(ink,-94,13,188,11);
  const y=-5-146*s.lift;
  x.save();x.translate(0,y);x.scale(1,.31);circle(metal,0,0,60,18,p.closed?0:.39);x.restore();
  circle(metal,191,-40,45,15,p.closed?0:.35);
  label(samples[1][p.closed][lang],191,52);
  label(effect(p),-195,-40,c.accent,18);
  const pMag=toPx(0,85), pSam=toPx(0,y), pMot=toPx(191,-40);
  rects={
   magnet:{x:gnClamp(pMag[0],28,v.w-28),y:gnClamp(pMag[1],28,v.h-28),w:130,h:90},
   sample:{x:gnClamp(pSam[0],28,v.w-28),y:gnClamp(pSam[1],28,v.h-28),w:110,h:64},
   motion:{x:gnClamp(pMot[0],28,v.w-28),y:gnClamp(pMot[1],28,v.h-28),w:96,h:84}
  };
 }else if(baseId==='lenz'&&p.mode===2){
  rect(south,-72,55,144,126);label('S',100,90);
  x.save();x.translate(0,-158);x.rotate(s.swing);
  stroke(metal,12,[0,0],[0,225]);rect(copper,-64,197,128,119);
  if(!p.closed)for(let j=-2;j<=2;j++)rect(c.dark?'#0f202b':'#f4f8fb',j*21-4,222,8,95);
  x.restore();circle(ink,0,-158,11);rect(north,-72,135,144,48);label('N',0,159,'#ffffff');
  label(samples[2][p.closed][lang]+' · '+effect(p),0,-190,ink,18);
  const px=-255*Math.sin(s.swing), py=-158+255*Math.cos(s.swing);
  const pMag=toPx(0,150), pSam=toPx(px,py), pMot=toPx(0,-158);
  rects={
   magnet:{x:gnClamp(pMag[0],28,v.w-28),y:gnClamp(pMag[1],28,v.h-28),w:130,h:60},
   sample:{x:gnClamp(pSam[0],28,v.w-28),y:gnClamp(pSam[1],28,v.h-28),w:105,h:90},
   motion:{x:gnClamp(pMot[0],28,v.w-28),y:gnClamp(pMot[1],28,v.h-28),w:64,h:64}
  };
 }else{
  // AC generator OR Lenz mode 0 (Load generator): end view + slip rings + bulb
  const a=rad(s.angle),u=95*Math.sin(a),w=95*Math.cos(a);
  for(const n of [-1,1]){
   rect(n<0?north:south,-99+158*n,-113,45,226);
   label(n<0?'N':'S',-76+158*n,0,'#ffffff');
  }
  vector(c.accent,-195,-32,43,-32);vector(c.accent,-195,32,43,32);
  stroke(copper,12,[-76-u,w],[-76+u,-w]);circle(ink,-76,0,11);
  for(const n of [-1,1])circle(copper,-76+u*n,-w*n,12);
  stroke(metal,8,[-305,-54],[-280,-54],[-280,0],[-259,0]);
  for(const n of [-1,1]){
   const y=n*67;
   stroke(copper,4,[104,y],[118,y]);
   circle(copper,149,y,30,9);
   const shift=n===1&&p.closed===0?20:0;
   rect(metal,183+shift,y-11,27,22);
   stroke(ink,4,[210+shift,y],[270,y],[270,n*34]);
  }
  const power=p.closed===0?0:brightness(s,p);
  x.globalAlpha=power;circle('#ffc735',270,0,41);x.globalAlpha=1;
  circle(ink,270,0,34,4);stroke(ink,4,[250,20],[290,-20]);stroke(ink,4,[250,-20],[290,20]);
  const rings=tr('Slip rings','حلقتا الانزلاق'), end=tr('End view','منظر جانبي');
  if(low){label(rings,204,104,ink,20,'left');label(end,-275,104,ink,20,'right');}
  else{label(rings,tr(185,190),145);label(end,tr(-115,-125),145);}
  if(baseId==='lenz'){
   label(samples[0][p.closed][lang]+' · '+effect(p),0,-168,ink,18);
   const pMag=toPx(-234,0), pMot=toPx(-76,0), pSam=toPx(270,0);
   rects={
    magnet:{x:gnClamp(pMag[0],28,v.w-28),y:gnClamp(pMag[1],28,v.h-28),w:70,h:140},
    motion:{x:gnClamp(pMot[0],28,v.w-28),y:gnClamp(pMot[1],28,v.h-28),w:110,h:110},
    sample:{x:gnClamp(pSam[0],28,v.w-28),y:gnClamp(pSam[1],28,v.h-28),w:92,h:92}
   };
  }else{
   // Draggable crank/loop handle right at the active loop tip (-76 + u, -w)
   const pCoil=toPx(-76+u,-w), pMag=toPx(-234,0), pRing=toPx(155,0), pLamp=toPx(270,0);
   rects={
    coil:{x:gnClamp(pCoil[0],28,v.w-28),y:gnClamp(pCoil[1],low?18:28,drawH-(low?18:24)),val:Math.round(s.angle),text:Math.round(s.angle)+'°'},
    magnet:{x:gnClamp(pMag[0],28,v.w-28),y:gnClamp(pMag[1],28,drawH-24),w:64,h:130},
    rings:{x:gnClamp(pRing[0],28,v.w-28),y:gnClamp(pRing[1],28,drawH-24),w:84,h:120},
    lamp:{x:gnClamp(pLamp[0],28,v.w-28),y:gnClamp(pLamp[1],28,drawH-24),w:76,h:76}
   };
  }
 }
 x.restore();

 // Compact live EMF vs Angle sine graph at bottom of 2D AC Generator view
 if(baseId==='ac'){
  const gx=54, gw=v.w-74, gy=drawH+22, gh=acGraphH-42, mid=gy+gh/2, amp=gh*.38;
  x.save();
  x.fillStyle=c.dark?'#142834':'#ffffff';
  x.fillRect(0,drawH,v.w,acGraphH);
  x.strokeStyle=c.line;x.lineWidth=1;x.beginPath();x.moveTo(0,drawH);x.lineTo(v.w,drawH);x.stroke();
  // Axes & degree ticks
  x.strokeStyle=c.muted;x.lineWidth=1.2;
  x.beginPath();x.moveTo(gx,mid);x.lineTo(gx+gw,mid);x.moveTo(gx,gy);x.lineTo(gx,gy+gh);x.stroke();
  x.font='600 11px "IBM Plex Mono",monospace';x.fillStyle=c.muted;x.textAlign='center';
  [0,90,180,270,360].forEach(deg=>{
   const tx=gx+deg/360*gw;
   x.strokeStyle=c.line;x.beginPath();x.moveTo(tx,gy);x.lineTo(tx,gy+gh);x.stroke();
   x.fillText(deg+'°',tx,gy+gh+13);
  });
  x.textAlign='right';
  x.fillText('+Vmax',gx-6,mid-amp+4);x.fillText('0',gx-6,mid+4);x.fillText('−Vmax',gx-6,mid+amp+4);
  // Sine trace
  x.strokeStyle=c.accent;x.lineWidth=2.6;x.beginPath();
  for(let i=0;i<=120;i++){
   const a=i*3, px=gx+a/360*gw, py=mid-(p.speed?amp*Math.sin(rad(a)):0);
   i?x.lineTo(px,py):x.moveTo(px,py);
  }
  x.stroke();
  // Current angle marker dot
  const mx=gx+(s.angle%360)/360*gw, my=mid-(p.speed?amp*Math.sin(rad(s.angle)):0);
  x.strokeStyle='#d9534f';x.setLineDash([4,3]);x.lineWidth=1.5;
  x.beginPath();x.moveTo(mx,gy);x.lineTo(mx,gy+gh);x.stroke();x.setLineDash([]);
  x.fillStyle='#d9534f';x.beginPath();x.arc(mx,my,5.5,0,tau);x.fill();
  const av=acValues(s,p);
  x.font='700 11.5px "IBM Plex Mono",monospace';x.fillStyle=c.ink;x.textAlign='right';
  x.fillText(Math.round(s.angle)+'° · '+pretty(av.instant,4)+' V (Veff = '+pretty(av.effective,4)+' V)',gx+gw,gy-7);
  x.restore();
 }

 if(gnBoards[baseId])gnBoards[baseId].place(rects,lang);
}

/* ---------- Under-drawing notes, symbol keys, calm panel copy ---------- */
const BELOW={
 wire:{
  note:pair('Moving a wire across magnetic field lines induces EMF = BLv; reversing motion reverses current direction.','تحريك سلك عبر خطوط المجال المغناطيسي يحثّ قوة دافعة EMF = BLv، وعكس الحركة يعكس اتجاه التيار.'),
  key:pair('<b>B</b> field (T) · <b>L</b> length (m) · <b>v</b> speed (m/s) · <b>R</b> resistance (Ω) · <b>I</b> current (A)','<b>B</b> المجال (T) · <b>L</b> الطول (m) · <b>v</b> السرعة (m/s) · <b>R</b> المقاومة (Ω) · <b>I</b> التيار (A)')
 },
 ac:{
  note:pair('A rotating loop produces alternating EMF: zero when perpendicular to the field, maximum when parallel.','تنتج الحلقة الدوّارة قوة دافعة متناوبة: صفر عندما تتعامد مع المجال، وعظمى عندما توازيه.'),
  key:pair('<b>θ</b> crank angle (°) · <b>Vₘₐₓ</b> peak voltage (V) · <b>Vₑff</b> effective voltage = 0.707 Vₘₐₓ','<b>θ</b> زاوية الذراع (°) · <b>Vₘₐₓ</b> الجهد الأعظمي (V) · <b>Vₑff</b> الجهد الفعّال = 0.707 Vₘₐₓ')
 },
 lenz:{
  note:pair('Lenz’s law: every induced current creates a magnetic field that opposes the change causing it.','قانون لنز: كل تيار حثي ينشئ مجالًا مغناطيسيًا يعاكس التغيّر المسبّب له.'),
  key:pair('<b>Load</b> generator effort · <b>Ring</b> jumping ring · <b>Brake</b> eddy-current damping','<b>الحِمل</b> جهد التدوير · <b>الحلقة</b> القفز المغناطيسي · <b>المكبح</b> كبح التيارات الدوامية')
 },
 transformer:{
  note:pair('An ideal transformer changes voltage and current in inverse ratio: Vₛ/Vₚ = Nₛ/Nₚ = Iₚ/Iₛ.','يغيّر المحوّل المثالي الجهد والتيار بنسبة عكسية: Vₛ/Vₚ = Nₛ/Nₚ = Iₚ/Iₛ.'),
  key:pair('<b>Nₚ, Nₛ</b> primary & secondary turns · <b>Vₚ, Vₛ</b> voltages (V) · <b>Iₚ, Iₛ</b> currents (A)','<b>Nₚ, Nₛ</b> لفات الابتدائي والثانوي · <b>Vₚ, Vₛ</b> الجهدان (V) · <b>Iₚ, Iₛ</b> التياران (A)')
 }
};

function calcText(baseId,s,p){
 if(baseId==='wire'){
  const q=wireValues(p);
  return 'EMF = B × L × |v|\n= '+p.B.toFixed(2)+' × '+p.L.toFixed(2)+' × '+Math.abs(p.v).toFixed(1)+' ≈ '+pretty(q.emf,6)+' V\nI = EMF / R = '+pretty(q.emf,6)+' ÷ '+p.R.toFixed(2)+' ≈ '+pretty(q.current,6)+' A';
 }
 if(baseId==='ac'){
  const a=acValues(s,p);
  return 'Vₘₐₓ = 2BLv = 2 × 0.08 × 0.20 × '+p.speed.toFixed(1)+' = '+pretty(a.peak,4)+' V\nEMF = Vₘₐₓ sin θ = '+pretty(a.instant,4)+' V\nVₑff = 0.707 × Vₘₐₓ = '+pretty(a.effective,4)+' V';
 }
 if(baseId==='lenz'){
  return tr(
   '1. Load: closed circuit → induced current opposes crank.\n2. Ring: continuous ring carries current and jumps; cut ring cannot.\n3. Brake: solid plate carries eddy currents; slots break them.',
   '1. الحِمل: الدائرة المغلقة تولّد تيارًا يعاكس التدوير.\n2. الحلقة: المتصلة تحمل تيارًا وتقفز؛ المشقوقة لا تقفز.\n3. المكبح: الصفيحة المصمتة تولّد تيارات دوامية؛ الشقوق تقطعها.'
  );
 }
 const t=transformerValues(p);
 return 'Vₛ / Vₚ = Nₛ / Nₚ = Iₚ / Iₛ\nVₛ = '+p.Vp.toFixed(1)+' × ('+p.Ns+'/'+p.Np+') = '+pretty(t.voltage)+' V\nIₚ = '+p.Is.toFixed(1)+' × ('+p.Ns+'/'+p.Np+') = '+pretty(t.current,4)+' A';
}

/* ---------- Tap Card Controller & 2D Interactive Overlay ---------- */
function syncKnob(kit,key,val){
 kit.P[key]=val;
 const inp=kit.el.closest('.screen')?.querySelector('#sk-'+kit.id+'-'+key);
 if(inp){inp.value=val;inp.dispatchEvent(new Event('input'));}
 else{
  if(key==='angle')kit.state.angle=val;
  window.dispatchEvent(new Event('resize'));
 }
}
function applyPreset(kit,obj){
 Object.entries(obj).forEach(([k,v])=>{
  kit.P[k]=v;
  const inp=kit.el.closest('.screen')?.querySelector('#sk-'+kit.id+'-'+k);
  if(inp){inp.value=v;inp.dispatchEvent(new Event('input'));}
 });
 if(obj.angle!=null)kit.state.angle=obj.angle;
 start(kit.state);
 if(obj.angle!=null)kit.state.angle=obj.angle;
}

function cardDataFor(baseId,kit,partId){
 const A=lang==='ar', p=kit.P, s=kit.state;
 if(baseId==='wire'){
  const w=wireValues(p);
  if(partId==='rod')return {
   title:A?'السلك المتحرك (v, L)':'Moving wire (v, L)',
   desc:A?'اسحب السلك عبر خطوط المجال. عكس السرعة v يعكس اتجاه التيار الحثي.':'Pull the wire across field lines. Reversing velocity v reverses induced current.',
   rows:[
    {val:'v = '+p.v.toFixed(1)+' m/s',minus:()=>syncKnob(kit,'v',gnClamp(+(p.v-1).toFixed(1),-14,14)),plus:()=>syncKnob(kit,'v',gnClamp(+(p.v+1).toFixed(1),-14,14))},
    {val:'L = '+p.L.toFixed(2)+' m',minus:()=>syncKnob(kit,'L',gnClamp(+(p.L-.05).toFixed(2),.1,.5)),plus:()=>syncKnob(kit,'L',gnClamp(+(p.L+.05).toFixed(2),.1,.5))},
    {val:A?'الاتجاه':'Direction',choices:[
     {label:A?'يسار (−)':'Left (−)',active:p.v<0,onClick:()=>syncKnob(kit,'v',-(Math.abs(p.v)||7))},
     {label:A?'توقّف':'Stop',active:p.v===0,onClick:()=>syncKnob(kit,'v',0)},
     {label:A?'يمين (+)':'Right (+)',active:p.v>0,onClick:()=>syncKnob(kit,'v',Math.abs(p.v)||7)}
    ]}
   ],
   readonly:'EMF = '+pretty(w.emf,6)+' V · I = '+pretty(w.current,6)+' A'
  };
  if(partId==='magnet')return {
   title:A?'المغناطيس (القطبان N و S)':'Magnet (N & S poles)',
   desc:A?'يتجه المجال المغناطيسي B إلى أسفل من القطب الشمالي N إلى الجنوبي S.':'The magnetic field B points down from the North pole to the South pole.',
   rows:[
    {val:'B = '+p.B.toFixed(2)+' T',minus:()=>syncKnob(kit,'B',gnClamp(+(p.B-.01).toFixed(2),.01,.16)),plus:()=>syncKnob(kit,'B',gnClamp(+(p.B+.01).toFixed(2),.01,.16))}
   ],
   readonly:'EMF = BLv = '+pretty(w.emf,6)+' V'
  };
  if(partId==='resistor')return {
   title:A?'المقاومة والدائرة (R)':'Resistor & circuit (R)',
   desc:A?'مضاعفة المقاومة R تقلّل التيار إلى النصف بينما تبقى القوة الدافعة EMF ثابتة.':'Doubling resistance R halves the current while EMF = BLv stays unchanged.',
   rows:[
    {val:'R = '+p.R.toFixed(2)+' Ω',minus:()=>syncKnob(kit,'R',gnClamp(+(p.R-.1).toFixed(2),.1,2)),plus:()=>syncKnob(kit,'R',gnClamp(+(p.R+.1).toFixed(2),.1,2))}
   ],
   readonly:'I = EMF / R = '+pretty(w.current,6)+' A'
  };
 }

 if(baseId==='ac'){
  const a=acValues(s,p);
  if(partId==='coil')return {
   title:A?'الحلقة الدوّارة والذراع (θ)':'Rotating loop & crank (θ)',
   desc:A?'يسهم الضلعان الفعّالان في الجهد. القوة الدافعة صفر عند 0° وعظمى عند 90° و 270°.':'Both active sides induce EMF: zero at 0°/180° (perpendicular) and peak at 90°/270° (parallel).',
   rows:[
    {val:'θ = '+Math.round(s.angle)+'°',minus:()=>{kit.play(false);syncKnob(kit,'angle',(Math.round(s.angle)+345)%360)},plus:()=>{kit.play(false);syncKnob(kit,'angle',(Math.round(s.angle)+15)%360)}},
    {val:'v = '+p.speed.toFixed(1)+' m/s',minus:()=>syncKnob(kit,'speed',gnClamp(+(p.speed-1).toFixed(1),0,14)),plus:()=>syncKnob(kit,'speed',gnClamp(+(p.speed+1).toFixed(1),0,14))}
   ],
   readonly:'EMF = '+pretty(a.instant,4)+' V'
  };
  if(partId==='magnet')return {
   title:A?'قطبا المغناطيس (N و S)':'Magnet poles (N & S)',
   desc:A?'مجال مغناطيسي منتظم بقيمتي المثال 1: B = 0.08 T و L = 0.20 m.':'Uniform magnetic field matching Example 1 values: B = 0.08 T and L = 0.20 m.',
   readonly:'Vₘₐₓ = 2BLv = '+pretty(a.peak,4)+' V'
  };
  if(partId==='rings')return {
   title:A?'حلقتا الانزلاق والفرشاتان':'Slip rings & brushes',
   desc:A?'تلامس كل فرشاة حلقة واحدة باستمرار، فينعكس اتجاه التيار كل نصف دورة (تيار متناوب).':'Each fixed brush contacts one rotating ring, delivering alternating current that reverses every half turn.',
   rows:[
    {val:A?'الموضع':'Position',choices:[
     {label:'0°',active:Math.round(s.angle)%180===0,onClick:()=>{kit.play(false);syncKnob(kit,'angle',0)}},
     {label:'90°',active:Math.round(s.angle)===90,onClick:()=>{kit.play(false);syncKnob(kit,'angle',90)}},
     {label:'270°',active:Math.round(s.angle)===270,onClick:()=>{kit.play(false);syncKnob(kit,'angle',270)}}
    ]}
   ],
   readonly:'Vₑff = 0.707 Vₘₐₓ = '+pretty(a.effective,4)+' V'
  };
  if(partId==='lamp')return {
   title:A?'المصباح والقياس':'Bulb & output meter',
   desc:A?'أدر الذراع أسرع لزيادة الجهد الأعظمي والجهد الفعّال وسطوع المصباح.':'Turn faster to raise peak voltage, effective voltage (0.707 Vₘₐₓ), and bulb brightness.',
   rows:[
    {val:A?'السرعة':'Speed',choices:[
     {label:'7.0 m/s',active:p.speed===7,onClick:()=>syncKnob(kit,'speed',7)},
     {label:'14.0 m/s',active:p.speed===14,onClick:()=>syncKnob(kit,'speed',14)}
    ]}
   ],
   readonly:'Vₘₐₓ = '+pretty(a.peak,4)+' V · Vₑff = '+pretty(a.effective,4)+' V'
  };
 }

 if(baseId==='lenz'){
  const m=p.mode||0, cl=p.closed?1:0;
  if(partId==='magnet')return {
   title:m===1?(A?'المغناطيس الكهربائي':'Electromagnet coil'):(A?'المغناطيس (N و S)':'Magnet (N & S)'),
   desc:A?'اختر تجربة لنز: الحِمل (المولّد)، أو الحلقة القافزة، أو مكبح التيارات الدوامية.':'Choose a Lenz’s law demonstration: generator load, jumping ring, or eddy-current brake.',
   rows:[
    {val:A?'التجربة':'Demo',choices:[0,1,2].map(i=>({label:modes[i][lang],active:m===i,onClick:()=>setLenz(kit,i,1)}))}
   ],
   readonly:effect(p)
  };
  if(partId==='sample')return {
   title:m===0?(A?'الدائرة والمصباح':'Circuit & bulb'):m===1?(A?'حلقة الألومنيوم':'Aluminium ring'):(A?'الصفيحة المعدنية':'Metal plate'),
   desc:m===0?(A?'إغلاق الدائرة يسمح بمرور تيار حثي يعاكس التدوير فيحتاج جهدًا أكبر.':'Closing the circuit allows induced current that opposes turning, requiring more effort.')
    :m===1?(A?'الحلقة المتصلة تحمل تيارًا حثيًا وتقفز؛ أما المشقوقة فيقطع الشق تيارها فتبقى مكانها.':'A continuous ring carries induced current and jumps; a cut breaks the current path.')
    :(A?'الصفيحة المصمتة تتوقف سريعًا بفعل التيارات الدوامية؛ الشقوق تقطعها فتتأرجح أطول.':'Eddy currents brake a solid plate strongly; slots interrupt eddy paths so it swings longer.'),
   rows:[
    {val:A?'العينة':'Sample',choices:[0,1].map(v=>({label:samples[m][v][lang],active:cl===v,onClick:()=>setLenz(kit,m,v)}))}
   ],
   readonly:effect(p)
  };
  if(partId==='motion')return {
   title:m===0?(A?'الذراع والدوران':'Crank & rotation'):m===1?(A?'مفتاح التشغيل':'Power switch'):(A?'محور البندول':'Pendulum pivot'),
   desc:A?'شغّل التجربة لملاحظة كيف يعاكس التيار الحثي التغيّر المسبّب له.':'Run the test to observe how induced current opposes the change that caused it.',
   rows:[
    {val:A?'إجراء':'Action',choices:[
     {label:[tr('Turn crank','أدر الذراع'),tr('Switch on','شغّل المغناطيس'),tr('Release','أفلت الصفيحة')][m],active:false,onClick:()=>{start(kit.state);kit.play(true)}}
    ]}
   ],
   readonly:modes[m][lang]+' · '+samples[m][cl][lang]+' → '+effect(p)
  };
 }

 if(baseId==='transformer'){
  const t=transformerValues(p);
  if(partId==='primary')return {
   title:A?'الملف الابتدائي (Nₚ, Vₚ)':'Primary coil (Nₚ, Vₚ)',
   desc:A?'يتصل الملف الأيسر بمصدر جهد متناوب Vₚ ويولّد تدفقًا مغناطيسيًا متغيّرًا في القلب.':'The left winding receives alternating voltage Vₚ and drives changing flux in the core.',
   rows:[
    {val:'Nₚ = '+p.Np,minus:()=>syncKnob(kit,'Np',gnClamp(p.Np-100,100,3000)),plus:()=>syncKnob(kit,'Np',gnClamp(p.Np+100,100,3000))},
    {val:'Vₚ = '+p.Vp.toFixed(1)+' V',minus:()=>syncKnob(kit,'Vp',gnClamp(+(p.Vp-10).toFixed(1),10,180)),plus:()=>syncKnob(kit,'Vp',gnClamp(+(p.Vp+10).toFixed(1),10,180))}
   ],
   readonly:'Iₚ = '+pretty(t.current,4)+' A'
  };
  if(partId==='secondary')return {
   title:A?'الملف الثانوي (Nₛ, Iₛ)':'Secondary coil (Nₛ, Iₛ)',
   desc:A?'الملف الأيمن هو ملف الخرج: لفات أكثر تعني جهدًا أعلى وتيارًا أقل.':'The right output coil: more turns give higher voltage Vₛ and lower current.',
   rows:[
    {val:'Nₛ = '+p.Ns,minus:()=>syncKnob(kit,'Ns',gnClamp(p.Ns-200,100,3000)),plus:()=>syncKnob(kit,'Ns',gnClamp(p.Ns+200,100,3000))},
    {val:'Iₛ = '+p.Is.toFixed(1)+' A',minus:()=>syncKnob(kit,'Is',gnClamp(+(p.Is-.5).toFixed(1),.5,5)),plus:()=>syncKnob(kit,'Is',gnClamp(+(p.Is+.5).toFixed(1),.5,5))}
   ],
   readonly:'Vₛ = '+pretty(t.voltage)+' V · '+t.kind
  };
  if(partId==='core')return {
   title:A?'القلب الحديدي المشترك':'Shared iron core',
   desc:A?'ينقل القلب الحديدي التدفق المغناطيسي المتناوب بين الملفين بكفاءة عالية (محوّل مثالي).':'The laminated iron core links alternating magnetic flux between both coils (ideal transformer).',
   rows:[
    {val:A?'إعداد سريع':'Quick setup',choices:[
     {label:A?'مثال 2':'Ex. 2',active:p.Np===200&&p.Ns===3000,onClick:()=>applyPreset(kit,example2)},
     {label:A?'بدّل':'Swap',active:p.Np===3000&&p.Ns===200,onClick:()=>applyPreset(kit,{...example2,Np:3000,Ns:200})},
     {label:A?'متساوٍ':'Equal',active:p.Np===p.Ns,onClick:()=>applyPreset(kit,{...example2,Np:200,Ns:200})}
    ]}
   ],
   readonly:'Nₛ / Nₚ = '+pretty(t.ratio,4)+' · '+t.kind
  };
 }
 return null;
}

function setLenz(kit,mode,closed){
 const prev=kit.state.angle, wasOpen=kit.P.mode===0&&!kit.P.closed;
 kit.P.mode=mode;kit.P.closed=closed;
 if(kit.id.endsWith('3d')&&kit.goBeat){
  kit.goBeat(mode*2+(mode===0?closed:1-closed));
  if(mode===0){kit.state.angle=prev;kit.state.click=wasOpen&&!!closed;}
 }else{
  start(kit.state);
  if(mode===0){kit.state.angle=prev;kit.state.click=wasOpen&&!!closed;}
 }
 kit.play(true);
 refreshPanel(kit.id);
}

function makeCardCtrl(host,getCardData,onChanged){
 const play=host.querySelector('.play')||host, scene=play.querySelector('.scene');
 let card=play.querySelector('.gn-card');
 if(!card){card=document.createElement('div');card.className='gn-card tr';card.hidden=true;card.setAttribute('role','dialog');card.setAttribute('aria-modal','false');scene.appendChild(card);}
 const ctrl={openId:null,pt:null,el:card,
  place(){
   if(!ctrl.openId)return;
   const narrow=(scene.clientWidth||window.innerWidth)<560;
   card.classList.remove('tr','tl','br','bl','dock');
   if(narrow){
    if(card.parentNode!==play){const below=play.querySelector('.gn-below');if(below)play.insertBefore(card,below);else play.appendChild(card);}
    card.classList.add('dock');
   }else{
    if(card.parentNode!==scene)scene.appendChild(card);
    const vw=scene.clientWidth||700,vh=scene.clientHeight||440;
    const px=ctrl.pt?ctrl.pt.x:vw*.5,py=ctrl.pt?ctrl.pt.y:vh*.5;
    card.classList.add((py>vh*.52?'t':'b')+(px>vw*.52?'l':'r'));
   }
  },
  render(focusFirst){
   if(!ctrl.openId){card.hidden=true;return;}
   const A=lang==='ar', d=getCardData(ctrl.openId);
   if(!d){ctrl.close();return;}
   card.hidden=false;card.setAttribute('dir',A?'rtl':'ltr');card.setAttribute('aria-label',d.title);
   card.innerHTML='';
   const top=document.createElement('div');top.className='gn-card-top';
   const h=document.createElement('h3');h.className='gn-card-t';h.textContent=d.title;
   const x=document.createElement('button');x.type='button';x.className='gn-card-x';x.textContent='×';
   x.setAttribute('aria-label',A?'إغلاق':'Close');x.onclick=e=>{e.stopPropagation();ctrl.close();};
   top.append(h,x);card.appendChild(top);
   const p=document.createElement('p');p.className='gn-card-d';p.textContent=d.desc;card.appendChild(p);
   if(d.rows)d.rows.forEach(r=>{
    const rowEl=document.createElement('div');rowEl.className='gn-card-row';
    const v=document.createElement('span');v.className='gn-card-v';v.textContent=r.val;
    const bs=document.createElement('div');bs.className='gn-card-btns';
    if(r.minus){const bm=document.createElement('button');bm.type='button';bm.className='gn-card-b';bm.textContent='−';bm.setAttribute('aria-label',(A?'إنقاص ':'Decrease ')+d.title);bm.onclick=e=>{e.stopPropagation();r.minus();ctrl.render(false);if(onChanged)onChanged();};bs.appendChild(bm);}
    if(r.plus){const bp=document.createElement('button');bp.type='button';bp.className='gn-card-b';bp.textContent='+';bp.setAttribute('aria-label',(A?'زيادة ':'Increase ')+d.title);bp.onclick=e=>{e.stopPropagation();r.plus();ctrl.render(false);if(onChanged)onChanged();};bs.appendChild(bp);}
    if(r.choices)r.choices.forEach(ch=>{const bc=document.createElement('button');bc.type='button';bc.className='gn-card-b txt';bc.textContent=ch.label;if(ch.active)bc.setAttribute('aria-pressed','true');bc.onclick=e=>{e.stopPropagation();ch.onClick();ctrl.render(false);if(onChanged)onChanged();};bs.appendChild(bc);});
    rowEl.append(v,bs);card.appendChild(rowEl);
   });
   if(d.readonly){const ro=document.createElement('div');ro.className='gn-card-ro';ro.textContent=d.readonly;card.appendChild(ro);}
   ctrl.place();
   if(focusFirst){const first=card.querySelector('.gn-card-b')||card.querySelector('.gn-card-x');if(first)first.focus();}
  },
  open(id,pt,focusFirst){ctrl.openId=id;if(pt)ctrl.pt=pt;ctrl.render(!!focusFirst);},
  refresh(){if(ctrl.openId)ctrl.render(false);},
  close(){ctrl.openId=null;card.hidden=true;}
 };
 card.addEventListener('pointerdown',e=>e.stopPropagation());
 card.addEventListener('click',e=>e.stopPropagation());
 if(!host.__escBound){host.__escBound=true;window.addEventListener('keydown',e=>{if(e.key==='Escape'&&ctrl.openId)ctrl.close();});window.addEventListener('resize',()=>{if(ctrl.openId)ctrl.place();});}
 return ctrl;
}

function createTapBoard(host,cardCtrl,parts){
 const view=host.querySelector('.scene');
 let ov=view.querySelector('.gn-ov');if(!ov){ov=document.createElement('div');ov.className='gn-ov';view.appendChild(ov);}
 const els={};
 parts.forEach(pt=>{
  const b=document.createElement('button');b.type='button';b.className=pt.drag?'gn-handle':'gn-hit';b.dataset.part=pt.id;
  if(pt.drag){b.setAttribute('role','slider');b.setAttribute('aria-valuemin',String(pt.min));b.setAttribute('aria-valuemax',String(pt.max));}
  else b.setAttribute('role','button');
  let down=null,moved=false;
  b.addEventListener('pointerdown',e=>{e.stopPropagation();down={x:e.clientX,y:e.clientY};moved=false;if(b.setPointerCapture)try{b.setPointerCapture(e.pointerId);}catch(_){}});
  b.addEventListener('pointermove',e=>{
   if(!down)return;if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>=5)moved=true;
   if(pt.drag&&moved){const rc=view.getBoundingClientRect(),k=SimKit.viewScale(view);pt.onDrag((e.clientX-rc.left)/k,(e.clientY-rc.top)/k,rc.width/k,rc.height/k);if(cardCtrl.openId===pt.id)cardCtrl.refresh();}
  });
  b.addEventListener('pointerup',e=>{if(!down)return;const was=moved;down=null;moved=false;if(!was){const rc=view.getBoundingClientRect();cardCtrl.open(pt.id,{x:e.clientX-rc.left,y:e.clientY-rc.top},false);}});
  b.addEventListener('pointercancel',()=>{down=null;moved=false;});
  b.addEventListener('keydown',e=>{
   if(pt.drag&&(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();pt.onKey((e.key==='ArrowRight'||e.key==='ArrowUp')?1:-1);if(cardCtrl.openId===pt.id)cardCtrl.refresh();return;}
   if(e.key==='Enter'||e.key===' '){e.preventDefault();const rc=view.getBoundingClientRect(),br=b.getBoundingClientRect();cardCtrl.open(pt.id,{x:br.left+br.width/2-rc.left,y:br.top+br.height/2-rc.top},true);}
  });
  ov.appendChild(b);els[pt.id]=b;
 });
 let vDown=null;
 view.addEventListener('pointerdown',e=>{if(e.target.closest('.gn-card,.gn-hit,.gn-handle'))return;vDown={x:e.clientX,y:e.clientY};});
 view.addEventListener('pointerup',e=>{if(!vDown)return;const d=Math.hypot(e.clientX-vDown.x,e.clientY-vDown.y);vDown=null;if(d<5&&cardCtrl.openId)cardCtrl.close();});
 return {
  ov,els,
  place(rects,L){
   const A=L==='ar';
   parts.forEach(pt=>{
    const b=els[pt.id],r=rects&&rects[pt.id];
    if(!b||!r||r.hide){if(b)b.style.display='none';return;}
    b.style.display='';b.style.left=r.x+'px';b.style.top=r.y+'px';
    if(!pt.drag){b.style.width=Math.max(44,r.w||44)+'px';b.style.height=Math.max(44,r.h||44)+'px';}
    const lb=A?pt.ar:pt.en;if(b.title!==lb){b.setAttribute('aria-label',lb);b.title=lb;}
    if(pt.drag&&r.val!=null&&b.__val!==r.val+'|'+r.text){b.__val=r.val+'|'+r.text;b.setAttribute('aria-valuenow',String(r.val));if(r.text)b.setAttribute('aria-valuetext',r.text);}
   });
  }
 };
}

function parts2dFor(baseId,kit){
 if(baseId==='wire')return [
  {id:'rod',en:'Moving wire velocity v (drag or tap)',ar:'سرعة السلك المتحرك v (اسحب أو اضغط)',drag:true,min:-14,max:14,
   onDrag:(px)=>{
    const g=geom2D.wire;if(!g.k)return;
    const lx=(px-g.cx0)/g.k;
    const v=gnClamp(Math.round(((lx-(-20+kit.state.x*105))/11)*2)/2,-14,14);
    syncKnob(kit,'v',v);
   },
   onKey:d=>syncKnob(kit,'v',gnClamp(+(kit.P.v+d*.5).toFixed(1),-14,14))},
  {id:'magnet',en:'Magnet N & S poles (field B)',ar:'قطبا المغناطيس N و S (المجال B)'},
  {id:'resistor',en:'Resistor R & circuit',ar:'المقاومة R والدائرة'}
 ];
 if(baseId==='ac')return [
  {id:'coil',en:'Rotating loop angle θ (drag or tap)',ar:'زاوية الحلقة الدوّارة θ (اسحب أو اضغط)',drag:true,min:0,max:360,
   onDrag:(px,py)=>{
    const g=geom2D.ac;if(!g.k)return;
    const lx=(px-g.cx0)/g.k-(-76), ly=(py-g.cy0)/g.k;
    const ang=(Math.round(Math.atan2(lx,-ly)*180/Math.PI)+360)%360;
    kit.play(false);syncKnob(kit,'angle',ang);
   },
   onKey:d=>{kit.play(false);syncKnob(kit,'angle',(Math.round(kit.state.angle)+d*5+360)%360);}},
  {id:'magnet',en:'Magnet N & S poles',ar:'قطبا المغناطيس N و S'},
  {id:'rings',en:'Slip rings & brushes',ar:'حلقتا الانزلاق والفرشاتان'},
  {id:'lamp',en:'Bulb & voltage meter',ar:'المصباح ومقياس الجهد'}
 ];
 if(baseId==='lenz')return [
  {id:'magnet',en:'Magnet / Electromagnet (switch demo)',ar:'المغناطيس / المغناطيس الكهربائي (تغيير التجربة)'},
  {id:'sample',en:'Circuit / Ring / Plate (switch sample)',ar:'الدائرة / الحلقة / الصفيحة (تغيير العينة)'},
  {id:'motion',en:'Crank / Switch / Pivot (run test)',ar:'الذراع / المفتاح / المحور (تشغيل الاختبار)'}
 ];
 return [
  {id:'secondary',en:'Secondary turns Nₛ (drag or tap)',ar:'لفات الملف الثانوي Nₛ (اسحب أو اضغط)',drag:true,min:100,max:3000,
   onDrag:(px,py)=>{
    const g=geom2D.transformer;if(!g.k)return;
    const ly=(py-g.cy0)/g.k;
    const frac=gnClamp((105-ly)/210,0,1);
    const ns=gnClamp(Math.round((100+frac*2900)/100)*100,100,3000);
    syncKnob(kit,'Ns',ns);
   },
   onKey:d=>syncKnob(kit,'Ns',gnClamp(kit.P.Ns+d*100,100,3000))},
  {id:'primary',en:'Primary coil (Nₚ, Vₚ)',ar:'الملف الابتدائي (Nₚ, Vₚ)'},
  {id:'core',en:'Iron core & shared flux',ar:'القلب الحديدي والتدفق المشترك'}
 ];
}

/* ---------- Calm Panel Builder ---------- */
function buildCalmPanel(screenId,baseId,kit){
 const host=$('#p-'+screenId), panel=host.querySelector('.panel');
 const ctrlGroup=panel.querySelector('.group:not(:has(.sk-cap)):not(:has(.readouts))');
 const targetGroup=ctrlGroup||panel.querySelector('.group')||panel;

 // Tip line
 let tip=targetGroup.querySelector('.gn-tip');
 if(!tip){tip=document.createElement('p');tip.className='gn-tip';const h2=targetGroup.querySelector('h2');if(h2)h2.after(tip);else targetGroup.prepend(tip);}

 // Mode selector for Lenz (compact segmented row)
 let seg=null;
 if(baseId==='lenz'){
  seg=targetGroup.querySelector('.gn-seg');
  if(!seg){seg=document.createElement('div');seg.className='gn-seg';tip.after(seg);}
 }

 // 1-2 visible quick action buttons
 let acts=targetGroup.querySelector('.gn-acts');
 if(!acts){acts=document.createElement('div');acts.className='gn-acts';(seg||tip).after(acts);}

 // Collapsed More settings containing all sliders + extra presets + How to calculate + See also
 let more=targetGroup.querySelector('.gn-more');
 if(!more){
  more=document.createElement('details');more.className='gn-more';
  more.innerHTML='<summary class="gn-more-sum"></summary><div class="gn-more-body"></div>';
  acts.after(more);
  const body=more.querySelector('.gn-more-body');
  [...targetGroup.querySelectorAll(':scope > .field')].forEach(f=>body.appendChild(f));
  const pre=document.createElement('div');pre.className='gn-presets';body.appendChild(pre);
  const calc=document.createElement('div');calc.className='gn-calc';
  calc.innerHTML='<h3 class="gn-calc-h"></h3><p class="gn-calc-lines"></p>';
  body.appendChild(calc);
  const link=document.createElement('a');link.href='hands-on-induction.html';link.className='g-see';
  body.appendChild(link);
 }

 // Under-drawing note + symbol key
 const play=host.querySelector('.play');
 let below=play.querySelector('.gn-below');
 if(!below){
  below=document.createElement('div');below.className='gn-below';
  below.innerHTML='<p class="gn-note"></p><p class="gn-key"></p>';
  const bar=play.querySelector('.transport');
  if(bar)play.insertBefore(below,bar);else play.appendChild(below);
 }

 refreshPanel(screenId);
}

function refreshPanel(screenId){
 const kit=kits[screenId];if(!kit)return;
 const baseId=baseOf(screenId), host=$('#p-'+screenId), A=lang==='ar';
 const p=kit.P, s=kit.state;
 const tip=host.querySelector('.gn-tip'), acts=host.querySelector('.gn-acts'), seg=host.querySelector('.gn-seg'), more=host.querySelector('.gn-more');
 if(!tip||!acts||!more)return;

 const is3d=screenId.endsWith('3d');
 const tips={
  wire:is3d?tr('Tap the magnet, moving wire, or resistor in 3D.','اضغط على المغناطيس أو السلك المتحرك أو المقاومة في 3D.'):tr('Drag the handle to change wire velocity v, or tap the magnet or resistor.','اسحب المقبض لتغيير سرعة السلك v، أو اضغط على المغناطيس أو المقاومة.'),
  ac:is3d?tr('Tap the magnet, rotating loop, slip rings, or bulb in 3D.','اضغط على المغناطيس أو الحلقة الدوّارة أو حلقتي الانزلاق أو المصباح في 3D.'):tr('Drag the loop handle to turn angle θ, or tap the magnet, rings, or bulb.','اسحب مقبض الحلقة لتدوير الزاوية θ، أو اضغط على المغناطيس أو الحلقتين أو المصباح.'),
  lenz:is3d?tr('Tap the magnet, ring/plate, or crank in 3D to test Lenz’s law.','اضغط على المغناطيس أو الحلقة أو الصفيحة في 3D لاختبار قانون لنز.'):tr('Tap the magnet, sample, or switch to test Lenz’s law.','اضغط على المغناطيس أو العينة أو المفتاح لاختبار قانون لنز.'),
  transformer:is3d?tr('Tap the primary coil, iron core, or secondary coil in 3D.','اضغط على الملف الابتدائي أو القلب الحديدي أو الملف الثانوي في 3D.'):tr('Drag the secondary coil handle to change Nₛ, or tap the primary coil or core.','اسحب مقبض الملف الثانوي لتغيير Nₛ، أو اضغط على الملف الابتدائي أو القلب.')
 };
 tip.textContent=tips[baseId];

 if(seg&&baseId==='lenz'){
  seg.innerHTML='';
  modes.forEach((m,i)=>{
   const b=document.createElement('button');b.type='button';b.textContent=m[lang];
   b.setAttribute('aria-pressed',String((p.mode||0)===i));
   b.onclick=()=>setLenz(kit,i,1);
   seg.appendChild(b);
  });
 }

 acts.innerHTML='';
 const mkBtn=(lbl,fn,pressed)=>{
  const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=lbl;
  if(pressed!=null)b.setAttribute('aria-pressed',String(pressed));
  b.onclick=()=>{fn();refreshPanel(screenId);if(gnCards[screenId])gnCards[screenId].refresh();};
  return b;
 };
 if(baseId==='wire'){
  acts.append(
   mkBtn(tr('Example 1','مثال 1'),()=>applyPreset(kit,example1)),
   mkBtn(tr('Reverse motion','اعكس الحركة'),()=>syncKnob(kit,'v',-(p.v||7)))
  );
 }else if(baseId==='ac'){
  acts.append(
   mkBtn(tr('Peak (90°)','القيمة العظمى (90°)'),()=>{kit.play(false);syncKnob(kit,'angle',90);}),
   mkBtn(tr('Zero (0°)','صفر (0°)'),()=>{kit.play(false);syncKnob(kit,'angle',0);})
  );
 }else if(baseId==='lenz'){
  const m=p.mode||0, cl=p.closed?1:0;
  acts.append(
   mkBtn(samples[m][1-cl][lang],()=>setLenz(kit,m,1-cl)),
   mkBtn([tr('Turn crank','أدر الذراع'),tr('Switch on','شغّل المغناطيس'),tr('Release','أفلت الصفيحة')][m],()=>{start(kit.state);kit.play(true);})
  );
 }else if(baseId==='transformer'){
  acts.append(
   mkBtn(tr('Example 2','مثال 2'),()=>applyPreset(kit,example2)),
   mkBtn(tr('Swap coils','بدّل الملفين'),()=>applyPreset(kit,{...example2,Np:3000,Ns:200}))
  );
 }

 more.querySelector('.gn-more-sum').textContent=tr('More settings','إعدادات إضافية');
 const pre=more.querySelector('.gn-presets');pre.innerHTML='';
 if(baseId==='wire'){
  pre.append(
   mkBtn(tr('Stop wire','أوقف السلك'),()=>syncKnob(kit,'v',0)),
   mkBtn(tr('Double R (1.0 Ω)','ضاعف R (1.0 Ω)'),()=>applyPreset(kit,{...example1,R:1}))
  );
 }else if(baseId==='ac'){
  pre.append(
   mkBtn(tr('Reverse (270°)','عكس (270°)'),()=>{kit.play(false);syncKnob(kit,'angle',270);}),
   mkBtn(tr('Double speed (14 m/s)','ضعف السرعة (14 m/s)'),()=>{kit.play(false);applyPreset(kit,{angle:90,speed:14});})
  );
 }else if(baseId==='transformer'){
  pre.append(
   mkBtn(tr('Equal turns','لفات متساوية'),()=>applyPreset(kit,{...example2,Np:200,Ns:200}))
  );
 }
 pre.hidden=!pre.children.length;

 more.querySelector('.gn-calc-h').textContent=tr('How to calculate','طريقة الحساب');
 more.querySelector('.gn-calc-lines').textContent=calcText(baseId,s,p);
 const link=more.querySelector('.g-see');
 if(link)link.textContent=tr('See also · Electromagnetic Induction','انظر أيضًا · الحث الكهرومغناطيسي');

 const below=host.querySelector('.gn-below');
 if(below){
  below.dir=A?'rtl':'ltr';
  below.querySelector('.gn-note').textContent=BELOW[baseId].note[lang];
  below.querySelector('.gn-key').innerHTML=BELOW[baseId].key[lang];
 }
}

/* ---------- Screen Setup & Module Wiring ---------- */
const kits={};
window.gnKits=kits;window.gnCards=gnCards;
const baseOf=id=>id.replace(/3d$/,'');
const labels={
 wire3d:pair('Moving wire','السلك المتحرك'),wire:pair('Moving wire','السلك المتحرك'),
 ac3d:pair('AC generator','مولّد متناوب'),ac:pair('AC generator','مولّد متناوب'),
 lenz3d:pair('Lenz’s law','قانون لنز'),lenz:pair('Lenz’s law','قانون لنز'),
 transformer3d:pair('Transformer','المحوّل'),transformer:pair('Transformer','المحوّل'),
 chal:pair('Challenge','التحدّي')
};

function moduleFor(screenId,is3d){
 const baseId=baseOf(screenId);
 const tapCb=(partId,pt)=>{
  if(!gnCards[screenId])return;
  if(!partId){gnCards[screenId].close();return;}
  gnCards[screenId].open(partId,pt,false);
 };
 return {
  init(p){
   if(baseId==='lenz'&&p.mode==null)Object.assign(p,{mode:0,closed:0});
   const s={};start(s);if(baseId==='ac')s.angle=p.angle;return s;
  },
  act(name,s,p){start(s);if(baseId==='ac')s.angle=p.angle;},
  onParam(key,value,s){if(key==='angle')s.angle=value;refreshPanel(screenId);},
  step(dt,p,s,snd){
   if(s.click){snd.blip(650,.045,.035);s.click=false;}
   advance(baseId,dt,p,s,snd);
  },
  sync(s,p,set){if(baseId==='ac'&&p.angle!==Math.round(s.angle))set('angle',Math.round(s.angle));},
  readout(s,p){
   const cl=document.querySelector('#p-'+screenId+' .gn-calc-lines');
   if(cl)cl.textContent=calcText(baseId,s,p);
   return readings(baseId,s,p);
  },
  badge:()=>'',
  draw2d:(x,v,c,s,p)=>diagram(baseId,x,v,c,s,p),
  three:is3d?apparatus(baseId,screenId,tapCb):undefined
 };
}

function setup(screenId){
 const host=$('#p-'+screenId), baseId=baseOf(screenId), is3d=screenId.endsWith('3d');
 const sp=specs[baseId];
 host.setAttribute('data-no-num','1');
 const mountSpec={
  params:sp.params,
  elements:[],
  beats:is3d?sp.beats:[],
  id:screenId,lang,title:labels[screenId],
  no3d:!is3d,
  module:moduleFor(screenId,is3d),
  ui:{
   en:{zoom:baseId==='ac'?'Slip rings':'Detail',ride:baseId==='ac'?'End view':'Front',observer:'Overview',explore:'Explore',restartStory:'Guided scenes',no3d:'Showing the 2D diagram.',orbit:'Drag to rotate. Scroll to zoom.'},
   ar:{zoom:baseId==='ac'?'الحلقتان':'تفاصيل',ride:baseId==='ac'?'من الطرف':'أمامي',observer:'نظرة عامة',explore:'استكشف',restartStory:'المشاهد',no3d:'يعرض الرسم ثنائي الأبعاد.',orbit:'اسحب للتدوير ومرّر للتكبير والتصغير.'}
  }
 };
 const kit=kits[screenId]=SimKit.mount(host,mountSpec);
 const bar=host.querySelector('.transport');
 const sound=bar.querySelector('button[aria-pressed]:not([data-cam])');
 if(sound&&(baseId==='wire'||baseId==='transformer'))sound.hidden=true;
 bar.lastElementChild.addEventListener('click',()=>setLanguage(host.querySelector('.panel').lang));
 if(baseId==='ac')host.addEventListener('input',e=>{if(e.target.id==='sk-'+screenId+'-angle')kit.play(false);},true);

 gnCards[screenId]=makeCardCtrl(host,partId=>cardDataFor(baseId,kit,partId),()=>refreshPanel(screenId));
 if(!is3d)gnBoards[baseId]=createTapBoard(host,gnCards[screenId],parts2dFor(baseId,kit));

 buildCalmPanel(screenId,baseId,kit);
 if(viewSwitch)viewSwitch.attach(screenId);
 localize(screenId);
}

function localize(screenId){
 const kit=kits[screenId],host=$('#p-'+screenId);
 if(!kit||!host)return;
 if(host.querySelector('.panel').lang!==lang)kit.setLang(lang);
 host.querySelector('.transport').lang=lang;
 // a new language builds the panel again, so our buttons and settings must go back in
 if(!host.querySelector('.panel .gn-tip'))buildCalmPanel(screenId,baseOf(screenId),kit);else refreshPanel(screenId);
 if(gnCards[screenId])gnCards[screenId].refresh();
}

function revealCurrentTab(){
 $('.lg-nav .scr .ph[aria-current=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
}

function setLanguage(value){
 requestAnimationFrame(revealCurrentTab);
 lang=value;
 document.documentElement.lang=lang;
 try{localStorage.setItem('site-lang',lang);}catch(_){}
 Object.keys(kits).forEach(localize);
 for(const screen of LAB.screens){
  screen.name=labels[screen.id][lang];
  const b=$('.lg-nav [data-ph="'+screen.id+'"]');
  if(b){b.lastChild.textContent=screen.name;b.lang=lang;}
  const sec=$('#p-'+screen.id);
  if(sec)sec.setAttribute('aria-label',screen.name);
 }
 const home=$('.lg-nav .home');
 if(home)home.lastChild.textContent=tr('Home','الرئيسية');
 const picker=$('.lg-home');
 if(picker){
  picker.dir=lang==='ar'?'rtl':'ltr';picker.lang=lang;
  picker.querySelector('h1').textContent=tr('Generators and Transformers','المولّدات والمحوّلات');
  picker.querySelector('.back').textContent=tr('← All simulations','جميع المختبرات →');
  picker.querySelectorAll('[data-ph]').forEach(b=>{const lb=labels[b.dataset.ph];if(lb)b.querySelector('b').textContent=lb[lang];});
 }
 $('.topbar h1').textContent=tr('Generators and Transformers','المولّدات والمحوّلات');
 if(viewSwitch)viewSwitch.syncLang();
 renderQuestion();
}

/* ---------- Challenge (10 questions preserved verbatim) ---------- */
const GEN=[
 [pair('A 20 cm wire moves at 7.0 m/s. It crosses 0.080 T field lines perpendicularly. Find the EMF.','يتحرك سلك طوله 20 cm بسرعة 7.0 m/s عموديًا على مجال شدته 0.080 T. احسب القوة الدافعة الكهربائية.'),
  ['0.11 V','11 V','1.1 V','0.011 V'],pair('Convert centimetres first. 0.080 × 0.20 × 7.0 ≈ 0.11 V.','حوّل الطول إلى أمتار أولًا. 0.080 × 0.20 × 7.0 ≈ 0.11 V.')],
 [pair('Use 0.11 V and 0.50 Ω. Find the current.','إذا كان الجهد 0.11 V والمقاومة 0.50 Ω، فما شدة التيار؟'),
  ['0.22 A','0.055 A','4.5 A','0.11 A'],pair('Divide voltage by resistance. 0.11 ÷ 0.50 = 0.22 A.','اقسم الجهد على المقاومة. 0.11 ÷ 0.50 = 0.22 A.')],
 [pair('When is the rotating loop’s EMF zero?','متى تنعدم القوة الدافعة الكهربائية في الحلقة الدوّارة؟'),
  [pair('Loop plane perpendicular to field','مستوى الحلقة عمودي على المجال'),pair('Loop plane parallel to field','مستوى الحلقة موازٍ للمجال'),pair('At peak current','عند أقصى شدة للتيار'),pair('At every angle','عند كل زاوية')],
  pair('A perpendicular loop gives zero EMF.','ينعدم الجهد عندما يتعامد مستوى الحلقة مع المجال.')],
 [pair('When is the EMF magnitude greatest?','متى يبلغ مقدار القوة الدافعة الكهربائية قيمته العظمى؟'),
  [pair('Loop plane parallel to field','مستوى الحلقة موازٍ للمجال'),pair('Loop plane perpendicular to field','مستوى الحلقة عمودي على المجال'),pair('When the crank stops','عند توقّف الذراع'),pair('When current changes sign','عند تغيّر إشارة التيار')],
  pair('Parallel alignment gives peak EMF.','يبلغ الجهد أقصى مقدار عندما يوازي مستوى الحلقة المجال.')],
 [pair('Peak voltage is 90.0 V. Find the effective voltage.','الجهد الأعظمي 90.0 V. ما الجهد الفعّال؟'),
  ['63.6 V','127 V','90.0 V','45.0 V'],pair('Multiply the peak by 0.707.','اضرب الجهد الأعظمي في 0.707.')],
 [pair('The turns increase from 200 to 3000. Input voltage is 90.0 V. Find the output.','عدد اللفات الابتدائية 200 والثانوية 3000. إذا كان جهد الدخل 90.0 V، فما جهد الخرج؟'),
  ['1350 V','6.0 V','15 V','90.0 V'],pair('Multiply 90.0 V by 3000/200.','اضرب 90.0 V في 3000/200.')],
 [pair('The primary has 200 turns. The secondary has 3000 turns. Secondary current is 2.0 A. Find primary current.','للملف الابتدائي 200 لفة وللثانوي 3000 لفة. التيار الثانوي 2.0 A. ما التيار الابتدائي؟'),
  ['30 A','0.13 A','2.0 A','15 A'],pair('Primary current equals 2.0 A × 15.','التيار الابتدائي يساوي 2.0 A × 15.')],
 [pair('The primary has 3000 turns. The secondary has 200 turns. Identify this transformer.','للملف الابتدائي 3000 لفة وللثانوي 200 لفة. ما نوع المحوّل؟'),
  [pair('Step-down','خافض للجهد'),pair('Step-up','رافع للجهد'),pair('Equal voltage','متساوي الجهد'),pair('Impossible to tell','لا يمكن تحديده')],
  pair('Fewer secondary turns lower voltage.','يقل الجهد عندما تقلّ لفات الملف الثانوي.')],
 [pair('Magnetic flux through a ring increases. Which way does its induced field point?','يزداد التدفق المغناطيسي عبر حلقة. في أي اتجاه يكون المجال الحثي؟'),
  [pair('Against the increase','يعاكس الزيادة'),pair('With the increase','يعزّز الزيادة'),pair('Always upward','إلى أعلى دائمًا'),pair('Always downward','إلى أسفل دائمًا')],
  pair('Induced current opposes the change.','يعاكس التيار الحثي التغيّر المسبّب له.')],
 [pair('Peak current is 2.0 A. Find the effective current.','شدة التيار العظمى 2.0 A. ما شدة التيار الفعّالة؟'),
  ['1.4 A','2.8 A','2.0 A','1.0 A'],pair('Multiply 2.0 A by 0.707.','اضرب 2.0 A في 0.707.')]
];
function mixed(){
 const indices=[0,1,2,3];
 for(let i=3;i>0;i--){const j=Math.floor(Math.random()*(i+1));[indices[i],indices[j]]=[indices[j],indices[i]];}
 return indices;
}
let index=0,score=0,picked=null,order=mixed();
function questionText(str){
 return lang==='ar'?str.replace(/[0-9][0-9.]*(?: (?:cm|m\/s|T|V|Ω|A))?(?: [×÷≈=] [0-9.]+(?: (?:V|A))?)*/g,s=>'\u2066'+s+'\u2069'):str;
}
function renderQuestion(){
 const box=$('#chalBox'),opts=$('#qOpts'),status=$('#qStatus'),next=$('#qNext');
 const done=index===GEN.length,answered=picked!==null;
 box.dir=lang==='ar'?'rtl':'ltr';box.lang=lang;
 $('#chalH2').textContent=labels.chal[lang]+(done?'':' · '+(index+1)+' / 10');
 $('#score').textContent=tr('Score ','النتيجة ')+score+' / 10';
 $('#progress').value=index+Number(answered);
 $('#qLang').textContent=tr('العربية','English');
 opts.replaceChildren();status.hidden=!answered;next.disabled=!done&&!answered;
 next.textContent=done?tr('Try again','أعد المحاولة'):index===9?tr('See score','اعرض النتيجة'):tr('Next question','السؤال التالي');
 if(done){$('#qText').textContent=tr('You finished all ten questions.','أكملت الأسئلة العشرة.');return;}
 const [question,choices,why]=GEN[index];
 $('#qText').textContent=questionText(question[lang]);
 order.forEach(n=>{
  const button=document.createElement('button');
  button.type='button';button.className='btn';button.disabled=answered;
  button.textContent=SimKit.T(choices[n],lang);
  if(typeof choices[n]==='string')button.dir='ltr';
  if(answered&&(n===0||picked===n)){
   button.classList.add(n?'wrong':'right');
   button.textContent=(n?'✕ ':'✓ ')+button.textContent;
  }
  button.onclick=()=>{if(picked!==null)return;picked=n;if(!n)score++;renderQuestion();next.focus();};
  opts.appendChild(button);
 });
 status.textContent=answered?((picked?tr('Check this. ','راجع إجابتك. '):tr('Correct. ','إجابة صحيحة. '))+questionText(why[lang])):'';
}
function newQuiz(){index=score=0;picked=null;order=mixed();renderQuestion();}
$('#qNext').onclick=()=>{
 if(index===GEN.length)newQuiz();
 else if(picked!==null){index++;picked=null;order=mixed();renderQuestion();}
 $('#qText').focus();
};
$('#qLang').onclick=()=>setLanguage(tr('ar','en'));

/* ---------- VIEW SWITCH (Task 14: one page per topic, 2D | 3D switch + full screen) ---------- */
var viewSwitch=(()=>{
 const KEY='gen:view';
 const PAIRS={wire3d:'wire',ac3d:'ac',lenz3d:'lenz',transformer3d:'transformer'};
 const TO3D=Object.fromEntries(Object.entries(PAIRS).map(([k,v])=>[v,k]));
 const ICON_IN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>';
 const ICON_OUT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>';
 let pref='3d';
 try{if(localStorage.getItem(KEY)==='2d')pref='2d';}catch(_){}
 let full2dStage=null, switching=false;

 function savePref(v){pref=v;try{localStorage.setItem(KEY,v);}catch(_){}}
 function fireResize(){window.dispatchEvent(new Event('resize'));requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));}
 function syncPairState(fromId,toId){
  const a=kits[fromId], b=kits[toId];
  if(!a||!b)return;
  Object.entries(a.P).forEach(([k,v])=>{
   b.P[k]=v;
   const inp=$('#p-'+toId+' #sk-'+toId+'-'+k);
   if(inp){inp.value=v;inp.dispatchEvent(new Event('input'));}
  });
  if(a.state&&b.state){
   b.state.angle=a.state.angle;
   b.state.x=a.state.x;
  }
  refreshPanel(toId);
 }

 function makePill(mode,screenId){
  const w=document.createElement('div');w.className='gn-view';w.setAttribute('role','group');
  w.setAttribute('aria-label',tr('View mode','وضع العرض'));
  ['2d','3d'].forEach(m=>{
   const b=document.createElement('button');b.type='button';b.dataset.view=m;
   b.textContent=m.toUpperCase();b.setAttribute('aria-pressed',String(m===mode));
   b.addEventListener('pointerdown',e=>e.stopPropagation());
   b.onclick=e=>{e.stopPropagation();flip(screenId,m);};
   w.appendChild(b);
  });
  return w;
 }

 function enter2dFull(stage){
  if(!stage)return;
  full2dStage=stage;
  stage.classList.add('gn-full-on');
  document.documentElement.classList.add('gn-full');
  update2dBtn(stage,true);
  if(stage.requestFullscreen&&!document.fullscreenElement){try{stage.requestFullscreen().catch(()=>{});}catch(_){}}
  fireResize();
 }
 function leave2dFull(keepNative){
  if(!full2dStage)return;
  const st=full2dStage;full2dStage=null;
  st.classList.remove('gn-full-on');
  document.documentElement.classList.remove('gn-full');
  update2dBtn(st,false);
  if(!keepNative&&document.fullscreenElement){try{document.exitFullscreen().catch(()=>{});}catch(_){}}
  fireResize();
 }
 function update2dBtn(stage,isFull){
  const btn=stage.querySelector('.gn-full-btn');if(!btn)return;
  const lbl=isFull?tr('Exit full screen','خروج من ملء الشاشة'):tr('Full screen','ملء الشاشة');
  btn.setAttribute('aria-label',lbl);btn.title=lbl;
  btn.innerHTML=(isFull?ICON_OUT:ICON_IN)+'<span class="gn-flab">'+lbl+'</span>';
 }
 document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement&&full2dStage&&!switching)leave2dFull(true);
  fireResize();
 });
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&full2dStage&&!document.fullscreenElement)leave2dFull(false);});

 function attach(screenId){
  const host=$('#p-'+screenId);if(!host)return;
  const play=host.querySelector('.play'), scene=host.querySelector('.scene');
  if(!play||!scene)return;
  if(PAIRS[screenId]){
   if(!scene.querySelector('.gn-view'))scene.appendChild(makePill('3d',screenId));
  }else if(TO3D[screenId]){
   let bar=play.querySelector('.gn-bar');
   if(!bar){
    bar=document.createElement('div');bar.className='gn-bar';
    const fullBtn=document.createElement('button');fullBtn.type='button';fullBtn.className='gn-full-btn';
    fullBtn.onclick=e=>{e.stopPropagation();if(full2dStage===play)leave2dFull(false);else enter2dFull(play);};
    bar.append(makePill('2d',screenId),fullBtn);
    play.insertBefore(bar,scene);
    update2dBtn(play,false);
   }
  }
 }

 function goScreen(id){
  if(typeof LAB.go==='function')LAB.go(id);
  else location.hash=id;
 }

 async function leaveAllFull(){
  if(document.fullscreenElement){try{await document.exitFullscreen();}catch(_){}}
  document.querySelectorAll('dialog[open]').forEach(d=>{if(d.querySelector('.screen.sk-expanded'))d.close();});
  if(full2dStage){
   const st=full2dStage;full2dStage=null;
   st.classList.remove('gn-full-on');
   document.documentElement.classList.remove('gn-full');
   update2dBtn(st,false);
  }
 }

 async function flip(fromId,targetMode){
  const is3d=!!PAIRS[fromId];
  if((is3d&&targetMode==='3d')||(!is3d&&targetMode==='2d'))return;
  const toId=is3d?PAIRS[fromId]:TO3D[fromId];
  if(!toId)return;
  savePref(targetMode);
  const wasFull=!!(document.fullscreenElement||document.querySelector('.screen.sk-expanded')||full2dStage);
  switching=true;
  if(wasFull)await leaveAllFull();
  if(location.hash.slice(1)!==toId)location.hash=toId;
  await new Promise(r=>setTimeout(r,90));
  syncPairState(fromId,toId);
  if(wasFull){
   if(targetMode==='3d'){
    const exp=$('#p-'+toId+' .scene .sk-expand');
    if(exp)exp.click();
   }else{
    const st=$('#p-'+toId+' .play');
    if(st)enter2dFull(st);
   }
   await new Promise(r=>setTimeout(r,220));
  }
  switching=false;
  fireResize();
 }

 // Intercept nav/home clicks on 3D topic buttons to honor remembered 2D/3D preference
 document.addEventListener('click',e=>{
  const btn=e.target.closest('.lg-nav [data-ph], .lg-home [data-ph]');
  if(!btn)return;
  const id=btn.dataset.ph;
  if(PAIRS[id]&&pref==='2d'){
   e.preventDefault();e.stopImmediatePropagation();
   const picker=$('.lg-home');if(picker)picker.hidden=true;
   goScreen(PAIRS[id]);
  }
 },true);

 function onScreen(id){
  document.documentElement.dataset.screen=id;
  if(PAIRS[id])savePref('3d');
  else if(TO3D[id])savePref('2d');
  if(full2dStage&&$('#p-'+id+' .play')!==full2dStage&&!switching)leave2dFull(false);
  if(id!=='chal'){
   if(!kits[id])setup(id);
   attach(id);
  }
  Object.entries(kits).forEach(([name,kit])=>kit.setActive(name===id));
  requestAnimationFrame(revealCurrentTab);
  if(innerWidth<=860)window.scrollTo(0,0);
  const panel=$('#p-'+id+' .panel');
  if(panel)panel.scrollTop=0;
  fireResize();
 }

 function syncLang(){
  document.querySelectorAll('.gn-view').forEach(w=>w.setAttribute('aria-label',tr('View mode','وضع العرض')));
  document.querySelectorAll('.gn-2d .play').forEach(st=>update2dBtn(st,full2dStage===st));
 }

 return {attach,onScreen,syncLang,PAIRS,TO3D};
})();

window.__gnScreen=id=>viewSwitch.onScreen(id);

LAB.reset=()=>{
 if(tab==='chal')newQuiz();
 else if(kits[tab]){
  if(kits[tab].setCam&&tab.endsWith('3d'))kits[tab].setCam('observer');
  if(tab.endsWith('3d')&&kits[tab].goBeat)kits[tab].goBeat(0);
  else{
   const base=baseOf(tab);
   if(base==='wire')applyPreset(kits[tab],example1);
   else if(base==='ac')applyPreset(kits[tab],{angle:55,speed:7});
   else if(base==='lenz')setLenz(kits[tab],0,0);
   else if(base==='transformer')applyPreset(kits[tab],example2);
  }
  if(gnCards[tab])gnCards[tab].close();
 }
};

function drawAll(){
 if(tab&&tab!=='chal'&&!kits[tab])setup(tab);
 Object.entries(kits).forEach(([name,kit])=>kit.setActive(name===tab));
}

addEventListener('DOMContentLoaded',()=>{
 setLanguage(lang);
 const scr=$('.lg-nav .scr');
 if(scr)scr.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))e.target.scrollIntoView({block:'nearest',inline:'nearest'});});
 const homeBtn=$('.lg-nav .home');
 if(homeBtn)homeBtn.addEventListener('click',()=>queueMicrotask(()=>setLanguage(lang)));
});
addEventListener('resize',drawAll);
readColors();renderQuestion();themeLabel();

/* The part that each slider changes: its tag stands there in the 3D view (sim-kit.js, stage-tags.js).
   'part id' or a place, and where the tag stands: < left, > right, _ below; else above. */
window.TAG_ON={wire3d:{v:'rod<',B:[0,2,0],R:'resistor>'},ac3d:{speed:[1.2,2.3,0,'>'],angle:[-3.4,2.6,0,'<']},transformer3d:{Np:[-3.1,.4,1,'<'],Ns:'secondary>'}};
