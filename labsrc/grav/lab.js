/* =========================================================
   GRAVITATION: SATELLITES AND NEWTON'S CANNON
   Inspire Physics Grade 10, Module 7, Lessons 1–2
   1. Universal gravitation: Fg = Gm₁m₂/r², G = 6.67 × 10⁻¹¹ N·m²/kg².
      Cavendish 7.26 kg spheres at 0.30 m → Fg ≈ 3.9 × 10⁻⁸ N; weighing Earth;
      equal & opposite forces; Double a mass (×2) & Double the distance (×¼); F vs r graph.
      Links to keplers-laws.html at the start of the story (without repeating Kepler's 3 laws).
   2. Newton's cannon: tall mountain & cannon on blue-and-green Earth, launch-speed slider,
      persistent shot trails from near landing to circular and elliptical orbits.
   3. Satellites: circular orbit v = √(GmE/r), T = 2π√(r³/(GmE)), r from Earth's centre.
      Presets: Example 2 (225 km, r = 6.60 × 10⁶ m), Practice (r = 6.70 × 10³ km),
      Landsat 8 (~14 orbits/day), Geosynchronous (24 h, stays over one spot as Earth turns),
      plus astronauts in free fall.
   4. Gravitational field: inward arrows around Earth, draggable probe outward with live
      g = GmE/r² (g ≈ 9.8 N/kg at surface).
   5. Challenge: 10 randomized bilingual GEN questions with real student-mistake distractors.
   ========================================================= */
