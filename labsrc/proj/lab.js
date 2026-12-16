/* =========================================================
   PROJECTILES AND CIRCULAR MOTION (Inspire Physics G10, Module 6) — rebuilt by Claude in 3D (replaces ChatGPT's PR #38).
   Projectiles: x = vx·t, y = h + vy·t − ½gt² (no air resistance), strobe dots every 0.05 s, every run ends when the object lands.
   Circular motion: v = 2πr/T, ac = v²/r = 4π²r/T², Fc = m·ac; let go → straight along the tangent, then falls like a projectile.
   Relative velocity: v(object, ground) = v(frame, ground) + v(object, frame), in 1D (bus) and 2D (ferry, river).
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
function sceneEl(){const k={launch:'__prLaunch',circle:'__prCircle',relative:'__prRelative'}[tab];return window[k]&&window[k].el}
function clear(c,f){const e=sceneEl();if(e&&e.closest&&e.closest('.sk-nohud'))return c;const w=e?e.clientWidth:1200,d=Math.hypot(c.pos[0]-c.look[0],c.pos[1]-c.look[1],c.pos[2]-c.look[2]),k=f==null?1:f;
 if(w>=640){const s=d*.24*k;c.pos[0]+=s;c.look[0]+=s}else{const s=d*.1*k;c.pos[1]+=s;c.look[1]+=s}return c}
/* ======================= PROJECTILES ======================= */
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
const PROJ={
 init(P){return pState(P)},
 onParam(id,v,S,P){if(id==='slow')return;Object.assign(S,pState(P))},
 act(n,S,P){Object.assign(S,pState(P));if(n==='top'){const b=pBalls(P)[pMain(P)];if(b.vy>0){S.stop=b.vy/G;S.top=true}}},
 step(dt,P,S,snd){if(S.done)return;const was=S.t;S.t=Math.min(S.stop,S.t+dt*P.slow);
  if(snd){const Ts=[...new Set(pBalls(P).map(b=>+tLand(b).toFixed(3)))];Ts.forEach(T=>{if(T>0&&was<T&&S.t>=T)snd.blip(isPlate(P)?1100:320,.05,.04)});if(was<0&&S.t>=0)snd.blip(700,.03,.02)}
  if(S.t>=S.stop)S.done=true},
 readout(S,P,L){const A=ar(L),B=pBalls(P),b=B[pMain(P)],q=pAt(b,S.t),T=tLand(b);
  const rows=[[A?'الزمن t':'Time t',qn(Math.max(0,Math.min(S.t,T)),2)+' s'],[A?'المسافة الأفقية x':'Across x',qn(q.x,2)+' m'],[A?'الارتفاع y':'Height y',qn(q.y,2)+' m'],
   [A?'السرعة الأفقية vx':'Across vx',qn(q.vx,2)+' m/s'],[A?'السرعة الرأسية vy':'Up/down vy',qn(q.vy,2)+' m/s'],[A?'مقدار السرعة v':'Speed v',qn(Math.hypot(q.vx,q.vy),2)+' m/s']];
  if(P.mode===0)rows.push([A?'ارتفاع الكرة الساقطة':'Dropped ball height',qn(pAt(B[1],S.t).y,2)+' m']);
  if(P.mode===2)rows.push([A?'المدى 30° / 45° / 60°':'Range 30° / 45° / 60°',S.t>=S.T?B.map(c=>qn(c.vx*tLand(c),2)).join(' / ')+' m':'–']);
  else rows.push([A?'زمن الطيران':'Flight time',q.land?qn(T,2)+' s':'–'],[A?'المدى':'Range',q.land?qn(b.vx*T,2)+' m':'–']);
  return rows},
 badge(S,P,L){const B=pBalls(P),b=B[pMain(P)],q=pAt(b,S.t),T=tLand(b);
  if(S.t<0)return tr(L,'Sliding along the counter at ','ينزلق على سطح المطبخ بسرعة ')+qn(b.vx,2)+' m/s';
  if(P.mode===0)return q.land?tr(L,'Both land together after ','تصلان إلى الأرض معًا بعد ')+qn(T,2)+' s':tr(L,'Same height at every moment','الارتفاع نفسه في كل لحظة');
  if(P.mode===2){if(S.t>=S.T){const best=B.reduce((a,c)=>c.vx*tLand(c)>a.vx*tLand(a)+1e-9?c:a);return best.ang+'° '+tr(L,'goes farthest: ','تصل إلى أبعد مسافة: ')+qn(best.vx*tLand(best),2)+' m'}return tr(L,'Same speed, three angles','السرعة نفسها، ثلاث زوايا')}
  if(q.land)return tr(L,'Landed ','هبطت على بعد ')+qn(b.vx*T,2)+tr(L,' m away after ',' m بعد ')+qn(T,2)+' s';
  if(S.top||(b.vy>0&&Math.abs(q.vy)<.12))return tr(L,'At the top: vy = 0 but vx = ','في القمة: vy = 0 لكن vx = ')+qn(b.vx,2)+' m/s';
  if(q.vy>0)return tr(L,'Going up: vy gets smaller, vx stays the same','صعود: vy تقل و vx ثابتة');
  return b.vx===0?tr(L,'Falling straight down','تسقط رأسيًا'):tr(L,'Coming down: vy grows, vx stays the same','هبوط: vy تزداد و vx ثابتة')},
 hud(x,V,C,S,P,L,hi){const A=ar(L),Bx=col2(V),B=pBalls(P),b=B[pMain(P)],q=pAt(b,S.t),T=tLand(b),tt=Math.max(0,Math.min(S.t,T));
  const P1=Bx[0],sm=P1.w<200;panel(x,P1,C,hi==='vel',A?'متجه السرعة':'Velocity parts',A);
  const vm=Math.max(.8,Math.hypot(b.vx,b.vy),Math.abs(b.vy-G*T)),s=Math.min(P1.w-(sm?30:70),P1.h-(sm?40:56))/vm,cx=P1.x+P1.w/2,cy=P1.y+P1.h/2+(sm?4:2),ox=cx-q.vx*s/2,oy=cy+q.vy*s/2;
  if(Math.abs(q.vx)>.01)arrow(x,ox,oy,ox+q.vx*s,oy,VXC(C),sm?2:2.5);
  if(Math.abs(q.vy)>.01)arrow(x,ox+q.vx*s,oy,ox+q.vx*s,oy-q.vy*s,VYC(C),sm?2:2.5);
  if(Math.abs(q.vx)>.01&&Math.abs(q.vy)>.01){x.setLineDash([4,3]);arrow(x,ox,oy,ox+q.vx*s,oy-q.vy*s,C.ink,1.5);x.setLineDash([])}
  x.fillStyle=PCOL[b.c];x.beginPath();x.arc(ox,oy,sm?4:5,0,6.3);x.fill();
  if(!sm){x.font='700 11px "IBM Plex Mono",monospace';if(Math.abs(q.vx)>.01){x.fillStyle=VXC(C);x.textAlign='center';x.fillText('vx '+qn(q.vx,2),ox+q.vx*s/2,oy+(q.vy>0?15:-7))}
   if(Math.abs(q.vy)>.01){x.fillStyle=VYC(C);x.textAlign='left';x.fillText('vy '+qn(q.vy,2),ox+q.vx*s+6,oy-q.vy*s/2+4)}}
  x.textAlign='center';x.font='600 '+(sm?9:11)+'px "IBM Plex Mono",monospace';x.fillStyle=C.muted;x.fillText(sm?'ay = −9.8':'ax = 0    ay = −9.8 m/s²',cx,P1.y+P1.h-6);x.textAlign='left';
  const P2=Bx[1],xr=[0,Math.max(.1,S.T*1.05)];
  if(P.mode===0){const pts=bb=>{const o=[];for(let i=0;i<=40;i++){const t=tt*i/40;o.push([t,pAt(bb,t).y])}return o};
   graphXY(x,P2,C,{title:A?'y (m) الارتفاع مع الزمن':'Height y vs time',short:'y (m)',arf:A,hi:hi==='graph',xr,yr:[0,Math.max(.1,P.h)*1.1],xlab:'t (s)',lines:[{c:PCOL[1],pts:pts(B[1])},{c:PCOL[0],dash:[6,4],pts:pts(B[0])}],note:A?'y نفسه للكرتين':'same y for both'})}
  else{const vf=b.vy-G*T,pv=[],ph=[];for(let i=0;i<=30;i++){const t=tt*i/30;pv.push([t,b.vy-G*t]);ph.push([t,b.vx])}
   graphXY(x,P2,C,{title:A?'vx و vy مع الزمن':'vx and vy vs time',short:'v (m/s)',arf:A,hi:hi==='graph',xr,yr:range([b.vy,vf,b.vx,0],true),xlab:'t (s)',guides:[{v:0,c:C.muted}],lines:[{c:VXC(C),pts:ph},{c:VYC(C),pts:pv}],note:A?'ميل vy = −9.8':'vy slope = −9.8'})}},
 draw2d(x,V,C,S,P,hi){const B=pBalls(P),w=pView(P),wide=V.w>=640,R=wide?V.w-Math.min(330,V.w*.36)-30:V.w-12,top=wide?40:V.h*.4,bot=V.h-30,x0=-.6,x1=w.xm+.3,yT=w.ym+.2,sc=Math.min((R-12)/(x1-x0),(bot-top)/yT),X=v=>12+(v-x0)*sc,Y=v=>bot-v*sc;
  x.fillStyle=alpha2(C.ink,.18);x.fillRect(0,bot,V.w,4);if(P.h>0){x.fillStyle=alpha2(C.ink,.25);x.fillRect(X(-.6),Y(P.h),X(0)-X(-.6),bot-Y(P.h))}
  B.forEach(b=>{const T=tLand(b),tt=Math.max(0,Math.min(S.t,T));x.fillStyle=PCOL[b.c];if(S.t>=0)for(let k=0;k*STROBE<=tt+1e-9;k++){const q=pAt(b,k*STROBE);x.globalAlpha=.35;x.beginPath();x.arc(X(q.x),Y(q.y)-4,4,0,6.3);x.fill()}
   x.globalAlpha=1;const q=pAt(b,S.t);x.beginPath();x.arc(X(q.x),Y(q.y)-5,6,0,6.3);x.fill()})},
 three:null};
