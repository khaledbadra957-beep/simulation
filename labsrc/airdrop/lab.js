/* =========================================================
   AIRDROP: the physics of parachutes.
   airdrop-physics.js solves the whole fall, from the release to the ground. This file plays it: the time t moves
   forward, backward, slowly or one frame at a time, and every picture, number and graph reads the same moment.
   airdrop-scene.js draws the 3D world. Without 3D, draw2d below draws the same moment from the side.
   ========================================================= */
let L='en';const w=(en,ar)=>L==='ar'?ar:en,W2=(en,ar)=>({en,ar});
try{if(localStorage.getItem('site-lang')==='ar')L='ar'}catch(e){}
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const put=(e,t)=>{if(e&&e.__t!==t){e.__t=t;e.textContent=t}},putH=(e,t)=>{if(e&&e.__t!==t){e.__t=t;e.innerHTML=t}};
const num3=(v,d)=>!isFinite(v)?'∞':mns((Math.abs(v)<.5*10**-d?0:v).toFixed(d)).replace(/\B(?=(\d{3})+(?!\d)(?=\.|$))/g,d?'':'\u2009');
const fN=v=>Math.abs(v)>=1e4?num3(v/1000,1)+' kN':num3(v,v!==0&&Math.abs(v)<10?1:0)+' N',fm=v=>num3(v,Math.abs(v)<100?1:0)+' m',fs=t=>t>=3600?num3(t/3600,1)+' h':num3(t,t<100?2:0)+' s',fv=v=>num3(v,Math.abs(v)<100?1:0)+' m/s',fE=v=>Math.abs(v)>=1e6?num3(v/1e6,2)+' MJ':num3(v/1000,1)+' kJ';
const iso=t=>L==='ar'?'\u2066'+t+'\u2069':t;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,Phy=AirPhys;

/* ---------- the worlds ----------  g of Earth and air near the ground: the values of the book lab.
   Moon, Mars, Venus: NASA Planetary Fact Sheets (surface gravity and the density of the air at the surface). */
const WORLDS={earth:{n:W2('Earth','الأرض'),g:9.8,rho:1.2,c:'teal'},moon:{n:W2('Moon','القمر'),g:1.62,rho:0,c:'violet'},mars:{n:W2('Mars','المريخ'),g:3.73,rho:.016,c:'terra'},venus:{n:W2('Venus','الزهرة'),g:8.87,rho:65,c:'ochre'}};
const START={v0:60,h0:200,m:100,D:6,Cd:1.5,delay:2,g:9.8,w:5,rho:1.2};
const PARAMS=[['v0',W2('Aircraft speed','سرعة الطائرة'),0,150,1,'m/s'],['h0',W2('Altitude','الارتفاع'),10,1000,10,'m'],['m',W2('Crate mass','كتلة الصندوق'),1,200,1,'kg'],['D',W2('Parachute diameter','قطر المظلة'),0,15,.1,'m'],['Cd',W2('Drag coefficient','معامل السحب'),0,2.5,.05,''],['delay',W2('Opens after','تُفتح بعد'),0,15,.1,'s'],['g',W2('Gravity','الجاذبية'),0,30,.1,'m/s²'],['w',W2('Wind speed','سرعة الرياح'),-50,50,1,'m/s'],['rho',W2('Air density','كثافة الهواء'),0,2,.01,'kg/m³']]
 .map(([id,label,min,max,step,u])=>({id,label,min,max,step,value:START[id],fmt:v=>num3(v,step<.1?2:step<1?1:0)+(u?' '+u:'')}));
const SAFE=10;   // a rule of this game: the crate is safe if it comes down at 10 m/s or less

/* ---------- missions ---------- */
const MISSIONS=[
 {n:W2('1 · Calm day','1 · يوم هادئ'),h0:200,v0:50,w:0,m:100,D:6,delay:2},
 {n:W2('2 · Headwind','2 · رياح معاكسة'),h0:300,v0:60,w:-8,m:100,D:6,delay:2},
 {n:W2('3 · Tailwind','3 · رياح خلفية'),h0:150,v0:70,w:12,m:80,D:7,delay:1},
 {n:W2('4 · Heavy crate','4 · صندوق ثقيل'),h0:400,v0:60,w:5,m:200,D:9,delay:4},
 {n:W2('5 · You open it','5 · أنت تفتح المظلة'),h0:350,v0:60,w:-6,m:120,D:7,delay:0,hand:true},
 {n:W2('Surprise mission','مهمة مفاجئة'),rnd:true}];
const LEVELS=[
 {n:W2('Level 1 · No air','المستوى 1 · بلا هواء'),make:()=>({h0:pick([80,100,180,245,320]),v0:pick([20,30,40,50,60]),w:0,m:100,D:6,delay:2,rho:0}),
  how:(c,r)=>[w('There is no air, so there is no drag. Time to fall:','لا يوجد هواء، إذن لا توجد قوة مقاومة. زمن السقوط:'),`t = √(2h ÷ g) = √(2 × ${c.h0} ÷ 9.8) = ${num3(r.end,2)} s`,w('The speed forward does not change:','السرعة الأفقية لا تتغير:'),`x = v × t = ${c.v0} × ${num3(r.end,2)} = ${num3(r.x,0)} m`]},
 {n:W2('Level 2 · Wind only','المستوى 2 · الرياح فقط'),make:()=>({h0:pick([150,200,300,400]),v0:0,w:pick([4,5,6,8,10,-5,-8]),m:pick([80,100,150]),D:pick([6,7,8]),delay:0,rho:1.2}),
  how:(c,r)=>[w('The parachute soon brings the crate to its terminal velocity:','توصل المظلةُ الصندوقَ سريعًا إلى سرعته الحدية:'),`v_t = √(2mg ÷ ρCA) ≈ ${num3(r.vt,1)} m/s`,w('The crate moves with the wind while it falls:','يتحرك الصندوق مع الرياح أثناء سقوطه:'),`x ≈ w × h ÷ v_t = ${mns(c.w)} × ${c.h0} ÷ ${num3(r.vt,1)} = ${num3(c.w*c.h0/r.vt,0)} m`,w(`The simulation gives ${num3(r.x,0)} m: the first seconds are a little different.`,`تعطي المحاكاة \u2066${num3(r.x,0)} m\u2069 لأن الثواني الأولى تختلف قليلًا.`)]},
 {n:W2('Level 3 · Everything','المستوى 3 · كل شيء'),make:()=>({h0:pick([150,200,250,300,400]),v0:pick([40,50,60,70,80]),w:pick([-8,-5,0,5,8]),m:pick([60,100,150]),D:pick([5,6,7]),delay:pick([1,2,3]),rho:1.2}),
  how:(c,r)=>{const o=Phy.at(r,r.tFull||r.end),t=r.end-o.t;return [w(`While the parachute opens (${num3(o.t,1)} s) the crate goes ${num3(o.x,0)} m forward. Drag stops it quickly.`,`أثناء فتح المظلة (\u2066${num3(o.t,1)} s\u2069) يتقدم الصندوق \u2066${num3(o.x,0)} m\u2069، ثم توقفه قوة مقاومة الهواء بسرعة.`),w('Then only the wind moves it sideways:','بعد ذلك لا يحركه أفقيًا إلا الرياح:'),`x ≈ ${num3(o.x,0)} + (${mns(c.w)} × ${num3(t,1)}) = ${num3(r.x,0)} m`]}}];

/* ---------- the state ---------- */
const S={mode:'free',phase:'ready',t:0,rate:1,view:'follow',hand:false,openAt:null,X0:0,ta:0,world:'earth',mis:0,lvl:0,M:null,aid:false,guess:null,clock:0,wt:0,reached:0,
 on:{force:true,vel:false,path:true,noair:false,eq:false,cmp:true},graphs:true,big:false,tries:[],nTry:0,stars:0,hover:null,flyT:0,note:null,run:null,runs:null};
let KIT=null,P0=null;const PP=()=>KIT?KIT.P:P0||START;
const game=()=>S.mode==='rescue'||S.mode==='predict';
function cfg(){const P=PP(),W=WORLDS[S.world];let c;
 if(game()){if(!S.M)newMission();c={...S.M,g:9.8,Cd:1.5};if(c.rho==null)c.rho=1.2}
 else c={v0:P.v0,h0:P.h0,m:P.m,D:P.D,Cd:P.Cd,delay:P.delay,g:P.g,w:P.w,rho:P.rho};
 if(S.mode==='planets'){c.g=W.g;c.rho=W.rho;if(!W.rho)c.w=0}
 c.openAt=hand()?S.openAt:c.delay;return c}
const hand=()=>S.mode==='rescue'?!!(S.M&&S.M.hand):S.mode==='predict'?false:S.hand;
function solved(){if(S.run)return S.run;const c=cfg();S.c=c;S.run=Phy.solve(c);S.runs=[{r:S.run,key:S.mode==='planets'?S.world:'main',col:S.mode==='planets'?WORLDS[S.world].c:'teal',name:S.mode==='planets'?WORLDS[S.world].n:W2('With air','مع هواء')}];
 if(S.mode==='vacuum')S.runs.push({r:Phy.solve({...c,rho:0}),key:'noair',col:'violet',name:W2('No air','بلا هواء')});
 if(S.mode==='planets')Object.keys(WORLDS).forEach(k=>{if(k!==S.world){const q=WORLDS[k];S.runs.push({r:Phy.solve({...c,g:q.g,rho:q.rho,w:q.rho?c.w||PP().w:0}),key:k,col:q.c,name:q.n})}});
 S.plain=Phy.solve({...c,rho:0});
 S.end=S.mode==='vacuum'?Math.max(S.run.end,S.runs[1].r.end):S.run.end;
 S.tx=target();return S.run}
function fresh(){S.run=null}
function target(){return game()?S.M.xt:300}
const rad=()=>50;
function ready(){S.phase='ready';S.t=0;S.reached=0;S.openAt=null;S.hover=null;S.X0=0;S.pred=null;S.res=null;S.planeX=0;fresh();
 if(S.mode==='rescue'){const r=solved();S.best=S.M.xt-(hand()?Phy.solve({...S.c,openAt:3}).x:r.x);S.planeX=S.X0=S.best-S.M.v0*8}
 if(KIT){KIT.play(true);swing()}ui(true)}
function swing(){if(KIT&&KIT.is3d)KIT.setCam(S.view==='top'?'zoom':S.view==='crate'?'ride':'observer')}
function newMission(){if(S.mode==='predict'){S.M={...LEVELS[S.lvl].make()};const r=Phy.solve({...S.M,g:9.8,Cd:1.5,rho:S.M.rho,openAt:S.M.delay});S.M.xt=null;S.gmax=Math.max(200,Math.ceil(Math.abs(r.x)*pick([1.5,1.8,2.2])/100)*100);S.guess=0;S.neg=S.M.w<0;return}
 const q=MISSIONS[S.mis];do S.M=q.rnd?{h0:pick([150,200,300,400,500]),v0:pick([40,50,60,70,80]),w:pick([-12,-8,-5,0,5,8,12]),m:pick([60,100,150]),D:pick([6,7,8]),delay:pick([1,2,3])}:{...q};while(q.rnd&&Math.abs(Phy.solve({...S.M,g:9.8,Cd:1.5,rho:1.2,openAt:S.M.delay}).x)>450);S.M.xt=1000}
function drop(){if(S.mode==='rescue')S.X0=S.planeX;solved();S.pred=S.run;S.phase='drop';S.t=0;S.reached=0;S.res=null;if(KIT){KIT.play(true);swing()}Snd.hit('drop');ui(true)}
function openNow(){if(!hand()||S.openAt!=null||S.phase!=='drop')return;S.openAt=S.t;fresh();solved();Snd.hit('open');ui(true)}
function main(){if(S.phase==='fly')return ready();if(S.phase==='ready'){if(S.mode==='rescue'){S.phase='run';S.ta=0;if(KIT)KIT.play(true);swing();ui(true)}else drop();return}
 if(S.phase==='run')return drop();if(S.phase==='drop'&&hand()&&S.openAt==null&&S.run.c.canOpen)return openNow();
 if(S.phase==='done'&&S.mode==='predict'){newMission()}ready()}
function finish(){S.phase='done';S.t=S.end;S.reached=S.end;const r=S.run,c=S.c;
 const x=S.X0+r.x,miss=S.tx==null?null:x-S.tx;S.res={x:r.x,miss,ok:Math.abs(r.vy)<=SAFE};
 if(r.landed)Snd.hit(S.res.ok?'soft':'crash');
 if(S.mode==='rescue'){const d=Math.abs(miss);S.res.stars=!S.res.ok?0:Math.max(0,(d<=10?3:d<=25?2:d<=50?1:0)-(S.aid&&d<=25?1:0))}
 if(S.mode==='predict'){const e=Math.abs(S.guess-r.x),q=e/Math.max(100,Math.abs(r.x))*100;S.res.err=e;S.res.pc=q;S.res.stars=q<=3?3:q<=8?2:q<=15?1:0}
 if(S.res.stars)S.stars+=S.res.stars;
 S.nTry++;S.tries.push({n:S.nTry,mode:S.mode,world:S.world,c:{...c},end:r.end,x:r.x,v:r.v,vy:r.vy,F:r.maxF,landed:r.landed,pts:Phy.sample(r,160)});if(S.tries.length>4)S.tries.shift();ui(true)}
function seek(t,stop=true){if(S.phase!=='drop'&&S.phase!=='done')return;solved();t=clamp(t,0,S.reached);S.t=t;if(S.phase==='done'&&t<S.end-1e-9)S.phase='drop';else if(S.phase==='drop'&&S.res&&t>=S.end-1e-9)S.phase='done';if(stop&&KIT)KIT.play(false);ui()}
const frame=d=>{if(S.phase==='drop'||S.phase==='done'){const t=S.t+d*.05;if(d>0&&t>S.reached){S.reached=Math.min(S.end,t);if(t>=S.end&&!S.res){finish();return}}seek(t)}};
function toEnd(){if(S.phase!=='drop')return;solved();if(S.res){S.t=S.end;S.phase='done';ui(true)}else finish()}

