/* Projectiles and Circular Motion · Inspire Physics Grade 10, Module 6.
   OWN NUMBERS: control ranges, drawing scales, strobe spacing, and explicitly marked presets. */
const G=9.8, tau=2*Math.PI, rad=d=>d*Math.PI/180, degrees=r=>r*180/Math.PI;
const bi=(en,ar)=>({en,ar}), l=(L,en,ar)=>L==='ar'?ar:en;
const fmt=(v,d=2)=>(Math.abs(v)<.5*10**-d?0:v).toFixed(d).replace('-','−');
const sig2=v=>String(Number(v.toPrecision(2)));
const param=(id,label,min,max,step,value,unit,hero=false)=>({id,label,min,max,step,value,unit,hero});
const beat=(label,set,caption,{play=true,focus,act}={})=>({label,set,caption,reset:true,cam:'observer',play,focus,act});
const part=(id,label,note)=>({id,label,note});
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const mul=(a,k)=>[a[0]*k,a[1]*k];
const mag=a=>Math.hypot(...a);
const vec=(length,angle)=>[length*Math.cos(angle),length*Math.sin(angle)];
const ZERO=[0,0];
const colors=C=>({ink:C.ink,grid:C.line,guide:C.muted,vx:C.a||'#3479cb',vy:C.hot||'#D9534F',main:C.accent,other:C.brass||'#B8913A',result:C.ok||'#1E8A55'});
function picture(bounds){
 const lines=[],dots=[];
 return {bounds,lines,dots,line(a,b,role){lines.push([a,b,role])},
  path(points,role){for(let i=1;i<points.length;i++)lines.push([points[i-1],points[i],role])},
  dot(p,role,r=5,flat=false){dots.push([p,role,r,flat])},
  arrow(a,b,role){if(mag(add(b,mul(a,-1)))>1e-9)lines.push([a,b,role,true])}};
}
function flight(P){
 const vu=vec(P.speed,rad(P.angle)),[vx,vy0]=vu;
 const T=(vy0+Math.sqrt(vy0*vy0+2*G*P.height))/G;
 return {vx,vy0,T,peak:vy0/G,high:P.height+vy0*vy0/(2*G),range:vx*T};
}
function position(P,Q,t){return [Q.vx*t,Math.max(0,P.height+Q.vy0*t-G*t*t/2)]}
const launchSetup=(height,speed,angle,drop=0,compare=0,plate=0)=>({height,speed,angle,drop,compare,plate});
function launchPicture(S,P){
 const Q=flight(P), span=Math.max(.8,Q.high,Q.range), gap=span*.22, arrowTime=span*.12/Math.max(1,P.speed,G*Q.T-Q.vy0);
 const pad=span*.23, x0=P.drop?-gap:0;
 const D=picture([x0-pad,-pad,Math.max(Q.range,span*.45)+pad,Math.max(Q.high,span*.45)+pad]);
 D.line([D.bounds[0],0],[D.bounds[2],0],'ink');
 D.line([0,0],[0,Q.high+pad*.25],'grid');
 if(P.height>0){
  D.path([[-pad*.9,0],[-pad*.9,P.height],[0,P.height]],'grid');
 }
 const end=S.t, step=Math.max(.1,Math.ceil(Q.T/.1/8)*.1);
 const samples=[];
 for(let t=0;t<=end-step*.25;t+=step)samples.push(t);
 samples.push(end);
 const point=t=>position(P,Q,t);
 const trace=Array.from({length:41},(_,i)=>point(i*Q.T/40));
 D.path(trace,'guide');
 if(P.compare){
  // OWN NUMBERS: 30° and 60° are comparison shots on level ground.
  for(const angle of [30,60]){
   const other={...P,angle},f=flight(other);
   D.path(Array.from({length:37},(_,i)=>position(other,f,f.T*i/36)),'other');
  }
 }
 for(const t of samples){
  const a=point(t), [x,y]=a;
  D.dot(a,'main',t===end?7:3.5,P.plate);
  D.arrow(a,[x+Q.vx*arrowTime,y],'vx');
  D.arrow(a,[x,y+(Q.vy0-G*t)*arrowTime],'vy');
  if(P.drop)D.dot([x0,Math.max(0,P.height-G*t*t/2)],'other',t===end?6:3);
 }
 return D;
}
const LAUNCH={
 init:()=>({t:0,inspect:false}),onParam(id,v,S){S.t=0;S.inspect=false},
 act(id,S,P){if(id==='apex')S.t=flight(P).peak},
 step(dt,P,S){if(!S.inspect)S.t=Math.min(flight(P).T,S.t+dt)},
 readout(S,P,L){
  const Q=flight(P), a=position(P,Q,S.t);
  return [[l(L,'Time','الزمن'),fmt(S.t)+' s'],[l(L,'Height','الارتفاع'),fmt(a[1])+' m'],['vx',fmt(Q.vx)+' m/s'],['vy',fmt(Q.vy0-G*S.t)+' m/s'],
   [l(L,'Flight time','زمن التحليق'),fmt(Q.T)+' s'],[l(L,'Range','المدى الأفقي'),fmt(Q.range)+' m'],[l(L,'Maximum height','أقصى ارتفاع'),fmt(Q.high)+' m']];
 },
 badge(S,P,L){return S.t>=flight(P).T?l(L,'At ground level','عند سطح الأرض'):''},
 picture:launchPicture
};
const LAUNCH_SPEC={id:'launch',lang:'en',cam:'observer',title:bi('Projectiles','حركة المقذوفات'),
 alt:bi('Side view with positions at equal time steps and arrows for horizontal and vertical velocity.','منظر جانبي يوضح المواضع في أزمنة متساوية ومتجهي السرعة الأفقية والرأسية.'),
 ui:{en:{observer:'Side view',ride:'Follow ball'},ar:{observer:'منظر جانبي',ride:'تتبّع الكرة'}},
 params:[param('height',bi('Launch height','ارتفاع الإطلاق'),0,3,.01,1.05,'m',true),
  param('speed',bi('Launch speed','سرعة الإطلاق'),0,8,.01,.74,'m/s'),param('angle',bi('Launch angle','زاوية الإطلاق'),0,90,1,0,'°')],
 elements:[part('vel',bi('Velocity arrows','متجها السرعة'),bi('Blue is vx and red is vy. The launch angle is measured above the horizontal from +x. Air resistance is ignored.','الأزرق هو vx والأحمر هو vy. تُقاس زاوية الإطلاق فوق الأفقي بدءًا من المحور +x. نهمل مقاومة الهواء.')),
  part('graphs',bi('Position graphs','منحنيا الموضع'),bi('x–t is straight because vx is constant. y–t bends because gravity changes vy.','منحنى x–t خط مستقيم لأن vx ثابتة. أما y–t فمنحنٍ لأن الجاذبية تغيّر vy.'))],
 beats:[
  // OWN NUMBERS: the first comparison reuses the plate geometry and speed as a ball launch.
  beat(bi('Drop and launch','إسقاط وإطلاق'),launchSetup(1.05,.74,0,1),bi('Both balls start at the same height with vy = 0. They land together. Gravity changes vy, while vx stays constant.','تبدأ الكرتان من الارتفاع نفسه عند vy = 0. تصلان معًا؛ فالجاذبية تغيّر vy، بينما تبقى vx ثابتة.'),{focus:'vel'}),
  beat(bi('Example 1 · Plate','المثال 1 · الطبق'),launchSetup(1.05,.74,0,0,0,1),bi('The plate leaves a 1.05 m counter at 0.74 m/s, horizontally. It lands after 0.46 s, about 0.34 m from the counter.','يغادر الطبق سطحًا ارتفاعه 1.05 m أفقيًا بسرعة 0.74 m/s. يصل بعد 0.46 s على بعد نحو 0.34 m من حافة السطح.'),{focus:'graphs'}),
  beat(bi('Example 2 · Launch at 66°','المثال 2 · إطلاق بزاوية 66°'),launchSetup(0,4.5,66),bi('Launch at 4.5 m/s, 66° above the horizontal. The ball rises 0.86 m and returns after 0.84 s with vy = −4.1 m/s.','تنطلق الكرة بسرعة 4.5 m/s وبزاوية 66° فوق الأفقي. ترتفع 0.86 m وتعود بعد 0.84 s عند vy = −4.1 m/s.'),{focus:'vel'}),
  beat(bi('At the highest point','عند أعلى نقطة'),launchSetup(0,4.5,66),bi('At the top, vy = 0. The blue vx arrow is unchanged. Gravity still acts downward.','عند أعلى نقطة تكون vy = 0، ويبقى سهم vx الأزرق كما هو. وتظل الجاذبية نحو الأسفل.'),{focus:'vel',play:false,act:'apex'}),
  // OWN NUMBERS: 30° and 60° reference arcs; speed reused from Example 2.
  beat(bi('45° goes farthest','أكبر مدى عند 45°'),launchSetup(0,4.5,45,0,1),bi('For the same speed and equal launch and landing heights, 45° above the horizontal gives the longest range. The gold paths are 30° and 60°.','عند ثبات السرعة وتساوي ارتفاعي الإطلاق والهبوط، تعطي زاوية 45° فوق الأفقي أكبر مدى. المساران الذهبيان لزاويتي 30° و60°.'),{focus:'graphs'})],
 module:LAUNCH};

