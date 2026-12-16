/* OWN NUMBERS */ /* Display sizing follows the optics and momentum labs. Site card 50, module order 17.1. */
const ar=L=>L==='ar', tr=(L,en,ar)=>L==='ar'?ar:en;
function lights(TH,sc){sc.add(new TH.HemisphereLight(0xffffff,0x667766,.8));const dl=new TH.DirectionalLight(0xffffff,.6);dl.position.set(20,50,30);sc.add(dl)}
function sceneEl(){return document.querySelector('#p-'+tab+' .scene')}
function clear(c,f){const e=sceneEl();if(e&&e.closest&&e.closest('.sk-nohud'))return c;const w=e?e.clientWidth:1200,d=Math.hypot(c.pos[0]-c.look[0],c.pos[1]-c.look[1],c.pos[2]-c.look[2]),k=f==null?1:f;
 if(w>=640){const s=d*.24*k;c.pos[0]+=s;c.look[0]+=s}else{const s=d*.1*k;c.pos[1]+=s;c.look[1]+=s}return c}
const word=(en,ar)=>({en,ar});

/* OWN NUMBERS */ // Slider ranges, detector sampling, display magnification and playback settings.
const labNames={double:word('Double slit','الشق المزدوج'),film:word('Thin films','الأغشية الرقيقة'),single:word('Single slit','الشق المفرد'),grating:word('Grating','محزوز الحيود')};
const choices={film:[word('Oil on water','زيت فوق الماء'),word('Draining soap','غشاء صابوني')],grating:[word('Reflecting DVD','قرص DVD عاكس'),word('White spectrum','طيف الضوء الأبيض')]};
const slider=(id,en,ar,min,max,step,value,unit)=>({id,label:word(en,ar),min,max,step,value,fmt:v=>(id==='pitch'?Number(v.toPrecision(3)):id==='L'?v.toPrecision(3):id==='gap'?v.toFixed(4):Number(v.toFixed(4)))+' '+unit});
const mode=id=>({id:'mode',label:labNames[id],min:0,max:1,step:1,value:0,fmt:(v,L)=>choices[id][v][L]});
const wavelength=v=>slider('nm','Wavelength','الطول الموجي',400,700,.1,v,'nm');
const distance=v=>slider('L','Screen distance','بعد الشاشة',.30,3,.001,v,'m');
const probe={id:'probe',label:word('Compare phases','قارن الطورين'),min:0,max:1,step:1,value:0,fmt:(v,L)=>v?tr(L,'First dark fringe','أول هدب مظلم'):tr(L,'First bright fringe','أول هدب مضيء')};
const params={double:[wavelength(668),slider('gap','Slit separation','التباعد بين الشقين',.01,.05,.0001,.019,'mm'),distance(.6),probe],
 film:[mode('film'),wavelength(555),slider('t','Film thickness','سمك الغشاء',0,800,.1,95.7,'nm')],
 single:[wavelength(546),slider('width','Slit width','عرض الشق',.015,.15,.0001,.095,'mm'),distance(.75)],
 grating:[mode('grating'),slider('pitch','Groove / line spacing d','تباعد الأخاديد / الخطوط d',720,2000,.1,741,'nm'),distance(1.25),slider('line','Telescope wavelength','الطول الموجي للمنظار',400,700,1,589,'nm')]};
