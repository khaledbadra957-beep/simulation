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
 ex:word('Your exercise','تمرينك'),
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
 x.font='700 14px "IBM Plex Mono",monospace';const mW=Math.min(dW*.46,x.measureText(metric).width);
 x.fillStyle='#a8cdd2';x.font='700 14px '+uiFont;x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
 x.fillText(title,A?dX+dW-12:dX+12,dY+(wide?22:20),wide?dW-24:dW-34-mW);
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
  x.fillText(wide?tr(S.lang,'Force vs time (area = Δp)','القوة مع الزمن (المساحة = Δp)'):tr(S.lang,'F–t: area = Δp','F–t: المساحة = Δp'),A?dX+dW-12:dX+12,dY+20,wide?dW-24:dW*.56);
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
   const edge=V.k>1?84:44;   // Present mode: room for the arrow inside the frame
   p1x=moClamp(cx+q.x1*sc,fX+edge,fX+fW-edge);p2x=moClamp(cx+q.x2*sc,fX+edge,fX+fW-edge);p1y=cy;p2y=cy;
   const mid=(p1x+p2x)/2,drawS=(px,col,m,v,sd)=>{const s=moClamp(Math.cbrt(m/65),.82,1.25)*(wide?1.35:1);x.fillStyle=col;x.fillRect(px-13*s,cy-22*s,26*s,34*s);x.beginPath();x.arc(px,cy-32*s,10*s,0,TAU);x.fill();
    x.fillStyle='#e6f5f5';x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='center';x.fillText(m+' kg',sd<0?Math.min(px,mid-34):Math.max(px,mid+34),cy+44);
    if(q.after){const l=Math.sign(v)*Math.min(72,24+Math.abs(v)*18);arrow(x,px,cy-50*s,px+l,cy-50*s,col,3);x.fillText(sgn(v,2)+' m/s',moClamp(px+l/2,fX+48,fX+fW-48),cy-58*s)}};
   drawS(p1x,'#60a5fa',K.m1,q.v1,-1);drawS(p2x,'#4ade80',K.m2,q.v2,1);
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
  const lLen=Math.min(72*sc,36+K.L*3.2,cy-54*sc-fY-8);arrow(x,cx,cy-54*sc,cx,cy-54*sc-lLen,'#fbbf24',3.5);
  x.fillStyle='#fbbf24';x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='left';x.fillText('L = '+nf(K.L,1)+' kg·m²/s',cx+10,Math.max(fY+18,cy-54*sc-lLen*.5));
  {const oy=wide?Math.min(fY+fH-10,cy+96*sc):fY+fH-8,ot=`ω = ${nf(q.w,1)} rad/s (${fmtF(q.f)} rev/s)`;if(!wide){const ow=x.measureText(ot).width+12;x.fillStyle='#17323c';x.fillRect(cx-ow/2,oy-15,ow,21)}x.fillStyle='#86efac';x.textAlign='center';x.fillText(ot,cx,oy)}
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
 EXL.show(tab==='ex');
 syncChromeLang(moLang);
}
window.__moScreen=function(id){
 if(id&&id!=='chal')tab=id==='intro'?'stop3d':id;
 else if(id==='chal')tab='chal';
 drawAll();
 if(viewSwitch)viewSwitch.mount();
};

