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
 /* the energy chart: the same scale and bars as on the homepage (ruler on the left, kJ), with thermal energy added */
 hud(x,V,C,S,P,L,hi){if(RC.gFor!==C.ink){RC.gFor=C.ink;RC.green=getComputedStyle(document.documentElement).getPropertyValue('--prod').trim()||'#0E6B3C'}
  const e=RC.E(S,P),ar=L==='ar',sm=V.w<560,big=V.w>1300,F='Rubik,Arial,sans-serif',ink=C.ink,W=sm?204:big?400:320,Hb=sm?64:big?150:112,fs=sm?13:big?20:16,ns=sm?15:big?26:21,x0=0,y0=0,L0=sm?32:big?58:46;
  const mx=Math.max(e.tot,e.ke+Math.max(0,e.pe),1),raw=mx/1000,p10=Math.pow(10,Math.floor(Math.log10(raw))),top=[1,2,2.5,5,10].map(k=>k*p10).find(k=>k>=raw*.98)*1000;
  x.save();x.globalAlpha=.94;x.fillStyle=C.surface||'#fff';x.fillRect(x0,y0,W,Hb+ns+fs+(sm?26:38));x.globalAlpha=1;
  const by=y0+(sm?14:20)+Hb,sx0=x0+L0;x.strokeStyle=x.fillStyle=ink;x.lineWidth=2;x.beginPath();x.moveTo(sx0,by-Hb);x.lineTo(sx0,by);for(let i=0;i<=10;i++){const ty=by-Hb*i/10;x.moveTo(sx0-(i%5?5:10),ty);x.lineTo(sx0,ty)}x.stroke();
  x.textAlign='right';x.textBaseline='middle';x.font='500 '+(sm?11:big?16:14)+'px '+F;[0,.5,1].forEach(k=>x.fillText(String(+(top*k/1000).toPrecision(3)),sx0-(sm?12:14),by-Hb*k));x.textBaseline='alphabetic';
  const bars=[[ar?'حركية':'KE',e.ke,C.a||'#1649B8'],[ar?'وضع':'GPE',e.pe,RC.green],[ar?'حرارية':sm?'Heat':'Thermal',e.th,C.hot||'#C9252D'],[ar?'الكلية':'Total',e.tot,ink]],gap=sm?6:12,bw=(W-L0-gap*5)/4;
  bars.forEach((b,i)=>{const bx=sx0+gap+i*(bw+gap),h=Math.max(0,b[1])/top*Hb;x.fillStyle=b[2];x.fillRect(bx,by-h,bw,h);
   x.fillStyle=ink;x.textAlign='left';let n=ns;const t=(b[1]/1000).toFixed(raw>=100?0:1);x.font='700 '+n+'px '+F;while(n>10&&x.measureText(t).width>bw+gap-3){n--;x.font='700 '+n+'px '+F}x.fillText(t,bx,by+ns+2);
   let f=fs;x.font='500 '+f+'px '+F;while(f>9&&x.measureText(b[0]).width>bw+gap-3){f--;x.font='500 '+f+'px '+F}x.fillText(b[0],bx,by+ns+fs+6)});
  // speed and height, big: read from the back of the class
  const q=[Math.abs(S.v).toFixed(1)+' m/s',e.h.toFixed(1)+' m'],qs=sm?18:big?38:29;x.font='700 '+qs+'px '+F;const qw=Math.max(x.measureText('19.8 m/s').width,x.measureText(q[0]).width)+(sm?16:28);
  x.globalAlpha=.94;x.fillStyle=C.surface||'#fff';x.fillRect(W-1,y0,qw+1,Hb+ns+fs+(sm?26:38));x.globalAlpha=1;x.fillStyle=ink;x.textAlign='left';x.fillText(q[0],W+(sm?8:14),y0+qs*1.18);x.fillText(q[1],W+(sm?8:14),y0+qs*2.3);x.restore()},
 draw2d(x,V,C,S,P,hi){const T=S.T,pad=20,sc=Math.min((V.w-2*pad)/XEND,(V.h-200)/34),ox=pad,oy=V.h-40,X=v=>ox+v*sc,Y=v=>oy-v*sc;
  x.fillStyle=alpha2(C.ink,.06);x.fillRect(0,oy,V.w,V.h-oy);
  x.strokeStyle=hi==='ref'?C.accent:alpha2(C.prod||'#1E8A55',.7);x.setLineDash([6,5]);x.lineWidth=hi==='ref'?3:1.5;x.beginPath();x.moveTo(X(0),Y(P.ref));x.lineTo(X(XEND),Y(P.ref));x.stroke();x.setLineDash([]);
  x.strokeStyle=alpha2(C.muted,.5);x.lineWidth=1;for(let xx=4;xx<XEND;xx+=4){const i=Math.round(xx/.05);x.beginPath();x.moveTo(X(xx),oy);x.lineTo(X(xx),Y(T.Y[i]));x.stroke()}
  x.strokeStyle=hi==='track'?C.accent:C.ink;x.lineWidth=hi==='track'?5:3.5;x.beginPath();for(let i=0;i<T.n;i+=4){i?x.lineTo(X(T.X[i]),Y(T.Y[i])):x.moveTo(X(T.X[i]),Y(T.Y[i]))}x.stroke();
  const p=atS(T,S.s),th=Math.atan(p.d);x.save();x.translate(X(p.x),Y(p.y));x.rotate(-th);x.fillStyle='#D0202A';x.strokeStyle=hi==='cart'?C.brass:C.ink;x.lineWidth=hi==='cart'?3:1.5;x.fillRect(-16,-18,32,14);x.strokeRect(-16,-18,32,14);
  x.fillStyle=C.ink;[-9,9].forEach(w=>{x.beginPath();x.arc(w,-3,4,0,6.3);x.fill()});x.restore();
  x.fillStyle=C.muted;x.font='600 14px Rubik,Arial,sans-serif';x.textAlign='center';[[8,P.H],[48,P.h2],[80,6]].forEach(k=>x.fillText(k[1]+' m',X(k[0]),Y(k[1])-14))},
 three:null};