const scene=(en,ar,caption,arabic,set)=>({label:word(en,ar),caption:word(caption,arabic),set,reset:true,play:true,cam:'observer'});
const dvdPitch=532*Math.hypot(1.29,1.25)/1.29;
const scenes={
 double:[
 scene('Red fringes','الأهداب الحمراء','Measure from the centre to the first maximum. At a bright fringe the waves arrive in phase.','قِس من المركز إلى أول هدب مضيء. تصل الموجتان متفقتين في الطور عند الهدب المضيء.',{nm:668,gap:.019,L:.600,probe:0}),
 scene('Violet fringes','الأهداب البنفسجية','Keep the slits and screen fixed. A shorter wavelength brings the fringes closer. Halfway between bright fringes the waves cancel.','ثبّت الشقين والشاشة. تتقارب الأهداب عند تقليل الطول الموجي، وتتلاشى محصلة الموجتين في منتصف المسافة بين هدبين مضيئين.',{nm:418,gap:.019,L:.600,probe:1})],
 film:[
 scene('Oil on water','زيت على الماء','Look straight down. Reflection at air–oil reverses phase; reflection at oil–water preserves it. Compare the two returning paths.','انظر عموديًا. ينقلب الطور عند الانعكاس عن سطح الزيت العلوي ويبقى كما هو عند الانعكاس عن سطح الماء. قارن المسارين العائدين.',{mode:0,nm:555,t:95.7}),
 scene('Drain a soap film','ترقّق غشاء الصابون','White light illuminates a film. The top drains first. Each thickness strengthens different colours. The slider sets the final bottom thickness.','يضيء ضوء أبيض الغشاء. يترقّق أعلاه أولًا، ويعزّز كل سمك ألوانًا مختلفة. يضبط المنزلق السمك النهائي عند الأسفل.',{mode:1,nm:555,t:600})],
 single:[
 scene('Green band','الهدب الأخضر','Measure between the first two dark bands. This is twice the centre-to-minimum distance.','قِس بين أول هدبين مظلمين على جانبي المركز. هذا العرض ضعف المسافة من المركز إلى الهدب المظلم الأول.',{nm:546,width:.095,L:.75}),
 scene('Yellow wavelength','الطول الموجي الأصفر','A 24.0 mm central band gives the wavelength. Narrow the slit and watch the band widen.','يعطي عرض الهدب المركزي البالغ 24.0 mm الطول الموجي. ضيّق الشق وراقب اتساع الهدب.',{nm:590,width:.0295,L:.600}),
 scene('He–Ne slit','شق ليزر الهيليوم والنيون','The central band is 15 mm wide at 1.15 m. Use both dark edges to find the slit width.','عرض الهدب المركزي 15 mm على بعد 1.15 m. استخدم الحافتين المظلمتين لإيجاد عرض الشق.',{nm:632.8,width:2*632.8*1.15/15000,L:1.15}),
 scene('Find the screen','أوجد بعد الشاشة','The full band is 26.0 mm wide. Use the known slit width and wavelength to find the screen distance.','عرض الهدب الكامل 26.0 mm. استخدم عرض الشق والطول الموجي لإيجاد بعد الشاشة.',{nm:589,width:.110,L:26*.110*1000/(2*589)})],
 grating:[
 scene('Read a DVD','قِس تباعد مسارات القرص','A green beam reflects back toward the wall. Measure 1.29 m from the middle spot to either first order, with the wall 1.25 m away.','ينعكس الضوء الأخضر نحو الجدار. المسافة من البقعة الوسطى إلى كل بقعة من الرتبة الأولى 1.29 m، وبعد الجدار 1.25 m.',{mode:0,pitch:dvdPitch,L:1.25,line:589}),
 scene('White-light spectroscope','مطياف الضوء الأبيض','A collimator sends white light through a transmission grating. The centre stays white. In first order red bends farther than violet.','يرسل مسدّد الضوء حزمة بيضاء متوازية عبر محزوز نفاذ. يبقى المركز أبيض، وينحرف الأحمر أكثر من البنفسجي في الرتبة الأولى.',{mode:1,pitch:1600,L:1.25,line:589})]};