const EXL=(()=>{
/* ======================= YOUR EXERCISE =======================
   Nine kinds of momentum exercise. solve-kit.js finds the way through these equations. SI units inside.
   Right (or up) is positive. Objects are A and B, i = before, f = after, as in the book. */
const {accEqs,lin,sum,prod,rules,V_,two,parts,sn,cs,turn,inv,compassText,quad,pm}=SolvePhys,xN=v=>{const a=Math.abs(v);return a>0&&a<1e-12?'≈ 0':SolveKit.fmt(v,3)};
const P0={min0:true},MORE={group:'more'},neg=v=>v!==undefined&&v<0,has=v=>v!==undefined&&isFinite(v),SQ=Math.sqrt;
/* a sum whose rounding rest is 0, for atoms as well as for trucks */
const S0=(...t)=>{const s=t.reduce((a,b)=>a+b,0),z=t.reduce((a,b)=>a+Math.abs(b),0);return Math.abs(s)<=1e-12*z?0:s},root0=(d,big)=>Math.abs(d)<=1e-11*big?0:SQ(d);
const vm=(id,s,en,ar,x)=>V_(id,s,en,ar,'mass',{...P0,...x}),vv=(id,s,en,ar,x)=>V_(id,s,en,ar,'vel',x),vp=(id,s,en,ar,x)=>V_(id,s,en,ar,'mom',x),vE=(id,s,en,ar,x)=>V_(id,s,en,ar,'en',x),vF=(id,s,en,ar,x)=>V_(id,s,en,ar,'force',x),vT=(id,s,en,ar,x)=>V_(id,s||'Δt',en||'Time of the push (contact time)',ar||'زمن تأثير القوة (زمن التلامس)','time',{...P0,...x}),vL=(id,s,en,ar,x)=>V_(id,s,en,ar,'len',{...P0,...x});
const vG=x=>V_('g','g','Gravity','تسارع الجاذبية','grav',{...P0,val:'9.8',...x});
const badM=k=>['m','m1','m2','mA','mB','mC','M','mi','mf','I','I1','I2','m3','m4'].some(i=>k[i]!==undefined&&!(k[i]>0)),MASS=[badM,'A mass would be zero or negative. Check the numbers and their signs.','تصبح إحدى الكتل صفرًا أو سالبة. راجع الأعداد وإشاراتها.'];
const TIME=[k=>['t','t1','t2','T'].some(i=>neg(k[i])),'The time would be negative. Check the signs.','يصبح الزمن سالبًا. راجع الإشارات.'];
const NEGKE={en:'The kinetic energy would be negative. Check your numbers.',ar:'تصبح الطاقة الحركية سالبة. راجع أعدادك.'},NOV={en:'With no change in velocity there is no impulse.',ar:'من دون تغير في السرعة لا يوجد دفع.'},NOF={en:'Without a force the momentum cannot change.',ar:'من دون قوة لا يمكن أن يتغير الزخم.'};
const bk=(n,s)=>n>1?'('+s+')':s;
/* out = the sum of products a × b (m × v, F × t). T = [[a, a symbol, b, b symbol], …] */
function mv(out,os,T,x){const jn=(A,f)=>A.map(f).join(' + '),rest=(i,k)=>T.filter((q,j)=>j!==i).map(q=>-k[q[0]]*k[q[2]]),ex=(i,f)=>T.filter((q,j)=>j!==i).map(f).join(' − '),S={};
 S[out]=(k,N)=>({f:jn(T,q=>q[1]+' '+q[3]),n:jn(T,q=>`${N(q[0])} × ${N(q[2])}`),v:[S0(...T.map(q=>k[q[0]]*k[q[2]]))]});
 T.forEach(([a,as,b,bs],i)=>[[a,b,bs],[b,a,as]].forEach(([me,o,s])=>{S[me]=(k,N)=>{const top=S0(k[out],...rest(i,k)),r1=ex(i,q=>q[1]+' '+q[3]),r2=ex(i,q=>`${N(q[0])} × ${N(q[2])}`);if(!k[o])return top?{v:[],no:{en:'These numbers do not fit together: one object would have no speed or no mass.',ar:'هذه الأعداد لا تتفق معًا: يصبح أحد الأجسام بلا سرعة أو بلا كتلة.'}}:null;return {f:`${bk(T.length,os+(r1?' − '+r1:''))} ÷ ${s}`,n:`${bk(T.length,N(out)+(r2?' − '+r2:''))} ÷ ${N(o)}`,v:[top/k[o]]}}}));
 return {t:os+' = '+jn(T,q=>q[1]+' '+q[3]),v:[out,...T.flatMap(q=>[q[0],q[2]])],r:k=>[k[out],S0(...T.map(q=>k[q[0]]*k[q[2]])),T.reduce((s,q)=>s+Math.abs(k[q[0]]*k[q[2]]),0)],s:S,...x}}
/* out = m(f − i) */
function dmv(out,os,m,ms,f,fs,i,is,x){return {t:`${os} = ${ms}(${fs} − ${is})`,v:[out,m,f,i],r:k=>[k[out],k[m]*(k[f]-k[i]),k[m]*(Math.abs(k[f])+Math.abs(k[i]))],s:{
 [out]:(k,N)=>({f:`${ms}(${fs} − ${is})`,n:`${N(m)} × (${N(f)} − ${N(i)})`,v:[k[m]*S0(k[f],-k[i])]}),
 [m]:(k,N)=>{const d=S0(k[f],-k[i]);return d?{f:`${os} ÷ (${fs} − ${is})`,n:`${N(out)} ÷ (${N(f)} − ${N(i)})`,v:[k[out]/d]}:k[out]?{v:[],no:NOV}:null},
 [f]:(k,N)=>k[m]?{f:`${is} + ${os} ÷ ${ms}`,n:`${N(i)} + ${N(out)} ÷ ${N(m)}`,v:[S0(k[i],k[out]/k[m])]}:null,
 [i]:(k,N)=>k[m]?{f:`${fs} − ${os} ÷ ${ms}`,n:`${N(f)} − ${N(out)} ÷ ${N(m)}`,v:[S0(k[f],-k[out]/k[m])]}:null},...x}}
/* out = the sum of ½mv². T = [[m, symbol, v, symbol], …]. size: the speed is a size, so only the plus root */
function kes(out,os,T,size,x){const tm=q=>`½${q[1]} ${q[3]}²`,S={},rest=(i,k)=>T.filter((q,j)=>j!==i).map(q=>-.5*k[q[0]]*k[q[2]]**2),ex=(i,f)=>T.filter((q,j)=>j!==i).map(f).join(' − ');
 S[out]=(k,N)=>({f:T.map(tm).join(' + '),n:T.map(q=>`½ × ${N(q[0])} × ${N(q[2])}²`).join(' + '),v:[T.reduce((s,q)=>s+.5*k[q[0]]*k[q[2]]**2,0)]});
 T.forEach(([m,ms,v,vs],i)=>{const F=n=>{const r=ex(i,tm);return bk(T.length,os+(r?' − '+r:''))},Q=N=>{const r=ex(i,q=>`½ × ${N(q[0])} × ${N(q[2])}²`);return bk(T.length,N(out)+(r?' − '+r:''))};
  S[v]=(k,N)=>{if(!k[m])return null;const d=S0(k[out],...rest(i,k));if(d<0)return {v:[],no:NEGKE};const r=SQ(2*d/k[m]);return {f:`${size?'':'±'}√(2${F()} ÷ ${ms})`,n:`${size?'':'±'}√(2 × ${Q(N)} ÷ ${N(m)})`,v:size?[r]:pm(r)}};
  S[m]=(k,N)=>{const d=S0(k[out],...rest(i,k));return k[v]?{f:`2${F()} ÷ ${vs}²`,n:`2 × ${Q(N)} ÷ ${N(v)}²`,v:[2*d/k[v]**2]}:d?{v:[],no:{en:'An object at rest has no kinetic energy.',ar:'الجسم الساكن ليس له طاقة حركية.'}}:null}});
 return {t:os+' = '+T.map(tm).join(' + '),v:[out,...T.flatMap(q=>[q[0],q[2]])],r:k=>[k[out],T.reduce((s,q)=>s+.5*k[q[0]]*k[q[2]]**2,0)],s:S,...x}}
const kep=(K,Ks,p,ps,m,ms,size,x)=>({t:`${Ks} = ${ps}² ÷ (2${ms})`,v:[K,p,m],r:k=>[k[K]*2*k[m],k[p]*k[p]],s:{[K]:(k,N)=>k[m]?{f:`${ps}² ÷ (2${ms})`,n:`${N(p)}² ÷ (2 × ${N(m)})`,v:[k[p]*k[p]/(2*k[m])]}:null,[m]:(k,N)=>k[K]?{f:`${ps}² ÷ (2${Ks})`,n:`${N(p)}² ÷ (2 × ${N(K)})`,v:[k[p]*k[p]/(2*k[K])]}:null,
 [p]:(k,N)=>k[K]<0?{v:[],no:NEGKE}:{f:`${size?'':'±'}√(2${ms} ${Ks})`,n:`${size?'':'±'}√(2 × ${N(m)} × ${N(K)})`,v:size?[SQ(2*k[m]*k[K])]:pm(SQ(2*k[m]*k[K]))}},...x});
/* out = √(2 × a × b), such as v = √(2gh). s = −1 when it points down */
const tor=(v,vs,g,gs,h,hs,s,x)=>({t:`${vs} = ${s<0?'−':''}√(2${gs}${hs})`,v:[v,g,h],r:k=>[k[v]*k[v],2*k[g]*k[h]],s:{[v]:(k,N)=>k[g]*k[h]<0?null:{f:`${s<0?'−':''}√(2${gs}${hs})`,n:`${s<0?'−':''}√(2 × ${N(g)} × ${N(h)})`,v:[s*SQ(2*k[g]*k[h])]},[h]:(k,N)=>k[g]?{f:`${vs}² ÷ (2${gs})`,n:`${N(v)}² ÷ (2 × ${N(g)})`,v:[k[v]*k[v]/(2*k[g])]}:null,[g]:(k,N)=>k[h]?{f:`${vs}² ÷ (2${hs})`,n:`${N(v)}² ÷ (2 × ${N(h)})`,v:[k[v]*k[v]/(2*k[h])]}:null},...x});
const same=(a,as,b,bs,x)=>({t:`${as} = ${bs}`,v:[a,b],r:k=>[k[a],k[b]],s:{[a]:(k,N)=>({f:bs,n:N(b),v:[k[b]]}),[b]:(k,N)=>({f:as,n:N(a),v:[k[a]]})},...x});
const FT=(F,Fs,t,ts,x)=>({...prod('J','Δp',F||'F',Fs||'F',t||'t',ts||'Δt',NOF,' '),...x});
const pctEq=(pc,d,i)=>lin(`loss % = 100 KE_lost ÷ KE_i`,[pc,d,i],k=>[k[pc]*k[i],100*k[d]],{[pc]:['100 KE_lost ÷ KE_i',`100 × {${d}} ÷ {${i}}`,k=>100*k[d]/k[i]],[d]:['loss % × KE_i ÷ 100',`{${pc}} × {${i}} ÷ 100`,k=>k[pc]*k[i]/100],[i]:['100 KE_lost ÷ loss %',`100 × {${d}} ÷ {${pc}}`,k=>100*k[d]/k[pc]]});
const pctM=(M,Ms,rest)=>({t:`loss % = 100 m_B ÷ ${Ms}`,late:1,v:['pc','mB',M].concat(rest?[rest]:[]),s:Object.fromEntries([['pc',`100 m_B ÷ ${Ms}`,(k,N)=>`100 × ${N('mB')} ÷ ${N(M)}`,k=>100*k.mB/k[M]],['mB',`loss % × ${Ms} ÷ 100`,(k,N)=>`${N('pc')} × ${N(M)} ÷ 100`,k=>k.pc*k[M]/100],[M,'100 m_B ÷ loss %',(k,N)=>`100 × ${N('mB')} ÷ ${N('pc')}`,k=>100*k.mB/k.pc]].map(([i,f,n,v])=>[i,(k,N)=>rest&&k[rest]!==0?null:{f,n:n(k,N),v:[v(k)]}]))});
/* the same with m_A known */
const pctA=rest=>({t:'loss % = 100 m_B ÷ (m_A + m_B)',late:1,v:['pc','mA','mB'].concat(rest?[rest]:[]),s:{mB:(k,N)=>rest&&k[rest]!==0||!(k.pc<100)?null:{f:'m_A × loss % ÷ (100 − loss %)',n:`${N('mA')} × ${N('pc')} ÷ (100 − ${N('pc')})`,v:[k.mA*k.pc/(100-k.pc)]},mA:(k,N)=>rest&&k[rest]!==0||!k.pc?null:{f:'m_B(100 − loss %) ÷ loss %',n:`${N('mB')} × (100 − ${N('pc')}) ÷ ${N('pc')}`,v:[k.mB*(100-k.pc)/k.pc]}}});
const L_=(L,en,ar)=>L==='ar'?ar:en,SGN={en:'Right is positive. An object that moves to the left has a negative velocity.',ar:'اليمين موجب. الجسم الذي يتحرك نحو اليسار سرعته سالبة.'};
const leftNote=(L,x,n)=>x<0?[L_(L,`The minus sign means that ${n[0]} moves to the left.`,`الإشارة السالبة تعني أن ${n[1]} يتحرك نحو اليسار.`)]:[];

/* 1 · momentum and kinetic energy of one object or two */
function oneSetup(o){const n=o.n||'1';if(n==='1')return {vars:[vm('m','m','Mass','الكتلة'),vv('v','v','Velocity','السرعة المتجهة'),vp('p','p','Momentum','الزخم'),vE('K','KE','Kinetic energy','الطاقة الحركية',P0)],eqs:[prod('p','p','m','m','v','v',{en:'An object at rest has no momentum.',ar:'الجسم الساكن ليس له زخم.'}),kes('K','KE',[['m','m','v','v']]),kep('K','KE','p','p','m','m')],find:'p',cfg:{n},
  /* m = p² ÷ 2KE, then v = 2KE ÷ p */
  assume:[],trivial:k=>k.v<0,...rules(MASS)};
 const vars=[],eqs=[];[1,2].forEach(i=>{const w=i===1?['object 1','الجسم 1']:['object 2','الجسم 2'];vars.push(vm('m'+i,'m_'+i,'Mass of '+w[0],'كتلة '+w[1]),vv('v'+i,'v_'+i,'Velocity of '+w[0],'سرعة '+w[1]),vp('p'+i,'p_'+i,'Momentum of '+w[0],'زخم '+w[1]),vE('K'+i,'KE_'+i,'Kinetic energy of '+w[0],'الطاقة الحركية لـ '+w[1],P0));
  eqs.push(prod('p'+i,'p_'+i,'m'+i,'m_'+i,'v'+i,'v_'+i,undefined,' '),kes('K'+i,'KE_'+i,[['m'+i,'m_'+i,'v'+i,'v_'+i]]),kep('K'+i,'KE_'+i,'p'+i,'p_'+i,'m'+i,'m_'+i))});
 if(n==='sum'){vars.push(vp('P','p','Total momentum','الزخم الكلي'),vE('K','KE','Total kinetic energy','الطاقة الحركية الكلية',P0));eqs.push(sum('P','p',[['p1',1,'p_1'],['p2',1,'p_2']]),sum('K','KE',[['K1',1,'KE_1'],['K2',1,'KE_2']]))}
 if(n==='p')eqs.push(same('p1','p_1','p2','p_2'));if(n==='k')eqs.push(same('K1','KE_1','K2','KE_2'));
 return {vars,eqs,find:n==='sum'?'P':n==='p'?'v2':'p2',cfg:{n},trivial:n==='sum'?undefined:k=>neg(k.v1)||neg(k.v2),...rules(MASS)}}

/* 2 · impulse */
function impSetup(o){const how=o.how||'go',f=o.f||'avg',fall=how==='fall',vars=[vm('m','m','Mass','الكتلة')],eqs=[];
 if(fall)vars.push(vL('h1','h_1','Height of the fall','ارتفاع السقوط'),vL('h2','h_2','Height after the bounce','الارتفاع بعد الارتداد'));
 vars.push(vv('vi','v_i',fall?'Velocity just before it hits (down is −)':'Velocity before',fall?'السرعة قبل الاصطدام مباشرة (الأسفل −)':'السرعة قبل'),vv('vf','v_f',fall?'Velocity just after (up is +)':'Velocity after',fall?'السرعة بعده مباشرة (الأعلى +)':'السرعة بعد'),vp('J','Δp','Impulse = change in momentum','الدفع = التغير في الزخم'));
 if(f==='two')vars.push(vF('F1','F_1','First force','القوة الأولى'),vT('t1','t_1','Time of the first force','زمن القوة الأولى'),vF('F2','F_2','Second force','القوة الثانية'),vT('t2','t_2','Time of the second force','زمن القوة الثانية'),vF('F','F','Average force','متوسط القوة',MORE),vT('t','Δt','Total time','الزمن الكلي',MORE));
 else vars.push(...(f==='tri'?[vF('Fm','F_max','Greatest force (top of the graph)','أكبر قوة (قمة الرسم البياني)')]:[]),vF('F','F',fall?'Average net force (up is +)':'Average force',fall?'متوسط القوة المحصلة (الأعلى +)':'متوسط القوة'),vT('t'));
 if(fall)vars.push(vF('FN','F_N','Average push of the floor','متوسط دفع الأرض'),vG());
 eqs.push(dmv('J','Δp','m','m','vf','v_f','vi','v_i'));
 if(f==='two')eqs.push(mv('J','Δp',[['F1','F_1','t1','t_1'],['F2','F_2','t2','t_2']]),sum('t','Δt',[['t1',1,'t_1'],['t2',1,'t_2']]));if(f==='tri')eqs.push(lin('Δp = ½F_max Δt',['J','Fm','t'],k=>[k.J,.5*k.Fm*k.t],{J:['½F_max Δt','½ × {Fm} × {t}',k=>.5*k.Fm*k.t],Fm:['2Δp ÷ Δt','2 × {J} ÷ {t}',k=>2*k.J/k.t],t:['2Δp ÷ F_max','2 × {J} ÷ {Fm}',k=>2*k.J/k.Fm]}));
 eqs.push(FT());
 if(fall)eqs.push(tor('vi','v_i','g','g','h1','h_1',-1),tor('vf','v_f','g','g','h2','h_2',1),lin('F_N = F + mg',['FN','F','m','g'],k=>[k.FN,k.F+k.m*k.g,Math.abs(k.F)+k.m*k.g],{FN:['F + mg','{F} + {m} × {g}',k=>S0(k.F,k.m*k.g)],F:['F_N − mg','{FN} − {m} × {g}',k=>S0(k.FN,-k.m*k.g)],m:['(F_N − F) ÷ g','({FN} − {F}) ÷ {g}',k=>S0(k.FN,-k.F)/k.g]}));
 vars.push(vp('pi','p_i','Momentum before','الزخم قبل',MORE),vp('pf','p_f','Momentum after','الزخم بعد',MORE),vE('Ki','KE_i','Kinetic energy before','الطاقة الحركية قبل',{...P0,...MORE}),vE('Kf','KE_f','Kinetic energy after','الطاقة الحركية بعد',{...P0,...MORE}),vE('dK','ΔKE','Change in kinetic energy','التغير في الطاقة الحركية',MORE));
 eqs.push(prod('pi','p_i','m','m','vi','v_i',undefined,' '),prod('pf','p_f','m','m','vf','v_f',undefined,' '),sum('J','Δp',[['pf',1,'p_f'],['pi',-1,'p_i']]),kes('Ki','KE_i',[['m','m','vi','v_i']]),kes('Kf','KE_f',[['m','m','vf','v_f']]),sum('dK','ΔKE',[['Kf',1,'KE_f'],['Ki',-1,'KE_i']]),kep('Ki','KE_i','pi','p_i','m','m',false,{late:1}),kep('Kf','KE_f','pf','p_f','m','m',false,{late:1}),{t:'ΔKE = v_i Δp + Δp² ÷ (2m)',late:1,v:['dK','J','vi','m'],r:k=>[k.dK,k.vi*k.J+k.J**2/(2*k.m),k.J**2/k.m],s:{vi:(k,N)=>k.J&&k.m?{f:'ΔKE ÷ Δp − Δp ÷ (2m)',n:`${N('dK')} ÷ ${N('J')} − ${N('J')} ÷ (2 × ${N('m')})`,v:[S0(k.dK/k.J,-k.J/(2*k.m))]}:null}});
 if(!fall&&f==='avg'){vars.push(V_('a','a','Acceleration','التسارع','acc',MORE),V_('dx','Δx','Distance moved during the push','المسافة أثناء تأثير القوة','len',MORE));eqs.push(prod('F','F','m','m','a','a'),...accEqs().map(e=>({...e,late:1})),lin('F Δx = ΔKE',['F','dx','dK'],k=>[k.F*k.dx,k.dK],{F:['ΔKE ÷ Δx','{dK} ÷ {dx}',k=>k.dK/k.dx],dx:['ΔKE ÷ F','{dK} ÷ {F}',k=>k.dK/k.F],dK:['F Δx','{F} × {dx}',k=>k.F*k.dx]}))}
 return {vars,eqs,find:'F',cfg:{how,f},assume:[...(f==='two'?[{id:'F2',v:0,soft:1,if:k=>k.t2===undefined&&k.F1!==undefined&&k.J===undefined}]:[]),{id:'vf',v:0,soft:1,if:(k,T)=>!/^(?:vf|h2|pf|Kf)$/.test(T)&&(fall?k.m!==undefined||T==='m':k.vi!==undefined||k.pi!==undefined||k.Ki!==undefined)&&['h2','pf','Kf','dK'].every(i=>k[i]===undefined)},{id:'vi',v:0,soft:1,if:(k,T)=>!fall&&!/^(?:vi|pi|Ki)$/.test(T)&&['pi','Ki','dK'].every(i=>k[i]===undefined)}],
  ...rules(MASS,TIME,[k=>fall&&(k.vi>0||neg(k.vf)),'Up is positive here: before the hit v_i is negative (down), and after a bounce v_f is positive (up).','الأعلى موجب هنا: قبل الاصطدام تكون v_i سالبة (إلى الأسفل)، وبعد الارتداد تكون v_f موجبة (إلى الأعلى).'],[k=>fall&&neg(k.FN),'The floor can only push up. Check the signs.','الأرض تدفع إلى أعلى فقط. راجع الإشارات.'],[k=>neg(k.Ki)||neg(k.Kf),NEGKE.en,NEGKE.ar])}}

/* 3 · the ball changes direction */
function turnSetup(o){const wall=o.how==='wall';
 if(wall)return {vars:[vm('m','m','Mass','الكتلة'),vv('v','v','Speed (the same before and after)','مقدار السرعة (نفسه قبل وبعد)',P0),V_('al','θ','Angle between the path and the wall','الزاوية بين المسار والجدار','ang',P0),V_('be','φ','Angle between the path and the normal','الزاوية بين المسار والعمود على الجدار','ang',P0),vp('J','Δp','Impulse = change in momentum','الدفع = التغير في الزخم',P0),vF('F','F','Average force of the wall','متوسط قوة الجدار',P0),vT('t')],
  eqs:[lin('φ = 90° − θ',['be','al'],k=>[k.be,90-k.al,90],{be:['90° − θ','90° − {al}°',k=>S0(90,-k.al)],al:['90° − φ','90° − {be}°',k=>S0(90,-k.be)]}),
   {t:'Δp = 2mv sin θ',v:['J','m','v','al'],r:k=>[k.J,2*k.m*k.v*sn(k.al)],s:{J:(k,N)=>({f:'2mv sin θ',n:`2 × ${N('m')} × ${N('v')} × sin ${N('al')}°`,v:[2*k.m*k.v*sn(k.al)]}),m:(k,N)=>k.v*sn(k.al)?{f:'Δp ÷ (2v sin θ)',n:`${N('J')} ÷ (2 × ${N('v')} × sin ${N('al')}°)`,v:[k.J/(2*k.v*sn(k.al))]}:null,v:(k,N)=>k.m*sn(k.al)?{f:'Δp ÷ (2m sin θ)',n:`${N('J')} ÷ (2 × ${N('m')} × sin ${N('al')}°)`,v:[k.J/(2*k.m*sn(k.al))]}:null,
    al:(k,N)=>{if(!(k.m*k.v))return null;const a=inv('asin',k.J/(2*k.m*k.v));return a===null?{v:[],no:{en:'The impulse cannot be bigger than 2mv.',ar:'لا يمكن أن يكون الدفع أكبر من 2mv.'}}:{f:'sin⁻¹(Δp ÷ (2mv))',n:`sin⁻¹(${N('J')} ÷ (2 × ${N('m')} × ${N('v')}))`,v:[a]}}}},FT()],find:'J',cfg:{how:'wall'},...rules(MASS,[k=>k.al>90||k.be>90||neg(k.al)||neg(k.be),'This angle must be between 0° and 90°.','يجب أن تكون هذه الزاوية بين 0° و 90°.'])};
 const Z=(id,s,en,ar)=>V_(id,s,en,ar,'dir'),vars=[vm('m','m','Mass','الكتلة'),vv('v1','v_i','Speed before','مقدار السرعة قبل',P0),Z('a1','θ_i','Direction before','الاتجاه قبل'),vv('v2','v_f','Speed after','مقدار السرعة بعد',P0),Z('a2','θ_f','Direction after','الاتجاه بعد'),vp('J','Δp','Size of the impulse (change in momentum)','مقدار الدفع (التغير في الزخم)',P0),Z('aJ','θ_F','Direction of the impulse and the force','اتجاه الدفع والقوة'),vF('F','F','Average force','متوسط القوة',P0),vT('t'),
  ...[['pix','p_ix','Momentum before, along x (east)','الزخم قبل على x (الشرق)'],['piy','p_iy','Momentum before, along y (north)','الزخم قبل على y (الشمال)'],['pfx','p_fx','Momentum after, along x (east)','الزخم بعد على x (الشرق)'],['pfy','p_fy','Momentum after, along y (north)','الزخم بعد على y (الشمال)'],['Jx','Δp_x','Impulse along x','الدفع على x'],['Jy','Δp_y','Impulse along y','الدفع على y']].map(q=>vp(...q,MORE)),vp('p1','p_i','Size of the momentum before','مقدار الزخم قبل',{...P0,...MORE}),vp('p2','p_f','Size of the momentum after','مقدار الزخم بعد',{...P0,...MORE})];
 return {vars,eqs:[prod('p1','p_i','m','m','v1','v_i',undefined,' '),prod('p2','p_f','m','m','v2','v_f',undefined,' '),...parts('p1','p_i','a1','θ_i','pix','p_ix','piy','p_iy',true),...parts('p2','p_f','a2','θ_f','pfx','p_fx','pfy','p_fy',true),sum('Jx','Δp_x',[['pfx',1,'p_fx'],['pix',-1,'p_ix']]),sum('Jy','Δp_y',[['pfy',1,'p_fy'],['piy',-1,'p_iy']]),...parts('J','Δp','aJ','θ_F','Jx','Δp_x','Jy','Δp_y',true),FT()],find:'J',cfg:{how:'any'},...rules(MASS,TIME)}}

/* 4 · rockets, jets of water, shots: mass that leaves or arrives all the time */
function flowSetup(o){const w=o.w||'space',R=['space','up'].includes(w);
 if(R){const up=w==='up',vars=[vv('u','u','Speed of the gas (from the rocket)','سرعة الغاز بالنسبة إلى الصاروخ',P0),V_('R','R','Mass of gas each second','كتلة الغاز في الثانية','flow',P0),vF('F','F','Thrust','قوة الدفع',P0),vm('mi','m_i','Mass of the rocket at the start','كتلة الصاروخ في البداية'),V_('a','a','Acceleration at the start','التسارع في البداية','acc'),vm('mg','m_gas','Fuel (gas) used','كتلة الوقود المستهلك'),vT('t','t','Time that the engine burns','زمن احتراق الوقود'),vm('mf','m_f','Mass at the end','الكتلة في النهاية'),vv('dv','Δv','Change in the rocket’s speed','التغير في سرعة الصاروخ')].concat(up?[vG()]:[]);
  const gt=up?' − gt':'',E=k=>k.dv+(up?k.g*k.t:0),EF=up?'(Δv + gt)':'Δv',EN=N=>up?`(${N('dv')} + ${N('g')} × ${N('t')})`:N('dv');
  const eqs=[lin('F = uR',['F','u','R'],k=>[k.F,k.u*k.R],{F:['uR','{u} × {R}',k=>k.u*k.R],u:['F ÷ R','{F} ÷ {R}',k=>k.F/k.R],R:['F ÷ u','{F} ÷ {u}',k=>k.F/k.u]}),up?lin('F − m_i g = m_i a',['F','mi','g','a'],k=>[k.F-k.mi*k.g,k.mi*k.a,Math.abs(k.F)],{a:['F ÷ m_i − g','{F} ÷ {mi} − {g}',k=>S0(k.F/k.mi,-k.g)],F:['m_i(g + a)','{mi} × ({g} + {a})',k=>k.mi*S0(k.g,k.a)],mi:['F ÷ (g + a)','{F} ÷ ({g} + {a})',k=>k.F/S0(k.g,k.a)],g:['F ÷ m_i − a','{F} ÷ {mi} − {a}',k=>S0(k.F/k.mi,-k.a)]}):prod('F','F','mi','m_i','a','a',undefined,' '),prod('mg','m_gas','R','R','t','t',undefined,' '),sum('mf','m_f',[['mi',1,'m_i'],['mg',-1,'m_gas']]),
   {t:'Δv = u ln(m_i ÷ m_f)'+gt,v:['dv','u','mi','mf'].concat(up?['g','t']:[]),r:k=>[E(k),k.u*Math.log(k.mi/k.mf),up?k.g*k.t:0],s:{dv:(k,N)=>k.mf>0?{f:'u ln(m_i ÷ m_f)'+gt,n:`${N('u')} × ln(${N('mi')} ÷ ${N('mf')})`+(up?` − ${N('g')} × ${N('t')}`:''),v:[S0(k.u*Math.log(k.mi/k.mf),up?-k.g*k.t:0)]}:null,u:(k,N)=>k.mi>k.mf&&k.mf>0?{f:`${EF} ÷ ln(m_i ÷ m_f)`,n:`${EN(N)} ÷ ln(${N('mi')} ÷ ${N('mf')})`,v:[E(k)/Math.log(k.mi/k.mf)]}:null,mi:(k,N)=>k.u?{f:`m_f × e^(${EF} ÷ u)`,n:`${N('mf')} × e^(${EN(N)} ÷ ${N('u')})`,v:[k.mf*Math.exp(E(k)/k.u)]}:null,mf:(k,N)=>k.u?{f:`m_i × e^(−${EF} ÷ u)`,n:`${N('mi')} × e^(−${EN(N)} ÷ ${N('u')})`,v:[k.mi*Math.exp(-E(k)/k.u)]}:null}},
   {t:'m_gas = m_f(e^(Δv ÷ u) − 1)',late:1,v:up?['none']:['mg','mf','dv','u'],r:k=>[k.mg,k.mf*(Math.exp(k.dv/k.u)-1)],s:{mf:(k,N)=>k.u&&k.dv?{f:'m_gas ÷ (e^(Δv ÷ u) − 1)',n:`${N('mg')} ÷ (e^(${N('dv')} ÷ ${N('u')}) − 1)`,v:[k.mg/(Math.exp(k.dv/k.u)-1)]}:null}}];if(up)eqs.pop();
  return {vars,eqs,find:'F',cfg:{w},...rules([k=>k.mf<=0||k.mi!==undefined&&k.mg>=k.mi,'The rocket would burn more than its whole mass. Check the fuel, the time and the units.','يحرق الصاروخ أكثر من كتلته كلها. راجع الوقود والزمن والوحدات.'],MASS,TIME,[k=>up&&neg(k.a),'The thrust is smaller than the weight, so the rocket does not lift off.','قوة الدفع أصغر من الوزن، فلا يرتفع الصاروخ.'])}}
 const back=o.end==='back',jet=w==='jet',vars=(jet?[V_('rho','ρ','Density of the liquid','كثافة السائل','dens',{...P0,val:'1000'}),V_('A','A','Area of the opening','مساحة الفتحة','area',{...P0,u:'cm²'}),vv('v','v','Speed of the jet','سرعة التيار',P0),V_('R','R','Mass each second','الكتلة في الثانية','flow',P0)]:[vm('m','m','Mass of one ball or bullet','كتلة الكرة أو الرصاصة الواحدة',{u:'g'}),V_('n','n','How many','العدد','',P0),V_('N','f','How many each second','العدد في الثانية','freq',P0),vv('v','v','Speed','السرعة',P0)]).concat([V_('vf','v_f','Speed back after the hit','سرعة الارتداد بعد الاصطدام','vel',P0),vF('F','F','Average force','متوسط القوة',P0),vT('t','t','Time','الزمن'),vm('mt','m_total','Total mass in this time','الكتلة الكلية في هذا الزمن')]);
 if(!back)vars.splice(vars.findIndex(v=>v.id==='vf'),1);const dV=k=>k.v+(back?k.vf:0),dF=back?'(v + v_f)':'v',dN=back?'({v} + {vf})':'{v}',B=back?['vf']:[];
 const eqs=jet?[lin('R = ρAv',['R','rho','A','v'],k=>[k.R,k.rho*k.A*k.v],{R:['ρAv','{rho} × {A} × {v}',k=>k.rho*k.A*k.v],A:['R ÷ (ρv)','{R} ÷ ({rho} × {v})',k=>k.R/(k.rho*k.v)],rho:['R ÷ (Av)','{R} ÷ ({A} × {v})',k=>k.R/(k.A*k.v)],v:['R ÷ (ρA)','{R} ÷ ({rho} × {A})',k=>k.R/(k.rho*k.A)]}),
   lin('F = R'+dF,['F','R','v',...B],k=>[k.F,k.R*dV(k)],{F:['R'+dF,'{R} × '+dN,k=>k.R*dV(k)],R:['F ÷ '+dF,'{F} ÷ '+dN,k=>k.F/dV(k)],v:['F ÷ R'+(back?' − v_f':''),'{F} ÷ {R}'+(back?' − {vf}':''),k=>S0(k.F/k.R,back?-k.vf:0)],...(back?{vf:['F ÷ R − v','{F} ÷ {R} − {v}',k=>S0(k.F/k.R,-k.v)]}:{})}),
   {t:'F = ρAv'+(back?'(v + v_f)':'²'),late:1,v:['F','rho','A','v',...B],r:k=>[k.F,k.rho*k.A*k.v*dV(k)],s:{v:(k,N)=>{const q=k.rho*k.A;if(!q)return null;return back?{f:'(−v_f + √(v_f² + 4F ÷ (ρA))) ÷ 2',n:`(−${N('vf')} + √(${N('vf')}² + 4 × ${N('F')} ÷ (${N('rho')} × ${N('A')}))) ÷ 2`,v:[(-k.vf+SQ(k.vf**2+4*k.F/q))/2]}:{f:'√(F ÷ (ρA))',n:`√(${N('F')} ÷ (${N('rho')} × ${N('A')}))`,v:[SQ(k.F/q)]}}}},prod('mt','m_total','R','R','t','t',undefined,' ')]
  :[lin('f = n ÷ t',['N','n','t'],k=>[k.N*k.t,k.n],{N:['n ÷ t','{n} ÷ {t}',k=>k.n/k.t],n:['f t','{N} × {t}',k=>k.N*k.t],t:['n ÷ f','{n} ÷ {N}',k=>k.n/k.N]}),
   lin('F = f m '+dF,['F','N','m','v',...B],k=>[k.F,k.N*k.m*dV(k)],{F:['f m '+dF,'{N} × {m} × '+dN,k=>k.N*k.m*dV(k)],N:['F ÷ (m '+dF+')','{F} ÷ ({m} × '+dN+')',k=>k.F/(k.m*dV(k))],m:['F ÷ (f '+dF+')','{F} ÷ ({N} × '+dN+')',k=>k.F/(k.N*dV(k))],v:['F ÷ (f m)'+(back?' − v_f':''),'{F} ÷ ({N} × {m})'+(back?' − {vf}':''),k=>S0(k.F/(k.N*k.m),back?-k.vf:0)],...(back?{vf:['F ÷ (f m) − v','{F} ÷ ({N} × {m}) − {v}',k=>S0(k.F/(k.N*k.m),-k.v)]}:{})}),prod('mt','m_total','n','n','m','m',undefined,' '),
   lin('F t = m_total '+dF,['F','t','mt','v',...B],k=>[k.F*k.t,k.mt*dV(k)],{F:['m_total '+dF+' ÷ t','{mt} × '+dN+' ÷ {t}',k=>k.mt*dV(k)/k.t],mt:['F t ÷ '+dF,'{F} × {t} ÷ '+dN,k=>k.F*k.t/dV(k)],t:['m_total '+dF+' ÷ F','{mt} × '+dN+' ÷ {F}',k=>k.mt*dV(k)/k.F],v:['F t ÷ m_total'+(back?' − v_f':''),'{F} × {t} ÷ {mt}'+(back?' − {vf}':''),k=>S0(k.F*k.t/k.mt,back?-k.vf:0)]})];
 return {vars,eqs,find:'F',cfg:{w,back},...rules(MASS,TIME,[k=>neg(k.vf)||neg(k.v),'A speed would be negative. Check your numbers.','تصبح إحدى السرعات سالبة. راجع أعدادك.'])}}

/* 5 · two objects on one line */
const A1=['A','الجسم A'],B1=['B','الجسم B'];
function lineSetup(o){const y=o.y||'stick',st=y==='stick',ap=y==='apart',el=y==='elas',P=ap||st;
 const mA=vm('mA','m_A','Mass of A','كتلة A'),mB=vm('mB','m_B','Mass of B','كتلة B'),vars=[mA,mB],eqs=[],M=vm('M','M','Total mass','الكتلة الكلية',MORE),p=vp('p','p','Total momentum','الزخم الكلي',ap?{}:{});
 if(ap)vars.push(vv('V','v_i','Velocity before (both together)','السرعة قبل (الجسمان معًا)'));else vars.push(vv('vAi','v_Ai','Velocity of A before','سرعة A قبل'),vv('vBi','v_Bi','Velocity of B before','سرعة B قبل'));
 if(st)vars.push(vv('V','v_f','Velocity after (stuck together)','السرعة بعد (ملتصقين)'));else vars.push(vv('vAf','v_Af','Velocity of A after','سرعة A بعد'),vv('vBf','v_Bf','Velocity of B after','سرعة B بعد'));
 vars.push(p);const vi=ap?'V':'vAi',vis=ap?'v_i':'v_Ai',vj=ap?'V':'vBi',vjs=ap?'v_i':'v_Bi',vf=st?'V':'vAf',vfs=st?'v_f':'v_Af',vg=st?'V':'vBf',vgs=st?'v_f':'v_Bf';
 const bef=[['mA','m_A','vAi','v_Ai'],['mB','m_B','vBi','v_Bi']],aft=[['mA','m_A','vAf','v_Af'],['mB','m_B','vBf','v_Bf']],LT={late:1};
 eqs.push(sum('M','M',[['mA',1,'m_A'],['mB',1,'m_B']]));
 eqs.push(ap?prod('p','p','M','M','V','v_i',undefined,' '):mv('p','p',bef),st?prod('p','p','M','M','V','v_f',undefined,' '):mv('p','p',aft));
 /* the momentum that A gives to B */
 eqs.push(dmv('J','J','mB','m_B',vg,vgs,vj,vjs,LT),dmv('J','J','mA','m_A',vi,vis,vf,vfs,LT),{...prod('J','J','F','F','t','Δt',NOF,' ')});
 if(st)eqs.push({t:'m_A(v_Ai − v_f) = m_B(v_f − v_Bi)',late:1,v:['M','mA','V','vAi','vBi'],r:k=>[k.mA*(k.vAi-k.V),(k.M-k.mA)*(k.V-k.vBi),k.M*(Math.abs(k.V)+Math.abs(k.vAi))],s:{mA:(k,N)=>S0(k.vAi,-k.vBi)?{f:'M(v_f − v_Bi) ÷ (v_Ai − v_Bi)',n:`${N('M')} × (${N('V')} − ${N('vBi')}) ÷ (${N('vAi')} − ${N('vBi')})`,v:[k.M*S0(k.V,-k.vBi)/S0(k.vAi,-k.vBi)]}:null}});
 /* closing and leaving speed */
 if(!ap)eqs.push(sum('u','u',[['vAi',1,'v_Ai'],['vBi',-1,'v_Bi']]));if(!st)eqs.push(sum('w','w',[['vBf',1,'v_Bf'],['vAf',-1,'v_Af']]));
 const com=(id,s,S1,m,ms,q,qs)=>({t:`${s} = (p ${S1>0?'+':'−'} ${ms} ${qs}) ÷ M`,late:1,v:[id,'p',m,q,'M'],r:k=>[k[id]*k.M,k.p+S1*k[m]*k[q],Math.abs(k.p)+Math.abs(k[m]*k[q])],s:{[id]:(k,N)=>k.M?{f:`(p ${S1>0?'+':'−'} ${ms} ${qs}) ÷ M`,n:`(${N('p')} ${S1>0?'+':'−'} ${N(m)} × ${N(q)}) ÷ ${N('M')}`,v:[S0(k.p,S1*k[m]*k[q])/k.M]}:null}});
 if(!st)eqs.push(com('vAf','v_Af',-1,'mB','m_B','w','w'),com('vBf','v_Bf',1,'mA','m_A','w','w'));if(!ap)eqs.push(com('vAi','v_Ai',1,'mB','m_B','u','u'),com('vBi','v_Bi',-1,'mA','m_A','u','u'));
 if(el){eqs.push(same('w','w','u','u'),lin('v_Bf − v_Af = v_Ai − v_Bi',['vAi','vBi','vAf','vBf'],k=>[k.vBf-k.vAf,k.vAi-k.vBi,Math.abs(k.vAf)+Math.abs(k.vBf)],{vBf:['v_Ai − v_Bi + v_Af','{vAi} − {vBi} + {vAf}',k=>S0(k.vAi,-k.vBi,k.vAf)],vAf:['v_Bf − v_Ai + v_Bi','{vBf} − {vAi} + {vBi}',k=>S0(k.vBf,-k.vAi,k.vBi)],vAi:['v_Bf − v_Af + v_Bi','{vBf} − {vAf} + {vBi}',k=>S0(k.vBf,-k.vAf,k.vBi)],vBi:['v_Ai − v_Bf + v_Af','{vAi} − {vBf} + {vAf}',k=>S0(k.vAi,-k.vBf,k.vAf)]}));
  const cl=(f,fs,a,as,b,bs,i,is,j,js)=>lin(`${fs} = ((${as} − ${bs})${is} + 2${bs} ${js}) ÷ (${as} + ${bs})`,[f,a,b,i,j],k=>[k[f]*(k[a]+k[b]),(k[a]-k[b])*k[i]+2*k[b]*k[j],(k[a]+k[b])*(Math.abs(k[i])+Math.abs(k[j]))],{[f]:[`((${as} − ${bs})${is} + 2${bs} ${js}) ÷ (${as} + ${bs})`,`(({${a}} − {${b}}) × {${i}} + 2 × {${b}} × {${j}}) ÷ ({${a}} + {${b}})`,k=>S0((k[a]-k[b])*k[i],2*k[b]*k[j])/(k[a]+k[b])],
   [a]:[`${bs}(2${js} − ${is} − ${fs}) ÷ (${fs} − ${is})`,`{${b}} × (2 × {${j}} − {${i}} − {${f}}) ÷ ({${f}} − {${i}})`,k=>k[b]*S0(2*k[j],-k[i],-k[f])/S0(k[f],-k[i])],[b]:[`${as}(${is} − ${fs}) ÷ (${fs} + ${is} − 2${js})`,`{${a}} × ({${i}} − {${f}}) ÷ ({${f}} + {${i}} − 2 × {${j}})`,k=>k[a]*S0(k[i],-k[f])/S0(k[f],k[i],-2*k[j])],
   [j]:[`((${as} + ${bs})${fs} − (${as} − ${bs})${is}) ÷ (2${bs})`,`(({${a}} + {${b}}) × {${f}} − ({${a}} − {${b}}) × {${i}}) ÷ (2 × {${b}})`,k=>S0((k[a]+k[b])*k[f],-(k[a]-k[b])*k[i])/(2*k[b])],[i]:[`((${as} + ${bs})${fs} − 2${bs} ${js}) ÷ (${as} − ${bs})`,`(({${a}} + {${b}}) × {${f}} − 2 × {${b}} × {${j}}) ÷ ({${a}} − {${b}})`,k=>S0((k[a]+k[b])*k[f],-2*k[b]*k[j])/S0(k[a],-k[b])]},{late:0});
  eqs.push(cl('vAf','v_Af','mA','m_A','mB','m_B','vAi','v_Ai','vBi','v_Bi'),cl('vBf','v_Bf','mB','m_B','mA','m_A','vBi','v_Bi','vAi','v_Ai'))}
 /* energy */
 const KI=vE('Ki','KE_i','Kinetic energy before','الطاقة الحركية قبل',{...P0,...MORE}),KF=vE('Kf','KE_f','Kinetic energy after','الطاقة الحركية بعد',{...P0,...MORE});
 eqs.push(ap?{...kes('Ki','KE_i',[['M','M','V','v_i']])}:kes('Ki','KE_i',bef,false,LT),st?kes('Kf','KE_f',[['M','M','V','v_f']]):kes('Kf','KE_f',aft,false,LT));
 const red=(q,qs,ex)=>({t:`${ap?'E':'KE_lost'} = ½(m_A m_B ÷ M)${qs}²${ex?'(1 − e²)':''}`,late:1,v:['dK','mA','mB','M',q].concat(ex?['e']:[]),r:k=>[k.dK,.5*k.mA*k.mB/k.M*k[q]**2*(ex?1-k.e**2:1),k.mA*k.mB/k.M*k[q]**2],s:{
   [q]:(k,N)=>{const c=.5*k.mA*k.mB/k.M*(ex?1-k.e**2:1);if(!(c>0))return null;if(k.dK<0)return {v:[],no:NEGKE};return {f:`±√(2${ap?'E':'KE_lost'} M ÷ (m_A m_B${ex?'(1 − e²)':''}))`,n:`±√(2 × ${N('dK')} × ${N('M')} ÷ (${N('mA')} × ${N('mB')}${ex?` × (1 − ${N('e')}²)`:''}))`,v:pm(SQ(k.dK/c))}},
   ...(ex?{e:(k,N)=>{const c=.5*k.mA*k.mB/k.M*k[q]**2;if(!c)return null;const d=S0(1,-k.dK/c);return d<0?{v:[],no:{en:'This is more energy than a collision like this can lose.',ar:'هذه طاقة أكبر مما يمكن أن يفقده هذا التصادم.'}}:{f:'√(1 − 2KE_lost M ÷ (m_A m_B u²))',n:`√(1 − 2 × ${N('dK')} × ${N('M')} ÷ (${N('mA')} × ${N('mB')} × ${N(q)}²))`,v:[SQ(d)]}}}:{})}});
 if(ap){vars.push(vE('dK','E','Energy released (KE gained)','الطاقة المتحررة (زيادة KE)',P0),vv('w','w','Speed at which they move apart','سرعة ابتعاد أحدهما عن الآخر',MORE));eqs.push(sum('dK','E',[['Kf',1,'KE_f'],['Ki',-1,'KE_i']]),red('w','w'),
   {t:'E = ½(m_A M ÷ m_B)(v_Af − v_i)²',late:1,v:['dK','mA','mB','vAf','V'],r:k=>[k.dK*k.mB,.5*k.mA*(k.mA+k.mB)*(k.vAf-k.V)**2],s:{mB:(k,N)=>{const c=.5*k.mA*(k.vAf-k.V)**2,d=S0(k.dK,-c);return d>0?{f:'½m_A²(v_Af − v_i)² ÷ (E − ½m_A(v_Af − v_i)²)',n:`½ × ${N('mA')}² × (${N('vAf')} − ${N('V')})² ÷ (${N('dK')} − ½ × ${N('mA')} × (${N('vAf')} − ${N('V')})²)`,v:[c*k.mA/d]}:{v:[],no:{en:'A alone would need more energy than that.',ar:'يحتاج A وحده إلى طاقة أكبر من ذلك.'}}}}})}
 else{if(!el){vars.push(vE('dK','KE_lost','Kinetic energy lost','الطاقة الحركية المفقودة'),V_('pc','loss %','Part of the KE that is lost','نسبة الطاقة الحركية المفقودة','pct'));eqs.push(sum('dK','KE_lost',[['Ki',1,'KE_i'],['Kf',-1,'KE_f']]),pctEq('pc','dK','Ki'),red('u','u',!st));if(st)eqs.push(pctM('M','M','vBi'),pctA('vBi'),kep('Kf','KE_f','p','p','M','M',false,{late:1}));if(!st){eqs.push({...prod('w','w','e','e','u','u',{en:'Two objects with the same velocity never meet.',ar:'الجسمان اللذان لهما السرعة نفسها لا يلتقيان.'},' '),t:'v_Bf − v_Af = e(v_Ai − v_Bi)'})}}
  else eqs.push(same('Kf','KE_f','Ki','KE_i',LT));
  if(!st&&!el)vars.splice(6,0,V_('e','e','Bounce number e (0 = stick, 1 = elastic)','معامل الارتداد e (0 = التصاق، 1 = مرن)','',y==='e'?P0:{...P0,...MORE}));
  vars.push(vv('u','u','Speed at which they meet (v_Ai − v_Bi)','سرعة اقتراب أحدهما من الآخر (v_Ai − v_Bi)',MORE));if(!st)vars.push(vv('w','w','Speed at which they leave (v_Bf − v_Af)','سرعة ابتعاد أحدهما عن الآخر (v_Bf − v_Af)',MORE))}
 vars.push(vp('J','J','Impulse on B (on A it is −J)','الدفع على B (وعلى A يساوي −J)',MORE),vF('F','F','Average force on B (on A it is −F)','متوسط القوة على B (وعلى A تساوي −F)',MORE),vT('t','Δt','','',MORE),KI,KF,M);
 const hit=k=>k.u!==undefined&&k.u!==null?k.u:k.vAi!==undefined&&k.vBi!==undefined?S0(k.vAi,-k.vBi):undefined,leave=k=>k.vAf!==undefined&&k.vBf!==undefined?S0(k.vBf,-k.vAf):undefined;
 return {vars:vars.map(v=>v.id==='e'&&y==='any'?{...v,group:'more'}:v),eqs,find:st?'V':'vBf',cfg:{y},assume:ap?[{id:'V',v:0,soft:1,if:k=>!k.p&&!k.Ki}]:[{id:'vBi',v:0,soft:1,if:(k,T)=>k.vAi!==undefined||k.pc!==undefined||/^(?:vAi|Ki|pc)$/.test(T)}],
  ...rules(MASS,TIME,[k=>!ap&&hit(k)===0,'Both have the same velocity, so they never collide. Check the signs: left is negative.','للجسمين السرعة نفسها فلا يتصادمان. راجع الإشارات: اليسار سالب.'],
   [k=>!ap&&!st&&hit(k)!==undefined&&leave(k)!==undefined&&hit(k)*leave(k)<0,'The objects would pass through each other. Check the signs: left is negative.','يعبر أحد الجسمين من خلال الآخر. راجع الإشارات: اليسار سالب.'],
   [k=>!st&&neg(k.e)||y==='e'&&k.e>1+1e-9,'e must be between 0 and 1.','يجب أن تكون e بين 0 و 1.'],[k=>ap&&neg(k.dK),'Pushing apart needs energy, so the kinetic energy cannot get smaller.','الدفع بعيدًا يحتاج إلى طاقة، فلا يمكن أن تقل الطاقة الحركية.'],[k=>neg(k.Ki)||neg(k.Kf)||y==='e'&&k.dK<-1e-9*Math.abs(k.Ki),NEGKE.en,NEGKE.ar])}}

/* 6 · in a plane: every momentum is an arrow with two parts */
const W3={A:['A','A'],B:['B','B'],C:['C','C']};
function planeSetup(o){const y=o.y||'stick',el=y==='elas',before=y==='stick'||y==='free'||el?['A','B']:['T'],after=y==='stick'?['T']:y==='three'?['A','B','C']:['A','B'],vars=[],eqs=[],all=[];
 const names=y==='three'?['A','B','C']:['A','B'];names.forEach(c=>vars.push(vm('m'+c,'m_'+c,'Mass of '+c,'كتلة '+c)));
 const one=(c,f)=>{const T=c==='T',i=c+(f?'f':'i'),s=T?(f?'f':'i'):c+(f?'f':'i'),w=T?[f?'both together, after':'the whole object, before',f?'الجسمين معًا بعد':'الجسم كله قبل']:[c+(f?' after':' before'),c+(f?' بعد':' قبل')];all.push([i,s,f,T]);
  vars.push(vv('v'+i,'v_'+s,'Speed of '+w[0],'مقدار سرعة '+w[1],P0),V_('th'+i,'θ_'+s,'Direction of '+w[0],'اتجاه '+w[1],'dir'));
  /* at rest there is no momentum, so the direction is not needed */
  ['x','y'].forEach(a=>eqs.push({t:`v_${s} = 0, p_${s+a} = 0`,v:['p'+i+a,'v'+i],s:{['p'+i+a]:k=>k['v'+i]===0?{f:'0',n:'0',v:[0]}:null}}));
  eqs.push(prod('p'+i,'p_'+s,T?'M':'m'+c,T?'M':'m_'+c,'v'+i,'v_'+s,undefined,' '),...parts('p'+i,'p_'+s,'th'+i,'θ_'+s,'p'+i+'x','p_'+s+'x','p'+i+'y','p_'+s+'y',true));
  /* a direction along an axis has no part along the other one, whatever the size */
  [['x',cs,'cos'],['y',sn,'sin']].forEach(([a,fn,w])=>eqs.push({t:`p_${s+a} = p_${s} ${w} θ_${s}`,v:['p'+i+a,'th'+i],s:{['p'+i+a]:(k,N)=>fn(k['th'+i])===0?{f:`p_${s} ${w} θ_${s}`,n:`p_${s} × ${w} ${N('th'+i)}°`,v:[0]}:null}}))};
 before.forEach(c=>one(c,0));after.forEach(c=>one(c,1));
 eqs.push(sum('M','M',names.map(c=>['m'+c,1,'m_'+c])));
 ['x','y'].forEach(a=>{vars.push(vp('P'+a,'p_'+a,a==='x'?'Total momentum along x (east)':'Total momentum along y (north)',a==='x'?'الزخم الكلي على x (الشرق)':'الزخم الكلي على y (الشمال)',MORE));[0,1].forEach(f=>{const L=all.filter(q=>q[2]===f);eqs.push(L.length>1?sum('P'+a,'p_'+a,L.map(q=>['p'+q[0]+a,1,'p_'+q[1]+a])):same('P'+a,'p_'+a,'p'+L[0][0]+a,'p_'+L[0][1]+a))})});
 all.forEach(([i,s,f,T])=>vars.push(vp('p'+i,'p_'+s,'Size of the momentum '+(T?(f?'after':'before'):'of '+i[0]+(f?' after':' before')),'مقدار الزخم '+(T?(f?'بعد':'قبل'):i[0]+(f?' بعد':' قبل')),{...P0,...MORE}),...['x','y'].map(a=>vp('p'+i+a,'p_'+s+a,(T?'Momentum':'Momentum of '+i[0])+(f?' after':' before')+', along '+a,(T?'الزخم':'زخم '+i[0])+(f?' بعد':' قبل')+' على '+a,MORE))));
 /* look at right angles to one momentum: that one drops out */
 all.forEach(out=>{const T=all.filter(q=>q!==out),w=q=>q[2]?-1:1,nz=k=>T.filter(q=>k['p'+q[0]]!==0);T.forEach(me=>{const O=T.filter(q=>q!==me);eqs.push({t:`p_${me[1]} ⟂ θ_${out[1]}`,late:1,v:['p'+me[0],...O.map(q=>'p'+q[0]),...T.map(q=>'th'+q[0]),'th'+out[0]],s:{['p'+me[0]]:(k,N)=>{const a0=k['th'+out[0]],den=sn(k['th'+me[0]]-a0);if(Math.abs(den)<1e-9)return null;const top=S0(...O.map(q=>w(q)*k['p'+q[0]]*sn(k['th'+q[0]]-a0))),g=-w(me),jn=f=>O.map((q,i)=>(w(q)*g<0?(i?' − ':'−'):i?' + ':'')+f(q)).join('');return {f:`(${jn(q=>`p_${q[1]} sin(θ_${q[1]} − θ_${out[1]})`)}) ÷ sin(θ_${me[1]} − θ_${out[1]})`,n:`(${jn(q=>`${N('p'+q[0])} × sin(${N('th'+q[0])}° − ${N('th'+out[0])}°)`)}) ÷ sin(${N('th'+me[0])}° − ${N('th'+out[0])}°)`,v:[g*top/den]}}},ti:out[1]})})});
 eqs.forEach(e=>{if(e.ti)e.t=`Σp sin(θ − θ_${e.ti}) = 0`});
 if(el){/* B at rest before. Along the way of A */
  eqs.push(sum('ga','α',[['thAf',1,'θ_Af'],['thAi',-1,'θ_Ai']]),sum('gb','β',[['thBf',1,'θ_Bf'],['thAi',-1,'θ_Ai']]));vars.push(V_('ga','α','Angle that A turns','زاوية انحراف A','ang',{...MORE,nf:1}),V_('gb','β','Angle of B from the first direction of A','زاوية B عن الاتجاه الأول لـ A','ang',{...MORE,nf:1}));
  eqs.push({t:'(m_A + m_B)v_Af² − 2m_A v_Ai v_Af cos α + (m_A − m_B)v_Ai² = 0',v:['vAf','mA','mB','vAi','ga'],r:k=>[(k.mA+k.mB)*k.vAf**2+k.mA*k.vAi**2,2*k.mA*k.vAi*k.vAf*cs(k.ga)+k.mB*k.vAi**2],s:{vAf:(k,N)=>{const c=cs(k.ga),d=k.mB**2-(k.mA*sn(k.ga))**2;if(d<-1e-12*k.mB**2)return {v:[],no:{en:'A cannot turn by such a big angle here, because it is heavier than B.',ar:'لا يمكن أن ينحرف A بهذه الزاوية الكبيرة هنا، لأنه أثقل من B.'}};const r=root0(d,k.mB**2),R=[k.mA*c+r,k.mA*c-r].map(v=>k.vAi*S0(v)/(k.mA+k.mB)).filter(v=>v>1e-12*k.vAi);return {f:'v_Ai(m_A cos α ± √(m_B² − m_A² sin² α)) ÷ (m_A + m_B)',n:`${N('vAi')} × (${N('mA')} × cos ${N('ga')}° ± √(${N('mB')}² − ${N('mA')}² × sin² ${N('ga')}°)) ÷ (${N('mA')} + ${N('mB')})`,v:R,no:{en:'A would stop, so it has no direction.',ar:'يتوقف A فلا يكون له اتجاه.'}}},
    vAi:(k,N)=>{const q=quad(k.mA-k.mB,-2*k.mA*k.vAf*cs(k.ga),(k.mA+k.mB)*k.vAf**2);if(!q)return null;const v=q.filter(v=>v>0);return {f:'the positive answer for v_Ai',n:`(${N('mA')} − ${N('mB')})v_Ai² − 2 × ${N('mA')} × ${N('vAf')} × cos ${N('ga')}° × v_Ai + (${N('mA')} + ${N('mB')}) × ${N('vAf')}² = 0`,v,eq:1}}}},
   {t:'v_Bf = 2m_A v_Ai cos β ÷ (m_A + m_B)',v:['vBf','mA','mB','vAi','gb'],r:k=>[k.vBf*(k.mA+k.mB),2*k.mA*k.vAi*cs(k.gb)],s:{vBf:(k,N)=>{const v=2*k.mA*k.vAi*cs(k.gb)/(k.mA+k.mB);return v<=0?{v:[],no:{en:'B is hit from behind, so it must move less than 90° from the first direction of A.',ar:'يُدفع B إلى الأمام، فيجب أن يتحرك بزاوية أقل من 90° عن الاتجاه الأول لـ A.'}}:{f:'2m_A v_Ai cos β ÷ (m_A + m_B)',n:`2 × ${N('mA')} × ${N('vAi')} × cos ${N('gb')}° ÷ (${N('mA')} + ${N('mB')})`,v:[v]}},vAi:(k,N)=>cs(k.gb)>0?{f:'v_Bf(m_A + m_B) ÷ (2m_A cos β)',n:`${N('vBf')} × (${N('mA')} + ${N('mB')}) ÷ (2 × ${N('mA')} × cos ${N('gb')}°)`,v:[k.vBf*(k.mA+k.mB)/(2*k.mA*cs(k.gb))]}:null,
    mB:(k,N)=>k.vBf?{f:'2m_A v_Ai cos β ÷ v_Bf − m_A',n:`2 × ${N('mA')} × ${N('vAi')} × cos ${N('gb')}° ÷ ${N('vBf')} − ${N('mA')}`,v:[S0(2*k.mA*k.vAi*cs(k.gb)/k.vBf,-k.mA)]}:null}})}
 /* energy */
 const Tm=q=>q[3]?['M','M','v'+q[0],'v_'+q[1]]:['m'+q[0][0],'m_'+q[0][0],'v'+q[0],'v_'+q[1]],give=before[0]==='T';vars.push(vE('Ki','KE_i','Kinetic energy before','الطاقة الحركية قبل',{...P0,...MORE}),vE('Kf','KE_f','Kinetic energy after','الطاقة الحركية بعد',{...P0,...MORE}));
 eqs.push(kes('Ki','KE_i',all.filter(q=>!q[2]).map(Tm),true,{late:1}),kes('Kf','KE_f',all.filter(q=>q[2]).map(Tm),true,{late:1}));
 if(el)eqs.push(same('Kf','KE_f','Ki','KE_i'));else{vars.push(vE('dK',give?'E':'KE_lost',give?'Energy released (KE gained)':'Kinetic energy lost',give?'الطاقة المتحررة (زيادة KE)':'الطاقة الحركية المفقودة'));eqs.push(give?sum('dK','E',[['Kf',1,'KE_f'],['Ki',-1,'KE_i']]):sum('dK','KE_lost',[['Ki',1,'KE_i'],['Kf',-1,'KE_f']]))}
 vars.push(vm('M','M','Total mass','الكتلة الكلية',MORE));
 const rest0=y==='three'||y==='two'?[{id:'vTi',v:0,soft:1,if:(k,T)=>!/Ti|^P/.test(T)&&['pTi','thTi','pTix','pTiy','Px','Py','Ki'].every(i=>!k[i])}]:el?[]:[{id:'vBi',v:0,soft:1,if:(k,T)=>!/Bi/.test(T)&&['pBi','thBi','pBix','pBiy'].every(i=>!k[i])}];
 return {vars,eqs,find:y==='stick'?'vTf':y==='three'?'vCf':'vBf',cfg:{y,all},fixed:el?{vBi:0}:undefined,assume:[...rest0,{id:'thAi',v:0,if:(k,T)=>el&&T!=='thAi',why:{en:'We draw the first direction of A towards the east:',ar:'نرسم الاتجاه الأول لـ A نحو الشرق:'}}],
  ...rules(MASS,[k=>all.some(q=>neg(k['v'+q[0]])||neg(k['p'+q[0]])),'A speed would be negative. The directions do not fit together.','تصبح إحدى السرعات سالبة. الاتجاهات لا تتفق معًا.'],[k=>give&&k.dK<-1e-9*(k.Ki||0),'An explosion adds kinetic energy, but here it gets smaller. Check your numbers.','الانفجار يزيد الطاقة الحركية، لكنها تقل هنا. راجع أعدادك.'])}}

/* 7 · they stick (or the bullet goes through), and then the block rises, slides, presses a spring or falls */
function thenSetup(o){const a=o.a||'up',st=(o.c||'stick')==='stick',b0=o.b||'moves',ang=a==='up',X=[],Q=[];
 const vars=[vm('mA','m_A','Mass of A (the bullet)','كتلة A (الرصاصة)'),vm('mB','m_B','Mass of B (the block)','كتلة B (القالب)')].concat(b0==='drop'?[vL('h0','h_0','A comes down from this height','الارتفاع الذي ينزل منه A')]:[],[vv('v','v_A','Speed of A just before','سرعة A قبل التصادم مباشرة',P0)],st?[]:[vv('vo','v_out','Speed of A after it goes through','سرعة A بعد خروجه',P0)],[vv('V','v_B',st?'Speed just after (together)':'Speed of B just after',st?'السرعة بعد التصادم مباشرة (معًا)':'سرعة B بعد التصادم مباشرة',P0)]);
 const eqs=[mv('p','p',[['mA','m_A','v','v_A']])];eqs.push(...(st?[sum('Mt','M',[['mA',1,'m_A'],['mB',1,'m_B']]),prod('p','p','Mt','M','V','v_B',undefined,' '),{t:'m_A v_A = (m_A + m_B)v_B',late:1,v:['mA','mB','v','V'],r:k=>[k.mA*k.v,(k.mA+k.mB)*k.V],s:{mA:(k,N)=>S0(k.v,-k.V)?{f:'m_B v_B ÷ (v_A − v_B)',n:`${N('mB')} × ${N('V')} ÷ (${N('v')} − ${N('V')})`,v:[k.mB*k.V/S0(k.v,-k.V)]}:null}}]:[mv('p','p',[['mA','m_A','vo','v_out'],['mB','m_B','V','v_B']]),{t:'m_A(v_A − v_out) = m_B v_B',late:1,v:['mA','mB','v','vo','V'],r:k=>[k.mA*(k.v-k.vo),k.mB*k.V,k.mA*k.v],s:{mA:(k,N)=>S0(k.v,-k.vo)?{f:'m_B v_B ÷ (v_A − v_out)',n:`${N('mB')} × ${N('V')} ÷ (${N('v')} − ${N('vo')})`,v:[k.mB*k.V/S0(k.v,-k.vo)]}:null}}]));
 const M2=st?'Mt':'mB',Ms=st?'M':'m_B';
 if(b0==='drop')eqs.push(tor('v','v_A','g','g','h0','h_0',1));
 if(a==='up'){vars.push(vL('h','h','Height that it rises','الارتفاع الذي يصل إليه'),vL('Lr','L','Length of the string','طول الخيط',MORE),V_('th','θ','Greatest angle of the string','أكبر زاوية للخيط','ang',{...P0,...MORE}),vG());eqs.push(tor('V','v_B','g','g','h','h',1),{t:'h = L(1 − cos θ)',v:['h','Lr','th'],r:k=>[k.h,k.Lr*(1-cs(k.th)),k.Lr],s:{h:(k,N)=>({f:'L(1 − cos θ)',n:`${N('Lr')} × (1 − cos ${N('th')}°)`,v:[k.Lr*(1-cs(k.th))]}),Lr:(k,N)=>cs(k.th)<1?{f:'h ÷ (1 − cos θ)',n:`${N('h')} ÷ (1 − cos ${N('th')}°)`,v:[k.h/(1-cs(k.th))]}:null,th:(k,N)=>{if(!k.Lr)return null;const q=inv('acos',1-k.h/k.Lr);return q===null?{v:[],no:{en:'It would rise more than twice the length of the string.',ar:'يرتفع أكثر من ضعف طول الخيط.'}}:{f:'cos⁻¹(1 − h ÷ L)',n:`cos⁻¹(1 − ${N('h')} ÷ ${N('Lr')})`,v:[q]}}}})}
 if(a==='slide'){vars.push(V_('mu','μ','Coefficient of kinetic friction','معامل الاحتكاك الحركي','',P0),vL('d','d','Distance until it stops','المسافة حتى يتوقف'),vF('f','f','Friction force','قوة الاحتكاك',{...P0,...MORE}),vG());eqs.push({t:'v_B² = 2μgd',v:['V','mu','g','d'],r:k=>[k.V**2,2*k.mu*k.g*k.d],s:{V:(k,N)=>({f:'√(2μgd)',n:`√(2 × ${N('mu')} × ${N('g')} × ${N('d')})`,v:[SQ(2*k.mu*k.g*k.d)]}),mu:(k,N)=>k.g*k.d?{f:'v_B² ÷ (2gd)',n:`${N('V')}² ÷ (2 × ${N('g')} × ${N('d')})`,v:[k.V**2/(2*k.g*k.d)]}:null,d:(k,N)=>k.g*k.mu?{f:'v_B² ÷ (2μg)',n:`${N('V')}² ÷ (2 × ${N('mu')} × ${N('g')})`,v:[k.V**2/(2*k.g*k.mu)]}:null,g:(k,N)=>k.d*k.mu?{f:'v_B² ÷ (2μd)',n:`${N('V')}² ÷ (2 × ${N('mu')} × ${N('d')})`,v:[k.V**2/(2*k.d*k.mu)]}:null}},
   lin(`f = μ${Ms} g`,['f','mu',M2,'g'],k=>[k.f,k.mu*k[M2]*k.g],{f:[`μ${Ms} g`,`{mu} × {${M2}} × {g}`,k=>k.mu*k[M2]*k.g],mu:[`f ÷ (${Ms} g)`,`{f} ÷ ({${M2}} × {g})`,k=>k.f/(k[M2]*k.g)]}),{...prod('Kf','KE_f','f','f','d','d',undefined,' '),t:'f d = KE_f'})}
 if(a==='spring'){vars.push(V_('k','k','Spring constant','ثابت النابض','spring',P0),vL('x','x','How far the spring is pressed','مقدار انضغاط النابض'));eqs.push({t:`½${Ms} v_B² = ½kx²`,v:['V',M2,'k','x'],r:k=>[k[M2]*k.V**2,k.k*k.x**2],s:{V:(k,N)=>k[M2]?{f:`x√(k ÷ ${Ms})`,n:`${N('x')} × √(${N('k')} ÷ ${N(M2)})`,v:[k.x*SQ(k.k/k[M2])]}:null,x:(k,N)=>k.k?{f:`v_B√(${Ms} ÷ k)`,n:`${N('V')} × √(${N(M2)} ÷ ${N('k')})`,v:[k.V*SQ(k[M2]/k.k)]}:null,k:(k,N)=>k.x?{f:`${Ms} v_B² ÷ x²`,n:`${N(M2)} × ${N('V')}² ÷ ${N('x')}²`,v:[k[M2]*k.V**2/k.x**2]}:null}},{t:'KE_f = ½kx²',v:['Kf','k','x'],r:k=>[k.Kf,.5*k.k*k.x**2],s:{Kf:(k,N)=>({f:'½kx²',n:`½ × ${N('k')} × ${N('x')}²`,v:[.5*k.k*k.x**2]})}});if(b0==='drop')vars.push(vG())}
 if(a==='table'){vars.push(vL('H','H','Height of the table','ارتفاع الطاولة'),vL('D','D','Distance from the table where it lands','بُعد نقطة السقوط عن الطاولة'),vT('T','t','Time in the air','زمن السقوط'),vG());eqs.push({t:'H = ½gt²',v:['H','g','T'],r:k=>[k.H,.5*k.g*k.T**2],s:{H:(k,N)=>({f:'½gt²',n:`½ × ${N('g')} × ${N('T')}²`,v:[.5*k.g*k.T**2]}),T:(k,N)=>k.g?{f:'√(2H ÷ g)',n:`√(2 × ${N('H')} ÷ ${N('g')})`,v:[SQ(2*k.H/k.g)]}:null,g:(k,N)=>k.T?{f:'2H ÷ t²',n:`2 × ${N('H')} ÷ ${N('T')}²`,v:[2*k.H/k.T**2]}:null}},prod('D','D','V','v_B','T','t',undefined,' '))}
 vars.push(vp('p','p','Total momentum','الزخم الكلي',{...P0,...MORE}),vE('Ki','KE_i','Kinetic energy before','الطاقة الحركية قبل',{...P0,...MORE}),vE('Kf','KE_f','Kinetic energy just after','الطاقة الحركية بعد التصادم مباشرة',{...P0,...MORE}),vE('dK','KE_lost','Kinetic energy lost','الطاقة الحركية المفقودة'),V_('pc','loss %','Part of the KE that is lost','نسبة الطاقة الحركية المفقودة','pct'));if(st)vars.push(vm('Mt','M','Total mass','الكتلة الكلية',MORE));
 eqs.push(kes('Ki','KE_i',[['mA','m_A','v','v_A']],true,{late:1}),st?kes('Kf','KE_f',[['Mt','M','V','v_B']],true):kes('Kf','KE_f',[['mA','m_A','vo','v_out'],['mB','m_B','V','v_B']],true),sum('dK','KE_lost',[['Ki',1,'KE_i'],['Kf',-1,'KE_f']]),pctEq('pc','dK','Ki'),kep('Ki','KE_i','p','p','mA','m_A',true,{late:1}));if(st)eqs.push(kep('Kf','KE_f','p','p','Mt','M',true,{late:1}),pctM('Mt','M'),pctA());
 let E=eqs.filter(e=>!e.v.includes('none'));if(!st)E=E.filter(e=>!(e.t==='f d = KE_f'||e.t==='KE_f = ½kx²'));   // KE_f then holds the bullet too
 return {vars,eqs:E,find:'v',cfg:{a,st,b:b0},...rules(MASS,TIME,[k=>neg(k.v)||neg(k.V)||neg(k.vo),'A speed would be negative. Check your numbers.','تصبح إحدى السرعات سالبة. راجع أعدادك.'],[k=>!st&&k.vo!==undefined&&k.V!==undefined&&k.vo<k.V*(1-1e-9),'A comes out slower than B moves, so it would stay inside.','يخرج A أبطأ من حركة B، فيبقى داخله.'],[k=>k.dK<-1e-9*(k.Ki||0),'The kinetic energy would grow in this collision. Check your numbers.','تزداد الطاقة الحركية في هذا التصادم. راجع أعدادك.'])}}

/* 8 · spinning */
const SHAPES=[['none',{en:'I know I (or want to find it)',ar:'أعرف I (أو أريد إيجاده)'}],['pt',{en:'Small object on a circle: mr²',ar:'جسم صغير على دائرة: mr²'},1,''],['ring',{en:'Ring or hoop: mr²',ar:'حلقة: mr²'},1,''],['disk',{en:'Disk or cylinder: ½mr²',ar:'قرص أو أسطوانة: ½mr²'},.5,'½'],['ball',{en:'Solid ball: ⅖mr²',ar:'كرة مصمتة: ⅖mr²'},.4,'0.4'],['shell',{en:'Hollow ball: ⅔mr²',ar:'كرة مجوفة: ⅔mr²'},2/3,'(2 ÷ 3)'],['rod',{en:'Rod about its centre: mL²/12',ar:'قضيب حول مركزه: mL²/12'},1/12,'(1 ÷ 12)'],['rodend',{en:'Rod about its end: mL²/3',ar:'قضيب حول طرفه: mL²/3'},1/3,'(1 ÷ 3)']];
const shapeEq=(I,Is,m,ms,r,rs,q)=>{const c=q[2],w=q[3],cf=w?(/\(|0/.test(w)?w+' ':w):'',cn=w?w.replace(/[()]/g,'')===w?w+' × ':w+' × ':'';return {t:`${Is} = ${cf}${ms} ${rs}²`,v:[I,m,r],r:k=>[k[I],c*k[m]*k[r]**2],s:{[I]:(k,N)=>({f:`${cf}${ms} ${rs}²`,n:`${cn}${N(m)} × ${N(r)}²`,v:[c*k[m]*k[r]**2]}),[m]:(k,N)=>k[r]?{f:w?`${Is} ÷ (${cf}${rs}²)`:`${Is} ÷ ${rs}²`,n:w?`${N(I)} ÷ (${cn}${N(r)}²)`:`${N(I)} ÷ ${N(r)}²`,v:[k[I]/(c*k[r]**2)]}:null,[r]:(k,N)=>k[m]?{f:w?`√(${Is} ÷ (${cf}${ms}))`:`√(${Is} ÷ ${ms})`,n:w?`√(${N(I)} ÷ (${cn}${N(m)}))`:`√(${N(I)} ÷ ${N(m)})`,v:[SQ(k[I]/(c*k[m]))]}:null}}};
const rotK=(K,Ks,I,Is,w,ws,x)=>kes(K,Ks,[[I,Is,w,ws]],false,x);
function spinSetup(o){const y=o.y||'change',vI=(id,s,en,ar,x)=>V_(id,s,en,ar,'inert',{...P0,...x}),vw=(id,s,en,ar,x)=>V_(id,s,en,ar,'angv',x),vLm=(id,s,en,ar,x)=>V_(id,s,en,ar,'amom',x);let vars,eqs,find='w2',assume=[],R=[MASS,TIME],triv;
 if(y==='one'){const q=SHAPES.find(s=>s[0]===(o.sh||'none'));vars=[vI('I','I','Moment of inertia','عزم القصور الذاتي'),vw('w','ω','Angular velocity','السرعة الزاوية المتجهة'),vLm('L','L','Angular momentum','الزخم الزاوي'),vE('K','KE','Kinetic energy of the spin','الطاقة الحركية الدورانية',P0)];eqs=[prod('L','L','I','I','w','ω'),rotK('K','KE','I','I','w','ω'),kep('K','KE','L','L','I','I')];if(q[2]){vars.unshift(vm('m','m','Mass','الكتلة'),vL('r',/rod/.test(q[0])?'L_rod':'r',/rod/.test(q[0])?'Length of the rod':'Radius',/rod/.test(q[0])?'طول القضيب':'نصف القطر'));eqs.unshift(shapeEq('I','I','m','m','r',/rod/.test(q[0])?'L_rod':'r',q))}find='L';triv=k=>neg(k.w)}
 else if(y==='torque'){vars=[vI('I','I','Moment of inertia','عزم القصور الذاتي'),vw('wi','ω_i','Angular velocity before','السرعة الزاوية قبل'),vw('wf','ω_f','Angular velocity after','السرعة الزاوية بعد'),V_('T_','τ','Torque','العزم','torq'),vT('t','Δt','Time that the torque acts','زمن تأثير العزم'),vLm('J','ΔL','Change in angular momentum','التغير في الزخم الزاوي'),vF('F','F','Force at right angles to the radius','القوة العمودية على نصف القطر',MORE),vL('r','r','Distance from the axis','البعد عن محور الدوران',MORE),vLm('Li','L_i','Angular momentum before','الزخم الزاوي قبل',MORE),vLm('Lf','L_f','Angular momentum after','الزخم الزاوي بعد',MORE)];
  eqs=[dmv('J','ΔL','I','I','wf','ω_f','wi','ω_i'),prod('J','ΔL','T_','τ','t','Δt',{en:'Without a torque the angular momentum cannot change.',ar:'من دون عزم لا يمكن أن يتغير الزخم الزاوي.'},' '),prod('T_','τ','F','F','r','r'),prod('Li','L_i','I','I','wi','ω_i',undefined,' '),prod('Lf','L_f','I','I','wf','ω_f',undefined,' '),sum('J','ΔL',[['Lf',1,'L_f'],['Li',-1,'L_i']])];find='T_';assume=[{id:'wf',v:0,soft:1,if:(k,T)=>T!=='wf'&&T!=='Lf'&&k.Lf===undefined&&(k.wi!==undefined||k.Li!==undefined)},{id:'wi',v:0,soft:1,if:(k,T)=>T!=='wi'&&T!=='Li'&&k.Li===undefined}]}
 else if(y==='change'){vars=[vI('I1','I_1','Moment of inertia before','عزم القصور قبل'),vw('w1','ω_1','Angular velocity before','السرعة الزاوية قبل'),vI('I2','I_2','Moment of inertia after','عزم القصور بعد'),vw('w2','ω_2','Angular velocity after','السرعة الزاوية بعد'),vLm('L','L','Angular momentum (it stays the same)','الزخم الزاوي (يبقى ثابتًا)'),vE('K1','KE_1','Kinetic energy before','الطاقة الحركية قبل',{...P0,...MORE}),vE('K2','KE_2','Kinetic energy after','الطاقة الحركية بعد',{...P0,...MORE}),vE('dK','ΔKE','Change in kinetic energy','التغير في الطاقة الحركية',MORE)];eqs=[prod('L','L','I1','I_1','w1','ω_1',undefined,' '),prod('L','L','I2','I_2','w2','ω_2',undefined,' '),
   lin('I_1 ω_1 = I_2 ω_2',['I1','w1','I2','w2'],k=>[k.I1*k.w1,k.I2*k.w2],{w2:['I_1 ω_1 ÷ I_2','{I1} × {w1} ÷ {I2}',k=>k.I1*k.w1/k.I2],w1:['I_2 ω_2 ÷ I_1','{I2} × {w2} ÷ {I1}',k=>k.I2*k.w2/k.I1],I1:['I_2 ω_2 ÷ ω_1','{I2} × {w2} ÷ {w1}',k=>k.I2*k.w2/k.w1],I2:['I_1 ω_1 ÷ ω_2','{I1} × {w1} ÷ {w2}',k=>k.I1*k.w1/k.w2]}),rotK('K1','KE_1','I1','I_1','w1','ω_1',{late:1}),rotK('K2','KE_2','I2','I_2','w2','ω_2',{late:1}),kep('K1','KE_1','L','L','I1','I_1'),kep('K2','KE_2','L','L','I2','I_2'),sum('dK','ΔKE',[['K2',1,'KE_2'],['K1',-1,'KE_1']]),lin('KE_1 ω_2 = KE_2 ω_1',['K1','K2','w1','w2'],k=>[k.K1*k.w2,k.K2*k.w1],{w2:['KE_2 ω_1 ÷ KE_1','{K2} × {w1} ÷ {K1}',k=>k.K2*k.w1/k.K1],w1:['KE_1 ω_2 ÷ KE_2','{K1} × {w2} ÷ {K2}',k=>k.K1*k.w2/k.K2]},{late:1})];triv=k=>neg(k.w1)&&neg(k.w2)}
 else if(y==='join'){vars=[vI('I1','I_1','Moment of inertia of 1','عزم القصور للجسم 1'),vw('w1','ω_1','Angular velocity of 1 before','السرعة الزاوية للجسم 1 قبل'),vI('I2','I_2','Moment of inertia of 2','عزم القصور للجسم 2'),vw('w2','ω_2','Angular velocity of 2 before','السرعة الزاوية للجسم 2 قبل'),vw('wf','ω_f','Angular velocity after (together)','السرعة الزاوية بعد (معًا)'),vLm('L','L','Total angular momentum','الزخم الزاوي الكلي'),vE('dK','KE_lost','Kinetic energy lost','الطاقة الحركية المفقودة'),vm('m','m','2 is a person or small object: its mass','الجسم 2 شخص أو جسم صغير: كتلته',MORE),vL('r','r','Its distance from the axis','بعده عن محور الدوران',MORE),vv('v','v','Its speed along the edge before it lands','سرعته على امتداد الحافة قبل الالتحاق',MORE),vI('I','I_total','Total moment of inertia','عزم القصور الكلي',MORE),vE('Ki','KE_i','Kinetic energy before','الطاقة الحركية قبل',{...P0,...MORE}),vE('Kf','KE_f','Kinetic energy after','الطاقة الحركية بعد',{...P0,...MORE})];
  eqs=[shapeEq('I2','I_2','m','m','r','r',SHAPES[1]),lin('v = ω_2 r',['v','w2','r'],k=>[k.v,k.w2*k.r],{v:['ω_2 r','{w2} × {r}',k=>k.w2*k.r],w2:['v ÷ r','{v} ÷ {r}',k=>k.v/k.r]}),mv('L','L',[['I1','I_1','w1','ω_1'],['I2','I_2','w2','ω_2']]),sum('I','I_total',[['I1',1,'I_1'],['I2',1,'I_2']]),prod('L','L','I','I_total','wf','ω_f',undefined,' '),
   dmv('J','J','I2','I_2','wf','ω_f','w2','ω_2',{late:1}),dmv('J','J','I1','I_1','w1','ω_1','wf','ω_f',{late:1}),kes('Ki','KE_i',[['I1','I_1','w1','ω_1'],['I2','I_2','w2','ω_2']],false,{late:1}),rotK('Kf','KE_f','I','I_total','wf','ω_f'),sum('dK','KE_lost',[['Ki',1,'KE_i'],['Kf',-1,'KE_f']])];vars.push(vLm('J','J','Angular momentum that 1 gives to 2','الزخم الزاوي الذي يعطيه 1 إلى 2',{...MORE}));find='wf';assume=[{id:'w2',v:0,soft:1,if:(k,T)=>!/^(?:w2|v)$/.test(T)&&k.v===undefined}]}
 else{vars=[vm('m','m','Mass of the object','كتلة الجسم'),vL('r1','r_1','Distance from the centre, 1','البعد عن المركز 1'),vv('v1','v_1','Speed, 1','مقدار السرعة 1',P0),vL('r2','r_2','Distance from the centre, 2','البعد عن المركز 2'),vv('v2','v_2','Speed, 2','مقدار السرعة 2',P0),vLm('L','L','Angular momentum','الزخم الزاوي',P0),V_('w1','ω_1','Angular velocity, 1','السرعة الزاوية 1','angv',{...P0,...MORE}),V_('w2','ω_2','Angular velocity, 2','السرعة الزاوية 2','angv',{...P0,...MORE})];
  const mvr=i=>lin(`L = m v_${i} r_${i}`,['L','m','v'+i,'r'+i],k=>[k.L,k.m*k['v'+i]*k['r'+i]],{L:[`m v_${i} r_${i}`,`{m} × {v${i}} × {r${i}}`,k=>k.m*k['v'+i]*k['r'+i]],m:[`L ÷ (v_${i} r_${i})`,`{L} ÷ ({v${i}} × {r${i}})`,k=>k.L/(k['v'+i]*k['r'+i])],['v'+i]:[`L ÷ (m r_${i})`,`{L} ÷ ({m} × {r${i}})`,k=>k.L/(k.m*k['r'+i])],['r'+i]:[`L ÷ (m v_${i})`,`{L} ÷ ({m} × {v${i}})`,k=>k.L/(k.m*k['v'+i])]});
  eqs=[lin('v_1 r_1 = v_2 r_2',['v1','r1','v2','r2'],k=>[k.v1*k.r1,k.v2*k.r2],{v2:['v_1 r_1 ÷ r_2','{v1} × {r1} ÷ {r2}',k=>k.v1*k.r1/k.r2],v1:['v_2 r_2 ÷ r_1','{v2} × {r2} ÷ {r1}',k=>k.v2*k.r2/k.r1],r2:['v_1 r_1 ÷ v_2','{v1} × {r1} ÷ {v2}',k=>k.v1*k.r1/k.v2],r1:['v_2 r_2 ÷ v_1','{v2} × {r2} ÷ {v1}',k=>k.v2*k.r2/k.v1]}),mvr(1),mvr(2),...[1,2].map(i=>({...shapeEq('L','L','m','m','r'+i,'r_'+i,SHAPES[1]),t:`L = m r_${i}² ω_${i}`,late:1,v:['L','m','r'+i,'w'+i],r:k=>[k.L,k.m*k['r'+i]**2*k['w'+i]],s:{['r'+i]:(k,N)=>k.m*k['w'+i]?{f:`√(L ÷ (m ω_${i}))`,n:`√(${N('L')} ÷ (${N('m')} × ${N('w'+i)}))`,v:[SQ(k.L/(k.m*k['w'+i]))]}:null}})),prod('v1','v_1','w1','ω_1','r1','r_1',undefined,' '),prod('v2','v_2','w2','ω_2','r2','r_2',undefined,' '),lin('ω_1 r_1² = ω_2 r_2²',['w1','r1','w2','r2'],k=>[k.w1*k.r1**2,k.w2*k.r2**2],{r2:['r_1√(ω_1 ÷ ω_2)','{r1} × √({w1} ÷ {w2})',k=>k.r1*SQ(k.w1/k.w2)],r1:['r_2√(ω_2 ÷ ω_1)','{r2} × √({w2} ÷ {w1})',k=>k.r2*SQ(k.w2/k.w1)]},{late:1})];find='v2'}
 return {vars,eqs,find,assume,trivial:triv,cfg:{y,sh:o.sh||'none'},...rules(...R,[k=>y==='join'&&k.dK<-1e-9*(k.Ki||0),NEGKE.en,NEGKE.ar],[k=>y==='change'&&k.w1*k.w2<0,'The spin cannot change its direction without a torque.','لا يمكن أن يتغير اتجاه الدوران من دون عزم.'])}}

/* 9 · centre of mass */
function cmSetup(o){const y=o.y||'find';if(y==='walk')return {vars:[vm('mA','m_A','Mass of the person','كتلة الشخص'),vm('mB','m_B','Mass of the boat (or cart)','كتلة القارب (أو العربة)'),vL('L','L','Distance walked on the boat','المسافة التي يمشيها على القارب'),vL('d','d_B','Distance that the boat moves back','المسافة التي يتحركها القارب إلى الخلف'),vL('s','d_A','Distance that the person moves over the ground','المسافة التي يتحركها الشخص بالنسبة إلى الأرض')],
  eqs:[lin('d_B = m_A L ÷ (m_A + m_B)',['d','mA','L','mB'],k=>[k.d*(k.mA+k.mB),k.mA*k.L],{d:['m_A L ÷ (m_A + m_B)','{mA} × {L} ÷ ({mA} + {mB})',k=>k.mA*k.L/(k.mA+k.mB)],L:['d_B(m_A + m_B) ÷ m_A','{d} × ({mA} + {mB}) ÷ {mA}',k=>k.d*(k.mA+k.mB)/k.mA],mA:['m_B d_B ÷ (L − d_B)','{mB} × {d} ÷ ({L} − {d})',k=>k.mB*k.d/S0(k.L,-k.d)],mB:['m_A(L − d_B) ÷ d_B','{mA} × ({L} − {d}) ÷ {d}',k=>k.mA*S0(k.L,-k.d)/k.d]}),sum('L','L',[['s',1,'d_A'],['d',1,'d_B']]),lin('m_A d_A = m_B d_B',['mA','s','mB','d'],k=>[k.mA*k.s,k.mB*k.d],{s:['m_B d_B ÷ m_A','{mB} × {d} ÷ {mA}',k=>k.mB*k.d/k.mA],d:['m_A d_A ÷ m_B','{mA} × {s} ÷ {mB}',k=>k.mA*k.s/k.mB],mA:['m_B d_B ÷ d_A','{mB} × {d} ÷ {s}',k=>k.mB*k.d/k.s],mB:['m_A d_A ÷ d_B','{mA} × {s} ÷ {d}',k=>k.mA*k.s/k.d]}),lin('d_A = m_B L ÷ (m_A + m_B)',['s','mA','L','mB'],k=>[k.s*(k.mA+k.mB),k.mB*k.L],{s:['m_B L ÷ (m_A + m_B)','{mB} × {L} ÷ ({mA} + {mB})',k=>k.mB*k.L/(k.mA+k.mB)],L:['d_A(m_A + m_B) ÷ m_B','{s} × ({mA} + {mB}) ÷ {mB}',k=>k.s*(k.mA+k.mB)/k.mB]},{late:1})],find:'d',cfg:{y},...rules(MASS,[k=>neg(k.s)||neg(k.d)||neg(k.L),'The boat moves less than the person walks on it. Check your numbers.','يتحرك القارب أقل مما يمشي الشخص عليه. راجع أعدادك.'])};
 const n=+(o.n||2),pl=o.pl==='xy',ids=[1,2,3,4].slice(0,n),X=(id,s,en,ar)=>V_(id,s,en,ar,'len'),vars=[],eqs=[sum('M','M',ids.map(i=>['m'+i,1,'m_'+i]))];ids.forEach(i=>{vars.push(vm('m'+i,'m_'+i,'Mass '+i,'الكتلة '+i),X('x'+i,'x_'+i,'Place of '+i+(pl?' along x':''),'موقع '+i+(pl?' على x':'')));if(pl)vars.push(X('y'+i,'y_'+i,'Place of '+i+' along y','موقع '+i+' على y'))});vars.push(X('X','x_cm','Centre of mass'+(pl?' along x':''),'مركز الكتلة'+(pl?' على x':'')));if(pl)vars.push(X('Y','y_cm','Centre of mass along y','مركز الكتلة على y'));vars.push(vm('M','M','Total mass','الكتلة الكلية',MORE));
 (pl?[['X','x','x_cm'],['Y','y','y_cm']]:[['X','x','x_cm']]).forEach(([C,a,Cs])=>{const f=ids.map(i=>`m_${i} ${a}_${i}`).join(' + '),S={[C]:(k,N)=>k.M?{f:`(${f}) ÷ M`,n:`(${ids.map(i=>`${N('m'+i)} × ${N(a+i)}`).join(' + ')}) ÷ ${N('M')}`,v:[S0(...ids.map(i=>k['m'+i]*k[a+i]))/k.M]}:null};
  ids.forEach(i=>{const O=ids.filter(j=>j!==i);S[a+i]=(k,N)=>k['m'+i]?{f:`(M ${Cs} − ${O.map(j=>`m_${j} ${a}_${j}`).join(' − ')}) ÷ m_${i}`,n:`(${N('M')} × ${N(C)} − ${O.map(j=>`${N('m'+j)} × ${N(a+j)}`).join(' − ')}) ÷ ${N('m'+i)}`,v:[S0(k.M*k[C],...O.map(j=>-k['m'+j]*k[a+j]))/k['m'+i]]}:null;
   eqs.push({t:ids.map(j=>`m_${j}(${a}_${j} − ${Cs})`).join(' + ')+' = 0',late:1,v:[C,...ids.flatMap(j=>['m'+j,a+j])],s:{['m'+i]:(k,N)=>{const d=S0(k[C],-k[a+i]);return d?{f:`(${O.map(j=>`m_${j}(${a}_${j} − ${Cs})`).join(' + ')}) ÷ (${Cs} − ${a}_${i})`,n:`(${O.map(j=>`${N('m'+j)} × (${N(a+j)} − ${N(C)})`).join(' + ')}) ÷ (${N(C)} − ${N(a+i)})`,v:[S0(...O.map(j=>k['m'+j]*S0(k[a+j],-k[C])))/d]}:null}}})});
  eqs.push({t:`M ${Cs} = ${f}`,v:[C,'M',...ids.flatMap(i=>['m'+i,a+i])],r:k=>[k.M*k[C],ids.reduce((s,i)=>s+k['m'+i]*k[a+i],0),ids.reduce((s,i)=>s+Math.abs(k['m'+i]*k[a+i]),0)],s:S})});
 return {vars,eqs,find:'X',own:'len',cfg:{y,n,pl},...rules(MASS)}}
const opt=(id,en,ar,list,x)=>({id,name:{en,ar},list:list.map(q=>[q[0],{en:q[1],ar:q[2]}]),...x}),T_=(en,ar)=>({en,ar});
const eg=(en,ar,v,find,o)=>({story:{en,ar},v,find,...(o?{o}:{})});
const lost=(S,L)=>{const k=S[0].k;return has(k.Ki)&&has(k.Kf)&&k.Ki>0&&Math.abs(k.Ki-k.Kf)>1e-9*k.Ki&&k.Ki>k.Kf?[L_(L,`Momentum stays the same, but ${xN(100*(1-k.Kf/k.Ki))} % of the kinetic energy becomes heat, sound and damage.`,`يبقى الزخم ثابتًا، لكن ${xN(100*(1-k.Kf/k.Ki))} % من الطاقة الحركية تتحول إلى حرارة وصوت وتشوّه.`)]:[]};
const EXK=[
 {id:'one',fine:true,name:T_('Momentum and kinetic energy','الزخم والطاقة الحركية'),find:'p',setup:oneSetup,vars:[],eqs:[],hint:SGN,
  opts:[opt('n','What do you have?','ماذا لديك؟',[['1','One object','جسم واحد'],['sum','Two objects: their total','جسمان: المجموع'],['p','Two objects with the same momentum','جسمان لهما الزخم نفسه'],['k','Two objects with the same kinetic energy','جسمان لهما الطاقة الحركية نفسها']])],
  drop:T_('The other answer is the same size to the left.','الجواب الآخر له المقدار نفسه نحو اليسار.'),
  note:(S,L,f)=>f==='P'&&S.length===1&&S[0].k.P===0?[L_(L,'The two momenta cancel, so the total is 0.','يلغي كل من الزخمين الآخر، فيكون المجموع 0.')]:[],
  eg:[eg('A 1500 kg car moves at 72 km/h. Find its momentum.','تتحرك سيارة كتلتها 1500 kg بسرعة 72 km/h. أوجد زخمها.',{m:'1500 kg',v:'72 km/h'},'p'),
   eg('A ball has a momentum of 6 kg·m/s and a kinetic energy of 45 J. Find its mass.','كرة زخمها 6 kg·m/s وطاقتها الحركية 45 J. أوجد كتلتها.',{p:'6 kg·m/s',K:'45 J'},'m'),
   eg('How fast must a 70 kg runner move to have the same momentum as a 7 kg ball at 12 m/s?','بأي سرعة يجب أن يتحرك عدّاء كتلته 70 kg ليكون له زخم كرة كتلتها 7 kg وسرعتها 12 m/s؟',{m1:'7 kg',v1:'12 m/s',m2:'70 kg'},'v2',{n:'p'}),
   eg('A 3 kg cart moves right at 4 m/s. A 5 kg cart moves left at 2 m/s. Find the total momentum.','تتحرك عربة كتلتها 3 kg نحو اليمين بسرعة 4 m/s، وعربة كتلتها 5 kg نحو اليسار بسرعة 2 m/s. أوجد الزخم الكلي.',{m1:'3 kg',v1:'4 m/s',m2:'5 kg',v2:'-2 m/s'},'P',{n:'sum'})]},
 {id:'imp',fine:true,name:T_('Impulse: a force for a short time','الدفع: قوة تؤثر خلال زمن قصير'),find:'F',setup:impSetup,vars:[],eqs:[],moreName:T_('Momentum, energy and more','الزخم والطاقة والمزيد'),
  hint:T_('“Stops” means v_f = 0. A ball that bounces back has a v_f with the opposite sign.','«يتوقف» تعني v_f = 0. الكرة التي ترتد تكون إشارة v_f لها معاكسة.'),
  opts:[opt('how','What happens?','ماذا يحدث؟',[['go','It moves along a line','يتحرك على خط مستقيم'],['fall','It falls and hits the floor','يسقط ويصطدم بالأرض']]),opt('f','The force','القوة',[['avg','Average or steady force','قوة متوسطة أو ثابتة'],['tri','The force–time graph is a triangle','رسم القوة مع الزمن مثلث'],['two','Two forces, one after the other','قوتان، واحدة بعد الأخرى']])],
  trivial:k=>k.t===0,order:k=>-k.vf,
  note:(S,L,f,K)=>{const k=S[0].k,o=[];if(['F','J','Fm','F1'].includes(f)&&k[f]<0)o.push(K.cfg.how==='fall'?L_(L,'The minus sign means down.','الإشارة السالبة تعني إلى الأسفل.'):L_(L,'The minus sign means that the push is against the positive direction.','الإشارة السالبة تعني أن القوة عكس الاتجاه الموجب.'));if(K.cfg.how==='fall'&&f==='F')o.push(L_(L,'This is the net force. The floor pushes with this force plus the weight: F_N.','هذه هي القوة المحصلة. تدفع الأرض بهذه القوة مع الوزن: F_N.'));return o},
  eg:[eg('A 1200 kg car at 25 m/s hits a barrier and stops in 0.15 s. Find the average force on the car.','تصطدم سيارة كتلتها 1200 kg وسرعتها 25 m/s بحاجز وتتوقف خلال 0.15 s. أوجد متوسط القوة على السيارة.',{m:'1200 kg',vi:'25 m/s',vf:'0 m/s',t:'0.15 s'},'F'),
   eg('A 0.45 kg ball is dropped from 1.8 m and bounces up to 0.8 m. It touches the floor for 12 ms. How hard does the floor push?','تسقط كرة كتلتها 0.45 kg من ارتفاع 1.8 m وترتد إلى ارتفاع 0.8 m. زمن تلامسها مع الأرض 12 ms. ما قوة دفع الأرض؟',{m:'0.45 kg',h1:'1.8 m',h2:'0.8 m',t:'12 ms',g:'9.8'},'FN',{how:'fall'}),
   eg('A 0.06 kg tennis ball flies at −30 m/s. A racket sends it back at +40 m/s. The force rises to a peak and falls again in 5 ms. Find the greatest force.','كرة تنس كتلتها 0.06 kg تتحرك بسرعة −30 m/s، فيعيدها المضرب بسرعة +40 m/s. ترتفع القوة إلى قمة ثم تنخفض خلال 5 ms. أوجد أكبر قوة.',{m:'0.06 kg',vi:'-30 m/s',vf:'40 m/s',t:'5 ms'},'Fm',{f:'tri'}),
   eg('A 2 kg cart is at rest. It is pushed with 6 N for 3 s and then with 2 N for 4 s. How fast is it then?','عربة كتلتها 2 kg ساكنة. تُدفع بقوة 6 N لمدة 3 s ثم بقوة 2 N لمدة 4 s. ما سرعتها بعد ذلك؟',{m:'2 kg',vi:'0 m/s',F1:'6 N',t1:'3 s',F2:'2 N',t2:'4 s'},'vf',{f:'two'})]},
 {id:'turn',fine:true,name:T_('A ball changes direction','كرة يتغير اتجاهها'),find:'J',setup:turnSetup,vars:[],eqs:[],moreName:T_('The parts along x and y','المركبتان على x و y'),
  hint:T_('Directions are degrees from east (+x), turning towards north (+y). You can also type “30 N of W”.','الاتجاه بالدرجات من الشرق (+x) نحو الشمال (+y). يمكنك أيضًا كتابة 30 N of W.'),
  opts:[opt('how','What happens?','ماذا يحدث؟',[['any','It is hit and goes another way','تُضرب وتذهب في اتجاه آخر'],['wall','It bounces off a wall at the same angle and speed','ترتد عن جدار بالزاوية والسرعة نفسيهما']])],
  note:(S,L,f,K)=>K.cfg.how==='wall'?[L_(L,'The impulse is at right angles to the wall, away from it.','الدفع عمودي على الجدار ومبتعد عنه.')]:f==='aJ'||f==='J'?S.filter(s=>has(s.k.aJ)).slice(0,1).map(s=>L_(L,'The force points ','القوة ')+compassText(s.k.aJ,L)+'.'):[],
  eg:[eg('A 0.15 kg ball flies west at 32 m/s. A bat sends it at 45 m/s, 40° above the east direction. Find the impulse.','كرة كتلتها 0.15 kg تتحرك نحو الغرب بسرعة 32 m/s. يضربها المضرب فتنطلق بسرعة 45 m/s بزاوية 40° فوق اتجاه الشرق. أوجد الدفع.',{m:'0.15 kg',v1:'32 m/s',a1:'180',v2:'45 m/s',a2:'40'},'J'),
   eg('A 0.2 kg ball hits a wall at 10 m/s, at 30° to the wall, and bounces off in the same way. It touches the wall for 0.02 s. Find the force.','تصطدم كرة كتلتها 0.2 kg بجدار بسرعة 10 m/s وبزاوية 30° مع الجدار، وترتد بالطريقة نفسها. زمن التلامس 0.02 s. أوجد القوة.',{m:'0.2 kg',v:'10 m/s',al:'30',t:'0.02 s'},'F',{how:'wall'}),
   eg('A 900 kg car drives east at 15 m/s and turns to the north without changing its speed. The turn takes 5 s. Find the average force.','تسير سيارة كتلتها 900 kg نحو الشرق بسرعة 15 m/s ثم تنعطف نحو الشمال دون تغيير مقدار سرعتها. يستغرق الانعطاف 5 s. أوجد متوسط القوة.',{m:'900 kg',v1:'15 m/s',a1:'0',v2:'15 m/s',a2:'90',t:'5 s'},'F')]},
 {id:'flow',fine:true,name:T_('Rockets, water jets and many shots','الصواريخ وتيارات الماء والطلقات المتتالية'),find:'F',setup:flowSetup,vars:[],eqs:[],
  opts:[opt('w','What is it?','ما هو؟',[['space','A rocket in space','صاروخ في الفضاء'],['up','A rocket that lifts off','صاروخ ينطلق إلى أعلى'],['jet','A jet of water that hits a wall','تيار ماء يصطدم بجدار'],['shots','Many balls or bullets','كرات أو رصاصات كثيرة']]),opt('end','After the hit','بعد الاصطدام',[['stop','It stops (or it starts from rest)','يتوقف (أو يبدأ من السكون)'],['back','It bounces back','يرتد']],{if:o=>o.w==='jet'||o.w==='shots'})],
  eg:[eg('A rocket engine throws out 250 kg of gas each second at 3000 m/s. Find the thrust.','يقذف محرك صاروخ 250 kg من الغاز كل ثانية بسرعة 3000 m/s. أوجد قوة الدفع.',{u:'3000 m/s',R:'250 kg/s'},'F'),
   eg('A 5000 kg rocket in space burns 3000 kg of fuel. The gas leaves at 2500 m/s. How much faster does the rocket go?','صاروخ كتلته 5000 kg في الفضاء يحرق 3000 kg من الوقود. يخرج الغاز بسرعة 2500 m/s. كم تزداد سرعة الصاروخ؟',{mi:'5000 kg',mg:'3000 kg',u:'2500 m/s'},'dv'),
   eg('A water jet with an area of 6 cm² hits a wall at 20 m/s and does not bounce. Find the force on the wall.','يصطدم تيار ماء مساحة مقطعه 6 cm² بجدار بسرعة 20 m/s ولا يرتد. أوجد القوة على الجدار.',{rho:'1000',A:'6 cm²',v:'20 m/s'},'F',{w:'jet'}),
   eg('A machine throws 15 balls of 60 g each second at a wall at 25 m/s. They bounce back at 20 m/s. Find the average force.','تقذف آلة 15 كرة كتلة كل منها 60 g كل ثانية نحو جدار بسرعة 25 m/s، فترتد بسرعة 20 m/s. أوجد متوسط القوة.',{m:'60 g',N:'15',v:'25 m/s',vf:'20 m/s'},'F',{w:'shots',end:'back'}),
   eg('A 20 t rocket lifts off with a thrust of 300 kN. Find its acceleration at the start.','ينطلق صاروخ كتلته 20 t بقوة دفع 300 kN. أوجد تسارعه في البداية.',{F:'300 kN',mi:'20 t',g:'9.8'},'a',{w:'up'})]},
 {id:'line',fine:true,name:T_('Collision or push along a line','تصادم أو تدافع على خط مستقيم'),find:'V',setup:lineSetup,vars:[],eqs:[],moreName:T_('Energy, impulse and more','الطاقة والدفع والمزيد'),hint:SGN,
  opts:[opt('y','What happens?','ماذا يحدث؟',[['stick','They stick together (perfectly inelastic)','يلتصقان (تصادم عديم المرونة)'],['elas','Elastic: no kinetic energy is lost','مرن: لا تُفقد طاقة حركية'],['any','They separate (momentum only)','ينفصلان (حفظ الزخم فقط)'],['e','They separate, and I know e','ينفصلان، وأعرف e'],['apart','They push apart: recoil, explosion','يتدافعان: ارتداد، انفجار']])],
  trivial:(k,g)=>{const z=['vAi','vBi','vAf','vBf'].every(has=>k[has]!==undefined)&&Math.abs(k.vAi-k.vAf)<=1e-9*(Math.abs(k.vAi)+Math.abs(k.vBi));return z&&g.vAf===undefined&&g.vBf===undefined},order:k=>-(k.vAi??k.vBf??0),drop:T_('In the other answer the objects never touch, or they pass through each other.','في الجواب الآخر لا يتلامس الجسمان أو يعبر أحدهما من خلال الآخر.'),
  note:(S,L,f,K)=>{const k=S[0].k,y=K.cfg.y,o=[],nm={V:['the pair','الزوج'],vAf:A1,vBf:B1,vAi:A1,vBi:B1}[f];if(S.length===1&&nm)o.push(...leftNote(L,k[f],nm));if(S.length===1&&nm&&k[f]===0)o.push(L_(L,'It is at rest.','يكون في حالة سكون.'));if(y==='stick')o.push(...lost(S,L));if(S.length===1&&(y==='any')&&has(k.Ki)&&has(k.Kf)){const d=(k.Ki-k.Kf)/k.Ki;o.push(Math.abs(d)<.002?L_(L,'The kinetic energy stays the same, so this collision is elastic.','تبقى الطاقة الحركية ثابتة، فالتصادم مرن.'):d>0?L_(L,`${xN(100*d)} % of the kinetic energy is lost, so this collision is inelastic.`,`تُفقد ${xN(100*d)} % من الطاقة الحركية، فالتصادم غير مرن.`):L_(L,'The kinetic energy grows. This needs a spring, an engine or an explosion. If there is none, check your numbers.','تزداد الطاقة الحركية. يحتاج هذا إلى نابض أو محرك أو انفجار. إذا لم يوجد شيء من ذلك فراجع أعدادك.'))}return o},
  eg:[eg('A 1800 kg car at 20 m/s hits a 1200 kg car that moves the same way at 10 m/s. They stick together. Find their velocity.','تصطدم سيارة كتلتها 1800 kg وسرعتها 20 m/s بسيارة كتلتها 1200 kg تتحرك في الاتجاه نفسه بسرعة 10 m/s، وتلتصقان. أوجد سرعتهما.',{mA:'1800 kg',vAi:'20 m/s',mB:'1200 kg',vBi:'10 m/s'},'V',{y:'stick'}),
   eg('A 0.5 kg ball at 4 m/s hits a 1.5 kg ball at rest. The collision is elastic. Find the velocity of the first ball after it.','تصطدم كرة كتلتها 0.5 kg وسرعتها 4 m/s بكرة ساكنة كتلتها 1.5 kg تصادمًا مرنًا. أوجد سرعة الكرة الأولى بعد التصادم.',{mA:'0.5 kg',vAi:'4 m/s',mB:'1.5 kg',vBi:'0 m/s'},'vAf',{y:'elas'}),
   eg('A 3 kg cart at 5 m/s hits a 2 kg cart that moves left at 1 m/s. After the hit the first cart moves right at 1.4 m/s. Find the velocity of the second cart.','تصطدم عربة كتلتها 3 kg وسرعتها 5 m/s بعربة كتلتها 2 kg تتحرك نحو اليسار بسرعة 1 m/s. بعد التصادم تتحرك العربة الأولى نحو اليمين بسرعة 1.4 m/s. أوجد سرعة العربة الثانية.',{mA:'3 kg',vAi:'5 m/s',mB:'2 kg',vBi:'-1 m/s',vAf:'1.4 m/s'},'vBf',{y:'any'}),
   eg('A 60 kg skater pushes a 40 kg skater. Both were at rest. The 40 kg skater moves right at 3 m/s. Find the velocity of the other one.','يدفع متزلج كتلته 60 kg متزلجًا كتلته 40 kg، وكانا ساكنين. يتحرك المتزلج الثاني نحو اليمين بسرعة 3 m/s. أوجد سرعة الأول.',{mA:'60 kg',mB:'40 kg',V:'0 m/s',vBf:'3 m/s'},'vAf',{y:'apart'}),
   eg('A 2 kg ball at 6 m/s hits a 1 kg ball at rest. The bounce number is e = 0.8. Find the velocity of the second ball.','تصطدم كرة كتلتها 2 kg وسرعتها 6 m/s بكرة ساكنة كتلتها 1 kg. معامل الارتداد e = 0.8. أوجد سرعة الكرة الثانية.',{mA:'2 kg',vAi:'6 m/s',mB:'1 kg',vBi:'0 m/s',e:'0.8'},'vBf',{y:'e'})]},
 {id:'plane',fine:true,name:T_('Collision or explosion in two directions','تصادم أو انفجار في اتجاهين'),find:'vTf',setup:planeSetup,vars:[],eqs:[],moreName:T_('Momentum along x and y, energy','الزخم على x و y والطاقة'),
  hint:T_('Directions are degrees from east (+x), turning towards north (+y). You can also type “30 N of W”.','الاتجاه بالدرجات من الشرق (+x) نحو الشمال (+y). يمكنك أيضًا كتابة 30 N of W.'),
  opts:[opt('y','What happens?','ماذا يحدث؟',[['stick','Two objects stick together','جسمان يلتصقان'],['free','Two objects hit and separate','جسمان يتصادمان وينفصلان'],['elas','Elastic, B is at rest first','تصادم مرن، B ساكن في البداية'],['two','One object breaks into two pieces','جسم ينقسم إلى قطعتين'],['three','One object breaks into three pieces','جسم ينقسم إلى ثلاث قطع']])],
  note:(S,L,f)=>S.slice(0,1).flatMap(s=>/^th/.test(f)&&has(s.k[f])?[(S.length>1?'':L_(L,'The direction is ','الاتجاه '))+compassText(s.k[f],L)+'.']:/^v.f$/.test(f)&&has(s.k['th'+f.slice(1)])&&s.k[f]>0?[L_(L,'It moves ','يتحرك ')+compassText(s.k['th'+f.slice(1)],L)+'.']:[]),
  eg:[eg('A 1000 kg car drives east at 18 m/s and hits a 2000 kg van that drives north at 12 m/s. They stick together. Find their speed.','تسير سيارة كتلتها 1000 kg نحو الشرق بسرعة 18 m/s وتصطدم بشاحنة صغيرة كتلتها 2000 kg تسير نحو الشمال بسرعة 12 m/s، وتلتصقان. أوجد مقدار سرعتهما.',{mA:'1000 kg',vAi:'18 m/s',thAi:'0',mB:'2000 kg',vBi:'12 m/s',thBi:'90'},'vTf'),
   eg('A 2 kg ball moves east at 5 m/s and hits a 2 kg ball at rest. After the hit A moves at 4 m/s, 37° north of east. Find the speed of B.','تتحرك كرة كتلتها 2 kg نحو الشرق بسرعة 5 m/s وتصطدم بكرة ساكنة كتلتها 2 kg. بعد التصادم تتحرك A بسرعة 4 m/s باتجاه 37° شمال الشرق. أوجد سرعة B.',{mA:'2 kg',vAi:'5 m/s',thAi:'0',mB:'2 kg',vBi:'0 m/s',vAf:'4 m/s',thAf:'37'},'vBf',{y:'free'}),
   eg('An object at rest breaks into three pieces. A 2 kg piece goes east at 6 m/s and a 3 kg piece goes north at 5 m/s. The third piece is 4 kg. Find its speed.','جسم ساكن ينقسم إلى ثلاث قطع. قطعة كتلتها 2 kg تتحرك نحو الشرق بسرعة 6 m/s، وقطعة كتلتها 3 kg نحو الشمال بسرعة 5 m/s. كتلة القطعة الثالثة 4 kg. أوجد سرعتها.',{mA:'2 kg',vAf:'6 m/s',thAf:'0',mB:'3 kg',vBf:'5 m/s',thBf:'90',mC:'4 kg',vTi:'0 m/s'},'vCf',{y:'three'}),
   eg('A ball at 8 m/s hits an equal ball at rest. The collision is elastic and A turns by 30°. Both are 0.16 kg. Find the speed of A after the hit.','كرة سرعتها 8 m/s تصطدم بكرة مماثلة ساكنة تصادمًا مرنًا، فتنحرف A بزاوية 30°. كتلة كل منهما 0.16 kg. أوجد سرعة A بعد التصادم.',{mA:'0.16 kg',mB:'0.16 kg',vAi:'8 m/s',thAi:'0',thAf:'30'},'vAf',{y:'elas'})]},
 {id:'then',fine:true,name:T_('A hit, then it swings or slides','تصادم ثم تأرجح أو انزلاق'),find:'v',setup:thenSetup,vars:[],eqs:[],moreName:T_('Energy and more','الطاقة والمزيد'),
  hint:T_('B is at rest before the hit. Momentum is conserved in the hit, and energy after it.','B ساكن قبل التصادم. يُحفظ الزخم أثناء التصادم، والطاقة بعده.'),
  opts:[opt('c','In the hit','أثناء التصادم',[['stick','A stays in B','يبقى A داخل B'],['through','A goes through B','يعبر A من خلال B']]),opt('a','After the hit','بعد التصادم',[['up','It swings or moves up','يتأرجح أو يرتفع'],['slide','It slides and stops (friction)','ينزلق ثم يتوقف (احتكاك)'],['spring','It presses a spring','يضغط نابضًا'],['table','It falls off a table','يسقط عن طاولة']]),opt('b','Before the hit','قبل التصادم',[['moves','I know or want the speed of A','أعرف سرعة A أو أريدها'],['drop','A swings or slides down from a height','ينزل A من ارتفاع']])],
  note:lost,
  eg:[eg('A 10 g bullet hits a 2 kg block that hangs on strings and stays in it. The block rises 12 cm. How fast was the bullet?','تصطدم رصاصة كتلتها 10 g بقالب كتلته 2 kg معلق بخيوط وتبقى داخله. يرتفع القالب 12 cm. ما سرعة الرصاصة؟',{mA:'10 g',mB:'2 kg',h:'12 cm',g:'9.8'},'v'),
   eg('A 1500 kg car hits a parked 1000 kg car. They stick together and slide 15 m. The friction coefficient is 0.6. How fast was the first car?','تصطدم سيارة كتلتها 1500 kg بسيارة متوقفة كتلتها 1000 kg، وتلتصقان وتنزلقان 15 m. معامل الاحتكاك 0.6. ما سرعة السيارة الأولى؟',{mA:'1500 kg',mB:'1000 kg',mu:'0.6',d:'15 m',g:'9.8'},'v',{a:'slide'}),
   eg('A 50 g ball of clay at 12 m/s hits a 0.35 kg block on a smooth floor and sticks to it. The block presses a spring of 80 N/m. How far is the spring pressed?','كرة طين كتلتها 50 g وسرعتها 12 m/s تصطدم بقالب كتلته 0.35 kg على أرض ملساء وتلتصق به. يضغط القالب نابضًا ثابته 80 N/m. ما مقدار انضغاط النابض؟',{mA:'50 g',v:'12 m/s',mB:'0.35 kg',k:'80 N/m'},'x',{a:'spring'}),
   eg('An 8 g bullet at 400 m/s goes through a 1.2 kg block on the edge of a table 0.8 m high and comes out at 250 m/s. How far from the table does the block land?','رصاصة كتلتها 8 g وسرعتها 400 m/s تعبر قالبًا كتلته 1.2 kg على حافة طاولة ارتفاعها 0.8 m وتخرج بسرعة 250 m/s. على أي بُعد من الطاولة يسقط القالب؟',{mA:'8 g',v:'400 m/s',mB:'1.2 kg',vo:'250 m/s',H:'0.8 m',g:'9.8'},'D',{a:'table',c:'through'})]},
 {id:'spin',fine:true,drop:T_('The other answer is the same size, with the spin the other way round.','الجواب الآخر له المقدار نفسه لكن الدوران في الاتجاه المعاكس.'),name:T_('Spinning: angular momentum','الدوران: الزخم الزاوي'),find:'w2',setup:spinSetup,vars:[],eqs:[],moreName:T_('Energy and more','الطاقة والمزيد'),
  hint:T_('One turn is 2π rad. You can choose rev/s or rpm as the unit.','الدورة الواحدة 2π rad. يمكنك اختيار rev/s أو rpm وحدةً.'),
  opts:[opt('y','What happens?','ماذا يحدث؟',[['change','It changes its shape (skater, star)','يغيّر شكله (متزلجة، نجم)'],['join','Two things join and spin together','جسمان يتصلان ويدوران معًا'],['one','One spinning object','جسم واحد يدور'],['torque','A torque speeds it up or slows it down','عزم يسرّعه أو يبطئه'],['orbit','It moves around a centre (planet, ball on a string)','يدور حول مركز (كوكب، كرة مربوطة بخيط)']]),{id:'sh',name:T_('Shape','الشكل'),list:SHAPES,if:o=>o.y==='one'}],
  note:(S,L,f,K)=>{const k=S[0].k,y=K.cfg.y;if(y==='change'&&has(k.K1)&&has(k.K2)&&k.K1>0&&Math.abs(k.K2/k.K1-1)>1e-9)return [k.K2>k.K1?L_(L,'It spins faster and its kinetic energy grows: pulling the mass in takes work.','يدور أسرع وتزداد طاقته الحركية: سحب الكتلة إلى الداخل يحتاج إلى شغل.'):L_(L,'It spins more slowly, and its kinetic energy gets smaller.','يدور أبطأ وتقل طاقته الحركية.')];if(y==='orbit')return [L_(L,'This is true where the path is at right angles to the radius, for example at the nearest and the farthest point.','يصح هذا عندما يكون المسار عموديًا على نصف القطر، مثل أقرب نقطة وأبعد نقطة.')];return y==='join'?lost(S,L).map(s=>s.replace(/^Momentum/,'Angular momentum').replace('الزخم','الزخم الزاوي')):[]},
  eg:[eg('A skater spins at 1.5 rev/s with I = 4.2 kg·m². She pulls in her arms, and I becomes 1.4 kg·m². How fast does she spin?','تدور متزلجة بسرعة 1.5 rev/s وعزم قصورها 4.2 kg·m². تضم ذراعيها فيصبح عزم القصور 1.4 kg·m². ما سرعة دورانها؟',{I1:'4.2 kg·m²',w1:'1.5 rev/s',I2:'1.4 kg·m²'},'w2'),
   eg('A disk of 5 kg with a radius of 0.3 m spins at 120 rpm. Find its angular momentum.','قرص كتلته 5 kg ونصف قطره 0.3 m يدور بسرعة 120 rpm. أوجد زخمه الزاوي.',{m:'5 kg',r:'0.3 m',w:'120 rpm'},'L',{y:'one',sh:'disk'}),
   eg('A merry-go-round with I = 250 kg·m² turns at 1.2 rad/s. A 30 kg child steps on at 2 m from the centre. Find the new angular velocity.','لعبة دوارة عزم قصورها 250 kg·m² تدور بسرعة 1.2 rad/s. يصعد إليها طفل كتلته 30 kg على بُعد 2 m من المركز. أوجد السرعة الزاوية الجديدة.',{I1:'250 kg·m²',w1:'1.2 rad/s',m:'30 kg',r:'2 m',w2:'0 rad/s'},'wf',{y:'join'}),
   eg('A comet moves at 50 km/s when it is 9 × 10^10 m from the Sun. How fast is it at 4.5 × 10^11 m?','يتحرك مذنب بسرعة 50 km/s عندما يكون على بُعد 9 × 10^10 m من الشمس. ما سرعته على بُعد 4.5 × 10^11 m؟',{r1:'9e10 m',v1:'50 km/s',r2:'4.5e11 m'},'v2',{y:'orbit'}),
   eg('A wheel with I = 0.8 kg·m² spins at 15 rad/s. A brake stops it in 4 s. Find the torque.','عجلة عزم قصورها 0.8 kg·m² تدور بسرعة 15 rad/s. يوقفها المكبح خلال 4 s. أوجد العزم.',{I:'0.8 kg·m²',wi:'15 rad/s',wf:'0 rad/s',t:'4 s'},'T_',{y:'torque'})]},
 {id:'cm',fine:true,name:T_('Centre of mass','مركز الكتلة'),find:'X',setup:cmSetup,vars:[],eqs:[],moreName:T_('Total mass','الكتلة الكلية'),
  opts:[opt('y','What do you want?','ماذا تريد؟',[['find','The centre of mass of some objects','مركز كتلة عدة أجسام'],['walk','A person walks on a boat or cart','شخص يمشي على قارب أو عربة']]),opt('n','How many objects','عدد الأجسام',[['2','2','2'],['3','3','3'],['4','4','4']],{if:o=>o.y!=='walk'}),opt('pl','The objects are','الأجسام موجودة',[['x','on one line','على خط واحد'],['xy','in a plane (x and y)','في مستوى (x و y)']],{if:o=>o.y!=='walk'})],
  note:(S,L,f,K)=>K.cfg.y==='walk'?[L_(L,'The water does not push here, so the centre of mass stays in its place.','لا يدفع الماء هنا، لذلك يبقى مركز الكتلة في مكانه.')]:[],
  eg:[eg('A 3 kg ball is at x = 0 and a 5 kg ball is at x = 2 m. Where is the centre of mass?','كرة كتلتها 3 kg عند x = 0 وكرة كتلتها 5 kg عند x = 2 m. أين مركز الكتلة؟',{m1:'3 kg',x1:'0 m',m2:'5 kg',x2:'2 m'},'X'),
   eg('A 60 kg person walks 4 m along a 180 kg boat. How far does the boat move back?','يمشي شخص كتلته 60 kg مسافة 4 m على قارب كتلته 180 kg. كم يتحرك القارب إلى الخلف؟',{mA:'60 kg',mB:'180 kg',L:'4 m'},'d',{y:'walk'}),
   eg('Three masses are in a plane: 1 kg at (0, 0), 2 kg at (3 m, 0) and 3 kg at (3 m, 4 m). Find x_cm.','ثلاث كتل في مستوى: 1 kg عند (0, 0) و 2 kg عند (3 m, 0) و 3 kg عند (3 m, 4 m). أوجد x_cm.',{m1:'1 kg',x1:'0 m',y1:'0 m',m2:'2 kg',x2:'3 m',y2:'0 m',m3:'3 kg',x3:'3 m',y3:'4 m'},'X',{n:'3',pl:'xy'})]}];

/* THE PICTURE: solve-draw.js draws the same parts in 2D and 3D. Here we only say what is where. The scale fits any numbers. */
const D2=SolveDraw,{plain,ux,uy}=D2,small=()=>innerWidth<860,at2=(y,x)=>Math.atan2(y,x)*180/Math.PI,CA='#0A6A88',CB='#B8703A',CC='#5B7F3A',CO={A:CA,B:CB,C:CC,T:'#5E6C74'};
const fc=(C,q)=>q==='p'?(C.a||'#2F6FD0'):q==='n'?(C.ok||'#1E8A55'):q==='g'?(C.hot||'#D9534F'):q==='f'?(C.brass||'#B8913A'):q==='net'?(C.dark?'#C9A0F0':'#7A3FB0'):q==='m'?C.muted:q==='water'?(C.dark?'#1f5570':'#86b8d1'):q==='wood'?(C.dark?'#8a6a45':'#b98a56'):q==='A'?(C.dark?'#4FB3CF':CA):q==='B'?(C.dark?'#E09A62':'#A35A22'):q==='C'?(C.dark?'#9CC47A':'#4C6E2D'):q==='T'?(C.dark?'#B6C4CB':'#4F5D65'):q===CA&&C.dark?'#2C93B5':q&&q[0]==='#'?q:C.ink;
let XF=null,FS=null,N_=0;const mk=(k,o)=>({k,...o}),U=(v,u)=>xN(v)+' '+u,LEN=v=>{const a=Math.abs(v);return a>=5000?xN(v/1e3)+' km':a>=.1||!a?xN(v)+' m':a>=.01?xN(v*100)+' cm':a>=1e-4?xN(v*1e3)+' mm':xN(v)+' m'};
const val=(v,u)=>u==='m'?LEN(v):u==='kg'?(v<1e-15?xN(v/1.66053907e-27)+' u':D2.mass(v)):U(v,u),lbl=(s,v,u)=>small()||!has(v)?plain(s):plain(s)+' = '+val(v,u),nmm=(n,m)=>has(m)?n+': '+val(m,'kg'):n;
const txt=(x,y,s,c,al,o)=>mk('text',{x,y,s,c,al,...o}),ln=(x0,y0,x1,y1,o)=>mk('line',{x0,y0,x1,y1,c:'ink',w:2,...o}),arw=(x,y,v,L,s,c,o)=>mk('arrow',{x,y,d:v<0?180:0,L:Math.abs(L),c,s,off:!(Math.abs(L)>.05),...o});
const wa=()=>ar(moLang),gap=()=>small()?2.6:1.5;
/* what an object looks like: an atom or small ball, a person, a car, a cart, a block. w and h in drawing units */
function look(m,o){o=o||{};const r=o.r||1,cl=(a,b,v)=>Math.max(a,Math.min(b,v));if(m!==undefined&&m<1e-15)return {type:'ball',w:1.9*cl(.7,1.35,r),h:1.9*cl(.7,1.35,r)};if(o.small)return {type:'ball',w:1.1,h:1.1};if(o.man&&m>=25&&m<=200)return {type:'man',w:1.6,h:4};if(m>=400&&m<=2e4)return {type:'car',w:4.4*cl(.85,1.25,r),h:1.7*cl(.85,1.25,r)};if(m!==undefined&&m<.8)return {type:'ball',w:1.7*cl(.75,1.4,r),h:1.7*cl(.75,1.4,r)};return {type:'cart',w:3.4*cl(.75,1.3,r),h:2.1*cl(.75,1.35,r)}}
const body=(b,x,y,c,o)=>mk('own',{type:b.type,w:b.w,h:b.h,x,y,c,...o});
/* 2D shapes. The origin is the middle of the lower edge */
function own2(x,p,s,c,C){const w=p.w*s,h=p.h*s,R=(a,b,e,f,q)=>{x.fillStyle=q||c;x.fillRect(a,-b-f,e,f)},O=(a,b,r,q)=>{x.fillStyle=q||c;x.beginPath();x.arc(a,-b,Math.max(1.5,r),0,6.3);x.fill()},dk=C.dark?'#0d1418':'#1d2226',f=p.face<0?-1:1;
 if(p.top&&p.type!=='disk'){if(p.type==='car'){x.beginPath();x.roundRect?x.roundRect(-w/2,-w*.21,w,w*.42,w*.07):x.rect(-w/2,-w*.21,w,w*.42);x.fill();x.fillStyle='#cfe6f0';x.fillRect(w*.08,-w*.17,w*.13,w*.34);x.fillRect(-w*.33,-w*.16,w*.09,w*.32)}else if(p.type==='cart'){x.fillRect(-w/2,-w*.3,w,w*.6);x.strokeStyle=D2.fade('#ffffff',.6);x.lineWidth=2;x.strokeRect(-w/2+3,-w*.3+3,w-6,w*.6-6)}else O(0,0,w/2);return}
 if(p.type==='ball'){O(0,h/2,h/2);O(-h*.15,h*.65,h*.1,D2.fade('#ffffff',.5))}
 else if(p.type==='man'){R(-w*.18,0,w*.15,h*.44,dk);R(w*.03,0,w*.15,h*.44,dk);R(-w*.22,h*.42,w*.44,h*.38);O(0,h*.9,h*.1,'#c69c6d');R(f>0?0:-w*.55,h*.6,w*.55,h*.07);if(p.skate)R(-w*.3,-2/s,w*.6,3,C.muted)}
 else if(p.type==='car'){x.beginPath();x.roundRect?x.roundRect(-w/2,-h*.62,w,h*.44,h*.12):x.rect(-w/2,-h*.62,w,h*.44);x.fill();x.beginPath();x.moveTo(-w*.34,-h*.6);x.lineTo(-w*.22,-h);x.lineTo(w*.12,-h);x.lineTo(w*.27,-h*.6);x.fill();x.fillStyle='#cfe6f0';x.beginPath();x.moveTo(-w*.27,-h*.63);x.lineTo(-w*.19,-h*.92);x.lineTo(w*.09,-h*.92);x.lineTo(w*.2,-h*.63);x.fill();[-.3,.3].forEach(a=>{O(a*w,h*.2,h*.2,dk);O(a*w,h*.2,h*.08,'#9aa5ab')})}
 else if(p.type==='cart'){R(-w/2,h*.18,w,h*.82);x.strokeStyle=D2.fade('#ffffff',.55);x.lineWidth=2;x.strokeRect(-w/2+4,-h+4,w-8,h*.82-8);[-.3,.3].forEach(a=>O(a*w,h*.13,h*.13,dk))}
 else if(p.type==='block'){R(-w/2,0,w,h);x.strokeStyle=D2.fade('#ffffff',.5);x.lineWidth=2;x.strokeRect(-w/2+4,-h+4,w-8,h-8)}
 else if(p.type==='rocket'){if(p.fire){x.fillStyle='#ff9a3c';x.beginPath();x.moveTo(-w*.42,-h*.3);x.lineTo(-w*(.62+.1*Math.sin(p.fire*30)),0);x.lineTo(-w*.42,h*.3);x.fill()}x.fillStyle=C.dark?'#dfe7ea':'#eef2f4';x.strokeStyle=C.muted;x.lineWidth=1.5;x.beginPath();x.rect(-w*.42,-h/2,w*.62,h);x.fill();x.stroke();x.fillStyle=c;x.beginPath();x.moveTo(w*.2,-h/2);x.quadraticCurveTo(w*.42,-h*.35,w*.5,0);x.quadraticCurveTo(w*.42,h*.35,w*.2,h/2);x.fill();x.fillRect(-w*.42,-h*.85,w*.16,h*.36);x.fillRect(-w*.42,h*.49,w*.16,h*.36)}
 else if(p.type==='boat'){x.beginPath();x.moveTo(-w/2,-h);x.lineTo(w/2,-h);x.lineTo(w*.4,0);x.lineTo(-w*.42,0);x.fill()}
 else if(p.type==='disk'){x.beginPath();x.arc(0,0,w/2,0,6.3);if(p.hollow){x.lineWidth=w*.07;x.stroke()}else{x.globalAlpha=.85;x.fill()}x.globalAlpha=1;x.strokeStyle='#ffffff';x.lineWidth=2.5;x.setLineDash([]);x.beginPath();x.moveTo(-w*.4,0);x.lineTo(w*.4,0);x.stroke();x.fillStyle='#ffffff';x.beginPath();x.arc(w*.4,0,Math.max(3,w*.03),0,6.3);x.fill()}
 else if(p.type==='spring'){x.strokeStyle=c;x.lineWidth=3;x.beginPath();x.moveTo(0,0);const n=9;for(let i=0;i<=n*2;i++)x.lineTo(w*i/(n*2),(i%2?1:-1)*(i&&i<n*2?h/2:0));x.stroke()}}
function own3(TH,p,c,C){const g=new TH.Group(),M=(q,o)=>new TH.MeshStandardMaterial({color:q,roughness:.55,...o}),add=(geo,m,x,y,z)=>{const q=new TH.Mesh(geo,m);q.position.set(x||0,y||0,z||0);g.add(q);return q},box=(a,b,d,m,x,y,z)=>add(new TH.BoxGeometry(a,b,d),m,x,y,z),{w,h}=p,wood=0xb98a56;
 if(p.type==='ball')add(new TH.SphereGeometry(h/2,26,18),M(c,{roughness:.35}),0,p.top?0:h/2,0);
 else if(p.type==='man'){const q=person(TH,new TH.Color(c),false);q.scale.setScalar(h/1.78);if(p.face<0)q.rotation.y=Math.PI;g.add(q)}
 else if(p.type==='car'){const q=carMesh(TH,new TH.Color(c));q.scale.setScalar(w/4.4);if(p.face<0)q.rotation.y=Math.PI;g.add(q)}
 else if(p.type==='cart'){box(w,h*.8,w*.62,M(c),0,h*.58,0);const e=M(new TH.Color(c).multiplyScalar(.6));[-1,1].forEach(s=>[.24,.94].forEach(y=>box(w+.06,.16,.1,e,0,h*y,s*w*.31)));[-.3,.3].forEach(a=>[-1,1].forEach(s=>{const q=add(new TH.CylinderGeometry(h*.14,h*.14,.24,16),M(0x1d2226),a*w,h*.14,s*w*.3);q.rotation.x=Math.PI/2}))}
 else if(p.type==='block'){g.add(D2.crate(TH,w,h,c))}
 else if(p.type==='rocket'){const wh=M(0xf0f3f4),q=add(new TH.CylinderGeometry(h/2,h/2,w*.62,26),wh,-w*.11,0,0);q.rotation.z=Math.PI/2;const n=add(new TH.ConeGeometry(h/2,w*.3,26),M(c),w*.35,0,0);n.rotation.z=-Math.PI/2;[0,1,2,3].forEach(i=>{const a=i*Math.PI/2+.4,f=box(w*.16,h*.5,.12,M(c),-w*.34,Math.cos(a)*h*.62,Math.sin(a)*h*.62);f.rotation.x=a});const fl=add(new TH.ConeGeometry(h*.32,w*.3,18),new TH.MeshBasicMaterial({color:0xff9a3c,transparent:true,opacity:.85}),-w*.56,0,0);fl.rotation.z=Math.PI/2;g.userData.tick=e=>{fl.visible=!!e.fire;fl.scale.y=.9+.15*Math.sin((e.fire||0)*30)}}
 else if(p.type==='boat'){const q=boatMesh(TH);q.scale.set(w/2.7,h/.45,1.6);g.add(q)}
 else if(p.type==='disk'){const q=p.hollow?add(new TH.TorusGeometry(w/2-.15,.22,12,60),M(c)):add(new TH.CylinderGeometry(w/2,w/2,.5,48),M(c));if(!p.hollow)q.rotation.x=Math.PI/2;box(w*.8,.16,.1,M(0xffffff),0,0,p.hollow?0:.3);add(new TH.SphereGeometry(Math.max(.16,w*.03),14,10),M(0xffffff),w*.4,0,.35)}
 else if(p.type==='spring'){const n=9,P=[];for(let i=0;i<=n*14;i++){const a=i/14*2*Math.PI;P.push(new TH.Vector3(w*i/(n*14),Math.cos(a)*h/2,Math.sin(a)*h/2))}const q=add(new TH.TubeGeometry(new TH.CatmullRomCurve3(P),n*16,.1,6),M(c,{metalness:.5}));g.userData.tick=e=>{q.scale.x=e.w/w}}
 if(p.top){const t=new TH.Group();g.rotation.x=p.type==='disk'?0:Math.PI/2;t.add(g);t.userData.tick=g.userData.tick;return t}return g}

/* ---- the diagrams beside the scene ---- */
const fitF=(x,t,w,z,f)=>{x.font=`700 ${z}px ${f}`;while(z>13&&x.measureText(t).width>w){z--;x.font=`700 ${z}px ${f}`}return x.measureText(t).width<=w};
function frame(x,b,C,t,A){x.fillStyle=D2.fade(C.surface||'#fff',.93);x.strokeStyle=D2.fade(C.line||'#94a3b8',.9);x.lineWidth=1.2;x.beginPath();x.roundRect?x.roundRect(b.x,b.y,b.w,b.h,10):x.rect(b.x,b.y,b.w,b.h);x.fill();x.stroke();x.fillStyle=C.ink;x.font=`700 13px ${A?uiFont:'"IBM Plex Mono",ui-monospace,monospace'}`;x.textBaseline='top';x.textAlign=A?'right':'left';x.direction=A?'rtl':'ltr';x.fillText(t,A?b.x+b.w-8:b.x+8,b.y+7);x.direction='ltr'}
/* momentum arrows on one line, tip to tail. Before and after end at the same place: the total */
function lineBox(x,b,C,o){x.save();frame(x,b,C,o.title,o.ar);const pts=[0];o.rows.forEach(r=>{let s=0;r.q.forEach(q=>{s+=q[1];pts.push(s)})});const lo=Math.min(...pts),hi=Math.max(...pts),sp=hi-lo||1,nar=b.w<200,x0=b.x+34,W=b.w-68,X=v=>x0+(v-lo)/sp*W,n=o.rows.length,top=b.y+27,H=(b.h-27-(nar?6:24))/n;
 x.strokeStyle=C.muted;x.lineWidth=1;x.setLineDash([4,4]);x.beginPath();x.moveTo(X(0),top);x.lineTo(X(0),top+H*n);x.stroke();x.setLineDash([]);
 o.rows.forEach((r,i)=>{if(r.off)return;const y=top+H*i;if(r.t){x.font=`600 13px ${uiFont}`;const w=x.measureText(r.t).width;x.fillStyle=C.surface||'#fff';x.fillRect(o.ar?b.x+b.w-10-w:b.x+6,y-1,w+4,15);x.fillStyle=C.muted;x.textAlign=o.ar?'right':'left';x.textBaseline='top';x.fillText(r.t,o.ar?b.x+b.w-8:b.x+8,y)}let s=0;const m=r.q.length,ys=y+17,h=H-20;r.q.forEach((q,j)=>{const yy=ys+h*(j+.5)/m,a=X(s),e=X(s+q[1]);if(Math.abs(e-a)>1.5)D2.arrow(x,a,yy,e,yy,fc(C,q[2]),4);else{x.fillStyle=fc(C,q[2]);x.beginPath();x.arc(a,yy,3.5,0,6.3);x.fill()}s+=q[1];if(h/m>13){x.font='700 13px "IBM Plex Mono",monospace';x.fillStyle=fc(C,q[2]);const tw=x.measureText(q[0]).width,r2=Math.max(a,e)+6+tw<b.x+b.w-4;x.textAlign='left';x.textBaseline='middle';x.fillText(q[0],r2?Math.max(a,e)+6:Math.max(b.x+3,Math.min(a,e)-6-tw),yy)}});
  });
 if(o.sum!==undefined){const S=X(o.sum);x.strokeStyle=fc(C,'net');x.lineWidth=2;x.setLineDash([5,4]);x.beginPath();x.moveTo(S,top);x.lineTo(S,top+H*n);x.stroke();x.setLineDash([])}if(!nar){const t=o.foot;fitF(x,t,b.w-16,14,'"IBM Plex Mono",monospace');x.fillStyle=fc(C,'net');x.textAlign='center';x.textBaseline='alphabetic';x.fillText(t,b.x+b.w/2,b.y+b.h-8)}x.restore()}
/* bars that can never be negative: energy, mass */
function barBox(x,b,C,o){x.save();frame(x,b,C,o.title,o.ar);const n=o.bars.length,mx=Math.max(...o.bars.map(q=>q[1]),0)||1,top=b.y+28,H=(b.h-34)/n,L=b.w<200?0:78,W=b.w-20-L;o.bars.forEach((q,i)=>{const y=top+H*i,bh=Math.min(20,H*(L?.55:.36)),yy=y+(L?H/2:H*.72);if(q[4])return;x.fillStyle=fc(C,q[2]);x.fillRect(b.x+10+L,yy-bh/2,Math.max(2,W*q[1]/mx),bh);x.textBaseline='middle';x.textAlign='left';x.fillStyle=C.ink;const t=q[3];
  if(L){x.font=`700 13px ${/[\u0600-\u06ff]/.test(q[0])?uiFont:'"IBM Plex Mono",monospace'}`;SolvePhys.subText(x,q[0],b.x+10,yy+4,14,C.ink,'left');fitF(x,t,W-12,13,'"IBM Plex Mono",monospace');const tw=x.measureText(t).width+8,e=b.x+10+L+W*q[1]/mx;if(e+tw<b.x+b.w-4){x.fillStyle=C.ink;x.fillText(t,e+6,yy)}else{x.fillStyle=C.dark?'#0d1418':'#ffffff';x.fillText(t,e-tw,yy)}}
  else SolvePhys.subText(x,q[0],b.x+10,y+H*.36,13,C.ink,'left')});x.restore()}
/* the same in two directions: the arrows before, and the arrows after, start and end at the same points */
function planeBox(x,b,C,o){x.save();frame(x,b,C,o.title,o.ar);x.beginPath();x.rect(b.x,b.y,b.w,b.h);x.clip();const nar=b.w<200,P=[],go=(L,f)=>{let s=[0,0];L.forEach(q=>{const e=[s[0]+q[1],s[1]+q[2]];f(q,s,e);s=e})};P.push([0,0]);[o.before,o.after].forEach(L=>go(L,(q,s,e)=>P.push(e)));const X=P.map(p=>p[0]),Y=P.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),bw=b.w-(nar?44:80),bh=b.h-(nar?56:92),z=Math.min(bw/(x1-x0||1e-300),bh/(y1-y0||1e-300)),cx=b.x+b.w/2,cy=b.y+24+(b.h-24-(nar?0:24))/2,px=v=>cx+(v-(x0+x1)/2)*z,py=v=>cy-(v-(y0+y1)/2)*z;
 const draw=(L,dash)=>go(L,(q,s,e)=>{const c=fc(C,q[3]),a=[px(s[0]),py(s[1])],d=[px(e[0]),py(e[1])],l=Math.hypot(d[0]-a[0],d[1]-a[1]);if(l<2)return;D2.arrow(x,a[0],a[1],d[0],d[1],c,3,dash);const nx=(d[1]-a[1])/l,ny=-(d[0]-a[0])/l,mx=(a[0]+d[0])/2,my=(a[1]+d[1])/2,k=(nx*(mx-cx)+ny*(my-cy)>=0?1:-1)*(l<30?16:13);SolvePhys.subText(x,q[0],mx+nx*k,my+ny*k+5,14,c,Math.abs(nx)<.4?'center':nx*k>0?'left':'right')});
 draw(o.before);if(o.on)draw(o.after,true);if(!nar){x.font=`600 13px ${uiFont}`;x.fillStyle=C.muted;x.textAlign='center';x.textBaseline='alphabetic';x.fillText(o.foot,b.x+b.w/2,b.y+b.h-9)}x.restore()}
/* force and time: the area is the impulse */
function ftBox(x,b,C,o){x.save();frame(x,b,C,o.title,o.ar);const P=o.p,T=P[P.length-1][0]||1,F=P.map(p=>p[1]),lo=Math.min(0,...F),hi=Math.max(0,...F),nar=b.w<200,gx=b.x+12,gw=b.w-24,gy=b.y+30,gh=b.h-(nar?38:56),X=t=>gx+t/T*gw,Y=f=>gy+gh-(f-lo)/((hi-lo)||1)*gh,cut=o.u*T,Q=[];P.forEach((p,i)=>{if(p[0]<=cut)Q.push(p);else if(i&&P[i-1][0]<=cut){const a=P[i-1],u=(cut-a[0])/(p[0]-a[0]||1);Q.push([cut,a[1]+(p[1]-a[1])*u])}});
 x.fillStyle=D2.fade(fc(C,'net'),.28);x.beginPath();x.moveTo(X(0),Y(0));Q.forEach(p=>x.lineTo(X(p[0]),Y(p[1])));if(Q.length)x.lineTo(X(Q[Q.length-1][0]),Y(0));x.fill();x.strokeStyle=fc(C,'p');x.lineWidth=3;x.beginPath();P.forEach((p,i)=>i?x.lineTo(X(p[0]),Y(p[1])):x.moveTo(X(p[0]),Y(p[1])));x.stroke();x.strokeStyle=D2.fade(C.ink,.7);x.lineWidth=1.5;x.beginPath();x.moveTo(gx,gy);x.lineTo(gx,gy+gh);x.moveTo(gx,Y(0));x.lineTo(gx+gw,Y(0));x.stroke();if(!nar){x.font='700 13px "IBM Plex Mono",monospace';x.fillStyle=C.muted;x.textBaseline='middle';x.textAlign='left';x.fillText('F',gx+5,lo<0?gy+gh-9:gy+9);x.textAlign='right';x.fillText('t',gx+gw-2,Y(0)+(lo<0?10:-9))}
 if(!nar){x.fillStyle=fc(C,'net');fitF(x,o.foot,b.w-16,14,'"IBM Plex Mono",monospace');x.textAlign='center';x.textBaseline='alphabetic';x.fillText(o.foot,b.x+b.w/2,b.y+b.h-9)}x.restore()}

/* ---- the scenes. T is the length of the film, not the time of the exercise ---- */
const last=s=>s[s.length-1].k,mid=(a,b,u)=>a+(b-a)*Math.max(0,Math.min(1,u)),span=(X,xs,y0,y1)=>{X.need=[Math.min(...xs),Math.max(...xs),y0,y1]};
function oneScene(sols,K){const k=last(sols),n=K.cfg.n,X={T:3.4,gy:0},I=n==='1'?['']:['1','2'],v=I.map(i=>k['v'+i]),known=v.every(has),V=known?v:v.map((q,i)=>has(q)?q:i&&has(v[0])?v[0]*.6:1),mx=Math.max(...V.map(Math.abs))||1,g=small()?6.5:5,S=[];X.guess=!known;
 const B=I.map((i,j)=>{const m=k['m'+i],b=look(m,{r:I.length>1&&has(k.m1)&&has(k.m2)?Math.cbrt(m/Math.sqrt(k.m1*k.m2)):1}),y=I.length>1?(j?0:g):0;S.push(...(j===0&&I.length>1?[ln(-13,g,13,g,{c:'m',w:3})]:[]),txt(-12.5,y+(small()?3.4:2.6)+(b.h>2.6?1:0),I.length>1?nmm(String(j+1),m):has(m)?'m = '+val(m,'kg'):'m',j?'B':'A','left'));return {b,y,v:V[j]*5/mx,c:j?CB:CA,i}});
 X.S=S;X.D=t=>B.flatMap((q,j)=>{const x=q.v*(t-X.T/2),y=q.y+q.b.h/2;return [body(q.b,x,q.y,q.c,{face:Math.sign(q.v)||1}),arw(x+(Math.sign(q.v)||1)*q.b.w/2,y,q.v,q.v?Math.sign(q.v)*Math.max(1.4,Math.abs(q.v)*.9):0,lbl('v'+(q.i?'_'+q.i:''),k['v'+q.i],'m/s'),'n')]});span(X,[-13,13],-.6,B[0].y+4.4);
 X.at=t=>[B[0].v*(t-X.T/2),B[0].y];X.boxes=2;X.box=(x,b,C,A,t)=>{const u=n==='sum',P=I.map(i=>k['p'+i]),E=I.map(i=>k['K'+i]);if(P.every(has))lineBox(x,b(0),C,{ar:A,title:A?'الزخم p':'Momentum p',rows:u?[{t:'',q:P.map((p,i)=>['p'+'₁₂'[i],p,i?'B':'A'])}]:P.map((p,i)=>({t:'',q:[['p'+(I[i]?'₁₂'[i]:''),p,i?'B':'A']]})),sum:u?k.P:n==='k'?undefined:P[0],foot:n==='k'?'p₁ = '+U(P[0],'kg·m/s'):'p = '+U(u?k.P:P[0],'kg·m/s')});if(E.every(has))barBox(x,b(1),C,{ar:A,title:A?'الطاقة الحركية':'Kinetic energy',bars:E.map((e,i)=>['KE'+(I[i]?'_'+I[i]:''),e,i?'B':'A',U(e,'J')]).concat(u&&has(k.K)?[['KE',k.K,'net',U(k.K,'J')]]:[])})};
 X.read=()=>I.flatMap(i=>[[plain('v'+(i&&'_'+i)),has(k['v'+i])?U(k['v'+i],'m/s'):'–'],[plain('p'+(i&&'_'+i)),has(k['p'+i])?U(k['p'+i],'kg·m/s'):'–']]);return X}

function impScene(sols,K){const k=last(sols),c=K.cfg,fall=c.how==='fall',X={T:5,S:[]},known=has(k.vi)&&has(k.vf),vi=has(k.vi)?k.vi:fall?-5:has(k.vf)?0:3,vf=has(k.vf)?k.vf:fall?3:has(k.J)?vi+Math.sign(k.J||1)*3:0,b=look(k.m,fall?{r:1}:{}),t1=1.7,t2=3.3,mx=Math.max(Math.abs(vi),Math.abs(vf))||1,z=4.6/mx;X.guess=!known;
 const F=k.F,sg=Math.sign(has(k.J)?k.J:vf-vi)||1,ph=t=>t<t1?0:t<t2?1:2,lab=has(k.F)?lbl(c.f==='avg'?'F':'F_avg',k.F,'N'):'F';
 if(fall){if(!(b.type==='ball'))Object.assign(b,{type:'block',w:2.4,h:2.4});const h1=has(k.h1)?k.h1:vi*vi/19.6,h2=has(k.h2)?k.h2:vf*vf/19.6,H=9/(Math.max(h1,h2)||1),y=t=>t<t1?h1*H*(1-(t/t1)**2):t<t2?-.0:h2*H*(1-(1-Math.min(1,(t-t2)/(X.T-t2)))**2);X.gy=0;const dim=(q,v,s,x)=>v*H>.8?[ln(x,0,x,v*H,{c:'m',dash:1}),ln(x-.4,v*H,x+.4,v*H,{c:'m'}),txt(x+(x<0?-.5:.5),v*H*.55,lbl(s,k[q],'m'),'ink',x<0?'right':'left')]:[];X.S.push(...dim('h1',h1,'h_1',-3),...dim('h2',h2,'h_2',3));
  X.D=t=>{const p=ph(t),y0=y(t),up=k.FN===undefined?F:k.FN;return [body(b,0,y0,CA),mk('arrow',{x:-(small()?0:.9),y:y0+b.h/2,d:-90,L:3*(p===0?t/t1:0),c:'n',s:lbl('v_i',k.vi,'m/s'),sx:-1,off:p!==0||t<.7}),mk('arrow',{x:0,y:y0+b.h/2,d:90,L:p===2?Math.max(0,Math.abs(vf)*z*.7*(1-(t-t2)/(X.T-t2))):0,c:'n',s:lbl('v_f',k.vf,'m/s'),sx:1,off:p!==2||!vf||t>X.T-.5}),mk('arrow',{x:0,y:b.h,d:90,L:p===1?4.4:0,c:'p',s:has(up)?lbl(k.FN===undefined?'F':'F_N',up,'N'):'F',off:p!==1})]};X.need=[-6,6,-1,Math.max(h1,h2)*H+b.h+1];X.at=t=>[0,y(t)]}
 else{const xb=t=>t<t1?vi*z*(t-t1):t<t2?0:vf*z*(t-t2),dp=(vi+vf)*z*.18,x=t=>t<t1?xb(t)-dp/2:t<t2?-dp/2+dp*(t-t1)/(t2-t1):dp/2+xb(t);X.gy=0;X.D=t=>{const p=ph(t),a=x(t),y=b.h/2;return [body(b,a,0,CA,{face:Math.sign(vi||vf)||1}),arw(a,b.h+1,vi,p===0?vi*z*.95:0,lbl('v_i',k.vi,'m/s'),'n',{off:p!==0||!vi}),arw(a,b.h+1,vf,p===2?vf*z*.95:0,lbl('v_f',k.vf,'m/s'),'n',{off:p!==2||!vf}),arw(a-sg*(b.w/2+4.4),y,sg,p===1?4.2:0,'','p',{off:p!==1}),txt(a,b.h+1.4,lab,'p','center',{off:p!==1})]};const xs=[0,t1,t2,X.T].map(x);span(X,[...xs.map(v=>v-b.w/2-5),...xs.map(v=>v+b.w/2+5)],-1,b.h+3.2);X.at=t=>[x(t),1]}
 X.boxes=2;X.box=(q,bx,C,A,t)=>{const T=has(k.t)?k.t:1,kn=has(k.J)&&has(k.t),f=c.f==='tri'?[[0,0],[T/2,has(k.Fm)?k.Fm:sg],[T,0]]:c.f==='two'&&has(k.t1)&&has(k.F1)&&has(k.F2)?[[0,k.F1],[k.t1,k.F1],[k.t1,k.F2],[T,k.F2]]:[[0,has(F)?F:sg],[T,has(F)?F:sg]];ftBox(q,bx(0),C,{ar:A,title:A?'القوة مع الزمن':'Force and time',p:f,u:Math.max(0,Math.min(1,(t-t1)/(t2-t1))),foot:kn?(A?'المساحة = ':'Area = ')+U(k.J,'N·s'):A?'المساحة = الدفع':'Area = impulse'});
  if(has(k.pi)&&has(k.pf))lineBox(q,bx(1),C,{ar:A,title:A?'الزخم p':'Momentum p',rows:[{t:'',q:[['pᵢ',k.pi,'A'],['Δp',k.J,'net']]},{t:'',q:[['p_f'.replace('_',''),k.pf,'A']],off:ph(t)<2}],sum:k.pf,foot:'pf = '+U(k.pf,'kg·m/s')})};
 X.read=t=>{const p=ph(t),v=p===0?(fall?undefined:k.vi):p===2&&!fall?k.vf:undefined,o=[];if(has(v))o.push([wa()?'السرعة v':'Velocity v',U(v,'m/s')]);if(has(k.J))o.push([wa()?'الدفع Δp':'Impulse Δp',U(k.J,'N·s')]);if(has(k.F))o.push([wa()?'القوة F':'Force F',U(k.F,'N')]);return o};return X}

function turnScene(sols,K){const k=last(sols),X={top:true,T:4.4,S:[],boxes:1},th=2,wall=K.cfg.how==='wall',b=look(k.m,{});b.w=Math.min(b.w,3);let a1,a2,s1=1,s2=1,aJ,J=k.J;if(wall){const al=has(k.al)?k.al:40;a1=-al;a2=al;aJ=90;X.guess=!has(k.al)}else{X.guess=!['a1','a2','v1','v2'].every(i=>has(k[i]));a1=has(k.a1)?k.a1:0;a2=has(k.a2)?k.a2:90;const m=Math.max(k.v1||0,k.v2||0)||1;s1=has(k.v1)?k.v1/m:1;s2=has(k.v2)?k.v2/m:1;aJ=has(k.aJ)?k.aJ:at2(s2*sn(a2)-s1*sn(a1),s2*cs(a2)-s1*cs(a1))}
 const L=7.5,p0=[-L*s1*ux(a1),-L*s1*uy(a1)],p2=[L*s2*ux(a2),L*s2*uy(a2)],r=b.w/2,oy=wall?r:0;X.S.push(ln(p0[0],p0[1]+oy,0,oy,{c:'m',dash:1}),ln(0,oy,p2[0],p2[1]+oy,{c:'m',dash:1}));if(wall){X.S.push(mk('poly',{p:[[-40,-1],[40,-1],[40,0],[-40,0]],c:'wood'}));if(has(k.al)&&k.al>4)X.S.push(mk('arc',{x:0,y:oy,r:3.4,a0:180,a1:180-k.al,c:'ink'}),mk('arc',{x:0,y:oy,r:3.4,a0:0,a1:k.al,c:'ink'}),txt(5*ux(k.al/2)+(k.al<20?1:0),oy+5*uy(k.al/2),xN(k.al)+'°'))}
 const pos=t=>t<th?[p0[0]*(1-t/th),p0[1]*(1-t/th)+oy]:[p2[0]*(t-th)/(X.T-th),p2[1]*(t-th)/(X.T-th)+oy];X.D=t=>{const [x,y]=pos(t),on=t>=th;return [mk('own',{type:b.type==='man'?'ball':b.type,top:1,w:b.w,h:b.w,x,y,d:on?a2:a1,c:CA}),mk('arrow',{x:p0[0],y:p0[1]+oy,d:a1,L:3.6*Math.max(.35,s1),c:'n',off:!on}),mk('arrow',{x,y,d:on?a2:a1,L:3.4*(on?s2:s1),c:'n'}),mk('arrow',{x:0,y:oy,d:aJ,L:on?4.4:0,c:'net',s:lbl(has(k.F)?'F':'Δp',has(k.F)?k.F:J,has(k.F)?'N':'kg·m/s'),off:!on})]};
 const e=[p0,p2,[4.4*ux(aJ),4.4*uy(aJ)]];const side=(P,Q,id,v)=>{const l=Math.hypot(P[0],P[1])||1;let nx=-P[1]/l,ny=P[0]/l;if(wall?ny<0:nx*Q[0]+ny*Q[1]>0){nx=-nx;ny=-ny}const g=small()?2.1:1.6;X.S.push(txt(P[0]*.72+nx*g,P[1]*.72+ny*g+oy,lbl(id,v,'m/s'),'n',nx>.35?'left':nx<-.35?'right':'center'))};side(p0,p2,'v_i',wall?k.v:k.v1);side(p2,p0,'v_f',wall?k.v:k.v2);
 X.need=[Math.min(0,...e.map(p=>p[0]))-4,Math.max(0,...e.map(p=>p[0]))+4,Math.min(wall?-1:0,...e.map(p=>p[1]))-2,Math.max(0,...e.map(p=>p[1]))+2+oy];X.at=pos;
 const pi=wall?[Math.cos(a1*Math.PI/180),Math.sin(a1*Math.PI/180)]:[s1*cs(a1),s1*sn(a1)],pf=wall?[pi[0],-pi[1]]:[s2*cs(a2),s2*sn(a2)];X.box=(q,bx,C,A,t)=>planeBox(q,bx(0),C,{ar:A,title:A?'أسهم الزخم':'Momentum arrows',before:[['p_i',pi[0],pi[1],'A'],['Δp',pf[0]-pi[0],pf[1]-pi[1],'net']],after:[['p_f',pf[0],pf[1],'n']],on:t>=th,foot:'pᵢ + Δp = pf'});
 X.read=()=>[[wa()?'الدفع Δp':'Impulse Δp',has(J)?U(J,'N·s'):'–']].concat(has(k.aJ)?[[wa()?'اتجاه الدفع':'Direction',xN(k.aJ)+'°']]:[],has(k.F)?[[wa()?'القوة F':'Force F',U(k.F,'N')]]:[]);return X}

function flowScene(sols,K){const k=last(sols),w=K.cfg.w,X={T:5,S:[],boxes:0},R=w==='space'||w==='up';if(R){const up=w==='up',d=up?90:0,W=6,H=1.7;if(up)X.gy=0;const s=t=>1.3*t*t*.3,p=t=>up?[0,W*.5+.6+s(t)]:[-8+s(t)*1.7,3],dots=14;if(!up)X.S.push(...Array.from({length:16},(_,i)=>mk('dot',{x:-13+(i*7.7)%27,y:-1.4+(i*3.1)%9,z:-6,r:.09,c:'m'})));
   X.D=t=>{const [x,y]=p(t),o=[];for(let i=0;i<dots;i++){const tb=X.T*i/dots,q=p(tb),a=t-tb,dx=a*2.6+W*.5,s_=(i%3-1)*a*.35;o.push(mk('dot',{x:up?q[0]+s_:q[0]-dx,y:up?Math.max(.15,q[1]-dx):q[1]+s_,r:.24,c:'#ff9a3c',off:a<0||a>2.2}))}o.push(mk('own',{type:'rocket',x,y,d,w:W,h:H,c:CA,fire:t<X.T?t+.01:0}),mk('arrow',{x:up?0:x+W/2,y:up?y+W/2:y,d,L:3.4,c:'p',s:lbl('F',k.F,'N'),sx:up?1:0}),mk('arrow',{x:up?1.8:x-W*.42,y:up?y:y-H*.5-1.1,d:d+180,L:3.2,c:'f',s:lbl('u',k.u,'m/s'),sx:up?1:0}));return o};const e=[p(0),p(X.T)];X.need=up?[-6,8,-.5,e[1][1]+W/2+5]:[-14,e[1][0]+W/2+6,-1.6,7.5];X.at=p;
   const mb=['mi','mg','mf'].every(i=>has(k[i]));if(mb){X.boxes=1;X.box=(q,bx,C,A)=>barBox(q,bx(0),C,{ar:A,title:A?'الكتلة':'Mass',bars:[['m_i',k.mi,'A',val(k.mi,'kg')],['m_gas',k.mg,'f',val(k.mg,'kg')],['m_f',k.mf,'A',val(k.mf,'kg')]]})}X.read=()=>[['F',has(k.F)?U(k.F,'N'):'–'],['a',has(k.a)?U(k.a,'m/s²'):'–'],['Δv',has(k.dv)?U(k.dv,'m/s'):'–']]}
 else{const jet=w==='jet',back=K.cfg.back,N=jet?42:9,V=7,y0=3.2,wx=8,x0=-7.5,Tq=(wx-x0)/V,r=has(k.v)&&has(k.vf)&&k.v?k.vf/k.v:.5;X.gy=0;X.S.push(mk('own',{type:'block',x:wx+.75,y:0,w:1.5,h:6.6,c:'wood'}),mk('own',{type:'block',x:x0-1.8,y:y0-1.1,w:3.6,h:2.2,c:'T'}),ln(x0-1.8,0,x0-1.8,y0-1.1,{w:6,c:'m'}));if(jet)X.S.push(txt(x0-1.8,y0+(small()?3.2:2.3),lbl('A',k.A,'m²')));
   X.D=t=>{const o=[];for(let i=0;i<N;i++){const per=jet?Tq*1.6:Tq*2.4,a=(t+per*i/N)%per,in_=a<Tq,x=in_?x0+V*a:back?wx-V*r*(a-Tq):wx-.3,y=in_?y0+(jet?((i*7)%5-2)*.14:0):back?Math.max(.42,y0-1.0*(jet?((i*3)%7-3)*.5:1.1)*(a-Tq)):Math.max(.2,y0-6*(a-Tq)**2+(jet?((i*3)%7-3)*.35*(a-Tq):0));o.push(mk('dot',{x:Math.min(x,wx-.3),y,r:jet?.2:.42,c:jet?'water':CA}))}o.push(mk('arrow',{x:x0+3,y:y0+1.3,d:0,L:3.6,c:'n',s:lbl('v',k.v,'m/s')}),mk('arrow',{x:wx+1.6,y:y0,d:0,L:3.6,c:'p',s:lbl('F',k.F,'N')}),mk('arrow',{x:wx-1.4,y:small()?.9:.7,d:180,L:3,c:'f',s:lbl('v_f',k.vf,'m/s'),off:!back}));return o};X.need=[x0-4,wx+6,-.6,7.4];X.at=()=>[wx-3,y0];X.read=()=>[['F',has(k.F)?U(k.F,'N'):'–'],[jet?'R':'f',jet?has(k.R)?U(k.R,'kg/s'):'–':has(k.N)?U(k.N,wa()?'في الثانية':'each second'):'–']]}
 return X}

function lineScene(sols,K){const k=last(sols),y=K.cfg.y,st=y==='stick',ap=y==='apart',X={T:5.4,S:[],gy:0},th=2.4;let mA=k.mA,mB=k.mB,a=ap?k.V:k.vAi,b=ap?k.V:k.vBi,c=st?k.V:k.vAf,d=st?k.V:k.vBf;X.guess=![a,b,c,d].every(has);
 if(X.guess){const A=has(mA)?mA:1,B=has(mB)?mB:1,M=A+B,e=st?0:y==='elas'?1:has(k.e)?k.e:.6;if(ap){a=b=has(k.V)?k.V:0;const w=has(k.w)?k.w:1;c=a-B*w/M;d=a+A*w/M}else{b=has(b)?b:0;a=has(a)&&a!==b?a:b+1;const V=(A*a+B*b)/M;c=V-B*e*(a-b)/M;d=V+A*e*(a-b)/M}}
 const side=ap?1:a-b>=0?1:-1,rt=has(mA)&&has(mB)&&mA>0&&mB>0?Math.pow(mA/mB,1/4):1,A=look(mA,{r:rt,man:ap,small:has(mA)&&has(mB)&&mA<mB/15}),B=look(mB,{r:1/rt,man:ap,small:has(mA)&&has(mB)&&mB<mA/15}),mx=Math.max(...[a,b,c,d].map(Math.abs))||1,z=3.6/mx,hA=A.w/2,hB=B.w/2,xA=t=>-side*hA+(t<th?a:c)*z*(t-th),xB=t=>side*hB+(t<th?b:d)*z*(t-th),yy=Math.max(A.h,B.h),H1=yy+(small()?1.6:1.1),H2=H1+(small()?3.4:2),V=(id,s)=>lbl(s,k[id],'m/s');
 X.S.push(txt(-side*(small()?5.5:4.3),small()?-2.2:-1.3,nmm('A',mA),'A'),txt(side*(small()?5.5:4.3),small()?-2.2:-1.3,nmm('B',mB),'B'));const ay=v=>v*z*1.15;
 X.D=t=>{const h=t>=th,p=xA(t),q=xB(t),one=st&&h||ap&&!h,m=(p+q)/2;return [body(A,p,0,CA,{face:ap?-side:Math.sign(a)||side,skate:1}),body(B,q,0,CB,{face:ap?side:Math.sign(b)||-side,skate:1}),txt(p,A.h*.55,'A','A','center',{off:A.w<1.5}),txt(q,B.h*.55,'B','B','center',{off:B.w<1.5}),
  arw(p,H1,a,ay(a),V('vAi','v_Ai'),'A',{off:h||ap||!a}),arw(q,H2,b,ay(b),V('vBi','v_Bi'),'B',{off:h||ap||!b}),arw(p,H1,c,ay(c),V('vAf','v_Af'),'A',{off:!h||st||!c}),arw(q,H2,d,ay(d),V('vBf','v_Bf'),'B',{off:!h||st||!d}),arw(m,H1,st?c:a,ay(st?c:a),V('V',st?'v_f':'v_i'),'net',{off:!one||!(st?c:a)})]};
 const xs=[0,th,X.T].flatMap(t=>[xA(t)-hA,xA(t)+hA,xB(t)-hB,xB(t)+hB]).concat(xA(X.T)-hA,xB(X.T)+hB);span(X,xs.map((v,i)=>v+(i%2?.6:-.6)),small()?-3:-1.8,H2+.6);X.at=t=>[(xA(t)+xB(t))/2,yy/2];X.boxes=2;
 const pq=!X.guess&&has(mA)&&has(mB)?{b:[['pA',mA*a,'A'],['pB',mB*b,'B']],a:[['pA',mA*c,'A'],['pB',mB*d,'B']],s:mA*a+mB*b}:null,big=pq?Math.abs(mA*a)+Math.abs(mB*b)+Math.abs(mA*c)+Math.abs(mB*d):0;if(pq){pq.s=S0(mA*a,mB*b);if(Math.abs(pq.s)<1e-9*big)pq.s=0;if(ap&&!a)pq.b=[['0',0,'net']]}
 X.box=(q,bx,C,Ar,t)=>{if(pq)lineBox(q,bx(0),C,{ar:Ar,title:Ar?'الزخم p':'Momentum p',rows:[{t:Ar?'قبل':'Before',q:pq.b},{t:Ar?'بعد':'After',q:pq.a,off:t<th}],sum:pq.s,foot:(Ar?'المجموع = ':'Total = ')+U(pq.s,'kg·m/s')});if(has(k.Ki)&&has(k.Kf))barBox(q,bx(1),C,{ar:Ar,title:Ar?'الطاقة الحركية':'Kinetic energy',bars:[[Ar?'قبل':'Before',k.Ki,'n',U(k.Ki,'J')],[Ar?'بعد':'After',k.Kf,'g',U(k.Kf,'J'),t<th]]})};
 X.read=t=>{const h=t>=th,q=[['v'+'A',h?(st?k.V:k.vAf):ap?k.V:k.vAi],['vB',h?(st?k.V:k.vBf):ap?k.V:k.vBi]].map(r=>[r[0],has(r[1])?U(r[1],'m/s'):'–']);if(has(k.p))q.push([wa()?'الزخم الكلي':'Total momentum',U(k.p,'kg·m/s')]);return q};return X}

function planeScene(sols,K){const k=last(sols),y=K.cfg.y,all=K.cfg.all,X={top:true,T:5,S:[],boxes:1},th=2.3,ob=all.map(([i,s,f,T])=>({i,s,f,T,v:k['v'+i],a:k['th'+i],p:k['p'+i]}));let miss=ob.filter(q=>!has(q.v)||q.v&&!has(q.a));X.guess=!!miss.length;miss.forEach((q,n)=>{if(!has(q.a))q.a=60+n*110;if(!has(q.v))q.v=0});const mx=Math.max(...ob.map(q=>q.v||0))||1,z=8.4/mx,ms={};['A','B','C'].forEach(c=>{if(has(k['m'+c]))ms[c]=k['m'+c]});const gm=Math.cbrt(Object.values(ms).reduce((s,m)=>s*Math.cbrt(m),1))||1;
 const sz=c=>{const b=look(ms[c],{r:has(ms[c])?Math.max(.8,Math.min(1.2,Math.pow(ms[c]/gm,.25))):1});b.w=Math.min(b.type==='car'?3.4:2.4,b.w);return b},BB=c=>{const b=sz(c);return {type:b.type==='man'?'ball':b.type,w:b.w}};
 for(let g=-30;g<=30;g+=3)X.S.push(ln(g,-20,g,20,{c:'m',w:.6,a:.3}),ln(-30,g*2/3,30,g*2/3,{c:'m',w:.6,a:.3}));ob.forEach(q=>{if(q.v)X.S.push(ln(0,0,(q.f?1:-1)*q.v*z*ux(q.a),(q.f?1:-1)*q.v*z*uy(q.a),{c:'m',dash:1}))});
 const hw=q=>BB(q.i[0]).w/2,pt=(q,t)=>[q.v*z*ux(q.a)*(t-th)/(q.f?X.T-th:th),q.v*z*uy(q.a)*(t-th)/(q.f?X.T-th:th)],push=q=>q.T?0:q.f?hw(q):-hw(q),A0=ob.find(q=>!q.f&&q.v),P=(q,t)=>{if(!q.v){if(q.T||q.f||!A0)return [0,0];return [hw(q)*ux(A0.a),hw(q)*uy(A0.a)]}const d=pt(q,t),s=push(q);return [d[0]+s*ux(q.a),d[1]+s*uy(q.a)]},names=[...new Set(ob.filter(q=>!q.T).map(q=>q.i[0]))],lab=q=>lbl('v_'+q.s,k['v'+q.i],'m/s');
 X.D=t=>{const h=t>=th,o=[];ob.forEach(q=>{const on=!!q.f===h,[x,y]=P(q,t);(q.T?names:[q.i[0]]).forEach((c,j)=>{const b=BB(c),n=q.T?names.length:1,off=n>1?(j-(n-1)/2)*b.w*(q.v?.62:1.02):0,a=q.a||0;o.push(mk('own',{...b,h:b.w,top:1,x:x+off*(q.T&&q.v?-uy(a):1)*(q.T&&q.v?.8:1),y:y+off*(q.T&&q.v?ux(a):0)*.8,d:a,c:CO[c],off:!on}),txt(x+off*(q.T&&q.v?-uy(a)*.8:1),y+off*(q.T&&q.v?ux(a)*.8:0),c,c,'center',{off:!on||small()}))});const L=q.v/mx*4.4,sh=q.f?0:0;const sd=q.f?0:(q.i[0]==='A'?1:-1)*(BB(q.i[0]).w*.5+.9),ax=x-sd*uy(q.a||0),ay=y+sd*ux(q.a||0);o.push(mk('arrow',{x:q.f?ax:ax-L*.5*ux(q.a||0),y:q.f?ay:ay-L*.5*uy(q.a||0),d:q.a||0,L,c:q.T?'net':q.i[0],s:lab(q),off:!on||!q.v}))});return o};
 const e=ob.map(q=>{const r=q.f?1:-1,l=q.v*z+(q.f?4.4*q.v/mx:0);return q.v?[r*l*ux(q.a),r*l*uy(q.a)]:[0,0]});X.need=[Math.min(-3,...e.map(p=>p[0]-3)),Math.max(3,...e.map(p=>p[0]+3)),Math.min(-3,...e.map(p=>p[1]-3)),Math.max(3,...e.map(p=>p[1]+3))];X.at=()=>[0,0];
 const pk=!X.guess&&ob.every(q=>has(q.p)),pv=f=>ob.filter(q=>!!q.f===f&&q.p).map(q=>['p_'+(q.T?q.s:q.i[0]+(f?'f':'i')),q.p*cs(q.a),q.p*sn(q.a),q.T?'net':q.i[0]]);X.boxes=pk?1:0;if(pk)X.box=(q,bx,C,A,t)=>planeBox(q,bx(0),C,{ar:A,title:A?'أسهم الزخم':'Momentum arrows',before:pv(false),after:pv(true),on:t>=th,foot:A?'المتقطع: بعد. المجموع نفسه.':'Dashed: after. The same total.'});
 X.read=()=>ob.filter(q=>q.f&&has(k['v'+q.i])).slice(0,3).map(q=>[plain('v_'+q.s),U(k['v'+q.i],'m/s')+(has(k['th'+q.i])&&k['v'+q.i]?', '+xN(k['th'+q.i])+'°':'')]);return X}

function thenScene(sols,K){const k=last(sols),c=K.cfg,X={T:6,S:[],gy:0,boxes:1},t1=c.b==='drop'?1.8:1.4,b=look(k.mB,{r:1}),A=look(k.mA,{small:!(k.mA>=400)}),st=c.st;if(b.type==='ball'||b.type==='cart'||c.a==='up')Object.assign(b,{type:'block',w:3,h:2.4});const hb=c.a==='up'?1.2:c.a==='table'?6:0,ya=hb+(A.type==='car'?0:b.h/2-A.h/2),x1=-b.w/2-A.w/2,S=X.S,ease=u=>u*(2-u);
 if(c.b==='drop'){const P=[];for(let i=0;i<=20;i++){const u=i/20;P.push([x1-7*(1-u),ya+5.4*(1-u)**2.2-(A.type==='car'?0:0)])}S.push(mk('path',{p:P,c:'m',w:3}),ln(x1-8,ya,x1-8,ya+5.4,{c:'m',dash:1}),txt(x1-8+(small()?-.2:-.4),ya+2.8,lbl('h_0',k.h0,'m'),'ink','right'))}
 const pA=t=>{const u=Math.min(1,t/t1);return c.b==='drop'?[x1-7*(1-u*u),ya+5.4*(1-u*u)**2.2]:[x1-9*(1-u),ya]};let mvB,need=[x1-(c.b==='drop'?11:10),8,-1,9];const tt=t=>Math.max(0,Math.min(1,(t-t1)/(X.T-t1-.6)));
 if(c.a==='up'){const th=has(k.th)&&k.th<=88?Math.max(k.th,8):has(k.th)?80:38,Ls=9,top=hb+b.h/2+Ls;S.push(ln(-4,top+0,8,top,{c:'m',w:8}));const an=t=>th*Math.sin(tt(t)*Math.PI/2);mvB=t=>{const a=an(t);return {x:Ls*uy(a),y:top-Ls*ux(a)-b.h/2,l:[0,top]}};const e=mvB(X.T),y0=hb;X.fin=t=>[ln(0,y0,e.x+3.2,y0,{c:'m',dash:1,off:t<X.T-.7}),ln(e.x+2.6,y0,e.x+2.6,e.y,{c:'g',on:1,off:t<X.T-.7}),txt(e.x+3.1,(y0+e.y)/2,lbl('h',k.h,'m'),'g','left',{off:t<X.T-.7})];if(has(k.th)&&has(k.Lr))S.push(txt(-.6,top-4,lbl('L',k.Lr,'m'),'m','right'));need=[need[0],e.x+(small()?6:8),-.4,top+1]}
 else if(c.a==='slide'){const D=11;mvB=t=>({x:D*ease(tt(t)),y:0});X.fin=t=>[ln(0,-.7,D,-.7,{on:1,off:t<X.T-.7}),txt(D/2,small()?-2.4:-1.8,lbl('d',k.d,'m'),'ink','center',{off:t<X.T-.7}),mk('arrow',{x:D*ease(tt(t))-.4,y:b.h+(small()?1.4:.9),d:180,L:2.4,c:'g',s:lbl('f',k.f,'N'),off:t<t1+.2||tt(t)>=1})];need=[need[0],D+3,small()?-3:-2.4,6]}
 else if(c.a==='spring'){const D=3.6,L0=8,sx=b.w/2;mvB=t=>({x:D*Math.sin(tt(t)*Math.PI/2),y:0});S.push(mk('own',{type:'block',x:sx+L0+.6,y:0,w:1.2,h:4,c:'T'}));X.fin=t=>{const q=mvB(t).x;return [mk('own',{type:'spring',x:q+sx,y:b.h/2,w:t<=0?L0:L0-q,h:1.3,c:'#7d8a92'}),ln(sx,b.h+.9,sx+D,b.h+.9,{on:1,off:t<X.T-.7}),txt(sx+D/2,b.h+(small()?2.4:1.8),lbl('x',k.x,'m'),'ink','center',{off:t<X.T-.7})]};X.fixW=1;need=[need[0],sx+L0+2,-.6,b.h+3]}
 else{const D=9;mvB=t=>{const u=tt(t),s=.12;return u<s?{x:u/s*b.w*.55,y:hb}:{x:b.w*.55+D*(u-s)/(1-s),y:Math.max(0,hb*(1-((u-s)/(1-s))**2))}};S.push(mk('poly',{p:[[-16,hb-.5],[b.w*.3,hb-.5],[b.w*.3,hb],[-16,hb]],c:'wood'}),ln(-14,0,-14,hb-.5,{c:'wood',w:6}),ln(0,0,0,hb-.5,{c:'wood',w:6}),txt(-(small()?2:1.2),hb/2,lbl('H',k.H,'m'),'ink','right'));X.fin=t=>[ln(b.w*.3,-.7,b.w*.55+D,-.7,{on:1,off:t<X.T-.7}),txt(b.w*.4+D/2,small()?-2.4:-1.8,lbl('D',k.D,'m'),'ink','center',{off:t<X.T-.7})];need=[need[0],b.w+D+2,small()?-3:-2.4,hb+(c.b==='drop'?8:6)]}
 const vb=t=>t>=t1&&t<t1+1.5;X.D=t=>{const h=t>=t1,q=h?mvB(t):mvB(0),a=pA(t),dx=t-t1,o=[];if(c.a==='up')o.push(ln(-b.w*.4,q.l[1],q.x-b.w*.4,q.y+b.h,{c:'m',w:2}),ln(b.w*.4,q.l[1],q.x+b.w*.4,q.y+b.h,{c:'m',w:2}));o.push(body(b,q.x,q.y,CB,{face:1}));const ax=!h?a[0]:st?q.x+(A.type==='car'?x1:-b.w/2-.2):x1+10*dx,ay=!h?a[1]:st?q.y+(A.type==='car'?0:b.h/2-A.h/2):ya;o.push(body(A,ax,ay,CA,{off:h&&!st&&dx>1.6}),mk('arrow',{x:a[0]-3,y:a[1]+A.h+.7,d:0,L:3.4,c:'A',off:h||c.b==='drop'&&t<t1*.6}),txt(a[0]-1.4,a[1]+A.h+.7+gap()*.7,lbl('v_A',k.v,'m/s'),'A','center',{off:h||c.b==='drop'&&t<t1*.6}),mk('arrow',{x:q.x,y:q.y+b.h+(small()?1.4:.9),d:0,L:2.8,c:'net',s:lbl('v_B',k.V,'m/s'),off:!vb(t)}));if(!st)o.push(mk('arrow',{x:ax+.5,y:ay+A.h/2,d:0,L:2.4,c:'A',s:lbl('v_out',k.vo,'m/s'),off:!h||dx>1.2}));return o.concat(X.fin(t))};
 if(c.a!=='up')need[3]+=small()?3.6:1.4;X.S.push(txt(need[0]+1,c.a==='up'?need[3]-1.2:need[3]-.2,nmm('A',k.mA),'A','left'),txt(need[0]+1,(c.a==='up'?need[3]-1.2:need[3]-.2)-gap()*1.05,nmm('B',k.mB),'B','left'));if(c.b==='drop'&&c.a!=='up')need[3]=Math.max(need[3],ya+8.5+gap());X.need=need;X.at=t=>t<t1?pA(t):[mvB(t).x,mvB(t).y];
 X.boxes=has(k.Ki)&&has(k.Kf)?1:0;X.box=(q,bx,C,Ar,t)=>barBox(q,bx(0),C,{ar:Ar,title:Ar?'الطاقة':'Energy',bars:[['KE_i',k.Ki,'A',U(k.Ki,'J')],['KE_f',k.Kf,'net',U(k.Kf,'J'),t<t1],[Ar?'مفقودة':'lost',S0(k.Ki,-k.Kf),'g',U(S0(k.Ki,-k.Kf),'J'),t<t1]]});
 X.read=t=>[['vA',has(k.v)?U(k.v,'m/s'):'–'],['vB',has(k.V)?U(k.V,'m/s'):'–']].concat(has(k.dK)?[[wa()?'طاقة مفقودة':'KE lost',U(k.dK,'J')]]:[]);return X}

function spinScene(sols,K){const k=last(sols),y=K.cfg.y,X={top:true,T:6,S:[],boxes:0},w=v=>lbl('ω',v,'rad/s').replace('ω',''),T1=2.4,T2=3.4;const wt=(s,v)=>small()||!has(v)?plain(s):plain(s)+' = '+U(v,'rad/s');
 const rate=(a,b)=>{const m=Math.max(Math.abs(a||0),Math.abs(b||0))||1,q=v=>has(v)&&v?Math.sign(v)*Math.max(20,Math.abs(v)/m*300):0;return [q(a),q(b)]},turnA=(A,B)=>t=>t<T1?A*t:t<T2?A*T1+(A+(B-A)*(t-T1)/(T2-T1)/2)*(t-T1):A*T1+(A+B)/2*(T2-T1)+B*(t-T2);
 if(y==='orbit'){const r1=has(k.r1)?k.r1:1,r2=has(k.r2)?k.r2:2;X.guess=!has(k.r1)||!has(k.r2);const q=Math.max(r1,r2),str=Math.min(r1,r2)/q<.09,a=8,rm=Math.max(.09,Math.min(r1,r2)/q),ap=1,pe=rm,A=(ap+pe)/2,e=(ap-pe)/(ap+pe),z=2*a/(ap+pe),near1=r1<=r2,E=M=>{let u=M;for(let i=0;i<30;i++)u-=(u-e*Math.sin(u)-M)/(1-e*Math.cos(u));return u},p=t=>{const M=2*Math.PI*t/X.T+(near1?0:Math.PI),u=E(M);return [z*A*(Math.cos(u)-e),z*A*Math.sqrt(1-e*e)*Math.sin(u)]};X.str=str;const P=[];for(let i=0;i<=60;i++){const u=2*Math.PI*i/60;P.push([z*A*(Math.cos(u)-e),z*A*Math.sqrt(1-e*e)*Math.sin(u)])}
  const pN=[z*pe,0],pF=[-z*ap,0],lb=(P0,i)=>[ln(0,0,P0[0],0,{c:i===1?'A':'B',on:1}),txt(P0[0]/2,(i===1?1:-1)*(small()?1.9:1.1)*(Math.abs(P0[0])<3?1.3:1),lbl('r_'+i,k['r'+i],'m'),i===1?'A':'B')];X.S.push(mk('path',{p:P,c:'m',w:2}),mk('dot',{x:0,y:0,r:.7,c:'f'}),...lb(near1?pN:pF,1),...lb(near1?pF:pN,2));const vm=Math.max(k.v1||0,k.v2||0)||1;X.D=t=>{const [x,yy]=p(t),q2=[p(t+.01)[0]-x,p(t+.01)[1]-yy],R=Math.hypot(x,yy)/z,v=pe/R,o=[mk('dot',{x,y:yy,r:.45,c:CA}),mk('arrow',{x,y:yy,d:at2(q2[1],q2[0]),L:4.6*Math.max(.2,v)*(Math.hypot(x,yy)?1:1),c:'n',s:'v'})];return o};
  X.S.push(mk('text',{x:(near1?pN:pF)[0]+(near1?.8:-.8),y:(small()?-2.4:-1.5),s:lbl('v_1',k.v1,'m/s'),c:'A',al:near1?'left':'right'}),mk('text',{x:(near1?pF:pN)[0]+(near1?-.8:.8),y:(small()?-2.4:-1.5),s:lbl('v_2',k.v2,'m/s'),c:'B',al:near1?'right':'left'}));X.need=[-z*ap-3,z*pe+3,-z*A*Math.sqrt(1-e*e)-3,z*A*Math.sqrt(1-e*e)+3];X.at=p;X.read=()=>[['v₁',has(k.v1)?U(k.v1,'m/s'):'–'],['v₂',has(k.v2)?U(k.v2,'m/s'):'–']].concat(has(k.L)?[['L',U(k.L,'kg·m²/s')]]:[]);return X}
 if(y==='one'){const [A]=rate(k.w,0),sh=K.cfg.sh,rod=/rod/.test(sh),R=5;X.D=t=>{const a=A*.6*t||0,o=[];if(rod){const e=sh==='rodend',L=8.5,p=e?[0,0]:[-L/2*ux(a),-L/2*uy(a)];o.push(ln(p[0],p[1],p[0]+L*ux(a),p[1]+L*uy(a),{c:CA,w:12,on:1}),mk('dot',{x:0,y:0,r:.35,c:'f'}))}else if(sh==='pt')o.push(ln(0,0,R*ux(a),R*uy(a),{c:'m',w:3}),mk('dot',{x:R*ux(a),y:R*uy(a),r:.7,c:CA}),mk('dot',{x:0,y:0,r:.25,c:'ink'}));else o.push(mk('own',{type:'disk',top:1,hollow:sh==='ring',w:R*2,h:R*2,x:0,y:0,d:a,c:CA}));return o};if(sh==='pt')X.S.push(mk('ring',{x:0,y:0,r:R,c:'m',w:2}));X.S.push(txt(0,rod?-9.4:-R-(small()?2:1.4),wt('ω',k.w)+(small()?'':''),'n'),txt(0,(rod?9:R)+(small()?2:1.4),lbl('L',k.L,'kg·m²/s'),'net'));const e=rod?9:R;X.need=[-e-3,e+3,-e-2.4,e+2.4];X.at=()=>[0,0];X.guess=!has(k.w);X.read=()=>[['I',has(k.I)?U(k.I,'kg·m²'):'–'],['ω',has(k.w)?U(k.w,'rad/s'):'–'],['L',has(k.L)?U(k.L,'kg·m²/s'):'–']];return X}
 if(y==='torque'){const [A,B]=rate(k.wi,k.wf),R=5,f=turnA(A*.8,B*.8),sg=Math.sign(has(k.T_)?k.T_:(k.wf||0)-(k.wi||0))||1;X.guess=!has(k.wi)||!has(k.wf);X.D=t=>[mk('own',{type:'disk',top:1,w:R*2,h:R*2,x:0,y:0,d:f(t),c:CA}),mk('arrow',{x:R,y:0,d:sg*90,L:4.4,c:'p',s:has(k.F)?lbl('F',Math.abs(k.F),'N'):lbl('τ',k.T_,'N·m'),off:t<T1-.4||t>T2+.4}),txt(0,-R-(small()?2:1.4),wt('ω_i',k.wi),'A','center',{off:t>=T1}),txt(0,-R-(small()?2:1.4),wt('ω_f',k.wf),'n','center',{off:t<T2})];X.need=[-R-3,R+4,-R-3,R+3];X.at=()=>[0,0];X.L=[k.Li,k.Lf]}
 else{const I1=k.I1,I2=k.I2,jo=y==='join';let W1=k.w1,W2=jo?k.wf:k.w2;X.guess=!has(W1)||!has(W2);const [A,B]=rate(W1,W2),f=turnA(A,B);if(!jo){const q=has(I1)&&has(I2)?Math.max(.3,Math.min(3.4,Math.sqrt(I2/I1))):.6,m=6/Math.max(1,q),r=t=>m*mid(1,q,(t-T1)/(T2-T1));X.D=t=>{const a=f(t),R=r(t),o=[mk('ring',{x:0,y:0,r:.01,c:'m',off:1})];[0,180].forEach(s=>o.push(ln(0,0,R*ux(a+s),R*uy(a+s),{c:'#c69c6d',w:9,on:1}),mk('dot',{x:R*ux(a+s),y:R*uy(a+s),r:.62,c:CA})));o.push(mk('own',{type:'disk',top:1,w:3,h:3,x:0,y:0,d:a,c:CB}),txt(0,-7.8,wt('ω_1',W1),'A','center',{off:t>=T1}),txt(0,-7.8,wt('ω_2',W2),'n','center',{off:t<T2}),txt(0,8,lbl('I_1',I1,'kg·m²'),'A','center',{off:t>=T1}),txt(0,8,lbl('I_2',I2,'kg·m²'),'n','center',{off:t<T2}));return o};X.need=[-8,8,-9,9]}
   else{const R=5,pers=has(k.m)&&has(k.r),q=has(I1)&&has(I2)?Math.max(.45,Math.min(1.25,Math.pow(I2/I1,.25))):.7,g=has(k.w2)&&k.w2?Math.sign(k.w2)*Math.max(20,Math.min(300,Math.abs(k.w2/(W1||k.w2))*Math.abs(A||150))):0;X.D=t=>{const h=t>=T1,u=mid(0,1,(t-T1+.9)/.9),x=12*(1-u),a=f(t);return [mk('own',{type:'disk',top:1,w:R*2,h:R*2,x:0,y:0,d:a,c:CA}),pers?mk('dot',{x:h?R*.82*ux(a-A*T1):R*.82+x,y:h?R*.82*uy(a-A*T1):0,r:.8,c:CB}):mk('own',{type:'disk',top:1,w:R*2*q*.8,h:R*2*q*.8,x:h?0:x,y:0,z:.7,d:h?a:g*t,c:CB}),txt(0,-R-(small()?2:1.4),wt('ω_1',W1),'A','center',{off:h}),txt(11,-R-(small()?2:1.4),pers?nmm('m',k.m):wt('ω_2',k.w2),'B','center',{off:t>T1-.9}),txt(0,-R-(small()?2:1.4),wt('ω_f',W2),'n','center',{off:t<T2})]};X.need=[-R-2,17,-R-2.6,R+2];X.wd=1}
   X.at=()=>[0,0];X.L=jo?[k.L,k.L]:[k.L,k.L];X.Lr=jo&&['I1','I2','w1','w2','wf'].every(i=>has(k[i]))?[[['L₁',I1*W1,'A'],['L₂',I2*k.w2,'B']],[['L',k.L,'net']]]:null}
 const L=X.L;if(L&&L.every(has)){X.boxes=1;const E=y==='change'?[k.K1,k.K2]:y==='join'?[k.Ki,k.Kf]:null;if(E&&E.every(has))X.boxes=2;X.box=(q,bx,C,Ar,t)=>{const J=y==='torque';lineBox(q,bx(0),C,{ar:Ar,title:Ar?'الزخم الزاوي L':'Angular momentum L',rows:[{t:Ar?'قبل':'Before',q:X.Lr?X.Lr[0]:J?[['Lᵢ',L[0],'A'],['ΔL',k.J,'net']]:[['L',L[0],'A']]},{t:Ar?'بعد':'After',q:X.Lr?X.Lr[1]:[[J?'Lf':'L',L[1],'n']],off:t<T1}],sum:L[1],foot:(J?'ΔL = ':'L = ')+U(J?k.J:L[1],'kg·m²/s')});if(X.boxes>1)barBox(q,bx(1),C,{ar:Ar,title:Ar?'الطاقة الحركية':'Kinetic energy',bars:[[Ar?'قبل':'Before',E[0],'A',U(E[0],'J')],[Ar?'بعد':'After',E[1],'n',U(E[1],'J'),t<T1]]})}}
 X.read=t=>{const h=t>=T1,v=y==='torque'?(h?k.wf:k.wi):y==='join'?(h?k.wf:k.w1):h?k.w2:k.w1;return [['ω',has(v)?U(v,'rad/s'):'–'],['L',has(k.L)?U(k.L,'kg·m²/s'):h&&has(k.Lf)?U(k.Lf,'kg·m²/s'):has(k.Li)?U(k.Li,'kg·m²/s'):'–']]};return X}

function cmScene(sols,K){const k=last(sols),c=K.cfg,X={S:[],boxes:0};if(c.y==='walk'){const L=has(k.L)?k.L:1,d=has(k.d)?k.d:L*.25;X.guess=!has(k.L)||!has(k.d);Object.assign(X,{T:4.5,gy:undefined});const z=9/L,W=12,D=d*z,x=t=>-D*mid(0,1,(t-.5)/3.4),w=t=>-4.5+9*mid(0,1,(t-.5)/3.4),y=1.3;X.S.push(mk('poly',{p:[[-30,-4],[30,-4],[30,.6],[-30,.6]],c:'water'}),ln(-D-W/2,-1.6,-W/2,-1.6,{on:1,c:'g'}),txt(-D/2-W/2,small()?-3.2:-2.6,lbl('d_B',k.d,'m'),'g'));X.D=t=>[mk('own',{type:'boat',x:x(t),y:0,w:W,h:1.7,c:CB}),mk('own',{type:'man',x:x(t)+w(t),y,w:1.6,h:4,c:CA,face:1}),mk('arrow',{x:x(t)+w(t)+.9,y:y+2.4,d:0,L:2.4,c:'A',s:'',off:t<.5||t>3.9}),mk('arrow',{x:x(t)-W/2,y:.9,d:180,L:2,c:'B',s:'',off:t<.5||t>3.9}),ln(-4.5,y+5,-4.5+9-D,y+5,{on:1,c:'A',off:t<3.9}),txt(-D/2,y+(small()?6.8:6),lbl('d_A',k.s,'m'),'A','center',{off:t<3.9})];X.need=[-D-W/2-2.5,W/2+2,-3.4,y+7];X.at=t=>[x(t),2];X.read=()=>[[wa()?'القارب':'Boat',has(k.d)?LEN(k.d):'–'],[wa()?'الشخص':'Person',has(k.s)?LEN(k.s):'–']];return X}
 const n=c.n,pl=c.pl,I=[1,2,3,4].slice(0,n),x=I.map(i=>k['x'+i]),y=I.map(i=>pl?k['y'+i]:0),ok=x.every(has)&&y.every(has);X.guess=!ok;const px=x.map((v,i)=>has(v)?v:i),py=y.map((v,i)=>has(v)?v:i%2),cx=has(k.X)?k.X:px.reduce((a,b)=>a+b)/n,cy=pl?has(k.Y)?k.Y:py.reduce((a,b)=>a+b)/n:0,x0=Math.min(0,cx,...px),x1=Math.max(0,cx,...px),y0=Math.min(0,cy,...py),y1=Math.max(0,cy,...py),z=Math.min((small()?14:20)/(x1-x0||1),pl?11/(y1-y0||1):1e9),PX=v=>(v-(x0+x1)/2)*z,PY=v=>pl?(v-(y0+y1)/2)*z:0,mm=Math.max(...I.map(i=>k['m'+i]||0))||1,r=i=>.45+.65*Math.cbrt((k['m'+i]||mm*.5)/mm),C3=['A','B','C','T'],W=(x1-x0)*z/2+2,H=pl?(y1-y0)*z/2+2:0,st=SolvePhys.nice(x1-x0||1,small()?4:5);
 X.T=2.4;X.top=pl;if(!pl)X.gy=-3.4;X.S.push(ln(-W,pl?PY(0):-.0,W,pl?PY(0):0,{w:pl?2:7,c:pl?'m':'wood'}));if(pl)X.S.push(ln(PX(0),-H,PX(0),H,{c:'m'}));for(let v=Math.ceil(x0/st-1e-9)*st;v<=x1+1e-9*st;v+=st)X.S.push(ln(PX(v),(pl?PY(0):-.2)-.3,PX(v),(pl?PY(0):-.2)+(pl?.3:0),{c:'m'}),txt(PX(v),(pl?PY(0):0)-(small()?1.7:1.2),SolvePhys.lab_(v)+(small()?'':' m'),'m','center',{off:pl?I.some((i,j)=>Math.abs(px[j]-v)*z<1.6&&Math.abs(PY(py[j])-PY(0)+1.2)<2):Math.abs(v-cx)*z<(small()?1.6:1.2)}));
 I.forEach((i,j)=>X.S.push(mk('dot',{x:PX(px[j]),y:PY(py[j])+(pl?0:r(i)+.1),r:r(i),c:C3[j]}),txt(PX(px[j]),PY(py[j])+(pl?r(i)+(small()?1.6:1):r(i)*2+(small()?1.7:1.1)+(j%2&&small()?2.6:0)),small()?plain('m_'+i):plain('m_'+i)+' = '+(has(k['m'+i])?val(k['m'+i],'kg'):'?'),C3[j])));
 const LT=small()?(has(k.X)?LEN(k.X):'?')+(pl&&has(k.Y)?', '+LEN(k.Y):''):'xcm = '+(has(k.X)?LEN(k.X):'?')+(pl&&has(k.Y)?', ycm = '+LEN(k.Y):''),lw=LT.length*(small()?.5:.26)+.9;let LX=PX(cx),LY=-(small()?5:4.6);if(pl){const free=(X_,Y_)=>Math.min(...I.map((i,j)=>Math.min(Math.hypot((X_-PX(px[j]))/(lw/2+1),(Y_-PY(py[j]))/1.6),Math.hypot((X_-PX(px[j]))/(lw/2+1.6),(Y_-PY(py[j])-r(i)-1.2)/1.2)))),q=[[0,1.5],[0,-1.6],[lw/2+.5,0],[-lw/2-.5,0]].map(d=>[PX(cx)+d[0],PY(cy)+d[1]]).map(d=>[...d,Math.min(1.5,free(...d))]).sort((a,b)=>b[2]-a[2])[0];LX=q[0];LY=q[1]}
 X.D=t=>[mk('own',{type:'ball',top:pl?1:0,x:PX(cx),y:PY(cy)-(pl?0:.35),w:.7,h:.7,z:1.3,c:'#d9534f'}),mk('arrow',{x:PX(cx),y:-3.4,d:90,L:2.8,c:'g',s:'',off:pl||!has(k.X)}),txt(LX,LY,LT,'g')];X.need=[-W-1,W+1,pl?-H-1:-5.4,pl?H+1:4.4];X.at=()=>[PX(cx),PY(cy)];X.read=()=>[['xcm',has(k.X)?LEN(k.X):'–']].concat(pl?[['ycm',has(k.Y)?LEN(k.Y):'–']]:[],has(k.M)?[[wa()?'الكتلة الكلية':'Total mass',val(k.M,'kg')]]:[]);return X}

const SCN={one:oneScene,imp:impScene,turn:turnScene,flow:flowScene,line:lineScene,plane:planeScene,then:thenScene,spin:spinScene,cm:cmScene};
function exScene(kind,sols,K){const X=SCN[kind.id](sols,K);X.id=++N_;X.kind=kind.id;X.lang=moLang;X.src=[kind,sols,K];return X}
const cur=()=>{if(XF&&(XF.lang!==moLang||XF.sm!==undefined&&XF.sm!==small()))XF=exScene(...XF.src);if(XF)XF.sm=small();return XF};
const STG=D2.stage(cur,{color:fc,lang:()=>moLang,lights,own2,own3,host:()=>{const e=FK?FK.el:$('#p-ex');return e.querySelector('.scene')||e}});
const EXF={init(){FS={t:0,done:false};return FS},
 step(dt,P,S){if(!XF||S.done)return;S.t+=dt;if(S.t>=XF.T){S.t=XF.T;S.done=true}},
 readout(S){const X=cur();return X&&X.read?X.read(Math.min(S.t,X.T)):[]},
 hud(x,V,C,S,P,L){const X=cur();if(!X)return;const A=ar(L),f=STG.space(X,V);if(X.box&&(V.w>=640||X.boxS))X.box(x,i=>{const b=f.box(i);return {...b,h:Math.min(b.h,215)}},C,A,Math.min(S.t,X.T));
  const n=[X.guess&&(A?'بعض الأعداد غير معروفة: الرسم مثال':'Some numbers are not known: example drawing'),X.str&&(A?'الرسم ليس بمقياس واحد':'The drawing is not to scale')].filter(Boolean);x.save();x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';x.fillStyle=C.muted;x.font='600 13px '+uiFont;n.forEach((s,i)=>x.fillText(s,A?12+x.measureText(s).width:12,72+i*18));x.restore()},
 draw2d(x,V,C,S){if(cur())STG.draw(x,V,C,Math.min(S.t,XF.T))},three:STG.three};

let FK=null;const reset=end=>{if(FS)Object.assign(FS,end&&XF?{t:XF.T,done:true}:{t:0,done:false})};
const kit=SolveKit.create({id:'mo',kinds:EXK,
 onIdle(kind,sols,K){if(!sols.length)return;XF=exScene(kind,sols,K);reset(true);if(FK){FK.play(false);if(FK.draw)FK.draw()}},
 onSolve(kind,sols,K){XF=exScene(kind,sols,K);reset();if(FK){FK.setCam('observer');FK.play(true)}},
 onWatch(){reset();if(FK)FK.play(true);if(innerWidth<860)$('#p-ex .scene').scrollIntoView({block:'start',behavior:'smooth'})}});
const SPEC={id:'ex',lang:'en',cam:'observer',title:{en:'Your exercise',ar:'تمرينك'},
 alt:{en:'Your exercise as a moving picture: before, during and after. Arrows and bars show the momentum and the energy. The drawing changes its scale to fit your numbers.',ar:'تمرينك في رسم متحرك: قبل الحدث وأثناءه وبعده. تبيّن الأسهم والأعمدة الزخم والطاقة. يغيّر الرسم مقياسه ليناسب أعدادك.'},
 panel:(el,L)=>{kit.render(el,L);if(L!==moLang&&FK)changeLanguage(L,'ex')},module:EXF};
return {show(on){if(on&&!FK){SPEC.lang=moLang;FK=moKits.ex=SimKit.mount($('#p-ex'),SPEC);FK.play(false)}if(FK)FK.setActive(on)},kit}})();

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

/* The part that each slider changes: its tag stands there in the 3D view (sim-kit.js, stage-tags.js).
   'part id' or a place, and where the tag stands: < left, > right, _ below; else above. */
window.TAG_ON={stop3d:{m:'obj',v:'obj>'},crash3d:{mA:'carA',vA:'carA<',mB:'carB_',vB:'carB>'},recoil3d:{m1:'obj1_',m2:'obj2_'},spin3d:{I2:'arms>',f1:'body<'}};