/* Circular motion. +x is right, +y is up in the top view. */
const circleSetup=(radius,period,mass,mode=0)=>({radius,period,mass,mode});
const runnerPeriod=tau*25/8.8;
function orbit(P,t){
 const angle=tau*t/P.period, speed=tau*P.radius/P.period;
 return {p:vec(P.radius,angle),v:vec(speed,angle+Math.PI/2),speed,a:speed*speed/P.radius};
}
function cutString(S,P){
 if(P.mode!==0||S.cut)return;
 S.cut=orbit(P,S.t);
 S.after=0;
}
function circlePicture(S,P){
 const R=P.radius, Q=orbit(P,S.t), D=picture([-1.5*R,-1.55*R,1.55*R,1.55*R]);
 const path=Array.from({length:81},(_,i)=>vec(R,tau*i/80));
 D.path(path,'guide');
 if(P.mode!==0){
  // OWN NUMBERS: lane width and painted track markings are illustrative.
  for(const edge of [.89,1.11])D.path(path.map(p=>mul(p,edge)),'guide');
  for(let i=0;i<24;i++)D.line(vec(R,tau*i/24),vec(R,tau*(i+.4)/24),'ink');
 }
 D.dot(ZERO,'ink',4);
 if(S.cut){
  const A=S.cut.p,B=add(A,mul(S.cut.v,S.after)), C=add(A,mul(S.cut.v,.85*R/S.cut.speed));
  D.line(A,C,'vx');
  D.dot(A,'other',4);
  D.dot(B,'main',7);
  D.arrow(B,add(B,mul(S.cut.v,.27*R/S.cut.speed)),'vx');
 }else{
  if(P.mode===0)D.line(ZERO,Q.p,'ink');
  if(P.mode===2){
   const forward=mul(Q.v,.15*R/Q.speed),side=mul(Q.p,.075);
   const nose=add(Q.p,forward),rear=add(Q.p,mul(forward,-1));
   D.path([add(nose,side),add(nose,mul(side,-1)),add(rear,mul(side,-1)),add(rear,side),add(nose,side)],'main');
  }
  D.dot(Q.p,'main',8);
  D.arrow(Q.p,add(Q.p,mul(Q.v,.45*R/Q.speed)),'vx');
  D.arrow(Q.p,mul(Q.p,.50),'vy');
  if(P.mode===2){
   // OWN NUMBERS: show the unrestrained marker for an illustrative part of one turn.
   const straight=[R,Q.speed*S.t];
   D.line([R,0],[R,.95*R],'other');D.dot(straight,'other',6);
  }
 }
 return D;
}
const CIRCLE={
 init:()=>({t:0,cut:null,after:0}),onParam(id,v,S){Object.assign(S,CIRCLE.init())},
 step(dt,P,S){
  if(S.cut)S.after=Math.min(S.after+dt,.85*P.radius/S.cut.speed);
  else if(P.mode===2)S.t=(S.t+dt)%(P.period*.15);
  else S.t=(S.t+dt)%P.period;
 },
 picture:circlePicture,
 readout(S,P,L){
  const q=orbit(P,S.t);
  const rows=[[l(L,'Speed','السرعة'),fmt(q.speed,2)+' m/s'],['ac',S.cut?'0 m/s²':sig2(q.a)+' m/s²']];
  if(P.mode===0)rows.push([l(L,'Tension','قوة الشد'),S.cut?'0 N':sig2(P.mass/1000*q.a)+' N']);
  return rows;
 },
 badge(S,P,L){return S.cut?l(L,'Released · straight line','بعد الإفلات · خط مستقيم'):''}
};
const CIRCLE_SPEC={id:'circle',lang:'en',cam:'observer',title:bi('Circular motion','الحركة الدائرية'),
 alt:bi('A circular path with a tangent velocity arrow and an inward acceleration arrow.','مسار دائري مع سهم السرعة المماس وسهم التسارع نحو المركز.'),
 ui:{en:{observer:'Top view',ride:'Follow motion'},ar:{observer:'منظر علوي',ride:'تتبّع الحركة'}},
 params:[param('radius',bi('Radius','نصف القطر'),.25,25,.01,.93,'m',true),
  {...param('period',bi('Period','الزمن الدوري'),.40,20,.01,1.18,'s'),fmt:v=>fmt(v)+' s'},param('mass',bi('Mass','الكتلة'),1,100,1,13,'g')],
 elements:[part('tangent',bi('Tangent velocity','السرعة المماسية'),bi('The blue velocity arrow is tangent. When the string breaks, the stopper keeps this velocity.','سهم السرعة الأزرق مماس للمسار. عند انقطاع الخيط يحتفظ السدّاد بهذه السرعة المتجهة.')),
  part('inward',bi('Inward acceleration','التسارع نحو المركز'),bi('Red points inward. Tension provides the inward force. The arrows show directions; read the numbers for sizes.','يشير الأحمر نحو المركز. يوفّر الشد القوة نحو المركز. تبين الأسهم الاتجاهات، وتبين الأرقام المقادير.'))],
 beats:[
  beat(bi('Example 3 · Stopper','المثال 3 · السدّاد'),circleSetup(.93,1.18,13),bi('A 13 g stopper turns every 1.18 s on a 0.93 m string. Its inward acceleration is 26 m/s² and the tension is 0.34 N.','يكمل سدّاد كتلته 13 g دورة كل 1.18 s على خيط طوله 0.93 m. تسارعه نحو المركز 26 m/s² وشد الخيط 0.34 N.'),{focus:'inward'}),
  beat(bi('Half the period','نصف الزمن الدوري'),circleSetup(.93,.59,13),bi('The period falls from 1.18 s to 0.59 s. Speed doubles; acceleration and tension become four times as large.','ينخفض الزمن الدوري من 1.18 s إلى 0.59 s. تتضاعف السرعة ويصبح التسارع والشد أربعة أمثال قيمتيهما.'),{focus:'inward'}),
  beat(bi('Runner on a bend','عدّاء على منعطف'),circleSetup(25,runnerPeriod,13,1),bi('The runner moves at 8.8 m/s on a bend of radius 25 m. Inward acceleration is 8.8² ÷ 25 ≈ 3.1 m/s².','يجري العدّاء بسرعة 8.8 m/s على منعطف نصف قطره 25 m. تسارعه نحو المركز 8.8² ÷ 25 ≈ 3.1 m/s².'),{focus:'inward'}),
  beat(bi('Cut the string','اقطع الخيط'),circleSetup(.93,1.18,13),bi('Press Cut string. The horizontal inward force ends. In this top view, the stopper travels in a straight line along the tangent.','اضغط «اقطع الخيط». تزول القوة الأفقية نحو المركز. في هذا المنظر العلوي يتحرك السدّاد في خط مستقيم على المماس.'),{focus:'tangent'}),
  // OWN NUMBERS: illustrative car radius and period; mass slider is unused here.
  beat(bi('In a turning car','في سيارة تنعطف'),circleSetup(5,4,13,2),bi('The car turns inward. Without a sideways force, you keep moving straight along the gold tangent. No outward force acts on you.','تنعطف السيارة نحو الداخل. دون قوة جانبية تواصل الحركة في خط مستقيم على المماس الذهبي. لا تؤثر فيك قوة نحو الخارج.'),{focus:'tangent'})],
 module:CIRCLE};