const TAU=2*Math.PI, ar=L=>L==='ar', tr=(L,e,a)=>L==='ar'?a:e;
const G_CONST=6.67e-11, RE=6.38e6, RE_KM=6380, ME=5.97e24, GM=G_CONST*ME, T_DAY=86400;
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
const LRI=s=>'\u2066'+String(s).replace(/ /g,'\u00a0')+'\u2069';
const qn=(n,d=2)=>(Math.abs(n)<.5*10**-d?0:n).toFixed(d).replace('-','−'), nf=(v,d)=>qn(v,d==null?2:d);
const sciS=(v,d=2)=>mns(sci(v,d));
function alpha2(c,a){const s=(c||'#888').trim().replace('#','');if(!/^[0-9a-f]{6}$/i.test(s))return c;const n=parseInt(s,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
function sciCh(v,d=2){
 if(!isFinite(v))return '–';if(v===0)return '0';
 const a=Math.abs(v);
 if(a>=1e4||(a<1e-2&&a>0))return sciS(v,d);
 if(a>=100)return mns(Math.round(v).toString());
 return mns((+v.toPrecision(d+1)).toString());
}

/* ---------- shared 2D / HUD / 3D helpers ---------- */
function boxes(V,n){
 if(V.w>=640){
  const top=32,W=Math.min(332,V.w*.36),h=Math.min(n===1?245:142,(V.h-top-14-(n-1)*8)/n);
  return Array.from({length:n},(_,i)=>({x:V.w-W-12,y:top+i*(h+8),w:W,h}));
 }
 /* On narrow phones (<640px), start below .sk-expand ("3D", y:8..52) and .sk-badge */
 const top=58,w=(V.w-20-(n-1)*6)/n;
 return Array.from({length:n},(_,i)=>({x:10+i*(w+6),y:top,w,h:Math.min(72,V.h*.22)}));
}
function col2(V){
 if(V.w<640)return boxes(V,2);
 const W=Math.min(332,V.w*.36),av=V.h-32-14-8,h1=Math.min(220,av*.56),h2=Math.min(164,av-h1);
 return [{x:V.w-W-12,y:32,w:W,h:h1},{x:V.w-W-12,y:32+h1+8,w:W,h:h2}];
}
function panel(x,B,C,hi,title,arf){
 x.globalAlpha=.93;x.fillStyle=C.surface||'#fff';x.strokeStyle=hi?C.accent:C.line;x.lineWidth=hi?2.4:1;
 x.beginPath();x.roundRect?x.roundRect(B.x,B.y,B.w,B.h,8):x.rect(B.x,B.y,B.w,B.h);x.fill();x.stroke();x.globalAlpha=1;
 x.save();x.direction=arf?'rtl':'ltr';x.fillStyle=C.ink;const ff=arf?'system-ui':'"IBM Plex Mono",monospace';let tfs=B.w<200?10:11.5;
 x.font='700 '+tfs+'px '+ff;while(tfs>8&&x.measureText(title.replace(/[\u2066-\u2069]/g,'')).width>B.w-14){tfs-=.5;x.font='700 '+tfs+'px '+ff}
 x.textAlign=arf?'right':'left';x.fillText(title,arf?B.x+B.w-7:B.x+7,B.y+14);x.restore();
}
function arrow(x,x0,y0,x1,y1,c,w){
 const L=Math.hypot(x1-x0,y1-y0);if(L<2)return;
 const a=Math.atan2(y1-y0,x1-x0),hd=Math.min(8.5,Math.max(4.5,L*.42));
 x.strokeStyle=c;x.fillStyle=c;x.lineWidth=w||2.5;
 x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();
 x.beginPath();x.moveTo(x1,y1);x.lineTo(x1-hd*Math.cos(a-.46),y1-hd*Math.sin(a-.46));x.lineTo(x1-hd*Math.cos(a+.46),y1-hd*Math.sin(a+.46));x.closePath();x.fill();
}
function eqBox(x,V,C,title,rows,A,hi){
 const wide=V.w>=640,fs=wide?11.5:9.8,lh=fs+5,W3=wide?Math.min(332,V.w*.36):0;
 const w=wide?Math.min(510,Math.max(265,V.w-W3-28)):V.w-16;
 const h=rows.length*lh+(wide?25:20),bx=8,by=V.h-h-(wide?32:32);
 panel(x,{x:bx,y:by,w,h},C,hi,title,A);
 rows.forEach((r,i)=>{
  const yy=by+(wide?23:19)+lh*(i+.65);let rfs=r.sm?Math.max(9.2,fs-1):fs;
  const col=r.k===2?(C.brass||'#B8913A'):r.k===1?(C.accent||'#0A6A88'):r.k===3?C.muted:C.ink;
  const plain=r.t.replace(/[\u2066-\u2069]/g,'');
  x.save();x.fillStyle=col;
  if(r.ar){
   x.direction='rtl';x.textAlign='right';x.font='600 '+rfs+'px system-ui';
   while(rfs>8.2&&x.measureText(plain).width>w-18){rfs-=.5;x.font='600 '+rfs+'px system-ui'}
   x.fillText(r.t,bx+w-9,yy);
  }else{
   const wt=r.k===2?'700 ':'600 ';x.direction='ltr';x.textAlign='left';x.font=wt+rfs+'px "IBM Plex Mono",monospace';
   while(rfs>8.2&&x.measureText(plain).width>w-18){rfs-=.5;x.font=wt+rfs+'px "IBM Plex Mono",monospace'}
   x.fillText(r.t,bx+9,yy);
  }
  x.restore();
 });
}
function label3(TH,text,col,h){
 const c=document.createElement('canvas');c.width=320;c.height=96;
 const m=new TH.Sprite(new TH.SpriteMaterial({map:new TH.CanvasTexture(c),transparent:true,depthWrite:false,depthTest:false}));
 m.renderOrder=6;m.userData.cv=c;m.scale.set(h*3.33,h,1);relabel(m,text,col);return m;
}
function relabel(m,text,col,bg){
 if(m.userData.txt===text+col+bg)return;m.userData.txt=text+col+bg;
 const c=m.userData.cv,x=c.getContext('2d');x.clearRect(0,0,320,96);
 const hasAr=/[\u0600-\u06FF]/.test(text),plain=text.replace(/[\u2066-\u2069]/g,''),ff=hasAr?'system-ui':'"IBM Plex Mono",monospace';
 if(bg){x.fillStyle=bg;x.beginPath();x.roundRect?x.roundRect(6,10,308,76,14):x.rect(6,10,308,76);x.fill()}
 x.save();x.direction=hasAr?'rtl':'ltr';let fs=plain.length>16?28:plain.length>12?34:plain.length>8?42:48;
 x.font='700 '+fs+'px '+ff;while(fs>18&&x.measureText(plain).width>292){fs-=2;x.font='700 '+fs+'px '+ff}
 x.textAlign='center';x.textBaseline='middle';
 if(!bg){x.lineWidth=8;x.lineJoin='round';x.strokeStyle='rgba(255,255,255,.85)';x.strokeText(text,160,48)}
 x.fillStyle=col;x.fillText(text,160,48);x.restore();m.material.map.needsUpdate=true;
}
function lights(TH,sc){
 sc.add(new TH.HemisphereLight(0xffffff,0x475569,.88));
 const dl=new TH.DirectionalLight(0xffffff,.68);dl.position.set(14,22,18);sc.add(dl);
}
function setArrow(TH,A,x,y,z,dx,dy,L,dz){
 if(!(L>.025)){A.visible=false;return}
 A.visible=true;A.position.set(x,y,z);
 A.setDirection(new TH.Vector3(dx,dy,dz||0).normalize());
 A.setLength(L,Math.min(.34,Math.max(.08,L*.36)),Math.min(.24,Math.max(.06,L*.26)));
}
function polyLine(TH,col,maxPts,op){
 const g=new TH.BufferGeometry();
 g.setAttribute('position',new TH.BufferAttribute(new Float32Array(maxPts*3),3));
 g.setDrawRange(0,0);
 const l=new TH.Line(g,new TH.LineBasicMaterial({color:col,transparent:true,opacity:op==null?.9:op}));
 l.frustumCulled=false;return l;
}
function setLine(l,pts){
 const a=l.geometry.attributes.position,n=Math.min(pts.length,a.count);
 for(let i=0;i<n;i++)a.setXYZ(i,pts[i][0],pts[i][1],pts[i][2]||0);
 a.needsUpdate=true;l.geometry.setDrawRange(0,n);
}
function sceneEl(){
 const k={law:'__grLaw',cannon:'__grCannon',sat:'__grSat',field:'__grField'}[tab];
 return window[k]&&window[k].el;
}
function clear(c,f){
 const e=sceneEl();if(e&&e.closest&&e.closest('.sk-nohud'))return c;
 const w=e?e.clientWidth:1200,d=Math.hypot(c.pos[0]-c.look[0],c.pos[1]-c.look[1],c.pos[2]-c.look[2]),k=f==null?1:f;
 if(w>=640){const s=d*.22*k;c.pos[0]+=s;c.look[0]+=s}
 else{const s=-d*.05*k;c.pos[1]+=s;c.look[1]+=s}
 return c;
}
function setKitParams(hostSel,specId,kit,patch){
 if(!kit)return;
 const host=$(hostSel);
 Object.keys(patch).forEach(k=>{
  const v=patch[k];kit.P[k]=v;
  const inp=host&&host.querySelector('#sk-'+specId+'-'+k);
  if(inp){inp.value=v;if(inp.oninput)inp.oninput()}
 });
}

/* ---------- Shared Blue-and-Green Earth (pure Three.js shapes, no photo texture) ---------- */
const LAND_PATCHES=[
 /* [latDeg, lonDeg, sx, sy] — stylized continents around the blue globe */
 [14,16,.36,.34],[-14,24,.23,.31],[24,44,.22,.19],[48,18,.28,.21],
 [44,82,.48,.33],[22,104,.25,.22],[-24,134,.24,.19],
 [44,-98,.38,.33],[22,-100,.20,.20],[-7,-60,.28,.30],[-28,-63,.18,.27]
];
function makeEarth3D(TH,R){
 const grp=new TH.Group();
 const oceanM=new TH.MeshStandardMaterial({color:0x1b6ca8,roughness:.52,metalness:.06});
 const ocean=new TH.Mesh(new TH.SphereGeometry(R,36,26),oceanM);
 ocean.userData.noShadow=true;grp.add(ocean);
 const landM=new TH.MeshStandardMaterial({color:0x2e9e5b,roughness:.78,metalness:.02});
 const unitSph=new TH.SphereGeometry(1,18,14);
 LAND_PATCHES.forEach(([latD,lonD,sx,sy])=>{
  const lat=latD*Math.PI/180,lon=lonD*Math.PI/180;
  const nx=Math.cos(lat)*Math.cos(lon),ny=Math.sin(lat),nz=Math.cos(lat)*Math.sin(lon);
  const m=new TH.Mesh(unitSph,landM);
  m.userData.keepShape=true;m.userData.noShadow=true;
  m.position.set(nx*R*.88,ny*R*.88,nz*R*.88);
  m.lookAt(nx*R*2,ny*R*2,nz*R*2);
  m.scale.set(R*sx,R*sy,R*.15);
  grp.add(m);
 });
 const iceM=new TH.MeshStandardMaterial({color:0xf1f5f9,roughness:.7});
 [1,-1].forEach(sg=>{
  const cap=new TH.Mesh(unitSph,iceM);
  cap.userData.keepShape=true;cap.userData.noShadow=true;
  cap.position.set(0,sg*R*.895,0);cap.scale.set(R*.28,R*.13,R*.28);
  grp.add(cap);
 });
 const atmo=new TH.Mesh(new TH.SphereGeometry(R*1.055,32,20),new TH.MeshBasicMaterial({color:0x60a5fa,transparent:true,opacity:.11,side:TH.BackSide,depthWrite:false}));
 atmo.userData.keepShape=true;atmo.userData.noShadow=true;grp.add(atmo);
 return grp;
}
function makeStars3D(TH,count,rad){
 const pos=new Float32Array(count*3);
 let seed=42;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
 for(let i=0;i<count;i++){
  const u=rnd()*2-1,ph=rnd()*TAU,s=Math.sqrt(1-u*u),r=rad*(.85+.3*rnd());
  pos[i*3]=r*s*Math.cos(ph);pos[i*3+1]=r*u;pos[i*3+2]=r*s*Math.sin(ph);
 }
 const g=new TH.BufferGeometry();g.setAttribute('position',new TH.BufferAttribute(pos,3));
 const pts=new TH.Points(g,new TH.PointsMaterial({color:0xcbd5e1,size:.16,transparent:true,opacity:.65}));
 return pts;
}
/* 2D Blue-and-Green Earth helper (polar===true rotates continents around centre; else side view) */
function drawEarth2D(x,cx,cy,R,rotAng,polar,dark){
 x.save();
 /* Soft atmosphere halo */
 const grd=x.createRadialGradient(cx,cy,R*.92,cx,cy,R*1.13);
 grd.addColorStop(0,dark?'rgba(56,189,248,.22)':'rgba(14,116,144,.16)');
 grd.addColorStop(1,'rgba(56,189,248,0)');
 x.fillStyle=grd;x.beginPath();x.arc(cx,cy,R*1.13,0,TAU);x.fill();
 /* Ocean disc + clip */
 x.beginPath();x.arc(cx,cy,R,0,TAU);
 const ogr=x.createRadialGradient(cx-R*.28,cy-R*.28,R*.1,cx,cy,R);
 ogr.addColorStop(0,'#2989cc');ogr.addColorStop(1,'#155788');
 x.fillStyle=ogr;x.fill();
 x.save();x.clip();
 x.fillStyle='#2f9e5b';
 if(polar){
  /* North-pole top-down view: continents rotate by rotAng around (cx, cy) */
  [[0,.48,.34,.24],[1.1,.56,.38,.22],[2.15,.64,.24,.18],[-1.65,.52,.36,.24],[-1.05,.68,.26,.18],[3.0,.58,.22,.16]].forEach(([a0,rf,rx,ry])=>{
   const a=a0+(rotAng||0),px=cx+Math.cos(a)*R*rf,py=cy+Math.sin(a)*R*rf;
   x.save();x.translate(px,py);x.rotate(a+.4);
   x.beginPath();x.ellipse(0,0,R*rx,R*ry,0,0,TAU);x.fill();x.restore();
  });
  x.fillStyle='#f1f5f9';x.beginPath();x.arc(cx,cy,R*.17,0,TAU);x.fill();
 }else{
  /* Side globe view: continents shift slightly with rotAng */
  const sh=((rotAng||0)%TAU)/TAU;
  [[-.32,-.18,.30,.22,.3],[.24,-.26,.36,.22,-.2],[-.20,.26,.22,.28,.2],[.35,.22,.22,.18,.4],[-.78,-.10,.26,.22,0],[.82,-.12,.26,.22,0]].forEach(([ox,oy,rx,ry,rt])=>{
   let ux=ox+sh*1.6;while(ux>1.05)ux-=2.1;while(ux<-1.05)ux+=2.1;
   x.save();x.translate(cx+ux*R,cy+oy*R);x.rotate(rt);
   x.beginPath();x.ellipse(0,0,R*rx,R*ry,0,0,TAU);x.fill();x.restore();
  });
  x.fillStyle='#f1f5f9';
  x.beginPath();x.ellipse(cx,cy-R*.93,R*.34,R*.11,0,0,TAU);x.fill();
  x.beginPath();x.ellipse(cx,cy+R*.93,R*.34,R*.11,0,0,TAU);x.fill();
 }
 x.restore();
 x.strokeStyle=dark?'rgba(125,211,252,.45)':'rgba(15,61,94,.35)';x.lineWidth=1.4;
 x.beginPath();x.arc(cx,cy,R,0,TAU);x.stroke();
 x.restore();
}
function drawStars2D(x,V,dark){
 if(!dark)return;
 x.save();x.fillStyle='rgba(226,232,240,.55)';
 for(let i=0;i<36;i++){
  const sx=((i*173+29)%997)/997*V.w,sy=((i*311+67)%991)/991*V.h,sr=(i%3===0)?1.4:.95;
  x.beginPath();x.arc(sx,sy,sr,0,TAU);x.fill();
 }
 x.restore();
}

/* ======================= TAB 1: UNIVERSAL GRAVITATION ======================= */
/* Fg = G m₁ m₂ / r², G = 6.67 × 10⁻¹¹ N·m²/kg².
   Cavendish balance: two 7.26 kg balls 0.30 m apart attract with 3.9 × 10⁻⁸ N.
   Equal and opposite force arrows, F vs r inverse-square graph, buttons:
   Cavendish (7.26 kg, 0.30 m), Double a mass (×2), Double the distance (×¼).
   Story links to keplers-laws.html at the start without repeating Kepler's 3 laws. */
const F_CAV=G_CONST*7.26*7.26/(0.30*0.30); /* 3.9062e-8 N ≈ 3.9 × 10⁻⁸ N */
let lawLang='en';
function lawCalc(P){
 const F=G_CONST*P.m1*P.m2/(P.r*P.r);
 const isCav=Math.abs(P.m1-7.26)<.015&&Math.abs(P.m2-7.26)<.015&&Math.abs(P.r-0.30)<.006;
 return {F,isCav,ratioCav:F/F_CAV};
}
function lawArrowUnits(F,halfGap){
 /* Linear around Cavendish so ×2 and ×¼ are visually exact 2× and ¼× in arrow length! */
 const q=F/F_CAV;
 const raw=q<=2.4?(0.48*q):(0.48*2.4*Math.pow(q/2.4,.32));
 return Math.max(.10,Math.min(halfGap*.86,raw));
}
function ensureLawExtra(L){
 const host=$('#p-law');if(!host)return;
 const A=ar(L),groups=host.querySelectorAll('.panel .group');
 const gStory=groups[0],gCtl=groups[1];
 /* 1. Link to keplers-laws.html right inside the Guided story card */
 if(gStory){
  let kp=gStory.querySelector('.grav-kepler');
  if(!kp){
   kp=document.createElement('p');kp.className='grav-kepler';
   const nav=gStory.querySelector('.sk-nav');
   if(nav)gStory.insertBefore(kp,nav);else gStory.appendChild(kp);
  }
  if(kp.dataset.lang!==L){
   kp.dataset.lang=L;
   kp.innerHTML=A
    ?'لقوانين كبلر الثلاثة لحركة الكواكب: <a href="keplers-laws.html">افتح مختبر قوانين كبلر ←</a>'
    :'For Kepler’s three laws of planetary motion: <a href="keplers-laws.html">Open Kepler’s Laws →</a>';
  }
 }
 /* 2. Cavendish, Double a mass (×2), and Double the distance (×¼) buttons in Controls */
 if(gCtl){
  let row=gCtl.querySelector('.grav-actions');
  if(!row){
   row=document.createElement('div');row.className='grav-actions';
   const bCav=document.createElement('button');bCav.type='button';bCav.className='btn';bCav.dataset.act='cav';
   const bM2=document.createElement('button');bM2.type='button';bM2.className='btn';bM2.dataset.act='dblM';
   const bR2=document.createElement('button');bR2.type='button';bR2.className='btn';bR2.dataset.act='dblR';
   bCav.onclick=()=>{
    const kit=window.__grLaw;if(!kit)return;
    kit.state.ref=null;
    setKitParams('#p-law','law',kit,{m1:7.26,m2:7.26,r:0.30});
   };
   bM2.onclick=()=>{
    const kit=window.__grLaw;if(!kit)return;
    let mBase=kit.P.m1;if(mBase*2>60)mBase=7.26;
    const f0=G_CONST*mBase*kit.P.m2/(kit.P.r*kit.P.r);
    const mNew=+(mBase*2).toFixed(2);
    kit.state.ref={r:kit.P.r,F:f0,tag:'×2',kind:'mass'};kit.state.pulse=1;
    setKitParams('#p-law','law',kit,{m1:mNew});
   };
   bR2.onclick=()=>{
    const kit=window.__grLaw;if(!kit)return;
    let rBase=kit.P.r;if(rBase*2>1.20)rBase=0.30;
    const f0=G_CONST*kit.P.m1*kit.P.m2/(rBase*rBase);
    const rNew=+(rBase*2).toFixed(2);
    kit.state.ref={r:rBase,F:f0,tag:'×¼',kind:'dist'};kit.state.pulse=1;
    setKitParams('#p-law','law',kit,{r:rNew});
   };
   row.append(bCav,bM2,bR2);
   const h2=gCtl.querySelector('h2');
   if(h2&&h2.nextSibling)gCtl.insertBefore(row,h2.nextSibling);else gCtl.appendChild(row);
  }
  const kit=window.__grLaw,P=kit?kit.P:{m1:7.26,m2:7.26,r:.3},S=kit?kit.state:{};
  const isCav=Math.abs(P.m1-7.26)<.015&&Math.abs(P.m2-7.26)<.015&&Math.abs(P.r-.30)<.006;
  const [bCav,bM2,bR2]=row.children;
  bCav.textContent=A?'كافندش ('+LRI('7.26 kg, 0.30 m')+')':'Cavendish (7.26 kg, 0.30 m)';
  bCav.setAttribute('aria-pressed',String(isCav&&!S.ref));
  bM2.textContent=A?'ضاعف كتلة ('+LRI('×2')+')':'Double a mass (×2)';
  bM2.setAttribute('aria-pressed',String(!!(S.ref&&S.ref.kind==='mass')));
  bR2.textContent=A?'ضاعف المسافة ('+LRI('×¼')+')':'Double the distance (×¼)';
  bR2.setAttribute('aria-pressed',String(!!(S.ref&&S.ref.kind==='dist')));
 }
}
const LAW={
 init(P){return {t:0,rVis:P.r,ref:null,pulse:0,sndTag:''}},
 onParam(id,v,S){
  /* Clear ratio badge if user drags sliders manually after a button press (unless triggered right on button click) */
  if(S.pulse<=0.92)S.ref=null;
 },
 act(name,S){
  if(name==='clrRef')S.ref=null;
  if(name==='refCav2x'){S.ref={r:0.30,F:F_CAV,tag:'×2',kind:'mass'};S.pulse=1}
  if(name==='refCav4th'){S.ref={r:0.30,F:F_CAV,tag:'×¼',kind:'dist'};S.pulse=1}
 },
 step(dt,P,S,snd){
  S.t+=dt;
  S.rVis+=(P.r-S.rVis)*Math.min(1,dt*14);
  if(S.pulse===1&&snd&&snd.on&&S.ref){
   snd.blip(S.ref.kind==='mass'?580:260,.09,.04);
  }
  if(S.pulse>0)S.pulse=Math.max(0,S.pulse-dt*1.2);
 },
 readout(S,P,L){
  lawLang=L;ensureLawExtra(L);
  const A=ar(L),K=lawCalc(P),fStr=K.isCav?'3.9 × 10⁻⁸ N':sciS(K.F,2)+' N';
  const rows=[
   [A?'قوة الجذب '+LRI('Fg'):'Gravitational force Fg',fStr],
   [A?'على '+LRI('m₁')+' وعلى '+LRI('m₂'):'On m₁ and on m₂',A?'متساويتان ومتعاكستان':'Equal & opposite'],
   [A?'الكتلتان '+LRI('m₁ ، m₂'):'Masses m₁, m₂',nf(P.m1,2)+' kg, '+nf(P.m2,2)+' kg'],
   [A?'المسافة بين المركزين '+LRI('r'):'Centre distance r',nf(P.r,2)+' m']
  ];
  if(S.ref){
   rows.push([A?'نسبة التغير':'Force ratio',S.ref.tag+' ('+sciS(S.ref.F,1)+' → '+sciS(K.F,1)+' N)']);
  }else{
   rows.push([A?'ثابت الجذب العام '+LRI('G'):'Constant G','6.67 × 10⁻¹¹ N·m²/kg²']);
  }
  return rows;
 },
 badge(S,P,L){
  lawLang=L;ensureLawExtra(L);
  const K=lawCalc(P);
  if(S.ref)return tr(L,`Fg = ${sciS(K.F,2)} N (${S.ref.tag})`,LRI(`Fg = ${sciS(K.F,2)} N (${S.ref.tag})`));
  if(K.isCav)return tr(L,'Cavendish: 3.9 × 10⁻⁸ N','كافندش: '+LRI('3.9 × 10⁻⁸ N'));
  return tr(L,`Fg = ${sciS(K.F,2)} N`,LRI(`Fg = ${sciS(K.F,2)} N`));
 },
 hud(x,V,C,S,P,L,hi){
  const A=ar(L),K=lawCalc(P);
  if(V.w>=640){
   const B=boxes(V,1)[0],sm=B.w<210;
   /* Inverse-square graph: Fg vs distance r */
   panel(x,B,C,hi==='graph'||hi==='dist',A?'منحنى التربيع العكسي: Fg مقابل r':'Inverse-square graph: Fg vs r',A);
   const rMin=0.15,rMax=1.20;
   const fAtMin=G_CONST*P.m1*P.m2/(0.22*0.22),fMax=Math.max(K.F*1.22,S.ref?S.ref.F*1.2:0,fAtMin);
   const gx=B.x+(sm?22:42),gy=B.y+(sm?20:26),gw=B.w-(sm?32:54),gh=B.h-(sm?30:46);
   const px=rv=>gx+((rv-rMin)/(rMax-rMin))*gw,py=fv=>gy+gh-Math.min(1,Math.max(0,fv/fMax))*gh;
   x.save();x.direction='ltr';
   x.strokeStyle=alpha2(C.ink,.42);x.lineWidth=1.1;
   x.beginPath();x.moveTo(gx,gy);x.lineTo(gx,gy+gh);x.lineTo(gx+gw,gy+gh);x.stroke();
   x.strokeStyle=C.accent||'#0A6A88';x.lineWidth=2.2;x.beginPath();
   for(let i=0;i<=64;i++){
    const rv=rMin+(rMax-rMin)*(i/64),fv=G_CONST*P.m1*P.m2/(rv*rv);
    const xx=px(rv),yy=py(fv);i===0?x.moveTo(xx,yy):x.lineTo(xx,yy);
   }
   x.stroke();
   if(S.ref){
    const rx0=px(S.ref.r),ry0=py(S.ref.F),rx1=px(P.r),ry1=py(K.F);
    x.strokeStyle=C.brass||'#B8913A';x.lineWidth=1.5;x.setLineDash([4,3]);
    x.beginPath();x.moveTo(rx0,ry0);x.lineTo(rx1,ry1);x.stroke();x.setLineDash([]);
    x.fillStyle=C.brass||'#B8913A';x.beginPath();x.arc(rx0,ry0,sm?3.5:4.8,0,TAU);x.fill();
    x.font='700 '+(sm?'11':'13')+'px "IBM Plex Mono",monospace';
    x.fillStyle=C.hot||'#D9534F';x.textAlign='left';
    x.fillText('Fg '+S.ref.tag,Math.min(gx+gw-56,Math.max(gx+8,(rx0+rx1)/2+6)),Math.max(gy+14,(ry0+ry1)/2-4));
   }
   const cxp=px(P.r),cyp=py(K.F);
   x.strokeStyle=alpha2(C.hot||'#D9534F',.55);x.lineWidth=1.1;x.setLineDash([3,3]);
   x.beginPath();x.moveTo(cxp,gy+gh);x.lineTo(cxp,cyp);x.lineTo(gx,cyp);x.stroke();x.setLineDash([]);
   x.fillStyle=C.hot||'#D9534F';x.strokeStyle='#fff';x.lineWidth=1.5;
   x.beginPath();x.arc(cxp,cyp,sm?4.2:5.5,0,TAU);x.fill();x.stroke();
   if(!sm){
    x.fillStyle=C.muted;x.font='600 9.5px "IBM Plex Mono",monospace';
    x.textAlign='center';x.fillText('0.15',gx,gy+gh+12);x.fillText('0.60',px(0.60),gy+gh+12);x.fillText('1.20 m',gx+gw-10,gy+gh+12);
    x.textAlign='left';x.fillStyle=C.accent||'#0A6A88';x.font='700 10px "IBM Plex Mono",monospace';
    x.fillText('Fg ∝ 1/r²',gx+8,gy+13);
    x.fillStyle=C.ink;x.fillText(`(${nf(P.r,2)} m, ${K.isCav?'3.9 × 10⁻⁸':sciS(K.F,2)} N)`,gx+8,gy+27);
   }
   x.restore();
  }

  /* Bottom-left live equation box */
  const fDisp=K.isCav?'3.9 × 10⁻⁸':sciS(K.F,2);
  const rows=V.w>=640?[
   {k:1,t:`Fg = G m₁ m₂ ÷ r² = (6.67 × 10⁻¹¹)(${nf(P.m1,2)})(${nf(P.m2,2)}) ÷ (${nf(P.r,2)})²`},
   {k:2,t:`Fg = ${fDisp} N`+(S.ref?`   [changed by ${S.ref.tag} from ${sciS(S.ref.F,1)} N]`:(K.isCav?'   (Cavendish balance: 7.26 kg balls at 0.30 m)':''))},
   {k:3,ar:A,sm:true,t:hi==='earth'
    ?(A?'بمعرفة G نَزِن الأرض: '+LRI('mE = gRₑ² ÷ G ≈ 5.97 × 10²⁴ kg')+'.':'Knowing G lets us "weigh the Earth": mE = g Rₑ² ÷ G ≈ 5.97 × 10²⁴ kg.')
    :(A?'القوتان على الكرتين متساويتان في المقدار ومتعاكستان في الاتجاه دائمًا.':'The forces on the two masses are always equal in size and opposite in direction.')}
  ]:[
   {k:1,t:`Fg = Gm₁m₂/r² = ${fDisp} N`+(S.ref?` (${S.ref.tag})`:'')},
   {k:2,t:`m₁=${nf(P.m1,2)} kg · m₂=${nf(P.m2,2)} kg · r=${nf(P.r,2)} m`}
  ];
  eqBox(x,V,C,A?'قانون الجذب العام لنيوتن':'Newton’s law of universal gravitation',rows,A,hi==='force'||hi==='earth');
 },
 draw2d(x,V,C,S,P,hi){
  const wide=V.w>=640,W3=wide?Math.min(332,V.w*.36):0,R=wide?V.w-W3-20:V.w-12;
  const cx=R*.50,cy=wide?V.h*.43:V.h*.50;
  const K=lawCalc(P),span=Math.min(R*.72,380),pxPerM=span/1.25;
  const half=Math.max(46,(S.rVis*pxPerM)/2),x1=cx-half,x2=cx+half;
  const r1=Math.max(16,Math.min(36,11*Math.cbrt(P.m1))),r2=Math.max(16,Math.min(36,11*Math.cbrt(P.m2)));
  x.save();x.direction='ltr';
  /* Graduated track */
  const trY=cy+42,trL=cx-span*.56,trW=span*1.12;
  x.fillStyle=C.dark?'#24343d':'#cbd5e1';
  x.beginPath();x.roundRect?x.roundRect(trL,trY,trW,12,5):x.rect(trL,trY,trW,12);x.fill();
  x.strokeStyle=alpha2(C.ink,.35);x.lineWidth=1;
  for(let i=0;i<=12;i++){
   const tx=trL+12+(trW-24)*(i/12);
   x.beginPath();x.moveTo(tx,trY);x.lineTo(tx,trY+(i%3===0?8:4));x.stroke();
  }
  /* Sliding cradles */
  [[x1,r1],[x2,r2]].forEach(([bx])=>{
   x.fillStyle=C.dark?'#475569':'#64748b';
   x.fillRect(bx-14,cy+18,28,24);
  });
  /* Cavendish torsion fibre hint when Cavendish or highlighted */
  if(K.isCav||hi==='earth'){
   x.strokeStyle=alpha2(C.brass||'#B8913A',.55);x.lineWidth=1.5;x.setLineDash([4,3]);
   x.beginPath();x.moveTo(cx,cy-82);x.lineTo(cx,cy-18);x.moveTo(x1,cy-18);x.lineTo(x2,cy-18);x.stroke();x.setLineDash([]);
  }
  /* Spheres m1 and m2 */
  const drawBall=(bx,rad,cTop,cBot,lbl,mVal,isHi)=>{
   const g=x.createRadialGradient(bx-rad*.3,cy-rad*.3,rad*.12,bx,cy,rad);
   g.addColorStop(0,cTop);g.addColorStop(1,cBot);
   x.fillStyle=g;x.beginPath();x.arc(bx,cy,rad,0,TAU);x.fill();
   x.strokeStyle=isHi?(C.accent||'#0A6A88'):'rgba(255,255,255,.4)';x.lineWidth=isHi?3:1.4;x.stroke();
   x.fillStyle='#fff';x.font='700 12px "IBM Plex Mono",monospace';x.textAlign='center';x.textBaseline='middle';
   x.fillText(lbl,bx,cy);
   x.fillStyle=C.ink;x.font='700 11px "IBM Plex Mono",monospace';x.textBaseline='alphabetic';
   x.fillText(nf(mVal,2)+' kg',bx,cy-rad-10);
  };
  drawBall(x1,r1,'#38bdf8','#0a6a88','m₁',P.m1,hi==='balls');
  drawBall(x2,r2,'#f59e0b','#9a581c','m₂',P.m2,hi==='balls');
  /* Equal & opposite gravitational force arrows */
  const maxA=Math.max(18,half-Math.max(r1,r2)-6);
  const aPx=Math.max(14,Math.min(maxA,(K.F/F_CAV<=2.4?(40*K.F/F_CAV):(40*2.4*Math.pow((K.F/F_CAV)/2.4,.32)))));
  const fCol=C.hot||'#D9534F';
  arrow(x,x1+r1+2,cy,x1+r1+2+aPx,cy,fCol,3.2);
  arrow(x,x2-r2-2,cy,x2-r2-2-aPx,cy,fCol,3.2);
  x.fillStyle=fCol;x.font='700 11px "IBM Plex Mono",monospace';x.textAlign='center';
  x.fillText('Fg = '+(K.isCav?'3.9 × 10⁻⁸':sciS(K.F,2))+' N',cx,cy-Math.max(r1,r2)-26);
  /* Centre-to-centre distance r dimension line */
  const dy=trY+28;
  x.strokeStyle=C.accent||'#0A6A88';x.lineWidth=1.5;
  x.beginPath();x.moveTo(x1,trY+12);x.lineTo(x1,dy+5);x.moveTo(x2,trY+12);x.lineTo(x2,dy+5);x.stroke();
  arrow(x,cx-34,dy,x1+2,dy,C.accent||'#0A6A88',1.8);
  arrow(x,cx+34,dy,x2-2,dy,C.accent||'#0A6A88',1.8);
  x.fillStyle=C.accent||'#0A6A88';x.font='700 11px "IBM Plex Mono",monospace';
  x.fillText('r = '+nf(P.r,2)+' m',cx,dy+4);
  x.restore();
 },
 three:null
};
const GL={};
LAW.three={fov:()=>44,
 build(TH,sc){
  lights(TH,sc);const g=GL;
  g.floor=new TH.Mesh(new TH.BoxGeometry(9.6,.18,4.8),new TH.MeshStandardMaterial({color:0xe2e8f0,roughness:.85}));
  g.floor.position.set(0,-1.32,0);sc.add(g.floor);
  /* Graduated track beam */
  const railM=new TH.MeshStandardMaterial({color:0x475569,metalness:.55,roughness:.36});
  g.rail=new TH.Mesh(new TH.BoxGeometry(6.4,.16,.52),railM);g.rail.position.set(0,-.98,0);sc.add(g.rail);
  const groove=new TH.Mesh(new TH.BoxGeometry(6.2,.04,.14),new TH.MeshStandardMaterial({color:0x1e293b,roughness:.6}));
  groove.position.set(0,-.89,0);sc.add(groove);
  for(let i=0;i<=12;i++){
   const tk=new TH.Mesh(new TH.BoxGeometry(.025,.03,.16),new TH.MeshStandardMaterial({color:0xe2e8f0,roughness:.6}));
   tk.position.set(-2.7+i*.45,-.89,.20);sc.add(tk);
  }
  /* Sliding carriages + lead spheres m1 and m2 */
  const carM=new TH.MeshStandardMaterial({color:0x64748b,metalness:.45,roughness:.42});
  g.car1=new TH.Mesh(new TH.BoxGeometry(.52,.22,.48),carM);
  g.car2=new TH.Mesh(new TH.BoxGeometry(.52,.22,.48),carM);
  const post1=new TH.Mesh(new TH.CylinderGeometry(.055,.07,.45,14),carM);post1.position.y=.25;g.car1.add(post1);
  const post2=new TH.Mesh(new TH.CylinderGeometry(.055,.07,.45,14),carM);post2.position.y=.25;g.car2.add(post2);
  sc.add(g.car1,g.car2);
  g.b1=new TH.Mesh(new TH.SphereGeometry(1,30,22),new TH.MeshStandardMaterial({color:0x0a6a88,metalness:.55,roughness:.28}));
  g.b2=new TH.Mesh(new TH.SphereGeometry(1,30,22),new TH.MeshStandardMaterial({color:0xc27832,metalness:.55,roughness:.28}));
  sc.add(g.b1,g.b2);
  /* Subtle Cavendish torsion wire arch above track */
  g.arch=new TH.Group();
  const wireM=new TH.MeshStandardMaterial({color:0x94a3b8,metalness:.6,roughness:.35});
  const topMast=new TH.Mesh(new TH.CylinderGeometry(.02,.02,1.65,10),wireM);topMast.position.set(0,.85,-.35);
  const crossArm=new TH.Mesh(new TH.BoxGeometry(2.3,.035,.035),new TH.MeshStandardMaterial({color:0xb8913a,metalness:.65,roughness:.3}));
  crossArm.position.set(0,.12,-.35);
  g.arch.add(topMast,crossArm);sc.add(g.arch);
  /* Equal & opposite gravitational force arrows */
  g.a1=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),.6,0xd9534f,.20,.14);
  g.a2=new TH.ArrowHelper(new TH.Vector3(-1,0,0),new TH.Vector3(),.6,0xd9534f,.20,.14);
  sc.add(g.a1,g.a2);
  /* Centre-to-centre r line & labels */
  g.rLine=polyLine(TH,0x0a6a88,2,.9);sc.add(g.rLine);
  g.l1=label3(TH,'m₁','#0a6a88',.30);
  g.l2=label3(TH,'m₂','#b45309',.30);
  g.lF=label3(TH,'Fg','#d9534f',.32);
  g.lR=label3(TH,'r = 0.30 m','#0a6a88',.28);
  sc.add(g.l1,g.l2,g.lF,g.lR);
 },
 update(TH,S,P,C,hi){
  const g=GL,dark=C.dark,bg=dark?'rgba(15,24,34,.88)':'rgba(255,255,255,.92)',K=lawCalc(P);
  g.floor.material.color.set(dark?'#18232c':'#e2e8f0');
  const sep=1.28+S.rVis*3.45,x1=-sep/2,x2=sep/2,yB=-.12;
  const rad1=Math.max(.22,Math.min(.52,.175*Math.cbrt(P.m1)));
  const rad2=Math.max(.22,Math.min(.52,.175*Math.cbrt(P.m2)));
  g.car1.position.set(x1,-.79,0);g.car2.position.set(x2,-.79,0);
  g.b1.position.set(x1,yB,0);g.b1.scale.setScalar(rad1);
  g.b2.position.set(x2,yB,0);g.b2.scale.setScalar(rad2);
  g.b1.material.emissive.setHex(hi==='balls'?0x082f3d:0);
  g.b2.material.emissive.setHex(hi==='balls'?0x361f08:0);
  g.arch.visible=K.isCav||hi==='earth';
  /* Equal & opposite force arrows growing/shrinking with Fg */
  const halfGap=Math.max(.18,sep/2-Math.max(rad1,rad2)-.04);
  const aLen=lawArrowUnits(K.F,halfGap);
  const fHex=dark?0xff7b73:0xd9534f;
  g.a1.setColor(new TH.Color(fHex));g.a2.setColor(new TH.Color(fHex));
  setArrow(TH,g.a1,x1+rad1+.02,yB,0,1,0,aLen,0);
  setArrow(TH,g.a2,x2-rad2-.02,yB,0,-1,0,aLen,0);
  setLine(g.rLine,[[x1,-.62,.34],[x2,-.62,.34]]);
  relabel(g.l1,`m₁ = ${nf(P.m1,2)} kg`,dark?'#56c3df':'#0a6a88',bg);g.l1.position.set(x1,yB+rad1+.34,0);
  relabel(g.l2,`m₂ = ${nf(P.m2,2)} kg`,dark?'#fbbf24':'#9a581c',bg);g.l2.position.set(x2,yB+rad2+.34,0);
  const fTxt=(K.isCav?'3.9 × 10⁻⁸':sciS(K.F,2))+' N'+(S.ref?' ('+S.ref.tag+')':'');
  relabel(g.lF,'Fg = '+fTxt,dark?'#ff8a80':'#c0392b',bg);g.lF.position.set(0,yB+Math.max(rad1,rad2)+.68,0);
  relabel(g.lR,'r = '+nf(P.r,2)+' m',dark?'#56c3df':'#0a6a88',bg);g.lR.position.set(0,-.62,.52);
 },
 observer(){return clear({pos:[.4,1.15,5.9],look:[0,-.15,0]},.72)},
 zoom(){return clear({pos:[.15,.55,3.7],look:[0,-.1,0]},.55)},
 ride(S){const sep=1.28+S.rVis*3.45;return {pos:[-sep/2+.22,.28,.35],look:[sep/2,-.12,0]}}
};
const LAW_SPEC={id:'law',lang:'en',cam:'observer',title:{en:'Universal gravitation',ar:'الجذب العام'},
 ui:{en:{ride:'From ball m₁'},ar:{ride:'من الكرة m₁'}},
 alt:{en:'Two lead spheres m₁ and m₂ on a graduated track attract each other with equal and opposite gravitational forces Fg = Gm₁m₂/r², plotted live on an F-versus-r inverse-square graph.',ar:'كرتان من الرصاص m₁ و m₂ على مسار مدرج تتجاذبان بقوتين متساويتين ومتعاكستين Fg = Gm₁m₂/r² مع رسم بياني لعلاقة التربيع العكسي.'},
 params:[
  {id:'m1',hero:true,label:{en:'Mass m₁',ar:'الكتلة '+LRI('m₁')},min:1.00,max:60.00,step:.01,value:7.26,fmt:v=>(+v).toFixed(2)+' kg'},
  {id:'m2',label:{en:'Mass m₂',ar:'الكتلة '+LRI('m₂')},min:1.00,max:60.00,step:.01,value:7.26,fmt:v=>(+v).toFixed(2)+' kg'},
  {id:'r',label:{en:'Centre distance r',ar:'المسافة بين المركزين '+LRI('r')},min:0.15,max:1.20,step:.01,value:0.30,fmt:v=>(+v).toFixed(2)+' m'}
 ],
 elements:[
  {id:'force',label:{en:'Equal & opposite Fg',ar:'قوتان متساويتان ومتعاكستان'},note:{en:'Even when m₁ and m₂ are very different, m₁ pulls on m₂ just as hard as m₂ pulls on m₁: |F₁ on ₂| = |F₂ on ₁| = Gm₁m₂/r².',ar:'حتى لو اختلفت الكتلتان كثيرًا، تجذب '+LRI('m₁')+' الكتلة '+LRI('m₂')+' بنفس مقدار القوة التي تجذب بها '+LRI('m₂')+' الكتلة '+LRI('m₁')+' وفي الاتجاه المعاكس.'}},
  {id:'graph',label:{en:'Inverse-square law (1/r²)',ar:'قانون التربيع العكسي '+LRI('(1/r²)')},note:{en:'Because r is squared in the denominator, doubling r cuts Fg to ¼, and halving r multiplies Fg by 4.',ar:'لأن المسافة '+LRI('r')+' مربّعة في المقام، فإن مضاعفة المسافة تقلل القوة إلى الربع '+LRI('(¼)')+'، وتنصيف المسافة يضاعف القوة 4 مرات.'}},
  {id:'earth',label:{en:'Cavendish: weighing Earth',ar:'كافندش: وزن الأرض'},note:{en:'Henry Cavendish measured the tiny force between lead spheres on a torsion balance to find G = 6.67 × 10⁻¹¹ N·m²/kg², allowing scientists to calculate Earth’s mass mE = gRₑ²/G.',ar:'قاس هنري كافندش قوة التجاذب الضئيلة بين كرات الرصاص بميزان الليّ لإيجاد '+LRI('G = 6.67 × 10⁻¹¹ N·m²/kg²')+'، ومنها حُسبت كتلة الأرض '+LRI('mE = gRₑ²/G')+'.'}}
 ],
 beats:[
  {label:{en:'Cavendish: two 7.26 kg balls at 0.30 m',ar:'تجربة كافندش: كرتان '+LRI('7.26 kg')+' على بُعد '+LRI('0.30 m')},cam:'observer',reset:true,set:{m1:7.26,m2:7.26,r:0.30},act:'clrRef',play:true,focus:'force',
   caption:{en:'Any two masses attract with Fg = Gm₁m₂/r², where G = 6.67 × 10⁻¹¹ N·m²/kg². On a Cavendish balance, two 7.26 kg spheres 0.30 m apart attract with 3.9 × 10⁻⁸ N — equal and opposite on both balls!',ar:'كل كتلتين تتجاذبان بالقوة '+LRI('Fg = Gm₁m₂/r²')+' حيث '+LRI('G = 6.67 × 10⁻¹¹ N·m²/kg²')+'. في ميزان كافندش تتجاذب كرتان كتلة كل منهما '+LRI('7.26 kg')+' تفصلهما '+LRI('0.30 m')+' بقوة '+LRI('3.9 × 10⁻⁸ N')+' متساوية ومتعاكسة!'}},
  {label:{en:'Double one mass → force doubles (×2)',ar:'مضاعفة إحدى الكتلتين ← تتضاعف القوة '+LRI('(×2)')},cam:'observer',reset:false,set:{m1:14.52,m2:7.26,r:0.30},act:'refCav2x',play:true,focus:'force',
   caption:{en:'Double m₁ from 7.26 kg to 14.52 kg while keeping r = 0.30 m: Fg doubles (×2) to 7.8 × 10⁻⁸ N. Notice that BOTH force arrows double together — the heavier ball and lighter ball still pull each other equally!',ar:'ضاعِف '+LRI('m₁')+' من '+LRI('7.26 kg')+' إلى '+LRI('14.52 kg')+' مع بقاء '+LRI('r = 0.30 m')+': تتضاعف '+LRI('Fg')+' مرتين '+LRI('(×2)')+' إلى '+LRI('7.8 × 10⁻⁸ N')+'، ويبقى السهمان متساويين في الطول!'}},
  {label:{en:'Double the distance → quarter force (×¼)',ar:'مضاعفة المسافة ← ربع القوة '+LRI('(×¼)')},cam:'observer',reset:false,set:{m1:7.26,m2:7.26,r:0.60},act:'refCav4th',play:true,focus:'graph',
   caption:{en:'Move the two 7.26 kg balls from 0.30 m to 0.60 m apart (2× the distance). Because r is squared in Fg = Gm₁m₂/r², the force drops to one quarter (×¼, about 9.8 × 10⁻⁹ N)!',ar:'أبعِد الكرتين ('+LRI('7.26 kg')+') من '+LRI('0.30 m')+' إلى '+LRI('0.60 m')+' (ضعف المسافة). لأن '+LRI('r')+' مربّعة في المقام، تهبط القوة إلى الربع '+LRI('(×¼)')+' أي نحو '+LRI('9.8 × 10⁻⁹ N')+'!'}},
  {label:{en:'Knowing G lets us "weigh the Earth"',ar:'معرفة '+LRI('G')+' تتيح لنا «وزن الأرض»'},cam:'zoom',reset:false,set:{m1:7.26,m2:7.26,r:0.30},act:'clrRef',play:true,focus:'earth',
   caption:{en:'Before Cavendish measured G, nobody knew Earth’s mass in kilograms. Once G is known, setting an object’s weight mg equal to GmEm/Rₑ² gives Earth’s mass: mE = gRₑ²/G ≈ 5.97 × 10²⁴ kg!',ar:'قبل قياس كافندش لثابت الجذب '+LRI('G')+' لم تكن كتلة الأرض معروفة. وبمساواة الوزن '+LRI('mg')+' بقوة الجذب '+LRI('GmEm/Rₑ²')+' نجد كتلة الأرض: '+LRI('mE = gRₑ²/G ≈ 5.97 × 10²⁴ kg')+'!'}}
 ],
 module:LAW
};

