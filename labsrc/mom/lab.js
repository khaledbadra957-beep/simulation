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
 x.save();x.direction=arf?'rtl':'ltr';x.fillStyle=C.ink;x.font='700 '+(B.w<200?10:12)+'px '+(arf?'system-ui':'"IBM Plex Mono",monospace');x.textAlign=arf?'right':'left';x.fillText(title,arf?B.x+B.w-8:B.x+8,B.y+13);x.restore()}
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
function lights(TH,sc){sc.add(new TH.HemisphereLight(0xffffff,0x667766,.8));const dl=new TH.DirectionalLight(0xffffff,.6);dl.position.set(20,50,30);sc.add(dl)}
function setArrow(TH,A,x,y,z,dx,dy,L,dz){if(!(L>.02)){A.visible=false;return}A.visible=true;A.position.set(x,y,z);A.setDirection(new TH.Vector3(dx,dy,dz||0).normalize());A.setLength(L,Math.min(.35,L*.4),Math.min(.25,L*.3))}


/* keep the action clear of the panels: panels sit on the right (wide) or on top (narrow) */
function sceneEl(){const k={stop:'__moStop',track:'__moTrack',crash:'__moCrash',recoil:'__moRecoil',spin:'__moSpin'}[tab];return window[k]&&window[k].el}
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
 g.userData.body=body;g.userData.mat=b;
 // Sculta car: the lab's paint colour stays on the body and roof; the crush squashes everything but the wheels.
 const plain=g.children.slice();ModelKit.mount(TH,'car',()=>!!g.parent,parts=>{const crush=new TH.Group();
  ['body','cabin','roof','pillars','bumpers','grille','heads','tails'].forEach(n=>{const p=parts[n];if(!p)return;if(n==='body'||n==='roof')p.traverse(m=>{if(m.isMesh)m.material=b});crush.add(p)});
  crush.scale.copy(body.scale);crush.position.copy(body.position).setY(0);plain.forEach(m=>m.visible=false);g.add(crush,parts.tyres,parts.rims);g.userData.body=crush});
 return g}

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
  const plain=[beam];
  [-TE,TE].forEach(x=>{const s=new TH.Mesh(new TH.BoxGeometry(.03,.1,.14),new TH.MeshStandardMaterial({color:0x333333}));s.position.set(x,.05,0);sc.add(s);plain.push(s)});
  for(let i=-3;i<=3;i++){const s=label3(TH,(i/2).toFixed(1)+' m','#13232b',.05);s.position.set(i/2,.03,.12);sc.add(s)}
  g.c1=cartMesh(TH,0x2f6fd0);g.c2=cartMesh(TH,0x1e8a55);sc.add(g.c1,g.c2);
  g.sp=new TH.Mesh(new TH.CylinderGeometry(.015,.015,.05,10),new TH.MeshStandardMaterial({color:0xb0b0b0,metalness:.7}));g.sp.rotation.z=Math.PI/2;sc.add(g.sp);
  g.vel=new TH.Mesh(new TH.BoxGeometry(.012,.05,.1),new TH.MeshStandardMaterial({color:0x7a5a3a}));sc.add(g.vel);
  const carts=[g.c1,g.c2];
  g.wheels=[];
  ModelKit.mount(TH,'collision-track',()=>beam.parent===sc,parts=>{
   sc.add(parts.track,parts.rails,parts.stops,parts.caps);
   carts.forEach((cart,index)=>{
    const body=parts.chassis.clone();
    body.material=cart.userData.mat;
    if(index===1){
     // Leave room for the coil behind the contact face.
     body.scale.x=.244/.274;
     body.position.x=.015;
    }
    plain.push(cart.children[0]);
    cart.add(body);
    for(const sign of [-1,1]){
     if(index===1&&sign===-1)continue; // This end receives the live coupling.
     const bumper=parts.bumper.clone();
     bumper.rotation.y=sign<0?Math.PI:0;
     cart.add(bumper);
    }
    for(const x of [-.094,.094])for(const z of [-.04,.04]){
     const axle=new TH.Group();
     axle.position.set(x,.021,z);
     axle.add(parts.wheel.clone(),parts.hub.clone(),parts.spoke.clone());
     cart.add(axle);
     g.wheels.push(axle);
    }
   });
   // Keep both visibility controls, with the faces at the contact plane.
   const spring=new TH.Group(),pad=new TH.Group();
   spring.add(parts.spring,parts.plunger);
   parts.velcro.scale.x=.044/.012;
   pad.add(parts.velcro,parts.ribs);
   spring.visible=g.sp.visible;
   pad.visible=g.vel.visible;
   plain.push(g.sp,g.vel);
   spring.position.set(g.c2.position.x-TL/2,.06,0);
   pad.position.copy(spring.position);
   g.sp=spring;g.vel=pad;
   sc.add(spring,pad);
   plain.forEach(mesh=>mesh.visible=false);
  });
  const A3=c=>{const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),.2,c,.04,.03);a.visible=false;sc.add(a);return a};g.a1=A3(0x2f6fd0);g.a2=A3(0x1e8a55);
  g.l1=label3(TH,'1 kg','#13232b',.05);g.l2=label3(TH,'1 kg','#13232b',.05);sc.add(g.l1,g.l2)},
 update(TH,S,P,C,hi,cm){const g=GT,K=cK(P),q=tAt(S,P),ink=C.dark?'#e8eef0':'#13232b';g.floor.material.color.set(C.dark?'#4a463f':'#bdb4a0');
  g.c1.position.set(q.x1,.02,0);g.c2.position.set(q.x2,.02,0);[[g.c1,K.m1],[g.c2,K.m2]].forEach(([c,m])=>{const s=Math.cbrt(m/1);c.userData.blk.scale.set(s,s,s);c.userData.blk.position.y=.08+.03*s});
  g.c1.userData.mat.emissive.setHex(hi==='carts'?0x222200:0);g.c2.userData.mat.emissive.setHex(hi==='carts'?0x222200:0);
  const elas=P.e>.001&&!K.push;g.sp.visible=elas||K.push;g.sp.position.set(q.x2-TL/2-.02,.06,0);g.vel.visible=!elas&&!K.push;g.vel.position.set(q.x2-TL/2-.006,.06,0);
  if(g.wheels.length){
   for(const axle of g.wheels)axle.rotation.z=-axle.parent.position.x/.021;
   g.sp.position.x=g.vel.position.x=q.x2-TL/2;
  }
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

/* ======================= RECOIL (Inspire Physics Module 9, Lesson 2) ======================= */
/* Book Example 4: 84 kg astronaut fires 35 g (0.035 kg) of gas at +875 m/s -> v = −(0.035 × 875) / 84 ≈ −0.36 m/s.
   OWN NUMBERS: two skaters on ice (default 50 kg and 100 kg, push relative speed 3.0 m/s) and
   stepping off a boat (default 70 kg person, 140 kg boat, push relative speed 3.0 m/s).
   Sign convention: positive = right (+), negative = left (−). Total p_before = p_after = 0; KE starts at 0 and increases from the push. */
const RTC=.6, RVREL=3.0;
const LRI=s=>'\u2066'+String(s).replace(/ /g,'\u00a0')+'\u2069';
const sgn=(v,d=2)=>{const z=Math.abs(v)<.5*10**-d?0:v;return (z>0?'+':'')+z.toFixed(d).replace('-','−')};
const sgnSci=(v,n=3)=>{if(Math.abs(v)<1e-9)return '0';return (v>0?'+':'')+sciN(v,n)};
let recLang='en';
function rNames(scn,A){
 if(scn===0)return A?{a:'المتزلّج '+LRI('A'),b:'المتزلّج '+LRI('B'),sa:'متزلّج '+LRI('A'),sb:'متزلّج '+LRI('B')}:{a:'Skater A',b:'Skater B',sa:'Skater A',sb:'Skater B'};
 if(scn===1)return A?{a:'رائد الفضاء',b:'الغاز',sa:'رائد الفضاء',sb:'الغاز'}:{a:'Astronaut',b:'Gas',sa:'Astro',sb:'Gas'};
 return A?{a:'الشخص',b:'القارب',sa:'الشخص',sb:'القارب'}:{a:'Person',b:'Boat',sa:'Person',sb:'Boat'};
}
function rK(P){
 if(P.scn===1){
  const m1=P.m1,m2=P.mg/1000,v2=P.vg,v1=-(m2*v2)/m1;
  return {scn:1,m1,m2,v1,v2,p1:m1*v1,p2:m2*v2,k1:ke(m1,v1),k2:ke(m2,v2)};
 }
 const m1=P.m1,m2=P.m2,M=m1+m2;
 if(P.scn===0){
  const v1=-(m2/M)*RVREL,v2=(m1/M)*RVREL;
  return {scn:0,m1,m2,v1,v2,p1:m1*v1,p2:m2*v2,k1:ke(m1,v1),k2:ke(m2,v2)};
 }
 /* Boat: person (1, blue) jumps forward right (+), boat (2, green) recoils left (−) */
 const v1=(m2/M)*RVREL,v2=-(m1/M)*RVREL;
 return {scn:2,m1,m2,v1,v2,p1:m1*v1,p2:m2*v2,k1:ke(m1,v1),k2:ke(m2,v2)};
}
function rState(P){
 const K=rK(P);
 let fly;
 if(K.scn===0)fly=Math.min(2.8,4.0/Math.max(Math.abs(K.v1),Math.abs(K.v2),.2));
 else if(K.scn===1)fly=Math.min(4.2,Math.max(2.2,1.8/Math.max(Math.abs(K.v1),.12)));
 else fly=Math.min(1.8,3.0/Math.max(Math.abs(K.v1),.3),3.4/Math.max(Math.abs(K.v2),.3));
 return {t:0,tc:RTC,fly,end:RTC+fly,done:false};
}
function rAt(S,P){
 const K=rK(P),t=S.t,after=t>=S.tc,dt=after?t-S.tc:0;
 if(K.scn===0){
  return {after,dt,x1:-.35+(after?K.v1*dt:0),x2:.35+(after?K.v2*dt:0),y1:0,v1:after?K.v1:0,v2:after?K.v2:0};
 }
 if(K.scn===1){
  return {after,dt,x1:after?K.v1*dt:0,x2:after?Math.min(6.5,.55+dt*4.8):0.55,y1:0,v1:after?K.v1:0,v2:after?K.v2:0};
 }
 const u=after?Math.min(1,dt/Math.max(S.fly,.1)):0,arc=.58*4*u*(1-u);
 return {after,dt,x1:-.15+(after?K.v1*dt:0),x2:-1.1+(after?K.v2*dt:0),y1:arc,v1:after?K.v1:0,v2:after?K.v2:0};
}
/* draw text with inline subscript segments: [['v = −',''], ['m','gas'], ['·v','gas'], [' / m','astronaut']] */
function drawSubLine(x,segs,px,py,fs,col){
 x.save();x.direction='ltr';x.textAlign='left';x.fillStyle=col;
 let cx=px;
 const subFs=Math.max(8,Math.round(fs*.74));
 segs.forEach(([main,sub])=>{
  if(main){x.font='600 '+fs+'px "IBM Plex Mono",monospace';x.fillText(main,cx,py);cx+=x.measureText(main).width}
  if(sub){x.font='600 '+subFs+'px "IBM Plex Mono",monospace';x.fillText(sub,cx,py+Math.round(fs*.24));cx+=x.measureText(sub).width}
 });
 x.restore();
}
function recEqBox(x,V,C,S,P,L,hi){
 const A=ar(L),K=rK(P),q=rAt(S,P),wide=V.w>=640;
 const fs=wide?12:10,lh=fs+5,W3=wide?Math.min(330,V.w*.36):0;
 const w=wide?Math.min(440,Math.max(260,V.w-W3-32)):V.w-16;
 const m1s=String(K.m1),m2s=K.scn===1?(K.m2).toFixed(3):String(K.m2);
 const p1s=sgnSci(K.p1,3),p2s=sgnSci(K.p2,3),k1s=sciN(K.k1,3),k2s=sciN(K.k2,3),kts=sciN(K.k1+K.k2,3);
 let rows;
  if(K.scn===1){
   const vs=sgn(K.v1,2),numS=sciN(Math.abs(K.p2),3);
   rows=wide?[
    {k:1,sub:A?[['v₁ = −(m₂·v₂) ÷ m₁','']]:[['v = −(m','gas'],['·v','gas'],[' ) ÷ m','astronaut']].map(([a,b])=>[a.replace(' )',')'),b])},
    {k:0,t:'  = −('+m2s+' × '+K.v2+') ÷ '+m1s+' = −'+numS+' ÷ '+m1s},
    {k:2,t:'  = '+vs+' m/s  '+(A?'':'(opposite to gas)'),arNote:A?'عكس اتجاه الغاز':''},
    {k:2,sub:A?[['pᵢ = p','f'],[' = '+p1s+' + '+p2s.replace('+','')+' = 0 kg·m/s  ✓','']]:[['p','before'],[' = p','after'],[' = '+p1s+' + '+p2s.replace('+','')+' = 0 kg·m/s  ✓','']]},
    {k:3,t:'KE: 0 J → '+k1s+' + '+k2s+' = '+kts+' J'+(A?'':' (from thrust)')}
   ]:[
    {k:1,sub:A?[['v₁ = −m₂·v₂/m₁ = −('+m2s+'×'+K.v2+')/'+m1s+' = '+vs+' m/s','']]:[['v = −m','gas'],['·v','gas'],['/m','astro'],[' = −('+m2s+'×'+K.v2+')/'+m1s+' = '+vs+' m/s','']]},
    {k:2,t:'p = '+p1s+' + '+p2s.replace('+','')+' = 0 ✓ · KE = '+kts+' J'}
   ];
  }else if(K.scn===0){
   const v1s=sgn(K.v1,2),v2s=sgn(K.v2,2);
   rows=wide?[
    {k:1,sub:A?[['pᵢ = 0  →  p₁ + p₂ = 0  →  p₁ = −p₂','']]:[['p','before'],[' = 0  →  p₁ + p₂ = 0  →  p₁ = −p₂','']]},
    {k:0,t:'p₁ = '+m1s+' × ('+v1s+') = '+p1s+' kg·m/s'},
    {k:0,t:'p₂ = '+m2s+' × ('+v2s+') = '+p2s+' kg·m/s'},
    {k:2,sub:A?[['p','f'],[' = '+p1s+' + '+p2s.replace('+','')+' = 0 kg·m/s  ✓','']]:[['p','after'],[' = '+p1s+' + '+p2s.replace('+','')+' = 0 kg·m/s  ✓','']]},
    {k:3,t:'KE: 0 J → '+k1s+' + '+k2s+' = '+kts+' J'+(A?'':' (from push)')}
   ]:[
    {k:1,t:'v₁ = '+v1s+' m/s · v₂ = '+v2s+' m/s'},
    {k:2,t:'p = '+p1s+' + '+p2s.replace('+','')+' = 0 ✓ · KE = '+kts+' J'}
   ];
  }else{
   const v1s=sgn(K.v1,2),v2s=sgn(K.v2,2);
   rows=wide?[
    {k:1,sub:A?[['p₁ + p₂ = 0  →  v₂ = −(m₁·v₁) ÷ m₂','']]:[['p','person'],[' + p','boat'],[' = 0  →  v','boat'],[' = −(m','p'],['·v','p'],[' ) ÷ m','boat']].map(([a,b])=>[a.replace(' )',')'),b])},
    {k:0,sub:A?[['v₂ = −('+m1s+' × '+v1s+') ÷ '+m2s+' = '+v2s+' m/s','']]:[['v','boat'],[' = −('+m1s+' × '+v1s+') ÷ '+m2s+' = '+v2s+' m/s','']]},
    {k:0,sub:A?[['p₁ = '+p1s+',  p₂ = '+p2s+' kg·m/s','']]:[['p','person'],[' = '+p1s+',  p','boat'],[' = '+p2s+' kg·m/s','']]},
    {k:2,sub:A?[['p','f'],[' = '+p1s+' + ('+p2s+') = 0 kg·m/s  ✓','']]:[['p','after'],[' = '+p1s+' + ('+p2s+') = 0 kg·m/s  ✓','']]},
    {k:3,t:'KE: 0 J → '+k1s+' + '+k2s+' = '+kts+' J'+(A?'':' (from jump)')}
   ]:[
    {k:1,sub:A?[['v₁ = '+v1s+' · v₂ = '+v2s+' m/s','']]:[['v','person'],[' = '+v1s+' · v','boat'],[' = '+v2s+' m/s','']]},
    {k:2,t:'p = '+p1s+' + ('+p2s+') = 0 ✓ · KE = '+kts+' J'}
   ];
  }
  if(!q.after)rows=[rows[0],{k:3,t:A?'قبل الدفع: ساكنان، p = 0 و KE = 0':'Before push: at rest, p = 0 and KE = 0'}];
  const h=rows.length*lh+(wide?26:22),bx=8,by=V.h-h-(wide?30:26);
  panel(x,{x:bx,y:by,w,h},C,hi==='eq',A?'معادلة الارتداد والأرقام':'Recoil equation & live numbers',A);
  rows.forEach((r,i)=>{
   const yy=by+(wide?24:20)+lh*(i+.65);
   const col=r.k===2?(C.brass||'#B8913A'):r.k===1?(C.a||'#2F6FD0'):r.k===3?C.muted:C.ink;
   if(r.sub){drawSubLine(x,r.sub,bx+10,yy,fs,col);return}
   x.save();
   if(!q.after&&A&&i===1){x.direction='rtl';x.textAlign='right';x.font='600 '+fs+'px system-ui';x.fillStyle=col;x.fillText(r.t,bx+w-10,yy)}
   else{
    x.direction='ltr';x.textAlign='left';x.font=(r.k===2?'700 ':'600 ')+fs+'px "IBM Plex Mono",monospace';x.fillStyle=col;x.fillText(r.t,bx+10,yy);
    if(r.arNote){x.direction='rtl';x.textAlign='right';x.font='700 '+fs+'px system-ui';x.fillText(r.arNote,bx+w-10,yy)}
   }
   x.restore();
  });
 }
 const REC={
  init(P){return rState(P)},
  onParam(id,v,S,P){if(id==='slow')return;Object.assign(S,rState(P))},
  step(dt,P,S){if(S.done)return;S.t=Math.min(S.end,S.t+dt*P.slow);if(S.t>=S.end)S.done=true},
  readout(S,P,L){
   recLang=L;
   const A=ar(L),K=rK(P),q=rAt(S,P),nm=rNames(K.scn,A),af=q.after;
   const v1s=af?sgn(K.v1,2)+' m/s':'0.00 m/s';
   const v2s=af?(K.scn===1?'+'+K.v2+' m/s':sgn(K.v2,2)+' m/s'):'0.00 m/s';
   const p1s=af?sgnSci(K.p1,3)+' kg·m/s':'0 kg·m/s';
   const p2s=af?sgnSci(K.p2,3)+' kg·m/s':'0 kg·m/s';
   const k1s=af?sciN(K.k1,3)+' J':'0 J';
   const k2s=af?sciN(K.k2,3)+' J':'0 J';
   const kts=af?sciN(K.k1+K.k2,3)+' J':'0 J';
   return [
    [A?'سرعة '+nm.a:'Velocity of '+nm.a,v1s],
    [A?'سرعة '+nm.b:'Velocity of '+nm.b,v2s],
    [A?'زخم '+nm.a:'Momentum of '+nm.a,p1s],
    [A?'زخم '+nm.b:'Momentum of '+nm.b,p2s],
    [A?'الزخم الكلي '+LRI('p'):'Total momentum p','0 kg·m/s'],
    [A?'طاقة '+nm.a+' الحركية':'KE of '+nm.a,k1s],
    [A?'طاقة '+nm.b+' الحركية':'KE of '+nm.b,k2s],
    [A?'الطاقة الحركية الكلية '+LRI('KE'):'Total KE (from push)',kts]
   ];
  },
  badge(S,P,L){
   recLang=L;
   const K=rK(P),q=rAt(S,P);
   if(!q.after)return tr(L,'Before: at rest · total p = 0 · KE = 0','قبل: سكون · الزخم الكلي p = 0 · KE = 0');
   if(K.scn===0)return tr(L,'After: p₁ + p₂ = 0 · lighter skater moves faster','بعد: p₁ + p₂ = 0 · المتزلّج الأخف أسرع');
   if(K.scn===1)return tr(L,'Recoil v = ','الارتداد v = ')+sgn(K.v1,2)+tr(L,' m/s (opposite to gas) · p = 0',' m/s (عكس الغاز) · p = 0');
   return tr(L,'Person forward (+), boat recoils (−) · total p = 0','الشخص للأمام (+) والقارب يرتد للخلف (−) · p = 0');
  },
  hud(x,V,C,S,P,L,hi){
   recLang=L;
   const A=ar(L),B=col2(V),K=rK(P),q=rAt(S,P),af=q.after,nm=rNames(K.scn,A);
   const col=[C.a||'#2F6FD0',C.ok||'#1E8A55',C.ink||'#13232b'];
   /* sign axis badge top-left on wide screens (drawn in 3 pieces so arrows never flip in Arabic) */
   if(V.w>=640){
    x.save();
    const mid=A?'موجب يمينًا':'positive right';
    x.font='700 11px '+(A?'system-ui':'"IBM Plex Mono",monospace');
    const mw=x.measureText(mid).width,tw=mw+74;
    x.globalAlpha=.92;x.fillStyle=C.surface||'#fff';x.strokeStyle=C.line;x.lineWidth=1;
    x.beginPath();x.roundRect?x.roundRect(10,6,tw,20,6):x.rect(10,6,tw,20);x.fill();x.stroke();
    x.globalAlpha=1;x.fillStyle=C.ink;x.textBaseline='middle';
    x.direction='ltr';x.font='700 11px "IBM Plex Mono",monospace';
    x.textAlign='left';x.fillText('← −',17,16);
    x.textAlign='right';x.fillText('+ →',10+tw-7,16);
    x.direction=A?'rtl':'ltr';x.textAlign='center';x.font='700 11px '+(A?'system-ui':'"IBM Plex Mono",monospace');
    x.fillText(mid,10+tw/2,16);
    x.restore();
   }

   /* Panel 1: Signed Momentum Bars (before = 0, after = equal & opposite, total = 0) */
   const P1=B[0],sm1=P1.w<200;
   panel(x,P1,C,hi==='p',A?'الزخم '+LRI('p = mv'):'Momentum p = mv',A);
   const mxP=Math.max(1,Math.abs(K.p1),Math.abs(K.p2));
   const lx1=P1.x+(sm1?8:58),wv1=P1.w-(sm1?16:74),cx1=lx1+wv1/2,sc1=(wv1*.40)/mxP;
   const top1=P1.y+(sm1?22:32),rh1=(P1.h-(sm1?30:44))/6.6;
   if(!sm1){
    x.save();
    const leg=[[col[0],nm.sa],[col[1],nm.sb],[col[2],A?'المجموع':'Total']];
    if(A){
     x.direction='rtl';x.font='600 10.5px system-ui';x.textAlign='right';
     let gx=P1.x+P1.w-8;
     leg.forEach(([cc,lb])=>{x.fillStyle=cc;x.fillRect(gx-8,P1.y+18,8,8);x.fillStyle=C.muted;x.fillText(lb,gx-12,P1.y+25);gx-=18+x.measureText(lb).width+10});
    }else{
     x.direction='ltr';x.font='600 10px "IBM Plex Mono",monospace';x.textAlign='left';
     let gx=P1.x+8;
     leg.forEach(([cc,lb])=>{x.fillStyle=cc;x.fillRect(gx,P1.y+18,8,8);x.fillStyle=C.muted;x.fillText(lb,gx+11,P1.y+25);gx+=18+x.measureText(lb).width+8});
    }
    x.restore();
   }
   x.save();x.direction='ltr';x.font='600 '+(sm1?9:10)+'px "IBM Plex Mono",monospace';
   const drawPB=(vals,yy,lab)=>{
    if(!sm1){x.fillStyle=C.muted;x.font='600 10px '+(A?'system-ui':'"IBM Plex Mono",monospace');x.textAlign='left';x.fillText(lab,P1.x+8,yy+rh1*1.3);x.font='600 10px "IBM Plex Mono",monospace'}
    vals.forEach((v,i)=>{
     const y=yy+i*rh1,bw=v*sc1;
     x.fillStyle=alpha2(col[i],i===2?.9:.82);
     if(Math.abs(bw)>=1)x.fillRect(bw>=0?cx1:cx1+bw,y+2,Math.abs(bw),rh1-4);
     else{x.fillRect(cx1-1.5,y+2,3,rh1-4)}
     if(!sm1){
      x.fillStyle=C.ink;
      const lbl=Math.abs(v)<1e-9?'0':sgnSci(v,3);
      if(bw>=0){x.textAlign='left';x.fillText(lbl,cx1+Math.max(bw,2)+4,y+rh1-4)}
      else{x.textAlign='right';x.fillText(lbl,cx1+bw-4,y+rh1-4)}
     }
    });
   };
   drawPB([0,0,0],top1,A?'قبل':'before');
   if(af)drawPB([K.p1,K.p2,0],top1+rh1*3.3,A?'بعد':'after');
   x.strokeStyle=C.muted;x.lineWidth=1;x.beginPath();x.moveTo(cx1,top1);x.lineTo(cx1,top1+rh1*6.3);x.stroke();
   if(!sm1){x.fillStyle=C.muted;x.textAlign='right';x.fillText('kg·m/s',P1.x+P1.w-8,P1.y+P1.h-5)}
   x.restore();

   /* Panel 2: Kinetic Energy Bars (before = 0, after > 0 — NOT conserved) */
   const P2=B[1],sm2=P2.w<200;
   panel(x,P2,C,hi==='ke',A?'الطاقة الحركية '+LRI('KE = ½mv²'):'Kinetic energy KE = ½mv²',A);
   const kTot=K.k1+K.k2,mxK=Math.max(.01,kTot);
   const lx2=P2.x+(sm2?8:58),wv2=P2.w-(sm2?16:152),sc2=wv2/mxK;
   const top2=P2.y+(sm2?22:26),rh2=(P2.h-(sm2?34:44))/4.3;
   x.save();x.direction='ltr';x.font='600 '+(sm2?9:10)+'px "IBM Plex Mono",monospace';
   if(!sm2){x.fillStyle=C.muted;x.font='600 10px '+(A?'system-ui':'"IBM Plex Mono",monospace');x.textAlign='left';x.fillText(A?'قبل':'before',P2.x+8,top2+rh2*.7);x.font='600 10px "IBM Plex Mono",monospace'}
   x.fillStyle=alpha2(col[2],.5);x.fillRect(lx2,top2+2,2,rh2-4);
   if(!sm2){x.fillStyle=C.ink;x.fillText('0 J',lx2+6,top2+rh2-4)}
   if(af){
    if(!sm2){x.fillStyle=C.muted;x.font='600 10px '+(A?'system-ui':'"IBM Plex Mono",monospace');x.textAlign='left';x.fillText(A?'بعد':'after',P2.x+8,top2+rh2*2.2);x.font='600 10px "IBM Plex Mono",monospace'}
    [[K.k1,col[0]],[K.k2,col[1]],[kTot,col[2]]].forEach(([v,cc],i)=>{
     const y=top2+rh2*(1.15+i),bw=v>0?Math.max(3,v*sc2):0;
     x.fillStyle=alpha2(cc,i===2?.88:.8);x.fillRect(lx2,y+2,bw,rh2-4);
     if(!sm2){x.fillStyle=C.ink;x.textAlign='left';x.fillText(sciN(v,3)+' J',lx2+bw+5,y+rh2-4)}
    });
   }
   x.fillStyle=C.brass||'#B8913A';x.font='700 '+(sm2?9:10)+'px '+(A?'system-ui':'"IBM Plex Mono",monospace');
   x.textAlign=A?'right':'left';x.direction=A?'rtl':'ltr';
   x.fillText(A?'من الدفع · غير محفوظة':'from push · not conserved',A?P2.x+P2.w-8:P2.x+8,P2.y+P2.h-5);
   x.restore();

   /* Bottom-left live equation & numbers box */
   recEqBox(x,V,C,S,P,L,hi);
  },
 draw2d(x,V,C,S,P,hi){
  const K=rK(P),q=rAt(S,P),wide=V.w>=640;
  const R=wide?V.w-Math.min(330,V.w*.36)-24:V.w-12,cx=R/2,cy=wide?V.h*.48:V.h*.54;
  const ca=C.a||'#2F6FD0',cb=C.ok||'#1E8A55',ink=C.ink||'#13232b';
  x.save();x.direction='ltr';
  if(K.scn===0){
   /* Ice rink 2D */
   const sc=Math.min(54,(R-60)/9);
   x.fillStyle=C.dark?'#1a2d38':'#e2f1f8';x.fillRect(10,cy+22,R-20,16);
   x.strokeStyle=alpha2(ink,.25);x.beginPath();x.moveTo(10,cy+22);x.lineTo(R-10,cy+22);x.stroke();
   const drawSk=(px,col,m,v)=>{
    const s=Math.max(.8,Math.min(1.25,Math.cbrt(m/65)));
    x.fillStyle=col;x.fillRect(px-11*s,cy-22*s,22*s,28*s);
    x.beginPath();x.arc(px,cy-30*s,8*s,0,6.3);x.fill();
    x.fillStyle=ink;x.fillRect(px-12*s,cy+18,24*s,3);
    x.font='700 11px "IBM Plex Mono",monospace';x.textAlign='center';x.fillStyle=ink;
    x.fillText(m+' kg',px,cy+52);
    if(q.after&&Math.abs(v)>.01){
     const al=Math.min(66,18+Math.abs(v)*16)*Math.sign(v);
     arrow(x,px,cy-46*s,px+al,cy-46*s,col,2.5);
     x.fillStyle=col;x.fillText(sgn(v,2)+' m/s',px+al/2,cy-54*s);
    }
   };
   drawSk(cx+q.x1*sc,ca,K.m1,q.v1);drawSk(cx+q.x2*sc,cb,K.m2,q.v2);
  }else if(K.scn===1){
   /* Space 2D */
   const sc=Math.min(72,(R-60)/6);
   x.fillStyle='#0c1420';x.fillRect(10,32,R-20,Math.max(120,cy-32+58));
   x.fillStyle='rgba(255,255,255,.55)';
   for(let i=0;i<28;i++)x.fillRect(18+((i*73)%(R-36)),40+((i*41)%Math.max(80,cy-32+40)),2,2);
   const ax=cx+q.x1*sc;
   /* astronaut */
   x.fillStyle='#dce5ec';x.fillRect(ax-12,cy-18,24,34);
   x.fillStyle=ca;x.fillRect(ax-12,cy-6,24,7);
   x.fillStyle='#f0f4f8';x.beginPath();x.arc(ax,cy-28,10,0,6.3);x.fill();
   x.fillStyle='#d4a038';x.beginPath();x.arc(ax+3,cy-28,6,0,6.3);x.fill();
   x.fillStyle='#eef4f8';x.font='700 11px "IBM Plex Mono",monospace';x.textAlign='center';
   x.fillText(K.m1+' kg',ax,cy+34);
   if(q.after){
    for(let i=0;i<10;i++){
     const gx=ax+22+i*14+(q.dt*90)%14,rad=4+i*1.6;
     x.fillStyle=alpha2(cb,Math.max(.12,.85-i*.07));
     x.beginPath();x.arc(gx,cy-4+Math.sin(i*1.7)*i*.7,rad,0,6.3);x.fill();
    }
    arrow(x,ax-6,cy-48,ax-58,cy-48,ca,2.5);x.fillStyle='#8ec5ff';x.fillText(sgn(K.v1,2)+' m/s',ax-34,cy-56);
    arrow(x,ax+24,cy-48,ax+104,cy-48,cb,2.5);x.fillStyle='#6ae6a0';x.fillText('+'+K.v2+' m/s ('+P.mg+' g)',ax+66,cy-56);
   }
  }else{
   /* Boat & dock 2D */
   const sc=Math.min(54,(R-60)/8.5),wy=cy+18;
   x.fillStyle=C.dark?'#14364a':'#8ecae6';x.fillRect(10,wy,R-20,34);
   const dx=cx+1.6*sc;
   x.fillStyle='#8b5e3c';x.fillRect(dx,wy-16,Math.max(50,R-10-dx),18);
   x.fillStyle='#6b4428';x.fillRect(dx+10,wy,8,34);x.fillRect(dx+46,wy,8,34);
   const bx=cx+q.x2*sc,px=cx+q.x1*sc,py=wy-10-q.y1*sc;
   x.fillStyle=cb;x.beginPath();x.moveTo(bx-1.2*sc,wy-10);x.lineTo(bx+1.2*sc,wy-10);x.lineTo(bx+.9*sc,wy+6);x.lineTo(bx-.9*sc,wy+6);x.closePath();x.fill();
   x.fillStyle=ca;x.fillRect(px-9,py-26,18,22);x.beginPath();x.arc(px,py-33,7,0,6.3);x.fill();
   x.font='700 11px "IBM Plex Mono",monospace';x.textAlign='center';x.fillStyle=ink;
   x.fillText(K.m2+' kg',bx,wy+26);x.fillText(K.m1+' kg',px,py-46);
   if(q.after){
    arrow(x,px,py-56,px+Math.min(64,18+K.v1*18),py-56,ca,2.5);x.fillStyle=ca;x.fillText(sgn(K.v1,2)+' m/s',px+32,py-64);
    arrow(x,bx,wy-26,bx-Math.min(64,18+Math.abs(K.v2)*18),wy-26,cb,2.5);x.fillStyle=cb;x.fillText(sgn(K.v2,2)+' m/s',bx-32,wy-34);
   }
  }
  x.restore();
 },
 three:null
};
const GR={};
function skaterMesh(TH,col,faceRight){
 const g=person(TH,col,false);
 const bl=new TH.MeshStandardMaterial({color:0xd8e0e6,metalness:.85,roughness:.2});
 [-.1,.1].forEach(z=>{const s=new TH.Mesh(new TH.BoxGeometry(.34,.04,.03),bl);s.position.set(0,.02,z);g.add(s)});
 g.rotation.y=faceRight?0:Math.PI;
 return g;
}
function astroMesh(TH){
 const g=new TH.Group();
 const suit=new TH.MeshStandardMaterial({color:0xedf2f7,roughness:.55});
 const blue=new TH.MeshStandardMaterial({color:0x2f6fd0,roughness:.45});
 const pack=new TH.MeshStandardMaterial({color:0xcbd5e1,roughness:.6});
 const visor=new TH.MeshStandardMaterial({color:0xd4a024,metalness:.75,roughness:.18});
 const noz=new TH.MeshStandardMaterial({color:0x475569,metalness:.6,roughness:.35});
 [-.11,.11].forEach(z=>{const l=new TH.Mesh(new TH.BoxGeometry(.16,.76,.16),suit);l.position.set(0,.42,z);g.add(l)});
 const torso=new TH.Mesh(new TH.BoxGeometry(.36,.68,.46),suit);torso.position.y=1.14;g.add(torso);
 const stripe=new TH.Mesh(new TH.BoxGeometry(.38,.12,.48),blue);stripe.position.y=1.18;g.add(stripe);
 const plss=new TH.Mesh(new TH.BoxGeometry(.22,.58,.38),pack);plss.position.set(-.26,1.18,0);g.add(plss);
 const helm=new TH.Mesh(new TH.SphereGeometry(.2,18,14),suit);helm.position.y=1.66;g.add(helm);
 const vis=new TH.Mesh(new TH.SphereGeometry(.155,16,12),visor);vis.position.set(.09,1.67,0);g.add(vis);
 [-.22,.22].forEach(z=>{const a=new TH.Mesh(new TH.BoxGeometry(.48,.13,.13),suit);a.position.set(.24,1.08,z);g.add(a)});
 const gun=new TH.Mesh(new TH.CylinderGeometry(.045,.075,.28,12),noz);gun.rotation.z=-Math.PI/2;gun.position.set(.56,1.08,0);g.add(gun);
 g.userData.stripe=stripe;
 return g;
}
function boatMesh(TH){
 const g=new TH.Group();
 const hullM=new TH.MeshStandardMaterial({color:0x1e8a55,roughness:.55});
 const woodM=new TH.MeshStandardMaterial({color:0xa47148,roughness:.8});
 const base=new TH.Mesh(new TH.BoxGeometry(2.25,.30,1.04),hullM);base.position.y=.13;g.add(base);
 const prow=new TH.Mesh(new TH.BoxGeometry(.46,.28,.76),hullM);prow.position.set(1.28,.14,0);g.add(prow);
 const tip=new TH.Mesh(new TH.BoxGeometry(.28,.24,.44),hullM);tip.position.set(1.56,.15,0);g.add(tip);
 const deck=new TH.Mesh(new TH.BoxGeometry(.55,.06,.78),woodM);deck.position.set(1.30,.30,0);g.add(deck);
 [-.5,.5].forEach(z=>{const side=new TH.Mesh(new TH.BoxGeometry(2.28,.20,.07),woodM);side.position.set(0,.33,z);g.add(side)});
 const stern=new TH.Mesh(new TH.BoxGeometry(.08,.22,1.04),woodM);stern.position.set(-1.12,.33,0);g.add(stern);
 [-.48,.32].forEach(x=>{const seat=new TH.Mesh(new TH.BoxGeometry(.28,.06,.94),woodM);seat.position.set(x,.26,0);g.add(seat)});
 g.userData.hull=hullM;
 return g;
}
REC.three={fov:()=>44,
 build(TH,sc,S,C){
  lights(TH,sc);
  const g=GR;
  /* Scene 0: Ice rink + two skaters */
  g.iceGrp=new TH.Group();
  g.ice=new TH.Mesh(new TH.PlaneGeometry(24,12),new TH.MeshStandardMaterial({color:0xdfeef5,roughness:.12,metalness:.1}));
  g.ice.rotation.x=-Math.PI/2;g.iceGrp.add(g.ice);
  const board=new TH.Mesh(new TH.BoxGeometry(24,1.1,.2),new TH.MeshStandardMaterial({color:0xf1f5f9,roughness:.7}));board.position.set(0,.55,-3.2);g.iceGrp.add(board);
  const rail=new TH.Mesh(new TH.BoxGeometry(24,.12,.26),new TH.MeshStandardMaterial({color:0xc94a3c,roughness:.5}));rail.position.set(0,1.12,-3.2);g.iceGrp.add(rail);
  for(let v=-4;v<=4;v+=2){const lb=label3(TH,(v>0?'+':'')+v+' m','#13232b',.38);lb.position.set(v,.45,-2.8);g.iceGrp.add(lb)}
  g.sk1=skaterMesh(TH,0x2f6fd0,true);g.sk2=skaterMesh(TH,0x1e8a55,false);
  g.iceGrp.add(g.sk1,g.sk2);
  g.burst=new TH.Mesh(new TH.RingGeometry(.08,.36,24),new TH.MeshBasicMaterial({color:0xf59e0b,side:TH.DoubleSide,transparent:true,opacity:.8}));
  g.burst.position.set(0,1.02,0);g.burst.visible=false;g.iceGrp.add(g.burst);
  sc.add(g.iceGrp);

  /* Scene 1: Deep space + astronaut + gas plume */
  g.spaGrp=new TH.Group();
  const sky=new TH.Mesh(new TH.SphereGeometry(40,24,16),new TH.MeshBasicMaterial({color:0x0a111d,side:TH.BackSide}));
  g.spaGrp.add(sky);
  const stM=new TH.InstancedMesh(new TH.SphereGeometry(.055,6,6),new TH.MeshBasicMaterial({color:0xf8fafc}),140);
  const m4=new TH.Matrix4();
  for(let i=0;i<140;i++){
   const th=(i*2.39996)%6.283,ph=Math.acos(1-2*(i+.5)/140),r=22+(i%7);
   m4.makeTranslation(r*Math.sin(ph)*Math.cos(th),r*Math.cos(ph),r*Math.sin(ph)*Math.sin(th));
   stM.setMatrixAt(i,m4);
  }
  g.spaGrp.add(stM);
  const earth=new TH.Mesh(new TH.SphereGeometry(14,32,20),new TH.MeshStandardMaterial({color:0x1b6ca8,roughness:.75}));
  earth.position.set(0,-16.5,-8);g.spaGrp.add(earth);
  for(let v=-2;v<=2;v++){
   const p=new TH.Mesh(new TH.BoxGeometry(.02,.18,.02),new TH.MeshBasicMaterial({color:0x475569}));p.position.set(v,0,-2.2);g.spaGrp.add(p);
   const lb=label3(TH,(v>0?'+':'')+v+' m','#cbd5e1',.34);relabel(lb,(v>0?'+':'')+v+' m','#cbd5e1','rgba(15,23,42,.75)');lb.position.set(v,-.3,-2.2);g.spaGrp.add(lb);
  }
  g.astro=astroMesh(TH);g.spaGrp.add(g.astro);
  g.cone=new TH.Mesh(new TH.ConeGeometry(.42,2.2,16,1,true),new TH.MeshBasicMaterial({color:0x34d399,transparent:true,opacity:.38,side:TH.DoubleSide}));
  g.cone.rotation.z=Math.PI/2;g.cone.visible=false;g.spaGrp.add(g.cone);
  g.puffs=Array.from({length:22},()=>{
   const sp=new TH.Mesh(new TH.SphereGeometry(.09,10,8),new TH.MeshBasicMaterial({color:0x6ee7b7,transparent:true,opacity:.85}));
   sp.visible=false;g.spaGrp.add(sp);return sp;
  });
  sc.add(g.spaGrp);

  /* Scene 2: Calm water + wooden dock + boat + jumping person */
  g.boaGrp=new TH.Group();
  g.water=new TH.Mesh(new TH.PlaneGeometry(32,16),new TH.MeshStandardMaterial({color:0x5bb2d6,roughness:.2,metalness:.1}));
  g.water.rotation.x=-Math.PI/2;g.boaGrp.add(g.water);
  const dockM=new TH.MeshStandardMaterial({color:0x8b5e3c,roughness:.85});
  const pilM=new TH.MeshStandardMaterial({color:0x5c3d24,roughness:.9});
  const deck=new TH.Mesh(new TH.BoxGeometry(4.4,.18,2.6),dockM);deck.position.set(3.8,.38,0);g.boaGrp.add(deck);
  for(let px=1.9;px<=5.6;px+=1.2){[-1.05,1.05].forEach(pz=>{const p=new TH.Mesh(new TH.CylinderGeometry(.1,.1,1.1,10),pilM);p.position.set(px,-.1,pz);g.boaGrp.add(p)})}
  g.boat=boatMesh(TH);g.boaGrp.add(g.boat);
  g.jumper=person(TH,0x2f6fd0,true);g.boaGrp.add(g.jumper);
  g.wake=new TH.Mesh(new TH.RingGeometry(.2,.55,20),new TH.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.4,side:TH.DoubleSide}));
  g.wake.rotation.x=-Math.PI/2;g.wake.position.y=.02;g.wake.visible=false;g.boaGrp.add(g.wake);
  sc.add(g.boaGrp);

  /* Shared velocity arrows + floating signed labels */
  const A3=c=>{const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,c,.28,.2);a.visible=false;sc.add(a);return a};
  g.a1=A3(0x2f6fd0);g.a2=A3(0x1e8a55);
  g.l1=label3(TH,'50 kg','#13232b',.38);g.l2=label3(TH,'100 kg','#13232b',.38);
  g.v1=label3(TH,'0 m/s','#2f6fd0',.36);g.v2=label3(TH,'0 m/s','#1e8a55',.36);
  sc.add(g.l1,g.l2,g.v1,g.v2);
 },
 update(TH,S,P,C,hi){
  const g=GR,K=rK(P),q=rAt(S,P),dark=C.dark||K.scn===1;
  const ink=dark?'#edf4f7':'#13232b',bg=dark?'rgba(15,24,34,.82)':'rgba(255,255,255,.88)';
  const caHex=dark?'#6db3ff':'#1d5bbf',cbHex=dark?'#5eead4':'#157a47';
  g.iceGrp.visible=K.scn===0;g.spaGrp.visible=K.scn===1;g.boaGrp.visible=K.scn===2;
  g.ice.material.color.set(C.dark?'#3d4e59':'#dfeef5');
  g.water.material.color.set(C.dark?'#183a4d':'#5bb2d6');

  if(K.scn===0){
   const s1=Math.max(.82,Math.min(1.22,Math.cbrt(K.m1/65))),s2=Math.max(.82,Math.min(1.25,Math.cbrt(K.m2/65)));
   g.sk1.position.set(q.x1,0,0);g.sk1.scale.set(s1,s1,s1);
   g.sk2.position.set(q.x2,0,0);g.sk2.scale.set(s2,s2,s2);
   [g.sk1,g.sk2].forEach(p=>p.userData.cl.emissive.setHex(hi==='sys'?0x222200:0));
   const pushFlash=q.after&&q.dt<.35;g.burst.visible=pushFlash;
   if(pushFlash){const f=q.dt/.35;g.burst.scale.set(1+f*2,1+f*2,1);g.burst.material.opacity=.8*(1-f)}
   if(q.after){
    setArrow(TH,g.a1,q.x1,1.95*s1,0,-1,0,Math.min(1.8,.4+Math.abs(K.v1)*.42));
    setArrow(TH,g.a2,q.x2,1.95*s2,0,1,0,Math.min(1.8,.4+Math.abs(K.v2)*.42));
    relabel(g.v1,sgn(K.v1,2)+' m/s',caHex,bg);g.v1.position.set(q.x1-.45,2.28*s1,0);g.v1.visible=true;
    relabel(g.v2,sgn(K.v2,2)+' m/s',cbHex,bg);g.v2.position.set(q.x2+.45,2.28*s2,0);g.v2.visible=true;
   }else{g.a1.visible=g.a2.visible=g.v1.visible=g.v2.visible=false}
   relabel(g.l1,K.m1+' kg',ink,bg);g.l1.position.set(q.x1,.35,.55);g.l1.visible=true;
   relabel(g.l2,K.m2+' kg',ink,bg);g.l2.position.set(q.x2,.35,.55);g.l2.visible=true;
  }else if(K.scn===1){
   g.astro.position.set(q.x1,0,0);
   g.astro.userData.stripe.material.emissive.setHex(hi==='sys'?0x222200:0);
   const firing=q.after&&q.dt<1.4;
   g.cone.visible=firing;
   if(firing){
    const pulse=1+.12*Math.sin(q.dt*45);
    g.cone.position.set(q.x1+1.72,1.08,0);g.cone.scale.set(pulse,1,pulse);
    g.cone.material.opacity=Math.max(.08,.48*(1-q.dt/1.6));
   }
   g.puffs.forEach((sp,i)=>{
    if(!q.after){sp.visible=false;return}
    const age=q.dt-i*.035;
    if(age<0||age>1.8){sp.visible=false;return}
    sp.visible=true;
    const spd=2.8+P.vg/320,dist=.68+age*spd,spread=(i%5-2)*.09*(1+age*1.4),spreadZ=((i*7)%5-2)*.07*(1+age*1.2);
    sp.position.set(q.x1+dist,1.08+spread,spreadZ);
    const sc=.8+age*1.8;sp.scale.set(sc,sc,sc);
    sp.material.opacity=Math.max(0,.85*(1-age/1.8));
   });
   if(q.after){
    setArrow(TH,g.a1,q.x1,2.05,0,-1,0,Math.min(1.6,.55+Math.abs(K.v1)*.75));
    setArrow(TH,g.a2,q.x1+.75,1.08,.25,1,0,Math.min(2.1,.8+P.vg/900));
    relabel(g.v1,sgn(K.v1,2)+' m/s',caHex,bg);g.v1.position.set(q.x1-.55,2.42,0);g.v1.visible=true;
    relabel(g.v2,'+'+K.v2+' m/s',cbHex,bg);g.v2.position.set(q.x1+2.05,1.55,.25);g.v2.visible=true;
   }else{g.a1.visible=g.a2.visible=g.v1.visible=g.v2.visible=false}
   relabel(g.l1,K.m1+' kg',ink,bg);g.l1.position.set(q.x1,.18,.55);g.l1.visible=true;
   relabel(g.l2,recLang==='ar'?'غاز '+LRI(P.mg+' g'):P.mg+' g gas',cbHex,bg);g.l2.position.set(q.x1+1.5,.62,.45);g.l2.visible=q.after;
  }else{
   const bs=Math.max(.85,Math.min(1.22,Math.cbrt(K.m2/140)));
   g.boat.position.set(q.x2,0,0);g.boat.scale.set(bs,1,bs);
   g.boat.userData.hull.emissive.setHex(hi==='sys'?0x222200:0);
   g.jumper.position.set(q.x1,.28+q.y1,0);
   g.jumper.userData.cl.emissive.setHex(hi==='sys'?0x222200:0);
   g.wake.visible=q.after;
   if(q.after){const wf=Math.min(1,q.dt/1.5);g.wake.position.set(q.x2+1.2,.02,0);g.wake.scale.set(1+wf*1.4,1+wf*1.4,1);g.wake.material.opacity=.45*(1-wf*.6)}
   if(q.after){
    setArrow(TH,g.a1,q.x1,2.2+q.y1,0,1,0,Math.min(1.6,.4+Math.abs(K.v1)*.45));
    setArrow(TH,g.a2,q.x2,1.05,0,-1,0,Math.min(1.6,.4+Math.abs(K.v2)*.45));
    relabel(g.v1,sgn(K.v1,2)+' m/s',caHex,bg);g.v1.position.set(q.x1+.55,2.52+q.y1,0);g.v1.visible=true;
    relabel(g.v2,sgn(K.v2,2)+' m/s',cbHex,bg);g.v2.position.set(q.x2-.55,1.42,0);g.v2.visible=true;
   }else{g.a1.visible=g.a2.visible=g.v1.visible=g.v2.visible=false}
   relabel(g.l1,K.m1+' kg',ink,bg);g.l1.position.set(q.x1,.7+q.y1,.55);g.l1.visible=true;
   relabel(g.l2,K.m2+' kg',ink,bg);g.l2.position.set(q.x2,.2,.85);g.l2.visible=true;
  }
 },
 observer(S,P){
  if(P.scn===1)return clear({pos:[.3,1.8,6.6],look:[.2,1.0,0]},.7);
  if(P.scn===2)return clear({pos:[.8,2.6,8.6],look:[.6,.7,0]},.7);
  return clear({pos:[-.8,2.7,10.2],look:[-.8,.9,0]},.7);
 },
 zoom(S,P){
  const q=rAt(S,P);
  if(P.scn===1)return clear({pos:[q.x1+.8,1.5,3.8],look:[q.x1+.4,1.1,0]},.55);
  if(P.scn===2)return clear({pos:[(q.x1+q.x2)/2+.4,1.6,4.8],look:[(q.x1+q.x2)/2,.7,0]},.55);
  return clear({pos:[0,1.6,4.8],look:[0,.95,0]},.55);
 },
 ride(S,P){
  const q=rAt(S,P);
  if(P.scn===1)return {pos:[q.x1+.15,1.65,.12],look:[q.x1+6,1.1,0]};
  if(P.scn===2)return {pos:[q.x1+.15,1.85+q.y1,0],look:[q.x1+6,.8,0]};
  return {pos:[q.x1+.2,1.55,0],look:[q.x2+2,1.1,0]};
 }
};
const REC_SPEC={id:'recoil',lang:'en',cam:'observer',title:{en:'Recoil',ar:'الارتداد'},
 alt:{en:'Three recoil scenes showing conservation of momentum from rest: two skaters on ice, an astronaut firing a gas thruster (Example 4), and a person stepping off a boat onto a dock.',ar:'ثلاثة مشاهد للارتداد توضح حفظ الزخم من السكون: متزلّجان على الجليد، ورائد فضاء يطلق دافع غاز (المثال 4)، وشخص يقفز من قارب إلى الرصيف.'},
 params:[
  {id:'scn',hero:true,label:{en:'Scene',ar:'المشهد'},min:0,max:2,step:1,value:0,fmt:(v,L)=>[['Skaters on ice','متزلّجان على الجليد'],['Astronaut (Ex. 4)','رائد الفضاء (مثال 4)'],['Stepping off a boat','النزول من قارب']][v][L==='ar'?1:0]},
  {id:'m1',label:{en:'Mass A (skater / astro / person)',ar:'الكتلة '+LRI('A')+' (متزلّج / رائد / شخص)'},min:30,max:120,step:1,value:50,fmt:v=>v+' kg'},
  {id:'m2',label:{en:'Mass B (skater B / boat)',ar:'الكتلة '+LRI('B')+' (متزلّج '+LRI('B')+' / قارب)'},min:30,max:300,step:5,value:100,fmt:v=>v+' kg'},
  {id:'mg',label:{en:'Gas mass (astronaut)',ar:'كتلة الغاز (رائد الفضاء)'},min:5,max:100,step:1,value:35,fmt:v=>v+' g'},
  {id:'vg',label:{en:'Gas speed (astronaut)',ar:'سرعة الغاز (رائد الفضاء)'},min:100,max:1500,step:25,value:875,fmt:v=>v+' m/s'},
  {id:'slow',label:{en:'Speed of time',ar:'سرعة الزمن'},min:.1,max:1,step:.05,value:1,fmt:(v,L)=>v>=1?(L==='ar'?'حقيقي':'real'):'× '+(+v).toFixed(2)}
 ],
 elements:[
  {id:'sys',label:{en:'Isolated system',ar:'النظام المعزول'},note:{en:'Both start at rest (p = 0). The push is internal, so total momentum stays 0.',ar:'يبدآن من السكون ('+LRI('p = 0')+'). الدفع قوة داخلية، فيبقى الزخم الكلي '+LRI('0')+'.'}},
  {id:'p',label:{en:'Momentum bars',ar:'أعمدة الزخم'},note:{en:'Right is positive (+), left is negative (−). Equal and opposite bars sum to 0.',ar:'اليمين موجب ('+LRI('+')+') واليسار سالب ('+LRI('−')+'). العمودان المتساويان والمتعاكسان مجموعهما '+LRI('0')+'.'}},
  {id:'ke',label:{en:'Kinetic energy',ar:'الطاقة الحركية'},note:{en:'KE starts at 0 and grows after the push. The push adds energy, so KE is not conserved.',ar:'تبدأ '+LRI('KE')+' من '+LRI('0')+' وتزداد بعد الدفع. الطاقة تأتي من الدفع، فهي غير محفوظة.'}},
  {id:'eq',label:{en:'Recoil equation',ar:'معادلة الارتداد'},note:{en:'From p₁ + p₂ = 0 we get v₁ = −m₂v₂ ÷ m₁: the lighter object moves faster.',ar:'من '+LRI('p₁ + p₂ = 0')+' نجد '+LRI('v₁ = −m₂v₂ ÷ m₁')+': الجسم الأخف يتحرك أسرع.'}}
 ],
 beats:[
  {label:{en:'Two skaters on ice',ar:'متزلّجان على الجليد'},cam:'observer',reset:true,set:{scn:0,m1:50,m2:100,mg:35,vg:875,slow:1},play:true,focus:'p',
   caption:{en:'Two skaters stand at rest on ice (total p = 0) and push apart. Their momenta are equal and opposite (−100 and +100 kg·m/s), so total p stays 0. The lighter 50 kg skater glides twice as fast (−2.00 m/s) as the 100 kg skater (+1.00 m/s) and gets more KE (100 J vs 50 J).',ar:'يقف متزلّجان ساكنين على الجليد (الزخم الكلي p = 0) ثم يدفعان بعضهما. زخماهما متساويان ومتعاكسان (−100 kg·m/s) و (+100 kg·m/s)، فيبقى الزخم الكلي 0. المتزلّج الأخف (50 kg) ينزلق بضعف سرعة الأثقل (100 kg): v = −2.00 m/s مقابل v = +1.00 m/s، ويأخذ طاقة حركية أكبر (100 J مقابل 50 J).'}},
  {label:{en:'Example 4: astronaut thruster',ar:'المثال 4: دافع رائد الفضاء'},cam:'observer',reset:true,set:{scn:1,m1:84,m2:100,mg:35,vg:875,slow:1},play:true,focus:'eq',
   caption:{en:'Book Example 4: an 84 kg astronaut at rest fires 35 g (0.035 kg) of gas to the right at +875 m/s. Momentum stays 0, so v = −(0.035 × 875) ÷ 84 ≈ −0.36 m/s to the left. KE jumps from 0 J to 1.34 × 10⁴ J — coming from the thruster.',ar:'المثال 4 في الكتاب: رائد فضاء كتلته 84 kg في حالة سكون يطلق 35 g (0.035 kg) من الغاز يمينًا بسرعة v = +875 m/s. يبقى الزخم 0، إذن v = −(0.035 × 875) ÷ 84 ≈ −0.36 m/s يسارًا. وتقفز الطاقة الحركية من 0 J إلى 13 400 J بفضل الدافع.'}},
  {label:{en:'Stepping off a boat',ar:'النزول من قارب'},cam:'observer',reset:true,set:{scn:2,m1:70,m2:140,mg:35,vg:875,slow:1},play:true,focus:'ke',
   caption:{en:'A 70 kg person jumps forward (+2.00 m/s) toward the dock from a 140 kg boat at rest. The boat recoils backward (−1.00 m/s) with equal and opposite momentum (−140 vs +140 kg·m/s). Try lowering the boat mass: a lighter boat shoots back much faster!',ar:'شخص كتلته 70 kg يقفز للأمام بسرعة (+2.00 m/s) نحو الرصيف من قارب كتلته 140 kg ساكن. يرتد القارب للخلف بسرعة (−1.00 m/s) بزخم مساوٍ ومعاكس (−140 kg·m/s) مقابل (+140 kg·m/s). جرّب تقليل كتلة القارب: القارب الأخف يرتد للخلف بسرعة أكبر!'}}
 ],
 module:REC
};

