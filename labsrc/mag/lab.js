/* =========================================================
   MAGNETISM AND THE MOTOR (Inspire Physics G12, Module 20)
   1. Fields: bar magnet (N → S), draggable compass, iron filings, N–S attract / N–N repel, magnetic domains.
   2. Wires and coils: Ørsted's compass under a wire, straight wire circular field & 1st RHR (1/r at 1, 2, 3 cm), loop, solenoid & 2nd RHR.
   3. Force on a wire: F = ILB, 3rd RHR, dots (⊙ out of page) & crosses (⊗ into page). Book Ex. 1 (5.0 A, 0.10 m, 0.20 N → 0.40 T) & Practice (0.50 m, 8.0 A, 0.40 T → 1.6 N).
   4. Motor: 3D/2D DC motor — armature coil between N & S poles, split-ring commutator reverses current every half turn so torque keeps turning one way.
   5. Charges: F = qvB circular motion. Book Ex. 2 (electron at 3.0 × 10⁶ m/s in 4.0 × 10⁻² T → F ≈ 1.9 × 10⁻¹⁴ N).
   ========================================================= */
const TAU=2*Math.PI, ar=L=>L==='ar', tr=(L,e,a)=>L==='ar'?a:e;
const LRI=s=>'\u2066'+String(s).replace(/ /g,'\u00a0')+'\u2069';
const qn=(n,d=2)=>(Math.abs(n)<.5*10**-d?0:n).toFixed(d).replace('-','−'), nf=(v,d)=>qn(v,d==null?2:d);
const sgn=(v,d=1)=>{const z=Math.abs(v)<.5*10**-d?0:v;return (z>0?'+':'')+z.toFixed(d).replace('-','−')};
function alpha2(c,a){const s=(c||'#888').trim().replace('#','');if(!/^[0-9a-f]{6}$/i.test(s))return c;const n=parseInt(s,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
const SUP={'-':'⁻','+':'⁺','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
const toSup=s=>String(s).split('').map(c=>SUP[c]||c).join('');
function sciN(v,sf){if(v===0)return '0';const a=Math.abs(v),neg=v<0?'−':'';if(a>=.01&&a<1e3)return neg+(+a.toPrecision(sf||2)).toString();const e=Math.floor(Math.log10(a)),m=a/Math.pow(10,e);let ms=m.toPrecision(sf||2);if(+ms>=10){ms=(m/10).toPrecision(sf||2);return neg+ms+' × 10'+toSup(e+1)}return neg+ms+' × 10'+toSup(e)}
function sciE(v,dp=1){if(v===0)return '0';const a=Math.abs(v),neg=v<0?'−':'';let e=Math.floor(Math.log10(a)),m=a/Math.pow(10,e);if(+m.toFixed(dp)>=10){m/=10;e++}return neg+m.toFixed(dp)+' × 10'+toSup(e)}

/* ---------- shared 2D / HUD / 3D helpers ---------- */
function boxes(V,n){if(V.w>=640){const top=30,W=Math.min(330,V.w*.36),h=Math.min(n===1?260:145,(V.h-top-12-(n-1)*8)/n);return Array.from({length:n},(_,i)=>({x:V.w-W-12,y:top+i*(h+8),w:W,h}))}
 const top=30,w=(V.w-20-(n-1)*6)/n;return Array.from({length:n},(_,i)=>({x:10+i*(w+6),y:top,w,h:Math.min(76,V.h*.25)}))}
function col2(V){if(V.w<640)return boxes(V,2);const W=Math.min(330,V.w*.36),av=V.h-30-12-8,h1=Math.min(220,av*.56),h2=Math.min(168,av-h1);return [{x:V.w-W-12,y:30,w:W,h:h1},{x:V.w-W-12,y:30+h1+8,w:W,h:h2}]}
function panel(x,B,C,hi,title,arf){x.globalAlpha=.93;x.fillStyle=C.surface||'#fff';x.strokeStyle=hi?C.accent:C.line;x.lineWidth=hi?2.5:1;x.beginPath();x.roundRect?x.roundRect(B.x,B.y,B.w,B.h,8):x.rect(B.x,B.y,B.w,B.h);x.fill();x.stroke();x.globalAlpha=1;
 x.save();x.direction=arf?'rtl':'ltr';x.fillStyle=C.ink;x.font='700 '+(B.w<200?10:12)+'px '+(arf?'system-ui':'"IBM Plex Mono",monospace');x.textAlign=arf?'right':'left';x.fillText(title,arf?B.x+B.w-8:B.x+8,B.y+14);x.restore()}
function arrow(x,x0,y0,x1,y1,c,w){const a=Math.atan2(y1-y0,x1-x0);x.strokeStyle=c;x.fillStyle=c;x.lineWidth=w||2.5;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();x.beginPath();x.moveTo(x1,y1);x.lineTo(x1-8*Math.cos(a-.45),y1-8*Math.sin(a-.45));x.lineTo(x1-8*Math.cos(a+.45),y1-8*Math.sin(a+.45));x.fill()}
function drawSymB(x,px,py,r,into,col){
 x.save();x.strokeStyle=col;x.fillStyle=col;x.lineWidth=1.6;
 x.beginPath();x.arc(px,py,r,0,TAU);x.stroke();
 if(into){const d=r*.58;x.beginPath();x.moveTo(px-d,py-d);x.lineTo(px+d,py+d);x.moveTo(px+d,py-d);x.lineTo(px-d,py+d);x.stroke()}
 else{x.beginPath();x.arc(px,py,Math.max(2,r*.34),0,TAU);x.fill()}
 x.restore();
}
function eqBox(x,V,C,title,rows,A,hi){
 const wide=V.w>=640,fs=wide?12:10,lh=fs+5,W3=wide?Math.min(330,V.w*.36):0;
 const w=wide?Math.min(485,Math.max(265,V.w-W3-28)):V.w-16;
 const h=rows.length*lh+(wide?26:21),bx=8,by=V.h-h-(wide?32:34);
 panel(x,{x:bx,y:by,w,h},C,hi,title,A);
 rows.forEach((r,i)=>{
  const yy=by+(wide?24:20)+lh*(i+.65),rfs=r.sm?Math.max(9.5,fs-1):fs;
  const col=r.k===2?(C.brass||'#B8913A'):r.k===1?(C.a||'#2F6FD0'):r.k===3?C.muted:C.ink;
  x.save();x.fillStyle=col;
  if(r.ar){x.direction='rtl';x.textAlign='right';x.font='600 '+rfs+'px system-ui';x.fillText(r.t,bx+w-10,yy)}
  else{x.direction='ltr';x.textAlign='left';x.font=(r.k===2?'700 ':'600 ')+rfs+'px "IBM Plex Mono",monospace';x.fillText(r.t,bx+10,yy)}
  x.restore();
 });
}
function label3(TH,text,col,h){const c=document.createElement('canvas');c.width=256;c.height=96;const m=new TH.Sprite(new TH.SpriteMaterial({map:new TH.CanvasTexture(c),transparent:true,depthWrite:false}));m.userData.cv=c;m.scale.set(h*2.67,h,1);relabel(m,text,col);return m}
function relabel(m,text,col,bg){if(m.userData.txt===text+col+bg)return;m.userData.txt=text+col+bg;const c=m.userData.cv,x=c.getContext('2d');x.clearRect(0,0,256,96);
 const hasAr=/[\u0600-\u06FF]/.test(text),plain=text.replace(/[\u2066-\u2069]/g,''),ff=hasAr?'system-ui':'"IBM Plex Mono",monospace';
 if(bg){x.fillStyle=bg;x.beginPath();x.roundRect?x.roundRect(4,8,248,80,14):x.rect(4,8,248,80);x.fill()}
 x.save();x.direction=hasAr?'rtl':'ltr';let fs=plain.length>11?32:plain.length>8?40:plain.length>6?46:56;
 x.font='700 '+fs+'px '+ff;while(fs>20&&x.measureText(plain).width>232){fs-=2;x.font='700 '+fs+'px '+ff}
 x.textAlign='center';x.textBaseline='middle';
 if(!bg){x.lineWidth=9;x.lineJoin='round';x.strokeStyle='rgba(255,255,255,.85)';x.strokeText(text,128,50)}x.fillStyle=col;x.fillText(text,128,50);x.restore();m.material.map.needsUpdate=true}
function lights(TH,sc){sc.add(new TH.HemisphereLight(0xffffff,0x556670,.85));const dl=new TH.DirectionalLight(0xffffff,.62);dl.position.set(14,28,20);sc.add(dl)}
function setArrow(TH,A,x,y,z,dx,dy,L,dz){if(!(L>.02)){A.visible=false;return}A.visible=true;A.position.set(x,y,z);A.setDirection(new TH.Vector3(dx,dy,dz||0).normalize());A.setLength(L,Math.min(.36,L*.38),Math.min(.26,L*.28))}
function dashLine(TH,col,n){const g=new TH.BufferGeometry();g.setAttribute('position',new TH.BufferAttribute(new Float32Array(n*3),3));const l=new TH.Line(g,new TH.LineBasicMaterial({color:col,transparent:true,opacity:.85}));l.frustumCulled=false;return l}
function setLine(l,pts){const a=l.geometry.attributes.position;pts.forEach((p,i)=>a.setXYZ(i,p[0],p[1],p[2]));a.needsUpdate=true;l.geometry.setDrawRange(0,pts.length)}
function sceneEl(){const k={fields:'__mgFields',wires:'__mgWires',force:'__mgForce',motor:'__mgMotor',charges:'__mgCharges'}[tab];return window[k]&&window[k].el}
function clear(c,f){const e=sceneEl();if(e&&e.closest&&e.closest('.sk-nohud'))return c;const w=e?e.clientWidth:1200,d=Math.hypot(c.pos[0]-c.look[0],c.pos[1]-c.look[1],c.pos[2]-c.look[2]),k=f==null?1:f;
 if(w>=640){const s=d*.23*k;c.pos[0]+=s;c.look[0]+=s}else{const s=d*.10*k;c.pos[1]+=s;c.look[1]+=s}return c}

/* ======================= TAB 1: FIELDS ======================= */
/* Bar magnet field lines (N → S outside), draggable compass, iron filings, N–S attract vs N–N repel,
   and magnetic domains inside iron (0% random = unmagnetised vs 100% aligned = magnet). */
const DOM_BASE=(()=>{
 /* 18 deterministic angles in pairs of opposite vectors so their vector sum at 0% alignment is 0 */
 const base=[1.9,-1.2,2.7,-0.45,-2.35,0.8,2.2,-0.95,-1.75];
 const out=[];base.forEach(a=>{out.push(a,a+Math.PI)});return out;
})();
const FILINGS=(()=>{
 const arr=[];
 for(let ix=-18;ix<=18;ix++)for(let iz=-11;iz<=11;iz++){
  const jx=((ix*73+iz*37)&31)/31-.5,jz=((ix*29-iz*53)&31)/31-.5;
  arr.push([ix*.21+jx*.13,iz*.20+jz*.12]);
 }
 return arr;
})();
function fldMags(P){
 if(P.scn===0)return [{cx:0,hw:1.05,hh:.34,pol:1,str:1}];
 if(P.scn===1)return [{cx:-1.72,hw:.92,hh:.32,pol:1,str:1},{cx:1.72,hw:.92,hh:.32,pol:1,str:1}]; /* S-N ... S-N -> N faces S (attract) */
 if(P.scn===2)return [{cx:-1.72,hw:.92,hh:.32,pol:1,str:1},{cx:1.72,hw:.92,hh:.32,pol:-1,str:1}]; /* S-N ... N-S -> N faces N (repel) */
 return [{cx:0,hw:1.35,hh:.46,pol:1,str:P.align/100,dom:true}];
}
function insideMag(x,z,mags,pad){
 const p=pad||0;
 return mags.some(m=>Math.abs(x-m.cx)<m.hw+p&&Math.abs(z)<m.hh+p);
}
function clampCompass(x,z,P){
 x=Math.max(-3.3,Math.min(3.3,x));z=Math.max(-2.1,Math.min(2.1,z));
 const mags=fldMags(P),pad=.38;
 mags.forEach(m=>{
  const dx=x-m.cx,wx=m.hw+pad,wz=m.hh+pad;
  if(Math.abs(dx)<wx&&Math.abs(z)<wz){
   const px=wx-Math.abs(dx),pz=wz-Math.abs(z);
   if(px<pz)x=m.cx+(dx>=0?wx:-wx);else z=z>=0?wz:-wz;
  }
 });
 return [Math.round(x*20)/20,Math.round(z*20)/20];
}
function magB(x,z,P){
 const mags=fldMags(P);let bx=0,bz=0;
 mags.forEach(m=>{
  if(m.str<1e-4)return;
  const nx=m.cx+m.pol*m.hw*.84,sx=m.cx-m.pol*m.hw*.84,eps2=.055;
  const dnx=x-nx,dnz=z,rn=Math.pow(dnx*dnx+dnz*dnz+eps2,1.5);
  const dsx=x-sx,dsz=z,rs=Math.pow(dsx*dsx+dsz*dsz+eps2,1.5);
  bx+=m.str*(dnx/rn-dsx/rs);bz+=m.str*(dnz/rn-dsz/rs);
 });
 return [bx,bz];
}
let fldCacheKey='',fldLines=[];
function getFldLines(P){
 const key=P.scn+':'+P.align;
 if(fldCacheKey===key)return fldLines;
 fldCacheKey=key;fldLines=[];
 const mags=fldMags(P);
 if(P.scn===3&&P.align<8)return fldLines;
 mags.forEach(m=>{
  const nx=m.cx+m.pol*m.hw*.84,nSeeds=mags.length===1?14:10;
  for(let k=0;k<nSeeds;k++){
   const ang=(k+.5)/nSeeds*TAU;
   if(Math.abs(Math.sin(ang))<.16&&Math.cos(ang)*m.pol<0)continue; /* skip straight backward into bar */
   let x=nx+.24*Math.cos(ang),z=.24*Math.sin(ang);
   const pts=[[x,z]];
   for(let st=0;st<95;st++){
    const [bx,bz]=magB(x,z,P),bm=Math.hypot(bx,bz);
    if(bm<1e-4)break;
    const ds=.085,mx=x+.5*ds*bx/bm,mz=z+.5*ds*bz/bm;
    const [bx2,bz2]=magB(mx,mz,P),bm2=Math.hypot(bx2,bz2)||1;
    x+=ds*bx2/bm2;z+=ds*bz2/bm2;
    if(Math.abs(x)>3.85||Math.abs(z)>2.35)break;
    pts.push([x,z]);
    const hitS=mags.some(q=>Math.hypot(x-(q.cx-q.pol*q.hw*.84),z)<.23);
    if(hitS)break;
    if(st>4&&insideMag(x,z,mags,-.06))break;
   }
   if(pts.length>6)fldLines.push(pts);
  }
 });
 mags.forEach(m=>{
  const sx=m.cx-m.pol*m.hw*.84,nSeeds=mags.length===1?14:10;
  for(let k=0;k<nSeeds;k++){
   const ang=(k+.5)/nSeeds*TAU;
   if(Math.abs(Math.sin(ang))<.16&&Math.cos(ang)*m.pol>0)continue; /* skip straight forward into bar */
   let x=sx+.24*Math.cos(ang),z=.24*Math.sin(ang),hitN=false;
   const pts=[[x,z]];
   for(let st=0;st<95;st++){
    const [bx,bz]=magB(x,z,P),bm=Math.hypot(bx,bz);
    if(bm<1e-4)break;
    const ds=.085,mx=x-.5*ds*bx/bm,mz=z-.5*ds*bz/bm;
    const [bx2,bz2]=magB(mx,mz,P),bm2=Math.hypot(bx2,bz2)||1;
    x-=ds*bx2/bm2;z-=ds*bz2/bm2;
    if(Math.abs(x)>3.85||Math.abs(z)>2.35)break;
    pts.push([x,z]);
    if(mags.some(q=>Math.hypot(x-(q.cx+q.pol*q.hw*.84),z)<.23)){hitN=true;break}
    if(st>4&&insideMag(x,z,mags,-.06)){hitN=true;break}
   }
   if(!hitN&&pts.length>6){pts.reverse();fldLines.push(pts)}
  }
 });
 return fldLines;
}
let fldLang='en';
const FLD={
 init(P){return {t:0,ang:0,dragX:null,dragZ:null,dragging:false}},
 ownsPointer(S){return !!S.dragging},
 onParam(id,v,S,P){
  if(id==='cx'||id==='cz'){const [cx,cz]=clampCompass(P.cx,P.cz,P);P.cx=cx;P.cz=cz}
  if(id==='scn'){const [cx,cz]=clampCompass(P.cx,P.cz,P);S.dragX=cx;S.dragZ=cz}
 },
 sync(S,P,set){
  if(S.dragX!=null){set('cx',S.dragX);S.dragX=null}
  if(S.dragZ!=null){set('cz',S.dragZ);S.dragZ=null}
 },
 step(dt,P,S){
  S.t+=dt;
  const [bx,bz]=magB(P.cx,P.cz,P),bm=Math.hypot(bx,bz);
  const target=bm>1e-3?Math.atan2(bz,bx):0;
  let diff=target-S.ang;while(diff>Math.PI)diff-=TAU;while(diff<-Math.PI)diff+=TAU;
  S.ang+=diff*Math.min(1,dt*12);
 },
 readout(S,P,L){
  fldLang=L;const A=ar(L),[bx,bz]=magB(P.cx,P.cz,P),bm=Math.hypot(bx,bz);
  const deg=((Math.atan2(-bz,bx)*180/Math.PI)+360)%360;
  const inter=P.scn===1?(A?'تجاذب (N مع S)':'Attract (N faces S)'):P.scn===2?(A?'تنافر (N مع N)':'Repel (N faces N)'):P.scn===3?(P.align<10?(A?'عشوائية (غير ممغنط)':'Random (unmagnetised)'):(A?'مصطفة ('+P.align+' %)':'Aligned ('+P.align+' %)')):(A?'مغناطيس واحد (N → S)':'Single bar (N → S)');
  return [
   [A?'الحالة':'State',inter],
   [A?'موقع البوصلة '+LRI('(x, y)'):'Compass (x, y)','('+nf(P.cx,1)+', '+nf(-P.cz,1)+')'],
   [A?'اتجاه إبرة '+LRI('N'):'Compass N needle',bm>1e-3?nf(deg,0)+'°':(A?'لا انحراف':'no field')],
   [A?'شدة المجال النسبية':'Relative field |B|',bm>1e-3?nf(Math.min(9.9,bm*1.8),2)+' mT':'0.00 mT'],
   [A?'اصطفاف المناطق':'Domain alignment',(P.scn===3?P.align:100)+' %'],
   [A?'العرض':'View',P.view?(A?'برادة الحديد':'Iron filings'):(A?'خطوط المجال':'Field lines')]
  ];
 },
 badge(S,P,L){
  fldLang=L;
  if(P.scn===1)return tr(L,'Unlike poles (N–S) attract · lines bridge N → S','تجاذب الأقطاب المختلفة ('+LRI('N → S')+')');
  if(P.scn===2)return tr(L,'Like poles (N–N) repel · lines bend apart','تنافر الأقطاب المتشابهة ('+LRI('N–N')+')');
  if(P.scn===3)return P.align<15?tr(L,'Random domains cancel · unmagnetised','مناطق عشوائية · حديد غير ممغنط'):tr(L,'Aligned domains → magnet ('+P.align+' %)','مناطق مصطفة ← مغناطيس ('+LRI(P.align+' %')+')');
  return tr(L,'Drag compass! Field lines go N → S','اسحب البوصلة! خطوط المجال '+LRI('N → S'));
 },
 hud(x,V,C,S,P,L,hi){
  fldLang=L;const A=ar(L),B=col2(V),[bx,bz]=magB(P.cx,P.cz,P),bm=Math.hypot(bx,bz);
  const P1=B[0],sm1=P1.w<200;
  panel(x,P1,C,hi==='comp',A?'البوصلة والمجال':'Compass & field',A);
  const cx=P1.x+P1.w*(sm1?.5:.27),cy=P1.y+P1.h*.58,rad=Math.min(P1.h*.27,sm1?21:38);
  x.save();x.direction='ltr';
  x.fillStyle=C.stage||'#fff';x.strokeStyle=C.brass||'#B8913A';x.lineWidth=2.5;
  x.beginPath();x.arc(cx,cy,rad,0,TAU);x.fill();x.stroke();
  const na=S.ang;
  /* Red North half, pale/slate South half */
  x.save();x.translate(cx,cy);x.rotate(na);
  x.fillStyle='#D9483B';x.beginPath();x.moveTo(rad*.82,0);x.lineTo(0,-rad*.22);x.lineTo(0,rad*.22);x.closePath();x.fill();
  x.fillStyle=C.muted||'#64748b';x.beginPath();x.moveTo(-rad*.82,0);x.lineTo(0,-rad*.22);x.lineTo(0,rad*.22);x.closePath();x.fill();
  x.fillStyle=C.ink;x.beginPath();x.arc(0,0,3,0,TAU);x.fill();
  x.restore();
  if(!sm1){
   const rx=A?P1.x+P1.w-10:P1.x+P1.w*.52;
   x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
   x.font='700 11px '+(A?'system-ui':'"IBM Plex Mono",monospace');
   x.fillStyle='#D9483B';x.fillText(A?'الأحمر = قطب '+LRI('N'):'Red = N pole',rx,P1.y+42);
   x.fillStyle=C.ink;x.font='600 10.5px '+(A?'system-ui':'"IBM Plex Mono",monospace');
   x.fillText(A?'يشير مع اتجاه '+LRI('B'):'Points along B',rx,P1.y+62);
   x.fillText(A?'من '+LRI('N')+' إلى '+LRI('S')+' خارجًا':'Out of N, into S',rx,P1.y+80);
   x.direction='ltr';x.textAlign=A?'right':'left';
   x.fillStyle=C.brass||'#B8913A';x.font='700 10.5px "IBM Plex Mono",monospace';
   x.fillText('|B| ≈ '+nf(Math.min(9.9,bm*1.8),2)+' mT',rx,P1.y+104);
  }
  x.restore();

  const P2=B[1],sm2=P2.w<200;
  panel(x,P2,C,hi==='dom',A?'الأقطاب والمناطق':'Poles & domains',A);
  x.save();
  const lines=P.scn===1?[
   A?'قطبان مختلفان ('+LRI('N–S')+'):':'Unlike poles (N faces S):',
   A?'تتصل خطوط المجال بينهما ← تجاذب':'Field lines connect N → S: ATTRACT'
  ]:P.scn===2?[
   A?'قطبان متشابهان ('+LRI('N–N')+'):':'Like poles (N faces N):',
   A?'تتنافر خطوط المجال ← تنافر':'Field lines bend apart: REPEL'
  ]:P.scn===3?[
   (A?'اصطفاف المناطق: ':'Domain alignment: ')+LRI(P.align+' %'),
   P.align<15?(A?'عشوائية ← غير ممغنط':'Random arrows cancel → unmagnetised'):(A?'مصطفة في اتجاه واحد ← مغناطيس':'Aligned arrows add → strong magnet')
  ]:[
   A?'خارج المغناطيس: من '+LRI('N')+' إلى '+LRI('S'):'Outside magnet: lines go N → S',
   A?'الأقرب للأقطاب = مجال أقوى':'Closer lines near poles = stronger B'
  ];
  if(!sm2){
   lines.forEach((t,i)=>{
    x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
    x.font=(i===0?'700 ':'600 ')+'11px '+(A?'system-ui':'"IBM Plex Mono",monospace');
    x.fillStyle=i===0?(C.a||'#2F6FD0'):C.ink;
    x.fillText(t,A?P2.x+P2.w-10:P2.x+10,P2.y+38+i*24);
   });
  }else{
   x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
   x.font='700 9.5px '+(A?'system-ui':'"IBM Plex Mono",monospace');x.fillStyle=C.ink;
   const st=P.scn===1?(A?'تجاذب '+LRI('N–S'):'N–S attract'):P.scn===2?(A?'تنافر '+LRI('N–N'):'N–N repel'):P.scn===3?(A?'اصطفاف '+LRI(P.align+'%'):P.align+'% aligned'):(A?'خطوط '+LRI('N → S'):'N → S lines');
   x.fillText(st,A?P2.x+P2.w-8:P2.x+8,P2.y+36);
  }
  x.restore();
 },
 draw2d(x,V,C,S,P,hi){
  const wide=V.w>=640,R=wide?V.w-Math.min(330,V.w*.36)-24:V.w-12;
  const cx=R/2,cy=wide?V.h*.50:V.h*.58,sc=Math.min((R-36)/7.2,(V.h-(wide?80:160))/4.6);
  Fld2D.cx=cx;Fld2D.cy=cy;Fld2D.sc=sc;
  const X=u=>cx+u*sc,Y=v=>cy+v*sc;
  x.save();x.direction='ltr';
  const mags=fldMags(P);
  if(P.view===1){
   /* Iron filings 2D */
   FILINGS.forEach(([fx,fz])=>{
    if(insideMag(fx,fz,mags,.06))return;
    const [bx,bz]=magB(fx,fz,P),bm=Math.hypot(bx,bz);
    if(bm<.015)return;
    const a=Math.atan2(bz,bx),len=Math.min(8,4+bm*1.6);
    x.strokeStyle=alpha2(C.ink||'#1e293b',Math.min(.88,.22+bm*.45));x.lineWidth=1.7;
    x.beginPath();x.moveTo(X(fx)-Math.cos(a)*len,Y(fz)-Math.sin(a)*len);x.lineTo(X(fx)+Math.cos(a)*len,Y(fz)+Math.sin(a)*len);x.stroke();
   });
  }else{
   /* Traced field lines 2D */
   const lines=getFldLines(P),col=C.a||'#2F6FD0';
   lines.forEach(pts=>{
    x.strokeStyle=alpha2(col,.72);x.lineWidth=2;x.beginPath();
    pts.forEach(([px,pz],i)=>i?x.lineTo(X(px),Y(pz)):x.moveTo(X(px),Y(pz)));x.stroke();
    const mid=pts[Math.floor(pts.length/2)],nxt=pts[Math.min(pts.length-1,Math.floor(pts.length/2)+1)];
    if(mid&&nxt&&mid!==nxt)arrow(x,X(mid[0]),Y(mid[1]),X(nxt[0]),Y(nxt[1]),col,2);
   });
  }
  /* Draw magnets or domain bar */
  mags.forEach(m=>{
   const x0=X(m.cx-m.hw),y0=Y(-m.hh),w=2*m.hw*sc,h=2*m.hh*sc;
   if(m.dom){
    const u=P.align/100;
    x.fillStyle=C.dark?'#334155':'#cbd5e1';x.fillRect(x0,y0,w,h);
    if(u>.05){
     x.fillStyle=alpha2('#2563eb',u*.55);x.fillRect(x0,y0,w/2,h);
     x.fillStyle=alpha2('#dc2626',u*.55);x.fillRect(x0+w/2,y0,w/2,h);
    }
    x.strokeStyle=C.ink;x.lineWidth=2;x.strokeRect(x0,y0,w,h);
    const cols=6,rows=3,cw=w/cols,ch=h/rows;
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
     const idx=r*cols+c,dx0=x0+c*cw,dy0=y0+r*ch;
     x.strokeStyle=alpha2(C.ink,.3);x.lineWidth=1;x.strokeRect(dx0,dy0,cw,ch);
     const a0=DOM_BASE[idx],ang=a0*(1-u),len=Math.min(cw,ch)*.34;
     const mx=dx0+cw/2,my=dy0+ch/2;
     arrow(x,mx-Math.cos(ang)*len,my-Math.sin(ang)*len,mx+Math.cos(ang)*len,my+Math.sin(ang)*len,C.dark?'#f8fafc':'#0f172a',2);
    }
   }else{
    const leftN=m.pol<0;
    x.fillStyle=leftN?'#dc2626':'#2563eb';x.fillRect(x0,y0,w/2,h);
    x.fillStyle=leftN?'#2563eb':'#dc2626';x.fillRect(x0+w/2,y0,w/2,h);
    x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=1.8;x.strokeRect(x0,y0,w,h);
    x.fillStyle='#fff';x.font='700 15px "IBM Plex Mono",monospace';x.textAlign='center';x.textBaseline='middle';
    x.fillText(leftN?'N':'S',x0+w*.25,y0+h/2);x.fillText(leftN?'S':'N',x0+w*.75,y0+h/2);
   }
  });
  /* Force arrows for attract / repel */
  if(P.scn===1){arrow(x,X(-.65),Y(-.55),X(-.15),Y(-.55),C.ok||'#1E8A55',3);arrow(x,X(.65),Y(-.55),X(.15),Y(-.55),C.ok||'#1E8A55',3)}
  if(P.scn===2){arrow(x,X(-.55),Y(-.55),X(-1.1),Y(-.55),'#dc2626',3);arrow(x,X(.55),Y(-.55),X(1.1),Y(-.55),'#dc2626',3)}
  /* Draggable compass 2D */
  const cpx=X(P.cx),cpy=Y(P.cz),cr=Math.max(16,sc*.33);
  x.fillStyle=C.surface||'#fff';x.strokeStyle=hi==='comp'?C.accent:(C.brass||'#B8913A');x.lineWidth=3;
  x.beginPath();x.arc(cpx,cpy,cr,0,TAU);x.fill();x.stroke();
  x.save();x.translate(cpx,cpy);x.rotate(S.ang);
  x.fillStyle='#dc2626';x.beginPath();x.moveTo(cr*.8,0);x.lineTo(0,-cr*.22);x.lineTo(0,cr*.22);x.closePath();x.fill();
  x.fillStyle='#64748b';x.beginPath();x.moveTo(-cr*.8,0);x.lineTo(0,-cr*.22);x.lineTo(0,cr*.22);x.closePath();x.fill();
  x.restore();
  x.restore();
 },
 three:null
};
const Fld2D={cx:300,cy:240,sc:70};
const GF={};
function makeBar3D(TH,hw,hh){
 const g=new TH.Group();
 const red=new TH.MeshStandardMaterial({color:0xd63b30,roughness:.38,metalness:.15});
 const blue=new TH.MeshStandardMaterial({color:0x2563eb,roughness:.38,metalness:.15});
 const sHalf=new TH.Mesh(new TH.BoxGeometry(hw,.34,hh*2),blue);sHalf.position.set(-hw/2,.17,0);g.add(sHalf);
 const nHalf=new TH.Mesh(new TH.BoxGeometry(hw,.34,hh*2),red);nHalf.position.set(hw/2,.17,0);g.add(nHalf);
 const lS=label3(TH,'S','#ffffff',.28);lS.position.set(-hw*.52,.38,0);g.add(lS);
 const lN=label3(TH,'N','#ffffff',.28);lN.position.set(hw*.52,.38,0);g.add(lN);
 g.userData={red,blue,sHalf,nHalf,lS,lN};
 return g;
}
FLD.three={fov:()=>44,
 build(TH,sc,S,C){
  lights(TH,sc);const g=GF;
  g.table=new TH.Mesh(new TH.PlaneGeometry(14,10),new TH.MeshStandardMaterial({color:0xe8ECEF,roughness:.85}));
  g.table.rotation.x=-Math.PI/2;sc.add(g.table);
  /* Magnets: single, pair left/right, and domain iron bar */
  g.mSingle=makeBar3D(TH,1.05,.34);sc.add(g.mSingle);
  g.mL=makeBar3D(TH,.92,.32);g.mL.position.x=-1.72;sc.add(g.mL);
  g.mR=makeBar3D(TH,.92,.32);g.mR.position.x=1.72;sc.add(g.mR);
  /* Domain iron bar (translucent top with 18 internal domain arrows) */
  g.domGrp=new TH.Group();
  g.domBox=new TH.Mesh(new TH.BoxGeometry(2.70,.24,.92),new TH.MeshStandardMaterial({color:0x94a3b8,roughness:.5,metalness:.3,transparent:true,opacity:.45}));
  g.domBox.position.y=.12;g.domGrp.add(g.domBox);
  g.domArrows=[];
  for(let r=0;r<3;r++)for(let c=0;c<6;c++){
   const arw=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(-1.12+c*.448,.26,-.28+r*.28),.30,0xd97706,.11,.08);
   g.domGrp.add(arw);g.domArrows.push(arw);
  }
  sc.add(g.domGrp);
  /* Field lines pool (up to 48 lines, 100 pts each) + midpoint cones */
  g.lines=Array.from({length:48},()=>{const l=dashLine(TH,0x2f6fd0,100);sc.add(l);return l});
  g.cones=Array.from({length:48},()=>{const c=new TH.Mesh(new TH.ConeGeometry(.065,.18,10),new TH.MeshBasicMaterial({color:0x2f6fd0}));c.visible=false;sc.add(c);return c});
  /* Iron filings InstancedMesh */
  g.filings=new TH.InstancedMesh(new TH.BoxGeometry(.13,.02,.024),new TH.MeshStandardMaterial({color:0x334155,metalness:.7,roughness:.35}),FILINGS.length);
  sc.add(g.filings);
  /* Attract / repel force arrows */
  g.fL=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),.6,0x1e8a55,.18,.13);
  g.fR=new TH.ArrowHelper(new TH.Vector3(-1,0,0),new TH.Vector3(),.6,0x1e8a55,.18,.13);
  sc.add(g.fL,g.fR);
  /* Draggable 3D brass compass */
  g.comp=new TH.Group();
  const rim=new TH.Mesh(new TH.CylinderGeometry(.36,.36,.07,28),new TH.MeshStandardMaterial({color:0xc89b3c,metalness:.65,roughness:.3}));
  rim.position.y=.035;g.comp.add(rim);
  const dial=new TH.Mesh(new TH.CylinderGeometry(.32,.32,.075,28),new TH.MeshStandardMaterial({color:0xf8fafc,roughness:.5}));
  dial.position.y=.038;g.comp.add(dial);
  g.needle=new TH.Group();g.needle.position.y=.09;
  const nTip=new TH.Mesh(new TH.ConeGeometry(.06,.27,8),new TH.MeshStandardMaterial({color:0xdc2626,roughness:.3}));
  nTip.rotation.z=-Math.PI/2;nTip.position.x=.135;g.needle.add(nTip);
  const sTip=new TH.Mesh(new TH.ConeGeometry(.06,.27,8),new TH.MeshStandardMaterial({color:0x64748b,roughness:.4}));
  sTip.rotation.z=Math.PI/2;sTip.position.x=-.135;g.needle.add(sTip);
  g.comp.add(g.needle);g.comp.userData.rim=rim;sc.add(g.comp);
  /* Sculta compass: brass case, dial with ticks, diamond needle. The needle group still turns. */
  const comp=g.comp,needle=g.needle;
  ModelKit.mount(TH,'compass',()=>!!comp.parent,parts=>{
   [rim,dial,nTip,sTip].forEach(m=>m.visible=false);
   parts.case.material=parts.case.material.clone();
   comp.add(parts.case,parts.dial,parts.ticks,parts.pivot);
   needle.add(parts.needle_n,parts.needle_s,parts.cap);
   comp.userData.rim=parts.case;
  });
 },
 update(TH,S,P,C,hi){
  const g=GF,dark=C.dark;
  g.table.material.color.set(dark?'#18232c':'#eef2f5');
  g.mSingle.visible=P.scn===0;
  g.mL.visible=g.mR.visible=(P.scn===1||P.scn===2);
  g.domGrp.visible=P.scn===3;
  if(P.scn===1||P.scn===2){
   g.mR.rotation.y=P.scn===2?Math.PI:0;
   g.mR.userData.lS.position.x=-.92*.52;g.mR.userData.lN.position.x=.92*.52;
  }
  if(P.scn===3){
   const u=P.align/100;
   g.domBox.material.color.set(u>.5?'#b91c1c':'#94a3b8');
   g.domArrows.forEach((arw,i)=>{
    const ang=DOM_BASE[i]*(1-u);
    arw.setDirection(new TH.Vector3(Math.cos(ang),0,Math.sin(ang)).normalize());
    arw.setColor(new TH.Color(u>.6?0xdc2626:0xd97706));
   });
  }
  /* Force arrows for N-S attract & N-N repel */
  if(P.scn===1){
   g.fL.setColor(new TH.Color(0x1e8a55));g.fR.setColor(new TH.Color(0x1e8a55));
   setArrow(TH,g.fL,-.72,.26,0,1,0,.55,0);setArrow(TH,g.fR,.72,.26,0,-1,0,.55,0);
  }else if(P.scn===2){
   g.fL.setColor(new TH.Color(0xdc2626));g.fR.setColor(new TH.Color(0xdc2626));
   setArrow(TH,g.fL,-.65,.26,0,-1,0,.55,0);setArrow(TH,g.fR,.65,.26,0,1,0,.55,0);
  }else{g.fL.visible=g.fR.visible=false}

  /* Field lines vs Iron filings */
  const showFil=P.view===1,mags=fldMags(P);
  g.filings.visible=showFil;
  if(showFil){
   g.filings.material.color.set(dark?'#cbd5e1':'#334155');
   const m4=new TH.Matrix4(),q4=new TH.Quaternion(),v3=new TH.Vector3(),s3=new TH.Vector3();
   FILINGS.forEach(([fx,fz],i)=>{
    if(insideMag(fx,fz,mags,.08)){s3.set(0,0,0);m4.compose(v3.set(fx,0,fz),q4,s3);g.filings.setMatrixAt(i,m4);return}
    const [bx,bz]=magB(fx,fz,P),bm=Math.hypot(bx,bz);
    if(bm<.012){s3.set(0,0,0);m4.compose(v3.set(fx,0,fz),q4,s3);g.filings.setMatrixAt(i,m4);return}
    q4.setFromAxisAngle(new TH.Vector3(0,1,0),-Math.atan2(bz,bx));
    const scF=Math.min(1.35,.65+bm*.35);s3.set(scF,1,1);
    m4.compose(v3.set(fx,.015,fz),q4,s3);g.filings.setMatrixAt(i,m4);
   });
   g.filings.instanceMatrix.needsUpdate=true;
  }
  const lines=showFil?[]:getFldLines(P),lCol=dark?0x60a5fa:0x2563eb;
  g.lines.forEach((l,i)=>{
   const pts=lines[i];
   if(!pts){l.visible=false;g.cones[i].visible=false;return}
   l.visible=true;l.material.color.setHex(lCol);
   setLine(l,pts.map(p=>[p[0],.03,p[1]]));
   const mid=pts[Math.floor(pts.length/2)],nxt=pts[Math.min(pts.length-1,Math.floor(pts.length/2)+1)];
   if(mid&&nxt&&mid!==nxt){
    const c=g.cones[i];c.visible=true;c.material.color.setHex(lCol);
    c.position.set(mid[0],.035,mid[1]);
    const dir=new TH.Vector3(nxt[0]-mid[0],0,nxt[1]-mid[1]).normalize();
    c.quaternion.setFromUnitVectors(new TH.Vector3(0,1,0),dir);
   }else g.cones[i].visible=false;
  });
  /* Update compass position & needle */
  g.comp.position.set(P.cx,0,P.cz);
  g.comp.userData.rim.material.emissive.setHex(hi==='comp'?0x332200:0);
  g.needle.rotation.y=-S.ang;
 },
 observer(){return clear({pos:[0,5.3,5.2],look:[0,0,.15]},.7)},
 zoom(S,P){return clear({pos:[P.cx,2.4,P.cz+2.1],look:[P.cx,.1,P.cz]},.55)},
 ride(){return clear({pos:[0,7.2,.05],look:[0,0,0]},.6)}
};
const FLD_SPEC={id:'fields',lang:'en',cam:'observer',title:{en:'Fields',ar:'المجالات المغناطيسية'},
 ui:{en:{ride:'Top view'},ar:{ride:'منظر علوي'}},
 alt:{en:'Bar magnets with field lines from N to S, a compass you can drag around the magnet, iron filings, attracting and repelling poles, and magnetic domains.',ar:'مغناطيس مع خطوط المجال من N إلى S، وبوصلة يمكنك سحبها، وبرادة حديد، وتجاذب وتنافر الأقطاب، والمناطق المغناطيسية.'},
 params:[
  {id:'scn',hero:true,label:{en:'Scene',ar:'المشهد'},min:0,max:3,step:1,value:0,fmt:(v,L)=>[['Bar magnet (N → S)','مغناطيس مستقيم (N → S)'],['Unlike poles: N–S attract','أقطاب مختلفة: تجاذب N–S'],['Like poles: N–N repel','أقطاب متشابهة: تنافر N–N'],['Magnetic domains (iron)','المناطق المغناطيسية (حديد)']][v][L==='ar'?1:0]},
  {id:'view',label:{en:'Field view',ar:'عرض المجال'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'برادة الحديد':'Iron filings'):(L==='ar'?'خطوط المجال':'Field lines')},
  {id:'align',label:{en:'Domain alignment',ar:'اصطفاف المناطق'},min:0,max:100,step:5,value:100,fmt:v=>v+' %'},
  {id:'cx',label:{en:'Compass X (or drag)',ar:'موقع البوصلة '+LRI('X')+' (أو اسحبها)'},min:-3.2,max:3.2,step:.05,value:0,fmt:v=>(+v).toFixed(2)},
  {id:'cz',label:{en:'Compass Y (or drag)',ar:'موقع البوصلة '+LRI('Y')+' (أو اسحبها)'},min:-2.0,max:2.0,step:.05,value:1.25,fmt:v=>(-v).toFixed(2)}
 ],
 elements:[
  {id:'poles',label:{en:'N & S poles',ar:'القطبان '+LRI('N')+' و '+LRI('S')},note:{en:'Outside a magnet, magnetic field lines always leave the North pole (N) and enter the South pole (S).',ar:'خارج المغناطيس تخرج خطوط المجال دائمًا من القطب الشمالي ('+LRI('N')+') وتدخل في القطب الجنوبي ('+LRI('S')+').'}},
  {id:'comp',label:{en:'Draggable compass',ar:'بوصلة قابلة للسحب'},note:{en:'A compass needle is a tiny magnet. Drag it anywhere: its red N end points in the direction of B.',ar:'إبرة البوصلة مغناطيس صغير. اسحبها لأي مكان: طرفها الأحمر ('+LRI('N')+') يشير باتجاه المجال '+LRI('B')+'.'}},
  {id:'dom',label:{en:'Magnetic domains',ar:'المناطق المغناطيسية'},note:{en:'In unmagnetised iron, tiny atomic domains point randomly and cancel. Aligning them turns the iron into a magnet.',ar:'في الحديد غير الممغنط تتجه المناطق عشوائيًا فيلغي بعضها بعضًا. وعند اصطفافها يصبح الحديد مغناطيسًا.'}}
 ],
 beats:[
  {label:{en:'Bar magnet & compass',ar:'المغناطيس المستقيم والبوصلة'},cam:'observer',reset:true,set:{scn:0,view:0,align:100,cx:0,cz:1.25},play:true,focus:'comp',
   caption:{en:'Magnetic field lines point out of the North pole (N, red) and curve into the South pole (S, blue). Drag the compass around the magnet: its red N needle always lines up with B.',ar:'تخرج خطوط المجال المغناطيسي من القطب الشمالي ('+LRI('N')+'، الأحمر) وتنحني نحو القطب الجنوبي ('+LRI('S')+'، الأزرق). اسحب البوصلة حول المغناطيس: إبرتها الحمراء تتجه دائمًا مع '+LRI('B')+'.'}},
  {label:{en:'Iron-filings view',ar:'عرض برادة الحديد'},cam:'ride',reset:false,set:{scn:0,view:1,align:100,cx:1.5,cz:.9},play:true,focus:'poles',
   caption:{en:'Sprinkle iron filings on paper over the magnet. Each tiny filing becomes a temporary magnet and rotates along B, showing dense lines near the poles where the field is strongest.',ar:'انثر برادة الحديد فوق المغناطيس. تصبح كل قطعة صغيرة مغناطيسًا مؤقتًا وتصطف مع '+LRI('B')+'، وتكون كثيفة قرب القطبين حيث المجال أقوى.'}},
  {label:{en:'Unlike poles attract (N–S)',ar:'الأقطاب المختلفة تتجاذب ('+LRI('N–S')+')'},cam:'observer',reset:false,set:{scn:1,view:0,align:100,cx:0,cz:.85},play:true,focus:'poles',
   caption:{en:'Bring a North pole near a South pole. Field lines run straight across the gap from N to S, pulling the two magnets together: unlike poles attract.',ar:'قرّب قطبًا شماليًا من قطب جنوبي. تمتد خطوط المجال عبر الفجوة من '+LRI('N')+' إلى '+LRI('S')+' فتسحب المغناطيسين معًا: الأقطاب المختلفة تتجاذب.'}},
  {label:{en:'Like poles repel (N–N)',ar:'الأقطاب المتشابهة تتنافر ('+LRI('N–N')+')'},cam:'observer',reset:false,set:{scn:2,view:0,align:100,cx:0,cz:1.2},play:true,focus:'poles',
   caption:{en:'Face two North poles together. The field lines bend sharply away from the middle (B = 0 right between them) and push the magnets apart: like poles repel.',ar:'اجعل قطبين شماليين متقابلين. تنثني خطوط المجال مبتعدة عن المنتصف ('+LRI('B = 0')+' بينهما تمامًا) وتدفع المغناطيسين بعيدًا: الأقطاب المتشابهة تتنافر.'}},
  {label:{en:'Magnetic domains: random vs aligned',ar:'المناطق المغناطيسية: عشوائية ومصطفة'},cam:'observer',reset:false,set:{scn:3,view:0,align:0,cx:1.9,cz:.85},play:true,focus:'dom',
   caption:{en:'At 0 % alignment, microscopic magnetic domains inside iron point randomly and cancel out. Slide "Domain alignment" to 100 %: the domains line up together and turn the iron into a magnet!',ar:'عند اصطفاف '+LRI('0 %')+' تتجه المناطق المغناطيسية داخل الحديد عشوائيًا فيلغي بعضها بعضًا. حرّك منزلق الاصطفاف إلى '+LRI('100 %')+': تصطف المناطق معًا فيتحول الحديد إلى مغناطيس!'}}
 ],
 module:FLD
};
function bindCompassDrag(){
 const kit=window.__mgFields;if(!kit||kit.__bound)return;kit.__bound=true;
 const el=kit.el;let pid=null;
 const hit2d=(e)=>{
  const r=el.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;
  const cx=Fld2D.cx+kit.P.cx*Fld2D.sc,cy=Fld2D.cy+kit.P.cz*Fld2D.sc;
  return {hit:Math.hypot(px-cx,py-cy)<40,x:(px-Fld2D.cx)/Fld2D.sc,z:(py-Fld2D.cy)/Fld2D.sc};
 };
 const ray3d=(e)=>{
  const cam=kit.camera,TH=window.THREE;if(!cam||!TH)return null;
  const r=el.getBoundingClientRect(),nx=((e.clientX-r.left)/r.width)*2-1,ny=-((e.clientY-r.top)/r.height)*2+1;
  const cPos=new TH.Vector3(kit.P.cx,.06,kit.P.cz).project(cam);
  const sx=(cPos.x*.5+.5)*r.width,sy=(-cPos.y*.5+.5)*r.height;
  const dist=Math.hypot((e.clientX-r.left)-sx,(e.clientY-r.top)-sy);
  const rc=new TH.Raycaster();rc.setFromCamera(new TH.Vector2(nx,ny),cam);
  const pt=new TH.Vector3();const ok=rc.ray.intersectPlane(new TH.Plane(new TH.Vector3(0,1,0),-.05),pt);
  return ok?{hit:dist<48,x:pt.x,z:pt.z}:null;
 };
 el.addEventListener('pointerdown',e=>{
  if(tab!=='fields')return;
  const h=kit.is3d?ray3d(e):hit2d(e);
  if(!h||!h.hit)return;
  e.stopImmediatePropagation();e.preventDefault();
  pid=e.pointerId;kit.state.dragging=true;try{el.setPointerCapture(pid)}catch(_){}
 },true);
 el.addEventListener('pointermove',e=>{
  if(!kit.state.dragging||e.pointerId!==pid)return;
  e.stopImmediatePropagation();
  const h=kit.is3d?ray3d(e):hit2d(e);if(!h)return;
  const [cx,cz]=clampCompass(h.x,h.z,kit.P);
  kit.state.dragX=cx;kit.state.dragZ=cz;
 },true);
 ['pointerup','pointercancel'].forEach(ev=>el.addEventListener(ev,e=>{
  if(e.pointerId===pid){kit.state.dragging=false;pid=null}
 },true));
}

