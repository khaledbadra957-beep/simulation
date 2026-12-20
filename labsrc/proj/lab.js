/* =========================================================
   PROJECTILES AND CIRCULAR MOTION — Calm Edition (Inspire Physics G10, Module 6).
   Separate 3D and 2D screens per topic + tap-a-part cards in 2D & 3D + 2D/3D view switch.
   All physics, book Examples 1–4, guided stories, Arabic text, sound blips, and 15 Challenge questions preserved.
   ========================================================= */
const G=9.8, TAU=2*Math.PI, rad=v=>v*Math.PI/180, deg=v=>v*180/Math.PI;
const ar=L=>L==='ar', tr=(L,e,a)=>L==='ar'?a:e;
const LRI=s=>'\u2066'+String(s).replace(/ /g,'\u00a0')+'\u2069';
const isoAr=(L,s)=>L==='ar'?LRI(s):String(s);
const prClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const word=(en,arTxt)=>({en,ar:arTxt});
const qn=(n,d=2)=>(Math.abs(n)<.5*10**-d?0:n).toFixed(d).replace('-','−'), n1=v=>qn(v,1);
function alpha2(c,a){const s=(c||'#888').trim().replace('#','');if(!/^[0-9a-f]{6}$/i.test(s))return c;const n=parseInt(s,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
function fN(v){const a=Math.abs(v);return a<1e-9?'0 N':(a<.1?v.toPrecision(2):a<10?v.toFixed(2):a<100?v.toFixed(1):v.toFixed(0)).replace(/^-/,'−')+' N'}

/* ---------- Shared 2D & 3D drawing helpers ---------- */
function arrow(x,x0,y0,x1,y1,c,w){
 if(Math.hypot(x1-x0,y1-y0)<2)return;
 const a=Math.atan2(y1-y0,x1-x0);
 x.strokeStyle=c;x.fillStyle=c;x.lineWidth=w||2.5;
 x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();
 x.beginPath();x.moveTo(x1,y1);x.lineTo(x1-9*Math.cos(a-.45),y1-9*Math.sin(a-.45));x.lineTo(x1-9*Math.cos(a+.45),y1-9*Math.sin(a+.45));x.closePath();x.fill();
}
function label3(TH,text,col,h){
 const c=document.createElement('canvas');c.width=256;c.height=96;
 const m=new TH.Sprite(new TH.SpriteMaterial({map:new TH.CanvasTexture(c),transparent:true,depthWrite:false}));
 m.userData.cv=c;m.scale.set(h*2.67,h,1);m.raycast=()=>{};relabel(m,text,col);return m;
}
function relabel(m,text,col,bg){
 if(m.userData.txt===text+col+bg)return;m.userData.txt=text+col+bg;
 const c=m.userData.cv,x=c.getContext('2d');x.clearRect(0,0,256,96);
 if(bg){x.fillStyle=bg;x.beginPath();x.roundRect?x.roundRect(4,8,248,80,14):x.rect(4,8,248,80);x.fill()}
 x.font='700 '+(text.length>8?40:text.length>6?46:56)+'px "IBM Plex Mono",monospace';
 x.textAlign='center';x.textBaseline='middle';
 if(!bg){x.lineWidth=9;x.lineJoin='round';x.strokeStyle='rgba(255,255,255,.85)';x.strokeText(text,128,50)}
 x.fillStyle=col;x.fillText(text,128,50);m.material.map.needsUpdate=true;
}
function person(TH,col,down){
 const g=new TH.Group(),sk=new TH.MeshStandardMaterial({color:0xc69c6d}),cl=new TH.MeshStandardMaterial({color:col,roughness:.6}),dk=new TH.MeshStandardMaterial({color:0x2b3238});
 [-.1,.1].forEach(z=>{const l=new TH.Mesh(new TH.BoxGeometry(.14,.8,.14),dk);l.position.set(0,.4,z);g.add(l)});
 const b=new TH.Mesh(new TH.BoxGeometry(.3,.66,.42),cl);b.position.y=1.13;g.add(b);
 const h=new TH.Mesh(new TH.SphereGeometry(.15,16,12),sk);h.position.y=1.63;g.add(h);
 [-.17,.17].forEach(z=>{const a=new TH.Mesh(down?new TH.BoxGeometry(.1,.56,.1):new TH.BoxGeometry(.56,.1,.1),cl);if(down)a.position.set(0,1.05,z*1.55);else a.position.set(.28,1.0,z);g.add(a)});
 g.userData.cl=cl;return g;
}
function lights(TH,sc){sc.add(new TH.HemisphereLight(0xffffff,0x667766,.8));const dl=new TH.DirectionalLight(0xffffff,.6);dl.position.set(20,50,30);sc.add(dl)}
function setArrow(TH,A,x,y,z,dx,dy,L,dz){if(!(L>.02)){A.visible=false;return}A.visible=true;A.position.set(x,y,z);A.setDirection(new TH.Vector3(dx,dy,dz||0).normalize());A.setLength(L,Math.min(.35,L*.4),Math.min(.25,L*.3))}
function dashLine(TH,col,n){const g=new TH.BufferGeometry();g.setAttribute('position',new TH.BufferAttribute(new Float32Array(n*3),3));const l=new TH.Line(g,new TH.LineBasicMaterial({color:col}));l.frustumCulled=false;l.raycast=()=>{};return l}
function setLine(l,pts){const a=l.geometry.attributes.position;pts.forEach((p,i)=>a.setXYZ(i,p[0],p[1],p[2]));a.needsUpdate=true;l.geometry.setDrawRange(0,pts.length)}
function mkHitMat(TH){return new TH.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:TH.DoubleSide})}
function tagPart(obj,partId){if(!obj)return;obj.userData.part=partId;if(obj.traverse)obj.traverse(m=>{if(m.isMesh)m.userData.part=partId})}
function setHitSeg(TH,mesh,x0,y0,z0,x1,y1,z1,r){
 const v=new TH.Vector3(x1-x0,y1-y0,z1-z0),len=v.length();
 if(len<.02){mesh.visible=false;return}
 mesh.visible=true;mesh.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
 mesh.quaternion.setFromUnitVectors(new TH.Vector3(0,1,0),v.normalize());
 mesh.scale.set(r,len,r);
}

const tabTitles={
 home:word('Home','الرئيسية'),intro:word('Intro','مقدمة'),
 launch3d:word('Projectiles','المقذوفات'),launch:word('Projectiles','المقذوفات'),
 circle3d:word('Circular motion','الحركة الدائرية'),circle:word('Circular motion','الحركة الدائرية'),
 relative3d:word('Relative velocity','السرعة النسبية'),relative:word('Relative velocity','السرعة النسبية'),
 chal:word('Challenge','التحدي')
};
const uiFont='system-ui,"Segoe UI",Tahoma,sans-serif';
let prLang='en';
const prKits={}, prCards={}, prBoards={};
window.prKits=prKits;window.prCards=prCards;

/* ======================= 1. PROJECTILES PHYSICS ======================= */
/* Book: Example 1 plate (1.05 m, 0.74 m/s), Example 2 ball (4.5 m/s, 66°). OWN NUMBERS: 1.5 m/s for the drop-and-throw pair. */
const PCOL=['#E89B00','#8E5BD0','#1E8A55'], PR=.04, STROBE=.05;
const VXC=C=>C.a||'#2F6FD0', VYC=C=>C.hot||'#D9534F';
function pBalls(P){const h=P.h,v=P.v;
 if(P.mode===0)return [{vx:v,vy:0,h,c:0,z:.12},{vx:0,vy:0,h,c:1,z:-.12}];
 if(P.mode===2)return [30,45,60].map((a,i)=>({vx:v*Math.cos(rad(a)),vy:v*Math.sin(rad(a)),h,c:[2,0,1][i],z:(i-1)*.18,ang:a}));
 const a=rad(P.ang);return [{vx:v*Math.cos(a),vy:v*Math.sin(a),h,c:0,z:0,ang:P.ang}]}
const pMain=P=>P.mode===2?1:0, tLand=b=>(b.vy+Math.sqrt(b.vy*b.vy+2*G*b.h))/G, isPlate=P=>P.obj===1&&P.mode===1;
function pAt(b,t){if(t<0)return {x:b.vx*t,y:b.h,vx:b.vx,vy:0,land:false};const T=tLand(b),u=Math.min(t,T);return {x:b.vx*u,y:b.h+b.vy*u-G/2*u*u,vx:b.vx,vy:b.vy-G*u,land:t>=T&&T>0}}
function pView(P){const B=pBalls(P);let xm=.4,ym=Math.max(.3,P.h);B.forEach(b=>{xm=Math.max(xm,b.vx*tLand(b));ym=Math.max(ym,b.h+(b.vy>0?b.vy*b.vy/2/G:0))});return {xm,ym}}
function pState(P){const B=pBalls(P),T=Math.max(...B.map(tLand));return {t:isPlate(P)&&P.ang===0&&P.h>0?-.6:0,T,stop:T+.4,top:false,done:false}}

function launcher3D(TH){
 const g=new TH.Group(),m=new TH.MeshStandardMaterial({color:0x4a5560,roughness:.5,metalness:.3});
 const tube=new TH.Mesh(new TH.CylinderGeometry(.055,.06,.32,20,1,true),m);tube.position.y=-.16;tube.material.side=TH.DoubleSide;g.add(tube);
 const ring=new TH.Mesh(new TH.TorusGeometry(.057,.012,8,20),m);ring.rotation.x=Math.PI/2;g.add(ring);
 return g;
}

/* ======================= 2. CIRCULAR MOTION PHYSICS ======================= */
/* Book: Example 3 stopper 13 g, 0.93 m, 1.18 s. OWN NUMBERS: the circle is 2.0 m above the floor (for the cut-string flight). */
const CH=2.0;
function cK(P){const v=2*Math.PI*P.r/P.T,a=v*v/P.r;return {v,a,m:P.m/1000,F:P.m/1000*a,w:2*Math.PI/P.T}}
function cState(P){return {t:0,cutT:P.cut?1.75*P.T:null,stop:P.cut?1.75*P.T+Math.sqrt(2*CH/G)+.6:3*P.T,done:false}}
function cPos(S,P){const K=cK(P),tc=S.cutT;if(tc==null||S.t<tc){const ph=K.w*S.t;return {x:P.r*Math.cos(ph),y:CH,z:-P.r*Math.sin(ph),vx:-K.v*Math.sin(ph),vy:0,vz:-K.v*Math.cos(ph),free:false}}
 const uL=Math.sqrt(2*CH/G),u=Math.min(S.t-tc,uL);return {x:K.v*u,y:CH-G/2*u*u,z:P.r,vx:K.v,vy:-G*u,vz:0,free:true,landed:S.t-tc>=uL,d:K.v*u}}
const acF=a=>a>=10?a.toFixed(0):a.toFixed(1), fF=F=>F.toFixed(2)+' N';

/* ======================= 3. RELATIVE VELOCITY PHYSICS ======================= */
/* Book: bus 8 m/s with a 1 m/s walk; Example 4 marble 0.75 m/s north on a ferry going 4.0 m/s east.
   OWN NUMBERS: the river (40 m wide, current 3.0 m/s, boat 4.0 m/s), the bus walk of 10 m and the 6.0 m deck. */
const RLF=[{hx:5.5,hz:1.0,k:.45},{hx:6.5,hz:3.2,k:.8},{hx:0,hz:20,k:1.6}], RCOL={f:'#2F6FD0',u:'#1E8A55',g:'#E07B00'};
function rlK(P){const d=rad(P.udir),ux=P.u*Math.cos(d),un=P.u*Math.sin(d),gx=P.V+ux,gn=un;return {ux,un,gx,gn,g:Math.hypot(gx,gn),d}}
function rlDist(P){const F=RLF[P.frame],along=Math.abs(Math.cos(rad(P.udir)))>.5;if(P.frame===2)return along?P.u*10:40;return along?2*F.hx-1:2*F.hz-.4}
function rlState(P){return {t:0,T:P.u>.01?rlDist(P)/P.u:8,done:false}}
function rlL0(P){const D=rlDist(P),d=rad(P.udir);return [-Math.cos(d)*D/2,-Math.sin(d)*D/2]}
function rlObj(S,P){const K=rlK(P),l0=rlL0(P),t=Math.min(S.t,S.T),lx=l0[0]+K.ux*t,ln=l0[1]+K.un*t;return {fx:P.V*t,lx,ln,x:P.V*t+lx,n:ln,t}}
function dirTxt(x,n,L,fromN){
 const A=ar(L),w=A?{E:'الشرق',W:'الغرب',N:'الشمال',S:'الجنوب',e:'شرق',w:'غرب',n:'شمال',s:'جنوب'}:{E:'east',W:'west',N:'north',S:'south',e:'east',w:'west',n:'north',s:'south'};
 if(Math.hypot(x,n)<1e-6)return '';
 if(Math.abs(n)<1e-6)return x>0?w.E:w.W;
 if(Math.abs(x)<1e-6)return n>0?w.N:w.S;
 if(fromN){const a=Math.round(deg(Math.atan(Math.abs(x)/Math.abs(n))));return a+'° '+(x>0?w.e:w.w)+(A?' ':' of ')+(n>0?w.N:w.S)}
 const a=Math.round(deg(Math.atan(Math.abs(n)/Math.abs(x))));return a+'° '+(n>0?w.n:w.s)+(A?' ':' of ')+(x>0?w.E:w.W);
}
const RLN={en:[['Bus relative to the road','You relative to the bus','You relative to the road'],['Ferry relative to the water','Marble relative to the ferry','Marble relative to the water'],['Water relative to the shore','Boat relative to the water','Boat relative to the shore']],
 ar:[['الحافلة بالنسبة إلى الطريق','أنت بالنسبة إلى الحافلة','أنت بالنسبة إلى الطريق'],['العبّارة بالنسبة إلى الماء','الكرة الزجاجية بالنسبة إلى العبّارة','الكرة الزجاجية بالنسبة إلى الماء'],['الماء بالنسبة إلى الشاطئ','القارب بالنسبة إلى الماء','القارب بالنسبة إلى الشاطئ']]};
const rnum=(v,P)=>P.frame===0&&Number.isInteger(+v.toFixed(6))?String(Math.round(v)):(Math.abs(v)<1&&v!==0?v.toFixed(2):v.toFixed(1));

function rlBus(TH){
 const g=new TH.Group(),yel=new TH.MeshStandardMaterial({color:0xf2c230,roughness:.5}),dk=new TH.MeshStandardMaterial({color:0x22272b}),gl=new TH.MeshStandardMaterial({color:0x9fd3ef,transparent:true,opacity:.18,depthWrite:false,side:TH.DoubleSide});
 const fl=new TH.Mesh(new TH.BoxGeometry(12,.3,2.6),yel);fl.position.y=.85;g.add(fl);const rf=new TH.Mesh(new TH.BoxGeometry(12,.16,2.6),yel);rf.position.y=3.3;g.add(rf);
 [-6,-3,0,3,6].forEach(x=>[-1.25,1.25].forEach(z=>{const p=new TH.Mesh(new TH.BoxGeometry(.14,2.3,.1),yel);p.position.set(x*.98,2.1,z);g.add(p)}));
 [-1.3,1.3].forEach(z=>{const w=new TH.Mesh(new TH.PlaneGeometry(11.8,2.3),gl);w.position.set(0,2.1,z);g.add(w)});
 const fr=new TH.Mesh(new TH.PlaneGeometry(2.6,2.3),gl);fr.rotation.y=Math.PI/2;fr.position.set(5.95,2.1,0);g.add(fr);
 const sk=new TH.Mesh(new TH.BoxGeometry(12,.5,2.62),yel);sk.position.y=.5;g.add(sk);
 [-4,4].forEach(x=>[-1.2,1.2].forEach(z=>{const w=new TH.Mesh(new TH.CylinderGeometry(.48,.48,.32,20),dk);w.rotation.x=Math.PI/2;w.position.set(x,.48,z);g.add(w)}));
 return g;
}
function rlFerry(TH){
 const g=new TH.Group(),hull=new TH.Mesh(new TH.BoxGeometry(14,1.6,6.8),new TH.MeshStandardMaterial({color:0xf2f2f2,roughness:.6}));hull.position.y=.2;g.add(hull);
 const band=new TH.Mesh(new TH.BoxGeometry(14.04,.25,6.84),new TH.MeshStandardMaterial({color:0x1f5f8b}));band.position.y=-.35;g.add(band);
 const deck=new TH.Mesh(new TH.BoxGeometry(13.6,.06,6.6),new TH.MeshStandardMaterial({color:0x9a7b55,roughness:.8}));deck.position.y=1.03;g.add(deck);
 const rail=new TH.MeshStandardMaterial({color:0x5f6a72});[-3.3,3.3].forEach(z=>{const r=new TH.Mesh(new TH.BoxGeometry(13.6,.05,.05),rail);r.position.set(0,1.6,z);g.add(r)});
 const cab=new TH.Mesh(new TH.BoxGeometry(2.6,1.7,2.4),new TH.MeshStandardMaterial({color:0xdfe6ea}));cab.position.set(-5.2,1.9,0);g.add(cab);
 const lines=new TH.Mesh(new TH.PlaneGeometry(.06,6.4),new TH.MeshBasicMaterial({color:0xf5f0e0}));lines.rotation.x=-Math.PI/2;lines.position.set(1.5,1.065,0);g.add(lines);
 return g;
}
function rlBoat(TH){
 const g=new TH.Group(),h=new TH.Mesh(new TH.BoxGeometry(1.5,.55,3.4),new TH.MeshStandardMaterial({color:0xd35400,roughness:.6}));h.position.y=.2;g.add(h);
 const bow=new TH.Mesh(new TH.ConeGeometry(.75,1.1,4),new TH.MeshStandardMaterial({color:0xd35400}));bow.rotation.set(-Math.PI/2,Math.PI/4,0);bow.scale.set(1,1,.5);bow.position.set(0,.2,-2.2);g.add(bow);
 const seat=new TH.Mesh(new TH.BoxGeometry(1.4,.1,.4),new TH.MeshStandardMaterial({color:0x8a6a4a}));seat.position.set(0,.5,.4);g.add(seat);
 const p=person(TH,0xf4f4f4,true);p.scale.setScalar(.7);p.rotation.y=Math.PI/2;p.position.set(0,.35,.6);g.add(p);
 return g;
}

