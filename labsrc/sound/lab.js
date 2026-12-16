/* =========================================================
   SOUND: DOPPLER AND AIR COLUMNS (Inspire Physics G11, Module 14)
   1. Speed of sound: pulse race + bar chart across the 7 book speeds:
      Air 0 °C (331 m/s), Air 20 °C (343 m/s), Helium (965 m/s), Water (1497 m/s),
      Seawater (1535 m/s), Copper (4760 m/s), Iron (4994 m/s). No ungiven temperature formula.
   2. Doppler: fd = fs(v − vd)/(v − vs), positive direction from source to detector.
      Book Example 1: 523 Hz guitar toward listener at 24.6 m/s in 20 °C air (343 m/s)
      → formula gives fd ≈ 563 Hz (563.4 Hz; book prints 564 Hz). Live 0.3 s listener beep + Play fs / Play fd (0.8 s).
   3. Air columns: closed pipe (λ/4, 3λ/4, 5λ/4 — odd harmonics only) and open pipe (λ/2, λ, 3λ/2 — all harmonics)
      side by side with displacement nodes (N) & antinodes (A). Features 0.39 m open pipe (λ = 0.78 m). Play harmonic (1.5 s).
   4. Resonance tube: lower water under a 392 Hz tuning fork (Book Example 2: loud at 21.0 cm and 65.3 cm,
      gap ΔL = 44.3 cm = λ/2 → λ = 0.886 m, v = fλ ≈ 347 m/s). Strike fork (1.5 s, louder near resonance).
   5. Challenge: 10 randomized GEN questions (EN + AR) with real student-mistake distractors.
   ========================================================= */