/* ---------- sound: made here, off at the start ---------- */
const Snd=(()=>{let A=null,eng,wind,g,on=false,want=false;
 const noise=()=>{const b=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=b.getChannelData(0);let q=0;for(let i=0;i<d.length;i++){q=.97*q+.03*(Math.random()*2-1);d[i]=q*6}const s=A.createBufferSource();s.buffer=b;s.loop=true;return s};
 function start(){A=new (window.AudioContext||window.webkitAudioContext)();g=A.createGain();g.gain.value=0;g.connect(A.destination);
  const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=260;eng=A.createGain();eng.gain.value=0;[74,111.4,148.6].forEach((q,i)=>{const o=A.createOscillator();o.type='sawtooth';o.frequency.value=q;const v=A.createGain();v.gain.value=.12/(i+1);o.connect(v);v.connect(f);o.start()});f.connect(eng);eng.connect(g);
  const n=noise(),b=A.createBiquadFilter();b.type='bandpass';b.frequency.value=500;b.Q.value=.6;wind=A.createGain();wind.gain.value=0;wind.f=b;n.connect(b);b.connect(wind);wind.connect(g);n.start()}
 const to=(p,v,t=.15)=>p.setTargetAtTime(v,A.currentTime,t);
 return {set(v){want=v;if(v&&!A)try{start()}catch(e){want=false}if(A&&want)A.resume()},
  tick(run,e,v){if(!A)return;const live=want&&run&&!document.hidden;if(live!==on){on=live;to(g.gain,live?.5:0,.08)}if(!live)return;to(eng.gain,e*.5);to(wind.gain,Math.min(.5,v*v/3600*.35));to(wind.f.frequency,300+Math.min(90,v)*14)},
  quiet(){if(A&&on){on=false;to(g.gain,0,.05)}},
  hit(k){if(!A||!want)return;const t=A.currentTime,o=A.createOscillator(),v=A.createGain(),n=noise(),f=A.createBiquadFilter();f.type='lowpass';const [a,b,d,l]={drop:[300,160,.12,.12],open:[150,70,.45,.5],soft:[120,60,.25,.3],crash:[90,38,.5,.7]}[k];
   o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);f.frequency.value=k==='open'?1400:600;v.gain.setValueAtTime(l*.4,t);v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v);n.connect(f);f.connect(v);v.connect(A.destination);o.start(t);n.start(t);o.stop(t+d);n.stop(t+d)}}})();
document.addEventListener('visibilitychange',()=>{if(document.hidden)Snd.quiet()});

/* ---------- where the camera looks (units of 10 m) ---------- */
const FOV=50,tanF=Math.tan(FOV*Math.PI/360),top_=(D,u)=>{const R=D/2,r=R*Math.max(u,.05);return Math.sqrt(Math.max(0,D*D*1.3225-r*r))+.5+Math.sqrt(Math.max(.42*R*R,1.72*R*R-r*r))};
const sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
function aspect(){const e=KIT&&KIT.el;if(!e)return 1.8;const a=e.clientWidth/Math.max(1,e.clientHeight);return a||1.8}
function now(){return Phy.at(solved(),S.phase==='drop'||S.phase==='done'?S.t:0)}
function box(){const r=solved(),c=S.c,hide=S.mode==='predict'&&S.phase!=='done';let a=S.X0,b=S.X0;
 if(S.mode==='rescue'){a=Math.min(S.planeX,S.X0)-20;b=Math.max(S.tx+70,S.best+60);if(S.phase!=='ready'&&S.phase!=='run'){b=Math.max(b,S.X0+r.x+30);a=Math.min(a,S.X0+r.x-30)}}
 else if(S.mode==='predict'){a=S.neg?-S.gmax:-20;b=S.gmax*(S.neg?.35:1);if(S.phase==='done'||S.phase==='drop'){a=Math.min(a,r.x-20);b=Math.max(b,r.x+20)}}
 else{const xs=[r.x].concat(S.mode==='vacuum'?[S.runs[1].r.x]:[],S.mode==='free'?[S.tx-50,S.tx+50]:[]);if(S.on.noair)xs.push(S.plain.x);if(!r.landed)xs[0]=Phy.at(r,Math.min(r.end,Math.max(20,S.t))).x;a=Math.min(0,...xs);b=Math.max(60,...xs)}
 return {a,b,h:c.h0}}
function shot(){const A=aspect(),o=now();
 if(S.phase==='fly'){const q=S.flyT/FLY,e=sm(0,1,q),az=2.5-2.05*e,d=7.5-4*e,y=.02+.14*e,cx=S.planeX*.1+.6;return {look:[cx,S.c.h0*.1+.1,0],dir:[Math.sin(az)*Math.cos(y),Math.sin(y),Math.cos(az)*Math.cos(y)],d}}
 if(S.view==='side'||S.view==='top'){const b=box(),W=(b.b-b.a)*.1,H=b.h*.1,pad=1.2,d=Math.max((H*pad+2)/(2*tanF),(W*1.12+2)/(2*tanF*A),3);
  if(S.view==='top')return {look:[(b.a+b.b)*.05,0,0],dir:[0,1,.0005],d:Math.max((W*1.12+2)/(2*tanF*A),14)};
  return {look:[(b.a+b.b)*.05,H*.5,0],dir:[0,0,1],d}}
 const fl=S.phase==='drop'||S.phase==='done',f=fl?sm(.2,1.8,S.t):0,h=o.h*.1,px=(S.phase==='run'||S.phase==='ready'?S.planeX:S.X0+o.x)*.1,up=S.c.D>0&&o.u>0?top_(S.c.D,o.u)*.1:0,d1=Math.max(1.5,up*2.1),near=A<1.2?1.25:1;
 const look=[px+.55*(1-f),Math.max(.45,h+.08*(1-f)+up*.44*f),0],d=(3.6*(1-f)+d1*f)*near;return {look,dir:[.43,.17,.87],d}}
const FLY=9;
function spec(){const s=shot(),n=Math.hypot(...s.dir);let pos=s.look.map((v,i)=>v+s.dir[i]/n*s.d);if(S.view!=='top')pos[1]=Math.max(.12,pos[1]);S.dist=s.d;S.look=s.look;return {pos,look:s.look}}
function sizes(){const d=S.dist||4,hv=2*tanF*d,wv=hv*aspect();const far=S.view==='side'||S.view==='top';return far&&S.phase!=='fly'?{k:Math.max(1,.12*hv/((S.c.D>0?top_(S.c.D,1):2)*.1+.3)),pk:Math.max(1,.085*wv/2.2)}:{k:1,pk:1}}

/* ---------- the module for sim-kit ---------- */
let SC=null,asked=false;
function loadScene(TH,scene){if(window.AirScene){SC=AirScene.make(TH,scene);return}if(asked)return;asked=true;const j=document.createElement('script');j.src='airdrop-scene.js';j.onload=()=>{SC=AirScene.make(TH,scene)};document.head.appendChild(j)}
const AIR={
 init(P){P0=P;return S},
 onParam(){if(S.phase!=='ready')ready();fresh();ui()},
 act(a){if(S.mode!=='free')return;S.hand=false;S.on.force=true;S.on.vel=false;S.on.noair=false;S.rate=1;const [n,t]=a.split(':');if(S.phase==='fly'&&n==='ready'&&!t&&S.flyT<.2)return;S.view=n==='side'||a==='ready:1'?'side':'follow';S.phase='ready';S.openAt=null;S.X0=0;S.planeX=0;S.res=null;fresh();solved();
  if(n==='ready')ready();else{drop();S.t=+t||0;S.reached=S.t;if(n==='side'&&t)S.t=+t;S.rate=n==='slow'?.25:1}ui(true)},
 step(dt){S.clock+=dt;S.lastDt=dt;const q=dt*S.rate;if(S.phase==='fly'){S.flyT+=dt;S.planeX=-S.c.v0*(FLY-S.flyT);S.wt+=dt;if(S.flyT>=FLY)ready();return}
  if(S.phase==='run'){S.ta+=dt;S.wt+=dt;S.planeX+=S.M.v0*dt;if(S.planeX>Math.max(S.tx+80,S.best+150)){S.note=w('You flew past the target. Try again.','تجاوزت الهدف. حاول مرة أخرى.');ready()}return}
  if(S.phase==='drop'){solved();const a=S.t;S.t=Math.min(S.end,S.t+q);S.wt+=q;const op=S.run.tOpen;if(!hand()&&op!=null&&S.run.c.canOpen&&a<op&&S.t>=op)Snd.hit('open');if(S.t>S.reached)S.reached=S.t;if(S.t>=S.end-1e-9){if(S.res)S.phase='done';else finish()}return}
  S.wt+=dt},
 readout(){ui();return read()},
 draw2d(x,v,T){flat(x,v,T)},
 hud(x,v,T){hud(x,v,T)},
 three:{look:false,fov:()=>FOV,
  build(TH,scene){SC=null;asked=false;loadScene(TH,scene)},
  update(TH,s,P,T,hi,cam,simple){solved();spec();if(!SC)return;const o=now(),z=sizes(),f=S.phase==='drop'||S.phase==='done',c=S.c,px=f?S.X0+c.v0*S.t:S.planeX,bodies=[];
   const bod=(r,o,tint,zz)=>({x:S.X0+o.x,h:o.h,u:r.c.canOpen?o.u:0,D:c.D,dir:o.vr>.02?[-o.rx,-o.ry]:[0,1],roll:o.t*1.1*(f?1:0),tint,z:zz});
   if(f)bodies.push(bod(S.run,o,'',0));else bodies.push({x:px,h:c.h0,u:0,D:c.D,dir:[0,1],roll:0,tint:''});
   if(S.mode==='vacuum'){const r=S.runs[1].r,q=Phy.at(r,S.t);if(f)bodies.push(bod(r,q,'#8A63C7',S.view==='follow'?-2.2:0))}
   const cm=KIT&&KIT.camera,d=cm?Math.hypot(cm.position.x-S.look[0],cm.position.y-S.look[1],cm.position.z-S.look[2]):S.dist;
   const top=S.view==='top'&&S.phase!=='fly';if(top)bodies.forEach(b=>{b.h=4});
   SC.update({world:S.mode==='planets'?S.world:'earth',dark:T.dark,simple,time:S.clock,wtime:S.wt,camera:cm,dist:d,focus:S.view==='crate'?[bodies[0].x*.1,bodies[0].h*.1,0]:S.look,plane:{x:px,h:top?24:c.h0,spin:c.v0>0&&(KIT?KIT.playing:true),k:z.pk},bodies:S.view==='crate'?bodies.slice(1):bodies,target:S.tx==null?null:{x:S.tx,r:rad()},sock:(S.tx==null?0:S.tx)-75,wind:c.w,air:c.rho>0,k:z.k});
   if(cm&&S.view==='side'&&S.phase!=='fly'&&cam==='observer'){const n=Math.min(d*.5,cm.position.y/tanF*.85);if(n>cm.near&&n<d*.6){cm.near=n;cm.updateProjectionMatrix()}}   /* no tree or roof right in front of the camera */
  },
  observer(){const s=spec(),c={pos:s.pos,look:s.look};return c},
  zoom(){return spec()},
  ride(){const o=now(),f=S.phase==='drop'||S.phase==='done',x=(f?S.X0+o.x:S.planeX)*.1,h=o.h*.1,tx=(S.tx==null?S.X0+(S.neg?-1:1)*S.gmax*.5:S.tx)*.1;S.look=[x,h,0];return {pos:[x,Math.max(.12,h-.06),0],look:[Math.abs(tx-x)<1.2?x+1.2:tx,Math.max(0,h*.05),0]}},
  tap(id,s,P,i){card(id,i)}}
};

/* ---------- colours of the drawing ---------- */
let TK=null,TKd=null;function tok(T){if(TK&&TKd===T.dark)return TK;const s=getComputedStyle(root);TK={};['teal','terra','green','ochre','violet','rose'].forEach(k=>TK[k]=s.getPropertyValue('--c-'+k).trim());TK.ink=T.ink;TK.muted=T.muted;TK.line=T.line;TK.stage=T.stage;TK.halo=T.dark?'rgba(12,22,27,.82)':'rgba(255,255,255,.88)';TKd=T.dark;return TK}
document.addEventListener('site-theme',()=>TK=null);
const AF='"Atkinson Hyperlegible",Tahoma,sans-serif',MF='"IBM Plex Mono",monospace';
/* where a point (metres) is on the screen */
let V3=null;function spot(x,h,v,z=0){if(S.view==='top'&&S.phase!=='fly')h=0;if(KIT&&KIT.is3d){const c=KIT.camera;V3=V3||new THREE.Vector3();V3.set(x*.1,h*.1,z*.1).project(c);if(V3.z>1||V3.z<-1)return null;return [(V3.x+1)/2*v.w,(1-V3.y)/2*v.h]}
 const m=S.map;return m?[m.x0+(x-m.x)*m.s,m.y0-(h-m.h)*m.s]:null}
const Z=()=>root.classList.contains('lg-present')?1.5:1;
function plate(x,a,b,c,d){x.fillStyle=TK.halo;rrect(x,a,b,c,d,6);x.fill()}
function say(x,t,a,b,col,o={}){x.font=`${o.b||700} ${(o.s||13)*Z()}px ${o.f||AF}`;x.textAlign=o.a||'left';x.textBaseline='middle';x.direction=L==='ar'?'rtl':'ltr';const n=x.measureText(t).width;if(o.p){const h=(o.s||13)*Z()+8,l=o.a==='right'?a-n:o.a==='center'?a-n/2:a;plate(x,l-6,b-h/2,n+12,h)}else{x.lineJoin='round';x.lineWidth=4*Z();x.strokeStyle=TK.halo;x.strokeText(t,a,b)}x.fillStyle=col;x.fillText(t,a,b);return n}
function arrow(x,a,b,dx,dy,len,col,name,val,v,put){const n=Math.hypot(dx,dy);if(!(n>1e-6)||len<3)return;dx/=n;dy/=n;const ex=a+dx*len,ey=b+dy*len,hd=Math.min(11,len*.5);
 [['rgba(255,255,255,.0)',0],[TK.halo,8],[col,4]].forEach(([c,lw])=>{if(!lw)return;x.strokeStyle=c;x.fillStyle=c;x.lineWidth=lw;x.lineCap='round';x.beginPath();x.moveTo(a,b);x.lineTo(ex-dx*hd*.8,ey-dy*hd*.8);x.stroke();x.beginPath();x.moveTo(ex,ey);x.lineTo(ex-dx*hd-dy*hd*.62,ey-dy*hd+dx*hd*.62);x.lineTo(ex-dx*hd+dy*hd*.62,ey-dy*hd-dx*hd*.62);x.closePath();if(lw===8){x.lineWidth=4;x.stroke()}x.fill()});
 const t=name+' '+iso(val);x.font=`700 ${14*Z()}px ${AF}`;const tw=x.measureText(t).width,hh=14*Z()+10;let lx=ex+dx*13+(Math.abs(dx)<.35?14:0),ly=ey+dy*16,al=dx<-.35?'right':'left';if(al==='right'&&lx-tw<6){al='left';lx=10}if(al==='left'&&lx+tw>v.w-6){lx=v.w-10-tw}ly=clamp(ly,hh/2+2,v.h-hh/2-2);
 for(let i=0;i<8;i++){const r=[al==='right'?lx-tw:lx,ly-hh/2,tw,hh];if(!put.some(q=>r[0]<q[0]+q[2]&&r[0]+r[2]>q[0]&&r[1]<q[1]+q[3]&&r[1]+r[3]>q[1])){put.push(r);break}ly+=(dy<-.3?-1:1)*hh}
 say(x,t,lx,ly,col,{a:al,s:14,p:1})}
