/* =========================================================
   RAMP AND FRICTION (Inspire Physics G10, Module 5) — rebuilt by Claude in the style of the Forces lab.
   Book content, numbers and Challenge questions from ChatGPT's first version (PR #36), checked.
   Floor: static friction f = push (up to μs·FN), kinetic f = μk·FN. After the push stops, friction brings the box to rest.
   Ramp: slides when tan θ > μs; a = g(sin θ − μk cos θ); slides to the bottom (7.0 m of ramp).
   Vectors: tip to tail, law of cosines, components, the hike, three ropes.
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
function fbd(x,B,C,o){x.save();const sm=B.w<200;panel(x,B,C,o.hi,sm&&o.short?o.short:o.title,o.arf);
 const top=B.y+20,bot=B.y+B.h-(sm?14:22),cx=B.x+B.w/2,cy=(top+bot)/2,half=sm?7:11,Rh=B.w/2-half-(sm?24:52),Rv=(bot-top)/2-half-(sm?6:12);
 const mh=Math.max(0,...o.arrows.filter(a=>a.d==='r'||a.d==='l').map(a=>a.F)),mv=Math.max(0,...o.arrows.filter(a=>a.d==='u'||a.d==='d').map(a=>a.F)),s=Math.min(mh>0?Rh/mh:1e9,mv>0?Rv/mv:1e9);
 x.fillStyle=alpha2(C.accent||'#0A6A88',.25);x.strokeStyle=C.ink;x.lineWidth=1.5;x.beginPath();x.rect(cx-half,cy-half,half*2,half*2);x.fill();x.stroke();
 const by={};o.arrows.forEach(a=>{(by[a.d]=by[a.d]||[]).push(a)});x.font='700 '+(sm?9:11)+'px "IBM Plex Mono",monospace';x.textBaseline='middle';
 for(const d in by){const L=by[d];L.forEach((a,i)=>{if(a.F<=0)return;const off=(i-(L.length-1)/2)*(sm?9:14),len=Math.max(sm?6:9,a.F*s);let x0,y0,x1,y1;
  if(d==='r'){x0=cx+half;y0=cy+off;x1=x0+len;y1=y0}else if(d==='l'){x0=cx-half;y0=cy+off;x1=x0-len;y1=y0}else if(d==='u'){x0=cx+off;y0=cy-half;x1=x0;y1=y0-len}else{x0=cx+off;y0=cy+half;x1=x0;y1=y0+len}
  arrow(x,x0,y0,x1,y1,a.c,sm?2:2.5);if(sm)return;x.fillStyle=a.c;
  if(d==='r'){x.textAlign='left';x.fillText(a.lab,x1+4,y1)}else if(d==='l'){x.textAlign='right';x.fillText(a.lab,x1-4,y1)}else if(d==='u'){x.textAlign='left';x.fillText(a.lab,x1+6,y1+6)}else{x.textAlign='left';x.fillText(a.lab,x1+6,y1-6)}})}
 x.textBaseline='alphabetic';x.textAlign='center';x.font='700 '+(sm?9:12)+'px "IBM Plex Mono",monospace';x.fillStyle=C.hot||'#D9534F';x.fillText(o.net,cx,B.y+B.h-(sm?4:7));x.restore()}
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
 // A solid shaft stays visible from the back of the classroom.
 if(!A.userData.shaft){const tube=new TH.Mesh(new TH.CylinderGeometry(1,1,1,8),A.cone.material);A.add(tube);A.userData.shaft=tube}
 const shaft=A.userData.shaft,radius=Math.min(.031,L*.07);shaft.position.y=(L-head)/2;shaft.scale.set(radius,L-head,radius)
}
const FC=C=>({push:C.a||'#2F6FD0',fric:C.brass||'#B8913A',norm:C.ok||'#1E8A55',wt:C.hot||'#D9534F'});

/* ======================= FLOOR ======================= */
/* Table 2 (static / kinetic) from the book; the last two rows are OWN NUMBERS (see comments). */
const surfaceRows=[
 [{en:'Leather / oak',ar:'جلد على بلوط'},.61,.52,0x99754d],
 [{en:'Cast iron / cast iron',ar:'حديد زهر على حديد زهر'},1.1,.15,0x667780],
 [{en:'Glass / glass',ar:'زجاج على زجاج'},.94,.4,0x9fc6d1],
 [{en:'Nonstick / steel',ar:'طلاء مانع للالتصاق على فولاذ'},.04,.04,0xb7c0c6],
 /* OWN NUMBERS: μs for the Example 3–4 box (the book gives μk = 0.20 only) */
 [{en:'Example 3 floor',ar:'أرضية المثال 3'},.30,.20,0xb08a5a],
 /* OWN NUMBERS: μs for sandpaper; μk ≈ 0.51 is the slope of Table 1 */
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
 readout(S,P,L){const A=ar(L),R=surfaceRows[P.surf],N=P.m*G;return [[A?'الدفع':'Push',fN(S.F)],[A?'الاحتكاك':'Friction',fN(S.f)+(S.f?(S.stat?(A?' سكوني':' static'):(A?' حركي':' kinetic')):'')],[A?'القوة العمودية FN':'Normal force FN',fN(N)],
  [A?'حد السكون μs·FN':'Static limit μs·FN',fN(R[1]*N)],[A?'التسارع a':'Acceleration a',n1(S.a||0)+' m/s²'],[A?'السرعة v':'Speed v',qn(S.v,2)+' m/s'],[A?'المسافة':'Distance',n1(S.x)+' m']]},
 badge(S,P,L){const R=surfaceRows[P.surf],N=P.m*G;if(S.hit)return tr(L,'The box reached the end of the floor','وصل الصندوق إلى نهاية الأرضية');
  if(S.v===0&&S.F>0&&S.stat)return tr(L,'Static friction matches the push: ','الاحتكاك السكوني يساوي الدفع: ')+fN(S.F);
  if(S.done&&S.v===0&&S.x===0)return tr(L,'At rest · try a push','ساكن · جرّب الدفع');
  if(S.done&&S.v===0)return tr(L,'Friction brought it to rest after ','أوقفه الاحتكاك بعد ')+n1(S.x)+' m';
  if(S.F===0&&S.v>0)return tr(L,'No push: kinetic friction slows it','لا يوجد دفع: الاحتكاك الحركي يبطئه');
  if(S.v>0&&Math.abs(S.F-R[2]*N)<.6)return tr(L,'Push = friction: constant velocity','الدفع = الاحتكاك: سرعة ثابتة');return S.v>0?tr(L,'Sliding: kinetic friction','انزلاق: احتكاك حركي'):''},
 hud(x,V,C,S,P,L,hi){const A=ar(L),B=col2(V),c=FC(C),R=surfaceRows[P.surf],N=P.m*G,fric=S.f,dir=S.v>0||S.F>0?1:0;
  fbd(x,B[0],C,{title:A?'القوى على الصندوق':'Forces on the box',short:A?'القوى':'Forces',arf:A,hi:hi==='fbd',arrows:[{d:'r',F:S.F,c:c.push,lab:'F '+fN(S.F)},{d:'l',F:dir?fric:0,c:c.fric,lab:'Ff '+fN(fric)},{d:'u',F:N,c:c.norm,lab:'FN '+fN(N)},{d:'d',F:N,c:c.wt,lab:'Fg '+fN(N)}],
   net:'Fnet = '+(Math.abs(S.F-fric)<.01||(S.stat&&S.v===0)?'0':fN(Math.abs(S.F-fric))+(S.F>fric?' →':' ←'))});
  if(P.graph===1){const pts=[[0,0],[N*1.15,N*1.15*R[2]]];graphXY(x,B[1],C,{title:A?'Ff (N) الاحتكاك مقابل FN':'Friction vs normal force',short:'Ff–FN',arf:A,hi:hi==='graph',xr:[0,Math.max(8.5,N*1.2)],yr:[0,Math.max(4.6,N*1.2*R[2])],xlab:'FN (N)',
   lines:[{c:C.muted,dash:[5,4],nodot:true,pts:[[0,0],[Math.max(8.5,N*1.2),Math.max(8.5,N*1.2)*R[2]]]}],dots:[{x:.98,y:.53,c:C.a||'#2F6FD0'},{x:7.84,y:4.0,c:C.a||'#2F6FD0'},{x:N,y:S.v>0?R[2]*N:fric,c:C.hot||'#D9534F'}],note:'μk = slope ≈ '+R[2].toFixed(2)});return}
  if(P.graph===2){
   const xmax=Math.max(40,S.maxPush||0,S.F,R[1]*N)*1.12;
   graphXY(x,B[1],C,{title:tr(L,'Friction vs push','الاحتكاك مقابل الدفع'),short:'Ff / F',arf:A,xr:[0,xmax],yr:[0,Math.max(R[1]*N,fric,1)*1.18],xlab:tr(L,'Push (N)','الدفع (N)'),
    lines:[{c:c.fric,pts:S.hist.map(h=>[h[2],h[1]])}],dots:[{x:S.F,y:fric,c:c.push},...(S.slipT===null?[]:[{x:S.Fslip,y:R[2]*N,c:C.hot}])],note:S.slipT===null?'':tr(L,'First slip','بدء الانزلاق')+' '+fN(S.Fslip)});return
  }
  const tmax=Math.max(4,Math.ceil((S.hist.length?S.hist[S.hist.length-1][0]:0)+.5));
  graphXY(x,B[1],C,{title:A?'Ff (N) الاحتكاك مع الزمن':'Friction vs time',short:'Ff (N)',arf:A,hi:hi==='graph',xr:[0,tmax],yr:[0,Math.max(R[1]*N,S.F,1)*1.2],xlab:'t (s)',
   guides:[{v:R[1]*N,c:C.hot||'#D9534F',lab:'μs·FN'},{v:R[2]*N,c:C.brass||'#B8913A',lab:'μk·FN'}],lines:[{c:C.a||'#2F6FD0',dash:[3,3],nodot:true,pts:S.hist.map(h=>[h[0],h[2]])},{c:C.brass||'#B8913A',pts:S.hist.map(h=>[h[0],h[1]])}]})},
 draw2d(x,V,C,S,P,hi){const wide=V.w>=640,R=wide?V.w-Math.min(330,V.w*.36)-30:V.w-12,L0=12,y=wide?V.h*.6:V.h*.74,a=-1,b=Math.max(8,S.x+4),X=v=>L0+(v-a)/(b-a)*(R-L0);
  x.fillStyle=alpha2(C.ink,.12);x.fillRect(L0,y+14,R-L0,8);const bx=X(S.x);x.fillStyle=hi==='box'?C.brass:C.accent;x.fillRect(bx-16,y-18,32,32);
  if(S.F>0)arrow(x,bx-60,y-2,bx-18,y-2,C.a||'#2F6FD0');if(S.f>0&&(S.v>0||S.F>0))arrow(x,bx+4,y+12,bx-30,y+12,C.brass||'#B8913A')},
 three:null};
