/* =========================================================
   GRAVITATION: SATELLITES AND NEWTON'S CANNON
   Inspire Physics Grade 10, Module 7, Lessons 1–2
   Separate 3D and 2D screens for each topic, plus Challenge:
   - Gravitation 3D (#law3d) / Gravitation 2D (#law): Fg = Gm₁m₂/r²,
     Cavendish 7.26 kg spheres at 0.30 m → 3.9 × 10⁻⁸ N, ×2 & ×¼,
     Kepler's Laws link, draggable ball handle on 2D.
   - Cannon 3D (#cannon3d) / Cannon 2D (#cannon): Newton's cannon on a
     tall mountain, persistent shot trails, draggable speed handle on 2D.
   - Satellites 3D (#sat3d) / Satellites 2D (#sat): v = √(GmE/r),
     T = 2π√(r³/(GmE)), Example 2 (225 km, r = 6.60 × 10⁶ m, 7.77 × 10³ m/s,
     5.34 × 10³ s ≈ 89 min), Practice (6.70 × 10³ km, 88.5 min from Moon),
     Landsat 8 (~14/day), Geosynchronous (24 h, 4.22 × 10⁷ m), free fall,
     draggable satellite handle on 2D.
   - Field 3D (#field3d) / Field 2D (#field): g = GmE/r² (9.8 N/kg at
     surface), inward arrows, draggable probe handle on 2D & 3D.
   - Challenge (#chal): 10 randomized bilingual GEN questions.
   ========================================================= */
const TAU=2*Math.PI, ar=L=>L==='ar', tr=(L,e,a)=>L==='ar'?a:e;
const G_CONST=6.67e-11, RE=6.38e6, RE_KM=6380, ME=5.97e24, GM=G_CONST*ME, T_DAY=86400;
const F_CAV=G_CONST*7.26*7.26/(0.30*0.30); /* 3.9062e-8 N ≈ 3.9 × 10⁻⁸ N */
const R_MTN=7.00e6, V_CIRC_MTN=Math.sqrt(GM/R_MTN)/1e3; /* 7.5422 km/s */
const TRAIL_COLS=['#d97706','#2563eb','#16a34a','#9333ea','#e11d48','#0891b2'];

const LRI=s=>'\u2066'+String(s).replace(/ /g,'\u00a0')+'\u2069';
const bdi=s=>'<bdi dir="ltr">'+String(s).replace(/ /g,'\u00a0')+'</bdi>';
/* Matches sim-kit's iso() and extends it to all superscripts (⁰–⁹, ⁻, ⁺) & ₑ so powers of ten stay LTR in Arabic */
function isoAr(t,L){
 if((L||gravLang)!=='ar')return String(t);
 return String(t).replace(/[A-Za-z0-9½¼⅑√(μΔθφΣπλ][A-Za-z0-9 .,=×÷–≈−+\-()√²³½¼⅑·\/%°μΔθφΣπλₖₛₑ⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺₀₁₂₃′]*[A-Za-z0-9)²³¹⁰⁴⁵⁶⁷⁸⁹%°μθφπλₖₛₑ₀₁₂₃′]|[A-Za-z0-9μθφπλ]/g,m=>LRI(m));
}
const qn=(n,d=2)=>(Math.abs(n)<.5*10**-d?0:n).toFixed(d).replace('-','−'), nf=(v,d)=>qn(v,d==null?2:d);
const sciS=(v,d=2)=>mns(sci(v,d));
function sig3(v){
 if(!isFinite(v))return '–';
 if(v===0)return '0';
 const a=Math.abs(v);
 if(a>=1e4||a<1e-2)return sciS(v,2);
 const s=Number(v.toPrecision(3));
 if(a>=100)return mns(Math.round(s).toString());
 if(a>=10)return mns(s.toFixed(1));
 if(a>=1)return mns(s.toFixed(2));
 return mns(s.toFixed(3));
}
function sciCh(v,d=2){
 if(!isFinite(v))return '–';if(v===0)return '0';
 const a=Math.abs(v);
 if(a>=1e4||(a<1e-2&&a>0))return sciS(v,d);
 if(a>=100)return mns(Math.round(v).toString());
 return mns((+v.toPrecision(d+1)).toString());
}
function alpha2(c,a){
 const s=(c||'#888').trim().replace('#','');
 if(!/^[0-9a-f]{6}$/i.test(s))return c;
 const n=parseInt(s,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;
}

/* ---------- Shared language & chrome synchronization ---------- */
let gravLang='en', chalLang='en', syncingLang=false;
const SCREEN_TITLES={
 home:{en:'Home',ar:'الرئيسية'},
 law3d:{en:'Gravitation',ar:'الجذب'},
 law:{en:'Gravitation',ar:'الجذب'},
 cannon3d:{en:'Cannon',ar:'المدفع'},
 cannon:{en:'Cannon',ar:'المدفع'},
 sat3d:{en:'Satellites',ar:'الأقمار'},
 sat:{en:'Satellites',ar:'الأقمار'},
 field3d:{en:'Field',ar:'المجال'},
 field:{en:'Field',ar:'المجال'},
 chal:{en:'Challenge',ar:'التحدي'}
};
const KITS={};
const TAP_BOARDS={}; /* Tap-a-part controllers for both 2D and 3D screens */
const PANEL_OPEN={}; /* Remember More settings & How to calculate open state across re-renders */
const GRAV_GEOM={}; /* Live rendered 2D pixel measurements for verification */
window.__gravGeom=GRAV_GEOM;

function syncChromeLang(L){
 const A=ar(L);
 document.documentElement.lang=L;
 const h1=$('.topbar h1');
 if(h1)h1.textContent=A?'الجاذبية: الأقمار الصناعية ومدفع نيوتن':"Gravitation: Satellites and Newton's Cannon";
 const tag=$('.tb-tag');
 if(tag)tag.textContent=A?'الفيزياء · الصف العاشر':'Physics · G10';
 const toolMap={tour:A?'جولة':'Tour',fs:A?'ملء الشاشة':'Full screen',theme:isDark()?(A?'فاتح':'Light'):(A?'داكن':'Dark')};
 Object.entries(toolMap).forEach(([k,txt])=>{const sp=$('[data-tool="'+k+'"] span');if(sp)sp.textContent=txt});
 const guide=$('.lg-btn .gtxt');if(guide)guide.textContent=A?'الدليل':'Guide';
 const reset=$('.lg-nav .btn-reset');
 if(reset){reset.title=A?'إعادة الضبط':'Reset';reset.setAttribute('aria-label',reset.title)}
 $$('[data-tab]').forEach(b=>{const t=SCREEN_TITLES[b.dataset.tab];if(t)b.textContent=t[L]});
 $$('.lg-nav .ph').forEach(b=>{
  const key=b.dataset.ph;const t=SCREEN_TITLES[key];
  if(t&&b.lastChild&&b.lastChild.nodeType===3)b.lastChild.nodeValue=t[L];
 });
 $$('.lg-home .card').forEach(b=>{
  const t=SCREEN_TITLES[b.dataset.ph],bold=b.querySelector('b');
  if(t&&bold)bold.textContent=t[L];
 });
 if(window.LAB&&LAB.screens){LAB.screens.forEach(entry=>{if(SCREEN_TITLES[entry.id])entry.name=SCREEN_TITLES[entry.id][L]})}
 if(viewSwitch)viewSwitch.label();
}
function syncLanguage(L,origin){
 if(syncingLang)return;
 syncingLang=true;
 gravLang=L;chalLang=L;
 Object.entries(KITS).forEach(([id,kit])=>{
  if(id!==origin&&kit)kit.setLang(L);
 });
 Object.values(TAP_BOARDS).forEach(tb=>{if(tb)tb.setLang(L)});
 syncChromeLang(L);
 syncChalUI();
 lastG=-1;nextQ();chalRenderedLang=L;
 syncingLang=false;
}

/* ---------- Shared 2D / 3D drawing helpers ---------- */
function arrow(x,x0,y0,x1,y1,c,w){
 const L=Math.hypot(x1-x0,y1-y0);if(L<2)return;
 const a=Math.atan2(y1-y0,x1-x0),hd=Math.min(8.5,Math.max(4.5,L*.42));
 x.strokeStyle=c;x.fillStyle=c;x.lineWidth=w||2.5;
 x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();
 x.beginPath();x.moveTo(x1,y1);x.lineTo(x1-hd*Math.cos(a-.46),y1-hd*Math.sin(a-.46));x.lineTo(x1-hd*Math.cos(a+.46),y1-hd*Math.sin(a+.46));x.closePath();x.fill();
}
function label3(TH,text,col,h){
 const c=document.createElement('canvas');c.width=320;c.height=96;
 const m=new TH.Sprite(new TH.SpriteMaterial({map:new TH.CanvasTexture(c),transparent:true,depthWrite:false,depthTest:false}));
 m.renderOrder=6;m.userData.cv=c;m.scale.set(h*3.33,h,1);m.raycast=()=>{};relabel(m,text,col);return m;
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
 l.frustumCulled=false;l.raycast=()=>{};return l;
}
function setLine(l,pts){
 const a=l.geometry.attributes.position,n=Math.min(pts.length,a.count);
 for(let i=0;i<n;i++)a.setXYZ(i,pts[i][0],pts[i][1],pts[i][2]||0);
 a.needsUpdate=true;l.geometry.setDrawRange(0,n);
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
function roRow(wordsEn,wordsAr,sym,val,L){
 const w=ar(L)?wordsAr:wordsEn;
 if(sym)return [w,sym+' = '+val];
 if(ar(L)&&/[\u0600-\u06FF]/.test(val))return [w,'<span class="grav-ar-val" dir="rtl">'+val+'</span>'];
 return [w,val];
}
function keyHTML(items,L){
 return items.map(([sym,en,arTxt])=>'<b>'+sym+'</b> '+isoAr(ar(L)?arTxt:en,L)).join(' · ');
}

/* ---------- Shared Blue-and-Green Earth (pure Three.js shapes) ---------- */
const LAND_PATCHES=[
 [14,16,.36,.34],[-14,24,.23,.31],[24,44,.22,.19],[48,18,.28,.21],
 [44,82,.48,.33],[22,104,.25,.22],[-24,134,.24,.19],
 [44,-98,.38,.33],[22,-100,.20,.20],[-7,-60,.28,.30],[-28,-63,.18,.27]
];
function makeEarth3D(TH,R){
 const grp=new TH.Group();
 const ocean=new TH.Mesh(new TH.SphereGeometry(R,36,26),new TH.MeshStandardMaterial({color:0x1b6ca8,roughness:.52,metalness:.06}));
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
 atmo.userData.keepShape=true;atmo.userData.noShadow=true;atmo.raycast=()=>{};grp.add(atmo);
 return grp;
}
function mkHitMat(TH){
 return new TH.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false,side:TH.DoubleSide});
}
function niceForceScale(fTopRaw){
 const safeTop=Math.max(1e-12,fTopRaw);
 let exp=Math.floor(Math.log10(safeTop));
 /* Prefer 10^-8 N around Cavendish scale (1e-8 to 3e-7 N) so students read directly in 10^-8 N */
 if(safeTop>=1e-8&&safeTop<=3.2e-7)exp=-8;
 const unit=Math.pow(10,exp);
 const scaled=safeTop/unit;
 /* Choose a clean 4-step ceiling so the whole curve fits with 4 crisp tick numbers (0, step, 2*step, 3*step, 4*step) */
 const stepCands=[0.5,1,2,2.5,3,4,5,6,8,10,15,20,25,30,40,50,100];
 let step=stepCands.find(s=>s*4>=scaled*1.01);
 if(!step)step=Math.ceil(scaled/4);
 const topVal=step*4;
 const supStr=String(exp).replace('-','−').replace(/[0-9]/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]);
 return {unit,exp,step,topVal,fMax:topVal*unit,unitLabel:'10'+supStr+' N'};
}
function makeStars3D(TH,count,rad){
 const pos=new Float32Array(count*3);
 let seed=42;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
 for(let i=0;i<count;i++){
  const u=rnd()*2-1,ph=rnd()*TAU,s=Math.sqrt(1-u*u),r=rad*(.85+.3*rnd());
  pos[i*3]=r*s*Math.cos(ph);pos[i*3+1]=r*u;pos[i*3+2]=r*s*Math.sin(ph);
 }
 const g=new TH.BufferGeometry();g.setAttribute('position',new TH.BufferAttribute(pos,3));
 return new TH.Points(g,new TH.PointsMaterial({color:0xcbd5e1,size:.16,transparent:true,opacity:.65}));
}
function drawEarth2D(x,cx,cy,R,rotAng,polar,dark){
 x.save();
 const grd=x.createRadialGradient(cx,cy,R*.92,cx,cy,R*1.13);
 grd.addColorStop(0,dark?'rgba(56,189,248,.22)':'rgba(14,116,144,.16)');
 grd.addColorStop(1,'rgba(56,189,248,0)');
 x.fillStyle=grd;x.beginPath();x.arc(cx,cy,R*1.13,0,TAU);x.fill();
 x.beginPath();x.arc(cx,cy,R,0,TAU);
 const ogr=x.createRadialGradient(cx-R*.28,cy-R*.28,R*.1,cx,cy,R);
 ogr.addColorStop(0,'#2989cc');ogr.addColorStop(1,'#155788');
 x.fillStyle=ogr;x.fill();
 x.save();x.clip();
 x.fillStyle='#2f9e5b';
 if(polar){
  [[0,.48,.34,.24],[1.1,.56,.38,.22],[2.15,.64,.24,.18],[-1.65,.52,.36,.24],[-1.05,.68,.26,.18],[3.0,.58,.22,.16]].forEach(([a0,rf,rx,ry])=>{
   const a=a0+(rotAng||0),px=cx+Math.cos(a)*R*rf,py=cy+Math.sin(a)*R*rf;
   x.save();x.translate(px,py);x.rotate(a+.4);
   x.beginPath();x.ellipse(0,0,R*rx,R*ry,0,0,TAU);x.fill();x.restore();
  });
  x.fillStyle='#f1f5f9';x.beginPath();x.arc(cx,cy,R*.17,0,TAU);x.fill();
 }else{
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

/* ---------- Shared Calm UI Builder (under-drawing note/key + More settings + How to calculate) ---------- */
function ensureBelow(host,L){
 const play=host.querySelector('.play'),scene=host.querySelector('.scene');
 if(!play||!scene)return null;
 let box=play.querySelector('.grav-below');
 if(!box){
  box=document.createElement('div');box.className='grav-below';
  box.innerHTML='<p class="grav-note"></p><p class="grav-key"></p>';
  scene.after(box);
 }
 box.dir=ar(L)?'rtl':'ltr';box.lang=L;
 return {note:box.querySelector('.grav-note'),key:box.querySelector('.grav-key')};
}
function ensureCalmPanel(host,specId,L,cfg){
 const A=ar(L),panel=host.querySelector('.panel');if(!panel)return null;
 const groups=[...panel.querySelectorAll(':scope > .group')];
 const hasStory=!!panel.querySelector('.sk-nav');
 const gStory=hasStory?groups[0]:null;
 const gCtl=hasStory?groups[1]:groups[0];
 const gParts=panel.querySelector('.sk-parts')?.closest('.group')||null;
 if(!gCtl)return null;

 const pKey=specId;
 if(!PANEL_OPEN[pKey])PANEL_OPEN[pKey]={more:false,calc:false};

 let more=gCtl.querySelector('.grav-more');
 if(!more){
  /* Optional calm tip line on 2D screens (values changed by tapping parts) */
  if(cfg.tip){
   const tip=document.createElement('p');tip.className='grav-tip';
   gCtl.appendChild(tip);
  }
  /* Optional primary action button right inside Controls (e.g. Cannon Fire) */
  if(cfg.buildPrimary)cfg.buildPrimary(gCtl);

  more=document.createElement('details');more.className='grav-more';more.open=PANEL_OPEN[pKey].more;
  more.innerHTML='<summary></summary><div class="grav-more-body"></div><details class="grav-calc"><summary></summary><div class="grav-work"></div></details>';
  const body=more.querySelector('.grav-more-body');
  const calcDet=more.querySelector('.grav-calc');
  calcDet.open=PANEL_OPEN[pKey].calc;
  more.addEventListener('toggle',()=>{PANEL_OPEN[pKey].more=more.open});
  calcDet.addEventListener('toggle',()=>{PANEL_OPEN[pKey].calc=calcDet.open});

  /* Move backup/secondary sliders inside More settings */
  (cfg.hideSliders||[]).forEach(pid=>{
   const inp=gCtl.querySelector('#sk-'+specId+'-'+pid);
   const fld=inp&&inp.closest('.field');
   if(fld)body.appendChild(fld);
  });

  if(cfg.buildMore)cfg.buildMore(body);

  /* Move Parts group inside More settings so it stays available without cluttering the main panel */
  if(gParts){
   const partsWrap=document.createElement('div');partsWrap.className='grav-parts-wrap';
   const ph=document.createElement('p');ph.className='grav-subhead';
   const oldH=gParts.querySelector('h2');if(oldH)ph.textContent=oldH.textContent;
   partsWrap.appendChild(ph);
   [...gParts.children].forEach(ch=>{if(ch.tagName!=='H2')partsWrap.appendChild(ch)});
   body.appendChild(partsWrap);
   gParts.remove();
  }
  gCtl.appendChild(more);
 }

 const tipEl=gCtl.querySelector('.grav-tip');
 if(tipEl&&cfg.tip)tipEl.textContent=isoAr(A?cfg.tip.ar:cfg.tip.en,L);
 more.lang=L;more.dir=A?'rtl':'ltr';
 more.querySelector(':scope > summary').textContent=A?'إعدادات أخرى':'More settings';
 more.querySelector('.grav-calc > summary').textContent=A?'طريقة الحساب':'How to calculate';
 const workEl=more.querySelector('.grav-work');
 if(cfg.update)cfg.update({gStory,gCtl,more,workEl,L,A});
 return {gStory,gCtl,more,workEl};
}

/* ---------- Tap-a-part Card + Round Handle Board (2D screens, modeled on optics 4797be5) ---------- */
const SVG_NS='http://www.w3.org/2000/svg';
function svgEl(tag,attrs){
 const e=document.createElementNS(SVG_NS,tag);
 if(attrs)Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,String(v)));
 return e;
}
function createTapBoard(host,specId,cfg){
 const scene=host.querySelector('.scene');if(!scene)return null;
 let svg=scene.querySelector('svg.grav-handles');
 if(!svg){
  svg=svgEl('svg',{class:'grav-handles','aria-hidden':'false'});
  scene.appendChild(svg);
 }
 const card=document.createElement('div');
 card.className='grav-card';card.hidden=true;card.setAttribute('role','dialog');
 scene.append(card);

 let pick=null,press=null,drag=null,lastPt={x:0,y:0},lastTrigger=null;
 const partsMap={};

 /* Build focusable [data-pick] hit targets first, then [data-knob] handle on top */
 (cfg.parts||[]).forEach(p=>{
  const el=svgEl(p.tag||'rect',{
   class:'grav-pick',
   'data-pick':p.id,
   tabindex:'0',
   role:'button',
   'aria-label':p.aria.en
  });
  if(p.stroke)el.setAttribute('data-stroke','1');
  svg.appendChild(el);
  partsMap[p.id]={el,def:p};
 });

 let knobG=null;
 if(cfg.knob){
  knobG=svgEl('g',{
   class:'grav-knob',
   'data-knob':cfg.knob.id,
   'data-tap-part':cfg.knob.tapPart,
   'data-axis':cfg.knob.axis||'xy',
   tabindex:'0',
   role:'slider',
   'aria-valuemin':cfg.knob.min,
   'aria-valuemax':cfg.knob.max,
   'aria-valuenow':cfg.knob.min
  });
  const hit=svgEl('circle',{class:'hit',cx:0,cy:0,r:24,fill:'transparent'});
  const ring=svgEl('circle',{class:'ring',cx:0,cy:0,r:11,fill:'#0f2233',stroke:cfg.knob.color||'#0A6A88','stroke-width':2.5});
  const glyph=svgEl('path',{class:'glyph',fill:cfg.knob.color||'#0A6A88',d:'M-6.5 0l4 -3.6v7.2ZM6.5 0l-4 -3.6v7.2Z'});
  knobG.append(hit,ring,glyph);
  svg.appendChild(knobG);
 }

 function stepper(key,name,symbol){
  const L=gravLang;
  return '<div class="grav-stepper"><span>'+isoAr(name,L)+(symbol?' '+bdi(symbol):'')+'</span>'+
   '<button type="button" data-step="'+key+'" data-dir="-1" aria-label="'+tr(L,'Less','أقل')+': '+name+'">−</button>'+
   '<output dir="ltr" data-out="'+key+'"></output>'+
   '<button type="button" data-step="'+key+'" data-dir="1" aria-label="'+tr(L,'More','أكثر')+': '+name+'">+</button></div>';
 }
 function buildCard(){
  if(!pick)return;
  const L=gravLang,A=ar(L);
  const spec=cfg.buildCard(pick,L,stepper);
  card.dir=A?'rtl':'ltr';card.lang=L;
  card.innerHTML='<div class="grav-card-head"><strong>'+isoAr(spec.title,L)+'</strong>'+
   '<button type="button" class="grav-card-x" data-close aria-label="'+tr(L,'Close','إغلاق')+'">×</button></div>'+
   '<p class="grav-card-means" data-out="means"></p>'+(spec.body||'');
  card.setAttribute('aria-label',spec.title);
 }
 function refreshCard(){
  if(!pick||card.hidden)return;
  const L=gravLang;
  const set=(k,v,isHtml)=>{
   const el=card.querySelector('[data-out="'+k+'"]');
   if(!el)return;
   if(isHtml){if(el.innerHTML!==v)el.innerHTML=v}
   else{const txt=isoAr(v,L);if(el.textContent!==txt)el.textContent=txt}
  };
  const lim=cfg.refreshCard(pick,L,set)||{};
  for(const b of card.querySelectorAll('[data-step]')){
   const k=b.dataset.step,d=+b.dataset.dir,info=lim[k];
   if(!info)continue;
   const off=d<0?info.now<=info.min+1e-9:info.now>=info.max-1e-9;
   if(b.disabled!==off)b.disabled=off;
  }
 }
 function placeCard(x,y){
  if(!pick||card.hidden)return;
  const board=scene.getBoundingClientRect(),narrow=board.width<560;
  card.classList.toggle('grav-card-dock',narrow);
  if(narrow){
   if(card.parentElement!==scene.parentElement)scene.after(card);
   card.style.left=card.style.top='';return;
  }
  if(card.parentElement!==scene)scene.append(card);
  const cw=card.offsetWidth||290,ch=card.offsetHeight||130,W=board.width,H=board.height;
  const keep=[...svg.querySelectorAll('[data-pick],[data-knob]')].map(el=>{
   const r=el.getBoundingClientRect();
   const isTap=el===lastTrigger;
   return {l:r.left-board.left,t:r.top-board.top,r:r.right-board.left,b:r.bottom-board.top,w:isTap?6:2};
  });
  if(x!=null&&y!=null)keep.push({l:x-board.left-32,t:y-board.top-32,r:x-board.left+32,b:y-board.top+32,w:6});
  const spots=[[8,8],[Math.max(8,W-cw-8),8],[8,Math.max(8,H-ch-8)],[Math.max(8,W-cw-8),Math.max(8,H-ch-8)]];
  const cost=([Lx,Ty])=>keep.reduce((sum,k)=>sum+k.w*Math.max(0,Math.min(Lx+cw,k.r)-Math.max(Lx,k.l))*Math.max(0,Math.min(Ty+ch,k.b)-Math.max(Ty,k.t)),0);
  const [Lx,Ty]=spots.reduce((a,b)=>cost(b)<cost(a)?b:a);
  card.style.left=Lx+'px';card.style.top=Math.max(8,Ty)+'px';
 }
 function openCard(kind,x,y,triggerEl){
  pick=kind;lastPt={x,y};if(triggerEl)lastTrigger=triggerEl;
  buildCard();card.hidden=false;refreshCard();placeCard(x,y);
 }
 function closeCard(restoreFocus){
  const wasOpen=!!pick;pick=null;card.hidden=true;
  if(wasOpen&&restoreFocus&&lastTrigger&&lastTrigger.isConnected)lastTrigger.focus();
 }
 function cardAction(e){
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-close')){closeCard(true);return}
  const k=b.dataset.step,dir=+b.dataset.dir;
  if(k&&dir){cfg.step(k,dir);refreshCard()}
 }

 card.addEventListener('click',cardAction);
 card.addEventListener('pointerdown',e=>e.stopPropagation());
 card.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeCard(true)}});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&pick&&tab===specId){e.preventDefault();closeCard(true)}
 });

 scene.addEventListener('pointerdown',e=>{
  if(e.target.closest&&e.target.closest('.grav-card'))return;
  const knobEl=e.target.closest?e.target.closest('[data-knob]'):null;
  const pickEl=e.target.closest?e.target.closest('[data-pick]'):null;
  if(!knobEl&&!pickEl){closeCard(false);press=null;return}
  const tapPart=knobEl?knobEl.dataset.tapPart:pickEl.dataset.pick;
  const canDrag=!!(cfg.knob&&(knobEl||(pickEl&&cfg.dragParts&&cfg.dragParts.includes(tapPart))));
  press={x:e.clientX,y:e.clientY,part:tapPart,el:knobEl||pickEl,pid:e.pointerId};
  if(canDrag){
   e.preventDefault();
   drag={pid:e.pointerId,startX:e.clientX,startY:e.clientY,moved:false};
   try{scene.setPointerCapture(e.pointerId)}catch(_){}
  }
 });
 scene.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.pid)return;
  e.preventDefault();
  if(!drag.moved){
   if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<5)return;
   drag.moved=true;press=null;closeCard(false);
   if(cfg.knob.onStart)cfg.knob.onStart(e,scene.getBoundingClientRect());
  }
  cfg.knob.onDrag(e,scene.getBoundingClientRect());
 });
 const finishPointer=e=>{
  if(drag&&(e.pointerId==null||e.pointerId===drag.pid)){
   const wasMoved=drag.moved;drag=null;
   if(wasMoved){if(cfg.knob.onEnd)cfg.knob.onEnd();press=null;return}
  }
  if(press&&(e.pointerId==null||e.pointerId===press.pid)){
   const p=press;press=null;
   if(e.type==='pointerup'&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<5){
    openCard(p.part,e.clientX,e.clientY,p.el);
   }
  }
 };
 ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>scene.addEventListener(ev,finishPointer));

 svg.addEventListener('keydown',e=>{
  const target=e.target.closest?e.target.closest('[data-pick],[data-knob]'):null;
  if(!target)return;
  if(e.key==='Enter'||e.key===' '){
   e.preventDefault();
   const r=target.getBoundingClientRect();
   const partId=target.dataset.pick||target.dataset.tapPart;
   openCard(partId,r.left+r.width/2,r.top+r.height/2,target);
   const firstBtn=card.querySelector('button:not([data-close]):not(:disabled)')||card.querySelector('[data-close]');
   if(firstBtn)firstBtn.focus();
   return;
  }
  if(target.hasAttribute('data-knob')&&cfg.knob){
   const stepDir={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];
   const pageDir={PageUp:5,PageDown:-5}[e.key];
   if(e.key==='Home'||e.key==='End'){e.preventDefault();cfg.knob.onKey(e.key==='Home'?'min':'max',e.shiftKey);refreshCard();return}
   const dir=stepDir||(pageDir||0);
   if(!dir)return;
   e.preventDefault();
   cfg.knob.onKey(dir,e.shiftKey);
   refreshCard();
  }
 });

 new ResizeObserver(()=>{if(pick)placeCard(lastPt.x,lastPt.y)}).observe(scene);

 const api={
  svg,card,
  syncBox(){
   const r=scene.getBoundingClientRect();
   const k=SimKit.viewScale(scene),w=Math.max(10,Math.round(r.width)/k),h=Math.max(10,Math.round(r.height)/k);
   if(svg.getAttribute('viewBox')!==`0 0 ${w} ${h}`)svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
   return {w,h};
  },
  setPart(id,attrs){
   const p=partsMap[id];if(!p)return;
   Object.entries(attrs).forEach(([k,v])=>p.el.setAttribute(k,String(v)));
   const lbl=ar(gravLang)?p.def.aria.ar:p.def.aria.en;
   if(p.el.getAttribute('aria-label')!==lbl)p.el.setAttribute('aria-label',lbl);
  },
  placeKnob(x,y,angDeg,val,valText,label,color){
   if(!knobG)return;
   const {w,h}=api.syncBox();
   const cx=Math.max(16,Math.min(w-16,x)),cy=Math.max(16,Math.min(h-16,y));
   knobG.setAttribute('transform',`translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${(angDeg||0).toFixed(1)})`);
   knobG.setAttribute('aria-valuenow',String(val));
   knobG.setAttribute('aria-valuetext',valText);
   knobG.setAttribute('aria-label',label);
   if(color){
    knobG.querySelector('.ring').setAttribute('stroke',color);
    knobG.querySelector('.glyph').setAttribute('fill',color);
   }
  },
  refreshCard,
  closeCard,
  setLang(){
   Object.values(partsMap).forEach(p=>p.el.setAttribute('aria-label',ar(gravLang)?p.def.aria.ar:p.def.aria.en));
   if(pick){buildCard();refreshCard();placeCard(lastPt.x,lastPt.y)}
  }
 };
 TAP_BOARDS[specId]=api;
 return api;
}

