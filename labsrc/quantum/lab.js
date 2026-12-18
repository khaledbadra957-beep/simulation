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

const names={glow:bi('Glow','التوهّج'),photons:bi('Photons','الفوتونات'),waves:bi('Waves','الموجات'),atom:bi('Atom','الذرّة'),chal:bi('Challenge','تحدٍّ')};
const H=6.63e-34,EV=1.60e-19,HC=1240;
const slope=H*1e14/EV; // eV per 10¹⁴ Hz
// Keep each independently rounded entry in the supplied table.
const metals=[
 [bi('Cesium','السيزيوم'),'4.70',637,'1.95'],
 [bi('Magnesium','المغنيسيوم'),'8.84',339,'3.66'],
 [bi('Silver','الفضة'),'11.1',270,'4.6'],
 [bi('Sodium','الصوديوم'),'5.70',526,'2.36']
];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches;
const host=()=>$('#p-'+tab);
const powerOf=n=>String(n).split('').map(c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
function sciText(v,digits=2){
 const [a,b]=v.toExponential(digits-1).split('e');
 return a+' × 10'+powerOf(+b);
}
const ev=v=>sig(v)+' eV';
const hz=f=>f+' × 10¹⁴ Hz';
const examples={
 /* OWN NUMBERS */ glow:[bi('Dull red','أحمر خافت'),bi('Hotter','أسخن'),bi('White hot','أبيض متوهّج')],
 photons:[bi('Example 1','مثال ١'),bi('Example 2','مثال ٢'),bi('Red light','ضوء أحمر')],
 waves:[bi('Baseball','كرة بيسبول'),bi('Example 3','مثال ٣')],
 atom:[bi('Example 4','مثال ٤'),bi('Example 5','مثال ٥'),bi('Visible light','ضوء مرئي')]
};
const state={};
function preset(id,index){
 // Example 1 sets the retarding voltage precisely. Example 2 uses 400 nm.
 /* OWN NUMBERS */
 const initial={
  glow:()=>({temp:[1400,2700,4800][index]}),
  photons:()=>({metal:3,f:[5.70+4/slope,HC/400/slope,HC/680/slope][index],bias:index===0?4:0,brightness:60,points:[]}),
  waves:()=>index?{mass:1,speed:5.1}:{mass:.145,speed:38},
  atom:()=>({from:[1,2,3][index],to:[2,1,2][index],orbit:false,absorb:index===0})
 };
 state[id]={index,...initial[id]()};
}
Object.keys(examples).forEach(k=>preset(k,0));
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
function controls(s){
 /* OWN NUMBERS */ // Interactive ranges and comparison settings.
 if(tab==='glow')return slider('temp',tr('Temperature','درجة الحرارة'),1400,4800,50)+
  note(tr('Temperatures are example values.','درجات الحرارة قيم توضيحية.'))+
  `<div class="key"><span>${tr('Planck','بلانك')}</span><span>${tr('Wave theory','النظرية الموجية')}</span></div>`+
  note(tr('Wave theory fails at short wavelengths. This is the ultraviolet catastrophe.','تعجز النظرية الموجية عن تفسير الإشعاع عند الأطوال الموجية القصيرة. تُسمّى هذه المشكلة كارثة الأشعة فوق البنفسجية.'));
 if(tab==='photons')return `<div class="metals">${metals.map(([name],i)=>button('metal'+i,name[lang],s.metal===i)).join('')}</div>`+
  `<div class="threshold">${tr('Threshold','العتبة')} ${math(hz(metals[s.metal][1])+' · '+metals[s.metal][2]+' nm')}</div>`+
  slider('f',tr('Frequency','التردد'),3,18,.01)+slider('brightness',tr('Brightness','السطوع'),1,100,1)+
  slider('bias',tr('Opposing voltage','الجهد المعاكس'),0,6,.01)+
  choices([button('record',tr('Take point','سجّل نقطة')),button('clear',tr('Clear points','امسح النقاط'))])+
  note(tr('Example 2 uses 400 nm (example values).','ضوء المثال ٢ بطول موجي '+isolate('400 nm')+' (قيمة توضيحية).'))+
  note(tr('Scattered X-rays lose energy (Compton effect).','تفقد الأشعة السينية المتشتتة طاقة (تأثير كومبتون).'))+math('p = h / λ');
 if(tab==='waves')return (s.index?
  slider('mass',tr('Mass','الكتلة'),.5,2,.1)+slider('speed',tr('Speed','السرعة'),1,9,.1):
  slider('mass',tr('Mass','الكتلة'),.05,.3,.005)+slider('speed',tr('Speed','السرعة'),5,90,1))+
  note(tr('Slider changes explore example values.','غيّر القيم لتجربة أمثلة أخرى.'))+
  note(tr('Davisson and Germer observed electron diffraction (1927).','لاحظ دافيسون وجيرمر حيود الإلكترونات عام ١٩٢٧.'))+
  note(tr('Measuring position disturbs momentum (Heisenberg).','يؤثر قياس الموضع في الزخم (هايزنبرغ).'));
 const levels=(key,title)=>`<h3>${title}</h3><div class="levels" role="group" aria-label="${title}">${Array.from({length:6},(_,i)=>button(key+(i+1),math(i+1),s[key]===i+1)).join('')}</div>`;
 return levels('from',tr('Start level','المستوى الابتدائي'))+levels('to',tr('End level','المستوى النهائي'))+
  choices([button('levels',tr('Levels','المستويات'),!s.orbit),button('orbit',tr('Standing wave','موجة واقفة'),s.orbit)])+
  `<h3>${tr('Spectrum','الطيف')}</h3>`+
  choices([button('emission',tr('Emission','انبعاث'),!s.absorb),button('absorption',tr('Absorption','امتصاص'),s.absorb)])+
  note(tr('Emission lines identify elements. Fraunhofer lines are dark in sunlight.','تُميّز خطوط الانبعاث العناصر. وتظهر خطوط فراونهوفر داكنة في طيف الشمس.'));
}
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

// All sizes and animation times below are illustrative. The existing solvers
// supply the emissions, spectrum, de Broglie ratio and transition energies.
function quantumModel({T,V,world,mesh,put,group,box,ball,rod,arrow,tube,line,tag,lite,tr},id,v){
 const navy=0x142c40,steel=0x8cabbc,gold=0xf5af36,aqua=0x10a6b2;
 const glass=new T.MeshPhongMaterial({color:0x96e4fa,transparent:true,opacity:.15,depthWrite:false,shininess:100});
 function shade(nm){
  const h=light(nm).match(/hsl\(([\d.]+)/);
  return h?new T.Color().setHSL(+h[1]/360,.98,.57):new T.Color(0x9295cd);
 }
 function rim(r,y,c){
  const o=mesh(new T.TorusGeometry(r,.04,7,64),c,[0,y,0]);o.rotation.x=Math.PI/2;
 }
 function base(y){
  return [rod(navy,[0,y,0],[0,y+.28,0],2.9),rod(steel,[0,y+.28,0],[0,y+.36,0],2.85)];
 }
 // Sculta stand parts (models/quantum-stand.glb): same sizes and places as the simple rods and boxes they replace.
 const token=++quantumModel.token;
 function sculta(names,y,plain){
  if(!window.ModelKit)return;
  ModelKit.mount(T,'quantum-stand',()=>quantumModel.token===token,parts=>{
   plain.forEach(o=>o.visible=false);
   names.forEach(n=>{if(parts[n]){parts[n].position.y+=y;world.add(parts[n])}});
   experiment.invalidate();
  });
 }
 if(id==='glow'){
  const {u,temp}=v;
  const plain=base(-3.48);
  for(let i=0;i<5;i++)plain.push(rod(i%2?navy:steel,[0,-3.1+i*.17,0],[0,-2.93+i*.17,0],i%2?.83:.95));
  sculta(['stand','plate','socket','cap'],-3.48,plain);
  const profile=[[.82,-2.25],[.85,-1.94],[1.05,-1.59],[1.61,-1.02],[1.91,-.31],[1.96,.42],[1.76,1.26],[1.31,1.94],[.71,2.32],[.01,2.46]];
  mesh(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),lite?24:60),glass);
  rim(.85,-2.2,steel);
  for(const sign of [-1,1]){
   rod(steel,[sign*.4,-2.25,0],[sign*.4,-.72,0],.055);
   rod(steel,[sign*.4,-.72,0],[sign*1.23,.36,0],.05);
  }
  const color=new T.Color().setHSL((8+34*u)/360,1,.38+.59*u);
  const spiral=Array.from({length:201},(_,i)=>[-1.23+i*2.46/200,.36+.2*Math.sin(i*Math.PI/8),.20*Math.cos(i*Math.PI/8)]);
  tube(new T.MeshBasicMaterial({color}),spiral,.07);
  tube(new T.MeshBasicMaterial({color,transparent:true,opacity:.14+.18*u,depthWrite:false}),spiral,.14);
  put(new T.PointLight(color,1.3+3*u,5),[0,.15,.1]);
  tag(temp+' K',[0,-2.85,1.8],.66);
  return {width:6.7,height:7.5,pitch:.14,graph:'216 0 404 385',hint:tr('Rotate the filament. Compare its colour with the moving peak.','دوّر الفتيلة وقارن لونها بموضع قمّة المنحنى.')};
 }
 if(id==='photons'){
  const {status,nm,count,active,emits,transit,bias}=v;
  const plain=base(-2.4);
  rod(glass,[-2.4,0,0],[2.4,0,0],1.51);
  for(const sign of [-1,1]){
   const x=sign*2.35;
   rod(navy,[x-.16,0,0],[x+.16,0,0],1.58);
   rod(sign<0?gold:steel,[x-.18-sign*.2,0,0],[x+.18-sign*.2,0,0],1.35);
   plain.push(box(steel,[x,-1.64,0],[.36,.88,.86]));
   if(bias)tag(sign<0?'+':'−',[x,-.7,1.67],.57);
  }
  sculta(['stand','plate','cradles'],-2.4,plain);
  const beam=shade(nm);
  rod(new T.MeshBasicMaterial({color:beam,transparent:true,opacity:.28}),[.5,2.62,0],[-1.97,0,0],.15);
  const ray=Array.from({length:count},()=>ball(new T.MeshBasicMaterial({color:beam}),[0,0,0],.125));
  const electrons=emits?Array.from({length:count},(_,i)=>ball(aqua,[0,(i-(count-1)/2)*.4,0],.163)):[];
  tag(status,[0,-2,1.7],.66);tag(sig(nm)+' nm',[1.5,2.32,0],.52);
  return {width:6.9,height:6.65,yaw:-.17,pitch:.15,graph:'241 0 379 385',
   hint:tr('Blue dots are electrons. Invisible light is shown in grey.','النقاط الزرقاء إلكترونات. نمثّل الضوء غير المرئي بالرمادي.'),
   animate(t){
    ray.forEach((o,i)=>{const a=(t*.53+i/count)%1;o.position.set(.5-2.47*a,2.62*(1-a),0)});
    electrons.forEach((o,i)=>{
     const a=(t*.31+i/count+.18)%1;
     o.position.x=-1.82+3.64*(active?a:4*a*(1-a)*transit/144);
    });
   }};
 }
 if(id==='waves'){
  const {electron,ratio,speed}=v;
  const g=group();arrow(steel,[-4,-1.48,0],[4,-1.48,0],.058);
  if(electron){
   ball(aqua,[0,0,0],.38,g);tag('e⁻',[0,.78,0],.56,g);
   const span=2.55*ratio;
   tube(aqua,Array.from({length:341},(_,i)=>{const x=i/340*8-4;return [x,.46*Math.sin(2*Math.PI*x/span),0]}),.042);
  }else{
   ball(0xf4eada,[0,0,0],.97,g);
   for(const sign of [-1,1]){
    const seam=a=>{const v=.49+.18*Math.cos(a*2),r=Math.sqrt(1-v*v);return [sign*v,r*Math.cos(a),r*Math.sin(a)]};
    tube(0xbb3525,Array.from({length:100},(_,i)=>seam(i*2*Math.PI/99)),.026,g);
    if(!lite)for(let i=0;i<22;i++){
     const a=i*Math.PI/11,p=seam(a),q=seam(a+.09);p[0]-=.07;q[0]+=.07;rod(0xc34031,p,q,.022,g);
    }
   }
  }
  return {width:9,height:6,pitch:.19,yaw:.08,graph:'313 0 307 385',
   hint:tr('Motion is slowed. Wavelength and object size use different scales.','الحركة مبطّأة. يختلف مقياس الطول الموجي عن مقياس حجم الجسم.'),
   animate:t=>{const a=(t*(electron?speed/25:speed/190)+.5)%1;g.position.x=6*(a-.5);g.rotation.x=t*.7}};
 }
 const {from,to,nm,orbit,delta}=v;
 const atomGraph=innerWidth<=560?'0 280 620 105':'0 0 620 385';
 ball(0xd74638,[0,0,0],.3);
 const radius=n=>.61+.45*n;
 if(orbit){
  const pts=Array.from({length:145},(_,i)=>i*Math.PI/72);
  const wave=line(aqua,pts.map(a=>[2.4*Math.cos(a),0,2.4*Math.sin(a)]));
  for(let i=0;i<2*to;i++){
   const a=(i+.5)*Math.PI/to;ball(gold,[2.4*Math.cos(a),0,2.4*Math.sin(a)],.126);
  }
  tag('2πr = '+to+'λ',[0,-.35,3.05],.58);
  return {width:7,height:6.6,pitch:.89,graph:atomGraph,
   hint:tr('Gold nodes stay fixed. This standing wave is a model.','تبقى العُقَد الذهبية ثابتة. هذه الموجة الواقفة نموذج توضيحي.'),
   animate:t=>{const attr=wave.geometry.attributes.position;
    pts.forEach((a,i)=>attr.setY(i,.68*Math.cos(to*a)*Math.cos(t*2)));
    attr.needsUpdate=true}};
 }
 for(let n=1;n<=6;n++)rim(radius(n),0,n===from?gold:n===to?aqua:steel);
 const e=group();ball(aqua,[0,0,0],.19,e);
 const photon=group();ball(new T.MeshBasicMaterial({color:shade(nm)}),[0,0,0],.17,photon);
 tag('n = '+from,[-radius(from),0,.18],.43);tag('n = '+to,[0,0,-radius(to)],.43);
 const absorption=delta>0;
 return {width:7.8,height:7.2,pitch:.86,graph:atomGraph,
  hint:tr('Bohr model. Rings show allowed levels, not measured paths. Grey marks invisible light.','نموذج بور. تمثّل الحلقات مستويات الطاقة المسموحة وليست مسارات مرصودة. يُمثَّل الضوء غير المرئي بالرمادي.'),
  animate(t){
   const a=(t%6)/6,before=a<.5;
   e.position.x=radius(before?from:to);
   photon.visible=absorption?before:!before;
   const q=Math.abs(a-.5)*2;
   photon.position.set(radius(absorption?from:to)-q,3.9*q,1.3*q);
  }};
}

