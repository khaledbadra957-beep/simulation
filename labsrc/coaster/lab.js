/* =========================================================
   ROLLER COASTER — energy and its conservation (Inspire Physics M10)
   GPE = mgh (from the reference level), KE = ½mv², friction turns mechanical energy into thermal energy.
   Track: smooth cosine hills through knots; the cart moves along the track: a = −g·sinθ − μ·g·cosθ·sign(v).
   ========================================================= */
const g=9.8, XEND=100;
function knots(P){return [[0,P.H],[8,P.H],[28,0],[48,P.h2],[66,0],[80,6],[92,0],[XEND,0]]}
function buildTrack(P){const K=knots(P),dx=.05,n=Math.round(XEND/dx)+1,X=new Float32Array(n),Y=new Float32Array(n),D=new Float32Array(n),S=new Float32Array(n);
 for(let i=0;i<n;i++){const x=i*dx;let k=0;while(k<K.length-2&&x>K[k+1][0])k++;const [x0,y0]=K[k],[x1,y1]=K[k+1],t=(x-x0)/(x1-x0);
  X[i]=x;Y[i]=y0+(y1-y0)*(1-Math.cos(Math.PI*t))/2;D[i]=(y1-y0)*Math.PI*Math.sin(Math.PI*t)/(2*(x1-x0));if(i)S[i]=S[i-1]+Math.hypot(dx,Y[i]-Y[i-1])}
 return {X,Y,D,S,n,L:S[n-1],ver:Math.random()}}
function atS(T,s){s=Math.max(0,Math.min(T.L,s));let lo=0,hi=T.n-1;while(hi-lo>1){const m=(lo+hi)>>1;if(T.S[m]<s)lo=m;else hi=m}const f=(s-T.S[lo])/((T.S[hi]-T.S[lo])||1);
 return {x:T.X[lo]+(T.X[hi]-T.X[lo])*f,y:T.Y[lo]+(T.Y[hi]-T.Y[lo])*f,d:T.D[lo]+(T.D[hi]-T.D[lo])*f}}