function line(x,pts,v,col,lw,dash,halo=true){let on=false;x.lineJoin='round';x.lineCap='round';x.beginPath();pts.forEach(p=>{const q=spot(p[0],p[1],v);if(!q||Math.abs(q[0])>9e3||Math.abs(q[1])>9e3){on=false;return}if(on)x.lineTo(q[0],q[1]);else{x.moveTo(q[0],q[1]);on=true}});if(halo){x.setLineDash([]);x.strokeStyle=TK.halo;x.lineWidth=lw+3;x.stroke()}x.setLineDash(dash||[]);x.strokeStyle=col;x.lineWidth=lw;x.stroke();x.setLineDash([])}
const cache=new WeakMap();function trail(r){let p=cache.get(r);if(!p){p=Phy.sample(r,r.landed?220:120).map(o=>[o.x,o.h,o.t]);cache.set(r,p)}return p}
const nice=v=>{const e=10**Math.floor(Math.log10(v||1)),m=v/e;return (m<1.5?1:m<3.5?2:m<7.5?5:10)*e};
function star(x,a,b,r,on){x.beginPath();for(let i=0;i<10;i++){const q=i*Math.PI/5-Math.PI/2,R=i%2?r*.45:r;x.lineTo(a+R*Math.cos(q),b+R*Math.sin(q))}x.closePath();x.fillStyle=on?TK.ochre:TK.line;x.fill()}

/* ---------- what is drawn over the 3D (or 2D) picture ---------- */
function hud(x,v,T){tok(T);if(S.phase==='fly'){const a=sm(0,.15,S.flyT/FLY)*(1-sm(.75,1,S.flyT/FLY));x.globalAlpha=a;say(x,w('AirDrop','إسقاط جوي'),v.w/2,v.h*.8,TK.ink,{a:'center',s:Math.min(44,v.w*.09),b:800,f:'"Bricolage Grotesque",'+AF});say(x,w('The physics of parachutes','فيزياء المظلات'),v.w/2,v.h*.8+Math.min(36,v.w*.07),TK.ink,{a:'center',s:Math.min(18,v.w*.045),b:600});x.globalAlpha=1;return}
 const r=solved(),c=S.c,o=now(),f=S.phase==='drop'||S.phase==='done',far=S.view==='side'||S.view==='top',hide=S.mode==='predict'&&S.phase!=='done',put=[],C=TK,X=S.X0;let low=0;
 /* the ground: a scale in metres from the release point */
 if(far){const b=box(),p0=spot(b.a,0,v),p1=spot(b.b,0,v),st=nice((b.b-b.a)*95*Z()/Math.max(40,p0&&p1?Math.hypot(p1[0]-p0[0],p1[1]-p0[1]):v.w));for(let q=Math.ceil((b.a-X)/st)*st;q<=b.b-X;q+=st){const p=spot(X+q,0,v);if(!p||p[0]<24||p[0]>v.w-24)continue;x.strokeStyle=C.halo;x.lineWidth=4;x.beginPath();x.moveTo(p[0],p[1]-5);x.lineTo(p[0],p[1]+5);x.stroke();x.strokeStyle=C.ink;x.lineWidth=1.5;x.stroke();const t=num3(q,0)+' m',y=p[1]+17*Z();low=Math.max(low,y);const tw=say(x,iso(t),p[0],y,C.ink,{a:'center',s:12,f:MF,b:600});put.push([p[0]-tw/2,y-9,tw,18])}
  if(S.view==='side'){const p=spot(X,0,v),q=spot(X,c.h0,v);if(p&&q){x.setLineDash([4,5]);x.strokeStyle=C.halo;x.lineWidth=3.5;x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(q[0],q[1]);x.stroke();x.strokeStyle=C.ink;x.lineWidth=1.5;x.stroke();x.setLineDash([])}}}
 const old=S.on.cmp&&!hide&&far?S.tries.filter(t=>t.mode===S.mode&&S.mode!=='rescue'&&(S.phase!=='done'||t!==S.tries[S.tries.length-1])):[];
 old.forEach(t=>line(x,t.pts.map(p=>[p.x,p.h]),v,C.muted,1.5,[2,5],false));
 /* the paths: dashed = worked out before, line with dots = really flown */
 const sh=(r,t1)=>trail(r).filter(p=>p[2]<=t1).concat([(q=>[q.x,q.h])(Phy.at(r,t1))]).map(p=>[p[0]+X,p[1]]);
 if(S.on.path&&!hide&&(S.mode!=='rescue'||S.aid||S.phase==='done')){const base=S.mode==='rescue'&&!f?S.planeX:X,pr=S.pred||r;line(x,trail(pr).map(p=>[p[0]+base,p[1]]),v,C.ink,2,[7,7])}
 if((S.on.noair&&!hide||S.mode==='vacuum')&&S.plain.landed&&S.mode!=='rescue'){line(x,trail(S.plain).map(p=>[p[0]+X,p[1]]),v,C.violet,2,[2,6]);const q=spot(X+S.plain.x*.72,c.h0-.5*c.g*(S.plain.end*.72)**2,v);if(q&&S.mode!=='vacuum')say(x,w('No air','بلا هواء'),q[0]+10,q[1]-10,C.violet)}
 if(f){const gap=Math.max(.25,nice(S.end/14)),dots=(r,t1,col)=>{line(x,sh(r,Math.min(t1,r.end)),v,col,3);for(let t=0;t<=Math.min(t1,r.end)+1e-9;t+=gap){const q=Phy.at(r,t),p=spot(q.x+X,q.h,v);if(p){x.beginPath();x.arc(p[0],p[1],far?4:5,0,7);x.fillStyle=C.halo;x.fill();x.beginPath();x.arc(p[0],p[1],far?2.8:3.5,0,7);x.fillStyle=col;x.fill()}}};
  if(far){if(S.mode==='vacuum')dots(S.runs[1].r,S.t,C.violet);dots(r,S.t,C.ochre)}}
 /* target, prediction, landing */
 const mark=(xm,t,col,up)=>{const p=spot(xm,0,v);if(!p||p[0]<-20||p[0]>v.w+20||p[1]>v.h+30)return;x.strokeStyle=C.halo;x.lineWidth=6;x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(p[0],p[1]-up);x.stroke();x.strokeStyle=col;x.lineWidth=3;x.stroke();x.beginPath();x.moveTo(p[0],p[1]-up);x.lineTo(p[0]+16,p[1]-up+6);x.lineTo(p[0],p[1]-up+12);x.closePath();x.fillStyle=col;x.fill();x.font=`700 ${13*Z()}px ${AF}`;const tw=x.measureText(t).width,a=clamp(p[0]+(p[0]+tw+32>v.w?-tw-14:26),10,v.w-tw-10);put.push([a,p[1]-up-5,tw,20]);say(x,t,L==='ar'?a+tw:a,p[1]-up+6,col,{a:L==='ar'?'right':'left',p:1})};
 if(far){if(S.tx!=null){const p=spot(S.tx,0,v);if(p&&S.phase!=='done')mark(S.tx,w('Target','الهدف'),C.terra,30)}
  if(S.mode==='predict')mark(X+S.guess,w('Your prediction ','توقعك ')+iso(num3(S.guess,0)+' m'),C.rose,S.phase==='done'?62:40);
  if(S.phase==='done'&&r.landed)mark(X+r.x,w('Landed ','هبط عند ')+iso(num3(r.x,0)+' m'),C.ochre,34)}
 /* arrows on the crate */
 const pc=S.view==='crate'?null:f?spot(X+o.x,o.h,v):null;
 if(pc&&S.view!=='top'){const u=v.w<560?46:66,dir=(dx,dy)=>{const a=spot(X+o.x,o.h,v),b=spot(X+o.x+dx,o.h+dy,v);return a&&b?[b[0]-a[0],b[1]-a[1]]:[dx,-dy]},done=S.phase==='done'&&r.landed;
  if(S.on.force&&!done){const un=o.Fg||o.Fd||1,cap=v.h*.34;if(o.Fg>0)arrow(x,pc[0],pc[1],...dir(0,-1),u,C.terra,w('Weight','الوزن'),fN(o.Fg),v,put);if(o.Fd>.004*un){const big=u*o.Fd/un;arrow(x,pc[0],pc[1],...dir(o.Fx,o.Fy),Math.min(cap,Math.max(7,big)),C.teal,w('Drag','مقاومة الهواء'),fN(o.Fd),v,put)}}
  if(S.on.vel&&!done){const s=Math.min(u*1.5/Math.max(10,o.v,Math.abs(c.v0)),6);if(Math.abs(o.vx)>.05)arrow(x,pc[0],pc[1],...dir(Math.sign(o.vx),0),Math.max(8,Math.abs(o.vx)*s),C.green,'vₓ',fv(o.vx),v,put);if(Math.abs(o.vy)>.05)arrow(x,pc[0],pc[1],...dir(0,Math.sign(o.vy)),Math.max(8,Math.abs(o.vy)*s),C.rose,'vᵧ',fv(o.vy),v,put);if(o.v>.05&&Math.abs(o.vx)>.05&&Math.abs(o.vy)>.05)arrow(x,pc[0],pc[1],...dir(o.vx,o.vy),Math.max(10,o.v*s),C.ink,'v',fv(o.v),v,put)}}
 if(S.mode==='vacuum'&&f)S.runs.forEach((q,i)=>{const a=Phy.at(q.r,S.t),p=spot(X+a.x,a.h,v);if(p&&p[0]>0&&p[0]<v.w&&S.view==='side'&&(i||!S.on.force))say(x,q.name[L],p[0]+14,p[1]+(i?16:-12),C[q.col==='teal'?'ochre':q.col])});
 /* the corner: wind, and what is not to scale */
 const rx=v.w-16,wd=c.rho>0?c.w:null;let y=20*Z();const nl=21*Z();const ww=w('Wind ','الرياح ')+iso(wd==null?w('none (no air)','لا يوجد هواء'):Math.abs(wd)+' m/s');
 const tw=say(x,ww,rx,y,C.ink,{a:'right',s:13,p:1});if(wd){const d=Math.sign(wd),a=rx-tw-18-(d>0?34:0);arrowS(x,a+(d>0?0:0),y,d,34,C)}
 if(S.mode==='planets'){y+=nl;say(x,WORLDS[S.world].n[L]+' · '+iso('g = '+c.g+' m/s²'),rx,y,C.ink,{a:'right',s:13,p:1});y+=nl;say(x,iso('ρ = '+c.rho+' kg/m³'),rx,y,C.ink,{a:'right',s:13,p:1})}
 if(S.mode==='rescue'&&S.phase==='run'){y+=28*Z();say(x,w('Target ahead ','المسافة إلى الهدف ')+iso(num3(S.tx-S.planeX,0)+' m'),rx,y,C.terra,{a:'right',s:17,b:800,p:1})}
 if(far&&sizes().pk>1.5){y+=nl;say(x,w('Aircraft and crate are drawn bigger','الطائرة والصندوق أكبر من حجمهما الحقيقي'),rx,low&&v.h-low<36*Z()?y:v.h-16*Z(),C.ink,{a:'right',s:12,b:500,p:1})}}
function arrowS(x,a,b,d,n,C){const q=d>0?[a,a+n]:[a,a-n];x.lineCap='round';[[C.halo,7],[C.ink,2.5]].forEach(([c,l])=>{x.strokeStyle=c;x.lineWidth=l;x.beginPath();x.moveTo(q[0],b);x.lineTo(q[1],b);x.moveTo(q[1]-d*7,b-5);x.lineTo(q[1],b);x.lineTo(q[1]-d*7,b+5);x.stroke()})}

