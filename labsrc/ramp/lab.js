/* =========================================================
   RAMP AND FRICTION (Inspire Physics G10, Module 5)
   Calm screens, tap cards (2D + 3D), and 2D/3D view switch (Task 16).
   Floor: static friction f = push (up to μs·FN), kinetic f = μk·FN. After the push stops, friction brings the box to rest.
   Ramp: slides when tan θ > μs; a = g(sin θ − μk cos θ); slides to the bottom (7.0 m of ramp).
   Vectors: tip to tail, law of cosines, components, the hike, three ropes.
   ========================================================= */
const G=9.8, rad=v=>v*Math.PI/180, deg=v=>v*180/Math.PI, ar=L=>L==='ar', tr=(L,e,a)=>L==='ar'?a:e;
const word=(en,arTxt)=>({en,ar:arTxt});
const rfClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const LRI=s=>'\u2066'+String(s).replace(/ /g,'\u00a0')+'\u2069';
const isoAr=(L,s)=>L==='ar'?LRI(s):String(s);
// A number with Arabic words next to it: only the number part is kept left to right, so words can move to the next line whole.
const isoMix=(L,s)=>L==='ar'&&/[\u0600-\u06FF]/.test(s)?'\u2067'+String(s).replace(/[^\u0600-\u06FF\s][^\u0600-\u06FF]*[^\u0600-\u06FF\s]|[0-9]/g,m=>LRI(m))+'\u2069':isoAr(L,s);
const qn=(n,d=2)=>(Math.abs(n)<.5*10**-d?0:n).toFixed(d).replace('-','−'), n1=v=>qn(v,1);
function alpha2(c,a){const s=(c||'#888').trim().replace('#','');if(!/^[0-9a-f]{6}$/i.test(s))return c;const n=parseInt(s,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
function fN(v){const a=Math.abs(v);return a<1e-9?'0 N':(a<.1?v.toPrecision(2):a<10?v.toFixed(2):a<100?v.toFixed(1):v.toFixed(0)).replace(/^-/,'−')+' N'}
function sf2(v){const a=Math.abs(v);return a>=10?v.toFixed(0):v.toFixed(1)}

const uiFont='system-ui,"Segoe UI",Tahoma,sans-serif';
const monoFont='"IBM Plex Mono",ui-monospace,monospace';
let rfLang='en';
const rfKits={}, rfCards={}, rfBoards={}, rfGeo={};
window.rfKits=rfKits;
window.rfGeo=rfGeo;

const tabTitles={
 home:word('Home','الرئيسية'),intro:word('Intro','مقدمة'),
 floor3d:word('Friction on a floor','الاحتكاك على سطح أفقي'),floor:word('Friction on a floor','الاحتكاك على سطح أفقي'),
 ramp3d:word('Forces on a ramp','القوى على سطح مائل'),ramp:word('Forces on a ramp','القوى على سطح مائل'),
 vectors3d:word('Vectors','المتجهات'),vectors:word('Vectors','المتجهات'),
 chal:word('Challenge','التحدي')
};

/* ---------- shared 2D & 3D drawing helpers ---------- */
function arrow(x,x0,y0,x1,y1,c,w,dash){
 const len=Math.hypot(x1-x0,y1-y0);if(len<1)return;
 const a=Math.atan2(y1-y0,x1-x0),hl=Math.min(13,Math.max(8,len*.38),len);
 x.save();x.strokeStyle=c;x.fillStyle=c;x.lineWidth=w||3;x.lineCap='round';
 if(dash)x.setLineDash(dash);
 x.beginPath();x.moveTo(x0,y0);x.lineTo(x1-hl*.45*Math.cos(a),y1-hl*.45*Math.sin(a));x.stroke();
 x.setLineDash([]);
 x.beginPath();x.moveTo(x1,y1);x.lineTo(x1-hl*Math.cos(a-.48),y1-hl*Math.sin(a-.48));x.lineTo(x1-hl*Math.cos(a+.48),y1-hl*Math.sin(a+.48));x.closePath();x.fill();
 x.restore();
}
function rectsOverlap(a,b,pad=2){
 return !(a.x+a.w+pad<=b.x||b.x+b.w+pad<=a.x||a.y+a.h+pad<=b.y||b.y+b.h+pad<=a.y);
}
function placeLbl(x,text,tx,ty,align,color,fontSize,V,topLim,botLim,labels,avoidRects,bg){
 const fs=Math.max(14,fontSize||14);
 x.save();x.font=`700 ${fs}px ${monoFont}`;
 const tw=x.measureText(text).width+8,th=fs+6;
 let lx=align==='center'?tx-tw/2:align==='right'?tx-tw:tx;
 let ly=ty-th/2;
 lx=rfClamp(lx,6,V.w-tw-6);
 ly=rfClamp(ly,topLim,Math.max(topLim,botLim-th));
 const blockers=[...labels,...(avoidRects||[])];
 const cand={x:lx,y:ly,w:tw,h:th};
 let tries=0;
 while(tries<14&&blockers.some(r=>rectsOverlap(cand,r,2))){
  tries++;
  const dir=tries%2===1?-1:1,step=Math.ceil(tries/2)*(th+4);
  cand.y=rfClamp(ly+dir*step,topLim,Math.max(topLim,botLim-th));
 }
 if(blockers.some(r=>rectsOverlap(cand,r,2))){
  for(const side of [-1,1]){
   const nx=rfClamp(lx+side*(tw+10),6,V.w-tw-6);
   const test={x:nx,y:ly,w:tw,h:th};
   if(!blockers.some(r=>rectsOverlap(test,r,2))){cand.x=nx;cand.y=ly;break}
  }
 }
 if(bg){x.fillStyle=bg;x.beginPath();x.roundRect?x.roundRect(cand.x,cand.y,cand.w,cand.h,5):x.rect(cand.x,cand.y,cand.w,cand.h);x.fill()}
 x.fillStyle=color;x.textAlign='center';x.textBaseline='middle';
 x.fillText(text,cand.x+cand.w/2,cand.y+cand.h/2+.5);
 x.restore();
 const rec={text,x:cand.x,y:cand.y,w:cand.w,h:cand.h,fontSize:fs};
 labels.push(rec);
 return rec;
}
function drawGraphXYStrip(x,B,C,o){
 const sm=B.w<460,pad={l:sm?42:52,r:14,t:24,b:24};
 const gx=B.x+pad.l,gy=B.y+pad.t,gw=Math.max(40,B.w-pad.l-pad.r),gh=Math.max(40,B.h-pad.t-pad.b);
 x.save();
 x.fillStyle=alpha2(C.ink,.045);x.strokeStyle=alpha2(C.line||'#94a3b8',.85);x.lineWidth=1.2;
 x.beginPath();x.roundRect?x.roundRect(B.x,B.y,B.w,B.h,10):x.rect(B.x,B.y,B.w,B.h);x.fill();x.stroke();
 let [y0,y1]=o.yr;if(y1-y0<1e-6){y0-=1;y1+=1}
 const X=t=>gx+(t-o.xr[0])/Math.max(1e-6,o.xr[1]-o.xr[0])*gw,Y=v=>gy+gh-(v-y0)/(y1-y0)*gh;
 x.strokeStyle=alpha2(C.ink,.72);x.lineWidth=1.5;x.beginPath();x.moveTo(gx,gy);x.lineTo(gx,gy+gh);x.lineTo(gx+gw,gy+gh);x.stroke();
 (o.guides||[]).forEach(g=>{
  const py=Y(g.v);if(py<gy||py>gy+gh)return;
  x.strokeStyle=g.c;x.setLineDash([5,4]);x.lineWidth=1.6;x.beginPath();x.moveTo(gx,py);x.lineTo(gx+gw,py);x.stroke();x.setLineDash([]);
  if(g.lab){x.fillStyle=g.c;x.font=`700 14px ${monoFont}`;x.textAlign='right';x.textBaseline='bottom';x.fillText(g.lab,gx+gw-4,py-2)}
 });
 (o.lines||[]).forEach(L=>{
  if(!L.pts.length)return;
  x.strokeStyle=L.c;x.lineWidth=3;x.setLineDash(L.dash||[]);
  x.beginPath();L.pts.forEach(([t,v],i)=>i?x.lineTo(X(t),Y(v)):x.moveTo(X(t),Y(v)));x.stroke();x.setLineDash([]);
  const p=L.pts[L.pts.length-1];if(p&&!L.nodot){x.fillStyle=L.c;x.beginPath();x.arc(X(p[0]),Y(p[1]),5,0,6.3);x.fill()}
 });
 (o.dots||[]).forEach(d=>{x.fillStyle=d.c;x.beginPath();x.arc(X(d.x),Y(d.y),5.5,0,6.3);x.fill()});
 const fs=14;
 x.font=`700 ${fs}px ${o.arf?uiFont:monoFont}`;x.fillStyle=C.ink;x.textAlign='left';x.textBaseline='top';
 x.fillText(o.title,B.x+10,B.y+4);
 x.font=`600 ${fs}px ${monoFont}`;x.fillStyle=C.muted;x.textAlign='right';x.textBaseline='middle';
 x.fillText(sf2(y1),gx-6,gy+6);x.fillText(sf2(y0),gx-6,gy+gh-2);
 x.textAlign='left';x.textBaseline='top';x.fillText(sf2(o.xr[0]),gx,gy+gh+4);
 x.textAlign='right';x.textBaseline='top';x.fillText(o.xlab,gx+gw,gy+gh+4);
 if(o.note){x.font=`700 ${fs}px ${monoFont}`;x.fillStyle=C.brass||C.ink;x.textAlign='right';x.textBaseline='top';x.fillText(o.note,gx+gw,B.y+4)}
 x.restore();
}

function label3(TH,text,col,h){const c=document.createElement('canvas');c.width=256;c.height=96;const m=new TH.Sprite(new TH.SpriteMaterial({map:new TH.CanvasTexture(c),transparent:true,depthWrite:false}));m.userData.cv=c;m.scale.set(h*2.67,h,1);relabel(m,text,col);return m}
function relabel(m,text,col,bg){if(m.userData.txt===text+col+bg)return;m.userData.txt=text+col+bg;const c=m.userData.cv,x=c.getContext('2d');x.clearRect(0,0,256,96);
 if(bg){x.fillStyle=bg;x.beginPath();x.roundRect?x.roundRect(4,8,248,80,14):x.rect(4,8,248,80);x.fill()}x.font='700 '+(text.length>8?40:text.length>6?46:56)+'px "IBM Plex Mono",monospace';x.textAlign='center';x.textBaseline='middle';
 if(!bg){x.lineWidth=9;x.lineJoin='round';x.strokeStyle='rgba(255,255,255,.85)';x.strokeText(text,128,50)}x.fillStyle=col;x.fillText(text,128,50);m.material.map.needsUpdate=true}
function person(TH,col,down){const g=new TH.Group(),sk=new TH.MeshStandardMaterial({color:0xc69c6d}),cl=new TH.MeshStandardMaterial({color:col,roughness:.6}),dk=new TH.MeshStandardMaterial({color:0x2b3238});
 [-.1,.1].forEach(z=>{const l=new TH.Mesh(new TH.BoxGeometry(.14,.8,.14),dk);l.position.set(0,.4,z);g.add(l)});
 const b=new TH.Mesh(new TH.BoxGeometry(.3,.66,.42),cl);b.position.y=1.13;g.add(b);const h=new TH.Mesh(new TH.SphereGeometry(.15,16,12),sk);h.position.y=1.63;g.add(h);
 [-.17,.17].forEach(z=>{const a=new TH.Mesh(down?new TH.BoxGeometry(.1,.56,.1):new TH.BoxGeometry(.56,.1,.1),cl);if(down)a.position.set(0,1.05,z*1.55);else a.position.set(.28,1.0,z);g.add(a)});g.userData.cl=cl;return g}
function seated(TH,col){const g=new TH.Group(),sk=new TH.MeshStandardMaterial({color:0xc69c6d}),cl=new TH.MeshStandardMaterial({color:col,roughness:.6}),dk=new TH.MeshStandardMaterial({color:0x2b3238});
 const leg=new TH.Mesh(new TH.BoxGeometry(.62,.13,.34),dk);leg.position.set(.22,.08,0);g.add(leg);const b=new TH.Mesh(new TH.BoxGeometry(.26,.56,.38),cl);b.position.set(-.08,.42,0);g.add(b);
 const h=new TH.Mesh(new TH.SphereGeometry(.14,16,12),sk);h.position.set(-.06,.86,0);g.add(h);[-.22,.22].forEach(z=>{const a=new TH.Mesh(new TH.BoxGeometry(.4,.08,.08),cl);a.position.set(.1,.45,z);g.add(a)});g.userData.cl=cl;return g}
function lights(TH,sc){sc.add(new TH.HemisphereLight(0xffffff,0x667766,.8));const dl=new TH.DirectionalLight(0xffffff,.6);dl.position.set(20,50,30);sc.add(dl)}
function setArrow(TH,A,x,y,z,dx,dy,L,dz){if(!(L>.02)){A.visible=false;return}A.visible=true;A.position.set(x,y,z);A.setDirection(new TH.Vector3(dx,dy,dz||0).normalize());const head=Math.min(.35,L*.4);A.setLength(L,head,Math.min(.25,L*.3));
 if(!A.userData.shaft){const tube=new TH.Mesh(new TH.CylinderGeometry(1,1,1,8),A.cone.material);A.add(tube);A.userData.shaft=tube}
 const shaft=A.userData.shaft,radius=Math.min(.031,L*.07);shaft.position.y=(L-head)/2;shaft.scale.set(radius,L-head,radius)
}
function mkHitMat(TH){return new TH.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:TH.DoubleSide})}
function tagPart(obj,partId){if(!obj)return;obj.userData.part=partId;if(obj.traverse)obj.traverse(m=>{if(m.isMesh)m.userData.part=partId})}
function setHitSeg(TH,mesh,x0,y0,z0,x1,y1,z1,r,partId){
 const v=new TH.Vector3(x1-x0,y1-y0,z1-z0),len=v.length();
 if(len<.05||!partId){mesh.visible=false;mesh.userData.part=null;return}
 mesh.visible=true;mesh.userData.part=partId;
 mesh.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
 mesh.quaternion.setFromUnitVectors(new TH.Vector3(0,1,0),v.normalize());
 mesh.scale.set(r,len+r*.6,r);
}
const FC=C=>({push:C.a||'#2F6FD0',fric:C.brass||'#B8913A',norm:C.ok||'#1E8A55',wt:C.hot||'#D9534F'});

/* ---------- Portrait full-screen camera helper ---------- */
function isPortraitFull(specId){
 const el=document.getElementById('p-'+specId);
 if(!el||!el.classList.contains('sk-expanded'))return false;
 const sc=el.querySelector('.scene');
 return !!sc&&sc.clientHeight>sc.clientWidth*1.05;
}
function fitCam(specId,pos,look,portScale){
 if(!isPortraitFull(specId))return {pos,look};
 const k=portScale||1.5;
 return {pos:[look[0]+(pos[0]-look[0])*k,look[1]+(pos[1]-look[1])*k,look[2]+(pos[2]-look[2])*k],look};
}

/* ======================= FLOOR PHYSICS (exact from main) ======================= */
const surfaceRows=[
 [{en:'Leather / oak',ar:'جلد على بلوط'},.61,.52,0x99754d],
 [{en:'Cast iron / cast iron',ar:'حديد زهر على حديد زهر'},1.1,.15,0x667780],
 [{en:'Glass / glass',ar:'زجاج على زجاج'},.94,.4,0x9fc6d1],
 [{en:'Nonstick / steel',ar:'طلاء مانع للالتصاق على فولاذ'},.04,.04,0xb7c0c6],
 [{en:'Example 3 floor',ar:'أرضية المثال 3'},.30,.20,0xb08a5a],
 [{en:'Sandpaper (Table 1)',ar:'ورق صنفرة (الجدول 1)'},.51,.51,0x8d7b5b]];
const XF=30;
function fState(P){return {t:0,x:0,v:P.v0,F:0,f:0,stat:true,hist:[],maxPush:0,done:false,hit:false,pushStart:0,slipT:null}}
function pushNow(S,P){return P.ptime>=8||S.t-S.pushStart<P.ptime?P.push:0}
function fSim(S,P,dt){const R=surfaceRows[P.surf],N=P.m*G,F=pushNow(S,P);let f,a;
 if(S.v<=1e-9){S.v=0;if(F<=R[1]*N+1e-9){f=F;a=0;S.stat=true}else{f=R[2]*N;a=(F-f)/P.m;S.stat=false;if(S.slipT===null){S.slipT=S.t;S.Fslip=F}}}
 else{f=R[2]*N;a=(F-f)/P.m;S.stat=false}
 let d=dt;if(S.v>0&&a<0&&S.v+a*dt<0){d=S.v/-a}S.x+=S.v*d+.5*a*d*d;S.v=Math.max(0,S.v+a*d);if(S.x>XF){S.x=XF;S.v=0;S.hit=true}
 S.F=F;S.maxPush=Math.max(S.maxPush,F);S.f=f;S.a=S.v>0||a>0?a:0;S.t+=dt}