const GPj={};
function dashLine(TH,col,n){const g=new TH.BufferGeometry();g.setAttribute('position',new TH.BufferAttribute(new Float32Array(n*3),3));const l=new TH.Line(g,new TH.LineBasicMaterial({color:col}));l.frustumCulled=false;return l}
function setLine(l,pts){const a=l.geometry.attributes.position;pts.forEach((p,i)=>a.setXYZ(i,p[0],p[1],p[2]));a.needsUpdate=true;l.geometry.setDrawRange(0,pts.length)}
function launcher(TH){const g=new TH.Group(),m=new TH.MeshStandardMaterial({color:0x4a5560,roughness:.5,metalness:.3}),tube=new TH.Mesh(new TH.CylinderGeometry(.055,.06,.32,20,1,true),m);tube.position.y=-.16;tube.material.side=TH.DoubleSide;g.add(tube);
 const ring=new TH.Mesh(new TH.TorusGeometry(.057,.012,8,20),m);ring.rotation.x=Math.PI/2;g.add(ring);return g}
PROJ.three={fov:m=>m==='zoom'?40:45,
 build(TH,sc,S,C){lights(TH,sc);const g=GPj;
  g.floor=new TH.Mesh(new TH.PlaneGeometry(14,8),new TH.MeshStandardMaterial({color:0xd9d2c3,roughness:.95}));g.floor.rotation.x=-Math.PI/2;g.floor.position.set(2.5,0,0);sc.add(g.floor);
  const tick=new TH.InstancedMesh(new TH.BoxGeometry(.006,.003,.05),new TH.MeshBasicMaterial({color:0x4a4036}),61),m4=new TH.Matrix4();for(let i=0;i<=60;i++){m4.makeScale(1,1,i%5?1:2);m4.setPosition(i*.1,.002,.45);tick.setMatrixAt(i,m4)}sc.add(tick);
  const tape=new TH.Mesh(new TH.PlaneGeometry(6.05,.1),new TH.MeshBasicMaterial({color:0xf3e3a8}));tape.rotation.x=-Math.PI/2;tape.position.set(3,.001,.45);sc.add(tape);
  for(let i=1;i<=12;i++){const s=label3(TH,(i/2).toFixed(1)+' m','#13232b',.09);s.position.set(i/2,.05,.58);sc.add(s)}
  g.cnt=new TH.Group();g.cBody=new TH.Mesh(new TH.BoxGeometry(1.2,1,.7),new TH.MeshStandardMaterial({color:0x8a6a4a,roughness:.8}));g.cTop=new TH.Mesh(new TH.BoxGeometry(1.24,.04,.74),new TH.MeshStandardMaterial({color:0xeeeae2,roughness:.4}));g.cnt.add(g.cBody,g.cTop);sc.add(g.cnt);
  {const cnt=g.cnt,oldB=g.cBody,oldT=g.cTop;ModelKit.mount(TH,'kitchen-counter',()=>g.cnt===cnt&&!!cnt.parent,parts=>{const cab=new TH.Group();['carcass','plinth','doors','panels','handles'].forEach(n=>parts[n]&&cab.add(parts[n]));cab.scale.copy(oldB.scale);cab.position.copy(oldB.position);cab.visible=oldB.visible;parts.top.position.copy(oldT.position);cnt.remove(oldB,oldT);cnt.add(cab,parts.top);g.cBody=cab;g.cTop=parts.top})}
  g.hLab=label3(TH,'1.05 m','#13232b',.11);sc.add(g.hLab);g.hLine=dashLine(TH,0x13232b,2);sc.add(g.hLine);
  g.lch=[0,1,2].map(()=>{const l=launcher(TH);sc.add(l);return l});
  g.balls=[0,1,2].map(()=>{const b=new TH.Mesh(new TH.SphereGeometry(PR,22,16),new TH.MeshStandardMaterial({color:0xffffff,roughness:.45}));sc.add(b);return b});
  g.plate=new TH.Mesh(new TH.CylinderGeometry(.11,.08,.022,32),new TH.MeshStandardMaterial({color:0xfafafa,roughness:.3}));const rim=new TH.Mesh(new TH.TorusGeometry(.105,.006,6,32),new TH.MeshStandardMaterial({color:0x2f6fd0}));rim.rotation.x=Math.PI/2;rim.position.y=.011;g.plate.add(rim);sc.add(g.plate);
  g.st=[0,1,2].map(()=>{const m=new TH.InstancedMesh(new TH.SphereGeometry(PR*.75,12,8),new TH.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.38,depthWrite:false}),80);m.count=0;m.frustumCulled=false;sc.add(m);return m});
  g.tr=[0,1,2].map(()=>{const l=dashLine(TH,0xffffff,81);l.material.transparent=true;l.material.opacity=.55;sc.add(l);return l});
  const A3=c=>{const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,c,.06,.04);a.visible=false;sc.add(a);return a};
  g.ax=[0,1,2].map(()=>A3(0x2f6fd0));g.ay=[0,1,2].map(()=>A3(0xd9534f));g.av=A3(0x13232b);
  g.rings=[0,1,2].map(()=>{const r=new TH.Mesh(new TH.RingGeometry(.035,.055,24),new TH.MeshBasicMaterial({color:0xffffff,side:TH.DoubleSide}));r.rotation.x=-Math.PI/2;r.visible=false;sc.add(r);return r});
  g.lands=[0,1,2].map(()=>{const s=label3(TH,'0 m','#13232b',.1);s.visible=false;sc.add(s);return s});g.top=label3(TH,'0 m','#13232b',.1);g.top.visible=false;sc.add(g.top);g.topLine=dashLine(TH,0x13232b,2);sc.add(g.topLine)},
 update(TH,S,P,C,hi,cm,simple){const g=GPj,B=pBalls(P),mi=pMain(P),h=P.h,ink=C.dark?'#e8eef0':'#13232b',plate=isPlate(P);g.floor.material.color.set(C.dark?'#57524a':'#bdb4a0');
  g.cnt.visible=h>.01;if(h>.01){g.cBody.scale.y=Math.max(.01,h-.04);g.cBody.position.set(-.6,(h-.04)/2,0);g.cTop.position.set(-.6,h-.02,0)}
  g.hLab.visible=g.hLine.visible=h>.01;relabel(g.hLab,qn(h,2)+' m',ink);g.hLab.position.set(-.16,h/2,.42);setLine(g.hLine,[[-.03,0,.38],[-.03,h,.38]]);
  for(let i=0;i<3;i++){const b=B[i],ball=g.balls[i],st=g.st[i],tr=g.tr[i],ring=g.rings[i],lab=g.lands[i],lc=g.lch[i];
   if(!b){[ball,st,tr,ring,lab,lc,g.ax[i],g.ay[i]].forEach(o=>o.visible=false);continue}
   const col=PCOL[b.c],T=tLand(b),tt=Math.max(0,Math.min(S.t,T)),q=pAt(b,S.t),usePlate=plate&&i===0,obj=usePlate?g.plate:ball,yo=usePlate?.011:PR;
   ball.visible=!usePlate;ball.material.color.set(col);ball.material.emissive&&ball.material.emissive.setHex(hi==='ball'?0x332200:0);
   obj.position.set(q.x,q.y+yo,b.z);st.visible=tr.visible=true;st.material.color.set(col);tr.material.color.set(col);
   lc.visible=!plate&&P.mode!==0;if(lc.visible){lc.position.set(0,h+PR,b.z);lc.rotation.set(0,0,rad((b.ang||0)-90))}
   const run=cm==='ride'?B[mi].vx:0,tm=Math.max(0,Math.min(S.t,tLand(B[mi]))),sx=tk=>run*(tm-tk);
   const m4=new TH.Matrix4();let n=0;if(S.t>=0)for(let k=0;k*STROBE<=tt+1e-9&&n<80;k++,n++){const p=pAt(b,k*STROBE);m4.makeTranslation(p.x+sx(k*STROBE),p.y+yo,b.z);st.setMatrixAt(n,m4)}st.count=n;st.instanceMatrix.needsUpdate=true;
   const pts=[],segments=simple?24:60;
   if(S.t>=0)for(let k=0;k<=segments;k++){const time=tt*k/segments,p=pAt(b,time);pts.push([p.x+sx(time),p.y+yo,b.z])}
   setLine(tr,pts.length?pts:[[0,-1,0]]);
   ring.visible=lab.visible=q.land;if(q.land){ring.position.set(b.vx*T,.003,b.z);ring.material.color.set(col);lab.visible=b.vx>0;relabel(lab,qn(b.vx*T,2)+' m',ink);lab.position.set(b.vx*T,.13+(P.mode===2?(i===1?.1:0):0),b.z+(P.mode===2?(i-1)*.12:.1))}
   const k=.12,show=S.t>=0&&(P.mode===0||i===mi);
   if(show&&Math.abs(q.vx)>.01)setArrow(TH,g.ax[i],q.x,q.y+yo,b.z,1,0,Math.abs(q.vx)*k);else g.ax[i].visible=false;
   if(show&&Math.abs(q.vy)>.01)setArrow(TH,g.ay[i],q.x+q.vx*k,q.y+yo,b.z,0,Math.sign(q.vy),Math.abs(q.vy)*k);else g.ay[i].visible=false;
   g.ax[i].setColor(new TH.Color(VXC(C)));g.ay[i].setColor(new TH.Color(VYC(C)))}
  const b=B[mi],q=pAt(b,S.t),yo=plate?.011:PR;if(S.t>=0&&Math.abs(q.vx)>.01&&Math.abs(q.vy)>.01)setArrow(TH,g.av,q.x,q.y+yo,b.z,q.vx,q.vy,Math.hypot(q.vx,q.vy)*.12);else g.av.visible=false;g.av.setColor(new TH.Color(ink));
  const ta=b.vy>0?b.vy/G:null,showTop=ta!=null&&S.t>=ta-1e-6&&P.mode===1;g.top.visible=g.topLine.visible=showTop;
  if(showTop){const ym=b.h+b.vy*b.vy/2/G;relabel(g.top,qn(ym-b.h,2)+' m',ink);g.top.position.set(b.vx*ta,ym+PR+.13,b.z);setLine(g.topLine,[[b.vx*ta,b.h,b.z-.02],[b.vx*ta,ym,b.z-.02]])}},
 observer(S,P){const w=pView(P),cx=(w.xm-.7)/2,span=Math.max(w.xm+1,w.ym*1.9);return clear({pos:[cx,w.ym*.55+.15,span*.95+.6],look:[cx,w.ym*.42,0]})},
 zoom(S,P){const b=pBalls(P)[pMain(P)],q=pAt(b,S.t);return clear({pos:[q.x+.35,q.y+.35,1.55],look:[q.x,q.y+.05,0]})},
 ride(S,P){const w=pView(P),b=pBalls(P)[pMain(P)],X=b.vx*Math.max(0,Math.min(S.t,tLand(b)));return clear({pos:[X,w.ym*.5+.15,w.ym*1.5+1.1],look:[X,w.ym*.42,0]})}};
