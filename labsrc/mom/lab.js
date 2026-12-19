/* =========================================================
   MOMENTUM AND COLLISIONS — Calm Edition (Inspire Physics G10, Module 9).
   Separate 3D and 2D screens + tap-a-part cards in 2D & 3D + big 2D boards.
   All physics, book Examples 1–5, guided stories, Arabic, and 18 Challenge questions preserved.
   ========================================================= */
const G=9.8, TAU=2*Math.PI, rad=v=>v*Math.PI/180, deg=v=>v*180/Math.PI;
const ar=L=>L==='ar', tr=(L,e,a)=>L==='ar'?a:e;
const LRI=s=>'\u2066'+String(s).replace(/ /g,'\u00a0')+'\u2069';
const isoAr=(L,s)=>L==='ar'?LRI(s):String(s);
const moClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const word=(en,arTxt)=>({en,ar:arTxt});
const qn=(n,d=2)=>(Math.abs(n)<.5*10**-d?0:n).toFixed(d).replace('-','−'), nf=(v,d)=>qn(v,d==null?2:d);
const sgn=(v,d=2)=>{const z=Math.abs(v)<.5*10**-d?0:v;return (z>0?'+':'')+z.toFixed(d).replace('-','−')};
const SUP={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
function sciN(v,sf){if(v===0)return '0';const a=Math.abs(v),neg=v<0?'−':'';if(a>=.01&&a<1e3)return neg+(+a.toPrecision(sf||2)).toString();const e=Math.floor(Math.log10(a)),m=a/Math.pow(10,e);let ms=m.toPrecision(sf||2);if(+ms>=10){ms=(m/10).toPrecision(sf||2);return neg+ms+' × 10'+String(e+1).split('').map(c=>SUP[c]).join('')}return neg+ms+' × 10'+String(e).split('').map(c=>SUP[c]).join('')}
const sgnSci=(v,n=3)=>{if(Math.abs(v)<1e-9)return '0';return (v>0?'+':'')+sciN(v,n)};
const fmtF=f=>Math.abs(f*10-Math.round(f*10))<.02?nf(f,1):nf(f,2);
const ke=(m,v)=>.5*m*v*v;
function alpha2(c,a){const s=(c||'#888').trim().replace('#','');if(!/^[0-9a-f]{6}$/i.test(s))return c;const n=parseInt(s,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
function arrow(x,x0,y0,x1,y1,c,w){const a=Math.atan2(y1-y0,x1-x0);x.strokeStyle=c;x.fillStyle=c;x.lineWidth=w||2.5;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();x.beginPath();x.moveTo(x1,y1);x.lineTo(x1-9*Math.cos(a-.45),y1-9*Math.sin(a-.45));x.lineTo(x1-9*Math.cos(a+.45),y1-9*Math.sin(a+.45));x.fill()}
function label3(TH,text,col,h){const c=document.createElement('canvas');c.width=256;c.height=96;const m=new TH.Sprite(new TH.SpriteMaterial({map:new TH.CanvasTexture(c),transparent:true,depthWrite:false}));m.userData.cv=c;m.scale.set(h*2.67,h,1);relabel(m,text,col);return m}
function relabel(m,text,col,bg){if(m.userData.txt===text+col+bg)return;m.userData.txt=text+col+bg;const c=m.userData.cv,x=c.getContext('2d');x.clearRect(0,0,256,96);
 const hasAr=/[\u0600-\u06FF]/.test(text),plain=text.replace(/[\u2066-\u2069]/g,''),ff=hasAr?'system-ui':'"IBM Plex Mono",monospace';
 if(bg){x.fillStyle=bg;x.beginPath();x.roundRect?x.roundRect(4,8,248,80,14):x.rect(4,8,248,80);x.fill()}
 x.save();x.direction=hasAr?'rtl':'ltr';let fs=plain.length>11?32:plain.length>8?40:plain.length>6?46:56;
 x.font='700 '+fs+'px '+ff;while(fs>20&&x.measureText(plain).width>232){fs-=2;x.font='700 '+fs+'px '+ff}
 x.textAlign='center';x.textBaseline='middle';
 if(!bg){x.lineWidth=9;x.lineJoin='round';x.strokeStyle='rgba(255,255,255,.85)';x.strokeText(text,128,50)}x.fillStyle=col;x.fillText(text,128,50);x.restore();m.material.map.needsUpdate=true}
function person(TH,col,down){const g=new TH.Group(),sk=new TH.MeshStandardMaterial({color:0xc69c6d}),cl=new TH.MeshStandardMaterial({color:col,roughness:.6}),dk=new TH.MeshStandardMaterial({color:0x2b3238});
 [-.1,.1].forEach(z=>{const l=new TH.Mesh(new TH.BoxGeometry(.14,.8,.14),dk);l.position.set(0,.4,z);g.add(l)});
 const b=new TH.Mesh(new TH.BoxGeometry(.3,.66,.42),cl);b.position.y=1.13;g.add(b);const h=new TH.Mesh(new TH.SphereGeometry(.15,16,12),sk);h.position.y=1.63;g.add(h);
 [-.17,.17].forEach(z=>{const a=new TH.Mesh(down?new TH.BoxGeometry(.1,.56,.1):new TH.BoxGeometry(.56,.1,.1),cl);if(down)a.position.set(0,1.05,z*1.55);else a.position.set(.28,1.0,z);g.add(a)});g.userData.cl=cl;return g}
function lights(TH,sc){sc.add(new TH.HemisphereLight(0xffffff,0x667766,.82));const dl=new TH.DirectionalLight(0xffffff,.62);dl.position.set(20,50,30);sc.add(dl)}
function setArrow(TH,A,x,y,z,dx,dy,L,dz){if(!(L>.02)){A.visible=false;return}A.visible=true;A.position.set(x,y,z);A.setDirection(new TH.Vector3(dx,dy,dz||0).normalize());A.setLength(L,Math.min(.35,L*.4),Math.min(.25,L*.3))}
function dashLine(TH,col,n){const g=new TH.BufferGeometry();g.setAttribute('position',new TH.BufferAttribute(new Float32Array(n*3),3));const l=new TH.Line(g,new TH.LineBasicMaterial({color:col}));l.frustumCulled=false;return l}
function setLine(l,pts){const a=l.geometry.attributes.position;pts.forEach((p,i)=>a.setXYZ(i,p[0],p[1],p[2]));a.needsUpdate=true;l.geometry.setDrawRange(0,pts.length)}
function mkHitMat(TH){return new TH.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:TH.DoubleSide})}
function addHit(TH,sc,hits,partId,w,h,d){const m=new TH.Mesh(new TH.BoxGeometry(w,h,d),mkHitMat(TH));m.userData.part=partId;sc.add(m);hits[partId]=m;return m}
function tagPart(obj,partId){if(!obj)return;obj.userData.part=partId;if(obj.traverse)obj.traverse(m=>{if(m.isMesh)m.userData.part=partId})}
function carMesh(TH,col,partId){
 const g=new TH.Group(),b=new TH.MeshStandardMaterial({color:col,roughness:.45,metalness:.2}),dk=new TH.MeshStandardMaterial({color:0x1d2226}),gl=new TH.MeshStandardMaterial({color:0x9fc7dd,roughness:.15,metalness:.3});
 const body=new TH.Mesh(new TH.BoxGeometry(4.4,.7,1.8),b);body.position.y=.65;g.add(body);const cab=new TH.Mesh(new TH.BoxGeometry(2.2,.6,1.6),gl);cab.position.set(-.3,1.3,0);g.add(cab);
 const roof=new TH.Mesh(new TH.BoxGeometry(2.0,.08,1.62),b);roof.position.set(-.3,1.62,0);g.add(roof);
 [-1.4,1.4].forEach(x=>[-.85,.85].forEach(z=>{const w=new TH.Mesh(new TH.CylinderGeometry(.36,.36,.25,18),dk);w.rotation.x=Math.PI/2;w.position.set(x,.36,z);g.add(w)}));
 g.userData.body=body;g.userData.mat=b;if(partId)tagPart(g,partId);
 const plain=g.children.slice();
 if(window.ModelKit)ModelKit.mount(TH,'car',()=>!!g.parent,parts=>{const crush=new TH.Group();
  ['body','cabin','roof','pillars','bumpers','grille','heads','tails'].forEach(n=>{const p=parts[n];if(!p)return;if(n==='body'||n==='roof')p.traverse(m=>{if(m.isMesh)m.material=b});crush.add(p)});
  crush.scale.copy(body.scale);crush.position.copy(body.position).setY(0);plain.forEach(m=>m.visible=false);g.add(crush,parts.tyres,parts.rims);g.userData.body=crush;if(partId)tagPart(g,partId)});
 return g;
}

const tabTitles={
 home:word('Home','الرئيسية'),intro:word('Intro','مقدمة'),
 stop3d:word('Impulse','الدفع'),stop:word('Impulse','الدفع'),
 track3d:word('Collisions','التصادمات'),track:word('Collisions','التصادمات'),
 crash3d:word('Car crashes','تصادم السيارات'),crash:word('Car crashes','تصادم السيارات'),
 recoil3d:word('Recoil','الارتداد'),recoil:word('Recoil','الارتداد'),
 spin3d:word('Spin','الدوران'),spin:word('Spin','الدوران'),
 chal:word('Challenge','التحدي')
};
const uiFont='system-ui,"Segoe UI",Tahoma,sans-serif';
window.__mo3dScene={};

/* ======================= 1. IMPULSE PHYSICS ======================= */
const EGG={m:.06,h:1.0,dt:[.002,.05],brk:25},EGGV=Math.sqrt(2*G*EGG.h),EGGTF=Math.sqrt(2*EGG.h/G);
function iK(P){if(P.obj===1){const dt=EGG.dt[P.surf],dp=-EGG.m*EGGV;return {m:EGG.m,v:EGGV,dt,dp,F:dp/dt,d:EGGV*dt/2,KE:.5*EGG.m*EGGV*EGGV}}
 const dp=-P.m*P.v;return {m:P.m,v:P.v,dt:P.dt,dp,F:dp/P.dt,d:P.v*P.dt/2,KE:.5*P.m*P.v*P.v}}
function iState(P){const K=iK(P),t0=P.obj===1?-EGGTF:-1;return {t:t0,t0,end:K.dt+(P.obj===1?.9:1.2),done:false,lang:moLang,rects:{},geo:null}}
function iAt(S,P){const K=iK(P),t=S.t;if(t<0)return {x:K.v*t,v:K.v,F:0,ph:0};if(t<K.dt)return {x:K.v*t-K.v*t*t/(2*K.dt),v:K.v*(1-t/K.dt),F:K.F,ph:1};return {x:K.d,v:0,F:0,ph:2}}
const wall=P=>P.obj===0&&P.dt<.5, broke=P=>P.obj===1&&Math.abs(iK(P).F)>EGG.brk;

function makeImp3(tapCb){
 const g={},hits={};
 return {fov:()=>48,tap:tapCb,
  build(TH,sc){
   lights(TH,sc);const m4=new TH.Matrix4();
   g.road=new TH.Group();const rd=new TH.Mesh(new TH.PlaneGeometry(800,8),new TH.MeshStandardMaterial({color:0x3b3f44,roughness:.9}));rd.rotation.x=-Math.PI/2;rd.position.set(-300,0,0);g.road.add(rd);
   const sand=new TH.Mesh(new TH.PlaneGeometry(800,200),new TH.MeshStandardMaterial({color:0xc4a874,roughness:1}));sand.rotation.x=-Math.PI/2;sand.position.set(-300,-.02,0);g.road.add(sand);g.sand=sand;
   const dash=new TH.InstancedMesh(new TH.PlaneGeometry(3,.15),new TH.MeshBasicMaterial({color:0xf2f2f2}),110);for(let i=0;i<110;i++){m4.makeRotationX(-Math.PI/2);m4.setPosition(-640+i*6,.01,0);dash.setMatrixAt(i,m4)}g.road.add(dash);
   for(let v=0;v<=600;v+=50){const s=label3(TH,v+' m','#13232b',1.1);s.position.set(-v,2.6,-5);g.road.add(s);const p=new TH.Mesh(new TH.CylinderGeometry(.08,.08,2.2,8),new TH.MeshStandardMaterial({color:0x8a949a}));p.position.set(-v,1.1,-5);g.road.add(p)}
   sc.add(g.road);g.car=carMesh(TH,0x2f6fd0,'obj');sc.add(g.car);
   g.wall=new TH.Mesh(new TH.BoxGeometry(.8,2.4,6),new TH.MeshStandardMaterial({color:0x9a8f80,roughness:.9}));sc.add(g.wall);
   g.skid=dashLine(TH,0x111111,2);sc.add(g.skid);
   g.lab=new TH.Group();const fl=new TH.Mesh(new TH.PlaneGeometry(6,6),new TH.MeshStandardMaterial({color:0xbdb4a0,roughness:.9}));fl.rotation.x=-Math.PI/2;g.lab.add(fl);g.fl=fl;
   g.pil=new TH.Mesh(new TH.BoxGeometry(.5,.15,.4),new TH.MeshStandardMaterial({color:0xe8e2f2,roughness:1}));g.pil.position.y=.075;g.lab.add(g.pil);
   const pole=new TH.Mesh(new TH.BoxGeometry(.03,1.2,.03),new TH.MeshStandardMaterial({color:0xf3e3a8}));pole.position.set(-.3,.6,-.1);g.lab.add(pole);const hl=label3(TH,'1.0 m','#13232b',.08);hl.position.set(-.38,1.0,-.1);g.lab.add(hl);
   g.egg=new TH.Mesh(new TH.SphereGeometry(.035,20,16),new TH.MeshStandardMaterial({color:0xf3ead8,roughness:.6}));g.egg.scale.set(1,1.3,1);g.lab.add(g.egg);
   g.splat=new TH.Mesh(new TH.CircleGeometry(.06,24),new TH.MeshStandardMaterial({color:0xf2c230,roughness:.4}));g.splat.rotation.x=-Math.PI/2;g.splat.position.y=.003;g.lab.add(g.splat);
   g.shells=[0,1,2,3,4].map(i=>{const s=new TH.Mesh(new TH.SphereGeometry(.018,8,6,0,Math.PI),new TH.MeshStandardMaterial({color:0xf3ead8,side:TH.DoubleSide}));g.lab.add(s);return s});
   g.lab.position.set(0,0,30);sc.add(g.lab);
   addHit(TH,sc,hits,'obj',4.6,2.0,2.2);
   addHit(TH,sc,hits,'zone',3.0,2.2,2.8);
   addHit(TH,sc,hits,'area',3.2,2.0,2.4);
   window.__mo3dScene.stop3d={scene:sc,hits};
  },
  update(TH,S,P,C){
   const K=iK(P),q=iAt(S,P),egg=P.obj===1;
   g.road.visible=g.car.visible=!egg;g.lab.visible=egg;
   g.sand.material.color.set(C.dark?'#6d6250':'#c4a874');g.fl.material.color.set(C.dark?'#57524a':'#bdb4a0');
   if(!egg){
    const x0=-K.d,cx=x0+q.x;g.car.position.set(cx,0,1.8);
    const w=wall(P);g.wall.visible=w;g.wall.position.set(2.6,1.2,1.8);
    const crush=w&&q.ph===2?.82:1;g.car.userData.body.scale.x=crush;g.car.userData.body.position.x=(1-crush)*-2.2;
    g.skid.visible=S.t>0&&!w;if(g.skid.visible)setLine(g.skid,[[x0+1.2,.01,1.0],[cx+1.2,.01,1.0]]);
    hits.obj.scale.set(1,1,1);hits.obj.position.set(cx,1.0,1.8);
    hits.zone.scale.set(1,1,1);hits.zone.position.set(cx+3.8,1.0,1.8);
    hits.area.scale.set(1,1,1);hits.area.position.set(cx-3.8,1.0,-1.8);
    return;
   }
   g.wall.visible=g.skid.visible=false;const top=P.surf?.15:0;g.pil.visible=!!P.surf;
   const y=S.t<0?(top+EGG.h-.5*G*(S.t+EGGTF)**2):(top-q.x);
   const br=broke(P)&&q.ph===2;g.egg.visible=!br;g.egg.position.set(0,y+.046,0);
   g.splat.visible=br;g.shells.forEach((s,i)=>{s.visible=br;const a=i/5*6.28;s.position.set(.05*Math.cos(a),.01,.05*Math.sin(a));s.rotation.set(1+i,i,0)});
   hits.obj.scale.set(.06,.12,.08);hits.obj.position.set(0,y+.08,30);
   hits.zone.scale.set(.18,.12,.18);hits.zone.position.set(0,.12,30);
   hits.area.scale.set(.12,.22,.10);hits.area.position.set(-.34,.75,29.9);
  },
  observer(S,P){if(P.obj===1)return {pos:[.9,.8,32.1],look:[0,.45,30]};const K=iK(P),q=iAt(S,P),x=-K.d+q.x;return {pos:[x+.5,3.5,14.5],look:[x+.5,1.0,1.6]}},
  zoom(S,P){if(P.obj===1)return {pos:[.45,.42,31.05],look:[0,.18,30]};const K=iK(P),q=iAt(S,P),x=-K.d+q.x;return {pos:[x+2.2,2.2,8.5],look:[x+1.2,.8,1.8]}},
  ride(S,P){if(P.obj===1){const top=P.surf?.15:0;return {pos:[.02,1.3+top,30.08],look:[0,0,30]}}const K=iK(P),q=iAt(S,P),x=-K.d+q.x;return {pos:[x+.1,1.45,1.45],look:[x+14,1.0,1.8]}}
 };
}

/* ======================= 2. COLLISIONS PHYSICS ======================= */
const TL=.3,TE=1.5;
function cK(P){const m1=P.m1,m2=P.m2;if(P.kind===1){const v2=Math.abs(P.v2),v1=-m2*v2/m1;return {push:true,u1:0,u2:0,v1,v2,m1,m2}}
 const u1=P.v1,u2=P.v2,p=m1*u1+m2*u2,e=P.e,v1=(p-m2*e*(u1-u2))/(m1+m2),v2=(p+m1*e*(u1-u2))/(m1+m2);return {push:false,u1,u2,v1,v2,m1,m2,hit:u1-u2>1e-6}}
function tState(P){const K=cK(P),tc=K.push?.5:Math.min(1.5,(TE-TL)/Math.max(Math.abs(K.u1),Math.abs(K.u2),.01));let x1=-TL/2,x2=TL/2;if(!K.push&&K.hit){x1=-K.u1*tc-TL/2;x2=-K.u2*tc+TL/2}else if(!K.push){x1=-.6;x2=.6}
 const lim=TE-TL/2,ex=(x,v)=>v>1e-6?(lim-x)/v:v<-1e-6?(-lim-x)/v:1e9;let end;
 if(K.push||K.hit){const a=x1+(K.push?0:K.u1*tc),b=x2+(K.push?0:K.u2*tc);end=tc+Math.min(ex(a,K.v1),ex(b,K.v2),3.5)}else end=Math.min(ex(x1,K.u1),ex(x2,K.u2),4);
 return {t:0,tc,x1,x2,end:Math.max(end,tc+.6),done:false,lang:moLang,rects:{},geo:null}}
function tAt(S,P){const K=cK(P),t=S.t,col=K.push||K.hit,b=col&&t>=S.tc,tc=S.tc;
 if(!b){const u1=K.push?0:K.u1,u2=K.push?0:K.u2;return {x1:S.x1+u1*t,x2:S.x2+u2*t,v1:u1,v2:u2,after:false}}
 const c1=S.x1+(K.push?0:K.u1*tc),c2=S.x2+(K.push?0:K.u2*tc);return {x1:c1+K.v1*(t-tc),x2:c2+K.v2*(t-tc),v1:K.v1,v2:K.v2,after:true}}
function cartMesh(TH,col){const g=new TH.Group(),m=new TH.MeshStandardMaterial({color:col,roughness:.4,metalness:.15});const b=new TH.Mesh(new TH.BoxGeometry(TL,.06,.12),m);b.position.y=.05;g.add(b);
 const blk=new TH.Mesh(new TH.BoxGeometry(.1,.06,.08),new TH.MeshStandardMaterial({color:0x6b7378,metalness:.6,roughness:.3}));blk.position.y=.11;g.add(blk);g.userData.blk=blk;g.userData.mat=m;return g}

function makeTrk3(tapCb){
 const g={},hits={};
 return {fov:()=>40,tap:tapCb,
  build(TH,sc){
   lights(TH,sc);g.floor=new TH.Mesh(new TH.PlaneGeometry(10,6),new TH.MeshStandardMaterial({color:0xbdb4a0,roughness:.9}));g.floor.rotation.x=-Math.PI/2;g.floor.position.y=-.75;sc.add(g.floor);
   const tbl=new TH.Mesh(new TH.BoxGeometry(3.6,.05,.7),new TH.MeshStandardMaterial({color:0x8a6a4a,roughness:.8}));tbl.position.y=-.045;sc.add(tbl);
   [-1.7,1.7].forEach(x=>[-.3,.3].forEach(z=>{const l=new TH.Mesh(new TH.BoxGeometry(.05,.7,.05),new TH.MeshStandardMaterial({color:0x5a4430}));l.position.set(x,-.4,z);sc.add(l)}));
   const beam=new TH.Mesh(new TH.BoxGeometry(2*TE,.03,.1),new TH.MeshStandardMaterial({color:0xc9ced2,metalness:.5,roughness:.3}));beam.position.y=.005;sc.add(beam);
   const plain=[beam];
   [-TE,TE].forEach(x=>{const s=new TH.Mesh(new TH.BoxGeometry(.03,.1,.14),new TH.MeshStandardMaterial({color:0x333333}));s.position.set(x,.05,0);sc.add(s);plain.push(s)});
   for(let i=-3;i<=3;i++){const s=label3(TH,(i/2).toFixed(1)+' m','#13232b',.05);s.position.set(i/2,.03,.12);sc.add(s)}
   g.c1=cartMesh(TH,0x2f6fd0);g.c2=cartMesh(TH,0x1e8a55);sc.add(g.c1,g.c2);
   g.sp=new TH.Mesh(new TH.CylinderGeometry(.015,.015,.05,10),new TH.MeshStandardMaterial({color:0xb0b0b0,metalness:.7}));g.sp.rotation.z=Math.PI/2;sc.add(g.sp);
   g.vel=new TH.Mesh(new TH.BoxGeometry(.012,.05,.1),new TH.MeshStandardMaterial({color:0x7a5a3a}));sc.add(g.vel);
   const carts=[g.c1,g.c2];g.wheels=[];
   if(window.ModelKit)ModelKit.mount(TH,'collision-track',()=>beam.parent===sc,parts=>{
    sc.add(parts.track,parts.rails,parts.stops,parts.caps);
    carts.forEach((cart,index)=>{
     const body=parts.chassis.clone();body.material=cart.userData.mat;if(index===1){body.scale.x=.244/.274;body.position.x=.015}
     plain.push(cart.children[0]);cart.add(body);
     for(const sign of [-1,1]){if(index===1&&sign===-1)continue;const bumper=parts.bumper.clone();bumper.rotation.y=sign<0?Math.PI:0;cart.add(bumper)}
     for(const x of [-.094,.094])for(const z of [-.04,.04]){const axle=new TH.Group();axle.position.set(x,.021,z);axle.add(parts.wheel.clone(),parts.hub.clone(),parts.spoke.clone());cart.add(axle);g.wheels.push(axle)}
    });
    const spring=new TH.Group(),pad=new TH.Group();spring.add(parts.spring,parts.plunger);parts.velcro.scale.x=.044/.012;pad.add(parts.velcro,parts.ribs);
    spring.visible=g.sp.visible;pad.visible=g.vel.visible;plain.push(g.sp,g.vel);spring.position.set(g.c2.position.x-TL/2,.06,0);pad.position.copy(spring.position);
    g.sp=spring;g.vel=pad;sc.add(spring,pad);plain.forEach(mesh=>mesh.visible=false);
   });
   const A3=c=>{const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),.2,c,.04,.03);a.visible=false;sc.add(a);return a};g.a1=A3(0x2f6fd0);g.a2=A3(0x1e8a55);
   g.l1=label3(TH,'1 kg','#13232b',.05);g.l2=label3(TH,'1 kg','#13232b',.05);sc.add(g.l1,g.l2);
   addHit(TH,sc,hits,'cart1',.36,.24,.24);
   addHit(TH,sc,hits,'cart2',.36,.24,.24);
   addHit(TH,sc,hits,'bumper',.22,.22,.22);
   addHit(TH,sc,hits,'bars',.85,.18,.28);
   window.__mo3dScene.track3d={scene:sc,hits};
  },
  update(TH,S,P,C){
   const K=cK(P),q=tAt(S,P),ink=C.dark?'#e8eef0':'#13232b';g.floor.material.color.set(C.dark?'#4a463f':'#bdb4a0');
   g.c1.position.set(q.x1,.02,0);g.c2.position.set(q.x2,.02,0);
   [[g.c1,K.m1],[g.c2,K.m2]].forEach(([c,m])=>{const s=Math.cbrt(m/1);c.userData.blk.scale.set(s,s,s);c.userData.blk.position.y=.08+.03*s});
   const elas=P.e>.001&&!K.push;g.sp.visible=elas||K.push;g.sp.position.set(q.x2-TL/2-.02,.06,0);g.vel.visible=!elas&&!K.push;g.vel.position.set(q.x2-TL/2-.006,.06,0);
   if(g.wheels.length){for(const axle of g.wheels)axle.rotation.z=-axle.parent.position.x/.021;g.sp.position.x=g.vel.position.x=q.x2-TL/2}
   const k=.1;if(Math.abs(q.v1)>.01)setArrow(TH,g.a1,q.x1,.22,0,Math.sign(q.v1),0,Math.abs(q.v1)*k);else g.a1.visible=false;
   if(Math.abs(q.v2)>.01)setArrow(TH,g.a2,q.x2,.27,0,Math.sign(q.v2),0,Math.abs(q.v2)*k);else g.a2.visible=false;
   relabel(g.l1,nf(K.m1,1)+' kg',ink);relabel(g.l2,nf(K.m2,1)+' kg',ink);g.l1.position.set(q.x1,.2,.09);g.l2.position.set(q.x2,.25,.09);
   hits.cart1.position.set(q.x1,.12,0);
   hits.cart2.position.set(q.x2,.12,0);
   const bx=Math.abs(q.x2-q.x1)<.55?(q.x1+q.x2)/2:(q.x2-TL/2-.18);
   hits.bumper.position.set(bx,.34,0);
   hits.bars.position.set(0,-.08,.36);
  },
  observer(){return {pos:[0,1.08,3.35],look:[0,.02,0]}},
  zoom(S,P){const q=tAt(S,P),c=(q.x1+q.x2)/2;return {pos:[c,.45,1.4],look:[c,.06,0]}},
  ride(S,P){const q=tAt(S,P);return {pos:[q.x1-.25,.16,0],look:[q.x1+1,.1,0]}}
 };
}