/* ======================= TAB 2: WIRES AND COILS ======================= */
/* Ørsted's compass under a wire; straight wire circular field + 1st RHR + 1/r drop at 1, 2, 3 cm;
   single circular loop; solenoid (electromagnet) stronger with N or I + 2nd RHR for N pole.
   Note: slider values for I, N, and apparatus dimensions are lab values, not book example numbers. */
const MU0_2PI=0.2; /* in µT·m / A -> B(µT) = 20 * I(A) / r(cm) */
let wirLang='en';
function wBwire(I,rcm){return 20*Math.abs(I)/rcm} /* µT at r in cm */
function wBsol(I,N){return 4*Math.PI*0.1*N*Math.abs(I)/0.12} /* µT -> mT scale: B = µ0 (N/L) I for L=0.12 m, in µT: 1.2566 * N * I / 0.12 ≈ 10.47 * N * I µT */
const WIR={
 init(){return {t:0,ang:0,vel:0}},
 onParam(){},
 step(dt,P,S){
  S.t+=dt;
  /* Ørsted compass needle dynamics under North-South wire (Earth B_H ≈ 45 µT North, wire 2.5 cm above compass) */
  const bWire=20*P.I/2.5,target=Math.atan2(bWire,45);
  const acc=(target-S.ang)*42-S.vel*7.5;
  S.vel+=acc*Math.min(.04,dt);S.ang+=S.vel*Math.min(.04,dt);
 },
 readout(S,P,L){
  wirLang=L;const A=ar(L),I=P.I;
  if(P.scn===0){
   const deg=S.ang*180/Math.PI;
   return [
    [A?'التيار الاصطلاحي '+LRI('I'):'Current I',sgn(I,1)+' A'],
    [A?'انحراف البوصلة':'Compass deflection',(deg>0.5?'+':deg<-0.5?'':'')+nf(deg,0)+'°'],
    [A?'مجال السلك تحت السلك':'Wire field under wire',Math.abs(I)<.1?'0 µT':(I>0?(A?'شرقًا ':'East '):(A?'غربًا ':'West '))+nf(Math.abs(20*I/2.5),0)+' µT'],
    [A?'القاعدة':'Rule',A?'اليد اليمنى الأولى':'1st right-hand rule']
   ];
  }
  if(P.scn===1){
   const b1=wBwire(I,1),b2=wBwire(I,2),b3=wBwire(I,3);
   return [
    [A?'التيار '+LRI('I'):'Current I',sgn(I,1)+' A'],
    [A?'عند '+LRI('r = 1 cm'):'Field at r = 1 cm',nf(b1,1)+' µT  (B₁)'],
    [A?'عند '+LRI('r = 2 cm'):'Field at r = 2 cm',nf(b2,1)+' µT  (½ B₁)'],
    [A?'عند '+LRI('r = 3 cm'):'Field at r = 3 cm',nf(b3,1)+' µT  (⅓ B₁)'],
    [A?'اتجاه المجال '+LRI('B'):'Field curl (top view)',Math.abs(I)<.1?'–':I>0?(A?'عكس عقارب الساعة ↺':'Counter-clockwise ↺'):(A?'مع عقارب الساعة ↻':'Clockwise ↻')],
    [A?'العلاقة مع المسافة':'Distance law','B ∝ 1 / r']
   ];
  }
  if(P.scn===2){
   const bLoop=nf(6.28*Math.abs(I)/.04,0);
   return [
    [A?'التيار في الحلقة '+LRI('I'):'Loop current I',sgn(I,1)+' A'],
    [A?'المجال في المركز':'Field at center',bLoop+' µT'],
    [A?'القطب الشمالي '+LRI('N'):'North side of loop',Math.abs(I)<.1?'–':I>0?(A?'نحو اليمين (+x)':'Right (+x)'):(A?'نحو اليسار (−x)':'Left (−x)')],
    [A?'لماذا أقوى؟':'Why stronger?',A?'تتجمع الخطوط في المركز':'Lines bunch inside loop']
   ];
  }
  const bSol=wBsol(I,P.N)/1000; /* mT */
  return [
   [A?'التيار '+LRI('I'):'Current I',sgn(I,1)+' A'],
   [A?'عدد اللفات '+LRI('N'):'Turns N',P.N+(A?' لفة':' turns')],
   [A?'المجال داخل الملف':'Field inside solenoid',nf(bSol,2)+' mT'],
   [A?'القطب الشمالي '+LRI('N'):'Solenoid N pole',Math.abs(I)<.1?'–':I>0?(A?'اليمين (الإبهام →)':'Right end (thumb →)'):(A?'اليسار (الإبهام ←)':'Left end (thumb ←)')],
   [A?'التناسب':'Strength law','B ∝ N × I'],
   [A?'القاعدة':'Rule',A?'اليد اليمنى الثانية':'2nd right-hand rule']
  ];
 },
 badge(S,P,L){
  wirLang=L;
  if(Math.abs(P.I)<.1)return tr(L,'I = 0 A · no magnetic field from wire',LRI('I = 0 A')+' · لا مجال من السلك');
  if(P.scn===0)return tr(L,'Ørsted: wire current swings the compass','أورستد: تيار السلك يحرف البوصلة');
  if(P.scn===1)return tr(L,'1st RHR: thumb = I, fingers = B · B ∝ 1/r','اليد اليمنى 1: الإبهام = '+LRI('I')+' والأصابع = '+LRI('B (1/r)'));
  if(P.scn===2)return tr(L,'Wire loop concentrates B through center','الحلقة تركّز المجال '+LRI('B')+' في المركز');
  return tr(L,'Solenoid: more turns N or I → stronger B','الملف اللولبي: زيادة '+LRI('N')+' أو '+LRI('I')+' تقوّي '+LRI('B'));
 },
 hud(x,V,C,S,P,L,hi){
  wirLang=L;const A=ar(L),B=col2(V),P1=B[0],P2=B[1],sm1=P1.w<200,sm2=P2.w<200;
  /* Panel 1: 1/r graph (scenes 0–1) OR Solenoid B ∝ N·I bar (scenes 2–3) */
  if(P.scn<=1){
   panel(x,P1,C,hi==='r123',A?'المجال عند 1 و 2 و 3 cm':'Field B at 1, 2, 3 cm',A);
   const b1=Math.max(.1,wBwire(P.I,1)),vals=[[1,wBwire(P.I,1),'B₁'],[2,wBwire(P.I,2),'½ B₁'],[3,wBwire(P.I,3),'⅓ B₁']];
   const lx=P1.x+(sm1?36:54),wv=P1.w-(sm1?46:140),top=P1.y+(sm1?22:36),rh=(P1.h-(sm1?26:52))/3.2;
   x.save();x.direction='ltr';
   vals.forEach(([rc,bv,tag],i)=>{
    const y=top+i*rh,sel=Math.abs(P.r-rc)<.1,bw=Math.abs(P.I)<.1?2:Math.max(4,(bv/Math.max(200,b1))*wv);
    x.fillStyle=sel?(C.accent||'#0A6A88'):C.muted;x.font='700 '+(sm1?9:11)+'px "IBM Plex Mono",monospace';x.textAlign='left';
    x.fillText(rc+'cm',P1.x+7,y+rh*.66);
    x.fillStyle=alpha2(sel?(C.a||'#2F6FD0'):(C.ok||'#1E8A55'),sel?.92:.72);
    x.fillRect(lx,y+2,bw,Math.max(6,rh-6));
    if(!sm1){x.fillStyle=C.ink;x.font='600 10.5px "IBM Plex Mono",monospace';x.fillText(nf(bv,1)+' µT ('+tag+')',lx+bw+6,y+rh*.66)}
   });
   if(!sm1){
    x.fillStyle=C.brass||'#B8913A';x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
    x.font='700 10px '+(A?'system-ui':'"IBM Plex Mono",monospace');
    x.fillText(A?'تتناسب الشدة عكسيًا مع المسافة: '+LRI('B ∝ 1/r'):'Doubling r halves B; tripling r gives ⅓ B',A?P1.x+P1.w-8:P1.x+8,P1.y+P1.h-7);
   }
   x.restore();
  }else{
   panel(x,P1,C,hi==='sol',A?'قوة المغناطيس الكهربائي':'Electromagnet (B ∝ N·I)',A);
   const bNow=P.scn===2?wBsol(P.I,1)/1000:wBsol(P.I,P.N)/1000,bMax=wBsol(10,24)/1000;
   const lx=P1.x+10,wv=P1.w-20,yBar=P1.y+(sm1?24:48),bh=sm1?14:26;
   x.save();x.direction='ltr';
   x.fillStyle=alpha2(C.ink,.1);x.fillRect(lx,yBar,wv,bh);
   x.fillStyle=C.a||'#2F6FD0';x.fillRect(lx,yBar,Math.max(3,(bNow/bMax)*wv),bh);
   x.fillStyle=C.ink;x.font='700 '+(sm1?9.5:12)+'px "IBM Plex Mono",monospace';
   x.fillText(sm1?'B ≈ '+nf(bNow,2)+' mT':'B ≈ '+nf(bNow,2)+' mT  (N = '+(P.scn===2?1:P.N)+', |I| = '+nf(Math.abs(P.I),1)+' A)',lx,yBar+bh+(sm1?14:20));
   if(!sm1){
    x.fillStyle=C.brass||'#B8913A';x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
    x.font='700 10.5px '+(A?'system-ui':'"IBM Plex Mono",monospace');
    x.fillText(A?'لفات أكثر ('+LRI('N')+') أو تيار أكبر ('+LRI('I')+') ← مجال أقوى':'More turns N or bigger current I → stronger B',A?P1.x+P1.w-10:P1.x+10,P1.y+P1.h-10);
   }
   x.restore();
  }

  /* Panel 2: Right-Hand Rule summary (1st RHR for straight wire, 2nd RHR for loop/solenoid) */
  const isSol=P.scn>=2;
  panel(x,P2,C,hi==='rhr',isSol?(A?'اليد اليمنى الثانية':'2nd right-hand rule'):(A?'اليد اليمنى الأولى':'1st right-hand rule'),A);
  if(!sm2){
   x.save();x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
   const rx=A?P2.x+P2.w-10:P2.x+10;
   const rows=isSol?[
    [C.brass||'#B8913A',A?'الأصابع الملتفة = التيار '+LRI('I')+' حول اللفات':'Curled fingers = current I around coils'],
    ['#dc2626',A?'الإبهام = القطب الشمالي '+LRI('N')+' للملف':'Thumb = points to the solenoid N pole'],
    [C.ink,Math.abs(P.I)<.1?(A?'التيار متوقف الآن':'Current is 0 A'):(P.I>0?(A?'الآن: القطب '+LRI('N')+' في اليمين →':'Now: N pole is on the RIGHT →'):(A?'الآن: القطب '+LRI('N')+' في اليسار ←':'Now: N pole is on the LEFT ←'))]
   ]:[
    [C.brass||'#B8913A',A?'الإبهام = اتجاه التيار الاصطلاحي '+LRI('I'):'Thumb = conventional current I'],
    [C.a||'#2F6FD0',A?'الأصابع الملتفة = اتجاه المجال الدائري '+LRI('B'):'Curled fingers = circular magnetic field B'],
    [C.ink,Math.abs(P.I)<.1?(A?'مرّر تيارًا لرؤية الحلقات الدائرية':'Turn on I to see circular B rings'):(P.I>0?(A?'من الأعلى: يدور المجال عكس عقارب الساعة':'From above: B curls counter-clockwise (CCW)'):(A?'من الأعلى: يدور المجال مع عقارب الساعة':'From above: B curls clockwise (CW)'))]
   ];
   rows.forEach(([col,t],i)=>{
    x.fillStyle=col;x.font=(i===2?'700 ':'600 ')+'10.5px '+(A?'system-ui':'"IBM Plex Mono",monospace');
    x.fillText(t,rx,P2.y+36+i*24);
   });
   x.restore();
  }else{
   x.save();x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
   const rx=A?P2.x+P2.w-8:P2.x+8;
   x.font='700 9.5px '+(A?'system-ui':'"IBM Plex Mono",monospace');
   x.fillStyle=isSol?'#dc2626':(C.a||'#2F6FD0');
   x.fillText(isSol?(A?'الإبهام ← القطب '+LRI('N'):'Thumb → N pole'):(A?'الإبهام = '+LRI('I')+'، الأصابع = '+LRI('B'):'Thumb = I, fingers = B'),rx,P2.y+34);
   x.fillStyle=C.ink;
   x.fillText(Math.abs(P.I)<.1?(A?'التيار = 0':'I = 0 A'):isSol?(P.I>0?(A?LRI('N')+' يمينًا →':'N on right →'):(A?LRI('N')+' يسارًا ←':'N on left ←')):(P.I>0?(A?'يدور عكس الساعة':'Curls CCW'):(A?'يدور مع الساعة':'Curls CW')),rx,P2.y+52);
   x.restore();
  }
 },
 draw2d(x,V,C,S,P){
  const wide=V.w>=640,R=wide?V.w-Math.min(330,V.w*.36)-24:V.w-12,cx=R/2,cy=wide?V.h*.52:V.h*.60;
  const cop='#c87533',ca=C.a||'#2F6FD0',br=C.brass||'#B8913A',ink=C.ink||'#13232b';
  x.save();x.direction='ltr';
  if(P.scn===0){
   /* Ørsted top-view: compass under a North-South (vertical on screen) wire */
   const cr=Math.min(72,R*.22);
   x.fillStyle=C.surface||'#fff';x.strokeStyle=br;x.lineWidth=4;x.beginPath();x.arc(cx,cy,cr,0,TAU);x.fill();x.stroke();
   x.fillStyle=C.muted;x.font='700 11px "IBM Plex Mono",monospace';x.textAlign='center';x.fillText('N',cx,cy-cr+15);
   x.save();x.translate(cx,cy);x.rotate(S.ang);
   x.fillStyle='#dc2626';x.beginPath();x.moveTo(0,-cr*.78);x.lineTo(-10,0);x.lineTo(10,0);x.closePath();x.fill();
   x.fillStyle='#64748b';x.beginPath();x.moveTo(0,cr*.78);x.lineTo(-10,0);x.lineTo(10,0);x.closePath();x.fill();
   x.restore();
   /* Copper wire over the compass */
   x.strokeStyle=cop;x.lineWidth=9;x.beginPath();x.moveTo(cx,cy-cr-40);x.lineTo(cx,cy+cr+40);x.stroke();
   if(Math.abs(P.I)>.1){
    const dir=P.I>0?-1:1; /* +I flows South->North (up screen) */
    arrow(x,cx+18,cy+dir*35,cx+18,cy-dir*35,br,3);
    x.fillStyle=br;x.textAlign='left';x.fillText('I = '+sgn(P.I,1)+' A',cx+26,cy);
   }
  }else if(P.scn===1){
   /* Top view of vertical wire with 1, 2, 3 cm rings */
   const u=Math.min(34,R*.09);
   [1,2,3].forEach(rc=>{
    const rad=rc*u,sel=Math.abs(P.r-rc)<.1;
    x.strokeStyle=alpha2(ca,Math.abs(P.I)<.1?.15:(1.15-rc*.25));x.lineWidth=sel?3:1.8;
    x.beginPath();x.arc(cx,cy,rad,0,TAU);x.stroke();
    if(Math.abs(P.I)>.1){
     const ccw=P.I>0,ay=cy-rad;
     arrow(x,cx+(ccw?8:-8),ay,cx+(ccw?-10:10),ay,ca,2);
    }
    x.fillStyle=ink;x.font='600 10px "IBM Plex Mono",monospace';x.textAlign='left';
    x.fillText(rc+' cm',cx+rad+4,cy+4);
   });
   drawSymB(x,cx,cy,13,P.I<0,cop);
  }else{
   /* Loop (N=1) or Solenoid (N turns) side cross-section */
   const N=P.scn===2?1:Math.min(12,Math.round(P.N/2)),span=P.scn===2?0:Math.min(R*.52,220),yTop=cy-42,yBot=cy+42;
   if(Math.abs(P.I)>.1){
    const dir=P.I>0?1:-1;
    [-24,0,24].forEach(dy=>{arrow(x,cx-dir*130,cy+dy,cx+dir*130,cy+dy,ca,2.2)});
    x.font='700 15px "IBM Plex Mono",monospace';x.textAlign='center';
    x.fillStyle='#dc2626';x.fillText('N',cx+dir*152,cy+5);
    x.fillStyle='#2563eb';x.fillText('S',cx-dir*152,cy+5);
   }
   for(let i=0;i<N;i++){
    const px=N===1?cx:(cx-span/2+i*(span/(N-1)));
    drawSymB(x,px,yTop,8,P.I<0,cop);
    drawSymB(x,px,yBot,8,P.I>0,cop);
   }
  }
  x.restore();
 },
 three:null
};
const GW={};
WIR.three={fov:()=>44,
 build(TH,sc,S,C){
  lights(TH,sc);const g=GW;
  g.bench=new TH.Mesh(new TH.PlaneGeometry(14,10),new TH.MeshStandardMaterial({color:0xe8ecef,roughness:.88}));
  g.bench.rotation.x=-Math.PI/2;g.bench.position.y=-.6;sc.add(g.bench);
  const copM=new TH.MeshStandardMaterial({color:0xc87533,metalness:.65,roughness:.28});

  /* Scene 0: Ørsted horizontal wire + brass compass underneath */
  g.s0=new TH.Group();
  const postM=new TH.MeshStandardMaterial({color:0x475569,metalness:.4,roughness:.5});
  [-2.2,2.2].forEach(z=>{const p=new TH.Mesh(new TH.CylinderGeometry(.07,.09,1.15,12),postM);p.position.set(0,-.02,z);g.s0.add(p)});
  const hWire=new TH.Mesh(new TH.CylinderGeometry(.055,.055,4.6,16),copM);hWire.rotation.x=Math.PI/2;hWire.position.y=.52;g.s0.add(hWire);
  g.s0I=new TH.ArrowHelper(new TH.Vector3(0,0,-1),new TH.Vector3(.22,.66,.8),1.4,0xe07b00,.26,.18);g.s0.add(g.s0I);
  g.s0B=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(0,.12,0),1.1,0x2563eb,.24,.16);g.s0.add(g.s0B);
  const cRim=new TH.Mesh(new TH.CylinderGeometry(.82,.85,.12,32),new TH.MeshStandardMaterial({color:0xc89b3c,metalness:.6,roughness:.3}));cRim.position.y=-.52;g.s0.add(cRim);
  const cDial=new TH.Mesh(new TH.CylinderGeometry(.75,.75,.13,32),new TH.MeshStandardMaterial({color:0xf8fafc,roughness:.5}));cDial.position.y=-.515;g.s0.add(cDial);
  const nLbl=label3(TH,'N','#dc2626',.28);nLbl.position.set(0,-.42,-.62);g.s0.add(nLbl);
  g.s0Need=new TH.Group();g.s0Need.position.y=-.43;
  const nH=new TH.Mesh(new TH.ConeGeometry(.10,.64,10),new TH.MeshStandardMaterial({color:0xdc2626}));nH.rotation.x=-Math.PI/2;nH.position.z=-.32;g.s0Need.add(nH);
  const sH=new TH.Mesh(new TH.ConeGeometry(.10,.64,10),new TH.MeshStandardMaterial({color:0x64748b}));sH.rotation.x=Math.PI/2;sH.position.z=.32;g.s0Need.add(sH);
  g.s0.add(g.s0Need);sc.add(g.s0);
  /* Same Sculta compass, scaled up under the wire. North of the needle points to -z, as before. */
  const s0=g.s0,s0Need=g.s0Need;
  ModelKit.mount(TH,'compass',()=>!!s0.parent,parts=>{
   [cRim,cDial,nH,sH].forEach(m=>m.visible=false);
   const body=new TH.Group();body.position.y=-.58;body.scale.set(2.3,1.7,2.3);
   body.add(parts.case,parts.dial,parts.ticks,parts.pivot);s0.add(body);
   const nd=new TH.Group();nd.rotation.y=Math.PI/2;nd.scale.set(2.37,1.7,2.37);
   nd.add(parts.needle_n,parts.needle_s,parts.cap);s0Need.add(nd);
   s0Need.position.y=-.41;
  });

  /* Scene 1: Vertical wire + acrylic plane + 1, 2, 3 cm rings & probes */
  g.s1=new TH.Group();
  const vWire=new TH.Mesh(new TH.CylinderGeometry(.07,.07,3.8,18),copM);vWire.position.y=.4;g.s1.add(vWire);
  const card=new TH.Mesh(new TH.BoxGeometry(5.2,.04,5.2),new TH.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.42,roughness:.2}));g.s1.add(card);
  g.s1I=new TH.ArrowHelper(new TH.Vector3(0,1,0),new TH.Vector3(-.22,.4,0),1.3,0xe07b00,.28,.2);g.s1.add(g.s1I);
  g.s1Rings=[1,2,3].map(rc=>{
   const r=.72*rc,rg=new TH.Group();
   const tor=new TH.Mesh(new TH.TorusGeometry(r,.026,10,48),new TH.MeshBasicMaterial({color:0x2563eb,transparent:true,opacity:.85}));
   tor.rotation.x=Math.PI/2;rg.add(tor);
   const cones=[0,1,2,3].map(k=>{
    const a=k*Math.PI/2,c=new TH.Mesh(new TH.ConeGeometry(.075,.20,10),new TH.MeshBasicMaterial({color:0x2563eb}));
    c.position.set(r*Math.cos(a),.03,-r*Math.sin(a));rg.add(c);return {c,a};
   });
   const bArr=new TH.ArrowHelper(new TH.Vector3(0,0,-1),new TH.Vector3(r,.08,0),.8,0x1e8a55,.18,.13);
   const lbl=label3(TH,rc+' cm','#13232b',.28);lbl.position.set(r,.34,.18);
   g.s1.add(rg,bArr,lbl);return {rc,r,rg,tor,cones,bArr,lbl};
  });
  sc.add(g.s1);

  /* Scene 2 & 3: Loop / Solenoid (dynamic helix tube + internal/external B lines + N/S labels) */
  g.s3=new TH.Group();
  g.coil=new TH.Mesh(new TH.BufferGeometry(),copM);g.s3.add(g.coil);
  g.core=new TH.Mesh(new TH.CylinderGeometry(.56,.56,3.4,24),new TH.MeshStandardMaterial({color:0x64748b,metalness:.5,roughness:.4,transparent:true,opacity:.28}));
  g.core.rotation.z=Math.PI/2;g.s3.add(g.core);
  g.solArrows=[-0.32,0,0.32].map(z=>{
   const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(-1.8,.2,z),3.6,0x2563eb,.30,.20);
   g.s3.add(a);return {a,z};
  });
  g.solLoops=[-1,1].map(sgnZ=>{
   const l=dashLine(TH,0x2563eb,64);g.s3.add(l);return {l,sgnZ};
  });
  g.solN=label3(TH,'N','#dc2626',.46);g.solS=label3(TH,'S','#2563eb',.46);
  g.s3.add(g.solN,g.solS);sc.add(g.s3);
 },
 update(TH,S,P,C){
  const g=GW,dark=C.dark,ink=dark?'#edf4f7':'#13232b',bg=dark?'rgba(15,24,34,.85)':'rgba(255,255,255,.9)';
  g.bench.material.color.set(dark?'#162028':'#eaeef2');
  g.s0.visible=P.scn===0;g.s1.visible=P.scn===1;g.s3.visible=P.scn>=2;
  const hasI=Math.abs(P.I)>.08;
  if(P.scn===0){
   g.s0Need.rotation.y=-S.ang;
   if(hasI){
    setArrow(TH,g.s0I,.22,.66,P.I>0?1.1:-1.1,0,0,1.6,P.I>0?-1:1);
    setArrow(TH,g.s0B,0,-.12,0,P.I>0?1:-1,0,Math.min(1.4,.35+Math.abs(P.I)*.1),0);
   }else{g.s0I.visible=g.s0B.visible=false}
  }else if(P.scn===1){
   if(hasI)setArrow(TH,g.s1I,-.22,P.I>0?.2:1.7,0,0,P.I>0?1:-1,1.35,0);else g.s1I.visible=false;
   g.s1Rings.forEach(o=>{
    const sel=Math.abs(P.r-o.rc)<.1;
    o.tor.material.opacity=hasI?(sel?.95:.55):.15;
    o.tor.material.color.setHex(sel?0x0a6a88:0x2563eb);
    o.cones.forEach(({c,a})=>{
     c.visible=hasI;if(!hasI)return;
     c.material.color.setHex(sel?0x0a6a88:0x2563eb);
     const tang=new TH.Vector3(-Math.sin(a),0,-Math.cos(a)).multiplyScalar(P.I>0?1:-1);
     c.quaternion.setFromUnitVectors(new TH.Vector3(0,1,0),tang);
    });
    const bLen=hasI?Math.min(1.35,(.28+Math.abs(P.I)*.11)/o.rc):0;
    setArrow(TH,o.bArr,o.r,.07,0,0,0,bLen,P.I>0?-1:1);
    relabel(o.lbl,o.rc+' cm: '+nf(wBwire(P.I,o.rc),0)+' µT',ink,bg);
   });
  }else{
   const turns=P.scn===2?1:P.N,span=P.scn===2?.12:3.0,key=turns+':'+P.scn;
   if(g.coilKey!==key){
    g.coilKey=key;
    const pts=[],steps=Math.max(48,turns*20),rad=.64;
    for(let i=0;i<=steps;i++){
     const u=i/steps,th=u*turns*TAU,x=(u-.5)*span;
     pts.push(new TH.Vector3(x,.2+rad*Math.cos(th),rad*Math.sin(th)));
    }
    g.coil.geometry.dispose();
    g.coil.geometry=new TH.TubeGeometry(new TH.CatmullRomCurve3(pts),steps,P.scn===2?.055:.038,10,false);
   }
   g.core.visible=P.scn===3;g.core.position.y=.2;
   const dir=P.I>=0?1:-1,str=hasI?Math.min(1,.22+(turns*Math.abs(P.I))/180):0;
   g.solArrows.forEach(({a,z})=>{
    if(!hasI){a.visible=false;return}
    const L=1.6+str*2.0;
    setArrow(TH,a,-dir*L/2,.2,z,dir,0,L,0);
   });
   g.solLoops.forEach(({l,sgnZ})=>{
    l.visible=hasI;if(!hasI)return;
    const pts=[],rx=P.scn===2?1.2:2.2,rz=1.15;
    for(let i=0;i<=60;i++){const a=i/60*TAU;pts.push([rx*Math.cos(a),.2,sgnZ*(.35+rz*(1-Math.cos(a)*.0)+Math.sin(a)*.85)])}
    /* Clean closed outer field loop */
    const loopPts=[];for(let i=0;i<=60;i++){const a=i/60*TAU;loopPts.push([rx*Math.cos(a),.2,sgnZ*(.95+.62*Math.sin(a))])}
    setLine(l,loopPts);
   });
   g.solN.visible=g.solS.visible=hasI;
   if(hasI){
    const xPole=P.scn===2?1.35:2.35;
    relabel(g.solN,'N','#dc2626',bg);g.solN.position.set(dir*xPole,.65,0);
    relabel(g.solS,'S','#2563eb',bg);g.solS.position.set(-dir*xPole,.65,0);
   }
  }
 },
 observer(S,P){
  if(P.scn===0)return clear({pos:[2.6,2.1,3.3],look:[0,-.1,0]},.7);
  if(P.scn===1)return clear({pos:[0,4.2,4.4],look:[0,.2,0]},.75);
  return clear({pos:[0,2.2,5.6],look:[0,.2,0]},.7);
 },
 zoom(S,P){
  if(P.scn===0)return clear({pos:[1.3,1.0,2.0],look:[0,-.25,0]},.55);
  if(P.scn===1)return clear({pos:[0,2.6,2.5],look:[.6,.1,0]},.55);
  return clear({pos:[0,1.4,3.4],look:[0,.2,0]},.55);
 },
 ride(S,P){
  if(P.scn===1)return clear({pos:[0,5.8,.05],look:[0,0,0]},.6);
  return clear({pos:[0,4.8,.2],look:[0,0,0]},.6);
 }
};
const WIR_SPEC={id:'wires',lang:'en',cam:'observer',title:{en:'Wires and coils',ar:'الأسلاك والملفات'},
 ui:{en:{ride:'Top view'},ar:{ride:'منظر علوي'}},
 alt:{en:'Ørsted compass under a current-carrying wire, circular field around a straight wire falling off as 1/r, a single loop, and a solenoid electromagnet.',ar:'بوصلة أورستد تحت سلك يمر به تيار، والمجال الدائري حول سلك مستقيم يتناقص بنسبة 1/r، وحلقة تيار، وملف لولبي.'},
 params:[
  {id:'scn',hero:true,label:{en:'Apparatus',ar:'التجربة'},min:0,max:3,step:1,value:0,fmt:(v,L)=>[['Ørsted: compass under wire','أورستد: بوصلة تحت سلك'],['Straight wire & 1/r','سلك مستقيم و 1/r'],['Single current loop','حلقة تيار مفردة'],['Solenoid (electromagnet)','ملف لولبي (مغناطيس كهربائي)']][v][L==='ar'?1:0]},
  {id:'I',label:{en:'Current I',ar:'التيار '+LRI('I')},min:-10,max:10,step:.5,value:6,fmt:v=>sgn(+v,1)+' A'},
  {id:'r',label:{en:'Distance r (straight wire)',ar:'المسافة '+LRI('r')+' (السلك المستقيم)'},min:1,max:3,step:1,value:1,fmt:v=>v+' cm'},
  {id:'N',label:{en:'Turns N (solenoid)',ar:'عدد اللفات '+LRI('N')+' (الملف)'},min:4,max:24,step:2,value:12,fmt:(v,L)=>v+(L==='ar'?' لفة':' turns')}
 ],
 elements:[
  {id:'rhr',label:{en:'Right-hand rules (1st & 2nd)',ar:'قاعدتا اليد اليمنى (1 و 2)'},note:{en:'Straight wire (1st): thumb = I, curled fingers = B. Solenoid (2nd): curled fingers = I around coils, thumb = N pole.',ar:'السلك المستقيم (1): الإبهام = '+LRI('I')+' والأصابع = '+LRI('B')+'. الملف اللولبي (2): الأصابع الملتفة = '+LRI('I')+' والإبهام = القطب '+LRI('N')+'.'}},
  {id:'r123',label:{en:'1/r field drop (1, 2, 3 cm)',ar:'تناقص المجال '+LRI('1/r')},note:{en:'Around a long straight wire, B is inversely proportional to distance r: at 2 cm it is ½ B₁, and at 3 cm it is ⅓ B₁.',ar:'حول سلك مستقيم طويل يتناسب '+LRI('B')+' عكسيًا مع المسافة '+LRI('r')+': عند '+LRI('2 cm')+' يساوي النصف، وعند '+LRI('3 cm')+' يساوي الثلث.'}},
  {id:'sol',label:{en:'Electromagnet strength',ar:'قوة المغناطيس الكهربائي'},note:{en:'A solenoid acts like a bar magnet you can switch on/off. More turns N or more current I makes B stronger.',ar:'يعمل الملف اللولبي كمغناطيس مستقيم يمكن تشغيله وإيقافه. زيادة اللفات '+LRI('N')+' أو التيار '+LRI('I')+' تجعل المجال أقوى.'}}
 ],
 beats:[
  {label:{en:'Ørsted’s experiment',ar:'تجربة أورستد'},cam:'observer',reset:true,set:{scn:0,I:6,r:1,N:12},play:true,focus:'rhr',
   caption:{en:'In 1820 Hans Christian Ørsted noticed that a compass under a wire swings when current flows! Set Current I to 0 A or −6 A: no current means no wire field, and reversing I swings the needle the other way.',ar:'لاحظ أورستد عام '+LRI('1820')+' أن إبرة البوصلة تحت السلك تنحرف عند مرور التيار! اجعل التيار '+LRI('0 A')+' أو '+LRI('−6 A')+': عند انقطاع التيار يختفي مجال السلك، وعند عكس التيار تنحرف الإبرة للجهة المعاكسة.'}},
  {label:{en:'Circular field & 1st right-hand rule',ar:'المجال الدائري وقاعدة اليد اليمنى الأولى'},cam:'observer',reset:false,set:{scn:1,I:6,r:1,N:12},play:true,focus:'rhr',
   caption:{en:'Magnetic field lines form closed circles around a straight wire. First right-hand rule: point your right thumb along conventional current I (upward); your fingers curl in the direction of B (counter-clockwise from above).',ar:'تشكّل خطوط المجال دوائر مغلقة حول السلك المستقيم. قاعدة اليد اليمنى الأولى: وجّه إبهامك الأيمن مع التيار الاصطلاحي '+LRI('I')+' (للأعلى)، فتلتف أصابعك في اتجاه '+LRI('B')+' (عكس عقارب الساعة من الأعلى).'}},
  {label:{en:'1, 2 and 3 cm: field falls as 1/r',ar:'عند '+LRI('1')+' و '+LRI('2')+' و '+LRI('3 cm')+': التناقص بنسبة '+LRI('1/r')},cam:'ride',reset:false,set:{scn:1,I:6,r:2,N:12},play:true,focus:'r123',
   caption:{en:'Compare the field at 1 cm, 2 cm and 3 cm from the wire (lab current 6.0 A): B drops from 120 µT to 60 µT (½) and 40 µT (⅓). Magnetic field strength around a straight wire falls off as 1/r.',ar:'قارن المجال عند '+LRI('1 cm')+' و '+LRI('2 cm')+' و '+LRI('3 cm')+' من السلك (تيار المختبر '+LRI('6.0 A')+'): ينخفض '+LRI('B')+' من '+LRI('120 µT')+' إلى '+LRI('60 µT')+' (النصف) ثم '+LRI('40 µT')+' (الثلث). يتناقص المجال بنسبة '+LRI('1/r')+'.'}},
  {label:{en:'A single wire loop',ar:'حلقة سلك مفردة'},cam:'observer',reset:false,set:{scn:2,I:6,r:1,N:12},play:true,focus:'sol',
   caption:{en:'Bend the wire into a loop. All parts of the loop push magnetic field lines the same way through the middle, making one face a North pole and the other a South pole.',ar:'اثنِ السلك على شكل حلقة. تدفع جميع أجزاء الحلقة خطوط المجال في الاتجاه نفسه عبر المركز، فيصبح أحد الوجهين قطبًا شماليًا ('+LRI('N')+') والآخر جنوبيًا ('+LRI('S')+').'}},
  {label:{en:'Solenoid & 2nd right-hand rule',ar:'الملف اللولبي وقاعدة اليد اليمنى الثانية'},cam:'observer',reset:false,set:{scn:3,I:8,r:1,N:16},play:true,focus:'sol',
   caption:{en:'Stack many loops into a solenoid (electromagnet). More turns N or more current I makes the field stronger. Second right-hand rule: curl your right fingers with I around the coils; your thumb points to the N pole.',ar:'رتّب عدة حلقات في ملف لولبي (مغناطيس كهربائي). زيادة اللفات '+LRI('N')+' أو التيار '+LRI('I')+' تقوّي المجال. قاعدة اليد اليمنى الثانية: لفّ أصابع يدك اليمنى مع التيار '+LRI('I')+' فيشير إبهامك إلى القطب الشمالي '+LRI('N')+'.'}}
 ],
 module:WIR
};