/* ======================= TAB 2: NEWTON'S CANNON ======================= */
/* Newton's thought experiment: tall mountain above the atmosphere with a horizontal cannon.
   Mountain peak launch radius r₀ = 7.00 × 10⁶ m (above Rₑ = 6.38 × 10⁶ m).
   Circular orbital speed at peak: v_circ = √(G mE / r₀) ≈ 7.54 × 10³ m/s (7.54 km/s).
   Slow shots land near the mountain, faster shots curve farther around Earth, and at
   orbital speed the ball falls all the way around Earth in an orbit. Keeps trails of shots! */
const R_MTN=7.00e6, V_CIRC_MTN=Math.sqrt(GM/R_MTN)/1e3; /* 7.5422 km/s */
const TRAIL_COLS=['#d97706','#2563eb','#16a34a','#9333ea','#e11d48','#0891b2'];
let canLang='en';
function canFire(S,vKm,keepTrails){
 if(!keepTrails)S.trails=[];
 /* Save previous active shot trail if it moved */
 if(keepTrails&&S.cur&&S.cur.pts.length>3){
  S.trails.push({pts:S.cur.pts.slice(),v:S.cur.v0,col:S.cur.col,status:S.cur.status,landPt:S.cur.landPt});
  if(S.trails.length>5)S.trails.shift();
 }
 const col=TRAIL_COLS[(S.trails.length)%TRAIL_COLS.length];
 S.cur={x:0,y:R_MTN,vx:vKm*1e3,vy:0,v0:vKm,col,pts:[[0,R_MTN]],angSum:0,prevAng:Math.PI/2,status:'flying',landPt:null,sndFire:true};
}
function ensureCanExtra(L){
 const host=$('#p-cannon');if(!host)return;
 const A=ar(L),gCtl=host.querySelectorAll('.panel .group')[1];
 if(!gCtl)return;
 let row=gCtl.querySelector('.grav-actions');
 if(!row){
  row=document.createElement('div');row.className='grav-actions';
  const bFire=document.createElement('button');bFire.type='button';bFire.className='btn primary';
  const bOrb=document.createElement('button');bOrb.type='button';bOrb.className='btn';
  const bClr=document.createElement('button');bClr.type='button';bClr.className='btn';
  bFire.onclick=()=>{const kit=window.__grCannon;if(kit){canFire(kit.state,kit.P.v0,true);kit.play(true)}};
  bOrb.onclick=()=>{
   const kit=window.__grCannon;if(!kit)return;
   const vc=+V_CIRC_MTN.toFixed(2);
   kit.state.__noAutoFire=true;
   setKitParams('#p-cannon','cannon',kit,{v0:vc});
   kit.state.__noAutoFire=false;
   canFire(kit.state,vc,true);kit.play(true);
  };
  bClr.onclick=()=>{const kit=window.__grCannon;if(kit){canFire(kit.state,kit.P.v0,false);kit.play(true)}};
  row.append(bFire,bOrb,bClr);
  const h2=gCtl.querySelector('h2');
  if(h2&&h2.nextSibling)gCtl.insertBefore(row,h2.nextSibling);else gCtl.appendChild(row);
 }
 const [bFire,bOrb,bClr]=row.children;
 bFire.textContent=A?'أطلق المدفع':'Fire cannon';
 bOrb.textContent=A?'السرعة المدارية ('+LRI('7.54 km/s')+')':'Orbital speed (7.54 km/s)';
 bClr.textContent=A?'مسح المسارات':'Clear trails';
}
const CAN={
 init(P){const S={t:0,trails:[],cur:null,__noAutoFire:false};canFire(S,P.v0,false);return S},
 onParam(id,v,S,P){
  if(id==='v0'&&!S.__noAutoFire)canFire(S,P.v0,true);
 },
 act(name,S,P){
  if(name==='beat1'){S.trails=[];canFire(S,3.00,false)}
  if(name==='beat2'){
   S.trails=[];canFire(S,3.00,false);
   for(let i=0;i<140;i++)CAN.step(.025,{v0:3.00},S);
   canFire(S,5.80,true);
  }
  if(name==='beat3'){
   S.trails=[];
   [3.00,5.80].forEach((vv,k)=>{canFire(S,vv,k>0);for(let i=0;i<180;i++)CAN.step(.025,{v0:vv},S)});
   canFire(S,+V_CIRC_MTN.toFixed(2),true);
  }
  if(name==='beat4'){
   S.trails=[];
   [3.00,5.80,+V_CIRC_MTN.toFixed(2)].forEach((vv,k)=>{canFire(S,vv,k>0);for(let i=0;i<220;i++)CAN.step(.025,{v0:vv},S)});
   canFire(S,8.36,true);
  }
 },
 step(dt,P,S,snd){
  S.t+=dt;
  const c=S.cur;if(!c)return;
  if(c.sndFire){c.sndFire=false;if(snd&&snd.on)snd.blip(210,.08,.04)}
  if(c.status==='landed'||c.status==='escaped')return;
  /* Velocity-Verlet integration in physical meters (time scale: ~900 sim-s per real second) */
  const simDt=Math.min(.04,dt)*980,sub=24,h=simDt/sub;
  for(let i=0;i<sub;i++){
   const r2=c.x*c.x+c.y*c.y,r=Math.sqrt(r2),invR3=-GM/(r2*r);
   const ax=c.x*invR3,ay=c.y*invR3;
   const nx=c.x+c.vx*h+.5*ax*h*h,ny=c.y+c.vy*h+.5*ay*h*h;
   const nr2=nx*nx+ny*ny,nr=Math.sqrt(nr2);
   if(nr<=RE){
    /* Interpolate exact touch point on Earth's surface r = Rₑ */
    const s=RE/nr;c.x=nx*s;c.y=ny*s;c.vx=0;c.vy=0;
    c.status='landed';c.landPt=[c.x,c.y];c.pts.push([c.x,c.y]);
    if(snd&&snd.on)snd.blip(115,.09,.035);
    break;
   }
   if(nr>RE*5.2){c.status='escaped';break}
   const nInv=-GM/(nr2*nr),nax=nx*nInv,nay=ny*nInv;
   c.vx+=.5*(ax+nax)*h;c.vy+=.5*(ay+nay)*h;c.x=nx;c.y=ny;
   const ang=Math.atan2(c.y,c.x);
   let da=ang-c.prevAng;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;
   c.angSum+=Math.abs(da);c.prevAng=ang;
   if(c.angSum>=TAU&&c.status==='flying'){
    c.status=Math.abs(c.v0-V_CIRC_MTN)<.14?'circular':'ellipse';
    if(snd&&snd.on)snd.blip(520,.11,.04);
   }
  }
  const last=c.pts[c.pts.length-1];
  if(c.angSum<=TAU*1.04&&(!last||Math.hypot(c.x-last[0],c.y-last[1])>RE*.035)){
   if(c.pts.length<320)c.pts.push([c.x,c.y]);
  }
 },
 readout(S,P,L){
  canLang=L;ensureCanExtra(L);
  const A=ar(L),c=S.cur,rNow=c?Math.hypot(c.x,c.y):R_MTN,vNow=c?Math.hypot(c.vx,c.vy)/1e3:P.v0;
  const stTxt=!c?'–':c.status==='landed'?(A?'سقطت على الأرض':'Landed on Earth'):c.status==='circular'?(A?'مدار دائري مستمر!':'Circular orbit!'):c.status==='ellipse'?(A?'مدار إهليلجي مغلق!':'Elliptical orbit!'):c.status==='escaped'?(A?'أفلتت بعيدًا':'Escaped'):(A?'تسقط حول الأرض…':'Falling around Earth…');
  return [
   [A?'سرعة الإطلاق '+LRI('v₀'):'Launch speed v₀',nf(P.v0,2)+' km/s ('+sciS(P.v0*1e3,2)+' m/s)'],
   [A?'سرعة المدار الدائري':'Circular orbit speed',nf(V_CIRC_MTN,2)+' km/s ('+sciS(V_CIRC_MTN*1e3,2)+' m/s)'],
   [A?'السرعة الحالية '+LRI('v'):'Current speed v',c&&c.status==='landed'?'0.00 km/s':nf(vNow,2)+' km/s'],
   [A?'البُعد عن المركز '+LRI('r'):'Distance from centre r',sciS(rNow,2)+' m'],
   [A?'نتيجة الطلقة':'Shot outcome',stTxt],
   [A?'المسارات المحفوظة':'Saved shot trails',String(S.trails.length+(c?1:0))]
  ];
 },
 badge(S,P,L){
  canLang=L;ensureCanExtra(L);
  const c=S.cur;
  if(c&&c.status==='circular')return tr(L,`v₀ = ${nf(c.v0,2)} km/s · Orbit!`,LRI(`v₀ = ${nf(c.v0,2)} km/s`)+' · مدار!');
  if(c&&c.status==='ellipse')return tr(L,`v₀ = ${nf(c.v0,2)} km/s · Ellipse`,LRI(`v₀ = ${nf(c.v0,2)} km/s`));
  return tr(L,`v₀ = ${nf(P.v0,2)} km/s`,LRI(`v₀ = ${nf(P.v0,2)} km/s`));
 },
 hud(x,V,C,S,P,L,hi){
  const A=ar(L);
  if(V.w>=640){
   const B=boxes(V,1)[0],sm=B.w<210;
   panel(x,B,C,hi==='trails',A?'سجل الطلقات المحفوظة':'Shot trails log',A);
   const all=[...S.trails,...(S.cur?[S.cur]:[])].slice(-5);
   x.save();
   all.forEach((trObj,i)=>{
    const yy=B.y+(sm?27:32)+i*(sm?12:18);if(yy>B.y+B.h-6)return;
    const outcome=trObj.status==='landed'?(A?'سقطت':'Landed'):trObj.status==='circular'?(A?'مدار دائري':'Circular orbit'):trObj.status==='ellipse'?(A?'مدار إهليلجي':'Ellipse orbit'):(A?'في الجو':'In flight');
    x.direction='ltr';
    x.fillStyle=trObj.col;x.beginPath();x.arc(B.x+14,yy-3.5,4.2,0,TAU);x.fill();
    x.fillStyle=C.ink;x.font='600 '+(sm?'9.5':'11')+'px '+(A?'system-ui':'"IBM Plex Mono",monospace');x.textAlign='left';
    x.fillText(`#${i+1}  ${nf(trObj.v||trObj.v0,2)} km/s · ${outcome}`,B.x+24,yy);
   });
   x.restore();
  }
  const rows=V.w>=640?[
   {k:1,t:`Circular orbit speed at cannon: v = √(GmE ÷ r) = ${sciS(V_CIRC_MTN*1e3,2)} m/s (${nf(V_CIRC_MTN,2)} km/s)`},
   {k:2,t:`Your shot: v₀ = ${sciS(P.v0*1e3,2)} m/s (${nf(P.v0,2)} km/s)`},
   {k:3,ar:A,sm:true,t:A?'كلما زادت سرعة الكرة سقطت أبعد، حتى تنحني الأرض تحتها بنفس معدل سقوطها فتدور في مدار!':'The faster the ball, the farther it lands — until Earth curves away beneath it as fast as it falls!'}
  ]:[
   {k:1,t:`v_orbit ≈ ${nf(V_CIRC_MTN,2)} km/s · Shot: ${nf(P.v0,2)} km/s (${S.trails.length+(S.cur?1:0)} trails)`}
  ];
  eqBox(x,V,C,A?'مدفع نيوتن والسقوط المداري':'Newton’s cannon & orbital free fall',rows,A,hi==='cannon'||hi==='orbit');
 },
 draw2d(x,V,C,S,P,hi){
  drawStars2D(x,V,C.dark);
  const wide=V.w>=640,W3=wide?Math.min(332,V.w*.36):0,Rbox=wide?V.w-W3-16:V.w;
  const cx=Rbox*.48,cy=wide?V.h*.46:V.h*.46;
  const maxRe=S.cur&&S.cur.v0>7.9?2.05:1.62;
  const pxPerM=Math.min(Rbox,wide?V.h-110:V.h-115)*.43/(maxRe*RE);
  const RePx=RE*pxPerM,toX=mx=>cx+mx*pxPerM,toY=my=>cy-my*pxPerM;
  drawEarth2D(x,cx,cy,RePx,0,false,C.dark);
  const mTopY=toY(R_MTN),mBaseY=toY(RE*.94),mHalfW=Math.max(14,RePx*.22);
  x.save();
  x.fillStyle='#57534e';
  x.beginPath();x.moveTo(cx-mHalfW,mBaseY);x.lineTo(cx,mTopY+2);x.lineTo(cx+mHalfW,mBaseY);x.closePath();x.fill();
  x.fillStyle='#f8fafc';
  x.beginPath();x.moveTo(cx-mHalfW*.38,mTopY+(mBaseY-mTopY)*.38);x.lineTo(cx,mTopY+2);x.lineTo(cx+mHalfW*.38,mTopY+(mBaseY-mTopY)*.38);x.closePath();x.fill();
  x.fillStyle=hi==='cannon'?(C.accent||'#0A6A88'):(C.dark?'#e2e8f0':'#1e293b');
  x.fillRect(cx-2,mTopY-4,16,6);
  x.fillStyle='#b45309';x.beginPath();x.arc(cx,mTopY+2,4.2,0,TAU);x.fill();
  S.trails.forEach(trObj=>{
   x.strokeStyle=alpha2(trObj.col,.72);x.lineWidth=2;x.setLineDash([4,3]);
   x.beginPath();trObj.pts.forEach((p,i)=>{const xx=toX(p[0]),yy=toY(p[1]);i===0?x.moveTo(xx,yy):x.lineTo(xx,yy)});x.stroke();x.setLineDash([]);
   if(trObj.landPt){x.fillStyle=trObj.col;x.beginPath();x.arc(toX(trObj.landPt[0]),toY(trObj.landPt[1]),4,0,TAU);x.fill()}
  });
  const c=S.cur;
  if(c){
   x.strokeStyle=c.col;x.lineWidth=2.6;
   x.beginPath();c.pts.forEach((p,i)=>{const xx=toX(p[0]),yy=toY(p[1]);i===0?x.moveTo(xx,yy):x.lineTo(xx,yy)});x.stroke();
   const bx=toX(c.x),by=toY(c.y);
   if(c.status!=='landed'){
    const r=Math.hypot(c.x,c.y)||1;
    arrow(x,bx,by,bx-(c.x/r)*26,by+(c.y/r)*26,C.hot||'#D9534F',2.2);
    const vm=Math.hypot(c.vx,c.vy)||1,vPx=Math.min(38,14+(vm/1e3)*2.6);
    arrow(x,bx,by,bx+(c.vx/vm)*vPx,by-(c.vy/vm)*vPx,C.ok||'#1E8A55',2.2);
   }
   x.fillStyle=c.col;x.strokeStyle='#fff';x.lineWidth=1.6;
   x.beginPath();x.arc(bx,by,5.5,0,TAU);x.fill();x.stroke();
  }
  x.restore();
 },
 three:null
};
const GC={};
CAN.three={fov:()=>45,
 build(TH,sc){
  lights(TH,sc);const g=GC;
  const R=1.55;g.R=R;g.scale=R/RE;
  g.stars=makeStars3D(TH,180,32);sc.add(g.stars);
  g.earth=makeEarth3D(TH,R);sc.add(g.earth);
  /* Very tall mountain at North summit (0, R, 0) up to y = R_MTN * scale */
  const peakY=R_MTN*g.scale,mH=peakY-R*.84;
  g.mtn=new TH.Group();
  const rock=new TH.Mesh(new TH.ConeGeometry(.38,mH,22),new TH.MeshStandardMaterial({color:0x6b635b,roughness:.85}));
  rock.position.y=R*.84+mH*.5;
  const snow=new TH.Mesh(new TH.ConeGeometry(.145,mH*.38,20),new TH.MeshStandardMaterial({color:0xf8fafc,roughness:.6}));
  snow.position.y=peakY-mH*.19+.004;
  /* Cannon carriage & horizontal barrel on summit */
  const wheelM=new TH.MeshStandardMaterial({color:0x92400e,roughness:.65});
  [-.055,.055].forEach(dz=>{
   const w=new TH.Mesh(new TH.CylinderGeometry(.055,.055,.024,14),wheelM);
   w.rotation.x=Math.PI/2;w.position.set(-.01,peakY+.025,dz);g.mtn.add(w);
  });
  const barrel=new TH.Mesh(new TH.CylinderGeometry(.040,.056,.27,16),new TH.MeshStandardMaterial({color:0x1e293b,metalness:.75,roughness:.28}));
  barrel.rotation.z=-Math.PI/2;barrel.position.set(.085,peakY+.055,0);
  g.mtn.add(rock,snow,barrel);sc.add(g.mtn);
  g.saved=TRAIL_COLS.map(col=>{
   const ln=polyLine(TH,new TH.Color(col).getHex(),325,.75);
   const dot=new TH.Mesh(new TH.SphereGeometry(.042,12,10),new TH.MeshBasicMaterial({color:col}));
   dot.visible=false;sc.add(ln,dot);return {ln,dot};
  });
  g.curLine=polyLine(TH,0xd97706,325,1);sc.add(g.curLine);
  g.ball=new TH.Mesh(new TH.SphereGeometry(.066,18,14),new TH.MeshStandardMaterial({color:0xf59e0b,emissive:0x451a03,metalness:.4,roughness:.3}));
  sc.add(g.ball);
  g.aG=new TH.ArrowHelper(new TH.Vector3(0,-1,0),new TH.Vector3(),.4,0xd9534f,.14,.10);
  g.aV=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),.5,0x1e8a55,.14,.10);
  sc.add(g.aG,g.aV);
  g.lCan=label3(TH,'Cannon','#1e293b',.23);sc.add(g.lCan);
 },
 update(TH,S,P,C,hi){
  const g=GC,dark=C.dark,scK=g.scale,bg=dark?'rgba(15,24,34,.88)':'rgba(255,255,255,.92)';
  g.stars.visible=dark;
  g.saved.forEach((slot,i)=>{
   const trObj=S.trails[i];
   if(!trObj){slot.ln.geometry.setDrawRange(0,0);slot.dot.visible=false;return}
   slot.ln.material.color.set(trObj.col);
   setLine(slot.ln,trObj.pts.map(p=>[p[0]*scK,p[1]*scK,.01]));
   if(trObj.landPt){slot.dot.visible=true;slot.dot.material.color.set(trObj.col);slot.dot.position.set(trObj.landPt[0]*scK,trObj.landPt[1]*scK,.02)}
   else slot.dot.visible=false;
  });
  const c=S.cur;
  if(c){
   g.curLine.material.color.set(c.col);
   g.ball.material.color.set(c.col);
   setLine(g.curLine,c.pts.map(p=>[p[0]*scK,p[1]*scK,.02]));
   const bx=c.x*scK,by=c.y*scK;
   g.ball.position.set(bx,by,.02);g.ball.visible=true;
   if(c.status!=='landed'){
    const r=Math.hypot(c.x,c.y)||1;
    setArrow(TH,g.aG,bx,by,.02,-c.x/r,-c.y/r,.42,0);
    const vm=Math.hypot(c.vx,c.vy)||1;
    setArrow(TH,g.aV,bx,by,.02,c.vx/vm,c.vy/vm,Math.min(.72,.22+(vm/1e3)*.055),0);
   }else{g.aG.visible=g.aV.visible=false}
  }
  const el=sceneEl(),wide=!el||el.clientWidth>=640;
  relabel(g.lCan,`v₀ = ${nf(P.v0,2)} km/s`,dark?'#e2e8f0':'#1e293b',bg);
  g.lCan.position.set(-.68,R_MTN*scK+.12,0);
  g.lCan.visible=wide&&(hi==='cannon'||S.trails.length===0);
 },
 observer(S,P){const d=P.v0>7.9?7.0:5.8;return clear({pos:[0,.25,d],look:[0,.05,0]},.72)},
 zoom(){return clear({pos:[.7,1.55,2.7],look:[.25,1.45,0]},.45)},
 ride(S){
  const c=S.cur,scK=1.55/RE;
  if(!c||c.status==='landed')return {pos:[0,R_MTN*scK+.16,.15],look:[1.2,R_MTN*scK-.1,0]};
  const bx=c.x*scK,by=c.y*scK,vm=Math.hypot(c.vx,c.vy)||1,ux=c.vx/vm,uy=c.vy/vm,r=Math.hypot(bx,by)||1;
  return {pos:[bx+(bx/r)*.16-ux*.25,by+(by/r)*.16-uy*.25,.12],look:[bx+ux*1.1,by+uy*1.1,0]};
 }
};
const CAN_SPEC={id:'cannon',lang:'en',cam:'observer',title:{en:"Newton's cannon",ar:'مدفع نيوتن'},
 ui:{en:{ride:'Ride the ball'},ar:{ride:'رافِق القذيفة'}},
 alt:{en:'Earth with a very tall mountain and a horizontal cannon at the summit. Slow cannonballs fall to Earth nearby, faster ones curve farther around Earth, and at orbital speed the ball circles Earth completely.',ar:'الأرض وعليها جبل شاهق ومدفع أفقي في قمته. الطلقات البطيئة تسقط قريبًا، والأسرع تسقط أبعد، وعند السرعة المدارية تدور الكرة حول الأرض كاملة.'},
 params:[
  {id:'v0',hero:true,label:{en:'Launch speed v₀',ar:'سرعة الإطلاق '+LRI('v₀')},min:1.50,max:8.80,step:.02,value:3.00,fmt:v=>(+v).toFixed(2)+' km/s'}
 ],
 elements:[
  {id:'cannon',label:{en:'Mountain cannon',ar:'مدفع الجبل الشاهق'},note:{en:'Newton imagined a cannon high above Earth’s atmosphere so air resistance would not slow the cannonball.',ar:'تخيّل نيوتن مدفعًا على جبل شاهق فوق الغلاف الجوي حتى لا تُبطئه مقاومة الهواء.'}},
  {id:'orbit',label:{en:'Falling around Earth',ar:'السقوط حول الأرض'},note:{en:'An orbiting ball never stops falling toward Earth’s centre — it moves sideways fast enough that Earth’s curved surface drops away at the same rate!',ar:'الكرة في مدارها لا تتوقف عن السقوط نحو مركز الأرض، لكنها تتحرك جانبيًا بسرعة تجعل سطح الأرض الكروي ينحني تحتها بنفس معدل سقوطها!'}},
  {id:'trails',label:{en:'Saved shot trails',ar:'مسارات الطلقات'},note:{en:'Every shot leaves its coloured path so you can compare sub-orbital arcs, a circular orbit, and an elliptical orbit.',ar:'تترك كل طلقة مسارها الملون لتقارن بين أقواس السقوط والمدار الدائري والمدار الإهليلجي.'}}
 ],
 beats:[
  {label:{en:'Slow shot: lands near the mountain',ar:'طلقة بطيئة: تسقط قرب الجبل'},cam:'observer',reset:false,set:{v0:3.00},act:'beat1',play:true,focus:'cannon',
   caption:{en:'Fire horizontally at 3.00 km/s. Gravity pulls the cannonball downward into a curved path that hits Earth not far from the mountain.',ar:'أطلِق الكرة أفقيًا بسرعة '+LRI('3.00 km/s')+'. تسحبها الجاذبية نحو مركز الأرض في مسار منحنٍ فتسقط قريبًا من قاعدة الجبل.'}},
  {label:{en:'Faster shot: lands much farther away',ar:'طلقة أسرع: تسقط أبعد كثيرًا'},cam:'observer',reset:false,set:{v0:5.80},act:'beat2',play:true,focus:'trails',
   caption:{en:'Increase launch speed to 5.80 km/s. As the ball falls, Earth’s round surface curves downward beneath it, carrying the shot almost halfway around the globe!',ar:'ارفع سرعة الإطلاق إلى '+LRI('5.80 km/s')+'. أثناء سقوط الكرة ينحني سطح الأرض الكروي تحتها، فتقطع الكرة نحو نصف محيط الأرض قبل سقوطها!'}},
  {label:{en:'Orbital speed: falls all the way around Earth!',ar:'السرعة المدارية: تسقط حول الأرض في مدار دائري!'},cam:'observer',reset:false,set:{v0:+V_CIRC_MTN.toFixed(2)},act:'beat3',play:true,focus:'orbit',
   caption:{en:'At v = √(GmE/r) ≈ 7.54 km/s (7.54 × 10³ m/s at this mountain peak), Earth’s surface curves away at the exact rate the ball falls. The cannonball circles Earth in a closed orbit!',ar:'عند السرعة المدارية '+LRI('v = √(GmE/r) ≈ 7.54 km/s')+' ينحني سطح الأرض بنفس معدل سقوط الكرة تمامًا، فتدور حول الأرض في مدار دائري مغلق!'}},
  {label:{en:'Faster than circular: an elliptical orbit',ar:'أسرع من المدار الدائري: مدار إهليلجي'},cam:'observer',reset:false,set:{v0:8.36},act:'beat4',play:true,focus:'trails',
   caption:{en:'Fire even faster (8.36 km/s): the ball swings farther out on the opposite side of Earth, slows down, and curves back to the mountain peak in an ellipse!',ar:'عند إطلاقها بسرعة أكبر ('+LRI('8.36 km/s')+') تبتعد الكرة أكثر في الجهة المقابلة للأرض ثم تعود إلى قمة الجبل في مدار إهليلجي!'}}
 ],
 module:CAN
};