const FLOOR={
 init(P){const S=fState(P);fSim(S,P,0);return S},
 onParam(id,v,S,P){
  if(id==='graph')return;
  if(id==='v0'||id==='m'||id==='surf')Object.assign(S,fState(P));
  if(id==='push')S.pushStart=S.t;
  if(!S.hit)S.done=false;
  fSim(S,P,0);
 },
 step(dt,P,S,snd){if(S.done)return;const n=Math.max(1,Math.ceil(dt/.004)),h=dt/n,wasStat=S.stat;for(let i=0;i<n;i++)fSim(S,P,h);
  if(snd&&wasStat&&!S.stat)snd.blip(420,.05,.03);
  if(S.hist.length===0||S.t-S.hist[S.hist.length-1][0]>.03)S.hist.push([S.t,S.f,S.F]);
  if(S.hit||(!S.v&&S.stat&&(P.ptime>=8||!pushNow(S,P))))S.done=true},
 badge(S,P,L){const R=surfaceRows[P.surf],N=P.m*G;if(S.hit)return tr(L,'The box reached the end of the floor','وصل الصندوق إلى نهاية الأرضية');
  if(S.v===0&&S.F>0&&S.stat)return tr(L,'Static friction matches the push: ','الاحتكاك السكوني يساوي الدفع: ')+fN(S.F);
  if(S.done&&S.v===0&&S.x===0)return tr(L,'At rest · try a push','ساكن · جرّب الدفع');
  if(S.done&&S.v===0)return tr(L,'Friction brought it to rest after ','أوقفه الاحتكاك بعد ')+n1(S.x)+' m';
  if(S.F===0&&S.v>0)return tr(L,'No push: kinetic friction slows it','لا يوجد دفع: الاحتكاك الحركي يبطئه');
  if(S.v>0&&Math.abs(S.F-R[2]*N)<.6)return tr(L,'Push = friction: constant velocity','الدفع = الاحتكاك: سرعة ثابتة');return S.v>0?tr(L,'Sliding: kinetic friction','انزلاق: احتكاك حركي'):''}
};

// Optional Sculta blocks (verbatim from main). Model group g is added directly as a child of mesh.
function mountBlock(TH,name,mesh,size,paint){ModelKit.mount(TH,name,()=>!!mesh.parent,parts=>{const g=new TH.Group(),trim=[];g.scale.setScalar(size);for(const k in parts){const p=parts[k];g.add(p);p.traverse(m=>{if(!m.isMesh)return;if(k===paint)m.material=mesh.material;else{m.material=m.material.clone();trim.push(m.material)}})}mesh.geometry.dispose();mesh.geometry=new TH.BufferGeometry();mesh.add(g);mesh.userData.trim=trim})}
function glowTrim(o,hex){(o.userData.trim||[]).forEach(m=>{if(m.emissive)m.emissive.setHex(hex)})}

const GP={};
function makeFloorThree(specId,tapCb){
 return {
  fov:m=>m==='ride'?60:42,
  tap:tapCb,
  build(TH,sc,S,C){
   lights(TH,sc);
   GP.floor=new TH.Mesh(new TH.PlaneGeometry(90,40),new TH.MeshStandardMaterial({color:0x99754d,roughness:.9}));GP.floor.rotation.x=-Math.PI/2;GP.floor.position.set(XF/2,-.01,0);GP.floor.userData.part='surface';sc.add(GP.floor);
   const lane=new TH.Mesh(new TH.PlaneGeometry(XF+4,1.5),new TH.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.18,roughness:1}));lane.rotation.x=-Math.PI/2;lane.position.set(XF/2,.002,0);lane.userData.part='surface';sc.add(lane);
   const tick=new TH.InstancedMesh(new TH.BoxGeometry(.03,.012,.5),new TH.MeshBasicMaterial({color:0x5a4a38}),XF+3),m4=new TH.Matrix4();for(let v=-2;v<=XF;v++){m4.makeTranslation(v,.004,-.5);tick.setMatrixAt(v+2,m4)}sc.add(tick);
   for(let v=0;v<=XF;v+=5){const s=label3(TH,v+' m','#13232b',.38);s.position.set(v,.22,-1.15);sc.add(s)}
   const wall=new TH.Mesh(new TH.BoxGeometry(.3,1.2,3),new TH.MeshStandardMaterial({color:0x8a949a}));wall.position.set(XF+.95,.6,0);sc.add(wall);
   GP.box=new TH.Mesh(new TH.BoxGeometry(1,1,1),new TH.MeshStandardMaterial({color:0x0a6a88,roughness:.5}));GP.box.userData.part='box';sc.add(GP.box);mountBlock(TH,'lab-tote',GP.box,1,'body');
   GP.hbox=new TH.Mesh(new TH.BoxGeometry(1.05,1.05,1.05),mkHitMat(TH));GP.hbox.userData.part='box';GP.box.add(GP.hbox);
   GP.mass=label3(TH,'5 kg','#13232b',.42);sc.add(GP.mass);
   GP.pp=person(TH,0x2f6fd0);tagPart(GP.pp,'push');sc.add(GP.pp);
   const ar3=c=>{const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,c,.3,.2);sc.add(a);return a};
   GP.fa=ar3(0x2f6fd0);GP.ff=ar3(0xb8913a);GP.fn=ar3(0xd9534f);
   const mkH=()=>{const m=new TH.Mesh(new TH.CylinderGeometry(1,1,1,10),mkHitMat(TH));sc.add(m);return m};
   GP.hfa=mkH();GP.hff=mkH();GP.hfn=mkH();
  },
  update(TH,S,P,C,hi,cm){
   const R=surfaceRows[P.surf],s=.55+.3*Math.cbrt(P.m/25),x=S.x+s/2;GP.floor.material.color.setHex(R[3]);if(C.dark)GP.floor.material.color.multiplyScalar(.6);
   GP.box.scale.set(s,s,s);GP.box.position.set(x,s/2,0);GP.box.material.color.set(hi==='box'?(C.brass||'#B8913A'):'#0A6A88');relabel(GP.mass,(+P.m.toFixed(1))+' kg','#13232b');GP.mass.position.set(x,s+.35,0);
   const pushing=S.F>0;if(pushing||S.t===0||GP.relX==null)GP.relX=S.x;GP.pp.position.set((pushing?S.x:GP.relX)-.56-.05,0,0);GP.pp.visible=cm!=='ride';tagPart(GP.pp,GP.pp.visible?'push':null);
   if(GP.pp.userData.cl.emissive)GP.pp.userData.cl.emissive.setHex(hi==='person'?0x333300:0);
   const ref=Math.max(30,R[1]*P.m*G),len=F=>Math.min(3,1.5*F/ref);
   if(S.F>0){const L=len(S.F);setArrow(TH,GP.fa,S.x-L-.05,s*.55,0,1,0,L);setHitSeg(TH,GP.hfa,S.x-L-.05,s*.55,0,S.x-.05,s*.55,0,.22,'push')}
   else{GP.fa.visible=false;setHitSeg(TH,GP.hfa,0,0,0,0,0,0,.1,null)}
   if(S.f>0&&(S.v>0||S.F>0)){const L=len(S.f),z=s/2+.16;setArrow(TH,GP.ff,x+s/2,.08,z,-1,0,L);setHitSeg(TH,GP.hff,x+s/2,.08,z,x+s/2-L,.08,z,.20,'friction')}
   else{GP.ff.visible=false;setHitSeg(TH,GP.hff,0,0,0,0,0,0,.1,null)}
   const fn=S.F-S.f;if(Math.abs(fn)>.05&&!(S.stat&&S.v===0)&&cm!=='ride'){const L=len(Math.abs(fn)),dx=Math.sign(fn);setArrow(TH,GP.fn,x,s+.85,0,dx,0,L);setHitSeg(TH,GP.hfn,x,s+.85,0,x+dx*L,s+.85,0,.22,'net')}
   else{GP.fn.visible=false;setHitSeg(TH,GP.hfn,0,0,0,0,0,0,.1,null)}
  },
  observer(S,P){return fitCam(specId,[S.x+1.6,3.4,7.6],[S.x+.9,.5,0],1.45)},
  zoom(S,P){return fitCam(specId,[S.x-.9,2.0,4.8],[S.x+.2,.55,0],1.35)},
  ride(S,P){return {pos:[S.x-2.6,1.6,.01],look:[S.x+8,.4,0]}}
 };
}

/* ======================= RAMP PHYSICS (exact from main) ======================= */
const RL=7, rampRows=[[{en:'562 N crate',ar:'صندوق وزنه 562 N'},562/G,.61,.52,'crate'],[{en:'Tilt-trial box',ar:'صندوق تجربة الإمالة'},5,Math.tan(rad(19)),.23,'box'],[{en:'Ichiko · 45 kg',ar:'إيتشيكو · 45 kg'},45,.30,.23,'kid']];
function rState(P){return {t:0,s:0,v:0,ang:P.angle,done:false,firstAngle:null,v1:null,bottom:false,slide:false}}
function rF(S,P){const R=rampRows[P.obj],th=rad(S.ang),W=R[1]*G,par=W*Math.sin(th),N=W*Math.cos(th),sl=S.slide,f=sl?R[3]*N:Math.min(par,R[2]*N);
 return {R,th,W,par,N,f,a:sl?G*(Math.sin(th)-R[3]*Math.cos(th)):0,phi:deg(Math.atan(R[2])),lim:R[2]*N}}
const RAMP={
 init(P){return rState(P)},
 onParam(id,v,S,P){if(id==='split')return;if(id==='obj')Object.assign(S,rState(P));else{S.ang=P.angle;if(!S.bottom)S.done=false}},
 step(dt,P,S,snd){if(S.done)return;const R=rampRows[P.obj];
  S.ang=P.angle;
  if(!S.slide&&Math.tan(rad(S.ang))>R[2]+1e-9){
   S.slide=true;S.t0=S.t;if(S.firstAngle==null)S.firstAngle=S.ang;if(snd)snd.blip(440,.05,.03)
  }
  let d=dt;
  if(S.slide){const ts=S.t-S.t0;if(ts<1&&ts+d>1)d=1-ts;const a=rF(S,P).a;if(a<0)d=Math.min(d,S.v/-a);S.s+=S.v*d+.5*a*d*d;S.v=Math.max(0,S.v+a*d);if(a<0&&S.v<1e-8){S.v=0;S.slide=false}if(S.v1==null&&ts+d>=1-1e-9)S.v1=S.v;
   if(S.s>=RL){const over=S.s-RL,v=Math.sqrt(Math.max(0,S.v*S.v-2*a*over));S.tb=a>0?S.t+d-(S.v-v)/a:S.t+d;S.v=v;S.s=RL;S.bottom=true;S.done=true;if(snd)snd.blip(200,.08,.04)}}
  S.t+=d;if(!S.slide&&S.t>=3)S.done=true},
 badge(S,P,L){const q=rF(S,P);if(S.bottom)return tr(L,'At the bottom after ','في الأسفل بعد ')+n1((S.tb||S.t)-(S.t0||0))+' s: v = '+n1(S.v)+' m/s';
  if(P.obj===2&&S.slide&&S.v1!=null)return tr(L,'At 1.0 s: v = ','عند 1.0 s: v = ')+n1(S.v1)+' m/s';
  if(S.firstAngle!=null&&P.obj===1)return tr(L,'First slip at ','بدأ الانزلاق عند ')+n1(S.firstAngle)+'°';
  if(S.slide)return tr(L,'Sliding downhill','ينزلق إلى أسفل المنحدر');
  if(q.par>q.lim+1e-9)return tr(L,'Ready to slide · press Play','جاهز للانزلاق · اضغط تشغيل');
  if(P.obj===1)return tr(L,'Raise the board until the box slips','ارفع اللوح حتى ينزلق الصندوق');
  return tr(L,'Static friction holds it: tan ','الاحتكاك السكوني يمسكه: tan ')+n1(S.ang)+'° = '+qn(Math.tan(rad(S.ang)))+' ≤ μs = '+qn(q.R[2])}
};

const GR={};
function makeRampThree(specId,tapCb){
 return {
  fov:m=>m==='ride'?62:42,
  tap:tapCb,
  build(TH,sc,S,C){
   lights(TH,sc);GR.ground=new TH.Mesh(new TH.PlaneGeometry(60,40),new TH.MeshStandardMaterial({color:0xcfd5d2,roughness:1}));GR.ground.rotation.x=-Math.PI/2;GR.ground.position.y=-.01;sc.add(GR.ground);
   GR.board=new TH.Group();const bd=new TH.Mesh(new TH.BoxGeometry(RL+1,.12,2.2),new TH.MeshStandardMaterial({color:0x99754d,roughness:.85}));bd.position.set((RL+1)/2,-.06,0);bd.userData.part='ramp';GR.board.add(bd);
   for(let m=0;m<=RL;m++){const t=new TH.Mesh(new TH.BoxGeometry(.03,.01,2.2),new TH.MeshBasicMaterial({color:0x3a3027}));t.position.set(RL+.5-m,.005,0);t.userData.part='ramp';GR.board.add(t)}sc.add(GR.board);
   GR.post=new TH.Mesh(new TH.BoxGeometry(.2,1,.2),new TH.MeshStandardMaterial({color:0x8a949a}));GR.post.userData.part='ramp';sc.add(GR.post);
   GR.objs={crate:new TH.Mesh(new TH.BoxGeometry(1,1,1),new TH.MeshStandardMaterial({color:0xa0703a,roughness:.8})),box:new TH.Mesh(new TH.BoxGeometry(.55,.55,.55),new TH.MeshStandardMaterial({color:0x0a6a88,roughness:.5})),kid:seated(TH,0xe07a2e)};GR.objs.kid.rotation.y=Math.PI;
   mountBlock(TH,'wood-crate',GR.objs.crate,1,'boards');mountBlock(TH,'lab-tote',GR.objs.box,.55,'body');
   GR.hold=new TH.Group();GR.board.add(GR.hold);for(const k in GR.objs)GR.hold.add(GR.objs[k]);
   GR.hcrate=new TH.Mesh(new TH.BoxGeometry(1.05,1.05,1.05),mkHitMat(TH));GR.objs.crate.add(GR.hcrate);
   GR.hbox=new TH.Mesh(new TH.BoxGeometry(.65,.65,.65),mkHitMat(TH));GR.objs.box.add(GR.hbox);
   GR.lab=label3(TH,'562 N','#13232b',.42);sc.add(GR.lab);
   const ar3=c=>{const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,c,.3,.2);sc.add(a);return a};
   GR.wt=ar3(0xd9534f);GR.px=ar3(0x2f6fd0);GR.py=ar3(0x8e5bd0);GR.fn=ar3(0x1e8a55);GR.ff=ar3(0xb8913a);
   const mkH=()=>{const m=new TH.Mesh(new TH.CylinderGeometry(1,1,1,10),mkHitMat(TH));sc.add(m);return m};
   GR.hwt=mkH();GR.hpx=mkH();GR.hpy=mkH();GR.hfn=mkH();GR.hff=mkH();
  },
  update(TH,S,P,C,hi,cm){
   const R=rampRows[P.obj],th=rad(S.ang),k=R[4];GR.ground.material.color.set(C.dark?'#3a4146':'#cfd5d2');
   GR.board.rotation.z=th;const tx=(RL+1)*Math.cos(th),ty=(RL+1)*Math.sin(th);GR.post.scale.y=Math.max(.01,ty-.1);GR.post.position.set(tx-.2,(ty-.1)/2,-.9);
   for(const n in GR.objs){const vis=n===k;GR.objs[n].visible=vis;tagPart(GR.objs[n],vis?'box':null)}
   GR.hcrate.userData.part=k==='crate'?'box':null;GR.hbox.userData.part=k==='box'?'box':null;
   const o=GR.objs[k],h=k==='crate'?1:k==='box'?.55:0,low=k==='crate'?Math.max(0,1-S.t/.8)*1.2:0;
   const u=RL+.5-S.s;GR.hold.position.set(u,h/2+low,0);if(o.material&&o.material.emissive)o.material.emissive.setHex(hi==='obj'?0x332200:0);glowTrim(o,hi==='obj'?0x332200:0);
   const cx=u*Math.cos(th)-(h/2)*Math.sin(th),cy=u*Math.sin(th)+(h/2)*Math.cos(th)+(k==='kid'?.35:0);relabel(GR.lab,k==='crate'?'562 N':k==='box'?'5.0 kg':'45 kg','#13232b');GR.lab.position.set(cx,cy+(k==='crate'?1.0:.85),0);GR.lab.visible=cm!=='ride';
   const q=rF(S,P),sc=1.7/q.W,dd=[-Math.cos(th),-Math.sin(th)],nn=[-Math.sin(th),Math.cos(th)];
   const showA=cm!=='ride';
   const putA=(A,H,x,y,z,dx,dy,L,pid)=>{
    if(!showA||!(L>.02)){A.visible=false;setHitSeg(TH,H,0,0,0,0,0,0,.1,null);return}
    setArrow(TH,A,x,y,z,dx,dy,L);
    setHitSeg(TH,H,x+dx*L*.25,y+dy*L*.25,z,x+dx*L,y+dy*L,z,.20,pid);
   };
   putA(GR.wt,GR.hwt,cx,cy,.75,0,-1,1.7,'weight');
   putA(GR.px,GR.hpx,cx,cy,.80,dd[0],dd[1],P.split?q.par*sc:0,'wPar');
   putA(GR.py,GR.hpy,cx,cy,.80,-nn[0],-nn[1],P.split?q.N*sc:0,'wPerp');
   putA(GR.fn,GR.hfn,cx,cy,.85,nn[0],nn[1],q.N*sc,'normal');
   putA(GR.ff,GR.hff,cx,cy,.85,-dd[0],-dd[1],q.f*sc,'friction');
  },
  observer(S,P){const th=rad(S.ang),u=RL+.5-S.s;return fitCam(specId,[4.3*Math.cos(th)+1.5,3.6+1.5*Math.sin(th),12.5],[u*Math.cos(th)*.5+1.7,u*Math.sin(th)*.5+.5,0],1.45)},
  zoom(S,P){const th=rad(S.ang),u=RL+.5-S.s,x=u*Math.cos(th),y=u*Math.sin(th);return fitCam(specId,[x+1.6,y+1.8,4.8],[x,y+.4,0],1.35)},
  ride(S,P){const th=rad(S.ang),u=RL+.5-S.s,x=u*Math.cos(th),y=u*Math.sin(th);return {pos:[x+2.2*Math.cos(th),y+2.2*Math.sin(th)+1.3,.6],look:[x-3.5*Math.cos(th),y-3.5*Math.sin(th)+.2,0]}}
 };
}

