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
function result(question,picture,meters,equation,reason,detail){
 const area=host(),svg=area.querySelector('.apparatus');
 area.querySelector('.scene h2').textContent=question;
 svg.innerHTML=picture;
 svg.classList.toggle('still',paused);
 area.querySelector('.meters').innerHTML=meters;
 area.querySelector('.equation').innerHTML=equation;
 area.querySelector('.reason').innerHTML=reason;
 area.querySelector('.values').innerHTML=detail;
 svg.setAttribute('aria-label',question+' '+area.querySelector('.meters').innerText);
}




const names={defect:bi('Mass defect','النقص الكتلي'),curve:bi('Curve','المنحنى'),react:bi('Reactions','التفاعلات'),quarks:bi('Quarks','الكواركات'),chal:bi('Challenge','تحدٍّ')};
// Standard values supplied for Example 1. All masses here are in u.
const mp=1.00728,mn=1.00866,mH=1.00783,mHe=4.00151,me=.000549;
const MeV=931.49,J=1.4924e-10,rest=.511;
const helium=2*(mp+mn)-mHe,carbon=6*(mH+mn)-12;
const teal='var(--c-teal)',hot='var(--c-terra)',gold='var(--c-ochre)',violet='var(--c-violet)';
const symbols='– H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd'.split(' ');
const nuclides=[[2,1,'H'],[4,2,'He'],[12,6,'C'],[16,8,'O'],[56,26,'Fe'],[235,92,'U']];
const measured=new Map([[4,helium*MeV/4],[12,carbon*MeV/12],[56,8.8]]);
const standard=()=>note(tr('Standard values: check with the book.','قيم معيارية، تحقّق منها في الكتاب.'));
const examples={
 defect:[bi('Helium-4','هيليوم-٤'),bi('Carbon-12','كربون-١٢')],
 curve:nuclides.map(([a,z,symbol])=>bi(symbol+'-'+a,symbol+'-'+a)),
 react:[bi('Fission','انشطار'),bi('Fusion','اندماج')],
 quarks:[bi('Proton','بروتون'),bi('Neutron','نيوترون'),bi('Antimatter','مادة مضادة')]
};
const state={};
function preset(id,index){
 const initial={
  defect:()=>({z:index?6:2,n:index?6:2,mass:''}),
  curve:()=>({a:nuclides[index][0]}),
  react:()=>({step:0,rods:false}),
  quarks:()=>({parts:index===1?'udd':'uud',light:false,beta:false})
 };
 state[id]={index,...initial[id]()};
}
Object.keys(examples).forEach(k=>preset(k,k==='curve'?4:0));
const action=a=>host().querySelector(`[data-action="${a}"]`);
function counter(key,title,count){
 const change=(delta,mark)=>`<button class="btn" type="button" data-action="${key}${delta}" aria-label="${title} ${mark}">${mark}</button>`;
 return `<div class="counter"><strong>${title}</strong>${change('minus','−')}<output>${count}</output>${change('plus','+')}</div>`;
}
function controls(s){
 if(tab==='defect')return counter('z',tr('Protons (+)','بروتونات (+)'),s.z)+counter('n',tr('Neutrons','نيوترونات'),s.n)+
  `<div class="measurement"><label for="bound">${tr('Measured nuclear mass (u)','كتلة النواة المقيسة (u)')}</label>
  <input id="bound" dir="ltr" type="number" min="0" step="any" inputmode="decimal" value="${s.mass}"></div>`+
  standard()+note(tr('Z counts protons. A counts all nucleons.','العدد الذري Z يساوي عدد البروتونات، والعدد الكتلي A يساوي عدد النيوكليونات.'))+
  note(tr('Isotopes share Z. Their mass numbers differ.','للنظائر العدد الذري نفسه، وتختلف أعدادها الكتلية.'));
 if(tab==='curve')return slider('a',tr('Mass number A','العدد الكتلي A'),1,235,1)+standard()+
  note(tr('The curve shows the overall trend. Dots with rings have supplied values.','يوضّح المنحنى الاتجاه العام. تشير الدوائر المحاطة بحلقة إلى القيم المتاحة.'))+
  note(tr('A mass spectrometer separates isotopes. Abundances determine their weighted average mass.','يفصل مطياف الكتلة النظائر، ويعتمد متوسط الكتلة الذرية على نسب وفرتها.'));
 if(tab==='react')return choices([button('back',tr('Back','السابق')),button('next',tr('Next','التالي'))])+
  (!s.index?button('rods',s.rods?tr('Withdraw rods','اسحب القضبان'):tr('Insert control rods','أدخِل قضبان التحكّم'),s.rods):'')+
  standard()+note(s.index?tr('Follow the Sun’s proton–proton chain. These steps show the net change.','تتبّع سلسلة بروتون–بروتون في الشمس. توضّح الخطوات المحصلة الكلية.'):
  tr('The rods absorb neutrons. Fewer neutrons reach other nuclei.','تمتصّ قضبان التحكّم النيوترونات، فيقلّ عدد النيوترونات التي تصل إلى نوى أخرى.'));
 if(s.index===2)return button('pair',s.light?tr('Pair production','إنتاج زوج'):tr('Annihilate','إفناء'))+
  standard()+note(tr('The positron is the electron’s antiparticle. Dirac predicted its existence.','البوزيترون هو الجسيم المضاد للإلكترون، وقد تنبّأ ديراك بوجوده.'));
 return note(tr('Tap a quark to change it.','اضغط على كوارك لتغيّر نوعه.'))+
  choices([...s.parts].map((p,i)=>button('slot'+i,math(p+' '+(p==='u'?'+⅔':'−⅓')))))+
  button('beta',tr('Beta decay','اضمحلال بيتا'))+
  note(tr('Choose a neutron for beta decay. The weak force changes one down quark.','اختر نيوترونًا لاضمحلال بيتا. تحوّل القوة النووية الضعيفة كواركًا سفليًا إلى علوي.'))+
  note(tr('Quarks, leptons and bosons form the Standard Model.','يشمل النموذج المعياري الكواركات واللبتونات والبوزونات.'))+
  note(tr('Accelerators speed particles up. Detectors record their interactions.','تزيد المسرّعات سرعة الجسيمات، وترصد الكواشف تفاعلاتها.'));
}
// Put A over Z, to the left of the symbol in both languages.
function isotope(x,y,a,z,symbol){
 return `<g class="isotope">${label(x-21,y-9,a,'index')}${label(x-21,y+13,z,'index')}${label(x+15,y+9,symbol,'element')}</g>`;
}
function ball(x,y,r,proton){
 return dot(x,y,r,proton?hot:teal,'nucleon')+
  (proton?line(`M${x-r*.45} ${y}h${r*.9}M${x} ${y-r*.45}v${r*.9}`,'','var(--surface)',Math.max(1.4,r*.17)):'');
}
function cluster(x,y,z,n,radius,loose=false){
 const a=z+n,cols=Math.ceil(Math.sqrt(a*1.5)),rows=Math.ceil(a/cols);
 const r=loose?Math.min(17,93/cols,52/rows)*.85:Math.min(24,radius/Math.sqrt(a));
 let body='';
 for(let i=0;i<a;i++){
  const angle=i*2.4,d=r*1.58*Math.sqrt(i);
  const dx=loose?(i%cols-(Math.min(cols,a-cols*Math.floor(i/cols))-1)/2)*2.5*r:d*Math.cos(angle);
  const dy=loose?(Math.floor(i/cols)-(rows-1)/2)*2.5*r:d*Math.sin(angle);
  body+=ball(x+dx,y+dy,r,Math.floor((i+1)*z/a)>Math.floor(i*z/a));
 }
 return body;
}
function drawDefect(s){
 const A=s.z+s.n,he=s.z===2&&s.n===2,ca=s.z===6&&s.n===6;
 const free=s.z*mp+s.n*mn;
 // Carbon uses neutral atoms on BOTH sides. The separate nuclear comparison
 // removes six electron rest masses from the atom (electron binding neglected).
 const bound=he?mHe:ca?12-6*me:Number(s.mass);
 const valid=bound>0&&bound<free;
 const delta=he?helium:ca?carbon:valid?free-bound:null;
 const box=$('#bound');
 box.parentElement.hidden=he||ca;
 box.max=free;box.setAttribute('aria-invalid',String(!!s.mass&&!valid));
 for(const key of ['z','n']){
  action(key+'plus').disabled=A>=60;
  action(key+'minus').disabled=s[key]<=(key==='z'?1:0);
 }
 const left=valid?221:194,right=388-left;
 const pan=(x,y)=>line(`M${x-105} ${y}Q${x} ${y+45} ${x+105} ${y}`,'','var(--muted)',6)+
  line(`M${x-107} ${y}h214`,'','var(--ink)',4);
 const art=label(145,29,ca?tr('H atoms + neutrons','ذرّات هيدروجين ونيوترونات'):tr('Separate nucleons','نيوكليونات منفصلة'))+
  label(475,29,ca?tr('Carbon atom','ذرّة الكربون'):tr('Bound nucleus','نواة مترابطة'))+
  isotope(310,104,A,s.z,symbols[s.z])+
  `<path d="M269 323L310 204L351 323Z" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="4"/>`+
  line(`M146 ${left+20}L474 ${right+20}`,'','var(--muted)',8)+dot(310,214,13,gold)+
  pan(146,left)+pan(474,right)+cluster(146,left-70,s.z,s.n,40,true)+cluster(474,right-65,s.z,s.n,36)+
  label(146,left+60,(ca?'12.09894':free.toFixed(5))+' u','reading')+
  label(474,right+60,valid?(ca?'12.00000':bound.toFixed(5))+' u':'? u','reading')+
  label(310,365,`Z = ${s.z}     N = ${s.n}     A = ${A}`);
 const guidance=valid?tr('Pulling the nucleus apart requires energy.','نحتاج إلى طاقة لفصل النواة إلى نيوكليوناتها.'):
  s.mass?tr('Enter a positive mass below the separate mass.','أدخِل كتلة موجبة أصغر من مجموع الكتل المنفصلة.'):
  tr('Enter a measured mass to calculate energy.','أدخِل كتلة مقيسة لحساب طاقة الربط.');
 const conversion=math('1 u × c² = 931.49 MeV = 1.4924 × 10⁻¹⁰ J');
 const calc=ca?math('6(1.00783 u + 1.00866 u) − 12.00000 u'):
  math(`${free.toFixed(5)} u − ${valid?bound.toFixed(5):'?'} u`);
 const defect=valid?(he||ca?delta.toFixed(5):sig(delta))+' u':'—';
 result(tr('Where did the missing mass go?','إلى أين ذهب النقص في الكتلة؟'),art,
  badge(tr('Mass defect','النقص الكتلي'),defect)+badge(tr('Binding energy','طاقة الربط'),valid?sig(delta*MeV)+' MeV':'—'),
  (valid?math(`E = Δmc² ≈ ${sig(delta*MeV)} MeV ≈ ${sciText(delta*J,3)} J`):math('E = Δmc²'))+
  `<div>${conversion}</div>`,guidance,
  (ca?note(tr('Both pans include six electrons. Their masses cancel.','نستخدم ذرّات الهيدروجين وذرّة كربون متعادلة، فتُلغى كتل الإلكترونات.'))+reading(tr('Separate nucleons','النيوكليونات المنفصلة'),free.toFixed(5)+' u')+
   reading(tr('Estimated nuclear mass','كتلة النواة التقريبية'),'≈ '+bound.toFixed(6)+' u')+
   note(tr('Subtract six electron masses from the atom.','اطرح كتل ستة إلكترونات من كتلة الذرّة.')):'')+
  `<div>${calc} ${valid?math('= '+defect):''}</div>`+
  (valid?reading(tr('Per nucleon','لكل نيوكليون'),sig(delta*MeV/A)+' MeV'):'')+
  note(tr('Nuclear size is about ','قطر النواة من رتبة ')+math('10⁻¹⁵ m')+'.')+
  note(tr('The strong force acts equally between nucleon pairs. Its range is about ','تؤثر القوة النووية القوية بالمقدار نفسه بين أيّ نيوكليونين. مداها نحو ')+math('1.4 × 10⁻¹⁵ m')+'.'));
}


