/* =========================================================
   MOMENTUM AND COLLISIONS (Inspire Physics G10, Module 9; also Lebanese G12 Ch 2 "momentum") — built by Claude in 3D.
   Impulse FΔt = Δp (book Example 1 car, egg on floor vs pillow). Collisions on an air track with bounciness e:
   v1' = (p − m2·e·(u1 − u2))/(m1 + m2), v2' = (p + m1·e·(u1 − u2))/(m1 + m2); KE = p²/2m. Car crashes that stick (Examples 3 and 5).
   ========================================================= */
const G=9.8, rad=v=>v*Math.PI/180, deg=v=>v*180/Math.PI, ar=L=>L==='ar', tr=(L,e,a)=>L==='ar'?a:e;
const qn=(n,d=2)=>(Math.abs(n)<.5*10**-d?0:n).toFixed(d).replace('-','−'), n1=v=>qn(v,1);
function alpha2(c,a){const s=(c||'#888').trim().replace('#','');if(!/^[0-9a-f]{6}$/i.test(s))return c;const n=parseInt(s,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
function fN(v){const a=Math.abs(v);return a<1e-9?'0 N':(a<.1?v.toPrecision(2):a<10?v.toFixed(2):a<100?v.toFixed(1):v.toFixed(0)).replace(/^-/,'−')+' N'}

/* ---------- shared drawing (same helpers as the Forces lab) ---------- */
function boxes(V,n){const top=30;if(V.w>=640){const W=Math.min(330,V.w*.36),h=Math.min(n===1?260:140,(V.h-top-12-(n-1)*8)/n);return Array.from({length:n},(_,i)=>({x:V.w-W-12,y:top+i*(h+8),w:W,h}))}
 const w=(V.w-24-(n-1)*6)/n;return Array.from({length:n},(_,i)=>({x:12+i*(w+6),y:top,w,h:Math.min(118,V.h*.3)}))}
function col2(V){if(V.w<640)return boxes(V,2);const W=Math.min(330,V.w*.36),av=V.h-30-12-8,h1=Math.min(230,av*.58),h2=Math.min(160,av-h1);return [{x:V.w-W-12,y:30,w:W,h:h1},{x:V.w-W-12,y:30+h1+8,w:W,h:h2}]}
function panel(x,B,C,hi,title,arf){x.globalAlpha=.93;x.fillStyle=C.surface||'#fff';x.strokeStyle=hi?C.accent:C.line;x.lineWidth=hi?2.5:1;x.beginPath();x.roundRect?x.roundRect(B.x,B.y,B.w,B.h,8):x.rect(B.x,B.y,B.w,B.h);x.fill();x.stroke();x.globalAlpha=1;
 x.fillStyle=C.ink;x.font='700 '+(B.w<200?10:12)+'px '+(arf?'system-ui':'"IBM Plex Mono",monospace');x.textAlign=arf?'right':'left';x.fillText(title,arf?B.x+B.w-8:B.x+8,B.y+13);x.textAlign='left'}
function sf2(v){const a=Math.abs(v);return a>=10?v.toFixed(0):v.toFixed(1)}
function range(vals,inc0){let a=Math.min(...vals),b=Math.max(...vals);if(inc0){a=Math.min(a,0);b=Math.max(b,0)}const p=(b-a)*.08||1;return [a-(a<0||!inc0?p:0),b+p]}
function arrow(x,x0,y0,x1,y1,c,w){const a=Math.atan2(y1-y0,x1-x0);x.strokeStyle=c;x.fillStyle=c;x.lineWidth=w||2.5;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();x.beginPath();x.moveTo(x1,y1);x.lineTo(x1-8*Math.cos(a-.45),y1-8*Math.sin(a-.45));x.lineTo(x1-8*Math.cos(a+.45),y1-8*Math.sin(a+.45));x.fill()}
function graphXY(x,B,C,o){const sm=B.w<200,pad={l:sm?26:36,r:8,t:18,b:sm?14:18},gx=B.x+pad.l,gy=B.y+pad.t,gw=B.w-pad.l-pad.r,gh=B.h-pad.t-pad.b;
 x.save();panel(x,B,C,o.hi,sm&&o.short?o.short:o.title,o.arf);let [y0,y1]=o.yr;if(y1-y0<1e-6){y0-=1;y1+=1}const X=t=>gx+(t-o.xr[0])/(o.xr[1]-o.xr[0])*gw,Y=v=>gy+gh-(v-y0)/(y1-y0)*gh;
 x.strokeStyle=alpha2(C.ink,.7);x.lineWidth=1;x.beginPath();x.moveTo(gx,gy);x.lineTo(gx,gy+gh);x.lineTo(gx+gw,gy+gh);x.stroke();
 (o.guides||[]).forEach(g=>{x.strokeStyle=g.c;x.setLineDash([5,4]);x.lineWidth=1.5;x.beginPath();x.moveTo(gx,Y(g.v));x.lineTo(gx+gw,Y(g.v));x.stroke();x.setLineDash([]);if(!sm&&g.lab){x.fillStyle=g.c;x.font='600 10px "IBM Plex Mono",monospace';x.textAlign='right';x.fillText(g.lab,gx+gw-2,Y(g.v)-3)}});
 (o.lines||[]).forEach(L=>{x.strokeStyle=L.c;x.lineWidth=2.5;x.setLineDash(L.dash||[]);x.beginPath();L.pts.forEach(([t,v],i)=>i?x.lineTo(X(t),Y(v)):x.moveTo(X(t),Y(v)));x.stroke();x.setLineDash([]);const p=L.pts[L.pts.length-1];if(p&&!L.nodot){x.fillStyle=L.c;x.beginPath();x.arc(X(p[0]),Y(p[1]),3.5,0,6.3);x.fill()}});
 (o.dots||[]).forEach(d=>{x.fillStyle=d.c;x.beginPath();x.arc(X(d.x),Y(d.y),4,0,6.3);x.fill()});
 x.font='600 '+(sm?9:10)+'px "IBM Plex Mono",monospace';x.fillStyle=C.muted;x.textAlign='right';x.fillText(sf2(y1),gx-3,gy+8);x.fillText(sf2(y0),gx-3,gy+gh);
 if(!sm){x.textAlign='right';x.fillText(o.xlab,gx+gw,gy+gh+14);x.textAlign='left';x.fillText(sf2(o.xr[0]),gx,gy+gh+14)}
 if(o.note){x.textAlign='left';x.font='700 '+(sm?9:11)+'px "IBM Plex Mono",monospace';x.fillStyle=C.brass||C.ink;x.fillText(o.note,gx+6,gy+12)}x.restore()}
function label3(TH,text,col,h){const c=document.createElement('canvas');c.width=256;c.height=96;const m=new TH.Sprite(new TH.SpriteMaterial({map:new TH.CanvasTexture(c),transparent:true,depthWrite:false}));m.userData.cv=c;m.scale.set(h*2.67,h,1);relabel(m,text,col);return m}
function relabel(m,text,col,bg){if(m.userData.txt===text+col+bg)return;m.userData.txt=text+col+bg;const c=m.userData.cv,x=c.getContext('2d');x.clearRect(0,0,256,96);
 if(bg){x.fillStyle=bg;x.beginPath();x.roundRect?x.roundRect(4,8,248,80,14):x.rect(4,8,248,80);x.fill()}x.font='700 '+(text.length>8?40:text.length>6?46:56)+'px "IBM Plex Mono",monospace';x.textAlign='center';x.textBaseline='middle';
 if(!bg){x.lineWidth=9;x.lineJoin='round';x.strokeStyle='rgba(255,255,255,.85)';x.strokeText(text,128,50)}x.fillStyle=col;x.fillText(text,128,50);m.material.map.needsUpdate=true}
function person(TH,col,down){const g=new TH.Group(),sk=new TH.MeshStandardMaterial({color:0xc69c6d}),cl=new TH.MeshStandardMaterial({color:col,roughness:.6}),dk=new TH.MeshStandardMaterial({color:0x2b3238});
 [-.1,.1].forEach(z=>{const l=new TH.Mesh(new TH.BoxGeometry(.14,.8,.14),dk);l.position.set(0,.4,z);g.add(l)});
 const b=new TH.Mesh(new TH.BoxGeometry(.3,.66,.42),cl);b.position.y=1.13;g.add(b);const h=new TH.Mesh(new TH.SphereGeometry(.15,16,12),sk);h.position.y=1.63;g.add(h);
 [-.17,.17].forEach(z=>{const a=new TH.Mesh(down?new TH.BoxGeometry(.1,.56,.1):new TH.BoxGeometry(.56,.1,.1),cl);if(down)a.position.set(0,1.05,z*1.55);else a.position.set(.28,1.0,z);g.add(a)});g.userData.cl=cl;return g}
function lights(TH,sc){sc.add(new TH.HemisphereLight(0xffffff,0x667766,.8));const dl=new TH.DirectionalLight(0xffffff,.6);dl.position.set(20,50,30);sc.add(dl)}
function setArrow(TH,A,x,y,z,dx,dy,L,dz){if(!(L>.02)){A.visible=false;return}A.visible=true;A.position.set(x,y,z);A.setDirection(new TH.Vector3(dx,dy,dz||0).normalize());A.setLength(L,Math.min(.35,L*.4),Math.min(.25,L*.3))}


/* keep the action clear of the panels: panels sit on the right (wide) or on top (narrow) */
function sceneEl(){const k={stop:'__moStop',track:'__moTrack',crash:'__moCrash'}[tab];return window[k]&&window[k].el}
function clear(c,f){const e=sceneEl();if(e&&e.closest&&e.closest('.sk-nohud'))return c;const w=e?e.clientWidth:1200,d=Math.hypot(c.pos[0]-c.look[0],c.pos[1]-c.look[1],c.pos[2]-c.look[2]),k=f==null?1:f;
 if(w>=640){const s=d*.24*k;c.pos[0]+=s;c.look[0]+=s}else{const s=d*.1*k;c.pos[1]+=s;c.look[1]+=s}return c}
function dashLine(TH,col,n){const g=new TH.BufferGeometry();g.setAttribute('position',new TH.BufferAttribute(new Float32Array(n*3),3));const l=new TH.Line(g,new TH.LineBasicMaterial({color:col}));l.frustumCulled=false;return l}
function setLine(l,pts){const a=l.geometry.attributes.position;pts.forEach((p,i)=>a.setXYZ(i,p[0],p[1],p[2]));a.needsUpdate=true;l.geometry.setDrawRange(0,pts.length)}
/* numbers: 57200 → 5.7 × 10⁴ (like the book), small ones plain */
const SUP={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
function sciN(v,sf){if(v===0)return '0';const a=Math.abs(v),neg=v<0?'−':'';if(a>=.01&&a<1e3)return neg+(+a.toPrecision(sf||2)).toString();const e=Math.floor(Math.log10(a)),m=a/Math.pow(10,e);let ms=m.toPrecision(sf||2);if(+ms>=10){ms=(m/10).toPrecision(sf||2);return neg+ms+' × 10'+String(e+1).split('').map(c=>SUP[c]).join('')}return neg+ms+' × 10'+String(e).split('').map(c=>SUP[c]).join('')}
const nf=(v,d)=>qn(v,d==null?2:d);
function carMesh(TH,col){const g=new TH.Group(),b=new TH.MeshStandardMaterial({color:col,roughness:.45,metalness:.2}),dk=new TH.MeshStandardMaterial({color:0x1d2226}),gl=new TH.MeshStandardMaterial({color:0x9fc7dd,roughness:.15,metalness:.3});
 const body=new TH.Mesh(new TH.BoxGeometry(4.4,.7,1.8),b);body.position.y=.65;g.add(body);const cab=new TH.Mesh(new TH.BoxGeometry(2.2,.6,1.6),gl);cab.position.set(-.3,1.3,0);g.add(cab);
 const roof=new TH.Mesh(new TH.BoxGeometry(2.0,.08,1.62),b);roof.position.set(-.3,1.62,0);g.add(roof);
 [-1.4,1.4].forEach(x=>[-.85,.85].forEach(z=>{const w=new TH.Mesh(new TH.CylinderGeometry(.36,.36,.25,18),dk);w.rotation.x=Math.PI/2;w.position.set(x,.36,z);g.add(w)}));
 g.userData.body=body;g.userData.mat=b;return g}

/* ======================= IMPULSE ======================= */
/* Book Example 1: 2200 kg car at 26 m/s stopped in 21 s, 3.8 s or 0.22 s (a wall).
   OWN NUMBERS: the 60 g egg dropped from 1.0 m; floor stops it in 0.002 s, pillow in 0.05 s; an egg breaks above 25 N. */
const EGG={m:.06,h:1.0,dt:[.002,.05],brk:25},EGGV=Math.sqrt(2*G*EGG.h),EGGTF=Math.sqrt(2*EGG.h/G);
function iK(P){if(P.obj===1){const dt=EGG.dt[P.surf],dp=-EGG.m*EGGV;return {m:EGG.m,v:EGGV,dt,dp,F:dp/dt,d:EGGV*dt/2,KE:.5*EGG.m*EGGV*EGGV}}
 const dp=-P.m*P.v;return {m:P.m,v:P.v,dt:P.dt,dp,F:dp/P.dt,d:P.v*P.dt/2,KE:.5*P.m*P.v*P.v}}
function iState(P){const K=iK(P),t0=P.obj===1?-EGGTF:-1;return {t:t0,t0,end:K.dt+(P.obj===1?.9:1.2),done:false}}
function iAt(S,P){const K=iK(P),t=S.t;if(t<0)return {x:K.v*t,v:K.v,F:0,ph:0};if(t<K.dt)return {x:K.v*t-K.v*t*t/(2*K.dt),v:K.v*(1-t/K.dt),F:K.F,ph:1};return {x:K.d,v:0,F:0,ph:2}}
const wall=P=>P.obj===0&&P.dt<.5, broke=P=>P.obj===1&&Math.abs(iK(P).F)>EGG.brk;
const IMP={
 init(P){return iState(P)},
 onParam(id,v,S,P){if(id==='slow')return;Object.assign(S,iState(P))},
 step(dt,P,S,snd){if(S.done)return;const was=S.t,K=iK(P);S.t=Math.min(S.end,S.t+dt*P.slow);
  if(snd){if(was<0&&S.t>=0)snd.blip(wall(P)||broke(P)?180:420,wall(P)?.12:.05,.05);if(was<K.dt&&S.t>=K.dt&&!wall(P)&&!broke(P))snd.blip(660,.03,.02)}
  if(S.t>=S.end)S.done=true},
 readout(S,P,L){const A=ar(L),K=iK(P),q=iAt(S,P),egg=P.obj===1;
  return [[A?'الكتلة m':'Mass m',egg?'0.060 kg':P.m+' kg'],[A?'السرعة قبل التوقف':'Speed before stopping',nf(K.v,egg?2:1)+' m/s'],[A?'زمن التوقف Δt':'Stopping time Δt',(egg?K.dt:nf(K.dt,2))+' s'],
   [A?'التغير في الزخم Δp = m(0 − v)':'Change in momentum Δp = m(0 − v)',sciN(K.dp)+' kg·m/s'],[A?'متوسط القوة F = Δp ÷ Δt':'Average force F = Δp ÷ Δt',sciN(K.F)+' N'],
   [A?'مسافة التوقف':'Stopping distance',sciN(K.d,2)+' m'],[A?'السرعة الآن':'Speed now',nf(q.v,egg?2:1)+' m/s'],
   egg?[A?'النتيجة':'Result',S.t>=K.dt?(broke(P)?(A?'انكسرت!':'it breaks!'):(A?'سليمة':'safe')):'–']:[A?'الطاقة الحركية KE = p² ÷ 2m':'Kinetic energy KE = p² ÷ 2m',sciN(K.KE)+' J']]},
 badge(S,P,L){const K=iK(P),q=iAt(S,P);if(P.obj===1){if(q.ph<1)return tr(L,'Falling from 1.0 m','تسقط من ارتفاع 1.0 m');if(q.ph===1)return tr(L,'Stopping: F = ','تتوقف: F = ')+sciN(K.F)+' N';return broke(P)?tr(L,'Too big a force in too short a time: it breaks','قوة كبيرة جدًا في زمن قصير جدًا: انكسرت'):tr(L,'Longer stop, smaller force: it survives','توقف أطول، قوة أصغر: بقيت سليمة')}
  if(q.ph<1)return tr(L,'Moving at ','تتحرك بسرعة ')+nf(K.v,1)+' m/s';if(q.ph===1)return tr(L,'Stopping: F = ','تتوقف: F = ')+sciN(K.F)+' N';return tr(L,'Same Δp = ','Δp نفسه = ')+sciN(K.dp)+tr(L,' kg·m/s, force ',' kg·m/s، القوة ')+sciN(K.F)+' N'},
 hud(x,V,C,S,P,L,hi){const A=ar(L),B=col2(V),K=iK(P),tt=Math.max(0,Math.min(S.t,K.dt)),P1=B[0];
  const pts=S.t<0?[[0,0]]:(S.t<K.dt?[[0,0],[0,K.F],[tt,K.F]]:[[0,0],[0,K.F],[K.dt,K.F],[K.dt,0],[K.dt*1.3,0]]);
  graphXY(x,P1,C,{title:A?'القوة مع الزمن':'Force vs time',short:'F (N)',arf:A,hi:hi==='graph',xr:[0,K.dt*1.3],yr:[K.F*1.2,Math.abs(K.F)*.1],xlab:'t (s)',guides:[{v:0,c:C.muted}],lines:[{c:C.hot||'#D9534F',pts}],note:A?'المساحة = Δp':'area = Δp'});
  if(S.t>0){const X=v=>P1.x+42+(v/(K.dt*1.3))*(P1.w-56);x.fillStyle=alpha2(C.hot||'#D9534F',.15)}
  const P2=B[1],s2=P2.w<200;panel(x,P2,C,hi==='num',A?'الحسابات':'The numbers',A);x.direction='ltr';x.font='600 '+(s2?10:12)+'px "IBM Plex Mono",monospace';x.fillStyle=C.ink;
  const m=P.obj===1?'0.060':String(P.m),v=nf(K.v,P.obj===1?2:1),lines=s2?['Δp '+sciN(K.dp),'F '+sciN(K.F)+' N']:['Δp = m(0 − v) = −'+m+' × '+v,'   = '+sciN(K.dp)+' kg·m/s','F = Δp ÷ Δt = '+sciN(K.dp)+' ÷ '+K.dt,'   = '+sciN(K.F)+' N'];
  const lh=(P2.h-22)/(lines.length+.4);lines.forEach((t,i)=>x.fillText(t,P2.x+10,P2.y+22+lh*(i+.75)));x.direction='inherit'},
 draw2d(x,V,C,S,P,hi){const q=iAt(S,P),K=iK(P),R=V.w>=640?V.w-Math.min(330,V.w*.36)-30:V.w-12,sc=(R-40)/Math.max(10,K.d*1.2),y=V.h*.7;x.fillStyle=alpha2(C.ink,.2);x.fillRect(0,y,V.w,3);x.fillStyle=C.a;x.fillRect(20+Math.max(0,q.x+K.d*.1)*sc,y-24,40,22)},
 three:null};
const GI={};
IMP.three={fov:()=>48,
 build(TH,sc,S,C){lights(TH,sc);const g=GI,m4=new TH.Matrix4();
  g.road=new TH.Group();const rd=new TH.Mesh(new TH.PlaneGeometry(800,8),new TH.MeshStandardMaterial({color:0x3b3f44,roughness:.9}));rd.rotation.x=-Math.PI/2;rd.position.set(-300,0,0);g.road.add(rd);
  const sand=new TH.Mesh(new TH.PlaneGeometry(800,200),new TH.MeshStandardMaterial({color:0xc4a874,roughness:1}));sand.rotation.x=-Math.PI/2;sand.position.set(-300,-.02,0);g.road.add(sand);g.sand=sand;
  const dash=new TH.InstancedMesh(new TH.PlaneGeometry(3,.15),new TH.MeshBasicMaterial({color:0xf2f2f2}),110);for(let i=0;i<110;i++){m4.makeRotationX(-Math.PI/2);m4.setPosition(-640+i*6,.01,0);dash.setMatrixAt(i,m4)}g.road.add(dash);
  for(let v=0;v<=600;v+=50){const s=label3(TH,v+' m','#13232b',1.1);s.position.set(-v,2.6,-5);g.road.add(s);const p=new TH.Mesh(new TH.CylinderGeometry(.08,.08,2.2,8),new TH.MeshStandardMaterial({color:0x8a949a}));p.position.set(-v,1.1,-5);g.road.add(p)}
  sc.add(g.road);g.car=carMesh(TH,0x2f6fd0);sc.add(g.car);
  g.wall=new TH.Mesh(new TH.BoxGeometry(.8,2.4,6),new TH.MeshStandardMaterial({color:0x9a8f80,roughness:.9}));sc.add(g.wall);
  g.skid=dashLine(TH,0x111111,2);sc.add(g.skid);
  g.lab=new TH.Group();const fl=new TH.Mesh(new TH.PlaneGeometry(6,6),new TH.MeshStandardMaterial({color:0xbdb4a0,roughness:.9}));fl.rotation.x=-Math.PI/2;g.lab.add(fl);g.fl=fl;
  g.pil=new TH.Mesh(new TH.BoxGeometry(.5,.15,.4),new TH.MeshStandardMaterial({color:0xe8e2f2,roughness:1}));g.pil.position.y=.075;g.lab.add(g.pil);
  const pole=new TH.Mesh(new TH.BoxGeometry(.03,1.2,.03),new TH.MeshStandardMaterial({color:0xf3e3a8}));pole.position.set(-.3,.6,-.1);g.lab.add(pole);const hl=label3(TH,'1.0 m','#13232b',.08);hl.position.set(-.38,1.0,-.1);g.lab.add(hl);
  g.egg=new TH.Mesh(new TH.SphereGeometry(.035,20,16),new TH.MeshStandardMaterial({color:0xf3ead8,roughness:.6}));g.egg.scale.set(1,1.3,1);g.lab.add(g.egg);
  g.splat=new TH.Mesh(new TH.CircleGeometry(.06,24),new TH.MeshStandardMaterial({color:0xf2c230,roughness:.4}));g.splat.rotation.x=-Math.PI/2;g.splat.position.y=.003;g.lab.add(g.splat);
  g.shells=[0,1,2,3,4].map(i=>{const s=new TH.Mesh(new TH.SphereGeometry(.018,8,6,0,Math.PI),new TH.MeshStandardMaterial({color:0xf3ead8,side:TH.DoubleSide}));g.lab.add(s);return s});
  g.lab.position.set(0,0,30);sc.add(g.lab)},
 update(TH,S,P,C,hi,cm){const g=GI,K=iK(P),q=iAt(S,P),egg=P.obj===1;g.road.visible=g.car.visible=!egg;g.lab.visible=egg;g.sand.material.color.set(C.dark?'#6d6250':'#c4a874');g.fl.material.color.set(C.dark?'#57524a':'#bdb4a0');
  if(!egg){const x0=-K.d;g.car.position.set(x0+q.x,0,1.8);g.car.userData.mat.emissive.setHex(hi==='obj'?0x222200:0);const w=wall(P);g.wall.visible=w;g.wall.position.set(2.2+.4,1.2,1.8);
   const crush=w&&q.ph===2?.82:1;g.car.userData.body.scale.x=crush;g.car.userData.body.position.x=(1-crush)*-2.2;
   g.skid.visible=S.t>0&&!w;if(g.skid.visible)setLine(g.skid,[[x0+1.2,.01,1.0],[x0+q.x+1.2,.01,1.0]]);return}
  g.wall.visible=g.skid.visible=false;const top=P.surf?.15:0;g.pil.visible=!!P.surf;let y;
  if(S.t<0){const u=S.t+EGGTF;y=top+EGG.h-.5*G*u*u}else y=top-q.x;const br=broke(P)&&q.ph===2;g.egg.visible=!br;g.egg.position.set(0,y+.046,0);
  g.splat.visible=br;g.shells.forEach((s,i)=>{s.visible=br;const a=i/5*6.28;s.position.set(.05*Math.cos(a),.01,.05*Math.sin(a));s.rotation.set(1+i,i,0)})},
 observer(S,P){if(P.obj===1)return clear({pos:[.9,.8,32.1],look:[0,.5,30]},.7);const K=iK(P),q=iAt(S,P),x=-K.d+q.x;return clear({pos:[x+3,3.2,14],look:[x+3,1,1.8]},.7)},
 zoom(S,P){if(P.obj===1)return clear({pos:[.45,.42,31.05],look:[0,.18,30]},.5);const K=iK(P),q=iAt(S,P),x=-K.d+q.x;return clear({pos:[x+2.5,2.2,8],look:[x+1.5,.8,1.8]},.6)},
 ride(S,P){if(P.obj===1){const top=P.surf?.15:0;return {pos:[.02,1.3+top,30.08],look:[0,0,30]}}const K=iK(P),q=iAt(S,P),x=-K.d+q.x;return {pos:[x+.1,1.45,1.45],look:[x+14,1.0,1.8]}}};
const IMP_SPEC={id:'stop',lang:'en',cam:'observer',title:{en:'Impulse',ar:'الدفع'},
 ui:{en:{ride:'Driver’s seat'},ar:{ride:'مقعد السائق'}},
 alt:{en:'A car stops gently, brakes hard or hits a wall; an egg falls onto the floor or a pillow. A force-time graph shows the impulse.',ar:'سيارة تتوقف بهدوء أو تكبح بقوة أو تصطدم بجدار، وبيضة تسقط على الأرض أو على وسادة. منحنى القوة مع الزمن يبيّن الدفع.'},
 params:[{id:'dt',hero:true,label:{en:'Car stopping time Δt',ar:'زمن توقف السيارة Δt'},min:.2,max:30,step:.01,value:21,fmt:v=>(+v).toFixed(2)+' s'},
  {id:'m',label:{en:'Car mass',ar:'كتلة السيارة'},min:500,max:3000,step:25,value:2200,fmt:v=>v+' kg'},
  {id:'v',label:{en:'Car speed',ar:'سرعة السيارة'},min:1,max:40,step:.5,value:26,fmt:v=>(+v).toFixed(1)+' m/s'},
  {id:'obj',label:{en:'Object',ar:'الجسم'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'بيضة 60 g':'60 g egg'):(L==='ar'?'سيارة':'car')},
  {id:'surf',label:{en:'Egg lands on',ar:'تسقط البيضة على'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'وسادة':'a pillow'):(L==='ar'?'الأرض الصلبة':'the hard floor')},
  {id:'slow',label:{en:'Speed of time',ar:'سرعة الزمن'},min:.05,max:4,step:.05,value:1,fmt:(v,L)=>v===1?(L==='ar'?'حقيقي':'real'):'× '+(+v).toFixed(2)}],
 elements:[{id:'obj',label:{en:'Moving object',ar:'الجسم المتحرك'},note:{en:'Its momentum p = mv must drop to zero.',ar:'يجب أن ينخفض زخمه p = mv إلى الصفر.'}},
  {id:'graph',label:{en:'Force-time graph',ar:'منحنى القوة مع الزمن'},note:{en:'The area under it is the impulse FΔt = Δp.',ar:'المساحة تحته هي الدفع FΔt = Δp.'}},
  {id:'num',label:{en:'The numbers',ar:'الحسابات'},note:{en:'Same Δp: a longer Δt means a smaller force.',ar:'Δp نفسه: زمن أطول يعني قوة أصغر.'}}],
 beats:[
  {label:{en:'Example 1: a gentle stop',ar:'المثال 1: توقف هادئ'},cam:'observer',reset:true,set:{dt:21,m:2200,v:26,obj:0,surf:0,slow:4},play:true,focus:'num',
   caption:{en:'A 2200 kg car moving at 26 m/s stops gently in 21 s. Its momentum changes by Δp = 2200 × (0 − 26) = −5.7 × 10⁴ kg·m/s. The average force is F = Δp ÷ Δt = −2.7 × 10³ N. (Time runs 4× fast here.)',ar:'سيارة كتلتها 2200 kg تتحرك بسرعة 26 m/s تتوقف بهدوء في 21 s. يتغير زخمها بمقدار Δp = 2200 × (0 − 26) = −5.7 × 10⁴ kg·m/s. متوسط القوة F = Δp ÷ Δt = −2.7 × 10³ N. (الزمن هنا أسرع 4 مرات.)'}},
  {label:{en:'Slam on the brakes',ar:'كبح قوي'},cam:'observer',reset:true,set:{dt:3.8,m:2200,v:26,obj:0,surf:0,slow:1},play:true,focus:'graph',
   caption:{en:'Same car, same Δp = −5.7 × 10⁴ kg·m/s, but it stops in 3.8 s. The force is bigger: F = −5.7 × 10⁴ ÷ 3.8 = −1.5 × 10⁴ N. The graph is taller and narrower, with the same area.',ar:'السيارة نفسها و Δp نفسه = −5.7 × 10⁴ kg·m/s، لكنها تتوقف في 3.8 s. القوة أكبر: F = −5.7 × 10⁴ ÷ 3.8 = −1.5 × 10⁴ N. المنحنى أطول وأضيق، والمساحة نفسها.'}},
  {label:{en:'Hit a wall',ar:'الاصطدام بجدار'},cam:'observer',reset:true,set:{dt:.22,m:2200,v:26,obj:0,surf:0,slow:.1},play:true,focus:'graph',
   caption:{en:'The car hits a wall and stops in only 0.22 s. F = −5.7 × 10⁴ ÷ 0.22 = −2.6 × 10⁵ N: about 100 times the gentle stop. Crumple zones and air bags make Δt longer to make the force smaller. (Time runs 10× slow.)',ar:'تصطدم السيارة بجدار وتتوقف في 0.22 s فقط. F = −5.7 × 10⁴ ÷ 0.22 = −2.6 × 10⁵ N: نحو 100 مرة قدر التوقف الهادئ. مناطق الانبعاج والوسائد الهوائية تطيل Δt لتقليل القوة. (الزمن هنا أبطأ 10 مرات.)'}},
  {label:{en:'Egg on the hard floor',ar:'بيضة على الأرض الصلبة'},cam:'zoom',reset:true,set:{obj:1,surf:0,slow:.25},play:true,focus:'num',
   caption:{en:'A 60 g egg falls 1.0 m and hits the floor at 4.4 m/s. The floor stops it in about 0.002 s: F = −0.27 ÷ 0.002 ≈ −130 N. That is far more than the egg can take, so it breaks.',ar:'بيضة كتلتها 60 g تسقط 1.0 m وتصطدم بالأرض بسرعة 4.4 m/s. توقفها الأرض في نحو 0.002 s: F = −0.27 ÷ 0.002 ≈ −130 N. هذا أكبر بكثير مما تتحمله البيضة، فتنكسر.'}},
  {label:{en:'Egg on a pillow',ar:'بيضة على وسادة'},cam:'zoom',reset:true,set:{obj:1,surf:1,slow:.25},play:true,focus:'graph',
   caption:{en:'The same egg lands on a pillow. Same Δp = −0.27 kg·m/s, but the pillow takes 0.05 s to stop it: F = −0.27 ÷ 0.05 ≈ −5.3 N. Small force, safe egg.',ar:'البيضة نفسها تسقط على وسادة. Δp نفسه = −0.27 kg·m/s، لكن الوسادة توقفها في 0.05 s: F = −0.27 ÷ 0.05 ≈ −5.3 N. قوة صغيرة، وبيضة سليمة.'}}],
 module:IMP};

/* ======================= COLLISIONS ON A TRACK ======================= */
/* OWN NUMBERS: lab carts (1.0 and 2.0 kg, 2.0 m/s). e = 1 elastic, e = 0 the carts stick (perfectly inelastic). */
const TL=.3,TE=1.5;
function cK(P){const m1=P.m1,m2=P.m2;if(P.kind===1){const v2=Math.abs(P.v2),v1=-m2*v2/m1;return {push:true,u1:0,u2:0,v1,v2,m1,m2}}
 const u1=P.v1,u2=P.v2,p=m1*u1+m2*u2,e=P.e,v1=(p-m2*e*(u1-u2))/(m1+m2),v2=(p+m1*e*(u1-u2))/(m1+m2);return {push:false,u1,u2,v1,v2,m1,m2,hit:u1-u2>1e-6}}
function tState(P){const K=cK(P),tc=K.push?.5:Math.min(1.5,(TE-TL)/Math.max(Math.abs(K.u1),Math.abs(K.u2),.01));let x1=-TL/2,x2=TL/2;if(!K.push&&K.hit){x1=-K.u1*tc-TL/2;x2=-K.u2*tc+TL/2}else if(!K.push){x1=-.6;x2=.6}
 const lim=TE-TL/2,ex=(x,v)=>v>1e-6?(lim-x)/v:v<-1e-6?(-lim-x)/v:1e9;let end;
 if(K.push||K.hit){const a=x1+(K.push?0:K.u1*tc),b=x2+(K.push?0:K.u2*tc);end=tc+Math.min(ex(a,K.v1),ex(b,K.v2),3.5)}else end=Math.min(ex(x1,K.u1),ex(x2,K.u2),4);
 return {t:0,tc,x1,x2,end:Math.max(end,tc+.6),done:false}}
function tAt(S,P){const K=cK(P),t=S.t,col=K.push||K.hit,b=col&&t>=S.tc,tc=S.tc;
 if(!b){const u1=K.push?0:K.u1,u2=K.push?0:K.u2;return {x1:S.x1+u1*t,x2:S.x2+u2*t,v1:u1,v2:u2,after:false}}
 const c1=S.x1+(K.push?0:K.u1*tc),c2=S.x2+(K.push?0:K.u2*tc);return {x1:c1+K.v1*(t-tc),x2:c2+K.v2*(t-tc),v1:K.v1,v2:K.v2,after:true}}
const ke=(m,v)=>.5*m*v*v;
const TRK={
 init(P){return tState(P)},
 onParam(id,v,S,P){if(id==='slow')return;Object.assign(S,tState(P))},
 step(dt,P,S,snd){if(S.done)return;const was=S.t;S.t=Math.min(S.end,S.t+dt*P.slow);const K=cK(P);if(snd&&(K.push||K.hit)&&was<S.tc&&S.t>=S.tc)snd.blip(P.e>.5||K.push?900:300,.04,.05);if(S.t>=S.end)S.done=true},
 readout(S,P,L){const A=ar(L),K=cK(P),q=tAt(S,P),pb=K.m1*K.u1+K.m2*K.u2,pa=K.m1*K.v1+K.m2*K.v2,kb=ke(K.m1,K.u1)+ke(K.m2,K.u2),ka=ke(K.m1,K.v1)+ke(K.m2,K.v2);
  return [[A?'السرعتان الآن':'Velocities now',nf(q.v1)+' , '+nf(q.v2)+' m/s'],[A?'الزخم الكلي قبل':'Total momentum before',nf(pb)+' kg·m/s'],[A?'الزخم الكلي بعد':'Total momentum after',q.after?nf(pa)+' kg·m/s':'–'],
   [A?'الطاقة الحركية قبل':'Kinetic energy before',nf(kb)+' J'],[A?'الطاقة الحركية بعد':'Kinetic energy after',q.after?nf(ka)+' J':'–'],[ka<kb-1e-9?(A?'الطاقة المفقودة':'Energy lost'):(A?'الطاقة المكتسبة':'Energy gained'),q.after?nf(Math.abs(ka-kb))+' J':'–']]},
 badge(S,P,L){const K=cK(P),q=tAt(S,P);if(!(K.push||K.hit))return tr(L,'They never meet','لا يلتقيان');if(!q.after)return K.push?tr(L,'At rest: total p = 0','ساكنتان: الزخم الكلي = 0'):tr(L,'Before the collision','قبل التصادم');
  if(K.push)return tr(L,'Still p = 0: the lighter cart gets more KE','ما زال p = 0: العربة الأخف تأخذ طاقة حركية أكبر');if(P.e>=.999)return tr(L,'Elastic: p and KE both conserved','مرن: الزخم والطاقة الحركية محفوظان');if(P.e<=.001)return tr(L,'They stick: p conserved, KE lost','التصقتا: الزخم محفوظ والطاقة الحركية تُفقد');return tr(L,'p conserved, some KE lost','الزخم محفوظ، وجزء من الطاقة يُفقد')},
 hud(x,V,C,S,P,L,hi){const A=ar(L),B=col2(V),K=cK(P),q=tAt(S,P),af=q.after,col=[C.a||'#2F6FD0',C.ok||'#1E8A55',C.ink];
  const rows=(f,u)=>[[f(K.m1,u?K.u1:K.v1)],[f(K.m2,u?K.u2:K.v2)]].map(r=>r[0]),pF=(m,v)=>m*v,kF=ke;
  const bars=(Bx,title,F,unit,hk,signed)=>{panel(x,Bx,C,hi===hk,title,A);const b0=rows(F,true),a0=af?rows(F,false):null,tb=b0[0]+b0[1],ta=a0?a0[0]+a0[1]:null,vals=[...b0,tb].concat(a0?[...a0,ta]:[]),mx=Math.max(.01,...vals.map(Math.abs)),sm=Bx.w<200;
   const lx=Bx.x+(sm?8:58),wv=Bx.w-(sm?16:76),cx=signed?lx+wv/2:lx,sc=(signed?wv/2:wv)/mx,rh=(Bx.h-(sm?28:34))/7.4,y0=Bx.y+(sm?24:28);
   x.font='600 '+(sm?9:10)+'px "IBM Plex Mono",monospace';x.direction='ltr';
   const draw=(arr,tot,yy,lab)=>{if(!sm){x.fillStyle=C.muted;x.textAlign='left';x.fillText(lab,Bx.x+8,yy+rh*.9)}[arr[0],arr[1],tot].forEach((v,i)=>{const y=yy+i*rh;x.fillStyle=alpha2(col[i],i===2?.85:.75);const w=v*sc;x.fillRect(w>=0?cx:cx+w,y+2,Math.abs(w),rh-4);x.fillStyle=C.ink;x.textAlign='left';if(!sm)x.fillText(nf(v),w>=0?cx+w+4:cx+4,y+rh-4)})};
   draw(b0,tb,y0,A?'قبل':'before');if(a0)draw(a0,ta,y0+rh*3.6,A?'بعد':'after');if(signed){x.strokeStyle=C.muted;x.beginPath();x.moveTo(cx,y0);x.lineTo(cx,y0+rh*6.6);x.stroke()}
   x.textAlign='left';x.direction='inherit';if(!sm){x.fillStyle=C.muted;x.font='600 10px "IBM Plex Mono",monospace';x.fillText(unit,Bx.x+Bx.w-(unit.length*6.2)-8,Bx.y+Bx.h-5)}};
  bars(B[0],A?'الزخم p = mv':'Momentum p = mv',pF,'kg·m/s','p',true);bars(B[1],A?'الطاقة الحركية KE = p² ÷ 2m':'Kinetic energy KE = p² ÷ 2m',kF,'J','ke',false);workBox(x,V,C,S,P,L,hi)},
 draw2d(x,V,C,S,P,hi){const q=tAt(S,P),R=V.w>=640?V.w-Math.min(330,V.w*.36)-30:V.w-12,sc=(R-20)/(2*TE),X=v=>10+(v+TE)*sc,y=V.h*.7;x.fillStyle=alpha2(C.ink,.2);x.fillRect(X(-TE),y,2*TE*sc,4);
  x.fillStyle=C.a;x.fillRect(X(q.x1-TL/2),y-26,TL*sc,24);x.fillStyle=C.ok;x.fillRect(X(q.x2-TL/2),y-26,TL*sc,24)},
 three:null};
/* worked example: the new momentum of each cart after the hit, step by step */
function workBox(x,V,C,S,P,L,hi){const A=ar(L),K=cK(P),q=tAt(S,P),wide=V.w>=640;if(!(K.push||K.hit))return;
 const m1=nf(K.m1,1),m2=nf(K.m2,1),f=v=>nf(v,2),pb1=K.m1*K.u1,pb2=K.m2*K.u2,pa1=K.m1*K.v1,pa2=K.m2*K.v2,pb=pb1+pb2,pa=pa1+pa2,u='kg·m/s',ps=v=>v<0?'('+f(v)+')':f(v);
 const L1=[[1,A?'قبل التصادم':'Before the hit'],[0,'p₁ = m₁v₁ = '+m1+' × '+ps(K.u1)+' = '+f(pb1)+' '+u],[0,'p₂ = m₂v₂ = '+m2+' × '+ps(K.u2)+' = '+f(pb2)+' '+u],[2,'p = p₁ + p₂ = '+f(pb1)+' + '+ps(pb2)+' = '+f(pb)+' '+u]];
 let L2;if(K.push)L2=[[0,'p₁′ + p₂′ = 0  →  p₁′ = −p₂′'],[0,'p₂′ = m₂v₂′ = '+m2+' × '+ps(K.v2)+' = '+f(pa2)+' '+u],[0,'v₁′ = p₁′ ÷ m₁ = '+ps(pa1)+' ÷ '+m1+' = '+f(K.v1)+' m/s']];
 else if(P.e<=.001)L2=[[0,(A?'تلتصقان: ':'They stick: ')+'v′ = p ÷ (m₁ + m₂)'],[0,'   = '+f(pb)+' ÷ '+nf(K.m1+K.m2,1)+' = '+f(K.v1)+' m/s'],[0,'p₁′ = m₁v′ = '+m1+' × '+ps(K.v1)+' = '+f(pa1)+' '+u],[0,'p₂′ = m₂v′ = '+m2+' × '+ps(K.v2)+' = '+f(pa2)+' '+u]];
 else if(P.e>=.999)L2=[[0,'v₁′ = [(m₁ − m₂)v₁ + 2m₂v₂] ÷ (m₁ + m₂) = '+f(K.v1)+' m/s'],[0,'v₂′ = [(m₂ − m₁)v₂ + 2m₁v₁] ÷ (m₁ + m₂) = '+f(K.v2)+' m/s'],[0,'p₁′ = m₁v₁′ = '+m1+' × '+ps(K.v1)+' = '+f(pa1)+' '+u],[0,'p₂′ = m₂v₂′ = '+m2+' × '+ps(K.v2)+' = '+f(pa2)+' '+u]];
 else L2=[[0,'e = '+nf(P.e,2)+':  v₁′ = '+f(K.v1)+' m/s,  v₂′ = '+f(K.v2)+' m/s'],[0,'p₁′ = m₁v₁′ = '+m1+' × '+ps(K.v1)+' = '+f(pa1)+' '+u],[0,'p₂′ = m₂v₂′ = '+m2+' × '+ps(K.v2)+' = '+f(pa2)+' '+u]];
 L2.unshift([1,A?'بعد التصادم: الزخم الجديد':'After the hit: the new momentum']);L2.push([2,'p′ = p₁′ + p₂′ = '+f(pa1)+' + '+ps(pa2)+' = '+f(pa)+' '+u+'  ✓']);
 let lines=L1.concat(q.after?L2:[[3,A?'بعد التصادم: …':'After the hit: …']]);if(!wide)lines=lines.filter(l=>l[0]===2||l[0]===3);const fs=wide?12:10,lh=fs+5,w=wide?Math.min(430,V.w*.42):V.w-16,h=lines.length*lh+30,bx=8,by=V.h-h-30;
 panel(x,{x:bx,y:by,w,h},C,hi==='p',A?'مثال محلول: الزخم الجديد':'Worked example: the new momentum',A);x.direction='ltr';x.textAlign='left';
 lines.forEach(([k,t],i)=>{x.font=(k===1?'700 ':'600 ')+fs+'px '+(k===1&&A?'system-ui':'"IBM Plex Mono",monospace');x.fillStyle=k===2?'#E07B00':k===3?C.muted:k===1?(C.a||'#2F6FD0'):C.ink;
  if(k===1&&A){x.direction='rtl';x.textAlign='right';x.fillText(t,bx+w-10,by+26+lh*(i+.7));x.direction='ltr';x.textAlign='left'}else x.fillText(t,bx+10,by+26+lh*(i+.7))});x.direction='inherit'}
const GT={};
function cartMesh(TH,col){const g=new TH.Group(),m=new TH.MeshStandardMaterial({color:col,roughness:.4,metalness:.15});const b=new TH.Mesh(new TH.BoxGeometry(TL,.06,.12),m);b.position.y=.05;g.add(b);
 const blk=new TH.Mesh(new TH.BoxGeometry(.1,.06,.08),new TH.MeshStandardMaterial({color:0x6b7378,metalness:.6,roughness:.3}));blk.position.y=.11;g.add(blk);g.userData.blk=blk;g.userData.mat=m;
 const sail=new TH.Mesh(new TH.BoxGeometry(.004,.08,.1),new TH.MeshStandardMaterial({color:0x222222}));sail.position.set(0,.12,0);sail.visible=false;g.add(sail);return g}
TRK.three={fov:()=>40,
 build(TH,sc,S,C){lights(TH,sc);const g=GT;g.floor=new TH.Mesh(new TH.PlaneGeometry(10,6),new TH.MeshStandardMaterial({color:0xbdb4a0,roughness:.9}));g.floor.rotation.x=-Math.PI/2;g.floor.position.y=-.75;sc.add(g.floor);
  const tbl=new TH.Mesh(new TH.BoxGeometry(3.6,.05,.7),new TH.MeshStandardMaterial({color:0x8a6a4a,roughness:.8}));tbl.position.y=-.045;sc.add(tbl);
  [-1.7,1.7].forEach(x=>[-.3,.3].forEach(z=>{const l=new TH.Mesh(new TH.BoxGeometry(.05,.7,.05),new TH.MeshStandardMaterial({color:0x5a4430}));l.position.set(x,-.4,z);sc.add(l)}));
  const beam=new TH.Mesh(new TH.BoxGeometry(2*TE,.03,.1),new TH.MeshStandardMaterial({color:0xc9ced2,metalness:.5,roughness:.3}));beam.position.y=.005;sc.add(beam);
  [-TE,TE].forEach(x=>{const s=new TH.Mesh(new TH.BoxGeometry(.03,.1,.14),new TH.MeshStandardMaterial({color:0x333333}));s.position.set(x,.05,0);sc.add(s)});
  for(let i=-3;i<=3;i++){const s=label3(TH,(i/2).toFixed(1)+' m','#13232b',.05);s.position.set(i/2,.03,.12);sc.add(s)}
  g.c1=cartMesh(TH,0x2f6fd0);g.c2=cartMesh(TH,0x1e8a55);sc.add(g.c1,g.c2);
  g.sp=new TH.Mesh(new TH.CylinderGeometry(.015,.015,.05,10),new TH.MeshStandardMaterial({color:0xb0b0b0,metalness:.7}));g.sp.rotation.z=Math.PI/2;sc.add(g.sp);
  g.vel=new TH.Mesh(new TH.BoxGeometry(.012,.05,.1),new TH.MeshStandardMaterial({color:0x7a5a3a}));sc.add(g.vel);
  const A3=c=>{const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),.2,c,.04,.03);a.visible=false;sc.add(a);return a};g.a1=A3(0x2f6fd0);g.a2=A3(0x1e8a55);
  g.l1=label3(TH,'1 kg','#13232b',.05);g.l2=label3(TH,'1 kg','#13232b',.05);sc.add(g.l1,g.l2)},
 update(TH,S,P,C,hi,cm){const g=GT,K=cK(P),q=tAt(S,P),ink=C.dark?'#e8eef0':'#13232b';g.floor.material.color.set(C.dark?'#4a463f':'#bdb4a0');
  g.c1.position.set(q.x1,.02,0);g.c2.position.set(q.x2,.02,0);[[g.c1,K.m1],[g.c2,K.m2]].forEach(([c,m])=>{const s=Math.cbrt(m/1);c.userData.blk.scale.set(s,s,s);c.userData.blk.position.y=.08+.03*s});
  g.c1.userData.mat.emissive.setHex(hi==='carts'?0x222200:0);g.c2.userData.mat.emissive.setHex(hi==='carts'?0x222200:0);
  const elas=P.e>.001&&!K.push;g.sp.visible=elas||K.push;g.sp.position.set(q.x2-TL/2-.02,.06,0);g.vel.visible=!elas&&!K.push;g.vel.position.set(q.x2-TL/2-.006,.06,0);
  const k=.1;if(Math.abs(q.v1)>.01)setArrow(TH,g.a1,q.x1,.22,0,Math.sign(q.v1),0,Math.abs(q.v1)*k);else g.a1.visible=false;if(Math.abs(q.v2)>.01)setArrow(TH,g.a2,q.x2,.27,0,Math.sign(q.v2),0,Math.abs(q.v2)*k);else g.a2.visible=false;
  relabel(g.l1,nf(K.m1,1)+' kg',ink);relabel(g.l2,nf(K.m2,1)+' kg',ink);g.l1.position.set(q.x1,.2,.09);g.l2.position.set(q.x2,.25,.09)},
 observer(S,P){return clear({pos:[0,1.15,3.7],look:[0,0,0]},.8)},
 zoom(S,P){const q=tAt(S,P),c=(q.x1+q.x2)/2;return clear({pos:[c,.45,1.4],look:[c,.06,0]},.6)},
 ride(S,P){const q=tAt(S,P);return {pos:[q.x1-.25,.16,.0],look:[q.x1+1,.1,0]}}};
const TRK_SPEC={id:'track',lang:'en',cam:'observer',title:{en:'Collisions',ar:'التصادمات'},
 ui:{en:{ride:'Ride cart 1'},ar:{ride:'اركب العربة 1'}},
 alt:{en:'Two carts on an air track collide elastically, stick together, or push apart, with momentum and kinetic energy bars before and after.',ar:'عربتان على مسار هوائي تتصادمان تصادمًا مرنًا أو تلتصقان أو تتباعدان، مع أعمدة الزخم والطاقة الحركية قبل وبعد.'},
 params:[{id:'e',hero:true,label:{en:'Bounciness e (1 elastic, 0 stick)',ar:'المرونة e (1 مرن، 0 التصاق)'},min:0,max:1,step:.05,value:1,fmt:(v,L)=>(+v).toFixed(2)+(v>=1?(L==='ar'?' مرن':' elastic'):v<=0?(L==='ar'?' التصاق':' stick'):'')},
  {id:'m1',label:{en:'Mass of cart 1 (blue)',ar:'كتلة العربة 1 (الزرقاء)'},min:.5,max:5,step:.1,value:1,fmt:v=>(+v).toFixed(1)+' kg'},
  {id:'m2',label:{en:'Mass of cart 2 (green)',ar:'كتلة العربة 2 (الخضراء)'},min:.5,max:5,step:.1,value:1,fmt:v=>(+v).toFixed(1)+' kg'},
  {id:'v1',label:{en:'Velocity of cart 1',ar:'سرعة العربة 1'},min:-3,max:3,step:.1,value:2,fmt:v=>(+v).toFixed(1)+' m/s'},
  {id:'v2',label:{en:'Velocity of cart 2',ar:'سرعة العربة 2'},min:-3,max:3,step:.1,value:0,fmt:v=>(+v).toFixed(1)+' m/s'},
  {id:'kind',label:{en:'Event',ar:'الحدث'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'دفع متبادل (انفجار)':'push apart (explosion)'):(L==='ar'?'تصادم':'collision')},
  {id:'slow',label:{en:'Speed of time',ar:'سرعة الزمن'},min:.1,max:1,step:.05,value:.5,fmt:(v,L)=>v>=1?(L==='ar'?'حقيقي':'real'):'× '+(+v).toFixed(2)}],
 elements:[{id:'carts',label:{en:'Carts',ar:'العربتان'},note:{en:'An air track: almost no friction, so the two carts form an isolated system.',ar:'مسار هوائي: احتكاك شبه معدوم، فتكوّن العربتان نظامًا معزولًا.'}},
  {id:'p',label:{en:'Momentum bars',ar:'أعمدة الزخم'},note:{en:'The total (dark bar) is the same before and after in every collision.',ar:'المجموع (العمود الداكن) هو نفسه قبل وبعد في كل تصادم.'}},
  {id:'ke',label:{en:'Kinetic energy bars',ar:'أعمدة الطاقة الحركية'},note:{en:'KE = ½mv² = p² ÷ 2m. Conserved only in an elastic collision.',ar:'KE = ½mv² = p² ÷ 2m. تُحفظ فقط في التصادم المرن.'}}],
 beats:[
  {label:{en:'Elastic: equal masses',ar:'مرن: كتلتان متساويتان'},cam:'observer',reset:true,set:{e:1,m1:1,m2:1,v1:2,v2:0,kind:0,slow:.5},play:true,focus:'p',
   caption:{en:'A 1.0 kg cart at 2.0 m/s hits an identical cart at rest. In this elastic collision they swap velocities: the first stops and the second moves off at 2.0 m/s. Momentum 2.0 kg·m/s before and after; kinetic energy 2.0 J before and after.',ar:'عربة كتلتها 1.0 kg بسرعة 2.0 m/s تصطدم بعربة مماثلة ساكنة. في هذا التصادم المرن تتبادلان السرعتين: تتوقف الأولى وتنطلق الثانية بسرعة 2.0 m/s. الزخم 2.0 kg·m/s قبل وبعد، والطاقة الحركية 2.0 J قبل وبعد.'}},
  {label:{en:'They stick together',ar:'تلتصقان معًا'},cam:'observer',reset:true,set:{e:0,m1:1,m2:1,v1:2,v2:0,kind:0,slow:.5},play:true,focus:'ke',
   caption:{en:'Now the carts stick (perfectly inelastic). Momentum is still conserved: 2.0 = (1.0 + 1.0) × v, so v = 1.0 m/s. But KE drops from 2.0 J to 1.0 J: half is turned into heat and sound.',ar:'الآن تلتصق العربتان (تصادم عديم المرونة تمامًا). الزخم ما زال محفوظًا: 2.0 = (1.0 + 1.0) × v، إذن v = 1.0 m/s. لكن الطاقة الحركية تنخفض من 2.0 J إلى 1.0 J: يتحول نصفها إلى حرارة وصوت.'}},
  {label:{en:'Heavy hits light',ar:'ثقيلة تصطدم بخفيفة'},cam:'observer',reset:true,set:{e:1,m1:2,m2:1,v1:2,v2:0,kind:0,slow:.5},play:true,focus:'p',
   caption:{en:'A 2.0 kg cart at 2.0 m/s hits a 1.0 kg cart at rest, elastically. v₁′ = (m₁ − m₂)v₁ ÷ (m₁ + m₂) = 0.67 m/s and v₂′ = 2m₁v₁ ÷ (m₁ + m₂) = 2.67 m/s. Check: p = 4.0 kg·m/s and KE = 4.0 J, before and after.',ar:'عربة كتلتها 2.0 kg بسرعة 2.0 m/s تصطدم تصادمًا مرنًا بعربة كتلتها 1.0 kg ساكنة. v₁′ = (m₁ − m₂)v₁ ÷ (m₁ + m₂) = 0.67 m/s و v₂′ = 2m₁v₁ ÷ (m₁ + m₂) = 2.67 m/s. تحقق: p = 4.0 kg·m/s و KE = 4.0 J قبل وبعد.'}},
  {label:{en:'Light hits heavy',ar:'خفيفة تصطدم بثقيلة'},cam:'observer',reset:true,set:{e:1,m1:1,m2:2,v1:2,v2:0,kind:0,slow:.5},play:true,focus:'ke',
   caption:{en:'Swap them: a 1.0 kg cart at 2.0 m/s hits a 2.0 kg cart at rest. The light cart bounces back at −0.67 m/s and the heavy one moves off at 1.33 m/s. Total p is still 2.0 kg·m/s: the negative momentum of cart 1 is balanced by cart 2.',ar:'بدّل العربتين: عربة كتلتها 1.0 kg بسرعة 2.0 m/s تصطدم بعربة كتلتها 2.0 kg ساكنة. ترتد الخفيفة بسرعة −0.67 m/s وتنطلق الثقيلة بسرعة 1.33 m/s. الزخم الكلي ما زال 2.0 kg·m/s: الزخم السالب للعربة 1 يعادله زخم العربة 2.'}},
  {label:{en:'Both bounce back',ar:'ترتدان كلتاهما'},cam:'observer',reset:true,set:{e:1,m1:1,m2:2,v1:2,v2:-1,kind:0,slow:.5},play:true,focus:'p',
   caption:{en:'Now both carts move toward each other: 1.0 kg at +2.0 m/s and 2.0 kg at −1.0 m/s. Total p = 2.0 + (−2.0) = 0. In this elastic collision both bounce back: v₁′ = −2.0 m/s and v₂′ = +1.0 m/s. The new momenta are −2.0 and +2.0 kg·m/s: the total is still 0, and KE is 3.0 J before and after.',ar:'الآن تتحرك العربتان نحو بعضهما: 1.0 kg بسرعة +2.0 m/s و 2.0 kg بسرعة −1.0 m/s. الزخم الكلي p = 2.0 + (−2.0) = 0. في هذا التصادم المرن ترتد كلتاهما: v₁′ = −2.0 m/s و v₂′ = +1.0 m/s. الزخمان الجديدان −2.0 و +2.0 kg·m/s: المجموع ما زال 0، والطاقة الحركية 3.0 J قبل وبعد.'}},
  {label:{en:'A softer bounce',ar:'ارتداد أضعف'},cam:'observer',reset:true,set:{e:.5,m1:1,m2:2,v1:2,v2:-1,kind:0,slow:.5},play:true,focus:'ke',
   caption:{en:'The same carts with a softer bumper (e = 0.5). They still bounce back, but more slowly: v₁′ = −1.0 m/s and v₂′ = +0.5 m/s. Momentum is still 0 in total, but KE drops from 3.0 J to 0.75 J.',ar:'العربتان نفسهما مع مصد أنعم (e = 0.5). ما زالتا ترتدان لكن بسرعة أقل: v₁′ = −1.0 m/s و v₂′ = +0.5 m/s. الزخم الكلي ما زال 0، لكن الطاقة الحركية تنخفض من 3.0 J إلى 0.75 J.'}},
  {label:{en:'Push apart',ar:'دفع متبادل'},cam:'observer',reset:true,set:{e:1,m1:2,m2:1,v1:0,v2:2,kind:1,slow:.5},play:true,focus:'ke',
   caption:{en:'A spring pushes a 2.0 kg cart and a 1.0 kg cart apart from rest. Total p = 0 before, so after: 2.0 × v₁ + 1.0 × 2.0 = 0, v₁ = −1.0 m/s. Both have p = 2.0 kg·m/s in size, but KE = p² ÷ 2m gives the lighter cart twice the energy: 2.0 J against 1.0 J.',ar:'نابض يدفع عربتين كتلتاهما 2.0 kg و 1.0 kg من السكون. الزخم الكلي = 0 قبل، إذن بعد: 2.0 × v₁ + 1.0 × 2.0 = 0، و v₁ = −1.0 m/s. لكلٍّ منهما زخم مقداره 2.0 kg·m/s، لكن KE = p² ÷ 2m يعطي العربة الأخف ضعف الطاقة: 2.0 J مقابل 1.0 J.'}}],
 module:TRK};

/* ======================= CAR CRASHES ======================= */
/* Book: Example 3 (1875 kg at 23 m/s rear-ends 1025 kg at 17 m/s on ice, they stick → 21 m/s),
   Example 5 (1325 kg north at 27.0 m/s hits 2165 kg east at 11.0 m/s, they stick).
   OWN NUMBERS: the head-on crash (1500 kg east at 20 m/s, 1000 kg west at 25 m/s). Cars stick together in every crash. */
const XT=2.2;
function xK(P){const ang=P.lay===0?0:P.lay===1?Math.PI/2:Math.PI;/* A moves east (lay 0, 2) or north (lay 1); B moves east, or west (head-on) */
 const aDir=P.lay===1?[0,1]:[1,0],bDir=P.lay===2?[-1,0]:[1,0],pA=[P.mA*P.vA*aDir[0],P.mA*P.vA*aDir[1]],pB=[P.mB*P.vB*bDir[0],P.mB*P.vB*bDir[1]],p=[pA[0]+pB[0],pA[1]+pB[1]],M=P.mA+P.mB;
 return {aDir,bDir,pA,pB,p,M,v:[p[0]/M,p[1]/M],vs:Math.hypot(p[0],p[1])/M,kb:ke(P.mA,P.vA)+ke(P.mB,P.vB),ka:Math.hypot(p[0],p[1])**2/(2*M)}}
function xHit(P){return P.lay!==0||P.vA>P.vB}
function xAt(S,P){const K=xK(P),t=S.t,h=xHit(P);let A,B;
 const ca=P.lay===0?[-2.2,0]:P.lay===1?[0,-1.6]:[-2.2,0],cb=P.lay===0?[2.2,0]:P.lay===1?[-2.2,0]:[2.2,0];/* centres at the moment of impact */
 if(!h||t<XT){A=[ca[0]+K.aDir[0]*P.vA*(t-XT),ca[1]+K.aDir[1]*P.vA*(t-XT)];B=[cb[0]+K.bDir[0]*P.vB*(t-XT),cb[1]+K.bDir[1]*P.vB*(t-XT)];return {A,B,after:false}}
 const u=t-XT;return {A:[ca[0]+K.v[0]*u,ca[1]+K.v[1]*u],B:[cb[0]+K.v[0]*u,cb[1]+K.v[1]*u],after:true}}
function xState(P){return {t:0,end:XT+3,done:false}}
const dirW=(x,n,L)=>{const A=ar(L);if(Math.hypot(x,n)<1e-9)return '';if(Math.abs(n)<1e-9)return x>0?(A?'شرقًا':'east'):(A?'غربًا':'west');if(Math.abs(x)<1e-9)return n>0?(A?'شمالًا':'north'):(A?'جنوبًا':'south');
 const a=Math.round(deg(Math.atan(Math.abs(n)/Math.abs(x))));return a+'° '+(A?(n>0?'شمال':'جنوب')+' '+(x>0?'الشرق':'الغرب'):(n>0?'north':'south')+' of '+(x>0?'east':'west'))};
const CRS={
 init(P){return xState(P)},
 onParam(id,v,S,P){if(id==='slow')return;Object.assign(S,xState(P))},
 step(dt,P,S,snd){if(S.done)return;const was=S.t;S.t=Math.min(S.end,S.t+dt*P.slow);if(snd&&xHit(P)&&was<XT&&S.t>=XT)snd.blip(160,.14,.06);if(S.t>=S.end)S.done=true},
 readout(S,P,L){const A=ar(L),K=xK(P),q=xAt(S,P);return [[A?'زخم السيارة A':'Momentum of car A',sciN(P.mA*P.vA,3)+' kg·m/s'],[A?'زخم السيارة B':'Momentum of car B',sciN(P.mB*P.vB,3)+' kg·m/s'],[A?'الزخم الكلي':'Total momentum',sciN(Math.hypot(...K.p),3)+' kg·m/s'],
  [A?'السرعة بعد الالتصاق':'Velocity after sticking',xHit(P)?nf(K.vs,1)+' m/s '+dirW(K.v[0],K.v[1],L):'–'],[A?'الطاقة الحركية قبل':'Kinetic energy before',sciN(K.kb,3)+' J'],[A?'الطاقة الحركية بعد':'Kinetic energy after',xHit(P)?sciN(K.ka,3)+' J':'–'],[A?'نسبة الطاقة المفقودة':'Share of KE lost',xHit(P)?Math.round(100*(1-K.ka/K.kb))+' %':'–']]},
 badge(S,P,L){const K=xK(P),q=xAt(S,P);if(!xHit(P))return tr(L,'Car A never catches car B','السيارة A لا تلحق بالسيارة B');if(!q.after)return tr(L,'Before: total p = ','قبل: الزخم الكلي = ')+sciN(Math.hypot(...K.p),2)+' kg·m/s';return tr(L,'Stuck together: ','التصقتا: ')+nf(K.vs,1)+' m/s '+dirW(K.v[0],K.v[1],L)},
 hud(x,V,C,S,P,L,hi){const A=ar(L),B=col2(V),K=xK(P),P1=B[0],sm=P1.w<200,two=P.lay===1;panel(x,P1,C,hi==='vec',A?'اجمع الزخم (رأس بذيل)':'Add the momenta (tip to tail)',A);
  const a=K.pA,r=K.p,pts=[[0,0],a,r],xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),mnx=Math.min(...xs),mxx=Math.max(...xs),mny=Math.min(...ys),mxy=Math.max(...ys);
  const W=P1.w-(sm?24:(two?120:60)),H=P1.h-(sm?40:58),s=Math.min(W/Math.max(1,mxx-mnx),H/Math.max(1,mxy-mny)),ox=P1.x+(sm?12:30)+(W-(mxx-mnx)*s)/2-mnx*s,oy=P1.y+(sm?24:30)+(H-(mxy-mny)*s)/2+mxy*s;
  const one=!two,ob=one?-22:0,orr=one?14:0,SP=p=>[ox+p[0]*s,oy-p[1]*s],A0=SP([0,0]),A1=SP(a),R1=SP(r),w=sm?2:2.5;
  arrow(x,A0[0],A0[1],A1[0],A1[1],C.a||'#2F6FD0',w);arrow(x,A1[0],A1[1]+ob,R1[0],R1[1]+ob,C.ok||'#1E8A55',w);arrow(x,A0[0],A0[1]+orr,R1[0],R1[1]+orr,'#E07B00',w+.5);
  if(!sm){x.font='700 11px "IBM Plex Mono",monospace';x.direction='ltr';x.textAlign='center';x.fillStyle=C.a||'#2F6FD0';x.fillText('A '+sciN(P.mA*P.vA,2),two?A1[0]-30:(A0[0]+A1[0])/2,two?(A0[1]+A1[1])/2:A0[1]-5);
   x.fillStyle=C.ok||'#1E8A55';if(two){x.textAlign='left';x.fillText('B '+sciN(P.mB*P.vB,2),(A1[0]+R1[0])/2-10,A1[1]-8)}else x.fillText('B '+sciN(P.mB*P.vB,2),(A1[0]+R1[0])/2,A1[1]+ob-6);
   x.textAlign='center';x.fillStyle='#E07B00';x.fillText((A?'المجموع ':'total ')+sciN(Math.hypot(...K.p),2),(A0[0]+R1[0])/2+(two?34:0),(A0[1]+R1[1])/2+orr+(two?0:15));x.textAlign='left';x.direction='inherit'}
  const P2=B[1],s2=P2.w<200;panel(x,P2,C,hi==='num',A?'الحسابات':'The numbers',A);x.direction='ltr';x.font='600 '+(s2?10:12)+'px "IBM Plex Mono",monospace';x.fillStyle=C.ink;
  const M=P.mA+P.mB,lines=two?['p = √('+sciN(Math.abs(K.p[0]),3)+'² + '+sciN(Math.abs(K.p[1]),3)+'²)','  = '+sciN(Math.hypot(...K.p),3)+' kg·m/s','v = p ÷ (mA + mB) = '+nf(K.vs,1)+' m/s','θ = tan⁻¹(pN ÷ pE) = '+dirW(K.v[0],K.v[1],'en').split(' ')[0],'KE: '+sciN(K.kb,2)+' J → '+sciN(K.ka,2)+' J']:
   ['p = '+sciN(P.mA*P.vA,3)+(P.lay===2?' − ':' + ')+sciN(P.mB*P.vB,3),'  = '+sciN(K.p[0],3)+' kg·m/s','v = p ÷ (mA + mB) = '+sciN(K.p[0],3)+' ÷ '+M,'  = '+nf(K.v[0],1)+' m/s','KE: '+sciN(K.kb,2)+' J → '+sciN(K.ka,2)+' J'];
  const ll=s2?lines.slice(0,3):lines,lh=(P2.h-22)/(ll.length+.4);ll.forEach((t,i)=>x.fillText(t,P2.x+10,P2.y+22+lh*(i+.75)));x.direction='inherit'},
 draw2d(x,V,C,S,P,hi){const q=xAt(S,P),R=V.w>=640?V.w-Math.min(330,V.w*.36)-30:V.w-12,cx=R/2,cy=V.h*.55,sc=Math.min(R,V.h)/90;x.fillStyle=C.a;x.fillRect(cx+q.A[0]*sc-8,cy-q.A[1]*sc-8,16,16);x.fillStyle=C.ok;x.fillRect(cx+q.B[0]*sc-8,cy-q.B[1]*sc-8,16,16)},
 three:null};