/* Relative velocity. East is +x; heading increases counterclockwise from east. */
const relSetup=(frame,object,angle,mode)=>({frame,object,angle,mode});
const modes=[bi('Bus','حافلة'),bi('Ferry','عبّارة'),bi('River','نهر'),bi('Plane','طائرة')];
function relative(P){
 const frame=[P.frame,0], object=vec(P.object,rad(P.angle)), total=add(frame,object);
 const direction=mag(total)<1e-9?null:(degrees(Math.atan2(total[1],total[0]))+360)%360;
 return {frame,object,total,direction};
}
function relativePicture(S,P){
 const {frame,object,total}=relative(P), scale=Math.max(1,mag(frame),mag(object),mag(total)), pad=.30*scale;
 const D=picture([Math.min(0,total[0])-pad,Math.min(-.35*scale,total[1])-pad,Math.max(scale*.3,frame[0],total[0])+pad,Math.max(.35*scale,total[1])+pad]);
 const [left,bottom,right,top]=D.bounds, delta=2**Math.floor(Math.log2(scale/3));
 for(let x=Math.ceil(left/delta)*delta;x<right;x+=delta)D.line([x,bottom],[x,top],'grid');
 for(let y=Math.ceil(bottom/delta)*delta;y<top;y+=delta)D.line([left,y],[right,y],'grid');
 const lane=scale*.11;
 if(P.mode===0){
  const rear=left+pad*.4,front=frame[0]+pad*.4;
  D.path([[rear,-lane],[front,-lane],[front,lane],[rear,lane],[rear,-lane]],'guide');
  for(const fraction of [.18,.42,.66,.88]){
   const x=rear+(front-rear)*fraction;
   D.line([x,-lane],[x,-lane*.65],'guide');D.line([x,lane],[x,lane*.65],'guide');
  }
 }else if(P.mode===1){
  const stern=left+pad*.5;
  D.path([[stern,-lane],[frame[0],-lane],[frame[0]+pad*.4,0],[frame[0],lane],[stern,lane],[stern,-lane]],'guide');
  D.path([[stern+lane*.2,-lane*.65],[stern+lane,-lane*.65],[stern+lane,lane*.65],[stern+lane*.2,lane*.65],[stern+lane*.2,-lane*.65]],'guide');
 }else if(P.mode===2){
  D.line([left,-lane],[right,-lane],'ink');D.line([left,top-pad*.5],[right,top-pad*.5],'ink');
  D.path([[-lane*.4,-lane*.55],[0,lane*.60],[lane*.4,-lane*.55],[-lane*.4,-lane*.55]],'ink');
 }else{
  D.path([[-lane,-lane*.4],[-lane*.2,-lane*.4],[0,-lane*.85],[lane*.2,-lane*.4],[lane,-lane*.4],[lane,-lane*.1],[lane*.2,lane*.1],[0,lane*.85],[-lane*.2,lane*.1],[-lane,-lane*.1],[-lane,-lane*.4]],'grid');
 }
 const overlap=Math.abs(object[1])<1e-8;
 const y=overlap?lane:0;
 D.dot(ZERO,'ink',4);
 D.arrow([0,y],add(frame,[0,y]),'vx');
 D.arrow(add(frame,[0,y]),add(total,[0,y]),'vy');
 D.arrow(ZERO,total,'result');
 D.dot(frame,'vx',4);D.dot(total,'result',5);
 return D;
}
const REL={
 init:()=>({}),step(){},picture:relativePicture,
 readout(S,P,L){
  const {total,direction}=relative(P);
  const rows=[[l(L,'East component','المركبة شرقًا'),fmt(total[0])+' m/s'],[l(L,'North component','المركبة شمالًا'),fmt(total[1])+' m/s'],
   [l(L,'Resultant speed','مقدار السرعة المحصلة'),fmt(mag(total),1)+' m/s'],[l(L,'Angle from east','الزاوية من الشرق'),direction===null?'—':fmt(direction,1)+'°']];
  if(direction>0&&direction<90)rows.push([l(L,'North of east','شمال الشرق'),fmt(direction,0)+'°']);
  return rows;
 }
};
const REL_SPEC={id:'relative',lang:'en',cam:'observer',title:bi('Relative velocity','السرعة النسبية'),
 alt:bi('A plan view showing two tip-to-tail velocity arrows and the resultant.','منظر علوي يوضح سهمي سرعة موصولين رأسًا بذيل، وسهم المحصلة.'),
 ui:{en:{observer:'Top view',ride:'Along result'},ar:{observer:'منظر علوي',ride:'على امتداد المحصلة'}},
 params:[{...param('mode',bi('Model','النموذج'),0,3,1,0,'',true),fmt:(v,L)=>modes[v][L]},
  param('frame',bi('Frame speed east','سرعة الإطار شرقًا'),0,20,.05,10,'m/s'),
  param('object',bi('Speed in the frame','السرعة في الإطار'),0,20,.05,2,'m/s'),
  param('angle',bi('Heading from east','الاتجاه من الشرق'),0,360,1,0,'°')],
 elements:[part('sum',bi('Tip to tail','رأس إلى ذيل'),bi('Start at the blue tail. Place the red tail at the blue tip. The green arrow joins the start to the final tip.','ابدأ من ذيل السهم الأزرق. ضع ذيل الأحمر عند رأس الأزرق. يصل السهم الأخضر بين البداية والرأس الأخير.')),
  part('heading',bi('Angle convention','اتفاق قياس الزاوية'),bi('Measure heading counterclockwise from east (+x). A heading of 11° is 11° north of east.','قِس الاتجاه عكس عقارب الساعة بدءًا من الشرق (+x). الاتجاه 11° يعني 11° شمال الشرق.'))],
 beats:[
  // OWN NUMBERS: the bus moves east at 10 m/s and the walker at 2 m/s relative to the bus.
  beat(bi('Bus · Walk forward','حافلة · امشِ إلى الأمام'),relSetup(10,2,0,0),bi('The bus moves east at 10 m/s. Walk forward at 2 m/s relative to the bus. Your ground speed is 12 m/s east.','تسير الحافلة شرقًا بسرعة 10 m/s. امشِ إلى الأمام بسرعة 2 m/s بالنسبة إليها. سرعتك بالنسبة إلى الأرض 12 m/s شرقًا.'),{play:false,focus:'sum'}),
  beat(bi('Bus · Walk backward','حافلة · امشِ إلى الخلف'),relSetup(10,2,180,0),bi('Walk toward the back. East is positive, so subtract: 10 − 2 = 8 m/s east relative to the ground.','امشِ نحو مؤخرة الحافلة. الشرق موجب، لذا نطرح: السرعة بالنسبة إلى الأرض 8 m/s شرقًا.'),{play:false,focus:'sum'}),
  beat(bi('Example 4 · Ferry','المثال 4 · العبّارة'),relSetup(4,.75,90,1),bi('The ferry moves east at 4.0 m/s. The marble rolls north at 0.75 m/s on deck. Relative to the water, it moves at 4.1 m/s at 11° north of east.','تتحرك العبّارة شرقًا بسرعة 4.0 m/s. تتدحرج الكرة شمالًا على سطحها بسرعة 0.75 m/s. بالنسبة إلى الماء تتحرك بسرعة 4.1 m/s عند 11° شمال الشرق.'),{play:false,focus:'heading'}),
  // OWN NUMBERS: river current and boat speeds.
  beat(bi('Cross the river','اعبر النهر'),relSetup(3,4,90,2),bi('The river flows east at 3 m/s. The boat aims north at 4 m/s relative to the water. It moves at 5 m/s, about 53° north of east.','يجري النهر شرقًا بسرعة 3 m/s. يتجه القارب شمالًا بسرعة 4 m/s بالنسبة إلى الماء. يتحرك بسرعة 5 m/s عند نحو 53° شمال الشرق.'),{play:false,focus:'sum'}),
  // OWN NUMBERS: wind and air speeds.
  beat(bi('Plane in wind','طائرة في الرياح'),relSetup(5,12,90,3),bi('Wind moves east at 5 m/s. The plane flies north at 12 m/s relative to the air. Its ground velocity is 13 m/s, about 67° north of east.','تهب الرياح شرقًا بسرعة 5 m/s. تطير الطائرة شمالًا بسرعة 12 m/s بالنسبة إلى الهواء. سرعتها بالنسبة إلى الأرض 13 m/s عند نحو 67° شمال الشرق.'),{play:false,focus:'heading'})],
 module:REL};

