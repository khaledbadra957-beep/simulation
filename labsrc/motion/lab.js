/* =========================================================
   MOTION GRAPHS AND FREE FALL (Inspire Physics G9, Modules 2–3)
   Road: x = xi + vi·t (+ ½at² after the reaction time); brakes stop the car at v = 0.
   Free fall: y = h0 + v0·t − ½gt² (up is +). Feather on Earth: air drag with terminal speed 0.6 m/s.
   Everything is worked out exactly from t, so graphs and readouts never drift.
   ========================================================= */
const TMAX=10, XMIN=-60, XMAX=520, WORLDS=[[9.8,'Earth','الأرض'],[1.6,'Moon','القمر'],[24.8,'Jupiter','المشتري']], STROBE=[.06,.25,.5,1], VT=.6;
const n1=v=>(Math.abs(v)<.05?0:v).toFixed(1).replace('-','−'), ar=L=>L==='ar';
function alpha2(c,a){const s=(c||'#888').trim().replace('#','');if(!/^[0-9a-f]{6}$/i.test(s))return c;const n=parseInt(s,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}

/* ---------- shared: small graphs drawn on top of the scene ---------- */
function boxes(V,n){const top=30;if(V.w>=640){const W=Math.min(330,V.w*.36),h=Math.min(140,(V.h-top-12-(n-1)*8)/n);return Array.from({length:n},(_,i)=>({x:V.w-W-12,y:top+i*(h+8),w:W,h}))}
 const w=(V.w-24-(n-1)*6)/n;return Array.from({length:n},(_,i)=>({x:12+i*(w+6),y:top,w,h:Math.min(92,V.h*.3)}))}
function graph(x,B,C,o){const pad={l:B.w<150?26:34,r:8,t:18,b:16},gx=B.x+pad.l,gy=B.y+pad.t,gw=B.w-pad.l-pad.r,gh=B.h-pad.t-pad.b,sm=B.w<150;
 x.save();x.globalAlpha=.93;x.fillStyle=C.surface||'#fff';x.strokeStyle=o.hi?C.accent:C.line;x.lineWidth=o.hi?2.5:1;x.beginPath();x.roundRect?x.roundRect(B.x,B.y,B.w,B.h,8):x.rect(B.x,B.y,B.w,B.h);x.fill();x.stroke();x.globalAlpha=1;
 let [y0,y1]=o.yr;if(y1-y0<1e-6){y0-=1;y1+=1}const X=t=>gx+t/o.tr*gw,Y=v=>gy+gh-(v-y0)/(y1-y0)*gh;
 x.strokeStyle=alpha2(C.muted,.25);x.lineWidth=1;for(let t=0;t<=o.tr+1e-9;t+=o.tstep){x.beginPath();x.moveTo(X(t),gy);x.lineTo(X(t),gy+gh);x.stroke()}
 if(y0<0&&y1>0){x.strokeStyle=alpha2(C.ink,.55);x.beginPath();x.moveTo(gx,Y(0));x.lineTo(gx+gw,Y(0));x.stroke()}
 x.strokeStyle=alpha2(C.ink,.7);x.beginPath();x.moveTo(gx,gy);x.lineTo(gx,gy+gh);x.lineTo(gx+gw,gy+gh);x.stroke();
 if(o.area){x.fillStyle=alpha2(C.brass||'#B8913A',.35);x.beginPath();x.moveTo(X(0),Y(0));for(const [t,v] of o.area)x.lineTo(X(t),Y(v));x.lineTo(X(o.area[o.area.length-1][0]),Y(0));x.closePath();x.fill()}
 o.lines.forEach(L=>{x.strokeStyle=L.c;x.lineWidth=2.5;x.setLineDash(L.dash||[]);x.beginPath();L.pts.forEach(([t,v],i)=>i?x.lineTo(X(t),Y(v)):x.moveTo(X(t),Y(v)));x.stroke();x.setLineDash([]);
  const p=L.pts[L.pts.length-1];if(p){x.fillStyle=L.c;x.beginPath();x.arc(X(p[0]),Y(p[1]),3.5,0,6.3);x.fill()}});
 const mono='"IBM Plex Mono",monospace';x.fillStyle=C.ink;x.font='700 '+(sm?10:12)+'px '+(o.arf?'system-ui':mono);x.textAlign='left';x.fillText(sm&&o.short?o.short:o.title,B.x+8,B.y+13);
 x.font='600 '+(sm?9:10)+'px '+mono;x.fillStyle=C.muted;x.textAlign='right';x.fillText(sf2(y1),gx-3,gy+8);x.fillText(sf2(y0),gx-3,gy+gh);
 if(!sm){x.textAlign='center';for(let t=0;t<=o.tr+1e-9;t+=o.tstep*2)x.fillText(+t.toPrecision(6)+'',X(t),gy+gh+12);x.textAlign='right';x.fillText('t ('+(o.tu||'s')+')',gx+gw,gy-4)}
 if(o.note){x.textAlign='right';x.font='700 '+(sm?9:11)+'px '+mono;x.fillStyle=C.brass||C.ink;x.fillText(sm&&o.noteS?o.noteS:o.note,gx+gw,sm?gy+10:gy+gh-5)}x.restore()}
function sf2(v){const a=Math.abs(v);if(a>=.001&&a<.05)return +v.toPrecision(1)+'';if(a>=1e5||(a>0&&a<.05))return v.toExponential(0).replace('e+','e');return a>=100?v.toFixed(0):a>=10?v.toFixed(0):v.toFixed(1)}
function range(vals,inc0){let a=Math.min(...vals),b=Math.max(...vals);if(inc0){a=Math.min(a,0);b=Math.max(b,0)}const p=(b-a)*.08||1;return [a-(a<0||!inc0?p:0),b+p]}
function label3(TH,text,col,h){const c=document.createElement('canvas');c.width=256;c.height=96;const x=c.getContext('2d');x.font='700 56px "IBM Plex Mono",monospace';x.fillStyle=col;x.textAlign='center';x.textBaseline='middle';x.fillText(text,128,50);
 const m=new TH.Sprite(new TH.SpriteMaterial({map:new TH.CanvasTexture(c),transparent:true,depthWrite:false}));m.scale.set(h*2.67,h,1);return m}

/* ======================= ROAD ======================= */
function mot(t,P){const tr=P.rt;if(t<=tr)return {x:P.x0+P.v0*t,v:P.v0,a:0,stop:false};
 const tau=t-tr,x1=P.x0+P.v0*tr,brake=P.acc*P.v0<0;let x,v,a=P.acc,stop=false;
 if(brake){const ts=-P.v0/P.acc;if(tau>=ts){x=x1+P.v0*ts+.5*P.acc*ts*ts;v=0;a=0;stop=true}else{x=x1+P.v0*tau+.5*P.acc*tau*tau;v=P.v0+P.acc*tau}}
 else{x=x1+P.v0*tau+.5*P.acc*tau*tau;v=P.v0+P.acc*tau}
 if(x>XMAX||x<XMIN){x=Math.max(XMIN,Math.min(XMAX,x));v=0;a=0;stop=true}return {x,v,a,stop}}
function stopTime(P){if(P.acc*P.v0<0)return P.rt-P.v0/P.acc;return null}
const RD={
 init(P){return {t:0,done:false,dir:P.v0<0?-1:1}},
 onParam(id,v,S,P){S.t=0;S.done=false;S.dir=P.v0<0?-1:(P.v0>0?1:(P.acc<0?-1:1))},
 act(a,S,P){if(a==='at25'){S.t=25/3.5;S.done=false}},
 step(dt,P,S,snd){if(S.done)return;const k=Math.floor(S.t);S.t=Math.min(TMAX,S.t+dt);if(Math.floor(S.t)>k&&snd)snd.blip(660,.04,.02);if(S.t>=TMAX)S.done=true},
 readout(S,P,L){const m=mot(S.t,P),A=ar(L);return [[A?'الزمن':'Time',S.t.toFixed(2)+' s'],[A?'الموقع x':'Position x',n1(m.x)+' m'],[A?'السرعة المتجهة v':'Velocity v',n1(m.v)+' m/s'],[A?'السرعة القياسية':'Speed',n1(Math.abs(m.v))+' m/s'],
  [A?'التسارع a':'Acceleration a',n1(m.a)+' m/s²'],[A?'الإزاحة Δx':'Displacement Δx',n1(m.x-P.x0)+' m']]},
 badge(S,P,L){const ts=stopTime(P);if(ts!=null&&S.t>=ts-1e-9){const m=mot(ts,P);return (ar(L)?'توقفت عند x = ':'Stopped at x = ')+m.x.toFixed(1)+' m, t = '+ts.toFixed(2)+' s'}return S.done?(ar(L)?'انتهت 10 s · اضغط إعادة':'10 s · press Restart'):''},
 hud(x,V,C,S,P,L,hi){const A=ar(L),N=80,pts=[],full=[];for(let i=0;i<=N;i++){const t=TMAX*i/N;full.push(mot(t,P))}
  const tt=S.t,cur=[];for(let i=0;i<=N;i++){const t=tt*i/N,m=mot(t,P);cur.push([t,m])}
  const B=boxes(V,3),xr=range(full.map(m=>m.x),true),vr=range(full.map(m=>m.v),true),ar_=range(full.map(m=>m.a).concat([P.acc]),true);
  graph(x,B[0],C,{title:A?'x (m) الموقع':'Position x (m)',short:'x (m)',arf:A,tr:TMAX,tstep:1,yr:xr,hi:hi==='xt',lines:[{c:C.a||'#2F6FD0',pts:cur.map(([t,m])=>[t,m.x])}]});
  const showA=hi==='vt'||P.acc!==0;graph(x,B[1],C,{title:A?'v (m/s) السرعة':'Velocity v (m/s)',short:'v (m/s)',arf:A,tr:TMAX,tstep:1,yr:vr,hi:hi==='vt',area:hi==='vt'?cur.map(([t,m])=>[t,m.v]):null,
   note:hi==='vt'?((A?'Δx = ':'area = Δx = ')+n1(mot(tt,P).x-P.x0)+' m'):'',noteS:'Δx = '+n1(mot(tt,P).x-P.x0)+' m',lines:[{c:C.ok||'#1E8A55',pts:cur.map(([t,m])=>[t,m.v])}]});
  graph(x,B[2],C,{title:A?'a (m/s²) التسارع':'Acceleration a (m/s²)',short:'a (m/s²)',arf:A,tr:TMAX,tstep:1,yr:ar_,hi:hi==='at',lines:[{c:C.hot||'#D9534F',pts:cur.map(([t,m])=>[t,m.a])}]});
  x.save();x.font='700 15px "IBM Plex Mono",monospace';x.fillStyle=C.ink;x.textAlign='left';if(V.w>=640)x.fillText('t = '+tt.toFixed(2)+' s',12,22);x.restore()},
 draw2d(x,V,C,S,P,hi){const wide=V.w>=640,R=wide?V.w-Math.min(330,V.w*.36)-30:V.w-12,L0=12,y=V.h*(wide?.55:.72);
  const ts=[0];for(let k=1;k<=TMAX;k++)ts.push(k);const full=Array.from({length:41},(_,i)=>mot(TMAX*i/40,P).x).concat([P.x0]);let a=Math.min(...full),b=Math.max(...full);if(b-a<20){const c=(a+b)/2;a=c-10;b=c+10}a-=4;b+=4;
  const X=v=>L0+(v-a)/(b-a)*(R-L0);x.fillStyle=alpha2(C.ink,.12);x.fillRect(L0,y+8,R-L0,16);
  x.strokeStyle=C.muted;x.fillStyle=C.muted;x.font='600 10px "IBM Plex Mono",monospace';x.textAlign='center';const st=Math.pow(10,Math.floor(Math.log10((b-a)/5)));const step=(b-a)/st>25?st*5:(b-a)/st>10?st*2:st;
  for(let v=Math.ceil(a/step)*step;v<=b;v+=step){x.beginPath();x.moveTo(X(v),y+24);x.lineTo(X(v),y+30);x.stroke();x.fillText(v.toFixed(0)+' m',X(v),y+42)}
  for(let k=0;k<=Math.floor(S.t);k++){const m=mot(k,P);x.fillStyle=hi==='dots'?C.accent:C.ink;x.beginPath();x.arc(X(m.x),y+16,4,0,6.3);x.fill();
   if(Math.abs(m.v)>.05){const L=m.v*(R-L0)/(b-a)*.5;arrow(x,X(m.x),y-4,X(m.x)+L,y-4,C.ok||'#1E8A55')}}
  const m=mot(S.t,P);x.save();x.translate(X(m.x),y);x.fillStyle=hi==='car'?C.brass:C.accent;x.fillRect(-16,-8,32,14);x.fillStyle=C.ink;[-9,9].forEach(w=>{x.beginPath();x.arc(w,8,4,0,6.3);x.fill()});x.restore();
  if(Math.abs(m.a)>.01)arrow(x,X(m.x),y-24,X(m.x)+Math.sign(m.a)*Math.min(60,10+Math.abs(m.a)*8),y-24,C.hot||'#D9534F')},
 three:null};
function arrow(x,x0,y0,x1,y1,c){const a=Math.atan2(y1-y0,x1-x0);x.strokeStyle=c;x.fillStyle=c;x.lineWidth=2.5;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();x.beginPath();x.moveTo(x1,y1);x.lineTo(x1-8*Math.cos(a-.45),y1-8*Math.sin(a-.45));x.lineTo(x1-8*Math.cos(a+.45),y1-8*Math.sin(a+.45));x.fill()}

const GR={};
RD.three={fov:m=>m==='ride'?70:45,
 build(TH,sc,S,C){sc.add(new TH.HemisphereLight(0xffffff,0x667766,.8));const dl=new TH.DirectionalLight(0xffffff,.6);dl.position.set(30,60,40);sc.add(dl);
  GR.grass=new TH.Mesh(new TH.PlaneGeometry(800,200),new TH.MeshStandardMaterial({color:0x9cbf86,roughness:1}));GR.grass.rotation.x=-Math.PI/2;GR.grass.position.set(230,-.03,0);sc.add(GR.grass);
  const road=new TH.Mesh(new TH.PlaneGeometry(XMAX-XMIN+40,8),new TH.MeshStandardMaterial({color:0x4a4f55,roughness:.9}));road.rotation.x=-Math.PI/2;road.position.set((XMAX+XMIN)/2,0,0);sc.add(road);
  const dash=new TH.InstancedMesh(new TH.BoxGeometry(3,.02,.25),new TH.MeshBasicMaterial({color:0xf2f2f2}),Math.ceil((XMAX-XMIN)/10)),m4=new TH.Matrix4();let k=0;for(let v=XMIN;v<XMAX;v+=10){m4.makeTranslation(v+1.5,.02,0);dash.setMatrixAt(k++,m4)}sc.add(dash);
  for(let v=-50;v<=XMAX;v+=10){const big=v%50===0,post=new TH.Mesh(new TH.BoxGeometry(.15,big?2.2:1,.15),new TH.MeshStandardMaterial({color:v===0?0xb8913a:0xffffff}));post.position.set(v,big?1.1:.5,-4.6);sc.add(post);
   if(big){const s=label3(TH,v+' m',C.dark?'#ffffff':'#13232b',1.1);s.position.set(v,2.9,-4.6);sc.add(s)}}
  const car=new TH.Group(),body=new TH.Mesh(new TH.BoxGeometry(4,1,1.9),new TH.MeshStandardMaterial({color:0x0a6a88,roughness:.4}));body.position.y=.8;car.add(body);
  const cab=new TH.Mesh(new TH.BoxGeometry(2,.8,1.7),new TH.MeshStandardMaterial({color:0x13232b,roughness:.3}));cab.position.set(-.3,1.65,0);car.add(cab);
  const wg=new TH.CylinderGeometry(.42,.42,.3,14),wm=new TH.MeshStandardMaterial({color:0x222222});GR.wheels=[];[[-1.3,.9],[1.3,.9],[-1.3,-.9],[1.3,-.9]].forEach(([a,b])=>{const w=new TH.Mesh(wg,wm);w.rotation.x=Math.PI/2;w.position.set(a,.42,b);car.add(w);GR.wheels.push(w)});
  GR.car=car;GR.body=body;sc.add(car);
  ModelKit.mount(TH,'road-car',()=>GR.body===body&&!!car.parent,parts=>{
   // Sculta car: the body keeps the lab's own material, so its colour and highlight stay the same. Each spinning wheel gets a copy of the model wheel.
   parts.body.traverse(m=>{if(m.isMesh)m.material=body.material});body.geometry.dispose();body.geometry=new TH.BufferGeometry();body.position.y=0;cab.visible=false;
   ['cabin','roof','pillars','bumpers','grille','heads','tails'].forEach(n=>parts[n]&&car.add(parts[n]));body.add(parts.body);
   GR.wheels.forEach(w=>{w.geometry=new TH.BufferGeometry();['wheel','rim','hubcap'].forEach(n=>parts[n]&&w.add(parts[n].clone(true)))})});
  GR.dots=new TH.InstancedMesh(new TH.SphereGeometry(.35,12,8),new TH.MeshStandardMaterial({color:0x13232b}),TMAX+1);GR.dots.position.y=.4;sc.add(GR.dots);
  GR.varr=[];for(let i=0;i<=TMAX;i++){const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,0x1e8a55,.6,.4);a.visible=false;sc.add(a);GR.varr.push(a)}
  GR.acc=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),2,0xd9534f,.8,.55);sc.add(GR.acc)},
 update(TH,S,P,C,hi,cm){const m=mot(S.t,P);if(Math.abs(m.v)>.05)S.dir=Math.sign(m.v);GR.car.position.set(m.x,0,0);GR.car.rotation.y=S.dir<0?Math.PI:0;GR.car.visible=cm!=='ride';GR.wheels.forEach(w=>w.rotation.y=-m.x/.42);
  GR.body.material.color.set(hi==='car'?(C.brass||'#B8913A'):'#0A6A88');GR.grass.material.color.set(C.dark?'#3c4a3a':'#a9c495');
  const m4=new TH.Matrix4(),n=Math.floor(S.t+1e-9);GR.dots.count=n+1;GR.dots.material.color.set(hi==='dots'?(C.accent||'#0A6A88'):(C.dark?'#e8eef0':'#13232b'));
  for(let k=0;k<=TMAX;k++){const a=GR.varr[k];if(k<=n){const q=mot(k,P);m4.makeTranslation(q.x,0,1.6);GR.dots.setMatrixAt(k,m4);
    if(Math.abs(q.v)>.05){a.visible=true;a.position.set(q.x,1.1,1.6);a.setDirection(new TH.Vector3(Math.sign(q.v),0,0));const L=Math.max(.9,Math.abs(q.v)*.35);a.setLength(L,Math.min(.6,L*.4),.4)}else a.visible=false}else a.visible=false}
  GR.dots.instanceMatrix.needsUpdate=true;
  if(Math.abs(m.a)>.01&&cm!=='ride'){GR.acc.visible=true;GR.acc.position.set(m.x,3,0);GR.acc.setDirection(new TH.Vector3(Math.sign(m.a),0,0));const L=1+Math.abs(m.a)*.45;GR.acc.setLength(L,.8,.55)}else GR.acc.visible=false},
 observer(S,P){const x=mot(S.t,P).x;return {pos:[x+4,26,44],look:[x+14,0,0]}},
 zoom(S,P){const m=mot(S.t,P);return {pos:[m.x-6*S.dir,4,9],look:[m.x,1,0]}},
 ride(S,P){const m=mot(S.t,P);return {pos:[m.x-.3*S.dir,1.95,.4],look:[m.x+20*S.dir,1.2,.4]}}};