const PROJ_SPEC={id:'launch',lang:'en',cam:'observer',title:{en:'Projectiles',ar:'المقذوفات'},
 ui:{en:{ride:'Run alongside'},ar:{ride:'اركض بجانبها'}},
 alt:{en:'Balls and a plate leave a kitchen counter or a launcher and fly in curved paths, with strobe dots every 0.05 s and velocity arrows.',ar:'كرات وطبق تغادر سطح مطبخ أو قاذفًا وتتحرك في مسارات منحنية، مع نقاط كل 0.05 s وأسهم للسرعة.'},
 params:[{id:'v',hero:true,label:{en:'Launch speed',ar:'سرعة الإطلاق'},min:0,max:6,step:.01,value:1.5,fmt:v=>(+v).toFixed(2)+' m/s'},
  {id:'ang',label:{en:'Launch angle',ar:'زاوية الإطلاق'},min:0,max:90,step:1,value:0,fmt:v=>v+'°'},
  {id:'h',label:{en:'Launch height',ar:'ارتفاع الإطلاق'},min:0,max:1.5,step:.01,value:1.05,fmt:v=>(+v).toFixed(2)+' m'},
  {id:'mode',label:{en:'What to launch',ar:'ماذا نطلق'},min:0,max:2,step:1,value:0,fmt:(v,L)=>[[ 'drop one, throw one','اترك واحدة وارمِ الأخرى'],['one launch','إطلاق واحد'],['three angles','ثلاث زوايا']][v][L==='ar'?1:0]},
  {id:'obj',label:{en:'Object',ar:'الجسم'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'طبق':'plate'):(L==='ar'?'كرة':'ball')},
  {id:'slow',label:{en:'Speed of time',ar:'سرعة الزمن'},min:.1,max:1,step:.05,value:.25,fmt:(v,L)=>v>=1?(L==='ar'?'حقيقي':'real'):'× '+(+v).toFixed(2)}],
 elements:[{id:'ball',label:{en:'Projectile',ar:'المقذوف'},note:{en:'After it leaves, only gravity acts on it (no air resistance here).',ar:'بعد أن يغادر لا تؤثر فيه إلا الجاذبية (نهمل مقاومة الهواء هنا).'}},
  {id:'strobe',label:{en:'Strobe dots',ar:'نقاط الوميض'},note:{en:'Where the object was every 0.05 s. Equal steps across, growing steps down.',ar:'موضع الجسم كل 0.05 s. خطوات أفقية متساوية، وخطوات رأسية تكبر.'}},
  {id:'vel',label:{en:'Velocity parts',ar:'مركّبتا السرعة'},note:{en:'vx (blue) never changes. vy (red) changes by 9.8 m/s every second.',ar:'vx (أزرق) لا تتغير. vy (أحمر) تتغير بمقدار 9.8 m/s كل ثانية.'}},
  {id:'graph',label:{en:'Graph',ar:'المنحنى'},note:{en:'Height against time, or vx and vy against time.',ar:'الارتفاع مع الزمن، أو vx و vy مع الزمن.'}}],
 beats:[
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
   caption:{en:'Three balls, all at 4.5 m/s, launched at 30°, 45° and 60°. The 45° ball goes farthest: 2.07 m. The 30° and 60° balls land at the same place, 1.79 m (no air resistance, landing at the launch height).',ar:'ثلاث كرات بسرعة 4.5 m/s تُطلق بزوايا 30° و 45° و 60°. كرة 45° تصل أبعد: 2.07 m. كرتا 30° و 60° تهبطان في المكان نفسه، 1.79 m (دون مقاومة هواء، وتهبط عند ارتفاع الإطلاق).'}}],
 module:PROJ};

/* ======================= CIRCULAR MOTION ======================= */
/* Book: Example 3 stopper 13 g, 0.93 m, 1.18 s. OWN NUMBERS: the circle is 2.0 m above the floor (for the cut-string flight). */
const CH=2.0;
function cK(P){const v=2*Math.PI*P.r/P.T,a=v*v/P.r;return {v,a,m:P.m/1000,F:P.m/1000*a,w:2*Math.PI/P.T}}
function cState(P){return {t:0,cutT:P.cut?1.75*P.T:null,stop:P.cut?1.75*P.T+Math.sqrt(2*CH/G)+.6:3*P.T,done:false}}
function cPos(S,P){const K=cK(P),tc=S.cutT;if(tc==null||S.t<tc){const ph=K.w*S.t;return {x:P.r*Math.cos(ph),y:CH,z:-P.r*Math.sin(ph),vx:-K.v*Math.sin(ph),vy:0,vz:-K.v*Math.cos(ph),free:false}}
 const uL=Math.sqrt(2*CH/G),u=Math.min(S.t-tc,uL);return {x:K.v*u,y:CH-G/2*u*u,z:P.r,vx:K.v,vy:-G*u,vz:0,free:true,landed:S.t-tc>=uL,d:K.v*u}}