const GP={};
FLOOR.three={fov:m=>m==='ride'?60:42,
 build(TH,sc,S,C){lights(TH,sc);GP.floor=new TH.Mesh(new TH.PlaneGeometry(90,40),new TH.MeshStandardMaterial({color:0x99754d,roughness:.9}));GP.floor.rotation.x=-Math.PI/2;GP.floor.position.set(XF/2,-.01,0);sc.add(GP.floor);
  const lane=new TH.Mesh(new TH.PlaneGeometry(XF+4,1.5),new TH.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.18,roughness:1}));lane.rotation.x=-Math.PI/2;lane.position.set(XF/2,.002,0);sc.add(lane);
  const tick=new TH.InstancedMesh(new TH.BoxGeometry(.03,.012,.5),new TH.MeshBasicMaterial({color:0x5a4a38}),XF+3),m4=new TH.Matrix4();for(let v=-2;v<=XF;v++){m4.makeTranslation(v,.004,-.5);tick.setMatrixAt(v+2,m4)}sc.add(tick);
  for(let v=0;v<=XF;v+=5){const s=label3(TH,v+' m','#13232b',.38);s.position.set(v,.22,-1.15);sc.add(s)}
  const wall=new TH.Mesh(new TH.BoxGeometry(.3,1.2,3),new TH.MeshStandardMaterial({color:0x8a949a}));wall.position.set(XF+.95,.6,0);sc.add(wall);
  GP.box=new TH.Mesh(new TH.BoxGeometry(1,1,1),new TH.MeshStandardMaterial({color:0x0a6a88,roughness:.5}));sc.add(GP.box);mountBlock(TH,'lab-tote',GP.box,1,'body');GP.mass=label3(TH,'5 kg','#13232b',.42);sc.add(GP.mass);
  GP.pp=person(TH,0x2f6fd0);sc.add(GP.pp);
  const ar3=c=>{const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,c,.3,.2);sc.add(a);return a};GP.fa=ar3(0x2f6fd0);GP.ff=ar3(0xb8913a);GP.fn=ar3(0xd9534f)},
 update(TH,S,P,C,hi,cm){const R=surfaceRows[P.surf],s=.55+.3*Math.cbrt(P.m/25),x=S.x+s/2;GP.floor.material.color.setHex(R[3]);if(C.dark)GP.floor.material.color.multiplyScalar(.6);
  GP.box.scale.set(s,s,s);GP.box.position.set(x,s/2,0);GP.box.material.color.set(hi==='box'?(C.brass||'#B8913A'):'#0A6A88');relabel(GP.mass,(+P.m.toFixed(1))+' kg','#13232b');GP.mass.position.set(x,s+.35,0);
  const pushing=S.F>0;if(pushing||S.t===0||GP.relX==null)GP.relX=S.x;GP.pp.position.set((pushing?S.x:GP.relX)-.56-.05,0,0);GP.pp.visible=cm!=='ride';
  if(GP.pp.userData.cl.emissive)GP.pp.userData.cl.emissive.setHex(hi==='person'?0x333300:0);
  const ref=Math.max(30,R[1]*P.m*G),len=F=>Math.min(3,1.5*F/ref);if(S.F>0)setArrow(TH,GP.fa,S.x-len(S.F)-.05,s*.55,.0,1,0,len(S.F));else GP.fa.visible=false;
  if(S.f>0&&(S.v>0||S.F>0))setArrow(TH,GP.ff,x+s/2,.06,s/2+.1,-1,0,len(S.f));else GP.ff.visible=false;
  const fn=S.F-S.f;if(Math.abs(fn)>.05&&!(S.stat&&S.v===0)&&cm!=='ride')setArrow(TH,GP.fn,x,s+.85,0,Math.sign(fn),0,len(Math.abs(fn)));else GP.fn.visible=false},
 observer(S,P){return {pos:[S.x+1.6,3.4,7.6],look:[S.x+.9,.5,0]}},
 zoom(S,P){return {pos:[S.x-.9,2.0,4.8],look:[S.x+.2,.55,0]}},
 ride(S,P){return {pos:[S.x-2.6,1.6,.01],look:[S.x+8,.4,0]}}};