/* ======================= VECTORS PHYSICS (exact from main) ======================= */
const VT=6.2;
function vData(P){const A=[P.a,0],th=rad(P.ang),B=[P.b*Math.cos(th),P.b*Math.sin(th)],Rv=[A[0]+B[0],A[1]+B[1]],R=Math.hypot(Rv[0],Rv[1]);return {A,B,Rv,R,dir:deg(Math.atan2(Rv[1],Rv[0])),inner:180-P.ang}}
const CAMP=[-15*Math.cos(rad(40)),15*Math.sin(rad(40))], WALK=[0,5], TOCAMP=[CAMP[0]-WALK[0],CAMP[1]-WALK[1]];
const VEC={
 init(P){return {t:0,done:false}},onParam(id,v,S,P){S.t=0;S.done=false},
 step(dt,P,S){if(S.done)return;S.t=Math.min(P.mode===1?9:VT,S.t+dt);if(S.t>=(P.mode===1?9:VT))S.done=true},
 badge(S,P,L){if(P.mode===1)return S.t>=8.9?tr(L,'You reached camp','وصلت إلى المخيم'):S.t>3.6?tr(L,'Walk to camp: 12.4 km at 22° N of W','امشِ إلى المخيم: 12.4 km باتجاه 22° شمال الغرب'):tr(L,'Walking 5.0 km north…','المشي 5.0 km شمالًا…');
  if(P.mode===2)return S.t>3.8?tr(L,'Balanced: the ring stays still','متزن: تبقى الحلقة ساكنة'):'';const d=vData(P);return S.t>3.8?'R = '+n1(d.R)+' km':''}
};

const GV={};
function flatArrow(TH,col){
 const g=new TH.Group(),m=new TH.MeshStandardMaterial({color:col,roughness:.5}),sh=new TH.Mesh(new TH.BoxGeometry(1,.12,.32),m),hd=new TH.Mesh(new TH.ConeGeometry(.55,1.2,20),m);
 hd.rotation.z=-Math.PI/2;
 const hit=new TH.Mesh(new TH.BoxGeometry(1,1.0,2.6),mkHitMat(TH));
 g.add(sh);g.add(hd);g.add(hit);g.userData={sh,hd,hit};return g;
}
function setFlat(a,x0,y0,x1,y1,frac,partId){
 const dx=(x1-x0)*frac,dy=(y1-y0)*frac,L=Math.hypot(dx,dy);
 if(L<.05){a.visible=false;tagPart(a,null);return}
 a.visible=true;const hl=Math.min(1.2,L*.4);
 a.userData.sh.scale.x=Math.max(.01,L-hl);a.userData.sh.position.x=(L-hl)/2;
 a.userData.hd.position.x=L-hl/2;a.userData.hd.scale.set(1,hl/1.2,1);
 if(a.userData.hit){a.userData.hit.scale.x=Math.max(.5,L);a.userData.hit.position.x=L/2}
 a.position.set(x0,.08,-y0);a.rotation.set(0,Math.atan2(dy,dx),0);
 tagPart(a,partId||null);
}
function makeVecThree(specId,tapCb){
 const zoomFn=(S,P)=>{if(P.mode===1){const t=S.t,u=Math.min(1,Math.max(0,(t-5)/3.8)),wx=t>5?TOCAMP[0]*u:0,wy=t>5?5+TOCAMP[1]*u:5*Math.min(1,Math.max(0,(t-1)/2.5));return fitCam(specId,[wx+3,9,-wy+12],[wx,1,-wy],1.3)}const d=vData(P);return fitCam(specId,[d.A[0],18,10],[d.A[0],0,-3],1.3)};
 return {
  fov:()=>42,
  tap:tapCb,
  build(TH,sc,S,C){
   lights(TH,sc);GV.ground=new TH.Mesh(new TH.PlaneGeometry(120,90),new TH.MeshStandardMaterial({color:0xdcd5c2,roughness:1}));GV.ground.rotation.x=-Math.PI/2;GV.ground.position.y=-.02;sc.add(GV.ground);
   const grid=new TH.GridHelper(80,16,0x9a8f78,0xbdb39a);grid.position.y=.0;sc.add(grid);GV.n=label3(TH,'N ↑','#13232b',1.6);GV.n.position.set(-30,1,-28);sc.add(GV.n);GV.scale=label3(TH,'5 km','#13232b',1.1);GV.scale.position.set(32,1,32);sc.add(GV.scale);
   GV.a=flatArrow(TH,0x2f6fd0);GV.b=flatArrow(TH,0x1e8a55);GV.r=flatArrow(TH,0xd9534f);GV.rx=flatArrow(TH,0x8e5bd0);GV.ry=flatArrow(TH,0x8e5bd0);GV.e=flatArrow(TH,0xd9534f);[GV.a,GV.b,GV.r,GV.rx,GV.ry,GV.e].forEach(a=>sc.add(a));
   GV.la=label3(TH,'A','#2f6fd0',2.5);GV.lb=label3(TH,'B','#1e8a55',2.5);GV.lr=label3(TH,'R','#d9534f',2.5);[GV.la,GV.lb,GV.lr].forEach(l=>sc.add(l));
   GV.arc=new TH.Mesh(new TH.RingGeometry(2.6,3.0,32,1,0,1),new TH.MeshBasicMaterial({color:0xb8913a,side:TH.DoubleSide}));GV.arc.rotation.x=-Math.PI/2;sc.add(GV.arc);GV.larc=label3(TH,'135°','#b8913a',2);sc.add(GV.larc);
   GV.walker=person(TH,0xe07a2e,true);GV.walker.scale.set(2.2,2.2,2.2);sc.add(GV.walker);GV.camp=new TH.Group();const tent=new TH.Mesh(new TH.ConeGeometry(1.6,2.4,4),new TH.MeshStandardMaterial({color:0xd9534f}));tent.position.y=1.2;GV.camp.add(tent);sc.add(GV.camp);GV.lc=label3(TH,'camp','#13232b',1.3);sc.add(GV.lc);
   GV.ring=new TH.Mesh(new TH.TorusGeometry(1.1,.25,10,32),new TH.MeshStandardMaterial({color:0xb8913a,metalness:.6,roughness:.3}));GV.ring.rotation.x=Math.PI/2;GV.ring.position.y=.4;sc.add(GV.ring);
  },
  update(TH,S,P,C,hi,cm){
   const t=S.t,f=(a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a))),d=vData(P),m=P.mode;GV.ground.material.color.set(C.dark?'#3d3a33':'#dcd5c2');
   [GV.a,GV.b,GV.r,GV.rx,GV.ry,GV.e,GV.la,GV.lb,GV.lr,GV.arc,GV.larc,GV.walker,GV.camp,GV.lc,GV.ring].forEach(o=>{o.visible=false;tagPart(o,null)});
   if(m===0){
    setFlat(GV.a,0,0,d.A[0],0,f(0,1.2),'vecA');setFlat(GV.b,d.A[0],0,d.A[0]+d.B[0],d.B[1],f(1.4,2.6),'vecB');setFlat(GV.r,0,0,d.Rv[0],d.Rv[1],f(2.8,3.8),'resultant');
    if(t>.6){GV.la.visible=true;GV.la.position.set(d.A[0]/2,1.6,2.2);relabel(GV.la,'A '+P.a+' km','#2f6fd0')}
    if(t>2){GV.lb.visible=true;GV.lb.position.set(d.A[0]+d.B[0]/2+1.8,1.6,-d.B[1]/2);relabel(GV.lb,'B '+P.b+' km','#1e8a55')}
    if(t>3.4){GV.lr.visible=true;GV.lr.position.set(d.Rv[0]/2-2.4,1.6,-d.Rv[1]/2-1.2);relabel(GV.lr,'R '+n1(d.R)+' km','#d9534f')}
    if(t>2.6&&P.ang!==0){GV.arc.visible=true;GV.arc.position.set(d.A[0],.06,0);GV.arc.geometry.dispose();GV.arc.geometry=new TH.RingGeometry(2.6,3.0,32,1,rad(P.ang),Math.PI-rad(P.ang));GV.larc.visible=true;relabel(GV.larc,n1(d.inner)+'°','#b8913a');const mid=(rad(P.ang)+Math.PI)/2;GV.larc.position.set(d.A[0]+4.6*Math.cos(mid),1.2,-4.6*Math.sin(mid))}
    if(P.comp&&t>4){setFlat(GV.rx,0,0,d.Rv[0],0,f(4,4.8),'comp');setFlat(GV.ry,d.Rv[0],0,d.Rv[0],d.Rv[1],f(4.8,5.6),'comp');GV.rx.position.z+=1.2}
   }else if(m===1){
    GV.camp.visible=true;GV.camp.position.set(CAMP[0],0,-CAMP[1]);tagPart(GV.camp,'resultant');GV.lc.visible=true;GV.lc.position.set(CAMP[0],3.4,-CAMP[1]);
    setFlat(GV.r,0,0,CAMP[0],CAMP[1],t<3.6?1:Math.max(0,1-f(3.6,4)),'resultant');setFlat(GV.a,0,0,0,5,f(1,3.5),'vecA');setFlat(GV.b,0,5,TOCAMP[0],5+TOCAMP[1],f(3.7,4.7),'vecB');
    if(t>4.7){GV.lr.visible=true;GV.lr.position.set(TOCAMP[0]/2,1.8,-(5+TOCAMP[1]/2)-1.6);relabel(GV.lr,'12.4 km','#1e8a55')}
    GV.walker.visible=true;tagPart(GV.walker,'vecA');let wx=0,wy=5*f(1,3.5);if(t>5)(()=>{const u=f(5,8.8);wx=TOCAMP[0]*u;wy=5+TOCAMP[1]*u})();GV.walker.position.set(wx,0,-wy);GV.walker.rotation.y=t<5?Math.PI/2:Math.atan2(TOCAMP[1],TOCAMP[0]);GV.walker.position.y=Math.abs(Math.sin(t*9))*.15*((t>1&&t<3.5)||(t>5&&t<8.8)?1:0);
   }else{
    GV.ring.visible=true;tagPart(GV.ring,'resultant');setFlat(GV.a,1.2,0,15,0,f(0,1.5),'vecA');setFlat(GV.b,0,1.2,0,20,f(0,1.5),'vecB');setFlat(GV.e,-.7,-.95,-15,-20,f(2,3.4),'resultant');setFlat(GV.r,0,0,15,20,t>1.6&&t<2.2?1:0,'resultant');
    GV.la.visible=true;GV.la.position.set(10,1.6,2.2);relabel(GV.la,'15 N','#2f6fd0');GV.lb.visible=true;GV.lb.position.set(-3,1.6,-14);relabel(GV.lb,'20 N','#1e8a55');if(t>2.8){GV.lr.visible=true;GV.lr.position.set(-11,1.6,9);relabel(GV.lr,'25 N','#d9534f')}
   }
  },
  observer(S,P){if(P.mode===1)return fitCam(specId,[-5,34,22],[-5,0,-5],1.4);if(P.mode===2)return fitCam(specId,[0,46,34],[0,0,-1],1.4);const d=vData(P),cx=d.Rv[0]/2;return fitCam(specId,[cx,40,30],[cx,0,-d.Rv[1]/2],1.4)},
  zoom:zoomFn,
  ride:zoomFn
 };
}

/* ======================= BIG FLAT 2D DRAWINGS ======================= */
function drawFloor2D(x,V,C,S,P,L,is2d){
 const A=ar(L),sm=V.w<520;
 const graphH=sm?Math.max(114,Math.round(V.h*.36)):Math.min(172,Math.max(122,Math.round(V.h*.31)));
 const mainH=V.h-graphH-8;
 const bg=C.surface||(isDark()?'#111e24':'#f6f8f9');
 x.clearRect(0,0,V.w,V.h);
 x.fillStyle=bg;x.fillRect(0,0,V.w,V.h);

 const c=FC(C),R=surfaceRows[P.surf],N=P.m*G,fric=S.f,fn=S.F-fric;
 const surfHex='#'+R[3].toString(16).padStart(6,'0');
 const labels=[],bgPill=alpha2(bg,.92);

 // Big box (>=22% laptop, >=28% phone)
 const boxW=Math.round(rfClamp(V.w*(sm?.28:.22),sm?96:136,210));
 const boxH=Math.round(rfClamp(mainH*.32,54,96));
 const floorY=Math.round(mainH*(sm?.64:.68));
 const bMax=Math.max(8,S.x+4),padX=Math.round(Math.max(70,boxW*.68));
 const X=v=>padX+(v+1)/(bMax+1)*Math.max(40,V.w-padX*2);
 const gapX=Math.max(86,V.w*(sm?.24:.16)); // free space kept on each side of the box for the arrows
 const bx=rfClamp(X(S.x),boxW/2+gapX,V.w-boxW/2-gapX);
 const by=floorY-boxH/2;
 const boxRect={x:bx-boxW/2,y:by-boxH/2,w:boxW,h:boxH};

 // Colored floor surface band
 const surfRect={x:10,y:floorY,w:V.w-20,h:Math.max(22,mainH-floorY-4)};
 x.fillStyle=alpha2(surfHex,isDark()?.42:.34);
 x.fillRect(surfRect.x,surfRect.y,surfRect.w,surfRect.h);
 x.strokeStyle=surfHex;x.lineWidth=2.5;x.beginPath();x.moveTo(10,floorY);x.lineTo(V.w-10,floorY);x.stroke();
 x.font=`700 14px ${A?uiFont:monoFont}`;x.fillStyle=C.ink;x.textAlign='left';x.textBaseline='middle';
 const surfLabel=`${R[0][A?'ar':'en']} (μs ${R[1]}, μk ${R[2]})`;
 const surfW=x.measureText(surfLabel).width+10;
 const surfY=surfRect.y+surfRect.h-11,surfTextRect={x:14,y:surfY-10,w:Math.min(V.w-28,surfW),h:20};
 x.fillText(surfLabel,16,surfY,V.w-32);

 const avoid=[boxRect,surfTextRect];
 // Box
 x.save();
 x.fillStyle=alpha2(C.accent||'#0A6A88',.25);x.strokeStyle=C.accent||'#0A6A88';x.lineWidth=3;
 x.beginPath();x.roundRect?x.roundRect(boxRect.x,boxRect.y,boxW,boxH,10):x.rect(boxRect.x,boxRect.y,boxW,boxH);x.fill();x.stroke();
 x.fillStyle=C.ink;x.font=`700 16px ${monoFont}`;x.textAlign='center';x.textBaseline='middle';
 x.font=`700 ${sm?14:16}px ${monoFont}`;x.fillText((+P.m.toFixed(1))+' kg',bx-boxW*.26,by);
 x.restore();

 // ONE force scale for every arrow in this drawing: twice the force = twice the length.
 const roomV=Math.min(150,by-8,surfY-12-by),roomH=gapX-32,maxP=Math.max(P.push,R[1]*N);
 const fs=Math.min(roomV/N,roomH/maxP),fLen=f=>Math.abs(f)*fs;
 const up=fLen(N),nDir=fn<0?-1:1;
 // Weight Fg and normal force FN start at the middle of the box. On a level floor they are equal.
 const fgY0=by,fgY1=by+up,fnY0=by,fnY1=by-up;
 arrow(x,bx,fgY0,bx,fgY1,c.wt,3.5);
 arrow(x,bx,fnY0,bx,fnY1,c.norm,3.5);
 x.fillStyle=C.ink;x.beginPath();x.arc(bx,by,4,0,6.3);x.fill();
 avoid.push({x:bx-5,y:fnY1,w:10,h:up*2});
 placeLbl(x,'FN '+fN(N),bx-nDir*12,Math.min(fnY1+(sm?4:8),by-boxH/2-14),nDir>0?'right':'left',c.norm,14,V,2,by-boxH/2,labels,avoid,bgPill);
 const fgLbl=placeLbl(x,'Fg '+fN(N),bx+12,Math.max(fgY1-4,floorY+13),'left',c.wt,14,V,floorY+2,surfY-10,labels,avoid,bgPill);

 // Push arrow F (blue, left of box pushing right, draggable handle at tail)
 const pTipX=bx-boxW/2-6,pLen=S.F>0?fLen(S.F):24,pTailX=pTipX-pLen,pY=by-boxH*.12;
 if(S.F>0){
  arrow(x,pTailX,pY,pTipX,pY,c.push,4);
  placeLbl(x,'F '+fN(S.F),pTipX,pY+(sm?22:-24),'right',c.push,14,V,4,floorY-4,labels,avoid,bgPill);
 }else{
  x.save();x.setLineDash([5,4]);x.strokeStyle=alpha2(c.push,.55);x.lineWidth=2;x.beginPath();x.moveTo(pTailX,pY);x.lineTo(pTipX,pY);x.stroke();x.restore();
 }

 // Friction arrow Ff (gold, opposing motion along bottom)
 const showFric=fric>0&&(S.v>0||S.F>0);
 const frY=floorY-8,frLen=fLen(fric);
 let frRect={x:bx,y:frY,w:44,h:44,hide:!showFric};
 if(showFric){
  const fEndX=bx+boxW/2+6,fStartX=fEndX+frLen;
  arrow(x,fStartX,by+boxH*.14,fEndX,by+boxH*.14,c.fric,4);
  placeLbl(x,'Ff '+fN(fric),fEndX,by+boxH*.14-22,'left',c.fric,14,V,4,floorY-4,labels,avoid,bgPill);
  frRect={x:(fStartX+fEndX)/2,y:by+boxH*.14,w:Math.max(48,fStartX-fEndX+12),h:44};
 }

 // Net force Fnet above box when sliding / unbalanced
 const showNet=Math.abs(fn)>.05&&!(S.stat&&S.v===0);
 let netRect={x:bx,y:by-boxH/2-18,w:44,h:44,hide:!showNet};
 if(showNet){
  const nl=fLen(fn),ny=by-boxH/2-(sm?13:22),dir=nDir,nx0=bx+dir*10,nx1=nx0+dir*nl;
  arrow(x,nx0,ny,nx1,ny,c.wt,4);
  placeLbl(x,'Fnet '+fN(Math.abs(fn))+(dir>0?' →':' ←'),nx0,ny-19,dir>0?'left':'right',c.wt,14,V,2,by-boxH/2,labels,avoid,bgPill);
  netRect={x:(bx+nx1)/2,y:ny,w:Math.max(50,Math.abs(nx1-bx)+16),h:44};
 }

 // Bottom friction graph strip (follows P.graph 0/1/2)
 const gRect={x:8,y:mainH+4,w:V.w-16,h:graphH};
 if(P.graph===1){
  drawGraphXYStrip(x,gRect,C,{
   title:A?'Ff–FN':'Friction vs FN',arf:A,xr:[0,Math.max(8.5,N*1.2)],yr:[0,Math.max(4.6,N*1.2*R[2])],xlab:'FN (N)',
   lines:[{c:C.muted,dash:[5,4],nodot:true,pts:[[0,0],[Math.max(8.5,N*1.2),Math.max(8.5,N*1.2)*R[2]]]}],
   dots:[{x:.98,y:.53,c:c.push},{x:7.84,y:4.0,c:c.push},{x:N,y:S.v>0?R[2]*N:fric,c:c.wt}],
   note:'μk ≈ '+R[2].toFixed(2)
  });
 }else if(P.graph===2){
  const xmax=Math.max(40,S.maxPush||0,S.F,R[1]*N)*1.12;
  drawGraphXYStrip(x,gRect,C,{
   title:tr(L,'Friction vs push','الاحتكاك مقابل الدفع'),arf:A,xr:[0,xmax],yr:[0,Math.max(R[1]*N,fric,1)*1.18],xlab:tr(L,'Push (N)','الدفع (N)'),
   lines:[{c:c.fric,pts:S.hist.map(h=>[h[2],h[1]])}],
   dots:[{x:S.F,y:fric,c:c.push},...(S.slipT===null?[]:[{x:S.Fslip,y:R[2]*N,c:c.wt}])],
   note:S.slipT===null?'μs·FN = '+fN(R[1]*N):tr(L,'Slip ','انزلاق ')+fN(S.Fslip)
  });
 }else{
  const tmax=Math.max(4,Math.ceil((S.hist.length?S.hist[S.hist.length-1][0]:0)+.5));
  drawGraphXYStrip(x,gRect,C,{
   title:A?'Ff (N) مع الزمن':'Friction vs time',arf:A,xr:[0,tmax],yr:[0,Math.max(R[1]*N,S.F,1)*1.2],xlab:'t (s)',
   guides:[{v:R[1]*N,c:c.wt,lab:'μs·FN'},{v:R[2]*N,c:c.fric,lab:'μk·FN'}],
   lines:[{c:c.push,dash:[4,4],nodot:true,pts:S.hist.map(h=>[h[0],h[2]])},{c:c.fric,pts:S.hist.map(h=>[h[0],h[1]])}]
  });
 }

 rfGeo[is2d?'floor':'floor3d']={
  w:V.w,h:V.h,mainRect:{x:0,y:0,w:V.w,h:mainH},graphRect:gRect,
  boxRect,labels,pTipX,scale:fs
 };
 if(is2d&&rfBoards.floor){
  rfBoards.floor.place({
   push:{x:pTailX-13,y:pY,val:P.push,text:fN(P.push)},
   box:{x:bx,y:by,w:Math.max(60,boxW),h:Math.max(52,boxH)},
   surface:{x:V.w/2,y:floorY+surfRect.h/2,w:V.w-40,h:Math.max(44,surfRect.h)},
   normal:{x:bx,y:Math.max(22,fnY1+14),w:44,h:44},
   weight:{x:fgLbl.x+fgLbl.w/2-8,y:fgLbl.y+fgLbl.h/2,w:fgLbl.w+22,h:44},
   friction:frRect,
   net:netRect,
   graph:{x:gRect.x+gRect.w/2,y:gRect.y+gRect.h/2,w:gRect.w,h:gRect.h}
  },L);
 }
}