// Shape only between supplied anchors. Never read a mass or energy off this sketch.
// Spread the light nuclei apart so 2, 4, 12 and 16 remain distinct on phones.
function drawCurve(s){
 const a=s.a,item=nuclides.find(([m])=>m===a);
 // Piecewise scale keeps the six chosen nuclides legible.
 const X=m=>m<=4?57+19*m:m<=16?133+9*(m-4):m<=56?241+2.4*(m-16):337+240*(m-56)/179;
 const Y=v=>307-v*27;
 const peak=X(56);
 const path=`M${X(1)} 307 Q${X(2)} 286 ${X(4)} ${Y(measured.get(4))}
  Q${X(7)} 116 ${X(12)} ${Y(measured.get(12))}
  C248 83 289 70 ${peak} ${Y(8.8)} Q465 71 577 104`;
 const guide=document.createElementNS('http://www.w3.org/2000/svg','path');
 guide.setAttribute('d',path);
 function height(m){
  if(measured.has(m))return Y(measured.get(m));
  let low=0,high=guide.getTotalLength();
  for(let i=0;i<16;i++){
   const mid=(low+high)/2;
   if(guide.getPointAtLength(mid).x<X(m))low=mid;else high=mid;
  }
  return guide.getPointAtLength(high).y;
 }
 const h=height(a);
 let pic=`<rect x="54" y="43" width="${peak-54}" height="264" rx="6" fill="${teal}" opacity=".10"/>
  <rect x="${peak}" y="43" width="${594-peak}" height="264" rx="6" fill="${gold}" opacity=".11"/>`+
  label(310,25,tr('Binding energy per nucleon','طاقة الربط لكل نيوكليون')+' (MeV)')+
  line('M54 43V307H598')+
  [0,4,8.8].map(v=>label(27,Y(v)+8,v)+line(`M49 ${Y(v)}h9`)).join('')+
  line(path,'trend','var(--accent)',5)+
  line(`M${peak} 43V307`,'guide','var(--muted)',2)+
  line(`M${X(a)} 307V${h}`,'guide',violet,2)+
  label(207,204,tr('Fusion','اندماج'))+label(454,204,tr('Fission','انشطار'))+
  label(207,233,tr('releases energy','يحرّر طاقة'))+label(454,233,tr('releases energy','يحرّر طاقة'))+
  line('M145 259H261l-10 -8m10 8l-10 8','',teal,4)+
  line('M519 259H401l10 -8m-10 8l10 8','',gold,4);
 for(const [m] of nuclides){
  const x=X(m),y=height(m);
  pic+=dot(x,y,5,'var(--accent)')+label(x,335,m);
  if(measured.has(m))pic+=`<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="var(--accent)" stroke-width="2"/>`;
 }
 pic+=dot(X(a),h,8,violet)+label(peak+61,60,'Fe-56','reading')+
  label(310,376,tr('Mass number A · schematic','العدد الكتلي A · رسم تقريبي'));
 const known=measured.get(a);
 value('a',String(a));
 host().querySelectorAll('[data-action^=preset]').forEach((b,i)=>b.setAttribute('aria-pressed',nuclides[i][0]===a));
 result(tr('Where is binding strongest?','أين تكون طاقة الربط أكبر لكل نيوكليون؟'),pic,
  badge(tr('Selection','الاختيار'),item?item[2]+'-'+a:'A = '+a)+
  badge(tr('Per nucleon','لكل نيوكليون'),known?(a===56?'≈ 8.8':sig(known))+' MeV':'—'),
  math('E / A = Δmc² / A'),
  tr('Tighter binding means greater stability. Separation takes more energy per nucleon.','كلّما زادت طاقة الربط لكل نيوكليون، صَعُب تفكيك النواة وازداد استقرارها.'),
  (item?`<svg class="selected" viewBox="0 0 130 60" aria-label="${item[2]}-${a}">${isotope(67,32,...item)}</svg>`:'')+
  (known?'':note(tr('Only the trend is available here.','المتاح هنا هو الاتجاه العام فقط.')))+
  note(tr('The horizontal axis expands light nuclei. Iron-56 marks the peak in this model.','وُسّع مقياس المحور الأفقي عند النوى الخفيفة. يمثّل الحديد ٥٦ القمّة في هذا النموذج.')));
}
function arrow(x,y,end,color=teal){
 const d=Math.sign(end-x)*12;
 return line(`M${x} ${y}H${end}l${-d} -8m${d} 8l${-d} 8`,'',color,4);
}
function moving(x,y,x0,y0,body,role='flight'){
 return `<g transform="translate(${x} ${y})"><g class="${role}" style="--dx:${x0-x}px;--dy:${y0-y}px">${body}</g></g>`;
}
function fission(s){
 const t=s.step,stopped=s.rods;
 let pic=`<rect x="18" y="44" width="584" height="296" rx="30" class="chamber"/>`+
  label(310,29,tr('Reactor · schematic','مفاعل · رسم توضيحي'))+
  label(175,102,tr('Uranium','يورانيوم'))+isotope(168,144,235,92,'U');
 const nucleus=(x,y)=>dot(x,y,37,teal)+label(x,y+8,'U','inverse');
 const split=(x,y)=>{
  const role=stopped||x<300&&t===2?'rest':x>300?'late-split':'separate';
  return moving(x-21,y-19,x,y,dot(0,0,22,violet),role)+
   moving(x+22,y+19,x,y,dot(0,0,19,hot),role);
 };
 const neutron=dot(0,0,10,gold,'neutron');
 if(t===0)pic+=nucleus(173,212)+moving(136,212,43,212,neutron)+label(78,181,'n');
 else pic+=split(173,212);
 for(const [y,dy] of [[116,-1],[268,1]]){
  if(t<2)pic+=nucleus(512,y);
  else pic+=split(512,y);
  if(t===2&&stopped){
   pic+=moving(372,y,490,y,neutron);
  }else if(t>=1){
   const end=stopped?337:t===1?301:479;
   const yy=212+(end-173)*(y-212)/(512-173);
   pic+=line(`M195 ${212+dy*6}L${end} ${yy}`,'guide','var(--muted)',2)+moving(end,yy,197,212,neutron);
   if(t>=2&&!stopped)pic+=moving(577,y+dy*25,530,y,neutron,'secondary');
  }
 }
 pic+=`<g class="${stopped?'inserted':''}">
  <rect x="337" y="46" width="31" height="${stopped?273:33}" rx="7" class="rod"/>
  <rect x="330" y="41" width="45" height="12" rx="4" fill="var(--muted)"/></g>`+
  label(310,374,stopped?tr('Neutrons absorbed','امتصّت القضبان النيوترونات'):tr('Control rods out','قضبان التحكّم مرفوعة'));
 const reasons=[
  tr('A neutron reaches uranium-235.','يصل نيوترون إلى نواة يورانيوم ٢٣٥.'),
  tr('The nucleus splits and releases neutrons.','تنشطر النواة وتنطلق نيوترونات.'),
  tr('New neutrons start more fissions.','تُحدث النيوترونات الجديدة انشطارات أخرى.')
 ];
 result(tr('What stops a chain reaction?','ما الذي يوقف التفاعل المتسلسل؟'),pic,
  badge(tr('Per fission','لكل انشطار'),'≈ 200 MeV')+
  badge(tr('Mass difference','فرق الكتلة'),'≈ '+sig(200/MeV)+' u'),
  math('E = Δmc² ≈ '+sciText(200/MeV*J,3)+' J'),
  stopped?tr('Rods absorb neutrons. The chain stops.','تمتصّ القضبان النيوترونات فيتوقف التفاعل المتسلسل.'):reasons[t],
  note(tr('The products have less mass. The difference becomes released energy.','كتلة النواتج أقلّ من كتلة المتفاعلات. ويتحوّل فرق الكتلة إلى طاقة.'))+
  reading(tr('Mass difference per fission','فرق الكتلة لكل انشطار'),'200 MeV ÷ 931.49 MeV/u'));
}
function fusion(s){
 const t=s.step;
 // Compare neutral atoms at both ends. Approximate the helium atom by adding
 // two electron masses to the supplied nucleus. Neglect electronic binding.
 const start=4*mH,end=mHe+2*me,delta=start-end;
 let pic=`<defs><radialGradient id="sun"><stop stop-color="${gold}" stop-opacity=".5"/><stop offset="1" stop-color="${hot}" stop-opacity=".07"/></radialGradient></defs>`+
  dot(310,190,160,'url(#sun)')+label(310,29,tr('Inside the Sun','داخل الشمس'));
 for(let i=0;i<4;i++){
  const x=i%2?445:175,y=i<2?104:274;
  if(!t)pic+=ball(x,y,30,true)+isotope(x+66,y,1,1,'H');
  if(t===1)pic+=moving(310+(x-310)*.29,190+(y-190)*.36,x,y,ball(0,0,27,true));
 }
 if(t===2){
  pic+=cluster(310,195,2,2,53)+isotope(310,96,4,2,'He');
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5;
   pic+=line(`M${310+85*Math.cos(a)} ${190+85*Math.sin(a)}l${50*Math.cos(a)} ${50*Math.sin(a)}`,'ray',gold,5);
  }
 }
 pic+=label(310,375,[tr('Hydrogen nuclei','نوى الهيدروجين'),tr('Proton–proton chain','سلسلة بروتون–بروتون'),tr('Helium and energy','هيليوم وطاقة')][t],'reading');
 result(tr('Why does the Sun release energy?','لماذا تطلق الشمس طاقة؟'),pic,
  badge(tr('Mass difference','فرق الكتلة'),sig(delta)+' u')+badge(tr('Released energy','الطاقة المنطلقة'),sig(delta*MeV)+' MeV'),
  math(`Δm ≈ ${start.toFixed(5)} u − ${end.toFixed(6)} u`),
  tr('Four hydrogen nuclei form one helium nucleus.','تتكوّن نواة هيليوم واحدة من أربع نوى هيدروجين.'),
  note(tr('Compare neutral atoms for the mass calculation.','نقارن كتل ذرّات متعادلة لحساب فرق الكتلة.'))+
  reading(tr('Four hydrogen atoms','أربع ذرّات هيدروجين'),'4 × 1.00783 u')+
  reading(tr('Helium atom','ذرّة هيليوم'),'4.00151 u + 2 × 0.000549 u')+
  reading(tr('Energy','الطاقة'),sciText(delta*J,3)+' J'));
}
function drawReact(s){
 action('back').disabled=s.step===0||!!s.rods;
 action('next').disabled=!!s.rods;
 action('next').textContent=s.step===2?tr('Replay','أعِد العرض'):s.index?tr('Next','التالي'):s.step?tr('Start chain','ابدأ التسلسل'):tr('Split nucleus','اشطر النواة');
 if(s.index)fusion(s);else fission(s);
}