/* ---------- Portrait full-screen camera helper (keeps 3D models big on phones) ---------- */
function isPortraitFull(specId){
 const sc=document.querySelector('#p-'+specId);
 if(!sc||!sc.classList.contains('fc-live'))return false;
 const el=sc.querySelector('.scene');
 return !!(el&&el.clientWidth<el.clientHeight);
}
function fitCam(specId,pos,look,portScale){
 if(!isPortraitFull(specId))return {pos,look};
 const k=portScale||.74;
 return {pos:[look[0]+(pos[0]-look[0])*k,look[1]+(pos[1]-look[1])*k,look[2]+(pos[2]-look[2])*k],look};
}

/* ======================= 3D SCENE BUILDERS ======================= */
function makeProjThree(specId,tapCb){
 const g={};
 return {
  fov:m=>m==='zoom'?40:45,
  tap:tapCb,
  build(TH,sc,S,C){
   lights(TH,sc);
   g.floor=new TH.Mesh(new TH.PlaneGeometry(14,8),new TH.MeshStandardMaterial({color:0xd9d2c3,roughness:.95}));g.floor.rotation.x=-Math.PI/2;g.floor.position.set(2.5,0,0);sc.add(g.floor);
   const tick=new TH.InstancedMesh(new TH.BoxGeometry(.006,.003,.05),new TH.MeshBasicMaterial({color:0x4a4036}),61),m4=new TH.Matrix4();
   for(let i=0;i<=60;i++){m4.makeScale(1,1,i%5?1:2);m4.setPosition(i*.1,.002,.45);tick.setMatrixAt(i,m4)}sc.add(tick);
   const tape=new TH.Mesh(new TH.PlaneGeometry(6.05,.1),new TH.MeshBasicMaterial({color:0xf3e3a8}));tape.rotation.x=-Math.PI/2;tape.position.set(3,.001,.45);sc.add(tape);
   for(let i=1;i<=12;i++){const s=label3(TH,(i/2).toFixed(1)+' m','#13232b',.09);s.position.set(i/2,.05,.58);sc.add(s)}
   g.cnt=new TH.Group();
   g.cBody=new TH.Mesh(new TH.BoxGeometry(1.2,1,.7),new TH.MeshStandardMaterial({color:0x8a6a4a,roughness:.8}));
   g.cTop=new TH.Mesh(new TH.BoxGeometry(1.24,.04,.74),new TH.MeshStandardMaterial({color:0xeeeae2,roughness:.4}));
   g.cnt.add(g.cBody,g.cTop);tagPart(g.cnt,'launcher');sc.add(g.cnt);
   {const cnt=g.cnt,oldB=g.cBody,oldT=g.cTop;ModelKit.mount(TH,'kitchen-counter',()=>g.cnt===cnt&&!!cnt.parent,parts=>{
    const cab=new TH.Group();['carcass','plinth','doors','panels','handles'].forEach(n=>parts[n]&&cab.add(parts[n]));
    cab.scale.copy(oldB.scale);cab.position.copy(oldB.position);cab.visible=oldB.visible;parts.top.position.copy(oldT.position);
    cnt.remove(oldB,oldT);cnt.add(cab,parts.top);g.cBody=cab;g.cTop=parts.top;tagPart(g.cnt,'launcher');
   })}
   g.hLab=label3(TH,'1.05 m','#13232b',.11);sc.add(g.hLab);g.hLine=dashLine(TH,0x13232b,2);sc.add(g.hLine);
   g.lch=[0,1,2].map(()=>{const l=launcher3D(TH);tagPart(l,'launcher');sc.add(l);return l});
   g.lchHit=new TH.Mesh(new TH.SphereGeometry(.26,12,10),mkHitMat(TH));tagPart(g.lchHit,'launcher');sc.add(g.lchHit);
   g.balls=[0,1,2].map(()=>{const b=new TH.Mesh(new TH.SphereGeometry(PR,22,16),new TH.MeshStandardMaterial({color:0xffffff,roughness:.45}));tagPart(b,'ball');sc.add(b);return b});
   g.ballHit=new TH.Mesh(new TH.SphereGeometry(.22,12,10),mkHitMat(TH));tagPart(g.ballHit,'ball');sc.add(g.ballHit);
   g.plate=new TH.Mesh(new TH.CylinderGeometry(.11,.08,.022,32),new TH.MeshStandardMaterial({color:0xfafafa,roughness:.3}));
   const rim=new TH.Mesh(new TH.TorusGeometry(.105,.006,6,32),new TH.MeshStandardMaterial({color:0x2f6fd0}));rim.rotation.x=Math.PI/2;rim.position.y=.011;g.plate.add(rim);
   tagPart(g.plate,'ball');sc.add(g.plate);
   g.st=[0,1,2].map(()=>{const m=new TH.InstancedMesh(new TH.SphereGeometry(PR*.75,12,8),new TH.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.38,depthWrite:false}),80);m.count=0;m.frustumCulled=false;tagPart(m,'path');sc.add(m);return m});
   g.tr=[0,1,2].map(()=>{const l=dashLine(TH,0xffffff,81);l.material.transparent=true;l.material.opacity=.55;sc.add(l);return l});
   g.pathHit=new TH.Mesh(new TH.BoxGeometry(.4,.32,.32),mkHitMat(TH));tagPart(g.pathHit,'path');sc.add(g.pathHit);
   const A3=c=>{const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,c,.06,.04);a.visible=false;sc.add(a);return a};
   g.ax=[0,1,2].map(()=>A3(0x2f6fd0));g.ay=[0,1,2].map(()=>A3(0xd9534f));g.av=A3(0x13232b);
   g.rings=[0,1,2].map(()=>{const r=new TH.Mesh(new TH.RingGeometry(.035,.055,24),new TH.MeshBasicMaterial({color:0xffffff,side:TH.DoubleSide}));r.rotation.x=-Math.PI/2;r.visible=false;tagPart(r,'landing');sc.add(r);return r});
   g.landHit=new TH.Mesh(new TH.CylinderGeometry(.24,.24,.18,16),mkHitMat(TH));tagPart(g.landHit,'landing');sc.add(g.landHit);
   g.lands=[0,1,2].map(()=>{const s=label3(TH,'0 m','#13232b',.1);s.visible=false;sc.add(s);return s});
   g.top=label3(TH,'0 m','#13232b',.1);g.top.visible=false;sc.add(g.top);g.topLine=dashLine(TH,0x13232b,2);sc.add(g.topLine);
  },
  update(TH,S,P,C,hi,cm,simple){
   const B=pBalls(P),mi=pMain(P),h=P.h,ink=C.dark?'#e8eef0':'#13232b',plate=isPlate(P);
   g.floor.material.color.set(C.dark?'#57524a':'#bdb4a0');
   g.cnt.visible=h>.01;
   if(h>.01){g.cBody.scale.y=Math.max(.01,h-.04);g.cBody.position.set(-.6,(h-.04)/2,0);g.cTop.position.set(-.6,h-.02,0)}
   g.hLab.visible=g.hLine.visible=h>.01;relabel(g.hLab,qn(h,2)+' m',ink);g.hLab.position.set(-.16,h/2,.42);setLine(g.hLine,[[-.03,0,.38],[-.03,h,.38]]);
   for(let i=0;i<3;i++){
    const b=B[i],ball=g.balls[i],st=g.st[i],tr=g.tr[i],ring=g.rings[i],lab=g.lands[i],lc=g.lch[i];
    if(!b){[ball,st,tr,ring,lab,lc,g.ax[i],g.ay[i]].forEach(o=>o.visible=false);continue}
    const col=PCOL[b.c],T=tLand(b),tt=Math.max(0,Math.min(S.t,T)),q=pAt(b,S.t),usePlate=plate&&i===0,obj=usePlate?g.plate:ball,yo=usePlate?.011:PR;
    ball.visible=!usePlate;ball.material.color.set(col);ball.material.emissive&&ball.material.emissive.setHex(hi==='ball'?0x332200:0);
    g.plate.visible=plate;
    obj.position.set(q.x,q.y+yo,b.z);st.visible=tr.visible=true;st.material.color.set(col);tr.material.color.set(col);
    lc.visible=!plate&&P.mode!==0;if(lc.visible){lc.position.set(0,h+PR,b.z);lc.rotation.set(0,0,rad((b.ang||0)-90))}
    const run=cm==='ride'?B[mi].vx:0,tm=Math.max(0,Math.min(S.t,tLand(B[mi]))),sx=tk=>run*(tm-tk);
    const m4=new TH.Matrix4();let n=0;
    if(S.t>=0)for(let k=0;k*STROBE<=tt+1e-9&&n<80;k++,n++){const p=pAt(b,k*STROBE);m4.makeTranslation(p.x+sx(k*STROBE),p.y+yo,b.z);st.setMatrixAt(n,m4)}
    st.count=n;st.instanceMatrix.needsUpdate=true;
    const pts=[],segments=simple?24:60;
    if(S.t>=0)for(let k=0;k<=segments;k++){const time=tt*k/segments,p=pAt(b,time);pts.push([p.x+sx(time),p.y+yo,b.z])}
    setLine(tr,pts.length?pts:[[0,-1,0]]);
    ring.visible=lab.visible=q.land;
    if(q.land){ring.position.set(b.vx*T,.003,b.z);ring.material.color.set(col);lab.visible=b.vx>0;relabel(lab,qn(b.vx*T,2)+' m',ink);lab.position.set(b.vx*T,.13+(P.mode===2?(i===1?.1:0):0),b.z+(P.mode===2?(i-1)*.12:.1))}
    const k=.12,show=S.t>=0&&(P.mode===0||i===mi);
    if(show&&Math.abs(q.vx)>.01)setArrow(TH,g.ax[i],q.x,q.y+yo,b.z,1,0,Math.abs(q.vx)*k);else g.ax[i].visible=false;
    if(show&&Math.abs(q.vy)>.01)setArrow(TH,g.ay[i],q.x+q.vx*k,q.y+yo,b.z,0,Math.sign(q.vy),Math.abs(q.vy)*k);else g.ay[i].visible=false;
    g.ax[i].setColor(new TH.Color(VXC(C)));g.ay[i].setColor(new TH.Color(VYC(C)));
   }
   const b=B[mi],q=pAt(b,S.t),T=tLand(b),yo=plate?.011:PR;
   g.lchHit.position.set(0,h+PR,b.z);
   g.ballHit.position.set(q.x,q.y+yo,b.z);
   const mid=pAt(b,T*.45);
   g.pathHit.position.set(mid.x,mid.y+yo,b.z);
   g.pathHit.scale.set(Math.max(.5,b.vx*T*.7),Math.max(.35,Math.abs(mid.y-h)+.35),1);
   g.landHit.position.set(b.vx*T,.06,b.z);
   if(S.t>=0&&Math.abs(q.vx)>.01&&Math.abs(q.vy)>.01)setArrow(TH,g.av,q.x,q.y+yo,b.z,q.vx,q.vy,Math.hypot(q.vx,q.vy)*.12);else g.av.visible=false;
   g.av.setColor(new TH.Color(ink));
   const ta=b.vy>0?b.vy/G:null,showTop=ta!=null&&S.t>=ta-1e-6&&P.mode===1;g.top.visible=g.topLine.visible=showTop;
   if(showTop){const ym=b.h+b.vy*b.vy/2/G;relabel(g.top,qn(ym-b.h,2)+' m',ink);g.top.position.set(b.vx*ta,ym+PR+.13,b.z);setLine(g.topLine,[[b.vx*ta,b.h,b.z-.02],[b.vx*ta,ym,b.z-.02]])}
  },
  observer(S,P){const w=pView(P),cx=(w.xm-.45)/2,span=Math.max(w.xm+.9,w.ym*1.85);return fitCam(specId,[cx,w.ym*.55+.18,span*.88+.55],[cx,w.ym*.44,0],.84)},
  zoom(S,P){const b=pBalls(P)[pMain(P)],q=pAt(b,S.t);return {pos:[q.x+.35,q.y+.35,1.45],look:[q.x,q.y+.05,0]}},
  ride(S,P){const w=pView(P),b=pBalls(P)[pMain(P)],X=b.vx*Math.max(0,Math.min(S.t,tLand(b)));return {pos:[X,w.ym*.5+.15,w.ym*1.45+1.0],look:[X,w.ym*.42,0]}}
 };
}

function makeCircThree(specId,tapCb){
 const g={};
 return {
  fov:m=>m==='ride'?66:46,
  tap:tapCb,
  build(TH,sc,S,C){
   lights(TH,sc);g.rr=null;
   g.floor=new TH.Mesh(new TH.PlaneGeometry(16,16),new TH.MeshStandardMaterial({color:0xcfc9bb,roughness:.95}));g.floor.rotation.x=-Math.PI/2;g.floor.position.set(1,0,0);sc.add(g.floor);
   const grid=new TH.GridHelper(16,32,0x7d7666,0x958e7e);grid.position.set(1,.002,0);grid.material.transparent=true;grid.material.opacity=.35;sc.add(grid);g.grid=grid;
   g.pp=person(TH,0xf4f4f4,true);g.pp.rotation.y=-Math.PI/2;g.pp.children[4].visible=false;tagPart(g.pp,'centre');sc.add(g.pp);
   const sk=new TH.MeshStandardMaterial({color:0xf4f4f4,roughness:.6}),ua=new TH.Mesh(new TH.BoxGeometry(.1,.56,.1),sk),a0=new TH.Vector3(.27,1.4,0),a1=new TH.Vector3(.03,1.86,0),d=new TH.Vector3().subVectors(a1,a0);
   ua.position.copy(a0).addScaledVector(d,.5);ua.quaternion.setFromUnitVectors(new TH.Vector3(0,1,0),d.clone().normalize());tagPart(ua,'centre');sc.add(ua);
   const hand=new TH.Mesh(new TH.SphereGeometry(.055,12,10),new TH.MeshStandardMaterial({color:0xc69c6d}));hand.position.copy(a1);tagPart(hand,'centre');sc.add(hand);
   const tube=new TH.Mesh(new TH.CylinderGeometry(.014,.014,.16,10),new TH.MeshStandardMaterial({color:0x8a949a,metalness:.4,roughness:.4}));tube.position.set(0,CH-.08,0);tagPart(tube,'centre');sc.add(tube);
   g.ctrHit=new TH.Mesh(new TH.SphereGeometry(.26,12,10),mkHitMat(TH));g.ctrHit.position.set(0,CH-.15,0);tagPart(g.ctrHit,'centre');sc.add(g.ctrHit);
   g.st=new TH.Mesh(new TH.CylinderGeometry(.04,.055,.07,18),new TH.MeshStandardMaterial({color:0xc0392b,roughness:.7}));tagPart(g.st,'stopper');sc.add(g.st);
   g.stHit=new TH.Mesh(new TH.SphereGeometry(.24,12,10),mkHitMat(TH));tagPart(g.stHit,'stopper');sc.add(g.stHit);
   g.str=dashLine(TH,0x333333,2);sc.add(g.str);
   g.strHit=new TH.Mesh(new TH.CylinderGeometry(1,1,1,8),mkHitMat(TH));tagPart(g.strHit,'string');sc.add(g.strHit);
   g.path=dashLine(TH,0x13232b,65);g.path.material.transparent=true;g.path.material.opacity=.4;sc.add(g.path);
   g.fly=dashLine(TH,0xd9534f,31);sc.add(g.fly);
   g.sh=new TH.Mesh(new TH.CircleGeometry(.06,20),new TH.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.22}));g.sh.rotation.x=-Math.PI/2;sc.add(g.sh);
   const A3=c=>{const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,c,.1,.07);sc.add(a);return a};
   g.av=A3(0x2f6fd0);g.aa=A3(0xd9534f);
   g.velHit=new TH.Mesh(new TH.CylinderGeometry(1,1,1,8),mkHitMat(TH));tagPart(g.velHit,'vel');sc.add(g.velHit);
   g.frcHit=new TH.Mesh(new TH.CylinderGeometry(1,1,1,8),mkHitMat(TH));tagPart(g.frcHit,'force');sc.add(g.frcHit);
   g.ring=new TH.Mesh(new TH.RingGeometry(.06,.09,24),new TH.MeshBasicMaterial({color:0xd9534f,side:TH.DoubleSide}));g.ring.rotation.x=-Math.PI/2;tagPart(g.ring,'stopper');sc.add(g.ring);
   g.lab=label3(TH,'0 m','#13232b',.16);sc.add(g.lab);
   g.ctr=dashLine(TH,0x13232b,2);sc.add(g.ctr);
  },
  update(TH,S,P,C,hi,cm){
   const K=cK(P),q=cPos(S,P),ink=C.dark?'#e8eef0':'#13232b';
   g.floor.material.color.set(C.dark?'#4a463f':'#b3ab99');
   if(g.rr!==P.r){g.rr=P.r;const pts=[];for(let i=0;i<=64;i++){const a=i/64*Math.PI*2;pts.push([P.r*Math.cos(a),CH,-P.r*Math.sin(a)])}setLine(g.path,pts)}
   g.st.position.set(q.x,q.y,q.z);g.stHit.position.set(q.x,q.y,q.z);
   g.st.material.emissive.setHex(hi==='stopper'?0x332200:0);g.sh.position.set(q.x,.004,q.z);
   g.str.visible=!q.free;
   if(!q.free){setLine(g.str,[[0,CH,0],[q.x,q.y,q.z]]);setHitSeg(TH,g.strHit,0,CH,0,q.x,q.y,q.z,.1)}else g.strHit.visible=false;
   g.str.material.color.set(hi==='string'?(C.hot||'#D9534F'):(C.dark?'#cfd6da':'#333333'));
   g.fly.visible=S.cutT!=null;
   if(S.cutT!=null){const uL=Math.sqrt(2*CH/G),pts=[];for(let i=0;i<=30;i++){const u=uL*i/30;pts.push([K.v*u,CH-G/2*u*u,P.r])}setLine(g.fly,pts);g.fly.material.opacity=q.free?1:.35;g.fly.material.transparent=true}
   const vl=Math.min(1.4,.12*Math.hypot(q.vx,q.vy,q.vz)),vn=Math.hypot(q.vx,q.vy,q.vz)||1;
   setArrow(TH,g.av,q.x,q.y,q.z,q.vx,q.vy,vl,q.vz);g.av.setColor(new TH.Color(VXC(C)));
   setHitSeg(TH,g.velHit,q.x,q.y,q.z,q.x+q.vx/vn*vl,q.y+q.vy/vn*vl,q.z+q.vz/vn*vl,.12);
   if(!q.free){
    const al=Math.min(.9*P.r,.02*K.a),an=Math.hypot(q.x,q.z)||1;
    setArrow(TH,g.aa,q.x,q.y,q.z,-q.x,0,al,-q.z);
    setHitSeg(TH,g.frcHit,q.x,q.y,q.z,q.x-q.x/an*al,q.y,q.z-q.z/an*al,.12);
   }else{g.aa.visible=false;g.frcHit.visible=false}
   g.aa.setColor(new TH.Color(VYC(C)));
   g.ring.visible=g.lab.visible=!!q.landed;
   if(q.landed){g.ring.position.set(q.d,.004,P.r);relabel(g.lab,qn(q.d,2)+' m',ink);g.lab.position.set(q.d,.3,P.r)}
   g.ctr.visible=q.free;if(q.free)setLine(g.ctr,[[0,.005,P.r],[q.d,.005,P.r]]);
  },
  observer(S,P){const f=S.cutT!=null;return fitCam(specId,[1.0+P.r*.95+(f?.9:0),2.45+P.r*.22,2.75+P.r*1.15+(f?.6:0)],[f?1.0:0,1.45,f?.35:0],.68)},
  zoom(S,P){const f=S.cutT!=null;return {pos:[f?1.2:0,CH+2.1+2.3*P.r+(f?1.3:0),.75+P.r*.35],look:[f?1.2:0,CH-.4,f?.3:0]}},
  ride(S,P){const q=cPos(S,P);return {pos:[0,1.66,.12],look:[q.x,q.y,q.z]}}
 };
}