function drawRamp2D(x,V,C,S,P,L,is2d){
 const A=ar(L),sm=V.w<520;
 const bg=C.surface||(isDark()?'#111e24':'#f6f8f9');
 x.clearRect(0,0,V.w,V.h);
 x.fillStyle=bg;x.fillRect(0,0,V.w,V.h);

 const c=FC(C),q=rF(S,P),th=q.th,labels=[],bgPill=alpha2(bg,.92);
 const baseY=V.h-(sm?34:46),x0=sm?26:52;
 const maxW=V.w-x0-(sm?42:74),maxH=baseY-(sm?40:54);
 const Lp=Math.min(maxW/Math.max(.55,Math.cos(rad(25))),maxH/Math.sin(rad(50)));
 const topX=x0+Lp*Math.cos(th),topY=baseY-Lp*Math.sin(th);

 // Ground baseline + optional first-slip reference ray (replaces old tilt gauge)
 x.strokeStyle=alpha2(C.ink,.3);x.lineWidth=2;x.beginPath();x.moveTo(x0-10,baseY);x.lineTo(V.w-16,baseY);x.stroke();
 if(S.firstAngle!=null){
  const fa=rad(S.firstAngle);
  x.save();x.strokeStyle='#f59e0b';x.lineWidth=3;x.setLineDash([7,5]);
  x.beginPath();x.moveTo(x0,baseY);x.lineTo(x0+Lp*Math.cos(fa),baseY-Lp*Math.sin(fa));x.stroke();x.restore();
 }

 // Angle arc at bottom-left vertex
 x.save();
 x.strokeStyle=alpha2(C.accent||'#0A6A88',.85);x.lineWidth=2.5;
 const arcR=Math.min(62,Lp*.22);
 x.beginPath();x.arc(x0,baseY,arcR,-th,0);x.stroke();
 x.restore();

 // Ramp wedge + plank
 x.save();
 x.fillStyle=alpha2(C.ink,.10);
 x.beginPath();x.moveTo(x0,baseY);x.lineTo(topX,baseY);x.lineTo(topX,topY);x.closePath();x.fill();
 x.strokeStyle='#99754d';x.lineWidth=sm?8:11;x.lineCap='round';
 x.beginPath();x.moveTo(x0,baseY);x.lineTo(topX,topY);x.stroke();
 x.restore();

 // Box / crate / Ichiko on the ramp
 const u=(RL+.5-S.s)/(RL+1)*Lp;
 const objSz=Math.round(rfClamp(Lp*(sm?.18:.16),44,78));
 const px=x0+u*Math.cos(th),py=baseY-u*Math.sin(th);
 const cx=px-(objSz/2)*Math.sin(th),cy=py-(objSz/2)*Math.cos(th);
 const objRect={x:cx-objSz*.62,y:cy-objSz*.62,w:objSz*1.24,h:objSz*1.24};
 x.save();x.translate(px,py);x.rotate(-th);
 x.fillStyle=alpha2(P.obj===0?'#a0703a':P.obj===1?(C.accent||'#0A6A88'):'#e07a2e',.82);
 x.strokeStyle=C.ink;x.lineWidth=2.5;
 x.beginPath();x.roundRect?x.roundRect(-objSz/2,-objSz,objSz,objSz,8):x.rect(-objSz/2,-objSz,objSz,objSz);x.fill();x.stroke();
 x.restore();

 // Force arrows on ONE honest scale
 const maxAL=Math.round(rfClamp(Math.min(V.w,V.h)*(sm?.27:.28),58,136));
 const sc=maxAL/Math.max(q.W,1);
 const dd=[-Math.cos(th),Math.sin(th)],nn=[-Math.sin(th),-Math.cos(th)]; // canvas Y is down!
 const avoid=[objRect];

 // Weight Fg (red, straight down)
 const wgY1=Math.min(V.h-18,cy+q.W*sc);
 arrow(x,cx,cy,cx,wgY1,c.wt,4);
 placeLbl(x,'Fg '+fN(q.W),cx+10,wgY1,'left',c.wt,14,V,6,V.h-6,labels,avoid,bgPill);

 // Normal force FN (green, perpendicular away from ramp)
 const fnX1=cx+nn[0]*q.N*sc,fnY1=cy+nn[1]*q.N*sc;
 arrow(x,cx,cy,fnX1,fnY1,c.norm,4);
 placeLbl(x,'FN '+fN(q.N),fnX1-8,fnY1-14,'right',c.norm,14,V,6,V.h-6,labels,avoid,bgPill);

 // Friction Ff (gold, uphill = -dd)
 const ffLen=q.f*sc,ffX1=cx-dd[0]*ffLen,ffY1=cy-dd[1]*ffLen;
 let ffRect={x:cx,y:cy,w:44,h:44,hide:ffLen<4};
 if(ffLen>=4){
  arrow(x,cx,cy,ffX1,ffY1,c.fric,4);
  placeLbl(x,'Ff '+fN(q.f),ffX1+10,ffY1-12,'left',c.fric,14,V,6,V.h-6,labels,avoid,bgPill);
  ffRect={x:(cx+ffX1)/2,y:(cy+ffY1)/2,w:46,h:46};
 }

 // Mass of the box or child, clear of the arrows (the crate's 562 N is already on its weight arrow)
 if(P.obj)placeLbl(x,P.obj===1?'5 kg':'45 kg',cx+dd[0]*objSz*.8+nn[0]*objSz*.35,cy+dd[1]*objSz*.8+nn[1]*objSz*.35,'right',C.ink,14,V,6,V.h-6,labels,avoid,bgPill);

 // Split weight components Fx (blue downhill) and Fy (purple into ramp) when P.split=1
 let parRect={x:cx,y:cy,w:44,h:44,hide:!P.split},perpRect={x:cx,y:cy,w:44,h:44,hide:!P.split};
 if(P.split){
  const px1=cx+dd[0]*q.par*sc,py1=cy+dd[1]*q.par*sc;
  const qx1=cx-nn[0]*q.N*sc,qy1=cy-nn[1]*q.N*sc;
  if(q.par*sc>=4){
   arrow(x,cx,cy,px1,py1,c.push,3.5,[6,4]);
   placeLbl(x,'Fx −'+fN(q.par),px1-10,py1+14,'right',c.push,14,V,6,V.h-6,labels,avoid,bgPill);
   parRect={x:(cx+px1)/2,y:(cy+py1)/2,w:46,h:46};
  }
  if(q.N*sc>=4){
   arrow(x,cx,cy,qx1,qy1,'#8E5BD0',3.5,[6,4]);
   placeLbl(x,'Fy −'+fN(q.N),qx1+12,qy1+8,'left','#8E5BD0',14,V,6,V.h-6,labels,avoid,bgPill);
   perpRect={x:(cx+qx1)/2,y:(cy+qy1)/2,w:46,h:46};
  }
 }

 // Angle readout label near the top handle / bottom corner
 placeLbl(x,`θ = ${n1(S.ang)}°${S.firstAngle!=null?` · φ = ${n1(S.firstAngle)}°`:''}`,is2d?10:200,16,'left',C.accent||'#0A6A88',14,V,4,V.h-6,labels,avoid,bgPill);

 rfGeo[is2d?'ramp':'ramp3d']={
  w:V.w,h:V.h,mainRect:{x:0,y:0,w:V.w,h:V.h},
  rampH:Math.max(baseY-topY,objSz),objRect,labels,x0,baseY,Lp
 };
 if(is2d&&rfBoards.ramp){
  rfBoards.ramp.place({
   ramp:{x:topX,y:topY,val:P.angle,text:n1(P.angle)+'°'},
   box:{x:cx,y:cy,w:Math.max(54,objSz+10),h:Math.max(54,objSz+10)},
   weight:{x:cx,y:(cy+wgY1)/2,w:44,h:Math.max(44,wgY1-cy)},
   normal:{x:(cx+fnX1)/2,y:(cy+fnY1)/2,w:46,h:46},
   friction:ffRect,
   wPar:parRect,
   wPerp:perpRect
  },L);
 }
}

function drawVec2D(x,V,C,S,P,L,is2d){
 const A=ar(L),sm=V.w<520;
 const bg=C.surface||(isDark()?'#111e24':'#f6f8f9');
 x.clearRect(0,0,V.w,V.h);
 x.fillStyle=bg;x.fillRect(0,0,V.w,V.h);

 const cA=C.a||'#2F6FD0',cB=C.ok||'#1E8A55',cR=C.hot||'#D9534F',cC='#8E5BD0',cGold=C.brass||'#B8913A';
 const labels=[],bgPill=alpha2(bg,.92);

 // Choose nice coordinate transform so vectors fill >=65% of the board
 let xMin=-2,xMax=42,yMin=-4,yMax=30;
 const d=vData(P);
 if(P.mode===0){
  xMin=Math.min(-3,d.Rv[0]-4);xMax=Math.max(32,d.A[0]+4,d.Rv[0]+5);
  yMin=-4;yMax=Math.max(26,d.Rv[1]+5);
 }else if(P.mode===1){
  xMin=-16;xMax=5;yMin=-2;yMax=14;
 }else{
  xMin=-20;xMax=22;yMin=-24;yMax=24;
 }
 const pad={l:sm?22:42,r:sm?22:42,t:sm?26:34,b:sm?24:34};
 const sc=Math.min((V.w-pad.l-pad.r)/(xMax-xMin),(V.h-pad.t-pad.b)/(yMax-yMin));
 const ox=pad.l+(-xMin)*sc+(V.w-pad.l-pad.r-(xMax-xMin)*sc)/2;
 const oy=V.h-pad.b-(-yMin)*sc-(V.h-pad.t-pad.b-(yMax-yMin)*sc)/2;
 const X=v=>ox+v*sc,Y=v=>oy-v*sc;

 // Grid + axes + N↑ compass
 x.strokeStyle=alpha2(C.muted,.18);x.lineWidth=1;
 const step=P.mode===1?2:5;
 for(let gx=Math.floor(xMin/step)*step;gx<=xMax;gx+=step){x.beginPath();x.moveTo(X(gx),pad.t-8);x.lineTo(X(gx),V.h-pad.b+8);x.stroke()}
 for(let gy=Math.floor(yMin/step)*step;gy<=yMax;gy+=step){x.beginPath();x.moveTo(pad.l-8,Y(gy));x.lineTo(V.w-pad.r+8,Y(gy));x.stroke()}
 x.strokeStyle=alpha2(C.ink,.38);x.lineWidth=1.5;
 x.beginPath();x.moveTo(pad.l-8,Y(0));x.lineTo(V.w-pad.r+8,Y(0));x.moveTo(X(0),pad.t-8);x.lineTo(X(0),V.h-pad.b+8);x.stroke();
 placeLbl(x,'N ↑',V.w-26,18,'right',C.muted,14,V,4,V.h-6,labels,[],bgPill);

 const anim=!is2d&&S.t>0&&!S.done;
 const f=(a,b)=>anim?rfClamp((S.t-a)/(b-a),0,1):1;

 let rects={};
 if(P.mode===0){
  const fa=f(0,1.2),fb=f(1.4,2.6),fr=f(2.8,3.8);
  const ax=X(d.A[0]),ay=Y(0),bx=X(d.Rv[0]),by=Y(d.Rv[1]);
  // Faint full target guides when animating
  if(anim){
   x.save();x.strokeStyle=alpha2(C.muted,.28);x.setLineDash([4,4]);x.lineWidth=2;
   x.beginPath();x.moveTo(X(0),Y(0));x.lineTo(ax,ay);x.lineTo(bx,by);x.stroke();x.restore();
  }
  arrow(x,X(0),Y(0),X(d.A[0]*fa),Y(0),cA,4.5);
  if(fb>0)arrow(x,ax,ay,X(d.A[0]+d.B[0]*fb),Y(d.B[1]*fb),cB,4.5);
  if(fr>0)arrow(x,X(0),Y(0),X(d.Rv[0]*fr),Y(d.Rv[1]*fr),cR,4.5);
  // Interior angle arc
  if(P.ang>0&&P.ang<180){
   x.save();x.strokeStyle=cGold;x.lineWidth=2.5;
   x.beginPath();x.arc(ax,ay,Math.min(30,sc*3.5),Math.PI,2*Math.PI-rad(P.ang));x.stroke();x.restore();
  }
  // Components Rx, Ry when P.comp=1
  if(P.comp){
   arrow(x,X(0),Y(0)+6,X(d.Rv[0]),Y(0)+6,cC,3,[6,4]);
   arrow(x,X(d.Rv[0]),Y(0),X(d.Rv[0]),Y(d.Rv[1]),cC,3,[6,4]);
   placeLbl(x,`Rx ${n1(d.Rv[0])}`,(X(0)+X(d.Rv[0]))/2,Y(0)+22,'center',cC,14,V,4,V.h-6,labels,[],bgPill);
   placeLbl(x,`Ry ${n1(d.Rv[1])}`,X(d.Rv[0])+10,(Y(0)+Y(d.Rv[1]))/2,'left',cC,14,V,4,V.h-6,labels,[],bgPill);
  }
  placeLbl(x,`A ${P.a} km`,(X(0)+ax)/2,ay+22,'center',cA,14,V,4,V.h-6,labels,[],bgPill);
  placeLbl(x,`B ${P.b} km`,(ax+bx)/2+10,(ay+by)/2,'left',cB,14,V,4,V.h-6,labels,[],bgPill);
  placeLbl(x,`R ${n1(d.R)} km`,(X(0)+bx)/2-10,(Y(0)+by)/2-14,'right',cR,14,V,4,V.h-6,labels,[],bgPill);
  rects={
   vecA:{x:ax,y:ay,val:P.a,text:P.a+' km'},
   vecB:{x:bx,y:by,val:P.b,text:P.b+' km, '+P.ang+'°'},
   resultant:{x:(X(0)+bx)/2,y:(Y(0)+by)/2,w:56,h:48},
   comp:{x:X(d.Rv[0]),y:(Y(0)+Y(d.Rv[1]))/2,w:48,h:48,hide:!P.comp}
  };
 }else if(P.mode===1){
  const w=f(1,3.5),r=f(3.7,4.7);
  arrow(x,X(0),Y(0),X(CAMP[0]),Y(CAMP[1]),alpha2(C.ink,.38),3,[6,4]);
  arrow(x,X(0),Y(0),X(0),Y(5*w),cA,4.5);
  if(r>0)arrow(x,X(0),Y(5),X(TOCAMP[0]*r),Y(5+TOCAMP[1]*r),cR,4.5);
  placeLbl(x,A?'المخيم 15.0 km':'Camp 15.0 km',X(CAMP[0]),Y(CAMP[1])-18,'center',C.muted,14,V,4,V.h-6,labels,[],bgPill);
  placeLbl(x,'5.0 km N',X(0)+10,(Y(0)+Y(5))/2,'left',cA,14,V,4,V.h-6,labels,[],bgPill);
  placeLbl(x,'12.4 km (22°)',(X(0)+X(TOCAMP[0]))/2,(Y(5)+Y(5+TOCAMP[1]))/2-16,'center',cR,14,V,4,V.h-6,labels,[],bgPill);
  rects={
   vecA:{x:X(0),y:Y(2.5),w:48,h:48,hide:false},
   vecB:{x:X(TOCAMP[0]/2),y:Y(5+TOCAMP[1]/2),w:56,h:48,hide:false},
   resultant:{x:X(CAMP[0]),y:Y(CAMP[1]),w:56,h:56,hide:false},
   comp:{hide:true}
  };
 }else{
  const r=f(0,1.5),e=f(2,3.4);
  arrow(x,X(0),Y(0),X(15*r),Y(0),cA,4.5);
  arrow(x,X(0),Y(0),X(0),Y(20*r),cB,4.5);
  arrow(x,X(0),Y(0),X(15),Y(20),alpha2(C.muted,.45),2.5,[5,4]);
  if(e>0)arrow(x,X(0),Y(0),X(-15*e),Y(-20*e),cR,4.5);
  x.save();x.strokeStyle=cGold;x.lineWidth=4;x.beginPath();x.arc(X(0),Y(0),9,0,6.3);x.stroke();x.restore();
  placeLbl(x,'15 N E',X(7.5),Y(0)+20,'center',cA,14,V,4,V.h-6,labels,[],bgPill);
  placeLbl(x,'20 N N',X(0)+12,Y(10),'left',cB,14,V,4,V.h-6,labels,[],bgPill);
  placeLbl(x,A?'الموازِنة 25 N':'Equilibrant 25 N',X(-7.5)-10,Y(-10)+14,'right',cR,14,V,4,V.h-6,labels,[],bgPill);
  rects={
   vecA:{x:X(15),y:Y(0),w:50,h:50,hide:false},
   vecB:{x:X(0),y:Y(20),w:50,h:50,hide:false},
   resultant:{x:X(-15),y:Y(-20),w:56,h:56,hide:false},
   comp:{hide:true}
  };
 }

 rfGeo[is2d?'vectors':'vectors3d']={
  w:V.w,h:V.h,mainRect:{x:0,y:0,w:V.w,h:V.h},
  spanPx:Math.round(Math.hypot(X(d.Rv[0])-X(0),Y(d.Rv[1])-Y(0))),
  labels,ox,oy,sc
 };
 if(is2d&&rfBoards.vectors){
  rfBoards.vectors.place(rects,L);
 }
}