/* ---------- the flat picture, for a device without 3D ---------- */
const FLAT={earth:['#8FBFE0','#DCEAF2','#4F9DB8','#93AE84','#7E9486'],earthD:['#17233C','#43536D','#1D4458','#3F5A44','#37474C'],moon:['#05070C','#10141C','#6F7276','#97989A','#808186'],mars:['#C99A74','#EBCFAE','#A4572F','#C0693B','#9A5230'],venus:['#D2A045','#EBC981','#8D5B2C','#9B6633','#7C5029']};
function flat(x,v,T){solved();tok(T);const q=spec(),c=S.c,o=now(),k=S.mode==='planets'?S.world:'earth',P=FLAT[k==='earth'&&T.dark?'earthD':k],s=v.h/(2*tanF*S.dist*10),m=S.map={x:S.look[0]*10,h:S.look[1]*10,x0:v.w/2,y0:v.h/2,s},gy=m.y0+m.h*s,Y=h=>m.y0-(h-m.h)*s,Xp=a=>m.x0+(a-m.x)*s,f=S.phase==='drop'||S.phase==='done',z=sizes();
 const g=x.createLinearGradient(0,0,0,v.h);g.addColorStop(0,P[0]);g.addColorStop(1,P[1]);x.fillStyle=g;x.fillRect(0,0,v.w,v.h);
 const base=Math.min(gy,v.h+40)-Math.min(60,v.h*.12),far=(amp,hh,sp,col,yy)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,v.h);for(let a=0;a<=v.w;a+=8){const u=(a+m.x*sp)/hh;x.lineTo(a,yy-amp*(.55+.3*Math.sin(u)+.22*Math.sin(u*2.3+1)+.12*Math.sin(u*5.1)))}x.lineTo(v.w,v.h);x.fill()};
 far(v.h*.16,70,.05*s,P[4],base);x.fillStyle=P[2];x.fillRect(0,base,v.w,v.h);x.fillStyle=P[3];x.fillRect(0,Math.max(base,gy-10),v.w,v.h);
 if(k==='earth'){x.fillStyle=T.dark?'rgba(150,170,200,.25)':'rgba(255,255,255,.75)';for(let i=0;i<6;i++){const a=((i*.37*v.w*1.6-m.x*.1*s-S.clock*2)%(v.w*1.4)+v.w*1.4)%(v.w*1.4)-v.w*.2,b=v.h*(.1+.07*((i*5)%4));[[0,0,34],[28,-8,26],[-28,4,24],[52,4,18]].forEach(r=>{x.beginPath();x.ellipse(a+r[0],b+r[1],r[2],r[2]*.5,0,0,7);x.fill()})}}
 const px2=f?S.X0+c.v0*S.t:S.planeX;
 if(S.tx!=null){[[1,'#D9633C'],[.83,'#F7F3EA'],[.6,'#D9633C'],[.39,'#F7F3EA'],[.19,'#D9633C']].forEach(r=>{x.fillStyle=r[1];x.beginPath();x.ellipse(Xp(S.tx),gy,Math.max(2,rad()*s*r[0]),Math.max(1.5,Math.min(9,rad()*s*.16)*r[0]),0,0,7);x.fill()});
  const sx=Xp(S.tx-75),sh=Math.max(34,11*s);x.strokeStyle='#E8ECEE';x.lineWidth=3;x.beginPath();x.moveTo(sx,gy);x.lineTo(sx,gy-sh);x.stroke();const li=c.rho>0?Math.min(1,Math.abs(c.w)/8):0;x.save();x.translate(sx,gy-sh);x.scale(c.w<0?-1:1,1);x.rotate((1-li)*1.35);for(let i=0;i<5;i++){x.fillStyle=i%2?'#F7F3EA':'#D9633C';x.beginPath();x.moveTo(i*7,-6+i);x.lineTo(i*7+7,-5+i);x.lineTo(i*7+7,5-i);x.lineTo(i*7,6-i);x.fill()}x.restore()}
 /* the aircraft */
 x.save();x.translate(Xp(px2),Y(c.h0));const ps=s*z.pk;x.scale(ps,-ps);x.translate(7.4,2);x.fillStyle='#F5F4EF';x.strokeStyle='#5B6B73';x.lineWidth=.18;x.beginPath();x.moveTo(-11,1);x.lineTo(-4,-1.35);x.lineTo(7.5,-1.6);x.quadraticCurveTo(11,-1.2,11,-.1);x.quadraticCurveTo(9.5,1.5,7,1.66);x.lineTo(-4,1.66);x.lineTo(-11,1.9);x.closePath();x.fill();x.stroke();x.fillStyle='#D9633C';x.beginPath();x.moveTo(-11.2,1.6);x.lineTo(-12.3,6);x.lineTo(-10.4,6);x.lineTo(-7.6,1.66);x.closePath();x.fill();x.stroke();x.fillRect(-4.4,-1.4,1.2,3);x.fillStyle='#22323A';x.beginPath();x.moveTo(8.1,1.35);x.lineTo(9.9,.7);x.lineTo(8.3,.45);x.fill();for(let i=0;i<7;i++){x.beginPath();x.arc(5.6-i*1.25,.5,.24,0,7);x.fill()}x.fillStyle='#E3E6E6';x.beginPath();x.ellipse(1.6,1.75,2,.34,0,0,7);x.fill();x.stroke();x.beginPath();x.ellipse(3,1.4,2.2,.6,0,0,7);x.fill();x.stroke();x.fillStyle='rgba(60,80,90,.5)';x.beginPath();x.ellipse(5.1,1.4,.14,1.9*Math.abs(Math.cos(S.clock*(c.v0>0?19:1)))+.1,0,0,7);x.fill();x.restore();
 const body=(r,o,tint)=>{x.save();x.translate(Xp(S.X0+o.x+(f?0:S.planeX-S.X0)),Y(o.h)-.4*s*z.k);const bs=s*z.k;x.scale(bs,-bs);const a=o.vr>.02?Math.atan2(-o.ry,-o.rx)-Math.PI/2:0,u=r.c.canOpen?o.u:0;
  if(u>0&&c.D>0){x.save();x.rotate(a);const R=c.D/2,rr=R*Math.max(u,.05),H=Math.sqrt(Math.max(.42*R*R,1.72*R*R-rr*rr)),b=Math.sqrt(1.3225*c.D*c.D-rr*rr)+.5;x.strokeStyle='#4B5A61';x.lineWidth=.06;for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(0,.4);x.lineTo(rr*i/3,b);x.stroke()}for(let i=0;i<6;i++){x.fillStyle=i%2?'#F7F3EA':tint;x.beginPath();x.moveTo(0,b+H);x.quadraticCurveTo(rr*(i/3-1)*1.05,b+H*.9,rr*(i/3-1),b);x.lineTo(rr*((i+1)/3-1),b);x.quadraticCurveTo(rr*((i+1)/3-1)*1.05,b+H*.9,0,b+H);x.fill()}x.restore();x.rotate(a*Math.min(1,u*4))}else x.rotate(f&&o.h>0?-o.t*1.1:0);
  x.fillStyle='#C2955D';x.strokeStyle='#8D6334';x.lineWidth=.09;x.fillRect(-.4,-.4,.8,.8);x.strokeRect(-.4,-.4,.8,.8);x.fillStyle=tint;x.fillRect(-.06,-.4,.12,.8);x.restore()};
 if(S.mode==='vacuum'&&f)body(S.runs[1].r,Phy.at(S.runs[1].r,S.t),'#8A63C7');body(S.run,f?o:{x:0,h:c.h0,u:0,vr:0,t:0},'#D9633C');
 if(c.rho>0&&c.w){x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=1.5;const n=26,l=Math.min(40,6+Math.abs(c.w));for(let i=0;i<n;i++){const a=((i*97.3+c.w*S.wt*Math.min(s,8))%(v.w+80)+v.w+80)%(v.w+80)-40,b=(i*61.7)%Math.max(40,Math.min(v.h,gy)-20);x.beginPath();x.moveTo(a,b);x.lineTo(a+l,b);x.stroke()}}}

/* ---------- the graphs: one moment in all of them ---------- */
const GR=[
 {id:'h',n:W2('Altitude (m)','الارتفاع (m)'),s:[['h',W2('h','h'),'ochre',o=>o.h,fm]]},
 {id:'x',n:W2('Horizontal distance (m)','المسافة الأفقية (m)'),s:[['x',W2('x','x'),'ochre',o=>o.x,fm]]},
 {id:'v',n:W2('Velocity (m/s)','السرعة المتجهة (m/s)'),s:[['v',W2('speed','المقدار'),'ink',o=>o.v,fv],['vx','vₓ','green',o=>o.vx,fv],['vy','vᵧ','rose',o=>o.vy,fv]]},
 {id:'a',n:W2('Acceleration (m/s²)','التسارع (m/s²)'),s:[['a',W2('size','المقدار'),'ink',o=>o.a,v=>num3(v,1)+' m/s²'],['ax','aₓ','green',o=>o.ax,v=>num3(v,1)],['ay','aᵧ','rose',o=>o.ay,v=>num3(v,1)]]},
 {id:'F',n:W2('Drag force (N)','قوة مقاومة الهواء (N)'),s:[['F',W2('drag','المقاومة'),'teal',o=>o.Fd,fN],['W',W2('weight','الوزن'),'terra',o=>o.Fg,fN,[5,4]]]},
 {id:'E',n:W2('Energy (J)','الطاقة (J)'),s:[['E',W2('total','الكلية'),'ink',o=>o.E,fE],['K',W2('kinetic','الحركية'),'ochre',o=>o.KE,fE],['P',W2('potential','الوضع'),'teal',o=>o.PE,fE]]},
 {id:'p',n:W2('Path: altitude and distance (m)','المسار: الارتفاع والمسافة (m)'),path:true,s:[['p',W2('h','h'),'ochre',o=>o.h,fm]]}];
const scache=new WeakMap();
function samp(r){let p=scache.get(r);if(p)return p;const T=[];for(let i=0;i<=320;i++)T.push(r.end*i/320);if(r.tOpen!=null&&r.c.canOpen){const b=Math.min(r.end,(r.tFull||r.end)),a=r.tOpen;for(let i=0;i<=90;i++)T.push(a+(b-a)*(i/90)**1.6)}for(let i=0;i<30;i++)T.push(Math.min(r.end,i*.1));T.sort((a,b)=>a-b);p=T.map(t=>Phy.at(r,t));scache.set(r,p);return p}
function ticks(a,b,n){const st=nice((b-a)/n),o=[];for(let v=Math.ceil(a/st-1e-9)*st;v<=b+st*1e-6;v+=st)o.push(Math.abs(v)<st*1e-6?0:v);return o}
const short=v=>{const a=Math.abs(v);return a>=1e6?num3(v/1e6,a<1e7?1:0)+'M':a>=1e4?num3(v/1000,0)+'k':a>=1000?num3(v/1000,1)+'k':num3(v,a<1&&a>0?(a<.1?2:1):0)};
function plot(G,cv){const r=cv.getBoundingClientRect();if(r.width<20||r.height<20)return;const d=Math.min(2,window.devicePixelRatio||1),W=Math.round(r.width),H=Math.round(r.height);if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}
 const x=cv.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);if(!TK)tok({ink:C.ink,muted:C.muted,line:C.line,stage:C.stage,dark:isDark()});const run=solved(),hide=S.mode==='predict'&&S.phase!=='done',f=S.phase==='drop'||S.phase==='done',big=root.classList.contains('lg-present'),fz=big?18:11.5,l=big?66:44,b=big?30:20,t=8,R=10;
 let sets=S.runs.map((q,i)=>({p:samp(q.r),col:S.runs.length>1?q.col:null,main:!i,r:q.r}));if(S.on.cmp&&!hide&&S.runs.length===1)sets=S.tries.filter(q=>q.mode===S.mode&&(S.phase!=='done'||q!==S.tries[S.tries.length-1])).map(q=>({p:q.pts,old:true})).concat(sets);
 const ends=S.runs.map(q=>q.r.end),tm=S.mode==='planets'?Math.min(Math.max(...ends),ends[0]*2):Math.max(S.end,...sets.filter(q=>q.old).map(q=>Math.min(S.end*2,q.p[q.p.length-1].t)));
 let x0=0,x1=G.path?1:tm,y0=0,y1=1e-9,lim=null;sets.slice().sort((a,b)=>!!a.old-!!b.old).forEach(q=>{if(q.old&&!lim){const e=(y1-y0)*.8,f=(x1-x0)*.8;lim=[x0-f,x1+f,y0-e,y1+e]}const S0=q.old||S.runs.length>1?G.s.slice(0,1):G.s;q.p.forEach(o=>{if(G.path){const X=q.old?clamp(o.x,lim[0],lim[1]):o.x;x0=Math.min(x0,X);x1=Math.max(x1,X)}else if(o.t>tm)return;S0.forEach(s=>{let v=s[3](o);if(q.old)v=clamp(v,lim[2],lim[3]);if(v<y0)y0=v;if(v>y1)y1=v})})});
 if(hide){const c=S.c;if(G.path||G.id==='x'){const a=S.neg?-S.gmax:0,z=S.neg?S.gmax*.2:S.gmax;if(G.path){x0=a;x1=z}else{y0=a;y1=z}}if(!G.path)x1=S.phase==='drop'?Math.max(8,S.t*1.15):20}
 y1+=(y1-y0)*.06;const X=v=>l+(v-x0)/(x1-x0||1)*(W-l-R),Y=v=>H-b-(v-y0)/(y1-y0||1)*(H-b-t);
 x.font=`500 ${fz}px ${MF}`;x.lineWidth=1;x.textBaseline='middle';x.direction='ltr';
 ticks(y0,y1,Math.max(2,Math.min(5,(H-b)/36))).forEach(v=>{const y=Math.round(Y(v))+.5;x.strokeStyle=v===0?TK.muted:TK.line;x.beginPath();x.moveTo(l,y);x.lineTo(W-R,y);x.stroke();x.fillStyle=TK.muted;x.textAlign='right';x.fillText(short(v),l-5,y)});
 const un=G.path?'m':'s';x.textBaseline='alphabetic';ticks(x0,x1,Math.max(2,Math.min(7,W/80))).forEach((v,i,A)=>{const a=X(v);x.fillStyle=TK.muted;x.textAlign=a>W-R-14?'right':'center';x.fillText(short(v)+(i===A.length-1?' '+un:''),Math.min(a,W-2),H-5)});
 const draw=(p,g,lim,col,lw,dash)=>{x.strokeStyle=col;x.lineWidth=lw;x.setLineDash(dash||[]);x.lineJoin='round';x.save();x.beginPath();x.rect(l,t-3,W-l-R+3,H-b-t+6);x.clip();x.beginPath();let on=false;for(const o of p){if(o.t>lim||(!G.path&&o.t>x1))break;const a=X(G.path?o.x:o.t),y=Y(g(o));on?x.lineTo(a,y):x.moveTo(a,y);on=true}x.stroke();x.restore();x.setLineDash([])};
 sets.filter(q=>q.old).forEach((q,i)=>draw(q.p,G.s[0][3],1e9,TK.muted,1.4,[[2,4],[6,4],[9,3,2,3]][i%3]));
 const many=S.runs.length>1;if(S.on.path&&!hide&&S.mode!=='rescue')sets.filter(q=>!q.old).forEach(q=>{x.globalAlpha=.5;draw(samp(q.main&&S.pred||q.r),G.s[0][3],1e9,many?TK[q.col]:TK[G.s[0][2]],1.5,[4,4]);x.globalAlpha=1});if(f)sets.filter(q=>!q.old).reverse().forEach(q=>{const S0=many?G.s.slice(0,1):G.s;S0.slice().reverse().forEach(s=>draw(q.p.concat(S.t<q.r.end?[]:[]),s[3],S.reached,TK[many?q.col:s[2]],q.main?2.4:2,s[5]))});
 const th=S.hover!=null?S.hover:f?S.t:null;if(th!=null&&f){const o=Phy.at(run,th);if(!G.path){const a=X(Math.min(th,x1));x.strokeStyle=TK.ink;x.lineWidth=1;x.globalAlpha=.55;x.beginPath();x.moveTo(a,t);x.lineTo(a,H-b);x.stroke();x.globalAlpha=1}
  (many?S.runs:[S.runs[0]]).forEach((q,i)=>(many?G.s.slice(0,1):G.s).forEach(s=>{const u=Phy.at(q.r,th),a=X(G.path?u.x:Math.min(th,q.r.end)),y=Y(s[3](u));if(a>W-R+2)return;x.beginPath();x.arc(a,y,4,0,7);x.fillStyle=TK[many?q.col:s[2]];x.fill();x.strokeStyle=TK.stage;x.lineWidth=1.5;x.stroke()}))}
 cv.__map={l,R,W,x0,x1,X,Y,G}}
