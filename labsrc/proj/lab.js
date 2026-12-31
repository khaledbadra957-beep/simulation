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
 ex:word('Your exercise','تمرينك'),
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
  x.textAlign=rx?'center':'right';x.fillText(rx.toFixed(1)+' m',rx?px:px-9,Y(0)+20);   // 0.0 m stands beside the arrow of the falling ball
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
   const tx=qn(b.vx*T,2)+' m';x.font='700 12px "IBM Plex Mono",monospace';x.textAlign='left';x.fillStyle=col;   // right of the ball: the path comes down on its left
   x.fillText(tx,Math.min(lx+14,V.w-8-x.measureText(tx).width),ly-13-(P.mode===2&&i===1?15:0));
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
  // a name beside a line, on the side (nx, ny), so it never lies on the line
  const beside=(t,mx,my,nx,ny)=>{const h=Math.abs(nx)>.4;x.textAlign=h?(nx>0?'left':'right'):'center';x.fillText(t,mx+nx*(h?11:0),my+ny*(h?11:16)+4)};
  const sd=Math.hypot(sx-cx,sy-cy)||1,nx=-(sy-cy)/sd,ny=(sx-cx)/sd;
  x.font='700 12px "IBM Plex Mono",monospace';x.fillStyle=C.ink;
  beside('r = '+qn(P.r,2)+' m',cx+(sx-cx)*.45,cy+(sy-cy)*.45,nx,ny);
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
  x.fillStyle=VXC(C);beside('v = '+qn(K.v,2)+' m/s',prClamp(velTip[0],108,V.w-108),prClamp(velTip[1],16,V.h-16),q.vx/vn,q.vz/vn);
  x.fillStyle=VYC(C);// on the other side of the string from "r = …"
  beside('ac, Fc',(sx+frcTip[0])/2,(sy+frcTip[1])/2,-nx,-ny);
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
   if(pt.drag&&moved){const rc=view.getBoundingClientRect(),k=SimKit.viewScale(view);pt.onDrag((e.clientX-rc.left)/k,(e.clientY-rc.top)/k,rc.width/k,rc.height/k);if(cardCtrl.openId===pt.id)cardCtrl.refresh()}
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
 EXL.show(tab==='ex');
 syncChromeLang(prLang);
}
window.__prScreen=function(id){
 if(id&&id!=='chal')tab=id==='intro'?'launch3d':id;
 else if(id==='chal')tab='chal';
 drawAll();
 if(viewSwitch)viewSwitch.mount();
};