const RD_SPEC={id:'road',lang:'en',cam:'observer',title:{en:'Motion on a road',ar:'الحركة على طريق'},
 ui:{en:{ride:'Ride in the car'},ar:{ride:'اركب السيارة'}},
 alt:{en:'A car on a straight road with marker posts every 10 m, a dot every second, and three graphs: position, velocity and acceleration against time.',ar:'سيارة على طريق مستقيم مع نقطة كل ثانية وثلاثة رسوم: الموقع والسرعة والتسارع مع الزمن.'},
 params:[{id:'v0',hero:true,label:{en:'Start velocity',ar:'السرعة الابتدائية'},min:-10,max:30,step:.5,value:5,unit:'m/s'},
  {id:'acc',label:{en:'Acceleration',ar:'التسارع'},min:-10,max:4,step:.5,value:0,unit:'m/s²'},
  {id:'x0',label:{en:'Start position',ar:'موقع البداية'},min:-20,max:20,step:1,value:0,unit:'m'},
  {id:'rt',label:{en:'Reaction time (before a)',ar:'زمن رد الفعل (قبل a)'},min:0,max:1,step:.05,value:0,fmt:(v,L)=>v?v.toFixed(2)+' s':(L==='ar'?'بلا':'none')}],
 elements:[{id:'car',label:{en:'Car',ar:'السيارة'},note:{en:'The object we follow. Its position x is measured from the gold post at 0 m. Positive = to the right.',ar:'الجسم الذي نتتبعه. يُقاس موقعه x من العمود الذهبي عند 0 m. الموجب = إلى اليمين.'}},
  {id:'dots',label:{en:'Motion diagram',ar:'مخطط الحركة'},note:{en:'One dot every 1 s. Equal gaps = constant velocity; growing gaps = speeding up. Green arrows are the velocity.',ar:'نقطة كل 1 s. المسافات المتساوية = سرعة ثابتة، والمتزايدة = تسارع. الأسهم الخضراء هي السرعة.'}},
  {id:'xt',label:{en:'x–t graph',ar:'منحنى الموقع والزمن'},note:{en:'Slope of the position–time graph = velocity. Straight line = constant velocity.',ar:'ميل منحنى الموقع والزمن = السرعة. الخط المستقيم = سرعة ثابتة.'}},
  {id:'vt',label:{en:'v–t graph',ar:'منحنى السرعة والزمن'},note:{en:'Slope of the velocity–time graph = acceleration. Area under it = displacement.',ar:'ميل منحنى السرعة والزمن = التسارع. والمساحة تحته = الإزاحة.'}},
  {id:'at',label:{en:'a–t graph',ar:'منحنى التسارع والزمن'},note:{en:'Constant acceleration is a flat line. The red arrow on the car shows a.',ar:'التسارع الثابت خط أفقي. السهم الأحمر على السيارة يمثل a.'}}],
 beats:[
  {label:{en:'Constant velocity: 5 m/s',ar:'سرعة ثابتة: 5 m/s'},cam:'observer',reset:true,set:{v0:5,acc:0,x0:0,rt:0},play:true,focus:'dots',
   caption:{en:'The car moves 5 m every second, so the dots are equally spaced. The x–t graph is a straight line: slope = velocity = 25 m ÷ 5 s = 5 m/s. The v–t line is flat and a = 0.',ar:'تقطع السيارة 5 m كل ثانية، فالنقاط متساوية البعد. منحنى x–t خط مستقيم: الميل = السرعة = 25 m ÷ 5 s = 5 m/s. خط v–t أفقي و a = 0.'}},
  {label:{en:'Faster means steeper',ar:'الأسرع ميله أكبر'},cam:'observer',set:{v0:10,x0:0,acc:0,rt:0},play:true,focus:'xt',
   caption:{en:'At 10 m/s the dots are twice as far apart and the x–t line is twice as steep. A steeper position–time graph means a greater velocity.',ar:'عند 10 m/s تتباعد النقاط ضعف المسافة ويصبح خط x–t أشد ميلًا بمرتين. الميل الأكبر يعني سرعة أكبر.'}},
  {label:{en:'Moving backward: −5 m/s',ar:'الحركة للخلف: −5 m/s'},cam:'zoom',set:{v0:-5,x0:20,acc:0,rt:0},play:true,focus:'xt',
   caption:{en:'Now x gets smaller, so the slope is negative: v = −5.0 m/s. The minus sign is the direction. The speed is still 5.0 m/s.',ar:'الآن يقل x فيصبح الميل سالبًا: v = −5.0 m/s. الإشارة السالبة تدل على الاتجاه، والسرعة القياسية ما زالت 5.0 m/s.'}},
  {label:{en:'Speeding up from rest',ar:'التسارع من السكون'},cam:'ride',set:{v0:0,x0:0,acc:3.5,rt:0},play:true,focus:'vt',
   caption:{en:'From rest at a = 3.5 m/s²: vf = vi + at, so after 1 s v = 3.5 m/s, after 2 s 7.0 m/s. The gaps between dots grow, the x–t graph curves up, and the v–t graph is a straight line with slope 3.5 m/s².',ar:'من السكون بتسارع 3.5 m/s²: vf = vi + at، فبعد 1 s تكون v = 3.5 m/s وبعد 2 s تكون 7.0 m/s. تتزايد المسافات بين النقاط، ويتقوس منحنى x–t للأعلى، ومنحنى v–t خط مستقيم ميله 3.5 m/s².'}},
  {label:{en:'Area under v–t = displacement',ar:'المساحة تحت v–t = الإزاحة'},cam:'observer',set:{v0:0,x0:0,acc:3.5,rt:0},act:'at25',play:false,focus:'vt',
   caption:{en:'The car reaches 25 m/s at t = 25 ÷ 3.5 = 7.14 s. The shaded triangle: ½ × 7.14 s × 25 m/s = 89 m. Check: vf² = vi² + 2aΔx gives Δx = 25² ÷ (2 × 3.5) = 89 m.',ar:'تصل السيارة إلى 25 m/s عند t = 25 ÷ 3.5 = 7.14 s. مساحة المثلث المظلل: ½ × 7.14 s × 25 m/s = 89 m. للتحقق: vf² = vi² + 2aΔx تعطي Δx = 25² ÷ (2 × 3.5) = 89 m.'}},
  {label:{en:'Stopping: reaction time + braking',ar:'التوقف: زمن رد الفعل + الكبح'},cam:'ride',reset:true,set:{v0:25,acc:-8.5,x0:0,rt:.45},play:true,focus:'vt',
   caption:{en:'At 25 m/s the driver takes 0.45 s to react: 25 × 0.45 = 11 m at constant velocity. Then the car brakes at 8.5 m/s²: 25² ÷ (2 × 8.5) = 37 m. It stops 48 m from where the driver saw the danger. While braking, v and a point in opposite directions: slowing down.',ar:'عند 25 m/s يحتاج السائق 0.45 s ليتصرف: 25 × 0.45 = 11 m بسرعة ثابتة. ثم تكبح السيارة بتسارع 8.5 m/s²: 25² ÷ (2 × 8.5) = 37 m. تتوقف بعد 48 m من رؤية الخطر. أثناء الكبح يكون اتجاه v عكس اتجاه a: تباطؤ.'}}],
 module:RD};

/* ======================= FREE FALL ======================= */
const g_=P=>WORLDS[P.world][0], air=P=>P.world===0;
function ball(t,P){const g=g_(P);return {y:P.h0+P.v0*t-.5*g*t*t,v:P.v0-g*t}}
function landT(P){const g=g_(P);if(P.pair)return Math.sqrt(2*Math.max(P.h0,.01)/g);const d=P.v0*P.v0+2*g*P.h0;return Math.max(0,(P.v0+Math.sqrt(d))/g)}
function feather(t,P){const g=g_(P);if(!air(P))return ball0(t,P);const e=Math.exp(-g*t/VT);return {y:P.h0-VT*(t-(VT/g)*(1-e)),v:-VT*(1-e)}}
function ball0(t,P){const g=g_(P);return {y:P.h0-.5*g*t*t,v:-g*t}}
function featherT(P){if(!air(P))return landT(P);let lo=0,hi=P.h0/VT+5;for(let i=0;i<50;i++){const m=(lo+hi)/2;feather(m,P).y>0?lo=m:hi=m}return hi}
function tEnd(P){return P.pair?Math.max(landT(P),featherT(P)):landT(P)}
function objs(t,P){if(P.pair){const th=Math.min(t,landT(P)),tf=Math.min(t,featherT(P)),h=ball0(th,P),f=feather(tf,P);return [{y:Math.max(0,h.y),v:t>=landT(P)?0:h.v,land:t>=landT(P)},{y:Math.max(0,f.y),v:t>=featherT(P)?0:f.v,land:t>=featherT(P)}]}
 const te=landT(P),b=ball(Math.min(t,te),P);return [{y:Math.max(0,b.y),v:t>=te?0:b.v,land:t>=te}]}
function topH(P){return P.pair?P.h0:P.h0+(P.v0>0?P.v0*P.v0/(2*g_(P)):0)}
// Read the whole path from the clock, including the return trip.
function fallPath(t,P,b){
 const dy=b.y-P.h0, peak=topH(P);
 const d=P.v0<=0 ? -dy : t<=P.v0/g_(P) ? dy : (peak-P.h0)+(peak-b.y);
 return {dy,d:Math.max(0,d)};
}
function atTop(t,P){return P.v0>0&&Math.abs(t-P.v0/g_(P))<.08}
function fallMotion(t,P,b,A){
 if(b.land)return A?'هبطت الكرة':'Landed';
 if(atTop(t,P)||b.v===0){
  const a='<bdi dir="ltr">−'+g_(P).toFixed(1)+' m/s²</bdi>';
  return A?'تتوقف لحظة. يبقى التسارع '+a+'.':'Stopped for an instant. a is still '+a+'.';
 }
 return b.v>0
  ? (A?'تتباطأ الكرة. إشارتا v وa مختلفتان.':'Slowing down. v and a have opposite signs.')
  : (A?'تزداد سرعة الكرة. إشارتا v وa متماثلتان.':'Speeding up. v and a have the same sign.');
}
function markerCrossings(P){
 if(!P.marker||P.pair)return [];
 const g=g_(P), disc=P.v0*P.v0-2*g*(P.marker-P.h0);
 if(disc < -1e-9)return [];
 const speed=Math.sqrt(Math.max(0,disc)), end=landT(P);
 // At the peak the two roots coincide. Include a crossing at release.
 return (speed<1e-6?[0]:[speed,-speed]).map(v=>({t:(P.v0-v)/g,v}))
  .filter(q=>q.t>=0&&q.t<=end);
}
const signedFall=v=>(v>=.05?'+':'')+n1(v);
function markerReading(P,A){
 const hits=markerCrossings(P);
 if(!hits.length)return A?'لا تصل الكرة إلى هذا الارتفاع.':'The ball never reaches this height.';
 const title=hits.length===2?(A?'تمرّ الكرة بهذا الارتفاع مرتين.':'Passes this height twice.'):(A?'تبلغ الكرة هذا الارتفاع مرة واحدة.':'Reaches this height once.');
 return title+hits.map(({t,v})=>{
  const dir=v>0?(A?'صعودًا':'Up'):v<0?(A?'نزولًا':'Down'):(A?'القمة':'Top');
  return '<span class="ff-hit">'+dir+' <bdi dir="ltr">'+t.toFixed(2)+' s</bdi> <bdi dir="ltr">v = '+signedFall(v)+' m/s</bdi></span>';
 }).join('')+(hits.length===2?(A?'السرعة القياسية في المرتين ':'Same speed both ways '):(A?'السرعة القياسية ':'Speed '))+
  '<bdi dir="ltr">'+n1(Math.abs(hits[0].v))+' m/s</bdi>.';
}
// SimKit suspends its scene (and readouts) when a phone scrolls down.
// Refresh just this list if an input change did not trigger a frame.
let fallRefresh=false;
function requestFallReadout(S,P){
 if(fallRefresh)return;
 fallRefresh=true;
 queueMicrotask(()=>{
  if(!fallRefresh)return;
  fallRefresh=false;
  const list=document.querySelector('#p-fall .readouts');
  if(!list)return;
  const rows=FF.readout(S,P,list.closest('.panel').lang);
  list.innerHTML=rows.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('');
 });
}
function syncMarker(P,A){
 fallRefresh=false;
 // SimKit rebuilds the controls on a language change.
 const slider=document.getElementById('sk-fall-marker');
 if(!slider)return;
 const field=slider.closest('.field');
 if(!field.hasAttribute('data-no-num'))field.setAttribute('data-no-num','');
 if(slider.disabled!==!!P.pair){slider.disabled=!!P.pair;field.hidden=!!P.pair}
 const value=P.marker?P.marker+' m':(A?'متوقفة':'Off');
 if(slider.getAttribute('aria-valuetext')!==value){
  slider.setAttribute('aria-valuetext',value);
  slider.value=P.marker;
  field.querySelector('output').textContent=value;
 }
}
const FF={
 init(P){return {t:0,done:false}},
 onParam(id,v,S,P){
  requestFallReadout(S,P);
  if(id==='marker')return;
  if(id==='pair'&&v)P.marker=0;
  S.t=0;S.done=false},
 step(dt,P,S,snd){if(S.done)return;const te=tEnd(P),was=objs(S.t,P);S.t=Math.min(te,S.t+dt*P.slow);if(S.t>=te-1e-9){S.t=te;S.done=true}
  if(snd){const now=objs(S.t,P);now.forEach((o,i)=>{if(o.land&&!was[i].land)snd.blip(140+i*60,.08,.05)})}},
 readout(S,P,L){const A=ar(L),g=g_(P),o=objs(S.t,P),G=(A?'−':'−')+g.toFixed(1)+' m/s²';
  syncMarker(P,A);
  if(P.pair)return [[A?'الزمن':'Time',S.t.toFixed(2)+' s'],[A?'ارتفاع المطرقة':'Hammer height',o[0].y.toFixed(2)+' m'],[A?'ارتفاع الريشة':'Feather height',o[1].y.toFixed(2)+' m'],[A?'سرعة المطرقة':'Hammer speed',Math.abs(o[0].v).toFixed(2)+' m/s'],[A?'سرعة الريشة':'Feather speed',Math.abs(o[1].v).toFixed(2)+' m/s'],[A?'الهواء':'Air',air(P)?(A?'نعم (الريشة تتباطأ)':'yes (slows the feather)'):(A?'لا يوجد':'none')]];
  const b=o[0],rows=[[A?'الزمن':'Time',S.t.toFixed(2)+' s'],[A?'الارتفاع y':'Height y',b.y.toFixed(1)+' m'],[A?'السرعة v (+ للأعلى)':'Velocity v (+ up)',n1(b.v)+' m/s'],[A?'التسارع a':'Acceleration a',b.land?'0 m/s²':G],
   [A?'أقصى ارتفاع':'Highest point',topH(P).toFixed(1)+' m'],[A?'زمن الوصول للقمة':'Time to the top',(P.v0>0?P.v0/g:0).toFixed(2)+' s']];
  const {dy,d}=fallPath(S.t,P,b);
  const wide=(label,text,cls='')=>['<span class="ff-wide '+cls+'">'+label+'</span>','<span dir="'+(A?'rtl':'ltr')+'">'+text+'</span>'];
  rows.push(wide(A?'الحركة':'Motion',fallMotion(S.t,P,b,A)));
  if(P.marker)rows.push(wide((A?'علامة الارتفاع':'Height marker')+' · <bdi dir="ltr">'+P.marker+' m</bdi>',markerReading(P,A),'ff-marker'));
  rows.push([A?'الإزاحة dy':'Displacement dy',signedFall(dy)+' m'],
   [A?'المسافة d':'Distance d',n1(d)+' m'],
   [A?'متوسط السرعة المتجهة':'Average velocity',S.t?signedFall(dy/S.t)+' m/s':'—'],
   [A?'متوسط السرعة القياسية':'Average speed',S.t?n1(d/S.t)+' m/s':'—'],
   wide(A?'تذكّر':'Remember',A?'للإزاحة والسرعة المتجهة إشارة، أما المسافة والسرعة القياسية فلا إشارة لهما.':'Displacement and velocity have a sign. Distance and speed do not.','ff-note'));
  return rows},
 badge(S,P,L){const A=ar(L);if(!P.pair&&atTop(S.t,P))return A?'في القمة: v = 0 لكن a = −g':'At the top: v = 0 but a = −g';return S.done?(A?'وصل إلى الأرض · اضغط إعادة':'Landed · press Restart'):''},
 hud(x,V,C,S,P,L,hi){const A=ar(L),te=Math.max(tEnd(P),.5),N=90,tr=niceT(te),cols=[C.a||'#2F6FD0',C.brass||'#B8913A'];
  const series=[];const nO=P.pair?2:1;for(let j=0;j<nO;j++)series.push([]);for(let i=0;i<=N;i++){const t=S.t*i/N,o=objs(t,P);o.forEach((q,j)=>series[j].push([t,q]))}
  const fullY=[],fullV=[];for(let i=0;i<=40;i++){objs(te*i/40,P).forEach(q=>{fullY.push(q.y);fullV.push(q.v)})}fullV.push(P.pair?0:P.v0);
  const B=boxes(V,3),g=g_(P),marker=P.pair?0:P.marker;
  // On a phone the original top row of graphs covers the upper pole.
  if(marker&&V.w<640&&window.__mg2?.is3d){
   const w=Math.min(140,V.w*.33),h=(V.h-64)/3;
   B.forEach((b,i)=>Object.assign(b,{x:V.w-w-6,y:28+i*(h+4),w,h}));
  }
  const heights=series.map((s,j)=>({c:cols[j],dash:j?[5,4]:[],pts:s.map(([t,q])=>[t,q.y])}));
  if(marker)heights.unshift({c:C.accent,dash:[5,4],pts:[[0,marker],[tr,marker]]});
  graph(x,B[0],C,{title:A?'y (m) الارتفاع':'Height y (m)',short:'y (m)',arf:A,tr,tstep:tr/5,yr:range(fullY.concat([topH(P),marker]),true),hi:hi==='yt',lines:heights});
  graph(x,B[1],C,{title:A?'v (m/s) السرعة':'Velocity v (m/s)',short:'v (m/s)',arf:A,tr,tstep:tr/5,yr:range(fullV,true),hi:hi==='vt',lines:series.map((s,j)=>({c:j?cols[1]:(C.ok||'#1E8A55'),dash:j?[5,4]:[],pts:s.map(([t,q])=>[t,q.v])})),note:!P.pair&&hi==='vt'?(A?'':'slope = ')+'a = −'+g.toFixed(1):'',noteS:'a = −'+g.toFixed(1)});
  graph(x,B[2],C,{title:A?'a (m/s²) التسارع':'Acceleration a (m/s²)',short:'a (m/s²)',arf:A,tr,tstep:tr/5,yr:[-g*1.25,g*.25],hi:hi==='at',lines:series.slice(0,1).map(s=>({c:C.hot||'#D9534F',pts:s.map(([t,q])=>[t,q.land?0:-g])}))});
  x.save();x.font='700 15px "IBM Plex Mono",monospace';x.fillStyle=C.ink;x.textAlign='left';if(V.w>=640){x.fillText('t = '+S.t.toFixed(2)+' s',12,22);x.font='600 12px '+(A?'system-ui':'"IBM Plex Mono",monospace');x.fillStyle=C.muted;x.fillText(A?'g = '+g.toFixed(1)+' m/s² · '+WORLDS[P.world][2]:WORLDS[P.world][1]+': g = '+g.toFixed(1)+' m/s²',12,40)}x.restore()},
 draw2d(x,V,C,S,P,hi){const wide=V.w>=640,marker=P.pair?0:P.marker,H=Math.max(2,topH(P),marker)*1.12+.5,top=wide?40:44+Math.min(92,V.h*.3),bot=V.h-30,sc=(bot-top)/H,cx=wide?(V.w-Math.min(330,V.w*.36))*.45:V.w*.5,Y=v=>bot-v*sc;
  x.fillStyle=alpha2(C.ink,.1);x.fillRect(0,bot,V.w,V.h-bot);x.strokeStyle=C.muted;x.fillStyle=C.muted;x.lineWidth=1.5;x.beginPath();x.moveTo(cx-60,Y(0));x.lineTo(cx-60,Y(H));x.stroke();x.font='600 10px "IBM Plex Mono",monospace';x.textAlign='right';
  const st=H>40?10:H>12?5:1;for(let v=0;v<=H;v+=st){x.beginPath();x.moveTo(cx-66,Y(v));x.lineTo(cx-60,Y(v));x.stroke();x.fillText(v+' m',cx-70,Y(v)+3)}
  if(marker){
   x.save();x.strokeStyle=C.accent;x.lineWidth=2;x.setLineDash([6,4]);x.beginPath();
   x.moveTo(cx-60,Y(marker));x.lineTo(cx+75,Y(marker));x.stroke();x.restore();
  }
  const dt=STROBE[P.strobe],te=tEnd(P),r=Math.max(4,Math.min(10,sc*.35));
  for(let t=0;t<=Math.min(S.t,te)+1e-9;t+=dt){objs(t,P).forEach((q,j)=>{const down=!P.pair&&t>P.v0/g_(P)&&P.v0>0;x.fillStyle=alpha2(j?C.brass:C.a||'#2F6FD0',hi==='dots'?.55:.28);x.beginPath();x.arc(cx+(P.pair?j*40:0)+(down?r*2.2:0),Y(q.y)-r,r,0,6.3);x.fill()})}
  objs(S.t,P).forEach((q,j)=>{const px=cx+(P.pair?j*40:0);x.fillStyle=j?(C.brass||'#B8913A'):(hi==='ball'?C.brass:C.accent);x.beginPath();x.arc(px,Y(q.y)-r,r,0,6.3);x.fill();
   if(Math.abs(q.v)>.05)arrow(x,px+r+6,Y(q.y)-r,px+r+6,Y(q.y)-r-q.v*sc*.15-(q.v>0?6:-6),C.ok||'#1E8A55');if(!q.land&&!P.pair)arrow(x,px-r-6,Y(q.y)-r,px-r-6,Y(q.y)-r+12+g_(P)*1.6,C.hot||'#D9534F')})},
 three:null};
