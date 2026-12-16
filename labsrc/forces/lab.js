/* =========================================================
   FORCES AND NEWTON'S LAWS (Inspire Physics G9, Module 4)
   Push: a = (FA + FB) / m while the pushes act, then a = 0 (first law). Wheels roll freely: no friction.
   Elevator: FN − mg = ma, so the scale reads FN = m(g + a) (up is +).
   Falling: weight mg and drag k·v² (k = mg / vt²): v = vt·tanh(gt/vt), fall = (vt²/g)·ln cosh(gt/vt).
   Everything is worked out exactly from t, so graphs and readouts never drift.
   ========================================================= */
const G=9.8, TP=6, XP=250, TL=3, HB=64;
const n1=v=>(Math.abs(v)<.05?0:v).toFixed(1).replace('-','−'), n0=v=>(Math.abs(v)<.5?0:v).toFixed(0).replace('-','−'), ar=L=>L==='ar';
function alpha2(c,a){const s=(c||'#888').trim().replace('#','');if(!/^[0-9a-f]{6}$/i.test(s))return c;const n=parseInt(s,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
function fN(v){const a=Math.abs(v);return a===0?'0 N':a<.1?v.toPrecision(2)+' N':a<10?v.toFixed(2)+' N':a<100?v.toFixed(1)+' N':v.toFixed(0)+' N'}

/* ---------- shared drawing ---------- */
function boxes(V,n){const top=30;if(V.w>=640){const W=Math.min(330,V.w*.36),h=Math.min(140,(V.h-top-12-(n-1)*8)/n);return Array.from({length:n},(_,i)=>({x:V.w-W-12,y:top+i*(h+8),w:W,h}))}
 const w=(V.w-24-(n-1)*6)/n;return Array.from({length:n},(_,i)=>({x:12+i*(w+6),y:top,w,h:Math.min(110,V.h*.3)}))}
/* a tall box for the free-body diagram, then a graph */
function col2(V){if(V.w<640)return boxes(V,2);const W=Math.min(330,V.w*.36),av=V.h-30-12-8,h1=Math.min(230,av*.6),h2=Math.min(150,av-h1);return [{x:V.w-W-12,y:30,w:W,h:h1},{x:V.w-W-12,y:30+h1+8,w:W,h:h2}]}
function panel(x,B,C,hi,title,arf){x.globalAlpha=.93;x.fillStyle=C.surface||'#fff';x.strokeStyle=hi?C.accent:C.line;x.lineWidth=hi?2.5:1;x.beginPath();x.roundRect?x.roundRect(B.x,B.y,B.w,B.h,8):x.rect(B.x,B.y,B.w,B.h);x.fill();x.stroke();x.globalAlpha=1;
 x.fillStyle=C.ink;x.font='700 '+(B.w<150?10:12)+'px '+(arf?'system-ui':'"IBM Plex Mono",monospace');x.textAlign='left';x.fillText(title,B.x+8,B.y+13)}
function graph(x,B,C,o){const pad={l:B.w<150?26:34,r:8,t:18,b:16},gx=B.x+pad.l,gy=B.y+pad.t,gw=B.w-pad.l-pad.r,gh=B.h-pad.t-pad.b,sm=B.w<150;
 x.save();panel(x,B,C,o.hi,sm&&o.short?o.short:o.title,o.arf);
 let [y0,y1]=o.yr;if(y1-y0<1e-6){y0-=1;y1+=1}const X=t=>gx+t/o.tr*gw,Y=v=>gy+gh-(v-y0)/(y1-y0)*gh;
 x.strokeStyle=alpha2(C.muted,.25);x.lineWidth=1;for(let t=0;t<=o.tr+1e-9;t+=o.tstep){x.beginPath();x.moveTo(X(t),gy);x.lineTo(X(t),gy+gh);x.stroke()}
 if(y0<0&&y1>0){x.strokeStyle=alpha2(C.ink,.55);x.beginPath();x.moveTo(gx,Y(0));x.lineTo(gx+gw,Y(0));x.stroke()}
 x.strokeStyle=alpha2(C.ink,.7);x.beginPath();x.moveTo(gx,gy);x.lineTo(gx,gy+gh);x.lineTo(gx+gw,gy+gh);x.stroke();
 o.lines.forEach(L=>{x.strokeStyle=L.c;x.lineWidth=2.5;x.setLineDash(L.dash||[]);x.beginPath();L.pts.forEach(([t,v],i)=>i?x.lineTo(X(t),Y(v)):x.moveTo(X(t),Y(v)));x.stroke();x.setLineDash([]);
  const p=L.pts[L.pts.length-1];if(p&&!L.nodot){x.fillStyle=L.c;x.beginPath();x.arc(X(p[0]),Y(p[1]),3.5,0,6.3);x.fill()}});
 const mono='"IBM Plex Mono",monospace';x.font='600 '+(sm?9:10)+'px '+mono;x.fillStyle=C.muted;x.textAlign='right';x.fillText(sf2(y1),gx-3,gy+8);x.fillText(sf2(y0),gx-3,gy+gh);
 if(!sm){x.textAlign='center';for(let t=0;t<=o.tr+1e-9;t+=o.tstep*2)x.fillText(+t.toFixed(2)+'',X(t),gy+gh+12);x.textAlign='right';x.fillText('t (s)',gx+gw,gy-4)}
 if(o.note){x.textAlign='right';x.font='700 '+(sm?9:11)+'px '+mono;x.fillStyle=C.brass||C.ink;x.fillText(sm&&o.noteS?o.noteS:o.note,gx+gw,sm?gy+10:gy+gh-5)}x.restore()}
function sf2(v){const a=Math.abs(v);return a>=10?v.toFixed(0):v.toFixed(1)}
function range(vals,inc0){let a=Math.min(...vals),b=Math.max(...vals);if(inc0){a=Math.min(a,0);b=Math.max(b,0)}const p=(b-a)*.08||1;return [a-(a<0||!inc0?p:0),b+p]}
function arrow(x,x0,y0,x1,y1,c,w){const a=Math.atan2(y1-y0,x1-x0);x.strokeStyle=c;x.fillStyle=c;x.lineWidth=w||2.5;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();x.beginPath();x.moveTo(x1,y1);x.lineTo(x1-8*Math.cos(a-.45),y1-8*Math.sin(a-.45));x.lineTo(x1-8*Math.cos(a+.45),y1-8*Math.sin(a+.45));x.fill()}
/* free-body diagram: every arrow uses ONE scale, so lengths compare honestly */
function fbd(x,B,C,o){x.save();const sm=B.w<150;panel(x,B,C,o.hi,sm&&o.short?o.short:o.title,o.arf);
 const top=B.y+20,bot=B.y+B.h-(sm?14:22),cx=B.x+B.w/2,cy=(top+bot)/2,half=sm?7:11,Rh=B.w/2-half-(sm?30:52),Rv=(bot-top)/2-half-(sm?8:14);
 const mh=Math.max(0,...o.arrows.filter(a=>a.d==='r'||a.d==='l').map(a=>a.F)),mv=Math.max(0,...o.arrows.filter(a=>a.d==='u'||a.d==='d').map(a=>a.F));
 const s=Math.min(mh>0?Rh/mh:1e9,mv>0?Rv/mv:1e9);
 x.fillStyle=alpha2(C.accent||'#0A6A88',.25);x.strokeStyle=C.ink;x.lineWidth=1.5;x.beginPath();x.rect(cx-half,cy-half,half*2,half*2);x.fill();x.stroke();
 const by={};o.arrows.forEach(a=>{(by[a.d]=by[a.d]||[]).push(a)});
 x.font='700 '+(sm?9:11)+'px "IBM Plex Mono",monospace';x.textBaseline='middle';
 for(const d in by){const L=by[d];L.forEach((a,i)=>{if(a.F<=0)return;const off=(i-(L.length-1)/2)*(sm?9:14),len=Math.max(sm?6:9,a.F*s);let x0,y0,x1,y1;
  if(d==='r'){x0=cx+half;y0=cy+off;x1=x0+len;y1=y0}else if(d==='l'){x0=cx-half;y0=cy+off;x1=x0-len;y1=y0}else if(d==='u'){x0=cx+off;y0=cy-half;x1=x0;y1=y0-len}else{x0=cx+off;y0=cy+half;x1=x0;y1=y0+len}
  arrow(x,x0,y0,x1,y1,a.c,sm?2:2.5);if(sm)return;x.fillStyle=a.c;
  if(d==='r'){x.textAlign='left';x.fillText(a.lab,x1+4,y1)}else if(d==='l'){x.textAlign='right';x.fillText(a.lab,x1-4,y1)}else if(d==='u'){x.textAlign='left';x.fillText(a.lab,x1+6,y1+6)}else{x.textAlign='left';x.fillText(a.lab,x1+6,y1-6)}})}
 x.textBaseline='alphabetic';x.textAlign='center';x.font='700 '+(sm?9:12)+'px "IBM Plex Mono",monospace';x.fillStyle=C.hot||'#D9534F';x.fillText(o.net,cx,B.y+B.h-(sm?4:7));x.restore()}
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

/* ======================= PUSH ======================= */
// Piecewise constant acceleration. Each edit starts at the current position and velocity.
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
 readout(S,P,L){const A=ar(L),m=pm(S.t,P,S),[fa,fb]=pushF(S.t,P,S),fn=fa+fb;return [[A?'الدفع A':'Push A',fa?fN(fa)+' →':'0 N'],[A?'الدفع B':'Push B',fb===0?'0 N':fN(Math.abs(fb))+(fb>0?' →':' ←')],[A?'القوة المحصلة Fnet':'Net force Fnet',fN(Math.abs(fn))+(fn>0?' →':fn<0?' ←':'')],
  [A?'التسارع a = Fnet ÷ m':'Acceleration a = Fnet ÷ m',n1(m.a)+' m/s²'],[A?'السرعة v':'Velocity v',n1(m.v)+' m/s'],[A?'الوزن Fg = mg':'Weight Fg = mg',fN(P.m*G)]]},
 badge(S,P,L){const A=ar(L),m=pm(S.t,P,S);if(m.hit)return A?'وصلت العربة إلى نهاية المسار':'The cart reached the end of the track';
  if(m.a===0&&Math.abs(m.v)<.000001)return A?'متزنة: Fnet = 0، والعربة ساكنة':'Balanced: Fnet = 0, the cart stays at rest';
  if((!m.on||P.fa+P.fb===0)&&Math.abs(m.v)>.01)return (A?'القوى متزنة: Fnet = 0، والسرعة ثابتة ':'Balanced: Fnet = 0, v stays ')+n1(m.v)+' m/s';return S.done?(A?'اكتملت التجربة':'Trial complete'):(A?'محصلة القوى على العربة':'Net force on cart')+' = '+fN(Math.abs(P.fa+P.fb))+(P.fa+P.fb<0?' ←':' →')},
 hud(x,V,C,S,P,L,hi){const A=ar(L),B=col2(V),[fa,fb]=pushF(S.t,P,S),fn=fa+fb,W=P.m*G,ca=C.a||'#2F6FD0',cb=C.brass||'#B8913A';
  const arr=[{d:'r',F:fa,c:ca,lab:'A '+fN(fa)},{d:fb>=0?'r':'l',F:Math.abs(fb),c:cb,lab:'B '+fN(Math.abs(fb))},{d:'u',F:W,c:C.ok||'#1E8A55',lab:'FN '+fN(W)},{d:'d',F:W,c:C.hot||'#D9534F',lab:'Fg '+fN(W)}];
  fbd(x,B[0],C,{title:A?'القوى على العربة':'Forces on the cart',short:A?'القوى':'Forces',arf:A,hi:hi==='fbd',arrows:arr,net:'Fnet = '+(fn===0?'0':fN(Math.abs(fn))+(fn>0?' →':' ←'))});
  const duration=Math.max(TP,Math.ceil(S.t)),N=90,cur=[],full=[];for(let i=0;i<=N;i++){const t=S.t*i/N;cur.push([t,pm(t,P,S).v]);full.push(pm(duration*i/N,P,S).v)}
  graph(x,B[1],C,{title:A?'v (m/s) السرعة':'Velocity v (m/s)',short:'v (m/s)',arf:A,tr:duration,tstep:Math.max(1,Math.ceil(duration/6)),yr:range(full,true),hi:hi==='vt',lines:[{c:C.ok||'#1E8A55',pts:cur}],note:hi==='vt'?(A?'':'slope = ')+'a = '+n1(pm(S.t,P,S).a)+' m/s²':'',noteS:'a = '+n1(pm(S.t,P,S).a)});
  x.save();x.font='700 15px "IBM Plex Mono",monospace';x.fillStyle=C.ink;x.textAlign='left';if(V.w>=640){x.fillText('t = '+S.t.toFixed(2)+' s',12,22);x.font='600 12px "IBM Plex Mono",monospace';x.fillStyle=C.muted;x.fillText('m = '+P.m+' kg · x = '+n1(pm(S.t,P,S).x)+' m',12,40)}x.restore()},
 draw2d(x,V,C,S,P,hi){const wide=V.w>=640,R=wide?V.w-Math.min(330,V.w*.36)-30:V.w-12,L0=12,y=wide?V.h*.55:V.h*.72;
  const full=Array.from({length:41},(_,i)=>pm(Math.max(TP,S.t)*i/40,P,S).x);let a=Math.min(...full,0),b=Math.max(...full,0);if(b-a<16){const c=(a+b)/2;a=c-8;b=c+8}a-=3;b+=3;
  const X=v=>L0+(v-a)/(b-a)*(R-L0);x.fillStyle=alpha2(C.ink,.12);x.fillRect(L0,y+12,R-L0,10);x.fillStyle=C.muted;x.font='600 10px "IBM Plex Mono",monospace';x.textAlign='center';
  const st=Math.pow(10,Math.floor(Math.log10((b-a)/5))),step=(b-a)/st>25?st*5:(b-a)/st>10?st*2:st;for(let v=Math.ceil(a/step)*step;v<=b;v+=step)x.fillText(v.toFixed(0)+' m',X(v),y+36);
  const m=pm(S.t,P,S),[fa,fb]=pushF(S.t,P,S),cx=X(m.x);x.fillStyle=hi==='cart'?C.brass:C.accent;x.fillRect(cx-18,y-10,36,20);x.fillStyle=C.ink;[-10,10].forEach(w=>{x.beginPath();x.arc(cx+w,y+10,4,0,6.3);x.fill()});
  const ref=P.m<10?10:200;if(fa)arrow(x,cx-18-50*fa/ref-4,y-4,cx-20,y-4,C.a||'#2F6FD0');if(fb>0)arrow(x,cx-18-50*fb/ref-4,y+4,cx-20,y+4,C.brass||'#B8913A');if(fb<0)arrow(x,cx+18+50*-fb/ref+4,y,cx+20,y,C.brass||'#B8913A');
  if(P.pairs){if(fa)arrow(x,cx-25,y-32,cx-25-50*fa/ref,y-32,'#c2185b');if(fb)arrow(x,cx+(fb>0?-26:26),y-44,cx+(fb>0?-26:26)-50*fb/ref,y-44,'#c2185b')}
  if(fa+fb)arrow(x,cx,y-22,cx+Math.sign(fa+fb)*Math.min(70,14+56*Math.abs(fa+fb)/ref/2),y-22,C.hot||'#D9534F')},
 three:null};
const GP={};
PU.three={fov:m=>m==='ride'?70:45,
 build(TH,sc,S,C){lights(TH,sc);
  GP.floor=new TH.Mesh(new TH.PlaneGeometry(XP*2+80,60),new TH.MeshStandardMaterial({color:0xd8dcd6,roughness:1}));GP.floor.rotation.x=-Math.PI/2;GP.floor.position.y=-.02;sc.add(GP.floor);
  const lane=new TH.Mesh(new TH.PlaneGeometry(XP*2+10,1.6),new TH.MeshStandardMaterial({color:0xb7c0c4,roughness:.8}));lane.rotation.x=-Math.PI/2;lane.position.y=-.01;sc.add(lane);
  const tick=new TH.InstancedMesh(new TH.BoxGeometry(.05,.02,1.6),new TH.MeshBasicMaterial({color:0x7d878c}),Math.floor(2*XP)+1),m4=new TH.Matrix4();let k=0;for(let v=-XP;v<=XP;v+=1){m4.makeTranslation(v,0,0);tick.setMatrixAt(k++,m4)}sc.add(tick);
  for(let v=-XP;v<=XP;v+=5){const big=v%10===0,post=new TH.Mesh(new TH.BoxGeometry(.08,big?.9:.45,.08),new TH.MeshStandardMaterial({color:v===0?0xb8913a:0x8a949a}));post.position.set(v,big?.45:.22,-1.3);sc.add(post);
   if(big){const s=label3(TH,v+' m',C.dark?'#ffffff':'#13232b',.55);s.position.set(v,1.25,-1.3);sc.add(s)}}
  [-XP-.3,XP+.3].forEach(v=>{const w=new TH.Mesh(new TH.BoxGeometry(.3,1,2),new TH.MeshStandardMaterial({color:0x8a5a2b}));w.position.set(v,.5,0);sc.add(w)});
  const cart=new TH.Group();GP.body=new TH.Mesh(new TH.BoxGeometry(1.6,.6,1.0),new TH.MeshStandardMaterial({color:0x0a6a88,roughness:.45}));GP.body.position.y=.6;cart.add(GP.body);
  const wg=new TH.CylinderGeometry(.2,.2,.12,16),wm=new TH.MeshStandardMaterial({color:0x222222});GP.wheels=[];[[-.55,.45],[.55,.45],[-.55,-.45],[.55,-.45]].forEach(([a,b])=>{const w=new TH.Mesh(wg,wm);w.rotation.x=Math.PI/2;w.position.set(a,.2,b);cart.add(w);GP.wheels.push(w)});
  GP.mass=label3(TH,'50 kg','#13232b',.4);GP.mass.position.set(0,1.15,0);cart.add(GP.mass);GP.cart=cart;sc.add(cart);
  {const body=GP.body,wheels=GP.wheels.slice();ModelKit.mount(TH,'push-cart',()=>GP.body===body&&!!body.parent,parts=>{
   // Sculta cart: the bin keeps the lab's own material, so its colour and highlight stay the same. Each spinning wheel gets a copy of the model wheel.
   parts.bin.traverse(m=>{if(m.isMesh)m.material=body.material});body.geometry.dispose();body.geometry=new TH.BufferGeometry();
   ['bin','rim','chassis','bumpers'].forEach(n=>parts[n]&&cart.add(parts[n]));
   wheels.forEach(w=>{w.geometry=new TH.BufferGeometry();['wheel','hub','spokes'].forEach(n=>parts[n]&&w.add(parts[n].clone(true)))})})}
  GP.pa=person(TH,0x2f6fd0);GP.pb=person(TH,0xb8913a);sc.add(GP.pa);sc.add(GP.pb);
  const ar3=c=>{const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,c,.3,.2);sc.add(a);return a};
  GP.fa=ar3(0x2f6fd0);GP.fb=ar3(0xb8913a);GP.net=ar3(0xd9534f);GP.ra=ar3(0xc2185b);GP.rb=ar3(0xc2185b)},
 update(TH,S,P,C,hi,cm){const m=pm(S.t,P,S),T=S.segments[S.segments.length-1].until,rel=pm(Math.min(S.t,T),P,S).x,[fa,fb]=pushF(S.t,P,S),cx=m.x;
  GP.cart.position.x=cx;GP.cart.visible=cm!=='ride';GP.wheels.forEach(w=>w.rotation.y=-cx/.2);GP.body.material.color.set(hi==='cart'?(C.brass||'#B8913A'):'#0A6A88');relabel(GP.mass,(+P.m.toFixed(1))+' kg',C.dark?'#ffffff':'#13232b');
  GP.floor.material.color.set(C.dark?'#3a4146':'#d8dcd6');
  const px=m.on?cx:rel,both=P.fa>0&&P.fb>0;GP.pa.visible=P.fa>0;GP.pa.position.set(px-.8-.56,0,both?-.3:0);
  GP.pb.visible=P.fb!==0;if(P.fb>0){GP.pb.position.set(px-.8-.56,0,P.fa>0?.3:0);GP.pb.rotation.y=0}else{GP.pb.position.set(px+.8+.56,0,0);GP.pb.rotation.y=Math.PI}
  [GP.pa,GP.pb].forEach(p=>p.userData.cl.emissive&&p.userData.cl.emissive.setHex(hi==='people'?0x333300:0));
  const len=F=>Math.min(3.6,1.4*Math.abs(F)/(P.m<10?10:100));
  if(fa>0)setArrow(TH,GP.fa,cx-.8-len(fa),.75,both?-.3:0,1,0,len(fa));else GP.fa.visible=false;
  if(fb>0)setArrow(TH,GP.fb,cx-.8-len(fb),.75,P.fa>0?.3:0,1,0,len(fb));else if(fb<0)setArrow(TH,GP.fb,cx+.8+len(fb),.75,0,-1,0,len(fb));else GP.fb.visible=false;
  const fn=fa+fb;if(fn!==0&&cm!=='ride')setArrow(TH,GP.net,cx,1.35,0,Math.sign(fn),0,len(fn));else GP.net.visible=false;
  const sh=P.pairs;if(sh&&fa>0)setArrow(TH,GP.ra,px-.8-.56+.2,1.45,both?-.3:0,-1,0,len(fa));else GP.ra.visible=false;
  if(sh&&fb>0)setArrow(TH,GP.rb,px-.8-.56+.2,1.45,P.fa>0?.3:0,-1,0,len(fb));else if(sh&&fb<0)setArrow(TH,GP.rb,px+.8+.56-.2,1.45,0,1,0,len(fb));else GP.rb.visible=false},
 observer(S,P){const x=pm(S.t,P,S).x;return {pos:[x+1.5,5.5,11],look:[x+1.5,.6,0]}},
 zoom(S,P){const x=pm(S.t,P,S).x;return {pos:[x-1.6,2.6,6.4],look:[x-.3,.8,0]}},
 ride(S,P){const m=pm(S.t,P,S),d=m.v<-.01?-1:1;return {pos:[m.x-.2*d,1.45,0],look:[m.x+12*d,.6,0]}}};