/* ======================= CALM PANEL, CARDS & 2D OVERLAY ======================= */
function syncKnob(kit,id,val){
 if(!kit)return;kit.P[id]=val;
 const host=kit.el&&kit.el.closest('.screen');
 const inp=host&&host.querySelector(`input[id$="-${id}"]`);
 if(inp){inp.value=val;inp.dispatchEvent(new Event('input',{bubbles:true}))}
 else{
  if(kit.spec&&kit.spec.module&&kit.spec.module.onParam)kit.spec.module.onParam(id,val,kit.state,kit.P);
  kit.draw&&kit.draw();
 }
}
function applyPreset(kit,vals){
 if(!kit)return;
 Object.entries(vals).forEach(([k,v])=>syncKnob(kit,k,v));
 kit.draw&&kit.draw();
}

function ensureBelow(host,noteTxt,keyHtml,L){
 const play=host.querySelector('.play')||host;
 let b=play.querySelector('.rf-below');
 if(!b){
  b=document.createElement('div');b.className='rf-below';
  b.innerHTML='<p class="rf-note"></p><p class="rf-key"></p>';
  const trp=play.querySelector('.transport');
  if(trp)play.insertBefore(b,trp);else play.appendChild(b);
 }
 b.setAttribute('dir',ar(L)?'rtl':'ltr');
 b.querySelector('.rf-note').textContent=noteTxt;
 b.querySelector('.rf-key').innerHTML=keyHtml;
}

function ensureCalmPanel(host,baseId,L,kit,cfg){
 const panel=host.querySelector('.panel');if(!panel)return;
 const grps=panel.querySelectorAll('section.group');
 const ctlGrp=grps[panel.querySelector('.sk-nav')?1:0];
 if(!ctlGrp)return;
 let tip=ctlGrp.querySelector('.rf-tip');
 if(!tip){
  tip=document.createElement('p');tip.className='rf-tip';
  const acts=document.createElement('div');acts.className='rf-acts';
  const more=document.createElement('details');more.className='rf-more';
  more.innerHTML='<summary class="rf-more-sum"></summary><div class="rf-more-body"></div>';
  const body=more.querySelector('.rf-more-body');
  Array.from(ctlGrp.querySelectorAll('.field')).forEach(f=>body.appendChild(f));
  const pre=document.createElement('div');pre.className='rf-presets';body.appendChild(pre);
  const calc=document.createElement('div');calc.className='rf-calc';
  calc.innerHTML='<p class="rf-calc-h"></p><p class="rf-calc-lines"></p>';
  body.appendChild(calc);
  const h=ctlGrp.querySelector('h2,h3');
  if(h&&h.nextSibling){ctlGrp.insertBefore(tip,h.nextSibling);ctlGrp.insertBefore(acts,tip.nextSibling);ctlGrp.insertBefore(more,acts.nextSibling)}
  else ctlGrp.append(tip,acts,more);
 }
 const A=ar(L);
 tip.textContent=A?cfg.tipAr:cfg.tipEn;
 const acts=ctlGrp.querySelector('.rf-acts');
 const sig=L+'|'+(cfg.btns||[]).map(b=>b.id+':'+(b.active?1:0)).join(',');
 if(acts.dataset.sig!==sig){
  acts.dataset.sig=sig;acts.innerHTML='';
  (cfg.btns||[]).forEach(b=>{
   const el=document.createElement('button');el.type='button';el.className='btn'+(b.primary?' primary':'');
   el.textContent=A?b.ar:b.en;
   if(b.active)el.setAttribute('aria-pressed','true');
   el.onclick=b.onClick;acts.appendChild(el);
  });
 }
 const more=ctlGrp.querySelector('.rf-more');
 more.querySelector('.rf-more-sum').textContent=A?'إعدادات إضافية وحسابات':'More settings';
 const pre=more.querySelector('.rf-presets');
 if(pre.dataset.lang!==L){
  pre.dataset.lang=L;pre.innerHTML='';
  (cfg.presets||[]).forEach(p=>{
   const el=document.createElement('button');el.type='button';el.className='btn';
   el.textContent=A?p.ar:p.en;el.onclick=p.onClick;pre.appendChild(el);
  });
 }
 more.querySelector('.rf-calc-h').textContent=A?'طريقة الحساب':'How to calculate';
 more.querySelector('.rf-calc-lines').textContent=cfg.calc;
}