const FLOOR_SPEC={id:'floor',lang:'en',cam:'observer',title:{en:'Friction on a floor',ar:'الاحتكاك على سطح أفقي'},
 ui:{en:{ride:'Ride behind the box'},ar:{ride:'خلف الصندوق'}},
 alt:{en:'A person pushes a box across a floor, with a free-body diagram and a friction graph.',ar:'شخص يدفع صندوقًا على أرضية، مع مخطط الجسم الحر ومنحنى الاحتكاك.'},
 params:[{id:'push',hero:true,label:{en:'Push',ar:'الدفع'},min:0,max:150,step:1,value:15,unit:'N'},
  {id:'m',label:{en:'Box mass',ar:'كتلة الصندوق'},min:.5,max:50,step:.1,value:5,fmt:v=>(+v).toFixed(1)+' kg'},
  {id:'surf',label:{en:'Surfaces (μs / μk)',ar:'السطحان (μs / μk)'},min:0,max:5,step:1,value:0,fmt:(v,L)=>surfaceRows[v][0][L==='ar'?'ar':'en']+' '+surfaceRows[v][1]+' / '+surfaceRows[v][2]},
  {id:'ptime',label:{en:'Push time',ar:'مدة الدفع'},min:.5,max:8,step:.5,value:8,fmt:(v,L)=>v>=8?(L==='ar'?'طوال الوقت':'the whole time'):(+v).toFixed(1)+' s'},
  {id:'v0',label:{en:'Starting speed',ar:'السرعة الابتدائية'},min:0,max:4,step:.5,value:0,unit:'m/s'},
  {id:'graph',label:{en:'Graph',ar:'المنحنى'},min:0,max:2,step:1,value:2,fmt:(v,L)=>v===2?tr(L,'friction vs push','الاحتكاك مقابل الدفع'):v?(L==='ar'?'الاحتكاك مقابل FN':'friction vs FN'):(L==='ar'?'الاحتكاك مع الزمن':'friction vs time')}],
 elements:[{id:'box',label:{en:'Box',ar:'الصندوق'},note:{en:'The system. Its weight Fg = mg presses on the floor, so FN = mg on a level floor.',ar:'النظام. وزنه Fg = mg يضغط على الأرضية، لذلك FN = mg على سطح أفقي.'}},
  {id:'person',label:{en:'Push',ar:'الدفع'},note:{en:'The person pushes forward. Friction acts backward on the box.',ar:'الشخص يدفع إلى الأمام، والاحتكاك يؤثر في الصندوق إلى الخلف.'}},
  {id:'fbd',label:{en:'Free-body diagram',ar:'مخطط الجسم الحر'},note:{en:'Push, friction Ff, normal force FN and weight Fg. One scale for all arrows.',ar:'الدفع والاحتكاك Ff والقوة العمودية FN والوزن Fg بمقياس واحد لكل الأسهم.'}},
  {id:'graph',label:{en:'Friction graph',ar:'منحنى الاحتكاك'},note:{en:'Static friction rises with the push up to μs·FN. When the box slips, friction drops to μk·FN.',ar:'يزداد الاحتكاك السكوني مع الدفع حتى μs·FN. وعندما ينزلق الصندوق ينخفض إلى μk·FN.'}}],
 beats:[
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
 module:FLOOR};

/* ======================= RAMP ======================= */
/* OWN NUMBERS: μs / μk for the crate (leather on oak) and the tilt-trial box; μs = 0.30 for Ichiko (the book gives μk = 0.23). */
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
 readout(S,P,L){const A=ar(L),q=rF(S,P);return [[A?'زاوية المنحدر':'Ramp angle',n1(S.ang)+'°'],[A?'على امتداد المنحدر Fx':'Along ramp Fx','−'+fN(q.par)],[A?'عموديًا على المنحدر Fy':'Into ramp Fy','−'+fN(q.N)],[A?'القوة العمودية FN':'Normal force FN',fN(q.N)],
  [A?'الاحتكاك (للأعلى)':'Friction (uphill)',fN(q.f)],[A?'أول زاوية انزلاق مُلاحظة':'First observed slip',S.firstAngle==null?'—':n1(S.firstAngle)+'°'],[A?'السرعة':'Speed',qn(S.v,2)+' m/s'],[A?'الزمن':'Time',n1(S.slide?S.t-(S.t0||0):0)+' s']]},
 badge(S,P,L){const q=rF(S,P);if(S.bottom)return tr(L,'At the bottom after ','في الأسفل بعد ')+n1((S.tb||S.t)-(S.t0||0))+' s: v = '+n1(S.v)+' m/s';
  if(P.obj===2&&S.slide&&S.v1!=null)return tr(L,'At 1.0 s: v = ','عند 1.0 s: v = ')+n1(S.v1)+' m/s';
  if(S.firstAngle!=null&&P.obj===1)return tr(L,'First slip at ','بدأ الانزلاق عند ')+n1(S.firstAngle)+'°';
  if(S.slide)return tr(L,'Sliding downhill','ينزلق إلى أسفل المنحدر');
  if(q.par>q.lim+1e-9)return tr(L,'Ready to slide · press Play','جاهز للانزلاق · اضغط تشغيل');
  if(P.obj===1)return tr(L,'Raise the board until the box slips','ارفع اللوح حتى ينزلق الصندوق');
  return tr(L,'Static friction holds it: tan ','الاحتكاك السكوني يمسكه: tan ')+n1(S.ang)+'° = '+qn(Math.tan(rad(S.ang)))+' ≤ μs = '+qn(q.R[2])},
 hud(x,V,C,S,P,L,hi){const A=ar(L),B=col2(V),c=FC(C),q=rF(S,P);
  if(!P.split){fbd(x,B[0],C,{title:tr(L,'Weight','الوزن'),short:'Fg',arf:A,arrows:[{d:'d',F:q.W,c:c.wt,lab:'Fg'}],net:'Fg = '+fN(q.W)});return}
  const b=B[0];x.save();panel(x,b,C,hi==='comp',A?'مركبتا الوزن':'Weight components',A);const sm=b.w<200,cx=b.x+b.w*.5,cy=b.y+(sm?24:30),Lw=(b.h-(sm?40:62)),th=q.th;
  const ex=cx-Lw*Math.sin(th)*Math.cos(th),ey=cy+Lw*Math.sin(th)*Math.sin(th);
  x.strokeStyle=alpha2(C.ink,.35);x.lineWidth=1;x.setLineDash([4,4]);x.beginPath();x.moveTo(cx-Lw*.75*Math.cos(th),cy+Lw*.75*Math.sin(th));x.lineTo(cx+Lw*.6*Math.cos(th),cy-Lw*.6*Math.sin(th));x.stroke();x.setLineDash([]);
  arrow(x,cx,cy,cx,cy+Lw,c.wt);x.setLineDash([4,3]);arrow(x,cx,cy,ex,ey,C.a||'#2F6FD0');arrow(x,ex,ey,cx,cy+Lw,'#8E5BD0');x.setLineDash([]);
  if(!sm){x.font='700 11px "IBM Plex Mono",monospace';x.fillStyle=c.wt;x.fillText('Fg '+fN(q.W),cx+6,cy+Lw-4);x.fillStyle=C.a||'#2F6FD0';x.textAlign='right';x.fillText('Fx = −Fg sin θ',ex-6,ey);x.fillStyle='#8E5BD0';x.textAlign='left';x.fillText('Fy = −Fg cos θ',(ex+cx)/2+8,(ey+cy+Lw)/2+12);
   x.fillStyle=C.ink;x.textAlign='center';x.fillText('θ = '+n1(S.ang)+'°   Fx = −'+fN(q.par)+'   Fy = −'+fN(q.N),b.x+b.w/2,b.y+b.h-8)}x.restore();
  fbd(x,B[1],C,{title:A?'القوى على محاور مائلة':'Forces in tilted axes',short:A?'محاور مائلة':'Tilted',arf:A,hi:hi==='fbd',arrows:[{d:'l',F:q.par,c:C.a||'#2F6FD0',lab:'Fx'},{d:'r',F:q.f,c:c.fric,lab:'Ff'},{d:'u',F:q.N,c:c.norm,lab:'FN'},{d:'d',F:q.N,c:'#8E5BD0',lab:'Fy'}],
   net:'ΣFx = '+(S.slide?'−'+fN(q.par-q.f):'0')})},
 draw2d(x,V,C,S,P,hi){const wide=V.w>=640,R=wide?V.w-Math.min(330,V.w*.36)-30:V.w-12,y0=V.h-30,th=rad(S.ang),Lp=Math.min((R-30)/Math.cos(th),(y0-(wide?60:150))/Math.max(.2,Math.sin(th)))*.92,x0=20;
  x.fillStyle=alpha2(C.ink,.15);x.beginPath();x.moveTo(x0,y0);x.lineTo(x0+Lp*Math.cos(th),y0);x.lineTo(x0+Lp*Math.cos(th),y0-Lp*Math.sin(th));x.closePath();x.fill();
  const u=(RL+.5-S.s)/(RL+1)*Lp,px=x0+u*Math.cos(th),py=y0-u*Math.sin(th);x.save();x.translate(px,py);x.rotate(-th);x.fillStyle=hi==='obj'?C.brass:C.accent;x.fillRect(-14,-28,28,28);x.restore()},
 three:null};