const EXL=(()=>{
/* ======================= YOUR EXERCISE =======================
   Any projectile, circle, relative-velocity or river question, with any quantity as the unknown. solve-kit.js + solve-phys.js find the way.
   Up is positive. x is the direction of the throw. */
const {lin,sum,prod,rules,V_,quad,inv,sqr0,turn,sn,cs,nice,lab_,postLabel,compassText}=SolvePhys,xN=v=>SolveKit.fmt(v,3);
const neg=v=>v!==undefined&&v<-1e-9,EPS=1e-9,P0={min0:true},MORE={group:'more'},PM={...P0,...MORE},PI2='4π²',tn=v=>sn(v)/cs(v),atn=q=>Math.atan(q)*180/Math.PI;
const vG=()=>V_('g','g','Gravity','تسارع الجاذبية','grav',{min0:true,val:'9.8'});
const GR=[k=>k.g!==undefined&&!(k.g>0),'Gravity must be bigger than 0. Check your numbers.','يجب أن يكون تسارع الجاذبية أكبر من 0. راجع الأعداد.'],TM=[k=>neg(k.t),'The time would be negative.','يصبح الزمن سالبًا.'];
/* a speed V and its parts X = V cos A, Y = g·V sin A (g = +1 or −1). full: A can also be negative, from −90° to 90° */
function comp(g,V,vs,A,as,X,xs,Y,ys,full){const m=g<0?'−':'',no={en:'One part of the velocity cannot be bigger than the whole velocity.',ar:'لا يمكن أن تكون مركبة السرعة أكبر من السرعة نفسها.'},sg={en:'These numbers need a throw in another direction. Check the signs, or choose another way to throw.',ar:'تحتاج هذه الأعداد إلى رمي في اتجاه آخر. راجع الإشارات أو اختر طريقة رمي أخرى.'},ok=a=>full||a>-EPS;
 return [{t:`${xs} = ${vs} cos ${as}`,v:[X,V,A],r:k=>[k[X],k[V]*cs(k[A]),k[V]],s:{[X]:(k,N)=>({f:`${vs} cos ${as}`,n:`${N(V)} × cos ${N(A)}°`,v:[k[V]*cs(k[A])]}),[V]:(k,N)=>cs(k[A])?{f:`${xs} ÷ cos ${as}`,n:`${N(X)} ÷ cos ${N(A)}°`,v:[k[X]/cs(k[A])]}:null,
  [A]:(k,N)=>{if(!k[V])return null;const a=inv('acos',k[X]/k[V]);return a===null?{v:[],no}:{f:`cos⁻¹(${xs} ÷ ${vs})`,n:`cos⁻¹(${N(X)} ÷ ${N(V)})`,v:full&&a>EPS?[a,-a]:[a]}}}},
 {t:`${ys} = ${m}${vs} sin ${as}`,v:[Y,V,A],r:k=>[k[Y],g*k[V]*sn(k[A]),k[V]],s:{[Y]:(k,N)=>({f:`${m}${vs} sin ${as}`,n:`${m}${N(V)} × sin ${N(A)}°`,v:[g*k[V]*sn(k[A])]}),[V]:(k,N)=>{const v=g*k[Y]/sn(k[A]);return !sn(k[A])?null:v<0?{v:[],no:sg}:{f:`${m}${ys} ÷ sin ${as}`,n:`${m}${N(Y)} ÷ sin ${N(A)}°`,v:[v]}},
  [A]:(k,N)=>{if(!k[V])return null;const a=inv('asin',g*k[Y]/k[V]);return a===null?{v:[],no}:ok(a)?{f:`sin⁻¹(${m}${ys} ÷ ${vs})`,n:`sin⁻¹(${m}${N(Y)} ÷ ${N(V)})`,v:[a]}:{v:[],no:sg}}}},
 {t:`${vs}² = ${xs}² + ${ys}²`,v:[V,X,Y],r:k=>[k[V]*k[V],k[X]*k[X]+k[Y]*k[Y]],s:{[V]:(k,N)=>({f:`√(${xs}² + ${ys}²)`,n:`√(${N(X)}² + ${N(Y)}²)`,v:[Math.hypot(k[X],k[Y])]}),
  [X]:(k,N)=>{const d=k[V]*k[V]-k[Y]*k[Y];return d<-1e-9*k[V]*k[V]?{v:[],no}:{f:`√(${vs}² − ${ys}²)`,n:`√(${N(V)}² − ${N(Y)}²)`,v:[sqr0(d,k[V]*k[V])]}},
  [Y]:(k,N)=>{const d=k[V]*k[V]-k[X]*k[X],r=sqr0(Math.max(0,d),k[V]*k[V]);return d<-1e-9*k[V]*k[V]?{v:[],no}:{f:`${full?'±':m}√(${vs}² − ${xs}²)`,n:`${full?'±':m}√(${N(V)}² − ${N(X)}²)`,v:full&&r?[r,-r]:[g*r]}}}},
 {t:`tan ${as} = ${m}${ys} ÷ ${xs}`,v:[A,X,Y],r:k=>[g*k[Y]*cs(k[A]),k[X]*sn(k[A]),Math.hypot(k[X],k[Y])],s:{[A]:(k,N)=>{if(!k[X]&&!k[Y])return null;const a=Math.atan2(g*k[Y],k[X])*180/Math.PI;return !ok(a)?{v:[],no:sg}:!k[X]?{f:`${a}°`,n:`${a}°`,v:[a]}:{f:`tan⁻¹(${m}${ys} ÷ ${xs})`,n:`tan⁻¹(${m}${N(Y)} ÷ ${N(X)})`,v:[a]}},
  [Y]:(k,N)=>cs(k[A])?{f:`${m}${xs} tan ${as}`,n:`${m}${N(X)} × tan ${N(A)}°`,v:[g*k[X]*tn(k[A])]}:null,[X]:(k,N)=>{const v=g*k[Y]/tn(k[A]);return !sn(k[A])?null:v<0?{v:[],no:sg}:{f:`${m}${ys} ÷ tan ${as}`,n:`${m}${N(Y)} ÷ tan ${N(A)}°`,v:[v]}}}}]}

/* 1 · a thrown ball. how = flat, up or down; level: it lands at the launch height */
function projSetup(o){const how=o.how||'up',flat=how==='flat',up=how==='up',lvl=up&&(o.to||'level')==='level',s=how==='down'?-1:1,X=flat?'vi':'vx',xs=flat?'v_i':'v_x',v0=k=>flat?0:k.viy;
 const vars=[V_('vi','v_i',flat?'Launch speed (horizontal)':'Launch speed',flat?'سرعة الإطلاق (أفقية)':'سرعة الإطلاق','vel',P0)];
 if(!flat)vars.push(V_('th','θ',up?'Launch angle above the horizontal':'Launch angle below the horizontal',up?'زاوية الإطلاق فوق الأفقي':'زاوية الإطلاق تحت الأفقي','ang',P0));
 vars.push(V_('t','t',lvl?'Time in the air':'Time since the launch',lvl?'زمن التحليق':'الزمن منذ الإطلاق','time',P0),V_('dx','Δx',lvl?'Range (horizontal distance)':'Horizontal distance',lvl?'المدى الأفقي':'المسافة الأفقية','len',P0));
 if(!lvl)vars.push(V_('yi','y_i','Start height above the ground','ارتفاع نقطة الإطلاق عن الأرض','len'),V_('yf','y_f','End height above the ground','ارتفاع نقطة النهاية عن الأرض','len'));
 if(up)vars.push(V_('H','H','Rise: from the launch point to the highest point','أقصى ارتفاع فوق نقطة الإطلاق','len',P0));vars.push(vG());
 if(!lvl)vars.push(V_('dy','Δy','Change in height (up is +, down is −)','التغير في الارتفاع (الأعلى + والأسفل −)','len',MORE));
 if(!flat)vars.push(V_('vx','v_x','Horizontal velocity (it stays the same)','السرعة الأفقية (تبقى ثابتة)','vel',PM),V_('viy','v_iy','Vertical velocity at the start (up is +)','السرعة الرأسية عند البداية (الأعلى +)','vel',MORE));
 vars.push(V_('vfy','v_fy','Vertical velocity at the end (up is +)','السرعة الرأسية عند النهاية (الأعلى +)','vel',MORE),V_('vf','v_f','Speed at the end','مقدار السرعة عند النهاية','vel',PM),V_('thf','θ_f','Direction at the end: angle below the horizontal','الاتجاه عند النهاية: الزاوية تحت الأفقي','ang',MORE));
 if(up){vars.push(V_('tu','t_top','Time to the highest point','الزمن حتى أعلى نقطة','time',PM));if(!lvl)vars.push(V_('ym','y_max','Highest point above the ground','أعلى نقطة عن سطح الأرض','len',MORE))}
 const eqs=[],low=(k,h)=>{const r=v0(k)>0?v0(k)**2/(2*k.g):0;return flat||v0(k)<=0?{en:'The ball can only go down here, so it never gets to that height.',ar:'لا يمكن للكرة هنا إلا أن تهبط، فلا تصل إلى ذلك الارتفاع.'}:{en:`The ball only rises ${xN(r)} m above the launch point, so it never gets to ${xN(h)} m.`,ar:`ترتفع الكرة ${xN(r)} m فقط فوق نقطة الإطلاق، فلا تصل إلى ${xN(h)} m.`}},FALL={en:'Thrown horizontally, the ball can only fall. The end must be lower than the start.',ar:'عند الرمي أفقيًا لا يمكن للكرة إلا أن تسقط. يجب أن تكون النهاية أدنى من البداية.'};
 if(!flat)eqs.push(...comp(s,'vi','v_i','th','θ','vx','v_x','viy','v_iy'));
 eqs.push(prod('dx','Δx',X,xs,'t','t',{en:'The distance and the time do not fit together.',ar:'المسافة والزمن لا يتفقان.'},' '));
 if(!lvl)eqs.push(sum('dy','Δy',[['yf',1,'y_f'],['yi',-1,'y_i']]));
 if(lvl){eqs.push(lin('t = 2v_iy ÷ g',['t','viy','g'],k=>[k.t*k.g,2*k.viy],{t:['2v_iy ÷ g','2 × {viy} ÷ {g}',k=>2*k.viy/k.g],viy:['½gt','½ × {g} × {t}',k=>.5*k.g*k.t],g:['2v_iy ÷ t','2 × {viy} ÷ {t}',k=>2*k.viy/k.t]}),
  lin('v_fy = −v_iy',['vfy','viy'],k=>[k.vfy,-k.viy],{vfy:['−v_iy','−{viy}',k=>-k.viy],viy:['−v_fy','−{vfy}',k=>-k.vfy]}),lin('v_f = v_i',['vf','vi'],k=>[k.vf,k.vi],{vf:['v_i','{vi}',k=>k.vi],vi:['v_f','{vf}',k=>k.vf]},{late:1}),lin('θ_f = θ',['thf','th'],k=>[k.thf,k.th],{thf:['θ','{th}°',k=>k.th],th:['θ_f','{thf}°',k=>k.thf]},{late:1}))}
 else if(flat)eqs.push(lin('v_fy = −gt',['vfy','g','t'],k=>[k.vfy,-k.g*k.t],{vfy:['−gt','−{g} × {t}',k=>-k.g*k.t],t:['−v_fy ÷ g','−{vfy} ÷ {g}',k=>-k.vfy/k.g],g:['−v_fy ÷ t','−{vfy} ÷ {t}',k=>-k.vfy/k.t]}),
  {t:'Δy = −½gt²',v:['dy','g','t'],r:k=>[k.dy,-.5*k.g*k.t*k.t],s:{dy:(k,N)=>({f:'−½gt²',n:`−½ × ${N('g')} × ${N('t')}²`,v:[-.5*k.g*k.t*k.t]}),t:(k,N)=>k.dy>EPS?{v:[],no:FALL}:k.g?{f:'√(−2Δy ÷ g)',n:`√(−2 × ${N('dy')} ÷ ${N('g')})`,v:[Math.sqrt(Math.max(0,-2*k.dy/k.g))]}:null,g:(k,N)=>k.t?{f:'−2Δy ÷ t²',n:`−2 × ${N('dy')} ÷ ${N('t')}²`,v:[-2*k.dy/(k.t*k.t)]}:null}},
  {t:'v_fy² = −2gΔy',v:['vfy','g','dy'],r:k=>[k.vfy*k.vfy,-2*k.g*k.dy],s:{vfy:(k,N)=>k.dy>EPS?{v:[],no:FALL}:{f:'−√(−2gΔy)',n:`−√(−2 × ${N('g')} × ${N('dy')})`,v:[-Math.sqrt(Math.max(0,-2*k.g*k.dy))]},dy:(k,N)=>k.g?{f:'−v_fy² ÷ (2g)',n:`−${N('vfy')}² ÷ (2 × ${N('g')})`,v:[-k.vfy*k.vfy/(2*k.g)]}:null,g:(k,N)=>k.dy?{f:'−v_fy² ÷ (2Δy)',n:`−${N('vfy')}² ÷ (2 × ${N('dy')})`,v:[-k.vfy*k.vfy/(2*k.dy)]}:null}},
  lin('Δy = ½v_fy t',['dy','vfy','t'],k=>[k.dy,.5*k.vfy*k.t],{dy:['½v_fy t','½ × {vfy} × {t}',k=>.5*k.vfy*k.t],t:['2Δy ÷ v_fy','2 × {dy} ÷ {vfy}',k=>2*k.dy/k.vfy],vfy:['2Δy ÷ t','2 × {dy} ÷ {t}',k=>2*k.dy/k.t]}));
 else eqs.push(lin('v_fy = v_iy − gt',['vfy','viy','g','t'],k=>[k.vfy,k.viy-k.g*k.t,Math.abs(k.viy)],{vfy:['v_iy − gt','{viy} − {g} × {t}',k=>k.viy-k.g*k.t],viy:['v_fy + gt','{vfy} + {g} × {t}',k=>k.vfy+k.g*k.t],t:['(v_iy − v_fy) ÷ g','({viy} − {vfy}) ÷ {g}',k=>(k.viy-k.vfy)/k.g],g:['(v_iy − v_fy) ÷ t','({viy} − {vfy}) ÷ {t}',k=>(k.viy-k.vfy)/k.t]}),
  {t:'Δy = v_iy t − ½gt²',v:['dy','viy','g','t'],r:k=>[k.dy,k.viy*k.t-.5*k.g*k.t*k.t,Math.abs(k.viy*k.t)],s:{dy:(k,N)=>({f:'v_iy t − ½gt²',n:`${N('viy')} × ${N('t')} − ½ × ${N('g')} × ${N('t')}²`,v:[k.viy*k.t-.5*k.g*k.t*k.t]}),viy:(k,N)=>k.t?{f:'(Δy + ½gt²) ÷ t',n:`(${N('dy')} + ½ × ${N('g')} × ${N('t')}²) ÷ ${N('t')}`,v:[(k.dy+.5*k.g*k.t*k.t)/k.t]}:null,g:(k,N)=>k.t?{f:'2(v_iy t − Δy) ÷ t²',n:`2 × (${N('viy')} × ${N('t')} − ${N('dy')}) ÷ ${N('t')}²`,v:[2*(k.viy*k.t-k.dy)/(k.t*k.t)]}:null,
   t:(k,N)=>{if(!k.g)return null;const v=quad(-.5*k.g,k.viy,-k.dy);return v.length&&v.some(q=>q>-EPS)?{f:'(v_iy ± √(v_iy² − 2gΔy)) ÷ g',n:`(${N('viy')} ± √(${N('viy')}² − 2 × ${N('g')} × ${N('dy')})) ÷ ${N('g')}`,v}:{v:[],no:low(k,k.dy)}}}},
  {t:'v_fy² = v_iy² − 2gΔy',v:['vfy','viy','g','dy'],r:k=>[k.vfy*k.vfy,k.viy*k.viy-2*k.g*k.dy,k.viy*k.viy],s:{vfy:(k,N)=>{const d=k.viy*k.viy-2*k.g*k.dy,r=sqr0(Math.max(0,d),k.viy*k.viy);return d<-1e-9*k.viy*k.viy?{v:[],no:low(k,k.dy)}:s<0||k.dy<0?{f:'−√(v_iy² − 2gΔy)',n:`−√(${N('viy')}² − 2 × ${N('g')} × ${N('dy')})`,v:[-r]}:{f:'±√(v_iy² − 2gΔy)',n:`±√(${N('viy')}² − 2 × ${N('g')} × ${N('dy')})`,v:[r,-r]}},
   viy:(k,N)=>{const d=k.vfy*k.vfy+2*k.g*k.dy;return d<-1e-9*k.vfy*k.vfy?{v:[],no:{en:'The end velocity is too small for this fall.',ar:'السرعة عند النهاية أصغر من الممكن لهذا السقوط.'}}:{f:(s<0?'−':'')+'√(v_fy² + 2gΔy)',n:`${s<0?'−':''}√(${N('vfy')}² + 2 × ${N('g')} × ${N('dy')})`,v:[s*sqr0(d,k.vfy*k.vfy)]}},
   dy:(k,N)=>k.g?{f:'(v_iy² − v_fy²) ÷ (2g)',n:`(${N('viy')}² − ${N('vfy')}²) ÷ (2 × ${N('g')})`,v:[(k.viy*k.viy-k.vfy*k.vfy)/(2*k.g)]}:null,g:(k,N)=>k.dy?{f:'(v_iy² − v_fy²) ÷ (2Δy)',n:`(${N('viy')}² − ${N('vfy')}²) ÷ (2 × ${N('dy')})`,v:[(k.viy*k.viy-k.vfy*k.vfy)/(2*k.dy)]}:null}},
  lin('Δy = ½(v_iy + v_fy)t',['dy','viy','vfy','t'],k=>[k.dy,.5*(k.viy+k.vfy)*k.t,Math.abs(k.viy*k.t)],{dy:['½(v_iy + v_fy)t','½ × ({viy} + {vfy}) × {t}',k=>.5*(k.viy+k.vfy)*k.t],t:['2Δy ÷ (v_iy + v_fy)','2 × {dy} ÷ ({viy} + {vfy})',k=>Math.abs(k.viy+k.vfy)<1e-9*Math.abs(k.viy)?NaN:2*k.dy/(k.viy+k.vfy)],viy:['2Δy ÷ t − v_fy','2 × {dy} ÷ {t} − {vfy}',k=>2*k.dy/k.t-k.vfy],vfy:['2Δy ÷ t − v_iy','2 × {dy} ÷ {t} − {viy}',k=>2*k.dy/k.t-k.viy]}));
 if(up){eqs.push({t:'H = v_iy² ÷ (2g)',v:['H','viy','g'],r:k=>[k.H*2*k.g,k.viy*k.viy],s:{H:(k,N)=>k.g?{f:'v_iy² ÷ (2g)',n:`${N('viy')}² ÷ (2 × ${N('g')})`,v:[k.viy*k.viy/(2*k.g)]}:null,viy:(k,N)=>({f:'√(2gH)',n:`√(2 × ${N('g')} × ${N('H')})`,v:[Math.sqrt(Math.max(0,2*k.g*k.H))]}),g:(k,N)=>k.H?{f:'v_iy² ÷ (2H)',n:`${N('viy')}² ÷ (2 × ${N('H')})`,v:[k.viy*k.viy/(2*k.H)]}:null}},
  lin('t_top = v_iy ÷ g',['tu','viy','g'],k=>[k.tu*k.g,k.viy],{tu:['v_iy ÷ g','{viy} ÷ {g}',k=>k.viy/k.g],viy:['g t_top','{g} × {tu}',k=>k.g*k.tu],g:['v_iy ÷ t_top','{viy} ÷ {tu}',k=>k.viy/k.tu]}));if(!lvl)eqs.push(sum('ym','y_max',[['yi',1,'y_i'],['H',1,'H']]))}
 /* the velocity at the end */
 eqs.push(...comp(-1,'vf','v_f','thf','θ_f',X,xs,'vfy','v_fy',true));
 /* in one step: used only when the usual way is closed */
 const far={en:'At this angle the ball can never get to that point, at any speed.',ar:'بهذه الزاوية لا يمكن أن تصل الكرة إلى تلك النقطة مهما كانت سرعتها.'},slow={en:'The launch speed is too small to get there at any angle.',ar:'سرعة الإطلاق أصغر من أن توصل الكرة إلى هناك بأي زاوية.'};
 if(lvl)eqs.push({t:'Δx = v_i² sin 2θ ÷ g',late:1,v:['dx','vi','th','g'],r:k=>[k.dx*k.g,k.vi*k.vi*sn(2*k.th),k.vi*k.vi],s:{dx:(k,N)=>k.g?{f:'v_i² sin 2θ ÷ g',n:`${N('vi')}² × sin(2 × ${N('th')}°) ÷ ${N('g')}`,v:[k.vi*k.vi*sn(2*k.th)/k.g]}:null,vi:(k,N)=>sn(2*k.th)>0?{f:'√(gΔx ÷ sin 2θ)',n:`√(${N('g')} × ${N('dx')} ÷ sin(2 × ${N('th')}°))`,v:[Math.sqrt(k.g*k.dx/sn(2*k.th))]}:{v:[],no:far},g:(k,N)=>k.dx?{f:'v_i² sin 2θ ÷ Δx',n:`${N('vi')}² × sin(2 × ${N('th')}°) ÷ ${N('dx')}`,v:[k.vi*k.vi*sn(2*k.th)/k.dx]}:null,
   th:(k,N)=>{if(!k.vi)return null;const a=inv('asin',k.g*k.dx/(k.vi*k.vi));return a===null?{v:[],no:{en:`At ${xN(k.vi)} m/s the longest range is v_i² ÷ g = ${xN(k.vi*k.vi/k.g)} m, at 45°.`,ar:`عند السرعة ${xN(k.vi)} m/s يكون أكبر مدى v_i² ÷ g = ${xN(k.vi*k.vi/k.g)} m عند 45°.`}}:{eq:1,f:'sin 2θ = gΔx ÷ v_i²',n:`sin 2θ = ${N('g')} × ${N('dx')} ÷ ${N('vi')}²`,mid:{en:'Two angles have this sine. They add to 90°.',ar:'لزاويتين هذا الجيب نفسه، ومجموعهما 90°.'},v:[a/2,90-a/2]}}}},
  lin('tan θ = 4H ÷ Δx',['th','H','dx'],k=>[k.dx*sn(k.th),4*k.H*cs(k.th)],{th:['tan⁻¹(4H ÷ Δx)','tan⁻¹(4 × {H} ÷ {dx})',k=>atn(4*k.H/k.dx)],H:['¼Δx tan θ','¼ × {dx} × tan {th}°',k=>cs(k.th)?.25*k.dx*tn(k.th):NaN],dx:['4H ÷ tan θ','4 × {H} ÷ tan {th}°',k=>4*k.H/tn(k.th)]},{late:1}));
 else{const S=s<0?'−':'',mid={en:'Put t = Δx ÷ (v_i cos θ) into the equation for Δy.',ar:'نعوّض t = Δx ÷ (v_i cos θ) في معادلة Δy.'};
  if(!flat)eqs.push({t:`Δy = ${S}Δx tan θ − gΔx² ÷ (2v_i² cos² θ)`,late:1,v:['dy','dx','th','g','vi'],r:k=>cs(k.th)&&k.vi?[k.dy,s*k.dx*tn(k.th)-k.g*k.dx*k.dx/(2*(k.vi*cs(k.th))**2),Math.abs(k.dx*tn(k.th))]:[0,0],s:{
   vi:(k,N)=>{if(!cs(k.th)||!k.dx)return null;const q=s*k.dx*tn(k.th)-k.dy;return q>1e-12*Math.abs(k.dx)?{f:`(Δx ÷ cos θ) × √(g ÷ (2(${S}Δx tan θ − Δy)))`,mid,n:`(${N('dx')} ÷ cos ${N('th')}°) × √(${N('g')} ÷ (2 × (${S}${N('dx')} × tan ${N('th')}° − ${N('dy')})))`,v:[k.dx/cs(k.th)*Math.sqrt(k.g/(2*q))]}:{v:[],no:far}},
   th:(k,N)=>{if(!k.vi||!k.dx||!k.g)return null;const v2=k.vi*k.vi,d=v2*v2-k.g*(k.g*k.dx*k.dx+2*k.dy*v2);if(d<-1e-9*v2*v2)return {v:[],no:slow};const r=sqr0(d,v2*v2),v=[(v2-r)/(k.g*k.dx),(v2+r)/(k.g*k.dx)].map(q=>s*atn(q)).filter(q=>q>-EPS);return v.length?{f:`tan⁻¹((${s<0?'−':''}v_i² ± √(v_i⁴ − g(gΔx² + 2Δy v_i²))) ÷ (gΔx))`,mid,n:`tan⁻¹((${s<0?'−':''}${N('vi')}² ± √(${N('vi')}⁴ − ${N('g')} × (${N('g')} × ${N('dx')}² + 2 × ${N('dy')} × ${N('vi')}²))) ÷ (${N('g')} × ${N('dx')}))`,v}:{v:[],no:{en:'The ball must start upwards for this. Choose “Thrown upwards at an angle”.',ar:'يجب أن تنطلق الكرة إلى أعلى هنا. اختر «ترمى بزاوية إلى أعلى».'}}},
   g:(k,N)=>k.dx&&cs(k.th)?{f:`2v_i² cos² θ (${S}Δx tan θ − Δy) ÷ Δx²`,mid,n:`2 × ${N('vi')}² × cos² ${N('th')}° × (${S}${N('dx')} × tan ${N('th')}° − ${N('dy')}) ÷ ${N('dx')}²`,v:[2*(k.vi*cs(k.th))**2*(s*k.dx*tn(k.th)-k.dy)/(k.dx*k.dx)]}:null}});
  else eqs.push({t:'v_f² = v_i² + (gΔx ÷ v_i)²',late:1,v:['vf','vi','g','dx'],r:k=>k.vi?[k.vf*k.vf,k.vi*k.vi+(k.g*k.dx/k.vi)**2]:[0,0],s:{vi:(k,N)=>{const b=k.vf*k.vf,c=k.g*k.dx,d=b*b-4*c*c;if(!c)return null;const r=sqr0(Math.max(0,d),b*b);return d<-1e-9*b*b?{v:[],no:{en:'The end speed is too small to get this far.',ar:'السرعة عند النهاية أصغر من أن تصل الكرة إلى هذا البعد.'}}:{f:'√(½(v_f² ± √(v_f⁴ − 4g²Δx²)))',mid:{en:'Here v_fy = −gt and t = Δx ÷ v_i.',ar:'هنا v_fy = −gt و t = Δx ÷ v_i.'},n:`√(½ × (${N('vf')}² ± √(${N('vf')}⁴ − 4 × ${N('g')}² × ${N('dx')}²)))`,v:[Math.sqrt((b-r)/2),Math.sqrt((b+r)/2)]}}}},
   lin('tan θ_f = −2Δy ÷ Δx',['thf','dy','dx'],k=>[k.dx*sn(k.thf),-2*k.dy*cs(k.thf)],{thf:['tan⁻¹(−2Δy ÷ Δx)','tan⁻¹(−2 × {dy} ÷ {dx})',k=>atn(-2*k.dy/k.dx)],dy:['−½Δx tan θ_f','−½ × {dx} × tan {thf}°',k=>cs(k.thf)?-.5*k.dx*tn(k.thf):NaN],dx:['−2Δy ÷ tan θ_f','−2 × {dy} ÷ tan {thf}°',k=>-2*k.dy/tn(k.thf)]},{late:1}));
  eqs.push({t:'v_f² = v_i² − 2gΔy',late:1,v:['vf','vi','g','dy'],r:k=>[k.vf*k.vf,k.vi*k.vi-2*k.g*k.dy,k.vi*k.vi],s:{vf:(k,N)=>{const d=k.vi*k.vi-2*k.g*k.dy;return d<-1e-9*k.vi*k.vi?{v:[],no:slow}:{f:'√(v_i² − 2gΔy)',n:`√(${N('vi')}² − 2 × ${N('g')} × ${N('dy')})`,v:[sqr0(d,k.vi*k.vi)]}},vi:(k,N)=>{const d=k.vf*k.vf+2*k.g*k.dy;return d<-1e-9*k.vf*k.vf?{v:[],no:{en:'The end speed is too small for this fall.',ar:'السرعة عند النهاية أصغر من الممكن لهذا السقوط.'}}:{f:'√(v_f² + 2gΔy)',n:`√(${N('vf')}² + 2 × ${N('g')} × ${N('dy')})`,v:[sqr0(d,k.vf*k.vf)]}},
   dy:(k,N)=>k.g?{f:'(v_i² − v_f²) ÷ (2g)',n:`(${N('vi')}² − ${N('vf')}²) ÷ (2 × ${N('g')})`,v:[(k.vi*k.vi-k.vf*k.vf)/(2*k.g)]}:null,g:(k,N)=>k.dy?{f:'(v_i² − v_f²) ÷ (2Δy)',n:`(${N('vi')}² − ${N('vf')}²) ÷ (2 × ${N('dy')})`,v:[(k.vi*k.vi-k.vf*k.vf)/(2*k.dy)]}:null}})}
 return {vars,eqs,cfg:{how,flat,up,lvl,s},find:lvl||flat?'dx':'t',assume:lvl?[]:[{id:'yf',v:0,if:(k,f)=>k.yi===undefined?f==='yi':k.dy===undefined&&(up||k.yi>0),soft:1,why:{en:'It lands on the ground:',ar:'تسقط على الأرض:'}},{id:'yi',v:0,if:(k,f)=>up&&k.dy===undefined&&(k.yf!==undefined||f==='yf'||f==='ym'),soft:1,why:{en:'It starts from the ground:',ar:'تنطلق من الأرض:'}}],
  ...rules([k=>k.th!==undefined&&k.th>90+EPS,'The angle must be from 0° to 90°.','يجب أن تكون الزاوية بين 0° و 90°.'],GR,TM,[k=>flat&&k.dy>EPS,FALL.en,FALL.ar],[k=>up&&neg(k.viy),'These numbers need a throw downwards. Choose “Thrown downwards at an angle”.','تحتاج هذه الأعداد إلى رمي نحو الأسفل. اختر «ترمى بزاوية إلى أسفل».'],[k=>s<0&&k.viy>EPS,'These numbers need a throw upwards. Choose “Thrown upwards at an angle”.','تحتاج هذه الأعداد إلى رمي نحو الأعلى. اختر «ترمى بزاوية إلى أعلى».'],
   [k=>['vi','vx','vf','dx','H'].some(i=>neg(k[i])),'A speed or a distance would be negative. Check your numbers.','تصبح إحدى السرعات أو المسافات سالبة. راجع الأعداد.'])}}

/* 2 · motion in a circle. ev = any, curve (friction turns a car), top, bottom (a vertical circle), bank (a banked curve or a cone) */
function circSetup(o){const ev=o.ev||'any',cur=ev==='curve',ver=ev==='top'||ev==='bottom',cone=ev==='cone',bank=ev==='bank'||cone,W=cur||ver||bank,q=(t,v,r,s)=>({t,v,r,s}),root=(f,n,fn)=>(k,N)=>{const v=fn(k);return isFinite(v)&&v>=0?{f,n:n.replace(/\{(\w+)\}/g,(m,i)=>N(i)),v:[Math.sqrt(v)]}:null},one=(f,n,fn)=>(k,N)=>{const v=fn(k);return isFinite(v)?{f,n:n.replace(/\{(\w+)\}/g,(m,i)=>N(i)),v:[v]}:null},P4=4*Math.PI**2,Fs=cone?'F_T':bank?'F_N':'F';
 const vars=[V_('r','r','Radius of the circle','نصف قطر الدائرة','len',P0),V_('v','v',ver?(ev==='top'?'Speed at the top':'Speed at the bottom'):'Speed',ver?(ev==='top'?'السرعة عند أعلى نقطة':'السرعة عند أدنى نقطة'):'مقدار السرعة','vel',P0)];
 if(!ver)vars.push(V_('T','T','Period: time for one turn','الزمن الدوري: زمن دورة واحدة','time',P0));vars.push(V_('ac','a_c','Centripetal acceleration','التسارع المركزي','acc',P0),V_('m','m','Mass','الكتلة','mass',P0),V_('Fc','F_c','Centripetal force (net force to the centre)','القوة المركزية (المحصلة نحو المركز)','force',P0));
 if(cur)vars.push(V_('mu','μ_s','Coefficient of static friction','معامل الاحتكاك السكوني','',P0));if(bank)vars.push(V_('th','θ',cone?'Angle of the string from the vertical':'Bank angle of the road',cone?'زاوية الخيط مع الرأسي':'زاوية ميل الطريق','ang',P0),V_('F',Fs,cone?'Tension in the string':'Normal force of the road',cone?'قوة الشد في الخيط':'القوة العمودية من الطريق','force',P0));if(ver)vars.push(V_('F','F','Force of the string, seat or track','قوة الخيط أو المقعد أو المسار','force'));if(W)vars.push(vG());
 if(cone)vars.push(V_('L','L','Length of the string','طول الخيط','len',P0));if(W)vars.push(V_('Fg','F_g','Weight','الوزن','force',PM));
 if(!ver)vars.push(V_('f','f','Frequency: turns in 1 s','التردد: عدد الدورات في 1 s','freq',PM),V_('w','ω','Angular speed','السرعة الزاوية','angv',PM),V_('n','N','Number of turns','عدد الدورات','',PM),V_('dt','Δt','Total time','الزمن الكلي','time',PM),V_('s','d','Distance travelled along the circle','المسافة المقطوعة على الدائرة','len',PM));
 const eqs=[];if(!ver)eqs.push(q('v = 2πr ÷ T',['v','r','T'],k=>[k.v*k.T,2*Math.PI*k.r],{v:one('2πr ÷ T','2π × {r} ÷ {T}',k=>2*Math.PI*k.r/k.T),r:one('vT ÷ (2π)','{v} × {T} ÷ (2π)',k=>k.v*k.T/2/Math.PI),T:one('2πr ÷ v','2π × {r} ÷ {v}',k=>2*Math.PI*k.r/k.v)}));
 eqs.push(q('a_c = v² ÷ r',['ac','v','r'],k=>[k.ac*k.r,k.v*k.v],{ac:one('v² ÷ r','{v}² ÷ {r}',k=>k.v*k.v/k.r),v:root('√(a_c r)','√({ac} × {r})',k=>k.ac*k.r),r:one('v² ÷ a_c','{v}² ÷ {ac}',k=>k.v*k.v/k.ac)}));
 if(!ver)eqs.push(q('a_c = 4π²r ÷ T²',['ac','r','T'],k=>[k.ac*k.T*k.T,P4*k.r],{ac:one('4π²r ÷ T²','4π² × {r} ÷ {T}²',k=>P4*k.r/k.T**2),r:one('a_c T² ÷ (4π²)','{ac} × {T}² ÷ (4π²)',k=>k.ac*k.T**2/P4),T:root('√(4π²r ÷ a_c)','√(4π² × {r} ÷ {ac})',k=>P4*k.r/k.ac)}));
 eqs.push(prod('Fc','F_c','m','m','ac','a_c',null,' '),q('F_c = mv² ÷ r',['Fc','m','v','r'],k=>[k.Fc*k.r,k.m*k.v*k.v],{Fc:one('mv² ÷ r','{m} × {v}² ÷ {r}',k=>k.m*k.v*k.v/k.r),m:one('F_c r ÷ v²','{Fc} × {r} ÷ {v}²',k=>k.Fc*k.r/k.v**2),v:root('√(F_c r ÷ m)','√({Fc} × {r} ÷ {m})',k=>k.Fc*k.r/k.m),r:one('mv² ÷ F_c','{m} × {v}² ÷ {Fc}',k=>k.m*k.v*k.v/k.Fc)}));
 if(!ver)eqs.push(q('T = 1 ÷ f',['T','f'],k=>[k.T*k.f,1],{T:one('1 ÷ f','1 ÷ {f}',k=>1/k.f),f:one('1 ÷ T','1 ÷ {T}',k=>1/k.T)}),q('T = Δt ÷ N',['T','dt','n'],k=>[k.T*k.n,k.dt],{T:one('Δt ÷ N','{dt} ÷ {n}',k=>k.dt/k.n),dt:one('N T','{n} × {T}',k=>k.n*k.T),n:one('Δt ÷ T','{dt} ÷ {T}',k=>k.dt/k.T)}),q('ω = 2π ÷ T',['w','T'],k=>[k.w*k.T,2*Math.PI],{w:one('2π ÷ T','2π ÷ {T}',k=>2*Math.PI/k.T),T:one('2π ÷ ω','2π ÷ {w}',k=>2*Math.PI/k.w)}),prod('v','v','w','ω','r','r',null,' '),q('d = v Δt',['s','v','dt'],k=>[k.s,k.v*k.dt],{s:one('v Δt','{v} × {dt}',k=>k.v*k.dt),v:one('d ÷ Δt','{s} ÷ {dt}',k=>k.s/k.dt),dt:one('d ÷ v','{s} ÷ {v}',k=>k.s/k.v)}),q('d = 2πr N',['s','r','n'],k=>[k.s,2*Math.PI*k.r*k.n],{s:one('2πr N','2π × {r} × {n}',k=>2*Math.PI*k.r*k.n),r:one('d ÷ (2πN)','{s} ÷ (2π × {n})',k=>k.s/(2*Math.PI*k.n)),n:one('d ÷ (2πr)','{s} ÷ (2π × {r})',k=>k.s/(2*Math.PI*k.r))}));
 if(W)eqs.push(prod('Fg','F_g','m','m','g','g'));
 if(cur)eqs.push(prod('ac','a_c','mu','μ_s','g','g',null,' '),prod('Fc','F_c','mu','μ_s','Fg','F_g',null,' '));
 if(ev==='top')eqs.push(sum('Fc','F_c',[['F',1,'F'],['Fg',1,'F_g']]),lin('F = m(a_c − g)',['F','m','ac','g'],k=>[k.F,k.m*(k.ac-k.g),k.m*k.g],{F:['m(a_c − g)','{m} × ({ac} − {g})',k=>k.m*(k.ac-k.g)],m:['F ÷ (a_c − g)','{F} ÷ ({ac} − {g})',k=>k.F/(k.ac-k.g)],ac:['F ÷ m + g','{F} ÷ {m} + {g}',k=>k.F/k.m+k.g],g:['a_c − F ÷ m','{ac} − {F} ÷ {m}',k=>k.ac-k.F/k.m]}));
 if(ev==='bottom')eqs.push(sum('Fc','F_c',[['F',1,'F'],['Fg',-1,'F_g']]),lin('F = m(a_c + g)',['F','m','ac','g'],k=>[k.F,k.m*(k.ac+k.g)],{F:['m(a_c + g)','{m} × ({ac} + {g})',k=>k.m*(k.ac+k.g)],m:['F ÷ (a_c + g)','{F} ÷ ({ac} + {g})',k=>k.F/(k.ac+k.g)],ac:['F ÷ m − g','{F} ÷ {m} − {g}',k=>k.F/k.m-k.g],g:['F ÷ m − a_c','{F} ÷ {m} − {ac}',k=>k.F/k.m-k.ac]}));
 if(bank)eqs.push({t:'tan θ = a_c ÷ g',v:['th','ac','g'],r:k=>[k.g*sn(k.th),k.ac*cs(k.th)],s:{th:one('tan⁻¹(a_c ÷ g)','tan⁻¹({ac} ÷ {g})',k=>atn(k.ac/k.g)),ac:(k,N)=>cs(k.th)?{f:'g tan θ',n:`${N('g')} × tan ${N('th')}°`,v:[k.g*tn(k.th)]}:null,g:(k,N)=>sn(k.th)?{f:'a_c ÷ tan θ',n:`${N('ac')} ÷ tan ${N('th')}°`,v:[k.ac/tn(k.th)]}:null}},...comp(1,'F',Fs,'th','θ','Fg','F_g','Fc','F_c'));
 if(cone)eqs.push(...comp(1,'L','L','th','θ','h_','h','r','r').slice(1,2),
   q('cos θ = gT² ÷ (4π²L)',['th','g','T','L'],k=>[cs(k.th)*P4*k.L,k.g*k.T**2],{th:(k,N)=>{const a=inv('acos',k.g*k.T**2/(P4*k.L));return a===null?{v:[],no:{en:'The string is too short for this period: it would hang straight down.',ar:'الخيط أقصر من اللازم لهذا الزمن الدوري، فيبقى رأسيًا.'}}:{f:'cos⁻¹(gT² ÷ (4π²L))',n:`cos⁻¹(${N('g')} × ${N('T')}² ÷ (4π² × ${N('L')}))`,v:[a]}},T:root('2π√(L cos θ ÷ g)','2π × √({L} × cos {th}° ÷ {g})',k=>P4*k.L*cs(k.th)/k.g),L:one('gT² ÷ (4π² cos θ)','{g} × {T}² ÷ (4π² × cos {th}°)',k=>k.g*k.T**2/(P4*cs(k.th))),g:one('4π²L cos θ ÷ T²','4π² × {L} × cos {th}° ÷ {T}²',k=>P4*k.L*cs(k.th)/k.T**2)}),
   {late:1,t:'v² = gL sin² θ ÷ cos θ',v:['v','g','L','th'],r:k=>[k.v**2*cs(k.th),k.g*k.L*sn(k.th)**2],s:{th:(k,N)=>{const p=k.v**2/(k.g*k.L);return isFinite(p)?{eq:1,f:'cos² θ + (v² ÷ (gL)) cos θ − 1 = 0',n:`cos² θ + (${N('v')}² ÷ (${N('g')} × ${N('L')})) cos θ − 1 = 0`,v:[Math.acos((-p+Math.sqrt(p*p+4))/2)*180/Math.PI]}:null}}});
 if(bank)eqs.forEach(e=>{if(e.t==='cos θ = gT² ÷ (4π²L)')e.late=1});
 return {vars,eqs,cfg:{ev,cur,ver,bank,cone,W},find:cur?'v':ver?'F':bank?'th':'ac',...rules([k=>['r','T','m'].some(i=>k[i]!==undefined&&!(k[i]>0)),'The radius, the period and the mass must be bigger than 0.','يجب أن يكون نصف القطر والزمن الدوري والكتلة أكبر من 0.'],GR,[k=>neg(k.ac)||neg(k.Fc),'The force to the centre would be negative. Check your numbers.','تصبح القوة نحو المركز سالبة. راجع الأعداد.'],
  [k=>ev==='top'&&neg(k.F),'This is too slow: it falls before it gets to the top. A string or a track cannot pull it up here.','السرعة أصغر من اللازم: يسقط الجسم قبل أن يصل إلى أعلى نقطة. لا يستطيع الخيط أو المسار أن يرفعه هنا.'],[k=>bank&&k.th!==undefined&&k.th>=90-1e-9,'The angle must be smaller than 90°.','يجب أن تكون الزاوية أصغر من 90°.'])}}

/* 3 · relative velocity: A (object seen from the vehicle) + B (vehicle seen from the ground) = R (object seen from the ground) */
function relSetup(){const K=SolvePhys.vectors({n:'2',q:'v'}),n={A:['Speed of the object, seen from the vehicle','سرعة الجسم بالنسبة إلى المركبة'],thA:['Direction of A','اتجاه A'],B:['Speed of the vehicle, seen from the ground','سرعة المركبة بالنسبة إلى الأرض'],R:['Speed of the object, seen from the ground','سرعة الجسم بالنسبة إلى الأرض']};K.vars.forEach(v=>{if(n[v.id])v.n={en:n[v.id][0],ar:n[v.id][1]}});return K}

/* 4 · a boat in a river, a plane in the wind. aim = across, up (lands straight opposite), ang, with, against */
function rivSetup(o){const aim=o.aim||'across',line=aim==='with'||aim==='against',ac=aim==='across',opp=aim==='up',ang=aim==='ang',S=ang?'l':'vw';
 const vars=[V_('vb','v_b','Speed of the boat in still water','سرعة القارب في الماء الساكن','vel',P0),V_('vw','v_w','Speed of the water','سرعة الماء','vel',P0)];if(opp||ang)vars.push(V_('th','θ','Angle upstream, from straight across','الزاوية عكس التيار من الاتجاه العمودي على الضفة','ang',P0));
 vars.push(V_('v','v','Speed seen from the bank','السرعة بالنسبة إلى الضفة','vel',P0));if(!line)vars.push(V_('W','w','Width of the river','عرض النهر','len',P0));vars.push(V_('t','t',line?'Time of the trip':'Time to cross',line?'زمن الرحلة':'زمن العبور','time',P0));
 if(line)vars.push(V_('d','d','Distance along the bank','المسافة على امتداد الضفة','len',P0));else if(!opp)vars.push(V_('d','d','Distance carried downstream','مسافة الانجراف مع التيار','len',ang?{}:P0),V_('ph','φ','Angle of the path, from straight across (downstream is +)','زاوية المسار من الاتجاه العمودي على الضفة (مع التيار +)','ang',ang?{}:P0),V_('s','s','Length of the path','طول المسار','len',PM));
 if(ang)vars.push(V_('u','v_across','Part of the velocity across the river','مركبة السرعة العمودية على الضفة','vel',PM),V_('l','v_along','Part of the velocity along the bank (downstream is +)','مركبة السرعة على امتداد الضفة (مع التيار +)','vel',MORE));
 const FIT={en:'These speeds and this angle do not fit together.',ar:'هذه السرعات لا تتفق مع هذه الزاوية.'},eqs=[],P=(a,as,b,bs)=>prod(a,as,b,bs,'t','t',null,' ');
 if(line){const g=aim==='with'?1:-1;eqs.push(sum('v','v',[['vb',1,'v_b'],['vw',g,'v_w']]),P('d','d','v','v'))}
 else if(ac)eqs.push(P('W','w','vb','v_b'),P('d','d','vw','v_w'),...comp(1,'v','v','ph','φ','vb','v_b','vw','v_w'),...comp(1,'s','s','ph','φ','W','w','d','d'),P('s','s','v','v'));
 else if(opp)eqs.push(...comp(1,'vb','v_b','th','θ','v','v','vw','v_w'),P('W','w','v','v'));
 else eqs.push(prodcos(),lin('v_along = v_w − v_b sin θ',['l','vw','vb','th'],k=>[k.l,k.vw-k.vb*sn(k.th),k.vw],{l:['v_w − v_b sin θ','{vw} − {vb} × sin {th}°',k=>k.vw-k.vb*sn(k.th)],vw:['v_along + v_b sin θ','{l} + {vb} × sin {th}°',k=>k.l+k.vb*sn(k.th)],vb:['(v_w − v_along) ÷ sin θ','({vw} − {l}) ÷ sin {th}°',k=>(k.vw-k.l)/sn(k.th)]}),P('W','w','u','v_across'),P('d','d','l','v_along'),...comp(1,'v','v','ph','φ','u','v_across','l','v_along',true),...comp(1,'s','s','ph','φ','W','w','d','d',true),P('s','s','v','v'),
  {t:'v² = v_b² + v_w² − 2v_b v_w sin θ',late:1,v:['v','vb','vw','th'],r:k=>[k.v*k.v,k.vb*k.vb+k.vw*k.vw-2*k.vb*k.vw*sn(k.th),k.vb*k.vb+k.vw*k.vw],s:Object.assign({v:(k,N)=>({f:'√(v_b² + v_w² − 2v_b v_w sin θ)',n:`√(${N('vb')}² + ${N('vw')}² − 2 × ${N('vb')} × ${N('vw')} × sin ${N('th')}°)`,v:[Math.sqrt(Math.max(0,k.vb*k.vb+k.vw*k.vw-2*k.vb*k.vw*sn(k.th)))]}),
    th:(k,N)=>{if(!k.vb||!k.vw)return null;const a=inv('asin',(k.vb*k.vb+k.vw*k.vw-k.v*k.v)/(2*k.vb*k.vw));return a===null||a<-EPS?{v:[],no:FIT}:{f:'sin⁻¹((v_b² + v_w² − v²) ÷ (2v_b v_w))',n:`sin⁻¹((${N('vb')}² + ${N('vw')}² − ${N('v')}²) ÷ (2 × ${N('vb')} × ${N('vw')}))`,v:[a]}}},
    Object.fromEntries([['vb','vw','v_b','v_w'],['vw','vb','v_w','v_b']].map(([a,b,as,bs])=>[a,(k,N)=>{const d=k.v*k.v-(k[b]*cs(k.th))**2;if(d<-1e-9*k.v*k.v)return {v:[],no:FIT};const q=sqr0(d,k.v*k.v),v=[k[b]*sn(k.th)+q,k[b]*sn(k.th)-q].filter(z=>z>-EPS);return v.length?{f:`${bs} sin θ ± √(v² − (${bs} cos θ)²)`,n:`${N(b)} × sin ${N('th')}° ± √(${N('v')}² − (${N(b)} × cos ${N('th')}°)²)`,v}:{v:[],no:FIT}}])))},
  {t:'v_b sin(θ + φ) = v_w cos φ',late:1,v:['vb','th','ph','vw'],r:k=>[k.vb*sn(k.th+k.ph),k.vw*cs(k.ph),k.vb],s:{vb:(k,N)=>{const v=k.vw*cs(k.ph)/sn(k.th+k.ph);return isFinite(v)?v<0?{v:[],no:FIT}:{f:'v_w cos φ ÷ sin(θ + φ)',n:`${N('vw')} × cos ${N('ph')}° ÷ sin(${N('th')}° + ${N('ph')}°)`,v:[v]}:null},vw:(k,N)=>cs(k.ph)?{f:'v_b sin(θ + φ) ÷ cos φ',n:`${N('vb')} × sin(${N('th')}° + ${N('ph')}°) ÷ cos ${N('ph')}°`,v:[k.vb*sn(k.th+k.ph)/cs(k.ph)]}:null,
    th:(k,N)=>{if(!k.vb)return null;const a=inv('asin',k.vw*cs(k.ph)/k.vb);if(a===null)return {v:[],no:FIT};const v=[a-k.ph,180-a-k.ph].filter(z=>z>-EPS&&z<90);return v.length?{f:'sin⁻¹(v_w cos φ ÷ v_b) − φ',n:`sin⁻¹(${N('vw')} × cos ${N('ph')}° ÷ ${N('vb')}) − ${N('ph')}°`,v}:{v:[],no:FIT}}}},
  {t:'tan θ = (v_w − v_along) ÷ v_across',late:1,v:['th','vw','l','u'],r:k=>[k.u*sn(k.th),(k.vw-k.l)*cs(k.th)],s:{th:(k,N)=>k.u?{f:'tan⁻¹((v_w − v_along) ÷ v_across)',n:`tan⁻¹((${N('vw')} − ${N('l')}) ÷ ${N('u')})`,v:[atn((k.vw-k.l)/k.u)]}:null}});
 if(ang)eqs.find(e=>/^v_along/.test(e.t)).s.th=(k,N)=>{if(!k.vb)return null;const a=inv('asin',(k.vw-k.l)/k.vb);return a===null?{v:[],no:{en:'The boat is too slow for this.',ar:'القارب أبطأ من أن يفعل ذلك.'}}:{f:'sin⁻¹((v_w − v_along) ÷ v_b)',n:`sin⁻¹((${N('vw')} − ${N('l')}) ÷ ${N('vb')})`,v:[a]}};
 function prodcos(){return comp(1,'vb','v_b','th','θ','u','v_across','zz','zz')[0]}
 return {vars,eqs,cfg:{aim,line,ac,opp,ang},early:true,find:line?'v':opp?'th':ac?'v':'d',...rules([k=>aim==='against'&&(neg(k.v)||k.vw>k.vb),'The water is faster than the boat, so the boat moves backwards.','الماء أسرع من القارب، لذلك يتحرك القارب إلى الخلف.'],TM,[k=>opp&&k.vb!==undefined&&k.vw!==undefined&&k.vb<=k.vw,'The boat must be faster than the water to land straight opposite.','يجب أن يكون القارب أسرع من الماء ليصل إلى النقطة المقابلة تمامًا.'],[k=>ang&&(neg(k.th)||k.th>90),'The boat would aim downstream here. Check your numbers.','يتجه القارب هنا مع التيار. راجع الأعداد.'],[k=>['vb','vw','v','W','s','u'].some(i=>neg(k[i])),'A speed or a distance would be negative. Check your numbers.','تصبح إحدى السرعات أو المسافات سالبة. راجع الأعداد.'])}}
const EXK=[
 {id:'proj',name:{en:'A thrown ball (projectile)',ar:'كرة مرمية (مقذوف)'},find:'dx',setup:projSetup,vars:[],eqs:[],moreName:{en:'Velocity parts, highest point, end speed',ar:'مركبات السرعة وأعلى نقطة والسرعة عند النهاية'},
  hint:{en:'Air is ignored. At the highest point v_fy = 0.',ar:'نهمل مقاومة الهواء. عند أعلى نقطة v_fy = 0.'},drop:{en:'The other answer is before the launch.',ar:'الجواب الآخر يقع قبل الإطلاق.'},
  opts:[{id:'how',name:{en:'How it is thrown',ar:'طريقة الرمي'},list:[['up',{en:'Upwards at an angle',ar:'ترمى بزاوية إلى أعلى'}],['flat',{en:'Horizontally (off a table or a cliff)',ar:'ترمى أفقيًا (من طاولة أو جرف)'}],['down',{en:'Downwards at an angle',ar:'ترمى بزاوية إلى أسفل'}]]},
   {id:'to',if:o=>(o.how||'up')==='up',name:{en:'Where it ends',ar:'أين تنتهي الحركة'},list:[['level',{en:'It lands at the launch height',ar:'تسقط عند ارتفاع الإطلاق نفسه'}],['any',{en:'Higher, lower, or at any moment',ar:'أعلى أو أدنى أو عند أي لحظة'}]]}],
  trivial:k=>Math.abs(k.t)<EPS,order:k=>k.t,
  note:(S,L,f,K,g)=>{const A=L==='ar',c=K.cfg,k=S[S.length-1].k,o=[];
   if(S.length>1&&S.every(s=>s.k.th!==undefined)&&Math.abs(S[0].k.th-k.th)>1e-6)o.push(A?`زاويتان تصيبان الهدف نفسه: ${S.map(s=>xN(s.k.th)+'°').join(' و ')}. الزاوية الأكبر ترفع الكرة أعلى وتستغرق زمنًا أطول.`:`Two angles hit the same point: ${S.map(s=>xN(s.k.th)+'°').join(' and ')}. The bigger angle goes higher and takes longer.`);
   else if(S.length>1)o.push(A?`تمر الكرة بهذا الارتفاع مرتين: عند t = ${xN(S[0].k.t)} s صاعدة وعند t = ${xN(k.t)} s هابطة. إذا كانت تسقط هناك فخذ الزمن الثاني.`:`The ball passes this height twice: at t = ${xN(S[0].k.t)} s going up and at t = ${xN(k.t)} s coming down. If it lands there, take the second time.`);
   if(c.flat&&(f==='t'||f==='yi'||f==='dy'||f==='vfy'))o.push(A?'لا تغيّر السرعة الأفقية زمن السقوط.':'The horizontal speed does not change the fall time.');
   if(c.lvl&&f==='th'&&S.length===1&&Math.abs(k.th-45)<1e-6)o.push(A?'تعطي الزاوية 45° أكبر مدى.':'45° gives the longest range.');
   if(f==='thf'&&neg(k.thf))o.push(A?'الزاوية سالبة: ما زالت الكرة صاعدة.':'The angle is negative: the ball is still going up.');return o},
  eg:[{story:{en:'A ball is kicked at 20 m/s, 35° above the ground. How far away does it land?',ar:'تُركل كرة بسرعة 20 m/s بزاوية 35° فوق الأرض. على أي بعد تسقط؟'},v:{vi:'20 m/s',th:'35°',g:'9.8 m/s²'},find:'dx'},
   {story:{en:'A plate slides off a 1.05 m high counter at 0.74 m/s. How far from the counter does it land?',ar:'ينزلق طبق عن طاولة ارتفاعها 1.05 m بسرعة 0.74 m/s. على أي بعد من الطاولة يسقط؟'},o:{how:'flat'},v:{vi:'0.74 m/s',yi:'1.05 m',yf:'0 m',g:'9.8 m/s²'},find:'dx'},
   {story:{en:'You throw a ball at 15 m/s, 40° upwards, from a balcony 12 m high. When does it hit the ground?',ar:'ترمي كرة بسرعة 15 m/s بزاوية 40° إلى أعلى من شرفة ارتفاعها 12 m. متى تصطدم بالأرض؟'},o:{to:'any'},v:{vi:'15 m/s',th:'40°',yi:'12 m',yf:'0 m',g:'9.8 m/s²'},find:'t'},
   {story:{en:'Water leaves a hose at 25 m/s. The fire is 40 m away at the same height. Which angles work?',ar:'يخرج الماء من خرطوم بسرعة 25 m/s. النار على بعد 40 m عند الارتفاع نفسه. ما الزوايا المناسبة؟'},v:{vi:'25 m/s',dx:'40 m',g:'9.8 m/s²'},find:'th'},
   {story:{en:'A ball leaves the foot at 22 m/s and 30° from the ground. The goal is 30 m away and 2.44 m high. How high is the ball there?',ar:'تنطلق كرة من الأرض بسرعة 22 m/s وزاوية 30°. المرمى على بعد 30 m وارتفاعه 2.44 m. ما ارتفاع الكرة هناك؟'},o:{to:'any'},v:{vi:'22 m/s',th:'30°',dx:'30 m',yi:'0 m',g:'9.8 m/s²'},find:'yf'},
   {story:{en:'A player shoots at 50° from 2 m high. The ring is 3.05 m high and 6 m away. How fast must the ball leave the hand?',ar:'يرمي لاعب الكرة بزاوية 50° من ارتفاع 2 m. الحلقة على ارتفاع 3.05 m وعلى بعد 6 m. ما السرعة اللازمة للكرة؟'},o:{to:'any'},v:{th:'50°',yi:'2 m',yf:'3.05 m',dx:'6 m',g:'9.8 m/s²'},find:'vi'},
   {story:{en:'A stone is thrown at 10 m/s, 25° downwards, from a 30 m bridge. How fast is it when it hits the water?',ar:'يُرمى حجر بسرعة 10 m/s بزاوية 25° إلى أسفل من جسر ارتفاعه 30 m. ما سرعته عندما يصطدم بالماء؟'},o:{how:'down'},v:{vi:'10 m/s',th:'25°',yi:'30 m',yf:'0 m',g:'9.8 m/s²'},find:'vf'}]},
 {id:'circ',name:{en:'Motion in a circle',ar:'الحركة في دائرة'},find:'ac',setup:circSetup,vars:[],eqs:[],moreName:{en:'Frequency, turns and other quantities',ar:'التردد وعدد الدورات وكميات أخرى'},
  hint:{en:'If you know the diameter, type half of it as r.',ar:'إذا كنت تعرف القطر فاكتب نصفه في r.'},
  opts:[{id:'ev',name:{en:'What moves',ar:'ما الذي يتحرك'},list:[['any',{en:'Any object at constant speed',ar:'أي جسم بسرعة ثابتة المقدار'}],['curve',{en:'A car on a flat curve, just before it slips',ar:'سيارة على منعطف أفقي قبل أن تنزلق مباشرة'}],['bank',{en:'A car on a banked curve, no friction',ar:'سيارة على منعطف مائل دون احتكاك'}],['cone',{en:'A ball on a string that makes a cone',ar:'كرة بخيط ترسم مخروطًا'}],['top',{en:'The top of a vertical circle',ar:'أعلى نقطة في دائرة رأسية'}],['bottom',{en:'The bottom of a vertical circle',ar:'أدنى نقطة في دائرة رأسية'}]]}],
  note:(S,L,f,K)=>{const A=L==='ar',c=K.cfg,k=S[0].k,o=[];if(c.cur){o.push(A?'هذه أكبر سرعة: يحتاج المنعطف إلى أكبر احتكاك سكوني.':'This is the limit: the curve needs the biggest static friction.');if(f==='v'||f==='r'||f==='mu')o.push(A?'لا تغيّر الكتلة الجواب.':'The mass does not change the answer.')}
   if(c.bank&&f==='th')o.push(A?'لا تغيّر الكتلة الزاوية.':'The mass does not change the angle.');if(c.ev==='top'&&k.r!==undefined&&k.g!==undefined)o.push(A?`أصغر سرعة ممكنة عند أعلى نقطة هي √(gr) = ${xN(Math.sqrt(k.g*k.r))} m/s.`:`The smallest possible speed at the top is √(gr) = ${xN(Math.sqrt(k.g*k.r))} m/s.`);
   if(!c.W&&(f==='Fc'||f==='ac'))o.push(A?'تتجه دائمًا نحو مركز الدائرة.':'It always points to the centre of the circle.');return o},
  eg:[{story:{en:'A 13 g stopper on a string moves in a circle of radius 0.93 m. One turn takes 1.18 s. Find the force of the string.',ar:'تتحرك سدادة كتلتها 13 g مربوطة بخيط في دائرة نصف قطرها 0.93 m. تستغرق الدورة 1.18 s. أوجد قوة الخيط.'},v:{m:'13 g',r:'0.93 m',T:'1.18 s'},find:'Fc'},
   {story:{en:'A car takes a flat curve of radius 45 m. μ_s is 0.80. What is the biggest safe speed?',ar:'تسير سيارة على منعطف أفقي نصف قطره 45 m. μ_s يساوي 0.80. ما أكبر سرعة آمنة؟'},o:{ev:'curve'},v:{r:'45 m',mu:'0.80',g:'9.8 m/s²'},find:'v'},
   {story:{en:'A ride makes 12 turns in 1 min. You sit 4 m from the centre. Find your acceleration.',ar:'تدور لعبة 12 دورة في 1 min. تجلس على بعد 4 m من المركز. أوجد تسارعك.'},v:{r:'4 m',n:'12',dt:'1 min'},find:'ac'},
   {story:{en:'A road curve has a radius of 80 m. Which bank angle lets a car turn at 60 km/h without friction?',ar:'نصف قطر منعطف 80 m. ما زاوية الميل التي تسمح لسيارة بالانعطاف بسرعة 60 km/h دون احتكاك؟'},o:{ev:'bank'},v:{r:'80 m',v:'60 km/h',g:'9.8 m/s²'},find:'th'},
   {story:{en:'A ball on a 1.2 m string moves in a level circle. The string makes 25° with the vertical. Find the time for one turn.',ar:'كرة مربوطة بخيط طوله 1.2 m تتحرك في دائرة أفقية. يصنع الخيط زاوية 25° مع الرأسي. أوجد زمن دورة واحدة.'},o:{ev:'cone'},v:{L:'1.2 m',th:'25°',g:'9.8 m/s²'},find:'T'},
   {story:{en:'You swing a 2 kg bucket in a vertical circle of radius 0.9 m. It moves at 4 m/s at the top. Find the pull of your hand.',ar:'تدير دلوًا كتلته 2 kg في دائرة رأسية نصف قطرها 0.9 m. سرعته عند أعلى نقطة 4 m/s. أوجد قوة سحب يدك.'},o:{ev:'top'},v:{m:'2 kg',r:'0.9 m',v:'4 m/s',g:'9.8 m/s²'},find:'F'},
   {story:{en:'A 60 kg student sits in a ride at the bottom of a vertical circle of radius 10 m, at 12 m/s. How hard does the seat push?',ar:'يجلس طالب كتلته 60 kg في لعبة عند أدنى نقطة من دائرة رأسية نصف قطرها 10 m بسرعة 12 m/s. ما قوة دفع المقعد؟'},o:{ev:'bottom'},v:{m:'60 kg',r:'10 m',v:'12 m/s',g:'9.8 m/s²'},find:'F'}]},
 {id:'rel',name:{en:'Relative velocity',ar:'السرعة النسبية'},find:'R',setup:relSetup,vars:[],eqs:[],moreName:{en:'Components x and y',ar:'المركبتان x و y'},
  hint:{en:'A + B = R. Type a direction such as “east”, “back”, “30 N of E” or 30°.',ar:'A + B = R. اكتب اتجاهًا مثل «شرق» أو «خلف» أو «30 شمال الشرق» أو 30°.'},
  note:(S,L,f,K)=>{const o=[],A=L==='ar',say=(id,s)=>{if(S[0].k[id]!==undefined&&(S[0].k[id.slice(2)]===undefined||S[0].k[id.slice(2)]>1e-12))S.forEach(q=>o.push((A?'اتجاه ':'Direction of ')+s+': '+compassText(q.k[id],L)+'.'))};if(/^th/.test(f))say(f,f.slice(2));else if(/^[ABR]$/.test(f))say('th'+f,f);else say('thR','R');return o.filter((x,i)=>o.indexOf(x)===i)},
  eg:[{story:{en:'A marble rolls north at 0.75 m/s on a ferry. The ferry moves east at 4.0 m/s. How fast is the marble, seen from the water?',ar:'تتدحرج كرة زجاجية شمالًا بسرعة 0.75 m/s على عبّارة. تتحرك العبّارة شرقًا بسرعة 4.0 m/s. ما سرعة الكرة بالنسبة إلى الماء؟'},v:{A:'0.75 m/s',thA:'north',B:'4.0 m/s',thB:'east'},find:'R'},
   {story:{en:'A bus moves east at 8 m/s. You walk to the back at 1 m/s. How fast do you move, seen from the road?',ar:'تتحرك حافلة شرقًا بسرعة 8 m/s. تمشي نحو الخلف بسرعة 1 m/s. ما سرعتك بالنسبة إلى الطريق؟'},v:{A:'1 m/s',thA:'west',B:'8 m/s',thB:'east'},find:'R'},
   {story:{en:'Car 1 drives north at 60 km/h. Car 2 drives east at 80 km/h. How fast does car 1 move, seen from car 2?',ar:'تسير السيارة 1 شمالًا بسرعة 60 km/h والسيارة 2 شرقًا بسرعة 80 km/h. ما سرعة السيارة 1 بالنسبة إلى السيارة 2؟'},v:{R:'60 km/h',thR:'north',B:'80 km/h',thB:'east'},u:'km/h',find:'A'},
   {story:{en:'A plane must fly straight north at 500 km/h over the ground. The wind blows east at 90 km/h. In which direction must it point?',ar:'يجب أن تطير طائرة شمالًا بسرعة 500 km/h بالنسبة إلى الأرض. تهب الرياح شرقًا بسرعة 90 km/h. إلى أي اتجاه يجب أن توجَّه؟'},v:{R:'500 km/h',thR:'north',B:'90 km/h',thB:'east'},find:'thA'}]},
 {id:'river',name:{en:'A boat in a river',ar:'قارب في نهر'},find:'d',setup:rivSetup,vars:[],eqs:[],moreName:{en:'Path and velocity parts',ar:'المسار ومركبات السرعة'},
  hint:{en:'A plane in the wind works the same way: the plane is the boat and the wind is the water.',ar:'الطائرة في الرياح مثلها تمامًا: الطائرة هي القارب والرياح هي الماء.'},
  opts:[{id:'aim',name:{en:'Where the boat points',ar:'اتجاه مقدمة القارب'},list:[['across',{en:'Straight across',ar:'عموديًا على الضفة'}],['up',{en:'Upstream, to land straight opposite',ar:'عكس التيار ليصل إلى النقطة المقابلة تمامًا'}],['ang',{en:'Upstream at any angle',ar:'عكس التيار بأي زاوية'}],['with',{en:'Along the river, with the water',ar:'على امتداد النهر مع التيار'}],['against',{en:'Along the river, against the water',ar:'على امتداد النهر عكس التيار'}]]}],
  note:(S,L,f,K)=>{const A=L==='ar',c=K.cfg,k=S[0].k,o=[];if(c.ac&&f==='t')o.push(A?'لا تغيّر سرعة الماء زمن العبور.':'The speed of the water does not change the crossing time.');if(c.ang&&k.d!==undefined)o.push(Math.abs(k.d)<1e-9?(A?'يصل القارب إلى النقطة المقابلة تمامًا.':'It lands straight opposite.'):k.d<0?(A?'يصل القارب إلى نقطة عكس التيار.':'It lands upstream.'):(A?'يصل القارب إلى نقطة مع التيار.':'It lands downstream.'));return o},
  eg:[{story:{en:'A river is 40 m wide and flows at 3.0 m/s. A boat points straight across at 4.0 m/s. How far downstream does it land?',ar:'عرض نهر 40 m ويجري بسرعة 3.0 m/s. يتجه قارب عموديًا على الضفة بسرعة 4.0 m/s. كم ينجرف مع التيار؟'},v:{vb:'4.0 m/s',vw:'3.0 m/s',W:'40 m'},find:'d'},
   {story:{en:'A boat moves at 5 m/s in still water. The river flows at 2 m/s and is 60 m wide. At which angle must it point to land straight opposite?',ar:'سرعة قارب 5 m/s في الماء الساكن. يجري النهر بسرعة 2 m/s وعرضه 60 m. بأي زاوية يجب أن يتجه ليصل إلى النقطة المقابلة؟'},o:{aim:'up'},v:{vb:'5 m/s',vw:'2 m/s',W:'60 m'},find:'th'},
   {story:{en:'A swimmer covers 100 m along the bank in 80 s against the water. In still water the swimmer moves at 1.6 m/s. How fast is the water?',ar:'يقطع سبّاح 100 m على امتداد الضفة في 80 s عكس التيار. سرعته في الماء الساكن 1.6 m/s. ما سرعة الماء؟'},o:{aim:'against'},v:{d:'100 m',t:'80 s',vb:'1.6 m/s'},find:'vw'},
   {story:{en:'A boat points 20° upstream at 6 m/s. The river is 90 m wide and flows at 4 m/s. Where does it land?',ar:'يتجه قارب 20° عكس التيار بسرعة 6 m/s. عرض النهر 90 m ويجري بسرعة 4 m/s. أين يصل؟'},o:{aim:'ang'},v:{vb:'6 m/s',th:'20°',vw:'4 m/s',W:'90 m'},find:'d'}]}];

/* THE PICTURE: solve-draw.js draws the same parts in 2D and 3D. Here we only say what is where. The scale fits any numbers. */
const D2=SolveDraw,{plain,ux,uy,has}=D2,small=()=>innerWidth<860,at2=(y,x)=>Math.atan2(y,x)*180/Math.PI;
const fc=(C,q)=>q==='p'?(C.a||'#2F6FD0'):q==='n'?(C.ok||'#1E8A55'):q==='g'?(C.hot||'#D9534F'):q==='f'?(C.brass||'#B8913A'):q==='net'?(C.dark?'#C9A0F0':'#7A3FB0'):q==='m'?C.muted:q==='rock'?(C.dark?'#7a6242':'#b98a56'):q==='road'?(C.dark?'#77828a':'#8d979d'):q==='water'?(C.dark?'#1f5570':'#86b8d1'):q==='grass'?(C.dark?'#47603c':'#9dba86'):q==='ball'?'#E07A2F':q==='car'?'#0A6A88':q&&q[0]==='#'?q:C.ink;
let XF=null,FS=null,N_=0;const mk=(k,o)=>({k,...o}),U=(v,u)=>xN(v)+' '+u,LEN=v=>{const a=Math.abs(v);return a>=5000?xN(v/1e3)+' km':a>=.1||!a?xN(v)+' m':a>=.01?xN(v*100)+' cm':xN(v*1e3)+' mm'};
const lbl=(s,v,u)=>small()||!has(v)?plain(s):plain(s)+' = '+(u==='m'?LEN(v):U(v,u));
/* a thrown ball: one scale for x and y, so angles look right. Very long or very high paths are stretched, and the drawing says so */
function projScene(sols,K){const c=K.cfg,k=sols[sols.length-1].k,g=k.g>0?k.g:9.8,X={g};let vx=c.flat?k.vi:k.vx,vy=c.flat?0:k.viy;const a0=has(k.th)?Math.min(k.th,85):c.s<0?30:45;X.guess=!has(vx)||!has(vy);
 if(!has(vy))vy=has(vx)?c.s*vx*tn(a0):c.s*10*sn(a0);if(!has(vx))vx=c.flat?(has(k.t)&&k.t>0?.6*g*k.t:has(k.dy)&&k.dy<0?.8*Math.sqrt(-k.dy*g/2):5):has(k.th)&&k.th>0?Math.abs(vy)/tn(a0):Math.max(.8*Math.abs(vy),1);
 let T=k.t;if(!has(T)||!(T>0)){if(!has(T))X.guess=true;const d=has(k.dy)?k.dy:c.up?0:c.flat?-.9*vx*vx/g:-Math.max(vy*vy/g,1),q=quad(-.5*g,vy,-d).filter(z=>z>1e-9);T=q.length?q[q.length-1]:has(k.t)?1:2*Math.abs(vy)/g||1}
 const x=t=>vx*t,y=t=>vy*t-.5*g*t*t,ye=y(T),tu=vy/g,top=vy>0?y(Math.min(tu,T)):0,lo=Math.min(0,ye),W=x(T),span=top-lo||1;let gy=!c.lvl&&has(k.yi)?Math.min(-k.yi,lo):lo;X.air=gy<lo-3*Math.max(span,W*.4);if(X.air)gy=lo;
 const w=W||span*.2,h=(top-gy)||w*.1;let z=Math.min((small()?17:25)/w,15/h),zx=z,zy=z;if(z*w<2.4)zx=2.4/w;if(z*h<1.6)zy=1.6/h;X.str=!(zx/zy<1.02&&zy/zx<1.02);const R=.42,px=t=>x(t)*zx,py=t=>y(t)*zy,G0=gy*zy-R,E=px(T),Ey=py(T),sp=t=>Math.hypot(vx,vy-g*t),mx=Math.max(sp(0),sp(T))||1,Lm=5.2;
 const S=[],pts=(f,v,n)=>Array.from({length:n+1},(_,i)=>f(v*i/n));S.push(mk('path',{p:pts(t=>[px(t),py(t)],T,48),c:'m',w:2,a:.6}));
 if(sols.length>1&&has(k.th)&&!X.guess)sols.slice(0,-1).forEach(s=>{const q=s.k,qx=c.flat?q.vi:q.vx,qy=c.flat?0:q.viy;if(has(qx)&&has(qy)&&has(q.t)&&Math.abs(q.th-k.th)>1e-6)S.push(mk('path',{p:pts(t=>[qx*t*zx,(qy*t-.5*g*t*t)*zy],q.t,40),c:'f',w:3,a:.9}))});
 if(!X.air){X.gy=G0;if(-gy*zy>.3)S.push(mk('poly',{p:[[-7,G0],[.35,G0],[.35,-R],[-7,-R]],c:'rock'}))}
 if(!c.lvl&&has(k.yi)&&!X.air&&-gy*zy>1.4&&k.yi>0)S.push(mk('text',{x:-3.4,y:(G0-R)/2,s:lbl('y_i',k.yi,'m')}));
 if(!X.air&&!c.lvl&&has(k.yf)&&k.yf>0&&(ye-gy)*zy>1){S.push(mk('line',{x0:E,y0:G0,x1:E,y1:Ey-R,c:'net',dash:1}),mk('text',{x:E+.5,y:G0+(Ey-G0)*.25,s:lbl('y_f',k.yf,'m'),c:'net',al:'left'}))}
 const D0=(X.air?lo*zy-R:G0)-1.2;S.push(mk('line',{x0:0,y0:D0,x1:E,y1:D0,c:'ink',w:2,on:1}),mk('line',{x0:0,y0:D0-.4,x1:0,y1:D0+.4,c:'ink',w:2,on:1}),mk('line',{x0:E,y0:D0-.4,x1:E,y1:D0+.4,c:'ink',w:2,on:1}),mk('text',{x:E/2,y:D0-(small()?1.7:1.1),s:X.guess&&!has(k.dx)?'Δx':lbl('Δx',k.dx,'m')}));
 if(vy>0&&tu<=T*1.0001&&top*zy>1.2){const a=px(tu);S.push(mk('line',{x0:a,y0:0,x1:a,y1:top*zy-R,c:'g',dash:1}),mk('text',{off:small()&&top*zy<4,x:a+(E>8&&!small()?.4:0),y:top*zy*(small()?.35:.45),s:lbl('H',has(k.H)?k.H:undefined,'m'),c:'g',al:E>8&&!small()?'left':'center'}));if(!c.lvl)S.push(mk('line',{x0:0,y0:0,x1:Math.max(a,3),y1:0,c:'m',dash:1}))}
 if(!c.flat&&has(k.th)&&k.th>0){const v=at2(vy*zy,vx*zx);S.push(mk('line',{x0:0,y0:0,x1:4.6,y1:0,c:'ink',w:1.5}),mk('arc',{x:0,y:0,r:3.2,a0:0,a1:v,c:'ink'}));X.thl=[v,xN(k.th)+'°']}
 const n=10;X.D=t=>{const a=px(t),b=py(t),v=vy-g*t,A=(vX,vY)=>[at2(vY*zy,vX*zx),Math.hypot(vX,vY)/mx*Lm],V=A(vx,v),end=t>=T*.999,o=[],off=Math.abs(v)<.09*sp(t)||vx<.05*sp(t);
  for(let i=0;i<n;i++)o.push(mk('dot',{x:px(T*i/n),y:py(T*i/n),r:.2,c:'ball',off:t<T*i/n}));if(X.thl)o.push(mk('text',{x:4.4*ux(X.thl[0]/2)+(Math.abs(X.thl[0])<14?1.4:.3),y:4.4*uy(X.thl[0]/2),s:X.thl[1],off:t<T*.12}));
  o.push(mk('dot',{x:a,y:b,r:R,c:'ball'}),mk('arrow',{x:a,y:b,d:0,L:vx/mx*Lm,c:'p',s:c.flat?'v_x':'v_x',off:vx<1e-9}),mk('arrow',{x:a,y:b,d:v<0?-90:90,L:Math.max(Math.abs(v)/mx*Lm,0),c:'g',s:'v_y',off:Math.abs(v)/mx*Lm<.5}),mk('arrow',{x:a,y:b,d:V[0],L:V[1],c:'n',s:'v',off}));return o};
 const e=[X.D(T),X.D(0)];X.need=[-3,E+1,D0-1,Math.max(top*zy,0)+1];if(!X.air&&-gy*zy>.3)X.need[0]=-7;
 return Object.assign(X,{S,T,rate:T>=2&&T<=7?1:T/4,at:t=>[px(t),py(t)],boxes:1,vy:t=>vy-g*t,x,y,sp,y0:c.lvl||!has(k.yi)?0:k.yi,known:!X.guess})}

/* a circle. From above: a ball or a car. From the side: a vertical circle, a banked road, a cone */
function circScene(sols,K){const c=K.cfg,k=sols[0].k,X={},S=[],FN=(s,v)=>lbl(s,v,'N'),r=6.6,ease=u=>1-(1-u)**2;
 if(!c.ver&&!c.bank){X.top=true;const P=k.T>0?k.T:4;X.P=k.T>0?k.T:null;X.T=2*P;X.rate=P/4;const a=t=>35+360*t/P;
  if(c.cur)S.push(mk('ring',{x:0,y:0,r,c:'road',wd:2.6}),mk('ring',{x:0,y:0,r,c:'#ffffff',w:2}));else S.push(mk('ring',{x:0,y:0,r,c:'m',w:3}));
  S.push(mk('dot',{x:0,y:0,r:.3,c:'ink'}),mk('line',{x0:0,y0:0,x1:r*ux(-60),y1:r*uy(-60),c:'ink',w:2,dash:1}),mk('text',{x:r*.55*ux(-60)+(small()?-.4:.4),y:r*.55*uy(-60),s:lbl('r',k.r,'m'),al:'left'}));
  X.D=t=>{const A=a(t),x=r*ux(A),y=r*uy(A);return [mk('line',{x0:0,y0:0,x1:x,y1:y,c:'m',w:2,off:c.cur}),c.cur?mk('box',{x,y,d:A+90,w:2.4,h:1.3,c:'car'}):mk('dot',{x,y,r:.6,c:'ball'}),mk('arrow',{x,y,d:A+90,L:4.6,c:'n',s:lbl('v',k.v,'m/s')}),mk('arrow',{x,y,d:A+180,L:3.6,c:'g',s:has(k.Fc)?FN(c.cur?'f_s':'F_c',k.Fc):lbl('a_c',k.ac,'m/s²')})]};X.need=[-r-2,r+2,-r-1.5,r+1.5];X.at=t=>[r*ux(a(t)),r*uy(a(t))];X.boxes=c.cur?1:0;
  if(c.cur)X.F=[{s:'F_N',v:has(k.Fg)?k.Fg:k.g?k.g:1,dir:90,c:'n'},{s:'F_g',v:has(k.Fg)?k.Fg:k.g?k.g:1,dir:-90,c:'g'},{s:'f_s',v:has(k.Fc)?k.Fc:has(k.ac)?k.ac:undefined,dir:180,c:'f'}]}
 else if(c.ver){const up=c.ev==='top',s=up?1:-1,Y=s*r,a0=up?-30:210;X.T=2.2;X.rate=1;const kn=has(k.F),m=has(k.m),f=kn?k.F:has(k.ac)&&has(k.g)?k.ac-s*k.g:undefined,w=has(k.Fg)?k.Fg:has(k.g)?k.g:undefined,rel=!(kn&&has(k.Fg)),mx=Math.max(Math.abs(f||0),w||0)||1,L=v=>has(v)&&Math.abs(v)>1e-9*mx?Math.max(1.1,Math.abs(v)/mx*4.8):0;
  S.push(mk('ring',{x:0,y:0,r,c:'m',w:3}),mk('dot',{x:0,y:0,r:.25,c:'ink'}),mk('line',{x0:0,y0:0,x1:r*ux(205),y1:-s*r*uy(25),c:'ink',dash:1}),mk('text',{x:r*.62*ux(205),y:-s*(r*.62*uy(25)+(small()?1.9:1.1)),s:lbl('r',k.r,'m')}));X.gy=-r-1.2-(up?0:4);
  X.D=t=>{const u=ease(Math.min(1,t/1.5)),A=up?210-120*u:150+120*u,x=r*ux(A),y=r*uy(A),on=t>=1.5,q=up?.75:0;return [mk('line',{x0:0,y0:0,x1:x,y1:y,c:'m',w:3}),mk('dot',{x,y,r:.7,c:'ball'}),mk('arrow',{x,y,d:up?A-90:A+90,L:4.4,c:'n',s:on?lbl('v',k.v,'m/s'):''}),mk('arrow',{x:x-q,y,d:f<0?-s*-90:-s*90,L:L(f),c:'p',s:rel?'F':FN('F',k.F),off:!on||!has(f)}),mk('arrow',{x:x+q,y,d:-90,L:L(w),c:'g',s:rel?'F_g':FN('F_g',k.Fg),off:!on||!has(w)})]};
  X.D0=X.D;X.D=t=>X.D0(t).map(p=>p.k==='arrow'&&p.c==='n'?{...p,s:lbl('v',k.v,'m/s'),off:!(t>=1.5)}:p);X.need=[-r-1,r+1,up?-r-1.5:-r-6,r+1.5];X.boxes=1;X.F=[{s:'F',v:f,dir:f<0?s*90:-s*90,c:'p'},{s:'F_g',v:w,dir:-90,c:'g'}]}
 else{const th=has(k.th)?k.th:25,F=k.F,w=has(k.Fg)?k.Fg:1,f=has(F)&&has(k.Fg)?F:w/Math.max(cs(th),.02),q=has(k.Fc)&&has(k.Fg)?k.Fc:w*tn(Math.min(th,89)),mx=Math.max(f,w),L=v=>Math.max(1.1,v/mx*6.6),rel=!has(k.Fg);X.rel=rel;X.T=c.cone?(k.T>0?2*k.T:8)*1.25:2.4;X.rate=c.cone?X.T/10:1;
  if(c.cone){const l=9.5,R=Math.max(l*sn(th),.4),h=l*cs(th),y0=0,ay=y0+h;X.P=k.T>0?k.T:null;S.push(mk('ring',{x:0,y:y0,r:R,c:'m',w:2,flat:1}),mk('line',{x0:-2,y0:ay,x1:2,y1:ay,c:'m',w:8}),mk('line',{x0:0,y0:ay,x1:0,y1:y0,c:'ink',dash:1}),mk('arc',{x:0,y:ay,r:3,a0:-90,a1:-90+th,c:'ink'}));if(has(k.th))S.push(mk('text',{x:Math.max(4.4*sn(th/2),small()?2:1.2),y:ay-4.4*cs(th/2),s:xN(k.th)+'°'}));S.push(mk('text',{x:-R/2-(R<3?1.5:0),y:y0+(small()?-1.9:-1.2)-R*.25,s:lbl('r',k.r,'m')}));
   X.gy=y0-8.4;X.D=t=>{const u=Math.min(1,t/(X.T*.8)),A=720*u,x=R*ux(A),z=-R*uy(A),on=u>=1,p=on?0:1;return [mk('line',{x0:0,y0:ay,x1:x,y1:y0,z,c:'m',w:3}),mk('dot',{x,y:y0,z,r:.7,c:'ball'}),mk('arrow',{x,y:y0,d:90+th,L:L(f),c:'p',s:rel?'F_T':FN('F_T',F),off:p}),mk('arrow',{x,y:y0,d:-90,L:L(w),c:'g',s:rel?'F_g':FN('F_g',k.Fg),off:p}),mk('arrow',{x,y:y0,d:180,L:L(q),c:'net',s:rel?'F_c':FN('F_c',k.Fc),off:p||t<X.T*.9})]};X.need=[-R-3,R+2.5,y0-7.6,ay+1]}
  else{const w2=13,H=Math.min(w2*tn(Math.min(th,60)),16),A=Math.min(th,60),cx=6.5,cy=cx*tn(A),nx=-uy(A),ny=ux(A);X.gy=0;S.push(mk('poly',{p:[[0,0],[w2,0],[w2,H]],c:'road'}));if(has(k.th)&&A>1)S.push(mk('arc',{x:0,y:0,r:3.2,a0:0,a1:A,c:'ink'}),mk('text',{x:4.6*ux(A/2)+(A<14?1:0),y:4.6*uy(A/2)-(A<14?.5:0)-.1,s:xN(k.th)+'°'}));
   S.push(mk('line',{x0:cx-8,y0:cy+1,x1:cx-3,y1:cy+1,c:'ink',dash:1,off:1}));X.D=t=>[mk('box',{x:cx,y:cy,d:A,w:3.4,h:2.2,c:'car',up:1}),mk('arrow',{x:cx+nx*1.1,y:cy+ny*1.1,d:-90,L:L(w),c:'g',s:rel?'F_g':FN('F_g',k.Fg),off:t<.3}),mk('arrow',{x:cx+nx*1.1,y:cy+ny*1.1,d:90+th,L:L(f),c:'n',s:rel?'F_N':FN('F_N',F),off:t<1}),mk('arrow',{x:cx+nx*1.1,y:cy+ny*1.1,d:180,L:L(q),c:'net',s:rel?'F_c':FN('F_c',k.Fc),off:t<1.8})];X.need=[-1,w2+1,Math.min(-1,cy-6.5),cy+9]}
  X.boxes=1;X.F=[{s:c.cone?'F_T':'F_N',v:f,dir:90+th,c:c.cone?'p':'n'},{s:'F_g',v:w,dir:-90,c:'g'}];X.foot=has(k.Fc)&&!rel?'F_c = '+U(k.Fc,'N'):''}
 return Object.assign(X,{S,k})}

/* the vectors tip to tail: A, then B, and R from the start to the end */
function relScene(sols,K){const k=sols[sols.length-1].k,X={top:true,S:[],T:3.6,rate:1,boxes:1},ok=['A','B','R'].every(q=>has(k[q+'x'])&&has(k[q+'y']));if(!ok){X.S=[mk('text',{x:0,y:0,s:ar(prLang)?'أضف اتجاهات لرسم المتجهات':'Add directions to draw the vectors'})];X.D=()=>[];X.need=[-12,12,-8,8];X.boxes=0;X.T=.01;return X}
 const P=[[0,0],[k.Ax,k.Ay],[k.Rx,k.Ry]],xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),z=Math.min(22/(x1-x0||1e-9),14/(y1-y0||1e-9)),Q=P.map(p=>[(p[0]-(x0+x1)/2)*z,(p[1]-(y0+y1)/2)*z]),wu=K.wu||'m/s',flat=Math.min(x1-x0,y1-y0)<.02*Math.max(x1-x0,y1-y0);
 const V=[['A',0,1,'p'],['B',1,2,'n'],['R',0,2,'g']].map(([s,i,j,c],n)=>{let a=Q[i],b=Q[j];const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),d=at2(dy,dx);if(flat){const o=n===2?-1.3:n===1?.0:0,ho=x1-x0>=y1-y0;a=ho?[a[0],a[1]+(n===0?1.6:n===1?1.6:-1.6)*(n===1&&Math.sign(k.Ax*k.Bx+k.Ay*k.By)<0?0:1)]:[a[0]+(n===0?1.6:n===1?1.6:-1.6)*(n===1&&Math.sign(k.Ax*k.Bx+k.Ay*k.By)<0?0:1),a[1]]}return {s,a,d,L,c,v:Math.hypot(P[j][0]-P[i][0],P[j][1]-P[i][1])}});
 const gx=Q.reduce((q,p)=>q+p[0],0)/3,gy=Q.reduce((q,p)=>q+p[1],0)/3;[-1,1].forEach(()=>0);for(let g=-30;g<=30;g+=3)X.S.push(mk('line',{x0:g,y0:-20,x1:g,y1:20,c:'m',w:.6}),mk('line',{x0:-30,y0:g*2/3,x1:30,y1:g*2/3,c:'m',w:.6}));X.S.forEach(p=>p.a=.35);X.S.push(mk('dot',{x:V[0].a[0],y:V[0].a[1],r:.35,c:'ink'}));
 X.D=t=>V.flatMap((v,i)=>{const u=Math.max(0,Math.min(1,(t-i*1.15)/1)),mx=v.a[0]+ux(v.d)*v.L/2,my=v.a[1]+uy(v.d)*v.L/2,n=v.s+(small()?'':' = '+U(v.v,wu)),k_=small()?2.6:1.3,w=n.length*.2*k_+.4;let nx=-uy(v.d),ny=ux(v.d);const s=nx*(mx-gx)+ny*(my-gy);if(flat?(i===2?ny>0||!ny&&nx>0:ny<0||!ny&&nx<0):s<-1e-6||Math.abs(s)<=1e-6&&ny<0){nx=-nx;ny=-ny}return [mk('arrow',{x:v.a[0],y:v.a[1],d:v.d,L:v.L*u,c:v.c,off:v.L<1e-6}),mk('text',{x:mx+nx*(w+.3),y:my+ny*(k_*.7+.4),s:n,c:v.c,off:u<1})]});
 const all=V.flatMap(v=>[v.a,[v.a[0]+ux(v.d)*v.L,v.a[1]+uy(v.d)*v.L]]);X.need=[Math.min(...all.map(p=>p[0]))-1.5,Math.max(...all.map(p=>p[0]))+1.5,Math.min(...all.map(p=>p[1]))-1.5,Math.max(...all.map(p=>p[1]))+1.5];X.F=V.map(v=>({s:v.s,v:v.v,dir:v.d,c:v.c}));X.one=true;X.V=V;X.u=wu;return X}