/* ======================= TAB 3: SATELLITES ======================= */
/* Circular satellite orbits: r = Rₑ + h (measured from Earth's centre!),
   v = √(G mE / r), T = 2π √(r³ / (G mE)).
   Book values & presets:
   1. Example 2: h = 225 km above surface, book rounds r = 6.60 × 10⁶ m
      (gives v ≈ 7.77 × 10³ m/s, T ≈ 5.34 × 10³ s ≈ 89 min).
   2. Practice: satellite at r = 6.70 × 10³ km (h = 320 km above Rₑ = 6380 km);
      compared with Moon (27.3 days at 3.9 × 10⁵ km).
   3. Landsat 8: makes about 14 orbits a day (h ≈ 890 km gives ~14.0 orbits/day).
   4. Geosynchronous: T = 1 day (24 h = 8.64 × 10⁴ s), r ≈ 4.22 × 10⁷ m (h ≈ 3.58 × 10⁴ km),
      satellite stays above the same spot while Earth turns!
   5. Beat on astronauts in free fall: astronaut & station fall around Earth together. */
const SAT_PRESETS=[
 {id:'ex2',h:225,en:'Example 2 (225 km)',ar:'المثال 2 ('+LRI('225 km')+')'},
 {id:'prac',h:320,en:'Practice (6.70 × 10³ km)',ar:'التدريب ('+LRI('6.70 × 10³ km')+')'},
 {id:'land',h:890,en:'Landsat 8 (~14/day)',ar:'لاندسات 8 (~14/يوم)'},
 {id:'geo',h:35847,en:'Geosynchronous (24 h)',ar:'متزامن مع الأرض ('+LRI('24 h')+')'}
];
let satLang='en';
function satCalc(P){
 const isEx2=P.h===225,isPrac=P.h===320,isLand=Math.abs(P.h-890)<=15,isGeo=Math.abs(P.h-35847)<=80;
 /* In Example 2 (225 km), the book prints r = 6.60 × 10⁶ m (2 decimal places in 10⁶ m) */
 const r=isEx2?6.60e6:(RE+P.h*1e3);
 const v=Math.sqrt(GM/r),T=TAU*Math.sqrt((r*r*r)/GM);
 const g=GM/(r*r),orbitsDay=T_DAY/T;
 return {r,hKm:P.h,v,T,Tmin:T/60,Thr:T/3600,g,orbitsDay,isEx2,isPrac,isLand,isGeo};
}
function satVisRatio(r){
 /* Smooth visual radius in units of Earth radius R_vis so low orbits (1.035 Rₑ) don't clip into Earth */
 const q=r/RE;
 return 1.13+(q-1.03)*0.76;
}
function ensureSatExtra(L){
 const host=$('#p-sat');if(!host)return;
 const A=ar(L),gCtl=host.querySelectorAll('.panel .group')[1];
 if(!gCtl)return;
 let row=gCtl.querySelector('.grav-actions');
 if(!row){
  row=document.createElement('div');row.className='grav-actions';
  SAT_PRESETS.forEach(pr=>{
   const b=document.createElement('button');b.type='button';b.className='btn';b.dataset.pr=pr.id;
   b.onclick=()=>{
    const kit=window.__grSat;if(!kit)return;
    kit.state.freefall=false;
    setKitParams('#p-sat','sat',kit,{h:pr.h,spd:pr.id==='geo'?3:2});
   };
   row.appendChild(b);
  });
  const h2=gCtl.querySelector('h2');
  if(h2&&h2.nextSibling)gCtl.insertBefore(row,h2.nextSibling);else gCtl.appendChild(row);
 }
 const kit=window.__grSat,hNow=kit?kit.P.h:225;
 SAT_PRESETS.forEach((pr,i)=>{
  const b=row.children[i];
  b.textContent=A?pr.ar:pr.en;
  const on=pr.id==='geo'?Math.abs(hNow-35847)<=80:pr.id==='land'?Math.abs(hNow-890)<=15:hNow===pr.h;
  b.setAttribute('aria-pressed',String(on));
 });
}
const SAT={
 init(){return {t:0,satAng:.35,earthAng:.35,freefall:false}},
 onParam(id,v,S){
  if(id==='h'&&Math.abs(v-35847)<=80){
   /* Align satellite directly over the ground-station beacon so lockstep is crystal clear */
   S.satAng=S.earthAng;
  }
 },
 act(name,S){
  if(name==='lockGeo'){S.earthAng=.35;S.satAng=.35;S.freefall=false}
  if(name==='normal'){S.freefall=false}
  if(name==='freefall'){S.freefall=true}
 },
 step(dt,P,S){
  S.t+=dt;
  const K=satCalc(P);
  /* Physical time multiplier so both LEO (~89 min) and Geosynchronous (24 h) animate smoothly */
  const simSecPerReal=P.spd===1?700:P.spd===2?1600:9600;
  const dSim=Math.min(.05,dt)*simSecPerReal;
  S.earthAng=(S.earthAng+(TAU/T_DAY)*dSim)%TAU;
  S.satAng=(S.satAng+(TAU/K.T)*dSim)%TAU;
 },
 readout(S,P,L){
  satLang=L;ensureSatExtra(L);
  const A=ar(L),K=satCalc(P);
  const tExtra=K.T<7200?` (${nf(K.Tmin,1)} min)`:` (${nf(K.Thr,1)} h)`;
  return [
   [A?'الارتفاع فوق السطح '+LRI('h'):'Altitude above surface h',K.hKm>=1e4?sciS(K.hKm,2)+' km':K.hKm+' km'],
   [A?'نصف القطر المداري '+LRI('r'):'Orbital radius r (from centre)',sciS(K.r,2)+' m'],
   [A?'السرعة المدارية '+LRI('v'):'Orbital speed v',sciS(K.v,2)+' m/s'],
   [A?'الزمن الدوري '+LRI('T'):'Orbital period T',sciS(K.T,2)+' s'+tExtra],
   [A?'الدورات في اليوم':'Orbits per day',nf(K.orbitsDay,1)+(A?' دورة/يوم':' / day')],
   [A?'تسارع الجاذبية في المدار':'Gravity g at orbit',nf(K.g,2)+' N/kg']
  ];
 },
 badge(S,P,L){
  satLang=L;ensureSatExtra(L);
  const K=satCalc(P);
  if(S.freefall)return tr(L,`Free fall: g = ${nf(K.g,1)} N/kg`,'سقوط حر: '+LRI(`g = ${nf(K.g,1)} N/kg`));
  if(K.isGeo)return tr(L,'Geosynchronous · T = 24 h','مدار متزامن: '+LRI('T = 24 h'));
  if(K.isEx2)return tr(L,'Ex. 2: r = 6.60 × 10⁶ m','المثال 2: '+LRI('r = 6.60 × 10⁶ m'));
  return tr(L,`v = ${sciS(K.v,2)} m/s`,LRI(`v = ${sciS(K.v,2)} m/s`));
 },
 hud(x,V,C,S,P,L,hi){
  const A=ar(L),K=satCalc(P);
  if(V.w>=640){
   const B=boxes(V,1)[0],sm=B.w<210;
   if(S.freefall||hi==='freefall'){
    /* Free-fall astronaut callout diagram inside HUD card */
    panel(x,B,C,true,A?'رواد الفضاء في سقوط حر':'Astronauts in free fall',A);
    const cx=B.x+B.w*.5,cy=B.y+B.h*.54;
    x.save();x.direction='ltr';
    x.strokeStyle=C.accent||'#0A6A88';x.fillStyle=alpha2(C.accent||'#0A6A88',.10);x.lineWidth=2;
    const cw=sm?90:136,ch=sm?38:58;
    x.beginPath();x.roundRect?x.roundRect(cx-cw/2,cy-ch/2-6,cw,ch,8):x.rect(cx-cw/2,cy-ch/2-6,cw,ch);x.fill();x.stroke();
    x.fillStyle=C.ink;x.beginPath();x.arc(cx,cy-14,sm?5:7,0,TAU);x.fill();
    x.strokeStyle=C.ink;x.lineWidth=2.2;
    x.beginPath();x.moveTo(cx,cy-7);x.lineTo(cx,cy+7);x.moveTo(cx-10,cy-2);x.lineTo(cx+10,cy-4);x.moveTo(cx,cy+7);x.lineTo(cx-8,cy+15);x.moveTo(cx,cy+7);x.lineTo(cx+8,cy+14);x.stroke();
    arrow(x,cx-cw/2-12,cy-12,cx-cw/2-12,cy+16,C.hot||'#D9534F',2.2);
    arrow(x,cx+18,cy-10,cx+18,cy+18,C.hot||'#D9534F',2.2);
    arrow(x,cx-cw/2+10,cy-ch/2-14,cx+cw/2-10,cy-ch/2-14,C.ok||'#1E8A55',2.2);
    if(!sm){
     x.font='700 10px "IBM Plex Mono",monospace';x.textAlign='center';
     x.fillStyle=C.ok||'#1E8A55';x.fillText(`v = ${sciS(K.v,2)} m/s`,cx,cy-ch/2-19);
     x.fillStyle=C.hot||'#D9534F';
     if(A){
      x.direction='rtl';x.font='700 10.5px system-ui';
      x.fillText('يسقطان معًا عند '+LRI(`g = ${nf(K.g,1)} N/kg`)+' ← انعدام وزن!',cx,B.y+B.h-10);
     }else{
      x.fillText(`Both fall at g = ${nf(K.g,1)} N/kg → feel weightless!`,cx,B.y+B.h-10);
     }
    }
    x.restore();
   }else{
    /* Speed v & period T vs orbital radius r comparison card */
    panel(x,B,C,hi==='orbit'||hi==='geo',A?'السرعة v والزمن الدوري T مع r':'Speed v & period T vs radius r',A);
    const gx=B.x+(sm?20:36),gy=B.y+(sm?20:28),gw=B.w-(sm?30:50),gh=B.h-(sm?30:48);
    const rMin=6.55e6,rMax=4.65e7,px=rv=>gx+((rv-rMin)/(rMax-rMin))*gw;
    x.save();x.direction='ltr';
    x.strokeStyle=alpha2(C.ink,.4);x.lineWidth=1.1;
    x.beginPath();x.moveTo(gx,gy);x.lineTo(gx,gy+gh);x.lineTo(gx+gw,gy+gh);x.stroke();
    x.strokeStyle=C.ok||'#1E8A55';x.lineWidth=2;x.beginPath();
    for(let i=0;i<=56;i++){
     const rv=rMin+(rMax-rMin)*(i/56),vv=Math.sqrt(GM/rv),yy=gy+gh-(vv/8200)*gh;
     i===0?x.moveTo(px(rv),yy):x.lineTo(px(rv),yy);
    }
    x.stroke();
    x.strokeStyle=C.brass||'#B8913A';x.lineWidth=2;x.beginPath();
    for(let i=0;i<=56;i++){
     const rv=rMin+(rMax-rMin)*(i/56),tt=TAU*Math.sqrt((rv*rv*rv)/GM),yy=gy+gh-Math.min(1,tt/98000)*gh;
     i===0?x.moveTo(px(rv),yy):x.lineTo(px(rv),yy);
    }
    x.stroke();
    const xp=px(Math.min(rMax,Math.max(rMin,K.r)));
    const yv=gy+gh-(K.v/8200)*gh,yt=gy+gh-Math.min(1,K.T/98000)*gh;
    x.strokeStyle=alpha2(C.ink,.3);x.setLineDash([3,3]);x.beginPath();x.moveTo(xp,gy);x.lineTo(xp,gy+gh);x.stroke();x.setLineDash([]);
    x.fillStyle=C.ok||'#1E8A55';x.beginPath();x.arc(xp,yv,4.2,0,TAU);x.fill();
    x.fillStyle=C.brass||'#B8913A';x.beginPath();x.arc(xp,yt,4.2,0,TAU);x.fill();
    if(!sm){
     x.font='700 10px "IBM Plex Mono",monospace';x.textAlign='left';
     x.fillStyle=C.ok||'#1E8A55';x.fillText(`● v = ${sciS(K.v,2)} m/s`,gx+8,gy+12);
     x.fillStyle=C.brass||'#B8913A';x.fillText(`● T = ${sciS(K.T,2)} s (${K.T<7200?nf(K.Tmin,1)+' min':nf(K.Thr,1)+' h'})`,gx+8,gy+25);
     x.fillStyle=C.muted;x.font='600 9.5px "IBM Plex Mono",monospace';
     x.textAlign='center';x.fillText('LEO',gx+12,gy+gh+12);x.fillText('Geo (4.22×10⁷ m)',px(4.22e7)-12,gy+gh+12);
    }
    x.restore();
   }
  }

  /* Live equations box */
  const rSum=K.isEx2
   ?'r = Rₑ + h = 6.38 × 10⁶ + 2.25 × 10⁵ ≈ 6.60 × 10⁶ m  (from Earth’s centre)'
   :`r = Rₑ + h = 6.38 × 10⁶ + ${sciS(K.hKm*1e3,2)} = ${sciS(K.r,2)} m`;
  const noteRow=K.isPrac
   ?(A?'بمقارنة القمر ('+LRI('27.3 d')+' عند '+LRI('3.9 × 10⁵ km')+') مع '+LRI('6.70 × 10³ km')+' نجد '+LRI('T ≈ 89 min')+'.':'You can also scale from the Moon (27.3 d at 3.9 × 10⁵ km) to r = 6.70 × 10³ km.')
   :K.isGeo
   ?(A?'زمن الدورة يوم واحد ('+LRI('24 h')+'): يبقى القمر الصناعي فوق نفس البقعة بينما تدور الأرض!':'Period = 1 day (24 h): the satellite stays above the exact same spot as Earth turns!')
   :K.isLand
   ?(A?'يكمل القمر الصناعي لاندسات 8 نحو 14 دورة يوميًا لمسح سطح الأرض.':'Landsat 8 completes about 14 orbits a day while Earth rotates underneath.')
   :(A?'تُقاس r دائمًا من مركز الأرض ('+LRI('r = Rₑ + h')+')، وليس من السطح فقط.':'Always measure r from Earth’s centre (r = Rₑ + h), never altitude h alone!');
  const rows=V.w>=640?[
   {k:1,t:rSum},
   {k:2,t:`v = √(GmE ÷ r) = ${sciS(K.v,2)} m/s   ·   T = 2π√(r³ ÷ GmE) = ${sciS(K.T,2)} s (${K.T<7200?nf(K.Tmin,1)+' min':nf(K.Thr,1)+' h'})`},
   {k:3,ar:A,sm:true,t:noteRow}
  ]:[
   {k:1,t:`r = ${sciS(K.r,2)} m · v = ${sciS(K.v,2)} m/s`},
   {k:2,t:`T = ${sciS(K.T,2)} s (${K.T<7200?nf(K.Tmin,1)+' min':nf(K.Thr,1)+' h'})`}
  ];
  eqBox(x,V,C,A?'مدارات الأقمار الصناعية':'Circular satellite orbits',rows,A,hi==='orbit'||hi==='geo');
 },
 draw2d(x,V,C,S,P,hi){
  drawStars2D(x,V,C.dark);
  const wide=V.w>=640,W3=wide?Math.min(332,V.w*.36):0,Rbox=wide?V.w-W3-16:V.w;
  const cx=Rbox*.48,cy=wide?V.h*.45:V.h*.45;
  const K=satCalc(P),vRatio=satVisRatio(K.r);
  const maxPx=Math.min(Rbox,wide?V.h-115:V.h-120)*.43;
  const orbPx=maxPx,RePx=Math.max(18,orbPx/vRatio);
  drawEarth2D(x,cx,cy,RePx,-S.earthAng,true,C.dark);
  x.save();x.direction='ltr';
  const gx=cx+Math.cos(-S.earthAng)*RePx*.96,gy=cy+Math.sin(-S.earthAng)*RePx*.96;
  x.fillStyle='#f59e0b';x.strokeStyle='#fff';x.lineWidth=1.4;
  x.beginPath();x.arc(gx,gy,4.5,0,TAU);x.fill();x.stroke();
  x.strokeStyle=alpha2(C.accent||'#0A6A88',.65);x.lineWidth=1.8;x.setLineDash([6,4]);
  x.beginPath();x.arc(cx,cy,orbPx,0,TAU);x.stroke();x.setLineDash([]);
  const sa=-S.satAng,sx=cx+Math.cos(sa)*orbPx,sy=cy+Math.sin(sa)*orbPx;
  x.strokeStyle=K.isGeo?'#f59e0b':alpha2(C.accent||'#0A6A88',.45);
  x.lineWidth=K.isGeo?2:1.3;x.setLineDash([4,3]);
  x.beginPath();x.moveTo(cx,cy);x.lineTo(sx,sy);x.stroke();x.setLineDash([]);
  const ux=Math.cos(sa),uy=Math.sin(sa),tx=Math.sin(sa),ty=-Math.cos(sa);
  arrow(x,sx,sy,sx-ux*26,sy-uy*26,C.hot||'#D9534F',2.4);
  const vLen=Math.max(18,Math.min(42,(K.v/7800)*38));
  arrow(x,sx,sy,sx+tx*vLen,sy+ty*vLen,C.ok||'#1E8A55',2.4);
  x.save();x.translate(sx,sy);x.rotate(sa);
  x.fillStyle='#1d4ed8';x.strokeStyle='#93c5fd';x.lineWidth=1;
  x.fillRect(-4,-16,8,11);x.fillRect(-4,5,8,11);
  x.fillStyle='#eab308';x.fillRect(-5,-5,10,10);
  x.restore();
  x.fillStyle=C.ink;x.font='700 10.5px "IBM Plex Mono",monospace';x.textAlign='center';
  x.fillText('r = '+sciS(K.r,2)+' m',cx+(sx-cx)*.52+14,cy+(sy-cy)*.52-8);
  x.restore();
 },
 three:null
};
const GS={};
function makeSatellite3D(TH){
 const g=new TH.Group();
 const bus=new TH.Mesh(new TH.BoxGeometry(.22,.22,.28),new TH.MeshStandardMaterial({color:0xd97706,metalness:.65,roughness:.3}));
 const dish=new TH.Mesh(new TH.ConeGeometry(.11,.08,16,1,true),new TH.MeshStandardMaterial({color:0xe2e8f0,metalness:.5,roughness:.35,side:TH.DoubleSide}));
 dish.rotation.z=Math.PI/2;dish.position.x=-.15;
 const panelM=new TH.MeshStandardMaterial({color:0x1d4ed8,metalness:.35,roughness:.25});
 const wingL=new TH.Mesh(new TH.BoxGeometry(.08,.025,.62),panelM);wingL.position.z=-.47;
 const wingR=new TH.Mesh(new TH.BoxGeometry(.08,.025,.62),panelM);wingR.position.z=.47;
 const spar=new TH.Mesh(new TH.CylinderGeometry(.016,.016,1.55,10),new TH.MeshStandardMaterial({color:0x94a3b8,metalness:.7,roughness:.3}));
 spar.rotation.x=Math.PI/2;
 /* Free-fall astronaut figure beside spacecraft (visible during free-fall beat!) */
 const astro=new TH.Group();
 const suitM=new TH.MeshStandardMaterial({color:0xf8fafc,roughness:.5});
 const visorM=new TH.MeshStandardMaterial({color:0xf59e0b,metalness:.8,roughness:.2});
 const torso=new TH.Mesh(new TH.BoxGeometry(.12,.18,.09),suitM);
 const helm=new TH.Mesh(new TH.SphereGeometry(.075,16,14),suitM);helm.position.y=.15;
 const visor=new TH.Mesh(new TH.SphereGeometry(.056,14,12),visorM);visor.position.set(.03,.15,.025);
 astro.add(torso,helm,visor);astro.position.set(.32,.18,.28);astro.visible=false;
 g.add(bus,dish,wingL,wingR,spar,astro);
 g.userData.astro=astro;
 return g;
}
SAT.three={fov:()=>45,
 build(TH,sc){
  lights(TH,sc);const g=GS;
  g.stars=makeStars3D(TH,200,45);sc.add(g.stars);
  g.earth=makeEarth3D(TH,1.0);sc.add(g.earth);
  const axis=new TH.Mesh(new TH.CylinderGeometry(.015,.015,2.45,10),new TH.MeshBasicMaterial({color:0x94a3b8,transparent:true,opacity:.45}));
  sc.add(axis);
  g.beacon=new TH.Mesh(new TH.SphereGeometry(.058,14,12),new TH.MeshBasicMaterial({color:0xf59e0b}));
  g.beacon.position.set(1.03,0,0);g.earth.add(g.beacon);
  g.orbRing=polyLine(TH,0x0a6a88,97,.78);sc.add(g.orbRing);
  g.rLine=polyLine(TH,0xf59e0b,2,.85);sc.add(g.rLine);
  g.sat=makeSatellite3D(TH);sc.add(g.sat);
  g.aG=new TH.ArrowHelper(new TH.Vector3(-1,0,0),new TH.Vector3(),.5,0xd9534f,.15,.11);
  g.aG2=new TH.ArrowHelper(new TH.Vector3(-1,0,0),new TH.Vector3(),.4,0xd9534f,.13,.09);
  g.aV=new TH.ArrowHelper(new TH.Vector3(0,0,-1),new TH.Vector3(),.6,0x1e8a55,.15,.11);
  sc.add(g.aG,g.aG2,g.aV);
  g.lR=label3(TH,'r','#0a6a88',.28);sc.add(g.lR);
 },
 update(TH,S,P,C,hi){
  const g=GS,dark=C.dark,K=satCalc(P),bg=dark?'rgba(15,24,34,.88)':'rgba(255,255,255,.92)';
  g.stars.visible=dark;
  g.earth.rotation.y=S.earthAng;
  const rv=satVisRatio(K.r);
  const ringPts=[];for(let i=0;i<=96;i++){const a=(i/96)*TAU;ringPts.push([Math.cos(a)*rv,0,-Math.sin(a)*rv])}
  setLine(g.orbRing,ringPts);
  const sx=Math.cos(S.satAng)*rv,sz=-Math.sin(S.satAng)*rv;
  g.sat.position.set(sx,0,sz);
  g.sat.rotation.y=S.satAng;
  const showFF=S.freefall||hi==='freefall';
  g.sat.userData.astro.visible=showFF;
  g.sat.userData.astro.position.y=.17+Math.sin(S.t*2.2)*.03;
  g.rLine.material.color.setHex(K.isGeo?0xf59e0b:(dark?0x56c3df:0x0a6a88));
  setLine(g.rLine,[[0,0,0],[sx,0,sz]]);
  const ux=sx/rv,uz=sz/rv,tx=-Math.sin(S.satAng),tz=-Math.cos(S.satAng);
  setArrow(TH,g.aG,sx,0,sz,-ux,0,Math.min(.62,Math.max(.30,rv*.26)),-uz);
  if(showFF){
   const wp=new TH.Vector3();g.sat.userData.astro.getWorldPosition(wp);
   setArrow(TH,g.aG2,wp.x,wp.y,wp.z,-ux,0,.38,-uz);
  }else g.aG2.visible=false;
  const vLen=Math.max(.34,Math.min(.95,(K.v/7800)*.82));
  setArrow(TH,g.aV,sx,0,sz,tx,0,vLen,tz);
  relabel(g.lR,'r = '+sciS(K.r,2)+' m',K.isGeo?(dark?'#fbbf24':'#b45309'):(dark?'#56c3df':'#0a6a88'),bg);
  g.lR.position.set(sx*.52,.28,sz*.52);
  g.lR.visible=!showFF;
 },
 observer(S,P){
  const rv=satVisRatio(satCalc(P).r),d=Math.max(4.4,rv*2.35);
  return clear({pos:[d*.18,d*.56,d*.88],look:[0,0,0]},.72);
 },
 zoom(S,P){
  const rv=satVisRatio(satCalc(P).r),sx=Math.cos(S.satAng)*rv,sz=-Math.sin(S.satAng)*rv;
  const ux=sx/rv,uz=sz/rv,tx=-Math.sin(S.satAng),tz=-Math.cos(S.satAng);
  return clear({pos:[sx+ux*.68-tx*1.12,.52,sz+uz*.68-tz*1.12],look:[sx*.92,.06,sz*.92]},.25);
 },
 ride(S,P){
  const rv=satVisRatio(satCalc(P).r),sx=Math.cos(S.satAng)*rv,sz=-Math.sin(S.satAng)*rv;
  const tx=-Math.sin(S.satAng),tz=-Math.cos(S.satAng);
  return {pos:[sx*1.06-tx*.45,.32,sz*1.06-tz*.45],look:[sx*.5+tx*.9,-.1,sz*.5+tz*.9]};
 }
};
const SAT_SPEC={id:'sat',lang:'en',cam:'observer',title:{en:'Satellites',ar:'الأقمار الصناعية'},
 ui:{en:{ride:'Ride satellite'},ar:{ride:'رافِق القمر'}},
 alt:{en:'A satellite in a circular orbit around a rotating blue-and-green Earth, showing orbital radius r from Earth’s centre, speed v = √(GmE/r), and period T = 2π√(r³/(GmE)).',ar:'قمر صناعي في مدار دائري حول أرض زرقاء وخضراء دوّارة، يوضح نصف القطر المداري r من مركز الأرض والسرعة v والزمن الدوري T.'},
 params:[
  {id:'h',hero:true,label:{en:'Altitude h above surface',ar:'الارتفاع '+LRI('h')+' فوق السطح'},min:200,max:40000,step:1,value:225,fmt:v=>v>=10000?sciS(v,2)+' km':v+' km'},
  {id:'spd',label:{en:'Time speed',ar:'سرعة عرض الزمن'},min:1,max:3,step:1,value:2,fmt:(v,L)=>[[L==='ar'?'هادئة':'Gentle'],[L==='ar'?'متوسطة':'Medium'],[L==='ar'?'سريعة (لدوران الأرض)':'Fast (24 h view)']][v-1][0]}
 ],
 elements:[
  {id:'orbit',label:{en:'r from Earth’s centre',ar:'قياس '+LRI('r')+' من مركز الأرض'},note:{en:'Always add Earth’s radius Rₑ = 6.38 × 10⁶ m to altitude h above the surface: r = Rₑ + h. Higher orbits have slower speed v and longer period T.',ar:'أضف دائمًا نصف قطر الأرض '+LRI('Rₑ = 6.38 × 10⁶ m')+' إلى الارتفاع '+LRI('h')+': '+LRI('r = Rₑ + h')+'. كلما ارتفع المدار قلّت السرعة '+LRI('v')+' وزاد الزمن الدوري '+LRI('T')+'.'}},
  {id:'geo',label:{en:'Geosynchronous orbit',ar:'المدار المتزامن مع الأرض'},note:{en:'A geosynchronous satellite has a period of one Earth day (24 h), so it turns at the exact rate of Earth and hovers over the same longitude.',ar:'القمر المتزامن مع الأرض زمنه الدوري يوم أرضي واحد ('+LRI('24 h')+')، فيدور بنفس معدل دوران الأرض ويبقى فوق الموقع نفسه.'}},
  {id:'freefall',label:{en:'Astronauts in free fall',ar:'رواد الفضاء في سقوط حر'},note:{en:'Gravity is NOT zero in orbit! Astronauts feel weightless because they and their station fall around Earth together with the exact same acceleration.',ar:'الجاذبية في المدار ليست صفرًا! يشعر رواد الفضاء بانعدام الوزن لأنهم ومحطتهم في سقوط حر مستمر حول الأرض بنفس التسارع.'}}
 ],
 beats:[
  {label:{en:'Example 2: satellite 225 km above Earth',ar:'المثال 2: قمر صناعي على ارتفاع '+LRI('225 km')},cam:'observer',reset:true,set:{h:225,spd:2},act:'normal',play:true,focus:'orbit',
   caption:{en:'Example 2: a satellite orbits 225 km above Earth’s surface, so r = 6.60 × 10⁶ m from Earth’s centre. Check v = √(GmE/r) and T = 2π√(r³/(GmE)) in Right now!',ar:'المثال 2: يدور قمر صناعي على ارتفاع '+LRI('225 km')+' فوق سطح الأرض، أي '+LRI('r = 6.60 × 10⁶ m')+' من مركز الأرض. تحقق من السرعة '+LRI('v = √(GmE/r)')+' والزمن الدوري '+LRI('T = 2π√(r³/(GmE))')+'!'}},
  {label:{en:'Practice: satellite at r = 6.70 × 10³ km',ar:'التدريب: قمر صناعي عند '+LRI('r = 6.70 × 10³ km')},cam:'observer',reset:false,set:{h:320,spd:2},act:'normal',play:true,focus:'orbit',
   caption:{en:'At orbital radius r = 6.70 × 10³ km (6.70 × 10⁶ m from Earth’s centre, 320 km above the surface), compare its period using T = 2π√(r³/(GmE)) or against the Moon (27.3 days at 3.9 × 10⁵ km).',ar:'عند نصف قطر مداري '+LRI('r = 6.70 × 10³ km')+' ('+LRI('6.70 × 10⁶ m')+' من مركز الأرض) يمكنك إيجاد الزمن الدوري بالمعادلة '+LRI('T = 2π√(r³/(GmE))')+' أو بمقارنته بالقمر ('+LRI('27.3 d')+' عند '+LRI('3.9 × 10⁵ km')+').'}},
  {label:{en:'Landsat 8: about 14 orbits a day',ar:'لاندسات 8: نحو 14 دورة في اليوم'},cam:'observer',reset:false,set:{h:890,spd:2},act:'normal',play:true,focus:'orbit',
   caption:{en:'Earth-observing satellites such as Landsat 8 make about 14 orbits a day. As Earth turns underneath, each pass photographs a new strip of land and sea.',ar:'أقمار رصد الأرض مثل «لاندسات 8» تكمل نحو '+LRI('14')+' دورة في اليوم. وبينما تدور الأرض تحتها يمسح القمر شريطًا جديدًا في كل دورة.'}},
  {label:{en:'Geosynchronous: stays over one spot!',ar:'مدار متزامن: يبقى فوق الموقع نفسه!'},cam:'observer',reset:false,set:{h:35847,spd:3},act:'lockGeo',play:true,focus:'geo',
   caption:{en:'Move far out so the orbital period equals one full day (24 h). Watch the gold beacon on Earth’s equator: the geosynchronous satellite turns in lockstep with Earth and stays over the same place!',ar:'انتقل بعيدًا حتى يصبح الزمن الدوري يومًا كاملًا ('+LRI('24 h')+'). راقب النقطة الذهبية على خط الاستواء: يدور القمر المتزامن مع دوران الأرض تمامًا ويبقى فوق الموقع نفسه!'}},
  {label:{en:'Astronauts in orbit are in free fall',ar:'رواد الفضاء في المدار في حالة سقوط حر'},cam:'zoom',reset:false,set:{h:225,spd:1},act:'freefall',play:true,focus:'freefall',
   caption:{en:'At 225 km altitude, Earth’s gravity is still over 9.1 N/kg — almost as strong as on the ground! Astronauts feel weightless because they and the station fall around Earth together.',ar:'على ارتفاع '+LRI('225 km')+' لا تزال الجاذبية قوية ('+LRI('9.1 N/kg')+' تقريبًا)! يشعر رواد الفضاء بانعدام الوزن لأنهم والمحطة يسقطون معًا حول الأرض بنفس التسارع.'}}
 ],
 module:SAT
};