const TAU=2*Math.PI,clip=v=>Math.max(0,Math.min(1,v));
function rgb(n){
 const pts=[[400,111,53,255],[440,80,86,255],[480,44,192,255],[510,45,238,150],[546,133,255,65],[570,241,255,67],[590,255,216,63],[620,255,115,54],[670,255,58,59],[700,213,47,49]];
 const j=pts.findIndex(p=>p[0]>=n),b=pts[Math.max(0,j)],a=pts[Math.max(0,j-1)],t=(n-a[0])/(b[0]-a[0]||1);
 return a.slice(1).map((v,i)=>Math.round(v+(b[i+1]-v)*t));
}
const colour=v=>'rgb('+v.join(',')+')';
const spectrum=Array.from({length:61},(_,i)=>400+5*i);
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
 return {id,pixels,span,L,feed,exposure,drain,travel:0,end:Math.max(...pixels.map(p=>p.arrival))+exposure+drain,lang:waveLang};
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
const soapColours=spectrum.map(n=>({n,c:rgb(n)}));
function readings(id,P){
 if(id==='double')return [['λ',P.nm+' nm'],['d',P.gap.toFixed(4)+' mm'],['L',P.L.toFixed(3)+' m'],['x₁',(P.nm*P.L/(1000*P.gap)).toFixed(1)+' mm']];
 if(id==='single')return [['λ',P.nm+' nm'],['w',P.width.toPrecision(3)+' mm'],['L',P.L.toPrecision(3)+' m'],['2x₁',(2*P.nm*P.L/(1000*P.width)).toPrecision(P.nm===546||P.nm===632.8?2:3)+' mm']];
 if(id==='film')return P.mode?[['n','1.33'],['t ↓',P.t+' nm']]:[['λ',P.nm+' nm'],['n₁ / n₂','1.45 / 1.33'],['t',P.t+' nm'],['tₘᵢₙ',(P.nm/5.8).toFixed(1)+' nm']];
 const nm=P.mode?P.line:532,theta=Math.asin(nm/P.pitch);
 return [['λ',nm+' nm'],['L',P.L.toFixed(2)+' m'],['x₁',(P.L*Math.tan(theta)).toFixed(2)+' m'],['θ₁',(theta*360/TAU).toFixed(1)+'°'],['d',Number(P.pitch.toPrecision(3))+' nm']];
}