function makeRelThree(specId,tapCb){
 const g={};
 return {
  fov:m=>m==='zoom'?50:48,
  tap:tapCb,
  build(TH,sc,S,C){
   lights(TH,sc);const m4=new TH.Matrix4();
   g.sand=new TH.Mesh(new TH.PlaneGeometry(700,320),new TH.MeshStandardMaterial({color:0xd8c49a,roughness:1}));g.sand.rotation.x=-Math.PI/2;g.sand.position.set(150,-.03,0);tagPart(g.sand,'bank');sc.add(g.sand);
   g.road=new TH.Group();const rd=new TH.Mesh(new TH.PlaneGeometry(520,9),new TH.MeshStandardMaterial({color:0x3b3f44,roughness:.9}));rd.rotation.x=-Math.PI/2;rd.position.set(200,0,0);g.road.add(rd);
   const dash=new TH.InstancedMesh(new TH.PlaneGeometry(3,.18),new TH.MeshBasicMaterial({color:0xf2f2f2}),90);for(let i=0;i<90;i++){m4.makeRotationX(-Math.PI/2);m4.setPosition(-60+i*6,.01,-2.2);dash.setMatrixAt(i,m4)}g.road.add(dash);
   const pole=new TH.InstancedMesh(new TH.CylinderGeometry(.08,.08,3,8),new TH.MeshStandardMaterial({color:0x8a949a}),40);for(let i=0;i<40;i++){m4.makeTranslation(-50+i*10,1.5,-5.5);pole.setMatrixAt(i,m4)}g.road.add(pole);
   for(let v=0;v<=200;v+=20){const s=label3(TH,v+' m','#13232b',.9);s.position.set(v,3.6,-5.5);g.road.add(s)}tagPart(g.road,'bank');sc.add(g.road);
   g.water=new TH.Mesh(new TH.PlaneGeometry(700,320),new TH.MeshStandardMaterial({color:0x3d7fb0,roughness:.35,metalness:.1}));g.water.rotation.x=-Math.PI/2;g.water.position.set(150,0,0);tagPart(g.water,'frame');sc.add(g.water);
   g.buoys=new TH.Group();const by=new TH.InstancedMesh(new TH.CylinderGeometry(.3,.4,.8,10),new TH.MeshStandardMaterial({color:0xd9534f}),30);for(let i=0;i<30;i++){m4.makeTranslation(-40+i*10,.3,9);by.setMatrixAt(i,m4)}g.buoys.add(by);
   for(let v=0;v<=120;v+=10){const s=label3(TH,v+' m','#13232b',.8);s.position.set(v,1.4,9);g.buoys.add(s)}tagPart(g.buoys,'bank');sc.add(g.buoys);
   g.river=new TH.Group();const bk=new TH.MeshStandardMaterial({color:0x7a9a55,roughness:1});[-1,1].forEach(sg=>{const b=new TH.Mesh(new TH.BoxGeometry(700,1,40),bk);b.position.set(150,0,sg*40);g.river.add(b)});
   for(let v=-20;v<=80;v+=10){const s=label3(TH,v+' m','#13232b',1.2);s.position.set(v,2.2,22);g.river.add(s);const p=new TH.Mesh(new TH.CylinderGeometry(.12,.12,1.6,8),new TH.MeshStandardMaterial({color:0x6b4f35}));p.position.set(v,1.2,21);g.river.add(p)}
   const tr=new TH.InstancedMesh(new TH.ConeGeometry(1.4,4,8),new TH.MeshStandardMaterial({color:0x3f6b35}),24);for(let i=0;i<24;i++){m4.makeTranslation(-30+i*8+(i%3)*2,2.5,-24-(i%4)*3);tr.setMatrixAt(i,m4)}g.river.add(tr);
   tagPart(g.river,'bank');
   g.leaves=new TH.InstancedMesh(new TH.BoxGeometry(.7,.05,.35),new TH.MeshStandardMaterial({color:0x5c8a3a}),50);g.leaves.frustumCulled=false;tagPart(g.leaves,'frame');g.river.add(g.leaves);sc.add(g.river);
   g.bus=rlBus(TH);tagPart(g.bus,'frame');sc.add(g.bus);
   g.walker=person(TH,0xf4f4f4,true);g.walker.scale.setScalar(.95);tagPart(g.walker,'obj');sc.add(g.walker);
   g.ferry=rlFerry(TH);tagPart(g.ferry,'frame');sc.add(g.ferry);
   g.marble=new TH.Mesh(new TH.SphereGeometry(.2,20,14),new TH.MeshStandardMaterial({color:0x2f6fd0,roughness:.2,metalness:.2}));tagPart(g.marble,'obj');sc.add(g.marble);
   g.boat=rlBoat(TH);tagPart(g.boat,'obj');sc.add(g.boat);
   g.objHit=new TH.Mesh(new TH.SphereGeometry(1.4,12,10),mkHitMat(TH));tagPart(g.objHit,'obj');sc.add(g.objHit);
   [['bus','school-bus','frame'],['ferry','ferry','frame'],['boat','rowing-boat','obj']].forEach(([k,name,pid])=>{
    const v=g[k];
    ModelKit.mount(TH,name,()=>g[k]===v&&!!v.parent,parts=>{
     v.children.forEach(c=>{if(c.isMesh&&!c.material.transparent&&!c.material.isMeshBasicMaterial)c.visible=false});
     Object.values(parts).forEach(p=>{tagPart(p,pid);v.add(p)});
    });
   });
   g.trW=dashLine(TH,0xe07b00,121);sc.add(g.trW);g.trL=dashLine(TH,0x1e8a55,2);sc.add(g.trL);
   const A3=c=>{const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,c,.6,.4);a.visible=false;sc.add(a);return a};
   g.aF=A3(0x2f6fd0);g.aU=A3(0x1e8a55);g.aR=A3(0xe07b00);
  },
  update(TH,S,P,C,hi,cm){
   const f=P.frame,K=rlK(P),o=rlObj(S,P),F=RLF[f],k=F.k;
   g.road.visible=g.bus.visible=g.walker.visible=f===0;g.water.visible=f>0;g.sand.visible=f!==1;g.buoys.visible=f===1;g.ferry.visible=g.marble.visible=f===1;g.river.visible=g.boat.visible=f===2;
   g.sand.material.color.set(C.dark?'#6d6250':'#c4a874');g.water.material.color.set(C.dark?'#24506f':'#3d7fb0');
   g.water.userData.part=f===2?'frame':'bank';
   let oy=0;
   if(f===0){g.bus.position.set(o.fx,0,0);oy=1.0;g.walker.position.set(o.x,oy,-o.n);g.walker.rotation.y=Math.atan2(K.un,K.ux);g.walker.userData.cl.emissive.setHex(hi==='obj'?0x333300:0);g.objHit.position.set(o.x,oy+1,-o.n);g.objHit.scale.setScalar(.8)}
   else if(f===1){g.ferry.position.set(o.fx,0,0);oy=1.26;g.marble.position.set(o.x,oy,-o.n);g.marble.rotation.set(-o.ln/.2,0,o.lx/.2);g.objHit.position.set(o.x,oy+.3,-o.n);g.objHit.scale.setScalar(1.2)}
   else{oy=.2;g.boat.position.set(o.x,0,-o.n);g.boat.rotation.y=K.d-Math.PI/2;g.objHit.position.set(o.x,.8,-o.n);g.objHit.scale.setScalar(2.4);
    const m4=new TH.Matrix4();for(let i=0;i<50;i++){const x0=-40+((i*37)%130),z0=-17+((i*53)%34),xx=-40+(((x0+40)+P.V*o.t)%130);m4.makeTranslation(xx,.03,z0);g.leaves.setMatrixAt(i,m4)}g.leaves.instanceMatrix.needsUpdate=true}
   const l0=rlL0(P),pts=[];for(let i=0;i<=120;i++){const t=o.t*i/120;pts.push([P.V*t+l0[0]+K.ux*t,oy+.05,-(l0[1]+K.un*t)])}
   setLine(g.trW,pts);g.trW.material.color.set(RCOL.g);
   g.trL.visible=f!==2;if(f!==2)setLine(g.trL,[[o.fx+l0[0],oy+.03,-l0[1]],[o.x,oy+.03,-o.n]]);
   const top=f===0?oy+2.1:oy+.4,big=f===2?3:0;
   if(P.V>.01){if(f===0)setArrow(TH,g.aF,o.fx+2,3.9,0,1,0,P.V*k);else if(f===1)setArrow(TH,g.aF,o.fx+3,2.6,-2.6,1,0,P.V*k);else setArrow(TH,g.aF,o.x-P.V*k/2,.3,-o.n+5,1,0,P.V*k)}else g.aF.visible=false;
   if(P.u>.01)setArrow(TH,g.aU,o.x,top,-o.n,K.ux,0,P.u*k,-K.un);else g.aU.visible=false;
   if(K.g>.01)setArrow(TH,g.aR,o.x,top+(Math.abs(K.un)<1e-6?.45:.02)+big*.1,-o.n,K.gx,0,K.g*k,-K.gn);else g.aR.visible=false;
  },
  observer(S,P){const K=rlK(P),T=S.T,l0=rlL0(P),o=rlObj(S,P),mx=l0[0]+K.gx*T/2,mn=l0[1]+K.gn*T/2,oy=[1.9,1.3,.4][P.frame];
   const pos=P.frame===0?[o.fx,3.2,12.5]:P.frame===1?[mx,8.5,20+Math.abs(K.gx*T)*.14]:[mx,18,44];
   return fitCam(specId,pos,[o.x,oy,-o.n],.68)},
  zoom(S,P){const K=rlK(P),T=S.T,l0=rlL0(P),mx=l0[0]+K.gx*T/2,mn=l0[1]+K.gn*T/2,ext=Math.max(Math.abs(K.gx*T),Math.abs(K.gn*T),P.frame===2?40:0)+(P.frame===0?16:14);return {pos:[mx,ext*.95+5,-mn+ext*.08],look:[mx,0,-mn]}},
  ride(S,P){const o=rlObj(S,P);return P.frame===0?{pos:[o.fx-1.5,3.4,13],look:[o.fx-1,1.8,0]}:P.frame===1?{pos:[o.fx-1,8,14],look:[o.fx,1,0]}:{pos:[o.fx+3,22,38],look:[o.fx+3,0,0]}}
 };
}

/* ======================= BIG FLAT 2D DRAWINGS ======================= */
const geom2D={launch:{},circle:{},relative:{}};