function place(S){const p=atS(S.T,S.s);S.x=p.x;S.y=p.y;S.d=p.d;S.e=.5*S.v*S.v+g*p.y;if(!S.ride)S.ride=[p.x,p.y]}
function sAtX(T,x){const i=Math.max(0,Math.min(T.n-1,Math.round(x/.05)));return T.S[i]}
const RC={
 init(P){const T=buildTrack(P),S={T,s:sAtX(T,8),v:.6,lost:0,t:0,ride:null};place(S);return S},
 onParam(id,v,S,P){if(id==='H'||id==='h2'){const x=atS(S.T,S.s).x;S.T=buildTrack(P);S.s=sAtX(S.T,x);place(S)}},
 act(a,S,P){S.lost=0;S.T=buildTrack(P);if(a==='bottom'){S.s=sAtX(S.T,28);S.v=Math.sqrt(2*g*P.H)}if(a==='hill2'){S.s=sAtX(S.T,48);S.v=Math.sqrt(Math.max(.36,2*g*(P.H-P.h2)))}if(a==='start'){S.s=sAtX(S.T,8);S.v=.6}S.ride=null;place(S)},
 step(dt,P,S,snd){const T=S.T,n=8,h=dt/n;S.t+=dt;
  for(let k=0;k<n;k++){const p=atS(T,S.s),th=Math.atan(p.d),sn=Math.sin(th),cs=Math.cos(th),fr=P.mu*g*cs;
   if(Math.abs(S.v)<.02&&Math.abs(g*sn)<=fr){S.v=0;continue}
   const w=fr*Math.abs(S.v)*h;S.e-=w;S.lost+=w;S.v+=(-g*sn-fr*Math.sign(S.v||-sn))*h;S.s+=S.v*h;
   if(S.s<=0){S.s=0;const l=.5*S.v*S.v*.91;S.e-=l;S.lost+=l;S.v=Math.abs(S.v)*.3}
   if(S.s>=T.L-.5){S.s=T.L-.5;const l=.5*S.v*S.v*.84;S.e-=l;S.lost+=l;S.v=-Math.abs(S.v)*.4;if(snd)snd.blip(160,.12,.05)}
   const q=atS(T,S.s),v2=2*(S.e-g*q.y);if(v2>.04)S.v=(S.v<0?-1:1)*Math.sqrt(v2)}
  const p=atS(T,S.s);S.x=p.x;S.y=p.y;S.d=p.d;
  if(!S.ride)S.ride=[p.x,p.y];const kf=1-Math.exp(-dt*6);S.ride[0]+=(p.x-S.ride[0])*kf;S.ride[1]+=(p.y-S.ride[1])*kf;
  if(snd&&Math.abs(S.v)>1&&Math.random()<Math.abs(S.v)*dt*.6)snd.blip(220+Math.abs(S.v)*12,.03,.015)},
 E(S,P){const p=atS(S.T,S.s),ke=.5*P.m*S.v*S.v,pe=P.m*g*(p.y-P.ref),Eth=P.m*S.lost;return {ke,pe,th:Eth,me:ke+pe,tot:ke+pe+Eth,h:p.y}},
 readout(S,P,L){const e=RC.E(S,P),ar=L==='ar',k=v=>(v/1000).toFixed(1)+' kJ';
  return [[ar?'الارتفاع':'Height',e.h.toFixed(1)+' m'],[ar?'السرعة':'Speed',Math.abs(S.v).toFixed(1)+' m/s'],[ar?'الطاقة الحركية KE':'Kinetic energy KE',k(e.ke)],[ar?'طاقة الوضع GPE':'Potential energy GPE',k(e.pe)],
   [ar?'الطاقة الحرارية':'Thermal energy',k(e.th)],[ar?'الطاقة الكلية':'Total energy',k(e.tot)],[ar?'الطاقة الميكانيكية KE+GPE':'Mechanical KE + GPE',k(e.me)],[ar?'كتلة العربة':'Cart mass',P.m+' kg']]},
 hud(x,V,C,S,P,L,hi){const e=RC.E(S,P),ar=L==='ar',sm=V.w<560,W=sm?Math.min(190,V.w*.52):Math.min(260,V.w*.42),Hh=sm?Math.min(90,V.h*.26):Math.min(150,V.h*.32),x0=10,y0=10,mono='"IBM Plex Mono",monospace';
  x.save();x.globalAlpha=.92;x.fillStyle=C.surface||'#fff';x.strokeStyle=C.line;x.lineWidth=1;x.beginPath();x.roundRect?x.roundRect(x0,y0,W,Hh+44,10):x.rect(x0,y0,W,Hh+44);x.fill();x.stroke();x.globalAlpha=1;
  const mx=Math.max(e.tot,e.ke+Math.max(0,e.pe),1),bars=[[ar?'حركية':'KE',e.ke,C.a||'#2F6FD0'],[ar?'وضع':'GPE',e.pe,C.prod||'#1E8A55'],[ar?'حرارية':'Thermal',e.th,C.hot||'#D9534F'],[ar?'الكلية':'Total',e.tot,C.ink]];
  const bw=(W-24)/4;bars.forEach((b,i)=>{const bx=x0+12+i*bw,hgt=Math.max(0,b[1])/mx*Hh,by=y0+12+Hh-hgt;
   x.fillStyle=b[2];if(i===3){x.strokeStyle=b[2];x.lineWidth=2;x.strokeRect(bx+3,by,bw-10,hgt)}else x.fillRect(bx+3,by,bw-10,hgt);
   let fs=sm?11:12;x.font='700 '+fs+'px '+(ar?'system-ui':mono);while(fs>8&&x.measureText(b[0]).width>bw-2){fs--;x.font='700 '+fs+'px '+(ar?'system-ui':mono)}
   x.fillStyle=C.ink;x.textAlign='center';x.fillText(b[0],bx+bw/2-2,y0+Hh+28);
   x.font='600 11px '+mono;x.fillStyle=C.muted;x.fillText((b[1]/1000).toFixed(0),bx+bw/2-2,y0+Hh+41)});
  x.textAlign='right';x.fillStyle=C.muted;x.font='600 10px '+mono;x.fillText('kJ',x0+W-6,y0+12);
  x.textAlign='left';x.font='700 '+(sm?13:15)+'px '+mono;x.fillStyle=C.ink;const tx=x0+W+10;x.fillText(Math.abs(S.v).toFixed(1)+' m/s',tx,y0+18);x.fillText(e.h.toFixed(1)+' m',tx,y0+37);x.restore()},
 draw2d(x,V,C,S,P,hi){const T=S.T,pad=20,sc=Math.min((V.w-2*pad)/XEND,(V.h-200)/34),ox=pad,oy=V.h-40,X=v=>ox+v*sc,Y=v=>oy-v*sc;
  x.fillStyle=alpha2(C.ink,.06);x.fillRect(0,oy,V.w,V.h-oy);
  x.strokeStyle=hi==='ref'?C.accent:alpha2(C.prod||'#1E8A55',.7);x.setLineDash([6,5]);x.lineWidth=hi==='ref'?3:1.5;x.beginPath();x.moveTo(X(0),Y(P.ref));x.lineTo(X(XEND),Y(P.ref));x.stroke();x.setLineDash([]);
  x.strokeStyle=alpha2(C.muted,.5);x.lineWidth=1;for(let xx=4;xx<XEND;xx+=4){const i=Math.round(xx/.05);x.beginPath();x.moveTo(X(xx),oy);x.lineTo(X(xx),Y(T.Y[i]));x.stroke()}
  x.strokeStyle=hi==='track'?C.accent:C.ink;x.lineWidth=hi==='track'?5:3.5;x.beginPath();for(let i=0;i<T.n;i+=4){i?x.lineTo(X(T.X[i]),Y(T.Y[i])):x.moveTo(X(T.X[i]),Y(T.Y[i]))}x.stroke();
  const p=atS(T,S.s),th=Math.atan(p.d);x.save();x.translate(X(p.x),Y(p.y));x.rotate(-th);x.fillStyle=C.accent;x.strokeStyle=hi==='cart'?C.brass:C.ink;x.lineWidth=hi==='cart'?3:1.5;x.fillRect(-16,-18,32,14);x.strokeRect(-16,-18,32,14);
  x.fillStyle=C.ink;[-9,9].forEach(w=>{x.beginPath();x.arc(w,-3,4,0,6.3);x.fill()});x.restore();
  x.fillStyle=C.muted;x.font='600 11px "IBM Plex Mono",monospace';x.textAlign='center';[[8,P.H],[48,P.h2],[80,6]].forEach(k=>x.fillText(k[1]+' m',X(k[0]),Y(k[1])-14))},
 three:null};