/* ======================= TAB 4: GRAVITATIONAL FIELD ======================= */
/* Gravitational field g = G mE / r², drawn as arrows pointing to Earth's centre,
   weaker farther away. Draggable probe outward with live g; g at surface ≈ 9.8 N/kg. */
let fldLang='en';
const Fld2D={cx:280,cy:220,RePx:42};
function fldCalc(P){
 const r=P.rRe*RE,h=Math.max(0,r-RE),g=GM/(r*r),Fg=P.mp*g;
 return {r,h,g,Fg,atSurf:P.rRe<1.015};
}
function ensureFldExtra(L){
 const host=$('#p-field');if(!host)return;
 const A=ar(L),gCtl=host.querySelectorAll('.panel .group')[1];
 if(!gCtl)return;
 let row=gCtl.querySelector('.grav-actions');
 if(!row){
  row=document.createElement('div');row.className='grav-actions';
  [[1.00,'Surface (1 Rₑ)','السطح ('+LRI('1 Rₑ')+')'],
   [2.00,'2 Rₑ (¼ g)',LRI('2 Rₑ (¼ g)')],
   [3.00,'3 Rₑ (⅑ g)',LRI('3 Rₑ (⅑ g)')]].forEach(([rv])=>{
   const b=document.createElement('button');b.type='button';b.className='btn';b.dataset.rv=rv;
   b.onclick=()=>{const kit=window.__grField;if(kit)setKitParams('#p-field','field',kit,{rRe:rv})};
   row.appendChild(b);
  });
  const h2=gCtl.querySelector('h2');
  if(h2&&h2.nextSibling)gCtl.insertBefore(row,h2.nextSibling);else gCtl.appendChild(row);
 }
 const kit=window.__grField,rNow=kit?kit.P.rRe:1.0;
 [[1.00,'Surface (1 Rₑ)','السطح ('+LRI('1 Rₑ')+')'],
  [2.00,'2 Rₑ (¼ g)',LRI('2 Rₑ (¼ g)')],
  [3.00,'3 Rₑ (⅑ g)',LRI('3 Rₑ (⅑ g)')]].forEach(([rv,en,arTxt],i)=>{
  const b=row.children[i];b.textContent=A?arTxt:en;
  b.setAttribute('aria-pressed',String(Math.abs(rNow-rv)<.02));
 });
}
const FLD={
 init(){return {t:0,ang:.32,dragR:null,dragging:false}},
 ownsPointer(S){return !!S.dragging},
 sync(S,P,set){if(S.dragR!=null){set('rRe',S.dragR);S.dragR=null}},
 step(dt,P,S){S.t+=dt},
 readout(S,P,L){
  fldLang=L;ensureFldExtra(L);
  const A=ar(L),K=fldCalc(P);
  return [
   [A?'شدة مجال الجاذبية '+LRI('g'):'Field strength g',nf(K.g,2)+' N/kg'+(K.atSurf?' (≈ 9.8 N/kg)':'')],
   [A?'البُعد عن المركز '+LRI('r'):'Distance from centre r',nf(P.rRe,2)+' Rₑ ('+sciS(K.r,2)+' m)'],
   [A?'الارتفاع فوق السطح '+LRI('h'):'Altitude above surface h',K.h<1e3?'0 km':sciS(K.h/1e3,2)+' km'],
   [A?'القوة على المجس '+LRI('Fg = mg'):'Force on probe Fg = mg',nf(K.Fg,1)+' N (m = '+P.mp+' kg)'],
   [A?'اتجاه المجال':'Field direction',A?'نحو مركز الأرض':'Toward Earth’s centre']
  ];
 },
 badge(S,P,L){
  fldLang=L;ensureFldExtra(L);
  const K=fldCalc(P);
  if(K.atSurf)return tr(L,'Surface: g ≈ 9.8 N/kg','عند السطح: '+LRI('g ≈ 9.8 N/kg'));
  return tr(L,`${nf(P.rRe,2)} Rₑ → g = ${nf(K.g,2)} N/kg`,LRI(`${nf(P.rRe,2)} Rₑ → g = ${nf(K.g,2)} N/kg`));
 },
 hud(x,V,C,S,P,L,hi){
  const A=ar(L),K=fldCalc(P);
  if(V.w>=640){
   const B=boxes(V,1)[0],sm=B.w<210;
   panel(x,B,C,hi==='probe'||hi==='arrows',A?'مجال الجاذبية g مقابل r/Rₑ':'Field strength g vs distance r/Rₑ',A);
   const gx=B.x+(sm?22:38),gy=B.y+(sm?20:26),gw=B.w-(sm?32:50),gh=B.h-(sm?30:46);
   const px=rr=>gx+((rr-1)/4)*gw,py=gv=>gy+gh-Math.min(1,gv/10.5)*gh;
   x.save();x.direction='ltr';
   x.strokeStyle=alpha2(C.ink,.42);x.lineWidth=1.1;
   x.beginPath();x.moveTo(gx,gy);x.lineTo(gx,gy+gh);x.lineTo(gx+gw,gy+gh);x.stroke();
   x.strokeStyle=C.accent||'#0A6A88';x.lineWidth=2.2;x.beginPath();
   for(let i=0;i<=64;i++){
    const rr=1+4*(i/64),gv=GM/((rr*RE)*(rr*RE));
    i===0?x.moveTo(px(rr),py(gv)):x.lineTo(px(rr),py(gv));
   }
   x.stroke();
   [1,2,3].forEach(n=>{
    const gv=GM/((n*RE)*(n*RE));
    x.fillStyle=alpha2(C.brass||'#B8913A',.85);x.beginPath();x.arc(px(n),py(gv),3,0,TAU);x.fill();
   });
   const xp=px(P.rRe),yp=py(K.g);
   x.strokeStyle=alpha2(C.hot||'#D9534F',.55);x.setLineDash([3,3]);
   x.beginPath();x.moveTo(xp,gy+gh);x.lineTo(xp,yp);x.lineTo(gx,yp);x.stroke();x.setLineDash([]);
   x.fillStyle=C.hot||'#D9534F';x.strokeStyle='#fff';x.lineWidth=1.5;
   x.beginPath();x.arc(xp,yp,sm?4.2:5.4,0,TAU);x.fill();x.stroke();
   if(!sm){
    x.fillStyle=C.muted;x.font='600 9.5px "IBM Plex Mono",monospace';
    x.textAlign='center';
    [1,2,3,4,5].forEach(n=>x.fillText(n+'Rₑ',px(n),gy+gh+12));
    x.textAlign='right';x.fillText('9.8',gx-4,py(9.8)+3);
    x.textAlign='left';x.fillStyle=C.ink;x.font='700 10px "IBM Plex Mono",monospace';
    x.fillText(`g = ${nf(K.g,2)} N/kg at ${nf(P.rRe,2)} Rₑ`,gx+8,gy+13);
   }
   x.restore();
  }
  const rows=V.w>=640?[
   {k:1,t:`g = G mE ÷ r² = (6.67 × 10⁻¹¹)(5.97 × 10²⁴) ÷ (${sciS(K.r,2)})² = ${nf(K.g,2)} N/kg`},
   {k:2,t:`Probe mass m = ${P.mp} kg → Fg = mg = ${nf(K.Fg,1)} N, so g = Fg ÷ m = ${nf(K.g,2)} N/kg (independent of m!)`},
   {k:3,ar:A,sm:true,t:A?'اسحب المجس الذهبي للخارج: تشير أسهم المجال نحو مركز الأرض وتضعف وفق التربيع العكسي 1/r².':'Drag the gold probe outward: field arrows point to Earth’s centre and weaken as 1/r².'}
  ]:[
   {k:1,t:`g = GmE/r² = ${nf(K.g,2)} N/kg at r = ${nf(P.rRe,2)} Rₑ`},
   {k:2,t:`Fg = mg = ${nf(K.Fg,1)} N (drag the gold probe!)`}
  ];
  eqBox(x,V,C,A?'مجال الجاذبية الأرضية':'Earth’s gravitational field',rows,A,hi==='probe');
 },
 draw2d(x,V,C,S,P,hi){
  drawStars2D(x,V,C.dark);
  const wide=V.w>=640,W3=wide?Math.min(332,V.w*.36):0,Rbox=wide?V.w-W3-16:V.w;
  const cx=Rbox*.48,cy=wide?V.h*.45:V.h*.51;
  const maxSpan=Math.min(Rbox,wide?V.h-115:V.h-170)*.44;
  const RePx=Math.max(20,maxSpan/5.15);
  Fld2D.cx=cx;Fld2D.cy=cy;Fld2D.RePx=RePx;
  drawEarth2D(x,cx,cy,RePx,0,false,C.dark);
  x.save();x.direction='ltr';
  /* Concentric rings of inward field arrows at 1.45 Rₑ, 2.35 Rₑ, 3.45 Rₑ */
  [[1.45,12,.85],[2.35,12,.62],[3.45,12,.42]].forEach(([rr,cnt,al])=>{
   const len=Math.max(8,RePx*.72/(rr*rr)*1.75);
   for(let i=0;i<cnt;i++){
    const a=(i/cnt)*TAU,ox=cx+Math.cos(a)*rr*RePx,oy=cy-Math.sin(a)*rr*RePx;
    arrow(x,ox,oy,ox-Math.cos(a)*len,oy+Math.sin(a)*len,alpha2(C.accent||'#0A6A88',al),1.8);
   }
  });
  /* Draggable gold probe + its live g vector arrow toward Earth's centre */
  const px=cx+Math.cos(S.ang)*P.rRe*RePx,py=cy-Math.sin(S.ang)*P.rRe*RePx;
  const K=fldCalc(P),gLen=Math.max(11,Math.min(RePx*1.05,(K.g/9.8)*RePx*.92));
  arrow(x,px,py,px-Math.cos(S.ang)*gLen,py+Math.sin(S.ang)*gLen,C.hot||'#D9534F',3);
  x.fillStyle='#f59e0b';x.strokeStyle=hi==='probe'?(C.accent||'#0A6A88'):'#fff';x.lineWidth=2.4;
  x.beginPath();x.arc(px,py,9,0,TAU);x.fill();x.stroke();
  x.fillStyle=C.ink;x.font='700 11px "IBM Plex Mono",monospace';x.textAlign='left';
  x.fillText(`g = ${nf(K.g,2)} N/kg`,px+13,py-6);
  x.restore();
 },
 three:null
};
const GFL={};
FLD.three={fov:()=>45,
 build(TH,sc){
  lights(TH,sc);const g=GFL;
  g.R=0.82;
  g.stars=makeStars3D(TH,180,36);sc.add(g.stars);
  g.earth=makeEarth3D(TH,g.R);sc.add(g.earth);
  /* 3 concentric rings of inward field vectors in XY plane + 4 Z-axis vectors for 3D depth */
  g.fArrows=[];
  [[1.48,12,0x0a6a88],[2.40,12,0x2b8cbe],[3.50,12,0x64a6bd]].forEach(([rr,cnt,hex])=>{
   const len=Math.max(.15,g.R*.82/(rr*rr)*1.85);
   for(let i=0;i<cnt;i++){
    const a=(i/cnt)*TAU,ux=Math.cos(a),uy=Math.sin(a);
    const arw=new TH.ArrowHelper(new TH.Vector3(-ux,-uy,0),new TH.Vector3(ux*rr*g.R,uy*rr*g.R,0),len,hex,Math.min(.14,len*.38),Math.min(.10,len*.26));
    sc.add(arw);g.fArrows.push({arw,rr});
   }
  });
  [[0,0,1.55],[0,0,-1.55],[0,0,2.55],[0,0,-2.55]].forEach(([x,y,z])=>{
   const rr=Math.abs(z),len=Math.max(.16,g.R*.82/(rr*rr)*1.85),sg=z>0?-1:1;
   const arw=new TH.ArrowHelper(new TH.Vector3(0,0,sg),new TH.Vector3(0,0,z*g.R),len,0x2b8cbe,.13,.09);
   sc.add(arw);g.fArrows.push({arw,rr});
  });
  /* Draggable gold sensor probe + live inward g arrow + distance line */
  g.probe=new TH.Group();
  const body=new TH.Mesh(new TH.SphereGeometry(.125,20,16),new TH.MeshStandardMaterial({color:0xf59e0b,emissive:0x451a03,metalness:.45,roughness:.28}));
  const ring=new TH.Mesh(new TH.TorusGeometry(.17,.018,10,24),new TH.MeshStandardMaterial({color:0xfef3c7,metalness:.5,roughness:.3}));
  g.probe.add(body,ring);sc.add(g.probe);
  g.aG=new TH.ArrowHelper(new TH.Vector3(-1,0,0),new TH.Vector3(),.8,0xd9534f,.18,.13);
  g.rLine=polyLine(TH,0xf59e0b,2,.55);
  g.lG=label3(TH,'g = 9.8 N/kg','#d9534f',.28);
  sc.add(g.aG,g.rLine,g.lG);
 },
 update(TH,S,P,C){
  const g=GFL,dark=C.dark,K=fldCalc(P),bg=dark?'rgba(15,24,34,.88)':'rgba(255,255,255,.92)';
  g.stars.visible=dark;
  const px=Math.cos(S.ang)*P.rRe*g.R,py=Math.sin(S.ang)*P.rRe*g.R;
  g.probe.position.set(px,py,0);
  const ps=0.88+Math.cbrt(P.mp)*.10;g.probe.scale.setScalar(ps);
  const ux=Math.cos(S.ang),uy=Math.sin(S.ang);
  const gLen=Math.max(.18,Math.min(1.05,(K.g/9.8)*.92));
  g.aG.setColor(new TH.Color(dark?0xff7b73:0xd9534f));
  setArrow(TH,g.aG,px,py,.02,-ux,-uy,gLen,0);
  setLine(g.rLine,[[0,0,0],[px,py,0]]);
  relabel(g.lG,`g = ${nf(K.g,2)} N/kg`,dark?'#ff8a80':'#c0392b',bg);
  g.lG.position.set(px+ux*.35,py+uy*.35+.24,.08);
 },
 observer(){return clear({pos:[0,.25,9.6],look:[0,0,0]},.72)},
 zoom(S,P){
  const R=.82,px=Math.cos(S.ang)*P.rRe*R,py=Math.sin(S.ang)*P.rRe*R;
  return clear({pos:[px*.6,py*.6+.2,4.4],look:[px*.5,py*.5,0]},.45);
 },
 ride(S,P){
  const R=.82,px=Math.cos(S.ang)*P.rRe*R,py=Math.sin(S.ang)*P.rRe*R;
  return {pos:[px*1.12,py*1.12,.38],look:[0,0,0]};
 }
};
const FLD_SPEC={id:'field',lang:'en',cam:'observer',title:{en:'Gravitational field',ar:'مجال الجاذبية'},
 ui:{en:{ride:'From the probe'},ar:{ride:'من موقع المجس'}},
 alt:{en:'Earth surrounded by inward-pointing gravitational field arrows that shrink farther away. Drag the gold probe outward to measure g = GmE/r², starting at 9.8 N/kg at Earth’s surface.',ar:'الأرض محاطة بأسهم مجال الجاذبية المتجهة نحو مركزها والتي تقصر كلما ابتعدنا. اسحب المجس الذهبي للخارج لقياس g = GmE/r² بدءًا من 9.8 N/kg عند السطح.'},
 params:[
  {id:'rRe',hero:true,label:{en:'Probe distance r',ar:'بُعد المجس '+LRI('r')},min:1.00,max:5.00,step:.01,value:1.00,fmt:v=>(+v).toFixed(2)+' Rₑ'},
  {id:'mp',label:{en:'Probe mass m',ar:'كتلة المجس '+LRI('m')},min:1,max:20,step:1,value:2,fmt:v=>v+' kg'}
 ],
 elements:[
  {id:'arrows',label:{en:'Inward field arrows',ar:'أسهم المجال نحو المركز'},note:{en:'Every gravitational field vector points toward Earth’s centre, showing the direction a mass placed there would accelerate.',ar:'يشير كل سهم في مجال الجاذبية نحو مركز الأرض، موضحًا اتجاه القوة والتسارع لأي كتلة توضع في تلك النقطة.'}},
  {id:'probe',label:{en:'Draggable field probe',ar:'مجس المجال القابل للسحب'},note:{en:'Drag the gold probe directly in the scene! Field strength g = Fg/m = GmE/r² is about 9.8 N/kg at the surface and does not depend on the probe’s mass m.',ar:'اسحب المجس الذهبي مباشرة في المشهد! شدة المجال '+LRI('g = Fg/m = GmE/r²')+' تساوي نحو '+LRI('9.8 N/kg')+' عند السطح ولا تعتمد على كتلة المجس.'}}
 ],
 beats:[
  {label:{en:'At Earth’s surface: g ≈ 9.8 N/kg',ar:'عند سطح الأرض: '+LRI('g ≈ 9.8 N/kg')},cam:'observer',reset:true,set:{rRe:1.00,mp:2},play:true,focus:'probe',
   caption:{en:'Earth surrounds itself with a gravitational field g = GmE/r² pointing toward Earth’s centre. At the surface (r = Rₑ = 6.38 × 10⁶ m), g ≈ 9.8 N/kg. Try dragging the gold probe outward!',ar:'تحيط الأرض نفسها بمجال جاذبية '+LRI('g = GmE/r²')+' يتجه نحو مركزها. عند السطح ('+LRI('r = Rₑ = 6.38 × 10⁶ m')+') تكون '+LRI('g ≈ 9.8 N/kg')+'. جرّب سحب المجس الذهبي للخارج!'}},
  {label:{en:'Out at 2 Rₑ: field drops to ¼ (≈ 2.45 N/kg)',ar:'عند '+LRI('2 Rₑ')+': يهبط المجال إلى الربع ('+LRI('≈ 2.45 N/kg')+')'},cam:'observer',reset:false,set:{rRe:2.00,mp:2},play:true,focus:'arrows',
   caption:{en:'Drag the probe to r = 2.00 Rₑ from Earth’s centre (one Earth radius above the surface). Because r is squared, g drops to ¼ of 9.8 N/kg ≈ 2.45 N/kg!',ar:'اسحب المجس إلى '+LRI('r = 2.00 Rₑ')+' من مركز الأرض (أي ارتفاع '+LRI('1 Rₑ')+' فوق السطح). لأن '+LRI('r')+' مربّعة، تهبط '+LRI('g')+' إلى ربع قيمتها أي نحو '+LRI('2.45 N/kg')+'!'}},
  {label:{en:'Out at 3 Rₑ: field drops to 1/9 (≈ 1.09 N/kg)',ar:'عند '+LRI('3 Rₑ')+': يهبط المجال إلى التُّسع ('+LRI('≈ 1.09 N/kg')+')'},cam:'observer',reset:false,set:{rRe:3.00,mp:2},play:true,focus:'arrows',
   caption:{en:'At r = 3.00 Rₑ (1.91 × 10⁷ m from Earth’s centre), the field arrows are much shorter: g = 9.8 ÷ 9 ≈ 1.09 N/kg.',ar:'عند '+LRI('r = 3.00 Rₑ')+' ('+LRI('1.91 × 10⁷ m')+' من مركز الأرض) تصبح أسهم المجال أقصر بكثير: '+LRI('g = 9.8 ÷ 9 ≈ 1.09 N/kg')+'.'}},
  {label:{en:'Heavier probe: Fg grows, g stays the same!',ar:'مجس أثقل: تزداد '+LRI('Fg')+' وتبقى '+LRI('g')+' ثابتة!'},cam:'zoom',reset:false,set:{rRe:1.50,mp:10},play:true,focus:'probe',
   caption:{en:'Make the probe 5× heavier (10 kg at r = 1.50 Rₑ). Force Fg = mg becomes 5× larger, so g = Fg/m = GmE/r² stays 4.35 N/kg — g measures Earth’s field at that spot!',ar:'اجعل كتلة المجس أكبر 5 مرات ('+LRI('10 kg')+' عند '+LRI('r = 1.50 Rₑ')+'). تزداد القوة '+LRI('Fg = mg')+' خمس مرات، فتبقى '+LRI('g = Fg/m = GmE/r²')+' مساوية لـ '+LRI('4.35 N/kg')+' دون تغيير!'}}
 ],
 module:FLD
};
function bindProbeDrag(){
 const kit=window.__grField;if(!kit||kit.__bound)return;kit.__bound=true;
 const el=kit.el;let pid=null;
 const hit2d=e=>{
  const r=el.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;
  const bx=Fld2D.cx+Math.cos(kit.state.ang)*kit.P.rRe*Fld2D.RePx;
  const by=Fld2D.cy-Math.sin(kit.state.ang)*kit.P.rRe*Fld2D.RePx;
  const dx=px-Fld2D.cx,dy=Fld2D.cy-py;
  return {hit:Math.hypot(px-bx,py-by)<38,rRe:Math.hypot(dx,dy)/Fld2D.RePx,ang:Math.atan2(dy,dx)};
 };
 const ray3d=e=>{
  const cam=kit.camera,TH=window.THREE;if(!cam||!TH)return null;
  const r=el.getBoundingClientRect(),nx=((e.clientX-r.left)/r.width)*2-1,ny=-((e.clientY-r.top)/r.height)*2+1;
  const R=.82,pPos=new TH.Vector3(Math.cos(kit.state.ang)*kit.P.rRe*R,Math.sin(kit.state.ang)*kit.P.rRe*R,0).project(cam);
  const sx=(pPos.x*.5+.5)*r.width,sy=(-pPos.y*.5+.5)*r.height;
  const dist=Math.hypot((e.clientX-r.left)-sx,(e.clientY-r.top)-sy);
  const rc=new TH.Raycaster();rc.setFromCamera(new TH.Vector2(nx,ny),cam);
  const pt=new TH.Vector3();const ok=rc.ray.intersectPlane(new TH.Plane(new TH.Vector3(0,0,1),0),pt);
  return ok?{hit:dist<46,rRe:Math.hypot(pt.x,pt.y)/R,ang:Math.atan2(pt.y,pt.x)}:null;
 };
 const stopDrag=()=>{kit.state.dragging=false;pid=null};
 el.addEventListener('pointerdown',e=>{
  if(tab!=='field')return;
  const h=kit.is3d?ray3d(e):hit2d(e);
  if(!h||!h.hit)return;
  e.stopImmediatePropagation();e.preventDefault();
  pid=e.pointerId;kit.state.dragging=true;try{el.setPointerCapture(pid)}catch(_){}
 },true);
 el.addEventListener('pointermove',e=>{
  if(!kit.state.dragging||e.pointerId!==pid)return;
  e.stopImmediatePropagation();
  const h=kit.is3d?ray3d(e):hit2d(e);if(!h)return;
  kit.state.ang=h.ang;
  kit.state.dragR=+(clamp(h.rRe,1.00,5.00)).toFixed(2);
 },true);
 ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,e=>{
  if(pid==null||e.pointerId===pid)stopDrag();
 },true));
 addEventListener('blur',stopDrag);
}