const acF=a=>a>=10?a.toFixed(0):a.toFixed(1), fF=F=>F.toFixed(2)+' N';
const CIRC={
 init(P){return cState(P)},
 onParam(id,v,S,P){if(id==='slow')return;Object.assign(S,cState(P))},
 step(dt,P,S,snd){if(S.done)return;const was=S.t;S.t=Math.min(S.stop,S.t+dt*P.slow);
  if(snd){if(S.cutT!=null&&was<S.cutT&&S.t>=S.cutT)snd.blip(1400,.03,.03);const tl=S.cutT!=null?S.cutT+Math.sqrt(2*CH/G):null;if(tl&&was<tl&&S.t>=tl)snd.blip(260,.08,.05);
   if(S.cutT==null&&Math.floor(S.t/P.T)>Math.floor(was/P.T))snd.blip(880,.02,.015)}
  if(S.t>=S.stop)S.done=true},
 readout(S,P,L){const A=ar(L),K=cK(P),q=cPos(S,P);const rows=[[A?'نصف القطر r':'Radius r',qn(P.r,2)+' m'],[A?'الزمن الدوري T':'Period T',qn(P.T,2)+' s'],[A?'الكتلة m':'Mass m',P.m+' g'],
   [A?'السرعة v = 2πr ÷ T':'Speed v = 2πr ÷ T',qn(K.v,2)+' m/s'],[A?'التسارع المركزي ac':'Centripetal acc. ac',acF(K.a)+' m/s²'],[A?'شد الخيط Fc = m·ac':'String pull Fc = m·ac',q.free?'0 N':fF(K.F)]];
  rows.push(q.free?[A?'المسافة بعد الإفلات':'Distance after release',qn(q.d,2)+' m']:[A?'عدد الدورات':'Turns',(S.t/P.T).toFixed(1)]);return rows},
 badge(S,P,L){const q=cPos(S,P);if(q.landed)return tr(L,'Landed ','هبطت على بعد ')+qn(q.d,2)+tr(L,' m from where it was let go',' m من نقطة الإفلات');
  if(q.free)return tr(L,'No inward force: straight along the tangent, falling','لا قوة نحو المركز: تتحرك في خط مستقيم على المماس وتسقط');
  if(S.done)return tr(L,'Same speed all the time, but the direction keeps changing','السرعة ثابتة المقدار، لكن الاتجاه يتغير باستمرار');
  return tr(L,'v along the tangent, a toward the centre','v على المماس، و a نحو المركز')},
 hud(x,V,C,S,P,L,hi){const A=ar(L),Bx=col2(V),K=cK(P),q=cPos(S,P),P1=Bx[0],sm=P1.w<200;panel(x,P1,C,hi==='top',A?'من الأعلى':'From above',A);
  const cx=P1.x+P1.w*.4,cy=P1.y+P1.h/2+(sm?2:0),Rr=Math.min(P1.w*.27,(P1.h-(sm?30:40))/2)*.92,k=Rr/P.r,X=v=>cx+v*k,Y=v=>cy+v*k;
  x.strokeStyle=alpha2(C.ink,.35);x.setLineDash([4,4]);x.lineWidth=1.2;x.beginPath();x.arc(cx,cy,Rr,0,6.3);x.stroke();x.setLineDash([]);
  x.fillStyle=C.ink;x.beginPath();x.arc(cx,cy,3,0,6.3);x.fill();
  if(q.free){const x0=X(0),y0=Y(P.r);x.strokeStyle=alpha2(C.hot||'#D9534F',.6);x.setLineDash([5,4]);x.beginPath();x.moveTo(x0,y0);x.lineTo(P1.x+P1.w-6,y0);x.stroke();x.setLineDash([]);
   const sx=Math.min(P1.x+P1.w-10,X(q.x));x.fillStyle='#C0392B';x.beginPath();x.arc(sx,y0,sm?4:5,0,6.3);x.fill();arrow(x,sx,y0,Math.min(P1.x+P1.w-4,sx+Rr*.5),y0,VXC(C),sm?2:2.5)}
  else{const sx=X(q.x),sy=Y(q.z),vl=Rr*.42*Math.min(2.2,K.v/4.95),al=Rr*.38*Math.min(2.3,K.a/26.37),n=Math.hypot(q.vx,q.vz)||1;
   x.strokeStyle=C.muted;x.lineWidth=1.5;x.beginPath();x.moveTo(cx,cy);x.lineTo(sx,sy);x.stroke();
   arrow(x,sx,sy,sx+q.vx/n*vl,sy+q.vz/n*vl,VXC(C),sm?2:2.5);const dx=cx-sx,dy=cy-sy,dd=Math.hypot(dx,dy)||1;arrow(x,sx,sy,sx+dx/dd*al,sy+dy/dd*al,VYC(C),sm?2:2.5);
   x.fillStyle='#C0392B';x.beginPath();x.arc(sx,sy,sm?4:5,0,6.3);x.fill();
   if(!sm){x.font='700 11px "IBM Plex Mono",monospace';x.fillStyle=VXC(C);x.fillText('v',sx+q.vx/n*vl+5,sy+q.vz/n*vl+4);x.fillStyle=VYC(C);x.fillText('ac, Fc',sx+dx/dd*al+5,sy+dy/dd*al-4)}}
  const P2=Bx[1],s2=P2.w<200;panel(x,P2,C,hi==='num',A?'الحسابات':'The numbers',A);x.font='600 '+(s2?10:12)+'px "IBM Plex Mono",monospace';x.fillStyle=C.ink;x.textAlign='left';
  const rr=qn(P.r,2),TT=qn(P.T,2),lines=s2?['v '+qn(K.v,2)+' m/s','ac '+acF(K.a)+' m/s²','Fc '+(q.free?'0 N':fF(K.F))]:
   ['v = 2πr ÷ T = 2π × '+rr+' ÷ '+TT,'  = '+qn(K.v,2)+' m/s','ac = 4π²r ÷ T² = '+acF(K.a)+' m/s²',q.free?'Fc = 0 N → straight line':'Fc = m·ac = '+(K.m).toFixed(3)+' × '+acF(K.a)+' = '+fF(K.F)];
  const lh=(P2.h-22)/(lines.length+.4);x.direction='ltr';lines.forEach((t,i)=>{if(i===3&&q.free)x.fillStyle=C.hot||'#D9534F';x.fillText(t,P2.x+10,P2.y+22+lh*(i+.75))});x.direction='inherit'},
 draw2d(x,V,C,S,P,hi){const q=cPos(S,P),wide=V.w>=640,R=wide?V.w-Math.min(330,V.w*.36)-30:V.w-12,cx=R*.4,cy=wide?V.h/2:V.h*.68,Rr=Math.min(R*.25,V.h*.25),k=Rr/P.r;
  x.strokeStyle=alpha2(C.ink,.35);x.setLineDash([4,4]);x.beginPath();x.arc(cx,cy,Rr,0,6.3);x.stroke();x.setLineDash([]);x.fillStyle='#C0392B';x.beginPath();x.arc(cx+q.x*k,cy+q.z*k,7,0,6.3);x.fill();
  if(!q.free){x.strokeStyle=C.muted;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+q.x*k,cy+q.z*k);x.stroke()}},
 three:null};
const GC={};
CIRC.three={fov:m=>m==='ride'?66:46,
 build(TH,sc,S,C){lights(TH,sc);const g=GC;g.rr=null;
  g.floor=new TH.Mesh(new TH.PlaneGeometry(16,16),new TH.MeshStandardMaterial({color:0xcfc9bb,roughness:.95}));g.floor.rotation.x=-Math.PI/2;g.floor.position.set(1,0,0);sc.add(g.floor);
  const grid=new TH.GridHelper(16,32,0x7d7666,0x958e7e);grid.position.set(1,.002,0);grid.material.transparent=true;grid.material.opacity=.35;sc.add(grid);g.grid=grid;
  g.pp=person(TH,0xf4f4f4,true);g.pp.rotation.y=-Math.PI/2;g.pp.children[4].visible=false;sc.add(g.pp);
  const sk=new TH.MeshStandardMaterial({color:0xf4f4f4,roughness:.6}),ua=new TH.Mesh(new TH.BoxGeometry(.1,.56,.1),sk),a0=new TH.Vector3(.27,1.4,0),a1=new TH.Vector3(.03,1.86,0),d=new TH.Vector3().subVectors(a1,a0);
  ua.position.copy(a0).addScaledVector(d,.5);ua.quaternion.setFromUnitVectors(new TH.Vector3(0,1,0),d.clone().normalize());sc.add(ua);
  const hand=new TH.Mesh(new TH.SphereGeometry(.055,12,10),new TH.MeshStandardMaterial({color:0xc69c6d}));hand.position.copy(a1);sc.add(hand);
  const tube=new TH.Mesh(new TH.CylinderGeometry(.014,.014,.16,10),new TH.MeshStandardMaterial({color:0x8a949a,metalness:.4,roughness:.4}));tube.position.set(0,CH-.08,0);sc.add(tube);
  g.st=new TH.Mesh(new TH.CylinderGeometry(.04,.055,.07,18),new TH.MeshStandardMaterial({color:0xc0392b,roughness:.7}));sc.add(g.st);
  g.str=dashLine(TH,0x333333,2);sc.add(g.str);g.path=dashLine(TH,0x13232b,65);g.path.material.transparent=true;g.path.material.opacity=.4;sc.add(g.path);
  g.fly=dashLine(TH,0xd9534f,31);sc.add(g.fly);g.sh=new TH.Mesh(new TH.CircleGeometry(.06,20),new TH.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.22}));g.sh.rotation.x=-Math.PI/2;sc.add(g.sh);
  const A3=c=>{const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,c,.1,.07);sc.add(a);return a};g.av=A3(0x2f6fd0);g.aa=A3(0xd9534f);
  g.ring=new TH.Mesh(new TH.RingGeometry(.06,.09,24),new TH.MeshBasicMaterial({color:0xd9534f,side:TH.DoubleSide}));g.ring.rotation.x=-Math.PI/2;sc.add(g.ring);g.lab=label3(TH,'0 m','#13232b',.16);sc.add(g.lab);
  g.ctr=dashLine(TH,0x13232b,2);sc.add(g.ctr)},
 update(TH,S,P,C,hi,cm){const g=GC,K=cK(P),q=cPos(S,P),ink=C.dark?'#e8eef0':'#13232b';g.floor.material.color.set(C.dark?'#4a463f':'#b3ab99');
  if(g.rr!==P.r){g.rr=P.r;const pts=[];for(let i=0;i<=64;i++){const a=i/64*Math.PI*2;pts.push([P.r*Math.cos(a),CH,-P.r*Math.sin(a)])}setLine(g.path,pts)}
  g.st.position.set(q.x,q.y,q.z);g.st.material.emissive.setHex(hi==='stopper'?0x332200:0);g.sh.position.set(q.x,.004,q.z);
  g.str.visible=!q.free;if(!q.free)setLine(g.str,[[0,CH,0],[q.x,q.y,q.z]]);g.str.material.color.set(hi==='string'?(C.hot||'#D9534F'):(C.dark?'#cfd6da':'#333333'));
  g.fly.visible=S.cutT!=null;if(S.cutT!=null){const uL=Math.sqrt(2*CH/G),pts=[];for(let i=0;i<=30;i++){const u=uL*i/30;pts.push([K.v*u,CH-G/2*u*u,P.r])}setLine(g.fly,pts);g.fly.material.opacity=q.free?1:.35;g.fly.material.transparent=true}
  const vl=Math.min(1.4,.12*Math.hypot(q.vx,q.vy,q.vz));setArrow(TH,g.av,q.x,q.y,q.z,q.vx,q.vy,vl,q.vz);g.av.setColor(new TH.Color(VXC(C)));
  if(!q.free){const al=Math.min(.9*P.r,.02*K.a);setArrow(TH,g.aa,q.x,q.y,q.z,-q.x,0,al,-q.z)}else g.aa.visible=false;g.aa.setColor(new TH.Color(VYC(C)));
  g.ring.visible=g.lab.visible=!!q.landed;if(q.landed){g.ring.position.set(q.d,.004,P.r);relabel(g.lab,qn(q.d,2)+' m',ink);g.lab.position.set(q.d,.3,P.r)}
  g.ctr.visible=q.free;if(q.free)setLine(g.ctr,[[0,.005,P.r],[q.d,.005,P.r]])},
 observer(S,P){const f=S.cutT!=null;return clear({pos:[1.3+P.r+(f?.9:0),2.55+P.r*.25,3.0+P.r*1.2+(f?.6:0)],look:[f?1.1:0,1.45,f?.4:0]},.8)},
 zoom(S,P){const f=S.cutT!=null;return clear({pos:[f?1.3:0,CH+2.2+2.4*P.r+(f?1.4:0),.8+P.r*.4],look:[f?1.3:0,CH-.4,f?.35:0]},.8)},
 ride(S,P){const q=cPos(S,P);return {pos:[0,1.66,.12],look:[q.x,q.y,q.z]}}};
