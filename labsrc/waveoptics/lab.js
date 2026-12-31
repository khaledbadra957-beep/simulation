/* OWN NUMBERS */ /* Wave Optics calm edition: separate 3D and 2D screens + tap cards in 2D & 3D. Site card 50, module 17.1. */
const ar=L=>L==='ar', tr=(L,en,arTxt)=>L==='ar'?arTxt:en;
const LRI=s=>'\u2066'+String(s).replace(/ /g,'\u00a0')+'\u2069';
const isoAr=(L,s)=>L==='ar'?LRI(s):String(s);
const woClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function lights(TH,sc){sc.add(new TH.HemisphereLight(0xffffff,0x667766,.82));const dl=new TH.DirectionalLight(0xffffff,.62);dl.position.set(20,50,30);sc.add(dl)}
function sceneEl(id){return document.querySelector('#p-'+(id||tab)+' .scene')}
function mkHitMat(TH){return new TH.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:TH.DoubleSide})}
function tagPart(obj,partId){if(!obj)return;obj.userData.part=partId;if(obj.traverse)obj.traverse(m=>{if(m.isMesh)m.userData.part=partId})}
const word=(en,arTxt)=>({en,ar:arTxt});

/* OWN NUMBERS */ // Slider ranges, detector sampling, display magnification and playback settings.
const topicNames={double:word('Double slit','الشق المزدوج'),film:word('Thin films','الأغشية الرقيقة'),single:word('Single slit','الشق المفرد'),grating:word('Grating','محزوز الحيود')};
const tabTitles={
 home:word('Home','الرئيسية'),intro:word('Intro','مقدمة'),
 double3d:word('Double slit','الشق المزدوج'),double:word('Double slit','الشق المزدوج'),
 film3d:word('Thin films','الأغشية الرقيقة'),film:word('Thin films','الأغشية الرقيقة'),
 single3d:word('Single slit','الشق المفرد'),single:word('Single slit','الشق المفرد'),
 grating3d:word('Grating','محزوز الحيود'),grating:word('Grating','محزوز الحيود'),
 chal:word('Challenge','التحدي')
};
const choices={film:[word('Oil on water','زيت فوق الماء'),word('Draining soap','غشاء صابوني')],grating:[word('Reflecting DVD','قرص DVD عاكس'),word('White spectrum','طيف الضوء الأبيض')]};
const slider=(id,en,arTxt,min,max,step,value,unit)=>({id,label:word(en,arTxt),min,max,step,value,fmt:v=>(id==='pitch'?Number(v.toPrecision(3)):id==='L'?v.toPrecision(3):id==='gap'?v.toFixed(4):Number(v.toFixed(4)))+' '+unit});
const mode=id=>({id:'mode',label:topicNames[id],min:0,max:1,step:1,value:0,fmt:(v,L)=>choices[id][v][L]});
const wavelength=v=>slider('nm','Wavelength','الطول الموجي',400,700,.1,v,'nm');
const distance=v=>slider('L','Screen distance','بعد الشاشة',.30,3,.001,v,'m');
const probe={id:'probe',label:word('Compare phases','قارن الطورين'),min:0,max:1,step:1,value:0,fmt:(v,L)=>v?tr(L,'First dark fringe','أول هدب مظلم'):tr(L,'First bright fringe','أول هدب مضيء')};
const params={
 double:[wavelength(668),slider('gap','Slit separation','التباعد بين الشقين',.01,.05,.0001,.019,'mm'),distance(.6),probe],
 film:[mode('film'),wavelength(555),slider('t','Film thickness','سمك الغشاء',0,800,.1,95.7,'nm')],
 single:[wavelength(546),slider('width','Slit width','عرض الشق',.015,.15,.0001,.095,'mm'),distance(.75)],
 grating:[mode('grating'),slider('pitch','Groove / line spacing d','تباعد الأخاديد / الخطوط d',720,2000,.1,741,'nm'),distance(1.25),slider('line','Telescope wavelength','الطول الموجي للمنظار',400,700,1,589,'nm')]
};
const sceneBeat=(en,arTxt,caption,arabic,set)=>({label:word(en,arTxt),caption:word(caption,arabic),set,reset:true,play:true,cam:'observer'});
const dvdPitch=532*Math.hypot(1.29,1.25)/1.29;
const scenes={
 double:[
  sceneBeat('Red fringes','الأهداب الحمراء','Measure from the centre to the first maximum. At a bright fringe the waves arrive in phase.','قِس من المركز إلى أول هدب مضيء. تصل الموجتان متفقتين في الطور عند الهدب المضيء.',{nm:668,gap:.019,L:.600,probe:0}),
  sceneBeat('Violet fringes','الأهداب البنفسجية','Keep the slits and screen fixed. A shorter wavelength brings the fringes closer. Halfway between bright fringes the waves cancel.','ثبّت الشقين والشاشة. تتقارب الأهداب عند تقليل الطول الموجي، وتتلاشى محصلة الموجتين في منتصف المسافة بين هدبين مضيئين.',{nm:418,gap:.019,L:.600,probe:1})
 ],
 film:[
  sceneBeat('Oil on water','زيت على الماء','Look straight down. Reflection at air–oil reverses phase; reflection at oil–water preserves it. Compare the two returning paths.','انظر عموديًا. ينقلب الطور عند الانعكاس عن سطح الزيت العلوي ويبقى كما هو عند الانعكاس عن سطح الماء. قارن المسارين العائدين.',{mode:0,nm:555,t:95.7}),
  sceneBeat('Drain a soap film','ترقّق غشاء الصابون','White light illuminates a film. The top drains first. Each thickness strengthens different colours. The slider sets the final bottom thickness.','يضيء ضوء أبيض الغشاء. يترقّق أعلاه أولًا، ويعزّز كل سمك ألوانًا مختلفة. يضبط المنزلق السمك النهائي عند الأسفل.',{mode:1,nm:555,t:600})
 ],
 single:[
  sceneBeat('Green band','الهدب الأخضر','Measure between the first two dark bands. This is twice the centre-to-minimum distance.','قِس بين أول هدبين مظلمين على جانبي المركز. هذا العرض ضعف المسافة من المركز إلى الهدب المظلم الأول.',{nm:546,width:.095,L:.75}),
  sceneBeat('Yellow wavelength','الطول الموجي الأصفر','A 24.0 mm central band gives the wavelength. Narrow the slit and watch the band widen.','يعطي عرض الهدب المركزي البالغ 24.0 mm الطول الموجي. ضيّق الشق وراقب اتساع الهدب.',{nm:590,width:.0295,L:.600}),
  sceneBeat('He–Ne slit','شق ليزر الهيليوم والنيون','The central band is 15 mm wide at 1.15 m. Use both dark edges to find the slit width.','عرض الهدب المركزي 15 mm على بعد 1.15 m. استخدم الحافتين المظلمتين لإيجاد عرض الشق.',{nm:632.8,width:2*632.8*1.15/15000,L:1.15}),
  sceneBeat('Find the screen','أوجد بعد الشاشة','The full band is 26.0 mm wide. Use the known slit width and wavelength to find the screen distance.','عرض الهدب الكامل 26.0 mm. استخدم عرض الشق والطول الموجي لإيجاد بعد الشاشة.',{nm:589,width:.110,L:26*.110*1000/(2*589)})
 ],
 grating:[
  sceneBeat('Read a DVD','قِس تباعد مسارات القرص','A green beam reflects back toward the wall. Measure 1.29 m from the middle spot to either first order, with the wall 1.25 m away.','ينعكس الضوء الأخضر نحو الجدار. المسافة من البقعة الوسطى إلى كل بقعة من الرتبة الأولى 1.29 m، وبعد الجدار 1.25 m.',{mode:0,pitch:dvdPitch,L:1.25,line:589}),
  sceneBeat('White-light spectroscope','مطياف الضوء الأبيض','A collimator sends white light through a transmission grating. The centre stays white. In first order red bends farther than violet.','يرسل مسدّد الضوء حزمة بيضاء متوازية عبر محزوز نفاذ. يبقى المركز أبيض، وينحرف الأحمر أكثر من البنفسجي في الرتبة الأولى.',{mode:1,pitch:1600,L:1.25,line:589})
 ]
};
const TAU=2*Math.PI,clip=v=>Math.max(0,Math.min(1,v));
function rgb(n){
 const pts=[[400,111,53,255],[440,80,86,255],[480,44,192,255],[510,45,238,150],[546,133,255,65],[570,241,255,67],[590,255,216,63],[620,255,115,54],[670,255,58,59],[700,213,47,49]];
 const j=pts.findIndex(p=>p[0]>=n),b=pts[Math.max(0,j)],a=pts[Math.max(0,j-1)],t=(n-a[0])/(b[0]-a[0]||1);
 return a.slice(1).map((v,i)=>Math.round(v+(b[i+1]-v)*t));
}
const colour=v=>'rgb('+v.join(',')+')';
const spectrum=Array.from({length:61},(_,i)=>400+5*i);
const soapColours=spectrum.map(n=>({n,c:rgb(n)}));
function reflection(n,film,below,t){
 const a=(1-film)/(1+film),b=(film-below)/(film+below),cross=2*a*b*Math.cos(TAU*2*film*t/n);
 return (a*a+b*b+cross)/(1+(a*b)**2+cross);
}
function fresh(id,P){
 const film=id==='film',dvd=id==='grating'&&!P.mode;
 const span=id==='double'?Math.max(.070,1.3*P.nm*P.L*1e-6/P.gap):id==='single'?Math.max(.043,1.5*P.nm*P.L*1e-6/P.width):id==='grating'?(dvd?1.8:1.15):1;
 const L=P.L||.52,feed=film?.26:.23,exposure=.15;
 const delay=u=>feed+(film?L+2*(P.mode?1.33:1.45)*(P.t+(P.mode?240:0))*1e-9:Math.hypot(L,u*span+(id==='double'?P.gap*.0005:0)));
 const drain=film&&P.mode?.85:0;
 const pixels=Array.from({length:321},(_,i)=>{
  const u=i/160-1,y=u*span,k=(P.nm||532)*1e-9;
  let col=rgb(P.nm||532),amp=1;
  if(id==='double')amp=Math.cos(Math.PI*P.gap*.001*y/(k*L))**2;
  if(id==='single'){const z=Math.PI*P.width*.001*y/(k*L);amp=z===0?1:(Math.sin(z)/z)**2}
  if(id==='grating'){
   const sine=y/Math.hypot(y,L),spot=Math.exp(-((u/.014)**2));
   if(dvd)amp=Math.max(spot,Math.exp(-((Math.abs(sine)-532/P.pitch)**2)/.000045));
   else{const nm=Math.abs(sine)*P.pitch;col=nm>=400&&nm<=700?rgb(nm):[255,255,255];amp=nm>=400&&nm<=700?.85:spot}
  }
  if(film&&!P.mode)amp=reflection(P.nm,1.45,1.33,P.t);
  return {u,arrival:delay(Math.abs(u)),amp,col};
 });
 return {id,pixels,span,L,feed,exposure,drain,travel:0,end:Math.max(...pixels.map(p=>p.arrival))+exposure+drain,lang:waveLang,rects:{}};
}
function step(dt,P,s){s.travel=Math.min(s.end,s.travel+dt*.38)}
function pixel(s,P,p){
 const age=s.travel-p.arrival,ex=clip(age/s.exposure);
 if(s.id==='film'&&P.mode){
  const progress=clip(age/s.drain),bottom=P.t+240*(1-progress),t=bottom*(1-progress*.93*(1-(p.u+1)/2));
  const channels=[0,0,0],norm=[0,0,0];
  for(const nm of soapColours){const R=reflection(nm.n,1.33,1,t);for(let i=0;i<3;i++){channels[i]+=nm.c[i]*R;norm[i]+=nm.c[i]}}
  return channels.map((v,i)=>Math.round(255*clip(ex*v/norm[i]*6)**.65));
 }
 const gain=s.id==='film'?16:1;
 return p.col.map(v=>Math.round(v*clip(ex*p.amp*gain)**.71));
}
function calmReadings(id,P,L){
 const A=ar(L);
 if(id==='double'){
  const x1=(P.nm*P.L/(1000*P.gap)).toFixed(1);
  return [
   [A?'الطول الموجي '+LRI('λ'):'Wavelength λ',isoAr(L,P.nm.toFixed(0)+' nm')],
   [A?'التباعد '+LRI('d')+' والبعد '+LRI('L'):'Slit spacing d & screen L',isoAr(L,`${P.gap.toFixed(4)} mm · ${P.L.toFixed(3)} m`)],
   [A?'أول هدب مضيء '+LRI('x₁'):'1st bright fringe x₁',isoAr(L,`${x1} mm (${P.probe?'Δφ = π':'Δφ = 2π'})`)]
  ];
 }
 if(id==='film'){
  if(P.mode)return [
   [A?'معامل انكسار الصابون '+LRI('n'):'Soap index n',isoAr(L,'1.33')],
   [A?'سمك الأسفل '+LRI('t'):'Bottom thickness t',isoAr(L,P.t.toFixed(1)+' nm')],
   [A?'فرق المسار البصري':'Optical path Δ',isoAr(L,'2nt')]
  ];
  return [
   [A?'سمك الغشاء '+LRI('t'):'Film thickness t',isoAr(L,P.t.toFixed(1)+' nm')],
   [A?'أقل سمك مضيء '+LRI('tₘᵢₙ'):'Min bright tₘᵢₙ',isoAr(L,(P.nm/5.8).toFixed(1)+' nm')],
   [A?'الطول الموجي '+LRI('λ')+' و '+LRI('n₁/n₂'):'Wavelength λ & n₁/n₂',isoAr(L,`${P.nm.toFixed(0)} nm · 1.45 / 1.33`)]
  ];
 }
 if(id==='single'){
  const wBand=(2*P.nm*P.L/(1000*P.width)).toPrecision(P.nm===546||P.nm===632.8?2:3);
  return [
   [A?'عرض الهدب المركزي '+LRI('2x₁'):'Central band 2x₁',isoAr(L,wBand+' mm')],
   [A?'عرض الشق '+LRI('w')+' والبعد '+LRI('L'):'Slit width w & screen L',isoAr(L,`${P.width.toPrecision(3)} mm · ${P.L.toPrecision(3)} m`)],
   [A?'الطول الموجي '+LRI('λ'):'Wavelength λ',isoAr(L,P.nm+' nm')]
  ];
 }
 const nm=P.mode?P.line:532,theta=Math.asin(Math.min(.999,nm/P.pitch));
 const x1=(P.L*Math.tan(theta)).toFixed(2),thDeg=(theta*360/TAU).toFixed(1);
 return [
  [A?'الرتبة الأولى '+LRI('θ₁')+' و '+LRI('x₁'):'1st order θ₁ & x₁',isoAr(L,`${thDeg}° · ${x1} m`)],
  [A?'تباعد الأخاديد '+LRI('d'):'Track / line spacing d',isoAr(L,Number(P.pitch.toPrecision(3))+' nm')],
  [A?'الطول الموجي '+LRI('λ')+' والبعد '+LRI('L'):'Wavelength λ & screen L',isoAr(L,`${nm} nm · ${P.L.toFixed(2)} m`)]
 ];
}