/* the river from above. The water flows to the right, the boat crosses upwards */
function rivScene(sols,K){const c=K.cfg,k=sols[sols.length-1].k,X={top:true,back:null},S=[];let vb=k.vb,vw=k.vw;X.guess=!has(vb)||!has(vw);const q=has(k.th)?k.th:c.opp?25:20;if(!has(vb)&&!has(vw)){vb=2;vw=c.line?.8:c.opp?2*sn(q):1}else if(!has(vb))vb=c.opp&&sn(q)?vw/sn(q):2*vw||1;else if(!has(vw))vw=c.opp?vb*sn(q):.5*vb;
 const th=c.opp?SolvePhys.inv('asin',Math.min(1,vw/vb)):c.ang?q:0,mx=Math.max(vb,vw,has(k.v)?k.v:0)||1,L=v=>v/mx*5.4,T=has(k.t)&&k.t>0?k.t:6;X.T=T;X.rate=T/5;const vN=(s,v)=>lbl(s,v,'m/s');
 if(c.line){const g=c.aim==='with'?1:-1,D=20,v=vb+g*vw;S.push(mk('poly',{p:[[-40,-5],[60,-5],[60,5],[-40,5]],c:'water',z:.05}),mk('poly',{p:[[-40,5],[60,5],[60,30],[-40,30]],c:'grass',z:.3}),mk('poly',{p:[[-40,-5],[60,-5],[60,-30],[-40,-30]],c:'grass',z:.3}),mk('line',{x0:0,y0:-6,x1:D,y1:-6,c:'ink',on:1}),mk('line',{x0:0,y0:-6.5,x1:0,y1:-5.5,c:'ink',on:1}),mk('line',{x0:D,y0:-6.5,x1:D,y1:-5.5,c:'ink',on:1}),mk('text',{x:D/2,y:-7.5,s:lbl('d',k.d,'m')}),mk('arrow',{x:g>0?2:D-2,y:-3.4,d:g>0?0:180,L:Math.max(1.2,L(vw)),c:'f',s:vN('v_w',k.vw)}));
  X.D=t=>{const x=D*Math.min(1,t/T);return [mk('boat',{x,y:1,d:0,c:'car'}),mk('arrow',{x,y:3.2,d:0,L:L(vb),c:'p',s:vN('v_b',k.vb)}),mk('arrow',{x,y:-1,d:v<0?180:0,L:Math.max(L(Math.abs(v)),.01),c:'n',s:vN('v',k.v)})]};X.need=[-2,D+2,-8,6];X.at=t=>[D*Math.min(1,t/T),1]}
 else{const H=11,ax=vb*cs(th)||1e-9,al=vw-vb*sn(th),sl=al/ax,dx=Math.max(-26,Math.min(26,H*sl));X.str=Math.abs(H*sl)>26;const wd=Math.max(14,Math.abs(dx)+8);S.push(mk('poly',{p:[[-60,0],[60,0],[60,H],[-60,H]],c:'water',z:.05}),mk('poly',{p:[[-60,H],[60,H],[60,H+30],[-60,H+30]],c:'grass',z:.3}),mk('poly',{p:[[-60,0],[60,0],[60,-30],[-60,-30]],c:'grass',z:.3}));
  const wx=dx<-4?8:-8;S.push(mk('line',{x0:0,y0:0,x1:0,y1:H,c:'ink',dash:1}),mk('line',{x0:0,y0:0,x1:dx,y1:H,c:'n',w:2,off:Math.abs(dx)<.05}),mk('line',{x0:wx,y0:0,x1:wx,y1:H,c:'ink',on:1}),mk('text',{x:wx+(wx<0?-.4:.4),y:H*.72,s:lbl('w',k.W,'m'),al:wx<0?'right':'left'}));if(!c.opp&&Math.abs(dx)>.3)S.push(mk('line',{x0:0,y0:H+.8,x1:dx,y1:H+.8,c:'ink',on:1}),mk('line',{x0:0,y0:H+.4,x1:0,y1:H+1.2,c:'ink',on:1}),mk('line',{x0:dx,y0:H+.4,x1:dx,y1:H+1.2,c:'ink',on:1}),mk('text',{x:dx/2,y:H+(small()?2.6:1.9),s:lbl('d',has(k.d)?Math.abs(k.d):undefined,'m')}));
  S.push(mk('arrow',{x:Math.min(wx,dx)-(small()?1:6),y:small()?-2:2.2,d:0,L:3.4,c:'f',s:ar(prLang)?'التيار':'flow'}));
  X.D=t=>{const u=Math.min(1,t/T),x=dx*u,y=H*u;return [mk('boat',{x,y,d:90+th,c:'car'}),mk('arrow',{x,y,d:90+th,L:L(vb),c:'p',s:vN('v_b',k.vb),sx:-1}),mk('arrow',{x,y,d:0,L:L(vw),c:'f',s:vN('v_w',k.vw)}),mk('arrow',{x,y,d:X.str?at2(H,dx):at2(ax,al),L:L(Math.hypot(ax,al)),c:'n',s:vN('v',k.v),sx:1})]};X.need=[Math.min(wx,dx)-(small()?2:7),Math.max(wx+1,4,dx+3),small()?-3:-1.5,H+3];X.at=t=>[dx*Math.min(1,t/T),H*Math.min(1,t/T)];
  X.F=[{s:'v_b',v:vb,dir:90+th,c:'p'},{s:'v_w',v:vw,dir:0,c:'f'},{s:'v',v:Math.hypot(ax,al),dir:at2(ax,al),c:'n'}];X.one=true;X.boxes=1}
 return Object.assign(X,{S,k})}