const CIRC_SPEC={id:'circle',lang:'en',cam:'observer',title:{en:'Circular motion',ar:'الحركة الدائرية'},
 ui:{en:{zoom:'From above',ride:'Your eyes'},ar:{zoom:'من الأعلى',ride:'بعينيك'}},
 alt:{en:'A student whirls a rubber stopper on a string in a horizontal circle above the head, with velocity and centripetal acceleration arrows.',ar:'طالب يدير سدادة مطاطية مربوطة بخيط في دائرة أفقية فوق رأسه، مع أسهم السرعة والتسارع المركزي.'},
 params:[{id:'T',hero:true,label:{en:'Period T (time for one turn)',ar:'الزمن الدوري T (زمن الدورة)'},min:.3,max:3,step:.01,value:1.18,fmt:v=>(+v).toFixed(2)+' s'},
  {id:'r',label:{en:'Radius r (string length)',ar:'نصف القطر r (طول الخيط)'},min:.3,max:2,step:.01,value:.93,fmt:v=>(+v).toFixed(2)+' m'},
  {id:'m',label:{en:'Stopper mass',ar:'كتلة السدادة'},min:5,max:50,step:1,value:13,fmt:v=>v+' g'},
  {id:'cut',label:{en:'Let go of the string',ar:'إفلات الخيط'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'بعد دورة واحدة':'after one turn'):(L==='ar'?'أبدًا':'never')},
  {id:'slow',label:{en:'Speed of time',ar:'سرعة الزمن'},min:.1,max:1,step:.05,value:1,fmt:(v,L)=>v>=1?(L==='ar'?'حقيقي':'real'):'× '+(+v).toFixed(2)}],
 elements:[{id:'stopper',label:{en:'Stopper',ar:'السدادة'},note:{en:'Moves at constant speed, but its direction changes all the time.',ar:'تتحرك بسرعة ثابتة المقدار، لكن اتجاهها يتغير باستمرار.'}},
  {id:'string',label:{en:'String',ar:'الخيط'},note:{en:'Pulls the stopper toward the centre: this is the centripetal force.',ar:'يسحب السدادة نحو المركز: هذه هي القوة المركزية.'}},
  {id:'top',label:{en:'From above',ar:'من الأعلى'},note:{en:'Blue: velocity, along the tangent. Red: acceleration and force, toward the centre.',ar:'الأزرق: السرعة على المماس. الأحمر: التسارع والقوة نحو المركز.'}},
  {id:'num',label:{en:'The numbers',ar:'الحسابات'},note:{en:'v = 2πr ÷ T, ac = v² ÷ r = 4π²r ÷ T², Fc = m·ac.',ar:'v = 2πr ÷ T و ac = v² ÷ r = 4π²r ÷ T² و Fc = m·ac.'}}],
 beats:[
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
   caption:{en:'The string is let go while the stopper moves to the right. With no inward force it does not fly outward along the radius: it goes straight along the tangent, and gravity pulls it down like a projectile. From 2.0 m up it lands 3.16 m away. There is no outward "centrifugal" force.',ar:'يُفلت الخيط بينما تتحرك السدادة إلى اليمين. لا توجد قوة نحو المركز، فلا تنطلق إلى الخارج على امتداد نصف القطر، بل تتحرك في خط مستقيم على المماس، وتسحبها الجاذبية إلى الأسفل مثل المقذوف. من ارتفاع 2.0 m تهبط على بعد 3.16 m. لا توجد قوة "طاردة مركزية" إلى الخارج.'}}],
 module:CIRC};

/* ======================= RELATIVE VELOCITY ======================= */
/* Book: bus 8 m/s with a 1 m/s walk; Example 4 marble 0.75 m/s north on a ferry going 4.0 m/s east.
   OWN NUMBERS: the river (40 m wide, current 3.0 m/s, boat 4.0 m/s), the bus walk of 10 m and the 6.0 m deck. */
const RLF=[{hx:5.5,hz:1.0,k:.45},{hx:6.5,hz:3.2,k:.8},{hx:0,hz:20,k:1.6}], RCOL={f:'#2F6FD0',u:'#1E8A55',g:'#E07B00'};
function rlK(P){const d=rad(P.udir),ux=P.u*Math.cos(d),un=P.u*Math.sin(d),gx=P.V+ux,gn=un;return {ux,un,gx,gn,g:Math.hypot(gx,gn),d}}
function rlDist(P){const F=RLF[P.frame],along=Math.abs(Math.cos(rad(P.udir)))>.5;if(P.frame===2)return along?P.u*10:40;return along?2*F.hx-1:2*F.hz-.4}
function rlState(P){return {t:0,T:P.u>.01?rlDist(P)/P.u:8,done:false}}
function rlL0(P){const D=rlDist(P),d=rad(P.udir);return [-Math.cos(d)*D/2,-Math.sin(d)*D/2]}
function rlObj(S,P){const K=rlK(P),l0=rlL0(P),t=Math.min(S.t,S.T),lx=l0[0]+K.ux*t,ln=l0[1]+K.un*t;return {fx:P.V*t,lx,ln,x:P.V*t+lx,n:ln,t}}
function dirTxt(x,n,L,fromN){const A=ar(L),w=A?{E:'الشرق',W:'الغرب',N:'الشمال',S:'الجنوب',e:'شرق',w:'غرب',n:'شمال',s:'جنوب'}:{E:'east',W:'west',N:'north',S:'south',e:'east',w:'west',n:'north',s:'south'};
 if(Math.hypot(x,n)<1e-6)return '';if(Math.abs(n)<1e-6)return x>0?w.E:w.W;if(Math.abs(x)<1e-6)return n>0?w.N:w.S;
 if(fromN){const a=Math.round(deg(Math.atan(Math.abs(x)/Math.abs(n))));return a+'° '+(x>0?w.e:w.w)+(A?' ':' of ')+(n>0?w.N:w.S)}
 const a=Math.round(deg(Math.atan(Math.abs(n)/Math.abs(x))));return a+'° '+(n>0?w.n:w.s)+(A?' ':' of ')+(x>0?w.E:w.W)}
const RLN={en:[['Bus relative to the road','You relative to the bus','You relative to the road'],['Ferry relative to the water','Marble relative to the ferry','Marble relative to the water'],['Water relative to the shore','Boat relative to the water','Boat relative to the shore']],
 ar:[['الحافلة بالنسبة إلى الطريق','أنت بالنسبة إلى الحافلة','أنت بالنسبة إلى الطريق'],['العبّارة بالنسبة إلى الماء','الكرة الزجاجية بالنسبة إلى العبّارة','الكرة الزجاجية بالنسبة إلى الماء'],['الماء بالنسبة إلى الشاطئ','القارب بالنسبة إلى الماء','القارب بالنسبة إلى الشاطئ']]};