/* ---------- Tap-a-part Card for 3D screens (same look, text, −/+ buttons; placed near info.x,y on laptop and under 3D view on phone) ---------- */
function create3DCard(host,specId,cfg){
 const scene=host.querySelector('.scene');if(!scene)return null;
 const card=document.createElement('div');
 card.className='grav-card';card.hidden=true;card.setAttribute('role','dialog');
 scene.append(card);

 let pick=null,lastPt={x:0,y:0};
 function stepper(key,name,symbol){
  const L=gravLang;
  return '<div class="grav-stepper"><span>'+isoAr(name,L)+(symbol?' '+bdi(symbol):'')+'</span>'+
   '<button type="button" data-step="'+key+'" data-dir="-1" aria-label="'+tr(L,'Less','أقل')+': '+name+'">−</button>'+
   '<output dir="ltr" data-out="'+key+'"></output>'+
   '<button type="button" data-step="'+key+'" data-dir="1" aria-label="'+tr(L,'More','أكثر')+': '+name+'">+</button></div>';
 }
 function buildCard(){
  if(!pick)return;
  const L=gravLang,A=ar(L);
  const spec=cfg.buildCard(pick,L,stepper);
  card.dir=A?'rtl':'ltr';card.lang=L;
  card.innerHTML='<div class="grav-card-head"><strong>'+isoAr(spec.title,L)+'</strong>'+
   '<button type="button" class="grav-card-x" data-close aria-label="'+tr(L,'Close','إغلاق')+'">×</button></div>'+
   '<p class="grav-card-means" data-out="means"></p>'+(spec.body||'');
  card.setAttribute('aria-label',spec.title);
 }
 function refreshCard(){
  if(!pick||card.hidden)return;
  const L=gravLang;
  const set=(k,v,isHtml)=>{
   const el=card.querySelector('[data-out="'+k+'"]');
   if(!el)return;
   if(isHtml){if(el.innerHTML!==v)el.innerHTML=v}
   else{const txt=isoAr(v,L);if(el.textContent!==txt)el.textContent=txt}
  };
  const lim=cfg.refreshCard(pick,L,set)||{};
  for(const b of card.querySelectorAll('[data-step]')){
   const k=b.dataset.step,d=+b.dataset.dir,info=lim[k];
   if(!info)continue;
   const off=d<0?info.now<=info.min+1e-9:info.now>=info.max-1e-9;
   if(b.disabled!==off)b.disabled=off;
  }
 }
 function placeCard(x,y){
  if(!pick||card.hidden)return;
  const board=scene.getBoundingClientRect(),narrow=board.width<560;
  card.classList.toggle('grav-card-dock',narrow);
  if(narrow){
   if(card.parentElement!==scene.parentElement)scene.after(card);
   card.style.left=card.style.top='';return;
  }
  if(card.parentElement!==scene)scene.append(card);
  const cw=card.offsetWidth||295,ch=card.offsetHeight||136,W=board.width,H=board.height;
  const rx=(x!=null?x-board.left:W/2),ry=(y!=null?y-board.top:H/2);
  /* Place near tapped point on laptop, offset slightly so the tapped part stays visible, avoiding top-left 3D button */
  let Lx=rx+20+cw<=W-8?(rx+20):(rx-cw-20>=8?(rx-cw-20):Math.max(8,Math.min(W-cw-8,rx-cw/2)));
  let Ty=Math.max(8,Math.min(H-ch-8,ry-ch/2));
  if(Lx<82&&Ty<58)Ty=Math.min(H-ch-8,62);
  card.style.left=Math.round(Lx)+'px';
  card.style.top=Math.round(Ty)+'px';
 }
 function openCard(kind,x,y){
  pick=kind;lastPt={x,y};
  buildCard();card.hidden=false;refreshCard();placeCard(x,y);
 }
 function closeCard(){
  pick=null;card.hidden=true;
 }
 card.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-close')){closeCard();return}
  const k=b.dataset.step,dir=+b.dataset.dir;
  if(k&&dir){cfg.step(k,dir);refreshCard()}
 });
 ['pointerdown','pointerup','wheel'].forEach(ev=>card.addEventListener(ev,e=>e.stopPropagation()));
 card.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeCard()}});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&pick&&tab===specId){e.preventDefault();closeCard()}
 });
 new ResizeObserver(()=>{if(pick)placeCard(lastPt.x,lastPt.y)}).observe(scene);

 const api={
  card,openCard,closeCard,refreshCard,
  setLang(){if(pick){buildCard();refreshCard();placeCard(lastPt.x,lastPt.y)}}
 };
 TAP_BOARDS[specId]=api;
 return api;
}

/* =========================================================
   TOPIC 1: UNIVERSAL GRAVITATION (#law3d & #law)
   ========================================================= */
function lawCalc(P){
 const F=G_CONST*P.m1*P.m2/(P.r*P.r);
 const isCav=Math.abs(P.m1-7.26)<.015&&Math.abs(P.m2-7.26)<.015&&Math.abs(P.r-0.30)<.006;
 return {F,isCav,fDisp:isCav?'3.9 × 10⁻⁸ N':sciS(F,2)+' N'};
}
function lawArrowUnits(F,halfGap){
 const q=F/F_CAV;
 const raw=q<=2.4?(0.48*q):(0.48*2.4*Math.pow(q/2.4,.32));
 return Math.max(.10,Math.min(halfGap*.86,raw));
}
const LAW_KEY=[
 ['Fg','gravitational force','قوة الجذب'],
 ['G','gravitational constant','ثابت الجذب العام'],
 ['m₁, m₂','masses of the two balls','كتلتا الكرتين'],
 ['r','distance between the centres','المسافة بين المركزين']
];
function lawNote(S,P,L,is2d){
 const A=ar(L),K=lawCalc(P);
 if(S.ref&&S.ref.kind==='mass')return isoAr(A?'مضاعفة إحدى الكتلتين تضاعف القوة Fg (×2)، ويكبر السهمان معًا.':'Doubling one mass doubles Fg (×2). Both arrows grow together.',L);
 if(S.ref&&S.ref.kind==='dist')return isoAr(A?'مضاعفة المسافة r تقلّل القوة Fg إلى الربع (×¼) وفق التربيع العكسي.':'Doubling the distance r cuts Fg to one quarter (×¼).',L);
 if(Math.abs(P.m1-P.m2)>0.5)return isoAr(A?'حتى مع اختلاف الكتلتين، تجذب كل كرة الأخرى بالقوة نفسها تمامًا.':'Even with unequal masses, both balls pull each other equally.',L);
 if(is2d)return isoAr(A?'تتجاذب كرتا كافندش (7.26 kg) عند 0.30 m بقوة 3.9 × 10⁻⁸ N. انقر أي جزء لتغييره أو اسحب الكرة.':'Two 7.26 kg balls 0.30 m apart attract with 3.9 × 10⁻⁸ N. Tap any part to change it, or drag a ball.',L);
 return isoAr(A?'تتجاذب كرتا كافندش (7.26 kg) عند 0.30 m بقوة متساوية ومتعاكسة 3.9 × 10⁻⁸ N.':'Two 7.26 kg balls 0.30 m apart pull each other equally with 3.9 × 10⁻⁸ N.',L);
}
function lawWorkHTML(S,P,L){
 const A=ar(L),K=lawCalc(P);
 const eq1=`Fg = G m₁ m₂ ÷ r² = (6.67 × 10⁻¹¹)(${nf(P.m1,2)})(${nf(P.m2,2)}) ÷ (${nf(P.r,2)})²`;
 const eq2=`Fg = ${K.fDisp}`+(S.ref?`  (${S.ref.tag} from ${sciS(S.ref.F,1)} N)`:'');
 const earth=A
  ?'بمعرفة '+bdi('G')+' نَزِن الأرض: '+bdi('mE = g Rₑ² ÷ G ≈ 5.97 × 10²⁴ kg')+'.'
  :'Knowing G lets us weigh the Earth: '+bdi('mE = g Rₑ² ÷ G ≈ 5.97 × 10²⁴ kg')+'.';
 return `<p class="gw-line" dir="ltr">${eq1}</p><p class="gw-line" dir="ltr"><strong>${eq2}</strong></p><p class="gw-note">${earth}</p>`;
}
function enhanceLaw(hostSel,specId,is2d,kit,L){
 const host=$(hostSel);if(!host||!kit)return;
 const A=ar(L),P=kit.P,S=kit.state;
 const below=ensureBelow(host,L);
 if(below){
  below.note.textContent=lawNote(S,P,L,is2d);
  below.key.innerHTML=keyHTML(LAW_KEY,L);
 }
 ensureCalmPanel(host,specId,L,{
  tip:is2d?{
   en:'Tap a ball, the distance line or a force arrow to change it or see what it means.',
   ar:'انقر إحدى الكرتين أو خط المسافة r أو سهم القوة لتغييره أو لمعرفة معناه.'
  }:{
   en:'Tap a ball, the distance line or a force arrow in the 3D view to change it.',
   ar:'انقر إحدى الكرتين أو خط المسافة r أو سهم القوة في العرض ثلاثي الأبعاد لتغييره.'
  },
  hideSliders:['m1','m2','r'],
  buildMore(body){
   const row=document.createElement('div');row.className='grav-actions';
   const mk=(act,fn)=>{const b=document.createElement('button');b.type='button';b.className='btn';b.dataset.act=act;b.onclick=fn;return b};
   row.append(
    mk('cav',()=>{kit.state.ref=null;setKitParams(hostSel,specId,kit,{m1:7.26,m2:7.26,r:0.30})}),
    mk('dblM',()=>{
     let mBase=kit.P.m1;if(mBase*2>60)mBase=7.26;
     const f0=G_CONST*mBase*kit.P.m2/(kit.P.r*kit.P.r);
     kit.state.ref={r:kit.P.r,F:f0,tag:'×2',kind:'mass'};kit.state.pulse=1;
     setKitParams(hostSel,specId,kit,{m1:+(mBase*2).toFixed(2)});
    }),
    mk('dblR',()=>{
     let rBase=kit.P.r;if(rBase*2>1.20)rBase=0.30;
     const f0=G_CONST*kit.P.m1*kit.P.m2/(rBase*rBase);
     kit.state.ref={r:rBase,F:f0,tag:'×¼',kind:'dist'};kit.state.pulse=1;
     setKitParams(hostSel,specId,kit,{r:+(rBase*2).toFixed(2)});
    })
   );
   body.appendChild(row);
   if(is2d){
    const kp=document.createElement('p');kp.className='grav-kepler';
    body.appendChild(kp);
   }
  },
  update({gStory,more,workEl}){
   /* Kepler's Laws link inside story on 3D, and inside More settings on 2D */
   const kpHost=gStory||more;
   if(kpHost){
    let kp=kpHost.querySelector('.grav-kepler');
    if(!kp){
     kp=document.createElement('p');kp.className='grav-kepler';
     const nav=kpHost.querySelector('.sk-nav');
     if(nav)kpHost.insertBefore(kp,nav);else kpHost.appendChild(kp);
    }
    if(kp.dataset.lang!==L){
     kp.dataset.lang=L;
     kp.innerHTML=A
      ?'لقوانين كبلر الثلاثة لحركة الكواكب: <a href="keplers-laws.html">افتح مختبر قوانين كبلر ←</a>'
      :'For Kepler’s three laws of planetary motion: <a href="keplers-laws.html">Open Kepler’s Laws →</a>';
    }
   }
   const row=more.querySelector('.grav-actions');
   if(row){
    const isCav=lawCalc(P).isCav;
    const [bCav,bM2,bR2]=row.children;
    bCav.textContent=A?'كافندش ('+LRI('7.26 kg, 0.30 m')+')':'Cavendish (7.26 kg, 0.30 m)';
    bCav.setAttribute('aria-pressed',String(isCav&&!S.ref));
    bM2.textContent=A?'ضاعف كتلة ('+LRI('×2')+')':'Double a mass (×2)';
    bM2.setAttribute('aria-pressed',String(!!(S.ref&&S.ref.kind==='mass')));
    bR2.textContent=A?'ضاعف المسافة ('+LRI('×¼')+')':'Double the distance (×¼)';
    bR2.setAttribute('aria-pressed',String(!!(S.ref&&S.ref.kind==='dist')));
   }
   workEl.innerHTML=lawWorkHTML(S,P,L);
  }
 });
}
function drawLaw2DScene(x,V,C,S,P,hi,withGraph,geomOut){
 const K=lawCalc(P);
 const wide=withGraph&&V.w>=620;
 const isPhone=V.w<560;
 const appRect=withGraph?(wide?{x:0,y:0,w:Math.round(V.w*.56),h:V.h}:{x:0,y:0,w:V.w,h:Math.round(V.h*.54)}):{x:0,y:0,w:V.w,h:V.h};
 const grRect=withGraph?(wide?{x:appRect.w+6,y:12,w:V.w-appRect.w-18,h:V.h-24}:{x:10,y:appRect.h+4,w:V.w-20,h:V.h-appRect.h-10}):null;

 /* --- Flat apparatus: big classroom-ready spheres (>=70px laptop, >=44px phone) + track + Fg + r --- */
 const rBase=isPhone?24:40;
 const rMinBall=isPhone?22.5:36,rMaxBall=isPhone?30:52;
 const r1=clamp(rBase*Math.pow(P.m1/7.26,.22),rMinBall,rMaxBall);
 const r2=clamp(rBase*Math.pow(P.m2/7.26,.22),rMinBall,rMaxBall);
 const maxR=Math.max(r1,r2);

 const cx=appRect.x+appRect.w*.50;
 const cy=appRect.y+appRect.h*(wide?.50:.46);
 const rMinHalf=maxR+(isPhone?24:46);
 const rMaxHalf=Math.max(rMinHalf+22,appRect.w*.48-maxR-(isPhone?10:18));
 const rFrac=clamp((S.rVis-0.15)/(1.20-0.15),0,1);
 const half=rMinHalf+rFrac*(rMaxHalf-rMinHalf);
 const x1=cx-half,x2=cx+half;
 const trY=Math.min(appRect.y+appRect.h-(isPhone?40:54),cy+maxR+(isPhone?14:20));
 const dy=Math.min(appRect.y+appRect.h-(isPhone?12:18),trY+(isPhone?32:42));
 const fLabelY=Math.max(isPhone?18:24,cy-maxR-(isPhone?34:46));

 if(geomOut){
  geomOut.cx=cx;geomOut.cy=cy;geomOut.x1=x1;geomOut.x2=x2;geomOut.r1=r1;geomOut.r2=r2;
  geomOut.rMinHalf=rMinHalf;geomOut.rMaxHalf=rMaxHalf;geomOut.trY=trY;geomOut.dy=dy;
  geomOut.appRect=appRect;
  geomOut.d1Px=Math.round(r1*2);geomOut.d2Px=Math.round(r2*2);
  geomOut.boardW=Math.round(V.w);geomOut.boardH=Math.round(V.h);
  if(withGraph)GRAV_GEOM.law={d1Px:geomOut.d1Px,d2Px:geomOut.d2Px,boardW:geomOut.boardW,boardH:geomOut.boardH};
 }

 x.save();x.direction='ltr';
 /* Graduated track */
 const trL=Math.max(appRect.x+10,cx-rMaxHalf-maxR-6);
 const trW=Math.min(appRect.w-20,(rMaxHalf+maxR+6)*2);
 const trH=isPhone?12:16;
 x.fillStyle=C.dark?'#24343d':'#cbd5e1';
 x.beginPath();x.roundRect?x.roundRect(trL,trY,trW,trH,6):x.rect(trL,trY,trW,trH);x.fill();
 x.strokeStyle=alpha2(C.ink,.38);x.lineWidth=1.2;
 for(let i=0;i<=12;i++){
  const tx=trL+10+(trW-20)*(i/12);
  x.beginPath();x.moveTo(tx,trY);x.lineTo(tx,trY+(i%3===0?trH*.72:trH*.38));x.stroke();
 }
 /* Sliding cradles */
 const crW=isPhone?22:32;
 [x1,x2].forEach(bx=>{
  x.fillStyle=C.dark?'#475569':'#64748b';
  x.fillRect(bx-crW/2,cy+maxR*.45,crW,Math.max(8,trY-cy-maxR*.45+2));
 });
 /* Cavendish torsion wire hint (stops cleanly below Fg label so it never crosses text) */
 if(K.isCav||hi==='earth'){
  x.strokeStyle=alpha2(C.brass||'#B8913A',.55);x.lineWidth=1.8;x.setLineDash([4,3]);
  const barY=cy-maxR-5;
  const topY=Math.min(barY-4,fLabelY+9);
  x.beginPath();x.moveTo(cx,topY);x.lineTo(cx,barY);x.moveTo(x1,barY);x.lineTo(x2,barY);x.stroke();x.setLineDash([]);
 }
 /* Spheres m1 and m2 */
 const lblFont=isPhone?'700 14px "IBM Plex Mono",monospace':'700 15px "IBM Plex Mono",monospace';
 const ballFont=isPhone?'700 14px "IBM Plex Mono",monospace':'700 17px "IBM Plex Mono",monospace';
 const drawBall=(bx,rad,cTop,cBot,lbl,mVal,isHi)=>{
  const g=x.createRadialGradient(bx-rad*.3,cy-rad*.3,rad*.12,bx,cy,rad);
  g.addColorStop(0,cTop);g.addColorStop(1,cBot);
  x.fillStyle=g;x.beginPath();x.arc(bx,cy,rad,0,TAU);x.fill();
  x.strokeStyle=isHi?(C.accent||'#0A6A88'):'rgba(255,255,255,.5)';x.lineWidth=isHi?3.5:1.8;x.stroke();
  x.fillStyle='#fff';x.font=ballFont;x.textAlign='center';x.textBaseline='middle';
  x.fillText(lbl,bx,cy);
  const txt=nf(mVal,2)+' kg';
  x.fillStyle=C.ink;x.font=lblFont;x.textBaseline='alphabetic';
  const tw=x.measureText(txt).width/2;
  const lx=Math.max(appRect.x+tw+8,Math.min(appRect.x+appRect.w-tw-8,bx));
  x.fillText(txt,lx,Math.max(fLabelY+19,cy-rad-(isPhone?8:11)));
 };
 drawBall(x1,r1,'#38bdf8','#0a6a88','m₁',P.m1,hi==='balls');
 drawBall(x2,r2,'#f59e0b','#9a581c','m₂',P.m2,hi==='balls');

 /* Equal & opposite gravitational force arrows */
 const gapEdge=(x2-r2)-(x1+r1);
 const maxA=Math.max(16,gapEdge*.46);
 const aPx=Math.max(16,Math.min(maxA,(K.F/F_CAV<=2.4?(44*K.F/F_CAV):(44*2.4*Math.pow((K.F/F_CAV)/2.4,.32)))));
 const fCol=C.hot||'#D9534F';
 arrow(x,x1+r1+2,cy,x1+r1+2+aPx,cy,fCol,isPhone?3.2:4);
 arrow(x,x2-r2-2,cy,x2-r2-2-aPx,cy,fCol,isPhone?3.2:4);
 x.fillStyle=fCol;x.font=isPhone?'700 14px "IBM Plex Mono",monospace':'700 16px "IBM Plex Mono",monospace';x.textAlign='center';x.textBaseline='alphabetic';
 x.fillText('Fg = '+K.fDisp,cx,fLabelY);

 /* Centre-to-centre distance r dimension line (below track + handle) */
 x.strokeStyle=C.accent||'#0A6A88';x.lineWidth=1.8;
 x.beginPath();x.moveTo(x1,trY+trH);x.lineTo(x1,dy+4);x.moveTo(x2,trY+trH);x.lineTo(x2,dy+4);x.stroke();
 x.font=lblFont;
 const rTxt='r = '+nf(P.r,2)+' m',rHalfW=x.measureText(rTxt).width/2+8;
 if(half>rHalfW+14){
  arrow(x,cx-rHalfW,dy,x1+3,dy,C.accent||'#0A6A88',1.8);
  arrow(x,cx+rHalfW,dy,x2-3,dy,C.accent||'#0A6A88',1.8);
 }
 x.fillStyle=C.accent||'#0A6A88';x.textAlign='center';x.textBaseline='middle';
 x.fillText(rTxt,cx,dy);

 /* --- Flat inverse-square graph Fg vs r (no flat cut; 4 clean Fg numbers + unit on axis title) --- */
 if(grRect&&grRect.w>140&&grRect.h>110){
  x.strokeStyle=C.line;x.lineWidth=1;
  if(wide){x.beginPath();x.moveTo(appRect.w+2,16);x.lineTo(appRect.w+2,V.h-16);x.stroke()}
  else{x.beginPath();x.moveTo(14,appRect.h);x.lineTo(V.w-14,appRect.h);x.stroke()}

  const rMin=0.15,rMax=1.20;
  /* Compute Fg at smallest r on the axis so the whole 1/r^2 curve fits with ZERO flat cut */
  const fTopRaw=Math.max(G_CONST*P.m1*P.m2/(rMin*rMin),S.ref?S.ref.F*1.02:0);
  const sc=niceForceScale(fTopRaw),fMax=sc.fMax;
  const gFont=isPhone?'600 13px "IBM Plex Mono",monospace':'600 14px "IBM Plex Mono",monospace';
  const gx=grRect.x+(isPhone?46:56),gy=grRect.y+(isPhone?28:34);
  const gw=Math.max(60,grRect.w-(isPhone?58:72)),gh=Math.max(60,grRect.h-(isPhone?56:68));
  const px=rv=>gx+((rv-rMin)/(rMax-rMin))*gw,py=fv=>gy+gh-clamp(fv/fMax,0,1)*gh;

  /* Subtle horizontal grid + 4 numbered Fg ticks (0, 1*step, 2*step, 3*step, 4*step) */
  x.font=gFont;x.textAlign='right';x.textBaseline='middle';
  for(let k=0;k<=4;k++){
   const val=sc.step*k,yy=gy+gh-(k/4)*gh;
   if(k>0){
    x.strokeStyle=alpha2(C.ink,.12);x.lineWidth=1;
    x.beginPath();x.moveTo(gx,yy);x.lineTo(gx+gw,yy);x.stroke();
   }
   x.strokeStyle=alpha2(C.ink,.48);x.lineWidth=1.2;
   x.beginPath();x.moveTo(gx-5,yy);x.lineTo(gx,yy);x.stroke();
   x.fillStyle=C.muted;
   const lbl=Number.isInteger(val)?String(val):val.toFixed(1);
   x.fillText(lbl,gx-8,yy);
  }
  /* Axes */
  x.strokeStyle=alpha2(C.ink,.55);x.lineWidth=1.5;
  x.beginPath();x.moveTo(gx,gy);x.lineTo(gx,gy+gh);x.lineTo(gx+gw,gy+gh);x.stroke();

  /* Fg axis title with unit written once (e.g. Fg (10⁻⁸ N)) */
  x.textAlign='left';x.textBaseline='alphabetic';
  x.fillStyle=C.ink;x.font=isPhone?'700 14px "IBM Plex Mono",monospace':'700 15px "IBM Plex Mono",monospace';
  x.fillText('Fg ('+sc.unitLabel+')',Math.max(grRect.x+4,gx-42),gy-11);
  x.textAlign='right';x.fillStyle=C.accent||'#0A6A88';
  x.fillText('Fg ∝ 1/r²',gx+gw,gy-11);

  /* Exact 1/r^2 curve from rMin to rMax — fits completely without flat clipping */
  x.strokeStyle=C.accent||'#0A6A88';x.lineWidth=2.8;x.beginPath();
  for(let i=0;i<=80;i++){
   const rv=rMin+(rMax-rMin)*(i/80),fv=G_CONST*P.m1*P.m2/(rv*rv);
   const xx=px(rv),yy=py(fv);i===0?x.moveTo(xx,yy):x.lineTo(xx,yy);
  }
  x.stroke();

  if(S.ref){
   const rx0=px(S.ref.r),ry0=py(S.ref.F),rx1=px(P.r),ry1=py(K.F);
   x.strokeStyle=C.brass||'#B8913A';x.lineWidth=1.8;x.setLineDash([4,3]);
   x.beginPath();x.moveTo(rx0,ry0);x.lineTo(rx1,ry1);x.stroke();x.setLineDash([]);
   x.fillStyle=C.brass||'#B8913A';x.beginPath();x.arc(rx0,ry0,5,0,TAU);x.fill();
   x.fillStyle=fCol;x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='left';x.textBaseline='alphabetic';
   x.fillText('Fg '+S.ref.tag,Math.min(gx+gw-56,Math.max(gx+8,(rx0+rx1)/2+6)),Math.max(gy+18,(ry0+ry1)/2-5));
  }
  const cxp=px(P.r),cyp=py(K.F);
  x.strokeStyle=alpha2(fCol,.6);x.lineWidth=1.3;x.setLineDash([3,3]);
  x.beginPath();x.moveTo(cxp,gy+gh);x.lineTo(cxp,cyp);x.lineTo(gx,cyp);x.stroke();x.setLineDash([]);
  x.fillStyle=fCol;x.strokeStyle='#fff';x.lineWidth=2;
  x.beginPath();x.arc(cxp,cyp,6,0,TAU);x.fill();x.stroke();

  /* r axis ticks & numbers */
  x.fillStyle=C.muted;x.font=gFont;x.textAlign='center';x.textBaseline='top';
  [[0.15,'0.15'],[0.60,'0.60'],[1.20,'1.20 m']].forEach(([rv,txt])=>{
   const tx=px(rv);
   x.strokeStyle=alpha2(C.ink,.48);x.lineWidth=1.2;
   x.beginPath();x.moveTo(tx,gy+gh);x.lineTo(tx,gy+gh+5);x.stroke();
   x.fillText(txt,rv===1.20?Math.min(grRect.x+grRect.w-26,tx):tx,gy+gh+7);
  });
 }
 x.restore();
}