const TAU=2*Math.PI, ar=L=>L==='ar', tr=(L,e,a)=>L==='ar'?a:e;
const REDUCED=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const LRI=s=>'\u2066'+String(s).replace(/ /g,'\u00a0')+'\u2069';
const qn=(n,d=2)=>(Math.abs(n)<.5*10**-d?0:n).toFixed(d).replace('-','−'), nf=(v,d)=>qn(v,d==null?2:d);
const sgn=(v,d=1)=>{const z=Math.abs(v)<.5*10**-d?0:v;return (z>0?'+':'')+z.toFixed(d).replace('-','−')};
function alpha2(c,a){const s=(c||'#888').trim().replace('#','');if(!/^[0-9a-f]{6}$/i.test(s))return c;const n=parseInt(s,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
function sciN(v,sf){if(v===0)return '0';const a=Math.abs(v),neg=v<0?'−':'';if(a>=.01&&a<1e4)return neg+(+a.toPrecision(sf||3)).toString();return neg+a.toExponential((sf||3)-1)}

/* ---------- safe tone helper (uses ONLY sim-kit snd.blip, 150–2000 Hz, vol <= 0.05) ---------- */
const clampF=f=>Math.max(150,Math.min(2000,f)), clampV=v=>Math.max(.002,Math.min(.05,v));
function playTone(sndRef,freq,sec,vol){
 if(sndRef&&sndRef.on){sndRef.blip(clampF(freq),sec,clampV(vol));return true}
 return false;
}

/* ---------- shared 2D / HUD / 3D helpers ---------- */
function boxes(V,n){if(V.w>=640){const top=30,W=Math.min(340,V.w*.37),h=Math.min(n===1?275:152,(V.h-top-12-(n-1)*8)/n);return Array.from({length:n},(_,i)=>({x:V.w-W-12,y:top+i*(h+8),w:W,h}))}
 const top=26,w=(V.w-20-(n-1)*6)/n;return Array.from({length:n},(_,i)=>({x:10+i*(w+6),y:top,w,h:Math.min(86,V.h*.28)}))}
function col2(V){if(V.w<640)return boxes(V,2);const W=Math.min(340,V.w*.37),av=V.h-30-12-8,h1=Math.min(236,av*.57),h2=Math.min(174,av-h1);return [{x:V.w-W-12,y:30,w:W,h:h1},{x:V.w-W-12,y:30+h1+8,w:W,h:h2}]}
function panel(x,B,C,hi,title,arf){x.globalAlpha=.93;x.fillStyle=C.surface||'#fff';x.strokeStyle=hi?C.accent:C.line;x.lineWidth=hi?2.5:1;x.beginPath();x.roundRect?x.roundRect(B.x,B.y,B.w,B.h,8):x.rect(B.x,B.y,B.w,B.h);x.fill();x.stroke();x.globalAlpha=1;
 x.save();x.direction=arf?'rtl':'ltr';x.fillStyle=C.ink;const ff=arf?'system-ui':'"IBM Plex Mono",monospace';let tfs=B.w<200?10:12;
 x.font='700 '+tfs+'px '+ff;while(tfs>8&&x.measureText(title.replace(/[\u2066-\u2069]/g,'')).width>B.w-14){tfs-=.5;x.font='700 '+tfs+'px '+ff}
 x.textAlign=arf?'right':'left';x.fillText(title,arf?B.x+B.w-7:B.x+7,B.y+14);x.restore()}
function arrow(x,x0,y0,x1,y1,c,w){if(Math.hypot(x1-x0,y1-y0)<2)return;const a=Math.atan2(y1-y0,x1-x0);x.strokeStyle=c;x.fillStyle=c;x.lineWidth=w||2.5;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();x.beginPath();x.moveTo(x1,y1);x.lineTo(x1-8*Math.cos(a-.45),y1-8*Math.sin(a-.45));x.lineTo(x1-8*Math.cos(a+.45),y1-8*Math.sin(a+.45));x.fill()}
function eqBox(x,V,C,title,rows,A,hi){
 const wide=V.w>=640,fs=wide?12:10,lh=fs+5,W3=wide?Math.min(340,V.w*.37):0;
 const w=wide?Math.min(510,Math.max(265,V.w-W3-28)):V.w-16;
 const h=rows.length*lh+(wide?26:21),bx=8,by=V.h-h-(wide?32:34);
 panel(x,{x:bx,y:by,w,h},C,hi,title,A);
 rows.forEach((r,i)=>{
  const yy=by+(wide?24:20)+lh*(i+.65);let rfs=r.sm?Math.max(9.5,fs-1):fs;
  const col=r.k===2?(C.brass||'#B8913A'):r.k===1?(C.a||'#2F6FD0'):r.k===3?C.muted:C.ink;
  const plain=r.t.replace(/[\u2066-\u2069]/g,'');
  x.save();x.fillStyle=col;
  if(r.ar){
   x.direction='rtl';x.textAlign='right';x.font='600 '+rfs+'px system-ui';
   while(rfs>8.5&&x.measureText(plain).width>w-20){rfs-=.5;x.font='600 '+rfs+'px system-ui'}
   x.fillText(r.t,bx+w-10,yy);
  }else{
   const wt=r.k===2?'700 ':'600 ';x.direction='ltr';x.textAlign='left';x.font=wt+rfs+'px "IBM Plex Mono",monospace';
   while(rfs>8.5&&x.measureText(plain).width>w-20){rfs-=.5;x.font=wt+rfs+'px "IBM Plex Mono",monospace'}
   x.fillText(r.t,bx+10,yy);
  }
  x.restore();
 });
}
function drawHintPill(x,V,C,A,txt){
 x.save();const fs=V.w<640?10.5:11.5;x.font='700 '+fs+'px '+(A?'system-ui':'var(--body,system-ui)');
 const pw=Math.min(V.w-24,x.measureText(txt.replace(/[\u2066-\u2069]/g,'')).width+24),ph=26,px=10,py=34;
 x.fillStyle=C.surface||'#fff';x.strokeStyle=C.accent||'#0A6A88';x.lineWidth=1.8;
 x.beginPath();x.roundRect?x.roundRect(px,py,pw,ph,13):x.rect(px,py,pw,ph);x.fill();x.stroke();
 x.fillStyle=C.ink;x.direction=A?'rtl':'ltr';x.textAlign='center';x.textBaseline='middle';
 x.fillText(txt,px+pw/2,py+ph/2);x.restore();
}
function label3(TH,text,col,h){const c=document.createElement('canvas');c.width=256;c.height=96;const m=new TH.Sprite(new TH.SpriteMaterial({map:new TH.CanvasTexture(c),transparent:true,depthWrite:false}));m.userData.cv=c;m.scale.set(h*2.67,h,1);relabel(m,text,col);return m}
function relabel(m,text,col,bg){if(m.userData.txt===text+col+bg)return;m.userData.txt=text+col+bg;const c=m.userData.cv,x=c.getContext('2d');x.clearRect(0,0,256,96);
 const hasAr=/[\u0600-\u06FF]/.test(text),plain=text.replace(/[\u2066-\u2069]/g,''),ff=hasAr?'system-ui':'"IBM Plex Mono",monospace';
 if(bg){x.fillStyle=bg;x.beginPath();x.roundRect?x.roundRect(4,8,248,80,14):x.rect(4,8,248,80);x.fill()}
 x.save();x.direction=hasAr?'rtl':'ltr';let fs=plain.length>12?30:plain.length>9?38:plain.length>6?46:54;
 x.font='700 '+fs+'px '+ff;while(fs>18&&x.measureText(plain).width>232){fs-=2;x.font='700 '+fs+'px '+ff}
 x.textAlign='center';x.textBaseline='middle';
 if(!bg){x.lineWidth=9;x.lineJoin='round';x.strokeStyle='rgba(255,255,255,.85)';x.strokeText(text,128,50)}x.fillStyle=col;x.fillText(text,128,50);x.restore();m.material.map.needsUpdate=true}
function lights(TH,sc){sc.add(new TH.HemisphereLight(0xffffff,0x556670,.88));const dl=new TH.DirectionalLight(0xffffff,.62);dl.position.set(14,26,20);sc.add(dl)}
function dashLine(TH,col,n){const g=new TH.BufferGeometry();g.setAttribute('position',new TH.BufferAttribute(new Float32Array(n*3),3));const l=new TH.Line(g,new TH.LineBasicMaterial({color:col,transparent:true,opacity:.88}));l.frustumCulled=false;return l}
function setLine(l,pts){const a=l.geometry.attributes.position;pts.forEach((p,i)=>a.setXYZ(i,p[0],p[1],p[2]));a.needsUpdate=true;l.geometry.setDrawRange(0,pts.length)}
function sceneEl(){const k={speed:'__snSpeed',doppler:'__snDoppler',pipes:'__snPipes',tube:'__snTube'}[tab];return window[k]&&window[k].el}
function clear(c,f){const e=sceneEl();if(e&&e.closest&&e.closest('.sk-nohud'))return c;const w=e?e.clientWidth:1200,d=Math.hypot(c.pos[0]-c.look[0],c.pos[1]-c.look[1],c.pos[2]-c.look[2]),k=f==null?1:f;
 if(w>=640){const s=d*.23*k;c.pos[0]+=s;c.look[0]+=s}else{const s=d*.10*k;c.pos[1]+=s;c.look[1]+=s}return c}

/* ======================= TAB 1: SPEED OF SOUND ======================= */
/* Book speed of sound table ONLY (no ungiven temperature formula!):
   Air (0 °C): 331 m/s · Air (20 °C): 343 m/s · Helium: 965 m/s · Water: 1497 m/s
   Seawater: 1535 m/s · Copper: 4760 m/s · Iron: 4994 m/s */
const BOOK_TABLE=[
 {id:'air0', v:331,  hex:0x38bdf8, col:'#0284c7', en:'Air (0 °C)',  ar:'هواء ('+LRI('0 °C')+')'},
 {id:'air20',v:343,  hex:0x0284c7, col:'#0369a1', en:'Air (20 °C)', ar:'هواء ('+LRI('20 °C')+')'},
 {id:'he',   v:965,  hex:0x8b5cf6, col:'#7c3aed', en:'Helium',      ar:'هيليوم'},
 {id:'h2o',  v:1497, hex:0x0d9488, col:'#0d9488', en:'Water',       ar:'ماء'},
 {id:'sea',  v:1535, hex:0x16a34a, col:'#15803d', en:'Seawater',    ar:'ماء البحر'},
 {id:'cu',   v:4760, hex:0xd97706, col:'#b45309', en:'Copper',      ar:'نحاس'},
 {id:'fe',   v:4994, hex:0x64748b, col:'#475569', en:'Iron',        ar:'حديد'}
];
function raceLanes(P){
 const air=P.airT===0?BOOK_TABLE[0]:BOOK_TABLE[1];
 const altAir=P.airT===0?BOOK_TABLE[1]:BOOK_TABLE[0];
 return {air,altAir,lanes:[air,BOOK_TABLE[2],BOOK_TABLE[3],BOOK_TABLE[4],BOOK_TABLE[5],BOOK_TABLE[6]]};
}
let spdLang='en',spdSnd=null,spdPulseBtn=null;
function syncSpeedBtns(){
 if(!spdPulseBtn)return;
 const A=spdLang==='ar';
 spdPulseBtn.textContent=A?'أرسل نبضة':'Send pulse';
 spdPulseBtn.setAttribute('lang',A?'ar':'en');
 spdPulseBtn.setAttribute('aria-label',A?'إرسال نبضة صوتية جديدة عبر الأوساط':'Send a new sound pulse across all media');
}
function bindSpeedBtns(){
 const host=$('#p-speed'),trp=host&&host.querySelector('.transport'),kit=window.__snSpeed;
 if(!trp||!kit||kit.__spdBound)return;kit.__spdBound=true;
 spdPulseBtn=document.createElement('button');spdPulseBtn.type='button';spdPulseBtn.className='btn';spdPulseBtn.id='sendPulseBtn';
 spdPulseBtn.onclick=()=>SPD.act('fire',kit.state,kit.P);
 trp.appendChild(spdPulseBtn);syncSpeedBtns();
}
const SPD={
 init(){return {t:0,done:[false,false,false,false,false,false]}},
 onParam(id,v,S){if(id==='airT'||id==='dist'){S.t=0;S.done=[false,false,false,false,false,false]}},
 act(name,S){if(name==='fire'){S.t=0;S.done=[false,false,false,false,false,false]}},
 step(dt,P,S,snd){
  spdSnd=snd;
  const {lanes,air}=raceLanes(P),tMax=P.dist/air.v;
  S.t+=dt*P.slow;
  lanes.forEach((m,i)=>{
   const tf=P.dist/m.v;
   if(!S.done[i]&&S.t>=tf){
    S.done[i]=true;
    if(snd&&snd.on)snd.blip(clampF(320+i*120),.05,.025);
   }
  });
  if(S.t>tMax+.85){S.t=0;S.done=[false,false,false,false,false,false]}
 },
 readout(S,P,L){
  spdLang=L;syncSpeedBtns();
  const A=ar(L),{air}=raceLanes(P);
  return [
   [A?'سرعة الصوت في الهواء':'Air sound speed',air.v+' m/s ('+(P.airT===0?'0 °C':'20 °C')+')'],
   [A?'الهيليوم / الماء':'Helium / Water','965 / 1497 m/s'],
   [A?'ماء البحر':'Seawater','1535 m/s'],
   [A?'النحاس / الحديد':'Copper / Iron','4760 / 4994 m/s'],
   [A?'زمن الحديد ('+LRI(P.dist+' m')+')':'Iron time ('+P.dist+' m)',nf(P.dist/4994,2)+' s'],
   [A?'زمن الهواء ('+LRI(P.dist+' m')+')':'Air time ('+P.dist+' m)',nf(P.dist/air.v,2)+' s']
  ];
 },
 badge(S,P,L){
  spdLang=L;syncSpeedBtns();
  const {air}=raceLanes(P);
  return tr(L,`Air (${P.airT===0?'0':'20'} °C): ${air.v} · Iron: 4994 m/s`,
   'الهواء: '+LRI(air.v+' m/s')+' · الحديد: '+LRI('4994 m/s'));
 },
 hud(x,V,C,S,P,L,hi){
  spdLang=L;const A=ar(L),B=boxes(V,1)[0],mob=V.w<640;
  /* Bar chart of ALL 7 book speeds (2 columns on narrow mobile HUD so all 7 rows stay crisp, 1 column on desktop) */
  panel(x,B,C,hi==='bars',A?'جدول سرعة الصوت (m/s)':'Speed of sound table (m/s)',A);
  const vMax=5200;
  if(mob){
   const cols=2,rows=4,cw=(B.w-18)/cols,topY=B.y+21,rh=(B.h-25)/rows;
   BOOK_TABLE.forEach((m,i)=>{
    const ci=i<4?0:1,ri=i<4?i:i-4,cx0=B.x+8+ci*(cw+4),yy=topY+ri*rh,bh=Math.max(7,rh-3.5),by=yy+(rh-bh)/2;
    const isSelAir=(P.airT===0&&m.id==='air0')||(P.airT===1&&m.id==='air20');
    const isOtherAir=(P.airT===0&&m.id==='air20')||(P.airT===1&&m.id==='air0');
    const lw=64,vw=28,bx0=cx0+lw+3,bw=Math.max(20,cw-lw-vw-8);
    x.save();x.globalAlpha=isOtherAir?.48:1;
    x.fillStyle=isSelAir?(C.accent||'#0A6A88'):C.ink;
    x.direction=A?'rtl':'ltr';x.textAlign='right';
    x.font=(isSelAir?'700 ':'600 ')+'8.5px '+(A?'system-ui':'"IBM Plex Mono",monospace');
    x.fillText(A?m.ar:m.en,cx0+lw,by+bh*.82,lw);
    x.direction='ltr';x.fillStyle=alpha2(C.ink,.08);x.fillRect(bx0,by,bw,bh);
    x.fillStyle=m.col;x.fillRect(bx0,by,Math.max(2,(m.v/vMax)*bw),bh);
    x.fillStyle=C.ink;x.textAlign='left';x.font='700 8.5px "IBM Plex Mono",monospace';
    x.fillText(String(m.v),bx0+bw+3,by+bh*.82);
    x.restore();
   });
  }else{
   const topY=B.y+26,availH=B.h-34,rh=availH/BOOK_TABLE.length;
   const labelW=88,valW=48,bx0=B.x+labelW+6,bwMax=Math.max(30,B.w-labelW-valW-16);
   BOOK_TABLE.forEach((m,i)=>{
    const yy=topY+i*rh,bh=Math.max(6,Math.min(16,rh-4)),by=yy+(rh-bh)/2;
    const isSelAir=(P.airT===0&&m.id==='air0')||(P.airT===1&&m.id==='air20');
    const isOtherAir=(P.airT===0&&m.id==='air20')||(P.airT===1&&m.id==='air0');
    x.save();
    x.globalAlpha=isOtherAir?.48:1;
    x.fillStyle=isSelAir?(C.accent||'#0A6A88'):C.ink;
    x.direction=A?'rtl':'ltr';x.textAlign='right';
    x.font=(isSelAir?'700 ':'600 ')+'10.5px '+(A?'system-ui':'"IBM Plex Mono",monospace');
    x.fillText(A?m.ar:m.en,B.x+labelW,by+bh*.82);
    x.direction='ltr';
    x.fillStyle=alpha2(C.ink,.08);x.fillRect(bx0,by,bwMax,bh);
    const wBar=Math.max(3,(m.v/vMax)*bwMax);
    x.fillStyle=m.col;x.fillRect(bx0,by,wBar,bh);
    if(isSelAir){x.strokeStyle=C.accent||'#0A6A88';x.lineWidth=1.6;x.strokeRect(bx0-.5,by-.5,bwMax+1,bh+1)}
    x.fillStyle=C.ink;x.textAlign='left';x.font='700 10px "IBM Plex Mono",monospace';
    x.fillText(String(m.v),bx0+bwMax+5,by+bh*.82);
    x.restore();
   });
  }
  const {air,altAir}=raceLanes(P);
  eqBox(x,V,C,A?'المسافة والزمن في الأوساط':'Pulse travel time (t = d ÷ v)',[
   A?{t:`الهواء عند ${LRI(P.airT===0?'0 °C':'20 °C')}: ${LRI(air.v+' m/s')} (عند ${LRI(P.airT===0?'20 °C':'0 °C')}: ${LRI(altAir.v+' m/s')})`,ar:true,k:2}
    :{t:`Air (${P.airT===0?'0 °C':'20 °C'}): v = ${air.v} m/s  [at ${P.airT===0?'20 °C':'0 °C'}: ${altAir.v} m/s]`,k:2},
   {t:`d = ${P.dist} m → t_iron = ${nf(P.dist/4994,2)} s · t_water = ${nf(P.dist/1497,2)} s · t_air = ${nf(P.dist/air.v,2)} s`,k:1,sm:true}
  ],A,hi==='air');
 },
 draw2d(x,V,C,S,P,hi){
  const wide=V.w>=640,W3=wide?Math.min(340,V.w*.37):0,{lanes,altAir}=raceLanes(P),A=ar(spdLang);
  const x0=wide?96:76,x1=(wide?V.w-W3-32:V.w-22),tw=Math.max(90,x1-x0);
  const yTop=wide?48:124,yBot=V.h-(wide?108:102),rh=(yBot-yTop)/lanes.length;
  x.save();
  /* Start & Finish lines */
  x.strokeStyle=alpha2(C.ink,.3);x.lineWidth=1.4;x.setLineDash([4,4]);
  x.beginPath();x.moveTo(x0,yTop-8);x.lineTo(x0,yBot);x.moveTo(x0+tw,yTop-8);x.lineTo(x0+tw,yBot);x.stroke();x.setLineDash([]);
  x.fillStyle=C.muted;x.direction='ltr';x.font='700 10px "IBM Plex Mono",monospace';
  x.textAlign='center';x.fillText('0 m',x0,yTop-12);x.fillText(P.dist+' m',x0+tw,yTop-12);
  lanes.forEach((m,i)=>{
   const cy=yTop+rh*(i+.5),th=Math.min(22,rh*.58);
   const frac=Math.min(1,(m.v*S.t)/P.dist),px=x0+frac*tw;
   /* Label */
   x.fillStyle=(i===0&&hi==='air')?(C.accent||'#0A6A88'):C.ink;
   x.direction=A?'rtl':'ltr';x.textAlign='right';
   x.font='700 '+(wide?'11.5':'9.5')+'px '+(A?'system-ui':'"IBM Plex Mono",monospace');
   x.fillText(A?m.ar:m.en,x0-8,cy+4);
   /* Medium bar */
   x.fillStyle=alpha2(m.col,C.dark?.25:.17);
   x.strokeStyle=(i===0&&hi==='air')?(C.accent||'#0A6A88'):alpha2(m.col,.65);
   x.lineWidth=(i===0&&hi==='air')?2.2:1.2;
   x.beginPath();x.roundRect?x.roundRect(x0,cy-th/2,tw,th,6):x.rect(x0,cy-th/2,tw,th);x.fill();x.stroke();
   /* Ghost marker on Air lane showing the OTHER book air temperature */
   if(i===0){
    const gFrac=Math.min(1,(altAir.v*S.t)/P.dist),gx=x0+gFrac*tw;
    x.strokeStyle=alpha2(C.ink,.55);x.lineWidth=1.5;
    x.beginPath();x.arc(gx,cy,th*.36,0,TAU);x.stroke();
   }
   /* Moving compression wave pulse */
   x.fillStyle=m.col;
   x.beginPath();x.arc(px,cy,th*.44,0,TAU);x.fill();
   if(!REDUCED&&frac<1){
    x.strokeStyle=m.col;x.lineWidth=2;
    x.beginPath();x.arc(px,cy,th*.62, -0.9, 0.9);x.stroke();
   }
   /* Speed / arrival badge */
   x.direction='ltr';x.fillStyle=frac>=1?(C.ok||'#1E8A55'):C.muted;
   x.font='700 9.5px "IBM Plex Mono",monospace';x.textAlign='left';
   x.fillText(frac>=1?(nf(P.dist/m.v,2)+' s ✓'):(m.v+' m/s'),x0+6,cy+3.5);
  });
  x.restore();
 },
 three:null
};
const GS={};
SPD.three={fov:()=>44,
 build(TH,sc){
  lights(TH,sc);const g=GS;
  g.floor=new TH.Mesh(new TH.BoxGeometry(8.6,.16,4.8),new TH.MeshStandardMaterial({color:0xe2e8f0,roughness:.86}));
  g.floor.position.set(0,-1.88,0);sc.add(g.floor);
  const postM=new TH.MeshStandardMaterial({color:0x334155,metalness:.5,roughness:.4});
  const startBar=new TH.Mesh(new TH.BoxGeometry(.08,3.2,.22),postM);startBar.position.set(-2.3,.02,0);sc.add(startBar);
  const endBar=new TH.Mesh(new TH.BoxGeometry(.08,3.2,.22),postM);endBar.position.set(2.3,.02,0);sc.add(endBar);
  g.l0=label3(TH,'0 m','#334155',.24);g.l0.position.set(-2.3,1.82,0);sc.add(g.l0);
  g.l1=label3(TH,'1000 m','#334155',.24);g.l1.position.set(2.3,1.82,0);sc.add(g.l1);
  g.tubes=[];g.pulses=[];g.rings=[];g.lbls=[];g.leds=[];
  for(let i=0;i<6;i++){
   const yy=1.28-i*.50;
   const tm=new TH.MeshStandardMaterial({color:0x0284c7,transparent:true,opacity:.32,roughness:.3,metalness:.2});
   const tube=new TH.Mesh(new TH.CylinderGeometry(.13,.13,4.6,18),tm);
   tube.rotation.z=Math.PI/2;tube.position.set(0,yy,0);sc.add(tube);g.tubes.push(tube);
   const pm=new TH.MeshStandardMaterial({color:0xffffff,emissive:0x0284c7,emissiveIntensity:.55,roughness:.2});
   const pulse=new TH.Mesh(new TH.SphereGeometry(.155,18,14),pm);
   pulse.position.set(-2.3,yy,0);sc.add(pulse);g.pulses.push(pulse);
   const ring=new TH.Mesh(new TH.TorusGeometry(.19,.028,10,24),new TH.MeshBasicMaterial({color:0x38bdf8}));
   ring.rotation.y=Math.PI/2;ring.position.set(-2.3,yy,0);sc.add(ring);g.rings.push(ring);
   const led=new TH.Mesh(new TH.SphereGeometry(.085,14,12),new TH.MeshStandardMaterial({color:0x64748b,roughness:.35}));
   led.position.set(2.42,yy,.12);sc.add(led);g.leds.push(led);
   const lb=label3(TH,'Air','#1e293b',.25);lb.position.set(-3.08,yy,.08);sc.add(lb);g.lbls.push(lb);
  }
  /* Ghost comparison sphere on lane 0 for the alternate book air temperature */
  g.altAir=new TH.Mesh(new TH.SphereGeometry(.11,14,10),new TH.MeshBasicMaterial({color:0x94a3b8,wireframe:true}));
  sc.add(g.altAir);
 },
 update(TH,S,P,C,hi){
  const g=GS,dark=C.dark,bg=dark?'rgba(15,24,34,.86)':'rgba(255,255,255,.90)',A=ar(spdLang);
  const {lanes,altAir}=raceLanes(P);
  g.floor.material.color.set(dark?'#18232c':'#e2e8f0');
  relabel(g.l0,'0 m',dark?'#cbd5e1':'#334155',bg);
  relabel(g.l1,P.dist+' m',dark?'#cbd5e1':'#334155',bg);
  lanes.forEach((m,i)=>{
   const yy=1.28-i*.50,frac=Math.min(1,(m.v*S.t)/P.dist),xx=-2.3+frac*4.6;
   const solid=i>=4,liq=i===2||i===3;
   g.tubes[i].material.color.setHex(m.hex);
   g.tubes[i].material.opacity=solid?.72:liq?.46:.28;
   g.tubes[i].material.metalness=solid?.72:.15;
   g.pulses[i].position.set(xx,yy,0);
   g.pulses[i].material.emissive.setHex(m.hex);
   g.rings[i].position.set(xx,yy,0);
   g.rings[i].material.color.setHex(m.hex);
   g.rings[i].visible=!REDUCED&&frac<1;
   g.leds[i].material.color.setHex(frac>=1?0x22c55e:0x64748b);
   g.leds[i].material.emissive.setHex(frac>=1?0x15803d:0x000000);
   relabel(g.lbls[i],A?m.ar:m.en,(i===0&&hi==='air')?(dark?'#56C3DF':'#0A6A88'):(dark?'#e2e8f0':'#1e293b'),bg);
  });
  const gFrac=Math.min(1,(altAir.v*S.t)/P.dist);
  g.altAir.position.set(-2.3+gFrac*4.6,1.28,0);
 },
 observer(){return clear({pos:[.35,.35,7.45],look:[-.32,.05,0]},.76)},
 zoom(){return clear({pos:[-.4,.6,4.3],look:[-.5,.55,0]},.55)},
 ride(){return clear({pos:[-3.4,.5,3.8],look:[.6,0,0]},.6)}
};
const SPD_SPEC={id:'speed',lang:'en',cam:'observer',title:{en:'Speed of sound',ar:'سرعة الصوت'},
 ui:{en:{ride:'Side angle'},ar:{ride:'زاوية جانبية'}},
 alt:{en:'A sound pulse races across 6 parallel tubes of air, helium, water, seawater, copper and iron alongside a bar chart of all 7 book speeds (331 to 4994 m/s).',ar:'نبضة صوتية تتسابق عبر الهواء والهيليوم والماء وماء البحر والنحاس والحديد مع مخطط أعمدة لسرعات الصوت السبع في الكتاب.'},
 params:[
  {id:'airT',hero:true,label:{en:'Air temperature',ar:'درجة حرارة الهواء'},min:0,max:1,step:1,value:1,fmt:v=>v===0?'0 °C (331 m/s)':'20 °C (343 m/s)'},
  {id:'dist',label:{en:'Race distance d',ar:'مسافة السباق '+LRI('d')},min:500,max:2000,step:250,value:1000,fmt:v=>v+' m'},
  {id:'slow',label:{en:'Slow motion',ar:'إبطاء العرض'},min:.10,max:1.00,step:.05,value:.30,fmt:v=>(+v).toFixed(2)+'×'}
 ],
 elements:[
  {id:'bars',label:{en:'Speed table (7 media)',ar:'جدول السرعات (7 أوساط)'},note:{en:'Solids (iron 4994 m/s, copper 4760 m/s) transmit sound fastest, then liquids (seawater 1535, water 1497 m/s), then gases (helium 965, air 343 or 331 m/s).',ar:'تنتقل الموجات الصوتية بأعلى سرعة في المواد الصلبة (الحديد '+LRI('4994 m/s')+' والنحاس '+LRI('4760 m/s')+')، ثم السوائل، ثم الغازات.'}},
  {id:'air',label:{en:'0 °C vs 20 °C air',ar:'هواء '+LRI('0 °C')+' مقابل '+LRI('20 °C')},note:{en:'Warming air from 0 °C to 20 °C makes molecules move faster, raising the speed of sound from 331 m/s to 343 m/s.',ar:'رفع درجة حرارة الهواء من '+LRI('0 °C')+' إلى '+LRI('20 °C')+' يزيد سرعة الجزيئات فترتفع سرعة الصوت من '+LRI('331 m/s')+' إلى '+LRI('343 m/s')+'.'}}
 ],
 beats:[
  {label:{en:'Solids vs liquids vs gases',ar:'الصلب مقابل السائل والغاز'},cam:'observer',reset:true,set:{airT:1,dist:1000,slow:.30},play:true,focus:'bars',
   caption:{en:'Send one sound pulse down 1000 m of each material. Iron (4994 m/s) and copper (4760 m/s) finish in ~0.2 s, seawater (1535 m/s) and water (1497 m/s) in ~0.66 s, helium (965 m/s) in 1.04 s, and 20 °C air (343 m/s) in 2.92 s.',ar:'أرسل نبضة صوتية لمسافة '+LRI('1000 m')+'. يصل الحديد ('+LRI('4994 m/s')+') والنحاس ('+LRI('4760 m/s')+') أولًا، ثم ماء البحر ('+LRI('1535 m/s')+') والماء ('+LRI('1497 m/s')+')، ثم الهيليوم ('+LRI('965 m/s')+')، وأخيرًا الهواء ('+LRI('343 m/s')+').'}},
  {label:{en:'Air temperature: 0 °C (331 m/s) vs 20 °C (343 m/s)',ar:'حرارة الهواء: '+LRI('0 °C (331 m/s)')+' مقابل '+LRI('20 °C (343 m/s)')},cam:'zoom',reset:true,set:{airT:0,dist:1000,slow:.40},play:true,focus:'air',
   caption:{en:'Switch air to 0 °C: its speed drops from 343 m/s (hollow ring) to 331 m/s. Sound travels slower in colder air because colder gas molecules move more slowly.',ar:'حوّل الهواء إلى '+LRI('0 °C')+': تنخفض سرعة الصوت من '+LRI('343 m/s')+' (الحلقة المفرغة) إلى '+LRI('331 m/s')+' لأن جزيئات الهواء البارد أبطأ حركة.'}},
  {label:{en:'Water vs seawater (1497 vs 1535 m/s)',ar:'الماء العذب مقابل ماء البحر ('+LRI('1497')+' و '+LRI('1535 m/s')+')'},cam:'observer',reset:true,set:{airT:1,dist:1500,slow:.35},play:true,focus:'bars',
   caption:{en:'Over 1500 m underwater, sound travels more than 4 times faster than in air: 1535 m/s in seawater and 1497 m/s in pure water.',ar:'تحت الماء لمسافة '+LRI('1500 m')+' ينتقل الصوت أسرع بأكثر من أربع مرات من الهواء: '+LRI('1535 m/s')+' في ماء البحر و '+LRI('1497 m/s')+' في الماء العذب.'}}
 ],
 module:SPD
};

/* ======================= TAB 2: DOPPLER ======================= */
/* fd = fs (v − vd) / (v − vs). Positive direction (+) is FROM SOURCE TO DETECTOR!
   Book Example 1: fs = 523 Hz guitar moves toward listener at vs = 24.6 m/s, vd = 0, air at 20 °C (v = 343 m/s).
   Formula gives: 523 × (343 − 0) / (343 − 24.6) = 563.408... ≈ 563 Hz (book prints 564 Hz; we show the true formula output). */
let dopLang='en',dopSnd=null,dopBtnFs=null,dopBtnFd=null;
function dStartPos(P){return P.vs>=0?{xs:-34,xd:12}:{xs:-4,xd:18}}
function dCalc(P,S){
 const dir=(S.xd>=S.xs)?1:-1; /* +1 when source->detector points right, -1 after source passes to the right of detector */
 const vs=dir*P.vs,vd=dir*P.vd;
 const denom=Math.max(15,P.v-vs),numer=Math.max(0,P.v-vd);
 const fd=P.fs*numer/denom;
 const isEx1=P.src===0&&Math.abs(P.fs-523)<.5&&Math.abs(P.vs-24.6)<.05&&Math.abs(P.vd)<.05&&Math.abs(P.v-343)<.5&&dir===1;
 return {dir,vs,vd,denom,numer,fd,lamF:(P.v-Math.abs(vs))/P.fs,isEx1,approaching:vs>vd};
}
function syncDopBtns(){
 if(!dopBtnFs||!dopBtnFd)return;
 const A=dopLang==='ar';
 dopBtnFs.textContent=A?'شغّل '+LRI('fₛ'):'Play fₛ';
 dopBtnFd.textContent=A?'شغّل '+LRI('f_d'):'Play f_d';
 dopBtnFs.setAttribute('aria-label',A?'تشغيل تردد المصدر fs لمدة 0.8 ثانية':'Play source frequency fs for 0.8 seconds');
 dopBtnFd.setAttribute('aria-label',A?'تشغيل تردد المستمع fd لمدة 0.8 ثانية':'Play listener frequency fd for 0.8 seconds');
}
function bindDopBtns(){
 const host=$('#p-doppler'),trp=host&&host.querySelector('.transport'),kit=window.__snDoppler;
 if(!trp||!kit||kit.__dopBound)return;kit.__dopBound=true;
 dopBtnFs=document.createElement('button');dopBtnFs.type='button';dopBtnFs.className='btn';dopBtnFs.id='playFsBtn';
 dopBtnFd=document.createElement('button');dopBtnFd.type='button';dopBtnFd.className='btn';dopBtnFd.id='playFdBtn';
 dopBtnFs.onclick=()=>DOP.act('playFs',kit.state,kit.P);
 dopBtnFd.onclick=()=>DOP.act('playFd',kit.state,kit.P);
 trp.appendChild(dopBtnFs);trp.appendChild(dopBtnFd);syncDopBtns();
}
const MAX_WAVES=18;
const DOP={
 init(P){const p=dStartPos(P);return {t:0,xs:p.xs,xd:p.xd,waves:[],emitT:0,beepT:.26,muteAuto:0,earPulse:0,toneTag:null,sndHint:0}},
 onParam(id,v,S,P){
  if(id==='src'){
   /* Keep current sliders unless user switched via beat; just clear old rings if needed */
  }
  if(id==='vs'){
   const p=dStartPos(P);
   if((P.vs<0&&S.xs>S.xd-2)||(P.vs>0&&S.xs>44)){S.xs=p.xs;S.xd=p.xd;S.waves=[]}
  }
 },
 act(name,S,P){
  const K=dCalc(P,S);
  if(name==='playFs'){
   S.muteAuto=.92;S.toneTag={k:'fs',f:P.fs,ttl:.85};
   if(!playTone(dopSnd,P.fs,.8,.045))S.sndHint=2.4;
  }
  if(name==='playFd'){
   S.muteAuto=.92;S.toneTag={k:'fd',f:K.fd,ttl:.85};
   if(!playTone(dopSnd,K.fd,.8,.045))S.sndHint=2.4;
  }
 },
 step(dt,P,S,snd){
  dopSnd=snd;
  S.t+=dt;
  if(S.sndHint>0)S.sndHint=Math.max(0,S.sndHint-dt);
  if(S.earPulse>0)S.earPulse=Math.max(0,S.earPulse-dt*3.5);
  if(S.toneTag){S.toneTag.ttl-=dt;if(S.toneTag.ttl<=0)S.toneTag=null}
  if(S.muteAuto>0)S.muteAuto=Math.max(0,S.muteAuto-dt);
  S.xs+=P.vs*dt;
  S.xd+=P.vd*dt;
  /* Visual wave speed scaled gently so wavefront bunching is clear even at 24.6 m/s while strictly subsonic (<1) */
  const cVis=Math.max(Math.abs(P.vs)/.74,P.v/3.9);
  S.emitT+=dt;
  if(S.emitT>=.22){
   S.emitT%=.22;
   S.waves.push({x:S.xs,r:.3});
   if(S.waves.length>MAX_WAVES)S.waves.shift();
  }
  for(let i=S.waves.length-1;i>=0;i--){
   S.waves[i].r+=cVis*dt;
   if(S.waves[i].r>95)S.waves.splice(i,1);
  }
  /* Short beep every 0.3 s at listener frequency fd while moving */
  if(S.muteAuto<=0){
   S.beepT+=dt;
   if(S.beepT>=.30){
    S.beepT%=.30;
    const K=dCalc(P,S);
    S.earPulse=1;
    if(snd&&snd.on)snd.blip(clampF(K.fd),.12,.038);
   }
  }
  /* Loop road cleanly after pass-by */
  if(S.xs>50||S.xs<-52||S.xd>48||S.xd<-48){
   const p=dStartPos(P);S.xs=p.xs;S.xd=p.xd;S.waves=[];
  }
 },
 readout(S,P,L){
  dopLang=L;syncDopBtns();
  const A=ar(L),K=dCalc(P,S);
  return [
   [A?'تردد المصدر '+LRI('fₛ'):'Source freq. fₛ',nf(P.fs,0)+' Hz'],
   [A?'تردد المستمع '+LRI('f_d'):'Listener freq. f_d',nf(K.fd,1)+' Hz (≈ '+nf(K.fd,0)+' Hz)'],
   [A?'تغير التردد '+LRI('Δf'):'Pitch shift Δf',sgn(K.fd-P.fs,1)+' Hz'],
   [A?'سرعة المصدر '+LRI('vₛ (+ نحو المستمع)'):'vₛ (+ source→listener)',sgn(K.vs,1)+' m/s'],
   [A?'سرعة المستمع '+LRI('v_d'):'v_d (+ source→listener)',sgn(K.vd,1)+' m/s'],
   [A?'سرعة الصوت '+LRI('v'):'Sound speed v',nf(P.v,0)+' m/s']
  ];
 },
 badge(S,P,L){
  dopLang=L;syncDopBtns();
  const K=dCalc(P,S);
  if(K.isEx1)return tr(L,`Ex. 1: fₛ = 523 → f_d ≈ ${nf(K.fd,0)} Hz`,'المثال 1: '+LRI(`fₛ = 523 → f_d ≈ ${nf(K.fd,0)} Hz`));
  return tr(L,`fₛ = ${nf(P.fs,0)} → f_d = ${nf(K.fd,1)} Hz`,LRI(`fₛ = ${nf(P.fs,0)} → f_d = ${nf(K.fd,1)} Hz`));
 },
 hud(x,V,C,S,P,L,hi){
  dopLang=L;const A=ar(L),B=boxes(V,1)[0],K=dCalc(P,S),mob=V.w<640;
  /* Pitch comparison card: fs vs fd */
  panel(x,B,C,hi==='listener',A?'مقارنة الطبقة الصوتية (Hz)':'Source vs listener pitch (Hz)',A);
  const fMax=Math.max(1000,P.fs*1.3,K.fd*1.15);
  x.save();
  if(mob){
   const cw=(B.w-30)/2,y1=B.y+28,bh=13;
   x.direction='ltr';
   [[`fₛ = ${nf(P.fs,0)} Hz`,P.fs,C.a||'#2F6FD0',S.toneTag&&S.toneTag.k==='fs',B.x+10],
    [`f_d = ${nf(K.fd,1)} Hz`,K.fd,K.fd>=P.fs-.05?(C.ok||'#1E8A55'):(C.hot||'#D9534F'),S.toneTag&&S.toneTag.k==='fd',B.x+20+cw]
   ].forEach(([lbl,val,col,active,gx])=>{
    x.fillStyle=C.ink;x.font='700 9.5px "IBM Plex Mono",monospace';x.textAlign='left';
    x.fillText(lbl,gx,y1);
    x.fillStyle=alpha2(C.ink,.08);x.fillRect(gx,y1+4,cw,bh);
    x.fillStyle=col;x.fillRect(gx,y1+4,Math.min(1,val/fMax)*cw,bh);
    if(active){x.strokeStyle=C.accent||'#0A6A88';x.lineWidth=2;x.strokeRect(gx-1,y1+3,cw+2,bh+2)}
   });
   const passed=K.dir<0;
   x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
   x.fillStyle=C.muted;x.font='600 9.5px '+(A?'system-ui':'var(--body,system-ui)');
   const msg=A?(passed?'مرّ المصدر: انعكس (+) فانخفض التردد!':'الاتجاه (+): من المصدر إلى المستمع')
              :(passed?'Passed listener: (+) flipped, pitch dropped!':'Positive (+): source → listener');
   x.fillText(msg,A?B.x+B.w-10:B.x+10,y1+34,B.w-20);
  }else{
   const gx=B.x+12,gw=B.w-24,y1=B.y+32,bh=20;
   x.direction='ltr';
   [[`fₛ = ${nf(P.fs,0)} Hz`,P.fs,C.a||'#2F6FD0',S.toneTag&&S.toneTag.k==='fs',y1],
    [`f_d = ${nf(K.fd,1)} Hz (≈ ${nf(K.fd,0)} Hz)`,K.fd,K.fd>=P.fs-.05?(C.ok||'#1E8A55'):(C.hot||'#D9534F'),S.toneTag&&S.toneTag.k==='fd',y1+40]
   ].forEach(([lbl,val,col,active,yy])=>{
    x.fillStyle=C.ink;x.font='700 11px "IBM Plex Mono",monospace';x.textAlign='left';
    x.fillText(lbl,gx,yy);
    x.fillStyle=alpha2(C.ink,.08);x.fillRect(gx,yy+4,gw,bh);
    x.fillStyle=col;x.fillRect(gx,yy+4,Math.min(1,val/fMax)*gw,bh);
    if(active){x.strokeStyle=C.accent||'#0A6A88';x.lineWidth=2.2;x.strokeRect(gx-1,yy+3,gw+2,bh+2)}
   });
   const stY=y1+88,passed=K.dir<0;
   x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
   x.fillStyle=C.muted;x.font='600 11px '+(A?'system-ui':'var(--body,system-ui)');
   const msg=A
    ?(passed?'مرّ المصدر بالمستمع: انعكس الاتجاه الموجب فأصبحت '+LRI('vₛ')+' سالبة وانخفض التردد!'
            :'الاتجاه الموجب (+) من المصدر إلى المستمع: تتقارب جبهات الموجات في الأمام.')
    :(passed?'Passed listener! Source→listener (+) flipped, so vₛ < 0 and pitch dropped.'
            :'Positive (+) is source → listener: wavefronts bunch up ahead.');
   x.fillText(msg,A?B.x+B.w-12:gx,stY,gw);
  }
  x.restore();
  if(S.sndHint>0)drawHintPill(x,V,C,A,A?'الصوت متوقف — اضغط «الصوت: متوقف» بالأسفل للسماع':'Sound is off — press "Sound: off" below to hear');
  const vsStr=K.vs<0?`(${nf(K.vs,1)})`:nf(K.vs,1),vdStr=K.vd<0?`(${nf(K.vd,1)})`:nf(K.vd,1);
  eqBox(x,V,C,A?'معادلة دوبلر (+ من المصدر إلى المستمع)':'Doppler formula (+ from source to detector)',[
   {t:'f_d = fₛ (v − v_d) ÷ (v − vₛ)'},
   {t:`f_d = ${nf(P.fs,0)} × (${nf(P.v,0)} − ${vdStr}) ÷ (${nf(P.v,0)} − ${vsStr}) = ${nf(K.fd,1)} Hz (≈ ${nf(K.fd,0)} Hz)`,k:2,sm:true}
  ],A,hi==='waves');
 },
 draw2d(x,V,C,S,P,hi){
  const wide=V.w>=640,W3=wide?Math.min(340,V.w*.37):0,K=dCalc(P,S),A=ar(dopLang);
  const cx=(wide?(V.w-W3)*.5:V.w*.5),cy=wide?V.h*.43:V.h*.50,sc=Math.min(wide?(V.w-W3)/108:V.w/102,4.8);
  const px=m=>cx+m*sc;
  x.save();
  /* Road */
  x.fillStyle=C.dark?'#1e293b':'#e2e8f0';x.fillRect(12,cy+18,wide?V.w-W3-28:V.w-24,14);
  /* Emitted wavefront circles (bunched in front, spread behind) */
  S.waves.forEach(w=>{
   const al=Math.max(.08,1-w.r/92);
   x.strokeStyle=alpha2(hi==='waves'?(C.accent||'#0A6A88'):(C.a||'#2F6FD0'),al*.72);
   x.lineWidth=hi==='waves'?2.1:1.5;
   x.beginPath();x.arc(px(w.x),cy,w.r*sc,0,TAU);x.stroke();
  });
  /* Positive direction arrow: Source -> Listener */
  const sx=px(S.xs),dx=px(S.xd);
  if(Math.abs(dx-sx)>26){
   arrow(x,sx+(K.dir*18),cy-46,dx-(K.dir*18),cy-46,C.brass||'#B8913A',2);
   x.fillStyle=C.brass||'#B8913A';x.direction=A?'rtl':'ltr';x.textAlign='center';
   x.font='700 10px '+(A?'system-ui':'"IBM Plex Mono",monospace');
   x.fillText(A?'+ (المصدر ← المستمع)':'+ (source → listener)',(sx+dx)/2,cy-53);
  }
  /* Source: Guitar (0) or Ambulance (1) */
  if(P.src===0){
   x.fillStyle='#b45309';x.beginPath();x.arc(sx-5,cy+3,12,0,TAU);x.arc(sx+6,cy+3,9,0,TAU);x.fill();
   x.fillStyle='#78350f';x.fillRect(sx+12,cy,16,5);
   x.fillStyle='#fef3c7';x.beginPath();x.arc(sx+3,cy+3,3.5,0,TAU);x.fill();
  }else{
   x.fillStyle='#f8fafc';x.strokeStyle='#dc2626';x.lineWidth=2;
   x.beginPath();x.roundRect?x.roundRect(sx-20,cy-10,40,24,5):x.rect(sx-20,cy-10,40,24);x.fill();x.stroke();
   x.fillStyle='#dc2626';x.fillRect(sx-5,cy-3,10,3);x.fillRect(sx-1.5,cy-6.5,3,10);
   x.fillStyle='#ef4444';x.beginPath();x.arc(sx,cy-13,4,0,TAU);x.fill();
  }
  x.direction='ltr';x.fillStyle=C.ink;x.font='700 10.5px "IBM Plex Mono",monospace';x.textAlign='center';
  x.fillText('fₛ = '+nf(P.fs,0)+' Hz',sx,cy+46);
  /* Listener */
  const pulseR=12+(REDUCED?0:S.earPulse*7);
  if(S.earPulse>.05){
   x.strokeStyle=alpha2(C.ok||'#1E8A55',S.earPulse*.8);x.lineWidth=2.4;
   x.beginPath();x.arc(dx,cy-6,pulseR,0,TAU);x.stroke();
  }
  x.fillStyle=C.ok||'#1E8A55';x.beginPath();x.arc(dx,cy-8,7.5,0,TAU);x.fill();
  x.fillRect(dx-5,cy,10,18);
  x.fillStyle=C.ok||'#1E8A55';x.fillText('f_d ≈ '+nf(K.fd,0)+' Hz',dx,cy+46);
  x.restore();
 },
 three:null
};
const GD={};
DOP.three={fov:()=>46,
 build(TH,sc){
  lights(TH,sc);const g=GD;
  g.road=new TH.Mesh(new TH.BoxGeometry(11,.14,3.4),new TH.MeshStandardMaterial({color:0xcbd5e1,roughness:.88}));
  g.road.position.set(0,-.72,0);sc.add(g.road);
  const stripeM=new TH.MeshBasicMaterial({color:0xfacc15});
  for(let i=-4;i<=4;i++){
   const st=new TH.Mesh(new TH.BoxGeometry(.48,.02,.08),stripeM);st.position.set(i*1.1,-.64,0);sc.add(st);
  }
  /* Guitar group */
  g.guitar=new TH.Group();
  const bodyM=new TH.MeshStandardMaterial({color:0xc26a1b,roughness:.42,metalness:.1});
  const b1=new TH.Mesh(new TH.CylinderGeometry(.32,.32,.14,24),bodyM);b1.rotation.x=Math.PI/2;b1.position.set(-.14,.1,0);
  const b2=new TH.Mesh(new TH.CylinderGeometry(.24,.24,.14,24),bodyM);b2.rotation.x=Math.PI/2;b2.position.set(.14,.1,0);
  const hole=new TH.Mesh(new TH.CylinderGeometry(.09,.09,.15,18),new TH.MeshBasicMaterial({color:0x291507}));hole.rotation.x=Math.PI/2;hole.position.set(.04,.1,0);
  const neck=new TH.Mesh(new TH.BoxGeometry(.55,.08,.07),new TH.MeshStandardMaterial({color:0x5c2d0c,roughness:.6}));neck.position.set(.50,.1,0);
  g.guitar.add(b1,b2,hole,neck);sc.add(g.guitar);
  /* Ambulance group */
  g.amb=new TH.Group();
  const van=new TH.Mesh(new TH.BoxGeometry(.95,.54,.52),new TH.MeshStandardMaterial({color:0xf8fafc,roughness:.35}));van.position.set(0,-.15,0);
  const cab=new TH.Mesh(new TH.BoxGeometry(.34,.38,.50),new TH.MeshStandardMaterial({color:0xe2e8f0,roughness:.35}));cab.position.set(.55,-.23,0);
  const stripe=new TH.Mesh(new TH.BoxGeometry(.97,.10,.54),new TH.MeshBasicMaterial({color:0xdc2626}));stripe.position.set(0,-.16,0);
  const beacon=new TH.Mesh(new TH.CylinderGeometry(.07,.07,.10,14),new TH.MeshBasicMaterial({color:0xef4444}));beacon.position.set(.15,.17,0);
  const wM=new TH.MeshStandardMaterial({color:0x1e293b,roughness:.7});
  [[-.28,-.48,.25],[.45,-.48,.25],[-.28,-.48,-.25],[.45,-.48,-.25]].forEach(p=>{
   const wh=new TH.Mesh(new TH.CylinderGeometry(.13,.13,.08,16),wM);wh.rotation.x=Math.PI/2;wh.position.set(p[0],p[1],p[2]);g.amb.add(wh);
  });
  g.amb.add(van,cab,stripe,beacon);sc.add(g.amb);
  /* Listener figure */
  g.list=new TH.Group();
  const torso=new TH.Mesh(new TH.CylinderGeometry(.14,.17,.56,18),new TH.MeshStandardMaterial({color:0x1e8a55,roughness:.5}));torso.position.set(0,-.26,0);
  const head=new TH.Mesh(new TH.SphereGeometry(.15,18,14),new TH.MeshStandardMaterial({color:0xfbbf24,roughness:.45}));head.position.set(0,.16,0);
  g.earHalo=new TH.Mesh(new TH.TorusGeometry(.26,.025,10,24),new TH.MeshBasicMaterial({color:0x22c55e,transparent:true,opacity:0}));
  g.earHalo.position.set(0,.16,0);
  g.list.add(torso,head,g.earHalo);sc.add(g.list);
  /* Pool of 18 expanding 3D wavefront rings on the road plane */
  g.rings=[];
  const unitPts=[];for(let i=0;i<=56;i++){const a=(i/56)*TAU;unitPts.push(new TH.Vector3(Math.cos(a),0,Math.sin(a)))}
  const ringGeo=new TH.BufferGeometry().setFromPoints(unitPts);
  for(let i=0;i<MAX_WAVES;i++){
   const ln=new TH.Line(ringGeo,new TH.LineBasicMaterial({color:0x2563eb,transparent:true,opacity:.6}));
   ln.visible=false;sc.add(ln);g.rings.push(ln);
  }
  /* Positive direction arrow + labels */
  g.dirArrow=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,0xb8913a,.22,.14);sc.add(g.dirArrow);
  g.lDir=label3(TH,'+ (source → listener)','#b8913a',.24);sc.add(g.lDir);
  g.lSrc=label3(TH,'fs = 523 Hz','#1d4ed8',.26);sc.add(g.lSrc);
  g.lDet=label3(TH,'fd ≈ 563 Hz','#15803d',.26);sc.add(g.lDet);
 },
 update(TH,S,P,C,hi){
  const g=GD,dark=C.dark,bg=dark?'rgba(15,24,34,.86)':'rgba(255,255,255,.90)',K=dCalc(P,S),A=ar(dopLang);
  const sc=.084,sx=S.xs*sc,dx=S.xd*sc;
  g.road.material.color.set(dark?'#18232c':'#cbd5e1');
  g.guitar.visible=P.src===0;g.amb.visible=P.src===1;
  g.guitar.position.set(sx,0,0);
  g.amb.position.set(sx,0,0);g.amb.scale.x=P.vs<0?-1:1;
  g.list.position.set(dx,0,.34);
  g.earHalo.material.opacity=REDUCED?0:S.earPulse*.85;
  const sHalo=1+S.earPulse*.45;g.earHalo.scale.set(sHalo,sHalo,1);
  for(let i=0;i<MAX_WAVES;i++){
   const w=S.waves[i],r=g.rings[i];
   if(!w){r.visible=false;continue}
   r.visible=true;
   r.position.set(w.x*sc,-.62,0);
   const rad=Math.max(.05,w.r*sc);
   r.scale.set(rad,1,rad);
   r.material.color.setHex(hi==='waves'?0x0ea5e9:(dark?0x60a5fa:0x2563eb));
   r.material.opacity=Math.max(.08,(1-w.r/92)*.78);
  }
  const span=Math.abs(dx-sx);
  if(span>.65){
   g.dirArrow.visible=true;g.lDir.visible=true;
   g.dirArrow.position.set(sx+K.dir*.28,.82,0);
   g.dirArrow.setDirection(new TH.Vector3(K.dir,0,0));
   g.dirArrow.setLength(Math.max(.2,span-.56),.20,.13);
   relabel(g.lDir,A?'+ (من المصدر للمستمع)':'+ (source → listener)',dark?'#fbbf24':'#b45309',bg);
   g.lDir.position.set((sx+dx)/2,1.12,0);
  }else{g.dirArrow.visible=g.lDir.visible=false}
  relabel(g.lSrc,'fₛ = '+nf(P.fs,0)+' Hz',dark?'#60a5fa':'#1d4ed8',bg);
  g.lSrc.position.set(sx,.58,0);
  relabel(g.lDet,'f_d ≈ '+nf(K.fd,0)+' Hz',K.fd>=P.fs-.05?(dark?'#4ade80':'#15803d'):(dark?'#ff8a80':'#c0392b'),bg);
  g.lDet.position.set(dx,.64,.34);
 },
 observer(){return clear({pos:[.4,2.4,6.4],look:[0,-.1,0]},.7)},
 zoom(S){return clear({pos:[S.xd*.084,1.2,3.7],look:[S.xd*.084,-.1,0]},.5)},
 ride(S){return {pos:[S.xd*.084,.25,.42],look:[S.xs*.084,.05,0]}}
};
const DOP_SPEC={id:'doppler',lang:'en',cam:'observer',title:{en:'Doppler effect',ar:'تأثير دوبلر'},
 ui:{en:{ride:'At listener'},ar:{ride:'موقع المستمع'}},
 alt:{en:'A moving 523 Hz guitar or ambulance emits circular sound wavefronts that bunch up in front and spread out behind as it passes a listener.',ar:'جيتار بتردد 523 Hz أو سيارة إسعاف متحركة تبعث جبهات موجية دائرية تتقارب في الأمام وتتباعد في الخلف عند مرورها بالمستمع.'},
 params:[
  {id:'src',hero:true,label:{en:'Sound source',ar:'مصدر الصوت'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v===0?(L==='ar'?'جيتار 523 Hz (المثال 1)':'523 Hz Guitar (Example 1)'):(L==='ar'?'سيارة إسعاف':'Ambulance')},
  {id:'fs',label:{en:'Source frequency fₛ',ar:'تردد المصدر '+LRI('fₛ')},min:200,max:1000,step:1,value:523,fmt:v=>v+' Hz'},
  {id:'vs',label:{en:'Source velocity vₛ',ar:'سرعة المصدر '+LRI('vₛ')},min:-60,max:60,step:.2,value:24.6,fmt:v=>sgn(+v,1)+' m/s'},
  {id:'vd',label:{en:'Listener velocity v_d',ar:'سرعة المستمع '+LRI('v_d')},min:-30,max:30,step:.5,value:0,fmt:v=>sgn(+v,1)+' m/s'},
  {id:'v',label:{en:'Air sound speed v',ar:'سرعة الصوت '+LRI('v')},min:331,max:360,step:1,value:343,fmt:v=>v+' m/s'}
 ],
 elements:[
  {id:'waves',label:{en:'Bunched wavefronts',ar:'جبهات الموجات المتقاربة'},note:{en:'Ahead of a moving source, each new crest is emitted closer to the previous one (shorter λ → higher fd). Behind it, crests spread apart (longer λ → lower fd).',ar:'أمام المصدر المتحرك تنبعث كل قمة جديدة أقرب للسابقة (طول موجي أقصر ← تردد أعلى)، وخلفه تتباعد القمم (طول موجي أطول ← تردد أخفض).'}},
  {id:'listener',label:{en:'Sign rule (+ source → listener)',ar:'قاعدة الإشارة (+ من المصدر للمستمع)'},note:{en:'The positive axis points from the source to the detector: moving toward the detector makes vs > 0; moving toward the source makes vd < 0.',ar:'الاتجاه الموجب هو من المصدر إلى الكاشف (المستمع): تحرك المصدر نحو المستمع يجعل '+LRI('vₛ > 0')+'، وتحرك المستمع نحو المصدر يجعل '+LRI('v_d < 0')+'.'}}
 ],
 beats:[
  {label:{en:'Book Example 1: 523 Hz guitar at 24.6 m/s',ar:'المثال 1: جيتار '+LRI('523 Hz')+' بسرعة '+LRI('24.6 m/s')},cam:'observer',reset:true,set:{src:0,fs:523,vs:24.6,vd:0,v:343},play:true,focus:'waves',
   caption:{en:'A 523 Hz guitar moves toward you at vs = +24.6 m/s in 20 °C air (v = 343 m/s). Wavefronts bunch up ahead and fd = 523 × 343 ÷ (343 − 24.6) ≈ 563 Hz (563.4 Hz). Turn Sound on to hear the pitch drop to ~488 Hz right as it passes!',ar:'جيتار تردده '+LRI('523 Hz')+' يقترب بسرعة '+LRI('vₛ = +24.6 m/s')+' في هواء '+LRI('20 °C (343 m/s)')+'. تعطي المعادلة '+LRI('f_d ≈ 563 Hz (563.4 Hz)')+'. شغّل الصوت لتسمع انخفاض الطبقة إلى '+LRI('488 Hz')+' بعد مروره بك!'}},
  {label:{en:'Ambulance pass-by (fast approach → recede)',ar:'مرور سيارة الإسعاف (اقتراب ثم ابتعاد)'},cam:'observer',reset:true,set:{src:1,fs:680,vs:35.0,vd:0,v:343},play:true,focus:'waves',
   caption:{en:'An ambulance siren (680 Hz) approaches at 35.0 m/s: you hear 757 Hz coming toward you, then as soon as it passes, the source→listener (+) axis flips (vs = −35.0 m/s) and the pitch drops to 617 Hz.',ar:'صفارة إسعاف ('+LRI('680 Hz')+') تقترب بسرعة '+LRI('35.0 m/s')+': تسمع '+LRI('757 Hz')+' أثناء اقترابها، وفور تجاوزها لك ينعكس الاتجاه الموجب ('+LRI('vₛ = −35.0 m/s')+') فينخفض التردد إلى '+LRI('617 Hz')+'.'}},
  {label:{en:'Source moving away (vs = −24.6 m/s)',ar:'مصدر مبتعد ('+LRI('vₛ = −24.6 m/s')+')'},cam:'observer',reset:true,set:{src:0,fs:523,vs:-24.6,vd:0,v:343},play:true,focus:'listener',
   caption:{en:'When the 523 Hz guitar moves away from the listener, vs = −24.6 m/s in the source→listener direction. Wavefronts spread out and fd = 523 × 343 ÷ (343 − (−24.6)) ≈ 488 Hz.',ar:'عندما يبتعد الجيتار ('+LRI('523 Hz')+') عن المستمع تكون '+LRI('vₛ = −24.6 m/s')+'. تتباعد جبهات الموجات وينخفض التردد إلى '+LRI('f_d ≈ 488 Hz')+'.'}},
  {label:{en:'Moving listener too (vd ≠ 0)',ar:'تحرك المستمع أيضًا ('+LRI('v_d ≠ 0')+')'},cam:'observer',reset:true,set:{src:1,fs:600,vs:20.0,vd:-15.0,v:343},play:true,focus:'listener',
   caption:{en:'Walk toward the approaching ambulance at 15 m/s: because you move opposite the source→listener (+) arrow, vd = −15.0 m/s, raising (v − vd) to 358 m/s and boosting fd to 665 Hz!',ar:'تحرّك نحو سيارة الإسعاف المقتربة بسرعة '+LRI('15 m/s')+': حركتك عكس السهم الموجب تجعل '+LRI('v_d = −15.0 m/s')+'، فيرتفع البسط '+LRI('(v − v_d)')+' إلى '+LRI('358 m/s')+' ويرتفع التردد إلى '+LRI('665 Hz')+'!'}}
 ],
 module:DOP
};

/* ======================= TAB 3: AIR COLUMNS ======================= */
/* Closed pipe (one end closed): resonance at L = λ/4, 3λ/4, 5λ/4 (odd harmonics n = 1, 3, 5 ONLY).
   Open pipe (both ends open):   resonance at L = λ/2, λ, 3λ/2 (all harmonics n = 1, 2, 3, 4, 5).
   Book feature: an open pipe L = 0.39 m long has λ = 0.78 m for its lowest note (n = 1). */
let pipLang='en',pipSnd=null,pipPlayBtn=null;
function pCalc(P){
 const n=Math.round(P.n),L=P.L,v=P.v;
 const lamOpen=(2*L)/n,fOpen=v/lamOpen;
 const closedOK=(n%2===1),lamClosed=closedOK?(4*L)/n:null,fClosed=closedOK?v/lamClosed:null;
 const fracOpen=n===1?'λ/2':n===2?'λ':n===4?'2λ':(n+'λ/2');
 const fracClosed=closedOK?(n===1?'λ/4':(n+'λ/4')):'—';
 return {n,L,v,lamOpen,fOpen,closedOK,lamClosed,fClosed,fracOpen,fracClosed,is039:Math.abs(L-.39)<.005&&n===1};
}
function syncPipBtns(){
 if(!pipPlayBtn)return;
 const A=pipLang==='ar';
 pipPlayBtn.textContent=A?'شغّل هذا التوافقي':'Play this harmonic';
 pipPlayBtn.setAttribute('aria-label',A?'تشغيل تردد هذا التوافقي لمدة 1.5 ثانية':'Play this harmonic frequency for 1.5 seconds');
}
function bindPipBtns(){
 const host=$('#p-pipes'),trp=host&&host.querySelector('.transport'),kit=window.__snPipes;
 if(!trp||!kit||kit.__pipBound)return;kit.__pipBound=true;
 pipPlayBtn=document.createElement('button');pipPlayBtn.type='button';pipPlayBtn.className='btn';pipPlayBtn.id='playHarmBtn';
 pipPlayBtn.onclick=()=>PIP.act('play',kit.state,kit.P);
 trp.appendChild(pipPlayBtn);syncPipBtns();
}
const PIP={
 init(){return {t:0,ring:0,sndHint:0}},
 onParam(){},
 act(name,S,P){
  if(name==='play'){
   const K=pCalc(P);S.ring=1.5;
   if(P.sel===0){
    if(!playTone(pipSnd,K.fOpen,1.5,.045))S.sndHint=2.4;
   }else{
    if(K.closedOK){
     if(!playTone(pipSnd,K.fClosed,1.5,.045))S.sndHint=2.4;
    }else{
     if(!playTone(pipSnd,180,.10,.014))S.sndHint=2.4;
    }
   }
  }
 },
 step(dt,P,S,snd){
  pipSnd=snd;
  S.t+=dt;
  if(S.ring>0)S.ring=Math.max(0,S.ring-dt);
  if(S.sndHint>0)S.sndHint=Math.max(0,S.sndHint-dt);
 },
 readout(S,P,L){
  pipLang=L;syncPipBtns();
  const A=ar(L),K=pCalc(P);
  return [
   [A?'طول الأنبوب '+LRI('L'):'Pipe length L',nf(K.L,2)+' m'],
   [A?'رقم التوافقي '+LRI('n'):'Harmonic n','n = '+K.n+(K.closedOK?(A?' (فردي)':' (odd)'):(A?' (زوجي)':' (even)'))],
   [A?'مفتوح: '+LRI('λ')+' ('+LRI('L = '+K.fracOpen)+')':'Open λ (L = '+K.fracOpen+')',nf(K.lamOpen,3)+' m'],
   [A?'مفتوح: التردد '+LRI('f'):'Open freq. f',nf(K.fOpen,0)+' Hz'],
   [A?'مغلق: '+LRI('λ')+' ('+LRI(K.closedOK?'L = '+K.fracClosed:'لا رنين')+')':'Closed λ',K.closedOK?(nf(K.lamClosed,3)+' m'):(A?'لا رنين':'No resonance')],
   [A?'مغلق: التردد '+LRI('f'):'Closed freq. f',K.closedOK?(nf(K.fClosed,0)+' Hz'):(A?'فردية فقط':'Odd n only')]
  ];
 },
 badge(S,P,L){
  pipLang=L;syncPipBtns();
  const K=pCalc(P);
  if(K.is039)return tr(L,`0.39 m open: λ = 0.78 m (${nf(K.fOpen,0)} Hz)`,'مفتوح '+LRI('0.39 m: λ = 0.78 m'));
  return tr(L,`n = ${K.n} · Open ${nf(K.fOpen,0)} Hz · Closed ${K.closedOK?nf(K.fClosed,0)+' Hz':'—'}`,
   LRI(`n = ${K.n}`)+' · مفتوح '+LRI(`${nf(K.fOpen,0)} Hz`));
 },
 hud(x,V,C,S,P,L,hi){
  pipLang=L;const A=ar(L),B=boxes(V,1)[0],K=pCalc(P),mob=V.w<640;
  panel(x,B,C,hi==='open'||hi==='closed',A?'مقارنة الأنبوب المغلق والمفتوح':'Closed vs open pipe (n = '+K.n+')',A);
  const gx=B.x+10,y0=B.y+32,lh=mob?21:19;
  x.save();
  const lines=mob?(A?[
   {t:`مفتوح (${LRI('L = '+K.fracOpen)}): ${LRI(`λ = ${nf(K.lamOpen,3)} m · f = ${nf(K.fOpen,0)} Hz`)}`,col:C.a||'#2F6FD0',ar:true},
   K.closedOK
    ?{t:`مغلق (${LRI('L = '+K.fracClosed)}): ${LRI(`λ = ${nf(K.lamClosed,3)} m · f = ${nf(K.fClosed,0)} Hz`)}`,col:C.brass||'#B8913A',ar:true}
    :{t:`مغلق (n = ${K.n} زوجي): لا يحدث رنين (فردية 1, 3, 5 فقط)`,col:C.hot||'#D9534F',ar:true}
  ]:[
   {t:`Open (L = ${K.fracOpen}): λ = ${nf(K.lamOpen,3)} m · f = ${nf(K.fOpen,0)} Hz`,col:C.a||'#2F6FD0'},
   K.closedOK
    ?{t:`Closed (L = ${K.fracClosed}): λ = ${nf(K.lamClosed,3)} m · f = ${nf(K.fClosed,0)} Hz`,col:C.brass||'#B8913A'}
    :{t:`Closed (even n = ${K.n}): NO resonance (odd n only!)`,col:C.hot||'#D9534F'}
  ]):(A?[
   {t:`أنبوب مفتوح الطرفين (كل التوافقيات):`,col:C.a||'#2F6FD0',ar:true},
   {t:`L = ${K.fracOpen} → λ = ${nf(K.lamOpen,3)} m, f = ${nf(K.fOpen,0)} Hz`,col:C.ink,ar:false},
   {t:`أنبوب مغلق الطرف (توافقيات فردية 1, 3, 5):`,col:C.brass||'#B8913A',ar:true},
   K.closedOK
    ?{t:`L = ${K.fracClosed} → λ = ${nf(K.lamClosed,3)} m, f = ${nf(K.fClosed,0)} Hz`,col:C.ink,ar:false}
    :{t:`n = ${K.n} زوجي: لا يحدث رنين في الأنبوب المغلق!`,col:C.hot||'#D9534F',ar:true}
  ]:[
   {t:`Open pipe (both ends A, all n):`,col:C.a||'#2F6FD0'},
   {t:`L = ${K.fracOpen} → λ = ${nf(K.lamOpen,3)} m, f = ${nf(K.fOpen,0)} Hz`,col:C.ink},
   {t:`Closed pipe (one N, one A, odd n):`,col:C.brass||'#B8913A'},
   K.closedOK
    ?{t:`L = ${K.fracClosed} → λ = ${nf(K.lamClosed,3)} m, f = ${nf(K.fClosed,0)} Hz`,col:C.ink}
    :{t:`Even n = ${K.n}: NO resonance in closed pipe!`,col:C.hot||'#D9534F'}
  ]);
  lines.forEach((ln,i)=>{
   const yy=y0+i*lh,plain=ln.t.replace(/[\u2066-\u2069]/g,'');
   x.fillStyle=ln.col;
   if(ln.ar){
    let rfs=mob?10:11;x.direction='rtl';x.textAlign='right';x.font='700 '+rfs+'px system-ui';
    while(rfs>8&&x.measureText(plain).width>B.w-20){rfs-=.4;x.font='700 '+rfs+'px system-ui'}
    x.fillText(ln.t,B.x+B.w-10,yy);
   }else{
    let rfs=mob?9.8:10.8;x.direction='ltr';x.textAlign='left';x.font='700 '+rfs+'px "IBM Plex Mono",monospace';
    while(rfs>8&&x.measureText(plain).width>B.w-20){rfs-=.4;x.font='700 '+rfs+'px "IBM Plex Mono",monospace'}
    x.fillText(ln.t,gx,yy);
   }
  });
  x.restore();
  if(S.sndHint>0)drawHintPill(x,V,C,A,A?'الصوت متوقف — اضغط «الصوت: متوقف» بالأسفل للسماع':'Sound is off — press "Sound: off" below to hear');
  eqBox(x,V,C,A?'الموجات الموقوفة للإزاحة (N عقدة · A بطن)':'Standing displacement waves (N = node · A = antinode)',[
   {t:`Open (n = ${K.n}): λ = 2L ÷ n = 2(${nf(K.L,2)}) ÷ ${K.n} = ${nf(K.lamOpen,3)} m · f = v ÷ λ = ${nf(K.fOpen,0)} Hz`,k:1,sm:true},
   K.closedOK
    ?{t:`Closed (n = ${K.n}): λ = 4L ÷ n = 4(${nf(K.L,2)}) ÷ ${K.n} = ${nf(K.lamClosed,3)} m · f = ${nf(K.fClosed,0)} Hz`,k:2,sm:true}
    :{t:`Closed pipe resonates at λ/4, 3λ/4, 5λ/4 (odd n = 1, 3, 5 only — not n = ${K.n})`,k:3,sm:true}
  ],A,hi==='nodes');
 },
 draw2d(x,V,C,S,P,hi){
  const wide=V.w>=640,W3=wide?Math.min(340,V.w*.37):0,K=pCalc(P),A=ar(pipLang);
  const areaW=wide?V.w-W3-20:V.w,yTop=wide?54:126,pH=Math.min(wide?255:190,V.h-yTop-(wide?120:110))*(0.58+0.42*(K.L/1.0));
  const cX=areaW*.28,oX=areaW*.68,pw=wide?62:48,ph=Math.cos(TAU*2.1*S.t)*(REDUCED?.75:1);
  x.save();
  /* Helper to draw one vertical pipe (closedBot=true for closed pipe, false for open pipe) */
  function drawPipe2D(cx,closedBot,ok,col,title,sel){
   const y0=yTop,y1=yTop+pH;
   /* Title */
   x.fillStyle=sel?(C.accent||'#0A6A88'):C.ink;x.direction=A?'rtl':'ltr';x.textAlign='center';
   x.font='700 '+(wide?'12':'10.5')+'px '+(A?'system-ui':'var(--body,system-ui)');
   x.fillText(title,cx,y0-14);
   /* Pipe walls */
   x.fillStyle=alpha2(col,.09);x.fillRect(cx-pw/2,y0,pw,pH);
   x.strokeStyle=sel?(C.accent||'#0A6A88'):(C.dark?'#94a3b8':'#334155');x.lineWidth=sel?2.8:2.2;
   x.beginPath();x.moveTo(cx-pw/2,y0);x.lineTo(cx-pw/2,y1);x.moveTo(cx+pw/2,y0);x.lineTo(cx+pw/2,y1);
   if(closedBot){x.moveTo(cx-pw/2-2,y1);x.lineTo(cx+pw/2+2,y1)}
   x.stroke();
   if(!ok){
    /* Mismatched faded wave for even harmonic in closed pipe */
    x.strokeStyle=alpha2(C.hot||'#D9534F',.55);x.lineWidth=1.8;x.setLineDash([5,4]);
    x.beginPath();
    for(let i=0;i<=48;i++){
     const u=i/48,yy=y1-u*pH,amp=Math.sin(K.n*Math.PI*.5*u)*(pw*.36);
     i===0?x.moveTo(cx+amp,yy):x.lineTo(cx+amp,yy);
    }
    x.stroke();x.setLineDash([]);
    x.fillStyle=C.hot||'#D9534F';x.direction=A?'rtl':'ltr';x.font='700 10.5px '+(A?'system-ui':'"IBM Plex Mono",monospace');
    x.fillText(A?'لا رنين (n زوجي)':'No resonance',cx,y0+pH/2);
    return;
   }
   /* Standing-wave displacement envelope (± envelope + live oscillating curve) */
   const ampFn=u=>closedBot?Math.sin(K.n*Math.PI*.5*u):Math.cos(K.n*Math.PI*u);
   [-1,1].forEach(sg=>{
    x.strokeStyle=alpha2(col,.38);x.lineWidth=1.4;x.setLineDash([4,3]);
    x.beginPath();
    for(let i=0;i<=60;i++){const u=i/60,yy=y1-u*pH,dx=sg*ampFn(u)*(pw*.40);i===0?x.moveTo(cx+dx,yy):x.lineTo(cx+dx,yy)}
    x.stroke();x.setLineDash([]);
   });
   x.strokeStyle=col;x.lineWidth=2.5;
   x.beginPath();
   for(let i=0;i<=60;i++){const u=i/60,yy=y1-u*pH,dx=ph*ampFn(u)*(pw*.40);i===0?x.moveTo(cx+dx,yy):x.lineTo(cx+dx,yy)}
   x.stroke();
   /* Oscillating longitudinal air particle layers */
   for(let j=1;j<=9;j++){
    const u=j/10,dy=ph*ampFn(u)*8,yy=y1-u*pH-dy;
    x.strokeStyle=alpha2(col,.5);x.lineWidth=1.6;
    x.beginPath();x.moveTo(cx-pw*.34,yy);x.lineTo(cx+pw*.34,yy);x.stroke();
   }
   /* Mark Displacement Nodes (N) & Antinodes (A) */
   x.direction='ltr';x.font='700 10px "IBM Plex Mono",monospace';x.textAlign='left';
   if(closedBot){
    for(let m=0;m<=K.n;m++){
     const u=m/K.n;if(u>1.001)continue;
     const yy=y1-u*pH,isNode=(m%2===0);
     x.fillStyle=isNode?(C.hot||'#D9534F'):(C.ok||'#1E8A55');
     x.beginPath();x.arc(cx,yy,isNode?3.8:3.2,0,TAU);x.fill();
     x.fillText(isNode?'N':'A',cx+pw/2+5,yy+3.5);
    }
   }else{
    for(let m=0;m<=2*K.n;m++){
     const u=m/(2*K.n),yy=y1-u*pH,isNode=(m%2===1);
     x.fillStyle=isNode?(C.hot||'#D9534F'):(C.ok||'#1E8A55');
     x.beginPath();x.arc(cx,yy,isNode?3.8:3.2,0,TAU);x.fill();
     x.fillText(isNode?'N':'A',cx+pw/2+5,yy+3.5);
    }
   }
  }
  drawPipe2D(cX,true,K.closedOK,C.brass||'#B8913A',A?'أنبوب مغلق ('+LRI(K.fracClosed)+')':'Closed pipe ('+K.fracClosed+')',P.sel===1);
  drawPipe2D(oX,false,true,C.a||'#2F6FD0',A?'أنبوب مفتوح ('+LRI(K.fracOpen)+')':'Open pipe ('+K.fracOpen+')',P.sel===0);
  /* Length L dimension bracket between the two pipes */
  const mx=(cX+oX)/2;
  x.strokeStyle=C.muted;x.lineWidth=1.3;
  x.beginPath();x.moveTo(mx-5,yTop);x.lineTo(mx+5,yTop);x.moveTo(mx,yTop);x.lineTo(mx,yTop+pH);x.moveTo(mx-5,yTop+pH);x.lineTo(mx+5,yTop+pH);x.stroke();
  x.direction='ltr';x.fillStyle=C.ink;x.font='700 10.5px "IBM Plex Mono",monospace';x.textAlign='center';
  x.fillText('L = '+nf(K.L,2)+' m',mx,yTop+pH+16);
  x.restore();
 },
 three:null
};
const GP={};
PIP.three={fov:()=>44,
 build(TH,sc){
  lights(TH,sc);const g=GP;
  g.floor=new TH.Mesh(new TH.BoxGeometry(7.2,.16,4.2),new TH.MeshStandardMaterial({color:0xe2e8f0,roughness:.86}));
  g.floor.position.set(0,-1.95,0);sc.add(g.floor);
  /* Closed pipe at x = -1.25 (open top, sealed bottom cap) & Open pipe at x = +1.25 (open both ends) */
  const glassC=new TH.MeshStandardMaterial({color:0xd97706,transparent:true,opacity:.24,roughness:.2,side:TH.DoubleSide});
  const glassO=new TH.MeshStandardMaterial({color:0x2563eb,transparent:true,opacity:.24,roughness:.2,side:TH.DoubleSide});
  g.cCyl=new TH.Mesh(new TH.CylinderGeometry(.38,.38,1,24,1,true),glassC);sc.add(g.cCyl);
  g.cCap=new TH.Mesh(new TH.CylinderGeometry(.40,.40,.08,24),new TH.MeshStandardMaterial({color:0x475569,metalness:.6,roughness:.35}));sc.add(g.cCap);
  g.oCyl=new TH.Mesh(new TH.CylinderGeometry(.38,.38,1,24,1,true),glassO);sc.add(g.oCyl);
  /* Standing wave lines (+env, -env, live wave) for closed and open pipes (61 vertices each) */
  g.cEnvA=dashLine(TH,0xd97706,61);g.cEnvB=dashLine(TH,0xd97706,61);g.cLive=dashLine(TH,0xf59e0b,61);
  g.oEnvA=dashLine(TH,0x2563eb,61);g.oEnvB=dashLine(TH,0x2563eb,61);g.oLive=dashLine(TH,0x38bdf8,61);
  sc.add(g.cEnvA,g.cEnvB,g.cLive,g.oEnvA,g.oEnvB,g.oLive);
  /* Air layer discs inside each pipe */
  g.cDiscs=[];g.oDiscs=[];
  const dMatC=new TH.MeshBasicMaterial({color:0xf59e0b,transparent:true,opacity:.32,side:TH.DoubleSide});
  const dMatO=new TH.MeshBasicMaterial({color:0x38bdf8,transparent:true,opacity:.32,side:TH.DoubleSide});
  for(let i=0;i<9;i++){
   const dc=new TH.Mesh(new TH.CircleGeometry(.33,18),dMatC);dc.rotation.x=Math.PI/2;sc.add(dc);g.cDiscs.push(dc);
   const do_=new TH.Mesh(new TH.CircleGeometry(.33,18),dMatO);do_.rotation.x=Math.PI/2;sc.add(do_);g.oDiscs.push(do_);
  }
  /* Node / Antinode marker sprite pools (max 11 per pipe) */
  g.cMarks=[];g.oMarks=[];
  for(let i=0;i<11;i++){
   const mc=label3(TH,'N','#dc2626',.22);mc.visible=false;sc.add(mc);g.cMarks.push(mc);
   const mo=label3(TH,'A','#15803d',.22);mo.visible=false;sc.add(mo);g.oMarks.push(mo);
  }
  g.lClosed=label3(TH,'Closed','#b45309',.27);sc.add(g.lClosed);
  g.lOpen=label3(TH,'Open','#1d4ed8',.27);sc.add(g.lOpen);
  g.lLen=label3(TH,'L = 0.39 m','#334155',.25);sc.add(g.lLen);
  g.lNoRes=label3(TH,'No resonance','#dc2626',.25);sc.add(g.lNoRes);
 },
 update(TH,S,P,C){
  const g=GP,dark=C.dark,bg=dark?'rgba(15,24,34,.86)':'rgba(255,255,255,.90)',K=pCalc(P),A=ar(pipLang);
  g.floor.material.color.set(dark?'#18232c':'#e2e8f0');
  const H=1.85+1.35*(K.L/1.0),yBot=-1.35,yTop=yBot+H,ph=Math.cos(TAU*2.1*S.t)*(REDUCED?.75:1);
  const cX=-1.28,oX=1.18;
  g.cCyl.scale.set(1,H,1);g.cCyl.position.set(cX,yBot+H/2,0);
  g.cCap.position.set(cX,yBot-.04,0);
  g.oCyl.scale.set(1,H,1);g.oCyl.position.set(oX,yBot+H/2,0);
  g.cCyl.material.opacity=P.sel===1?.36:.20;
  g.oCyl.material.opacity=P.sel===0?.36:.20;
  /* Open pipe curves & markers */
  const pOA=[],pOB=[],pOL=[];
  for(let i=0;i<=60;i++){
   const u=i/60,yy=yBot+u*H,amp=Math.cos(K.n*Math.PI*u)*.32;
   pOA.push([oX+amp,yy,.05]);pOB.push([oX-amp,yy,.05]);pOL.push([oX+ph*amp,yy,.08]);
  }
  setLine(g.oEnvA,pOA);setLine(g.oEnvB,pOB);setLine(g.oLive,pOL);
  g.oDiscs.forEach((d,idx)=>{
   const u=(idx+1)/10,amp=Math.cos(K.n*Math.PI*u);
   d.position.set(oX,yBot+u*H+ph*amp*.11,0);
  });
  for(let i=0;i<11;i++){
   if(i<=2*K.n){
    const u=i/(2*K.n),isN=(i%2===1),m=g.oMarks[i];
    m.visible=true;relabel(m,isN?'N':'A',isN?(dark?'#ff8a80':'#c0392b'):(dark?'#4ade80':'#15803d'),bg);
    m.position.set(oX+.58,yBot+u*H,.08);
   }else g.oMarks[i].visible=false;
  }
  /* Closed pipe curves & markers */
  if(K.closedOK){
   g.cEnvA.visible=g.cEnvB.visible=g.cLive.visible=true;g.lNoRes.visible=false;
   const pCA=[],pCB=[],pCL=[];
   for(let i=0;i<=60;i++){
    const u=i/60,yy=yBot+u*H,amp=Math.sin(K.n*Math.PI*.5*u)*.32;
    pCA.push([cX+amp,yy,.05]);pCB.push([cX-amp,yy,.05]);pCL.push([cX+ph*amp,yy,.08]);
   }
   setLine(g.cEnvA,pCA);setLine(g.cEnvB,pCB);setLine(g.cLive,pCL);
   g.cDiscs.forEach((d,idx)=>{
    d.visible=true;const u=(idx+1)/10,amp=Math.sin(K.n*Math.PI*.5*u);
    d.position.set(cX,yBot+u*H+ph*amp*.11,0);
   });
   for(let i=0;i<11;i++){
    if(i<=K.n){
     const u=i/K.n,isN=(i%2===0),m=g.cMarks[i];
     m.visible=true;relabel(m,isN?'N':'A',isN?(dark?'#ff8a80':'#c0392b'):(dark?'#4ade80':'#15803d'),bg);
     m.position.set(cX+.58,yBot+u*H,.08);
    }else g.cMarks[i].visible=false;
   }
  }else{
   g.cEnvA.visible=g.cEnvB.visible=false;g.cLive.visible=true;
   const pCL=[];
   for(let i=0;i<=60;i++){const u=i/60,yy=yBot+u*H,amp=Math.sin(K.n*Math.PI*.5*u)*.22;pCL.push([cX+amp,yy,.06])}
   setLine(g.cLive,pCL);
   g.cDiscs.forEach(d=>{d.visible=false});
   g.cMarks.forEach(m=>{m.visible=false});
   g.lNoRes.visible=true;
   relabel(g.lNoRes,A?'لا رنين (n زوجي)':'No resonance',dark?'#ff8a80':'#c0392b',bg);
   g.lNoRes.position.set(cX,yBot+H*.52,.45);
  }
  relabel(g.lClosed,A?'مغلق ('+LRI(K.fracClosed)+')':'Closed ('+K.fracClosed+')',dark?'#fbbf24':'#b45309',bg);
  g.lClosed.position.set(cX,yTop+.32,0);
  relabel(g.lOpen,A?'مفتوح ('+LRI(K.fracOpen)+')':'Open ('+K.fracOpen+')',dark?'#60a5fa':'#1d4ed8',bg);
  g.lOpen.position.set(oX,yTop+.32,0);
  relabel(g.lLen,'L = '+nf(K.L,2)+' m',dark?'#cbd5e1':'#334155',bg);
  g.lLen.position.set(-.05,yBot-.34,.1);
 },
 observer(){return clear({pos:[.5,.3,6.4],look:[0,.1,0]},.7)},
 zoom(){return clear({pos:[.3,.35,4.3],look:[0,.15,0]},.55)},
 ride(){return clear({pos:[2.3,.4,5.2],look:[-.1,.1,0]},.65)}
};
const PIP_SPEC={id:'pipes',lang:'en',cam:'observer',title:{en:'Air columns',ar:'الأعمدة الهوائية'},
 ui:{en:{ride:'Side angle'},ar:{ride:'زاوية جانبية'}},
 alt:{en:'A closed pipe (sealed bottom, open top) and an open pipe (open both ends) side by side, showing standing sound wave displacement nodes (N) and antinodes (A).',ar:'أنبوب مغلق من طرف ومفتوح من الآخر بجانب أنبوب مفتوح الطرفين يوضحان عقد الإزاحة (N) وبطونها (A) للموجات الصوتية الموقوفة.'},
 params:[
  {id:'n',hero:true,label:{en:'Harmonic number n',ar:'رقم التوافقي '+LRI('n')},min:1,max:5,step:1,value:1,fmt:(v,L)=>v===1?(L==='ar'?'1 (النغمة الأساسية)':'1 (lowest / fundamental)'):('n = '+v)},
  {id:'L',label:{en:'Pipe length L',ar:'طول الأنبوب '+LRI('L')},min:.20,max:1.00,step:.01,value:.39,fmt:v=>(+v).toFixed(2)+' m'},
  {id:'v',label:{en:'Sound speed v',ar:'سرعة الصوت '+LRI('v')},min:331,max:360,step:1,value:343,fmt:v=>v+' m/s'},
  {id:'sel',label:{en:'Pipe to play',ar:'الأنبوب المسموع'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v===0?(L==='ar'?'الأنبوب المفتوح':'Open pipe'):(L==='ar'?'الأنبوب المغلق':'Closed pipe')}
 ],
 elements:[
  {id:'open',label:{en:'Open pipe (λ/2, λ, 3λ/2)',ar:'أنبوب مفتوح ('+LRI('λ/2, λ, 3λ/2')+')'},note:{en:'Open at both ends (antinode A at each end), so all harmonics resonate: L = λ/2, λ, 3λ/2… For L = 0.39 m at n = 1, λ = 0.78 m.',ar:'مفتوح الطرفين (بطن إزاحة A عند كل طرف)، لذا ترنّ جميع التوافقيات: '+LRI('L = λ/2, λ, 3λ/2')+'. عند '+LRI('L = 0.39 m')+' يكون '+LRI('λ = 0.78 m')+'.'}},
  {id:'closed',label:{en:'Closed pipe (λ/4, 3λ/4, 5λ/4)',ar:'أنبوب مغلق ('+LRI('λ/4, 3λ/4, 5λ/4')+')'},note:{en:'Closed at one end (node N) and open at the other (antinode A): only odd harmonics resonate (n = 1, 3, 5 → L = λ/4, 3λ/4, 5λ/4).',ar:'مغلق من طرف (عقدة N) ومفتوح من الآخر (بطن A): ترنّ التوافقيات الفردية فقط ('+LRI('n = 1, 3, 5 → L = λ/4, 3λ/4, 5λ/4')+').'}},
  {id:'nodes',label:{en:'Nodes (N) & antinodes (A)',ar:'العقد (N) والبطون (A)'},note:{en:'Air molecules cannot move through a sealed cap (displacement node N), while air oscillates freely at an open mouth (displacement antinode A).',ar:'لا تستطيع جزيئات الهواء اختراق الغطاء المغلق فتتكون عقدة إزاحة (N)، بينما تهتز بأكبر سعة عند الفوهة المفتوحة فتتكون بطن إزاحة (A).'}}
 ],
 beats:[
  {label:{en:'0.39 m open pipe: lowest note λ = 0.78 m',ar:'أنبوب مفتوح '+LRI('0.39 m')+': النغمة الأساسية '+LRI('λ = 0.78 m')},cam:'observer',reset:true,set:{n:1,L:.39,v:343,sel:0},play:true,focus:'open',
   caption:{en:'An open pipe 0.39 m long has a displacement antinode (A) at both open ends and one node (N) in the middle: L = λ/2, so λ = 2 × 0.39 = 0.78 m (f ≈ 440 Hz). Beside it, a 0.39 m closed pipe has L = λ/4 → λ = 1.56 m (220 Hz, one octave lower)!',ar:'أنبوب مفتوح طوله '+LRI('0.39 m')+' له بطن إزاحة (A) عند طرفيه وعقدة (N) في الوسط: '+LRI('L = λ/2')+' أي '+LRI('λ = 0.78 m')+'. أما الأنبوب المغلق المساوي له في الطول فله '+LRI('L = λ/4')+' أي '+LRI('λ = 1.56 m')+'!'}},
  {label:{en:'Even harmonic n = 2: open resonates, closed does not!',ar:'التوافقي الزوجي '+LRI('n = 2')+': يرنّ المفتوح ولا يرنّ المغلق!'},cam:'observer',reset:false,set:{n:2,L:.39,v:343,sel:0},play:true,focus:'closed',
   caption:{en:'Switch to n = 2: the open pipe fits one full wavelength (L = λ = 0.39 m, 879 Hz), while the closed pipe CANNOT resonate because an even harmonic puts a node at the open mouth!',ar:'عند '+LRI('n = 2')+' يتسع الأنبوب المفتوح لطول موجي كامل ('+LRI('L = λ = 0.39 m')+')، بينما لا يحدث رنين في الأنبوب المغلق لأن التوافقيات الزوجية لا تحقق بطنًا عند الطرف المفتوح!'}},
  {label:{en:'3rd harmonic (n = 3): 3λ/4 closed vs 3λ/2 open',ar:'التوافقي الثالث ('+LRI('n = 3')+'): '+LRI('3λ/4')+' للمغلق و '+LRI('3λ/2')+' للمفتوح'},cam:'observer',reset:false,set:{n:3,L:.39,v:343,sel:1},play:true,focus:'closed',
   caption:{en:'At odd harmonic n = 3, BOTH pipes resonate again! The closed pipe fits L = 3λ/4 (λ = 0.52 m, 660 Hz) and the open pipe fits L = 3λ/2 (λ = 0.26 m, 1319 Hz). Press Play this harmonic!',ar:'عند التوافقي الفردي '+LRI('n = 3')+' يرنّ الأنبوبان معًا! يتكون في المغلق '+LRI('L = 3λ/4 (660 Hz)')+' وفي المفتوح '+LRI('L = 3λ/2 (1319 Hz)')+'. اضغط «شغّل هذا التوافقي»!'}},
  {label:{en:'5th harmonic (n = 5): L = 5λ/4 in closed pipe',ar:'التوافقي الخامس ('+LRI('n = 5')+'): '+LRI('L = 5λ/4')+' في المغلق'},cam:'zoom',reset:false,set:{n:5,L:.39,v:343,sel:1},play:true,focus:'nodes',
   caption:{en:'At n = 5, the closed pipe hits its third resonance L = 5λ/4 (3 nodes and 3 antinodes, λ = 0.312 m, 1099 Hz). Closed pipes give odd harmonics 1, 3, 5 only!',ar:'عند '+LRI('n = 5')+' يحقق الأنبوب المغلق رنينه الثالث '+LRI('L = 5λ/4')+' (ثلاث عقد وثلاث بطون، '+LRI('1099 Hz')+'). الأنابيب المغلقة تعطي التوافقيات الفردية فقط!'}}
 ],
 module:PIP
};

/* ======================= TAB 4: RESONANCE TUBE ======================= */
/* Book Example 2: a 392 Hz tuning fork over a resonance tube is loud at 21.0 cm and 65.3 cm.
   Gap ΔL = 65.3 − 21.0 = 44.3 cm = 0.443 m = λ/2 → λ = 0.886 m, v = fλ = 392 × 0.886 ≈ 347 m/s (warmer than 20 °C).
   Tube end correction e = λ/4 − 0.210 = 0.2215 − 0.2100 = 0.0115 m (1.15 cm), placing resonances at exact 21.0 cm & 65.3 cm! */
let tubLang='en',tubSnd=null,tubStrikeBtn=null,tubMarkBtn=null,tubClrBtn=null;
function tCalc(P,S){
 const vTrue=P.air===0?(392*0.886):P.air===1?343:331;
 const lamTrue=vTrue/P.f,eCm=1.15;
 const r1=lamTrue*25-eCm,r2=lamTrue*75-eCm,r3=lamTrue*125-eCm;
 const peaks=[r1,r2,r3].filter(r=>r>2&&r<84);
 let dMin=99,nearIdx=0;
 peaks.forEach((r,i)=>{const d=Math.abs(P.Lcm-r);if(d<dMin){dMin=d;nearIdx=i+1}});
 const loud=1/(1+Math.pow(dMin/1.75,2));
 const mks=S?S.marks:[];
 let gapCm=null,lamMeas=null,vMeas=null;
 if(mks.length===2){
  gapCm=Math.abs(mks[1]-mks[0]);
  lamMeas=2*(gapCm/100);
  vMeas=P.f*lamMeas;
 }
 return {vTrue,lamTrue,r1,r2,r3,peaks,dMin,nearIdx,loud,gapCm,lamMeas,vMeas};
}
function syncTubBtns(){
 if(!tubStrikeBtn||!tubMarkBtn||!tubClrBtn)return;
 const A=tubLang==='ar';
 tubStrikeBtn.textContent=A?'اطرق الشوكة':'Strike the fork';
 tubMarkBtn.textContent=A?'سجّل موضع الرنين':'Mark loud point';
 tubClrBtn.textContent=A?'مسح':'Clear';
 tubStrikeBtn.setAttribute('aria-label',A?'اطرق الشوكة الرنانة لمدة 1.5 ثانية':'Strike the tuning fork for 1.5 seconds');
 tubMarkBtn.setAttribute('aria-label',A?'تسجيل طول عمود الهواء الحالي كموضع رنين':'Mark current air column length as a loud point');
 tubClrBtn.setAttribute('aria-label',A?'مسح العلامات المسجلة':'Clear marked loud positions');
}
function bindTubBtns(){
 const host=$('#p-tube'),trp=host&&host.querySelector('.transport'),kit=window.__snTube;
 if(!trp||!kit||kit.__tubBound)return;kit.__tubBound=true;
 tubStrikeBtn=document.createElement('button');tubStrikeBtn.type='button';tubStrikeBtn.className='btn';tubStrikeBtn.id='strikeForkBtn';
 tubMarkBtn=document.createElement('button');tubMarkBtn.type='button';tubMarkBtn.className='btn';tubMarkBtn.id='markLoudBtn';
 tubClrBtn=document.createElement('button');tubClrBtn.type='button';tubClrBtn.className='btn';tubClrBtn.id='clrLoudBtn';
 tubStrikeBtn.onclick=()=>TUB.act('strike',kit.state,kit.P);
 tubMarkBtn.onclick=()=>TUB.act('mark',kit.state,kit.P);
 tubClrBtn.onclick=()=>TUB.act('clear',kit.state,kit.P);
 trp.appendChild(tubStrikeBtn);trp.appendChild(tubMarkBtn);trp.appendChild(tubClrBtn);syncTubBtns();
}
const TUB={
 init(){return {t:0,ring:.8,marks:[],lastDragMs:0,sndHint:0}},
 onParam(id,v,S,P){
  if(id==='f'||id==='air')S.marks=[];
  if(id==='Lcm'){
   S.ring=Math.max(S.ring,.45);
   const now=typeof performance!=='undefined'?performance.now():Date.now();
   if(tubSnd&&tubSnd.on&&now-S.lastDragMs>140){
    S.lastDragMs=now;
    const K=tCalc(P,S);
    tubSnd.blip(clampF(P.f),.13,clampV(.003+.045*K.loud));
   }
  }
 },
 act(name,S,P){
  const K=tCalc(P,S);
  if(name==='strike'){
   S.ring=1.5;
   const vol=.004+.046*K.loud;
   if(!playTone(tubSnd,P.f,1.5,vol))S.sndHint=2.4;
  }
  if(name==='mark'){
   const v=+P.Lcm.toFixed(1);
   if(S.marks.some(m=>Math.abs(m-v)<.8))return;
   if(S.marks.length<2){S.marks.push(v);S.marks.sort((a,b)=>a-b)}
   else{S.marks=[S.marks[1],v].sort((a,b)=>a-b)}
  }
  if(name==='markEx2')S.marks=[21.0,65.3];
  if(name==='clear')S.marks=[];
 },
 step(dt,P,S,snd){
  tubSnd=snd;
  S.t+=dt;
  if(S.ring>0)S.ring=Math.max(0,S.ring-dt);
  if(S.sndHint>0)S.sndHint=Math.max(0,S.sndHint-dt);
 },
 readout(S,P,L){
  tubLang=L;syncTubBtns();
  const A=ar(L),K=tCalc(P,S),pct=Math.round(K.loud*100);
  return [
   [A?'عمود الهواء '+LRI('L'):'Air column L',nf(P.Lcm,1)+' cm ('+nf(P.Lcm/100,3)+' m)'],
   [A?'تردد الشوكة '+LRI('f'):'Tuning fork f',nf(P.f,0)+' Hz'],
   [A?'شدة الرنين':'Loudness',pct+'%'+(K.loud>.72?(A?' (عالٍ!)':' (LOUD!)'):'')],
   [A?'الموضعان المسجلان':'Marked L₁, L₂',S.marks.length?S.marks.map(m=>nf(m,1)+' cm').join(' , '):(A?'اضغط سجّل':'Press Mark')],
   [A?'الطول الموجي '+LRI('λ = 2ΔL'):'Measured λ = 2ΔL',K.lamMeas!=null?(nf(K.lamMeas,3)+' m'):'—'],
   [A?'السرعة '+LRI('v = fλ'):'Measured v = fλ',K.vMeas!=null?('≈ '+nf(K.vMeas,0)+' m/s'):'—']
  ];
 },
 badge(S,P,L){
  tubLang=L;syncTubBtns();
  const K=tCalc(P,S);
  if(K.vMeas!=null)return tr(L,`λ = ${nf(K.lamMeas,3)} m → v ≈ ${nf(K.vMeas,0)} m/s`,
   LRI(`λ = ${nf(K.lamMeas,3)} m → v ≈ ${nf(K.vMeas,0)} m/s`));
  return tr(L,`${P.f} Hz · L = ${nf(P.Lcm,1)} cm · ${Math.round(K.loud*100)}%`,
   LRI(`${P.f} Hz · L = ${nf(P.Lcm,1)} cm · ${Math.round(K.loud*100)}%`));
 },
 hud(x,V,C,S,P,L,hi){
  tubLang=L;const A=ar(L),B=boxes(V,1)[0],K=tCalc(P,S),mob=V.w<640;
  /* Loudness meter + marked positions panel */
  panel(x,B,C,hi==='loud',A?'مقياس شدة الصوت وعلامات الرنين':'Loudness meter & marked points',A);
  const gx=B.x+12,gw=B.w-24,yBar=B.y+(mob?22:28),bh=mob?14:22;
  x.save();x.direction='ltr';
  x.fillStyle=alpha2(C.ink,.09);x.fillRect(gx,yBar,gw,bh);
  const bCol=K.loud>.72?(C.ok||'#1E8A55'):K.loud>.3?(C.brass||'#B8913A'):(C.muted||'#64748b');
  x.fillStyle=bCol;x.fillRect(gx,yBar,gw*K.loud,bh);
  x.strokeStyle=C.line;x.lineWidth=1;x.strokeRect(gx,yBar,gw,bh);
  const loudTxt=K.loud>.72?(A?'صوت عالٍ! (رنين)':'LOUD! (Resonance)'):(A?'صوت خافت':'Quiet');
  x.fillStyle=C.ink;x.font='700 '+(mob?'9.5':'11')+'px '+(A?'system-ui':'"IBM Plex Mono",monospace');
  x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
  x.fillText((A?'الشدة: ':'Loudness: ')+LRI(Math.round(K.loud*100)+'%')+' · '+loudTxt,A?B.x+B.w-12:gx,yBar+bh+(mob?15:18),gw);
  const yM=yBar+bh+(mob?32:38);
  x.fillStyle=C.muted;x.font='600 '+(mob?'9.5':'11')+'px '+(A?'system-ui':'var(--body,system-ui)');
  const mLine=S.marks.length===2
   ?(A?`العلامتان: ${LRI(nf(S.marks[0],1)+' cm')} و ${LRI(nf(S.marks[1],1)+' cm')} ← الفجوة ${LRI(nf(K.gapCm,1)+' cm')}`
      :`Marks: ${nf(S.marks[0],1)} & ${nf(S.marks[1],1)} cm → gap = ${nf(K.gapCm,1)} cm`)
   :S.marks.length===1
   ?(A?`العلامة 1: ${LRI(nf(S.marks[0],1)+' cm')} — اخفض الماء وسجّل الثانية!`
      :`Mark 1: ${nf(S.marks[0],1)} cm — lower water to find 2nd peak!`)
   :(A?`اخفض الماء واضغط «سجّل موضع الرنين» عند أعلى صوت.`
      :`Lower water and press "Mark loud point" at each peak.`);
  x.fillText(mLine,A?B.x+B.w-12:gx,yM,gw);
  x.restore();
  if(S.sndHint>0)drawHintPill(x,V,C,A,A?'الصوت متوقف — اضغط «الصوت: متوقف» بالأسفل للسماع':'Sound is off — press "Sound: off" below to hear');
  const rows=K.vMeas!=null?[
   {t:`ΔL = L₂ − L₁ = ${nf(S.marks[1],1)} − ${nf(S.marks[0],1)} = ${nf(K.gapCm,1)} cm = ${nf(K.gapCm/100,3)} m = λ/2`,k:1,sm:true},
   {t:`λ = 2 × ${nf(K.gapCm/100,3)} = ${nf(K.lamMeas,3)} m → v = fλ = ${P.f} × ${nf(K.lamMeas,3)} = ${nf(K.vMeas,1)} ≈ ${nf(K.vMeas,0)} m/s`,k:2,sm:true}
  ]:[
   {t:'ΔL = L₂ − L₁ = λ ÷ 2   →   λ = 2(L₂ − L₁)   →   v = fλ'},
   A?{t:`المثال 2 (${LRI('392 Hz')}): رنين عند ${LRI('21.0 cm')} و ${LRI('65.3 cm')} ← ${LRI('λ = 0.886 m, v ≈ 347 m/s')}`,ar:true,k:3,sm:true}
    :{t:`Example 2 (392 Hz): loud at 21.0 cm & 65.3 cm → λ = 0.886 m, v ≈ 347 m/s`,k:3,sm:true}
  ];
  eqBox(x,V,C,A?'حساب الطول الموجي وسرعة الصوت (المثال 2)':'Finding λ and v = fλ from two loud points',rows,A,hi==='gap');
 },
 draw2d(x,V,C,S,P){
  const wide=V.w>=640,W3=wide?Math.min(340,V.w*.37):0,K=tCalc(P,S);
  const cx=wide?(V.w-W3)*.44:V.w*.46,yRim=wide?78:138,tH=Math.min(wide?275:205,V.h-yRim-(wide?116:106)),tw=wide?58:46;
  const pxCm=tH/85,yWat=yRim+P.Lcm*pxCm,ph=Math.cos(TAU*3.2*S.t)*(REDUCED?.7:1);
  x.save();x.direction='ltr';
  /* Tuning fork above rim */
  const vib=(S.ring>0?.8+.2*K.loud:.25)*ph*2.6;
  x.strokeStyle=C.dark?'#cbd5e1':'#475569';x.lineWidth=3.5;x.lineCap='round';
  x.beginPath();
  x.moveTo(cx,yRim-46);x.lineTo(cx,yRim-34);
  x.moveTo(cx-10,yRim-34);x.lineTo(cx+10,yRim-34);
  x.moveTo(cx-10,yRim-34);x.lineTo(cx-10-vib,yRim-12);
  x.moveTo(cx+10,yRim-34);x.lineTo(cx+10+vib,yRim-12);
  x.stroke();
  x.fillStyle=C.ink;x.font='700 10.5px "IBM Plex Mono",monospace';x.textAlign='left';
  x.fillText(P.f+' Hz',cx+18,yRim-24);
  /* Sound arcs when loud */
  if(K.loud>.25&&!REDUCED){
   for(let i=1;i<=3;i++){
    x.strokeStyle=alpha2(C.ok||'#1E8A55',K.loud*(.75-i*.18));x.lineWidth=2;
    x.beginPath();x.arc(cx,yRim-4,16+i*10,-Math.PI*.82,-Math.PI*.18);x.stroke();
   }
  }
  /* Water fill from yWat to bottom yRim + tH */
  x.fillStyle=alpha2('#0284c7',C.dark?.55:.38);
  x.fillRect(cx-tw/2,yWat,tw,(yRim+tH)-yWat);
  x.strokeStyle='#0284c7';x.lineWidth=2;
  x.beginPath();x.moveTo(cx-tw/2,yWat);x.lineTo(cx+tw/2,yWat);x.stroke();
  /* Standing wave inside air column [yRim .. yWat] scaled by loudness */
  const airH=Math.max(4,yWat-yRim),ampMax=tw*.40*(.12+.88*K.loud);
  const qWave=K.nearIdx===2?1.5:K.nearIdx===3?2.5:.5; /* 1/4, 3/4, 5/4 wavelength */
  [-1,1].forEach(sg=>{
   x.strokeStyle=alpha2(C.ok||'#1E8A55',.25+.55*K.loud);x.lineWidth=1.4;x.setLineDash([4,3]);
   x.beginPath();
   for(let i=0;i<=48;i++){const u=i/48,yy=yWat-u*airH,dx=sg*Math.sin(qWave*Math.PI*u)*ampMax;i===0?x.moveTo(cx+dx,yy):x.lineTo(cx+dx,yy)}
   x.stroke();x.setLineDash([]);
  });
  x.strokeStyle=K.loud>.65?(C.ok||'#1E8A55'):(C.a||'#2F6FD0');x.lineWidth=2.3;
  x.beginPath();
  for(let i=0;i<=48;i++){const u=i/48,yy=yWat-u*airH,dx=ph*Math.sin(qWave*Math.PI*u)*ampMax;i===0?x.moveTo(cx+dx,yy):x.lineTo(cx+dx,yy)}
  x.stroke();
  /* Glass tube outline */
  x.strokeStyle=C.dark?'#94a3b8':'#334155';x.lineWidth=2.4;
  x.beginPath();x.moveTo(cx-tw/2,yRim);x.lineTo(cx-tw/2,yRim+tH);x.lineTo(cx+tw/2,yRim+tH);x.lineTo(cx+tw/2,yRim);x.stroke();
  /* Graduated cm ruler (0 to 80 cm downward from rim) */
  const rx=cx-tw/2-14;
  x.strokeStyle=C.muted;x.lineWidth=1.3;x.beginPath();x.moveTo(rx,yRim);x.lineTo(rx,yRim+tH);x.stroke();
  for(let cm=0;cm<=80;cm+=20){
   const yy=yRim+cm*pxCm;
   x.beginPath();x.moveTo(rx-5,yy);x.lineTo(rx+3,yy);x.stroke();
   x.fillStyle=C.ink;x.font='700 10px "IBM Plex Mono",monospace';x.textAlign='right';
   x.fillText(cm+' cm',rx-7,yy+3.5);
  }
  /* Current L label (hidden when coinciding with a marked L₁/L₂ pin so labels never overlap) + marked pins */
  const nearMark=S.marks.some(m=>Math.abs(m-P.Lcm)<4.5);
  x.font='700 10.5px "IBM Plex Mono",monospace';x.textAlign='left';
  if(!nearMark){
   x.fillStyle='#0284c7';
   x.fillText('L = '+nf(P.Lcm,1)+' cm',cx+tw/2+8,yWat+4);
  }
  S.marks.forEach((m,i)=>{
   const ym=yRim+m*pxCm;
   arrow(x,cx+tw/2+26,ym,cx+tw/2+3,ym,C.brass||'#B8913A',2);
   x.fillStyle=C.brass||'#B8913A';x.fillText(`L${i===0?'₁':'₂'} = ${nf(m,1)} cm`,cx+tw/2+30,ym+3.5);
  });
  x.restore();
 },
 three:null
};
const GT={};
TUB.three={fov:()=>44,
 build(TH,sc){
  lights(TH,sc);const g=GT;
  g.floor=new TH.Mesh(new TH.BoxGeometry(7.2,.16,4.4),new TH.MeshStandardMaterial({color:0xe2e8f0,roughness:.86}));
  g.floor.position.set(0,-2.02,0);sc.add(g.floor);
  const standM=new TH.MeshStandardMaterial({color:0x334155,metalness:.55,roughness:.38});
  const base=new TH.Mesh(new TH.BoxGeometry(2.8,.12,1.3),standM);base.position.set(-.85,-1.90,0);sc.add(base);
  const rod=new TH.Mesh(new TH.CylinderGeometry(.06,.06,4.15,16),standM);rod.position.set(-2.10,.15,0);sc.add(rod);
  const clamp=new TH.Mesh(new TH.BoxGeometry(2.16,.08,.10),standM);clamp.position.set(-1.05,1.98,0);sc.add(clamp);
  /* Tuning fork at top rim yRim = 1.45 */
  const forkM=new TH.MeshStandardMaterial({color:0x94a3b8,metalness:.82,roughness:.2});
  const stem=new TH.Mesh(new TH.CylinderGeometry(.035,.035,.34,14),forkM);stem.position.set(0,1.95,0);sc.add(stem);
  const yoke=new TH.Mesh(new TH.BoxGeometry(.26,.05,.06),forkM);yoke.position.set(0,1.78,0);sc.add(yoke);
  g.tineL=new TH.Mesh(new TH.BoxGeometry(.04,.32,.06),forkM);g.tineL.position.set(-.11,1.61,0);sc.add(g.tineL);
  g.tineR=new TH.Mesh(new TH.BoxGeometry(.04,.32,.06),forkM);g.tineR.position.set(.11,1.61,0);sc.add(g.tineR);
  /* Sculta stand and tuning fork. The two prongs keep their meshes, so they still vibrate. */
  const tines=[g.tineL,g.tineR];
  ModelKit.mount(TH,'resonance-stand',()=>!!tines[0].parent,parts=>{
   [base,rod,clamp,stem,yoke].forEach(m=>m.visible=false);
   // This lab has no environment light, so keep the lab's own materials (metal would render black).
   const chromeM=new TH.MeshStandardMaterial({color:0x8b98a8,metalness:.45,roughness:.32});
   const knobM=new TH.MeshStandardMaterial({color:0x1f2937,roughness:.6});
   [['base',standM],['feet',knobM],['rod',chromeM],['boss',standM],['arm',chromeM],['screws',knobM],['fork',forkM]].forEach(([k,m])=>{parts[k].material=m;sc.add(parts[k])});
   tines.forEach(t=>{t.geometry=parts.tine.geometry;t.userData.keepShape=true});
  });
  /* Glass resonance cylinder: yRim = 1.42 down to yBot = -1.81 (3.23 world units = 85 cm -> 0.038 u/cm) */
  const glassM=new TH.MeshStandardMaterial({color:0xbae6fd,transparent:true,opacity:.24,roughness:.15,side:TH.DoubleSide});
  g.tube=new TH.Mesh(new TH.CylinderGeometry(.34,.34,3.23,26,1,true),glassM);
  g.tube.position.set(0,-.195,0);sc.add(g.tube);
  /* Water column inside cylinder */
  g.water=new TH.Mesh(new TH.CylinderGeometry(.325,.325,1,24),new TH.MeshStandardMaterial({color:0x0284c7,transparent:true,opacity:.68,roughness:.2}));
  sc.add(g.water);
  /* Graduated ruler beside tube (tick marks aligned with water level; labels clear of stand pole at x = -2.10, drawn on top) */
  const rul=new TH.Mesh(new TH.BoxGeometry(.20,3.26,.04),new TH.MeshStandardMaterial({color:0xfef3c7,roughness:.72}));
  rul.position.set(-.64,-.195,0);sc.add(rul);
  g.rulLbls=[];
  for(let cm=0;cm<=80;cm+=20){
   const yy=1.42-cm*.038;
   const tk=new TH.Mesh(new TH.BoxGeometry(.14,.018,.05),standM);tk.position.set(-.59,yy,.01);sc.add(tk);
   const lb=label3(TH,cm+' cm','#1e293b',.22);lb.position.set(-1.06,yy,.08);lb.material.depthTest=false;lb.renderOrder=5;sc.add(lb);
   g.rulLbls.push({sp:lb,cm});
  }
  /* Standing wave curves inside air column */
  g.wA=dashLine(TH,0x1e8a55,49);g.wB=dashLine(TH,0x1e8a55,49);g.wLive=dashLine(TH,0x22c55e,49);
  sc.add(g.wA,g.wB,g.wLive);
  /* Mouth resonance glow ring */
  g.halo=new TH.Mesh(new TH.TorusGeometry(.42,.03,10,28),new TH.MeshBasicMaterial({color:0x22c55e,transparent:true,opacity:0}));
  g.halo.rotation.x=Math.PI/2;g.halo.position.set(0,1.43,0);sc.add(g.halo);
  /* Labels & student mark pins */
  g.lFork=label3(TH,'392 Hz','#1e293b',.25);sc.add(g.lFork);
  g.lWat=label3(TH,'L = 21.0 cm','#0284c7',.25);sc.add(g.lWat);
  g.m1=label3(TH,'L₁','#b45309',.25);g.m1.visible=false;sc.add(g.m1);
  g.m2=label3(TH,'L₂','#b45309',.25);g.m2.visible=false;sc.add(g.m2);
 },
 update(TH,S,P,C){
  const g=GT,dark=C.dark,bg=dark?'rgba(15,24,34,.86)':'rgba(255,255,255,.90)',K=tCalc(P,S);
  g.floor.material.color.set(dark?'#18232c':'#e2e8f0');
  const yRim=1.42,yBot=-1.81,uCm=.038,yWat=Math.max(yBot+.05,yRim-P.Lcm*uCm),wH=Math.max(.04,yWat-yBot);
  g.water.scale.set(1,wH,1);g.water.position.set(0,yBot+wH/2,0);
  const ph=Math.cos(TAU*3.4*S.t)*(REDUCED?.7:1),vib=(S.ring>0?1:.3)*ph*.028;
  g.tineL.position.x=-.11-vib;g.tineR.position.x=.11+vib;
  g.halo.material.opacity=REDUCED?0:K.loud*.82;
  const hs=1+(REDUCED?0:Math.abs(ph)*K.loud*.22);g.halo.scale.set(hs,hs,1);
  /* Standing wave envelope from yWat (node) to yRim (antinode) */
  const airH=Math.max(.08,yRim-yWat),amp=.27*(.14+.86*K.loud),qWave=K.nearIdx===2?1.5:K.nearIdx===3?2.5:.5;
  const pA=[],pB=[],pL=[];
  for(let i=0;i<=48;i++){
   const u=i/48,yy=yWat+u*airH,dx=Math.sin(qWave*Math.PI*u)*amp;
   pA.push([dx,yy,.05]);pB.push([-dx,yy,.05]);pL.push([ph*dx,yy,.08]);
  }
  setLine(g.wA,pA);setLine(g.wB,pB);setLine(g.wLive,pL);
  g.rulLbls.forEach(({sp,cm})=>relabel(sp,cm+' cm',dark?'#e2e8f0':'#1e293b',bg));
  relabel(g.lFork,P.f+' Hz',dark?'#e2e8f0':'#1e293b',bg);g.lFork.position.set(.58,1.76,0);
  const nearMark=S.marks.some(m=>Math.abs(m-P.Lcm)<5.5);
  g.lWat.visible=!nearMark;
  if(!nearMark){relabel(g.lWat,'L = '+nf(P.Lcm,1)+' cm',dark?'#38bdf8':'#0369a1',bg);g.lWat.position.set(.92,yWat,.12)}
  [g.m1,g.m2].forEach((sp,i)=>{
   if(S.marks[i]!=null){
    sp.visible=true;
    relabel(sp,`L${i===0?'₁':'₂'} = ${nf(S.marks[i],1)} cm`,dark?'#fbbf24':'#b45309',bg);
    sp.position.set(.96,yRim-S.marks[i]*uCm,.08);
   }else sp.visible=false;
  });
 },
 observer(){return clear({pos:[.6,.2,6.2],look:[0,-.05,0]},.7)},
 zoom(S,P){const yw=1.42-P.Lcm*.038;return clear({pos:[.4,(1.42+yw)/2,3.9],look:[0,(1.42+yw)/2,0]},.55)},
 ride(){return clear({pos:[2.2,.8,4.9],look:[0,.1,0]},.65)}
};
const TUB_SPEC={id:'tube',lang:'en',cam:'observer',title:{en:'Resonance tube',ar:'أنبوب الرنين'},
 ui:{en:{ride:'Side angle'},ar:{ride:'زاوية جانبية'}},
 alt:{en:'A vibrating 392 Hz tuning fork held over a glass tube partly filled with water. Lowering the water finds loud resonance points at 21.0 cm and 65.3 cm, separated by λ/2.',ar:'شوكة رنانة بتردد 392 Hz تهتز فوق أنبوب زجاجي مملوء جزئيًا بالماء. خفض مستوى الماء يكشف موضعي الصوت العالي عند 21.0 cm و 65.3 cm بفاصل λ/2.'},
 params:[
  {id:'Lcm',hero:true,label:{en:'Air column length L',ar:'طول عمود الهواء '+LRI('L')},min:5.0,max:80.0,step:.1,value:21.0,fmt:v=>(+v).toFixed(1)+' cm'},
  {id:'f',label:{en:'Tuning fork f',ar:'تردد الشوكة '+LRI('f')},min:256,max:512,step:1,value:392,fmt:v=>v+' Hz'},
  {id:'air',label:{en:'Air temperature',ar:'حالة الهواء'},min:0,max:2,step:1,value:0,fmt:(v,L)=>[[L==='ar'?'هواء المثال 2 الدافئ (≈ 347 m/s)':'Example 2 warm air (≈ 347 m/s)'],[L==='ar'?'هواء 20 °C (343 m/s)':'Air at 20 °C (343 m/s)'],[L==='ar'?'هواء 0 °C (331 m/s)':'Air at 0 °C (331 m/s)']][v][0]}
 ],
 elements:[
  {id:'loud',label:{en:'Loud resonance points',ar:'مواضع الرنين العالي'},note:{en:'Water acts as the closed end (node N). When L matches a quarter-wave resonance (~λ/4, ~3λ/4), the air column amplifies the tuning fork loudly!',ar:'يعمل سطح الماء كطرف مغلق (عقدة N). عندما يوافق طول الهواء شرط الرنين، يضخّم عمود الهواء صوت الشوكة الرنانة بوضوح!'}},
  {id:'gap',label:{en:'Half-wavelength gap (ΔL = λ/2)',ar:'فجوة نصف الطول الموجي ('+LRI('ΔL = λ/2')+')'},note:{en:'Because the top antinode sits slightly above the glass rim, subtracting two loud depths L₂ − L₁ cancels that rim offset and equals λ/2 exactly.',ar:'لأن بطن الموجة يتكون فوق حافة الزجاج قليلًا، فإن طرح الموضعين '+LRI('L₂ − L₁')+' يلغي أثر الحافة ويساوي '+LRI('λ/2')+' بدقة.'}}
 ],
 beats:[
  {label:{en:'Example 2: 1st loud point at 21.0 cm (392 Hz)',ar:'المثال 2: الموضع العالي الأول عند '+LRI('21.0 cm (392 Hz)')},cam:'observer',reset:true,set:{Lcm:21.0,f:392,air:0},play:true,focus:'loud',
   caption:{en:'Hold a vibrating 392 Hz tuning fork over the water tube. At L₁ = 21.0 cm, the air column hits its first quarter-wave resonance (100% loudness)! Press Strike the fork (with Sound on) and Mark loud point.',ar:'ضع شوكة رنانة بتردد '+LRI('392 Hz')+' فوق الأنبوب. عند '+LRI('L₁ = 21.0 cm')+' يحدث الرنين الأول ويشتد الصوت! اضغط «اطرق الشوكة» ثم «سجّل موضع الرنين».'}},
  {label:{en:'Between resonances (43.0 cm): quiet!',ar:'بين موضعي الرنين ('+LRI('43.0 cm')+'): صوت خافت!'},cam:'observer',reset:false,set:{Lcm:43.0,f:392,air:0},play:true,focus:'loud',
   caption:{en:'Lower the water to 43.0 cm (halfway between λ/4 and 3λ/4). Reflected waves cancel out at the mouth, so the loudness drops to ~1%!',ar:'اخفض الماء إلى '+LRI('43.0 cm')+' (في المنتصف بين موضعي الرنين). تلغي الموجات المنعكسة بعضها عند الفوهة فيخفت الصوت تمامًا!'}},
  {label:{en:'2nd loud point at 65.3 cm → v = fλ ≈ 347 m/s',ar:'الموضع الثاني عند '+LRI('65.3 cm')+' ← '+LRI('v = fλ ≈ 347 m/s')},cam:'observer',reset:false,set:{Lcm:65.3,f:392,air:0},act:'markEx2',play:true,focus:'gap',
   caption:{en:'Keep lowering the water to L₂ = 65.3 cm: the second loud resonance (3λ/4) rings out! The gap is 65.3 − 21.0 = 44.3 cm = 0.443 m = λ/2, so λ = 0.886 m and v = 392 × 0.886 ≈ 347 m/s (warmer than 20 °C).',ar:'استمر في خفض الماء حتى '+LRI('L₂ = 65.3 cm')+': يعود الصوت عاليًا! الفجوة '+LRI('65.3 − 21.0 = 44.3 cm = λ/2')+'، إذن '+LRI('λ = 0.886 m')+' و '+LRI('v = 392 × 0.886 ≈ 347 m/s')+' (أدفأ من '+LRI('20 °C')+').'}}
 ],
 module:TUB
};

/* ======================= TAB 5: CHALLENGE (10 randomized GEN questions) ======================= */
let chalLang='en';
const cTr=(e,a)=>chalLang==='ar'?a:e,uOpt=(r,w,u,f)=>{const o=uniq(r,w,u,f);return chalLang==='ar'?o.map(LRI):o};
const GEN=[
 /* 1. Doppler: source moving TOWARD stationary listener (Example 1 style; wrong sign trap) */
 ()=>{const fs=pick([440,512,523,600,680]),vs=pick([18.0,22.0,24.6,30.0]),v=343,fd=fs*v/(v-vs),f=x=>nf(x,0);
  return [cTr(`A ${fs} Hz sound source moves toward a stationary listener at ${vs.toFixed(1)} m/s in 20 °C air (v = 343 m/s). What frequency fd does the listener hear?`,
              `يتحرك مصدر صوتي تردده ${LRI(fs+' Hz')} نحو مستمع ساكن بسرعة ${LRI(vs.toFixed(1)+' m/s')} في هواء درجته ${LRI('20 °C')} (${LRI('v = 343 m/s')}). ما التردد ${LRI('f_d')} الذي يسمعه المستمع؟`),
   uOpt(fd,[fs*v/(v+vs),fs*(v-vs)/v,fs+vs],' Hz',f),0,
   cTr(`Toward the listener makes vs = +${vs.toFixed(1)} m/s: fd = fs v ÷ (v − vs) = ${fs} × 343 ÷ (343 − ${vs.toFixed(1)}) ≈ ${f(fd)} Hz.`,
       `الحركة نحو المستمع تجعل ${LRI(`vₛ = +${vs.toFixed(1)} m/s`)}: ${LRI(`f_d = ${fs} × 343 ÷ (343 − ${vs.toFixed(1)}) ≈ ${f(fd)} Hz`)}.`)]},
 /* 2. Doppler: source moving AWAY from stationary listener (wrong sign trap gives higher pitch!) */
 ()=>{const fs=pick([400,500,523,650,750]),vs=pick([20.0,24.6,28.0,34.0]),v=343,fd=fs*v/(v+vs),f=x=>nf(x,0);
  return [cTr(`A train horn of frequency ${fs} Hz moves AWAY from a stationary listener at ${vs.toFixed(1)} m/s in air where v = 343 m/s. What frequency fd is heard?`,
              `يبتعد بوق قطار تردده ${LRI(fs+' Hz')} عن مستمع ساكن بسرعة ${LRI(vs.toFixed(1)+' m/s')} في هواء سرعته ${LRI('v = 343 m/s')}. ما التردد ${LRI('f_d')} المسموع؟`),
   uOpt(fd,[fs*v/(v-vs),fs*(v+vs)/v,fs-vs],' Hz',f),0,
   cTr(`Moving away from the detector means vs = −${vs.toFixed(1)} m/s: fd = ${fs} × 343 ÷ (343 − (−${vs.toFixed(1)})) = ${fs} × 343 ÷ ${(343+vs).toFixed(1)} ≈ ${f(fd)} Hz.`,
       `الابتعاد عن المستمع يجعل ${LRI(`vₛ = −${vs.toFixed(1)} m/s`)}: ${LRI(`f_d = ${fs} × 343 ÷ (343 + ${vs.toFixed(1)}) ≈ ${f(fd)} Hz`)}.`)]},
 /* 3. Doppler: choosing the signs of vs and vd (+ direction from source to detector) */
 ()=>{const c=pick([
   {en:'the source moves toward the detector and the detector moves toward the source',
    ar:'يتحرك المصدر نحو الكاشف ويتحرك الكاشف نحو المصدر',
    r:'vₛ > 0 and v_d < 0',w:['vₛ > 0 and v_d > 0','vₛ < 0 and v_d < 0','vₛ < 0 and v_d > 0'],
    exEn:'The positive direction points from source to detector: the source moves in the + direction (vₛ > 0), while the detector moves opposite to it toward the source (v_d < 0).',
    exAr:'الاتجاه الموجب هو من المصدر إلى الكاشف: يتحرك المصدر في الاتجاه الموجب ('+LRI('vₛ > 0')+') بينما يتحرك الكاشف عكسه نحو المصدر ('+LRI('v_d < 0')+').'},
   {en:'the source moves away from the detector while the detector chases the source (moves toward the source)',
    ar:'يبتعد المصدر عن الكاشف بينما يلاحقه الكاشف (يتحرك الكاشف نحو المصدر)',
    r:'vₛ < 0 and v_d < 0',w:['vₛ < 0 and v_d > 0','vₛ > 0 and v_d < 0','vₛ > 0 and v_d > 0'],
    exEn:'From source to detector is +: both the receding source and the chasing detector move opposite that arrow, so both vₛ < 0 and v_d < 0.',
    exAr:'الاتجاه الموجب من المصدر إلى الكاشف: كلاهما يتحرك عكس هذا السهم، لذا '+LRI('vₛ < 0')+' و '+LRI('v_d < 0')+'.'}
  ]);
  const opts=[c.r,...c.w].map(s=>chalLang==='ar'?LRI(s):s);
  return [cTr(`In fd = fs(v − vd)/(v − vs), the positive direction is from the source to the detector. Which signs are correct when ${c.en}?`,
              `في المعادلة ${LRI('f_d = fₛ(v − v_d)/(v − vₛ)')} يكون الاتجاه الموجب من المصدر إلى الكاشف. ما الإشارات الصحيحة عندما ${c.ar}؟`),
   opts,0,cTr(c.exEn,c.exAr)]},
 /* 4. Doppler calculation with BOTH source and listener moving (wrong sign on vd or vs traps) */
 ()=>{const fs=pick([500,600,700]),vs=pick([20,25,30]),vdMag=pick([10,15]),v=343;
  const fd=fs*(v+vdMag)/(v-vs),f=x=>nf(x,0);
  return [cTr(`An ambulance siren (${fs} Hz) moves toward a car at ${vs} m/s while the car drives toward the ambulance at ${vdMag} m/s (v = 343 m/s). What frequency does the driver hear?`,
              `تقترب سيارة إسعاف تردد صفارتها ${LRI(fs+' Hz')} بسرعة ${LRI(vs+' m/s')} نحو سيارة تتحرك بدورها نحو الإسعاف بسرعة ${LRI(vdMag+' m/s')} (${LRI('v = 343 m/s')}). ما التردد الذي يسمعه السائق؟`),
   uOpt(fd,[fs*(v-vdMag)/(v-vs),fs*(v+vdMag)/(v+vs),fs*(v-vdMag)/(v+vs)],' Hz',f),0,
   cTr(`With + from source to detector: vs = +${vs} m/s and vd = −${vdMag} m/s, so fd = ${fs} × (343 − (−${vdMag})) ÷ (343 − ${vs}) ≈ ${f(fd)} Hz.`,
       `بأخذ (+) من المصدر للمستمع: ${LRI(`vₛ = +${vs} m/s`)} و ${LRI(`v_d = −${vdMag} m/s`)}، إذن ${LRI(`f_d = ${fs} × (343 + ${vdMag}) ÷ (343 − ${vs}) ≈ ${f(fd)} Hz`)}.`)]},
 /* 5. Closed vs open pipe harmonics (closed pipe given even harmonics trap!) */
 ()=>{const f1=pick([110,150,220,250]);
  const r=`${f1} Hz, ${3*f1} Hz, ${5*f1} Hz`;
  const w=[`${f1} Hz, ${2*f1} Hz, ${3*f1} Hz`,`${2*f1} Hz, ${4*f1} Hz, ${6*f1} Hz`,`${f1/2} Hz, ${f1} Hz, ${1.5*f1} Hz`];
  const opts=[r,...w].map(s=>chalLang==='ar'?LRI(s):s);
  return [cTr(`A pipe closed at one end has a lowest resonant frequency (first harmonic) of ${f1} Hz. What are its first three resonant frequencies?`,
              `أنبوب مغلق من أحد طرفيه تردده الأساسي (التوافقي الأول) ${LRI(f1+' Hz')}. ما ترددات الرنين الثلاثة الأولى له؟`),
   opts,0,
   cTr(`A closed pipe resonates at L = λ/4, 3λ/4, 5λ/4 — odd harmonics only (f₁, 3f₁, 5f₁ = ${r}). An open pipe would give all harmonics.`,
       `الأنبوب المغلق من طرف يرنّ عند ${LRI('λ/4, 3λ/4, 5λ/4')} أي التوافقيات الفردية فقط: ${LRI(`f₁, 3f₁, 5f₁ = ${r}`)}.`)]},
 /* 6. Wavelength λ from OPEN pipe length L (0.39 m -> 0.78 m pattern; used λ/4 closed-pipe rule trap!) */
 ()=>{const L=pick([0.39,0.45,0.62,0.85]),lam=2*L,f=x=>nf(x,2);
  return [cTr(`An open pipe (open at both ends) is ${L.toFixed(2)} m long. What is the wavelength λ of its lowest resonant note?`,
              `أنبوب مفتوح الطرفين طوله ${LRI(L.toFixed(2)+' m')}. ما الطول الموجي ${LRI('λ')} لأخفض نغمة رنين فيه؟`),
   uOpt(lam,[4*L,L,L/2],' m',f),0,
   cTr(`For the lowest note of an open pipe, L = λ/2 (antinodes at both ends), so λ = 2L = 2 × ${L.toFixed(2)} = ${f(lam)} m (do not use 4L, which is for a closed pipe!).`,
       `للنغمة الأساسية في أنبوب مفتوح الطرفين يكون ${LRI('L = λ/2')}، إذن ${LRI(`λ = 2L = 2 × ${L.toFixed(2)} = ${f(lam)} m`)} (أما ${LRI('4L')} فللأنبوب المغلق).`)]},
 /* 7. Lowest frequency of a CLOSED pipe given length in cm (cm not changed to m & open-pipe λ/2 traps!) */
 ()=>{const Lcm=pick([20,25,35,50]),Lm=Lcm/100,v=343,f1=v/(4*Lm),f=x=>nf(x,0);
  return [cTr(`A pipe closed at one end is ${Lcm} cm long. In 20 °C air (v = 343 m/s), what is its lowest resonant frequency?`,
              `أنبوب مغلق من أحد طرفيه طوله ${LRI(Lcm+' cm')}. في هواء درجته ${LRI('20 °C')} (${LRI('v = 343 m/s')})، ما تردد نغمته الأساسية؟`),
   uOpt(f1,[v/(2*Lm),v/(4*Lcm),v/Lm],' Hz',f),0,
   cTr(`Convert ${Lcm} cm = ${Lm.toFixed(2)} m. For a closed pipe, L = λ/4 → λ = 4L = ${(4*Lm).toFixed(2)} m, so f = v ÷ λ = 343 ÷ ${(4*Lm).toFixed(2)} ≈ ${f(f1)} Hz.`,
       `حوّل ${LRI(`${Lcm} cm = ${Lm.toFixed(2)} m`)}. للأنبوب المغلق ${LRI(`λ = 4L = ${(4*Lm).toFixed(2)} m`)}، إذن ${LRI(`f = 343 ÷ ${(4*Lm).toFixed(2)} ≈ ${f(f1)} Hz`)}.`)]},
 /* 8. Resonance tube: finding λ in m from two loud water levels in cm (cm not changed to m & forgot ×2 traps!) */
 ()=>{const c=pick([[392,21.0,65.3],[440,18.2,57.2],[340,24.0,74.5],[512,15.5,49.0]]);
  const fk=c[0],L1=c[1],L2=c[2],gapCm=+(L2-L1).toFixed(1),lam=2*(gapCm/100),f=x=>nf(x,3);
  return [cTr(`A ${fk} Hz tuning fork over a resonance tube sounds loud when the air column is ${L1.toFixed(1)} cm and again at ${L2.toFixed(1)} cm. What is the wavelength λ of the sound in meters?`,
              `شوكة رنانة ترددها ${LRI(fk+' Hz')} فوق أنبوب رنين تعطي صوتًا عاليًا عند طول عمود هواء ${LRI(L1.toFixed(1)+' cm')} ثم عند ${LRI(L2.toFixed(1)+' cm')}. ما الطول الموجي ${LRI('λ')} بالمتر؟`),
   uOpt(lam,[gapCm/100,2*gapCm,4*(L1/100)],' m',f),0,
   cTr(`The spacing between successive resonances is λ/2 = ${L2.toFixed(1)} − ${L1.toFixed(1)} = ${gapCm.toFixed(1)} cm = ${(gapCm/100).toFixed(3)} m, so λ = 2 × ${(gapCm/100).toFixed(3)} = ${f(lam)} m.`,
       `المسافة بين رنينين متتاليين هي ${LRI(`λ/2 = ${L2.toFixed(1)} − ${L1.toFixed(1)} = ${gapCm.toFixed(1)} cm = ${(gapCm/100).toFixed(3)} m`)}، إذن ${LRI(`λ = ${f(lam)} m`)}.`)]},
 /* 9. Resonance tube: finding v = fλ from Example 2 style data (cm not changed to m & forgot ×2 traps!) */
 ()=>{const c=pick([[392,21.0,65.3],[384,21.5,66.2],[426,19.1,59.4],[480,16.8,52.5]]);
  const fk=c[0],L1=c[1],L2=c[2],gapM=(L2-L1)/100,lam=2*gapM,v=fk*lam,f=x=>nf(x,0);
  return [cTr(`In a resonance-tube experiment, a ${fk} Hz tuning fork produces consecutive loud resonances at ${L1.toFixed(1)} cm and ${L2.toFixed(1)} cm. What is the speed of sound v in the tube?`,
              `في تجربة أنبوب الرنين، أحدثت شوكة رنانة ترددها ${LRI(fk+' Hz')} رنينين متتاليين عند ${LRI(L1.toFixed(1)+' cm')} و ${LRI(L2.toFixed(1)+' cm')}. ما سرعة الصوت ${LRI('v')} في الهواء داخل الأنبوب؟`),
   uOpt(v,[fk*gapM,fk*2*(L2-L1),fk*4*(L1/100)],' m/s',f),0,
   cTr(`ΔL = ${(L2-L1).toFixed(1)} cm = ${gapM.toFixed(3)} m = λ/2 → λ = ${lam.toFixed(3)} m. Then v = fλ = ${fk} × ${lam.toFixed(3)} ≈ ${f(v)} m/s.`,
       `${LRI(`ΔL = ${gapM.toFixed(3)} m = λ/2 → λ = ${lam.toFixed(3)} m`)}، ومنها ${LRI(`v = fλ = ${fk} × ${lam.toFixed(3)} ≈ ${f(v)} m/s`)}.`)]},
 /* 10. Speed of sound table: fastest medium among four choices from the book table */
 ()=>{const sets=[
   {r:['Iron','الحديد',4994],w:[['Seawater','ماء البحر',1535],['Helium','الهيليوم',965],['Air at 20 °C','الهواء عند 20 °C',343]]},
   {r:['Copper','النحاس',4760],w:[['Seawater','ماء البحر',1535],['Water','الماء',1497],['Air at 0 °C','الهواء عند 0 °C',331]]},
   {r:['Seawater','ماء البحر',1535],w:[['Water','الماء',1497],['Helium','الهيليوم',965],['Air at 20 °C','الهواء عند 20 °C',343]]}
  ];
  const s=pick(sets),opts=[s.r,...s.w].map(m=>chalLang==='ar'?m[1]:m[0]);
  return [cTr(`In which of the following media does a sound pulse travel the FASTEST?`,
              `في أيٍّ من الأوساط الآتية تنتقل الموجة الصوتية بأكبر سرعة؟`),
   opts,0,
   cTr(`From the speed-of-sound table: ${s.r[0]} (${s.r[2]} m/s) beats ${s.w.map(m=>m[0]+' ('+m[2]+' m/s)').join(', ')}.`,
       `من جدول سرعة الصوت: ${s.r[1]} (${LRI(s.r[2]+' m/s')}) أسرع من ${s.w.map(m=>m[1]+' ('+LRI(m[2]+' m/s')+')').join('، ')}.`)]}
];

/* ---------- Challenge language toggle ---------- */
function syncChalUI(){
 const A=chalLang==='ar',box=$('#chalBox');
 if(box){box.setAttribute('dir',A?'rtl':'ltr');box.setAttribute('lang',A?'ar':'en')}
 const h=$('#chalH2'),b=$('#qLang'),nx=$('#qNext'),sc=$('#score');
 if(h)h.textContent=A?'التحدي':'Challenge';
 if(b){b.textContent=A?'English':'عربي';b.setAttribute('lang',A?'en':'ar')}
 if(nx)nx.textContent=A?'السؤال التالي':'Next question';
 if(sc)sc.textContent=A?'النتيجة '+score+' من '+tries:'Score '+score+' / '+tries;
}
if($('#qLang'))$('#qLang').onclick=()=>{chalLang=chalLang==='en'?'ar':'en';syncChalUI();lastG=-1;nextQ()};
if($('#qOpts'))$('#qOpts').addEventListener('click',()=>{
 if(chalLang!=='ar'||!answered)return;
 const sc=$('#score'),st=$('#qStatus');
 if(sc)sc.textContent='النتيجة '+score+' من '+tries;
 if(st)st.textContent=st.textContent.replace(/^Correct\. /,'صحيح. ').replace(/^Not quite\. /,'ليس تمامًا. ');
});

/* ---------- draw, start ---------- */
function drawAll(){
 if(!C.ink)readColors();
 [['speed','__snSpeed',SPD_SPEC,'#p-speed',bindSpeedBtns],
  ['doppler','__snDoppler',DOP_SPEC,'#p-doppler',bindDopBtns],
  ['pipes','__snPipes',PIP_SPEC,'#p-pipes',bindPipBtns],
  ['tube','__snTube',TUB_SPEC,'#p-tube',bindTubBtns]].forEach(([t,k,sp,el,bind])=>{
  if(tab===t){
   if(!window[k]){
    window[k]=SimKit.mount($(el),sp);
    if(bind)bind();
   }
   window[k].setActive(true);
  }else if(window[k])window[k].setActive(false);
 });
}
function syncTopbarA11y(){
 const fsB=$('[data-tool="fs"]'),thB=$('[data-tool="theme"]');
 if(fsB&&!fsB.getAttribute('aria-label'))fsB.setAttribute('aria-label','Full screen');
 if(thB){const sp=thB.querySelector('span');thB.setAttribute('aria-label',(sp&&sp.textContent.trim())||'Toggle dark or light theme')}
}
const thTool=$('[data-tool="theme"]');if(thTool)thTool.addEventListener('click',()=>setTimeout(syncTopbarA11y,20));
addEventListener('resize',drawAll);
readColors();nextQ();themeLabel();syncTopbarA11y();drawAll();