function niceT(t){const s=[1,2,2.5,5,10,15,20,25,30,40,50];for(const v of s)if(v>=t)return v;return Math.ceil(t/10)*10}

const GF={};
FF.three={fov:m=>m==='ride'?72:42,
 build(TH,sc,S,C){sc.add(new TH.HemisphereLight(0xffffff,0x667766,.8));const dl=new TH.DirectionalLight(0xffffff,.6);dl.position.set(20,50,30);sc.add(dl);
  GF.ground=new TH.Mesh(new TH.CircleGeometry(60,40),new TH.MeshStandardMaterial({color:0x9cbf86,roughness:1}));GF.ground.rotation.x=-Math.PI/2;sc.add(GF.ground);
  GF.pad=new TH.Mesh(new TH.CylinderGeometry(1.2,1.4,.2,24),new TH.MeshStandardMaterial({color:0x8a949a}));GF.pad.position.y=.1;sc.add(GF.pad);
  GF.ball=new TH.Mesh(new TH.SphereGeometry(.35,24,16),new TH.MeshStandardMaterial({color:0xe07a2e,roughness:.45}));sc.add(GF.ball);
  GF.ghost=new TH.InstancedMesh(new TH.SphereGeometry(.35,12,8),new TH.MeshStandardMaterial({color:0xe07a2e,transparent:true,opacity:.35}),400);sc.add(GF.ghost);
  GF.ghost2=new TH.InstancedMesh(new TH.SphereGeometry(.12,8,6),new TH.MeshStandardMaterial({color:0xf5f5f5,transparent:true,opacity:.5}),400);sc.add(GF.ghost2);
  const ham=new TH.Group(),hm=new TH.MeshStandardMaterial({color:0x6f7a80,metalness:.6,roughness:.35});const hh=new TH.Mesh(new TH.BoxGeometry(.5,.25,.25),hm);hh.position.y=.0;ham.add(hh);
  const st=new TH.Mesh(new TH.CylinderGeometry(.05,.05,.8,8),new TH.MeshStandardMaterial({color:0x8a5a2b}));st.position.y=.5;ham.add(st);GF.ham=ham;sc.add(ham);
  const fe=new TH.Mesh(new TH.SphereGeometry(.4,16,8),new TH.MeshStandardMaterial({color:0xf5f5f5,roughness:.9}));fe.scale.set(.25,1,.08);GF.fea=fe;sc.add(fe);
  GF.varr=new TH.ArrowHelper(new TH.Vector3(0,1,0),new TH.Vector3(),1,0x1e8a55,.5,.35);sc.add(GF.varr);GF.aarr=new TH.ArrowHelper(new TH.Vector3(0,-1,0),new TH.Vector3(),1,0xd9534f,.5,.35);sc.add(GF.aarr);
  // A single instanced row of dashes stays visible from all three cameras.
  GF.marker=new TH.InstancedMesh(new TH.BoxGeometry(.29,1,.045),new TH.MeshBasicMaterial({color:C.accent}),12);
  for(let i=0;i<12;i++)GF.marker.setMatrixAt(i,new TH.Matrix4().makeTranslation(-2.28+i*.43,0,.12));
  sc.add(GF.marker);
  GF.pole=null;GF.poleH=-1},
 update(TH,S,P,C,hi,cm){const sc=GF.ball.parent,H=Math.max(5,Math.ceil(topH(P)+1));
  if(GF.poleH!==H){if(GF.pole){sc.remove(GF.pole)}const g=new TH.Group(),pm=new TH.MeshStandardMaterial({color:0xffffff});const p=new TH.Mesh(new TH.BoxGeometry(.18,H,.18),pm);p.position.y=H/2;g.add(p);
   const big=H>40?10:5;for(let v=0;v<=H;v+=1){const tk=new TH.Mesh(new TH.BoxGeometry(v%big===0?.9:.4,.05,.05),new TH.MeshStandardMaterial({color:v%big===0?0xb8913a:0x444444}));tk.position.set(v%big===0?.45:.2,v,0);g.add(tk);
    if(v%big===0){const s=label3(TH,v+' m',C.dark?'#ffffff':'#13232b',Math.max(.7,H/22));s.position.set(-1.3,v,0);g.add(s)}}
   g.position.set(-2.4,0,0);sc.add(g);GF.pole=g;GF.poleH=H}
  GF.ground.material.color.set(C.dark?'#3c4a3a':(P.world===1?'#b9b6ae':'#a9c495'));
  const o=objs(S.t,P),pair=P.pair;GF.ball.visible=!pair&&cm!=='ride';GF.ham.visible=pair;GF.fea.visible=pair;
  GF.narrow=window.__mg2?.el.clientWidth<640;
  GF.marker.visible=!pair&&P.marker>0;
  if(GF.marker.visible){
   GF.marker.position.y=P.marker;
   GF.marker.scale.y=cm==='observer'?Math.max(.09,Math.max(H,P.marker)*(GF.narrow?.012:.006)):.04;
   GF.marker.material.color.set(C.accent);
  }
  if(!pair){GF.ball.position.set(0,o[0].y+.35,0);GF.ball.material.color.set(hi==='ball'?(C.brass||'#B8913A'):'#E07A2E')}
  else{GF.ham.position.set(-.6,o[0].y+.15,0);GF.fea.position.set(.8,o[1].y+.4,0);GF.fea.rotation.z=air(P)&&!o[1].land?Math.sin(S.t*5)*.5:0}
  const dt=STROBE[P.strobe],m4=new TH.Matrix4(),te=tEnd(P);let k=0,k2=0;
  for(let t=0;t<=Math.min(S.t,te)+1e-9&&k<400;t+=dt){const q=objs(t,P);if(!pair){const down=P.v0>0&&t>P.v0/g_(P);m4.makeTranslation(down?.8:0,q[0].y+.35,0);GF.ghost.setMatrixAt(k++,m4)}
   else{m4.makeTranslation(-.6,q[0].y+.15,.6);GF.ghost.setMatrixAt(k++,m4);m4.makeTranslation(.8,q[1].y+.4,.6);GF.ghost2.setMatrixAt(k2++,m4)}}
  GF.ghost.count=k;GF.ghost2.count=k2;GF.ghost.instanceMatrix.needsUpdate=true;GF.ghost2.instanceMatrix.needsUpdate=true;GF.ghost.material.opacity=hi==='dots'?.6:.3;GF.ghost.material.color.set(pair?'#6F7A80':'#E07A2E');
  const b=o[0],bx=pair?-.6:0;if(!pair&&Math.abs(b.v)>.05){GF.varr.visible=true;GF.varr.position.set(bx+.7,b.y+.35,0);GF.varr.setDirection(new TH.Vector3(0,Math.sign(b.v),0));const L=Math.max(.6,Math.abs(b.v)*.15);GF.varr.setLength(L,Math.min(.5,L*.4),.35)}else GF.varr.visible=false;
  if(!pair&&!b.land){GF.aarr.visible=true;GF.aarr.position.set(bx-.7,b.y+.35,0);const L=.5+g_(P)*.08;GF.aarr.setLength(L,.4,.3)}else GF.aarr.visible=false},
 observer(S,P){const H=Math.max(4,topH(P),P.pair?0:P.marker);
  const offset=GF.narrow&&!P.pair&&P.marker?H*.19:0;
  return {pos:[H*.55+5+offset,H*.5+2,H*1.25+8],look:[1.5+offset,H*.48,0]}},
 zoom(S,P){const o=objs(S.t,P)[0];return {pos:[4.6,o.y+1.6,8.5],look:[P.pair?.1:0,o.y+.4,0]}},
 ride(S,P){const o=objs(S.t,P)[0];return {pos:[P.pair?-.6:0,o.y+.6,1.2],look:[-2.4,o.y+.2,0]}}};

const FF_SPEC={id:'fall',lang:'en',cam:'observer',title:{en:'Free fall',ar:'السقوط الحر'},
 ui:{en:{ride:'Ride with the ball'},ar:{ride:'رافِق الكرة'}},
 alt:{en:'A ball thrown straight up beside a measuring pole, with strobe images and graphs of height, velocity and acceleration.',ar:'كرة تُقذف رأسيًا بجانب عمود قياس مع صور متتابعة ورسوم للارتفاع والسرعة والتسارع.'},
 params:[{id:'v0',hero:true,label:{en:'Throw velocity (up +)',ar:'سرعة القذف (+ للأعلى)'},min:-10,max:25,step:.5,value:20,unit:'m/s'},
  {id:'h0',label:{en:'Start height',ar:'ارتفاع البداية'},min:0,max:30,step:1,value:0,unit:'m'},
  {id:'world',label:{en:'Where',ar:'المكان'},min:0,max:2,step:1,value:0,fmt:(v,L)=>(L==='ar'?WORLDS[v][2]:WORLDS[v][1])+' (g = '+WORLDS[v][0]+')'},
  {id:'pair',label:{en:'Objects',ar:'الأجسام'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'مطرقة وريشة':'hammer + feather'):(L==='ar'?'كرة واحدة':'one ball')},
  {id:'marker',label:{en:'Height marker',ar:'علامة الارتفاع'},min:0,max:40,step:1,value:0,fmt:(v,L)=>v?v+' m':(ar(L)?'متوقفة':'Off')},
  {id:'strobe',label:{en:'Strobe: one image every',ar:'صورة متتابعة كل'},min:0,max:3,step:1,value:1,fmt:v=>STROBE[v]+' s'},
  {id:'slow',label:{en:'Speed of time',ar:'سرعة الزمن'},min:.25,max:1,step:.25,value:1,fmt:(v,L)=>v===1?(L==='ar'?'حقيقي':'real'):'× '+v}],
 elements:[{id:'ball',label:{en:'Ball',ar:'الكرة'},note:{en:'Up is positive. Gravity pulls it down at g = 9.8 m/s² on the way up, at the top and on the way down.',ar:'الأعلى موجب. الجاذبية تشده للأسفل بتسارع g = 9.8 m/s² أثناء الصعود وفي القمة وأثناء النزول.'}},
  {id:'dots',label:{en:'Strobe images',ar:'الصور المتتابعة'},note:{en:'Pictures of the ball at equal time steps. Going down they get farther apart: it speeds up.',ar:'صور للكرة على فترات زمنية متساوية. في النزول تتباعد: الكرة تتسارع.'}},
  {id:'yt',label:{en:'y–t graph',ar:'منحنى الارتفاع والزمن'},note:{en:'A parabola. Its slope is the velocity: zero at the top.',ar:'قطع مكافئ. ميله هو السرعة: صفر في القمة.'}},
  {id:'vt',label:{en:'v–t graph',ar:'منحنى السرعة والزمن'},note:{en:'A straight line with slope −9.8 m/s². It crosses zero at the top and keeps going.',ar:'خط مستقيم ميله −9.8 m/s². يمر بالصفر عند القمة ويستمر.'}},
  {id:'at',label:{en:'a–t graph',ar:'منحنى التسارع والزمن'},note:{en:'Flat at −9.8 m/s² the whole flight, even at the top.',ar:'ثابت عند −9.8 m/s² طوال الطيران، حتى في القمة.'}}],
 beats:[
  {label:{en:'Dropped: strobe every 0.06 s',ar:'كرة تُترك: صورة كل 0.06 s'},cam:'observer',reset:true,set:{v0:0,h0:10,world:0,pair:0,marker:0,strobe:0,slow:.25},play:true,focus:'dots',
   caption:{en:'Like the book\'s strobe photo: one image every 0.06 s. The gaps grow because the ball speeds up by 9.8 m/s every second. Time runs at a quarter of real speed.',ar:'مثل الصورة المتتابعة في الكتاب: صورة كل 0.06 s. تتزايد المسافات لأن سرعة الكرة تزداد 9.8 m/s كل ثانية. الزمن يجري بربع سرعته الحقيقية.'}},
  {label:{en:'Thrown up at 20 m/s',ar:'قذف للأعلى بسرعة 20 m/s'},cam:'observer',reset:true,set:{v0:20,h0:0,world:0,pair:0,marker:0,strobe:2,slow:1},play:true,focus:'vt',
   caption:{en:'Up is positive and a = −9.8 m/s². After 1 s: v = 20 − 9.8 = +10.2 m/s, still going up but slower. The v–t graph is a straight line with slope −9.8 m/s².',ar:'الأعلى موجب و a = −9.8 m/s². بعد 1 s: v = 20 − 9.8 = +10.2 m/s، ما زالت تصعد لكن أبطأ. منحنى v–t خط مستقيم ميله −9.8 m/s².'}},
  {label:{en:'At the top: v = 0, a = −9.8',ar:'في القمة: v = 0 و a = −9.8'},cam:'zoom',reset:true,set:{v0:20,h0:0,world:0,pair:0,marker:0,strobe:2,slow:.5},play:true,focus:'at',
   caption:{en:'The ball stops for an instant at t = 20 ÷ 9.8 = 2.04 s, 20.4 m up. Its velocity is zero, but its acceleration is still −9.8 m/s² (red arrow): gravity never switches off.',ar:'تتوقف الكرة لحظة عند t = 20 ÷ 9.8 = 2.04 s على ارتفاع 20.4 m. سرعتها صفر، لكن تسارعها ما زال −9.8 m/s² (السهم الأحمر): الجاذبية لا تتوقف أبدًا.'}},
  {label:{en:'Coming down: a parabola',ar:'النزول: قطع مكافئ'},cam:'ride',reset:true,set:{v0:20,h0:0,world:0,pair:0,marker:0,strobe:2,slow:1},play:true,focus:'yt',
   caption:{en:'Ride with the ball. The y–t graph is a parabola, symmetric about the top. It lands after 4.08 s, moving at 20 m/s downward: v = −20 m/s.',ar:'رافِق الكرة. منحنى y–t قطع مكافئ متماثل حول القمة. تهبط بعد 4.08 s بسرعة 20 m/s للأسفل: v = −20 m/s.'}},
  {label:{en:'Height marker · 15 m',ar:'علامة الارتفاع · 15 m'},cam:'observer',reset:true,set:{v0:20,h0:0,world:0,pair:0,marker:15,strobe:2,slow:.5},play:true,focus:'yt',
   caption:{en:'Same height, twice. The quadratic gives two times. Both are real.',ar:'تبلغ الكرة الارتفاع نفسه مرتين. تعطينا المعادلة التربيعية زمنين حقيقيين، أحدهما للصعود والآخر للنزول.'}},
  {label:{en:'Hammer and feather on the Moon',ar:'المطرقة والريشة على القمر'},cam:'zoom',reset:true,set:{v0:0,h0:2,world:1,pair:1,marker:0,strobe:1,slow:1},play:true,
   caption:{en:'Like Apollo 15: on the Moon there is no air, so the hammer and the feather fall together (g = 1.6 m/s²) and land after 1.6 s. Now set Where to Earth: air slows the feather.',ar:'مثل رحلة أبولو 15: لا يوجد هواء على القمر، فتسقط المطرقة والريشة معًا (g = 1.6 m/s²) وتصلان بعد 1.6 s. غيّر المكان إلى الأرض: الهواء يبطئ الريشة.'}}],
 module:FF};