function alpha2(c,a){const s=(c||'#888').trim().replace('#','');if(!/^[0-9a-f]{6}$/i.test(s))return c;const n=parseInt(s,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}

/* ---------- 3D ----------
   Realistic look (Dec 2026): steel tube rails on cross-ties and a box spine, steel supports on concrete footings with bracing,
   a rounded cart with seat, lap bar and wheel bogies (running, up-stop and side wheels), grass, sky, trees, soft shadows.
   Everything is built in code (look3d.js): no model or image files. Same colours as on the homepage: red cart, steel track, green reference level; a part you point at turns yellow. */
const G3={};
function trackFrame(T,i){const d=T.D[i],n=Math.hypot(1,d);return {x:T.X[i],y:T.Y[i],tx:1/n,ty:d/n,nx:-d/n,ny:1/n}}
function trackMeshes(TH,scene,S){(G3.trk||[]).forEach(m=>{scene.remove(m);m.geometry.dispose();if(m.dispose)m.dispose()});G3.trk=[];const T=S.T,add=m=>{m.castShadow=true;m.receiveShadow=true;scene.add(m);G3.trk.push(m);return m};
 const rail=[],spine=[];for(let i=0;i<T.n;i+=20){const f=trackFrame(T,i);rail.push(new TH.Vector3(f.x,f.y,0));spine.push(new TH.Vector3(f.x-.38*f.nx,f.y-.38*f.ny,0))}
 const curve=new TH.CatmullRomCurve3(rail),sc=new TH.CatmullRomCurve3(spine),segs=700;
 [-.7,.7].forEach(z=>{const tg=new TH.TubeGeometry(curve,segs,.11,10,false);tg.translate(0,0,z);add(new TH.Mesh(tg,G3.rail))});
 add(new TH.Mesh(new TH.TubeGeometry(sc,segs,.2,8,false),G3.rail));
 // cross-ties every 0.9 m along the track, each with two braces down to the spine
 const len=curve.getLength(),nt=Math.floor(len/.9),m4=new TH.Matrix4(),Zv=new TH.Vector3(0,0,1),tie=[],bl=[],br=[];
 for(let k=0;k<=nt;k++){const u=k/nt,p=curve.getPointAt(u),t=curve.getTangentAt(u),up=new TH.Vector3().crossVectors(Zv,t).normalize();m4.makeBasis(t,up,Zv);m4.setPosition(p.x,p.y,0);tie.push(m4.clone())}
 const inst=(geo,mat,list)=>{const im=new TH.InstancedMesh(geo,mat,list.length);list.forEach((q,i)=>im.setMatrixAt(i,q));im.instanceMatrix.needsUpdate=true;return add(im)};
 const tg=new TH.BoxGeometry(.12,.1,1.62);tg.translate(0,-.12,0);inst(tg,G3.steel,tie);
 [-1,1].forEach(sd=>{const a=Math.atan2(.27,.66),g=new TH.BoxGeometry(.07,.07,Math.hypot(.66,.27));g.rotateX(-sd*a);g.translate(0,-.27,sd*.36);inst(g,G3.steel,tie)});
 // supports every 4 m: two steel columns on concrete footings, a cross-beam under the spine, bracing on tall ones
 const col=[],foot=[],beam=[];
 for(let xx=4;xx<XEND;xx+=4){const i=Math.round(xx/.05),f=trackFrame(T,i),top=f.y-.55;if(top<.5)continue;
  [-.7,.7].forEach(z=>{m4.makeScale(1,top,1);m4.setPosition(xx,top/2,z);col.push(m4.clone());m4.makeTranslation(xx,.12,z);foot.push(m4.clone())});
  beam.push(Look3D.beam(TH,new TH.Matrix4(),[xx,top,-.85],[xx,top,.85],.16));
  beam.push(Look3D.beam(TH,new TH.Matrix4(),[xx,top,0],[f.x-.5*f.nx,f.y-.5*f.ny,0],.14));
  for(let y=2.6;y<top-.8;y+=2.6){beam.push(Look3D.beam(TH,new TH.Matrix4(),[xx,y,-.7],[xx,y,.7],.08));const sd=(Math.round(y/2.6)%2)?1:-1;
   beam.push(Look3D.beam(TH,new TH.Matrix4(),[xx,y-2.6,-.7*sd],[xx,y,.7*sd],.07))}}
 if(col.length){inst(new TH.CylinderGeometry(.12,.15,1,10),G3.sup,col);inst(new TH.BoxGeometry(.7,.25,.7),G3.conc,foot);inst(new TH.BoxGeometry(1,1,1),G3.sup,beam)}
 G3.ver=T.ver}
function cartModel(TH){const cart=new TH.Group(),paint=new TH.MeshStandardMaterial({color:0xd0202a,metalness:.35,roughness:.28}),dark=new TH.MeshStandardMaterial({color:0x13232b,roughness:.7}),
  chrome=new TH.MeshStandardMaterial({color:0xd0d6dc,metalness:.95,roughness:.18}),iron=new TH.MeshStandardMaterial({color:0x2b3136,metalness:.6,roughness:.45}),tyre=new TH.MeshStandardMaterial({color:0x222222,roughness:.85});
 const s=new TH.Shape();s.moveTo(-1.25,.45);s.lineTo(1.05,.45);s.quadraticCurveTo(1.42,.48,1.42,.85);s.quadraticCurveTo(1.4,1.22,1.05,1.28);s.lineTo(.45,1.18);s.quadraticCurveTo(.25,1.02,0,1);s.lineTo(-1,1);s.quadraticCurveTo(-1.28,1.02,-1.3,.8);s.lineTo(-1.3,.55);s.quadraticCurveTo(-1.3,.45,-1.25,.45);
 const bg=new TH.ExtrudeGeometry(s,{depth:1.6,bevelEnabled:true,bevelThickness:.08,bevelSize:.08,bevelSegments:3,curveSegments:10});bg.translate(0,0,-.8);const body=new TH.Mesh(bg,paint);cart.add(body);
 const box=(w,h,d,m,x,y,z)=>{const b=new TH.Mesh(new TH.BoxGeometry(w,h,d),m);b.position.set(x,y,z);cart.add(b);return b};
 box(.7,.16,1.4,dark,-.45,1.06,0);box(.2,.9,1.4,dark,-.82,1.45,0);box(.18,.32,.9,dark,-.86,2.02,0);   // seat, back, headrest
 box(2.5,.16,1.2,iron,0,.33,0);[-1.32,1.5].forEach(x=>box(.1,.12,1.5,chrome,x,.62,0));                 // chassis, bumpers
 const bar=new TH.Mesh(new TH.CylinderGeometry(.045,.045,1.3,10),chrome);bar.rotation.x=Math.PI/2;bar.position.set(.12,1.38,0);cart.add(bar);   // lap bar
 [-.55,.55].forEach(z=>{const p=new TH.Mesh(new TH.CylinderGeometry(.04,.04,.4,8),chrome);p.position.set(.3,1.2,z);p.rotation.z=.5;cart.add(p)});
 const wr=new TH.CylinderGeometry(.2,.2,.14,18),wu=new TH.CylinderGeometry(.12,.12,.12,14),hub=new TH.CylinderGeometry(.08,.08,.16,10);
 [-.9,.9].forEach(x=>[-1,1].forEach(sd=>{const z=.7*sd;box(.46,.72,.1,iron,x,.02,1.05*sd);                                            // bogie plate outside the rail
  const run=new TH.Mesh(wr,tyre);run.rotation.x=Math.PI/2;run.position.set(x,.33,z);cart.add(run);const h=new TH.Mesh(hub,chrome);h.rotation.x=Math.PI/2;h.position.set(x,.33,z);cart.add(h);   // running wheel on top
  const up=new TH.Mesh(wu,tyre);up.rotation.x=Math.PI/2;up.position.set(x,-.25,z);cart.add(up);                                         // up-stop wheel under the rail
  const side=new TH.Mesh(wu,tyre);side.position.set(x,0,z+.23*sd);cart.add(side)}));                                                  // side wheel outside the rail
 Look3D.cast(cart,true,true);
 // Sculta cart: same size and wheel places; the body keeps the lab's paint material, so the highlight colour still works.
 const plain=cart.children.slice();ModelKit.mount(TH,'coaster-cart',()=>true,parts=>{plain.forEach(m=>m.visible=false);
  parts.body.traverse(m=>{if(m.isMesh)m.material=paint});['body','trim','seat','lapbar','bumpers','lamp','chassis','wheels','hubs'].forEach(n=>{if(parts[n])cart.add(Look3D.cast(parts[n],true,true))})});
 return {cart,body}}
function treeSet(TH){const pos=[],r=(s=>()=>(s=s*16807%2147483647)/2147483647)(11);
 for(let i=0;i<70;i++){const x=-60+r()*230,z=-16-r()*70;pos.push([x,z,.8+r()*.7])}
 for(let i=0;i<24;i++){const left=r()<.5,x=left?-20-r()*40:120+r()*40,z=-10+r()*60;pos.push([x,z,.8+r()*.6])}
 const trunk=new TH.CylinderGeometry(.22,.32,1.6,7);trunk.translate(0,.8,0);const c1=new TH.ConeGeometry(1.9,3.6,8);c1.translate(0,3,0);const c2=new TH.ConeGeometry(1.35,2.8,8);c2.translate(0,4.6,0);
 const tm=new TH.MeshStandardMaterial({color:0x5a4330,roughness:.9,envMapIntensity:.3}),lm=new TH.MeshStandardMaterial({color:0x4f7d45,roughness:.85,envMapIntensity:.3}),g=new TH.Group(),m4=new TH.Matrix4();
 [[trunk,tm],[c1,lm],[c2,lm]].forEach(([geo,mat])=>{const im=new TH.InstancedMesh(geo,mat,pos.length);pos.forEach((p,i)=>{m4.makeScale(p[2],p[2],p[2]);m4.setPosition(p[0],0,p[1]);im.setMatrixAt(i,m4)});im.castShadow=true;g.add(im)});
 g.userData.leaf=lm;
 // Sculta pine: tiered crown on the same instances; the lab keeps its own trunk and leaf materials.
 ModelKit.mount(TH,'pine-tree',()=>true,parts=>{const geo=n=>{let out=null;parts[n].updateMatrixWorld(true);parts[n].traverse(m=>{if(m.isMesh&&!out)out=m.geometry.clone().applyMatrix4(m.matrixWorld)});return out};
  const t=geo('trunk'),l=geo('leaves');if(!t||!l)return;const ims=g.children;ims[0].geometry=t;ims[1].geometry=l;ims[2].visible=false});
 return g}
RC.three={fov:m=>m==='ride'?75:48,shadows:true,
 build(TH,scene,S,C,R){const L3=window.Look3D;G3.R=R;G3.envs=G3.envs||{};G3.trk=[];
  if(!G3.made){G3.made=true;   // made once; a reset only puts the same objects back in the scene
   G3.hemi=new TH.HemisphereLight(0xdfeeff,0x55664a,.4);G3.sun=L3.sun(TH,{pos:[95,75,55],at:[50,6,0],half:70,intensity:.85});
   G3.sky=L3.sky(TH,420);G3.sky.position.set(50,0,0);
   G3.rail=new TH.MeshStandardMaterial({color:0x8a2e2e,metalness:.55,roughness:.32});G3.sup=new TH.MeshStandardMaterial({color:0x9aa3a8,metalness:.5,roughness:.45});
   G3.steel=new TH.MeshStandardMaterial({color:0x6f777c,metalness:.6,roughness:.4});
   G3.conc=new TH.MeshStandardMaterial({color:0xb9b6ae,roughness:.95,map:L3.noise(TH,{size:64,lo:170,hi:255,seed:5})});
   const grass=L3.aniso(R,L3.noise(TH,{size:256,lo:196,hi:255,blobs:40,seed:3,repeat:[180,180]}));
   G3.ground=new TH.Mesh(new TH.PlaneGeometry(900,900),new TH.MeshStandardMaterial({color:0x8fb07a,roughness:1,map:grass,envMapIntensity:.25}));G3.ground.rotation.x=-Math.PI/2;G3.ground.position.set(50,-.02,0);G3.ground.receiveShadow=true;
   G3.trees=treeSet(TH);
   G3.ref=new TH.Mesh(new TH.PlaneGeometry(XEND,4),new TH.MeshBasicMaterial({color:0x1e8a55,transparent:true,opacity:.18,side:TH.DoubleSide,depthWrite:false}));G3.ref.rotation.x=-Math.PI/2;
   const cm=cartModel(TH);G3.cart=cm.cart;G3.body=cm.body}
  scene.add(G3.hemi,G3.sun,G3.sun.target,G3.sky,G3.ground,G3.trees,G3.ref,G3.cart);G3.dark=null;
  scene.fog=new TH.Fog(0xdce9f2,140,400);trackMeshes(TH,scene,S)},
 update(TH,S,P,C,hi,cm,simple){const sc=G3.cart.parent;if(G3.ver!==S.T.ver)trackMeshes(TH,sc,S);const p=atS(S.T,S.s);G3.cart.position.set(p.x,p.y,0);G3.cart.rotation.z=Math.atan(p.d);G3.cart.visible=cm!=='ride';
  G3.body.material.color.set(hi==='cart'?(C.brass||'#FFD42A'):'#D0202A');G3.rail.color.set(hi==='track'?'#FFD42A':'#7C8992');
  G3.ref.position.set(XEND/2,P.ref+.02,0);G3.ref.material.opacity=hi==='ref'?.45:.16;G3.ground.material.color.set(C.dark?'#3c4a3a':'#a9c495');
  G3.trees.visible=!simple;
  if(G3.dark!==!!C.dark){G3.dark=!!C.dark;G3.sky.paint(G3.dark);const k=G3.dark?'d':'l';if(!(k in G3.envs))G3.envs[k]=window.Look3D.env(TH,G3.R,G3.dark);if(G3.envs[k])sc.environment=G3.envs[k];if(sc.fog)sc.fog.color.set(G3.sky.horizon(G3.dark));G3.trees.userData.leaf.color.set(G3.dark?'#2f4a2c':'#4f7d45')}},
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