/* ---------- Optical canvas renderer (shared by 3D textures and big 2D views) ---------- */
const font='system-ui,"Segoe UI",Tahoma,sans-serif';
const newCanvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
function instruments(){return {field:newCanvas(720,360),screen:newCanvas(640,240),stamp:-1}}
function trace(ctx,points,c,width=2){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke()}
function opticalMaps(m,s,P){
 const stamp=Math.floor(160*s.travel/s.end);
 if(m.state===s&&m.stamp===stamp&&m.lang===s.lang)return;
 m.state=s;m.stamp=stamp;m.lang=s.lang;
 const x=m.field.getContext('2d'),det=m.screen.getContext('2d'),film=s.id==='film',gr=s.id==='grating',dvd=gr&&!P.mode,light=colour(rgb(P.nm||532));
 x.fillStyle='#12252d';x.fillRect(0,0,720,360);x.lineWidth=1;x.strokeStyle='#213840';
 for(let i=0;i<720;i+=30){x.beginPath();x.moveTo(i,0);x.lineTo(i,360);x.stroke()}
 for(let j=0;j<360;j+=30){x.beginPath();x.moveTo(0,j);x.lineTo(720,j);x.stroke()}
 const xx=v=>dvd?720-v:v,centre=180,gate=185,receiver=697;
 const front=clip(s.travel/s.feed),phase=(s.travel*110)%26;
 if(film){
  x.fillStyle='#35636a';x.fillRect(0,146,720,64);x.fillStyle=P.mode?'#1b3039':'#1e495c';x.fillRect(0,210,720,150);
  const labels=P.mode?[word('Air','هواء'),word('Soap','صابون'),word('Air','هواء')]:[word('Air','هواء'),word('Oil','زيت'),word('Water','ماء')];
  const text=(str,a,b)=>{x.font='600 22px '+font;x.direction=/[ء-ي]/.test(str)?'rtl':'ltr';x.textAlign='center';x.fillStyle='#dcebe5';x.fillText(str,a,b)};
  labels.forEach((a,i)=>text(a[s.lang],85,[85,188,266][i]));
  const inc=P.mode?'#e7f2ff':light, t=s.travel;
  function waveRay(cx,y0,y1,amount,offset,col){
   const pts=[],len=Math.abs(y1-y0),n=Math.ceil(len*clip(amount));
   for(let j=0;j<=n;j++)pts.push([cx+(P.mode?0:7*Math.sin(j*.16-t*15+offset)),y0+Math.sign(y1-y0)*j]);
   trace(x,pts,col,3.2);
  }
  waveRay(265,22,145,t/s.feed,false,inc);
  waveRay(313,145,22,(t-s.feed)/s.L,Math.PI,inc);
  waveRay(430,22,145,t/s.feed,false,inc);
  waveRay(430,145,210,(t-s.feed)/.07,false,inc);
  waveRay(478,210,145,(t-s.feed-.07)/.07,false,inc);
  waveRay(478,145,22,(t-s.feed-.14)/(s.L-.14),TAU*2*1.45*P.t/P.nm,inc);
  text('π',314,170);text('0',483,242);
 }else{
  const emit=dvd?gate+85:14;
  x.save();x.strokeStyle=gr&&P.mode?'#f7ecce':light;
  if(!dvd){for(let u=emit+phase;u<=emit+(gate-emit)*front;u+=26)trace(x,[[xx(u),119],[xx(u),241]],x.strokeStyle,2.2)}
  else trace(x,[[xx(emit),180],[xx(emit+(gate-emit)*front),180]],light,3.4);
  const reach=(s.travel-s.feed)/s.L,spacing=27*(P.nm||532)/546;
  x.beginPath();x.rect(Math.min(xx(gate),xx(receiver)),0,receiver-gate,360);x.clip();
  if(gr){
   const values=P.mode?[410,450,490,532,575,620,680]:[532];
   for(const n of values)for(const sign of [-1,0,1]){
    const target=centre+sign*s.L*Math.tan(Math.asin(Math.min(.999,n/P.pitch)))/s.span*177;
    const fraction=clip((s.travel-s.feed)/Math.hypot(s.L,(target-centre)*s.span/177));
    trace(x,[[xx(gate),centre],[xx(gate+(receiver-gate)*fraction),centre+(target-centre)*fraction]],sign===0&&P.mode?'#fff':colour(rgb(n)),sign===0?2.2:3.2);
   }
  }else{
   const slitOffset=s.id==='double'?P.gap/.019*17:0;
   const edge=4+P.width*85;
   const emitters=slitOffset?[centre-slitOffset,centre+slitOffset]:[centre-edge*.8,centre,centre+edge*.8];
   for(const y of emitters){
    const radius=Math.max(0,reach*(receiver-gate));
    for(let r=(s.travel*100)%spacing;r<Math.min(radius,630);r+=spacing){
     x.beginPath();x.arc(gate,y,r,-Math.PI/2,Math.PI/2);x.strokeStyle=light;x.globalAlpha=.68;x.lineWidth=2;x.stroke();
    }
   }
   if(s.id==='double'){
    const target=centre+177*P.nm*P.L*1e-6/(P.gap*s.span)*(P.probe?.5:1);
    x.globalAlpha=.72;x.setLineDash([4,6]);
    for(const y of emitters){const f=clip(reach);trace(x,[[gate,y],[gate+(receiver-gate)*f,y+(target-y)*f]],'#fff4ce',2)}
   }
  }x.restore();
  const holes=s.id==='double'?[centre-17*P.gap/.019,centre+17*P.gap/.019]:[centre],half=s.id==='single'?4+P.width*85:4;
  x.fillStyle='#9aaeb2';
  if(gr)x.fillRect(xx(gate)-3,59,6,242);else{let start=36;for(const h of holes){x.fillRect(gate-3,start,6,h-half-start);start=h+half}x.fillRect(gate-3,start,6,324-start)}
 }
 det.fillStyle='#060d14';det.fillRect(0,0,640,240);
 s.pixels.forEach((p,i)=>{
  const col=colour(pixel(s,P,p));det.fillStyle=col;
  if(film&&P.mode)det.fillRect(0,i*240/321,640,1.8);
  else det.fillRect(i*640/321,0,2.1,240);
 });
 if(dvd){
  const glow=det.createLinearGradient(0,0,0,240);
  for(const [at,alpha] of [[0,0],[.42,0],[.47,.19],[.50,1],[.53,.19],[.58,0],[1,0]])glow.addColorStop(at,'rgba(255,255,255,'+alpha+')');
  det.save();det.globalCompositeOperation='destination-in';det.fillStyle=glow;det.fillRect(0,0,640,240);det.restore();
  det.save();det.globalCompositeOperation='destination-over';det.fillStyle='#060d14';det.fillRect(0,0,640,240);det.restore();
 }
 if(!film){x.save();x.translate(xx(receiver),0);x.rotate(Math.PI/2);x.drawImage(m.screen,0,-3,360,6);x.restore()}
}