const GL={};
function lawCardCfg(hostSel,specId,kit){
 return {
  buildCard(part,L,stepper){
   const A=ar(L);
   if(part==='ball1')return {title:A?'الكتلة 1 m₁':'Mass 1 m₁',body:stepper('m1',A?'الكتلة 1':'mass 1','m₁')};
   if(part==='ball2')return {title:A?'الكتلة 2 m₂':'Mass 2 m₂',body:stepper('m2',A?'الكتلة 2':'mass 2','m₂')};
   if(part==='dist')return {title:A?'المسافة بين المركزين r':'Distance between the centres r',body:stepper('r',A?'المسافة بين المركزين':'distance between the centres','r')};
   return {title:A?'قوة الجذب Fg':'Gravitational force Fg',body:'<p class="grav-card-num" dir="ltr" data-out="fg"></p>'};
  },
  refreshCard(part,L,set){
   const A=ar(L),K=lawCalc(kit.P);
   set('means',{
    ball1:A?'الكرة الأولى المتجاذبة. مضاعفة m₁ تضاعف القوة Fg.':'The first attracting ball. Doubling m₁ doubles Fg.',
    ball2:A?'الكرة الثانية المتجاذبة. تجذب كل كرة الأخرى بالقوة نفسها.':'The second attracting ball. Both balls pull each other equally.',
    dist:A?'المسافة r بين مركزي الكرتين. مضاعفة r تقلّل القوة إلى الربع (¼).':'Distance r between the centres. Doubling r cuts Fg to one quarter (¼).',
    force:A?'تجذب كل كرة الأخرى بالقوة نفسها تمامًا وفي اتجاهين متعاكسين.':'Each ball pulls the other with the same force, in opposite directions.'
   }[part]);
   set('m1',sig3(kit.P.m1)+' kg');
   set('m2',sig3(kit.P.m2)+' kg');
   set('r',nf(kit.P.r,2)+' m');
   set('fg','Fg = '+K.fDisp);
   return {m1:{now:kit.P.m1,min:1,max:60},m2:{now:kit.P.m2,min:1,max:60},r:{now:kit.P.r,min:0.15,max:1.20}};
  },
  step(k,dir){
   kit.state.ref=null;
   if(k==='m1')setKitParams(hostSel,specId,kit,{m1:+(clamp(kit.P.m1+dir*1,1,60)).toFixed(2)});
   if(k==='m2')setKitParams(hostSel,specId,kit,{m2:+(clamp(kit.P.m2+dir*1,1,60)).toFixed(2)});
   if(k==='r')setKitParams(hostSel,specId,kit,{r:+(clamp(kit.P.r+dir*0.05,0.15,1.20)).toFixed(2)});
  }
 };
}
function makeLawModule(is2d){
 const hostSel=is2d?'#p-law':'#p-law3d',specId=is2d?'law':'law3d';
 const geom={cx:200,cy:160,x1:140,x2:260,r1:36,r2:36,rMinHalf:82,rMaxHalf:180,trY:216,dy:256};
 let board=null,card3d=null;
 const mod={
  init(P){return {t:0,rVis:P.r,ref:null,pulse:0}},
  onParam(id,v,S){if(S.pulse<=0.92)S.ref=null},
  act(name,S){
   if(name==='clrRef')S.ref=null;
   if(name==='refCav2x'){S.ref={r:0.30,F:F_CAV,tag:'×2',kind:'mass'};S.pulse=1}
   if(name==='refCav4th'){S.ref={r:0.30,F:F_CAV,tag:'×¼',kind:'dist'};S.pulse=1}
  },
  step(dt,P,S,snd){
   S.t+=dt;
   S.rVis+=(P.r-S.rVis)*Math.min(1,dt*14);
   if(S.pulse===1&&snd&&snd.on&&S.ref)snd.blip(S.ref.kind==='mass'?580:260,.09,.04);
   if(S.pulse>0)S.pulse=Math.max(0,S.pulse-dt*1.2);
  },
  readout(S,P,L){
   if(L!==gravLang)syncLanguage(L,specId);
   const kit=KITS[specId];
   enhanceLaw(hostSel,specId,is2d,kit,L);
   const K=lawCalc(P),A=ar(L);
   const rows=[
    roRow('gravitational force','قوة الجذب','Fg',K.fDisp,L),
    roRow('centre distance','المسافة بين المركزين','r',nf(P.r,2)+' m',L)
   ];
   if(S.ref)rows.push(roRow('force change','نسبة التغير','',S.ref.tag,L));
   else rows.push(roRow('on m₁ and m₂','على الكرتين','',A?'متساويتان ومتعاكستان':'equal & opposite',L));
   return rows;
  },
  draw2d(x,V,C,S,P,hi){
   drawLaw2DScene(x,V,C,S,P,hi,is2d,geom);
   if(is2d){
    const host=$(hostSel),kit=KITS[specId];
    if(host&&kit){
     if(!board){
      const cc=lawCardCfg(hostSel,specId,kit);
      board=createTapBoard(host,specId,{
       dragParts:['ball1','ball2'],
       parts:[
        {id:'force',tag:'rect',aria:{en:'Gravitational force Fg: tap to see what it means',ar:'قوة الجذب Fg: انقر لمعرفة معناها'}},
        {id:'dist',tag:'rect',aria:{en:'Distance between centres r: tap to change',ar:'المسافة بين المركزين r: انقر لتغييرها'}},
        {id:'ball1',tag:'circle',aria:{en:'Ball 1 mass m₁: tap to change or drag to move',ar:'الكرة 1 كتلتها m₁: انقر لتغييرها أو اسحبها'}},
        {id:'ball2',tag:'circle',aria:{en:'Ball 2 mass m₂: tap to change or drag to move',ar:'الكرة 2 كتلتها m₂: انقر لتغييرها أو اسحبها'}}
       ],
       knob:{
        id:'law-r',tapPart:'dist',axis:'x',min:0.15,max:1.20,color:'#f59e0b',
        onDrag(e,rect){
         const px=(e.clientX-rect.left)/SimKit.viewScale(e.currentTarget);
         const half=Math.abs(px-geom.cx);
         const u=clamp((half-geom.rMinHalf)/Math.max(10,geom.rMaxHalf-geom.rMinHalf),0,1);
         const nr=+(0.15+u*(1.20-0.15)).toFixed(2);
         kit.state.ref=null;
         setKitParams(hostSel,specId,kit,{r:nr});
        },
        onKey(dir,shift){
         const step=shift?0.05:0.01;
         const nr=dir==='min'?0.15:dir==='max'?1.20:+(clamp(kit.P.r+dir*step,0.15,1.20)).toFixed(2);
         kit.state.ref=null;
         setKitParams(hostSel,specId,kit,{r:nr});
        }
       },
       buildCard:cc.buildCard,refreshCard:cc.refreshCard,step:cc.step
      });
     }
     if(board){
      board.syncBox();
      const fw=Math.max(44,(geom.x2-geom.r2)-(geom.x1+geom.r1)+8);
      board.setPart('force',{x:(geom.cx-fw/2).toFixed(1),y:(geom.cy-22).toFixed(1),width:fw.toFixed(1),height:44,rx:8});
      const dw=Math.max(88,geom.x2-geom.x1+16);
      board.setPart('dist',{x:(geom.cx-dw/2).toFixed(1),y:(geom.dy-22).toFixed(1),width:dw.toFixed(1),height:44,rx:8});
      board.setPart('ball1',{cx:geom.x1.toFixed(1),cy:geom.cy.toFixed(1),r:Math.max(24,geom.r1+4).toFixed(1)});
      board.setPart('ball2',{cx:geom.x2.toFixed(1),cy:geom.cy.toFixed(1),r:Math.max(24,geom.r2+4).toFixed(1)});
      board.placeKnob(geom.x2,geom.trY+8,0,P.r,nf(P.r,2)+' m',tr(gravLang,'Distance between centres r','المسافة بين المركزين r'),C.dark?'#fbbf24':'#d97706');
      board.refreshCard();
     }
    }
   }
  },
  three:is2d?null:{
   fov:()=>44,
   build(TH,sc){
    lights(TH,sc);const g=GL;
    g.floor=new TH.Mesh(new TH.BoxGeometry(9.6,.18,4.8),new TH.MeshStandardMaterial({color:0xe2e8f0,roughness:.85}));
    g.floor.position.set(0,-1.32,0);sc.add(g.floor);
    const railM=new TH.MeshStandardMaterial({color:0x475569,metalness:.55,roughness:.36});
    g.rail=new TH.Mesh(new TH.BoxGeometry(6.4,.16,.52),railM);g.rail.position.set(0,-.98,0);sc.add(g.rail);
    const groove=new TH.Mesh(new TH.BoxGeometry(6.2,.04,.14),new TH.MeshStandardMaterial({color:0x1e293b,roughness:.6}));
    groove.position.set(0,-.89,0);sc.add(groove);
    for(let i=0;i<=12;i++){
     const tk=new TH.Mesh(new TH.BoxGeometry(.025,.03,.16),new TH.MeshStandardMaterial({color:0xe2e8f0,roughness:.6}));
     tk.position.set(-2.7+i*.45,-.89,.20);sc.add(tk);
    }
    const carM=new TH.MeshStandardMaterial({color:0x64748b,metalness:.45,roughness:.42});
    g.car1=new TH.Mesh(new TH.BoxGeometry(.52,.22,.48),carM);g.car1.userData.part='ball1';
    g.car2=new TH.Mesh(new TH.BoxGeometry(.52,.22,.48),carM);g.car2.userData.part='ball2';
    const post1=new TH.Mesh(new TH.CylinderGeometry(.055,.07,.45,14),carM);post1.position.y=.25;g.car1.add(post1);
    const post2=new TH.Mesh(new TH.CylinderGeometry(.055,.07,.45,14),carM);post2.position.y=.25;g.car2.add(post2);
    sc.add(g.car1,g.car2);
    g.b1=new TH.Mesh(new TH.SphereGeometry(1,30,22),new TH.MeshStandardMaterial({color:0x0a6a88,metalness:.55,roughness:.28}));
    g.b2=new TH.Mesh(new TH.SphereGeometry(1,30,22),new TH.MeshStandardMaterial({color:0xc27832,metalness:.55,roughness:.28}));
    g.b1.userData.part='ball1';g.b2.userData.part='ball2';
    sc.add(g.b1,g.b2);
    g.arch=new TH.Group();
    const wireM=new TH.MeshStandardMaterial({color:0x94a3b8,metalness:.6,roughness:.35});
    const topMast=new TH.Mesh(new TH.CylinderGeometry(.02,.02,1.65,10),wireM);topMast.position.set(0,.85,-.35);
    const crossArm=new TH.Mesh(new TH.BoxGeometry(2.3,.035,.035),new TH.MeshStandardMaterial({color:0xb8913a,metalness:.65,roughness:.3}));
    crossArm.position.set(0,.12,-.35);
    g.arch.add(topMast,crossArm);sc.add(g.arch);
    g.a1=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),.6,0xd9534f,.20,.14);g.a1.userData.part='force';g.a1.line.raycast=()=>{};
    g.a2=new TH.ArrowHelper(new TH.Vector3(-1,0,0),new TH.Vector3(),.6,0xd9534f,.20,.14);g.a2.userData.part='force';g.a2.line.raycast=()=>{};
    sc.add(g.a1,g.a2);
    const hitM=mkHitMat(TH);
    g.fHit1=new TH.Mesh(new TH.CylinderGeometry(.11,.11,1,10),hitM);g.fHit1.rotation.z=Math.PI/2;g.fHit1.userData.part='force';
    g.fHit2=new TH.Mesh(new TH.CylinderGeometry(.11,.11,1,10),hitM);g.fHit2.rotation.z=Math.PI/2;g.fHit2.userData.part='force';
    g.distHit=new TH.Mesh(new TH.CylinderGeometry(.10,.10,1,10),hitM);g.distHit.rotation.z=Math.PI/2;g.distHit.userData.part='dist';
    sc.add(g.fHit1,g.fHit2,g.distHit);
    g.rLine=polyLine(TH,0x0a6a88,2,.9);g.rLine.userData.part='dist';sc.add(g.rLine);
    g.l1=label3(TH,'m₁','#0a6a88',.28);
    g.l2=label3(TH,'m₂','#b45309',.28);
    g.lF=label3(TH,'Fg','#d9534f',.30);
    g.lR=label3(TH,'r = 0.30 m','#0a6a88',.26);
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
    const halfGap=Math.max(.18,sep/2-Math.max(rad1,rad2)-.04);
    const aLen=lawArrowUnits(K.F,halfGap);
    const fHex=dark?0xff7b73:0xd9534f;
    g.a1.setColor(new TH.Color(fHex));g.a2.setColor(new TH.Color(fHex));
    setArrow(TH,g.a1,x1+rad1+.02,yB,0,1,0,aLen,0);
    setArrow(TH,g.a2,x2-rad2-.02,yB,0,-1,0,aLen,0);
    const fHitLen=Math.max(.14,aLen-.04);
    g.fHit1.position.set(x1+rad1+.05+fHitLen/2,yB,0);g.fHit1.scale.set(1,fHitLen,1);
    g.fHit2.position.set(x2-rad2-.05-fHitLen/2,yB,0);g.fHit2.scale.set(1,fHitLen,1);
    setLine(g.rLine,[[x1,-.62,.34],[x2,-.62,.34]]);
    g.distHit.position.set(0,-.62,.34);g.distHit.scale.set(1,Math.max(.5,sep),1);
    relabel(g.l1,`m₁ = ${nf(P.m1,2)} kg`,dark?'#56c3df':'#0a6a88',bg);g.l1.position.set(x1,yB+rad1+.34,0);
    relabel(g.l2,`m₂ = ${nf(P.m2,2)} kg`,dark?'#fbbf24':'#9a581c',bg);g.l2.position.set(x2,yB+rad2+.34,0);
    relabel(g.lF,'Fg = '+K.fDisp+(S.ref?' ('+S.ref.tag+')':''),dark?'#ff8a80':'#c0392b',bg);g.lF.position.set(0,yB+Math.max(rad1,rad2)+.72,0);
    relabel(g.lR,'r = '+nf(P.r,2)+' m',dark?'#56c3df':'#0a6a88',bg);g.lR.position.set(0,-.62,.52);
    if(card3d)card3d.refreshCard();
   },
   tap(id,S,P,info){
    const host=$(hostSel),kit=KITS[specId];if(!host||!kit)return;
    if(!card3d)card3d=create3DCard(host,specId,lawCardCfg(hostSel,specId,kit));
    if(!id){card3d.closeCard();return}
    card3d.openCard(id,info.x,info.y);
   },
   observer(){return {pos:[0,1.15,5.5],look:[0,-.12,0]}},
   zoom(){return {pos:[0,.55,3.5],look:[0,-.1,0]}},
   ride(S){const sep=1.28+S.rVis*3.45;return {pos:[-sep/2+.22,.28,.35],look:[sep/2,-.12,0]}}
  }
 };
 return mod;
}
const LAW_PARAMS=[
 {id:'m1',hero:true,label:{en:'Mass m₁',ar:'الكتلة '+LRI('m₁')},min:1.00,max:60.00,step:.01,value:7.26,fmt:v=>(+v).toFixed(2)+' kg'},
 {id:'m2',label:{en:'Mass m₂',ar:'الكتلة '+LRI('m₂')},min:1.00,max:60.00,step:.01,value:7.26,fmt:v=>(+v).toFixed(2)+' kg'},
 {id:'r',label:{en:'Distance r',ar:'المسافة '+LRI('r')},min:0.15,max:1.20,step:.01,value:0.30,fmt:v=>(+v).toFixed(2)+' m'}
];
const LAW_ELEMENTS=[
 {id:'force',label:{en:'Equal & opposite Fg',ar:'قوتان متساويتان ومتعاكستان'},note:{en:'Even when m₁ and m₂ are very different, m₁ pulls on m₂ just as hard as m₂ pulls on m₁: |F₁ on ₂| = |F₂ on ₁| = Gm₁m₂/r².',ar:isoAr('حتى لو اختلفت الكتلتان كثيرًا، تجذب m₁ الكتلة m₂ بنفس مقدار القوة التي تجذب بها m₂ الكتلة m₁ وفي الاتجاه المعاكس.','ar')}},
 {id:'graph',label:{en:'Inverse-square law (1/r²)',ar:'قانون التربيع العكسي '+LRI('(1/r²)')},note:{en:'Because r is squared in the denominator, doubling r cuts Fg to ¼, and halving r multiplies Fg by 4.',ar:isoAr('لأن المسافة r مربّعة في المقام، فإن مضاعفة المسافة تقلّل القوة إلى الربع (¼)، وتنصيف المسافة يضاعف القوة 4 مرات.','ar')}},
 {id:'earth',label:{en:'Cavendish: weighing Earth',ar:'كافندش: وزن الأرض'},note:{en:'Henry Cavendish measured the tiny force between lead spheres on a torsion balance to find G = 6.67 × 10⁻¹¹ N·m²/kg², allowing scientists to calculate Earth’s mass mE = gRₑ²/G.',ar:isoAr('قاس هنري كافندش قوة التجاذب الضئيلة بين كرات الرصاص بميزان الليّ لإيجاد G = 6.67 × 10⁻¹¹ N·m²/kg²، ومنها حُسبت كتلة الأرض mE = gRₑ²/G.','ar')}}
];
const LAW_BEATS=[
 {label:{en:'Cavendish: two 7.26 kg balls at 0.30 m',ar:isoAr('تجربة كافندش: كرتان 7.26 kg على بُعد 0.30 m','ar')},cam:'observer',reset:true,set:{m1:7.26,m2:7.26,r:0.30},act:'clrRef',play:true,focus:'force',
  caption:{en:'Any two masses attract with Fg = Gm₁m₂/r², where G = 6.67 × 10⁻¹¹ N·m²/kg². On a Cavendish balance, two 7.26 kg spheres 0.30 m apart attract with 3.9 × 10⁻⁸ N — equal and opposite on both balls!',ar:isoAr('كل كتلتين تتجاذبان بالقوة Fg = Gm₁m₂/r² حيث G = 6.67 × 10⁻¹¹ N·m²/kg². في ميزان كافندش تتجاذب كرتان كتلة كل منهما 7.26 kg تفصلهما 0.30 m بقوة 3.9 × 10⁻⁸ N متساوية ومتعاكسة!','ar')}},
 {label:{en:'Double one mass → force doubles (×2)',ar:isoAr('مضاعفة إحدى الكتلتين ← تتضاعف القوة (×2)','ar')},cam:'observer',reset:false,set:{m1:14.52,m2:7.26,r:0.30},act:'refCav2x',play:true,focus:'force',
  caption:{en:'Double m₁ from 7.26 kg to 14.52 kg while keeping r = 0.30 m: Fg doubles (×2) to 7.81 × 10⁻⁸ N. Both force arrows double together — the heavier and lighter ball still pull each other equally!',ar:isoAr('ضاعِف m₁ من 7.26 kg إلى 14.52 kg مع بقاء r = 0.30 m: تتضاعف Fg مرتين (×2) إلى 7.81 × 10⁻⁸ N، ويبقى السهمان متساويين في الطول!','ar')}},
 {label:{en:'Double the distance → quarter force (×¼)',ar:isoAr('مضاعفة المسافة ← ربع القوة (×¼)','ar')},cam:'observer',reset:false,set:{m1:7.26,m2:7.26,r:0.60},act:'refCav4th',play:true,focus:'graph',
  caption:{en:'Move the two 7.26 kg balls from 0.30 m to 0.60 m apart (2× the distance). Because r is squared in Fg = Gm₁m₂/r², the force drops to one quarter (×¼, about 9.77 × 10⁻⁹ N)!',ar:isoAr('أبعِد الكرتين (7.26 kg) من 0.30 m إلى 0.60 m (ضعف المسافة). لأن r مربّعة في المقام، تهبط القوة إلى الربع (×¼) أي نحو 9.77 × 10⁻⁹ N!','ar')}},
 {label:{en:'Knowing G lets us "weigh the Earth"',ar:isoAr('معرفة G تتيح لنا «وزن الأرض»','ar')},cam:'zoom',reset:false,set:{m1:7.26,m2:7.26,r:0.30},act:'clrRef',play:true,focus:'earth',
  caption:{en:'Before Cavendish measured G, nobody knew Earth’s mass in kilograms. Setting an object’s weight mg equal to GmEm/Rₑ² gives Earth’s mass: mE = gRₑ²/G ≈ 5.97 × 10²⁴ kg!',ar:isoAr('قبل قياس كافندش لثابت الجذب G لم تكن كتلة الأرض معروفة. وبمساواة الوزن mg بقوة الجذب GmEm/Rₑ² نجد كتلة الأرض: mE = gRₑ²/G ≈ 5.97 × 10²⁴ kg!','ar')}}
];
const LAW3D_SPEC={id:'law3d',lang:'en',cam:'observer',title:SCREEN_TITLES.law3d,ui:{en:{ride:'From ball m₁'},ar:{ride:'من الكرة m₁'}},
 alt:{en:'3D Cavendish balance: two spheres m₁ and m₂ on a track with equal and opposite gravitational force arrows Fg.',ar:'ميزان كافندش ثلاثي الأبعاد: كرتان m₁ و m₂ على مسار تتجاذبان بقوتين متساويتين ومتعاكستين Fg.'},
 params:LAW_PARAMS,elements:LAW_ELEMENTS,beats:LAW_BEATS,module:makeLawModule(false)};