function antimatter(s){
 const photon=direction=>line(curve(t=>[direction*134*t,14*Math.sin(t*8*Math.PI)]),'',gold,5);
 const pair=dot(0,0,42,teal)+label(0,9,'e⁻','inverse');
 const anti=dot(0,0,42,hot)+label(0,9,'e⁺','inverse');
 let art=label(310,41,s.light?tr('Two photons','فوتونان'):tr('Electron and positron','إلكترون وبوزيترون'));
 for(const d of [-1,1]){
  const x=310+d*157;
  if(s.light){
   art+=moving(310,181,x,181,d===-1?pair:anti,'incoming');
   art+=moving(310+d*85,181,310,181,photon(d),'outgoing')+
    arrow(x-48*d,236,x+48*d,gold)+label(x,125,'γ','reading');
  }else{
   if(s.reversed)art+=moving(310-d*125,181,310+d*133,181,photon(d),'incoming');
   art+=moving(x,181,310,181,d===-1?pair:anti,s.reversed?'outgoing':'rest');
  }
  art+=label(x,302,'0.511 MeV','reading');
 }
 art+=label(310,367,s.light?tr('Annihilation','الإفناء'):s.reversed?tr('Pair production','إنتاج زوج'):tr('At rest','في حالة سكون'));
 result(tr('Where does the rest energy go?','أين تذهب طاقة السكون؟'),art,
  badge(tr('Each','لكلّ منهما'),rest+' MeV')+badge(tr('Total energy','الطاقة الكلية'),(2*rest).toFixed(3)+' MeV'),
  math(s.light?'e⁻ + e⁺ → γ + γ':s.reversed?'γ + γ → e⁻ + e⁺':'0.511 MeV + 0.511 MeV = 1.022 MeV'),
  tr('Total energy stays the same.','تبقى الطاقة الكلية ثابتة.'),
  note(tr('The two photons travel in opposite directions. The reverse uses two incoming photons.','ينطلق الفوتونان في اتجاهين متعاكسين. وفي العملية العكسية يتقابل فوتونان.')));
}
function drawQuarks(s){
 if(s.index===2)return antimatter(s);
 const up=[...s.parts].filter(p=>p==='u').length;
 const proton=up===2,neutron=up===1;
 const name=proton?tr('Proton','بروتون'):neutron?tr('Neutron','نيوترون'):tr('Try another combination','جرّب تركيبًا آخر');
 const slots=[[310,104],[226,244],[394,244]];
 const charge=up-1;
 const total=charge>0?'+'+charge+'e':charge<0?'−1e':'0';
 action('beta').disabled=!neutron;
 let pic=`<circle cx="310" cy="191" r="166" class="chamber"/>`;
 let terms=[];
 [...s.parts].forEach((part,i)=>{
  const [x,y]=slots[i],u=part==='u';
  const fraction=u?'+2/3':'−1/3';
  terms.push(u?(i?' + 2/3':'+2/3'):(i?' − 1/3':'−1/3'));
  pic+=`<g data-slot="${i}" class="${s.beta&&s.changed===i?'changed':''}">
   ${dot(x,y,57,u?teal:hot)}${label(x,y-3,part,'symbol inverse')}${label(x,y+31,fraction+' e','inverse')}</g>`;
 });
 pic+=label(310,375,name,'reading');
 const why=s.beta?tr('A down quark became an up quark.','تحوّل كوارك سفلي إلى كوارك علوي.'):
  !neutron&&!proton?tr('Use one or two up quarks.','استخدم كواركًا علويًا واحدًا أو اثنين.'):
  tr('Add the three quark charges.','اجمع شحنات الكواركات الثلاثة.');
 result(tr('Which quarks make a nucleon?','ما الكواركات التي تكوّن النيوكليون؟'),pic,
  badge(tr('Quarks','الكواركات'),s.parts)+badge(tr('Total charge','الشحنة الكلية'),total),
  math(`(${terms.join('')}) e = ${total}`),why,
  reading(tr('Up','علوي'),'u = +2/3 e')+reading(tr('Down','سفلي'),'d = −1/3 e')+
  note(tr('Four forces act in nature. They are strong, weak, electromagnetic and gravitational.','القوى الأربع هي القوية والضعيفة والكهرومغناطيسية والجاذبية.')));
}