/* ---------- Big 2D Flat Board renderer (wavefront cutaway + integrated detector profile) ---------- */
function drawFlat2D(id,ctx,V,C,s,P){
 const m=s.maps;opticalMaps(m,s,P);
 const W=V.w,H=V.h,wide=W>=620,dvd=id==='grating'&&!P.mode,film=id==='film';
 ctx.save();ctx.direction='ltr';
 ctx.fillStyle='#10222a';ctx.fillRect(0,0,W,H);
 const pad=wide?16:10;
 const fX=pad,fY=pad;
 const fW=wide?(W*.66-pad*1.5):(W-pad*2);
 const fH=wide?(H-pad*2):(H*.60-pad);
 ctx.drawImage(m.field,fX,fY,fW,fH);
 ctx.strokeStyle='#365765';ctx.lineWidth=1.5;ctx.strokeRect(fX,fY,fW,fH);

 /* Detector panel: right side on laptop, bottom on phone */
 const dX=wide?(fX+fW+pad):pad;
 const dY=wide?pad:(fY+fH+pad);
 const dW=wide?(W-dX-pad):(W-pad*2);
 const dH=wide?(H-pad*2):(H-dY-pad);
 ctx.fillStyle='#0b1920';ctx.strokeStyle='#365765';ctx.lineWidth=1.5;
 ctx.beginPath();ctx.roundRect?ctx.roundRect(dX,dY,dW,dH,10):ctx.rect(dX,dY,dW,dH);ctx.fill();ctx.stroke();

 const detTitle=tr(s.lang,film?'Reflected light':'Detector screen',film?'الضوء المنعكس':'شاشة الكاشف');
 ctx.fillStyle='#e1f2ec';ctx.font='700 14px '+font;ctx.textAlign='left';
 ctx.fillText(detTitle,dX+12,dY+22);

 const stripY=dY+30,stripH=wide?Math.min(120,dH*.34):Math.max(24,dH-58);
 ctx.drawImage(m.screen,dX+10,stripY,dW-20,stripH);
 ctx.strokeStyle='#365765';ctx.strokeRect(dX+10,stripY,dW-20,stripH);

 /* Marker triangle on double slit fringe */
 if(id==='double'){
  const u=P.nm*P.L*1e-6/(P.gap*s.span)*(P.probe?.5:1),pos=dX+10+(1+u)*(dW-20)/2;
  ctx.fillStyle='#fff2bc';ctx.beginPath();ctx.moveTo(pos,stripY+6);ctx.lineTo(pos-6,stripY-4);ctx.lineTo(pos+6,stripY-4);ctx.closePath();ctx.fill();
 }
 /* Intensity curve below detector strip on wide boards */
 if(!film&&wide){
  const gY=stripY+stripH+26,gH=Math.min(130,dH-stripH-120);
  if(gH>40){
   ctx.strokeStyle='#2b4c57';ctx.lineWidth=1.2;
   ctx.beginPath();ctx.moveTo(dX+10,gY+gH);ctx.lineTo(dX+dW-10,gY+gH);ctx.stroke();
   ctx.beginPath();
   s.pixels.forEach((p,i)=>{
    const px=dX+10+i*(dW-20)/320,py=gY+gH-gH*.88*clip((s.travel-p.arrival)/s.exposure)*p.amp;
    i?ctx.lineTo(px,py):ctx.moveTo(px,py);
   });
   ctx.strokeStyle='#83ccd1';ctx.lineWidth=2.2;ctx.stroke();
   const scale=id==='grating'?s.span.toFixed(2)+' m':(1000*s.span).toFixed(0)+' mm';
   ctx.fillStyle='#a8cdd2';ctx.font='600 14px "IBM Plex Mono",monospace';
   ctx.textAlign='left';ctx.fillText('−'+scale,dX+10,gY+gH+20);
   ctx.textAlign='center';ctx.fillText('0',dX+dW/2,gY+gH+20);
   ctx.textAlign='right';ctx.fillText('+'+scale,dX+dW-10,gY+gH+20);
  }
 }
 /* Crisp key live measurement inside detector box (>= 14 px) */
 const readVal=id==='double'?`x₁ = ${(P.nm*P.L/(1000*P.gap)).toFixed(1)} mm`
  :id==='single'?`2x₁ = ${(2*P.nm*P.L/(1000*P.width)).toPrecision(P.nm===546||P.nm===632.8?2:3)} mm`
  :id==='film'?(P.mode?`t = ${P.t.toFixed(0)} nm`:`t = ${P.t.toFixed(1)} nm (tₘᵢₙ ${(P.nm/5.8).toFixed(1)})`)
  :`θ₁ = ${(Math.asin(Math.min(.999,(P.mode?P.line:532)/P.pitch))*360/TAU).toFixed(1)}°`;
 ctx.fillStyle='#e6f5f5';ctx.font=(wide?'700 15px':'700 14px')+' "IBM Plex Mono",monospace';ctx.textAlign='left';
 ctx.fillText(readVal,dX+12,wide?dY+dH-14:dY+dH-8);

 /* Clean >= 14 px labels directly on wavefront diagram */
 const fx=u=>fX+(u/720)*fW,fy=v=>fY+(v/360)*fH;
 ctx.fillStyle='#e6f5f5';ctx.font='700 14px "IBM Plex Mono",monospace';ctx.textAlign='center';
 if(film){
  ctx.textAlign='right';ctx.fillText(`t = ${P.t.toFixed(1)} nm`,fx(630),fy(182));
  ctx.textAlign='center';ctx.fillText(P.mode?'White light':`λ = ${P.nm.toFixed(0)} nm`,fx(265),fy(40));
 }else{
  const gateX=fx(dvd?720-185:185),srcX=Math.max(fX+52,fx(dvd?720-270:86)),scrX=fx(dvd?23:697);
  ctx.fillText(id==='grating'&&P.mode?'White':`λ = ${(P.nm||532).toFixed(0)} nm`,srcX,fy(72));
  ctx.fillText(id==='double'?`d = ${P.gap.toFixed(3)} mm`:id==='single'?`w = ${P.width.toPrecision(3)} mm`:`d = ${Number(P.pitch.toPrecision(3))} nm`,gateX,fy(32));
  ctx.fillText(`L = ${P.L.toPrecision(3)} m`,(gateX+scrX)/2,fy(336));
 }

 /* Store geometry + hit rects for tap overlay and drag handles */
 s.geo={fX,fY,fW,fH,mainW:W-pad*2,mainH:H-pad*2};
 if(id==='double'){
  s.rects={
   light:{x:fx(84),y:fy(180),w:76,h:84},
   slits:{x:fx(185),y:fy(180),w:56,h:120},
   screen:{x:fx(690),y:fy(180),val:P.L,text:P.L.toFixed(2)+' m'},
   fringe:{x:dX+dW/2,y:stripY+stripH/2,w:Math.max(84,dW*.7),h:Math.max(48,stripH)}
  };
 }else if(id==='film'){
  s.rects={
   light:{x:fx(265),y:fy(76),w:80,h:76},
   film:{x:fx(668),y:fy(178),val:P.t,text:P.t.toFixed(1)+' nm'},
   topRef:{x:fx(313),y:fy(145),w:72,h:56},
   botRef:{x:fx(478),y:fy(210),w:72,h:56}
  };
 }else if(id==='single'){
  s.rects={
   light:{x:fx(84),y:fy(180),w:76,h:84},
   slit:{x:fx(185),y:fy(180),w:56,h:120},
   screen:{x:fx(690),y:fy(180),val:P.L,text:P.L.toFixed(2)+' m'},
   band:{x:dX+dW/2,y:stripY+stripH/2,w:Math.max(84,dW*.7),h:Math.max(48,stripH)}
  };
 }else{
  s.rects={
   light:{x:fx(dvd?450:84),y:fy(180),w:76,h:84},
   grating:{x:fx(dvd?535:185),y:fy(180),w:64,h:120},
   screen:{x:fx(dvd?34:690),y:fy(180),val:P.L,text:P.L.toFixed(2)+' m'},
   order:{x:dX+dW/2,y:stripY+stripH/2,w:Math.max(84,dW*.7),h:Math.max(48,stripH)}
  };
 }
 ctx.restore();
}