/* ======================= 3. CAR CRASHES PHYSICS ======================= */
const XT=2.2;
function xK(P){
 const aDir=P.lay===1?[0,1]:[1,0],bDir=P.lay===2?[-1,0]:[1,0],pA=[P.mA*P.vA*aDir[0],P.mA*P.vA*aDir[1]],pB=[P.mB*P.vB*bDir[0],P.mB*P.vB*bDir[1]],p=[pA[0]+pB[0],pA[1]+pB[1]],M=P.mA+P.mB;
 return {aDir,bDir,pA,pB,p,M,v:[p[0]/M,p[1]/M],vs:Math.hypot(p[0],p[1])/M,kb:ke(P.mA,P.vA)+ke(P.mB,P.vB),ka:Math.hypot(p[0],p[1])**2/(2*M)};
}
function xHit(P){return P.lay!==0||P.vA>P.vB}
function xAt(S,P){const K=xK(P),t=S.t,h=xHit(P);
 const ca=P.lay===0?[-2.2,0]:P.lay===1?[0,-1.6]:[-2.2,0],cb=P.lay===0?[2.2,0]:P.lay===1?[-2.2,0]:[2.2,0];
 if(!h||t<XT)return {A:[ca[0]+K.aDir[0]*P.vA*(t-XT),ca[1]+K.aDir[1]*P.vA*(t-XT)],B:[cb[0]+K.bDir[0]*P.vB*(t-XT),cb[1]+K.bDir[1]*P.vB*(t-XT)],after:false};
 const u=t-XT;return {A:[ca[0]+K.v[0]*u,ca[1]+K.v[1]*u],B:[cb[0]+K.v[0]*u,cb[1]+K.v[1]*u],after:true}}
function xState(){return {t:0,end:XT+3,done:false,lang:moLang,rects:{},geo:null}}
const dirW=(x,n,L)=>{const A=ar(L);if(Math.hypot(x,n)<1e-9)return '';if(Math.abs(n)<1e-9)return x>0?(A?'شرقًا':'east'):(A?'غربًا':'west');if(Math.abs(x)<1e-9)return n>0?(A?'شمالًا':'north'):(A?'جنوبًا':'south');
 const a=Math.round(deg(Math.atan(Math.abs(n)/Math.abs(x))));return a+'° '+(A?(n>0?'شمال':'جنوب')+' '+(x>0?'الشرق':'الغرب'):(n>0?'north':'south')+' of '+(x>0?'east':'west'))};

function makeCrs3(tapCb){
 const g={},hits={};
 return {fov:()=>48,tap:tapCb,
  build(TH,sc){
   lights(TH,sc);g.ice=new TH.Mesh(new TH.PlaneGeometry(400,400),new TH.MeshStandardMaterial({color:0xdfeef5,roughness:.15,metalness:.1}));g.ice.rotation.x=-Math.PI/2;sc.add(g.ice);
   const rm=new TH.MeshStandardMaterial({color:0x8d969c,roughness:.6,transparent:true,opacity:.5});const r1=new TH.Mesh(new TH.PlaneGeometry(400,9),rm);r1.rotation.x=-Math.PI/2;r1.position.y=.01;sc.add(r1);g.r2=new TH.Mesh(new TH.PlaneGeometry(9,400),rm);g.r2.rotation.x=-Math.PI/2;g.r2.position.y=.012;sc.add(g.r2);
   for(let v=-80;v<=80;v+=20){if(!v)continue;const s=label3(TH,v+' m','#13232b',1.4);s.position.set(v,.6,6);sc.add(s)}
   g.A=carMesh(TH,0x2f6fd0,'carA');g.B=carMesh(TH,0x1e8a55,'carB');sc.add(g.A,g.B);
   const A3=c=>{const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,c,1.2,.8);a.visible=false;sc.add(a);return a};g.aA=A3(0x2f6fd0);g.aB=A3(0x1e8a55);g.aR=A3(0xe07b00);
   g.trA=dashLine(TH,0x2f6fd0,2);g.trB=dashLine(TH,0x1e8a55,2);g.trR=dashLine(TH,0xe07b00,2);sc.add(g.trA,g.trB,g.trR);
   addHit(TH,sc,hits,'carA',4.6,2.2,2.4);
   addHit(TH,sc,hits,'carB',4.6,2.2,2.4);
   addHit(TH,sc,hits,'site',4.5,1.8,4.5);
   addHit(TH,sc,hits,'vec',4.5,2.4,4.5);
   window.__mo3dScene.crash3d={scene:sc,hits};
  },
  update(TH,S,P,C){
   const K=xK(P),q=xAt(S,P);g.ice.material.color.set(C.dark?'#3d4a52':'#dfeef5');g.r2.visible=P.lay===1;
   const yaw=d=>Math.atan2(d[1],d[0]);
   g.A.position.set(q.A[0],0,-q.A[1]);g.B.position.set(q.B[0],0,-q.B[1]);g.A.rotation.y=yaw(K.aDir);g.B.rotation.y=yaw(K.bDir);
   const k=P.lay===1?.18:.12,vA=q.after?K.v:[K.aDir[0]*P.vA,K.aDir[1]*P.vA],vB=q.after?K.v:[K.bDir[0]*P.vB,K.bDir[1]*P.vB];
   if(!q.after){setArrow(TH,g.aA,q.A[0],2.3,-q.A[1],vA[0],0,Math.hypot(...vA)*k,-vA[1]);setArrow(TH,g.aB,q.B[0],2.3,-q.B[1],vB[0],0,Math.hypot(...vB)*k,-vB[1]);g.aR.visible=false}
   else{g.aA.visible=g.aB.visible=false;const c=[(q.A[0]+q.B[0])/2,(q.A[1]+q.B[1])/2];if(K.vs>.01)setArrow(TH,g.aR,c[0],2.6,-c[1],K.v[0],0,K.vs*k*1.6,-K.v[1]);else g.aR.visible=false}
   const ca=xAt({t:XT},P);setLine(g.trA,[[ca.A[0]-K.aDir[0]*P.vA*XT,.03,-(ca.A[1]-K.aDir[1]*P.vA*XT)],[q.after?ca.A[0]:q.A[0],.03,-(q.after?ca.A[1]:q.A[1])]]);
   setLine(g.trB,[[ca.B[0]-K.bDir[0]*P.vB*XT,.03,-(ca.B[1]-K.bDir[1]*P.vB*XT)],[q.after?ca.B[0]:q.B[0],.03,-(q.after?ca.B[1]:q.B[1])]]);
   g.trR.visible=q.after;if(q.after){const c0=[(ca.A[0]+ca.B[0])/2,(ca.A[1]+ca.B[1])/2],c=[(q.A[0]+q.B[0])/2,(q.A[1]+q.B[1])/2];setLine(g.trR,[[c0[0],.04,-c0[1]],[c[0],.04,-c[1]]])}
   const mid=[(q.A[0]+q.B[0])/2,(q.A[1]+q.B[1])/2];
   hits.carA.position.set(q.A[0],1.1,-q.A[1]);
   hits.carB.position.set(q.B[0],1.1,-q.B[1]);
   hits.site.position.set(mid[0],.9,-mid[1]+6.2);
   hits.vec.position.set(mid[0],4.2,-mid[1]-5.2);
  },
  observer(S,P){const q=xAt(S,P),c=[(q.A[0]+q.B[0])/2,(q.A[1]+q.B[1])/2];return {pos:[c[0]+2,P.lay===1?20:13,-c[1]+(P.lay===1?34:30)],look:[c[0],0,-c[1]]}},
  zoom(S,P){const e=xAt({t:XT+3},P),s0=xAt({t:0},P),xs=[e.A[0],e.B[0],s0.A[0],s0.B[0]],ns=[e.A[1],e.B[1],s0.A[1],s0.B[1]],cx=(Math.min(...xs)+Math.max(...xs))/2,cn=(Math.min(...ns)+Math.max(...ns))/2,ext=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ns)-Math.min(...ns))+12;return {pos:[cx,ext*1.15+8,-cn+ext*.08],look:[cx,0,-cn]}},
  ride(S,P){const q=xAt(S,P),K=xK(P),d=q.after&&K.vs>.01?[K.v[0]/K.vs,K.v[1]/K.vs]:K.aDir;return {pos:[q.A[0]-d[0]*1,1.5,-(q.A[1]-d[1]*1)+.4],look:[q.A[0]+d[0]*14,1.0,-(q.A[1]+d[1]*14)]}}
 };
}

/* ======================= 4. RECOIL PHYSICS ======================= */
const RTC=.6, RVREL=3.0;
function rNames(scn,A){
 if(scn===0)return A?{a:'المتزلّج '+LRI('A'),b:'المتزلّج '+LRI('B'),sa:'متزلّج '+LRI('A'),sb:'متزلّج '+LRI('B')}:{a:'Skater A',b:'Skater B',sa:'Skater A',sb:'Skater B'};
 if(scn===1)return A?{a:'رائد الفضاء',b:'الغاز',sa:'رائد الفضاء',sb:'الغاز'}:{a:'Astronaut',b:'Gas',sa:'Astro',sb:'Gas'};
 return A?{a:'الشخص',b:'القارب',sa:'الشخص',sb:'القارب'}:{a:'Person',b:'Boat',sa:'Person',sb:'Boat'};
}
function rK(P){
 if(P.scn===1){const m1=P.m1,m2=P.mg/1000,v2=P.vg,v1=-(m2*v2)/m1;return {scn:1,m1,m2,v1,v2,p1:m1*v1,p2:m2*v2,k1:ke(m1,v1),k2:ke(m2,v2)}}
 const m1=P.m1,m2=P.m2,M=m1+m2;
 if(P.scn===0){const v1=-(m2/M)*RVREL,v2=(m1/M)*RVREL;return {scn:0,m1,m2,v1,v2,p1:m1*v1,p2:m2*v2,k1:ke(m1,v1),k2:ke(m2,v2)}}
 const v1=(m2/M)*RVREL,v2=-(m1/M)*RVREL;return {scn:2,m1,m2,v1,v2,p1:m1*v1,p2:m2*v2,k1:ke(m1,v1),k2:ke(m2,v2)};
}
function rState(P){
 const K=rK(P);
 const fly=K.scn===0?Math.min(2.8,4.0/Math.max(Math.abs(K.v1),Math.abs(K.v2),.2)):K.scn===1?Math.min(4.2,Math.max(2.2,1.8/Math.max(Math.abs(K.v1),.12))):Math.min(1.8,3.0/Math.max(Math.abs(K.v1),.3),3.4/Math.max(Math.abs(K.v2),.3));
 return {t:0,tc:RTC,fly,end:RTC+fly,done:false,lang:moLang,rects:{},geo:null};
}
function rAt(S,P){
 const K=rK(P),t=S.t,after=t>=S.tc,dt=after?t-S.tc:0;
 if(K.scn===0)return {after,dt,x1:-.35+(after?K.v1*dt:0),x2:.35+(after?K.v2*dt:0),y1:0,v1:after?K.v1:0,v2:after?K.v2:0};
 if(K.scn===1)return {after,dt,x1:after?K.v1*dt:0,x2:after?Math.min(6.5,.55+dt*4.8):.55,y1:0,v1:after?K.v1:0,v2:after?K.v2:0};
 const u=after?Math.min(1,dt/Math.max(S.fly,.1)):0,arc=.58*4*u*(1-u);
 return {after,dt,x1:-.15+(after?K.v1*dt:0),x2:-1.1+(after?K.v2*dt:0),y1:arc,v1:after?K.v1:0,v2:after?K.v2:0};
}
function skaterMesh(TH,col,faceRight){const g=person(TH,col,false),bl=new TH.MeshStandardMaterial({color:0xd8e0e6,metalness:.85,roughness:.2});[-.1,.1].forEach(z=>{const s=new TH.Mesh(new TH.BoxGeometry(.34,.04,.03),bl);s.position.set(0,.02,z);g.add(s)});g.rotation.y=faceRight?0:Math.PI;return g}
function astroMesh(TH){
 const g=new TH.Group(),suit=new TH.MeshStandardMaterial({color:0xedf2f7,roughness:.55}),blue=new TH.MeshStandardMaterial({color:0x2f6fd0,roughness:.45}),pack=new TH.MeshStandardMaterial({color:0xcbd5e1,roughness:.6}),visor=new TH.MeshStandardMaterial({color:0xd4a024,metalness:.75,roughness:.18}),noz=new TH.MeshStandardMaterial({color:0x475569,metalness:.6,roughness:.35});
 [-.11,.11].forEach(z=>{const l=new TH.Mesh(new TH.BoxGeometry(.16,.76,.16),suit);l.position.set(0,.42,z);g.add(l)});
 const torso=new TH.Mesh(new TH.BoxGeometry(.36,.68,.46),suit);torso.position.y=1.14;g.add(torso);
 const stripe=new TH.Mesh(new TH.BoxGeometry(.38,.12,.48),blue);stripe.position.y=1.18;g.add(stripe);
 const plss=new TH.Mesh(new TH.BoxGeometry(.22,.58,.38),pack);plss.position.set(-.26,1.18,0);g.add(plss);
 const helm=new TH.Mesh(new TH.SphereGeometry(.2,18,14),suit);helm.position.y=1.66;g.add(helm);
 const vis=new TH.Mesh(new TH.SphereGeometry(.155,16,12),visor);vis.position.set(.09,1.67,0);g.add(vis);
 [-.22,.22].forEach(z=>{const a=new TH.Mesh(new TH.BoxGeometry(.48,.13,.13),suit);a.position.set(.24,1.08,z);g.add(a)});
 const gun=new TH.Mesh(new TH.CylinderGeometry(.045,.075,.28,12),noz);gun.rotation.z=-Math.PI/2;gun.position.set(.56,1.08,0);g.add(gun);
 g.userData.stripe=stripe;return g;
}
function boatMesh(TH){
 const g=new TH.Group(),hullM=new TH.MeshStandardMaterial({color:0x1e8a55,roughness:.55}),woodM=new TH.MeshStandardMaterial({color:0xa47148,roughness:.8});
 const base=new TH.Mesh(new TH.BoxGeometry(2.25,.30,1.04),hullM);base.position.y=.13;g.add(base);
 const prow=new TH.Mesh(new TH.BoxGeometry(.46,.28,.76),hullM);prow.position.set(1.28,.14,0);g.add(prow);
 const tip=new TH.Mesh(new TH.BoxGeometry(.28,.24,.44),hullM);tip.position.set(1.56,.15,0);g.add(tip);
 const deck=new TH.Mesh(new TH.BoxGeometry(.55,.06,.78),woodM);deck.position.set(1.30,.30,0);g.add(deck);
 [-.5,.5].forEach(z=>{const side=new TH.Mesh(new TH.BoxGeometry(2.28,.20,.07),woodM);side.position.set(0,.33,z);g.add(side)});
 const stern=new TH.Mesh(new TH.BoxGeometry(.08,.22,1.04),woodM);stern.position.set(-1.12,.33,0);g.add(stern);
 [-.48,.32].forEach(x=>{const seat=new TH.Mesh(new TH.BoxGeometry(.28,.06,.94),woodM);seat.position.set(x,.26,0);g.add(seat)});
 g.userData.hull=hullM;return g;
}