function gTime(cv,e){const m=cv.__map;if(!m||!(S.phase==='drop'||S.phase==='done'))return null;const r=cv.getBoundingClientRect(),a=e.clientX-r.left,b=e.clientY-r.top;if(!m.G.path)return clamp(m.x0+(a-m.l)/(m.W-m.l-m.R)*(m.x1-m.x0),0,S.reached);let bd=1e9,t=0;for(const o of samp(S.run)){if(o.t>S.reached)break;const d=Math.hypot(m.X(o.x)-a,m.Y(o.h)-b);if(d<bd){bd=d;t=o.t}}return t}

/* ---------- the page around the scene ---------- */
const ui_={};
const ICN={pause:'M8 5v14M16 5v14',play:'M8 5l11 7-11 7z',back:'M15 6l-7 6 7 6M19 6v12',fwd:'M9 6l7 6-7 6M5 6v12',end:'M5 6l7 6-7 6zM13 6l7 6-7 6z'},svg=(d,fill)=>`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="${d}" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const VIEWS=[['follow',W2('Follow','متابعة')],['side',W2('Side','من الجانب')],['top',W2('Overhead','من الأعلى')],['crate',W2('From the crate','من الصندوق')]];
function buildPage(host){
 const play=host.querySelector('.play'),sc=play.querySelector('.scene'),bar=play.querySelector('.transport');
 const B=(id,c,h)=>{const b=el('button','btn '+(c||''),h||'');b.type='button';ui_[id]=b;return b};
 B('main','primary');B('pause','air-ic');B('back','air-ic',svg(ICN.back));B('fwd','air-ic',svg(ICN.fwd));B('end','air-ic',svg(ICN.end,1));
 const tl=el('label','air-time','<input type="range" data-nb="off" min="0" max="1000" step="1" value="0"><output></output>');ui_.scrub=tl.querySelector('input');ui_.time=tl.querySelector('output');
 const sp=el('select','air-rate');ui_.rate=sp;[.1,.25,.5,1,2,4,16].forEach(v=>{const o=el('option');o.value=v;sp.append(o)});
 const seg=el('div','seg air-views');seg.setAttribute('role','group');VIEWS.forEach(([k])=>{const b=el('button');b.type='button';b.dataset.v=k;b.onclick=()=>{S.view=k;swing();ui()};seg.append(b)});ui_.views=seg;
 B('graphs','air-gbtn');bar.prepend(ui_.main,ui_.pause,ui_.back,ui_.fwd,tl,ui_.end,sp);bar.insertBefore(seg,bar.querySelector('.seg:not(.air-views)'));bar.insertBefore(ui_.graphs,seg);
 ui_.main.onclick=main;ui_.pause.onclick=()=>{if(S.phase==='done'){S.t=0;S.phase='drop';KIT.play(true)}else KIT.play(!KIT.playing);ui()};ui_.back.onclick=()=>frame(-1);ui_.fwd.onclick=()=>frame(1);ui_.end.onclick=toEnd;ui_.scrub.oninput=()=>seek(ui_.scrub.value/1000*S.reached);sp.onchange=()=>{S.rate=+sp.value};ui_.graphs.onclick=()=>{S.graphs=!S.graphs;layout()};
 const g=ui_.gbox=el('aside','air-graphs','<div class="air-gh"><h2></h2><button type="button" class="btn air-big"></button></div><div class="air-gl"></div>');ui_.gbig=g.querySelector('.air-big');ui_.gbig.onclick=()=>{S.big=!S.big;layout()};
 GR.forEach(G=>{const f=el('figure','air-g','<figcaption><b></b><span></span></figcaption><canvas role="img"></canvas>'),c=f.querySelector('canvas');G.el=f;G.cv=c;G.cap=f.querySelector('b');G.val=f.querySelector('span');g.lastChild.append(f);let dn=false;
  c.addEventListener('pointerdown',e=>{const t=gTime(c,e);if(t!=null){dn=true;c.setPointerCapture(e.pointerId);seek(t);S.hover=null;graphs()}});c.addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&!dn)return;const t=gTime(c,e);if(t==null)return;if(dn){seek(t);graphs()}else{S.hover=t;graphs()}});['pointerup','pointercancel'].forEach(k=>c.addEventListener(k,()=>dn=false));c.addEventListener('pointerleave',()=>{S.hover=null;graphs()})});
 g.lastChild.addEventListener('scroll',()=>requestAnimationFrame(graphs),{passive:true});sc.after(g);const kp=bar.querySelector('.sk-fs-play')||ui_.sk;if(kp)[kp,kp.nextElementSibling].forEach(b=>b.classList.add('air-off'));
 ui_.eq=el('div','air-eq');ui_.eq.hidden=true;ui_.card=el('div','air-card');ui_.card.hidden=true;ui_.card.setAttribute('role','status');sc.append(ui_.eq,ui_.card);['pointerdown','pointerup','wheel','click'].forEach(k=>[ui_.eq,ui_.card].forEach(q=>q.addEventListener(k,e=>e.stopPropagation(),{passive:true})));
 let dn=null;sc.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY]},true);sc.addEventListener('pointerup',e=>{if(!dn||e.target.tagName!=='CANVAS'||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6)return;if(S.mode==='rescue'&&(S.phase==='run'||S.phase==='ready'||S.phase==='drop'&&hand()&&S.openAt==null)){main();return}if(S.mode!=='predict'||S.phase!=='ready')return;const b=sc.getBoundingClientRect(),v={w:b.width,h:b.height},a=spot(0,0,v),c=spot(100,0,v);if(!a||!c)return;const X=c[0]-a[0],Y=c[1]-a[1],g=((e.clientX-b.left-a[0])*X+(e.clientY-b.top-a[1])*Y)/(X*X+Y*Y)*100;S.guess=clamp(Math.round(g/5)*5,S.neg?-S.gmax:0,S.neg?0:S.gmax);ui(true)});
 new ResizeObserver(()=>requestAnimationFrame(graphs)).observe(g);
 addEventListener('labpresent',()=>setTimeout(graphs,60));
 document.addEventListener('keydown',e=>{if(tab!=='air'||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||/^(INPUT|SELECT|TEXTAREA|BUTTON|A|SUMMARY)$/.test((e.target.tagName||''))||document.querySelector('.lg-home,.lg-panel,dialog[open]'))return;if(e.key===' '){e.preventDefault();main()}else if(e.key==='p'||e.key==='P')ui_.pause.click();else if(e.key===',')frame(-1);else if(e.key==='.')frame(1)});
}
function layout(){const h=document.getElementById('p-air'),on=S.graphs&&screenId()!=='intro';h.classList.toggle('air-on',on);h.classList.toggle('air-max',on&&S.big);ui_.gbox.hidden=!on;dispatchEvent(new Event('resize'));ui(true)}
const screenId=()=>root.getAttribute('data-screen')||'intro';
function graphs(){if(!ui_.gbox||ui_.gbox.hidden)return;const f=S.phase==='drop'||S.phase==='done',r=solved(),o=f?Phy.at(r,S.hover!=null?S.hover:S.t):null,many=S.runs.length>1,B=ui_.gbox.getBoundingClientRect();GR.forEach(G=>{put(G.cap,L==='ar'?G.n.ar.replace(/\(.*\)/,m=>'\u2066'+m+'\u2069'):G.n.en);putH(G.val,!many?G.s.map(s=>`<i data-c="${s[2]}">${typeof s[1]==='string'?s[1]:s[1][L]} <bdi dir="ltr">${o?s[4](s[3](o)):''}</bdi></i>`).join(''):S.runs.map(q=>`<i data-c="${q.col}">${q.name[L]} <bdi dir="ltr">${o?G.s[0][4](G.s[0][3](Phy.at(q.r,S.hover!=null?S.hover:S.t))):''}</bdi></i>`).join(''));const b=G.el.getBoundingClientRect();if(b.bottom>Math.max(0,B.top)&&b.top<Math.min(innerHeight,B.bottom))plot(G,G.cv)})}

/* live equations: the formula, then the same formula with the numbers of this moment */
function equations(){const e=ui_.eq,home=ui_.gbox.hidden?ui_.gbox.previousElementSibling:ui_.gbox.lastChild;if(e.parentNode!==home)home.prepend(e);e.classList.toggle('in',!ui_.gbox.hidden);e.hidden=!S.on.eq||S.phase==='fly';if(e.hidden)return;const c=S.c,o=now(),op=o.u>0&&c.D>0,R=(n,f,v)=>`<div><b>${n}</b><p>${f}</p><p>${v}</p></div>`,n=num3,CA=c.Cd*o.A+1.05*.64;
 let h=R(w('Weight','الوزن'),'F<sub>g</sub> = mg',`${c.m} × ${n(c.g,2).replace(/0$/,'')} = <em>${fN(o.Fg)}</em>`);
 h+=R(w('Open area','المساحة المفتوحة'),'A = πr² × '+w('part that is open','الجزء المفتوح'),`π × ${n(c.D/2,2)}² × ${n(o.u*o.u,2)} = <em>${n(o.A,1)} m²</em>`);
 h+=R(w('Parachute drag','مقاومة المظلة'),'F<sub>d</sub> = ½ρC<sub>d</sub>Av²',`½ × ${c.rho} × ${c.Cd} × ${n(o.A,1)} × ${n(o.vr,1)}² = <em>${fN(o.Fch)}</em>`);
 h+=R(w('Drag of the crate itself','مقاومة الصندوق نفسه'),'F = ½ρC<sub>c</sub>A<sub>c</sub>v²',`½ × ${c.rho} × 1.05 × 0.64 × ${n(o.vr,1)}² = <em>${fN(o.Fbox)}</em>`);
 h+=R(w('Terminal velocity','السرعة الحدية'),'v<sub>t</sub> = √(2mg ÷ ρCA)',c.g===0?w('no gravity: no fall','لا جاذبية: لا سقوط'):c.rho*CA>0?`√(2 × ${n(o.Fg,0)} ÷ (${c.rho} × ${n(CA,1)})) = <em>${fv(Phy.terminal(c.m,c.g,.5*c.rho*CA))}</em>`:w('no air: none','لا هواء: لا توجد'));
 h+=`<small>${w('v is the speed through the air. CA adds the parachute and the crate.','v هي السرعة بالنسبة إلى الهواء. CA مجموع المظلة والصندوق.')}</small>`;putH(e,h)}

/* numbers beside the controls */
function read(){const c=S.c||cfg(),f=S.phase==='drop'||S.phase==='done',o=f?Phy.at(solved(),S.t):now(),V=v=>f?v:'–',out=[[w('Time','الزمن'),f?fs(S.t):'0 s'],[w('Altitude','الارتفاع'),fm(o.h)],[w('Distance','المسافة'),V(fm(o.x))]];
 if(game())out.push([w('Falling speed','سرعة السقوط'),V(fv(Math.abs(o.vy)))]);else out.push([w('Speed','مقدار السرعة'),f?fv(o.v):fv(c.v0)],[w('Drag','مقاومة الهواء'),V(fN(o.Fd))],[w('Acceleration','التسارع'),V(num3(o.a,1)+' m/s²')]);return out}

/* the small card on the scene: what happened, or what a part is */
const NOTE={plane:[W2('Rescue aircraft','طائرة الإنقاذ'),W2('It keeps the same speed and height. At the release, the crate has the same velocity as the aircraft.','تحافظ على سرعتها وارتفاعها. لحظة الإسقاط تكون للصندوق السرعة المتجهة نفسها التي للطائرة.')],
 crate:[W2('Supply crate','صندوق المساعدات'),W2('A cube with a side of 0.80 m. It has its own small drag, with C = 1.05.','مكعب طول ضلعه \u20660.80 m\u2069. له مقاومة هواء صغيرة خاصة به، ومعاملها \u2066C = 1.05\u2069.')],
 chute:[W2('Parachute','المظلة'),W2('It fills little by little, while it moves through about 8 diameters of air. Its area makes a large drag.','تمتلئ تدريجيًا أثناء مرورها في الهواء مسافة تساوي نحو 8 أمثال قطرها. مساحتها الكبيرة تولّد قوة مقاومة كبيرة.')],
 target:[W2('Landing target','هدف الهبوط'),W2('The big circle has a radius of 50 m.','نصف قطر الدائرة الكبيرة \u206650 m\u2069.')],
 sock:[W2('Windsock','كُمّ الرياح'),W2('It points the way the wind blows. In strong wind it stands straight out.','يشير إلى الجهة التي تهب نحوها الرياح. في الرياح القوية يصبح أفقيًا.')]};
function card(id){if(S.mode==='rescue'&&S.phase!=='done'||S.mode==='predict'&&S.phase==='ready')return;if(!id||!NOTE[id]){S.part=null}else S.part=id;cardUI(true)}
function cardUI(force){const e=ui_.card;if(!e)return;let h='';const r=S.res,c=S.c;
 if(S.part){const q=NOTE[S.part];h=`<b>${q[0][L]}</b><p>${q[1][L]}</p>`}
 else if(S.note){h=`<b>${S.note}</b>`}
 else if(S.phase==='ready'&&game()&&!S.shut){h=S.mode==='rescue'?`<b>${w('Land the crate on the target','أنزل الصندوق على الهدف')}</b><p>${hand()?w('Press the button, or tap the picture: start, drop, then open the parachute.','اضغط على الزر أو على الصورة: ابدأ، ثم أسقط الصندوق، ثم افتح المظلة.'):w('Start, then drop it at the right moment: press the button or tap the picture. The crate keeps moving forward.','ابدأ، ثم أسقطه في اللحظة المناسبة: اضغط على الزر أو على الصورة. يستمر الصندوق في الحركة إلى الأمام.')}</p>`:`<b>${w('Where will it land?','أين سيهبط؟')}</b><p>${w('Tap the ground to move your flag. Then drop the crate.','اضغط على الأرض لتحريك رايتك، ثم أسقط الصندوق.')}</p>`}
 else if(S.phase==='done'&&r&&!S.shut){const st=n=>`<span class="air-stars" role="img" aria-label="${n} / 3">${[0,1,2].map(i=>`<svg viewBox="0 0 24 24" class="${i<n?'on':''}"><path d="M12 2l3 6.6 7 .8-5.2 4.8 1.5 7L12 17.6 5.700 21.200l1.500-7L2 9.400l7-.8z"/></svg>`).join('')}</span>`,R=S.run;
  if(!R.landed)h=`<b>${w('It never lands','لن يهبط أبدًا')}</b><p>${w('There is no gravity, so nothing pulls the crate down.','لا توجد جاذبية، فلا شيء يسحب الصندوق إلى الأسفل.')}</p>`;
  else if(S.mode==='predict'){const H=LEVELS[S.lvl].how(c,R);h=`<b>${w('It landed at ','هبط عند ')}<bdi dir="ltr">${num3(R.x,0)} m</bdi></b>${st(r.stars)}<p>${w('Your prediction was ','كان توقعك بعيدًا بمقدار ')}<bdi dir="ltr">${num3(r.err,0)} m</bdi>${w(' away.','.')}</p><details><summary>${w('How to work it out','طريقة الحساب')}</summary>${H.map((t,i)=>i%2?`<p class="air-f" dir="ltr">${t}</p>`:`<p>${t}</p>`).join('')}</details>`}
  else{const m=r.miss,a=Math.abs(m),soft=r.ok?w('A soft landing','هبوط آمن'):w('Too fast: the crate breaks','سرعة كبيرة: ينكسر الصندوق');
   h=`<b>${soft} · <bdi dir="ltr">${num3(Math.abs(R.vy),1)} m/s</bdi></b>${S.mode==='rescue'?st(r.stars):''}<p>${S.mode==='planets'||S.mode==='vacuum'?w('Distance ','المسافة ')+`<bdi dir="ltr">${num3(R.x,0)} m</bdi> · `+w('time ','الزمن ')+`<bdi dir="ltr">${fs(R.end)}</bdi>`:`<bdi dir="ltr">${num3(a,0)} m</bdi> `+(a<.5?w('from the centre of the target','عن مركز الهدف'):m<0?w('before the centre of the target','قبل مركز الهدف'):w('past the centre of the target','بعد مركز الهدف'))}</p>`}}
 if(e.__t!==h){putH(e,h);e.dir=L==='ar'?'rtl':'ltr';if(h){const x=el('button','air-x','✕');x.type='button';x.setAttribute('aria-label',w('Close','إغلاق'));x.onclick=()=>{S.part=null;S.note=null;S.shut=true;cardUI()};e.prepend(x)}}e.hidden=!h}

/* ---------- the panel (stage-tags.js turns it into tags) ---------- */
const PB={};
const ASK=[
 {q:W2('Make the crate two times heavier. Does it fall two times faster?','اجعل كتلة الصندوق ضعفين. هل يسقط بسرعة تساوي ضعفين؟'),set:{m:200},a:W2('No. The steady speed goes from 6.2 to 8.7 m/s. In v_t = √(2mg ÷ ρCA) the mass is under the root, so two times the mass gives √2 = 1.4 times the speed.','لا. تزداد السرعة الثابتة من \u20666.2\u2069 إلى \u20668.7 m/s\u2069. في العلاقة \u2066v_t = √(2mg ÷ ρCA)\u2069 توجد الكتلة تحت الجذر، لذلك تعطي الكتلة المضاعفة سرعة أكبر بمقدار \u2066√2 = 1.4\u2069 مرة.')},
 {q:W2('Make the parachute two times wider. What happens to the steady speed?','اجعل قطر المظلة ضعفين. ماذا يحدث للسرعة الثابتة؟'),set:{D:12},a:W2('The area is 4 times bigger, so the steady speed is half: 3.1 m/s and not 6.2 m/s.','تصبح المساحة أكبر 4 مرات، فتصبح السرعة الثابتة النصف: \u20663.1 m/s\u2069 بدلًا من \u20666.2 m/s\u2069.')},
 {q:W2('When is the drag largest? Is it larger than the weight?','متى تكون مقاومة الهواء أكبر ما يمكن؟ وهل تكون أكبر من الوزن؟'),set:{w:0},a:W2('While the parachute opens. With no wind it is 4768 N at 2.5 s, almost 5 times the weight. The crate slows down because the drag is larger than the weight.','أثناء فتح المظلة. بلا رياح تبلغ \u20664768 N\u2069 عند \u20662.5 s\u2069، أي نحو 5 أمثال الوزن. يتباطأ الصندوق لأن المقاومة أكبر من الوزن.')},
 {q:W2('Open the parachute later. How late can you wait and still land softly?','افتح المظلة متأخرًا. إلى أي حد يمكنك الانتظار مع هبوط آمن؟'),set:{delay:6},a:W2('From 200 m, 6 s is still safe (6.2 m/s). With 7 s the parachute has no time to fill, and the crate hits the ground at 14 m/s.','من ارتفاع \u2066200 m\u2069 ما زالت \u20666 s\u2069 آمنة (\u20666.2 m/s\u2069). مع \u20667 s\u2069 لا يكفي الوقت لتمتلئ المظلة، فيصطدم الصندوق بالأرض بسرعة \u206614 m/s\u2069.')},
 {q:W2('Change the wind from 0 to 10 m/s. Does the crate need more time to land?','غيّر الرياح من 0 إلى 10 m/s. هل يحتاج الصندوق إلى زمن أطول ليهبط؟'),set:{w:10},a:W2('Almost no change: 29.9 s and 29.6 s. But it lands 280 m farther, because it moves with the wind for the whole fall.','لا يتغير الزمن تقريبًا: \u206629.9 s\u2069 و\u206629.6 s\u2069. لكنه يهبط أبعد بمقدار \u2066280 m\u2069 لأنه يتحرك مع الرياح طوال السقوط.')},
 {q:W2('Take all the air away. Does the parachute help? Does the mass matter?','أزل الهواء كله. هل تفيد المظلة؟ وهل تؤثر الكتلة؟'),set:{rho:0},a:W2('No and no. Without air there is no drag, so the parachute does not open. Every mass falls for 6.4 s from 200 m: t = √(2h ÷ g).','لا، ولا. من دون هواء لا توجد مقاومة، فلا تنفتح المظلة. كل كتلة تسقط خلال \u20666.4 s\u2069 من ارتفاع \u2066200 m\u2069: \u2066t = √(2h ÷ g)\u2069.')},
 {q:W2('Turn gravity off. What is the path of the crate?','ألغِ الجاذبية. ما مسار الصندوق؟'),set:{g:0,w:0},a:W2('A straight, level line. Nothing pulls it down. The drag only makes it slower and slower.','خط مستقيم أفقي. لا شيء يسحبه إلى الأسفل، والمقاومة تجعله أبطأ فأبطأ فقط.')},
 {q:W2('Look at the energy graph. The potential energy goes down. Where does the energy go?','انظر إلى رسم الطاقة. تقل طاقة الوضع. أين تذهب الطاقة؟'),set:{},a:W2('The drag does work on the air. Most of the energy warms and stirs the air. Only a small part is kinetic energy at the landing.','تبذل المقاومة شغلًا على الهواء. يتحول معظم الطاقة إلى تسخين الهواء وتحريكه، ولا يبقى عند الهبوط إلا جزء صغير على شكل طاقة حركية.')}];
function group(name,id){const g=el('section','group');g.append(el('h2',null,name));if(id)PB[id]=g;return g}
function pbtn(t,fn,pressed){const b=el('button','btn');b.type='button';b.textContent=t;if(pressed!=null)b.setAttribute('aria-pressed',String(pressed));b.onclick=()=>fn(b);return b}
function panel(p,l){if(L!==l){L=l;try{localStorage.setItem('site-lang',l)}catch(e){}TK=null}
 const F={};p.querySelectorAll('.field').forEach(f=>{F[f.querySelector('input').id.replace('sk-air-','')]=f});const ctl=[...p.querySelectorAll('.group')].find(g=>g.contains(F.v0)),nowG=p.querySelector('dl.readouts').closest('.group');
 const at=g=>p.insertBefore(g,nowG),add=(g,...e)=>{g.append(...e);return g};
 /* missions, prediction, worlds */
 const M=at(group(w('Mission','المهمة'),'mis')),ms=el('div','field','<div class="field-head"><label for="airMis"></label></div><select id="airMis"></select>');ms.querySelector('label').textContent=w('Mission','المهمة');MISSIONS.forEach((q,i)=>{const o=el('option');o.value=i;o.textContent=q.n[L];o.selected=i===S.mis;ms.lastChild.append(o)});ms.lastChild.onchange=e=>{S.mis=+e.target.value;S.note=null;newMission();ready()};M.append(ms);
 const V=at(group(w('Level','المستوى'),'lvl')),vs=el('div','field','<div class="field-head"><label for="airLvl"></label></div><select id="airLvl"></select>');vs.querySelector('label').textContent=w('Level','المستوى');LEVELS.forEach((q,i)=>{const o=el('option');o.value=i;o.textContent=q.n[L];o.selected=i===S.lvl;vs.lastChild.append(o)});vs.lastChild.onchange=e=>{S.lvl=+e.target.value;newMission();ready();panelUI()};V.append(vs);
 const Q=at(group(w('Your prediction','توقعك'),'gue')),qs=el('div','field','<div class="field-head"><label for="airGue"></label><output></output></div><input id="airGue" type="range" step="5">');qs.querySelector('label').textContent=w('Landing distance','مسافة الهبوط');PB.gIn=qs.querySelector('input');PB.gOut=qs.querySelector('output');PB.gIn.oninput=()=>{S.guess=+PB.gIn.value;ui()};Q.append(qs);
 const CO=at(group(w('Conditions','الظروف'),'con'));PB.conDl=el('dl','readouts');CO.append(PB.conDl);
 const AI=at(group(w('Help','مساعدة'),'aid'));AI.append(pbtn(w('Show where it lands','أظهر مكان الهبوط'),b=>{S.aid=!S.aid;b.setAttribute('aria-pressed',S.aid);ui(true)},S.aid));
 const WO=at(group(w('World','الكوكب'),'wor')),wf=el('div','field','<div class="field-head"><label for="airWor"></label></div><select id="airWor"></select>');wf.querySelector('label').textContent=w('World','العالم');Object.keys(WORLDS).forEach(k=>{const o=el('option');o.value=k;o.textContent=WORLDS[k].n[L];o.selected=k===S.world;wf.lastChild.append(o)});wf.lastChild.onchange=e=>{S.world=e.target.value;ready()};WO.append(wf);
 const TA=at(group(w('Compare the worlds','قارن بين العوالم'),'tab'));PB.tabE=el('div','air-tab');TA.append(PB.tabE,el('p','note',w('Gravity and air density: NASA fact sheets, at the surface. An aircraft cannot fly on the Moon: this is an imagined drop.','الجاذبية وكثافة الهواء: من بيانات ناسا عند السطح. لا يمكن لطائرة أن تطير على القمر، فهذا إسقاط متخيَّل.')));
 /* sliders */
 add(at(group(w('Flight','الطيران'),'fli')),F.v0,F.h0,F.m);add(at(group(w('Parachute','المظلة'),'par')),F.D,F.Cd,F.delay);
 const O=PB.par,sg=el('div','seg');sg.setAttribute('role','group');[[false,W2('Opens by itself','تُفتح تلقائيًا')],[true,W2('I open it','أفتحها بنفسي')]].forEach(([v,t])=>{const b=pbtn(t[L],()=>{S.hand=v;[...sg.children].forEach((q,i)=>q.setAttribute('aria-pressed',String(!!i===v)));ready();panelUI()},S.hand===v);b.className='';sg.append(b)});O.append(sg);
 add(at(group(w('Air and gravity','الهواء والجاذبية'),'wld')),F.w,F.rho,F.g);PB.F=F;ctl.remove();
 /* what to show */
 const SH=at(group(w('Show','أظهر'),'sho')),box=el('div','air-chips');[['force',W2('Force arrows','أسهم القوى')],['vel',W2('Velocity arrows','أسهم السرعة')],['eq',W2('Equations','المعادلات')],['path',W2('Predicted path','المسار المتوقع')],['noair',W2('Path without air','المسار بلا هواء')],['cmp',W2('Earlier attempts','المحاولات السابقة')]].forEach(([k,t])=>{const b=pbtn(t[L],b=>{S.on[k]=!S.on[k];b.setAttribute('aria-pressed',S.on[k]);ui(true)},S.on[k]);b.dataset.k=k;box.append(b)});SH.append(box);PB.chips=box;
 const AT=at(group(w('Attempts','المحاولات'),'att'));PB.attE=el('div','air-tab');const row=el('div','air-chips');PB.csv=pbtn(w('Download all the data (CSV)','نزّل كل بيانات التجربة (CSV)'),csv);PB.clr=pbtn(w('Clear attempts','امسح المحاولات'),()=>{S.tries=S.phase==='done'?S.tries.slice(-1):[];ui(true)});row.append(PB.csv,PB.clr);AT.append(PB.attE,row);
 const IN=at(group(w('Investigate','استقصِ'),'inv'));ASK.forEach((q,i)=>{const d=el('details','air-ask');d.append(el('summary',null,`${i+1}. ${q.q[L]}`));const r=el('div','air-chips'),a=el('p','note');a.hidden=true;a.textContent=q.a[L];r.append(pbtn(w('Set it up','جهّز التجربة'),()=>{setP({...START,w:5,...q.set});ready()}),pbtn(w('Show the answer','أظهر الإجابة'),()=>{a.hidden=!a.hidden}));d.append(r,a);IN.append(d)});
 panelUI();chrome();ui(true)}
function setP(v){Object.entries(v).forEach(([k,x])=>{const i=document.getElementById('sk-air-'+k);if(i){i.value=x;i.dispatchEvent(new Event('input',{bubbles:true}))}})}
function panelUI(){if(!PB.fli)return;const m=S.mode,sim=screenId()==='intro',show=(k,v)=>{if(PB[k].hidden===v)PB[k].hidden=!v};const own=!game();
 show('mis',m==='rescue');show('lvl',m==='predict');show('gue',m==='predict');show('con',!own);show('aid',m==='rescue');show('wor',m==='planets');show('tab',m==='planets');show('fli',own);show('par',own&&!sim);show('wld',own);show('sho',!sim);show('att',!sim);show('inv',m==='free'&&!sim);
 if(PB.F){const h=(k,v)=>{if(PB.F[k].hidden!==v)PB.F[k].hidden=v};h('g',m==='planets'||sim);h('rho',m==='planets'||sim);h('m',sim);h('delay',S.hand)}
 const c=PB.chips;if(c){const b=k=>c.querySelector(`[data-k="${k}"]`);b('path').hidden=game();b('noair').hidden=m!=='free';b('cmp').hidden=m!=='free'}
 if(m==='predict'){const a=S.neg?-S.gmax:0,z=S.neg?0:S.gmax;if(+PB.gIn.min!==a)PB.gIn.min=a;if(+PB.gIn.max!==z)PB.gIn.max=z;if(+PB.gIn.value!==S.guess)PB.gIn.value=S.guess;PB.gIn.disabled=S.phase!=='ready';put(PB.gOut,num3(S.guess,0)+' m')}
 if(game()&&S.M){const q=S.M,r=[[w('Aircraft','الطائرة'),q.v0+' m/s'],[w('Drop height','ارتفاع الإسقاط'),q.h0+' m'],[w('Wind','الرياح'),q.rho===0?w('no air','لا هواء'):mns(q.w)+' m/s'],[w('Crate','الصندوق'),q.m+' kg']];if(q.rho!==0)r.push([w('Parachute','المظلة'),q.D+' m'],[w('Opens after','تُفتح بعد'),q.hand?w('you decide','أنت تقرر'):q.delay+' s']);putH(PB.conDl,r.map(a=>`<div><dt>${a[0]}</dt><dd dir="auto">${a[1]}</dd></div>`).join(''))}
 if(m==='planets'&&S.runs){const H=[w('World','العالم'),'g','ρ','v<sub>t</sub>',w('Time','الزمن'),w('Distance','المسافة'),w('Landing','الهبوط')];putH(PB.tabE,`<table><tr>${H.map(t=>`<th>${t}</th>`).join('')}</tr>${Object.keys(WORLDS).map(k=>{const q=S.runs.find(r=>r.key===k),r=q&&q.r;return r?`<tr${k===S.world?' class="on"':''}><th>${WORLDS[k].n[L]}</th>`+[WORLDS[k].g,WORLDS[k].rho,isFinite(r.vt)?num3(r.vt,1)+' m/s':'–',num3(r.end,1)+' s',num3(r.x,0)+' m',num3(Math.abs(r.vy),1)+' m/s'].map(v=>`<td dir="ltr">${v}</td>`).join('')+'</tr>':''}).join('')}</table>`)}
 if(PB.attE){const T=S.tries;putH(PB.attE,T.length?`<table><tr>${['',w('Settings','الإعدادات'),w('Time','الزمن'),w('Distance','المسافة'),w('Landing','الهبوط')].map(t=>`<th>${t}</th>`).join('')}</tr>${T.map(t=>`<tr><th>${t.n}</th><td dir="ltr">${t.c.v0} m/s · ${t.c.h0} m · ${t.c.m} kg · ${t.c.D} m · ${mns(t.c.w)} m/s</td><td dir="ltr">${t.landed?fs(t.end):'–'}</td><td dir="ltr">${num3(t.x,0)} m</td><td dir="ltr">${t.landed?num3(Math.abs(t.vy),1)+' m/s':'–'}</td></tr>`).join('')}</table>`:`<p class="note">${w('Drop a crate. Each landing is kept here, and its curve stays in the graphs as a thin grey line.','أسقط صندوقًا. تُحفظ كل محاولة هنا، ويبقى منحناها في الرسوم خطًا رماديًا رفيعًا.')}</p>`);PB.csv.disabled=S.phase!=='done'&&S.phase!=='drop'||S.mode==='predict'&&S.phase!=='done';PB.clr.disabled=!T.length}}

/* everything that changes with the moment: about 12 times a second, and at once after a press */
let gTick=0;
function ui(full){if(!ui_.main||!KIT)return;solved();const p=S.phase,f=p==='drop'||p==='done';if(p==='run'||f&&p!=='done')S.shut=false;if(p==='run'||f)S.note=null;
 const wait=p==='drop'&&hand()&&S.openAt==null&&S.run.c.canOpen;
 put(ui_.main,p==='fly'?w('Skip','تخطَّ'):p==='ready'?S.mode==='rescue'?w('Start the flight','ابدأ الطيران'):w('Drop the crate','أسقط الصندوق'):p==='run'?w('Drop now','أسقط الآن'):wait?w('Open parachute','افتح المظلة'):p==='done'&&S.mode==='predict'?w('New drop','إسقاط جديد'):w('Again','مرة أخرى'));
 ui_.main.classList.toggle('hot',p==='run'||wait);const run=KIT.playing&&p!=='done',ic=run?'pause':'play';if(ui_.pause.__i!==ic){ui_.pause.__i=ic;ui_.pause.innerHTML=svg(ICN[ic],ic==='play')}
 const lab=(b,t)=>{if(b.title!==t){b.title=t;b.setAttribute('aria-label',t)}};lab(ui_.pause,run?w('Pause','إيقاف مؤقت'):w('Play','تشغيل'));lab(ui_.back,w('One step back','خطوة إلى الخلف'));lab(ui_.fwd,w('One step forward','خطوة إلى الأمام'));lab(ui_.end,w('Go to the landing','اذهب إلى الهبوط'));
 ui_.pause.disabled=p==='ready';ui_.back.disabled=!f||S.t<=0;ui_.fwd.disabled=!f||S.t>=S.end;ui_.end.disabled=p!=='drop'||wait;ui_.scrub.disabled=!f;const q=f&&S.reached>0?Math.round(S.t/S.reached*1000):0;if(+ui_.scrub.value!==q&&document.activeElement!==ui_.scrub||!f)ui_.scrub.value=q;put(ui_.time,f?fs(S.t):'0 s');
 if(+ui_.rate.value!==S.rate)ui_.rate.value=S.rate;[...ui_.views.children].forEach(b=>{const k=b.dataset.v,on=S.view===k;b.setAttribute('aria-pressed',String(on));const hid=!KIT.is3d&&(k==='top'||k==='crate');if(b.hidden!==hid)b.hidden=hid});ui_.graphs.setAttribute('aria-pressed',String(S.graphs));
 put(ui_.gbig,S.big?w('Smaller','أصغر'):w('Bigger','أكبر'));equations();cardUI();panelUI();const t=performance.now();if(full||t-gTick>70){gTick=t;graphs()}
 const o=now(),snd=ui_.snd&&ui_.snd.getAttribute('aria-pressed')==='true';if(snd!==S.snd){S.snd=snd;Snd.set(snd)}const fly=p==='ready'||p==='run'||p==='fly';Snd.tick(KIT.playing&&p!=='done',fly?(S.c.v0>0?.9:.3):Math.max(0,.9-S.t*.25),f?o.vr:0)}

/* ---------- save the numbers ---------- */
function csv(){const rows=[['run','time_s','distance_m','altitude_m','vx_m_s','vy_m_s','speed_m_s','ax_m_s2','ay_m_s2','speed_through_air_m_s','drag_crate_N','drag_parachute_N','drag_total_N','weight_N','net_force_N','parachute_area_m2','kinetic_J','potential_J','total_J']];solved();
 S.runs.forEach(q=>{const r=q.r,st=[.05,.1,.2,.5,1,2,5,10,30,60,300,3600].find(d=>r.end/d<=1500)||r.end/1000;const g=v=>+v.toPrecision(7);for(let i=0,t=0;;i++){t=Math.min(r.end,i*st);const o=Phy.at(r,t);rows.push([q.name.en,t,o.x,o.h,o.vx,o.vy,o.v,o.ax,o.ay,o.vr,o.Fbox,o.Fch,o.Fd,o.Fg,o.Fnet,o.A,o.KE,o.PE,o.E].map((v,k)=>k?g(v):v));if(t>=r.end)break}});
 const c=S.c,head=[['AirDrop: The Physics of Parachutes'],['aircraft_speed_m_s',c.v0],['altitude_m',c.h0],['crate_mass_kg',c.m],['parachute_diameter_m',c.D],['drag_coefficient',c.Cd],['opens_after_s',c.openAt==null?'not opened':c.openAt],['gravity_m_s2',c.g],['wind_m_s',c.w],['air_density_kg_m3',c.rho],[]];
 const t=head.concat(rows).map(r=>r.join(',')).join('\r\n'),a=document.createElement('a');S.csv=t;a.href=URL.createObjectURL(new Blob(['\ufeff'+t],{type:'text/csv'}));a.download='airdrop-data.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}

/* ---------- words of the bars ---------- */
const SCR={intro:W2('Intro','مقدمة'),free:W2('Explore','استكشف'),rescue:W2('Rescue','الإنقاذ'),planets:W2('Planets','الكواكب'),vacuum:W2('No air','بلا هواء'),predict:W2('Predict','توقّع'),chal:W2('Challenge','التحدي')};
const TITLE=W2('AirDrop: The Physics of Parachutes','الإسقاط الجوي: فيزياء المظلات');
function chrome(){const ar=L==='ar';root.lang=L;$('#p-air').setAttribute('aria-label',TITLE[L]);const h=document.querySelector('.topbar h1');if(h)put(h,TITLE[L]);const nav=document.querySelector('.lg-nav');if(nav)nav.dir=ar?'rtl':'ltr';
 document.querySelectorAll('.lg-nav .ph').forEach(b=>{const t=SCR[b.dataset.ph];if(t&&b.lastChild&&b.lastChild.nodeType===3&&b.lastChild.nodeValue!==t[L])b.lastChild.nodeValue=t[L]});document.querySelectorAll('.lg-home .card').forEach(b=>{const t=SCR[b.dataset.ph],q=b.querySelector('b');if(t&&q)q.textContent=t[L]});
 if(window.LAB&&LAB.screens)LAB.screens.forEach(s=>{if(SCR[s.id])s.name=SCR[s.id][L]});
 if(ui_.views){ui_.views.setAttribute('aria-label',w('Camera','الكاميرا'));[...ui_.views.children].forEach((b,i)=>{b.textContent=VIEWS[i][1][L]});ui_.rate.setAttribute('aria-label',w('Speed of time','سرعة الزمن'));[...ui_.rate.options].forEach(o=>{o.textContent=(L==='ar'?'الزمن ':'Time ')+'\u2066×'+o.value+'\u2069'});put(ui_.graphs,w('Graphs','الرسوم البيانية'));ui_.scrub.setAttribute('aria-label',w('Moment of the fall','لحظة السقوط'));put(ui_.gbox.querySelector('h2'),w('Graphs','الرسوم البيانية'));put(ui_.gbig,S.big?w('Smaller','أصغر'):w('Bigger','أكبر'));ui_.gbox.dir=ui_.eq.dir=ar?'rtl':'ltr';GR.forEach(G=>G.cv.setAttribute('aria-label',G.n[L]))}
 const ch=document.querySelector('#p-chal .solo-in');if(ch){ch.dir=ar?'rtl':'ltr';ch.querySelector('h2').textContent=SCR.chal[L];$('#qNext').textContent=w('Next question','السؤال التالي');quiz()}
 const ex=document.getElementById('air-lang');if(ex)ex.textContent=ar?'English':'عربي'}

/* ---------- modes ---------- */
function setMode(id){const m=id==='intro'?'free':id;if(!SCR[m]||m==='chal')return;const had=S.mode;S.mode=m;S.part=S.note=null;S.rate=1;
 if(m!==had||S.fresh!==id){if(id!=='intro'&&(S.fresh==='intro'||S.fresh==null)&&KIT)setP(START);S.view=m==='vacuum'||m==='planets'||m==='rescue'||m==='predict'?'side':'follow';S.graphs=!game()&&(innerWidth>860||m!=='free'||true);S.big=false;if(game())S.M=null;if(m==='vacuum'||m==='planets')S.hand=false;S.fresh=id;if(game())newMission();ready()}
 if(KIT)layout()}
function flyby(){if(calm||S.phase!=='ready'||S.mode!=='free')return;solved();S.phase='fly';S.flyT=0;S.view='follow';S.planeX=-S.c.v0*FLY;if(KIT){KIT.play(true);if(KIT.is3d)KIT.setCam('observer')}ui(true)}

const beat=(en,ar,ce,ca,o)=>({label:{en,ar},caption:{en:ce,ar:ca},...o});
const CALM={...START,w:0};
const SPEC={id:'air',lang:L,cam:'observer',title:TITLE,params:PARAMS,module:AIR,panel,ui:{en:{story:'Guided story',orbit:'Drag to turn the view. Scroll to zoom.'},ar:{}},
 alt:W2('A rescue aircraft drops a supply crate with a parachute over a coast with mountains. Arrows show the forces.','طائرة إنقاذ تُسقط صندوق مساعدات بمظلة فوق ساحل وجبال. تُظهر الأسهم القوى.'),
 elements:Object.keys(NOTE).map(k=>({id:k,label:NOTE[k][0],note:NOTE[k][1]})),
 beats:[
  beat('Ready to drop','جاهز للإسقاط','The aircraft flies at 60 m/s, 200 m above the ground. The crate inside moves at 60 m/s too.','تطير الطائرة بسرعة 60 m/s على ارتفاع 200 m فوق الأرض. والصندوق داخلها يتحرك أيضًا بسرعة 60 m/s.',{set:CALM,act:'ready',play:true}),
  beat('Let it go','اترك الصندوق','The crate does not fall straight down. It keeps moving forward because of its inertia, and gravity pulls it down at the same time.','لا يسقط الصندوق عموديًا. يستمر في الحركة إلى الأمام بسبب قصوره الذاتي، وتسحبه الجاذبية إلى الأسفل في الوقت نفسه.',{set:{...CALM,delay:4},act:'slow:0',play:true}),
  beat('Two forces','قوتان','The weight is always 980 N, down. The drag pushes against the motion through the air. It grows with the square of the speed.','الوزن ثابت دائمًا: 980 N إلى الأسفل. أما مقاومة الهواء فتدفع عكس الحركة في الهواء، وتزداد مع مربع السرعة.',{set:{...CALM,delay:4},act:'follow:1.5',play:false}),
  beat('The parachute opens','تنفتح المظلة','The area grows from almost nothing to 28 m². Now the drag is much larger than the weight, so the crate slows down.','تزداد المساحة من صفر تقريبًا إلى 28 m². الآن مقاومة الهواء أكبر بكثير من الوزن، لذلك يتباطأ الصندوق.',{set:CALM,act:'slow:1.9',play:true}),
  beat('Terminal velocity','السرعة الحدية','Now the drag is 980 N, the same as the weight. The net force is zero, so the speed stays at 6.2 m/s. This is the terminal velocity.','الآن مقاومة الهواء 980 N، أي تساوي الوزن. القوة المحصلة صفر، لذلك تبقى السرعة 6.2 m/s. هذه هي السرعة الحدية.',{set:CALM,act:'follow:9',play:true}),
  beat('The wind','الرياح','A wind of 10 m/s blows. Soon the crate moves sideways as fast as the wind. It falls for the same time, but it lands 280 m farther.','تهب رياح سرعتها 10 m/s. بعد قليل يتحرك الصندوق أفقيًا بسرعة الرياح نفسها. زمن السقوط لا يتغير تقريبًا، لكنه يهبط أبعد بمقدار 280 m.',{set:{...START,w:10},act:'side:5',play:true}),
  beat('No air','بلا هواء','Without air there is no drag, and the parachute cannot open. The crate falls for only 6.4 s and comes down at 63 m/s.','من دون هواء لا توجد مقاومة، ولا يمكن للمظلة أن تنفتح. يسقط الصندوق خلال 6.4 s فقط، وتبلغ سرعته إلى الأسفل 63 m/s.',{set:{...CALM,rho:0},act:'side:0',play:true}),
  beat('Your turn','دورك الآن','Change the speed, the height or the wind. Can you land the crate in the middle of the target?','غيّر السرعة أو الارتفاع أو الرياح. هل يمكنك أن تُهبط الصندوق في وسط الهدف؟',{set:START,act:'ready:1',play:true})]};

/* ---------- challenge questions in both languages ---------- */
const GEN=[
 ()=>{const m=pick([50,80,120,150]);return [W2(`A crate has a mass of ${m} kg. It falls under its parachute at a constant speed. How large is the drag? (g = 9.8 m/s²)`,`كتلة صندوق ${m} kg، ويسقط بمظلته بسرعة ثابتة. ما مقدار قوة مقاومة الهواء؟ (g = 9.8 m/s²)`),uniq(m*9.8,[0,m,m*9.8*2],' N'),0,W2(`Constant speed means the net force is zero, so the drag equals the weight: ${m} × 9.8 = ${sf(m*9.8)} N.`,`السرعة الثابتة تعني أن القوة المحصلة صفر، إذن المقاومة تساوي الوزن: ${m} × 9.8 = ${sf(m*9.8)} N.`)]},
 ()=>{const h=pick([80,125,180,245,320]),t=Math.sqrt(2*h/9.8);return [W2(`There is no air. A crate leaves an aircraft ${h} m above the ground. How long does it fall?`,`لا يوجد هواء. يترك صندوق طائرة على ارتفاع ${h} m. كم يستغرق سقوطه؟`),uniq(t,[2*h/9.8,Math.sqrt(h/9.8),h/9.8],' s'),0,W2(`t = √(2h ÷ g) = √(2 × ${h} ÷ 9.8) = ${sf(t)} s. The speed of the aircraft does not matter.`,`t = √(2h ÷ g) = √(2 × ${h} ÷ 9.8) = ${sf(t)} s. سرعة الطائرة لا تؤثر في هذا الزمن.`)]},
 ()=>{const h=pick([80,125,180,245]),v=pick([30,40,50,60]),t=Math.sqrt(2*h/9.8);return [W2(`There is no air. An aircraft flies at ${v} m/s, ${h} m above the ground, and drops a crate. How far forward does the crate go?`,`لا يوجد هواء. تطير طائرة بسرعة ${v} m/s على ارتفاع ${h} m وتُسقط صندوقًا. ما المسافة الأفقية التي يقطعها؟`),uniq(v*t,[v*h/9.8,h,v*t/2],' m'),0,W2(`t = √(2 × ${h} ÷ 9.8) = ${sf(t)} s, then x = vt = ${v} × ${sf(t)} = ${sf(v*t)} m.`,`t = √(2 × ${h} ÷ 9.8) = ${sf(t)} s، ثم x = vt = ${v} × ${sf(t)} = ${sf(v*t)} m.`)]},
 ()=>{const D=pick([4,5,6,8]),A=Math.PI*D*D/4;return [W2(`A round parachute has a diameter of ${D} m. What is its area?`,`قطر مظلة دائرية ${D} m. ما مساحتها؟`),uniq(A,[Math.PI*D*D,Math.PI*D,D*D],' m²'),0,W2(`The radius is ${D/2} m. A = πr² = π × ${D/2}² = ${sf(A)} m².`,`نصف القطر ${D/2} m. المساحة A = πr² = π × ${D/2}² = ${sf(A)} m².`)]},
 ()=>{const m=pick([60,80,100,120]),A=pick([20,28,40]),v=Math.sqrt(2*m*9.8/(1.2*1.5*A));return [W2(`A ${m} kg load hangs under a parachute with A = ${A} m² and C = 1.5. The air density is 1.2 kg/m³. What is the terminal velocity?`,`حمولة كتلتها ${m} kg معلّقة بمظلة مساحتها A = ${A} m² ومعامل سحبها C = 1.5. كثافة الهواء 1.2 kg/m³. ما السرعة الحدية؟`),uniq(v,[v*v,v/Math.SQRT2,Math.sqrt(2*m/(1.2*1.5*A))],' m/s'),0,W2(`v_t = √(2mg ÷ ρCA) = √(2 × ${m} × 9.8 ÷ (1.2 × 1.5 × ${A})) = ${sf(v)} m/s.`,`v_t = √(2mg ÷ ρCA) = √(2 × ${m} × 9.8 ÷ (1.2 × 1.5 × ${A})) = ${sf(v)} m/s.`)]},
 ()=>[W2('The speed through the air becomes two times larger. What happens to the drag?','تصبح السرعة في الهواء ضعفين. ماذا يحدث لقوة مقاومة الهواء؟'),[W2('It is 4 times larger','تصبح أكبر 4 مرات'),W2('It is 2 times larger','تصبح ضعفين'),W2('It stays the same','لا تتغير'),W2('It is half','تصبح النصف')],0,W2('The drag depends on v². 2² = 4.','تعتمد المقاومة على v². 2² = 4.')],
 ()=>[W2('The parachute has just opened and the crate slows down. Which is true?','انفتحت المظلة للتو والصندوق يتباطأ. أي عبارة صحيحة؟'),[W2('The drag is larger than the weight','المقاومة أكبر من الوزن'),W2('The drag equals the weight','المقاومة تساوي الوزن'),W2('The weight is larger than the drag','الوزن أكبر من المقاومة'),W2('The crate moves up','يتحرك الصندوق إلى الأعلى')],0,W2('It still moves down, but the net force is up, so the speed gets smaller.','ما زال يتحرك إلى الأسفل، لكن القوة المحصلة إلى الأعلى، فتقل سرعته.')],
 ()=>[W2('A crate falls at its terminal velocity. What is its acceleration?','يسقط صندوق بسرعته الحدية. ما تسارعه؟'),[W2('Zero','صفر'),W2('9.8 m/s² down','9.8 m/s² إلى الأسفل'),W2('9.8 m/s² up','9.8 m/s² إلى الأعلى'),W2('It grows all the time','يزداد طوال الوقت')],0,W2('The drag and the weight balance. The net force is zero, so the acceleration is zero.','تتوازن المقاومة مع الوزن. القوة المحصلة صفر، إذن التسارع صفر.')],
 ()=>[W2('On the Moon, a crate with an open parachute and a crate without a parachute fall from the same height. Which lands first?','على القمر يسقط من الارتفاع نفسه صندوق معه مظلة وصندوق بلا مظلة. أيهما يصل أولًا؟'),[W2('They land together','يصلان معًا'),W2('The one without a parachute','الصندوق بلا مظلة'),W2('The one with a parachute','الصندوق ذو المظلة'),W2('Neither falls','لا يسقط أي منهما')],0,W2('The Moon has almost no air, so there is no drag.','لا يوجد على القمر هواء تقريبًا، فلا توجد مقاومة.')],
 ()=>{const s=pick([20,25,30,40]),q=pick([4,5,6,8]);return [W2(`A crate hangs under an open parachute for ${s} s in a wind of ${q} m/s. About how far does the wind carry it?`,`يبقى صندوق تحت مظلة مفتوحة مدة ${s} s في رياح سرعتها ${q} m/s. ما المسافة التي تحمله إليها الرياح تقريبًا؟`),uniq(s*q,[s/q,s+q,.5*q*s],' m'),0,W2(`It soon moves with the wind: x = vt = ${q} × ${s} = ${s*q} m.`,`يتحرك سريعًا بسرعة الرياح: x = vt = ${q} × ${s} = ${s*q} m.`)]},
 ()=>[W2('The aircraft flies level and drops a crate. There is no air. Where is the aircraft when the crate lands?','تطير الطائرة أفقيًا وتُسقط صندوقًا. لا يوجد هواء. أين تكون الطائرة عندما يصل الصندوق إلى الأرض؟'),[W2('Directly above the crate','فوق الصندوق مباشرة'),W2('Far ahead of the crate','أمام الصندوق بمسافة كبيرة'),W2('Behind the crate','خلف الصندوق'),W2('Above the place where it let go','فوق مكان الإسقاط')],0,W2('Nothing changes the speed forward of the crate, so both go forward equally far.','لا شيء يغيّر السرعة الأفقية للصندوق، لذلك يقطعان المسافة الأفقية نفسها.')]];
let QN=null;
function nextQ(){let g;do{g=rint(0,GEN.length-1)}while(g===lastG_&&GEN.length>1);lastG_=g;const q=GEN[g]();QN={q,order:shuffle(q[1].map((t,k)=>k)),pick:null};quiz()}
let lastG_=-1;
function quiz(){if(!QN)return;const q=QN.q,T=o=>typeof o==='string'?o:o[L],I=t=>L==='ar'?t.replace(/[A-Za-z√½πρ][A-Za-z0-9_√½πρ²³·\/=×÷()., −]*[A-Za-z0-9²³)]|\d[\d.,]*(?: ?(?:m\/s²|m\/s|kg\/m³|kg|m²|m|N|s)(?![A-Za-z]))?/g,m=>'\u2066'+m+'\u2069'):t;$('#qText').textContent=I(T(q[0]));const B=$('#qOpts');B.innerHTML='';
 QN.order.forEach(k=>{const b=el('button');b.type='button';b.textContent=I(T(q[1][k]));if(QN.pick!=null){if(k===q[2])b.classList.add('right');else if(k===QN.pick)b.classList.add('wrong')}b.onclick=()=>{if(QN.pick!=null)return;QN.pick=k;tries++;if(k===q[2])score++;quiz()};B.append(b)});
 const s=$('#qStatus'),ok=QN.pick===q[2];s.hidden=QN.pick==null;if(QN.pick!=null){s.className='status '+(ok?'ok':'bad');s.textContent=(ok?w('Correct. ','صحيح. '):w('Not quite. ','ليس تمامًا. '))+I(T(q[3]))}$('#score').textContent=w('Score ','النتيجة ')+iso(score+' / '+tries)}

/* ---------- start ---------- */
function mount(){if(KIT)return;const host=$('#p-air');KIT=SimKit.mount(host,SPEC);window.airKit=KIT;buildPage(host);ui_.snd=[...host.querySelectorAll('.transport .btn')].find(b=>/^(Sound|الصوت)/.test(b.textContent));
 const id=screenId();S.fresh=null;setMode(TABS.includes(id)?'intro':id);KIT.setLang(L);layout();if(id==='intro'&&!document.querySelector('.lg-home'))flyby();else if(id==='intro')S.wantFly=true}
function drawAll(){if(!C.ink)readColors();TK=null;if(tab==='air'){mount();KIT.setActive(true);graphs()}else if(KIT){KIT.setActive(false);Snd.quiet()}}
LAB.onScreen=id=>{if(KIT&&id!=='chal'){setMode(id);if(id==='intro'&&S.wantFly){S.wantFly=false;flyby()}}setTimeout(()=>dispatchEvent(new Event('resize')),30)};
LAB.noStory=()=>screenId()!=='intro';
LAB.reset=()=>{if(tab==='chal'){score=0;tries=0;nextQ();return}S.hand=false;S.tries=[];S.nTry=0;S.stars=0;S.aid=false;S.world='earth';Object.assign(S.on,{force:true,vel:false,path:true,noair:false,eq:false,cmp:true});S.fresh=null;setP(START);if(S.mode==='free')KIT.goBeat(0);setMode(screenId());KIT.setLang(L)};
addEventListener('resize',()=>{if(KIT&&tab==='air')graphs()});
new MutationObserver(()=>chrome()).observe(document.body,{childList:true});
readColors();nextQ();themeLabel();drawAll();

/* The part that each slider changes: its tag stands there in the 3D view while the aircraft waits (sim-kit.js, stage-tags.js). */
const still=()=>S.phase==='ready'&&S.view==='follow'&&screenId()!=='intro'||S.phase==='ready'&&screenId()==='intro';
window.TAG_ON={air:{v0:()=>still()?[S.planeX*.1+1.7,S.c.h0*.1+.35,0,'>']:null,h0:()=>still()?[S.planeX*.1,S.c.h0*.1-.95,0,'_']:null,m:()=>still()?[S.planeX*.1-.15,S.c.h0*.1,0,'<']:null}};