const LAW2D_SPEC={id:'law',lang:'en',no3d:true,title:SCREEN_TITLES.law,
 alt:{en:'Flat 2D view of two attracting spheres with a draggable distance handle and the Fg-versus-r inverse-square graph.',ar:'عرض ثنائي الأبعاد للكرتين مع مقبض قابل للسحب لتغيير المسافة ومنحنى Fg مقابل r.'},
 params:LAW_PARAMS,elements:[],beats:[],module:makeLawModule(true)};

/* =========================================================
   TOPIC 2: NEWTON'S CANNON (#cannon3d & #cannon)
   ========================================================= */
function canFire(S,vKm,keepTrails){
 if(!keepTrails)S.trails=[];
 if(keepTrails&&S.cur&&S.cur.pts.length>3){
  S.trails.push({pts:S.cur.pts.slice(),v:S.cur.v0,col:S.cur.col,status:S.cur.status,landPt:S.cur.landPt});
  if(S.trails.length>5)S.trails.shift();
 }
 const col=TRAIL_COLS[(S.trails.length)%TRAIL_COLS.length];
 S.cur={x:0,y:R_MTN,vx:vKm*1e3,vy:0,v0:vKm,col,pts:[[0,R_MTN]],angSum:0,prevAng:Math.PI/2,status:'flying',landPt:null,sndFire:true};
}
function canStep(dt,P,S,snd){
 S.t+=dt;
 const c=S.cur;if(!c)return;
 if(c.sndFire){c.sndFire=false;if(snd&&snd.on)snd.blip(210,.08,.04)}
 if(c.status==='landed'||c.status==='escaped')return;
 const simDt=Math.min(.04,dt)*980,sub=24,h=simDt/sub;
 for(let i=0;i<sub;i++){
  const r2=c.x*c.x+c.y*c.y,r=Math.sqrt(r2),invR3=-GM/(r2*r);
  const ax=c.x*invR3,ay=c.y*invR3;
  const nx=c.x+c.vx*h+.5*ax*h*h,ny=c.y+c.vy*h+.5*ay*h*h;
  const nr2=nx*nx+ny*ny,nr=Math.sqrt(nr2);
  if(nr<=RE){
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
}
function canAct(S,name){
 if(name==='beat1'){S.trails=[];canFire(S,3.00,false)}
 if(name==='beat2'){
  S.trails=[];canFire(S,3.00,false);
  for(let i=0;i<140;i++)canStep(.025,{v0:3.00},S);
  canFire(S,5.80,true);
 }
 if(name==='beat3'){
  S.trails=[];
  [3.00,5.80].forEach((vv,k)=>{canFire(S,vv,k>0);for(let i=0;i<180;i++)canStep(.025,{v0:vv},S)});
  canFire(S,+V_CIRC_MTN.toFixed(2),true);
 }
 if(name==='beat4'){
  S.trails=[];
  [3.00,5.80,+V_CIRC_MTN.toFixed(2)].forEach((vv,k)=>{canFire(S,vv,k>0);for(let i=0;i<220;i++)canStep(.025,{v0:vv},S)});
  canFire(S,8.36,true);
 }
}
const CAN_KEY=[
 ['v₀','launch speed','سرعة الإطلاق'],
 ['v','ball speed','سرعة الكرة'],
 ['Fg','gravitational force','قوة الجذب'],
 ['r','distance from Earth’s centre','البُعد عن مركز الأرض'],
 ['mE','mass of the Earth','كتلة الأرض']
];
function canNote(S,P,L,is2d){
 const A=ar(L),c=S.cur;
 if(c&&c.status==='circular')return isoAr(A?'ينحني سطح الأرض بنفس معدل سقوط الكرة تمامًا: مدار دائري مغلق!':'Earth curves away as fast as the ball falls — a closed circular orbit!',L);
 if(c&&c.status==='ellipse')return isoAr(A?'أسرع من المدار الدائري: تبتعد الكرة ثم تعود في مدار إهليلجي مغلق.':'Faster than circular speed: the ball loops around Earth in an ellipse.',L);
 if(c&&c.status==='landed')return isoAr(is2d?(A?'سقطت الكرة على الأرض. اسحب مقبض السرعة لليمين أو ارفع v₀ لتصل أبعد.':'The ball landed on Earth. Drag the launch handle right or raise v₀ to shoot farther.'):(A?'سقطت الكرة على الأرض. ارفع سرعة الإطلاق v₀ واضغط أطلق لتصل أبعد.':'The ball landed on Earth. Raise launch speed v₀ and press Fire to shoot farther.'),L);
 return isoAr(A?'تسقط الكرة نحو مركز الأرض بينما ينحني سطح الأرض تحتها.':'The ball falls toward Earth’s centre while Earth curves underneath.',L);
}
function canWorkHTML(S,P,L){
 const A=ar(L);
 const l1=`v_orbit = √(G mE ÷ r₀) = √((6.67 × 10⁻¹¹)(5.97 × 10²⁴) ÷ 7.00 × 10⁶)`;
 const l2=`v_orbit = ${sciS(V_CIRC_MTN*1e3,2)} m/s (${nf(V_CIRC_MTN,2)} km/s)`;
 const l3=`v₀ = ${sciS(P.v0*1e3,2)} m/s (${nf(P.v0,2)} km/s)`;
 const n=A?'كلما زادت سرعة الإطلاق قطعت الكرة مسافة أبعد حتى تدور حول الأرض في سقوط حر مستمر.':'Higher launch speed carries the ball farther until it falls all the way around Earth.';
 return `<p class="gw-line" dir="ltr">${l1}</p><p class="gw-line" dir="ltr"><strong>${l2}</strong></p><p class="gw-line" dir="ltr">${l3}</p><p class="gw-note">${n}</p>`;
}
function enhanceCan(hostSel,specId,is2d,kit,L){
 const host=$(hostSel);if(!host||!kit)return;
 const A=ar(L),P=kit.P,S=kit.state;
 const below=ensureBelow(host,L);
 if(below){
  below.note.textContent=canNote(S,P,L,is2d);
  below.key.innerHTML=keyHTML(CAN_KEY,L);
 }
 ensureCalmPanel(host,specId,L,{
  tip:is2d?{
   en:'Tap the cannon, Earth or a shot path to change speed or see what it means.',
   ar:'انقر المدفع أو الأرض أو مسار القذيفة لتغيير السرعة أو لمعرفة معناه.'
  }:{
   en:'Tap the cannon, Earth or a shot path in the 3D view to change speed.',
   ar:'انقر المدفع أو الأرض أو مسار القذيفة في العرض ثلاثي الأبعاد لتغيير السرعة.'
  },
  hideSliders:['v0'],
  buildPrimary(gCtl){
   const row=document.createElement('div');row.className='grav-fire-row';
   const bFire=document.createElement('button');bFire.type='button';bFire.className='btn primary';bFire.dataset.act='fire';
   bFire.onclick=()=>{canFire(kit.state,kit.P.v0,true);kit.play(true)};
   row.appendChild(bFire);
   gCtl.appendChild(row);
  },
  buildMore(body){
   const row=document.createElement('div');row.className='grav-actions';
   const bOrb=document.createElement('button');bOrb.type='button';bOrb.className='btn';bOrb.dataset.act='orb';
   const bClr=document.createElement('button');bClr.type='button';bClr.className='btn';bClr.dataset.act='clr';
   bOrb.onclick=()=>{
    const vc=+V_CIRC_MTN.toFixed(2);
    kit.state.__noAutoFire=true;
    setKitParams(hostSel,specId,kit,{v0:vc});
    kit.state.__noAutoFire=false;
    canFire(kit.state,vc,true);kit.play(true);
   };
   bClr.onclick=()=>{canFire(kit.state,kit.P.v0,false);kit.play(true)};
   row.append(bOrb,bClr);
   const logTitle=document.createElement('p');logTitle.className='grav-subhead grav-log-title';
   const log=document.createElement('ul');log.className='grav-trails-log';
   body.append(row,logTitle,log);
  },
  update({gCtl,more,workEl}){
   const bFire=gCtl.querySelector('[data-act="fire"]');
   if(bFire)bFire.textContent=A?'أطلق':'Fire';
   const bOrb=more.querySelector('[data-act="orb"]'),bClr=more.querySelector('[data-act="clr"]');
   if(bOrb)bOrb.textContent=A?'السرعة المدارية ('+LRI('7.54 km/s')+')':'Orbital speed (7.54 km/s)';
   if(bClr)bClr.textContent=A?'مسح المسارات':'Clear trails';
   const lt=more.querySelector('.grav-log-title'),log=more.querySelector('.grav-trails-log');
   if(lt)lt.textContent=A?'سجل الطلقات المحفوظة':'Saved shot trails';
   if(log){
    const all=[...S.trails,...(S.cur?[S.cur]:[])].slice(-5);
    const html=all.map((tObj,i)=>{
     const st=tObj.status==='landed'?(A?'سقطت':'Landed'):tObj.status==='circular'?(A?'مدار دائري':'Circular orbit'):tObj.status==='ellipse'?(A?'مدار إهليلجي':'Elliptical orbit'):(A?'في الجو':'In flight');
     return `<li><i style="background:${tObj.col}"></i><span>#${i+1} ${nf(tObj.v||tObj.v0,2)} km/s · ${st}</span></li>`;
    }).join('');
    if(log.__h!==html){log.innerHTML=html;log.__h=html}
   }
   workEl.innerHTML=canWorkHTML(S,P,L);
  }
 });
}
function drawCan2DScene(x,V,C,S,P,hi,is2d,geomOut){
 drawStars2D(x,V,C.dark);
 const isPhone=V.w<560;
 const maxRe=Math.max(P.v0,S.cur?S.cur.v0:3)>7.9?2.05:1.68;
 /* Earth diameter >= 40% of board height on both laptop and phone */
 const RePx=Math.min(V.w*.25,V.h*(maxRe>1.9?.21:.228));
 const pxPerM=RePx/RE;
 const cx=V.w*.50,cy=V.h*(maxRe>1.9?.46:.54);
 const toX=mx=>cx+mx*pxPerM,toY=my=>cy-my*pxPerM;
 drawEarth2D(x,cx,cy,RePx,0,false,C.dark);
 const mTopY=toY(R_MTN),mBaseY=toY(RE*.94),mHalfW=Math.max(15,RePx*.24);
 x.save();
 /* Mountain & snow cap */
 x.fillStyle='#57534e';
 x.beginPath();x.moveTo(cx-mHalfW,mBaseY);x.lineTo(cx,mTopY+2);x.lineTo(cx+mHalfW,mBaseY);x.closePath();x.fill();
 x.fillStyle='#f8fafc';
 x.beginPath();x.moveTo(cx-mHalfW*.38,mTopY+(mBaseY-mTopY)*.38);x.lineTo(cx,mTopY+2);x.lineTo(cx+mHalfW*.38,mTopY+(mBaseY-mTopY)*.38);x.closePath();x.fill();
 /* Cannon barrel */
 x.fillStyle=hi==='cannon'?(C.accent||'#0A6A88'):(C.dark?'#e2e8f0':'#1e293b');
 x.fillRect(cx-3,mTopY-5,isPhone?18:22,8);
 x.fillStyle='#b45309';x.beginPath();x.arc(cx,mTopY+2,isPhone?5:6,0,TAU);x.fill();

 /* Launch-speed drag vector on 2D screen */
 const vMinX=cx+(isPhone?26:34),vMaxX=Math.min(V.w-26,cx+Math.max(96,RePx*1.35));
 const vFrac=(P.v0-1.50)/(8.80-1.50);
 const vTipX=vMinX+vFrac*(vMaxX-vMinX),vY=mTopY-1;
 if(geomOut){
  geomOut.cx=cx;geomOut.cy=cy;geomOut.RePx=RePx;geomOut.mTopY=mTopY;
  geomOut.vMinX=vMinX;geomOut.vMaxX=vMaxX;geomOut.vTipX=vTipX;geomOut.vY=vY;
  geomOut.pathD='';geomOut.bx=cx;geomOut.by=mTopY;
  geomOut.earthDiaPx=Math.round(RePx*2);geomOut.boardW=Math.round(V.w);geomOut.boardH=Math.round(V.h);
  if(is2d)GRAV_GEOM.cannon={earthDiaPx:geomOut.earthDiaPx,boardW:geomOut.boardW,boardH:geomOut.boardH};
 }
 if(is2d){
  x.strokeStyle=alpha2(C.ok||'#1E8A55',.8);x.lineWidth=3;x.setLineDash([5,3]);
  x.beginPath();x.moveTo(cx+18,vY);x.lineTo(vTipX,vY);x.stroke();x.setLineDash([]);
  x.fillStyle=C.ok||'#1E8A55';x.font=isPhone?'700 14px "IBM Plex Mono",monospace':'700 15px "IBM Plex Mono",monospace';x.textAlign='center';
  const vTxt='v₀ = '+nf(P.v0,2)+' km/s',vTw=x.measureText(vTxt).width/2;
  const lblX=Math.max(vTw+8,Math.min(V.w-vTw-8,(cx+18+vTipX)/2));
  x.fillText(vTxt,lblX,Math.max(18,vY-18));
 }

 /* Saved shot trails */
 S.trails.forEach(trObj=>{
  x.strokeStyle=alpha2(trObj.col,.75);x.lineWidth=2.4;x.setLineDash([5,3]);
  x.beginPath();trObj.pts.forEach((p,i)=>{const xx=toX(p[0]),yy=toY(p[1]);i===0?x.moveTo(xx,yy):x.lineTo(xx,yy)});x.stroke();x.setLineDash([]);
  if(trObj.landPt){x.fillStyle=trObj.col;x.beginPath();x.arc(toX(trObj.landPt[0]),toY(trObj.landPt[1]),4.5,0,TAU);x.fill()}
 });

 /* Current shot trail + ball + Fg & v arrows */
 const c=S.cur;
 if(c){
  x.strokeStyle=c.col;x.lineWidth=3.2;
  x.beginPath();c.pts.forEach((p,i)=>{const xx=toX(p[0]),yy=toY(p[1]);i===0?x.moveTo(xx,yy):x.lineTo(xx,yy)});x.stroke();
  const bx=toX(c.x),by=toY(c.y);
  if(geomOut){
   geomOut.bx=bx;geomOut.by=by;
   const allSrc=[...S.trails.map(t=>t.pts),c.pts].filter(pts=>pts&&pts.length>1);
   let d='';
   allSrc.forEach(src=>{
    const stride=Math.max(1,Math.floor(src.length/44));
    for(let i=0;i<src.length;i+=stride){
     const xx=toX(src[i][0]).toFixed(1),yy=toY(src[i][1]).toFixed(1);
     d+=(i===0?'M':'L')+xx+' '+yy+' ';
    }
    const lp=src[src.length-1];d+='L'+toX(lp[0]).toFixed(1)+' '+toY(lp[1]).toFixed(1)+' ';
   });
   geomOut.pathD=d;
  }
  if(c.status!=='landed'){
   const r=Math.hypot(c.x,c.y)||1;
   arrow(x,bx,by,bx-(c.x/r)*30,by+(c.y/r)*30,C.hot||'#D9534F',2.6);
   const vm=Math.hypot(c.vx,c.vy)||1,vPx=Math.min(42,16+(vm/1e3)*2.8);
   arrow(x,bx,by,bx+(c.vx/vm)*vPx,by-(c.vy/vm)*vPx,C.ok||'#1E8A55',2.6);
  }
  x.fillStyle=c.col;x.strokeStyle='#fff';x.lineWidth=2;
  x.beginPath();x.arc(bx,by,isPhone?6.5:7.5,0,TAU);x.fill();x.stroke();
 }
 x.restore();
}

const GC={};
function canCardCfg(hostSel,specId,kit){
 return {
  buildCard(part,L,stepper){
   const A=ar(L);
   if(part==='cannon')return {title:A?'مدفع نيوتن':'Newton’s cannon',body:stepper('v0',A?'سرعة الإطلاق':'launch speed','v₀')};
   if(part==='earth')return {title:A?'الأرض':'Earth',body:'<p class="grav-card-num" dir="ltr" data-out="earth"></p>'};
   return {title:A?'مسار القذيفة':'Shot path',body:'<p class="grav-card-kind" data-out="kind"></p><p class="grav-card-num" dir="ltr" data-out="path"></p>'};
  },
  refreshCard(part,L,set){
   const A=ar(L),c=kit.state.cur;
   set('means',{
    cannon:A?'يطلق القذيفة أفقيًا من قمة جبل شاهق فوق الغلاف الجوي.':'Fires horizontally from a high mountain above the air.',
    earth:A?'تجذب الأرض كل قذيفة نحو مركزها.':'Earth’s gravity pulls every cannonball toward its centre.',
    path:A?'يعتمد نوع المسار على سرعة الإطلاق v₀ مقارنة بالسرعة المدارية 7.54 × 10³ m/s.':'The path depends on launch speed v₀ compared with orbital speed 7.54 × 10³ m/s.'
   }[part]);
   set('v0',nf(kit.P.v0,2)+' km/s');
   set('earth','mE = 5.97 × 10²⁴ kg\nrE = 6.38 × 10⁶ m');
   const kindTxt=!c?'–':c.status==='landed'?(A?'تسقط وتعود إلى الأرض (سرعة أقل من المدارية).':'Falls back to Earth (below orbital speed).')
    :c.status==='circular'?(A?'مدار دائري مغلق حول الأرض!':'Circular orbit around Earth!')
    :c.status==='ellipse'?(A?'مدار إهليلجي مغلق حول الأرض!':'Elliptical orbit around Earth!')
    :c.status==='escaped'?(A?'تفلت بعيدًا في الفضاء!':'Escapes into space!')
    :(kit.P.v0<V_CIRC_MTN-.15?(A?'قوس سقوط: ستعود الكرة إلى الأرض.':'Sub-orbital arc: falls back to Earth.'):Math.abs(kit.P.v0-V_CIRC_MTN)<=.15?(A?'مدار دائري: تسقط حول الأرض باستمرار.':'Circular orbit: falling around Earth.'):(A?'مدار إهليلجي: تبتعد ثم تعود حول الأرض.':'Elliptical orbit around Earth.'));
   set('kind',kindTxt);
   set('path',`v₀ = ${sciS(kit.P.v0*1e3,2)} m/s\nv_orbit = ${sciS(V_CIRC_MTN*1e3,2)} m/s`);
   return {v0:{now:kit.P.v0,min:1.50,max:8.80}};
  },
  step(k,dir){
   if(k==='v0'){
    const nv=+(clamp(kit.P.v0+dir*0.50,1.50,8.80)).toFixed(2);
    kit.state.__noAutoFire=false;
    setKitParams(hostSel,specId,kit,{v0:nv});
    kit.play(true);
   }
  }
 };
}
function makeCanModule(is2d){
 const hostSel=is2d?'#p-cannon':'#p-cannon3d',specId=is2d?'cannon':'cannon3d';
 const geom={cx:200,cy:200,RePx:100,mTopY:80,vMinX:220,vMaxX:340,vTipX:250,vY:80,pathD:'',bx:200,by:80};
 let board=null,card3d=null;
 return {
  init(P){const S={t:0,trails:[],cur:null,__noAutoFire:false};canFire(S,P.v0,false);return S},
  onParam(id,v,S,P){if(id==='v0'&&!S.__noAutoFire)canFire(S,P.v0,true)},
  act(name,S){canAct(S,name)},
  step(dt,P,S,snd){canStep(dt,P,S,snd)},
  readout(S,P,L){
   if(L!==gravLang)syncLanguage(L,specId);
   const kit=KITS[specId];
   enhanceCan(hostSel,specId,is2d,kit,L);
   const A=ar(L),c=S.cur;
   const stTxt=!c?'–':c.status==='landed'?(A?'سقطت على الأرض':'landed on Earth'):c.status==='circular'?(A?'مدار دائري':'circular orbit'):c.status==='ellipse'?(A?'مدار إهليلجي':'elliptical orbit'):c.status==='escaped'?(A?'أفلتت بعيدًا':'escaped'):(A?'تسقط حول الأرض…':'falling around Earth…');
   return [
    roRow('launch speed','سرعة الإطلاق','v₀',sciS(P.v0*1e3,2)+' m/s',L),
    roRow('orbital speed','السرعة المدارية','v',sciS(V_CIRC_MTN*1e3,2)+' m/s',L),
    roRow('shot result','النتيجة','',stTxt,L)
   ];
  },
  draw2d(x,V,C,S,P,hi){
   drawCan2DScene(x,V,C,S,P,hi,is2d,geom);
   if(is2d){
    const host=$(hostSel),kit=KITS[specId];
    if(host&&kit){
     if(!board){
      const cc=canCardCfg(hostSel,specId,kit);
      board=createTapBoard(host,specId,{
       parts:[
        {id:'earth',tag:'circle',aria:{en:'Earth: tap to see mass and radius',ar:'الأرض: انقر لمعرفة كتلتها ونصف قطرها'}},
        {id:'path',tag:'path',stroke:true,aria:{en:'Shot path: tap to see what kind of path it is',ar:'مسار القذيفة: انقر لمعرفة نوع المسار'}},
        {id:'cannon',tag:'rect',aria:{en:'Cannon: tap to change launch speed',ar:'المدفع: انقر لتغيير سرعة الإطلاق'}}
       ],
       knob:{
        id:'can-v0',tapPart:'cannon',axis:'x',min:1.50,max:8.80,color:'#1E8A55',
        onStart(){kit.state.__noAutoFire=true},
        onDrag(e,rect){
         const px=(e.clientX-rect.left)/SimKit.viewScale(e.currentTarget);
         const frac=clamp((px-geom.vMinX)/Math.max(10,geom.vMaxX-geom.vMinX),0,1);
         const nv=+(1.50+frac*(8.80-1.50)).toFixed(2);
         kit.state.__noAutoFire=true;
         setKitParams(hostSel,specId,kit,{v0:nv});
        },
        onEnd(){
         kit.state.__noAutoFire=false;
         canFire(kit.state,kit.P.v0,true);kit.play(true);
        },
        onKey(dir,shift){
         const step=shift?0.50:0.10;
         const nv=dir==='min'?1.50:dir==='max'?8.80:+(clamp(kit.P.v0+dir*step,1.50,8.80)).toFixed(2);
         kit.state.__noAutoFire=false;
         setKitParams(hostSel,specId,kit,{v0:nv});
         kit.play(true);
        }
       },
       buildCard:cc.buildCard,refreshCard:cc.refreshCard,step:cc.step
      });
     }
     if(board){
      board.syncBox();
      board.setPart('earth',{cx:geom.cx.toFixed(1),cy:geom.cy.toFixed(1),r:Math.max(24,geom.RePx).toFixed(1)});
      board.setPart('path',{d:geom.pathD||`M${geom.cx.toFixed(1)} ${geom.mTopY.toFixed(1)} L${(geom.cx+24).toFixed(1)} ${geom.mTopY.toFixed(1)}`,fill:'none',stroke:'transparent','stroke-width':24,'stroke-linecap':'round','stroke-linejoin':'round'});
      board.setPart('cannon',{x:(geom.cx-24).toFixed(1),y:(geom.mTopY-22).toFixed(1),width:48,height:44,rx:8});
      board.placeKnob(geom.vTipX,geom.vY,0,P.v0,nf(P.v0,2)+' km/s',tr(gravLang,'Launch speed v₀','سرعة الإطلاق v₀'),C.ok||'#1E8A55');
      board.refreshCard();
     }
    }
   }
  },
  three:is2d?null:{
   fov:()=>45,
   build(TH,sc){
    lights(TH,sc);const g=GC;
    const R=1.55;g.R=R;g.scale=R/RE;
    g.stars=makeStars3D(TH,180,32);sc.add(g.stars);
    g.earth=makeEarth3D(TH,R);g.earth.userData.part='earth';sc.add(g.earth);
    const peakY=R_MTN*g.scale,mH=peakY-R*.84;
    g.mtn=new TH.Group();g.mtn.userData.part='cannon';
    const rock=new TH.Mesh(new TH.ConeGeometry(.38,mH,22),new TH.MeshStandardMaterial({color:0x6b635b,roughness:.85}));
    rock.position.y=R*.84+mH*.5;
    const snow=new TH.Mesh(new TH.ConeGeometry(.145,mH*.38,20),new TH.MeshStandardMaterial({color:0xf8fafc,roughness:.6}));
    snow.position.y=peakY-mH*.19+.004;
    const wheelM=new TH.MeshStandardMaterial({color:0x92400e,roughness:.65});
    [-.055,.055].forEach(dz=>{
     const w=new TH.Mesh(new TH.CylinderGeometry(.055,.055,.024,14),wheelM);
     w.rotation.x=Math.PI/2;w.position.set(-.01,peakY+.025,dz);g.mtn.add(w);
    });
    const barrel=new TH.Mesh(new TH.CylinderGeometry(.040,.056,.27,16),new TH.MeshStandardMaterial({color:0x1e293b,metalness:.75,roughness:.28}));
    barrel.rotation.z=-Math.PI/2;barrel.position.set(.085,peakY+.055,0);
    const hitM=mkHitMat(TH);
    const canHit=new TH.Mesh(new TH.SphereGeometry(.18,12,10),hitM);canHit.position.set(.04,peakY+.04,0);
    g.mtn.add(rock,snow,barrel,canHit);sc.add(g.mtn);
    g.saved=TRAIL_COLS.map(col=>{
     const ln=polyLine(TH,new TH.Color(col).getHex(),325,.75);ln.userData.part='path';
     const dot=new TH.Mesh(new TH.SphereGeometry(.042,12,10),new TH.MeshBasicMaterial({color:col}));dot.userData.part='path';
     dot.visible=false;sc.add(ln,dot);return {ln,dot};
    });
    g.curLine=polyLine(TH,0xd97706,325,1);g.curLine.userData.part='path';sc.add(g.curLine);
    g.ball=new TH.Mesh(new TH.SphereGeometry(.066,18,14),new TH.MeshStandardMaterial({color:0xf59e0b,emissive:0x451a03,metalness:.4,roughness:.3}));
    g.ball.userData.part='path';sc.add(g.ball);
    g.pathHits=[];
    const phGeo=new TH.SphereGeometry(.13,8,8);
    for(let i=0;i<24;i++){
     const m=new TH.Mesh(phGeo,hitM);m.visible=false;m.userData.part='path';sc.add(m);g.pathHits.push(m);
    }
    g.aG=new TH.ArrowHelper(new TH.Vector3(0,-1,0),new TH.Vector3(),.4,0xd9534f,.14,.10);
    g.aV=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),.5,0x1e8a55,.14,.10);
    sc.add(g.aG,g.aV);
    g.lCan=label3(TH,'v₀','#1e293b',.22);sc.add(g.lCan);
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
     g.curLine.material.color.set(c.col);g.ball.material.color.set(c.col);
     setLine(g.curLine,c.pts.map(p=>[p[0]*scK,p[1]*scK,.02]));
     const bx=c.x*scK,by=c.y*scK;
     g.ball.position.set(bx,by,.02);g.ball.visible=true;
     /* Update invisible hit spheres along the current path outside the cannon barrel */
     const pts=c.pts,nP=pts.length;
     const iStart=Math.min(nP-1,Math.max(2,Math.floor(nP*.25)));
     for(let i=0;i<g.pathHits.length;i++){
      const m=g.pathHits[i];
      if(nP>3&&iStart<nP){
       const idx=Math.min(nP-1,iStart+Math.floor((i/Math.max(1,g.pathHits.length-1))*(nP-1-iStart)));
       m.visible=true;m.position.set(pts[idx][0]*scK,pts[idx][1]*scK,.02);
      }else m.visible=false;
     }
     if(c.status!=='landed'){
      const r=Math.hypot(c.x,c.y)||1;
      setArrow(TH,g.aG,bx,by,.02,-c.x/r,-c.y/r,.42,0);
      const vm=Math.hypot(c.vx,c.vy)||1;
      setArrow(TH,g.aV,bx,by,.02,c.vx/vm,c.vy/vm,Math.min(.72,.22+(vm/1e3)*.055),0);
     }else{g.aG.visible=g.aV.visible=false}
    }
    relabel(g.lCan,`v₀ = ${nf(P.v0,2)} km/s`,dark?'#e2e8f0':'#1e293b',bg);
    g.lCan.position.set(-.68,R_MTN*scK+.14,0);
    g.lCan.visible=(hi==='cannon'||S.trails.length===0);
    if(card3d)card3d.refreshCard();
   },
   tap(id,S,P,info){
    const host=$(hostSel),kit=KITS[specId];if(!host||!kit)return;
    if(!card3d)card3d=create3DCard(host,specId,canCardCfg(hostSel,specId,kit));
    if(!id){card3d.closeCard();return}
    card3d.openCard(id,info.x,info.y);
   },
   observer(S,P){const d=P.v0>7.9?6.8:5.5;return {pos:[0,.2,d],look:[0,.05,0]}},
   zoom(){return {pos:[.6,1.55,2.6],look:[.2,1.45,0]}},
   ride(S){
    const c=S.cur,scK=1.55/RE;
    if(!c||c.status==='landed')return {pos:[0,R_MTN*scK+.16,.15],look:[1.2,R_MTN*scK-.1,0]};
    const bx=c.x*scK,by=c.y*scK,vm=Math.hypot(c.vx,c.vy)||1,ux=c.vx/vm,uy=c.vy/vm,r=Math.hypot(bx,by)||1;
    return {pos:[bx+(bx/r)*.16-ux*.25,by+(by/r)*.16-uy*.25,.12],look:[bx+ux*1.1,by+uy*1.1,0]};
   }
  }
 };
}
const CAN_PARAMS=[
 {id:'v0',hero:true,label:{en:'Launch speed v₀',ar:'سرعة الإطلاق '+LRI('v₀')},min:1.50,max:8.80,step:.02,value:3.00,fmt:v=>(+v).toFixed(2)+' km/s'}
];
const CAN_ELEMENTS=[
 {id:'cannon',label:{en:'Mountain cannon',ar:'مدفع الجبل الشاهق'},note:{en:'Newton imagined a cannon high above Earth’s atmosphere so air resistance would not slow the cannonball.',ar:'تخيّل نيوتن مدفعًا على جبل شاهق فوق الغلاف الجوي حتى لا تُبطئه مقاومة الهواء.'}},
 {id:'orbit',label:{en:'Falling around Earth',ar:'السقوط حول الأرض'},note:{en:'An orbiting ball never stops falling toward Earth’s centre — it moves sideways fast enough that Earth’s curved surface drops away at the same rate!',ar:'الكرة في مدارها لا تتوقف عن السقوط نحو مركز الأرض، لكنها تتحرك جانبيًا بسرعة تجعل سطح الأرض الكروي ينحني تحتها بنفس معدل سقوطها!'}},
 {id:'trails',label:{en:'Saved shot trails',ar:'مسارات الطلقات'},note:{en:'Every shot leaves its coloured path so you can compare sub-orbital arcs, a circular orbit, and an elliptical orbit.',ar:'تترك كل طلقة مسارها الملون لتقارن بين أقواس السقوط والمدار الدائري والمدار الإهليلجي.'}}
];
const CAN_BEATS=[
 {label:{en:'Slow shot: lands near the mountain',ar:'طلقة بطيئة: تسقط قرب الجبل'},cam:'observer',reset:false,set:{v0:3.00},act:'beat1',play:true,focus:'cannon',
  caption:{en:'Fire horizontally at 3.00 km/s. Gravity pulls the cannonball downward into a curved path that hits Earth not far from the mountain.',ar:isoAr('أطلِق الكرة أفقيًا بسرعة 3.00 km/s. تسحبها الجاذبية نحو مركز الأرض في مسار منحنٍ فتسقط قريبًا من قاعدة الجبل.','ar')}},
 {label:{en:'Faster shot: lands much farther away',ar:'طلقة أسرع: تسقط أبعد كثيرًا'},cam:'observer',reset:false,set:{v0:5.80},act:'beat2',play:true,focus:'trails',
  caption:{en:'Increase launch speed to 5.80 km/s. As the ball falls, Earth’s round surface curves downward beneath it, carrying the shot almost halfway around the globe!',ar:isoAr('ارفع سرعة الإطلاق إلى 5.80 km/s. أثناء سقوط الكرة ينحني سطح الأرض الكروي تحتها، فتقطع الكرة نحو نصف محيط الأرض قبل سقوطها!','ar')}},
 {label:{en:'Orbital speed: falls all the way around Earth!',ar:'السرعة المدارية: تسقط حول الأرض في مدار دائري!'},cam:'observer',reset:false,set:{v0:+V_CIRC_MTN.toFixed(2)},act:'beat3',play:true,focus:'orbit',
  caption:{en:'At v = √(GmE/r) ≈ 7.54 km/s (7.54 × 10³ m/s at this mountain peak), Earth’s surface curves away at the exact rate the ball falls. The cannonball circles Earth in a closed orbit!',ar:isoAr('عند السرعة المدارية v = √(GmE/r) ≈ 7.54 km/s (أي 7.54 × 10³ m/s) ينحني سطح الأرض بنفس معدل سقوط الكرة تمامًا، فتدور حول الأرض في مدار دائري مغلق!','ar')}},
 {label:{en:'Faster than circular: an elliptical orbit',ar:'أسرع من المدار الدائري: مدار إهليلجي'},cam:'observer',reset:false,set:{v0:8.36},act:'beat4',play:true,focus:'trails',
  caption:{en:'Fire even faster (8.36 km/s): the ball swings farther out on the opposite side of Earth, slows down, and curves back to the mountain peak in an ellipse!',ar:isoAr('عند إطلاقها بسرعة أكبر (8.36 km/s) تبتعد الكرة أكثر في الجهة المقابلة للأرض ثم تعود إلى قمة الجبل في مدار إهليلجي!','ar')}}
];
const CAN3D_SPEC={id:'cannon3d',lang:'en',cam:'observer',title:SCREEN_TITLES.cannon3d,ui:{en:{ride:'Ride the ball'},ar:{ride:'رافِق القذيفة'}},
 alt:{en:'3D Earth with a tall mountain and horizontal cannon firing cannonballs into sub-orbital arcs and closed orbits.',ar:'الأرض ثلاثية الأبعاد وعليها جبل شاهق ومدفع أفقي يطلق قذائف في مسارات سقوط ومدارات مغلقة.'},
 params:CAN_PARAMS,elements:CAN_ELEMENTS,beats:CAN_BEATS,module:makeCanModule(false)};
