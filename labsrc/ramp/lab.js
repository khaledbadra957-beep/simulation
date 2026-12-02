/* =========================================================
   RAMP AND FRICTION (Inspire Physics G10, Module 5)
   Floor: friction opposes slip. Ramp x is positive uphill.
   Vector angles are measured counterclockwise from +x.
   OWN NUMBERS: control ranges, demo settings marked below, and drawing geometry.
   ========================================================= */
const ar=L=>L==='ar';
function alpha2(c,a){const s=(c||'#888').trim().replace('#','');if(!/^[0-9a-f]{6}$/i.test(s))return c;const n=parseInt(s,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
function fN(v){const a=Math.abs(v);return a<1e-9?'0 N':(a<.1?v.toPrecision(2):a<10?v.toFixed(2):a<100?v.toFixed(1):v.toFixed(0)).replace(/^-/,'−')+' N'}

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
 if(!sm||o.xlabel){x.textAlign='center';for(let t=0;t<=o.tr+1e-9;t+=o.tstep*(sm?4:2))x.fillText(+t.toFixed(2)+'',X(t),gy+gh+12);x.textAlign='right';x.fillText(o.xlabel||'t (s)',gx+gw,gy-4)}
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
function setArrow(TH,A,x,y,z,dx,dy,L){if(L<=.02){A.visible=false;return}A.visible=true;A.position.set(x,y,z);A.setDirection(new TH.Vector3(dx,dy,0));A.setLength(L,Math.min(.35,L*.4),Math.min(.25,L*.3))}

const G=9.8, rad=v=>v*Math.PI/180, deg=v=>v*180/Math.PI;
const bi=(en,ar)=>({en,ar}), tr=(L,en,arabic)=>ar(L)?arabic:en;
const qn=(n,d=2)=>(Math.abs(n)<.5*10**-d?0:n).toFixed(d).replace('-', '−');
const read=(L,en,arabic,value)=>[tr(L,en,arabic),value];
const scene=(label,cam,set,play,focus,caption,act)=>({label,cam,reset:true,set,play,focus,caption,act});
const element=(id,label,note)=>({id,label,note});
const slider=(id,label,min,max,step,value,unit,hero=false)=>({id,label,min,max,step,value,unit,hero});
const surfaceRows=[
 [bi('Cast iron / cast iron','حديد زهر على حديد زهر'),1.1,.15,0x667780],
 [bi('Glass / glass','زجاج على زجاج'),.94,.4,0x83aebb],
 [bi('Leather / oak','جلد على بلوط'),.61,.52,0x99754d],
 [bi('Nonstick / steel','طلاء مانع للالتصاق على فولاذ'),.04,.04,0x9ca9b2],
 // OWN NUMBERS: μs for Examples 3–4 is illustrative. The box starts in motion.
 [bi('Book example box','صندوق المثال'),.30,.20,0xa39575]
];
const forcesColor=C=>({push:C.a||'#2F6FD0',friction:C.brass||'#B8913A',normal:C.ok||'#1E8A55',weight:C.hot||'#D9534F'});
const movingState=()=>({t:0,x:0,v:0,sweep:false,done:false,wasSliding:false});
function slipCue(S,sliding,sound){
 if(sliding&&!S.wasSliding&&sound)sound.blip(480,.08,.04);
 S.wasSliding=sliding;
}
function advance(S,dt,a){
 let d=dt;
 if(a<0&&S.v+a*dt<0)d=S.v/-a;
 S.x+=S.v*d+.5*a*d*d;
 S.v=Math.max(0,S.v+a*d);
}
function floorForces(S,P){
 const [,ms,mk]=surfaceRows[P.surface],N=P.mass*G,limit=ms*N,K=mk*N;
 const sliding=S.v>0||P.push>limit;
 const f=sliding?K:P.push;
 return {N,limit,K,sliding,f,a:Math.abs(P.push-f)<1e-9?0:(P.push-f)/P.mass};
}
function floorGraph(x,B,C,S,P,L,hi){
 const {limit,K,f}=floorForces(S,P), colors=forcesColor(C);
 if(P.data){
  // Table 1 gives two measured endpoints. The dashed origin line uses the full stack ratio.
  graph(x,B,C,{title:tr(L,'Sandpaper: friction (N)','ورق الصنفرة: الاحتكاك (N)'),short:tr(L,'Sandpaper (N)','الصنفرة (N)'),arf:ar(L),tr:8,tstep:1,yr:[0,4.5],hi:hi==='graph',xlabel:'FN (N)',
   lines:[{c:colors.friction,pts:[[0,0],[7.84,4.0]],dash:[4,3],nodot:true},{c:colors.push,pts:[[.98,.53]]},{c:colors.push,pts:[[7.84,4.0]]}]});
  return;
 }
 const max=Math.ceil(Math.max(P.push,limit)*1.2/20)*20||20, top=Math.max(1,limit,K,f)*1.12;
 graph(x,B,C,{title:tr(L,'Friction vs push (N)','الاحتكاك مقابل الدفع (N)'),short:tr(L,'Friction (N)','الاحتكاك (N)'),arf:ar(L),tr:max,tstep:max/4,yr:[0,top],hi:hi==='graph',xlabel:tr(L,'Push (N)','الدفع (N)'),
  lines:[{c:colors.friction,pts:[[0,0],[limit,limit]]},{c:colors.push,pts:[[0,K],[limit,K]],dash:[4,3],nodot:true},{c:colors.push,pts:[[limit,K],[max,K]],nodot:true},{c:C.ink,pts:[[P.push,f]]}]});
}
const FLOOR={
 init(P){return {...movingState(),v:P.speed}},
 onParam(id,v,S,P){
  if(id==='data')return;
  if(S.done||id==='speed')Object.assign(S,FLOOR.init(P));
  S.sweep=false;
 },
 act(id,S){S.sweep=id==='sweep'},
 sync(S,P,set){
  const push=Math.min(45,Math.round(20+S.t*12));
  if(S.sweep&&P.push!==push)set('push',push);
 },
 step(dt,P,S,sound){
  if(S.done)return;
  const d=Math.min(dt,4-S.t);
  const q=floorForces(S,P);
  slipCue(S,q.sliding,sound);
  advance(S,d,q.a);
  S.t+=d;S.done=S.t>=4;
 },
 badge(S,P,L){
  if(P.data)return tr(L,'Table 1: two measured points','الجدول 1: نقطتان من القياسات');
  return floorForces(S,P).sliding?tr(L,'Sliding · kinetic friction','انزلاق · احتكاك حركي'):tr(L,'At rest · static friction','سكون · احتكاك سكوني');
 },
 readout(S,P,L){
  const q=floorForces(S,P),[,ms,mk]=surfaceRows[P.surface];
  if(P.data)return [read(L,'1 block','قطعة واحدة','0.98 N → 0.53 N'),read(L,'8 blocks','ثماني قطع','7.84 N → 4.0 N'),read(L,'Approx. slope','الميل التقريبي','0.51')];
  return [read(L,'Static / kinetic','السكوني / الحركي',ms+' / '+mk),read(L,'Normal force FN','القوة العمودية FN',fN(q.N)),read(L,'Friction','الاحتكاك',fN(q.f)),read(L,'Static limit','حد الاحتكاك السكوني',fN(q.limit)),read(L,'Net force','القوة المحصلة',fN(P.push-q.f)),read(L,'Acceleration','التسارع',qn(q.a)+' m/s²'),read(L,'Speed','السرعة',qn(S.v)+' m/s')];
 },
 hud(x,V,C,S,P,L,hi){
  const B=col2(V),q=floorForces(S,P),c=forcesColor(C);
  fbd(x,B[0],C,{title:tr(L,'Forces on the box','القوى على الصندوق'),short:tr(L,'Forces','القوى'),arf:ar(L),hi:hi==='forces',net:'Fnet = '+fN(P.push-q.f),
   arrows:[{d:'r',F:P.push,c:c.push,lab:'Fpush'},{d:'l',F:q.f,c:c.friction,lab:'Ff'},{d:'u',F:q.N,c:c.normal,lab:'FN'},{d:'d',F:q.N,c:c.weight,lab:'Fg'}]});
  floorGraph(x,B[1],C,S,P,L,hi);
 },
 draw2d(x,V,C,S,P){
  const w=V.w>=640?V.w*.62:V.w, y=V.h*(V.w>=640?.70:.81), u=w*(.46+.27*Math.tanh(S.x/8));
  x.fillStyle=alpha2(C.muted,.25);x.fillRect(12,y,w-24,14);
  x.fillStyle=C.accent;x.fillRect(u,y-36,47,36);
  x.strokeStyle=C.ink;x.lineWidth=5;x.beginPath();x.moveTo(u-34,y);x.lineTo(u-31,y-31);x.lineTo(u-17,y-22);x.lineTo(u,y-23);x.stroke();
  x.fillStyle=C.ink;x.beginPath();x.arc(u-31,y-43,7,0,2*Math.PI);x.fill();
  if(P.push)arrow(x,u-16,y-55,u+22,y-55,forcesColor(C).push);
 }
};
const floorSet=(push,mass,surface,speed=0,data=0)=>({push,mass,surface,speed,data});
const FLOOR_SPEC={id:'floor',lang:'en',cam:'observer',title:bi('Friction on a floor','الاحتكاك على سطح أفقي'),
 ui:{en:{ride:'Follow the box'},ar:{ride:'تتبّع الصندوق'}},
 alt:bi('A person pushes a box. The diagram shows four forces. The graph compares friction and push.','يدفع شخص صندوقًا. يبيّن مخطط القوى أربع قوى، ويقارن الرسم بين الاحتكاك والدفع.'),
 params:[slider('push',bi('Push','الدفع'),0,400,1,20,'N',true),slider('mass',bi('Box mass','كتلة الصندوق'),1,35,.5,5,'kg'),
  {...slider('surface',bi('Surfaces','السطحان'),0,4,1,2,''),fmt:(v,L)=>surfaceRows[v][0][L]},
  slider('speed',bi('Start speed','السرعة الابتدائية'),0,3,.1,0,'m/s'),
  {...slider('data',bi('Graph','الرسم البياني'),0,1,1,0,''),fmt:(v,L)=>v?tr(L,'Sandpaper data','بيانات ورق الصنفرة'):tr(L,'Friction vs push','الاحتكاك مقابل الدفع')}],
 elements:[element('forces',bi('Force diagram','مخطط القوى'),bi('Normal force balances weight. Friction points left.','توازن القوة العمودية الوزن. ويتجه الاحتكاك يسارًا.')),
  element('graph',bi('Friction graph','منحنى الاحتكاك'),bi('Static friction rises to μs FN. The sliding value is μk FN. The dashed part applies only while sliding.','يزداد الاحتكاك السكوني حتى μs FN. وعند الانزلاق يكون الاحتكاك μk FN. الجزء المتقطع ينطبق أثناء الانزلاق فقط.'))],
 beats:[
  // OWN NUMBERS: gentle push and automatic sweep on leather / oak.
  scene(bi('Push gently','ادفع برفق'),'zoom',floorSet(20,5,2),false,'forces',bi('The box stays still. Static friction matches the 20 N push.','يبقى الصندوق ساكنًا. يساوي الاحتكاك السكوني قوة الدفع 20 N.')),
  scene(bi('Push until it slips','ادفع حتى ينزلق'),'observer',floorSet(20,5,2),true,'graph',bi('Watch the push grow. Near 30 N the box slips, and friction drops to about 25 N.','راقب زيادة قوة الدفع. قرب 30 N ينزلق الصندوق ويقل الاحتكاك إلى نحو 25 N.'),'sweep'),
  scene(bi('Example 3 · Steady speed','المثال 3 · سرعة ثابتة'),'ride',floorSet(49,25,4,1),true,'forces',bi('The 25.0 kg box is already sliding at 1.0 m/s. FN = 245 N. The 49 N push balances friction.','ينزلق صندوق كتلته 25.0 kg بسرعة 1.0 m/s. القوة العمودية 245 N. يوازن الدفع 49 N قوة الاحتكاك.')),
  scene(bi('Example 4 · Double the push','المثال 4 · ضاعف الدفع'),'observer',floorSet(98,25,4,1),true,'forces',bi('Friction stays at 49 N. Net force = 98 − 49 = 49 N. Acceleration is 49 ÷ 25.0 ≈ 2.0 m/s².','يبقى الاحتكاك 49 N. القوة المحصلة 49 N، والتسارع 49 ÷ 25.0 ≈ 2.0 m/s².')),
  // OWN NUMBERS: nonstick demonstration box mass and push.
  scene(bi('Nonstick surface','سطح مانع للالتصاق'),'zoom',floorSet(20,5,3),true,'graph',bi('Here μs = μk = 0.04. The box slips easily, and there is no drop in friction at the limit.','هنا μs = μk = 0.04. ينزلق الصندوق بسهولة، ولا ينخفض الاحتكاك عند حد السكون.')),
  scene(bi('Table 1 · Sandpaper','الجدول 1 · ورق الصنفرة'),'observer',floorSet(20,5,2,0,1),false,'graph',bi('The dots are the two given measurements. The dashed line through zero gives μk ≈ 0.51.','تمثل النقطتان القياسين المعطيين. يعطي الخط المتقطع المار بالأصل μk ≈ 0.51.'))],
 module:FLOOR};

const rampRows=[
 // OWN NUMBERS: surfaces for the crate and the tilt trial, and μs for the slide.
 [bi('562 N crate','صندوق وزنه 562 N'),562/G,.61,.52],
 [bi('Tilt trial','تجربة إمالة اللوح'),5,Math.tan(rad(19)),.23],
 [bi('Ichiko · 45 kg','إيتشيكو · 45 kg'),45,.30,.23]
];
function rampForces(S,P){
 const [,m,ms,mk]=rampRows[P.object],theta=rad(P.angle),W=P.object===0?562:m*G;
 const parallel=-W*Math.sin(theta),N=W*Math.cos(theta),limit=ms*N,K=mk*N,sliding=S.v>0||-parallel>limit+1e-9;
 const f=sliding?K:-parallel;
 return {theta,W,parallel,N,limit,f,sliding,a:(-parallel-f)/m,phi:deg(Math.atan(ms))};
}
function inclineDiagram(x,B,C,q,L,hi){
 const c=forcesColor(C),r=Math.min(B.w*.18,B.h*.24),cx=B.x+B.w*.48,cy=B.y+B.h*.43,s=Math.sin(q.theta),co=Math.cos(q.theta);
 const axis=(dx,dy)=>arrow(x,cx,cy,cx+dx*r*1.18,cy+dy*r*1.18,C.muted,1);
 x.save();panel(x,B,C,hi,tr(L,'Weight components','مركبتا الوزن'),ar(L));
 axis(co,-s);axis(-s,-co);
 const px=cx-r*s*co,py=cy+r*s*s;
 if(q.theta>0)arrow(x,cx,cy,px,py,c.push);
 arrow(x,px,py,cx,cy+r,c.friction);
 arrow(x,cx,cy,cx,cy+r,c.weight);
 x.font='700 12px "IBM Plex Mono",monospace';x.textAlign='left';x.fillStyle=C.muted;
 x.fillText('+x',cx+co*r+4,cy-s*r-4);x.fillText('+y',cx-s*r-20,cy-co*r-4);
 x.fillStyle=c.weight;x.fillText('Fg',cx+6,cy+r+2);
 x.fillStyle=c.push;x.textAlign='left';x.fillText('Fx '+fN(q.parallel),B.x+6,B.y+B.h-8);
 x.fillStyle=c.friction;x.textAlign='right';x.fillText('Fy '+fN(-q.N),B.x+B.w-6,B.y+B.h-8);x.restore();
}
const RAMP={
 init:movingState,
 onParam(id,v,S){Object.assign(S,movingState())},
 act(id,S){S.sweep=id==='tilt'},
 sync(S,P,set){
  const angle=Math.min(21,Math.round((17+S.t)*10)/10);
  if(S.sweep&&P.angle!==angle)set('angle',angle);
 },
 step(dt,P,S,sound){
  if(S.done)return;
  const d=Math.min(dt,(S.sweep?4:1)-S.t);
  const q=rampForces(S,P);
  slipCue(S,q.sliding,sound);
  advance(S,d,q.a);
  S.t+=d;S.done=S.t>=(S.sweep?4:1);
 },
 badge(S,P,L){
  const q=rampForces(S,P);
  return q.sliding?tr(L,'Sliding downhill','انزلاق إلى أسفل المنحدر'):tr(L,'Held by static friction','الاحتكاك السكوني يمنع الانزلاق');
 },
 readout(S,P,L){
  const q=rampForces(S,P);
  return [read(L,'Along ramp Fx','على امتداد المنحدر Fx',fN(q.parallel)),read(L,'Across ramp Fy','عموديًا على المنحدر Fy',fN(-q.N)),read(L,'Normal force FN','القوة العمودية FN',fN(q.N)),read(L,'Friction uphill','الاحتكاك نحو الأعلى',fN(q.f)),read(L,'Slip angle φ','زاوية بدء الانزلاق φ',qn(q.phi,1)+'°'),read(L,'Time','الزمن',qn(S.t,1)+' s'),read(L,'Downhill speed','السرعة نحو الأسفل',qn(S.v,1)+' m/s')];
 },
 hud(x,V,C,S,P,L,hi){const q=rampForces(S,P),B=col2(V),c=forcesColor(C);
  inclineDiagram(x,B[0],C,q,L,hi==='components');
  fbd(x,B[1],C,{title:tr(L,'Forces in tilted axes','القوى على المحاور المائلة'),short:tr(L,'Tilted forces','القوى المائلة'),arf:ar(L),hi:hi==='forces',net:'ΣFx = '+fN(q.parallel+q.f),
   arrows:[{d:'r',F:q.f,c:c.friction,lab:'Ff'},{d:'l',F:-q.parallel,c:c.push,lab:'Fx'},{d:'u',F:q.N,c:c.normal,lab:'FN'},{d:'d',F:q.N,c:c.weight,lab:'Fy'}]});
 },
 draw2d(x,V,C,S,P){
  const q=rampForces(S,P),w=V.w>=640?V.w*.58:V.w, y=V.h*(V.w>=640?.86:.92),len=Math.min(w*.76,V.h*.46/Math.max(.1,Math.sin(q.theta))), ox=w*.12;
  x.save();x.translate(ox,y);x.rotate(-q.theta);x.fillStyle=alpha2(C.muted,.45);x.fillRect(0,0,len,10);
  const dx=len*(.80-Math.min(.62,S.x/7));
  x.fillStyle=C.accent;x.fillRect(dx-14,-28,28,28);
  if(P.object===2){x.fillStyle=C.ink;x.beginPath();x.arc(dx,-33,7,0,Math.PI*2);x.fill();}
  x.restore();
 }
};
const RAMP_SPEC={id:'ramp',lang:'en',cam:'observer',title:bi('Forces on a ramp','القوى على سطح مائل'),ui:{en:{ride:'Follow the slide'},ar:{ride:'تتبّع الانزلاق'}},
 alt:bi('A ramp with weight arrows and a diagram with tilted axes. Positive x is uphill.','منحدر مع أسهم الوزن ومخطط بمحاور مائلة. الاتجاه الموجب للمحور x نحو أعلى المنحدر.'),
 params:[slider('angle',bi('Ramp angle','زاوية المنحدر'),0,50,.1,30,'°',true),
  {...slider('object',bi('Object','الجسم'),0,2,1,0,''),fmt:(v,L)=>rampRows[v][0][L]}],
 elements:[element('components',bi('Weight components','مركبتا الوزن'),bi('+x points uphill. Fx = −Fg sin θ and Fy = −Fg cos θ.','المحور x الموجب نحو أعلى المنحدر. Fx = −Fg sin θ و Fy = −Fg cos θ.')),
  element('forces',bi('Tilted force diagram','مخطط القوى بالمحاور المائلة'),bi('The normal force balances the across-ramp part of weight. Friction acts uphill.','توازن القوة العمودية مركبة الوزن العمودية على المنحدر. ويتجه الاحتكاك إلى أعلى المنحدر.'))],
 beats:[
  scene(bi('Example 5 · Crate','المثال 5 · الصندوق'),'observer',{angle:30,object:0},false,'components',bi('For the 562 N crate at 30.0°, Fx = −281 N and Fy ≈ −487 N.','لصندوق وزنه 562 N عند زاوية 30.0°، تكون Fx = −281 N و Fy ≈ −487 N.')),
  // OWN NUMBERS: the illustrative trial slips just above 19°, within the given range.
  scene(bi('Find the slip angle','أوجد زاوية بدء الانزلاق'),'zoom',{angle:17,object:1},true,'forces',bi('Raise the board slowly. In this trial the box slips just above 19°. So μs = tan 19° ≈ 0.34.','ارفع اللوح ببطء. في هذه التجربة ينزلق الصندوق بعد تجاوز 19° بقليل. إذن μs = tan 19° ≈ 0.34.'),'tilt'),
  scene(bi('Example 6 · Ichiko slides','المثال 6 · انزلاق إيتشيكو'),'ride',{angle:27,object:2},true,'forces',bi('Ichiko starts from rest on a 27° slide. With μk = 0.23, her speed after 1.0 s is 2.4 m/s.','تبدأ إيتشيكو من السكون على منحدر زاويته 27°. عند μk = 0.23 تبلغ سرعتها 2.4 m/s بعد 1.0 s.')),
  // OWN NUMBERS: steeper comparison angle.
  scene(bi('Steeper is faster','منحدر أشد وسرعة أكبر'),'observer',{angle:35,object:2},true,'components',bi('At 35°, she reaches about 3.8 m/s after 1.0 s. The downhill part of her weight is larger.','عند 35° تبلغ سرعتها نحو 3.8 m/s بعد 1.0 s. مركبة الوزن في اتجاه أسفل المنحدر أكبر.'))],
 module:RAMP};

/* ---------- Side, close and follow cameras ---------- */
function solid(TH,w,h,d,color){
 return new TH.Mesh(new TH.BoxGeometry(w,h,d),new TH.MeshStandardMaterial({color,roughness:.75}));
}
function modelScene(ramp){
 let model;
 return {
  fov:mode=>mode==='ride'?58:45,
  build(TH,sc){
   if(!model){
    const root=new TH.Group();lights(TH,root);
    const base=solid(TH,32,.22,14,0xb6c5c6);base.position.y=-.18;root.add(base);
    const track=new TH.Group();root.add(track);
    let support;
    if(ramp){
     const profile=new TH.Shape();
     profile.moveTo(0,0);profile.lineTo(10,0);profile.lineTo(10,10);profile.closePath();
     support=new TH.Mesh(new TH.ExtrudeGeometry(profile,{depth:2.65,bevelEnabled:false}),new TH.MeshStandardMaterial({color:0x71898a,roughness:.9}));
     support.position.z=-1.325;root.add(support);
    }
    const bed=solid(TH,ramp?10:25,.18,3,0x839a9e);bed.position.set(ramp?5:3,-.09,0);track.add(bed);
    const marks=[];
    for(let i=ramp?0:-9;i<=(ramp?10:15);i++){
     const mark=solid(TH,.025,.014,2.95,0xd1d9d8);mark.position.set(i,.01,0);track.add(mark);
     marks.push(mark);
    }
    const unit=new TH.Group();track.add(unit);
    const crate=solid(TH,1.05,.78,.91,0x0a6a88);crate.position.y=.39;unit.add(crate);
    for(const side of [-1,1]){
     const stripe=solid(TH,.12,.8,.93,0x4a8998);stripe.position.set(side*.32,.4,0);unit.add(stripe);
    }
    const figure=person(TH,ramp?0xd17459:0x2f6fd0,ramp);track.add(figure);
    const label=label3(TH,'','#13232b',.49);label.position.set(1.05,1.55,0);unit.add(label);
    const arrows=[0xd9534f,0x2f6fd0,0xb8913a,0x1e8a55].map(color=>{
     const arrow=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,color);root.add(arrow);return arrow;
    });
    model={root,base,track,bed,unit,label,figure,arrows,support,marks};
   }
   sc.add(model.root);
  },
  update(TH,S,P,C,hi){
   const M=model,q=ramp?rampForces(S,P):floorForces(S,P),theta=ramp?q.theta:0;
   const u=ramp?8-Math.min(7,S.x):S.x,s=Math.sin(theta),co=Math.cos(theta);
   M.track.rotation.z=theta;M.unit.position.x=u;
   M.base.position.x=ramp?0:u;
   if(!ramp){
    M.bed.position.x=u+3;
    M.marks.forEach((mark,i)=>{mark.position.x=Math.floor(u)+i-9});
   }
   else{
    M.support.scale.set(co,s,1);M.support.visible=s>0;
    M.support.material.color.set(C.dark?'#3d5559':'#93aeb1');
   }
   M.base.material.color.set(C.dark?'#273a40':'#c6d1cd');
   M.bed.material.color.set(ramp?(C.dark?'#596970':'#9aaca9'):surfaceRows[P.surface][3]);
   M.unit.visible=!ramp||P.object!==2;
   M.figure.visible=!ramp?P.push>0:P.object===2;
   M.figure.position.set(ramp?u:u-1.11,0,0);
   if(ramp){M.figure.rotation.y=Math.PI;M.figure.rotation.z=.40;M.figure.scale.setScalar(.82)}
   relabel(M.label,ramp?(P.object===0?'562 N':''):(+P.mass.toFixed(1))+' kg',C.dark?'#ffffff':'#13232b');
   const px=u*co-.5*s,py=u*s+.5*co,z=ramp?1.65:1.0;
   const ref=ramp?q.W:Math.max(q.N,P.push),scale=1.8/ref;
   // In the 3D view, show the real weight, the normal force and the contact forces.
   const [weight,push,friction,normal]=M.arrows;
   setArrow(TH,weight,px,py,z,0,-1,(ramp?q.W:q.N)*scale);
   setArrow(TH,push,px,py,z,1,0,ramp?0:P.push*scale);
   setArrow(TH,friction,px,py,z,ramp?co:-1,ramp?s:0,q.f*scale);
   setArrow(TH,normal,px,py,z,-s,co,q.N*scale);
  },
  observer(S,P){
   if(ramp)return {pos:[4.5,5.4,16],look:[4.4,1.9,0]};
   const x=S.x;return {pos:[x+2,4.3,9],look:[x+.5,.7,0]};
  },
  zoom(S,P){
   if(ramp){const q=rampForces(S,P),u=8-Math.min(7,S.x),x=u*Math.cos(q.theta),y=u*Math.sin(q.theta);return {pos:[x-2,y+2.1,7],look:[x,y+.65,0]}}
   const x=S.x;return {pos:[x-1.3,2.3,5.6],look:[x-.55,.65,0]};
  },
  ride(S,P){
   if(ramp){const q=rampForces(S,P),u=8-Math.min(7,S.x),x=u*Math.cos(q.theta),y=u*Math.sin(q.theta);return {pos:[x+2,y+1.9,3.2],look:[x-1,y+.15,0]}}
   const x=S.x;return {pos:[x-2,1.7,3.1],look:[x+.3,.62,0]};
  }
 };
}
FLOOR.three=modelScene(false);
RAMP.three=modelScene(true);

/* ======================= VECTORS ======================= */
const plus=(a,b)=>[a[0]+b[0],a[1]+b[1]], minus=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const norm=v=>Math.hypot(...v);
const vector=(n,angle)=>[n*Math.cos(rad(angle)),n*Math.sin(rad(angle))];
const heading=v=>norm(v)<1e-9?null:(deg(Math.atan2(v[1],v[0]))+360)%360;
const compass=v=>deg(Math.atan2(v[1],-v[0]));
const vectorModes=[bi('Tip to tail','رأس إلى ذيل'),bi('Hike to camp','السير إلى المخيم'),bi('Three ropes','ثلاثة حبال')];
function vectorData(P){
 if(P.mode===1){
  const first=vector(P.a,P.angle),walk=[0,P.b];
  return {a:walk,b:minus(first,walk),r:first,unit:'km'};
 }
 const a=[P.a,0],b=vector(P.b,P.angle),r=plus(a,b);
 return {a,b,r,unit:P.mode===2?'N':'km'};
}
function vectorPlot(x,V,C,P,L){
 const {a,b,r,unit}=vectorData(P), margin=30, W=V.w-2*margin,H=V.h-2*margin;
 if(W<10||H<10)return;
 const origin=[0,0], points=[origin,a,r,[r[0],0],[0,r[1]]];
 if(P.mode===2)points.push(b,[-r[0],-r[1]]);
 const loX=Math.min(...points.map(v=>v[0]),-2),hiX=Math.max(...points.map(v=>v[0]),2),
       loY=Math.min(...points.map(v=>v[1]),-2),hiY=Math.max(...points.map(v=>v[1]),2);
 const step=Math.max(1,Math.ceil(Math.max(hiX-loX,hiY-loY)/30)*5);
 const scale=Math.min(W/(hiX-loX+step),H/(hiY-loY+step));
 const X=v=>V.w/2+(v-(loX+hiX)/2)*scale,Y=v=>V.h/2-(v-(loY+hiY)/2)*scale;
 x.fillStyle=C.stage;x.fillRect(0,0,V.w,V.h);
 x.strokeStyle=alpha2(C.muted,.25);x.lineWidth=1;x.beginPath();
 for(let k=0;k<=V.w/2/scale+Math.max(Math.abs(loX),Math.abs(hiX));k+=step){
  for(const g of k===0?[0]:[-k,k]){x.moveTo(X(g),0);x.lineTo(X(g),V.h)}
 }
 for(let k=0;k<=V.h/2/scale+Math.max(Math.abs(loY),Math.abs(hiY));k+=step){
  for(const g of k===0?[0]:[-k,k]){x.moveTo(0,Y(g));x.lineTo(V.w,Y(g))}
 }
 x.stroke();arrow(x,8,Y(0),V.w-14,Y(0),C.muted,1);arrow(x,X(0),V.h-8,X(0),12,C.muted,1);
 x.font='700 13px "IBM Plex Mono",monospace';x.fillStyle=C.ink;x.textAlign='left';
 x.fillText('+x',V.w-30,Y(0)+17);x.fillText('+y',X(0)+7,18);
 const c=forcesColor(C);
 function line(p,q,color,label,offset=-9,dash=false){
  if(norm(minus(q,p))*scale<2)return;
  if(dash)x.setLineDash([5,4]);
  arrow(x,X(p[0]),Y(p[1]),X(q[0]),Y(q[1]),color);
  x.setLineDash([]);x.fillStyle=color;x.textAlign='center';
  x.fillText(label,(X(p[0])+X(q[0]))/2,(Y(p[1])+Y(q[1]))/2+offset);
 }
 if(P.components&&P.mode!==2){
  const v=P.mode===1?b:r,base=P.mode===1?a:origin,elbow=[base[0]+v[0],base[1]],tip=plus(base,v);
  line(base,elbow,C.muted,'x',16,true);line(elbow,tip,C.muted,'y',0,true);
 }
 line(origin,a,c.push,P.mode===1?tr(L,'Walk','المشي'):'A',15);
 line(a,r,c.friction,P.mode===1?tr(L,'To camp','إلى المخيم'):'B');
 line(origin,r,c.normal,P.mode===1?tr(L,'Camp','المخيم'):'R');
 if(P.mode===2){line(origin,b,c.friction,'B',15,true);line(origin,minus(origin,r),c.weight,'E')}
 x.fillStyle=C.muted;x.textAlign='left';x.fillText(tr(L,'Grid: ','الشبكة: ')+step+' '+unit,12,V.h-12);
}
const VECTORS={
 init:()=>({}),step(){},
 draw2d(){},
 hud(x,V,C,S,P,L){vectorPlot(x,V,C,P,L)},
 readout(S,P,L){
  const q=vectorData(P),v=P.mode===1?q.b:q.r,unit=q.unit, angle=heading(v);
  const rows=[read(L,'x component','المركبة x',qn(v[0],1)+' '+unit),read(L,'y component','المركبة y',qn(v[1],1)+' '+unit),
   read(L,P.mode===1?'Distance to camp':'Resultant size',P.mode===1?'المسافة إلى المخيم':'مقدار المحصلة',qn(norm(v),1)+' '+unit),
   read(L,'Heading from +x','الاتجاه من +x',angle===null?'—':qn(angle,1)+'°')];
  if(P.mode===1){
   if(v[0]<0&&v[1]!==0)rows.push(read(L,v[1]>0?'North of west':'South of west',v[1]>0?'شمال الغرب':'جنوب الغرب',qn(Math.abs(compass(v)),1)+'°'));
  }else if(P.mode===2){
   const h=heading(minus([0,0],v));
   rows.push(read(L,'Equilibrant','القوة الموازنة',qn(norm(v),1)+' N'+(h===null?'':' · '+qn(h,1)+'°')));
  }
  return rows;
 }
};
const vectSet=(a,b,angle,mode=0,components=1)=>({a,b,angle,mode,components});
const VEC_SPEC={id:'vectors',lang:'en',cam:'observer',no3d:true,title:bi('Vectors','المتجهات'),
 alt:bi('An x–y grid with arrows for two vectors, their sum and their components.','شبكة إحداثيات عليها سهمان لمتجهين ومحصّلتهما ومركباتهما.'),
 params:[{...slider('mode',bi('Model','النموذج'),0,2,1,0,'',true),fmt:(v,L)=>vectorModes[v][L]},
  slider('a',bi('Length A / camp','طول A / المسافة إلى المخيم'),0,30,.5,15,''),
  slider('b',bi('Length B / walk','طول B / مسافة المشي'),0,30,.5,25,''),
  slider('angle',bi('Angle B / camp','زاوية B / اتجاه المخيم'),0,360,.1,90,'°'),
  {...slider('components',bi('Components','المركبات'),0,1,1,1,''),fmt:(v,L)=>v?tr(L,'Shown','ظاهرة'):tr(L,'Hidden','مخفية')}],
 elements:[element('vectors',bi('Tip to tail','رأس إلى ذيل'),bi('Move the tail of B to the tip of A. The resultant joins the start to the final tip.','ضع ذيل B عند رأس A. تصل المحصلة بين نقطة البداية والرأس الأخير.')),
  element('axes',bi('Components','المركبات'),bi('Measure angles counterclockwise from +x. Add x with x and y with y.','قِس الزوايا عكس اتجاه عقارب الساعة من +x. اجمع مركبات x معًا ومركبات y معًا.'))],
 beats:[
  scene(bi('Tip to tail','رأس إلى ذيل'),'observer',vectSet(15,25,90,0,0),false,'vectors',bi('Put the tail of B on the tip of A. The green arrow is A + B.','ضع ذيل B عند رأس A. السهم الأخضر هو المحصلة A + B.')),
  scene(bi('Example 1 · 90°','المثال 1 · 90°'),'observer',vectSet(15,25,90),false,'axes',bi('The vectors are at right angles. √(15² + 25²) ≈ 29 km.','المتجهان متعامدان. √(15² + 25²) ≈ 29 km.')),
  scene(bi('Example 1 · 135°','المثال 1 · 135°'),'observer',vectSet(15,25,45),false,'axes',bi('Tip to tail, the angle between A and B is 135° (B turns 45° from A). R² = 15² + 25² − 2(15)(25) cos 135°, so R ≈ 37 km.','من الرأس إلى الذيل تكون الزاوية بين A و B هي 135°، أي ينحرف B بزاوية 45° عن اتجاه A. R² = 15² + 25² − 2(15)(25) cos 135°، إذن R ≈ 37 km.')),
  scene(bi('Example 2 · Hike','المثال 2 · السير إلى المخيم'),'observer',vectSet(15,5,140,1),false,'axes',bi('Camp lies 15.0 km at 40.0° north of west. After 5.0 km north, go about 12.4 km at 22° north of west.','يقع المخيم على بعد 15.0 km بزاوية 40.0° شمال الغرب. بعد السير 5.0 km شمالًا، سر نحو 12.4 km بزاوية 22° شمال الغرب.')),
  // OWN NUMBERS: two perpendicular rope tensions.
  scene(bi('Three ropes in balance','اتزان ثلاثة حبال'),'observer',vectSet(15,20,90,2,0),false,'vectors',bi('The 15 N and 20 N pulls add to 25 N. The third rope pulls with 25 N the opposite way.','محصلة قوتي الشد 15 N و 20 N تساوي 25 N. يشد الحبل الثالث بقوة 25 N في الاتجاه المعاكس.'))],
 module:VECTORS};

/* ---------- challenge (Inspire Physics M5) ---------- */
const GEN=[
 ()=>['You push a box sideways and it stays still. You increase the push, but the box still does not move. What changes?',['Static friction increases to match the push','Static friction stays at μs FN','Kinetic friction increases','The normal force increases'],0,'The box stays still, so ΣFx = 0. Static friction matches the push.'],
 ()=>{const [name,ms,mk]=pick(surfaceRows.slice(0,4));
  return ['Which pair gives μs and μk for '+name.en.toLowerCase()+'?',[ms+' / '+mk,...surfaceRows.slice(0,4).filter(row=>row[0]!==name).map(row=>row[1]+' / '+row[2])],0,'The first number gives Ff,s,max/FN. The second gives Ff,k/FN.'];},
 ()=>['The sandpaper stack has FN = 7.84 N and kinetic friction 4.0 N. Estimate μk from this point.',['0.51','1.96','0.54','4.0'],0,'μk = Ff,k ÷ FN = 4.0 ÷ 7.84 ≈ 0.51.'],
 ()=>['A 25.0 kg box slides at a constant 1.0 m/s on a level floor. μk = 0.20. What horizontal push keeps it moving?',['49 N','245 N','25 N','0 N'],0,'FN = mg = 25.0 × 9.8 = 245 N. At constant speed, push = μk FN = 49 N.'],
 ()=>['The same 25.0 kg box is sliding. The push is now 98 N and friction is 49 N. What is its acceleration?',['2.0 m/s² forward','3.9 m/s² forward','2.0 m/s² backward','0 m/s²'],0,'Fnet = 98 − 49 = 49 N forward. a = 49 ÷ 25.0 ≈ 2.0 m/s².'],
 ()=>['A 562 N crate is on a 30.0° ramp. Positive x is uphill and positive y is away from the surface. What are Fx and Fy for its weight?',['−281 N, −487 N','−487 N, −281 N','+281 N, +487 N','−562 N, 0 N'],0,'Fx = −562 sin 30.0° = −281 N. Fy = −562 cos 30.0° ≈ −487 N.'],
 // OWN NUMBERS: 19° is a sample trial inside the given 17°–21° range.
 ()=>{const angle=pick([17,19,21]),mu=Math.tan(rad(angle));
  return ['A box is just about to slip at '+angle+'°. Estimate μs.',[qn(mu),qn(Math.sin(rad(angle))),qn(Math.cos(rad(angle))),qn(1/mu)],0,'At the slip threshold mg sin φ = μs mg cos φ, so μs = tan '+angle+'° ≈ '+qn(mu)+'.'];},
 ()=>['Ichiko (45 kg) starts from rest on a 27° slide. μk = 0.23. What is her speed after 1.0 s?',['2.4 m/s','4.4 m/s','6.5 m/s','9.8 m/s'],0,'a = 9.8(sin 27° − 0.23 cos 27°) ≈ 2.4 m/s². v = a × 1.0 s ≈ 2.4 m/s.'],
 ()=>{const th=pick([90,135]),R=Math.round(Math.sqrt(850-750*Math.cos(rad(th)))),bad=Math.round(Math.sqrt(850+750*Math.cos(rad(th))));
  return ['A 15 km displacement and a 25 km displacement are drawn tip to tail. The angle between them is '+th+'°. How long is the resultant?',[R+' km','40 km','10 km',(bad===R?(th===90?'20':'18'):bad)+' km'],0,'Law of cosines: R² = 15² + 25² − 2(15)(25) cos '+th+'°, so R ≈ '+R+' km.'];},
 ()=>['Camp is 15.0 km at 40.0° north of west. You walk 5.0 km north. How far and in which direction is camp now?',['12.4 km at 22° north of west','12.4 km at 22° south of west','10.0 km at 40.0° north of west','15.0 km at 40.0° north of west'],0,'Camp is 11.5 km west and 15.0 sin 40.0° − 5.0 ≈ 4.6 km north. Use the hypotenuse and tan⁻¹(4.6 ÷ 11.5).'],
 ()=>['You draw A and B tip to tail. Where does the arrow for A + B go?',['From the tail of A to the tip of B','From the tip of B to the tail of A','From the tip of A to the tip of B','From the tail of A to the tip of A'],0,'The total displacement joins the start of the first move to the end of the last move.'],
 // OWN NUMBERS: perpendicular rope tensions for the equilibrium example.
 ()=>['Two ropes pull a ring with 15 N east and 20 N north. What must the third rope do to keep the ring at rest?',['Pull with 25 N southwest','Pull with 25 N northeast','Pull with 35 N southwest','Pull with 5 N southwest'],0,'The resultant is √(15² + 20²) = 25 N toward the northeast. The equilibrant is equal and opposite.']];

function mountMotion(host,spec){
 const run=spec.module;
 let play,restart;
 const sim=SimKit.mount(host,{...spec,module:{...run,step(dt,P,S,sound){
  const finished=S.done;
  run.step(dt,P,S,sound);
  // SimKit calls step only while playing. Pause on the transition to done.
  if(!finished&&S.done)play.onclick();
 }}});
 [play,restart]=host.querySelectorAll('.transport > button');
 function replaySweep(){
  if(!sim.state.sweep)return false;
  const dots=Array.from(host.querySelectorAll('.sk-dots button'));
  const active=dots.findIndex(dot=>dot.getAttribute('aria-current')==='true');
  if(active<0)return false;
  sim.goBeat(active);
  return true;
 }
 restart.addEventListener('click',event=>{if(replaySweep())event.stopImmediatePropagation()},true);
 play.addEventListener('click',event=>{
  if(!sim.state.done)return;
  if(replaySweep())event.stopImmediatePropagation();
  else restart.onclick();
 },true);
 return sim;
}
function drawAll(){
 if(!C.ink)readColors();
 [['floor','__rfFloor',FLOOR_SPEC],['ramp','__rfRamp',RAMP_SPEC],['vectors','__rfVectors',VEC_SPEC]].forEach(([id,key,spec])=>{
  if(tab===id){
   if(!window[key]){
    const host=$('#p-'+id);
    window[key]=id==='vectors'?SimKit.mount(host,spec):mountMotion(host,spec);
    if(id==='floor')addSurfacePicker(host);
   }
   window[key].setActive(true);
  }else if(window[key])window[key].setActive(false);
 });
}
// Keep the SimKit control as the source of truth for presets, restart and language.
function addSurfacePicker(host){
 const panel=host.querySelector('.panel');
 function render(){
  const range=panel.querySelector('#sk-floor-surface');
  if(!range||range.hidden)return;
  const field=range.closest('.field'),out=field.querySelector('output'),select=document.createElement('select');
  select.id='ramp-surface-picker';
  for(const [i,row] of surfaceRows.entries()){
   const option=document.createElement('option');
   option.value=i;option.textContent=row[0][panel.lang];select.append(option);
  }
  range.hidden=true;out.hidden=true;
  field.querySelector('label').htmlFor=select.id;field.append(select);
  select.value=range.value;
  select.onchange=()=>{range.value=select.value;range.dispatchEvent(new Event('input'))};
  new MutationObserver(()=>{select.value=range.value}).observe(out,{childList:true});
 }
 new MutationObserver(render).observe(panel,{childList:true});
 render();
}
addEventListener('resize',drawAll);
LAB.reset=()=>{
 if(tab==='chal'){
  score=0;tries=0;
  $('#score').textContent='Score 0 / 0';
  nextQ();
 }else{
  const key={floor:'__rfFloor',ramp:'__rfRamp',vectors:'__rfVectors'}[tab];
  window[key]?.goBeat(0);
 }
};
readColors();nextQ();themeLabel();drawAll();