/* OWN NUMBERS */ // Stage coordinates and exposure are enlarged for teaching. Physical readouts use SI units.
const font='system-ui,"Segoe UI",Tahoma,sans-serif';
const newCanvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
function instruments(){return {field:newCanvas(720,360),screen:newCanvas(640,240),stamp:-1}}
function trace(ctx,points,c,width=2){
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke();
}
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
  const text=(str,a,b)=>{x.font='600 21px '+font;x.direction=/[ء-ي]/.test(str)?'rtl':'ltr';x.textAlign='center';x.fillStyle='#dcebe5';x.fillText(str,a,b)};
  labels.forEach((a,i)=>text(a[s.lang],85,[85,188,266][i]));
  const inc=P.mode?'#e7f2ff':light, t=s.travel;
  // Parallel normal rays are separated laterally in this cross section for visibility.
  function waveRay(cx,y0,y1,amount,offset,col){
   const pts=[],len=Math.abs(y1-y0),n=Math.ceil(len*clip(amount));
   for(let j=0;j<=n;j++)pts.push([cx+(P.mode?0:7*Math.sin(j*.16-t*15+offset)),y0+Math.sign(y1-y0)*j]);
   trace(x,pts,col,3);
  }
  waveRay(265,22,145,t/s.feed,false,inc);
  waveRay(313,145,22,(t-s.feed)/s.L,Math.PI,inc);
  waveRay(430,22,145,t/s.feed,false,inc);
  waveRay(430,145,210,(t-s.feed)/.07,false,inc);
  waveRay(478,210,145,(t-s.feed-.07)/.07,false,inc);
  waveRay(478,145,22,(t-s.feed-.14)/(s.L-.14),TAU*2*1.45*P.t/P.nm,inc);
  text('π',314,169);text('0',483,240);
 }else{
  const emit=dvd?gate+85:14;
  x.save();x.strokeStyle=gr&&P.mode?'#f7ecce':light;
  if(!dvd){for(let u=emit+phase;u<=emit+(gate-emit)*front;u+=26)trace(x,[[xx(u),119],[xx(u),241]],x.strokeStyle,2)}
  else trace(x,[[xx(emit),180],[xx(emit+(gate-emit)*front),180]],light,3);
  const reach=(s.travel-s.feed)/s.L,spacing=27*(P.nm||532)/546;
  x.beginPath();x.rect(Math.min(xx(gate),xx(receiver)),0,receiver-gate,360);x.clip();
  if(gr){
   const values=P.mode?[410,450,490,532,575,620,680]:[532];
   for(const n of values)for(const sign of [-1,0,1]){
    const target=centre+sign*s.L*Math.tan(Math.asin(n/P.pitch))/s.span*177;
    const fraction=clip((s.travel-s.feed)/Math.hypot(s.L,(target-centre)*s.span/177));
    trace(x,[[xx(gate),centre],[xx(gate+(receiver-gate)*fraction),centre+(target-centre)*fraction]],sign===0&&P.mode?'#fff':colour(rgb(n)),sign===0?2:3);
   }
  }else{
   const slitOffset=s.id==='double'?P.gap/.019*17:0;
   const edge=4+P.width*85;
   const emitters=slitOffset?[centre-slitOffset,centre+slitOffset]:[centre-edge*.8,centre,centre+edge*.8];
   for(const y of emitters){
    const radius=Math.max(0,reach*(receiver-gate));
    for(let r=(s.travel*100)%spacing;r<Math.min(radius,630);r+=spacing){
     x.beginPath();x.arc(gate,y,r,-Math.PI/2,Math.PI/2);x.strokeStyle=light;x.globalAlpha=.65;x.lineWidth=1.8;x.stroke();
    }
   }
   if(s.id==='double'){
    const target=centre+177*P.nm*P.L*1e-6/(P.gap*s.span)*(P.probe?.5:1);
    x.globalAlpha=.68;x.setLineDash([4,6]);
    for(const y of emitters){const f=clip(reach);trace(x,[[gate,y],[gate+(receiver-gate)*f,y+(target-y)*f]],'#fff4ce',1.8)}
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
  // The pointer illuminates a spot on the disc; its reflected orders are spots on the wall.
  const glow=det.createLinearGradient(0,0,0,240);
  for(const [at,alpha] of [[0,0],[.42,0],[.47,.19],[.50,1],[.53,.19],[.58,0],[1,0]])glow.addColorStop(at,'rgba(255,255,255,'+alpha+')');
  det.save();det.globalCompositeOperation='destination-in';det.fillStyle=glow;det.fillRect(0,0,640,240);det.restore();
  det.save();det.globalCompositeOperation='destination-over';det.fillStyle='#060d14';det.fillRect(0,0,640,240);det.restore();
 }
 // Keep a thin detector edge visible on the cutaway after the wave arrives.
 if(!film){x.save();x.translate(xx(receiver),0);x.rotate(Math.PI/2);x.drawImage(m.screen,0,-3,360,6);x.restore()}
}
function detectorHUD(ctx,V,C,s,P,L){
 const m=s.maps;opticalMaps(m,s,P);
 const small=V.w<640,w=small?Math.min(206,V.w*.60):Math.min(286,V.w*.31),h=small?65:141;
 const a=small?10:V.w-w-12,b=small?9:22;
 ctx.save();ctx.fillStyle='#102129ee';ctx.beginPath();ctx.roundRect(a,b,w,h,9);ctx.fill();
 ctx.direction=L==='ar'?'rtl':'ltr';ctx.textAlign=L==='ar'?'right':'left';ctx.font='600 14px '+font;ctx.fillStyle='#e1f2ec';
 ctx.fillText(tr(L,'Detector','الكاشف'),L==='ar'?a+w-9:a+9,b+18);
 ctx.drawImage(m.screen,a+9,b+25,w-18,small?27:43);
 if(s.id==='double'){
  const u=P.nm*P.L*1e-6/(P.gap*s.span)*(P.probe?.5:1),pos=a+9+(1+u)*(w-18)/2;
  ctx.fillStyle='#fff2bc';ctx.beginPath();ctx.moveTo(pos,b+29);ctx.lineTo(pos-4,b+23);ctx.lineTo(pos+4,b+23);ctx.fill();
 }
 if(!small){
  const values=readings(s.id,P),r=values.at(-1);ctx.direction='ltr';ctx.textAlign='left';ctx.font='600 17px '+font;ctx.fillText(r[0]+' = '+r[1],a+10,b+116);
  if(s.id==='double'){ctx.font='14px '+font;ctx.textAlign='right';ctx.fillText(P.probe?'Δφ = π':'Δφ = 2π',a+w-10,b+116);ctx.textAlign='left'}
  if(s.id!=='film'){ctx.beginPath();s.pixels.forEach((p,i)=>{const x=a+9+i*(w-18)/320,y=b+94-20*clip((s.travel-p.arrival)/s.exposure)*p.amp;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.strokeStyle='#83ccd1';ctx.lineWidth=1.4;ctx.stroke();
   const scale=s.id==='grating'?s.span.toFixed(2)+' m':(1000*s.span).toFixed(0)+' mm';
   ctx.font='12px '+font;ctx.fillText('−'+scale,a+9,b+133);ctx.textAlign='center';ctx.fillText('0',a+w/2,b+133);ctx.textAlign='right';ctx.fillText('+'+scale,a+w-9,b+133)}
 }
 ctx.restore();
}
function stage(id){
 let meshes=[],textures=[],board,sensor,fieldTex,screenTex,source,slot,disk,opticGroup,gratingParts,telescope,last;
 function free(){meshes.forEach(m=>{m.geometry.dispose();m.material.dispose()});textures.forEach(t=>t.dispose());meshes=[];textures=[]}
 function build(T,sc,s){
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
  source=box(-3.47,.26,0,.49,.46,.62,0x467783);const barrel=cyl(-3.19,.26,0,.16,.26,0x172a33);barrel.rotation.z=Math.PI/2;
  source.userData.barrel=barrel;
  // Sculta laser: the old box and barrel keep their places and motion but draw nothing once the model loads.
  const laser=source;ModelKit.mount(T,'laser',()=>meshes.includes(laser),parts=>{laser.geometry.dispose();laser.geometry=new T.BufferGeometry();barrel.geometry.dispose();barrel.geometry=new T.BufferGeometry();Object.values(parts).forEach(p=>laser.add(p))});
  slot=[];for(let i=0;i<3;i++)slot.push(box(-1.72,.39,0,.075,.78,.8,0x839596));
  disk=mesh(new T.RingGeometry(.12,.88,80),0,1.72,.92,0,new T.MeshStandardMaterial({color:0xabc9dc,side:T.DoubleSide,metalness:.64,roughness:.27}));disk.rotation.y=-Math.PI/2;
  opticGroup=[];for(const face of [1.70,1.74])for(const r of [.18,.41,.62,.81]){const ring=mesh(new T.TorusGeometry(r,.006,5,64),0xb2cbd4,face,.92,0);ring.rotation.y=Math.PI/2;opticGroup.push(ring)}
  gratingParts=[];
  if(id==='grating'){
   telescope=cyl(0,.35,0,.14,1.05,0x56848b);gratingParts.push(telescope);
   for(let i=-9;i<=9;i++)gratingParts.push(box(-1.72,.49,i*.095,.018,.88,.012,0xadd2d4));
   gratingParts.push(box(-1.72,.94,0,.12,.09,1.91,0x708c95));
   const tube=cyl(-2.7,.36,0,.24,.83,0x486571);tube.rotation.z=Math.PI/2;gratingParts.push(tube);
   const lens=cyl(-2.27,.36,0,.215,.04,0x9fd4de);lens.rotation.z=Math.PI/2;gratingParts.push(lens);
   // Sculta telescope and collimator, in the same tubes' local frames.
   const scope=telescope;ModelKit.mount(T,'spectrometer',()=>meshes.includes(scope),parts=>{for(const m of [scope,tube]){m.geometry.dispose();m.geometry=new T.BufferGeometry()}
    ['telescope','hood','eyepiece','rings','rings2'].forEach(n=>parts[n]&&scope.add(parts[n]));['collimator','colends','slitcap'].forEach(n=>parts[n]&&tube.add(parts[n]))});
  }
  sensor.userData.frame=box(3.34,.69,0,.08,1.20,3.33,0x64818a);
  // Sculta detector frame with feet; the screen picture stays the lab's own.
  const frame=sensor.userData.frame;ModelKit.mount(T,'detector-screen',()=>meshes.includes(frame),parts=>{frame.geometry.dispose();frame.geometry=new T.BufferGeometry();Object.values(parts).forEach(p=>frame.add(p));frame.userData.feet=parts.feet;last=null});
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
   const dz=1.6*s.L*Math.tan(Math.asin(P.line/P.pitch))/s.span;
   const direction=new T.Vector3(5.05,0,dz).normalize();
   telescope.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction);
   telescope.position.set(-1.72+2*direction.x,.33,2*direction.z);
  }
  source.visible=source.userData.barrel.visible=!film;
  source.position.x=dvd?.85:-3.47;source.userData.barrel.position.x=source.position.x+.28;
  const gap=id==='double'?P.gap/.019*.155:0,half=id==='single'?P.width*.6+.011:.022;
  const spans=id==='double'?[[-1.35,-gap-half],[-gap+half,gap-half],[gap+half,1.35]]:[[-1.35,-half],[half,1.35]];
  slot.forEach((o,i)=>{o.visible=!film&&id!=='grating'&&i<spans.length;if(!o.visible)return;const [a,b]=spans[i];o.position.z=(a+b)/2;o.scale.z=(b-a)/.8});
 }
 function camera(z,P){const e=sceneEl(),aspect=e?e.clientWidth/Math.max(1,e.clientHeight):1.4,scale=Math.max(1,1.25/aspect)*z;
  return clear({pos:[(id==='grating'&&!P.mode?3.8:-3.8)*scale,5.8*scale,6.5*scale],look:[0,.15,0]},.6)}
 return {build,update,observer:(s,P)=>camera(1.05,P),zoom:(s,P)=>camera(.82,P),ride:(s,P)=>id==='film'?clear({pos:[0,1.1,2.4],look:[0,1,-1.6]},.28):clear({pos:[id==='grating'&&!P.mode?.2:-.2,1.03,.08],look:[id==='grating'&&!P.mode?-3.34:3.33,.70,0]},.14)};
}

let waveLang='en';
const waveKits=window.waveKits={};
const notes={double:word('Wavefronts are enlarged. Measure x₁ from the central maximum to the next maximum.','كُبّرت جبهات الموجات. قِس x₁ من الهدب المضيء المركزي إلى الهدب المضيء التالي.'),film:word('At normal incidence the extra optical path is 2nt. The separated ray paths are a diagram. Upper reflection adds half a cycle.','عند السقوط العمودي يكون فرق المسار البصري 2nt. فُصل المساران في الرسم للتوضيح. يضيف الانعكاس العلوي نصف دورة.'),single:word('The central maximum extends to the first minimum on each side. Outer maxima are much dimmer.','تمتد الحزمة المركزية إلى أول حد أدنى من كل جانب. الحزم الجانبية أخفت بكثير.'),grating:word('Compare the central spot with first order. Measure θ from the normal. The spectroscope shows the zero and first orders.','قارن البقعة المركزية بالرتبة الأولى. قِس θ من العمود المقام. يعرض المطياف الرتبتين صفر وواحد.')};
const equation={double:'λ = x₁d/L',film:'Δ = 2nt',single:'2x₁ = 2λL/w',grating:'λ = d sin θ₁'};
const specs=Object.fromEntries(Object.keys(labNames).map(id=>[id,{
 id,title:labNames[id],lang:waveLang,params:params[id],beats:scenes[id],cam:'observer',alt:labNames[id],
 ui:{en:{ride:'At the detector'},ar:{ride:'عند الكاشف'}},
 elements:[{id:'measure',label:word('Measure','قِس'),note:notes[id]}],
 module:{init:P=>({...fresh(id,P),maps:instruments()}),onParam(key,v,s,P){Object.assign(s,fresh(id,P));s.maps.stamp=-1;if(P.mode!==undefined)document.getElementById('p-'+id).dataset.mode=P.mode},step,
 readout(s,P,L){if(tab===id&&waveLang!==L)changeLanguage(L,id);return readings(id,P)},
 badge(s,P,L){return s.travel>=s.end?tr(L,'Pattern complete','اكتمل النمط'):s.travel<s.pixels[160].arrival?tr(L,'Light travelling','الضوء ينتشر'):tr(L,'Building pattern','يتكوّن النمط')},
 hud:detectorHUD,draw2d(x,V,C,s,P){opticalMaps(s.maps,s,P);x.fillStyle='#12252d';x.fillRect(0,0,V.w,V.h);
 const w=V.w>=640?V.w*.66:V.w,h=Math.min(w*.5,V.h*.67);x.drawImage(s.maps.field,0,(V.h-h)*.65,w,h);
 x.direction='ltr';x.textAlign='left';x.fillStyle='#e7f3ef';x.font='15px '+font;x.fillText(equation[id],14,V.h-27)},three:stage(id)}
}]));

function changeLanguage(L,origin){
 waveLang=L;
 Object.entries(waveKits).forEach(([id,kit])=>{kit.state.lang=L;if(id!==origin)kit.setLang(L)});
 for(const spec of Object.values(specs))spec.lang=L;
 document.documentElement.lang=L;
 document.querySelector('.tb-tag').textContent=tr(L,'Physics · G11','الفيزياء · الصف الحادي عشر');
 const toolLabels={'fs':word('Full screen','ملء الشاشة'),'theme':isDark()?word('Light','فاتح'):word('Dark','داكن')};
 for(const [tool,name] of Object.entries(toolLabels)){const span=document.querySelector('[data-tool="'+tool+'"] span');if(span)span.textContent=name[L]}
 const guide=document.querySelector('.lg-btn .gtxt');if(guide)guide.textContent=tr(L,'Guide','الدليل');
 const reset=document.querySelector('.lg-nav .btn-reset');if(reset){reset.title=tr(L,'Reset','إعادة الضبط');reset.setAttribute('aria-label',reset.title)}
 const titles={home:word('Home','الرئيسية'),intro:word('Intro','مقدمة'),...labNames,chal:word('Challenge','التحدي')};
 document.querySelector('.topbar h1').textContent=tr(L,'Wave Optics: Interference and Diffraction','البصريات الموجية: التداخل والحيود');
 document.querySelectorAll('[data-tab]').forEach(b=>{if(titles[b.dataset.tab])b.textContent=titles[b.dataset.tab][L]});
 document.querySelectorAll('.lg-nav .ph').forEach(b=>{const key=b.dataset.screen||b.dataset.ph;const t=titles[key];if(t&&b.lastChild?.nodeType===3)b.lastChild.nodeValue=t[L]});
 document.querySelector('#p-chal .solo-in').dir=ar(L)?'rtl':'ltr';renderQuiz();
}
function drawAll(){if(!C.ink)readColors();
 for(const [id,spec] of Object.entries(specs)){
  if(tab===id&&!waveKits[id]){
   const host=$('#p-'+id);waveKits[id]=SimKit.mount(host,spec);
  }
  if(waveKits[id])waveKits[id].setActive(tab===id);
 }
}

/* OWN NUMBERS */ // Distractors represent a missed unit conversion, an inverted ratio or the wrong force.
const quiz=(en,ar,options,exEn,exAr)=>()=>[tr(waveLang,en,ar),options.map(o=>typeof o==='string'?o:o[waveLang]),0,tr(waveLang,exEn,exAr)];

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