const GR={};
// Optional Sculta blocks. The old box stays as the fallback; its material still paints the "paint" part, so colour and highlight do not change.
function mountBlock(TH,name,mesh,size,paint){ModelKit.mount(TH,name,()=>!!mesh.parent,parts=>{const g=new TH.Group(),trim=[];g.scale.setScalar(size);for(const k in parts){const p=parts[k];g.add(p);p.traverse(m=>{if(!m.isMesh)return;if(k===paint)m.material=mesh.material;else{m.material=m.material.clone();trim.push(m.material)}})}mesh.geometry.dispose();mesh.geometry=new TH.BufferGeometry();mesh.add(g);mesh.userData.trim=trim})}
function glowTrim(o,hex){(o.userData.trim||[]).forEach(m=>{if(m.emissive)m.emissive.setHex(hex)})}
RAMP.three={fov:m=>m==='ride'?62:42,
 build(TH,sc,S,C){lights(TH,sc);GR.ground=new TH.Mesh(new TH.PlaneGeometry(60,40),new TH.MeshStandardMaterial({color:0xcfd5d2,roughness:1}));GR.ground.rotation.x=-Math.PI/2;GR.ground.position.y=-.01;sc.add(GR.ground);
  GR.board=new TH.Group();const bd=new TH.Mesh(new TH.BoxGeometry(RL+1,.12,2.2),new TH.MeshStandardMaterial({color:0x99754d,roughness:.85}));bd.position.set((RL+1)/2,-.06,0);GR.board.add(bd);
  for(let m=0;m<=RL;m++){const t=new TH.Mesh(new TH.BoxGeometry(.03,.01,2.2),new TH.MeshBasicMaterial({color:0x3a3027}));t.position.set(RL+.5-m,.005,0);GR.board.add(t)}sc.add(GR.board);
  GR.post=new TH.Mesh(new TH.BoxGeometry(.2,1,.2),new TH.MeshStandardMaterial({color:0x8a949a}));sc.add(GR.post);
  GR.objs={crate:new TH.Mesh(new TH.BoxGeometry(1,1,1),new TH.MeshStandardMaterial({color:0xa0703a,roughness:.8})),box:new TH.Mesh(new TH.BoxGeometry(.55,.55,.55),new TH.MeshStandardMaterial({color:0x0a6a88,roughness:.5})),kid:seated(TH,0xe07a2e)};GR.objs.kid.rotation.y=Math.PI;mountBlock(TH,'wood-crate',GR.objs.crate,1,'boards');mountBlock(TH,'lab-tote',GR.objs.box,.55,'body');
  GR.hold=new TH.Group();GR.board.add(GR.hold);for(const k in GR.objs)GR.hold.add(GR.objs[k]);GR.lab=label3(TH,'562 N','#13232b',.42);sc.add(GR.lab);
  const ar3=c=>{const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,c,.3,.2);sc.add(a);return a};GR.wt=ar3(0xd9534f);GR.px=ar3(0x2f6fd0);GR.py=ar3(0x8e5bd0);GR.fn=ar3(0x1e8a55);GR.ff=ar3(0xb8913a)},
 update(TH,S,P,C,hi,cm){const R=rampRows[P.obj],th=rad(S.ang),k=R[4];GR.ground.material.color.set(C.dark?'#3a4146':'#cfd5d2');
  GR.board.rotation.z=th;const tx=(RL+1)*Math.cos(th),ty=(RL+1)*Math.sin(th);GR.post.scale.y=Math.max(.01,ty-.1);GR.post.position.set(tx-.2,(ty-.1)/2,-.9);
  for(const n in GR.objs)GR.objs[n].visible=n===k;const o=GR.objs[k],h=k==='crate'?1:k==='box'?.55:0,low=k==='crate'?Math.max(0,1-S.t/0.8)*1.2:0;
  const u=RL+.5-S.s;GR.hold.position.set(u,h/2+low,0);if(o.material&&o.material.emissive)o.material.emissive.setHex(hi==='obj'?0x332200:0);glowTrim(o,hi==='obj'?0x332200:0);
  const cx=u*Math.cos(th)-(h/2)*Math.sin(th),cy=u*Math.sin(th)+(h/2)*Math.cos(th)+(k==='kid'?.35:0);relabel(GR.lab,k==='crate'?'562 N':k==='box'?'5.0 kg':'45 kg','#13232b');GR.lab.position.set(cx,cy+(k==='crate'?1.0:.85),0);GR.lab.visible=cm!=='ride';
  const q=rF(S,P),sc=1.7/q.W,dd=[-Math.cos(th),-Math.sin(th)],nn=[-Math.sin(th),Math.cos(th)],sh=hi==='comp'||hi==='fbd'||true;
  setArrow(TH,GR.wt,cx,cy,.75,0,-1,1.7);setArrow(TH,GR.px,cx,cy,.8,dd[0],dd[1],q.par*sc);setArrow(TH,GR.py,cx,cy,.8,-nn[0],-nn[1],q.N*sc);
  setArrow(TH,GR.fn,cx,cy,.85,nn[0],nn[1],q.N*sc);setArrow(TH,GR.ff,cx,cy,.85,-dd[0],-dd[1],q.f*sc);[GR.px,GR.py].forEach(a=>{if(!P.split)a.visible=false});if(cm==='ride')[GR.wt,GR.px,GR.py,GR.fn,GR.ff].forEach(a=>a.visible=false)},
 observer(S,P){const th=rad(S.ang),u=RL+.5-S.s;return {pos:[4.3*Math.cos(th)+1.5,3.6+1.5*Math.sin(th),12.5],look:[u*Math.cos(th)*.5+1.7,u*Math.sin(th)*.5+.5,0]}},
 zoom(S,P){const th=rad(S.ang),u=RL+.5-S.s,x=u*Math.cos(th),y=u*Math.sin(th);return {pos:[x+1.6,y+1.8,4.8],look:[x,y+.4,0]}},
 ride(S,P){const th=rad(S.ang),u=RL+.5-S.s,x=u*Math.cos(th),y=u*Math.sin(th);return {pos:[x+2.2*Math.cos(th),y+2.2*Math.sin(th)+1.3,.6],look:[x-3.5*Math.cos(th),y-3.5*Math.sin(th)+.2,0]}}};