function alpha2(c,a){const s=(c||'#888').trim().replace('#','');if(!/^[0-9a-f]{6}$/i.test(s))return c;const n=parseInt(s,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}

/* ---------- 3D ---------- */
const G3={};
function trackMeshes(TH,scene,S){(G3.trk||[]).forEach(m=>{scene.remove(m);m.geometry.dispose()});G3.trk=[];const T=S.T,pts=[];for(let i=0;i<T.n;i+=20)pts.push(new TH.Vector3(T.X[i],T.Y[i],0));
 const curve=new TH.CatmullRomCurve3(pts);[-.7,.7].forEach(z=>{const tg=new TH.TubeGeometry(curve,500,.13,6,false);tg.translate(0,0,z);const m=new TH.Mesh(tg,G3.rail);scene.add(m);G3.trk.push(m)});
 const sl=new TH.TubeGeometry(curve,500,.05,4,false);const spine=new TH.Mesh(sl,G3.rail);spine.position.y=-.35;scene.add(spine);G3.trk.push(spine);
 const cnt=Math.floor(XEND/4),cyl=new TH.CylinderGeometry(.12,.16,1,6),im=new TH.InstancedMesh(cyl,G3.sup,cnt*2),m4=new TH.Matrix4();let k=0;
 for(let xx=4;xx<XEND;xx+=4){const y=T.Y[Math.round(xx/.05)];[-.7,.7].forEach(z=>{if(y>.4){m4.makeScale(1,y,1);m4.setPosition(xx,y/2,z)}else m4.makeScale(0,0,0);im.setMatrixAt(k++,m4)})}
 scene.add(im);G3.trk.push(im);G3.ver=T.ver}
RC.three={fov:m=>m==='ride'?75:48,
 build(TH,scene,S,C){scene.add(new TH.HemisphereLight(0xffffff,0x667766,.75));const dl=new TH.DirectionalLight(0xffffff,.7);dl.position.set(40,60,50);scene.add(dl);
  G3.rail=new TH.MeshStandardMaterial({color:0x8a2e2e,metalness:.3,roughness:.5});G3.sup=new TH.MeshStandardMaterial({color:0x9aa3a8,roughness:.8});
  G3.ground=new TH.Mesh(new TH.PlaneGeometry(240,120),new TH.MeshStandardMaterial({color:0x8fb07a,roughness:1}));G3.ground.rotation.x=-Math.PI/2;G3.ground.position.set(50,-.02,0);scene.add(G3.ground);
  G3.ref=new TH.Mesh(new TH.PlaneGeometry(XEND,4),new TH.MeshBasicMaterial({color:0x1e8a55,transparent:true,opacity:.18,side:TH.DoubleSide,depthWrite:false}));G3.ref.rotation.x=-Math.PI/2;scene.add(G3.ref);
  const cart=new TH.Group(),body=new TH.Mesh(new TH.BoxGeometry(2.6,1,1.8),new TH.MeshStandardMaterial({color:0x0a6a88,roughness:.4}));body.position.y=.85;cart.add(body);
  const seat=new TH.Mesh(new TH.BoxGeometry(.9,.9,1.6),new TH.MeshStandardMaterial({color:0x13232b}));seat.position.set(-.6,1.5,0);cart.add(seat);
  const wg=new TH.CylinderGeometry(.28,.28,.2,12),wm=new TH.MeshStandardMaterial({color:0x222222});[[-.9,.7],[.9,.7],[-.9,-.7],[.9,-.7]].forEach(([a,b])=>{const w=new TH.Mesh(wg,wm);w.rotation.x=Math.PI/2;w.position.set(a,.3,b);cart.add(w)});
  G3.cart=cart;G3.body=body;scene.add(cart);trackMeshes(TH,scene,S);
  scene.fog=null},
 update(TH,S,P,C,hi,cm){const sc=G3.cart.parent;if(G3.ver!==S.T.ver)trackMeshes(TH,sc,S);const p=atS(S.T,S.s);G3.cart.position.set(p.x,p.y,0);G3.cart.rotation.z=Math.atan(p.d);G3.cart.visible=cm!=='ride';
  G3.body.material.color.set(hi==='cart'?(C.brass||'#B8913A'):'#0A6A88');G3.rail.color.set(hi==='track'?(C.accent||'#0A6A88'):'#8a2e2e');
  G3.ref.position.set(XEND/2,P.ref+.02,0);G3.ref.material.opacity=hi==='ref'?.45:.16;G3.ground.material.color.set(C.dark?'#3c4a3a':'#a9c495')},
 observer:{pos:[50,32,95],look:[50,9,0]},
 zoom(S){const p=atS(S.T,S.s);return {pos:[p.x-7,p.y+5,11],look:[p.x,p.y+1,0]}},
 ride(S){const r=S.ride||[S.x,S.y],dir=S.v<-.05?-1:1,q=atS(S.T,S.s+dir*6);return {pos:[r[0],r[1]+2.1,0],look:[q.x,q.y+1.6,0]}}};

/* ---------- story ---------- */
const RC_SPEC={id:'rc',lang:'en',cam:'ride',ui:{en:{ride:'Ride in the cart'},ar:{ride:'اركب العربة'}},title:{en:'Roller coaster',ar:'قطار الملاهي'},
 alt:{en:'A roller coaster track with a cart. Bars show kinetic, potential and thermal energy.',ar:'مسار قطار ملاهٍ مع عربة وأعمدة للطاقة.'},
 params:[{id:'H',hero:true,label:{en:'Start height',ar:'ارتفاع البداية'},min:10,max:30,step:1,value:20,unit:'m'},
  {id:'h2',label:{en:'Second hill',ar:'التل الثاني'},min:5,max:30,step:1,value:15,unit:'m'},
  {id:'m',label:{en:'Cart mass',ar:'كتلة العربة'},min:100,max:1000,step:50,value:500,unit:'kg'},
  {id:'mu',label:{en:'Friction (μ)',ar:'الاحتكاك (μ)'},min:0,max:.1,step:.01,value:0,fmt:(v,L)=>v?v.toFixed(2):(L==='ar'?'بلا احتكاك':'none')},
  {id:'ref',label:{en:'Reference level',ar:'مستوى الإسناد'},min:0,max:10,step:1,value:0,fmt:(v,L)=>v?v+' m':(L==='ar'?'الأرض (0 m)':'ground (0 m)')}],
 elements:[{id:'cart',label:{en:'Cart (you)',ar:'العربة (أنت)'},note:{en:'You ride in it. Its speed gives KE = ½mv².',ar:'أنت تركب فيها. سرعتها تعطي KE = ½mv².'}},
  {id:'track',label:{en:'Track',ar:'المسار'},note:{en:'Its height gives GPE = mgh. With friction it warms up.',ar:'ارتفاعه يعطي GPE = mgh. ومع الاحتكاك يسخن.'}},
  {id:'ref',label:{en:'Reference level',ar:'مستوى الإسناد'},note:{en:'Where h = 0. Moving it changes GPE values but not the changes in energy.',ar:'حيث h = 0. تغييره يغيّر قيم GPE لكن لا يغيّر التغير في الطاقة.'}}],
 beats:[
  {label:{en:'You are in the cart, 20 m up',ar:'أنت في العربة على ارتفاع 20 m'},cam:'ride',reset:true,set:{H:20,h2:15,m:500,mu:0,ref:0},act:'start',play:false,focus:'cart',
   caption:{en:'The cart is almost at rest, so nearly all its energy is gravitational potential energy: GPE = mgh = 500 × 9.8 × 20 = 98 kJ. Press Play or Next.',ar:'العربة تكاد تكون ساكنة، فكل طاقتها تقريبًا طاقة وضع: GPE = mgh = 500 × 9.8 × 20 = 98 kJ. اضغط تشغيل أو التالي.'}},
  {label:{en:'Down the hill: GPE turns into KE',ar:'نزول التل: طاقة الوضع تتحول إلى حركية'},cam:'ride',play:true,
   caption:{en:'As you drop, the green GPE bar shrinks and the blue KE bar grows. The total stays the same: mechanical energy is conserved when there is no friction.',ar:'كلما نزلت يصغر عمود طاقة الوضع ويكبر عمود الطاقة الحركية. يبقى المجموع ثابتًا: الطاقة الميكانيكية محفوظة عند غياب الاحتكاك.'}},
  {label:{en:'At the bottom: all KE',ar:'في القاع: كلها طاقة حركية'},cam:'zoom',act:'bottom',play:false,
   caption:{en:'At h = 0 all 98 kJ is KE: ½mv² = mgh, so v = √(2gh) = √(2 × 9.8 × 20) = 19.8 m/s. The mass cancels: a heavy and a light cart reach the same speed.',ar:'عند h = 0 تصبح كل الـ 98 kJ طاقة حركية: ½mv² = mgh، إذن v = √(2gh) = √(2 × 9.8 × 20) = 19.8 m/s. الكتلة تُختصر: العربة الثقيلة والخفيفة تصلان إلى السرعة نفسها.'}},
  {label:{en:'Over the 15 m hill',ar:'فوق التل ذي 15 m'},cam:'observer',act:'hill2',play:true,
   caption:{en:'At the top of the second hill GPE = mgh = 73.5 kJ, so KE = 98 − 73.5 = 24.5 kJ and the cart still moves (9.9 m/s). Make the second hill 21 m: can the cart get over it?',ar:'في قمة التل الثاني GPE = 73.5 kJ، إذن KE = 98 − 73.5 = 24.5 kJ وما زالت العربة تتحرك (9.9 m/s). اجعل التل الثاني 21 m: هل تعبره العربة؟'}},
  {label:{en:'Turn on friction',ar:'شغّل الاحتكاك'},cam:'observer',reset:true,set:{mu:.05},act:'start',play:true,focus:'track',
   caption:{en:'Friction turns some mechanical energy into thermal energy (red bar). KE + GPE goes down, so the cart can no longer climb as high. The total energy (outline bar) is still the same: energy is not lost, it warms the track and wheels.',ar:'يحوّل الاحتكاك جزءًا من الطاقة الميكانيكية إلى طاقة حرارية (العمود الأحمر). يقل مجموع KE + GPE فلا تصعد العربة بالارتفاع نفسه. الطاقة الكلية (العمود المفرَّغ) ثابتة: الطاقة لا تفنى، بل تسخّن المسار والعجلات.'}}],
 module:RC};

/* ---------- challenge (book examples) ---------- */
const GEN=[
 ()=>{const m=pick([18.0,22.0,25.0]),h1=pick([13.3,12.0,15.0]),h2=pick([6.0,5.0,4.0]),v=Math.sqrt(2*g*(h1-h2));return [`A ${m.toFixed(1)}-kg tree limb is ${h1} m above the ground. It falls onto a roof ${h2.toFixed(1)} m above the ground. How fast is it moving when it hits the roof? (no air resistance)`,uniq(v,[2*g*(h1-h2),Math.sqrt(2*g*h1),Math.sqrt(g*(h1-h2))],' m/s'),0,`Energy is conserved: ½mv² = mgΔh, so v = √(2gΔh) = √(2 × 9.8 × ${(h1-h2).toFixed(1)}) = ${sf(v)} m/s. The mass cancels.`]},
 ()=>{const m=pick([7.30,6.00,5.50]),a=.610,b=1.12,d=m*g*(b-a);return [`You lift a ${m.toFixed(2)}-kg bowling ball from a rack ${a} m above the floor to your shoulder, ${b} m above the floor. By how much does the GPE of the ball–Earth system increase?`,uniq(d,[m*g*b,m*g*a,m*(b-a)],' J'),0,`ΔGPE = mgΔh = ${m.toFixed(2)} × 9.8 × (${b} − ${a}) = ${sf(d)} J.`]},
 ()=>{const h=pick([10,15,20,25,30]),v=Math.sqrt(2*g*h);return [`A roller-coaster cart starts almost at rest at the top of a ${h} m hill. With no friction, how fast is it at the bottom (h = 0)?`,uniq(v,[2*g*h,g*h,Math.sqrt(g*h)],' m/s'),0,`½mv² = mgh → v = √(2gh) = √(2 × 9.8 × ${h}) = ${sf(v)} m/s.`]},
 ()=>{const v=pick([12,14,16,18]),h=v*v/(2*g);return [`A cart moves at ${v} m/s at the bottom of a track. With no friction, how high can it climb?`,uniq(h,[v/(2*g),v*v/g,v*v*2/g],' m'),0,`mgh = ½mv² → h = v²/(2g) = ${v}² ÷ (2 × 9.8) = ${sf(h)} m.`]},
 ()=>{const m=pick([400,500,600]),h=pick([15,20,25]),E=m*g*h/1000;return [`A ${m}-kg cart is ${h} m above the ground. What is its GPE, with the ground as the reference level?`,uniq(E,[m*h/1000,.5*m*h/1000,m*g*h],' kJ'),0,`GPE = mgh = ${m} × 9.8 × ${h} = ${sf(m*g*h)} J = ${sf(E)} kJ.`]},
 ()=>{const N=10.0,h=2.00;return [`A 10.0-N bowling ball is dropped from 2.00 m. What is its kinetic energy halfway down (1.00 m above the ground)?`,uniq(10,[20,5,0],' J'),0,`At the start ME = GPE = 10.0 N × 2.00 m = 20.0 J. Halfway, GPE = 10.0 J, so KE = 20.0 − 10.0 = 10.0 J.`]},
 ()=>['With friction, what happens to the total energy of the cart, track and air?',['It stays the same; some becomes thermal energy','It decreases','It increases','It becomes zero at the top'],0,'Energy is never lost. Friction turns mechanical energy into thermal energy, so KE + GPE drops but the total stays the same.'],
 ()=>['Two carts, 300 kg and 600 kg, roll down the same frictionless hill from rest. Which is faster at the bottom?',['Same speed','The 600-kg cart','The 300-kg cart','It depends on the reference level'],0,'v = √(2gh): the mass cancels, so both reach the same speed. The heavier cart has twice the KE.'],
 ()=>['You move the reference level from the ground up to 5 m. What changes?',['The GPE values, but not the changes in GPE','The speed at the bottom','The total change in energy','Nothing at all'],0,'GPE depends on where h = 0, but differences in GPE (and the speeds) do not.']];

/* ---------- draw, start ---------- */
function drawAll(){if(!C.ink)readColors();if(tab==='ride'){if(!window.__rc)window.__rc=SimKit.mount($('#p-ride'),RC_SPEC);__rc.setActive(true)}else if(window.__rc)__rc.setActive(false)}
addEventListener('resize',drawAll);
readColors();nextQ();themeLabel();drawAll();