const GX={};
CRS.three={fov:()=>48,
 build(TH,sc,S,C){lights(TH,sc);const g=GX;g.ice=new TH.Mesh(new TH.PlaneGeometry(400,400),new TH.MeshStandardMaterial({color:0xdfeef5,roughness:.15,metalness:.1}));g.ice.rotation.x=-Math.PI/2;sc.add(g.ice);
  const rm=new TH.MeshStandardMaterial({color:0x8d969c,roughness:.6,transparent:true,opacity:.5});const r1=new TH.Mesh(new TH.PlaneGeometry(400,9),rm);r1.rotation.x=-Math.PI/2;r1.position.y=.01;sc.add(r1);g.r2=new TH.Mesh(new TH.PlaneGeometry(9,400),rm);g.r2.rotation.x=-Math.PI/2;g.r2.position.y=.012;sc.add(g.r2);
  for(let v=-80;v<=80;v+=20){if(!v)continue;const s=label3(TH,v+' m','#13232b',1.4);s.position.set(v,.6,6);sc.add(s)}
  g.A=carMesh(TH,0x2f6fd0);g.B=carMesh(TH,0x1e8a55);sc.add(g.A,g.B);
  const A3=c=>{const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,c,1.2,.8);a.visible=false;sc.add(a);return a};g.aA=A3(0x2f6fd0);g.aB=A3(0x1e8a55);g.aR=A3(0xe07b00);
  g.trA=dashLine(TH,0x2f6fd0,2);g.trB=dashLine(TH,0x1e8a55,2);g.trR=dashLine(TH,0xe07b00,2);sc.add(g.trA,g.trB,g.trR)},
 update(TH,S,P,C,hi,cm){const g=GX,K=xK(P),q=xAt(S,P);g.ice.material.color.set(C.dark?'#3d4a52':'#dfeef5');g.r2.visible=P.lay===1;
  const yaw=d=>Math.atan2(d[1],d[0]),heading=q.after?(Math.hypot(...K.v)>1e-6?yaw(K.v):null):null;
  g.A.position.set(q.A[0],0,-q.A[1]);g.B.position.set(q.B[0],0,-q.B[1]);g.A.rotation.y=yaw(K.aDir);g.B.rotation.y=yaw(K.bDir);
  const k=P.lay===1?.18:.12;const vA=q.after?K.v:[K.aDir[0]*P.vA,K.aDir[1]*P.vA],vB=q.after?K.v:[K.bDir[0]*P.vB,K.bDir[1]*P.vB];
  if(!q.after){setArrow(TH,g.aA,q.A[0],2.3,-q.A[1],vA[0],0,Math.hypot(...vA)*k,-vA[1]);setArrow(TH,g.aB,q.B[0],2.3,-q.B[1],vB[0],0,Math.hypot(...vB)*k,-vB[1]);g.aR.visible=false}
  else{g.aA.visible=g.aB.visible=false;const c=[(q.A[0]+q.B[0])/2,(q.A[1]+q.B[1])/2];if(K.vs>.01)setArrow(TH,g.aR,c[0],2.6,-c[1],K.v[0],0,K.vs*k*1.6,-K.v[1]);else g.aR.visible=false}
  const ca=xAt({t:XT},P);setLine(g.trA,[[ca.A[0]-K.aDir[0]*P.vA*XT,.03,-(ca.A[1]-K.aDir[1]*P.vA*XT)],[q.after?ca.A[0]:q.A[0],.03,-(q.after?ca.A[1]:q.A[1])]]);
  setLine(g.trB,[[ca.B[0]-K.bDir[0]*P.vB*XT,.03,-(ca.B[1]-K.bDir[1]*P.vB*XT)],[q.after?ca.B[0]:q.B[0],.03,-(q.after?ca.B[1]:q.B[1])]]);
  g.trR.visible=q.after;if(q.after){const c0=[(ca.A[0]+ca.B[0])/2,(ca.A[1]+ca.B[1])/2],c=[(q.A[0]+q.B[0])/2,(q.A[1]+q.B[1])/2];setLine(g.trR,[[c0[0],.04,-c0[1]],[c[0],.04,-c[1]]])}},
 observer(S,P){const q=xAt(S,P),c=[(q.A[0]+q.B[0])/2,(q.A[1]+q.B[1])/2];return clear({pos:[c[0]+6,P.lay===1?20:12,-c[1]+(P.lay===1?34:30)],look:[c[0],0,-c[1]]},.7)},
 zoom(S,P){const K=xK(P),e=xAt({t:XT+3},P),s0=xAt({t:0},P),xs=[e.A[0],e.B[0],s0.A[0],s0.B[0]],ns=[e.A[1],e.B[1],s0.A[1],s0.B[1]],cx=(Math.min(...xs)+Math.max(...xs))/2,cn=(Math.min(...ns)+Math.max(...ns))/2,ext=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ns)-Math.min(...ns))+12;return clear({pos:[cx,ext*1.15+8,-cn+ext*.08],look:[cx,0,-cn]},.6)},
 ride(S,P){const q=xAt(S,P),K=xK(P),d=q.after&&K.vs>.01?[K.v[0]/K.vs,K.v[1]/K.vs]:K.aDir;return {pos:[q.A[0]-d[0]*1,1.5,-(q.A[1]-d[1]*1)+.4],look:[q.A[0]+d[0]*14,1.0,-(q.A[1]+d[1]*14)]}}};
