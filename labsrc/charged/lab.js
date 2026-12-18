const bi=(en,ar)=>({en,ar});
let lang='en';
try{if(localStorage.getItem('site-lang')==='ar')lang='ar'}catch{}
const tr=(en,ar)=>lang==='ar'?ar:en;
const isolate=text=>`\u2066${text}\u2069`;
const math=text=>`<bdi dir="ltr">${text}</bdi>`;
const sig=(value,n=3)=>{
 if(!value)return '0';
 const rounded=Number(value.toPrecision(n));
 return rounded.toFixed(Math.max(0,n-1-Math.floor(Math.log10(Math.abs(rounded)))));
};

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches;
const host=()=>$('#p-'+tab);
const powerOf=n=>String(n).split('').map(c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
function sciText(v,digits=2){
 const [a,b]=v.toExponential(digits-1).split('e');
 return a+' × 10'+powerOf(+b);
}
function button(action,label,active){
 return `<button type="button" class="btn" data-action="${action}"${active===undefined?'':` aria-pressed="${active}"`}>${label}</button>`;
}
function slider(key,label,min,max,step){
 const id=tab+'-'+key;
 return `<div class="field"><div class="field-head"><label for="${id}">${label}</label><output class="val" dir="ltr" for="${id}"></output></div>
  <input id="${id}" data-key="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${state[tab][key]}"></div>`;
}
function note(t){return `<p class="note">${t}</p>`}
function choices(list){return `<div class="presets">${list.join('')}</div>`}
function label(x,y,t,role=''){
 return `<text x="${x}" y="${y}" class="${role}">${t}</text>`;
}
function line(d,role='',color='var(--ink)',width=3){
 return `<path class="${role}" d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function dot(x,y,r,fill='var(--accent)',role=''){
 return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" class="${role}"/>`;
}
function curve(fn,count=150){
 return Array.from({length:count+1},(_,i)=>(i?'L':'M')+fn(i/count).map(v=>v.toFixed(2)).join(' ')).join('');
}
function reading(name,value){return `<div><dt>${name}</dt><dd>${math(value)}</dd></div>`}
function badge(name,value){return `<div class="meter"><dt>${name}</dt><dd>${math(value)}</dd></div>`}
function value(key,text){
 const input=host().querySelector(`[data-key="${key}"]`);
 input.previousElementSibling.querySelector('output').textContent=text;
 input.setAttribute('aria-valuetext',text);
}
// Keep the diagram's coordinates and scale for the paths. Motion is slowed for teaching.
// Visibility of the three teaching aids is independent of the particle data.
const layers={field:true,reference:true,vectors:true};
function chargedTools(area){
 const q=sel=>area.querySelector(sel);
 const fields=Array.from(area.querySelectorAll('.controls [data-key]'),input=>{
  const short={b:tr('Field B','المجال B'),electric:tr('Field E','المجال E'),voltage:tr('Voltage','الجهد'),band:tr('Frequency','التردد')};
  return FloatingLab.range(short[input.dataset.key]||input.closest('.field').querySelector('label').textContent,
   input,input.getAttribute('aria-valuetext'));
 });
 const items=area.querySelectorAll('[data-action^=particle]');
 const choices=Array.from(items.length?items:area.querySelectorAll('[data-action^=preset]'),b=>({
  label:b.textContent,on:b.getAttribute('aria-pressed')==='true',run:()=>b.click()
 }));
 const checks=[];
 if(tab==='circle'&&!q('.exp-model').hidden){
  for(const [key,label] of [['field',tr('Field','المجال')],['vectors',tr('Vectors','المتجهات')],['reference',tr('Reference','المرجع')]]){
   checks.push({label,on:layers[key],run(){layers[key]=!layers[key];experiment.sync(modelData,q('.scene h2').textContent)}});
  }
 }
 const readings=Array.from(area.querySelectorAll('.meters .meter'),row=>[row.querySelector('dt').textContent,row.querySelector('dd').textContent]);
 const play=q('[data-action=pause]');
 return {ar:lang==='ar',t:tr,fields,checks,choices,readings,exit:()=>q('.lf-exit').click(),
  paused,pause:play&&(()=>play.click()),pauseLabel:play?.textContent,reset:()=>LAB.reset(),language:()=>language(tr('ar','en'))};
}
chargedTools.onExit=area=>{
 if(area.id!=='p-circle'||Object.values(layers).every(Boolean))return;
 layers.field=layers.vectors=layers.reference=true;
 experiment.sync(modelData,area.querySelector('.scene h2').textContent);
};


function chargedModel({T,group,mesh,box,ball,rod,arrow,tube,line,tag,lite,tr},id,d){
 const field=0x528ade,beam=0x00ac95,mag=0xe54b39,metal=0x526d85,amber=0xf29c26;
 const view={width:12.5,height:7.5,pitch:.24,yaw:-.29};
 const bright=c=>new T.MeshBasicMaterial({color:c});
 const glass=new T.MeshPhongMaterial({color:0x92cce9,transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide});
 const points=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 function fieldArrows(xs,ys){
  for(const x of xs)for(const y of ys)arrow(field,[x,y,.98],[x,y,-.98],.04);
  tag('B',[xs.at(-1),ys.at(-1)+.54,0],.56,undefined,'#24518b');
 }
 function trail(pts,color,size=.042){
  tube(bright(color),pts,size);
  const dot=ball(color,pts[0],.15);
  return u=>{
   const idx=u*(pts.length-1),i=Math.min(Math.floor(idx),pts.length-2);
   dot.position.set(...pts[i].map((a,k)=>a+(pts[i+1][k]-a)*(idx-i)));
  };
 }
 if(id==='waves'){
  // Positive E points up, positive B toward the viewer. E × B points right.
  const period=d.period/50,parts=lite?16:28,curves=[];
  arrow(metal,[-5.8,0,0],[6,0,0],.038);
  tag('c',[6.77,0,0],.58);
  const datum=[-5.45,0,0];
  for(const [axis,color,label,bg] of [[1,beam,'E','#00695d'],[2,mag,'B','#a33626']]){
   const to=[...datum];to[axis]=2.28;
   arrow(color,datum,to,.06);to[axis]=2.84;tag(label,to,.64,undefined,bg);
   const vectors=points(parts,u=>{
    const g=group([-4.85+9.8*u,0,0]);
    arrow(color,[0,0,0],axis===1?[0,1.9,0]:[0,0,1.9],.028,g);
    return g;
   });
   // Share one strip per field, only update positions as the wave advances.
   const n=parts*5,geo=new T.BufferGeometry(),buf=new T.BufferAttribute(new Float32Array(6*(n+1)),3);
   const indices=[];
   for(let i=0;i<n;i++){const j=2*i;indices.push(j,j+1,j+2,j+2,j+1,j+3)}
   geo.setIndex(indices);geo.setAttribute('position',buf);
   const strip=mesh(geo,new T.MeshBasicMaterial({color,side:T.DoubleSide}));
   strip.frustumCulled=false;
   curves.push(t=>{
    for(let i=0;i<=n;i++){
     const x=-4.85+9.8*i/n,amp=Math.sin(2*Math.PI*(x-t*1.35)/period);
     for(let j=0;j<2;j++){
      const h=1.9*amp+(j ? .055 : -.055);
      buf.setXYZ(2*i+j,x,axis===1?h:0,axis===2?h:0);
     }
     if(i%5===0){
      const g=vectors[i/5];g.visible=Math.abs(amp)>.06;
      g.scale.set(1,axis===1?amp:1,axis===2?amp:1);
     }
    }
    buf.needsUpdate=true;
   });
  }
  return {...view,width:14.8,pitch:d.angle*Math.PI/180,yaw:-.48,
   hint:tr('Drag to see both fields. Wavelengths are compressed.','اسحب لرؤية المجالين. الأطوال الموجية معروضة بمقياس مضغوط.'),
   animate(t){curves.forEach(update=>update(t))}};
 }
 if(id==='thomson'&&!d.off){
  const plate=(y,c,symbol)=>{
   box(c,[.12,y,0],[7.52,.14,2.55]);
   for(let i=-3;i<=3;i+=2)tag(symbol,[i,y,1.31],.43,undefined,y>0?'#8d3529':'#22466f');
  };
  plate(2.58,0xbb694c,'+');plate(-2.58,metal,'−');
  fieldArrows([-1.65,.45,2.55],[-1.18,1.18]);
  rod(metal,[-5.72,0,0],[-4.86,0,0],.52);
  rod(amber,[-5,0,0],[-4.78,0,0],.28);
  tag('e⁻',[-5.23,.88,0],.56);
  box(glass,[4.86,0,0],[.14,5.2,2.7]);
  for(const y of [-2.6,2.6])box(metal,[4.86,y,0],[.16,.1,2.76]);
  for(const z of [-1.35,1.35])box(metal,[4.86,0,z],[.16,5.3,.08]);
  arrow(0x9559c5,[-3.62,0,0],[-3.62,d.E/55000,0],.055);
  arrow(mag,[-3.62,0,0],[-3.62,-d.v*d.B/55000,0],.055);
  tag('Fᴇ',[-4.12,1.6,0],.49,undefined,'#683c96');
  tag('Fʙ',[-4.12,-1.6,0],.49,undefined,'#99362b');
  const path=new T.CurvePath();
  for(let i=1;i<d.path.length;i++)path.add(new T.LineCurve3(new T.Vector3(...d.path[i-1]),new T.Vector3(...d.path[i])));
  const move=trail(points(180,u=>path.getPoint(u).toArray()),beam,.055);
  ball(bright(amber),d.path.at(-1),.14);
  return {...view,height:8.2,yaw:-.22,pitch:.17,
   hint:tr('Compare the upward electric force and the downward magnetic force at entry.','قارن عند الدخول بين القوة الكهربائية لأعلى والقوة المغناطيسية لأسفل.'),
   animate(t){move((t/4)%1)}};
 }
 if(id==='circle'||id==='thomson'){
  const th=id==='thomson',R=th?d.r*43.6:d.R/50,sign=th?-1:d.sign;
  if(th||layers.field)fieldArrows([-3.65,-1.83,0,1.83,3.65],[-1.65,0,1.65]);
  const circle=r=>points(100,u=>[r*Math.sin(2*Math.PI*u),-sign*r*Math.cos(2*Math.PI*u),0]);
  if(!th&&layers.reference){
   const ref=line(0x8997ae,circle(d.base));
   ref.material.dispose();
   ref.material=new T.LineDashedMaterial({color:0x8997ae,dashSize:.17,gapSize:.13});
   ref.computeLineDistances();
  }
  tube(bright(beam),circle(R),.046);
  if(th){rod(beam,[-4.85,R,0],[0,R,0],.04);rod(metal,[-5.5,R,0],[-4.78,R,0],.29)}
  const orbit=group(),body=group([0,-sign*R,0],orbit);
  rod(amber,[0,0,0],[R,0,0],.038,orbit);tag('r',[R+.37,0,0],.44,orbit);
  ball(sign<0?beam:amber,[0,0,0],.17,body);
  if(th||layers.vectors){
   arrow(mag,[0,0,0],[0,sign*Math.min(1.28,.93*R),0],.062,body);
   arrow(0x329963,[0,0,0],[1.41,0,0],.059,body);
   tag('v',[1.74,0,0],.49,body,'#116337');
   tag('Fʙ',[-.4,sign*Math.min(1.22,.9*R),0],.49,body,'#99362b');
  }
  tag(th?'e⁻':d.p.symbol,[-.49,-sign*.32,0],.52,body);
  return {...view,width:12,height:8.3,
   hint:tr('The magnetic force points inward. The velocity is tangent to the circle.','تتجه القوة المغناطيسية نحو المركز، وتكون السرعة مماسّية للمسار.'),
   animate(t){orbit.rotation.z=sign*t*.88*d.B/.0035}};
 }
 // Spectrometer. All ion paths use the same scale, including isotope comparisons.
 const colors=[beam,0x9451db,mag],x=-.85,y=-2.55;
 fieldArrows([.81,2.37,3.93],[-1.6,0,1.6]);
 box(metal,[x-.14,.38,0],[.23,5.28,1.7]);
 box(0x183447,[x, .38,0],[.12,5.23,1.25]);
 tag(tr('Detector','الكاشف'),[-2.62,2.5,0],.57);
 rod(metal,[-5.12,y,0],[-4.12,y,0],.45);tag(d.p.symbol,[-4.66,y+.84,0],.56);
 for(const [sx,c,symbol] of [[-3.35,0xb96546,'+'],[x,metal,'−']]){
  for(const dir of [-1,1])box(c,[sx,y+.38*dir,0],[.14,.45,1.6]);
  tag(symbol,[sx,y-.91,0],.41);
 }
 rod(beam,[-4.15,y,0],[x,y,0],.04);
 const moves=d.R.map((r,i)=>{
  const R=21*r;
  const pts=points(96,u=>[x+R*Math.sin(u*Math.PI),y+R*(1-Math.cos(u*Math.PI)),0]);
  const move=trail(pts,colors[i],d.iso ? .019 : .052);
  ball(bright(colors[i]),[x+.08,y+2*R,0],d.iso ? .049 : .12);
  if(d.iso){
   const labelY=.98*i-.94;
   line(colors[i],[[x,y+2*R,.88],[-2.2,labelY,.88],[-2.9,labelY,.88]]);
   tag('Ne · '+isotopes[i][0],[-3.92,labelY,.88],.51,undefined,['#00695d','#69318b','#99362b'][i]);
  }else{
   arrow(amber,[3,y+R,0],[3,y,0]);arrow(amber,[3,y+R,0],[3,y+2*R,0]);
   tag('2r',[3.56,y+R,0],.54);
   for(const h of [y,y+2*R])line(metal,[[x,h,0],[3,h,0]]);
  }
  return move;
 });
 return {...view,height:8.5,yaw:.29,
  hint:tr('Drag to look through the slit. Use 2D for the detector readings and abundance chart.','اسحب للنظر عبر الشق. اعرض الرسم الثنائي لرؤية قراءات الكاشف ومخطط الوفرة.'),
  animate(t){moves.forEach((move,i)=>move(Math.min(1,(t%5)/(3.8+i*.09))))}};
}

let modelData;
const experiment=window.ExperimentView(chargedModel,tr,()=>paused||reduced.matches);
function result(question,picture,meters,equation,reason,detail){
 const area=host(),svg=area.querySelector('.apparatus');
 area.querySelector('.scene h2').textContent=question;
 svg.innerHTML=picture;
 experiment.sync(modelData,question);
 area.querySelector('.meters').innerHTML=meters;
 area.querySelector('.equation').innerHTML=equation;
 area.querySelector('.reason').innerHTML=reason;
 area.querySelector('.values').innerHTML=detail;
 svg.setAttribute('aria-label',question+' '+area.querySelector('.meters').innerText);
}



const names={thomson:bi('Thomson','طومسون'),circle:bi('Circle','الدائرة'),mass:bi('Spectrometer','المطياف'),waves:bi('Waves','الموجات'),chal:bi('Challenge','تحدٍّ')};
const e=1.60e-19,me=9.11e-31,mp=1.67e-27,c=3.00e8,ratio=1.759e11;
const particles=[
 {name:bi('Electron','إلكترون'),symbol:'e⁻',m:me,z:-1},
 {name:bi('Proton','بروتون'),symbol:'p⁺',m:mp,z:1},
 {name:bi('Neon','نيون'),symbol:'Ne²⁺',m:3.3e-26,z:2},
 {name:bi('Neon','نيون'),symbol:'Ne⁺',m:3.3e-26,z:1}
];
const examples={
 thomson:[bi('Balance','اتزان'),bi('Deflect','انحراف'),bi('E off','أوقف E')],
 circle:[bi('Example 3','مثال ٣'),bi('Faster','أسرع'),bi('Weaker B','مجال أضعف')],
 mass:[bi('Example 4','مثال ٤'),bi('Isotopes','النظائر')],
 waves:[bi('Green','ضوء أخضر'),bi('UV','فوق بنفسجي'),bi('Microwave','ميكروويف')]
};
// Seven samples in frequency order. No invented band boundaries.
/* OWN NUMBERS */ // Frequency samples outside the three practice settings.
const bands=[
 [bi('Radio','راديو'),bi('Broadcasting','البث الإذاعي'),1e8],
 [bi('Microwave','ميكروويف'),bi('Radar','الرادار'),c/.022],
 [bi('Infrared','تحت الحمراء'),bi('Remote controls','أجهزة التحكم عن بُعد'),3e13],
 [bi('Visible','مرئي'),bi('Vision','الإبصار'),5.70e14],
 [bi('Ultraviolet','فوق البنفسجية'),bi('Fluorescence','الفلورة'),8.2e14],
 [bi('X-rays','سينية'),bi('Imaging','التصوير'),3e18],
 [bi('Gamma','غاما'),bi('Astronomy','علم الفلك'),1e21]
];
const state={};
function preset(id,index){
 /* OWN NUMBERS */ // Comparison settings and missing apparatus fields.
 const initial={
  thomson:()=>({electric:[70,35,70][index],b:3.5,off:index===2}),
  circle:()=>({speed:index===1?3:2,b:index===2?2.5:3.5,particle:0}),
  mass:()=>({voltage:34,b:50,particle:2}),
  waves:()=>({band:[3,4,1][index],angle:38})
 };
 state[id]={index,...initial[id]()};
}
Object.keys(examples).forEach(k=>preset(k,0));
const quantity=(x,unit,n=2)=>x?sciText(x,n)+' '+unit:'0 '+unit;
const fields=()=>note(tr('⊗ means into the page.','الرمز ⊗ يعني إلى داخل الصفحة.'));
function particleButtons(ids,s){
 return choices(ids.map(i=>button('particle'+i,i<2?particles[i].name[lang]:math(particles[i].symbol),i===s.particle)));
}
function controls(s){
 /* OWN NUMBERS */ // Exploration ranges.
 if(tab==='thomson')return slider('electric',tr('Electric field E','المجال الكهربائي E'),5,100,1)+
  slider('b',tr('Magnetic field B','المجال المغناطيسي B'),2,5,.1)+
  button('off',tr('Switch off E','أوقف المجال الكهربائي'),s.off)+
  note(tr('E and B are example values.','قيم المجالين الكهربائي والمغناطيسي توضيحية.'))+fields();
 if(tab==='circle')return particleButtons([0,1,2,3],s)+
  slider('speed',tr('Speed','السرعة'),1,3,.1)+slider('b',tr('Magnetic field B','المجال المغناطيسي B'),2,5,.1)+
  note(tr('Dashed circle: same particle at Example 3 settings.','تبيّن الدائرة المتقطعة مسار الجسيم نفسه بإعدادات المثال ٣.'))+fields();
 if(tab==='mass')return (s.index?'':particleButtons([2,3,1],s))+
  slider('voltage',tr('Accelerating voltage','جهد التسريع'),20,60,1)+
  slider('b',tr('Magnetic field B','المجال المغناطيسي B'),40,80,1)+
  note(s.index?tr('Neon masses and abundances are example values.','كتل نظائر النيون ونسب وفرتها قيم توضيحية.'):
   tr('B and r are example values.','المجال المغناطيسي ونصف القطر قيمتان توضيحيتان.'))+fields();
 return slider('band',tr('Frequency sample','عيّنة تردّد'),0,6,1)+slider('angle',tr('View angle','زاوية الرؤية'),12,65,1)+
  note(tr('One frequency per band. Spacing is schematic.','لكل نطاق تردد واحد. المسافات توضيحية.'))+
  note(tr('The transmitter drives an antenna. The antenna sends waves.','يغذّي المرسِل الهوائي، فيرسل الهوائي موجات.'))+
  note(tr('A coil and capacitor form an LC circuit. It oscillates like a pendulum. AM changes carrier amplitude. FM changes carrier frequency.','تتذبذب دائرة الملف والمكثف مثل البندول. يتغيّر اتساع الموجة الحاملة في AM وتردّدها في FM.'));
}
const teal='var(--c-teal)',red='var(--c-terra)',gold='var(--c-ochre)',violet='var(--c-violet)',green='var(--c-green)';
function arrow(x,y,u,v,color){
 const a=Math.atan2(v-y,u-x),size=Math.min(11,Math.hypot(u-x,v-y)*.5);
 const head=t=>`${u-size*Math.cos(a+t)} ${v-size*Math.sin(a+t)}`;
 return line(`M${x} ${y}L${u} ${v}M${head(.55)}L${u} ${v}L${head(-.55)}`,'',color,4);
}
function crosses(x,y,w,h){
 let marks='';
 for(let i=x;i<=x+w;i+=65)for(let j=y;j<=y+h;j+=61)marks+=`M${i-5} ${j-5}l10 10m-10 0l10 -10`;
 return line(marks,'cross','var(--muted)',2);
}
function track(path,color=teal){
 return line(path,'',color,4)+`<circle class="traveller" r="8" fill="${color}" style="offset-path:path('${path}')"/>`;
}
function drawThomson(s){
 const E=s.off?0:s.electric*1000,B=s.b/1000,v=2e7;
 const straight=Math.abs(E-v*B)<1e-6,r=v/(ratio*B);
 const forceE=e*E,forceB=e*v*B;
 value('electric',E/1000+' kV/m');value('b',quantity(B,'T'));
 host().querySelector('#thomson-electric').disabled=s.off;
 host().querySelector('[data-action=off]').textContent=s.off?tr('Switch on E','شغّل المجال الكهربائي'):tr('Switch off E','أوقف المجال الكهربائي');
 modelData={off:s.off,r,E,B,v,path:[[-5,0,0],[-3.62,0,0]]};
 let picture=label(307,27,tr('B ⊗ into the page','المجال B إلى داخل الصفحة ⊗'))+
  `<rect x="22" y="45" width="576" height="300" rx="119" class="tube"/>`+
  crosses(143,80,360,235);
 if(s.off){
  const R=r*2180;
  picture+=track(`M60 ${194-R}H310a${R} ${R} 0 1 1 -0.01 0`)+
   arrow(310,194,310+R,194,gold)+dot(310,194,5)+label(337+R,200,'r','reading')+
   arrow(310,194-R,401,194-R,green)+label(420,201-R,'v')+
   label(113,208,'e⁻');
 }else{
  // v points right. With B into the screen, the electron initially curves down.
  // Exact crossed-field trajectory parametrised by cyclotron phase.
  const drift=E/B,scale=5000/(ratio*B);
  let path='M64 195H129';
  for(let i=1;i<=850;i++){
   const phase=i*.015,x=129+scale*(drift*phase+(v-drift)*Math.sin(phase));
   const y=195+scale*(v-drift)*(1-Math.cos(phase));
   if(x>550||x<85||y<69||y>321)break;
   modelData.path.push([(x-310)/50,(195-y)/50,0]);
   path+=`L${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  picture+=line('M130 66H502M130 324H502','','var(--muted)',9)+
   label(109,75,'+')+label(109,331,'−')+
   arrow(475,98,475,155,violet)+label(499,133,'E')+
   line('M129 195H547','dash','var(--muted)',2)+track(path)+
   label(81,174,'e⁻')+arrow(129,195,203,195,green)+label(221,184,'v')+
   arrow(129,195,129,195-E*.001,violet)+label(168,113,'Fᴇ','electric')+
   arrow(129,195,129,195+v*B*.001,red)+label(168,291,'Fʙ','magnetic');
 }
 picture+=label(310,377,s.off?tr('Magnetic field only','مجال مغناطيسي فقط'):straight?tr('Straight beam','حزمة مستقيمة'):
  E>v*B?tr('Bends up','تنحرف لأعلى'):tr('Bends down','تنحرف لأسفل'),'reading');
 result(tr('When is the beam straight?','متى تسير الحزمة في خط مستقيم؟'),picture,
  badge(tr('Electric force','القوة الكهربائية'),quantity(forceE,'N',3))+badge(tr('Magnetic force','القوة المغناطيسية'),quantity(forceB,'N',3)),
  s.off?math(`r ≈ ${sig(r*100,2)} cm · |q|/m = v/(Br)`):math(`${straight?'v = ':''}E/B = ${quantity(E/B,'m/s',3)}`),
  s.off?tr('Measure the radius to find charge per mass.','قِس نصف القطر لإيجاد نسبة الشحنة إلى الكتلة.'):
  straight?tr('The forces cancel. Switch off E.','تتّزن القوتان. أوقف المجال الكهربائي.'):tr('Match E/B to the beam speed.','اجعل نسبة المجالين مساوية لسرعة الحزمة.'),
  reading(tr('Beam speed','سرعة الحزمة'),quantity(v,'m/s'))+reading(tr('Electron |q|/m','نسبة شحنة الإلكترون إلى كتلته'),'1.759 × 10¹¹ C/kg')+
  reading(tr('Electron mass','كتلة الإلكترون'),quantity(me,'kg',3)));
}


function drawCircle(s){
 const p=particles[s.particle],v=s.speed*1e7,B=s.b/1000;
 const massPerCharge=p.m/(Math.abs(p.z)*e),r=massPerCharge*v/B;
 const ref=massPerCharge*2e7/.0035;
 const scale=Math.min(([80,101,65,130][s.particle])/ref,137/r),R=r*scale,base=ref*scale;
 const sign=Math.sign(p.z),y=192+sign*R;
 value('speed',quantity(v,'m/s'));value('b',quantity(B,'T'));
 const path=`M240 ${y}a${R} ${R} 0 1 ${sign<0?1:0} -.01 0`;
 modelData={sign,R,base,p,B};
 const art=crosses(43,63,345,250)+
  label(305,28,tr('B ⊗ into the page','المجال B إلى داخل الصفحة ⊗'))+
  `<circle cx="240" cy="192" r="${base}" fill="none" stroke="var(--muted)" class="dash" stroke-width="3"/>`+
  track(path)+dot(240,192,4,'var(--ink)')+line(`M240 192h${R}`,'',gold,4)+label(259+R,200,'r')+
  arrow(240,y,343,y,green)+label(362,y+6,'v')+
  arrow(240,y,240,y-sign*Math.min(74,.86*R),red)+label(196,y-sign*Math.min(62,.75*R),'Fʙ','magnetic')+
  dot(240,y,9,teal)+label(143,y+5,p.symbol)+
  label(504,125,tr('Radius','نصف القطر'))+label(504,161,sig(r)+' m','reading')+
  label(504,235,tr('Reference','المرجع'))+label(504,271,sig(ref)+' m')+
  label(310,375,sign<0?tr('Electron bends down','ينحرف الإلكترون لأسفل'):tr('Positive charge bends up','تنحرف الشحنة الموجبة لأعلى'),'reading');
 const book=s.particle===0&&s.speed===2&&s.b===3.5;
 const rule=tr('Use the right-hand rule for positive ions. Reverse for electrons.','استخدم قاعدة اليد اليمنى للشحنة الموجبة، واعكس الاتجاه للإلكترون.');
 result(tr('What makes the radius larger?','متى يزداد نصف القطر؟'),art,
  badge(tr('Mass','الكتلة'),quantity(p.m,'kg',s.particle<2?3:2))+
  badge(tr('Radius','نصف القطر'),r<1?sig(r*100)+' cm':sig(r)+' m'),
  math('r = mv / (|q|B)')+' · '+math('F = q(v × B)'),rule,
  (p.symbol==='p⁺'?reading(tr('Proton q/m','نسبة شحنة البروتون إلى كتلته'),quantity(e/mp,'C/kg',3)):'')+
  reading(tr('Charge','الشحنة'),(p.z<0?'−':'+')+quantity(Math.abs(p.z)*e,'C',p.z===2?2:3))+
  reading(tr('Radius ratio','نسبة نصفي القطر'),sig(r/ref)+' ×')+
  (book?reading(tr('Using the book’s |q|/m','باستخدام نسبة الشحنة إلى الكتلة في الكتاب'),sig(v/(ratio*B),2)+' m ≈ '+sig(100*v/(ratio*B),2)+' cm')+
   note(tr('Rounded constants give slightly different radii.','تختلف النتائج قليلًا بسبب تقريب الثوابت.')):'')+
  note(tr('Scale changes with particle and radius. Compare the measured radii.','يتغيّر المقياس ليلائم الجسيم. قارن أنصاف الأقطار المقيسة.')));
}
// Illustrative neon isotope masses in proton-mass units and percentages.
/* OWN NUMBERS */
const isotopes=[[20,75],[21,10],[22,15]];
function drawMass(s){
 const B=s.b/1000,V=s.voltage,p=particles[s.particle],q=p.z*e;
 const radius=m=>Math.sqrt(2*m*V/q)/B;
 const r=radius(p.m),mass=q*B*B*r*r/(2*V);
 const colors=[teal,violet,red],iso=s.index===1;
 value('b',(B).toFixed(3)+' T');value('voltage',V+' V');
 modelData={iso,p,R:iso?isotopes.map(([m])=>radius(m*mp)):[r]};
 const slit=314,x=194,k=1050;
 let pic=label(304,27,tr('Magnetic field B ⊗','المجال المغناطيسي B ⊗'))+
  crosses(225,68,iso?120:310,230)+
  `<rect x="18" y="283" width="88" height="62" rx="14" class="tube"/>
   <rect x="182" y="47" width="12" height="258" rx="4" fill="var(--muted)"/>`+
  line('M188 323V344 M123 289V304 M123 324V342','','var(--muted)',9)+
  label(61,323,p.symbol,'reading')+label(76,268,`${V} V`)+
  label(122,366,'+')+label(187,366,'−')+
  (iso?label(92,60,tr('Detector','الكاشف'))+label(92,87,tr('Magnified','مكبّر'),'reading')+line('M167 106V230','','var(--muted)',4):
   label(92,95,tr('Detector','الكاشف'))+line('M130 110L181 139','','var(--muted)',2))+
  arrow(108,314,177,314,green)+label(65,373,tr('Source','المصدر'))+
  label(269,350,tr('Slit','الشق'))+line('M240 341L193 315','','var(--muted)',2);
 const arc=(r,col)=>{
  const R=r*k,end=slit-2*R;
  return track(`M${x} ${slit}a${R} ${R} 0 0 0 0 ${-2*R}`,col)+dot(x,end,5,col);
 };
 let meters,equation,reason,detail;
 if(!iso){
  const R=k*r,top=slit-2*R;
  pic+=arc(r,teal)+line(`M194 ${top}H423 M194 ${slit}H423`,'dash','var(--muted)',2)+
   line(`M194 ${slit-R}h${R}`,'',gold,4)+dot(194,slit-R,4)+
   label(218+R,slit-R+7,'r')+arrow(420,slit-R,420,top,teal)+arrow(420,slit-R,420,slit,teal)+
   label(514,slit-R-11,'2r')+label(514,slit-R+24,sig(2*r*100)+' cm','reading');
  meters=badge(tr('Radius','نصف القطر'),sig(r,2)+' m')+badge(tr('Ion mass','كتلة الأيون'),quantity(mass,'kg'))+
   badge(tr('Proton masses','بوحدة كتلة البروتون'),sig(mass/mp,2)+' mₚ');
  equation=math('q/m = 2V / (B²r²)')+' · '+math('m = qB²r² / (2V)');
  reason=tr('The ion follows a semicircle.','يقطع الأيون نصف دائرة.');
  detail=reading(tr('Charge','الشحنة'),quantity(q,'C',p.z===2?2:3))+
   reading(tr('Field × radius','المجال × نصف القطر'),quantity(B*r,'T·m',3))+
   reading(tr('Detector distance','المسافة إلى موضع الاصطدام'),sig(2*r)+' m');
 }else{
  const mean=isotopes.reduce((a,[m,pct])=>a+m*pct/100,0);
  pic+=label(486,66,tr('Abundance','الوفرة'))+line('M375 84V290H600');
  detail='';
  isotopes.forEach(([m,pct],i)=>{
   const rad=radius(m*mp),cx=419+70*i,h=pct*2.25;
   const enlarged=218-100*(rad-radius(20*mp))/(radius(22*mp)-radius(20*mp));
   pic+=line(`M167 ${enlarged}L194 ${slit-2*k*rad}`,'',colors[i],2)+
    dot(167,enlarged,6,colors[i])+label(82,enlarged+7,`${m} · ${sig(2*rad*100)} cm`)+
    arc(rad,colors[i])+line(`M${cx} 284v${-h}`,'',colors[i],13)+
    label(cx,266-h,pct+'%')+label(cx,322,m);
   detail+=reading(`Ne · ${m} mₚ`,`${pct}% · 2r = ${sig(2*rad*100)} cm`);
  });
  pic+=label(487,364,tr('Mass','الكتلة')+' (mₚ)');
  meters=badge(tr('Average mass','متوسط الكتلة'),sig(mean)+' mₚ')+badge(tr('Ion charge','شحنة الأيون'),'2e');
  equation=math(isotopes.map(([m,pct])=>`${m} mₚ × ${pct}%`).join(' + ')+` = ${sig(mean)} mₚ`);
  reason=tr('Heavier isotopes land farther from the slit.','تصطدم النظائر الأثقل بالكاشف بعيدًا عن الشق.');
 }
 result(iso?tr('Which isotope lands farthest?','أيّ النظائر يصل إلى أبعد نقطة؟'):tr('How can a track reveal mass?','كيف نعرف الكتلة من المسار؟'),pic,meters,equation,reason,detail);
}


// Orthographic projection of a transverse wave. Rotate the camera around +x.
// E along +y and B along +z give E × B along +x.
function waveBasis(angle){
 const a=angle*Math.PI/180;
 function project(y,z){
  const p=window.THREE?new THREE.Vector3(0,y,z).applyAxisAngle(new THREE.Vector3(1,0,0),a):
   {y:y*Math.cos(a)-z*Math.sin(a),z:y*Math.sin(a)+z*Math.cos(a)};
  return [-.36*p.z,-p.y];
 }
 return [project(1,0),project(0,1)];
}
function drawWaves(s){
 const [region,use,f]=bands[s.band],lambda=c/f,practice=[1,3,4].includes(s.band);
 const digits=s.band===3?3:2;
 const freq=quantity(f,'Hz',digits),length=quantity(lambda,'m',digits);
 value('band',freq);value('angle',s.angle+'°');
 const [Y,Z]=waveBasis(s.angle);
 // Compress the full spectrum into seven illustrative samples. Keep E and B in phase.
 const period=300-18*s.band;
 modelData={period,angle:s.angle};
 function field([dx,dy],color){
  const path=curve(t=>{
   const x=-period-95+t*(740+period),amplitude=96*Math.sin(2*Math.PI*x/period);
   return [x+dx*amplitude,147+dy*amplitude];
  },350);
  let vectors='';
  for(let i=-16;i<34;i++){
   const x=i*period/12,h=96*Math.sin(i*Math.PI/6);
   if(Math.abs(h)>1)vectors+=line(`M${x} 147l${dx*h} ${dy*h}`,'field-line',color,1.7);
  }
  return `<g class="wave-trace">${vectors}${line(path,'',color,4)}</g>`;
 }
 const axis=(dir,color,name)=>{
  const x=134+96*dir[0],y=147+96*dir[1];
  return arrow(134,147,x,y,color)+label(x-18,y+7,name);
 };
 const marks=['Radio','MW','IR','Vis','UV','X','γ'];
 let strip='';
 for(let i=0;i<7;i++){
  const x=13+i*85,selected=i===s.band;
  strip+=`<rect x="${x}" y="284" width="82" height="46" rx="6" fill="${selected?'var(--accent)':'var(--sunk)'}" stroke="var(--border-strong)"/>
   ${label(x+41,315,marks[i],selected?'inverse':'')}
   ${selected?`<path d="M${x+41} 282l-10 -12h20z" fill="var(--accent)"/>`:''}`;
 }
 const picture=`<defs><clipPath id="waveWindow"><rect x="191" y="35" width="420" height="215"/></clipPath></defs>
  ${label(310,26,tr('Travel','الانتشار')+' →')}
  ${line('M134 147H601','dash','var(--muted)',2)}
  ${axis(Y,teal,'E')}${axis(Z,red,'B')}${arrow(134,147,204,147,green)}${dot(134,147,6)}
  <g clip-path="url(#waveWindow)"><g style="--period:${period}px;--duration:${(period/58).toFixed(2)}s">
  ${field(Y,teal)}${field(Z,red)}</g></g>
  ${label(174,365,tr('Higher frequency','تردد أعلى')+' →')}${strip}
  ${line('M355 337v4h248v-4','','var(--bad-fg)',3)}${label(480,370,tr('Can harm','قد تضرّ'),'danger')}`;
 const warning=s.band>=4?tr('Can cause harm.','قد تسبّب ضررًا.'):'';
 const extra=s.band===3?'526 nm':s.band===4?'370 nm':s.band===1?'2.2 cm':null;
 result(tr('How do the fields move?','كيف يتحرّك المجالان؟'),picture,
  badge(tr('Frequency','التردد'),freq)+badge(tr('Wavelength','الطول الموجي'),length),
  math('c = λf = 3.00 × 10⁸ m/s')+(extra?' · '+math('λ ≈ '+extra):''),
  `<strong>${region[lang]}</strong> · ${use[lang]} ${warning?`<strong class="warning">${warning}</strong>`:''}`+
  `<div>${tr('E and B are perpendicular. Both are perpendicular to travel.','يتعامد المجالان أحدهما مع الآخر ومع اتجاه الانتشار.')}</div>`,
  reading(tr('Dielectric speed','السرعة في وسط عازل'),'v = c / √K')+
  note(tr('Changing fields generate each other without wires.','يولّد تغيّر كلّ مجال المجال الآخر دون أسلاك.'))+
  note(tr('UV, X-rays and gamma rays can harm.','قد تضرّ الأشعة فوق البنفسجية والسينية وأشعة غاما.'))+
  note(practice?tr('Practice result checked by calculation.','تمّ التحقّق من نتيجة التدريب بالحساب.'):tr('Frequency and wavelength are example values.','التردد والطول الموجي قيمتان توضيحيتان.')));
}

const painters={thomson:drawThomson,circle:drawCircle,mass:drawMass,waves:drawWaves};
function drawAll(){
 experiment.detach();
 if(tab==='chal'){renderQuiz();return}
 const s=state[tab],area=host();
 area.dir=lang==='ar'?'rtl':'ltr';
 area.lang=lang;
 const help=area.querySelector('.panel > .lg-help');
 area.innerHTML=`<div class="play">
  <div class="scene">
   <h2></h2>
   <svg class="apparatus" viewBox="0 0 620 385" role="img" aria-label="${names[tab][lang]}" dir="ltr"></svg>
   <dl class="meters"></dl>
  </div>
  <div class="summary group"><div class="equation"></div><div class="reason" role="status"></div></div>
  <div class="transport">
   ${(reduced.matches)?'':button('pause',paused?tr('Play','تشغيل'):tr('Pause','إيقاف مؤقت'))}
   <div class="related">
    <a href="magnetism-lab.html#charges">${tr('See also: Magnetism lab','انظر أيضًا: مختبر المغناطيسية')}</a>
   </div>
   ${button('language',tr('العربية','English'))}
  </div>
 </div>
 <aside class="panel">
  <section class="group">
   <h2>${tr('Guided scenes','مشاهد موجّهة')}</h2>
   <div class="presets">${examples[tab].map((e,i)=>button('preset'+i,e[lang],!s.adjusted&&s.index===i)).join('')}</div>
  </section>
  <section class="group controls"><h2>${tr('Controls','أدوات التحكّم')}</h2>${controls(s)}</section>
  <dl class="group values"></dl>
 </aside>`;
 experiment.mount(area,tab);
 if(help)area.querySelector('.panel').prepend(help);
 painters[tab](s);
 window.FloatingLab?.(area,chargedTools);
}

// The dialog fallback moves a screen outside .screens.
function onLabEvent(type,handler){
 for(const area of document.querySelectorAll('.screens .screen'))area.addEventListener(type,handler);
}
onLabEvent('input',e=>{
 const key=e.target.dataset.key;
 if(!key)return;
 state[tab][key]=Number(e.target.value);
 if(tab!=='mass'&&key!=='angle'){
  state[tab].adjusted=true;
  host().querySelectorAll('[data-action^=preset]').forEach(b=>b.setAttribute('aria-pressed','false'));
 }
 painters[tab](state[tab]);
});
onLabEvent('click',e=>{
 const target=e.target.closest('[data-action]');
 if(!target)return;
 const a=target.dataset.action,i=Number(a.at(-1)),s=state[tab];
 if(a==='pause'){
  paused=!paused;experiment.invalidate();root.classList.toggle('paused',paused);
  target.textContent=paused?tr('Play','تشغيل'):tr('Pause','إيقاف مؤقت');
  return;
 }
 const panel=host().querySelector('.panel'),scroll=panel.scrollTop;
 if(a==='language')language(tr('ar','en'));
 else{
  if(a.startsWith('preset')){preset(tab,i);experiment.replay()}
  else if(a==='off'){experiment.replay();s.off=!s.off;s.adjusted=true}
  else if(a.startsWith('particle')){s.particle=i;s.adjusted=true}
  drawAll();
 }
 const next=host().querySelector(`[data-action="${a}"]`);
 next.focus({preventScroll:true});
 host().querySelector('.panel').scrollTop=scroll;
});
// Keep keyboard focus clear of the bottom navigation and sticky diagram.
$('.screens').addEventListener('focusin',e=>{
 const el=e.target;
 if(host().classList.contains('lab-wide')||innerWidth>860||!el.matches(':focus-visible'))return;
 requestAnimationFrame(()=>{
  if(document.activeElement!==el)return;
  const scene=host().querySelector('.scene');
  const top=scene&&getComputedStyle(scene).position==='sticky'?
   scene.getBoundingClientRect().bottom:$('.topbar').getBoundingClientRect().bottom;
  const bottom=$('.lg-nav').getBoundingClientRect().top;
  const rect=el.getBoundingClientRect();
  if(rect.top<top+8)window.scrollBy(0,rect.top-top-8);
  else if(rect.bottom>bottom-8)window.scrollBy(0,rect.bottom-bottom+8);
 });
});


// Correct option first. Keep the same shuffled order after a language change.
const GEN=[
 [bi('Equal opposite forces act on the beam. Which way does it go?','تؤثر في الحزمة قوتان متساويتان ومتعاكستان. كيف تتحرك؟'),
  [bi('Straight ahead','في خط مستقيم'),bi('Along the electric field','باتجاه المجال الكهربائي'),bi('Into the page','إلى داخل الصفحة'),bi('It stops.','تتوقف.')],
  bi('The net force is zero.','محصلة القوتين تساوي صفرًا.')],
 [bi('Which speed balances the crossed fields?','عند أي سرعة تتزن القوتان في المجالين المتعامدين؟'),
  ['v = E/B','v = B/E','v = EB','v = E + B'],
  bi('Set electric and magnetic forces equal.','ساوِ بين مقدارَي القوتين الكهربائية والمغناطيسية.')],
 [bi('Velocity points right. B points into the page. Which way does a positive ion bend?','تتجه السرعة يمينًا والمجال المغناطيسي إلى داخل الصفحة. إلى أين ينحرف الأيون الموجب؟'),
  [bi('Up','لأعلى'),bi('Down','لأسفل'),bi('Into the page','إلى داخل الصفحة'),bi('Straight ahead','إلى الأمام مباشرةً')],
  bi('The right-hand rule gives an upward force.','تحدّد قاعدة اليد اليمنى اتجاه القوة لأعلى.')],
 [bi('Change one quantity. What increases the radius?','غيّر كمية واحدة. ما الذي يزيد نصف القطر؟'),
  [bi('Greater mass','زيادة الكتلة'),bi('Slower particle','تقليل السرعة'),bi('Stronger magnetic field','زيادة المجال المغناطيسي'),bi('Larger charge magnitude','زيادة مقدار الشحنة')],
  bi('Heavier particles bend less at equal speed.','عند تساوي السرعة تنحرف الجسيمات الأثقل بدرجة أقل.')],
 [bi('An electron travels at 2.0 × 10⁷ m/s. The field is 3.5 × 10⁻³ T. Estimate the track radius in centimetres.','في المثال ٣، سرعة الإلكترون 2.0 × 10⁷ m/s والمجال 3.5 × 10⁻³ T. قدّر نصف القطر بالسنتيمتر.'),
  ['≈ 3 cm','≈ 0.03 cm','≈ 30 cm','≈ 300 cm'],
  bi('Convert the radius from metres to centimetres.','حوّل نصف القطر من المتر إلى السنتيمتر.')],
 [bi('Which formula gives the positive ion’s mass?','أيّ معادلة تعطي كتلة الأيون الموجب؟'),
  ['m = qB²r²/(2V)','m = 2V/(qB²r²)','m = qBr/(2V)','m = 2VqB²r²'],
  bi('Square both the field and radius.','ربّع كلًّا من المجال ونصف القطر.')],
 [bi('Same charge, voltage and field. Which isotope lands farther away?','عند ثبات الشحنة والجهد والمجال، أيّ النظائر يصل إلى مسافة أكبر؟'),
  [bi('The heavier isotope','النظير الأثقل'),bi('The lighter isotope','النظير الأخف'),bi('Both land together.','يصلان إلى النقطة نفسها.'),bi('Neither reaches the detector.','لا يصل أيّ منهما إلى الكاشف.')],
  bi('A larger radius increases the landing distance.','تزداد المسافة بزيادة نصف القطر.')],
 [bi('Green light has frequency 5.70 × 10¹⁴ Hz. Find its wavelength in vacuum.','تردّد الضوء الأخضر 5.70 × 10¹⁴ Hz. أوجد طوله الموجي في الفراغ.'),
  ['526 nm','526 m','5.26 × 10⁻⁷ nm','5.26 × 10⁷ m'],
  bi('Divide light speed by frequency. Convert to nanometres.','اقسم سرعة الضوء على التردد، ثم حوّل إلى النانومتر.')],
 [bi('Which order shows increasing frequency?','أيّ ترتيب يمثّل تزايد التردد؟'),
  [bi('Radio, infrared, visible, ultraviolet','راديو، تحت الحمراء، مرئي، فوق البنفسجية'),bi('Ultraviolet, visible, infrared, radio','فوق البنفسجية، مرئي، تحت الحمراء، راديو'),bi('Radio, visible, infrared, ultraviolet','راديو، مرئي، تحت الحمراء، فوق البنفسجية'),bi('Gamma, X-rays, radio, visible','غاما، سينية، راديو، مرئي')],
  bi('Shorter wavelengths mean higher frequencies in vacuum.','في الفراغ يزداد التردّد بنقصان الطول الموجي.')],
 [bi('Which three regions carry the warning here?','ما النطاقات الثلاثة التي تحمل تحذيرًا هنا؟'),
  [bi('Ultraviolet, X-rays, gamma rays','فوق البنفسجية والسينية وغاما'),bi('Radio, microwave, infrared','الراديو والميكروويف وتحت الحمراء'),bi('Visible, radio, gamma rays','المرئي والراديو وغاما'),bi('Infrared, visible, ultraviolet','تحت الحمراء والمرئي وفوق البنفسجية')],
  bi('The three highest-frequency regions are marked.','وُضعت علامة على النطاقات الثلاثة الأعلى تردّدًا.')]
];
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
 const title=tr('Charged Particles and Electromagnetic Waves','الجسيمات المشحونة والموجات الكهرومغناطيسية');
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
LAB.reset=()=>{
 experiment.reset();experiment.replay();
 if(tab==='chal')restartQuiz();
 else{
  preset(tab,0);drawAll();
 }
};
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
reduced.addEventListener('change',()=>{paused=reduced.matches;root.classList.toggle('paused',paused);drawAll()});
root.classList.toggle('paused',paused);
themeLabel();