const rnum=(v,P)=>P.frame===0&&Number.isInteger(+v.toFixed(6))?String(Math.round(v)):(Math.abs(v)<1&&v!==0?v.toFixed(2):v.toFixed(1));
const RELV={
 init(P){return rlState(P)},
 onParam(id,v,S,P){if(id==='slow')return;Object.assign(S,rlState(P))},
 step(dt,P,S,snd){if(S.done)return;S.t=Math.min(S.T+.3,S.t+dt*P.slow);if(S.t>=S.T+.3){S.done=true;if(snd)snd.blip(660,.04,.03)}},
 readout(S,P,L){const A=ar(L),K=rlK(P),N=RLN[A?'ar':'en'][P.frame],o=rlObj(S,P),fromN=P.frame===2&&Math.abs(K.gn)>1e-6;
  return [[N[0],rnum(P.V,P)+' m/s '+dirTxt(P.V,0,L)],[N[1],rnum(P.u,P)+' m/s '+dirTxt(K.ux,K.un,L)],[N[2],rnum(K.g,P)+' m/s'],[A?'الاتجاه':'Direction',dirTxt(K.gx,K.gn,L,fromN)||'–'],
   [A?'الزمن t':'Time t',o.t.toFixed(1)+' s'],[A?'المسافة بالنسبة إلى الأرض':'Distance over the ground',(K.g*o.t).toFixed(1)+' m']]},
 badge(S,P,L){const K=rlK(P),o=rlObj(S,P),T=S.T,D=rlDist(P);
  if(P.frame===0){if(S.t>=T&&P.u>.01)return tr(L,'You walked ','مشيت ')+D.toFixed(0)+tr(L,' m along the bus but moved ',' m داخل الحافلة لكنك تحركت ')+(K.g*T).toFixed(0)+tr(L,' m along the road',' m على الطريق');
   return tr(L,'Relative to the road: ','بالنسبة إلى الطريق: ')+rnum(P.V,P)+(K.ux<0?' − ':' + ')+rnum(Math.abs(K.ux),P)+' = '+rnum(K.g,P)+' m/s'}
  if(P.frame===1){if(S.t>=T&&P.u>.01)return tr(L,'It crossed ','عبرت ')+D.toFixed(1)+tr(L,' m of deck but moved ',' m من سطح العبّارة لكنها تحركت ')+(K.g*T).toFixed(1)+tr(L,' m over the water',' m فوق الماء');
   return tr(L,'On the deck: straight across. Over the water: a slanted path','على السطح: خط مستقيم. فوق الماء: مسار مائل')}
  if(S.t>=T&&P.u>.01)return tr(L,'Across in ','عبر في ')+T.toFixed(0)+tr(L,' s, carried ',' s، وجرفه التيار ')+(P.V*T).toFixed(0)+tr(L,' m downstream',' m مع التيار');
  return tr(L,'The boat points north, but the current carries it east','القارب يتجه شمالًا، لكن التيار يجرفه شرقًا')},
 hud(x,V,C,S,P,L,hi){const A=ar(L),Bx=col2(V),K=rlK(P),P1=Bx[0],sm=P1.w<200;panel(x,P1,C,hi==='vec',A?'اجمع السرعات (رأس بذيل)':'Add the velocities (tip to tail)',A);
  const a=[P.V,0],r=[K.gx,K.gn],pts=[[0,0],a,r],xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),mnx=Math.min(...xs),mxx=Math.max(...xs),mny=Math.min(...ys),mxy=Math.max(...ys);
  const two=Math.abs(K.un)>1e-6,W=P1.w-(sm?24:(two?120:60)),H=P1.h-(sm?40:58),s=Math.min(W/Math.max(.5,mxx-mnx),H/Math.max(.5,mxy-mny)),ox=P1.x+(sm?12:30)+(W-(mxx-mnx)*s)/2-mnx*s,oy=P1.y+(sm?24:30)+(H-(mxy-mny)*s)/2+mxy*s;
  const one=Math.abs(K.un)<1e-6,ob=one?-11:0,orr=one?12:0,SP=p=>[ox+p[0]*s,oy-p[1]*s],A0=SP([0,0]),A1=SP(a),R1=SP(r),w=sm?2:2.5;
  if(P.V>.01)arrow(x,A0[0],A0[1],A1[0],A1[1],RCOL.f,w);if(P.u>.01)arrow(x,A1[0],A1[1]+ob,R1[0],R1[1]+ob,RCOL.u,w);if(K.g>.01)arrow(x,A0[0],A0[1]+orr,R1[0],R1[1]+orr,RCOL.g,w+.5);
  if(!sm){const nm=A?[['الحافلة','أنت','المحصلة'],['العبّارة','الكرة','المحصلة'],['الماء','القارب','المحصلة']][P.frame]:[['bus','you','total'],['ferry','marble','total'],['water','boat','total']][P.frame];
   x.font='700 11px '+(A?'system-ui':'"IBM Plex Mono",monospace');x.textAlign='center';
   x.fillStyle=RCOL.f;x.fillText(nm[0]+' '+rnum(P.V,P),(A0[0]+A1[0])/2,A0[1]+(one?-16:14));
   if(P.u>.01){x.fillStyle=RCOL.u;if(one)x.fillText(nm[1]+' '+rnum(P.u,P),(A1[0]+R1[0])/2,(A1[1]+R1[1])/2+ob-6);else{x.textAlign='left';x.fillText(nm[1]+' '+rnum(P.u,P),Math.max(A1[0],R1[0])+6,(A1[1]+R1[1])/2+4);x.textAlign='center'}}
   if(K.g>.01){x.fillStyle=RCOL.g;x.fillText(nm[2]+' '+rnum(K.g,P),(A0[0]+R1[0])/2-(one?0:22),(A0[1]+R1[1])/2+orr+(one?16:-8))}x.textAlign='left'}
  const P2=Bx[1],s2=P2.w<200;panel(x,P2,C,hi==='num',A?'الحسابات':'The numbers',A);x.font='600 '+(s2?10:12)+'px "IBM Plex Mono",monospace';x.fillStyle=C.ink;x.textAlign='left';
  const fromN=P.frame===2&&!one,V0=rnum(P.V,P),U0=rnum(P.u,P),G0=rnum(K.g,P),dt=dirTxt(K.gx,K.gn,L,fromN);let lines;
  if(one)lines=[A?'v(المحصلة) = v(الإطار) + v(الجسم)':'v(total) = v(frame) + v(object)','  = '+V0+(K.ux<0?' − ':' + ')+rnum(Math.abs(K.ux),P)+' = '+G0+' m/s',dt];
  else{const ux=rnum(Math.abs(K.ux),P),un=rnum(Math.abs(K.un),P),gx=rnum(Math.abs(K.gx),P),gn=rnum(Math.abs(K.gn),P);
   lines=['v = √('+gx+'² + '+gn+'²) = '+G0+' m/s',(fromN?'θ = tan⁻¹('+gx+' ÷ '+gn+')':'θ = tan⁻¹('+gn+' ÷ '+gx+')')+' = '+dt.split(' ')[0],dt];
   if(P.frame===2&&Math.abs(K.ux)<1e-6)lines.push((A?'زمن العبور t = ':'time t = ')+'40 ÷ '+un+' = '+(40/Math.abs(K.un)).toFixed(0)+' s',(A?'الانجراف = ':'drift = ')+V0+' × '+(40/Math.abs(K.un)).toFixed(0)+' = '+(P.V*40/Math.abs(K.un)).toFixed(0)+' m')}
  if(s2)lines=lines.slice(0,2);const lh=(P2.h-22)/(lines.length+.4);lines.forEach((t,i)=>{x.fillStyle=i===2?(RCOL.g):C.ink;const rt=A&&/[\u0600-\u06ff]/.test(t)&&!/[=√]/.test(t);x.textAlign=rt?'right':'left';x.direction=rt?'rtl':'ltr';x.fillText(t,rt?P2.x+P2.w-10:P2.x+10,P2.y+22+lh*(i+.75))});x.textAlign='left';x.direction='inherit'},
 draw2d(x,V,C,S,P,hi){const o=rlObj(S,P),K=rlK(P),T=S.T,ex=K.gx*T,en=K.gn*T,l0=rlL0(P),wide=V.w>=640,R=wide?V.w-Math.min(330,V.w*.36)-30:V.w-12,top=wide?40:V.h*.42,bot=V.h-20;
  const xs=[l0[0],l0[0]+ex],ns=[l0[1],l0[1]+en],mnx=Math.min(...xs)-6,mxx=Math.max(...xs)+6,mnn=Math.min(...ns)-4,mxn=Math.max(...ns)+4,sc=Math.min((R-20)/(mxx-mnx),(bot-top)/(mxn-mnn)),X=v=>10+(v-mnx)*sc,Y=v=>bot-(v-mnn)*sc;
  x.strokeStyle=RCOL.g;x.lineWidth=2;x.beginPath();x.moveTo(X(l0[0]),Y(l0[1]));x.lineTo(X(o.x),Y(o.n));x.stroke();x.fillStyle=RCOL.u;x.beginPath();x.arc(X(o.x),Y(o.n),6,0,6.3);x.fill();
  x.strokeStyle=RCOL.f;x.strokeRect(X(o.fx-(RLF[P.frame].hx||3)),Y(RLF[P.frame].hz||2),(2*(RLF[P.frame].hx||3))*sc,(2*(RLF[P.frame].hz||2))*sc)},
 three:null};
