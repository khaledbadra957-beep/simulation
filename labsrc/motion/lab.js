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
 if(!sm){x.textAlign='center';for(let t=0;t<=o.tr+1e-9;t+=o.tstep*2)x.fillText(t+'',X(t),gy+gh+12);x.textAlign='right';x.fillText('t (s)',gx+gw,gy-4)}
 if(o.note){x.textAlign='right';x.font='700 '+(sm?9:11)+'px '+mono;x.fillStyle=C.brass||C.ink;x.fillText(sm&&o.noteS?o.noteS:o.note,gx+gw,sm?gy+10:gy+gh-5)}x.restore()}
function sf2(v){const a=Math.abs(v);return a>=100?v.toFixed(0):a>=10?v.toFixed(0):v.toFixed(1)}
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

/* ---------- draw, start ---------- */
function drawAll(){if(!C.ink)readColors();
 if(tab==='road'){if(!window.__mg1)window.__mg1=SimKit.mount($('#p-road'),RD_SPEC);__mg1.setActive(true)}else if(window.__mg1)__mg1.setActive(false);
 if(tab==='fall'){if(!window.__mg2)window.__mg2=SimKit.mount($('#p-fall'),FF_SPEC);__mg2.setActive(true)}else if(window.__mg2)__mg2.setActive(false)}
addEventListener('resize',drawAll);
readColors();nextQ();themeLabel();drawAll();