/* ---------- 3D Optical Bench Stage (with mesh.userData.part & hit meshes!) ---------- */
window.__wo3dScene={};
function stage(id,tapCb){
 let meshes=[],textures=[],board,sensor,fieldTex,screenTex,source,slot,disk,opticGroup,gratingParts,telescope,last;
 let hitLight,hitMid,hitScr,hitExtra,hitFilmTop,hitFilmBot;
 function free(){meshes.forEach(m=>{m.geometry.dispose();m.material.dispose()});textures.forEach(t=>t.dispose());meshes=[];textures=[]}
 function build(T,sc,s){
  window.__wo3dScene[id+'3d']=sc;
  free();lights(T,sc);last=null;
  function mesh(g,c,x,y,z,mat){const o=new T.Mesh(g,mat||new T.MeshStandardMaterial({color:c,roughness:.48,metalness:.27}));o.position.set(x,y,z);sc.add(o);meshes.push(o);return o}
  const box=(x,y,z,w,h,d,c)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z);
  const cyl=(x,y,z,r,h,c)=>mesh(new T.CylinderGeometry(r,r,h,32),c,x,y,z);
  box(0,-.21,0,7.65,.36,3.8,0x364956);box(0,-.44,0,7.39,.10,3.54,0x718186);
  for(const x of [-3.55,3.55])for(const z of [-1.72,1.72])cyl(x,-.018,z,.066,.044,0xa0a6a5);
  function imagePlane(canvas,w,h,x,y,z){
   const t=new T.CanvasTexture(canvas);t.minFilter=T.LinearFilter;t.generateMipmaps=false;textures.push(t);
   return [mesh(new T.PlaneGeometry(w,h),0,x,y,z,new T.MeshBasicMaterial({map:t,side:T.DoubleSide})),t];
  }
  [board,fieldTex]=imagePlane(s.maps.field,7.1,3.25,0,.003,0);board.rotation.x=-Math.PI/2;
  [sensor,screenTex]=imagePlane(s.maps.screen,3.2,1.06,3.3,.69,0);sensor.rotation.y=-Math.PI/2;
  const screenPart=id==='double'?'fringe':id==='single'?'band':id==='grating'?'order':'film';
  tagPart(sensor,screenPart);
  source=box(-3.47,.26,0,.49,.46,.62,0x467783);const barrel=cyl(-3.19,.26,0,.16,.26,0x172a33);barrel.rotation.z=Math.PI/2;
  tagPart(source,'light');tagPart(barrel,'light');source.userData.barrel=barrel;
  const laser=source;
  ModelKit.mount(T,'laser',()=>meshes.includes(laser),parts=>{
   laser.geometry.dispose();laser.geometry=new T.BufferGeometry();barrel.geometry.dispose();barrel.geometry=new T.BufferGeometry();
   Object.values(parts).forEach(p=>{tagPart(p,'light');laser.add(p)});
  });
  slot=[];
  const slitPart=id==='double'?'slits':'slit';
  for(let i=0;i<3;i++){const sl=box(-1.72,.39,0,.075,.78,.8,0x839596);tagPart(sl,slitPart);slot.push(sl)}
  disk=mesh(new T.RingGeometry(.12,.88,80),0,1.72,.92,0,new T.MeshStandardMaterial({color:0xabc9dc,side:T.DoubleSide,metalness:.64,roughness:.27}));disk.rotation.y=-Math.PI/2;
  tagPart(disk,'grating');
  opticGroup=[];for(const face of [1.70,1.74])for(const r of [.18,.41,.62,.81]){const ring=mesh(new T.TorusGeometry(r,.006,5,64),0xb2cbd4,face,.92,0);ring.rotation.y=Math.PI/2;opticGroup.push(ring)}
  gratingParts=[];
  if(id==='grating'){
   telescope=cyl(0,.35,0,.14,1.05,0x56848b);tagPart(telescope,'order');gratingParts.push(telescope);
   for(let i=-9;i<=9;i++){const b=box(-1.72,.49,i*.095,.018,.88,.012,0xadd2d4);tagPart(b,'grating');gratingParts.push(b)}
   const topBar=box(-1.72,.94,0,.12,.09,1.91,0x708c95);tagPart(topBar,'grating');gratingParts.push(topBar);
   const tube=cyl(-2.7,.36,0,.24,.83,0x486571);tube.rotation.z=Math.PI/2;tagPart(tube,'light');gratingParts.push(tube);
   const lens=cyl(-2.27,.36,0,.215,.04,0x9fd4de);lens.rotation.z=Math.PI/2;tagPart(lens,'light');gratingParts.push(lens);
   const scope=telescope;
   ModelKit.mount(T,'spectrometer',()=>meshes.includes(scope),parts=>{
    for(const m of [scope,tube]){m.geometry.dispose();m.geometry=new T.BufferGeometry()}
    ['telescope','hood','eyepiece','rings','rings2'].forEach(n=>{if(parts[n]){tagPart(parts[n],'order');scope.add(parts[n])}});
    ['collimator','colends','slitcap'].forEach(n=>{if(parts[n]){tagPart(parts[n],'light');tube.add(parts[n])}});
   });
  }
  sensor.userData.frame=box(3.34,.69,0,.08,1.20,3.33,0x64818a);
  tagPart(sensor.userData.frame,id==='film'?'film':'screen');
  const frame=sensor.userData.frame;
  ModelKit.mount(T,'detector-screen',()=>meshes.includes(frame),parts=>{
   frame.geometry.dispose();frame.geometry=new T.BufferGeometry();
   Object.values(parts).forEach(p=>{tagPart(p,id==='film'?'film':'screen');frame.add(p)});
   frame.userData.feet=parts.feet;last=null;
  });

  /* Reliable solid transparent hit meshes for every part (always tappable!) */
  hitLight=mesh(new T.BoxGeometry(.95,.85,1.0),0,-3.3,.4,0,mkHitMat(T));hitLight.userData.part='light';
  hitMid=mesh(new T.BoxGeometry(.55,1.1,2.4),0,-1.72,.5,0,mkHitMat(T));hitMid.userData.part=id==='double'?'slits':id==='single'?'slit':id==='grating'?'grating':'film';
  hitScr=mesh(new T.BoxGeometry(.55,1.3,3.2),0,3.34,.7,0,mkHitMat(T));hitScr.userData.part=id==='film'?'film':'screen';
  hitExtra=mesh(new T.BoxGeometry(.6,.95,1.4),0,3.15,.7,0,mkHitMat(T));hitExtra.userData.part=screenPart;
  if(id==='film'){
   hitLight.position.set(-1.1,.25,-1.1);
   hitMid.position.set(1.8,.25,0);hitMid.scale.set(2.2,.45,.6);hitMid.userData.part='film';
   hitFilmTop=mesh(new T.BoxGeometry(1.1,.35,.9),0,-.5,.2,-.15,mkHitMat(T));hitFilmTop.userData.part='topRef';
   hitFilmBot=mesh(new T.BoxGeometry(1.1,.35,.9),0,1.0,.2,.55,mkHitMat(T));hitFilmBot.userData.part='botRef';
   hitScr.userData.part=null;hitExtra.userData.part=null;
  }
 }
 function update(T,s,P){
  opticalMaps(s.maps,s,P);const stamp=s.maps.stamp;
  if(last===s.pixels&&board.userData.stamp===stamp&&board.userData.lang===s.lang)return;
  last=s.pixels;board.userData.stamp=stamp;board.userData.lang=s.lang;
  fieldTex.image=s.maps.field;screenTex.image=s.maps.screen;fieldTex.needsUpdate=true;screenTex.needsUpdate=true;
  const dvd=id==='grating'&&!P.mode,film=id==='film';
  sensor.position.x=dvd?-3.34:3.33;sensor.rotation.y=dvd?Math.PI/2:-Math.PI/2;
  sensor.userData.frame.position.x=sensor.position.x+(dvd?-.055:.055);sensor.userData.frame.rotation.y=dvd?Math.PI:0;
  if(sensor.userData.frame.userData.feet)sensor.userData.frame.userData.feet.visible=!film;
  if(film){sensor.position.set(0,1.03,-1.59);sensor.rotation.y=0;sensor.userData.frame.position.set(0,1.03,-1.66);sensor.userData.frame.rotation.y=Math.PI/2}
  disk.visible=dvd;opticGroup.forEach(o=>o.visible=dvd);
  gratingParts.forEach(o=>o.visible=!dvd);
  if(id==='grating'&&!dvd){
   const dz=1.6*s.L*Math.tan(Math.asin(Math.min(.999,P.line/P.pitch)))/s.span;
   const direction=new T.Vector3(5.05,0,dz).normalize();
   telescope.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction);
   telescope.position.set(-1.72+2*direction.x,.33,2*direction.z);
  }
  source.visible=source.userData.barrel.visible=!film;
  source.position.x=dvd?.85:-3.47;source.userData.barrel.position.x=source.position.x+.28;
  if(!film){
   hitLight.position.set(dvd?.85:-3.3,.4,0);
   hitMid.position.set(dvd?1.72:-1.72,.55,0);
   hitScr.position.set(dvd?-3.34:3.34,.7,1.05);hitScr.scale.set(1,1,.32);
   hitExtra.position.set(dvd?-3.15:3.15,.7,-.25);
  }
  const gap=id==='double'?P.gap/.019*.155:0,half=id==='single'?P.width*.6+.011:.022;
  const spans=id==='double'?[[-1.35,-gap-half],[-gap+half,gap-half],[gap+half,1.35]]:[[-1.35,-half],[half,1.35]];
  slot.forEach((o,i)=>{o.visible=!film&&id!=='grating'&&i<spans.length;if(!o.visible)return;const [a,b]=spans[i];o.position.z=(a+b)/2;o.scale.z=(b-a)/.8});
 }
 function camera(z,P){
  const e=sceneEl(id+'3d'),aspect=e?e.clientWidth/Math.max(1,e.clientHeight):1.4,scale=Math.max(1,1.25/aspect)*z;
  return {pos:[(id==='grating'&&!P.mode?3.6:-3.6)*scale,5.3*scale,6.1*scale],look:[0,.15,0]};
 }
 return {
  build,update,tap:tapCb,
  observer:(s,P)=>camera(1.0,P),zoom:(s,P)=>camera(.78,P),
  ride:(s,P)=>id==='film'?{pos:[0,1.1,2.4],look:[0,1,-1.6]}:{pos:[id==='grating'&&!P.mode?.2:-.2,1.03,.08],look:[id==='grating'&&!P.mode?-3.34:3.33,.70,0]}
 };
}