const PU_SPEC={id:'push',lang:'en',cam:'observer',title:{en:'Pushing a cart',ar:'دفع عربة'},
 ui:{en:{ride:'Ride on the cart'},ar:{ride:'اركب العربة'}},
 alt:{en:'Two people push a cart on a long track. A free-body diagram shows the pushes, weight and normal force, and a graph shows velocity against time.',ar:'شخصان يدفعان عربة على مسار طويل، مع مخطط الجسم الحر للقوى ومنحنى السرعة مع الزمن.'},
 params:[{id:'fa',hero:true,label:{en:'Push A (to the right)',ar:'الدفع A (إلى اليمين)'},min:0,max:300,step:1,value:100,unit:'N'},
  {id:'fb',label:{en:'Push B (+ right, − left)',ar:'الدفع B (+ يمين، − يسار)'},min:-300,max:300,step:1,value:0,fmt:v=>v===0?'0 N':Math.abs(v)+' N '+(v>0?'→':'←')},
  {id:'m',label:{en:'Mass of the cart',ar:'كتلة العربة'},min:1,max:100,step:.5,value:50,unit:'kg'},
  {id:'toff',label:{en:'Push time',ar:'مدة الدفع'},min:.5,max:6,step:.5,value:6,fmt:(v,L)=>v>=6?(L==='ar'?'طوال الوقت':'the whole time'):v.toFixed(1)+' s'},
  {id:'pairs',label:{en:'Third-law partners',ar:'أزواج القانون الثالث'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'ظاهرة':'shown'):(L==='ar'?'مخفية':'hidden')}],
 elements:[{id:'cart',label:{en:'Cart',ar:'العربة'},note:{en:'The system we study, mass m. Its wheels roll freely, so we ignore friction.',ar:'النظام الذي ندرسه، كتلته m. عجلاته تدور بحرية، لذلك نهمل الاحتكاك.'}},
  {id:'people',label:{en:'Pushes A and B',ar:'الدفعان A و B'},note:{en:'Contact forces. The agents are the two people: blue = A, gold = B.',ar:'قوى تلامس. المؤثران هما الشخصان: الأزرق = A، والذهبي = B.'}},
  {id:'fbd',label:{en:'Free-body diagram',ar:'مخطط الجسم الحر'},note:{en:'Only the forces ON the cart: the pushes, weight Fg down and the normal force FN up. Fnet sets a = Fnet ÷ m.',ar:'القوى المؤثرة في العربة فقط: الدفعان، والوزن Fg للأسفل، والقوة العمودية FN للأعلى. Fnet تحدد a = Fnet ÷ m.'}},
  {id:'vt',label:{en:'v–t graph',ar:'منحنى السرعة والزمن'},note:{en:'Slope = acceleration. A flat line = constant velocity, even when the cart is moving.',ar:'الميل = التسارع. الخط الأفقي = سرعة ثابتة، حتى لو كانت العربة تتحرك.'}},
  {id:'pairs',label:{en:'Third-law pairs',ar:'أزواج القانون الثالث'},note:{en:'Pink arrows: the cart pushes back on each person with a force of the same size, in the opposite direction.',ar:'الأسهم الوردية: العربة تدفع كل شخص للخلف بقوة مساوية في المقدار ومعاكسة في الاتجاه.'}}],
 beats:[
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
 module:PU};

/* ======================= ELEVATOR ======================= */
function lY0(P){const a=P.acc,v=P.v0,f=t=>v*t+.5*a*t*t,ts=[0,TL];if(a!==0){const tv=-v/a;if(tv>0&&tv<TL)ts.push(tv)}const vals=ts.map(f),lo=Math.min(...vals),hi=Math.max(...vals);let y0=4-lo;if(y0+hi>HB-6)y0=HB-6-hi;return Math.max(.5,y0)}
function lm(t,P){const y0=lY0(P);return {y:Math.max(0,y0+P.v0*t+.5*P.acc*t*t),v:P.v0+P.acc*t,a:P.acc}}
const free=P=>P.acc<=-9.79, FNof=P=>free(P)?0:Math.max(0,P.m*(G+P.acc));
const LI={
 init(P){return {t:0,done:false}},
 onParam(id,v,S,P){S.t=0;S.done=false},
 step(dt,P,S,snd){if(S.done)return;S.t=Math.min(TL,S.t+dt);if(S.t>=TL){S.done=true;if(snd)snd.blip(300,.06,.03)}},
 readout(S,P,L){const A=ar(L),m=lm(S.t,P);return [[A?'الوزن الحقيقي Fg = mg':'Real weight Fg = mg',fN(P.m*G)],[A?'قراءة الميزان FN':'Scale reading FN',fN(FNof(P))],[A?'التسارع a (+ للأعلى)':'Acceleration a (+ up)',n1(P.acc)+' m/s²'],
  [A?'السرعة v (+ للأعلى)':'Velocity v (+ up)',n1(m.v)+' m/s'],[A?'Fnet = FN − Fg = ma':'Fnet = FN − Fg = ma',(P.m*P.acc<0?'−':'')+fN(Math.abs(P.m*P.acc))],[A?'الارتفاع':'Height',n1(m.y)+' m']]},
 badge(S,P,L){const A=ar(L);if(free(P))return A?'انعدام الوزن: الميزان يقرأ 0 N':'Weightless: the scale reads 0 N';if(P.acc>0)return A?'الميزان يقرأ أكثر من وزنك':'The scale reads more than your weight';if(P.acc<0)return A?'الميزان يقرأ أقل من وزنك':'The scale reads less than your weight';return A?'الميزان يقرأ وزنك الحقيقي':'The scale reads your real weight'},
 hud(x,V,C,S,P,L,hi){const A=ar(L),B=col2(V),W=P.m*G,FN=FNof(P),fn=FN-W;
  fbd(x,B[0],C,{title:A?'القوى عليك':'Forces on you',short:A?'القوى':'Forces',arf:A,hi:hi==='fbd',arrows:[{d:'u',F:FN,c:C.ok||'#1E8A55',lab:'FN '+fN(FN)},{d:'d',F:W,c:C.hot||'#D9534F',lab:'Fg '+fN(W)}],
   net:'Fnet = '+(Math.abs(fn)<.01?'0':fN(Math.abs(fn))+(fn>0?' ↑':' ↓'))});
  const cur=[[0,FN],[S.t,FN]],mx=Math.max(W,FN,1)*1.25;
  graph(x,B[1],C,{title:A?'FN (N) قراءة الميزان':'Scale reading (N)',short:'FN (N)',arf:A,tr:TL,tstep:.5,yr:[0,mx],hi:hi==='graph',lines:[{c:C.hot||'#D9534F',dash:[5,4],nodot:true,pts:[[0,W],[TL,W]]},{c:C.ok||'#1E8A55',pts:cur}],note:(A?'المتقطع = mg':'dashed = mg = ')+(A?'':fN(W)),noteS:'mg = '+fN(W)});
  x.save();if(V.w>=640){x.font='700 15px "IBM Plex Mono",monospace';x.fillStyle=C.ink;x.textAlign='left';x.fillText('t = '+S.t.toFixed(2)+' s',12,22);x.font='600 12px "IBM Plex Mono",monospace';x.fillStyle=C.muted;x.fillText('FN = m(g + a) = '+P.m+' × ('+G+' '+(P.acc<0?'−':'+')+' '+Math.abs(P.acc).toFixed(1)+')',12,40)}x.restore()},
 draw2d(x,V,C,S,P,hi){const wide=V.w>=640,top=wide?60:44+Math.min(110,V.h*.3),bot=V.h-30,cx=wide?(V.w-Math.min(330,V.w*.36))*.4:V.w*.5,sc=(bot-top)/HB,Y=v=>bot-v*sc;
  x.strokeStyle=alpha2(C.ink,.35);x.lineWidth=2;x.strokeRect(cx-40,top,80,bot-top);x.fillStyle=C.muted;x.font='600 10px "IBM Plex Mono",monospace';x.textAlign='right';for(let v=0;v<=HB;v+=8)x.fillText(v+' m',cx-46,Y(v)+3);
  const m=lm(S.t,P),h=Math.max(24,4*sc),y=Y(m.y);x.fillStyle=alpha2(C.accent||'#0A6A88',.25);x.strokeStyle=hi==='student'?C.brass:C.accent;x.lineWidth=2;x.fillRect(cx-36,y-h,72,h);x.strokeRect(cx-36,y-h,72,h);
  x.fillStyle=hi==='scale'?C.brass:C.ink;x.font='700 13px "IBM Plex Mono",monospace';x.textAlign='center';x.fillText(fN(FNof(P)),cx,y-6);
  if(P.acc)arrow(x,cx+52,y-h/2,cx+52,y-h/2-Math.sign(P.acc)*(12+Math.abs(P.acc)*3),C.a||'#2F6FD0')},
 three:null};
const GL={};
LI.three={fov:m=>m==='ride'?75:45,
 build(TH,sc,S,C){lights(TH,sc);GL.ground=new TH.Mesh(new TH.CircleGeometry(60,40),new TH.MeshStandardMaterial({color:0x9cbf86,roughness:1}));GL.ground.rotation.x=-Math.PI/2;sc.add(GL.ground);
  const pm_=new TH.MeshStandardMaterial({color:0x8a949a});[[-1.6,-1.6],[1.6,-1.6],[-1.6,1.6],[1.6,1.6]].forEach(([a,b])=>{const p=new TH.Mesh(new TH.BoxGeometry(.16,HB,.16),pm_);p.position.set(a,HB/2,b);sc.add(p)});
  const beam=new TH.InstancedMesh(new TH.BoxGeometry(3.2,.08,.1),new TH.MeshStandardMaterial({color:0xaab3b8}),(HB/4+1)*4),m4=new TH.Matrix4(),q=new TH.Quaternion(),s1=new TH.Vector3(1,1,1);let k=0;
  for(let f=0;f<=HB;f+=4){[[0,-1.6,0],[0,1.6,0],[-1.6,0,1],[1.6,0,1]].forEach(([a,b,r])=>{q.setFromAxisAngle(new TH.Vector3(0,1,0),r?Math.PI/2:0);m4.compose(new TH.Vector3(a,f,b),q,s1);beam.setMatrixAt(k++,m4)});
   if(f%8===0){const s=label3(TH,f+' m',C.dark?'#ffffff':'#13232b',.5);s.position.set(-2.2,f+.35,1.6);sc.add(s)}}sc.add(beam);
  const cab=new TH.Group(),wm=new TH.MeshStandardMaterial({color:0xdfe5e8,roughness:.7}),gm=new TH.MeshStandardMaterial({color:0x9fd3e6,transparent:true,opacity:.22,side:TH.DoubleSide});
  const fl=new TH.Mesh(new TH.BoxGeometry(2.6,.1,2.6),wm);cab.add(fl);const ce=fl.clone();ce.position.y=2.6;cab.add(ce);
  const bk=new TH.Mesh(new TH.BoxGeometry(2.6,2.6,.06),wm);bk.position.set(0,1.3,-1.27);cab.add(bk);[-1.27,1.27].forEach(x0=>{const w=new TH.Mesh(new TH.BoxGeometry(.06,2.6,2.6),gm);w.position.set(x0,1.3,0);cab.add(w)});
  GL.scale=new TH.Mesh(new TH.BoxGeometry(.55,.08,.42),new TH.MeshStandardMaterial({color:0x13232b}));GL.scale.position.set(0,.09,0);cab.add(GL.scale);
  GL.st=person(TH,0x0a6a88,true);GL.st.rotation.y=-Math.PI/2;GL.st.position.set(0,.13,0);cab.add(GL.st);
  GL.disp=label3(TH,'490 N','#ffffff',.5);GL.disp.position.set(-.82,2.25,-1.1);cab.add(GL.disp);GL.cab=cab;sc.add(cab);
  GL.cable=new TH.Mesh(new TH.CylinderGeometry(.03,.03,1,6),new TH.MeshStandardMaterial({color:0x333333}));sc.add(GL.cable);
  const ar3=c=>{const a=new TH.ArrowHelper(new TH.Vector3(0,1,0),new TH.Vector3(),1,c,.3,.2);sc.add(a);return a};GL.fn=ar3(0x1e8a55);GL.fg=ar3(0xd9534f);GL.acc=ar3(0x2f6fd0)},
 update(TH,S,P,C,hi,cm){const m=lm(S.t,P),y=m.y,W=P.m*G,FN=FNof(P);GL.cab.position.y=y;GL.ground.material.color.set(C.dark?'#3c4a3a':'#a9c495');
  GL.cable.visible=!free(P);const top=HB+.5,len=Math.max(.1,top-(y+2.65));GL.cable.scale.y=len;GL.cable.position.set(0,y+2.65+len/2,0);
  GL.st.userData.cl.color.set(hi==='student'?(C.brass||'#B8913A'):'#0A6A88');GL.scale.material.color.set(hi==='scale'?(C.brass||'#B8913A'):'#13232b');
  relabel(GL.disp,fN(FN),'#ffffff',hi==='scale'?'#B8913A':'#13232b');
  setArrow(TH,GL.fn,.42,y+.15,.3,0,1,1.2*FN/W);setArrow(TH,GL.fg,-.42,y+1.1,.3,0,-1,1.2);
  if(P.acc)setArrow(TH,GL.acc,1.9,y+1.3,.6,0,Math.sign(P.acc),.3+Math.abs(P.acc)*.12);else GL.acc.visible=false},
 observer(S,P){const y=lm(S.t,P).y;return {pos:[7,y+3.2,13],look:[0,y+1.3,0]}},
 zoom(S,P){const y=lm(S.t,P).y;return {pos:[2.3,y+1.7,3.6],look:[.2,y+1.0,0]}},
 ride(S,P){const y=lm(S.t,P).y;return {pos:[1.05,y+1.75,1.05],look:[-.35,y+1.05,-.5]}}};

const LI_SPEC={id:'lift',lang:'en',cam:'observer',title:{en:'Weight in an elevator',ar:'الوزن في المصعد'},
 ui:{en:{ride:'Ride in the elevator'},ar:{ride:'اركب المصعد'}},
 alt:{en:'A student stands on a scale inside an elevator in a tall shaft. The scale reading, a free-body diagram and a graph show apparent weight.',ar:'طالب يقف على ميزان داخل مصعد، مع قراءة الميزان ومخطط الجسم الحر ومنحنى الوزن الظاهري.'},
 params:[{id:'acc',hero:true,label:{en:'Acceleration (+ up)',ar:'التسارع (+ للأعلى)'},min:-9.8,max:5,step:.2,value:0,fmt:(v,L)=>v<=-9.79?'−9.8 m/s² ('+(L==='ar'?'سقوط حر':'free fall')+')':n1(v)+' m/s²'},
  {id:'v0',label:{en:'Starting velocity (+ up)',ar:'السرعة الابتدائية (+ للأعلى)'},min:-6,max:6,step:.5,value:0,unit:'m/s'},
  {id:'m',label:{en:'Your mass',ar:'كتلتك'},min:20,max:100,step:1,value:50,unit:'kg'}],
 elements:[{id:'student',label:{en:'You',ar:'أنت'},note:{en:'Two forces act on you: gravity pulls down (Fg = mg) and the scale pushes up (FN).',ar:'تؤثر فيك قوتان: الجاذبية تشدك للأسفل (Fg = mg) والميزان يدفعك للأعلى (FN).'}},
  {id:'scale',label:{en:'Scale',ar:'الميزان'},note:{en:'A scale shows how hard it pushes up on you. This is your apparent weight, FN.',ar:'يبيّن الميزان مقدار دفعه لك للأعلى، وهذا هو وزنك الظاهري FN.'}},
  {id:'fbd',label:{en:'Free-body diagram',ar:'مخطط الجسم الحر'},note:{en:'FN − Fg = ma. If a points up, FN is bigger than Fg. If a points down, FN is smaller.',ar:'FN − Fg = ma. إذا كان التسارع للأعلى تكون FN أكبر من Fg، وإذا كان للأسفل تكون أصغر.'}},
  {id:'graph',label:{en:'Scale reading',ar:'قراءة الميزان'},note:{en:'Solid line: what the scale reads. Dashed line: your real weight mg, which does not change.',ar:'الخط المتصل: قراءة الميزان. الخط المتقطع: وزنك الحقيقي mg الذي لا يتغير.'}}],
 beats:[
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
 module:LI};

/* ======================= FALLING AND DRAG ======================= */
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
 readout(S,P,L){const A=ar(L),nm=A?SETS[P.set].a:SETS[P.set].n,o=[0,1].map(i=>fobj(S.t,P,i));
  return [[A?'الزمن':'Time',S.t.toFixed(2)+' s'],[nm[0]+(A?': الارتفاع':': height'),o[0].y.toFixed(2)+' m'],[nm[0]+(A?': السرعة':': speed'),o[0].v.toFixed(2)+' m/s'],
   [nm[1]+(A?': الارتفاع':': height'),o[1].y.toFixed(2)+' m'],[nm[1]+(A?': السرعة':': speed'),o[1].v.toFixed(2)+' m/s'],[nm[0]+(A?': التسارع':': acceleration'),o[0].a.toFixed(1)+' m/s²']]},
 badge(S,P,L){const A=ar(L);if(S.t===0)return A?'ممسوكان: قوة اليد = الوزن':'Held still: hand force = weight';const o=[0,1].map(i=>fobj(S.t,P,i));
  if(o[0].land&&o[1].land){const d=Math.abs(landT(P,0)-landT(P,1));return d<.01?(A?'وصلا معًا':'They land together'):(A?'وصلا بفارق ':'Landed ')+d.toFixed(2)+(A?' s':' s apart')}
  if(P.air&&SETS[P.set].kind==='filter'&&!o[0].land&&o[0].v>.97*SETS[P.set].vt[0])return A?'السرعة الحدية: مقاومة الهواء = الوزن':'Terminal velocity: drag = weight';return ''},
 hud(x,V,C,S,P,L,hi){const A=ar(L),B=boxes(V,2),nm=A?SETS[P.set].a:SETS[P.set].n,o=[0,1].map(i=>fobj(S.t,P,i)),held=S.t===0;
  x.save();const b=B[0],sm=b.w<150;panel(x,b,C,hi==='forces',sm?(A?'القوى':'Forces'):(A?'الوزن والقوة للأعلى':'Weight and upward force'),A);
  const nums=b.w>=200,rowH=(b.h-22)/2,bw=b.w-16-(nums?64:0);o.forEach((q,i)=>{const y=b.y+20+i*rowH;x.fillStyle=C.ink;x.font='600 '+(sm?9:11)+'px '+(A?'system-ui':'"IBM Plex Mono",monospace');x.textAlign='left';x.fillText(nm[i],b.x+8,y+10);
   const up=held?q.Fg:q.Fd,bars=[[q.Fg,C.hot||'#D9534F','Fg'],[up,held?(C.brass||'#B8913A'):(C.ok||'#1E8A55'),held?(A?'اليد':'hand'):(A?'المقاومة':'drag')]],bh=Math.max(4,(rowH-18)/2-2);
   bars.forEach(([F,c,lab],j)=>{const yy=y+14+j*(bh+3);x.fillStyle=alpha2(C.ink,.08);x.fillRect(b.x+8,yy,bw,bh);x.fillStyle=c;x.fillRect(b.x+8,yy,bw*Math.min(1,F/q.Fg),bh);
    if(nums){x.fillStyle=C.muted;x.font='600 10px "IBM Plex Mono",monospace';x.textAlign='left';x.fillText(fN(F),b.x+12+bw,yy+bh-1)}})});x.restore();
  const te=Math.max(fEnd(P),.3),tr=niceT(te),N=90,ser=[[],[]],fullV=[0];for(let i=0;i<=N;i++){const t=S.t*i/N;[0,1].forEach(j=>ser[j].push([t,fobj(t,P,j).v]))}
  for(let i=0;i<=40;i++)[0,1].forEach(j=>fullV.push(fobj(te*i/40,P,j).v));
  graph(x,B[1],C,{title:A?'v (m/s) السرعة':'Speed v (m/s)',short:'v (m/s)',arf:A,tr,tstep:tr/5,yr:range(fullV,true),hi:hi==='vt',lines:[{c:C.a||'#2F6FD0',pts:ser[0]},{c:C.brass||'#B8913A',dash:[5,4],pts:ser[1]}],
   note:P.air&&SETS[P.set].kind==='filter'?(A?'':'terminal ≈ ')+SETS[P.set].vt[0].toFixed(1)+' / '+SETS[P.set].vt[1].toFixed(1)+' m/s':(P.air?'':(A?'':'slope = ')+'9.8 m/s²'),noteS:''});
  x.save();if(V.w>=640){x.font='700 15px "IBM Plex Mono",monospace';x.fillStyle=C.ink;x.textAlign='left';x.fillText('t = '+S.t.toFixed(2)+' s',12,22);x.font='600 12px '+(A?'system-ui':'"IBM Plex Mono",monospace');x.fillStyle=C.muted;x.fillText(P.air?(A?'يوجد هواء':'In air'):(A?'فراغ: لا يوجد هواء':'Vacuum: no air'),12,40)}x.restore()},
 draw2d(x,V,C,S,P,hi){const wide=V.w>=640,H=P.h0*1.15+.2,top=wide?50:44+Math.min(110,V.h*.3),bot=V.h-30,sc=(bot-top)/H,cx=wide?(V.w-Math.min(330,V.w*.36))*.45:V.w*.5,Y=v=>bot-v*sc;
  x.fillStyle=alpha2(C.ink,.1);x.fillRect(0,bot,V.w,V.h-bot);x.strokeStyle=C.muted;x.fillStyle=C.muted;x.lineWidth=1.5;x.beginPath();x.moveTo(cx-80,Y(0));x.lineTo(cx-80,Y(H));x.stroke();x.font='600 10px "IBM Plex Mono",monospace';x.textAlign='right';
  const st=H>6?1:.5;for(let v=0;v<=H+1e-9;v+=st){x.beginPath();x.moveTo(cx-86,Y(v));x.lineTo(cx-80,Y(v));x.stroke();x.fillText(v+' m',cx-90,Y(v)+3)}
  [0,1].forEach(i=>{const q=fobj(S.t,P,i),px=cx-25+i*50,py=Y(q.y);x.fillStyle=i?(C.brass||'#B8913A'):(C.a||'#2F6FD0');if(hi===(i?'objB':'objA'))x.fillStyle=C.accent;x.fillRect(px-9,py-(i?16:12),18,i?16:12);
   const s=30;arrow(x,px+14,py-8,px+14,py-8+s,C.hot||'#D9534F',2);const up=S.t===0?q.Fg:q.Fd;if(up>q.Fg*.03)arrow(x,px-14,py-8,px-14,py-8-s*up/q.Fg,S.t===0?(C.brass||'#B8913A'):(C.ok||'#1E8A55'),2)})},
 three:null};
function niceT(t){const s=[.5,1,1.5,2,2.5,3,4,5,10];for(const v of s)if(v>=t)return v;return Math.ceil(t)}
const GF={};
FA.three={fov:m=>m==='ride'?70:40,
 build(TH,sc,S,C){lights(TH,sc);GF.ground=new TH.Mesh(new TH.CircleGeometry(30,40),new TH.MeshStandardMaterial({color:0xcfd5d2,roughness:1}));GF.ground.rotation.x=-Math.PI/2;sc.add(GF.ground);
  const brass=new TH.MeshStandardMaterial({color:0xc9a04a,metalness:.7,roughness:.3}),paper=new TH.MeshStandardMaterial({color:0xf3efe6,roughness:.95,side:TH.DoubleSide});
  GF.b=[new TH.Mesh(new TH.CylinderGeometry(.07,.07,.1,24),brass),new TH.Mesh(new TH.CylinderGeometry(.07,.07,.3,24),brass)];
  GF.f=[new TH.Mesh(new TH.CylinderGeometry(.22,.11,.1,24,1,true),paper),new TH.Mesh(new TH.CylinderGeometry(.22,.11,.15,24,1,true),paper.clone())];GF.f[1].material.color.set(0xe2dccd);
  [...GF.b,...GF.f].forEach(m=>sc.add(m));
  GF.tube=new TH.Mesh(new TH.CylinderGeometry(1.05,1.05,1,40,1,true),new TH.MeshStandardMaterial({color:0x9fd3e6,transparent:true,opacity:.14,side:TH.DoubleSide,depthWrite:false}));sc.add(GF.tube);
  const ar3=c=>{const a=new TH.ArrowHelper(new TH.Vector3(0,-1,0),new TH.Vector3(),1,c,.15,.1);sc.add(a);return a};GF.wg=[ar3(0xd9534f),ar3(0xd9534f)];GF.up=[ar3(0x1e8a55),ar3(0x1e8a55)];
  GF.pole=null;GF.poleH=-1},
 update(TH,S,P,C,hi,cm){const sc=GF.ground.parent,H=Math.max(1,Math.ceil(P.h0+.3));GF.ground.material.color.set(C.dark?'#3a4146':'#cfd5d2');
  if(GF.poleH!==H){if(GF.pole)sc.remove(GF.pole);const g=new TH.Group(),p=new TH.Mesh(new TH.BoxGeometry(.05,H,.05),new TH.MeshStandardMaterial({color:0xffffff}));p.position.y=H/2;g.add(p);
   const mi=H<=3?.1:.5,lb=H<=3?.5:1;for(let v=0;v<=H+1e-9;v=+(v+mi).toFixed(2)){const big=Math.abs(v/lb-Math.round(v/lb))<1e-6,tk=new TH.Mesh(new TH.BoxGeometry(big?.22:.1,.012,.012),new TH.MeshStandardMaterial({color:big?0xb8913a:0x444444}));tk.position.set(big?.11:.05,v,0);g.add(tk);
    if(big){const s=label3(TH,v+' m',C.dark?'#ffffff':'#13232b',Math.max(.16,H/14));s.position.set(-.35,v,0);g.add(s)}}g.position.set(-1.0,0,0);sc.add(g);GF.pole=g;GF.poleH=H}
  GF.tube.visible=!P.air;GF.tube.scale.y=H+.3;GF.tube.position.y=(H+.3)/2;
  const kind=SETS[P.set].kind,objs=kind==='brass'?GF.b:GF.f;GF.b.forEach(m=>m.visible=kind==='brass');GF.f.forEach(m=>m.visible=kind==='filter');
  [0,1].forEach(i=>{const q=fobj(S.t,P,i),m=objs[i],hh=m.geometry.parameters.height/2,x0=i?.4:-.4;m.position.set(x0,q.y+hh,0);if(i===1&&cm==='ride')m.visible=false;
   if(m.material.emissive)m.material.emissive.setHex(hi===(i?'objB':'objA')?0x553300:0);
   const L=.32;setArrow(TH,GF.wg[i],x0+.26,q.y+hh,0,0,-1,q.land?0:L);const up=S.t===0?q.Fg:q.Fd;setArrow(TH,GF.up[i],x0-.26,q.y+hh,0,0,1,q.land?0:L*up/q.Fg);
   GF.up[i].setColor(new TH.Color(S.t===0?0xb8913a:0x1e8a55))})},
 observer(S,P){const H=Math.max(1,P.h0);return {pos:[H*.45+1.4,H*.6+.5,H*1.6+2.6],look:[0,H*.5,0]}},
 zoom(S,P){const y=fobj(S.t,P,0).y;return {pos:[.9,y+.45,1.7],look:[0,y+.05,0]}},
 ride(S,P){const y=fobj(S.t,P,1).y;return {pos:[.75,y+.18,.35],look:[-1.0,y+.05,0]}}};

const FA_SPEC={id:'fall',lang:'en',cam:'observer',title:{en:'Falling and drag',ar:'السقوط ومقاومة الهواء'},
 ui:{en:{ride:'Fall with it'},ar:{ride:'اسقط معه'}},
 alt:{en:'Two objects are dropped side by side next to a measuring pole, with bars for weight and drag and a speed–time graph.',ar:'جسمان يسقطان جنبًا إلى جنب بجانب عمود قياس، مع أعمدة للوزن ومقاومة الهواء ومنحنى السرعة مع الزمن.'},
 params:[{id:'set',hero:true,label:{en:'Objects',ar:'الأجسام'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'مرشّحات قهوة: 1 و 4':'coffee filters: 1 and 4'):(L==='ar'?'نحاس أصفر: 100.0 g و 300.0 g':'brass: 100.0 g and 300.0 g')},
  {id:'air',label:{en:'Air',ar:'الهواء'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'يوجد هواء':'air'):(L==='ar'?'لا يوجد (فراغ)':'none (vacuum)')},
  {id:'h0',label:{en:'Drop height',ar:'ارتفاع الإسقاط'},min:.5,max:10,step:.5,value:2,unit:'m'},
  {id:'slow',label:{en:'Speed of time',ar:'سرعة الزمن'},min:.25,max:1,step:.25,value:1,fmt:(v,L)=>v===1?(L==='ar'?'حقيقي':'real'):'× '+v}],
 elements:[{id:'objA',label:{en:'Object A (left)',ar:'الجسم A (يسار)'},note:{en:'The lighter object: 100.0 g of brass or one coffee filter.',ar:'الجسم الأخف: 100.0 g من النحاس الأصفر أو مرشّح قهوة واحد.'}},
  {id:'objB',label:{en:'Object B (right)',ar:'الجسم B (يمين)'},note:{en:'The heavier object: 300.0 g of brass or four coffee filters stacked together.',ar:'الجسم الأثقل: 300.0 g من النحاس الأصفر أو أربعة مرشّحات قهوة معًا.'}},
  {id:'forces',label:{en:'Force bars',ar:'أعمدة القوى'},note:{en:'Red: weight Fg = mg. Gold: the hand before the drop. Green: air drag while falling.',ar:'الأحمر: الوزن Fg = mg. الذهبي: اليد قبل الإسقاط. الأخضر: مقاومة الهواء أثناء السقوط.'}},
  {id:'vt',label:{en:'v–t graph',ar:'منحنى السرعة والزمن'},note:{en:'No air: a straight line, slope 9.8 m/s². In air: it bends and levels off at the terminal velocity.',ar:'بلا هواء: خط مستقيم ميله 9.8 m/s². في الهواء: ينحني ثم يصبح أفقيًا عند السرعة الحدية.'}}],
 beats:[
  {label:{en:'Weight: Fg = mg',ar:'الوزن: Fg = mg'},cam:'observer',reset:true,set:{set:0,air:0,h0:2,slow:1},play:false,focus:'forces',
   caption:{en:'Two brass cylinders, 100.0 g and 300.0 g, held still. Fg = mg: 0.1000 × 9.8 = 0.98 N and 0.3000 × 9.8 = 2.9 N. To hold each one still, the hand pushes up with the same force: 0.98 N and 2.9 N. Press play to drop them.',ar:'أسطوانتان من النحاس كتلتاهما 100.0 g و 300.0 g ممسوكتان دون حركة. Fg = mg: 0.1000 × 9.8 = 0.98 N و 0.3000 × 9.8 = 2.9 N. لإمساك كل منهما تدفع اليد للأعلى بالقوة نفسها: 0.98 N و 2.9 N. اضغط تشغيل لإسقاطهما.'}},
  {label:{en:'Dropped: same acceleration',ar:'الإسقاط: التسارع نفسه'},cam:'observer',reset:true,set:{set:0,air:0,h0:2,slow:.5},play:false,focus:'vt',
   caption:{en:"Which cylinder will land first in a vacuum? Press Play to drop them together.",ar:"أيّ الأسطوانتين تصل أولًا في الفراغ؟ اضغط تشغيل لإسقاطهما معًا."}},
  {label:{en:'Coffee filters in air',ar:'مرشّحات القهوة في الهواء'},cam:'observer',reset:true,set:{set:1,air:1,h0:2,slow:.5},play:true,focus:'forces',
   caption:{en:'Paper coffee filters feel air drag, and drag grows as they speed up. One filter soon falls at about 1.0 m/s. Four filters have four times the weight, so they fall faster, about 2.0 m/s. One lands after 2.1 s, four after 1.1 s.',ar:'تتأثر مرشّحات القهوة الورقية بمقاومة الهواء، وتزداد المقاومة كلما زادت سرعتها. يسقط المرشّح الواحد سريعًا بنحو 1.0 m/s. أما أربعة مرشّحات فوزنها أربعة أضعاف فتسقط أسرع، بنحو 2.0 m/s. يصل الواحد بعد 2.1 s والأربعة بعد 1.1 s.'}},
  {label:{en:'Terminal velocity',ar:'السرعة الحدية'},cam:'zoom',reset:true,set:{set:1,air:1,h0:2,slow:.5},play:true,focus:'vt',
   caption:{en:'Watch the bars: drag grows until it equals the weight. Then Fnet = 0, so a = 0 and the filter falls at a steady speed: the terminal velocity. The v–t graph becomes flat.',ar:'راقب الأعمدة: تزداد مقاومة الهواء حتى تساوي الوزن. عندها Fnet = 0، إذن a = 0 ويسقط المرشّح بسرعة ثابتة هي السرعة الحدية. يصبح منحنى v–t أفقيًا.'}},
  {label:{en:'No air: together again',ar:'بلا هواء: معًا من جديد'},cam:'observer',reset:true,set:{set:1,air:0,h0:2,slow:1},play:true,focus:'vt',
   caption:{en:'Take the air away (a vacuum tube): no drag, so one filter and four filters fall together at 9.8 m/s² and land after 0.64 s, like the hammer and feather on the Moon.',ar:'أزل الهواء (أنبوب مفرّغ): لا توجد مقاومة، فيسقط المرشّح الواحد والأربعة معًا بتسارع 9.8 m/s² ويصلان بعد 0.64 s، مثل المطرقة والريشة على القمر.'}}],
 module:FA};

/* ---------- challenge (Inspire Physics M4; first draft by ChatGPT, checked by Claude) ---------- */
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

/* ---------- draw, start ---------- */
const benchControls={
 push:{fields:['fa','fb'],observe:(s,p,L)=>{const m=pm(s.t,p,s);return (ar(L)?'المحصلة':'Net force')+' '+n1(m.a*p.m)+' N · '+(ar(L)?'السرعة المتجهة':'Velocity')+' '+n1(m.v)+' m/s'},buttons:[{id:'fb',en:'Reverse B',ar:'اعكس اتجاه B',value:P=>P.fb?-P.fb:-P.fa},{id:'fb',en:'Balance A',ar:'وازن دفع A',value:P=>-P.fa}]},
 lift:{fields:['acc'],observe:(s,p,L)=>(ar(L)?'السرعة المتجهة':'Velocity')+' '+n1(lm(s.t,p).v)+' m/s · '+(ar(L)?'الميزان':'Scale')+' '+fN(FNof(p))},
 fall:{fields:['air','slow']}
};
function drawAll(){if(!C.ink)readColors();
 [['push','__fo1',PU_SPEC,'#p-push'],['lift','__fo2',LI_SPEC,'#p-lift'],['fall','__fo3',FA_SPEC,'#p-fall']].forEach(([t,k,sp,el])=>{if(tab===t){if(!window[k])window[k]=MechanicsBench.mount($(el),sp,benchControls[t]);window[k].setActive(true)}else if(window[k])window[k].setActive(false)})}
addEventListener('resize',drawAll);
readColors();nextQ();themeLabel();drawAll();
