/* =========================================================
   FORCES AND NEWTON'S LAWS (Inspire Physics G9, Module 4)
   Calm screens, tap cards (2D + 3D), and 2D/3D view switch (Task 16).
   Push: a = (FA + FB) / m while the pushes act, then a = 0 (first law). Wheels roll freely: no friction.
   Elevator: FN − mg = ma, so the scale reads FN = m(g + a) (up is +).
   Falling: weight mg and drag k·v² (k = mg / vt²): v = vt·tanh(gt/vt), fall = (vt²/g)·ln cosh(gt/vt).
   Everything is worked out exactly from t, so graphs and readouts never drift.
   ========================================================= */
const G=9.8, TP=6, XP=250, TL=3, HB=64;
const n1=v=>(Math.abs(v)<.05?0:v).toFixed(1).replace('-','−'), n0=v=>(Math.abs(v)<.5?0:v).toFixed(0).replace('-','−'), ar=L=>L==='ar';
const tr=(L,e,a)=>L==='ar'?a:e;
const word=(en,arTxt)=>({en,ar:arTxt});
const foClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const LRI=s=>'\u2066'+String(s).replace(/ /g,'\u00a0')+'\u2069';
const isoAr=(L,s)=>L==='ar'?LRI(s):String(s);
function alpha2(c,a){const s=(c||'#888').trim().replace('#','');if(!/^[0-9a-f]{6}$/i.test(s))return c;const n=parseInt(s,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
function fN(v){const a=Math.abs(v);return a===0?'0 N':a<.1?v.toPrecision(2)+' N':a<10?v.toFixed(2)+' N':a<100?v.toFixed(1)+' N':v.toFixed(0)+' N'}
function sf2(v){const a=Math.abs(v);return a>=10?v.toFixed(0):v.toFixed(1)}
function range(vals,inc0){let a=Math.min(...vals),b=Math.max(...vals);if(inc0){a=Math.min(a,0);b=Math.max(b,0)}const p=(b-a)*.08||1;return [a-(a<0||!inc0?p:0),b+p]}
function niceT(t){const s=[.5,1,1.5,2,2.5,3,4,5,10];for(const v of s)if(v>=t)return v;return Math.ceil(t)}

const uiFont='system-ui,"Segoe UI",Tahoma,sans-serif';
const monoFont='"IBM Plex Mono",ui-monospace,monospace';
let foLang='en';
const foKits={}, foCards={}, foBoards={}, foGeo={};
window.foKits=foKits;
window.foGeo=foGeo;

const tabTitles={
 home:word('Home','الرئيسية'),intro:word('Intro','مقدمة'),
 push3d:word('Pushing a cart','دفع عربة'),push:word('Pushing a cart','دفع عربة'),
 lift3d:word('Elevator','المصعد'),lift:word('Elevator','المصعد'),
 fall3d:word('Falling and drag','السقوط ومقاومة الهواء'),fall:word('Falling and drag','السقوط ومقاومة الهواء'),
 ex:word('Your exercise','تمرينك'),chal:word('Challenge','التحدي')
};

/* ---------- shared 2D & 3D drawing helpers ---------- */
function arrow(x,x0,y0,x1,y1,c,w){
 const len=Math.hypot(x1-x0,y1-y0);if(len<1)return;
 const a=Math.atan2(y1-y0,x1-x0),hl=Math.min(13,Math.max(8,len*.42),len);
 x.save();x.strokeStyle=c;x.fillStyle=c;x.lineWidth=w||3;x.lineCap='round';
 x.beginPath();x.moveTo(x0,y0);x.lineTo(x1-hl*.45*Math.cos(a),y1-hl*.45*Math.sin(a));x.stroke();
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
 lx=foClamp(lx,6,V.w-tw-6);
 ly=foClamp(ly,topLim,Math.max(topLim,botLim-th));
 const blockers=[...labels,...(avoidRects||[])];
 const cand={x:lx,y:ly,w:tw,h:th};
 let tries=0;
 while(tries<14&&blockers.some(r=>rectsOverlap(cand,r,2))){
  tries++;
  const dir=tries%2===1?-1:1,step=Math.ceil(tries/2)*(th+4);
  cand.y=foClamp(ly+dir*step,topLim,Math.max(topLim,botLim-th));
 }
 if(blockers.some(r=>rectsOverlap(cand,r,2))){
  for(const side of [-1,1]){
   const nx=foClamp(lx+side*(tw+10),6,V.w-tw-6);
   const test={x:nx,y:ly,w:tw,h:th};
   if(!blockers.some(r=>rectsOverlap(test,r,2))){cand.x=nx;cand.y=ly;break}
  }
 }
 if(bg){x.fillStyle=bg;x.beginPath();x.roundRect?x.roundRect(cand.x,cand.y,cand.w,cand.h,5):x.rect(cand.x,cand.y,cand.w,cand.h);x.fill()}
 x.fillStyle=color;x.textAlign='center';x.textBaseline='middle';
 x.fillText(text,cand.x+cand.w/2,cand.y+cand.h/2+0.5);
 x.restore();
 const rec={text,x:cand.x,y:cand.y,w:cand.w,h:cand.h,fontSize:fs};
 labels.push(rec);
 return rec;
}
function drawGraphStrip(x,B,C,o){
 const sm=B.w<460,pad={l:sm?42:50,r:14,t:24,b:24};
 const gx=B.x+pad.l,gy=B.y+pad.t,gw=Math.max(40,B.w-pad.l-pad.r),gh=Math.max(40,B.h-pad.t-pad.b);
 x.save();
 x.fillStyle=alpha2(C.ink,.045);x.strokeStyle=alpha2(C.line||'#94a3b8',.85);x.lineWidth=1.2;
 x.beginPath();x.roundRect?x.roundRect(B.x,B.y,B.w,B.h,10):x.rect(B.x,B.y,B.w,B.h);x.fill();x.stroke();
 let [y0,y1]=o.yr;if(y1-y0<1e-6){y0-=1;y1+=1}
 const X=t=>gx+t/o.tr*gw,Y=v=>gy+gh-(v-y0)/(y1-y0)*gh;
 x.strokeStyle=alpha2(C.muted,.22);x.lineWidth=1;
 for(let t=0;t<=o.tr+1e-9;t+=o.tstep){x.beginPath();x.moveTo(X(t),gy);x.lineTo(X(t),gy+gh);x.stroke()}
 if(y0<0&&y1>0){x.strokeStyle=alpha2(C.ink,.55);x.beginPath();x.moveTo(gx,Y(0));x.lineTo(gx+gw,Y(0));x.stroke()}
 x.strokeStyle=alpha2(C.ink,.75);x.lineWidth=1.5;x.beginPath();x.moveTo(gx,gy);x.lineTo(gx,gy+gh);x.lineTo(gx+gw,gy+gh);x.stroke();
 o.lines.forEach(L=>{
  x.strokeStyle=L.c;x.lineWidth=3;x.setLineDash(L.dash||[]);
  x.beginPath();L.pts.forEach(([t,v],i)=>i?x.lineTo(X(t),Y(v)):x.moveTo(X(t),Y(v)));x.stroke();x.setLineDash([]);
  const p=L.pts[L.pts.length-1];if(p&&!L.nodot){x.fillStyle=L.c;x.beginPath();x.arc(X(p[0]),Y(p[1]),5,0,6.3);x.fill()}
 });
 const fs=14;
 x.font=`700 ${fs}px ${o.arf?uiFont:monoFont}`;x.fillStyle=C.ink;x.textAlign='left';x.textBaseline='top';
 x.fillText(o.title,B.x+10,B.y+5);
 x.font=`600 ${fs}px ${monoFont}`;x.fillStyle=C.muted;x.textAlign='right';x.textBaseline='middle';
 x.fillText(sf2(y1),gx-6,gy+6);x.fillText(sf2(y0),gx-6,gy+gh-2);
 x.textAlign='center';x.textBaseline='top';
 const txStep=o.tr>4?Math.max(1,o.tstep*2):o.tstep*(sm?2:1);
 for(let t=0;t<=o.tr+1e-9;t+=txStep)x.fillText(+t.toFixed(1)+'',X(t),gy+gh+4);
 x.textAlign='right';x.textBaseline='top';x.fillStyle=C.muted;x.fillText('t (s)',gx+gw,B.y+5);
 if(o.note){x.font=`700 ${fs}px ${monoFont}`;x.fillStyle=C.brass||C.ink;x.textAlign='right';x.textBaseline='bottom';x.fillText(o.note,gx+gw-4,gy+gh-4)}
 x.restore();
}

function label3(TH,text,col,h){const c=document.createElement('canvas');c.width=256;c.height=96;const m=new TH.Sprite(new TH.SpriteMaterial({map:new TH.CanvasTexture(c),transparent:true,depthWrite:false}));m.userData.cv=c;m.scale.set(h*2.67,h,1);relabel(m,text,col);return m}
function relabel(m,text,col,bg){if(m.userData.txt===text+col+bg)return;m.userData.txt=text+col+bg;const c=m.userData.cv,x=c.getContext('2d');x.clearRect(0,0,256,96);
 if(bg){x.fillStyle=bg;x.beginPath();x.roundRect?x.roundRect(4,8,248,80,14):x.rect(4,8,248,80);x.fill()}x.font='700 '+(text.length>7?44:56)+'px "IBM Plex Mono",monospace';x.fillStyle=col;x.textAlign='center';x.textBaseline='middle';x.fillText(text,128,50);m.material.map.needsUpdate=true}
function person(TH,col,down){const g=new TH.Group(),sk=new TH.MeshStandardMaterial({color:0xc69c6d}),cl=new TH.MeshStandardMaterial({color:col,roughness:.6}),dk=new TH.MeshStandardMaterial({color:0x2b3238});
 [-.1,.1].forEach(z=>{const l=new TH.Mesh(new TH.BoxGeometry(.14,.8,.14),dk);l.position.set(0,.4,z);g.add(l)});
 const b=new TH.Mesh(new TH.BoxGeometry(.3,.66,.42),cl);b.position.y=1.13;g.add(b);const h=new TH.Mesh(new TH.SphereGeometry(.15,16,12),sk);h.position.y=1.63;g.add(h);
 [-.17,.17].forEach(z=>{const a=new TH.Mesh(down?new TH.BoxGeometry(.1,.56,.1):new TH.BoxGeometry(.56,.1,.1),cl);if(down)a.position.set(0,1.05,z*1.55);else a.position.set(.28,1.0,z);g.add(a)});g.userData.cl=cl;return g}
function lights(TH,sc){sc.add(new TH.HemisphereLight(0xffffff,0x667766,.8));const dl=new TH.DirectionalLight(0xffffff,.6);dl.position.set(20,50,30);sc.add(dl)}
function setArrow(TH,A,x,y,z,dx,dy,L){if(L<=.02){A.visible=false;return}A.visible=true;A.position.set(x,y,z);A.setDirection(new TH.Vector3(dx,dy,0));const head=Math.min(.35,L*.4);A.setLength(L,head,Math.min(.25,L*.3));
 // A solid shaft stays visible from the back of the classroom.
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
 mesh.scale.set(r,len+r*.8,r);
}

/* ---------- Portrait full-screen camera helper ---------- */
function isPortraitFull(specId){
 const el=document.getElementById('p-'+specId);
 if(!el||!el.classList.contains('sk-expanded'))return false;
 const sc=el.querySelector('.scene');
 return !!sc&&sc.clientHeight>sc.clientWidth*1.05;
}
function fitCam(specId,pos,look,portScale){
 if(!isPortraitFull(specId))return {pos,look};
 const k=portScale||1.55;
 return {pos:[look[0]+(pos[0]-look[0])*k,look[1]+(pos[1]-look[1])*k,look[2]+(pos[2]-look[2])*k],look};
}

/* ======================= PUSH PHYSICS (exact from main) ======================= */
function segment(t,x,v,P){return {t,x,v,a:(P.fa+P.fb)/P.m,until:P.toff>=TP?Infinity:t+P.toff}}
function pm(t,P,S){
 const parts=S.segments;
 let i=parts.length-1;while(i>0&&parts[i].t>t)i--;
 const g=parts[i],dt=Math.max(0,t-g.t),drive=Math.min(dt,Math.max(0,g.until-g.t));
 const v=g.v+g.a*drive;
 const x=g.x+g.v*drive+.5*g.a*drive*drive+v*(dt-drive);
 const hit=Math.abs(x)>=XP,on=!hit&&t<g.until;
 return {x:Math.max(-XP,Math.min(XP,x)),v:hit?0:v,a:on?g.a:0,on,hit}
}
function pushF(t,P,S){return pm(t,P,S).on?[P.fa,P.fb]:[0,0]}
const PU={
 init(P){return {t:0,done:false,segments:[segment(0,0,0,P)]}},
 onParam(id,v,S,P){
  if(id==='pairs')return;
  if(id==='m'){Object.assign(S,PU.init(P));return}
  const m=pm(S.t,P,S),last=S.segments[S.segments.length-1];
  if(last.t===S.t)S.segments.pop();
  S.segments.push(segment(S.t,m.x,m.v,P));if(!m.hit)S.done=false
 },
 step(dt,P,S,snd){if(S.done)return;const was=pm(S.t,P,S).on;S.t+=dt;const m=pm(S.t,P,S);if(was&&!m.on&&snd)snd.blip(520,.05,.03);if(m.hit||(!m.v&&!m.a))S.done=true},
 badge(S,P,L){const A=ar(L),m=pm(S.t,P,S);if(m.hit)return A?'وصلت العربة إلى نهاية المسار':'The cart reached the end of the track';
  if(m.a===0&&Math.abs(m.v)<.000001)return A?'متزنة: Fnet = 0، والعربة ساكنة':'Balanced: Fnet = 0, the cart stays at rest';
  if((!m.on||P.fa+P.fb===0)&&Math.abs(m.v)>.01)return (A?'القوى متزنة: Fnet = 0، والسرعة ثابتة ':'Balanced: Fnet = 0, v stays ')+n1(m.v)+' m/s';return S.done?(A?'اكتملت التجربة':'Trial complete'):(A?'محصلة القوى على العربة':'Net force on cart')+' = '+fN(Math.abs(P.fa+P.fb))+(P.fa+P.fb<0?' ←':' →')}
};

const GP={};
function makePushThree(specId,tapCb){
 return {
  fov:m=>m==='ride'?70:45,
  tap:tapCb,
  build(TH,sc,S,C){
   lights(TH,sc);
   GP.floor=new TH.Mesh(new TH.PlaneGeometry(XP*2+80,60),new TH.MeshStandardMaterial({color:0xd8dcd6,roughness:1}));GP.floor.rotation.x=-Math.PI/2;GP.floor.position.y=-.02;sc.add(GP.floor);
   const lane=new TH.Mesh(new TH.PlaneGeometry(XP*2+10,1.6),new TH.MeshStandardMaterial({color:0xb7c0c4,roughness:.8}));lane.rotation.x=-Math.PI/2;lane.position.y=-.01;sc.add(lane);
   const tick=new TH.InstancedMesh(new TH.BoxGeometry(.05,.02,1.6),new TH.MeshBasicMaterial({color:0x7d878c}),Math.floor(2*XP)+1),m4=new TH.Matrix4();let k=0;for(let v=-XP;v<=XP;v+=1){m4.makeTranslation(v,0,0);tick.setMatrixAt(k++,m4)}sc.add(tick);
   for(let v=-XP;v<=XP;v+=5){const big=v%10===0,post=new TH.Mesh(new TH.BoxGeometry(.08,big?.9:.45,.08),new TH.MeshStandardMaterial({color:v===0?0xb8913a:0x8a949a}));post.position.set(v,big?.45:.22,-1.3);sc.add(post);
    if(big){const s=label3(TH,v+' m',C.dark?'#ffffff':'#13232b',.55);s.position.set(v,1.25,-1.3);sc.add(s)}}
   [-XP-.3,XP+.3].forEach(v=>{const w=new TH.Mesh(new TH.BoxGeometry(.3,1,2),new TH.MeshStandardMaterial({color:0x8a5a2b}));w.position.set(v,.5,0);sc.add(w)});
   const cart=new TH.Group();cart.userData.part='cart';
   GP.body=new TH.Mesh(new TH.BoxGeometry(1.6,.6,1.0),new TH.MeshStandardMaterial({color:0x0a6a88,roughness:.45}));GP.body.position.y=.6;cart.add(GP.body);
   const wg=new TH.CylinderGeometry(.2,.2,.12,16),wm=new TH.MeshStandardMaterial({color:0x222222});GP.wheels=[];[[-.55,.45],[.55,.45],[-.55,-.45],[.55,-.45]].forEach(([a,b])=>{const w=new TH.Mesh(wg,wm);w.rotation.x=Math.PI/2;w.position.set(a,.2,b);cart.add(w);GP.wheels.push(w)});
   GP.mass=label3(TH,'50 kg','#13232b',.4);GP.mass.position.set(0,1.15,0);cart.add(GP.mass);GP.cart=cart;sc.add(cart);
   {const body=GP.body,wheels=GP.wheels.slice();ModelKit.mount(TH,'push-cart',()=>GP.body===body&&!!body.parent,parts=>{
    // Sculta cart: the bin keeps the lab's own material, so its colour and highlight stay the same. Each spinning wheel gets a copy of the model wheel.
    parts.bin.traverse(m=>{if(m.isMesh)m.material=body.material});body.geometry.dispose();body.geometry=new TH.BufferGeometry();
    ['bin','rim','chassis','bumpers'].forEach(n=>parts[n]&&cart.add(parts[n]));
    wheels.forEach(w=>{w.geometry=new TH.BufferGeometry();['wheel','hub','spokes'].forEach(n=>parts[n]&&w.add(parts[n].clone(true)))})})}
   GP.pa=person(TH,0x2f6fd0);GP.pb=person(TH,0xb8913a);sc.add(GP.pa);sc.add(GP.pb);
   const ar3=c=>{const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,c,.3,.2);sc.add(a);return a};
   GP.fa=ar3(0x2f6fd0);GP.fb=ar3(0xb8913a);GP.net=ar3(0xd9534f);GP.ra=ar3(0xc2185b);GP.rb=ar3(0xc2185b);
   const mkH=()=>{const m=new TH.Mesh(new TH.CylinderGeometry(1,1,1,10),mkHitMat(TH));sc.add(m);return m};
   GP.hfa=mkH();GP.hfb=mkH();GP.hnet=mkH();GP.hra=mkH();GP.hrb=mkH();
   GP.hcart=new TH.Mesh(new TH.BoxGeometry(1.7,.95,1.15),mkHitMat(TH));GP.hcart.position.y=.52;GP.hcart.userData.part='cart';cart.add(GP.hcart);
  },
  update(TH,S,P,C,hi,cm){
   const m=pm(S.t,P,S),T=S.segments[S.segments.length-1].until,rel=pm(Math.min(S.t,T),P,S).x,[fa,fb]=pushF(S.t,P,S),cx=m.x;
   GP.cart.position.x=cx;GP.cart.visible=cm!=='ride';GP.hcart.userData.part=GP.cart.visible?'cart':null;
   GP.wheels.forEach(w=>w.rotation.y=-cx/.2);GP.body.material.color.set(hi==='cart'?(C.brass||'#B8913A'):'#0A6A88');relabel(GP.mass,(+P.m.toFixed(1))+' kg',C.dark?'#ffffff':'#13232b');
   GP.floor.material.color.set(C.dark?'#3a4146':'#d8dcd6');
   const px=m.on?cx:rel,both=P.fa>0&&P.fb>0;
   GP.pa.visible=P.fa>0;GP.pa.position.set(px-.8-.56,0,both?-.45:0);tagPart(GP.pa,GP.pa.visible?'pushA':null);
   GP.pb.visible=P.fb!==0;if(P.fb>0){GP.pb.position.set(px-.8-.56,0,P.fa>0?.45:0);GP.pb.rotation.y=0}else{GP.pb.position.set(px+.8+.56,0,0);GP.pb.rotation.y=Math.PI}
   tagPart(GP.pb,GP.pb.visible?'pushB':null);
   [GP.pa,GP.pb].forEach(p=>p.userData.cl.emissive&&p.userData.cl.emissive.setHex(hi==='people'?0x333300:0));
   const len=F=>Math.min(3.6,1.4*Math.abs(F)/(P.m<10?10:100));
   if(fa>0){const L=len(fa),z=both?-.45:0;setArrow(TH,GP.fa,cx-.8-L,.75,z,1,0,L);setHitSeg(TH,GP.hfa,cx-.8-L,.75,z,cx-.8,.75,z,.24,'pushA')}else{GP.fa.visible=false;setHitSeg(TH,GP.hfa,0,0,0,0,0,0,.1,null)}
   if(fb>0){const L=len(fb),z=P.fa>0?.45:0;setArrow(TH,GP.fb,cx-.8-L,.75,z,1,0,L);setHitSeg(TH,GP.hfb,cx-.8-L,.75,z,cx-.8,.75,z,.24,'pushB')}
   else if(fb<0){const L=len(fb);setArrow(TH,GP.fb,cx+.8+L,.75,0,-1,0,L);setHitSeg(TH,GP.hfb,cx+.8+L,.75,0,cx+.8,.75,0,.24,'pushB')}
   else{GP.fb.visible=false;setHitSeg(TH,GP.hfb,0,0,0,0,0,0,.1,null)}
   const fn=fa+fb;if(fn!==0&&cm!=='ride'){const L=len(fn),dx=Math.sign(fn);setArrow(TH,GP.net,cx,1.45,0,dx,0,L);setHitSeg(TH,GP.hnet,cx,1.45,0,cx+dx*L,1.45,0,.24,'net')}else{GP.net.visible=false;setHitSeg(TH,GP.hnet,0,0,0,0,0,0,.1,null)}
   const sh=P.pairs;
   if(sh&&fa>0){const L=len(fa),z=both?-.45:0,x0=px-.8-.56+.2;setArrow(TH,GP.ra,x0,1.45,z,-1,0,L);setHitSeg(TH,GP.hra,x0,1.45,z,x0-L,1.45,z,.22,'pairs')}else{GP.ra.visible=false;setHitSeg(TH,GP.hra,0,0,0,0,0,0,.1,null)}
   if(sh&&fb>0){const L=len(fb),z=P.fa>0?.45:0,x0=px-.8-.56+.2;setArrow(TH,GP.rb,x0,1.45,z,-1,0,L);setHitSeg(TH,GP.hrb,x0,1.45,z,x0-L,1.45,z,.22,'pairs')}
   else if(sh&&fb<0){const L=len(fb),x0=px+.8+.56-.2;setArrow(TH,GP.rb,x0,1.45,0,1,0,L);setHitSeg(TH,GP.hrb,x0,1.45,0,x0+L,1.45,0,.22,'pairs')}
   else{GP.rb.visible=false;setHitSeg(TH,GP.hrb,0,0,0,0,0,0,.1,null)}
  },
  observer(S,P){const x=pm(S.t,P,S).x;return fitCam(specId,[x+1.5,5.5,11],[x+1.5,.6,0],1.5)},
  zoom(S,P){const x=pm(S.t,P,S).x;return fitCam(specId,[x-1.6,2.6,6.4],[x-.3,.8,0],1.4)},
  ride(S,P){const m=pm(S.t,P,S),d=m.v<-.01?-1:1;return {pos:[m.x-.2*d,1.45,0],look:[m.x+12*d,.6,0]}}
 };
}

/* ======================= ELEVATOR PHYSICS (exact from main) ======================= */
function lY0(P){const a=P.acc,v=P.v0,f=t=>v*t+.5*a*t*t,ts=[0,TL];if(a!==0){const tv=-v/a;if(tv>0&&tv<TL)ts.push(tv)}const vals=ts.map(f),lo=Math.min(...vals),hi=Math.max(...vals);let y0=4-lo;if(y0+hi>HB-6)y0=HB-6-hi;return Math.max(.5,y0)}
function lm(t,P){const y0=lY0(P);return {y:Math.max(0,y0+P.v0*t+.5*P.acc*t*t),v:P.v0+P.acc*t,a:P.acc}}
const free=P=>P.acc<=-9.79, FNof=P=>free(P)?0:Math.max(0,P.m*(G+P.acc));
const LI={
 init(P){return {t:0,done:false}},
 onParam(id,v,S,P){S.t=0;S.done=false},
 step(dt,P,S,snd){if(S.done)return;S.t=Math.min(TL,S.t+dt);if(S.t>=TL){S.done=true;if(snd)snd.blip(300,.06,.03)}},
 badge(S,P,L){const A=ar(L);if(free(P))return A?'انعدام الوزن: الميزان يقرأ 0 N':'Weightless: the scale reads 0 N';if(P.acc>0)return A?'الميزان يقرأ أكثر من وزنك':'The scale reads more than your weight';if(P.acc<0)return A?'الميزان يقرأ أقل من وزنك':'The scale reads less than your weight';return A?'الميزان يقرأ وزنك الحقيقي':'The scale reads your real weight'}
};

const GL={};
function makeLiftThree(specId,tapCb){
 return {
  fov:m=>m==='ride'?75:45,
  tap:tapCb,
  build(TH,sc,S,C){
   lights(TH,sc);GL.ground=new TH.Mesh(new TH.CircleGeometry(60,40),new TH.MeshStandardMaterial({color:0x9cbf86,roughness:1}));GL.ground.rotation.x=-Math.PI/2;sc.add(GL.ground);
   const pm_=new TH.MeshStandardMaterial({color:0x8a949a});[[-1.6,-1.6],[1.6,-1.6],[-1.6,1.6],[1.6,1.6]].forEach(([a,b])=>{const p=new TH.Mesh(new TH.BoxGeometry(.16,HB,.16),pm_);p.position.set(a,HB/2,b);sc.add(p)});
   const beam=new TH.InstancedMesh(new TH.BoxGeometry(3.2,.08,.1),new TH.MeshStandardMaterial({color:0xaab3b8}),(HB/4+1)*4),m4=new TH.Matrix4(),q=new TH.Quaternion(),s1=new TH.Vector3(1,1,1);let k=0;
   for(let f=0;f<=HB;f+=4){[[0,-1.6,0],[0,1.6,0],[-1.6,0,1],[1.6,0,1]].forEach(([a,b,r])=>{q.setFromAxisAngle(new TH.Vector3(0,1,0),r?Math.PI/2:0);m4.compose(new TH.Vector3(a,f,b),q,s1);beam.setMatrixAt(k++,m4)});
    if(f%8===0){const s=label3(TH,f+' m',C.dark?'#ffffff':'#13232b',.5);s.position.set(-2.2,f+.35,1.6);sc.add(s)}}sc.add(beam);
   const cab=new TH.Group(),wm=new TH.MeshStandardMaterial({color:0xdfe5e8,roughness:.7}),gm=new TH.MeshStandardMaterial({color:0x9fd3e6,transparent:true,opacity:.22,side:TH.DoubleSide});
   const fl=new TH.Mesh(new TH.BoxGeometry(2.6,.1,2.6),wm);fl.userData.part='elevator';cab.add(fl);
   const ce=fl.clone();ce.position.y=2.6;ce.userData.part='elevator';cab.add(ce);
   const bk=new TH.Mesh(new TH.BoxGeometry(2.6,2.6,.06),wm);bk.position.set(0,1.3,-1.27);bk.userData.part='elevator';cab.add(bk);
   // Glass side walls stay untagged so rays pass straight through to student, scale, FN and Fg.
   [-1.27,1.27].forEach(x0=>{const w=new TH.Mesh(new TH.BoxGeometry(.06,2.6,2.6),gm);w.position.set(x0,1.3,0);cab.add(w)});
   GL.scale=new TH.Mesh(new TH.BoxGeometry(.55,.08,.42),new TH.MeshStandardMaterial({color:0x13232b}));GL.scale.position.set(0,.09,0);GL.scale.userData.part='scale';cab.add(GL.scale);
   GL.hscale=new TH.Mesh(new TH.BoxGeometry(.9,.32,.6),mkHitMat(TH));GL.hscale.position.set(0,.18,.18);GL.hscale.userData.part='scale';cab.add(GL.hscale);
   GL.st=person(TH,0x0a6a88,true);GL.st.rotation.y=-Math.PI/2;GL.st.position.set(0,.13,0);tagPart(GL.st,'student');cab.add(GL.st);
   GL.disp=label3(TH,'490 N','#ffffff',.5);GL.disp.position.set(-.82,2.25,-1.1);cab.add(GL.disp);GL.cab=cab;sc.add(cab);
   GL.cable=new TH.Mesh(new TH.CylinderGeometry(.03,.03,1,6),new TH.MeshStandardMaterial({color:0x333333}));sc.add(GL.cable);
   const ar3=c=>{const a=new TH.ArrowHelper(new TH.Vector3(0,1,0),new TH.Vector3(),1,c,.3,.2);sc.add(a);return a};
   GL.fn=ar3(0x1e8a55);GL.fg=ar3(0xd9534f);GL.acc=ar3(0x2f6fd0);
   const mkH=()=>{const m=new TH.Mesh(new TH.CylinderGeometry(1,1,1,10),mkHitMat(TH));sc.add(m);return m};
   GL.hfn=mkH();GL.hfg=mkH();GL.hacc=mkH();
  },
  update(TH,S,P,C,hi,cm){
   const m=lm(S.t,P),y=m.y,W=P.m*G,FN=FNof(P);GL.cab.position.y=y;GL.ground.material.color.set(C.dark?'#3c4a3a':'#a9c495');
   GL.cable.visible=!free(P);const top=HB+.5,len=Math.max(.1,top-(y+2.65));GL.cable.scale.y=len;GL.cable.position.set(0,y+2.65+len/2,0);
   GL.st.userData.cl.color.set(hi==='student'?(C.brass||'#B8913A'):'#0A6A88');GL.scale.material.color.set(hi==='scale'?(C.brass||'#B8913A'):'#13232b');
   relabel(GL.disp,fN(FN),'#ffffff',hi==='scale'?'#B8913A':'#13232b');
   const fnL=1.2*FN/W;setArrow(TH,GL.fn,.55,y+.15,.35,0,1,fnL);setHitSeg(TH,GL.hfn,.55,y+.15,.35,.55,y+.15+fnL,.35,.22,fnL>.02?'normal':null);
   setArrow(TH,GL.fg,-.55,y+1.2,.35,0,-1,1.2);setHitSeg(TH,GL.hfg,-.55,y+1.2,.35,-.55,y,.35,.22,'weight');
   if(P.acc){const aL=.3+Math.abs(P.acc)*.12,dy=Math.sign(P.acc);setArrow(TH,GL.acc,1.9,y+1.3,.6,0,dy,aL);setHitSeg(TH,GL.hacc,1.9,y+1.3,.6,1.9,y+1.3+dy*aL,.6,.26,'elevator')}
   else{GL.acc.visible=false;setHitSeg(TH,GL.hacc,0,0,0,0,0,0,.1,null)}
  },
  observer(S,P){const y=lm(S.t,P).y;return fitCam(specId,[7,y+3.2,13],[0,y+1.3,0],1.45)},
  zoom(S,P){const y=lm(S.t,P).y;return fitCam(specId,[2.3,y+1.7,3.6],[.2,y+1.0,0],1.35)},
  ride(S,P){const y=lm(S.t,P).y;return {pos:[1.05,y+1.75,1.05],look:[-.35,y+1.05,-.5]}}
 };
}

/* ======================= FALLING AND DRAG PHYSICS (exact from main) ======================= */
const SETS=[{n:['Brass 100.0 g','Brass 300.0 g'],a:['نحاس 100.0 g','نحاس 300.0 g'],m:[.1,.3],vt:[76,131],kind:'brass'},
 {n:['1 coffee filter','4 coffee filters'],a:['مرشّح قهوة واحد','4 مرشّحات قهوة'],m:[.001,.004],vt:[1.0,2.0],kind:'filter'}];
const lnch=u=>u>20?u-Math.LN2:Math.log(Math.cosh(u));
function fo(t,P,i){const S_=SETS[P.set],vt=S_.vt[i];let d,v;if(P.air){d=vt*vt/G*lnch(G*t/vt);v=vt*Math.tanh(G*t/vt)}else{d=.5*G*t*t;v=G*t}return {d,v}}
function landT(P,i){const vt=SETS[P.set].vt[i];if(!P.air)return Math.sqrt(2*P.h0/G);const u=P.h0*G/(vt*vt);return vt/G*(u>20?u+Math.LN2:Math.acosh(Math.exp(u)))}
function fEnd(P){return Math.max(landT(P,0),landT(P,1))}
function fobj(t,P,i){const tl=landT(P,i),land=t>=tl,q=fo(Math.min(t,tl),P,i),S_=SETS[P.set],m=S_.m[i],Fg=m*G,vt=S_.vt[i],v=land?0:q.v;
 return {y:Math.max(0,P.h0-q.d),v,land,Fg,Fd:P.air&&!land?Fg*(v/vt)*(v/vt):0,a:land?0:(P.air?G*(1-(v/vt)*(v/vt)):G)}}
const FA={
 init(P){return {t:0,done:false}},
 onParam(id,v,S,P){S.t=0;S.done=false},
 step(dt,P,S,snd){if(S.done)return;const te=fEnd(P),was=[0,1].map(i=>fobj(S.t,P,i).land);S.t=Math.min(te,S.t+dt*P.slow);if(S.t>=te-1e-9){S.t=te;S.done=true}
  if(snd)[0,1].forEach(i=>{if(fobj(S.t,P,i).land&&!was[i])snd.blip(160+i*70,.07,.04)})},
 badge(S,P,L){const A=ar(L);if(S.t===0)return A?'ممسوكان: قوة اليد = الوزن':'Held still: hand force = weight';const o=[0,1].map(i=>fobj(S.t,P,i));
  if(o[0].land&&o[1].land){const d=Math.abs(landT(P,0)-landT(P,1));return d<.01?(A?'وصلا معًا':'They land together'):(A?'وصلا بفارق ':'Landed ')+d.toFixed(2)+(A?' s':' s apart')}
  if(P.air&&SETS[P.set].kind==='filter'&&!o[0].land&&o[0].v>.97*SETS[P.set].vt[0])return A?'السرعة الحدية: مقاومة الهواء = الوزن':'Terminal velocity: drag = weight';return ''}
};

const GF={};
function makeFallThree(specId,tapCb){
 return {
  fov:m=>m==='ride'?70:40,
  tap:tapCb,
  build(TH,sc,S,C){
   lights(TH,sc);GF.ground=new TH.Mesh(new TH.CircleGeometry(30,40),new TH.MeshStandardMaterial({color:0xcfd5d2,roughness:1}));GF.ground.rotation.x=-Math.PI/2;sc.add(GF.ground);
   const brass=new TH.MeshStandardMaterial({color:0xc9a04a,metalness:.7,roughness:.3}),paper=new TH.MeshStandardMaterial({color:0xf3efe6,roughness:.95,side:TH.DoubleSide});
   GF.b=[new TH.Mesh(new TH.CylinderGeometry(.07,.07,.1,24),brass),new TH.Mesh(new TH.CylinderGeometry(.07,.07,.3,24),brass)];
   GF.f=[new TH.Mesh(new TH.CylinderGeometry(.22,.11,.1,24,1,true),paper),new TH.Mesh(new TH.CylinderGeometry(.22,.11,.15,24,1,true),paper.clone())];GF.f[1].material.color.set(0xe2dccd);
   [...GF.b,...GF.f].forEach(m=>sc.add(m));
   GF.tube=new TH.Mesh(new TH.CylinderGeometry(1.05,1.05,1,40,1,true),new TH.MeshStandardMaterial({color:0x9fd3e6,transparent:true,opacity:.14,side:TH.DoubleSide,depthWrite:false}));sc.add(GF.tube);
   const ar3=c=>{const a=new TH.ArrowHelper(new TH.Vector3(0,-1,0),new TH.Vector3(),1,c,.15,.1);sc.add(a);return a};
   GF.wg=[ar3(0xd9534f),ar3(0xd9534f)];GF.up=[ar3(0x1e8a55),ar3(0x1e8a55)];
   const mkH=()=>{const m=new TH.Mesh(new TH.CylinderGeometry(1,1,1,10),mkHitMat(TH));sc.add(m);return m};
   GF.hobj=[new TH.Mesh(new TH.BoxGeometry(.26,.40,.28),mkHitMat(TH)),new TH.Mesh(new TH.BoxGeometry(.26,.44,.28),mkHitMat(TH))];
   GF.hobj.forEach(m=>sc.add(m));
   GF.hwg=[mkH(),mkH()];GF.hup=[mkH(),mkH()];
   GF.pole=null;GF.poleH=-1;
  },
  update(TH,S,P,C,hi,cm){
   const sc=GF.ground.parent,H=Math.max(1,Math.ceil(P.h0+.3));GF.ground.material.color.set(C.dark?'#3a4146':'#cfd5d2');
   if(GF.poleH!==H){if(GF.pole)sc.remove(GF.pole);const g=new TH.Group(),p=new TH.Mesh(new TH.BoxGeometry(.05,H,.05),new TH.MeshStandardMaterial({color:0xffffff}));p.position.y=H/2;g.add(p);
    const mi=H<=3?.1:.5,lb=H<=3?.5:1;for(let v=0;v<=H+1e-9;v=+(v+mi).toFixed(2)){const big=Math.abs(v/lb-Math.round(v/lb))<1e-6,tk=new TH.Mesh(new TH.BoxGeometry(big?.22:.1,.012,.012),new TH.MeshStandardMaterial({color:big?0xb8913a:0x444444}));tk.position.set(big?.11:.05,v,0);g.add(tk);
     if(big){const s=label3(TH,v+' m',C.dark?'#ffffff':'#13232b',Math.max(.16,H/14));s.position.set(-.35,v,0);g.add(s)}}g.position.set(-1.0,0,0);sc.add(g);GF.pole=g;GF.poleH=H}
   GF.tube.visible=!P.air;GF.tube.scale.y=H+.3;GF.tube.position.y=(H+.3)/2;
   const kind=SETS[P.set].kind,objs=kind==='brass'?GF.b:GF.f;
   GF.b.forEach((m,i)=>{m.visible=kind==='brass';m.userData.part=m.visible?(i?'objB':'objA'):null});
   GF.f.forEach((m,i)=>{m.visible=kind==='filter';m.userData.part=m.visible?(i?'objB':'objA'):null});
   [0,1].forEach(i=>{
    const q=fobj(S.t,P,i),m=objs[i],hh=m.geometry.parameters.height/2,x0=i?.45:-.45;
    m.position.set(x0,q.y+hh,0);if(i===1&&cm==='ride'){m.visible=false;m.userData.part=null}
    GF.hobj[i].position.set(x0,q.y+hh,0);GF.hobj[i].userData.part=m.visible?(i?'objB':'objA'):null;GF.hobj[i].visible=m.visible;
    if(m.material.emissive)m.material.emissive.setHex(hi===(i?'objB':'objA')?0x553300:0);
    const perN=.5/Math.max(fobj(0,P,0).Fg,fobj(0,P,1).Fg),wgLen=q.land?0:q.Fg*perN; // same scale for A and B
    setArrow(TH,GF.wg[i],x0+.26,q.y+hh,0,0,-1,wgLen);
    setHitSeg(TH,GF.hwg[i],x0+.26,q.y+hh,0,x0+.26,q.y+hh-wgLen,0,.11,wgLen>.02?'weight':null);
    const up=S.t===0?q.Fg:q.Fd,upLen=q.land?0:up*perN;
    setArrow(TH,GF.up[i],x0-.26,q.y+hh,0,0,1,upLen);
    setHitSeg(TH,GF.hup[i],x0-.26,q.y+hh,0,x0-.26,q.y+hh+upLen,0,.11,upLen>.02?'drag':null);
    GF.up[i].setColor(new TH.Color(S.t===0?0xb8913a:0x1e8a55));
   });
  },
  observer(S,P){const H=Math.max(1,P.h0);return fitCam(specId,[H*.45+1.4,H*.6+.5,H*1.6+2.6],[0,H*.5,0],1.4)},
  zoom(S,P){const y=fobj(S.t,P,0).y;return fitCam(specId,[.9,y+.45,1.7],[0,y+.05,0],1.3)},
  ride(S,P){const y=fobj(S.t,P,1).y;return {pos:[.75,y+.18,.35],look:[-1.0,y+.05,0]}}
 };
}

/* ======================= BIG FLAT 2D DRAWINGS ======================= */
function drawPush2D(x,V,C,S,P,L,is2d){
 const A=ar(L),sm=V.w<520;
 const graphH=sm?Math.max(114,Math.round(V.h*.35)):Math.min(168,Math.max(118,Math.round(V.h*.30)));
 const mainH=V.h-graphH-8;
 const bg=C.surface||(isDark()?'#111e24':'#f6f8f9');
 x.clearRect(0,0,V.w,V.h);
 x.fillStyle=bg;x.fillRect(0,0,V.w,V.h);

 const m=pm(S.t,P,S),[fa,fb]=pushF(S.t,P,S),fn=fa+fb,W=P.m*G;
 const ca=C.a||'#2F6FD0',cb=C.brass||'#B8913A',cOk=C.ok||'#1E8A55',cHot=C.hot||'#D9534F',cPair='#c2185b';
 const full=Array.from({length:41},(_,i)=>pm(Math.max(TP,S.t)*i/40,P,S).x);
 let xMin=Math.min(...full,0),xMax=Math.max(...full,0);if(xMax-xMin<16){const c=(xMin+xMax)/2;xMin=c-8;xMax=c+8}xMin-=2;xMax+=2;

 // Big cart (>=22% of board width on laptop, >=28% on phone)
 const cartW=Math.round(foClamp(V.w*(sm?.30:.24),sm?100:136,220));
 const low=mainH<170;   // a phone held sideways: the metre numbers give way to the force labels
 const cartH=Math.round(foClamp(mainH*.30,low?34:52,88));
 const trackY=Math.round(mainH*.68);
 const wheelR=Math.round(foClamp(cartH*.18,9,14));
 const trackPad=Math.round(Math.max(66,cartW*.65));
 const gapX=Math.max(84,V.w*(sm?.235:.16)); // free space kept on each side of the cart for the push arrows
 const side=low&&V.w>600,padL=side?cartW/2+230:trackPad,padR=side?cartW/2+gapX:trackPad;   // low: the whole track starts clear of the 2D/3D switch
 const X=v=>padL+(v-xMin)/(xMax-xMin)*Math.max(40,V.w-padL-padR);
 const cx=foClamp(X(m.x),side?padL:cartW/2+gapX,V.w-cartW/2-gapX);
 const cy=trackY-wheelR-cartH/2;

 // Track floor & meter ticks (keep clear of Fg arrow column)
 x.fillStyle=alpha2(C.ink,.12);x.fillRect(10,trackY,V.w-20,10);
 x.strokeStyle=alpha2(C.ink,.28);x.lineWidth=1.5;x.beginPath();x.moveTo(10,trackY);x.lineTo(V.w-10,trackY);x.stroke();
 x.font=`600 14px ${monoFont}`;x.fillStyle=C.muted;x.textAlign='center';x.textBaseline='top';
 const st=Math.pow(10,Math.floor(Math.log10((xMax-xMin)/4))),step=(xMax-xMin)/st>16?st*5:(xMax-xMin)/st>8?st*2:st;
 let lastTx=-999;const tickRects=[];
 for(let v=Math.ceil(xMin/step)*step;v<=xMax;v+=step){
  const px=X(v);if(px<26||px>V.w-26||px-lastTx<58||Math.abs(px-cx)<30)continue;lastTx=px;
  x.beginPath();x.moveTo(px,trackY);x.lineTo(px,trackY+7);x.stroke();
  const txt=v.toFixed(0)+' m',tw=x.measureText(txt).width+6;
  if(!low)x.fillText(txt,px,trackY+12);
  tickRects.push({x:px-tw/2,y:trackY+12,w:tw,h:16,txt,px});
 }

 // Time/mass caption strip (on narrow phones, put t inside the graph header so FN has room)
 x.font=`700 14px ${monoFont}`;x.fillStyle=C.muted;x.textAlign='left';x.textBaseline='top';
 const labels=[],cartRect={x:cx-cartW/2,y:cy-cartH/2,w:cartW,h:cartH+wheelR*2};
 const avoid=low?[cartRect]:[cartRect,...tickRects];
 if(!sm)placeLbl(x,`m = ${(+P.m.toFixed(1))} kg · t = ${S.t.toFixed(1)} s`,low||is2d?10:200,16,'left',C.muted,14,V,4,mainH-4,labels,avoid);

 // Cart body + wheels
 x.save();
 x.fillStyle=alpha2(C.accent||'#0A6A88',.24);x.strokeStyle=C.accent||'#0A6A88';x.lineWidth=3;
 x.beginPath();x.roundRect?x.roundRect(cx-cartW/2,cy-cartH/2,cartW,cartH,10):x.rect(cx-cartW/2,cy-cartH/2,cartW,cartH);x.fill();x.stroke();
 x.fillStyle=C.ink;x.font=`700 16px ${monoFont}`;x.textAlign='center';x.textBaseline='middle';
 x.font=`700 ${sm?(P.m>=100?12:14):16}px ${monoFont}`;x.fillText((+P.m.toFixed(1))+' kg',cx-cartW*.26,cy);
 [[-cartW*.3],[cartW*.3]].forEach(([dx])=>{
  x.fillStyle=C.ink;x.beginPath();x.arc(cx+dx,trackY-wheelR,wheelR,0,6.3);x.fill();
  x.fillStyle=bg;x.beginPath();x.arc(cx+dx,trackY-wheelR,wheelR*.42,0,6.3);x.fill();
 });
 x.restore();

 // ONE force scale for every arrow in this drawing: twice the force = twice the length.
 // It uses the pushes set by the student, so arrows do not change size while the cart moves.
 const roomV=Math.min(150,cy-8,mainH-8-cy),roomH=gapX-32,roomNet=cartW/2+gapX-16;
 const maxP=Math.max(Math.abs(P.fa),Math.abs(P.fb)),sumP=Math.abs(P.fa+P.fb);
 const fs=Math.min(roomV/W,maxP?roomH/maxP:1e9,sumP?roomNet/sumP:1e9),fLen=f=>Math.abs(f)*fs;
 const bgPill=alpha2(bg,.92),up=fLen(W),nDir=fn<0?-1:1;
 // Weight Fg and normal force FN start at the middle of the cart. On a level track they are equal.
 const fgY0=cy,fgY1=cy+up,fnY0=cy,fnY1=cy-up;
 arrow(x,cx,fgY0,cx,fgY1,cHot,3.5);
 arrow(x,cx,fnY0,cx,fnY1,cOk,3.5);
 x.fillStyle=C.ink;x.beginPath();x.arc(cx,cy,4,0,6.3);x.fill();
 avoid.push({x:cx-5,y:fnY1,w:10,h:up*2});
 const fgLbl=placeLbl(x,'Fg '+fN(W),low?cx-nDir*12:cx+12,Math.max(fgY1-4,trackY+20),low&&nDir>0?'right':'left',cHot,14,V,trackY+2,mainH-2,labels,avoid,bgPill);
 placeLbl(x,'FN '+fN(W),cx-nDir*12,Math.min(fnY1+(sm?4:8),cy-cartH/2-14),nDir>0?'right':'left',cOk,14,V,2,cy-cartH/2,labels,avoid,bgPill);

 // Push A arrow (blue, acts right)
 const aY=fb>0?cy-cartH*.22:cy;
 const aTipX=cx-cartW/2-6;
 const lblY=sm?(fb<=0&&!P.pairs?22:-22):-24; // on a phone the push labels go under the arrows, clear of FN
 const aLen=fa>0?fLen(fa):24;
 const aTailX=aTipX-aLen;
 if(fa>0){
  arrow(x,aTailX,aY,aTipX,aY,ca,4);
  placeLbl(x,'A '+fN(fa),aTipX,aY+lblY,'right',ca,14,V,4,mainH-4,labels,avoid,bgPill);
 }else{
  x.save();x.setLineDash([5,4]);x.strokeStyle=alpha2(ca,.55);x.lineWidth=2;x.beginPath();x.moveTo(aTailX,aY);x.lineTo(aTipX,aY);x.stroke();x.restore();
 }

 // Push B arrow (gold, acts right if >0, left if <0)
 let bHandleX=0; // tail of arrow B
 let bY=fb>0?cy+cartH*.22:cy;
 let bTipX=fb<0?cx+cartW/2+6:cx-cartW/2-6;
 if(fb>0){
  bHandleX=bTipX-fLen(fb);
  arrow(x,bHandleX,bY,bTipX,bY,cb,4);
  placeLbl(x,'B '+fN(fb),bTipX,bY+(sm?22:24),'right',cb,14,V,4,mainH-4,labels,avoid,bgPill);
 }else if(fb<0){
  bHandleX=bTipX+fLen(fb);
  arrow(x,bHandleX,bY,bTipX,bY,cb,4);
  placeLbl(x,'B '+fN(-fb),bTipX,bY+lblY,'left',cb,14,V,4,mainH-4,labels,avoid,bgPill);
 }else{
  bHandleX=cx+cartW/2+30;
  x.save();x.setLineDash([5,4]);x.strokeStyle=alpha2(cb,.55);x.lineWidth=2;x.beginPath();x.moveTo(bHandleX,bY);x.lineTo(cx+cartW/2+6,bY);x.stroke();x.restore();
 }

 // Net force arrow Fnet above cart
 let netRect={x:cx,y:cy-cartH/2-18,w:44,h:44,hide:fn===0};
 if(fn!==0){
  const nl=fLen(fn),ny=cy-cartH/2-(low?11:sm?13:22),dir=nDir,nx0=cx+dir*10,nx1=nx0+dir*nl;
  arrow(x,nx0,ny,nx1,ny,cHot,4);
  placeLbl(x,'Fnet '+fN(Math.abs(fn))+(dir>0?' →':' ←'),low?nx1+dir*8:nx0,low?ny:ny-19,dir>0?'left':'right',cHot,14,V,2,mainH-4,labels,avoid,bgPill);
  netRect={x:(cx+nx1)/2,y:ny,w:Math.max(52,Math.abs(nx1-cx)+16),h:44};
 }
 if(low){x.save();x.font=`600 14px ${monoFont}`;x.fillStyle=C.muted;x.textAlign='center';x.textBaseline='top';tickRects.forEach(r=>{if(!labels.some(q=>rectsOverlap(q,r,2)))x.fillText(r.txt,r.px,trackY+12)});x.restore()}

 // Third-law reaction pairs (pink, pointing opposite on the people)
 let pairsRect={x:cx,y:10,w:44,h:44,hide:!P.pairs};
 if(P.pairs){
  const pyA=aY+(sm?12:16),pxA=aTipX;
  if(fa>0){arrow(x,pxA,pyA,pxA-aLen,pyA,cPair,3)}
  if(fb){const pyB=bY+(sm?12:16),pxB=bTipX;arrow(x,pxB,pyB,pxB+(fb>0?-1:1)*fLen(fb),pyB,cPair,3)}
  const prLbl=placeLbl(x,A?'أزواج رد الفعل':'3rd-law pairs',cx-cartW/2-6,cy+cartH/2+(sm?22:30),'right',cPair,14,V,4,mainH-4,labels,avoid,bgPill);
  pairsRect={x:prLbl.x+prLbl.w/2,y:prLbl.y+prLbl.h/2,w:Math.max(56,prLbl.w),h:44};
 }

 // Bottom v–t graph strip
 const duration=Math.max(TP,Math.ceil(S.t)),N=80,cur=[],fullV=[];
 for(let i=0;i<=N;i++){const t=S.t*i/N;cur.push([t,pm(t,P,S).v]);fullV.push(pm(duration*i/N,P,S).v)}
 const gRect={x:8,y:mainH+4,w:V.w-16,h:graphH};
 drawGraphStrip(x,gRect,C,{
  title:A?(sm?`v–t · t=${S.t.toFixed(1)}s`:'v–t (m/s)'):(sm?`v (m/s) · t=${S.t.toFixed(1)}s`:'Velocity v (m/s)'),arf:A,tr:duration,
  tstep:Math.max(1,Math.ceil(duration/5)),yr:range(fullV,true),
  lines:[{c:cOk,pts:cur}],
  note:'a = '+n1(m.a)+' m/s²'
 });

 foGeo[is2d?'push':'push3d']={
  w:V.w,h:V.h,mainRect:{x:0,y:0,w:V.w,h:mainH},graphRect:gRect,
  cartRect,labels,
  cx,cy,cartW,aTipX,bTipX,scale:fs
 };
 if(is2d&&foBoards.push){
  foBoards.push.place({
   pushA:{x:aTailX-13,y:aY,val:P.fa,text:fN(P.fa)},
   pushB:{x:bHandleX+(fb>0?-13:13),y:bY,val:P.fb,text:fN(P.fb)},
   cart:{x:cx,y:cy,w:Math.max(60,cartW),h:Math.max(52,cartH)},
   normal:{x:cx,y:Math.max(22,fnY1+14),w:44,h:44},
   weight:{x:fgLbl.x+fgLbl.w/2-8,y:Math.min(mainH-22,fgLbl.y+fgLbl.h/2),w:fgLbl.w+22,h:44},
   net:netRect,
   pairs:pairsRect,
   graph:{x:gRect.x+gRect.w/2,y:gRect.y+gRect.h/2,w:gRect.w,h:gRect.h}
  },L);
 }
}

function drawLift2D(x,V,C,S,P,L,is2d){
 const A=ar(L),sm=V.w<520;
 const graphH=sm?Math.max(114,Math.round(V.h*.35)):Math.min(168,Math.max(118,Math.round(V.h*.30)));
 const mainH=V.h-graphH-8;
 const bg=C.surface||(isDark()?'#111e24':'#f6f8f9');
 x.clearRect(0,0,V.w,V.h);
 x.fillStyle=bg;x.fillRect(0,0,V.w,V.h);

 const m=lm(S.t,P),W=P.m*G,FN=FNof(P),cOk=C.ok||'#1E8A55',cHot=C.hot||'#D9534F',cA=C.a||'#2F6FD0';
 const labels=[],bgPill=alpha2(bg,.92);

 // Big elevator cab (>=45% of main drawing height)
 const cabH=Math.round(foClamp(mainH*.60,96,210));
 const cabW=Math.round(foClamp(V.w*(sm?.38:.24),108,185));
 const cx=Math.round(V.w*(sm?.47:.48));
 const shaftTop=18,shaftBot=mainH-16;
 const frac=foClamp(m.y/HB,0,1);
 const cabBot=shaftBot-frac*(shaftBot-shaftTop-cabH);
 const cabTop=cabBot-cabH;
 const cabRect={x:cx-cabW/2,y:cabTop,w:cabW,h:cabH};

 // Shaft + height marks
 const shLeft=cx-cabW/2-12,shRight=cx+cabW/2+12;
 x.strokeStyle=alpha2(C.ink,.25);x.lineWidth=2;x.strokeRect(shLeft,shaftTop,shRight-shLeft,shaftBot-shaftTop);
 x.strokeStyle=C.ink;x.lineWidth=2.5;x.beginPath();x.moveTo(cx,shaftTop);x.lineTo(cx,cabTop);x.stroke();
 x.font=`600 14px ${monoFont}`;x.fillStyle=C.muted;x.textAlign='right';x.textBaseline='middle';
 const yTicks=mainH>200?[0,32,64]:[0,64];
 const tickRects=[];
 yTicks.forEach(v=>{
  const py=shaftBot-(v/HB)*(shaftBot-shaftTop);
  const txt=v+' m',tw=x.measureText(txt).width+6;
  x.fillText(txt,shLeft-6,py);
  tickRects.push({x:shLeft-6-tw,y:py-9,w:tw,h:18});
 });
 const avoid=[cabRect,...tickRects];

 // Cab
 x.fillStyle=alpha2(C.accent||'#0A6A88',.22);x.strokeStyle=C.accent||'#0A6A88';x.lineWidth=3;
 x.beginPath();x.roundRect?x.roundRect(cabRect.x,cabRect.y,cabRect.w,cabRect.h,10):x.rect(cabRect.x,cabRect.y,cabRect.w,cabRect.h);x.fill();x.stroke();

 // Scale inside cab bottom
 const scW=Math.round(cabW*.72),scH=16,scY=cabBot-scH-4;
 x.fillStyle=C.ink;x.beginPath();x.roundRect?x.roundRect(cx-scW/2,scY,scW,scH,4):x.rect(cx-scW/2,scY,scW,scH);x.fill();
 x.fillStyle=C.ink;x.font=`700 14px ${monoFont}`;x.textAlign='center';x.textBaseline='middle';
 x.fillText(fN(FN),cx,scY-14);

 // Student silhouette on the scale
 const stBase=scY-24,stH=Math.max(30,cabH*.42);
 const headR=Math.max(8,Math.min(13,stH*.2));
 x.fillStyle=C.accent||'#0A6A88';
 x.beginPath();x.arc(cx,cabTop+Math.max(headR+10,cabH*.24),headR,0,6.3);x.fill();
 const torsoTop=cabTop+Math.max(headR+10,cabH*.24)+headR+3;
 const torsoH=Math.max(16,stBase-torsoTop);
 x.beginPath();x.roundRect?x.roundRect(cx-headR*.95,torsoTop,headR*1.9,torsoH,6):x.rect(cx-headR*.95,torsoTop,headR*1.9,torsoH);x.fill();

 // Force arrows (one scale)
 const maxF=Math.max(W,FN,10);
 const maxAL=Math.max(36,Math.min(72,mainH*.32));
 const fLen=f=>Math.max(0,f)/maxF*maxAL;
 const midY=(cabTop+cabBot)/2;

 // Normal force FN (up, left of cab)
 const fnX=shLeft-6,fnY0=midY+maxAL*.45,fnY1=fnY0-fLen(FN);
 if(FN>0)arrow(x,fnX,fnY0,fnX,fnY1,cOk,4);
 placeLbl(x,'FN '+fN(FN),fnX-8,Math.min(fnY1,fnY0-24),'right',cOk,14,V,4,mainH-4,labels,avoid,bgPill);

 // Weight Fg (down, right of cab inner side)
 const fgX=shRight+8,fgY0=midY-maxAL*.45,fgY1=fgY0+fLen(W);
 arrow(x,fgX,fgY0,fgX,fgY1,cHot,4);
 placeLbl(x,'Fg '+fN(W),fgX+10,sm&&P.acc<0?fgY0-4:fgY1-2,'left',cHot,14,V,4,mainH-4,labels,avoid,bgPill);

 // Acceleration arrow a (draggable handle at tip!)
 const aX=Math.min(V.w-32,shRight+Math.max(90,sm?72:116));
 const aZeroY=midY;
 const aScale=Math.max(3.5,Math.min(7.5,(mainH*.36)/9.8));
 const aTipY=foClamp(aZeroY-P.acc*aScale,28,mainH-28);
 if(Math.abs(P.acc)>.05)arrow(x,aX,aZeroY,aX,aTipY,cA,4);
 else{x.save();x.strokeStyle=alpha2(cA,.5);x.lineWidth=2;x.beginPath();x.moveTo(aX-10,aZeroY);x.lineTo(aX+10,aZeroY);x.stroke();x.restore()}
 placeLbl(x,'a '+n1(P.acc)+' m/s²',aX,aTipY+(P.acc>=0?-24:24),'center',cA,14,V,4,mainH-4,labels,avoid,bgPill);

 // Top-left quick info (stays clear of 64 m shaft tick)
 placeLbl(x,sm?`y=${n1(m.y)}m`:`y = ${n1(m.y)} m · t = ${S.t.toFixed(1)} s`,sm?V.w-10:is2d?10:200,14,sm?'right':'left',C.muted,14,V,4,mainH-4,labels,avoid);

 // Bottom FN–t graph strip
 const cur=[[0,FN],[S.t,FN]],mx=Math.max(W,FN,1)*1.25;
 const gRect={x:8,y:mainH+4,w:V.w-16,h:graphH};
 drawGraphStrip(x,gRect,C,{
  title:A?'FN (N) قراءة الميزان':'Scale reading FN (N)',arf:A,tr:TL,tstep:.5,yr:[0,mx],
  lines:[{c:cHot,dash:[6,4],nodot:true,pts:[[0,W],[TL,W]]},{c:cOk,pts:cur}],
  note:'mg = '+fN(W)
 });

 foGeo[is2d?'lift':'lift3d']={
  w:V.w,h:V.h,mainRect:{x:0,y:0,w:V.w,h:mainH},graphRect:gRect,
  cabRect,labels,aZeroY,aScale
 };
 if(is2d&&foBoards.lift){
  foBoards.lift.place({
   elevator:{x:aX,y:aTipY,val:P.acc,text:n1(P.acc)+' m/s²'},
   student:{x:cx,y:torsoTop+torsoH/2,w:Math.max(46,headR*2.8),h:Math.max(48,torsoH+headR*2)},
   scale:{x:cx,y:scY-4,w:Math.max(60,scW),h:44},
   normal:{x:fnX,y:(fnY0+fnY1)/2,w:46,h:Math.max(46,Math.abs(fnY0-fnY1))},
   weight:{x:fgX,y:(fgY0+fgY1)/2,w:46,h:Math.max(46,Math.abs(fgY1-fgY0))},
   graph:{x:gRect.x+gRect.w/2,y:gRect.y+gRect.h/2,w:gRect.w,h:gRect.h}
  },L);
 }
}

function drawFall2D(x,V,C,S,P,L,is2d){
 const A=ar(L),sm=V.w<520;
 const graphH=sm?Math.max(114,Math.round(V.h*.35)):Math.min(168,Math.max(118,Math.round(V.h*.30)));
 const mainH=V.h-graphH-8;
 const bg=C.surface||(isDark()?'#111e24':'#f6f8f9');
 x.clearRect(0,0,V.w,V.h);
 x.fillStyle=bg;x.fillRect(0,0,V.w,V.h);

 const o=[0,1].map(i=>fobj(S.t,P,i)),nm=A?SETS[P.set].a:SETS[P.set].n;
 const cA=C.a||'#2F6FD0',cB=C.brass||'#B8913A',cOk=C.ok||'#1E8A55',cHot=C.hot||'#D9534F';
 const labels=[],bgPill=alpha2(bg,.92);

 const H=P.h0*1.12+.15,top=sm?26:34,bot=mainH-(sm?24:34),sc=(bot-top)/H,Y=v=>bot-v*sc;
 const poleX=Math.round(V.w*(sm?.18:.24));
 const x0=Math.round(V.w*(sm?.43:.44)),x1=Math.round(V.w*(sm?.74:.68));
 const objW=Math.round(foClamp(V.w*.11,34,58)),objH=i=>Math.round(foClamp((i?mainH*.24:mainH*.18),30,52));

 // Vacuum tube background when no air
 if(!P.air){
  x.save();x.fillStyle=alpha2('#7dd3fc',.14);x.strokeStyle=alpha2(C.accent||'#0A6A88',.32);x.lineWidth=2;
  const tx=x0-objW-22,tw=(x1-x0)+objW*2+44;
  x.beginPath();x.roundRect?x.roundRect(tx,top-6,tw,bot-top+6,14):x.rect(tx,top-6,tw,bot-top+6);x.fill();x.stroke();
  x.restore();
 }

 // Ground + measuring pole
 x.fillStyle=alpha2(C.ink,.12);x.fillRect(10,bot,V.w-20,10);
 x.strokeStyle=C.muted;x.lineWidth=2;x.beginPath();x.moveTo(poleX,top);x.lineTo(poleX,bot);x.stroke();
 x.font=`600 14px ${monoFont}`;x.fillStyle=C.muted;x.textAlign='right';x.textBaseline='middle';
 const st=H>6?2:H>2.5?1:.5;let nth=1;while(nth<8&&Math.abs(Y(0)-Y(st))*nth<17)nth*=2;   // a low screen: fewer numbers
 for(let v=0,q=0;v<=H+1e-9;v+=st,q++){
  const py=Y(v);if(py<14||py>bot+2)continue;
  x.beginPath();x.moveTo(poleX-7,py);x.lineTo(poleX,py);x.stroke();
  if(q%nth===0)x.fillText((+v.toFixed(1))+' m',poleX-10,py);
 }

 // Objects A & B with honest weight/drag/hand arrows
 const objsRects=[],busy=[],pxs=[x0,x1],arrowLen=foClamp(mainH*.24,40,72)/Math.max(o[0].Fg,o[1].Fg); // px per newton, the same for A and B
 const isBrass=SETS[P.set].kind==='brass';
 [0,1].forEach(i=>{
  const q=o[i],px=pxs[i],h=objH(i),py=Y(q.y),rect={x:px-objW/2,y:Math.min(py-h,bot-h),w:objW,h};
  objsRects.push(rect);busy.push(rect);
  x.save();
  x.fillStyle=i?alpha2(cB,.88):alpha2(isBrass?'#d4a644':cA,.88);
  x.strokeStyle=C.ink;x.lineWidth=2;
  if(isBrass){
   x.beginPath();x.roundRect?x.roundRect(rect.x,rect.y,rect.w,rect.h,6):x.rect(rect.x,rect.y,rect.w,rect.h);x.fill();x.stroke();
  }else{
   x.beginPath();x.moveTo(rect.x,rect.y);x.lineTo(rect.x+rect.w,rect.y);x.lineTo(rect.x+rect.w*.78,rect.y+rect.h);x.lineTo(rect.x+rect.w*.22,rect.y+rect.h);x.closePath();x.fill();x.stroke();
  }
  x.fillStyle='#ffffff';x.font=`700 14px ${monoFont}`;x.textAlign='center';x.textBaseline='middle';
  x.fillText(i?'B':'A',px,rect.y+rect.h/2);
  x.restore();
  // Weight Fg (down)
  const midY=rect.y+rect.h/2,wgX=px+objW/2+10,upX=px-objW/2-10;
  if(!q.land)arrow(x,wgX,midY,wgX,midY+q.Fg*arrowLen,cHot,3.5);
  // Drag / hand force (up)
  const held=S.t===0,upF=held?q.Fg:q.Fd,upCol=held?cB:cOk;
  if(!q.land)arrow(x,upX,midY,upX,midY-upF*arrowLen,upCol,3.5);
  if(!q.land)busy.push({x:upX-6,y:midY-upF*arrowLen,w:12,h:upF*arrowLen},{x:wgX-6,y:midY,w:12,h:q.Fg*arrowLen});
  placeLbl(x,(i?'B: ':'A: ')+fN(q.Fg),px,Math.max(16,rect.y-16),'center',i?cB:cA,14,V,4,mainH-4,labels,busy,bgPill);
 });
 if(!sm)placeLbl(x,P.air?(A?'في الهواء':'In air'):(A?'فراغ: بلا هواء':'Vacuum: no air'),V.w-12,16,'right',P.air?cOk:cA,14,V,4,mainH-4,labels,busy,bgPill);

 // Bottom v–t graph strip
 const te=Math.max(fEnd(P),.3),tr=niceT(te),N=80,ser=[[],[]],fullV=[0];
 for(let i=0;i<=N;i++){const t=S.t*i/N;[0,1].forEach(j=>ser[j].push([t,fobj(t,P,j).v]))}
 for(let i=0;i<=40;i++)[0,1].forEach(j=>fullV.push(fobj(te*i/40,P,j).v));
 const gRect={x:8,y:mainH+4,w:V.w-16,h:graphH};
 drawGraphStrip(x,gRect,C,{
  title:(A?'v (m/s) السرعة':'Speed v (m/s)')+(sm?' · '+(P.air?(A?'في الهواء':'in air'):(A?'فراغ':'vacuum')):''),arf:A,tr,tstep:tr/5,yr:range(fullV,true),
  lines:[{c:cA,pts:ser[0]},{c:cB,dash:[6,4],pts:ser[1]}],
  note:P.air&&SETS[P.set].kind==='filter'?'vt ≈ '+SETS[P.set].vt[0].toFixed(1)+' / '+SETS[P.set].vt[1].toFixed(1)+' m/s':'g = 9.8 m/s²'
 });

 foGeo[is2d?'fall':'fall3d']={
  w:V.w,h:V.h,mainRect:{x:0,y:0,w:V.w,h:mainH},graphRect:gRect,
  objsRects,labels,top,bot,sc,H
 };
 if(is2d&&foBoards.fall){
  const objB=objsRects[1];
  foBoards.fall.place({
   objA:{x:objsRects[0].x+objW/2,y:objsRects[0].y+objsRects[0].h/2,w:Math.max(46,objW+8),h:Math.max(46,objsRects[0].h+8)},
   objB:{x:objB.x+objW/2,y:objB.y+objB.h/2,w:Math.max(46,objW+8),h:Math.max(46,objB.h+8)},
   weight:{x:x0+objW/2+12,y:Math.min(mainH-16,objsRects[0].y+objsRects[0].h+12),w:44,h:44},
   drag:{x:x0-objW/2-12,y:Math.max(24,objsRects[0].y),w:44,h:44},
   graph:{x:gRect.x+gRect.w/2,y:gRect.y+gRect.h/2,w:gRect.w,h:gRect.h}
  },L);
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
 let b=play.querySelector('.fo-below');
 if(!b){
  b=document.createElement('div');b.className='fo-below';
  b.innerHTML='<p class="fo-note"></p><p class="fo-key"></p>';
  const trp=play.querySelector('.transport');
  if(trp)play.insertBefore(b,trp);else play.appendChild(b);
 }
 b.setAttribute('dir',ar(L)?'rtl':'ltr');
 b.querySelector('.fo-note').textContent=noteTxt;
 b.querySelector('.fo-key').innerHTML=keyHtml;
}

function ensureCalmPanel(host,baseId,L,kit,cfg){
 const panel=host.querySelector('.panel');if(!panel)return;
 const grps=panel.querySelectorAll('section.group');
 const ctlGrp=grps[panel.querySelector('.sk-nav')?1:0];
 if(!ctlGrp)return;
 let tip=ctlGrp.querySelector('.fo-tip');
 if(!tip){
  tip=document.createElement('p');tip.className='fo-tip';
  const acts=document.createElement('div');acts.className='fo-acts';
  const more=document.createElement('details');more.className='fo-more';
  more.innerHTML='<summary class="fo-more-sum"></summary><div class="fo-more-body"></div>';
  const body=more.querySelector('.fo-more-body');
  Array.from(ctlGrp.querySelectorAll('.field')).forEach(f=>body.appendChild(f));
  const pre=document.createElement('div');pre.className='fo-presets';body.appendChild(pre);
  const calc=document.createElement('div');calc.className='fo-calc';
  calc.innerHTML='<p class="fo-calc-h"></p><p class="fo-calc-lines"></p>';
  body.appendChild(calc);
  const h=ctlGrp.querySelector('h2,h3');
  if(h&&h.nextSibling){ctlGrp.insertBefore(tip,h.nextSibling);ctlGrp.insertBefore(acts,tip.nextSibling);ctlGrp.insertBefore(more,acts.nextSibling)}
  else ctlGrp.append(tip,acts,more);
 }
 const A=ar(L);
 tip.textContent=A?cfg.tipAr:cfg.tipEn;
 const acts=ctlGrp.querySelector('.fo-acts');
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
 const more=ctlGrp.querySelector('.fo-more');
 more.querySelector('.fo-more-sum').textContent=A?'إعدادات إضافية وحسابات':'More settings';
 const pre=more.querySelector('.fo-presets');
 if(pre.dataset.lang!==L){
  pre.dataset.lang=L;pre.innerHTML='';
  (cfg.presets||[]).forEach(p=>{
   const el=document.createElement('button');el.type='button';el.className='btn';
   el.textContent=A?p.ar:p.en;el.onclick=p.onClick;pre.appendChild(el);
  });
 }
 more.querySelector('.fo-calc-h').textContent=A?'طريقة الحساب':'How to calculate';
 more.querySelector('.fo-calc-lines').textContent=cfg.calc;
}

function makeCardCtrl(host,getCardData,onChanged){
 const play=host.querySelector('.play')||host,scene=play.querySelector('.scene');
 let card=play.querySelector('.fo-card');
 if(!card){card=document.createElement('div');card.className='fo-card tr';card.hidden=true;card.setAttribute('role','dialog');card.setAttribute('aria-modal','false');scene.appendChild(card)}
 const ctrl={openId:null,pt:null,lang:foLang,el:card,
  place(){
   if(!ctrl.openId)return;
   const narrow=(scene.clientWidth||window.innerWidth)<560;
   card.classList.remove('tr','tl','br','bl','dock');
   if(narrow){
    if(card.parentNode!==play){const below=play.querySelector('.fo-below');if(below)play.insertBefore(card,below);else play.appendChild(card)}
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
   const top=document.createElement('div');top.className='fo-card-top';
   const h=document.createElement('h3');h.className='fo-card-t';h.textContent=d.title;
   const x=document.createElement('button');x.type='button';x.className='fo-card-x';x.textContent='×';
   x.setAttribute('aria-label',A?'إغلاق':'Close');x.onclick=e=>{e.stopPropagation();ctrl.close()};
   top.append(h,x);card.appendChild(top);
   const p=document.createElement('p');p.className='fo-card-d';p.textContent=d.desc;card.appendChild(p);
   if(d.rows)d.rows.forEach(r=>{
    const rowEl=document.createElement('div');rowEl.className='fo-card-row';
    const v=document.createElement('span');v.className='fo-card-v';v.textContent=r.val;
    const bs=document.createElement('div');bs.className='fo-card-btns';
    if(r.minus){const bm=document.createElement('button');bm.type='button';bm.className='fo-card-b';bm.textContent='−';bm.setAttribute('aria-label',(A?'إنقاص ':'Decrease ')+d.title);bm.onclick=e=>{e.stopPropagation();r.minus();ctrl.render(false);if(onChanged)onChanged()};bs.appendChild(bm)}
    if(r.plus){const bp=document.createElement('button');bp.type='button';bp.className='fo-card-b';bp.textContent='+';bp.setAttribute('aria-label',(A?'زيادة ':'Increase ')+d.title);bp.onclick=e=>{e.stopPropagation();r.plus();ctrl.render(false);if(onChanged)onChanged()};bs.appendChild(bp)}
    if(r.choices)r.choices.forEach(ch=>{const bc=document.createElement('button');bc.type='button';bc.className='fo-card-b txt';bc.textContent=ch.label;if(ch.active)bc.setAttribute('aria-pressed','true');bc.onclick=e=>{e.stopPropagation();ch.onClick();ctrl.render(false);if(onChanged)onChanged()};bs.appendChild(bc)});
    rowEl.append(v,bs);card.appendChild(rowEl);
   });
   if(d.readonly){const ro=document.createElement('div');ro.className='fo-card-ro';ro.textContent=d.readonly;card.appendChild(ro)}
   ctrl.place();
   if(focusFirst){const first=card.querySelector('.fo-card-b')||card.querySelector('.fo-card-x');if(first)first.focus()}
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
 let ov=view.querySelector('.fo-ov');if(!ov){ov=document.createElement('div');ov.className='fo-ov';view.appendChild(ov)}
 const els={};
 parts.forEach(pt=>{
  const b=document.createElement('button');b.type='button';b.className=pt.drag?'fo-handle':'fo-hit';b.dataset.part=pt.id;
  if(pt.drag){b.setAttribute('role','slider');b.setAttribute('aria-valuemin',String(pt.min));b.setAttribute('aria-valuemax',String(pt.max))}
  else b.setAttribute('role','button');
  let down=null,moved=false;
  b.addEventListener('pointerdown',e=>{e.stopPropagation();down={x:e.clientX,y:e.clientY,d0:pt.start?pt.start():null};moved=false;if(b.setPointerCapture)try{b.setPointerCapture(e.pointerId)}catch(_){}});
  b.addEventListener('pointermove',e=>{
   if(!down)return;if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>=5)moved=true;
   if(pt.drag&&moved){const rc=view.getBoundingClientRect(),k=SimKit.viewScale(view);pt.onDrag(down.d0,(e.clientX-down.x)/k,(e.clientY-down.y)/k,(e.clientX-rc.left)/k,(e.clientY-rc.top)/k);if(cardCtrl.openId===pt.id)cardCtrl.refresh()}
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
 view.addEventListener('pointerdown',e=>{if(e.target.closest('.fo-card,.fo-hit,.fo-handle'))return;vDown={x:e.clientX,y:e.clientY}});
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
 if(baseId==='push'){
  const m=pm(S.t,P,S),[fa,fb]=pushF(S.t,P,S),fn=fa+fb,W=P.m*G;
  if(partId==='cart')return {
   title:A?'العربة (الكتلة m)':'Cart (mass m)',
   desc:A?'النظام الذي ندرسه، كتلته m. عجلاته تدور بحرية، لذلك نهمل الاحتكاك.':'The system we study, mass m. Its wheels roll freely, so we ignore friction.',
   rows:[{val:isoAr(L,`${(+P.m.toFixed(1))} kg`),minus:()=>syncKnob(kit,'m',foClamp(+(P.m-2).toFixed(1),1,100)),plus:()=>syncKnob(kit,'m',foClamp(+(P.m+2).toFixed(1),1,100))}]
  };
  if(partId==='pushA')return {
   title:A?'الدفع A (إلى اليمين)':'Push A (to the right)',
   desc:A?'قوة تلامس يدفع بها الشخص الأزرق A العربة إلى اليمين.':'Contact force: the blue person A pushes the cart to the right.',
   rows:[{val:isoAr(L,fN(P.fa)),minus:()=>syncKnob(kit,'fa',foClamp(P.fa-10,0,300)),plus:()=>syncKnob(kit,'fa',foClamp(P.fa+10,0,300))}]
  };
  if(partId==='pushB')return {
   title:A?'الدفع B (+ يمين، − يسار)':'Push B (+ right, − left)',
   desc:A?'قوة تلامس يدفع بها الشخص الذهبي B العربة إلى اليمين أو اليسار.':'Contact force: the gold person B pushes the cart right or left.',
   rows:[{val:isoAr(L,P.fb===0?'0 N':fN(Math.abs(P.fb))+(P.fb>0?' →':' ←')),minus:()=>syncKnob(kit,'fb',foClamp(P.fb-10,-300,300)),plus:()=>syncKnob(kit,'fb',foClamp(P.fb+10,-300,300))}]
  };
  if(partId==='net')return {
   title:A?'القوة المحصلة Fnet':'Net force Fnet',
   desc:A?'مجموع القوى الأفقية على العربة. Fnet تحدد التسارع a = Fnet ÷ m.':'Sum of the horizontal forces on the cart. Fnet sets a = Fnet ÷ m.',
   readonly:isoAr(L,`Fnet = ${fN(Math.abs(fn))}${fn>0?' →':fn<0?' ←':''}\na = ${n1(m.a)} m/s²`)
  };
  if(partId==='weight')return {
   title:A?'الوزن Fg':'Weight Fg',
   desc:A?'قوة الجاذبية إلى الأسفل: Fg = mg.':'Gravity pulling straight down: Fg = mg.',
   readonly:isoAr(L,`Fg = ${(+P.m.toFixed(1))} × 9.8 = ${fN(W)}`)
  };
  if(partId==='normal')return {
   title:A?'القوة العمودية FN':'Normal force FN',
   desc:A?'دفع المسار إلى الأعلى، يوازن الوزن على مسار أفقي.':'Support force from the track pushing up, balancing weight on a level track.',
   readonly:isoAr(L,`FN = ${fN(W)}`)
  };
  if(partId==='pairs')return {
   title:A?'أزواج القانون الثالث':'Third-law pairs',
   desc:A?'الأسهم الوردية: العربة تدفع كل شخص للخلف بقوة مساوية في المقدار ومعاكسة في الاتجاه.':'Pink arrows: the cart pushes back on each person with a force of the same size, in the opposite direction.',
   rows:[{val:P.pairs?(A?'ظاهرة':'Shown'):(A?'مخفية':'Hidden'),choices:[
    {label:A?'إظهار':'Show',active:P.pairs===1,onClick:()=>syncKnob(kit,'pairs',1)},
    {label:A?'إخفاء':'Hide',active:P.pairs===0,onClick:()=>syncKnob(kit,'pairs',0)}
   ]}]
  };
  if(partId==='graph')return {
   title:A?'منحنى السرعة والزمن v–t':'v–t graph',
   desc:A?'الميل = التسارع. الخط الأفقي = سرعة ثابتة، حتى لو كانت العربة تتحرك.':'Slope = acceleration. A flat line = constant velocity, even when the cart is moving.',
   readonly:isoAr(L,`v = ${n1(m.v)} m/s · a = ${n1(m.a)} m/s²`)
  };
  return null;
 }
 if(baseId==='lift'){
  const m=lm(S.t,P),W=P.m*G,FN=FNof(P);
  if(partId==='student')return {
   title:A?'أنت (الكتلة m)':'You (mass m)',
   desc:A?'تؤثر فيك قوتان: الجاذبية تشدك للأسفل (Fg = mg) والميزان يدفعك للأعلى (FN).':'Two forces act on you: gravity pulls down (Fg = mg) and the scale pushes up (FN).',
   rows:[{val:isoAr(L,`${P.m} kg`),minus:()=>syncKnob(kit,'m',foClamp(P.m-5,20,100)),plus:()=>syncKnob(kit,'m',foClamp(P.m+5,20,100))}]
  };
  if(partId==='scale')return {
   title:A?'الميزان (الوزن الظاهري FN)':'Scale (apparent weight FN)',
   desc:A?'يبيّن الميزان مقدار دفعه لك للأعلى، وهذا هو وزنك الظاهري FN.':'A scale shows how hard it pushes up on you. This is your apparent weight, FN.',
   readonly:isoAr(L,`FN = ${fN(FN)}\nmg = ${fN(W)}`)
  };
  if(partId==='elevator')return {
   title:A?'تسارع المصعد a':'Elevator acceleration a',
   desc:A?'FN − Fg = ma. إذا كان التسارع للأعلى تكون FN أكبر من Fg، وإذا كان للأسفل تكون أصغر.':'FN − Fg = ma. If a points up, FN is bigger than Fg. If a points down, FN is smaller.',
   rows:[{val:isoAr(L,P.acc<=-9.79?'−9.8 m/s²':n1(P.acc)+' m/s²'),minus:()=>syncKnob(kit,'acc',foClamp(+(P.acc-.6).toFixed(1),-9.8,5)),plus:()=>syncKnob(kit,'acc',foClamp(+(P.acc+.6).toFixed(1),-9.8,5))}]
  };
  if(partId==='normal')return {
   title:A?'قوة الميزان FN':'Normal force FN',
   desc:A?'القوة العمودية من الميزان للأعلى: FN = m(g + a).':'Upward normal force from the scale: FN = m(g + a).',
   readonly:isoAr(L,`FN = ${fN(FN)}`)
  };
  if(partId==='weight')return {
   title:A?'الوزن الحقيقي Fg':'Real weight Fg',
   desc:A?'الجاذبية لا تتوقف حتى في السقوط الحر: Fg = mg.':'Gravity does not stop even in free fall: Fg = mg.',
   readonly:isoAr(L,`Fg = ${fN(W)}`)
  };
  if(partId==='graph')return {
   title:A?'قراءة الميزان مع الزمن':'Scale reading graph',
   desc:A?'الخط المتصل: قراءة الميزان. الخط المتقطع: وزنك الحقيقي mg الذي لا يتغير.':'Solid line: what the scale reads. Dashed line: your real weight mg, which does not change.',
   readonly:isoAr(L,`FN = ${fN(FN)} · v = ${n1(m.v)} m/s`)
  };
  return null;
 }
 // fall
 const o=[0,1].map(i=>fobj(S.t,P,i)),nm=A?SETS[P.set].a:SETS[P.set].n;
 if(partId==='objA'||partId==='objB'){
  const idx=partId==='objB'?1:0,q=o[idx];
  return {
   title:nm[idx],
   desc:idx?(A?'الجسم الأثقل: 300.0 g من النحاس الأصفر أو أربعة مرشّحات قهوة معًا.':'The heavier object: 300.0 g of brass or four coffee filters stacked together.'):(A?'الجسم الأخف: 100.0 g من النحاس الأصفر أو مرشّح قهوة واحد.':'The lighter object: 100.0 g of brass or one coffee filter.'),
   rows:[{val:P.set?(A?'مرشّحات':'Filters'):(A?'نحاس':'Brass'),choices:[
    {label:A?'نحاس أصفر':'Brass',active:P.set===0,onClick:()=>syncKnob(kit,'set',0)},
    {label:A?'مرشّحات قهوة':'Filters',active:P.set===1,onClick:()=>syncKnob(kit,'set',1)}
   ]}],
   readonly:isoAr(L,`Fg = ${fN(q.Fg)} · v = ${q.v.toFixed(2)} m/s\ny = ${q.y.toFixed(2)} m · a = ${q.a.toFixed(1)} m/s²`)
  };
 }
 if(partId==='drag'&&S.t===0)return {
  title:A?'قوة اليد':'Hand force',
  desc:A?'تمسك اليد كل جسم ساكنًا. تدفعه إلى الأعلى بقوة تساوي وزنه.':'The hand holds each object still. It pushes up with a force equal to the weight.',
  readonly:isoAr(L,`A: ${fN(o[0].Fg)}\nB: ${fN(o[1].Fg)}`)
 };
 if(partId==='drag')return {
  title:A?'مقاومة الهواء Fd':'Air drag Fd',
  desc:A?'قوة من الهواء تعاكس حركة السقوط. عندما تساوي الوزن تبلغ السرعة الحدية.':'Force from air opposing the fall. When drag balances weight, speed stays steady (terminal velocity).',
  rows:[{val:P.air?(A?'يوجد هواء':'Air on'):(A?'فراغ':'Vacuum'),choices:[
   {label:A?'هواء':'Air',active:P.air===1,onClick:()=>syncKnob(kit,'air',1)},
   {label:A?'فراغ':'Vacuum',active:P.air===0,onClick:()=>syncKnob(kit,'air',0)}
  ]}],
  readonly:isoAr(L,`A: Fd = ${fN(o[0].Fd)} · B: Fd = ${fN(o[1].Fd)}`)
 };
 if(partId==='weight')return {
  title:A?'الوزن Fg':'Weight Fg',
  desc:A?'قوة الجاذبية إلى الأسفل: Fg = mg.':'Gravity pulling straight down: Fg = mg.',
  readonly:isoAr(L,`A: Fg = ${fN(o[0].Fg)}\nB: Fg = ${fN(o[1].Fg)}`)
 };
 if(partId==='graph')return {
  title:A?'منحنى السرعة والزمن v–t':'v–t graph',
  desc:A?'بلا هواء: خط مستقيم ميله 9.8 m/s². في الهواء: ينحني ثم يصبح أفقيًا عند السرعة الحدية.':'No air: a straight line, slope 9.8 m/s². In air: it bends and levels off at the terminal velocity.',
  readonly:isoAr(L,`A: ${o[0].v.toFixed(2)} m/s · B: ${o[1].v.toFixed(2)} m/s`)
 };
 return null;
}

function parts2dFor(baseId,kit){
 if(baseId==='push')return [
  {id:'pushA',en:'Push A (drag or tap)',ar:'الدفع A (اسحب أو اضغط)',drag:true,min:0,max:300,
   start:()=>({v:kit.P.fa,k:foClamp(1/foGeo.push.scale,.5,2.5)}),
   onDrag:(d0,dx)=>syncKnob(kit,'fa',foClamp(Math.round((d0.v-dx*d0.k)/5)*5,0,300)),
   onKey:d=>syncKnob(kit,'fa',foClamp(kit.P.fa+d*10,0,300))},
  {id:'pushB',en:'Push B (drag or tap)',ar:'الدفع B (اسحب أو اضغط)',drag:true,min:-300,max:300,
   start:()=>({v:kit.P.fb,k:foClamp(1/foGeo.push.scale,.5,2.5)}),
   onDrag:(d0,dx)=>syncKnob(kit,'fb',foClamp(Math.round((d0.v-dx*d0.k)/5)*5,-300,300)),
   onKey:d=>syncKnob(kit,'fb',foClamp(kit.P.fb+d*10,-300,300))},
  {id:'cart',en:'Cart (mass m)',ar:'العربة (الكتلة m)'},
  {id:'normal',en:'Normal force FN',ar:'القوة العمودية FN'},
  {id:'weight',en:'Weight Fg',ar:'الوزن Fg'},
  {id:'net',en:'Net force Fnet',ar:'القوة المحصلة Fnet'},
  {id:'pairs',en:'Third-law pairs',ar:'أزواج القانون الثالث'},
  {id:'graph',en:'Velocity-time graph',ar:'منحنى السرعة والزمن'}
 ];
 if(baseId==='lift')return [
  {id:'elevator',en:'Acceleration a (drag or tap)',ar:'التسارع a (اسحب أو اضغط)',drag:true,min:-9.8,max:5,
   start:()=>({v:kit.P.acc,k:1/foGeo.lift.aScale}),
   onDrag:(d0,dx,dy)=>syncKnob(kit,'acc',foClamp(+(Math.round((d0.v-dy*d0.k)*5)/5).toFixed(1),-9.8,5)),
   onKey:d=>syncKnob(kit,'acc',foClamp(+(kit.P.acc+d*.2).toFixed(1),-9.8,5))},
  {id:'student',en:'Student (mass m)',ar:'الطالب (الكتلة m)'},
  {id:'scale',en:'Scale (apparent weight)',ar:'الميزان (الوزن الظاهري)'},
  {id:'normal',en:'Normal force FN',ar:'القوة العمودية FN'},
  {id:'weight',en:'Real weight Fg',ar:'الوزن الحقيقي Fg'},
  {id:'graph',en:'Scale reading graph',ar:'منحنى قراءة الميزان'}
 ];
 return [
  {id:'objA',en:'Object A (lighter)',ar:'الجسم A (الأخف)'},
  {id:'objB',en:'Object B (heavier)',ar:'الجسم B (الأثقل)'},
  {id:'weight',en:'Weight Fg',ar:'الوزن Fg'},
  {id:'drag',en:'Air drag Fd',ar:'مقاومة الهواء Fd'},
  {id:'graph',en:'Speed-time graph',ar:'منحنى السرعة والزمن'}
 ];
}

/* ======================= PARAMS, BEATS & SPECS (verbatim from main) ======================= */
const UI_CAMS={
 push:{en:{ride:'Ride on the cart'},ar:{ride:'اركب العربة'}},
 lift:{en:{ride:'Ride in the elevator'},ar:{ride:'اركب المصعد'}},
 fall:{en:{ride:'Fall with it'},ar:{ride:'اسقط معه'}}
};
const ALT_TXT={
 push:{en:'Two people push a cart on a long track. A free-body diagram shows the pushes, weight and normal force, and a graph shows velocity against time.',ar:'شخصان يدفعان عربة على مسار طويل، مع مخطط الجسم الحر للقوى ومنحنى السرعة مع الزمن.'},
 lift:{en:'A student stands on a scale inside an elevator in a tall shaft. The scale reading, a free-body diagram and a graph show apparent weight.',ar:'طالب يقف على ميزان داخل مصعد، مع قراءة الميزان ومخطط الجسم الحر ومنحنى الوزن الظاهري.'},
 fall:{en:'Two objects are dropped side by side next to a measuring pole, with bars for weight and drag and a speed–time graph.',ar:'جسمان يسقطان جنبًا إلى جنب بجانب عمود قياس، مع أعمدة للوزن ومقاومة الهواء ومنحنى السرعة مع الزمن.'}
};
const PARAMS={
 push:[{id:'fa',hero:true,label:{en:'Push A (to the right)',ar:'الدفع A (إلى اليمين)'},min:0,max:300,step:1,value:100,unit:'N'},
  {id:'fb',label:{en:'Push B (+ right, − left)',ar:'الدفع B (+ يمين، − يسار)'},min:-300,max:300,step:1,value:0,fmt:v=>v===0?'0 N':Math.abs(v)+' N '+(v>0?'→':'←')},
  {id:'m',label:{en:'Mass of the cart',ar:'كتلة العربة'},min:1,max:100,step:.5,value:50,unit:'kg'},
  {id:'toff',label:{en:'Push time',ar:'مدة الدفع'},min:.5,max:6,step:.5,value:6,fmt:(v,L)=>v>=6?(L==='ar'?'طوال الوقت':'the whole time'):v.toFixed(1)+' s'},
  {id:'pairs',label:{en:'Third-law partners',ar:'أزواج القانون الثالث'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'ظاهرة':'shown'):(L==='ar'?'مخفية':'hidden')}],
 lift:[{id:'acc',hero:true,label:{en:'Acceleration (+ up)',ar:'التسارع (+ للأعلى)'},min:-9.8,max:5,step:.2,value:0,fmt:(v,L)=>v<=-9.79?'−9.8 m/s² ('+(L==='ar'?'سقوط حر':'free fall')+')':n1(v)+' m/s²'},
  {id:'v0',label:{en:'Starting velocity (+ up)',ar:'السرعة الابتدائية (+ للأعلى)'},min:-6,max:6,step:.5,value:0,unit:'m/s'},
  {id:'m',label:{en:'Your mass',ar:'كتلتك'},min:20,max:100,step:1,value:50,unit:'kg'}],
 fall:[{id:'set',hero:true,label:{en:'Objects',ar:'الأجسام'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'مرشّحات قهوة: 1 و 4':'coffee filters: 1 and 4'):(L==='ar'?'نحاس أصفر: 100.0 g و 300.0 g':'brass: 100.0 g and 300.0 g')},
  {id:'air',label:{en:'Air',ar:'الهواء'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'يوجد هواء':'air'):(L==='ar'?'لا يوجد (فراغ)':'none (vacuum)')},
  {id:'h0',label:{en:'Drop height',ar:'ارتفاع الإسقاط'},min:.5,max:10,step:.5,value:2,unit:'m'},
  {id:'slow',label:{en:'Speed of time',ar:'سرعة الزمن'},min:.25,max:1,step:.25,value:1,fmt:(v,L)=>v===1?(L==='ar'?'حقيقي':'real'):'× '+v}]
};
const BEATS={
 push:[
  {label:{en:'Two pushes, same way',ar:'دفعتان في الاتجاه نفسه'},cam:'observer',reset:true,set:{fa:100,fb:100,m:50,toff:6,pairs:0},play:false,focus:'fbd',
   caption:{en:"Both people push right. Press Play, then reverse B. Watch the speed when the net force reaches zero.",ar:"يدفع الشخصان إلى اليمين. اضغط تشغيل، ثم اعكس اتجاه B. راقب السرعة عندما تصبح المحصلة صفرًا."}},
  {label:{en:'Opposite ways: balanced',ar:'اتجاهان متعاكسان: اتزان'},cam:'observer',reset:true,set:{fa:100,fb:-100,m:50,toff:6,pairs:0},play:false,focus:'fbd',
   caption:{en:"The cart starts at rest. Reverse B to set it moving. Balance the pushes again: does it stop?",ar:"تبدأ العربة ساكنة. اعكس اتجاه B لتحرّكها. وازن الدفعين من جديد: هل تتوقف؟"}},
  {label:{en:'Fnet = ma: a tug of war',ar:'Fnet = ma: شد الحبل'},cam:'observer',reset:true,set:{fa:8,fb:-4,m:2,toff:6,pairs:0},play:true,focus:'vt',
   caption:{en:'A tug of war on a 2.0 kg pillow: 8.0 N right and 4.0 N left. Fnet = 4.0 N right, so a = 4.0 ÷ 2.0 = 2.0 m/s² right. The v–t graph is a straight line with slope 2.0 m/s².',ar:'شدّ وسادة كتلتها 2.0 kg: 8.0 N إلى اليمين و 4.0 N إلى اليسار. Fnet = 4.0 N إلى اليمين، فالتسارع a = 4.0 ÷ 2.0 = 2.0 m/s² إلى اليمين. منحنى v–t خط مستقيم ميله 2.0 m/s².'}},
  {label:{en:'Twice the mass',ar:'ضعف الكتلة'},cam:'observer',reset:true,set:{fa:8,fb:-4,m:4,toff:6,pairs:0},play:true,focus:'vt',
   caption:{en:'Same net force, twice the mass (4.0 kg): a = 4.0 ÷ 4.0 = 1.0 m/s². The v–t line has half the slope. More mass means less acceleration.',ar:'القوة المحصلة نفسها والكتلة ضعفها (4.0 kg): a = 4.0 ÷ 4.0 = 1.0 m/s². ميل خط v–t نصف ما كان. كتلة أكبر تعني تسارعًا أقل.'}},
  {label:{en:'First law: let go',ar:'القانون الأول: الإفلات'},cam:'observer',reset:true,set:{fa:100,fb:0,m:50,toff:2,pairs:0},play:true,focus:'vt',
   caption:{en:'A push of 100 N for 2 s: a = 100 ÷ 50 = 2.0 m/s², so v = 2.0 × 2 = 4.0 m/s. Then the push stops. Fnet = 0, so the cart keeps moving at 4.0 m/s. It does not need a force to keep moving: Newton\'s first law (inertia).',ar:'دفعة 100 N لمدة 2 s: a = 100 ÷ 50 = 2.0 m/s²، إذن v = 2.0 × 2 = 4.0 m/s. ثم تتوقف الدفعة. Fnet = 0، فتستمر العربة بسرعة 4.0 m/s. لا تحتاج إلى قوة لتستمر في الحركة: قانون نيوتن الأول (القصور الذاتي).'}},
  {label:{en:'Third law: pairs',ar:'القانون الثالث: الأزواج'},cam:'zoom',reset:true,set:{fa:100,fb:100,m:50,toff:6,pairs:1},play:false,focus:'pairs',
   caption:{en:"Blue: A pushes the cart. Pink: the cart pushes A. Point to the object receiving each force.",ar:"بالأزرق: يدفع A العربة. بالوردي: تدفع العربة A. أشر إلى الجسم الذي تؤثر فيه كل قوة."}}],
 lift:[
  {label:{en:'At rest',ar:'في السكون'},cam:'observer',reset:true,set:{acc:0,v0:0,m:50},play:true,focus:'scale',
   caption:{en:'You (50.0 kg) stand still on the scale. Gravity pulls down: Fg = mg = 50.0 × 9.8 = 490 N. The scale pushes up with FN = 490 N. Fnet = 0, and the scale reads 490 N.',ar:'تقف (50.0 kg) ساكنًا على الميزان. الجاذبية تشدك للأسفل: Fg = mg = 50.0 × 9.8 = 490 N. الميزان يدفعك للأعلى بقوة FN = 490 N. Fnet = 0، والميزان يقرأ 490 N.'}},
  {label:{en:'Going up, speeding up',ar:'صعود مع تسارع'},cam:'zoom',reset:true,set:{acc:2,v0:0,m:50},play:true,focus:'fbd',
   caption:{en:'The elevator speeds up going up at 2.0 m/s². The scale must push harder than gravity: FN = m(g + a) = 50.0 × (9.8 + 2.0) = 590 N. You feel heavier, but your real weight is still 490 N.',ar:'يتسارع المصعد صاعدًا بتسارع 2.0 m/s². يجب أن يدفعك الميزان بقوة أكبر من الجاذبية: FN = m(g + a) = 50.0 × (9.8 + 2.0) = 590 N. تشعر أنك أثقل، لكن وزنك الحقيقي ما زال 490 N.'}},
  {label:{en:'Constant velocity',ar:'سرعة ثابتة'},cam:'ride',reset:true,set:{acc:0,v0:3,m:50},play:true,focus:'graph',
   caption:{en:'Now the elevator moves up at a steady 3.0 m/s. a = 0, so FN = mg = 490 N. Moving does not change the reading. Only acceleration does.',ar:'الآن يصعد المصعد بسرعة ثابتة 3.0 m/s. a = 0، إذن FN = mg = 490 N. الحركة وحدها لا تغيّر القراءة، التسارع فقط يغيّرها.'}},
  {label:{en:'Slowing down at the top',ar:'التباطؤ عند القمة'},cam:'observer',reset:true,set:{acc:-2,v0:6,m:50},play:true,focus:'fbd',
   caption:{en:"Going up, slowing down. Is the scale above or below 490 N? Compare the velocity and acceleration readings.",ar:"يصعد المصعد وتقل سرعته. هل قراءة الميزان أكبر أم أصغر من 490 N؟ قارن إشارتي السرعة والتسارع."}},
  {label:{en:'Going down, speeding up',ar:'نزول مع تسارع'},cam:'zoom',reset:true,set:{acc:-2,v0:0,m:50},play:true,focus:'scale',
   caption:{en:'Starting down and speeding up at 2.0 m/s²: the acceleration points down again, so the scale reads 390 N. The same acceleration gives the same reading, whichever way you move.',ar:'يبدأ المصعد النزول ويتسارع بمقدار 2.0 m/s²: التسارع إلى الأسفل مرة أخرى، فيقرأ الميزان 390 N. التسارع نفسه يعطي القراءة نفسها مهما كان اتجاه الحركة.'}},
  {label:{en:'Free fall: weightless',ar:'السقوط الحر: انعدام الوزن'},cam:'ride',reset:true,set:{acc:-9.8,v0:0,m:50},play:true,focus:'scale',
   caption:{en:'Like a drop-tower ride: you and the scale fall together at g. FN = 50.0 × (9.8 − 9.8) = 0 N. The scale reads zero, so you feel weightless. Gravity still pulls you with 490 N.',ar:'مثل لعبة السقوط الحر: تسقط أنت والميزان معًا بتسارع g. FN = 50.0 × (9.8 − 9.8) = 0 N. يقرأ الميزان صفرًا فتشعر بانعدام الوزن، لكن الجاذبية ما زالت تشدك بقوة 490 N.'}}],
 fall:[
  {label:{en:'Weight: Fg = mg',ar:'الوزن: Fg = mg'},cam:'observer',reset:true,set:{set:0,air:0,h0:2,slow:1},play:false,focus:'forces',
   caption:{en:'Two brass cylinders, 100.0 g and 300.0 g, held still. Fg = mg: 0.1000 × 9.8 = 0.98 N and 0.3000 × 9.8 = 2.9 N. To hold each one still, the hand pushes up with the same force: 0.98 N and 2.9 N. Press play to drop them.',ar:'أسطوانتان من النحاس كتلتاهما 100.0 g و 300.0 g ممسوكتان دون حركة. Fg = mg: 0.1000 × 9.8 = 0.98 N و 0.3000 × 9.8 = 2.9 N. لإمساك كل منهما تدفع اليد للأعلى بالقوة نفسها: 0.98 N و 2.9 N. اضغط تشغيل لإسقاطهما.'}},
  {label:{en:'Dropped: same acceleration',ar:'الإسقاط: التسارع نفسه'},cam:'observer',reset:true,set:{set:0,air:0,h0:2,slow:.5},play:false,focus:'vt',
   caption:{en:"Which cylinder will land first in a vacuum? Press Play to drop them together.",ar:"أيّ الأسطوانتين تصل أولًا في الفراغ؟ اضغط تشغيل لإسقاطهما معًا."}},
  {label:{en:'Coffee filters in air',ar:'مرشّحات القهوة في الهواء'},cam:'observer',reset:true,set:{set:1,air:1,h0:2,slow:.5},play:true,focus:'forces',
   caption:{en:'Paper coffee filters feel air drag, and drag grows as they speed up. One filter soon falls at about 1.0 m/s. Four filters have four times the weight, so they fall faster, about 2.0 m/s. One lands after 2.1 s, four after 1.1 s.',ar:'تتأثر مرشّحات القهوة الورقية بمقاومة الهواء، وتزداد المقاومة كلما زادت سرعتها. يسقط المرشّح الواحد سريعًا بنحو 1.0 m/s. أما أربعة مرشّحات فوزنها أربعة أضعاف فتسقط أسرع، بنحو 2.0 m/s. يصل الواحد بعد 2.1 s والأربعة بعد 1.1 s.'}},
  {label:{en:'Terminal velocity',ar:'السرعة الحدية'},cam:'zoom',reset:true,set:{set:1,air:1,h0:2,slow:.5},play:true,focus:'vt',
   caption:{en:'Watch the bars: drag grows until it equals the weight. Then Fnet = 0, so a = 0 and the filter falls at a steady speed: the terminal velocity. The v–t graph becomes flat.',ar:'راقب الأعمدة: تزداد مقاومة الهواء حتى تساوي الوزن. عندها Fnet = 0، إذن a = 0 ويسقط المرشّح بسرعة ثابتة هي السرعة الحدية. يصبح منحنى v–t أفقيًا.'}},
  {label:{en:'No air: together again',ar:'بلا هواء: معًا من جديد'},cam:'observer',reset:true,set:{set:1,air:0,h0:2,slow:1},play:true,focus:'vt',
   caption:{en:'Take the air away (a vacuum tube): no drag, so one filter and four filters fall together at 9.8 m/s² and land after 0.64 s, like the hammer and feather on the Moon.',ar:'أزل الهواء (أنبوب مفرّغ): لا توجد مقاومة، فيسقط المرشّح الواحد والأربعة معًا بتسارع 9.8 m/s² ويصلان بعد 0.64 s، مثل المطرقة والريشة على القمر.'}}]
};

function makeSpec(baseId,is3d){
 const specId=is3d?baseId+'3d':baseId;
 const tapCb=(id,S,P,info)=>{
  const card=foCards[specId];if(!card)return;
  if(!id){card.close();return}
  const sc=info&&info.host?info.host.querySelector('.scene'):null;
  const rc=sc?sc.getBoundingClientRect():{left:0,top:0};
  card.lang=foLang;
  card.open(id,{x:(info.x||0)-rc.left,y:(info.y||0)-rc.top},false);
 };
 const baseMod=baseId==='push'?PU:baseId==='lift'?LI:FA;
 const mod={
  init:baseMod.init,
  onParam:baseMod.onParam,
  step:baseMod.step,
  badge:baseMod.badge,
  readout(S,P,L){
   if(tab===specId&&foLang!==L)changeLanguage(L,specId);
   const A=ar(L),host=$('#p-'+specId),kit=foKits[specId];
   if(baseId==='push'){
    const m=pm(S.t,P,S),[fa,fb]=pushF(S.t,P,S),fn=fa+fb;
    const fnStr=fN(Math.abs(fn))+(fn>0?' →':fn<0?' ←':'');
    const calc=`${A?'الدفع A':'Push A'} = ${fa?fN(fa)+' →':'0 N'}\n${A?'الدفع B':'Push B'} = ${fb===0?'0 N':fN(Math.abs(fb))+(fb>0?' →':' ←')}\nFnet = ${fnStr}\na = Fnet ÷ m = ${n1(m.a)} m/s²\nv = ${n1(m.v)} m/s\nFg = mg = ${fN(P.m*G)}\nt = ${S.t.toFixed(2)} s · m = ${P.m} kg · x = ${n1(m.x)} m`;
    if(host&&kit){
     ensureCalmPanel(host,baseId,L,kit,{
      tipEn:is3d?'Tap the cart, a person, or an arrow in 3D to change it.':'Tap a part to see what it is, or drag a round handle.',
      tipAr:is3d?'اضغط على العربة أو أحد الشخصين أو سهم لتغييره.':'اضغط على جزء لمعرفة معناه، أو اسحب المقبض الدائري.',
      btns:[
       {id:'rev',en:'Reverse B',ar:'اعكس اتجاه B',onClick:()=>syncKnob(kit,'fb',P.fb?-P.fb:-P.fa)},
       {id:'bal',en:'Balance A',ar:'وازن دفع A',onClick:()=>syncKnob(kit,'fb',-P.fa)}
      ],
      presets:[
       {en:'Same way',ar:'الاتجاه نفسه',onClick:()=>applyPreset(kit,{fa:100,fb:100,m:50,toff:6,pairs:0})},
       {en:'Opposite',ar:'متعاكسان',onClick:()=>applyPreset(kit,{fa:100,fb:-100,m:50,toff:6,pairs:0})},
       {en:'Tug of war',ar:'شد الحبل',onClick:()=>applyPreset(kit,{fa:8,fb:-4,m:2,toff:6,pairs:0})},
       {en:'First law',ar:'القانون الأول',onClick:()=>applyPreset(kit,{fa:100,fb:0,m:50,toff:2,pairs:0})},
       {en:'3rd-law pairs',ar:'أزواج القانون الثالث',onClick:()=>applyPreset(kit,{fa:100,fb:100,m:50,toff:6,pairs:1})}
      ],
      calc
     });
     ensureBelow(host,
      A?'تتحدد حركة العربة بالقوة المحصلة Fnet؛ وعندما تكون صفرًا تبقى سرعتها ثابتة.':'The net force Fnet sets the acceleration; when Fnet = 0 the velocity stays constant.',
      A?'<b>Fnet</b> القوة المحصلة · <b>a</b> التسارع · <b>m</b> الكتلة · <b>FN</b> القوة العمودية · <b>Fg</b> الوزن · <b>v</b> السرعة':'<b>Fnet</b> net force · <b>a</b> acceleration · <b>m</b> mass · <b>FN</b> normal force · <b>Fg</b> weight · <b>v</b> velocity',
      L
     );
    }
    return [
     [A?'القوة المحصلة Fnet':'Net force Fnet',isoAr(L,fnStr)],
     [A?'التسارع a':'Acceleration a',isoAr(L,n1(m.a)+' m/s²')],
     [A?'السرعة v':'Velocity v',isoAr(L,n1(m.v)+' m/s')]
    ];
   }
   if(baseId==='lift'){
    const m=lm(S.t,P),W=P.m*G,FN=FNof(P),fnet=P.m*P.acc;
    const calc=`${A?'الوزن الحقيقي':'Real weight'} Fg = mg = ${fN(W)}\n${A?'قراءة الميزان':'Scale reading'} FN = m(g + a) = ${P.m} × (${G} ${P.acc<0?'−':'+'} ${Math.abs(P.acc).toFixed(1)}) = ${fN(FN)}\nFnet = FN − Fg = ma = ${(fnet<0?'−':'')+fN(Math.abs(fnet))}\na = ${n1(P.acc)} m/s² · v = ${n1(m.v)} m/s\n${A?'الارتفاع':'Height'} y = ${n1(m.y)} m · t = ${S.t.toFixed(2)} s`;
    if(host&&kit){
     ensureCalmPanel(host,baseId,L,kit,{
      tipEn:is3d?'Tap the student, scale, elevator, or an arrow in 3D.':'Tap a part to see what it is, or drag the round handle.',
      tipAr:is3d?'اضغط على الطالب أو الميزان أو المصعد أو سهم في العرض ثلاثي الأبعاد.':'اضغط على جزء لمعرفة معناه، أو اسحب مقبض التسارع الدائري.',
      btns:[
       {id:'rest',en:'At rest',ar:'في السكون',active:P.acc===0&&P.v0===0,onClick:()=>applyPreset(kit,{acc:0,v0:0})},
       {id:'free',en:'Free fall',ar:'سقوط حر',active:P.acc<=-9.79,onClick:()=>applyPreset(kit,{acc:-9.8,v0:0})}
      ],
      presets:[
       {en:'Up +2 m/s²',ar:'صعود \u2066+2\u2069',onClick:()=>applyPreset(kit,{acc:2,v0:0,m:50})},
       {en:'Steady v = 3',ar:'سرعة ثابتة',onClick:()=>applyPreset(kit,{acc:0,v0:3,m:50})},
       {en:'Slowing top',ar:'تباطؤ عند القمة',onClick:()=>applyPreset(kit,{acc:-2,v0:6,m:50})},
       {en:'Down −2 m/s²',ar:'نزول \u2066−2\u2069',onClick:()=>applyPreset(kit,{acc:-2,v0:0,m:50})}
      ],
      calc
     });
     ensureBelow(host,
      A?'يغيّر التسارع فقط قراءة الميزان (الوزن الظاهري FN)؛ بينما يبقى الوزن الحقيقي Fg ثابتًا.':'Only acceleration changes the scale reading FN; your real weight Fg stays the same.',
      A?'<b>FN</b> قراءة الميزان · <b>Fg</b> الوزن الحقيقي · <b>a</b> التسارع · <b>v</b> السرعة · <b>y</b> الارتفاع':'<b>FN</b> scale reading · <b>Fg</b> real weight · <b>a</b> acceleration · <b>v</b> velocity · <b>y</b> height',
      L
     );
    }
    return [
     [A?'قراءة الميزان FN':'Scale reading FN',isoAr(L,fN(FN))],
     [A?'الوزن الحقيقي Fg':'Real weight Fg',isoAr(L,fN(W))],
     [A?'التسارع a':'Acceleration a',isoAr(L,n1(P.acc)+' m/s²')]
    ];
   }
   // fall
   const cd=foCards[specId],held=S.t===0;
   if(cd&&cd.openId==='drag'&&cd.held!==held){cd.held=held;cd.refresh(L)} // the hand lets go: the card changes from hand to air drag
   const nm=A?SETS[P.set].a:SETS[P.set].n,o=[0,1].map(i=>fobj(S.t,P,i));
   const calc=`t = ${S.t.toFixed(2)} s · ${P.air?(A?'يوجد هواء':'In air'):(A?'فراغ: لا يوجد هواء':'Vacuum: no air')}\n${nm[0]}: y = ${o[0].y.toFixed(2)} m · v = ${o[0].v.toFixed(2)} m/s · a = ${o[0].a.toFixed(1)} m/s² · Fg = ${fN(o[0].Fg)} · Fd = ${fN(o[0].Fd)}\n${nm[1]}: y = ${o[1].y.toFixed(2)} m · v = ${o[1].v.toFixed(2)} m/s · a = ${o[1].a.toFixed(1)} m/s² · Fg = ${fN(o[1].Fg)} · Fd = ${fN(o[1].Fd)}${P.air&&SETS[P.set].kind==='filter'?`\nterminal ≈ ${SETS[P.set].vt[0].toFixed(1)} / ${SETS[P.set].vt[1].toFixed(1)} m/s`:''}`;
   if(host&&kit){
    ensureCalmPanel(host,baseId,L,kit,{
     tipEn:is3d?'Tap either falling object or a force arrow in 3D.':'Tap either object, an arrow, or the graph to learn more.',
     tipAr:is3d?'اضغط على أحد الجسمين الساقطين أو على سهم قوة.':'اضغط على أحد الجسمين أو سهم أو المنحنى لمعرفة المزيد.',
     btns:[
      {id:'air',en:P.air?'Air: On':'Air: Off',ar:P.air?'الهواء: يعمل':'الهواء: متوقف',active:P.air===1,onClick:()=>syncKnob(kit,'air',P.air?0:1)}
     ],
     presets:[
      {en:'Brass (vacuum)',ar:'نحاس (فراغ)',onClick:()=>applyPreset(kit,{set:0,air:0,h0:2,slow:1})},
      {en:'Filters (air)',ar:'مرشّحات (هواء)',onClick:()=>applyPreset(kit,{set:1,air:1,h0:2,slow:.5})},
      {en:'Filters (vacuum)',ar:'مرشّحات (فراغ)',onClick:()=>applyPreset(kit,{set:1,air:0,h0:2,slow:1})}
     ],
     calc
    });
    ensureBelow(host,
     A?'في الفراغ يسقط الجسمان بالتسارع نفسه 9.8 m/s²؛ وفي الهواء تزداد المقاومة حتى تساوي الوزن.':'In a vacuum both fall at 9.8 m/s²; in air drag grows until it equals weight.',
     A?'<b>Fg</b> الوزن · <b>Fd</b> مقاومة الهواء · <b>v</b> السرعة · <b>vt</b> السرعة الحدية · <b>y</b> الارتفاع':'<b>Fg</b> weight · <b>Fd</b> air drag · <b>v</b> speed · <b>vt</b> terminal velocity · <b>y</b> height',
     L
    );
   }
   return [
    [A?'السرعة v (A)':'Speed v (A)',isoAr(L,o[0].v.toFixed(2)+' m/s')],
    [A?'مقاومة الهواء Fd (A)':'Air drag Fd (A)',isoAr(L,fN(o[0].Fd))],
    [A?'الوزن Fg (A)':'Weight Fg (A)',isoAr(L,fN(o[0].Fg))]
   ];
  },
  draw2d(x,V,C,S,P){
   if(baseId==='push')drawPush2D(x,V,C,S,P,foLang,!is3d);
   else if(baseId==='lift')drawLift2D(x,V,C,S,P,foLang,!is3d);
   else drawFall2D(x,V,C,S,P,foLang,!is3d);
  },
  three:is3d?(baseId==='push'?makePushThree(specId,tapCb):baseId==='lift'?makeLiftThree(specId,tapCb):makeFallThree(specId,tapCb)):null
 };
 return {
  id:specId,title:tabTitles[specId],lang:foLang,params:PARAMS[baseId],
  ui:UI_CAMS[baseId],
  beats:is3d?BEATS[baseId]:[],
  cam:'observer',no3d:!is3d,alt:ALT_TXT[baseId],
  module:mod
 };
}

const specs={};
for(const baseId of ['push','lift','fall']){
 specs[baseId+'3d']=makeSpec(baseId,true);
 specs[baseId]=makeSpec(baseId,false);
}

/* ---------- Language & chrome synchronization ---------- */
function syncChromeLang(L){
 document.documentElement.lang=L;
 const tagEl=document.querySelector('.tb-tag');if(tagEl)tagEl.textContent=tr(L,'Physics · G9','الفيزياء · الصف التاسع');
 const h1=document.querySelector('.topbar h1');if(h1)h1.textContent=tr(L,"Forces and Newton's Laws",'القوى وقوانين نيوتن');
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
 foLang=L;
 Object.entries(foKits).forEach(([id,kit])=>{kit.state.lang=L;if(id!==origin)kit.setLang(L)});
 Object.values(foCards).forEach(c=>c.refresh(L));
 for(const spec of Object.values(specs))spec.lang=L;
 syncChromeLang(L);
}
function mountIfNeeded(id){
 if(!specs[id]||foKits[id])return;
 const host=$('#p-'+id);if(!host)return;
 const is3d=id.endsWith('3d'),baseId=is3d?id.slice(0,-2):id;
 const kit=SimKit.mount(host,specs[id]);
 foKits[id]=kit;kit.base={...kit.P};
 const card=makeCardCtrl(host,(partId,L)=>cardDataFor(baseId,kit,partId,L),()=>kit.draw&&kit.draw());
 card.lang=foLang;
 foCards[id]=card;
 if(!is3d)foBoards[id]=createTapBoard(host,card,parts2dFor(baseId,kit));
 kit.setLang(foLang);
}
function drawAll(){
 if(!C.ink)readColors();
 const activeId=tab==='intro'?'push3d':tab;
 if(specs[activeId])mountIfNeeded(activeId);
 for(const id of Object.keys(specs)){
  if(foKits[id])foKits[id].setActive(activeId===id);
  if(activeId!==id&&foCards[id])foCards[id].close();
 }
 EXL.show(tab==='ex');
 syncChromeLang(foLang);
}
window.__foScreen=function(id){
 if(id&&id!=='chal')tab=id==='intro'?'push3d':id;
 else if(id==='chal')tab='chal';
 drawAll();
 if(viewSwitch)viewSwitch.mount();
};

const EXL=(()=>{
/* ======================= YOUR EXERCISE =======================
   Six kinds of force exercise. solve-kit.js finds the way through the equations of solve-phys.js. SI units inside. */
const {accEqs,accEqsAs,lin,sum,prod,rules,V_,two,REST,twoNote,nice,lab_,postLabel,subText}=SolvePhys,xN=v=>SolveKit.fmt(v,3);
const neg=v=>v!==undefined&&v<-1e-9,EV=(id,x)=>({min0:true,...x});
const MOTION={en:'Motion',ar:'الحركة'};
const badMass=k=>['m','m1','m2','mA','mB'].some(i=>k[i]!==undefined&&!(k[i]>0)),MASS=[badMass,'A mass would be zero or negative. Check the sizes and the signs.','تصبح إحدى الكتل صفرًا أو سالبة. راجع المقادير والإشارات.'];
const TIME=[k=>neg(k.t),'The time would be negative. Check the signs.','يصبح الزمن سالبًا. راجع الإشارات.'];
const NOA={en:'With a = 0 the forces must balance, so F_net must be 0.',ar:'عندما يكون a = 0 تتزن القوى، فيجب أن تكون F_net = 0.'};
const second=()=>prod('Fn','F_net','m','m','a','a',NOA);
const wEq=(o,W,m,g)=>prod(o||'Fg',W||'F_g',m||'m','m','g',g||'g');
const vMass=()=>V_('m','m','Mass','الكتلة','mass',{min0:true}),vA=()=>V_('a','a','Acceleration','التسارع','acc'),vNet=()=>V_('Fn','F_net','Net force','القوة المحصلة','force');
const vG=x=>V_('g','g','Gravity','تسارع الجاذبية','grav',{min0:true,...x}),vW=x=>V_('Fg','F_g','Weight','الوزن','force',{min0:true,...x});
const vMot=(d,en,ar)=>[V_('vi','v_i','Start velocity','السرعة الابتدائية','vel',{group:'more'}),V_('vf','v_f','End velocity','السرعة النهائية','vel',{group:'more'}),V_('t','t','Time','الزمن','time',{min0:true,group:'more'}),V_('dx',d||'Δx',en||'Displacement',ar||'الإزاحة','len',{group:'more'})];
const G_EARTH={id:'g',v:9.8,if:k=>k.Fg!==undefined||k.F2g!==undefined,why:{en:'We use g on Earth:',ar:'نستخدم g على سطح الأرض:'}};
const PLACES=[['earth',{en:'Earth',ar:'الأرض'},'9.8'],['moon',{en:'Moon',ar:'القمر'},'1.6'],['mars',{en:'Mars',ar:'المريخ'},'3.7'],['jup',{en:'Jupiter',ar:'المشتري'},'24.8']],OWN=['own',{en:'Another place',ar:'مكان آخر'}];
const places=id=>PLACES.map(([a,n,g])=>[a,n,{[id]:g}]).concat([OWN]);

/* 1 · forces along a line */
function netSetup(o){const n=+(o.n||2),fr=o.fr==='yes',T=[];for(let i=1;i<=n;i++)T.push(['F'+i,1,'F_'+i]);if(fr)T.push(['f',-1,'f']);
 const vars=T.map(([id,,s],i)=>id==='f'?V_('f','f','Friction, to the left','الاحتكاك نحو اليسار','force',{min0:true}):V_(id,s,'Force '+(i+1),'القوة '+(i+1),'force')).concat([vNet(),vMass(),vA(),...vMot().map(v=>({...v,group:undefined})),vW({group:'more'}),vG({group:'more'})]);
 return {vars,eqs:[sum('Fn','F_net',T),second(),...accEqs(),wEq()],cfg:{n,fr},assume:T.slice(1).filter(q=>q[0]!=='f').map(q=>({id:q[0],v:0})).concat([G_EARTH]),
  ...rules(MASS,[k=>neg(k.f),'Friction here pulls to the left, so its size cannot be negative. Check the signs of the forces.','الاحتكاك هنا نحو اليسار، فلا يكون مقداره سالبًا. راجع إشارات القوى.'],TIME,
   [k=>fr&&k.f>1e-9&&k.a<-1e-9&&k.vi===0,'The push is smaller than this friction, so an object at rest stays at rest. The real friction is then only as big as the push.','القوة أصغر من هذا الاحتكاك، فيبقى الجسم الساكن ساكنًا. عندها يساوي الاحتكاك الفعلي القوة الدافعة فقط.'],
   [k=>fr&&k.f>1e-9&&(neg(k.vi)||neg(k.vf)),'Friction to the left means that the object moves to the right. Here it would stop first and then stay at rest or need a new friction direction.','الاحتكاك نحو اليسار يعني أن الجسم يتحرك نحو اليمين. هنا يتوقف الجسم أولًا، ثم يبقى ساكنًا أو يتغير اتجاه الاحتكاك.'])}}
/* 2 · one object that moves up or down */
const UPS={scale:['F_N','Scale reading','قراءة الميزان'],rope:['F_T','Tension in the rope','قوة الشد في الحبل'],rocket:['F','Thrust of the engine','قوة دفع المحرك'],table:['F_N','Push of the table','دفع الطاولة (العمودية)']};
function vertSetup(o){const up=o.up||'scale',[s,en,ar]=UPS[up],tb=up==='table',T=[['F',1,s]].concat(tb?[['F2',1,'F_2']]:[],[['Fg',-1,'F_g']]);
 const vars=[vMass(),vW(),V_('F',s,en,ar,'force')].concat(tb?[V_('F2','F_2','Another force (up is +)','قوة أخرى (الأعلى +)','force')]:[],[vA(),vNet(),vG({val:'9.8'}),...vMot('Δy')]);
 const eqs=[wEq(),sum('Fn','F_net',T),second(),...accEqsAs('Δy')];
 if(!tb)eqs.push(lin(s+' = m(g + a)',['F','m','g','a'],k=>[k.F,k.m*(k.g+k.a),k.m*k.g],{m:[s+' ÷ (g + a)','{F} ÷ ({g} + {a})',k=>k.F/(k.g+k.a)],g:[s+' ÷ m − a','{F} ÷ {m} − {a}',k=>k.F/k.m-k.a]}));
 else eqs.push(lin('F_N + F_2 = m(g + a)',['F','F2','m','g','a'],k=>[k.F+k.F2,k.m*(k.g+k.a),k.m*k.g],{m:['(F_N + F_2) ÷ (g + a)','({F} + {F2}) ÷ ({g} + {a})',k=>(k.F+k.F2)/(k.g+k.a)],g:['(F_N + F_2) ÷ m − a','({F} + {F2}) ÷ {m} − {a}',k=>(k.F+k.F2)/k.m-k.a]}));
 return {vars,eqs,cfg:{up,s},assume:(tb?[{id:'F2',v:0}]:[]),
  ...rules(MASS,[k=>neg(k.g)||neg(k.Fg),'g would be negative. Check the signs: up is positive.','تصبح g سالبة. راجع الإشارات: الأعلى موجب.'],
   [k=>neg(k.F),up==='rope'?'A rope can only pull up. It would be loose here.':up==='rocket'?'The thrust would point down. Check the signs: up is positive.':'The '+(tb?'table':'scale')+' can only push up. Here the object would leave it.',up==='rope'?'الحبل يشد إلى أعلى فقط. سيكون هنا مرتخيًا.':up==='rocket'?'تصبح قوة الدفع إلى أسفل. راجع الإشارات: الأعلى موجب.':(tb?'الطاولة تدفع':'الميزان يدفع')+' إلى أعلى فقط. هنا يبتعد الجسم '+(tb?'عنها.':'عنه.')],TIME)}}
/* 3 · weight in one place or two */
function weightSetup(o){const b=(o.p2||'none')!=='none',vars=[vMass(),vG({val:'9.8'}),vW()],eqs=[wEq()];if(b){vars.push(V_('g2','g_2','Gravity in the second place','تسارع الجاذبية في المكان الثاني','grav',{min0:true}),V_('W2','F_g2','Weight in the second place','الوزن في المكان الثاني','force',{min0:true}));eqs.push(wEq('W2','F_g2','m','g_2'));eqs[1]=prod('W2','F_g2','m','m','g2','g_2')}
 return {vars,eqs,cfg:{b,p:o.p||'earth',p2:o.p2},...rules(MASS)}}
/* 5 · two objects joined by a rope, or pushed together */
const JOIN=[['smooth',{en:'On a smooth floor',ar:'على أرض ملساء'}],['rough',{en:'On a floor with friction',ar:'على أرض مع احتكاك'}],['hang',{en:'Both hang over a pulley',ar:'كلاهما معلق ببكرة'}],['table',{en:'1 on a smooth table, 2 hangs',ar:'1 على طاولة ملساء و 2 معلق'}],['tabler',{en:'1 on a table with friction, 2 hangs',ar:'1 على طاولة مع احتكاك و 2 معلق'}]];
function joinSetup(o){const y=o.ar||'smooth',floor=y==='smooth'||y==='rough',r=y==='rough'||y==='tabler';
 const m1=V_('m1','m_1','Mass of object 1','كتلة الجسم 1','mass',{min0:true}),m2=V_('m2','m_2','Mass of object 2','كتلة الجسم 2','mass',{min0:true}),T=V_('T','F_T','Force between them (tension)','القوة بينهما (الشد)','force'),A=vA(),mot=vMot();
 let vars,eqs,R=[MASS,TIME];
 if(floor){const a=r?' − f_1 − f_2':'',b=r?' − f_1':'',c=r?' − f_2':'',f1=k=>r?k.f1:0,f2=k=>r?k.f2:0,fv=r?['f1','f2']:[],p1=r?' + {f1} + {f2}':'',s1=r?' + f_1 + f_2':'';
  vars=[V_('F','F','Pull on object 1','القوة على الجسم 1','force'),m1,m2].concat(r?[V_('f1','f_1','Friction on object 1','الاحتكاك على الجسم 1','force',{min0:true}),V_('f2','f_2','Friction on object 2','الاحتكاك على الجسم 2','force',{min0:true})]:[],[A,T,...mot]);
  const E1={F:['(m_1 + m_2)a'+s1,'({m1} + {m2}) × {a}'+p1,k=>(k.m1+k.m2)*k.a+f1(k)+f2(k)],a:[(r?'(F'+a+')':'F')+' ÷ (m_1 + m_2)',(r?'({F} − {f1} − {f2})':'{F}')+' ÷ ({m1} + {m2})',k=>(k.F-f1(k)-f2(k))/(k.m1+k.m2)],
   m1:[(r?'(F'+a+')':'F')+' ÷ a − m_2',(r?'({F} − {f1} − {f2})':'{F}')+' ÷ {a} − {m2}',k=>(k.F-f1(k)-f2(k))/k.a-k.m2],m2:[(r?'(F'+a+')':'F')+' ÷ a − m_1',(r?'({F} − {f1} − {f2})':'{F}')+' ÷ {a} − {m1}',k=>(k.F-f1(k)-f2(k))/k.a-k.m1]};
  if(r){E1.f1=['F − f_2 − (m_1 + m_2)a','{F} − {f2} − ({m1} + {m2}) × {a}',k=>k.F-k.f2-(k.m1+k.m2)*k.a];E1.f2=['F − f_1 − (m_1 + m_2)a','{F} − {f1} − ({m1} + {m2}) × {a}',k=>k.F-k.f1-(k.m1+k.m2)*k.a]}
  const E2={T:['m_2 a'+(r?' + f_2':''),'{m2} × {a}'+(r?' + {f2}':''),k=>k.m2*k.a+f2(k)],m2:[(r?'(F_T − f_2)':'F_T')+' ÷ a',(r?'({T} − {f2})':'{T}')+' ÷ {a}',k=>(k.T-f2(k))/k.a],a:[(r?'(F_T − f_2)':'F_T')+' ÷ m_2',(r?'({T} − {f2})':'{T}')+' ÷ {m2}',k=>(k.T-f2(k))/k.m2]};if(r)E2.f2=['F_T − m_2 a','{T} − {m2} × {a}',k=>k.T-k.m2*k.a];
  const E3={F:['m_1 a + F_T'+(r?' + f_1':''),'{m1} × {a} + {T}'+(r?' + {f1}':''),k=>k.m1*k.a+k.T+f1(k)],T:['F'+b+' − m_1 a','{F}'+(r?' − {f1}':'')+' − {m1} × {a}',k=>k.F-f1(k)-k.m1*k.a],a:['(F − F_T'+b+') ÷ m_1','({F} − {T}'+(r?' − {f1}':'')+') ÷ {m1}',k=>(k.F-k.T-f1(k))/k.m1],m1:['(F − F_T'+b+') ÷ a','({F} − {T}'+(r?' − {f1}':'')+') ÷ {a}',k=>(k.F-k.T-f1(k))/k.a]};if(r)E3.f1=['F − F_T − m_1 a','{F} − {T} − {m1} × {a}',k=>k.F-k.T-k.m1*k.a];
  eqs=[lin('F'+a+' = (m_1 + m_2)a',['F','m1','m2','a',...fv],k=>[k.F-f1(k)-f2(k),(k.m1+k.m2)*k.a,Math.abs(k.F)],E1),lin('F_T'+c+' = m_2 a',['T','m2','a'].concat(r?['f2']:[]),k=>[k.T-f2(k),k.m2*k.a,Math.abs(k.T)],E2),lin('F − F_T'+b+' = m_1 a',['F','T','m1','a'].concat(r?['f1']:[]),k=>[k.F-k.T-f1(k),k.m1*k.a,Math.abs(k.F)],E3)];
  eqs.push(lin('F_T ÷ m_2 = F ÷ (m_1 + m_2)',r?['none']:['T','m2','F','m1'],k=>[k.T*(k.m1+k.m2),k.F*k.m2],{T:['F m_2 ÷ (m_1 + m_2)','{F} × {m2} ÷ ({m1} + {m2})',k=>k.F*k.m2/(k.m1+k.m2)],F:['F_T(m_1 + m_2) ÷ m_2','{T} × ({m1} + {m2}) ÷ {m2}',k=>k.T*(k.m1+k.m2)/k.m2],m1:['F m_2 ÷ F_T − m_2','{F} × {m2} ÷ {T} − {m2}',k=>k.F*k.m2/k.T-k.m2],m2:['F_T m_1 ÷ (F − F_T)','{T} × {m1} ÷ ({F} − {T})',k=>k.T*k.m1/(k.F-k.T)]}));if(r)eqs.pop();
  if(r)R.push([k=>neg(k.f1)||neg(k.f2),'A friction force would be negative. Check your numbers.','تصبح إحدى قوى الاحتكاك سالبة. راجع الأعداد.'],[k=>k.f1+k.f2>1e-9&&(neg(k.vi)||neg(k.vf)||k.a<-1e-9&&k.vi===0),'Friction acts to the left, so the objects must move to the right. Friction cannot start a motion or push them back.','الاحتكاك نحو اليسار، فيجب أن يتحرك الجسمان نحو اليمين. لا يستطيع الاحتكاك أن يبدأ الحركة أو يدفعهما إلى الخلف.'])}
 else {const h=y==='hang';vars=[m1,m2].concat(r?[V_('f1','f','Friction on object 1','الاحتكاك على الجسم 1','force',{min0:true})]:[],[A,T,vG({val:'9.8'}),...mot]);const f=k=>r?k.f1:0,F=r?' − f':'',P=r?' − {f1}':'';
  const hang2=lin('m_2 g − F_T = m_2 a',['m2','g','T','a'],k=>[k.m2*k.g-k.T,k.m2*k.a,k.m2*k.g],{T:['m_2(g − a)','{m2} × ({g} − {a})',k=>k.m2*(k.g-k.a)],a:['g − F_T ÷ m_2','{g} − {T} ÷ {m2}',k=>k.g-k.T/k.m2],m2:['F_T ÷ (g − a)','{T} ÷ ({g} − {a})',k=>k.T/(k.g-k.a)],g:['a + F_T ÷ m_2','{a} + {T} ÷ {m2}',k=>k.a+k.T/k.m2]});
  if(h)eqs=[lin('(m_2 − m_1)g = (m_1 + m_2)a',['m1','m2','g','a'],k=>[(k.m2-k.m1)*k.g,(k.m1+k.m2)*k.a,k.m2*k.g],{a:['(m_2 − m_1)g ÷ (m_1 + m_2)','({m2} − {m1}) × {g} ÷ ({m1} + {m2})',k=>(k.m2-k.m1)*k.g/(k.m1+k.m2)],g:['(m_1 + m_2)a ÷ (m_2 − m_1)','({m1} + {m2}) × {a} ÷ ({m2} − {m1})',k=>(k.m1+k.m2)*k.a/(k.m2-k.m1)],m1:['m_2(g − a) ÷ (g + a)','{m2} × ({g} − {a}) ÷ ({g} + {a})',k=>k.m2*(k.g-k.a)/(k.g+k.a)],m2:['m_1(g + a) ÷ (g − a)','{m1} × ({g} + {a}) ÷ ({g} − {a})',k=>k.m1*(k.g+k.a)/(k.g-k.a)]}),
    lin('F_T − m_1 g = m_1 a',['T','m1','g','a'],k=>[k.T-k.m1*k.g,k.m1*k.a,k.T],{T:['m_1(g + a)','{m1} × ({g} + {a})',k=>k.m1*(k.g+k.a)],a:['F_T ÷ m_1 − g','{T} ÷ {m1} − {g}',k=>k.T/k.m1-k.g],m1:['F_T ÷ (g + a)','{T} ÷ ({g} + {a})',k=>k.T/(k.g+k.a)],g:['F_T ÷ m_1 − a','{T} ÷ {m1} − {a}',k=>k.T/k.m1-k.a]}),hang2,
    lin('F_T = 2m_1 m_2 g ÷ (m_1 + m_2)',['T','m1','m2','g'],k=>[k.T*(k.m1+k.m2),2*k.m1*k.m2*k.g],{g:['F_T(m_1 + m_2) ÷ (2m_1 m_2)','{T} × ({m1} + {m2}) ÷ (2 × {m1} × {m2})',k=>k.T*(k.m1+k.m2)/(2*k.m1*k.m2)],m1:['F_T m_2 ÷ (2m_2 g − F_T)','{T} × {m2} ÷ (2 × {m2} × {g} − {T})',k=>k.T*k.m2/(2*k.m2*k.g-k.T)],m2:['F_T m_1 ÷ (2m_1 g − F_T)','{T} × {m1} ÷ (2 × {m1} × {g} − {T})',k=>k.T*k.m1/(2*k.m1*k.g-k.T)]})];
  else{const E={a:['(m_2 g'+F+') ÷ (m_1 + m_2)','({m2} × {g}'+P+') ÷ ({m1} + {m2})',k=>(k.m2*k.g-f(k))/(k.m1+k.m2)],g:[(r?'((m_1 + m_2)a + f)':'(m_1 + m_2)a')+' ÷ m_2',(r?'(({m1} + {m2}) × {a} + {f1})':'({m1} + {m2}) × {a}')+' ÷ {m2}',k=>((k.m1+k.m2)*k.a+f(k))/k.m2],m1:['(m_2 g'+F+') ÷ a − m_2','({m2} × {g}'+P+') ÷ {a} − {m2}',k=>(k.m2*k.g-f(k))/k.a-k.m2],m2:[(r?'(m_1 a + f)':'m_1 a')+' ÷ (g − a)',(r?'({m1} × {a} + {f1})':'{m1} × {a}')+' ÷ ({g} − {a})',k=>(k.m1*k.a+f(k))/(k.g-k.a)]},E1={T:['m_1 a'+(r?' + f':''),'{m1} × {a}'+(r?' + {f1}':''),k=>k.m1*k.a+f(k)],a:[(r?'(F_T − f)':'F_T')+' ÷ m_1',(r?'({T} − {f1})':'{T}')+' ÷ {m1}',k=>(k.T-f(k))/k.m1],m1:[(r?'(F_T − f)':'F_T')+' ÷ a',(r?'({T} − {f1})':'{T}')+' ÷ {a}',k=>(k.T-f(k))/k.a]};
   if(r){E.f1=['m_2 g − (m_1 + m_2)a','{m2} × {g} − ({m1} + {m2}) × {a}',k=>k.m2*k.g-(k.m1+k.m2)*k.a];E1.f1=['F_T − m_1 a','{T} − {m1} × {a}',k=>k.T-k.m1*k.a]}
   eqs=[lin('m_2 g'+F+' = (m_1 + m_2)a',['m1','m2','g','a'].concat(r?['f1']:[]),k=>[k.m2*k.g-f(k),(k.m1+k.m2)*k.a,k.m2*k.g],E),lin('F_T'+F+' = m_1 a',['T','m1','a'].concat(r?['f1']:[]),k=>[k.T-f(k),k.m1*k.a,Math.abs(k.T)],E1),hang2];
   if(!r)eqs.push(lin('F_T = m_1 m_2 g ÷ (m_1 + m_2)',['T','m1','m2','g'],k=>[k.T*(k.m1+k.m2),k.m1*k.m2*k.g],{g:['F_T(m_1 + m_2) ÷ (m_1 m_2)','{T} × ({m1} + {m2}) ÷ ({m1} × {m2})',k=>k.T*(k.m1+k.m2)/(k.m1*k.m2)],m1:['F_T m_2 ÷ (m_2 g − F_T)','{T} × {m2} ÷ ({m2} × {g} − {T})',k=>k.T*k.m2/(k.m2*k.g-k.T)],m2:['F_T m_1 ÷ (m_1 g − F_T)','{T} × {m1} ÷ ({m1} × {g} − {T})',k=>k.T*k.m1/(k.m1*k.g-k.T)]}))}
  R.push([k=>neg(k.T),'A rope can only pull. Here it would be loose.','الحبل يشد فقط. سيكون هنا مرتخيًا.'],[k=>neg(k.g),'g would be negative. Check your numbers.','تصبح g سالبة. راجع الأعداد.']);
  if(r)R.push([k=>neg(k.f1),'The friction would be negative. Check your numbers.','يصبح الاحتكاك سالبًا. راجع الأعداد.'],[k=>k.f1>1e-9&&(neg(k.vi)||neg(k.vf)||k.a<-1e-9&&(k.vi===0||k.vi===undefined)),'The friction is bigger than the weight of object 2, so the objects stay at rest.','الاحتكاك أكبر من وزن الجسم 2، فيبقى الجسمان ساكنين.'])}
 eqs.push(...accEqs());return {vars,eqs,cfg:{y,floor,r},...rules(...R)}}
const vF=(id,s,en,ar,q,x)=>V_(id,s,en,ar,q,{min0:true,...x});

const EXK=[
 {id:'net',name:{en:'Net force along a line',ar:'محصلة القوى على خط مستقيم'},find:'a',setup:netSetup,vars:[],eqs:[],moreName:{en:'Weight',ar:'الوزن'},
  hint:two({en:'Right is positive. A force to the left has a minus sign.',ar:'اليمين موجب. القوة نحو اليسار إشارتها سالبة.'},REST),
  opts:[{id:'n',name:{en:'How many pushes and pulls',ar:'عدد قوى الدفع والسحب'},def:'2',list:[['1',{en:'One force',ar:'قوة واحدة'}],['2',{en:'Two forces',ar:'قوتان'}],['3',{en:'Three forces',ar:'ثلاث قوى'}],['4',{en:'Four forces',ar:'أربع قوى'}]]},
   {id:'fr',name:{en:'Friction',ar:'الاحتكاك'},list:[['no',{en:'No friction',ar:'لا يوجد احتكاك'}],['yes',{en:'With friction',ar:'يوجد احتكاك'}]]}],
  trivial:k=>Math.abs(k.t)<1e-9,order:k=>k.t,
  note:(S,L,f)=>{const k=S[S.length-1].k,o=twoNote(S,L,f);if(Math.abs(k.Fn)<1e-9)o.push(L==='ar'?'القوى متزنة، لذلك تبقى السرعة ثابتة. قد يكون الجسم ساكنًا أو متحركًا.':'The forces balance, so the velocity stays the same. The object can be at rest or moving.');else if(k.f>1e-9&&k.a<-1e-9&&k.vi===undefined)o.push(L==='ar'?'يصح هذا فقط إذا كان الجسم متحركًا. إذا كان ساكنًا فإنه يبقى ساكنًا.':'This is true only if the object is already moving. If it is at rest, it stays at rest.');return o},
  eg:[{story:{en:'Two students push a 40 kg box to the right with 70 N and 50 N. Find its acceleration.',ar:'يدفع طالبان صندوقًا كتلته 40 kg نحو اليمين بقوتين 70 N و 50 N. أوجد تسارعه.'},v:{F1:'70 N',F2:'50 N',m:'40 kg'},find:'a'},
   {story:{en:'In a tug of war one team pulls right with 900 N and the other pulls left with 960 N. Find the net force.',ar:'في لعبة شد الحبل يسحب فريق نحو اليمين بقوة 900 N ويسحب الآخر نحو اليسار بقوة 960 N. أوجد القوة المحصلة.'},v:{F1:'900 N',F2:'-960 N'},find:'Fn'},
   {story:{en:'A 1200 kg car starts from rest. The engine pushes with 4.5 kN and the friction is 900 N. How fast is it after 8 s?',ar:'تنطلق سيارة كتلتها 1200 kg من السكون. قوة دفع المحرك 4.5 kN والاحتكاك 900 N. ما سرعتها بعد 8 s؟'},o:{n:'1',fr:'yes'},v:{F1:'4.5 kN',f:'900 N',m:'1200 kg',vi:'0 m/s',t:'8 s'},find:'vf'},
   {story:{en:'A 0.15 kg ball moving at 20 m/s is stopped in 0.05 s. What force stops it?',ar:'كرة كتلتها 0.15 kg تتحرك بسرعة 20 m/s وتتوقف خلال 0.05 s. ما القوة التي توقفها؟'},o:{n:'1'},v:{m:'0.15 kg',vi:'20 m/s',vf:'0 m/s',t:'0.05 s'},find:'F1'}]},
 {id:'vert',name:{en:'Up and down: elevator, rope, rocket',ar:'إلى أعلى وأسفل: مصعد، حبل، صاروخ'},find:'F',setup:vertSetup,vars:[],eqs:[],moreName:MOTION,
  hint:{en:'Up is positive. Slowing down on the way up: a is negative. Constant velocity: a = 0.',ar:'الأعلى موجب. عند التباطؤ أثناء الصعود يكون a سالبًا. عند السرعة الثابتة a = 0.'},
  opts:[{id:'up',name:{en:'What holds the object',ar:'ما الذي يحمل الجسم'},list:[['scale',{en:'A scale in an elevator',ar:'ميزان داخل مصعد'}],['rope',{en:'A rope or cable',ar:'حبل أو سلك'}],['rocket',{en:'A rocket engine',ar:'محرك صاروخ'}],['table',{en:'A table, with another force',ar:'طاولة مع قوة أخرى'}]]},{id:'p',name:{en:'Where',ar:'المكان'},list:places('g')}],
  trivial:k=>Math.abs(k.t)<1e-9,order:k=>k.t,
  note:(S,L,f,K)=>{const k=S[S.length-1].k,o=twoNote(S,L,f);if(K.cfg.up==='scale'&&k.a!==undefined&&k.F!==undefined&&k.Fg)o.push(Math.abs(k.a)<1e-9?(L==='ar'?'قراءة الميزان تساوي الوزن الحقيقي لأن a = 0.':'The scale shows the real weight because a = 0.'):k.F<1e-9?(L==='ar'?'يسقط الشخص والميزان معًا، لذلك يقرأ الميزان 0. ما زالت الجاذبية تؤثر في الشخص.':'The person and the scale fall together, so the scale reads 0. Gravity still pulls the person.'):(L==='ar'?`يقرأ الميزان ${k.a>0?'أكثر':'أقل'} من الوزن الحقيقي ${xN(k.Fg)} N لأن التسارع إلى ${k.a>0?'أعلى':'أسفل'}.`:`The scale reads ${k.a>0?'more':'less'} than the real weight, ${xN(k.Fg)} N, because the acceleration is ${k.a>0?'up':'down'}.`));return o},
  eg:[{story:{en:'A 65 kg teacher stands on a scale in an elevator that speeds up at 1.5 m/s² going up. What does the scale read?',ar:'يقف معلم كتلته 65 kg على ميزان داخل مصعد يتسارع إلى أعلى بمقدار 1.5 m/s². ما قراءة الميزان؟'},v:{m:'65 kg',a:'1.5 m/s²',g:'9.8 m/s²'},find:'F'},
   {story:{en:'A rope lifts a 25 kg bucket from rest to 3 m/s in 2 s. Find the tension.',ar:'يرفع حبل دلوًا كتلته 25 kg من السكون إلى سرعة 3 m/s خلال 2 s. أوجد قوة الشد.'},o:{up:'rope'},v:{m:'25 kg',vi:'0 m/s',vf:'3 m/s',t:'2 s',g:'9.8 m/s²'},find:'F'},
   {story:{en:'A 500 t rocket has a thrust of 7.4 MN. Find its acceleration at the start.',ar:'صاروخ كتلته 500 t وقوة دفعه 7.4 MN. أوجد تسارعه عند الانطلاق.'},o:{up:'rocket'},v:{m:'500 t',F:'7.4 MN',g:'9.8 m/s²'},find:'a'},
   {story:{en:'A 6 kg box lies on a table. A hand pushes down on it with 20 N. How hard does the table push up?',ar:'صندوق كتلته 6 kg على طاولة. تضغط عليه يد إلى أسفل بقوة 20 N. ما القوة التي تدفع بها الطاولة إلى أعلى؟'},o:{up:'table'},v:{m:'6 kg',F2:'-20 N',a:'0 m/s²',g:'9.8 m/s²'},find:'F'}]},
 {id:'weight',name:{en:'Weight and mass',ar:'الوزن والكتلة'},find:'Fg',setup:weightSetup,vars:[],eqs:[],hint:{en:'The mass is the same everywhere. The weight changes with g.',ar:'الكتلة لا تتغير من مكان إلى آخر. يتغير الوزن مع g.'},
  opts:[{id:'p',name:{en:'Where',ar:'المكان'},list:places('g')},{id:'p2',name:{en:'Compare with a second place',ar:'قارن بمكان ثانٍ'},list:[['none',{en:'No second place',ar:'لا يوجد مكان ثانٍ'}]].concat(places('g2'))}],
  eg:[{story:{en:'A school bag has a mass of 7.5 kg. What is its weight on Earth?',ar:'كتلة حقيبة مدرسية 7.5 kg. ما وزنها على الأرض؟'},v:{m:'7.5 kg',g:'9.8 N/kg'},find:'Fg'},
   {story:{en:'An astronaut weighs 735 N on Earth. What is the weight on the Moon?',ar:'وزن رائد فضاء 735 N على الأرض. ما وزنه على القمر؟'},o:{p2:'moon'},v:{Fg:'735 N',g:'9.8 N/kg',g2:'1.6 N/kg'},find:'W2'},
   {story:{en:'A 2 kg rock weighs 17.8 N on another planet. Find g there.',ar:'صخرة كتلتها 2 kg وزنها 17.8 N على كوكب آخر. أوجد g هناك.'},o:{p:'own'},v:{m:'2 kg',Fg:'17.8 N'},find:'g'}]},
 {id:'drag',name:{en:'Falling with air resistance',ar:'السقوط مع مقاومة الهواء'},find:'a',hint:{en:'Down is positive here. A slowing parachute: a is negative.',ar:'الأسفل موجب هنا. إذا كانت المظلة تتباطأ يكون a سالبًا.'},
  opts:[{id:'ev',name:{en:'The moment',ar:'اللحظة'},list:[['any',{en:'Any moment of the fall',ar:'أي لحظة أثناء السقوط'}],['term',{en:'At terminal velocity',ar:'عند السرعة الحدية'},{a:'0'}]]},{id:'p',name:{en:'Where',ar:'المكان'},list:places('g')}],
  vars:[vMass(),vW(),V_('Fd','F_d','Air resistance (drag)','مقاومة الهواء','force',{min0:true}),vNet(),vA(),vG({val:'9.8'})],
  eqs:[wEq(),sum('Fn','F_net',[['Fg',1,'F_g'],['Fd',-1,'F_d']]),second(),lin('F_d = m(g − a)',['Fd','m','g','a'],k=>[k.Fd,k.m*(k.g-k.a),k.m*k.g],{m:['F_d ÷ (g − a)','{Fd} ÷ ({g} − {a})',k=>k.Fd/(k.g-k.a)],g:['F_d ÷ m + a','{Fd} ÷ {m} + {a}',k=>k.Fd/k.m+k.a]})],
  ...rules(MASS,[k=>neg(k.g)||neg(k.Fg),'g would be negative. Check the signs: down is positive here.','تصبح g سالبة. راجع الإشارات: الأسفل موجب هنا.'],[k=>neg(k.Fd),'An object that only falls cannot speed up faster than g. Check a.','الجسم الساقط لا يتسارع أكثر من g. راجع a.']),
  note:(S,L)=>{const k=S[0].k;return Math.abs(k.a)<1e-9?[L==='ar'?'مقاومة الهواء تساوي الوزن، لذلك a = 0. ما زال الجسم يسقط، لكن بسرعة ثابتة.':'The drag equals the weight, so a = 0. The object still falls, at a constant velocity.']:k.a<0?[L==='ar'?'مقاومة الهواء أكبر من الوزن. ما زال الجسم ينزل، لكنه يتباطأ.':'The drag is bigger than the weight. The object still moves down, but it slows down.']:[]},
  eg:[{story:{en:'A 70 kg skydiver falls. At one moment the drag is 480 N. Find the acceleration.',ar:'يسقط مظلي كتلته 70 kg. في لحظة ما تكون مقاومة الهواء 480 N. أوجد تسارعه.'},v:{m:'70 kg',Fd:'480 N',g:'9.8 m/s²'},find:'a'},
   {story:{en:'A raindrop with a mass of 4 mg falls at terminal velocity. How big is the drag?',ar:'تسقط قطرة مطر كتلتها 4 mg بالسرعة الحدية. ما مقدار مقاومة الهواء؟'},o:{ev:'term'},v:{m:'4 mg',a:'0 m/s²',g:'9.8 m/s²'},find:'Fd'},
   {story:{en:'A parachute opens. The 90 kg jumper now slows down at 6 m/s². How big is the drag?',ar:'تنفتح مظلة فيتباطأ القافز الذي كتلته 90 kg بمقدار 6 m/s². ما مقدار مقاومة الهواء؟'},v:{m:'90 kg',a:'-6 m/s²',g:'9.8 m/s²'},find:'Fd'}]},
 {id:'join',name:{en:'Two objects joined together',ar:'جسمان متصلان'},find:'a',setup:joinSetup,vars:[],eqs:[],moreName:MOTION,
  hint:{en:'Both objects have the same a. It is positive to the right, or when object 2 goes down. Blocks that touch work the same way: F_T is then the push between them.',ar:'للجسمين التسارع a نفسه. يكون موجبًا نحو اليمين، أو عندما ينزل الجسم 2. الجسمان المتلامسان يعملان بالطريقة نفسها: F_T هي قوة الدفع بينهما.'},
  opts:[{id:'ar',name:{en:'Set-up',ar:'الترتيب'},list:JOIN}],trivial:k=>Math.abs(k.t)<1e-9,order:k=>k.t,note:(S,L,f)=>twoNote(S,L,f),
  eg:[{story:{en:'A 30 N force pulls block 1 (4 kg). A rope joins it to block 2 (2 kg) on a smooth floor. Find the tension in the rope.',ar:'تسحب قوة 30 N الجسم 1 (4 kg). يربطه حبل بالجسم 2 (2 kg) على أرض ملساء. أوجد قوة الشد في الحبل.'},v:{F:'30 N',m1:'4 kg',m2:'2 kg'},find:'T'},
   {story:{en:'Masses of 3 kg and 5 kg hang over a pulley. Find their acceleration.',ar:'كتلتان 3 kg و 5 kg معلقتان ببكرة. أوجد تسارعهما.'},o:{ar:'hang'},v:{m1:'3 kg',m2:'5 kg',g:'9.8 m/s²'},find:'a'},
   {story:{en:'A 6 kg block on a table is pulled by a hanging 2 kg block. The friction is 8 N. Starting from rest, how long does it take to move 1 m?',ar:'جسم كتلته 6 kg على طاولة يسحبه جسم معلق كتلته 2 kg. الاحتكاك 8 N. كم من الزمن يحتاج ليتحرك 1 m من السكون؟'},o:{ar:'tabler'},v:{m1:'6 kg',m2:'2 kg',f1:'8 N',vi:'0 m/s',dx:'1 m',g:'9.8 m/s²'},find:'t'}]},
 {id:'pair',name:{en:'Two objects push each other',ar:'جسمان يدفع كل منهما الآخر'},find:'aB',moreName:{en:'Speeds after the push, from rest',ar:'السرعتان بعد الدفع، من السكون'},
  hint:{en:'The two forces have the same size and opposite directions. Type sizes, without minus signs.',ar:'القوتان متساويتان في المقدار ومتعاكستان في الاتجاه. اكتب المقادير من دون إشارة سالبة.'},
  vars:[vF('F','F','Force on each object','القوة على كل جسم','force'),vF('mA','m_A','Mass of A','كتلة A','mass'),vF('aA','a_A','Acceleration of A','تسارع A','acc'),vF('mB','m_B','Mass of B','كتلة B','mass'),vF('aB','a_B','Acceleration of B','تسارع B','acc'),vF('t','t','Time of the push','زمن الدفع','time',{group:'more'}),vF('wA','v_A','Speed of A after','سرعة A بعد الدفع','vel',{group:'more'}),vF('wB','v_B','Speed of B after','سرعة B بعد الدفع','vel',{group:'more'})],
  eqs:[prod('F','F','mA','m_A','aA','a_A',null,' '),prod('F','F','mB','m_B','aB','a_B',null,' '),...[['a','a'],['w','v']].map(([q,s])=>{const A=q+'A',B=q+'B',a=s+'_A',b=s+'_B';return lin(`m_A ${a} = m_B ${b}`,['mA',A,'mB',B],k=>[k.mA*k[A],k.mB*k[B]],{mA:[`m_B ${b} ÷ ${a}`,`{mB} × {${B}} ÷ {${A}}`,k=>k.mB*k[B]/k[A]],[A]:[`m_B ${b} ÷ m_A`,`{mB} × {${B}} ÷ {mA}`,k=>k.mB*k[B]/k.mA],mB:[`m_A ${a} ÷ ${b}`,`{mA} × {${A}} ÷ {${B}}`,k=>k.mA*k[A]/k[B]],[B]:[`m_A ${a} ÷ m_B`,`{mA} × {${A}} ÷ {mB}`,k=>k.mA*k[A]/k.mB]})}),prod('wA','v_A','aA','a_A','t','t',null,' '),prod('wB','v_B','aB','a_B','t','t',null,' ')],
  ...rules(MASS,TIME),
  note:(S,L)=>[L==='ar'?'تؤثر القوتان في جسمين مختلفين، لذلك لا تلغي إحداهما الأخرى.':'The two forces act on different objects, so they do not cancel.'],
  eg:[{story:{en:'Two skaters push each other with 120 N. A has a mass of 80 kg and B has a mass of 50 kg. Find the acceleration of B.',ar:'يدفع متزلجان أحدهما الآخر بقوة 120 N. كتلة A تساوي 80 kg وكتلة B تساوي 50 kg. أوجد تسارع B.'},v:{F:'120 N',mA:'80 kg',mB:'50 kg'},find:'aB'},
   {story:{en:'A 70 kg student jumps and falls at 9.8 m/s². What acceleration does the student give Earth (6×10^24 kg)?',ar:'يقفز طالب كتلته 70 kg ويسقط بتسارع 9.8 m/s². ما التسارع الذي يعطيه للأرض (6×10²⁴ kg)؟'},v:{mA:'70 kg',aA:'9.8 m/s²',mB:'6×10^24 kg'},find:'aB'},
   {story:{en:'Two boats push off from rest. Boat A (150 kg) moves away at 1.2 m/s. Boat B moves away at 0.8 m/s. Find the mass of B.',ar:'يدفع قاربان أحدهما الآخر من السكون. يبتعد القارب A (150 kg) بسرعة 1.2 m/s ويبتعد القارب B بسرعة 0.8 m/s. أوجد كتلة B.'},v:{mA:'150 kg',wA:'1.2 m/s',wB:'0.8 m/s'},find:'mB'}]}];

/* THE PICTURE: one layout in "drawing units" that the 2D and the 3D scene share. It changes its scale to fit every number. */
let XF=null,FS=null;
const zv=v=>v===undefined?0:v,has=v=>v!==undefined&&isFinite(v);
const plain=s=>s.replace(/_(\d)/g,(m,d)=>'₀₁₂₃₄₅₆₇₈₉'[d]).replace(/_/g,'');
const fc=(C,q)=>q==='g'?(C.brass||'#B8913A'):q==='n'?(C.ok||'#1E8A55'):q==='f'?(C.hot||'#D9534F'):q==='net'?(C.dark?'#C9A0F0':'#7A3FB0'):(C.a||'#2F6FD0');
const F_=(s,v,ax,ay,c,x)=>({s,v,ax,ay,c,...x});   // a force: symbol, signed size, direction of + (ax, ay), colour
function placeName(K,id,g){const p=PLACES.find(q=>q[0]===id);return p&&Math.abs(+p[2]-zv(g))<1e-9?p[1]:null}
function exScene(kind,sols,K){
 const k=sols[sols.length-1].k,id=kind.id,cfg=K.cfg||{},B=[],X={id:(XF?XF.id:0)+1,kind:id,cfg,k,ruler:null};
 const mv=has(k.a)&&id!=='drag'&&id!=='pair'&&id!=='weight',fr=cfg.fr||cfg.r;
 let a=mv?k.a:0,T=has(k.t)&&k.t>0?k.t:4,vi=has(k.vi)?k.vi:has(k.vf)&&mv?k.vf-a*T:0;
 if(fr&&a<0){if(!has(k.vi)&&!has(k.vf))vi=-a*T;T=Math.min(T,vi>0?-vi/a:T)}
 X.known=has(k.vi)||has(k.vf);X.mv=mv;X.a=a;X.vi=vi;X.T=T;X.x=t=>vi*t+.5*a*t*t;X.v=t=>vi+a*t;
 let lo=Math.min(0,X.x(T)),hi=Math.max(0,X.x(T));if(a&&-vi/a>0&&-vi/a<T){lo=Math.min(lo,X.x(-vi/a));hi=Math.max(hi,X.x(-vi/a))}
 X.still=!(hi-lo>1e-12*(Math.abs(vi)*T+Math.abs(a)*T*T)&&hi-lo>0);X.span=X.still?10:hi-lo;X.lo=lo;X.hi=X.still?lo+10:hi;
 X.xu=X.span>=5000?['km',1e3]:X.span<.5?(X.span<.005?['mm',.001]:['cm',.01]):['m',1];X.rate=T>=2.5&&T<=12?1:T/6;
 const net={s:'F_net',v:k.Fn};
 if(id==='net'){const f=[];for(let i=1;i<=cfg.n;i++)if(has(k['F'+i]))f.push(F_(cfg.n>1?'F_'+i:'F_1',k['F'+i],1,0,'p'));if(cfg.fr&&has(k.f))f.push(F_('f',k.f,-1,0,'f'));
  B.push({type:'box',w:4,h:3.6,m:k.m,at:u=>[6+u*14,0],f,wt:has(k.Fg)?k.Fg:undefined,net:F_('F_net',k.Fn,1,0,'net')});X.rect=[-7,33,-2.4,9.5];X.floor=[-60,100];X.ruler=[6,14,'x']}
 else if(id==='vert'){const up=cfg.up,f=[F_(cfg.s,k.F,0,1,'n')];if(up==='table')f.push(F_('F_2',k.F2,0,1,'p'));f.push(F_('F_g',k.Fg,0,-1,'g'));
  const go=!X.still;B.push({type:up,w:up==='rocket'?2.6:3.4,h:up==='rocket'?6:up==='scale'?6:3,m:k.m,at:u=>[0,go?7+u*11:9],f,net:F_('F_net',k.Fn,0,1,'net')});X.rect=[-13,12,0,28];X.floor=[-60,60];if(go)X.ruler=[7,11,'y']}
 else if(id==='weight'){const one=(g,W,s,p,i)=>{if(!has(W)&&!has(g))return;B.push({type:'hang',w:3,h:3,m:k.m,at:()=>[cfg.b?(i?8:-8):0,8],f:[F_(s,W,0,-1,'g')],g,place:p})};one(k.g,k.Fg,'F_g',placeName(K,cfg.p,k.g),0);if(cfg.b)one(k.g2,k.W2,'F_g2',placeName(K,cfg.p2,k.g2),1);X.rect=cfg.b?[-15,17,-1.6,17]:[-10,12,-1.6,17];X.floor=[-60,60]}
 else if(id==='drag'){B.push({type:zv(k.m)>=30||!has(k.m)?'diver':'ball',chute:has(k.a)&&k.a<-1e-9,w:3,h:3,m:k.m,at:()=>[0,11],f:[F_('F_d',k.Fd,0,1,'f'),F_('F_g',k.Fg,0,-1,'g')],net:F_('F_net',k.Fn,0,-1,'net')});X.rect=[-11,11,0,25];X.wind=true;X.a=k.a}
 else if(id==='join'){const y=cfg.y,g=k.g;X.y=y;
  const T2=k.T;if(cfg.floor){const f1=[F_('F',k.F,1,0,'p')],f2=[F_('F_T',T2,1,0,'n')];f1.push(F_('F_T',T2,-1,0,'n'));if(cfg.r){if(has(k.f1))f1.push(F_('f_1',k.f1,-1,0,'f',{low:1}));if(has(k.f2))f2.push(F_('f_2',k.f2,-1,0,'f',{low:1}))}
   B.push({type:'box',n:'1',w:4,h:3.6,m:k.m1,at:u=>[15+u*8,0],f:f1},{type:'box',n:'2',w:4,h:3.6,m:k.m2,at:u=>[3+u*8,0],f:f2});X.rect=[-8,34,-2.4,7.5];X.floor=[-60,100];X.ruler=[15,8,'x']}
  else{const W1=has(k.m1)&&has(g)?k.m1*g:undefined,W2=has(k.m2)&&has(g)?k.m2*g:undefined;
   if(y==='hang'){B.push({type:'box',n:'1',w:3,h:3,m:k.m1,at:u=>[-4,9+(u-.5)*6],f:[F_('F_T',T2,0,1,'n'),F_('F_g1',W1,0,-1,'g')]},{type:'box',n:'2',w:3,h:3,m:k.m2,at:u=>[4,9-(u-.5)*6],f:[F_('F_T',T2,0,1,'n'),F_('F_g2',W2,0,-1,'g')]});X.rect=[-14,14,0,25]}
   else{const f1=[F_('F_T',T2,1,0,'n')];if(cfg.r&&has(k.f1))f1.push(F_('f',k.f1,-1,0,'f',{low:1}));B.push({type:'box',n:'1',w:3.6,h:3,m:k.m1,at:u=>[-13+u*6,12],f:f1},{type:'box',n:'2',w:3,h:3,m:k.m2,at:u=>[5,9.2-u*6],f:[F_('F_T',T2,0,1,'n'),F_('F_g2',W2,0,-1,'g')]});X.rect=[-21,14,0,19]}
   X.floor=[-60,60]}}
 else{const one=(n,s,m,q,c)=>({type:zv(m)>=20&&m<=200?'person':'box',n,w:3,h:5,m,at:null,f:[F_('F',k.F,s,0,c)],acc:q});const A=one('A',-1,k.mA,k.aA,'p'),D=one('B',1,k.mB,k.aB,'f'),aa=zv(k.aA),ab=zv(k.aB),s=Math.max(aa,ab)||1;
  X.T=has(k.t)&&k.t>0?k.t:1;X.rate=X.T/2.2;A.at=u=>[13.4-u*u*5*aa/s,0];D.at=u=>[16.6+u*u*5*ab/s,0];[A,D].forEach(b=>{if(b.type==='box'){b.h=3.6}});B.push(A,D);X.rect=[-3,33,-2.2,8.5];X.floor=[-60,100]}
 const all=[].concat(...B.map(b=>b.f.concat(b.net||[]))).filter(q=>has(q.v)),mx=Math.max(...all.map(q=>Math.abs(q.v)),0)||1,LM=id==='net'?9:id==='pair'?7.5:id==='vert'||id==='drag'?7.5:id==='weight'?6.4:cfg.floor?7:5.6;
 X.len=v=>Math.abs(v)<1e-9*mx?0:Math.max(1.3,Math.abs(v)/mx*LM);X.mx=mx;
 if(cfg.floor)X.len=(v,s)=>Math.abs(v)<1e-9*mx?0:Math.max(1.3,Math.abs(v)/mx*(s==='F_T'?3.7:8));
 X.B=B;return X}
/* where is everything at time t: u goes from 0 to 1 along the ruler. lo is the start of the scale */
const uOf=(X,t)=>X.kind==='pair'?t/X.T:X.still?0:(X.x(t)-X.lo)/X.span;
const uHang=(X,t)=>X.kind==='join'&&!X.cfg.floor?(X.still?.5:uOf(X,t)):uOf(X,t);
/* the arrows of one object, in drawing units: [x0, y0, dx, dy, length, force] */
function arrows(X,b,t){const [x,y]=b.at(uHang(X,t)),out=[],seen={};
 b.f.forEach(q=>{if(!has(q.v))return;const L=X.len(q.v,q.s);if(!L)return;const s=Math.sign(q.v),dx=q.ax*s,dy=q.ay*s,key=dx+','+dy,n=seen[key]=(seen[key]||0)+1,m=b.f.filter(o=>has(o.v)&&X.len(o.v,o.s)&&o.ax*Math.sign(o.v)===dx&&o.ay*Math.sign(o.v)===dy).length;
  if(dx)out.push([x+dx*b.w/2,q.low?y+.5:y+b.h*(m===1?.55:.55+(((m-1)/2)-(n-1))*(m>2?.36:.42)),dx,0,L,q,m===2&&n===2]);
  else out.push([x+(m>1?(n-1.5)*1.6:0),dy>0?y+b.h:y,0,dy,L,q])});
 if(b.net&&has(b.net.v)&&X.len(b.net.v)){const q=b.net,s=Math.sign(q.v),L=X.len(q.v);if(q.ax)out.push([x,y+b.h+2.6,s*q.ax,0,L,q]);else out.push([x+(X.kind==='vert'?6.4:5.4),y+b.h/2,0,s*q.ay,L,q])}
 return out}
const ruler=X=>{if(!X.ruler||X.still)return [];const [o,w,ax]=X.ruler,st=nice(X.span,ax==='y'?(innerWidth<860?3:6):Math.max(1,Math.round(w/(innerWidth<860?7:3.6)))),r=[];for(let v=Math.ceil(X.lo/st-1e-9)*st;v<=X.lo+X.span*1.0001;v+=st)r.push([ax,o+(v-X.lo)/X.span*w,lab_(v/X.xu[1])+' '+X.xu[0],Math.abs(v)<1e-9*X.span]);return r};
/* free part of the screen: the free-body diagrams stay outside it */
function free(V){const X=XF,n=X?X.B.length+(X.mv&&!X.still&&V.w>=640?1:0):1,wide=V.w>=640,tall=X&&X.rect[3]-X.rect[2]>12;
 if(wide){const w=Math.min(270,V.w*.3);return {r:[0,56,V.w-w-20,V.h-56-(V.h>420?14:0)],box:i=>{const h=Math.min(250,(V.h-20)/Math.max(2,n));return {x:V.w-w-10,y:10+i*h,w,h:h-8}}}}
 if(tall){const w=Math.min(138,V.w*.37),h=Math.min(170,(V.h-14)/n);return {r:[0,50,V.w-w-6,V.h-54],box:i=>({x:V.w-w-8,y:8+i*h,w,h:h-6})}}
 const h=Math.min(116,V.h*.4),x0=n>1?86:120,w=V.w-x0-8;return {r:[0,h+12,V.w,V.h-h-14],box:i=>({x:x0+i*w/n,y:8,w:w/n-(n>1?4:0),h})}}
/* free-body diagram: a dot, and one arrow for each force */
function fbd(x,bx,C,X,b,A){x.save();x.fillStyle=alpha2(C.surface||'#fff',.93);x.strokeStyle=alpha2(C.line||'#94a3b8',.9);x.lineWidth=1.2;x.beginPath();x.roundRect?x.roundRect(bx.x,bx.y,bx.w,bx.h,10):x.rect(bx.x,bx.y,bx.w,bx.h);x.fill();x.stroke();
 x.beginPath();x.rect(bx.x,bx.y,bx.w,bx.h);x.clip();x.fillStyle=C.ink;x.font=`700 13px ${A?uiFont:monoFont}`;x.textAlign='left';x.textBaseline='top';const nm=b.n||(b.place&&X.B.length>1?(A?b.place.ar:b.place.en):'');
 const f=b.f.filter(q=>has(q.v)&&X.len(q.v,q.s)),ex=[];if(X.kind==='net'){if(has(b.wt)&&b.wt>0)ex.push(F_('F_g',b.wt,0,-1,'g'),F_('F_N',b.wt,0,1,'n'))}if(X.kind==='weight'&&has(b.f[0].v))ex.push(F_('F_scale',b.f[0].v,0,1,'n'));const level=!ex.length&&f.length&&f.every(q=>q.ax);x.fillText((bx.w<175?(A?'القوى':'Forces'):level?(A?'القوى الأفقية':'Horizontal forces'):(A?'مخطط الجسم الحر':'Free-body diagram'))+(nm?': '+nm:''),bx.x+8,bx.y+7)
 const all=f.concat(ex),net=b.net&&has(b.net.v)?b.net:null,nh=net?24:4,cx=bx.x+bx.w/2,y0=bx.y+24,y1=bx.y+bx.h-nh,mx=Math.max(...all.map(q=>Math.abs(q.v)),1e-300),dirs={};
 all.forEach(q=>{const s=Math.sign(q.v),k=q.ax*s+','+q.ay*s;(dirs[k]=dirs[k]||[]).push(q)});
 const hor=(dirs['1,0']||[]).concat(dirs['-1,0']||[]).length,up=dirs['0,1'],dn=dirs['0,-1'];let cy=(y0+y1)/2;if(up&&!dn)cy=y1-14;if(dn&&!up)cy=y0+12;const H=up&&dn?(y1-y0)/2-8:y1-y0-28,W=bx.w/2-12;
 for(const k in dirs){const [dx,dy]=k.split(',').map(Number),L=dirs[k],gap=dx?Math.min(24,(y1-y0-8)/Math.max(1,L.length)):Math.min(44,bx.w/3);L.forEach((q,i)=>{const off=(i-(L.length-1)/2)*gap,l=Math.max(16,Math.abs(q.v)/mx*(dx?W-26:H)),c=fc(C,q.c);
   if(dx){arrow(x,cx,cy+off,cx+dx*l,cy+off,c,3);subText(x,q.s,cx+dx*(l+4),cy+off+5,14,c,dx>0?'left':'right')}else{arrow(x,cx+off,cy,cx+off,cy-dy*l,c,3);subText(x,q.s,cx+off+(L.length>1&&i===0?-8:8),cy-dy*l*.72+5,14,c,L.length>1&&i===0?'right':'left')}})}
 x.fillStyle=C.ink;x.beginPath();x.arc(cx,cy,5,0,6.3);x.fill();
 if(net){const v=net.v,z=Math.abs(v)<1e-9*mx,s=Math.sign(v),c=fc(C,'net'),y=bx.y+bx.h-9,tx='F_net = '+(z?'0':xN(Math.abs(v))+' N '+(net.ax?(s*net.ax>0?'→':'←'):(s*net.ay>0?'↑':'↓')));subText(x,bx.w<175&&!z&&xN(Math.abs(v)).length>6?tx.slice(8):tx,cx,y,bx.w<175?13:14,c,'center')}
 x.restore()}
const EXF={
 init(){FS={t:0,done:false};return FS},
 step(dt,P,S){if(!XF||S.done)return;S.t+=dt*XF.rate;if(S.t>=XF.T&&!XF.wind){S.t=XF.T;S.done=true}},
 badge(S,P,L){if(!XF)return'';const A=ar(L),X=XF,b=X.B[0],n=b&&b.net&&has(b.net.v)?b.net:null;
  if(X.kind==='weight')return A?'الكتلة ثابتة، والوزن يتغير مع g':'Same mass, the weight depends on g';if(X.kind==='pair')return A?'قوتان متساويتان ومتعاكستان، تسارعان مختلفان':'Equal and opposite forces, different accelerations';
  if(has(X.a)&&(X.mv||X.wind)&&Math.abs(X.a)<1e-9)return X.wind?(A?'متزنة: يسقط بسرعة ثابتة':'Balanced: it falls at constant velocity'):Math.abs(X.vi)>1e-9?(A?'متزنة: السرعة ثابتة':'Balanced: constant velocity'):(A?'متزنة: يبقى الجسم ساكنًا':'Balanced: it stays at rest');
  return has(X.a)&&(X.mv||X.wind)?'a = '+xN(X.a)+' m/s²':''},
 readout(S,P,L){if(!XF)return[];const A=ar(L),X=XF,o=[];if(X.mv&&!X.still){o.push([A?'الزمن t':'Time t',xN(Math.min(S.t,X.T))+' s'],[A?'السرعة v':'Velocity v',xN(X.v(S.t))+' m/s'],[X.kind==='vert'?(A?'الإزاحة Δy':'Displacement Δy'):(A?'الإزاحة Δx':'Displacement Δx'),xN(X.x(S.t))+' m'])}
  else [].concat(...X.B.map(b=>b.f)).filter((q,i,all)=>has(q.v)&&all.findIndex(z=>z.s===q.s)===i).slice(0,3).forEach(q=>o.push([plain(q.s),xN(q.v)+' N']));return o},
 hud(x,V,C,S,P,L){if(!XF)return;const X=XF,A=ar(L),f=free(V);X.B.forEach((b,i)=>fbd(x,f.box(i),C,X,b,A));
  if(X.mv&&!X.still&&V.w>=640){const n=60,k=Math.max(1,Math.round(n*S.t/X.T)),pts=[];for(let i=0;i<=k;i++){const t=S.t*i/k;pts.push([t,X.v(t)])}const bx=f.box(X.B.length);if(bx.y+bx.h<=V.h)vtGraph(x,{...bx,h:Math.min(bx.h,230)},C,X,pts,A)}
  if(X.kind==='weight')return;if(X.mv&&!X.still&&V.w>=640){x.save();x.textAlign='left';x.fillStyle=C.ink;x.font=`700 15px ${monoFont}`;const lo=V.h<300,nx=lo?92:12;x.fillText('t = '+xN(S.t)+' s',nx,lo?25:72);if(!X.known){x.fillStyle=C.muted;x.font=`600 13px ${A?uiFont:monoFont}`;x.fillText(X.vi?(A?'الرسم: يبدأ متحركًا':'Drawing: it starts in motion'):(A?'الرسم: يبدأ من السكون':'Drawing: it starts from rest'),nx,lo?44:92)}x.restore()}},
 draw2d(x,V,C,S){if(!XF)return;const X=XF,R=X.rect,f=free(V).r,s=Math.min(f[2]/(R[1]-R[0]),f[3]/(R[3]-R[2])),ox=f[0]+f[2]/2-(R[0]+R[1])/2*s,oy=f[1]+f[3]/2+(R[2]+R[3])/2*s,px=v=>ox+v*s,py=v=>oy-v*s,t=Math.min(S.t,X.wind?1e9:X.T),ink=C.ink,rect=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(px(a),py(b+h),w*s,h*s)},line=(a,b,c,d,w,c0)=>{x.strokeStyle=c0||ink;x.lineWidth=w||2;x.beginPath();x.moveTo(px(a),py(b));x.lineTo(px(c),py(d));x.stroke()},txt=(q,a,b,c,z,al)=>{x.font=`700 ${z||14}px ${monoFont}`;x.textAlign=al||'center';x.textBaseline='middle';const w=x.measureText(q).width+8,l=al==='left'?a-4:al==='right'?a-w+4:a-w/2;x.fillStyle=alpha2(C.surface||'#fff',.8);x.fillRect(l,b-9,w,18);x.fillStyle=c||ink;x.fillText(q,a,b)};
  x.save();if(X.floor)rect(X.floor[0],-1,X.floor[1]-X.floor[0],1,alpha2(ink,.16));
  ruler(X).forEach(([ax,p,q,z])=>{if(ax==='x'){line(p,-.1,p,-.8,2,z?C.brass:C.muted);txt(q,px(p),py(-1.5),z?ink:C.muted,12)}else{line(-6.6,p,-5.6,p,2,z?C.brass:C.muted);txt(q,px(-7),py(p),C.muted,12,'right')}});
  if(X.wind){x.strokeStyle=alpha2(C.muted,.5);x.lineWidth=2;for(let i=0;i<14;i++){const a=R[0]+1+(i*7.3)%(R[1]-R[0]-2),b=((i*5.1+S.t*14)%25);x.beginPath();x.moveTo(px(a),py(b));x.lineTo(px(a),py(b+1.6));x.stroke()}}
  const P0=X.B.map(b=>b.at(uHang(X,t)));
  if(X.kind==='join'){const [p,q]=P0,b=X.B;if(X.cfg.floor)line(q[0]+2,1.98,p[0]-2,1.98,3,C.muted);else if(X.y==='hang'){line(-4,p[1]+3,-4,21,3,C.muted);line(4,q[1]+3,4,21,3,C.muted);x.strokeStyle=C.muted;x.lineWidth=5;x.beginPath();x.arc(px(0),py(21),4*s,0,6.3);x.stroke();line(0,21,0,25,5,C.muted)}else{rect(-21,11.4,24,.6,C.muted);rect(-20,0,.7,11.4,C.muted);rect(1.6,0,.7,11.4,C.muted);line(p[0]+1.8,13.5,4,13.5,3,C.muted);line(5,12.4,5,q[1]+3,3,C.muted);x.strokeStyle=C.muted;x.lineWidth=4;x.beginPath();x.arc(px(4),py(12.5),1*s,0,6.3);x.stroke()}}
  X.B.forEach((b,i)=>{const [a,y]=P0[i],c=i?(C.brass||'#B8913A'):'#0A6A88';
   if(b.type==='scale'){x.strokeStyle=C.muted;x.lineWidth=3;x.strokeRect(px(a-3.6),py(y+7.4),7.2*s,8*s);rect(a-1.8,y-.5,3.6,.5,ink)}
   if(b.type==='rope')line(a,y+b.h,a,R[3],3,C.muted);if(b.type==='table'){rect(a-5,y-.6,10,.6,C.muted);rect(a-4.6,0,.6,y-.6,C.muted);rect(a+4,0,.6,y-.6,C.muted)}
   if(b.type==='hang'){line(a-3,16.4,a+3,16.4,4,C.muted);line(a,16.4,a,y+3,2,C.muted);rect(a-.8,13,1.6,2.4,C.muted)}
   if(b.type==='rocket'){rect(a-1.3,y,2.6,4.4,c);x.beginPath();x.moveTo(px(a-1.3),py(y+4.4));x.lineTo(px(a),py(y+6));x.lineTo(px(a+1.3),py(y+4.4));x.fill()}
   else if(['person','scale','diver'].includes(b.type)){const h=b.type==='diver'?3:b.h===6?5:b.h;x.fillStyle=c;x.beginPath();x.arc(px(a),py(y+h*.88),h*.12*s,0,6.3);x.fill();rect(a-h*.13,y+h*.36,h*.26,h*.38,c);rect(a-h*.12,y,h*.09,h*.38,ink);rect(a+h*.03,y,h*.09,h*.38,ink);if(b.chute){x.fillStyle=alpha2(C.brass||'#B8913A',.8);x.beginPath();x.arc(px(a),py(y+5.4),4*s,Math.PI,0);x.fill();line(a-4,y+5.4,a,y+2.4,1.5);line(a+4,y+5.4,a,y+2.4,1.5)}}
   else if(b.type==='ball'){x.fillStyle=c;x.beginPath();x.arc(px(a),py(y+1.5),1.5*s,0,6.3);x.fill()}
   else rect(a-b.w/2,y,b.w,b.h,c);
   const lb=(b.n?b.n+': ':'')+(has(b.m)?mass(b.m):'');if(lb&&(V.w>=640||b.n))txt(V.w<640&&!['person'].includes(b.type)?b.n:lb,b.type==='scale'?px(a+2.4):px(a),b.type==='scale'?py(y+.9):b.type==='person'?py(-1.5):b.type==='diver'||b.type==='rocket'||b.type==='ball'?py(y+1.4):py(y+b.h/2),ink,13);if(b.g&&b.place!==undefined)txt((b.place?(ar(foLang)?b.place.ar:b.place.en)+': ':'')+'g = '+xN(b.g),px(a),py(-.8),ink,13)});
  X.B.forEach(b=>arrows(X,b,t).forEach(([a,y,dx,dy,l,q,under])=>{const c=fc(C,q.c);arrow(x,px(a),py(y),px(a+dx*l),py(y+dy*l),c,5);const q0=V.w<640?plain(q.s):plain(q.s)+' = '+xN(Math.abs(q.v))+' N',e=[px(a+dx*l),py(y+dy*l)],w=(x.font=`700 13px ${monoFont}`,x.measureText(q0).width);const beside=under&&(V.w<640||V.h<300);if(dx&&beside)txt(q0,e[0]+dx*(w/2+10),e[1],c,13);else if(dx)txt(q0,Math.min(f[0]+f[2]-w/2-4,Math.max(w/2+4,q.c==='net'?px(a+dx*l/2):px(a)+dx*Math.max(l*s/2,w/2+8))),e[1]-15,c,13);else txt(q0,e[0]+(q.c==='net'||a>=0?9:-9),(e[1]+py(y))/2,c,13,q.c==='net'||a>=0?'left':'right')}));
  x.restore()}};
const small=()=>innerWidth<860,name3=q=>small()?plain(q.s):plain(q.s)+' = '+xN(Math.abs(q.v))+' N';   // on a phone the numbers are in the panel
const mass=m=>m>=1e5&&m<1e6?SolveKit.fmt(m/1e3,3)+' t':m>=.1||m===0?SolveKit.fmt(m,3)+' kg':m>=1e-4?SolveKit.fmt(m*1e3,3)+' g':m>=1e-7?SolveKit.fmt(m*1e6,3)+' mg':SolveKit.fmt(m,3)+' kg';
function vtGraph(x,B,C,X,pts,A){const all=[X.v(0),X.v(X.T)];x.save();x.fillStyle=C.surface||'#fff';x.beginPath();x.roundRect?x.roundRect(B.x,B.y,B.w,B.h,10):x.rect(B.x,B.y,B.w,B.h);x.fill();
 const pad={l:12,r:12,t:28,b:24},gx=B.x+pad.l,gy=B.y+pad.t,gw=B.w-pad.l-pad.r,gh=B.h-pad.t-pad.b;let [lo,hi]=range(all,true);if(hi-lo<1e-12){lo-=1;hi+=1}const X_=t=>gx+t/X.T*gw,Y=v=>gy+gh-(v-lo)/(hi-lo)*gh;
 x.strokeStyle=alpha2(C.line||'#94a3b8',.9);x.lineWidth=1.2;x.stroke();x.strokeStyle=alpha2(C.ink,.7);x.lineWidth=1.5;x.beginPath();x.moveTo(gx,gy);x.lineTo(gx,gy+gh);x.moveTo(gx,Y(0));x.lineTo(gx+gw,Y(0));x.stroke();
 x.strokeStyle=C.ok||'#1E8A55';x.lineWidth=3;x.beginPath();pts.forEach(([t,v],i)=>i?x.lineTo(X_(t),Y(v)):x.moveTo(X_(t),Y(v)));x.stroke();const p=pts[pts.length-1];x.fillStyle=C.ok||'#1E8A55';x.beginPath();x.arc(X_(p[0]),Y(p[1]),5,0,6.3);x.fill();
 x.font=`700 13px ${A?uiFont:monoFont}`;x.fillStyle=C.ink;x.textBaseline='top';x.textAlign='left';x.fillText(A?'السرعة مع الزمن':'Velocity–time',B.x+8,B.y+7);x.font=`600 13px ${monoFont}`;x.fillStyle=C.muted;x.textBaseline='bottom';x.fillText('v = '+xN(p[1])+' m/s',B.x+12,B.y+B.h-5);x.textAlign='right';x.fillText(xN(X.T)+' s',B.x+B.w-10,B.y+B.h-5);x.restore()}

/* 3D */
const G3={};
function bigArrow(TH,g){const m=new TH.MeshStandardMaterial({color:0xffffff,roughness:.6,emissiveIntensity:.12}),a=new TH.Group(),s=new TH.Mesh(new TH.CylinderGeometry(.17,.17,1,14),m),c=new TH.Mesh(new TH.ConeGeometry(.46,1.1,18),m);a.add(s,c);g.add(a);return {g:a,set(x,y,z,dx,dy,L,col){a.visible=L>0;if(!L)return;const h=Math.min(1.1,L*.55);a.position.set(x,y,z);a.rotation.set(0,0,dx?(dx>0?-Math.PI/2:Math.PI/2):dy>0?0:Math.PI);s.scale.set(1,L-h,1);s.position.y=(L-h)/2;c.scale.set(1,h/1.1,1);c.position.y=L-h/2;m.color.set(col);m.emissive.set(col)}}}
function crate(TH,b,col){const g=new TH.Group(),m=new TH.MeshStandardMaterial({color:col,roughness:.65}),q=new TH.Mesh(new TH.BoxGeometry(b.w,b.h,b.w*.8),m);q.position.y=b.h/2;g.add(q);const e=new TH.MeshStandardMaterial({color:new TH.Color(col).multiplyScalar(.6),roughness:.7}),w=.28,d=b.w*.8;
 [[0,w/2],[0,b.h-w/2]].forEach(([,y])=>[-1,1].forEach(s=>{const r=new TH.Mesh(new TH.BoxGeometry(b.w+.1,w,.12),e);r.position.set(0,y,s*d/2);g.add(r)}));[-1,1].forEach(s=>[-1,1].forEach(z=>{const r=new TH.Mesh(new TH.BoxGeometry(w,b.h,.12),e);r.position.set(s*(b.w/2-w/2+.05),b.h/2,z*d/2);g.add(r)}));return g}
function rod(TH,g,col,r){const m=new TH.Mesh(new TH.CylinderGeometry(r||.09,r||.09,1,10),new TH.MeshStandardMaterial({color:col}));g.add(m);return (x0,y0,x1,y1)=>{const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy);m.visible=L>.01;m.position.set((x0+x1)/2,(y0+y1)/2,0);m.scale.y=L;m.rotation.z=Math.atan2(dy,dx)-Math.PI/2}}
EXF.three={fov:()=>40,
 build(TH,sc,S,C){lights(TH,sc);G3.ground=new TH.Mesh(new TH.PlaneGeometry(900,600),new TH.MeshStandardMaterial({color:0xa9c495,roughness:1}));G3.ground.rotation.x=-Math.PI/2;G3.ground.position.y=-.04;sc.add(G3.ground);G3.grp=null;G3.id=-1},
 update(TH,S,P,C,hi,cm){if(!XF)return;const X=XF,sc=G3.ground.parent,ink=C.dark?'#ffffff':'#13232b';G3.ground.visible=!X.wind;G3.ground.material.color.set(X.kind==='weight'?(C.dark?'#3b4248':'#cfd4d2'):C.dark?'#3c4a3a':'#a9c495');
  if(G3.id!==X.id||G3.dark!==C.dark||G3.lang!==foLang){if(G3.grp){sc.remove(G3.grp);G3.grp.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose()}})}const g=G3.grp=new TH.Group();sc.add(g);G3.id=X.id;G3.dark=C.dark;G3.lang=foLang;
   const box=(w,h,d,c,x,y,z)=>{const m=new TH.Mesh(new TH.BoxGeometry(w,h,d),new TH.MeshStandardMaterial({color:c,roughness:.8}));m.position.set(x,y,z||0);g.add(m);return m},tag=(q,h,x,y,z)=>{const s=postLabel(TH,q,ink,h);s.position.set(x,y,z||0);s.renderOrder=5;g.add(s);return s},small=innerWidth<860;
   if(['net','pair'].includes(X.kind)||X.cfg.floor)box(160,.04,8,C.dark?0x59636a:X.kind==='pair'?0xb9d3df:0x9da5a8,20,0,0);
   ruler(X).forEach(([ax,p,q,z])=>{if(ax==='x'){box(.2,1.6,.2,z?0xb8913a:0xffffff,p,.8,-4.6);tag(q,small?2.7:1.5,p,small?-2:-1.5,5).material.depthTest=false}else{box(1.2,.14,.14,z?0xb8913a:0xffffff,-6.2,p,0);tag(q,small?2.7:1.4,small?-10:-9,p,0)}});if(X.ruler&&!X.still&&X.ruler[2]==='y')box(.3,28,.3,0xffffff,-5.6,14,0);
   G3.ropes=[];const rope=()=>{const r=rod(TH,g,0x6b7378);G3.ropes.push(r);return r};
   if(X.kind==='join'){rope();if(!X.cfg.floor){rope();const ph=X.y==='hang',w=new TH.Mesh(new TH.TorusGeometry(ph?4:1,ph?.28:.2,10,36),new TH.MeshStandardMaterial({color:0x8a949a}));w.position.set(ph?0:4,ph?21:12.5,0);g.add(w);G3.pul=w;if(ph){box(.5,5,.5,0x8a949a,0,23,-1);[0,1,2].forEach(i=>{const q=new TH.Mesh(new TH.BoxGeometry(8,.18,.18),new TH.MeshStandardMaterial({color:0x8a949a}));q.rotation.z=i*Math.PI/3;w.add(q)})}else{box(24,.6,6,0xb98a56,-9,11.7,0);[[-20,-2.4],[-20,2.4],[2.2,-2.4],[2.2,2.4]].forEach(([a,z])=>box(.6,11.4,.6,0x8a6236,a,5.7,z))}}}
   G3.b=X.B.map((b,i)=>{const o=new TH.Group(),col=i?0xb8913a:0x0a6a88;g.add(o);const man=h=>{const p=person(TH,col,b.type!=='person');p.scale.setScalar(h/1.78);if(b.type==='person'&&i)p.rotation.y=Math.PI;if(b.type!=='person')p.rotation.y=-Math.PI/2;o.add(p);return p};
     if(b.type==='scale'){man(5);const c=new TH.MeshStandardMaterial({color:0xdfe5e8}),gl=new TH.MeshStandardMaterial({color:0x9fd3e6,transparent:true,opacity:.18,depthWrite:false});[[-.8],[7.4]].forEach(([y])=>{const f=new TH.Mesh(new TH.BoxGeometry(7.4,.3,6),c);f.position.y=y;o.add(f)});const bk=new TH.Mesh(new TH.BoxGeometry(7.4,8.2,.15),c);bk.position.set(0,3.3,-3);o.add(bk);[-3.65,3.65].forEach(x=>{const f=new TH.Mesh(new TH.BoxGeometry(.12,8.2,6),gl);f.position.set(x,3.3,0);o.add(f)});const s=new TH.Mesh(new TH.BoxGeometry(2.6,.5,2.2),new TH.MeshStandardMaterial({color:0x13232b}));s.position.y=-.3;o.add(s);o.userData.rope=rope()}
     else if(b.type==='diver'){const p=man(3.4);if(b.chute){const s=new TH.Mesh(new TH.SphereGeometry(4.2,24,12,0,Math.PI*2,0,Math.PI/2.4),new TH.MeshStandardMaterial({color:0xb8913a,side:TH.DoubleSide,roughness:.6}));s.position.y=4.6;o.add(s);[-1,1].forEach(q=>{const r=rod(TH,o,0x6b7378,.05);r(q*3.9,5.7,q*.3,2.4)})}}
     else if(b.type==='person')man(5);
     else if(b.type==='ball'){const s=new TH.Mesh(new TH.SphereGeometry(1.5,28,18),new TH.MeshStandardMaterial({color:col,roughness:.4}));s.position.y=1.5;o.add(s)}
     else if(b.type==='rocket'){const w=new TH.MeshStandardMaterial({color:0xf0f3f4,roughness:.4}),r=new TH.MeshStandardMaterial({color:0x0a6a88}),q=new TH.Mesh(new TH.CylinderGeometry(1.1,1.1,4.4,24),w),n=new TH.Mesh(new TH.ConeGeometry(1.1,1.7,24),r);q.position.y=2.2;n.position.y=5.25;o.add(q,n);[0,1,2,3].forEach(i=>{const f=new TH.Mesh(new TH.BoxGeometry(1,1.4,.12),r);f.position.set(Math.cos(i*Math.PI/2)*1.4,.7,Math.sin(i*Math.PI/2)*1.4);f.rotation.y=-i*Math.PI/2;o.add(f)});const fl=new TH.Mesh(new TH.ConeGeometry(.75,2.6,18),new TH.MeshBasicMaterial({color:0xff9a3c,transparent:true,opacity:.85}));fl.rotation.x=Math.PI;fl.position.set(0,-1.3,-.6);o.add(fl);o.userData.flame=fl}
     else{o.add(crate(TH,b,col));if(b.type==='rope')o.userData.rope=rope();if(b.type==='table'){const t=new TH.MeshStandardMaterial({color:0xb98a56}),p=new TH.Mesh(new TH.BoxGeometry(11,.6,6),t);p.position.y=-.3;o.add(p);[[-5,-2.4],[5,-2.4],[-5,2.4],[5,2.4]].forEach(([x,z])=>{const l=new TH.Mesh(new TH.BoxGeometry(.6,8.4,.6),t);l.position.set(x,-4.8,z);o.add(l)})}if(b.type==='hang'){const r=rod(TH,o,0x6b7378);r(0,3,0,8.4);const s=new TH.Mesh(new TH.CylinderGeometry(.8,.8,2.4,20),new TH.MeshStandardMaterial({color:0xe8ecee}));s.position.y=6.2;o.add(s);const t=new TH.Mesh(new TH.BoxGeometry(6,.4,1.4),new TH.MeshStandardMaterial({color:0x8a949a}));t.position.y=8.5;o.add(t);const l=new TH.Mesh(new TH.BoxGeometry(.4,16.5,.6),t.material),q=new TH.Mesh(new TH.BoxGeometry(7,.3,4),t.material);l.position.set(-2.9,.3,-.5);q.position.set(0,-7.85,0);o.add(l,q)}}
     const inB=!['scale','diver','person','rocket','ball'].includes(b.type),lb=small&&(inB||b.n)?(b.n||''):(b.n?b.n+': ':'')+(has(b.m)?mass(b.m):''),D=b.w*.4+.6,inBox=!['scale','diver','person','rocket','ball'].includes(b.type);if(lb){const s=postLabel(TH,lb,inBox?'#ffffff':ink,inBox?(small?2.8:.95):small?2.6:1.35);s.position.set(b.type==='diver'||b.type==='rocket'||b.type==='ball'?-4.4:0,b.type==='scale'?9:b.type==='person'?6.2:b.type==='diver'||b.type==='rocket'||b.type==='ball'?1.8:b.h/2,inBox?D:0);if(b.type==='scale')s.position.set(6.6,7,0);if(b.type==='rocket')s.position.set(5.6,.3,0);o.add(s)}
     if(b.type==='hang'&&has(b.g))tag((b.place?(ar(foLang)?b.place.ar:b.place.en)+': ':'')+'g = '+xN(b.g),small?2:1.25,b.at(0)[0],-.4,4);
     const all=arrows(X,b,0).map(q=>q[5]);return {o,ar:all.map(q=>({a:bigArrow(TH,g),q,l:postLabel(TH,name3(q),fc(C,q.c),small?3:1.3)})).map(r=>{r.l.renderOrder=6;r.l.material.depthTest=false;g.add(r.l);return r})}});
   if(X.wind){G3.wind=new TH.InstancedMesh(new TH.BoxGeometry(.09,1.8,.09),new TH.MeshBasicMaterial({color:0x8fa3ad}),26);G3.wind.frustumCulled=false;g.add(G3.wind)}else G3.wind=null;if(window.Look3D&&Look3D.tag)Look3D.tag(TH,sc,null,C.dark)}
  const t=X.wind?S.t:Math.min(S.t,X.T),p=X.B.map(b=>b.at(uHang(X,t)));
  X.B.forEach((b,i)=>{const r=G3.b[i];r.o.position.set(p[i][0],p[i][1],0);if(r.o.userData.rope)r.o.userData.rope(p[i][0],p[i][1]+(b.type==='scale'?7.5:b.h),p[i][0],60);if(r.o.userData.flame)r.o.userData.flame.scale.y=.9+.15*Math.sin(S.t*30);
   arrows(X,b,t).forEach(([x,y,dx,dy,L,q,under],j)=>{const e=r.ar[j];if(!e)return;const z=b.w*.4+.5,sm=innerWidth<860;e.a.set(x,y,dx?0:z,dx,dy,L,fc(C,q.c));const w=name3(q).length*.19*(sm?3:1.3),dn=under&&sm||X.cfg.floor&&q.s==='F_T'&&dx*q.v>0;if(dx)e.l.position.set(q.c==='net'?x+dx*L/2:x+dx*Math.max(L/2,w+(dn?.9:.35)),y+(sm?1.5:1)*(dn?-1:1),z);else{const sd=q.c==='net'||x>=p[i][0]?1:-1;e.l.position.set(x+sd*(w+.8),y+dy*L*.6,z)}})});
  if(X.kind==='join'){const [a,b]=p,r=G3.ropes;if(X.cfg.floor)r[0](b[0]+2,1.98,a[0]-2,1.98);else if(X.y==='hang'){r[0](-4,a[1]+3,-4,21);r[1](4,b[1]+3,4,21);G3.pul.rotation.z=-uHang(X,t)*1.5}else{r[0](a[0]+1.8,13.5,4,13.5);r[1](5,12.5,5,b[1]+3)}}
  if(G3.wind){const m4=new TH.Matrix4();for(let i=0;i<26;i++){m4.makeTranslation(-14+(i*7.3)%28,((i*5.1+S.t*14)%30)-2,-3-(i%4)*2);G3.wind.setMatrixAt(i,m4)}G3.wind.instanceMatrix.needsUpdate=true}},
 observer(){const el=FK?FK.el:$('#p-ex'),sc=el.querySelector('.scene')||el,w=Math.max(10,sc.clientWidth),h=Math.max(10,sc.clientHeight);if(!XF)return {pos:[20,8,60],look:[20,5,0]};
  const R=XF.rect,f=free({w,h}).r,k=2*Math.tan(20*Math.PI/180),as=w/h,D=Math.max((R[1]-R[0])/(f[2]/w)/(k*as),(R[3]-R[2])/(f[3]/h)/k)*1.06+3,vh=k*D,vw=vh*as,lx=(R[0]+R[1])/2-((f[0]+f[2]/2)/w-.5)*vw,ly=(R[2]+R[3])/2+((f[1]+f[3]/2)/h-.5)*vh;return {pos:[lx,ly+D*.1,D],look:[lx,ly,0]}},
 zoom(S){const X=XF;if(!X)return {pos:[8,6,20],look:[8,2,0]};const p=X.B.map(b=>b.at(uHang(X,Math.min(S.t,X.wind?0:X.T)))),x=p.reduce((s,q)=>s+q[0],0)/p.length,y=p.reduce((s,q)=>s+q[1],0)/p.length+2.5,w=innerWidth>=860?4:1,d=X.B.length>1?31:26;return {pos:[x+w+3,y+5,d],look:[x+w,y,0]}}};

let FK=null;const reset=()=>{if(FS)Object.assign(FS,{t:0,done:false})};
const kit=SolveKit.create({id:'fo',kinds:EXK,
 onIdle(kind,sols,K){if(!sols.length)return;XF=exScene(kind,sols,K);reset();if(FK)FK.play(false)},
 onSolve(kind,sols,K){XF=exScene(kind,sols,K);reset();if(FK){FK.setCam('observer');FK.play(true)}},
 onWatch(){reset();if(FK)FK.play(true);if(innerWidth<860)$('#p-ex .scene').scrollIntoView({block:'start',behavior:'smooth'})}});
const SPEC={id:'ex',lang:'en',cam:'observer',title:{en:'Your exercise',ar:'تمرينك'},
 alt:{en:'The forces of your exercise as arrows on the object, with a free-body diagram. The drawing changes its scale to fit your numbers.',ar:'قوى تمرينك على شكل أسهم على الجسم، مع مخطط الجسم الحر. يغيّر الرسم مقياسه ليناسب أعدادك.'},
 panel:(el,L)=>{kit.render(el,L);if(L!==foLang&&FK)changeLanguage(L,'ex')},module:EXF};
return {show(on){if(on&&!FK){SPEC.lang=foLang;FK=foKits.ex=SimKit.mount($('#p-ex'),SPEC);FK.play(false)}if(FK)FK.setActive(on)},kit}})();

/* ---------- challenge (Inspire Physics M4; verbatim from main) ---------- */
const SUP={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
function sci2(v){let e=Math.floor(Math.log10(Math.abs(v))),m=Math.round(v/Math.pow(10,e)*10)/10;if(Math.abs(m)>=10){m/=10;e++}return m.toFixed(1)+' × 10'+String(e).split('').map(c=>SUP[c]).join('')}
const GEN=[
 ()=>['A hand holds a ball still. Which forces belong on the ball’s free-body diagram?',['Hand on ball up and Earth on ball down','Ball on hand down and Earth on ball down','Earth on ball down only','No forces because the ball is still'],0,'The hand pushes up by contact. Earth pulls down by gravity. The two forces balance.'],
 ()=>['A ball hangs from a string and stays still. Which arrows belong on the ball’s free-body diagram?',['Equal arrows: string up and gravity down','Gravity down only','String up and gravity down, with a longer up arrow','No arrows because the net force is zero'],0,'Fnet = 0. The upward tension and downward weight have the same size.'],
 ()=>['Two people push a table with 100 N each. What is the net horizontal force when they push the same way, then opposite ways?',['200 N, then 0 N','0 N, then 200 N','100 N, then 0 N','200 N, then 200 N'],0,'Same way: 100 + 100 = 200 N. Opposite ways: 100 − 100 = 0 N.'],
 ()=>{const m=pick([2.0,4.0]),F1=pick([8.0,12.0]),F2=4.0,a=(F1-F2)/m,f=v=>v.toFixed(1);
  return [`Two students pull a ${f(m)} kg pillow in opposite directions. One pulls ${f(F1)} N right and the other ${f(F2)} N left. What is the acceleration?`,[f(a)+' m/s² right',f(a)+' m/s² left',f((F1+F2)/m)+' m/s² right',f(F1/m)+' m/s² right'],0,`Fnet = ${f(F1)} − ${f(F2)} = ${f(F1-F2)} N right. Then a = Fnet/m = ${f(F1-F2)} ÷ ${f(m)} = ${f(a)} m/s² right.`]},
 ()=>['A spring scale pulls a cart. The net force is constant and points forward. What happens to the velocity–time graph if you double the cart’s mass and keep the same net force?',['It is still a straight line, with half the slope','It is still a straight line, with twice the slope','It is still a straight line, with the same slope','It becomes flat'],0,'The slope is a = Fnet/m. Twice the mass gives half the acceleration.'],
 ()=>['A hand holds 100.0 g and 300.0 g brass cylinders still, one at a time, then drops them. Use g = 9.8 N/kg and ignore drag. What are the holding forces and the fall accelerations?',['0.98 N and 2.9 N; both fall at 9.8 m/s²','0.10 N and 0.30 N; both fall at 9.8 m/s²','0.98 N and 2.9 N; the heavier one accelerates more','0 N for both; both fall at 9.8 m/s²'],0,'Holding force = mg: 0.1000 × 9.8 = 0.98 N and 0.3000 × 9.8 ≈ 2.9 N. In free fall, a = mg/m = 9.8 m/s² down for both.'],
 ()=>{const m=pick([50.0,60.0]),a=pick([2.0,1.5]),up=m*(G+a),dn=m*(G-a);
  return [`A ${m.toFixed(1)} kg student stands on a scale in an elevator moving up and speeding up at ${a.toFixed(1)} m/s². What does the scale read? Use g = 9.8 N/kg.`,[sci2(up)+' N',sci2(dn)+' N',sci2(m*G)+' N',sci2(m*a)+' N'],0,`The scale pushes up with mg + ma = ${m.toFixed(1)} × (9.8 + ${a.toFixed(1)}) = ${sci2(up)} N.`]},
 ()=>{const m=pick([50.0,60.0]),a=pick([2.0,1.5]),up=m*(G+a),dn=m*(G-a);
  return [`A ${m.toFixed(1)} kg student stands on a scale in an elevator moving down and speeding up at ${a.toFixed(1)} m/s². What does the scale read? Use g = 9.8 N/kg.`,[sci2(dn)+' N',sci2(up)+' N',sci2(m*G)+' N','0 N'],0,`The scale pushes up with mg − ma = ${m.toFixed(1)} × (9.8 − ${a.toFixed(1)}) = ${sci2(dn)} N.`]},
 ()=>['An elevator and the student on its scale are in free fall. What does the scale read, and what happens to the student’s real weight?',['0 N; real weight stays the same','0 N; real weight becomes zero','The usual reading; real weight stays the same','The usual reading; real weight becomes zero'],0,'Both fall at g, so the scale pushes with mg − mg = 0 N. Gravity still pulls with weight mg.'],
 ()=>['A falling object reaches terminal velocity. Which statement is true?',['Drag equals weight and the object keeps falling at a steady velocity','Weight is greater than drag because the object is moving down','Drag equals weight and the object stops','Drag is zero because acceleration is zero'],0,'Fnet = weight − drag = 0, so a = 0. The downward velocity stays the same.'],
 ()=>['A ball rests on a table. What are the third-law partners of Earth pulling down on the ball and the table pushing up on the ball?',['Ball pulls Earth up; ball pushes table down','Table pushes ball up; Earth pulls ball down','Ball pulls Earth down; ball pushes table up','Earth pulls ball up; table pushes ball down'],0,'Swap the two objects in each force and reverse the direction. Each pair acts on two different objects.'],
 ()=>['A 0.18 kg softball falls toward Earth. What acceleration does it give Earth? Earth’s mass is 6.0 × 10²⁴ kg. Use g = 9.8 N/kg.',['2.9 × 10⁻²⁵ m/s² toward the ball','2.9 × 10⁻²⁵ m/s² away from the ball','9.8 m/s² toward the ball','0 m/s² because only the bigger object pulls'],0,'The softball pulls Earth with the same force, 0.18 × 9.8 N. Divide by 6.0 × 10²⁴ kg to get 2.9 × 10⁻²⁵ m/s² toward the ball.']];

/* VIEW SWITCH (Mr Khaled, Dec 19): one page per topic. Each topic shows ONE view at a time, 2D or 3D,
   with a 2D/3D switch on the view and in full screen. Old links (#push, #lift, #fall) open 2D. */
var viewSwitch=(()=>{
 const to2={push3d:'push',lift3d:'lift',fall3d:'fall'};
 const to3={push:'push3d',lift:'lift3d',fall:'fall3d'};
 const KEY='forces:view',root=document.documentElement,t=(en,arb)=>tr(foLang,en,arb);
 let mode='3d';try{mode=localStorage.getItem(KEY)==='2d'?'2d':'3d'}catch(e){}
 const screen=()=>root.dataset.screen||'';
 const save=v=>{mode=v;try{localStorage.setItem(KEY,v)}catch(e){}};
 const isFull=()=>!!(document.fullscreenElement||document.querySelector('.screen.sk-expanded')||root.classList.contains('fo-full'));
 function fireResize(){
  requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
  setTimeout(()=>window.dispatchEvent(new Event('resize')),120);
 }
 function pill(){
  const g=document.createElement('div');g.className='fo-view';g.setAttribute('role','group');
  g.innerHTML='<button type="button" data-view="2d">2D</button><button type="button" data-view="3d">3D</button>';
  g.addEventListener('pointerdown',e=>e.stopPropagation());
  g.addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)go(b.dataset.view)});
  return g;
 }
 function fullButton(){
  const b=document.createElement('button');b.type='button';b.className='fo-full-btn';
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg><span></span>';
  b.addEventListener('pointerdown',e=>e.stopPropagation());
  b.onclick=()=>{if(isFull())leave();else enter2d()};
  return b;
 }
 function stage(){return document.querySelector('.screen.fo-2d:not([hidden]) .play')}
 function enter2d(){
  const st=stage();if(!st)return;
  root.classList.add('fo-full');st.classList.add('fo-full-on');
  if(document.fullscreenEnabled&&st.requestFullscreen)st.requestFullscreen().catch(()=>{});
  label();fireResize();
 }
 async function leave(){
  if(document.fullscreenElement){try{await document.exitFullscreen()}catch(e){}}
  document.querySelectorAll('dialog[open]').forEach(d=>{if(d.querySelector('.screen.sk-expanded'))d.close()});
  root.classList.remove('fo-full');document.querySelectorAll('.fo-full-on').forEach(e=>e.classList.remove('fo-full-on'));
  label();fireResize();
 }
 // The other view opens with the same values. From 2D to 3D only the values the student changed are taken, so an untouched story stays as written.
 function carry(from,to){
   const a=foKits[from],b=foKits[to];if(!a||!b||a===b)return;
   for(const {id} of PARAMS[to2[to]||to])if((to2[from]||a.P[id]!==a.base[id])&&b.P[id]!==a.P[id])syncKnob(b,id,a.P[id]);
   a.base={...a.P};b.base={...b.P};
 }
 async function go(v){
  const cur=screen(),base=cur==='intro'?'push3d':cur;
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
  document.querySelectorAll('.fo-view').forEach(g=>{
   g.setAttribute('aria-label',t('View','العرض'));
   g.querySelectorAll('[data-view]').forEach(b=>{
    const on=b.dataset.view===mode;b.setAttribute('aria-pressed',String(on));
    b.title=b.dataset.view==='2d'?t('Flat drawing','رسم مسطّح'):t('3D model','نموذج ثلاثي الأبعاد');
   });
  });
  const full=root.classList.contains('fo-full');
  document.querySelectorAll('.fo-full-btn').forEach(b=>{
   const s=full?t('Exit full screen','الخروج من ملء الشاشة'):t('Full screen','ملء الشاشة');
   const sp=b.querySelector('span');if(sp)sp.textContent=s;
   const path=b.querySelector('path');
   if(path)path.setAttribute('d',full?'M9 4v5H4M15 4v5h5M20 15h-5v5M4 15h5v5':'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5');
   b.setAttribute('aria-label',s);b.title=s;
  });
 }
 function mount(){
  document.querySelectorAll('.screen.fo-3d .scene').forEach(sc=>{if(!sc.querySelector('.fo-view'))sc.append(pill())});
  document.querySelectorAll('.screen.fo-2d .scene').forEach(sc=>{
   if(sc.previousElementSibling?.classList.contains('fo-bar'))return;
   const row=document.createElement('div');row.className='fo-bar';row.append(pill(),fullButton());sc.before(row);
  });
  label();
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('.lg-nav [data-ph],.lg-home [data-ph]');if(!b)return;
  const id=b.dataset.ph,want=mode==='2d'?to2[id]:to3[id];
  if(want&&want!==id){e.preventDefault();e.stopPropagation();document.querySelector('.lg-home')?.remove();location.hash=want}
 },true);
 document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement&&root.classList.contains('fo-full')){
   root.classList.remove('fo-full');document.querySelectorAll('.fo-full-on').forEach(e=>e.classList.remove('fo-full-on'));label();fireResize();
  }
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('fo-full')&&!document.fullscreenElement)leave()});
 new MutationObserver(()=>{mount()}).observe(root,{attributes:true,attributeFilter:['data-screen','lang']});
 return {mount,label};
})();

addEventListener('resize',drawAll);
readColors();nextQ();themeLabel();drawAll();
setTimeout(viewSwitch.mount,0);

/* The part that each slider changes: its tag stands there in the 3D view (sim-kit.js, stage-tags.js).
   'part id' or a place, and where the tag stands: < left, > right, _ below; else above. */
window.TAG_ON={push3d:{fa:'pushB<',fb:'pushA',m:'cart_'},lift3d:{m:'student>',acc:'elevator<'},fall3d:{set:()=>GF.b[0].visible?GF.b[1]:GF.f[1],h0:(s,P)=>[-1.35,P.h0,0,'<']}};