const RAMP_SPEC={id:'ramp',lang:'en',cam:'observer',title:{en:'Forces on a ramp',ar:'القوى على سطح مائل'},
 ui:{en:{ride:'Slide with it'},ar:{ride:'انزلق معه'}},
 alt:{en:'A board tilted as a ramp with a crate, a box or a child sliding, and arrows for weight, its components, the normal force and friction.',ar:'لوح مائل عليه صندوق أو طفلة تنزلق، مع أسهم الوزن ومركبتيه والقوة العمودية والاحتكاك.'},
 params:[{id:'angle',hero:true,label:{en:'Ramp angle',ar:'زاوية المنحدر'},min:0,max:50,step:.5,value:30,fmt:v=>(+v).toFixed(1)+'°'},
  {id:'split',label:{en:'Split the weight',ar:'تحليل الوزن'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?tr(L,'on','ظاهر'):tr(L,'off','مخفي')},
  {id:'obj',label:{en:'Object',ar:'الجسم'},min:0,max:2,step:1,value:0,fmt:(v,L)=>rampRows[v][0][L==='ar'?'ar':'en']}],
 elements:[{id:'obj',label:{en:'Object',ar:'الجسم'},note:{en:'Up the ramp is +x, away from the surface is +y.',ar:'أعلى المنحدر هو +x، والاتجاه بعيدًا عن السطح هو +y.'}},
  {id:'comp',label:{en:'Weight components',ar:'مركبتا الوزن'},note:{en:'Blue: Fx = −Fg sin θ along the ramp. Purple: Fy = −Fg cos θ into the ramp.',ar:'الأزرق: Fx = −Fg sin θ على امتداد المنحدر. البنفسجي: Fy = −Fg cos θ نحو المنحدر.'}},
  {id:'fbd',label:{en:'Forces in tilted axes',ar:'القوى على محاور مائلة'},note:{en:'FN balances Fy. Friction acts uphill and fights Fx.',ar:'توازن FN المركبة Fy، ويؤثر الاحتكاك إلى أعلى المنحدر ضد Fx.'}}],
 beats:[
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
 module:RAMP};

/* ======================= VECTORS ======================= */
const VT=6.2;
function vData(P){const A=[P.a,0],th=rad(P.ang),B=[P.b*Math.cos(th),P.b*Math.sin(th)],Rv=[A[0]+B[0],A[1]+B[1]],R=Math.hypot(Rv[0],Rv[1]);return {A,B,Rv,R,dir:deg(Math.atan2(Rv[1],Rv[0])),inner:180-P.ang}}
const CAMP=[-15*Math.cos(rad(40)),15*Math.sin(rad(40))], WALK=[0,5], TOCAMP=[CAMP[0]-WALK[0],CAMP[1]-WALK[1]];
const VEC={
 init(P){return {t:0,done:false}},onParam(id,v,S,P){S.t=0;S.done=false},
 step(dt,P,S){if(S.done)return;S.t=Math.min(P.mode===1?9:VT,S.t+dt);if(S.t>=(P.mode===1?9:VT))S.done=true},
 readout(S,P,L){const A=ar(L),d=vData(P);if(P.mode===1){const r=Math.hypot(...TOCAMP);return [[A?'المخيم من البداية':'Camp from the start','15.0 km, 40.0° '+(A?'شمال الغرب':'N of W')],[A?'المشي':'Walk','5.0 km '+(A?'شمالًا':'north')],[A?'غربًا':'West',n1(-TOCAMP[0])+' km'],[A?'شمالًا':'North',n1(TOCAMP[1])+' km'],[A?'إلى المخيم الآن':'To camp now',n1(r)+' km, '+n1(deg(Math.atan2(TOCAMP[1],-TOCAMP[0])))+'° '+(A?'شمال الغرب':'N of W')]]}
  if(P.mode===2)return [[A?'الحبل 1':'Rope 1','15 N '+(A?'شرقًا':'east')],[A?'الحبل 2':'Rope 2','20 N '+(A?'شمالًا':'north')],[A?'المحصلة':'Resultant','25 N, 53° '+(A?'شمال الشرق':'N of E')],[A?'الموازِنة':'Equilibrant','25 N '+(A?'جنوب غرب':'southwest')]];
  return [['A',P.a+' km '+(A?'شرقًا':'east')],['B',P.b+' km, '+P.ang+'° '+(A?'عن A':'from A')],[A?'الزاوية بين A و B (رأس إلى ذيل)':'Angle between A and B (tip to tail)',n1(d.inner)+'°'],['R',n1(d.R)+' km'],[A?'اتجاه R':'Direction of R',n1(d.dir)+'° '+(A?'شمال الشرق':'N of E')],['Rx, Ry',n1(d.Rv[0])+', '+n1(d.Rv[1])+' km']]},
 badge(S,P,L){if(P.mode===1)return S.t>=8.9?tr(L,'You reached camp','وصلت إلى المخيم'):S.t>3.6?tr(L,'Walk to camp: 12.4 km at 22° N of W','امشِ إلى المخيم: 12.4 km باتجاه 22° شمال الغرب'):tr(L,'Walking 5.0 km north…','المشي 5.0 km شمالًا…');
  if(P.mode===2)return S.t>3.8?tr(L,'Balanced: the ring stays still','متزن: تبقى الحلقة ساكنة'):'';const d=vData(P);return S.t>3.8?'R = '+n1(d.R)+' km':''},
 hud(x,V,C,S,P,L,hi){const A=ar(L),B=boxes(V,1)[0],d=vData(P);x.save();panel(x,B,C,hi==='work',A?'الحل':'Working',A);const sm=B.w<200;x.font='600 '+(sm?9:12)+'px "IBM Plex Mono",monospace';x.fillStyle=C.ink;x.textAlign='left';
  let lines;if(P.mode===1)lines=['camp: x = −15.0 cos 40.0° = −11.5','      y = 15.0 sin 40.0° = 9.6','after walk: y = 9.6 − 5.0 = 4.6','d = √(11.5² + 4.6²) = 12.4 km','θ = tan⁻¹(4.6 ÷ 11.5) = 22°','→ 12.4 km at 22° N of W'];
  else if(P.mode===2)lines=['R = √(15² + 20²) = 25 N','θ = tan⁻¹(20 ÷ 15) = 53° N of E','equilibrant: 25 N, opposite','→ 25 N toward the southwest','net force = 0: equilibrium'];
  else lines=['R² = A² + B² − 2AB cos θ','θ = '+n1(d.inner)+'° (tip to tail)','R² = '+P.a+'² + '+P.b+'² − 2('+P.a+')('+P.b+') cos '+n1(d.inner)+'°','R = '+n1(d.R)+' km','Rx = '+n1(d.Rv[0])+' km, Ry = '+n1(d.Rv[1])+' km'];
  if(sm||V.w<640)lines=lines.slice(-3);const lh=Math.min(20,(B.h-26)/lines.length);lines.forEach((l,i)=>{x.fillStyle=i===lines.length-1||l.startsWith('→')?(C.brass||C.ink):C.ink;x.fillText(l,B.x+10,B.y+30+i*lh)});x.restore()},
 draw2d(x,V,C,S,P,hi){const wide=V.w>=640,R=wide?V.w-Math.min(330,V.w*.36)-24:V.w,top=wide?40:44+Math.min(118,V.h*.3),bot=V.h-20,cx=R*.55,cy=(top+bot)*.62,sc=Math.min(R,bot-top)/42,X=v=>cx+v*sc,Y=v=>cy-v*sc;
  const d=vData(P),f=(a,b,t)=>Math.min(1,Math.max(0,(S.t-a)/(b-a)));
  if(P.mode===0){const a=f(0,1.2),b=f(1.4,2.6),r=f(2.8,3.8);arrow(x,X(0),Y(0),X(d.A[0]*a),Y(0),C.a||'#2F6FD0');if(b)arrow(x,X(d.A[0]),Y(0),X(d.A[0]+d.B[0]*b),Y(d.B[1]*b),C.ok||'#1E8A55');if(r)arrow(x,X(0),Y(0),X(d.Rv[0]*r),Y(d.Rv[1]*r),C.hot||'#D9534F')}
  else if(P.mode===1){arrow(x,X(0),Y(0),X(CAMP[0]),Y(CAMP[1]),alpha2(C.ink,.35));const w=f(1,3.5);arrow(x,X(0),Y(0),X(0),Y(5*w),C.a||'#2F6FD0');const r=f(3.7,4.7);if(r)arrow(x,X(0),Y(5),X(TOCAMP[0]*r),Y(5+TOCAMP[1]*r),C.hot||'#D9534F')}
  else{const r=f(0,1.5);arrow(x,X(0),Y(0),X(15*r),Y(0),C.a||'#2F6FD0');arrow(x,X(0),Y(0),X(0),Y(20*r),C.ok||'#1E8A55');const e=f(2,3.4);if(e)arrow(x,X(0),Y(0),X(-15*e),Y(-20*e),C.hot||'#D9534F')}},
 three:null};
const GV={};
function flatArrow(TH,col){const g=new TH.Group(),m=new TH.MeshStandardMaterial({color:col,roughness:.5}),sh=new TH.Mesh(new TH.BoxGeometry(1,.12,.32),m),hd=new TH.Mesh(new TH.ConeGeometry(.55,1.2,20),m);hd.rotation.z=-Math.PI/2;g.add(sh);g.add(hd);g.userData={sh,hd};return g}
function setFlat(a,x0,y0,x1,y1,frac){const dx=(x1-x0)*frac,dy=(y1-y0)*frac,L=Math.hypot(dx,dy);if(L<.05){a.visible=false;return}a.visible=true;const hl=Math.min(1.2,L*.4);a.userData.sh.scale.x=Math.max(.01,L-hl);a.userData.sh.position.x=(L-hl)/2;a.userData.hd.position.x=L-hl/2;a.userData.hd.scale.set(1,hl/1.2,1);
 a.position.set(x0,.08,-y0);a.rotation.set(0,Math.atan2(dy,dx),0)}
VEC.three={fov:()=>42,
 build(TH,sc,S,C){lights(TH,sc);GV.ground=new TH.Mesh(new TH.PlaneGeometry(120,90),new TH.MeshStandardMaterial({color:0xdcd5c2,roughness:1}));GV.ground.rotation.x=-Math.PI/2;GV.ground.position.y=-.02;sc.add(GV.ground);
  const grid=new TH.GridHelper(80,16,0x9a8f78,0xbdb39a);grid.position.y=.0;sc.add(grid);GV.n=label3(TH,'N ↑','#13232b',1.6);GV.n.position.set(-30,1,-28);sc.add(GV.n);GV.scale=label3(TH,'5 km','#13232b',1.1);GV.scale.position.set(32,1,32);sc.add(GV.scale);
  GV.a=flatArrow(TH,0x2f6fd0);GV.b=flatArrow(TH,0x1e8a55);GV.r=flatArrow(TH,0xd9534f);GV.rx=flatArrow(TH,0x8e5bd0);GV.ry=flatArrow(TH,0x8e5bd0);GV.e=flatArrow(TH,0xd9534f);[GV.a,GV.b,GV.r,GV.rx,GV.ry,GV.e].forEach(a=>sc.add(a));
  GV.la=label3(TH,'A','#2f6fd0',2.5);GV.lb=label3(TH,'B','#1e8a55',2.5);GV.lr=label3(TH,'R','#d9534f',2.5);[GV.la,GV.lb,GV.lr].forEach(l=>sc.add(l));
  GV.arc=new TH.Mesh(new TH.RingGeometry(2.6,3.0,32,1,0,1),new TH.MeshBasicMaterial({color:0xb8913a,side:TH.DoubleSide}));GV.arc.rotation.x=-Math.PI/2;sc.add(GV.arc);GV.larc=label3(TH,'135°','#b8913a',2);sc.add(GV.larc);
  GV.walker=person(TH,0xe07a2e,true);GV.walker.scale.set(2.2,2.2,2.2);sc.add(GV.walker);GV.camp=new TH.Group();const tent=new TH.Mesh(new TH.ConeGeometry(1.6,2.4,4),new TH.MeshStandardMaterial({color:0xd9534f}));tent.position.y=1.2;GV.camp.add(tent);sc.add(GV.camp);GV.lc=label3(TH,'camp','#13232b',1.3);sc.add(GV.lc);
  GV.ring=new TH.Mesh(new TH.TorusGeometry(1.1,.25,10,32),new TH.MeshStandardMaterial({color:0xb8913a,metalness:.6,roughness:.3}));GV.ring.rotation.x=Math.PI/2;GV.ring.position.y=.4;sc.add(GV.ring)},
 update(TH,S,P,C,hi,cm){const t=S.t,f=(a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a))),d=vData(P),m=P.mode;GV.ground.material.color.set(C.dark?'#3d3a33':'#dcd5c2');
  [GV.a,GV.b,GV.r,GV.rx,GV.ry,GV.e,GV.la,GV.lb,GV.lr,GV.arc,GV.larc,GV.walker,GV.camp,GV.lc,GV.ring].forEach(o=>o.visible=false);
  if(m===0){setFlat(GV.a,0,0,d.A[0],0,f(0,1.2));setFlat(GV.b,d.A[0],0,d.A[0]+d.B[0],d.B[1],f(1.4,2.6));setFlat(GV.r,0,0,d.Rv[0],d.Rv[1],f(2.8,3.8));
   if(t>.6){GV.la.visible=true;GV.la.position.set(d.A[0]/2,1.6,2.2);relabel(GV.la,'A '+P.a+' km','#2f6fd0')}if(t>2){GV.lb.visible=true;GV.lb.position.set(d.A[0]+d.B[0]/2+1.8,1.6,-d.B[1]/2);relabel(GV.lb,'B '+P.b+' km','#1e8a55')}
   if(t>3.4){GV.lr.visible=true;GV.lr.position.set(d.Rv[0]/2-2.4,1.6,-d.Rv[1]/2-1.2);relabel(GV.lr,'R '+n1(d.R)+' km','#d9534f')}
   if(t>2.6&&P.ang!==0){GV.arc.visible=true;GV.arc.position.set(d.A[0],.06,0);GV.arc.geometry.dispose();GV.arc.geometry=new TH.RingGeometry(2.6,3.0,32,1,rad(P.ang),Math.PI-rad(P.ang));GV.larc.visible=true;relabel(GV.larc,n1(d.inner)+'°','#b8913a');const mid=(rad(P.ang)+Math.PI)/2;GV.larc.position.set(d.A[0]+4.6*Math.cos(mid),1.2,-4.6*Math.sin(mid))}
   if(P.comp&&t>4){setFlat(GV.rx,0,-.0,d.Rv[0],0,f(4,4.8));setFlat(GV.ry,d.Rv[0],0,d.Rv[0],d.Rv[1],f(4.8,5.6));GV.rx.position.z+=1.2}}
  else if(m===1){GV.camp.visible=true;GV.camp.position.set(CAMP[0],0,-CAMP[1]);GV.lc.visible=true;GV.lc.position.set(CAMP[0],3.4,-CAMP[1]);
   setFlat(GV.r,0,0,CAMP[0],CAMP[1],t<3.6?1:Math.max(0,1-f(3.6,4)));setFlat(GV.a,0,0,0,5,f(1,3.5));setFlat(GV.b,0,5,TOCAMP[0],5+TOCAMP[1],f(3.7,4.7));
   if(t>4.7){GV.lr.visible=true;GV.lr.position.set(TOCAMP[0]/2,1.8,-(5+TOCAMP[1]/2)-1.6);relabel(GV.lr,'12.4 km','#1e8a55')}
   GV.walker.visible=true;let wx=0,wy=5*f(1,3.5);if(t>5)(()=>{const u=f(5,8.8);wx=TOCAMP[0]*u;wy=5+TOCAMP[1]*u})();GV.walker.position.set(wx,0,-wy);GV.walker.rotation.y=t<5?Math.PI/2:Math.atan2(TOCAMP[1],TOCAMP[0]);GV.walker.position.y=Math.abs(Math.sin(t*9))*.15*((t>1&&t<3.5)||(t>5&&t<8.8)?1:0)}
  else{GV.ring.visible=true;setFlat(GV.a,1.2,0,15,0,f(0,1.5));setFlat(GV.b,0,1.2,0,20,f(0,1.5));setFlat(GV.e,-.7,-.95,-15,-20,f(2,3.4));setFlat(GV.r,0,0,15,20,t>1.6&&t<2.2?1:0);
   GV.la.visible=true;GV.la.position.set(10,1.6,2.2);relabel(GV.la,'15 N','#2f6fd0');GV.lb.visible=true;GV.lb.position.set(-3,1.6,-14);relabel(GV.lb,'20 N','#1e8a55');if(t>2.8){GV.lr.visible=true;GV.lr.position.set(-11,1.6,9);relabel(GV.lr,'25 N','#d9534f')}}},
 observer(S,P){if(P.mode===1)return {pos:[-5,34,22],look:[-5,0,-5]};if(P.mode===2)return {pos:[0,46,34],look:[0,0,-1]};const d=vData(P);const cx=d.Rv[0]/2;return {pos:[cx,40,30],look:[cx,0,-d.Rv[1]/2]}},
 zoom(S,P){if(P.mode===1){const t=S.t,u=Math.min(1,Math.max(0,(t-5)/3.8)),wx=t>5?TOCAMP[0]*u:0,wy=t>5?5+TOCAMP[1]*u:5*Math.min(1,Math.max(0,(t-1)/2.5));return {pos:[wx+3,9,-wy+12],look:[wx,1,-wy]}}const d=vData(P);return {pos:[d.A[0],18,10],look:[d.A[0],0,-3]}},
 ride(S,P){return VEC.three.zoom(S,P)}};