function drawLaunch2D(x,V,C,S,P){
 const B=pBalls(P),mi=pMain(P),mb=B[mi],w=pView(P),A=ar(prLang);
 const padL=44,padR=28,padT=34,padB=44;
 const x0=-.55,x1=Math.max(1.2,w.xm+.35),yT=Math.max(1.15,w.ym+.28);
 const sc=Math.min((V.w-padL-padR)/(x1-x0),(V.h-padT-padB)/yT);
 const ox=padL+Math.max(0,(V.w-padL-padR-(x1-x0)*sc)*.4);
 const extraY=Math.max(0,V.h-padT-padB-yT*sc);
 const baseY=V.h-padB-Math.round(extraY*.38);
 const X=v=>ox+(v-x0)*sc, Y=v=>baseY-v*sc;
 geom2D.launch={X,Y,sc,w:V.w,h:V.h,x0,x1,yT};

 // Clean subtle background & grid
 x.fillStyle=C.dark?'#0f202b':'#f4f8fb';x.fillRect(0,0,V.w,V.h);
 x.strokeStyle=alpha2(C.ink,.07);x.lineWidth=1;
 for(let gx=0;gx<=Math.ceil(x1);gx+=.5){x.beginPath();x.moveTo(X(gx),Y(yT));x.lineTo(X(gx),Y(0));x.stroke()}
 for(let gy=0;gy<=Math.ceil(yT);gy+=.5){x.beginPath();x.moveTo(X(x0),Y(gy));x.lineTo(X(x1),Y(gy));x.stroke()}

 // Floor & ruler ticks
 x.fillStyle=C.dark?'#3d3830':'#c7bda8';x.fillRect(0,Y(0),V.w,V.h-Y(0));
 x.strokeStyle=alpha2(C.ink,.45);x.lineWidth=2;x.beginPath();x.moveTo(0,Y(0));x.lineTo(V.w,Y(0));x.stroke();
 x.font='600 11px "IBM Plex Mono",monospace';x.fillStyle=C.muted;x.textAlign='center';
 const stepX=x1>4?1:.5;
 for(let rx=0;rx<=x1;rx=+(rx+stepX).toFixed(2)){
  const px=X(rx);
  x.strokeStyle=alpha2(C.ink,.4);x.lineWidth=1.5;x.beginPath();x.moveTo(px,Y(0));x.lineTo(px,Y(0)+7);x.stroke();
  x.fillText(rx.toFixed(1)+' m',px,Y(0)+20);
 }

 // Counter / launcher
 const plate=isPlate(P);
 if(P.h>.01){
  const cx0=X(-.55),cx1=X(0),cy=Y(P.h);
  x.fillStyle=C.dark?'#5f4832':'#9e7b56';x.fillRect(cx0,cy,cx1-cx0,Y(0)-cy);
  x.fillStyle=C.dark?'#d6d1c6':'#ebe6dc';x.fillRect(cx0-2,cy-5,cx1-cx0+4,8);
  x.strokeStyle=alpha2(C.ink,.5);x.lineWidth=1.2;x.setLineDash([4,3]);
  x.beginPath();x.moveTo(cx1+10,Y(0));x.lineTo(cx1+10,cy);x.stroke();x.setLineDash([]);
  x.fillStyle=C.ink;x.textAlign='left';x.font='700 12px "IBM Plex Mono",monospace';
  x.fillText('h = '+qn(P.h,2)+' m',cx0+6,cy+22);
 }
 if(!plate&&P.mode!==0){
  const a=rad(P.ang),lx=X(0),ly=Y(P.h);
  x.save();x.translate(lx,ly);x.rotate(-a);
  x.fillStyle=C.dark?'#60707c':'#4a5560';x.fillRect(-18,-7,36,14);
  x.fillStyle='#2dd4bf';x.fillRect(14,-8,5,16);
  x.restore();
 }

 // Aim vector preview line for draggable handle
 const aimLen=Math.max(46,Math.min(130,mb.vx===0&&mb.vy===0?56:Math.hypot(mb.vx,mb.vy)*24));
 const aimAng=P.mode===0?0:rad(P.mode===2?45:P.ang);
 const hx=prClamp(X(0)+Math.cos(aimAng)*aimLen,28,V.w-28), hy=prClamp(Y(P.h)-Math.sin(aimAng)*aimLen,28,V.h-44);
 x.strokeStyle=alpha2(C.accent||'#0a6a88',.55);x.lineWidth=2;x.setLineDash([5,4]);
 x.beginPath();x.moveTo(X(0),Y(P.h));x.lineTo(hx,hy);x.stroke();x.setLineDash([]);

 // Trajectories, strobe dots, balls, velocity arrows, landing marks
 let mainBallPx=[X(0),Y(P.h)], mainMidPx=[X(.5),Y(P.h)], mainLandPx=[X(1),Y(0)];
 B.forEach((b,i)=>{
  const T=tLand(b),tt=Math.max(0,Math.min(S.t,T)),col=PCOL[b.c];
  // Full preview arc (faint)
  x.strokeStyle=alpha2(col,.28);x.lineWidth=2;x.setLineDash([6,5]);x.beginPath();
  for(let k=0;k<=48;k++){const p=pAt(b,T*k/48);k?x.lineTo(X(p.x),Y(p.y)):x.moveTo(X(p.x),Y(p.y))}
  x.stroke();x.setLineDash([]);
  // Solid flown arc
  if(S.t>=0){
   x.strokeStyle=col;x.lineWidth=3;x.beginPath();
   for(let k=0;k<=48;k++){const p=pAt(b,tt*k/48);k?x.lineTo(X(p.x),Y(p.y)):x.moveTo(X(p.x),Y(p.y))}
   x.stroke();
   // Strobe dots every 0.05 s
   for(let k=0;k*STROBE<=tt+1e-9;k++){const p=pAt(b,k*STROBE);x.fillStyle=alpha2(col,.55);x.beginPath();x.arc(X(p.x),Y(p.y),4,0,TAU);x.fill()}
  }
  const q=pAt(b,S.t),bx=X(q.x),by=Y(q.y);
  // Landing marker
  const lx=X(b.vx*T),ly=Y(0);
  x.fillStyle=col;x.beginPath();x.arc(lx,ly,5.5,0,TAU);x.fill();
  if(b.vx>0&&(q.land||P.mode===2)){
   x.font='700 12px "IBM Plex Mono",monospace';x.textAlign='center';x.fillStyle=col;
   x.fillText(qn(b.vx*T,2)+' m',lx,ly-10-(P.mode===2&&i===1?15:0));
  }
  // Velocity arrows on main ball (and dropped ball in mode 0)
  if(S.t>=0&&(i===mi||P.mode===0)){
   const vk=Math.min(22,Math.max(11,sc*.14));
   if(Math.abs(q.vx)>.01)arrow(x,bx,by,bx+q.vx*vk,by,VXC(C),2.8);
   if(Math.abs(q.vy)>.01)arrow(x,bx,by,bx,by-q.vy*vk,VYC(C),2.8);
   if(Math.abs(q.vx)>.01&&Math.abs(q.vy)>.01){x.setLineDash([4,3]);arrow(x,bx,by,bx+q.vx*vk,by-q.vy*vk,C.ink,1.8);x.setLineDash([])}
  }
  // Draw ball or plate
  if(plate&&i===0){
   x.fillStyle='#fafafa';x.strokeStyle='#2f6fd0';x.lineWidth=2.5;
   x.beginPath();x.ellipse(bx,by-3,15,5,0,0,TAU);x.fill();x.stroke();
  }else{
   x.fillStyle=col;x.strokeStyle='#fff';x.lineWidth=2;
   x.beginPath();x.arc(bx,by,9,0,TAU);x.fill();x.stroke();
  }
  if(i===mi){
   mainBallPx=[bx,by];
   const mp=pAt(b,T*.45);mainMidPx=[X(mp.x),Y(mp.y)];
   mainLandPx=[lx,ly-8];
   // Apex marker for angled launch
   if(b.vy>0){
    const ta=b.vy/G,ym=b.h+b.vy*b.vy/(2*G),ax=X(b.vx*ta),ay=Y(ym);
    x.strokeStyle=alpha2(C.ink,.45);x.lineWidth=1.5;x.setLineDash([4,3]);
    x.beginPath();x.moveTo(ax,ay);x.lineTo(ax,Y(b.h));x.stroke();x.setLineDash([]);
    x.font='700 11.5px "IBM Plex Mono",monospace';x.fillStyle=C.ink;x.textAlign='center';
    x.fillText((A?'القمة ':'top ')+qn(ym-b.h,2)+' m',ax,ay-10);
   }
  }
 });

 // Compact top-right velocity-parts readout badge
 const qm=pAt(mb,S.t);
 const bw=Math.min(205,V.w*.44),bh=58,bx0=V.w-bw-12,by0=10;
 x.fillStyle=alpha2(C.surface||'#fff',.92);x.strokeStyle=C.line;x.lineWidth=1;
 x.beginPath();x.roundRect?x.roundRect(bx0,by0,bw,bh,10):x.rect(bx0,by0,bw,bh);x.fill();x.stroke();
 x.font='700 12px "IBM Plex Mono",monospace';x.textAlign='left';
 x.fillStyle=VXC(C);x.fillText('vx = '+qn(qm.vx,2)+' m/s',bx0+10,by0+18);
 x.fillStyle=VYC(C);x.fillText('vy = '+qn(qm.vy,2)+' m/s',bx0+10,by0+35);
 x.fillStyle=C.muted;x.font='600 11px "IBM Plex Mono",monospace';x.fillText('ax = 0 · ay = −9.8 m/s²',bx0+10,by0+51);

 // Update 2D tap & handle rects
 if(prBoards.launch){
  prBoards.launch.place({
   launcher:{x:hx,y:hy,val:P.ang,text:P.ang+'°, '+qn(P.v,2)+' m/s'},
   ball:{x:prClamp(mainBallPx[0],26,V.w-26),y:prClamp(mainBallPx[1],26,V.h-26),w:52,h:52},
   path:{x:prClamp(mainMidPx[0],30,V.w-30),y:prClamp(mainMidPx[1],30,V.h-30),w:76,h:52},
   landing:{x:prClamp(mainLandPx[0],28,V.w-28),y:prClamp(mainLandPx[1],28,V.h-24),w:64,h:48}
  },prLang);
 }
}

function drawCircle2D(x,V,C,S,P){
 const K=cK(P),q=cPos(S,P),A=ar(prLang);
 x.fillStyle=C.dark?'#0f202b':'#f4f8fb';x.fillRect(0,0,V.w,V.h);
 const cx=q.free?V.w*.34:V.w*.5, cy=V.h*.52;
 const maxR=Math.min((q.free?V.w*.28:V.w*.38),V.h*.38);
 const Rr=prClamp(maxR*(P.r/2.0)*1.35,44,maxR);
 const k=Rr/P.r, X=v=>cx+v*k, Y=v=>cy+v*k;
 geom2D.circle={cx,cy,maxR,Rr,k,w:V.w,h:V.h};

 // Subtle concentric reference rings
 x.strokeStyle=alpha2(C.ink,.08);x.lineWidth=1;
 [.5,1.0,1.5,2.0].forEach(rm=>{const rpx=rm*k;if(rpx<Math.min(V.w,V.h)*.48){x.beginPath();x.arc(cx,cy,rpx,0,TAU);x.stroke()}});

 // Orbit circle
 x.strokeStyle=alpha2(C.ink,.42);x.lineWidth=2.2;x.setLineDash([7,5]);
 x.beginPath();x.arc(cx,cy,Rr,0,TAU);x.stroke();x.setLineDash([]);

 // Centre pivot
 x.fillStyle=C.ink;x.beginPath();x.arc(cx,cy,7,0,TAU);x.fill();
 x.font='700 12px '+uiFont;x.fillStyle=C.muted;x.textAlign='center';
 x.fillText(A?'المركز':'Centre',cx,cy+22);

 let sx,sy,velTip,frcTip;
 if(q.free){
  const x0=X(0),y0=Y(P.r);
  // Tangent escape line
  x.strokeStyle=alpha2(VYC(C),.75);x.lineWidth=2.5;x.setLineDash([7,5]);
  x.beginPath();x.moveTo(x0,y0);x.lineTo(V.w-18,y0);x.stroke();x.setLineDash([]);
  sx=prClamp(X(q.x),24,V.w-26);sy=y0;
  velTip=[Math.min(V.w-14,sx+Math.min(95,Rr*.65)),sy];
  arrow(x,sx,sy,velTip[0],velTip[1],VXC(C),3.2);
  frcTip=[cx,cy];
  x.fillStyle='#C0392B';x.strokeStyle='#fff';x.lineWidth=2.5;
  x.beginPath();x.arc(sx,sy,11,0,TAU);x.fill();x.stroke();
  x.font='700 12px "IBM Plex Mono",monospace';x.fillStyle=VYC(C);x.textAlign='center';
  x.fillText('Fc = 0 N · d = '+qn(q.d,2)+' m',(x0+sx)/2,y0-14);
 }else{
  sx=X(q.x);sy=Y(q.z);
  const vl=prClamp(Rr*.55*Math.min(1.6,K.v/4.95),38,110);
  const al=prClamp(Rr*.52*Math.min(1.5,K.a/26.4),36,Rr*.82);
  const vn=Math.hypot(q.vx,q.vz)||1;
  // String
  x.strokeStyle=C.ink;x.lineWidth=2.6;x.beginPath();x.moveTo(cx,cy);x.lineTo(sx,sy);x.stroke();
  // Radius label along string
  x.font='700 12px "IBM Plex Mono",monospace';x.fillStyle=C.ink;x.textAlign='center';
  x.fillText('r = '+qn(P.r,2)+' m',(cx+sx)/2,(cy+sy)/2-9);
  // Velocity arrow (tangent, blue)
  velTip=[sx+q.vx/vn*vl,sy+q.vz/vn*vl];
  arrow(x,sx,sy,velTip[0],velTip[1],VXC(C),3.2);
  // Centripetal arrow (inward, red)
  const dx=cx-sx,dy=cy-sy,dd=Math.hypot(dx,dy)||1;
  frcTip=[sx+dx/dd*al,sy+dy/dd*al];
  arrow(x,sx,sy,frcTip[0],frcTip[1],VYC(C),3.2);
  // Stopper
  x.fillStyle='#C0392B';x.strokeStyle='#fff';x.lineWidth=2.5;
  x.beginPath();x.arc(sx,sy,11,0,TAU);x.fill();x.stroke();
  // Labels
  x.font='700 12.5px "IBM Plex Mono",monospace';
  x.fillStyle=VXC(C);x.textAlign='left';x.fillText('v = '+qn(K.v,2)+' m/s',prClamp(velTip[0]+6,8,V.w-108),prClamp(velTip[1]+4,16,V.h-10));
  x.fillStyle=VYC(C);x.textAlign='left';x.fillText('ac, Fc',prClamp(frcTip[0]+6,8,V.w-64),prClamp(frcTip[1]-6,16,V.h-10));
 }

 // Top-left label for top-down view + summary values
 x.font='700 12.5px "IBM Plex Mono",monospace';x.fillStyle=C.ink;x.textAlign='left';
 x.fillText('T = '+qn(P.T,2)+' s · m = '+P.m+' g · Fc = '+(q.free?'0 N':fF(K.F)),14,22);

 // Draggable radius handle fixed at 3-o'clock rim of orbit
 const hx=cx+Rr, hy=cy;
 if(prBoards.circle){
  prBoards.circle.place({
   string:{x:prClamp(hx,26,V.w-26),y:prClamp(hy,26,V.h-26),val:P.r,text:'r = '+qn(P.r,2)+' m'},
   stopper:{x:prClamp(sx,26,V.w-26),y:prClamp(sy,26,V.h-26),w:54,h:54},
   centre:{x:cx,y:cy,w:56,h:56},
   vel:{x:prClamp((sx+velTip[0])/2,26,V.w-26),y:prClamp((sy+velTip[1])/2,26,V.h-26),w:56,h:48},
   force:{x:prClamp((sx+frcTip[0])/2,26,V.w-26),y:prClamp((sy+frcTip[1])/2,26,V.h-26),w:56,h:48,hide:q.free}
  },prLang);
 }
}