const CRS_SPEC={id:'crash',lang:'en',cam:'observer',title:{en:'Car crashes',ar:'تصادم السيارات'},
 ui:{en:{zoom:'Map view',ride:'Driver of car A'},ar:{zoom:'خريطة من الأعلى',ride:'سائق السيارة A'}},
 alt:{en:'Two cars collide on ice and stick together: a rear-end crash, a crash at a crossroads, and a head-on crash, with momentum arrows added tip to tail.',ar:'سيارتان تتصادمان على الجليد وتلتصقان: تصادم من الخلف، وتصادم عند تقاطع، وتصادم وجهًا لوجه، مع جمع أسهم الزخم رأسًا بذيل.'},
 params:[{id:'lay',hero:true,label:{en:'Kind of crash',ar:'نوع التصادم'},min:0,max:2,step:1,value:0,fmt:(v,L)=>[['rear-end (both east)','من الخلف (كلاهما شرقًا)'],['crossroads (A north, B east)','تقاطع (A شمالًا، B شرقًا)'],['head-on (A east, B west)','وجهًا لوجه (A شرقًا، B غربًا)']][v][L==='ar'?1:0]},
  {id:'mA',label:{en:'Mass of car A (blue)',ar:'كتلة السيارة A (الزرقاء)'},min:500,max:3000,step:5,value:1875,fmt:v=>v+' kg'},
  {id:'vA',label:{en:'Speed of car A',ar:'سرعة السيارة A'},min:0,max:35,step:.5,value:23,fmt:v=>(+v).toFixed(1)+' m/s'},
  {id:'mB',label:{en:'Mass of car B (green)',ar:'كتلة السيارة B (الخضراء)'},min:500,max:3000,step:5,value:1025,fmt:v=>v+' kg'},
  {id:'vB',label:{en:'Speed of car B',ar:'سرعة السيارة B'},min:0,max:35,step:.5,value:17,fmt:v=>(+v).toFixed(1)+' m/s'},
  {id:'slow',label:{en:'Speed of time',ar:'سرعة الزمن'},min:.1,max:1,step:.05,value:.5,fmt:(v,L)=>v>=1?(L==='ar'?'حقيقي':'real'):'× '+(+v).toFixed(2)}],
 elements:[{id:'cars',label:{en:'Cars',ar:'السيارتان'},note:{en:'On ice, friction is tiny, so total momentum is conserved in the crash.',ar:'على الجليد الاحتكاك صغير جدًا، فيُحفظ الزخم الكلي في التصادم.'}},
  {id:'vec',label:{en:'Tip to tail',ar:'رأس بذيل'},note:{en:'Blue + green = orange: the total momentum before equals the momentum after.',ar:'الأزرق + الأخضر = البرتقالي: الزخم الكلي قبل يساوي الزخم بعد.'}},
  {id:'num',label:{en:'The numbers',ar:'الحسابات'},note:{en:'Velocity after = total momentum ÷ total mass. KE is lost when cars stick.',ar:'السرعة بعد = الزخم الكلي ÷ الكتلة الكلية. تُفقد طاقة حركية عندما تلتصق السيارتان.'}}],
 beats:[
  {label:{en:'Example 3: rear-end on ice',ar:'المثال 3: تصادم من الخلف على الجليد'},cam:'observer',reset:true,set:{lay:0,mA:1875,vA:23,mB:1025,vB:17,slow:.5},play:true,focus:'num',
   caption:{en:'A 1875 kg car at 23 m/s runs into the back of a 1025 kg car at 17 m/s on ice, and they stick. p = 1875 × 23 + 1025 × 17 = 60 550 kg·m/s, so v = 60 550 ÷ 2900 = 21 m/s.',ar:'سيارة كتلتها 1875 kg بسرعة 23 m/s تصطدم من الخلف بسيارة كتلتها 1025 kg بسرعة 17 m/s على الجليد، وتلتصقان. p = 1875 × 23 + 1025 × 17 = 60 550 kg·m/s، إذن v = 60 550 ÷ 2900 = 21 m/s.'}},
  {label:{en:'Example 5: crossroads',ar:'المثال 5: تقاطع'},cam:'observer',reset:true,set:{lay:1,mA:1325,vA:27,mB:2165,vB:11,slow:.5},play:true,focus:'vec',
   caption:{en:'A 1325 kg car going north at 27.0 m/s hits a 2165 kg car going east at 11.0 m/s, and they stick. North: 3.58 × 10⁴ kg·m/s, east: 2.38 × 10⁴ kg·m/s. Total p = 4.30 × 10⁴ kg·m/s, so v = 4.30 × 10⁴ ÷ 3490 = 12.3 m/s at 56° north of east.',ar:'سيارة كتلتها 1325 kg تتجه شمالًا بسرعة 27.0 m/s تصطدم بسيارة كتلتها 2165 kg تتجه شرقًا بسرعة 11.0 m/s، وتلتصقان. شمالًا: 3.58 × 10⁴ kg·m/s، وشرقًا: 2.38 × 10⁴ kg·m/s. الزخم الكلي 4.30 × 10⁴ kg·m/s، إذن v = 4.30 × 10⁴ ÷ 3490 = 12.3 m/s بزاوية 56° شمال الشرق.'}},
  {label:{en:'Watch it from above',ar:'شاهده من الأعلى'},cam:'zoom',reset:true,set:{lay:1,mA:1325,vA:27,mB:2165,vB:11,slow:.5},play:true,focus:'num',
   caption:{en:'From above you see the stuck cars leave at 56° north of east, the direction of the total momentum. KE drops from 6.1 × 10⁵ J to 2.6 × 10⁵ J: 57 % goes into bending metal, heat and sound.',ar:'من الأعلى ترى السيارتين الملتصقتين تتحركان بزاوية 56° شمال الشرق، وهو اتجاه الزخم الكلي. تنخفض الطاقة الحركية من 6.1 × 10⁵ J إلى 2.6 × 10⁵ J: يذهب 57 % إلى ثني المعدن والحرارة والصوت.'}},
  {label:{en:'Head-on',ar:'وجهًا لوجه'},cam:'observer',reset:true,set:{lay:2,mA:1500,vA:20,mB:1000,vB:25,slow:.5},play:true,focus:'num',
   caption:{en:'A 1500 kg car going east at 20 m/s meets a 1000 kg car going west at 25 m/s. Take east as positive: p = 30 000 − 25 000 = 5000 kg·m/s, so v = 5000 ÷ 2500 = 2.0 m/s east. Almost all the KE (99 %) is lost.',ar:'سيارة كتلتها 1500 kg تتجه شرقًا بسرعة 20 m/s تلتقي بسيارة كتلتها 1000 kg تتجه غربًا بسرعة 25 m/s. اعتبر الشرق موجبًا: p = 30 000 − 25 000 = 5000 kg·m/s، إذن v = 5000 ÷ 2500 = 2.0 m/s شرقًا. تُفقد تقريبًا كل الطاقة الحركية (99 %).'}}],
 module:CRS};

/* ---------- challenge ---------- */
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
 ()=>['A 1325 kg car north at 27.0 m/s and a 2165 kg car east at 11.0 m/s stick together. In which direction do they move?',['56° north of east','34° north of east','56° east of north','north'],0,'tan θ = 35 775 ÷ 23 815, so θ ≈ 56° north of east.']];

/* ---------- draw, start ---------- */
function drawAll(){if(!C.ink)readColors();
 [['stop','__moStop',IMP_SPEC,'#p-stop'],['track','__moTrack',TRK_SPEC,'#p-track'],['crash','__moCrash',CRS_SPEC,'#p-crash']].forEach(([t,k,sp,el])=>{if(tab===t){if(!window[k])window[k]=SimKit.mount($(el),sp);window[k].setActive(true)}else if(window[k])window[k].setActive(false)})}
addEventListener('resize',drawAll);
readColors();nextQ();themeLabel();drawAll();