/* ======================= TAB 5: CHALLENGE (10 randomized GEN questions) ======================= */
/* Covers: Fg = Gm₁m₂/r², ratio questions when mass or distance changes, equal & opposite forces,
   r = Rₑ + h, orbital speed v = √(GmE/r), orbital period T = 2π√(r³/(GmE)), field strength g = GmE/r²,
   and orbital speed independence of satellite mass.
   Real student-mistake distractors: used altitude as r, forgot to square r, used r² in period instead of r³,
   left km un-converted in the formula. */
let chalLang='en';
const cTr=(e,a)=>chalLang==='ar'?a:e,uOpt=(r,w,u,f)=>{const o=uniq(r,w,u,f);return chalLang==='ar'?o.map(LRI):o};
const GEN=[
 /* 1. Newton's law of universal gravitation Fg = Gm₁m₂/r² (Cavendish / lead spheres; forgot r² trap!) */
 ()=>{const m1=pick([7.26,10.0,15.0,20.0]),m2=pick([7.26,12.0,25.0,40.0]),r=pick([0.25,0.30,0.40,0.50]);
  const F=G_CONST*m1*m2/(r*r),f=v=>sciS(v,2);
  return [cTr(`Two lead spheres of masses ${m1} kg and ${m2} kg have their centres ${r.toFixed(2)} m apart. What is the gravitational force Fg between them? (G = 6.67 × 10⁻¹¹ N·m²/kg²)`,
              `كرتان من الرصاص كتلتاهما ${LRI(m1+' kg')} و ${LRI(m2+' kg')} والمسافة بين مركزيهما ${LRI(r.toFixed(2)+' m')}. ما مقدار قوة التجاذب الكتلي ${LRI('Fg')} بينهما؟ (${LRI('G = 6.67 × 10⁻¹¹ N·m²/kg²')})`),
   uOpt(F,[G_CONST*m1*m2/r,G_CONST*m1*m2*r*r,G_CONST*(m1+m2)/(r*r)],' N',f),0,
   cTr(`Fg = Gm₁m₂ ÷ r² = (6.67 × 10⁻¹¹ × ${m1} × ${m2}) ÷ (${r.toFixed(2)})² = ${f(F)} N (remember to square r!).`,
       `${LRI(`Fg = Gm₁m₂ ÷ r² = (6.67 × 10⁻¹¹ × ${m1} × ${m2}) ÷ (${r.toFixed(2)})² = ${f(F)} N`)} (لا تنسَ تربيع المسافة ${LRI('r')}!).`)]},
 /* 2. Proportional reasoning when mass and/or distance changes (forgot inverse square 1/r² trap!) */
 ()=>{const F0=pick([12,18,24,36,48]),km=pick([1,2,3]),kr=pick([2,3]);
  const Fnew=F0*km/(kr*kr),f=v=>nf(v,2);
  const mEn=km===1?'kept the same':`multiplied by ${km}`,mAr=km===1?'ثابتتين':`ضُربت إحداهما في ${LRI(km)}`;
  return [cTr(`Two masses attract each other with a gravitational force of ${F0} N. If the masses are ${mEn} and the distance between their centres is multiplied by ${kr}, what is the new gravitational force?`,
              `تتجاذب كتلتان بقوة جاذبية مقدارها ${LRI(F0+' N')}. إذا بقيت الكتلتان ${mAr} وضُربت المسافة بين مركزيهما في ${LRI(kr)}، فما مقدار قوة التجاذب الجديدة؟`),
   uOpt(Fnew,[F0*km/kr,F0*km*kr*kr,F0*(km*km)/(kr*kr)],' N',f),0,
   cTr(`Fg ∝ m₁m₂ ÷ r²: multiplying m₁ by ${km} and r by ${kr} changes Fg by ${km} ÷ ${kr}² = ${km}/${kr*kr}, giving ${F0} × ${km} ÷ ${kr*kr} = ${f(Fnew)} N.`,
       `بما أن ${LRI('Fg ∝ m₁m₂ ÷ r²')}، تتغير القوة بمعامل ${LRI(`${km} ÷ ${kr}² = ${km}/${kr*kr}`)}، فتصبح ${LRI(`${F0} × ${km} ÷ ${kr*kr} = ${f(Fnew)} N`)}.`)]},
 /* 3. Equal and opposite gravitational forces on unequal masses */
 ()=>{const mSmall=pick([4,6,8,10]),mult=pick([2,3,4,5]),mBig=mSmall*mult,F=pick([2.4,3.9,5.0,7.5]);
  const rTxt=`${F.toFixed(1)} × 10⁻⁸ N`,w1=`${(F/mult).toFixed(2)} × 10⁻⁸ N`,w2=`${(F*mult).toFixed(1)} × 10⁻⁸ N`,w3=`${(F/(mult*mult)).toFixed(2)} × 10⁻⁸ N`;
  const opts=[rTxt,w1,w2,w3].map(s=>chalLang==='ar'?LRI(s):s);
  return [cTr(`Sphere A (${mBig} kg) is ${mult} times as massive as Sphere B (${mSmall} kg). Sphere A pulls on Sphere B with a gravitational force of ${rTxt}. With what gravitational force does Sphere B pull back on Sphere A?`,
              `كتلة الكرة A (${LRI(mBig+' kg')}) تساوي ${LRI(mult)} أمثال كتلة الكرة B (${LRI(mSmall+' kg')}). تجذب الكرة A الكرة B بقوة ${LRI(rTxt)}. ما مقدار القوة التي تجذب بها الكرة B الكرة A؟`),
   opts,0,
   cTr(`Gravitational forces between two objects are always equal in magnitude and opposite in direction (Fg = Gm₁m₂/r²): Sphere B pulls Sphere A with the exact same ${rTxt}.`,
       `قوتا التجاذب بين جسمين متساويتان في المقدار ومتعاكستان في الاتجاه دائمًا (${LRI('Fg = Gm₁m₂/r²')}): تجذب B الكرة A بنفس المقدار ${LRI(rTxt)}.`)]},
 /* 4. Finding orbital radius r = Rₑ + h in meters (used altitude as r & left km un-converted traps!) */
 ()=>{const hKm=pick([225,420,620,850,1220]),rM=RE+hKm*1e3,f=v=>sciS(v,2);
  return [cTr(`A satellite orbits ${hKm} km above Earth's surface (Earth's radius Rₑ = 6.38 × 10⁶ m). What orbital radius r in meters must you substitute into v = √(GmE/r)?`,
              `يدور قمر صناعي على ارتفاع ${LRI(hKm+' km')} فوق سطح الأرض (نصف قطر الأرض ${LRI('Rₑ = 6.38 × 10⁶ m')}). ما قيمة نصف القطر المداري ${LRI('r')} بالمتر التي يجب تعويضها في ${LRI('v = √(GmE/r)')}؟`),
   uOpt(rM,[hKm*1e3,RE+hKm,RE-hKm*1e3],' m',f),0,
   cTr(`Convert altitude ${hKm} km = ${sciS(hKm*1e3,2)} m and add Earth's radius: r = Rₑ + h = 6.38 × 10⁶ + ${sciS(hKm*1e3,2)} = ${f(rM)} m.`,
       `حوّل الارتفاع ${LRI(`${hKm} km = ${sciS(hKm*1e3,2)} m`)} وأضفه لنصف قطر الأرض: ${LRI(`r = Rₑ + h = 6.38 × 10⁶ + ${sciS(hKm*1e3,2)} = ${f(rM)} m`)}.`)]},
 /* 5. Orbital speed v = √(GmE/r) given altitude in km (used altitude as r & left km in formula traps!) */
 ()=>{const hKm=pick([225,400,600,1000,1620]),rM=hKm===225?6.60e6:(RE+hKm*1e3),v=Math.sqrt(GM/rM),f=x=>sciS(x,2);
  const vAltOnly=Math.sqrt(GM/(hKm*1e3)),vLeftKm=Math.sqrt(GM/((RE_KM+hKm))),vNoSqrt=GM/(rM*rM)*1e3;
  return [cTr(`A satellite moves in a circular orbit ${hKm} km above Earth's surface (Rₑ = 6.38 × 10⁶ m, mE = 5.97 × 10²⁴ kg). What is its orbital speed v?`,
              `يتحرك قمر صناعي في مدار دائري على ارتفاع ${LRI(hKm+' km')} فوق سطح الأرض (${LRI('Rₑ = 6.38 × 10⁶ m, mE = 5.97 × 10²⁴ kg')}). ما سرعته المدارية ${LRI('v')}؟`),
   uOpt(v,[vAltOnly,vLeftKm,vNoSqrt],' m/s',f),0,
   cTr(`First find r from Earth's centre: r = Rₑ + h ≈ ${sciS(rM,2)} m. Then v = √(GmE ÷ r) = ${f(v)} m/s.`,
       `أوجد أولًا ${LRI('r')} من مركز الأرض: ${LRI(`r = Rₑ + h ≈ ${sciS(rM,2)} m`)}. ثم ${LRI(`v = √(GmE ÷ r) = ${f(v)} m/s`)}.`)]},
 /* 6. Orbital period T = 2π√(r³/(GmE)) given orbital radius r in km (used r² instead of r³ & left km traps!) */
 ()=>{const rKm=pick([6600,6700,8000,10000,12000]),rM=rKm*1e3,T=TAU*Math.sqrt((rM*rM*rM)/GM),f=x=>sciS(x,2);
  const tUsedR2=TAU*Math.sqrt((rM*rM)/GM),tLeftKm=TAU*Math.sqrt((rKm*rKm*rKm)/GM),tNo2Pi=Math.sqrt((rM*rM*rM)/GM);
  return [cTr(`A satellite circles Earth at an orbital radius of r = ${sciS(rKm,2)} km from Earth's centre (mE = 5.97 × 10²⁴ kg). What is its orbital period T in seconds?`,
              `يدور قمر صناعي حول الأرض بنصف قطر مداري ${LRI(`r = ${sciS(rKm,2)} km`)} من مركز الأرض (${LRI('mE = 5.97 × 10²⁴ kg')}). ما زمنه الدوري ${LRI('T')} بالثواني؟`),
   uOpt(T,[tUsedR2,tLeftKm,tNo2Pi],' s',f),0,
   cTr(`Convert r to meters (${sciS(rM,2)} m) and cube r inside the root: T = 2π√(r³ ÷ GmE) = ${f(T)} s (do not use r² or leave km un-converted!).`,
       `حوّل ${LRI('r')} إلى متر (${LRI(sciS(rM,2)+' m')}) وكعّب ${LRI('r³')} تحت الجذر: ${LRI(`T = 2π√(r³ ÷ GmE) = ${f(T)} s`)}.`)]},
 /* 7. Orbital period in minutes given altitude h above surface (used h as r & used r² instead of r³ traps!) */
 ()=>{const hKm=pick([500,1000,1620,2620]),rM=RE+hKm*1e3,Tmin=(TAU*Math.sqrt((rM*rM*rM)/GM))/60,f=x=>sciCh(x,2);
  const wAltOnly=(TAU*Math.sqrt(Math.pow(hKm*1e3,3)/GM))/60;
  const wUsedR2=(TAU*Math.sqrt((rM*rM)/GM))/60;
  const wSec=TAU*Math.sqrt((rM*rM*rM)/GM);
  return [cTr(`A weather satellite orbits at an altitude of ${hKm} km above Earth's surface (Rₑ = 6.38 × 10⁶ m, mE = 5.97 × 10²⁴ kg). How many minutes does one full orbit take?`,
              `يدور قمر أرصاد جوية على ارتفاع ${LRI(hKm+' km')} فوق سطح الأرض (${LRI('Rₑ = 6.38 × 10⁶ m, mE = 5.97 × 10²⁴ kg')}). كم دقيقة يستغرق لإتمام دورة كاملة؟`),
   uOpt(Tmin,[wAltOnly,wUsedR2,wSec],' min',f),0,
   cTr(`r = 6.38 × 10⁶ + ${(hKm/1e3).toFixed(2)} × 10⁶ = ${sciS(rM,2)} m. Then T = 2π√(r³ ÷ GmE) ÷ 60 ≈ ${f(Tmin)} min.`,
       `${LRI(`r = Rₑ + h = ${sciS(rM,2)} m`)}، ومنها ${LRI(`T = 2π√(r³ ÷ GmE) ÷ 60 ≈ ${f(Tmin)} min`)}.`)]},
 /* 8. Gravitational field strength g = GmE/r² at an altitude h in km (used altitude as r, forgot r², left km traps!) */
 ()=>{const hKm=pick([1620,3190,4620,6380]),rM=RE+hKm*1e3,g=GM/(rM*rM),f=x=>sciCh(x,2);
  const wAlt=GM/Math.pow(hKm*1e3,2),wNoSq=GM/rM,wKm=GM/Math.pow(RE_KM+hKm,2);
  return [cTr(`What is Earth's gravitational field strength g at an altitude of ${hKm} km above Earth's surface? (Rₑ = 6.38 × 10⁶ m, mE = 5.97 × 10²⁴ kg)`,
              `ما شدة مجال الجاذبية الأرضية ${LRI('g')} على ارتفاع ${LRI(hKm+' km')} فوق سطح الأرض؟ (${LRI('Rₑ = 6.38 × 10⁶ m, mE = 5.97 × 10²⁴ kg')})`),
   uOpt(g,[wAlt,wNoSq,wKm],' N/kg',f),0,
   cTr(`Measure r from Earth's centre in meters: r = 6.38 × 10⁶ + ${sciS(hKm*1e3,2)} = ${sciS(rM,2)} m. Then g = GmE ÷ r² ≈ ${f(g)} N/kg.`,
       `قِس ${LRI('r')} من مركز الأرض بالمتر: ${LRI(`r = Rₑ + h = ${sciS(rM,2)} m`)}، ثم ${LRI(`g = GmE ÷ r² ≈ ${f(g)} N/kg`)}.`)]},
 /* 9. Inverse-square field g at an altitude of n·Rₑ above Earth's surface (used altitude n·Rₑ instead of r = (n+1)Rₑ trap!) */
 ()=>{const nAlt=pick([1,2,3]),rMult=nAlt+1,g0=9.8,g=g0/(rMult*rMult),f=x=>nf(x,2);
  const wAltAsR=nAlt===1?g0*0.5:g0/(nAlt*nAlt),wNoSq=g0/rMult,wMult=g0*rMult;
  return [cTr(`At Earth's surface (1 Rₑ from Earth's centre), g = 9.8 N/kg. What is g at an altitude of ${nAlt} Rₑ ABOVE Earth's surface?`,
              `عند سطح الأرض (على بُعد ${LRI('1 Rₑ')} من المركز) تكون ${LRI('g = 9.8 N/kg')}. كم تبلغ ${LRI('g')} على ارتفاع ${LRI(nAlt+' Rₑ')} فوق سطح الأرض؟`),
   uOpt(g,[wAltAsR,wNoSq,wMult],' N/kg',f),0,
   cTr(`An altitude of ${nAlt} Rₑ above the surface means r = 1 Rₑ + ${nAlt} Rₑ = ${rMult} Rₑ from Earth's centre! So g = 9.8 ÷ ${rMult}² = ${f(g)} N/kg.`,
       `الارتفاع ${LRI(nAlt+' Rₑ')} فوق السطح يعني أن البُعد عن المركز هو ${LRI(`r = 1 Rₑ + ${nAlt} Rₑ = ${rMult} Rₑ`)}! إذن ${LRI(`g = 9.8 ÷ ${rMult}² = ${f(g)} N/kg`)}.`)]},
 /* 10. Satellite mass independence in v = √(GmE/r) with changing masses & speeds */
 ()=>{const mSat=pick([350,500,800,1200]),k=pick([2,3,4]),v0=pick([7.77,7.50,6.80,3.07]),f=x=>nf(x,2);
  return [cTr(`A ${mSat} kg satellite moves in a circular orbit around Earth at speed ${v0.toFixed(2)} km/s. A second satellite of mass ${mSat*k} kg (${k}× heavier) is placed in the exact same circular orbit. What orbital speed must it have?`,
              `قمر صناعي كتلته ${LRI(mSat+' kg')} يدور في مدار دائري حول الأرض بسرعة ${LRI(v0.toFixed(2)+' km/s')}. وُضع قمر صناعي ثانٍ كتلته ${LRI((mSat*k)+' kg')} (أثقل بـ ${LRI(k)} مرات) في نفس المدار الدائري تمامًا. ما السرعة المدارية اللازمة له؟`),
   uOpt(v0,[v0*Math.sqrt(k),v0/Math.sqrt(k),v0*k],' km/s',f),0,
   cTr(`In v = √(GmE/r), the satellite's own mass cancels out! Any satellite at the same orbital radius r around Earth travels at ${v0.toFixed(2)} km/s.`,
       `في المعادلة ${LRI('v = √(GmE/r)')} تُختصر كتلة القمر الصناعي تمامًا! أي قمر صناعي في نفس المدار ${LRI('r')} له نفس السرعة ${LRI(v0.toFixed(2)+' km/s')}.`)]}
];