const SCN={proj:projScene,circ:circScene,rel:relScene,river:rivScene};
function exScene(kind,sols,K){const X=SCN[kind.id](sols,K);X.id=++N_;X.kind=kind.id;X.cfg=K.cfg||{};X.k=X.k||sols[sols.length-1].k;return X}
const STG=D2.stage(()=>XF,{color:fc,lang:()=>prLang,lights,host:()=>{const e=FK?FK.el:$('#p-ex');return e.querySelector('.scene')||e}});
const EXF={init(){FS={t:0,done:false};return FS},
 step(dt,P,S){if(!XF||S.done)return;S.t+=dt*XF.rate;if(S.t>=XF.T){S.t=XF.T;S.done=true}},
 readout(S,P,L){if(!XF)return[];const A=ar(L),X=XF,t=Math.min(S.t,X.T),k=X.k;if(X.kind==='proj'){const a=[[A?'الزمن t':'Time t',U(t,'s')],[A?'المسافة الأفقية x':'Distance x',LEN(X.x(t))],[A?'الارتفاع y':'Height y',LEN(Math.abs(X.y0+X.y(t))<1e-9*(Math.abs(X.y0)+X.g*X.T*X.T)?0:X.y0+X.y(t))],[A?'السرعة v':'Speed v',U(X.sp(t),'m/s')]];return X.known?a:a.slice(0,has(k.t)?1:0)}
  if(X.kind==='circ'){const o=[];if(X.P)o.push([A?'الزمن t':'Time t',U(t,'s')],[A?'الدورات':'Turns',xN(Math.min(t/X.P/(X.cfg.cone?.99999:1),2))]);if(has(k.v))o.push([A?'السرعة v':'Speed v',U(k.v,'m/s')]);if(has(k.ac))o.push([A?'التسارع a_c':'Acceleration a_c',U(k.ac,'m/s²')].map(q=>q.replace('_','')));return o.slice(0,4)}
  if(X.kind==='rel')return X.V?X.V.map(v=>[v.s,U(v.v,X.u)]):[];return [[A?'الزمن t':'Time t',has(k.t)?U(t,'s'):'–'],[A?'السرعة v':'Speed v',has(k.v)?U(k.v,'m/s'):'–']].concat(has(k.d)&&!X.cfg.opp?[[A?'المسافة d':'Distance d',LEN(Math.abs(k.d)*t/X.T)]]:[])},
 hud(x,V,C,S,P,L){if(!XF)return;const X=XF,A=ar(L),t=Math.min(S.t,X.T),f=STG.space(X,V),b=V.w>=640?f.box(0):null;if(b){if(X.kind==='proj')D2.vt(x,{...b,h:Math.min(b.h,230)},C,{v:X.vy,T:X.T,t,ar:A,s:'vy',title:X.guess?(A?'السرعة الرأسية (مثال)':'Vertical velocity (example)'):A?'السرعة الرأسية':'Vertical velocity vy'});else if(X.F)D2.fbd(x,b,C,{ar:A,title:X.one?(A?'كلها من نقطة واحدة':'All from one point'):(A?'مخطط الجسم الحر':'Free-body diagram'),f:X.F.filter(q=>has(q.v)),foot:X.foot||''},fc)}
  const n=[X.guess&&(A?'بعض الأعداد غير معروفة: الرسم مثال':'Some numbers are not known: example drawing'),X.str&&(A?'الرسم ليس بمقياس واحد':'The drawing is stretched to fit'),X.air&&(A?'الأرض بعيدة في الأسفل':'The ground is far below')].filter(Boolean);x.save();x.textAlign='left';x.fillStyle=C.muted;x.font='600 13px '+uiFont;n.forEach((s,i)=>x.fillText(s,12,72+i*18));x.restore()},
 draw2d(x,V,C,S){if(XF)STG.draw(x,V,C,Math.min(S.t,XF.T))},three:STG.three};