/* ---------- Shared side/top scene and optional perspective cameras ---------- */
function mapPicture(D,w,h){
 const [x0,y0,x1,y1]=D.bounds, k=Math.min(w/(x1-x0),h/(y1-y0));
 const cx=(x0+x1)/2,cy=(y0+y1)/2;
 return p=>[(p[0]-cx)*k,(p[1]-cy)*k];
}
function arrowHead(a,b,size){
 const angle=Math.atan2(b[1]-a[1],b[0]-a[0]), len=Math.min(size,.46*mag(add(b,mul(a,-1))));
 return [add(b,vec(-len,angle-.47)),add(b,vec(-len,angle+.47))];
}
function drawPicture(ctx,V,C,D){
 const map=mapPicture(D,Math.max(1,V.w-28),Math.max(1,V.h-38)), cs=colors(C);
 ctx.save();ctx.translate(V.w/2,V.h/2+5);ctx.scale(1,-1);ctx.lineCap='round';
 for(const [from,to,role,arrow] of D.lines){
  const a=map(from),b=map(to);
  ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);
  if(arrow){const [c,d]=arrowHead(a,b,9);ctx.moveTo(...c);ctx.lineTo(...b);ctx.lineTo(...d)}
  ctx.strokeStyle=cs[role];ctx.lineWidth=arrow?2.6:role==='grid'?1:1.5;ctx.stroke();
 }
 for(const [p,role,r,flat] of D.dots){
  ctx.fillStyle=cs[role];ctx.beginPath();ctx.ellipse(...map(p),r,flat?r*.38:r,0,0,tau);ctx.fill();
 }
 ctx.restore();
}
function stage3d(M,host){
 let root,segments,points;
 const roles=Object.keys(colors({}));
 const observer={pos:[0,0,4.9],look:[0,0,0]};
 const stageMap=D=>{
  const scene=host.querySelector('.scene');
  const aspect=Math.max(.4,scene.clientWidth/Math.max(1,scene.clientHeight));
  return mapPicture(D,3.23*aspect,3.10);
 };
 return {
  fov:()=>40,
  build(TH,scene){
   if(!root){
    root=new TH.Group();
    const lamp=new TH.DirectionalLight(0xffffff,1.05);lamp.position.set(-3,4,6);
    root.add(lamp,new TH.HemisphereLight(0xffffff,0x7890a2,.9));
    segments={};
    for(const role of roles){
     const g=new TH.BufferGeometry(), a=new TH.BufferAttribute(new Float32Array(3*8192),3);
     a.setUsage(TH.DynamicDrawUsage);g.setAttribute('position',a);
     const line=new TH.Mesh(g,new TH.MeshBasicMaterial({side:TH.DoubleSide}));line.frustumCulled=false;
     segments[role]={line,a,n:0};root.add(line);
    }
    points=[];
    const geometry=new TH.SphereGeometry(1,16,12);
    for(let i=0;i<32;i++){
     const point=new TH.Mesh(geometry,new TH.MeshStandardMaterial({roughness:.54}));
     root.add(point);points.push(point);
    }
   }
   scene.add(root);
  },
  update(TH,S,P,C){
   const D=M.picture(S,P),map=stageMap(D),cs=colors(C);
   for(const id in segments){const s=segments[id];s.n=0;s.line.material.color.set(cs[id])}
   const pixel=3.56/Math.max(1,host.querySelector('.scene').clientHeight);
   function triangle(a,b,c,id,z){
    const s=segments[id];
    for(const p of [a,b,c])s.a.setXYZ(s.n++,p[0],p[1],z);
   }
   function line(a,b,id,arrow){
    const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
    if(length<1e-9)return;
    const half=pixel*(arrow?1.35:id==='grid'?.48:.80);
    const n=[-dy*half/length,dx*half/length];
    const u=add(a,n),v=add(a,mul(n,-1)),w=add(b,n),x=add(b,mul(n,-1));
    const z=arrow?.04:id==='grid'?0:.02;
    triangle(u,v,w,id,z);triangle(w,v,x,id,z);
   }
   for(const [from,to,id,arrow] of D.lines){
    const a=map(from),b=map(to);
    if(arrow){
     const [u,v]=arrowHead(a,b,pixel*11);
     line(a,mul(add(u,v),.5),id,true);triangle(u,v,b,id,.041);
    }else line(a,b,id,false);
   }
   for(const id in segments){
    const s=segments[id];s.line.geometry.setDrawRange(0,s.n);s.a.needsUpdate=true;
   }
   points.forEach((ball,i)=>{
    const dot=D.dots[i];ball.visible=!!dot;if(!dot)return;
    const [p,role,r,flat]=dot, at=map(p),size=r*.009;
    ball.position.set(at[0],at[1],.06);ball.scale.set(size,flat?size*.38:size,size);ball.material.color.set(cs[role]);
   });
  },
  observer,
  zoom:()=>({pos:[.40,.45,4.25],look:[0,0,0]}),
  ride(S,P){
   const D=M.picture(S,P),target=D.dots.findLast(dot=>dot[1]==='main'||dot[1]==='result');
   const [x,y]=target?stageMap(D)(target[0]):ZERO;
   return {pos:[x-1.7,y-.48,4.8],look:[x*.6,y*.6,0]};
  }
 };
}
function plotLaunch(canvas,S,P,L,C){
 if(!canvas)return;
 const V=canvas.getBoundingClientRect(), w=V.width,h=V.height,d=devicePixelRatio||1;
 if(w<20||h<20)return;
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 const x=canvas.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);
 const f=flight(P),T=Math.max(.01,f.T), cs=colors(C), pane=w/2;
 const graphs=[[l(L,'Horizontal x(t)','الأفقي x(t)'),f.range,'vx',0],[l(L,'Vertical y(t)','الرأسي y(t)'),f.high,'vy',1]];
 for(const [title,max,role,i] of graphs){
  const left=pane*i+49,right=pane*(i+1)-12,top=26,bottom=h-22;
  const X=t=>left+(right-left)*t/T,Y=v=>bottom-(bottom-top)*v/Math.max(.01,max);
  x.font='600 13px system-ui';x.fillStyle=C.ink;x.textAlign='left';x.fillText(title,pane*i+9,16);
  x.strokeStyle=C.muted;x.beginPath();x.moveTo(left,top);x.lineTo(left,bottom);x.lineTo(right,bottom);x.stroke();
  x.font='600 11px "IBM Plex Mono", monospace';x.textAlign='right';
  x.fillText(fmt(max)+' m',left-3,top+5);x.fillText('0',left-3,bottom+4);
  x.fillText(fmt(f.T)+' s',right,h-5);
  if(i===0){x.textAlign='left';x.fillText(l(L,'Drag time ↔','اسحب الزمن ↔'),left,h-5)}
  x.strokeStyle=cs[role];x.lineWidth=2;x.beginPath();
  for(let k=0;k<=36;k++){
   const t=f.T*k/36, v=position(P,f,t)[i];
   if(k)x.lineTo(X(t),Y(v));else x.moveTo(X(t),Y(v));
  }
  x.stroke();x.fillStyle=cs[role];x.beginPath();x.arc(X(S.t),Y(position(P,f,S.t)[i]),4,0,tau);x.fill();
 }
}
const legends={
 launch:[['main',bi('Projectile','المقذوف')],['other',bi('Drop / comparison','إسقاط / مقارنة')],['vx',bi('Horizontal vx','السرعة الأفقية vx')],['vy',bi('Vertical vy','السرعة الرأسية vy')]],
 circle:[['main',bi('Moving object','الجسم المتحرك')],['vx',bi('Tangent velocity','السرعة المماسية')],['vy',bi('Inward acceleration','التسارع نحو المركز')],['other',bi('Unrestrained passenger','راكب دون قوة جانبية')]],
 relative:[['vx',bi('Moving frame','الإطار المتحرك')],['vy',bi('In the frame','داخل الإطار')],['result',bi('Resultant','المحصلة')]]
};
// Inspect either position graph at a real flight time, like the Pulse lab's scrubber.
function bindTimeGraph(canvas,sim){
 const inspect=t=>{
  sim.state.inspect=true;
  sim.state.t=Math.max(0,Math.min(t,flight(sim.P).T));
 };
 let start=null;
 function scrub(event){
  const distance=event.clientX-start.left;
  inspect(flight(sim.P).T*distance/start.width);
 }
 canvas.onpointerdown=event=>{
  if(start||event.button!==0)return;
  const box=canvas.getBoundingClientRect(),pane=box.width/2;
  start={left:box.left+(event.clientX-box.left>=pane?pane:0)+49,width:Math.max(1,pane-61)};
  canvas.setPointerCapture(event.pointerId);scrub(event);
 };
 canvas.onpointermove=event=>{if(start&&canvas.hasPointerCapture(event.pointerId))scrub(event)};
 const release=()=>{start=null;sim.state.inspect=false};
 canvas.onlostpointercapture=release;canvas.onblur=release;
 canvas.onkeydown=event=>{
  const total=flight(sim.P).T;
  const times={ArrowLeft:sim.state.t-total/50,ArrowRight:sim.state.t+total/50,Home:0,End:total};
  if(Object.hasOwn(times,event.key)){event.preventDefault();inspect(times[event.key])}
 };
}
function mountLab(host,spec){
 const M=spec.module;
 let legend,graph,cut,prevLang,sim;
 const module={...M,
  draw2d(x,V,C,S,P){drawPicture(x,V,C,M.picture(S,P))},
  three:stage3d(M,host),
  hud(x,V,C,S,P,L){
   if(legend&&L!==prevLang){
    legend.replaceChildren(...legends[spec.id].map(([role,label])=>{
     const e=document.createElement('span');e.dataset.role=role;e.textContent=label[L];return e;
    }));
    legend.dir=L==='ar'?'rtl':'ltr';prevLang=L;
   }
   if(spec.id==='launch'){
    if(legend)legend.querySelector('[data-role=other]').hidden=!(P.drop||P.compare);
    if(graph){
     graph.setAttribute('aria-valuemax',String(flight(P).T));
     graph.setAttribute('aria-valuenow',String(S.t));
     graph.setAttribute('aria-valuetext',fmt(S.t)+' s');
     graph.setAttribute('aria-label',l(L,'Inspect flight time','استكشف زمن التحليق'));
    }
    plotLaunch(graph,S,P,L,C);
   }
   if(spec.id==='circle'&&legend){
    legend.querySelector('[data-role=other]').hidden=P.mode!==2;
    legend.querySelector('[data-role=vy]').hidden=!!S.cut;
   }
   if(cut){
    const label=S.cut?l(L,'String cut','انقطع الخيط'):l(L,'Cut string','اقطع الخيط');
    if(cut.textContent!==label)cut.textContent=label;
    cut.hidden=P.mode!==0;cut.disabled=!!S.cut;
   }
  }
 };
 sim=SimKit.mount(host,{...spec,module});
 const scene=host.querySelector('.scene');
 legend=document.createElement('div');legend.className='proj-legend';scene.after(legend);
 if(spec.id==='launch'){
  graph=document.createElement('canvas');graph.className='proj-graphs';graph.tabIndex=0;
  graph.setAttribute('role','slider');graph.setAttribute('aria-valuemin','0');
  legend.after(graph);bindTimeGraph(graph,sim);
 }
 if(spec.id==='circle'){
  cut=document.createElement('button');cut.type='button';cut.className='btn proj-action';cut.textContent='Cut string';
  cut.addEventListener('click',()=>{
   cutString(sim.state,sim.P);
   if(sim.state.cut)cut.disabled=true;
  });
  legend.after(cut);
 }
 return sim;
}