/* ---------- Calm UI scaffolding ---------- */
function syncKnob(kit,id,val){
 if(!kit)return;kit.P[id]=val;
 const host=kit.el&&kit.el.closest('.screen');
 const inp=host&&host.querySelector(`input[id$="-${id}"]`);
 if(inp){inp.value=String(val);inp.dispatchEvent(new Event('input',{bubbles:true}))}
}
function ensureBelow(host){
 const play=host.querySelector('.play')||host;
 let box=play.querySelector('.wo-below');
 if(!box){
  box=document.createElement('div');box.className='wo-below';
  box.innerHTML='<p class="wo-note"></p><p class="wo-key"></p>';
  const scene=play.querySelector('.scene');
  if(scene&&scene.nextSibling)play.insertBefore(box,scene.nextSibling);else play.appendChild(box);
 }
 return {box,note:box.querySelector('.wo-note'),key:box.querySelector('.wo-key')};
}
function ensureCalmPanel(host,opts){
 const panel=host.querySelector('.panel');if(!panel)return null;
 const groups=Array.from(panel.querySelectorAll(':scope > section.group'));
 const ctlGrp=groups.find(g=>g.querySelector('.field'))||groups[0];if(!ctlGrp)return null;
 let tip=ctlGrp.querySelector('.wo-tip');
 if(!tip){const h2=ctlGrp.querySelector('h2');tip=document.createElement('p');tip.className='wo-tip';if(h2&&h2.nextSibling)ctlGrp.insertBefore(tip,h2.nextSibling);else ctlGrp.prepend(tip)}
 let acts=ctlGrp.querySelector('.wo-acts');
 if(!acts&&opts.actions&&opts.actions.length){
  acts=document.createElement('div');acts.className='wo-acts';
  opts.actions.forEach(a=>{const b=document.createElement('button');b.type='button';b.className='btn';b.dataset.act=a.id;b.onclick=()=>a.onClick();acts.appendChild(b)});
  tip.insertAdjacentElement('afterend',acts);
 }
 let more=ctlGrp.querySelector('.wo-more');
 if(!more){
  more=document.createElement('details');more.className='wo-more';
  const sum=document.createElement('summary');sum.className='wo-more-sum';more.appendChild(sum);
  const body=document.createElement('div');body.className='wo-more-body';more.appendChild(body);
  Array.from(ctlGrp.querySelectorAll(':scope > .field')).forEach(f=>body.appendChild(f));
  const calc=document.createElement('div');calc.className='wo-calc';
  calc.innerHTML='<p class="wo-calc-h"></p><p class="wo-calc-lines"></p>';
  body.appendChild(calc);
  ctlGrp.appendChild(more);
 }
 return {tip,acts,more,sum:more.querySelector('.wo-more-sum'),calcH:more.querySelector('.wo-calc-h'),calcLines:more.querySelector('.wo-calc-lines')};
}
function makeCardCtrl(host,getCardData,onChanged){
 const play=host.querySelector('.play')||host,scene=play.querySelector('.scene');
 let card=play.querySelector('.wo-card');
 if(!card){card=document.createElement('div');card.className='wo-card tr';card.hidden=true;card.setAttribute('role','dialog');card.setAttribute('aria-modal','false');scene.appendChild(card)}
 const ctrl={openId:null,pt:null,lang:'en',el:card,
  place(){
   if(!ctrl.openId)return;
   const narrow=(scene.clientWidth||window.innerWidth)<560;
   card.classList.remove('tr','tl','br','bl','dock');
   if(narrow){
    if(card.parentNode!==play){const below=play.querySelector('.wo-below');if(below)play.insertBefore(card,below);else play.appendChild(card)}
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
   const top=document.createElement('div');top.className='wo-card-top';
   const h=document.createElement('h3');h.className='wo-card-t';h.textContent=d.title;
   const x=document.createElement('button');x.type='button';x.className='wo-card-x';x.textContent='×';
   x.setAttribute('aria-label',A?'إغلاق':'Close');x.onclick=e=>{e.stopPropagation();ctrl.close()};
   top.append(h,x);card.appendChild(top);
   const p=document.createElement('p');p.className='wo-card-d';p.textContent=d.desc;card.appendChild(p);
   if(d.rows)d.rows.forEach(r=>{
    const row=document.createElement('div');row.className='wo-card-row';
    const v=document.createElement('span');v.className='wo-card-v';v.textContent=r.val;
    const bs=document.createElement('div');bs.className='wo-card-btns';
    if(r.minus){const bm=document.createElement('button');bm.type='button';bm.className='wo-card-b';bm.textContent='−';bm.setAttribute('aria-label',(A?'إنقاص ':'Decrease ')+d.title);bm.onclick=e=>{e.stopPropagation();r.minus();ctrl.render(false);if(onChanged)onChanged()};bs.appendChild(bm)}
    if(r.plus){const bp=document.createElement('button');bp.type='button';bp.className='wo-card-b';bp.textContent='+';bp.setAttribute('aria-label',(A?'زيادة ':'Increase ')+d.title);bp.onclick=e=>{e.stopPropagation();r.plus();ctrl.render(false);if(onChanged)onChanged()};bs.appendChild(bp)}
    if(r.choices)r.choices.forEach(ch=>{const bc=document.createElement('button');bc.type='button';bc.className='wo-card-b txt';bc.textContent=ch.label;if(ch.active)bc.setAttribute('aria-pressed','true');bc.onclick=e=>{e.stopPropagation();ch.onClick();ctrl.render(false);if(onChanged)onChanged()};bs.appendChild(bc)});
    row.append(v,bs);card.appendChild(row);
   });
   if(d.readonly){const ro=document.createElement('div');ro.className='wo-card-ro';ro.textContent=d.readonly;card.appendChild(ro)}
   ctrl.place();
   if(focusFirst){const first=card.querySelector('.wo-card-b')||card.querySelector('.wo-card-x');if(first)first.focus()}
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
 let ov=view.querySelector('.wo-ov');if(!ov){ov=document.createElement('div');ov.className='wo-ov';view.appendChild(ov)}
 const els={};
 parts.forEach(pt=>{
  const b=document.createElement('button');b.type='button';b.className=pt.drag?'wo-handle':'wo-hit';b.dataset.part=pt.id;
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
 view.addEventListener('pointerdown',e=>{if(e.target.closest('.wo-card,.wo-hit,.wo-handle'))return;vDown={x:e.clientX,y:e.clientY}});
 view.addEventListener('pointerup',e=>{if(!vDown)return;const d=Math.hypot(e.clientX-vDown.x,e.clientY-vDown.y);vDown=null;if(d<5&&cardCtrl.openId)cardCtrl.close()});
 return {
  ov,els,
  place(rects,L){
   const A=L==='ar';
   parts.forEach(pt=>{
    const b=els[pt.id],r=rects&&rects[pt.id];
    if(!b||!r||r.hide){if(b)b.style.display='none';return}
    b.style.display='';b.style.left=r.x+'px';b.style.top=r.y+'px';
    if(!pt.drag){b.style.width=Math.max(44,r.w||44)+'px';b.style.height=Math.max(44,r.h||44)+'px'}
    const lb=A?pt.ar:pt.en;b.setAttribute('aria-label',lb);b.title=lb;
    if(pt.drag&&r.val!=null){b.setAttribute('aria-valuenow',String(r.val));if(r.text)b.setAttribute('aria-valuetext',r.text)}
   });
  }
 };
}

/* ---------- Card data per topic ---------- */
function cardDataFor(topic,kit,id,L){
 const A=ar(L),P=kit.P;
 if(topic==='double'){
  if(id==='light')return {
   title:A?'مصدر الضوء المترابط (λ)':'Coherent light (wavelength λ)',
   desc:A?'الضوء المترابط له فرق طور ثابت. الطول الموجي الأقصر (البنفسجي) يقرّب الأهداب من بعضها.':'Coherent light keeps a steady phase difference. Shorter wavelength (violet) brings fringes closer.',
   rows:[
    {val:isoAr(L,`λ = ${P.nm.toFixed(0)} nm`),minus:()=>syncKnob(kit,'nm',woClamp(Math.round(P.nm-20),400,700)),plus:()=>syncKnob(kit,'nm',woClamp(Math.round(P.nm+20),400,700))},
    {val:A?'لون':'Preset',choices:[{label:A?'أحمر 668':'Red 668',active:Math.abs(P.nm-668)<5,onClick:()=>syncKnob(kit,'nm',668)},{label:A?'بنفسجي 418':'Violet 418',active:Math.abs(P.nm-418)<5,onClick:()=>syncKnob(kit,'nm',418)}]}
   ]
  };
  if(id==='slits')return {
   title:A?'الشق المزدوج (التباعد d)':'Double slit (separation d)',
   desc:A?'المسافة d بين الشقين؛ كلما كان الشقان أقرب اتسعت المسافة x₁ بين الأهداب.':'Spacing d between the two slits — closer slits spread the bright fringes farther apart.',
   rows:[{val:isoAr(L,`d = ${P.gap.toFixed(4)} mm`),minus:()=>syncKnob(kit,'gap',woClamp(+(P.gap-.002).toFixed(4),.01,.05)),plus:()=>syncKnob(kit,'gap',woClamp(+(P.gap+.002).toFixed(4),.01,.05))}]
  };
  if(id==='screen')return {
   title:A?'شاشة الكاشف (البعد L)':'Detector screen (distance L)',
   desc:A?'المسافة L من الشقين إلى الشاشة؛ إبعاد الشاشة يوسّع المسافة بين الأهداب طرديًا.':'Distance L from slits to screen — moving the screen farther spreads the fringes in direct proportion.',
   rows:[{val:isoAr(L,`L = ${P.L.toFixed(2)} m`),minus:()=>syncKnob(kit,'L',woClamp(+(P.L-.10).toFixed(2),.30,3.0)),plus:()=>syncKnob(kit,'L',woClamp(+(P.L+.10).toFixed(2),.30,3.0))}]
  };
  if(id==='fringe')return {
   title:A?'الهدب المضيء والمظلم (x₁)':'Bright & dark fringes (x₁, order m)',
   desc:A?'عند الهدب المضيء الأول (m = 1) تصل الموجتان متفقتين في الطور (Δφ = 2π)؛ وعند المظلم تتلاشيان (Δφ = π).':'At the first bright fringe (m = 1) waves arrive in phase (Δφ = 2π); halfway between them they cancel (Δφ = π).',
   rows:[{val:A?'الموضع':'Probe',choices:[{label:A?'مضيء أول':'1st bright',active:P.probe===0,onClick:()=>syncKnob(kit,'probe',0)},{label:A?'مظلم أول':'1st dark',active:P.probe===1,onClick:()=>syncKnob(kit,'probe',1)}]}],
   readonly:isoAr(L,`x₁ = ${(P.nm*P.L/(1000*P.gap)).toFixed(1)} mm`)
  };
 }
 if(topic==='film'){
  if(id==='light')return {
   title:A?'الضوء الساقط (λ)':'Incident light (wavelength λ)',
   desc:A?'يعزّز الغشاء طولًا موجيًا محددًا عندما تتفق الموجتان المنعكستان في الطور.':'The thin film strengthens a wavelength when the two reflected rays return in phase.',
   rows:[
    ...(P.mode===0?[{val:isoAr(L,`λ = ${P.nm.toFixed(0)} nm`),minus:()=>syncKnob(kit,'nm',woClamp(Math.round(P.nm-20),400,700)),plus:()=>syncKnob(kit,'nm',woClamp(Math.round(P.nm+20),400,700))}]:[]),
    {val:A?'الغشاء':'Film',choices:[{label:A?'زيت/ماء':'Oil/water',active:P.mode===0,onClick:()=>syncKnob(kit,'mode',0)},{label:A?'صابون':'Soap',active:P.mode===1,onClick:()=>syncKnob(kit,'mode',1)}]}
   ]
  };
  if(id==='film')return {
   title:A?'الغشاء الرقيق (السمك t)':'Thin film (thickness t)',
   desc:A?'تقطع الموجة الثانية مسارًا إضافيًا 2nt داخل الغشاء. أقل سمك مضيء للزيت فوق الماء هو λ ÷ (4n₁).':'The lower ray travels an extra optical path 2nt inside the film. Least bright oil thickness is λ ÷ (4n₁).',
   rows:[
    {val:isoAr(L,`t = ${P.t.toFixed(1)} nm`),minus:()=>syncKnob(kit,'t',woClamp(+(P.t-15).toFixed(1),0,800)),plus:()=>syncKnob(kit,'t',woClamp(+(P.t+15).toFixed(1),0,800))},
    ...(P.mode===0?[{val:isoAr(L,'tₘᵢₙ'),choices:[{label:(P.nm/5.8).toFixed(1)+' nm',onClick:()=>syncKnob(kit,'t',+(P.nm/5.8).toFixed(1))}]}]:[])
   ]
  };
  if(id==='topRef')return {
   title:A?'الانعكاس العلوي (انقلاب طور π)':'Top reflection (180° / π phase flip)',
   desc:A?'عند الانتقال من معامل انكسار أصغر إلى أكبر (هواء → زيت 1.45) ينقلب طور الموجة بمقدار π (180°).':'Reflecting from air into a higher-index film (n = 1.45 or 1.33) flips the wave phase by 180° (π).',
   readonly:isoAr(L,'Δφ₁ = π (180°)')
  };
  if(id==='botRef')return {
   title:A?'الانعكاس السفلي (طور 0)':'Bottom reflection (0° phase shift)',
   desc:A?'عند الانعكاس من معامل أكبر إلى أصغر (زيت 1.45 → ماء 1.33، أو صابون → هواء) لا ينقلب الطور (Δφ = 0).':'Reflecting from higher index into lower index (oil 1.45 → water 1.33, or soap → air) causes 0° phase flip.',
   readonly:P.mode===0?isoAr(L,`Δφ₂ = 0 · tₘᵢₙ = ${(P.nm/5.8).toFixed(1)} nm`):isoAr(L,'Δφ₂ = 0 · n = 1.33')
  };
 }
 if(topic==='single'){
  if(id==='light')return {
   title:A?'مصدر الضوء (λ)':'Light source (wavelength λ)',
   desc:A?'الطول الموجي الأكبر يوسّع الهدب المركزي للحيود (2x₁ = 2λL ÷ w).':'Longer wavelength widens the central diffraction band (2x₁ = 2λL ÷ w).',
   rows:[
    {val:isoAr(L,`λ = ${P.nm} nm`),minus:()=>syncKnob(kit,'nm',woClamp(Math.round(P.nm-20),400,700)),plus:()=>syncKnob(kit,'nm',woClamp(Math.round(P.nm+20),400,700))},
    {val:A?'ليزر':'Preset',choices:[{label:'546 nm',active:Math.abs(P.nm-546)<2,onClick:()=>syncKnob(kit,'nm',546)},{label:'590 nm',active:Math.abs(P.nm-590)<2,onClick:()=>syncKnob(kit,'nm',590)},{label:'632.8',active:Math.abs(P.nm-632.8)<2,onClick:()=>syncKnob(kit,'nm',632.8)}]}
   ]
  };
  if(id==='slit')return {
   title:A?'الشق المفرد (العرض w)':'Single slit (slit width w)',
   desc:A?'كلما ضاق الشق (w أصغر) زاد الحيود واتسع الهدب المضيء المركزي!':'A narrower slit (smaller w) spreads the light wider, making the central band wider!',
   rows:[{val:isoAr(L,`w = ${P.width.toPrecision(3)} mm`),minus:()=>syncKnob(kit,'width',woClamp(+(P.width-.01).toFixed(4),.015,.15)),plus:()=>syncKnob(kit,'width',woClamp(+(P.width+.01).toFixed(4),.015,.15))}]
  };
  if(id==='screen')return {
   title:A?'الشاشة (البعد L)':'Screen (distance L)',
   desc:A?'إبعاد الشاشة (L أكبر) يوسّع الهدب المركزي 2x₁ بنفس النسبة.':'Moving the screen farther (larger L) widens the central band 2x₁ in direct proportion.',
   rows:[{val:isoAr(L,`L = ${P.L.toPrecision(3)} m`),minus:()=>syncKnob(kit,'L',woClamp(+(P.L-.15).toFixed(2),.30,3.0)),plus:()=>syncKnob(kit,'L',woClamp(+(P.L+.15).toFixed(2),.30,3.0))}]
  };
  if(id==='band')return {
   title:A?'الهدب المركزي (2x₁)':'Central band (full width 2x₁)',
   desc:A?'المسافة الكاملة بين أول هدبين مظلمين على جانبي المركز، وتساوي 2λL ÷ w.':'Full width between the first two dark bands on either side of the centre: 2x₁ = 2λL ÷ w.',
   readonly:isoAr(L,`2x₁ = ${(2*P.nm*P.L/(1000*P.width)).toPrecision(P.nm===546||P.nm===632.8?2:3)} mm`)
  };
 }
 if(topic==='grating'){
  const nm=P.mode?P.line:532,th=Math.asin(Math.min(.999,nm/P.pitch));
  if(id==='light')return {
   title:A?'مصدر الضوء':'Light source',
   desc:A?'في وضع DVD يُستخدم ليزر أخضر 532 nm، وفي المطياف يفرّق المحزوز الضوء الأبيض إلى ألوان الطيف.':'DVD mode uses a 532 nm green laser; white-light spectroscope spreads white light into its spectrum.',
   rows:[
    {val:A?'الوضع':'Mode',choices:[{label:'DVD (532)',active:P.mode===0,onClick:()=>syncKnob(kit,'mode',0)},{label:A?'طيف أبيض':'White',active:P.mode===1,onClick:()=>syncKnob(kit,'mode',1)}]},
    ...(P.mode===1?[{val:isoAr(L,`λ = ${P.line} nm`),minus:()=>syncKnob(kit,'line',woClamp(P.line-20,400,700)),plus:()=>syncKnob(kit,'line',woClamp(P.line+20,400,700))}]:[])
   ]
  };
  if(id==='grating')return {
   title:A?'محزوز الحيود / مسارات DVD (d)':'Grating / DVD tracks (spacing d)',
   desc:A?'المسافة d بين الأخاديد أو الخطوط المتجاورة؛ كلما كانت أصغر زادت زاوية الانحراف θ₁.':'Spacing d between neighbouring tracks or grooves — smaller d bends first order to a larger angle θ₁.',
   rows:[
    {val:isoAr(L,`d = ${Number(P.pitch.toPrecision(3))} nm`),minus:()=>syncKnob(kit,'pitch',woClamp(+(P.pitch-50).toFixed(1),720,2000)),plus:()=>syncKnob(kit,'pitch',woClamp(+(P.pitch+50).toFixed(1),720,2000))},
    {val:'DVD',choices:[{label:'741 nm',onClick:()=>syncKnob(kit,'pitch',dvdPitch)}]}
   ]
  };
  if(id==='screen')return {
   title:A?'الجدار / الشاشة (البعد L)':'Wall / screen (distance L)',
   desc:A?'بعد الجدار L عن القرص أو المحزوز؛ تُحسب المسافة x₁ = L tan θ₁.':'Distance L to the wall or screen; first-order spot position is x₁ = L tan θ₁.',
   rows:[{val:isoAr(L,`L = ${P.L.toFixed(2)} m`),minus:()=>syncKnob(kit,'L',woClamp(+(P.L-.15).toFixed(2),.30,3.0)),plus:()=>syncKnob(kit,'L',woClamp(+(P.L+.15).toFixed(2),.30,3.0))}]
  };
  if(id==='order')return {
   title:A?'بقعة الرتبة الأولى (θ₁ و x₁)':'First-order spot (m = 1, θ₁ & x₁)',
   desc:A?'تحقق شرط التداخل البناء λ = d sin θ₁. في الضوء الأبيض ينحرف الأحمر أكثر من البنفسجي.':'Meets constructive interference λ = d sin θ₁. In white light, red bends farther out than violet.',
   readonly:isoAr(L,`θ₁ = ${(th*360/TAU).toFixed(1)}° · x₁ = ${(P.L*Math.tan(th)).toFixed(2)} m`)
  };
 }
 return null;
}

/* ---------- Screen factory ---------- */
let waveLang='en';
const waveKits=window.waveKits={};
const singlePresets=[{nm:546,width:.095,L:.75},{nm:590,width:.0295,L:.600},{nm:632.8,width:2*632.8*1.15/15000,L:1.15},{nm:589,width:.110,L:26*.110*1000/(2*589)}];

function mountTopic(topic,is3d){
 const sid=is3d?(topic+'3d'):topic,host=$('#p-'+sid);
 let kit=null,card=null,board=null,below=null,presetIdx=0;
 const actList=topic==='double'?[{id:'probe',onClick:()=>{syncKnob(kit,'probe',kit.P.probe?0:1);syncUI(kit.state,kit.P,waveLang)}}]
  :topic==='film'?[{id:'mode',onClick:()=>{syncKnob(kit,'mode',kit.P.mode?0:1);syncUI(kit.state,kit.P,waveLang)}}]
  :topic==='single'?[{id:'ex',onClick:()=>{presetIdx=(presetIdx+1)%singlePresets.length;const p=singlePresets[presetIdx];syncKnob(kit,'nm',p.nm);syncKnob(kit,'width',p.width);syncKnob(kit,'L',p.L);syncUI(kit.state,kit.P,waveLang)}}]
  :[{id:'mode',onClick:()=>{syncKnob(kit,'mode',kit.P.mode?0:1);syncKnob(kit,'pitch',kit.P.mode?1600:dvdPitch);syncUI(kit.state,kit.P,waveLang)}}];

 function syncUI(S,P,L){
  const A=ar(L);S.lang=L;
  if(P.mode!==undefined)host.dataset.mode=String(P.mode);
  const ui=ensureCalmPanel(host,{actions:actList});below=ensureBelow(host);if(!ui)return;
  ui.sum.textContent=A?'مزيد من الإعدادات':'More settings';
  ui.calcH.textContent=A?'كيف نحسبها':'How to calculate';
  if(topic==='double'){
   ui.tip.textContent=A?(is3d?'انقر على الليزر أو الشقين أو الشاشة في العرض ثلاثي الأبعاد لتغييرها.':'انقر على الضوء أو الشقين أو الهدب، أو اسحب مقبض الشاشة لتغيير L.'):(is3d?'Tap the laser, slits, or screen in 3D to change them.':'Tap the light, slits or fringe, or drag the screen handle to change L.');
   const b=ui.acts&&ui.acts.querySelector('[data-act="probe"]');
   if(b)b.textContent=P.probe?(A?'اعرض أول هدب مضيء':'Show 1st bright'):(A?'اعرض أول هدب مظلم':'Show 1st dark');
   const x1=(P.nm*P.L/(1000*P.gap)).toFixed(1);
   ui.calcLines.textContent=`x₁ = λL ÷ d = (${P.nm} nm)(${P.L.toFixed(3)} m) ÷ ${P.gap.toFixed(4)} mm = ${x1} mm\nλ = x₁d ÷ L`;
   below.note.textContent=A?'تتراكب موجتا الشقين؛ عند الهدب المضيء الأول (m = 1) تتفق الموجتان في الطور، وعند المظلم تتلاشيان.':'Waves from both slits add: in phase at bright fringes (m = 1), cancelling at dark fringes.';
   below.key.innerHTML=A?'<b>λ</b> الطول الموجي (nm) · <b>d</b> التباعد بين الشقين (mm) · <b>L</b> بعد الشاشة (m) · <b>x₁</b> موضع أول هدب مضيء (mm)':'<b>λ</b> wavelength (nm) · <b>d</b> slit separation (mm) · <b>L</b> screen distance (m) · <b>x₁</b> 1st bright fringe (mm)';
  }else if(topic==='film'){
   ui.tip.textContent=A?(is3d?'انقر على الضوء أو الغشاء أو سطح الانعكاس العلوي أو السفلي في العرض ثلاثي الأبعاد.':'انقر على الضوء أو سطحي الانعكاس، أو اسحب مقبض السمك t.'):(is3d?'Tap the light, film, or top/bottom reflection in 3D to inspect or change them.':'Tap the light or reflections, or drag the thickness handle t.');
   const b=ui.acts&&ui.acts.querySelector('[data-act="mode"]');
   if(b)b.textContent=P.mode?(A?'زيت فوق الماء':'Oil on water'):(A?'غشاء صابوني':'Draining soap');
   ui.calcLines.textContent=P.mode?`Δ = 2nt (n = 1.33)\nBottom thickness t = ${P.t.toFixed(1)} nm`:`Δ = 2n₁t (n₁ = 1.45, n₂ = 1.33)\ntₘᵢₙ = λ ÷ (4n₁) = ${P.nm} ÷ 5.8 = ${(P.nm/5.8).toFixed(1)} nm`;
   below.note.textContent=A?'يقلب السطح العلوي الطور (π) ويبقي السفلي الطور (0)، فيعزّز سمك معيّن لونًا محددًا.':'Top reflection flips phase (π) while bottom reflection preserves it (0), strengthening specific wavelengths.';
   below.key.innerHTML=A?'<b>t</b> سمك الغشاء (nm) · <b>n₁, n₂</b> معاملات الانكسار · <b>λ</b> الطول الموجي · <b>π / 0</b> انقلاب الطور':'<b>t</b> film thickness (nm) · <b>n₁, n₂</b> refractive indices · <b>λ</b> wavelength · <b>π / 0</b> phase shift';
  }else if(topic==='single'){
   ui.tip.textContent=A?(is3d?'انقر على الليزر أو الشق المفرد أو الشاشة في العرض ثلاثي الأبعاد لتغييرها.':'انقر على الضوء أو الشق أو الهدب المركزي، أو اسحب مقبض الشاشة L.'):(is3d?'Tap the laser, single slit, or screen in 3D to change them.':'Tap the light, slit or central band, or drag the screen handle L.');
   const b=ui.acts&&ui.acts.querySelector('[data-act="ex"]');
   if(b)b.textContent=A?'مثال الكتاب التالي':'Next book example';
   const wB=(2*P.nm*P.L/(1000*P.width)).toPrecision(P.nm===546||P.nm===632.8?2:3);
   ui.calcLines.textContent=`2x₁ = 2λL ÷ w = 2(${P.nm} nm)(${P.L.toPrecision(3)} m) ÷ ${P.width.toPrecision(3)} mm = ${wB} mm`;
   below.note.textContent=A?'يمتد الهدب المضيء المركزي بين أول هدبين مظلمين؛ تضييق الشق w يوسّع الهدب المركزي.':'The central bright band spans between the first two dark minima — narrowing slit w makes it wider.';
   below.key.innerHTML=A?'<b>w</b> عرض الشق (mm) · <b>λ</b> الطول الموجي (nm) · <b>L</b> بعد الشاشة (m) · <b>2x₁</b> عرض الهدب المركزي (mm)':'<b>w</b> slit width (mm) · <b>λ</b> wavelength (nm) · <b>L</b> screen distance (m) · <b>2x₁</b> central band width (mm)';
  }else{
   ui.tip.textContent=A?(is3d?'انقر على المصدر أو المحزوز/القرص أو الشاشة أو الرتبة الأولى في العرض ثلاثي الأبعاد.':'انقر على الضوء أو المحزوز أو الرتبة الأولى، أو اسحب مقبض الجدار L.'):(is3d?'Tap the light, DVD/grating, screen or 1st order in 3D to change them.':'Tap the light, grating or 1st order, or drag the screen handle L.');
   const b=ui.acts&&ui.acts.querySelector('[data-act="mode"]');
   if(b)b.textContent=P.mode?(A?'قرص DVD عاكس':'Reflecting DVD'):(A?'طيف الضوء الأبيض':'White spectrum');
   const nm=P.mode?P.line:532,th=Math.asin(Math.min(.999,nm/P.pitch));
   ui.calcLines.textContent=`λ = d sin θ₁  →  θ₁ = ${(th*360/TAU).toFixed(1)}°\nx₁ = L tan θ₁ = ${(P.L*Math.tan(th)).toFixed(2)} m  (d = ${Number(P.pitch.toPrecision(3))} nm)`;
   below.note.textContent=A?'يحيد الضوء عن المحزوز بزاوية تحقق λ = d sin θ₁، فينحرف الأحمر أكثر من البنفسجي.':'A grating bends each wavelength by λ = d sin θ₁ — in white light, red bends farther than violet.';
   below.key.innerHTML=A?'<b>d</b> تباعد الأخاديد (nm) · <b>θ₁</b> زاوية الرتبة الأولى · <b>x₁</b> موضع البقعة (m) · <b>L</b> بعد الجدار (m) · <b>λ</b> الطول الموجي':'<b>d</b> groove spacing (nm) · <b>θ₁</b> 1st-order angle · <b>x₁</b> spot offset (m) · <b>L</b> wall distance (m) · <b>λ</b> wavelength';
  }
  if(card)card.refresh(L);
  if(board)board.place(S.rects,L);
 }

 const mod={
  init:P=>({...fresh(topic,P),maps:instruments()}),
  onParam(key,v,s,P){Object.assign(s,fresh(topic,P));s.maps.stamp=-1;s.travel=s.end;if(P.mode!==undefined)host.dataset.mode=String(P.mode)},
  step,
  readout(s,P,L){if(tab===sid&&waveLang!==L)changeLanguage(L,sid);const r=calmReadings(topic,P,L);syncUI(s,P,L);return r},
  badge(s,P,L){return s.travel>=s.end?tr(L,'Pattern complete','اكتمل النمط'):tr(L,'Building pattern','يتكوّن النمط')},
  draw2d(x,V,C,s,P){drawFlat2D(topic,x,V,C,s,P);if(board)board.place(s.rects,s.lang)},
  three:is3d?stage(topic,(pid,s,P,info)=>{if(!card)return;if(!pid){card.close();return}card.open(pid,info?{x:info.x,y:info.y}:null,false)}):null
 };
 kit=SimKit.mount(host,{
  id:sid,title:tabTitles[sid],lang:waveLang,params:params[topic],beats:is3d?scenes[topic]:[],
  cam:'observer',no3d:!is3d,alt:topicNames[topic],
  ui:{en:{ride:'At the detector'},ar:{ride:'عند الكاشف'}},
  elements:[],module:mod
 });
 kit.state.travel=kit.state.end;
 card=makeCardCtrl(host,(pid,L)=>cardDataFor(topic,kit,pid,L),()=>{kit.state.travel=kit.state.end;syncUI(kit.state,kit.P,waveLang)});
 if(!is3d){
  const parts=topic==='double'?[
   {id:'light',en:'Light source (wavelength λ)',ar:'مصدر الضوء (الطول الموجي λ)'},
   {id:'slits',en:'Double slit (separation d)',ar:'الشق المزدوج (التباعد d)'},
   {id:'screen',en:'Drag or tap screen distance L',ar:'اسحب أو انقر على بعد الشاشة L',drag:true,min:.30,max:3.0,
    onDrag:px=>{const g=kit.state.geo;if(!g)return;syncKnob(kit,'L',woClamp(+(0.30+clip((px-g.fX)/g.fW)*2.70).toFixed(2),.30,3.0))},
    onKey:dir=>syncKnob(kit,'L',woClamp(+(kit.P.L+dir*.10).toFixed(2),.30,3.0))},
   {id:'fringe',en:'Bright and dark fringes (x₁)',ar:'الأهداب المضيئة والمظلمة (x₁)'}
  ]:topic==='film'?[
   {id:'light',en:'Incident light (wavelength λ)',ar:'الضوء الساقط (الطول الموجي λ)'},
   {id:'film',en:'Drag or tap thin film thickness t',ar:'اسحب أو انقر على سمك الغشاء t',drag:true,min:0,max:800,
    onDrag:(px,py)=>{const g=kit.state.geo;if(!g)return;syncKnob(kit,'t',woClamp(+(clip((py-g.fY)/g.fH)*800).toFixed(1),0,800))},
    onKey:dir=>syncKnob(kit,'t',woClamp(+(kit.P.t+dir*15).toFixed(1),0,800))},
   {id:'topRef',en:'Top surface reflection (π flip)',ar:'الانعكاس العلوي (انقلاب π)'},
   {id:'botRef',en:'Bottom surface reflection (0 shift)',ar:'الانعكاس السفلي (طور 0)'}
  ]:topic==='single'?[
   {id:'light',en:'Light source (wavelength λ)',ar:'مصدر الضوء (الطول الموجي λ)'},
   {id:'slit',en:'Single slit (width w)',ar:'الشق المفرد (العرض w)'},
   {id:'screen',en:'Drag or tap screen distance L',ar:'اسحب أو انقر على بعد الشاشة L',drag:true,min:.30,max:3.0,
    onDrag:px=>{const g=kit.state.geo;if(!g)return;syncKnob(kit,'L',woClamp(+(0.30+clip((px-g.fX)/g.fW)*2.70).toFixed(2),.30,3.0))},
    onKey:dir=>syncKnob(kit,'L',woClamp(+(kit.P.L+dir*.10).toFixed(2),.30,3.0))},
   {id:'band',en:'Central diffraction band (2x₁)',ar:'الهدب المركزي للحيود (2x₁)'}
  ]:[
   {id:'light',en:'Light source (DVD 532 nm / White)',ar:'مصدر الضوء (DVD / أبيض)'},
   {id:'grating',en:'Diffraction grating / DVD tracks (d)',ar:'محزوز الحيود / مسارات DVD (d)'},
   {id:'screen',en:'Drag or tap wall distance L',ar:'اسحب أو انقر على بعد الجدار L',drag:true,min:.30,max:3.0,
    onDrag:px=>{const g=kit.state.geo;if(!g)return;syncKnob(kit,'L',woClamp(+(0.30+clip((px-g.fX)/g.fW)*2.70).toFixed(2),.30,3.0))},
    onKey:dir=>syncKnob(kit,'L',woClamp(+(kit.P.L+dir*.10).toFixed(2),.30,3.0))},
   {id:'order',en:'First-order spot (θ₁, x₁)',ar:'بقعة الرتبة الأولى (θ₁ و x₁)'}
  ];
  board=createTapBoard(host,card,parts);
 }
 syncUI(kit.state,kit.P,waveLang);
 return kit;
}

function changeLanguage(L,origin){
 waveLang=L;
 Object.entries(waveKits).forEach(([id,kit])=>{kit.state.lang=L;if(id!==origin)kit.setLang(L)});
 document.documentElement.lang=L;
 const tag=document.querySelector('.tb-tag');if(tag)tag.textContent=tr(L,'Physics · G11','الفيزياء · الصف الحادي عشر');
 const toolLabels={'fs':word('Full screen','ملء الشاشة'),'theme':isDark()?word('Light','فاتح'):word('Dark','داكن')};
 for(const [tool,name] of Object.entries(toolLabels)){const span=document.querySelector('[data-tool="'+tool+'"] span');if(span)span.textContent=name[L]}
 const guide=document.querySelector('.lg-btn .gtxt');if(guide)guide.textContent=tr(L,'Guide','الدليل');
 const nav=document.querySelector('.lg-nav');
 if(nav){
  nav.setAttribute('dir',ar(L)?'rtl':'ltr');
  const reset=nav.querySelector('.btn-reset');if(reset){reset.title=tr(L,'Reset','إعادة الضبط');reset.setAttribute('aria-label',reset.title)}
  nav.querySelectorAll('.ph').forEach(b=>{const key=b.dataset.ph||b.dataset.screen;const t=tabTitles[key];if(t&&b.lastChild?.nodeType===3)b.lastChild.nodeValue=t[L]});
 }
 if(window.LAB&&LAB.screens){LAB.screens.forEach(entry=>{if(tabTitles[entry.id])entry.name=tabTitles[entry.id][L]})}
 const h1=document.querySelector('.topbar h1');if(h1)h1.textContent=tr(L,'Wave Optics: Interference and Diffraction','البصريات الموجية: التداخل والحيود');
 document.querySelectorAll('[data-tab]').forEach(b=>{if(tabTitles[b.dataset.tab])b.textContent=tabTitles[b.dataset.tab][L]});
 const chalIn=document.querySelector('#p-chal .solo-in');if(chalIn)chalIn.dir=ar(L)?'rtl':'ltr';
 renderQuiz();
 if(typeof viewSwitch!=='undefined')viewSwitch.label();
}

const ALL_TOPICS=[
 ['double3d','double',true],['double','double',false],
 ['film3d','film',true],['film','film',false],
 ['single3d','single',true],['single','single',false],
 ['grating3d','grating',true],['grating','grating',false]
];
function drawAll(){
 if(!C.ink)readColors();
 ALL_TOPICS.forEach(([sid,topic,is3d])=>{
  if(tab===sid&&!waveKits[sid])waveKits[sid]=mountTopic(topic,is3d);
  if(waveKits[sid])waveKits[sid].setActive(tab===sid);
 });
}
window.__woScreen=function(){
 drawAll();
 if(typeof viewSwitch!=='undefined')viewSwitch.mount();
 requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
 setTimeout(()=>window.dispatchEvent(new Event('resize')),160);
};

/* ---------- Challenge (12 GEN questions — preserved verbatim) ---------- */
const quiz=(en,arTxt,options,exEn,exAr)=>()=>[tr(waveLang,en,arTxt),options.map(o=>typeof o==='string'?o:o[waveLang]),0,tr(waveLang,exEn,exAr)];
const GEN=[
 quiz("Find λ for x₁ = 21.1 mm, d = 0.0190 mm and L = 0.600 m.", "احسب λ عندما x₁ = 21.1 mm و d = 0.0190 mm و L = 0.600 m.", ["668 nm","334 nm","1336 nm","668 μm"], "λ = x₁d/L = 668 nm.", "λ = x₁d/L = 668 nm."),
 quiz("At the same slits and distance, x₁ is now 13.2 mm. Find λ.", "أصبح x₁ = 13.2 mm عند الشقين والبعد نفسيهما. احسب λ.", ["418 nm","668 nm","209 nm","836 nm"], "λ = 13.2 × 0.0190 / 600 mm ≈ 418 nm.", "λ = 13.2 × 0.0190 / 600 mm ≈ 418 nm."),
 quiz("What is the path difference at the first bright fringe?", "ما فرق المسار عند أول هدب مضيء بعد المركز؟", ["λ","λ/2","0","λ/4"], "Δ = mλ, m = 1.", "Δ = mλ, m = 1."),
 quiz("Find the least oil thickness for bright 555 nm reflection (n = 1.45).", "احسب أقل سمك لزيت معامله 1.45 يعزز انعكاس ضوء 555 nm.", ["95.7 nm","191 nm","139 nm","383 nm"], "t = 555/(4 × 1.45) nm.", "t = 555/(4 × 1.45) nm."),
 quiz("How far does the phase turn at the air–oil reflection?", "ما مقدار تغير الطور عند انعكاس الضوء عن الزيت من جهة الهواء؟", ["180°","0°","90°","45°"], "n₂ > n₁ ⇒ Δφ = π.", "n₂ > n₁ ⇒ Δφ = π."),
 quiz("How much phase inversion occurs at oil–water reflection?", "ما مقدار انقلاب الطور عند انعكاس الضوء القادم من الزيت عن سطح الماء؟", ["0°","90°","180°","270°"], "1.33 < 1.45 ⇒ Δφ = 0.", "1.33 < 1.45 ⇒ Δφ = 0."),
 quiz("Find the full green band width for 546 nm, 0.095 mm and 75 cm.", "احسب العرض الكامل للهدب الأخضر عند 546 nm و 0.095 mm و 75 cm.", ["8.6 mm","4.3 mm","17.2 mm","0.86 mm"], "2x₁ = 2λL/w ≈ 8.6 mm.", "2x₁ = 2λL/w ≈ 8.6 mm."),
 quiz("A 24.0 mm central band forms at 60.0 cm with w = 0.0295 mm. Find λ.", "يتكوّن هدب عرضه 24.0 mm على بعد 60.0 cm من شق عرضه 0.0295 mm. احسب λ.", ["590 nm","295 nm","1180 nm","59 nm"], "λ = (2x₁)w/(2L) = 590 nm.", "λ = (2x₁)w/(2L) = 590 nm."),
 quiz("Find the slit width for a 15 mm band, 632.8 nm and 1.15 m.", "احسب عرض الشق لهدب عرضه 15 mm عند 632.8 nm وعلى بعد 1.15 m.", ["0.097 mm","0.049 mm","0.19 mm","97 mm"], "w = 2λL/(2x₁) ≈ 0.097 mm.", "w = 2λL/(2x₁) ≈ 0.097 mm."),
 quiz("Find L for a 26.0 mm band at 589 nm through a 0.110 mm slit.", "احسب L لهدب عرضه 26.0 mm عند 589 nm وشق عرضه 0.110 mm.", ["2.43 m","4.86 m","1.21 m","0.243 m"], "L = (2x₁)w/(2λ) ≈ 2.43 m.", "L = (2x₁)w/(2λ) ≈ 2.43 m."),
 quiz("DVD: x₁ = 1.29 m, L = 1.25 m. What is θ₁?", "للقرص x₁ = 1.29 m و L = 1.25 m. ما θ₁؟", ["45.9°","44.1°","1.03°","90°"], "θ₁ = tan⁻¹(1.29/1.25) ≈ 45.9°.", "θ₁ = tan⁻¹(1.29/1.25) ≈ 45.9°."),
 quiz("Find the track spacing for 532 nm reflected at 45.9° in first order.", "احسب تباعد المسارات عند انعكاس 532 nm بزاوية 45.9° في الرتبة الأولى.", ["741 nm","382 nm","532 nm","1064 nm"], "d = 532/sin(45.9°) ≈ 741 nm.", "d = 532/sin(45.9°) ≈ 741 nm.")
];
let question=0,order=[],chosen=null,pointsScored=0,attempts=0;
function nextQ(){const prev=question;question=(prev+1+Math.floor(Math.random()*(GEN.length-1)))%GEN.length;order=[0,1,2,3];
 for(let i=3;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 chosen=null;renderQuiz();
}
function renderQuiz(){
 const [q,opts,correct,ex]=GEN[question](),L=waveLang;
 $('#quizHeading').textContent=tr(L,'Challenge','التحدي');$('#qNext').textContent=tr(L,'Next question','السؤال التالي');
 $('#quizLang').textContent=tr(L,'العربية','English');$('#score').textContent=tr(L,'Score ','النتيجة ')+pointsScored+' / '+attempts;
 $('#qText').textContent=q;$('#qOpts').replaceChildren(...order.map(i=>{
  const b=document.createElement('button');b.type='button';b.dir='auto';b.textContent=opts[i];if(chosen!==null){b.disabled=true;if(i===correct)b.className='right';else if(i===chosen)b.className='wrong'}
  b.onclick=()=>{chosen=i;attempts++;if(i===correct)pointsScored++;renderQuiz()};return b;
 }));const s=$('#qStatus');s.hidden=chosen===null;s.textContent=(chosen===correct?tr(L,'Correct. ','صحيح. '):tr(L,'Check the result. ','راجع النتيجة. '))+ex;
}
$('#qNext').onclick=nextQ;$('#quizLang').onclick=()=>changeLanguage(ar(waveLang)?'en':'ar','chal');
LAB.reset=()=>{if(tab==='chal'){attempts=pointsScored=0;nextQ()}else waveKits[tab]?.goBeat(0)};
addEventListener('resize',drawAll);readColors();nextQ();themeLabel();drawAll();

/* VIEW SWITCH (Mr Khaled, Dec 19): one page per topic. Each topic shows ONE view at a time, 2D or 3D,
   with a 2D/3D switch on the view and in full screen. The lab still has a screen for each view
   (so old links like #double keep working), but the bar shows one button per topic. */
const viewSwitch=(()=>{
 const to2={double3d:'double',film3d:'film',single3d:'single',grating3d:'grating'};
 const to3={double:'double3d',film:'film3d',single:'single3d',grating:'grating3d'};
 const KEY='waveoptics:view',root=document.documentElement,t=(en,arb)=>tr(waveLang,en,arb);
 let mode='3d';try{mode=localStorage.getItem(KEY)==='2d'?'2d':'3d'}catch(e){}
 const screen=()=>root.dataset.screen||'';
 const save=v=>{mode=v;try{localStorage.setItem(KEY,v)}catch(e){}};
 const isFull=()=>!!(document.fullscreenElement||document.querySelector('.screen.sk-expanded')||root.classList.contains('wo-full'));
 function fireResize(){
  requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
  setTimeout(()=>window.dispatchEvent(new Event('resize')),120);
 }
 function pill(){
  const g=document.createElement('div');g.className='wo-view';g.setAttribute('role','group');
  g.innerHTML='<button type="button" data-view="2d">2D</button><button type="button" data-view="3d">3D</button>';
  g.addEventListener('pointerdown',e=>e.stopPropagation());
  g.addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)go(b.dataset.view)});
  return g;
 }
 function fullButton(){
  const b=document.createElement('button');b.type='button';b.className='wo-full-btn';
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg><span></span>';
  b.addEventListener('pointerdown',e=>e.stopPropagation());
  b.onclick=()=>{if(isFull())leave();else enter2d()};
  return b;
 }
 function stage(){return document.querySelector('.screen.wo-2d:not([hidden]) .play')}
 function enter2d(){
  const st=stage();if(!st)return;
  root.classList.add('wo-full');st.classList.add('wo-full-on');
  if(document.fullscreenEnabled&&st.requestFullscreen)st.requestFullscreen().catch(()=>{});
  label();fireResize();
 }
 async function leave(){
  if(document.fullscreenElement){try{await document.exitFullscreen()}catch(e){}}
  document.querySelectorAll('dialog[open]').forEach(d=>{if(d.querySelector('.screen.sk-expanded'))d.close()});
  root.classList.remove('wo-full');document.querySelectorAll('.wo-full-on').forEach(e=>e.classList.remove('wo-full-on'));
  label();fireResize();
 }
 async function go(v){
  const cur=screen(),base=cur==='intro'?'double3d':cur;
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
  document.querySelectorAll('.wo-view').forEach(g=>{
   g.setAttribute('aria-label',t('View','العرض'));
   g.querySelectorAll('[data-view]').forEach(b=>{
    const on=b.dataset.view===mode;b.setAttribute('aria-pressed',String(on));
    b.title=b.dataset.view==='2d'?t('Flat drawing','رسم مسطّح'):t('3D model','نموذج ثلاثي الأبعاد');
   });
  });
  const full=root.classList.contains('wo-full');
  document.querySelectorAll('.wo-full-btn').forEach(b=>{
   const s=full?t('Exit full screen','الخروج من ملء الشاشة'):t('Full screen','ملء الشاشة');
   const sp=b.querySelector('span');if(sp)sp.textContent=s;
   const path=b.querySelector('path');
   if(path)path.setAttribute('d',full?'M9 4v5H4M15 4v5h5M20 15h-5v5M4 15h5v5':'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5');
   b.setAttribute('aria-label',s);b.title=s;
  });
 }
 function mount(){
  document.querySelectorAll('.screen.wo-3d .scene').forEach(sc=>{if(!sc.querySelector('.wo-view'))sc.append(pill())});
  document.querySelectorAll('.screen.wo-2d .scene').forEach(sc=>{
   if(sc.previousElementSibling?.classList.contains('wo-bar'))return;
   const row=document.createElement('div');row.className='wo-bar';row.append(pill(),fullButton());sc.before(row);
  });
  label();
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('.lg-nav [data-ph],.lg-home [data-ph]');if(!b)return;
  const id=b.dataset.ph,want=mode==='2d'?to2[id]:to3[id];
  if(want&&want!==id){e.preventDefault();e.stopPropagation();document.querySelector('.lg-home')?.remove();location.hash=want}
 },true);
 document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement&&root.classList.contains('wo-full')){
   root.classList.remove('wo-full');document.querySelectorAll('.wo-full-on').forEach(e=>e.classList.remove('wo-full-on'));label();fireResize();
  }
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('wo-full')&&!document.fullscreenElement)leave()});
 new MutationObserver(()=>{mount()}).observe(root,{attributes:true,attributeFilter:['data-screen','lang']});
 return {mount,label};
})();
setTimeout(viewSwitch.mount,0);

/* The part that each slider changes: its tag stands there in the 3D view (sim-kit.js, stage-tags.js).
   'part id' or a place, and where the tag stands: < left, > right, _ below; else above. */
window.TAG_ON={double3d:{nm:'light<',gap:'slits',L:'screen>'},film3d:{nm:'film',t:'topRef>'},single3d:{nm:'light<',width:'slit',L:'screen>'},grating3d:{pitch:'grating>',L:'screen'}};