/* ---------- challenge (book examples, M2–M3) ---------- */
// The new questions use Earth gravity. The original challenge shuffles each set.
// Determine base direction from the question, including mixed Arabic and SI text.
$('#qText').dir='auto';
const fallArabic=()=>(document.querySelector('#p-fall .panel')?.lang||document.documentElement.lang)==='ar';
const fallUnit=(x,u)=>'⁦'+x+' '+u+'⁩';
const fallPair=([v,d])=>fallUnit(n1(v),'m/s')+' · '+fallUnit(n1(d),'m');
const impactPair=([t,v])=>fallUnit(t.toFixed(2),'s')+' · '+fallUnit(n1(v),'m/s');
function cliffThrow(vi,t){
 const a=-WORLDS[0][0];
 return {vf:vi+a*t,dy:vi*t+.5*a*t*t};
}
const GEN=[
 ()=>{const v=pick([5,12,15]),t=pick([3.0,4.0,2.5]);return [`A motorcyclist moves at a constant ${v} m/s east for ${t.toFixed(1)} s, starting at x = 0. Where is the motorcyclist at the end (east positive)?`,uniq(v*t,[v/t,v+t,v*t*2],' m'),0,`x = v̄t + xᵢ = ${v} × ${t.toFixed(1)} + 0 = ${sf(v*t)} m.`]},
 ()=>{const d=pick([25,40,100]),t=pick([5.0,8.0,10.0]),v=d/t;return [`A runner's position–time graph is a straight line from 0 m at 0 s to ${d} m at ${t.toFixed(1)} s. What is the runner's velocity?`,uniq(v,[d*t,t/d,v*2],' m/s'),0,`Velocity = slope = Δx/Δt = ${d} m ÷ ${t.toFixed(1)} s = ${sf(v)} m/s.`]},
 ()=>{const vi=pick([4.0,6.0]),vf=-vi,t=10.0,a=(vf-vi)/t;return [`During wind sprints a player goes from ${vi.toFixed(1)} m/s to ${vf.toFixed(1)} m/s in ${t.toFixed(1)} s. What is the average acceleration?`,uniq(a,[0,-a,(vf+vi)/t-.4],' m/s²'),0,`ā = Δv/Δt = (${vf.toFixed(1)} − ${vi.toFixed(1)}) ÷ ${t.toFixed(1)} = ${sf(a)} m/s². The sign matters.`]},
 ()=>{const t=pick([2.0,6.0]),v=2.0-.5*t;return [`A golf ball rolls up a hill at 2.0 m/s and slows down at 0.50 m/s² (a = −0.50 m/s²). What is its velocity after ${t.toFixed(1)} s?`,uniq(v,[2.0+.5*t,-v,2.0*t],' m/s'),0,`vf = vi + at = 2.0 + (−0.50)(${t.toFixed(1)}) = ${sf(v)} m/s.${v<0?' Negative: it is rolling back down.':''}`]},
 ()=>{const a=pick([3.5,2.5,4.0]),v=pick([25,20]),d=v*v/(2*a);return [`A car starts from rest and accelerates at ${a} m/s² until it reaches ${v} m/s. How far does it travel?`,uniq(d,[v*v/a,v/a,v*a],' m'),0,`vf² = vi² + 2aΔx → Δx = ${v}² ÷ (2 × ${a}) = ${sf(d)} m.`]},
 ()=>{const v=25,tr=.45,b=8.5,d1=v*tr,d2=v*v/(2*b);return [`A driver moving at 25 m/s sees danger. Reaction time is 0.45 s, then the car brakes at 8.5 m/s². How far does the car go before it stops?`,uniq(d1+d2,[d2,d1,v*v/b],' m'),0,`Reaction: 25 × 0.45 = ${sf(d1)} m. Braking: 25² ÷ (2 × 8.5) = ${sf(d2)} m. Total ${sf(d1+d2)} m.`]},
 ()=>{const v=pick([20,15,10]),t=pick([1,2]),vf=v-9.8*t;return [`A ball is thrown straight up at ${v} m/s. What is its velocity ${t} s later? (up is positive, g = 9.8 m/s²)`,uniq(vf,[v+9.8*t,-vf,9.8*t],' m/s'),0,`vf = vi + at = ${v} + (−9.8)(${t}) = ${sf(vf)} m/s.`]},
 ()=>{const v=pick([20,15,10]),h=v*v/(2*9.8);return [`A ball is thrown straight up at ${v} m/s. How high does it rise above the hand?`,uniq(h,[v*v/9.8,v/9.8,2*h],' m'),0,`At the top v = 0: 0 = ${v}² − 2(9.8)Δy → Δy = ${v}² ÷ 19.6 = ${sf(h)} m.`]},
 ()=>['A ball thrown straight up is at its highest point. Which is true?',['v = 0 and a = 9.8 m/s² downward','v = 0 and a = 0','v = 9.8 m/s and a = 0','v is greatest and a = 0'],0,'At the top the ball stops for an instant, but gravity still pulls it down, so a = −9.8 m/s².'],
 ()=>['On a velocity–time graph, what does the area between the line and the time axis give?',['The displacement','The acceleration','The velocity','The time'],0,'Area = velocity × time = displacement. The slope gives the acceleration.'],
 ()=>['A car moves in the negative direction and its acceleration is positive. What is happening?',['It is slowing down','It is speeding up','It is at rest','It moves at constant velocity'],0,'When v and a have opposite signs the object slows down.'],
 ()=>['On the Moon an astronaut drops a hammer and a feather together. Which lands first?',['They land together','The hammer','The feather','It depends on the height'],0,'There is no air on the Moon, so both fall with the same acceleration (about 1.6 m/s²).'],
 ()=>{const A=fallArabic(),t=pick([3,4,5]),{vf,dy}=cliffThrow(0,t),s=-vf,d=-dy;
  return [A?'تُركت كرة تسقط من السكون. بعد '+fallUnit(t,'s')+'، ما سرعتها القياسية والمسافة التي قطعتها؟':`A ball drops from rest. After ${t} s, find speed and distance.`,
   uniq([s,d],[[vf,dy],[s,2*d],[s/2,d]],'',fallPair),0,'⁦gt = '+n1(s)+' m/s, ½gt² = '+n1(d)+' m⁩.']},
 ()=>{const A=fallArabic(),vi=pick([-15,-20,-24]),t=pick([4,5,7]),{vf,dy}=cliffThrow(vi,t);
  return [A?'قُذفت كرة إلى أسفل من جرف. السرعة الابتدائية '+fallUnit(n1(vi),'m/s')+'، والأعلى موجب. أوجد ⁦vf⁩ و⁦dy⁩ بعد '+fallUnit(t,'s')+'.':`Throw a ball down from a cliff. Up is positive. vi = ${n1(vi)} m/s. Find vf and dy after ${t} s.`,
   uniq([vf,dy],[[-vf,dy],[2*vi-vf,2*vi*t-dy],[vf,-dy]],'',fallPair),0,'⁦vf = vi + at, dy = vi·t + ½at², a = −9.8 m/s²⁩.']},
 ()=>{const A=fallArabic(),v=pick([15,20,24]),t=pick([4,5,7]),h=-cliffThrow(-v,t).dy;
  return [A?'قُذف حجر إلى أسفل بسرعة '+fallUnit(v,'m/s')+' من جرف. وصل إلى الأرض بعد '+fallUnit(t,'s')+'. ما ارتفاع الجرف؟':`Throw a stone straight down. Its speed leaving the cliff is ${v} m/s. It lands after ${t} s. How high is the cliff?`,
   uniq(h,[h-v*t,v*t,2*h-v*t],' m',n1),0,'⁦h = −dy = '+v+' × '+t+' + ½ × 9.8 × '+t+'² = '+n1(h)+' m⁩.']},
 ()=>{const A=fallArabic(),h=pick([300,500,700]),g=WORLDS[0][0],t=Math.sqrt(2*h/g),v=-g*t;
  return [A?'سقط حجر من السكون من ارتفاع '+fallUnit(h,'m')+'. الأعلى موجب. أوجد زمن السقوط والسرعة المتجهة لحظة الاصطدام.':`Drop a rock from a ${h} m building. Up is positive. Find fall time and impact velocity.`,
   uniq([t,v],[[t,-v],[t/Math.SQRT2,v/Math.SQRT2],[2*t,2*v]],'',impactPair),0,'⁦t = √(2h/g) = '+t.toFixed(2)+' s, vf = −gt = '+n1(v)+' m/s⁩.']},
 ()=>{const A=fallArabic(),v=pick([10,15,20]);
  return A?['قُذفت كرة إلى أعلى بسرعة '+fallUnit(v,'m/s')+' وأُمسكت عند ارتفاع البداية. أيّ كميتين تساويان صفرًا للرحلة كاملة؟',
   ['الإزاحة ومتوسط السرعة المتجهة','المسافة ومتوسط السرعة القياسية','الإزاحة ومتوسط السرعة القياسية','المسافة ومتوسط السرعة المتجهة'],0,'عادت الكرة إلى ارتفاع البداية، فالإزاحة صفر والمسافة موجبة.']:
   [`Throw a ball straight up at ${v} m/s. Catch it at its starting height. Which two quantities equal zero overall?`,
   ['Displacement and average velocity','Distance and average speed','Displacement and average speed','Distance and average velocity'],0,'It returns to its starting height. The path length is positive.']},
 ()=>{const A=fallArabic(),v=pick([10,15,20]);
  return A?['تمرّ كرة بنافذة صعودًا بسرعة '+fallUnit(v,'m/s')+' ثم تعود نزولًا. أهمل مقاومة الهواء. كم مرة تمرّ بالنافذة؟ وكيف تتغير سرعتها المتجهة؟',
   ['مرتين، بالمقدار نفسه وإشارتين متعاكستين','مرتين، بالمقدار والإشارة نفسيهما','مرة واحدة، وسرعتها صفر','مرتين، بسرعة أكبر نزولًا'],0,'عند الارتفاع نفسه يتساوى مقدار السرعة وينعكس اتجاهها.']:
   [`A ball passes a window rising at ${v} m/s. It falls back past it. Ignore air resistance. How many passes? Compare the velocities.`,
   ['Twice, equal speeds and opposite signs','Twice, equal speeds and identical signs','Once, with zero velocity','Twice, faster on the way down'],0,`Upward velocity is +${v} m/s. Downward velocity is −${v} m/s.`]}];

/* ======================= YOUR EXERCISE =======================
   The equations and the kinds of exercise. solve-kit.js finds the way through them. SI units inside. */
const quad=(a,b,c)=>{if(Math.abs(a)<1e-14)return Math.abs(b)<1e-14?null:[-c/b];const d=b*b-4*a*c,z=1e-10*(b*b+Math.abs(4*a*c));if(d<-z)return [];const r=Math.sqrt(Math.max(0,d));return [(-b+r)/(2*a),(-b-r)/(2*a)].sort((p,q)=>p-q)};
const fN=v=>SolveKit.fmt(v,3);
const pm=v=>v===0?[0]:[v,-v];
function noReach(vi,a,dx,down){const s=vi*vi/(2*Math.abs(a));return down?{en:`The ball only rises ${fN(s)} m, so it never gets to Δy = ${fN(dx)} m.`,ar:`ترتفع الكرة ${fN(s)} m فقط، فلا تصل إلى Δy = ${fN(dx)} m.`}:
 {en:`It stops after ${fN(s)} m and turns back, so it never gets to Δx = ${fN(dx)} m.`,ar:`يتوقف الجسم بعد ${fN(s)} m ثم يعود، فلا يصل إلى Δx = ${fN(dx)} m.`}}
/* constant acceleration. m = names of the variables of one part of a trip */
function accEqs(m,part){const e=(t,v,r,s)=>({t,v,r,s,m,part});return [
 e('v_f = v_i + at',['vf','vi','a','t'],k=>[k.vf,k.vi+k.a*k.t,Math.abs(k.vi)],{
  vf:(k,N)=>({f:'v_i + at',n:`${N('vi')} + ${N('a')} × ${N('t')}`,v:[k.vi+k.a*k.t]}),
  vi:(k,N)=>({f:'v_f − at',n:`${N('vf')} − ${N('a')} × ${N('t')}`,v:[k.vf-k.a*k.t]}),
  a:(k,N)=>k.t?{f:'(v_f − v_i) ÷ t',n:`(${N('vf')} − ${N('vi')}) ÷ ${N('t')}`,v:[(k.vf-k.vi)/k.t]}:null,
  t:(k,N)=>k.a?{f:'(v_f − v_i) ÷ a',n:`(${N('vf')} − ${N('vi')}) ÷ ${N('a')}`,v:[(k.vf-k.vi)/k.a]}:Math.abs(k.vf-k.vi)>1e-9?{v:[],no:{en:'With a = 0 the velocity cannot change.',ar:'عندما يكون a = 0 لا يمكن أن تتغير السرعة.'}}:null}),
 e('Δx = v_i t + ½at²',['dx','vi','a','t'],k=>[k.dx,k.vi*k.t+.5*k.a*k.t*k.t,Math.abs(k.vi*k.t)],{
  dx:(k,N)=>({f:'v_i t + ½at²',n:`${N('vi')} × ${N('t')} + ½ × ${N('a')} × ${N('t')}²`,v:[k.vi*k.t+.5*k.a*k.t*k.t]}),
  vi:(k,N)=>k.t?{f:'(Δx − ½at²) ÷ t',n:`(${N('dx')} − ½ × ${N('a')} × ${N('t')}²) ÷ ${N('t')}`,v:[(k.dx-.5*k.a*k.t*k.t)/k.t]}:null,
  a:(k,N)=>k.t?{f:'2(Δx − v_i t) ÷ t²',n:`2 × (${N('dx')} − ${N('vi')} × ${N('t')}) ÷ ${N('t')}²`,v:[2*(k.dx-k.vi*k.t)/(k.t*k.t)]}:null,
  t:(k,N)=>{if(!k.a)return k.vi?{f:'Δx ÷ v_i',n:`${N('dx')} ÷ ${N('vi')}`,v:[k.dx/k.vi]}:null;
   if(!k.vi)return k.dx/k.a<0?{v:[],no:{en:'From rest it moves the same way as a. Check the signs of Δx and a.',ar:'من السكون يتحرك الجسم باتجاه a. راجع إشارتي Δx و a.'}}:{f:'√(2Δx ÷ a)',n:`√(2 × ${N('dx')} ÷ ${N('a')})`,v:[Math.sqrt(2*k.dx/k.a)]};
   const v=quad(.5*k.a,k.vi,-k.dx);return v.length?{f:'(−v_i ± √(v_i² + 2aΔx)) ÷ a',n:`(−${N('vi')} ± √(${N('vi')}² + 2 × ${N('a')} × ${N('dx')})) ÷ ${N('a')}`,v}:{v,no:noReach(k.vi,k.a,k.dx)}}}),
 e('v_f² = v_i² + 2aΔx',['vf','vi','a','dx'],k=>[k.vf*k.vf,k.vi*k.vi+2*k.a*k.dx,k.vi*k.vi],{
  vf:(k,N)=>{const d=k.vi*k.vi+2*k.a*k.dx;return d<-1e-9*(k.vi*k.vi+1e-9)?{v:[],no:noReach(k.vi,k.a,k.dx)}:{f:'±√(v_i² + 2aΔx)',n:`±√(${N('vi')}² + 2 × ${N('a')} × ${N('dx')})`,v:pm(Math.sqrt(Math.max(0,d)))}},
  vi:(k,N)=>{const d=k.vf*k.vf-2*k.a*k.dx;return d<-1e-9*(k.vf*k.vf+1e-9)?{v:[],no:{en:'The final velocity is too small for this distance and acceleration.',ar:'السرعة النهائية أصغر من الممكن لهذه المسافة وهذا التسارع.'}}:{f:'±√(v_f² − 2aΔx)',n:`±√(${N('vf')}² − 2 × ${N('a')} × ${N('dx')})`,v:pm(Math.sqrt(Math.max(0,d)))}},
  a:(k,N)=>k.dx?{f:'(v_f² − v_i²) ÷ (2Δx)',n:`(${N('vf')}² − ${N('vi')}²) ÷ (2 × ${N('dx')})`,v:[(k.vf*k.vf-k.vi*k.vi)/(2*k.dx)]}:null,
  dx:(k,N)=>k.a?{f:'(v_f² − v_i²) ÷ (2a)',n:`(${N('vf')}² − ${N('vi')}²) ÷ (2 × ${N('a')})`,v:[(k.vf*k.vf-k.vi*k.vi)/(2*k.a)]}:null}),
 e('Δx = ½(v_i + v_f)t',['dx','vi','vf','t'],k=>[k.dx,.5*(k.vi+k.vf)*k.t,.5*(Math.abs(k.vi)+Math.abs(k.vf))*k.t],{
  dx:(k,N)=>({f:'½(v_i + v_f)t',n:`½ × (${N('vi')} + ${N('vf')}) × ${N('t')}`,v:[.5*(k.vi+k.vf)*k.t]}),
  t:(k,N)=>k.vi+k.vf?{f:'2Δx ÷ (v_i + v_f)',n:`2 × ${N('dx')} ÷ (${N('vi')} + ${N('vf')})`,v:[2*k.dx/(k.vi+k.vf)]}:null,
  vi:(k,N)=>k.t?{f:'2Δx ÷ t − v_f',n:`2 × ${N('dx')} ÷ ${N('t')} − ${N('vf')}`,v:[2*k.dx/k.t-k.vf]}:null,
  vf:(k,N)=>k.t?{f:'2Δx ÷ t − v_i',n:`2 × ${N('dx')} ÷ ${N('t')} − ${N('vi')}`,v:[2*k.dx/k.t-k.vi]}:null})]}
