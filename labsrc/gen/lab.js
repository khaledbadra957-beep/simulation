/* Inspire Physics, Grade 12, Module 21, Lessons 1–2.
   Values outside the worked examples are interactive model settings. */
const pair=(en,ar)=>({en,ar}), tr=(en,ar)=>lang==='ar'?ar:en;
let lang='en';
try { if(localStorage.getItem('site-lang')==='ar')lang='ar'; } catch {}
const tau=2*Math.PI, rad=degrees=>degrees*tau/360;
const pretty=(x,n=3)=>String(+x.toFixed(n)).replace('-','−');
const param=(id,en,ar,min,max,step,value,fmt)=>({id,label:pair(en,ar),min,max,step,value,fmt});
const part=(id,en,ar,a,b)=>({id,label:pair(en,ar),note:pair(a,b)});
const beat=(en,ar,a,b,set,cam='observer')=>({label:pair(en,ar),caption:pair(a,b),set,cam,play:false,act:'start'});
const example1={v:7,B:.08,L:.2,R:.5};
const example2={Np:200,Ns:3000,Vp:90,Is:2};
const specs={
 wire:{
  params:[
   param('v','Wire velocity v','سرعة السلك المتجهة v',-14,14,.5,7,v=>v.toFixed(1)+' m/s'),
   param('B','Field B','المجال B',.01,.16,.01,.08,v=>v.toFixed(2)+' T'),
   param('L','Length L','الطول L',.1,.5,.01,.2,v=>v.toFixed(2)+' m'),
   param('R','Resistance R','المقاومة R',.1,2,.05,.5,v=>v.toFixed(2)+' Ω')
  ],
  elements:[
   part('rod','Moving wire','السلك المتحرك','Pull the wire across the field.','اسحب السلك عموديًا على المجال.'),
   part('field','Field','المجال','The field points down from N.','يتجه المجال إلى أسفل من القطب الشمالي.')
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
  elements:[
   part('coil','One loop','لفة واحدة','Both active sides contribute voltage. B and L match Example 1.','يسهم الضلعان الفعّالان في الجهد. للمجال والطول قيمتا المثال 1.'),
   part('rings','Slip rings','حلقتا الانزلاق','Each ring touches one fixed brush.','تلامس كل حلقة فرشاة ثابتة واحدة.'),
   part('lamp','Bulb','المصباح','Turn faster for a brighter bulb.','أدر الذراع أسرع لزيادة سطوع المصباح.')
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
  elements:[],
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
  elements:[
   part('core','Iron core','القلب الحديدي','Both coils share the iron core.','يشترك الملفان في القلب الحديدي.'),
   part('primary','Primary','الابتدائي','The left winding receives alternating voltage.','يتصل الملف الأيسر بمصدر جهد متناوب.'),
   part('secondary','Secondary','الثانوي','The right winding supplies the output. Turns are drawn schematically.','الملف الأيمن هو ملف الخرج. اللفات مرسومة بصورة تخطيطية.')
  ],
  beats:[
   beat('Example 2 · Step up','مثال 2 · رفع الجهد','Divide 3000 turns by 200. Multiply 90.0 V by that ratio.','اقسم 3000 لفة على 200 لفة. اضرب 90.0 V في النسبة الناتجة.',example2),
   beat('Find primary current','احسب التيار الابتدائي','Use the same ratio for Iₚ/Iₛ. Multiply 2.0 A by 15.','استخدم النسبة نفسها للتيار الابتدائي إلى الثانوي. اضرب 2.0 A في 15.',example2,'ride'),
   beat('Swap the coils','بدّل الملفين','Fewer secondary turns reduce voltage. Compare the two currents.','ينخفض الجهد عندما تقلّ لفات الملف الثانوي. قارن التيارين.',{...example2,Np:3000,Ns:200}),
   beat('Equal turns','لفات متساوية','Both coils have equal turns. Compare the two voltages.','يتساوى عدد لفات الملفين. قارن بين الجهدين.',{...example2,Ns:200})
  ]
 }
};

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
// Slow motion and qualitative comparisons. The animation clock has no SI scale.
function start(s){
 Object.assign(s,{time:0,angle:55,x:0,lift:0,swing:.8,tone:0});
}
function advance(id,dt,p,s,snd){
 s.time+=dt;
 if(id==='wire'){
  s.x+=dt*p.v*.13;
  if(Math.abs(s.x)>1.55)s.x=-Math.sign(s.x)*1.55;
 }else if(id==='ac'||(id==='lenz'&&!p.mode)){
  const speed=id==='ac'?p.speed:(p.closed?4:9);
  s.angle=(s.angle+dt*speed*18)%360;
  if(speed&&snd.on&&s.time>=s.tone){snd.blip(70+speed*6,.14,.024);s.tone=s.time+.14;}
 }else if(id==='lenz'){
  const t=Math.min(1,s.time/1.45);
  s.lift=p.mode===1&&p.closed?4*t*(1-t):0;
  if(p.mode===2)s.swing=.8*Math.cos(s.time*4)*Math.exp(-s.time*(p.closed?1.7:.19));
 }
}
function readings(id,s,p){
 if(id==='wire'){
  const w=wireValues(p);
  return [['EMF = BLv',pretty(w.emf,6)+' V'],['I = EMF/R',pretty(w.current,6)+' A']];
 }
 if(id==='ac'){
  const a=acValues(s,p);
  return [['Vₘₐₓ = 2BLv',pretty(a.peak,4)+' V'],['Vₑff = 0.707 Vₘₐₓ',pretty(a.effective,4)+' V'],
    [tr('Angle','الزاوية'),Math.round(s.angle)+'°'],['EMF',pretty(a.instant,4)+' V']];
 }
 if(id==='lenz')return [[modes[p.mode][lang],samples[p.mode][p.closed][lang]],[tr('Effect','الأثر'),effect(p)]];
 const t=transformerValues(p);
 return [['Nₛ / Nₚ',pretty(t.ratio,4)],['Iₚ / Iₛ',pretty(t.ratio,4)],['Vₛ',pretty(t.voltage)+' V'],['Iₚ',pretty(t.current,4)+' A']];
}

/* The model uses x along the axle, y up, and +z toward the viewer.
   Only apparatus materials have fixed colours. UI and graph colours use site tokens. */
const materials={
 wood:0xc58e55,edge:0x98532e,steel:0x94a8b7,iron:0x354951,copper:0xe57d38,
 brass:0xe8b657,north:0xd4353e,south:0x2266bc,ceramic:0xf5ead5,
 carbon:0x25323e,teal:0x087b83,amber:0xffbf30,aluminium:0xd3e1ec
};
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
 function place(parent,obj,x=0,y=0,z=0){
  obj.position.set(x,y,z);parent.add(obj);return obj;
 }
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
  ring.rotation.x=Math.PI/2;
  ring.rotation.z=Math.PI/2+open/2;
  return ring;
 }
 function mark(parent,label,x,y,z,size=.5){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d');ctx.font='bold 102px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle=label==='N'?'#a5242c':'#174fa5';
  ctx.beginPath();ctx.arc(64,64,63,0,tau);ctx.fill();
  ctx.fillStyle='#ffffff';ctx.fillText(label,64,69);
  const sprite=place(parent,new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas),depthTest:false,depthWrite:false})),x,y,z);
  sprite.renderOrder=2;sprite.scale.set(size,size,1);return sprite;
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
 return {group,mesh,box,cylinder,cable,arc,mark,arrow,board,surface};
}
function generator(T,g,parent){
 const {box,cylinder,group,cable,mesh,mark,board}=g;
 board(parent,9.6,5.2,-2);
 const rotor=group(parent);
 cylinder(rotor,'steel',.116,8.15,0,0,0,'x');
 for(const x of [-2.85,2.01]){
  box(parent,'iron',.76,.14,.86,x,-1.93,0);
  box(parent,'steel',.32,1.88,.44,x,-.95,0);
  cylinder(parent,'iron',.33,.38,x,0,0,'x');
  cylinder(parent,'brass',.23,.45,x,0,0,'x');
  for(const z of [-.32,.32])cylinder(parent,'steel',.07,.05,x,-1.84,z,'y',6);
 }
 box(rotor,'steel',.2,1.27,.22,-4,.54,0);
 for(const y of [0,1.13])cylinder(rotor,'steel',.16,.22,-4,y,0,'x');
 cylinder(rotor,'edge',.17,1.04,-4.6,1.13,0,'x');
 cylinder(rotor,'brass',.18,.12,-4.16,1.13,0,'x');
 const plain=[];
 // Two concave pole faces around the rotating loop.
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
 }
 // A single continuous rectangular path. Its ends go to separate rings.
 const coil=group(rotor);
 cable(coil,'copper',[[2.62,.31,0],[2.5,.2,0],[1.29,.2,0],[1.29,1.26,0],[1.19,1.36,0],[-2.04,1.36,0],[-2.14,1.26,0],[-2.14,-1.26,0],[-2.04,-1.36,0],[1.19,-1.36,0],[1.29,-1.26,0],[1.29,-.2,0],[3.25,-.2,0],[3.42,-.31,0]],.085);
 for(const x of [-2.14,1.29])cylinder(rotor,'brass',.25,.24,x,0,0,'x');
 const rings=group(parent), brushes=[];
 for(const [x,sign] of [[2.65,1],[3.46,-1]]){
  cylinder(rotor,'carbon',.32,.36,x,0,0,'x');
  plain.push(cylinder(rotor,'copper',.4,.275,x,0,0,'x'));
  box(rotor,'brass',.08,.05,.055,x,.4,0);
  const brush=group(rings,x,0,0);brushes.push(brush);
  plain.push(box(brush,'carbon',.2,.22,.68,0,0,sign*.74),
             box(brush,'brass',.33,.33,.28,0,0,sign*1.01));
  box(brush,'iron',.16,1.92,.18,0,-1,sign*1.01);
  box(brush,'brass',.42,.11,.46,0,-1.94,sign*1.01);
  const u=2.58+sign*.32;
  cable(parent,sign===1?'north':'carbon',[[x,0,sign*1.06],[x,-.24,sign*1.35],[x,-1.78,sign*1.35],[x,-1.89,sign*1.4],[4.05,-1.89,sign*1.4],[4.05,-1.89,sign===1?1.7:2.25],[u,-1.89,sign===1?1.7:2.25],[u,-1.8,1.95]],.047);
 }
 plain.push(...coil.children);
 ModelKit.mount(T,'ac-generator',()=>!!parent.parent,parts=>{
  for(const key of ['north','south']){
   parts[key].material=g.surface(key);
   parent.add(parts[key]);
  }
  for(const key of ['armature','ringA','ringB'])parts[key].material=g.surface('copper');
  coil.add(parts.armature);
  rotor.add(parts.ringA,parts.ringB);
  brushes.forEach((pivot,i)=>{
   for(const key of ['brush','holder']){
    const contact=parts[key].clone();
    contact.material=g.surface(key==='brush'?'carbon':'brass');
    contact.rotation.y=i*Math.PI;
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
function brightness(s,p){
 const speed=p.speed??4;
 return Math.min(1,Math.pow(speed/14,.72)*Math.abs(Math.sin(rad(s.angle))));
}
function movingWire(T,g,parent){
 const {box,group,cylinder,cable,mark,arrow,board}=g;
 board(parent,8,4,-2.15);
 const magnet=[];
 for(const sign of [1,-1]){
  const y=sign*1.53;
  magnet.push(box(parent,sign===1?'north':'south',4.6,.57,2.65,0,y,0));
  mark(parent,sign===1?'N':'S',0,y,1.37);
  magnet.push(box(parent,'iron',.44,.46,1.48,-2.46,y,0));
 }
 magnet.push(box(parent,'iron',.45,3.92,1.5,-2.72,-.12,0));
 // Sculta C-magnet in the same place; the pole colours stay the lab's own.
 ModelKit.mount(T,'wire-magnet',()=>!!parent.parent,parts=>{
  for(const key of ['north','south'])parts[key].material=g.surface(key);
  parts.yoke.material=g.surface('iron');
  magnet.forEach(m=>m.visible=false);
  for(const key of ['north','south','yoke','shoes','bolts'])if(parts[key])parent.add(parts[key]);
 });
 const field=group(parent);
 for(let i=-2;i<=2;i++)arrow(field,'teal',[0,-1,0],2.04,i*.94,1.03,-.3);
 const rails=group(parent);
 for(const z of [-1,1])cylinder(rails,'steel',.06,4.95,.51,-.11,z,'x');
 cable(rails,'iron',[[2.96,-.1,-1],[2.96,-.1,1]],.055);
 cylinder(rails,'ceramic',.2,.88,2.96,-.1,0,'z');
 for(const z of [-.26,0,.26])cylinder(rails,'edge',.21,.08,2.96,-.1,z,'z');
 const rod=group(parent);
 cylinder(rod,'copper',.12,2.55,0,.04,0,'z');
 const curr=group(rod,-.18,.25,0);
 cylinder(curr,'north',.044,1.35,0,0,.12,'z');
 const head=g.mesh(curr,new T.ConeGeometry(.13,.34,20),'north',0,0,-.68);
 head.rotation.x=-Math.PI/2;
 const speed=arrow(rod,'teal',[1,0,0],1.1,0,.04,1.4);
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
 const {cylinder,arc,board}=g;
 board(parent,5,3.5,-2.1);
 cylinder(parent,'iron',.5,3.5,0,-.35,0);
 cylinder(parent,'carbon',1.18,.24,0,-1.94,0);
 for(let n=0;n<11;n++)arc(parent,'copper',.95,.085,0,-1.7+n*.155,0);
 cylinder(parent,'iron',1.15,.17,0,.04,0);
 const rings=[.58,0].map(gap=>arc(parent,'aluminium',.81,.155,0,.29,0,gap));
 return (s,p)=>rings.forEach((r,i)=>{r.visible=i===p.closed;r.position.y=.29+2.04*s.lift;});
}
function plateDemo(T,g,parent){
 const {group,box,cylinder,board,mark}=g;
 board(parent,7,3.8,-2.35);
 const fixed=[box(parent,'iron',.19,4.65,.24,0,0,-1.36),cylinder(parent,'brass',.15,1.65,0,2.12,-.63,'z')];
 const arm=group(parent,0,2.12,0);
 box(arm,'steel',.17,2.93,.12,0,-1.51,0);
 const solid=box(arm,'brass',1.58,1.34,.11,0,-3.42,0);
 const slots=group(arm);
 box(slots,'brass',1.58,.3,.11,0,-2.9,0);
 for(let i=-3;i<=3;i++)box(slots,'brass',.185,1.04,.11,i*.23,-3.57,0);
 for(const sign of [1,-1]){
  fixed.push(box(parent,sign===1?'north':'south',1.4,1.12,.54,0,-1.75,sign*.72));
  mark(parent,sign===1?'N':'S',0,-1.25,sign*.99,.48);
 }
 // Sculta magnet and stand; the swinging arm and plate stay the lab's own.
 ModelKit.mount(T,'eddy-brake',()=>!!parent.parent,parts=>{
  for(const key of ['north','south'])parts[key].material=g.surface(key);
  parts.post.material=g.surface('iron');parts.rod.material=g.surface('brass');
  fixed.forEach(m=>m.visible=false);
  for(const key of ['north','south','shoes','clamps','post','foot','bearing','rod','caps'])if(parts[key])parent.add(parts[key]);
 });
 return (s,p)=>{arm.rotation.z=s.swing;solid.visible=!!p.closed;slots.visible=!p.closed;};
}
function transformer(T,g,parent){
 const {group,box,arc,board,cable,arrow}=g;
 board(parent,7.3,3.7,-2.38);
 const core=group(parent);
 for(const sign of [-1,1]){
  box(core,'iron',5.6,.64,1.04,0,sign*1.97,0);
  box(core,'iron',.87,3.32,1.04,sign*2.36,0,0);
  for(let i=0;i<4;i++)box(core,'steel',5.6,.024,1.05,0,sign*(1.75+.13*i),0);
 }
 const windings=[-1,1].map(sign=>{
  const key=sign===-1?'copper':'teal',coil=group(parent,sign*2.36,0,0);
  const loops=Array.from({length:30},()=>arc(coil,key,.81,.067,0,0,0));
  for(const n of [-1,1])cable(coil,key,[[sign*.8,n*1.32,0],[sign*1.06,n*1.32,0],[sign*1.06,n*1.32,1.08]],.065);
  return loops;
 });
 ModelKit.mount(T,'transformer',()=>!!parent.parent,parts=>{
  const plain=core.children.slice();
  parts.core.material=g.surface('iron');
  parts.straps.material=g.surface('steel');
  const lower=parts.straps.clone();
  lower.rotation.x=Math.PI;
  core.add(parts.core,parts.straps,lower);
  // Reuse each named turn at the heights set by the existing turns controls.
  windings.forEach((loops,i)=>{
   const turn=i?parts.secondary:parts.primary;
   for(const loop of loops){
    loop.geometry.dispose();
    loop.geometry=turn.geometry;
    loop.name=turn.name;
    loop.rotation.set(0,0,0);
    loop.userData.keepShape=true;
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
function apparatus(id){
 let update;
 const views={
  wire:[[3.5,3.4,10.5],[2,2.6,6.5],[0,.1,10.5]],
  ac:[[5.8,8.4,10.6],[5.9,2.55,4.4],[12,2.6,1.1]],
  lenz:[[5.8,8.4,10.6],[3,3.7,7.9],[0,1.1,12]],
  transformer:[[3.2,4.1,10.7],[-2.3,2.4,7.1],[0,0,10]]
 };
 function view(i,s,p){
  const scene=$('#p-'+id+' .scene');
  const aspect=scene.clientWidth/Math.max(1,scene.clientHeight);
  const focus=id==='ac'&&i===1?[2.77,-.44,.37]:[0,id==='transformer'?-.2:-.56,0];
  const size=(id==='lenz'&&p.mode===1 ? .72 : id==='lenz'&&p.mode===2 ? .86 : 1)*Math.max(1,1.25/Math.max(1,aspect));
  return {pos:views[id][i].map((x,j)=>focus[j]+(x-focus[j])*size),look:focus};
 }
 return {
  build(T,scene){
   // Reuse the meshes when the kit restarts a scene.
   if(this.root){scene.add(this.root);return;}
   this.root=new T.Group();scene.add(this.root);
   const g=workshop(T,this.root);
   const fns={wire:[movingWire],ac:[generator],lenz:[generator,ringDemo,plateDemo],transformer:[transformer]};
   const models=fns[id].map(fn=>{const node=g.group(this.root);return {node,draw:fn(T,g,node)};});
   update=(s,p,hi)=>models.forEach(({node,draw},i)=>{
    node.visible=(p.mode||0)===i;
    if(node.visible)draw(s,p,hi);
   });
  },
  update(T,s,p,c,hi){update(s,p,hi);},
  fov:()=>42,observer:(s,p)=>view(0,s,p),zoom:(s,p)=>view(1,s,p),ride:(s,p)=>view(2,s,p)
 };
}

/* Flat diagrams share the same state and phase as their 3D counterparts. */
function diagram(id,x,v,c,s,p){
 x.save();
 x.translate(v.w/2,v.h/2);
 const k=Math.min(v.w/690,(v.h-52)/390);
 x.scale(k,k);
 const ink=c.ink, north=c.dark?'#ff777b':'#c92d37', south=c.dark?'#66afff':'#1c59a8';
 const copper=c.dark?'#ffa767':'#a5460b',metal=c.dark?'#afc5d6':'#526978';
 function stroke(color,w,...pts){
  x.lineJoin='round';x.lineCap='round';x.strokeStyle=color;x.lineWidth=w;x.beginPath();
  pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke();
 }
 function rect(col,a,b,w,h){x.fillStyle=col;x.fillRect(a,b,w,h);}
 function circle(col,a,b,r,w=0,gap=0){
  x.beginPath();x.arc(a,b,r,Math.PI/2+gap,Math.PI*2.5-gap);
  if(w){x.lineWidth=w;x.strokeStyle=col;x.stroke();}else{x.fillStyle=col;x.fill();}
 }
 function label(t,a,b,col=ink){
  x.textAlign='center';x.textBaseline='middle';x.font='bold '+Math.max(21,13/k)+'px system-ui';x.fillStyle=col;x.fillText(t,a,b);
 }
 function vector(col,a,b,u,w){
  stroke(col,5,[a,b],[u,w]);x.save();x.translate(u,w);x.rotate(Math.atan2(w-b,u-a));
  stroke(col,5,[-13,8],[0,0],[-13,-8]);x.restore();
 }
 if(id==='wire'){
  for(const n of [-1,1]){
   rect(n<0?north:south,-232,n*147-24,464,48);
   label(n<0?'N':'S',0,n*147,c.stage);
  }
  for(let i=-2;i<=2;i++)vector(c.accent,100*i,-103,100*i,103);
  const u=s.x*115;
  circle(copper,u,0,31);circle(c.stage,u,0,22);
  if(p.v){
   label(p.v>0?'⊗':'⊙',u,0);
   vector(ink,u,-54,u+90*Math.sign(p.v),-54);
   label('v',u+44*Math.sign(p.v),-78);
   label('I',u,55);
  }
 }else if(id==='transformer'){
  for(const sign of [-1,1]){
   rect(metal,-190,sign*142-19,380,38);rect(metal,sign*170-20,-143,40,286);
   const count=Math.round(Math.sqrt((sign<0?p.Np:p.Ns)/3000)*22);
   const col=sign<0?copper:c.accent;
   for(let j=0;j<count;j++)stroke(col,7,[sign*170-44,-105+j*210/(count-1)],[sign*170+44,-101+j*210/(count-1)]);
   for(const n of [-1,1])stroke(col,6,[sign*186,n*104],[sign*285,n*104],[sign*285,n*62]);
   label(sign<0?'Nₚ':'Nₛ',sign*273,-20);
   label(sign<0?p.Np:p.Ns,sign*273,19);
  }
  const d=Math.cos(s.time*4)>=0?1:-1;vector(c.stage,-58*d,-142,58*d,-142);
 }else if(p.mode===1){
  rect(metal,-19,-159,38,314);
  for(let j=0;j<10;j++)rect(copper,-80,28+j*13,160,9);
  rect(ink,-94,13,188,11);
  const y=-5-146*s.lift;
  x.save();x.translate(0,y);x.scale(1,.31);circle(metal,0,0,60,18,p.closed?0:.39);x.restore();
  circle(metal,191,-40,45,15,p.closed?0:.35);
  label(samples[1][p.closed][lang],191,52);
 }else if(p.mode===2){
  rect(south,-72,55,144,126);label('S',100,90);
  x.save();x.translate(0,-158);x.rotate(s.swing);
  stroke(metal,12,[0,0],[0,225]);rect(copper,-64,197,128,119);
  if(!p.closed)for(let j=-2;j<=2;j++)rect(c.stage,j*21-4,222,8,95);
  x.restore();circle(ink,0,-158,11);rect(north,-72,135,144,48);label('N',0,159,c.stage);
 }else{
  // End view down the axle. The dashed line is the field direction.
  const a=rad(s.angle),u=95*Math.sin(a),w=95*Math.cos(a);
  for(const n of [-1,1]){
   rect(n<0?north:south,-99+158*n,-113,45,226);
   label(n<0?'N':'S',-76+158*n,0,c.stage);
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
  label(tr('Slip rings','حلقتا الانزلاق'),155,145);label(tr('End view','منظر جانبي'),-76,145);
 }
 x.restore();
}

const kits={},meters={},labels={
 wire:pair('Moving wire','السلك المتحرك'),ac:pair('AC generator','مولّد متناوب'),
 lenz:pair('Lenz’s law','قانون لنز'),transformer:pair('Transformer','المحوّل'),chal:pair('Challenge','التحدّي')
};
const bdi=t=>'<bdi dir="ltr">'+t+'</bdi>';
function graph(){
 const points=Array.from({length:181},(_,i)=>(48+i*1.75)+','+(67-44*Math.sin(rad(i*2)))).join(' ');
 const ticks=[0,90,180,270,360].map(a=>{
  const x=48+a*.875;
  return '<path class="axis" opacity=".35" d="M'+x+' 16v102"/><text x="'+x+'" y="137">'+a+'°</text>';
 }).join('');
 return '<svg role="img" viewBox="0 0 396 146" xmlns="http://www.w3.org/2000/svg">'+
  '<g font-size="16" fill="currentColor" text-anchor="middle">'+ticks+
  '<text x="24" y="28">+Vₘₐₓ</text><text x="25" y="72">0</text><text x="24" y="116">−Vₘₐₓ</text></g>'+
  '<path class="axis" d="M48 67H370 M48 10V119"/><polyline class="trace" points="'+points+'"/>'+
  '<path class="marker" stroke-dasharray="4 3"/><circle class="marker" r="5"/></svg>';
}
function meter(id,s,p){
 const box=meters[id];
 if(!box)return;
 const put=html=>{if(html!==box.content){box.innerHTML=html;box.content=html;}};
 const line=(label,value)=>'<div>'+label+bdi(value)+'</div>';
 if(id==='wire'){
  const q=wireValues(p);
  put(line(tr('Induced EMF','القوة الدافعة الحثية'),p.B.toFixed(2)+' × '+p.L.toFixed(2)+' × '+Math.abs(p.v).toFixed(1)+' ≈ '+pretty(q.emf,6)+' V')+
   line(tr('Current','التيار'),pretty(q.emf,6)+' ÷ '+p.R.toFixed(2)+' ≈ '+pretty(q.current,6)+' A'));
 }else if(id==='ac'){
  const a=acValues(s,p);
  if(!box.graph){
   box.innerHTML=graph()+'<div class="read-graph"><strong></strong><bdi dir="ltr"></bdi><bdi dir="ltr"></bdi><bdi dir="ltr"></bdi></div>';
   box.graph=box.querySelector('svg');box.fields=[...box.querySelectorAll('.read-graph > *')];
   box.dot=box.querySelector('circle');box.cursor=box.querySelector('path.marker');
  }
  const px=48+s.angle*.875,py=67-(p.speed?44*Math.sin(rad(s.angle)):0);
  const trace=box.graph.querySelector('polyline');
  const scale=p.speed?'':'translate(0 67) scale(1 0.001)';
  if(trace.getAttribute('transform')!==scale)trace.setAttribute('transform',scale);
  box.dot.setAttribute('cx',px);box.dot.setAttribute('cy',py);
  box.cursor.setAttribute('d','M'+px+' 14V117');
  const title=tr('EMF against angle','القوة الدافعة بدلالة الزاوية');
  const row=[title,Math.round(s.angle)+'° · '+pretty(a.instant,4)+' V','Vₘₐₓ = '+pretty(a.peak,4)+' V','Vₑff = '+pretty(a.effective,4)+' V'];
  row.forEach((t,i)=>{if(box.fields[i].textContent!==t)box.fields[i].textContent=t;});
  if(box.graph.getAttribute('aria-label')!==title)box.graph.setAttribute('aria-label',title);
 }else if(id==='lenz'){
  const group=(arr,key)=>'<div class="choice">'+arr.map((v,i)=>'<button type="button" class="btn" data-key="'+key+'" data-value="'+i+'" aria-pressed="'+(i===p[key])+'">'+v[lang]+'</button>').join('')+'</div>';
  put(group(modes,'mode')+group(samples[p.mode],'closed')+'<button class="btn primary" type="button" data-key="run">'+
   [tr('Turn crank','أدر الذراع'),tr('Switch on','شغّل المغناطيس'),tr('Release','أفلت الصفيحة')][p.mode]+'</button>');
 }else{
  const t=transformerValues(p);
  put(line(tr('Ideal transformer','محوّل مثالي'),'Vₛ/Vₚ = Nₛ/Nₚ = Iₚ/Iₛ')+
   line(tr('Secondary voltage','الجهد الثانوي'),p.Vp.toFixed(1)+' × '+p.Ns+'/'+p.Np+' ≈ '+pretty(t.voltage)+' V')+
   line(tr('Primary current','التيار الابتدائي'),p.Is.toFixed(1)+' × '+p.Ns+'/'+p.Np+' ≈ '+pretty(t.current,4)+' A'));
 }
}
function badge(id,s,p){
 if(id==='wire')return p.v===0?tr('No current','لا يمر تيار'):p.v>0?tr('⊗ Current flows away','⊗ التيار إلى الداخل'):tr('⊙ Current flows toward you','⊙ التيار إلى الخارج');
 if(id==='transformer')return transformerValues(p).kind;
 if(id==='lenz')return effect(p);
 const a=acValues(s,p);
 if(!p.speed)return tr('Stopped · zero EMF','متوقف · الجهد صفر');
 if(Math.abs(a.instant)<1e-8)return tr('Perpendicular · zero EMF','عمودي · الجهد صفر');
 if(Math.abs(Math.cos(rad(s.angle)))<1e-8)return tr('Parallel · peak magnitude','موازٍ · القيمة العظمى');
 return a.instant>0?tr('Positive half-cycle','نصف الدورة الموجب'):tr('Negative half-cycle','نصف الدورة السالب');
}
function moduleFor(id){
 return {
  init(p){
   if(id==='lenz'&&p.mode==null)Object.assign(p,{mode:0,closed:0});
   const s={};start(s);if(id==='ac')s.angle=p.angle;return s;
  },
  act(name,s,p){start(s);if(id==='ac')s.angle=p.angle;},
  onParam(key,value,s){if(key==='angle')s.angle=value;},
  step(dt,p,s,snd){
   if(s.click){snd.blip(650,.045,.035);s.click=false;}
   advance(id,dt,p,s,snd);
  },
  sync(s,p,set){if(id==='ac'&&p.angle!==Math.round(s.angle))set('angle',Math.round(s.angle));},
  readout(s,p){meter(id,s,p);return readings(id,s,p);},
  badge:(s,p)=>badge(id,s,p),
  draw2d:(x,v,c,s,p)=>diagram(id,x,v,c,s,p),
  three:apparatus(id)
 };
}
function wireDrag(kit){
 const el=kit.el;
 let last=null;
 el.addEventListener('pointerdown',e=>{
  if(e.target.tagName!=='CANVAS')return;
  const rect=el.getBoundingClientRect();
  if(kit.is3d&&Math.abs(e.clientY-rect.top-rect.height/2)>rect.height*.22)return;
  last=e.clientX;kit.play(false);el.setPointerCapture(e.pointerId);e.stopImmediatePropagation();
 },true);
 el.addEventListener('pointermove',e=>{
  if(last===null||e.clientX===last)return;
  const s=kit.state,dx=e.clientX-last;last=e.clientX;
  s.x=Math.min(1.55,Math.max(-1.55,s.x+dx*6/el.clientWidth));
  const slider=$('#sk-wire-v');
  slider.value=(Math.abs(kit.P.v)||7)*Math.sign(dx);slider.dispatchEvent(new Event('input'));
 });
 for(const name of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(name,()=>last=null);
}
function setup(id){
 const host=$('#p-'+id),sp=specs[id];
 host.setAttribute('data-no-num','1');
 const kit=kits[id]=SimKit.mount(host,{...sp,id,lang,title:labels[id],module:moduleFor(id),
  ui:{
   en:{zoom:id==='ac'?'Slip rings':'Detail',ride:id==='ac'?'End view':'Front',observer:'Overview',explore:'Explore',restartStory:'Guided scenes',no3d:'WebGL unavailable. Showing the 2D diagram.',orbit:id==='wire'?'Drag the wire. Drag above to rotate.':'Drag to rotate. Scroll to zoom.'},
   ar:{zoom:id==='ac'?'الحلقتان':'تفاصيل',ride:id==='ac'?'من الطرف':'أمامي',observer:'نظرة عامة',explore:'استكشف',restartStory:'المشاهد',no3d:'العرض ثلاثي الأبعاد غير متاح. يظهر الرسم ثنائي الأبعاد.',orbit:id==='wire'?'اسحب السلك. اسحب فوقه لتدوير العرض.':'اسحب للتدوير ومرّر للتكبير والتصغير.'}
  }});
 const box=meters[id]=document.createElement('div');
 box.className='g-meter';box.lang=lang;box.dir=lang==='ar'?'rtl':'ltr';
 const bar=host.querySelector('.transport');
 bar.before(box);
 meter(id,kit.state,kit.P);
 // Reuse the kit's flat-view switch even on a fast machine.
 const flat=document.createElement('button');
 flat.className='btn g-flat';flat.type='button';flat.textContent='2D';
 const quality=bar.querySelector('.sk-quality');
 quality.before(flat);
 const cams=bar.querySelector('.seg');
 function refresh(){flat.hidden=cams.hidden;}
 flat.onclick=()=>{if(kit.is3d)host.querySelector('.sk-quality-card .primary').click();};
 new MutationObserver(refresh).observe(cams,{attributes:true,attributeFilter:['hidden']});refresh();
 const sound=bar.querySelector('button[aria-pressed]:not([data-cam])');
 if(id==='wire'||id==='transformer')sound.hidden=true;
 bar.lastElementChild.addEventListener('click',()=>setLanguage(host.querySelector('.panel').lang));
 if(id==='wire')wireDrag(kit);
 if(id==='ac')host.addEventListener('input',e=>{if(e.target.id==='sk-ac-angle')kit.play(false);},true);
 if(id==='lenz'){
  box.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const {key,value}=b.dataset,p=kit.P,s=kit.state;
   if(key==='run'){start(s);kit.play(true);return;}
   const wasOpen=p.mode===0&&!p.closed;
   const mode=key==='mode'?+value:p.mode;
   const closed=key==='mode'?1:+value;
   const previous=s.angle;
   kit.goBeat(mode*2+(mode===0?closed:1-closed));
   if(mode===0&&key==='closed'){
    s.angle=previous;s.click=wasOpen&&closed;kit.play(true);
   }
   meter(id,s,p);
   box.querySelector('[data-key="'+key+'"][data-value="'+value+'"]').focus({preventScroll:true});
  };
 }
 localize(id);
}
function localize(id){
 const kit=kits[id],host=$('#p-'+id);
 if(host.querySelector('.panel').lang!==lang)kit.setLang(lang);
 const panel=host.querySelector('.panel'),meterBox=meters[id];
 meterBox.lang=lang;meterBox.dir=panel.dir;
 host.querySelector('.transport').lang=lang;
 if(!panel.querySelector('.g-see')){
  const link=document.createElement('a');
  link.href='hands-on-induction.html';link.className='g-see';
  link.textContent=tr('See also · Electromagnetic Induction','انظر أيضًا · الحث الكهرومغناطيسي');
  panel.appendChild(link);
 }
 meter(id,kit.state,kit.P);
}
function revealCurrentTab(){
 $('.lg-nav .scr .ph[aria-current=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
}
function setLanguage(value){
 requestAnimationFrame(revealCurrentTab);
 lang=value;
 Object.keys(kits).forEach(localize);
 for(const screen of LAB.screens){
  screen.name=labels[screen.id][lang];
  const b=$('.lg-nav [data-ph="'+screen.id+'"]');
  if(b){b.lastChild.textContent=screen.name;b.lang=lang;}
  $('#p-'+screen.id).setAttribute('aria-label',screen.name);
 }
 const home=$('.lg-nav .home');
 if(home)home.lastChild.textContent=tr('Home','الرئيسية');
 const picker=$('.lg-home');
 if(picker){
  picker.dir=lang==='ar'?'rtl':'ltr';picker.lang=lang;
  picker.querySelector('h1').textContent=tr('Generators and Transformers','المولّدات والمحوّلات');
  picker.querySelector('.back').textContent=tr('← All simulations','جميع المختبرات →');
  picker.querySelectorAll('[data-ph]').forEach(b=>b.querySelector('b').textContent=labels[b.dataset.ph][lang]);
 }
 $('.topbar h1').textContent=tr('Generators and Transformers','المولّدات والمحوّلات');
 renderQuestion();
}

/* One pass through all ten problems. Store the shuffled order across language switches. */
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
 for(let i=3;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [indices[i],indices[j]]=[indices[j],indices[i]];
 }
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
  button.onclick=()=>{
   if(picked!==null)return;
   picked=n;if(!n)score++;
   renderQuestion();next.focus();
  };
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
LAB.reset=()=>{
 if(tab==='chal')newQuiz();
 else {kits[tab].setCam('observer');kits[tab].goBeat(0);}
};
LAB.onScreen=()=>{
 requestAnimationFrame(revealCurrentTab);
 if(innerWidth<=860)window.scrollTo(0,0);
 const panel=$('#p-'+tab+' .panel');
 if(panel)panel.scrollTop=0;
};
function drawAll(){
 if(tab!=='chal'&&!kits[tab])setup(tab);
 Object.entries(kits).forEach(([name,kit])=>kit.setActive(name===tab));
}
addEventListener('DOMContentLoaded',()=>{
 setLanguage(lang);
 $('.lg-nav .scr').addEventListener('focusin',e=>{
  if(e.target.matches(':focus-visible'))e.target.scrollIntoView({block:'nearest',inline:'nearest'});
 });
 $('.lg-nav .home').addEventListener('click',()=>queueMicrotask(()=>setLanguage(lang)));
});
addEventListener('resize',drawAll);
readColors();renderQuestion();themeLabel();