/* ---------- Challenge: supplied Module 6 examples ---------- */
const GEN=[
 ()=>['A ball is dropped and another is launched horizontally from the same height at the same time. Which lands first?',['They land together','The dropped ball','The launched ball','It depends on the horizontal speed'],0,'Both start with vy = 0 and have ay = −9.8 m/s². Their vertical motions match.'],
 ()=>['A plate leaves a 1.05 m counter horizontally at 0.74 m/s. How long does it take to land?',['0.46 s','1.4 s','0.21 s','0.33 s'],0,'Vertical motion gives t = √(2 × 1.05 ÷ 9.8) ≈ 0.46 s.'],
 ()=>['A plate leaves a 1.05 m counter horizontally at 0.74 m/s. How far from the counter does it land?',['0.34 m','0.46 m','0.74 m','1.05 m'],0,'t = √(2 × 1.05 ÷ 9.8) ≈ 0.463 s. Range = 0.74 × 0.463 ≈ 0.34 m.'],
 ()=>['A ball is launched at 4.5 m/s and 66° above horizontal. How high does it rise above its launch point?',['0.86 m','0.17 m','1.0 m','1.7 m'],0,'vy at launch = 4.5 sin 66°. Rise = vy² ÷ (2 × 9.8) ≈ 0.86 m.'],
 ()=>['A ball is launched at 4.5 m/s and 66° above horizontal. What is its flight time back to its launch height?',['0.84 s','0.42 s','0.37 s','0.92 s'],0,'Time up is (4.5 sin 66°) ÷ 9.8. The return takes the same time, giving about 0.84 s total.'],
 ()=>['Which statement is true at the top of an angled throw?',['vy = 0 while vx is unchanged','vx = 0 while vy is unchanged','Both vx and vy are zero','Both vx and ay are zero'],0,'ax = 0, so vx stays constant. At the top, vy = 0 and ay = −9.8 m/s².'],
 ()=>['A 13 g stopper travels in a circle of radius 0.93 m once every 1.18 s. What is its centripetal acceleration?',['26 m/s²','4.9 m/s²','2.6 m/s²','9.8 m/s²'],0,'ac = 4π²r/T² = 4π² × 0.93 ÷ 1.18² ≈ 26 m/s².'],
 ()=>['A 13 g stopper orbits at radius 0.93 m with a period of 1.18 s. What is the string tension?',['0.34 N','340 N','0.026 N','0.13 N'],0,'Convert 13 g to 0.013 kg. Multiply by ac ≈ 26.37 m/s² to get 0.34 N.'],
 ()=>['A runner moves at 8.8 m/s on a bend of radius 25 m. What is the inward acceleration?',['3.1 m/s²','0.35 m/s²','2.8 m/s²','1.6 m/s²'],0,'ac = v²/r = 8.8² ÷ 25 ≈ 3.1 m/s².'],
 ()=>['The string breaks while a stopper moves in a horizontal circle. Which path does it follow immediately after release?',['A straight line along the tangent','A straight line away from the centre','The same circle','A straight line toward the centre'],0,'The inward force ends. The velocity just before release was tangent to the circle.'],
 // OWN NUMBERS: bus and walking example, with two book-style directions.
 ()=>{const d=pick([1,-1]);return ['A bus moves east at 10 m/s. You walk at 2 m/s '+(d>0?'east':'west')+' relative to the bus. What is your speed relative to the ground?',[(10+2*d)+' m/s east',(10-2*d)+' m/s east','2 m/s east','10 m/s east'],0,'Take east as positive. Add the signed velocities: 10 '+(d>0?'+':'−')+' 2 = '+(10+2*d)+' m/s east.'];},
 ()=>['A marble rolls north at 0.75 m/s on a ferry moving east at 4.0 m/s. What is its velocity relative to the water?',['4.1 m/s at 11° north of east','4.75 m/s at 11° north of east','4.1 m/s at 11° east of north','3.25 m/s east'],0,'Speed = √(4.0² + 0.75²) ≈ 4.1 m/s. From east, tan⁻¹(0.75 ÷ 4.0) ≈ 11° north.']];

function drawAll(){
 if(!C.ink)readColors();
 for(const [id,key,spec] of [['launch','__prLaunch',LAUNCH_SPEC],['circle','__prCircle',CIRCLE_SPEC],['relative','__prRelative',REL_SPEC]]){
  if(tab===id){
   if(!window[key])window[key]=mountLab($('#p-'+id),spec);
   window[key].setActive(true);
  }else window[key]?.setActive(false);
 }
}
LAB.reset=()=>{
 if(tab==='chal'){score=0;tries=0;$('#score').textContent='Score 0 / 0';nextQ()}
 else window[{launch:'__prLaunch',circle:'__prCircle',relative:'__prRelative'}[tab]]?.goBeat(0);
};
addEventListener('resize',drawAll);
readColors();nextQ();themeLabel();drawAll();