function constEq(m,part){return {t:'Δx = vt',v:['dx','v','t'],m,part,r:k=>[k.dx,k.v*k.t],s:{
 dx:(k,N)=>({f:'vt',n:`${N('v')} × ${N('t')}`,v:[k.v*k.t]}),
 v:(k,N)=>k.t?{f:'Δx ÷ t',n:`${N('dx')} ÷ ${N('t')}`,v:[k.dx/k.t]}:null,
 t:(k,N)=>k.v?{f:'Δx ÷ v',n:`${N('dx')} ÷ ${N('v')}`,v:[k.dx/k.v]}:k.dx?{v:[],no:{en:'With v = 0 it never gets there.',ar:'عندما تكون v = 0 لا يصل الجسم أبدًا.'}}:null}}}
const diffEq=(t,d,f,i,ds,fs,is)=>({t,v:[d,f,i],r:k=>[k[d],k[f]-k[i],Math.abs(k[f])],s:{
 [d]:(k,N)=>({f:`${fs} − ${is}`,n:`${N(f)} − ${N(i)}`,v:[k[f]-k[i]]}),[f]:(k,N)=>({f:`${is} + ${ds}`,n:`${N(i)} + ${N(d)}`,v:[k[i]+k[d]]}),[i]:(k,N)=>({f:`${fs} − ${ds}`,n:`${N(f)} − ${N(d)}`,v:[k[f]-k[d]]})}});
const posEq=diffEq('Δx = x_f − x_i','dx','xf','xi','Δx','x_f','x_i');
const fallEqs=[
 {t:'v_f = v_i − gt',v:['vf','vi','g','t'],r:k=>[k.vf,k.vi-k.g*k.t,Math.abs(k.vi)],s:{
  vf:(k,N)=>({f:'v_i − gt',n:`${N('vi')} − ${N('g')} × ${N('t')}`,v:[k.vi-k.g*k.t]}),vi:(k,N)=>({f:'v_f + gt',n:`${N('vf')} + ${N('g')} × ${N('t')}`,v:[k.vf+k.g*k.t]}),
  g:(k,N)=>k.t?{f:'(v_i − v_f) ÷ t',n:`(${N('vi')} − ${N('vf')}) ÷ ${N('t')}`,v:[(k.vi-k.vf)/k.t]}:null,t:(k,N)=>k.g?{f:'(v_i − v_f) ÷ g',n:`(${N('vi')} − ${N('vf')}) ÷ ${N('g')}`,v:[(k.vi-k.vf)/k.g]}:null}},
 {t:'Δy = v_i t − ½gt²',v:['dy','vi','g','t'],r:k=>[k.dy,k.vi*k.t-.5*k.g*k.t*k.t,Math.abs(k.vi*k.t)],s:{
  dy:(k,N)=>({f:'v_i t − ½gt²',n:`${N('vi')} × ${N('t')} − ½ × ${N('g')} × ${N('t')}²`,v:[k.vi*k.t-.5*k.g*k.t*k.t]}),
  vi:(k,N)=>k.t?{f:'(Δy + ½gt²) ÷ t',n:`(${N('dy')} + ½ × ${N('g')} × ${N('t')}²) ÷ ${N('t')}`,v:[(k.dy+.5*k.g*k.t*k.t)/k.t]}:null,
  g:(k,N)=>k.t?{f:'2(v_i t − Δy) ÷ t²',n:`2 × (${N('vi')} × ${N('t')} − ${N('dy')}) ÷ ${N('t')}²`,v:[2*(k.vi*k.t-k.dy)/(k.t*k.t)]}:null,
  t:(k,N)=>{if(!k.g)return k.vi?{f:'Δy ÷ v_i',n:`${N('dy')} ÷ ${N('vi')}`,v:[k.dy/k.vi]}:null;
   if(!k.vi)return k.dy>0?{v:[],no:{en:'A dropped ball goes down, so Δy must be negative.',ar:'الكرة المتروكة تنزل، لذلك تكون Δy سالبة.'}}:{f:'√(−2Δy ÷ g)',n:`√(−2 × ${N('dy')} ÷ ${N('g')})`,v:[Math.sqrt(-2*k.dy/k.g)]};
   const v=quad(-.5*k.g,k.vi,-k.dy);return v.length?{f:'(v_i ± √(v_i² − 2gΔy)) ÷ g',n:`(${N('vi')} ± √(${N('vi')}² − 2 × ${N('g')} × ${N('dy')})) ÷ ${N('g')}`,v}:{v,no:noReach(k.vi,k.g,k.dy,1)}}}},
 {t:'v_f² = v_i² − 2gΔy',v:['vf','vi','g','dy'],r:k=>[k.vf*k.vf,k.vi*k.vi-2*k.g*k.dy,k.vi*k.vi],s:{
  vf:(k,N)=>{const d=k.vi*k.vi-2*k.g*k.dy;return d<-1e-9*(k.vi*k.vi+1e-9)?{v:[],no:noReach(k.vi,k.g,k.dy,1)}:{f:'±√(v_i² − 2gΔy)',n:`±√(${N('vi')}² − 2 × ${N('g')} × ${N('dy')})`,v:pm(Math.sqrt(Math.max(0,d)))}},
  vi:(k,N)=>{const d=k.vf*k.vf+2*k.g*k.dy;return d<-1e-9*(k.vf*k.vf+1e-9)?{v:[],no:{en:'It must hit faster than this after such a long fall.',ar:'بعد هذا السقوط الطويل يجب أن تكون السرعة النهائية أكبر.'}}:{f:'±√(v_f² + 2gΔy)',n:`±√(${N('vf')}² + 2 × ${N('g')} × ${N('dy')})`,v:pm(Math.sqrt(Math.max(0,d)))}},
  g:(k,N)=>k.dy?{f:'(v_i² − v_f²) ÷ (2Δy)',n:`(${N('vi')}² − ${N('vf')}²) ÷ (2 × ${N('dy')})`,v:[(k.vi*k.vi-k.vf*k.vf)/(2*k.dy)]}:null,
  dy:(k,N)=>k.g?{f:'(v_i² − v_f²) ÷ (2g)',n:`(${N('vi')}² − ${N('vf')}²) ÷ (2 × ${N('g')})`,v:[(k.vi*k.vi-k.vf*k.vf)/(2*k.g)]}:null}},
 {t:'Δy = ½(v_i + v_f)t',v:['dy','vi','vf','t'],r:k=>[k.dy,.5*(k.vi+k.vf)*k.t,.5*(Math.abs(k.vi)+Math.abs(k.vf))*k.t],s:{
  dy:(k,N)=>({f:'½(v_i + v_f)t',n:`½ × (${N('vi')} + ${N('vf')}) × ${N('t')}`,v:[.5*(k.vi+k.vf)*k.t]}),
  t:(k,N)=>k.vi+k.vf?{f:'2Δy ÷ (v_i + v_f)',n:`2 × ${N('dy')} ÷ (${N('vi')} + ${N('vf')})`,v:[2*k.dy/(k.vi+k.vf)]}:null,
  vi:(k,N)=>k.t?{f:'2Δy ÷ t − v_f',n:`2 × ${N('dy')} ÷ ${N('t')} − ${N('vf')}`,v:[2*k.dy/k.t-k.vf]}:null,
  vf:(k,N)=>k.t?{f:'2Δy ÷ t − v_i',n:`2 × ${N('dy')} ÷ ${N('t')} − ${N('vi')}`,v:[2*k.dy/k.t-k.vi]}:null}},
 diffEq('Δy = y_f − y_i','dy','yf','yi','Δy','y_f','y_i')];
/* stopping: reaction, then braking. a = size of the braking acceleration */
const stopEqs=[
 {t:'d_1 = v t_r',v:['d1','v','tr'],r:k=>[k.d1,k.v*k.tr],s:{d1:(k,N)=>({f:'v t_r',n:`${N('v')} × ${N('tr')}`,v:[k.v*k.tr]}),tr:(k,N)=>k.v?{f:'d_1 ÷ v',n:`${N('d1')} ÷ ${N('v')}`,v:[k.d1/k.v]}:null,v:(k,N)=>k.tr?{f:'d_1 ÷ t_r',n:`${N('d1')} ÷ ${N('tr')}`,v:[k.d1/k.tr]}:null}},
 {t:'v² = 2a d_2',v:['v','a','d2'],r:k=>[k.v*k.v,2*k.a*k.d2],s:{d2:(k,N)=>k.a?{f:'v² ÷ (2a)',n:`${N('v')}² ÷ (2 × ${N('a')})`,v:[k.v*k.v/(2*k.a)]}:null,a:(k,N)=>k.d2?{f:'v² ÷ (2d_2)',n:`${N('v')}² ÷ (2 × ${N('d2')})`,v:[k.v*k.v/(2*k.d2)]}:null,v:(k,N)=>k.a*k.d2<0?{v:[]}:{f:'√(2a d_2)',n:`√(2 × ${N('a')} × ${N('d2')})`,v:[Math.sqrt(2*k.a*k.d2)]}}},
 {t:'d = d_1 + d_2',v:['d','d1','d2'],r:k=>[k.d,k.d1+k.d2],s:{d:(k,N)=>({f:'d_1 + d_2',n:`${N('d1')} + ${N('d2')}`,v:[k.d1+k.d2]}),d1:(k,N)=>({f:'d − d_2',n:`${N('d')} − ${N('d2')}`,v:[k.d-k.d2]}),d2:(k,N)=>({f:'d − d_1',n:`${N('d')} − ${N('d1')}`,v:[k.d-k.d1]})}},
 {t:'v = a t_b',v:['v','a','tb'],r:k=>[k.v,k.a*k.tb],s:{tb:(k,N)=>k.a?{f:'v ÷ a',n:`${N('v')} ÷ ${N('a')}`,v:[k.v/k.a]}:null,a:(k,N)=>k.tb?{f:'v ÷ t_b',n:`${N('v')} ÷ ${N('tb')}`,v:[k.v/k.tb]}:null,v:(k,N)=>({f:'a t_b',n:`${N('a')} × ${N('tb')}`,v:[k.a*k.tb]})}},
 {t:'d_2 = ½v t_b',v:['d2','v','tb'],r:k=>[k.d2,.5*k.v*k.tb],s:{d2:(k,N)=>({f:'½v t_b',n:`½ × ${N('v')} × ${N('tb')}`,v:[.5*k.v*k.tb]}),v:(k,N)=>k.tb?{f:'2d_2 ÷ t_b',n:`2 × ${N('d2')} ÷ ${N('tb')}`,v:[2*k.d2/k.tb]}:null,tb:(k,N)=>k.v?{f:'2d_2 ÷ v',n:`2 × ${N('d2')} ÷ ${N('v')}`,v:[2*k.d2/k.v]}:null}},
 {t:'T = t_r + t_b',v:['T','tr','tb'],r:k=>[k.T,k.tr+k.tb],s:{T:(k,N)=>({f:'t_r + t_b',n:`${N('tr')} + ${N('tb')}`,v:[k.tr+k.tb]}),tr:(k,N)=>({f:'T − t_b',n:`${N('T')} − ${N('tb')}`,v:[k.T-k.tb]}),tb:(k,N)=>({f:'T − t_r',n:`${N('T')} − ${N('tr')}`,v:[k.T-k.tr]})}},
 {t:'d = v t_r + v² ÷ (2a)',v:['d','v','tr','a'],r:k=>[k.d,k.v*k.tr+k.v*k.v/(2*k.a)],s:{v:(k,N)=>k.a?{f:'−a t_r + √((a t_r)² + 2ad)',n:`−${N('a')} × ${N('tr')} + √((${N('a')} × ${N('tr')})² + 2 × ${N('a')} × ${N('d')})`,v:[-k.a*k.tr+Math.sqrt((k.a*k.tr)**2+2*k.a*k.d)]}:null}},
 {t:'d = v t_r + ½v t_b',v:['d','v','tr','tb'],r:k=>[k.d,k.v*(k.tr+.5*k.tb)],s:{v:(k,N)=>k.tr+k.tb?{f:'d ÷ (t_r + ½t_b)',n:`${N('d')} ÷ (${N('tr')} + ½ × ${N('tb')})`,v:[k.d/(k.tr+.5*k.tb)]}:null}},
 {t:'d_1 + 2d_2 = v T',v:['d1','d2','v','T'],r:k=>[k.d1+2*k.d2,k.v*k.T],s:{v:(k,N)=>k.T?{f:'(d_1 + 2d_2) ÷ T',n:`(${N('d1')} + 2 × ${N('d2')}) ÷ ${N('T')}`,v:[(k.d1+2*k.d2)/k.T]}:null}},
 {t:'d = ½v(T + t_r)',v:['d','v','T','tr'],r:k=>[k.d,.5*k.v*(k.T+k.tr)],s:{tr:(k,N)=>k.v?{f:'2d ÷ v − T',n:`2 × ${N('d')} ÷ ${N('v')} − ${N('T')}`,v:[2*k.d/k.v-k.T]}:null,v:(k,N)=>k.T+k.tr?{f:'2d ÷ (T + t_r)',n:`2 × ${N('d')} ÷ (${N('T')} + ${N('tr')})`,v:[2*k.d/(k.T+k.tr)]}:null}},
 {t:'d = ½a(T² − t_r²)',v:['d','a','T','tr'],r:k=>[k.d,.5*k.a*(k.T**2-k.tr**2)],s:{tr:(k,N)=>k.a?{f:'√(T² − 2d ÷ a)',n:`√(${N('T')}² − 2 × ${N('d')} ÷ ${N('a')})`,v:k.T**2<2*k.d/k.a?[]:[Math.sqrt(k.T**2-2*k.d/k.a)]}:null}},
 {t:'d_1 = a(T − t_r)t_r',v:['d1','a','T','tr'],r:k=>[k.d1,k.a*(k.T-k.tr)*k.tr],s:{tr:(k,N)=>{const v=quad(k.a,-k.a*k.T,k.d1);return v&&{f:'½(T ± √(T² − 4d_1 ÷ a))',n:`½ × (${N('T')} ± √(${N('T')}² − 4 × ${N('d1')} ÷ ${N('a')}))`,v}}}}];
/* two objects on one line. B may start t_0 later */
const xOf=(k,o)=>{const T=o==='B'?k.t-k.t0:k.t;return k['x'+o]+k['v'+o]*T+.5*k['a'+o]*T*T};
function lineEq(o){const B=o==='B',ts=B?'(t − t_0)':'t',X='x'+o,V='v'+o,A='a'+o,tn=(k,N)=>B&&k.t0?`(${N('t')} − ${N('t0')})`:N('t'),tau=k=>B?k.t-k.t0:k.t,half=(k,N)=>k[A]?` + ½ × ${N(A)} × ${tn(k,N)}²`:'';
 const s={x:(k,N)=>({f:`x_${o} + v_${o} ${ts} + ½a_${o} ${ts}²`,n:`${N(X)} + ${N(V)} × ${tn(k,N)}${half(k,N)}`,v:[xOf(k,o)]}),
  [X]:(k,N)=>({f:`x − v_${o} ${ts} − ½a_${o} ${ts}²`,n:`${N('x')} − ${N(V)} × ${tn(k,N)}${half(k,N).replace('+','−')}`,v:[k.x-k[V]*tau(k)-.5*k[A]*tau(k)**2]}),
  [V]:(k,N)=>tau(k)?{f:`(x − x_${o} − ½a_${o} ${ts}²) ÷ ${ts}`,n:`(${N('x')} − ${N(X)}${half(k,N).replace('+','−')}) ÷ ${tn(k,N)}`,v:[(k.x-k[X]-.5*k[A]*tau(k)**2)/tau(k)]}:null,
  [A]:(k,N)=>tau(k)?{f:`2(x − x_${o} − v_${o} ${ts}) ÷ ${ts}²`,n:`2 × (${N('x')} − ${N(X)} − ${N(V)} × ${tn(k,N)}) ÷ ${tn(k,N)}²`,v:[2*(k.x-k[X]-k[V]*tau(k))/tau(k)**2]}:null,
  t:(k,N)=>{const d=k.x-k[X],t0=B?k.t0:0,v=quad(.5*k[A],k[V],-d);if(!v)return d?{v:[],no:{en:`${o} does not move, so it never gets there.`,ar:`الجسم ${o} لا يتحرك، فلا يصل أبدًا.`}}:null;if(!v.length)return {v,no:{en:`${o} never gets to this place.`,ar:`لا يصل ${o} إلى هذا الموقع أبدًا.`}};
   return k[A]?{f:'',mid:`½a_${o} ${ts}² + v_${o} ${ts} − (x − x_${o}) = 0`,n:`${v.map(q=>fN(q+t0)).join(' or ')}`,v:v.map(q=>q+t0)}:{f:(B?'t_0 + ':'')+`(x − x_${o}) ÷ v_${o}`,n:(B&&t0?N('t0')+' + ':'')+`(${N('x')} − ${N(X)}) ÷ ${N(V)}`,v:v.map(q=>q+t0)}}};
 if(B)s.t0=(k,N)=>{const d=k.x-k.xB,v=quad(.5*k.aB,k.vB,-d);if(!v||!v.length)return v?{v:[]}:null;const w=v.filter(q=>q>=0);return {f:k.aB?'t − T':'t − (x − x_B) ÷ v_B',n:k.aB?w.map(q=>`${N('t')} − ${fN(q)}`).join(' or '):`${N('t')} − (${N('x')} − ${N('xB')}) ÷ ${N('vB')}`,v:w.map(q=>k.t-q)}};
 return {t:B?'x = x_B + v_B(t − t_0) + ½a_B(t − t_0)²':'x = x_A + v_A t + ½a_A t²',v:B?['x','xB','vB','aB','t','t0']:['x','xA','vA','aA','t'],r:k=>[k.x,xOf(k,o),Math.abs(k[X])+Math.abs(k[V]*tau(k))],s}}