const VEC_SPEC={id:'vectors',lang:'en',cam:'observer',title:{en:'Vectors',ar:'المتجهات'},
 ui:{en:{ride:'Close up'},ar:{ride:'عن قرب'}},
 alt:{en:'Arrows on a map grid: two displacements added tip to tail, a walker on a hike to camp, and three ropes pulling a ring.',ar:'أسهم على خريطة: إزاحتان تجمعان من الرأس إلى الذيل، ومتنزه يمشي إلى المخيم، وثلاثة حبال تشد حلقة.'},
 params:[{id:'mode',label:{en:'Example',ar:'المثال'},min:0,max:2,step:1,value:0,fmt:(v,L)=>[['Tip to tail','من الرأس إلى الذيل'],['Hike to camp','السير إلى المخيم'],['Three ropes','ثلاثة حبال']][v][L==='ar'?1:0]},
  {id:'a',label:{en:'A (east)',ar:'A (شرقًا)'},min:5,max:30,step:1,value:15,unit:'km'},{id:'b',label:{en:'B',ar:'B'},min:5,max:30,step:1,value:25,unit:'km'},
  {id:'ang',hero:true,label:{en:'B turns from A',ar:'انحراف B عن A'},min:0,max:180,step:5,value:90,fmt:v=>v+'°'},
  {id:'comp',label:{en:'Components',ar:'المركبات'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'ظاهرة':'shown'):(L==='ar'?'مخفية':'hidden')}],
 elements:[{id:'work',label:{en:'Working',ar:'الحل'},note:{en:'The calculation for the example on the map.',ar:'الحساب الخاص بالمثال المعروض على الخريطة.'}}],
 beats:[
  {label:{en:'Tip to tail',ar:'من الرأس إلى الذيل'},cam:'observer',reset:true,set:{mode:0,a:15,b:25,ang:90,comp:0},play:true,focus:'work',
   caption:{en:'Walk 15 km east (A), then 25 km north (B). Draw B starting at the tip of A. The resultant R goes from the tail of A to the tip of B: R = √(15² + 25²) = 29 km.',ar:'امشِ 15 km شرقًا (A) ثم 25 km شمالًا (B). ارسم B بدءًا من رأس A. المحصلة R تبدأ من ذيل A وتنتهي عند رأس B: R = √(15² + 25²) = 29 km.'}},
  {label:{en:'Example 1 at 135°',ar:'المثال 1 بزاوية 135°'},cam:'observer',reset:true,set:{mode:0,a:15,b:25,ang:45,comp:0},play:true,focus:'work',
   caption:{en:'Now the angle between A and B, tip to tail, is 135° (B turns 45° from A’s direction). Law of cosines: R² = 15² + 25² − 2(15)(25) cos 135°, so R = 37 km.',ar:'الآن الزاوية بين A و B من الرأس إلى الذيل هي 135°، أي ينحرف B بزاوية 45° عن اتجاه A. قانون جيب التمام: R² = 15² + 25² − 2(15)(25) cos 135°، إذن R = 37 km.'}},
  {label:{en:'Components',ar:'المركبات'},cam:'observer',reset:true,set:{mode:0,a:15,b:25,ang:45,comp:1},play:true,focus:'work',
   caption:{en:'Another way: add the components. Rx = 15 + 25 cos 45° = 32.7 km east and Ry = 25 sin 45° = 17.7 km north. R = √(32.7² + 17.7²) = 37 km again.',ar:'طريقة أخرى: اجمع المركبات. Rx = 15 + 25 cos 45° = 32.7 km شرقًا و Ry = 25 sin 45° = 17.7 km شمالًا. R = √(32.7² + 17.7²) = 37 km مرة أخرى.'}},
  {label:{en:'Example 2: the hike',ar:'المثال 2: الرحلة'},cam:'observer',reset:true,set:{mode:1,a:15,b:25,ang:90,comp:0},play:true,focus:'work',
   caption:{en:'Camp is 15.0 km at 40.0° north of west (grey). You walk 5.0 km north first. From there, camp is 11.5 km west and 4.6 km north: 12.4 km at 22° north of west. Watch the walker reach camp.',ar:'المخيم على بعد 15.0 km باتجاه 40.0° شمال الغرب (الرمادي). تمشي أولًا 5.0 km شمالًا. من هناك يكون المخيم 11.5 km غربًا و 4.6 km شمالًا: 12.4 km باتجاه 22° شمال الغرب. شاهد المتنزه يصل إلى المخيم.'}},
  {label:{en:'Three ropes: balance',ar:'ثلاثة حبال: اتزان'},cam:'observer',reset:true,set:{mode:2,a:15,b:25,ang:90,comp:0},play:true,focus:'work',
   caption:{en:'Two ropes pull a ring with 15 N east and 20 N north. Their resultant is 25 N to the northeast. To keep the ring still, the third rope must pull 25 N the opposite way: the equilibrant.',ar:'يشد حبلان حلقة بقوة 15 N شرقًا و 20 N شمالًا، ومحصلتهما 25 N نحو الشمال الشرقي. لتبقى الحلقة ساكنة يجب أن يشد الحبل الثالث 25 N في الاتجاه المعاكس: القوة الموازِنة.'}}],
 module:VEC};

