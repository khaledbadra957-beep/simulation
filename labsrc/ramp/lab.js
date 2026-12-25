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
 ex:word('Your exercise','تمرينك'),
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
 EXL.show(tab==='ex');
 syncChromeLang(rfLang);
}
window.__rfScreen=function(id){
 if(id&&id!=='chal')tab=id==='intro'?'floor3d':id;
 else if(id==='chal')tab='chal';
 drawAll();
 if(viewSwitch)viewSwitch.mount();
};

const EXL=(()=>{
/* ======================= YOUR EXERCISE =======================
   Five kinds of exercise with friction, ramps and vectors. solve-kit.js finds the way through the equations of solve-phys.js.
   SI units and degrees inside (vectors keep the student's own unit). */
const {accEqs,lin,sum,prod,rules,V_,two,REST,twoNote,nice,lab_,postLabel,subText,sn,cs,turn,parts,trig,NOANG,compassText}=SolvePhys,xN=v=>SolveKit.fmt(v,3);
const neg=v=>v!==undefined&&v<-1e-9,EPS=1e-9;
const MASS=[k=>['m','m1','m2'].some(i=>k[i]!==undefined&&!(k[i]>0)),'A mass would be zero or negative. Check the sizes and the signs.','تصبح إحدى الكتل صفرًا أو سالبة. راجع المقادير والإشارات.'],
 TIME=[k=>neg(k.t),'The time would be negative. Check the signs.','يصبح الزمن سالبًا. راجع الإشارات.'],
 MU=[k=>neg(k.muk)||neg(k.mus)||neg(k.f),'The friction would be negative. Check your numbers.','يصبح الاحتكاك سالبًا. راجع الأعداد.'],
 GRAV=[k=>neg(k.g)||neg(k.Fg),'g would be negative. Check your numbers.','تصبح g سالبة. راجع الأعداد.'],
 ANG=[k=>['th','t1','t2'].some(i=>k[i]!==undefined&&(k[i]<-EPS||k[i]>90+EPS)),'The angle must be from 0° to 90°.','يجب أن تكون الزاوية بين 0° و 90°.'];
const NOA={en:'With a = 0 the forces must balance, so F_net must be 0.',ar:'عندما يكون a = 0 تتزن القوى، فيجب أن تكون F_net = 0.'};
const second=()=>prod('Fn','F_net','m','m','a','a',NOA),wEq=()=>prod('Fg','F_g','m','m','g','g');
const P0={min0:true},MORE={group:'more'},vMass=()=>V_('m','m','Mass','الكتلة','mass',P0),vG=()=>V_('g','g','Gravity','تسارع الجاذبية','grav',{min0:true,val:'9.8'}),vA=(en,ar)=>V_('a','a',en||'Acceleration',ar||'التسارع','acc'),vFg=()=>V_('Fg','F_g','Weight','الوزن','force',P0),vFN=()=>V_('FN','F_N','Normal force','القوة العمودية','force',P0),vNet=()=>V_('Fn','F_net','Net force','القوة المحصلة','force');
const vMk=x=>V_('muk','μ_k','Coefficient of kinetic friction','معامل الاحتكاك الحركي','',{...P0,...x}),vMs=x=>V_('mus','μ_s','Coefficient of static friction','معامل الاحتكاك السكوني','',{...P0,...x});
const vMot=(rest,en,ar)=>(rest?[]:[V_('vi','v_i','Start velocity','السرعة الابتدائية','vel',MORE)]).concat([V_('vf','v_f','End velocity','السرعة النهائية','vel',MORE),V_('t','t','Time','الزمن','time',{min0:true,group:'more'}),V_('dx','Δx',en||'Distance moved',ar||'المسافة المقطوعة','len',MORE)]);
const same=(a,as,b,bs)=>lin(`${as} = ${bs}`,[a,b],k=>[k[a],k[b]],{[a]:[bs,`{${b}}`,k=>k[b]],[b]:[as,`{${a}}`,k=>k[a]]});
/* find θ in a·sin θ + b·cos θ = c. tx = the equation, nt = the same with numbers */
const ang=(tx,nt,a,b,c)=>(k,N)=>{const v=trig(a(k),b(k),c(k));return v===null?null:v.length?{eq:1,f:tx,n:nt.replace(/\{(\w+)\}/g,(m,i)=>N(i)),v}:{v:[],no:NOANG}};
/* it stays or it slides: friction that starts from rest. X = the force along the surface */
const checkEqs=(X,xs)=>[{t:'f = μ_k F_N',v:['f','muk','FN',X,'fmax'],r:k=>k[X]>k.fmax*(1+EPS)?[k.f,k.muk*k.FN]:[0,0],s:{f:(k,N)=>k[X]>k.fmax*(1+EPS)?{f:'μ_k F_N',mid:{en:`${xs} is bigger than f_max, so it slides.`,ar:`${xs} أكبر من f_max، لذلك ينزلق الجسم.`},n:`${N('muk')} × ${N('FN')}`,v:[k.muk*k.FN]}:null}},
 {t:'f = '+xs,v:['f',X,'fmax'],r:k=>k[X]>k.fmax*(1+EPS)?[0,0]:[k.f,k[X]],s:{f:(k,N)=>k[X]>k.fmax*(1+EPS)?{v:[],no:{ask:1,en:`It slides: ${xs} = ${xN(k[X])} N is bigger than f_max = ${xN(k.fmax)} N. Now type μ_k too.`,ar:`ينزلق الجسم: ${xs} = ${xN(k[X])} N أكبر من f_max = ${xN(k.fmax)} N. اكتب الآن μ_k أيضًا.`}}:{f:xs,mid:{en:`${xs} is not bigger than f_max, so it stays at rest.`,ar:`${xs} ليست أكبر من f_max، لذلك يبقى الجسم ساكنًا.`},n:N(X),v:[k[X]]}}},
 {t:'a = 0',v:['t','a','dx'],s:{t:k=>Math.abs(k.a)<1e-12&&k.dx?{v:[],no:{en:'It stays at rest, so it never moves this far.',ar:'يبقى الجسم ساكنًا، فلا يقطع هذه المسافة أبدًا.'}}:null}}];
const vChk=()=>[vMs({nf:1}),vMk({nf:1}),V_('fmax','f_max','Biggest static friction','أكبر احتكاك سكوني','force',P0),V_('f','f','Friction on the object','الاحتكاك المؤثر في الجسم','force',P0)],noFind=(a,...ids)=>a.map(v=>ids.includes(v.id)?{...v,nf:1}:v);

/* 1 · an object on a level floor */
function floorSetup(o){const ev=o.ev||'slide',no=ev==='coast',an=!no&&(o.dir||'level')!=='level',s=o.dir==='down'?-1:1,st=ev==='slip',ck=ev==='check',X=an?'Fx':'F',xs=an?'F_x':'F',mu=st?'mus':'muk',ms=st?'μ_s':'μ_k',fs=ck?'f':st?'f_s':'f_k',P=s>0?' + ':' − ',M=s>0?' − ':' + ';
 const cS=k=>an?cs(k.th)+s*k[mu]*sn(k.th):1,A=k=>st?0:k.a,W=k=>k[mu]*k.g+A(k);
 let vars=(no?[]:[V_('F','F',an&&s<0?'Push':'Push or pull',an&&s<0?'قوة الدفع':'قوة الدفع أو السحب','force',P0)]).concat(an?[V_('th','θ',s>0?'Angle above the floor':'Angle below the horizontal',s>0?'الزاوية فوق الأفقي':'الزاوية تحت الأفقي','ang',P0)]:[],[vMass(),vG()],ck?vChk():[st?vMs():vMk(),V_('f',fs,st?'Friction (the biggest)':'Kinetic friction',st?'الاحتكاك (أكبر قيمة)':'الاحتكاك الحركي','force',P0)],[vFN(),vFg()],st?[]:[vNet(),vA()],an?[V_('Fx','F_x','Part of F along the floor','مركبة F الأفقية','force',MORE),V_('Fy','F_y',s>0?'Part of F, up':'Part of F, down',s>0?'مركبة F إلى أعلى':'مركبة F إلى أسفل','force',MORE)]:[],st?[]:vMot(ck));
 if(ck)vars=noFind(vars,'F','th','m','g');
 const eqs=(an?parts('F','F','th','θ','Fx','F_x','Fy','F_y'):[]).concat([wEq(),an?sum('FN','F_N',[['Fg',1,'F_g'],['Fy',-s,'F_y']]):same('FN','F_N','Fg','F_g')]);
 if(ck)eqs.push(prod('fmax','f_max','mus','μ_s','FN','F_N',null,' '),...checkEqs(X,xs));else eqs.push(prod('f',fs,mu,ms,'FN','F_N',null,' '));
 if(st)eqs.push(same('f','f_s',X,xs));else eqs.push(sum('Fn','F_net',(no?[]:[[X,1,xs]]).concat([['f',-1,fs]])),second(),...accEqs());
 if(!ck){const as=st?'':'a + ',an_=st?'':'{a} + ',ids=(no?[]:['F']).concat(an?['th']:[],no?[]:['m'],[mu,'g'],st?[]:['a']),B=an?`(cos θ${P}${ms} sin θ)`:'',Bn=an?` × (cos {th}°${P}{${mu}} × sin {th}°)`:'',R=st?`μ_s mg`:`m(a + ${ms} g)`,Rk=st?'μ_s g':`(a + ${ms} g)`,Rn=st?`{${mu}} × {g}`:`({a} + {${mu}} × {g})`;
  if(no)eqs.push(lin('a = −μ_k g',ids,k=>[k.a,-k.muk*k.g],{a:['−μ_k g','−{muk} × {g}',k=>-k.muk*k.g],muk:['−a ÷ g','−{a} ÷ {g}',k=>-k.a/k.g],g:['−a ÷ μ_k','−{a} ÷ {muk}',k=>-k.a/k.muk]}));
  else{const S={F:[R+(an?` ÷ ${B}`:''),`{m} × ${Rn}`+(an?` ÷ (cos {th}°${P}{${mu}} × sin {th}°)`:''),k=>k.m*W(k)/cS(k)],m:[`F${B} ÷ ${st?'(μ_s g)':Rk}`,`{F}${Bn} ÷ ${st?`(${Rn})`:Rn}`,k=>k.F*cS(k)/W(k)],
    [mu]:[an?`(F cos θ${st?'':' − ma'}) ÷ (mg${M}F sin θ)`:st?'F ÷ (mg)':'(F − ma) ÷ (mg)',!an&&st?'{F} ÷ ({m} × {g})':an?`({F} × cos {th}°${st?'':' − {m} × {a}'}) ÷ ({m} × {g}${M}{F} × sin {th}°)`:`({F}${st?'':' − {m} × {a}'}) ÷ ({m} × {g})`,k=>(k.F*(an?cs(k.th):1)-k.m*A(k))/(k.m*k.g-(an?s*k.F*sn(k.th):0))],
    g:[`(F${B} ÷ m${st?'':' − a'}) ÷ ${ms}`,`({F}${Bn} ÷ {m}${st?'':' − {a}'}) ÷ {${mu}}`,k=>(k.F*cS(k)/k.m-A(k))/k[mu]]};
   if(!st)S.a=[`F${B} ÷ m − ${ms} g`,`{F}${Bn} ÷ {m} − {${mu}} × {g}`,k=>k.F*cS(k)/k.m-k[mu]*k.g];
   const e=lin(`F${B} = ${R}`,ids,k=>[k.F*cS(k),k.m*W(k),k.m*k[mu]*k.g],S);if(an)e.s.th=ang(`cos θ${P}${ms} sin θ = ${R} ÷ F`,`cos θ${P}{${mu}} × sin θ = {m} × ${Rn} ÷ {F}`,k=>s*k[mu],()=>1,k=>k.m*W(k)/k.F);eqs.push(e)}}
 return {vars,eqs,find:st?'F':ck?'f':'a',fixed:ck?{vi:0}:{},cfg:{ev,no,an,s,st,ck,X,fs},assume:no?[{id:'vf',v:0,if:k=>k.vi!==undefined,why:{en:'It slides until it stops:',ar:'ينزلق حتى يتوقف:'},soft:1}]:[],
  ...rules(MASS,ANG,GRAV,[k=>neg(k.FN),'The pull would lift the object off the floor. Use a smaller force or a smaller angle.','قوة السحب ترفع الجسم عن الأرض. استخدم قوة أصغر أو زاوية أصغر.'],
   [k=>neg(k.F)||k.F===0&&st&&k.mus>0,s<0&&an?'At this angle the push also presses the object into the floor, so no push can move it.':'The force would be zero or point the other way. Check your numbers.',s<0&&an?'عند هذه الزاوية تضغط القوة الجسم على الأرض أيضًا، فلا تستطيع أي قوة دفع أن تحركه.':'تصبح القوة صفرًا أو في الاتجاه المعاكس. راجع الأعداد.'],MU,TIME,
   [k=>!st&&!ck&&k.f>EPS&&k.a<-EPS&&k.vi===0,'From rest, friction cannot start a motion. The object stays at rest. Try “From rest: does it move?”.','من السكون لا يستطيع الاحتكاك أن يبدأ الحركة، فيبقى الجسم ساكنًا. جرّب «من السكون: هل يتحرك؟».'],
   [k=>!ck&&k.f>EPS&&(neg(k.vi)||neg(k.vf)),'Friction stops the object before this. It does not push it back.','يوقف الاحتكاك الجسم قبل ذلك، ولا يدفعه إلى الخلف.'])}}

/* 2 · an object on a ramp. d = +1: it moves (or wants to move) down the ramp; e = +1: the force F helps this motion */
function rampSetup(o){const ev=o.ev||'down',ck=ev==='check',st=ev==='sdown'||ev==='sup',d=ev==='up'||ev==='sup'?-1:1,fr=st||ck||(o.fr||'yes')==='yes',Fd=ck?'none':ev==='sup'?'up':o.F||'none',has=Fd!=='none',e=has?(Fd==='dn'?d:-d):0,mu=st?'mus':'muk',ms=st?'μ_s':'μ_k',fs=ck?'f':st?'f_s':'f_k',G=d>0?'':'−';
 let vars=[vMass(),V_('th','θ','Angle of the ramp','زاوية السطح المائل','ang',P0),vG()].concat(has?[V_('F','F',Fd==='up'?'Force up the ramp':'Force down the ramp',Fd==='up'?'قوة نحو أعلى السطح المائل':'قوة نحو أسفل السطح المائل','force',P0)]:[],ck?vChk():fr?[st?vMs():vMk(),V_('f',fs,st?'Friction (the biggest)':'Kinetic friction',st?'الاحتكاك (أكبر قيمة)':'الاحتكاك الحركي','force',P0)]:[],[V_('Fp','F_gx','Part of the weight along the ramp','مركبة الوزن الموازية للسطح','force',P0),vFN(),vFg()],st?[]:[vNet(),vA(d>0?'Acceleration, down is +':'Acceleration, up is +',d>0?'التسارع (الأسفل +)':'التسارع (الأعلى +)')],st?[]:vMot(ck),[V_('L','L','Length of the ramp','طول السطح المائل','len',{min0:true,group:'more'}),V_('h','h','Height of the ramp','ارتفاع السطح المائل','len',{min0:true,group:'more'})]);
 if(ck)vars=noFind(vars,'m','g','th');
 const eqs=[...parts('Fg','F_g','th','θ','FN','F_N','Fp','F_gx'),wEq()],T=[['Fp',d,'F_gx']].concat(has?[['F',e,'F']]:[]).sort((p,q)=>q[1]-p[1]);
 if(ck)eqs.push(prod('fmax','f_max','mus','μ_s','FN','F_N',null,' '),...checkEqs('Fp','F_gx'));else if(fr)eqs.push(prod('f',fs,mu,ms,'FN','F_N',null,' '));
 if(st)eqs.push(T.length>1?sum('f','f_s',T):same('f','f_s','Fp','F_gx'));else eqs.push(T.length===1&&!fr&&d>0?same('Fn','F_net','Fp','F_gx'):sum('Fn','F_net',T.concat(fr?[['f',-1,fs]]:[])),second(),...accEqs());
 eqs.push(lin('sin θ = h ÷ L',['th','h','L'],k=>[sn(k.th),k.h/k.L],{h:['L sin θ','{L} × sin {th}°',k=>k.L*sn(k.th)],L:['h ÷ sin θ','{h} ÷ sin {th}°',k=>k.h/sn(k.th)]}));
 eqs[eqs.length-1].s.th=(k,N)=>{if(!k.L)return null;const v=trig(1,0,k.h/k.L);return v&&v.length?{f:'sin⁻¹(h ÷ L)',n:`sin⁻¹(${N('h')} ÷ ${N('L')})`,v:[v[0]]}:{v:[],no:{en:'A ramp cannot be higher than it is long.',ar:'لا يمكن أن يكون ارتفاع السطح المائل أكبر من طوله.'}}};
 if(!ck){const m_=k=>fr?k[mu]:0,Q=k=>d*sn(k.th)-m_(k)*cs(k.th),A=k=>st?0:k.a,H=k=>has?e*k.F/k.m:0;
  const q=(d>0?'sin θ':fr&&d<0?'sin θ':'sin θ')+(fr?(d>0?' − ':' + ')+ms+' cos θ':''),qn_='sin {th}°'+(fr?(d>0?' − ':' + ')+`{${mu}} × cos {th}°`:''),br=fr?`(${q})`:' '+q,bn=fr?`(${qn_})`:qn_;
  const ids=['th','g'].concat(st?[]:['a'],fr?[mu]:[],has?['F','m']:[]),S={};let t;
  const hf=has?(e>0?' + F ÷ m':' − F ÷ m'):'',hn=has?(e>0?' + {F} ÷ {m}':' − {F} ÷ {m}'):'',ih=has?(e>0?' − F ÷ m':' + F ÷ m'):'',in_=has?(e>0?' − {F} ÷ {m}':' + {F} ÷ {m}'):'';
  if(st&&!has){t='μ_s = tan θ';eqs.push({t,v:['mus','th'],r:k=>[k.mus*cs(k.th),sn(k.th)],s:{mus:(k,N)=>cs(k.th)?{f:'tan θ',n:`tan ${N('th')}°`,v:[sn(k.th)/cs(k.th)]}:null,th:(k,N)=>({f:'tan⁻¹ μ_s',n:`tan⁻¹ ${N('mus')}`,v:[SolvePhys.atan2_(k.mus,1)]})}})}
  else{const l=st?'0':'a';t=st?`F = mg${br}`:`a = ${G}g${br}${hf}`;
   if(!st)S.a=[`${G}g${br}${hf}`,`${G}{g} × ${bn}${hn}`,k=>k.g*Q(k)+H(k)];
   if(has){const wd=!st&&(e>0?'a':'g'),gt=`g${br}`,gn=`{g} × ${bn}`;// F = e·m(a − gQ)
    const f1=st?`mg${br}`:e>0?`m(a ${d>0?'−':'+'} ${gt})`:`m(${gt} − a)`,f2=st?`{m} × ${gn}`:e>0?`{m} × ({a} ${d>0?'−':'+'} ${gn})`:`{m} × (${gn} − {a})`;
    S.F=[f1,f2,k=>e*k.m*(A(k)-k.g*Q(k))];S.m=[`F ÷ `+(st?`(${gt})`:f1.slice(1).trim()),`{F} ÷ `+(st?`(${gn})`:f2.slice(6)),k=>e*k.F/(A(k)-k.g*Q(k))]}
   const l1=st?(has?'F ÷ m':'0'):has?`(a${ih})`:'a',l2=st?'{F} ÷ {m}':has?`({a}${in_})`:'{a}';
   S.g=[st?`F ÷ (m${br})`:`${G}${l1} ÷ ${br}`,st?`{F} ÷ ({m} × ${bn})`:`${G}${l2} ÷ ${bn}`,k=>(A(k)-H(k))/Q(k)];
   if(fr)S[mu]=[st?`${d>0?'':'−'}(sin θ − F ÷ (mg)) ÷ cos θ`:`(${d>0?'':'−'}sin θ − ${l1} ÷ g) ÷ cos θ`,st?`${d>0?'':'−'}(sin {th}° − {F} ÷ ({m} × {g})) ÷ cos {th}°`:`(${d>0?'':'−'}sin {th}° − ${l2} ÷ {g}) ÷ cos {th}°`,k=>(d*sn(k.th)-(A(k)-H(k))/k.g)/cs(k.th)];
   if(st&&e>0&&d>0){t=`F = mg(μ_s cos θ − sin θ)`;S.F=['mg(μ_s cos θ − sin θ)','{m} × {g} × ({mus} × cos {th}° − sin {th}°)',S.F[2]];S.m=['F ÷ (g(μ_s cos θ − sin θ))','{F} ÷ ({g} × ({mus} × cos {th}° − sin {th}°))',S.m[2]];S.g=['F ÷ (m(μ_s cos θ − sin θ))','{F} ÷ ({m} × ({mus} × cos {th}° − sin {th}°))',S.g[2]];S.mus=['(sin θ + F ÷ (mg)) ÷ cos θ','(sin {th}° + {F} ÷ ({m} × {g})) ÷ cos {th}°',S.mus[2]]}
   const E=lin(t,ids,k=>[A(k)-H(k),k.g*Q(k),k.g],S);const rhs=st?(e>0&&d>0?'−F ÷ (mg)':'F ÷ (mg)'):`${G}${l1} ÷ g`,rn=st?(e>0&&d>0?'−{F} ÷ ({m} × {g})':'{F} ÷ ({m} × {g})'):`${G}${l2} ÷ {g}`;
   E.s.th=ang(`${q} = ${rhs}`,`${qn_.replace(/ \{th\}°/g,' θ')} = ${rn}`,()=>d,k=>-m_(k),k=>(A(k)-H(k))/k.g);eqs.push(E)}}
 return {vars,eqs,find:st?(has?'F':'th'):ck?'f':'a',fixed:ck?{vi:0}:{},cfg:{ev,ck,st,d,fr,F:has?Fd:null,e,fs},
  ...rules(MASS,ANG,GRAV,[k=>has&&neg(k.F),'The force would point the other way. Check your numbers, or choose the other direction for F.','تصبح القوة في الاتجاه المعاكس. راجع الأعداد أو اختر الاتجاه الآخر للقوة F.'],MU,TIME,
   [k=>fr&&!st&&!ck&&k.f>EPS&&k.a<-EPS&&k.vi===0,d>0?'From rest it does not slide: the friction holds it. Try “Let go from rest: does it slide?”.':'From rest it does not move up. The force is too small, or there is no force up the ramp.',d>0?'لا ينزلق الجسم من السكون لأن الاحتكاك يمسكه. جرّب «يُترك من السكون: هل ينزلق؟».':'لا يتحرك الجسم إلى أعلى من السكون. القوة أصغر من اللازم أو لا توجد قوة نحو الأعلى.'],
   [k=>fr&&!st&&!ck&&k.f>EPS&&(neg(k.vi)||neg(k.vf)),'The object stops before this. Then the friction changes its direction, so make a new exercise from that point.','يتوقف الجسم قبل ذلك، ثم يتغير اتجاه الاحتكاك. ابدأ تمرينًا جديدًا من تلك النقطة.'])}}

/* 3 · object 1 on a ramp, a rope over a pulley, object 2 hangs. w = +1: object 2 goes down */
function pulleySetup(o){const w=o.dir==='d1'?-1:1,fr=(o.fr||'yes')==='yes',S1=k=>sn(k.th),f=k=>fr?k.f:0,fq=fr?' − f_k':'',fn=fr?' − {f}':'';
 const vars=[V_('m1','m_1','Mass of object 1, on the ramp','كتلة الجسم 1 على السطح المائل','mass',P0),V_('m2','m_2','Mass of object 2, hanging','كتلة الجسم 2 المعلق','mass',P0),V_('th','θ','Angle of the ramp','زاوية السطح المائل','ang',P0)].concat(fr?[vMk(),V_('f','f_k','Friction on object 1','الاحتكاك على الجسم 1','force',P0)]:[],[vA(),V_('T','F_T','Tension in the rope','قوة الشد في الحبل','force'),V_('FN','F_N','Normal force on object 1','القوة العمودية على الجسم 1','force',P0),vG(),...vMot()]);
 const mu=k=>fr?k.muk:0,D=w>0?['(m_2 − m_1 sin θ)g','({m2} − {m1} × sin {th}°) × {g}']:['(m_1 sin θ − m_2)g','({m1} × sin {th}° − {m2}) × {g}'],lead=k=>w*(k.m2-k.m1*S1(k))*k.g,mm=k=>k.m1+k.m2;
 const B={a:[`(${D[0]}${fq}) ÷ (m_1 + m_2)`,`(${D[1]}${fn}) ÷ ({m1} + {m2})`,k=>(lead(k)-f(k))/mm(k)],g:[`((m_1 + m_2)a${fr?' + f_k':''}) ÷ ${D[0].slice(0,-1)}`,`(({m1} + {m2}) × {a}${fr?' + {f}':''}) ÷ ${D[1].slice(0,-6)}`,k=>(mm(k)*k.a+f(k))/(w*(k.m2-k.m1*S1(k)))]};if(fr)B.f=[`${D[0]} − (m_1 + m_2)a`,`${D[1]} − ({m1} + {m2}) × {a}`,k=>lead(k)-mm(k)*k.a];
 const e1=lin(`${D[0]}${fq} = (m_1 + m_2)a`,['m1','m2','th','g','a'].concat(fr?['f']:[]),k=>[lead(k)-f(k),mm(k)*k.a,k.m2*k.g],B);
 const Z=k=>w*S1(k)+mu(k)*cs(k.th),c1=w>0?`sin θ${fr?' + μ_k cos θ':''}`:`sin θ${fr?' − μ_k cos θ':''}`,n1=w>0?`sin {th}°${fr?' + {muk} × cos {th}°':''}`:`sin {th}°${fr?' − {muk} × cos {th}°':''}`,b=(q)=>fr?`(${q})`:/^sin [θ]/.test(q)?' '+q:q;
 /* w·m2·g − m1·g·Z = (m1 + m2)a */
 const C={m1:w>0?[`m_2(g − a) ÷ (a + g${b(c1)})`,`{m2} × ({g} − {a}) ÷ ({a} + {g} × ${b(n1)})`,k=>k.m2*(k.g-k.a)/(k.a+k.g*Z(k))]:[`m_2(g + a) ÷ (g${b(c1)} − a)`,`{m2} × ({g} + {a}) ÷ ({g} × ${b(n1)} − {a})`,k=>-k.m2*(k.g+k.a)/(k.a+k.g*Z(k))],
  m2:w>0?[`m_1(a + g${b(c1)}) ÷ (g − a)`,`{m1} × ({a} + {g} × ${b(n1)}) ÷ ({g} − {a})`,k=>k.m1*(k.a+k.g*Z(k))/(k.g-k.a)]:[`m_1(g${b(c1)} − a) ÷ (g + a)`,`{m1} × ({g} × ${b(n1)} − {a}) ÷ ({g} + {a})`,k=>-k.m1*(k.a+k.g*Z(k))/(k.g+k.a)],
  a:w>0?[`g(m_2 − m_1${b(c1)}) ÷ (m_1 + m_2)`,`{g} × ({m2} − {m1} × ${b(n1)}) ÷ ({m1} + {m2})`,k=>k.g*(k.m2-k.m1*Z(k))/mm(k)]:[`g(m_1${b(c1)} − m_2) ÷ (m_1 + m_2)`,`{g} × ({m1} × ${b(n1)} − {m2}) ÷ ({m1} + {m2})`,k=>k.g*(-k.m2-k.m1*Z(k))/mm(k)],
  g:w>0?[`(m_1 + m_2)a ÷ (m_2 − m_1${b(c1)})`,`({m1} + {m2}) × {a} ÷ ({m2} − {m1} × ${b(n1)})`,k=>mm(k)*k.a/(k.m2-k.m1*Z(k))]:[`(m_1 + m_2)a ÷ (m_1${b(c1)} − m_2)`,`({m1} + {m2}) × {a} ÷ ({m1} × ${b(n1)} − {m2})`,k=>mm(k)*k.a/(-k.m2-k.m1*Z(k))]};
 const e2=lin(w>0?`g(m_2 − m_1${b(c1)}) = (m_1 + m_2)a`:`g(m_1${b(c1)} − m_2) = (m_1 + m_2)a`,['m1','m2','th','g','a'].concat(fr?['muk']:[]),k=>[k.g*(w*k.m2-k.m1*Z(k)),mm(k)*k.a,k.g*k.m2],C);
 const goal=k=>(k.m2*k.g-w*mm(k)*k.a)/(k.m1*k.g);e2.s.th=ang(w>0?`${c1} = (m_2 g − (m_1 + m_2)a) ÷ (m_1 g)`:`${c1} = (m_2 g + (m_1 + m_2)a) ÷ (m_1 g)`,`${n1.replace(/ \{th\}°/g,' θ')} = ({m2} × {g} ${w>0?'−':'+'} ({m1} + {m2}) × {a}) ÷ ({m1} × {g})`,()=>1,k=>w*mu(k),goal);
 /* object 1 alone, object 2 alone */
 const t1=lin(w>0?`F_T − m_1 g sin θ${fq} = m_1 a`:`m_1 g sin θ − F_T${fq} = m_1 a`,['T','m1','g','th','a'].concat(fr?['f']:[]),k=>[w*(k.T-k.m1*k.g*S1(k))-f(k),k.m1*k.a,Math.abs(k.T)],Object.assign({T:w>0?[`m_1(a + g sin θ)${fr?' + f_k':''}`,`{m1} × ({a} + {g} × sin {th}°)${fr?' + {f}':''}`,k=>k.m1*(k.a+k.g*S1(k))+f(k)]:[`m_1(g sin θ − a)${fq}`,`{m1} × ({g} × sin {th}° − {a})${fn}`,k=>k.m1*(k.g*S1(k)-k.a)-f(k)],
  a:w>0?[`(F_T${fq}) ÷ m_1 − g sin θ`,`({T}${fn}) ÷ {m1} − {g} × sin {th}°`,k=>(k.T-f(k))/k.m1-k.g*S1(k)]:[`g sin θ − (F_T${fr?' + f_k':''}) ÷ m_1`,`{g} × sin {th}° − ({T}${fr?' + {f}':''}) ÷ {m1}`,k=>k.g*S1(k)-(k.T+f(k))/k.m1],
  m1:w>0?[`(F_T${fq}) ÷ (a + g sin θ)`,`({T}${fn}) ÷ ({a} + {g} × sin {th}°)`,k=>(k.T-f(k))/(k.a+k.g*S1(k))]:[`(F_T${fr?' + f_k':''}) ÷ (g sin θ − a)`,`({T}${fr?' + {f}':''}) ÷ ({g} × sin {th}° − {a})`,k=>(k.T+f(k))/(k.g*S1(k)-k.a)]},fr?{f:w>0?['F_T − m_1(a + g sin θ)','{T} − {m1} × ({a} + {g} × sin {th}°)',k=>k.T-k.m1*(k.a+k.g*S1(k))]:['m_1(g sin θ − a) − F_T','{m1} × ({g} × sin {th}° − {a}) − {T}',k=>k.m1*(k.g*S1(k)-k.a)-k.T]}:{}));
 t1.s.th=(k,N)=>{const q=w>0?((k.T-f(k))/k.m1-k.a)/k.g:((k.T+f(k))/k.m1+k.a)/k.g,v=trig(1,0,q);return v&&v.length?{f:w>0?`sin⁻¹(((F_T${fq}) ÷ m_1 − a) ÷ g)`:`sin⁻¹(((F_T${fr?' + f_k':''}) ÷ m_1 + a) ÷ g)`,n:w>0?`sin⁻¹(((${N('T')}${fr?' − '+N('f'):''}) ÷ ${N('m1')} − ${N('a')}) ÷ ${N('g')})`:`sin⁻¹(((${N('T')}${fr?' + '+N('f'):''}) ÷ ${N('m1')} + ${N('a')}) ÷ ${N('g')})`,v:[v[0]]}:{v:[],no:NOANG}};
 const p=w>0?'−':'+',t2=lin(`F_T = m_2(g ${p} a)`,['T','m2','g','a'],k=>[k.T,k.m2*(k.g-w*k.a),k.m2*k.g],{T:[`m_2(g ${p} a)`,`{m2} × ({g} ${p} {a})`,k=>k.m2*(k.g-w*k.a)],m2:[`F_T ÷ (g ${p} a)`,`{T} ÷ ({g} ${p} {a})`,k=>k.T/(k.g-w*k.a)],a:w>0?['g − F_T ÷ m_2','{g} − {T} ÷ {m2}',k=>k.g-k.T/k.m2]:['F_T ÷ m_2 − g','{T} ÷ {m2} − {g}',k=>k.T/k.m2-k.g],g:w>0?['F_T ÷ m_2 + a','{T} ÷ {m2} + {a}',k=>k.T/k.m2+k.a]:['F_T ÷ m_2 − a','{T} ÷ {m2} − {a}',k=>k.T/k.m2-k.a]});
 const n=lin('F_N = m_1 g cos θ',['FN','m1','g','th'],k=>[k.FN,k.m1*k.g*cs(k.th),k.m1*k.g],{FN:['m_1 g cos θ','{m1} × {g} × cos {th}°',k=>k.m1*k.g*cs(k.th)],m1:['F_N ÷ (g cos θ)','{FN} ÷ ({g} × cos {th}°)',k=>k.FN/(k.g*cs(k.th))],g:['F_N ÷ (m_1 cos θ)','{FN} ÷ ({m1} × cos {th}°)',k=>k.FN/(k.m1*cs(k.th))]});n.s.th=(k,N)=>{const v=trig(0,1,k.FN/(k.m1*k.g));return v&&v.length?{f:'cos⁻¹(F_N ÷ (m_1 g))',n:`cos⁻¹(${N('FN')} ÷ (${N('m1')} × ${N('g')}))`,v:[v[0]]}:{v:[],no:NOANG}};
 const eqs=[n].concat(fr?[prod('f','f_k','muk','μ_k','FN','F_N',null,' ')]:[],[e1,t2,t1,e2],accEqs());
 return {vars,eqs,cfg:{w,fr},...rules(MASS,ANG,[k=>neg(k.g),GRAV[1],GRAV[2]],[k=>neg(k.T),'A rope can only pull. Here it would be loose.','الحبل يشد فقط. سيكون هنا مرتخيًا.'],MU,TIME,
  [k=>fr&&k.f>EPS&&(k.a<-EPS&&(k.vi===0||k.vi===undefined&&k.vf===undefined)),'From rest it does not move this way: the friction holds it, or it moves the other way. Try the other direction.','لا تبدأ الحركة من السكون في هذا الاتجاه: إما أن الاحتكاك يمنعها أو أن الحركة في الاتجاه الآخر. جرّب الاتجاه الآخر.'],
  [k=>fr&&k.f>EPS&&(neg(k.vi)||neg(k.vf)),'The objects stop before this. Then the friction changes its direction.','يتوقف الجسمان قبل ذلك، ثم يتغير اتجاه الاحتكاك.'])}}

/* 4 · vectors. R is the sum, or E is the vector that balances them */
const QT={d:['len','km'],F:['force','N'],v:['vel','m/s']};
function vecSetup(o){const n=+(o.n||2),[q,u]=QT[o.q||'d'],bal=o.r==='bal'&&n>1,z=bal?-1:1,Rs=bal?'E':'R',L=['A','B','C','D'].slice(0,n),vars=[],eqs=[];
 const Q=(id,s,en,ar,x)=>V_(id,s,en,ar,q,{u,...x}),dir=(id,s,en,ar,x)=>V_(id,s,en,ar,'dir',x);
 L.forEach(c=>vars.push(Q(c,c,'Size of '+c,'مقدار '+c,P0),dir('th'+c,'θ_'+c,'Direction of '+c,'اتجاه '+c)));
 if(n>1)vars.push(Q('R',Rs,bal?'Size of the balancing vector E':'Size of the resultant R',bal?'مقدار المتجه الموازن E':'مقدار المحصلة R',P0),dir('thR','θ_'+Rs,bal?'Direction of E':'Direction of R',bal?'اتجاه E':'اتجاه المحصلة R'));
 if(n===2)vars.push(V_('ph','φ','Angle between A and B','الزاوية بين A و B','ang',P0));
 L.concat(n>1?['R']:[]).forEach(c=>{const s=c==='R'?Rs:c,x=n>1?MORE:{};vars.push(Q(c+'x',s+'_x','Part of '+s+' along x (east)','مركبة '+s+' على محور x (الشرق)',x),Q(c+'y',s+'_y','Part of '+s+' along y (north)','مركبة '+s+' على محور y (الشمال)',x));eqs.push(...parts(c,s,'th'+c,'θ_'+s,c+'x',s+'_x',c+'y',s+'_y',true))});
 if(n>1)['x','y'].forEach(a=>eqs.push(sum('R'+a,Rs+'_'+a,L.map(c=>[c+a,z,c+'_'+a]))));
 if(n===2){const ac=(k,N,p,q,r,f,nn)=>{if(!k[p]||!k[q])return null;const v=SolvePhys.inv('acos',r);return v===null?{v:[],no:{en:'These three sizes cannot make a triangle.',ar:'لا يمكن أن تكوّن هذه المقادير الثلاثة مثلثًا.'}}:{f,n:nn,v}};
  const other=(p,q,ps,qs)=>(k,N)=>{const c=cs(k.ph)*k[q],d=k.R*k.R-(k[q]*sn(k.ph))**2;if(d<-1e-9*k.R*k.R)return {v:[],no:{en:'These sizes and this angle do not fit together.',ar:'هذه المقادير لا تتفق مع هذه الزاوية.'}};const r=sqr0(d,k.R*k.R);return {f:`−${qs} cos φ ± √(${Rs}² − (${qs} sin φ)²)`,n:`−${N(q)} × cos ${N('ph')}° ± √(${N('R')}² − (${N(q)} × sin ${N('ph')}°)²)`,v:[-c+r,-c-r].filter(v=>v>=-1e-12)}};
  const sqr0=SolvePhys.sqr0;
  eqs.push({t:`${Rs}² = A² + B² + 2AB cos φ`,v:['R','A','B','ph'],r:k=>[k.R*k.R,k.A*k.A+k.B*k.B+2*k.A*k.B*cs(k.ph),k.A*k.A+k.B*k.B],s:{R:(k,N)=>({f:'√(A² + B² + 2AB cos φ)',n:`√(${N('A')}² + ${N('B')}² + 2 × ${N('A')} × ${N('B')} × cos ${N('ph')}°)`,v:[Math.sqrt(Math.max(0,k.A*k.A+k.B*k.B+2*k.A*k.B*cs(k.ph)))]}),A:other('A','B','A','B'),B:other('B','A','B','A'),
    ph:(k,N)=>{const r=(k.R*k.R-k.A*k.A-k.B*k.B)/(2*k.A*k.B);return ac(k,N,'A','B',r,`cos⁻¹((${Rs}² − A² − B²) ÷ (2AB))`,`cos⁻¹((${N('R')}² − ${N('A')}² − ${N('B')}²) ÷ (2 × ${N('A')} × ${N('B')}))`)&&(()=>{const x=ac(k,N,'A','B',r,`cos⁻¹((${Rs}² − A² − B²) ÷ (2AB))`,`cos⁻¹((${N('R')}² − ${N('A')}² − ${N('B')}²) ÷ (2 × ${N('A')} × ${N('B')}))`);return x.f?{...x,v:[x.v]}:x})()}}},
   {t:'φ = |θ_B − θ_A|',late:1,v:['ph','thA','thB'],r:k=>[cs(k.ph),cs(k.thB-k.thA),1],s:{ph:(k,N)=>{const d=turn(k.thB-k.thA);return {f:Math.abs(k.thB-k.thA)>180?'360° − |θ_B − θ_A|':'|θ_B − θ_A|',n:(Math.abs(k.thB-k.thA)>180?'360° − ':'')+`|${N('thB')}° − ${N('thA')}°|`,v:[d>180?360-d:d]}},thB:(k,N)=>({f:'θ_A ± φ',n:`${N('thA')}° ± ${N('ph')}°`,v:[turn(k.thA+k.ph),turn(k.thA-k.ph)]}),thA:(k,N)=>({f:'θ_B ± φ',n:`${N('thB')}° ± ${N('ph')}°`,v:[turn(k.thB-k.ph),turn(k.thB+k.ph)]})}});
  /* the triangle seen from R */
  [['A','B'],['B','A']].forEach(([p,q])=>{const tp='th'+p;eqs.push({t:`cos(θ_${Rs} − θ_${p}) = ${bal?'−':''}(${p}² + ${Rs}² − ${q}²) ÷ (2${p}${Rs})`,v:[tp,'thR','A','B','R'],r:k=>[k[q]*k[q],k[p]*k[p]+k.R*k.R-2*z*k[p]*k.R*cs(k.thR-k[tp]),k[p]*k[p]+k.R*k.R],s:Object.fromEntries([[tp,'thR','θ_'+Rs],['thR',tp,'θ_'+p]].map(([u_,w_,ws])=>[u_,(k,N)=>{const x=ac(k,N,p,'R',z*(k[p]*k[p]+k.R*k.R-k[q]*k[q])/(2*k[p]*k.R),`${ws} ± cos⁻¹(${bal?'−':''}(${p}² + ${Rs}² − ${q}²) ÷ (2${p}${Rs}))`,`${N(w_)}° ± cos⁻¹(${bal?'−':''}(${N(p)}² + ${N('R')}² − ${N(q)}²) ÷ (2 × ${N(p)} × ${N('R')}))`);if(!x||!x.f)return x;return {...x,v:[turn(k[w_]+x.v),turn(k[w_]-x.v)]}}]))})})}
 /* look along a direction at right angles to one vector: that vector drops out */
 if(n>1){const all=L.concat('R'),nm=c=>c==='R'?Rs:c,w=c=>c==='R'?-z:1;all.forEach(out=>{const T=all.filter(c=>c!==out),S={},jn=(A,f)=>A.map((c,i)=>(w(c)*A.s<0?(i?' − ':'−'):(i?' + ':''))+f(c)).join('');
  T.forEach(p=>{const O=T.filter(c=>c!==p);O.s=-w(p);S[p]=(k,N)=>{const den=sn(k['th'+p]-k['th'+out]);const top=O.reduce((s,c)=>s+w(c)*k[c]*sn(k['th'+c]-k['th'+out]),0);if(Math.abs(den)<1e-9)return null;const mb=O.length>1?['(',')']:['',''];return {f:`${mb[0]}${jn(O,c=>`${nm(c)} sin(θ_${nm(c)} − θ_${nm(out)})`)}${mb[1]} ÷ sin(θ_${nm(p)} − θ_${nm(out)})`,n:`${mb[0]}${jn(O,c=>`${N(c)} × sin(${N('th'+c)}° − ${N('th'+out)}°)`)}${mb[1]} ÷ sin(${N('th'+p)}° − ${N('th'+out)}°)`,v:[-w(p)*top/den]}};
   S['th'+p]=(k,N)=>{if(!k[p])return null;const top=O.reduce((s,c)=>s+w(c)*k[c]*sn(k['th'+c]-k['th'+out]),0),v=SolvePhys.inv('asin',-w(p)*top/k[p]);if(v===null)return {v:[],no:{en:'These sizes and directions do not fit together.',ar:'هذه المقادير لا تتفق مع هذه الاتجاهات.'}};const o_='θ_'+nm(out),q=(f,g)=>O.length>1?`(${jn(O,f)}) ÷ ${g}`:`${jn(O,f)} ÷ ${g}`;return {eq:1,f:`sin(θ_${nm(p)} − ${o_}) = `+q(c=>`${nm(c)} sin(θ_${nm(c)} − ${o_})`,nm(p)),n:`sin(θ_${nm(p)} − ${N('th'+out)}°) = `+q(c=>`${N(c)} × sin(${N('th'+c)}° − ${N('th'+out)}°)`,N(p)),v:[turn(k['th'+out]+v),turn(k['th'+out]+180-v)]}}});
  const l=T.filter(c=>c!=='R');l.s=1;const t=T.includes('R')&&!bal?jn(l,c=>`${c} sin(θ_${c} − θ_${nm(out)})`)+` = R sin(θ_R − θ_${nm(out)})`:(()=>{T.s=1;return jn(T,c=>`${nm(c)} sin(θ_${nm(c)} − θ_${nm(out)})`)+' = 0'})();
  eqs.push({t,v:[...T,...T.map(c=>'th'+c),'th'+out],r:k=>[0,T.reduce((s,c)=>s+w(c)*k[c]*sn(k['th'+c]-k['th'+out]),0),T.reduce((s,c)=>s+Math.abs(k[c]),0)],s:S})})}
 return {vars,eqs,own:q,find:n>1?'R':'Ax',cfg:{n,bal,Rs,L,q:o.q||'d'},trivial:n===2?(k,g)=>!L.concat('R').some(c=>g['th'+c]!==undefined||g[c+'x']!==undefined||g[c+'y']!==undefined)&&k.ph>1e-6&&k.ph<179.999&&Math.abs(turn(k.thB-k.thA)-k.ph)>1e-4:undefined,assume:n===2?[{id:'thA',v:0,if:k=>k.ph!==undefined||k.A!==undefined&&k.B!==undefined&&k.R!==undefined,soft:1,why:{en:'We draw A towards the east:',ar:'نرسم A نحو الشرق:'}}]:[],
  ...rules([k=>L.concat('R').some(c=>neg(k[c])),'A size would be negative. Check the directions.','يصبح أحد المقادير سالبًا. راجع الاتجاهات.'])}}

/* 5 · something hangs from two ropes */
function ropeSetup(){const vars=[vMass(),vG(),vFg(),V_('T1','F_1','Tension in rope 1 (left)','الشد في الحبل 1 (الأيسر)','force',P0),V_('t1','θ_1','Angle of rope 1 with the horizontal','زاوية الحبل 1 مع الأفقي','ang',P0),V_('T2','F_2','Tension in rope 2 (right)','الشد في الحبل 2 (الأيمن)','force',P0),V_('t2','θ_2','Angle of rope 2 with the horizontal','زاوية الحبل 2 مع الأفقي','ang',P0)];
 const eqs=[wEq()],no={en:'These ropes cannot hold it still. Check the numbers.',ar:'لا يستطيع هذان الحبلان إبقاء الجسم ساكنًا. راجع الأعداد.'};
 eqs.push(lin('F_1 cos θ_1 = F_2 cos θ_2',['T1','t1','T2','t2'],k=>[k.T1*cs(k.t1),k.T2*cs(k.t2),k.T1],{T1:['F_2 cos θ_2 ÷ cos θ_1','{T2} × cos {t2}° ÷ cos {t1}°',k=>k.T2*cs(k.t2)/cs(k.t1),no],T2:['F_1 cos θ_1 ÷ cos θ_2','{T1} × cos {t1}° ÷ cos {t2}°',k=>k.T1*cs(k.t1)/cs(k.t2),no]}));
 const e=eqs[1];[['1','2'],['2','1']].forEach(([a,b])=>{e.s['t'+a]=(k,N)=>{if(!k['T'+a])return null;const v=SolvePhys.inv('acos',k['T'+b]*cs(k['t'+b])/k['T'+a]);return v===null?{v:[],no}:{f:`cos⁻¹(F_${b} cos θ_${b} ÷ F_${a})`,n:`cos⁻¹(${N('T'+b)} × cos ${N('t'+b)}° ÷ ${N('T'+a)})`,v:[v]}}});
 const up=lin('F_1 sin θ_1 + F_2 sin θ_2 = F_g',['T1','t1','T2','t2','Fg'],k=>[k.T1*sn(k.t1)+k.T2*sn(k.t2),k.Fg],{Fg:['F_1 sin θ_1 + F_2 sin θ_2','{T1} × sin {t1}° + {T2} × sin {t2}°',k=>k.T1*sn(k.t1)+k.T2*sn(k.t2)],T1:['(F_g − F_2 sin θ_2) ÷ sin θ_1','({Fg} − {T2} × sin {t2}°) ÷ sin {t1}°',k=>(k.Fg-k.T2*sn(k.t2))/sn(k.t1),no],T2:['(F_g − F_1 sin θ_1) ÷ sin θ_2','({Fg} − {T1} × sin {t1}°) ÷ sin {t2}°',k=>(k.Fg-k.T1*sn(k.t1))/sn(k.t2),no]});eqs.push(up);
 [['1','2'],['2','1']].forEach(([a,b])=>{const Ta='T'+a,Tb='T'+b,ta='t'+a,tb='t'+b;
  up.s[ta]=(k,N)=>{if(!k[Ta])return null;const v=SolvePhys.inv('asin',(k.Fg-k[Tb]*sn(k[tb]))/k[Ta]);return v===null?{v:[],no}:{f:`sin⁻¹((F_g − F_${b} sin θ_${b}) ÷ F_${a})`,n:`sin⁻¹((${N('Fg')} − ${N(Tb)} × sin ${N(tb)}°) ÷ ${N(Ta)})`,v:[v]}};
  const q=lin(`F_${a} = F_g cos θ_${b} ÷ sin(θ_1 + θ_2)`,[Ta,'Fg','t1','t2'],k=>[k[Ta]*sn(k.t1+k.t2),k.Fg*cs(k[tb]),k.Fg],{[Ta]:[`F_g cos θ_${b} ÷ sin(θ_1 + θ_2)`,`{Fg} × cos {${tb}}° ÷ sin({t1}° + {t2}°)`,k=>k.Fg*cs(k[tb])/sn(k.t1+k.t2),no],Fg:[`F_${a} sin(θ_1 + θ_2) ÷ cos θ_${b}`,`{${Ta}} × sin({t1}° + {t2}°) ÷ cos {${tb}}°`,k=>k[Ta]*sn(k.t1+k.t2)/cs(k[tb])]});
  q.s[ta]=(k,N)=>{if(!k[Ta])return null;const r=SolvePhys.inv('asin',k.Fg*cs(k[tb])/k[Ta]);if(r===null)return {v:[],no};const v=[r-k[tb],180-r-k[tb]].filter(x=>x>-EPS&&x<90+EPS);return v.length?{f:`sin⁻¹(F_g cos θ_${b} ÷ F_${a}) − θ_${b}`,n:`sin⁻¹(${N('Fg')} × cos ${N(tb)}° ÷ ${N(Ta)}) − ${N(tb)}°`,v}:{v:[],no}};
  q.s[tb]=ang(`tan θ_${b} = (F_g − F_${a} sin θ_${a}) ÷ (F_${a} cos θ_${a})`,`tan θ_${b} = ({Fg} − {${Ta}} × sin {${ta}}°) ÷ ({${Ta}} × cos {${ta}}°)`,k=>k[Ta]*cs(k[ta]),k=>-(k.Fg-k[Ta]*sn(k[ta])),()=>0);
  const c={t:`F_${b}² = F_g² + F_${a}² − 2F_g F_${a} sin θ_${a}`,v:[Tb,'Fg',Ta,ta],r:k=>[k[Tb]**2,k.Fg**2+k[Ta]**2-2*k.Fg*k[Ta]*sn(k[ta]),k.Fg**2+k[Ta]**2],s:{[Tb]:(k,N)=>({f:`√(F_g² + F_${a}² − 2F_g F_${a} sin θ_${a})`,n:`√(${N('Fg')}² + ${N(Ta)}² − 2 × ${N('Fg')} × ${N(Ta)} × sin ${N(ta)}°)`,v:[Math.sqrt(Math.max(0,k.Fg**2+k[Ta]**2-2*k.Fg*k[Ta]*sn(k[ta])))]}),
   [ta]:(k,N)=>{if(!k[Ta]||!k.Fg)return null;const v=SolvePhys.inv('asin',(k.Fg**2+k[Ta]**2-k[Tb]**2)/(2*k.Fg*k[Ta]));return v===null?{v:[],no}:{f:`sin⁻¹((F_g² + F_${a}² − F_${b}²) ÷ (2F_g F_${a}))`,n:`sin⁻¹((${N('Fg')}² + ${N(Ta)}² − ${N(Tb)}²) ÷ (2 × ${N('Fg')} × ${N(Ta)}))`,v:[v]}},
   ...Object.fromEntries([['Fg',Ta,'F_g','F_'+a],[Ta,'Fg','F_'+a,'F_g']].map(([p,q_,ps,qs])=>[p,(k,N)=>{const s_=k[q_]*sn(k[ta]),d=k[Tb]**2-(k[q_]*cs(k[ta]))**2;if(d<-1e-9*k[Tb]**2)return {v:[],no};const r=SolvePhys.sqr0(d,k[Tb]**2);return {f:`${qs} sin θ_${a} ± √(F_${b}² − (${qs} cos θ_${a})²)`,n:`${N(q_)} × sin ${N(ta)}° ± √(${N(Tb)}² − (${N(q_)} × cos ${N(ta)}°)²)`,v:[s_+r,s_-r].filter(v=>v>=-1e-12)}}]))}};
  eqs.push(q,c)});
 return {vars,eqs,...rules(MASS,ANG,GRAV,[k=>neg(k.T1)||neg(k.T2),'A rope can only pull. Here it would be loose.','الحبل يشد فقط. سيكون هنا مرتخيًا.'],[k=>k.T2>EPS&&neg(k.T2*sn(k.t2)),no.en,no.ar])}}
const FRIC={id:'fr',name:{en:'Friction',ar:'الاحتكاك'},list:[['yes',{en:'With friction',ar:'يوجد احتكاك'}],['no',{en:'Smooth, no friction',ar:'أملس، لا يوجد احتكاك'}]]};
const moving=o=>['down','up',undefined].includes(o.ev);
const EXK=[
 {id:'floor',name:{en:'Push or pull on a floor',ar:'دفع أو سحب على أرض أفقية'},find:'a',setup:floorSetup,vars:[],eqs:[],moreName:{en:'Motion and parts of the force',ar:'الحركة ومركبات القوة'},
  hint:two({en:'Constant velocity means a = 0.',ar:'السرعة الثابتة تعني a = 0.'},REST),
  opts:[{id:'ev',name:{en:'What happens',ar:'ماذا يحدث'},list:[['slide',{en:'It slides while a force acts',ar:'ينزلق تحت تأثير قوة'}],['coast',{en:'It slides, no push: friction stops it',ar:'ينزلق دون دفع ويوقفه الاحتكاك'}],['slip',{en:'It is just about to move',ar:'على وشك أن يتحرك'}],['check',{en:'From rest: does it move?',ar:'من السكون: هل يتحرك؟'}]]},
   {id:'dir',if:o=>o.ev!=='coast',name:{en:'Direction of the force',ar:'اتجاه القوة'},list:[['level',{en:'Along the floor',ar:'موازية للأرض'}],['up',{en:'Pull at an angle, up',ar:'سحب بزاوية إلى أعلى'}],['down',{en:'Push at an angle, down',ar:'دفع بزاوية إلى أسفل'}]]}],
  trivial:k=>Math.abs(k.t)<EPS,order:k=>k.t,
  note:(S,L,f,K)=>{const k=S[S.length-1].k,c=K.cfg,o=twoNote(S,L,f),A=L==='ar';if(c.ck&&k.f!==undefined)o.push(k.a>EPS?(A?`القوة على امتداد الأرض ${xN(k[c.X])} N أكبر من أكبر احتكاك سكوني ${xN(k.fmax)} N، لذلك يتحرك الجسم.`:`The force along the floor, ${xN(k[c.X])} N, is bigger than the biggest static friction, ${xN(k.fmax)} N. So it moves.`):(A?`يبقى الجسم ساكنًا. الاحتكاك يساوي القوة ${xN(k[c.X])} N، ويمكن أن يصل إلى ${xN(k.fmax)} N.`:`It stays at rest. The friction matches the force, ${xN(k[c.X])} N. It can grow up to ${xN(k.fmax)} N.`));
   else if(c.no)o.push(A?'لا تؤثر الكتلة في التسارع هنا: a = −μ_k g.':'The mass does not change the acceleration here: a = −μ_k g.');else if(c.st)o.push(A?'هذه أكبر قيمة للاحتكاك السكوني. قوة أكبر قليلًا تحرّك الجسم.':'This is the biggest static friction. A little more force moves the object.');else if(Math.abs(k.a)<EPS)o.push(A?'القوى متزنة، لذلك تبقى السرعة ثابتة.':'The forces balance, so the velocity stays the same.');
   else if(k.a>0&&(k.vi===0||k.vi===undefined))o.push(A?'هذا صحيح أثناء الانزلاق. لتعرف هل يبدأ الجسم الحركة تحتاج إلى μ_s.':'This is true while it slides. To check if it starts to move, you need μ_s.');return o},
  eg:[{story:{en:'A worker pushes a 40 kg box along the floor with 150 N. The coefficient of kinetic friction is 0.25. Find the acceleration.',ar:'يدفع عامل صندوقًا كتلته 40 kg على الأرض بقوة 150 N. معامل الاحتكاك الحركي 0.25. أوجد التسارع.'},v:{F:'150 N',m:'40 kg',muk:'0.25',g:'9.8 m/s²'},find:'a'},
   {story:{en:'A girl pulls a 30 kg sled at constant velocity. The rope makes 35° with the ground and μ_k is 0.12. Find the pull.',ar:'تسحب فتاة زلاجة كتلتها 30 kg بسرعة ثابتة. يصنع الحبل زاوية 35° مع الأرض و μ_k يساوي 0.12. أوجد قوة السحب.'},o:{dir:'up'},v:{m:'30 kg',th:'35°',muk:'0.12',a:'0 m/s²',g:'9.8 m/s²'},find:'F'},
   {story:{en:'A 12 kg box is at rest. You push it with 45 N. μ_s is 0.5 and μ_k is 0.3. How big is the friction?',ar:'صندوق كتلته 12 kg ساكن. تدفعه بقوة 45 N. μ_s يساوي 0.5 و μ_k يساوي 0.3. ما مقدار الاحتكاك؟'},o:{ev:'check'},v:{F:'45 N',m:'12 kg',mus:'0.5',muk:'0.3',g:'9.8 m/s²'},find:'f'},
   {story:{en:'A book slides on a table at 2 m/s and stops after 0.8 m. Find the coefficient of kinetic friction.',ar:'ينزلق كتاب على طاولة بسرعة 2 m/s ويتوقف بعد 0.8 m. أوجد معامل الاحتكاك الحركي.'},o:{ev:'coast'},v:{vi:'2 m/s',vf:'0 m/s',dx:'0.8 m',g:'9.8 m/s²'},find:'muk'},
   {story:{en:'A 25 kg box starts to move when the push reaches 98 N. Find the coefficient of static friction.',ar:'يبدأ صندوق كتلته 25 kg الحركة عندما تصل قوة الدفع إلى 98 N. أوجد معامل الاحتكاك السكوني.'},o:{ev:'slip'},v:{F:'98 N',m:'25 kg',g:'9.8 m/s²'},find:'mus'}]},
 {id:'ramp',name:{en:'On a ramp',ar:'على سطح مائل'},find:'a',setup:rampSetup,vars:[],eqs:[],moreName:{en:'Motion and size of the ramp',ar:'الحركة وأبعاد السطح المائل'},
  hint:{en:'The direction of motion is positive. At rest or at constant velocity a = 0.',ar:'اتجاه الحركة موجب. عند السكون أو السرعة الثابتة a = 0.'},
  opts:[{id:'ev',name:{en:'What happens',ar:'ماذا يحدث'},list:[['down',{en:'It moves down the ramp',ar:'يتحرك إلى أسفل السطح'}],['up',{en:'It moves up the ramp',ar:'يتحرك إلى أعلى السطح'}],['sdown',{en:'It is just about to slide down',ar:'على وشك الانزلاق إلى أسفل'}],['sup',{en:'It is just about to move up',ar:'على وشك الحركة إلى أعلى'}],['check',{en:'Let go from rest: does it slide?',ar:'يُترك من السكون: هل ينزلق؟'}]]},
   {...FRIC,if:moving},{id:'F',if:o=>o.ev!=='check'&&o.ev!=='sup',name:{en:'Another force on it',ar:'قوة أخرى تؤثر فيه'},list:[['none',{en:'No other force',ar:'لا توجد قوة أخرى'}],['up',{en:'A force up the ramp',ar:'قوة نحو أعلى السطح'}],['dn',{en:'A force down the ramp',ar:'قوة نحو أسفل السطح'}]]}],
  trivial:k=>Math.abs(k.t)<EPS,order:k=>k.t,
  note:(S,L,f,K)=>{const k=S[S.length-1].k,c=K.cfg,o=twoNote(S,L,f),A=L==='ar';if(c.ck&&k.f!==undefined)o.push(k.a>EPS?(A?`مركبة الوزن ${xN(k.Fp)} N أكبر من أكبر احتكاك سكوني ${xN(k.fmax)} N، لذلك ينزلق الجسم.`:`The part of the weight along the ramp, ${xN(k.Fp)} N, is bigger than the biggest static friction, ${xN(k.fmax)} N. So it slides.`):(A?`يبقى الجسم ساكنًا. الاحتكاك يساوي مركبة الوزن ${xN(k.Fp)} N، ويمكن أن يصل إلى ${xN(k.fmax)} N.`:`It stays at rest. The friction matches the part of the weight, ${xN(k.Fp)} N. It can grow up to ${xN(k.fmax)} N.`));
   else if(c.st&&!c.F)o.push(A?'لا تهم الكتلة هنا: تعتمد زاوية بدء الانزلاق على μ_s فقط.':'The mass does not matter here: the slip angle depends only on μ_s.');else if(!c.st&&!c.F&&k.a!==undefined&&(f==='a'||f==='vf'||f==='t'))o.push(A?'من دون قوة أخرى لا تؤثر الكتلة في التسارع.':'With no other force, the mass does not change the acceleration.');
   if(!c.st&&!c.ck&&Math.abs(k.a)<EPS)o.push(A?'القوى متزنة: السرعة ثابتة أو الجسم ساكن.':'The forces balance: constant velocity, or at rest.');return o},
  eg:[{story:{en:'A 50 kg skier slides down a 25° slope. μ_k is 0.10. Find the acceleration.',ar:'ينزلق متزلج كتلته 50 kg على منحدر زاويته 25°. μ_k يساوي 0.10. أوجد التسارع.'},v:{m:'50 kg',th:'25°',muk:'0.10',g:'9.8 m/s²'},find:'a'},
   {story:{en:'A worker pushes a 60 kg box up a 20° ramp at constant velocity. μ_k is 0.30. Find the push along the ramp.',ar:'يدفع عامل صندوقًا كتلته 60 kg إلى أعلى سطح مائل زاويته 20° بسرعة ثابتة. μ_k يساوي 0.30. أوجد قوة الدفع الموازية للسطح.'},o:{ev:'up',F:'up'},v:{m:'60 kg',th:'20°',muk:'0.30',a:'0 m/s²',g:'9.8 m/s²'},find:'F'},
   {story:{en:'You lift one end of a board slowly. A box starts to slide at 22°. Find μ_s.',ar:'ترفع أحد طرفي لوح ببطء. يبدأ صندوق بالانزلاق عند 22°. أوجد μ_s.'},o:{ev:'sdown'},v:{th:'22°'},find:'mus'},
   {story:{en:'A 500 N crate rests on a 30° ramp. Find the part of its weight along the ramp.',ar:'صندوق وزنه 500 N على سطح مائل زاويته 30°. أوجد مركبة وزنه الموازية للسطح.'},o:{fr:'no'},v:{Fg:'500 N',th:'30°',g:'9.8 m/s²'},find:'Fp'},
   {story:{en:'A smooth slide is 4 m long and 1.5 m high. A child starts from rest. How fast is the child at the bottom?',ar:'زلاقة ملساء طولها 4 m وارتفاعها 1.5 m. ينطلق طفل من السكون. ما سرعته عند الأسفل؟'},o:{fr:'no'},v:{L:'4 m',h:'1.5 m',dx:'4 m',vi:'0 m/s',g:'9.8 m/s²'},find:'vf'}]},
 {id:'pulley',name:{en:'A ramp, a rope and a pulley',ar:'سطح مائل وحبل وبكرة'},find:'a',setup:pulleySetup,vars:[],eqs:[],moreName:{en:'Motion',ar:'الحركة'},
  hint:{en:'The direction of motion is positive for both objects. For a flat table type θ = 0.',ar:'اتجاه الحركة موجب للجسمين. إذا كانت الطاولة أفقية فاكتب θ = 0.'},
  opts:[{id:'dir',name:{en:'How they move',ar:'كيف يتحركان'},list:[['d2',{en:'2 goes down, 1 goes up the ramp',ar:'ينزل 2 ويصعد 1 على السطح'}],['d1',{en:'1 slides down the ramp, 2 goes up',ar:'ينزلق 1 إلى أسفل السطح ويصعد 2'}]]},FRIC],trivial:k=>Math.abs(k.t)<EPS,order:k=>k.t,note:(S,L,f)=>twoNote(S,L,f),
  eg:[{story:{en:'A 4 kg block is on a 30° ramp. A rope over a pulley joins it to a hanging 5 kg block. μ_k is 0.20. Find the acceleration.',ar:'جسم كتلته 4 kg على سطح مائل زاويته 30°. يصله حبل يمر فوق بكرة بجسم معلق كتلته 5 kg. μ_k يساوي 0.20. أوجد التسارع.'},v:{m1:'4 kg',m2:'5 kg',th:'30°',muk:'0.20',g:'9.8 m/s²'},find:'a'},
   {story:{en:'A 10 kg block slides down a smooth 40° ramp and lifts a 3 kg block. Find the tension in the rope.',ar:'ينزلق جسم كتلته 10 kg على سطح أملس زاويته 40° ويرفع جسمًا كتلته 3 kg. أوجد قوة الشد في الحبل.'},o:{dir:'d1',fr:'no'},v:{m1:'10 kg',m2:'3 kg',th:'40°',g:'9.8 m/s²'},find:'T'}]},
 {id:'vec',name:{en:'Add vectors, find components',ar:'جمع المتجهات وإيجاد المركبات'},find:'R',setup:vecSetup,vars:[],eqs:[],moreName:{en:'Components x and y',ar:'المركبتان x و y'},
  hint:{en:'East (+x) is 0° and north (+y) is 90°. You can also type a direction such as “40 N of W”, “west” or “up”.',ar:'الشرق (+x) هو 0° والشمال (+y) هو 90°. يمكنك أيضًا كتابة اتجاه مثل «40 شمال الغرب» أو «غرب».'},
  opts:[{id:'n',name:{en:'How many vectors',ar:'عدد المتجهات'},def:'2',list:[['1',{en:'One: find its components',ar:'متجه واحد: أوجد مركبتيه'}],['2',{en:'Two vectors',ar:'متجهان'}],['3',{en:'Three vectors',ar:'ثلاثة متجهات'}],['4',{en:'Four vectors',ar:'أربعة متجهات'}]]},
   {id:'q',name:{en:'The vectors are',ar:'المتجهات هي'},list:[['d',{en:'Displacements',ar:'إزاحات'}],['F',{en:'Forces',ar:'قوى'}],['v',{en:'Velocities',ar:'سرعات متجهة'}]]},
   {id:'r',if:o=>o.n!=='1',name:{en:'Work with',ar:'المطلوب التعامل مع'},list:[['sum',{en:'Their sum: the resultant R',ar:'مجموعها: المحصلة R'}],['bal',{en:'The vector E that balances them',ar:'المتجه E الذي يوازنها'}]]}],
  note:(S,L,f,K,g)=>{const k=S[0].k,c=K.cfg,o=[],A=L==='ar',free=c.n>1&&!c.L.concat('R').some(q=>['th'+q,q+'x',q+'y'].some(i=>g[i]!==undefined)),p=c.q==='F',say=(id,s)=>{if(k[id]!==undefined&&(k[id.slice(2)]===undefined||k[id.slice(2)]>1e-12))S.forEach(q=>o.push((A?'اتجاه ':'Direction of ')+s+': '+compassText(q.k[id],L,p)+'.'))};if(/^th/.test(f))say(f,f==='thR'?c.Rs:f.slice(2));else if(free)o.push(A?'لم تُعطَ أي اتجاهات، لذلك نرسم A نحو الشرق.':'No directions are given, so we draw A towards the east.');else if(c.n>1)say('thR',c.Rs);else say('thA','A');
   if(c.n>1&&k.R!==undefined&&k.R<1e-9*Math.max(...c.L.map(q=>k[q]||0)))o.push(A?'مجموع المتجهات صفر، لذلك لا اتجاه له.':'The vectors add up to zero, so there is no direction.');return o.filter((x,i)=>o.indexOf(x)===i)},
  eg:[{story:{en:'A hiker walks 6 km east and then 9 km at 60° north of east. How far is the hiker from the start?',ar:'يمشي متنزه 6 km شرقًا ثم 9 km باتجاه 60° شمال الشرق. كم يبعد عن نقطة البداية؟'},v:{A:'6 km',thA:'east',B:'9 km',thB:'60 N of E'},u:'km',find:'R'},
   {story:{en:'A rope pulls with 80 N at 35° above the +x axis. Find the horizontal part.',ar:'يسحب حبل بقوة 80 N بزاوية 35° فوق محور +x. أوجد المركبة الأفقية.'},o:{n:'1',q:'F'},v:{A:'80 N',thA:'35'},find:'Ax'},
   {story:{en:'Two ropes pull a ring: 12 N east and 16 N north. Which force keeps the ring at rest?',ar:'يسحب حبلان حلقة: 12 N شرقًا و 16 N شمالًا. ما القوة التي تبقي الحلقة ساكنة؟'},o:{q:'F',r:'bal'},v:{A:'12 N',thA:'east',B:'16 N',thB:'north'},find:'R'},
   {story:{en:'A boat moves at 5 m/s north across a river. The water moves at 2 m/s east. In which direction does the boat really move?',ar:'يتحرك قارب بسرعة 5 m/s شمالًا عبر نهر. يتحرك الماء بسرعة 2 m/s شرقًا. في أي اتجاه يتحرك القارب فعلًا؟'},o:{q:'v'},v:{A:'5 m/s',thA:'north',B:'2 m/s',thB:'east'},find:'thR'},
   {story:{en:'The angle between a 10 N force and a 7 N force is 50°. How big is the resultant?',ar:'الزاوية بين قوة 10 N وقوة 7 N هي 50°. ما مقدار المحصلة؟'},o:{q:'F'},v:{A:'10 N',B:'7 N',ph:'50°'},find:'R'}]},
 {id:'ropes',name:{en:'Hanging from two ropes',ar:'جسم معلق بحبلين'},find:'T1',setup:ropeSetup,vars:[],eqs:[],
  hint:{en:'Measure the angles from the horizontal (the ceiling). If the angle is from the vertical, type 90 minus it.',ar:'قس الزوايا من الأفقي (السقف). إذا كانت الزاوية من الرأسي فاكتب 90 ناقص الزاوية.'},
  note:(S,L)=>{const k=S[0].k;return k.T1>1e-9&&Math.abs(k.T1-k.T2)<1e-6*k.T1?[L==='ar'?'الزاويتان متساويتان، لذلك يحمل كل حبل القوة نفسها.':'The angles are equal, so each rope pulls with the same force.']:k.T1!==undefined&&k.T2!==undefined?[L==='ar'?'الحبل الأقرب إلى الرأسي يحمل قوة أكبر.':'The rope that is closer to vertical carries more force.']:[]},
  eg:[{story:{en:'A 20 kg sign hangs from two ropes. Rope 1 makes 30° and rope 2 makes 60° with the ceiling. Find the tension in rope 1.',ar:'لافتة كتلتها 20 kg معلقة بحبلين. يصنع الحبل 1 زاوية 30° والحبل 2 زاوية 60° مع السقف. أوجد الشد في الحبل 1.'},v:{m:'20 kg',t1:'30°',t2:'60°',g:'9.8 m/s²'},find:'T1'},
   {story:{en:'A 45 N picture hangs from two wires. Each wire pulls with 30 N at the same angle. Find the angle.',ar:'صورة وزنها 45 N معلقة بسلكين. يسحب كل سلك بقوة 30 N بالزاوية نفسها. أوجد الزاوية.'},v:{Fg:'45 N',T1:'30 N',T2:'30 N',g:'9.8 m/s²'},find:'t1'}]}];

/* THE PICTURE: one layout in "drawing units" that the 2D and the 3D scene share. It changes its scale to fit every number. */
const D2=SolveDraw,{plain,real,ux,uy,mass,has,num}=D2,small=()=>innerWidth<860,RCOL=['#0A6A88','#B8913A'];
const fc=(C,q)=>q==='p'?(C.a||'#2F6FD0'):q==='n'?(C.ok||'#1E8A55'):q==='g'?(C.hot||'#D9534F'):q==='f'?(C.brass||'#B8913A'):C.dark?'#C9A0F0':'#7A3FB0';
const VCOL={A:'p',B:'n',C:'f',D:'net',R:'g'};
let XF=null,FS=null;const Q_=(s,v,dir,c,x)=>({s,v,dir,c,...x});
/* the mass is not known: take 1 kg to find the directions and proportions of the forces. No size is shown then */
function withMass(K,k){try{const g={};K.vars.forEach(v=>{if(has(k[v.id]))g[v.id]=k[v.id]});const r=SolveKit.engine(K).solve({...g,g:has(k.g)?k.g:9.8,m:1},'FN');return r.sols&&r.sols[0].k}catch(e){return null}}
function exScene(kind,sols,K){
 let k=sols[sols.length-1].k;const id=kind.id,cfg=K.cfg||{},X={id:(XF?XF.id:0)+1,kind:id,cfg,k,B:[],poly:null,vec:null,T:4,rate:1,mv:false,still:true},rel=(id==='floor'||id==='ramp')&&!has(k.FN)&&!has(k.m)&&!has(k.Fg)?withMass(K,k):null,mv=has(k.a)&&!cfg.st&&id!=='vec'&&id!=='ropes',fr=k.f>0;
 let a=mv?k.a:0,T=has(k.t)&&k.t>0?k.t:4,vi=has(k.vi)?k.vi:has(k.vf)&&mv?k.vf-a*T:0;if(fr&&a<0){if(!has(k.vi)&&!has(k.vf))vi=-a*T;T=Math.min(T,vi>0?-vi/a:T)}
 const m0=k.m;if(rel){k={...rel};X.rel=true}X.known=has(k.vi)||has(k.vf);X.mv=mv;X.a=a;X.vi=vi;X.T=T;X.x=t=>vi*t+.5*a*t*t;X.v=t=>vi+a*t;
 let lo=Math.min(0,X.x(T)),hi=Math.max(0,X.x(T));if(a&&-vi/a>0&&-vi/a<T){lo=Math.min(lo,X.x(-vi/a));hi=Math.max(hi,X.x(-vi/a))}
 X.still=!mv||!(hi-lo>0);X.span=X.still?10:hi-lo;X.lo=lo;X.rate=T>=2.5&&T<=12?1:T/6;X.xu=X.span>=5000?['km',1e3]:X.span<.5?(X.span<.005?['mm',.001]:['cm',.01]):['m',1];
 X.u=t=>X.still?.5:(X.x(t)-X.lo)/X.span;const th=has(k.th)?k.th:id==='ramp'?30:0,c=ux(th),s=uy(th),fN_=(n,v)=>Q_(n,v,0,'n');
 if(id==='floor'){const up=cfg.s>0,f=[Q_('F_N',k.FN,90,'n'),Q_('F_g',k.Fg,-90,'g',{mid:1,lo:-3})];if(!cfg.no)f.push(Q_('F',k.F,cfg.an?(up?th:-th):0,'p',{push:cfg.an&&!up}));f.push(Q_(cfg.fs,k.f,180,'f',{low:1}));
  X.B.push({w:4.6,h:3.6,m:m0,ang:0,at:u=>[X.still?13:6+u*14,0],f,net:cfg.st?0:k.Fn,nd:0});X.poly=[[-14,0],[46,0]];X.ruler=u=>[6+u*14,0];X.need=[2,24,-1,4]}
 else if(id==='ramp'||id==='pulley'){const p=id==='pulley',L=p?18:21,H0=p?Math.max(0,15-L*s):0,d=p?-cfg.w:cfg.d,s0=p?(d>0?14.5:6.5):d>0?16:5,run=p?8:11,pos=q=>[q*c,H0+q*s];
  X.poly=[[0,0],[L*c,0],[L*c,H0+L*s],[0,H0]];X.th=th;X.showTh=has(k.th);X.base=[0,H0];X.len0=L;
  const f=[Q_('F_N',k.FN,th+90,'n'),Q_(p?'F_g1':'F_g',p?(has(k.m1)&&has(k.g)?k.m1*k.g:undefined):k.Fg,-90,'g',{mid:1})];if(p)f.push(Q_('F_T',k.T,th,'p'));else if(cfg.F)f.push(Q_('F',k.F,cfg.F==='up'?th:th+180,'p'));
  if(!p||cfg.fr)f.push(Q_(p?'f_k':cfg.fs,cfg.fr||p?k.f:undefined,d>0?th:th+180,'f',{low:1}));if(!p&&has(k.Fp)&&k.Fp>0)f.push(Q_('F_gx',k.Fp,th+180,'g',{dash:1,only:1}));
  X.B.push({n:p?'1':'',w:p?3.8:4.2,h:p?3:3.4,m:p?k.m1:m0,ang:th,at:u=>pos(X.still?(p?8.5:10.5):s0-d*u*run),f,net:cfg.st||p?0:k.Fn,nd:d>0?th+180:th});if(!p)X.ruler=u=>pos(s0-d*u*run);
  if(p){const T0=pos(L),gap=Math.min(6,(1.6+.4*s)/Math.max(c,.25)),pc=X.pul=[T0[0]+gap*c-.4*s,T0[1]+gap*s+.4*c],hx=pc[0]+1.1;X.B.push({n:'2',w:3,h:3,m:k.m2,ang:0,at:u=>[hx,pc[1]-(X.still?9:d<0?5+u*8:13-u*8)],f:[Q_('F_T',k.T,90,'p'),Q_('F_g2',has(k.m2)&&has(k.g)?k.m2*k.g:undefined,-90,'g',{mid:1})]});X.need=[-1,hx+2,-.5,pc[1]+1.4]}else X.need=[-1,L*c+1,-.5,L*s+.5]}
 else if(id==='vec'){const L=cfg.L.concat(cfg.n>1?['R']:[]),ok=L.every(q=>has(k[q+'x'])&&has(k[q+'y']));X.vec=[];if(ok){let x=0,y=0;const P=[[0,0]];cfg.L.forEach(q=>{X.vec.push({q,s:q,x0:x,y0:y,x1:x+=k[q+'x'],y1:y+=k[q+'y']});P.push([x,y])});if(cfg.n>1)X.vec.push(cfg.bal?{q:'R',s:'E',x0:x,y0:y,x1:0,y1:0}:{q:'R',s:'R',x0:0,y0:0,x1:x,y1:y});
   const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys),z=X.z=Math.min(26/(w||1e-9),17/(h||1e-9)),cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2;
   X.vec.forEach(v=>{v.v=Math.hypot(v.x1-v.x0,v.y1-v.y0);['x0','x1'].forEach(i=>v[i]=(v[i]-cx)*z);['y0','y1'].forEach(i=>v[i]=(v[i]-cy)*z)});X.org=[-cx*z,-cy*z];X.unit=K.wu||'';
   const m=X.vec[X.vec.length-1];X.parts=cfg.n===1||!cfg.bal?[[m.x0,m.y0,m.x1,m.y0,m.s+'_x'],[m.x1,m.y0,m.x1,m.y1,m.s+'_y']].filter(p=>Math.hypot(p[2]-p[0],p[3]-p[1])>.8):[];const r=[...X.vec.map(v=>[v.x0,v.y0]),...X.vec.map(v=>[v.x1,v.y1])];X.need=[Math.min(...r.map(p=>p[0]))-3,Math.max(...r.map(p=>p[0]))+3,Math.min(...r.map(p=>p[1]))-3,Math.max(...r.map(p=>p[1]))+3]}
  else X.need=[-12,12,-9,9];X.T=X.vec.length*1.1+.3;X.still=false}
 else{const t1=has(k.t1)?k.t1:45,t2=has(k.t2)?k.t2:45,kn=[0,11],end=(t,sg)=>{const T=Math.tan(t*Math.PI/180),r=Math.min(14,11/Math.max(T,1e-6));return [sg*r,11+r*T]};X.knot=kn;X.e1=end(t1,-1);X.e2=end(t2,1);if(t1>89.99)X.e1=[0,22];if(t2>89.99)X.e2=[0,22];X.t12=[has(k.t1)?k.t1:null,has(k.t2)?k.t2:null];
  X.B.push({w:5,h:3.4,m:k.m,ang:0,at:()=>[0,4.2],f:[Q_('F_1',k.T1,180-t1,'p',{pt:kn}),Q_('F_2',k.T2,t2,'n',{pt:kn}),Q_('F_g',k.Fg,-90,'g',{mid:1})]});X.need=[Math.min(-6,X.e1[0]-1),Math.max(6,X.e2[0]+1),2,Math.max(X.e1[1],X.e2[1])+1]}
 /* the friction label goes above the surface, unless another force points the same way */
 X.B.forEach(b=>b.f.forEach(q=>{if(q.low&&has(q.v)&&q.v&&!b.f.some(o=>o!==q&&!o.only&&has(o.v)&&o.v&&ux(real(o)-real(q))>.8))q.up=[-uy(b.ang),ux(b.ang)]}));
 const all=[].concat(...X.B.map(b=>b.f)).filter(q=>has(q.v)&&!q.only),mx=Math.max(...all.map(q=>Math.abs(q.v)),0)||1,LM=id==='pulley'?5.6:id==='ropes'?7:7.4;X.len=v=>Math.abs(v)<1e-9*mx?0:Math.max(1.4,Math.abs(v)/mx*LM);
 return X}
/* the arrows of one object: tail point, direction, length */
function arrows(X,b,t){const [x,y]=b.at(X.u(t)),A=b.ang,c=ux(A),s=uy(A),pt=(a,h)=>[x+a*c-h*s,y+a*s+h*c],out=[];b.f.forEach(q=>{if(!has(q.v)||q.only)return;const L=X.len(q.v);if(!L)return;const d=real(q),r=d-A,rc=ux(r),rs=uy(r);let p;
  if(q.pt)p=q.pt;else if(q.low)p=pt(rc>0?b.w/2:-b.w/2,.45);else if(q.mid)p=pt(0,b.h/2);else{const e=q.push?-1:1,m=Math.min(Math.abs(rc)>1e-6?b.w/2/Math.abs(rc):1e9,Math.abs(rs)>1e-6?b.h/2/Math.abs(rs):1e9);p=pt(e*rc*m,b.h/2+e*rs*m);if(q.push)p=[p[0]-ux(d)*L,p[1]-uy(d)*L]}out.push([p[0],p[1],d,L,q])});return out}
const nameQ=q=>small()||XF&&XF.rel?plain(q.s):plain(q.s)+' = '+xN(Math.abs(q.v))+' N';
/* where the label of an arrow goes, in drawing units. k = height of the letters */
function tipOf(q,x,y,d,L,n,k){const w=n.length*.2*k,push=q.push,e=push?-.5:L+.45;const h=q.up?small()?2:1.1:0,Y=y+uy(d)*e+(push?-1:1)*uy(d)*k*.6+(h&&q.up[1]*h);return [x+ux(d)*e+(push?-1:1)*ux(d)*w+(h&&q.up[0]*h),q.lo?Math.min(Y,q.lo*(small()?1.35:1)):Y]}
function rectOf(X){if(X.rect&&X.rs===small())return X.rect;const k=small()?2.6:1.3;let [a,b,c,d]=X.need;for(const u of [0,X.T/2,X.T])X.B.forEach(o=>arrows(X,o,u).forEach(([x,y,g,L,q])=>{const n=nameQ(q),p=tipOf(q,x,y,g,L,n,k),w=n.length*.2*k;a=Math.min(a,p[0]-w,x);b=Math.max(b,p[0]+w,x);c=Math.min(c,p[1]-k*.5,y);d=Math.max(d,p[1]+k*.6,y)}));X.rs=small();return X.rect=[a-.6,b+.6,c-.3,d+.3]}
const boxes=(X,V)=>X.B.length+(X.kind==='vec'?1:0)+(X.mv&&!X.still&&V.w>=640?1:0),freeOf=V=>{const X=XF;if(!X)return D2.free(V,1,false);const r=rectOf(X);return D2.free(V,boxes(X,V),(r[3]-r[2])/(r[1]-r[0])>.62)};
const marks=X=>{if(!X.ruler||X.still||!X.known&&X.kind==='x')return [];const st=nice(X.span,small()?2:4),r=[];for(let v=Math.ceil(X.lo/st-1e-9)*st;v<=X.lo+X.span*1.0001;v+=st){const p=X.ruler((v-X.lo)/X.span);if(!(X.th>0&&Math.hypot(p[0]-X.base[0],p[1]-X.base[1])<(small()?12:9)))r.push([p,lab_(v/X.xu[1])+' '+X.xu[0]])}return r.length>1?r:[]};
const grow=(X,i,t)=>Math.max(0,Math.min(1,(t-i*1.1)/.95));
const EXF={
 init(){FS={t:0,done:false};return FS},
 step(dt,P,S){if(!XF||S.done)return;S.t+=dt*XF.rate;if(S.t>=XF.T){S.t=XF.T;S.done=true}},
 badge(S,P,L){if(!XF)return'';const A=ar(L),X=XF;if(X.kind==='vec')return X.vec.length?(X.cfg.bal?(A?'E يعيد المسار إلى نقطة البداية':'E brings the path back to the start'):A?'المتجهات من الرأس إلى الذيل':'The vectors, tip to tail'):'';if(X.kind==='ropes')return A?'القوى الثلاث متزنة':'The three forces balance';
  if(X.cfg.st)return A?'على وشك الحركة: الاحتكاك في أكبر قيمة':'Just about to move: the friction is at its biggest';if(X.mv&&Math.abs(X.a)<1e-9)return X.vi?(A?'متزنة: السرعة ثابتة':'Balanced: constant velocity'):(A?'متزنة: يبقى الجسم ساكنًا':'Balanced: it stays at rest');return X.mv?'a = '+xN(X.a)+' m/s²':''},
 readout(S,P,L){if(!XF)return[];const A=ar(L),X=XF,o=[];if(X.mv&&!X.still)return [[A?'الزمن t':'Time t',xN(Math.min(S.t,X.T))+' s'],[A?'السرعة v':'Velocity v',xN(X.v(Math.min(S.t,X.T)))+' m/s'],[A?'المسافة Δx':'Distance Δx',xN(X.x(Math.min(S.t,X.T)))+' m']];
  if(X.kind==='vec')return X.vec.slice(-3).map(v=>[v.s,xN(v.v/1)+' '+X.unit]);[].concat(...X.B.map(b=>b.f)).filter((q,i,all)=>has(q.v)&&!X.rel&&!q.only&&all.findIndex(z=>z.s===q.s)===i).slice(0,3).forEach(q=>o.push([plain(q.s),xN(q.v)+' N']));return o},
 hud(x,V,C,S,P,L){if(!XF)return;const X=XF,A=ar(L),f=freeOf(V),t=Math.min(S.t,X.T),nar=b=>b.w<175;
  if(X.kind==='vec'){if(X.vec.length){const b=f.box(0);D2.fbd(x,b,C,{ar:A,title:nar(b)?(A?'من نقطة واحدة':'From 1 point'):(A?'كلها من نقطة واحدة':'All from one point'),f:X.vec.map(v=>Q_(v.s,v.v,Math.atan2(v.y1-v.y0,v.x1-v.x0)*180/Math.PI,VCOL[v.q]))},fc)}return}
  X.B.forEach((b,i)=>{const B=f.box(i),n=X.rel&&Math.abs(b.net)>1e-9?undefined:b.net,z=n!==undefined&&Math.abs(n)<1e-9*(Math.abs(b.f[1].v)||1),d=b.nd+(n<0?180:0),sh=['→','↗','↑','↖','←','↙','↓','↘'][(Math.round(d/45)%8+8)%8],long=xN(Math.abs(n||0)).length>6&&nar(B);
   D2.fbd(x,B,C,{ar:A,title:(nar(B)?(A?'القوى':'Forces'):(A?'مخطط الجسم الحر':'Free-body diagram'))+(b.n?': '+b.n:''),f:b.f,foot:X.kind==='pulley'||n===undefined?'':(long?'':'F_net = ')+(z?'0':xN(Math.abs(n))+' N '+sh)},fc)});
  if(X.mv&&!X.still&&V.w>=640){const B=f.box(X.B.length);if(B.y+B.h<=V.h)D2.vt(x,{...B,h:Math.min(B.h,230)},C,{v:X.v,T:X.T,t,ar:A,title:A?'السرعة مع الزمن':'Velocity–time'});x.save();x.textAlign='left';x.fillStyle=C.ink;x.font=`700 15px ${monoFont}`;x.fillText('t = '+xN(t)+' s',12,72);if(X.rel){x.fillStyle=C.muted;x.font=`600 13px ${A?uiFont:monoFont}`;x.fillText(A?'الكتلة غير معروفة: الأسهم للاتجاه فقط':'Mass not known: arrows show directions',12,X.known?92:112)}if(!X.known){x.fillStyle=C.muted;x.font=`600 13px ${A?uiFont:monoFont}`;x.fillText(X.vi?(A?'الرسم: يبدأ متحركًا':'Drawing: it starts in motion'):(A?'الرسم: يبدأ من السكون':'Drawing: it starts from rest'),12,92)}x.restore()}},
 draw2d(x,V,C,S){if(!XF)return;const X=XF,R=rectOf(X),f=freeOf(V).r,s=Math.min(f[2]/(R[1]-R[0]),f[3]/(R[3]-R[2])),ox=f[0]+f[2]/2-(R[0]+R[1])/2*s,oy=f[1]+f[3]/2+(R[2]+R[3])/2*s,px=v=>ox+v*s,py=v=>oy-v*s,t=Math.min(S.t,X.T),ink=C.ink,line=(a,b,c,d,w,c0,ds)=>{x.save();x.strokeStyle=c0||ink;x.lineWidth=w||2;if(ds)x.setLineDash([5,4]);x.beginPath();x.moveTo(px(a),py(b));x.lineTo(px(c),py(d));x.stroke();x.restore()},shape=(P,c)=>{x.fillStyle=c;x.beginPath();P.forEach((p,i)=>i?x.lineTo(px(p[0]),py(p[1])):x.moveTo(px(p[0]),py(p[1])));x.closePath();x.fill()},txt=(q,a,b,c,z,al)=>D2.text(x,q,px(a),py(b),c||ink,z||13,al,C);
  x.save();x.beginPath();x.rect(0,0,V.w,V.h);x.clip();
  if(X.kind==='vec'){const g=3;for(let a=X.org[0]-90;a<X.org[0]+90;a+=g)line(a,R[2]-90,a,R[3]+90,1,D2.fade(ink,.1));for(let b=X.org[1]-90;b<X.org[1]+90;b+=g)line(R[0]-90,b,R[1]+90,b,1,D2.fade(ink,.1));
   if(X.vec.length){line(R[0]-90,X.org[1],R[1]+90,X.org[1],1.5,D2.fade(ink,.35));line(X.org[0],R[2]-90,X.org[0],R[3]+90,1.5,D2.fade(ink,.35));const last=X.vec.length-1;if(grow(X,last,t)>=1)X.parts.forEach(([a,b,c,d,n],i)=>{line(a,b,c,d,2.5,fc(C,'net'),1);txt(plain(n),i?c+(c>=a?.4:-.4):(a+c)/2,i?b+(d-b)*.2:b+(d>=b&&X.parts.length>1&&X.parts[1][3]<b?.9:-.9),fc(C,'net'),13,i?(c>=X.parts[0][0]?'left':'right'):'center')});
    X.vec.forEach((v,i)=>{const u=grow(X,i,t);if(u<=0)return;const c=fc(C,VCOL[v.q]);D2.arrow(x,px(v.x0),py(v.y0),px(v.x0+(v.x1-v.x0)*u),py(v.y0+(v.y1-v.y0)*u),c,5);if(u>=1){const [a,b]=vLabel(X,v,small()?1.4:1.1);txt(vName(X,v),a,b,c,14)}});x.fillStyle=ink;x.beginPath();x.arc(px(X.org[0]),py(X.org[1]),5,0,6.3);x.fill()}
   else txt(ar(rfLang)?'أضف اتجاهات لرسم المتجهات':'Add directions to draw the vectors',0,0);x.restore();return}
  if(X.poly){if(X.kind==='floor')shape([[-60,0],[80,0],[80,-1],[-60,-1]],D2.fade(ink,.2));else{shape(X.poly,D2.fade(C.brass||'#B8913A',.35));line(-60,0,80,0,2,D2.fade(ink,.4));line(X.poly[3][0],X.poly[3][1],X.poly[2][0],X.poly[2][1],3,C.muted)}}
  marks(X).forEach(([p,q])=>{const n=X.th||0;line(p[0],p[1],p[0]+uy(n)*.5,p[1]-ux(n)*.5,2,C.muted);txt(q,p[0]+uy(n)*1.5,p[1]-ux(n)*1.5,C.muted,12,n>35?'left':'center')});
  if(X.showTh&&X.th>0){x.strokeStyle=ink;x.lineWidth=2;x.beginPath();x.arc(px(X.base[0]),py(X.base[1]),3.4*s,-X.th*Math.PI/180,0);x.stroke();if(X.base[1])line(0,X.base[1],4,X.base[1],1.5,ink,1);txt(num(X.th)+'°',X.base[0]+4.8*ux(X.th/2)+(X.th<12?1.5:0),X.base[1]+4.8*uy(X.th/2),ink,14)}
  const P0=X.B.map(b=>b.at(X.u(t)));
  if(X.kind==='ropes'){const top=Math.max(X.e1[1],X.e2[1]);line(X.e1[0]-2,X.e1[1],X.e1[0]+2,X.e1[1],5,C.muted);line(X.e2[0]-2,X.e2[1],X.e2[0]+2,X.e2[1],5,C.muted);[X.e1,X.e2].forEach(e=>line(e[0],e[1],0,11,3,C.muted));line(0,11,0,7.6,3,C.muted);line(-9,11,9,11,1.5,D2.fade(ink,.5),1);X.t12.forEach((a,i)=>{if(a===null||a<1)return;x.strokeStyle=ink;x.lineWidth=1.5;x.beginPath();if(i)x.arc(px(0),py(11),2.4*s,-a*Math.PI/180,0);else x.arc(px(0),py(11),2.4*s,Math.PI,Math.PI+a*Math.PI/180);x.stroke();txt(num(a)+'°',(i?1:-1)*(small()?6:4.5),small()?9.2:10,ink,13)})}
  if(X.pul){const [a,b]=P0,h=1.5,B=X.B[0],c=ux(X.th),n=uy(X.th);line(a[0]+B.w/2*c-h*n,a[1]+B.w/2*n+h*c,X.pul[0]-1.1*n,X.pul[1]+1.1*c,3,C.muted);line(b[0],b[1]+3,b[0],X.pul[1],3,C.muted);x.fillStyle=C.surface||'#fff';x.strokeStyle=C.muted;x.lineWidth=4;x.beginPath();x.arc(px(X.pul[0]),py(X.pul[1]),1.1*s,0,6.3);x.fill();x.stroke()}
  X.B.forEach((b,i)=>{const [a,y]=P0[i];x.save();x.translate(px(a),py(y));x.rotate(-b.ang*Math.PI/180);x.fillStyle=RCOL[i];x.fillRect(-b.w/2*s,-b.h*s,b.w*s,b.h*s);x.restore();const lb=(b.n?b.n+(small()?'':': '):'')+(has(b.m)&&!(small()&&b.n)?mass(b.m):'');if(lb&&(!small()||b.n)){const h=b.h*(small()?.5:.78);txt(lb,a-uy(b.ang)*h,y+ux(b.ang)*h,ink,13)}});
  X.B.forEach(b=>arrows(X,b,t).forEach(([a,y,d,l,q])=>{const c=fc(C,q.c),n=nameQ(q);D2.arrow(x,px(a),py(y),px(a+ux(d)*l),py(y+uy(d)*l),c,5);x.font=`700 13px ${monoFont}`;const w=x.measureText(n).width/2+6,e=q.push?-1:1,h=q.up?small()?18:16:0,tx=px(a+(q.push?0:ux(d)*l))+e*ux(d)*(w+6)+(h&&q.up[0]*h),ty=Math.max(py(y+(q.push?0:uy(d)*l))-e*uy(d)*15-(h&&q.up[1]*h),q.lo?py(-2.1)+18:-1e9);D2.text(x,n,Math.max(w,Math.min(f[0]+f[2]-w,tx)),ty,c,13,'center',C)}));x.restore()}};
const vName=(X,v)=>small()?v.s:v.s+' = '+xN(v.v)+(X.unit?' '+X.unit:'');
/* beside the middle of the vector, on the outside of the drawing */
function vLabel(X,v,k){const mx=(v.x0+v.x1)/2,my=(v.y0+v.y1)/2,L=Math.hypot(v.x1-v.x0,v.y1-v.y0)||1;let nx=-(v.y1-v.y0)/L,ny=(v.x1-v.x0)/L;const gx=X.vec.reduce((s,q)=>s+q.x0+q.x1,0)/X.vec.length/2,gy=X.vec.reduce((s,q)=>s+q.y0+q.y1,0)/X.vec.length/2,dt=nx*(mx-gx)+ny*(my-gy);if(dt<-1e-6||Math.abs(dt)<1e-6&&ny<0){nx=-nx;ny=-ny}const w=vName(X,v).length*.21*k;return [mx+nx*(w+.4),my+ny*(k*.7+.4)]}

/* 3D */
const G3={};
EXF.three={fov:()=>40,
 build(TH,sc,S,C){lights(TH,sc);G3.ground=new TH.Mesh(new TH.PlaneGeometry(900,600),new TH.MeshStandardMaterial({color:0xcfd5d2,roughness:1}));G3.ground.rotation.x=-Math.PI/2;G3.ground.position.y=-.04;sc.add(G3.ground);G3.grp=null;G3.id=-1},
 update(TH,S,P,C,hi,cm){if(!XF)return;const X=XF,sc=G3.ground.parent,ink=C.dark?'#ffffff':'#13232b',sm=small(),bg=D2.fade(C.surface||'#ffffff',.82),K=sm?2.6:1.3;G3.ground.visible=X.kind!=='vec';G3.ground.material.color.set(C.dark?'#3a4146':'#cfd5d2');
  if(G3.id!==X.id||G3.dark!==C.dark||G3.lang!==rfLang||G3.sm!==sm){if(G3.grp){sc.remove(G3.grp);G3.grp.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose()}})}const g=G3.grp=new TH.Group();sc.add(g);Object.assign(G3,{id:X.id,dark:C.dark,lang:rfLang,sm});
   const mat=c=>new TH.MeshStandardMaterial({color:c,roughness:.8}),box=(w,h,d,c,x,y,z)=>{const m=new TH.Mesh(new TH.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z||0);g.add(m);return m},tag=(q,h,x,y,z,c)=>{const s=postLabel(TH,q,c||ink,h,bg);s.position.set(x,y,z||0);s.renderOrder=6;s.material.depthTest=false;g.add(s);return s};
   if(X.kind==='vec'){g.rotation.x=-.45;const R=rectOf(X),pl=new TH.Mesh(new TH.PlaneGeometry(200,140),mat(C.dark?0x33393d:0xe6e0cf));pl.position.z=-.25;g.add(pl);const pts=[];for(let a=-60;a<=60;a+=3)pts.push(X.org?X.org[0]+a:a,-60,-.2,X.org?X.org[0]+a:a,60,-.2,-80,(X.org?X.org[1]:0)+a,-.2,80,(X.org?X.org[1]:0)+a,-.2);const ge=new TH.BufferGeometry();ge.setAttribute('position',new TH.Float32BufferAttribute(pts,3));g.add(new TH.LineSegments(ge,new TH.LineBasicMaterial({color:C.dark?0x59636a:0xbdb39a})));
    if(!X.vec.length)tag(ar(rfLang)?'أضف اتجاهات لرسم المتجهات':'Add directions to draw the vectors',1.6,0,0,1);else{const ax=mat(C.dark?0x9aa7ad:0x6b7378);[[100,.1,X.org[0],X.org[1]],[.1,80,X.org[0],X.org[1]]].forEach(([w,h,x,y])=>{const m=new TH.Mesh(new TH.BoxGeometry(w,h,.05),ax);m.position.set(x,y,-.15);g.add(m)});const o=new TH.Mesh(new TH.SphereGeometry(.45,18,12),mat(C.dark?0xffffff:0x13232b));o.position.set(X.org[0],X.org[1],.2);g.add(o)}
    G3.v=X.vec.map(v=>{const c=fc(C,VCOL[v.q]),p=vLabel(X,v,K),l=tag(vName(X,v),K,p[0],p[1],.8,c);return {v,a:D2.arrow3(TH,g),l,c}});G3.p=X.vec.length?X.parts.map(([a,b,c,d,n],i)=>{const o=new TH.Group();g.add(o);const N=Math.max(2,Math.round(Math.hypot(c-a,d-b)/.9)),m=mat(fc(C,'net'));for(let j=0;j<N;j++){const r=new TH.Mesh(new TH.BoxGeometry(i?.14:Math.abs(c-a)/N*.55,i?Math.abs(d-b)/N*.55:.14,.1),m);r.position.set(a+(c-a)*(j+.5)/N,b+(d-b)*(j+.5)/N,.1);o.add(r)}const s=postLabel(TH,plain(n),fc(C,'net'),K,bg);s.material.depthTest=false;s.renderOrder=6;s.position.set(i?c+(c>=a?1:-1)*(X.parts.length>1&&X.parts[0][2]<X.parts[0][0]?-1:1)*K*.8:(a+c)/2,i?b+(d-b)*.2:b-(X.parts[1]&&X.parts[1][3]<b?-1:1)*K*.75,.5);o.add(s);return o}):[]}
   else{G3.v=[];if(X.kind==='floor')box(200,.04,8,C.dark?0x5a4c3a:0xc9a878,20,0,0);
    else if(X.poly){const sh=new TH.Shape();X.poly.forEach((p,i)=>i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]));const e=new TH.Mesh(new TH.ExtrudeGeometry(sh,{depth:7,bevelEnabled:false}),mat(C.dark?0x7a6242:0xb98a56));e.position.z=-3.5;g.add(e)}
    marks(X).forEach(([p,q])=>{const n=X.th||0,m=box(.14,.06,7,0xffffff,p[0],p[1]+.02,0);m.rotation.z=n*Math.PI/180;tag(q,sm?2:1.15,p[0]+uy(n)*(sm?2.2:1.7),p[1]-ux(n)*(sm?2:1.4),3.6)});
    if(X.showTh&&X.th>0){const [a,b]=X.base,r=new TH.Mesh(new TH.RingGeometry(3.1,3.4,24,1,0,X.th*Math.PI/180),new TH.MeshBasicMaterial({color:ink,side:TH.DoubleSide,transparent:true,depthTest:false}));r.renderOrder=5;r.position.set(a,b,3.6);g.add(r);tag(num(X.th)+'°',K*1.1,a+(sm?5.6:4.9)*ux(X.th/2)+(X.th<12?1.5:0),b+(sm?5.6:4.9)*uy(X.th/2),3.6);if(b){const m=box(4,.08,.05,0xffffff,2,b,3.6);m.material.color.set(ink)}}
    G3.rope=[];const rope=()=>{const r=D2.rod(TH,g,C.dark?0xb9c3c8:0x6b7378,.12);G3.rope.push(r);return r};
    if(X.pul){rope();rope();const w=G3.w=new TH.Mesh(new TH.TorusGeometry(1.1,.24,10,32),mat(0x8a949a));w.position.set(X.pul[0],X.pul[1],0);g.add(w);const q=new TH.Mesh(new TH.CylinderGeometry(.3,.3,1.4,14),mat(0x59636a));q.rotation.x=Math.PI/2;q.position.copy(w.position);g.add(q);const T=X.poly[2];D2.rod(TH,g,0x59636a,.2)(T[0]-.4*ux(X.th),T[1]-.4*uy(X.th),X.pul[0],X.pul[1],-.8)}
    if(X.kind==='ropes'){[X.e1,X.e2].forEach(e=>{rope()(e[0],e[1],0,11);box(4,.5,3,0x8a949a,e[0],e[1]+.25,0)});rope()(0,11,0,7.6);const kn=new TH.Mesh(new TH.SphereGeometry(.4,16,12),mat(0x13232b));kn.position.set(0,11,0);g.add(kn);X.t12.forEach((a,i)=>{if(a===null||a<1)return;const r=new TH.Mesh(new TH.RingGeometry(2.2,2.4,24,1,i?0:Math.PI-a*Math.PI/180,a*Math.PI/180),new TH.MeshBasicMaterial({color:ink,side:TH.DoubleSide,transparent:true,depthTest:false}));r.renderOrder=5;r.position.set(0,11,.5);g.add(r);tag(num(a)+'°',K,(i?1:-1)*(sm?6:4.5),sm?9:10,.5)});const hz=box(16,.06,.05,0xffffff,0,11,.4);hz.material.color.set(ink);hz.material.transparent=true;hz.material.opacity=.4}
    G3.b=X.B.map((b,i)=>{const o=D2.crate(TH,b.w,b.h,RCOL[i]);g.add(o);o.rotation.z=b.ang*Math.PI/180;const lb=sm&&b.n?b.n:(b.n?b.n+': ':'')+(has(b.m)?mass(b.m):'');if(lb&&(!sm||b.n)){const l=postLabel(TH,lb,'#ffffff',sm?2.4:.95);l.position.set(0,sm?b.h/2:b.h*.78,b.w*.4+.6);o.add(l)}
     return {o,ar:arrows(X,b,0).map(r=>{const n=nameQ(r[4]);return {a:D2.arrow3(TH,g),n,l:tag(n,K,0,0,0,fc(C,r[4].c))}})}})}
   if(window.Look3D&&Look3D.tag)Look3D.tag(TH,sc,null,C.dark)}
  const t=Math.min(S.t,X.T);if(X.kind==='vec'){G3.v.forEach((r,i)=>{const u=grow(X,i,t),v=r.v;r.a.set(v.x0,v.y0,.3,Math.atan2(v.y1-v.y0,v.x1-v.x0)*180/Math.PI,Math.hypot(v.x1-v.x0,v.y1-v.y0)*u,r.c);r.l.visible=u>=1});G3.p.forEach(o=>o.visible=grow(X,X.vec.length-1,t)>=1);return}
  const p=X.B.map(b=>b.at(X.u(t)));X.B.forEach((b,i)=>{const r=G3.b[i];r.o.position.set(p[i][0],p[i][1],0);arrows(X,b,t).forEach(([x,y,d,L,q],j)=>{const e=r.ar[j];if(!e)return;e.a.set(x,y,b.w*.4+.3,d,L,fc(C,q.c));const z=tipOf(q,x,y,d,L,e.n,K);e.l.position.set(z[0],z[1],b.w*.4+.4)})});
  if(X.pul){const [a,b]=p,B=X.B[0],c=ux(X.th),n=uy(X.th);G3.rope[0](a[0]+B.w/2*c-1.5*n,a[1]+B.w/2*n+1.5*c,X.pul[0]-1.1*n,X.pul[1]+1.1*c);G3.rope[1](b[0],b[1]+3,b[0],X.pul[1]);G3.w.rotation.z=-X.u(t)*6*X.cfg.w}},
 observer(){const el=FK?FK.el:$('#p-ex'),sc=el.querySelector('.scene')||el,w=Math.max(10,sc.clientWidth),h=Math.max(10,sc.clientHeight);if(!XF)return {pos:[10,6,50],look:[10,5,0]};return D2.fit(rectOf(XF),freeOf({w,h}).r,w,h,40)},
 zoom(S){const X=XF,o=EXF.three.observer();if(!X||X.kind==='vec'||X.kind==='ropes')return {pos:o.pos.map((v,i)=>o.look[i]+(v-o.look[i])*.8),look:o.look};const p=X.B[0].at(X.u(Math.min(S.t,X.T))),w=innerWidth>=860?4:1;return {pos:[p[0]+w+3,p[1]+6,28],look:[p[0]+w,p[1]+2,0]}}};