const meetEqs=[lineEq('A'),lineEq('B'),
 {t:'x_A + v_A t + ½a_A t² = x_B + v_B(t − t_0) + ½a_B(t − t_0)²',v:['xA','vA','aA','xB','vB','aB','t','t0'],r:k=>[xOf(k,'A'),xOf(k,'B'),Math.abs(k.xA)+Math.abs(k.xB)+Math.abs(k.vA*k.t)],s:{
  t:(k,N)=>{const a=.5*(k.aA-k.aB),b=k.vA-k.vB+k.aB*k.t0,c=k.xA-k.xB+k.vB*k.t0-.5*k.aB*k.t0*k.t0,v=quad(a,b,c);if(!v)return Math.abs(c)<1e-9?null:{v:[],no:{en:'Both have the same velocity, so the gap stays the same.',ar:'سرعتا الجسمين متساويتان، فتبقى المسافة بينهما ثابتة.'}};
   if(!v.length)return {v,no:{en:'They never meet. The one behind does not catch up.',ar:'لا يلتقيان أبدًا. الجسم الخلفي لا يلحق بالآخر.'}};
   const sg=(x,first)=>(x<0?(first?'−':' − '):(first?'':' + '))+SolveKit.fmt(Math.abs(x));
   return a?{f:'',mid:`${sg(a,1)}t²${sg(b)}t${sg(c)} = 0`,n:v.map(q=>SolveKit.fmt(q)).join(' or '),v}:{f:k.t0?'(x_B − x_A − v_B t_0) ÷ (v_A − v_B)':'(x_B − x_A) ÷ (v_A − v_B)',n:`(${N('xB')} − ${N('xA')}${k.t0?` − ${N('vB')} × ${N('t0')}`:''}) ÷ (${N('vA')} − ${N('vB')})`,v}}}}];

const V_=(id,s,en,ar,q,x)=>Object.assign({id,s,n:{en,ar},q},x||{});
const REST={en:'“From rest” means v_i = 0. “Stops” means v_f = 0.',ar:'«من السكون» تعني v_i = 0، و«يتوقف» تعني v_f = 0.'},SIGN={en:'Slowing down: v and a have opposite signs.',ar:'عند التباطؤ تكون إشارتا v و a مختلفتين.'};
const two=(a,b)=>({en:a.en+' '+b.en,ar:a.ar+' '+b.ar});
const POS=[V_('xi','x_i','Start position','موقع البداية','len',{group:'more'}),V_('xf','x_f','End position','موقع النهاية','len',{group:'more'})];
const XI0=[{id:'xi',v:0,why:{en:'No start position is given, so we use',ar:'لم يُذكر موقع البداية، لذلك نستخدم'}}];
const MORE={en:'Positions',ar:'المواقع'};
/* the object turns back on the way: say so, and give the answer for a car that stays stopped */
function turnNote(vi,a,t,L){const ts=-vi/a;if(!(vi*a<0&&t>ts*1.0001))return [];return [L==='ar'?`يتوقف الجسم عند t = ${fN(ts)} s ثم يعود. السيارة التي تكبح تبقى متوقفة عند Δx = ${fN(-vi*vi/(2*a))} m.`:`It stops at t = ${fN(ts)} s and then turns back. A braking car stays stopped at Δx = ${fN(-vi*vi/(2*a))} m.`]}
const twoNote=(S,L,f)=>S.length<2||f==='t'?[]:[L==='ar'?`يحدث هذا مرتين: عند t = ${fN(S[0].k.t)} s وعند t = ${fN(S[1].k.t)} s.`:`This happens twice: at t = ${fN(S[0].k.t)} s and at t = ${fN(S[1].k.t)} s.`];
const stopKind=[['none',{en:'Not used',ar:'غير مستخدم'}],['steady',{en:'Constant velocity',ar:'سرعة ثابتة'}],['acc',{en:'Speeds up or slows down',ar:'يتسارع أو يتباطأ'}],['rest',{en:'Stands still',ar:'متوقف'}]];
function tripSetup(o){const ty=[1,2,3,4].map(i=>o['p'+i]===undefined?(i<3?'steady':'none'):o['p'+i]).map((x,i,all)=>i===0&&x==='none'?'steady':all.slice(1,i+1).includes('none')?'none':x);
 const vars=[],eqs=[],assume=[],fixed={},on=[],rests=[];let end=null;
 ty.forEach((k,j)=>{const p=j+1;if(k==='none')return;on.push(p);const id=b=>b+'_'+p,add=(b,s,en,ar,q)=>vars.push(V_(id(b),s,en,ar,q,{part:p,u:q==='len'?'m':undefined,min0:q==='time'}));
  if(k==='rest'){add('t','t','Time','الزمن','time');fixed[id('dx')]=0;fixed[id('vf')]=0;end=id('vf');return}
  if(k==='steady'){add('vi','v','Velocity','السرعة المتجهة','vel');add('t','t','Time','الزمن','time');add('dx','Δx','Displacement','الإزاحة','len');eqs.push(constEq({v:id('vi'),t:id('t'),dx:id('dx')},p));if(end)assume.push({id:id('vi'),from:end,why:{en:`Part ${p} starts with the velocity at the end of the part before:`,ar:`يبدأ الجزء ${p} بالسرعة عند نهاية الجزء السابق:`}});end=id('vi');return}
  add('vi','v_i','Start velocity','السرعة الابتدائية','vel');add('vf','v_f','End velocity','السرعة النهائية','vel');add('a','a','Acceleration','التسارع','acc');add('t','t','Time','الزمن','time');add('dx','Δx','Displacement','الإزاحة','len');
  eqs.push(...accEqs({vi:id('vi'),vf:id('vf'),a:id('a'),t:id('t'),dx:id('dx')},p));if(end)assume.push({id:id('vi'),from:end,why:{en:`Part ${p} starts with the velocity at the end of the part before:`,ar:`يبدأ الجزء ${p} بالسرعة عند نهاية الجزء السابق:`}});end=id('vf')});
 const sum=(tot,b,s)=>{const ids=on.map(p=>b+'_'+p),lab=on.map(p=>`${s}_${p}`),S={};S[tot]=(k,N)=>({f:lab.join(' + '),n:ids.map(N).join(' + '),v:[ids.reduce((q,i)=>q+k[i],0)]});
   ids.forEach((d,i)=>{if(fixed[d]!==undefined)return;S[d]=(k,N)=>({f:[tot==='X'?'Δx':tot==='T'?'t':'d'].concat(lab.filter((_,j)=>j!==i)).join(' − '),n:[N(tot)].concat(ids.filter(q=>q!==d).map(N)).join(' − '),v:[k[tot]-ids.filter(q=>q!==d).reduce((q,j)=>q+k[j],0)]})});
   return {t:(tot==='X'?'Δx':'t')+' = '+lab.join(' + '),v:[tot].concat(ids),r:k=>[k[tot],ids.reduce((q,i)=>q+k[i],0),ids.reduce((q,i)=>q+Math.abs(k[i]),0)],s:S,sy:Object.fromEntries(ids.map((d,i)=>[d,lab[i]]))}};
 eqs.push(sum('X','dx','Δx'),sum('T','t','t'));
 /* distance: every metre counts, also the way back */
 const acc=on.filter(p=>ty[p-1]==='acc'),dv=['D'].concat(on.map(p=>'dx_'+p),...acc.map(p=>['vi_'+p,'vf_'+p,'a_'+p])),leg=(k,p)=>{const x=k['dx_'+p],vi=k['vi_'+p],vf=k['vf_'+p],a=k['a_'+p];return acc.includes(p)&&vi*vf<0?(vi*vi+vf*vf)/(2*Math.abs(a)):Math.abs(x)};
 eqs.push({t:'d = '+on.map(p=>'d_'+p).join(' + '),v:dv,r:k=>[k.D,on.reduce((q,p)=>q+leg(k,p),0)],s:{D:k=>({f:on.map(p=>'d_'+p).join(' + '),n:on.map(p=>SolveKit.fmt(leg(k,p))).join(' + '),v:[on.reduce((q,p)=>q+leg(k,p),0)]})}});
 if(!acc.length)eqs.push({t:'d = '+on.map(p=>'d_'+p).join(' + '),sy:Object.fromEntries(on.map(p=>['dx_'+p,'d_'+p])),v:['D'].concat(on.map(p=>'dx_'+p)),s:Object.fromEntries(on.filter(p=>ty[p-1]==='steady').map(p=>['dx_'+p,k=>{const o=on.filter(q=>q!==p).map(q=>Math.abs(k['dx_'+q])),v=k.D-o.reduce((a,b)=>a+b,0);return v<0?{v:[],no:{en:'The parts are longer than the total distance.',ar:'مجموع الأجزاء أكبر من المسافة الكلية.'}}:{f:['d'].concat(on.filter(q=>q!==p).map(q=>'d_'+q)).join(' − '),n:[k.D].concat(o).map(q=>SolveKit.fmt(q)).join(' − '),v:[v]}}]))});
 const ratio=(t,a,b,c,as,bs)=>({t,v:[a,b,c],r:k=>[k[a]*k[c],k[b]],s:{[a]:(k,N)=>k[c]?{f:`${bs} ÷ t`,n:`${N(b)} ÷ ${N(c)}`,v:[k[b]/k[c]]}:null,[b]:(k,N)=>({f:`${as} t`,n:`${N(a)} × ${N(c)}`,v:[k[a]*k[c]]}),[c]:(k,N)=>k[a]?{f:`${bs} ÷ ${as}`,n:`${N(b)} ÷ ${N(a)}`,v:[k[b]/k[a]]}:null}});
 eqs.push(ratio('v_avg = Δx ÷ t','va','X','T','v_avg','Δx'),ratio('speed_avg = d ÷ t','sa','D','T','speed_avg','d'));
 const G={group:'total'};vars.push(V_('va','v_avg','Average velocity','السرعة المتجهة المتوسطة','vel',G),V_('sa','speed_avg','Average speed','السرعة المتوسطة القياسية','vel',Object.assign({min0:true},G)),V_('X','Δx','Total displacement','الإزاحة الكلية','len',G),V_('D','d','Total distance','المسافة الكلية','len',Object.assign({min0:true},G)),V_('T','t','Total time','الزمن الكلي','time',Object.assign({min0:true},G)));
 return {vars,eqs,assume,fixed,on,ty,spare:on.length<4?[on.length+1]:[]}}