let modelData;
quantumModel.token=0;
const experiment=window.ExperimentView(quantumModel,tr,()=>paused||reduced.matches);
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


// Wavelength is relative. Choose the scale so the exponent is 1/(x t).
function drawGlow(s){
 const t=s.temp/1400,u=(s.temp-1400)/3400;
 modelData={u,temp:s.temp};
 const color=`hsl(${8+34*u} 100% ${38+59*u}%)`;
 const spectrum=x=>1/(x**5*Math.expm1(1/(x*t)));
 const samples=Array.from({length:301},(_,i)=>spectrum((i+1)/500));
 const peak=Math.max(...samples),px=237+350*samples.indexOf(peak)/300;
 const graph=curve(z=>[237+350*z,301-216*spectrum((300*z+1)/500)/peak],300);
 const classical=curve(z=>[237+350*z,301-Math.min(275,216*t/(((300*z+1)/500)**4*peak))]);
 const filament=curve(z=>[50+121*z,154+14*Math.sin(12*Math.PI*z)]);
 const art=`<defs>
 <radialGradient id="glowHalo"><stop stop-color="${color}" stop-opacity=".75"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>
 <linearGradient id="curveFill" x2="0" y2="1"><stop stop-color="var(--c-teal)" stop-opacity=".45"/><stop offset="1" stop-color="var(--c-teal)" stop-opacity=".04"/></linearGradient>
 <clipPath id="chartEdge"><rect x="237" y="40" width="355" height="265"/></clipPath>
 </defs>
 <rect x="9" y="27" width="202" height="290" rx="28" class="night"/>
 ${dot(110,155,100,'url(#glowHalo)')}
 ${line('M81 265V213L50 154M140 265V213L171 154','','var(--line)',5)}
 ${line('M81 250C81 217 28 213 25 143C20 22 201 22 196 143C193 213 140 217 140 250Z','glass','var(--c-teal)')}
 ${line(filament,'shine',color,19)}${line(filament,'',color,6)}
 <rect x="73" y="249" width="75" height="42" rx="12" fill="var(--muted)"/>
 ${line('M74 259h73M74 270h73M74 281h73','','var(--line)',4)}
 ${label(111,356,s.temp+' K','reading')}
 ${label(430,28,tr('Relative intensity','الشدة النسبية'))}
 ${line('M237 49V301H594')}
 <path d="${graph}V301H237Z" fill="url(#curveFill)"/>
 <g clip-path="url(#chartEdge)">${line(classical,'dashed','var(--c-terra)',4)}</g>
 ${line(graph,'','var(--c-teal)',5)}
 ${line(`M${px} 85V301`,'guide','var(--muted)',2)}${dot(px,85,8,'var(--c-ochre)')}
 ${label(410,353,tr('Wavelength','الطول الموجي')+'  λ →')}`;
 value('temp',s.temp+' K');
 result(tr('Where does the peak move?','إلى أين تتحرّك القمّة؟'),art,
  badge(tr('Temperature','درجة الحرارة'),s.temp+' K')+badge(tr('Relative power','القدرة النسبية'),sig(t**4)+' ×'),
  math('E = nhf')+' · '+tr('Planck fixed this with quanta.','فسّر بلانك ذلك بكمّات الطاقة.'),
  tr('Hotter filaments peak at shorter wavelengths. The graph scales to each peak.','تنتقل القمّة نحو الأطوال الموجية الأقصر مع التسخين. يتغيّر مقياس الشدة مع كل قمّة.'),
  reading(tr('Power compared with','القدرة مقارنةً بدرجة حرارة'), '1400 K')+reading(tr('Peak wavelength ratio','نسبة طول موجة القمّة'),sig(1/t)+' ×'));
}
// Approximate screen colours for visible light. Invisible bands use a labelled proxy.
function light(nm){
 if(nm<380||nm>750)return 'var(--muted)';
 const stops=[[380,280],[410,270],[435,245],[486,191],[530,125],[580,52],[620,13],[660,0],[750,0]];
 const i=stops.findIndex(([w])=>w>=nm);
 const [a,h]=stops[Math.max(0,i-1)],[b,k]=stops[i];
 return `hsl(${h+(k-h)*(nm-a)/(b-a||1)} 98% 57%)`;
}
function band(nm){
 if(nm<380)return tr('Ultraviolet','فوق بنفسجي');
 if(nm>750)return tr('Infrared','تحت الأحمر');
 return tr('Visible','مرئي');
}
function drawPhotons(s){
 const [,threshold,,work]=metals[s.metal],f0=+threshold;
 const energy=s.f*slope,nm=HC/energy;
 // Anchor the intercept to f₀. Subtracting rounded W instead would shift it.
 const ke=(s.f-f0)*slope,emits=ke>1e-9,stops=s.bias>=ke-1e-9;
 const near=Math.abs(ke)<1e-9;
 const active=emits&&!stops;
 const status=near?tr('At threshold','عند تردد العتبة'):!emits?tr('No emission','لا انبعاث'):
  stops?tr('Stopped','توقّفت الإلكترونات'):tr('Collected','تصل الإلكترونات');
 const color=light(nm);
 const transit=active?144:Math.min(139,144*ke/(s.bias||1));
 const count=Math.ceil(s.brightness/20);
 modelData={status,nm,count,active,emits,transit,bias:s.bias};
 let tube=`<rect x="10" y="85" width="228" height="200" rx="54" fill="var(--sunk)" stroke="var(--border-strong)" stroke-width="3"/>
  ${label(121,30,band(nm))}${label(121,64,sig(nm)+' nm','reading')}
  ${line('M42 130V245M206 130V245','','var(--muted)',14)}
  ${line('M42 246V312H100 M206 246V312H145')}
  ${label(122,320,'V')}${label(123,368,status,'reading')}
  ${s.bias>0?label(43,116,'+')+label(206,116,'−'):''}
  <g opacity="${.35+.65*s.brightness/100}">${line('M154 87L47 182','beam',color,8)}</g>`;
 if(emits){
  for(let i=0;i<count;i++){
   const y=148+i*22;
   tube+=`<g style="--dx:${transit}px;--delay:${-i*.48}s">${dot(53,y,7,'var(--c-teal)',active?'electron':'electron turn')}</g>`;
  }
  tube+=line(`M53 258h${transit}l-9 -6m9 6l-9 6`,'','var(--c-teal)');
 }
 const X=f=>270+f*17.5,Y=e=>301-e*41;
 const graph=`${label(437,30,'KEₘₐₓ (eV)')}${line('M270 52V301H598')}
  ${[2,4].map(y=>line(`M270 ${Y(y)}H585`,'guide','var(--muted)',1)+label(254,Y(y)+7,y)).join('')}
  ${[0,10,15].map(x=>label(X(x),329,x)).join('')}
  ${label(438,368,'f (× 10¹⁴ Hz)')}
  ${line(`M${X(f0)} 273V301`,'guide','var(--c-ochre)')}${label(X(f0),263,'f₀','reading')}
  ${dot(X(f0),301,6,'var(--c-ochre)')}
  ${s.points.length?line(`M${X(f0)} 301L${X(Math.max(...s.points))} ${Y((Math.max(...s.points)-f0)*slope)}`,'','var(--accent)',4):''}
  ${s.points.map(f=>dot(X(f),Y((f-f0)*slope),7)).join('')}
  ${emits?`<circle cx="${X(s.f)}" cy="${Y(ke)}" r="10" stroke="var(--c-rose)" fill="none" stroke-width="4"/>`:''}
  ${label(389,88,tr('Slope','الميل')+' = h')}`;
 value('f',hz(s.f.toFixed(2)));value('brightness',s.brightness+' %');value('bias',s.bias.toFixed(2)+' V');
 const record=host().querySelector('[data-action=record]');
 record.textContent=tr('Take point','سجّل نقطة')+' ('+s.points.length+')';
 record.disabled=!emits||s.points.includes(s.f);
 host().querySelector('[data-action=clear]').disabled=!s.points.length;
 const example=s.index===0&&s.metal===3&&Math.abs(ke-4)<1e-8;
 const kinetic=emits?(example?'4.0':sig(ke)):near?'0':null;
 const workLine=s.index===1&&s.metal===3?math('W ≈ 1240 eV·nm / 526 nm ≈ 2.36 eV'):math('W = hf₀');
 const reason=example?math('KEₘₐₓ = eVₛₜₒₚ = 4.0 eV = 6.4 × 10⁻¹⁹ J'):
  !emits?tr('More brightness cannot raise photon energy.','زيادة السطوع لا ترفع طاقة الفوتون.'):
  tr('Brightness changes electron count. Frequency changes energy.','يغيّر السطوع عدد الإلكترونات، ويغيّر التردد الطاقة.');
 result(tr('Which photons free electrons?','أيّ الفوتونات تحرّر الإلكترونات؟'),tube+graph,
  badge(tr('Photon','الفوتون'),ev(energy))+badge(tr('Work function','دالة الشغل'),work+' eV')+
  badge(tr('Max KE','أقصى طاقة حركية'),kinetic===null?'—':kinetic+' eV'),
  math('E = hf = hc/λ')+' · '+workLine+`<div>${math('KEₘₐₓ = hf − hf₀')} · ${math(kinetic===null?'Vₛₜₒₚ —':'Vₛₜₒₚ = '+kinetic+' V')}</div>`,
  reason,reading(tr('Planck constant','ثابت بلانك'),'6.63 × 10⁻³⁴ J·s')+
  reading(tr('Points','النقاط'),s.points.length)+note(tr('Rounded table values may differ slightly.','قد تختلف القيم قليلًا بسبب التقريب.')));
}