const GRv={};
function rlBus(TH){const g=new TH.Group(),yel=new TH.MeshStandardMaterial({color:0xf2c230,roughness:.5}),dk=new TH.MeshStandardMaterial({color:0x22272b}),gl=new TH.MeshStandardMaterial({color:0x9fd3ef,transparent:true,opacity:.18,depthWrite:false,side:TH.DoubleSide});
 const fl=new TH.Mesh(new TH.BoxGeometry(12,.3,2.6),yel);fl.position.y=.85;g.add(fl);const rf=new TH.Mesh(new TH.BoxGeometry(12,.16,2.6),yel);rf.position.y=3.3;g.add(rf);
 [-6,-3,0,3,6].forEach(x=>[-1.25,1.25].forEach(z=>{const p=new TH.Mesh(new TH.BoxGeometry(.14,2.3,.1),yel);p.position.set(x*.98,2.1,z);g.add(p)}));
 [-1.3,1.3].forEach(z=>{const w=new TH.Mesh(new TH.PlaneGeometry(11.8,2.3),gl);w.position.set(0,2.1,z);g.add(w)});const fr=new TH.Mesh(new TH.PlaneGeometry(2.6,2.3),gl);fr.rotation.y=Math.PI/2;fr.position.set(5.95,2.1,0);g.add(fr);
 const sk=new TH.Mesh(new TH.BoxGeometry(12,.5,2.62),yel);sk.position.y=.5;g.add(sk);
 [-4,4].forEach(x=>[-1.2,1.2].forEach(z=>{const w=new TH.Mesh(new TH.CylinderGeometry(.48,.48,.32,20),dk);w.rotation.x=Math.PI/2;w.position.set(x,.48,z);g.add(w)}));return g}
function rlFerry(TH){const g=new TH.Group(),hull=new TH.Mesh(new TH.BoxGeometry(14,1.6,6.8),new TH.MeshStandardMaterial({color:0xf2f2f2,roughness:.6}));hull.position.y=.2;g.add(hull);
 const band=new TH.Mesh(new TH.BoxGeometry(14.04,.25,6.84),new TH.MeshStandardMaterial({color:0x1f5f8b}));band.position.y=-.35;g.add(band);
 const deck=new TH.Mesh(new TH.BoxGeometry(13.6,.06,6.6),new TH.MeshStandardMaterial({color:0x9a7b55,roughness:.8}));deck.position.y=1.03;g.add(deck);
 const rail=new TH.MeshStandardMaterial({color:0x5f6a72});[-3.3,3.3].forEach(z=>{const r=new TH.Mesh(new TH.BoxGeometry(13.6,.05,.05),rail);r.position.set(0,1.6,z);g.add(r)});
 const cab=new TH.Mesh(new TH.BoxGeometry(2.6,1.7,2.4),new TH.MeshStandardMaterial({color:0xdfe6ea}));cab.position.set(-5.2,1.9,0);g.add(cab);
 const lines=new TH.Mesh(new TH.PlaneGeometry(.06,6.4),new TH.MeshBasicMaterial({color:0xf5f0e0}));lines.rotation.x=-Math.PI/2;lines.position.set(1.5,1.065,0);g.add(lines);return g}
function rlBoat(TH){const g=new TH.Group(),h=new TH.Mesh(new TH.BoxGeometry(1.5,.55,3.4),new TH.MeshStandardMaterial({color:0xd35400,roughness:.6}));h.position.y=.2;g.add(h);
 const bow=new TH.Mesh(new TH.ConeGeometry(.75,1.1,4),new TH.MeshStandardMaterial({color:0xd35400}));bow.rotation.set(-Math.PI/2,Math.PI/4,0);bow.scale.set(1,1,.5);bow.position.set(0,.2,-2.2);g.add(bow);
 const seat=new TH.Mesh(new TH.BoxGeometry(1.4,.1,.4),new TH.MeshStandardMaterial({color:0x8a6a4a}));seat.position.set(0,.5,.4);g.add(seat);const p=person(TH,0xf4f4f4,true);p.scale.setScalar(.7);p.rotation.y=Math.PI/2;p.position.set(0,.35,.6);g.add(p);return g}
RELV.three={fov:m=>m==='zoom'?50:48,
 build(TH,sc,S,C){lights(TH,sc);const g=GRv,m4=new TH.Matrix4();
  g.sand=new TH.Mesh(new TH.PlaneGeometry(700,320),new TH.MeshStandardMaterial({color:0xd8c49a,roughness:1}));g.sand.rotation.x=-Math.PI/2;g.sand.position.set(150,-.03,0);sc.add(g.sand);
  g.road=new TH.Group();const rd=new TH.Mesh(new TH.PlaneGeometry(520,9),new TH.MeshStandardMaterial({color:0x3b3f44,roughness:.9}));rd.rotation.x=-Math.PI/2;rd.position.set(200,0,0);g.road.add(rd);
  const dash=new TH.InstancedMesh(new TH.PlaneGeometry(3,.18),new TH.MeshBasicMaterial({color:0xf2f2f2}),90);for(let i=0;i<90;i++){m4.makeRotationX(-Math.PI/2);m4.setPosition(-60+i*6,.01,-2.2);dash.setMatrixAt(i,m4)}g.road.add(dash);
  const pole=new TH.InstancedMesh(new TH.CylinderGeometry(.08,.08,3,8),new TH.MeshStandardMaterial({color:0x8a949a}),40);for(let i=0;i<40;i++){m4.makeTranslation(-50+i*10,1.5,-5.5);pole.setMatrixAt(i,m4)}g.road.add(pole);
  for(let v=0;v<=200;v+=20){const s=label3(TH,v+' m','#13232b',.9);s.position.set(v,3.6,-5.5);g.road.add(s)}sc.add(g.road);
  g.water=new TH.Mesh(new TH.PlaneGeometry(700,320),new TH.MeshStandardMaterial({color:0x3d7fb0,roughness:.35,metalness:.1}));g.water.rotation.x=-Math.PI/2;g.water.position.set(150,0,0);sc.add(g.water);
  g.buoys=new TH.Group();const by=new TH.InstancedMesh(new TH.CylinderGeometry(.3,.4,.8,10),new TH.MeshStandardMaterial({color:0xd9534f}),30);for(let i=0;i<30;i++){m4.makeTranslation(-40+i*10,.3,9);by.setMatrixAt(i,m4)}g.buoys.add(by);
  for(let v=0;v<=120;v+=10){const s=label3(TH,v+' m','#13232b',.8);s.position.set(v,1.4,9);g.buoys.add(s)}sc.add(g.buoys);
  g.river=new TH.Group();const bk=new TH.MeshStandardMaterial({color:0x7a9a55,roughness:1});[-1,1].forEach(sg=>{const b=new TH.Mesh(new TH.BoxGeometry(700,1,40),bk);b.position.set(150,0,sg*40);g.river.add(b)});
  for(let v=-20;v<=80;v+=10){const s=label3(TH,v+' m','#13232b',1.2);s.position.set(v,2.2,22);g.river.add(s);const p=new TH.Mesh(new TH.CylinderGeometry(.12,.12,1.6,8),new TH.MeshStandardMaterial({color:0x6b4f35}));p.position.set(v,1.2,21);g.river.add(p)}
  const tr=new TH.InstancedMesh(new TH.ConeGeometry(1.4,4,8),new TH.MeshStandardMaterial({color:0x3f6b35}),24);for(let i=0;i<24;i++){m4.makeTranslation(-30+i*8+(i%3)*2,2.5,-24-(i%4)*3);tr.setMatrixAt(i,m4)}g.river.add(tr);
  g.leaves=new TH.InstancedMesh(new TH.BoxGeometry(.7,.05,.35),new TH.MeshStandardMaterial({color:0x5c8a3a}),50);g.leaves.frustumCulled=false;g.river.add(g.leaves);sc.add(g.river);
  g.bus=rlBus(TH);sc.add(g.bus);g.walker=person(TH,0xf4f4f4,true);g.walker.scale.setScalar(.95);sc.add(g.walker);
  g.ferry=rlFerry(TH);sc.add(g.ferry);g.marble=new TH.Mesh(new TH.SphereGeometry(.2,20,14),new TH.MeshStandardMaterial({color:0x2f6fd0,roughness:.2,metalness:.2}));sc.add(g.marble);
  g.boat=rlBoat(TH);sc.add(g.boat);
  // Sculta vehicles: hide the plain solid meshes once each model loads; keep window planes, deck marking and the people.
  [['bus','school-bus'],['ferry','ferry'],['boat','rowing-boat']].forEach(([k,name])=>{const v=g[k];ModelKit.mount(TH,name,()=>g[k]===v&&!!v.parent,parts=>{v.children.forEach(c=>{if(c.isMesh&&!c.material.transparent&&!c.material.isMeshBasicMaterial)c.visible=false});Object.values(parts).forEach(p=>v.add(p))})});
  g.trW=dashLine(TH,0xe07b00,121);sc.add(g.trW);g.trL=dashLine(TH,0x1e8a55,2);sc.add(g.trL);
  const A3=c=>{const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,c,.6,.4);a.visible=false;sc.add(a);return a};g.aF=A3(0x2f6fd0);g.aU=A3(0x1e8a55);g.aR=A3(0xe07b00)},
 update(TH,S,P,C,hi,cm){const g=GRv,f=P.frame,K=rlK(P),o=rlObj(S,P),F=RLF[f],k=F.k;
  g.road.visible=g.bus.visible=g.walker.visible=f===0;g.water.visible=f>0;g.sand.visible=f!==1;g.buoys.visible=f===1;g.ferry.visible=g.marble.visible=f===1;g.river.visible=g.boat.visible=f===2;
  g.sand.material.color.set(C.dark?'#6d6250':'#c4a874');g.water.material.color.set(C.dark?'#24506f':'#3d7fb0');
  let oy=0;
  if(f===0){g.bus.position.set(o.fx,0,0);oy=1.0;g.walker.position.set(o.x,oy,-o.n);g.walker.rotation.y=Math.atan2(K.un,K.ux);g.walker.userData.cl.emissive.setHex(hi==='obj'?0x333300:0)}
  else if(f===1){g.ferry.position.set(o.fx,0,0);oy=1.26;g.marble.position.set(o.x,oy,-o.n);g.marble.rotation.set(-o.ln/.2,0,o.lx/.2)}
  else{oy=.2;g.boat.position.set(o.x,0,-o.n);g.boat.rotation.y=K.d-Math.PI/2;const m4=new TH.Matrix4();for(let i=0;i<50;i++){const x0=-40+((i*37)%130),z0=-17+((i*53)%34),xx=-40+(((x0+40)+P.V*o.t)%130);m4.makeTranslation(xx,.03,z0);g.leaves.setMatrixAt(i,m4)}g.leaves.instanceMatrix.needsUpdate=true}
  const l0=rlL0(P),pts=[];for(let i=0;i<=120;i++){const t=o.t*i/120;pts.push([P.V*t+l0[0]+K.ux*t,oy+.05,-(l0[1]+K.un*t)])}setLine(g.trW,pts);g.trW.material.color.set(RCOL.g);
  g.trL.visible=f!==2;if(f!==2)setLine(g.trL,[[o.fx+l0[0],oy+.03,-l0[1]],[o.x,oy+.03,-o.n]]);
  const top=f===0?oy+2.1:oy+.4,big=f===2?3:0;
  if(P.V>.01){if(f===0)setArrow(TH,g.aF,o.fx+2,3.9,0,1,0,P.V*k);else if(f===1)setArrow(TH,g.aF,o.fx+3,2.6,-2.6,1,0,P.V*k);else setArrow(TH,g.aF,o.x-P.V*k/2,.3,-o.n+5,1,0,P.V*k)}else g.aF.visible=false;
  if(P.u>.01)setArrow(TH,g.aU,o.x,top,-o.n,K.ux,0,P.u*k,-K.un);else g.aU.visible=false;
  if(K.g>.01)setArrow(TH,g.aR,o.x,top+(Math.abs(K.un)<1e-6?.45:.02)+big*.1,-o.n,K.gx,0,K.g*k,-K.gn);else g.aR.visible=false},
 observer(S,P){const K=rlK(P),T=S.T,l0=rlL0(P),o=rlObj(S,P),mx=l0[0]+K.gx*T/2,mn=l0[1]+K.gn*T/2,oy=[1.9,1.3,.4][P.frame];
  const pos=P.frame===0?[mx,3.4,14]:P.frame===1?[mx,9,22+Math.abs(K.gx*T)*.15]:[mx,18,48];return {pos,look:[o.x+(P.frame===0?2.5:P.frame===1?4:6),oy,-o.n]}},
 zoom(S,P){const K=rlK(P),T=S.T,l0=rlL0(P),mx=l0[0]+K.gx*T/2,mn=l0[1]+K.gn*T/2,ext=Math.max(Math.abs(K.gx*T),Math.abs(K.gn*T),P.frame===2?40:0)+(P.frame===0?18:16);return clear({pos:[mx,ext*1.05+6,-mn+ext*.08],look:[mx,0,-mn]},.75)},
 ride(S,P){const o=rlObj(S,P);return clear(P.frame===0?{pos:[o.fx-1.5,3.4,14],look:[o.fx-1,1.8,0]}:P.frame===1?{pos:[o.fx-1,8,15],look:[o.fx,1,0]}:{pos:[o.fx+3,24,40],look:[o.fx+3,0,0]},.8)}};