const EXK=[
 {id:'acc',name:{en:'Constant acceleration',ar:'تسارع ثابت'},find:'t',hint:two(REST,SIGN),moreName:MORE,
  vars:[V_('vi','v_i','Start velocity','السرعة الابتدائية','vel'),V_('vf','v_f','End velocity','السرعة النهائية','vel'),V_('a','a','Acceleration','التسارع','acc'),V_('t','t','Time','الزمن','time',{min0:true}),V_('dx','Δx','Displacement','الإزاحة','len'),...POS],
  eqs:[...accEqs(),posEq],assume:XI0,ok:k=>k.t===undefined||k.t>-1e-9,trivial:k=>Math.abs(k.t)<1e-9,order:k=>k.t,
  why:(k,L)=>L==='ar'?'يصبح الزمن سالبًا. راجع إشارات v و a و Δx.':'The time would be negative. Check the signs of v, a and Δx.',
  note:(S,L,f)=>{const k=S[S.length-1].k;return twoNote(S,L,f).concat(k.t!==undefined?turnNote(k.vi,k.a,k.t,L):[])},
  eg:[{story:{en:'A car starts from rest. It speeds up at 3 m/s² for 60 m. How long does it take?',ar:'تنطلق سيارة من السكون وتتسارع بمقدار 3 m/s² لمسافة 60 m. كم من الزمن تحتاج؟'},v:{vi:'0 m/s',a:'3 m/s²',dx:'60 m'},find:'t'},
   {story:{en:'A train slows from 108 km/h to 36 km/h in 40 s. Find its acceleration.',ar:'يتباطأ قطار من 108 km/h إلى 36 km/h خلال 40 s. أوجد تسارعه.'},v:{vi:'108 km/h',vf:'36 km/h',t:'40 s'},find:'a'},
   {story:{en:'A plane must reach 288 km/h on a 1.6 km runway, from rest. What acceleration does it need?',ar:'يجب أن تصل طائرة من السكون إلى 288 km/h على مدرج طوله 1.6 km. ما التسارع اللازم؟'},v:{vi:'0 m/s',vf:'288 km/h',dx:'1.6 km'},find:'a'},
   {story:{en:'A ball rolls up a ramp at 6 m/s. Its acceleration is −2 m/s². When is it 5 m up the ramp?',ar:'تصعد كرة منحدرًا بسرعة 6 m/s وتسارعها −2 m/s². متى تكون على بعد 5 m من البداية؟'},v:{vi:'6 m/s',a:'-2 m/s²',dx:'5 m'},find:'t'}]},
 {id:'const',name:{en:'Constant velocity',ar:'سرعة ثابتة'},find:'dx',moreName:MORE,hint:{en:'Backward motion: v is negative.',ar:'عند الحركة إلى الخلف تكون v سالبة.'},
  vars:[V_('v','v','Velocity','السرعة المتجهة','vel'),V_('t','t','Time','الزمن','time',{min0:true}),V_('dx','Δx','Displacement','الإزاحة','len'),...POS],
  eqs:[constEq(),posEq],assume:XI0,ok:k=>k.t===undefined||k.t>-1e-9,why:(k,L)=>L==='ar'?'يصبح الزمن سالبًا. يجب أن تتطابق إشارتا v و Δx.':'The time would be negative. v and Δx need the same sign.',
  eg:[{story:{en:'A bus moves at 72 km/h for 15 min. How far does it go?',ar:'تتحرك حافلة بسرعة 72 km/h لمدة 15 min. ما المسافة التي تقطعها؟'},v:{v:'72 km/h',t:'15 min'},find:'dx',u:'km'},
   {story:{en:'A runner goes from x = 20 m to x = 140 m in 24 s. Find the velocity.',ar:'ينتقل عدّاء من x = 20 m إلى x = 140 m خلال 24 s. أوجد سرعته المتجهة.'},v:{xi:'20 m',xf:'140 m',t:'24 s'},find:'v'},
   {story:{en:'Light travels at 3×10^8 m/s. How long does it take from the Sun, 1.5×10^11 m away?',ar:'سرعة الضوء 3×10⁸ m/s. كم يستغرق من الشمس التي تبعد 1.5×10¹¹ m؟'},v:{v:'3×10^8 m/s',dx:'1.5×10^11 m'},find:'t',u:'min'}]},
 {id:'fall',name:{en:'Free fall',ar:'السقوط الحر'},find:'t',hint:{en:'Up is positive. Dropped: v_i = 0. Thrown down: v_i is negative.',ar:'الأعلى موجب. عند ترك الجسم v_i = 0، وعند قذفه إلى أسفل تكون v_i سالبة.'},
  opts:[{id:'ev',name:{en:'The end of the motion',ar:'نهاية الحركة'},list:[['ground',{en:'It reaches the ground',ar:'يصل إلى الأرض'},{yf:'0'}],['top',{en:'It is at the highest point',ar:'في أعلى نقطة'},{vf:'0'}],['any',{en:'Any other moment',ar:'أي لحظة أخرى'}]]},
   {id:'wo',name:{en:'Where',ar:'المكان'},list:[['earth',{en:'Earth',ar:'الأرض'},{g:'9.8'}],['moon',{en:'Moon',ar:'القمر'},{g:'1.6'}],['jup',{en:'Jupiter',ar:'المشتري'},{g:'24.8'}],['own',{en:'Another g',ar:'قيمة g أخرى'}]]}],
  vars:[V_('vi','v_i','Start velocity','السرعة الابتدائية','vel'),V_('yi','y_i','Start height','ارتفاع البداية','len'),V_('yf','y_f','End height','ارتفاع النهاية','len'),V_('dy','Δy','Displacement','الإزاحة','len'),V_('t','t','Time','الزمن','time',{min0:true}),V_('vf','v_f','End velocity','السرعة النهائية','vel'),V_('g','g','Gravity','تسارع الجاذبية','acc',{abs:true,val:'9.8'})],
  eqs:fallEqs,assume:[{id:'yi',v:0,if:k=>k.yf===undefined,why:{en:'No start height is given, so we use',ar:'لم يُذكر ارتفاع البداية، لذلك نستخدم'}}],ok:k=>(k.t===undefined||k.t>-1e-9)&&(k.g===undefined||k.g>=0),trivial:k=>Math.abs(k.t)<1e-9,order:k=>k.t,
  why:(k,L)=>k.g<0?(L==='ar'?'تصبح g سالبة. راجع الإشارات: الأعلى موجب.':'g would be negative. Check the signs: up is positive.'):(L==='ar'?'يصبح الزمن سالبًا. راجع الإشارات: الأعلى موجب.':'The time would be negative. Check the signs: up is positive.'),
  note:(S,L,f)=>twoNote(S,L,f),
  eg:[{story:{en:'A stone is dropped from a bridge 45 m high. When does it hit the ground?',ar:'سقط حجر من السكون من جسر ارتفاعه 45 m. متى يصل إلى الأرض؟'},v:{vi:'0 m/s',yi:'45 m',yf:'0 m',g:'9.8 m/s²'},find:'t'},
   {story:{en:'A ball is thrown straight up at 14 m/s. How high does it rise?',ar:'قُذفت كرة رأسيًا إلى أعلى بسرعة 14 m/s. ما الارتفاع الذي تصل إليه؟'},o:{ev:'top'},v:{vi:'14 m/s',vf:'0 m/s',g:'9.8 m/s²'},find:'dy'},
   {story:{en:'A ball is thrown up at 18 m/s from a roof 25 m high. How fast does it hit the ground?',ar:'قُذفت كرة إلى أعلى بسرعة 18 m/s من سطح ارتفاعه 25 m. ما سرعتها عند وصولها إلى الأرض؟'},v:{vi:'18 m/s',yi:'25 m',yf:'0 m',g:'9.8 m/s²'},find:'vf'},
   {story:{en:'On another planet a rock falls 20 m from rest in 3.3 s. Find g there.',ar:'على كوكب آخر يسقط حجر من السكون مسافة 20 m خلال 3.3 s. أوجد g هناك.'},o:{wo:'own'},v:{vi:'0 m/s',yi:'20 m',yf:'0 m',t:'3.3 s'},find:'g'}]},
 {id:'stop',name:{en:'Stopping distance',ar:'مسافة التوقف'},find:'d',hint:{en:'Type the size of a, without a minus sign.',ar:'اكتب مقدار a من دون إشارة سالبة.'},
  vars:[V_('v','v','Speed','السرعة','vel',{min0:true}),V_('tr','t_r','Reaction time','زمن رد الفعل','time',{min0:true}),V_('a','a','Braking acceleration','تسارع الكبح','acc',{abs:true}),V_('d1','d_1','Reaction distance','مسافة رد الفعل','len',{min0:true}),V_('d2','d_2','Braking distance','مسافة الكبح','len',{min0:true}),V_('d','d','Stopping distance','مسافة التوقف','len',{min0:true}),V_('tb','t_b','Braking time','زمن الكبح','time',{min0:true}),V_('T','T','Total time','الزمن الكلي','time',{min0:true})],
  eqs:stopEqs,assume:[{id:'tr',v:0,soft:true,if:k=>k.d1===undefined,why:{en:'No reaction time is given, so we use',ar:'لم يُذكر زمن رد الفعل، لذلك نستخدم'}}],ok:k=>['v','tr','a','d1','d2','d','tb','T'].every(i=>k[i]===undefined||k[i]>-1e-9),
  why:(k,L)=>L==='ar'?'تصبح إحدى المسافات أو الأزمنة سالبة. راجع الأعداد.':'One distance or time would be negative. Check your numbers.',
  eg:[{story:{en:'A driver at 90 km/h sees a camel on the road. The reaction time is 0.7 s and the car brakes at 6 m/s². How far does the car go?',ar:'يقود سائق بسرعة 90 km/h فيرى جملًا على الطريق. زمن رد الفعل 0.7 s وتكبح السيارة بتسارع 6 m/s². ما المسافة حتى تتوقف؟'},v:{v:'90 km/h',tr:'0.7 s',a:'6 m/s²'},find:'d'},
   {story:{en:'A car must stop in 40 m. The reaction time is 0.8 s and it brakes at 7 m/s². What is the greatest safe speed?',ar:'يجب أن تتوقف سيارة خلال 40 m. زمن رد الفعل 0.8 s وتسارع الكبح 7 m/s². ما أكبر سرعة آمنة؟'},v:{d:'40 m',tr:'0.8 s',a:'7 m/s²'},find:'v',u:'km/h'}]},
 {id:'meet',name:{en:'Two objects meet',ar:'التقاء جسمين'},find:'t',hint:{en:'Towards each other: one velocity is negative. Leave a blank for constant velocity.',ar:'إذا تحركا أحدهما نحو الآخر تكون إحدى السرعتين سالبة. اترك a فارغًا إذا كانت السرعة ثابتة.'},moreName:{en:'B starts later',ar:'ينطلق B متأخرًا'},
  vars:[V_('xA','x_A','A starts at','موقع بداية A','len'),V_('vA','v_A','Velocity of A','سرعة A','vel'),V_('aA','a_A','Acceleration of A','تسارع A','acc'),V_('xB','x_B','B starts at','موقع بداية B','len'),V_('vB','v_B','Velocity of B','سرعة B','vel'),V_('aB','a_B','Acceleration of B','تسارع B','acc'),V_('t','t','Meeting time','زمن الالتقاء','time',{min0:true}),V_('x','x','Meeting place','موقع الالتقاء','len'),V_('t0','t_0','B starts after','ينطلق B بعد','time',{min0:true,group:'more'})],
  eqs:meetEqs,assume:[{id:'t0',v:0},{id:'aA',v:0},{id:'aB',v:0},{id:'xA',v:0,why:{en:'We measure x from where A starts:',ar:'نقيس x من موقع بداية A:'}},{id:'xB',v:0,if:k=>k.xA!==undefined||k.t0!==undefined}],
  ok:k=>k.t===undefined||(k.t>-1e-9&&(k.t0===undefined||(k.t0>-1e-9&&k.t>=k.t0-1e-9))),trivial:k=>Math.abs(k.t)<1e-9,order:k=>k.t,
  why:(k,L)=>L==='ar'?'لا يلتقيان بعد البداية. راجع المواقع والإشارات.':'They do not meet after the start. Check the positions and the signs.',drop:{en:'The other answer is before the start.',ar:'الجواب الآخر قبل بداية الحركة.'},
  note:(S,L,f)=>{const o=twoNote(S,L,f),k=S[0].k;['A','B'].forEach(q=>{const v=k['v'+q],a=k['a'+q],T=k.t-(q==='B'?k.t0:0);if(v*a<0&&T>-v/a*1.0001)o.push(L==='ar'?`يتوقف ${q} بعد ${fN(-v/a)} s ثم يعود. إذا كان سيارة تكبح فإنها تبقى متوقفة، ويتغير الجواب.`:`${q} stops after ${fN(-v/a)} s and then turns back. A braking car stays stopped, so the answer would change.`)});return o},
  eg:[{story:{en:'Car A is at 0 m and moves at 25 m/s. Car B is 120 m ahead and moves the same way at 15 m/s. When does A catch B?',ar:'السيارة A عند 0 m وتتحرك بسرعة 25 m/s. السيارة B أمامها بمسافة 120 m وتتحرك في الاتجاه نفسه بسرعة 15 m/s. متى تلحق A بـ B؟'},v:{xA:'0 m',vA:'25 m/s',xB:'120 m',vB:'15 m/s'},find:'t'},
   {story:{en:'Two trains are 180 km apart. They move towards each other at 80 km/h and 100 km/h. Where do they meet?',ar:'يبعد قطاران 180 km أحدهما عن الآخر، ويتحركان أحدهما نحو الآخر بسرعتي 80 km/h و 100 km/h. أين يلتقيان؟'},v:{xA:'0 km',vA:'80 km/h',xB:'180 km',vB:'-100 km/h'},find:'x',u:'km'},
   {story:{en:'A car passes a police car at 30 m/s. The police car starts from rest 2 s later at 4 m/s². When does it catch the car?',ar:'تمر سيارة بسرعة 30 m/s بجانب سيارة شرطة. تنطلق سيارة الشرطة من السكون بعد 2 s بتسارع 4 m/s². متى تلحق بها؟'},v:{xA:'0 m',vA:'30 m/s',xB:'0 m',vB:'0 m/s',aB:'4 m/s²',t0:'2 s'},find:'t'}]},
 {id:'trip',name:{en:'A trip in parts',ar:'رحلة من عدة أجزاء'},find:'va',setup:tripSetup,vars:[],eqs:[],totalName:{en:'Whole trip',ar:'الرحلة كاملة'},moreName:{en:'Whole trip',ar:'الرحلة كاملة'},hint:{en:'Choose how each part moves. Moving back: v is negative.',ar:'اختر نوع الحركة في كل جزء. عند الرجوع تكون v سالبة.'},
  opts:[{id:'p',inPart:true,def:p=>p<3?'steady':'none',list:p=>p===1?stopKind.slice(1):stopKind.slice(1).concat([stopKind[0]])}],
  ok:k=>[1,2,3,4].every(p=>k['t_'+p]===undefined||k['t_'+p]>-1e-9),why:(k,L)=>L==='ar'?'يصبح زمن أحد الأجزاء سالبًا. راجع الإشارات.':'One part would take a negative time. Check the signs.',
  eg:[{story:{en:'A student walks 300 m east in 4 min, then 100 m back west in 1 min. Find the average velocity.',ar:'يمشي طالب 300 m شرقًا في 4 min، ثم يعود 100 m غربًا في 1 min. أوجد السرعة المتجهة المتوسطة.'},v:{dx_1:'300 m',t_1:'4 min',dx_2:'-100 m',t_2:'1 min'},find:'va'},
   {story:{en:'A metro train starts from rest at 1.2 m/s² for 15 s, moves at constant velocity for 40 s, then stops in 20 s. How far does it go?',ar:'ينطلق قطار مترو من السكون بتسارع 1.2 m/s² لمدة 15 s، ثم يتحرك بسرعة ثابتة لمدة 40 s، ثم يتوقف خلال 20 s. ما المسافة التي يقطعها؟'},o:{p1:'acc',p2:'steady',p3:'acc'},v:{vi_1:'0 m/s',a_1:'1.2 m/s²',t_1:'15 s',t_2:'40 s',vf_3:'0 m/s',t_3:'20 s'},find:'D'},
   {story:{en:'A car drives 60 km at 60 km/h. How fast must it drive the next 60 km for an average speed of 80 km/h?',ar:'تقطع سيارة 60 km بسرعة 60 km/h. ما السرعة اللازمة في الـ 60 km التالية ليصبح متوسط السرعة 80 km/h؟'},v:{dx_1:'60 km',vi_1:'60 km/h',dx_2:'60 km',sa:'80 km/h'},find:'vi_2',u:'km/h'}]}];

/* The scene that plays any exercise. The drawing chooses its own scale, so 2 mm and 2 million km both fit. */
let XS=null;
const nice=(r,n)=>{const p=Math.pow(10,Math.floor(Math.log10(r/n))),q=r/n/p;return (q<1.5?1:q<3.5?2:q<7.5?5:10)*p};
const lab_=v=>Math.abs(v)<1e-9?'0':Math.abs(v)>=1e5||Math.abs(v)<1e-3?SolveKit.fmt(v,3):String(+(+v).toPrecision(6)).replace('-','−');
function scenario(kind,sols,K){
 const k=sols[sols.length-1].k,o=(n,x0,segs,wait)=>({n,x0,segs,wait:wait||0}),z=v=>v===undefined?0:v;let objs=[],marks=[],axis='x';
 if(kind.id==='acc'||kind.id==='const'){const vi=kind.id==='acc'?k.vi:k.v,a=kind.id==='acc'?k.a:0;if([vi,a,k.t].some(v=>v===undefined))return null;objs=[o('',z(k.xi),[{v:vi,a,T:k.t}])];marks=sols.map(s=>s.k.t)}
 else if(kind.id==='fall'){if([k.vi,k.g,k.t].some(v=>v===undefined))return null;axis='y';const dy=k.vi*k.t-.5*k.g*k.t*k.t;objs=[o('',k.yi!==undefined?k.yi:Math.max(0,-dy),[{v:k.vi,a:-k.g,T:k.t}])];marks=sols.map(s=>s.k.t)}
 else if(kind.id==='stop'){if(k.v===undefined)return null;const s=[{v:k.v,a:0,T:z(k.tr)}];if(k.a!==undefined&&k.tb!==undefined)s.push({v:k.v,a:-k.a,T:k.tb});objs=[o('',0,s)];marks=[z(k.tr)].concat(s[1]?[z(k.tr)+k.tb]:[])}
 else if(kind.id==='meet'){if(k.t===undefined)return null;objs=[o('A',k.xA,[{v:k.vA,a:k.aA,T:k.t}]),o('B',k.xB,[{v:k.vB,a:k.aB,T:Math.max(0,k.t-k.t0)}],k.t0)];marks=sols.map(s=>s.k.t)}
 else {const s=[];for(const p of K.on){const t=k['t_'+p];if(t===undefined)return null;s.push(K.ty[p-1]==='rest'?{v:0,a:0,T:t}:{v:k['vi_'+p],a:K.ty[p-1]==='acc'?k['a_'+p]:0,T:t})}if(s.some(q=>q.v===undefined||q.a===undefined))return null;objs=[o('',0,s)];let c=0;marks=s.map(q=>c+=q.T)}
 const T=Math.max(...objs.map(q=>q.wait+q.segs.reduce((a,b)=>a+b.T,0)));if(!(T>0)||!isFinite(T))return null;
 const X={id:(XS?XS.id:0)+1,axis,objs,T,marks:marks.filter((m,i,a)=>m>0&&a.indexOf(m)===i)};
 let lo=Infinity,hi=-Infinity,vm=0,am=0;X.S=objs.map(q=>{const r=[];for(let i=0;i<=240;i++){const m=atT(q,T*i/240);r.push(m);lo=Math.min(lo,m.x);hi=Math.max(hi,m.x);vm=Math.max(vm,Math.abs(m.v));am=Math.max(am,Math.abs(m.a))}return r});
 if(axis==='y')lo=Math.min(lo,0);if(!(hi-lo>0)){const e=Math.max(1,Math.abs(hi)*.1);lo-=e;hi+=e}
 Object.assign(X,{lo,hi,R:hi-lo,vm:vm||1,am:am||1,tick:nice(hi-lo,axis==='y'?(innerWidth<860?5:8):innerWidth<860?4:7),dot:nice(T,9)});
 const R=X.R,h=T>=1800&&R>=5000;X.xu=R>=1e9?['million km',1e9]:R>=5000?['km',1e3]:R<.5?(R<.005?['mm',.001]:['cm',.01]):['m',1];X.tu=h?['h',3600]:T<.1?['ms',.001]:['s',1];X.vu=h?['km/h',1/3.6]:['m/s',1];
 if(axis==='x'&&Math.max(...[lo,hi].map(v=>(Math.round(v/X.xu[1]/1)+X.xu[0]).length))>4)X.tick=nice(R,innerWidth<860?3:5);
 X.rate=T>=2.5&&T<=16?1:T/8;return X}