function makeCardCtrl(host,getCardData,onChanged){
 const play=host.querySelector('.play')||host,scene=play.querySelector('.scene');
 let card=play.querySelector('.rf-card');
 if(!card){card=document.createElement('div');card.className='rf-card tr';card.hidden=true;card.setAttribute('role','dialog');card.setAttribute('aria-modal','false');scene.appendChild(card)}
 const ctrl={openId:null,pt:null,lang:rfLang,el:card,
  place(){
   if(!ctrl.openId)return;
   const narrow=(scene.clientWidth||window.innerWidth)<560;
   card.classList.remove('tr','tl','br','bl','dock');
   if(narrow){
    if(card.parentNode!==play){const below=play.querySelector('.rf-below');if(below)play.insertBefore(card,below);else play.appendChild(card)}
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
   const top=document.createElement('div');top.className='rf-card-top';
   const h=document.createElement('h3');h.className='rf-card-t';h.textContent=d.title;
   const x=document.createElement('button');x.type='button';x.className='rf-card-x';x.textContent='×';
   x.setAttribute('aria-label',A?'إغلاق':'Close');x.onclick=e=>{e.stopPropagation();ctrl.close()};
   top.append(h,x);card.appendChild(top);
   const p=document.createElement('p');p.className='rf-card-d';p.textContent=d.desc;card.appendChild(p);
   if(d.rows)d.rows.forEach(r=>{
    const rowEl=document.createElement('div');rowEl.className='rf-card-row';
    const v=document.createElement('span');v.className='rf-card-v';v.textContent=r.val;
    const bs=document.createElement('div');bs.className='rf-card-btns';
    if(r.minus){const bm=document.createElement('button');bm.type='button';bm.className='rf-card-b';bm.textContent='−';bm.setAttribute('aria-label',(A?'إنقاص ':'Decrease ')+d.title);bm.onclick=e=>{e.stopPropagation();r.minus();ctrl.render(false);if(onChanged)onChanged()};bs.appendChild(bm)}
    if(r.plus){const bp=document.createElement('button');bp.type='button';bp.className='rf-card-b';bp.textContent='+';bp.setAttribute('aria-label',(A?'زيادة ':'Increase ')+d.title);bp.onclick=e=>{e.stopPropagation();r.plus();ctrl.render(false);if(onChanged)onChanged()};bs.appendChild(bp)}
    if(r.choices)r.choices.forEach(ch=>{const bc=document.createElement('button');bc.type='button';bc.className='rf-card-b txt';bc.textContent=ch.label;if(ch.active)bc.setAttribute('aria-pressed','true');bc.onclick=e=>{e.stopPropagation();ch.onClick();ctrl.render(false);if(onChanged)onChanged()};bs.appendChild(bc)});
    rowEl.append(v,bs);card.appendChild(rowEl);
   });
   if(d.readonly){const ro=document.createElement('div');ro.className='rf-card-ro';ro.textContent=d.readonly;card.appendChild(ro)}
   ctrl.place();
   if(focusFirst){const first=card.querySelector('.rf-card-b')||card.querySelector('.rf-card-x');if(first)first.focus()}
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
 let ov=view.querySelector('.rf-ov');if(!ov){ov=document.createElement('div');ov.className='rf-ov';view.appendChild(ov)}
 const els={};
 parts.forEach(pt=>{
  const b=document.createElement('button');b.type='button';b.className=pt.drag?'rf-handle':'rf-hit';b.dataset.part=pt.id;
  if(pt.drag){b.setAttribute('role','slider');b.setAttribute('aria-valuemin',String(pt.min));b.setAttribute('aria-valuemax',String(pt.max))}
  else b.setAttribute('role','button');
  let down=null,moved=false;
  b.addEventListener('pointerdown',e=>{e.stopPropagation();down={x:e.clientX,y:e.clientY,d0:pt.start?pt.start():null};moved=false;if(b.setPointerCapture)try{b.setPointerCapture(e.pointerId)}catch(_){}});
  b.addEventListener('pointermove',e=>{
   if(!down)return;if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>=5)moved=true;
   if(pt.drag&&moved){const rc=view.getBoundingClientRect();pt.onDrag(down.d0,e.clientX-down.x,e.clientY-down.y,e.clientX-rc.left,e.clientY-rc.top);if(cardCtrl.openId===pt.id)cardCtrl.refresh()}
  });
  b.addEventListener('pointerup',e=>{if(!down)return;const was=moved;down=null;moved=false;if(!was){const rc=view.getBoundingClientRect();cardCtrl.open(pt.id,{x:e.clientX-rc.left,y:e.clientY-rc.top},false)}});
  b.addEventListener('pointercancel',()=>{down=null;moved=false});
  b.addEventListener('keydown',e=>{
   if(pt.drag&&(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();pt.onKey((e.key==='ArrowRight'||e.key==='ArrowUp')?1:-1);if(cardCtrl.openId===pt.id)cardCtrl.refresh();return}
   if(e.key==='Enter'||e.key===' '){e.preventDefault();const rc=view.getBoundingClientRect(),br=b.getBoundingClientRect();cardCtrl.open(pt.id,{x:br.left+br.width/2-rc.left,y:br.top+br.height/2-rc.top},true)}
  });
  ov.appendChild(b);els[pt.id]=b;
 });
 let vDown=null;
 view.addEventListener('pointerdown',e=>{if(e.target.closest('.rf-card,.rf-hit,.rf-handle'))return;vDown={x:e.clientX,y:e.clientY}});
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

/* ======================= TAP CARD DATA PER TOPIC ======================= */
function cardDataFor(baseId,kit,partId,L){
 const A=ar(L),P=kit.P,S=kit.state;
 if(baseId==='floor'){
  const R=surfaceRows[P.surf],N=P.m*G;
  if(partId==='box')return {
   title:A?'الصندوق (الكتلة m)':'Box (mass m)',
   desc:A?'النظام. وزنه Fg = mg يضغط على الأرضية، لذلك FN = mg على سطح أفقي.':'The system. Its weight Fg = mg presses on the floor, so FN = mg on a level floor.',
   rows:[{val:isoAr(L,`${(+P.m.toFixed(1))} kg`),minus:()=>syncKnob(kit,'m',rfClamp(+(P.m-1).toFixed(1),.5,50)),plus:()=>syncKnob(kit,'m',rfClamp(+(P.m+1).toFixed(1),.5,50))}]
  };
  if(partId==='surface')return {
   title:A?'السطح (μs / μk)':'Floor surface (μs / μk)',
   desc:A?'يحدد نوع السطحين حد الاحتكاك السكوني μs·FN والاحتكاك الحركي μk·FN.':'The pair of surfaces sets the static limit μs·FN and kinetic friction μk·FN.',
   rows:[{val:isoAr(L,`${R[1]} / ${R[2]}`),choices:surfaceRows.slice(0,4).map((row,idx)=>({label:row[0][A?'ar':'en'].split(' / ')[0].split(' على ')[0],active:P.surf===idx,onClick:()=>syncKnob(kit,'surf',idx)}))}],
   readonly:isoAr(L,`${R[0][A?'ar':'en']}\nμs = ${R[1]} · μk = ${R[2]}`)
  };
  if(partId==='push')return {
   title:A?'الدفع F':'Push force F',
   desc:A?'الشخص يدفع إلى الأمام، والاحتكاك يؤثر في الصندوق إلى الخلف.':'The person pushes forward. Friction acts backward on the box.',
   rows:[{val:isoAr(L,fN(P.push)),minus:()=>syncKnob(kit,'push',rfClamp(P.push-5,0,150)),plus:()=>syncKnob(kit,'push',rfClamp(P.push+5,0,150))}]
  };
  if(partId==='friction')return {
   title:A?'قوة الاحتكاك Ff':'Friction force Ff',
   desc:A?'يزداد الاحتكاك السكوني مع الدفع حتى μs·FN. وعندما ينزلق الصندوق ينخفض إلى μk·FN.':'Static friction rises with the push up to μs·FN. When the box slips, friction drops to μk·FN.',
   readonly:isoAr(L,`Ff = ${fN(S.f)} (${S.stat?(A?'سكوني':'static'):(A?'حركي':'kinetic')})\nμs·FN = ${fN(R[1]*N)} · μk·FN = ${fN(R[2]*N)}`)
  };
  if(partId==='normal')return {
   title:A?'القوة العمودية FN':'Normal force FN',
   desc:A?'دفع الأرضية للأعلى عموديًا على السطح.':'Upward push from the floor, at right angles to the surface.',
   readonly:isoAr(L,`FN = mg = ${fN(N)}`)
  };
  if(partId==='weight')return {
   title:A?'الوزن Fg':'Weight Fg',
   desc:A?'قوة الجاذبية للأسفل: Fg = mg.':'Gravity pulling down: Fg = mg.',
   readonly:isoAr(L,`Fg = ${(+P.m.toFixed(1))} × 9.8 = ${fN(N)}`)
  };
  if(partId==='net')return {
   title:A?'القوة المحصلة Fnet':'Net force Fnet',
   desc:A?'الفرق بين الدفع والاحتكاك يحدد التسارع a = Fnet ÷ m.':'Push minus friction sets the acceleration a = Fnet ÷ m.',
   readonly:isoAr(L,`Fnet = ${fN(Math.abs(S.F-S.f))}\na = ${n1(S.a||0)} m/s²`)
  };
  if(partId==='graph')return {
   title:A?'منحنى الاحتكاك':'Friction graph',
   desc:A?'اختر المنحنى لعرض الاحتكاك مقابل الدفع أو FN أو الزمن.':'Choose whether to plot friction against push, FN, or time.',
   rows:[{val:P.graph===2?'Ff / F':P.graph===1?'Ff / FN':'Ff / t',choices:[
    {label:A?'مع الدفع':'vs push',active:P.graph===2,onClick:()=>syncKnob(kit,'graph',2)},
    {label:A?'مع FN':'vs FN',active:P.graph===1,onClick:()=>syncKnob(kit,'graph',1)},
    {label:A?'مع الزمن':'vs time',active:P.graph===0,onClick:()=>syncKnob(kit,'graph',0)}
   ]}]
  };
  return null;
 }
 if(baseId==='ramp'){
  const q=rF(S,P);
  if(partId==='box')return {
   title:q.R[0][A?'ar':'en'],
   desc:A?'أعلى المنحدر هو +x، والاتجاه بعيدًا عن السطح هو +y.':'Up the ramp is +x, away from the surface is +y.',
   rows:[{val:isoAr(L,`${fN(q.W)}`),choices:rampRows.map((row,idx)=>({label:idx===0?(A?'صندوق 562 N':'Crate'):idx===1?(A?'صندوق الإمالة':'Tilt box'):(A?'إيتشيكو':'Ichiko'),active:P.obj===idx,onClick:()=>syncKnob(kit,'obj',idx)}))}]
  };
  if(partId==='ramp')return {
   title:A?'زاوية المنحدر θ':'Ramp angle θ',
   desc:A?'ينزلق الجسم عندما يصبح tan θ أكبر من μs.':'The object slips when tan θ exceeds μs.',
   rows:[{val:isoAr(L,`${n1(P.angle)}°`),minus:()=>syncKnob(kit,'angle',rfClamp(+(P.angle-1).toFixed(1),0,50)),plus:()=>syncKnob(kit,'angle',rfClamp(+(P.angle+1).toFixed(1),0,50))}],
   readonly:S.firstAngle!=null?isoAr(L,`${A?'أول انزلاق':'First slip'}: ${n1(S.firstAngle)}°`):isoAr(L,`μs = ${qn(q.R[2])} · μk = ${qn(q.R[3])}`)
  };
  if(partId==='weight')return {
   title:A?'الوزن Fg':'Weight Fg',
   desc:A?'الوزن يتجه عموديًا للأسفل دائمًا؛ حلّله إلى مركبة على امتداد المنحدر وأخرى عمودية عليه.':'Weight always points straight down; split it along and into the ramp.',
   rows:[{val:P.split?(A?'محلّل':'Split on'):(A?'كامل':'Split off'),choices:[
    {label:A?'تحليل':'Split on',active:P.split===1,onClick:()=>syncKnob(kit,'split',1)},
    {label:A?'إخفاء':'Split off',active:P.split===0,onClick:()=>syncKnob(kit,'split',0)}
   ]}],
   readonly:isoAr(L,`Fg = ${fN(q.W)}`)
  };
  if(partId==='wPar')return {
   title:A?'المركبة على امتداد المنحدر Fx':'Along-ramp weight Fx',
   desc:A?'الأزرق: Fx = −Fg sin θ تشد الجسم نحو أسفل المنحدر.':'Blue: Fx = −Fg sin θ pulls the object down the ramp.',
   readonly:isoAr(L,`Fx = −${fN(q.par)}`)
  };
  if(partId==='wPerp')return {
   title:A?'المركبة العمودية على المنحدر Fy':'Into-ramp weight Fy',
   desc:A?'البنفسجي: Fy = −Fg cos θ تضغط على المنحدر وتوازنها FN.':'Purple: Fy = −Fg cos θ presses into the ramp and is balanced by FN.',
   readonly:isoAr(L,`Fy = −${fN(q.N)}`)
  };
  if(partId==='normal')return {
   title:A?'القوة العمودية FN':'Normal force FN',
   desc:A?'توازن FN المركبة العمودية للوزن: FN = Fg cos θ.':'FN balances the perpendicular part of weight: FN = Fg cos θ.',
   readonly:isoAr(L,`FN = ${fN(q.N)}`)
  };
  if(partId==='friction')return {
   title:A?'الاحتكاك (للأعلى) Ff':'Friction (uphill) Ff',
   desc:A?'يؤثر الاحتكاك إلى أعلى المنحدر ضد مركبة الوزن Fx.':'Friction acts uphill against the downhill weight component Fx.',
   readonly:isoAr(L,`Ff = ${fN(q.f)}\na = ${n1(q.a)} m/s²`)
  };
  return null;
 }
 // vectors
 const d=vData(P);
 if(partId==='vecA'){
  if(P.mode===0)return {
   title:A?'المتجه A (شرقًا)':'Vector A (east)',
   desc:A?'الإزاحة الأولى إلى الشرق. اسحب رأس A أو اضغط − / + لتغيير طوله.':'First displacement pointing east. Drag A’s tip or use − / + to resize it.',
   rows:[{val:isoAr(L,`${P.a} km`),minus:()=>syncKnob(kit,'a',rfClamp(P.a-2,5,30)),plus:()=>syncKnob(kit,'a',rfClamp(P.a+2,5,30))}]
  };
  return {
   title:P.mode===1?(A?'المشي شمالًا':'Walk north'):(A?'الحبل 1':'Rope 1'),
   desc:P.mode===1?(A?'الخطوة الأولى في الرحلة نحو المخيم: 5.0 km شمالًا.':'First leg of the hike: 5.0 km north.'):(A?'الحبل الأول يشد الحلقة 15 N شرقًا.':'First rope pulling the ring 15 N east.'),
   readonly:P.mode===1?isoMix(L,A?'5.0 km شمالًا':'5.0 km north'):isoMix(L,A?'15 N شرقًا':'15 N east')
  };
 }
 if(partId==='vecB'){
  if(P.mode===0)return {
   title:A?'المتجه B':'Vector B',
   desc:A?'يُرسَم B بدءًا من رأس A. غيّر طوله وزاوية انحرافه.':'Drawn from the tip of A. Change its length and turn angle.',
   rows:[
    {val:isoAr(L,`${P.b} km`),minus:()=>syncKnob(kit,'b',rfClamp(P.b-2,5,30)),plus:()=>syncKnob(kit,'b',rfClamp(P.b+2,5,30))},
    {val:isoAr(L,`${P.ang}°`),minus:()=>syncKnob(kit,'ang',rfClamp(P.ang-15,0,180)),plus:()=>syncKnob(kit,'ang',rfClamp(P.ang+15,0,180))}
   ]
  };
  return {
   title:P.mode===1?(A?'المتبقي إلى المخيم':'Remaining to camp'):(A?'الحبل 2':'Rope 2'),
   desc:P.mode===1?(A?'المتجه من موقعك بعد المشي إلى المخيم.':'Vector from your stop after walking north to camp.'):(A?'الحبل الثاني يشد الحلقة 20 N شمالًا.':'Second rope pulling the ring 20 N north.'),
   readonly:P.mode===1?isoMix(L,A?'12.4 km, 22.0° شمال الغرب':'12.4 km, 22.0° N of W'):isoMix(L,A?'20 N شمالًا':'20 N north')
  };
 }
 if(partId==='comp')return {
  title:A?'المركبات Rx و Ry':'Components Rx and Ry',
  desc:A?'اجمع مركبات x ومركبات y للحصول على المحصلة R.':'Add x-components and y-components to get the resultant R.',
  readonly:isoAr(L,`Rx = ${n1(d.Rv[0])} km\nRy = ${n1(d.Rv[1])} km`)
 };
 if(partId==='resultant'){
  if(P.mode===0)return {
   title:A?'المحصلة R':'Resultant R',
   desc:A?'تبدأ من ذيل A وتنتهي عند رأس B: قانون جيب التمام أو جمع المركبات.':'Goes from the tail of A to the tip of B: law of cosines or components.',
   rows:[{val:P.comp?(A?'المركبات ظاهرة':'Comp on'):(A?'مخفية':'Comp off'),choices:[
    {label:A?'إظهار المركبات':'Show comp',active:P.comp===1,onClick:()=>syncKnob(kit,'comp',1)},
    {label:A?'إخفاء':'Hide',active:P.comp===0,onClick:()=>syncKnob(kit,'comp',0)}
   ]}],
   readonly:isoMix(L,`R = ${n1(d.R)} km · ${n1(d.dir)}° ${A?'شمال الشرق':'N of E'}`)
  };
  return {
   title:P.mode===1?(A?'المخيم':'Camp'):(A?'القوة الموازِنة':'Equilibrant'),
   desc:P.mode===1?(A?'موقع المخيم من نقطة البداية: 15.0 km باتجاه 40.0° شمال الغرب.':'Camp from the start: 15.0 km at 40.0° north of west.'):(A?'قوة مساوية للمحصلة في المقدار ومعاكسة لها في الاتجاه لتحقيق الاتزان.':'Equal and opposite to the resultant so the ring stays in equilibrium.'),
   readonly:P.mode===1?isoMix(L,A?'15.0 km, 40.0° شمال الغرب':'15.0 km, 40.0° N of W'):isoMix(L,A?'25 N جنوب غرب':'25 N southwest')
  };
 }
 return null;
}

function parts2dFor(baseId,kit){
 if(baseId==='floor')return [
  {id:'push',en:'Push force F (drag or tap)',ar:'الدفع F (اسحب أو اضغط)',drag:true,min:0,max:150,
   start:()=>({v:kit.P.push,k:rfClamp(1/rfGeo.floor.scale,.4,1.5)}),
   onDrag:(d0,dx)=>syncKnob(kit,'push',rfClamp(Math.round((d0.v-dx*d0.k)/5)*5,0,150)),
   onKey:d=>syncKnob(kit,'push',rfClamp(kit.P.push+d*5,0,150))},
  {id:'box',en:'Box (mass m)',ar:'الصندوق (الكتلة m)'},
  {id:'surface',en:'Floor surface (μs / μk)',ar:'سطح الأرضية (μs / μk)'},
  {id:'normal',en:'Normal force FN',ar:'القوة العمودية FN'},
  {id:'weight',en:'Weight Fg',ar:'الوزن Fg'},
  {id:'friction',en:'Friction Ff',ar:'الاحتكاك Ff'},
  {id:'net',en:'Net force Fnet',ar:'القوة المحصلة Fnet'},
  {id:'graph',en:'Friction graph',ar:'منحنى الاحتكاك'}
 ];
 if(baseId==='ramp')return [
  {id:'ramp',en:'Ramp angle θ (drag or tap)',ar:'زاوية المنحدر θ (اسحب أو اضغط)',drag:true,min:0,max:50,
   onDrag:(d0,dx,dy,px,py)=>{
    const g=rfGeo.ramp;if(!g)return;
    const ang=rfClamp(Math.round(deg(Math.atan2(Math.max(0,g.baseY-py),Math.max(10,px-g.x0)))*2)/2,0,50);
    syncKnob(kit,'angle',ang);
   },
   onKey:d=>syncKnob(kit,'angle',rfClamp(+(kit.P.angle+d*.5).toFixed(1),0,50))},
  {id:'box',en:'Object on ramp',ar:'الجسم على المنحدر'},
  {id:'weight',en:'Weight Fg',ar:'الوزن Fg'},
  {id:'normal',en:'Normal force FN',ar:'القوة العمودية FN'},
  {id:'friction',en:'Friction Ff',ar:'الاحتكاك Ff'},
  {id:'wPar',en:'Along-ramp component Fx',ar:'المركبة Fx'},
  {id:'wPerp',en:'Into-ramp component Fy',ar:'المركبة Fy'}
 ];
 return [
  {id:'vecA',en:'Vector A tip (drag or tap)',ar:'رأس المتجه A (اسحب أو اضغط)',drag:true,min:5,max:30,
   start:()=>({...rfGeo.vectors}),
   onDrag:(g,dx,dy,px)=>{
    if(kit.P.mode!==0)return;
    if(!g||!g.sc)return;
    const a=rfClamp(Math.round((px-g.ox)/g.sc),5,30);
    syncKnob(kit,'a',a);
   },
   onKey:d=>{if(kit.P.mode===0)syncKnob(kit,'a',rfClamp(kit.P.a+d,5,30))}},
  {id:'vecB',en:'Vector B tip (drag or tap)',ar:'رأس المتجه B (اسحب أو اضغط)',drag:true,min:5,max:30,
   start:()=>({...rfGeo.vectors}),
   onDrag:(g,mx,my,px,py)=>{
    if(kit.P.mode!==0)return;
    if(!g||!g.sc)return;
    const dx=(px-g.ox)/g.sc-kit.P.a,dy=(g.oy-py)/g.sc;
    const b=rfClamp(Math.round(Math.hypot(dx,dy)),5,30);
    const ang=rfClamp(Math.round(deg(Math.atan2(Math.max(0,dy),dx))/5)*5,0,180);
    syncKnob(kit,'b',b);syncKnob(kit,'ang',ang);
   },
   onKey:d=>{if(kit.P.mode===0)syncKnob(kit,'ang',rfClamp(kit.P.ang+d*5,0,180))}},
  {id:'resultant',en:'Resultant R / Equilibrant',ar:'المحصلة R / الموازِنة'},
  {id:'comp',en:'Components Rx, Ry',ar:'المركبات Rx و Ry'}
 ];
}

/* ======================= PARAMS, BEATS & SPECS (verbatim from main) ======================= */
const UI_CAMS={
 floor:{en:{ride:'Ride behind the box'},ar:{ride:'خلف الصندوق'}},
 ramp:{en:{ride:'Slide with it'},ar:{ride:'انزلق معه'}},
 vectors:{en:{ride:'Close up'},ar:{ride:'عن قرب'}}
};
const ALT_TXT={
 floor:{en:'A person pushes a box across a floor, with a free-body diagram and a friction graph.',ar:'شخص يدفع صندوقًا على أرضية، مع مخطط الجسم الحر ومنحنى الاحتكاك.'},
 ramp:{en:'A board tilted as a ramp with a crate, a box or a child sliding, and arrows for weight, its components, the normal force and friction.',ar:'لوح مائل عليه صندوق أو طفلة تنزلق، مع أسهم الوزن ومركبتيه والقوة العمودية والاحتكاك.'},
 vectors:{en:'Arrows on a map grid: two displacements added tip to tail, a walker on a hike to camp, and three ropes pulling a ring.',ar:'أسهم على خريطة: إزاحتان تجمعان من الرأس إلى الذيل، ومتنزه يمشي إلى المخيم، وثلاثة حبال تشد حلقة.'}
};
const PARAMS={
 floor:[{id:'push',hero:true,label:{en:'Push',ar:'الدفع'},min:0,max:150,step:1,value:15,unit:'N'},
  {id:'m',label:{en:'Box mass',ar:'كتلة الصندوق'},min:.5,max:50,step:.1,value:5,fmt:v=>(+v).toFixed(1)+' kg'},
  {id:'surf',label:{en:'Surfaces (μs / μk)',ar:'السطحان (μs / μk)'},min:0,max:5,step:1,value:0,fmt:(v,L)=>surfaceRows[v][0][L==='ar'?'ar':'en']+' '+surfaceRows[v][1]+' / '+surfaceRows[v][2]},
  {id:'ptime',label:{en:'Push time',ar:'مدة الدفع'},min:.5,max:8,step:.5,value:8,fmt:(v,L)=>v>=8?(L==='ar'?'طوال الوقت':'the whole time'):(+v).toFixed(1)+' s'},
  {id:'v0',label:{en:'Starting speed',ar:'السرعة الابتدائية'},min:0,max:4,step:.5,value:0,unit:'m/s'},
  {id:'graph',label:{en:'Graph',ar:'المنحنى'},min:0,max:2,step:1,value:2,fmt:(v,L)=>v===2?tr(L,'friction vs push','الاحتكاك مقابل الدفع'):v?(L==='ar'?'الاحتكاك مقابل FN':'friction vs FN'):(L==='ar'?'الاحتكاك مع الزمن':'friction vs time')}],
 ramp:[{id:'angle',hero:true,label:{en:'Ramp angle',ar:'زاوية المنحدر'},min:0,max:50,step:.5,value:30,fmt:v=>(+v).toFixed(1)+'°'},
  {id:'split',label:{en:'Split the weight',ar:'تحليل الوزن'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?tr(L,'on','ظاهر'):tr(L,'off','مخفي')},
  {id:'obj',label:{en:'Object',ar:'الجسم'},min:0,max:2,step:1,value:0,fmt:(v,L)=>rampRows[v][0][L==='ar'?'ar':'en']}],
 vectors:[{id:'mode',label:{en:'Example',ar:'المثال'},min:0,max:2,step:1,value:0,fmt:(v,L)=>[['Tip to tail','من الرأس إلى الذيل'],['Hike to camp','السير إلى المخيم'],['Three ropes','ثلاثة حبال']][v][L==='ar'?1:0]},
  {id:'a',label:{en:'A (east)',ar:'A (شرقًا)'},min:5,max:30,step:1,value:15,unit:'km'},{id:'b',label:{en:'B',ar:'B'},min:5,max:30,step:1,value:25,unit:'km'},
  {id:'ang',hero:true,label:{en:'B turns from A',ar:'انحراف B عن A'},min:0,max:180,step:5,value:90,fmt:v=>v+'°'},
  {id:'comp',label:{en:'Components',ar:'المركبات'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'ظاهرة':'shown'):(L==='ar'?'مخفية':'hidden')}]
};
const BEATS={
 floor:[
  {label:{en:'Push gently',ar:'ادفع برفق'},cam:'observer',reset:true,set:{push:0,m:5,surf:0,ptime:8,v0:0,graph:2},play:true,focus:'fbd',
   caption:{en:"Try 15 N, then 25 N. Which arrow grows to balance your push?",ar:"جرّب 15 N ثم 25 N. أيّ سهم يطول ليوازن دفعك؟"}},
  {label:{en:'Push harder until it slips',ar:'زِد الدفع حتى ينزلق'},cam:'observer',reset:true,set:{push:27,m:5,surf:0,ptime:8,v0:0,graph:2},play:true,focus:'graph',
   caption:{en:"Try 27 N at rest. Push past the first slip, then return to 27 N. What changed?",ar:"جرّب 27 N والصندوق ساكن. زِد الدفع حتى ينزلق، ثم عُد إلى 27 N. ما الذي تغيّر؟"}},
  {label:{en:'Example 3: steady speed',ar:'المثال 3: سرعة ثابتة'},cam:'observer',reset:true,set:{push:49,m:25,surf:4,ptime:5,v0:1,graph:0},play:true,focus:'fbd',
   caption:{en:'A 25.0 kg box slides at 1.0 m/s, μk = 0.20. FN = 25.0 × 9.8 = 245 N, friction = 0.20 × 245 = 49 N. A 49 N push balances it: constant velocity. After 5 s you stop pushing and friction stops the box.',ar:'صندوق كتلته 25.0 kg ينزلق بسرعة 1.0 m/s و μk = 0.20. FN = 25.0 × 9.8 = 245 N والاحتكاك = 0.20 × 245 = 49 N. دفع 49 N يوازنه: سرعة ثابتة. بعد 5 s تتوقف عن الدفع فيوقفه الاحتكاك.'}},
  {label:{en:'Example 4: double the push',ar:'المثال 4: ضاعف الدفع'},cam:'ride',reset:true,set:{push:98,m:25,surf:4,ptime:3,v0:1,graph:0},play:true,focus:'fbd',
   caption:{en:'Push with 98 N instead: Fnet = 98 − 49 = 49 N, so a = 49 ÷ 25.0 = 2.0 m/s². After 3 s you let go and friction (49 N) slows it to a stop.',ar:'ادفع بقوة 98 N بدلًا من ذلك: Fnet = 98 − 49 = 49 N، إذن a = 49 ÷ 25.0 = 2.0 m/s². بعد 3 s تتركه فيبطئه الاحتكاك (49 N) حتى يتوقف.'}},
  {label:{en:'Let go on oak',ar:'اتركه على البلوط'},cam:'zoom',reset:true,set:{push:0,m:5,surf:0,ptime:8,v0:3,graph:0},play:true,focus:'graph',
   caption:{en:'The box slides at 3.0 m/s with no push. Kinetic friction 25 N slows it: a = −0.52 × 9.8 = −5.1 m/s². It stops after only 0.9 m.',ar:'ينزلق الصندوق بسرعة 3.0 m/s بلا دفع. يبطئه الاحتكاك الحركي 25 N: a = −0.52 × 9.8 = −5.1 m/s². يتوقف بعد 0.9 m فقط.'}},
  {label:{en:'Let go on nonstick',ar:'اتركه على السطح المانع للالتصاق'},cam:'ride',reset:true,set:{push:0,m:5,surf:3,ptime:8,v0:3,graph:0},play:true,focus:'graph',
   caption:{en:'Same speed on nonstick (μk = 0.04): friction is only 2.0 N, a = −0.39 m/s². It slides 11.5 m before it stops.',ar:'السرعة نفسها على سطح مانع للالتصاق (μk = 0.04): الاحتكاك 2.0 N فقط و a = −0.39 m/s². ينزلق 11.5 m قبل أن يتوقف.'}},
  {label:{en:'Table 1: sandpaper',ar:'الجدول 1: ورق الصنفرة'},cam:'observer',reset:true,set:{push:4,m:.8,surf:5,ptime:4,v0:.5,graph:1},play:true,focus:'graph',
   caption:{en:'Eight blocks (FN = 7.84 N) pulled at a steady speed need 4.0 N, one block (0.98 N) needs 0.53 N. Friction is proportional to FN: the slope is μk ≈ 0.51.',ar:'ثماني قطع (FN = 7.84 N) تحتاج 4.0 N لتتحرك بسرعة ثابتة، وقطعة واحدة (0.98 N) تحتاج 0.53 N. الاحتكاك يتناسب مع FN، والميل هو μk ≈ 0.51.'}}],
 ramp:[
  {label:{en:'Example 5: the crate',ar:'المثال 5: الصندوق'},cam:'observer',reset:true,set:{angle:30,obj:0,split:0},play:true,focus:'comp',
   caption:{en:"Tilt the board. Does the 562 N weight change? At 30°, split the weight along and into the board.",ar:"أمِل اللوح. هل يتغيّر وزن الصندوق البالغ 562 N؟ عند 30° حلّل الوزن على امتداد اللوح وعموديًا عليه."}},
  {label:{en:'Raise the board',ar:'ارفع اللوح'},cam:'observer',reset:true,set:{angle:10,obj:1,split:0},play:true,focus:'fbd',
   caption:{en:"Lift the handle slowly. Record the first slip angle, then estimate μs = tan φ.",ar:"ارفع المقبض ببطء. سجّل زاوية بدء الانزلاق، ثم قدّر μs = tan φ."}},
  {label:{en:'Example 6: Ichiko slides',ar:'المثال 6: انزلاق إيتشيكو'},cam:'ride',reset:true,set:{angle:27,obj:2,split:1},play:true,focus:'fbd',
   caption:{en:'Ichiko (45 kg) starts from rest on a 27° slide, μk = 0.23. a = 9.8(sin 27° − 0.23 cos 27°) = 2.4 m/s², so after 1.0 s her speed is 2.4 m/s. She keeps speeding up all the way down.',ar:'تبدأ إيتشيكو (45 kg) من السكون على منحدر زاويته 27° و μk = 0.23. التسارع a = 9.8(sin 27° − 0.23 cos 27°) = 2.4 m/s²، إذن سرعتها بعد 1.0 s هي 2.4 m/s، وتستمر في التسارع حتى الأسفل.'}},
  {label:{en:'Steeper is faster',ar:'الأشد ميلًا أسرع'},cam:'observer',reset:true,set:{angle:35,obj:2,split:1},play:true,focus:'comp',
   caption:{en:'At 35° the downhill part of her weight is bigger and the normal force is smaller, so friction is smaller too. a = 3.8 m/s². She reaches the bottom in 1.9 s.',ar:'عند 35° تكبر مركبة وزنها نحو الأسفل وتصغر القوة العمودية، فيصغر الاحتكاك أيضًا. a = 3.8 m/s²، وتصل إلى الأسفل خلال 1.9 s.'}},
  {label:{en:'Too gentle: she stays',ar:'ميل خفيف: تبقى مكانها'},cam:'zoom',reset:true,set:{angle:15,obj:2,split:1},play:true,focus:'fbd',
   caption:{en:'At 15°, tan 15° = 0.27 is less than μs = 0.30, so static friction can hold her. She does not slide at all.',ar:'عند 15° تكون tan 15° = 0.27 أقل من μs = 0.30، فيستطيع الاحتكاك السكوني إمساكها، ولا تنزلق أبدًا.'}}],
 vectors:[
  {label:{en:'Tip to tail',ar:'من الرأس إلى الذيل'},cam:'observer',reset:true,set:{mode:0,a:15,b:25,ang:90,comp:0},play:true,focus:'work',
   caption:{en:'Walk 15 km east (A), then 25 km north (B). Draw B starting at the tip of A. The resultant R goes from the tail of A to the tip of B: R = √(15² + 25²) = 29 km.',ar:'امشِ 15 km شرقًا (A) ثم 25 km شمالًا (B). ارسم B بدءًا من رأس A. المحصلة R تبدأ من ذيل A وتنتهي عند رأس B: R = √(15² + 25²) = 29 km.'}},
  {label:{en:'Example 1 at 135°',ar:'المثال 1 بزاوية 135°'},cam:'observer',reset:true,set:{mode:0,a:15,b:25,ang:45,comp:0},play:true,focus:'work',
   caption:{en:'Now the angle between A and B, tip to tail, is 135° (B turns 45° from A’s direction). Law of cosines: R² = 15² + 25² − 2(15)(25) cos 135°, so R = 37 km.',ar:'الآن الزاوية بين A و B من الرأس إلى الذيل هي 135°، أي ينحرف B بزاوية 45° عن اتجاه A. قانون جيب التمام: R² = 15² + 25² − 2(15)(25) cos 135°، إذن R = 37 km.'}},
  {label:{en:'Components',ar:'المركبات'},cam:'observer',reset:true,set:{mode:0,a:15,b:25,ang:45,comp:1},play:true,focus:'work',
   caption:{en:'Another way: add the components. Rx = 15 + 25 cos 45° = 32.7 km east and Ry = 25 sin 45° = 17.7 km north. R = √(32.7² + 17.7²) = 37 km again.',ar:'طريقة أخرى: اجمع المركبات. Rx = 15 + 25 cos 45° = 32.7 km شرقًا و Ry = 25 sin 45° = 17.7 km شمالًا. R = √(32.7² + 17.7²) = 37 km مرة أخرى.'}},
  {label:{en:'Example 2: the hike',ar:'المثال 2: الرحلة'},cam:'observer',reset:true,set:{mode:1,a:15,b:25,ang:90,comp:0},play:true,focus:'work',
   caption:{en:'Camp is 15.0 km at 40.0° north of west (grey). You walk 5.0 km north first. From there, camp is 11.5 km west and 4.6 km north: 12.4 km at 22° north of west. Watch the walker reach camp.',ar:'المخيم على بعد 15.0 km باتجاه 40.0° شمال الغرب (الرمادي). تمشي أولًا 5.0 km شمالًا. من هناك يكون المخيم 11.5 km غربًا و 4.6 km شمالًا: 12.4 km باتجاه 22° شمال الغرب. شاهد المتنزه يصل إلى المخيم.'}},
  {label:{en:'Three ropes: balance',ar:'ثلاثة حبال: اتزان'},cam:'observer',reset:true,set:{mode:2,a:15,b:25,ang:90,comp:0},play:true,focus:'work',
   caption:{en:'Two ropes pull a ring with 15 N east and 20 N north. Their resultant is 25 N to the northeast. To keep the ring still, the third rope must pull 25 N the opposite way: the equilibrant.',ar:'يشد حبلان حلقة بقوة 15 N شرقًا و 20 N شمالًا، ومحصلتهما 25 N نحو الشمال الشرقي. لتبقى الحلقة ساكنة يجب أن يشد الحبل الثالث 25 N في الاتجاه المعاكس: القوة الموازِنة.'}}]
};

function makeSpec(baseId,is3d){
 const specId=is3d?baseId+'3d':baseId;
 const tapCb=(id,S,P,info)=>{
  const card=rfCards[specId];if(!card)return;
  if(!id){card.close();return}
  const sc=info&&info.host?info.host.querySelector('.scene'):null;
  const rc=sc?sc.getBoundingClientRect():{left:0,top:0};
  card.lang=rfLang;
  card.open(id,{x:(info.x||0)-rc.left,y:(info.y||0)-rc.top},false);
 };
 const baseMod=baseId==='floor'?FLOOR:baseId==='ramp'?RAMP:VEC;
 const mod={
  init:baseMod.init,
  onParam:baseMod.onParam,
  step:baseMod.step,
  badge:baseMod.badge,
  readout(S,P,L){
   if(tab===specId&&rfLang!==L)changeLanguage(L,specId);
   const A=ar(L),host=$('#p-'+specId),kit=rfKits[specId];
   if(baseId==='floor'){
    const R=surfaceRows[P.surf],N=P.m*G;
    const fricStr=fN(S.f)+(S.f?(S.stat?(A?' سكوني':' static'):(A?' حركي':' kinetic')):'');
    const calc=`${A?'الدفع':'Push'} = ${fN(S.F)}\n${A?'الاحتكاك':'Friction'} Ff = ${fricStr}\nFN = mg = ${fN(N)} · μs·FN = ${fN(R[1]*N)}\na = ${n1(S.a||0)} m/s² · v = ${qn(S.v,2)} m/s · x = ${n1(S.x)} m`;
    if(host&&kit){
     ensureCalmPanel(host,baseId,L,kit,{
      tipEn:is3d?'Tap the box, floor, person, or an arrow in 3D.':'Tap a part to see what it is, or drag the round push handle.',
      tipAr:is3d?'اضغط على الصندوق أو الأرضية أو الشخص أو سهم لتغييره.':'اضغط على جزء لمعرفة معناه، أو اسحب مقبض الدفع الدائري.',
      btns:[
       {id:'p15',en:'15 N',ar:'15 N',active:P.push===15,onClick:()=>syncKnob(kit,'push',15)},
       {id:'p32',en:'32 N',ar:'32 N',active:P.push===32,onClick:()=>syncKnob(kit,'push',32)}
      ],
      presets:[
       {en:'27 N',ar:'27 N',onClick:()=>syncKnob(kit,'push',27)},
       {en:'0 N',ar:'0 N',onClick:()=>syncKnob(kit,'push',0)},
       {en:'Ex. 3 (49 N)',ar:'مثال 3',onClick:()=>applyPreset(kit,{push:49,m:25,surf:4,ptime:5,v0:1,graph:0})},
       {en:'Ex. 4 (98 N)',ar:'مثال 4',onClick:()=>applyPreset(kit,{push:98,m:25,surf:4,ptime:3,v0:1,graph:0})},
       {en:'Oak slide',ar:'انزلاق على بلوط',onClick:()=>applyPreset(kit,{push:0,m:5,surf:0,ptime:8,v0:3,graph:0})},
       {en:'Nonstick',ar:'مانع للالتصاق',onClick:()=>applyPreset(kit,{push:0,m:5,surf:3,ptime:8,v0:3,graph:0})},
       {en:'Table 1',ar:'الجدول 1',onClick:()=>applyPreset(kit,{push:4,m:.8,surf:5,ptime:4,v0:.5,graph:1})}
      ],
      calc
     });
     ensureBelow(host,
      A?'يوازن الاحتكاك السكوني الدفع حتى μs·FN؛ وبعد الانزلاق يصبح الاحتكاك الحركي μk·FN.':'Static friction matches the push up to μs·FN; once sliding, kinetic friction is μk·FN.',
      A?'<b>F</b> الدفع · <b>Ff</b> الاحتكاك · <b>FN</b> القوة العمودية · <b>Fg</b> الوزن · <b>μs, μk</b> معاملا الاحتكاك':'<b>F</b> push · <b>Ff</b> friction · <b>FN</b> normal force · <b>Fg</b> weight · <b>μs, μk</b> friction coefficients',
      L
     );
    }
    return [
     [A?'الاحتكاك Ff':'Friction Ff',isoMix(L,fricStr)],
     [A?'الدفع F':'Push F',isoAr(L,fN(S.F))],
     [A?'السرعة v':'Speed v',isoAr(L,qn(S.v,2)+' m/s')]
    ];
   }
   if(baseId==='ramp'){
    const q=rF(S,P),slipStr=S.firstAngle==null?'—':n1(S.firstAngle)+'°',tStr=n1(S.slide?S.t-(S.t0||0):0)+' s';
    const calc=`θ = ${n1(S.ang)}° · Fg = ${fN(q.W)}\nFx = −${fN(q.par)} · Fy = −${fN(q.N)}\nFN = ${fN(q.N)} · Ff = ${fN(q.f)}\n${A?'أول انزلاق':'First slip'}: ${slipStr} · v = ${qn(S.v,2)} m/s · t = ${tStr}`;
    if(host&&kit){
     ensureCalmPanel(host,baseId,L,kit,{
      tipEn:is3d?'Tap the box, ramp, or a force arrow in 3D.':'Tap a part, or drag the round handle at the end of the ramp.',
      tipAr:is3d?'اضغط على الصندوق أو المنحدر أو سهم قوة.':'اضغط على جزء، أو اسحب المقبض الدائري عند طرف المنحدر.',
      btns:[
       {id:'split',en:P.split?'Split weight: On':'Split weight',ar:P.split?'تحليل الوزن: ظاهر':'تحليل الوزن',active:P.split===1,onClick:()=>syncKnob(kit,'split',P.split?0:1)},
       {id:'ichiko',en:'Ichiko 27°',ar:'إيتشيكو 27°',active:P.obj===2&&P.angle===27,onClick:()=>applyPreset(kit,{angle:27,obj:2,split:1})}
      ],
      presets:[
       {en:'Ex. 5 Crate 30°',ar:'مثال 5 (30°)',onClick:()=>applyPreset(kit,{angle:30,obj:0,split:1})},
       {en:'Tilt box 10°',ar:'صندوق الإمالة',onClick:()=>applyPreset(kit,{angle:10,obj:1,split:0})},
       {en:'Ichiko 35°',ar:'إيتشيكو 35°',onClick:()=>applyPreset(kit,{angle:35,obj:2,split:1})},
       {en:'Ichiko 15°',ar:'إيتشيكو 15°',onClick:()=>applyPreset(kit,{angle:15,obj:2,split:1})}
      ],
      calc
     });
     ensureBelow(host,
      A?'حلّل الوزن إلى Fx على امتداد المنحدر و Fy عموديًا عليه؛ ينزلق الجسم عندما يتجاوز tan θ معامل μs.':'Split weight into Fx along the ramp and Fy into it; sliding starts when tan θ > μs.',
      A?'<b>θ</b> الزاوية · <b>Fg</b> الوزن · <b>Fx, Fy</b> مركبتا الوزن · <b>FN</b> القوة العمودية · <b>Ff</b> الاحتكاك':'<b>θ</b> angle · <b>Fg</b> weight · <b>Fx, Fy</b> weight parts · <b>FN</b> normal force · <b>Ff</b> friction',
      L
     );
    }
    return [
     [A?'زاوية المنحدر θ':'Ramp angle θ',isoAr(L,n1(S.ang)+'°')],
     [A?'على امتداد المنحدر Fx':'Along ramp Fx',isoAr(L,'−'+fN(q.par))],
     [A?'الاحتكاك Ff':'Friction Ff',isoAr(L,fN(q.f))]
    ];
   }
   // vectors
   const d=vData(P),rCamp=Math.hypot(...TOCAMP),angCamp=deg(Math.atan2(TOCAMP[1],-TOCAMP[0]));
   let calc,rows;
   if(P.mode===1){
    const campTxt='15.0 km, 40.0° '+(A?'شمال الغرب':'N of W'),walkTxt='5.0 km '+(A?'شمالًا':'north'),toTxt=n1(rCamp)+' km, '+n1(angCamp)+'° '+(A?'شمال الغرب':'N of W');
    calc=`${A?'المخيم':'Camp'}: ${campTxt}\n${A?'المشي':'Walk'}: ${walkTxt}\n${A?'غربًا':'West'}: ${n1(-TOCAMP[0])} km · ${A?'شمالًا':'North'}: ${n1(TOCAMP[1])} km\n${A?'إلى المخيم الآن':'To camp now'}: ${toTxt}`;
    rows=[[A?'إلى المخيم الآن':'To camp now',isoMix(L,toTxt)],[A?'غربًا':'West',isoAr(L,n1(-TOCAMP[0])+' km')],[A?'شمالًا':'North',isoAr(L,n1(TOCAMP[1])+' km')]];
   }else if(P.mode===2){
    const r1='15 N '+(A?'شرقًا':'east'),r2='20 N '+(A?'شمالًا':'north'),res='25 N, 53° '+(A?'شمال الشرق':'N of E'),eq='25 N '+(A?'جنوب غرب':'southwest');
    calc=`${A?'الحبل 1':'Rope 1'}: ${r1} · ${A?'الحبل 2':'Rope 2'}: ${r2}\n${A?'المحصلة':'Resultant'}: ${res}\n${A?'الموازِنة':'Equilibrant'}: ${eq}`;
    rows=[[A?'المحصلة R':'Resultant R',isoMix(L,res)],[A?'الموازِنة':'Equilibrant',isoMix(L,eq)],[A?'الحبلان':'Ropes 1 & 2',isoMix(L,A?`${r1}، ${r2}`:`${r1}, ${r2}`)]];
   }else{
    const aTxt=P.a+' km '+(A?'شرقًا':'east'),bTxt=P.b+' km, '+P.ang+'° '+(A?'عن A':'from A'),dirT=n1(d.dir)+'° '+(A?'شمال الشرق':'N of E'),xyT=n1(d.Rv[0])+', '+n1(d.Rv[1])+' km';
    calc=`A = ${aTxt} · B = ${bTxt}\n${A?'الزاوية':'Angle'} = ${n1(d.inner)}°\nR² = ${P.a}² + ${P.b}² − 2(${P.a})(${P.b}) cos ${n1(d.inner)}°\nR = ${n1(d.R)} km · ${dirT}\nRx, Ry = ${xyT}`;
    rows=[[A?'المحصلة R':'Resultant R',isoAr(L,n1(d.R)+' km')],[A?'اتجاه R':'Direction of R',isoMix(L,dirT)],['Rx, Ry',isoAr(L,xyT)]];
   }
   if(host&&kit){
    ensureCalmPanel(host,baseId,L,kit,{
     tipEn:is3d?'Tap any vector arrow, camp, or ring on the 3D map.':'Tap a vector arrow, or drag the round handles on A and B.',
     tipAr:is3d?'اضغط على أي سهم متجه أو المخيم أو الحلقة على الخريطة.':'اضغط على متجه، أو اسحب المقبضين الدائريين عند رأسي A و B.',
     btns:[
      {id:'nextEx',en:'Next example',ar:'المثال التالي',onClick:()=>syncKnob(kit,'mode',(P.mode+1)%3)},
      {id:'comp',en:P.comp?'Components: On':'Components',ar:P.comp?'المركبات: ظاهرة':'المركبات',active:P.comp===1,onClick:()=>syncKnob(kit,'comp',P.comp?0:1)}
     ],
     presets:[
      {en:'Tip to tail 90°',ar:'رأس إلى ذيل 90°',onClick:()=>applyPreset(kit,{mode:0,a:15,b:25,ang:90,comp:0})},
      {en:'Ex. 1 (135°)',ar:'مثال 1 (135°)',onClick:()=>applyPreset(kit,{mode:0,a:15,b:25,ang:45,comp:0})},
      {en:'Ex. 2 Hike',ar:'مثال 2 الرحلة',onClick:()=>applyPreset(kit,{mode:1,a:15,b:25,ang:90,comp:0})},
      {en:'Three ropes',ar:'ثلاثة حبال',onClick:()=>applyPreset(kit,{mode:2,a:15,b:25,ang:90,comp:0})}
     ],
     calc
    });
    ensureBelow(host,
     A?'لجمع متجهين ضع ذيل الثاني عند رأس الأول؛ وتمتد المحصلة R من البداية إلى النهاية.':'To add vectors, place each tail at the previous tip; R runs from start to finish.',
     A?'<b>A, B</b> المتجهان · <b>R</b> المحصلة · <b>Rx, Ry</b> المركبتان · <b>θ</b> الزاوية':'<b>A, B</b> vectors · <b>R</b> resultant · <b>Rx, Ry</b> components · <b>θ</b> angle',
     L
    );
   }
   return rows;
  },
  draw2d(x,V,C,S,P){
   if(baseId==='floor')drawFloor2D(x,V,C,S,P,rfLang,!is3d);
   else if(baseId==='ramp')drawRamp2D(x,V,C,S,P,rfLang,!is3d);
   else drawVec2D(x,V,C,S,P,rfLang,!is3d);
  },
  three:is3d?(baseId==='floor'?makeFloorThree(specId,tapCb):baseId==='ramp'?makeRampThree(specId,tapCb):makeVecThree(specId,tapCb)):null
 };
 return {
  id:specId,title:tabTitles[specId],lang:rfLang,params:PARAMS[baseId],
  ui:UI_CAMS[baseId],
  beats:is3d?BEATS[baseId]:[],
  cam:'observer',no3d:!is3d,alt:ALT_TXT[baseId],
  module:mod
 };
}

const specs={};
for(const baseId of ['floor','ramp','vectors']){
 specs[baseId+'3d']=makeSpec(baseId,true);
 specs[baseId]=makeSpec(baseId,false);
}

/* ---------- Language & chrome synchronization ---------- */
function syncChromeLang(L){
 document.documentElement.lang=L;
 const tagEl=document.querySelector('.tb-tag');if(tagEl)tagEl.textContent=tr(L,'Physics · G10','الفيزياء · الصف العاشر');
 const h1=document.querySelector('.topbar h1');if(h1)h1.textContent=tr(L,'Ramp and Friction','السطح المائل والاحتكاك');
 const toolLabels={fs:word('Full screen','ملء الشاشة'),theme:isDark()?word('Light','فاتح'):word('Dark','داكن')};
 for(const [tool,name] of Object.entries(toolLabels)){const span=document.querySelector('[data-tool="'+tool+'"] span');if(span)span.textContent=name[L]}
 const guide=document.querySelector('.lg-btn .gtxt');if(guide)guide.textContent=tr(L,'Guide','الدليل');
 document.querySelectorAll('[data-tab]').forEach(b=>{if(tabTitles[b.dataset.tab])b.textContent=tabTitles[b.dataset.tab][L]});
 const nav=document.querySelector('.lg-nav');
 if(nav){
  nav.setAttribute('dir',ar(L)?'rtl':'ltr');
  const rst=nav.querySelector('.btn-reset');if(rst){rst.title=tr(L,'Reset','إعادة الضبط');rst.setAttribute('aria-label',rst.title)}
  nav.querySelectorAll('.ph').forEach(b=>{
   const key=b.dataset.ph||b.dataset.screen,t=tabTitles[key];
   if(t&&b.lastChild&&b.lastChild.nodeType===3)b.lastChild.nodeValue=t[L];
  });
 }
 document.querySelectorAll('.lg-home .card').forEach(b=>{
  const t=tabTitles[b.dataset.ph],bold=b.querySelector('b');
  if(t&&bold)bold.textContent=t[L];
 });
 if(window.LAB&&LAB.screens){LAB.screens.forEach(entry=>{if(tabTitles[entry.id])entry.name=tabTitles[entry.id][L]})}
 const chalIn=document.querySelector('#p-chal .solo-in');if(chalIn)chalIn.dir=ar(L)?'rtl':'ltr';
 if(viewSwitch)viewSwitch.label();
}
function changeLanguage(L,origin){
 rfLang=L;
 Object.entries(rfKits).forEach(([id,kit])=>{kit.state.lang=L;if(id!==origin)kit.setLang(L)});
 Object.values(rfCards).forEach(c=>c.refresh(L));
 for(const spec of Object.values(specs))spec.lang=L;
 syncChromeLang(L);
}
function mountIfNeeded(id){
 if(!specs[id]||rfKits[id])return;
 const host=$('#p-'+id);if(!host)return;
 const is3d=id.endsWith('3d'),baseId=is3d?id.slice(0,-2):id;
 const kit=SimKit.mount(host,specs[id]);
 rfKits[id]=kit;kit.base={...kit.P};
 const card=makeCardCtrl(host,(partId,L)=>cardDataFor(baseId,kit,partId,L),()=>kit.draw&&kit.draw());
 card.lang=rfLang;
 rfCards[id]=card;
 if(!is3d)rfBoards[id]=createTapBoard(host,card,parts2dFor(baseId,kit));
 kit.setLang(rfLang);
}
function drawAll(){
 if(!C.ink)readColors();
 const activeId=tab==='intro'?'floor3d':tab;
 if(specs[activeId])mountIfNeeded(activeId);
 for(const id of Object.keys(specs)){
  if(rfKits[id])rfKits[id].setActive(activeId===id);
  if(activeId!==id&&rfCards[id])rfCards[id].close();
 }
 syncChromeLang(rfLang);
}
window.__rfScreen=function(id){
 if(id&&id!=='chal')tab=id==='intro'?'floor3d':id;
 else if(id==='chal')tab='chal';
 drawAll();
 if(viewSwitch)viewSwitch.mount();
};

/* ---------- challenge (book examples; verbatim from main) ---------- */
const GEN=[
 ()=>['You push a box sideways and it stays still. You increase the push, but the box still does not move. What changes?',['Static friction increases to match the push','Static friction stays at μs FN','Kinetic friction increases','The normal force increases'],0,'The box stays still, so ΣFx = 0. Static friction matches the push.'],
 ()=>{const [name,ms,mk]=pick(surfaceRows.slice(0,4));
  return ['Which pair gives μs and μk for '+name.en.toLowerCase()+'?',[ms+' / '+mk,...surfaceRows.slice(0,4).filter(row=>row[0]!==name).map(row=>row[1]+' / '+row[2])],0,'The first number gives Ff,s,max/FN. The second gives Ff,k/FN.'];},
 ()=>['The sandpaper stack has FN = 7.84 N and kinetic friction 4.0 N. Estimate μk from this point.',['0.51','1.96','0.54','4.0'],0,'μk = Ff,k ÷ FN = 4.0 ÷ 7.84 ≈ 0.51.'],
 ()=>['A 25.0 kg box slides at a constant 1.0 m/s on a level floor. μk = 0.20. What horizontal push keeps it moving?',['49 N','245 N','25 N','0 N'],0,'FN = mg = 25.0 × 9.8 = 245 N. At constant speed, push = μk FN = 49 N.'],
 ()=>['The same 25.0 kg box is sliding. The push is now 98 N and friction is 49 N. What is its acceleration?',['2.0 m/s² forward','3.9 m/s² forward','2.0 m/s² backward','0 m/s²'],0,'Fnet = 98 − 49 = 49 N forward. a = 49 ÷ 25.0 ≈ 2.0 m/s².'],
 ()=>['A 562 N crate is on a 30.0° ramp. Positive x is uphill and positive y is away from the surface. What are Fx and Fy for its weight?',['−281 N, −487 N','−487 N, −281 N','+281 N, +487 N','−562 N, 0 N'],0,'Fx = −562 sin 30.0° = −281 N. Fy = −562 cos 30.0° ≈ −487 N.'],
 /* OWN NUMBERS: 17°–21° is the book's trial range */
 ()=>{const angle=pick([17,19,21]),mu=Math.tan(rad(angle));
  return ['A box is just about to slip at '+angle+'°. Estimate μs.',[qn(mu),qn(Math.sin(rad(angle))),qn(Math.cos(rad(angle))),qn(1/mu)],0,'At the slip angle mg sin φ = μs mg cos φ, so μs = tan '+angle+'° ≈ '+qn(mu)+'.'];},
 ()=>['Ichiko (45 kg) starts from rest on a 27° slide. μk = 0.23. What is her speed after 1.0 s?',['2.4 m/s','4.4 m/s','6.5 m/s','9.8 m/s'],0,'a = 9.8(sin 27° − 0.23 cos 27°) ≈ 2.4 m/s². v = a × 1.0 s ≈ 2.4 m/s.'],
 ()=>{const th=pick([90,135]),R=Math.round(Math.sqrt(850-750*Math.cos(rad(th)))),bad=Math.round(Math.sqrt(850+750*Math.cos(rad(th))));
  return ['A 15 km displacement and a 25 km displacement are drawn tip to tail. The angle between them is '+th+'°. How long is the resultant?',[R+' km','40 km','10 km',(bad===R?(th===90?'20':'18'):bad)+' km'],0,'Law of cosines: R² = 15² + 25² − 2(15)(25) cos '+th+'°, so R ≈ '+R+' km.'];},
 ()=>['Camp is 15.0 km at 40.0° north of west. You walk 5.0 km north. How far and in which direction is camp now?',['12.4 km at 22° north of west','12.4 km at 22° south of west','10.0 km at 40.0° north of west','15.0 km at 40.0° north of west'],0,'Camp is 11.5 km west and 15.0 sin 40.0° − 5.0 ≈ 4.6 km north. Use the hypotenuse and tan⁻¹(4.6 ÷ 11.5).'],
 ()=>['You draw A and B tip to tail. Where does the arrow for A + B go?',['From the tail of A to the tip of B','From the tip of B to the tail of A','From the tip of A to the tip of B','From the tail of A to the tip of A'],0,'The total displacement joins the start of the first move to the end of the last move.'],
 /* OWN NUMBERS: perpendicular rope tensions for the equilibrium example */
 ()=>['Two ropes pull a ring with 15 N east and 20 N north. What must the third rope do to keep the ring at rest?',['Pull with 25 N southwest','Pull with 25 N northeast','Pull with 35 N southwest','Pull with 5 N southwest'],0,'The resultant is √(15² + 20²) = 25 N toward the northeast. The equilibrant is equal and opposite.']];

/* VIEW SWITCH (Mr Khaled, Dec 19): one page per topic. Each topic shows ONE view at a time, 2D or 3D,
   with a 2D/3D switch on the view and in full screen. Old links (#floor, #ramp, #vectors) open 2D. */
var viewSwitch=(()=>{
 const to2={floor3d:'floor',ramp3d:'ramp',vectors3d:'vectors'};
 const to3={floor:'floor3d',ramp:'ramp3d',vectors:'vectors3d'};
 const KEY='ramp:view',root=document.documentElement,t=(en,arb)=>tr(rfLang,en,arb);
 let mode='3d';try{mode=localStorage.getItem(KEY)==='2d'?'2d':'3d'}catch(e){}
 const screen=()=>root.dataset.screen||'';
 const save=v=>{mode=v;try{localStorage.setItem(KEY,v)}catch(e){}};
 const isFull=()=>!!(document.fullscreenElement||document.querySelector('.screen.sk-expanded')||root.classList.contains('rf-full'));
 function fireResize(){
  requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
  setTimeout(()=>window.dispatchEvent(new Event('resize')),120);
 }
 function pill(){
  const g=document.createElement('div');g.className='rf-view';g.setAttribute('role','group');
  g.innerHTML='<button type="button" data-view="2d">2D</button><button type="button" data-view="3d">3D</button>';
  g.addEventListener('pointerdown',e=>e.stopPropagation());
  g.addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)go(b.dataset.view)});
  return g;
 }
 function fullButton(){
  const b=document.createElement('button');b.type='button';b.className='rf-full-btn';
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg><span></span>';
  b.addEventListener('pointerdown',e=>e.stopPropagation());
  b.onclick=()=>{if(isFull())leave();else enter2d()};
  return b;
 }
 function stage(){return document.querySelector('.screen.rf-2d:not([hidden]) .play')}
 function enter2d(){
  const st=stage();if(!st)return;
  root.classList.add('rf-full');st.classList.add('rf-full-on');
  if(document.fullscreenEnabled&&st.requestFullscreen)st.requestFullscreen().catch(()=>{});
  label();fireResize();
 }
 async function leave(){
  if(document.fullscreenElement){try{await document.exitFullscreen()}catch(e){}}
  document.querySelectorAll('dialog[open]').forEach(d=>{if(d.querySelector('.screen.sk-expanded'))d.close()});
  root.classList.remove('rf-full');document.querySelectorAll('.rf-full-on').forEach(e=>e.classList.remove('rf-full-on'));
  label();fireResize();
 }
 // The other view opens with the same values. From 2D to 3D only the values the student changed are taken, so an untouched story stays as written.
 function carry(from,to){
   const a=rfKits[from],b=rfKits[to];if(!a||!b||a===b)return;
   for(const {id} of PARAMS[to2[to]||to])if((to2[from]||a.P[id]!==a.base[id])&&b.P[id]!==a.P[id])syncKnob(b,id,a.P[id]);
   a.base={...a.P};b.base={...b.P};
 }
 async function go(v){
  const cur=screen(),base=cur==='intro'?'floor3d':cur;
  const next=v==='2d'?to2[base]||(to3[base]&&base):to3[base]||(to2[base]&&base);
  save(v);if(!next||next===cur){label();return}
  const full=isFull();
  if(full)await leave();
  if(location.hash.slice(1)!==next)location.hash=next;
  await new Promise(r=>setTimeout(r,100));
  mount();carry(base,next);
  if(full){
   if(v==='3d')document.querySelector('.screen:not([hidden]) .sk-expand')?.click();
   else enter2d();
  }
  label();
 }
 function label(){
  const cur=screen();
  if(cur==='intro'||to2[cur])save('3d');else if(to3[cur])save('2d');
  document.querySelectorAll('.rf-view').forEach(g=>{
   g.setAttribute('aria-label',t('View','العرض'));
   g.querySelectorAll('[data-view]').forEach(b=>{
    const on=b.dataset.view===mode;b.setAttribute('aria-pressed',String(on));
    b.title=b.dataset.view==='2d'?t('Flat drawing','رسم مسطّح'):t('3D model','نموذج ثلاثي الأبعاد');
   });
  });
  const full=root.classList.contains('rf-full');
  document.querySelectorAll('.rf-full-btn').forEach(b=>{
   const s=full?t('Exit full screen','الخروج من ملء الشاشة'):t('Full screen','ملء الشاشة');
   const sp=b.querySelector('span');if(sp)sp.textContent=s;
   const path=b.querySelector('path');
   if(path)path.setAttribute('d',full?'M9 4v5H4M15 4v5h5M20 15h-5v5M4 15h5v5':'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5');
   b.setAttribute('aria-label',s);b.title=s;
  });
 }
 function mount(){
  document.querySelectorAll('.screen.rf-3d .scene').forEach(sc=>{if(!sc.querySelector('.rf-view'))sc.append(pill())});
  document.querySelectorAll('.screen.rf-2d .scene').forEach(sc=>{
   if(sc.previousElementSibling?.classList.contains('rf-bar'))return;
   const row=document.createElement('div');row.className='rf-bar';row.append(pill(),fullButton());sc.before(row);
  });
  label();
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('.lg-nav [data-ph],.lg-home [data-ph]');if(!b)return;
  const id=b.dataset.ph,want=mode==='2d'?to2[id]:to3[id];
  if(want&&want!==id){e.preventDefault();e.stopPropagation();document.querySelector('.lg-home')?.remove();location.hash=want}
 },true);
 document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement&&root.classList.contains('rf-full')){
   root.classList.remove('rf-full');document.querySelectorAll('.rf-full-on').forEach(e=>e.classList.remove('rf-full-on'));label();fireResize();
  }
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('rf-full')&&!document.fullscreenElement)leave()});
 new MutationObserver(()=>{mount()}).observe(root,{attributes:true,attributeFilter:['data-screen','lang']});
 return {mount,label};
})();

addEventListener('resize',drawAll);
readColors();nextQ();themeLabel();drawAll();
setTimeout(viewSwitch.mount,0);