function drawRel2D(x,V,C,S,P){
 const K=rlK(P),o=rlObj(S,P),T=S.T,l0=rlL0(P),A=ar(prLang),f=P.frame;
 const compact=V.w<540;
 const triH=compact?128:0, triW=compact?0:Math.min(250,V.w*.33);
 const stageW=V.w-triW, stageH=V.h-triH;

 // Stage backdrop by frame (road / open water / river with banks)
 if(f===0){
  x.fillStyle=C.dark?'#26241f':'#e9dec7';x.fillRect(0,0,stageW,stageH);
  const ry=stageH*.26,rh=stageH*.48;
  x.fillStyle='#3b3f44';x.fillRect(0,ry,stageW,rh);
  x.strokeStyle='#f2f2f2';x.lineWidth=3;x.setLineDash([18,14]);
  x.beginPath();x.moveTo(0,ry+rh/2);x.lineTo(stageW,ry+rh/2);x.stroke();x.setLineDash([]);
 }else if(f===1){
  x.fillStyle=C.dark?'#183a54':'#3d7fb0';x.fillRect(0,0,stageW,stageH);
  // Subtle ripples
  x.strokeStyle='rgba(255,255,255,.16)';x.lineWidth=1.5;
  for(let i=0;i<10;i++){const wy=(i+.5)*stageH/10;x.beginPath();x.moveTo(14,wy);x.lineTo(stageW-14,wy);x.stroke()}
 }else{
  const bkH=stageH*.16;
  x.fillStyle=C.dark?'#183a54':'#3d7fb0';x.fillRect(0,0,stageW,stageH);
  x.fillStyle=C.dark?'#445e31':'#7a9a55';x.fillRect(0,0,stageW,bkH);x.fillRect(0,stageH-bkH,stageW,bkH);
  // Flowing current lines
  x.strokeStyle='rgba(255,255,255,.32)';x.lineWidth=1.8;
  for(let r=0;r<5;r++){
   const wy=bkH+(r+.5)*(stageH-2*bkH)/5;
   const shift=((P.V*o.t*12)%60);
   for(let cx=-60+shift;cx<stageW;cx+=60){arrow(x,cx,wy,cx+26,wy,'rgba(255,255,255,.38)',1.6)}
  }
  x.font='700 12px '+uiFont;x.fillStyle='#fff';x.textAlign='left';
  x.fillText(A?'الضفة الشمالية (40 m)':'North bank (40 m)',12,bkH-8);
  x.fillText(A?'الضفة الجنوبية':'South bank',12,stageH-bkH+16);
 }

 // Coordinate mapping for stage
 const ex=K.gx*T, en=K.gn*T;
 const padX=f===2?10:8, padN=f===2?4:4;
 const xs=[l0[0],l0[0]+ex,o.fx-(RLF[f].hx||4),o.fx+(RLF[f].hx||4)];
 const ns=[l0[1],l0[1]+en,-(RLF[f].hz||3),(RLF[f].hz||3)];
 const mnx=Math.min(...xs)-padX, mxx=Math.max(...xs)+padX;
 const mnn=Math.min(...ns)-padN, mxn=Math.max(...ns)+padN;
 const pad=26, sc=Math.min((stageW-2*pad)/Math.max(4,mxx-mnx),(stageH-2*pad)/Math.max(4,mxn-mnn));
 const ox=pad+(stageW-2*pad-(mxx-mnx)*sc)/2, oy=pad+(stageH-2*pad-(mxn-mnn)*sc)/2;
 const X=v=>ox+(v-mnx)*sc, Y=v=>oy+(mxn-v)*sc;

 // Moving frame body (bus or ferry)
 let framePx=[stageW*.5,stageH*.5];
 if(f===0){
  const bw=Math.max(70,2*RLF[0].hx*sc),bh=Math.max(32,2*RLF[0].hz*sc*2.2);
  const bx=X(o.fx)-bw/2,by=Y(0)-bh/2;
  x.fillStyle='#f2c230';x.strokeStyle='#22272b';x.lineWidth=2.5;
  x.beginPath();x.roundRect?x.roundRect(bx,by,bw,bh,8):x.rect(bx,by,bw,bh);x.fill();x.stroke();
  x.fillStyle='rgba(159,211,239,.45)';x.fillRect(bx+8,by+5,bw-16,bh-10);
  framePx=[X(o.fx),by+bh/2];
 }else if(f===1){
  const fw=Math.max(66,2*RLF[1].hx*sc),fh=Math.max(36,2*RLF[1].hz*sc);
  const fx=X(o.fx)-fw/2,fy=Y(0)-fh/2;
  x.fillStyle='#9a7b55';x.strokeStyle='#f2f2f2';x.lineWidth=3;
  x.beginPath();x.roundRect?x.roundRect(fx,fy,fw,fh,8):x.rect(fx,fy,fw,fh);x.fill();x.stroke();
  framePx=[X(o.fx),fy+fh/2];
 }else{
  framePx=[stageW*.32,stageH*.5];
 }

 // Ground/shore path (orange) & in-frame path (green)
 x.strokeStyle=RCOL.g;x.lineWidth=3;x.beginPath();x.moveTo(X(l0[0]),Y(l0[1]));x.lineTo(X(o.x),Y(o.n));x.stroke();
 if(f!==2){x.strokeStyle=RCOL.u;x.lineWidth=2.5;x.setLineDash([6,4]);x.beginPath();x.moveTo(X(o.fx+l0[0]),Y(l0[1]));x.lineTo(X(o.x),Y(o.n));x.stroke();x.setLineDash([])}

 // Moving object (person / marble / boat)
 const obx=X(o.x),oby=Y(o.n);
 x.fillStyle=f===2?'#d35400':f===1?'#2f6fd0':'#1e8a55';
 x.strokeStyle='#fff';x.lineWidth=2.5;
 x.beginPath();x.arc(obx,oby,9.5,0,TAU);x.fill();x.stroke();
 // Live velocity arrows on object
 const ak=Math.max(8,Math.min(18,stageW/38));
 if(P.V>.01)arrow(x,obx,oby,obx+P.V*ak,oby,RCOL.f,2.6);
 if(P.u>.01)arrow(x,obx,oby,obx+K.ux*ak,oby-K.un*ak,RCOL.u,2.6);
 if(K.g>.01)arrow(x,obx,oby,obx+K.gx*ak,oby-K.gn*ak,RCOL.g,3);

 // Tip-to-tail vector panel (right side on desktop, bottom strip on phone)
 const tBox=compact?{x:0,y:stageH,w:V.w,h:triH}:{x:stageW,y:0,w:triW,h:V.h};
 x.fillStyle=C.surface||'#fff';x.fillRect(tBox.x,tBox.y,tBox.w,tBox.h);
 x.strokeStyle=C.line;x.lineWidth=1.5;x.beginPath();
 if(compact){x.moveTo(0,stageH);x.lineTo(V.w,stageH)}else{x.moveTo(stageW,0);x.lineTo(stageW,V.h)}
 x.stroke();
 x.font='700 12.5px '+uiFont;x.fillStyle=C.ink;x.textAlign=A?'right':'left';
 x.fillText(A?'جمع السرعات (رأس بذيل)':'Add velocities (tip to tail)',A?tBox.x+tBox.w-12:tBox.x+12,tBox.y+20);
 x.textAlign='left';

 // Tip-to-tail vectors inside tBox with draggable tips!
 const padT2=32,padB2=28,padX2=22;
 const aVec=[P.V,0], rVec=[K.gx,K.gn];
 const tPts=[[0,0],aVec,rVec];
 const txs=tPts.map(p=>p[0]), tys=tPts.map(p=>p[1]);
 const tMnx=Math.min(...txs,0), tMxx=Math.max(...txs,6), tMny=Math.min(...tys,-1), tMxy=Math.max(...tys,2.5);
 const tW=tBox.w-2*padX2, tH=tBox.h-padT2-padB2;
 const tSc=Math.min(tW/Math.max(2,tMxx-tMnx),tH/Math.max(2,tMxy-tMny));
 const tOx=tBox.x+padX2+(tW-(tMxx-tMnx)*tSc)/2-tMnx*tSc;
 const tOy=tBox.y+padT2+(tH-(tMxy-tMny)*tSc)/2+tMxy*tSc;
 const one=Math.abs(K.un)<1e-6, ob=one?-12:0, orr=one?12:0;
 const SP=p=>[tOx+p[0]*tSc,tOy-p[1]*tSc];
 const A0=SP([0,0]), A1=SP(aVec), R1=SP(rVec);
 geom2D.relative={tOx,tOy,tSc,A0,A1,R1,tBox};

 if(P.V>.01)arrow(x,A0[0],A0[1],A1[0],A1[1],RCOL.f,3);
 if(P.u>.01)arrow(x,A1[0],A1[1]+ob,R1[0],R1[1]+ob,RCOL.u,3);
 if(K.g>.01)arrow(x,A0[0],A0[1]+orr,R1[0],R1[1]+orr,RCOL.g,3.5);
 x.font='700 11.5px "IBM Plex Mono",monospace';
 x.fillStyle=RCOL.f;x.textAlign='center';x.fillText('V = '+rnum(P.V,P),(A0[0]+A1[0])/2,A0[1]+(one?-18:16));
 x.fillStyle=RCOL.u;x.fillText('u = '+rnum(P.u,P),(A1[0]+R1[0])/2,(A1[1]+R1[1])/2+ob-8);
 x.fillStyle=RCOL.g;x.textAlign='left';
 x.fillText('v = '+rnum(K.g,P)+' m/s',tBox.x+12,tBox.y+tBox.h-10);

 // Update 2D tap & handle rects
 if(prBoards.relative){
  prBoards.relative.place({
   frame:{x:prClamp(A1[0],24,V.w-24),y:prClamp(A1[1],24,V.h-24),val:P.V,text:'V = '+rnum(P.V,P)+' m/s'},
   obj:{x:prClamp(obx,26,stageW-26),y:prClamp(oby,26,stageH-26),w:56,h:56},
   bank:{x:prClamp(f===2?stageW*.72:stageW*.22,30,stageW-30),y:prClamp(f===2?stageH*.09:stageH*.18,24,stageH-24),w:84,h:48}
  },prLang);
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
function applyPreset(kit,vals,actName){
 if(!kit)return;
 Object.entries(vals).forEach(([k,v])=>syncKnob(kit,k,v));
 if(actName&&kit.spec&&kit.spec.module&&kit.spec.module.act){kit.spec.module.act(actName,kit.state,kit.P)}
 kit.play&&kit.play(true);kit.draw&&kit.draw();
}

function ensureBelow(host,noteTxt,keyHtml,L){
 const play=host.querySelector('.play')||host;
 let b=play.querySelector('.pr-below');
 if(!b){
  b=document.createElement('div');b.className='pr-below';
  b.innerHTML='<p class="pr-note"></p><p class="pr-key"></p>';
  const trp=play.querySelector('.transport');
  if(trp)play.insertBefore(b,trp);else play.appendChild(b);
 }
 b.setAttribute('dir',ar(L)?'rtl':'ltr');
 b.querySelector('.pr-note').textContent=noteTxt;
 b.querySelector('.pr-key').innerHTML=keyHtml;
}

function ensureCalmPanel(host,baseId,L,kit,cfg){
 const panel=host.querySelector('.panel');if(!panel)return;
 const grps=panel.querySelectorAll('section.group');
 const ctlGrp=grps[panel.querySelector('.sk-nav')?1:0];
 if(!ctlGrp)return;
 let tip=ctlGrp.querySelector('.pr-tip');
 if(!tip){
  tip=document.createElement('p');tip.className='pr-tip';
  const acts=document.createElement('div');acts.className='pr-acts';
  const more=document.createElement('details');more.className='pr-more';
  more.innerHTML='<summary class="pr-more-sum"></summary><div class="pr-more-body"></div>';
  const body=more.querySelector('.pr-more-body');
  Array.from(ctlGrp.querySelectorAll('.field')).forEach(f=>body.appendChild(f));
  const pre=document.createElement('div');pre.className='pr-presets';body.appendChild(pre);
  const calc=document.createElement('div');calc.className='pr-calc';
  calc.innerHTML='<p class="pr-calc-h"></p><p class="pr-calc-lines"></p>';
  body.appendChild(calc);
  const h=ctlGrp.querySelector('h2,h3');
  if(h&&h.nextSibling){ctlGrp.insertBefore(tip,h.nextSibling);ctlGrp.insertBefore(acts,tip.nextSibling);ctlGrp.insertBefore(more,acts.nextSibling)}
  else ctlGrp.append(tip,acts,more);
 }
 const A=ar(L);
 tip.textContent=A?cfg.tipAr:cfg.tipEn;
 const acts=ctlGrp.querySelector('.pr-acts');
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
 const more=ctlGrp.querySelector('.pr-more');
 more.querySelector('.pr-more-sum').textContent=A?'إعدادات إضافية وحسابات':'More settings';
 const pre=more.querySelector('.pr-presets');
 if(pre.dataset.lang!==L){
  pre.dataset.lang=L;pre.innerHTML='';
  (cfg.presets||[]).forEach(p=>{
   const el=document.createElement('button');el.type='button';el.className='btn';
   el.textContent=A?p.ar:p.en;el.onclick=p.onClick;pre.appendChild(el);
  });
 }
 more.querySelector('.pr-calc-h').textContent=A?'طريقة الحساب':'How to calculate';
 more.querySelector('.pr-calc-lines').textContent=cfg.calc;
}

function makeCardCtrl(host,getCardData,onChanged){
 const play=host.querySelector('.play')||host,scene=play.querySelector('.scene');
 let card=play.querySelector('.pr-card');
 if(!card){card=document.createElement('div');card.className='pr-card tr';card.hidden=true;card.setAttribute('role','dialog');card.setAttribute('aria-modal','false');scene.appendChild(card)}
 const ctrl={openId:null,pt:null,lang:prLang,el:card,
  place(){
   if(!ctrl.openId)return;
   const narrow=(scene.clientWidth||window.innerWidth)<560;
   card.classList.remove('tr','tl','br','bl','dock');
   if(narrow){
    if(card.parentNode!==play){const below=play.querySelector('.pr-below');if(below)play.insertBefore(card,below);else play.appendChild(card)}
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
   const top=document.createElement('div');top.className='pr-card-top';
   const h=document.createElement('h3');h.className='pr-card-t';h.textContent=d.title;
   const x=document.createElement('button');x.type='button';x.className='pr-card-x';x.textContent='×';
   x.setAttribute('aria-label',A?'إغلاق':'Close');x.onclick=e=>{e.stopPropagation();ctrl.close()};
   top.append(h,x);card.appendChild(top);
   const p=document.createElement('p');p.className='pr-card-d';p.textContent=d.desc;card.appendChild(p);
   if(d.rows)d.rows.forEach(r=>{
    const rowEl=document.createElement('div');rowEl.className='pr-card-row';
    const v=document.createElement('span');v.className='pr-card-v';v.textContent=r.val;
    const bs=document.createElement('div');bs.className='pr-card-btns';
    if(r.minus){const bm=document.createElement('button');bm.type='button';bm.className='pr-card-b';bm.textContent='−';bm.setAttribute('aria-label',(A?'إنقاص ':'Decrease ')+d.title);bm.onclick=e=>{e.stopPropagation();r.minus();ctrl.render(false);if(onChanged)onChanged()};bs.appendChild(bm)}
    if(r.plus){const bp=document.createElement('button');bp.type='button';bp.className='pr-card-b';bp.textContent='+';bp.setAttribute('aria-label',(A?'زيادة ':'Increase ')+d.title);bp.onclick=e=>{e.stopPropagation();r.plus();ctrl.render(false);if(onChanged)onChanged()};bs.appendChild(bp)}
    if(r.choices)r.choices.forEach(ch=>{const bc=document.createElement('button');bc.type='button';bc.className='pr-card-b txt';bc.textContent=ch.label;if(ch.active)bc.setAttribute('aria-pressed','true');bc.onclick=e=>{e.stopPropagation();ch.onClick();ctrl.render(false);if(onChanged)onChanged()};bs.appendChild(bc)});
    rowEl.append(v,bs);card.appendChild(rowEl);
   });
   if(d.readonly){const ro=document.createElement('div');ro.className='pr-card-ro';ro.textContent=d.readonly;card.appendChild(ro)}
   ctrl.place();
   if(focusFirst){const first=card.querySelector('.pr-card-b')||card.querySelector('.pr-card-x');if(first)first.focus()}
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
 let ov=view.querySelector('.pr-ov');if(!ov){ov=document.createElement('div');ov.className='pr-ov';view.appendChild(ov)}
 const els={};
 parts.forEach(pt=>{
  const b=document.createElement('button');b.type='button';b.className=pt.drag?'pr-handle':'pr-hit';b.dataset.part=pt.id;
  if(pt.drag){b.setAttribute('role','slider');b.setAttribute('aria-valuemin',String(pt.min));b.setAttribute('aria-valuemax',String(pt.max))}
  else b.setAttribute('role','button');
  let down=null,moved=false;
  b.addEventListener('pointerdown',e=>{e.stopPropagation();down={x:e.clientX,y:e.clientY};moved=false;if(b.setPointerCapture)try{b.setPointerCapture(e.pointerId)}catch(_){}});
  b.addEventListener('pointermove',e=>{
   if(!down)return;if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>=5)moved=true;
   if(pt.drag&&moved){const rc=view.getBoundingClientRect();pt.onDrag(e.clientX-rc.left,e.clientY-rc.top,rc.width,rc.height);if(cardCtrl.openId===pt.id)cardCtrl.refresh()}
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
 view.addEventListener('pointerdown',e=>{if(e.target.closest('.pr-card,.pr-hit,.pr-handle'))return;vDown={x:e.clientX,y:e.clientY}});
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
 if(baseId==='launch'){
  const B=pBalls(P),b=B[pMain(P)],q=pAt(b,S.t),T=tLand(b),rng=b.vx*T;
  if(partId==='launcher')return {
   title:A?'القاذف / سطح الإطلاق':'Launcher / Counter',
   desc:A?'غيّر سرعة الإطلاق v أو الزاوية θ أو الارتفاع h لتلاحظ أثرها في المدى وزمن الطيران.':'Change launch speed v, angle θ, or height h to see how range and flight time respond.',
   rows:[
    {val:'v = '+qn(P.v,2)+' m/s',minus:()=>syncKnob(kit,'v',prClamp(+(P.v-.25).toFixed(2),0,6)),plus:()=>syncKnob(kit,'v',prClamp(+(P.v+.25).toFixed(2),0,6))},
    {val:'θ = '+P.ang+'°',minus:()=>syncKnob(kit,'ang',prClamp(P.ang-3,0,90)),plus:()=>syncKnob(kit,'ang',prClamp(P.ang+3,0,90))},
    {val:'h = '+qn(P.h,2)+' m',minus:()=>syncKnob(kit,'h',prClamp(+(P.h-.15).toFixed(2),0,1.5)),plus:()=>syncKnob(kit,'h',prClamp(+(P.h+.15).toFixed(2),0,1.5))}
   ]
  };
  if(partId==='ball')return {
   title:A?'المقذوف (كرة / طبق)':'Projectile (ball / plate)',
   desc:A?'بعد المغادرة لا تؤثر إلا الجاذبية (ay = −9.8 m/s²)، وتبقى vx ثابتة.':'After release only gravity acts (ay = −9.8 m/s²), while vx stays constant.',
   rows:[
    {val:A?'الجسم':'Object',choices:[
     {label:A?'كرة':'Ball',active:P.obj===0,onClick:()=>syncKnob(kit,'obj',0)},
     {label:A?'طبق':'Plate',active:P.obj===1,onClick:()=>{syncKnob(kit,'mode',1);syncKnob(kit,'obj',1)}}
    ]}
   ],
   readonly:`vx = ${qn(q.vx,2)} m/s · vy = ${qn(q.vy,2)} m/s · v = ${qn(Math.hypot(q.vx,q.vy),2)} m/s`
  };
  if(partId==='path')return {
   title:A?'المسار ونقاط الوميض':'Curved path & strobe dots',
   desc:A?'كل نقطة كل 0.05 s: خطوات أفقية متساوية وخطوات رأسية تكبر بالجاذبية.':'Dots every 0.05 s: equal horizontal steps, growing downward steps under gravity.',
   rows:[
    {val:A?'الوضع':'Mode',choices:[
     {label:A?'سقوط ورمي':'Drop & throw',active:P.mode===0,onClick:()=>syncKnob(kit,'mode',0)},
     {label:A?'إطلاق واحد':'One launch',active:P.mode===1,onClick:()=>syncKnob(kit,'mode',1)},
     {label:A?'3 زوايا':'3 angles',active:P.mode===2,onClick:()=>{syncKnob(kit,'h',0);syncKnob(kit,'v',4.5);syncKnob(kit,'mode',2)}}
    ]}
   ],
   readonly:`ax = 0 · ay = −9.8 m/s² · T = ${qn(T,2)} s`
  };
  if(partId==='landing')return {
   title:A?'نقطة الهبوط والمدى':'Landing point & range',
   desc:A?'المدى الأفقي يساوي vx × زمن الطيران T.':'Horizontal range equals vx × flight time T.',
   rows:[
    {val:A?'أمثلة':'Examples',choices:[
     {label:A?'مثال 1 (طبق)':'Ex. 1 Plate',active:P.mode===1&&P.obj===1&&Math.abs(P.v-.74)<.02,onClick:()=>applyPreset(kit,{v:.74,ang:0,h:1.05,mode:1,obj:1,slow:.5})},
     {label:A?'مثال 2 (66°)':'Ex. 2 (66°)',active:P.mode===1&&P.ang===66,onClick:()=>applyPreset(kit,{v:4.5,ang:66,h:0,mode:1,obj:0,slow:.5})}
    ]}
   ],
   readonly:P.mode===2?`30°/45°/60°: ${B.map(c=>qn(c.vx*tLand(c),2)).join(' / ')} m`:`Range = ${qn(rng,2)} m · T = ${qn(T,2)} s`
  };
 }

 if(baseId==='circle'){
  const K=cK(P),q=cPos(S,P);
  if(partId==='stopper')return {
   title:A?'السدادة المطاطية (الكتلة m)':'Rubber stopper (mass m)',
   desc:A?'الكتلة تغيّر شد الخيط Fc = m·ac ولا تغيّر التسارع المركزي ac.':'Mass changes the string pull Fc = m·ac, while centripetal acceleration ac stays unchanged.',
   rows:[
    {val:'m = '+P.m+' g',minus:()=>syncKnob(kit,'m',prClamp(P.m-5,5,50)),plus:()=>syncKnob(kit,'m',prClamp(P.m+5,5,50))}
   ],
   readonly:`v = ${qn(K.v,2)} m/s · Fc = ${q.free?'0 N':fF(K.F)}`
  };
  if(partId==='string')return {
   title:A?'الخيط (نصف القطر r)':'String (radius r)',
   desc:A?'يسحب الخيط السدادة نحو المركز؛ عند إفلاته تتحرك في خط مستقيم على المماس.':'The string pulls inward; letting go sends the stopper straight along the tangent.',
   rows:[
    {val:'r = '+qn(P.r,2)+' m',minus:()=>syncKnob(kit,'r',prClamp(+(P.r-.10).toFixed(2),.3,2)),plus:()=>syncKnob(kit,'r',prClamp(+(P.r+.10).toFixed(2),.3,2))},
    {val:A?'الخيط':'String',choices:[
     {label:A?'ممسوك':'Hold',active:P.cut===0,onClick:()=>syncKnob(kit,'cut',0)},
     {label:A?'أفلت الخيط':'Let go',active:P.cut===1,onClick:()=>syncKnob(kit,'cut',1)}
    ]}
   ]
  };
  if(partId==='centre')return {
   title:A?'المركز / الزمن الدوري T':'Centre / Period T',
   desc:A?'تنصيف الزمن الدوري T يضاعف السرعة v ويكبّر ac و Fc أربع مرات.':'Halving the period T doubles speed v and makes ac and Fc four times larger.',
   rows:[
    {val:'T = '+qn(P.T,2)+' s',minus:()=>syncKnob(kit,'T',prClamp(+(P.T-.10).toFixed(2),.3,3)),plus:()=>syncKnob(kit,'T',prClamp(+(P.T+.10).toFixed(2),.3,3))}
   ],
   readonly:`v = 2πr ÷ T = ${qn(K.v,2)} m/s`
  };
  if(partId==='vel')return {
   title:A?'متجه السرعة v (على المماس)':'Velocity arrow v (tangent)',
   desc:A?'السرعة دائمًا مماسة للدائرة وعمودية على الخيط، فيبقى مقدارها ثابتًا.':'Velocity always points along the tangent, at 90° to the string, so speed stays constant.',
   rows:[
    {val:'T = '+qn(P.T,2)+' s',minus:()=>syncKnob(kit,'T',prClamp(+(P.T-.10).toFixed(2),.3,3)),plus:()=>syncKnob(kit,'T',prClamp(+(P.T+.10).toFixed(2),.3,3))}
   ],
   readonly:`v = ${qn(K.v,2)} m/s`
  };
  if(partId==='force')return {
   title:A?'التسارع والقوة المركزية (ac, Fc)':'Centripetal force & acc. (ac, Fc)',
   desc:A?'تشير دائمًا نحو المركز؛ لا توجد قوة طاردة إلى الخارج.':'Always points toward the centre; there is no outward centrifugal force.',
   rows:[
    {val:A?'الخيط':'String',choices:[
     {label:A?'ممسوك':'Hold',active:P.cut===0,onClick:()=>syncKnob(kit,'cut',0)},
     {label:A?'أفلت!':'Let go!',active:P.cut===1,onClick:()=>syncKnob(kit,'cut',1)}
    ]}
   ],
   readonly:`ac = ${acF(K.a)} m/s² · Fc = ${q.free?'0 N':fF(K.F)}`
  };
 }

 if(baseId==='relative'){
  const K=rlK(P),o=rlObj(S,P),fromN=P.frame===2&&Math.abs(K.gn)>1e-6;
  const objNames=A?['أنت (داخل الحافلة)','الكرة الزجاجية','القارب']:['You (in the bus)','Marble','Boat'];
  const frmNames=A?['الحافلة','العبّارة','تيار النهر']:['Bus','Ferry','River current'];
  if(partId==='obj')return {
   title:objNames[P.frame]+' (u)',
   desc:A?'سرعة الجسم واتجاهه بالنسبة إلى الإطار المتحرك.':'Speed and direction of the object relative to the moving frame.',
   rows:[
    {val:'u = '+rnum(P.u,P)+' m/s',minus:()=>syncKnob(kit,'u',prClamp(+(P.u-.25).toFixed(2),0,5)),plus:()=>syncKnob(kit,'u',prClamp(+(P.u+.25).toFixed(2),0,5))},
    {val:A?'الاتجاه':'Direction',choices:[
     {label:A?'شرق':'East',active:P.udir===0,onClick:()=>syncKnob(kit,'udir',0)},
     {label:A?'شمال':'North',active:P.udir===90,onClick:()=>syncKnob(kit,'udir',90)},
     {label:A?'غرب':'West',active:P.udir===180,onClick:()=>syncKnob(kit,'udir',180)}
    ]}
   ]
  };
  if(partId==='frame')return {
   title:frmNames[P.frame]+' (V)',
   desc:A?'الإطار المتحرك الذي يحمل الجسم معه شرقًا بالنسبة إلى الأرض أو الشاطئ.':'The moving frame carrying the object east relative to the ground or shore.',
   rows:[
    {val:'V = '+rnum(P.V,P)+' m/s',minus:()=>syncKnob(kit,'V',prClamp(+(P.V-.5).toFixed(1),0,12)),plus:()=>syncKnob(kit,'V',prClamp(+(P.V+.5).toFixed(1),0,12))},
    {val:A?'المشهد':'Scene',choices:[
     {label:A?'حافلة':'Bus',active:P.frame===0,onClick:()=>applyPreset(kit,{u:1,udir:0,V:8,frame:0,slow:1})},
     {label:A?'عبّارة':'Ferry',active:P.frame===1,onClick:()=>applyPreset(kit,{u:.75,udir:90,V:4,frame:1,slow:1})},
     {label:A?'نهر':'River',active:P.frame===2,onClick:()=>applyPreset(kit,{u:4,udir:90,V:3,frame:2,slow:1})}
    ]}
   ]
  };
  if(partId==='bank')return {
   title:A?'الأرض / الشاطئ (الإطار الساكن)':'Ground / River bank',
   desc:A?'من الأرض تُجمع السرعتان رأسًا بذيل: v(المحصلة) = V + u.':'From the ground, velocities add tip to tail: v(total) = V + u.',
   readonly:`v = ${rnum(K.g,P)} m/s ${dirTxt(K.gx,K.gn,L,fromN)}${P.frame===2&&Math.abs(K.un)>1e-6?' · t = '+(40/Math.abs(K.un)).toFixed(0)+' s · drift = '+(P.V*40/Math.abs(K.un)).toFixed(0)+' m':' · d = '+(K.g*o.t).toFixed(1)+' m'}`
  };
 }
 return null;
}

function parts2dFor(baseId,kit){
 if(baseId==='launch')return [
  {id:'launcher',en:'Launcher angle & speed (drag or tap)',ar:'زاوية وسرعة الإطلاق (اسحب أو اضغط)',drag:true,min:0,max:90,
   onDrag:(px,py)=>{
    const g=geom2D.launch;if(!g.X)return;
    const dx=px-g.X(0), dy=g.Y(kit.P.h)-py;
    const a=prClamp(Math.round(deg(Math.atan2(Math.max(0,dy),Math.max(8,dx)))),0,90);
    const v=prClamp(+(Math.hypot(dx,dy)/24).toFixed(2),.2,6);
    if(kit.P.mode===0)syncKnob(kit,'mode',1);
    syncKnob(kit,'ang',a);syncKnob(kit,'v',v);
   },
   onKey:d=>{if(kit.P.mode===0)syncKnob(kit,'mode',1);syncKnob(kit,'ang',prClamp(kit.P.ang+d*2,0,90))}},
  {id:'path',en:'Curved trajectory & strobe dots',ar:'المسار المنحني ونقاط الوميض'},
  {id:'landing',en:'Landing point & range',ar:'نقطة الهبوط والمدى'},
  {id:'ball',en:'Projectile (ball / plate)',ar:'المقذوف (كرة / طبق)'}
 ];
 if(baseId==='circle')return [
  {id:'string',en:'String radius r (drag or tap)',ar:'نصف القطر r (اسحب أو اضغط)',drag:true,min:.3,max:2,
   onDrag:(px,py)=>{
    const g=geom2D.circle;if(!g.maxR)return;
    const dist=Math.hypot(px-g.cx,py-g.cy);
    const r=prClamp(+(dist/(g.maxR*1.35)*2.0).toFixed(2),.3,2);
    syncKnob(kit,'r',r);
   },
   onKey:d=>syncKnob(kit,'r',prClamp(+(kit.P.r+d*.05).toFixed(2),.3,2))},
  {id:'stopper',en:'Rubber stopper (mass m)',ar:'السدادة المطاطية (الكتلة m)'},
  {id:'centre',en:'Centre & period T',ar:'المركز والزمن الدوري T'},
  {id:'vel',en:'Tangent velocity arrow v',ar:'سهم السرعة المماسية v'},
  {id:'force',en:'Centripetal force arrow Fc',ar:'سهم القوة المركزية Fc'}
 ];
 return [
  {id:'frame',en:'Frame speed V (drag or tap)',ar:'سرعة الإطار V (اسحب أو اضغط)',drag:true,min:0,max:12,
   onDrag:(px)=>{
    const g=geom2D.relative;if(!g.tSc)return;
    const v=prClamp(+((px-g.tOx)/g.tSc).toFixed(1),0,12);
    syncKnob(kit,'V',v);
   },
   onKey:d=>syncKnob(kit,'V',prClamp(+(kit.P.V+d*.5).toFixed(1),0,12))},
  {id:'obj',en:'Moving object (bus walker / marble / boat)',ar:'الجسم المتحرك (الماشي / الكرة / القارب)'},
  {id:'bank',en:'Ground / River bank',ar:'الأرض / الضفة'}
 ];
}

/* ======================= PARAMS, BEATS & SPECS ======================= */
const PARAMS={
 launch:[
  {id:'v',hero:true,label:{en:'Launch speed',ar:'سرعة الإطلاق'},min:0,max:6,step:.01,value:1.5,fmt:v=>(+v).toFixed(2)+' m/s'},
  {id:'ang',label:{en:'Launch angle',ar:'زاوية الإطلاق'},min:0,max:90,step:1,value:0,fmt:v=>v+'°'},
  {id:'h',label:{en:'Launch height',ar:'ارتفاع الإطلاق'},min:0,max:1.5,step:.01,value:1.05,fmt:v=>(+v).toFixed(2)+' m'},
  {id:'mode',label:{en:'What to launch',ar:'ماذا نطلق'},min:0,max:2,step:1,value:0,fmt:(v,L)=>[['drop one, throw one','اترك واحدة وارمِ الأخرى'],['one launch','إطلاق واحد'],['three angles','ثلاث زوايا']][v][L==='ar'?1:0]},
  {id:'obj',label:{en:'Object',ar:'الجسم'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'طبق':'plate'):(L==='ar'?'كرة':'ball')},
  {id:'slow',label:{en:'Speed of time',ar:'سرعة الزمن'},min:.1,max:1,step:.05,value:.25,fmt:(v,L)=>v>=1?(L==='ar'?'حقيقي':'real'):'× '+(+v).toFixed(2)}
 ],
 circle:[
  {id:'T',hero:true,label:{en:'Period T (time for one turn)',ar:'الزمن الدوري T (زمن الدورة)'},min:.3,max:3,step:.01,value:1.18,fmt:v=>(+v).toFixed(2)+' s'},
  {id:'r',label:{en:'Radius r (string length)',ar:'نصف القطر r (طول الخيط)'},min:.3,max:2,step:.01,value:.93,fmt:v=>(+v).toFixed(2)+' m'},
  {id:'m',label:{en:'Stopper mass',ar:'كتلة السدادة'},min:5,max:50,step:1,value:13,fmt:v=>v+' g'},
  {id:'cut',label:{en:'Let go of the string',ar:'إفلات الخيط'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'بعد دورة واحدة':'after one turn'):(L==='ar'?'أبدًا':'never')},
  {id:'slow',label:{en:'Speed of time',ar:'سرعة الزمن'},min:.1,max:1,step:.05,value:1,fmt:(v,L)=>v>=1?(L==='ar'?'حقيقي':'real'):'× '+(+v).toFixed(2)}
 ],
 relative:[
  {id:'u',hero:true,label:{en:'Speed inside the moving frame',ar:'السرعة داخل الإطار المتحرك'},min:0,max:5,step:.05,value:1,fmt:v=>(+v).toFixed(2)+' m/s'},
  {id:'udir',label:{en:'Direction inside the frame',ar:'الاتجاه داخل الإطار'},min:0,max:270,step:90,value:0,fmt:(v,L)=>({0:['forward (east)','إلى الأمام (شرق)'],90:['north','شمال'],180:['backward (west)','إلى الخلف (غرب)'],270:['south','جنوب']})[v][L==='ar'?1:0]},
  {id:'V',label:{en:'Speed of the frame',ar:'سرعة الإطار'},min:0,max:12,step:.1,value:8,fmt:v=>(+v).toFixed(1)+' m/s'},
  {id:'frame',label:{en:'Moving frame',ar:'الإطار المتحرك'},min:0,max:2,step:1,value:0,fmt:(v,L)=>[['bus on a road','حافلة على طريق'],['ferry on water','عبّارة على الماء'],['river current','تيار نهر']][v][L==='ar'?1:0]},
  {id:'slow',label:{en:'Speed of time',ar:'سرعة الزمن'},min:.25,max:2,step:.25,value:1,fmt:(v,L)=>v===1?(L==='ar'?'حقيقي':'real'):'× '+v}
 ]
};

/* Exact guided-story beats preserved verbatim from main */
const BEATS={
 launch:[
  {label:{en:'Drop one, throw one',ar:'اترك واحدة وارمِ الأخرى'},cam:'observer',reset:true,set:{v:1.5,ang:0,h:1.05,mode:0,obj:0,slow:.25},play:true,focus:'graph',
   caption:{en:'From a 1.05 m counter, one ball is dropped and the other is thrown sideways at 1.5 m/s at the same moment. The dots show each ball every 0.05 s. Both balls are at the same height at every moment, and they land together after 0.46 s.',ar:'من سطح ارتفاعه 1.05 m تُترك كرة لتسقط وتُرمى الأخرى أفقيًا بسرعة 1.5 m/s في اللحظة نفسها. تبيّن النقاط موضع كل كرة كل 0.05 s. الكرتان على الارتفاع نفسه في كل لحظة، وتصلان إلى الأرض معًا بعد 0.46 s.'}},
  {label:{en:'Run alongside',ar:'اركض بجانبها'},cam:'ride',reset:true,set:{v:1.5,ang:0,h:1.05,mode:0,obj:0,slow:.25},play:true,focus:'ball',
   caption:{en:'Now run beside the thrown ball at 1.5 m/s. From here it falls straight down, exactly like the dropped ball. Across, it moves at a constant 1.5 m/s; down, it falls freely. The two motions are independent.',ar:'الآن اركض بجانب الكرة المرمية بسرعة 1.5 m/s. من هنا تبدو كأنها تسقط رأسيًا تمامًا مثل الكرة الساقطة. أفقيًا تتحرك بسرعة ثابتة 1.5 m/s، ورأسيًا تسقط سقوطًا حرًا. الحركتان مستقلتان.'}},
  {label:{en:'Example 1: the sliding plate',ar:'المثال 1: الطبق المنزلق'},cam:'observer',reset:true,set:{v:.74,ang:0,h:1.05,mode:1,obj:1,slow:.5},play:true,focus:'strobe',
   caption:{en:'A plate slides off a 1.05 m kitchen counter at 0.74 m/s. Down: it falls from rest, t = √(2y ÷ g) = √(2 × 1.05 ÷ 9.8) = 0.46 s. Across: it keeps 0.74 m/s, x = 0.74 × 0.46 = 0.34 m from the counter.',ar:'ينزلق طبق عن سطح مطبخ ارتفاعه 1.05 m بسرعة 0.74 m/s. رأسيًا: يسقط من السكون، t = √(2y ÷ g) = √(2 × 1.05 ÷ 9.8) = 0.46 s. أفقيًا: يحافظ على 0.74 m/s، x = 0.74 × 0.46 = 0.34 m من السطح.'}},
  {label:{en:'Example 2: launch at 66°',ar:'المثال 2: إطلاق بزاوية 66°'},cam:'observer',reset:true,set:{v:4.5,ang:66,h:0,mode:1,obj:0,slow:.5},play:true,focus:'vel',
   caption:{en:'A ball is launched at 4.5 m/s, 66° above the horizontal: vx = 4.5 cos 66° = 1.83 m/s, vy = 4.5 sin 66° = 4.11 m/s. It rises 4.11² ÷ (2 × 9.8) = 0.86 m and lands after 2 × 4.11 ÷ 9.8 = 0.84 s, with vy = −4.1 m/s.',ar:'تُطلق كرة بسرعة 4.5 m/s بزاوية 66° فوق الأفق: vx = 4.5 cos 66° = 1.83 m/s و vy = 4.5 sin 66° = 4.11 m/s. ترتفع 4.11² ÷ (2 × 9.8) = 0.86 m وتهبط بعد 2 × 4.11 ÷ 9.8 = 0.84 s، و vy = −4.1 m/s.'}},
  {label:{en:'At the top',ar:'في القمة'},cam:'zoom',reset:true,set:{v:4.5,ang:66,h:0,mode:1,obj:0,slow:.5},act:'top',play:true,focus:'vel',
   caption:{en:'Freeze at the highest point, t = 0.42 s. Here vy = 0, but the ball still moves across at vx = 1.83 m/s, and gravity still pulls it down at 9.8 m/s². The velocity is not zero at the top.',ar:'توقف عند أعلى نقطة، t = 0.42 s. هنا vy = 0، لكن الكرة ما زالت تتحرك أفقيًا بسرعة vx = 1.83 m/s، والجاذبية ما زالت تسحبها إلى الأسفل بتسارع 9.8 m/s². السرعة ليست صفرًا في القمة.'}},
  {label:{en:'Which angle goes farthest?',ar:'أي زاوية تصل أبعد؟'},cam:'observer',reset:true,set:{v:4.5,ang:45,h:0,mode:2,obj:0,slow:.5},play:true,focus:'ball',
   caption:{en:'Three balls, all at 4.5 m/s, launched at 30°, 45° and 60°. The 45° ball goes farthest: 2.07 m. The 30° and 60° balls land at the same place, 1.79 m (no air resistance, landing at the launch height).',ar:'ثلاث كرات بسرعة 4.5 m/s تُطلق بزوايا 30° و 45° و 60°. كرة 45° تصل أبعد: 2.07 m. كرتا 30° و 60° تهبطان في المكان نفسه، 1.79 m (دون مقاومة هواء، وتهبط عند ارتفاع الإطلاق).'}}
 ],
 circle:[
  {label:{en:'Example 3: whirl the stopper',ar:'المثال 3: أدر السدادة'},cam:'observer',reset:true,set:{T:1.18,r:.93,m:13,cut:0,slow:1},play:true,focus:'num',
   caption:{en:'A 13 g rubber stopper on a 0.93 m string goes round once every 1.18 s. Its speed is constant, v = 2πr ÷ T = 4.95 m/s, but its direction keeps changing, so it accelerates toward the centre: ac = 4π²r ÷ T² = 26 m/s². The string pulls with Fc = m·ac = 0.013 × 26 = 0.34 N.',ar:'سدادة مطاطية كتلتها 13 g مربوطة بخيط طوله 0.93 m تدور دورة كل 1.18 s. سرعتها ثابتة المقدار، v = 2πr ÷ T = 4.95 m/s، لكن اتجاهها يتغير، لذلك تتسارع نحو المركز: ac = 4π²r ÷ T² = 26 m/s². يسحبها الخيط بقوة Fc = m·ac = 0.013 × 26 = 0.34 N.'}},
  {label:{en:'Watch from above',ar:'شاهد من الأعلى'},cam:'zoom',reset:true,set:{T:1.18,r:.93,m:13,cut:0,slow:1},play:true,focus:'top',
   caption:{en:'From above: the velocity (blue) is always along the tangent, and the acceleration and the string’s pull (red) always point to the centre. They are at right angles, so the speed stays the same and only the direction changes.',ar:'من الأعلى: السرعة (الأزرق) دائمًا على المماس، والتسارع وشد الخيط (الأحمر) دائمًا نحو المركز. هما متعامدان، لذلك يبقى مقدار السرعة ثابتًا ويتغير الاتجاه فقط.'}},
  {label:{en:'Twice as fast',ar:'أسرع مرتين'},cam:'observer',reset:true,set:{T:.59,r:.93,m:13,cut:0,slow:1},play:true,focus:'num',
   caption:{en:'Halve the period to 0.59 s. The speed doubles to 9.9 m/s, and ac = 4π²r ÷ T² becomes four times bigger: 105 m/s². The string must pull four times harder: 1.37 N.',ar:'نصّف الزمن الدوري إلى 0.59 s. تتضاعف السرعة إلى 9.9 m/s، ويصبح ac = 4π²r ÷ T² أكبر بأربع مرات: 105 m/s². يجب أن يشد الخيط بقوة أكبر بأربع مرات: 1.37 N.'}},
  {label:{en:'A longer string',ar:'خيط أطول'},cam:'observer',reset:true,set:{T:1.18,r:1.86,m:13,cut:0,slow:1},play:true,focus:'num',
   caption:{en:'Double the radius to 1.86 m with the same period. The stopper now travels twice as far each turn: v = 9.9 m/s. ac doubles to 53 m/s², and the pull doubles to 0.69 N.',ar:'ضاعف نصف القطر إلى 1.86 m مع الزمن الدوري نفسه. تقطع السدادة الآن ضعف المسافة في كل دورة: v = 9.9 m/s. يتضاعف ac إلى 53 m/s² ويتضاعف الشد إلى 0.69 N.'}},
  {label:{en:'A heavier stopper',ar:'سدادة أثقل'},cam:'observer',reset:true,set:{T:1.18,r:.93,m:26,cut:0,slow:1},play:true,focus:'string',
   caption:{en:'Use a 26 g stopper with the same r and T. ac stays 26 m/s² (it does not depend on mass), but the string must pull twice as hard: Fc = 0.026 × 26 = 0.69 N.',ar:'استخدم سدادة كتلتها 26 g مع r و T نفسيهما. يبقى ac = 26 m/s² (لا يعتمد على الكتلة)، لكن يجب أن يشد الخيط بقوة مضاعفة: Fc = 0.026 × 26 = 0.69 N.'}},
  {label:{en:'Let go!',ar:'أفلِت الخيط!'},cam:'observer',reset:true,set:{T:1.18,r:.93,m:13,cut:1,slow:.5},play:true,focus:'top',
   caption:{en:'The string is let go while the stopper moves to the right. With no inward force it does not fly outward along the radius: it goes straight along the tangent, and gravity pulls it down like a projectile. From 2.0 m up it lands 3.16 m away. There is no outward "centrifugal" force.',ar:'يُفلت الخيط بينما تتحرك السدادة إلى اليمين. لا توجد قوة نحو المركز، فلا تنطلق إلى الخارج على امتداد نصف القطر، بل تتحرك في خط مستقيم على المماس، وتسحبها الجاذبية إلى الأسفل مثل المقذوف. من ارتفاع 2.0 m تهبط على بعد 3.16 m. لا توجد قوة "طاردة مركزية" إلى الخارج.'}}
 ],
 relative:[
  {label:{en:'Walk forward on a bus',ar:'امشِ إلى الأمام في الحافلة'},cam:'observer',reset:true,set:{u:1,udir:0,V:8,frame:0,slow:1},play:true,focus:'vec',
   caption:{en:'A bus moves east at 8 m/s. You walk toward the front at 1 m/s relative to the bus. Relative to the road you move at 8 + 1 = 9 m/s east. In 10 s you walk 10 m along the bus, but 90 m along the road.',ar:'تتحرك حافلة شرقًا بسرعة 8 m/s، وتمشي أنت نحو مقدمتها بسرعة 1 m/s بالنسبة إلى الحافلة. بالنسبة إلى الطريق تتحرك بسرعة 8 + 1 = 9 m/s شرقًا. في 10 s تمشي 10 m داخل الحافلة، لكنك تقطع 90 m على الطريق.'}},
  {label:{en:'Ride the bus',ar:'اركب الحافلة'},cam:'ride',reset:true,set:{u:1,udir:0,V:8,frame:0,slow:1},play:true,focus:'obj',
   caption:{en:'Now watch from inside the bus. You see the walker move at only 1 m/s, and the road rushes backward. Velocity depends on the frame of reference you measure from.',ar:'شاهد الآن من داخل الحافلة. ترى الماشي يتحرك بسرعة 1 m/s فقط، والطريق يندفع إلى الخلف. السرعة تعتمد على الإطار المرجعي الذي تقيس منه.'}},
  {label:{en:'Walk to the back',ar:'امشِ إلى الخلف'},cam:'observer',reset:true,set:{u:1,udir:180,V:8,frame:0,slow:1},play:true,focus:'num',
   caption:{en:'Walk toward the back of the bus at 1 m/s. Take east as positive: 8 + (−1) = 7 m/s east. You still move east relative to the road, just more slowly.',ar:'امشِ نحو مؤخرة الحافلة بسرعة 1 m/s. اعتبر الشرق موجبًا: 8 + (−1) = 7 m/s شرقًا. ما زلت تتحرك شرقًا بالنسبة إلى الطريق، لكن بسرعة أقل.'}},
  {label:{en:'Example 4: marble on a ferry',ar:'المثال 4: كرة زجاجية على عبّارة'},cam:'zoom',reset:true,set:{u:.75,udir:90,V:4,frame:1,slow:1},play:true,focus:'vec',
   caption:{en:'A ferry moves east at 4.0 m/s. A marble rolls north across the deck at 0.75 m/s. The two velocities are at right angles: v = √(4.0² + 0.75²) = 4.1 m/s, θ = tan⁻¹(0.75 ÷ 4.0) = 11° north of east, relative to the water.',ar:'تتحرك عبّارة شرقًا بسرعة 4.0 m/s، وتتدحرج كرة زجاجية شمالًا على سطحها بسرعة 0.75 m/s. السرعتان متعامدتان: v = √(4.0² + 0.75²) = 4.1 m/s، و θ = tan⁻¹(0.75 ÷ 4.0) = 11° شمال الشرق، بالنسبة إلى الماء.'}},
  {label:{en:'Ride the ferry',ar:'اركب العبّارة'},cam:'ride',reset:true,set:{u:.75,udir:90,V:4,frame:1,slow:1},play:true,focus:'obj',
   caption:{en:'On the ferry, the marble goes straight across the deck (green line). Over the water, its path is slanted (orange line): it crosses 6.0 m of deck while moving 32.6 m over the water.',ar:'على العبّارة تسير الكرة في خط مستقيم عبر السطح (الخط الأخضر). وفوق الماء يكون مسارها مائلًا (الخط البرتقالي): تعبر 6.0 m من السطح بينما تتحرك 32.6 m فوق الماء.'}},
  {label:{en:'Crossing a river',ar:'عبور نهر'},cam:'zoom',reset:true,set:{u:4,udir:90,V:3,frame:2,slow:1},play:true,focus:'num',
   caption:{en:'A boat heads north across a 40 m river at 4.0 m/s relative to the water. The current flows east at 3.0 m/s. Relative to the shore: √(3.0² + 4.0²) = 5.0 m/s at 37° east of north. It crosses in 40 ÷ 4.0 = 10 s and lands 3.0 × 10 = 30 m downstream.',ar:'يتجه قارب شمالًا عبر نهر عرضه 40 m بسرعة 4.0 m/s بالنسبة إلى الماء، والتيار يجري شرقًا بسرعة 3.0 m/s. بالنسبة إلى الشاطئ: √(3.0² + 4.0²) = 5.0 m/s بزاوية 37° شرق الشمال. يعبر في 40 ÷ 4.0 = 10 s ويصل إلى الضفة على بعد 3.0 × 10 = 30 m مع التيار.'}}
 ]
};

const UI_CAMS={
 launch:{en:{ride:'Run alongside'},ar:{ride:'اركض بجانبها'}},
 circle:{en:{zoom:'From above',ride:'Your eyes'},ar:{zoom:'من الأعلى',ride:'بعينيك'}},
 relative:{en:{observer:'From the ground',zoom:'Map view',ride:'Ride along'},ar:{observer:'من الأرض',zoom:'خريطة من الأعلى',ride:'اركب معها'}}
};

function makeSpec(baseId,is3d){
 const specId=is3d?baseId+'3d':baseId;
 const tapCb=(id,S,P,info)=>{
  const card=prCards[specId];if(!card)return;
  if(!id){card.close();return}
  const sc=info&&info.host?info.host.querySelector('.scene'):null;
  const rc=sc?sc.getBoundingClientRect():{left:0,top:0};
  card.lang=prLang;
  card.open(id,{x:(info.x||0)-rc.left,y:(info.y||0)-rc.top},false);
 };

 const mod={
  init(P){return baseId==='launch'?pState(P):baseId==='circle'?cState(P):rlState(P)},
  onParam(id,v,S,P){
   if(id==='slow')return;
   Object.assign(S,baseId==='launch'?pState(P):baseId==='circle'?cState(P):rlState(P));
  },
  act(n,S,P){
   if(baseId==='launch'){Object.assign(S,pState(P));if(n==='top'){const b=pBalls(P)[pMain(P)];if(b.vy>0){S.stop=b.vy/G;S.top=true}}}
  },
  step(dt,P,S,snd){
   if(S.done)return;
   const was=S.t;
   if(baseId==='launch'){
    S.t=Math.min(S.stop,S.t+dt*P.slow);
    if(snd){const Ts=[...new Set(pBalls(P).map(b=>+tLand(b).toFixed(3)))];Ts.forEach(T=>{if(T>0&&was<T&&S.t>=T)snd.blip(isPlate(P)?1100:320,.05,.04)});if(was<0&&S.t>=0)snd.blip(700,.03,.02)}
    if(S.t>=S.stop)S.done=true;
   }else if(baseId==='circle'){
    S.t=Math.min(S.stop,S.t+dt*P.slow);
    if(snd){if(S.cutT!=null&&was<S.cutT&&S.t>=S.cutT)snd.blip(1400,.03,.03);const tl=S.cutT!=null?S.cutT+Math.sqrt(2*CH/G):null;if(tl&&was<tl&&S.t>=tl)snd.blip(260,.08,.05);if(S.cutT==null&&Math.floor(S.t/P.T)>Math.floor(was/P.T))snd.blip(880,.02,.015)}
    if(S.t>=S.stop)S.done=true;
   }else{
    S.t=Math.min(S.T+.3,S.t+dt*P.slow);
    if(S.t>=S.T+.3){S.done=true;if(snd)snd.blip(660,.04,.03)}
   }
  },
  readout(S,P,L){
   if(tab===specId&&prLang!==L)changeLanguage(L,specId);
   const A=ar(L),host=$('#p-'+specId),kit=prKits[specId];
   if(baseId==='launch'){
    const B=pBalls(P),b=B[pMain(P)],q=pAt(b,S.t),T=tLand(b),rng=b.vx*T;
    const calc=P.mode===0
     ?`t = √(2y ÷ g) = √(2 × ${qn(P.h,2)} ÷ 9.8) = ${qn(T,2)} s\nx = vx × t = ${qn(b.vx,2)} × ${qn(T,2)} = ${qn(rng,2)} m`
     :P.mode===2
      ?B.map(c=>`${c.ang}°: T = ${qn(tLand(c),2)} s, R = ${qn(c.vx*tLand(c),2)} m`).join('\n')
      :`vx = ${qn(b.vx,2)} m/s, vy₀ = ${qn(b.vy,2)} m/s\nT = ${qn(T,2)} s, Range x = ${qn(rng,2)} m${b.vy>0?'\nRise = vy₀² ÷ 2g = '+qn(b.vy*b.vy/(2*G),2)+' m':''}`;
    if(host&&kit){
     ensureCalmPanel(host,baseId,L,kit,{
      tipEn:is3d?'Tap the counter, launcher, ball, path, or landing point in 3D.':'Tap the ball, path, or landing mark, or drag the launch handle to aim.',
      tipAr:is3d?'اضغط على السطح أو القاذف أو الكرة أو المسار أو نقطة الهبوط.':'اضغط على الكرة أو المسار أو نقطة الهبوط، أو اسحب مقبض الإطلاق للتصويب.',
      btns:[
       {id:'ex1',en:'Ex. 1: Plate',ar:'مثال 1: طبق',active:P.mode===1&&P.obj===1,onClick:()=>applyPreset(kit,{v:.74,ang:0,h:1.05,mode:1,obj:1,slow:.5})},
       {id:'ex2',en:'Ex. 2: 66°',ar:'مثال 2: 66°',active:P.mode===1&&P.ang===66,onClick:()=>applyPreset(kit,{v:4.5,ang:66,h:0,mode:1,obj:0,slow:.5})}
      ],
      presets:[
       {en:'Drop & throw',ar:'سقوط ورمي',onClick:()=>applyPreset(kit,{v:1.5,ang:0,h:1.05,mode:0,obj:0,slow:.25})},
       {en:'At the top (66°)',ar:'في القمة (66°)',onClick:()=>applyPreset(kit,{v:4.5,ang:66,h:0,mode:1,obj:0,slow:.5},'top')},
       {en:'3 angles (30°/45°/60°)',ar:'3 زوايا (30°/45°/60°)',onClick:()=>applyPreset(kit,{v:4.5,ang:45,h:0,mode:2,obj:0,slow:.5})}
      ],calc
     });
     ensureBelow(host,
      A?'الحركة الأفقية ثابتة السرعة (vx) بينما السقوط الرأسي حر بتسارع g = 9.8 m/s² — الحركتان مستقلتان.':'Horizontal speed vx stays constant while vertical motion falls freely at g = 9.8 m/s² — the two motions are independent.',
      A?'<b>vx</b> السرعة الأفقية (m/s) · <b>vy</b> السرعة الرأسية (m/s) · <b>h</b> ارتفاع الإطلاق (m) · <b>θ</b> زاوية الإطلاق · <b>T</b> زمن الطيران (s)':'<b>vx</b> horizontal velocity (m/s) · <b>vy</b> vertical velocity (m/s) · <b>h</b> launch height (m) · <b>θ</b> launch angle · <b>T</b> flight time (s)',L);
    }
    return [
     [A?'مركّبتا السرعة vx, vy':'Velocity parts vx, vy',isoAr(L,`${qn(q.vx,2)}, ${qn(q.vy,2)} m/s`)],
     [A?'الموضع x, y':'Position x, y',isoAr(L,`${qn(q.x,2)} m · ${qn(q.y,2)} m`)],
     P.mode===2?[A?'المدى 30° / 45° / 60°':'Range 30° / 45° / 60°',isoAr(L,B.map(c=>qn(c.vx*tLand(c),2)).join(' / ')+' m')]
      :[A?'زمن الطيران T والمدى':'Flight time T & range',isoAr(L,`${qn(T,2)} s · ${qn(rng,2)} m`)]
    ];
   }
   if(baseId==='circle'){
    const K=cK(P),q=cPos(S,P);
    const calc=`v = 2πr ÷ T = 2π × ${qn(P.r,2)} ÷ ${qn(P.T,2)} = ${qn(K.v,2)} m/s\nac = 4π²r ÷ T² = ${acF(K.a)} m/s²\nFc = m·ac = ${K.m.toFixed(3)} × ${acF(K.a)} = ${q.free?'0 N (released)':fF(K.F)}`;
    if(host&&kit){
     ensureCalmPanel(host,baseId,L,kit,{
      tipEn:is3d?'Tap the stopper, string, centre, velocity arrow, or force arrow in 3D.':'Tap the stopper, centre, or arrows, or drag the handle to change radius r.',
      tipAr:is3d?'اضغط على السدادة أو الخيط أو المركز أو سهم السرعة أو القوة.':'اضغط على السدادة أو المركز أو الأسهم، أو اسحب المقبض لتغيير نصف القطر r.',
      btns:[
       {id:'cut',en:P.cut?'Hold string':'Let go!',ar:P.cut?'أمسك الخيط':'أفلت الخيط!',primary:P.cut===0,onClick:()=>syncKnob(kit,'cut',P.cut?0:1)},
       {id:'fast',en:'Half T (2× v)',ar:'نصف T (ضعف v)',active:Math.abs(P.T-.59)<.02,onClick:()=>applyPreset(kit,{T:.59,r:.93,m:13,cut:0,slow:1})}
      ],
      presets:[
       {en:'Ex. 3 (13 g, 0.93 m, 1.18 s)',ar:'مثال 3 (13 g, 0.93 m, 1.18 s)',onClick:()=>applyPreset(kit,{T:1.18,r:.93,m:13,cut:0,slow:1})},
       {en:'Double r (1.86 m)',ar:'ضاعف r (1.86 m)',onClick:()=>applyPreset(kit,{T:1.18,r:1.86,m:13,cut:0,slow:1})},
       {en:'Double m (26 g)',ar:'ضاعف m (26 g)',onClick:()=>applyPreset(kit,{T:1.18,r:.93,m:26,cut:0,slow:1})}
      ],calc
     });
     ensureBelow(host,
      A?'تتحرك السدادة بسرعة ثابتة المقدار على المماس، بينما يتجه التسارع ac وشد الخيط Fc دائمًا نحو المركز.':'The stopper moves at constant speed along the tangent while ac and string tension Fc always point to the centre.',
      A?'<b>r</b> نصف القطر (m) · <b>T</b> الزمن الدوري (s) · <b>m</b> الكتلة (g) · <b>v</b> السرعة المماسية (m/s) · <b>ac</b> التسارع المركزي (m/s²) · <b>Fc</b> القوة المركزية (N)':'<b>r</b> radius (m) · <b>T</b> period (s) · <b>m</b> mass (g) · <b>v</b> tangent speed (m/s) · <b>ac</b> centripetal acc. (m/s²) · <b>Fc</b> centripetal force (N)',L);
    }
    return [
     [A?'السرعة v':'Speed v',isoAr(L,qn(K.v,2)+' m/s')],
     [A?'التسارع المركزي ac':'Centripetal acc. ac',isoAr(L,acF(K.a)+' m/s²')],
     [A?'شد الخيط Fc':'String pull Fc',q.free?isoAr(L,'0 N · d = '+qn(q.d,2)+' m'):isoAr(L,fF(K.F))]
    ];
   }
   const K=rlK(P),o=rlObj(S,P),fromN=P.frame===2&&Math.abs(K.gn)>1e-6,one=Math.abs(K.un)<1e-6;
   const dt=dirTxt(K.gx,K.gn,L,fromN)||'–';
   const calc=one
    ?`v = V ${K.ux<0?'−':'+'} u = ${rnum(P.V,P)} ${K.ux<0?'−':'+'} ${rnum(Math.abs(K.ux),P)} = ${rnum(K.g,P)} m/s (${dt})`
    :`v = √(${rnum(Math.abs(K.gx),P)}² + ${rnum(Math.abs(K.gn),P)}²) = ${rnum(K.g,P)} m/s\nθ = ${dt}${P.frame===2&&Math.abs(K.un)>1e-6?`\nt = 40 ÷ ${rnum(Math.abs(K.un),P)} = ${(40/Math.abs(K.un)).toFixed(0)} s · drift = ${(P.V*40/Math.abs(K.un)).toFixed(0)} m`:''}`;
   if(host&&kit){
    ensureCalmPanel(host,baseId,L,kit,{
     tipEn:is3d?'Tap the vehicle/current, walker/marble/boat, or road/shore in 3D.':'Tap the object or bank, or drag the V handle to change frame speed.',
     tipAr:is3d?'اضغط على الإطار المتحرك أو الجسم أو الطريق/الضفة.':'اضغط على الجسم أو الضفة، أو اسحب مقبض V لتغيير سرعة الإطار.',
     btns:[
      {id:'ferry',en:'Ex. 4: Ferry',ar:'مثال 4: العبّارة',active:P.frame===1,onClick:()=>applyPreset(kit,{u:.75,udir:90,V:4,frame:1,slow:1})},
      {id:'river',en:'River (40 m)',ar:'عبور نهر (40 m)',active:P.frame===2,onClick:()=>applyPreset(kit,{u:4,udir:90,V:3,frame:2,slow:1})}
     ],
     presets:[
      {en:'Bus forward (8 + 1)',ar:'حافلة للأمام (8 + 1)',onClick:()=>applyPreset(kit,{u:1,udir:0,V:8,frame:0,slow:1})},
      {en:'Bus backward (8 − 1)',ar:'حافلة للخلف (8 − 1)',onClick:()=>applyPreset(kit,{u:1,udir:180,V:8,frame:0,slow:1})}
     ],calc
    });
    ensureBelow(host,
     A?'لتغيير الإطار المرجعي نجمع السرعتين رأسًا بذيل: v(المحصلة) = V(الإطار) + u(داخل الإطار).':'To change reference frames, add velocities tip to tail: v(total) = V(frame) + u(inside frame).',
     A?'<b>V</b> سرعة الإطار (m/s) · <b>u</b> سرعة الجسم داخل الإطار (m/s) · <b>v</b> السرعة بالنسبة إلى الأرض (m/s) · <b>θ</b> الاتجاه':'<b>V</b> frame speed (m/s) · <b>u</b> speed inside frame (m/s) · <b>v</b> ground velocity (m/s) · <b>θ</b> direction',L);
   }
   return [
    [A?'سرعة الإطار والجسم V, u':'Frame & object V, u',isoAr(L,`${rnum(P.V,P)}, ${rnum(P.u,P)} m/s`)],
    [A?'السرعة المحصلة v':'Total velocity v',isoAr(L,`${rnum(K.g,P)} m/s`)],
    P.frame===2&&Math.abs(K.un)>1e-6?[A?'زمن العبور والانجراف':'Crossing & drift',isoAr(L,`${(40/Math.abs(K.un)).toFixed(0)} s · ${(P.V*40/Math.abs(K.un)).toFixed(0)} m`)]
     :[A?'الاتجاه θ':'Direction θ',dt]
   ];
  },
  badge(){return ''},
  draw2d(x,V,C,S,P){
   if(baseId==='launch')drawLaunch2D(x,V,C,S,P);
   else if(baseId==='circle')drawCircle2D(x,V,C,S,P);
   else drawRel2D(x,V,C,S,P);
  },
  three:is3d?(baseId==='launch'?makeProjThree(specId,tapCb):baseId==='circle'?makeCircThree(specId,tapCb):makeRelThree(specId,tapCb)):null
 };

 return {
  id:specId,title:tabTitles[specId],lang:prLang,params:PARAMS[baseId],
  ui:UI_CAMS[baseId],
  beats:is3d?BEATS[baseId]:[],
  cam:'observer',no3d:!is3d,alt:tabTitles[specId],
  module:mod
 };
}

const specs={};
for(const baseId of ['launch','circle','relative']){
 specs[baseId+'3d']=makeSpec(baseId,true);
 specs[baseId]=makeSpec(baseId,false);
}

/* ---------- Language & chrome synchronization ---------- */
function syncChromeLang(L){
 document.documentElement.lang=L;
 const tagEl=document.querySelector('.tb-tag');if(tagEl)tagEl.textContent=tr(L,'Physics · G10','الفيزياء · الصف العاشر');
 const h1=document.querySelector('.topbar h1');if(h1)h1.textContent=tr(L,'Projectiles and Circular Motion','المقذوفات والحركة الدائرية');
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
 prLang=L;
 Object.entries(prKits).forEach(([id,kit])=>{kit.state.lang=L;if(id!==origin)kit.setLang(L)});
 Object.values(prCards).forEach(c=>c.refresh(L));
 for(const spec of Object.values(specs))spec.lang=L;
 syncChromeLang(L);
}
function mountIfNeeded(id){
 if(!specs[id]||prKits[id])return;
 const host=$('#p-'+id);if(!host)return;
 const is3d=id.endsWith('3d'),baseId=is3d?id.slice(0,-2):id;
 const kit=SimKit.mount(host,specs[id]);
 prKits[id]=kit;
 const card=makeCardCtrl(host,(partId,L)=>cardDataFor(baseId,kit,partId,L),()=>kit.draw&&kit.draw());
 card.lang=prLang;
 prCards[id]=card;
 if(!is3d)prBoards[id]=createTapBoard(host,card,parts2dFor(baseId,kit));
 kit.setLang(prLang);
}
function drawAll(){
 if(!C.ink)readColors();
 const activeId=tab==='intro'?'launch3d':tab;
 if(specs[activeId])mountIfNeeded(activeId);
 for(const id of Object.keys(specs)){
  if(prKits[id])prKits[id].setActive(activeId===id);
  if(activeId!==id&&prCards[id])prCards[id].close();
 }
 syncChromeLang(prLang);
}
window.__prScreen=function(id){
 if(id&&id!=='chal')tab=id==='intro'?'launch3d':id;
 else if(id==='chal')tab='chal';
 drawAll();
 if(viewSwitch)viewSwitch.mount();
};

/* ---------- Challenge (all 15 GEN questions preserved verbatim from main) ---------- */
const GEN=[
 ()=>['A ball is dropped and another is thrown horizontally from the same height at the same time. Which lands first?',['They land together','The dropped ball','The thrown ball','It depends on the horizontal speed'],0,'Both start with vy = 0 and both have ay = −9.8 m/s², so their vertical motions are the same.'],
 ()=>['A plate slides off a 1.05 m counter at 0.74 m/s. How long does it take to land?',['0.46 s','1.4 s','0.21 s','0.33 s'],0,'t = √(2 × 1.05 ÷ 9.8) ≈ 0.46 s. The horizontal speed does not change the fall time.'],
 ()=>['A plate slides off a 1.05 m counter at 0.74 m/s. How far from the counter does it land?',['0.34 m','0.46 m','0.74 m','1.05 m'],0,'t ≈ 0.463 s, so x = 0.74 × 0.463 ≈ 0.34 m.'],
 ()=>['A ball is launched at 4.5 m/s, 66° above the horizontal. How high does it rise?',['0.86 m','0.17 m','1.0 m','1.7 m'],0,'vy = 4.5 sin 66° = 4.11 m/s. Rise = vy² ÷ (2 × 9.8) ≈ 0.86 m.'],
 ()=>['A ball is launched at 4.5 m/s, 66° above the horizontal. How long until it is back at its launch height?',['0.84 s','0.42 s','0.37 s','0.92 s'],0,'Time up = 4.11 ÷ 9.8 = 0.42 s. Coming down takes the same time: 0.84 s.'],
 ()=>['Which is true at the top of an angled throw?',['vy = 0 and vx is unchanged','vx = 0 and vy is unchanged','vx and vy are both zero','The acceleration is zero'],0,'ax = 0, so vx stays constant. At the top vy = 0, but ay is still −9.8 m/s².'],
 ()=>{const a=pick([15,20,30]);return ['Two balls are launched at the same speed from the ground, at '+a+'° and at '+(90-a)+'°. Which lands farther away?',['They land at the same distance','The '+a+'° ball','The '+(90-a)+'° ball','It depends on the mass'],0,'Range = v² sin 2θ ÷ g, and sin(2 × '+a+'°) = sin(2 × '+(90-a)+'°). Angles that add to 90° give the same range.']},
 ()=>['A 13 g stopper moves in a circle of radius 0.93 m once every 1.18 s. What is its centripetal acceleration?',['26 m/s²','4.9 m/s²','2.6 m/s²','9.8 m/s²'],0,'ac = 4π²r ÷ T² = 4π² × 0.93 ÷ 1.18² ≈ 26 m/s².'],
 ()=>['A 13 g stopper moves in a circle of radius 0.93 m once every 1.18 s. What force does the string exert?',['0.34 N','340 N','0.026 N','0.13 N'],0,'Fc = m·ac = 0.013 kg × 26 m/s² ≈ 0.34 N.'],
 ()=>['The period of a whirling stopper is halved. The radius stays the same. What happens to the string force?',['It becomes 4 times bigger','It doubles','It halves','It stays the same'],0,'Fc = m·4π²r ÷ T². Half the period gives (1 ÷ ½)² = 4 times the force.'],
 ()=>['A runner moves at 8.8 m/s around a bend of radius 25 m. What is the runner’s centripetal acceleration?',['3.1 m/s²','0.35 m/s²','2.8 m/s²','1.6 m/s²'],0,'ac = v² ÷ r = 8.8² ÷ 25 ≈ 3.1 m/s².'],
 ()=>['The string breaks while a stopper moves in a horizontal circle. Which way does it go?',['Straight along the tangent','Straight out along the radius','Around the same circle','Toward the centre'],0,'With no inward force, it keeps the velocity it had, which was along the tangent.'],
 ()=>{const d=pick([1,-1]);return ['A bus moves east at 8 m/s. You walk at 1 m/s toward the '+(d>0?'front':'back')+' of the bus. What is your velocity relative to the road?',[(8+d)+' m/s east',(8-d)+' m/s east','1 m/s east','8 m/s east'],0,'Take east as positive: 8 '+(d>0?'+ 1':'+ (−1)')+' = '+(8+d)+' m/s east.']},
 ()=>['A marble rolls north at 0.75 m/s across a ferry moving east at 4.0 m/s. What is its velocity relative to the water?',['4.1 m/s at 11° north of east','4.75 m/s at 11° north of east','4.1 m/s at 11° east of north','3.25 m/s east'],0,'v = √(4.0² + 0.75²) ≈ 4.1 m/s. θ = tan⁻¹(0.75 ÷ 4.0) ≈ 11° north of east.'],
 ()=>['A boat heads straight across a 40 m river at 4.0 m/s. The current is 3.0 m/s. How far downstream does it land?',['30 m','40 m','50 m','10 m'],0,'Crossing time = 40 ÷ 4.0 = 10 s. Drift = 3.0 m/s × 10 s = 30 m.']
];

LAB.reset=()=>{if(tab==='chal'){score=0;tries=0;nextQ()}else{const id=tab==='intro'?'launch3d':tab;prKits[id]?.goBeat(0)}};
addEventListener('resize',drawAll);
readColors();nextQ();themeLabel();drawAll();

/* VIEW SWITCH (Mr Khaled, Dec 19): one page per topic. Each topic shows ONE view at a time, 2D or 3D,
   with a 2D/3D switch on the view and in full screen. Old links (#launch, #circle, #relative) open 2D. */
var viewSwitch=(()=>{
 const to2={launch3d:'launch',circle3d:'circle',relative3d:'relative'};
 const to3={launch:'launch3d',circle:'circle3d',relative:'relative3d'};
 const KEY='proj:view',root=document.documentElement,t=(en,arb)=>tr(prLang,en,arb);
 let mode='3d';try{mode=localStorage.getItem(KEY)==='2d'?'2d':'3d'}catch(e){}
 const screen=()=>root.dataset.screen||'';
 const save=v=>{mode=v;try{localStorage.setItem(KEY,v)}catch(e){}};
 const isFull=()=>!!(document.fullscreenElement||document.querySelector('.screen.sk-expanded')||root.classList.contains('pr-full'));
 function fireResize(){
  requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
  setTimeout(()=>window.dispatchEvent(new Event('resize')),120);
 }
 function pill(){
  const g=document.createElement('div');g.className='pr-view';g.setAttribute('role','group');
  g.innerHTML='<button type="button" data-view="2d">2D</button><button type="button" data-view="3d">3D</button>';
  g.addEventListener('pointerdown',e=>e.stopPropagation());
  g.addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)go(b.dataset.view)});
  return g;
 }
 function fullButton(){
  const b=document.createElement('button');b.type='button';b.className='pr-full-btn';
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg><span></span>';
  b.addEventListener('pointerdown',e=>e.stopPropagation());
  b.onclick=()=>{if(isFull())leave();else enter2d()};
  return b;
 }
 function stage(){return document.querySelector('.screen.pr-2d:not([hidden]) .play')}
 function enter2d(){
  const st=stage();if(!st)return;
  root.classList.add('pr-full');st.classList.add('pr-full-on');
  if(document.fullscreenEnabled&&st.requestFullscreen)st.requestFullscreen().catch(()=>{});
  label();fireResize();
 }
 async function leave(){
  if(document.fullscreenElement){try{await document.exitFullscreen()}catch(e){}}
  document.querySelectorAll('dialog[open]').forEach(d=>{if(d.querySelector('.screen.sk-expanded'))d.close()});
  root.classList.remove('pr-full');document.querySelectorAll('.pr-full-on').forEach(e=>e.classList.remove('pr-full-on'));
  label();fireResize();
 }
 async function go(v){
  const cur=screen(),base=cur==='intro'?'launch3d':cur;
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
  document.querySelectorAll('.pr-view').forEach(g=>{
   g.setAttribute('aria-label',t('View','العرض'));
   g.querySelectorAll('[data-view]').forEach(b=>{
    const on=b.dataset.view===mode;b.setAttribute('aria-pressed',String(on));
    b.title=b.dataset.view==='2d'?t('Flat drawing','رسم مسطّح'):t('3D model','نموذج ثلاثي الأبعاد');
   });
  });
  const full=root.classList.contains('pr-full');
  document.querySelectorAll('.pr-full-btn').forEach(b=>{
   const s=full?t('Exit full screen','الخروج من ملء الشاشة'):t('Full screen','ملء الشاشة');
   const sp=b.querySelector('span');if(sp)sp.textContent=s;
   const path=b.querySelector('path');
   if(path)path.setAttribute('d',full?'M9 4v5H4M15 4v5h5M20 15h-5v5M4 15h5v5':'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5');
   b.setAttribute('aria-label',s);b.title=s;
  });
 }
 function mount(){
  document.querySelectorAll('.screen.pr-3d .scene').forEach(sc=>{if(!sc.querySelector('.pr-view'))sc.append(pill())});
  document.querySelectorAll('.screen.pr-2d .scene').forEach(sc=>{
   if(sc.previousElementSibling?.classList.contains('pr-bar'))return;
   const row=document.createElement('div');row.className='pr-bar';row.append(pill(),fullButton());sc.before(row);
  });
  label();
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('.lg-nav [data-ph],.lg-home [data-ph]');if(!b)return;
  const id=b.dataset.ph,want=mode==='2d'?to2[id]:to3[id];
  if(want&&want!==id){e.preventDefault();e.stopPropagation();document.querySelector('.lg-home')?.remove();location.hash=want}
 },true);
 document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement&&root.classList.contains('pr-full')){
   root.classList.remove('pr-full');document.querySelectorAll('.pr-full-on').forEach(e=>e.classList.remove('pr-full-on'));label();fireResize();
  }
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('pr-full')&&!document.fullscreenElement)leave()});
 new MutationObserver(()=>{mount()}).observe(root,{attributes:true,attributeFilter:['data-screen','lang']});
 return {mount,label};
})();
setTimeout(viewSwitch.mount,0);