function makeRec3(tapCb){
 const g={},hits={};
 return {fov:()=>44,tap:tapCb,
  build(TH,sc){
   lights(TH,sc);
   g.iceGrp=new TH.Group();g.ice=new TH.Mesh(new TH.PlaneGeometry(24,12),new TH.MeshStandardMaterial({color:0xdfeef5,roughness:.12,metalness:.1}));g.ice.rotation.x=-Math.PI/2;g.iceGrp.add(g.ice);
   const board=new TH.Mesh(new TH.BoxGeometry(24,1.1,.2),new TH.MeshStandardMaterial({color:0xf1f5f9,roughness:.7}));board.position.set(0,.55,-3.2);g.iceGrp.add(board);
   const rail=new TH.Mesh(new TH.BoxGeometry(24,.12,.26),new TH.MeshStandardMaterial({color:0xc94a3c,roughness:.5}));rail.position.set(0,1.12,-3.2);g.iceGrp.add(rail);
   for(let v=-4;v<=4;v+=2){const lb=label3(TH,(v>0?'+':'')+v+' m','#13232b',.38);lb.position.set(v,.45,-2.8);g.iceGrp.add(lb)}
   g.sk1=skaterMesh(TH,0x2f6fd0,true);g.sk2=skaterMesh(TH,0x1e8a55,false);g.iceGrp.add(g.sk1,g.sk2);
   g.burst=new TH.Mesh(new TH.RingGeometry(.08,.36,24),new TH.MeshBasicMaterial({color:0xf59e0b,side:TH.DoubleSide,transparent:true,opacity:.8}));g.burst.position.set(0,1.02,0);g.burst.visible=false;g.iceGrp.add(g.burst);
   sc.add(g.iceGrp);
   g.spaGrp=new TH.Group();
   g.spaGrp.add(new TH.Mesh(new TH.SphereGeometry(40,24,16),new TH.MeshBasicMaterial({color:0x0a111d,side:TH.BackSide})));
   const stM=new TH.InstancedMesh(new TH.SphereGeometry(.055,6,6),new TH.MeshBasicMaterial({color:0xf8fafc}),140),m4=new TH.Matrix4();
   for(let i=0;i<140;i++){const th=(i*2.39996)%6.283,ph=Math.acos(1-2*(i+.5)/140),r=22+(i%7);m4.makeTranslation(r*Math.sin(ph)*Math.cos(th),r*Math.cos(ph),r*Math.sin(ph)*Math.sin(th));stM.setMatrixAt(i,m4)}
   g.spaGrp.add(stM);
   const earth=new TH.Mesh(new TH.SphereGeometry(14,32,20),new TH.MeshStandardMaterial({color:0x1b6ca8,roughness:.75}));earth.position.set(0,-16.5,-8);g.spaGrp.add(earth);
   g.astro=astroMesh(TH);g.spaGrp.add(g.astro);
   g.cone=new TH.Mesh(new TH.ConeGeometry(.42,2.2,16,1,true),new TH.MeshBasicMaterial({color:0x34d399,transparent:true,opacity:.38,side:TH.DoubleSide}));g.cone.rotation.z=Math.PI/2;g.cone.visible=false;g.spaGrp.add(g.cone);
   g.puffs=Array.from({length:22},()=>{const sp=new TH.Mesh(new TH.SphereGeometry(.09,10,8),new TH.MeshBasicMaterial({color:0x6ee7b7,transparent:true,opacity:.85}));sp.visible=false;g.spaGrp.add(sp);return sp});
   sc.add(g.spaGrp);
   g.boaGrp=new TH.Group();g.water=new TH.Mesh(new TH.PlaneGeometry(32,16),new TH.MeshStandardMaterial({color:0x5bb2d6,roughness:.2,metalness:.1}));g.water.rotation.x=-Math.PI/2;g.boaGrp.add(g.water);
   const dockM=new TH.MeshStandardMaterial({color:0x8b5e3c,roughness:.85}),pilM=new TH.MeshStandardMaterial({color:0x5c3d24,roughness:.9});
   const deck=new TH.Mesh(new TH.BoxGeometry(4.4,.18,2.6),dockM);deck.position.set(3.8,.38,0);g.boaGrp.add(deck);
   for(let px=1.9;px<=5.6;px+=1.2)[-1.05,1.05].forEach(pz=>{const p=new TH.Mesh(new TH.CylinderGeometry(.1,.1,1.1,10),pilM);p.position.set(px,-.1,pz);g.boaGrp.add(p)});
   g.boat=boatMesh(TH);g.boaGrp.add(g.boat);g.jumper=person(TH,0x2f6fd0,true);g.boaGrp.add(g.jumper);
   g.wake=new TH.Mesh(new TH.RingGeometry(.2,.55,20),new TH.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.4,side:TH.DoubleSide}));g.wake.rotation.x=-Math.PI/2;g.wake.position.y=.02;g.wake.visible=false;g.boaGrp.add(g.wake);
   sc.add(g.boaGrp);
   const A3=c=>{const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,c,.28,.2);a.visible=false;sc.add(a);return a};
   g.a1=A3(0x2f6fd0);g.a2=A3(0x1e8a55);
   g.l1=label3(TH,'50 kg','#13232b',.38);g.l2=label3(TH,'100 kg','#13232b',.38);
   g.v1=label3(TH,'0 m/s','#2f6fd0',.36);g.v2=label3(TH,'0 m/s','#1e8a55',.36);
   sc.add(g.l1,g.l2,g.v1,g.v2);
   addHit(TH,sc,hits,'obj1',1.1,1.9,1.0);
   addHit(TH,sc,hits,'obj2',1.3,1.8,1.1);
   addHit(TH,sc,hits,'push',.95,1.1,1.0);
   addHit(TH,sc,hits,'bars',1.8,1.0,1.0);
   window.__mo3dScene.recoil3d={scene:sc,hits};
  },
  update(TH,S,P,C){
   const K=rK(P),q=rAt(S,P),dark=C.dark||K.scn===1;
   const ink=dark?'#edf4f7':'#13232b',bg=dark?'rgba(15,24,34,.82)':'rgba(255,255,255,.88)';
   const caHex=dark?'#6db3ff':'#1d5bbf',cbHex=dark?'#5eead4':'#157a47';
   g.iceGrp.visible=K.scn===0;g.spaGrp.visible=K.scn===1;g.boaGrp.visible=K.scn===2;
   g.ice.material.color.set(C.dark?'#3d4e59':'#dfeef5');g.water.material.color.set(C.dark?'#183a4d':'#5bb2d6');
   if(K.scn===0){
    const s1=moClamp(Math.cbrt(K.m1/65),.82,1.22),s2=moClamp(Math.cbrt(K.m2/65),.82,1.25);
    g.sk1.position.set(q.x1,0,0);g.sk1.scale.set(s1,s1,s1);g.sk2.position.set(q.x2,0,0);g.sk2.scale.set(s2,s2,s2);
    const pushFlash=q.after&&q.dt<.35;g.burst.visible=pushFlash;
    if(pushFlash){const f=q.dt/.35;g.burst.scale.set(1+f*2,1+f*2,1);g.burst.material.opacity=.8*(1-f)}
    if(q.after){setArrow(TH,g.a1,q.x1,1.95*s1,0,-1,0,Math.min(1.8,.4+Math.abs(K.v1)*.42));setArrow(TH,g.a2,q.x2,1.95*s2,0,1,0,Math.min(1.8,.4+Math.abs(K.v2)*.42));
     relabel(g.v1,sgn(K.v1,2)+' m/s',caHex,bg);g.v1.position.set(q.x1-.45,2.28*s1,0);g.v1.visible=true;relabel(g.v2,sgn(K.v2,2)+' m/s',cbHex,bg);g.v2.position.set(q.x2+.45,2.28*s2,0);g.v2.visible=true}
    else g.a1.visible=g.a2.visible=g.v1.visible=g.v2.visible=false;
    relabel(g.l1,K.m1+' kg',ink,bg);g.l1.position.set(q.x1,.35,.55);g.l1.visible=true;
    relabel(g.l2,K.m2+' kg',ink,bg);g.l2.position.set(q.x2,.35,.55);g.l2.visible=true;
    hits.obj1.position.set(q.x1,1.0,0);hits.obj2.position.set(q.x2,1.0,0);hits.push.position.set(0,1.0,0);hits.bars.position.set(2.4,1.0,-2.6);
   }else if(K.scn===1){
    g.astro.position.set(q.x1,0,0);
    const firing=q.after&&q.dt<1.4;g.cone.visible=firing;
    if(firing){const pulse=1+.12*Math.sin(q.dt*45);g.cone.position.set(q.x1+1.72,1.08,0);g.cone.scale.set(pulse,1,pulse);g.cone.material.opacity=Math.max(.08,.48*(1-q.dt/1.6))}
    g.puffs.forEach((sp,i)=>{if(!q.after){sp.visible=false;return}const age=q.dt-i*.035;if(age<0||age>1.8){sp.visible=false;return}sp.visible=true;const spd=2.8+P.vg/320,dist=.68+age*spd;sp.position.set(q.x1+dist,1.08+(i%5-2)*.09*(1+age*1.4),((i*7)%5-2)*.07*(1+age*1.2));const sc=.8+age*1.8;sp.scale.set(sc,sc,sc);sp.material.opacity=Math.max(0,.85*(1-age/1.8))});
    if(q.after){setArrow(TH,g.a1,q.x1,2.05,0,-1,0,Math.min(1.6,.55+Math.abs(K.v1)*.75));setArrow(TH,g.a2,q.x1+.75,1.08,.25,1,0,Math.min(2.1,.8+P.vg/900));
     relabel(g.v1,sgn(K.v1,2)+' m/s',caHex,bg);g.v1.position.set(q.x1-.55,2.42,0);g.v1.visible=true;relabel(g.v2,'+'+K.v2+' m/s',cbHex,bg);g.v2.position.set(q.x1+2.05,1.55,.25);g.v2.visible=true}
    else g.a1.visible=g.a2.visible=g.v1.visible=g.v2.visible=false;
    relabel(g.l1,K.m1+' kg',ink,bg);g.l1.position.set(q.x1,.18,.55);g.l1.visible=true;relabel(g.l2,moLang==='ar'?'غاز '+LRI(P.mg+' g'):P.mg+' g gas',cbHex,bg);g.l2.position.set(q.x1+1.5,.62,.45);g.l2.visible=q.after;
    hits.obj1.position.set(q.x1,1.05,0);hits.obj2.position.set(q.x1+1.65,1.08,0);hits.push.position.set(q.x1+.65,1.8,0);hits.bars.position.set(0,-.2,-1.8);
   }else{
    const bs=moClamp(Math.cbrt(K.m2/140),.85,1.22);g.boat.position.set(q.x2,0,0);g.boat.scale.set(bs,1,bs);g.jumper.position.set(q.x1,.28+q.y1,0);
    g.wake.visible=q.after;if(q.after){const wf=Math.min(1,q.dt/1.5);g.wake.position.set(q.x2+1.2,.02,0);g.wake.scale.set(1+wf*1.4,1+wf*1.4,1);g.wake.material.opacity=.45*(1-wf*.6)}
    if(q.after){setArrow(TH,g.a1,q.x1,2.2+q.y1,0,1,0,Math.min(1.6,.4+Math.abs(K.v1)*.45));setArrow(TH,g.a2,q.x2,1.05,0,-1,0,Math.min(1.6,.4+Math.abs(K.v2)*.45));
     relabel(g.v1,sgn(K.v1,2)+' m/s',caHex,bg);g.v1.position.set(q.x1+.55,2.52+q.y1,0);g.v1.visible=true;relabel(g.v2,sgn(K.v2,2)+' m/s',cbHex,bg);g.v2.position.set(q.x2-.55,1.42,0);g.v2.visible=true}
    else g.a1.visible=g.a2.visible=g.v1.visible=g.v2.visible=false;
    relabel(g.l1,K.m1+' kg',ink,bg);g.l1.position.set(q.x1,.7+q.y1,.55);g.l1.visible=true;relabel(g.l2,K.m2+' kg',ink,bg);g.l2.position.set(q.x2,.2,.85);g.l2.visible=true;
    hits.obj1.position.set(q.x1,1.1+q.y1,0);hits.obj2.position.set(q.x2,.35,0);hits.push.position.set(1.5,.6,0);hits.bars.position.set(3.4,.8,0);
   }
  },
  observer(S,P){if(P.scn===1)return {pos:[.2,1.8,6.4],look:[.2,1.0,0]};if(P.scn===2)return {pos:[.5,2.6,8.4],look:[.5,.7,0]};return {pos:[0,2.5,9.6],look:[0,.9,0]}},
  zoom(S,P){const q=rAt(S,P);if(P.scn===1)return {pos:[q.x1+.6,1.5,3.8],look:[q.x1+.3,1.1,0]};if(P.scn===2)return {pos:[(q.x1+q.x2)/2,1.6,4.8],look:[(q.x1+q.x2)/2,.7,0]};return {pos:[0,1.6,4.8],look:[0,.95,0]}},
  ride(S,P){const q=rAt(S,P);if(P.scn===1)return {pos:[q.x1+.15,1.65,.12],look:[q.x1+6,1.1,0]};if(P.scn===2)return {pos:[q.x1+.15,1.85+q.y1,0],look:[q.x1+6,.8,0]};return {pos:[q.x1+.2,1.55,0],look:[q.x2+2,1.1,0]}}
 };
}

/* ======================= 5. SPINNING SKATER PHYSICS ======================= */
function spK(P){const w1=P.f1*TAU,L=P.I1*w1,w2=L/P.I2,f2=w2/TAU;return {I1:P.I1,f1:P.f1,w1,I2:P.I2,f2,w2,L}}
function spState(){return {t:0,tc:.9,tr:.85,end:3.0,ang:0,live:false,lang:moLang,rects:{},geo:null}}
function spAt(S,P){
 const K=spK(P),same=Math.abs(P.I2-P.I1)<1e-6;let curI=P.I2;
 if(!S.live&&!same){if(S.t<S.tc)curI=P.I1;else if(S.t<S.tc+S.tr){const r=(S.t-S.tc)/S.tr;curI=P.I1+(P.I2-P.I1)*(r*r*(3-2*r))}else curI=P.I2}
 const w=K.L/curI,f=w/TAU,ext=moClamp((curI-.22)/.85,0,1);
 return {curI,w,f,L:K.L,ext,after:S.live||same||S.t>=S.tc};
}
function spinSkaterMesh(TH){
 const g=new TH.Group(),sk=new TH.MeshStandardMaterial({color:0xd2a478,roughness:.55}),dress=new TH.MeshStandardMaterial({color:0x2f6fd0,roughness:.42,metalness:.1}),sash=new TH.MeshStandardMaterial({color:0xf59e0b,roughness:.38,metalness:.15}),hair=new TH.MeshStandardMaterial({color:0x2c221e,roughness:.7}),tight=new TH.MeshStandardMaterial({color:0x252d36,roughness:.6}),boot=new TH.MeshStandardMaterial({color:0xf8fafc,roughness:.4}),blade=new TH.MeshStandardMaterial({color:0xd8e0e6,metalness:.9,roughness:.18}),mit=new TH.MeshStandardMaterial({color:0xe07b00,roughness:.45});
 const legL=new TH.Group();legL.position.set(-.09,.82,0);const lM=new TH.Mesh(new TH.CylinderGeometry(.06,.048,.76,12),tight);lM.position.y=-.38;legL.add(lM);const bL=new TH.Mesh(new TH.BoxGeometry(.10,.12,.22),boot);bL.position.set(0,-.74,.04);legL.add(bL);const blL=new TH.Mesh(new TH.BoxGeometry(.025,.035,.32),blade);blL.position.set(0,-.80,.04);legL.add(blL);g.add(legL);
 const legR=new TH.Group();legR.position.set(.09,.82,0);const rM=new TH.Mesh(new TH.CylinderGeometry(.06,.048,.76,12),tight);rM.position.y=-.38;legR.add(rM);const bR=new TH.Mesh(new TH.BoxGeometry(.10,.12,.22),boot);bR.position.set(0,-.74,.04);legR.add(bR);const blR=new TH.Mesh(new TH.BoxGeometry(.025,.035,.32),blade);blR.position.set(0,-.80,.04);legR.add(blR);g.add(legR);
 const torso=new TH.Mesh(new TH.CylinderGeometry(.16,.13,.56,16),dress);torso.position.y=1.18;g.add(torso);
 const skirt=new TH.Mesh(new TH.ConeGeometry(.30,.36,20),dress);skirt.position.y=.88;g.add(skirt);
 const trim=new TH.Mesh(new TH.TorusGeometry(.27,.022,10,24),sash);trim.rotation.x=Math.PI/2;trim.position.y=.72;g.add(trim);
 const belt=new TH.Mesh(new TH.TorusGeometry(.14,.022,10,24),sash);belt.rotation.x=Math.PI/2;belt.position.y=1.04;g.add(belt);
 const emblem=new TH.Mesh(new TH.CylinderGeometry(.055,.055,.02,16),sash);emblem.rotation.x=Math.PI/2;emblem.position.set(0,1.26,.15);g.add(emblem);
 const head=new TH.Mesh(new TH.SphereGeometry(.145,18,14),sk);head.position.y=1.64;g.add(head);
 const cap=new TH.Mesh(new TH.SphereGeometry(.152,16,12,0,TAU,0,Math.PI*.55),hair);cap.position.y=1.65;cap.rotation.x=-.35;g.add(cap);
 const bun=new TH.Mesh(new TH.SphereGeometry(.07,12,10),hair);bun.position.set(0,1.72,-.15);g.add(bun);
 const makeArm=side=>{const sh=new TH.Group();sh.position.set(side*.20,1.40,0);const ua=new TH.Mesh(new TH.CylinderGeometry(.048,.042,.34,10),dress);ua.rotation.z=Math.PI/2;ua.position.x=side*.17;sh.add(ua);const el=new TH.Group();el.position.set(side*.34,0,0);const fa=new TH.Mesh(new TH.CylinderGeometry(.04,.034,.30,10),sk);fa.rotation.z=Math.PI/2;fa.position.x=side*.15;el.add(fa);const hd=new TH.Mesh(new TH.SphereGeometry(.075,14,10),mit);hd.position.x=side*.32;el.add(hd);sh.add(el);g.add(sh);return {sh,el}};
 const armL=makeArm(-1),armR=makeArm(1);g.userData={dress,sash,armL,armR,legR};return g;
}
function makeSpn3(tapCb){
 const g={},hits={};
 return {fov:()=>42,tap:tapCb,
  build(TH,sc){
   lights(TH,sc);
   g.ice=new TH.Mesh(new TH.CircleGeometry(6.5,48),new TH.MeshStandardMaterial({color:0xdfeef5,roughness:.12,metalness:.1}));g.ice.rotation.x=-Math.PI/2;sc.add(g.ice);
   [1.2,2.4,3.8].forEach((r,i)=>{const rg=new TH.Mesh(new TH.RingGeometry(r-.025,r+.025,48),new TH.MeshBasicMaterial({color:i===0?0xc94a3c:0x94b8cc,side:TH.DoubleSide,transparent:true,opacity:.55}));rg.rotation.x=-Math.PI/2;rg.position.y=.005;sc.add(rg)});
   const wall=new TH.Mesh(new TH.CylinderGeometry(6.5,6.5,1.0,48,1,true),new TH.MeshStandardMaterial({color:0xf1f5f9,roughness:.7,side:TH.BackSide}));wall.position.y=.5;sc.add(wall);
   const rail=new TH.Mesh(new TH.TorusGeometry(6.5,.07,10,48),new TH.MeshStandardMaterial({color:0xc94a3c,roughness:.5}));rail.rotation.x=Math.PI/2;rail.position.y=1.0;sc.add(rail);
   g.axis=dashLine(TH,0xe07b00,2);setLine(g.axis,[[0,0,0],[0,1.90,0]]);sc.add(g.axis);
   g.skater=spinSkaterMesh(TH);sc.add(g.skater);
   g.ringGrp=new TH.Group();g.ringGrp.position.y=.035;
   g.ring=new TH.Mesh(new TH.TorusGeometry(1,.028,10,48),new TH.MeshBasicMaterial({color:0x1e8a55,transparent:true,opacity:.78}));g.ring.rotation.x=Math.PI/2;g.ringGrp.add(g.ring);
   g.chevs=[0,1,2].map(i=>{const a=i*TAU/3,c=new TH.Mesh(new TH.ConeGeometry(.09,.24,8),new TH.MeshBasicMaterial({color:0x1e8a55}));c.position.set(Math.cos(a),.02,-Math.sin(a));c.rotation.order='YXZ';c.rotation.y=a;c.rotation.x=-Math.PI/2;g.ringGrp.add(c);return c});
   sc.add(g.ringGrp);
   g.lArr=new TH.ArrowHelper(new TH.Vector3(0,1,0),new TH.Vector3(0,1.92,0),1.0,0xe07b00,.24,.16);sc.add(g.lArr);
   g.lLab=label3(TH,'L = 7.9 kg·m²/s','#b86b00',.34);g.lLab.scale.set(1.22,.34,1);
   g.wLab=label3(TH,'ω = 15.7 rad/s','#157a47',.32);g.wLab.scale.set(1.12,.32,1);
   g.fLab=label3(TH,'2.5 rev/s','#1d5bbf',.30);g.fLab.scale.set(.95,.30,1);
   sc.add(g.lLab,g.wLab,g.fLab);
   addHit(TH,sc,hits,'body',.72,1.65,.72);
   addHit(TH,sc,hits,'arms',.85,.65,.85);
   addHit(TH,sc,hits,'angL',.95,1.0,.95);
   window.__mo3dScene.spin3d={scene:sc,hits};
  },
  update(TH,S,P,C){
   const K=spK(P),q=spAt(S,P),dark=C.dark,bg=dark?'rgba(15,24,34,.84)':'rgba(255,255,255,.90)';
   const caHex=dark?'#6db3ff':'#1d5bbf',cbHex=dark?'#5eead4':'#157a47',brHex=dark?'#fbbf24':'#b45309';
   g.ice.material.color.set(dark?'#34444f':'#dfeef5');g.skater.rotation.y=S.ang;
   const e=q.ext,u=1-e;
   g.skater.userData.armL.sh.rotation.set(0,u*.45,u*1.12);g.skater.userData.armL.el.rotation.set(0,u*1.65,-u*.45);
   g.skater.userData.armR.sh.rotation.set(0,-u*.45,-u*1.12);g.skater.userData.armR.el.rotation.set(0,-u*1.65,u*.45);
   const legOut=Math.max(0,(e-.35)/.65);g.skater.userData.legR.rotation.set(-legOut*.25,0,legOut*.55);
   const radR=.48+e*.68;g.ringGrp.scale.set(radR,1,radR);g.ringGrp.rotation.y=S.ang;
   const lLen=Math.min(1.35,.42+K.L*.065);setArrow(TH,g.lArr,0,1.90,0,0,1,lLen);
   relabel(g.lLab,'L = '+nf(K.L,1)+' kg·m²/s',brHex,bg);g.lLab.position.set(.78,1.90+lLen*.72,0);
   relabel(g.wLab,'ω = '+nf(q.w,1)+' rad/s',cbHex,bg);g.wLab.position.set(radR+.48,.34,.2);
   relabel(g.fLab,fmtF(q.f)+' rev/s',caHex,bg);g.fLab.position.set(-radR-.42,.34,.2);
   hits.body.position.set(0,.88,0);
   hits.arms.position.set(.68+e*.22,1.35,.2);
   hits.angL.position.set(0,2.35,0);
  },
  observer(){return {pos:[0,2.2,5.3],look:[0,1.25,0]}},
  zoom(){return {pos:[0,1.9,3.4],look:[0,1.35,0]}},
  ride(){return {pos:[0,5.2,.6],look:[0,1.0,0]}}
 };
}

/* ======================= BIG 2D FLAT BOARD RENDERERS (≥ 94% board fill, ≥ 14 px labels) ======================= */
function drawBarBox(x,dX,dY,dW,dH,wide,title,metric,bars,A){
 x.fillStyle='#0b1920';x.strokeStyle='#365765';x.lineWidth=1.5;
 x.beginPath();x.roundRect?x.roundRect(dX,dY,dW,dH,10):x.rect(dX,dY,dW,dH);x.fill();x.stroke();
 x.fillStyle='#a8cdd2';x.font='700 14px '+uiFont;x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
 x.fillText(title,A?dX+dW-12:dX+12,dY+(wide?22:20),wide?dW-24:dW*.52);
 x.fillStyle='#e6f5f5';x.font=(wide?'700 20px ':'700 14px ')+'"IBM Plex Mono",monospace';
 x.direction='ltr';
 if(wide){x.textAlign=A?'right':'left';x.fillText(metric,A?dX+dW-12:dX+12,dY+48,dW-24)}
 else{x.textAlign=A?'left':'right';x.fillText(metric,A?dX+12:dX+dW-12,dY+20,dW*.46)}
 const maxV=Math.max(.01,...bars.map(b=>Math.abs(b.v)));
 const top=dY+(wide?76:42),step=wide?Math.min(54,(dH-88)/Math.max(1,bars.length)):Math.max(24,(dH-46)/Math.max(1,bars.length));
 bars.forEach((b,i)=>{
  const y=top+i*step,left=dX+12,bw=dW-24;if(y+14>dY+dH)return;
  x.font=(wide?'600 14px ':'600 13px ')+uiFont;x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';x.fillStyle='#dcebe5';
  x.fillText(b.lbl,A?left+bw:left,y,bw*.56);
  x.direction='ltr';x.textAlign=A?'left':'right';x.fillStyle=b.col;x.font=(wide?'700 14px ':'700 13px ')+'"IBM Plex Mono",monospace';
  x.fillText(b.txt,A?left:left+bw,y,bw*.42);
  x.fillStyle='#1f3c48';x.fillRect(left,y+6,bw,wide?9:6);
  const f=moClamp(Math.abs(b.v)/maxV,0,1);
  if(b.signed){
   const cx=left+bw/2,w=f*(bw/2);
   x.fillStyle=b.col;x.fillRect(b.v>=0?cx:cx-w,y+6,Math.max(3,w),wide?9:6);
   x.fillStyle='#88a8b2';x.fillRect(cx-1,y+4,2,wide?13:10);
  }else{x.fillStyle=b.col;x.fillRect(left,y+6,Math.max(3,bw*f),wide?9:6)}
 });
}