/* ---------- challenge (book examples; first written by ChatGPT, checked by Claude) ---------- */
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

/* ---------- draw, start ---------- */
// Project the raised end of the same board in both camera modes and the canvas fallback.
function boardEnd(kit,w,h){
 const th=rad(kit.P.angle);
 if(kit.camera){
  const tip=new THREE.Vector3((RL+1)*Math.cos(th),(RL+1)*Math.sin(th),0).project(kit.camera);
  if(Math.abs(tip.z)>1)return null;
  return {x:(tip.x+1)*w/2,y:(1-tip.y)*h/2}
 }
 const wide=w>=640,right=wide?w-Math.min(330,w*.36)-30:w-12,base=h-30;
 const length=.92*Math.min((right-30)/Math.cos(th),(base-(wide?60:150))/Math.max(.2,Math.sin(th)));
 return {x:20+length*Math.cos(th),y:base-length*Math.sin(th)}
}
const benchControls={
 floor:{fields:['push'],observe:(s,p,L)=>tr(L,'Friction','الاحتكاك')+' '+fN(s.f)+' · '+tr(L,'Speed','السرعة')+' '+qn(s.v,2)+' m/s',buttons:[15,27,32,0].map(n=>({id:'push',en:n+' N',ar:n+' N',value:n}))},
 ramp:{fields:['angle','split'],gauge:true,guide:boardEnd,observe:(s,p,L)=>p.obj===1?(s.firstAngle==null?tr(L,'At rest','ساكن'):tr(L,'First observed slip','أول انزلاق مُلاحَظ')+' '+n1(s.firstAngle)+'°'):tr(L,'Weight','الوزن')+' '+fN(rampRows[p.obj][1]*G)+' · '+tr(L,'Speed','السرعة')+' '+qn(s.v,2)+' m/s'}
};
function drawAll(){if(!C.ink)readColors();
 [['floor','__rfFloor',FLOOR_SPEC,'#p-floor'],['ramp','__rfRamp',RAMP_SPEC,'#p-ramp'],['vectors','__rfVectors',VEC_SPEC,'#p-vectors']].forEach(([t,k,sp,el])=>{if(tab===t){if(!window[k])window[k]=MechanicsBench.mount($(el),sp,benchControls[t]);window[k].setActive(true)}else if(window[k])window[k].setActive(false)})}
addEventListener('resize',drawAll);
readColors();nextQ();themeLabel();drawAll();