const CAN2D_SPEC={id:'cannon',lang:'en',no3d:true,title:SCREEN_TITLES.cannon,
 alt:{en:'Flat 2D view of Newton’s cannon on Earth with persistent shot trails and a draggable launch-speed handle.',ar:'عرض ثنائي الأبعاد لمدفع نيوتن حول الأرض مع مسارات الطلقات ومقبض قابل للسحب لسرعة الإطلاق.'},
 params:CAN_PARAMS,elements:[],beats:[],module:makeCanModule(true)};

/* =========================================================
   TOPIC 3: SATELLITES (#sat3d & #sat)
   ========================================================= */
const SAT_PRESETS=[
 {id:'ex2',h:225,en:'Example 2 (225 km)',ar:'المثال 2 ('+LRI('225 km')+')'},
 {id:'prac',h:320,en:'Practice (6.70 × 10³ km)',ar:'التدريب ('+LRI('6.70 × 10³ km')+')'},
 {id:'land',h:890,en:'Landsat 8 (~14/day)',ar:'لاندسات 8 (~14/يوم)'},
 {id:'geo',h:35847,en:'Geosynchronous (24 h)',ar:'متزامن مع الأرض ('+LRI('24 h')+')'}
];
function satCalc(P){
 const isEx2=P.h===225,isPrac=P.h===320,isLand=Math.abs(P.h-890)<=15,isGeo=Math.abs(P.h-35847)<=80;
 const r=isEx2?6.60e6:(RE+P.h*1e3);
 const v=Math.sqrt(GM/r),T=TAU*Math.sqrt((r*r*r)/GM);
 const g=GM/(r*r),orbitsDay=T_DAY/T;
 const tRead=isEx2?'89 min':K_Tstr(T);
 return {r,hKm:P.h,v,T,Tmin:T/60,Thr:T/3600,g,orbitsDay,isEx2,isPrac,isLand,isGeo,tRead};
}
function K_Tstr(T){
 if(T<7200)return sig3(T/60)+' min';
 return sig3(T/3600)+' h';
}
function satVisRatio3D(r){const q=r/RE;return 1.13+(q-1.03)*0.76}
/* Monotonic 2D altitude-to-radius mapping so dragging the satellite outward smoothly spans 200 km to 40,000 km */
const SAT_HMIN=200,SAT_HMAX=40000,SAT_LOG=Math.log(SAT_HMAX/SAT_HMIN);
function satHToFrac(h){return clamp(Math.log(Math.max(SAT_HMIN,h)/SAT_HMIN)/SAT_LOG,0,1)}
function satFracToH(u){return Math.round(SAT_HMIN*Math.exp(clamp(u,0,1)*SAT_LOG))}

