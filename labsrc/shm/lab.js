/* =========================================================
   OSCILLATIONS: SPRING AND PENDULUM (Inspire Physics G11, Module 13 Lesson 1)
   1. Hooke's law: F = −kx, Force-vs-Stretch graph (slope = k, area = PE = ½kx²).
      Book Table 1 endpoints: 0.030 m → 1.9 N and 0.12 m → 7.8 N (students add middle points).
      Book Example 1: 56 N bag of potatoes stretches spring 18 cm (0.18 m) → k ≈ 310 N/m, PE ≈ 5.0 J.
   2. Mass on a spring (SHM): pull & release; x, v, a; PE ↔ KE bars; T = 2π√(m/k) (amplitude A does not change T).
   3. Simple pendulum: T = 2π√(l/g) (mass & small angle do not change T).
      Book Example 2: l = 36.9 cm, T = 1.22 s → g = 4π²l ÷ T² ≈ 9.79 m/s². Interactive 10-swing timer to find g.
   4. Resonance: periodic small pushes at natural frequency f₀ build large amplitude; off-frequency pushes do not.
   5. Challenge: 10 randomized GEN questions (EN + AR) with real student-mistake distractors.
   ========================================================= */
const TAU=2*Math.PI, ar=L=>L==='ar', tr=(L,e,a)=>L==='ar'?a:e;
const LRI=s=>'\u2066'+String(s).replace(/ /g,'\u00a0')+'\u2069';
const qn=(n,d=2)=>(Math.abs(n)<.5*10**-d?0:n).toFixed(d).replace('-','−'), nf=(v,d)=>qn(v,d==null?2:d);
const sgn=(v,d=2)=>{const z=Math.abs(v)<.5*10**-d?0:v;return (z>0?'+':'')+z.toFixed(d).replace('-','−')};
function alpha2(c,a){const s=(c||'#888').trim().replace('#','');if(!/^[0-9a-f]{6}$/i.test(s))return c;const n=parseInt(s,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
function sciN(v,sf){if(v===0)return '0';const a=Math.abs(v),neg=v<0?'−':'';if(a>=.01&&a<1e4)return neg+(+a.toPrecision(sf||2)).toString();return neg+a.toExponential((sf||2)-1)}

/* ---------- shared 2D / HUD / 3D helpers ---------- */
function boxes(V,n){if(V.w>=640){const top=30,W=Math.min(336,V.w*.37),h=Math.min(n===1?260:145,(V.h-top-12-(n-1)*8)/n);return Array.from({length:n},(_,i)=>({x:V.w-W-12,y:top+i*(h+8),w:W,h}))}
 const top=30,w=(V.w-20-(n-1)*6)/n;return Array.from({length:n},(_,i)=>({x:10+i*(w+6),y:top,w,h:Math.min(78,V.h*.25)}))}
function col2(V){if(V.w<640)return boxes(V,2);const W=Math.min(336,V.w*.37),av=V.h-30-12-8,h1=Math.min(228,av*.57),h2=Math.min(168,av-h1);return [{x:V.w-W-12,y:30,w:W,h:h1},{x:V.w-W-12,y:30+h1+8,w:W,h:h2}]}
function panel(x,B,C,hi,title,arf){x.globalAlpha=.93;x.fillStyle=C.surface||'#fff';x.strokeStyle=hi?C.accent:C.line;x.lineWidth=hi?2.5:1;x.beginPath();x.roundRect?x.roundRect(B.x,B.y,B.w,B.h,8):x.rect(B.x,B.y,B.w,B.h);x.fill();x.stroke();x.globalAlpha=1;
 x.save();x.direction=arf?'rtl':'ltr';x.fillStyle=C.ink;const ff=arf?'system-ui':'"IBM Plex Mono",monospace';let tfs=B.w<200?10:12;
 x.font='700 '+tfs+'px '+ff;while(tfs>8&&x.measureText(title.replace(/[\u2066-\u2069]/g,'')).width>B.w-14){tfs-=.5;x.font='700 '+tfs+'px '+ff}
 x.textAlign=arf?'right':'left';x.fillText(title,arf?B.x+B.w-7:B.x+7,B.y+14);x.restore()}
function arrow(x,x0,y0,x1,y1,c,w){if(Math.hypot(x1-x0,y1-y0)<2)return;const a=Math.atan2(y1-y0,x1-x0);x.strokeStyle=c;x.fillStyle=c;x.lineWidth=w||2.5;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();x.beginPath();x.moveTo(x1,y1);x.lineTo(x1-8*Math.cos(a-.45),y1-8*Math.sin(a-.45));x.lineTo(x1-8*Math.cos(a+.45),y1-8*Math.sin(a+.45));x.fill()}
function drawCoil2D(x,x0,y0,x1,y1,coils,rad,col,lw){
 const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,nx=-uy,ny=ux;
 const pad=Math.min(14,L*.12),span=Math.max(4,L-2*pad),n=coils*2;
 x.save();x.strokeStyle=col;x.lineWidth=lw||2.6;x.lineJoin='round';x.lineCap='round';
 x.beginPath();x.moveTo(x0,y0);x.lineTo(x0+ux*pad,y0+uy*pad);
 for(let i=0;i<=n;i++){
  const f=i/n,s=(i===0||i===n)?0:(i%2?1:-1)*rad;
  x.lineTo(x0+ux*(pad+f*span)+nx*s,y0+uy*(pad+f*span)+ny*s);
 }
 x.lineTo(x1,y1);x.stroke();x.restore();
}
function eqBox(x,V,C,title,rows,A,hi){
 const wide=V.w>=640,fs=wide?12:10,lh=fs+5,W3=wide?Math.min(336,V.w*.37):0;
 const w=wide?Math.min(505,Math.max(265,V.w-W3-28)):V.w-16;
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
function label3(TH,text,col,h){const c=document.createElement('canvas');c.width=256;c.height=96;const m=new TH.Sprite(new TH.SpriteMaterial({map:new TH.CanvasTexture(c),transparent:true,depthWrite:false}));m.userData.cv=c;m.scale.set(h*2.67,h,1);relabel(m,text,col);return m}
function relabel(m,text,col,bg){if(m.userData.txt===text+col+bg)return;m.userData.txt=text+col+bg;const c=m.userData.cv,x=c.getContext('2d');x.clearRect(0,0,256,96);
 const hasAr=/[\u0600-\u06FF]/.test(text),plain=text.replace(/[\u2066-\u2069]/g,''),ff=hasAr?'system-ui':'"IBM Plex Mono",monospace';
 if(bg){x.fillStyle=bg;x.beginPath();x.roundRect?x.roundRect(4,8,248,80,14):x.rect(4,8,248,80);x.fill()}
 x.save();x.direction=hasAr?'rtl':'ltr';let fs=plain.length>12?30:plain.length>9?38:plain.length>6?46:54;
 x.font='700 '+fs+'px '+ff;while(fs>18&&x.measureText(plain).width>232){fs-=2;x.font='700 '+fs+'px '+ff}
 x.textAlign='center';x.textBaseline='middle';
 if(!bg){x.lineWidth=9;x.lineJoin='round';x.strokeStyle='rgba(255,255,255,.85)';x.strokeText(text,128,50)}x.fillStyle=col;x.fillText(text,128,50);x.restore();m.material.map.needsUpdate=true}
function lights(TH,sc){sc.add(new TH.HemisphereLight(0xffffff,0x556670,.86));const dl=new TH.DirectionalLight(0xffffff,.62);dl.position.set(14,26,20);sc.add(dl)}
function setArrow(TH,A,x,y,z,dx,dy,L,dz){if(!(L>.02)){A.visible=false;return}A.visible=true;A.position.set(x,y,z);A.setDirection(new TH.Vector3(dx,dy,dz||0).normalize());A.setLength(L,Math.min(.34,L*.38),Math.min(.24,L*.28))}
function dashLine(TH,col,n){const g=new TH.BufferGeometry();g.setAttribute('position',new TH.BufferAttribute(new Float32Array(n*3),3));const l=new TH.Line(g,new TH.LineBasicMaterial({color:col,transparent:true,opacity:.85}));l.frustumCulled=false;return l}
function setLine(l,pts){const a=l.geometry.attributes.position;pts.forEach((p,i)=>a.setXYZ(i,p[0],p[1],p[2]));a.needsUpdate=true;l.geometry.setDrawRange(0,pts.length)}
function makeHelix3D(TH,axis,turns,rad,wireR){
 const pts=[],N=turns*18;
 for(let i=0;i<=N;i++){
  const f=i/N,ang=f*turns*TAU,taper=Math.min(1,Math.min(i,N-i)/4);
  const c=rad*taper*Math.cos(ang),s=rad*taper*Math.sin(ang);
  pts.push(axis==='y'?new TH.Vector3(c,-f,s):new TH.Vector3(f,c,s));
 }
 const mat=new TH.MeshStandardMaterial({color:0x64748b,metalness:.72,roughness:.26});
 return new TH.Mesh(new TH.TubeGeometry(new TH.CatmullRomCurve3(pts),N,wireR,8,false),mat);
}
function sceneEl(){const k={hooke:'__shHooke',spring:'__shSpring',pend:'__shPend',res:'__shRes'}[tab];return window[k]&&window[k].el}
function clear(c,f){const e=sceneEl();if(e&&e.closest&&e.closest('.sk-nohud'))return c;const w=e?e.clientWidth:1200,d=Math.hypot(c.pos[0]-c.look[0],c.pos[1]-c.look[1],c.pos[2]-c.look[2]),k=f==null?1:f;
 if(w>=640){const s=d*.23*k;c.pos[0]+=s;c.look[0]+=s}else{const s=d*.10*k;c.pos[1]+=s;c.look[1]+=s}return c}

/* ======================= TAB 1: HOOKE'S LAW ======================= */
/* F = −kx (spring restoring force points back toward equilibrium x = 0).
   Book Table 1 endpoints ONLY (no invented middle rows; students add their own points):
     First row: x = 0.030 m → F = 1.9 N
     Last row:  x = 0.12 m  → F = 7.8 N
   Book Example 1: 56 N bag of potatoes stretches a spring 18 cm (0.18 m)
     → k = 56 ÷ 0.18 ≈ 310 N/m, PE = ½ × 310 × 0.18² ≈ 5.0 J. */
const TABLE1_PTS=[[0.030,1.9],[0.120,7.8]];
let hooLang='en';
function hCalc(P){
 const isEx1=P.scn===1&&Math.abs(P.F-56)<.05&&Math.abs(P.k-310)<.5;
 const isT1First=P.scn===0&&Math.abs(P.F-1.9)<.05&&Math.abs(P.k-65)<.5;
 const kExact=isEx1?(56/0.18):isT1First?(1.9/0.030):P.k;
 const x=P.F>0?P.F/kExact:0;
 const kDisp=isEx1?310:P.k;
 const PE=isEx1?0.5*310*0.18*0.18:0.5*P.F*x;
 return {x,F:P.F,Fsp:-P.F,k:kDisp,kExact,PE,isEx1,isT1:P.scn===0};
}
const HOO={
 init(P){const K=hCalc(P);return {t:0,xVis:K.x,vVis:0,pts:[]}},
 onParam(id,v,S,P){
  if(id==='scn'){
   S.pts=[];
   const K=hCalc(P);S.xVis=K.x;S.vVis=0;
  }
 },
 act(name,S,P){
  if(name==='addPt'){
   const K=hCalc(P);
   if(K.x>1e-4&&!S.pts.some(p=>Math.abs(p[0]-K.x)<.001&&Math.abs(p[1]-K.F)<.05)){
    S.pts.push([K.x,K.F]);S.pts.sort((a,b)=>a[0]-b[0]);
    if(S.pts.length>8)S.pts.shift();
   }
  }
  if(name==='clrPts')S.pts=[];
 },
 step(dt,P,S){
  S.t+=dt;
  const K=hCalc(P),sub=4,h=Math.min(.04,dt)/sub;
  for(let i=0;i<sub;i++){
   const acc=(K.x-S.xVis)*110-S.vVis*13;
   S.vVis+=acc*h;S.xVis+=S.vVis*h;
  }
 },
 readout(S,P,L){
  hooLang=L;syncHookeBtns();
  const A=ar(L),K=hCalc(P);
  return [
   [A?'القوة المعلّقة '+LRI('F'):'Applied load F',nf(K.F,1)+' N ↓'],
   [A?'الاستطالة '+LRI('x'):'Stretch x',nf(K.x,3)+' m ('+nf(K.x*100,1)+' cm)'],
   [A?'قوة الإرجاع '+LRI('F = −kx'):'Restoring F = −kx',nf(K.Fsp,1)+' N ↑'],
   [A?'ثابت النابض '+LRI('k'):'Spring constant k',(K.isEx1?'≈ 310':nf(K.k,0))+' N/m'],
   [A?'طاقة الوضع المرونية '+LRI('PE'):'Elastic energy PE',nf(K.PE,2)+' J'],
   [A?'نقاط الطالب المضافة':'Your added points',String(S.pts.length)]
  ];
 },
 badge(S,P,L){
  hooLang=L;syncHookeBtns();
  const K=hCalc(P);
  if(K.isEx1)return tr(L,'Example 1: 56 N, x = 0.18 m → k ≈ 310 N/m, PE ≈ 5.0 J','المثال 1: '+LRI('56 N, 0.18 m → k ≈ 310 N/m, PE ≈ 5.0 J'));
  return tr(L,`F = −kx = ${nf(K.Fsp,1)} N ↑ · PE = ½kx² = ${nf(K.PE,2)} J`,LRI(`F = −kx = ${nf(K.Fsp,1)} N`)+' ↑ · '+LRI(`PE = ${nf(K.PE,2)} J`));
 },
 hud(x,V,C,S,P,L,hi){
  hooLang=L;const A=ar(L),B=col2(V),K=hCalc(P),P1=B[0],P2=B[1],sm1=P1.w<200,sm2=P2.w<200;
  /* Panel 1: Force vs Stretch (F vs x) graph — slope = k, shaded area = PE = ½kx² */
  panel(x,P1,C,hi==='graph',A?'القوة مقابل الاستطالة (الميل = k)':'Force F vs stretch x (slope = k)',A);
  const xMax=P.scn===0?0.16:Math.max(0.24,K.x*1.18),fMax=P.scn===0?10.5:Math.max(65,K.F*1.18);
  const gx=P1.x+(sm1?24:40),gy=P1.y+(sm1?20:26),gw=P1.w-(sm1?34:54),gh=P1.h-(sm1?32:48);
  const px=u=>gx+Math.min(1,u/xMax)*gw,py=v=>gy+gh-Math.min(1,v/fMax)*gh;
  x.save();x.direction='ltr';
  /* Shaded triangular area under F = kx up to current (x, F) -> PE = ½kx² */
  if(K.x>1e-4){
   x.fillStyle=alpha2(C.ok||'#1E8A55',.22);
   x.beginPath();x.moveTo(gx,gy+gh);x.lineTo(px(K.x),py(K.F));x.lineTo(px(K.x),gy+gh);x.closePath();x.fill();
  }
  /* Axes */
  x.strokeStyle=alpha2(C.ink,.45);x.lineWidth=1.1;
  x.beginPath();x.moveTo(gx,gy);x.lineTo(gx,gy+gh);x.lineTo(gx+gw,gy+gh);x.stroke();
  /* Line F = kx */
  const xEnd=Math.min(xMax,fMax/K.kExact);
  x.strokeStyle=C.a||'#2F6FD0';x.lineWidth=2.2;
  x.beginPath();x.moveTo(gx,gy+gh);x.lineTo(px(xEnd),py(xEnd*K.kExact));x.stroke();
  /* Book Table 1 endpoints (ONLY first & last rows: 0.030 m -> 1.9 N and 0.12 m -> 7.8 N) */
  if(P.scn===0){
   TABLE1_PTS.forEach(([tx,tf])=>{
    x.fillStyle=C.brass||'#B8913A';x.strokeStyle='#fff';x.lineWidth=1.4;
    x.beginPath();x.arc(px(tx),py(tf),sm1?3.8:5,0,TAU);x.fill();x.stroke();
   });
  }
  /* Student-added points */
  S.pts.forEach(([ux,uf])=>{
   if(ux<=xMax*1.02&&uf<=fMax*1.02){
    x.fillStyle='#0e8c8c';x.strokeStyle='#fff';x.lineWidth=1.3;
    x.beginPath();x.arc(px(ux),py(uf),sm1?3.5:4.8,0,TAU);x.fill();x.stroke();
   }
  });
  /* Current operating point */
  x.fillStyle=C.hot||'#D9534F';x.beginPath();x.arc(px(K.x),py(K.F),sm1?4:5.2,0,TAU);x.fill();
  if(!sm1){
   x.fillStyle=C.muted;x.font='600 9.5px "IBM Plex Mono",monospace';
   x.textAlign='center';x.fillText('0',gx,gy+gh+12);x.fillText(nf(xMax,2)+' m',gx+gw-10,gy+gh+12);
   x.textAlign='right';x.fillText(nf(fMax,0)+'N',gx-4,gy+9);
   x.textAlign='left';
   x.fillStyle=C.a||'#2F6FD0';x.font='700 10px "IBM Plex Mono",monospace';
   x.fillText((A?'الميل k ≈ ':'slope k ≈ ')+(K.isEx1?'310':nf(K.k,0))+' N/m',gx+6,gy+12);
   x.fillStyle=C.ok||'#1E8A55';
   x.fillText((A?'المساحة PE = ':'area PE = ')+nf(K.PE,2)+' J',gx+6,gy+25);
   if(P.scn===0){
    x.fillStyle=C.brass||'#B8913A';x.font='600 9.5px "IBM Plex Mono",monospace';
    x.fillText(A?'● الجدول 1: (0.030, 1.9) و (0.12, 7.8)':'● Table 1: (0.030, 1.9) & (0.12, 7.8)',gx+6,gy+38);
   }
  }
  x.restore();

  /* Panel 2: Restoring force & Elastic PE summary */
  panel(x,P2,C,hi==='energy',A?'طاقة الوضع PE = ½kx²':'Stored energy PE = ½kx²',A);
  if(!sm2){
   const lx=P2.x+10,wv=P2.w-20,peMax=P.scn===0?0.6:8.0;
   x.save();x.direction='ltr';
   x.fillStyle=alpha2(C.ink,.1);x.fillRect(lx,P2.y+28,wv,16);
   x.fillStyle=C.ok||'#1E8A55';x.fillRect(lx,P2.y+28,Math.min(wv,Math.max(3,(K.PE/peMax)*wv)),16);
   x.font='700 11px "IBM Plex Mono",monospace';x.fillStyle=C.ink;
   x.fillText('PE = ½kx² = '+nf(K.PE,2)+' J',lx,P2.y+60);
   x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
   const rx=A?P2.x+P2.w-10:lx;
   x.font='600 10.5px '+(A?'system-ui':'"IBM Plex Mono",monospace');
   x.fillStyle=C.hot||'#D9534F';
   x.fillText(A?'قوة الإرجاع '+LRI('F = −kx')+' تعيد النابض للاتزان':'Restoring F = −kx pulls back to x = 0',rx,P2.y+82);
   x.fillStyle=C.muted;
   x.fillText(P.scn===0?(A?'اضغط "أضف نقطة (+)" لرسم نقاطك على الخط':'Press "Add point (+)" to plot your own points'):(A?'مضاعفة الاستطالة x تضاعف الطاقة 4 مرات':'Doubling stretch x multiplies PE by 4'),rx,P2.y+102);
   x.restore();
  }else{
   x.save();x.direction='ltr';
   x.font='700 9.5px "IBM Plex Mono",monospace';x.fillStyle=C.ok||'#1E8A55';
   x.fillText('PE = '+nf(K.PE,2)+' J',P2.x+8,P2.y+34);
   x.fillStyle=C.a||'#2F6FD0';x.fillText('k = '+(K.isEx1?'310':nf(K.k,0))+' N/m',P2.x+8,P2.y+52);
   x.restore();
  }

  /* Bottom-left live equation box */
  const rows=V.w>=640?(K.isEx1?[
   {k:1,t:'k = F ÷ x = 56 N ÷ 0.18 m = 311 N/m ≈ 310 N/m  (Ex. 1 ✓)'},
   {k:2,t:'PE = ½kx² = ½ × 310 × (0.18 m)² = 5.02 J ≈ 5.0 J  (Ex. 1 ✓)'},
   {k:3,ar:A,sm:true,t:A?'الميل يساوي ثابت النابض k، والمساحة المثلثة تحت الخط تساوي الطاقة المختزنة PE.':'Slope of F vs x is k; triangle area under the line is PE = ½kx².'}
  ]:[
   {k:1,t:`F = −kx = −(${nf(K.k,0)} N/m)(${nf(K.x,3)} m) = ${nf(K.Fsp,1)} N  (upward toward x = 0)`},
   {k:2,t:`PE = ½kx² = ½(${nf(K.k,0)})(${nf(K.x,3)})² = ${nf(K.PE,2)} J`},
   {k:3,ar:A,sm:true,t:P.scn===0?(A?'الجدول 1 في الكتاب: الصف الأول (0.030 m → 1.9 N) والأخير (0.12 m → 7.8 N).':'Table 1: 0.030 m → 1.9 N & 0.12 m → 7.8 N. Add your own points!'):(A?'استطالة النابض تتناسب طرديًا مع القوة المؤثرة.':'Stretch x grows in direct proportion to the hanging force F.')}
  ]):[
   {k:1,t:K.isEx1?'k = 56 ÷ 0.18 ≈ 310 N/m (Ex. 1 ✓)':`F = −kx = ${nf(K.Fsp,1)} N · x = ${nf(K.x,3)} m`},
   {k:2,t:K.isEx1?'PE = ½ × 310 × 0.18² ≈ 5.0 J':`PE = ½kx² = ${nf(K.PE,2)} J`}
  ];
  eqBox(x,V,C,A?'قانون هوك والطاقة المختزنة':'Hooke’s law & stored energy',rows,A,hi==='spring'||hi==='energy');
 },
 draw2d(x,V,C,S,P){
  const wide=V.w>=640,R=wide?V.w-Math.min(336,V.w*.37)-24:V.w-12,cx=R*.48,topY=wide?44:86;
  const K=hCalc(P),maxH=wide?V.h-185:V.h-195,restL=Math.min(95,maxH*.38);
  const scalePx=Math.min(480,maxH*.46)/Math.max(0.18,P.scn===0?0.15:0.24);
  const yEq=topY+restL,yNow=yEq+Math.max(0,S.xVis)*scalePx;
  x.save();x.direction='ltr';
  /* Support beam */
  x.fillStyle='#334155';x.fillRect(cx-58,topY-8,116,8);
  /* Equilibrium x = 0 dashed reference line */
  x.strokeStyle=alpha2(C.a||'#2F6FD0',.65);x.lineWidth=1.5;x.setLineDash([5,4]);
  x.beginPath();x.moveTo(cx-64,yEq);x.lineTo(cx+88,yEq);x.stroke();x.setLineDash([]);
  x.fillStyle=C.a||'#2F6FD0';x.font='700 11px "IBM Plex Mono",monospace';x.textAlign='left';
  x.fillText('x = 0',cx+92,yEq+4);
  /* Vertical ruler next to spring */
  const rx=cx-66;
  x.strokeStyle=C.muted;x.lineWidth=1.4;x.beginPath();x.moveTo(rx,yEq);x.lineTo(rx,yEq+0.22*scalePx);x.stroke();
  [0,0.05,0.10,0.15,0.20].forEach(m=>{
   const ty=yEq+m*scalePx;if(ty>V.h-110)return;
   x.beginPath();x.moveTo(rx-5,ty);x.lineTo(rx+4,ty);x.stroke();
   x.fillStyle=C.muted;x.font='600 9.5px "IBM Plex Mono",monospace';x.textAlign='right';
   x.fillText(Math.round(m*100)+' cm',rx-7,ty+3);
  });
  /* Coiled spring + hanging mass / potato bag */
  drawCoil2D(x,cx,topY,cx,yNow,10,15,C.dark?'#94a3b8':'#475569',3);
  if(P.F>0.05){
   const bw=P.scn===1?46:38,bh=P.scn===1?44:34;
   x.fillStyle=P.scn===1?'#b47b44':(C.brass||'#B8913A');
   x.beginPath();x.roundRect?x.roundRect(cx-bw/2,yNow,bw,bh,P.scn===1?12:5):x.rect(cx-bw/2,yNow,bw,bh);x.fill();
   x.fillStyle='#fff';x.font='700 11px "IBM Plex Mono",monospace';x.textAlign='center';
   x.fillText(nf(K.F,1)+' N',cx,yNow+bh*.58);
   /* Restoring force F_sp = -kx UP (teal/green) and Applied load F DOWN (red) */
   const fLen=Math.min(58,20+K.F*(P.scn===0?4.2:.65));
   arrow(x,cx+32,yNow+bh/2,cx+32,yNow+bh/2-fLen,C.ok||'#1E8A55',3);
   arrow(x,cx+32,yNow+bh/2,cx+32,yNow+bh/2+fLen,C.hot||'#D9534F',3);
   x.textAlign='left';x.font='700 10.5px "IBM Plex Mono",monospace';
   x.fillStyle=C.ok||'#1E8A55';x.fillText('F = −kx',cx+39,yNow+bh/2-fLen+6);
   x.fillStyle=C.hot||'#D9534F';x.fillText('F = '+nf(K.F,1)+' N',cx+39,yNow+bh/2+fLen);
  }
  x.restore();
 },
 three:null
};
/* Sculta models: swap a simple mesh for a model, keeping the old mesh as the fallback and its material on the painted part. */
function swapModel(TH,name,mesh,live,paint,host){ModelKit.mount(TH,name,live,parts=>{for(const k in parts){if(paint[k])parts[k].traverse(m=>{if(m.isMesh)m.material=paint[k].material})}(Array.isArray(mesh)?mesh:[mesh]).forEach(o=>{o.geometry.dispose();o.geometry=new TH.BufferGeometry()});for(const k in parts)(host||mesh).add(parts[k])})}
function mountStand(TH,sc,mat,live,foot,footRot,boss,bossRot){ModelKit.mount(TH,'lab-stand',live,p=>{const f=new TH.Group(),b=new TH.Group();
 ['base','socket','feet'].forEach(n=>p[n]&&f.add(p[n]));['boss','screws'].forEach(n=>p[n]&&b.add(p[n]));
 [p.base,p.boss].forEach(o=>o&&o.traverse(m=>{if(m.isMesh)m.material=mat}));
 f.position.set(...foot);f.rotation.y=footRot;b.position.set(...boss);b.rotation.y=bossRot;sc.add(f,b)})}
const GH={};
HOO.three={fov:()=>43,
 build(TH,sc){
  lights(TH,sc);const g=GH;
  const standM=new TH.MeshStandardMaterial({color:0x334155,metalness:.55,roughness:.4});
  g.floor=new TH.Mesh(new TH.BoxGeometry(6.4,.18,4.2),new TH.MeshStandardMaterial({color:0xe2e8f0,roughness:.85}));
  g.floor.position.y=-2.05;sc.add(g.floor);
  const post=new TH.Mesh(new TH.CylinderGeometry(.07,.07,4.3,16),standM);post.position.set(-1.62,.1,0);sc.add(post);
  const arm=new TH.Mesh(new TH.BoxGeometry(1.95,.11,.14),standM);arm.position.set(-.72,2.22,0);sc.add(arm);
  {const fl=g.floor;mountStand(TH,sc,standM,()=>GH.floor===fl&&!!fl.parent,[-1.62,-1.96,0],0,[-1.62,2.22,0],0)}
  /* Vertical graduated ruler bar next to spring (offset left so ruler labels never touch x arrow label) */
  const rul=new TH.Mesh(new TH.BoxGeometry(.22,2.7,.04),new TH.MeshStandardMaterial({color:0xfef3c7,roughness:.7}));
  rul.position.set(-1.05,.20,0);sc.add(rul);
  for(let cm=0;cm<=24;cm+=6){
   const yEq=1.02,yy=yEq-(cm/100)*7.5;
   const tk=new TH.Mesh(new TH.BoxGeometry(.16,.018,.05),standM);tk.position.set(-1.01,yy,.01);sc.add(tk);
   const lb=label3(TH,cm+' cm','#334155',.22);lb.position.set(-1.36,yy,.06);sc.add(lb);
  }
  /* Dashed/thin equilibrium reference line at yEq = 1.02 */
  g.eqLine=dashLine(TH,0x2563eb,2);setLine(g.eqLine,[[-.95,1.02,.05],[.75,1.02,.05]]);sc.add(g.eqLine);
  g.eqLbl=label3(TH,'x = 0','#2563eb',.26);g.eqLbl.position.set(.98,1.02,.05);sc.add(g.eqLbl);
  /* Helical 3D steel spring anchored at (0, 2.16, 0) */
  g.coil=makeHelix3D(TH,'y',11,.22,.028);g.coil.position.set(0,2.16,0);sc.add(g.coil);
  /* Brass slotted mass cylinder AND burlap potato sack mesh */
  g.brass=new TH.Mesh(new TH.CylinderGeometry(.28,.28,.44,24),new TH.MeshStandardMaterial({color:0xc89b3c,metalness:.65,roughness:.3}));
  sc.add(g.brass);
  g.sack=new TH.Mesh(new TH.SphereGeometry(.38,20,16),new TH.MeshStandardMaterial({color:0xb47b44,roughness:.88}));
  g.sack.scale.set(1,1.18,.88);sc.add(g.sack);
  {const b=g.brass,k=g.sack;swapModel(TH,'slotted-mass',b,()=>GH.brass===b&&!!b.parent,{discs:b});swapModel(TH,'burlap-sack',k,()=>GH.sack===k&&!!k.parent,{sack:k})}
  /* Force & stretch arrows */
  g.aUp=new TH.ArrowHelper(new TH.Vector3(0,1,0),new TH.Vector3(),1,0x1e8a55,.24,.16);
  g.aDn=new TH.ArrowHelper(new TH.Vector3(0,-1,0),new TH.Vector3(),1,0xd9534f,.24,.16);
  g.aX=new TH.ArrowHelper(new TH.Vector3(0,-1,0),new TH.Vector3(),1,0x2563eb,.20,.14);
  g.lUp=label3(TH,'F = −kx','#1e8a55',.28);
  g.lDn=label3(TH,'F','#d9534f',.28);
  g.lX=label3(TH,'x','#2563eb',.28);
  sc.add(g.aUp,g.aDn,g.aX,g.lUp,g.lDn,g.lX);
 },
 update(TH,S,P,C,hi){
  const g=GH,K=hCalc(P),dark=C.dark,bg=dark?'rgba(15,24,34,.86)':'rgba(255,255,255,.90)';
  g.floor.material.color.set(dark?'#18232c':'#e2e8f0');
  g.coil.material.emissive.setHex(hi==='spring'?0x222200:0);
  /* Rest length = 1.14 world units (2.16 down to yEq = 1.02); 1 m stretch = 7.5 world units */
  const yTop=2.16,yEq=1.02,visX=Math.max(0,Math.min(.25,S.xVis)),yHook=yEq-visX*7.5;
  g.coil.scale.set(1,Math.max(.35,yTop-yHook),1);
  const showLoad=P.F>0.05,isBag=P.scn===1;
  g.brass.visible=showLoad&&!isBag;g.sack.visible=showLoad&&isBag;
  const yMass=yHook-(isBag?.36:.23);
  g.brass.position.set(0,yMass,0);g.sack.position.set(0,yMass,0);
  const ms=Math.max(.72,Math.min(1.35,.78+P.F/(P.scn===0?18:95)));
  g.brass.scale.set(ms,ms,ms);
  relabel(g.eqLbl,'x = 0',dark?'#60a5fa':'#2563eb',bg);
  if(showLoad){
   const fLen=Math.min(1.15,.38+K.F*(P.scn===0?.085:.012));
   setArrow(TH,g.aUp,.44,yMass,0,0,1,fLen,0);
   setArrow(TH,g.aDn,.44,yMass,0,0,-1,fLen,0);
   relabel(g.lUp,'F = −kx',dark?'#4ade80':'#15803d',bg);g.lUp.position.set(1.12,yMass+fLen*.68,0);g.lUp.visible=true;
   relabel(g.lDn,nf(K.F,1)+' N',dark?'#ff8a80':'#c0392b',bg);g.lDn.position.set(1.05,yMass-fLen*.68,0);g.lDn.visible=true;
  }else{g.aUp.visible=g.aDn.visible=g.lUp.visible=g.lDn.visible=false}
  if(visX>.006){
   setArrow(TH,g.aX,-.34,yEq,.08,0,-1,visX*7.5,0);
   relabel(g.lX,'x = '+nf(K.x*100,1)+' cm',dark?'#60a5fa':'#1d4ed8',bg);
   g.lX.position.set(-.34,yEq-visX*3.75,.42);g.lX.visible=true;
  }else{g.aX.visible=g.lX.visible=false}
 },
 observer(){return clear({pos:[.8,.4,5.8],look:[0,.1,0]},.7)},
 zoom(){return clear({pos:[.3,.25,3.7],look:[0,.15,0]},.55)},
 ride(){return clear({pos:[2.4,.3,4.8],look:[0,.1,0]},.65)}
};
const HOO_SPEC={id:'hooke',lang:'en',cam:'observer',title:{en:"Hooke's law",ar:'قانون هوك'},
 ui:{en:{ride:'Side angle'},ar:{ride:'زاوية جانبية'}},
 alt:{en:"Hang masses or a 56 N bag of potatoes on a vertical spring. Stretch x is proportional to force (F = −kx), slope is k, and area under the F–x line is elastic potential energy PE = ½kx².",ar:'علّق كتلًا أو كيس بطاطس وزنه 56 N على نابض رأسي. تتناسب الاستطالة طرديًا مع القوة (F = −kx)، والميل هو k، والمساحة تحت المنحنى هي PE = ½kx².'},
 params:[
  {id:'scn',hero:true,label:{en:'Experiment',ar:'التجربة'},min:0,max:2,step:1,value:0,fmt:(v,L)=>[['Table 1 spring (add your points)','نابض الجدول 1 (أضف نقاطك)'],['Example 1: 56 N bag of potatoes','المثال 1: كيس بطاطس 56 N'],['Free explore (custom k & F)','استكشاف حر (k و F)']][v][L==='ar'?1:0]},
  {id:'F',label:{en:'Hanging weight F',ar:'الوزن المعلّق '+LRI('F')},min:0,max:60,step:.1,value:7.8,fmt:v=>(+v).toFixed(1)+' N'},
  {id:'k',label:{en:'Spring constant k',ar:'ثابت النابض '+LRI('k')},min:25,max:350,step:5,value:65,fmt:v=>v+' N/m'}
 ],
 elements:[
  {id:'spring',label:{en:'Hooke’s law (F = −kx)',ar:'قانون هوك '+LRI('F = −kx')},note:{en:'Stretch x grows in proportion to the load. The minus sign means the spring’s restoring force pulls back toward equilibrium (x = 0).',ar:'تتناسب الاستطالة '+LRI('x')+' طرديًا مع القوة، وتعني الإشارة السالبة أن قوة إرجاع النابض تتجه دائمًا نحو موضع الاتزان ('+LRI('x = 0')+').'}},
  {id:'graph',label:{en:'Slope = k',ar:'الميل = '+LRI('k')},note:{en:'On a Force-vs-Stretch graph, the straight-line slope ΔF ÷ Δx equals the spring constant k (stiffer spring = steeper line).',ar:'في منحنى القوة والاستطالة، يمثل ميل الخط المستقيم '+LRI('ΔF ÷ Δx')+' ثابت النابض '+LRI('k')+' (نابض أصلب = ميل أكبر).'}},
  {id:'energy',label:{en:'Area = PE = ½kx²',ar:'المساحة = '+LRI('PE = ½kx²')},note:{en:'The triangular area under the F–x graph (½ × base x × height kx) equals the stored elastic potential energy PE = ½kx².',ar:'المساحة المثلثة تحت منحنى القوة والاستطالة تساوي طاقة الوضع المرونية المختزنة '+LRI('PE = ½kx²')+'.'}}
 ],
 beats:[
  {label:{en:'Table 1: plot F vs x & add points',ar:'الجدول 1: ارسم '+LRI('F')+' مقابل '+LRI('x')+' وأضف نقاطك'},cam:'observer',reset:true,set:{scn:0,F:7.8,k:65},play:true,focus:'graph',
   caption:{en:'Book Table 1 gives the first row (0.030 m → 1.9 N) and last row (0.12 m → 7.8 N), shown as gold dots on the graph (slope k ≈ 65 N/m). Move "Hanging weight F" to any load and press "Add point (+)" to plot your own points along the line!',ar:'يعطي الجدول 1 في الكتاب الصف الأول ('+LRI('0.030 m → 1.9 N')+') والأخير ('+LRI('0.12 m → 7.8 N')+') كنقطتين ذهبيتين على الرسم (الميل '+LRI('k ≈ 65 N/m')+'). غيّر الوزن المعلّق واضغط "أضف نقطة (+)" لرسم نقاطك!'}},
  {label:{en:'Table 1 first row: 0.030 m → 1.9 N',ar:'الصف الأول في الجدول 1: '+LRI('0.030 m → 1.9 N')},cam:'zoom',reset:false,set:{scn:0,F:1.9,k:65},play:true,focus:'spring',
   caption:{en:'With a light 1.9 N load, the spring stretches 0.030 m (3.0 cm), and its upward restoring force F = −kx = −1.9 N balances the load. Comparing 1.9 N at 0.030 m with 7.8 N at 0.12 m: 4× the force gives 4× the stretch!',ar:'عند تعليق حمل خفيف '+LRI('1.9 N')+' يستطيل النابض '+LRI('0.030 m')+' ('+LRI('3.0 cm')+') وتتوازن معه قوة الإرجاع للأعلى '+LRI('F = −1.9 N')+'. لاحظ أن مضاعفة القوة 4 مرات تضاعف الاستطالة 4 مرات!'}},
  {label:{en:'Example 1: 56 N bag of potatoes',ar:'المثال 1: كيس بطاطس وزنه '+LRI('56 N')},cam:'observer',reset:false,set:{scn:1,F:56.0,k:310},play:true,focus:'energy',
   caption:{en:'Book Example 1: a 56 N bag of potatoes stretches a spring 18 cm (0.18 m). Spring constant k = F ÷ x = 56 ÷ 0.18 ≈ 310 N/m, and the stored elastic potential energy (the shaded triangle area) is PE = ½kx² = ½ × 310 × 0.18² ≈ 5.0 J.',ar:'المثال 1 في الكتاب: كيس بطاطس وزنه '+LRI('56 N')+' يمدد نابضًا بمقدار '+LRI('18 cm')+' ('+LRI('0.18 m')+'). ثابت النابض '+LRI('k = 56 ÷ 0.18 ≈ 310 N/m')+'، وطاقة الوضع المرونية المختزنة '+LRI('PE = ½ × 310 × 0.18² ≈ 5.0 J')+'.'}},
  {label:{en:'Double stretch x → 4× stored PE',ar:'مضاعفة الاستطالة ← 4 أمثال الطاقة'},cam:'observer',reset:false,set:{scn:2,F:20.0,k:100},play:true,focus:'energy',
   caption:{en:'On a k = 100 N/m spring, 20 N stretches it 0.20 m (PE = 2.00 J). Try doubling F to 40 N: stretch x doubles to 0.40 m, and stored energy PE = ½kx² jumps 4× to 8.00 J!',ar:'في نابض ثابته '+LRI('k = 100 N/m')+'، قوة '+LRI('20 N')+' تمدده '+LRI('0.20 m')+' ('+LRI('PE = 2.00 J')+'). جرّب مضاعفة القوة إلى '+LRI('40 N')+': تتضاعف الاستطالة إلى '+LRI('0.40 m')+' وتزداد الطاقة '+LRI('PE = ½kx²')+' أربع مرات إلى '+LRI('8.00 J')+'!'}}
 ],
 module:HOO
};
let hooAddBtn=null,hooClrBtn=null;
function syncHookeBtns(){
 const A=hooLang==='ar';
 if(hooAddBtn)hooAddBtn.textContent=A?'أضف نقطة (+)':'Add point (+)';
 if(hooClrBtn)hooClrBtn.textContent=A?'مسح النقاط':'Clear points';
}
function bindHookeBtns(){
 const host=$('#p-hooke'),trp=host&&host.querySelector('.transport'),kit=window.__shHooke;
 if(!trp||!kit||kit.__ptsBound)return;kit.__ptsBound=true;
 hooAddBtn=document.createElement('button');hooAddBtn.type='button';hooAddBtn.className='btn';hooAddBtn.id='addPtBtn';
 hooClrBtn=document.createElement('button');hooClrBtn.type='button';hooClrBtn.className='btn';hooClrBtn.id='clrPtBtn';
 hooAddBtn.onclick=()=>HOO.act('addPt',kit.state,kit.P);
 hooClrBtn.onclick=()=>HOO.act('clrPts',kit.state,kit.P);
 trp.appendChild(hooAddBtn);trp.appendChild(hooClrBtn);
 syncHookeBtns();
}

/* ======================= TAB 2: MASS ON A SPRING (SHM) ======================= */
/* Frictionless mass-spring oscillator showing the 4 phases of a wave:
   released from rest at +A (t = 0), so: Phase 1 (0 → ¼T): +max → 0, Phase 2 (¼T → ½T): 0 → −max,
   Phase 3 (½T → ¾T): −max → 0, Phase 4 (¾T → T): 0 → +max.
   ω = √(k/m), T = 2π√(m/k), x(t) = A cos(ωt), v(t) = −Aω sin(ωt), a(t) = −(k/m)x(t).
   PE = ½kx², KE = ½mv², Total E = ½kA² (conserved). Amplitude A does NOT change T!
   (All default m, k, A values on this tab are interactive slider values, not book values.) */
let sprLang='en',sprSlowBtn=null,sprPhaseBtn=null;
const PHASE_TAG=['+max → 0','0 → −max','−max → 0','0 → +max'];
const PHASE_SHORT=['+max→0','0→−max','−max→0','0→+max'];
const PHASE_SPAN=['0 → ¼T','¼T → ½T','½T → ¾T','¾T → T'];
function sK(P,t){
 const w=Math.sqrt(P.k/P.m),T=TAU/w,ph=w*t;
 const x=P.A*Math.cos(ph),v=-P.A*w*Math.sin(ph),a=-(P.k/P.m)*x;
 const PE=0.5*P.k*x*x,KE=0.5*P.m*v*v,Etot=0.5*P.k*P.A*P.A;
 const cyc=((ph%TAU)+TAU)%TAU,q=Math.min(3,Math.floor((cyc/TAU)*4));
 return {w,T,f:1/T,ph,cyc,q,x,v,a,PE,KE,Etot,vmax:P.A*w,amax:P.A*w*w};
}
function sPhaseIdx(S,K){return S.stepPhase!=null?S.stepPhase:K.q}
const SPR={
 init(){return {t:0,targetPh:null,stepPhase:null,pendingSlow:null}},
 onParam(id,v,S){
  if(id==='m'||id==='k'){S.targetPh=null;S.stepPhase=null}
  if(id==='slow')syncSprBtns();
 },
 sync(S,P,setSlider){
  if(S.pendingSlow!=null){const v=S.pendingSlow;S.pendingSlow=null;setSlider('slow',v);syncSprBtns()}
 },
 act(name,S,P){
  if(name==='nextPhase'){
   const K=sK(P,S.t),nextIdx=Math.floor(K.ph/(Math.PI/2)+1e-4)+1;
   S.targetPh=nextIdx*(Math.PI/2);
   S.stepPhase=(nextIdx-1)%4;
   if(window.__shSpring)window.__shSpring.play(true);
  }
  if(name==='toggleSlow'){
   S.pendingSlow=P.slow<=.08?.45:.05;
  }
 },
 step(dt,P,S){
  const K=sK(P,S.t);
  if(S.targetPh!=null){
   const rate=Math.min(P.slow,.12);
   S.t+=dt*rate;
   if(K.w*S.t>=S.targetPh-1e-6){
    S.t=S.targetPh/K.w;
    S.targetPh=null;
    if(window.__shSpring)window.__shSpring.play(false);
   }
  }else{
   S.stepPhase=null;
   S.t+=dt*P.slow;
  }
 },
 readout(S,P,L){
  sprLang=L;syncSprBtns();
  const A=ar(L),K=sK(P,S.t),q=sPhaseIdx(S,K);
  return [
   [A?'الزمن الدوري '+LRI('T = 2π√(m/k)'):'Period T = 2π√(m/k)',nf(K.T,2)+' s'],
   [A?'طور الموجة':'Wave phase',(q+1)+'/4: '+PHASE_TAG[q]],
   [A?'الموضع '+LRI('x'):'Position x',sgn(K.x,3)+' m'],
   [A?'السرعة '+LRI('v'):'Velocity v',sgn(K.v,2)+' m/s'],
   [A?'التسارع '+LRI('a = −(k/m)x'):'Accel. a = −(k/m)x',sgn(K.a,1)+' m/s²'],
   [A?'طاقة النابض '+LRI('PE = ½kx²'):'Spring PE = ½kx²',nf(K.PE,2)+' J'],
   [A?'طاقة الحركة '+LRI('KE = ½mv²'):'Kinetic KE = ½mv²',nf(K.KE,2)+' J'],
   [A?'الطاقة الكلية '+LRI('E = PE + KE'):'Total E = PE + KE',nf(K.Etot,2)+' J']
  ];
 },
 badge(S,P,L){
  sprLang=L;syncSprBtns();
  const K=sK(P,S.t),q=sPhaseIdx(S,K);
  return tr(L,`Phase ${q+1}/4 (${PHASE_SHORT[q]}) · T = ${nf(K.T,2)} s · E = ${nf(K.Etot,2)} J`,
   'الطور '+LRI(`${q+1}/4 (${PHASE_SHORT[q]})`)+' · '+LRI(`T = ${nf(K.T,2)} s`)+' · '+LRI(`E = ${nf(K.Etot,2)} J`));
 },
 hud(x,V,C,S,P,L,hi){
  sprLang=L;const A=ar(L),B=col2(V),K=sK(P,S.t),q=sPhaseIdx(S,K),P1=B[0],P2=B[1],sm1=P1.w<200,sm2=P2.w<200;
  /* Panel 1: x(t), v(t), a(t) sine-wave cycle divided into the 4 quarter-wave phases */
  panel(x,P1,C,hi==='xva'||hi==='phases',A?'الموجة وأطوارها الأربعة (x, v, a)':'Wave & 4 phases (x, v, a)',A);
  const gx=P1.x+(sm1?8:12),gy=P1.y+(sm1?22:52),gw=P1.w-(sm1?16:24),gh=P1.h-(sm1?28:70),midY=gy+gh/2;
  const ampY=gh*(sm1?.40:.37);
  x.save();x.direction='ltr';
  /* Highlight active quarter-wave phase band (1: +max→0, 2: 0→−max, 3: −max→0, 4: 0→+max; released from +A at t = 0) */
  x.fillStyle=alpha2(C.accent||'#2F6FD0',C.dark?.22:.13);
  x.fillRect(gx+q*(gw/4),gy,gw/4,gh);
  /* Subtle vertical dashed quarter dividers at ¼T, ½T, ¾T */
  x.strokeStyle=alpha2(C.ink,.22);x.lineWidth=1;x.setLineDash([3,3]);
  for(let i=1;i<=3;i++){const dx=gx+(i/4)*gw;x.beginPath();x.moveTo(dx,gy);x.lineTo(dx,gy+gh);x.stroke()}
  x.setLineDash([]);
  /* Equilibrium axis */
  x.strokeStyle=alpha2(C.ink,.3);x.lineWidth=1;
  x.beginPath();x.moveTo(gx,midY);x.lineTo(gx+gw,midY);x.stroke();
  /* x = sin(u), v = cos(u), a = −sin(u) */
  const colX=C.a||'#2F6FD0',colV=C.ok||'#1E8A55',colA=C.hot||'#D9534F';
  [[u=>Math.cos(u),colX,2.4],[u=>-Math.sin(u),colV,1.7],[u=>-Math.cos(u),colA,1.7]].forEach(([fn,col,lw])=>{
   x.strokeStyle=col;x.lineWidth=lw;x.beginPath();
   for(let i=0;i<=64;i++){const u=(i/64)*TAU,px=gx+(i/64)*gw,py=midY-fn(u)*ampY;i?x.lineTo(px,py):x.moveTo(px,py)}
   x.stroke();
  });
  const atEnd=S.stepPhase===3&&K.cyc<1e-4;
  const cycDraw=atEnd?TAU:K.cyc,cxDot=gx+(cycDraw/TAU)*gw;
  x.strokeStyle=alpha2(C.accent||'#2F6FD0',.45);x.lineWidth=1.2;
  x.beginPath();x.moveTo(cxDot,gy);x.lineTo(cxDot,gy+gh);x.stroke();
  [[Math.cos(cycDraw),colX],[-Math.sin(cycDraw),colV],[-Math.cos(cycDraw),colA]].forEach(([val,col])=>{
   x.fillStyle=col;x.beginPath();x.arc(cxDot,midY-val*ampY,sm1?3.2:4.2,0,TAU);x.fill();
  });
  if(!sm1){
   /* Legend row */
   x.font='700 10px "IBM Plex Mono",monospace';x.textAlign='left';
   x.fillStyle=colX;x.fillText('● x',gx,P1.y+28);
   x.fillStyle=colV;x.fillText('● v',gx+44,P1.y+28);
   x.fillStyle=colA;x.fillText('● a = −(k/m)x',gx+88,P1.y+28);
   /* Active phase callout row */
   x.save();x.fillStyle=C.accent||'#2F6FD0';
   if(A){
    x.direction='rtl';x.textAlign='right';x.font='700 11px system-ui';
    x.fillText('الطور '+LRI(`${q+1}/4: ${PHASE_TAG[q]}`)+'  '+LRI(`(${PHASE_SPAN[q]})`),P1.x+P1.w-10,P1.y+44);
   }else{
    x.direction='ltr';x.textAlign='left';x.font='700 10.5px "IBM Plex Mono",monospace';
    x.fillText(`Phase ${q+1}/4: ${PHASE_TAG[q]}  (${PHASE_SPAN[q]})`,gx,P1.y+44);
   }
   x.restore();
   /* Quarter numbers 1..4 inside top of bands */
   x.textAlign='center';
   for(let i=0;i<4;i++){
    x.font=(i===q?'700 10.5px':'600 9.5px')+' "IBM Plex Mono",monospace';
    x.fillStyle=i===q?(C.accent||'#2F6FD0'):C.muted;
    x.fillText(String(i+1),gx+(i+.5)*(gw/4),gy+11);
   }
   /* Quarter time ticks along bottom */
   x.fillStyle=C.muted;x.font='600 9.5px "IBM Plex Mono",monospace';
   x.textAlign='left';x.fillText('0',gx,gy+gh+12);
   x.textAlign='center';x.fillText('¼T',gx+gw*.25,gy+gh+12);x.fillText('½T',gx+gw*.50,gy+gh+12);x.fillText('¾T',gx+gw*.75,gy+gh+12);
   x.textAlign='right';x.fillText('T',gx+gw,gy+gh+12);
  }
  x.restore();

  /* Panel 2: Energy sharing bars (PE, KE, Total E = PE + KE) */
  panel(x,P2,C,hi==='energy',A?'تبادل الطاقة خلال الدورة':'Energy sharing (PE ↔ KE)',A);
  const lx=P2.x+(sm2?36:46),wv=P2.w-(sm2?46:102),eMax=Math.max(.05,K.Etot);
  const bars=[['PE',K.PE,C.a||'#2F6FD0'],['KE',K.KE,C.ok||'#1E8A55'],[A?'الكلي':'Total',K.Etot,C.brass||'#B8913A']];
  x.save();x.direction='ltr';
  bars.forEach(([lb,val,col],i)=>{
   const yy=P2.y+(sm2?22:30)+i*(sm2?17:34),bh=sm2?11:18,bw=Math.min(wv,Math.max(2,(val/eMax)*wv));
   x.fillStyle=col;x.font='700 '+(sm2?8.5:11)+'px '+(A&&i===2?'system-ui':'"IBM Plex Mono",monospace');
   x.textAlign='left';x.fillText(lb,P2.x+7,yy+bh*.82);
   x.fillStyle=alpha2(C.ink,.09);x.fillRect(lx,yy,wv,bh);
   x.fillStyle=col;x.fillRect(lx,yy,bw,bh);
   if(!sm2){x.fillStyle=C.ink;x.font='600 10.5px "IBM Plex Mono",monospace';x.fillText(nf(val,2)+' J',lx+wv+6,yy+bh*.82)}
  });
  x.restore();

  /* Bottom-left live equation box */
  const rows=V.w>=640?[
   {k:1,t:`T = 2π √(m ÷ k) = 2π √(${nf(P.m,2)} ÷ ${nf(P.k,0)}) = ${nf(K.T,2)} s   (f = ${nf(K.f,2)} Hz)`},
   {k:2,t:`E = PE + KE = ½kx² + ½mv² = ${nf(K.PE,2)} + ${nf(K.KE,2)} = ${nf(K.Etot,2)} J`},
   {k:3,ar:A,sm:true,t:A?'الأطوار الأربعة: '+LRI('+max→0')+' · '+LRI('0→−max')+' · '+LRI('−max→0')+' · '+LRI('0→+max')+' (السعة A لا تغيّر T)':'4 wave phases: +max→0 · 0→−max · −max→0 · 0→+max (A does not change T)'}
  ]:[
   {k:1,t:`T = 2π√(${nf(P.m,2)}÷${nf(P.k,0)}) = ${nf(K.T,2)} s`},
   {k:2,t:`PE + KE = ${nf(K.PE,2)} + ${nf(K.KE,2)} = ${nf(K.Etot,2)} J`}
  ];
  eqBox(x,V,C,A?'الحركة التوافقية البسيطة لكتلة ونابض':'Mass-spring SHM & period',rows,A,hi==='period');
 },
 draw2d(x,V,C,S,P){
  const wide=V.w>=640,R=wide?V.w-Math.min(336,V.w*.37)-24:V.w-12,cx=R*.54,cy=wide?V.h*.46:V.h*.54;
  const K=sK(P,S.t),wallX=Math.max(24,cx-Math.min(220,R*.42)),scPx=Math.min(480,R*1.15);
  const bx=cx+K.x*scPx;
  x.save();x.direction='ltr';
  /* Frictionless horizontal track + left wall */
  x.fillStyle='#475569';x.fillRect(wallX-8,cy-44,8,64);
  x.strokeStyle=alpha2(C.ink,.35);x.lineWidth=3;x.beginPath();x.moveTo(wallX-8,cy+20);x.lineTo(R-18,cy+20);x.stroke();
  /* -A, x = 0, +A markers */
  [[-P.A,'−A'],[0,'x = 0'],[P.A,'+A']].forEach(([xm,tag])=>{
   const mx=cx+xm*scPx;
   x.strokeStyle=xm===0?(C.a||'#2F6FD0'):alpha2(C.muted,.6);x.lineWidth=1.5;x.setLineDash([4,3]);
   x.beginPath();x.moveTo(mx,cy-42);x.lineTo(mx,cy+28);x.stroke();x.setLineDash([]);
   x.fillStyle=xm===0?(C.a||'#2F6FD0'):C.muted;x.font='700 10.5px "IBM Plex Mono",monospace';x.textAlign='center';
   x.fillText(tag,mx,cy+38);
  });
  /* Horizontal coiled spring + sliding block */
  const bw=Math.round(30+Math.cbrt(P.m)*12);
  drawCoil2D(x,wallX,cy-2,bx-bw/2,cy-2,10,14,C.dark?'#94a3b8':'#475569',3);
  x.fillStyle=C.a||'#2F6FD0';x.beginPath();x.roundRect?x.roundRect(bx-bw/2,cy-bw/2+1,bw,bw-2,6):x.rect(bx-bw/2,cy-bw/2+1,bw,bw-2);x.fill();
  x.fillStyle='#fff';x.font='700 10.5px "IBM Plex Mono",monospace';x.textAlign='center';
  x.fillText(nf(P.m,1)+'kg',bx,cy+3);
  /* Velocity v arrow (green) and Acceleration a arrow (red) */
  const vLen=(K.v/Math.max(.4,K.vmax))*64,aLen=(K.a/Math.max(1,K.amax))*64;
  if(Math.abs(vLen)>4){arrow(x,bx,cy-bw/2-12,bx+vLen,cy-bw/2-12,C.ok||'#1E8A55',3);x.fillStyle=C.ok||'#1E8A55';x.fillText('v',bx+vLen+(vLen>0?9:-9),cy-bw/2-9)}
  if(Math.abs(aLen)>4){arrow(x,bx,cy-bw/2-28,bx+aLen,cy-bw/2-28,C.hot||'#D9534F',3);x.fillStyle=C.hot||'#D9534F';x.fillText('a',bx+aLen+(aLen>0?9:-9),cy-bw/2-25)}
  x.restore();
 },
 three:null
};
const GS={};
SPR.three={fov:()=>43,
 build(TH,sc){
  lights(TH,sc);const g=GS;
  g.bench=new TH.Mesh(new TH.BoxGeometry(7.2,.24,3.4),new TH.MeshStandardMaterial({color:0xdfe6ec,roughness:.82}));
  g.bench.position.y=-.54;sc.add(g.bench);
  const rail=new TH.Mesh(new TH.BoxGeometry(5.6,.08,.56),new TH.MeshStandardMaterial({color:0x94a3b8,metalness:.6,roughness:.25}));
  rail.position.set(.2,-.38,0);sc.add(rail);
  const wall=new TH.Mesh(new TH.BoxGeometry(.24,1.25,1.4),new TH.MeshStandardMaterial({color:0x334155,roughness:.5}));
  wall.position.set(-2.55,.15,0);sc.add(wall);
  /* Horizontal spring anchored at x = -2.43 */
  g.coil=makeHelix3D(TH,'x',11,.21,.028);g.coil.position.set(-2.43,.06,0);sc.add(g.coil);
  /* Sliding mass block */
  g.block=new TH.Mesh(new TH.BoxGeometry(.64,.60,.64),new TH.MeshStandardMaterial({color:0x2563eb,roughness:.32,metalness:.2}));
  sc.add(g.block);
  {const b=g.block;swapModel(TH,'glider-block',b,()=>GS.block===b&&!!b.parent,{body:b})}
  /* Markers at -A, x = 0, +A */
  g.mEq=dashLine(TH,0x2563eb,2);setLine(g.mEq,[[0,-.33,-.65],[0,-.33,.65]]);sc.add(g.mEq);
  g.mL=dashLine(TH,0x64748b,2);g.mR=dashLine(TH,0x64748b,2);sc.add(g.mL,g.mR);
  g.lEq=label3(TH,'x = 0','#2563eb',.26);g.lEq.position.set(0,-.22,.84);sc.add(g.lEq);
  g.lLA=label3(TH,'−A','#64748b',.24);g.lRA=label3(TH,'+A','#64748b',.24);sc.add(g.lLA,g.lRA);
  /* Velocity (green) and Acceleration/Restoring force (red) arrows */
  g.aV=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,0x1e8a55,.24,.16);
  g.aA=new TH.ArrowHelper(new TH.Vector3(-1,0,0),new TH.Vector3(),1,0xd9534f,.24,.16);
  g.lV=label3(TH,'v','#1e8a55',.28);g.lA=label3(TH,'a','#d9534f',.28);
  sc.add(g.aV,g.aA,g.lV,g.lA);
 },
 update(TH,S,P,C,hi){
  const g=GS,K=sK(P,S.t),dark=C.dark,bg=dark?'rgba(15,24,34,.86)':'rgba(255,255,255,.90)';
  g.bench.material.color.set(dark?'#18232c':'#dfe6ec');
  /* World scale: 1 m = 6.2 world units around x = 0 */
  const WSC=6.2,wx=K.x*WSC,wA=P.A*WSC,bs=Math.max(.75,Math.min(1.4,Math.cbrt(P.m/.65)));
  g.block.scale.set(bs,bs,bs);
  g.block.position.set(wx,-.34+.30*bs,0);
  g.block.material.emissive.setHex(hi==='period'||hi==='xva'||hi==='phases'?0x0f2448:0);
  const leftFace=wx-.32*bs;
  g.coil.position.y=-.34+.30*bs;
  g.coil.scale.set(Math.max(.35,leftFace-(-2.43)),1,1);
  setLine(g.mL,[[-wA,-.33,-.55],[-wA,-.33,.55]]);
  setLine(g.mR,[[wA,-.33,-.55],[wA,-.33,.55]]);
  relabel(g.lEq,'x = 0',dark?'#60a5fa':'#2563eb',bg);
  relabel(g.lLA,'−A',dark?'#94a3b8':'#475569',bg);g.lLA.position.set(-wA,-.22,.76);
  relabel(g.lRA,'+A',dark?'#94a3b8':'#475569',bg);g.lRA.position.set(wA,-.22,.76);
  const vLen=Math.abs(K.v/Math.max(.4,K.vmax))*1.35,aLen=Math.abs(K.a/Math.max(1,K.amax))*1.35;
  const topB=-.34+.60*bs;
  if(vLen>.07){
   const d=K.v>=0?1:-1;setArrow(TH,g.aV,wx,topB+.18,0,d,0,vLen,0);
   relabel(g.lV,'v',dark?'#4ade80':'#15803d',bg);g.lV.position.set(wx+d*(vLen+.22),topB+.18,0);g.lV.visible=true;
  }else{g.aV.visible=g.lV.visible=false}
  if(aLen>.07){
   const d=K.a>=0?1:-1;setArrow(TH,g.aA,wx,topB+.52,0,d,0,aLen,0);
   relabel(g.lA,'a',dark?'#ff8a80':'#c0392b',bg);g.lA.position.set(wx+d*(aLen+.22),topB+.52,0);g.lA.visible=true;
  }else{g.aA.visible=g.lA.visible=false}
 },
 observer(){return clear({pos:[.3,1.8,5.7],look:[-.15,0,0]},.7)},
 zoom(){return clear({pos:[0,1.1,3.5],look:[0,.05,0]},.55)},
 ride(){return clear({pos:[0,4.8,.05],look:[0,0,0]},.6)}
};
const SPR_SPEC={id:'spring',lang:'en',cam:'observer',title:{en:'Mass on a spring',ar:'كتلة على نابض'},
 ui:{en:{ride:'Top view'},ar:{ride:'منظر علوي'}},
 alt:{en:'A mass attached to a spring oscillates in simple harmonic motion, trading elastic PE and kinetic energy KE with period T = 2π√(m/k). Watch the 4 quarter-wave phases in slow motion.',ar:'كتلة متصلة بنابض تهتز بحركة توافقية بسيطة، وتتبادل طاقة الوضع المرونية وطاقة الحركة بزمن دوري T = 2π√(m/k). راقب أطوار الموجة الأربعة بالحركة البطيئة.'},
 params:[
  {id:'m',hero:true,label:{en:'Mass m',ar:'الكتلة '+LRI('m')},min:.20,max:2.50,step:.10,value:.50,fmt:v=>(+v).toFixed(2)+' kg'},
  {id:'k',label:{en:'Spring constant k',ar:'ثابت النابض '+LRI('k')},min:20,max:200,step:5,value:80,fmt:v=>v+' N/m'},
  {id:'A',label:{en:'Pull amplitude A',ar:'سعة الاهتزاز '+LRI('A')},min:.06,max:.24,step:.02,value:.12,fmt:v=>(+v).toFixed(2)+' m'},
  {id:'slow',label:{en:'Speed of time',ar:'سرعة الزمن'},min:.02,max:1.00,step:.01,value:.45,fmt:(v,L)=>v>=.99?(L==='ar'?'حقيقي':'real'):'× '+(+v).toFixed(2)}
 ],
 elements:[
  {id:'xva',label:{en:'Position, v & a',ar:'الموضع والسرعة والتسارع'},note:{en:'At the ends (±A), speed v = 0 and acceleration |a| is maximum. Passing equilibrium (x = 0), a = 0 and speed |v| is maximum!',ar:'عند الطرفين ('+LRI('±A')+') تكون السرعة '+LRI('v = 0')+' والتسارع أكبر ما يمكن، وعند الاتزان ('+LRI('x = 0')+') يكون '+LRI('a = 0')+' والسرعة أكبر ما يمكن!'}},
  {id:'phases',label:{en:'4 wave phases',ar:'أطوار الموجة الأربعة'},note:{en:'One full wave has 4 equal quarter-cycles (¼T each): (1) +max → 0, (2) 0 → −max, (3) −max → 0, and (4) 0 → +max. Use "Slow: on" or "Next phase (¼T)" to show each step.',ar:'تتكون الموجة الكاملة من 4 أطوار متساوية (كل منها '+LRI('¼T')+'): (1) '+LRI('+max → 0')+'، (2) '+LRI('0 → −max')+'، (3) '+LRI('−max → 0')+'، و(4) '+LRI('0 → +max')+'. استخدم "بطيء: يعمل" أو "الطور التالي '+LRI('(¼T)')+'".'}},
  {id:'energy',label:{en:'PE ↔ KE bars',ar:'تبادل '+LRI('PE ↔ KE')},note:{en:'Total energy E = ½kA² stays constant: it is 100 % spring PE at ±A and 100 % kinetic energy KE at x = 0.',ar:'الطاقة الكلية '+LRI('E = ½kA²')+' ثابتة: تكون كلها طاقة وضع مرونية عند '+LRI('±A')+' وكلها طاقة حركية عند '+LRI('x = 0')+'.'}},
  {id:'period',label:{en:'T = 2π√(m/k)',ar:LRI('T = 2π√(m/k)')},note:{en:'Heavier mass m → longer period T. Softer spring (smaller k) → longer T. Amplitude A does NOT change T!',ar:'كتلة أكبر أو نابض ألين (أصغر '+LRI('k')+') ← زمن دوري '+LRI('T')+' أطول. أما السعة '+LRI('A')+' فلا تغيّر الزمن الدوري!'}}
 ],
 beats:[
  {label:{en:'Pull and release: x, v, a & energy',ar:'اسحب وأفلت: '+LRI('x, v, a')+' والطاقة'},cam:'observer',reset:true,set:{m:.50,k:80,A:.12,slow:.45},play:true,focus:'energy',
   caption:{en:'Pull the 0.50 kg block to A = 0.12 m and release! At ±A, v = 0 and spring PE is max; at x = 0, a = 0 and KE is max. With m = 0.50 kg and k = 80 N/m, period T = 2π√(0.50 ÷ 80) = 0.50 s.',ar:'اسحب الكتلة ('+LRI('0.50 kg')+') إلى '+LRI('A = 0.12 m')+' وأفلتها! عند '+LRI('±A')+' تكون '+LRI('v = 0')+' وطاقة النابض عظمى، وعند '+LRI('x = 0')+' يكون '+LRI('a = 0')+' وطاقة الحركة عظمى. الزمن الدوري '+LRI('T = 0.50 s')+'.'}},
  {label:{en:'Heavier mass (4× m) → 2× period T',ar:'كتلة أثقل ('+LRI('4× m')+') ← ضعف الزمن الدوري'},cam:'observer',reset:false,set:{m:2.00,k:80,A:.12,slow:.45},play:true,focus:'period',
   caption:{en:'Quadruple the mass from 0.50 kg to 2.00 kg. More inertia makes it accelerate more slowly, doubling the period T = 2π√(m/k) from 0.50 s to 0.99 s!',ar:'ضاعف الكتلة 4 مرات من '+LRI('0.50 kg')+' إلى '+LRI('2.00 kg')+'. يزداد القصور الذاتي فيتضاعف الزمن الدوري '+LRI('T = 2π√(m/k)')+' من '+LRI('0.50 s')+' إلى '+LRI('0.99 s')+'!'}},
  {label:{en:'Softer spring (¼ k) → 2× period T',ar:'نابض ألين ('+LRI('¼ k')+') ← ضعف الزمن الدوري'},cam:'observer',reset:false,set:{m:.50,k:20,A:.12,slow:.45},play:true,focus:'period',
   caption:{en:'Keep m = 0.50 kg and switch to a softer spring (k = 20 N/m instead of 80 N/m). The gentler restoring force again doubles the period T to 0.99 s!',ar:'أبقِ الكتلة '+LRI('0.50 kg')+' واستخدم نابضًا ألين ('+LRI('k = 20 N/m')+' بدلًا من '+LRI('80 N/m')+'). قوة الإرجاع الأضعف تضاعف الزمن الدوري أيضًا إلى '+LRI('0.99 s')+'!'}},
  {label:{en:'Double amplitude A → SAME period T!',ar:'مضاعفة السعة '+LRI('A')+' ← الزمن الدوري ثابت!'},cam:'observer',reset:false,set:{m:.50,k:80,A:.24,slow:.45},play:true,focus:'period',
   caption:{en:'Return to m = 0.50 kg, k = 80 N/m and double the pull amplitude A from 0.12 m to 0.24 m. Total energy quadruples and max speed doubles, so the block covers the wider path in the EXACT same period T = 0.50 s!',ar:'ضاعف السعة '+LRI('A')+' من '+LRI('0.12 m')+' إلى '+LRI('0.24 m')+'. تتضاعف الطاقة 4 مرات وتتضاعف السرعة القصوى، فتقطع الكتلة المسار الأوسع في الزمن الدوري نفسه تمامًا '+LRI('T = 0.50 s')+'!'}},
  {label:{en:'Slow motion: the 4 phases of a wave',ar:'حركة بطيئة: أطوار الموجة الأربعة'},cam:'observer',reset:true,set:{m:.50,k:80,A:.12,slow:.05},play:true,focus:'phases',
   caption:{en:'Slow time down to ×0.05 (or down to ×0.02!) to trace all 4 quarter-wave phases: (1) +max → 0, (2) 0 → −max, (3) −max → 0, and (4) 0 → +max. Press "Next phase (¼T)" to step and pause after each phase!',ar:'أبطئ الزمن إلى '+LRI('×0.05')+' (أو حتى '+LRI('×0.02')+') لمتابعة أطوار الموجة الأربعة: (1) '+LRI('+max → 0')+'، (2) '+LRI('0 → −max')+'، (3) '+LRI('−max → 0')+'، و(4) '+LRI('0 → +max')+'. اضغط "الطور التالي '+LRI('(¼T)')+'" للتوقف بعد كل طور!'}}
 ],
 module:SPR
};
function syncSprBtns(){
 const A=sprLang==='ar',kit=window.__shSpring,isSlow=kit&&kit.P.slow<=.08;
 if(sprSlowBtn){
  sprSlowBtn.dir=A?'rtl':'ltr';
  sprSlowBtn.textContent=A?(isSlow?'بطيء: يعمل':'بطيء: متوقف'):(isSlow?'Slow: on':'Slow: off');
  sprSlowBtn.setAttribute('aria-pressed',String(!!isSlow));
 }
 if(sprPhaseBtn){
  sprPhaseBtn.dir=A?'rtl':'ltr';
  sprPhaseBtn.textContent=A?('الطور التالي '+LRI('(¼T)')):'Next phase (¼T)';
 }
}
function bindSpringBtns(){
 const host=$('#p-spring'),trp=host&&host.querySelector('.transport'),kit=window.__shSpring;
 if(!trp||!kit||kit.__sprBound)return;kit.__sprBound=true;
 sprSlowBtn=document.createElement('button');sprSlowBtn.type='button';sprSlowBtn.className='btn';sprSlowBtn.id='sprSlowBtn';
 sprPhaseBtn=document.createElement('button');sprPhaseBtn.type='button';sprPhaseBtn.className='btn';sprPhaseBtn.id='sprPhaseBtn';
 sprSlowBtn.onclick=()=>SPR.act('toggleSlow',kit.state,kit.P);
 sprPhaseBtn.onclick=()=>SPR.act('nextPhase',kit.state,kit.P);
 trp.appendChild(sprSlowBtn);trp.appendChild(sprPhaseBtn);
 syncSprBtns();
}

/* ======================= TAB 3: SIMPLE PENDULUM ======================= */
/* T = 2π√(l/g) for small angles: length l and gravity g change T; mass m and small angle θ₀ do NOT!
   Book Example 2: a 36.9 cm (0.369 m) pendulum has period T = 1.22 s
     → g = 4π² l ÷ T² = 4π² × 0.369 ÷ 1.22² = 9.787... ≈ 9.79 m/s².
   Includes interactive 10-swing stopwatch (auto 10-swing timer + manual start/stop) to measure T and find g! */
let penLang='en';
function pK(P,t){
 const lm=P.lcm/100,w=Math.sqrt(P.g/lm),T=TAU/w;
 const th0=P.th0*Math.PI/180,th=th0*Math.cos(w*t),om=-th0*w*Math.sin(w*t);
 const gCalc=(4*Math.PI*Math.PI*lm)/(T*T);
 return {lm,w,T,th0,th,om,gCalc};
}
const PEN={
 init(){return {t:0,swMode:'idle',swT:0,swCount:0,measT:null,measG:null}},
 onParam(id,v,S){if(id==='lcm'||id==='g'){S.swMode='idle';S.swT=0;S.swCount=0;S.measT=null;S.measG=null}},
 act(name,S,P){
  if(name==='auto10'){S.t=0;S.swMode='auto';S.swT=0;S.swCount=0;S.measT=null;S.measG=null}
  if(name==='tap'){
   if(S.swMode==='manual'){
    S.swMode='done';
    if(S.swT>.2){const Tm=S.swT/10,lm=P.lcm/100;S.measT=Tm;S.measG=(4*Math.PI*Math.PI*lm)/(Tm*Tm)}
   }else{S.t=0;S.swMode='manual';S.swT=0;S.swCount=0;S.measT=null;S.measG=null}
  }
  syncPendBtns();
 },
 step(dt,P,S,snd){
  const K=pK(P,S.t),prevN=Math.floor(S.t/K.T);
  S.t+=dt;
  const curN=Math.floor(S.t/K.T);
  if(S.swMode==='auto'){
   S.swT+=dt;
   if(curN>prevN&&S.swCount<10){
    S.swCount=Math.min(10,curN);
    if(snd)snd.blip(S.swCount===10?780:560,.04,.035);
    if(S.swCount>=10){
     S.swT=10*K.T;S.swMode='done';S.measT=K.T;S.measG=(4*Math.PI*Math.PI*K.lm)/(K.T*K.T);
     syncPendBtns();
    }
   }
  }else if(S.swMode==='manual'){
   S.swT+=dt;S.swCount=Math.floor(S.swT/K.T);
   if(curN>prevN&&snd)snd.blip(560,.035,.03);
  }
 },
 readout(S,P,L){
  penLang=L;syncPendBtns();
  const A=ar(L),K=pK(P,S.t);
  return [
   [A?'طول البندول '+LRI('l'):'Length l',nf(P.lcm,1)+' cm ('+nf(K.lm,3)+' m)'],
   [A?'الزمن الدوري '+LRI('T = 2π√(l/g)'):'Period T = 2π√(l/g)',nf(K.T,2)+' s'],
   [A?'زمن 10 اهتزازات':'10 swings (10T)',nf(10*K.T,2)+' s'],
   [A?'ساعة التوقيت':'Stopwatch',nf(S.swT,2)+' s ('+S.swCount+'/10)'],
   [A?'الجاذبية المحسوبة '+LRI('g'):'Found g = 4π²l÷T²',(S.measG!=null?nf(S.measG,2):nf(P.g,2))+' m/s²'],
   [A?'كتلة الثقل '+LRI('m'):'Bob mass m',nf(P.m,2)+' kg']
  ];
 },
 badge(S,P,L){
  penLang=L;syncPendBtns();
  const K=pK(P,S.t),isEx2=Math.abs(P.lcm-36.9)<.06&&Math.abs(P.g-9.79)<.02;
  if(isEx2)return tr(L,'Ex. 2: l = 36.9 cm, T = 1.22 s → g ≈ 9.79 m/s²','المثال 2: '+LRI('l = 36.9 cm, T = 1.22 s → g ≈ 9.79 m/s²'));
  return tr(L,`T = 2π√(l/g) = ${nf(K.T,2)} s · mass m & θ₀ don't change T`,LRI(`T = ${nf(K.T,2)} s`)+' · الكتلة والزاوية الصغيرة لا تغيّران '+LRI('T'));
 },
 hud(x,V,C,S,P,L,hi){
  penLang=L;const A=ar(L),B=col2(V),K=pK(P,S.t),P1=B[0],P2=B[1],sm1=P1.w<200,sm2=P2.w<200;
  /* Panel 1: 10-Swing Stopwatch & g Finder */
  panel(x,P1,C,hi==='timer',A?'ساعة 10 اهتزازات وحساب g':'10-swing timer & find g',A);
  x.save();x.direction='ltr';
  const lx=P1.x+10,wv=P1.w-20;
  x.font='700 '+(sm1?11:15)+'px "IBM Plex Mono",monospace';
  x.fillStyle=S.swMode==='done'?(C.ok||'#1E8A55'):(C.a||'#2F6FD0');
  const tDisp=S.swMode==='idle'?10*K.T:S.swT,cntDisp=S.swMode==='idle'?10:S.swCount;
  x.fillText(sm1?`t = ${nf(tDisp,2)}s (${cntDisp}/10)`:(A?`t₁₀ = ${nf(tDisp,2)} s   [${cntDisp} / 10]`:`t₁₀ = ${nf(tDisp,2)} s   [${cntDisp} / 10 swings]`),lx,P1.y+(sm1?32:38));
  /* Progress bar for 10 swings */
  const prog=Math.min(1,cntDisp/10);
  x.fillStyle=alpha2(C.ink,.1);x.fillRect(lx,P1.y+(sm1?38:46),wv,sm1?8:13);
  x.fillStyle=S.swMode==='done'?(C.ok||'#1E8A55'):(C.brass||'#B8913A');
  x.fillRect(lx,P1.y+(sm1?38:46),Math.max(3,prog*wv),sm1?8:13);
  if(!sm1){
   const Tm=S.measT!=null?S.measT:K.T,gm=S.measG!=null?S.measG:K.gCalc;
   x.font='700 11px "IBM Plex Mono",monospace';x.fillStyle=C.ink;
   x.fillText(`T = t₁₀ ÷ 10 = ${nf(Tm*10,2)} ÷ 10 = ${nf(Tm,2)} s`,lx,P1.y+78);
   x.fillStyle=C.brass||'#B8913A';
   x.fillText(`g = 4π²l ÷ T² = 4π²(${nf(K.lm,3)}) ÷ ${nf(Tm,2)}²`,lx,P1.y+98);
   x.fillStyle=C.ok||'#1E8A55';x.font='700 12px "IBM Plex Mono",monospace';
   x.fillText(`  = ${nf(gm,2)} m/s²`+(S.measG!=null?'  ✓':''),lx,P1.y+116);
  }else{
   const gm=S.measG!=null?S.measG:K.gCalc;
   x.font='700 9.5px "IBM Plex Mono",monospace';x.fillStyle=C.ok||'#1E8A55';
   x.fillText('g ≈ '+nf(gm,2)+' m/s²',lx,P1.y+60);
  }
  x.restore();

  /* Panel 2: Period T vs Length l curve (showing mass m & θ₀ do not shift curve!) */
  panel(x,P2,C,hi==='tpend',A?'الزمن الدوري يتغير مع الطول l فقط':'Period T vs length l (not m!)',A);
  const gx=P2.x+(sm2?22:36),gy=P2.y+(sm2?20:26),gw=P2.w-(sm2?32:48),gh=P2.h-(sm2?30:46);
  x.save();x.direction='ltr';
  x.strokeStyle=alpha2(C.ink,.4);x.lineWidth=1;
  x.beginPath();x.moveTo(gx,gy);x.lineTo(gx,gy+gh);x.lineTo(gx+gw,gy+gh);x.stroke();
  const tMax=2.6;
  x.strokeStyle=C.a||'#2F6FD0';x.lineWidth=2.2;x.beginPath();
  for(let i=1;i<=50;i++){
   const lVal=(i/50)*1.20,tVal=TAU*Math.sqrt(lVal/P.g);
   const px=gx+(lVal/1.20)*gw,py=gy+gh-Math.min(1,tVal/tMax)*gh;
   i===1?x.moveTo(px,py):x.lineTo(px,py);
  }
  x.stroke();
  const curX=gx+(K.lm/1.20)*gw,curY=gy+gh-Math.min(1,K.T/tMax)*gh;
  x.fillStyle=C.hot||'#D9534F';x.beginPath();x.arc(curX,curY,sm2?3.8:5,0,TAU);x.fill();
  if(!sm2){
   x.fillStyle=C.muted;x.font='600 9.5px "IBM Plex Mono",monospace';x.textAlign='center';
   x.fillText('0',gx,gy+gh+12);x.fillText('60 cm',gx+gw*.5,gy+gh+12);x.fillText('120 cm',gx+gw-10,gy+gh+12);
   x.textAlign='right';x.fillText('2.6s',gx-4,gy+9);
  }
  x.restore();

  /* Bottom-left live equation box */
  const isEx2=Math.abs(P.lcm-36.9)<.06&&Math.abs(P.g-9.79)<.02;
  const rows=V.w>=640?[
   {k:1,t:`T = 2π √(l ÷ g) = 2π √(${nf(K.lm,3)} m ÷ ${nf(P.g,2)} m/s²) = ${nf(K.T,2)} s`},
   {k:2,t:`g = 4π² l ÷ T² = 4π²(${nf(K.lm,3)}) ÷ (${nf(K.T,2)})² = ${nf(K.gCalc,2)} m/s²`+(isEx2?'  (Ex. 2 ✓)':'')},
   {k:3,ar:A,sm:true,t:A?'طول الخيط l والجاذبية g فقط يغيّران الزمن الدوري؛ الكتلة والزاوية الصغيرة لا تغيّرانه.':'Only length l and gravity g change T; bob mass m and small angle θ₀ do not.'}
  ]:[
   {k:1,t:`T = 2π√(${nf(K.lm,3)}÷${nf(P.g,2)}) = ${nf(K.T,2)} s`},
   {k:2,t:`g = 4π²l÷T² ≈ ${nf(K.gCalc,2)} m/s²`+(isEx2?' (Ex. 2 ✓)':'')}
  ];
  eqBox(x,V,C,A?'معادلة البندول البسيط وإيجاد g':'Simple pendulum & finding g',rows,A,hi==='tpend');
 },
 draw2d(x,V,C,S,P){
  const wide=V.w>=640,R=wide?V.w-Math.min(336,V.w*.37)-24:V.w-12,px0=R*.48,py0=wide?46:84;
  const K=pK(P,S.t),maxLen=wide?V.h-185:V.h-195,Lpx=Math.max(55,(K.lm/1.20)*maxLen);
  const bx=px0+Lpx*Math.sin(K.th),by=py0+Lpx*Math.cos(K.th);
  x.save();x.direction='ltr';
  x.fillStyle='#334155';x.fillRect(px0-44,py0-7,88,7);
  /* Vertical equilibrium dashed line + release arc */
  x.strokeStyle=alpha2(C.a||'#2F6FD0',.5);x.lineWidth=1.4;x.setLineDash([5,4]);
  x.beginPath();x.moveTo(px0,py0);x.lineTo(px0,py0+Lpx+26);x.stroke();
  x.beginPath();x.arc(px0,py0,Lpx,Math.PI/2-K.th0,Math.PI/2+K.th0);x.stroke();x.setLineDash([]);
  /* String + bob scaled by m^(1/3) */
  x.strokeStyle=C.ink;x.lineWidth=2.2;x.beginPath();x.moveTo(px0,py0);x.lineTo(bx,by);x.stroke();
  const br=Math.round(11+Math.cbrt(P.m)*7);
  x.fillStyle=C.brass||'#B8913A';x.beginPath();x.arc(bx,by,br,0,TAU);x.fill();
  /* Restoring tangent force arrow −mg sin θ */
  const fTan=-Math.sin(K.th)*56;
  if(Math.abs(fTan)>3)arrow(x,bx,by,bx+fTan*Math.cos(K.th),by-fTan*Math.sin(K.th),C.hot||'#D9534F',2.8);
  x.fillStyle=C.ink;x.font='700 11px "IBM Plex Mono",monospace';x.textAlign='left';
  x.fillText('l = '+nf(P.lcm,1)+' cm',(px0+bx)/2+10,(py0+by)/2);
  x.restore();
 },
 three:null
};
const GP={};
PEN.three={fov:()=>43,
 build(TH,sc){
  lights(TH,sc);const g=GP;
  const stM=new TH.MeshStandardMaterial({color:0x334155,metalness:.55,roughness:.4});
  g.base=new TH.Mesh(new TH.BoxGeometry(6.0,.18,4.0),new TH.MeshStandardMaterial({color:0xe2e8f0,roughness:.85}));
  g.base.position.y=-1.95;sc.add(g.base);
  const post=new TH.Mesh(new TH.CylinderGeometry(.07,.07,4.2,16),stM);post.position.set(0,.15,-.42);sc.add(post);
  const arm=new TH.Mesh(new TH.BoxGeometry(.24,.10,.56),stM);arm.position.set(0,2.22,-.18);sc.add(arm);
  {const bs=g.base;mountStand(TH,sc,stM,()=>GP.base===bs&&!!bs.parent,[0,-1.86,-.42],-Math.PI/2,[0,2.22,-.42],Math.PI/2)}
  /* Vertical equilibrium reference line + arc */
  g.eqLine=dashLine(TH,0x2563eb,2);sc.add(g.eqLine);
  g.arc=dashLine(TH,0x64748b,36);sc.add(g.arc);
  /* String + Brass bob */
  g.str=new TH.Mesh(new TH.CylinderGeometry(.016,.016,1,10),new TH.MeshStandardMaterial({color:0x475569}));
  sc.add(g.str);
  g.bob=new TH.Mesh(new TH.SphereGeometry(.22,24,18),new TH.MeshStandardMaterial({color:0xd49b35,metalness:.7,roughness:.24}));
  sc.add(g.bob);
  g.aF=new TH.ArrowHelper(new TH.Vector3(-1,0,0),new TH.Vector3(),1,0xd9534f,.22,.15);
  g.lL=label3(TH,'l = 36.9 cm','#13232b',.28);
  sc.add(g.aF,g.lL);
 },
 update(TH,S,P,C){
  const g=GP,K=pK(P,S.t),dark=C.dark,bg=dark?'rgba(15,24,34,.86)':'rgba(255,255,255,.90)';
  g.base.material.color.set(dark?'#18232c':'#e2e8f0');
  const yPiv=2.18,Lw=0.85+(K.lm/1.20)*2.55;
  const bx=Lw*Math.sin(K.th),by=yPiv-Lw*Math.cos(K.th);
  setLine(g.eqLine,[[0,yPiv,0],[0,yPiv-Lw-.28,0]]);
  const arcPts=[];
  for(let i=0;i<=32;i++){const a=-K.th0+(i/32)*2*K.th0;arcPts.push([Lw*Math.sin(a),yPiv-Lw*Math.cos(a),0])}
  setLine(g.arc,arcPts);
  g.str.scale.set(1,Lw,1);
  g.str.position.set(bx/2,(yPiv+by)/2,0);
  g.str.rotation.z=K.th;
  const bs=Math.max(.72,Math.min(1.45,Math.cbrt(P.m/.50)));
  g.bob.scale.set(bs,bs,bs);g.bob.position.set(bx,by,0);
  const fLen=Math.abs(Math.sin(K.th))*3.2;
  if(fLen>.06){
   const sg=K.th>0?-1:1;
   setArrow(TH,g.aF,bx,by,0,sg*Math.cos(K.th),sg*Math.sin(K.th),Math.min(1.1,fLen),0);
  }else g.aF.visible=false;
  relabel(g.lL,'l = '+nf(P.lcm,1)+' cm',dark?'#edf4f7':'#13232b',bg);
  g.lL.position.set(bx*.5-.55,(yPiv+by)*.5,.12);
 },
 observer(){return clear({pos:[.6,.3,5.8],look:[0,.15,0]},.7)},
 zoom(){return clear({pos:[.2,.1,3.7],look:[0,.1,0]},.55)},
 ride(){return clear({pos:[2.2,.4,4.9],look:[0,.15,0]},.65)}
};
const PEN_SPEC={id:'pend',lang:'en',cam:'observer',title:{en:'Simple pendulum',ar:'البندول البسيط'},
 ui:{en:{ride:'Side angle'},ar:{ride:'زاوية جانبية'}},
 alt:{en:'A simple pendulum of length l swings with period T = 2π√(l/g). Time 10 swings to find g, and verify that bob mass and small release angle do not change T.',ar:'بندول بسيط طوله l يتأرجح بزمن دوري T = 2π√(l/g). وقّت 10 اهتزازات لحساب g وتحقّق أن الكتلة والزاوية الصغيرة لا تغيّران T.'},
 params:[
  {id:'lcm',hero:true,label:{en:'Length l',ar:'الطول '+LRI('l')},min:15.0,max:120.0,step:.1,value:36.9,fmt:v=>(+v).toFixed(1)+' cm'},
  {id:'m',label:{en:'Bob mass m',ar:'كتلة الثقل '+LRI('m')},min:.20,max:2.00,step:.10,value:.50,fmt:v=>(+v).toFixed(2)+' kg'},
  {id:'th0',label:{en:'Small angle θ₀',ar:'زاوية الإطلاق '+LRI('θ₀')},min:4,max:15,step:1,value:8,fmt:v=>v+'°'},
  {id:'g',label:{en:'Gravity g',ar:'الجاذبية '+LRI('g')},min:1.60,max:15.00,step:.01,value:9.79,fmt:v=>(+v).toFixed(2)+' m/s²'}
 ],
 elements:[
  {id:'tpend',label:{en:'T = 2π√(l/g)',ar:LRI('T = 2π√(l/g)')},note:{en:'For small angles, a pendulum’s period depends ONLY on string length l and gravity g — never on bob mass m or small amplitude θ₀.',ar:'للزوايا الصغيرة يعتمد الزمن الدوري للبندول على الطول '+LRI('l')+' والجاذبية '+LRI('g')+' فقط، ولا يعتمد على الكتلة أو السعة الصغيرة.'}},
  {id:'timer',label:{en:'Time 10 swings → find g',ar:'توقيت 10 اهتزازات ← حساب '+LRI('g')},note:{en:'Timing 10 full swings and dividing by 10 reduces reaction-time error, letting you measure g = 4π²l ÷ T² accurately.',ar:'توقيت 10 اهتزازات كاملة والقسمة على 10 يقلل خطأ زمن ردّ الفعل، فنحسب '+LRI('g = 4π²l ÷ T²')+' بدقة.'}}
 ],
 beats:[
  {label:{en:'Example 2: l = 36.9 cm, T = 1.22 s → g',ar:'المثال 2: '+LRI('l = 36.9 cm, T = 1.22 s → g')},cam:'observer',reset:true,set:{lcm:36.9,m:.50,th0:8,g:9.79},play:true,focus:'tpend',
   caption:{en:'Book Example 2: a 36.9 cm (0.369 m) pendulum has a period T = 1.22 s. Rearranging T = 2π√(l/g) gives g = 4π²l ÷ T² = 4π²(0.369) ÷ (1.22)² ≈ 9.79 m/s²!',ar:'المثال 2 في الكتاب: بندول طوله '+LRI('36.9 cm')+' ('+LRI('0.369 m')+') زمنه الدوري '+LRI('T = 1.22 s')+'. من المعادلة نجد '+LRI('g = 4π²l ÷ T² = 4π²(0.369) ÷ 1.22² ≈ 9.79 m/s²')+'!'}},
  {label:{en:'Time 10 swings to measure g',ar:'وقّت 10 اهتزازات لقياس '+LRI('g')},cam:'observer',reset:false,set:{lcm:36.9,m:.50,th0:8,g:9.79},act:'auto10',play:true,focus:'timer',
   caption:{en:'Watch the 10-swing stopwatch count 10 full cycles: 10T = 12.20 s → T = 12.20 ÷ 10 = 1.22 s → g ≈ 9.79 m/s²! You can also use "Manual start / stop" below to time 10 swings yourself.',ar:'راقب ساعة الإيقاف تعدّ 10 اهتزازات كاملة: '+LRI('10T = 12.20 s')+' ومنها '+LRI('T = 1.22 s')+' فنحصل على '+LRI('g ≈ 9.79 m/s²')+'! ويمكنك تجربة الساعة اليدوية بنفسك.'}},
  {label:{en:'4× length l → 2× period T',ar:'مضاعفة الطول 4 مرات ← ضعف '+LRI('T')},cam:'observer',reset:false,set:{lcm:100.0,m:.50,th0:8,g:9.80},play:true,focus:'tpend',
   caption:{en:'Compare l = 25.0 cm (T = 1.00 s) with l = 100.0 cm (1.00 m) on Earth (g = 9.80 m/s²): making the pendulum 4× longer doubles its period T to 2.01 s!',ar:'عند زيادة طول البندول إلى '+LRI('100.0 cm')+' ('+LRI('1.00 m')+'، أي 4 أمثال '+LRI('25 cm')+') على الأرض ('+LRI('g = 9.80 m/s²')+'): يتضاعف الزمن الدوري إلى '+LRI('2.01 s')+'!'}},
  {label:{en:'Change mass m & θ₀ → SAME period T!',ar:'تغيير الكتلة والزاوية الصغيرة ← '+LRI('T')+' ثابت!'},cam:'observer',reset:false,set:{lcm:36.9,m:1.80,th0:14,g:9.79},play:true,focus:'tpend',
   caption:{en:'Make the bob 3.6× heavier (1.80 kg) and release from 14° instead of 8° at l = 36.9 cm. Gravity pulls the heavier bob proportionally harder, so mass cancels out and T stays 1.22 s!',ar:'اجعل الثقل أثقل ('+LRI('1.80 kg')+') وأطلقه من زاوية '+LRI('14°')+' عند '+LRI('l = 36.9 cm')+'. تلغى الكتلة من المعادلة فيبقى الزمن الدوري '+LRI('T = 1.22 s')+' دون تغيير!'}}
 ],
 module:PEN
};
let penAutoBtn=null,penTapBtn=null;
function syncPendBtns(){
 const A=penLang==='ar',kit=window.__shPend,m=kit&&kit.state.swMode;
 if(penAutoBtn)penAutoBtn.textContent=A?'وقّت 10 اهتزازات':'Time 10 swings';
 if(penTapBtn)penTapBtn.textContent=m==='manual'?(A?'أوقف عند 10 (احسب g)':'Stop at 10 (find g)'):(A?'ساعة يدوية (ابدأ)':'Manual timer (start)');
}
function bindPendBtns(){
 const host=$('#p-pend'),trp=host&&host.querySelector('.transport'),kit=window.__shPend;
 if(!trp||!kit||kit.__swBound)return;kit.__swBound=true;
 penAutoBtn=document.createElement('button');penAutoBtn.type='button';penAutoBtn.className='btn';penAutoBtn.id='sw10Btn';
 penTapBtn=document.createElement('button');penTapBtn.type='button';penTapBtn.className='btn';penTapBtn.id='swTapBtn';
 penAutoBtn.onclick=()=>{kit.play(true);PEN.act('auto10',kit.state,kit.P)};
 penTapBtn.onclick=()=>{kit.play(true);PEN.act('tap',kit.state,kit.P)};
 trp.appendChild(penAutoBtn);trp.appendChild(penTapBtn);
 syncPendBtns();
}

/* ======================= TAB 4: RESONANCE ======================= */
/* Driven swing with natural frequency f₀ = (1/2π)√(g/l).
   Small periodic pushes at f = f₀ arrive in step with velocity every cycle, building a large amplitude!
   Pushes at other frequencies fall out of step and oppose motion half the time, keeping amplitude small.
   (All default l, f, damping values are lab slider values, not book values.) */
let resLang='en';
function rNat(P){
 const g=9.80,w0=Math.sqrt(g/P.l),f0=w0/TAU,T0=1/f0;
 const gam=[0.16,0.25,0.36][P.damp-1]||0.16;
 const ad=[0.38,0.54,0.70][P.F0-1]||0.54;
 const ampOf=f=>{const wd=TAU*f;return (ad/Math.sqrt(Math.pow(w0*w0-wd*wd,2)+Math.pow(2*gam*wd,2)))*(180/Math.PI)};
 return {g,w0,f0,T0,gam,ad,ampSteady:ampOf(P.fd),ampPeak:ampOf(f0),ampOf};
}
const RES={
 init(){return {t:0,th:0,om:0,peakDeg:0}},
 onParam(id,v,S){if(id==='fd'||id==='l'){S.t=0;S.th=0;S.om=0;S.peakDeg=0}},
 act(name,S,P){
  if(name==='match'){
   const N=rNat(P);P.fd=+N.f0.toFixed(2);S.t=0;S.th=0;S.om=0;S.peakDeg=0;
  }
 },
 step(dt,P,S){
  const N=rNat(P),wd=TAU*P.fd,sub=6,h=Math.min(.05,dt)/sub;
  for(let i=0;i<sub;i++){
   S.t+=h;
   const push=N.ad*Math.cos(wd*S.t);
   const acc=-(N.g/P.l)*Math.sin(S.th)-2*N.gam*S.om+push;
   S.om+=acc*h;S.th+=S.om*h;
  }
  const curDeg=Math.abs(S.th)*180/Math.PI;
  S.peakDeg=Math.max(curDeg,S.peakDeg*(1-0.22*Math.min(.05,dt)));
 },
 readout(S,P,L){
  resLang=L;const A=ar(L),N=rNat(P),onRes=Math.abs(P.fd-N.f0)<.035;
  return [
   [A?'التردد الطبيعي '+LRI('f₀'):'Natural freq. f₀',nf(N.f0,2)+' Hz (T₀ = '+nf(N.T0,2)+' s)'],
   [A?'تردد الدفع '+LRI('f'):'Push frequency f',nf(P.fd,2)+' Hz'],
   [A?'سعة التأرجح الآن':'Current amplitude',nf(S.peakDeg,1)+'°'],
   [A?'السعة المستقرة المتوقعة':'Steady amplitude',nf(N.ampSteady,1)+'°'],
   [A?'أثر دفعة واحدة فقط':'Single-push tilt','≈ '+nf((N.ad/(N.w0*N.w0))*180/Math.PI,1)+'°'],
   [A?'الحالة':'State',onRes?(A?'رنين! (متزامن ✓)':'RESONANCE! (in step ✓)'):(A?'خارج الرنين':'Off resonance')]
  ];
 },
 badge(S,P,L){
  resLang=L;const N=rNat(P),onRes=Math.abs(P.fd-N.f0)<.035;
  if(onRes)return tr(L,`Resonance (f ≈ f₀ = ${nf(N.f0,2)} Hz): amplitude grows to ${nf(S.peakDeg,1)}°!`,'رنين ('+LRI(`f ≈ f₀ = ${nf(N.f0,2)} Hz`)+'): السعة تنمو إلى '+LRI(nf(S.peakDeg,1)+'°')+'!');
  return tr(L,`Off resonance (f = ${nf(P.fd,2)} vs f₀ = ${nf(N.f0,2)} Hz): stays small`,'خارج الرنين ('+LRI(`f = ${nf(P.fd,2)}`)+' مقابل '+LRI(`f₀ = ${nf(N.f0,2)} Hz`)+'): سعة صغيرة');
 },
 hud(x,V,C,S,P,L,hi){
  resLang=L;const A=ar(L),B=col2(V),N=rNat(P),P1=B[0],P2=B[1],sm1=P1.w<200,sm2=P2.w<200;
  /* Panel 1: Resonance curve — Amplitude vs Push frequency f */
  panel(x,P1,C,hi==='curve',A?'منحنى الرنين (السعة مقابل التردد)':'Resonance curve (amplitude vs f)',A);
  const gx=P1.x+(sm1?22:36),gy=P1.y+(sm1?20:26),gw=P1.w-(sm1?32:48),gh=P1.h-(sm1?30:46);
  const fMin=0.15,fMax=1.05,yMax=Math.max(32,N.ampPeak*1.12);
  const px=f=>gx+((f-fMin)/(fMax-fMin))*gw,py=a=>gy+gh-Math.min(1,a/yMax)*gh;
  x.save();x.direction='ltr';
  x.strokeStyle=alpha2(C.ink,.4);x.lineWidth=1;
  x.beginPath();x.moveTo(gx,gy);x.lineTo(gx,gy+gh);x.lineTo(gx+gw,gy+gh);x.stroke();
  /* Vertical f₀ dashed line */
  x.strokeStyle=alpha2(C.brass||'#B8913A',.75);x.setLineDash([4,3]);
  x.beginPath();x.moveTo(px(N.f0),gy);x.lineTo(px(N.f0),gy+gh);x.stroke();x.setLineDash([]);
  /* Resonance curve */
  x.strokeStyle=C.a||'#2F6FD0';x.lineWidth=2.3;x.beginPath();
  for(let i=0;i<=80;i++){
   const f=fMin+(i/80)*(fMax-fMin),a=N.ampOf(f);
   i?x.lineTo(px(f),py(a)):x.moveTo(px(f),py(a));
  }
  x.stroke();
  /* Steady marker (hollow) & current live amplitude dot (solid red) */
  x.strokeStyle=C.hot||'#D9534F';x.lineWidth=1.8;
  x.beginPath();x.arc(px(P.fd),py(N.ampSteady),sm1?3.5:4.8,0,TAU);x.stroke();
  x.fillStyle=C.hot||'#D9534F';
  x.beginPath();x.arc(px(P.fd),py(S.peakDeg),sm1?3.8:5.2,0,TAU);x.fill();
  if(!sm1){
   x.fillStyle=C.brass||'#B8913A';x.font='700 10px "IBM Plex Mono",monospace';x.textAlign='center';
   x.fillText('f₀ = '+nf(N.f0,2)+' Hz',Math.min(gx+gw-34,Math.max(gx+34,px(N.f0))),gy+10);
   x.fillStyle=C.muted;x.font='600 9.5px "IBM Plex Mono",monospace';
   x.fillText('0.2 Hz',gx+14,gy+gh+12);x.fillText('1.0 Hz',gx+gw-14,gy+gh+12);
  }
  x.restore();

  /* Panel 2: Push timing & Amplitude growth bar */
  panel(x,P2,C,hi==='push',A?'توقيت الدفعات ونمو السعة':'Push timing & amplitude growth',A);
  const pushNow=Math.cos(TAU*P.fd*S.t),power=pushNow*S.om,onRes=Math.abs(P.fd-N.f0)<.035;
  const lx=P2.x+10,wv=P2.w-20;
  x.save();x.direction='ltr';
  x.fillStyle=alpha2(C.ink,.1);x.fillRect(lx,P2.y+(sm2?24:32),wv,sm2?13:20);
  x.fillStyle=onRes?(C.ok||'#1E8A55'):(C.a||'#2F6FD0');
  x.fillRect(lx,P2.y+(sm2?24:32),Math.min(wv,Math.max(3,(S.peakDeg/32)*wv)),sm2?13:20);
  if(!sm2){
   x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
   const rx=A?P2.x+P2.w-10:lx;
   x.font='700 11px '+(A?'system-ui':'"IBM Plex Mono",monospace');
   x.fillStyle=power>=0?(C.ok||'#1E8A55'):(C.hot||'#D9534F');
   x.fillText(power>=-0.005?(A?'الدفعة مع الحركة ← تضيف طاقة ↑':'Push in step with swing → adds energy ↑'):(A?'الدفعة عكس الحركة ← تبطئ الأرجوحة ↓':'Push fights swing → removes energy ↓'),rx,P2.y+74);
   x.fillStyle=C.ink;x.font='600 10.5px '+(A?'system-ui':'"IBM Plex Mono",monospace');
   x.fillText(onRes?(A?'تطابق التردد الطبيعي f = f₀ يصنع الرنين!':'f = f₀: small pushes build huge amplitude!'):(A?'اضبط تردد الدفع ليساوي التردد الطبيعي f₀':'Match push frequency f to f₀ for resonance'),rx,P2.y+96);
  }else{
   x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
   x.font='700 9.5px '+(A?'system-ui':'"IBM Plex Mono",monospace');x.fillStyle=C.ink;
   x.fillText(A?'السعة: '+LRI(nf(S.peakDeg,1)+'°'):'Amp: '+nf(S.peakDeg,1)+'°',A?P2.x+P2.w-8:lx,P2.y+52);
  }
  x.restore();

  /* Bottom-left equation / principle box */
  const rows=V.w>=640?[
   {k:1,t:`Natural frequency: f₀ = 1 ÷ (2π√(l ÷ g)) = ${nf(N.f0,2)} Hz   (T₀ = ${nf(N.T0,2)} s)`},
   {k:2,t:`Push frequency:    f  = ${nf(P.fd,2)} Hz  →  steady amplitude ≈ ${nf(N.ampSteady,1)}°`},
   {k:3,ar:A,sm:true,t:A?'الرنين: دفعات صغيرة متكررة بالتردد الطبيعي للأرجوحة تجعل السعة تكبر كثيرًا.':'Resonance: small pushes at natural frequency f₀ make amplitude grow.'}
  ]:[
   {k:1,t:`f₀ = ${nf(N.f0,2)} Hz · f = ${nf(P.fd,2)} Hz`},
   {k:2,ar:A,t:A?'السعة الآن ≈ '+LRI(nf(S.peakDeg,1)+'°')+' (المستقرة '+LRI(nf(N.ampSteady,1)+'°')+')':`Amplitude ≈ ${nf(S.peakDeg,1)}° (steady ${nf(N.ampSteady,1)}°)`}
  ];
  eqBox(x,V,C,A?'شرط الرنين':'Resonance condition (f = f₀)',rows,A,hi==='curve');
 },
 draw2d(x,V,C,S,P){
  const wide=V.w>=640,R=wide?V.w-Math.min(336,V.w*.37)-24:V.w-12,px0=R*.52,py0=wide?44:82;
  const maxLen=wide?V.h-185:V.h-195,Lpx=Math.max(60,(P.l/1.80)*maxLen);
  const bx=px0+Lpx*Math.sin(S.th),by=py0+Lpx*Math.cos(S.th);
  const pushF=Math.cos(TAU*P.fd*S.t);
  x.save();x.direction='ltr';
  /* A-frame swing set legs + crossbar */
  x.strokeStyle='#475569';x.lineWidth=4;
  x.beginPath();x.moveTo(px0-76,py0+maxLen+18);x.lineTo(px0,py0-4);x.lineTo(px0+76,py0+maxLen+18);x.stroke();
  /* Equilibrium vertical line */
  x.strokeStyle=alpha2(C.a||'#2F6FD0',.45);x.lineWidth=1.4;x.setLineDash([5,4]);
  x.beginPath();x.moveTo(px0,py0);x.lineTo(px0,py0+Lpx+20);x.stroke();x.setLineDash([]);
  /* Swing rope + wooden seat + rider */
  x.strokeStyle=C.ink;x.lineWidth=2.4;x.beginPath();x.moveTo(px0,py0);x.lineTo(bx,by);x.stroke();
  x.save();x.translate(bx,by);x.rotate(-S.th);
  x.fillStyle='#b45309';x.fillRect(-16,-4,32,7);
  x.fillStyle=C.a||'#2F6FD0';x.beginPath();x.arc(0,-15,11,0,TAU);x.fill();
  x.restore();
  /* Periodic pusher arrow on the left */
  const pBaseX=px0-98,pBaseY=py0+Lpx*.88,pLen=pushF*38;
  x.fillStyle='#64748b';x.fillRect(pBaseX-10,pBaseY-12,12,24);
  if(Math.abs(pLen)>4)arrow(x,pBaseX,pBaseY,pBaseX+pLen,pBaseY,pushF*S.om>=0?(C.ok||'#1E8A55'):(C.hot||'#D9534F'),3.2);
  x.fillStyle=C.muted;x.font='700 10px "IBM Plex Mono",monospace';x.textAlign='center';
  x.fillText('f = '+nf(P.fd,2)+' Hz',pBaseX,pBaseY+24);
  x.restore();
 },
 three:null
};
const GR={};
RES.three={fov:()=>44,
 build(TH,sc){
  lights(TH,sc);const g=GR;
  g.ground=new TH.Mesh(new TH.BoxGeometry(7.0,.18,4.4),new TH.MeshStandardMaterial({color:0xe2e8f0,roughness:.86}));
  g.ground.position.y=-1.95;sc.add(g.ground);
  /* Sturdy A-frame swing set */
  const frameM=new TH.MeshStandardMaterial({color:0x334155,metalness:.45,roughness:.45});
  const topBar=new TH.Mesh(new TH.CylinderGeometry(.065,.065,2.2,14),frameM);
  topBar.rotation.x=Math.PI/2;topBar.position.set(0,2.22,0);sc.add(topBar);
  [-1,1].forEach(sz=>[-1,1].forEach(sx=>{
   const leg=new TH.Mesh(new TH.CylinderGeometry(.055,.055,4.45,12),frameM);
   leg.position.set(sx*.75,.14,sz*.96);leg.rotation.z=sx*.34;sc.add(leg);
  }));
  /* Swing group pivoting around (0, 2.22, 0) */
  g.swing=new TH.Group();g.swing.position.set(0,2.22,0);
  const ropeM=new TH.MeshStandardMaterial({color:0x64748b,roughness:.7});
  g.ropeF=new TH.Mesh(new TH.CylinderGeometry(.016,.016,1,8),ropeM);
  g.ropeB=new TH.Mesh(new TH.CylinderGeometry(.016,.016,1,8),ropeM);
  g.seatGrp=new TH.Group();
  const seat=new TH.Mesh(new TH.BoxGeometry(.46,.07,.76),new TH.MeshStandardMaterial({color:0xb45309,roughness:.6}));
  const rider=new TH.Mesh(new TH.CylinderGeometry(.16,.18,.48,16),new TH.MeshStandardMaterial({color:0x2563eb,roughness:.35}));
  rider.position.y=.27;
  const head=new TH.Mesh(new TH.SphereGeometry(.14,16,14),new TH.MeshStandardMaterial({color:0xf59e0b,roughness:.4}));
  head.position.y=.64;
  g.seatGrp.add(seat,rider,head);
  {const sg=g.seatGrp;swapModel(TH,'swing-rider',[seat,rider,head],()=>GR.seatGrp===sg&&!!sg.parent,{seat,shirt:rider,skin:head},sg)}
  g.swing.add(g.ropeF,g.ropeB,g.seatGrp);sc.add(g.swing);
  /* Periodic pusher post + oscillating piston + push force arrow */
  const pPost=new TH.Mesh(new TH.BoxGeometry(.22,1.6,.26),frameM);pPost.position.set(-1.95,-1.08,0);sc.add(pPost);
  g.piston=new TH.Mesh(new TH.CylinderGeometry(.055,.055,.55,12),new TH.MeshStandardMaterial({color:0xd97706,metalness:.5,roughness:.3}));
  g.piston.rotation.z=Math.PI/2;sc.add(g.piston);
  g.aPush=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,0x1e8a55,.24,.16);
  g.lPush=label3(TH,'push f','#1e8a55',.28);
  g.eqLine=dashLine(TH,0x2563eb,2);
  sc.add(g.aPush,g.lPush,g.eqLine);
 },
 update(TH,S,P,C){
  const g=GR,dark=C.dark,bg=dark?'rgba(15,24,34,.86)':'rgba(255,255,255,.90)';
  g.ground.material.color.set(dark?'#18232c':'#e2e8f0');
  const Lw=1.55+(P.l/1.80)*1.95;
  g.ropeF.scale.set(1,Lw,1);g.ropeF.position.set(0,-Lw/2,.32);
  g.ropeB.scale.set(1,Lw,1);g.ropeB.position.set(0,-Lw/2,-.32);
  g.seatGrp.position.set(0,-Lw,0);
  g.swing.rotation.z=S.th;
  setLine(g.eqLine,[[0,2.22,0],[0,2.22-Lw-.25,0]]);
  const pushF=Math.cos(TAU*P.fd*S.t),ySeat=Math.max(-1.6,2.22-Lw);
  g.piston.position.set(-1.72+pushF*.22,ySeat+.2,0);
  const inStep=pushF*S.om>=-0.005,colHex=inStep?0x1e8a55:0xd9534f;
  g.aPush.setColor(new TH.Color(colHex));
  const aLen=Math.abs(pushF)*.85;
  if(aLen>.06){
   setArrow(TH,g.aPush,-1.45,ySeat+.2,0,pushF>=0?1:-1,0,aLen,0);
  }else g.aPush.visible=false;
  relabel(g.lPush,'f = '+nf(P.fd,2)+' Hz',inStep?(dark?'#4ade80':'#15803d'):(dark?'#ff8a80':'#c0392b'),bg);
  g.lPush.position.set(-1.75,ySeat+.65,.15);
 },
 observer(){return clear({pos:[.6,.5,6.2],look:[-.2,.1,0]},.7)},
 zoom(){return clear({pos:[-.2,.2,4.0],look:[-.3,-.1,0]},.55)},
 ride(){return clear({pos:[2.4,.7,5.2],look:[-.1,.1,0]},.65)}
};
const RES_SPEC={id:'res',lang:'en',cam:'observer',title:{en:'Resonance',ar:'الرنين'},
 ui:{en:{ride:'Side angle'},ar:{ride:'زاوية جانبية'}},
 alt:{en:'A swing is pushed periodically at frequency f. When f matches the swing’s natural frequency f₀, small pushes build a large amplitude (resonance); at other frequencies the swing barely moves.',ar:'أرجوحة تُدفع دوريًا بتردد f. عندما يساوي تردد الدفع التردد الطبيعي f₀ للأرجوحة، تتراكم الدفعات الصغيرة لتبني سعة كبيرة (رنين).'},
 params:[
  {id:'fd',hero:true,label:{en:'Push frequency f',ar:'تردد الدفع '+LRI('f')},min:.20,max:1.00,step:.01,value:.50,fmt:v=>(+v).toFixed(2)+' Hz'},
  {id:'l',label:{en:'Swing length l',ar:'طول الأرجوحة '+LRI('l')},min:.50,max:1.80,step:.05,value:1.00,fmt:v=>(+v).toFixed(2)+' m'},
  {id:'F0',label:{en:'Small push size',ar:'مقدار الدفعة الصغيرة'},min:1,max:3,step:1,value:2,fmt:(v,L)=>[[L==='ar'?'خفيفة':'Gentle'],[L==='ar'?'متوسطة':'Medium'],[L==='ar'?'أقوى قليلًا':'Firm']][v-1][0]},
  {id:'damp',label:{en:'Air damping',ar:'مقاومة الهواء'},min:1,max:3,step:1,value:1,fmt:(v,L)=>[[L==='ar'?'منخفضة':'Low'],[L==='ar'?'متوسطة':'Medium'],[L==='ar'?'عالية':'High']][v-1][0]}
 ],
 elements:[
  {id:'curve',label:{en:'Natural frequency f₀',ar:'التردد الطبيعي '+LRI('f₀')},note:{en:'Every oscillator has a natural frequency f₀ = 1/T₀. Pushing at f = f₀ produces a tall resonance peak in amplitude!',ar:'لكل مهتز تردد طبيعي '+LRI('f₀ = 1/T₀')+'. الدفع عند '+LRI('f = f₀')+' يصنع قمة رنين عالية في السعة!'}},
  {id:'push',label:{en:'Right-moment pushes',ar:'الدفعات في اللحظة المناسبة'},note:{en:'At f = f₀, every push arrives in the same direction as the swing’s velocity. At other frequencies, pushes soon oppose the swing and cancel out.',ar:'عند '+LRI('f = f₀')+' تأتي كل دفعة في اتجاه حركة الأرجوحة فتضيف طاقة. أما عند الترددات الأخرى فتعاكس الحركة نصف الوقت.'}}
 ],
 beats:[
  {label:{en:'Resonance (f = f₀): amplitude grows!',ar:'الرنين ('+LRI('f = f₀')+'): السعة تنمو!'},cam:'observer',reset:true,set:{fd:.50,l:1.00,F0:2,damp:1},play:true,focus:'curve',
   caption:{en:'A 1.00 m swing has natural frequency f₀ = 0.50 Hz (one swing every 2.0 s). Small periodic pushes at f = 0.50 Hz hit at the right moment every cycle, making the amplitude climb past 25°!',ar:'أرجوحة طولها '+LRI('1.00 m')+' ترددها الطبيعي '+LRI('f₀ = 0.50 Hz')+' (اهتزازة كل ثانيتين). الدفعات الصغيرة عند '+LRI('f = 0.50 Hz')+' تأتي في اللحظة المناسبة في كل دورة، فتنمو السعة فوق '+LRI('25°')+'!'}},
  {label:{en:'Push too slowly (f < f₀): no buildup',ar:'دفع بطيء ('+LRI('f < f₀')+'): لا تتراكم السعة'},cam:'observer',reset:false,set:{fd:.25,l:1.00,F0:2,damp:1},play:true,focus:'push',
   caption:{en:'Slow the pushes to f = 0.25 Hz while f₀ is still 0.50 Hz. Half the pushes arrive while the swing is coming backward, fighting its motion — so the amplitude stays tiny (~2°)!',ar:'أبطئ تردد الدفع إلى '+LRI('f = 0.25 Hz')+' بينما '+LRI('f₀ = 0.50 Hz')+'. تأتي بعض الدفعات والأرجوحة عائدة للخلف فتعاكس حركتها وتبقى السعة صغيرة جدًا!'}},
  {label:{en:'Push too fast (f > f₀): cancels out',ar:'دفع سريع ('+LRI('f > f₀')+'): يلغي بعضه'},cam:'observer',reset:false,set:{fd:.85,l:1.00,F0:2,damp:1},play:true,focus:'push',
   caption:{en:'Push rapidly at f = 0.85 Hz. The pushes alternate too quickly for the 0.50 Hz swing to follow, canceling out to less than 2° of wobble.',ar:'ادفع بسرعة عند '+LRI('f = 0.85 Hz')+'. تتبدل الدفعات أسرع من إيقاع الأرجوحة الطبيعي فتلغي بعضها ولا تتجاوز السعة درجتين.'}},
  {label:{en:'Shorter swing → higher f₀ (0.67 Hz)',ar:'أرجوحة أقصر ← تردد طبيعي أعلى ('+LRI('0.67 Hz')+')'},cam:'observer',reset:false,set:{fd:.67,l:.55,F0:2,damp:1},play:true,focus:'curve',
   caption:{en:'Shorten the swing ropes to l = 0.55 m: its natural frequency rises to f₀ = 0.67 Hz. Matching the pushes to 0.67 Hz hits the new resonance peak!',ar:'قصّر حبل الأرجوحة إلى '+LRI('l = 0.55 m')+': يرتفع ترددها الطبيعي إلى '+LRI('f₀ = 0.67 Hz')+'. ضبط الدفعات عند '+LRI('0.67 Hz')+' يحقق الرنين الجديد!'}}
 ],
 module:RES
};

/* ======================= TAB 5: CHALLENGE (10 randomized GEN questions) ======================= */
let chalLang='en';
const cTr=(e,a)=>chalLang==='ar'?a:e,uOpt=(r,w,u,f)=>{const o=uniq(r,w,u,f);return chalLang==='ar'?o.map(LRI):o};
const GEN=[
 /* 1. Spring constant k from a Force-vs-Stretch graph (slope = F / x; area & inverted mistakes) */
 ()=>{const k=pick([40,50,65,80,120,150]),x=pick([0.04,0.08,0.10,0.12,0.20]),F=+(k*x).toFixed(2),f=v=>sciN(v,3);
  return [cTr(`On a Force-vs-Stretch graph for a spring, the line passes through (0, 0) and (${x.toFixed(2)} m, ${F} N). What is the spring constant k?`,
              `في منحنى القوة مقابل الاستطالة لنابض، يمر الخط المستقيم بنقطة الأصل ${LRI('(0, 0)')} وبالنقطة ${LRI(`(${x.toFixed(2)} m, ${F} N)`)}. ما ثابت النابض ${LRI('k')}؟`),
   uOpt(k,[x/F,0.5*F*x,F*x],' N/m',f),0,
   cTr(`The slope of a Force-vs-Stretch graph is k = F ÷ x = ${F} ÷ ${x.toFixed(2)} = ${f(k)} N/m.`,
       `ميل منحنى القوة والاستطالة يساوي ثابت النابض: ${LRI(`k = F ÷ x = ${F} ÷ ${x.toFixed(2)} = ${f(k)} N/m`)}.`)]},
 /* 2. Hooke's law F = kx with stretch in cm (cm not changed to m trap!) */
 ()=>{const k=pick([60,80,120,150,200,250]),xcm=pick([5,8,12,15,20]),xm=xcm/100,F=k*xm,f=v=>sciN(v,3);
  return [cTr(`A spring with k = ${k} N/m is stretched ${xcm} cm from equilibrium. What is the magnitude of the spring's restoring force?`,
              `نابض ثابته ${LRI(k+' N/m')} استطال بمقدار ${LRI(xcm+' cm')} عن موضع الاتزان. ما مقدار قوة الإرجاع في النابض؟`),
   uOpt(F,[k*xcm,k/xm,0.5*k*xm*xm],' N',f),0,
   cTr(`Convert cm to m first: ${xcm} cm = ${xm.toFixed(2)} m. Then |F| = kx = ${k} × ${xm.toFixed(2)} = ${f(F)} N.`,
       `حوّل من ${LRI('cm')} إلى ${LRI('m')} أولًا: ${LRI(`${xcm} cm = ${xm.toFixed(2)} m`)}. ثم ${LRI(`|F| = kx = ${k} × ${xm.toFixed(2)} = ${f(F)} N`)}.`)]},
 /* 3. Finding k = F / x from hanging load & cm stretch (Book Example 1 pattern; cm not changed to m trap!) */
 ()=>{const xcm=pick([12,15,18,20,25]),xm=xcm/100,F=pick([36,45,56,60,75]),k=F/xm,f=v=>sciN(v,2);
  return [cTr(`A ${F} N bag hangs on a spring and stretches it ${xcm} cm. What is the spring constant k (to 2 significant figures)?`,
              `حقيبة وزنها ${LRI(F+' N')} معلّقة بنابض فتمدده بمقدار ${LRI(xcm+' cm')}. ما قيمة ثابت النابض ${LRI('k')} (لرقمين معنويين)؟`),
   uOpt(k,[F/xcm,F*xm,0.5*F*xm],' N/m',f),0,
   cTr(`Change ${xcm} cm to ${xm.toFixed(2)} m: k = F ÷ x = ${F} ÷ ${xm.toFixed(2)} ≈ ${f(k)} N/m.`,
       `حوّل ${LRI(xcm+' cm')} إلى ${LRI(xm.toFixed(2)+' m')}: ${LRI(`k = F ÷ x = ${F} ÷ ${xm.toFixed(2)} ≈ ${f(k)} N/m`)}.`)]},
 /* 4. Elastic potential energy PE = ½kx² (forgot ½ AND cm not changed to m traps!) */
 ()=>{const k=pick([100,160,200,310,400]),xcm=pick([10,15,18,20,25]),xm=xcm/100,PE=0.5*k*xm*xm,f=v=>sciN(v,2);
  return [cTr(`A spring with k = ${k} N/m is stretched ${xcm} cm. How much elastic potential energy PE is stored in the spring?`,
              `نابض ثابته ${LRI(k+' N/m')} استطال بمقدار ${LRI(xcm+' cm')}. ما مقدار طاقة الوضع المرونية ${LRI('PE')} المختزنة فيه؟`),
   uOpt(PE,[k*xm*xm,0.5*k*xm,0.5*k*xcm*xcm],' J',f),0,
   cTr(`Convert ${xcm} cm = ${xm.toFixed(2)} m, and don't forget the ½: PE = ½kx² = 0.5 × ${k} × (${xm.toFixed(2)})² ≈ ${f(PE)} J.`,
       `حوّل ${LRI(`${xcm} cm = ${xm.toFixed(2)} m`)} ولا تنسَ ${LRI('½')}: ${LRI(`PE = ½kx² = 0.5 × ${k} × (${xm.toFixed(2)})² ≈ ${f(PE)} J`)}.`)]},
 /* 5. Period of a mass on a spring T = 2π√(m/k) */
 ()=>{const m=pick([0.40,0.50,0.80,1.20,2.00]),k=pick([20,40,50,80,125]),T=TAU*Math.sqrt(m/k),f=v=>nf(v,2);
  return [cTr(`A ${m.toFixed(2)} kg mass oscillates on a frictionless spring with k = ${k} N/m. What is its period T?`,
              `تهتز كتلة مقدارها ${LRI(m.toFixed(2)+' kg')} على نابض عديم الاحتكاك ثابته ${LRI(k+' N/m')}. ما زمنها الدوري ${LRI('T')}؟`),
   uOpt(T,[TAU*Math.sqrt(k/m),TAU*(m/k),Math.sqrt(m/k)],' s',f),0,
   cTr(`T = 2π√(m ÷ k) = 2π√(${m.toFixed(2)} ÷ ${k}) = ${f(T)} s.`,
       `${LRI(`T = 2π√(m ÷ k) = 2π√(${m.toFixed(2)} ÷ ${k}) = ${f(T)} s`)}.`)]},
 /* 6. Period of a simple pendulum T = 2π√(l/g) with mass m decoy & cm length (used m in pendulum formula & cm traps!) */
 ()=>{const lcm=pick([25,36,49,64,81]),lm=lcm/100,m=pick([1.4,2.2,3.5]),g=9.8,T=TAU*Math.sqrt(lm/g),f=v=>nf(v,2);
  return [cTr(`A simple pendulum has a ${m.toFixed(1)} kg bob on a ${lcm} cm string where g = 9.8 m/s². For small swings, what is its period T?`,
              `بندول بسيط كتلة ثقله ${LRI(m.toFixed(1)+' kg')} وطول خيطه ${LRI(lcm+' cm')} حيث ${LRI('g = 9.8 m/s²')}. للزوايا الصغيرة، ما زمنه الدوري ${LRI('T')}؟`),
   uOpt(T,[TAU*Math.sqrt(m/g),TAU*Math.sqrt(lcm/g),TAU*Math.sqrt((m*lm)/g)],' s',f),0,
   cTr(`Bob mass m does NOT affect T! Convert ${lcm} cm = ${lm.toFixed(2)} m: T = 2π√(l ÷ g) = 2π√(${lm.toFixed(2)} ÷ 9.8) = ${f(T)} s.`,
       `كتلة الثقل لا تؤثر في الزمن الدوري! حوّل ${LRI(`${lcm} cm = ${lm.toFixed(2)} m`)}: ${LRI(`T = 2π√(l ÷ g) = 2π√(${lm.toFixed(2)} ÷ 9.8) = ${f(T)} s`)}.`)]},
 /* 7. Finding g from timing 10 swings of a pendulum (Book Example 2 + 10-swing lab; cm & forgot T² mistakes) */
 ()=>{const lcm=pick([36.9,50.0,65.0,80.0]),lm=lcm/100,gTrue=pick([9.79,9.81,1.62,3.72]);
  const T=+(TAU*Math.sqrt(lm/gTrue)).toFixed(2),t10=+(10*T).toFixed(1),g=(4*Math.PI*Math.PI*lm)/((t10/10)*(t10/10)),f=v=>nf(v,2);
  return [cTr(`A student times 10 complete swings of a ${lcm.toFixed(1)} cm pendulum in ${t10.toFixed(1)} s (so T = ${(t10/10).toFixed(2)} s). What value of g does this give?`,
              `قاس طالب زمن ${LRI('10')} اهتزازات كاملة لبندول طوله ${LRI(lcm.toFixed(1)+' cm')} فكان ${LRI(t10.toFixed(1)+' s')} (أي ${LRI(`T = ${(t10/10).toFixed(2)} s`)}). ما قيمة تسارع الجاذبية ${LRI('g')}؟`),
   uOpt(g,[(4*Math.PI*Math.PI*lcm)/((t10/10)*(t10/10)),(4*Math.PI*Math.PI*lm)/(t10/10),(4*Math.PI*Math.PI*lm)/(t10*t10)],' m/s²',f),0,
   cTr(`Convert ${lcm.toFixed(1)} cm = ${lm.toFixed(3)} m, and T = ${t10.toFixed(1)} ÷ 10 = ${(t10/10).toFixed(2)} s. Then g = 4π²l ÷ T² = ${f(g)} m/s².`,
       `حوّل الطول إلى ${LRI(lm.toFixed(3)+' m')}، و ${LRI(`T = ${(t10/10).toFixed(2)} s`)}. ثم ${LRI(`g = 4π²l ÷ T² = ${f(g)} m/s²`)}.`)]},
 /* 8. What changes T of a mass on a spring vs amplitude independence */
 ()=>{const A1=pick([6,8,10]),A2=A1*2;
  return [cTr(`A block on a spring oscillates with period T when pulled ${A1} cm from equilibrium. If you pull the same block ${A2} cm instead (still obeying Hooke's law), what happens to the period?`,
              `تهتز كتلة على نابض بزمن دوري ${LRI('T')} عند سحبها ${LRI(A1+' cm')}. إذا سحبت الكتلة نفسها إلى ${LRI(A2+' cm')} (ضمن حد قانون هوك)، فماذا يحدث للزمن الدوري؟`),
   chalLang==='ar'
    ?[`يبقى الزمن الدوري ${LRI('T')} كما هو دون تغيير`,`يتضاعف إلى ${LRI('2T')}`,`يقل إلى النصف ${LRI('½T')}`,`يزداد إلى ${LRI('4T')}`]
    :['It stays the same period T','It doubles to 2T','It drops to ½T','It quadruples to 4T'],0,
   cTr(`T = 2π√(m/k) depends only on mass m and spring constant k, NOT on amplitude A.`,
       `الزمن الدوري ${LRI('T = 2π√(m/k)')} يعتمد فقط على الكتلة ${LRI('m')} وثابت النابض ${LRI('k')}، ولا يعتمد على السعة ${LRI('A')}.`)]},
 /* 9. What changes T of a simple pendulum vs what does not (mass independence) */
 ()=>{const mMult=pick([2,3,4]);
  return [cTr(`You keep a simple pendulum's length l and small release angle the same, and replace the bob with one that is ${mMult} times heavier. How does its period T change?`,
              `أبقيت طول بندول بسيط وزاويته الصغيرة ثابتين، واستبدلت ثقله بثقل كتلته أكبر بـ ${LRI(mMult)} أمثال. كيف يتغير زمنه الدوري ${LRI('T')}؟`),
   chalLang==='ar'
    ?['لا يتغير الزمن الدوري (يبقى كما هو)',`يصبح أكبر بـ ${LRI(mMult)} أمثال`,`يقل إلى ${LRI('1/'+mMult)} من قيمته`,`يزداد بمعامل ${LRI('√'+mMult)}`]
    :['It does not change (stays the same)',`It becomes ${mMult} times longer`,`It becomes ${mMult} times shorter`,`It increases by a factor of √${mMult}`],0,
   cTr(`In T = 2π√(l/g), bob mass m cancels out completely: only length l and gravity g change a pendulum's period.`,
       `في المعادلة ${LRI('T = 2π√(l/g)')} تختصر الكتلة تمامًا؛ الطول ${LRI('l')} والجاذبية ${LRI('g')} فقط يغيّران الزمن الدوري.`)]},
 /* 10. Resonance condition */
 ()=>{const T0=pick([1.6,2.0,2.5]),f0=+(1/T0).toFixed(2);
  return [cTr(`A playground swing has a natural period of ${T0.toFixed(1)} s (natural frequency ${f0.toFixed(2)} Hz). How should you give small pushes to build a large amplitude by resonance?`,
              `أرجوحة زمنها الدوري الطبيعي ${LRI(T0.toFixed(1)+' s')} (ترددها الطبيعي ${LRI(f0.toFixed(2)+' Hz')}). كيف تعطيها دفعات صغيرة لتكبر سعتها بالرنين؟`),
   chalLang==='ar'
    ?[`دفعة واحدة كل ${LRI(T0.toFixed(1)+' s')} (بتردد ${LRI(f0.toFixed(2)+' Hz')})`,`دفعتان في كل ${LRI(T0.toFixed(1)+' s')} (ضعف التردد الطبيعي)`,`دفع عشوائي بترددات متغيرة باستمرار`,`دفعة واحدة كل ${LRI((T0*1.5).toFixed(1)+' s')}`]
    :[`One push every ${T0.toFixed(1)} s (matching f₀ = ${f0.toFixed(2)} Hz)`,`Two pushes every ${T0.toFixed(1)} s (double the natural frequency)`,`Randomly timed pushes at changing frequencies`,`One push every ${(T0*1.5).toFixed(1)} s (out of step)`],0,
   cTr(`Resonance occurs when periodic pushes match the natural frequency (${f0.toFixed(2)} Hz, or one push every ${T0.toFixed(1)} s).`,
       `يحدث الرنين عندما يتطابق تردد الدفعات الدورية مع التردد الطبيعي للأرجوحة (${LRI(f0.toFixed(2)+' Hz')}، أي دفعة كل ${LRI(T0.toFixed(1)+' s')}).`)]}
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
 [['hooke','__shHooke',HOO_SPEC,'#p-hooke'],
  ['spring','__shSpring',SPR_SPEC,'#p-spring'],
  ['pend','__shPend',PEN_SPEC,'#p-pend'],
  ['res','__shRes',RES_SPEC,'#p-res']].forEach(([t,k,sp,el])=>{
  if(tab===t){
   if(!window[k]){
    window[k]=SimKit.mount($(el),sp);
    if(t==='hooke')bindHookeBtns();
    if(t==='spring')bindSpringBtns();
    if(t==='pend')bindPendBtns();
   }
   window[k].setActive(true);
  }else if(window[k])window[k].setActive(false);
 });
}
addEventListener('resize',drawAll);
readColors();nextQ();themeLabel();drawAll();