/* ======================= TAB 3: FORCE ON A WIRE ======================= */
/* F = ILB (wire perpendicular to B), Third right-hand rule (fingers = B, thumb = I, palm = F),
   dots (⊙ B out of page, +z) and crosses (⊗ B into page, -z).
   Book Example 1: I = 5.0 A, L = 0.10 m, F = 0.20 N -> B = F ÷ (IL) = 0.40 T.
   Book Practice: L = 0.50 m, I = 8.0 A, B = 0.40 T -> F = 1.6 N. */
let forLang='en';
function fWire(P){
 /* +x = right (I > 0), -z = into page (bdir = 0 crosses), +z = out of page (bdir = 1 dots).
    F = I L × B: (+x) × (-z) = +y (UP); (+x) × (+z) = -y (DOWN). */
 const into=P.bdir===0,bz=into?-1:1;
 const Fy=-P.I*P.L*P.B*bz; /* when I>0 and into (bz=-1) -> Fy = +I*L*B (UP) */
 return {F:Math.abs(Fy),Fy,into};
}
const FOR={
 init(){return {t:0,y:0,vy:0}},
 onParam(){},
 step(dt,P,S){
  S.t+=dt;
  const K=fWire(P),target=Math.max(-.55,Math.min(.55,K.Fy*.22));
  const acc=(target-S.y)*36-S.vy*7;
  S.vy+=acc*Math.min(.04,dt);S.y+=S.vy*Math.min(.04,dt);
 },
 readout(S,P,L){
  forLang=L;const A=ar(L),K=fWire(P);
  const dirStr=K.F<1e-4?(A?'لا قوة (0 N)':'0 N (no force)'):K.Fy>0?(A?'للأعلى ↑ (+y)':'Upward ↑'):(A?'للأسفل ↓ (−y)':'Downward ↓');
  return [
   [A?'التيار '+LRI('I'):'Current I',Math.abs(P.I)<.05?'0.0 A':(P.I>0?nf(P.I,1)+' A →':nf(Math.abs(P.I),1)+' A ←')],
   [A?'طول السلك في المجال '+LRI('L'):'Length in field L',nf(P.L,2)+' m'],
   [A?'المجال المغناطيسي '+LRI('B'):'Magnetic field B',nf(P.B,2)+' T '+(K.into?'(⊗)':'(⊙)')],
   [A?'القوة المغناطيسية '+LRI('F = ILB'):'Force F = ILB',nf(K.F,2)+' N'],
   [A?'اتجاه القوة (باطن الكف)':'Force direction (palm)',dirStr],
   [A?'حساب '+LRI('B = F ÷ (IL)'):'Check B = F ÷ (IL)',Math.abs(P.I*P.L)>1e-4?nf(K.F/(Math.abs(P.I)*P.L),2)+' T':'–']
  ];
 },
 badge(S,P,L){
  forLang=L;const K=fWire(P);
  if(K.F<1e-4)return tr(L,'I = 0 A → magnetic force F = 0 N',LRI('I = 0 A')+' ← القوة '+LRI('F = 0 N'));
  const dEn=K.Fy>0?'UP ↑':'DOWN ↓',dAr=K.Fy>0?'للأعلى ↑':'للأسفل ↓';
  return tr(L,`F = ILB = ${nf(K.F,2)} N (${dEn}) · ${K.into?'⊗ into':'⊙ out'}`,LRI(`F = ILB = ${nf(K.F,2)} N`)+' ('+dAr+') · '+(K.into?'⊗ للداخل':'⊙ للخارج'));
 },
 hud(x,V,C,S,P,L,hi){
  forLang=L;const A=ar(L),B=col2(V),K=fWire(P),P1=B[0],P2=B[1],sm1=P1.w<200,sm2=P2.w<200;
  /* Panel 1: 3rd Right-Hand Rule + Dots & Crosses legend */
  panel(x,P1,C,hi==='rhr3',A?'اليد اليمنى الثالثة ⊙ / ⊗':'3rd RHR & ⊙ / ⊗',A);
  x.save();
  if(!sm1){
   /* Draw ⊗ and ⊙ key row */
   x.direction='ltr';
   drawSymB(x,P1.x+20,P1.y+34,8,true,C.a||'#2F6FD0');
   drawSymB(x,P1.x+P1.w*.52,P1.y+34,8,false,C.a||'#2F6FD0');
   x.font='600 10.5px '+(A?'system-ui':'"IBM Plex Mono",monospace');x.fillStyle=C.ink;x.textAlign='left';
   x.fillText(A?'للداخل (×)':'into page',P1.x+33,P1.y+38);
   x.fillText(A?'للخارج (•)':'out of page',P1.x+P1.w*.52+13,P1.y+38);
   const iTxt=Math.abs(P.I)<.05?'0':(P.I>0?(A?'يمينًا →':'right →'):(A?'يسارًا ←':'left ←'));
   const bTxt=K.into?(A?'⊗ داخل الصفحة':'⊗ into page'):(A?'⊙ خارج الصفحة':'⊙ out of page');
   const fTxt=K.F<1e-4?'0 N':(K.Fy>0?(A?'↑ للأعلى':'↑ upward'):(A?'↓ للأسفل':'↓ downward'));
   const rows=[
    [C.brass||'#B8913A',(A?'الإبهام (التيار I): ':'Thumb (current I): ')+iTxt],
    [C.a||'#2F6FD0',(A?'الأصابع (المجال B): ':'Fingers (field B): ')+bTxt],
    [C.hot||'#D9534F',(A?'باطن الكف (القوة F): ':'Palm (force F): ')+fTxt]
   ];
   rows.forEach(([col,t],i)=>{
    x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
    x.fillStyle=col;x.font='700 11px '+(A?'system-ui':'"IBM Plex Mono",monospace');
    x.fillText(t,A?P1.x+P1.w-10:P1.x+10,P1.y+66+i*24);
   });
  }else{
   x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
   const rx=A?P1.x+P1.w-8:P1.x+8;
   x.font='700 9.5px '+(A?'system-ui':'"IBM Plex Mono",monospace');x.fillStyle=C.ink;
   x.fillText(K.into?(A?'⊗ المجال للداخل':'⊗ B into page'):(A?'⊙ المجال للخارج':'⊙ B out of page'),rx,P1.y+34);
   x.fillStyle=C.hot||'#D9534F';x.fillText(LRI('F = '+nf(K.F,2)+' N '+(K.Fy>=0?'↑':'↓')),rx,P1.y+52);
  }
  x.restore();

  /* Panel 2: Force magnitude bar */
  panel(x,P2,C,hi==='filb',A?'مقدار القوة '+LRI('F = ILB'):'Force size F = ILB',A);
  const lx=P2.x+10,wv=P2.w-20,yBar=P2.y+(sm2?24:42),bh=sm2?14:24,fMax=4.0;
  x.save();x.direction='ltr';
  x.fillStyle=alpha2(C.ink,.1);x.fillRect(lx,yBar,wv,bh);
  x.fillStyle=C.hot||'#D9534F';x.fillRect(lx,yBar,Math.min(wv,Math.max(2,(K.F/fMax)*wv)),bh);
  x.fillStyle=C.ink;x.font='700 '+(sm2?9.5:12)+'px "IBM Plex Mono",monospace';
  x.fillText('F = '+nf(K.F,2)+' N',lx,yBar+bh+(sm2?14:22));
  x.restore();

  /* Bottom-left live equation box (shows both F = ILB and B = F / IL for Example 1 & Practice) */
  const Ia=nf(Math.abs(P.I),1),Ls=nf(P.L,2),Bs=nf(P.B,2),Fs=nf(K.F,2);
  const isEx1=Math.abs(Math.abs(P.I)-5)<.05&&Math.abs(P.L-.10)<.005&&Math.abs(P.B-.40)<.005;
  const isPrac=Math.abs(Math.abs(P.I)-8)<.05&&Math.abs(P.L-.50)<.005&&Math.abs(P.B-.40)<.005;
  const rows=V.w>=640?[
   {k:1,t:`F = I × L × B = ${Ia} × ${Ls} × ${Bs} = ${Fs} N`+(isPrac?(A?'  (1.6 N ✓)':'  (Book practice: 1.6 N ✓)'):'')},
   {k:2,t:Math.abs(P.I)>1e-3?`B = F ÷ (I × L) = ${Fs} ÷ (${Ia} × ${Ls}) = ${Bs} T`+(isEx1?(A?'  (Ex. 1 ✓)':'  (Example 1 ✓)'):''):'I = 0 A → F = 0 N'},
   {k:3,ar:A,sm:true,t:A?'القوة عمودية على كلٍّ من السلك والمجال المغناطيسي.':'Force F is perpendicular to both the wire (I) and the field (B).'}
  ]:[
   {k:1,t:`F = ILB = ${Ia}×${Ls}×${Bs} = ${Fs} N`},
   {k:2,t:Math.abs(P.I)>1e-3?`B = F÷(IL) = ${Fs}÷(${Ia}×${Ls}) = ${Bs} T`:'F = 0 N'}
  ];
  eqBox(x,V,C,A?'معادلة القوة والأرقام':'Force equation & live numbers',rows,A,hi==='filb');
 },
 draw2d(x,V,C,S,P){
  const wide=V.w>=640,R=wide?V.w-Math.min(330,V.w*.36)-24:V.w-12,cx=R/2,cy=wide?V.h*.46:V.h*.54;
  const K=fWire(P),ca=C.a||'#2F6FD0',br=C.brass||'#B8913A',hot=C.hot||'#D9534F';
  x.save();x.direction='ltr';
  /* Magnetic field zone (width proportional to L) filled with ⊗ or ⊙ */
  const fw=Math.max(84,Math.min(R-80,90+P.L*340)),fh=146;
  x.fillStyle=alpha2(ca,.09);x.strokeStyle=alpha2(ca,.45);x.lineWidth=1.8;x.setLineDash([6,4]);
  x.strokeRect(cx-fw/2,cy-fh/2,fw,fh);x.fillRect(cx-fw/2,cy-fh/2,fw,fh);x.setLineDash([]);
  const cols=Math.max(3,Math.round(fw/44)),rows=3;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
   const sx=cx-fw/2+fw*(c+.5)/cols,sy=cy-fh/2+fh*(r+.5)/rows;
   drawSymB(x,sx,sy,9,K.into,alpha2(ca,.75));
  }
  x.fillStyle=ca;x.font='700 11px "IBM Plex Mono",monospace';x.textAlign='center';
  x.fillText('L = '+nf(P.L,2)+' m · B = '+nf(P.B,2)+' T '+(K.into?'(⊗)':'(⊙)'),cx,cy-fh/2-8);
  /* Horizontal copper wire deflected by S.y */
  const wy=cy-S.y*56;
  x.strokeStyle=C.muted;x.lineWidth=2;
  x.beginPath();x.moveTo(cx-fw/2,cy-fh/2-18);x.lineTo(cx-fw/2,wy);x.moveTo(cx+fw/2,cy-fh/2-18);x.lineTo(cx+fw/2,wy);x.stroke();
  x.strokeStyle='#c87533';x.lineWidth=8;x.beginPath();x.moveTo(24,wy);x.lineTo(R-24,wy);x.stroke();
  if(Math.abs(P.I)>.05){
   const d=P.I>0?1:-1;
   arrow(x,cx-d*45,wy-14,cx+d*45,wy-14,br,2.8);
   x.fillStyle=br;x.fillText('I = '+nf(Math.abs(P.I),1)+' A',cx,wy-22);
  }
  if(K.F>1e-3){
   const fl=Math.min(75,24+K.F*28)*Math.sign(K.Fy);
   arrow(x,cx,wy,cx,wy-fl,hot,3.5);
   x.fillStyle=hot;x.font='700 12px "IBM Plex Mono",monospace';
   x.fillText('F = '+nf(K.F,2)+' N',cx+48,wy-fl/2);
  }
  x.restore();
 },
 three:null
};
const GFO={};
FOR.three={fov:()=>43,
 build(TH,sc){
  lights(TH,sc);const g=GFO;
  g.floor=new TH.Mesh(new TH.PlaneGeometry(14,10),new TH.MeshStandardMaterial({color:0xe8ecef,roughness:.88}));
  g.floor.rotation.x=-Math.PI/2;g.floor.position.y=-1.55;sc.add(g.floor);
  /* Front & back translucent pole faces so ⊗ (into page, -z) and ⊙ (out of page, +z) match 3D 100% */
  const mkPole=(col)=>new TH.Mesh(new TH.BoxGeometry(1,.95,.22),new TH.MeshStandardMaterial({color:col,transparent:true,opacity:.32,roughness:.35}));
  g.pFront=mkPole(0xdc2626);g.pFront.position.z=1.05;
  g.pBack=mkPole(0x2563eb);g.pBack.position.z=-1.05;
  sc.add(g.pFront,g.pBack);
  g.lFront=label3(TH,'N','#dc2626',.32);g.lBack=label3(TH,'S','#2563eb',.32);
  sc.add(g.lFront,g.lBack);
  /* 9 B-field arrows crossing between front & back poles */
  g.bArrs=[];
  [-1,0,1].forEach(ix=>[-.28,.28].forEach(iy=>{
   const a=new TH.ArrowHelper(new TH.Vector3(0,0,-1),new TH.Vector3(ix*.5,iy,.8),1.6,0x2563eb,.20,.14);
   sc.add(a);g.bArrs.push({a,ix,iy});
  }));
  /* Hanging copper wire + support frame + hanging leads */
  const frameM=new TH.MeshStandardMaterial({color:0x475569,metalness:.5,roughness:.4});
  const topBar=new TH.Mesh(new TH.CylinderGeometry(.045,.045,5.4,12),frameM);topBar.rotation.z=Math.PI/2;topBar.position.y=1.35;sc.add(topBar);
  [-2.6,2.6].forEach(x=>{const p=new TH.Mesh(new TH.CylinderGeometry(.06,.07,2.9,12),frameM);p.position.set(x,-.1,0);sc.add(p)});
  g.wire=new TH.Mesh(new TH.CylinderGeometry(.065,.065,4.8,18),new TH.MeshStandardMaterial({color:0xc87533,metalness:.7,roughness:.25}));
  g.wire.rotation.z=Math.PI/2;sc.add(g.wire);
  /* Highlight sleeve showing active length L inside field */
  g.activeL=new TH.Mesh(new TH.CylinderGeometry(.082,.082,1,18),new TH.MeshStandardMaterial({color:0xf59e0b,metalness:.4,roughness:.3}));
  g.activeL.rotation.z=Math.PI/2;sc.add(g.activeL);
  g.leads=[-1.9,1.9].map(x=>{const l=dashLine(TH,0x94a3b8,2);sc.add(l);return {l,x}});
  /* Vector arrows: I (amber) and F (coral/red) + labels */
  g.aI=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1.2,0xe07b00,.26,.18);
  g.aF=new TH.ArrowHelper(new TH.Vector3(0,1,0),new TH.Vector3(),1.2,0xd9534f,.30,.22);
  g.lblF=label3(TH,'F = 0.20 N','#d9534f',.36);g.lblL=label3(TH,'L = 0.10 m','#b45309',.30);
  sc.add(g.aI,g.aF,g.lblF,g.lblL);
 },
 update(TH,S,P,C,hi){
  const g=GFO,K=fWire(P),dark=C.dark,bg=dark?'rgba(15,24,34,.86)':'rgba(255,255,255,.90)';
  g.floor.material.color.set(dark?'#162028':'#eaeef2');
  const wField=Math.max(.75,1.0+P.L*3.6);
  g.pFront.scale.x=g.pBack.scale.x=wField;
  g.pFront.material.color.setHex(K.into?0xdc2626:0x2563eb);
  g.pBack.material.color.setHex(K.into?0x2563eb:0xdc2626);
  const arF=forLang==='ar';
  relabel(g.lFront,K.into?(arF?'N (⊗ للداخل)':'N (⊗ into)'):(arF?'S (⊙ للخارج)':'S (⊙ out)'),K.into?'#dc2626':'#2563eb',bg);g.lFront.position.set(-wField/2-.42,.38,1.05);
  relabel(g.lBack,K.into?'S':'N',K.into?'#2563eb':'#dc2626',bg);g.lBack.position.set(-wField/2-.32,.38,-1.05);
  g.bArrs.forEach(({a,ix,iy})=>{
   const px=ix*wField*.33;
   setArrow(TH,a,px,iy,K.into?.78:-.78,0,0,1.56,K.into?-1:1);
  });
  const wy=S.y;
  g.wire.position.y=wy;
  g.activeL.position.y=wy;g.activeL.scale.y=wField;
  g.activeL.material.emissive.setHex(hi==='filb'?0x332200:0);
  g.leads.forEach(({l,x})=>setLine(l,[[x,1.35,0],[x,wy,0]]));
  if(Math.abs(P.I)>.05){
   const d=P.I>0?1:-1;
   setArrow(TH,g.aI,-d*.7,wy+.18,.18,d,0,1.4,0);
  }else g.aI.visible=false;
  if(K.F>1e-3){
   const fl=Math.min(1.5,.45+K.F*.45),fd=K.Fy>0?1:-1;
   setArrow(TH,g.aF,0,wy,0,0,fd,fl,0);
   relabel(g.lblF,'F = '+nf(K.F,2)+' N',dark?'#ff8a80':'#c0392b',bg);
   g.lblF.position.set(.85,wy+fd*(fl*.65+.15),.2);g.lblF.visible=true;
  }else{g.aF.visible=g.lblF.visible=false}
  relabel(g.lblL,'L = '+nf(P.L,2)+' m',dark?'#fbbf24':'#b45309',bg);
  g.lblL.position.set(0,wy-.34,.35);
 },
 observer(){return clear({pos:[.4,1.3,6.2],look:[0,0,0]},.7)},
 zoom(){return clear({pos:[1.6,.8,3.6],look:[0,0,0]},.55)},
 ride(){return clear({pos:[3.8,1.1,.4],look:[0,0,0]},.55)}
};
const FOR_SPEC={id:'force',lang:'en',cam:'observer',title:{en:'Force on a wire',ar:'القوة على سلك'},
 ui:{en:{ride:'Side view'},ar:{ride:'منظر جانبي'}},
 alt:{en:'A current-carrying wire in a magnetic field feels a force F = ILB given by the third right-hand rule, with dots and crosses notation.',ar:'سلك يمر به تيار داخل مجال مغناطيسي يتأثر بقوة F = ILB وفق قاعدة اليد اليمنى الثالثة مع رموز النقاط والإشارات.'},
 params:[
  {id:'I',hero:true,label:{en:'Current I (+ right, − left)',ar:'التيار '+LRI('I')+' (+ يمين، − يسار)'},min:-10,max:10,step:.5,value:5.0,fmt:v=>sgn(+v,1)+' A'},
  {id:'L',label:{en:'Wire length in field L',ar:'طول السلك في المجال '+LRI('L')},min:.05,max:.80,step:.05,value:.10,fmt:v=>(+v).toFixed(2)+' m'},
  {id:'B',label:{en:'Magnetic field B',ar:'المجال المغناطيسي '+LRI('B')},min:.05,max:1.20,step:.05,value:.40,fmt:v=>(+v).toFixed(2)+' T'},
  {id:'bdir',label:{en:'Field B direction',ar:'اتجاه المجال '+LRI('B')},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'⊙ نقاط (خارج الصفحة)':'⊙ Dots (out of page)'):(L==='ar'?'⊗ إشارات × (داخل الصفحة)':'⊗ Crosses (into page)')}
 ],
 elements:[
  {id:'filb',label:{en:'F = ILB',ar:LRI('F = ILB')},note:{en:'When the wire is at 90° to the magnetic field, F = I × L × B, and B = F ÷ (I × L).',ar:'عندما يكون السلك عموديًا على المجال المغناطيسي: '+LRI('F = I × L × B')+' ومنها '+LRI('B = F ÷ (I × L)')+'.'}},
  {id:'rhr3',label:{en:'3rd right-hand rule & ⊙/⊗',ar:'اليد اليمنى الثالثة و ⊙/⊗'},note:{en:'Flat right hand: fingers = B (⊗ into page, ⊙ out of page), thumb = conventional current I, palm pushes in the direction of force F.',ar:'اليد اليمنى مبسوطة: الأصابع = '+LRI('B')+' (⊗ للداخل، ⊙ للخارج)، والإبهام = التيار '+LRI('I')+'، وباطن الكف يدفع باتجاه القوة '+LRI('F')+'.'}}
 ],
 beats:[
  {label:{en:'Example 1: find B = F ÷ (IL)',ar:'المثال 1: حساب '+LRI('B = F ÷ (IL)')},cam:'observer',reset:true,set:{I:5.0,L:.10,B:.40,bdir:0},play:true,focus:'filb',
   caption:{en:'Book Example 1: a wire carrying I = 5.0 A has L = 0.10 m inside a perpendicular magnetic field and feels a force F = 0.20 N. Rearranging F = ILB gives B = F ÷ (IL) = 0.20 ÷ (5.0 × 0.10) = 0.40 T.',ar:'المثال 1 في الكتاب: سلك يحمل تيارًا '+LRI('I = 5.0 A')+' وطوله داخل المجال العمودي '+LRI('L = 0.10 m')+' يتأثر بقوة '+LRI('F = 0.20 N')+'. من '+LRI('F = ILB')+' نجد '+LRI('B = F ÷ (IL) = 0.20 ÷ (5.0 × 0.10) = 0.40 T')+'.'}},
  {label:{en:'Book practice: find F = ILB',ar:'مسألة تدريبية: حساب '+LRI('F = ILB')},cam:'observer',reset:false,set:{I:8.0,L:.50,B:.40,bdir:0},play:true,focus:'filb',
   caption:{en:'Book practice: a 0.50 m wire carries 8.0 A in a 0.40 T field (⊗ into the page). Force F = ILB = 8.0 × 0.50 × 0.40 = 1.6 N! By the third right-hand rule (thumb right, fingers into page), the palm pushes upward.',ar:'مسألة الكتاب: سلك طوله '+LRI('0.50 m')+' يحمل تيارًا '+LRI('8.0 A')+' في مجال '+LRI('0.40 T')+' (⊗ داخل الصفحة). القوة '+LRI('F = ILB = 8.0 × 0.50 × 0.40 = 1.6 N')+'! وبقاعدة اليد اليمنى الثالثة يتجه الدفع للأعلى.'}},
  {label:{en:'Dots (⊙) vs crosses (⊗)',ar:'النقاط (⊙) والإشارات (⊗)'},cam:'observer',reset:false,set:{I:8.0,L:.50,B:.40,bdir:1},play:true,focus:'rhr3',
   caption:{en:'Crosses (⊗) mean B goes into the page like arrow feathers; dots (⊙) mean B comes out toward you like an arrow tip. Flipping B to dots (⊙) makes your right fingers point out of the page, so your palm now pushes the wire downward!',ar:'الإشارات (⊗) تعني أن '+LRI('B')+' يتجه داخل الصفحة، والنقاط (⊙) تعني أنه يخرج نحوك. عند قلب المجال إلى نقاط (⊙) تتجه أصابعك خارج الصفحة فيدفع باطن الكف السلك للأسفل!'}},
  {label:{en:'Reverse the current',ar:'اعكس اتجاه التيار'},cam:'observer',reset:false,set:{I:-8.0,L:.50,B:.40,bdir:1},play:true,focus:'rhr3',
   caption:{en:'Reverse the current to −8.0 A (left) while keeping B out of the page (⊙). Your thumb flips left, so the magnetic force flips back upward! Reversing either I or B reverses F.',ar:'اعكس التيار إلى '+LRI('−8.0 A')+' (يسارًا) مع بقاء '+LRI('B')+' خارج الصفحة (⊙). ينعكس الإبهام يسارًا فتعود القوة المغناطيسية للأعلى! عكس '+LRI('I')+' أو '+LRI('B')+' يعكس اتجاه '+LRI('F')+'.'}}
 ],
 module:FOR
};