let FK=null;const reset=end=>{if(FS)Object.assign(FS,end&&XF?{t:XF.T,done:true}:{t:0,done:false})};
const kit=SolveKit.create({id:'pr',kinds:EXK,
 onIdle(kind,sols,K){if(!sols.length)return;XF=exScene(kind,sols,K);reset(true);if(FK){FK.play(false);if(FK.draw)FK.draw()}},
 onSolve(kind,sols,K){XF=exScene(kind,sols,K);reset();if(FK){FK.setCam('observer');FK.play(true)}},
 onWatch(){reset();if(FK)FK.play(true);if(innerWidth<860)$('#p-ex .scene').scrollIntoView({block:'start',behavior:'smooth'})}});
const SPEC={id:'ex',lang:'en',cam:'observer',title:{en:'Your exercise',ar:'تمرينك'},
 alt:{en:'Your exercise as a moving picture with velocity or force arrows. The drawing changes its scale to fit your numbers.',ar:'تمرينك في رسم متحرك مع أسهم السرعة أو القوة. يغيّر الرسم مقياسه ليناسب أعدادك.'},
 panel:(el,L)=>{kit.render(el,L);if(L!==prLang&&FK)changeLanguage(L,'ex')},module:EXF};
return {show(on){if(on&&!FK){SPEC.lang=prLang;FK=prKits.ex=SimKit.mount($('#p-ex'),SPEC);FK.play(false)}if(FK)FK.setActive(on)},kit}})();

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

/* The part that each slider changes: its tag stands there in the 3D view (sim-kit.js, stage-tags.js).
   'part id' or a place, and where the tag stands: < left, > right, _ below; else above. */
window.TAG_ON={launch3d:{v:'launcher',h:(s,P)=>[-.05,P.h*.8,.4,'<']},circle3d:{r:'string>',m:'stopper<'},relative3d:{u:'obj_',V:'frame'}};