/* ---------- Challenge language toggle ---------- */
function syncChalUI(){
 const A=chalLang==='ar',box=$('#chalBox');
 if(box){box.setAttribute('dir',A?'rtl':'ltr');box.setAttribute('lang',A?'ar':'en')}
 const h=$('#chalH2'),b=$('#qLang'),nx=$('#qNext'),sc=$('#score');
 if(h)h.textContent=A?'التحدي':'Challenge';
 if(b){b.textContent=A?'English':'عربي';b.setAttribute('lang',A?'en':'ar')}
 if(nx)nx.textContent=A?'السؤال التالي':'Next question';
 if(sc)sc.textContent=A?'النتيجة '+score+' من '+tries:'Score '+score+' / '+tries;
}
if($('#qLang'))$('#qLang').onclick=()=>{chalLang=chalLang==='en'?'ar':'en';syncChalUI();lastG=-1;nextQ()};
if($('#qOpts'))$('#qOpts').addEventListener('click',()=>{
 if(chalLang!=='ar'||!answered)return;
 const sc=$('#score'),st=$('#qStatus');
 if(sc)sc.textContent='النتيجة '+score+' من '+tries;
 if(st)st.textContent=st.textContent.replace(/^Correct\. /,'صحيح. ').replace(/^Not quite\. /,'ليس تمامًا. ');
});