function drawFlat2D(baseId,x,V,C,S,P){
 const W=V.w,H=V.h,wide=W>=620,pad=wide?14:8,A=ar(S.lang);
 const fX=pad,fY=pad,fW=wide?(W*.63-pad*1.5):(W-pad*2),fH=wide?(H-pad*2):(H*.56-pad);
 const dX=wide?(fX+fW+pad):pad,dY=wide?pad:(fY+fH+pad),dW=wide?(W-dX-pad):(W-pad*2),dH=wide?(H-pad*2):(H-dY-pad);
 x.save();x.direction='ltr';
 x.fillStyle='#10222a';x.fillRect(0,0,W,H);
 x.fillStyle='#163440';x.fillRect(fX,fY,fW,fH);
 x.strokeStyle='#365765';x.lineWidth=1.5;x.strokeRect(fX,fY,fW,fH);
 S.geo={fX,fY,fW,fH,mainW:W-pad*2,mainH:H-pad*2};

 if(baseId==='stop'){
  const K=iK(P),q=iAt(S,P),egg=P.obj===1;
  if(!egg){
   const ry=fY+fH*(wide?.68:.58),xL=fX+24,xR=fX+fW-46,prog=moClamp((q.x+K.v)/(K.d+K.v||1),0,1),carX=xL+(xR-xL-80)*prog;
   x.fillStyle='#2a3e48';x.fillRect(fX+4,ry,fW-8,fH*.24);
   x.strokeStyle='#dcebe5';x.lineWidth=2;x.setLineDash([14,12]);x.beginPath();x.moveTo(fX+14,ry+fH*.12);x.lineTo(fX+fW-14,ry+fH*.12);x.stroke();x.setLineDash([]);
   if(wall(P)){x.fillStyle='#9a8f80';x.fillRect(xR+8,ry-78,24,78)}
   /* Big car */
   const cw=wide?128:84,ch=wide?46:32,cy=ry-ch-6;
   x.fillStyle='#3b82f6';x.beginPath();x.roundRect?x.roundRect(carX,cy,cw,ch,8):x.rect(carX,cy,cw,ch);x.fill();
   x.fillStyle='#93c5fd';x.fillRect(carX+cw*.22,cy-ch*.46,cw*.48,ch*.52);
   x.fillStyle='#18242b';x.beginPath();x.arc(carX+cw*.24,ry-6,wide?13:9,0,TAU);x.arc(carX+cw*.76,ry-6,wide?13:9,0,TAU);x.fill();
   /* Braking / crumple zone span */
   const zx=xL+(xR-xL)*moClamp((P.dt-.2)/29.8,0,1);
   x.strokeStyle='#f59e0b';x.lineWidth=3;x.beginPath();x.moveTo(xL,ry+32);x.lineTo(zx,ry+32);x.stroke();
   x.fillStyle='#e6f5f5';x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='center';
   x.fillText(`${P.m} kg · ${P.v} m/s`,carX+cw/2,cy-ch*.65);
   x.fillStyle='#fbbf24';x.fillText(`Δt = ${nf(P.dt,2)} s`,moClamp(zx,fX+64,fX+fW-64),ry+(wide?54:48));
   S.rects={obj:{x:carX+cw/2,y:cy+ch/2,w:cw+20,h:ch+44},zone:{x:moClamp(zx,fX+28,fX+fW-28),y:ry+32,val:P.dt,text:nf(P.dt,2)+' s'},area:{x:dX+dW/2,y:dY+dH/2,w:dW*.8,h:dH*.7}};
  }else{
   const flY=fY+fH*.78,topY=fY+32,cx=fX+fW*.5,yF=S.t<0?moClamp((S.t+EGGTF)/EGGTF,0,1):1,ey=topY+(flY-topY-28)*yF;
   x.fillStyle='#5c6e76';x.fillRect(fX+20,flY,fW-40,16);
   if(P.surf){x.fillStyle='#e9d5ff';x.beginPath();x.roundRect?x.roundRect(cx-68,flY-26,136,26,10):x.rect(cx-68,flY-26,136,26);x.fill()}
   x.fillStyle='#f8f0dc';x.beginPath();x.ellipse(cx,ey,wide?20:14,wide?27:19,0,0,TAU);x.fill();
   if(broke(P)&&q.ph===2){x.fillStyle='#fbbf24';x.beginPath();x.ellipse(cx,flY-4,34,9,0,0,TAU);x.fill()}
   x.fillStyle='#e6f5f5';x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='center';
   x.fillText('0.060 kg · h = 1.0 m',cx,fY+22);
   x.fillStyle='#fbbf24';x.fillText(P.surf?'Pillow Δt = 0.05 s':'Floor Δt = 0.002 s',cx,flY+34);
   S.rects={obj:{x:cx,y:ey,w:72,h:72},zone:{x:cx,y:flY-12,val:P.surf,text:P.surf?'pillow':'floor'},area:{x:dX+dW/2,y:dY+dH/2,w:dW*.8,h:dH*.7}};
  }
  /* Force-time graph with shaded Impulse area */
  x.fillStyle='#0b1920';x.strokeStyle='#365765';x.lineWidth=1.5;
  x.beginPath();x.roundRect?x.roundRect(dX,dY,dW,dH,10):x.rect(dX,dY,dW,dH);x.fill();x.stroke();
  x.fillStyle='#a8cdd2';x.font='700 14px '+uiFont;x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
  x.fillText(tr(S.lang,'Force vs time (area = Δp)','القوة مع الزمن (المساحة = Δp)'),A?dX+dW-12:dX+12,dY+20,wide?dW-24:dW*.56);
  x.direction='ltr';x.fillStyle='#ff8a80';x.font='700 14px "IBM Plex Mono",monospace';
  if(!wide){x.textAlign=A?'left':'right';x.fillText('F = '+sciN(K.F)+' N',A?dX+12:dX+dW-12,dY+20,dW*.42)}
  const gx=dX+18,gy=dY+(wide?46:32),gw=dW-36,gh=dH-(wide?100:46);
  const wFrac=moClamp(Math.log10(K.dt/.001)/4.6,.14,.85),hFrac=moClamp(Math.log10(Math.abs(K.F)/2)/5.6,.22,.92);
  x.strokeStyle='#647f8a';x.lineWidth=1.5;x.beginPath();x.moveTo(gx,gy);x.lineTo(gx,gy+gh);x.lineTo(gx+gw,gy+gh);x.stroke();
  x.fillStyle='rgba(248,113,113,.32)';x.fillRect(gx,gy,gw*wFrac,gh*hFrac);
  x.strokeStyle='#ff7b73';x.lineWidth=2.5;x.strokeRect(gx,gy,gw*wFrac,gh*hFrac);
  x.fillStyle='#e6f5f5';x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='left';
  if(wide){x.fillText('Δp = '+sciN(K.dp)+' kg·m/s',gx,dY+dH-34);x.fillStyle='#ff8a80';x.fillText('F = '+sciN(K.F)+' N',gx,dY+dH-12)}
  else{x.fillText('Δp = '+sciN(K.dp)+' kg·m/s',gx+6,gy+gh-6)}
 }else if(baseId==='track'){
  const K=cK(P),q=tAt(S,P),ty=fY+fH*.62,sc=(fW-48)/(2*TE),X=v=>fX+fW/2+v*sc;
  x.fillStyle='#47626e';x.fillRect(fX+18,ty,fW-36,10);
  const cw=Math.max(46,TL*sc),ch=wide?52:38;
  const x1=moClamp(X(q.x1),fX+cw/2+14,fX+fW-cw/2-14),x2=moClamp(X(q.x2),fX+cw/2+14,fX+fW-cw/2-14);
  x.fillStyle='#3b82f6';x.fillRect(x1-cw/2,ty-ch,cw,ch);
  x.fillStyle='#22c55e';x.fillRect(x2-cw/2,ty-ch,cw,ch);
  x.fillStyle='#e6f5f5';x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='center';
  x.fillText(nf(K.m1,1)+' kg',x1,ty-ch/2+5);x.fillText(nf(K.m2,1)+' kg',x2,ty-ch/2+5);
  if(Math.abs(q.v1)>.05){const l=Math.sign(q.v1)*Math.min(72,24+Math.abs(q.v1)*18);arrow(x,x1,ty-ch-16,x1+l,ty-ch-16,'#60a5fa',3);x.fillStyle='#93c5fd';x.fillText(nf(q.v1,1)+' m/s',x1+l/2,ty-ch-26)}
  if(Math.abs(q.v2)>.05){const l=Math.sign(q.v2)*Math.min(72,24+Math.abs(q.v2)*18);arrow(x,x2,ty-ch-16,x2+l,ty-ch-16,'#4ade80',3);x.fillStyle='#86efac';x.fillText(nf(q.v2,1)+' m/s',x2+l/2,ty-ch-26)}
  /* Bounciness e drag rail below track */
  const bL=fX+40,bR=fX+fW-40,by=fY+fH-28,bx=bL+(bR-bL)*P.e;
  x.strokeStyle='#647f8a';x.lineWidth=3;x.beginPath();x.moveTo(bL,by);x.lineTo(bR,by);x.stroke();
  x.fillStyle='#fbbf24';x.fillText(`e = ${nf(P.e,2)}`,moClamp(bx,fX+58,fX+fW-58),by-16);
  S.rects={cart1:{x:x1,y:ty-ch/2,w:cw+16,h:ch+24},cart2:{x:x2,y:ty-ch/2,w:cw+16,h:ch+24},bumper:{x:bx,y:by,val:P.e,text:'e = '+nf(P.e,2)},bars:{x:dX+dW/2,y:dY+dH/2,w:dW*.8,h:dH*.7}};
  const pb=K.m1*K.u1+K.m2*K.u2,pa=K.m1*K.v1+K.m2*K.v2,kb=ke(K.m1,K.u1)+ke(K.m2,K.u2),ka=ke(K.m1,K.v1)+ke(K.m2,K.v2);
  drawBarBox(x,dX,dY,dW,dH,wide,tr(S.lang,'Momentum & KE','الزخم والطاقة الحركية'),`p = ${nf(pb,1)} kg·m/s`,[
   {lbl:tr(S.lang,'Total p before','الزخم قبل'),v:pb,txt:nf(pb,2)+' kg·m/s',col:'#60a5fa',signed:true},
   {lbl:tr(S.lang,'Total p after','الزخم بعد'),v:pa,txt:nf(pa,2)+' kg·m/s',col:'#38bdf8',signed:true},
   ...(wide?[{lbl:tr(S.lang,'KE before','KE قبل'),v:kb,txt:nf(kb,2)+' J',col:'#4ade80'},{lbl:tr(S.lang,'KE after','KE بعد'),v:ka,txt:nf(ka,2)+' J',col:'#fbbf24'}]:[])
  ],A);
 }else if(baseId==='crash'){
  const K=xK(P),q=xAt(S,P),cx=fX+fW*.5,cy=fY+fH*.52,sc=Math.min(fW,fH)/95;
  /* Ice roads */
  x.fillStyle='#2a4450';x.fillRect(fX+6,cy-22,fW-12,44);
  if(P.lay===1)x.fillRect(cx-22,fY+6,44,fH-12);
  const ax=moClamp(cx+q.A[0]*sc,fX+34,fX+fW-34),ay=moClamp(cy-q.A[1]*sc,fY+34,fY+fH-34);
  const bx=moClamp(cx+q.B[0]*sc,fX+34,fX+fW-34),by=moClamp(cy-q.B[1]*sc,fY+34,fY+fH-34);
  const rA=wide?26:19;
  x.fillStyle='#3b82f6';x.beginPath();x.roundRect?x.roundRect(ax-rA,ay-rA*.7,rA*2,rA*1.4,6):x.rect(ax-rA,ay-rA*.7,rA*2,rA*1.4);x.fill();
  x.fillStyle='#22c55e';x.beginPath();x.roundRect?x.roundRect(bx-rA,by-rA*.7,rA*2,rA*1.4,6):x.rect(bx-rA,by-rA*.7,rA*2,rA*1.4);x.fill();
  x.fillStyle='#ffffff';x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='center';
  x.fillText('A',ax,ay+5);x.fillText('B',bx,by+5);
  x.fillStyle='#e6f5f5';x.fillText(`${P.mA} kg · ${P.vA} m/s`,moClamp(ax,fX+84,fX+fW-84),Math.max(fY+22,ay-28));
  x.fillStyle='#86efac';x.fillText(`${P.mB} kg · ${P.vB} m/s`,moClamp(bx,fX+84,fX+fW-84),Math.min(fY+fH-12,by+34));
  S.rects={carA:{x:ax,y:ay,val:P.vA,text:P.vA+' m/s'},carB:{x:bx,y:by,w:64,h:52},site:{x:cx,y:cy,w:64,h:64},vec:{x:dX+dW/2,y:dY+dH/2,w:dW*.8,h:dH*.7}};
  /* Tip-to-tail momentum vector box */
  x.fillStyle='#0b1920';x.strokeStyle='#365765';x.lineWidth=1.5;
  x.beginPath();x.roundRect?x.roundRect(dX,dY,dW,dH,10):x.rect(dX,dY,dW,dH);x.fill();x.stroke();
  x.fillStyle='#a8cdd2';x.font='700 14px '+uiFont;x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
  x.fillText(tr(S.lang,'Tip-to-tail momentum','جمع الزخم رأسًا بذيل'),A?dX+dW-12:dX+12,dY+20,wide?dW-24:dW*.52);
  x.direction='ltr';x.fillStyle='#fbbf24';x.font='700 14px "IBM Plex Mono",monospace';
  const vTxt=nf(K.vs,1)+' m/s '+dirW(K.v[0],K.v[1],'en');
  if(!wide){x.textAlign=A?'left':'right';x.fillText(vTxt,A?dX+12:dX+dW-12,dY+20,dW*.46)}
  const two=P.lay===1,pts=[[0,0],K.pA,K.p],xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const mnx=Math.min(...xs),mxx=Math.max(...xs),mny=Math.min(...ys),mxy=Math.max(...ys);
  const vw=dW-44,vh=dH-(wide?104:46),vs=Math.min(vw/Math.max(1,mxx-mnx),vh/Math.max(1,mxy-mny));
  const ox=dX+22+(vw-(mxx-mnx)*vs)/2-mnx*vs,oy=dY+(wide?46:32)+(vh-(mxy-mny)*vs)/2+mxy*vs;
  const SP=p=>[ox+p[0]*vs,oy-p[1]*vs],A0=SP([0,0]),A1=SP(K.pA),R1=SP(K.p),ob=two?0:-14,orr=two?0:12;
  arrow(x,A0[0],A0[1],A1[0],A1[1],'#60a5fa',3);arrow(x,A1[0],A1[1]+ob,R1[0],R1[1]+ob,'#4ade80',3);arrow(x,A0[0],A0[1]+orr,R1[0],R1[1]+orr,'#fbbf24',3.5);
  if(wide){x.textAlign='left';x.fillStyle='#e6f5f5';x.fillText('p = '+sciN(Math.hypot(...K.p),3)+' kg·m/s',dX+14,dY+dH-36);x.fillStyle='#fbbf24';x.fillText('v = '+vTxt,dX+14,dY+dH-14)}
 }else if(baseId==='recoil'){
  const K=rK(P),q=rAt(S,P),cx=fX+fW*.5,cy=fY+fH*.58,sc=Math.min(wide?68:44,(fW-64)/7.2);
  let p1x,p1y,p2x,p2y;
  if(K.scn===0){
   x.fillStyle='#214756';x.fillRect(fX+8,cy+26,fW-16,22);
   p1x=moClamp(cx+q.x1*sc,fX+44,fX+fW-44);p2x=moClamp(cx+q.x2*sc,fX+44,fX+fW-44);p1y=cy;p2y=cy;
   const drawS=(px,col,m,v)=>{const s=moClamp(Math.cbrt(m/65),.82,1.25)*(wide?1.35:1);x.fillStyle=col;x.fillRect(px-13*s,cy-22*s,26*s,34*s);x.beginPath();x.arc(px,cy-32*s,10*s,0,TAU);x.fill();
    x.fillStyle='#e6f5f5';x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='center';x.fillText(m+' kg',px,cy+44);
    if(q.after){const l=Math.sign(v)*Math.min(72,24+Math.abs(v)*18);arrow(x,px,cy-50*s,px+l,cy-50*s,col,3);x.fillText(sgn(v,2)+' m/s',px+l/2,cy-58*s)}};
   drawS(p1x,'#60a5fa',K.m1,q.v1);drawS(p2x,'#4ade80',K.m2,q.v2);
  }else if(K.scn===1){
   x.fillStyle='#0c1420';x.fillRect(fX+4,fY+4,fW-8,fH-8);
   p1x=moClamp(cx+q.x1*sc,fX+52,fX+fW-90);p1y=cy;p2x=Math.min(fX+fW-46,p1x+96);p2y=cy;
   x.fillStyle='#e2e8f0';x.fillRect(p1x-16,cy-24,32,44);x.fillStyle='#3b82f6';x.fillRect(p1x-16,cy-8,32,10);
   x.beginPath();x.arc(p1x,cy-36,13,0,TAU);x.fill();x.fillStyle='#eab308';x.beginPath();x.arc(p1x+4,cy-36,8,0,TAU);x.fill();
   if(q.after){for(let i=0;i<8;i++){x.fillStyle=alpha2('#34d399',.8-i*.08);x.beginPath();x.arc(p1x+30+i*14,cy,6+i*2,0,TAU);x.fill()}}
   x.fillStyle='#e6f5f5';x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='center';
   x.fillText(K.m1+' kg',p1x,cy+42);x.fillStyle='#6ee7b7';x.fillText(P.mg+' g @ +'+P.vg+' m/s',p2x,cy-36);
  }else{
   const wy=cy+18;x.fillStyle='#1b556e';x.fillRect(fX+6,wy,fW-12,fY+fH-wy-6);
   x.fillStyle='#8b5e3c';x.fillRect(fX+fW-76,wy-18,70,22);
   p2x=moClamp(cx+q.x2*sc,fX+58,fX+fW-90);p1x=moClamp(cx+q.x1*sc,fX+52,fX+fW-52);p1y=wy-24-q.y1*sc;p2y=wy;
   x.fillStyle='#22c55e';x.beginPath();x.moveTo(p2x-54,wy-12);x.lineTo(p2x+54,wy-12);x.lineTo(p2x+40,wy+10);x.lineTo(p2x-40,wy+10);x.closePath();x.fill();
   x.fillStyle='#60a5fa';x.fillRect(p1x-12,p1y-24,24,30);x.beginPath();x.arc(p1x,p1y-34,9,0,TAU);x.fill();
   x.fillStyle='#e6f5f5';x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='center';
   x.fillText(K.m1+' kg',p1x,p1y-48);x.fillText(K.m2+' kg',p2x,wy+30);
  }
  S.rects={obj1:{x:p1x,y:p1y,val:P.m1,text:P.m1+' kg'},obj2:{x:p2x,y:p2y,w:84,h:84},push:{x:cx,y:fY+34,w:84,h:48},bars:{x:dX+dW/2,y:dY+dH/2,w:dW*.8,h:dH*.7}};
  const nm=rNames(K.scn,A);
  drawBarBox(x,dX,dY,dW,dH,wide,tr(S.lang,'Recoil momentum & KE','زخم الارتداد والطاقة'),`p = 0 · KE = ${sciN(K.k1+K.k2,3)} J`,[
   {lbl:nm.sa+' p₁',v:K.p1,txt:sgnSci(K.p1,3),col:'#60a5fa',signed:true},
   {lbl:nm.sb+' p₂',v:K.p2,txt:sgnSci(K.p2,3),col:'#4ade80',signed:true},
   ...(wide?[{lbl:'KE₁',v:K.k1,txt:sciN(K.k1,3)+' J',col:'#38bdf8'},{lbl:'KE₂',v:K.k2,txt:sciN(K.k2,3)+' J',col:'#fbbf24'}]:[])
  ],A);
 }else{
  /* Spin 2D */
  const K=spK(P),q=spAt(S,P),cx=fX+fW*.5,cy=fY+fH*.55,sc=wide?1.35:0.95;
  const rx=(42+q.ext*68)*sc;
  x.fillStyle='#1f4654';x.beginPath();x.ellipse(cx,cy+70*sc,Math.min(fW*.44,180),24*sc,0,0,TAU);x.fill();
  x.strokeStyle='#4ade80';x.lineWidth=2.5;x.beginPath();x.ellipse(cx,cy+70*sc,rx,rx*.24,0,0,TAU);x.stroke();
  const cs=Math.cos(S.ang),armReach=(22+q.ext*72)*sc;
  x.strokeStyle='#60a5fa';x.lineWidth=8*sc;x.lineCap='round';
  x.beginPath();x.moveTo(cx-armReach,cy-14*sc);x.lineTo(cx+armReach,cy-14*sc);x.stroke();
  x.fillStyle='#fbbf24';x.beginPath();x.arc(cx-armReach,cy-14*sc,8*sc,0,TAU);x.arc(cx+armReach,cy-14*sc,8*sc,0,TAU);x.fill();
  x.fillStyle='#3b82f6';x.beginPath();x.moveTo(cx-14*sc,cy-24*sc);x.lineTo(cx+14*sc,cy-24*sc);x.lineTo(cx+22*sc,cy+26*sc);x.lineTo(cx-22*sc,cy+26*sc);x.closePath();x.fill();
  x.fillStyle='#d2a478';x.beginPath();x.arc(cx,cy-38*sc,12*sc,0,TAU);x.fill();
  x.strokeStyle='#cbd5e1';x.lineWidth=6*sc;x.beginPath();x.moveTo(cx-4*sc,cy+24*sc);x.lineTo(cx-5*sc,cy+66*sc);x.moveTo(cx+4*sc,cy+24*sc);x.lineTo(cx+5*sc+q.ext*18*cs*sc,cy+62*sc);x.stroke();
  const lLen=Math.min(72*sc,36+K.L*3.2);arrow(x,cx,cy-54*sc,cx,cy-54*sc-lLen,'#fbbf24',3.5);
  x.fillStyle='#fbbf24';x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='left';x.fillText('L = '+nf(K.L,1)+' kg·m²/s',cx+10,cy-54*sc-lLen*.5);
  x.fillStyle='#86efac';x.textAlign='center';x.fillText(`ω = ${nf(q.w,1)} rad/s (${fmtF(q.f)} rev/s)`,cx,Math.min(fY+fH-10,cy+96*sc));
  S.rects={arms:{x:moClamp(cx+armReach,fX+36,fX+fW-28),y:cy-14*sc,val:P.I2,text:nf(P.I2,2)+' kg·m²'},body:{x:cx,y:cy,w:64,h:96},angL:{x:cx,y:cy-54*sc-lLen/2,w:72,h:72}};
  drawBarBox(x,dX,dY,dW,dH,wide,tr(S.lang,'Conserved L = Iω','الزخم الزاوي L = Iω'),`L = ${nf(K.L,1)} kg·m²/s`,[
   {lbl:tr(S.lang,'Inertia I₂','القصور I₂'),v:q.curI,txt:nf(q.curI,2)+' kg·m²',col:'#fbbf24'},
   {lbl:tr(S.lang,'Spin ω₂','الدوران ω₂'),v:q.w,txt:nf(q.w,1)+' rad/s',col:'#4ade80'},
   ...(wide?[{lbl:tr(S.lang,'L before','L قبل'),v:K.L,txt:nf(K.L,1)+' kg·m²/s',col:'#60a5fa'},{lbl:tr(S.lang,'L after','L بعد'),v:q.L,txt:nf(q.L,1)+' kg·m²/s',col:'#38bdf8'}]:[])
  ],A);
 }
 x.restore();
}