function drawWaves(s){
 const electron=s.index===1,v=electron?s.speed*1e6:s.speed;
 // The supplied accelerating voltage and rounded speed give p = 2 KE/v.
 // Scale that reference momentum without introducing an unsupplied electron mass.
 const p=electron?2*75*EV/5.1e6*s.mass*(s.speed/5.1):s.mass*v;
 const lambda=H/p,ratio=lambda/(H*5.1e6/(2*75*EV));
 const mass=electron?sig(s.mass,2)+' mₑ':sig(s.mass)+' kg';
 const speed=sciText(v)+' m/s',wave=sciText(lambda)+' m';
 const fixed=electron&&s.mass===1&&s.speed===5.1;
 modelData={electron,ratio,speed:s.speed};
 value('mass',mass);value('speed',speed);
 let pic=`${label(158,40,electron?tr('Electron','إلكترون'):tr('Baseball','كرة بيسبول'))}
  ${label(446,40,tr('Diffraction','الحيود'))}
  <rect x="321" y="65" width="268" height="251" rx="18" class="night"/>
  ${line('M38 191H279l-15 -10m15 10l-15 10','','var(--muted)',3)}`;
 if(electron){
  const period=83*ratio;
  pic+=line(curve(z=>[25+260*z,191+42*Math.sin(2*Math.PI*260*z/period)],320),'','var(--c-teal)',5)+
   dot(155,191,24)+label(155,199,'e⁻','inverse')+
   `<defs><clipPath id="detector"><rect x="322" y="66" width="266" height="249" rx="18"/></clipPath></defs>
   <g clip-path="url(#detector)" class="fringes">${dot(455,190,6,'var(--c-teal)')}`;
  for(let i=1;i<15;i++){
   const radius=i*28*ratio;
   if(radius>190)break;
   pic+=`<circle cx="455" cy="190" r="${radius}" fill="none" stroke="var(--c-teal)" stroke-width="6" opacity="${1/Math.sqrt(i)}"/>`;
  }
  pic+='</g>';
 }else{
  pic+=dot(147,190,76,'var(--surface)')+
   `<circle cx="147" cy="190" r="76" fill="none" stroke="var(--border-strong)" stroke-width="3"/>`+
   line('M94 137Q168 190 94 243M201 137Q127 190 201 243','stitch','var(--c-terra)',6)+
   dot(455,190,5,'var(--line)');
 }
 pic+=label(157,357,fixed?'75 V':electron?mass:s.speed+' m/s','reading')+label(455,357,electron?tr('Illustration','رسم توضيحي'):tr('Too small to see','أصغر من أن تُرى'));
 result(tr('What changes the wavelength?','ما الذي يغيّر الطول الموجي؟'),pic,
  badge(tr('Speed','السرعة'),speed)+badge(tr('Wavelength','الطول الموجي'),wave),
  math('λ = h / (mv)')+(electron?' · '+math('λ ≈ '+sig(lambda*1e9,2)+' nm'):''),
  electron?tr('Greater momentum brings diffraction rings closer.','تتقارب حلقات الحيود بزيادة الزخم.'):tr('The baseball’s wavelength is too short to see.','الطول الموجي للكرة أصغر من أن يُرى.'),
  reading(tr('Planck constant','ثابت بلانك'),'6.63 × 10⁻³⁴ J·s')+
  (electron?note(tr('Electron mass is one reference unit.','وحدة الكتلة هنا هي كتلة الإلكترون.')):''));
}
const level=n=>-13.6/n**2;
const energyLabel=n=>'−'+(n===2?'3.4':sig(-level(n)))+' eV';
const wavelength=(i,j)=>HC/Math.abs(level(i)-level(j));
function spectrum(s){
 // Only the four supplied visible transitions. Positions come from the energy formula.
 const X=w=>52+516*(w-380)/370;
 const stops=Array.from({length:38},(_,i)=>`<stop offset="${i/37}" stop-color="${light(380+10*i)}"/>`).join('');
 let strip=`<defs><linearGradient id="visible">${stops}</linearGradient></defs>
  <rect x="52" y="302" width="516" height="40" rx="7" ${s.absorb?'fill="url(#visible)"':'class="night"'}/>`;
 for(let i=3;i<=6;i++){
  const nm=wavelength(i,2),x=X(nm);
  const selected=Math.min(s.from,s.to)===2&&Math.max(s.from,s.to)===i;
  strip+=`<rect x="${x-4}" y="302" width="8" height="40" ${s.absorb?'class="night"':`fill="${light(nm)}"`}/>`;
  if(selected)strip+=`<path d="M${x} 299l-10 -15h20z" fill="var(--accent)"/>`;
 }
 return strip+label(310,372,s.absorb?tr('Absorption · dark lines','امتصاص · خطوط داكنة'):tr('Emission · bright lines','انبعاث · خطوط مضيئة'));
}
function orbit(n){
 // The two extreme shapes share nodes. Opposite lobes oscillate out of phase.
 const shape=amplitude=>curve(z=>{
  const a=2*Math.PI*z,r=99+amplitude*Math.cos(n*a);
  return [160+r*Math.cos(a),143+r*Math.sin(a)];
 },120);
 const path=shape(17);

 return `<circle cx="160" cy="143" r="99" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="5 7"/>
  <path class="standing" style="--opposite:path('${shape(-17)}')" d="${path}" fill="none" stroke="var(--c-teal)" stroke-width="5"/>${dot(160,143,12,'var(--c-terra)')}
  ${Array.from({length:2*n},(_,i)=>{
   const a=(i+.5)*Math.PI/n;
   return dot(160+99*Math.cos(a),143+99*Math.sin(a),5,'var(--c-ochre)');
  }).join('')}
  ${label(435,76,'n = '+n)}${label(435,125,`2πr = ${n}λ`,'reading')}
  ${label(444,179,'rₙ = n² × 5.3 × 10⁻¹¹ m')}
  ${label(435,229,sciText(n*n*5.3e-11)+' m','reading')}`;
}
function levels(s,nm){
 const y=n=>258-(n-1)*45;
 let pic='';
 for(let n=1;n<=6;n++){
  const selected=n===s.to;
  pic+=label(54,y(n)+8,'n = '+n)+line(`M105 ${y(n)}H422`,'',selected?'var(--accent)':'var(--border-strong)',selected?5:2)+
   label(513,y(n)+8,energyLabel(n),selected?'reading':'');
 }
 const a=y(s.from),b=y(s.to),direction=Math.sign(b-a);
 const wave=curve(z=>[282+120*z,(a+b)/2+10*Math.sin(8*Math.PI*z)]);
 return pic+line(`M188 ${a}V${b-direction*9}l-9 ${-direction*12}m9 ${direction*12}l9 ${-direction*12}`,'','var(--c-terra)',5)+
  `<g style="--jump:${a-b}px">${dot(188,b,9,'var(--accent)','jump')}</g>`+
  line(wave,direction>0?'outgoing':'incoming',light(nm),5);
}
function drawAtom(s){
 const delta=level(s.to)-level(s.from),nm=wavelength(s.from,s.to);
 const action=delta>0?tr('Absorbed','امتصاص'):tr('Emitted','انبعاث');
 modelData={...s,nm,delta};
 const pic=(s.orbit?orbit(s.to):levels(s,nm))+spectrum(s);
 const explain=s.orbit?tr('The gold dots are stationary nodes.','النقاط الذهبية عُقَد ثابتة.'):s.absorb?tr('Continuous light loses specific wavelengths. Dark lines remain.','يمتصّ الهيدروجين أطوالًا موجية محدّدة من الطيف المتصل فتظهر خطوط داكنة.'):
  tr('Visible emissions end at level two.','تنتهي انتقالات الانبعاث المرئي عند المستوى الثاني.');
 result(s.orbit?tr('How many wavelengths fit?','كم طولًا موجيًا يتّسع له المدار؟'):tr('Which jumps give visible light?','أيّ الانتقالات تعطي ضوءًا مرئيًا؟'),pic,
  badge(tr('Jump','الانتقال'),`n = ${s.from} → ${s.to}`)+badge(action,ev(Math.abs(delta)))+badge(band(nm),sig(nm)+' nm'),
  math('Eₙ = −13.6 eV / n²')+' · '+math(delta<0?'Eγ = Eᵢ − E<sub>f</sub>':'Eγ = E<sub>f</sub> − Eᵢ'),
  explain,reading(tr('Start','البداية'),energyLabel(s.from))+reading(tr('End','النهاية'),energyLabel(s.to))+
  note(tr('Levels are like steps. Spacing is schematic.','المستويات كالدرجات، والمسافات بينها توضيحية.'))+
  note(tr('Level one is the ground state. Higher levels are excited states.','المستوى الأول هو الحالة الأرضية، وما فوقه حالات مثارة.')));
}