const painters={defect:drawDefect,curve:drawCurve,react:drawReact,quarks:drawQuarks};
function drawAll(){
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
   ${(reduced.matches||tab==='curve'||tab==='defect')?'':button('pause',paused?tr('Play','تشغيل'):tr('Pause','إيقاف مؤقت'))}
   <div class="related">
    <a href="hands-on-radioactivity.html">${tr('See also: Radioactivity camera lab','انظر أيضًا: مختبر النشاط الإشعاعي بالكاميرا')}</a>
    <a href="nuclear-lab.html">${tr('See also: Nuclear Chemistry lab','انظر أيضًا: مختبر الكيمياء النووية')}</a>
   </div>
   ${button('language',tr('العربية','English'))}
  </div>
 </div>
 <aside class="panel">
  <section class="group">
   <h2>${tab==='defect'?tr('Example 1','مثال ١'):tr('Guided scenes','مشاهد موجّهة')}</h2>
   <div class="presets">${examples[tab].map((e,i)=>button('preset'+i,tab==='curve'?math(e[lang]):e[lang],!s.adjusted&&s.index===i)).join('')}</div>
  </section>
  <section class="group controls"><h2>${tr('Controls','أدوات التحكّم')}</h2>${controls(s)}</section>
  <dl class="group values"></dl>
 </aside>`;
 if(help)area.querySelector('.panel').prepend(help);
 painters[tab](s);
}


$('.screens').addEventListener('input',e=>{
 if(e.target.id==='bound'){
  state.defect.mass=e.target.value;drawDefect(state.defect);
 }else if(e.target.dataset.key==='a'){
  const s=state.curve;
  s.a=Number(e.target.value);drawCurve(s);
 }
});
$('.screens').addEventListener('click',e=>{
 const slot=e.target.closest('[data-slot]');
 const target=slot?action('slot'+slot.dataset.slot):e.target.closest('[data-action]');
 if(!target)return;
 const a=target.dataset.action,i=Number(a.at(-1)),s=state[tab];
 if(a==='pause'){
  paused=!paused;root.classList.toggle('paused',paused);
  if(!paused)host().querySelector('.apparatus').classList.remove('still');
  target.textContent=paused?tr('Play','تشغيل'):tr('Pause','إيقاف مؤقت');
  return;
 }
 const scroll=host().querySelector('.panel').scrollTop;
 if(a==='language')language(tr('ar','en'));
 else{
  if(a.startsWith('preset'))preset(tab,i);
  else if(tab==='defect'){
   s[a[0]]+=a.endsWith('plus')?1:-1;
   s.mass='';
   s.index=s.z===2&&s.n===2?0:s.z===6&&s.n===6?1:-1;
  }else if(tab==='react'){
   if(a==='rods'){
    s.rods=!s.rods;
    if(s.rods&&s.step===0)s.step=1;
   }else s.step=a==='back'?s.step-1:(s.step+1)%3;
  }else if(tab==='quarks'){
   if(a==='pair'){s.light=!s.light;s.reversed=!s.light}
   else{
    const k=a==='beta'?s.parts.indexOf('d'):i;
    s.parts=s.parts.slice(0,k)+(s.parts[k]==='u'?'d':'u')+s.parts.slice(k+1);
    s.beta=a==='beta';s.changed=k;
    const up=s.parts.split('u').length-1;
    s.index=up===2?0:up===1?1:-1;
   }
  }
  drawAll();
 }
 const next=action(a);
 const fallback=a==='beta'?'slot0':a==='back'?'next':a[0]+(a.endsWith('plus')?'minus':'plus');
 if(!slot)(next.disabled?action(fallback):next)?.focus({preventScroll:true});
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



// The correct answer comes first. Shuffle once per question.
const GEN=[
 [bi('What is the mass defect?','ما النقص الكتلي؟'),
  [bi('Separate nucleon mass minus nuclear mass','مجموع كتل النيوكليونات المنفصلة ناقص كتلة النواة'),bi('Nuclear mass minus separate nucleon mass','كتلة النواة ناقص مجموع كتل النيوكليونات المنفصلة'),bi('The mass of all electrons','كتلة جميع الإلكترونات'),bi('The number of neutrons','عدد النيوترونات')],
  bi('The bound nucleus has less mass.','كتلة النواة المترابطة أقلّ.')],
 [bi('Helium loses 0.03037 u on binding. How much energy does this represent?','عند تكوّن نواة الهيليوم ينقص مجموع الكتل بمقدار 0.03037 u. ما الطاقة المكافئة؟'),
  ['28.3 MeV','0.03037 MeV','931.49 MeV','7.07 MeV'],
  bi('Multiply the mass defect by 931.49 MeV/u.','اضرب النقص الكتلي في 931.49 MeV/u.')],
 [bi('Why is bound helium-4 more stable?','لماذا تكون نواة الهيليوم ٤ المترابطة أكثر استقرارًا؟'),
  [bi('Separating it requires energy.','يتطلّب تفكيكها طاقة.'),bi('Binding makes the nucleus heavier.','يزيد الترابط كتلة النواة.'),bi('Separation releases its binding energy.','يحرّر التفكيك طاقة الربط.'),bi('Its nucleons lose their charge.','تفقد نيوكليوناتها شحناتها.')],
  bi('Binding lowers the system’s energy.','يخفّض الترابط طاقة النظام.')],
 [bi('Carbon-12 binds with about 92.2 MeV. Find the energy per nucleon.','طاقة ربط الكربون ١٢ نحو 92.2 MeV. ما طاقة الربط لكل نيوكليون؟'),
  ['7.68 MeV','92.2 MeV','15.4 MeV','1.11 × 10³ MeV'],
  bi('Divide by all twelve nucleons.','اقسم على عدد النيوكليونات الاثني عشر.')],
 [bi('Why is iron-56 near the peak?','لماذا يقع الحديد ٥٦ قرب القمّة؟'),
  [bi('Its binding per nucleon is very high.','طاقة الربط لكل نيوكليون فيه مرتفعة جدًا.'),bi('It has the most nucleons.','يحتوي أكبر عدد من النيوكليونات.'),bi('Its binding energy is zero.','طاقة ربطه تساوي صفرًا.'),bi('Fusing iron always releases energy.','يحرّر اندماج الحديد طاقة دائمًا.')],
  bi('Iron-56 has about 8.8 MeV per nucleon.','تبلغ طاقة الربط لكل نيوكليون نحو 8.8 MeV.')],
 [bi('Why does solar fusion release energy?','لماذا يحرّر الاندماج في الشمس طاقة؟'),
  [bi('Helium is more tightly bound.','نواة الهيليوم أشدّ ترابطًا.'),bi('The products gain mass.','تزداد كتلة النواتج.'),bi('Gravity creates extra protons.','تُنشئ الجاذبية بروتونات إضافية.'),bi('Fusion splits heavy nuclei.','يشطر الاندماج النوى الثقيلة.')],
  bi('The products have less total mass.','مجموع كتل النواتج أقلّ.')],
 [bi('Why does uranium-235 fission release energy?','لماذا يحرّر انشطار اليورانيوم ٢٣٥ طاقة؟'),
  [bi('The products have less total mass.','مجموع كتل النواتج أقلّ.'),bi('The fragments are less tightly bound.','شظايا الانشطار أضعف ترابطًا.'),bi('The products gain mass.','تكتسب النواتج كتلة.'),bi('All neutrons disappear.','تختفي جميع النيوترونات.')],
  bi('The mass difference becomes released energy.','يتحوّل فرق الكتلة إلى طاقة منطلقة.')],
 [bi('What do reactor control rods do?','ما وظيفة قضبان التحكّم في المفاعل؟'),
  [bi('Absorb neutrons','تمتصّ النيوترونات'),bi('Release neutrons','تطلق النيوترونات'),bi('Absorb protons','تمتصّ البروتونات'),bi('Increase each nucleus’s binding energy','تزيد طاقة ربط كلّ نواة')],
  bi('Fewer neutrons can start new fissions.','يقلّ عدد النيوترونات القادرة على إحداث انشطارات أخرى.')],
 [bi('Which pair gives proton then neutron?','أيّ زوج يمثّل البروتون ثمّ النيوترون؟'),
  ['uud (+1e), udd (0)','udd (+1e), uud (0)','uud (0), udd (+1e)','uud (−1e), udd (0)'],
  bi('Add up and down charges in thirds.','اجمع شحنات الكواركات العلوية والسفلية بأجزاء الثلث.')],
 [bi('An electron and positron annihilate at rest. What forms here?','يفنى إلكترون وبوزيترون في حالة سكون. ماذا ينتج هنا؟'),
  [bi('Two photons, 0.511 MeV each','فوتونان، طاقة كلّ منهما 0.511 MeV'),bi('One photon of 0.511 MeV','فوتون واحد طاقته 0.511 MeV'),bi('Two photons, 1.022 MeV each','فوتونان، طاقة كلّ منهما 1.022 MeV'),bi('A proton and neutron','بروتون ونيوترون')],
  bi('Both rest energies total 1.022 MeV.','مجموع طاقتَي السكون يساوي 1.022 MeV.')]
];
function bilingual(value){
 if(typeof value==='string')return isolate(value);
 return value[lang].replace(/\d+(?:\.\d+)? (?:MeV\/u|MeV|u)/gu,isolate);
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


function language(value){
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
 const title=tr('Binding Energy and the Building Blocks of Matter','طاقة الربط واللبنات الأساسية للمادة');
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
 if(tab==='chal')restartQuiz();
 else{
  preset(tab,tab==='curve'?4:0);drawAll();
 }
};
LAB.onScreen=()=>{
 if(innerWidth<=860)window.scrollTo(0,0);
 window.Tour?.dismissOffer();
 const panel=host().querySelector('.panel');
 if(panel)panel.scrollTop=0;
};
addEventListener('DOMContentLoaded',()=>{
 language(lang);
 $('.lg-nav .home').addEventListener('click',()=>queueMicrotask(()=>language(lang)));
});
reduced.addEventListener('change',()=>{paused=reduced.matches;root.classList.toggle('paused',paused);drawAll()});
root.classList.toggle('paused',paused);
themeLabel();