/* ======================= TAB 4: MOTOR ======================= */
/* Simple DC motor: rectangular armature coil between N (left) and S (right) poles (B points right, +x).
   Split-ring commutator swaps brush contact at θ = 90° and 270°, reversing current in Side A and Side B
   every half turn so whichever wire is on the left always carries current out (+z, ⊙) -> F UP,
   and whichever wire is on the right always carries current in (-z, ⊗) -> F DOWN -> steady clockwise spin! */
let motLang='en';
function mAt(angDeg,P){
 const th=((angDeg%360)+360)%360,rad=th*Math.PI/180;
 /* Side A starts on left (-r, 0) at θ = 0 and rotates clockwise: xA = -cos(θ), yA = +sin(θ) */
 const c=Math.cos(rad),s=Math.sin(rad);
 const inGap=Math.abs(c)<.09; /* brushes cross the split-ring insulating gap near 90° and 270° */
 /* When c > 0 (θ in [0..85) U (275..360]): Side A is on left (+z out, F up), Side B on right (-z in, F down).
    When c < 0 (θ in (95..265)): Split-ring swapped brushes! Side A is on right (-z in, F down), Side B on left (+z out, F up). */
 const polA=inGap?0:(c>0?1:-1); /* +1 = current out (+z, F up), -1 = current in (-z, F down) */
 const Lside=.16,Wcoil=.12,Fside=inGap?0:P.I*Lside*P.B;
 const tau=Fside*Wcoil*Math.abs(c); /* always >= 0 (clockwise!) */
 return {th,rad,c,s,inGap,polA,Fside,tau,swapped:c<0};
}
const MOT={
 init(P){return {t:0,ang:P.ang||0,manual:false}},
 onParam(id,v,S){if(id==='ang'){S.ang=v;S.manual=true}},
 sync(S,P,set){
  if(S.manual){S.manual=false;return}
  const deg=Math.round(S.ang)%360;
  if(Math.abs(P.ang-deg)>=2)set('ang',deg);
 },
 step(dt,P,S){
  S.t+=dt;
  const wDeg=110*P.slow*(0.55+0.45*(P.I*P.B)/2.0);
  S.ang=(S.ang+wDeg*dt)%360;
 },
 readout(S,P,L){
  motLang=L;const A=ar(L),q=mAt(S.ang,P);
  const stA=q.inGap?(A?'فجوة العاكس (0 A)':'At split gap (0 A)'):q.polA>0?(A?'تيار للخارج ⊙ ← قوة للأعلى ↑':'Current ⊙ → Force UP ↑'):(A?'تيار للداخل ⊗ ← قوة للأسفل ↓':'Current ⊗ → Force DOWN ↓');
  const stB=q.inGap?(A?'فجوة العاكس (0 A)':'At split gap (0 A)'):q.polA<0?(A?'تيار للخارج ⊙ ← قوة للأعلى ↑':'Current ⊙ → Force UP ↑'):(A?'تيار للداخل ⊗ ← قوة للأسفل ↓':'Current ⊗ → Force DOWN ↓');
  return [
   [A?'زاوية الملف '+LRI('θ'):'Coil angle θ',nf(q.th,0)+'°'],
   [A?'الضلع البرتقالي '+LRI('A'):'Orange side A',stA],
   [A?'الضلع التركوازي '+LRI('B'):'Teal side B',stB],
   [A?'قوة كل ضلع':'Force on each side',nf(q.Fside,2)+' N'],
   [A?'عزم الدوران (مع الساعة)':'Turning torque (CW)',nf(q.tau,3)+' N·m'],
   [A?'حالة العاكس المشقوق':'Split-ring state',q.inGap?(A?'فجوة عازلة (يكمل بالقصور)':'Gap (coasts by inertia)'):q.swapped?(A?'عكس التيار (نصف الدورة 2)':'Reversed! (2nd half-turn)'):(A?'نصف الدورة الأول':'1st half-turn')]
  ];
 },
 badge(S,P,L){
  motLang=L;const q=mAt(S.ang,P);
  if(q.inGap)return tr(L,`θ = ${nf(q.th,0)}° · Commutator gap: coasts past 90°`,LRI(`θ = ${nf(q.th,0)}°`)+' · فجوة العاكس: يكمل بالقصور الذاتي');
  if(q.swapped)return tr(L,`θ = ${nf(q.th,0)}° · Current reversed! Still spins CW`,LRI(`θ = ${nf(q.th,0)}°`)+' · انعكس التيار! يستمر الدوران');
  return tr(L,`θ = ${nf(q.th,0)}° · Left UP ↑, right DOWN ↓ → spins CW`,LRI(`θ = ${nf(q.th,0)}°`)+' · الأيسر ↑ والأيمن ↓ ← دوران مع الساعة');
 },
 hud(x,V,C,S,P,L,hi){
  motLang=L;const A=ar(L),B=col2(V),q=mAt(S.ang,P),P1=B[0],P2=B[1],sm1=P1.w<200,sm2=P2.w<200;
  /* Panel 1: Split-ring commutator close-up diagram */
  panel(x,P1,C,hi==='comm',A?'العاكس المشقوق':'Split-ring commutator',A);
  const cx=P1.x+P1.w*(sm1?.5:.27),cy=P1.y+P1.h*.58,rr=Math.min(P1.h*.25,sm1?19:31);
  x.save();x.direction='ltr';
  /* Stationary brushes left (+) and right (-) */
  x.fillStyle='#334155';x.fillRect(cx-rr-10,cy-7,8,14);x.fillRect(cx+rr+2,cy-7,8,14);
  if(!sm1){
   x.font='700 10.5px "IBM Plex Mono",monospace';
   x.fillStyle='#dc2626';x.textAlign='right';x.fillText('+⊙',cx-rr-12,cy+4);
   x.fillStyle='#2563eb';x.textAlign='left';x.fillText('−⊗',cx+rr+12,cy+4);
  }
  /* Two rotating copper half-rings (A = orange, B = teal) */
  x.lineWidth=sm1?5:6;
  const drawHalf=(angCenter,col)=>{
   x.strokeStyle=col;x.beginPath();x.arc(cx,cy,rr,angCenter-1.36,angCenter+1.36);x.stroke();
  };
  /* At θ=0, Side A is on left (angle π in screen coords where +y is down) */
  drawHalf(Math.PI+q.rad,'#e07b00');
  drawHalf(q.rad,'#0e8c8c');
  if(!sm1){
   const tx=P1.x+P1.w*.50;
   x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
   const rx=A?P1.x+P1.w-10:tx;
   x.font='700 10.5px '+(A?'system-ui':'"IBM Plex Mono",monospace');
   x.fillStyle=q.inGap?C.muted:(q.swapped?'#0e8c8c':'#e07b00');
   x.fillText(q.inGap?(A?'عند الشق العازل':'At insulating split'):q.swapped?(A?'الضلع B على الفرشاة +':'Side B on + brush'):(A?'الضلع A على الفرشاة +':'Side A on + brush'),rx,P1.y+46);
   x.fillStyle=C.ink;x.font='600 10px '+(A?'system-ui':'"IBM Plex Mono",monospace');
   x.fillText(A?'يعكس التيار كل نصف دورة':'Reverses I every 180°',rx,P1.y+68);
   x.fillText(A?'ليستمر الدوران باتجاه واحد':'so spin stays one way',rx,P1.y+86);
  }
  x.restore();

  /* Panel 2: Torque vs angle graph (0..360°, rectified |cos θ| curve!) */
  panel(x,P2,C,hi==='coil',A?'العزم خلال دورة كاملة':'Clockwise torque (360°)',A);
  const gx=P2.x+(sm2?16:34),gy=P2.y+(sm2?22:28),gw=P2.w-(sm2?26:48),gh=P2.h-(sm2?34:46);
  x.save();x.direction='ltr';
  x.strokeStyle=alpha2(C.ink,.4);x.lineWidth=1;
  x.beginPath();x.moveTo(gx,gy);x.lineTo(gx,gy+gh);x.lineTo(gx+gw,gy+gh);x.stroke();
  x.strokeStyle=C.ok||'#1E8A55';x.lineWidth=2.4;x.beginPath();
  for(let d=0;d<=360;d+=6){
   const c=Math.abs(Math.cos(d*Math.PI/180)),val=c<.09?0:c;
   const px=gx+(d/360)*gw,py=gy+gh-val*(gh-6);
   d===0?x.moveTo(px,py):x.lineTo(px,py);
  }
  x.stroke();
  const curVal=q.inGap?0:Math.abs(q.c),dx=gx+(q.th/360)*gw,dy=gy+gh-curVal*(gh-6);
  x.fillStyle=C.hot||'#D9534F';x.beginPath();x.arc(dx,dy,4.5,0,TAU);x.fill();
  if(!sm2){
   x.fillStyle=C.muted;x.font='600 9.5px "IBM Plex Mono",monospace';x.textAlign='center';
   [0,90,180,270,360].forEach(d=>x.fillText(d+'°',gx+(d/360)*gw,gy+gh+12));
  }
  x.restore();
 },
 draw2d(x,V,C,S,P){
  const wide=V.w>=640,R=wide?V.w-Math.min(330,V.w*.36)-24:V.w-12,cx=R/2,cy=wide?V.h*.50:V.h*.58;
  const q=mAt(S.ang,P),arm=Math.min(86,R*.20),ca=C.a||'#2F6FD0',hot=C.hot||'#D9534F';
  x.save();x.direction='ltr';
  /* N pole left, S pole right */
  const pw=46,ph=130;
  x.fillStyle='#dc2626';x.fillRect(cx-arm-78,cy-ph/2,pw,ph);
  x.fillStyle='#2563eb';x.fillRect(cx+arm+32,cy-ph/2,pw,ph);
  x.fillStyle='#fff';x.font='700 18px "IBM Plex Mono",monospace';x.textAlign='center';x.textBaseline='middle';
  x.fillText('N',cx-arm-55,cy);x.fillText('S',cx+arm+55,cy);
  /* Field lines N -> S */
  [-40,0,40].forEach(dy=>arrow(x,cx-arm-26,cy+dy,cx+arm+26,cy+dy,alpha2(ca,.45),1.8));
  /* Rotating armature cross-bar + Side A & Side B wires */
  const xA=cx-arm*q.c,yA=cy-arm*q.s,xB=cx+arm*q.c,yB=cy+arm*q.s;
  x.strokeStyle='#c87533';x.lineWidth=5;x.beginPath();x.moveTo(xA,yA);x.lineTo(xB,yB);x.stroke();
  /* Side A (orange) & Side B (teal) circles with ⊙ / ⊗ */
  [[xA,yA,'#e07b00',q.polA,'A'],[xB,yB,'#0e8c8c',-q.polA,'B']].forEach(([px,py,col,pol,tag])=>{
   x.fillStyle=C.surface||'#fff';x.beginPath();x.arc(px,py,13,0,TAU);x.fill();
   if(pol!==0)drawSymB(x,px,py,12,pol<0,col);
   else{x.strokeStyle=col;x.lineWidth=2;x.beginPath();x.arc(px,py,12,0,TAU);x.stroke()}
   x.fillStyle=col;x.font='700 11px "IBM Plex Mono",monospace';x.fillText(tag,px+(px<cx?-22:22),py);
   if(pol!==0){
    const fl=Math.min(62,24+q.Fside*70)*pol;
    arrow(x,px,py,px,py-fl,hot,3.2);
   }
  });
  x.restore();
 },
 three:null
};
const GM={};
MOT.three={fov:()=>43,
 build(TH,sc){
  lights(TH,sc);const g=GM;
  g.base=new TH.Mesh(new TH.BoxGeometry(6.6,.22,4.6),new TH.MeshStandardMaterial({color:0xdbe2e8,roughness:.85}));
  g.base.position.y=-1.45;sc.add(g.base);
  /* Left N pole (red) and Right S pole (blue) */
  const nPole=new TH.Mesh(new TH.BoxGeometry(.85,1.8,2.2),new TH.MeshStandardMaterial({color:0xd63b30,roughness:.4}));
  nPole.position.set(-2.15,0,-.1);sc.add(nPole);
  const sPole=new TH.Mesh(new TH.BoxGeometry(.85,1.8,2.2),new TH.MeshStandardMaterial({color:0x2563eb,roughness:.4}));
  sPole.position.set(2.15,0,-.1);sc.add(sPole);
  const lN=label3(TH,'N','#ffffff',.42);lN.position.set(-2.15,.48,1.06);sc.add(lN);
  const lS=label3(TH,'S','#ffffff',.42);lS.position.set(2.15,.48,1.06);sc.add(lS);
  /* Uniform B arrows from N to S */
  [-.55,0,.55].forEach(z=>{
   const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(-1.55,0,z-.1),3.1,0x3b82f6,.22,.14);
   a.line.material.transparent=true;a.line.material.opacity=.38;a.cone.material.transparent=true;a.cone.material.opacity=.38;
   sc.add(a);
  });
  /* Rotating armature + split-ring commutator group */
  g.rotor=new TH.Group();
  const shaft=new TH.Mesh(new TH.CylinderGeometry(.045,.045,3.4,14),new TH.MeshStandardMaterial({color:0x94a3b8,metalness:.7,roughness:.3}));
  shaft.rotation.x=Math.PI/2;shaft.position.z=.15;g.rotor.add(shaft);
  const copM=new TH.MeshStandardMaterial({color:0xc87533,metalness:.65,roughness:.28});
  const mA=new TH.MeshStandardMaterial({color:0xe07b00,roughness:.35,metalness:.25});
  const mB=new TH.MeshStandardMaterial({color:0x0e8c8c,roughness:.35,metalness:.25});
  /* Side A at x = -1.05, Side B at x = +1.05, z from -1.05 to +0.85 */
  const sideA=new TH.Mesh(new TH.CylinderGeometry(.085,.085,1.9,16),mA);sideA.rotation.x=Math.PI/2;sideA.position.set(-1.05,0,-.1);g.rotor.add(sideA);
  const sideB=new TH.Mesh(new TH.CylinderGeometry(.085,.085,1.9,16),mB);sideB.rotation.x=Math.PI/2;sideB.position.set(1.05,0,-.1);g.rotor.add(sideB);
  const backBar=new TH.Mesh(new TH.CylinderGeometry(.065,.065,2.1,14),copM);backBar.rotation.z=Math.PI/2;backBar.position.set(0,0,-1.05);g.rotor.add(backBar);
  [-1,1].forEach(sd=>{
   const frontArm=new TH.Mesh(new TH.CylinderGeometry(.06,.06,.74,12),sd<0?mA:mB);
   frontArm.rotation.z=Math.PI/2;frontArm.position.set(sd*.68,0,.85);g.rotor.add(frontArm);
   const lead=new TH.Mesh(new TH.CylinderGeometry(.05,.05,.52,12),sd<0?mA:mB);
   lead.rotation.x=Math.PI/2;lead.position.set(sd*.31,0,1.10);g.rotor.add(lead);
  });
  /* Split-ring commutator at z = 1.34: two open half-cylinders with clear insulating gaps at top & bottom! */
  const hGeoA=new TH.CylinderGeometry(.32,.32,.36,24,1,true,Math.PI*.08,Math.PI*.84);
  /* Rotate so halfA sits on -x side (centering around angle -π/2 in Three cylinder coords where θ=0 is +z, θ=π/2 is +x) */
  const ringA=new TH.Mesh(hGeoA,mA);ringA.rotation.x=Math.PI/2;ringA.rotation.y=-Math.PI;ringA.position.z=1.34;
  /* Better: build each half-ring explicitly with Torus/extruded arc in xy plane so angle alignment is 100% exact! */
  g.commGrp=new TH.Group();g.commGrp.position.z=1.34;
  const mkArc=(startAng,mat)=>{
   const pts=[];for(let i=0;i<=20;i++){const a=startAng+(i/20)*Math.PI*.84;pts.push(new TH.Vector3(.33*Math.cos(a),.33*Math.sin(a),0))}
   return new TH.Mesh(new TH.TubeGeometry(new TH.CatmullRomCurve3(pts),20,.075,10,false),mat);
  };
  /* Side A is at (-1.05, 0) -> angle π; arc spans π - 0.42π to π + 0.42π */
  g.halfA=mkArc(Math.PI-.42*Math.PI,mA);
  g.halfB=mkArc(-.42*Math.PI,mB);
  g.commGrp.add(g.halfA,g.halfB);
  const hub=new TH.Mesh(new TH.CylinderGeometry(.23,.23,.34,20),new TH.MeshStandardMaterial({color:0x1e293b,roughness:.8}));
  hub.rotation.x=Math.PI/2;g.commGrp.add(hub);
  g.rotor.add(g.commGrp);
  g.rotor.userData={mA,mB};
  sc.add(g.rotor);

  /* Stationary carbon brushes at (-0.42, 0, 1.34) and (+0.42, 0, 1.34) + DC leads */
  const brM=new TH.MeshStandardMaterial({color:0x1f2937,roughness:.7});
  [-1,1].forEach(sd=>{
   const br=new TH.Mesh(new TH.BoxGeometry(.22,.18,.34),brM);br.position.set(sd*.47,0,1.34);sc.add(br);
   const wire=new TH.Mesh(new TH.CylinderGeometry(.03,.03,.9,10),new TH.MeshStandardMaterial({color:sd<0?0xdc2626:0x2563eb}));
   wire.position.set(sd*.56,-.52,1.34);sc.add(wire);
  });
  const bat=new TH.Mesh(new TH.BoxGeometry(1.24,.38,.36),new TH.MeshStandardMaterial({color:0x334155,roughness:.5}));
  bat.position.set(0,-1.02,1.34);sc.add(bat);
  /* Sculta motor parts: curved pole pieces on steel feet, brushes in brass holders, two cells in a tray. */
  const rotor=g.rotor,plainM=[nPole,sPole,bat];
  sc.children.forEach(m=>{if(m.isMesh&&m.material===brM)plainM.push(m)});
  ModelKit.mount(TH,'dc-motor',()=>!!rotor.parent,parts=>{
   sc.add(parts.north,parts.south,parts.mounts,parts.bolts,parts.bearing,parts.brushes,parts.holders,parts.tray,parts.cells,parts.bands,parts.nubs);
   plainM.forEach(m=>m.visible=false);
   batLbl.position.z=1.72; // In front of the round cells.
  });
  const batLbl=label3(TH,'+  DC  −','#fbbf24',.26);batLbl.position.set(0,-1.02,1.56);sc.add(batLbl);

  /* World-space force arrows & current arrows on Side A and Side B */
  g.fA=new TH.ArrowHelper(new TH.Vector3(0,1,0),new TH.Vector3(),1,0xd9534f,.26,.18);
  g.fB=new TH.ArrowHelper(new TH.Vector3(0,-1,0),new TH.Vector3(),1,0xd9534f,.26,.18);
  g.iA=new TH.ArrowHelper(new TH.Vector3(0,0,1),new TH.Vector3(),.8,0xfbbf24,.20,.14);
  g.iB=new TH.ArrowHelper(new TH.Vector3(0,0,-1),new TH.Vector3(),.8,0xfbbf24,.20,.14);
  g.lblA=label3(TH,'A','#e07b00',.30);g.lblB=label3(TH,'B','#0e8c8c',.30);
  sc.add(g.fA,g.fB,g.iA,g.iB,g.lblA,g.lblB);
 },
 update(TH,S,P,C,hi){
  const g=GM,q=mAt(S.ang,P),dark=C.dark,bg=dark?'rgba(15,24,34,.85)':'rgba(255,255,255,.9)';
  g.base.material.color.set(dark?'#18232c':'#dbe2e8');
  /* Clockwise rotation around +z means rotation.z = -q.rad */
  g.rotor.rotation.z=-q.rad;
  g.rotor.userData.mA.emissive.setHex(hi==='coil'||hi==='comm'?0x221100:0);
  g.rotor.userData.mB.emissive.setHex(hi==='coil'||hi==='comm'?0x002222:0);
  const xA=-1.05*q.c,yA=1.05*q.s,xB=1.05*q.c,yB=-1.05*q.s;
  relabel(g.lblA,'A','#e07b00',bg);g.lblA.position.set(xA*1.22,yA*1.22+.18,-.1);
  relabel(g.lblB,'B','#0e8c8c',bg);g.lblB.position.set(xB*1.22,yB*1.22+.18,-.1);
  if(!q.inGap){
   const fl=Math.min(1.25,.42+q.Fside*1.5);
   setArrow(TH,g.fA,xA,yA,-.1,0,q.polA,fl,0);
   setArrow(TH,g.fB,xB,yB,-.1,0,-q.polA,fl,0);
   setArrow(TH,g.iA,xA,yA+.12,-.45,0,0,.85,q.polA);
   setArrow(TH,g.iB,xB,yB+.12,.35,0,0,.85,-q.polA);
  }else{g.fA.visible=g.fB.visible=g.iA.visible=g.iB.visible=false}
 },
 observer(){return clear({pos:[1.6,1.6,5.8],look:[0,-.15,.2]},.7)},
 zoom(){return clear({pos:[.6,.4,3.5],look:[0,-.1,1.25]},.55)},
 ride(){return clear({pos:[0,.2,5.4],look:[0,-.1,0]},.65)}
};
const MOT_SPEC={id:'motor',lang:'en',cam:'observer',title:{en:'Motor',ar:'المحرك الكهربائي'},
 ui:{en:{zoom:'Commutator',ride:'Front view'},ar:{zoom:'العاكس المشقوق',ride:'منظر أمامي'}},
 alt:{en:'A simple DC motor with a rectangular armature coil between N and S poles and a split-ring commutator that reverses current every half turn.',ar:'محرك تيار مستمر بسيط يتكون من ملف مستطيل بين قطبي N و S وعاكس مشقوق يعكس التيار كل نصف دورة.'},
 params:[
  {id:'ang',hero:true,label:{en:'Step through turn θ',ar:'خطوة زاوية الدوران '+LRI('θ')},min:0,max:360,step:5,value:0,fmt:v=>v+'°'},
  {id:'I',label:{en:'Coil current I',ar:'تيار الملف '+LRI('I')},min:1,max:10,step:.5,value:4.0,fmt:v=>(+v).toFixed(1)+' A'},
  {id:'B',label:{en:'Magnet field B',ar:'مجال المغناطيس '+LRI('B')},min:.20,max:1.00,step:.05,value:.50,fmt:v=>(+v).toFixed(2)+' T'},
  {id:'slow',label:{en:'Spin speed',ar:'سرعة الدوران'},min:.05,max:1.0,step:.05,value:.25,fmt:v=>'× '+(+v).toFixed(2)}
 ],
 elements:[
  {id:'coil',label:{en:'Armature coil',ar:'ملف المحرك'},note:{en:'Current flows in opposite directions along the two sides (A and B), so one side is pushed UP and the other DOWN — creating a turning effect.',ar:'يمر التيار في اتجاهين متعاكسين في ضلعي الملف ('+LRI('A')+' و '+LRI('B')+')، فيُدفع أحدهما للأعلى والآخر للأسفل ليتولد عزم دوران.'}},
  {id:'comm',label:{en:'Split-ring commutator',ar:'العاكس المشقوق'},note:{en:'Two copper half-rings touch stationary carbon brushes. Every half turn (at 90° and 270°) they swap brushes and reverse the coil current so it keeps spinning one way.',ar:'نصفا حلقة نحاسية يلامسان فرشتين ثابتتين. عند كل نصف دورة ('+LRI('90°')+' و '+LRI('270°')+') يتبادلان الملامسة فينعكس تيار الملف ليستمر الدوران في اتجاه واحد.'}}
 ],
 beats:[
  {label:{en:'1. Flat coil (0°): maximum torque',ar:'1. الملف أفقي ('+LRI('0°')+'): أكبر عزم دوران'},cam:'observer',reset:true,set:{ang:0,I:4.0,B:.50,slow:.25},play:false,focus:'coil',
   caption:{en:'Paused at 0°: magnetic field B points from N (left) to S (right). Current comes out (⊙) along orange Side A on the left → force UP ↑, and goes in (⊗) along teal Side B on the right → force DOWN ↓. Together they turn the coil clockwise!',ar:'متوقف عند '+LRI('0°')+': يتجه المجال '+LRI('B')+' من '+LRI('N')+' إلى '+LRI('S')+'. يخرج التيار (⊙) في الضلع البرتقالي '+LRI('A')+' يسارًا فتكون القوة للأعلى ↑، ويدخل (⊗) في الضلع '+LRI('B')+' يمينًا فتكون القوة للأسفل ↓، فيدور الملف مع عقارب الساعة!'}},
  {label:{en:'2. Vertical gap (90°): split at brushes',ar:'2. الوضع الرأسي ('+LRI('90°')+'): الفجوة عند الفرشتين'},cam:'zoom',reset:false,set:{ang:90,I:4.0,B:.50,slow:.25},play:false,focus:'comm',
   caption:{en:'At 90°, the coil is vertical and the insulating splits in the commutator pass the carbon brushes. Current briefly drops to 0 A, and the coil’s rotational inertia carries it smoothly past vertical.',ar:'عند '+LRI('90°')+' يصبح الملف رأسيًا وتمر الفجوتان العازلتان للعاكس المشقوق أمام الفرشتين. ينقطع التيار لحظيًا ويكمل الملف عبوره بفضل قصوره الذاتي الدوراني.'}},
  {label:{en:'3. Past half-turn (125°): current reversed!',ar:'3. بعد نصف الدورة ('+LRI('125°')+'): انعكس التيار!'},cam:'observer',reset:false,set:{ang:125,I:4.0,B:.50,slow:.25},play:false,focus:'comm',
   caption:{en:'Look closely at 125°: the split-ring halves swapped brushes! Current in Side A and Side B reversed, so teal Side B (now on the left) is pushed UP ↑ and orange Side A (now on the right) is pushed DOWN ↓. The coil keeps turning clockwise!',ar:'لاحظ عند '+LRI('125°')+': تبادل نصفا الحلقة الملامسة مع الفرشتين! انعكس التيار في الضلعين، فأصبح الضلع '+LRI('B')+' (على اليسار الآن) يُدفع للأعلى ↑ والضلع '+LRI('A')+' (على اليمين) يُدفع للأسفل ↓، فيستمر الدوران في الاتجاه نفسه!'}},
  {label:{en:'4. Watch it spin slowly',ar:'4. شاهده يدور ببطء'},cam:'observer',reset:false,set:{ang:0,I:4.0,B:.50,slow:.25},play:true,focus:'coil',
   caption:{en:'Press Play/Pause or drag "Step through turn θ" anytime. Every 180°, the split-ring commutator reverses the current so the torque always turns the motor one way.',ar:'اضغط إيقاف/تشغيل أو اسحب منزلق الزاوية '+LRI('θ')+' في أي وقت. في كل نصف دورة ('+LRI('180°')+') يعكس العاكس المشقوق التيار ليستمر دوران المحرك في اتجاه واحد.'}}
 ],
 module:MOT
};