/* ======================= SPINNING SKATER (Angular momentum, Inspire Physics Module 9 Lesson 1–2) ======================= */
/* Book Example 2 given values: skater spinning at f₁ = 2.5 rev/s with moment of inertia I₁ = 0.50 kg·m².
   ω₁ = 2.5 × 2π ≈ 15.7 rad/s; L = I₁ω₁ ≈ 7.9 kg·m²/s.
   OWN NUMBERS (not book values): the arms-in / arms-out moment of inertia slider I₂ (0.20–1.50 kg·m²; beat presets 0.25 and 1.00 kg·m²).
   With no outside torque, L stays constant: I₁ω₁ = I₂ω₂. */
const TAU=2*Math.PI;
const fmtF=f=>Math.abs(f*10-Math.round(f*10))<.02?nf(f,1):nf(f,2);
let spnLang='en';
function spK(P){
 const w1=P.f1*TAU,L=P.I1*w1,w2=L/P.I2,f2=w2/TAU;
 return {I1:P.I1,f1:P.f1,w1,I2:P.I2,f2,w2,L};
}
function spState(P){return {t:0,tc:.9,tr:.85,end:3.0,ang:0,live:false}}
function spAt(S,P){
 const K=spK(P),same=Math.abs(P.I2-P.I1)<1e-6;
 let curI=P.I2,u=1;
 if(!S.live&&!same){
  if(S.t<S.tc){u=0;curI=P.I1}
  else if(S.t<S.tc+S.tr){const r=(S.t-S.tc)/S.tr;u=r*r*(3-2*r);curI=P.I1+(P.I2-P.I1)*u}
  else{u=1;curI=P.I2}
 }
 const w=K.L/curI,f=w/TAU,ext=Math.max(0,Math.min(1,(curI-.22)/.85));
 return {curI,w,f,L:K.L,ext,after:S.live||same||S.t>=S.tc};
}
function spinEqBox(x,V,C,S,P,L,hi){
 const A=ar(L),K=spK(P),q=spAt(S,P),wide=V.w>=640;
 const fs=wide?12:10,lh=fs+5,W3=wide?Math.min(330,V.w*.36):0;
 const w=wide?Math.min(470,Math.max(270,V.w-W3-28)):V.w-16;
 const I1s=nf(K.I1,2),f1s=fmtF(K.f1),w1s=nf(K.w1,1),Ls=nf(K.L,1);
 const curIs=nf(q.curI,2),curWs=nf(q.w,1),curFs=fmtF(q.f);
 const same=Math.abs(q.curI-K.I1)<.005;
 const rows=wide?[
  {k:1,t:'ω₁ = '+f1s+' × 2π = '+w1s+' rad/s'},
  {k:0,t:'L = I₁ω₁ = '+I1s+' × '+w1s+' ≈ '+Ls+' kg·m²/s'},
  same?{k:2,t:'I = '+curIs+' kg·m²  →  ω = '+curWs+' rad/s ('+curFs+' rev/s)'}
      :{k:0,t:'I₁ω₁ = I₂ω₂  →  ω₂ = L ÷ I₂ = '+Ls+' ÷ '+curIs},
  same?{k:2,t:'L₁ = L₂ = '+Ls+' kg·m²/s  ✓'}
      :{k:2,t:'ω₂ = '+curWs+' rad/s ('+curFs+' rev/s)  ·  L = '+Ls+' ✓'},
  {k:3,ar:A,sm:true,t:A?'الزخم الزاوي محفوظ مثل الزخم الخطي.':'Angular momentum is conserved like linear momentum.'}
 ]:[
  {k:1,t:'ω = '+f1s+'×2π = '+w1s+' · L = Iω ≈ '+Ls+' kg·m²/s'},
  {k:2,t:same?('I = '+curIs+' → ω = '+curWs+' rad/s ('+curFs+' rev/s) ✓')
             :('I₂ = '+curIs+' → ω₂ = '+curWs+' rad/s ('+curFs+' rev/s) ✓')}
 ];
 const h=rows.length*lh+(wide?26:22),bx=8,by=V.h-h-(wide?30:26);
 panel(x,{x:bx,y:by,w,h},C,hi==='eq',A?'الزخم الزاوي والأرقام':'Angular momentum & live numbers',A);
 rows.forEach((r,i)=>{
  const yy=by+(wide?24:20)+lh*(i+.65),rfs=r.sm?Math.max(10,fs-1):fs;
  const col=r.k===2?(C.brass||'#B8913A'):r.k===1?(C.a||'#2F6FD0'):r.k===3?C.muted:C.ink;
  x.save();x.fillStyle=col;
  if(r.ar){x.direction='rtl';x.textAlign='right';x.font='600 '+rfs+'px system-ui';x.fillText(r.t,bx+w-10,yy)}
  else{x.direction='ltr';x.textAlign='left';x.font=(r.k===2?'700 ':'600 ')+rfs+'px "IBM Plex Mono",monospace';x.fillText(r.t,bx+10,yy)}
  x.restore();
 });
}
const SPN={
 init(P){return spState(P)},
 onParam(id,v,S,P){
  if(id==='slow')return;
  if(id==='I2'){if(S.t>=.05)S.live=true;return}
  S.t=0;S.live=false;
 },
 step(dt,P,S){
  const q=spAt(S,P),stepDt=dt*P.slow;
  S.t+=stepDt;
  S.ang=(S.ang+q.w*stepDt)%TAU;
 },
 readout(S,P,L){
  spnLang=L;
  const A=ar(L),K=spK(P),q=spAt(S,P);
  return [
   [A?'القصور الابتدائي '+LRI('I₁'):'Starting inertia I₁',nf(K.I1,2)+' kg·m²'],
   [A?'الدوران الابتدائي '+LRI('f₁'):'Starting spin f₁',fmtF(K.f1)+' rev/s'],
   [A?'السرعة الزاوية '+LRI('ω₁ = 2πf₁'):'Starting ω₁ = 2πf₁',nf(K.w1,1)+' rad/s'],
   [A?'القصور الآن '+LRI('I₂'):'Current inertia I₂',nf(q.curI,2)+' kg·m²'],
   [A?'الدوران الآن '+LRI('f₂'):'Current spin f₂',fmtF(q.f)+' rev/s'],
   [A?'السرعة الزاوية الآن '+LRI('ω₂'):'Current ω₂',nf(q.w,1)+' rad/s'],
   [A?'الزخم الزاوي قبل '+LRI('L₁'):'Angular momentum L₁',nf(K.L,1)+' kg·m²/s'],
   [A?'الزخم الزاوي الآن '+LRI('L₂'):'Angular momentum L₂',nf(q.L,1)+' kg·m²/s']
  ];
 },
 badge(S,P,L){
  spnLang=L;
  const K=spK(P),q=spAt(S,P),Ls=nf(K.L,1);
  if(Math.abs(q.curI-K.I1)<.01)return tr(L,'L = Iω ≈ '+Ls+' kg·m²/s · conserved',LRI('L = Iω ≈ '+Ls+' kg·m²/s')+' · محفوظ مثل الزخم الخطي');
  if(q.curI<K.I1)return tr(L,'Arms in: faster spin · L = '+Ls+' kg·m²/s','للداخل: دوران أسرع · '+LRI('L = '+Ls+' kg·m²/s'));
  return tr(L,'Arms out: slower spin · L = '+Ls+' kg·m²/s','للخارج: دوران أبطأ · '+LRI('L = '+Ls+' kg·m²/s'));
 },
 hud(x,V,C,S,P,L,hi){
  spnLang=L;
  const A=ar(L),B=col2(V),K=spK(P),q=spAt(S,P);
  const ca=C.a||'#2F6FD0',cb=C.ok||'#1E8A55',br=C.brass||'#B8913A';

  /* Panel 1: Angular momentum L = Iω bars (before = after, conserved!) */
  const P1=B[0],sm1=P1.w<200;
  panel(x,P1,C,hi==='L',A?'الزخم الزاوي '+LRI('L = Iω'):'Angular momentum L = Iω',A);
  const mxL=Math.max(12,K.L*1.3);
  const lx1=P1.x+(sm1?10:62),wv1=P1.w-(sm1?20:150),sc1=wv1/mxL;
  const top1=P1.y+(sm1?22:44),bh1=sm1?15:26,gap1=sm1?8:14;
  x.save();
  const drawL=(yy,lab,col,val)=>{
   if(!sm1){x.fillStyle=C.muted;x.font='600 10.5px '+(A?'system-ui':'"IBM Plex Mono",monospace');x.direction=A?'rtl':'ltr';x.textAlign='left';x.fillText(lab,P1.x+8,yy+bh1*.66)}
   x.direction='ltr';
   const bw=Math.max(4,val*sc1);
   x.fillStyle=alpha2(col,.85);x.fillRect(lx1,yy,bw,bh1);
   x.fillStyle=C.ink;x.font='700 '+(sm1?9.5:11)+'px "IBM Plex Mono",monospace';x.textAlign='left';
   x.fillText(nf(val,1)+(sm1?'':' kg·m²/s'),lx1+bw+6,yy+bh1*.66);
  };
  drawL(top1,A?'قبل':'before',ca,K.L);
  drawL(top1+bh1+gap1,A?'بعد':'after',cb,q.L);
  /* vertical dashed reference line proving L₁ = L₂ */
  const refX=lx1+K.L*sc1;
  x.strokeStyle=br;x.lineWidth=1.5;x.setLineDash([4,3]);
  x.beginPath();x.moveTo(refX,top1-5);x.lineTo(refX,top1+bh1*2+gap1+5);x.stroke();
  x.setLineDash([]);
  if(!sm1){
   x.fillStyle=br;x.font='700 10px "IBM Plex Mono",monospace';x.direction='ltr';x.textAlign='center';
   x.fillText('L₁ = L₂',refX,top1-9);
   /* Live product comparison below bars so Panel 1 is balanced and clear */
   const sy=top1+bh1*2+gap1+26;
   x.textAlign='left';x.font='600 10.5px "IBM Plex Mono",monospace';
   x.fillStyle=ca;x.fillText('L₁ = '+nf(K.I1,2)+' × '+nf(K.w1,1)+' = '+nf(K.L,1)+' kg·m²/s',P1.x+10,sy);
   x.fillStyle=cb;x.fillText('L₂ = '+nf(q.curI,2)+' × '+nf(q.w,1)+' = '+nf(q.L,1)+' kg·m²/s',P1.x+10,sy+18);
  }
  x.fillStyle=br;x.font='700 '+(sm1?9:10)+'px '+(A?'system-ui':'"IBM Plex Mono",monospace');
  x.direction=A?'rtl':'ltr';x.textAlign=A?'right':'left';
  const foot=sm1?(A?'L محفوظ':'L conserved'):(A?'لا عزم خارجي · الزخم الزاوي محفوظ':'no outside torque · L conserved');
  x.fillText(foot,A?P1.x+P1.w-8:P1.x+8,P1.y+P1.h-7);
  x.restore();

  /* Panel 2: Inertia I and spin speed ω (when I shrinks, ω grows!) */
  const P2=B[1],sm2=P2.w<200;
  panel(x,P2,C,hi==='spin',A?'القصور '+LRI('I')+' والدوران '+LRI('ω'):'Inertia I & spin speed ω',A);
  const lx2=P2.x+(sm2?26:52),wv2=P2.w-(sm2?34:146),top2=P2.y+(sm2?22:26),rh2=(P2.h-(sm2?30:36))/4.5;
  const mxI=Math.max(1.5,K.I1,q.curI),mxW=Math.max(35,K.w1*1.1,q.w*1.1);
  x.save();x.direction='ltr';
  const rowBar=(yy,tag,val,mx,col,txt,dim)=>{
   x.fillStyle=C.muted;x.font='600 '+(sm2?9:10)+'px "IBM Plex Mono",monospace';x.textAlign='left';
   x.fillText(tag,P2.x+8,yy+rh2*.72);
   const bw=Math.max(3,(val/mx)*wv2);
   x.fillStyle=alpha2(col,dim?.45:.86);x.fillRect(lx2,yy+2,bw,rh2-4);
   if(!sm2){x.fillStyle=dim?C.muted:C.ink;x.font=(dim?'600 ':'700 ')+'10px "IBM Plex Mono",monospace';x.fillText(txt,lx2+bw+5,yy+rh2*.74)}
  };
  rowBar(top2,'I₁',K.I1,mxI,ca,nf(K.I1,2)+' kg·m²',true);
  rowBar(top2+rh2,'I₂',q.curI,mxI,br,nf(q.curI,2)+' kg·m²',false);
  rowBar(top2+rh2*2.3,'ω₁',K.w1,mxW,ca,nf(K.w1,1)+' rad/s',true);
  rowBar(top2+rh2*3.3,'ω₂',q.w,mxW,cb,nf(q.w,1)+' ('+fmtF(q.f)+' r/s)',false);
  x.restore();

  spinEqBox(x,V,C,S,P,L,hi);
 },
 draw2d(x,V,C,S,P,hi){
  const K=spK(P),q=spAt(S,P),wide=V.w>=640;
  const R=wide?V.w-Math.min(330,V.w*.36)-24:V.w-12,cx=R*(wide?.56:.5),cy=wide?V.h*.52:V.h*.54;
  const ca=C.a||'#2F6FD0',cb=C.ok||'#1E8A55',br=C.brass||'#B8913A',ink=C.ink||'#13232b';
  x.save();x.direction='ltr';
  /* Ice surface + radius ellipse */
  const rx=36+q.ext*58;
  x.fillStyle=C.dark?'#1a2d38':'#e2f1f8';
  x.beginPath();x.ellipse(cx,cy+66,Math.min(R*.42,165),26,0,0,TAU);x.fill();
  x.strokeStyle=alpha2(cb,.6);x.lineWidth=2;
  x.beginPath();x.ellipse(cx,cy+66,rx,rx*.24,0,0,TAU);x.stroke();
  /* Rotating arrow tip on ice ring */
  const ax=cx+Math.cos(S.ang)*rx,ay=cy+66+Math.sin(S.ang)*rx*.24;
  x.fillStyle=cb;x.beginPath();x.arc(ax,ay,5,0,TAU);x.fill();
  /* Spinning 2D skater (foreshortened arms with cos/sin of S.ang) */
  const cs=Math.cos(S.ang),sn=Math.sin(S.ang),armReach=14+q.ext*60;
  const drawArm=(side)=>{
   const hx=cx+side*cs*armReach,hy=cy-14+(1-q.ext)*16+side*sn*4;
   x.strokeStyle=ca;x.lineWidth=6;x.lineCap='round';
   x.beginPath();x.moveTo(cx+side*cs*10,cy-18);x.lineTo(hx,hy);x.stroke();
   x.fillStyle=br;x.beginPath();x.arc(hx,hy,6,0,TAU);x.fill();
  };
  if(sn>=0)drawArm(-1);else drawArm(1);
  /* legs + blades */
  x.strokeStyle=C.dark?'#cbd5e1':'#2b3238';x.lineWidth=6;
  x.beginPath();x.moveTo(cx-4,cy+18);x.lineTo(cx-5,cy+62);x.moveTo(cx+4,cy+18);x.lineTo(cx+5+q.ext*18*cs,cy+62-q.ext*10);x.stroke();
  x.strokeStyle=ink;x.lineWidth=2.5;x.beginPath();x.moveTo(cx-12,cy+64);x.lineTo(cx+6,cy+64);x.stroke();
  /* torso + skirt */
  x.fillStyle=ca;
  x.beginPath();x.moveTo(cx-12,cy-22);x.lineTo(cx+12,cy-22);x.lineTo(cx+18,cy+22);x.lineTo(cx-18,cy+22);x.closePath();x.fill();
  /* head */
  x.fillStyle='#c69c6d';x.beginPath();x.arc(cx,cy-36,11,0,TAU);x.fill();
  if(sn>=0)drawArm(1);else drawArm(-1);
  /* Vertical constant L vector arrow above head */
  const lLen=Math.min(72,26+K.L*3.6);
  arrow(x,cx,cy-54,cx,cy-54-lLen,br,3);
  x.font='700 11px "IBM Plex Mono",monospace';x.fillStyle=br;x.textAlign='left';
  x.fillText('L = '+nf(K.L,1)+' kg·m²/s',cx+8,cy-54-lLen*.6);
  x.fillStyle=cb;x.textAlign='center';
  x.fillText('ω = '+nf(q.w,1)+' rad/s ('+fmtF(q.f)+' rev/s)',cx,cy+102);

  /* Compact top-down view on upper-left (wide screens) */
  if(wide&&R>340){
   const tx=74,ty=94,trR=18+q.ext*34;
   x.fillStyle=alpha2(C.surface||'#fff',.9);x.strokeStyle=C.line;x.lineWidth=1;
   x.beginPath();x.arc(tx,ty,58,0,TAU);x.fill();x.stroke();
   x.strokeStyle=alpha2(cb,.5);x.lineWidth=1.5;x.setLineDash([4,3]);
   x.beginPath();x.arc(tx,ty,trR,0,TAU);x.stroke();x.setLineDash([]);
   const dx=Math.cos(S.ang)*trR,dy=-Math.sin(S.ang)*trR;
   x.strokeStyle=ca;x.lineWidth=5;x.beginPath();x.moveTo(tx-dx,ty-dy);x.lineTo(tx+dx,ty+dy);x.stroke();
   x.fillStyle=br;x.beginPath();x.arc(tx+dx,ty+dy,5,0,TAU);x.arc(tx-dx,ty-dy,5,0,TAU);x.fill();
   x.fillStyle='#c69c6d';x.beginPath();x.arc(tx,ty,8,0,TAU);x.fill();
   x.fillStyle=C.muted;x.font='600 10px '+(spnLang==='ar'?'system-ui':'"IBM Plex Mono",monospace');x.textAlign='center';
   x.fillText(spnLang==='ar'?'من الأعلى':'top view',tx,ty+48);
  }
  x.restore();
 },
 three:null
};
const GS={};
function spinSkaterMesh(TH){
 const g=new TH.Group();
 const sk=new TH.MeshStandardMaterial({color:0xd2a478,roughness:.55});
 const dress=new TH.MeshStandardMaterial({color:0x2f6fd0,roughness:.42,metalness:.1});
 const sash=new TH.MeshStandardMaterial({color:0xf59e0b,roughness:.38,metalness:.15});
 const hair=new TH.MeshStandardMaterial({color:0x2c221e,roughness:.7});
 const tight=new TH.MeshStandardMaterial({color:0x252d36,roughness:.6});
 const boot=new TH.MeshStandardMaterial({color:0xf8fafc,roughness:.4});
 const blade=new TH.MeshStandardMaterial({color:0xd8e0e6,metalness:.9,roughness:.18});
 const mit=new TH.MeshStandardMaterial({color:0xe07b00,roughness:.45});
 /* Standing left leg */
 const legL=new TH.Group();legL.position.set(-.09,.82,0);
 const lMesh=new TH.Mesh(new TH.CylinderGeometry(.06,.048,.76,12),tight);lMesh.position.y=-.38;legL.add(lMesh);
 const bL=new TH.Mesh(new TH.BoxGeometry(.10,.12,.22),boot);bL.position.set(0,-.74,.04);legL.add(bL);
 const blL=new TH.Mesh(new TH.BoxGeometry(.025,.035,.32),blade);blL.position.set(0,-.80,.04);legL.add(blL);
 g.add(legL);
 /* Free right leg (pivots out slightly when I is large) */
 const legR=new TH.Group();legR.position.set(.09,.82,0);
 const rMesh=new TH.Mesh(new TH.CylinderGeometry(.06,.048,.76,12),tight);rMesh.position.y=-.38;legR.add(rMesh);
 const bR=new TH.Mesh(new TH.BoxGeometry(.10,.12,.22),boot);bR.position.set(0,-.74,.04);legR.add(bR);
 const blR=new TH.Mesh(new TH.BoxGeometry(.025,.035,.32),blade);blR.position.set(0,-.80,.04);legR.add(blR);
 g.add(legR);
 /* Torso + flared skating skirt + sleek waist belt + front gold emblem (clear spin cue) */
 const torso=new TH.Mesh(new TH.CylinderGeometry(.16,.13,.56,16),dress);torso.position.y=1.18;g.add(torso);
 const skirt=new TH.Mesh(new TH.ConeGeometry(.30,.36,20),dress);skirt.position.y=.88;g.add(skirt);
 const trim=new TH.Mesh(new TH.TorusGeometry(.27,.022,10,24),sash);trim.rotation.x=Math.PI/2;trim.position.y=.72;g.add(trim);
 const belt=new TH.Mesh(new TH.TorusGeometry(.14,.022,10,24),sash);belt.rotation.x=Math.PI/2;belt.position.y=1.04;g.add(belt);
 const emblem=new TH.Mesh(new TH.CylinderGeometry(.055,.055,.02,16),sash);emblem.rotation.x=Math.PI/2;emblem.position.set(0,1.26,.15);g.add(emblem);
 /* Head + hair bun */
 const head=new TH.Mesh(new TH.SphereGeometry(.145,18,14),sk);head.position.y=1.64;g.add(head);
 const cap=new TH.Mesh(new TH.SphereGeometry(.152,16,12,0,TAU,0,Math.PI*.55),hair);cap.position.y=1.65;cap.rotation.x=-.35;g.add(cap);
 const bun=new TH.Mesh(new TH.SphereGeometry(.07,12,10),hair);bun.position.set(0,1.72,-.15);g.add(bun);
 /* Articulated arms: shoulder pivot -> upper arm -> elbow pivot -> forearm -> ochre hand sphere */
 const makeArm=(side)=>{
  const sh=new TH.Group();sh.position.set(side*.20,1.40,0);
  const ua=new TH.Mesh(new TH.CylinderGeometry(.048,.042,.34,10),dress);ua.rotation.z=Math.PI/2;ua.position.x=side*.17;sh.add(ua);
  const el=new TH.Group();el.position.set(side*.34,0,0);
  const fa=new TH.Mesh(new TH.CylinderGeometry(.04,.034,.30,10),sk);fa.rotation.z=Math.PI/2;fa.position.x=side*.15;el.add(fa);
  const hd=new TH.Mesh(new TH.SphereGeometry(.075,14,10),mit);hd.position.x=side*.32;el.add(hd);
  sh.add(el);g.add(sh);return {sh,el};
 };
 const armL=makeArm(-1),armR=makeArm(1);
 g.userData={dress,sash,armL,armR,legR};
 return g;
}
SPN.three={fov:()=>42,
 build(TH,sc,S,C){
  lights(TH,sc);
  const g=GS;
  /* Circular ice rink floor with concentric spin rings */
  g.ice=new TH.Mesh(new TH.CircleGeometry(6.5,48),new TH.MeshStandardMaterial({color:0xdfeef5,roughness:.12,metalness:.1}));
  g.ice.rotation.x=-Math.PI/2;sc.add(g.ice);
  [1.2,2.4,3.8].forEach((r,i)=>{
   const rg=new TH.Mesh(new TH.RingGeometry(r-.025,r+.025,48),new TH.MeshBasicMaterial({color:i===0?0xc94a3c:0x94b8cc,side:TH.DoubleSide,transparent:true,opacity:.55}));
   rg.rotation.x=-Math.PI/2;rg.position.y=.005;sc.add(rg);
  });
  const wall=new TH.Mesh(new TH.CylinderGeometry(6.5,6.5,1.0,48,1,true),new TH.MeshStandardMaterial({color:0xf1f5f9,roughness:.7,side:TH.BackSide}));
  wall.position.y=.5;sc.add(wall);
  const rail=new TH.Mesh(new TH.TorusGeometry(6.5,.07,10,48),new TH.MeshStandardMaterial({color:0xc94a3c,roughness:.5}));
  rail.rotation.x=Math.PI/2;rail.position.y=1.0;sc.add(rail);
  /* Subtle vertical spin axis line up to head (where L arrow begins) */
  g.axis=dashLine(TH,0xe07b00,2);setLine(g.axis,[[0,0,0],[0,1.90,0]]);sc.add(g.axis);
  /* Spinning skater */
  g.skater=spinSkaterMesh(TH);sc.add(g.skater);
  /* Dynamic radius-of-gyration / spin ring on ice + 3 rotating chevron markers */
  g.ringGrp=new TH.Group();g.ringGrp.position.y=.035;
  g.ring=new TH.Mesh(new TH.TorusGeometry(1,.028,10,48),new TH.MeshBasicMaterial({color:0x1e8a55,transparent:true,opacity:.78}));
  g.ring.rotation.x=Math.PI/2;g.ringGrp.add(g.ring);
  g.chevs=[0,1,2].map(i=>{
   const a=i*TAU/3,c=new TH.Mesh(new TH.ConeGeometry(.09,.24,8),new TH.MeshBasicMaterial({color:0x1e8a55}));
   c.position.set(Math.cos(a),.02,-Math.sin(a));c.rotation.order='YXZ';c.rotation.y=a;c.rotation.x=-Math.PI/2;
   g.ringGrp.add(c);return c;
  });
  sc.add(g.ringGrp);
  /* Constant angular momentum vector L arrow pointing straight up (+y, right-hand rule) */
  g.lArr=new TH.ArrowHelper(new TH.Vector3(0,1,0),new TH.Vector3(0,1.92,0),1.0,0xe07b00,.24,.16);
  sc.add(g.lArr);
  /* Floating 3D labels (numbers + SI units only -> always LTR) */
  g.lLab=label3(TH,'L = 7.9 kg·m²/s','#b86b00',.34);g.lLab.scale.set(1.22,.34,1);
  g.wLab=label3(TH,'ω = 15.7 rad/s','#157a47',.32);g.wLab.scale.set(1.12,.32,1);
  g.fLab=label3(TH,'2.5 rev/s','#1d5bbf',.30);g.fLab.scale.set(.95,.30,1);
  sc.add(g.lLab,g.wLab,g.fLab);
 },
 update(TH,S,P,C,hi){
  const g=GS,K=spK(P),q=spAt(S,P),dark=C.dark;
  const bg=dark?'rgba(15,24,34,.84)':'rgba(255,255,255,.90)';
  const caHex=dark?'#6db3ff':'#1d5bbf',cbHex=dark?'#5eead4':'#157a47',brHex=dark?'#fbbf24':'#b45309';
  g.ice.material.color.set(dark?'#34444f':'#dfeef5');
  g.skater.rotation.y=S.ang;
  g.skater.userData.dress.emissive.setHex(hi==='skater'?0x222200:0);
  /* Pose arms & free leg smoothly from ext ∈ [0 (arms hugged across chest) .. 1 (stretched wide out)] */
  const e=q.ext,u=1-e;
  g.skater.userData.armL.sh.rotation.set(0,u*.45,u*1.12);
  g.skater.userData.armL.el.rotation.set(0,u*1.65,-u*.45);
  g.skater.userData.armR.sh.rotation.set(0,-u*.45,-u*1.12);
  g.skater.userData.armR.el.rotation.set(0,-u*1.65,u*.45);
  const legOut=Math.max(0,(e-.35)/.65);
  g.skater.userData.legR.rotation.set(-legOut*.25,0,legOut*.55);
  /* Dynamic spin ring shrinks/grows with arms and rotates with skater */
  const radR=.48+e*.68;
  g.ringGrp.scale.set(radR,1,radR);
  g.ringGrp.rotation.y=S.ang;
  /* Vertical L arrow: constant height when I changes! */
  const lLen=Math.min(1.35,.42+K.L*.065);
  setArrow(TH,g.lArr,0,1.90,0,0,1,lLen);
  relabel(g.lLab,'L = '+nf(K.L,1)+' kg·m²/s',brHex,bg);
  g.lLab.position.set(.78,1.90+lLen*.72,0);
  relabel(g.wLab,'ω = '+nf(q.w,1)+' rad/s',cbHex,bg);
  g.wLab.position.set(radR+.48,.34,.2);
  relabel(g.fLab,fmtF(q.f)+' rev/s',caHex,bg);
  g.fLab.position.set(-radR-.42,.34,.2);
 },
 observer(S,P){return clear({pos:[0,2.3,5.6],look:[0,1.15,0]},.7)},
 zoom(S,P){return clear({pos:[0,1.9,3.4],look:[0,1.35,0]},.55)},
 ride(S,P){return clear({pos:[0,5.2,.6],look:[0,1.0,0]},.55)}
};
const SPN_SPEC={id:'spin',lang:'en',cam:'observer',title:{en:'Spinning skater',ar:'المتزلّجة الدوّارة'},
 ui:{en:{ride:'Top view'},ar:{ride:'منظر علوي'}},
 alt:{en:'A figure skater spins on ice. Pulling her arms in lowers her moment of inertia I and makes her spin faster while angular momentum L = Iω stays constant.',ar:'متزلّجة تدور على الجليد. ضمّ ذراعيها يقلل عزم قصورها الذاتي I ويزيد سرعة دورانها بينما يبقى الزخم الزاوي L = Iω ثابتًا.'},
 params:[
  {id:'I2',hero:true,label:{en:'Arms: moment of inertia I₂',ar:'الذراعان: عزم القصور '+LRI('I₂')},min:.20,max:1.50,step:.05,value:.50,fmt:v=>(+v).toFixed(2)+' kg·m²'},
  {id:'I1',label:{en:'Starting inertia I₁',ar:'عزم القصور الابتدائي '+LRI('I₁')},min:.25,max:1.50,step:.05,value:.50,fmt:v=>(+v).toFixed(2)+' kg·m²'},
  {id:'f1',label:{en:'Starting spin f₁',ar:'سرعة الدوران الابتدائية '+LRI('f₁')},min:.5,max:4.0,step:.1,value:2.5,fmt:v=>(+v).toFixed(1)+' rev/s'},
  {id:'slow',label:{en:'Speed of time',ar:'سرعة الزمن'},min:.1,max:1,step:.05,value:.5,fmt:(v,L)=>v>=1?(L==='ar'?'حقيقي':'real'):'× '+(+v).toFixed(2)}
 ],
 elements:[
  {id:'skater',label:{en:'Skater & arms',ar:'المتزلّجة والذراعان'},note:{en:'Arms close to the body = smaller moment of inertia I. Arms stretched out = bigger I.',ar:'الذراعان قريبتان من الجسم = عزم قصور '+LRI('I')+' أصغر. الذراعان ممدودتان = '+LRI('I')+' أكبر.'}},
  {id:'L',label:{en:'Angular momentum L',ar:'الزخم الزاوي '+LRI('L')},note:{en:'No outside torque on ice, so L stays the same before and after. Angular momentum is conserved like linear momentum.',ar:'لا عزم خارجي على الجليد، فيبقى '+LRI('L')+' ثابتًا قبل وبعد. الزخم الزاوي محفوظ مثل الزخم الخطي.'}},
  {id:'spin',label:{en:'Inertia I & spin ω',ar:'القصور '+LRI('I')+' والدوران '+LRI('ω')},note:{en:'When I gets smaller, ω gets bigger so I₁ω₁ = I₂ω₂ stays true.',ar:'عندما يقل '+LRI('I')+' تزداد '+LRI('ω')+' ليبقى '+LRI('I₁ω₁ = I₂ω₂')+' صحيحًا.'}},
  {id:'eq',label:{en:'Live equations',ar:'المعادلات الحية'},note:{en:'First convert rev/s to rad/s with ω = 2πf, then find L = Iω and ω₂ = L ÷ I₂.',ar:'حوّل '+LRI('rev/s')+' إلى '+LRI('rad/s')+' بالعلاقة '+LRI('ω = 2πf')+' ثم احسب '+LRI('L = Iω')+' و '+LRI('ω₂ = L ÷ I₂')+'.'}}
 ],
 beats:[
  {label:{en:'Example 2: spinning skater',ar:'المثال 2: المتزلّجة الدوّارة'},cam:'observer',reset:true,set:{I1:.50,f1:2.5,I2:.50,slow:.5},play:true,focus:'eq',
   caption:{en:'Example 2 given values: a skater spins at 2.5 rev/s with moment of inertia I = 0.50 kg·m². Her angular velocity is ω = 2.5 × 2π ≈ 15.7 rad/s, so L = Iω ≈ 7.9 kg·m²/s. Angular momentum is conserved like linear momentum.',ar:'قيم المثال 2 المعطاة: متزلّجة تدور بسرعة '+LRI('2.5 rev/s')+' وعزم قصور ذاتي '+LRI('I = 0.50 kg·m²')+'. سرعتها الزاوية '+LRI('ω = 2.5 × 2π ≈ 15.7 rad/s')+'، وزخمها الزاوي '+LRI('L = Iω ≈ 7.9 kg·m²/s')+'. الزخم الزاوي محفوظ مثل الزخم الخطي.'}},
  {label:{en:'Pull arms in (smaller I)',ar:'ضمّ الذراعين ('+LRI('I')+' أصغر)'},cam:'observer',reset:true,set:{I1:.50,f1:2.5,I2:.25,slow:.5},play:true,focus:'L',
   caption:{en:'She pulls her arms in so I drops to half (0.50 → 0.25 kg·m²). With no outside torque, L stays 7.9 kg·m²/s. By I₁ω₁ = I₂ω₂, her spin doubles to 5.0 rev/s (31.4 rad/s). Angular momentum is conserved like linear momentum.',ar:'تضمّ ذراعيها فينقص '+LRI('I')+' إلى النصف من '+LRI('0.50')+' إلى '+LRI('0.25 kg·m²')+'. بلا عزم خارجي، يبقى '+LRI('L = 7.9 kg·m²/s')+'. ومن '+LRI('I₁ω₁ = I₂ω₂')+' تتضاعف سرعتها إلى '+LRI('5.0 rev/s')+' ('+LRI('31.4 rad/s')+'). الزخم الزاوي محفوظ مثل الزخم الخطي.'}},
  {label:{en:'Stretch arms out (bigger I)',ar:'بسط الذراعين ('+LRI('I')+' أكبر)'},cam:'observer',reset:true,set:{I1:.50,f1:2.5,I2:1.00,slow:.5},play:true,focus:'spin',
   caption:{en:'Now she stretches her arms out, doubling I (0.50 → 1.00 kg·m²). Still no outside torque, so L stays 7.9 kg·m²/s and her spin drops to half: 1.25 rev/s (7.9 rad/s). Drag the arms slider to test any I₂.',ar:'الآن تبسط ذراعيها فيتضاعف '+LRI('I')+' من '+LRI('0.50')+' إلى '+LRI('1.00 kg·m²')+'. لا عزم خارجي، فيبقى '+LRI('L = 7.9 kg·m²/s')+' وتنخفض سرعتها إلى النصف: '+LRI('1.25 rev/s')+' ('+LRI('7.9 rad/s')+'). حرّك منزلق الذراعين لتجربة أي قيمة لـ '+LRI('I₂')+'.'}}
 ],
 module:SPN
};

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
 ()=>['A 1325 kg car north at 27.0 m/s and a 2165 kg car east at 11.0 m/s stick together. In which direction do they move?',['56° north of east','34° north of east','56° east of north','north'],0,'tan θ = 35 775 ÷ 23 815, so θ ≈ 56° north of east.'],
 /* --- 4 randomized Recoil questions (Module 9 Lesson 2) --- */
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
 /* --- 2 randomized Angular Momentum questions (Module 9 Lesson 1–2) --- */
 ()=>{const I=pick([.40,.50,.60,.80]),fr=pick([1.5,2.0,2.5,3.0]),w=fr*TAU,L=I*w,f=x=>sciN(x,2);
  return [`A skater spins at ${fr.toFixed(1)} rev/s with a moment of inertia of ${I.toFixed(2)} kg·m². What is her angular momentum L?`,
   uniq(L,[I*fr,w/I,I*fr*Math.PI],' kg·m²/s',f),0,
   `First ω = 2πf = 2π × ${fr.toFixed(1)} = ${nf(w,1)} rad/s. Then L = Iω = ${I.toFixed(2)} × ${nf(w,1)} ≈ ${f(L)} kg·m²/s.`]},
 ()=>{const I1=pick([.60,.80,1.20,1.50]),I2=pick([.20,.30,.40,.50]),w1=pick([6.0,8.0,10.0,12.0]),w2=(I1*w1)/I2,f=x=>sciN(x,2);
  return [`A spinning skater has I₁ = ${I1.toFixed(2)} kg·m² and ω₁ = ${w1.toFixed(1)} rad/s. She pulls her arms in so I₂ = ${I2.toFixed(2)} kg·m² with no outside torque. What is her new angular velocity ω₂?`,
   uniq(w2,[w1*(I2/I1),w1,I1*w1],' rad/s',f),0,
   `No outside torque, so I₁ω₁ = I₂ω₂. Thus ω₂ = (${I1.toFixed(2)} × ${w1.toFixed(1)}) ÷ ${I2.toFixed(2)} = ${f(w2)} rad/s.`]}];

/* ---------- draw, start ---------- */
function drawAll(){if(!C.ink)readColors();
 [['stop','__moStop',IMP_SPEC,'#p-stop'],['track','__moTrack',TRK_SPEC,'#p-track'],['crash','__moCrash',CRS_SPEC,'#p-crash'],['recoil','__moRecoil',REC_SPEC,'#p-recoil'],['spin','__moSpin',SPN_SPEC,'#p-spin']].forEach(([t,k,sp,el])=>{if(tab===t){if(!window[k])window[k]=SimKit.mount($(el),sp);window[k].setActive(true)}else if(window[k])window[k].setActive(false)})}
addEventListener('resize',drawAll);
readColors();nextQ();themeLabel();drawAll();