let FK=null;const reset=end=>{if(FS)Object.assign(FS,end&&XF&&XF.kind==='vec'?{t:XF.T,done:true}:{t:0,done:false})};
const kit=SolveKit.create({id:'rf',kinds:EXK,
 onIdle(kind,sols,K){if(!sols.length)return;XF=exScene(kind,sols,K);reset(true);if(FK){FK.play(false);if(FK.draw)FK.draw()}},
 onSolve(kind,sols,K){XF=exScene(kind,sols,K);reset();if(FK){FK.setCam('observer');FK.play(true)}},
 onWatch(){reset();if(FK)FK.play(true);if(innerWidth<860)$('#p-ex .scene').scrollIntoView({block:'start',behavior:'smooth'})}});
const SPEC={id:'ex',lang:'en',cam:'observer',title:{en:'Your exercise',ar:'تمرينك'},
 alt:{en:'The forces or vectors of your exercise as arrows, with a free-body diagram. The drawing changes its scale to fit your numbers.',ar:'قوى تمرينك أو متجهاته على شكل أسهم، مع مخطط الجسم الحر. يغيّر الرسم مقياسه ليناسب أعدادك.'},
 panel:(el,L)=>{kit.render(el,L);if(L!==rfLang&&FK)changeLanguage(L,'ex')},module:EXF};
return {show(on){if(on&&!FK){SPEC.lang=rfLang;FK=rfKits.ex=SimKit.mount($('#p-ex'),SPEC);FK.play(false)}if(FK)FK.setActive(on)},kit}})();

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
