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
 x.font=`700 13px ${o.ar?ui:mono}`;x.fillStyle=C.ink;x.textBaseline='top';x.textAlign='left';x.fillText(o.title,B.x+8,B.y+7);x.font=`600 13px ${mono}`;x.fillStyle=C.muted;x.textBaseline='bottom';x.fillText('v = '+num(o.v(o.t))+' m/s',B.x+12,B.y+B.h-5);x.textAlign='right';x.fillText(num(o.T)+' s',B.x+B.w-10,B.y+B.h-5);x.restore()}
/* 3D: an arrow at any angle in the xy plane. It is drawn over the other parts, so a force is never hidden */
function arrow3(TH,g,thin){const m=new TH.MeshStandardMaterial({color:0xffffff,roughness:.6,emissiveIntensity:.12,transparent:true,depthTest:false}),r=thin?.09:.17,a=new TH.Group(),s=new TH.Mesh(new TH.CylinderGeometry(r,r,1,14),m),c=new TH.Mesh(new TH.ConeGeometry(thin?.3:.46,1.1,18),m);s.renderOrder=c.renderOrder=4;a.add(s,c);g.add(a);
 return {g:a,set(x,y,z,dir,L,col){a.visible=L>.01;if(!a.visible)return;const h=Math.min(thin?.7:1.1,L*.55);a.position.set(x,y,z);a.rotation.set(0,0,(dir-90)*DEG);s.scale.set(1,Math.max(.001,L-h),1);s.position.y=(L-h)/2;c.scale.set(1,h/1.1,1);c.position.y=L-h/2;m.color.set(col);m.emissive.set(col)}}}
function crate(TH,w,h,col){const g=new TH.Group(),d=w*.8,m=new TH.MeshStandardMaterial({color:col,roughness:.65}),e=new TH.MeshStandardMaterial({color:new TH.Color(col).multiplyScalar(.6),roughness:.7}),b=(a,bb,c,x,y,z,q)=>{const r=new TH.Mesh(new TH.BoxGeometry(a,bb,c),q);r.position.set(x,y,z);g.add(r)},t=.28;b(w,h,d,0,h/2,0,m);[t/2,h-t/2].forEach(y=>[-1,1].forEach(s=>b(w+.1,t,.12,0,y,s*d/2,e)));[-1,1].forEach(s=>[-1,1].forEach(z=>b(t,h,.12,s*(w/2-t/2+.05),h/2,z*d/2,e)));return g}
function rod(TH,g,col,r){const m=new TH.Mesh(new TH.CylinderGeometry(r||.09,r||.09,1,10),new TH.MeshStandardMaterial({color:col}));g.add(m);return (x0,y0,x1,y1,z)=>{const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy);m.visible=L>.01;m.position.set((x0+x1)/2,(y0+y1)/2,z||0);m.scale.y=L;m.rotation.z=Math.atan2(dy,dx)-Math.PI/2}}
/* a camera that shows the rectangle R = [x0, x1, y0, y1] inside the free part f of a w × h screen */
function fit(R,f,w,h,fov){const k=2*Math.tan(fov/2*DEG),as=w/h,D=Math.max((R[1]-R[0])/(f[2]/w)/(k*as),(R[3]-R[2])/(f[3]/h)/k)*1.06+3,vh=k*D,vw=vh*as,lx=(R[0]+R[1])/2-((f[0]+f[2]/2)/w-.5)*vw,ly=(R[2]+R[3])/2+((f[1]+f[3]/2)/h-.5)*vh;return {pos:[lx,ly+D*.1,D],look:[lx,ly,0]}}
window.SolveDraw={plain,real,ux,uy,mass,fade,arrow,text,free,fbd,vt,arrow3,crate,rod,fit,has,num};
})();