const REL_SPEC={id:'relative',lang:'en',cam:'observer',title:{en:'Relative velocity',ar:'السرعة النسبية'},
 ui:{en:{observer:'From the ground',zoom:'Map view',ride:'Ride along'},ar:{observer:'من الأرض',zoom:'خريطة من الأعلى',ride:'اركب معها'}},
 alt:{en:'A person walks inside a moving bus, a marble rolls across a moving ferry, and a boat crosses a flowing river, with velocity arrows added tip to tail.',ar:'شخص يمشي داخل حافلة متحركة، وكرة زجاجية تتدحرج على عبّارة متحركة، وقارب يعبر نهرًا جاريًا، مع جمع أسهم السرعة رأسًا بذيل.'},
 params:[{id:'u',hero:true,label:{en:'Speed inside the moving frame',ar:'السرعة داخل الإطار المتحرك'},min:0,max:5,step:.05,value:1,fmt:v=>(+v).toFixed(2)+' m/s'},
  {id:'udir',label:{en:'Direction inside the frame',ar:'الاتجاه داخل الإطار'},min:0,max:270,step:90,value:0,fmt:(v,L)=>({0:['forward (east)','إلى الأمام (شرق)'],90:['north','شمال'],180:['backward (west)','إلى الخلف (غرب)'],270:['south','جنوب']})[v][L==='ar'?1:0]},
  {id:'V',label:{en:'Speed of the frame',ar:'سرعة الإطار'},min:0,max:12,step:.1,value:8,fmt:v=>(+v).toFixed(1)+' m/s'},
  {id:'frame',label:{en:'Moving frame',ar:'الإطار المتحرك'},min:0,max:2,step:1,value:0,fmt:(v,L)=>[['bus on a road','حافلة على طريق'],['ferry on water','عبّارة على الماء'],['river current','تيار نهر']][v][L==='ar'?1:0]},
  {id:'slow',label:{en:'Speed of time',ar:'سرعة الزمن'},min:.25,max:2,step:.25,value:1,fmt:(v,L)=>v===1?(L==='ar'?'حقيقي':'real'):'× '+v}],
 elements:[{id:'frame',label:{en:'Moving frame',ar:'الإطار المتحرك'},note:{en:'The bus, the ferry or the water. Its velocity is measured from the ground.',ar:'الحافلة أو العبّارة أو الماء. تُقاس سرعته بالنسبة إلى الأرض.'}},
  {id:'obj',label:{en:'Object',ar:'الجسم'},note:{en:'You, the marble or the boat. Its velocity is measured from the moving frame.',ar:'أنت أو الكرة الزجاجية أو القارب. تُقاس سرعته بالنسبة إلى الإطار المتحرك.'}},
  {id:'vec',label:{en:'Tip to tail',ar:'رأس بذيل'},note:{en:'Blue + green = orange. Put the tail of the second arrow at the tip of the first.',ar:'الأزرق + الأخضر = البرتقالي. ضع ذيل السهم الثاني عند رأس الأول.'}},
  {id:'num',label:{en:'The numbers',ar:'الحسابات'},note:{en:'Same line: add or subtract. At right angles: Pythagoras and tan⁻¹.',ar:'على خط واحد: اجمع أو اطرح. متعامدان: فيثاغورس و tan⁻¹.'}}],
 beats:[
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
   caption:{en:'A boat heads north across a 40 m river at 4.0 m/s relative to the water. The current flows east at 3.0 m/s. Relative to the shore: √(3.0² + 4.0²) = 5.0 m/s at 37° east of north. It crosses in 40 ÷ 4.0 = 10 s and lands 3.0 × 10 = 30 m downstream.',ar:'يتجه قارب شمالًا عبر نهر عرضه 40 m بسرعة 4.0 m/s بالنسبة إلى الماء، والتيار يجري شرقًا بسرعة 3.0 m/s. بالنسبة إلى الشاطئ: √(3.0² + 4.0²) = 5.0 m/s بزاوية 37° شرق الشمال. يعبر في 40 ÷ 4.0 = 10 s ويصل إلى الضفة على بعد 3.0 × 10 = 30 m مع التيار.'}}],
 module:RELV};

/* ---------- challenge (book examples; first written by ChatGPT, checked and extended by Claude) ---------- */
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
 ()=>['A boat heads straight across a 40 m river at 4.0 m/s. The current is 3.0 m/s. How far downstream does it land?',['30 m','40 m','50 m','10 m'],0,'Crossing time = 40 ÷ 4.0 = 10 s. Drift = 3.0 m/s × 10 s = 30 m.']];

/* ---------- draw, start ---------- */
function drawAll(){if(!C.ink)readColors();
 [['launch','__prLaunch',PROJ_SPEC,'#p-launch'],['circle','__prCircle',CIRC_SPEC,'#p-circle'],['relative','__prRelative',REL_SPEC,'#p-relative']].forEach(([t,k,sp,el])=>{if(tab===t){if(!window[k])window[k]=SimKit.mount($(el),sp);window[k].setActive(true)}else if(window[k])window[k].setActive(false)})}
addEventListener('resize',drawAll);
readColors();nextQ();themeLabel();drawAll();