/* ======================= CALM UI SCAFFOLDING ======================= */
function syncKnob(kit,id,val){
 if(!kit)return;kit.P[id]=val;
 const host=kit.el&&kit.el.closest('.screen');
 const inp=host&&host.querySelector(`input[id$="-${id}"]`);
 if(inp){inp.value=String(val);inp.dispatchEvent(new Event('input',{bubbles:true}))}
}
function ensureBelow(host){
 const play=host.querySelector('.play')||host;
 let box=play.querySelector('.mo-below');
 if(!box){
  box=document.createElement('div');box.className='mo-below';
  box.innerHTML='<p class="mo-note"></p><p class="mo-key"></p>';
  const scene=play.querySelector('.scene');
  if(scene&&scene.nextSibling)play.insertBefore(box,scene.nextSibling);else play.appendChild(box);
 }
 return {box,note:box.querySelector('.mo-note'),key:box.querySelector('.mo-key')};
}
function ensureCalmPanel(host,opts){
 const panel=host.querySelector('.panel');if(!panel)return null;
 const groups=Array.from(panel.querySelectorAll(':scope > section.group'));
 const ctlGrp=groups.find(g=>g.querySelector('.field'))||groups[0];if(!ctlGrp)return null;
 let tip=ctlGrp.querySelector('.mo-tip');
 if(!tip){const h2=ctlGrp.querySelector('h2');tip=document.createElement('p');tip.className='mo-tip';if(h2&&h2.nextSibling)ctlGrp.insertBefore(tip,h2.nextSibling);else ctlGrp.prepend(tip)}
 let acts=ctlGrp.querySelector('.mo-acts');
 if(!acts&&opts.actions&&opts.actions.length){
  acts=document.createElement('div');acts.className='mo-acts';
  opts.actions.forEach(a=>{const b=document.createElement('button');b.type='button';b.className='btn';b.dataset.act=a.id;b.onclick=()=>a.onClick();acts.appendChild(b)});
  tip.insertAdjacentElement('afterend',acts);
 }
 let more=ctlGrp.querySelector('.mo-more');
 if(!more){
  more=document.createElement('details');more.className='mo-more';
  const sum=document.createElement('summary');sum.className='mo-more-sum';more.appendChild(sum);
  const body=document.createElement('div');body.className='mo-more-body';more.appendChild(body);
  Array.from(ctlGrp.querySelectorAll(':scope > .field')).forEach(f=>body.appendChild(f));
  const calc=document.createElement('div');calc.className='mo-calc';
  calc.innerHTML='<p class="mo-calc-h"></p><p class="mo-calc-lines"></p>';
  body.appendChild(calc);
  ctlGrp.appendChild(more);
 }
 return {tip,acts,more,sum:more.querySelector('.mo-more-sum'),calcH:more.querySelector('.mo-calc-h'),calcLines:more.querySelector('.mo-calc-lines')};
}
function makeCardCtrl(host,getCardData){
 const play=host.querySelector('.play')||host,scene=play.querySelector('.scene');
 let card=play.querySelector('.mo-card');
 if(!card){card=document.createElement('div');card.className='mo-card tr';card.hidden=true;card.setAttribute('role','dialog');card.setAttribute('aria-modal','false');scene.appendChild(card)}
 const ctrl={openId:null,pt:null,lang:'en',el:card,
  place(){
   if(!ctrl.openId)return;
   const narrow=(scene.clientWidth||window.innerWidth)<560;
   card.classList.remove('tr','tl','br','bl','dock');
   if(narrow){
    if(card.parentNode!==play){const below=play.querySelector('.mo-below');if(below)play.insertBefore(card,below);else play.appendChild(card)}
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
   const top=document.createElement('div');top.className='mo-card-top';
   const h=document.createElement('h3');h.className='mo-card-t';h.textContent=d.title;
   const x=document.createElement('button');x.type='button';x.className='mo-card-x';x.textContent='×';
   x.setAttribute('aria-label',A?'إغلاق':'Close');x.onclick=e=>{e.stopPropagation();ctrl.close()};
   top.append(h,x);card.appendChild(top);
   const p=document.createElement('p');p.className='mo-card-d';p.textContent=d.desc;card.appendChild(p);
   if(d.rows)d.rows.forEach(r=>{
    const rowEl=document.createElement('div');rowEl.className='mo-card-row';
    const v=document.createElement('span');v.className='mo-card-v';v.textContent=r.val;
    const bs=document.createElement('div');bs.className='mo-card-btns';
    if(r.minus){const bm=document.createElement('button');bm.type='button';bm.className='mo-card-b';bm.textContent='−';bm.setAttribute('aria-label',(A?'إنقاص ':'Decrease ')+d.title);bm.onclick=e=>{e.stopPropagation();r.minus();ctrl.render(false)};bs.appendChild(bm)}
    if(r.plus){const bp=document.createElement('button');bp.type='button';bp.className='mo-card-b';bp.textContent='+';bp.setAttribute('aria-label',(A?'زيادة ':'Increase ')+d.title);bp.onclick=e=>{e.stopPropagation();r.plus();ctrl.render(false)};bs.appendChild(bp)}
    if(r.choices)r.choices.forEach(ch=>{const bc=document.createElement('button');bc.type='button';bc.className='mo-card-b txt';bc.textContent=ch.label;if(ch.active)bc.setAttribute('aria-pressed','true');bc.onclick=e=>{e.stopPropagation();ch.onClick();ctrl.render(false)};bs.appendChild(bc)});
    rowEl.append(v,bs);card.appendChild(rowEl);
   });
   if(d.readonly){const ro=document.createElement('div');ro.className='mo-card-ro';ro.textContent=d.readonly;card.appendChild(ro)}
   ctrl.place();
   if(focusFirst){const first=card.querySelector('.mo-card-b')||card.querySelector('.mo-card-x');if(first)first.focus()}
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
 let ov=view.querySelector('.mo-ov');if(!ov){ov=document.createElement('div');ov.className='mo-ov';view.appendChild(ov)}
 const els={};
 parts.forEach(pt=>{
  const b=document.createElement('button');b.type='button';b.className=pt.drag?'mo-handle':'mo-hit';b.dataset.part=pt.id;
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
   if(pt.drag&&(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();pt.onKey((e.key==='ArrowRight'||e.key==='ArrowDown')?1:-1);if(cardCtrl.openId===pt.id)cardCtrl.refresh();return}
   if(e.key==='Enter'||e.key===' '){e.preventDefault();const rc=view.getBoundingClientRect(),br=b.getBoundingClientRect();cardCtrl.open(pt.id,{x:br.left+br.width/2-rc.left,y:br.top+br.height/2-rc.top},true)}
  });
  ov.appendChild(b);els[pt.id]=b;
 });
 let vDown=null;
 view.addEventListener('pointerdown',e=>{if(e.target.closest('.mo-card,.mo-hit,.mo-handle'))return;vDown={x:e.clientX,y:e.clientY}});
 view.addEventListener('pointerup',e=>{if(!vDown)return;const d=Math.hypot(e.clientX-vDown.x,e.clientY-vDown.y);vDown=null;if(d<5&&cardCtrl.openId)cardCtrl.close()});
 return {
  ov,els,
  sync(rects,L){
   parts.forEach(pt=>{
    const b=els[pt.id],r=rects&&rects[pt.id];if(!b||!r)return;
    b.style.left=r.x+'px';b.style.top=r.y+'px';
    if(!pt.drag){b.style.width=Math.max(44,r.w||64)+'px';b.style.height=Math.max(44,r.h||64)+'px'}
    else{b.setAttribute('aria-valuenow',String(r.val??0));b.setAttribute('aria-valuetext',String(r.text??''))}
    b.setAttribute('aria-label',pt.label(L));
   });
  }
 };
}

/* ---------- Tap card data (shared identically by 2D and 3D) ---------- */
function cardDataFor(baseId,kit,partId,L){
 const P=kit.P;
 if(baseId==='stop'){
  const K=iK(P);
  if(partId==='obj')return {
   title:tr(L,P.obj?'60 g Egg (mass m, speed v)':'Moving car (mass m, speed v)',P.obj?'بيضة 60 g (الكتلة m والسرعة v)':'السيارة المتحركة (m و v)'),
   desc:tr(L,'Momentum is mass × velocity (p = mv). Stopping brings momentum to zero: Δp = m(0 − v).','الزخم يساوي الكتلة × السرعة (p = mv)، والتوقف يجعله صفرًا: Δp = m(0 − v).'),
   rows:[
    {val:tr(L,'Object','الجسم'),choices:[{label:tr(L,'Car','سيارة'),active:P.obj===0,onClick:()=>syncKnob(kit,'obj',0)},{label:tr(L,'Egg','بيضة'),active:P.obj===1,onClick:()=>syncKnob(kit,'obj',1)}]},
    ...(P.obj===0?[
     {val:isoAr(L,`m = ${P.m} kg`),minus:()=>syncKnob(kit,'m',moClamp(P.m-200,500,3000)),plus:()=>syncKnob(kit,'m',moClamp(P.m+200,500,3000))},
     {val:isoAr(L,`v = ${nf(P.v,1)} m/s`),minus:()=>syncKnob(kit,'v',moClamp(P.v-2,1,40)),plus:()=>syncKnob(kit,'v',moClamp(P.v+2,1,40))}
    ]:[])
   ]
  };
  if(partId==='zone')return {
   title:tr(L,P.obj?'Landing surface (time Δt)':'Crumple zone & stopping time Δt',P.obj?'سطح السقوط (الزمن Δt)':'منطقة الانبعاج وزمن التوقف Δt'),
   desc:tr(L,'Crumple zones, air bags, helmets, and pillows lengthen stopping time Δt so the average force F = Δp ÷ Δt is smaller.','مناطق الانبعاج والوسائد تطيل زمن التوقف Δt فتقل القوة المتوسطة F = Δp ÷ Δt.'),
   rows:P.obj?[
    {val:tr(L,'Surface','السطح'),choices:[{label:tr(L,'Floor (0.002 s)','أرض صلبة'),active:P.surf===0,onClick:()=>syncKnob(kit,'surf',0)},{label:tr(L,'Pillow (0.05 s)','وسادة'),active:P.surf===1,onClick:()=>syncKnob(kit,'surf',1)}]}
   ]:[
    {val:isoAr(L,`Δt = ${nf(P.dt,2)} s`),minus:()=>syncKnob(kit,'dt',moClamp(+(P.dt-1.5).toFixed(2),.22,30)),plus:()=>syncKnob(kit,'dt',moClamp(+(P.dt+1.5).toFixed(2),.22,30))},
    {val:tr(L,'Ex. 1','مثال 1'),choices:[{label:'21 s',active:Math.abs(P.dt-21)<.2,onClick:()=>syncKnob(kit,'dt',21)},{label:'3.8 s',active:Math.abs(P.dt-3.8)<.2,onClick:()=>syncKnob(kit,'dt',3.8)},{label:'0.22 s',active:P.dt<.5,onClick:()=>syncKnob(kit,'dt',.22)}]}
   ]
  };
  if(partId==='area')return {
   title:tr(L,'Force–time area (impulse FΔt)','مساحة القوة–الزمن (الدفع FΔt)'),
   desc:tr(L,'The shaded area under the F–t graph equals the impulse FΔt = Δp. Same area, shorter Δt → much taller force F.','المساحة المظللة تحت منحنى القوة–الزمن تساوي الدفع FΔt = Δp. نفس المساحة في زمن أقصر تعني قوة أكبر بكثير.'),
   readonly:isoAr(L,`Δp = ${sciN(K.dp)} kg·m/s · F = ${sciN(K.F)} N`)
  };
 }
 if(baseId==='track'){
  const K=cK(P),pb=K.m1*K.u1+K.m2*K.u2,kb=ke(K.m1,K.u1)+ke(K.m2,K.u2),ka=ke(K.m1,K.v1)+ke(K.m2,K.v2);
  if(partId==='cart1')return {
   title:tr(L,'Cart 1 (blue: m₁, v₁)','العربة 1 (الزرقاء: m₁, v₁)'),
   desc:tr(L,'Change mass m₁ or starting velocity v₁ to see how momentum transfers on the frictionless air track.','غيّر كتلة العربة الأولى m₁ أو سرعتها v₁ لترى كيف ينتقل الزخم على المسار الهوائي.'),
   rows:[
    {val:isoAr(L,`m₁ = ${nf(P.m1,1)} kg`),minus:()=>syncKnob(kit,'m1',moClamp(+(P.m1-.5).toFixed(1),.5,5)),plus:()=>syncKnob(kit,'m1',moClamp(+(P.m1+.5).toFixed(1),.5,5))},
    {val:isoAr(L,`v₁ = ${nf(P.v1,1)} m/s`),minus:()=>syncKnob(kit,'v1',moClamp(+(P.v1-.5).toFixed(1),-3,3)),plus:()=>syncKnob(kit,'v1',moClamp(+(P.v1+.5).toFixed(1),-3,3))}
   ]
  };
  if(partId==='cart2')return {
   title:tr(L,'Cart 2 (green: m₂, v₂)','العربة 2 (الخضراء: m₂, v₂)'),
   desc:tr(L,'In an isolated system, whatever momentum cart 1 loses, cart 2 gains.','في النظام المعزول، ما تفقده العربة 1 من زخم تكتسبه العربة 2.'),
   rows:[
    {val:isoAr(L,`m₂ = ${nf(P.m2,1)} kg`),minus:()=>syncKnob(kit,'m2',moClamp(+(P.m2-.5).toFixed(1),.5,5)),plus:()=>syncKnob(kit,'m2',moClamp(+(P.m2+.5).toFixed(1),.5,5))},
    {val:isoAr(L,`v₂ = ${nf(P.v2,1)} m/s`),minus:()=>syncKnob(kit,'v2',moClamp(+(P.v2-.5).toFixed(1),-3,3)),plus:()=>syncKnob(kit,'v2',moClamp(+(P.v2+.5).toFixed(1),-3,3))}
   ]
  };
  if(partId==='bumper')return {
   title:tr(L,'Bumper bounciness e','مرونة المصد e'),
   desc:tr(L,'Elastic (e = 1) conserves both momentum and KE. Stick (e = 0) conserves momentum but loses KE to heat and sound.','المرن (e = 1) يحفظ الزخم والطاقة الحركية. الالتصاق (e = 0) يحفظ الزخم ويفقد جزءًا من الطاقة الحركية.'),
   rows:[
    {val:isoAr(L,`e = ${nf(P.e,2)}`),minus:()=>syncKnob(kit,'e',moClamp(+(P.e-.25).toFixed(2),0,1)),plus:()=>syncKnob(kit,'e',moClamp(+(P.e+.25).toFixed(2),0,1))},
    {val:tr(L,'Type','النوع'),choices:[
     {label:tr(L,'Elastic','مرن'),active:P.kind===0&&P.e>=.99,onClick:()=>{syncKnob(kit,'kind',0);syncKnob(kit,'e',1)}},
     {label:tr(L,'Stick','التصاق'),active:P.kind===0&&P.e<=.01,onClick:()=>{syncKnob(kit,'kind',0);syncKnob(kit,'e',0)}},
     {label:tr(L,'Push','دفع'),active:P.kind===1,onClick:()=>{syncKnob(kit,'kind',1);syncKnob(kit,'m1',2);syncKnob(kit,'m2',1);syncKnob(kit,'v2',2)}}
    ]}
   ]
  };
  if(partId==='bars')return {
   title:tr(L,'Total momentum p & KE = p²/2m','الزخم الكلي p والطاقة KE = p²/2m'),
   desc:tr(L,'Total momentum stays identical in every collision; kinetic energy stays constant only when e = 1.','الزخم الكلي ثابت دائمًا؛ والطاقة الحركية تبقى ثابتة فقط عند e = 1.'),
   readonly:isoAr(L,`p = ${nf(pb,2)} kg·m/s · KE: ${nf(kb,2)} → ${nf(ka,2)} J`)
  };
 }
 if(baseId==='crash'){
  const K=xK(P);
  if(partId==='carA')return {
   title:tr(L,'Car A (blue: mA, vA)','السيارة A (الزرقاء: mA, vA)'),
   desc:tr(L,'On ice, friction is tiny so the two cars conserve total momentum when they lock together.','على الجليد الاحتكاك ضئيل فيُحفظ الزخم الكلي عند التصاق السيارتين.'),
   rows:[
    {val:isoAr(L,`mA = ${P.mA} kg`),minus:()=>syncKnob(kit,'mA',moClamp(P.mA-100,500,3000)),plus:()=>syncKnob(kit,'mA',moClamp(P.mA+100,500,3000))},
    {val:isoAr(L,`vA = ${nf(P.vA,1)} m/s`),minus:()=>syncKnob(kit,'vA',moClamp(P.vA-2,0,35)),plus:()=>syncKnob(kit,'vA',moClamp(P.vA+2,0,35))}
   ]
  };
  if(partId==='carB')return {
   title:tr(L,'Car B (green: mB, vB)','السيارة B (الخضراء: mB, vB)'),
   desc:tr(L,'Combine the two momentum vectors (pA + pB) and divide by total mass (mA + mB) to find the locked velocity.','اجمع متجهَي الزخم (pA + pB) واقسم على الكتلة الكلية (mA + mB) لإيجاد السرعة المشتركة.'),
   rows:[
    {val:isoAr(L,`mB = ${P.mB} kg`),minus:()=>syncKnob(kit,'mB',moClamp(P.mB-100,500,3000)),plus:()=>syncKnob(kit,'mB',moClamp(P.mB+100,500,3000))},
    {val:isoAr(L,`vB = ${nf(P.vB,1)} m/s`),minus:()=>syncKnob(kit,'vB',moClamp(P.vB-2,0,35)),plus:()=>syncKnob(kit,'vB',moClamp(P.vB+2,0,35))}
   ]
  };
  if(partId==='site')return {
   title:tr(L,'Crash geometry','نوع التصادم'),
   desc:tr(L,'Compare 1D rear-end (Example 3), 2D crossroads (Example 5), and opposite-direction head-on collisions.','قارن بين التصادم من الخلف (مثال 3) والتقاطع ثنائي البعد (مثال 5) والاصطدام وجهًا لوجه.'),
   rows:[{val:tr(L,'Preset','مثال'),choices:[
    {label:tr(L,'Rear-end','من الخلف'),active:P.lay===0,onClick:()=>{syncKnob(kit,'lay',0);syncKnob(kit,'mA',1875);syncKnob(kit,'vA',23);syncKnob(kit,'mB',1025);syncKnob(kit,'vB',17)}},
    {label:tr(L,'Crossroads','تقاطع'),active:P.lay===1,onClick:()=>{syncKnob(kit,'lay',1);syncKnob(kit,'mA',1325);syncKnob(kit,'vA',27);syncKnob(kit,'mB',2165);syncKnob(kit,'vB',11)}},
    {label:tr(L,'Head-on','وجهًا لوجه'),active:P.lay===2,onClick:()=>{syncKnob(kit,'lay',2);syncKnob(kit,'mA',1500);syncKnob(kit,'vA',20);syncKnob(kit,'mB',1000);syncKnob(kit,'vB',25)}}
   ]}]
  };
  if(partId==='vec')return {
   title:tr(L,'Resultant momentum vector p','متجه الزخم المحصّل p'),
   desc:tr(L,'Momentum is a vector: blue (pA) + green (pB) head-to-tail gives the orange total momentum and final slide direction.','الزخم كمية متجهة: جمع الأزرق والأخضر رأسًا بذيل يعطي الزخم الكلي واتجاه الانزلاق النهائي.'),
   readonly:isoAr(L,`v = ${nf(K.vs,1)} m/s ${dirW(K.v[0],K.v[1],L)} · ${Math.round(100*(1-K.ka/K.kb))}% KE lost`)
  };
 }
 if(baseId==='recoil'){
  const K=rK(P),nm=rNames(K.scn,ar(L));
  if(partId==='obj1')return {
   title:tr(L,nm.a+' (mass m₁)',nm.a+' (الكتلة m₁)'),
   desc:tr(L,'From p₁ + p₂ = 0 we get v₁ = −m₂v₂ ÷ m₁: lowering mass m₁ gives a larger recoil speed.','من p₁ + p₂ = 0 نجد v₁ = −m₂v₂ ÷ m₁: تقليل الكتلة m₁ يزيد سرعة الارتداد.'),
   rows:[{val:isoAr(L,`m₁ = ${P.m1} kg`),minus:()=>syncKnob(kit,'m1',moClamp(P.m1-10,30,120)),plus:()=>syncKnob(kit,'m1',moClamp(P.m1+10,30,120))}],
   readonly:isoAr(L,`v₁ = ${sgn(K.v1,2)} m/s · p₁ = ${sgnSci(K.p1,3)} kg·m/s`)
  };
  if(partId==='obj2')return {
   title:tr(L,nm.b+(K.scn===1?' (thruster)':' (mass m₂)'),nm.b+(K.scn===1?' (الدافع)':' (الكتلة m₂)')),
   desc:tr(L,'Both parts receive equal and opposite momenta so the system total stays zero.','يكتسب الطرفان زخمين متساويين ومتعاكسين ليبقى الزخم الكلي صفرًا.'),
   rows:K.scn===1?[
    {val:isoAr(L,`m_gas = ${P.mg} g`),minus:()=>syncKnob(kit,'mg',moClamp(P.mg-5,5,100)),plus:()=>syncKnob(kit,'mg',moClamp(P.mg+5,5,100))},
    {val:isoAr(L,`v_gas = +${P.vg} m/s`),minus:()=>syncKnob(kit,'vg',moClamp(P.vg-100,100,1500)),plus:()=>syncKnob(kit,'vg',moClamp(P.vg+100,100,1500))}
   ]:[
    {val:isoAr(L,`m₂ = ${P.m2} kg`),minus:()=>syncKnob(kit,'m2',moClamp(P.m2-15,30,300)),plus:()=>syncKnob(kit,'m2',moClamp(P.m2+15,30,300))}
   ]
  };
  if(partId==='push')return {
   title:tr(L,'Internal push & recoil scene','الدفع الداخلي ومشهد الارتداد'),
   desc:tr(L,'An internal push adds kinetic energy (KE > 0) while total momentum remains 0 kg·m/s.','الدفع الداخلي يضيف طاقة حركية (KE > 0) بينما يبقى الزخم الكلي 0 kg·m/s.'),
   rows:[{val:tr(L,'Scene','المشهد'),choices:[
    {label:tr(L,'Skaters','متزلّجان'),active:P.scn===0,onClick:()=>{syncKnob(kit,'scn',0);syncKnob(kit,'m1',50);syncKnob(kit,'m2',100)}},
    {label:tr(L,'Astro Ex.4','رائد فضاء'),active:P.scn===1,onClick:()=>{syncKnob(kit,'scn',1);syncKnob(kit,'m1',84);syncKnob(kit,'mg',35);syncKnob(kit,'vg',875)}},
    {label:tr(L,'Boat','قارب'),active:P.scn===2,onClick:()=>{syncKnob(kit,'scn',2);syncKnob(kit,'m1',70);syncKnob(kit,'m2',140)}}
   ]}]
  };
  if(partId==='bars')return {
   title:tr(L,'Total p = 0 & gained KE','الزخم الكلي 0 والطاقة المكتسبة'),
   desc:tr(L,'Right (+) and left (−) momenta cancel exactly to 0, while the lighter object carries the larger share of kinetic energy.','الزخم يمينًا (+) ويسارًا (−) يتلاشيان تمامًا، بينما يحمل الجسم الأخف الحصة الأكبر من الطاقة الحركية.'),
   readonly:isoAr(L,`p₁ + p₂ = 0 · KE = ${sciN(K.k1+K.k2,3)} J`)
  };
 }
 if(baseId==='spin'){
  const K=spK(P),q=spAt(kit.state,P);
  if(partId==='arms')return {
   title:tr(L,'Skater’s arms (moment of inertia I₂)','ذراعا المتزلّجة (عزم القصور I₂)'),
   desc:tr(L,'Pulling arms close lowers moment of inertia I₂ and speeds up the spin so L = Iω stays constant.','ضم الذراعين يقلل عزم القصور الذاتي I₂ فتزداد سرعة الدوران ليبقى L = Iω ثابتًا.'),
   rows:[
    {val:isoAr(L,`I₂ = ${nf(P.I2,2)} kg·m²`),minus:()=>syncKnob(kit,'I2',moClamp(+(P.I2-.10).toFixed(2),.20,1.50)),plus:()=>syncKnob(kit,'I2',moClamp(+(P.I2+.10).toFixed(2),.20,1.50))},
    {val:tr(L,'Pose','الوضعية'),choices:[{label:tr(L,'In 0.25','ضم 0.25'),active:Math.abs(P.I2-.25)<.02,onClick:()=>syncKnob(kit,'I2',.25)},{label:'0.50',active:Math.abs(P.I2-.50)<.02,onClick:()=>syncKnob(kit,'I2',.50)},{label:tr(L,'Out 1.00','بسط 1.00'),active:Math.abs(P.I2-1)<.02,onClick:()=>syncKnob(kit,'I2',1.00)}]}
   ]
  };
  if(partId==='body')return {
   title:tr(L,'Spinning skater (f₁, I₁)','المتزلّجة الدوّارة (f₁, I₁)'),
   desc:tr(L,'Book Example 2: starting at f₁ = 2.5 rev/s (ω₁ = 15.7 rad/s) and I₁ = 0.50 kg·m² gives L = 7.9 kg·m²/s.','المثال 2: البدء بسرعة 2.5 rev/s (ω₁ = 15.7 rad/s) وعزم قصور 0.50 kg·m² يعطي L = 7.9 kg·m²/s.'),
   rows:[
    {val:isoAr(L,`f₁ = ${fmtF(P.f1)} rev/s`),minus:()=>syncKnob(kit,'f1',moClamp(+(P.f1-.5).toFixed(1),.5,4)),plus:()=>syncKnob(kit,'f1',moClamp(+(P.f1+.5).toFixed(1),.5,4))},
    {val:isoAr(L,`I₁ = ${nf(P.I1,2)} kg·m²`),minus:()=>syncKnob(kit,'I1',moClamp(+(P.I1-.1).toFixed(2),.25,1.5)),plus:()=>syncKnob(kit,'I1',moClamp(+(P.I1+.1).toFixed(2),.25,1.5))}
   ]
  };
  if(partId==='angL')return {
   title:tr(L,'Angular momentum L = Iω','الزخم الزاوي L = Iω'),
   desc:tr(L,'With no external torque on the ice, angular momentum L is conserved just like linear momentum: I₁ω₁ = I₂ω₂.','بلا عزم خارجي على الجليد يبقى الزخم الزاوي L محفوظًا مثل الزخم الخطي: I₁ω₁ = I₂ω₂.'),
   readonly:isoAr(L,`L = ${nf(K.L,1)} kg·m²/s · ω₂ = ${nf(q.w,1)} rad/s (${fmtF(q.f)} rev/s)`)
  };
 }
 return null;
}

/* ---------- Notes, keys, tips, and worked calculations ---------- */
const calmCopy={
 stop:{
  note:word('Impulse FΔt equals the change in momentum Δp: a longer stopping time Δt means a smaller force F.','الدفع FΔt يساوي التغير في الزخم Δp: زمن توقف أطول Δt يعني قوة متوسطة أصغر F.'),
  key:word('<b>p</b> momentum (mv) · <b>Δp</b> change in momentum · <b>Δt</b> stopping time (s) · <b>F</b> average force (N)','<b>p</b> الزخم (mv) · <b>Δp</b> تغير الزخم · <b>Δt</b> زمن التوقف (s) · <b>F</b> متوسط القوة (N)'),
  tip2d:word('Tap the car/egg or F–t area, or drag the Δt handle along the road to change stopping time.','انقر على السيارة أو مساحة المنحنى، أو اسحب مقبض Δt لتغيير زمن التوقف.'),
  tip3d:word('Tap the car/egg, crumple zone or road marker in 3D to change m, v or Δt.','انقر على السيارة أو منطقة الانبعاج في العرض ثلاثي الأبعاد لتغيير m أو v أو Δt.'),
  calc:(P,L)=>{const K=iK(P);return tr(L,`Δp = m(0 − v) = −${K.m} × ${nf(K.v,P.obj?2:1)} = ${sciN(K.dp)} kg·m/s\nF = Δp ÷ Δt = ${sciN(K.dp)} ÷ ${K.dt} = ${sciN(K.F)} N`,
   `Δp = −${K.m} × ${nf(K.v,P.obj?2:1)} = ${isoAr(L,sciN(K.dp)+' kg·m/s')}\nF = Δp ÷ Δt = ${isoAr(L,sciN(K.F)+' N')}`)}
 },
 track:{
  note:word('In an isolated collision total momentum p is always conserved; KE = p²/2m is conserved only when elastic (e = 1).','في التصادم المعزول يُحفظ الزخم الكلي دائمًا؛ وتُحفظ الطاقة الحركية فقط في التصادم المرن (e = 1).'),
  key:word('<b>m₁, m₂</b> cart masses (kg) · <b>v₁, v₂</b> velocities (m/s) · <b>e</b> bounciness (0 stick, 1 elastic) · <b>KE</b> kinetic energy (J)','<b>m₁, m₂</b> كتلتا العربتين · <b>v₁, v₂</b> السرعتان · <b>e</b> المرونة (0 التصاق، 1 مرن) · <b>KE</b> الطاقة الحركية'),
  tip2d:word('Tap either cart or the bars, or drag the e handle to slide from stick (0) to elastic (1).','انقر على إحدى العربتين أو الأعمدة، أو اسحب مقبض e من الالتصاق (0) إلى المرن (1).'),
  tip3d:word('Tap cart 1, cart 2, the bumper or track scale in 3D to change masses, speeds or e.','انقر على العربة 1 أو العربة 2 أو المصد في العرض ثلاثي الأبعاد لتعديل القيم.'),
  calc:(P,L)=>{const K=cK(P),pb=K.m1*K.u1+K.m2*K.u2;return tr(L,`p_before = p_after = ${nf(pb,2)} kg·m/s\nv₁′ = ${nf(K.v1,2)} m/s · v₂′ = ${nf(K.v2,2)} m/s\nKE = ${nf(ke(K.m1,K.u1)+ke(K.m2,K.u2),2)} J → ${nf(ke(K.m1,K.v1)+ke(K.m2,K.v2),2)} J`,
   `الزخم الكلي = ${nf(pb,2)} kg·m/s\nv₁′ = ${nf(K.v1,2)} m/s · v₂′ = ${nf(K.v2,2)} m/s`)}
 },
 crash:{
  note:word('When cars lock together on ice, add their momentum vectors tip to tail and divide by total mass mA + mB.','عند التصاق السيارتين على الجليد، اجمع متجهَي الزخم رأسًا بذيل واقسم على الكتلة الكلية mA + mB.'),
  key:word('<b>pA, pB</b> car momenta (kg·m/s) · <b>p</b> total momentum vector · <b>v</b> locked velocity · <b>θ</b> direction','<b>pA, pB</b> زخما السيارتين · <b>p</b> متجه الزخم الكلي · <b>v</b> السرعة بعد الالتصاق · <b>θ</b> الاتجاه'),
  tip2d:word('Tap car B, the crossing or vector box, or drag car A to adjust its speed vA.','انقر على السيارة B أو التقاطع أو المتجهات، أو اسحب السيارة A لتغيير سرعتها.'),
  tip3d:word('Tap car A, car B, the impact point or vector area in 3D to switch examples or speeds.','انقر على السيارتين أو نقطة التصادم في العرض ثلاثي الأبعاد لتبديل الأمثلة.'),
  calc:(P,L)=>{const K=xK(P);return tr(L,`p_total = ${sciN(Math.hypot(...K.p),3)} kg·m/s\nv = p ÷ (${P.mA} + ${P.mB}) = ${nf(K.vs,1)} m/s ${dirW(K.v[0],K.v[1],'en')}\nKE lost: ${Math.round(100*(1-K.ka/K.kb))}%`,
   `p = ${isoAr(L,sciN(Math.hypot(...K.p),3)+' kg·m/s')}\nv = ${nf(K.vs,1)} m/s ${dirW(K.v[0],K.v[1],'ar')}`)}
 },
 recoil:{
  note:word('Starting from rest (p = 0), an internal push sends parts in opposite directions with equal momenta (p₁ = −p₂).','بدءًا من السكون (p = 0)، يدفع الارتداد الجسمين في اتجاهين متعاكسين بزخمين متساويين ومتعاكسين (p₁ = −p₂).'),
  key:word('<b>m₁, m₂</b> masses (kg) · <b>v₁, v₂</b> recoil velocities (+ right, − left) · <b>p₁, p₂</b> momenta · <b>KE</b> gained energy','<b>m₁, m₂</b> الكتلتان · <b>v₁, v₂</b> سرعتا الارتداد · <b>p₁, p₂</b> الزخمان · <b>KE</b> الطاقة الحركية المكتسبة'),
  tip2d:word('Tap object 2, the push area or bars, or drag object 1 to change mass m₁.','انقر على الجسم 2 أو الدفع أو الأعمدة، أو اسحب الجسم 1 لتغيير الكتلة m₁.'),
  tip3d:word('Tap either skater/astronaut/boat or the push zone in 3D to switch scenes or masses.','انقر على المتزلّجين أو رائد الفضاء أو القارب في العرض ثلاثي الأبعاد لتعديلها.'),
  calc:(P,L)=>{const K=rK(P);return tr(L,`p₁ + p₂ = 0 → v₁ = −m₂v₂ ÷ m₁ = ${sgn(K.v1,2)} m/s\np₁ = ${sgnSci(K.p1,3)} · p₂ = ${sgnSci(K.p2,3)} kg·m/s\nKE: 0 → ${sciN(K.k1+K.k2,3)} J`,
   `p₁ + p₂ = 0 → v₁ = ${sgn(K.v1,2)} m/s\nKE = ${isoAr(L,sciN(K.k1+K.k2,3)+' J')}`)}
 },
 spin:{
  note:word('With no outside torque, pulling arms in shrinks inertia I and speeds up rotation ω so L = Iω stays constant.','بلا عزم خارجي، ضمّ الذراعين يقلل عزم القصور I ويزيد الدوران ω ليبقى L = Iω ثابتًا.'),
  key:word('<b>I</b> moment of inertia (kg·m²) · <b>ω</b> angular velocity (rad/s) · <b>f</b> spin rate (rev/s) · <b>L</b> angular momentum (Iω)','<b>I</b> عزم القصور الذاتي · <b>ω</b> السرعة الزاوية · <b>f</b> معدل الدوران · <b>L</b> الزخم الزاوي (Iω)'),
  tip2d:word('Tap the skater or L arrow, or drag the arm handle inward/outward to change inertia I₂.','انقر على المتزلّجة أو سهم L، أو اسحب مقبض الذراعين للداخل أو الخارج لتغيير I₂.'),
  tip3d:word('Tap the skater’s arms, body or vertical L arrow in 3D to pull arms in or stretch out.','انقر على ذراعي المتزلّجة أو جسمها أو سهم L في العرض ثلاثي الأبعاد لتغيير I₂.'),
  calc:(P,L)=>{const K=spK(P),q=spAt({t:2,tc:.9,tr:.85,live:true},P);return tr(L,`ω₁ = 2πf₁ = 2π × ${fmtF(K.f1)} = ${nf(K.w1,1)} rad/s\nL = I₁ω₁ = ${nf(K.I1,2)} × ${nf(K.w1,1)} = ${nf(K.L,1)} kg·m²/s\nω₂ = L ÷ I₂ = ${nf(q.w,1)} rad/s (${fmtF(q.f)} rev/s)`,
   `ω₁ = ${nf(K.w1,1)} rad/s · L = ${nf(K.L,1)} kg·m²/s\nω₂ = ${nf(q.w,1)} rad/s (${fmtF(q.f)} rev/s)`)}
 }
};

function parts2dFor(baseId,kit){
 if(baseId==='stop')return [
  {id:'obj',label:L=>tr(L,'Car / egg (m, v)','السيارة / البيضة')},
  {id:'zone',drag:true,min:.22,max:30,label:L=>tr(L,'Stopping time Δt / crumple zone handle','مقبض زمن التوقف Δt'),
   onDrag:px=>{const g=kit.state.geo;if(!g)return;if(kit.P.obj===1)syncKnob(kit,'surf',px>g.fX+g.fW*.5?1:0);else syncKnob(kit,'dt',moClamp(+(0.22+moClamp((px-g.fX-24)/(g.fW-70),0,1)*29.78).toFixed(2),.22,30))},
   onKey:dir=>{if(kit.P.obj===1)syncKnob(kit,'surf',kit.P.surf?0:1);else syncKnob(kit,'dt',moClamp(+(kit.P.dt+dir*1.5).toFixed(2),.22,30))}},
  {id:'area',label:L=>tr(L,'Force–time impulse area','مساحة القوة–الزمن (الدفع)')}
 ];
 if(baseId==='track')return [
  {id:'cart1',label:L=>tr(L,'Cart 1 (blue: m₁, v₁)','العربة 1 (الزرقاء)')},
  {id:'cart2',label:L=>tr(L,'Cart 2 (green: m₂, v₂)','العربة 2 (الخضراء)')},
  {id:'bumper',drag:true,min:0,max:1,label:L=>tr(L,'Bounciness e handle','مقبض المرونة e'),
   onDrag:px=>{const g=kit.state.geo;if(!g)return;syncKnob(kit,'kind',0);syncKnob(kit,'e',moClamp(+(moClamp((px-g.fX-40)/(g.fW-80),0,1)).toFixed(2),0,1))},
   onKey:dir=>{syncKnob(kit,'kind',0);syncKnob(kit,'e',moClamp(+(kit.P.e+dir*.1).toFixed(2),0,1))}},
  {id:'bars',label:L=>tr(L,'Momentum & KE bars','أعمدة الزخم والطاقة')}
 ];
 if(baseId==='crash')return [
  {id:'carA',drag:true,min:0,max:35,label:L=>tr(L,'Car A speed vA handle','مقبض سرعة السيارة A'),
   onDrag:px=>{const g=kit.state.geo;if(!g)return;syncKnob(kit,'vA',moClamp(Math.round(moClamp((px-g.fX)/g.fW,0,1)*35),0,35))},
   onKey:dir=>syncKnob(kit,'vA',moClamp(kit.P.vA+dir*2,0,35))},
  {id:'carB',label:L=>tr(L,'Car B (green: mB, vB)','السيارة B (الخضراء)')},
  {id:'site',label:L=>tr(L,'Crash geometry','نوع التصادم')},
  {id:'vec',label:L=>tr(L,'Momentum vector sum','جمع متجهات الزخم')}
 ];
 if(baseId==='recoil')return [
  {id:'obj1',drag:true,min:30,max:120,label:L=>tr(L,'Object 1 mass m₁ handle','مقبض كتلة الجسم 1'),
   onDrag:px=>{const g=kit.state.geo;if(!g)return;syncKnob(kit,'m1',moClamp(Math.round(30+moClamp((px-g.fX)/g.fW,0,1)*90),30,120))},
   onKey:dir=>syncKnob(kit,'m1',moClamp(kit.P.m1+dir*10,30,120))},
  {id:'obj2',label:L=>tr(L,'Object 2 / gas thruster','الجسم 2 / دافع الغاز')},
  {id:'push',label:L=>tr(L,'Internal push & scene','الدفع الداخلي والمشهد')},
  {id:'bars',label:L=>tr(L,'Recoil momentum & KE bars','أعمدة زخم الارتداد والطاقة')}
 ];
 return [
  {id:'arms',drag:true,min:.20,max:1.50,label:L=>tr(L,'Skater arms inertia I₂ handle','مقبض ذراعي المتزلّجة I₂'),
   onDrag:px=>{const g=kit.state.geo;if(!g)return;const half=g.fW*.5,dist=Math.abs(px-(g.fX+half));syncKnob(kit,'I2',moClamp(+(0.20+moClamp(dist/(half*.75),0,1)*1.30).toFixed(2),.20,1.50))},
   onKey:dir=>syncKnob(kit,'I2',moClamp(+(kit.P.I2+dir*.10).toFixed(2),.20,1.50))},
  {id:'body',label:L=>tr(L,'Spinning skater (f₁, I₁)','المتزلّجة الدوّارة')},
  {id:'angL',label:L=>tr(L,'Angular momentum L = Iω','الزخم الزاوي L = Iω')}
 ];
}

/* ---------- Params, Beats, Actions, and 3-row Readouts ---------- */
const PARAMS={
 stop:[
  {id:'dt',hero:true,label:word('Car stopping time Δt','زمن توقف السيارة Δt'),min:.2,max:30,step:.01,value:21,fmt:v=>(+v).toFixed(2)+' s'},
  {id:'m',label:word('Car mass','كتلة السيارة'),min:500,max:3000,step:25,value:2200,fmt:v=>v+' kg'},
  {id:'v',label:word('Car speed','سرعة السيارة'),min:1,max:40,step:.5,value:26,fmt:v=>(+v).toFixed(1)+' m/s'},
  {id:'obj',label:word('Object','الجسم'),min:0,max:1,step:1,value:0,fmt:(v,L)=>v?tr(L,'60 g egg','بيضة 60 g'):tr(L,'car','سيارة')},
  {id:'surf',label:word('Egg lands on','تسقط البيضة على'),min:0,max:1,step:1,value:0,fmt:(v,L)=>v?tr(L,'a pillow','وسادة'):tr(L,'the hard floor','الأرض الصلبة')},
  {id:'slow',label:word('Speed of time','سرعة الزمن'),min:.05,max:4,step:.05,value:1,fmt:(v,L)=>v===1?tr(L,'real','حقيقي'):'× '+(+v).toFixed(2)}
 ],
 track:[
  {id:'e',hero:true,label:word('Bounciness e (1 elastic, 0 stick)','المرونة e (1 مرن، 0 التصاق)'),min:0,max:1,step:.05,value:1,fmt:(v,L)=>(+v).toFixed(2)+(v>=1?tr(L,' elastic',' مرن'):v<=0?tr(L,' stick',' التصاق'):'')},
  {id:'m1',label:word('Mass of cart 1 (blue)','كتلة العربة 1 (الزرقاء)'),min:.5,max:5,step:.1,value:1,fmt:v=>(+v).toFixed(1)+' kg'},
  {id:'m2',label:word('Mass of cart 2 (green)','كتلة العربة 2 (الخضراء)'),min:.5,max:5,step:.1,value:1,fmt:v=>(+v).toFixed(1)+' kg'},
  {id:'v1',label:word('Velocity of cart 1','سرعة العربة 1'),min:-3,max:3,step:.1,value:2,fmt:v=>(+v).toFixed(1)+' m/s'},
  {id:'v2',label:word('Velocity of cart 2','سرعة العربة 2'),min:-3,max:3,step:.1,value:0,fmt:v=>(+v).toFixed(1)+' m/s'},
  {id:'kind',label:word('Event','الحدث'),min:0,max:1,step:1,value:0,fmt:(v,L)=>v?tr(L,'push apart (explosion)','دفع متبادل (انفجار)'):tr(L,'collision','تصادم')},
  {id:'slow',label:word('Speed of time','سرعة الزمن'),min:.1,max:1,step:.05,value:.5,fmt:(v,L)=>v>=1?tr(L,'real','حقيقي'):'× '+(+v).toFixed(2)}
 ],
 crash:[
  {id:'lay',hero:true,label:word('Kind of crash','نوع التصادم'),min:0,max:2,step:1,value:0,fmt:(v,L)=>[['rear-end (both east)','من الخلف (كلاهما شرقًا)'],['crossroads (A north, B east)','تقاطع (A شمالًا، B شرقًا)'],['head-on (A east, B west)','وجهًا لوجه (A شرقًا، B غربًا)']][v][L==='ar'?1:0]},
  {id:'mA',label:word('Mass of car A (blue)','كتلة السيارة A (الزرقاء)'),min:500,max:3000,step:5,value:1875,fmt:v=>v+' kg'},
  {id:'vA',label:word('Speed of car A','سرعة السيارة A'),min:0,max:35,step:.5,value:23,fmt:v=>(+v).toFixed(1)+' m/s'},
  {id:'mB',label:word('Mass of car B (green)','كتلة السيارة B (الخضراء)'),min:500,max:3000,step:5,value:1025,fmt:v=>v+' kg'},
  {id:'vB',label:word('Speed of car B','سرعة السيارة B'),min:0,max:35,step:.5,value:17,fmt:v=>(+v).toFixed(1)+' m/s'},
  {id:'slow',label:word('Speed of time','سرعة الزمن'),min:.1,max:1,step:.05,value:.5,fmt:(v,L)=>v>=1?tr(L,'real','حقيقي'):'× '+(+v).toFixed(2)}
 ],
 recoil:[
  {id:'scn',hero:true,label:word('Scene','المشهد'),min:0,max:2,step:1,value:0,fmt:(v,L)=>[['Skaters on ice','متزلّجان على الجليد'],['Astronaut (Ex. 4)','رائد الفضاء (مثال 4)'],['Stepping off a boat','النزول من قارب']][v][L==='ar'?1:0]},
  {id:'m1',label:word('Mass A (skater / astro / person)','الكتلة '+LRI('A')+' (متزلّج / رائد / شخص)'),min:30,max:120,step:1,value:50,fmt:v=>v+' kg'},
  {id:'m2',label:word('Mass B (skater B / boat)','الكتلة '+LRI('B')+' (متزلّج '+LRI('B')+' / قارب)'),min:30,max:300,step:5,value:100,fmt:v=>v+' kg'},
  {id:'mg',label:word('Gas mass (astronaut)','كتلة الغاز (رائد الفضاء)'),min:5,max:100,step:1,value:35,fmt:v=>v+' g'},
  {id:'vg',label:word('Gas speed (astronaut)','سرعة الغاز (رائد الفضاء)'),min:100,max:1500,step:25,value:875,fmt:v=>v+' m/s'},
  {id:'slow',label:word('Speed of time','سرعة الزمن'),min:.1,max:1,step:.05,value:1,fmt:(v,L)=>v>=1?tr(L,'real','حقيقي'):'× '+(+v).toFixed(2)}
 ],
 spin:[
  {id:'I2',hero:true,label:word('Arms: moment of inertia I₂','الذراعان: عزم القصور '+LRI('I₂')),min:.20,max:1.50,step:.05,value:.50,fmt:v=>(+v).toFixed(2)+' kg·m²'},
  {id:'I1',label:word('Starting inertia I₁','عزم القصور الابتدائي '+LRI('I₁')),min:.25,max:1.50,step:.05,value:.50,fmt:v=>(+v).toFixed(2)+' kg·m²'},
  {id:'f1',label:word('Starting spin f₁','سرعة الدوران الابتدائية '+LRI('f₁')),min:.5,max:4.0,step:.1,value:2.5,fmt:v=>(+v).toFixed(1)+' rev/s'},
  {id:'slow',label:word('Speed of time','سرعة الزمن'),min:.1,max:1,step:.05,value:.5,fmt:(v,L)=>v>=1?tr(L,'real','حقيقي'):'× '+(+v).toFixed(2)}
 ]
};

const BEATS={
 stop:[
  {label:word('Example 1: a gentle stop','المثال 1: توقف هادئ'),cam:'observer',reset:true,set:{dt:21,m:2200,v:26,obj:0,surf:0,slow:4},play:true,
   caption:word('A 2200 kg car moving at 26 m/s stops gently in 21 s. Its momentum changes by Δp = 2200 × (0 − 26) = −5.7 × 10⁴ kg·m/s. The average force is F = Δp ÷ Δt = −2.7 × 10³ N. (Time runs 4× fast here.)','سيارة كتلتها 2200 kg تتحرك بسرعة 26 m/s تتوقف بهدوء في 21 s. يتغير زخمها بمقدار Δp = 2200 × (0 − 26) = −5.7 × 10⁴ kg·m/s. متوسط القوة F = Δp ÷ Δt = −2.7 × 10³ N. (الزمن هنا أسرع 4 مرات.)')},
  {label:word('Slam on the brakes','كبح قوي'),cam:'observer',reset:true,set:{dt:3.8,m:2200,v:26,obj:0,surf:0,slow:1},play:true,
   caption:word('Same car, same Δp = −5.7 × 10⁴ kg·m/s, but it stops in 3.8 s. The force is bigger: F = −5.7 × 10⁴ ÷ 3.8 = −1.5 × 10⁴ N.','السيارة نفسها و Δp نفسه = −5.7 × 10⁴ kg·m/s، لكنها تتوقف في 3.8 s. القوة أكبر: F = −5.7 × 10⁴ ÷ 3.8 = −1.5 × 10⁴ N.')},
  {label:word('Hit a wall','الاصطدام بجدار'),cam:'observer',reset:true,set:{dt:.22,m:2200,v:26,obj:0,surf:0,slow:.1},play:true,
   caption:word('The car hits a wall and stops in only 0.22 s. F = −5.7 × 10⁴ ÷ 0.22 = −2.6 × 10⁵ N: about 100 times the gentle stop. Crumple zones and air bags make Δt longer to make the force smaller.','تصطدم السيارة بجدار وتتوقف في 0.22 s فقط. F = −5.7 × 10⁴ ÷ 0.22 = −2.6 × 10⁵ N: نحو 100 مرة قدر التوقف الهادئ. مناطق الانبعاج والوسائد الهوائية تطيل Δt لتقليل القوة.')},
  {label:word('Egg on the hard floor','بيضة على الأرض الصلبة'),cam:'zoom',reset:true,set:{obj:1,surf:0,slow:.25},play:true,
   caption:word('A 60 g egg falls 1.0 m and hits the floor at 4.4 m/s. The floor stops it in about 0.002 s: F = −0.27 ÷ 0.002 ≈ −130 N, so it breaks.','بيضة كتلتها 60 g تسقط 1.0 m وتصطدم بالأرض بسرعة 4.4 m/s. توقفها الأرض في نحو 0.002 s: F = −0.27 ÷ 0.002 ≈ −130 N، فتنكسر.')},
  {label:word('Egg on a pillow','بيضة على وسادة'),cam:'zoom',reset:true,set:{obj:1,surf:1,slow:.25},play:true,
   caption:word('The same egg lands on a pillow. Same Δp = −0.27 kg·m/s, but the pillow takes 0.05 s to stop it: F = −0.27 ÷ 0.05 ≈ −5.3 N. Small force, safe egg.','البيضة نفسها تسقط على وسادة. Δp نفسه = −0.27 kg·m/s، لكن الوسادة توقفها في 0.05 s: F = −0.27 ÷ 0.05 ≈ −5.3 N. قوة صغيرة، وبيضة سليمة.')}
 ],
 track:[
  {label:word('Elastic: equal masses','مرن: كتلتان متساويتان'),cam:'observer',reset:true,set:{e:1,m1:1,m2:1,v1:2,v2:0,kind:0,slow:.5},play:true,
   caption:word('A 1.0 kg cart at 2.0 m/s hits an identical cart at rest. In this elastic collision they swap velocities: the first stops and the second moves off at 2.0 m/s. Momentum 2.0 kg·m/s before and after; kinetic energy 2.0 J before and after.','عربة كتلتها 1.0 kg بسرعة 2.0 m/s تصطدم بعربة مماثلة ساكنة. في هذا التصادم المرن تتبادلان السرعتين: تتوقف الأولى وتنطلق الثانية بسرعة 2.0 m/s. الزخم 2.0 kg·m/s قبل وبعد، والطاقة الحركية 2.0 J قبل وبعد.')},
  {label:word('They stick together','تلتصقان معًا'),cam:'observer',reset:true,set:{e:0,m1:1,m2:1,v1:2,v2:0,kind:0,slow:.5},play:true,
   caption:word('Now the carts stick (perfectly inelastic). Momentum is still conserved: 2.0 = (1.0 + 1.0) × v, so v = 1.0 m/s. But KE drops from 2.0 J to 1.0 J: half is turned into heat and sound.','الآن تلتصق العربتان (تصادم عديم المرونة تمامًا). الزخم ما زال محفوظًا: 2.0 = (1.0 + 1.0) × v، إذن v = 1.0 m/s. لكن الطاقة الحركية تنخفض من 2.0 J إلى 1.0 J.')},
  {label:word('Heavy hits light','ثقيلة تصطدم بخفيفة'),cam:'observer',reset:true,set:{e:1,m1:2,m2:1,v1:2,v2:0,kind:0,slow:.5},play:true,
   caption:word('A 2.0 kg cart at 2.0 m/s hits a 1.0 kg cart at rest, elastically. v₁′ = 0.67 m/s and v₂′ = 2.67 m/s. Check: p = 4.0 kg·m/s and KE = 4.0 J, before and after.','عربة كتلتها 2.0 kg بسرعة 2.0 m/s تصطدم تصادمًا مرنًا بعربة كتلتها 1.0 kg ساكنة. v₁′ = 0.67 m/s و v₂′ = 2.67 m/s. تحقق: p = 4.0 kg·m/s و KE = 4.0 J قبل وبعد.')},
  {label:word('Light hits heavy','خفيفة تصطدم بثقيلة'),cam:'observer',reset:true,set:{e:1,m1:1,m2:2,v1:2,v2:0,kind:0,slow:.5},play:true,
   caption:word('Swap them: a 1.0 kg cart at 2.0 m/s hits a 2.0 kg cart at rest. The light cart bounces back at −0.67 m/s and the heavy one moves off at 1.33 m/s. Total p is still 2.0 kg·m/s.','بدّل العربتين: ترتد الخفيفة بسرعة −0.67 m/s وتنطلق الثقيلة بسرعة 1.33 m/s. الزخم الكلي ما زال 2.0 kg·m/s.')},
  {label:word('Both bounce back','ترتدان كلتاهما'),cam:'observer',reset:true,set:{e:1,m1:1,m2:2,v1:2,v2:-1,kind:0,slow:.5},play:true,
   caption:word('Both move toward each other: total p = 0. Both bounce back: v₁′ = −2.0 m/s and v₂′ = +1.0 m/s, KE = 3.0 J before and after.','تتحرك العربتان نحو بعضهما: الزخم الكلي = 0. ترتد كلتاهما: v₁′ = −2.0 m/s و v₂′ = +1.0 m/s، والطاقة الحركية 3.0 J قبل وبعد.')},
  {label:word('Push apart','دفع متبادل'),cam:'observer',reset:true,set:{e:1,m1:2,m2:1,v1:0,v2:2,kind:1,slow:.5},play:true,
   caption:word('A spring pushes a 2.0 kg cart and a 1.0 kg cart apart from rest. Total p = 0, so v₁ = −1.0 m/s. KE = p² ÷ 2m gives the lighter cart twice the energy: 2.0 J against 1.0 J.','نابض يدفع عربتين كتلتاهما 2.0 kg و 1.0 kg من السكون. الزخم الكلي = 0، و v₁ = −1.0 m/s. العربة الأخف تأخذ ضعف الطاقة: 2.0 J مقابل 1.0 J.')}
 ],
 crash:[
  {label:word('Example 3: rear-end on ice','المثال 3: تصادم من الخلف على الجليد'),cam:'observer',reset:true,set:{lay:0,mA:1875,vA:23,mB:1025,vB:17,slow:.5},play:true,
   caption:word('A 1875 kg car at 23 m/s runs into a 1025 kg car at 17 m/s on ice, and they stick. p = 60 550 kg·m/s, so v = 60 550 ÷ 2900 = 21 m/s.','سيارة كتلتها 1875 kg بسرعة 23 m/s تصطدم من الخلف بسيارة كتلتها 1025 kg بسرعة 17 m/s على الجليد وتلتصقان. p = 60 550 kg·m/s، إذن v = 21 m/s.')},
  {label:word('Example 5: crossroads','المثال 5: تقاطع'),cam:'observer',reset:true,set:{lay:1,mA:1325,vA:27,mB:2165,vB:11,slow:.5},play:true,
   caption:word('A 1325 kg car going north at 27.0 m/s hits a 2165 kg car going east at 11.0 m/s, and they stick. Total p = 4.30 × 10⁴ kg·m/s, so v = 12.3 m/s at 56° north of east.','سيارة كتلتها 1325 kg تتجه شمالًا بسرعة 27.0 m/s تصطدم بسيارة كتلتها 2165 kg تتجه شرقًا بسرعة 11.0 m/s وتلتصقان. الزخم الكلي 4.30 × 10⁴ kg·m/s، إذن v = 12.3 m/s بزاوية 56° شمال الشرق.')},
  {label:word('Head-on','وجهًا لوجه'),cam:'observer',reset:true,set:{lay:2,mA:1500,vA:20,mB:1000,vB:25,slow:.5},play:true,
   caption:word('A 1500 kg car east at 20 m/s meets a 1000 kg car west at 25 m/s. p = 5000 kg·m/s east, so v = 2.0 m/s east and 99 % of KE is lost.','سيارة 1500 kg شرقًا بسرعة 20 m/s تلتقي بسيارة 1000 kg غربًا بسرعة 25 m/s. v = 2.0 m/s شرقًا وتُفقد 99 % من الطاقة الحركية.')}
 ],
 recoil:[
  {label:word('Two skaters on ice','متزلّجان على الجليد'),cam:'observer',reset:true,set:{scn:0,m1:50,m2:100,mg:35,vg:875,slow:1},play:true,
   caption:word('Two skaters push apart from rest (total p = 0). Momenta are −100 and +100 kg·m/s; the 50 kg skater glides twice as fast (−2.00 m/s) as the 100 kg skater (+1.00 m/s).','يدفع متزلّجان بعضهما من السكون (p = 0). زخماهما −100 و +100 kg·m/s؛ المتزلّج الأخف (50 kg) ينزلق بضعف سرعة الأثقل (−2.00 مقابل +1.00 m/s).')},
  {label:word('Example 4: astronaut thruster','المثال 4: دافع رائد الفضاء'),cam:'observer',reset:true,set:{scn:1,m1:84,m2:100,mg:35,vg:875,slow:1},play:true,
   caption:word('Book Example 4: an 84 kg astronaut fires 35 g of gas at +875 m/s. Momentum stays 0, so v = −(0.035 × 875) ÷ 84 ≈ −0.36 m/s.','المثال 4: رائد فضاء كتلته 84 kg يطلق 35 g من الغاز بسرعة +875 m/s. يبقى الزخم 0، إذن v ≈ −0.36 m/s.')},
  {label:word('Stepping off a boat','النزول من قارب'),cam:'observer',reset:true,set:{scn:2,m1:70,m2:140,mg:35,vg:875,slow:1},play:true,
   caption:word('A 70 kg person jumps forward (+2.00 m/s) from a 140 kg boat at rest. The boat recoils backward at −1.00 m/s.','شخص كتلته 70 kg يقفز للأمام (+2.00 m/s) من قارب كتلته 140 kg، فيرتد القارب للخلف بسرعة −1.00 m/s.')}
 ],
 spin:[
  {label:word('Example 2: spinning skater','المثال 2: المتزلّجة الدوّارة'),cam:'observer',reset:true,set:{I1:.50,f1:2.5,I2:.50,slow:.5},play:true,
   caption:word('Example 2: a skater spins at 2.5 rev/s with I = 0.50 kg·m². ω = 15.7 rad/s, so L = Iω ≈ 7.9 kg·m²/s.','المثال 2: متزلّجة تدور بسرعة 2.5 rev/s وعزم قصور 0.50 kg·m². سرعتها الزاوية 15.7 rad/s، وزخمها الزاوي L ≈ 7.9 kg·m²/s.')},
  {label:word('Pull arms in (smaller I)','ضمّ الذراعين (I أصغر)'),cam:'observer',reset:true,set:{I1:.50,f1:2.5,I2:.25,slow:.5},play:true,
   caption:word('She pulls her arms in so I drops to half (0.50 → 0.25 kg·m²). L stays 7.9 kg·m²/s and her spin doubles to 5.0 rev/s (31.4 rad/s).','تضمّ ذراعيها فينقص I إلى النصف (0.25 kg·m²). يبقى L = 7.9 kg·m²/s وتتضاعف سرعتها إلى 5.0 rev/s (31.4 rad/s).')},
  {label:word('Stretch arms out (bigger I)','بسط الذراعين (I أكبر)'),cam:'observer',reset:true,set:{I1:.50,f1:2.5,I2:1.00,slow:.5},play:true,
   caption:word('She stretches her arms out, doubling I (0.50 → 1.00 kg·m²). L stays 7.9 kg·m²/s and her spin drops to half: 1.25 rev/s (7.9 rad/s).','تبسط ذراعيها فيتضاعف I إلى 1.00 kg·m². يبقى L = 7.9 kg·m²/s وتنخفض سرعتها إلى النصف: 1.25 rev/s (7.9 rad/s).')}
 ]
};

const RIDE_LBL={stop:word('Driver’s seat','مقعد السائق'),track:word('Ride cart 1','اركب العربة 1'),crash:word('Driver of car A','سائق السيارة A'),recoil:word('Follow','متابعة'),spin:word('Top view','منظر علوي')};
let moLang='en';
const moKits=window.moKits={};
const moCards=window.moCards={};
const moBoards={};

function makeActions(baseId,getKit){
 if(baseId==='stop')return [
  {id:'dt',label:(P,L)=>tr(L,P.obj?'Switch to car':P.dt>10?'Brake 3.8 s':P.dt>1?'Hit wall (0.22 s)':'Gentle 21 s',P.obj?'التبديل للسيارة':P.dt>10?'كبح 3.8 s':P.dt>1?'جدار 0.22 s':'توقف 21 s'),
   onClick:()=>{const k=getKit();if(!k)return;if(k.P.obj){syncKnob(k,'obj',0);return}syncKnob(k,'dt',k.P.dt>10?3.8:k.P.dt>1?.22:21)}},
  {id:'egg',label:(P,L)=>tr(L,P.obj?(P.surf?'Hard floor':'Pillow'):'Drop egg',P.obj?(P.surf?'أرض صلبة':'وسادة'):'إسقاط بيضة'),
   onClick:()=>{const k=getKit();if(!k)return;if(!k.P.obj){syncKnob(k,'obj',1);syncKnob(k,'surf',0)}else syncKnob(k,'surf',k.P.surf?0:1)}}
 ];
 if(baseId==='track')return [
  {id:'el',label:(P,L)=>tr(L,P.e>.5?'Stick (e = 0)':'Elastic (e = 1)',P.e>.5?'التصاق (e = 0)':'مرن (e = 1)'),
   onClick:()=>{const k=getKit();if(!k)return;syncKnob(k,'kind',0);syncKnob(k,'e',k.P.e>.5?0:1)}},
  {id:'push',label:(P,L)=>tr(L,'Heavy → light','ثقيلة → خفيفة'),
   onClick:()=>{const k=getKit();if(!k)return;syncKnob(k,'kind',0);syncKnob(k,'e',1);syncKnob(k,'m1',2);syncKnob(k,'m2',1);syncKnob(k,'v1',2);syncKnob(k,'v2',0)}}
 ];
 if(baseId==='crash')return [
  {id:'ex3',label:(P,L)=>tr(L,'Ex. 3 Rear-end','مثال 3 من الخلف'),
   onClick:()=>{const k=getKit();if(!k)return;syncKnob(k,'lay',0);syncKnob(k,'mA',1875);syncKnob(k,'vA',23);syncKnob(k,'mB',1025);syncKnob(k,'vB',17)}},
  {id:'ex5',label:(P,L)=>tr(L,'Ex. 5 Crossroads','مثال 5 تقاطع'),
   onClick:()=>{const k=getKit();if(!k)return;syncKnob(k,'lay',1);syncKnob(k,'mA',1325);syncKnob(k,'vA',27);syncKnob(k,'mB',2165);syncKnob(k,'vB',11)}}
 ];
 if(baseId==='recoil')return [
  {id:'next',label:(P,L)=>tr(L,'Next scene','المشهد التالي'),
   onClick:()=>{const k=getKit();if(!k)return;const n=(k.P.scn+1)%3;syncKnob(k,'scn',n);if(n===0){syncKnob(k,'m1',50);syncKnob(k,'m2',100)}else if(n===1){syncKnob(k,'m1',84);syncKnob(k,'mg',35);syncKnob(k,'vg',875)}else{syncKnob(k,'m1',70);syncKnob(k,'m2',140)}}},
  {id:'ex4',label:(P,L)=>tr(L,'Ex. 4 Astronaut','مثال 4 رائد الفضاء'),
   onClick:()=>{const k=getKit();if(!k)return;syncKnob(k,'scn',1);syncKnob(k,'m1',84);syncKnob(k,'mg',35);syncKnob(k,'vg',875)}}
 ];
 return [
  {id:'in',label:(P,L)=>tr(L,'Pull arms in (0.25)','ضمّ الذراعين'),onClick:()=>{const k=getKit();if(k)syncKnob(k,'I2',.25)}},
  {id:'out',label:(P,L)=>tr(L,'Arms out (1.00)','بسط الذراعين'),onClick:()=>{const k=getKit();if(k)syncKnob(k,'I2',1.00)}}
 ];
}

function readout3(baseId,S,P,L){
 const A=ar(L);
 if(baseId==='stop'){
  const K=iK(P);
  return [
   [tr(L,'Average force F','متوسط القوة F'),isoAr(L,sciN(K.F)+' N')],
   [tr(L,'Impulse Δp = FΔt','الدفع Δp = FΔt'),isoAr(L,sciN(K.dp)+' kg·m/s')],
   [tr(L,'Stopping time Δt','زمن التوقف Δt'),isoAr(L,(P.obj?K.dt:nf(K.dt,2))+' s')]
  ];
 }
 if(baseId==='track'){
  const K=cK(P),q=tAt(S,P),pb=K.m1*K.u1+K.m2*K.u2,kb=ke(K.m1,K.u1)+ke(K.m2,K.u2),ka=ke(K.m1,K.v1)+ke(K.m2,K.v2);
  return [
   [tr(L,'Velocities v₁, v₂','السرعتان v₁, v₂'),isoAr(L,nf(q.v1)+' , '+nf(q.v2)+' m/s')],
   [tr(L,'Total momentum p','الزخم الكلي p'),isoAr(L,nf(pb)+' kg·m/s')],
   [tr(L,'KE before → after','KE قبل ← بعد'),isoAr(L,nf(kb)+' → '+nf(ka)+' J')]
  ];
 }
 if(baseId==='crash'){
  const K=xK(P);
  return [
   [tr(L,'Velocity after v','السرعة بعد الالتصاق v'),xHit(P)?isoAr(L,nf(K.vs,1)+' m/s')+' '+dirW(K.v[0],K.v[1],L):'–'],
   [tr(L,'Total momentum p','الزخم الكلي p'),isoAr(L,sciN(Math.hypot(...K.p),3)+' kg·m/s')],
   [tr(L,'KE lost','الطاقة المفقودة'),xHit(P)?isoAr(L,Math.round(100*(1-K.ka/K.kb))+' %'):'–']
  ];
 }
 if(baseId==='recoil'){
  const K=rK(P),nm=rNames(K.scn,A);
  return [
   [tr(L,'Recoil velocity v₁','سرعة الارتداد v₁'),isoAr(L,sgn(K.v1,2)+' m/s')],
   [tr(L,'Total momentum p','الزخم الكلي p'),isoAr(L,'0 kg·m/s')],
   [tr(L,'Total KE gained','الطاقة الحركية الكلية KE'),isoAr(L,sciN(K.k1+K.k2,3)+' J')]
  ];
 }
 const K=spK(P),q=spAt(S,P);
 return [
  [tr(L,'Angular momentum L','الزخم الزاوي L'),isoAr(L,nf(K.L,1)+' kg·m²/s')],
  [tr(L,'Spin speed ω₂ (f₂)','الدوران ω₂ (f₂)'),isoAr(L,nf(q.w,1)+' rad/s ('+fmtF(q.f)+' rev/s)')],
  [tr(L,'Inertia I₂','عزم القصور I₂'),isoAr(L,nf(q.curI,2)+' kg·m²')]
 ];
}

function makeSpec(baseId,is3d){
 const specId=is3d?baseId+'3d':baseId;
 const getKit=()=>moKits[specId];
 const actions=makeActions(baseId,getKit);
 const syncUI=(S,P,L)=>{
  const host=document.getElementById('p-'+specId);if(!host)return;
  const copy=calmCopy[baseId];
  const below=ensureBelow(host);
  below.note.textContent=copy.note[L];
  below.key.innerHTML=copy.key[L];
  below.box.setAttribute('dir',ar(L)?'rtl':'ltr');
  const cp=ensureCalmPanel(host,{actions});
  if(cp){
   cp.tip.textContent=is3d?copy.tip3d[L]:copy.tip2d[L];
   cp.sum.textContent=tr(L,'More settings','مزيد من الإعدادات');
   cp.calcH.textContent=tr(L,'How to calculate','طريقة الحساب');
   cp.calcLines.textContent=copy.calc(P,L);
   if(cp.acts)actions.forEach(a=>{const b=cp.acts.querySelector(`[data-act="${a.id}"]`);if(b)b.textContent=a.label(P,L)});
  }
  const card=moCards[specId];if(card){card.lang=L;if(card.openId)card.refresh(L)}
 };
 const tapCb=is3d?(partId,S,P,info)=>{
  const card=moCards[specId];if(!card)return;
  if(!partId){card.close();return}
  card.open(partId,info?{x:info.x,y:info.y}:null,false);
 }:null;
 const threeObj=is3d?({stop:makeImp3,track:makeTrk3,crash:makeCrs3,recoil:makeRec3,spin:makeSpn3}[baseId](tapCb)):undefined;
 return {
  id:specId,title:tabTitles[specId],lang:moLang,params:PARAMS[baseId],
  beats:is3d?BEATS[baseId]:[],
  cam:'observer',no3d:!is3d,alt:tabTitles[specId],
  ui:{en:{ride:RIDE_LBL[baseId].en,zoom:baseId==='crash'?'Map view':undefined},ar:{ride:RIDE_LBL[baseId].ar,zoom:baseId==='crash'?'خريطة من الأعلى':undefined}},
  module:{
   init(P){return {stop:iState,track:tState,crash:xState,recoil:rState,spin:spState}[baseId](P)},
   onParam(id,v,S,P){
    if(id==='slow')return;
    if(baseId==='spin'&&id==='I2'){if(S.t>=.05)S.live=true;return}
    Object.assign(S,{stop:iState,track:tState,crash:xState,recoil:rState,spin:spState}[baseId](P));
   },
   step(dt,P,S,snd){
    if(baseId==='spin'){const q=spAt(S,P),sd=dt*P.slow;S.t+=sd;S.ang=(S.ang+q.w*sd)%TAU;return}
    if(S.done)return;const was=S.t;S.t=Math.min(S.end,S.t+dt*P.slow);
    if(snd&&baseId==='stop'){const K=iK(P);if(was<0&&S.t>=0)snd.blip(wall(P)||broke(P)?180:420,wall(P)?.12:.05,.05);if(was<K.dt&&S.t>=K.dt&&!wall(P)&&!broke(P))snd.blip(660,.03,.02)}
    if(snd&&baseId==='track'){const K=cK(P);if((K.push||K.hit)&&was<S.tc&&S.t>=S.tc)snd.blip(P.e>.5||K.push?900:300,.04,.05)}
    if(snd&&baseId==='crash'){if(xHit(P)&&was<XT&&S.t>=XT)snd.blip(160,.14,.06)}
    if(S.t>=S.end)S.done=true;
   },
   readout(S,P,L){
    if(tab===specId&&moLang!==L)changeLanguage(L,specId);
    S.lang=L;syncUI(S,P,L);
    return readout3(baseId,S,P,L);
   },
   badge(){return ''},
   hud(){},
   draw2d(x,V,C,S,P){
    drawFlat2D(baseId,x,V,C,S,P);
    if(!is3d&&moBoards[specId])moBoards[specId].sync(S.rects,S.lang);
   },
   three:threeObj
  }
 };
}

const specs={};
for(const baseId of ['stop','track','crash','recoil','spin']){
 specs[baseId+'3d']=makeSpec(baseId,true);
 specs[baseId]=makeSpec(baseId,false);
}

function syncChromeLang(L){
 document.documentElement.lang=L;
 const tagEl=document.querySelector('.tb-tag');if(tagEl)tagEl.textContent=tr(L,'Physics · G10','الفيزياء · الصف العاشر');
 const h1=document.querySelector('.topbar h1');if(h1)h1.textContent=tr(L,'Momentum and Collisions','الزخم والتصادمات');
 const toolLabels={fs:word('Full screen','ملء الشاشة'),theme:isDark()?word('Light','فاتح'):word('Dark','داكن')};
 for(const [tool,name] of Object.entries(toolLabels)){const span=document.querySelector('[data-tool="'+tool+'"] span');if(span)span.textContent=name[L]}
 const guide=document.querySelector('.lg-btn .gtxt');if(guide)guide.textContent=tr(L,'Guide','الدليل');
 document.querySelectorAll('[data-tab]').forEach(b=>{if(tabTitles[b.dataset.tab])b.textContent=tabTitles[b.dataset.tab][L]});
 const nav=document.querySelector('.lg-nav');
 if(nav)nav.setAttribute('dir',ar(L)?'rtl':'ltr');
 document.querySelectorAll('.lg-nav .ph').forEach(b=>{
  const key=b.dataset.ph||b.dataset.screen;
  const t=tabTitles[key];
  if(t&&b.lastChild&&b.lastChild.nodeType===3)b.lastChild.nodeValue=t[L];
 });
 if(window.LAB&&LAB.screens){LAB.screens.forEach(entry=>{if(tabTitles[entry.id])entry.name=tabTitles[entry.id][L]})}
 const chalIn=document.querySelector('#p-chal .solo-in');if(chalIn)chalIn.dir=ar(L)?'rtl':'ltr';
 if(viewSwitch)viewSwitch.label();
}
function changeLanguage(L,origin){
 moLang=L;
 Object.entries(moKits).forEach(([id,kit])=>{kit.state.lang=L;if(id!==origin)kit.setLang(L)});
 for(const spec of Object.values(specs))spec.lang=L;
 syncChromeLang(L);
}
function mountIfNeeded(id){
 if(!specs[id]||moKits[id])return;
 const host=$('#p-'+id);if(!host)return;
 const is3d=id.endsWith('3d'),baseId=is3d?id.slice(0,-2):id;
 const kit=SimKit.mount(host,specs[id]);
 moKits[id]=kit;
 const card=makeCardCtrl(host,(partId,L)=>cardDataFor(baseId,kit,partId,L));
 card.lang=moLang;
 moCards[id]=card;
 if(!is3d)moBoards[id]=createTapBoard(host,card,parts2dFor(baseId,kit));
 kit.setLang(moLang);
}
function drawAll(){
 if(!C.ink)readColors();
 const activeId=tab==='intro'?'stop3d':tab;
 if(specs[activeId])mountIfNeeded(activeId);
 for(const id of Object.keys(specs)){
  if(moKits[id])moKits[id].setActive(activeId===id);
  if(activeId!==id&&moCards[id])moCards[id].close();
 }
 syncChromeLang(moLang);
}
window.__moScreen=function(id){
 if(id&&id!=='chal')tab=id==='intro'?'stop3d':id;
 else if(id==='chal')tab='chal';
 drawAll();
 if(viewSwitch)viewSwitch.mount();
};

/* ---------- All 18 Challenge GEN questions preserved unchanged ---------- */
const GEN=[
 ()=>['A 2200 kg car at 26 m/s stops. What is the change in its momentum?',['−5.7 × 10⁴ kg·m/s','−85 kg·m/s','−2.6 × 10³ kg·m/s','5.7 × 10³ kg·m/s'],0,'Δp = m(vf − vi) = 2200 × (0 − 26) = −57 200 kg·m/s.'],
 ()=>{const t=pick([[21,'−2.7 × 10³ N'],[3.8,'−1.5 × 10⁴ N'],[.22,'−2.6 × 10⁵ N']]),w=['−2.7 × 10³ N','−1.5 × 10⁴ N','−2.6 × 10⁵ N','−5.7 × 10⁴ N'].filter(s=>s!==t[1]);return ['The same car (Δp = −5.7 × 10⁴ kg·m/s) stops in '+t[0]+' s. What is the average force?',[t[1],...w.slice(0,3)],0,'F = Δp ÷ Δt = −5.7 × 10⁴ ÷ '+t[0]+' = '+t[1]+'.']},
 ()=>['Why does an air bag reduce injuries?',['It makes the stopping time longer, so the force is smaller','It makes the change in momentum smaller','It makes the stopping time shorter','It adds momentum to the driver'],0,'The driver’s Δp is the same. A longer Δt means a smaller average force: F = Δp ÷ Δt.'],
 ()=>['A 1.0 kg cart at 2.0 m/s hits an identical cart at rest and they stick. What is their speed?',['1.0 m/s','2.0 m/s','0.5 m/s','4.0 m/s'],0,'2.0 kg·m/s = (1.0 + 1.0) kg × v, so v = 1.0 m/s.'],
 ()=>['In which collision is kinetic energy conserved?',['An elastic collision','A collision where the objects stick','Every collision','No collision'],0,'Momentum is conserved in every collision in an isolated system. KE is conserved only when the collision is elastic.'],
 ()=>['A 1875 kg car at 23 m/s rear-ends a 1025 kg car at 17 m/s on ice and they stick. What is their speed?',['21 m/s','20 m/s','40 m/s','6.0 m/s'],0,'v = (1875 × 23 + 1025 × 17) ÷ 2900 = 60 550 ÷ 2900 ≈ 21 m/s.'],
 ()=>['An 84 kg astronaut fires 35 g of gas at 875 m/s. What is the astronaut’s speed?',['0.36 m/s','0.42 m/s','36 m/s','3.6 m/s'],0,'0 = 84 × v + 0.035 × 875, so v = −30.6 ÷ 84 ≈ −0.36 m/s (opposite to the gas).'],
 ()=>['Two carts at rest push apart. The 2.0 kg cart moves off at 1.0 m/s. How fast does the 1.0 kg cart move?',['2.0 m/s the other way','1.0 m/s the other way','0.5 m/s the other way','2.0 m/s the same way'],0,'Total p stays 0: 2.0 × 1.0 = 1.0 × v, so v = 2.0 m/s in the opposite direction.'],
 ()=>['Two objects have the same momentum. Which has more kinetic energy?',['The one with less mass','The one with more mass','They have the same KE','It depends on the direction'],0,'KE = p² ÷ 2m: with the same p, a smaller m gives a bigger KE.'],
 ()=>['An object’s momentum doubles while its mass stays the same. Its kinetic energy:',['becomes 4 times bigger','doubles','stays the same','halves'],0,'KE = p² ÷ 2m, so doubling p multiplies KE by 2² = 4.'],
 ()=>['A 2.0 kg cart at 2.0 m/s hits a 1.0 kg cart at rest elastically. What is the speed of the 1.0 kg cart after?',['2.67 m/s','2.0 m/s','4.0 m/s','1.33 m/s'],0,'v₂′ = 2m₁v₁ ÷ (m₁ + m₂) = 2 × 2.0 × 2.0 ÷ 3.0 ≈ 2.67 m/s.'],
 ()=>['A 1325 kg car north at 27.0 m/s and a 2165 kg car east at 11.0 m/s stick together. In which direction do they move?',['56° north of east','34° north of east','56° east of north','north'],0,'tan θ = 35 775 ÷ 23 815, so θ ≈ 56° north of east.'],
 ()=>{const mA=pick([70,80,84,90]),mg=pick([25,35,40,50]),vg=pick([700,800,875,900]),v=-(mg/1000)*vg/mA,f=x=>sciN(x,2),art=String(mA)[0]==='8'?'An':'A';
  return [`${art} ${mA} kg astronaut at rest fires ${mg} g of gas to the right at +${vg} m/s. What is the astronaut’s recoil velocity?`,
   uniq(v,[-v,-(mg*vg)/mA,v*10],' m/s',f),0,
   `Convert ${mg} g = ${(mg/1000).toFixed(3)} kg. Since pᵢ = 0, v = −(${(mg/1000).toFixed(3)} × ${vg}) ÷ ${mA} = ${f(v)} m/s (opposite direction).`]},
 ()=>{const m1=pick([45,50,60,75]),m2=pick([60,80,90,100].filter(x=>x!==m1)),v2=pick([1.2,1.5,2.0,2.4]),v1=-(m2*v2)/m1,f=x=>sciN(x,2);
  return [`Two skaters at rest on ice push apart. The ${m2} kg skater glides right at +${v2.toFixed(1)} m/s. What is the velocity of the ${m1} kg skater?`,
   uniq(v1,[-v1,-(m1*v2)/m2,-(m2*v2)/(m1+m2)],' m/s',f),0,
   `p₁ + p₂ = 0, so v₁ = −(${m2} × ${v2.toFixed(1)}) ÷ ${m1} = ${f(v1)} m/s.`]},
 ()=>{const mp=pick([55,60,70,80]),mb=pick([120,140,160,200]),vp=pick([1.6,2.0,2.4,2.5]),vb=-(mp*vp)/mb,f=x=>sciN(x,2),art=String(mp)[0]==='8'?'An':'A';
  return [`${art} ${mp} kg person jumps forward at +${vp.toFixed(1)} m/s from a ${mb} kg boat at rest. What is the boat’s recoil velocity?`,
   uniq(vb,[-vb,-(mb*vp)/mp,-(mp*vp)/(mp+mb)],' m/s',f),0,
   `Total momentum stays 0: v = −(${mp} × ${vp.toFixed(1)}) ÷ ${mb} = ${f(vb)} m/s (backward).`]},
 ()=>{const m1=pick([40,50,60]),k=pick([2,3]),m2=m1*k,v2=pick([1.0,1.5,2.0]),v1=-k*v2,k1=.5*m1*v1*v1,k2=.5*m2*v2*v2,kt=k1+k2,f=x=>Math.abs(x)<1e-9?'0':sciN(x,3);
  return [`Two skaters (${m1} kg and ${m2} kg) start at rest and push apart. The ${m2} kg skater moves at +${v2.toFixed(1)} m/s. What is their total kinetic energy after the push?`,
   uniq(kt,[0,k2,.5*(m1+m2)*v2*v2],' J',f),0,
   `First v₁ = −(${m2} × ${v2.toFixed(1)}) ÷ ${m1} = ${sciN(v1,2)} m/s. Then KE = ½m₁v₁² + ½m₂v₂² = ${f(k1)} + ${f(k2)} = ${f(kt)} J (gained from the push).`]},
 ()=>{const I=pick([.40,.50,.60,.80]),fr=pick([1.5,2.0,2.5,3.0]),w=fr*TAU,L=I*w,f=x=>sciN(x,2);
  return [`A skater spins at ${fr.toFixed(1)} rev/s with a moment of inertia of ${I.toFixed(2)} kg·m². What is her angular momentum L?`,
   uniq(L,[I*fr,w/I,I*fr*Math.PI],' kg·m²/s',f),0,
   `First ω = 2πf = 2π × ${fr.toFixed(1)} = ${nf(w,1)} rad/s. Then L = Iω = ${I.toFixed(2)} × ${nf(w,1)} ≈ ${f(L)} kg·m²/s.`]},
 ()=>{const I1=pick([.60,.80,1.20,1.50]),I2=pick([.20,.30,.40,.50]),w1=pick([6.0,8.0,10.0,12.0]),w2=(I1*w1)/I2,f=x=>sciN(x,2);
  return [`A spinning skater has I₁ = ${I1.toFixed(2)} kg·m² and ω₁ = ${w1.toFixed(1)} rad/s. She pulls her arms in so I₂ = ${I2.toFixed(2)} kg·m² with no outside torque. What is her new angular velocity ω₂?`,
   uniq(w2,[w1*(I2/I1),w1,I1*w1],' rad/s',f),0,
   `No outside torque, so I₁ω₁ = I₂ω₂. Thus ω₂ = (${I1.toFixed(2)} × ${w1.toFixed(1)}) ÷ ${I2.toFixed(2)} = ${f(w2)} rad/s.`]}
];

addEventListener('resize',drawAll);
readColors();nextQ();themeLabel();drawAll();

/* VIEW SWITCH (Mr Khaled, Dec 19): one page per topic. Each topic shows ONE view at a time, 2D or 3D,
   with a 2D/3D switch on the view and in full screen. The lab still has a screen for each view
   (so old links like #stop keep working), but the bar shows one button per topic. */
var viewSwitch=(()=>{
 const to2={stop3d:'stop',track3d:'track',crash3d:'crash',recoil3d:'recoil',spin3d:'spin'};
 const to3={stop:'stop3d',track:'track3d',crash:'crash3d',recoil:'recoil3d',spin:'spin3d'};
 const KEY='momentum:view',root=document.documentElement,t=(en,arb)=>tr(moLang,en,arb);
 let mode='3d';try{mode=localStorage.getItem(KEY)==='2d'?'2d':'3d'}catch(e){}
 const screen=()=>root.dataset.screen||'';
 const save=v=>{mode=v;try{localStorage.setItem(KEY,v)}catch(e){}};
 const isFull=()=>!!(document.fullscreenElement||document.querySelector('.screen.sk-expanded')||root.classList.contains('mo-full'));
 function fireResize(){
  requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
  setTimeout(()=>window.dispatchEvent(new Event('resize')),120);
 }
 function pill(){
  const g=document.createElement('div');g.className='mo-view';g.setAttribute('role','group');
  g.innerHTML='<button type="button" data-view="2d">2D</button><button type="button" data-view="3d">3D</button>';
  g.addEventListener('pointerdown',e=>e.stopPropagation());
  g.addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)go(b.dataset.view)});
  return g;
 }
 function fullButton(){
  const b=document.createElement('button');b.type='button';b.className='mo-full-btn';
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg><span></span>';
  b.addEventListener('pointerdown',e=>e.stopPropagation());
  b.onclick=()=>{if(isFull())leave();else enter2d()};
  return b;
 }
 function stage(){return document.querySelector('.screen.mo-2d:not([hidden]) .play')}
 function enter2d(){
  const st=stage();if(!st)return;
  root.classList.add('mo-full');st.classList.add('mo-full-on');
  if(document.fullscreenEnabled&&st.requestFullscreen)st.requestFullscreen().catch(()=>{});
  label();fireResize();
 }
 async function leave(){
  if(document.fullscreenElement){try{await document.exitFullscreen()}catch(e){}}
  document.querySelectorAll('dialog[open]').forEach(d=>{if(d.querySelector('.screen.sk-expanded'))d.close()});
  root.classList.remove('mo-full');document.querySelectorAll('.mo-full-on').forEach(e=>e.classList.remove('mo-full-on'));
  label();fireResize();
 }
 async function go(v){
  const cur=screen(),base=cur==='intro'?'stop3d':cur;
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
  document.querySelectorAll('.mo-view').forEach(g=>{
   g.setAttribute('aria-label',t('View','العرض'));
   g.querySelectorAll('[data-view]').forEach(b=>{
    const on=b.dataset.view===mode;b.setAttribute('aria-pressed',String(on));
    b.title=b.dataset.view==='2d'?t('Flat drawing','رسم مسطّح'):t('3D model','نموذج ثلاثي الأبعاد');
   });
  });
  const full=root.classList.contains('mo-full');
  document.querySelectorAll('.mo-full-btn').forEach(b=>{
   const s=full?t('Exit full screen','الخروج من ملء الشاشة'):t('Full screen','ملء الشاشة');
   const sp=b.querySelector('span');if(sp)sp.textContent=s;
   const path=b.querySelector('path');
   if(path)path.setAttribute('d',full?'M9 4v5H4M15 4v5h5M20 15h-5v5M4 15h5v5':'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5');
   b.setAttribute('aria-label',s);b.title=s;
  });
 }
 function mount(){
  document.querySelectorAll('.screen.mo-3d .scene').forEach(sc=>{if(!sc.querySelector('.mo-view'))sc.append(pill())});
  document.querySelectorAll('.screen.mo-2d .scene').forEach(sc=>{
   if(sc.previousElementSibling?.classList.contains('mo-bar'))return;
   const row=document.createElement('div');row.className='mo-bar';row.append(pill(),fullButton());sc.before(row);
  });
  label();
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('.lg-nav [data-ph],.lg-home [data-ph]');if(!b)return;
  const id=b.dataset.ph,want=mode==='2d'?to2[id]:to3[id];
  if(want&&want!==id){e.preventDefault();e.stopPropagation();document.querySelector('.lg-home')?.remove();location.hash=want}
 },true);
 document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement&&root.classList.contains('mo-full')){
   root.classList.remove('mo-full');document.querySelectorAll('.mo-full-on').forEach(e=>e.classList.remove('mo-full-on'));label();fireResize();
  }
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('mo-full')&&!document.fullscreenElement)leave()});
 new MutationObserver(()=>{mount()}).observe(root,{attributes:true,attributeFilter:['data-screen','lang']});
 return {mount,label};
})();
setTimeout(viewSwitch.mount,0);
