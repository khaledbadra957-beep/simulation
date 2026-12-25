/* solve-draw.js — drawing tools for "Your exercise" (2D canvas and three.js). Load it after solve-phys.js.
   A force or vector is q = {s:'F_N', v: signed size, dir: degrees from +x, c: colour name, dash}. The lab gives the colours. */
(function () {
'use strict';
const DEG=Math.PI/180,ui='system-ui,"Segoe UI",Tahoma,sans-serif',mono='"IBM Plex Mono",ui-monospace,monospace',num=v=>SolveKit.fmt(v,3),has=v=>v!==undefined&&v!==null&&isFinite(v);
const plain=s=>String(s).replace(/_(\d)/g,(m,d)=>'₀₁₂₃₄₅₆₇₈₉'[d]).replace(/_/g,''),real=q=>q.v<0?q.dir+180:q.dir,ux=d=>{const r=Math.cos(d*DEG);return Math.abs(r)<1e-9?0:r},uy=d=>{const r=Math.sin(d*DEG);return Math.abs(r)<1e-9?0:r};
const mass=m=>m>=1e5&&m<1e6?SolveKit.fmt(m/1e3,3)+' t':m>=.1||m===0?SolveKit.fmt(m,3)+' kg':m>=1e-4?SolveKit.fmt(m*1e3,3)+' g':m>=1e-7?SolveKit.fmt(m*1e6,3)+' mg':SolveKit.fmt(m,3)+' kg';
const fade=(c,a)=>{const s=String(c||'#888').trim().replace('#','');if(!/^[0-9a-f]{6}$/i.test(s))return c;const n=parseInt(s,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`};
function arrow(x,x0,y0,x1,y1,c,w,dash){const L=Math.hypot(x1-x0,y1-y0);if(L<1)return;const h=Math.min(5+w*2.4,L*.6),a=Math.atan2(y1-y0,x1-x0);x.save();x.strokeStyle=x.fillStyle=c;x.lineWidth=w;if(dash)x.setLineDash([5,4]);x.beginPath();x.moveTo(x0,y0);x.lineTo(x1-Math.cos(a)*h*.8,y1-Math.sin(a)*h*.8);x.stroke();x.setLineDash([]);x.beginPath();x.moveTo(x1,y1);x.lineTo(x1-Math.cos(a-.42)*h,y1-Math.sin(a-.42)*h);x.lineTo(x1-Math.cos(a+.42)*h,y1-Math.sin(a+.42)*h);x.fill();x.restore()}
/* text on a light plate, so that it stays readable over the drawing */
function text(x,q,a,b,c,z,al,C,font){x.save();x.font=`700 ${z||14}px ${font||mono}`;x.textAlign=al||'center';x.textBaseline='middle';const w=x.measureText(q).width+8,l=al==='left'?a-4:al==='right'?a-w+4:a-w/2;x.fillStyle=fade(C.surface||'#ffffff',.82);x.fillRect(l,b-9,w,18);x.fillStyle=c;x.fillText(q,a,b);x.restore();return w}
/* the part of the screen that is free for the scene, and the boxes for the diagrams. n = boxes, tall = a tall scene */
function free(V,n,tall){const wide=V.w>=640;if(!n)return {r:[0,50,V.w,V.h-56],box:()=>null};
 if(wide){const w=Math.min(270,V.w*.3);return {r:[0,56,V.w-w-20,V.h-56-(V.h>420?14:0)],box:i=>{const h=Math.min(250,(V.h-20)/Math.max(2,n));return {x:V.w-w-10,y:10+i*h,w,h:h-8}}}}
 if(tall){const w=Math.min(138,V.w*.37),h=Math.min(170,(V.h-14)/n);return {r:[0,50,V.w-w-6,V.h-54],box:i=>({x:V.w-w-8,y:8+i*h,w,h:h-6})}}
 const h=Math.min(116,V.h*.4),x0=n>1?86:120,w=V.w-x0-8;return {r:[0,h+12,V.w,V.h-h-14],box:i=>({x:x0+i*w/n,y:8,w:w/n-(n>1?4:0),h})}}
function plate(x,b,C){x.fillStyle=fade(C.surface||'#ffffff',.93);x.strokeStyle=fade(C.line||'#94a3b8',.9);x.lineWidth=1.2;x.beginPath();x.roundRect?x.roundRect(b.x,b.y,b.w,b.h,10):x.rect(b.x,b.y,b.w,b.h);x.fill();x.stroke()}
/* free-body diagram: a dot and one arrow for each force, at any angle. o = {title, f:[q], foot:'F_net = …', footC} */
function fbd(x,b,C,o,col){x.save();plate(x,b,C);x.beginPath();x.rect(b.x,b.y,b.w,b.h);x.clip();x.fillStyle=C.ink;x.font=`700 13px ${o.ar?ui:mono}`;x.textAlign='left';x.textBaseline='top';x.fillText(o.title,b.x+8,b.y+7);
 const f=o.f.filter(q=>has(q.v)&&q.v!==0&&(b.w>=175||!q.dash));if(f.length){const mx=Math.max(...f.map(q=>Math.abs(q.v))),x0=b.x+30,x1=b.x+b.w-30,y0=b.y+44,y1=b.y+b.h-(o.foot?36:20),dirs={};
  f.forEach(q=>{const k=Math.round(((real(q)%360)+360)%360*10);(dirs[k]=dirs[k]||[]).push(q)});
  let lx=0,hx=0,ly=0,hy=0;f.forEach(q=>{const r=Math.max(.14,Math.abs(q.v)/mx),d=real(q);lx=Math.min(lx,ux(d)*r);hx=Math.max(hx,ux(d)*r);ly=Math.min(ly,uy(d)*r);hy=Math.max(hy,uy(d)*r)});
  const s=Math.min((x1-x0)/Math.max(hx-lx,.4),(y1-y0)/Math.max(hy-ly,.4)),cx=(x0+x1)/2-(lx+hx)/2*s,cy=(y0+y1)/2+(ly+hy)/2*s;
  for(const k in dirs)dirs[k].forEach((q,i)=>{const n=dirs[k].length,d=real(q),dx=ux(d),dy=-uy(d),off=(i-(n-1)/2)*13,l=Math.max(16,Math.abs(q.v)/mx*s),ax=cx-dy*off,ay=cy+dx*off,c=col(C,q.c);arrow(x,ax,ay,ax+dx*l,ay+dy*l,c,q.dash?2:3,q.dash);
   const side=Math.abs(dx)<.3,tx=side?ax+(n>1&&off*dy>0?-8:8):ax+dx*(l+5)-(n>1?dy*off*.6:0),ty=side?ay+dy*l*.75+5:ay+dy*(l+9)+5+(n>1?dx*off*.6:0);SolvePhys.subText(x,q.s,tx,ty,14,c,side?(n>1&&off*dy>0?'right':'left'):dx>0?'left':'right')});
  x.fillStyle=C.ink;x.beginPath();x.arc(cx,cy,5,0,6.3);x.fill()}
 if(o.foot)SolvePhys.subText(x,o.foot,b.x+b.w/2,b.y+b.h-9,b.w<175?13:14,col(C,o.footC||'net'),'center');x.restore()}
/* velocity-time graph up to the moment t. o = {v(t), T, t, title, ar} */
function vt(x,B,C,o){x.save();plate(x,B,C);const pad={l:12,r:12,t:28,b:24},gx=B.x+pad.l,gy=B.y+pad.t,gw=B.w-pad.l-pad.r,gh=B.h-pad.t-pad.b,a=o.v(0),z=o.v(o.T);let lo=Math.min(0,a,z),hi=Math.max(0,a,z);if(hi-lo<1e-12){lo-=1;hi+=1}const m=(hi-lo)*.08;if(lo<0)lo-=m;hi+=m;const X=t=>gx+t/o.T*gw,Y=v=>gy+gh-(v-lo)/(hi-lo)*gh,c=C.ok||'#1E8A55';
 x.strokeStyle=fade(C.ink,.7);x.lineWidth=1.5;x.beginPath();x.moveTo(gx,gy);x.lineTo(gx,gy+gh);x.moveTo(gx,Y(0));x.lineTo(gx+gw,Y(0));x.stroke();x.strokeStyle=c;x.lineWidth=3;x.beginPath();x.moveTo(X(0),Y(a));x.lineTo(X(o.t),Y(o.v(o.t)));x.stroke();x.fillStyle=c;x.beginPath();x.arc(X(o.t),Y(o.v(o.t)),5,0,6.3);x.fill();
 x.font=`700 13px ${o.ar?ui:mono}`;x.fillStyle=C.ink;x.textBaseline='top';x.textAlign='left';x.fillText(o.title,B.x+8,B.y+7);x.font=`600 13px ${mono}`;x.fillStyle=C.muted;x.textBaseline='bottom';x.fillText((o.s||'v')+' = '+num(o.v(o.t))+' m/s',B.x+12,B.y+B.h-5);x.textAlign='right';x.fillText(num(o.T)+' s',B.x+B.w-10,B.y+B.h-5);x.restore()}
/* 3D: an arrow at any angle in the xy plane. It is drawn over the other parts, so a force is never hidden */
function arrow3(TH,g,thin){const m=new TH.MeshStandardMaterial({color:0xffffff,roughness:.6,emissiveIntensity:.12,transparent:true,depthTest:false}),r=thin?.09:.17,a=new TH.Group(),s=new TH.Mesh(new TH.CylinderGeometry(r,r,1,14),m),c=new TH.Mesh(new TH.ConeGeometry(thin?.3:.46,1.1,18),m);s.renderOrder=c.renderOrder=4;a.add(s,c);g.add(a);
 return {g:a,set(x,y,z,dir,L,col){a.visible=L>.01;if(!a.visible)return;const h=Math.min(thin?.7:1.1,L*.55);a.position.set(x,y,z);a.rotation.set(0,0,(dir-90)*DEG);s.scale.set(1,Math.max(.001,L-h),1);s.position.y=(L-h)/2;c.scale.set(1,h/1.1,1);c.position.y=L-h/2;m.color.set(col);m.emissive.set(col)}}}
function crate(TH,w,h,col){const g=new TH.Group(),d=w*.8,m=new TH.MeshStandardMaterial({color:col,roughness:.65}),e=new TH.MeshStandardMaterial({color:new TH.Color(col).multiplyScalar(.6),roughness:.7}),b=(a,bb,c,x,y,z,q)=>{const r=new TH.Mesh(new TH.BoxGeometry(a,bb,c),q);r.position.set(x,y,z);g.add(r)},t=.28;b(w,h,d,0,h/2,0,m);[t/2,h-t/2].forEach(y=>[-1,1].forEach(s=>b(w+.1,t,.12,0,y,s*d/2,e)));[-1,1].forEach(s=>[-1,1].forEach(z=>b(t,h,.12,s*(w/2-t/2+.05),h/2,z*d/2,e)));return g}
function rod(TH,g,col,r,on){const m=new TH.Mesh(new TH.CylinderGeometry(r||.09,r||.09,1,10),new TH.MeshStandardMaterial({color:col}));if(on){m.material.depthTest=false;m.material.transparent=true;m.renderOrder=3}g.add(m);return (x0,y0,x1,y1,z)=>{const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy);m.visible=L>.01;m.position.set((x0+x1)/2,(y0+y1)/2,z||0);m.scale.y=L;m.rotation.z=Math.atan2(dy,dx)-Math.PI/2}}
/* a camera that shows the rectangle R = [x0, x1, y0, y1] inside the free part f of a w × h screen */
function fit(R,f,w,h,fov){const k=2*Math.tan(fov/2*DEG),as=w/h,D=Math.max((R[1]-R[0])/(f[2]/w)/(k*as),(R[3]-R[2])/(f[3]/h)/k)*1.06+3,vh=k*D,vw=vh*as,lx=(R[0]+R[1])/2-((f[0]+f[2]/2)/w-.5)*vw,ly=(R[2]+R[3])/2+((f[1]+f[3]/2)/h-.5)*vh;return {pos:[lx,ly+D*.1,D],look:[lx,ly,0]}}
/* THE STAGE: one list of simple parts that the 2D and the 3D view both draw. get() gives the scene X:
   {id, need:[x0,x1,y0,y1] in drawing units, S:[parts that stay], D:t => [parts that move, always the same number and order], T,
    top: seen from above, gy: height of the ground (side view), boxes: how many diagrams, tall, at:t => [x,y] for the zoom camera}
   part = {k:'line',x0,y0,x1,y1,c,w,dash,on: in front of everything} {k:'poly',p,c,a} {k:'path',p,c,w,a} {k:'ring',x,y,r,c,w,wd: a flat band,flat: seen from the side} {k:'arc',x,y,r,a0,a1,c}
          {k:'dot',x,y,r,c,z} {k:'arrow',x,y,d,L,c,s,sx: label to the left −1 or right 1} {k:'text',x,y,s,c,al} {k:'box',x,y,d,w,h,c} {k:'boat',x,y,d,c}
          {k:'own',type,x,y,d,…}: the lab draws it itself, o.own2(ctx, part, s, colour, C) in 2D and o.own3(TH, part, colour, C) -> Object3D.   off:true hides a part; z = depth */
function stage(get,o){const small=()=>innerWidth<860,K=()=>small()?2.6:1.3,col=(C,c)=>o.color(C,c),dep=(X,p)=>p.z&&!X.top?-p.z*.25:0;
 const tip=(p,k)=>{const w=plain(p.s).length*.2*k,L=p.L+.45;return [p.x+ux(p.d)*(L+w)+(p.sx||0)*w*.8,p.y+uy(p.d)*(L+k*.6)]};
 function rect(X){const sm=small();if(X.rect&&X.rs===sm)return X.rect;const k=K();let [a,b,c,d]=X.need;const add=(x,y,w)=>{a=Math.min(a,x-w);b=Math.max(b,x+w);c=Math.min(c,y-k*.55);d=Math.max(d,y+k*.55)};
  const see=p=>{if(p.off||!p.s)return;const w=plain(p.s).length*.2*k+.2;if(p.k==='text')add(p.x+(p.al==='left'?w:p.al==='right'?-w:0),p.y,w);else if(p.k==='arrow'&&p.L>0){const t=tip(p,k);add(t[0],t[1],w)}};X.S.forEach(see);for(let i=0;i<=12;i++)X.D(X.T*i/12).forEach(see);X.rs=sm;return X.rect=[a-.5,b+.5,c-.3,d+.3]}
 const space=(X,V)=>{const r=rect(X);return free(V,V.w>=640||X.boxS?X.boxes||0:0,(r[3]-r[2])/(r[1]-r[0])>.62)};
 function draw(x,V,C,t){const X=get();if(!X)return;const R=rect(X),f=space(X,V).r,s=Math.min(f[2]/(R[1]-R[0]),f[3]/(R[3]-R[2])),ox=f[0]+f[2]/2-(R[0]+R[1])/2*s,oy=f[1]+f[3]/2+(R[2]+R[3])/2*s,px=v=>ox+v*s,py=v=>oy-v*s;
  const one=p=>{if(p.off)return;const c=col(C,p.c),y0=dep(X,p);x.save();x.globalAlpha=p.a||1;x.strokeStyle=x.fillStyle=c;x.lineWidth=p.w||2;x.lineJoin='round';if(p.dash)x.setLineDash([6,5]);
   if(p.k==='line'){x.beginPath();x.moveTo(px(p.x0),py(p.y0));x.lineTo(px(p.x1),py(p.y1+(p.z?dep(X,p):0)));x.stroke()}
   else if(p.k==='poly'||p.k==='path'){x.beginPath();p.p.forEach((q,i)=>i?x.lineTo(px(q[0]),py(q[1])):x.moveTo(px(q[0]),py(q[1])));if(p.k==='poly'){x.closePath();x.fill()}else x.stroke()}
   else if(p.k==='ring'){if(p.wd)x.lineWidth=p.wd*s;x.beginPath();x.ellipse(px(p.x),py(p.y),p.r*s,(p.flat?p.r*.25:p.r)*s,0,0,6.3);x.stroke()}
   else if(p.k==='arc'){x.beginPath();x.arc(px(p.x),py(p.y),p.r*s,-p.a0*DEG,-p.a1*DEG,p.a1>p.a0);x.stroke()}
   else if(p.k==='dot'){x.beginPath();x.arc(px(p.x),py(p.y+y0),Math.max(2,p.r*s),0,6.3);x.fill()}
   else if(p.k==='box'||p.k==='boat'){x.translate(px(p.x),py(p.y));x.rotate(-p.d*DEG);if(p.k==='box'){x.fillRect(-p.w/2*s,-(p.up?p.h:p.h/2)*s,p.w*s,p.h*s);if(!p.up){x.fillStyle=fade('#ffffff',.55);x.fillRect(p.w*.12*s,-p.h*.36*s,p.w*.16*s,p.h*.72*s)}}else{x.beginPath();HULL.forEach((q,i)=>i?x.lineTo(q[0]*s,q[1]*s):x.moveTo(q[0]*s,q[1]*s));x.closePath();x.fill();x.fillStyle=fade('#ffffff',.6);x.fillRect(-.7*s,-.4*s,.8*s,.8*s)}}
   else if(p.k==='own'){x.translate(px(p.x),py(p.y));x.rotate(-(p.d||0)*DEG);o.own2(x,p,s,c,C)}
   x.restore();if(p.k==='arrow')arrow(x,px(p.x),py(p.y),px(p.x+ux(p.d)*p.L),py(p.y+uy(p.d)*p.L),c,p.w||5)};
  /* labels last, so that no line crosses them */
  const lab=p=>{if(p.off||!p.s)return;const c=col(C,p.c||'ink');if(p.k==='text')text(x,plain(p.s),px(p.x),py(p.y),c,14,p.al,C);else if(p.k==='arrow'&&p.L>0){x.font='700 14px '+mono;const w=x.measureText(plain(p.s)).width/2+4,X1=px(p.x+ux(p.d)*p.L)+ux(p.d)*(w+8),Y1=py(p.y+uy(p.d)*p.L)-uy(p.d)*15;text(x,plain(p.s),Math.max(w,Math.min(V.w-w,X1+(p.sx||0)*w*.8)),Y1,c,14,'center',C)}};
  x.save();x.beginPath();x.rect(0,0,V.w,V.h);x.clip();if(X.gy!==undefined&&!X.top){x.fillStyle=fade(C.ink,.16);x.fillRect(0,py(X.gy),V.w,V.h);x.strokeStyle=fade(C.ink,.5);x.lineWidth=1.5;x.beginPath();x.moveTo(0,py(X.gy));x.lineTo(V.w,py(X.gy));x.stroke()}
  const D=X.D(t);X.S.forEach(one);D.forEach(one);X.S.forEach(lab);D.forEach(lab);x.restore()}
 const G={};
 const three={fov:()=>40,
  build(TH,sc,S,C){o.lights(TH,sc);G.ground=new TH.Mesh(new TH.PlaneGeometry(900,600),new TH.MeshStandardMaterial({color:0xcfd5d2,roughness:1}));G.ground.rotation.x=-Math.PI/2;sc.add(G.ground);G.grp=null;G.id=-1},
  update(TH,S,P,C){const X=get();if(!X)return;const sc=G.ground.parent,sm=small(),k=K(),ink=C.dark?'#ffffff':'#13232b',bg=fade(C.surface||'#ffffff',.82),cc=c=>c==='ink'?ink:col(C,c);G.ground.visible=!X.top&&X.gy!==undefined;G.ground.position.y=(X.gy||0)-.04;G.ground.material.color.set(C.dark?'#3a4146':'#93a598');
   if(G.id!==X.id||G.dark!==C.dark||G.lang!==o.lang()||G.sm!==sm){if(G.grp){sc.remove(G.grp);G.grp.traverse(q=>{if(q.geometry)q.geometry.dispose();if(q.material){if(q.material.map)q.material.map.dispose();q.material.dispose()}})}const g=G.grp=new TH.Group();sc.add(g);Object.assign(G,{id:X.id,dark:C.dark,lang:o.lang(),sm});if(X.top)g.rotation.x=-.45;
    const mat=(c,a)=>new TH.MeshStandardMaterial({color:c,roughness:.75,transparent:!!a,opacity:a||1}),flat=c=>new TH.MeshBasicMaterial({color:c,side:TH.DoubleSide}),lab=(p,h)=>{const q=SolvePhys.postLabel(TH,plain(p.s),cc(p.c||'ink'),h,bg);q.material.depthTest=false;q.renderOrder=6;g.add(q);return q},shape=P=>{const q=new TH.Shape();P.forEach((a,i)=>i?q.lineTo(a[0],a[1]):q.moveTo(a[0],a[1]));return q},put=(m,x,y,z)=>{m.position.set(x,y,z||0);g.add(m);return m};
    if(X.top)put(new TH.Mesh(new TH.PlaneGeometry(260,180),mat(X.back||(C.dark?0x33393d:0xe6e0cf))),0,0,-.6);
    const make=p=>{const c=cc(p.c||'ink');
     if(p.k==='line'){if(!p.dash){const q=rod(TH,g,c,.035*(p.w||2),p.on);return e=>q(e.x0,e.y0,e.off?e.x0:e.x1,e.off?e.y0:e.y1,e.z&&!X.top?e.z/2:X.top?0:.3)}
      const n=Math.max(2,Math.round(Math.hypot(p.x1-p.x0,p.y1-p.y0)/1.1)),m=mat(c),grp=new TH.Group();g.add(grp);for(let i=0;i<n;i++){const q=new TH.Mesh(new TH.BoxGeometry(Math.hypot(p.x1-p.x0,p.y1-p.y0)/n*.55,.11,.11),m),u=(i+.5)/n;q.position.set(p.x0+(p.x1-p.x0)*u,p.y0+(p.y1-p.y0)*u,X.top?0:.3);q.rotation.z=Math.atan2(p.y1-p.y0,p.x1-p.x0);grp.add(q)}return e=>{grp.visible=!e.off}}
     if(p.k==='poly'){const d=X.top?.5:7,q=put(new TH.Mesh(new TH.ExtrudeGeometry(shape(p.p),{depth:d,bevelEnabled:false}),mat(c)),0,0,X.top?-.6+(p.z||0):-d/2);return e=>{q.visible=!e.off}}
     if(p.k==='path'){const q=put(new TH.Mesh(new TH.TubeGeometry(new TH.CatmullRomCurve3(p.p.map(a=>new TH.Vector3(a[0],a[1],0))),Math.min(200,p.p.length*3),.05*(p.w||2)*.6,6),mat(c,p.a||1)),0,0,0);return e=>{q.visible=!e.off}}
     if(p.k==='ring'){const q=p.wd?put(new TH.Mesh(new TH.RingGeometry(p.r-p.wd/2,p.r+p.wd/2,90),mat(c)),p.x,p.y,-.12):put(new TH.Mesh(new TH.TorusGeometry(p.r,.06*(p.w||2)*.7,8,80),mat(c,p.a||1)),p.x,p.y,0);if(p.flat)q.rotation.x=Math.PI/2;return e=>{q.visible=!e.off}}
     if(p.k==='arc'){const lo=Math.min(p.a0,p.a1)*DEG,q=put(new TH.Mesh(new TH.RingGeometry(p.r-.14,p.r+.14,30,1,lo,Math.abs(p.a1-p.a0)*DEG),flat(c)),p.x,p.y,.4);q.material.transparent=true;q.material.depthTest=false;q.renderOrder=3;return e=>{q.visible=!e.off}}
     if(p.k==='dot'){const q=put(new TH.Mesh(new TH.SphereGeometry(p.r,22,16),mat(c,p.a)),0,0,0);return e=>{q.visible=!e.off;q.position.set(e.x,e.y,X.top?p.r:e.z||0)}}
     if(p.k==='box'){const q=new TH.Group(),h=X.top?1.1:p.h,b=new TH.Mesh(X.top?new TH.BoxGeometry(p.w,p.h,h):new TH.BoxGeometry(p.w,p.h,p.w*1.4),mat(c));if(X.top){b.position.z=.6;const r=new TH.Mesh(new TH.BoxGeometry(p.w*.5,p.h*.8,.7),mat(C.dark?0xdfe7ea:0xffffff));r.position.z=1.5;q.add(r)}else b.position.y=p.up?p.h/2:0;q.add(b);g.add(q);return e=>{q.visible=!e.off;q.position.set(e.x,e.y,0);q.rotation.z=e.d*DEG}}
     if(p.k==='boat'){const q=new TH.Group(),b=new TH.Mesh(new TH.ExtrudeGeometry(shape(HULL),{depth:.9,bevelEnabled:false}),mat(c)),r=new TH.Mesh(new TH.BoxGeometry(1,.9,.8),mat(0xffffff));r.position.set(-.4,0,1.2);q.add(b,r);g.add(q);return e=>{q.visible=!e.off;q.position.set(e.x,e.y,0);q.rotation.z=e.d*DEG}}
     if(p.k==='own'){const q=new TH.Group(),m=o.own3(TH,p,c,C);q.add(m);g.add(q);return e=>{q.visible=!e.off;q.position.set(e.x,e.y,e.z||0);q.rotation.z=(e.d||0)*DEG;if(m.userData.tick)m.userData.tick(e)}}
     if(p.k==='arrow'){const a=arrow3(TH,g),q=p.s?lab(p,k):null;return e=>{const on=!e.off&&e.L>.01;a.set(e.x,e.y,1.6,e.d,on?e.L:0,c);if(q){q.visible=on;if(on){const t=tip(e,k);q.position.set(t[0],t[1],1.8)}}}}
     if(p.k==='text'){const q=lab(p,k),w=plain(p.s).length*.2*k+.2;return e=>{q.visible=!e.off;q.position.set(e.x+(e.al==='left'?w:e.al==='right'?-w:0),e.y,1.8)}}};
    X.S.forEach(p=>{const f=make(p);if(f)f(p)});G.m=X.D(0).map(make);if(window.Look3D&&Look3D.tag)Look3D.tag(TH,sc,null,C.dark)}
   X.D(Math.min(S.t,X.T)).forEach((p,i)=>G.m[i]&&G.m[i](p))},
  observer(){const sc=o.host();const w=Math.max(10,sc.clientWidth),h=Math.max(10,sc.clientHeight),X=get();if(!X)return {pos:[10,6,50],look:[10,5,0]};return fit(rect(X),space(X,{w,h}).r,w,h,40)},
  zoom(S){const X=get(),q=three.observer();if(!X||!X.at)return {pos:q.pos.map((v,i)=>q.look[i]+(v-q.look[i])*.8),look:q.look};const p=X.at(Math.min(S.t,X.T)),w=innerWidth>=860?4:0;return {pos:[p[0]+w+2,p[1]+5,28],look:[p[0]+w,p[1]+.5,0]}}};
 return {draw,three,space,rect}}
const HULL=[[-1.7,-.8],[.6,-.8],[2,0],[.6,.8],[-1.7,.8]];
window.SolveDraw={stage,plain,real,ux,uy,mass,fade,arrow,text,free,fbd,vt,arrow3,crate,rod,fit,has,num};
})();