/* ======================= TAB 5: CHARGES ======================= */
/* Force on a moving charge: F = |q| v B (perpendicular to v and B -> circular orbit!).
   Book Example 2: electron (q = 1.6 × 10⁻¹⁹ C) moving at v = 3.0 × 10⁶ m/s in B = 4.0 × 10⁻² T
   -> F = qvB = 1.6 × 10⁻¹⁹ × 3.0 × 10⁶ × 4.0 × 10⁻² = 1.92 × 10⁻¹⁴ N ≈ 1.9 × 10⁻¹⁴ N. */
const QE=1.6e-19;
let chgLang='en';
function cK(P){
 const vSI=P.v*1e6,BSI=P.B*1e-2,F=QE*vSI*BSI;
 const isPos=P.sgnQ===1,into=P.bdir===0;
 /* Sense of circular motion when starting at top/left moving right (+x):
    +q with B into (-z): palm UP -> curves CCW (+1). Electron (-e) with B into (-z): force DOWN -> curves CW (-1).
    Flipping B to out (+z) flips sense! */
 const ccw=(isPos?1:-1)*(into?1:-1); /* +1 = CCW, -1 = CW */
 const rVis=Math.max(.50,Math.min(1.85,.95*(P.v/3.0)/(P.B/4.0)));
 return {vSI,BSI,F,isPos,into,ccw,rVis};
}
const CHG={
 init(){return {t:0,phi:Math.PI/2}},
 onParam(){},
 step(dt,P,S){
  S.t+=dt;
  const K=cK(P),wVis=(1.4*(P.v/3.0)/K.rVis)*P.slow;
  S.phi=(S.phi+K.ccw*wVis*dt)%TAU;
 },
 readout(S,P,L){
  chgLang=L;const A=ar(L),K=cK(P);
  return [
   [A?'الجسيم والشحنة '+LRI('|q|'):'Particle & |q|',(K.isPos?'+e':'−e')+' (1.6 × 10⁻¹⁹ C)'],
   [A?'السرعة '+LRI('v'):'Speed v',nf(P.v,1)+' × 10⁶ m/s'],
   [A?'المجال المغناطيسي '+LRI('B'):'Magnetic field B',nf(P.B,1)+' × 10⁻² T '+(K.into?'(⊗)':'(⊙)')],
   [A?'القوة المغناطيسية '+LRI('F = qvB'):'Force F = qvB',sciE(K.F,1)+' N'],
   [A?'شكل المسار':'Path shape',K.ccw>0?(A?'دائري (عكس الساعة)':'Circle (CCW)'):(A?'دائري (مع الساعة)':'Circle (CW)')],
   [A?'الزاوية بين '+LRI('F')+' و '+LRI('v'):'Angle between F & v','90° (F ⊥ v)']
  ];
 },
 badge(S,P,L){
  chgLang=L;const K=cK(P);
  return tr(L,`${K.isPos?'+e':'−e'}: F ≈ ${sciE(K.F,1)} N · circular path`,(K.isPos?'+e: ':'−e: ')+LRI(`F ≈ ${sciE(K.F,1)} N`)+' · مسار دائري');
 },
 hud(x,V,C,S,P,L,hi){
  chgLang=L;const A=ar(L),B=col2(V),K=cK(P),P1=B[0],P2=B[1],sm1=P1.w<200,sm2=P2.w<200;
  /* Panel 1: Why a circle? + 3rd RHR for +q vs -e */
  panel(x,P1,C,hi==='circ',A?'لماذا يتحرك في دائرة؟':'Why a circular path?',A);
  if(!sm1){
   x.save();x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
   const rx=A?P1.x+P1.w-10:P1.x+10;
   const lines=[
    [C.ok||'#1E8A55',A?'السرعة v مماسية دائمًا للمسار':'Velocity v is always tangent to path'],
    [C.hot||'#D9534F',A?'القوة F عمودية على v وتتجه للمركز':'Force F ⊥ v always points to center'],
    [C.brass||'#B8913A',K.isPos?(A?'شحنة موجبة (+e): القوة باتجاه باطن الكف':'Positive (+e): F is in palm direction'):(A?'إلكترون سالب (−e): القوة عكس باطن الكف!':'Electron (−e): F is OPPOSITE to palm!')],
    [C.ink,A?'لا تتغير سرعة الجسيم، بل ينحني مساره فقط':'Speed stays constant; only direction bends']
   ];
   lines.forEach(([col,t],i)=>{
    x.fillStyle=col;x.font=(i===2?'700 ':'600 ')+'10.5px '+(A?'system-ui':'"IBM Plex Mono",monospace');
    x.fillText(t,rx,P1.y+36+i*23);
   });
   x.restore();
  }else{
   x.save();x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
   const rx=A?P1.x+P1.w-8:P1.x+8;
   x.font='700 9.5px '+(A?'system-ui':'"IBM Plex Mono",monospace');
   x.fillStyle=C.hot||'#D9534F';x.fillText(A?LRI('F ⊥ v')+' ← دائرة':'F ⊥ v → circle',rx,P1.y+34);
   x.fillStyle=C.ink;x.fillText(K.isPos?(A?'+e: مع الكف':'+e: palm'):(A?'−e: عكس الكف':'−e: opp. palm'),rx,P1.y+52);
   x.restore();
  }

  /* Panel 2: Force & Orbit radius comparison */
  panel(x,P2,C,hi==='fqvb',A?'القوة ونصف القطر':'Force F & circle size',A);
  x.save();x.direction='ltr';
  const lx=P2.x+10,wv=P2.w-20;
  x.font='700 '+(sm2?9.5:11)+'px "IBM Plex Mono",monospace';
  x.fillStyle=C.hot||'#D9534F';x.fillText('F = '+sciE(K.F,1)+' N',lx,P2.y+(sm2?32:38));
  const fBar=Math.min(wv,Math.max(4,(K.F/8e-14)*wv));
  x.fillStyle=alpha2(C.hot||'#D9534F',.82);x.fillRect(lx,P2.y+(sm2?38:44),fBar,sm2?10:14);
  if(!sm2){
   x.fillStyle=C.a||'#2F6FD0';x.fillText('Orbit size ∝ v ÷ B',lx,P2.y+80);
   const rBar=Math.min(wv,Math.max(4,((K.rVis-.4)/1.5)*wv));
   x.fillStyle=alpha2(C.a||'#2F6FD0',.78);x.fillRect(lx,P2.y+86,rBar,14);
  }
  x.restore();

  /* Bottom-left live equation box (Book Example 2 highlighted when v=3.0, B=4.0) */
  const isEx2=Math.abs(P.v-3.0)<.05&&Math.abs(P.B-4.0)<.05,ex2Tag=isEx2?(A?'  (Ex. 2 ✓)':'  (Example 2 ✓)'):'';
  const rows=V.w>=640?[
   {k:1,t:'F = |q| × v × B'},
   {k:0,t:`  = (1.6 × 10⁻¹⁹ C)(${nf(P.v,1)} × 10⁶ m/s)(${nf(P.B,1)} × 10⁻² T)`},
   {k:2,t:`  = ${sciE(K.F,2)} N ≈ ${sciE(K.F,1)} N`+ex2Tag},
   {k:3,ar:A,sm:true,t:A?'القوة المغناطيسية عمودية على السرعة فتحني المسار في دائرة.':'Magnetic force is perpendicular to v, bending the path into a circle.'}
  ]:[
   {k:1,t:`F = qvB = 1.6×10⁻¹⁹ × ${nf(P.v,1)}×10⁶ × ${nf(P.B,1)}×10⁻²`},
   {k:2,t:`F ≈ ${sciE(K.F,1)} N`+(isEx2?' (Ex. 2 ✓)':'')}
  ];
  eqBox(x,V,C,A?'معادلة الشحنة المتحركة والأرقام':'Moving charge equation & live numbers',rows,A,hi==='fqvb');
 },
 draw2d(x,V,C,S,P){
  const wide=V.w>=640,R=wide?V.w-Math.min(330,V.w*.36)-24:V.w-12,cx=R/2,cy=wide?V.h*.46:V.h*.54;
  const K=cK(P),ca=C.a||'#2F6FD0',ok=C.ok||'#1E8A55',hot=C.hot||'#D9534F';
  x.save();x.direction='ltr';
  /* Field grid of ⊗ or ⊙ */
  const boxW=Math.min(R-32,320),boxH=Math.min(V.h*.56,240);
  for(let r=0;r<5;r++)for(let c=0;c<6;c++){
   const sx=cx-boxW/2+boxW*(c+.5)/6,sy=cy-boxH/2+boxH*(r+.5)/5;
   drawSymB(x,sx,sy,8,K.into,alpha2(ca,.45));
  }
  const rad=K.rVis*Math.min(62,boxH*.26);
  x.strokeStyle=alpha2(K.isPos?'#f59e0b':'#38bdf8',.7);x.lineWidth=2.2;x.setLineDash([5,4]);
  x.beginPath();x.arc(cx,cy,rad,0,TAU);x.stroke();x.setLineDash([]);
  /* Particle position (screen y is down, so use cy - rad*sin(phi)) */
  const px=cx+rad*Math.cos(S.phi),py=cy-rad*Math.sin(S.phi);
  /* Tangent velocity v & inward force F */
  const vx=-K.ccw*Math.sin(S.phi),vy=-K.ccw*Math.cos(S.phi); /* screen coords: d(px)/dphi = -sin, d(py)/dphi = -cos */
  const vLen=34+P.v*3.5,fLen=Math.min(58,24+(K.F/1.92e-14)*16);
  arrow(x,px,py,px+vx*vLen,py+vy*vLen,ok,2.8);
  arrow(x,px,py,px+(cx-px)/rad*fLen,py+(cy-py)/rad*fLen,hot,2.8);
  x.fillStyle=K.isPos?'#f59e0b':'#0284c7';x.beginPath();x.arc(px,py,10,0,TAU);x.fill();
  x.fillStyle='#fff';x.font='700 11px "IBM Plex Mono",monospace';x.textAlign='center';x.textBaseline='middle';
  x.fillText(K.isPos?'+':'−',px,py+.5);
  x.restore();
 },
 three:null
};
const GC={};
CHG.three={fov:()=>43,
 build(TH,sc){
  lights(TH,sc);const g=GC;
  /* Dark laboratory chamber backplate + Helmholtz-style field coils */
  g.back=new TH.Mesh(new TH.CircleGeometry(3.2,48),new TH.MeshStandardMaterial({color:0x101c28,roughness:.8}));
  g.back.position.z=-.65;sc.add(g.back);
  const coilM=new TH.MeshStandardMaterial({color:0xb87333,metalness:.6,roughness:.3,transparent:true,opacity:.45});
  [-.6,.6].forEach(z=>{const t=new TH.Mesh(new TH.TorusGeometry(2.55,.09,12,48),coilM);t.position.z=z;sc.add(t)});
  /* Grid of B field arrows inside chamber */
  g.bArrs=[];
  [-1.3,0,1.3].forEach(x=>[-1.1,0,1.1].forEach(y=>{
   const a=new TH.ArrowHelper(new TH.Vector3(0,0,-1),new TH.Vector3(x,y,.5),1.0,0x3b82f6,.18,.12);
   a.line.material.transparent=true;a.line.material.opacity=.42;a.cone.material.transparent=true;a.cone.material.opacity=.42;
   sc.add(a);g.bArrs.push({a,x,y});
  }));
  /* Glowing circular orbit ring + particle sphere + v and F arrows */
  g.orbit=dashLine(TH,0x38bdf8,96);sc.add(g.orbit);
  g.part=new TH.Mesh(new TH.SphereGeometry(.16,20,16),new TH.MeshStandardMaterial({color:0x38bdf8,emissive:0x0ea5e9,emissiveIntensity:.45,roughness:.2}));
  sc.add(g.part);
  g.aV=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1.0,0x1e8a55,.24,.16);
  g.aF=new TH.ArrowHelper(new TH.Vector3(0,-1,0),new TH.Vector3(),1.0,0xd9534f,.26,.18);
  g.lV=label3(TH,'v','#1e8a55',.30);g.lF=label3(TH,'F','#d9534f',.32);g.lQ=label3(TH,'e⁻','#38bdf8',.28);
  sc.add(g.aV,g.aF,g.lV,g.lF,g.lQ);
 },
 update(TH,S,P,C){
  const g=GC,K=cK(P),dark=C.dark,bg='rgba(15,24,34,.86)';
  g.back.material.color.set(dark?'#0b141e':'#182836');
  g.bArrs.forEach(({a,x,y})=>setArrow(TH,a,x,y,K.into?.48:-.48,0,0,.96,K.into?-1:1));
  const R=K.rVis,pts=[];
  for(let i=0;i<=90;i++){const a=i/90*TAU;pts.push([R*Math.cos(a),R*Math.sin(a),0])}
  g.orbit.material.color.setHex(K.isPos?0xf59e0b:0x38bdf8);
  setLine(g.orbit,pts);
  const px=R*Math.cos(S.phi),py=R*Math.sin(S.phi);
  g.part.position.set(px,py,0);
  g.part.material.color.setHex(K.isPos?0xf59e0b:0x38bdf8);
  g.part.material.emissive.setHex(K.isPos?0xb45309:0x0284c7);
  relabel(g.lQ,K.isPos?'+e':'e⁻',K.isPos?'#fbbf24':'#7dd3fc',bg);g.lQ.position.set(px*1.18,py*1.18,.22);
  /* Tangent velocity vector v */
  const vx=-K.ccw*Math.sin(S.phi),vy=K.ccw*Math.cos(S.phi),vLen=Math.min(1.45,.65+P.v*.12);
  setArrow(TH,g.aV,px,py,0,vx,vy,vLen,0);
  relabel(g.lV,'v','#4ade80',bg);g.lV.position.set(px+vx*(vLen+.24),py+vy*(vLen+.24),.1);
  /* Centripetal magnetic force vector F pointing to (0,0,0) */
  const fLen=Math.min(R*.88,Math.max(.42,.55+(K.F/1.92e-14)*.24));
  setArrow(TH,g.aF,px,py,0,-Math.cos(S.phi),-Math.sin(S.phi),fLen,0);
  relabel(g.lF,'F','#ff8a80',bg);g.lF.position.set(px-Math.cos(S.phi)*(fLen*.55),py-Math.sin(S.phi)*(fLen*.55),.18);
 },
 observer(){return clear({pos:[0,.3,6.2],look:[0,0,0]},.7)},
 zoom(){return clear({pos:[0,.2,3.9],look:[0,0,0]},.55)},
 ride(S,P){const K=cK(P),px=K.rVis*Math.cos(S.phi),py=K.rVis*Math.sin(S.phi);return {pos:[px,py,1.6],look:[0,0,0]}}
};
const CHG_SPEC={id:'charges',lang:'en',cam:'observer',title:{en:'Charges',ar:'الشحنات المتحركة'},
 ui:{en:{ride:'Follow charge'},ar:{ride:'تتبّع الشحنة'}},
 alt:{en:'An electron or positive charge moves through a perpendicular magnetic field and bends into a circular orbit under force F = qvB.',ar:'إلكترون أو شحنة موجبة تتحرك في مجال مغناطيسي عمودي فتنحني في مسار دائري تحت تأثير القوة F = qvB.'},
 params:[
  {id:'v',hero:true,label:{en:'Speed v (× 10⁶ m/s)',ar:'السرعة '+LRI('v (× 10⁶ m/s)')},min:.5,max:8.0,step:.5,value:3.0,fmt:v=>(+v).toFixed(1)+' × 10⁶ m/s'},
  {id:'B',label:{en:'Magnetic field B (× 10⁻² T)',ar:'المجال '+LRI('B (× 10⁻² T)')},min:1.0,max:10.0,step:.5,value:4.0,fmt:v=>(+v).toFixed(1)+' × 10⁻² T'},
  {id:'sgnQ',label:{en:'Particle',ar:'الجسيم'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'شحنة موجبة (+e)':'Positive (+e)'):(L==='ar'?'إلكترون (−e)':'Electron (−e)')},
  {id:'bdir',label:{en:'Field B direction',ar:'اتجاه المجال '+LRI('B')},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'⊙ خارج الصفحة':'⊙ Out of page'):(L==='ar'?'⊗ داخل الصفحة':'⊗ Into page')},
  {id:'slow',label:{en:'Speed of time',ar:'سرعة الزمن'},min:.1,max:1.0,step:.05,value:.5,fmt:(v,L)=>v>=1?(L==='ar'?'حقيقي':'real'):'× '+(+v).toFixed(2)}
 ],
 elements:[
  {id:'fqvb',label:{en:'F = qvB',ar:LRI('F = qvB')},note:{en:'A charge q moving at speed v perpendicular to field B feels force F = |q|vB. If v = 0, F = 0.',ar:'شحنة '+LRI('q')+' تتحرك بسرعة '+LRI('v')+' عموديًا على المجال '+LRI('B')+' تتأثر بقوة '+LRI('F = |q|vB')+'. وإذا كانت ساكنة فالقوة صفر.'}},
  {id:'circ',label:{en:'Circular orbit',ar:'المسار الدائري'},note:{en:'Because F is always at 90° to v, it pulls the charge inward without changing its speed — forming a circle! Electrons curve opposite to +q.',ar:'لأن القوة '+LRI('F')+' عمودية دائمًا على '+LRI('v')+' فإنها تسحب الشحنة نحو المركز دون تغيير مقدار سرعتها، فتتحرك في دائرة! الإلكترون ينحني عكس الشحنة الموجبة.'}}
 ],
 beats:[
  {label:{en:'Example 2: electron in B field',ar:'المثال 2: إلكترون في مجال مغناطيسي'},cam:'observer',reset:true,set:{v:3.0,B:4.0,sgnQ:0,bdir:0,slow:.5},play:true,focus:'fqvb',
   caption:{en:'Book Example 2: an electron (q = 1.6 × 10⁻¹⁹ C) moves at 3.0 × 10⁶ m/s at right angles to a 4.0 × 10⁻² T magnetic field (⊗ into page). F = qvB = 1.6 × 10⁻¹⁹ × 3.0 × 10⁶ × 4.0 × 10⁻² ≈ 1.9 × 10⁻¹⁴ N, pulling it into a clockwise circle!',ar:'المثال 2 في الكتاب: إلكترون ('+LRI('q = 1.6 × 10⁻¹⁹ C')+') يتحرك بسرعة '+LRI('3.0 × 10⁶ m/s')+' عموديًا على مجال '+LRI('4.0 × 10⁻² T')+' (⊗ للداخل). القوة '+LRI('F = qvB ≈ 1.9 × 10⁻¹⁴ N')+' تسحبه نحو المركز في مسار دائري مع عقارب الساعة!'}},
  {label:{en:'Positive charge (+e): opposite curve',ar:'شحنة موجبة ('+LRI('+e')+'): انحناء معاكس'},cam:'observer',reset:false,set:{v:3.0,B:4.0,sgnQ:1,bdir:0,slow:.5},play:true,focus:'circ',
   caption:{en:'Switch to a positive charge (+e) with the same v and B. The force size is still 1.9 × 10⁻¹⁴ N, but the third right-hand rule palm now points the opposite way, bending +e into a counter-clockwise circle!',ar:'بدّل إلى شحنة موجبة ('+LRI('+e')+') بالسرعة والمجال نفسيهما. يبقى مقدار القوة '+LRI('1.9 × 10⁻¹⁴ N')+'، لكن اتجاه القوة ينعكس فتدور عكس عقارب الساعة!'}},
  {label:{en:'Stronger B → tighter circle',ar:'مجال أقوى ← دائرة أضيق'},cam:'observer',reset:false,set:{v:3.0,B:8.0,sgnQ:0,bdir:0,slow:.5},play:true,focus:'circ',
   caption:{en:'Double the magnetic field to 8.0 × 10⁻² T. The inward magnetic force doubles to 3.8 × 10⁻¹⁴ N, bending the electron more sharply into a smaller circle.',ar:'ضاعف المجال المغناطيسي إلى '+LRI('8.0 × 10⁻² T')+'. تتضاعف القوة الجاذبة المركزية إلى '+LRI('3.8 × 10⁻¹⁴ N')+' فينحني الإلكترون في دائرة أصغر.'}},
  {label:{en:'Faster v → wider circle',ar:'سرعة أكبر ← دائرة أوسع'},cam:'observer',reset:false,set:{v:6.0,B:4.0,sgnQ:0,bdir:0,slow:.5},play:true,focus:'fqvb',
   caption:{en:'Double the electron speed to 6.0 × 10⁶ m/s (with B = 4.0 × 10⁻² T). F = qvB doubles to 3.8 × 10⁻¹⁴ N, and the faster electron sweeps out a wider circle.',ar:'ضاعف سرعة الإلكترون إلى '+LRI('6.0 × 10⁶ m/s')+' (مع '+LRI('B = 4.0 × 10⁻² T')+'). تتضاعف القوة '+LRI('F = qvB')+' إلى '+LRI('3.8 × 10⁻¹⁴ N')+' ويرسم الإلكترون الأسرع دائرة أوسع.'}}
 ],
 module:CHG
};