const SAT_KEY=[
 ['r','distance from Earth’s centre','البُعد عن مركز الأرض'],
 ['Rₑ','Earth’s radius','نصف قطر الأرض'],
 ['h','altitude above surface','الارتفاع فوق السطح'],
 ['v','orbital speed','السرعة المدارية'],
 ['T','orbital period','الزمن الدوري'],
 ['Fg','gravitational force','قوة الجذب'],
 ['mE','mass of the Earth','كتلة الأرض']
];
function satNote(S,P,L,is2d){
 const A=ar(L),K=satCalc(P);
 if(S.freefall)return isoAr(A?'الجاذبية هنا ما تزال 9.1 N/kg — يشعر رواد الفضاء بانعدام الوزن لأنهم يسقطون مع المحطة.':'Gravity is still 9.1 N/kg here — astronauts feel weightless because they fall with the station.',L);
 if(K.isGeo)return isoAr(A?'بزمن دوري 24 h عند r = 4.22 × 10⁷ m، يبقى القمر الصناعي فوق نفس البقعة بينما تدور الأرض.':'With period 24 h at r = 4.22 × 10⁷ m, the satellite stays over the same spot as Earth turns.',L);
 if(K.isPrac)return isoAr(A?'عند r = 6.70 × 10³ km، تعطي المقارنة مع القمر زمنًا دوريًا نحو 88.5 min.':'At r = 6.70 × 10³ km, scaling from the Moon gives about 88.5 min per orbit.',L);
 if(K.isLand)return isoAr(A?'يكمل القمر لاندسات 8 نحو 14 دورة يوميًا أثناء دوران الأرض تحته.':'Landsat 8 completes about 14 orbits a day while Earth rotates underneath.',L);
 return isoAr(is2d?(A?'قِس r دائمًا من مركز الأرض (r = Rₑ + h). اسحب القمر للخارج لزيادة الارتفاع.':'Always measure r from Earth’s centre (r = Rₑ + h). Drag the satellite outward to raise its orbit.'):(A?'قِس r دائمًا من مركز الأرض (r = Rₑ + h): في المثال 2 يكون r = 6.60 × 10⁶ m.':'Always measure r from Earth’s centre (r = Rₑ + h): in Example 2, r = 6.60 × 10⁶ m.'),L);
}
function satWorkHTML(S,P,L){
 const A=ar(L),K=satCalc(P);
 const l1=K.isEx2
  ?'r = Rₑ + h = 6.38 × 10⁶ + 2.25 × 10⁵ = 6.60 × 10⁶ m'
  :`r = Rₑ + h = 6.38 × 10⁶ + ${sciS(K.hKm*1e3,2)} = ${sciS(K.r,2)} m`;
 const l2=`v = √(G mE ÷ r) = ${sciS(K.v,2)} m/s`;
 const l3=K.isEx2
  ?'T = 2π√(r³ ÷ G mE) = 5.34 × 10³ s ≈ 89 min'
  :`T = 2π√(r³ ÷ G mE) = ${sciS(K.T,2)} s (${K.tRead})`;
 let extra='';
 if(K.isPrac){
  extra=A
   ?'بالمقارنة مع القمر ('+bdi('27.3 d')+' عند '+bdi('3.9 × 10⁵ km')+'): '+bdi('T = 27.3 d × (6.70 × 10³ ÷ 3.9 × 10⁵)^(3/2) ≈ 88.5 min')+'.'
   :'Scaling from the Moon (27.3 d at 3.9 × 10⁵ km): '+bdi('T ≈ 88.5 min')+'.';
 }else if(K.isGeo){
  extra=A?'نصف القطر المتزامن '+bdi('r = 4.22 × 10⁷ m')+' ('+bdi('h ≈ 3.58 × 10⁴ km')+') والزمن الدوري يوم واحد ('+bdi('24 h')+').':'Geosynchronous radius '+bdi('r = 4.22 × 10⁷ m')+' (altitude '+bdi('3.58 × 10⁴ km')+'), period '+bdi('24 h')+'.';
 }else{
  extra=A?'الدورات في اليوم: '+bdi(sig3(K.orbitsDay))+' · الجاذبية في المدار: '+bdi('g = '+sig3(K.g)+' N/kg')+'.':'Orbits per day: '+bdi(sig3(K.orbitsDay))+' · Gravity in orbit: '+bdi('g = '+sig3(K.g)+' N/kg')+'.';
 }
 return `<p class="gw-line" dir="ltr">${l1}</p><p class="gw-line" dir="ltr"><strong>${l2}</strong></p><p class="gw-line" dir="ltr"><strong>${l3}</strong></p><p class="gw-note">${extra}</p>`;
}
function enhanceSat(hostSel,specId,is2d,kit,L){
 const host=$(hostSel);if(!host||!kit)return;
 const A=ar(L),P=kit.P,S=kit.state;
 const below=ensureBelow(host,L);
 if(below){
  below.note.textContent=satNote(S,P,L,is2d);
  below.key.innerHTML=keyHTML(SAT_KEY,L);
 }
 ensureCalmPanel(host,specId,L,{
  tip:is2d?{
   en:'Tap the satellite, its orbit or Earth to change altitude or see what it means.',
   ar:'انقر القمر الصناعي أو مداره أو الأرض لتغيير الارتفاع أو لمعرفة معناه.'
  }:{
   en:'Tap the satellite, its orbit or Earth in the 3D view to change altitude.',
   ar:'انقر القمر الصناعي أو مداره أو الأرض في العرض ثلاثي الأبعاد لتغيير الارتفاع.'
  },
  hideSliders:['h','spd'],
  buildMore(body){
   const row=document.createElement('div');row.className='grav-actions';
   SAT_PRESETS.forEach(pr=>{
    const b=document.createElement('button');b.type='button';b.className='btn';b.dataset.pr=pr.id;
    b.onclick=()=>{
     kit.state.freefall=false;
     setKitParams(hostSel,specId,kit,{h:pr.h,spd:pr.id==='geo'?3:2});
     if(pr.id==='geo'){kit.state.earthAng=.35;kit.state.satAng=.35}
    };
    row.appendChild(b);
   });
   const bFF=document.createElement('button');bFF.type='button';bFF.className='btn';bFF.dataset.pr='ff';
   bFF.onclick=()=>{
    kit.state.freefall=!kit.state.freefall;
    if(kit.state.freefall)setKitParams(hostSel,specId,kit,{h:225,spd:1});
   };
   row.appendChild(bFF);
   body.prepend(row);
  },
  update({more,workEl}){
   const row=more.querySelector('.grav-actions');
   if(row){
    const hNow=P.h;
    SAT_PRESETS.forEach((pr,i)=>{
     const b=row.children[i];
     b.textContent=A?pr.ar:pr.en;
     const on=!S.freefall&&(pr.id==='geo'?Math.abs(hNow-35847)<=80:pr.id==='land'?Math.abs(hNow-890)<=15:hNow===pr.h);
     b.setAttribute('aria-pressed',String(on));
    });
    const bFF=row.children[SAT_PRESETS.length];
    if(bFF){
     bFF.textContent=A?'رواد الفضاء في سقوط حر':'Astronauts in free fall';
     bFF.setAttribute('aria-pressed',String(!!S.freefall));
    }
   }
   workEl.innerHTML=satWorkHTML(S,P,L);
  }
 });
}
function drawSat2DScene(x,V,C,S,P,hi,is2d,geomOut){
 drawStars2D(x,V,C.dark);
 const isPhone=V.w<560;
 const cx=V.w*.50,cy=V.h*.50;
 /* Earth diameter >= 40% of board height on both laptop and phone */
 const RePx=Math.min(V.w*.235,V.h*.218);
 const maxPx=Math.min(V.w*.46,V.h*.46)-8;
 const rInner=RePx*1.25,rOuter=Math.max(rInner+24,maxPx);
 const orbPx=rInner+satHToFrac(P.h)*(rOuter-rInner);
 const K=satCalc(P);

 drawEarth2D(x,cx,cy,RePx,-S.earthAng,true,C.dark);
 x.save();x.direction='ltr';
 /* Gold beacon on Earth's equator */
 const gx=cx+Math.cos(-S.earthAng)*RePx*.94,gy=cy+Math.sin(-S.earthAng)*RePx*.94;
 x.fillStyle='#f59e0b';x.strokeStyle='#fff';x.lineWidth=1.8;
 x.beginPath();x.arc(gx,gy,isPhone?5:6.5,0,TAU);x.fill();x.stroke();

 /* Circular orbit dashed ring */
 x.strokeStyle=alpha2(C.accent||'#0A6A88',.72);x.lineWidth=2.4;x.setLineDash([7,5]);
 x.beginPath();x.arc(cx,cy,orbPx,0,TAU);x.stroke();x.setLineDash([]);

 const sa=-S.satAng,sx=cx+Math.cos(sa)*orbPx,sy=cy+Math.sin(sa)*orbPx;
 if(geomOut){
  geomOut.cx=cx;geomOut.cy=cy;geomOut.RePx=RePx;geomOut.orbPx=orbPx;geomOut.rInner=rInner;geomOut.rOuter=rOuter;geomOut.sx=sx;geomOut.sy=sy;geomOut.sa=sa;
  geomOut.earthDiaPx=Math.round(RePx*2);geomOut.boardW=Math.round(V.w);geomOut.boardH=Math.round(V.h);
  if(is2d)GRAV_GEOM.sat={earthDiaPx:geomOut.earthDiaPx,boardW:geomOut.boardW,boardH:geomOut.boardH};
 }

 /* Radius line r from Earth's centre */
 x.strokeStyle=K.isGeo?'#f59e0b':alpha2(C.accent||'#0A6A88',.65);
 x.lineWidth=K.isGeo?2.4:1.8;x.setLineDash([5,4]);
 x.beginPath();x.moveTo(cx,cy);x.lineTo(sx,sy);x.stroke();x.setLineDash([]);

 const ux=Math.cos(sa),uy=Math.sin(sa),tx=Math.sin(sa),ty=-Math.cos(sa);
 /* Inward Fg arrow & tangential v arrow */
 arrow(x,sx,sy,sx-ux*(isPhone?26:34),sy-uy*(isPhone?26:34),C.hot||'#D9534F',2.8);
 const vLen=Math.max(22,Math.min(48,(K.v/7800)*(isPhone?36:46)));
 arrow(x,sx,sy,sx+tx*vLen,sy+ty*vLen,C.ok||'#1E8A55',2.8);

 /* Satellite body & solar panels (scaled for classroom visibility) */
 const satS=isPhone?1.15:1.45;
 x.save();x.translate(sx,sy);x.rotate(sa);x.scale(satS,satS);
 x.fillStyle='#1d4ed8';x.strokeStyle='#93c5fd';x.lineWidth=1;
 x.fillRect(-4,-16,8,11);x.fillRect(-4,5,8,11);
 x.fillStyle='#eab308';x.fillRect(-5,-5,10,10);
 x.restore();

 /* Free-fall astronaut beside satellite when active */
 if(S.freefall){
  const ax=sx+tx*26+ux*14,ay=sy+ty*26+uy*14;
  x.fillStyle=C.ink;x.beginPath();x.arc(ax,ay-6,4.5,0,TAU);x.fill();
  x.strokeStyle=C.ink;x.lineWidth=2;
  x.beginPath();x.moveTo(ax,ay-2);x.lineTo(ax,ay+8);x.moveTo(ax-6,ay+1);x.lineTo(ax+6,ay+1);x.stroke();
  arrow(x,ax,ay,ax-ux*20,ay-uy*20,C.hot||'#D9534F',2);
 }

 /* Clean high-contrast pill label for r (>=14px, never overlaps Earth or leaves board) */
 const rTxt='r = '+sciS(K.r,2)+' m';
 x.font=isPhone?'700 14px "IBM Plex Mono",monospace':'700 15px "IBM Plex Mono",monospace';
 const tw=x.measureText(rTxt).width,pw=tw+16,ph=26;
 const fitsBottom=cy+orbPx+ph+10<=V.h;
 const lx=fitsBottom?cx:Math.max(pw/2+10,V.w-pw/2-12);
 const ly=fitsBottom?(cy+orbPx+ph/2+6):(ph/2+10);
 x.fillStyle=C.surface||'#fff';x.strokeStyle=C.line||'#cbd5e1';x.lineWidth=1.2;
 x.beginPath();x.roundRect?x.roundRect(lx-pw/2,ly-ph/2,pw,ph,7):x.rect(lx-pw/2,ly-ph/2,pw,ph);x.fill();x.stroke();
 x.fillStyle=K.isGeo?(C.brass||'#B8913A'):(C.accent||'#0A6A88');x.textAlign='center';x.textBaseline='middle';
 x.fillText(rTxt,lx,ly);
 x.restore();
}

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
 const astro=new TH.Group();
 const suitM=new TH.MeshStandardMaterial({color:0xf8fafc,roughness:.5});
 const visorM=new TH.MeshStandardMaterial({color:0xf59e0b,metalness:.8,roughness:.2});
 const torso=new TH.Mesh(new TH.BoxGeometry(.12,.18,.09),suitM);
 const helm=new TH.Mesh(new TH.SphereGeometry(.075,16,14),suitM);helm.position.y=.15;
 const visor=new TH.Mesh(new TH.SphereGeometry(.056,14,12),visorM);visor.position.set(.03,.15,.025);
 astro.add(torso,helm,visor);astro.position.set(.32,.18,.28);astro.visible=false;
 const hitSph=new TH.Mesh(new TH.SphereGeometry(.55,12,10),mkHitMat(TH));
 g.add(bus,dish,wingL,wingR,spar,astro,hitSph);
 g.userData.astro=astro;
 return g;
}
function satCardCfg(hostSel,specId,kit){
 return {
  buildCard(part,L,stepper){
   const A=ar(L);
   if(part==='sat')return {title:A?'القمر الصناعي':'Satellite',body:stepper('h',A?'الارتفاع':'altitude','h')};
   if(part==='orbit')return {title:A?'المدار الدائري':'Circular orbit',body:'<p class="grav-card-num" dir="ltr" data-out="orbit"></p>'};
   return {title:A?'الأرض':'Earth',body:'<p class="grav-card-num" dir="ltr" data-out="earth"></p>'};
  },
  refreshCard(part,L,set){
   const A=ar(L),K=satCalc(kit.P);
   set('means',{
    sat:A?'يدور حول الأرض في سقوط حر مستمر. اضغط − و + لتغيير ارتفاعه.':'Orbits Earth in continuous free fall. Use − and + to change altitude.',
    orbit:A?'المدار سقوط حر مستمر حول الأرض؛ تعتمد السرعة والزمن الدوري على r = Rₑ + h من مركز الأرض.':'An orbit is continuous free fall around Earth; v and T depend on r = Rₑ + h from Earth’s centre.',
    earth:A?'نقيس نصف القطر المداري r من مركز الأرض، وليس من السطح فقط.':'Orbital radius r is measured from Earth’s centre, not from the surface.'
   }[part]);
   set('h',kit.P.h>=10000?sciS(kit.P.h,2)+' km':sig3(kit.P.h)+' km');
   let orbTxt=`v = ${sciS(K.v,2)} m/s\nT = ${K.tRead}`;
   if(K.isEx2)orbTxt+=` (5.34 × 10³ s)`;
   else if(K.isPrac)orbTxt+=` (Moon scale ≈ 88.5 min)`;
   orbTxt+=`\nr = ${sciS(K.r,2)} m`;
   set('orbit',orbTxt);
   set('earth','mE = 5.97 × 10²⁴ kg\nrE = 6.38 × 10⁶ m');
   return {h:{now:kit.P.h,min:SAT_HMIN,max:SAT_HMAX}};
  },
  step(k,dir){
   if(k==='h'){
    const h=kit.P.h,inc=h<1000?50:h<5000?250:2000;
    const nh=clamp(h+dir*inc,SAT_HMIN,SAT_HMAX);
    kit.state.freefall=false;
    setKitParams(hostSel,specId,kit,{h:nh});
   }
  }
 };
}
function makeSatModule(is2d){
 const hostSel=is2d?'#p-sat':'#p-sat3d',specId=is2d?'sat':'sat3d';
 const geom={cx:200,cy:180,RePx:80,orbPx:110,rInner:100,rOuter:180,sx:310,sy:180,sa:0};
 let board=null,card3d=null;
 return {
  init(){return {t:0,satAng:-1.15,earthAng:-1.15,freefall:false,dragging:false}},
  onParam(id,v,S){if(id==='h'&&Math.abs(v-35847)<=80)S.satAng=S.earthAng},
  act(name,S){
   if(name==='lockGeo'){S.earthAng=-1.15;S.satAng=-1.15;S.freefall=false}
   if(name==='normal'){S.freefall=false}
   if(name==='freefall'){S.freefall=true}
  },
  step(dt,P,S){
   S.t+=dt;
   if(S.dragging)return;
   const K=satCalc(P);
   const simSecPerReal=P.spd===1?700:P.spd===2?1600:9600;
   const dSim=Math.min(.05,dt)*simSecPerReal;
   S.earthAng=(S.earthAng+(TAU/T_DAY)*dSim)%TAU;
   S.satAng=(S.satAng+(TAU/K.T)*dSim)%TAU;
  },
  readout(S,P,L){
   if(L!==gravLang)syncLanguage(L,specId);
   const kit=KITS[specId];
   enhanceSat(hostSel,specId,is2d,kit,L);
   const K=satCalc(P);
   return [
    roRow('orbital speed','السرعة المدارية','v',sciS(K.v,2)+' m/s',L),
    roRow('period','الزمن الدوري','T',K.tRead,L),
    roRow('orbital radius','نصف القطر المداري','r',sciS(K.r,2)+' m',L)
   ];
  },
  draw2d(x,V,C,S,P,hi){
   drawSat2DScene(x,V,C,S,P,hi,is2d,geom);
   if(is2d){
    const host=$(hostSel),kit=KITS[specId];
    if(host&&kit){
     if(!board){
      const cc=satCardCfg(hostSel,specId,kit);
      board=createTapBoard(host,specId,{
       dragParts:['sat'],
       parts:[
        {id:'earth',tag:'circle',aria:{en:'Earth: tap to see mass and radius',ar:'الأرض: انقر لمعرفة كتلتها ونصف قطرها'}},
        {id:'orbit',tag:'circle',stroke:true,aria:{en:'Orbit: tap to see orbital speed and period',ar:'المدار: انقر لمعرفة السرعة المدارية والزمن الدوري'}},
        {id:'sat',tag:'circle',aria:{en:'Satellite: tap to change altitude or drag outward',ar:'القمر الصناعي: انقر لتغيير الارتفاع أو اسحبه للخارج'}}
       ],
       knob:{
        id:'sat-h',tapPart:'sat',axis:'xy',min:SAT_HMIN,max:SAT_HMAX,color:'#0A6A88',
        onStart(){kit.state.dragging=true},
        onDrag(e,rect){
         const k=SimKit.viewScale(e.currentTarget),px=(e.clientX-rect.left)/k,py=(e.clientY-rect.top)/k;
         const dx=px-geom.cx,dy=py-geom.cy;
         const dist=Math.hypot(dx,dy);
         const u=(dist-geom.rInner)/Math.max(10,geom.rOuter-geom.rInner);
         const nh=satFracToH(u);
         kit.state.satAng=-Math.atan2(dy,dx);
         kit.state.freefall=false;
         setKitParams(hostSel,specId,kit,{h:nh});
        },
        onEnd(){kit.state.dragging=false},
        onKey(dir,shift){
         const u0=satHToFrac(kit.P.h);
         const step=shift?0.10:0.03;
         const nh=dir==='min'?SAT_HMIN:dir==='max'?SAT_HMAX:satFracToH(u0+dir*step);
         kit.state.freefall=false;
         setKitParams(hostSel,specId,kit,{h:nh});
        }
       },
       buildCard:cc.buildCard,refreshCard:cc.refreshCard,step:cc.step
      });
     }
     if(board){
      board.syncBox();
      board.setPart('earth',{cx:geom.cx.toFixed(1),cy:geom.cy.toFixed(1),r:Math.max(24,geom.RePx).toFixed(1)});
      board.setPart('orbit',{cx:geom.cx.toFixed(1),cy:geom.cy.toFixed(1),r:geom.orbPx.toFixed(1),fill:'none',stroke:'transparent','stroke-width':22});
      board.setPart('sat',{cx:geom.sx.toFixed(1),cy:geom.sy.toFixed(1),r:24});
      const hTxt=P.h>=10000?sciS(P.h,2)+' km':P.h+' km';
      const kx=geom.sx+Math.cos(geom.sa)*26,ky=geom.sy+Math.sin(geom.sa)*26;
      board.placeKnob(kx,ky,(geom.sa*180/Math.PI),P.h,hTxt,tr(gravLang,'Satellite altitude h','ارتفاع القمر الصناعي h'),C.accent||'#0A6A88');
      board.refreshCard();
     }
    }
   }
  },
  three:is2d?null:{
   fov:()=>45,
   build(TH,sc){
    lights(TH,sc);const g=GS;
    g.stars=makeStars3D(TH,200,45);sc.add(g.stars);
    g.earth=makeEarth3D(TH,1.0);g.earth.userData.part='earth';sc.add(g.earth);
    const axis=new TH.Mesh(new TH.CylinderGeometry(.015,.015,2.45,10),new TH.MeshBasicMaterial({color:0x94a3b8,transparent:true,opacity:.45}));
    sc.add(axis);
    g.beacon=new TH.Mesh(new TH.SphereGeometry(.058,14,12),new TH.MeshBasicMaterial({color:0xf59e0b}));
    g.beacon.position.set(1.03,0,0);g.earth.add(g.beacon);
    g.orbRing=polyLine(TH,0x0a6a88,97,.78);g.orbRing.userData.part='orbit';sc.add(g.orbRing);
    g.orbHit=new TH.Mesh(new TH.TorusGeometry(1,.06,8,56),mkHitMat(TH));
    g.orbHit.rotation.x=Math.PI/2;g.orbHit.userData.part='orbit';sc.add(g.orbHit);
    g.rLine=polyLine(TH,0xf59e0b,2,.85);sc.add(g.rLine);
    g.sat=makeSatellite3D(TH);g.sat.userData.part='sat';sc.add(g.sat);
    g.aG=new TH.ArrowHelper(new TH.Vector3(-1,0,0),new TH.Vector3(),.5,0xd9534f,.15,.11);
    g.aG2=new TH.ArrowHelper(new TH.Vector3(-1,0,0),new TH.Vector3(),.4,0xd9534f,.13,.09);
    g.aV=new TH.ArrowHelper(new TH.Vector3(0,0,-1),new TH.Vector3(),.6,0x1e8a55,.15,.11);
    sc.add(g.aG,g.aG2,g.aV);
    g.lR=label3(TH,'r','#0a6a88',.26);sc.add(g.lR);
   },
   update(TH,S,P,C,hi){
    const g=GS,dark=C.dark,K=satCalc(P),bg=dark?'rgba(15,24,34,.88)':'rgba(255,255,255,.92)';
    g.stars.visible=dark;
    g.earth.rotation.y=S.earthAng;
    const rv=satVisRatio3D(K.r);
    const ringPts=[];for(let i=0;i<=96;i++){const a=(i/96)*TAU;ringPts.push([Math.cos(a)*rv,0,-Math.sin(a)*rv])}
    setLine(g.orbRing,ringPts);
    g.orbHit.scale.set(rv,rv,1);
    const sx=Math.cos(S.satAng)*rv,sz=-Math.sin(S.satAng)*rv;
    g.sat.position.set(sx,0,sz);g.sat.rotation.y=S.satAng;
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
    g.lR.position.set(sx*.65,.52,sz*.65);
    g.lR.visible=!showFF;
    if(card3d)card3d.refreshCard();
   },
   tap(id,S,P,info){
    const host=$(hostSel),kit=KITS[specId];if(!host||!kit)return;
    if(!card3d)card3d=create3DCard(host,specId,satCardCfg(hostSel,specId,kit));
    if(!id){card3d.closeCard();return}
    card3d.openCard(id,info.x,info.y);
   },
   observer(S,P){
    const rv=satVisRatio3D(satCalc(P).r),d=Math.max(4.2,rv*2.3);
    return {pos:[d*.16,d*.55,d*.88],look:[0,0,0]};
   },
   zoom(S,P){
    const rv=satVisRatio3D(satCalc(P).r),sx=Math.cos(S.satAng)*rv,sz=-Math.sin(S.satAng)*rv;
    const ux=sx/rv,uz=sz/rv,tx=-Math.sin(S.satAng),tz=-Math.cos(S.satAng);
    return {pos:[sx+ux*.68-tx*1.12,.52,sz+uz*.68-tz*1.12],look:[sx*.92,.06,sz*.92]};
   },
   ride(S,P){
    const rv=satVisRatio3D(satCalc(P).r),sx=Math.cos(S.satAng)*rv,sz=-Math.sin(S.satAng)*rv;
    const tx=-Math.sin(S.satAng),tz=-Math.cos(S.satAng);
    return {pos:[sx*1.06-tx*.45,.32,sz*1.06-tz*.45],look:[sx*.5+tx*.9,-.1,sz*.5+tz*.9]};
   }
  }
 };
}
const SAT_PARAMS=[
 {id:'h',hero:true,label:{en:'Altitude h',ar:'الارتفاع '+LRI('h')},min:200,max:40000,step:1,value:225,fmt:v=>v>=10000?sciS(v,2)+' km':v+' km'},
 {id:'spd',label:{en:'Time speed',ar:'سرعة عرض الزمن'},min:1,max:3,step:1,value:2,fmt:(v,L)=>[[L==='ar'?'هادئة':'Gentle'],[L==='ar'?'متوسطة':'Medium'],[L==='ar'?'سريعة (24 h)':'Fast (24 h)']][v-1][0]}
];
const SAT_ELEMENTS=[
 {id:'orbit',label:{en:'r from Earth’s centre',ar:'قياس '+LRI('r')+' من مركز الأرض'},note:{en:'Always add Earth’s radius Rₑ = 6.38 × 10⁶ m to altitude h above the surface: r = Rₑ + h. Higher orbits have slower speed v and longer period T.',ar:isoAr('أضف دائمًا نصف قطر الأرض Rₑ = 6.38 × 10⁶ m إلى الارتفاع h: r = Rₑ + h. كلما ارتفع المدار قلّت السرعة v وزاد الزمن الدوري T.','ar')}},
 {id:'geo',label:{en:'Geosynchronous orbit',ar:'المدار المتزامن مع الأرض'},note:{en:'A geosynchronous satellite has a period of one Earth day (24 h) at r = 4.22 × 10⁷ m, so it turns at the exact rate of Earth and hovers over the same spot.',ar:isoAr('القمر المتزامن مع الأرض زمنه الدوري يوم أرضي واحد (24 h) عند r = 4.22 × 10⁷ m، فيدور بنفس معدل دوران الأرض ويبقى فوق الموقع نفسه.','ar')}},
 {id:'freefall',label:{en:'Astronauts in free fall',ar:'رواد الفضاء في سقوط حر'},note:{en:'Gravity is NOT zero in orbit! Astronauts feel weightless because they and their station fall around Earth together with the exact same acceleration.',ar:'الجاذبية في المدار ليست صفرًا! يشعر رواد الفضاء بانعدام الوزن لأنهم ومحطتهم في سقوط حر مستمر حول الأرض بنفس التسارع.'}}
];
const SAT_BEATS=[
 {label:{en:'Example 2: satellite 225 km above Earth',ar:isoAr('المثال 2: قمر صناعي على ارتفاع 225 km','ar')},cam:'observer',reset:true,set:{h:225,spd:2},act:'normal',play:true,focus:'orbit',
  caption:{en:'Example 2: a satellite orbits 225 km above Earth’s surface, so r = 6.60 × 10⁶ m from Earth’s centre. Its speed is v = 7.77 × 10³ m/s and its period is T = 5.34 × 10³ s ≈ 89 min!',ar:isoAr('المثال 2: يدور قمر صناعي على ارتفاع 225 km فوق سطح الأرض، أي r = 6.60 × 10⁶ m من مركز الأرض. سرعته v = 7.77 × 10³ m/s وزمنه الدوري T = 5.34 × 10³ s ≈ 89 min!','ar')}},
 {label:{en:'Practice: satellite at r = 6.70 × 10³ km',ar:isoAr('التدريب: قمر صناعي عند r = 6.70 × 10³ km','ar')},cam:'observer',reset:false,set:{h:320,spd:2},act:'normal',play:true,focus:'orbit',
  caption:{en:'At orbital radius r = 6.70 × 10³ km (6.70 × 10⁶ m from Earth’s centre), scaling from the Moon (27.3 days at 3.9 × 10⁵ km) gives a period of about 88.5 min!',ar:isoAr('عند نصف قطر مداري r = 6.70 × 10³ km (أي 6.70 × 10⁶ m من مركز الأرض)، تعطي المقارنة مع القمر (27.3 d عند 3.9 × 10⁵ km) زمنًا دوريًا يبلغ نحو 88.5 min!','ar')}},
 {label:{en:'Landsat 8: about 14 orbits a day',ar:isoAr('لاندسات 8: نحو 14 دورة في اليوم','ar')},cam:'observer',reset:false,set:{h:890,spd:2},act:'normal',play:true,focus:'orbit',
  caption:{en:'Earth-observing satellites such as Landsat 8 make about 14 orbits a day. As Earth turns underneath, each pass photographs a new strip of land and sea.',ar:isoAr('أقمار رصد الأرض مثل «لاندسات 8» تكمل نحو 14 دورة في اليوم. وبينما تدور الأرض تحتها يمسح القمر شريطًا جديدًا في كل دورة.','ar')}},
 {label:{en:'Geosynchronous: stays over one spot!',ar:'مدار متزامن: يبقى فوق الموقع نفسه!'},cam:'observer',reset:false,set:{h:35847,spd:3},act:'lockGeo',play:true,focus:'geo',
  caption:{en:'At r = 4.22 × 10⁷ m (altitude 3.58 × 10⁴ km), the period equals one full day (24 h). Watch the gold beacon on Earth’s equator: the satellite stays over the same place!',ar:isoAr('عند r = 4.22 × 10⁷ m (ارتفاع 3.58 × 10⁴ km) يصبح الزمن الدوري يومًا كاملًا (24 h). راقب النقطة الذهبية: يبقى القمر فوق الموقع نفسه!','ar')}},
 {label:{en:'Astronauts in orbit are in free fall',ar:'رواد الفضاء في المدار في حالة سقوط حر'},cam:'zoom',reset:false,set:{h:225,spd:1},act:'freefall',play:true,focus:'freefall',
  caption:{en:'At 225 km altitude, Earth’s gravity is still 9.1 N/kg — almost as strong as on the ground! Astronauts feel weightless because they and the station fall around Earth together.',ar:isoAr('على ارتفاع 225 km لا تزال الجاذبية قوية (9.1 N/kg تقريبًا)! يشعر رواد الفضاء بانعدام الوزن لأنهم والمحطة يسقطون معًا حول الأرض بنفس التسارع.','ar')}}
];
const SAT3D_SPEC={id:'sat3d',lang:'en',cam:'observer',title:SCREEN_TITLES.sat3d,ui:{en:{ride:'Ride satellite'},ar:{ride:'رافِق القمر'}},
 alt:{en:'3D satellite in circular orbit around rotating blue-and-green Earth with velocity v and gravity Fg arrows.',ar:'قمر صناعي ثلاثي الأبعاد في مدار دائري حول أرض دوّارة مع سهمي السرعة والجاذبية.'},
 params:SAT_PARAMS,elements:SAT_ELEMENTS,beats:SAT_BEATS,module:makeSatModule(false)};
const SAT2D_SPEC={id:'sat',lang:'en',no3d:true,title:SCREEN_TITLES.sat,
 alt:{en:'Flat 2D view of a circular satellite orbit around Earth with a draggable handle on the satellite to change altitude.',ar:'عرض ثنائي الأبعاد لمدار قمر صناعي حول الأرض مع مقبض قابل للسحب على القمر لتغيير الارتفاع.'},
 params:SAT_PARAMS,elements:[],beats:[],module:makeSatModule(true)};

/* =========================================================
   TOPIC 4: GRAVITATIONAL FIELD (#field3d & #field)
   ========================================================= */