function atT(o,t){let x=o.x0,tt=t-o.wait;if(tt<0)return {x,v:0,a:0};const n=o.segs.length;for(let i=0;i<n;i++){const s=o.segs[i],d=Math.min(tt,s.T);if(tt<=s.T||i===n-1)return {x:x+s.v*d+.5*s.a*d*d,v:s.v+s.a*d,a:s.a};x+=s.v*s.T+.5*s.a*s.T*s.T;tt-=s.T}return {x,v:0,a:0}}
const postU=X=>X.xu[0].length>3?'':' '+X.xu[0];   // a long unit goes in the corner, not on every post
const xU=A=>[A?XS.xu[0].replace('million','مليون'):XS.xu[0],XS.xu[1]];
const un=(v,u)=>SolveKit.fmt(v/u[1],3)+' '+u[0];
let exS=null;
const EXM={
 init(){return exS={t:0,done:false}},
 step(dt,P,S,snd){if(!XS||S.done)return;const k=Math.floor(S.t/XS.dot);S.t=Math.min(XS.T,S.t+dt*XS.rate);if(snd&&Math.floor(S.t/XS.dot)>k)snd.blip(660,.04,.02);if(S.t>=XS.T)S.done=true},
 readout(S,P,L){if(!XS)return [];const A=ar(L),r=[[A?'الزمن':'Time',un(S.t,XS.tu)]];XS.objs.forEach(o=>{const m=atT(o,S.t),n=o.n?' '+o.n:'';r.push([(XS.axis==='y'?(A?'الارتفاع':'Height'):(A?'الموقع':'Position'))+n,un(m.x,xU(A))],[(A?'السرعة المتجهة':'Velocity')+n,un(m.v,XS.vu)]);if(XS.objs.length<2)r.push([A?'التسارع':'Acceleration',SolveKit.fmt(m.a,3)+' m/s²'])});
  if(XS.objs.length===2)r.push([A?'المسافة بينهما':'Gap',un(Math.abs(atT(XS.objs[0],S.t).x-atT(XS.objs[1],S.t).x),xU(A))]);return r},
 badge(S,P,L){return S.done&&!(XS&&XS.axis==='y'&&innerWidth<860)?(ar(L)?'انتهت الحركة · اضغط إعادة':'Finished · press Restart'):''},
 hud(x,V,C,S,P,L){if(!XS)return;const A=ar(L),X=XS,y=X.axis==='y'?'y':'x',tr=X.T/X.tu[1],ts=nice(tr,6),col=[C.a||'#2F6FD0',C.brass||'#B8913A'],B=boxes(V,3).map((b,i)=>V.w>=640?b:y==='y'?{x:V.w-152,y:8+i*(V.h-10)/3,w:144,h:(V.h-10)/3-6}:{...b,y:b.y+28}),n=Math.max(1,Math.round(240*S.t/X.T));
  const ser=(f,c0)=>X.objs.map((o,j)=>{const p=X.S[j].slice(0,n+1).map((m,i)=>[Math.min(S.t,X.T*i/240)/X.tu[1],f(m)]);p[p.length-1]=[S.t/X.tu[1],f(atT(o,S.t))];return {c:X.objs.length>1?col[j]:c0,dash:j?[6,4]:[],pts:p}}),all=f=>[].concat(...X.S.map(q=>q.map(f)));
  const g=(i,s,name,f,c)=>graph(x,B[i],C,{title:s+(A?' '+name[1]:''),short:s.replace(/^[A-Z]\w+ /,''),arf:A,tr,tstep:ts,tu:X.tu[0],yr:range(all(f),true),lines:ser(f,c),note:i===0&&X.objs.length>1?'A ─  B ┄':''});
  g(0,(A?'':X.axis==='y'?'Height ':'Position ')+y+' ('+xU(A)[0]+')',['',X.axis==='y'?'الارتفاع':'الموقع'],m=>m.x/X.xu[1],col[0]);g(1,(A?'':'Velocity ')+'v ('+X.vu[0]+')',['','السرعة'],m=>m.v/X.vu[1],C.ok||'#1E8A55');g(2,(A?'':'Acceleration ')+'a (m/s²)',['','التسارع'],m=>m.a,C.hot||'#D9534F');
  if(V.w>=640){x.save();x.textAlign='left';x.fillStyle=C.ink;x.font='700 15px "IBM Plex Mono",monospace';x.fillText('t = '+un(S.t,X.tu),12,72);if(X.rate!==1){x.fillStyle=C.muted;x.font='600 13px '+(A?'system-ui':'"IBM Plex Mono",monospace');const f=X.rate>1?X.rate:1/X.rate;x.fillText((A?(X.rate>1?'أسرع ':'أبطأ '):(X.rate>1?'Faster ':'Slower '))+'× '+SolveKit.fmt(f,2),12,92)}if(!postU(X)){x.fillStyle=C.muted;x.font='600 13px '+(A?'system-ui':'"IBM Plex Mono",monospace');x.fillText((A?'الموقع: ':'Posts: ')+xU(A)[0],12,112)}x.restore()}},
 draw2d(x,V,C,S){if(!XS)return;const X=XS,wide=V.w>=640,R=wide?V.w-Math.min(330,V.w*.36)-40:V.w-20,col=['#0A6A88',C.brass||'#B8913A'];x.font='600 12px "IBM Plex Mono",monospace';x.lineWidth=2;
  const box=(px,py,o,j,m)=>{x.fillStyle=col[j];x.fillRect(px-16,py-14,32,12);x.fillStyle=C.ink;[-9,9].forEach(w=>{x.beginPath();x.arc(px+w,py-2,4,0,6.3);x.fill()});if(o.n){x.textAlign='center';x.font='700 14px "IBM Plex Mono",monospace';x.fillText(o.n,px,py-20)}};
  if(X.axis==='x'){const y0=V.h*(wide?.55:.75),px=v=>30+(v-X.lo)/X.R*(R-50);x.fillStyle=alpha2(C.ink,.12);x.fillRect(10,y0,R,30);x.fillStyle=C.muted;x.strokeStyle=C.muted;x.textAlign='center';
   for(let v=Math.ceil(X.lo/X.tick-1e-9)*X.tick;v<=X.hi+1e-9*X.R;v+=X.tick){x.beginPath();x.moveTo(px(v),y0+30);x.lineTo(px(v),y0+38);x.stroke();x.fillText(lab_(v/X.xu[1])+postU(X),px(v),y0+52)}
   X.objs.forEach((o,j)=>{const yy=y0+(X.objs.length>1?j*20-6:6);for(let t=0;t<=S.t+1e-9*X.T;t+=X.dot){x.fillStyle=col[j];x.beginPath();x.arc(px(atT(o,t).x),yy+14,3.5,0,6.3);x.fill()}const m=atT(o,S.t);box(px(m.x),yy+4,o,j);if(Math.abs(m.v)>1e-9*X.vm)arrow(x,px(m.x),yy-32,px(m.x)+m.v/X.vm*70,yy-32,C.ok||'#1E8A55')})}
  else{const top=wide?50:34,bot=V.h-(wide?84:34),cx=R*.5,py=v=>bot-(v-X.lo)/X.R*(bot-top);x.strokeStyle=C.muted;x.fillStyle=C.muted;x.beginPath();x.moveTo(cx-50,py(X.lo));x.lineTo(cx-50,py(X.hi));x.stroke();x.textAlign='right';
   for(let v=Math.ceil(X.lo/X.tick-1e-9)*X.tick;v<=X.hi+1e-9*X.R;v+=X.tick){x.beginPath();x.moveTo(cx-58,py(v));x.lineTo(cx-50,py(v));x.stroke();x.fillText(lab_(v/X.xu[1])+postU(X),cx-62,py(v)+4)}
   const o=X.objs[0];for(let t=0;t<=S.t+1e-9*X.T;t+=X.dot){const m=atT(o,t);x.fillStyle=alpha2('#E07A2E',.4);x.beginPath();x.arc(cx+(m.v<0&&o.segs[0].v>0?18:0),py(m.x)-8,7,0,6.3);x.fill()}
   const m=atT(o,S.t);x.fillStyle='#E07A2E';x.beginPath();x.arc(cx,py(m.x)-8,9,0,6.3);x.fill();if(Math.abs(m.v)>1e-9*X.vm)arrow(x,cx+30,py(m.x)-8,cx+30,py(m.x)-8-m.v/X.vm*60,C.ok||'#1E8A55');if(m.a)arrow(x,cx-24,py(m.x)-8,cx-24,py(m.x)+26,C.hot||'#D9534F')}}};

/* 3D: the road is always W units long and the pole H units high; the posts carry the real numbers */
const GX={W:62,H:40};
function postLabel(TH,text,col,h){const c=document.createElement('canvas');c.width=512;c.height=96;const x=c.getContext('2d');let f=60;const set=()=>x.font='700 '+f+'px "IBM Plex Mono",monospace';set();const w=x.measureText(text).width;if(w>500){f*=500/w;set()}x.fillStyle=col;x.textAlign='center';x.textBaseline='middle';x.fillText(text,256,50);
 const m=new TH.Sprite(new TH.SpriteMaterial({map:new TH.CanvasTexture(c),transparent:true,depthWrite:false}));m.scale.set(h*5.33,h,1);return m}
const wx=v=>XS?(v-XS.lo)/XS.R*(XS.axis==='x'?GX.W:GX.H):0;
function exCar(TH,color,grp){const car=new TH.Group(),bm=new TH.MeshStandardMaterial({color,roughness:.4}),body=new TH.Mesh(new TH.BoxGeometry(4,1,1.9),bm);body.position.y=.8;car.add(body);const cab=new TH.Mesh(new TH.BoxGeometry(2,.8,1.7),new TH.MeshStandardMaterial({color:0x13232b,roughness:.3}));cab.position.set(-.3,1.65,0);car.add(cab);
 const wg=new TH.CylinderGeometry(.42,.42,.3,14),wm=new TH.MeshStandardMaterial({color:0x222222}),wheels=[];[[-1.3,.9],[1.3,.9],[-1.3,-.9],[1.3,-.9]].forEach(([a,b])=>{const w=new TH.Mesh(wg,wm);w.rotation.x=Math.PI/2;w.position.set(a,.42,b);car.add(w);wheels.push(w)});car.scale.setScalar(1.35);grp.add(car);
 ModelKit.mount(TH,'road-car',()=>!!car.parent,parts=>{parts.body.traverse(m=>{if(m.isMesh)m.material=bm});body.geometry=new TH.BufferGeometry();body.position.y=0;cab.visible=false;['cabin','roof','pillars','bumpers','grille','heads','tails'].forEach(n=>parts[n]&&car.add(parts[n].clone(true)));body.add(parts.body.clone(true));wheels.forEach(w=>{w.geometry=new TH.BufferGeometry();['wheel','rim','hubcap'].forEach(n=>parts[n]&&w.add(parts[n].clone(true)))})});
 return {g:car,wheels,dir:1}}
EXM.three={fov:m=>m==='ride'?70:42,
 build(TH,sc,S,C){sc.add(new TH.HemisphereLight(0xffffff,0x667766,.8));const dl=new TH.DirectionalLight(0xffffff,.6);dl.position.set(30,60,40);sc.add(dl);
  GX.ground=new TH.Mesh(new TH.PlaneGeometry(900,500),new TH.MeshStandardMaterial({color:0xa9c495,roughness:1}));GX.ground.rotation.x=-Math.PI/2;GX.ground.position.y=-.03;sc.add(GX.ground);GX.grp=null;GX.id=-1;GX.dark=null},
 update(TH,S,P,C,hi,cm){if(!XS)return;const X=XS,sc=GX.ground.parent,road=X.axis==='x';GX.ground.material.color.set(C.dark?'#3c4a3a':'#a9c495');
  if(GX.id!==X.id||GX.dark!==C.dark){if(GX.grp)sc.remove(GX.grp);const g=GX.grp=new TH.Group();sc.add(g);GX.id=X.id;GX.dark=C.dark;const ink=C.dark?'#ffffff':'#13232b',post=(v,gold)=>new TH.MeshStandardMaterial({color:gold?0xb8913a:0xffffff});
   const txt=v=>lab_(v/X.xu[1])+postU(X);
   if(road){const r=new TH.Mesh(new TH.PlaneGeometry(GX.W+400,10),new TH.MeshStandardMaterial({color:0x4a4f55,roughness:.9}));r.rotation.x=-Math.PI/2;r.position.set(GX.W/2,0,0);g.add(r);
    const n=82,d=new TH.InstancedMesh(new TH.BoxGeometry(3,.02,.25),new TH.MeshBasicMaterial({color:0xf2f2f2}),n),m4=new TH.Matrix4();for(let i=0;i<n;i++){m4.makeTranslation(GX.W/2-205+i*5,.02,0);d.setMatrixAt(i,m4)}g.add(d);
    for(let v=Math.ceil(X.lo/X.tick-1e-9)*X.tick;v<=X.hi+1e-9*X.R;v+=X.tick){const q=new TH.Mesh(new TH.BoxGeometry(.25,2.6,.25),post(v,Math.abs(v)<1e-9*X.R));q.position.set(wx(v),1.3,-6);g.add(q);const s=postLabel(TH,txt(v),ink,3);s.position.set(wx(v),4.2,-6);g.add(s)}
    GX.o=X.objs.map((o,j)=>{const c=exCar(TH,j?0xb8913a:0x0a6a88,g);if(o.n){const s=postLabel(TH,o.n,ink,3.2);s.position.y=5;c.tag=s;g.add(s)}return c});
    GX.flags=X.marks.map(()=>{const f=new TH.Group(),p=new TH.Mesh(new TH.BoxGeometry(.18,4,.18),new TH.MeshStandardMaterial({color:0xe2632b})),k=new TH.Mesh(new TH.BoxGeometry(1.8,1.1,.08),new TH.MeshStandardMaterial({color:0xe2632b}));p.position.y=2;k.position.set(.95,3.5,0);f.add(p,k);g.add(f);return f})}
   else{const p=new TH.Mesh(new TH.BoxGeometry(.35,GX.H,.35),new TH.MeshStandardMaterial({color:0xffffff}));p.position.set(-4,GX.H/2,0);g.add(p);for(let v=Math.ceil(X.lo/X.tick-1e-9)*X.tick;v<=X.hi+1e-9*X.R;v+=X.tick){const t=new TH.Mesh(new TH.BoxGeometry(1.4,.14,.14),post(v,1));t.position.set(-3.5,wx(v),0);g.add(t);const s=postLabel(TH,txt(v),ink,innerWidth<860?3.4:2.4);s.position.set(-8,wx(v)+.4,0);g.add(s)}
    const b=new TH.Mesh(new TH.SphereGeometry(.9,24,16),new TH.MeshStandardMaterial({color:0xe07a2e,roughness:.45}));g.add(b);GX.o=[{g:b}];GX.flags=[]}
   GX.dots=X.objs.map((o,j)=>{const d=new TH.InstancedMesh(new TH.SphereGeometry(road?.45:.9,12,8),new TH.MeshStandardMaterial(road?{color:j?0xb8913a:C.dark?0xe8eef0:0x13232b}:{color:0xe07a2e,transparent:true,opacity:.35}),24);d.frustumCulled=false;g.add(d);return d});
   GX.va=X.objs.map(()=>{const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,0x1e8a55,1,.8);g.add(a);return a});GX.aa=X.objs.map(()=>{const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,0xd9534f,1,.8);g.add(a);return a})}
  const m4=new TH.Matrix4(),two=X.objs.length>1;
  X.objs.forEach((o,j)=>{const m=atT(o,S.t),c=GX.o[j],z=two?(j?-2.2:2.2):0,w=wx(m.x);
   if(road){if(Math.abs(m.v)>1e-6*X.vm)c.dir=Math.sign(m.v);else if(S.t===0)c.dir=(o.segs[0].v||o.segs[0].a)<0?-1:1;c.g.position.set(w,0,z);c.g.rotation.y=c.dir<0?Math.PI:0;c.g.visible=!(cm==='ride'&&j===0);c.wheels.forEach(q=>q.rotation.y=-w/.57);if(c.tag)c.tag.position.set(w,5.2+(j?1.6:0),z)}
   else{c.g.position.set(0,w+.9,0);c.g.visible=cm!=='ride'}
   let n=0;for(let t=0;t<=S.t+1e-9*X.T&&n<24;t+=X.dot){const q=atT(o,t);if(road)m4.makeTranslation(wx(q.x),.45,z+(j?-1.9:1.9)*(two?1:1.2));else m4.makeTranslation(o.segs[0].v>0&&q.v<0?2.2:0,wx(q.x)+.9,0);GX.dots[j].setMatrixAt(n++,m4)}GX.dots[j].count=n;GX.dots[j].instanceMatrix.needsUpdate=true;
   const set=(a,val,mx,len,dx,dy)=>{if(Math.abs(val)<1e-6*mx||cm==='ride'){a.visible=false;return}a.visible=true;const l=Math.max(1.4,Math.abs(val)/mx*len);a.position.set(road?w:dx,road?dy:w+.9,z);a.setDirection(new TH.Vector3(road?Math.sign(val):0,road?0:Math.sign(val),0));a.setLength(l,Math.min(1.2,l*.4),.8)};
   set(GX.va[j],m.v,X.vm,12,1.9,3.7+(two&&j?.4:0));set(GX.aa[j],m.a,X.am,6,-1.7,two?3:4.9)});
  GX.flags.forEach((f,i)=>{const q=atT(X.objs[0],X.marks[i]);f.position.set(wx(q.x),0,road?-5:0);f.visible=S.t>=X.marks[i]-1e-9*X.T});
 },
 observer(S){const el=window.__mg3?window.__mg3.el:document.querySelector('#p-ex .scene'),w=Math.max(10,el?el.clientWidth:900),h=Math.max(10,el?el.clientHeight:600),wide=w>=640,k=2*Math.tan(21*Math.PI/180),as=w/h;
  if(!XS||XS.axis==='x'){const f=wide?1-(Math.min(330,w*.36)+30)/w:.92,vis=(GX.W+9)/f,D=Math.max(vis/(k*as),40);return {pos:[GX.W/2+vis*(1-f)/2,D*.27+4,D*.95],look:[GX.W/2+vis*(1-f)/2,wide?5:9,0]}}
  if(!wide){const D=Math.max((GX.H+6)*h/(h-58)/k,19*w/(w-160)/(k*as)),lx=-3+80/w*D*k*as,ly=GX.H/2+27/h*D*k;return {pos:[lx,ly,D],look:[lx,ly,0]}}   // graphs in a column on the right
  const f=.86,vis=(GX.H+4)/f,D=Math.max(vis/k,22/(k*as)),sh=vis*as*.16,up=0;return {pos:[sh+D*.12,GX.H/2+up+4,D],look:[sh-1,GX.H/2+up,0]}},
 zoom(S){const o=XS&&XS.objs[0],m=o?wx(atT(o,S.t).x):0;return !XS||XS.axis==='x'?{pos:[m-9*(GX.o?GX.o[0].dir:1),6,15],look:[m+2,1.5,0]}:{pos:[9,m+3,17],look:[1,m+1,0]}},
 ride(S){const o=XS&&XS.objs[0],m=o?wx(atT(o,S.t).x):0,d=GX.o&&GX.o[0].dir||1;return !XS||XS.axis==='x'?{pos:[m-.4*d,2.6,(XS&&XS.objs.length>1?2.2:0)+.5],look:[m+20*d,1.6,XS&&XS.objs.length>1?0:.5]}:{pos:[0,m+1.8,3],look:[-5,m+.6,0]}}};

const exKit=SolveKit.create({id:'mg',kinds:EXK,
 onIdle(kind,sols,K){const n=scenario(kind,sols,K);if(!n)return;XS=n;if(exS)Object.assign(exS,{t:0,done:false});if(window.__mg3)__mg3.play(false)},
 onSolve(kind,sols,K){const n=scenario(kind,sols,K);if(!n)return;XS=n;if(exS)Object.assign(exS,{t:0,done:false});if(window.__mg3){__mg3.setCam('observer');__mg3.play(true)}},
 onWatch(){if(exS)Object.assign(exS,{t:0,done:false});if(window.__mg3)__mg3.play(true);if(innerWidth<860)$('#p-ex .scene').scrollIntoView({block:'start',behavior:'smooth'})}});
const EX_SPEC={id:'ex',lang:'en',cam:'observer',title:{en:'Your exercise',ar:'تمرينك'},ui:{en:{ride:'Ride along'},ar:{}},
 alt:{en:'The motion of your exercise, with position, velocity and acceleration graphs. The drawing changes its scale to fit your numbers.',ar:'حركة تمرينك مع رسوم الموقع والسرعة والتسارع. يغيّر الرسم مقياسه ليناسب أعدادك.'},
 panel:(el,L)=>exKit.render(el,L),module:EXM};

/* ---------- draw, start ---------- */
function drawAll(){if(!C.ink)readColors();
 if(tab==='road'){if(!window.__mg1)window.__mg1=SimKit.mount($('#p-road'),RD_SPEC);__mg1.setActive(true)}else if(window.__mg1)__mg1.setActive(false);
 if(tab==='fall'){if(!window.__mg2)window.__mg2=SimKit.mount($('#p-fall'),FF_SPEC);__mg2.setActive(true)}else if(window.__mg2)__mg2.setActive(false);
 if(tab==='ex'){if(!window.__mg3){window.__mg3=SimKit.mount($('#p-ex'),EX_SPEC);__mg3.play(false)}__mg3.setActive(true)}else if(window.__mg3)__mg3.setActive(false)}
addEventListener('resize',drawAll);
readColors();nextQ();themeLabel();drawAll();