/* ======================= TAB 6: CHALLENGE (10 randomized GEN questions) ======================= */
let chalLang='en';
const cTr=(e,a)=>chalLang==='ar'?a:e,uOpt=(r,w,u,f)=>{const o=uniq(r,w,u,f);return chalLang==='ar'?o.map(LRI):o};
const GEN=[
 /* 1. F = ILB (straight wire, forgot L / divided mistakes) */
 ()=>{const I=pick([4.0,5.0,6.0,8.0,10.0]),L=pick([0.10,0.20,0.25,0.40,0.50]),B=pick([0.20,0.40,0.50,0.60,0.80]),F=I*L*B,f=x=>sciN(x,2);
  return [cTr(`A ${L.toFixed(2)} m wire carries ${I.toFixed(1)} A at 90° to a ${B.toFixed(2)} T magnetic field. What is the magnetic force on the wire?`,
              `سلك طوله ${LRI(L.toFixed(2)+' m')} يحمل تيارًا ${LRI(I.toFixed(1)+' A')} عموديًا على مجال مغناطيسي ${LRI(B.toFixed(2)+' T')}. ما مقدار القوة المغناطيسية المؤثرة فيه؟`),
   uOpt(F,[I*B,(I*B)/L,(I*L)/B],' N',f),0,
   cTr(`F = ILB = ${I.toFixed(1)} × ${L.toFixed(2)} × ${B.toFixed(2)} = ${f(F)} N.`,
       `${LRI(`F = ILB = ${I.toFixed(1)} × ${L.toFixed(2)} × ${B.toFixed(2)} = ${f(F)} N`)}.`)]},
 /* 2. F = ILB with mA unit conversion trap (mA vs A mistake!) */
 ()=>{const ImA=pick([250,400,500,750,800]),I=ImA/1000,L=pick([0.20,0.30,0.40,0.50]),B=pick([0.30,0.40,0.50,0.60]),F=I*L*B,f=x=>sciN(x,2);
  return [cTr(`A ${L.toFixed(2)} m wire carries ${ImA} mA at right angles to a ${B.toFixed(2)} T magnetic field. What force acts on the wire?`,
              `سلك طوله ${LRI(L.toFixed(2)+' m')} يمر به تيار ${LRI(ImA+' mA')} عموديًا على مجال مغناطيسي ${LRI(B.toFixed(2)+' T')}. ما القوة المؤثرة في السلك؟`),
   uOpt(F,[ImA*L*B,I*B,F*10],' N',f),0,
   cTr(`Convert mA to A first: ${ImA} mA = ${I.toFixed(3)} A. Then F = ILB = ${I.toFixed(3)} × ${L.toFixed(2)} × ${B.toFixed(2)} = ${f(F)} N.`,
       `حوّل من ${LRI('mA')} إلى ${LRI('A')} أولًا: ${LRI(`${ImA} mA = ${I.toFixed(3)} A`)}. ثم ${LRI(`F = ILB = ${f(F)} N`)}.`)]},
 /* 3. B = F / (IL) (Book Example 1 pattern; forgot L mistake!) */
 ()=>{const I=pick([2.5,4.0,5.0,8.0]),L=pick([0.10,0.20,0.25,0.40]),B=pick([0.25,0.40,0.50,0.75]),F=+(I*L*B).toPrecision(3),f=x=>sciN(x,2);
  return [cTr(`A wire carrying ${I.toFixed(1)} A has ${L.toFixed(2)} m of its length inside a perpendicular magnetic field and feels a ${F} N force. What is the field strength B?`,
              `سلك يحمل تيارًا ${LRI(I.toFixed(1)+' A')} وطول الجزء الموجود منه داخل مجال مغناطيسي عمودي ${LRI(L.toFixed(2)+' m')} ويتأثر بقوة ${LRI(F+' N')}. ما شدة المجال ${LRI('B')}؟`),
   uOpt(B,[F/I,F*I*L,(I*L)/F],' T',f),0,
   cTr(`B = F ÷ (IL) = ${F} ÷ (${I.toFixed(1)} × ${L.toFixed(2)}) = ${f(B)} T.`,
       `${LRI(`B = F ÷ (IL) = ${F} ÷ (${I.toFixed(1)} × ${L.toFixed(2)}) = ${f(B)} T`)}.`)]},
 /* 4. F = qvB on an electron (Book Example 2 pattern; exponent & forgot-q mistakes) */
 ()=>{const vm=pick([2.0,2.5,3.0,4.0,5.0]),bm=pick([2.0,3.0,4.0,5.0,6.0]),v=vm*1e6,B=bm*1e-2,F=QE*v*B,f=x=>sciE(x,1);
  return [cTr(`An electron (q = 1.6 × 10⁻¹⁹ C) moves at ${vm.toFixed(1)} × 10⁶ m/s perpendicular to a ${bm.toFixed(1)} × 10⁻² T magnetic field. What is the size of the force on it?`,
              `يتحرك إلكترون (${LRI('q = 1.6 × 10⁻¹⁹ C')}) بسرعة ${LRI(vm.toFixed(1)+' × 10⁶ m/s')} عموديًا على مجال مغناطيسي ${LRI(bm.toFixed(1)+' × 10⁻² T')}. ما مقدار القوة المؤثرة فيه؟`),
   uOpt(F,[QE*v*(bm*1e2),v*B,QE*v/B],' N',f),0,
   cTr(`F = qvB = (1.6 × 10⁻¹⁹)(${vm.toFixed(1)} × 10⁶)(${bm.toFixed(1)} × 10⁻²) = ${f(F)} N.`,
       `${LRI(`F = qvB = (1.6 × 10⁻¹⁹)(${vm.toFixed(1)} × 10⁶)(${bm.toFixed(1)} × 10⁻²) = ${f(F)} N`)}.`)]},
 /* 5. Third right-hand rule on a current-carrying wire (dots & crosses) */
 ()=>{const c=pick([
   {iEn:'to the right',iAr:'نحو اليمين',bEn:'into the page (⊗)',bAr:'داخل الصفحة (⊗)',rEn:'Upward (toward top of page)',rAr:'نحو أعلى الصفحة',wEn:['Downward (toward bottom of page)','Into the page (⊗)','To the left'],wAr:['نحو أسفل الصفحة','داخل الصفحة (⊗)','نحو اليسار']},
   {iEn:'to the right',iAr:'نحو اليمين',bEn:'out of the page (⊙)',bAr:'خارج الصفحة (⊙)',rEn:'Downward (toward bottom of page)',rAr:'نحو أسفل الصفحة',wEn:['Upward (toward top of page)','Out of the page (⊙)','To the right'],wAr:['نحو أعلى الصفحة','خارج الصفحة (⊙)','نحو اليمين']},
   {iEn:'upward',iAr:'نحو الأعلى',bEn:'into the page (⊗)',bAr:'داخل الصفحة (⊗)',rEn:'To the left',rAr:'نحو اليسار',wEn:['To the right','Out of the page (⊙)','Downward'],wAr:['نحو اليمين','خارج الصفحة (⊙)','نحو الأسفل']}
  ]);
  return [cTr(`A wire carries conventional current ${c.iEn} in a magnetic field pointing ${c.bEn}. In which direction is the magnetic force on the wire?`,
              `يحمل سلك تيارًا اصطلاحيًا ${c.iAr} داخل مجال مغناطيسي يتجه ${c.bAr}. ما اتجاه القوة المغناطيسية المؤثرة في السلك؟`),
   chalLang==='ar'?[c.rAr,...c.wAr]:[c.rEn,...c.wEn],0,
   cTr(`Third right-hand rule: right thumb ${c.iEn} (I), fingers ${c.bEn} (B) → your palm pushes ${c.rEn.toLowerCase()}.`,
       `بقاعدة اليد اليمنى الثالثة: الإبهام مع التيار (${c.iAr}) والأصابع مع المجال (${c.bAr})، فيدفع باطن الكف ${c.rAr}.`)]},
 /* 6. Electron vs positive charge direction (forgot negative sign mistake!) */
 ()=>{const into=pick([true,false]);
  const rEn=into?'Downward':'Upward',opEn=into?'Upward':'Downward';
  const rAr=into?'نحو الأسفل':'نحو الأعلى',opAr=into?'نحو الأعلى':'نحو الأسفل';
  const bEn=into?'into the page (⊗)':'out of the page (⊙)',bAr=into?'داخل الصفحة (⊗)':'خارج الصفحة (⊙)';
  return [cTr(`An electron (−e) enters moving to the right into a magnetic field pointing ${bEn}. Which way does the magnetic force push it at first?`,
              `يدخل إلكترون سالب (${LRI('−e')}) متحركًا نحو اليمين في مجال مغناطيسي يتجه ${bAr}. في أي اتجاه تدفعه القوة المغناطيسية عند دخوله؟`),
   chalLang==='ar'?[rAr,opAr,'نحو اليمين (لا ينحرف)','داخل الصفحة']:[rEn,opEn,'To the right (undeflected)','Into the page'],0,
   cTr(`For a positive charge, the right-hand palm points ${opEn.toLowerCase()}. Because an electron is negative, the force is opposite: ${rEn.toLowerCase()}.`,
       `للشحنة الموجبة يشير باطن الكف ${opAr}، ولأن الإلكترون سالب الشحنة تكون القوة عكس باطن الكف: ${rAr}.`)]},
 /* 7. Straight wire 1/r field scaling (1/r vs 1/r² mistake!) */
 ()=>{const B1=pick([60,90,120,180]),k=pick([2,3]),Br=B1/k,f=x=>nf(x,0);
  return [cTr(`At 1.0 cm from a long straight wire, the magnetic field is ${B1} µT. With the same current, what is the field at ${k}.0 cm from the wire?`,
              `على بُعد ${LRI('1.0 cm')} من سلك مستقيم طويل تبلغ شدة المجال المغناطيسي ${LRI(B1+' µT')}. عند بقاء التيار ثابتًا، كم تصبح شدة المجال على بُعد ${LRI(k+'.0 cm')}؟`),
   uOpt(Br,[B1/(k*k),B1*k,B1],' µT',f),0,
   cTr(`Around a long straight wire, B falls off as 1/r (not 1/r²): ${B1} ÷ ${k} = ${f(Br)} µT.`,
       `حول السلك المستقيم الطويل يتناسب المجال عكسيًا مع المسافة (${LRI('1/r')} وليس ${LRI('1/r²')}): ${LRI(`${B1} ÷ ${k} = ${f(Br)} µT`)}.`)]},
 /* 8. First vs Second vs Third Right-Hand Rule mix-up */
 ()=>[cTr('To find the North pole of a current-carrying solenoid (electromagnet) using the second right-hand rule, how do you place your right hand?',
          'لتحديد القطب الشمالي لملف لولبي يمر به تيار باستخدام قاعدة اليد اليمنى الثانية، كيف تضع يدك اليمنى؟'),
  chalLang==='ar'
   ?['تلفّ الأصابع مع التيار حول اللفات فيشير الإبهام إلى القطب الشمالي N','توجّه الإبهام مع التيار فتشير الأصابع إلى القطب الشمالي N','تبسط اليد ويشير باطن الكف إلى القطب الشمالي N','تلفّ الأصابع عكس التيار فيشير الإبهام إلى القطب الجنوبي S']
   :['Curl fingers with current I around the coils; thumb points to the N pole','Point thumb along the wire; curled fingers point to the N pole','Hold hand flat; palm pushes toward the N pole','Curl fingers opposite to current I; thumb points to the S pole'],0,
  cTr('Second right-hand rule: curl your right fingers in the direction of conventional current around the loops; your thumb points to the solenoid’s N pole.',
      'قاعدة اليد اليمنى الثانية: لفّ أصابع يدك اليمنى مع اتجاه التيار الاصطلاحي حول الحلقات، فيشير إبهامك نحو القطب الشمالي للملف.')],
 /* 9. Solenoid electromagnet strength */
 ()=>{const nMult=pick([2,3]),iMult=pick([2,3]),tot=nMult*iMult;
  return [cTr(`You wind ${nMult} times as many turns on an air-core solenoid of the same length and make the current ${iMult} times bigger. How does the magnetic field B inside change?`,
              `في ملف لولبي هوائي بالطول نفسه، ضربت عدد اللفات في ${LRI(nMult)} وضربت التيار في ${LRI(iMult)}. كيف تتغير شدة المجال المغناطيسي ${LRI('B')} داخله؟`),
   chalLang==='ar'
    ?[`يصبح المجال ${LRI(tot)} أمثال قيمته`,`يبقى المجال كما هو`,`يصبح المجال ${LRI('1/'+tot)} من قيمته`,`يصبح المجال ${LRI(nMult)} أمثال قيمته فقط`]
    :[`It becomes ${tot} times stronger`,`It stays the same`,`It becomes ${tot} times weaker`,`It becomes only ${nMult} times stronger`],0,
   cTr(`Inside a solenoid, B ∝ N × I, so multiplying N by ${nMult} and I by ${iMult} multiplies B by ${nMult} × ${iMult} = ${tot}.`,
       `داخل الملف اللولبي ${LRI('B ∝ N × I')}، لذا يُضرب المجال في ${LRI(`${nMult} × ${iMult} = ${tot}`)}.`)]},
 /* 10. Split-ring commutator purpose in a DC motor */
 ()=>[cTr('What is the job of the split-ring commutator in a simple DC motor?',
          'ما وظيفة العاكس المشقوق (نصفَي الحلقة) في محرك التيار المستمر البسيط؟'),
  chalLang==='ar'
   ?['عكس التيار في الملف كل نصف دورة ليستمر الدوران في اتجاه واحد','زيادة شدة المجال المغناطيسي بين القطبين','إيقاف الملف عند الوضع الرأسي 90°','تحويل البطارية إلى مصدر تيار متردد خارج المحرك']
   :['It reverses the current in the coil every half turn so the motor keeps spinning one way','It makes the permanent magnets stronger','It stops the coil when it reaches 90°','It keeps the current flowing in the same wire direction without ever reversing'],0,
  cTr('Every half turn (180°), the two half-rings swap brushes and reverse the coil current so the torque keeps turning the armature in the same direction.',
      'في كل نصف دورة يتبادل نصفا الحلقة ملامسة الفرشتين فينعكس التيار في الملف ويبقى عزم الدوران في الاتجاه نفسه.')]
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
 [['fields','__mgFields',FLD_SPEC,'#p-fields'],
  ['wires','__mgWires',WIR_SPEC,'#p-wires'],
  ['force','__mgForce',FOR_SPEC,'#p-force'],
  ['motor','__mgMotor',MOT_SPEC,'#p-motor'],
  ['charges','__mgCharges',CHG_SPEC,'#p-charges']].forEach(([t,k,sp,el])=>{
  if(tab===t){
   if(!window[k]){window[k]=SimKit.mount($(el),sp);if(t==='fields')bindCompassDrag()}
   window[k].setActive(true);
  }else if(window[k])window[k].setActive(false);
 });
}
addEventListener('resize',drawAll);
readColors();nextQ();themeLabel();drawAll();