function fldCalc(P){
 const r=P.rRe*RE,h=Math.max(0,r-RE),g=GM/(r*r),Fg=P.mp*g,atSurf=P.rRe<1.015;
 return {r,h,g,Fg,atSurf,gDisp:(atSurf?'9.8':sig3(g))+' N/kg'};
}
const FLD_KEY=[
 ['g','gravitational field strength','شدة مجال الجاذبية'],
 ['G','gravitational constant','ثابت الجذب العام'],
 ['mE','mass of the Earth','كتلة الأرض'],
 ['r','distance from Earth’s centre','البُعد عن مركز الأرض'],
 ['Rₑ','Earth’s radius','نصف قطر الأرض']
];
function fldNote(S,P,L,is2d){
 const A=ar(L),K=fldCalc(P);
 if(K.atSurf)return isoAr(is2d?(A?'عند سطح الأرض g = 9.8 N/kg نحو المركز. اسحب المجس للخارج لاختبار 1/r².':'At Earth’s surface, g = 9.8 N/kg toward Earth’s centre. Drag the probe outward to test 1/r².'):(A?'عند سطح الأرض تكون شدة المجال g = 9.8 N/kg نحو مركز الأرض. اسحب المجس الذهبي للخارج!':'At Earth’s surface, g = 9.8 N/kg toward Earth’s centre. Drag the gold probe outward!'),L);
 return isoAr(A?'تشير أسهم المجال نحو مركز الأرض وتضعف وفق 1/r²، ولا تعتمد g على كتلة المجس.':'Field arrows point to Earth’s centre and weaken as 1/r²; g does not depend on probe mass.',L);
}
function fldWorkHTML(S,P,L){
 const A=ar(L),K=fldCalc(P);
 const l1=`r = ${nf(P.rRe,2)} Rₑ = ${sciS(K.r,2)} m`;
 const l2=`g = G mE ÷ r² = (6.67 × 10⁻¹¹)(5.97 × 10²⁴) ÷ (${sciS(K.r,2)})² = ${K.gDisp}`;
 const l3=`Fg = m g = (${P.mp} kg)(${K.gDisp}) = ${sig3(K.Fg)} N`;
 const n=A?'تبقى '+bdi('g = Fg ÷ m')+' ثابتة عند نفس البُعد '+bdi('r')+' حتى لو تغيّرت كتلة المجس '+bdi('m')+'.':'Changing probe mass '+bdi('m')+' scales '+bdi('Fg')+', so '+bdi('g = Fg ÷ m')+' stays the same.';
 return `<p class="gw-line" dir="ltr">${l1}</p><p class="gw-line" dir="ltr"><strong>${l2}</strong></p><p class="gw-line" dir="ltr">${l3}</p><p class="gw-note">${n}</p>`;
}
function enhanceFld(hostSel,specId,is2d,kit,L){
 const host=$(hostSel);if(!host||!kit)return;
 const A=ar(L),P=kit.P,S=kit.state;
 const below=ensureBelow(host,L);
 if(below){
  below.note.textContent=fldNote(S,P,L,is2d);
  below.key.innerHTML=keyHTML(FLD_KEY,L);
 }
 ensureCalmPanel(host,specId,L,{
  tip:is2d?{
   en:'Tap the gold probe or a field arrow to change distance or see what it means.',
   ar:'انقر المجس الذهبي أو أحد أسهم المجال لتغيير البُعد أو لمعرفة معناه.'
  }:{
   en:'Tap the gold probe or a field arrow in the 3D view to change distance.',
   ar:'انقر المجس الذهبي أو أحد أسهم المجال في العرض ثلاثي الأبعاد لتغيير البُعد.'
  },
  hideSliders:['rRe','mp'],
  buildMore(body){
   const row=document.createElement('div');row.className='grav-actions';
   [[1.00,'Surface (1 Rₑ)','السطح ('+LRI('1 Rₑ')+')'],
    [2.00,'2 Rₑ (¼ g)',LRI('2 Rₑ (¼ g)')],
    [3.00,'3 Rₑ (⅑ g)',LRI('3 Rₑ (⅑ g)')]].forEach(([rv])=>{
    const b=document.createElement('button');b.type='button';b.className='btn';b.dataset.rv=rv;
    b.onclick=()=>setKitParams(hostSel,specId,kit,{rRe:rv});
    row.appendChild(b);
   });
   body.prepend(row);
  },
  update({more,workEl}){
   const row=more.querySelector('.grav-actions');
   if(row){
    const rNow=P.rRe;
    [[1.00,'Surface (1 Rₑ)','السطح ('+LRI('1 Rₑ')+')'],
     [2.00,'2 Rₑ (¼ g)',LRI('2 Rₑ (¼ g)')],
     [3.00,'3 Rₑ (⅑ g)',LRI('3 Rₑ (⅑ g)')]].forEach(([rv,en,arTxt],i)=>{
     const b=row.children[i];b.textContent=A?arTxt:en;
     b.setAttribute('aria-pressed',String(Math.abs(rNow-rv)<.02));
    });
   }
   workEl.innerHTML=fldWorkHTML(S,P,L);
  }
 });
}
/* Smooth visual radial mapping for Field 2D so Earth diameter stays >= 40% of board height while r = 1..5 Rₑ fits cleanly */
function fldRToPx(rRe,RePx,rMaxPx){
 const u=clamp((rRe-1)/4,0,1);
 return RePx+Math.pow(u,.72)*(rMaxPx-RePx);
}
function fldPxToR(dist,RePx,rMaxPx){
 const v=clamp((dist-RePx)/Math.max(10,rMaxPx-RePx),0,1);
 return 1+4*Math.pow(v,1/.72);
}
function drawFld2DScene(x,V,C,S,P,hi,geomOut,is2d){
 drawStars2D(x,V,C.dark);
 const isPhone=V.w<560;
 const cx=V.w*.50,cy=V.h*.50;
 /* Earth diameter >= 40% of board height on both laptop and phone */
 const RePx=Math.min(V.w*.225,V.h*.215);
 const rMaxPx=Math.max(RePx+42,Math.min(V.w*.46,V.h*.46)-8);
 const toRad=rr=>fldRToPx(rr,RePx,rMaxPx);
 if(geomOut){
  geomOut.cx=cx;geomOut.cy=cy;geomOut.RePx=RePx;geomOut.rMaxPx=rMaxPx;
  geomOut.earthDiaPx=Math.round(RePx*2);geomOut.boardW=Math.round(V.w);geomOut.boardH=Math.round(V.h);
  if(is2d)GRAV_GEOM.field={earthDiaPx:geomOut.earthDiaPx,boardW:geomOut.boardW,boardH:geomOut.boardH};
 }

 /* Reference rings at 2 Rₑ and 3 Rₑ (labels >= 14px placed between arrow spokes with clean halo) */
 x.save();x.direction='ltr';
 [2,3].forEach(n=>{
  const rad=toRad(n);
  x.strokeStyle=alpha2(C.ink,.22);x.lineWidth=1.3;x.setLineDash([5,4]);
  x.beginPath();x.arc(cx,cy,rad,0,TAU);x.stroke();x.setLineDash([]);
  const la=75*Math.PI/180,lx=cx+Math.cos(la)*rad,ly=cy+Math.sin(la)*rad;
  const txt=n+' Rₑ';
  x.font='700 14px "IBM Plex Mono",monospace';
  const tw=x.measureText(txt).width+10,th=20;
  x.fillStyle=C.stage||'#fff';
  x.beginPath();x.roundRect?x.roundRect(lx-tw/2,ly-th/2,tw,th,5):x.rect(lx-tw/2,ly-th/2,tw,th);x.fill();
  x.fillStyle=C.muted;x.textAlign='center';x.textBaseline='middle';
  x.fillText(txt,lx,ly);
 });
 x.restore();

 drawEarth2D(x,cx,cy,RePx,0,false,C.dark);
 x.save();x.direction='ltr';
 /* 3 concentric rings of inward field arrows, length scaling with 1/r² */
 [[1.45,12,.88],[2.40,12,.66],[3.70,12,.46]].forEach(([rr,cnt,al])=>{
  const ringR=toRad(rr);
  const len=Math.max(isPhone?10:13,Math.min((rMaxPx-RePx)*.24,(isPhone?26:38)/(rr*rr)*1.85));
  for(let i=0;i<cnt;i++){
   const a=(i/cnt)*TAU,ox=cx+Math.cos(a)*ringR,oy=cy-Math.sin(a)*ringR;
   arrow(x,ox,oy,ox-Math.cos(a)*len,oy+Math.sin(a)*len,alpha2(C.accent||'#0A6A88',al),isPhone?2:2.4);
  }
 });

 /* Probe & live inward g vector */
 const pRad=toRad(P.rRe);
 const px=cx+Math.cos(S.ang)*pRad,py=cy-Math.sin(S.ang)*pRad;
 if(geomOut){geomOut.px=px;geomOut.py=py}
 const K=fldCalc(P),gLen=Math.max(16,Math.min(RePx*.95,(K.g/9.8)*RePx*.75));
 arrow(x,px,py,px-Math.cos(S.ang)*gLen,py+Math.sin(S.ang)*gLen,C.hot||'#D9534F',3.4);
 x.fillStyle='#f59e0b';x.strokeStyle=hi==='probe'?(C.accent||'#0A6A88'):'#fff';x.lineWidth=2.6;
 x.beginPath();x.arc(px,py,isPhone?10:12,0,TAU);x.fill();x.stroke();

 /* Clamped g label beside probe (>=14px with clean pill so arrows and handle never obscure it) */
 const gTxt='g = '+K.gDisp;
 x.font=isPhone?'700 14px "IBM Plex Mono",monospace':'700 15px "IBM Plex Mono",monospace';
 const tw=x.measureText(gTxt).width,pw=tw+14,ph=26;
 const lx=clamp(px+(Math.cos(S.ang)>=0?36:-36-pw),6,V.w-pw-6);
 const ly=clamp(py-38,6,V.h-ph-6);
 x.fillStyle=C.surface||'#fff';x.strokeStyle=C.line||'#cbd5e1';x.lineWidth=1.2;
 x.beginPath();x.roundRect?x.roundRect(lx,ly,pw,ph,6):x.rect(lx,ly,pw,ph);x.fill();x.stroke();
 x.fillStyle=C.hot||'#D9534F';x.textAlign='left';x.textBaseline='middle';
 x.fillText(gTxt,lx+7,ly+ph/2);
 x.restore();
}

const GFL={};
function fldCardCfg(hostSel,specId,kit){
 return {
  buildCard(part,L,stepper){
   const A=ar(L);
   if(part==='probe')return {title:A?'مجس المجال':'Field probe',body:stepper('rRe',A?'البُعد عن المركز':'distance from the centre','r')+'<p class="grav-card-num" dir="ltr" data-out="g"></p>'};
   return {title:A?'سهم المجال g':'Field arrow g',body:'<p class="grav-card-num" dir="ltr" data-out="g"></p>'};
  },
  refreshCard(part,L,set){
   const A=ar(L),K=fldCalc(kit.P);
   set('means',{
    probe:A?'يقيس شدة مجال الجاذبية g = GmE/r² عند هذا البُعد عن مركز الأرض.':'Measures Earth’s field strength g = GmE/r² at this distance from the centre.',
    arrow:A?'شدة المجال g: القوة المؤثرة في كل 1 kg هنا، وتتجه نحو مركز الأرض.':'Field strength g: the force on each 1 kg here, pointing toward Earth’s centre.'
   }[part]);
   set('rRe',nf(kit.P.rRe,2)+' Rₑ');
   set('g',`g = ${K.gDisp}  (r = ${sciS(K.r,2)} m)`);
   return {rRe:{now:kit.P.rRe,min:1.00,max:5.00}};
  },
  step(k,dir){
   if(k==='rRe'){
    const nr=+(clamp(kit.P.rRe+dir*0.25,1.00,5.00)).toFixed(2);
    setKitParams(hostSel,specId,kit,{rRe:nr});
   }
  }
 };
}
function makeFldModule(is2d){
 const hostSel=is2d?'#p-field':'#p-field3d',specId=is2d?'field':'field3d';
 const geom={cx:200,cy:180,RePx:80,rMaxPx:170,px:280,py:160};
 let board=null,card3d=null;
 return {
  init(){return {t:0,ang:.32,dragR:null,dragging:false}},
  ownsPointer(S){return !!S.dragging},
  sync(S,P,set){if(S.dragR!=null){set('rRe',S.dragR);S.dragR=null}},
  step(dt,P,S){S.t+=dt},
  readout(S,P,L){
   if(L!==gravLang)syncLanguage(L,specId);
   const kit=KITS[specId];
   enhanceFld(hostSel,specId,is2d,kit,L);
   const A=ar(L),K=fldCalc(P);
   return [
    roRow('field strength','شدة المجال','g',K.gDisp,L),
    roRow('distance from centre','البُعد عن المركز','r',nf(P.rRe,2)+' Rₑ ('+sciS(K.r,2)+' m)',L),
    roRow('direction','الاتجاه','',A?'نحو مركز الأرض':'toward Earth’s centre',L)
   ];
  },
  draw2d(x,V,C,S,P,hi){
   drawFld2DScene(x,V,C,S,P,hi,geom,is2d);
   if(is2d){
    const host=$(hostSel),kit=KITS[specId];
    if(host&&kit){
     if(!board){
      const cc=fldCardCfg(hostSel,specId,kit);
      board=createTapBoard(host,specId,{
       dragParts:['probe'],
       parts:[
        {id:'arrow',tag:'circle',stroke:true,aria:{en:'Field arrow: tap to see field strength g',ar:'سهم المجال: انقر لمعرفة شدة المجال g'}},
        {id:'probe',tag:'circle',aria:{en:'Field probe: tap to change distance or drag outward',ar:'مجس المجال: انقر لتغيير البُعد أو اسحبه للخارج'}}
       ],
       knob:{
        id:'fld-r',tapPart:'probe',axis:'xy',min:1.00,max:5.00,color:'#f59e0b',
        onDrag(e,rect){
         const k=SimKit.viewScale(e.currentTarget),px=(e.clientX-rect.left)/k,py=(e.clientY-rect.top)/k;
         const dx=px-geom.cx,dy=geom.cy-py;
         kit.state.ang=Math.atan2(dy,dx);
         const nr=+(clamp(fldPxToR(Math.hypot(dx,dy),geom.RePx,geom.rMaxPx),1.00,5.00)).toFixed(2);
         setKitParams(hostSel,specId,kit,{rRe:nr});
        },
        onKey(dir,shift){
         const step=shift?0.25:0.10;
         const nr=dir==='min'?1.00:dir==='max'?5.00:+(clamp(kit.P.rRe+dir*step,1.00,5.00)).toFixed(2);
         setKitParams(hostSel,specId,kit,{rRe:nr});
        }
       },
       buildCard:cc.buildCard,refreshCard:cc.refreshCard,step:cc.step
      });
     }
     if(board){
      board.syncBox();
      /* Tappable field-arrow band spanning from Earth's surface outward across the field arrow rings */
      const midR=(geom.RePx+geom.rMaxPx)*.54,bandW=Math.max(44,(geom.rMaxPx-geom.RePx)*.82);
      board.setPart('arrow',{cx:geom.cx.toFixed(1),cy:geom.cy.toFixed(1),r:midR.toFixed(1),fill:'none',stroke:'transparent','stroke-width':bandW.toFixed(1)});
      board.setPart('probe',{cx:geom.px.toFixed(1),cy:geom.py.toFixed(1),r:24});
      const kx=geom.px+Math.cos(S.ang)*24,ky=geom.py-Math.sin(S.ang)*24;
      board.placeKnob(kx,ky,(-S.ang*180/Math.PI),P.rRe,nf(P.rRe,2)+' Rₑ',tr(gravLang,'Probe distance r','بُعد المجس r'),'#f59e0b');
      board.refreshCard();
     }
    }
   }
  },
  three:is2d?null:{
   fov:()=>45,
   build(TH,sc){
    lights(TH,sc);const g=GFL;
    g.R=0.82;
    g.stars=makeStars3D(TH,180,36);sc.add(g.stars);
    g.earth=makeEarth3D(TH,g.R);sc.add(g.earth);
    const hitM=mkHitMat(TH);
    g.fArrows=[];
    [[1.48,12,0x0a6a88],[2.40,12,0x2b8cbe],[3.50,12,0x64a6bd]].forEach(([rr,cnt,hex])=>{
     const len=Math.max(.15,g.R*.82/(rr*rr)*1.85);
     for(let i=0;i<cnt;i++){
      const a=(i/cnt)*TAU,ux=Math.cos(a),uy=Math.sin(a);
      const arw=new TH.ArrowHelper(new TH.Vector3(-ux,-uy,0),new TH.Vector3(ux*rr*g.R,uy*rr*g.R,0),len,hex,Math.min(.14,len*.38),Math.min(.10,len*.26));
      arw.userData.part='arrow';arw.line.raycast=()=>{};
      const hCyl=new TH.Mesh(new TH.CylinderGeometry(.16,.16,Math.max(.36,len+.15),8),hitM);
      hCyl.position.y=len*.5;arw.add(hCyl);
      sc.add(arw);g.fArrows.push({arw,rr});
     }
    });
    [[0,0,1.55],[0,0,-1.55],[0,0,2.55],[0,0,-2.55]].forEach(([x,y,z])=>{
     const rr=Math.abs(z),len=Math.max(.16,g.R*.82/(rr*rr)*1.85),sg=z>0?-1:1;
     const arw=new TH.ArrowHelper(new TH.Vector3(0,0,sg),new TH.Vector3(0,0,z*g.R),len,0x2b8cbe,.13,.09);
     arw.userData.part='arrow';arw.line.raycast=()=>{};
     const hCyl=new TH.Mesh(new TH.CylinderGeometry(.16,.16,Math.max(.36,len+.15),8),hitM);
     hCyl.position.y=len*.5;arw.add(hCyl);
     sc.add(arw);g.fArrows.push({arw,rr});
    });
    g.probe=new TH.Group();g.probe.userData.part='probe';
    const body=new TH.Mesh(new TH.SphereGeometry(.125,20,16),new TH.MeshStandardMaterial({color:0xf59e0b,emissive:0x451a03,metalness:.45,roughness:.28}));
    const ring=new TH.Mesh(new TH.TorusGeometry(.17,.018,10,24),new TH.MeshStandardMaterial({color:0xfef3c7,metalness:.5,roughness:.3}));
    const pHit=new TH.Mesh(new TH.SphereGeometry(.32,12,10),hitM);
    g.probe.add(body,ring,pHit);sc.add(g.probe);
    g.aG=new TH.ArrowHelper(new TH.Vector3(-1,0,0),new TH.Vector3(),.8,0xd9534f,.18,.13);g.aG.userData.part='arrow';g.aG.line.raycast=()=>{};
    g.rLine=polyLine(TH,0xf59e0b,2,.55);
    g.lG=label3(TH,'g = 9.8 N/kg','#d9534f',.28);
    sc.add(g.aG,g.rLine,g.lG);
   },
   update(TH,S,P,C){
    const g=GFL,dark=C.dark,K=fldCalc(P),bg=dark?'rgba(15,24,34,.88)':'rgba(255,255,255,.92)';
    g.stars.visible=dark;
    const px=Math.cos(S.ang)*P.rRe*g.R,py=Math.sin(S.ang)*P.rRe*g.R;
    g.probe.position.set(px,py,0);
    g.probe.scale.setScalar(0.88+Math.cbrt(P.mp)*.10);
    const ux=Math.cos(S.ang),uy=Math.sin(S.ang);
    const gLen=Math.max(.18,Math.min(1.05,(K.g/9.8)*.92));
    g.aG.setColor(new TH.Color(dark?0xff7b73:0xd9534f));
    setArrow(TH,g.aG,px,py,.02,-ux,-uy,gLen,0);
    setLine(g.rLine,[[0,0,0],[px,py,0]]);
    relabel(g.lG,'g = '+K.gDisp,dark?'#ff8a80':'#c0392b',bg);
    g.lG.position.set(px+ux*.35,py+uy*.35+.24,.08);
    if(card3d)card3d.refreshCard();
   },
   tap(id,S,P,info){
    const host=$(hostSel),kit=KITS[specId];if(!host||!kit)return;
    if(!card3d)card3d=create3DCard(host,specId,fldCardCfg(hostSel,specId,kit));
    if(!id){card3d.closeCard();return}
    card3d.openCard(id,info.x,info.y);
   },
   observer(){return {pos:[0,.25,9.0],look:[0,0,0]}},
   zoom(S,P){
    const R=.82,px=Math.cos(S.ang)*P.rRe*R,py=Math.sin(S.ang)*P.rRe*R;
    return {pos:[px*.6,py*.6+.2,4.2],look:[px*.5,py*.5,0]};
   },
   ride(S,P){
    const R=.82,px=Math.cos(S.ang)*P.rRe*R,py=Math.sin(S.ang)*P.rRe*R;
    return {pos:[px*1.12,py*1.12,.38],look:[0,0,0]};
   }
  }
 };
}
const FLD_PARAMS=[
 {id:'rRe',hero:true,label:{en:'Probe distance r',ar:'بُعد المجس '+LRI('r')},min:1.00,max:5.00,step:.01,value:1.00,fmt:v=>(+v).toFixed(2)+' Rₑ'},
 {id:'mp',label:{en:'Probe mass m',ar:'كتلة المجس '+LRI('m')},min:1,max:20,step:1,value:2,fmt:v=>v+' kg'}
];
const FLD_ELEMENTS=[
 {id:'arrows',label:{en:'Inward field arrows',ar:'أسهم المجال نحو المركز'},note:{en:'Every gravitational field vector points toward Earth’s centre, showing the direction a mass placed there would accelerate.',ar:'يشير كل سهم في مجال الجاذبية نحو مركز الأرض، موضحًا اتجاه القوة والتسارع لأي كتلة توضع في تلك النقطة.'}},
 {id:'probe',label:{en:'Draggable field probe',ar:'مجس المجال القابل للسحب'},note:{en:'Drag the gold probe directly in the scene! Field strength g = Fg/m = GmE/r² is about 9.8 N/kg at the surface and does not depend on the probe’s mass m.',ar:isoAr('اسحب المجس الذهبي مباشرة في المشهد! شدة المجال g = Fg/m = GmE/r² تساوي نحو 9.8 N/kg عند السطح ولا تعتمد على كتلة المجس.','ar')}}
];
const FLD_BEATS=[
 {label:{en:'At Earth’s surface: g ≈ 9.8 N/kg',ar:isoAr('عند سطح الأرض: g ≈ 9.8 N/kg','ar')},cam:'observer',reset:true,set:{rRe:1.00,mp:2},play:true,focus:'probe',
  caption:{en:'Earth surrounds itself with a gravitational field g = GmE/r² pointing toward Earth’s centre. At the surface (r = Rₑ = 6.38 × 10⁶ m), g ≈ 9.8 N/kg. Try dragging the gold probe outward!',ar:isoAr('تحيط الأرض نفسها بمجال جاذبية g = GmE/r² يتجه نحو مركزها. عند السطح (r = Rₑ = 6.38 × 10⁶ m) تكون g ≈ 9.8 N/kg. جرّب سحب المجس الذهبي للخارج!','ar')}},
 {label:{en:'Out at 2 Rₑ: field drops to ¼ (≈ 2.45 N/kg)',ar:isoAr('عند 2 Rₑ: يهبط المجال إلى الربع (≈ 2.45 N/kg)','ar')},cam:'observer',reset:false,set:{rRe:2.00,mp:2},play:true,focus:'arrows',
  caption:{en:'Drag the probe to r = 2.00 Rₑ from Earth’s centre (one Earth radius above the surface). Because r is squared, g drops to ¼ of 9.8 N/kg ≈ 2.45 N/kg!',ar:isoAr('اسحب المجس إلى r = 2.00 Rₑ من مركز الأرض (أي ارتفاع 1 Rₑ فوق السطح). لأن r مربّعة، تهبط g إلى ربع قيمتها أي نحو 2.45 N/kg!','ar')}},
 {label:{en:'Out at 3 Rₑ: field drops to 1/9 (≈ 1.09 N/kg)',ar:isoAr('عند 3 Rₑ: يهبط المجال إلى التُّسع (≈ 1.09 N/kg)','ar')},cam:'observer',reset:false,set:{rRe:3.00,mp:2},play:true,focus:'arrows',
  caption:{en:'At r = 3.00 Rₑ (1.91 × 10⁷ m from Earth’s centre), the field arrows are much shorter: g = 9.8 ÷ 9 ≈ 1.09 N/kg.',ar:isoAr('عند r = 3.00 Rₑ (أي 1.91 × 10⁷ m من مركز الأرض) تصبح أسهم المجال أقصر بكثير: g = 9.8 ÷ 9 ≈ 1.09 N/kg.','ar')}},
 {label:{en:'Heavier probe: Fg grows, g stays the same!',ar:isoAr('مجس أثقل: تزداد Fg وتبقى g ثابتة!','ar')},cam:'zoom',reset:false,set:{rRe:1.50,mp:10},play:true,focus:'probe',
  caption:{en:'Make the probe 5× heavier (10 kg at r = 1.50 Rₑ). Force Fg = mg becomes 5× larger, so g = Fg/m = GmE/r² stays 4.35 N/kg — g measures Earth’s field at that spot!',ar:isoAr('اجعل كتلة المجس أكبر 5 مرات (10 kg عند r = 1.50 Rₑ). تزداد القوة Fg = mg خمس مرات، فتبقى g = Fg/m = GmE/r² مساوية لـ 4.35 N/kg دون تغيير!','ar')}}
];
const FLD3D_SPEC={id:'field3d',lang:'en',cam:'observer',title:SCREEN_TITLES.field3d,ui:{en:{ride:'From the probe'},ar:{ride:'من موقع المجس'}},
 alt:{en:'3D Earth surrounded by inward gravitational field arrows and a draggable gold probe measuring g = GmE/r².',ar:'الأرض ثلاثية الأبعاد محاطة بأسهم مجال الجاذبية ومجس ذهبي قابل للسحب لقياس g = GmE/r².'},
 params:FLD_PARAMS,elements:FLD_ELEMENTS,beats:FLD_BEATS,module:makeFldModule(false)};
const FLD2D_SPEC={id:'field',lang:'en',no3d:true,title:SCREEN_TITLES.field,
 alt:{en:'Flat 2D map of Earth’s inward gravitational field arrows with a draggable round handle on the probe.',ar:'خريطة ثنائية الأبعاد لأسهم مجال الجاذبية الأرضية مع مقبض دائري قابل للسحب على المجس.'},
 params:FLD_PARAMS,elements:[],beats:[],module:makeFldModule(true)};

function bindProbeDrag3D(){
 const kit=KITS.field3d;if(!kit||kit.__bound)return;kit.__bound=true;
 const el=kit.el;let pid=null,startX=0,startY=0,moved=false;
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
 const stopDrag=()=>{kit.state.dragging=false;pid=null;moved=false};
 el.addEventListener('pointerdown',e=>{
  if(tab!=='field3d'||!kit.is3d)return;
  if(e.target.closest&&e.target.closest('.grav-card'))return;
  const h=ray3d(e);if(!h||!h.hit)return;
  e.stopImmediatePropagation();e.preventDefault();
  pid=e.pointerId;startX=e.clientX;startY=e.clientY;moved=false;
  kit.state.dragging=true;try{el.setPointerCapture(pid)}catch(_){}
 },true);
 el.addEventListener('pointermove',e=>{
  if(!kit.state.dragging||e.pointerId!==pid)return;
  e.stopImmediatePropagation();
  if(!moved){
   if(Math.hypot(e.clientX-startX,e.clientY-startY)<5)return;
   moved=true;
   if(TAP_BOARDS.field3d)TAP_BOARDS.field3d.closeCard();
  }
  const h=ray3d(e);if(!h)return;
  kit.state.ang=h.ang;
  kit.state.dragR=+(clamp(h.rRe,1.00,5.00)).toFixed(2);
 },true);
 ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,e=>{
  if(pid==null||e.pointerId!==pid)return;
  const wasTap=ev==='pointerup'&&!moved&&Math.hypot(e.clientX-startX,e.clientY-startY)<5;
  stopDrag();
  if(wasTap&&FLD3D_SPEC.module.three&&FLD3D_SPEC.module.three.tap){
   FLD3D_SPEC.module.three.tap('probe',kit.state,kit.P,{x:e.clientX,y:e.clientY,host:$('#p-field3d'),scene:el,lang:gravLang});
  }
 },true));
 addEventListener('blur',stopDrag);
}