/* ---------- Reset hook, topbar a11y, draw & start ---------- */
window.__gravReset=function(){
 const map={law:'__grLaw',cannon:'__grCannon',sat:'__grSat',field:'__grField'};
 const k=map[tab];
 if(k&&window[k])window[k].goBeat(0);
 else if(tab==='chal'){score=0;tries=0;syncChalUI();nextQ()}
};
function drawAll(){
 if(!C.ink)readColors();
 [['law','__grLaw',LAW_SPEC,'#p-law',()=>ensureLawExtra(lawLang)],
  ['cannon','__grCannon',CAN_SPEC,'#p-cannon',()=>ensureCanExtra(canLang)],
  ['sat','__grSat',SAT_SPEC,'#p-sat',()=>ensureSatExtra(satLang)],
  ['field','__grField',FLD_SPEC,'#p-field',()=>{ensureFldExtra(fldLang);bindProbeDrag()}]].forEach(([t,k,sp,el,bind])=>{
  if(tab===t){
   if(!window[k]){
    window[k]=SimKit.mount($(el),sp);
    if(bind)bind();
   }
   window[k].setActive(true);
  }else if(window[k])window[k].setActive(false);
 });
}
function syncTopbarA11y(){
 const fsB=$('[data-tool="fs"]'),thB=$('[data-tool="theme"]');
 if(fsB&&!fsB.getAttribute('aria-label'))fsB.setAttribute('aria-label','Full screen');
 if(thB){const sp=thB.querySelector('span');thB.setAttribute('aria-label',(sp&&sp.textContent.trim())||'Toggle dark or light theme')}
}
const thTool=$('[data-tool="theme"]');if(thTool)thTool.addEventListener('click',()=>setTimeout(syncTopbarA11y,20));
addEventListener('resize',drawAll);
readColors();nextQ();themeLabel();syncTopbarA11y();drawAll();