const painters={glow:drawGlow,photons:drawPhotons,waves:drawWaves,atom:drawAtom};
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
   ${(reduced.matches||tab==='glow')?'':button('pause',paused?tr('Play','تشغيل'):tr('Pause','إيقاف مؤقت'))}
   <div class="related">
    <a href="hands-on-photoelectric.html">${tr('See also: Photoelectric camera lab','انظر أيضًا: مختبر التأثير الكهروضوئي بالكاميرا')}</a>
    <a href="electrons-lab.html#light">${tr('See also: Electrons lab','انظر أيضًا: مختبر الإلكترونات')}</a>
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
}

$('.screens').addEventListener('input',e=>{
 const key=e.target.dataset.key;
 if(!key)return;
 state[tab][key]=Number(e.target.value);
 if(tab==='glow'||key==='f'){
  state[tab].adjusted=true;
  host().querySelectorAll('[data-action^=preset]').forEach(b=>b.setAttribute('aria-pressed','false'));
 }
 painters[tab](state[tab]);
});
$('.screens').addEventListener('click',e=>{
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
  else if(a.startsWith('metal')){
   if(i!==s.metal){s.metal=i;s.points=[];s.adjusted=true}
  }else if(a==='record')s.points.push(s.f);
  else if(a==='clear')s.points=[];
  else if(a==='orbit'||a==='levels')s.orbit=a==='orbit';
  else if(a==='absorption'||a==='emission')s.absorb=a==='absorption';
  else if(a.startsWith('from')||a.startsWith('to')){
   const key=a.slice(0,-1),other=key==='from'?'to':'from';
   if(s[other]===i)s[other]=s[key];
   experiment.replay();s[key]=i;s.absorb=s.to>s.from;s.adjusted=true;
  }
  drawAll();
 }
 const next=host().querySelector(`[data-action="${a}"]`);
 (next.disabled?host().querySelector('[data-key=f]'):next).focus({preventScroll:true});
 host().querySelector('.panel').scrollTop=scroll;
});
// Keep keyboard focus clear of the bottom navigation and sticky diagram.
$('.screens').addEventListener('focusin',e=>{
 const el=e.target;
 if(innerWidth>860||!el.matches(':focus-visible'))return;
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

// Correct answer first. Shuffle on entry and retain order across language changes.
const GEN=[
 [bi('Which equations give photon energy?','أيّ المعادلات تصف طاقة الفوتون؟'),
  ['E = hf = hc/λ','E = h/f = hcλ','E = hf = hcλ','E = f/h = λ/hc'],
  bi('Higher frequency means more energy per photon.','تزداد طاقة الفوتون بزيادة التردد.')],
 [bi('Which metal needs the most energy?','أيّ الفلزات يحتاج إلى أكبر طاقة لتحرير إلكترون؟'),
  [metals[2][0],metals[1][0],metals[0][0],metals[3][0]],
  bi('Silver’s work function is highest at 4.6 eV.','للفضة أكبر دالة شغل، وهي 4.6 eV.')],
 [bi('Why does red light fail on sodium?','لماذا لا يحرّر الضوء الأحمر إلكترونات الصوديوم؟'),
  [bi('Photon energy is too low.','طاقة الفوتون غير كافية.'),bi('The light needs more brightness.','يحتاج الضوء إلى سطوع أكبر.'),bi('The exposure is too short.','زمن التعرّض قصير.'),bi('Red photons have no energy.','الفوتونات الحمراء عديمة الطاقة.')],
  bi('The frequency is below sodium’s threshold.','التردد أقل من تردد العتبة للصوديوم.')],
 [bi('Above threshold, what increases maximum kinetic energy?','فوق العتبة، ما الذي يزيد الطاقة الحركية القصوى؟'),
  [bi('Raise the frequency.','زيادة التردد.'),bi('Increase brightness only.','زيادة السطوع فقط.'),bi('Use a longer wavelength.','استخدام طول موجي أكبر.'),bi('Expose the metal longer.','إطالة زمن التعرض.')],
  bi('Brightness changes the number of photons.','يغيّر السطوع عدد الفوتونات.')],
 [bi('Stopping potential is 4.0 V. Find maximum kinetic energy.','جهد الإيقاف 4.0 V. ما الطاقة الحركية القصوى؟'),
  ['4.0 eV','4.0 J','6.4 eV','6.4 × 10⁻¹⁹ eV'],
  bi('4.0 eV equals 6.4 × 10⁻¹⁹ J.','تعادل 4.0 eV طاقة مقدارها 6.4 × 10⁻¹⁹ J.')],
 [bi('What is the KE versus frequency slope?','ما ميل منحنى الطاقة الحركية مقابل التردد؟'),
  ['h','hf₀','f₀','1/h'],
  bi('Frequency is multiplied by Planck’s constant.','معامل التردد هو ثابت بلانك.')],
 [bi('Why is baseball diffraction hard to see?','لماذا يصعب رصد حيود كرة البيسبول؟'),
  [bi('Its wavelength is extremely short.','طولها الموجي صغير جدًا.'),bi('It has no momentum.','ليس لها زخم.'),bi('Only light has wavelengths.','للضوء وحده طول موجي.'),bi('Greater mass means longer waves.','تزداد الأطوال الموجية بزيادة الكتلة.')],
  bi('At 38 m/s, its wavelength is 1.2 × 10⁻³⁴ m.','عند سرعة 38 m/s يبلغ طولها الموجي 1.2 × 10⁻³⁴ m.')],
 [bi('An electron accelerates through 75 V. Estimate its wavelength.','تسارع إلكترون عبر فرق جهد 75 V. قدّر طوله الموجي.'),
  ['0.14 nm','1.4 nm','0.14 m','1.2 × 10⁻³⁴ m'],
  bi('Divide Planck’s constant by electron momentum.','اقسم ثابت بلانك على زخم الإلكترون.')],
 [bi('Hydrogen jumps from n = 1 to n = 2. What happens?','ينتقل الهيدروجين من n = 1 إلى n = 2. ماذا يحدث؟'),
  [bi('Absorbs 10.2 eV.','يمتصّ 10.2 eV.'),bi('Emits 10.2 eV.','يبعث 10.2 eV.'),bi('Absorbs 17.0 eV.','يمتصّ 17.0 eV.'),bi('Emits 17.0 eV.','يبعث 17.0 eV.')],
  bi('Energy rises from −13.6 eV to −3.4 eV.','ترتفع الطاقة من −13.6 eV إلى −3.4 eV.')],
 [bi('Why are only some jumps visible?','لماذا نرى ضوء بعض الانتقالات فقط؟'),
  [bi('Only some gaps give visible wavelengths.','بعض فروق الطاقة فقط تعطي أطوالًا موجية مرئية.'),bi('All jumps emit red light.','تبعث جميع الانتقالات ضوءًا أحمر.'),bi('Higher levels always have lower energy.','طاقة المستويات العليا أقل دائمًا.'),bi('Only the ground state gives visible lines.','الحالة الأرضية وحدها تعطي خطوطًا مرئية.')],
  bi('Visible hydrogen emissions here end at n = 2.','تنتهي انتقالات الانبعاث المرئي هنا عند n = 2.')]
];
function bilingual(value){
 if(typeof value==='string')return isolate(value);
 return value[lang].replace(/n = \d|−?\d+(?:\.\d+)?(?: × 10[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)? (?:eV|V|J|nm|m\/s|m)/gu,isolate);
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
 const title=tr('Quantum Theory and the Atom','نظرية الكم والذرّة');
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