/* =========================================================
   CHALLENGE (10 randomized bilingual GEN questions)
   ========================================================= */
let chalRenderedLang='en';
const cTr=(e,a)=>chalLang==='ar'?isoAr(a,'ar'):e;
const uOpt=(r,w,u,f)=>{const o=uniq(r,w,u,f);return chalLang==='ar'?o.map(LRI):o};
const GEN=[
 /* 1. Newton's law of universal gravitation Fg = Gm₁m₂/r² */
 ()=>{const m1=pick([7.26,10.0,15.0,20.0]),m2=pick([7.26,12.0,25.0,40.0]),r=pick([0.25,0.30,0.40,0.50]);
  const F=G_CONST*m1*m2/(r*r),f=v=>sciS(v,2);
  return [cTr(`Two lead spheres of masses ${m1} kg and ${m2} kg have their centres ${r.toFixed(2)} m apart. What is the gravitational force Fg between them? (G = 6.67 × 10⁻¹¹ N·m²/kg²)`,
              `كرتان من الرصاص كتلتاهما ${m1} kg و ${m2} kg والمسافة بين مركزيهما ${r.toFixed(2)} m. ما مقدار قوة التجاذب الكتلي Fg بينهما؟ (G = 6.67 × 10⁻¹¹ N·m²/kg²)`),
   uOpt(F,[G_CONST*m1*m2/r,G_CONST*m1*m2*r*r,G_CONST*(m1+m2)/(r*r)],' N',f),0,
   cTr(`Fg = Gm₁m₂ ÷ r² = (6.67 × 10⁻¹¹ × ${m1} × ${m2}) ÷ (${r.toFixed(2)})² = ${f(F)} N (remember to square r!).`,
       `Fg = Gm₁m₂ ÷ r² = (6.67 × 10⁻¹¹ × ${m1} × ${m2}) ÷ (${r.toFixed(2)})² = ${f(F)} N (لا تنسَ تربيع المسافة r!).`)]},
 /* 2. Proportional reasoning */
 ()=>{const F0=pick([12,18,24,36,48]),km=pick([1,2,3]),kr=pick([2,3]);
  const Fnew=F0*km/(kr*kr),f=v=>nf(v,2);
  const mEn=km===1?'kept the same':`multiplied by ${km}`,mAr=km===1?'ثابتتين':`ضُربت إحداهما في ${km}`;
  return [cTr(`Two masses attract each other with a gravitational force of ${F0} N. If the masses are ${mEn} and the distance between their centres is multiplied by ${kr}, what is the new gravitational force?`,
              `تتجاذب كتلتان بقوة جاذبية مقدارها ${F0} N. إذا بقيت الكتلتان ${mAr} وضُربت المسافة بين مركزيهما في ${kr}، فما مقدار قوة التجاذب الجديدة؟`),
   uOpt(Fnew,[F0*km/kr,F0*km*kr*kr,F0*(km*km)/(kr*kr)],' N',f),0,
   cTr(`Fg ∝ m₁m₂ ÷ r²: multiplying m₁ by ${km} and r by ${kr} changes Fg by ${km} ÷ ${kr}² = ${km}/${kr*kr}, giving ${F0} × ${km} ÷ ${kr*kr} = ${f(Fnew)} N.`,
       `بما أن Fg ∝ m₁m₂ ÷ r²، تتغير القوة بمعامل ${km} ÷ ${kr}² = ${km}/${kr*kr}، فتصبح ${F0} × ${km} ÷ ${kr*kr} = ${f(Fnew)} N.`)]},
 /* 3. Equal and opposite forces */
 ()=>{const mSmall=pick([4,6,8,10]),mult=pick([2,3,4,5]),mBig=mSmall*mult,F=pick([2.4,3.9,5.0,7.5]);
  const rTxt=`${F.toFixed(1)} × 10⁻⁸ N`,w1=`${(F/mult).toFixed(2)} × 10⁻⁸ N`,w2=`${(F*mult).toFixed(1)} × 10⁻⁸ N`,w3=`${(F/(mult*mult)).toFixed(2)} × 10⁻⁸ N`;
  const opts=[rTxt,w1,w2,w3].map(s=>chalLang==='ar'?LRI(s):s);
  return [cTr(`Sphere A (${mBig} kg) is ${mult} times as massive as Sphere B (${mSmall} kg). Sphere A pulls on Sphere B with a gravitational force of ${rTxt}. With what gravitational force does Sphere B pull back on Sphere A?`,
              `كتلة الكرة A (${mBig} kg) تساوي ${mult} أمثال كتلة الكرة B (${mSmall} kg). تجذب الكرة A الكرة B بقوة ${rTxt}. ما مقدار القوة التي تجذب بها الكرة B الكرة A؟`),
   opts,0,
   cTr(`Gravitational forces between two objects are always equal in magnitude and opposite in direction (Fg = Gm₁m₂/r²): Sphere B pulls Sphere A with the exact same ${rTxt}.`,
       `قوتا التجاذب بين جسمين متساويتان في المقدار ومتعاكستان في الاتجاه دائمًا (Fg = Gm₁m₂/r²): تجذب B الكرة A بنفس المقدار ${rTxt}.`)]},
 /* 4. Orbital radius r = Rₑ + h */
 ()=>{const hKm=pick([225,420,620,850,1220]),rM=RE+hKm*1e3,f=v=>sciS(v,2);
  return [cTr(`A satellite orbits ${hKm} km above Earth's surface (Earth's radius Rₑ = 6.38 × 10⁶ m). What orbital radius r in meters must you substitute into v = √(GmE/r)?`,
              `يدور قمر صناعي على ارتفاع ${hKm} km فوق سطح الأرض (نصف قطر الأرض Rₑ = 6.38 × 10⁶ m). ما قيمة نصف القطر المداري r بالمتر التي يجب تعويضها في v = √(GmE/r)؟`),
   uOpt(rM,[hKm*1e3,RE+hKm,RE-hKm*1e3],' m',f),0,
   cTr(`Convert altitude ${hKm} km = ${sciS(hKm*1e3,2)} m and add Earth's radius: r = Rₑ + h = 6.38 × 10⁶ + ${sciS(hKm*1e3,2)} = ${f(rM)} m.`,
       `حوّل الارتفاع ${hKm} km = ${sciS(hKm*1e3,2)} m وأضفه لنصف قطر الأرض: r = Rₑ + h = 6.38 × 10⁶ + ${sciS(hKm*1e3,2)} = ${f(rM)} m.`)]},
 /* 5. Orbital speed v = √(GmE/r) */
 ()=>{const hKm=pick([225,400,600,1000,1620]),rM=hKm===225?6.60e6:(RE+hKm*1e3),v=Math.sqrt(GM/rM),f=x=>sciS(x,2);
  const vAltOnly=Math.sqrt(GM/(hKm*1e3)),vLeftKm=Math.sqrt(GM/(RE_KM+hKm)),vNoSqrt=GM/(rM*rM)*1e3;
  return [cTr(`A satellite moves in a circular orbit ${hKm} km above Earth's surface (Rₑ = 6.38 × 10⁶ m, mE = 5.97 × 10²⁴ kg). What is its orbital speed v?`,
              `يتحرك قمر صناعي في مدار دائري على ارتفاع ${hKm} km فوق سطح الأرض (Rₑ = 6.38 × 10⁶ m, mE = 5.97 × 10²⁴ kg). ما سرعته المدارية v؟`),
   uOpt(v,[vAltOnly,vLeftKm,vNoSqrt],' m/s',f),0,
   cTr(`First find r from Earth's centre: r = Rₑ + h ≈ ${sciS(rM,2)} m. Then v = √(GmE ÷ r) = ${f(v)} m/s.`,
       `أوجد أولًا r من مركز الأرض: r = Rₑ + h ≈ ${sciS(rM,2)} m. ثم v = √(GmE ÷ r) = ${f(v)} m/s.`)]},
 /* 6. Orbital period T in seconds */
 ()=>{const rKm=pick([6600,6700,8000,10000,12000]),rM=rKm*1e3,T=TAU*Math.sqrt((rM*rM*rM)/GM),f=x=>sciS(x,2);
  const tUsedR2=TAU*Math.sqrt((rM*rM)/GM),tLeftKm=TAU*Math.sqrt((rKm*rKm*rKm)/GM),tNo2Pi=Math.sqrt((rM*rM*rM)/GM);
  return [cTr(`A satellite circles Earth at an orbital radius of r = ${sciS(rKm,2)} km from Earth's centre (mE = 5.97 × 10²⁴ kg). What is its orbital period T in seconds?`,
              `يدور قمر صناعي حول الأرض بنصف قطر مداري r = ${sciS(rKm,2)} km من مركز الأرض (mE = 5.97 × 10²⁴ kg). ما زمنه الدوري T بالثواني؟`),
   uOpt(T,[tUsedR2,tLeftKm,tNo2Pi],' s',f),0,
   cTr(`Convert r to meters (${sciS(rM,2)} m) and cube r inside the root: T = 2π√(r³ ÷ GmE) = ${f(T)} s (do not use r² or leave km un-converted!).`,
       `حوّل r إلى متر (${sciS(rM,2)} m) وكعّب r³ تحت الجذر: T = 2π√(r³ ÷ GmE) = ${f(T)} s.`)]},
 /* 7. Orbital period in minutes */
 ()=>{const hKm=pick([500,1000,1620,2620]),rM=RE+hKm*1e3,Tmin=(TAU*Math.sqrt((rM*rM*rM)/GM))/60,f=x=>sciCh(x,2);
  const wAltOnly=(TAU*Math.sqrt(Math.pow(hKm*1e3,3)/GM))/60,wUsedR2=(TAU*Math.sqrt((rM*rM)/GM))/60,wSec=TAU*Math.sqrt((rM*rM*rM)/GM);
  return [cTr(`A weather satellite orbits at an altitude of ${hKm} km above Earth's surface (Rₑ = 6.38 × 10⁶ m, mE = 5.97 × 10²⁴ kg). How many minutes does one full orbit take?`,
              `يدور قمر أرصاد جوية على ارتفاع ${hKm} km فوق سطح الأرض (Rₑ = 6.38 × 10⁶ m, mE = 5.97 × 10²⁴ kg). كم دقيقة يستغرق لإتمام دورة كاملة؟`),
   uOpt(Tmin,[wAltOnly,wUsedR2,wSec],' min',f),0,
   cTr(`r = 6.38 × 10⁶ + ${(hKm/1e3).toFixed(2)} × 10⁶ = ${sciS(rM,2)} m. Then T = 2π√(r³ ÷ GmE) ÷ 60 ≈ ${f(Tmin)} min.`,
       `r = Rₑ + h = ${sciS(rM,2)} m، ومنها T = 2π√(r³ ÷ GmE) ÷ 60 ≈ ${f(Tmin)} min.`)]},
 /* 8. Gravitational field strength g at altitude h */
 ()=>{const hKm=pick([1620,3190,4620,6380]),rM=RE+hKm*1e3,g=GM/(rM*rM),f=x=>sciCh(x,2);
  const wAlt=GM/Math.pow(hKm*1e3,2),wNoSq=GM/rM,wKm=GM/Math.pow(RE_KM+hKm,2);
  return [cTr(`What is Earth's gravitational field strength g at an altitude of ${hKm} km above Earth's surface? (Rₑ = 6.38 × 10⁶ m, mE = 5.97 × 10²⁴ kg)`,
              `ما شدة مجال الجاذبية الأرضية g على ارتفاع ${hKm} km فوق سطح الأرض؟ (Rₑ = 6.38 × 10⁶ m, mE = 5.97 × 10²⁴ kg)`),
   uOpt(g,[wAlt,wNoSq,wKm],' N/kg',f),0,
   cTr(`Measure r from Earth's centre in meters: r = 6.38 × 10⁶ + ${sciS(hKm*1e3,2)} = ${sciS(rM,2)} m. Then g = GmE ÷ r² ≈ ${f(g)} N/kg.`,
       `قِس r من مركز الأرض بالمتر: r = Rₑ + h = ${sciS(rM,2)} m، ثم g = GmE ÷ r² ≈ ${f(g)} N/kg.`)]},
 /* 9. Inverse-square field g at altitude n·Rₑ */
 ()=>{const nAlt=pick([1,2,3]),rMult=nAlt+1,g0=9.8,g=g0/(rMult*rMult),f=x=>nf(x,2);
  const wAltAsR=nAlt===1?g0*0.5:g0/(nAlt*nAlt),wNoSq=g0/rMult,wMult=g0*rMult;
  return [cTr(`At Earth's surface (1 Rₑ from Earth's centre), g = 9.8 N/kg. What is g at an altitude of ${nAlt} Rₑ ABOVE Earth's surface?`,
              `عند سطح الأرض (على بُعد 1 Rₑ من المركز) تكون g = 9.8 N/kg. كم تبلغ g على ارتفاع ${nAlt} Rₑ فوق سطح الأرض؟`),
   uOpt(g,[wAltAsR,wNoSq,wMult],' N/kg',f),0,
   cTr(`An altitude of ${nAlt} Rₑ above the surface means r = 1 Rₑ + ${nAlt} Rₑ = ${rMult} Rₑ from Earth's centre! So g = 9.8 ÷ ${rMult}² = ${f(g)} N/kg.`,
       `الارتفاع ${nAlt} Rₑ فوق السطح يعني أن البُعد عن المركز هو r = 1 Rₑ + ${nAlt} Rₑ = ${rMult} Rₑ! إذن g = 9.8 ÷ ${rMult}² = ${f(g)} N/kg.`)]},
 /* 10. Satellite mass independence */
 ()=>{const mSat=pick([350,500,800,1200]),k=pick([2,3,4]),v0=pick([7.77,7.50,6.80,3.07]),f=x=>nf(x,2);
  return [cTr(`A ${mSat} kg satellite moves in a circular orbit around Earth at speed ${v0.toFixed(2)} km/s. A second satellite of mass ${mSat*k} kg (${k}× heavier) is placed in the exact same circular orbit. What orbital speed must it have?`,
              `قمر صناعي كتلته ${mSat} kg يدور في مدار دائري حول الأرض بسرعة ${v0.toFixed(2)} km/s. وُضع قمر صناعي ثانٍ كتلته ${mSat*k} kg (أثقل بـ ${k} مرات) في نفس المدار الدائري تمامًا. ما السرعة المدارية اللازمة له؟`),
   uOpt(v0,[v0*Math.sqrt(k),v0/Math.sqrt(k),v0*k],' km/s',f),0,
   cTr(`In v = √(GmE/r), the satellite's own mass cancels out! Any satellite at the same orbital radius r around Earth travels at ${v0.toFixed(2)} km/s.`,
       `في المعادلة v = √(GmE/r) تُختصر كتلة القمر الصناعي تمامًا! أي قمر صناعي في نفس المدار r له نفس السرعة ${v0.toFixed(2)} km/s.`)]}
];

function syncChalUI(){
 const A=chalLang==='ar',box=$('#chalBox');
 if(box){box.setAttribute('dir',A?'rtl':'ltr');box.setAttribute('lang',A?'ar':'en')}
 const h=$('#chalH2'),b=$('#qLang'),nx=$('#qNext'),sc=$('#score');
 if(h)h.textContent=A?'التحدي':'Challenge';
 if(b){b.textContent=A?'English':'عربي';b.setAttribute('lang',A?'en':'ar')}
 if(nx)nx.textContent=A?'السؤال التالي':'Next question';
 if(sc)sc.textContent=A?'النتيجة '+score+' من '+tries:'Score '+score+' / '+tries;
}
if($('#qLang'))$('#qLang').onclick=()=>syncLanguage(chalLang==='en'?'ar':'en','chal');
if($('#qOpts'))$('#qOpts').addEventListener('click',()=>{
 if(chalLang!=='ar'||!answered)return;
 const sc=$('#score'),st=$('#qStatus');
 if(sc)sc.textContent='النتيجة '+score+' من '+tries;
 if(st)st.textContent=st.textContent.replace(/^Correct\. /,'صحيح. ').replace(/^Not quite\. /,'ليس تمامًا. ');
});

/* ---------- Screen registry, reset, topbar a11y, draw & start ---------- */
const SCREENS=[
 ['law3d','__grLaw3d',LAW3D_SPEC,'#p-law3d',null],
 ['law','__grLaw',LAW2D_SPEC,'#p-law',null],
 ['cannon3d','__grCannon3d',CAN3D_SPEC,'#p-cannon3d',null],
 ['cannon','__grCannon',CAN2D_SPEC,'#p-cannon',null],
 ['sat3d','__grSat3d',SAT3D_SPEC,'#p-sat3d',null],
 ['sat','__grSat',SAT2D_SPEC,'#p-sat',null],
 ['field3d','__grField3d',FLD3D_SPEC,'#p-field3d',bindProbeDrag3D],
 ['field','__grField',FLD2D_SPEC,'#p-field',null]
];
window.__gravReset=function(){
 const kit=KITS[tab];
 if(kit){
  if(tab.endsWith('3d')){kit.goBeat(0)}
  else{
   const defaults={law:{m1:7.26,m2:7.26,r:0.30},cannon:{v0:3.00},sat:{h:225,spd:2},field:{rRe:1.00,mp:2}}[tab];
   if(tab==='law')kit.state.ref=null;
   if(tab==='sat')kit.state.freefall=false;
   if(tab==='cannon'){kit.state.__noAutoFire=true;setKitParams('#p-'+tab,tab,kit,defaults);kit.state.__noAutoFire=false;canFire(kit.state,3.00,false);kit.play(true)}
   else if(defaults)setKitParams('#p-'+tab,tab,kit,defaults);
  }
 }else if(tab==='chal'){score=0;tries=0;syncChalUI();nextQ()}
};
window.__gravScreen=function(id){
 Object.values(TAP_BOARDS).forEach(tb=>{if(tb)tb.closeCard(false)});
 syncChromeLang(gravLang);
 if(id==='chal'&&chalRenderedLang!==chalLang){lastG=-1;nextQ();chalRenderedLang=chalLang}
 if(viewSwitch)viewSwitch.mount();
};

function drawAll(){
 if(!C.ink)readColors();
 SCREENS.forEach(([t,winKey,sp,sel,bind])=>{
  if(tab===t){
   if(!KITS[t]){
    sp.lang=gravLang;
    const kit=SimKit.mount($(sel),sp);
    KITS[t]=kit;window[winKey]=kit;
    if(bind)bind();
   }
   KITS[t].setActive(true);
  }else if(KITS[t]){
   KITS[t].setActive(false);
  }
 });
 syncChromeLang(gravLang);
}
function syncTopbarA11y(){
 const fsB=$('[data-tool="fs"]'),thB=$('[data-tool="theme"]');
 if(fsB&&!fsB.getAttribute('aria-label'))fsB.setAttribute('aria-label','Full screen');
 if(thB){const sp=thB.querySelector('span');thB.setAttribute('aria-label',(sp&&sp.textContent.trim())||'Toggle dark or light theme')}
}
const thTool=$('[data-tool="theme"]');if(thTool)thTool.addEventListener('click',()=>setTimeout(()=>{syncTopbarA11y();syncChromeLang(gravLang)},20));
addEventListener('resize',drawAll);
readColors();nextQ();themeLabel();syncTopbarA11y();drawAll();

/* VIEW SWITCH (Mr Khaled, Dec 19): one page per topic. Each topic shows ONE view at a time, 2D or 3D,
   with a 2D/3D switch on the view and in full screen. The lab still has a screen for each view
   (so old links like #law keep working), but the bar shows one button per topic. */
var viewSwitch=(()=>{
 const to2={law3d:'law',cannon3d:'cannon',sat3d:'sat',field3d:'field'};
 const to3={law:'law3d',cannon:'cannon3d',sat:'sat3d',field:'field3d'};
 const KEY='grav:view',root=document.documentElement,t=(en,arb)=>tr(gravLang,en,arb);
 let mode='3d';try{mode=localStorage.getItem(KEY)==='2d'?'2d':'3d'}catch(e){}
 const screen=()=>root.dataset.screen||'';
 const save=v=>{mode=v;try{localStorage.setItem(KEY,v)}catch(e){}};
 const isFull=()=>!!(document.fullscreenElement||document.querySelector('.screen.sk-expanded')||root.classList.contains('gr-full'));
 function fireResize(){
  requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
  setTimeout(()=>window.dispatchEvent(new Event('resize')),120);
 }
 function pill(){
  const g=document.createElement('div');g.className='gr-view';g.setAttribute('role','group');
  g.innerHTML='<button type="button" data-view="2d">2D</button><button type="button" data-view="3d">3D</button>';
  g.addEventListener('pointerdown',e=>e.stopPropagation());
  g.addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)go(b.dataset.view)});
  return g;
 }
 function fullButton(){
  const b=document.createElement('button');b.type='button';b.className='gr-full-btn';
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg><span></span>';
  b.addEventListener('pointerdown',e=>e.stopPropagation());
  b.onclick=()=>{if(isFull())leave();else enter2d()};
  return b;
 }
 function stage(){return document.querySelector('.screen[data-mode="2d"]:not([hidden]) .play')}
 function enter2d(){
  const st=stage();if(!st)return;
  root.classList.add('gr-full');st.classList.add('gr-full-on');
  if(document.fullscreenEnabled&&st.requestFullscreen)st.requestFullscreen().catch(()=>{});
  label();fireResize();
 }
 async function leave(){
  if(document.fullscreenElement){try{await document.exitFullscreen()}catch(e){}}
  document.querySelectorAll('dialog[open]').forEach(d=>{if(d.querySelector('.screen.sk-expanded'))d.close()});
  root.classList.remove('gr-full');document.querySelectorAll('.gr-full-on').forEach(e=>e.classList.remove('gr-full-on'));
  label();fireResize();
 }
 async function go(v){
  const cur=screen(),next=v==='2d'?to2[cur]||(to3[cur]&&cur):to3[cur]||(to2[cur]&&cur);
  save(v);if(!next||next===cur){label();return}
  const full=isFull();
  if(full)await leave();
  if(location.hash.slice(1)!==next)location.hash=next;
  await new Promise(r=>setTimeout(r,100));
  mount();
  if(full){
   if(v==='3d')document.querySelector('.screen:not([hidden]) .sk-expand')?.click();
   else enter2d();
  }
  label();
 }
 function label(){
  const cur=screen();
  if(to2[cur])save('3d');else if(to3[cur])save('2d');
  document.querySelectorAll('.gr-view').forEach(g=>{
   g.setAttribute('aria-label',t('View','العرض'));
   g.querySelectorAll('[data-view]').forEach(b=>{
    const on=b.dataset.view===mode;b.setAttribute('aria-pressed',String(on));
    b.title=b.dataset.view==='2d'?t('Flat drawing','رسم مسطّح'):t('3D model','نموذج ثلاثي الأبعاد');
   });
  });
  const full=root.classList.contains('gr-full');
  document.querySelectorAll('.gr-full-btn').forEach(b=>{
   const s=full?t('Exit full screen','الخروج من ملء الشاشة'):t('Full screen','ملء الشاشة');
   const sp=b.querySelector('span');if(sp)sp.textContent=s;
   const path=b.querySelector('path');
   if(path)path.setAttribute('d',full?'M9 4v5H4M15 4v5h5M20 15h-5v5M4 15h5v5':'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5');
   b.setAttribute('aria-label',s);b.title=s;
  });
 }
 function mount(){
  document.querySelectorAll('.screen[data-mode="3d"] .scene').forEach(sc=>{if(!sc.querySelector('.gr-view'))sc.append(pill())});
  document.querySelectorAll('.screen[data-mode="2d"] .scene').forEach(sc=>{
   if(sc.previousElementSibling?.classList.contains('gr-bar'))return;
   const row=document.createElement('div');row.className='gr-bar';row.append(pill(),fullButton());sc.before(row);
  });
  label();
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('.lg-nav [data-ph],.lg-home [data-ph]');if(!b)return;
  const id=b.dataset.ph,want=mode==='2d'?to2[id]:to3[id];
  if(want&&want!==id){e.preventDefault();e.stopPropagation();document.querySelector('.lg-home')?.remove();location.hash=want}
 },true);
 document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement&&root.classList.contains('gr-full')){
   root.classList.remove('gr-full');document.querySelectorAll('.gr-full-on').forEach(e=>e.classList.remove('gr-full-on'));label();fireResize();
  }
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('gr-full')&&!document.fullscreenElement)leave()});
 new MutationObserver(()=>{mount()}).observe(root,{attributes:true,attributeFilter:['data-screen','lang']});
 return {mount,label};
})();
setTimeout(viewSwitch.mount,0);

/* The part that each slider changes: its tag stands there in the 3D view (sim-kit.js, stage-tags.js).
   'part id' or a place, and where the tag stands: < left, > right, _ below; else above. */
window.TAG_ON={law3d:{m1:'ball1<',m2:'ball2>',r:'dist_'}};
