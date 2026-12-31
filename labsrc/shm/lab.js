/* =========================================================
   OSCILLATIONS: SPRING AND PENDULUM (Inspire Physics G11, Module 13 Lesson 1)
   Calm edition: separate 3D and 2D screens per topic + tap-a-part cards in 2D & 3D.
   Physics, book numbers, guided stories, Arabic text, and Challenge preserved verbatim:
   1. Hooke's law: F = −kx, Table 1 endpoints (0.030 m → 1.9 N, 0.12 m → 7.8 N),
      Example 1 (56 N bag of potatoes, 18 cm → k ≈ 310 N/m, PE ≈ 5.0 J).
   2. Mass on a spring: T = 2π√(m/k), 4 quarter-wave phases, PE ↔ KE.
   3. Simple pendulum: T = 2π√(l/g), Example 2 (l = 36.9 cm, T = 1.22 s → g ≈ 9.79 m/s²), 10-swing timer.
   4. Resonance: natural frequency f₀ = (1/2π)√(g/l), periodic pushes at f = f₀.
   5. Challenge: 10 randomized GEN questions (EN + AR).
   ========================================================= */
const TAU=2*Math.PI, ar=L=>L==='ar', tr=(L,e,a)=>L==='ar'?a:e;
const LRI=s=>'\u2066'+String(s).replace(/ /g,'\u00a0')+'\u2069';
const qn=(n,d=2)=>(Math.abs(n)<.5*10**-d?0:n).toFixed(d).replace('-','−'), nf=(v,d)=>qn(v,d==null?2:d);
const sgn=(v,d=2)=>{const z=Math.abs(v)<.5*10**-d?0:v;return (z>0?'+':'')+z.toFixed(d).replace('-','−')};
function alpha2(c,a){const s=(c||'#888').trim().replace('#','');if(!/^[0-9a-f]{6}$/i.test(s))return c;const n=parseInt(s,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
function sciN(v,sf){if(v===0)return '0';const a=Math.abs(v),neg=v<0?'−':'';if(a>=.01&&a<1e4)return neg+(+a.toPrecision(sf||2)).toString();return neg+a.toExponential((sf||2)-1)}
const isoAr=(L,s)=>L==='ar'?LRI(s):String(s);

/* ---------- Bottom bar & header Arabic / English sync ---------- */
const TAB_NAMES={
 home:{en:'Home',ar:'الرئيسية'},
 intro:{en:'Intro',ar:'مقدمة'},
 hooke3d:{en:"Hooke's law",ar:'قانون هوك'},
 hooke:{en:"Hooke's law",ar:'قانون هوك'},
 spring3d:{en:'Mass on a spring',ar:'كتلة على نابض'},
 spring:{en:'Mass on a spring',ar:'كتلة على نابض'},
 pend3d:{en:'Simple pendulum',ar:'البندول البسيط'},
 pend:{en:'Simple pendulum',ar:'البندول البسيط'},
 res3d:{en:'Resonance',ar:'الرنين'},
 res:{en:'Resonance',ar:'الرنين'},
 chal:{en:'Challenge',ar:'التحدي'}
};
let uiLang='en';
/* called on every frame: it does its work only when the language changes or the bar is new */
function syncChromeLang(L){
 const nav=document.querySelector('.lg-nav');
 if(!L||nav&&nav.__lang===L&&viewSwitch)return;
 uiLang=L;if(nav&&viewSwitch)nav.__lang=L;
 const A=L==='ar';
 document.documentElement.lang=A?'ar':'en';
 if(nav){
  nav.setAttribute('dir',A?'rtl':'ltr');
  nav.querySelectorAll('[data-ph]').forEach(b=>{
   const id=b.getAttribute('data-ph'),t=TAB_NAMES[id];
   if(!t)return;
   if(b.lastChild&&b.lastChild.nodeType===3)b.lastChild.nodeValue=t[L];
   else b.appendChild(document.createTextNode(t[L]));
  });
  const rst=nav.querySelector('.btn-reset');
  if(rst){const lb=A?'إعادة الضبط':'Reset';rst.title=lb;rst.setAttribute('aria-label',lb)}
 }
 document.querySelectorAll('.tabs [data-tab]').forEach(b=>{
  const id=b.getAttribute('data-tab'),t=TAB_NAMES[id];
  if(t)b.textContent=t[L];
 });
 if(window.LAB&&LAB.screens){LAB.screens.forEach(entry=>{if(TAB_NAMES[entry.id])entry.name=TAB_NAMES[entry.id][L]})}
 if(viewSwitch)viewSwitch.label();
}

/* ---------- Shared 2D drawing & 3D helpers ---------- */
function arrow(x,x0,y0,x1,y1,c,w){
 if(Math.hypot(x1-x0,y1-y0)<2)return;
 const a=Math.atan2(y1-y0,x1-x0);
 x.strokeStyle=c;x.fillStyle=c;x.lineWidth=w||2.8;
 x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();
 x.beginPath();x.moveTo(x1,y1);x.lineTo(x1-10*Math.cos(a-.44),y1-10*Math.sin(a-.44));x.lineTo(x1-10*Math.cos(a+.44),y1-10*Math.sin(a+.44));x.closePath();x.fill();
}
function drawCoil2D(x,x0,y0,x1,y1,coils,rad,col,lw){
 const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,nx=-uy,ny=ux;
 const pad=Math.min(18,L*.12),span=Math.max(6,L-2*pad),n=coils*2;
 x.save();x.strokeStyle=col;x.lineWidth=lw||3.2;x.lineJoin='round';x.lineCap='round';
 x.beginPath();x.moveTo(x0,y0);x.lineTo(x0+ux*pad,y0+uy*pad);
 for(let i=0;i<=n;i++){
  const f=i/n,s=(i===0||i===n)?0:(i%2?1:-1)*rad;
  x.lineTo(x0+ux*(pad+f*span)+nx*s,y0+uy*(pad+f*span)+ny*s);
 }
 x.lineTo(x1,y1);x.stroke();x.restore();
}
function label3(TH,text,col,h){
 const c=document.createElement('canvas');c.width=256;c.height=96;
 const m=new TH.Sprite(new TH.SpriteMaterial({map:new TH.CanvasTexture(c),transparent:true,depthWrite:false}));
 m.userData.cv=c;m.scale.set(h*2.67,h,1);m.raycast=()=>{};relabel(m,text,col);return m;
}
function relabel(m,text,col,bg){
 if(m.userData.txt===text+col+bg)return;m.userData.txt=text+col+bg;
 const c=m.userData.cv,x=c.getContext('2d');x.clearRect(0,0,256,96);
 const hasAr=/[\u0600-\u06FF]/.test(text),plain=text.replace(/[\u2066-\u2069]/g,''),ff=hasAr?'system-ui':'"IBM Plex Mono",monospace';
 if(bg){x.fillStyle=bg;x.beginPath();x.roundRect?x.roundRect(4,8,248,80,14):x.rect(4,8,248,80);x.fill()}
 x.save();x.direction=hasAr?'rtl':'ltr';let fs=plain.length>12?30:plain.length>9?38:plain.length>6?46:54;
 x.font='700 '+fs+'px '+ff;while(fs>18&&x.measureText(plain).width>232){fs-=2;x.font='700 '+fs+'px '+ff}
 x.textAlign='center';x.textBaseline='middle';
 if(!bg){x.lineWidth=9;x.lineJoin='round';x.strokeStyle='rgba(255,255,255,.85)';x.strokeText(text,128,50)}
 x.fillStyle=col;x.fillText(text,128,50);x.restore();m.material.map.needsUpdate=true;
}
function lights(TH,sc){sc.add(new TH.HemisphereLight(0xffffff,0x556670,.88));const dl=new TH.DirectionalLight(0xffffff,.64);dl.position.set(14,26,20);sc.add(dl)}
function setArrow(TH,A,x,y,z,dx,dy,L,dz){if(!(L>.02)){A.visible=false;return}A.visible=true;A.position.set(x,y,z);A.setDirection(new TH.Vector3(dx,dy,dz||0).normalize());A.setLength(L,Math.min(.34,L*.38),Math.min(.24,L*.28))}
function dashLine(TH,col,n){
 const g=new TH.BufferGeometry();g.setAttribute('position',new TH.BufferAttribute(new Float32Array(n*3),3));
 const l=new TH.Line(g,new TH.LineBasicMaterial({color:col,transparent:true,opacity:.85}));l.frustumCulled=false;l.raycast=()=>{};return l;
}
function setLine(l,pts){const a=l.geometry.attributes.position;pts.forEach((p,i)=>a.setXYZ(i,p[0],p[1],p[2]));a.needsUpdate=true;l.geometry.setDrawRange(0,pts.length)}
function makeHelix3D(TH,axis,turns,rad,wireR){
 const pts=[],N=turns*18;
 for(let i=0;i<=N;i++){
  const f=i/N,ang=f*turns*TAU,taper=Math.min(1,Math.min(i,N-i)/4);
  const c=rad*taper*Math.cos(ang),s=rad*taper*Math.sin(ang);
  pts.push(axis==='y'?new TH.Vector3(c,-f,s):new TH.Vector3(f,c,s));
 }
 const mat=new TH.MeshStandardMaterial({color:0x64748b,metalness:.72,roughness:.26});
 return new TH.Mesh(new TH.TubeGeometry(new TH.CatmullRomCurve3(pts),N,wireR,8,false),mat);
}
function mkHitMat(TH){return new TH.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:TH.DoubleSide})}
function tagPart(obj,partId){
 if(!obj)return;
 obj.userData.part=partId;
 if(obj.traverse)obj.traverse(m=>{if(m.isMesh)m.userData.part=partId});
}
function swapModel(TH,name,mesh,live,paint,host){
 const list=Array.isArray(mesh)?mesh:[mesh];
 const partId=(host&&host.userData&&host.userData.part)||(list[0]&&list[0].userData&&list[0].userData.part)||null;
 ModelKit.mount(TH,name,live,parts=>{
  for(const k in parts){
   parts[k].traverse(m=>{
    if(m.isMesh){
     if(paint[k])m.material=paint[k].material;
     if(partId)m.userData.part=partId;
    }
   });
  }
  list.forEach(o=>{o.geometry.dispose();o.geometry=new TH.BufferGeometry()});
  for(const k in parts)(host||mesh).add(parts[k]);
 });
}
function mountStand(TH,sc,mat,live,foot,footRot,boss,bossRot){
 ModelKit.mount(TH,'lab-stand',live,p=>{
  const f=new TH.Group(),b=new TH.Group();
  ['base','socket','feet'].forEach(n=>p[n]&&f.add(p[n]));
  ['boss','screws'].forEach(n=>p[n]&&b.add(p[n]));
  [p.base,p.boss].forEach(o=>o&&o.traverse(m=>{if(m.isMesh)m.material=mat}));
  f.position.set(...foot);f.rotation.y=footRot;b.position.set(...boss);b.rotation.y=bossRot;sc.add(f,b);
 });
}

/* ---------- Calm UI scaffolding: note+key, calm panel, More settings, tap cards ---------- */
window.__shm3dScene={};
function syncKnob(kit,id,val){
 if(!kit)return;
 kit.P[id]=val;
 const host=kit.el&&kit.el.closest('.screen');
 const inp=host&&host.querySelector(`input[id$="-${id}"]`);
 if(inp){inp.value=String(val);inp.dispatchEvent(new Event('input',{bubbles:true}))}
}
function ensureBelow(host){
 const play=host.querySelector('.play')||host;
 let box=play.querySelector('.shm-below');
 if(!box){
  box=document.createElement('div');box.className='shm-below';
  box.innerHTML='<p class="shm-note"></p><p class="shm-key"></p>';
  const scene=play.querySelector('.scene');
  if(scene&&scene.nextSibling)play.insertBefore(box,scene.nextSibling);else play.appendChild(box);
 }
 return {box,note:box.querySelector('.shm-note'),key:box.querySelector('.shm-key')};
}
function ensureCalmPanel(host,opts){
 const panel=host.querySelector('.panel');
 if(!panel)return null;
 const groups=Array.from(panel.querySelectorAll(':scope > section.group'));
 const ctlGrp=groups.find(g=>g.querySelector('.field'))||groups[0];
 if(!ctlGrp)return null;
 let tip=ctlGrp.querySelector('.shm-tip');
 if(!tip){
  const h2=ctlGrp.querySelector('h2');
  tip=document.createElement('p');tip.className='shm-tip';
  if(h2&&h2.nextSibling)ctlGrp.insertBefore(tip,h2.nextSibling);else ctlGrp.prepend(tip);
 }
 let acts=ctlGrp.querySelector('.shm-acts');
 if(!acts&&opts.actions&&opts.actions.length){
  acts=document.createElement('div');acts.className='shm-acts';
  opts.actions.forEach(a=>{
   const b=document.createElement('button');b.type='button';b.className='btn'+(a.primary?' primary':'');
   b.dataset.act=a.id;b.onclick=()=>a.onClick();
   acts.appendChild(b);
  });
  tip.insertAdjacentElement('afterend',acts);
 }
 let more=ctlGrp.querySelector('.shm-more');
 if(!more){
  more=document.createElement('details');more.className='shm-more';
  const sum=document.createElement('summary');sum.className='shm-more-sum';more.appendChild(sum);
  const body=document.createElement('div');body.className='shm-more-body';more.appendChild(body);
  const fields=Array.from(ctlGrp.querySelectorAll(':scope > .field'));
  fields.forEach(f=>body.appendChild(f));
  if(opts.moreActions&&opts.moreActions.length){
   const row=document.createElement('div');row.className='shm-acts';row.style.margin='2px 0 0';
   opts.moreActions.forEach(a=>{
    const b=document.createElement('button');b.type='button';b.className='btn';
    b.dataset.mact=a.id;b.onclick=()=>a.onClick();
    row.appendChild(b);
   });
   body.appendChild(row);
  }
  const calc=document.createElement('div');calc.className='shm-calc';
  calc.innerHTML='<p class="shm-calc-h"></p><p class="shm-calc-lines"></p>';
  body.appendChild(calc);
  ctlGrp.appendChild(more);
 }
 return {
  tip,acts,more,
  sum:more.querySelector('.shm-more-sum'),
  calcH:more.querySelector('.shm-calc-h'),
  calcLines:more.querySelector('.shm-calc-lines')
 };
}

/* Reusable tap card controller (works for both 2D boards and 3D views) */
function makeCardCtrl(host,getCardData,onChanged){
 const play=host.querySelector('.play')||host;
 const scene=play.querySelector('.scene');
 let card=play.querySelector('.shm-card');
 if(!card){
  card=document.createElement('div');card.className='shm-card tr';card.hidden=true;
  card.setAttribute('role','dialog');card.setAttribute('aria-modal','false');
  scene.appendChild(card);
 }
 const ctrl={openId:null,pt:null,lang:'en',el:card,
  place(){
   if(!ctrl.openId)return;
   const narrow=(scene.clientWidth||window.innerWidth)<560;
   card.classList.remove('tr','tl','br','bl','dock');
   if(narrow){
    if(card.parentNode!==play){
     const below=play.querySelector('.shm-below');
     if(below)play.insertBefore(card,below);else play.appendChild(card);
    }
    card.classList.add('dock');
   }else{
    if(card.parentNode!==scene)scene.appendChild(card);
    const vw=scene.clientWidth||700,vh=scene.clientHeight||440;
    const px=ctrl.pt?ctrl.pt.x:vw*.5,py=ctrl.pt?ctrl.pt.y:vh*.5;
    const horiz=px>vw*.52?'l':'r',vert=py>vh*.52?'t':'b';
    card.classList.add(vert+horiz);
   }
  },
  render(focusFirst){
   if(!ctrl.openId){card.hidden=true;return}
   const L=ctrl.lang,A=L==='ar',d=getCardData(ctrl.openId,L);
   if(!d){ctrl.close();return}
   card.hidden=false;card.setAttribute('dir',A?'rtl':'ltr');card.setAttribute('aria-label',d.title);
   card.innerHTML='';
   const top=document.createElement('div');top.className='shm-card-top';
   const h=document.createElement('h3');h.className='shm-card-t';h.textContent=d.title;
   const x=document.createElement('button');x.type='button';x.className='shm-card-x';x.textContent='×';
   x.setAttribute('aria-label',A?'إغلاق':'Close');x.onclick=e=>{e.stopPropagation();ctrl.close()};
   top.append(h,x);card.appendChild(top);
   const p=document.createElement('p');p.className='shm-card-d';p.textContent=d.desc;card.appendChild(p);
   if(d.rows&&d.rows.length){
    d.rows.forEach(r=>{
     const row=document.createElement('div');row.className='shm-card-row';
     const v=document.createElement('span');v.className='shm-card-v';v.textContent=r.val;
     const bs=document.createElement('div');bs.className='shm-card-btns';
     if(r.minus){
      const bm=document.createElement('button');bm.type='button';bm.className='shm-card-b';bm.textContent='−';
      bm.setAttribute('aria-label',(A?'إنقاص ':'Decrease ')+d.title);
      bm.onclick=e=>{e.stopPropagation();r.minus();ctrl.render(false);if(onChanged)onChanged()};
      bs.appendChild(bm);
     }
     if(r.plus){
      const bp=document.createElement('button');bp.type='button';bp.className='shm-card-b';bp.textContent='+';
      bp.setAttribute('aria-label',(A?'زيادة ':'Increase ')+d.title);
      bp.onclick=e=>{e.stopPropagation();r.plus();ctrl.render(false);if(onChanged)onChanged()};
      bs.appendChild(bp);
     }
     if(r.choices){
      r.choices.forEach(ch=>{
       const bc=document.createElement('button');bc.type='button';bc.className='shm-card-b txt';bc.textContent=ch.label;
       if(ch.active)bc.setAttribute('aria-pressed','true');
       bc.onclick=e=>{e.stopPropagation();ch.onClick();ctrl.render(false);if(onChanged)onChanged()};
       bs.appendChild(bc);
      });
     }
     row.append(v,bs);card.appendChild(row);
    });
   }
   if(d.readonly){
    const ro=document.createElement('div');ro.className='shm-card-ro';ro.textContent=d.readonly;
    card.appendChild(ro);
   }
   ctrl.place();
   if(focusFirst){
    const first=card.querySelector('.shm-card-b')||card.querySelector('.shm-card-x');
    if(first)first.focus();
   }
  },
  open(id,pt,focusFirst){
   ctrl.openId=id;if(pt)ctrl.pt=pt;ctrl.render(!!focusFirst);
  },
  refresh(L){
   if(L)ctrl.lang=L;
   if(ctrl.openId)ctrl.render(false);
  },
  close(){
   ctrl.openId=null;card.hidden=true;
  }
 };
 card.addEventListener('pointerdown',e=>e.stopPropagation());
 card.addEventListener('click',e=>e.stopPropagation());
 if(!host.__escBound){
  host.__escBound=true;
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&ctrl.openId)ctrl.close()});
  window.addEventListener('resize',()=>{if(ctrl.openId)ctrl.place()});
 }
 return ctrl;
}

/* 2D tap overlay + draggable handle manager */
function createTapBoard(host,cardCtrl,spec){
 const view=host.querySelector('.scene');
 let ov=view.querySelector('.shm-ov');
 if(!ov){ov=document.createElement('div');ov.className='shm-ov';view.appendChild(ov)}
 const els={};
 spec.parts.forEach(pt=>{
  const b=document.createElement('button');b.type='button';
  b.className=pt.drag?'shm-handle':'shm-hit';
  b.dataset.part=pt.id;
  if(pt.drag){
   b.setAttribute('role','slider');
   b.setAttribute('aria-valuemin',String(pt.min));
   b.setAttribute('aria-valuemax',String(pt.max));
  }else b.setAttribute('role','button');
  let down=null,moved=false;
  b.addEventListener('pointerdown',e=>{
   e.stopPropagation();
   down={x:e.clientX,y:e.clientY,id:e.pointerId};moved=false;
   if(b.setPointerCapture)try{b.setPointerCapture(e.pointerId)}catch(_){}
  });
  b.addEventListener('pointermove',e=>{
   if(!down)return;
   const dist=Math.hypot(e.clientX-down.x,e.clientY-down.y);
   if(dist>=5)moved=true;
   if(pt.drag&&moved){
    const rc=view.getBoundingClientRect(),k=SimKit.viewScale(view);
    pt.onDrag((e.clientX-rc.left)/k,(e.clientY-rc.top)/k,rc.width/k,rc.height/k);
    if(cardCtrl.openId===pt.id)cardCtrl.refresh();
   }
  });
  const end=e=>{
   if(!down)return;
   const wasMoved=moved;down=null;moved=false;
   if(!wasMoved){
    const rc=view.getBoundingClientRect();
    cardCtrl.open(pt.id,{x:e.clientX-rc.left,y:e.clientY-rc.top},false);
   }
  };
  b.addEventListener('pointerup',end);
  b.addEventListener('pointercancel',()=>{down=null;moved=false});
  b.addEventListener('keydown',e=>{
   if(pt.drag&&(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='ArrowUp'||e.key==='ArrowDown')){
    e.preventDefault();
    const dir=(e.key==='ArrowRight'||e.key==='ArrowDown')?1:-1;
    pt.onKey(dir);
    if(cardCtrl.openId===pt.id)cardCtrl.refresh();
    return;
   }
   if(e.key==='Enter'||e.key===' '){
    e.preventDefault();
    const rc=view.getBoundingClientRect(),br=b.getBoundingClientRect();
    cardCtrl.open(pt.id,{x:br.left+br.width/2-rc.left,y:br.top+br.height/2-rc.top},true);
   }
  });
  ov.appendChild(b);els[pt.id]=b;
 });
 /* Empty-space tap closes card */
 let vDown=null;
 view.addEventListener('pointerdown',e=>{
  if(e.target.closest('.shm-card,.shm-hit,.shm-handle'))return;
  vDown={x:e.clientX,y:e.clientY};
 });
 view.addEventListener('pointerup',e=>{
  if(!vDown)return;
  const dist=Math.hypot(e.clientX-vDown.x,e.clientY-vDown.y);vDown=null;
  if(dist<5&&cardCtrl.openId)cardCtrl.close();
 });
 return {
  ov,els,
  place(rects,L){
   const A=L==='ar';
   spec.parts.forEach(pt=>{
    const b=els[pt.id],r=rects[pt.id];
    if(!b||!r||r.hide){if(b)b.style.display='none';return}
    b.style.display='';
    b.style.left=r.x+'px';b.style.top=r.y+'px';
    if(!pt.drag){
     b.style.width=Math.max(44,r.w||44)+'px';
     b.style.height=Math.max(44,r.h||44)+'px';
    }
    const lb=A?pt.ar:pt.en;
    b.setAttribute('aria-label',lb);b.title=lb;
    if(pt.drag&&r.val!=null){
     b.setAttribute('aria-valuenow',String(r.val));
     if(r.text)b.setAttribute('aria-valuetext',r.text);
    }
   });
  }
 };
}

/* =========================================================
   TOPIC 1: HOOKE'S LAW  (hooke3d & hooke 2D)
   Book Table 1 endpoints: 0.030 m → 1.9 N and 0.12 m → 7.8 N
   Book Example 1: 56 N bag of potatoes, 18 cm → k ≈ 310 N/m, PE ≈ 5.0 J
   ========================================================= */
const TABLE1_PTS=[[0.030,1.9],[0.120,7.8]];
function hCalc(P){
 const isEx1=P.scn===1&&Math.abs(P.F-56)<.05&&Math.abs(P.k-310)<.5;
 const isT1First=P.scn===0&&Math.abs(P.F-1.9)<.05&&Math.abs(P.k-65)<.5;
 const kExact=isEx1?(56/0.18):isT1First?(1.9/0.030):P.k;
 const x=P.F>0?P.F/kExact:0;
 const kDisp=isEx1?310:P.k;
 const PE=isEx1?0.5*310*0.18*0.18:0.5*P.F*x;
 return {x,F:P.F,Fsp:-P.F,k:kDisp,kExact,PE,isEx1,isT1:P.scn===0};
}
function hookeCardData(kit,id,L){
 const A=ar(L),P=kit.P,S=kit.state,K=hCalc(P);
 const fStep=P.scn===0?0.5:2.0;
 const bumpF=d=>{
  const nv=clamp(+(P.F+d).toFixed(1),0,60);
  syncKnob(kit,'F',nv);
 };
 const bumpK=d=>{
  const nv=clamp(Math.round((P.k+d)/5)*5,25,350);
  syncKnob(kit,'k',nv);
 };
 if(id==='spring'){
  return {
   title:A?'النابض (ثابت النابض k)':'Spring (spring constant k)',
   desc:A?'يصف ثابت النابض مدى صلابته: كلما كبر k احتجت لقوة أكبر للاستطالة نفسها (الميل = k).':'Spring constant k tells how stiff the spring is — stiffer springs stretch less for the same load (slope = k).',
   rows:[
    {val:isoAr(L,`k = ${K.isEx1?'≈ 310':nf(K.k,0)} N/m`),minus:()=>bumpK(-10),plus:()=>bumpK(10)},
    {val:A?'التجربة':'Experiment',choices:[
     {label:A?'الجدول 1':'Table 1',active:P.scn===0,onClick:()=>{syncKnob(kit,'scn',0);syncKnob(kit,'k',65);syncKnob(kit,'F',7.8)}},
     {label:A?'المثال 1':'Ex. 1 (56 N)',active:P.scn===1,onClick:()=>{syncKnob(kit,'scn',1);syncKnob(kit,'k',310);syncKnob(kit,'F',56.0)}}
    ]}
   ]
  };
 }
 if(id==='load'){
  return {
   title:A?'الوزن المعلّق (F)':'Hanging load (F)',
   desc:A?'الوزن يسحب النابض للأسفل بقوة F فيستطيل النابض طرديًا معها.':'The hanging weight pulls down with force F, stretching the spring in direct proportion.',
   rows:[
    {val:isoAr(L,`F = ${nf(K.F,1)} N`),minus:()=>bumpF(-fStep),plus:()=>bumpF(fStep)},
    {val:A?`النقاط: ${S.pts.length}`:`Points: ${S.pts.length}`,choices:[
     {label:A?'أضف نقطة (+)':'Add point (+)',onClick:()=>HOO_MOD.act('addPt',S,P)}
    ]}
   ]
  };
 }
 if(id==='stretch'){
  return {
   title:A?'الاستطالة (x)':'Stretch (x)',
   desc:A?'المسافة التي يستطيلها النابض عن موضع الاتزان x = 0، وتساوي x = F ÷ k.':'Distance the spring stretches below equilibrium (x = 0): x = F ÷ k.',
   rows:[
    {val:isoAr(L,`x = ${nf(K.x,3)} m (${nf(K.x*100,1)} cm)`),minus:()=>bumpF(-fStep),plus:()=>bumpF(fStep)}
   ]
  };
 }
 if(id==='force'){
  return {
   title:A?'قوة الإرجاع (F = −kx)':'Restoring force (F = −kx)',
   desc:A?'القوة التي يبذلها النابض للأعلى ليعيد الكتلة نحو موضع الاتزان x = 0. الإشارة السالبة تعني عكس اتجاه الاستطالة.':'Upward pull of the spring back toward equilibrium (x = 0). The minus sign means opposite to stretch x.',
   readonly:isoAr(L,`F = −kx = ${nf(K.Fsp,1)} N ↑`)
  };
 }
 if(id==='energy'){
  return {
   title:A?'طاقة الوضع المرونية (PE = ½kx²)':'Elastic energy (PE = ½kx²)',
   desc:A?'الطاقة المختزنة في النابض المشدود؛ تساوي المساحة المثلثة تحت منحنى القوة والاستطالة.':'Energy stored in the stretched spring — equal to the shaded triangle area under the F–x line.',
   readonly:isoAr(L,K.isEx1?'PE = ½ × 310 × 0.18² ≈ 5.0 J':`PE = ½kx² = ${nf(K.PE,2)} J`)
  };
 }
 return null;
}

const HOO_MOD={
 init(P){const K=hCalc(P);return {t:0,xVis:K.x,vVis:0,pts:[],rects:{},lastL:'en'}},
 onParam(id,v,S,P){
  if(id==='scn'){S.pts=[];const K=hCalc(P);S.xVis=K.x;S.vVis=0}
 },
 act(name,S,P){
  if(name==='addPt'){
   const K=hCalc(P);
   if(K.x>1e-4&&!S.pts.some(p=>Math.abs(p[0]-K.x)<.001&&Math.abs(p[1]-K.F)<.05)){
    S.pts.push([K.x,K.F]);S.pts.sort((a,b)=>a[0]-b[0]);
    if(S.pts.length>8)S.pts.shift();
   }
  }
  if(name==='clrPts')S.pts=[];
 },
 step(dt,P,S){
  S.t+=dt;
  const K=hCalc(P),sub=4,h=Math.min(.04,dt)/sub;
  for(let i=0;i<sub;i++){
   const acc=(K.x-S.xVis)*110-S.vVis*13;
   S.vVis+=acc*h;S.xVis+=S.vVis*h;
  }
 },
 readout(S,P,L){
  S.lastL=L;syncChromeLang(L);
  const A=ar(L),K=hCalc(P);
  return [
   [A?'قوة الإرجاع '+LRI('F = −kx'):'Restoring force F',isoAr(L,nf(K.Fsp,1)+' N ↑  (k '+(K.isEx1?'≈ 310':'= '+nf(K.k,0))+' N/m)')],
   [A?'الاستطالة '+LRI('x'):'Stretch x',isoAr(L,nf(K.x,3)+' m ('+nf(K.x*100,1)+' cm)')],
   [A?'طاقة الوضع المرونية '+LRI('PE'):'Elastic energy PE',isoAr(L,K.isEx1?'5.02 J (≈ 5.0 J)':nf(K.PE,2)+' J')]
  ];
 },
 badge(S,P,L){
  const K=hCalc(P);
  if(K.isEx1)return tr(L,'Example 1: 56 N, x = 0.18 m → k ≈ 310 N/m, PE ≈ 5.0 J','المثال 1: '+LRI('56 N, 0.18 m → k ≈ 310 N/m, PE ≈ 5.0 J'));
  return tr(L,`F = −kx = ${nf(K.Fsp,1)} N ↑ · PE = ½kx² = ${nf(K.PE,2)} J`,LRI(`F = −kx = ${nf(K.Fsp,1)} N`)+' ↑ · '+LRI(`PE = ${nf(K.PE,2)} J`));
 },
 draw2d(x,V,C,S,P){
  const W=V.w,H=V.h,wide=W>=620,K=hCalc(P),A=ar(S.lastL);
  x.save();x.direction='ltr';
  /* Split board cleanly: left = large vertical spring & load; right = large F vs x graph */
  const spW=wide?W*.45:W,spH=wide?H:H*.54;
  const cx=spW*.50,topY=wide?30:22;
  const maxRef=P.scn===0?0.15:0.24;
  const restL=wide?spH*.28:spH*.26;
  const spanY=wide?spH*.44:spH*.40;
  const scalePx=spanY/maxRef;
  const yEq=topY+restL,yNow=yEq+clamp(S.xVis,0,maxRef*1.12)*scalePx;
  const bw=wide?(P.scn===1?78:66):(P.scn===1?62:52);
  const bh=wide?(P.scn===1?66:56):(P.scn===1?52:44);

  /* Support beam */
  x.fillStyle=C.dark?'#64748b':'#334155';
  x.fillRect(cx-Math.min(92,spW*.26),topY-10,Math.min(184,spW*.52),10);

  /* Equilibrium x = 0 dashed reference */
  x.strokeStyle=alpha2(C.a||'#2F6FD0',.72);x.lineWidth=2;x.setLineDash([6,4]);
  x.beginPath();x.moveTo(cx-86,yEq);x.lineTo(cx+96,yEq);x.stroke();x.setLineDash([]);
  x.fillStyle=C.a||'#2F6FD0';x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='left';
  x.fillText('x = 0',cx+100,yEq+5);

  /* Vertical graduated ruler on left */
  const rx=Math.max(54,cx-96);
  x.strokeStyle=C.muted;x.lineWidth=1.8;
  x.beginPath();x.moveTo(rx,yEq);x.lineTo(rx,Math.min(spH-22,yEq+maxRef*scalePx));x.stroke();
  const ticks=P.scn===0?[0,0.05,0.10,0.15]:[0,0.06,0.12,0.18,0.24];
  ticks.forEach(m=>{
   const ty=yEq+m*scalePx;if(ty>spH-12)return;
   x.beginPath();x.moveTo(rx-6,ty);x.lineTo(rx+5,ty);x.stroke();
   x.fillStyle=C.muted;x.font='600 14px "IBM Plex Mono",monospace';x.textAlign='right';
   x.fillText(Math.round(m*100)+' cm',rx-9,ty+5);
  });

  /* Coiled spring */
  drawCoil2D(x,cx,topY,cx,yNow,10,wide?24:18,C.dark?'#cbd5e1':'#475569',3.8);
  /* Stretch bracket x between yEq and yNow */
  if(yNow-yEq>8){
   const bxL=cx-bw/2-18;
   arrow(x,bxL,yEq,bxL,yNow,C.a||'#2F6FD0',3);
   x.fillStyle=C.a||'#2F6FD0';x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='right';
   x.fillText('x',bxL-8,(yEq+yNow)/2+5);
  }
  /* Hanging mass / potato bag */
  if(P.F>0.05){
   x.fillStyle=P.scn===1?'#b47b44':(C.brass||'#B8913A');
   x.beginPath();x.roundRect?x.roundRect(cx-bw/2,yNow,bw,bh,P.scn===1?16:8):x.rect(cx-bw/2,yNow,bw,bh);x.fill();
   x.strokeStyle=alpha2('#000',.18);x.lineWidth=1.5;x.stroke();
   x.fillStyle='#fff';x.font='700 15px "IBM Plex Mono",monospace';x.textAlign='center';
   x.fillText(nf(K.F,1)+' N',cx,yNow+bh*.58);
   /* Restoring force arrow UP (green) and load arrow DOWN (red) */
   const fLen=clamp(28+K.F*(P.scn===0?5.5:0.85),30,wide?74:54);
   const fx=cx+bw/2+18;
   arrow(x,fx,yNow+bh/2,fx,yNow+bh/2-fLen,C.ok||'#1E8A55',3.4);
   arrow(x,fx,yNow+bh/2,fx,yNow+bh/2+fLen,C.hot||'#D9534F',3.4);
   x.textAlign='left';x.font='700 14px "IBM Plex Mono",monospace';
   x.fillStyle=C.ok||'#1E8A55';x.fillText('F = −kx',fx+8,yNow+bh/2-fLen+6);
   x.fillStyle=C.hot||'#D9534F';x.fillText('F',fx+8,yNow+bh/2+fLen-2);
  }else{
   x.strokeStyle=C.muted;x.lineWidth=2.5;x.beginPath();x.arc(cx,yNow+12,10,0,TAU);x.stroke();
  }

  /* Right (or bottom on phone): Force F vs Stretch x graph */
  const gx0=wide?spW+52:58;
  const gy0=wide?46:spH+30;
  const gw=wide?(W-gx0-24):(W-gx0-22);
  const gh=wide?(H-gy0-52):(H-gy0-42);
  const xMax=P.scn===0?0.16:Math.max(0.24,K.x*1.15);
  const fMax=P.scn===0?10.5:Math.max(65,K.F*1.15);
  const px=u=>gx0+clamp(u/xMax,0,1)*gw,py=v=>gy0+gh-clamp(v/fMax,0,1)*gh;

  /* Shaded PE triangle */
  if(K.x>1e-4){
   x.fillStyle=alpha2(C.ok||'#1E8A55',.22);
   x.beginPath();x.moveTo(gx0,gy0+gh);x.lineTo(px(K.x),py(K.F));x.lineTo(px(K.x),gy0+gh);x.closePath();x.fill();
  }
  /* Grid + axes */
  x.strokeStyle=alpha2(C.ink,.12);x.lineWidth=1;
  for(let i=1;i<=3;i++){
   const yy=gy0+(i/4)*gh;x.beginPath();x.moveTo(gx0,yy);x.lineTo(gx0+gw,yy);x.stroke();
  }
  x.strokeStyle=alpha2(C.ink,.55);x.lineWidth=1.8;
  x.beginPath();x.moveTo(gx0,gy0);x.lineTo(gx0,gy0+gh);x.lineTo(gx0+gw,gy0+gh);x.stroke();
  /* Line F = kx */
  const xEnd=Math.min(xMax,fMax/K.kExact);
  x.strokeStyle=C.a||'#2F6FD0';x.lineWidth=3;
  x.beginPath();x.moveTo(gx0,gy0+gh);x.lineTo(px(xEnd),py(xEnd*K.kExact));x.stroke();
  /* Table 1 endpoints */
  if(P.scn===0){
   TABLE1_PTS.forEach(([tx,tf])=>{
    x.fillStyle=C.brass||'#B8913A';x.strokeStyle='#fff';x.lineWidth=2;
    x.beginPath();x.arc(px(tx),py(tf),6.5,0,TAU);x.fill();x.stroke();
   });
  }
  /* Student points */
  S.pts.forEach(([ux,uf])=>{
   if(ux<=xMax*1.02&&uf<=fMax*1.02){
    x.fillStyle='#0e8c8c';x.strokeStyle='#fff';x.lineWidth=1.8;
    x.beginPath();x.arc(px(ux),py(uf),6,0,TAU);x.fill();x.stroke();
   }
  });
  /* Current point */
  x.fillStyle=C.hot||'#D9534F';x.strokeStyle='#fff';x.lineWidth=2;
  x.beginPath();x.arc(px(K.x),py(K.F),7.5,0,TAU);x.fill();x.stroke();

  /* Graph axis titles & ticks (>= 14 px) */
  x.fillStyle=C.muted;x.font='600 14px "IBM Plex Mono",monospace';
  x.textAlign='center';
  x.fillText('0',gx0,gy0+gh+20);
  x.fillText(nf(xMax/2,2),gx0+gw*.5,gy0+gh+20);
  x.textAlign='right';
  x.fillText(nf(xMax,2)+' m',gx0+gw,gy0+gh+20);
  x.fillText(nf(fMax,0)+' N',gx0-8,gy0+10);
  x.fillText(nf(fMax/2,0),gx0-8,gy0+gh*.5+5);
  x.textAlign='left';
  x.fillStyle=C.a||'#2F6FD0';x.font='700 14px "IBM Plex Mono",monospace';
  x.fillText('k '+(K.isEx1?'≈ 310':'= '+nf(K.k,0))+' N/m',gx0+10,gy0+18);
  x.fillStyle=C.ok||'#1E8A55';
  x.fillText('PE = '+nf(K.PE,2)+' J',gx0+10,gy0+38);

  /* Store geometry & hit rects for tap overlay + measurement */
  S.geo={yEq,scalePx,maxRef,mainW:wide?(gx0+gw-Math.max(20,rx-36)):Math.min(W-24,Math.max(gw+56,W*.86)),mainH:wide?Math.max(yNow+bh-topY+24,gh+40):(gy0+gh-topY)};
  S.rects={
   spring:{x:cx,y:(topY+yNow)/2,w:Math.max(64,bw),h:Math.max(64,yNow-topY)},
   load:{x:cx,y:yNow+bh+8,val:K.F,text:nf(K.F,1)+' N'},
   stretch:{x:cx-bw/2-22,y:Math.max(yEq+18,(yEq+yNow)/2),w:48,h:Math.max(52,Math.abs(yNow-yEq))},
   force:{x:cx+bw/2+38,y:yNow+bh/2-22,w:72,h:64,hide:P.F<=0.05},
   energy:{x:gx0+gw*.55,y:gy0+gh*.65,w:Math.max(88,gw*.55),h:Math.max(64,gh*.45)}
  };
  x.restore();
 }
};

const GH={};
const HOO_THREE={fov:()=>43,
 build(TH,sc){
  window.__shm3dScene.hooke3d=sc;
  lights(TH,sc);const g=GH;
  const standM=new TH.MeshStandardMaterial({color:0x334155,metalness:.55,roughness:.4});
  g.floor=new TH.Mesh(new TH.BoxGeometry(6.4,.18,4.2),new TH.MeshStandardMaterial({color:0xe2e8f0,roughness:.85}));
  g.floor.position.y=-2.05;sc.add(g.floor);
  const post=new TH.Mesh(new TH.CylinderGeometry(.07,.07,4.3,16),standM);post.position.set(-1.62,.1,0);sc.add(post);
  const arm=new TH.Mesh(new TH.BoxGeometry(1.95,.11,.14),standM);arm.position.set(-.72,2.22,0);sc.add(arm);
  {const fl=g.floor;mountStand(TH,sc,standM,()=>GH.floor===fl&&!!fl.parent,[-1.62,-1.96,0],0,[-1.62,2.22,0],0)}
  const rul=new TH.Mesh(new TH.BoxGeometry(.22,2.7,.04),new TH.MeshStandardMaterial({color:0xfef3c7,roughness:.7}));
  rul.position.set(-1.05,.20,0);sc.add(rul);
  for(let cm=0;cm<=24;cm+=6){
   const yEq=1.02,yy=yEq-(cm/100)*7.5;
   const tk=new TH.Mesh(new TH.BoxGeometry(.16,.018,.05),standM);tk.position.set(-1.01,yy,.01);sc.add(tk);
   const lb=label3(TH,cm+' cm','#334155',.22);relabel(lb,cm+' cm','#334155','rgba(255,255,255,.93)');lb.position.set(-1.36,yy,.06);sc.add(lb);
  }
  g.eqLine=dashLine(TH,0x2563eb,2);setLine(g.eqLine,[[-.95,1.02,.05],[.75,1.02,.05]]);sc.add(g.eqLine);
  g.eqLbl=label3(TH,'x = 0','#2563eb',.26);g.eqLbl.position.set(.98,1.02,.05);sc.add(g.eqLbl);
  g.coil=makeHelix3D(TH,'y',11,.22,.028);g.coil.position.set(0,2.16,0);tagPart(g.coil,'spring');sc.add(g.coil);
  g.coilHit=new TH.Mesh(new TH.CylinderGeometry(.32,.32,1,12),mkHitMat(TH));g.coilHit.userData.part='spring';sc.add(g.coilHit);
  g.brass=new TH.Mesh(new TH.CylinderGeometry(.28,.28,.44,24),new TH.MeshStandardMaterial({color:0xc89b3c,metalness:.65,roughness:.3}));
  tagPart(g.brass,'load');sc.add(g.brass);
  g.sack=new TH.Mesh(new TH.SphereGeometry(.38,20,16),new TH.MeshStandardMaterial({color:0xb47b44,roughness:.88}));
  g.sack.scale.set(1,1.18,.88);tagPart(g.sack,'load');sc.add(g.sack);
  g.loadHit=new TH.Mesh(new TH.CylinderGeometry(.42,.42,.66,14),mkHitMat(TH));g.loadHit.userData.part='load';sc.add(g.loadHit);
  {const b=g.brass,k=g.sack;swapModel(TH,'slotted-mass',b,()=>GH.brass===b&&!!b.parent,{discs:b});swapModel(TH,'burlap-sack',k,()=>GH.sack===k&&!!k.parent,{sack:k})}
  g.aUp=new TH.ArrowHelper(new TH.Vector3(0,1,0),new TH.Vector3(),1,0x1e8a55,.24,.16);
  g.aDn=new TH.ArrowHelper(new TH.Vector3(0,-1,0),new TH.Vector3(),1,0xd9534f,.24,.16);
  g.aX=new TH.ArrowHelper(new TH.Vector3(0,-1,0),new TH.Vector3(),1,0x2563eb,.20,.14);
  g.lUp=label3(TH,'F = −kx','#1e8a55',.28);g.lDn=label3(TH,'F','#d9534f',.28);g.lX=label3(TH,'x','#2563eb',.28);
  g.forceHit=new TH.Mesh(new TH.CylinderGeometry(.26,.26,1.4,10),mkHitMat(TH));g.forceHit.userData.part='force';
  g.xHit=new TH.Mesh(new TH.CylinderGeometry(.24,.24,1,10),mkHitMat(TH));g.xHit.userData.part='stretch';
  sc.add(g.aUp,g.aDn,g.aX,g.lUp,g.lDn,g.lX,g.forceHit,g.xHit);
 },
 update(TH,S,P,C,hi){
  const g=GH,K=hCalc(P),dark=C.dark,bg=dark?'rgba(15,24,34,.86)':'rgba(255,255,255,.90)';
  g.floor.material.color.set(dark?'#18232c':'#e2e8f0');
  g.coil.material.emissive.setHex(hi==='spring'?0x222200:0);
  const yTop=2.16,yEq=1.02,visX=Math.max(0,Math.min(.25,S.xVis)),yHook=yEq-visX*7.5;
  const cLen=Math.max(.35,yTop-yHook);
  g.coil.scale.set(1,cLen,1);
  g.coilHit.scale.set(1,cLen,1);g.coilHit.position.set(0,yTop-cLen/2,0);
  const showLoad=P.F>0.05,isBag=P.scn===1;
  g.brass.visible=showLoad&&!isBag;g.sack.visible=showLoad&&isBag;
  const yMass=yHook-(isBag?.36:.23);
  g.brass.position.set(0,yMass,0);g.sack.position.set(0,yMass,0);
  g.loadHit.position.set(0,yMass,0);
  const ms=Math.max(.72,Math.min(1.35,.78+P.F/(P.scn===0?18:95)));
  g.brass.scale.set(ms,ms,ms);
  relabel(g.eqLbl,'x = 0',dark?'#60a5fa':'#2563eb',bg);
  if(showLoad){
   const fLen=Math.min(1.15,.38+K.F*(P.scn===0?.085:.012));
   setArrow(TH,g.aUp,.44,yMass,0,0,1,fLen,0);
   setArrow(TH,g.aDn,.44,yMass,0,0,-1,fLen,0);
   g.forceHit.position.set(.56,yMass,0);g.forceHit.scale.set(1,Math.max(.6,fLen*1.5),1);g.forceHit.userData.part='force';
   relabel(g.lUp,'F = −kx',dark?'#4ade80':'#15803d',bg);g.lUp.position.set(1.12,yMass+fLen*.68,0);g.lUp.visible=true;
   relabel(g.lDn,nf(K.F,1)+' N',dark?'#ff8a80':'#c0392b',bg);g.lDn.position.set(1.05,yMass-fLen*.68,0);g.lDn.visible=true;
  }else{g.aUp.visible=g.aDn.visible=g.lUp.visible=g.lDn.visible=false;g.forceHit.userData.part=null}
  if(visX>.006){
   const xLen=visX*7.5;
   setArrow(TH,g.aX,-.34,yEq,.08,0,-1,xLen,0);
   g.xHit.position.set(-.34,yEq-xLen/2,.08);g.xHit.scale.set(1,Math.max(.45,xLen),1);g.xHit.userData.part='stretch';
   relabel(g.lX,'x = '+nf(K.x*100,1)+' cm',dark?'#60a5fa':'#1d4ed8',bg);
   g.lX.position.set(-.34,yEq-xLen/2,.42);g.lX.visible=true;
  }else{g.aX.visible=g.lX.visible=false;g.xHit.userData.part=null}
 },
 observer(){return {pos:[.25,.4,5.4],look:[-.15,.1,0]}},
 zoom(){return {pos:[.15,.25,3.6],look:[-.05,.1,0]}},
 ride(){return {pos:[2.3,.35,4.6],look:[-.1,.1,0]}}
};

const HOO_PARAMS=[
 {id:'scn',hero:true,label:{en:'Experiment',ar:'التجربة'},min:0,max:2,step:1,value:0,fmt:(v,L)=>[['Table 1 spring (add your points)','نابض الجدول 1 (أضف نقاطك)'],['Example 1: 56 N bag of potatoes','المثال 1: كيس بطاطس 56 N'],['Free explore (custom k & F)','استكشاف حر (k و F)']][v][L==='ar'?1:0]},
 {id:'F',label:{en:'Hanging weight F',ar:'الوزن المعلّق '+LRI('F')},min:0,max:60,step:.1,value:7.8,fmt:v=>(+v).toFixed(1)+' N'},
 {id:'k',label:{en:'Spring constant k',ar:'ثابت النابض '+LRI('k')},min:25,max:350,step:5,value:65,fmt:v=>v+' N/m'}
];
const HOO_BEATS=[
 {label:{en:'Table 1: plot F vs x & add points',ar:'الجدول 1: ارسم '+LRI('F')+' مقابل '+LRI('x')+' وأضف نقاطك'},cam:'observer',reset:true,set:{scn:0,F:7.8,k:65},play:true,focus:'graph',
  caption:{en:'Book Table 1 gives the first row (0.030 m → 1.9 N) and last row (0.12 m → 7.8 N), shown as gold dots on the graph (slope k ≈ 65 N/m). Move "Hanging weight F" to any load and press "Add point (+)" to plot your own points along the line!',ar:'يعطي الجدول 1 في الكتاب الصف الأول ('+LRI('0.030 m → 1.9 N')+') والأخير ('+LRI('0.12 m → 7.8 N')+') كنقطتين ذهبيتين على الرسم (الميل '+LRI('k ≈ 65 N/m')+'). غيّر الوزن المعلّق واضغط "أضف نقطة (+)" لرسم نقاطك!'}},
 {label:{en:'Table 1 first row: 0.030 m → 1.9 N',ar:'الصف الأول في الجدول 1: '+LRI('0.030 m → 1.9 N')},cam:'zoom',reset:false,set:{scn:0,F:1.9,k:65},play:true,focus:'spring',
  caption:{en:'With a light 1.9 N load, the spring stretches 0.030 m (3.0 cm), and its upward restoring force F = −kx = −1.9 N balances the load. Comparing 1.9 N at 0.030 m with 7.8 N at 0.12 m: 4× the force gives 4× the stretch!',ar:'عند تعليق حمل خفيف '+LRI('1.9 N')+' يستطيل النابض '+LRI('0.030 m')+' ('+LRI('3.0 cm')+') وتتوازن معه قوة الإرجاع للأعلى '+LRI('F = −1.9 N')+'. لاحظ أن مضاعفة القوة 4 مرات تضاعف الاستطالة 4 مرات!'}},
 {label:{en:'Example 1: 56 N bag of potatoes',ar:'المثال 1: كيس بطاطس وزنه '+LRI('56 N')},cam:'observer',reset:false,set:{scn:1,F:56.0,k:310},play:true,focus:'energy',
  caption:{en:'Book Example 1: a 56 N bag of potatoes stretches a spring 18 cm (0.18 m). Spring constant k = F ÷ x = 56 ÷ 0.18 ≈ 310 N/m, and the stored elastic potential energy (the shaded triangle area) is PE = ½kx² = ½ × 310 × 0.18² ≈ 5.0 J.',ar:'المثال 1 في الكتاب: كيس بطاطس وزنه '+LRI('56 N')+' يمدد نابضًا بمقدار '+LRI('18 cm')+' ('+LRI('0.18 m')+'). ثابت النابض '+LRI('k = 56 ÷ 0.18 ≈ 310 N/m')+'، وطاقة الوضع المرونية المختزنة '+LRI('PE = ½ × 310 × 0.18² ≈ 5.0 J')+'.'}},
 {label:{en:'Double stretch x → 4× stored PE',ar:'مضاعفة الاستطالة ← 4 أمثال الطاقة'},cam:'observer',reset:false,set:{scn:2,F:20.0,k:100},play:true,focus:'energy',
  caption:{en:'On a k = 100 N/m spring, 20 N stretches it 0.20 m (PE = 2.00 J). Try doubling F to 40 N: stretch x doubles to 0.40 m, and stored energy PE = ½kx² jumps 4× to 8.00 J!',ar:'في نابض ثابته '+LRI('k = 100 N/m')+'، قوة '+LRI('20 N')+' تمدده '+LRI('0.20 m')+' ('+LRI('PE = 2.00 J')+'). جرّب مضاعفة القوة إلى '+LRI('40 N')+': تتضاعف الاستطالة إلى '+LRI('0.40 m')+' وتزداد الطاقة '+LRI('PE = ½kx²')+' أربع مرات إلى '+LRI('8.00 J')+'!'}}
];

/* =========================================================
   TOPIC 2: MASS ON A SPRING (SHM) (spring3d & spring 2D)
   ω = √(k/m), T = 2π√(m/k), PE = ½kx², KE = ½mv², E = ½kA²
   ========================================================= */
const PHASE_TAG=['+max → 0','0 → −max','−max → 0','0 → +max'];
const PHASE_SHORT=['+max→0','0→−max','−max→0','0→+max'];
const PHASE_SPAN=['0 → ¼T','¼T → ½T','½T → ¾T','¾T → T'];
function sK(P,t){
 const w=Math.sqrt(P.k/P.m),T=TAU/w,ph=w*t;
 const x=P.A*Math.cos(ph),v=-P.A*w*Math.sin(ph),a=-(P.k/P.m)*x;
 const PE=0.5*P.k*x*x,KE=0.5*P.m*v*v,Etot=0.5*P.k*P.A*P.A;
 const cyc=((ph%TAU)+TAU)%TAU,q=Math.min(3,Math.floor((cyc/TAU)*4));
 return {w,T,f:1/T,ph,cyc,q,x,v,a,PE,KE,Etot,vmax:P.A*w,amax:P.A*w*w};
}
function sPhaseIdx(S,K){return S.stepPhase!=null?S.stepPhase:K.q}

function springCardData(kit,id,L){
 const A=ar(L),P=kit.P,S=kit.state,K=sK(P,S.t),q=sPhaseIdx(S,K);
 if(id==='spring'){
  return {
   title:A?'النابض (ثابت النابض k)':'Spring (spring constant k)',
   desc:A?'النابض الأصلب (k أكبر) يعيد الكتلة أسرع، فيقل الزمن الدوري T = 2π√(m/k).':'A stiffer spring (larger k) pulls harder and makes the oscillation faster (shorter T).',
   rows:[{val:isoAr(L,`k = ${nf(P.k,0)} N/m`),minus:()=>syncKnob(kit,'k',clamp(P.k-10,20,200)),plus:()=>syncKnob(kit,'k',clamp(P.k+10,20,200))}]
  };
 }
 if(id==='mass'){
  return {
   title:A?'الكتلة المهتزة (m)':'Oscillating mass (m)',
   desc:A?'الكتلة الأكبر لها قصور ذاتي أكبر فتتسارع أبطأ، ويزداد الزمن الدوري T = 2π√(m/k).':'More mass has more inertia, slowing the motion and lengthening period T = 2π√(m/k).',
   rows:[{val:isoAr(L,`m = ${nf(P.m,2)} kg`),minus:()=>syncKnob(kit,'m',clamp(+(P.m-.10).toFixed(2),.20,2.50)),plus:()=>syncKnob(kit,'m',clamp(+(P.m+.10).toFixed(2),.20,2.50))}]
  };
 }
 if(id==='amp'){
  return {
   title:A?'سعة الاهتزاز (A)':'Pull amplitude (A)',
   desc:A?'أقصى إزاحة عن الاتزان. تغيّر الطاقة الكلية E = ½kA² ولكنها لا تغيّر الزمن الدوري T!':'Maximum pull from x = 0. Larger A increases total energy E = ½kA², but period T stays the same!',
   rows:[{val:isoAr(L,`A = ${nf(P.A,2)} m`),minus:()=>syncKnob(kit,'A',clamp(+(P.A-.02).toFixed(2),.06,.24)),plus:()=>syncKnob(kit,'A',clamp(+(P.A+.02).toFixed(2),.06,.24))}]
  };
 }
 if(id==='vec'){
  return {
   title:A?'السرعة v والتسارع a':'Velocity v & acceleration a',
   desc:A?'عند ±A تكون v = 0 و |a| عظمى؛ وعند الاتزان x = 0 يكون a = 0 و |v| عظمى.':'At ±A, speed v = 0 and |a| is max. Passing x = 0, a = 0 and speed |v| is max.',
   readonly:isoAr(L,`v = ${sgn(K.v,2)} m/s · a = ${sgn(K.a,1)} m/s² · ${q+1}/4 (${PHASE_SHORT[q]})`)
  };
 }
 return null;
}

const SPR_MOD={
 init(){return {t:0,targetPh:null,stepPhase:null,pendingSlow:null,rects:{},lastL:'en'}},
 onParam(id,v,S){if(id==='m'||id==='k'){S.targetPh=null;S.stepPhase=null}},
 sync(S,P,setSlider){
  if(S.pendingSlow!=null){const v=S.pendingSlow;S.pendingSlow=null;setSlider('slow',v)}
 },
 act(name,S,P,kit){
  if(name==='nextPhase'){
   const K=sK(P,S.t),nextIdx=Math.floor(K.ph/(Math.PI/2)+1e-4)+1;
   S.targetPh=nextIdx*(Math.PI/2);S.stepPhase=(nextIdx-1)%4;
   if(kit)kit.play(true);
  }
  if(name==='toggleSlow'){S.pendingSlow=P.slow<=.08?.45:.05}
 },
 step(dt,P,S,snd,kit){
  const K=sK(P,S.t);
  if(S.targetPh!=null){
   const rate=Math.min(P.slow,.12);
   S.t+=dt*rate;
   if(K.w*S.t>=S.targetPh-1e-6){
    S.t=S.targetPh/K.w;S.targetPh=null;
    if(kit)kit.play(false);
   }
  }else{S.stepPhase=null;S.t+=dt*P.slow}
 },
 readout(S,P,L){
  S.lastL=L;syncChromeLang(L);
  const A=ar(L),K=sK(P,S.t),q=sPhaseIdx(S,K);
  return [
   [A?'الزمن الدوري '+LRI('T'):'Period T',isoAr(L,nf(K.T,2)+' s  ('+`${q+1}/4 ${PHASE_SHORT[q]}`+')')],
   [A?'الموضع '+LRI('x')+' والسرعة '+LRI('v'):'Position x & velocity v',isoAr(L,sgn(K.x,3)+' m · '+sgn(K.v,2)+' m/s')],
   [A?'الطاقة '+LRI('PE / KE / E'):'Energy PE / KE / E',isoAr(L,nf(K.PE,2)+' / '+nf(K.KE,2)+' / '+nf(K.Etot,2)+' J')]
  ];
 },
 badge(S,P,L){
  const K=sK(P,S.t),q=sPhaseIdx(S,K);
  return tr(L,`Phase ${q+1}/4 (${PHASE_SHORT[q]}) · T = ${nf(K.T,2)} s · E = ${nf(K.Etot,2)} J`,
   'الطور '+LRI(`${q+1}/4 (${PHASE_SHORT[q]})`)+' · '+LRI(`T = ${nf(K.T,2)} s`)+' · '+LRI(`E = ${nf(K.Etot,2)} J`));
 },
 draw2d(x,V,C,S,P){
  const W=V.w,H=V.h,wide=W>=620,K=sK(P,S.t),q=sPhaseIdx(S,K);
  x.save();x.direction='ltr';
  /* Top half: large horizontal mass-spring oscillator */
  const topH=wide?H*.48:H*.46;
  const wallX=wide?46:26,rightPad=wide?42:24;
  const cx=wallX+(W-wallX-rightPad)*.56,cy=topH*.54;
  const maxSpan=Math.min(cx-wallX-86,(W-rightPad-cx)-26);
  const scPx=maxSpan/0.24;
  const bx=cx+K.x*scPx;
  const bw=Math.round((wide?56:44)+Math.cbrt(P.m)*18);

  /* Wall + track */
  x.fillStyle=C.dark?'#64748b':'#334155';x.fillRect(wallX-12,cy-54,12,bw/2+58);
  x.strokeStyle=alpha2(C.ink,.42);x.lineWidth=3.5;
  x.beginPath();x.moveTo(wallX-12,cy+bw/2+4);x.lineTo(W-rightPad,cy+bw/2+4);x.stroke();

  /* -A, x = 0, +A markers */
  [[-P.A,'−A'],[0,'x = 0'],[P.A,'+A']].forEach(([xm,tag])=>{
   const mx=cx+xm*scPx;
   x.strokeStyle=xm===0?(C.a||'#2F6FD0'):alpha2(C.muted,.7);x.lineWidth=2;x.setLineDash([5,4]);
   x.beginPath();x.moveTo(mx,cy-52);x.lineTo(mx,cy+bw/2+14);x.stroke();x.setLineDash([]);
   x.fillStyle=xm===0?(C.a||'#2F6FD0'):C.muted;x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='center';
   x.fillText(tag,mx,cy+bw/2+32);
  });

  /* Spring coil + mass block */
  drawCoil2D(x,wallX,cy,bx-bw/2,cy,10,wide?20:15,C.dark?'#cbd5e1':'#475569',3.8);
  x.fillStyle=C.a||'#2F6FD0';
  x.beginPath();x.roundRect?x.roundRect(bx-bw/2,cy-bw/2,bw,bw,9):x.rect(bx-bw/2,cy-bw/2,bw,bw);x.fill();
  x.fillStyle='#fff';x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='center';
  x.fillText(nf(P.m,1)+' kg',bx,cy+5);

  /* Velocity v (green) & Acceleration a (red) arrows */
  const vLen=(K.v/Math.max(.4,K.vmax))*(wide?78:54);
  const aLen=(K.a/Math.max(1,K.amax))*(wide?78:54);
  x.font='700 14px "IBM Plex Mono",monospace';
  if(Math.abs(vLen)>5){
   arrow(x,bx,cy-bw/2-14,bx+vLen,cy-bw/2-14,C.ok||'#1E8A55',3.2);
   x.fillStyle=C.ok||'#1E8A55';x.textAlign=vLen>0?'left':'right';
   x.fillText('v',bx+vLen+(vLen>0?8:-8),cy-bw/2-9);
  }
  if(Math.abs(aLen)>5){
   arrow(x,bx,cy-bw/2-34,bx+aLen,cy-bw/2-34,C.hot||'#D9534F',3.2);
   x.fillStyle=C.hot||'#D9534F';x.textAlign=aLen>0?'left':'right';
   x.fillText('a',bx+aLen+(aLen>0?8:-8),cy-bw/2-29);
  }

  /* Bottom half: 4-phase wave graph (left) + PE / KE bars (right) */
  const bY=topH+14,bH=H-bY-14;
  const gW=wide?W*.58:W-32,gX=16,gH=wide?bH-26:bH*.55;
  const midY=bY+22+gH/2,ampY=gH*.38;
  /* Active quarter band */
  x.fillStyle=alpha2(C.accent||'#2F6FD0',C.dark?.22:.13);
  x.fillRect(gX+q*(gW/4),bY+22,gW/4,gH);
  x.strokeStyle=alpha2(C.ink,.22);x.lineWidth=1;x.setLineDash([4,3]);
  for(let i=1;i<=3;i++){const dx=gX+(i/4)*gW;x.beginPath();x.moveTo(dx,bY+22);x.lineTo(dx,bY+22+gH);x.stroke()}
  x.setLineDash([]);
  x.strokeStyle=alpha2(C.ink,.35);x.lineWidth=1.2;x.beginPath();x.moveTo(gX,midY);x.lineTo(gX+gW,midY);x.stroke();
  const colX=C.a||'#2F6FD0',colV=C.ok||'#1E8A55',colA=C.hot||'#D9534F';
  [[u=>Math.cos(u),colX,2.8],[u=>-Math.sin(u),colV,2.0],[u=>-Math.cos(u),colA,2.0]].forEach(([fn,col,lw])=>{
   x.strokeStyle=col;x.lineWidth=lw;x.beginPath();
   for(let i=0;i<=64;i++){const u=(i/64)*TAU,px=gX+(i/64)*gW,py=midY-fn(u)*ampY;i?x.lineTo(px,py):x.moveTo(px,py)}
   x.stroke();
  });
  const atEnd=S.stepPhase===3&&K.cyc<1e-4,cycDraw=atEnd?TAU:K.cyc,cxDot=gX+(cycDraw/TAU)*gW;
  [[Math.cos(cycDraw),colX],[-Math.sin(cycDraw),colV],[-Math.cos(cycDraw),colA]].forEach(([val,col])=>{
   x.fillStyle=col;x.beginPath();x.arc(cxDot,midY-val*ampY,5.2,0,TAU);x.fill();
  });
  x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='left';
  x.fillStyle=colX;x.fillText('● x',gX,bY+14);
  x.fillStyle=colV;x.fillText('● v',gX+46,bY+14);
  x.fillStyle=colA;x.fillText('● a',gX+92,bY+14);
  x.fillStyle=C.muted;x.font='600 14px "IBM Plex Mono",monospace';
  x.textAlign='left';x.fillText('0',gX,bY+22+gH+18);
  x.textAlign='center';x.fillText('½T',gX+gW*.5,bY+22+gH+18);
  x.textAlign='right';x.fillText('T',gX+gW,bY+22+gH+18);

  /* Energy sharing bars (PE, KE, Total E) */
  const eX=wide?(gX+gW+26):16,eY=wide?(bY+22):(bY+gH+50),eW=wide?(W-eX-18):(W-32);
  const eMax=Math.max(.05,K.Etot),barX=eX+50,barW=Math.max(40,eW-116);
  const bars=[['PE',K.PE,colX],['KE',K.KE,colV],['E',K.Etot,C.brass||'#B8913A']];
  bars.forEach(([lb,val,col],i)=>{
   const yy=eY+i*(wide?38:26),bh=wide?22:16;
   x.fillStyle=col;x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='left';
   x.fillText(lb,eX,yy+bh*.78);
   x.fillStyle=alpha2(C.ink,.1);x.fillRect(barX,yy,barW,bh);
   x.fillStyle=col;x.fillRect(barX,yy,clamp((val/eMax)*barW,3,barW),bh);
   x.fillStyle=C.ink;x.font='600 14px "IBM Plex Mono",monospace';
   x.fillText(nf(val,2)+' J',barX+barW+8,yy+bh*.78);
  });

  S.geo={cx,scPx,mainW:W-wallX-rightPad,mainH:H-28};
  S.rects={
   spring:{x:(wallX+bx-bw/2)/2,y:cy,w:Math.max(64,bx-bw/2-wallX),h:56},
   mass:{x:bx,y:cy,w:Math.max(84,bw+28),h:Math.max(64,bw+18)},
   amp:{x:cx+P.A*scPx,y:cy+bw/2+4,val:P.A,text:nf(P.A,2)+' m'},
   vec:{x:gX+gW*.5,y:midY,w:Math.max(96,gW*.5),h:Math.max(58,gH*.65)}
  };
  x.restore();
 }
};

const GS={};
const SPR_THREE={fov:()=>43,
 build(TH,sc){
  window.__shm3dScene.spring3d=sc;
  lights(TH,sc);const g=GS;
  g.bench=new TH.Mesh(new TH.BoxGeometry(7.2,.24,3.4),new TH.MeshStandardMaterial({color:0xdfe6ec,roughness:.82}));
  g.bench.position.y=-.54;sc.add(g.bench);
  const rail=new TH.Mesh(new TH.BoxGeometry(5.6,.08,.56),new TH.MeshStandardMaterial({color:0x94a3b8,metalness:.6,roughness:.25}));
  rail.position.set(.2,-.38,0);sc.add(rail);
  const wall=new TH.Mesh(new TH.BoxGeometry(.24,1.25,1.4),new TH.MeshStandardMaterial({color:0x334155,roughness:.5}));
  wall.position.set(-2.55,.15,0);sc.add(wall);
  g.coil=makeHelix3D(TH,'x',11,.21,.028);g.coil.position.set(-2.43,.06,0);tagPart(g.coil,'spring');sc.add(g.coil);
  g.coilHit=new TH.Mesh(new TH.CylinderGeometry(.32,.32,1,12),mkHitMat(TH));g.coilHit.rotation.z=Math.PI/2;g.coilHit.userData.part='spring';sc.add(g.coilHit);
  g.block=new TH.Mesh(new TH.BoxGeometry(.64,.60,.64),new TH.MeshStandardMaterial({color:0x2563eb,roughness:.32,metalness:.2}));
  tagPart(g.block,'mass');sc.add(g.block);
  g.massHit=new TH.Mesh(new TH.BoxGeometry(.84,.82,.84),mkHitMat(TH));g.massHit.userData.part='mass';sc.add(g.massHit);
  {const b=g.block;swapModel(TH,'glider-block',b,()=>GS.block===b&&!!b.parent,{body:b})}
  g.mEq=dashLine(TH,0x2563eb,2);setLine(g.mEq,[[0,-.33,-.65],[0,-.33,.65]]);sc.add(g.mEq);
  g.mL=dashLine(TH,0x64748b,2);g.mR=dashLine(TH,0x64748b,2);sc.add(g.mL,g.mR);
  g.ampHitR=new TH.Mesh(new TH.BoxGeometry(.42,.55,1.25),mkHitMat(TH));g.ampHitR.userData.part='amp';
  g.ampHitL=new TH.Mesh(new TH.BoxGeometry(.42,.55,1.25),mkHitMat(TH));g.ampHitL.userData.part='amp';
  sc.add(g.ampHitL,g.ampHitR);
  g.lEq=label3(TH,'x = 0','#2563eb',.26);g.lEq.position.set(0,-.22,.84);sc.add(g.lEq);
  g.lLA=label3(TH,'−A','#64748b',.24);g.lRA=label3(TH,'+A','#64748b',.24);sc.add(g.lLA,g.lRA);
  g.aV=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,0x1e8a55,.24,.16);
  g.aA=new TH.ArrowHelper(new TH.Vector3(-1,0,0),new TH.Vector3(),1,0xd9534f,.24,.16);
  g.lV=label3(TH,'v','#1e8a55',.28);g.lA=label3(TH,'a','#d9534f',.28);
  g.vecHit=new TH.Mesh(new TH.BoxGeometry(1.5,.68,.55),mkHitMat(TH));g.vecHit.userData.part='vec';
  sc.add(g.aV,g.aA,g.lV,g.lA,g.vecHit);
 },
 update(TH,S,P,C,hi){
  const g=GS,K=sK(P,S.t),dark=C.dark,bg=dark?'rgba(15,24,34,.86)':'rgba(255,255,255,.90)';
  g.bench.material.color.set(dark?'#18232c':'#dfe6ec');
  const WSC=6.2,wx=K.x*WSC,wA=P.A*WSC,bs=Math.max(.75,Math.min(1.4,Math.cbrt(P.m/.65)));
  g.block.scale.set(bs,bs,bs);g.block.position.set(wx,-.34+.30*bs,0);
  g.massHit.scale.set(bs,bs,bs);g.massHit.position.set(wx,-.34+.30*bs,0);
  g.block.material.emissive.setHex(hi==='period'||hi==='xva'||hi==='phases'?0x0f2448:0);
  const leftFace=wx-.32*bs,cLen=Math.max(.35,leftFace-(-2.43));
  g.coil.position.y=-.34+.30*bs;g.coil.scale.set(cLen,1,1);
  g.coilHit.position.set(-2.43+cLen/2,-.34+.30*bs,0);g.coilHit.scale.set(1,cLen,1);
  setLine(g.mL,[[-wA,-.33,-.55],[-wA,-.33,.55]]);
  setLine(g.mR,[[wA,-.33,-.55],[wA,-.33,.55]]);
  g.ampHitL.position.set(-wA,-.18,0);g.ampHitR.position.set(wA,-.18,0);
  relabel(g.lEq,'x = 0',dark?'#60a5fa':'#2563eb',bg);
  relabel(g.lLA,'−A',dark?'#94a3b8':'#475569',bg);g.lLA.position.set(-wA,-.22,.76);
  relabel(g.lRA,'+A',dark?'#94a3b8':'#475569',bg);g.lRA.position.set(wA,-.22,.76);
  const vLen=Math.abs(K.v/Math.max(.4,K.vmax))*1.35,aLen=Math.abs(K.a/Math.max(1,K.amax))*1.35;
  const topB=-.34+.60*bs;
  g.vecHit.position.set(wx,topB+.38,0);
  if(vLen>.07){
   const d=K.v>=0?1:-1;setArrow(TH,g.aV,wx,topB+.18,0,d,0,vLen,0);
   relabel(g.lV,'v',dark?'#4ade80':'#15803d',bg);g.lV.position.set(wx+d*(vLen+.22),topB+.18,0);g.lV.visible=true;
  }else{g.aV.visible=g.lV.visible=false}
  if(aLen>.07){
   const d=K.a>=0?1:-1;setArrow(TH,g.aA,wx,topB+.52,0,d,0,aLen,0);
   relabel(g.lA,'a',dark?'#ff8a80':'#c0392b',bg);g.lA.position.set(wx+d*(aLen+.22),topB+.52,0);g.lA.visible=true;
  }else{g.aA.visible=g.lA.visible=false}
 },
 observer(){return {pos:[0,1.75,5.3],look:[-.35,.05,0]}},
 zoom(){return {pos:[0,1.05,3.4],look:[0,.05,0]}},
 ride(){return {pos:[0,4.5,.05],look:[-.2,0,0]}}
};

const SPR_PARAMS=[
 {id:'m',hero:true,label:{en:'Mass m',ar:'الكتلة '+LRI('m')},min:.20,max:2.50,step:.10,value:.50,fmt:v=>(+v).toFixed(2)+' kg'},
 {id:'k',label:{en:'Spring constant k',ar:'ثابت النابض '+LRI('k')},min:20,max:200,step:5,value:80,fmt:v=>v+' N/m'},
 {id:'A',label:{en:'Pull amplitude A',ar:'سعة الاهتزاز '+LRI('A')},min:.06,max:.24,step:.02,value:.12,fmt:v=>(+v).toFixed(2)+' m'},
 {id:'slow',label:{en:'Speed of time',ar:'سرعة الزمن'},min:.02,max:1.00,step:.01,value:.45,fmt:(v,L)=>v>=.99?(L==='ar'?'حقيقي':'real'):'× '+(+v).toFixed(2)}
];
const SPR_BEATS=[
 {label:{en:'Pull and release: x, v, a & energy',ar:'اسحب وأفلت: '+LRI('x, v, a')+' والطاقة'},cam:'observer',reset:true,set:{m:.50,k:80,A:.12,slow:.45},play:true,focus:'energy',
  caption:{en:'Pull the 0.50 kg block to A = 0.12 m and release! At ±A, v = 0 and spring PE is max; at x = 0, a = 0 and KE is max. With m = 0.50 kg and k = 80 N/m, period T = 2π√(0.50 ÷ 80) = 0.50 s.',ar:'اسحب الكتلة ('+LRI('0.50 kg')+') إلى '+LRI('A = 0.12 m')+' وأفلتها! عند '+LRI('±A')+' تكون '+LRI('v = 0')+' وطاقة النابض عظمى، وعند '+LRI('x = 0')+' يكون '+LRI('a = 0')+' وطاقة الحركة عظمى. الزمن الدوري '+LRI('T = 0.50 s')+'.'}},
 {label:{en:'Heavier mass (4× m) → 2× period T',ar:'كتلة أثقل ('+LRI('4× m')+') ← ضعف الزمن الدوري'},cam:'observer',reset:false,set:{m:2.00,k:80,A:.12,slow:.45},play:true,focus:'period',
  caption:{en:'Quadruple the mass from 0.50 kg to 2.00 kg. More inertia makes it accelerate more slowly, doubling the period T = 2π√(m/k) from 0.50 s to 0.99 s!',ar:'ضاعف الكتلة 4 مرات من '+LRI('0.50 kg')+' إلى '+LRI('2.00 kg')+'. يزداد القصور الذاتي فيتضاعف الزمن الدوري '+LRI('T = 2π√(m/k)')+' من '+LRI('0.50 s')+' إلى '+LRI('0.99 s')+'!'}},
 {label:{en:'Softer spring (¼ k) → 2× period T',ar:'نابض ألين ('+LRI('¼ k')+') ← ضعف الزمن الدوري'},cam:'observer',reset:false,set:{m:.50,k:20,A:.12,slow:.45},play:true,focus:'period',
  caption:{en:'Keep m = 0.50 kg and switch to a softer spring (k = 20 N/m instead of 80 N/m). The gentler restoring force again doubles the period T to 0.99 s!',ar:'أبقِ الكتلة '+LRI('0.50 kg')+' واستخدم نابضًا ألين ('+LRI('k = 20 N/m')+' بدلًا من '+LRI('80 N/m')+'). قوة الإرجاع الأضعف تضاعف الزمن الدوري أيضًا إلى '+LRI('0.99 s')+'!'}},
 {label:{en:'Double amplitude A → SAME period T!',ar:'مضاعفة السعة '+LRI('A')+' ← الزمن الدوري ثابت!'},cam:'observer',reset:false,set:{m:.50,k:80,A:.24,slow:.45},play:true,focus:'period',
  caption:{en:'Return to m = 0.50 kg, k = 80 N/m and double the pull amplitude A from 0.12 m to 0.24 m. Total energy quadruples and max speed doubles, so the block covers the wider path in the EXACT same period T = 0.50 s!',ar:'ضاعف السعة '+LRI('A')+' من '+LRI('0.12 m')+' إلى '+LRI('0.24 m')+'. تتضاعف الطاقة 4 مرات وتتضاعف السرعة القصوى، فتقطع الكتلة المسار الأوسع في الزمن الدوري نفسه تمامًا '+LRI('T = 0.50 s')+'!'}},
 {label:{en:'Slow motion: the 4 phases of a wave',ar:'حركة بطيئة: أطوار الموجة الأربعة'},cam:'observer',reset:true,set:{m:.50,k:80,A:.12,slow:.05},play:true,focus:'phases',
  caption:{en:'Slow time down to ×0.05 (or down to ×0.02!) to trace all 4 quarter-wave phases: (1) +max → 0, (2) 0 → −max, (3) −max → 0, and (4) 0 → +max. Press "Next phase (¼T)" to step and pause after each phase!',ar:'أبطئ الزمن إلى '+LRI('×0.05')+' (أو حتى '+LRI('×0.02')+') لمتابعة أطوار الموجة الأربعة: (1) '+LRI('+max → 0')+'، (2) '+LRI('0 → −max')+'، (3) '+LRI('−max → 0')+'، و(4) '+LRI('0 → +max')+'. اضغط "الطور التالي '+LRI('(¼T)')+'" للتوقف بعد كل طور!'}}
];

/* =========================================================
   TOPIC 3: SIMPLE PENDULUM (pend3d & pend 2D)
   Book Example 2: l = 36.9 cm, T = 1.22 s → g ≈ 9.79 m/s²
   ========================================================= */
function pK(P,t){
 const lm=P.lcm/100,w=Math.sqrt(P.g/lm),T=TAU/w;
 const th0=P.th0*Math.PI/180,th=th0*Math.cos(w*t),om=-th0*w*Math.sin(w*t);
 const gCalc=(4*Math.PI*Math.PI*lm)/(T*T);
 return {lm,w,T,th0,th,om,gCalc};
}
function pendCardData(kit,id,L){
 const A=ar(L),P=kit.P,S=kit.state,K=pK(P,S.t);
 if(id==='string'){
  return {
   title:A?'خيط البندول (الطول l)':'Pendulum string (length l)',
   desc:A?'الطول l هو العامل الأساسي الذي يحدد الزمن الدوري T = 2π√(l/g).':'Length l controls the period T = 2π√(l/g) — a 4× longer string doubles T.',
   rows:[
    {val:isoAr(L,`l = ${nf(P.lcm,1)} cm`),minus:()=>syncKnob(kit,'lcm',clamp(+(P.lcm-5).toFixed(1),15,120)),plus:()=>syncKnob(kit,'lcm',clamp(+(P.lcm+5).toFixed(1),15,120))},
    {val:A?'المثال 2':'Example 2',choices:[{label:'36.9 cm',active:Math.abs(P.lcm-36.9)<.1,onClick:()=>{syncKnob(kit,'lcm',36.9);syncKnob(kit,'g',9.79)}}]}
   ]
  };
 }
 if(id==='bob'){
  return {
   title:A?'ثقل البندول (الكتلة m)':'Pendulum bob (mass m)',
   desc:A?'الجاذبية تسحب الثقل الأثقل بقوة أكبر بنفس النسبة، لذلك لا تغيّر الكتلة m الزمن الدوري T!':'Gravity pulls a heavier bob harder in exact proportion, so mass m cancels out and never changes T.',
   rows:[{val:isoAr(L,`m = ${nf(P.m,2)} kg`),minus:()=>syncKnob(kit,'m',clamp(+(P.m-.20).toFixed(2),.20,2.00)),plus:()=>syncKnob(kit,'m',clamp(+(P.m+.20).toFixed(2),.20,2.00))}]
  };
 }
 if(id==='arc'){
  return {
   title:A?'زاوية الإطلاق الصغيرة (θ₀)':'Small release angle (θ₀)',
   desc:A?'للزوايا الصغيرة (≤ 15°)، لا تغيّر زاوية الإطلاق الزمن الدوري T للبندول.':'For small swings (≤ 15°), changing release angle θ₀ leaves period T practically unchanged.',
   rows:[{val:isoAr(L,`θ₀ = ${P.th0}°`),minus:()=>syncKnob(kit,'th0',clamp(P.th0-2,4,15)),plus:()=>syncKnob(kit,'th0',clamp(P.th0+2,4,15))}]
  };
 }
 if(id==='grav'){
  return {
   title:A?'تسارع الجاذبية (g)':'Gravitational field (g)',
   desc:A?'الجاذبية الأقوى تشد البندول أسرع فتقصّر الزمن الدوري؛ ويمكن حسابها من g = 4π²l ÷ T².':'Stronger gravity pulls the bob back faster (shorter T). Find it from g = 4π²l ÷ T².',
   rows:[
    {val:isoAr(L,`g = ${nf(P.g,2)} m/s²`),minus:()=>syncKnob(kit,'g',clamp(+(P.g-.50).toFixed(2),1.60,15.00)),plus:()=>syncKnob(kit,'g',clamp(+(P.g+.50).toFixed(2),1.60,15.00))},
    {val:A?'كوكب':'Preset',choices:[
     {label:A?'الأرض 9.79':'Earth 9.79',active:Math.abs(P.g-9.79)<.05,onClick:()=>syncKnob(kit,'g',9.79)},
     {label:A?'القمر 1.62':'Moon 1.62',active:Math.abs(P.g-1.62)<.05,onClick:()=>syncKnob(kit,'g',1.62)}
    ]}
   ]
  };
 }
 return null;
}

const PEN_MOD={
 init(){return {t:0,swMode:'idle',swT:0,swCount:0,measT:null,measG:null,rects:{},lastL:'en'}},
 onParam(id,v,S){if(id==='lcm'||id==='g'){S.swMode='idle';S.swT=0;S.swCount=0;S.measT=null;S.measG=null}},
 act(name,S,P){
  if(name==='auto10'){S.t=0;S.swMode='auto';S.swT=0;S.swCount=0;S.measT=null;S.measG=null}
  if(name==='tap'){
   if(S.swMode==='manual'){
    S.swMode='done';
    if(S.swT>.2){const Tm=S.swT/10,lm=P.lcm/100;S.measT=Tm;S.measG=(4*Math.PI*Math.PI*lm)/(Tm*Tm)}
   }else{S.t=0;S.swMode='manual';S.swT=0;S.swCount=0;S.measT=null;S.measG=null}
  }
 },
 step(dt,P,S,snd){
  const K=pK(P,S.t),prevN=Math.floor(S.t/K.T);
  S.t+=dt;
  const curN=Math.floor(S.t/K.T);
  if(S.swMode==='auto'){
   S.swT+=dt;
   if(curN>prevN&&S.swCount<10){
    S.swCount=Math.min(10,curN);
    if(snd)snd.blip(S.swCount===10?780:560,.04,.035);
    if(S.swCount>=10){
     S.swT=10*K.T;S.swMode='done';S.measT=K.T;S.measG=(4*Math.PI*Math.PI*K.lm)/(K.T*K.T);
    }
   }
  }else if(S.swMode==='manual'){
   S.swT+=dt;S.swCount=Math.floor(S.swT/K.T);
   if(curN>prevN&&snd)snd.blip(560,.035,.03);
  }
 },
 readout(S,P,L){
  S.lastL=L;syncChromeLang(L);
  const A=ar(L),K=pK(P,S.t);
  return [
   [A?'الزمن الدوري '+LRI('T'):'Period T',isoAr(L,nf(K.T,2)+' s  (10T = '+nf(10*K.T,2)+' s)')],
   [A?'ساعة 10 اهتزازات':'10-swing timer',isoAr(L,nf(S.swT,2)+' s ('+S.swCount+'/10)')],
   [A?'تسارع الجاذبية '+LRI('g'):'Gravity g',isoAr(L,(S.measG!=null?nf(S.measG,2):nf(P.g,2))+' m/s²')]
  ];
 },
 badge(S,P,L){
  const K=pK(P,S.t),isEx2=Math.abs(P.lcm-36.9)<.06&&Math.abs(P.g-9.79)<.02;
  if(isEx2)return tr(L,'Ex. 2: l = 36.9 cm, T = 1.22 s → g ≈ 9.79 m/s²','المثال 2: '+LRI('l = 36.9 cm, T = 1.22 s → g ≈ 9.79 m/s²'));
  return tr(L,`T = 2π√(l/g) = ${nf(K.T,2)} s · mass m & θ₀ don't change T`,LRI(`T = ${nf(K.T,2)} s`)+' · الكتلة والزاوية الصغيرة لا تغيّران '+LRI('T'));
 },
 draw2d(x,V,C,S,P){
  const W=V.w,H=V.h,wide=W>=620,K=pK(P,S.t);
  x.save();x.direction='ltr';
  /* Left: big pendulum apparatus; Right: 10-swing timer box + T vs l curve */
  const pW=wide?W*.48:W,pH=wide?H:H*.47;
  const px0=pW*.50,py0=wide?36:18;
  const minL=wide?90:52,maxL=wide?(pH-98):(pH-54);
  const Lpx=minL+((P.lcm-15)/105)*(maxL-minL);
  const bx=px0+Lpx*Math.sin(K.th),by=py0+Lpx*Math.cos(K.th);
  const br=Math.round((wide?18:13)+Math.cbrt(P.m)*11);

  /* Support beam */
  x.fillStyle=C.dark?'#64748b':'#334155';x.fillRect(px0-64,py0-10,128,10);
  /* Equilibrium vertical dashed line & release arc */
  x.strokeStyle=alpha2(C.a||'#2F6FD0',.55);x.lineWidth=2;x.setLineDash([6,4]);
  x.beginPath();x.moveTo(px0,py0);x.lineTo(px0,py0+Lpx+28);x.stroke();
  x.beginPath();x.arc(px0,py0,Lpx,Math.PI/2-K.th0,Math.PI/2+K.th0);x.stroke();x.setLineDash([]);
  /* Horizontal guide tick from length handle to equilibrium line */
  const hx=px0-Math.min(72,pW*.22),hy=py0+Lpx;
  x.strokeStyle=alpha2(C.accent||'#2F6FD0',.55);x.lineWidth=1.8;x.setLineDash([3,3]);
  x.beginPath();x.moveTo(hx,hy);x.lineTo(px0,hy);x.stroke();x.setLineDash([]);
  /* String */
  x.strokeStyle=C.ink;x.lineWidth=3.2;x.beginPath();x.moveTo(px0,py0);x.lineTo(bx,by);x.stroke();
  /* Bob */
  x.fillStyle=C.brass||'#B8913A';x.beginPath();x.arc(bx,by,br,0,TAU);x.fill();
  x.strokeStyle=alpha2('#000',.2);x.lineWidth=1.5;x.stroke();
  x.fillStyle='#fff';x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='center';
  x.fillText(nf(P.m,1)+'kg',bx,by+5);
  /* Restoring tangent force arrow + gravity arrow down */
  arrow(x,bx,by+br,bx,by+br+Math.min(wide?44:28,16+P.g*(wide?2.2:1.2)),C.a||'#2F6FD0',2.8);
  const fTan=-Math.sin(K.th)*72;
  if(Math.abs(fTan)>4)arrow(x,bx,by,bx+fTan*Math.cos(K.th),by-fTan*Math.sin(K.th),C.hot||'#D9534F',3.2);
  /* Length & angle labels (>= 14 px) */
  x.fillStyle=C.ink;x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='left';
  x.fillText('l = '+nf(P.lcm,1)+' cm',(px0+bx)/2+12,(py0+by)/2);
  x.fillStyle=C.a||'#2F6FD0';
  x.fillText('g = '+nf(P.g,2),bx+br+8,by+br+(wide?22:14));

  /* Right / bottom: 10-swing stopwatch progress + T vs l curve */
  const rx0=wide?pW+20:16,rW=wide?(W-rx0-18):(W-32);
  const swY=wide?26:pH+6,swH=wide?108:44;
  x.fillStyle=alpha2(C.ink,.04);x.strokeStyle=alpha2(C.ink,.18);x.lineWidth=1.2;
  x.beginPath();x.roundRect?x.roundRect(rx0,swY,rW,swH,10):x.rect(rx0,swY,rW,swH);x.fill();x.stroke();
  const tDisp=S.swMode==='idle'?10*K.T:S.swT,cntDisp=S.swMode==='idle'?10:S.swCount;
  x.fillStyle=S.swMode==='done'?(C.ok||'#1E8A55'):(C.a||'#2F6FD0');
  x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='left';
  x.fillText(`t₁₀ = ${nf(tDisp,2)} s  [${cntDisp}/10]`,rx0+12,swY+(wide?26:19));
  const prog=clamp(cntDisp/10,0,1);
  x.fillStyle=alpha2(C.ink,.1);x.fillRect(rx0+12,swY+(wide?36:27),rW-24,wide?12:9);
  x.fillStyle=S.swMode==='done'?(C.ok||'#1E8A55'):(C.brass||'#B8913A');
  x.fillRect(rx0+12,swY+(wide?36:27),Math.max(4,prog*(rW-24)),wide?12:9);
  if(wide){
   const Tm=S.measT!=null?S.measT:K.T,gm=S.measG!=null?S.measG:K.gCalc;
   x.fillStyle=C.ink;x.font='600 14px "IBM Plex Mono",monospace';
   x.fillText(`T = ${nf(Tm,2)} s  →  g = ${nf(gm,2)} m/s²`,rx0+12,swY+78);
  }

  /* T vs l curve */
  const gx0=rx0+46,gy0=swY+swH+(wide?28:12),gw=rW-58,gh=Math.max(wide?66:44,H-gy0-(wide?36:24));
  x.strokeStyle=alpha2(C.ink,.55);x.lineWidth=1.6;
  x.beginPath();x.moveTo(gx0,gy0);x.lineTo(gx0,gy0+gh);x.lineTo(gx0+gw,gy0+gh);x.stroke();
  const tMax=2.6;
  x.strokeStyle=C.a||'#2F6FD0';x.lineWidth=2.8;x.beginPath();
  for(let i=1;i<=50;i++){
   const lVal=(i/50)*1.20,tVal=TAU*Math.sqrt(lVal/P.g);
   const px=gx0+(lVal/1.20)*gw,py=gy0+gh-clamp(tVal/tMax,0,1)*gh;
   i===1?x.moveTo(px,py):x.lineTo(px,py);
  }
  x.stroke();
  const curX=gx0+(K.lm/1.20)*gw,curY=gy0+gh-clamp(K.T/tMax,0,1)*gh;
  x.fillStyle=C.hot||'#D9534F';x.strokeStyle='#fff';x.lineWidth=2;
  x.beginPath();x.arc(curX,curY,7,0,TAU);x.fill();x.stroke();
  x.fillStyle=C.muted;x.font='600 14px "IBM Plex Mono",monospace';
  x.textAlign='left';x.fillText('0',gx0,gy0+gh+18);
  x.textAlign='center';x.fillText('l (cm)',gx0+gw*.5,gy0+gh+18);
  x.textAlign='right';x.fillText('120',gx0+gw,gy0+gh+18);
  x.fillText('2.6s',gx0-6,gy0+12);

  S.geo={py0,minL,maxL,mainW:W-36,mainH:Math.max(Lpx+br+44,H-36)};
  S.rects={
   string:{x:hx,y:hy,val:P.lcm,text:nf(P.lcm,1)+' cm'},
   bob:{x:bx,y:by,w:Math.max(64,br*2+18),h:Math.max(64,br*2+18)},
   arc:{x:px0+Lpx*Math.sin(K.th0)*1.15,y:py0+Lpx*Math.cos(K.th0),w:56,h:52},
   grav:{x:bx,y:by+br+22,w:68,h:48}
  };
  x.restore();
 }
};

const GP={};
const PEN_THREE={fov:()=>43,
 build(TH,sc){
  window.__shm3dScene.pend3d=sc;
  lights(TH,sc);const g=GP;
  const stM=new TH.MeshStandardMaterial({color:0x334155,metalness:.55,roughness:.4});
  g.base=new TH.Mesh(new TH.BoxGeometry(6.0,.18,4.0),new TH.MeshStandardMaterial({color:0xe2e8f0,roughness:.85}));
  g.base.position.y=-1.95;sc.add(g.base);
  const post=new TH.Mesh(new TH.CylinderGeometry(.07,.07,4.2,16),stM);post.position.set(0,.15,-.42);sc.add(post);
  const arm=new TH.Mesh(new TH.BoxGeometry(.24,.10,.56),stM);arm.position.set(0,2.22,-.18);sc.add(arm);
  {const bs=g.base;mountStand(TH,sc,stM,()=>GP.base===bs&&!!bs.parent,[0,-1.86,-.42],-Math.PI/2,[0,2.22,-.42],Math.PI/2)}
  g.eqLine=dashLine(TH,0x2563eb,2);sc.add(g.eqLine);
  g.arc=dashLine(TH,0x64748b,36);sc.add(g.arc);
  g.arcHit=new TH.Mesh(new TH.BoxGeometry(1.4,.42,.55),mkHitMat(TH));g.arcHit.userData.part='arc';sc.add(g.arcHit);
  g.str=new TH.Mesh(new TH.CylinderGeometry(.016,.016,1,10),new TH.MeshStandardMaterial({color:0x475569}));
  tagPart(g.str,'string');sc.add(g.str);
  g.strHit=new TH.Mesh(new TH.CylinderGeometry(.24,.24,1,10),mkHitMat(TH));g.strHit.userData.part='string';sc.add(g.strHit);
  g.bob=new TH.Mesh(new TH.SphereGeometry(.22,24,18),new TH.MeshStandardMaterial({color:0xd49b35,metalness:.7,roughness:.24}));
  tagPart(g.bob,'bob');sc.add(g.bob);
  g.bobHit=new TH.Mesh(new TH.SphereGeometry(.38,14,12),mkHitMat(TH));g.bobHit.userData.part='bob';sc.add(g.bobHit);
  g.gravHit=new TH.Mesh(new TH.CylinderGeometry(.26,.26,.85,10),mkHitMat(TH));g.gravHit.userData.part='grav';sc.add(g.gravHit);
  g.aF=new TH.ArrowHelper(new TH.Vector3(-1,0,0),new TH.Vector3(),1,0xd9534f,.22,.15);
  g.aG=new TH.ArrowHelper(new TH.Vector3(0,-1,0),new TH.Vector3(),.75,0x2563eb,.22,.14);
  g.lL=label3(TH,'l = 36.9 cm','#13232b',.28);
  sc.add(g.aF,g.aG,g.lL);
 },
 update(TH,S,P,C){
  const g=GP,K=pK(P,S.t),dark=C.dark,bg=dark?'rgba(15,24,34,.86)':'rgba(255,255,255,.90)';
  g.base.material.color.set(dark?'#18232c':'#e2e8f0');
  const yPiv=2.18,Lw=0.85+(K.lm/1.20)*2.55;
  const bx=Lw*Math.sin(K.th),by=yPiv-Lw*Math.cos(K.th);
  setLine(g.eqLine,[[0,yPiv,0],[0,yPiv-Lw-.28,0]]);
  const arcPts=[];
  for(let i=0;i<=32;i++){const a=-K.th0+(i/32)*2*K.th0;arcPts.push([Lw*Math.sin(a),yPiv-Lw*Math.cos(a),0])}
  setLine(g.arc,arcPts);
  g.arcHit.position.set(0,yPiv-Lw-.18,0);g.arcHit.scale.set(Math.max(.7,2*Lw*Math.sin(K.th0)+.4),1,1);
  g.str.scale.set(1,Lw,1);g.str.position.set(bx/2,(yPiv+by)/2,0);g.str.rotation.z=K.th;
  g.strHit.scale.set(1,Lw,1);g.strHit.position.set(bx/2,(yPiv+by)/2,0);g.strHit.rotation.z=K.th;
  const bs=Math.max(.72,Math.min(1.45,Math.cbrt(P.m/.50)));
  g.bob.scale.set(bs,bs,bs);g.bob.position.set(bx,by,0);
  g.bobHit.scale.set(bs,bs,bs);g.bobHit.position.set(bx,by,0);
  const gLen=Math.min(1.0,.35+P.g*.055);
  setArrow(TH,g.aG,bx,by-.24*bs,0,0,-1,gLen,0);
  g.gravHit.position.set(bx,by-.24*bs-gLen*.5,0);g.gravHit.scale.set(1,Math.max(.6,gLen),1);
  const fLen=Math.abs(Math.sin(K.th))*3.2;
  if(fLen>.06){
   const sg=K.th>0?-1:1;
   setArrow(TH,g.aF,bx,by,0,sg*Math.cos(K.th),sg*Math.sin(K.th),Math.min(1.1,fLen),0);
  }else g.aF.visible=false;
  relabel(g.lL,'l = '+nf(P.lcm,1)+' cm',dark?'#edf4f7':'#13232b',bg);
  g.lL.position.set(bx*.5-.55,(yPiv+by)*.5,.12);
 },
 observer(){return {pos:[.25,.35,5.3],look:[0,.15,0]}},
 zoom(){return {pos:[.15,.15,3.5],look:[0,.1,0]}},
 ride(){return {pos:[2.1,.4,4.7],look:[0,.15,0]}}
};

const PEN_PARAMS=[
 {id:'lcm',hero:true,label:{en:'Length l',ar:'الطول '+LRI('l')},min:15.0,max:120.0,step:.1,value:36.9,fmt:v=>(+v).toFixed(1)+' cm'},
 {id:'m',label:{en:'Bob mass m',ar:'كتلة الثقل '+LRI('m')},min:.20,max:2.00,step:.10,value:.50,fmt:v=>(+v).toFixed(2)+' kg'},
 {id:'th0',label:{en:'Small angle θ₀',ar:'زاوية الإطلاق '+LRI('θ₀')},min:4,max:15,step:1,value:8,fmt:v=>v+'°'},
 {id:'g',label:{en:'Gravity g',ar:'الجاذبية '+LRI('g')},min:1.60,max:15.00,step:.01,value:9.79,fmt:v=>(+v).toFixed(2)+' m/s²'}
];
const PEN_BEATS=[
 {label:{en:'Example 2: l = 36.9 cm, T = 1.22 s → g',ar:'المثال 2: '+LRI('l = 36.9 cm, T = 1.22 s → g')},cam:'observer',reset:true,set:{lcm:36.9,m:.50,th0:8,g:9.79},play:true,focus:'tpend',
  caption:{en:'Book Example 2: a 36.9 cm (0.369 m) pendulum has a period T = 1.22 s. Rearranging T = 2π√(l/g) gives g = 4π²l ÷ T² = 4π²(0.369) ÷ (1.22)² ≈ 9.79 m/s²!',ar:'المثال 2 في الكتاب: بندول طوله '+LRI('36.9 cm')+' ('+LRI('0.369 m')+') زمنه الدوري '+LRI('T = 1.22 s')+'. من المعادلة نجد '+LRI('g = 4π²l ÷ T² = 4π²(0.369) ÷ 1.22² ≈ 9.79 m/s²')+'!'}},
 {label:{en:'Time 10 swings to measure g',ar:'وقّت 10 اهتزازات لقياس '+LRI('g')},cam:'observer',reset:false,set:{lcm:36.9,m:.50,th0:8,g:9.79},act:'auto10',play:true,focus:'timer',
  caption:{en:'Watch the 10-swing stopwatch count 10 full cycles: 10T = 12.20 s → T = 12.20 ÷ 10 = 1.22 s → g ≈ 9.79 m/s²! You can also use "Manual timer (start)" to time 10 swings yourself.',ar:'راقب ساعة الإيقاف تعدّ 10 اهتزازات كاملة: '+LRI('10T = 12.20 s')+' ومنها '+LRI('T = 1.22 s')+' فنحصل على '+LRI('g ≈ 9.79 m/s²')+'! ويمكنك تجربة الساعة اليدوية بنفسك.'}},
 {label:{en:'4× length l → 2× period T',ar:'مضاعفة الطول 4 مرات ← ضعف '+LRI('T')},cam:'observer',reset:false,set:{lcm:100.0,m:.50,th0:8,g:9.80},play:true,focus:'tpend',
  caption:{en:'Compare l = 25.0 cm (T = 1.00 s) with l = 100.0 cm (1.00 m) on Earth (g = 9.80 m/s²): making the pendulum 4× longer doubles its period T to 2.01 s!',ar:'عند زيادة طول البندول إلى '+LRI('100.0 cm')+' ('+LRI('1.00 m')+'، أي 4 أمثال '+LRI('25 cm')+') على الأرض ('+LRI('g = 9.80 m/s²')+'): يتضاعف الزمن الدوري إلى '+LRI('2.01 s')+'!'}},
 {label:{en:'Change mass m & θ₀ → SAME period T!',ar:'تغيير الكتلة والزاوية الصغيرة ← '+LRI('T')+' ثابت!'},cam:'observer',reset:false,set:{lcm:36.9,m:1.80,th0:14,g:9.79},play:true,focus:'tpend',
  caption:{en:'Make the bob 3.6× heavier (1.80 kg) and release from 14° instead of 8° at l = 36.9 cm. Gravity pulls the heavier bob proportionally harder, so mass cancels out and T stays 1.22 s!',ar:'اجعل الثقل أثقل ('+LRI('1.80 kg')+') وأطلقه من زاوية '+LRI('14°')+' عند '+LRI('l = 36.9 cm')+'. تلغى الكتلة من المعادلة فيبقى الزمن الدوري '+LRI('T = 1.22 s')+' دون تغيير!'}}
];

/* =========================================================
   TOPIC 4: RESONANCE (res3d & res 2D)
   f₀ = (1/2π)√(g/l), periodic pushes at f = f₀
   ========================================================= */
function rNat(P){
 const g=9.80,w0=Math.sqrt(g/P.l),f0=w0/TAU,T0=1/f0;
 const gam=[0.16,0.25,0.36][P.damp-1]||0.16;
 const ad=[0.38,0.54,0.70][P.F0-1]||0.54;
 const ampOf=f=>{const wd=TAU*f;return (ad/Math.sqrt(Math.pow(w0*w0-wd*wd,2)+Math.pow(2*gam*wd,2)))*(180/Math.PI)};
 return {g,w0,f0,T0,gam,ad,ampSteady:ampOf(P.fd),ampPeak:ampOf(f0),ampOf};
}
function resCardData(kit,id,L){
 const A=ar(L),P=kit.P,S=kit.state,N=rNat(P),onRes=Math.abs(P.fd-N.f0)<.035;
 if(id==='driver'){
  return {
   title:A?'الدافع الدوري (التردد f)':'Periodic driver (push frequency f)',
   desc:A?'عندما يساوي تردد الدفع f التردد الطبيعي للأرجوحة f₀، تضيف كل دفعة طاقة وتنمو السعة بالرنين.':'When push frequency f matches natural frequency f₀, every push adds energy and builds resonance.',
   rows:[
    {val:isoAr(L,`f = ${nf(P.fd,2)} Hz`),minus:()=>syncKnob(kit,'fd',clamp(+(P.fd-.05).toFixed(2),.20,1.00)),plus:()=>syncKnob(kit,'fd',clamp(+(P.fd+.05).toFixed(2),.20,1.00))},
    {val:isoAr(L,`f₀ = ${nf(N.f0,2)} Hz`),choices:[{label:A?'طابق f = f₀':'Match f = f₀',active:onRes,onClick:()=>syncKnob(kit,'fd',+N.f0.toFixed(2))}]}
   ]
  };
 }
 if(id==='rope'){
  return {
   title:A?'حبال الأرجوحة (الطول l)':'Swing ropes (length l)',
   desc:A?'طول الأرجوحة يحدد ترددها الطبيعي f₀ = 1 ÷ (2π√(l/g)). حبل أقصر يعني ترددًا طبيعيًا أعلى.':'Swing length l sets the natural frequency f₀ = 1 ÷ (2π√(l/g)). Shorter ropes mean higher f₀.',
   rows:[{val:isoAr(L,`l = ${nf(P.l,2)} m`),minus:()=>syncKnob(kit,'l',clamp(+(P.l-.10).toFixed(2),.50,1.80)),plus:()=>syncKnob(kit,'l',clamp(+(P.l+.10).toFixed(2),.50,1.80))}]
  };
 }
 if(id==='swing'){
  const dampLabels=A?['منخفضة','متوسطة','عالية']:['Low','Medium','High'];
  return {
   title:A?'الأرجوحة والسعة':'Swing & amplitude',
   desc:A?'مقاومة الهواء تضع حدًا لنمو السعة؛ عند الرنين تنمو السعة بقوة حتى مع دفعات صغيرة.':'Air damping limits how high the swing climbs. At resonance, tiny pushes still build a big swing.',
   rows:[
    {val:(A?'مقاومة الهواء: ':'Damping: ')+dampLabels[P.damp-1],minus:()=>syncKnob(kit,'damp',clamp(P.damp-1,1,3)),plus:()=>syncKnob(kit,'damp',clamp(P.damp+1,1,3))}
   ],
   readonly:A?(onRes?'رنين! السعة المستقرة ≈ '+LRI(nf(N.ampSteady,1)+'°'):'خارج الرنين: السعة المستقرة ≈ '+LRI(nf(N.ampSteady,1)+'°')):(onRes?`RESONANCE! Steady ≈ ${nf(N.ampSteady,1)}°`:`Off resonance: steady ≈ ${nf(N.ampSteady,1)}°`)
  };
 }
 if(id==='curve'){
  return {
   title:A?'التردد الطبيعي (f₀)':'Natural frequency (f₀)',
   desc:A?'القمة العالية في منحنى الرنين تقع تمامًا عند التردد الطبيعي f₀ للأرجوحة.':'The tall peak on the resonance curve sits right at the swing’s natural frequency f₀.',
   rows:[
    {val:isoAr(L,`f₀ = ${nf(N.f0,2)} Hz`),choices:[{label:A?'اضبط f = f₀':'Set f = f₀',active:onRes,onClick:()=>syncKnob(kit,'fd',+N.f0.toFixed(2))}]}
   ]
  };
 }
 return null;
}

const RES={
 init(){return {t:0,th:0,om:0,peakDeg:0,rects:{},lastL:'en'}},
 onParam(id,v,S){if(id==='fd'||id==='l'){S.t=0;S.th=0;S.om=0;S.peakDeg=0}},
 act(name,S,P,kit){
  if(name==='match'){
   const N=rNat(P);
   if(kit)syncKnob(kit,'fd',+N.f0.toFixed(2));else P.fd=+N.f0.toFixed(2);
   S.t=0;S.th=0;S.om=0;S.peakDeg=0;
  }
 },
 step(dt,P,S){
  const N=rNat(P),wd=TAU*P.fd,sub=6,h=Math.min(.05,dt)/sub;
  for(let i=0;i<sub;i++){
   S.t+=h;
   const push=N.ad*Math.cos(wd*S.t);
   const acc=-(N.g/P.l)*Math.sin(S.th)-2*N.gam*S.om+push;
   S.om+=acc*h;S.th+=S.om*h;
  }
  const curDeg=Math.abs(S.th)*180/Math.PI;
  S.peakDeg=Math.max(curDeg,S.peakDeg*(1-0.22*Math.min(.05,dt)));
 },
 readout(S,P,L){
  S.lastL=L;syncChromeLang(L);
  const A=ar(L),N=rNat(P),onRes=Math.abs(P.fd-N.f0)<.035;
  return [
   [A?'التردد الطبيعي '+LRI('f₀'):'Natural freq. f₀',isoAr(L,nf(N.f0,2)+' Hz (T₀ = '+nf(N.T0,2)+' s)')],
   [A?'تردد الدفع '+LRI('f'):'Push frequency f',isoAr(L,nf(P.fd,2)+' Hz')],
   [A?'سعة التأرجح':'Swing amplitude',isoAr(L,nf(S.peakDeg,1)+'°')+' · '+(onRes?(A?'رنين ✓':'Resonance ✓'):(A?'خارج الرنين':'Off resonance'))]
  ];
 },
 badge(S,P,L){
  const N=rNat(P),onRes=Math.abs(P.fd-N.f0)<.035;
  if(onRes)return tr(L,`Resonance (f ≈ f₀ = ${nf(N.f0,2)} Hz): amplitude grows to ${nf(S.peakDeg,1)}°!`,'رنين ('+LRI(`f ≈ f₀ = ${nf(N.f0,2)} Hz`)+'): السعة تنمو إلى '+LRI(nf(S.peakDeg,1)+'°')+'!');
  return tr(L,`Off resonance (f = ${nf(P.fd,2)} vs f₀ = ${nf(N.f0,2)} Hz): stays small`,'خارج الرنين ('+LRI(`f = ${nf(P.fd,2)}`)+' مقابل '+LRI(`f₀ = ${nf(N.f0,2)} Hz`)+'): سعة صغيرة');
 },
 draw2d(x,V,C,S,P){
  const W=V.w,H=V.h,wide=W>=620,N=rNat(P);
  x.save();x.direction='ltr';
  /* Left: big swing & periodic pusher; Right: big resonance curve */
  const sW=wide?W*.47:W,sH=wide?H:H*.54;
  const px0=sW*.56,py0=wide?36:26;
  const maxLen=wide?(sH-84):(sH-66);
  const Lpx=Math.max(82,(P.l/1.80)*maxLen);
  const bx=px0+Lpx*Math.sin(S.th),by=py0+Lpx*Math.cos(S.th);
  const pushF=Math.cos(TAU*P.fd*S.t);

  /* A-frame swing set */
  x.strokeStyle=C.dark?'#64748b':'#475569';x.lineWidth=5;
  x.beginPath();x.moveTo(px0-Math.min(104,sW*.28),py0+maxLen+24);x.lineTo(px0,py0-4);x.lineTo(px0+Math.min(104,sW*.28),py0+maxLen+24);x.stroke();
  /* Equilibrium vertical dashed line */
  x.strokeStyle=alpha2(C.a||'#2F6FD0',.5);x.lineWidth=1.8;x.setLineDash([6,4]);
  x.beginPath();x.moveTo(px0,py0);x.lineTo(px0,py0+Lpx+26);x.stroke();x.setLineDash([]);
  /* Rope + wooden seat + rider */
  x.strokeStyle=C.ink;x.lineWidth=3.2;x.beginPath();x.moveTo(px0,py0);x.lineTo(bx,by);x.stroke();
  x.save();x.translate(bx,by);x.rotate(-S.th);
  x.fillStyle='#b45309';x.fillRect(-24,-5,48,10);
  x.fillStyle=C.a||'#2F6FD0';x.beginPath();x.arc(0,-20,15,0,TAU);x.fill();
  x.restore();
  /* Periodic driver / pusher on the left */
  const pBaseX=Math.max(46,px0-Math.min(134,sW*.36)),pBaseY=py0+Lpx*.82,pLen=pushF*48;
  x.fillStyle='#64748b';x.fillRect(pBaseX-14,pBaseY-18,16,36);
  if(Math.abs(pLen)>4)arrow(x,pBaseX,pBaseY,pBaseX+pLen,pBaseY,pushF*S.om>=0?(C.ok||'#1E8A55'):(C.hot||'#D9534F'),3.6);
  x.fillStyle=C.ink;x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='center';
  x.fillText('f = '+nf(P.fd,2)+' Hz',pBaseX+10,pBaseY+36);

  /* Right / bottom: Resonance curve (Amplitude vs f) */
  const gx0=wide?sW+48:52,gy0=wide?44:sH+28,gw=wide?(W-gx0-22):(W-gx0-20),gh=wide?(H-gy0-46):(H-gy0-36);
  const fMin=0.15,fMax=1.05,yMax=Math.max(32,N.ampPeak*1.12);
  const px=f=>gx0+((f-fMin)/(fMax-fMin))*gw,py=a=>gy0+gh-clamp(a/yMax,0,1)*gh;
  x.strokeStyle=alpha2(C.ink,.55);x.lineWidth=1.8;
  x.beginPath();x.moveTo(gx0,gy0);x.lineTo(gx0,gy0+gh);x.lineTo(gx0+gw,gy0+gh);x.stroke();
  /* Vertical f₀ dashed line */
  x.strokeStyle=alpha2(C.brass||'#B8913A',.85);x.lineWidth=2;x.setLineDash([5,4]);
  x.beginPath();x.moveTo(px(N.f0),gy0);x.lineTo(px(N.f0),gy0+gh);x.stroke();x.setLineDash([]);
  /* Curve */
  x.strokeStyle=C.a||'#2F6FD0';x.lineWidth=3;x.beginPath();
  for(let i=0;i<=80;i++){
   const f=fMin+(i/80)*(fMax-fMin),a=N.ampOf(f);
   i?x.lineTo(px(f),py(a)):x.moveTo(px(f),py(a));
  }
  x.stroke();
  /* Steady hollow circle + current live amplitude dot */
  x.strokeStyle=C.hot||'#D9534F';x.lineWidth=2.2;
  x.beginPath();x.arc(px(P.fd),py(N.ampSteady),6.5,0,TAU);x.stroke();
  x.fillStyle=C.hot||'#D9534F';
  x.beginPath();x.arc(px(P.fd),py(S.peakDeg),7,0,TAU);x.fill();
  /* Labels (>= 14 px) */
  x.fillStyle=C.brass||'#B8913A';x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='center';
  x.fillText('f₀ = '+nf(N.f0,2)+' Hz',clamp(px(N.f0),gx0+54,gx0+gw-54),gy0+14);
  x.fillStyle=C.muted;x.font='600 14px "IBM Plex Mono",monospace';
  x.textAlign='left';x.fillText('0.2',gx0,gy0+gh+20);
  x.textAlign='center';x.fillText('f (Hz)',gx0+gw*.5,gy0+gh+20);
  x.textAlign='right';x.fillText('1.0',gx0+gw,gy0+gh+20);
  x.fillText(nf(yMax,0)+'°',gx0-6,gy0+12);

  S.geo={gx0,gw,fMin,fMax,mainW:W-34,mainH:Math.max(maxLen+40,H-36)};
  S.rects={
   driver:{x:pBaseX+6,y:pBaseY,w:72,h:64},
   rope:{x:(px0+bx)/2,y:(py0+by)/2,w:62,h:Math.max(60,Lpx*.55)},
   swing:{x:bx,y:by-12,w:68,h:62},
   curve:{x:px(P.fd),y:py(N.ampSteady),val:P.fd,text:nf(P.fd,2)+' Hz'}
  };
  x.restore();
 }
};

const GR={};
const RES_THREE={fov:()=>44,
 build(TH,sc){
  window.__shm3dScene.res3d=sc;
  lights(TH,sc);const g=GR;
  g.ground=new TH.Mesh(new TH.BoxGeometry(7.0,.18,4.4),new TH.MeshStandardMaterial({color:0xe2e8f0,roughness:.86}));
  g.ground.position.y=-1.95;sc.add(g.ground);
  const frameM=new TH.MeshStandardMaterial({color:0x334155,metalness:.45,roughness:.45});
  const topBar=new TH.Mesh(new TH.CylinderGeometry(.065,.065,2.2,14),frameM);
  topBar.rotation.x=Math.PI/2;topBar.position.set(0,2.22,0);tagPart(topBar,'curve');sc.add(topBar);
  g.barHit=new TH.Mesh(new TH.BoxGeometry(.48,.48,2.3),mkHitMat(TH));g.barHit.position.set(0,2.22,0);g.barHit.userData.part='curve';sc.add(g.barHit);
  [-1,1].forEach(sz=>[-1,1].forEach(sx=>{
   const leg=new TH.Mesh(new TH.CylinderGeometry(.055,.055,4.45,12),frameM);
   leg.position.set(sx*.75,.14,sz*.96);leg.rotation.z=sx*.34;sc.add(leg);
  }));
  g.swing=new TH.Group();g.swing.position.set(0,2.22,0);
  const ropeM=new TH.MeshStandardMaterial({color:0x64748b,roughness:.7});
  g.ropeF=new TH.Mesh(new TH.CylinderGeometry(.016,.016,1,8),ropeM);
  g.ropeB=new TH.Mesh(new TH.CylinderGeometry(.016,.016,1,8),ropeM);
  g.ropeHit=new TH.Mesh(new TH.BoxGeometry(.44,1,.88),mkHitMat(TH));g.ropeHit.userData.part='rope';
  g.seatGrp=new TH.Group();g.seatGrp.userData.part='swing';
  const seat=new TH.Mesh(new TH.BoxGeometry(.46,.07,.76),new TH.MeshStandardMaterial({color:0xb45309,roughness:.6}));
  const rider=new TH.Mesh(new TH.CylinderGeometry(.16,.18,.48,16),new TH.MeshStandardMaterial({color:0x2563eb,roughness:.35}));
  rider.position.y=.27;
  const head=new TH.Mesh(new TH.SphereGeometry(.14,16,14),new TH.MeshStandardMaterial({color:0xf59e0b,roughness:.4}));
  head.position.y=.64;
  tagPart(seat,'swing');tagPart(rider,'swing');tagPart(head,'swing');
  g.seatHit=new TH.Mesh(new TH.BoxGeometry(.72,.96,.94),mkHitMat(TH));g.seatHit.position.y=.35;g.seatHit.userData.part='swing';
  g.seatGrp.add(seat,rider,head,g.seatHit);
  {const sg=g.seatGrp;swapModel(TH,'swing-rider',[seat,rider,head],()=>GR.seatGrp===sg&&!!sg.parent,{seat,shirt:rider,skin:head},sg)}
  g.swing.add(g.ropeF,g.ropeB,g.ropeHit,g.seatGrp);sc.add(g.swing);
  const pPost=new TH.Mesh(new TH.BoxGeometry(.22,1.6,.26),frameM);pPost.position.set(-1.95,-1.08,0);tagPart(pPost,'driver');sc.add(pPost);
  g.piston=new TH.Mesh(new TH.CylinderGeometry(.055,.055,.55,12),new TH.MeshStandardMaterial({color:0xd97706,metalness:.5,roughness:.3}));
  g.piston.rotation.z=Math.PI/2;tagPart(g.piston,'driver');sc.add(g.piston);
  g.drvHit=new TH.Mesh(new TH.BoxGeometry(.95,1.8,.75),mkHitMat(TH));g.drvHit.position.set(-1.75,-.85,0);g.drvHit.userData.part='driver';sc.add(g.drvHit);
  g.aPush=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,0x1e8a55,.24,.16);
  g.lPush=label3(TH,'push f','#1e8a55',.28);
  g.eqLine=dashLine(TH,0x2563eb,2);
  sc.add(g.aPush,g.lPush,g.eqLine);
 },
 update(TH,S,P,C){
  const g=GR,dark=C.dark,bg=dark?'rgba(15,24,34,.86)':'rgba(255,255,255,.90)';
  g.ground.material.color.set(dark?'#18232c':'#e2e8f0');
  const Lw=1.55+(P.l/1.80)*1.95;
  g.ropeF.scale.set(1,Lw,1);g.ropeF.position.set(0,-Lw/2,.32);
  g.ropeB.scale.set(1,Lw,1);g.ropeB.position.set(0,-Lw/2,-.32);
  g.ropeHit.scale.set(1,Math.max(.6,Lw-.45),1);g.ropeHit.position.set(0,-Lw/2+.18,0);
  g.seatGrp.position.set(0,-Lw,0);
  g.swing.rotation.z=S.th;
  setLine(g.eqLine,[[0,2.22,0],[0,2.22-Lw-.25,0]]);
  const pushF=Math.cos(TAU*P.fd*S.t),ySeat=Math.max(-1.6,2.22-Lw);
  g.piston.position.set(-1.72+pushF*.22,ySeat+.2,0);
  g.drvHit.position.set(-1.75,ySeat+.2,0);
  const inStep=pushF*S.om>=-0.005,colHex=inStep?0x1e8a55:0xd9534f;
  g.aPush.setColor(new TH.Color(colHex));
  const aLen=Math.abs(pushF)*.85;
  if(aLen>.06)setArrow(TH,g.aPush,-1.45,ySeat+.2,0,pushF>=0?1:-1,0,aLen,0);
  else g.aPush.visible=false;
  relabel(g.lPush,'f = '+nf(P.fd,2)+' Hz',inStep?(dark?'#4ade80':'#15803d'):(dark?'#ff8a80':'#c0392b'),bg);
  g.lPush.position.set(-1.75,ySeat+.65,.15);
 },
 observer(){return {pos:[.15,.45,5.7],look:[-.3,.1,0]}},
 zoom(){return {pos:[-.2,.2,3.8],look:[-.35,-.1,0]}},
 ride(){return {pos:[2.3,.65,4.9],look:[-.2,.1,0]}}
};

const RES_PARAMS=[
 {id:'fd',hero:true,label:{en:'Push frequency f',ar:'تردد الدفع '+LRI('f')},min:.20,max:1.00,step:.01,value:.50,fmt:v=>(+v).toFixed(2)+' Hz'},
 {id:'l',label:{en:'Swing length l',ar:'طول الأرجوحة '+LRI('l')},min:.50,max:1.80,step:.05,value:1.00,fmt:v=>(+v).toFixed(2)+' m'},
 {id:'F0',label:{en:'Small push size',ar:'مقدار الدفعة الصغيرة'},min:1,max:3,step:1,value:2,fmt:(v,L)=>[[L==='ar'?'خفيفة':'Gentle'],[L==='ar'?'متوسطة':'Medium'],[L==='ar'?'أقوى قليلًا':'Firm']][v-1][0]},
 {id:'damp',label:{en:'Air damping',ar:'مقاومة الهواء'},min:1,max:3,step:1,value:1,fmt:(v,L)=>[[L==='ar'?'منخفضة':'Low'],[L==='ar'?'متوسطة':'Medium'],[L==='ar'?'عالية':'High']][v-1][0]}
];
const RES_BEATS=[
 {label:{en:'Resonance (f = f₀): amplitude grows!',ar:'الرنين ('+LRI('f = f₀')+'): السعة تنمو!'},cam:'observer',reset:true,set:{fd:.50,l:1.00,F0:2,damp:1},play:true,focus:'curve',
  caption:{en:'A 1.00 m swing has natural frequency f₀ = 0.50 Hz (one swing every 2.0 s). Small periodic pushes at f = 0.50 Hz hit at the right moment every cycle, making the amplitude climb past 25°!',ar:'أرجوحة طولها '+LRI('1.00 m')+' ترددها الطبيعي '+LRI('f₀ = 0.50 Hz')+' (اهتزازة كل ثانيتين). الدفعات الصغيرة عند '+LRI('f = 0.50 Hz')+' تأتي في اللحظة المناسبة في كل دورة، فتنمو السعة فوق '+LRI('25°')+'!'}},
 {label:{en:'Push too slowly (f < f₀): no buildup',ar:'دفع بطيء ('+LRI('f < f₀')+'): لا تتراكم السعة'},cam:'observer',reset:false,set:{fd:.25,l:1.00,F0:2,damp:1},play:true,focus:'push',
  caption:{en:'Slow the pushes to f = 0.25 Hz while f₀ is still 0.50 Hz. Half the pushes arrive while the swing is coming backward, fighting its motion — so the amplitude stays tiny (~2°)!',ar:'أبطئ تردد الدفع إلى '+LRI('f = 0.25 Hz')+' بينما '+LRI('f₀ = 0.50 Hz')+'. تأتي بعض الدفعات والأرجوحة عائدة للخلف فتعاكس حركتها وتبقى السعة صغيرة جدًا!'}},
 {label:{en:'Push too fast (f > f₀): cancels out',ar:'دفع سريع ('+LRI('f > f₀')+'): يلغي بعضه'},cam:'observer',reset:false,set:{fd:.85,l:1.00,F0:2,damp:1},play:true,focus:'push',
  caption:{en:'Push rapidly at f = 0.85 Hz. The pushes alternate too quickly for the 0.50 Hz swing to follow, canceling out to less than 2° of wobble.',ar:'ادفع بسرعة عند '+LRI('f = 0.85 Hz')+'. تتبدل الدفعات أسرع من إيقاع الأرجوحة الطبيعي فتلغي بعضها ولا تتجاوز السعة درجتين.'}},
 {label:{en:'Shorter swing → higher f₀ (0.67 Hz)',ar:'أرجوحة أقصر ← تردد طبيعي أعلى ('+LRI('0.67 Hz')+')'},cam:'observer',reset:false,set:{fd:.67,l:.55,F0:2,damp:1},play:true,focus:'curve',
  caption:{en:'Shorten the swing ropes to l = 0.55 m: its natural frequency rises to f₀ = 0.67 Hz. Matching the pushes to 0.67 Hz hits the new resonance peak!',ar:'قصّر حبل الأرجوحة إلى '+LRI('l = 0.55 m')+': يرتفع ترددها الطبيعي إلى '+LRI('f₀ = 0.67 Hz')+'. ضبط الدفعات عند '+LRI('0.67 Hz')+' يحقق الرنين الجديد!'}}
];

/* =========================================================
   SCREEN FACTORY (creates calm 3D and calm 2D kits per topic)
   ========================================================= */
function mountHooke(is3d){
 const sel=is3d?'#p-hooke3d':'#p-hooke',host=$(sel);
 let kit=null,card=null,board=null,below=null;
 const panelOpts={
  actions:[{id:'addPt',onClick:()=>{HOO_MOD.act('addPt',kit.state,kit.P);syncUI(kit.state,kit.P,kit.state.lastL)}}],
  moreActions:[{id:'clrPts',onClick:()=>{HOO_MOD.act('clrPts',kit.state,kit.P);syncUI(kit.state,kit.P,kit.state.lastL)}}]
 };
 function syncUI(S,P,L){
  const A=ar(L);S.lastL=L;
  const ui=ensureCalmPanel(host,panelOpts);
  below=ensureBelow(host);
  if(!ui)return;
  ui.tip.textContent=A?(is3d?'انقر على النابض أو الوزن أو سهم الاستطالة أو القوة في العرض ثلاثي الأبعاد لتغييرها.':'انقر على النابض أو الوزن أو الاستطالة أو المثلث، أو اسحب الوزن للأعلى والأسفل.'):(is3d?'Tap the spring, load, stretch or force arrow in 3D to change it.':'Tap the spring, load, stretch or shaded triangle, or drag the load up and down.');
  ui.sum.textContent=A?'مزيد من الإعدادات':'More settings';
  ui.calcH.textContent=A?'كيف نحسبها':'How to calculate';
  const K=hCalc(P);
  ui.calcLines.textContent=K.isEx1
   ?`k = F ÷ x = 56 ÷ 0.18 ≈ 310 N/m (Ex. 1)\nPE = ½kx² = ½ × 310 × 0.18² ≈ 5.0 J`
   :`F = −kx = −(${nf(K.k,0)})(${nf(K.x,3)}) = ${nf(K.Fsp,1)} N\nPE = ½kx² = ½(${nf(K.k,0)})(${nf(K.x,3)})² = ${nf(K.PE,2)} J`;
  const ab=ui.acts&&ui.acts.querySelector('[data-act="addPt"]');
  if(ab)ab.textContent=A?'أضف نقطة (+)':'Add point (+)';
  const cb=ui.more.querySelector('[data-mact="clrPts"]');
  if(cb)cb.textContent=A?'مسح النقاط':'Clear points';
  below.note.textContent=K.isEx1
   ?(A?'المثال 1: كيس بطاطس 56 N يمدد النابض 18 cm فيكون k ≈ 310 N/m و PE ≈ 5.0 J.':'Example 1: a 56 N potato bag stretches the spring 18 cm (k ≈ 310 N/m, PE ≈ 5.0 J).')
   :(A?'تتناسب استطالة النابض طرديًا مع القوة المعلّقة، والمساحة تحت الخط تساوي طاقة الوضع المختزنة PE.':'Stretch x grows in proportion to load F; slope is k and triangle area is stored energy PE.');
  below.key.innerHTML=A
   ?'<b>F</b> القوة (N) · <b>k</b> ثابت النابض (N/m) · <b>x</b> الاستطالة عن الاتزان (m) · <b>PE</b> طاقة الوضع المرونية (J)'
   :'<b>F</b> force (N) · <b>k</b> spring constant (N/m) · <b>x</b> stretch from equilibrium (m) · <b>PE</b> elastic potential energy (J)';
  if(card)card.refresh(L);
  if(board)board.place(S.rects,L);
 }
 const mod={
  init:P=>HOO_MOD.init(P),
  onParam:(id,v,S,P)=>HOO_MOD.onParam(id,v,S,P),
  act:(n,S,P)=>HOO_MOD.act(n,S,P),
  step:(dt,P,S)=>HOO_MOD.step(dt,P,S),
  readout:(S,P,L)=>{const r=HOO_MOD.readout(S,P,L);syncUI(S,P,L);return r},
  badge:(S,P,L)=>HOO_MOD.badge(S,P,L),
  draw2d:(x,V,C,S,P)=>{HOO_MOD.draw2d(x,V,C,S,P);if(board)board.place(S.rects,S.lastL)},
  three:is3d?Object.assign({},HOO_THREE,{
   tap(id,S,P,info){
    if(!card)return;
    if(!id){card.close();return}
    card.open(id,info?{x:info.x,y:info.y}:null,false);
   }
  }):null
 };
 kit=SimKit.mount(host,{
  id:is3d?'hooke3d':'hooke',lang:uiLang,cam:'observer',no3d:!is3d,
  title:{en:is3d?"Hooke's law 3D":"Hooke's law 2D",ar:is3d?'قانون هوك ثلاثي الأبعاد':'قانون هوك ثنائي الأبعاد'},
  ui:{en:{ride:'Side angle'},ar:{ride:'زاوية جانبية'}},
  alt:{en:"Hooke's law F = −kx, Force-vs-Stretch graph slope k and elastic energy PE = ½kx².",ar:'قانون هوك F = −kx ومنحنى القوة والاستطالة وطاقة الوضع المرونية PE = ½kx².'},
  params:HOO_PARAMS,elements:[],beats:is3d?HOO_BEATS:[],module:mod
 });
 card=makeCardCtrl(host,(id,L)=>hookeCardData(kit,id,L),()=>syncUI(kit.state,kit.P,kit.state.lastL));
 if(!is3d){
  board=createTapBoard(host,card,{parts:[
   {id:'spring',en:'Spring (k)',ar:'النابض (k)'},
   {id:'load',en:'Drag or tap hanging load F',ar:'اسحب أو انقر على الوزن المعلّق F',drag:true,min:0,max:60,
    onDrag:(px,py)=>{
     const g=kit.state.geo;if(!g)return;
     const xWant=clamp((py-g.yEq)/g.scalePx,0,g.maxRef);
     const fNew=clamp(+(xWant*kit.P.k).toFixed(1),0,60);
     syncKnob(kit,'F',fNew);
    },
    onKey:dir=>{
     const step=kit.P.scn===0?0.5:2.0;
     syncKnob(kit,'F',clamp(+(kit.P.F+dir*step).toFixed(1),0,60));
    }},
   {id:'stretch',en:'Stretch x',ar:'الاستطالة x'},
   {id:'force',en:'Restoring force F = −kx',ar:'قوة الإرجاع F = −kx'},
   {id:'energy',en:'Elastic energy PE triangle',ar:'مثلث طاقة الوضع المرونية PE'}
  ]});
 }
 syncUI(kit.state,kit.P,uiLang);
 return kit;
}

function mountSpring(is3d){
 const sel=is3d?'#p-spring3d':'#p-spring',host=$(sel);
 let kit=null,card=null,board=null,below=null;
 const panelOpts={
  actions:[
   {id:'slow',onClick:()=>{SPR_MOD.act('toggleSlow',kit.state,kit.P,kit);syncKnob(kit,'slow',kit.P.slow<=.08?.45:.05);syncUI(kit.state,kit.P,kit.state.lastL)}},
   {id:'phase',onClick:()=>{SPR_MOD.act('nextPhase',kit.state,kit.P,kit);syncUI(kit.state,kit.P,kit.state.lastL)}}
  ]
 };
 function syncUI(S,P,L){
  const A=ar(L);S.lastL=L;
  const ui=ensureCalmPanel(host,panelOpts);
  below=ensureBelow(host);
  if(!ui)return;
  ui.tip.textContent=A?(is3d?'انقر على النابض أو الكتلة أو علامات ±A أو الأسهم في العرض ثلاثي الأبعاد لتغييرها.':'انقر على النابض أو الكتلة أو الموجة، أو اسحب مقبض السعة +A يمينًا ويسارًا.'):(is3d?'Tap the spring, mass, ±A markers or arrows in 3D to change them.':'Tap the spring, mass or wave, or drag the +A handle left and right.');
  ui.sum.textContent=A?'مزيد من الإعدادات':'More settings';
  ui.calcH.textContent=A?'كيف نحسبها':'How to calculate';
  const K=sK(P,S.t);
  ui.calcLines.textContent=`T = 2π√(m ÷ k) = 2π√(${nf(P.m,2)} ÷ ${nf(P.k,0)}) = ${nf(K.T,2)} s\nE = PE + KE = ½kA² = ${nf(K.Etot,2)} J`;
  const sb=ui.acts&&ui.acts.querySelector('[data-act="slow"]');
  const isSlow=P.slow<=.08;
  if(sb){sb.textContent=A?(isSlow?'بطيء: يعمل':'بطيء: متوقف'):(isSlow?'Slow: on':'Slow: off');sb.setAttribute('aria-pressed',String(isSlow))}
  const pb=ui.acts&&ui.acts.querySelector('[data-act="phase"]');
  if(pb)pb.textContent=A?('الطور التالي '+LRI('(¼T)')):'Next phase (¼T)';
  below.note.textContent=A
   ?'تتبادل الكتلة طاقة الوضع PE وطاقة الحركة KE مرتين كل دورة، ولا تغيّر السعة A الزمن الدوري T.'
   :'Spring PE and kinetic KE trade places twice each cycle — pulling farther (larger A) keeps period T unchanged.';
  below.key.innerHTML=A
   ?'<b>m</b> الكتلة (kg) · <b>k</b> ثابت النابض (N/m) · <b>A</b> السعة (m) · <b>T</b> الزمن الدوري (s) · <b>x, v, a</b> الموضع والسرعة والتسارع'
   :'<b>m</b> mass (kg) · <b>k</b> spring constant (N/m) · <b>A</b> amplitude (m) · <b>T</b> period (s) · <b>x, v, a</b> position, velocity, acceleration';
  if(card)card.refresh(L);
  if(board)board.place(S.rects,L);
 }
 const mod={
  init:()=>SPR_MOD.init(),
  onParam:(id,v,S)=>SPR_MOD.onParam(id,v,S),
  sync:(S,P,setSlider)=>SPR_MOD.sync(S,P,setSlider),
  act:(n,S,P)=>SPR_MOD.act(n,S,P,kit),
  step:(dt,P,S,snd)=>SPR_MOD.step(dt,P,S,snd,kit),
  readout:(S,P,L)=>{const r=SPR_MOD.readout(S,P,L);syncUI(S,P,L);return r},
  badge:(S,P,L)=>SPR_MOD.badge(S,P,L),
  draw2d:(x,V,C,S,P)=>{SPR_MOD.draw2d(x,V,C,S,P);if(board)board.place(S.rects,S.lastL)},
  three:is3d?Object.assign({},SPR_THREE,{
   tap(id,S,P,info){
    if(!card)return;
    if(!id){card.close();return}
    card.open(id,info?{x:info.x,y:info.y}:null,false);
   }
  }):null
 };
 kit=SimKit.mount(host,{
  id:is3d?'spring3d':'spring',lang:uiLang,cam:'observer',no3d:!is3d,
  title:{en:is3d?'Mass on a spring 3D':'Mass on a spring 2D',ar:is3d?'كتلة على نابض ثلاثي الأبعاد':'كتلة على نابض ثنائي الأبعاد'},
  ui:{en:{ride:'Top view'},ar:{ride:'منظر علوي'}},
  alt:{en:'Mass-spring simple harmonic motion trading PE and KE with period T = 2π√(m/k).',ar:'كتلة على نابض تهتز بحركة توافقية بسيطة بزمن دوري T = 2π√(m/k).'},
  params:SPR_PARAMS,elements:[],beats:is3d?SPR_BEATS:[],module:mod
 });
 card=makeCardCtrl(host,(id,L)=>springCardData(kit,id,L),()=>syncUI(kit.state,kit.P,kit.state.lastL));
 if(!is3d){
  board=createTapBoard(host,card,{parts:[
   {id:'spring',en:'Spring (k)',ar:'النابض (k)'},
   {id:'mass',en:'Oscillating mass (m)',ar:'الكتلة المهتزة (m)'},
   {id:'amp',en:'Drag or tap amplitude +A',ar:'اسحب أو انقر على السعة +A',drag:true,min:.06,max:.24,
    onDrag:px=>{
     const g=kit.state.geo;if(!g)return;
     const aNew=clamp(Math.round(((px-g.cx)/g.scPx)/0.02)*0.02,.06,.24);
     syncKnob(kit,'A',+aNew.toFixed(2));
    },
    onKey:dir=>syncKnob(kit,'A',clamp(+(kit.P.A+dir*.02).toFixed(2),.06,.24))},
   {id:'vec',en:'Wave phases, velocity v & acceleration a',ar:'أطوار الموجة والسرعة v والتسارع a'}
  ]});
 }
 syncUI(kit.state,kit.P,uiLang);
 return kit;
}

function mountPend(is3d){
 const sel=is3d?'#p-pend3d':'#p-pend',host=$(sel);
 let kit=null,card=null,board=null,below=null;
 const panelOpts={
  actions:[
   {id:'auto10',onClick:()=>{kit.play(true);PEN_MOD.act('auto10',kit.state,kit.P);syncUI(kit.state,kit.P,kit.state.lastL)}},
   {id:'tap',onClick:()=>{kit.play(true);PEN_MOD.act('tap',kit.state,kit.P);syncUI(kit.state,kit.P,kit.state.lastL)}}
  ]
 };
 function syncUI(S,P,L){
  const A=ar(L);S.lastL=L;
  const ui=ensureCalmPanel(host,panelOpts);
  below=ensureBelow(host);
  if(!ui)return;
  ui.tip.textContent=A?(is3d?'انقر على الخيط أو الثقل أو قوس التأرجح أو القاعدة في العرض ثلاثي الأبعاد لتغييرها.':'انقر على الخيط أو الثقل أو القوس أو سهم الجاذبية، أو اسحب الثقل لتغيير الطول l.'):(is3d?'Tap the string, bob, swing arc or base in 3D to change them.':'Tap the string, bob, arc or gravity arrow, or drag the bob to change length l.');
  ui.sum.textContent=A?'مزيد من الإعدادات':'More settings';
  ui.calcH.textContent=A?'كيف نحسبها':'How to calculate';
  const K=pK(P,S.t);
  ui.calcLines.textContent=`T = 2π√(l ÷ g) = 2π√(${nf(K.lm,3)} ÷ ${nf(P.g,2)}) = ${nf(K.T,2)} s\ng = 4π²l ÷ T² = 4π²(${nf(K.lm,3)}) ÷ ${nf(K.T,2)}² = ${nf(K.gCalc,2)} m/s²`;
  const ab=ui.acts&&ui.acts.querySelector('[data-act="auto10"]');
  if(ab)ab.textContent=A?'وقّت 10 اهتزازات':'Time 10 swings';
  const tb=ui.acts&&ui.acts.querySelector('[data-act="tap"]');
  if(tb)tb.textContent=S.swMode==='manual'?(A?'أوقف عند 10 (احسب g)':'Stop at 10 (find g)'):(A?'ساعة يدوية (ابدأ)':'Manual timer (start)');
  below.note.textContent=A
   ?'يعتمد الزمن الدوري للبندول البسيط على الطول l والجاذبية g فقط، ولا تغيّره الكتلة m أو الزاوية الصغيرة.'
   :'A simple pendulum’s period depends only on length l and gravity g — bob mass m and small angles do not change T.';
  below.key.innerHTML=A
   ?'<b>l</b> طول الخيط (cm / m) · <b>T</b> الزمن الدوري (s) · <b>g</b> تسارع الجاذبية (m/s²) · <b>m</b> كتلة الثقل · <b>θ₀</b> زاوية الإطلاق'
   :'<b>l</b> string length (cm / m) · <b>T</b> period (s) · <b>g</b> gravity (m/s²) · <b>m</b> bob mass · <b>θ₀</b> release angle';
  if(card)card.refresh(L);
  if(board)board.place(S.rects,L);
 }
 const mod={
  init:()=>PEN_MOD.init(),
  onParam:(id,v,S)=>PEN_MOD.onParam(id,v,S),
  act:(n,S,P)=>PEN_MOD.act(n,S,P),
  step:(dt,P,S,snd)=>PEN_MOD.step(dt,P,S,snd),
  readout:(S,P,L)=>{const r=PEN_MOD.readout(S,P,L);syncUI(S,P,L);return r},
  badge:(S,P,L)=>PEN_MOD.badge(S,P,L),
  draw2d:(x,V,C,S,P)=>{PEN_MOD.draw2d(x,V,C,S,P);if(board)board.place(S.rects,S.lastL)},
  three:is3d?Object.assign({},PEN_THREE,{
   tap(id,S,P,info){
    if(!card)return;
    if(!id){card.close();return}
    card.open(id,info?{x:info.x,y:info.y}:null,false);
   }
  }):null
 };
 kit=SimKit.mount(host,{
  id:is3d?'pend3d':'pend',lang:uiLang,cam:'observer',no3d:!is3d,
  title:{en:is3d?'Simple pendulum 3D':'Simple pendulum 2D',ar:is3d?'البندول البسيط ثلاثي الأبعاد':'البندول البسيط ثنائي الأبعاد'},
  ui:{en:{ride:'Side angle'},ar:{ride:'زاوية جانبية'}},
  alt:{en:'Simple pendulum of length l with period T = 2π√(l/g) and 10-swing timer to find g.',ar:'بندول بسيط طوله l وزمنه الدوري T = 2π√(l/g) وساعة 10 اهتزازات لحساب g.'},
  params:PEN_PARAMS,elements:[],beats:is3d?PEN_BEATS:[],module:mod
 });
 card=makeCardCtrl(host,(id,L)=>pendCardData(kit,id,L),()=>syncUI(kit.state,kit.P,kit.state.lastL));
 if(!is3d){
  board=createTapBoard(host,card,{parts:[
   {id:'string',en:'Drag to change pendulum length l, or tap',ar:'اسحب لتغيير طول الخيط l أو انقر',drag:true,min:15,max:120,
    onDrag:(px,py)=>{
     const g=kit.state.geo;if(!g)return;
     const frac=clamp((py-g.py0-g.minL)/(g.maxL-g.minL),0,1);
     const lNew=clamp(+(15+frac*105).toFixed(1),15,120);
     syncKnob(kit,'lcm',lNew);
    },
    onKey:dir=>syncKnob(kit,'lcm',clamp(+(kit.P.lcm+dir*5).toFixed(1),15,120))},
   {id:'bob',en:'Pendulum bob (mass m)',ar:'ثقل البندول (الكتلة m)'},
   {id:'arc',en:'Release angle θ₀',ar:'زاوية الإطلاق θ₀'},
   {id:'grav',en:'Gravity g',ar:'تسارع الجاذبية g'}
  ]});
 }
 syncUI(kit.state,kit.P,uiLang);
 return kit;
}

function mountRes(is3d){
 const sel=is3d?'#p-res3d':'#p-res',host=$(sel);
 let kit=null,card=null,board=null,below=null;
 const panelOpts={
  actions:[{id:'match',onClick:()=>{RES.act('match',kit.state,kit.P,kit);syncUI(kit.state,kit.P,kit.state.lastL)}}]
 };
 function syncUI(S,P,L){
  const A=ar(L);S.lastL=L;
  const ui=ensureCalmPanel(host,panelOpts);
  below=ensureBelow(host);
  if(!ui)return;
  ui.tip.textContent=A?(is3d?'انقر على الدافع أو حبال الأرجوحة أو الأرجوحة أو العارضة العلوية في العرض ثلاثي الأبعاد لتغييرها.':'انقر على الدافع أو الحبال أو الأرجوحة، أو اسحب النقطة على منحنى الرنين لتغيير التردد f.'):(is3d?'Tap the driver, swing ropes, swing or top bar in 3D to change them.':'Tap the driver, ropes or swing, or drag the dot on the resonance curve to change frequency f.');
  ui.sum.textContent=A?'مزيد من الإعدادات':'More settings';
  ui.calcH.textContent=A?'كيف نحسبها':'How to calculate';
  const N=rNat(P);
  ui.calcLines.textContent=`f₀ = 1 ÷ (2π√(l ÷ g)) = ${nf(N.f0,2)} Hz  (T₀ = ${nf(N.T0,2)} s)\nf = ${nf(P.fd,2)} Hz  →  steady amplitude ≈ ${nf(N.ampSteady,1)}°`;
  const mb=ui.acts&&ui.acts.querySelector('[data-act="match"]');
  if(mb)mb.textContent=A?('طابق '+LRI('f = f₀')):'Match f = f₀';
  below.note.textContent=A
   ?'يحدث الرنين عندما تساوي دفعات الدفع التردد الطبيعي للأرجوحة f₀ فتنمو السعة كثيرًا.'
   :'Resonance happens when small periodic pushes match the swing’s natural frequency f₀, building large amplitude.';
  below.key.innerHTML=A
   ?'<b>f₀</b> التردد الطبيعي (Hz) · <b>f</b> تردد الدفع (Hz) · <b>l</b> طول الأرجوحة (m) · <b>T₀</b> الزمن الدوري الطبيعي (s)'
   :'<b>f₀</b> natural frequency (Hz) · <b>f</b> push frequency (Hz) · <b>l</b> swing length (m) · <b>T₀</b> natural period (s)';
  if(card)card.refresh(L);
  if(board)board.place(S.rects,L);
 }
 const mod={
  init:()=>RES.init(),
  onParam:(id,v,S)=>RES.onParam(id,v,S),
  act:(n,S,P)=>RES.act(n,S,P,kit),
  step:(dt,P,S)=>RES.step(dt,P,S),
  readout:(S,P,L)=>{const r=RES.readout(S,P,L);syncUI(S,P,L);return r},
  badge:(S,P,L)=>RES.badge(S,P,L),
  draw2d:(x,V,C,S,P)=>{RES.draw2d(x,V,C,S,P);if(board)board.place(S.rects,S.lastL)},
  three:is3d?Object.assign({},RES_THREE,{
   tap(id,S,P,info){
    if(!card)return;
    if(!id){card.close();return}
    card.open(id,info?{x:info.x,y:info.y}:null,false);
   }
  }):null
 };
 kit=SimKit.mount(host,{
  id:is3d?'res3d':'res',lang:uiLang,cam:'observer',no3d:!is3d,
  title:{en:is3d?'Resonance 3D':'Resonance 2D',ar:is3d?'الرنين ثلاثي الأبعاد':'الرنين ثنائي الأبعاد'},
  ui:{en:{ride:'Side angle'},ar:{ride:'زاوية جانبية'}},
  alt:{en:'Driven swing showing resonance when push frequency f matches natural frequency f₀.',ar:'أرجوحة مدفوعة تُظهر الرنين عندما يساوي تردد الدفع التردد الطبيعي f₀.'},
  params:RES_PARAMS,elements:[],beats:is3d?RES_BEATS:[],module:mod
 });
 card=makeCardCtrl(host,(id,L)=>resCardData(kit,id,L),()=>syncUI(kit.state,kit.P,kit.state.lastL));
 if(!is3d){
  board=createTapBoard(host,card,{parts:[
   {id:'driver',en:'Periodic driver (push frequency f)',ar:'الدافع الدوري (تردد الدفع f)'},
   {id:'rope',en:'Swing ropes (length l)',ar:'حبال الأرجوحة (الطول l)'},
   {id:'swing',en:'Swing & damping',ar:'الأرجوحة ومقاومة الهواء'},
   {id:'curve',en:'Drag along resonance curve to change push frequency f',ar:'اسحب على منحنى الرنين لتغيير تردد الدفع f',drag:true,min:.20,max:1.00,
    onDrag:px=>{
     const g=kit.state.geo;if(!g)return;
     const fNew=clamp(+(g.fMin+((px-g.gx0)/g.gw)*(g.fMax-g.fMin)).toFixed(2),.20,1.00);
     syncKnob(kit,'fd',fNew);
    },
    onKey:dir=>syncKnob(kit,'fd',clamp(+(kit.P.fd+dir*.02).toFixed(2),.20,1.00))}
  ]});
 }
 syncUI(kit.state,kit.P,uiLang);
 return kit;
}

/* =========================================================
   CHALLENGE (10 randomized GEN questions — preserved verbatim)
   ========================================================= */
let chalLang='en';
const cTr=(e,a)=>chalLang==='ar'?a:e,uOpt=(r,w,u,f)=>{const o=uniq(r,w,u,f);return chalLang==='ar'?o.map(LRI):o};
const GEN=[
 ()=>{const k=pick([40,50,65,80,120,150]),x=pick([0.04,0.08,0.10,0.12,0.20]),F=+(k*x).toFixed(2),f=v=>sciN(v,3);
  return [cTr(`On a Force-vs-Stretch graph for a spring, the line passes through (0, 0) and (${x.toFixed(2)} m, ${F} N). What is the spring constant k?`,
              `في منحنى القوة مقابل الاستطالة لنابض، يمر الخط المستقيم بنقطة الأصل ${LRI('(0, 0)')} وبالنقطة ${LRI(`(${x.toFixed(2)} m, ${F} N)`)}. ما ثابت النابض ${LRI('k')}؟`),
   uOpt(k,[x/F,0.5*F*x,F*x],' N/m',f),0,
   cTr(`The slope of a Force-vs-Stretch graph is k = F ÷ x = ${F} ÷ ${x.toFixed(2)} = ${f(k)} N/m.`,
       `ميل منحنى القوة والاستطالة يساوي ثابت النابض: ${LRI(`k = F ÷ x = ${F} ÷ ${x.toFixed(2)} = ${f(k)} N/m`)}.`)]},
 ()=>{const k=pick([60,80,120,150,200,250]),xcm=pick([5,8,12,15,20]),xm=xcm/100,F=k*xm,f=v=>sciN(v,3);
  return [cTr(`A spring with k = ${k} N/m is stretched ${xcm} cm from equilibrium. What is the magnitude of the spring's restoring force?`,
              `نابض ثابته ${LRI(k+' N/m')} استطال بمقدار ${LRI(xcm+' cm')} عن موضع الاتزان. ما مقدار قوة الإرجاع في النابض؟`),
   uOpt(F,[k*xcm,k/xm,0.5*k*xm*xm],' N',f),0,
   cTr(`Convert cm to m first: ${xcm} cm = ${xm.toFixed(2)} m. Then |F| = kx = ${k} × ${xm.toFixed(2)} = ${f(F)} N.`,
       `حوّل من ${LRI('cm')} إلى ${LRI('m')} أولًا: ${LRI(`${xcm} cm = ${xm.toFixed(2)} m`)}. ثم ${LRI(`|F| = kx = ${k} × ${xm.toFixed(2)} = ${f(F)} N`)}.`)]},
 ()=>{const xcm=pick([12,15,18,20,25]),xm=xcm/100,F=pick([36,45,56,60,75]),k=F/xm,f=v=>sciN(v,2);
  return [cTr(`A ${F} N bag hangs on a spring and stretches it ${xcm} cm. What is the spring constant k (to 2 significant figures)?`,
              `حقيبة وزنها ${LRI(F+' N')} معلّقة بنابض فتمدده بمقدار ${LRI(xcm+' cm')}. ما قيمة ثابت النابض ${LRI('k')} (لرقمين معنويين)؟`),
   uOpt(k,[F/xcm,F*xm,0.5*F*xm],' N/m',f),0,
   cTr(`Change ${xcm} cm to ${xm.toFixed(2)} m: k = F ÷ x = ${F} ÷ ${xm.toFixed(2)} ≈ ${f(k)} N/m.`,
       `حوّل ${LRI(xcm+' cm')} إلى ${LRI(xm.toFixed(2)+' m')}: ${LRI(`k = F ÷ x = ${F} ÷ ${xm.toFixed(2)} ≈ ${f(k)} N/m`)}.`)]},
 ()=>{const k=pick([100,160,200,310,400]),xcm=pick([10,15,18,20,25]),xm=xcm/100,PE=0.5*k*xm*xm,f=v=>sciN(v,2);
  return [cTr(`A spring with k = ${k} N/m is stretched ${xcm} cm. How much elastic potential energy PE is stored in the spring?`,
              `نابض ثابته ${LRI(k+' N/m')} استطال بمقدار ${LRI(xcm+' cm')}. ما مقدار طاقة الوضع المرونية ${LRI('PE')} المختزنة فيه؟`),
   uOpt(PE,[k*xm*xm,0.5*k*xm,0.5*k*xcm*xcm],' J',f),0,
   cTr(`Convert ${xcm} cm = ${xm.toFixed(2)} m, and don't forget the ½: PE = ½kx² = 0.5 × ${k} × (${xm.toFixed(2)})² ≈ ${f(PE)} J.`,
       `حوّل ${LRI(`${xcm} cm = ${xm.toFixed(2)} m`)} ولا تنسَ ${LRI('½')}: ${LRI(`PE = ½kx² = 0.5 × ${k} × (${xm.toFixed(2)})² ≈ ${f(PE)} J`)}.`)]},
 ()=>{const m=pick([0.40,0.50,0.80,1.20,2.00]),k=pick([20,40,50,80,125]),T=TAU*Math.sqrt(m/k),f=v=>nf(v,2);
  return [cTr(`A ${m.toFixed(2)} kg mass oscillates on a frictionless spring with k = ${k} N/m. What is its period T?`,
              `تهتز كتلة مقدارها ${LRI(m.toFixed(2)+' kg')} على نابض عديم الاحتكاك ثابته ${LRI(k+' N/m')}. ما زمنها الدوري ${LRI('T')}؟`),
   uOpt(T,[TAU*Math.sqrt(k/m),TAU*(m/k),Math.sqrt(m/k)],' s',f),0,
   cTr(`T = 2π√(m ÷ k) = 2π√(${m.toFixed(2)} ÷ ${k}) = ${f(T)} s.`,
       `${LRI(`T = 2π√(m ÷ k) = 2π√(${m.toFixed(2)} ÷ ${k}) = ${f(T)} s`)}.`)]},
 ()=>{const lcm=pick([25,36,49,64,81]),lm=lcm/100,m=pick([1.4,2.2,3.5]),g=9.8,T=TAU*Math.sqrt(lm/g),f=v=>nf(v,2);
  return [cTr(`A simple pendulum has a ${m.toFixed(1)} kg bob on a ${lcm} cm string where g = 9.8 m/s². For small swings, what is its period T?`,
              `بندول بسيط كتلة ثقله ${LRI(m.toFixed(1)+' kg')} وطول خيطه ${LRI(lcm+' cm')} حيث ${LRI('g = 9.8 m/s²')}. للزوايا الصغيرة، ما زمنه الدوري ${LRI('T')}؟`),
   uOpt(T,[TAU*Math.sqrt(m/g),TAU*Math.sqrt(lcm/g),TAU*Math.sqrt((m*lm)/g)],' s',f),0,
   cTr(`Bob mass m does NOT affect T! Convert ${lcm} cm = ${lm.toFixed(2)} m: T = 2π√(l ÷ g) = 2π√(${lm.toFixed(2)} ÷ 9.8) = ${f(T)} s.`,
       `كتلة الثقل لا تؤثر في الزمن الدوري! حوّل ${LRI(`${lcm} cm = ${lm.toFixed(2)} m`)}: ${LRI(`T = 2π√(l ÷ g) = 2π√(${lm.toFixed(2)} ÷ 9.8) = ${f(T)} s`)}.`)]},
 ()=>{const lcm=pick([36.9,50.0,65.0,80.0]),lm=lcm/100,gTrue=pick([9.79,9.81,1.62,3.72]);
  const T=+(TAU*Math.sqrt(lm/gTrue)).toFixed(2),t10=+(10*T).toFixed(1),g=(4*Math.PI*Math.PI*lm)/((t10/10)*(t10/10)),f=v=>nf(v,2);
  return [cTr(`A student times 10 complete swings of a ${lcm.toFixed(1)} cm pendulum in ${t10.toFixed(1)} s (so T = ${(t10/10).toFixed(2)} s). What value of g does this give?`,
              `قاس طالب زمن ${LRI('10')} اهتزازات كاملة لبندول طوله ${LRI(lcm.toFixed(1)+' cm')} فكان ${LRI(t10.toFixed(1)+' s')} (أي ${LRI(`T = ${(t10/10).toFixed(2)} s`)}). ما قيمة تسارع الجاذبية ${LRI('g')}؟`),
   uOpt(g,[(4*Math.PI*Math.PI*lcm)/((t10/10)*(t10/10)),(4*Math.PI*Math.PI*lm)/(t10/10),(4*Math.PI*Math.PI*lm)/(t10*t10)],' m/s²',f),0,
   cTr(`Convert ${lcm.toFixed(1)} cm = ${lm.toFixed(3)} m, and T = ${t10.toFixed(1)} ÷ 10 = ${(t10/10).toFixed(2)} s. Then g = 4π²l ÷ T² = ${f(g)} m/s².`,
       `حوّل الطول إلى ${LRI(lm.toFixed(3)+' m')}، و ${LRI(`T = ${(t10/10).toFixed(2)} s`)}. ثم ${LRI(`g = 4π²l ÷ T² = ${f(g)} m/s²`)}.`)]},
 ()=>{const A1=pick([6,8,10]),A2=A1*2;
  return [cTr(`A block on a spring oscillates with period T when pulled ${A1} cm from equilibrium. If you pull the same block ${A2} cm instead (still obeying Hooke's law), what happens to the period?`,
              `تهتز كتلة على نابض بزمن دوري ${LRI('T')} عند سحبها ${LRI(A1+' cm')}. إذا سحبت الكتلة نفسها إلى ${LRI(A2+' cm')} (ضمن حد قانون هوك)، فماذا يحدث للزمن الدوري؟`),
   chalLang==='ar'
    ?[`يبقى الزمن الدوري ${LRI('T')} كما هو دون تغيير`,`يتضاعف إلى ${LRI('2T')}`,`يقل إلى النصف ${LRI('½T')}`,`يزداد إلى ${LRI('4T')}`]
    :['It stays the same period T','It doubles to 2T','It drops to ½T','It quadruples to 4T'],0,
   cTr(`T = 2π√(m/k) depends only on mass m and spring constant k, NOT on amplitude A.`,
       `الزمن الدوري ${LRI('T = 2π√(m/k)')} يعتمد فقط على الكتلة ${LRI('m')} وثابت النابض ${LRI('k')}، ولا يعتمد على السعة ${LRI('A')}.`)]},
 ()=>{const mMult=pick([2,3,4]);
  return [cTr(`You keep a simple pendulum's length l and small release angle the same, and replace the bob with one that is ${mMult} times heavier. How does its period T change?`,
              `أبقيت طول بندول بسيط وزاويته الصغيرة ثابتين، واستبدلت ثقله بثقل كتلته أكبر بـ ${LRI(mMult)} أمثال. كيف يتغير زمنه الدوري ${LRI('T')}؟`),
   chalLang==='ar'
    ?['لا يتغير الزمن الدوري (يبقى كما هو)',`يصبح أكبر بـ ${LRI(mMult)} أمثال`,`يقل إلى ${LRI('1/'+mMult)} من قيمته`,`يزداد بمعامل ${LRI('√'+mMult)}`]
    :['It does not change (stays the same)',`It becomes ${mMult} times longer`,`It becomes ${mMult} times shorter`,`It increases by a factor of √${mMult}`],0,
   cTr(`In T = 2π√(l/g), bob mass m cancels out completely: only length l and gravity g change a pendulum's period.`,
       `في المعادلة ${LRI('T = 2π√(l/g)')} تختصر الكتلة تمامًا؛ الطول ${LRI('l')} والجاذبية ${LRI('g')} فقط يغيّران الزمن الدوري.`)]},
 ()=>{const T0=pick([1.6,2.0,2.5]),f0=+(1/T0).toFixed(2);
  return [cTr(`A playground swing has a natural period of ${T0.toFixed(1)} s (natural frequency ${f0.toFixed(2)} Hz). How should you give small pushes to build a large amplitude by resonance?`,
              `أرجوحة زمنها الدوري الطبيعي ${LRI(T0.toFixed(1)+' s')} (ترددها الطبيعي ${LRI(f0.toFixed(2)+' Hz')}). كيف تعطيها دفعات صغيرة لتكبر سعتها بالرنين؟`),
   chalLang==='ar'
    ?[`دفعة واحدة كل ${LRI(T0.toFixed(1)+' s')} (بتردد ${LRI(f0.toFixed(2)+' Hz')})`,`دفعتان في كل ${LRI(T0.toFixed(1)+' s')} (ضعف التردد الطبيعي)`,`دفع عشوائي بترددات متغيرة باستمرار`,`دفعة واحدة كل ${LRI((T0*1.5).toFixed(1)+' s')}`]
    :[`One push every ${T0.toFixed(1)} s (matching f₀ = ${f0.toFixed(2)} Hz)`,`Two pushes every ${T0.toFixed(1)} s (double the natural frequency)`,`Randomly timed pushes at changing frequencies`,`One push every ${(T0*1.5).toFixed(1)} s (out of step)`],0,
   cTr(`Resonance occurs when periodic pushes match the natural frequency (${f0.toFixed(2)} Hz, or one push every ${T0.toFixed(1)} s).`,
       `يحدث الرنين عندما يتطابق تردد الدفعات الدورية مع التردد الطبيعي للأرجوحة (${LRI(f0.toFixed(2)+' Hz')}، أي دفعة كل ${LRI(T0.toFixed(1)+' s')}).`)]}
];

function syncChalUI(){
 const A=chalLang==='ar',box=$('#chalBox');
 if(box){box.setAttribute('dir',A?'rtl':'ltr');box.setAttribute('lang',A?'ar':'en')}
 const h=$('#chalH2'),b=$('#qLang'),nx=$('#qNext'),sc=$('#score');
 if(h)h.textContent=A?'التحدي':'Challenge';
 if(b){b.textContent=A?'English':'عربي';b.setAttribute('lang',A?'en':'ar')}
 if(nx)nx.textContent=A?'السؤال التالي':'Next question';
 if(sc)sc.textContent=A?'النتيجة '+score+' من '+tries:'Score '+score+' / '+tries;
 syncChromeLang(chalLang);
}
if($('#qLang'))$('#qLang').onclick=()=>{chalLang=chalLang==='en'?'ar':'en';syncChalUI();lastG=-1;nextQ()};
if($('#qOpts'))$('#qOpts').addEventListener('click',()=>{
 if(chalLang!=='ar'||!answered)return;
 const sc=$('#score'),st=$('#qStatus');
 if(sc)sc.textContent='النتيجة '+score+' من '+tries;
 if(st)st.textContent=st.textContent.replace(/^Correct\. /,'صحيح. ').replace(/^Not quite\. /,'ليس تمامًا. ');
});

/* =========================================================
   MOUNTING & LIFECYCLE
   ========================================================= */
const SCREENS=[
 ['hooke3d','__shHooke3d',()=>mountHooke(true)],
 ['hooke','__shHooke',()=>mountHooke(false)],
 ['spring3d','__shSpring3d',()=>mountSpring(true)],
 ['spring','__shSpring',()=>mountSpring(false)],
 ['pend3d','__shPend3d',()=>mountPend(true)],
 ['pend','__shPend',()=>mountPend(false)],
 ['res3d','__shRes3d',()=>mountRes(true)],
 ['res','__shRes',()=>mountRes(false)]
];
function drawAll(){
 if(!C.ink)readColors();
 SCREENS.forEach(([t,k,fn])=>{
  if(tab===t){
   if(!window[k])window[k]=fn();
   window[k].setActive(true);
  }else if(window[k])window[k].setActive(false);
 });
}
window.__shmScreen=function(id){
 drawAll();
 if(viewSwitch)viewSwitch.mount();
 requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
 setTimeout(()=>window.dispatchEvent(new Event('resize')),160);
};
addEventListener('resize',drawAll);
readColors();nextQ();themeLabel();drawAll();

/* VIEW SWITCH (Mr Khaled, Dec 19): one page per topic. Each topic shows ONE view at a time, 2D or 3D,
   with a 2D/3D switch on the view and in full screen. The lab still has a screen for each view
   (so old links like #hooke keep working), but the bar shows one button per topic. */
var viewSwitch=(()=>{
 const to2={hooke3d:'hooke',spring3d:'spring',pend3d:'pend',res3d:'res'};
 const to3={hooke:'hooke3d',spring:'spring3d',pend:'pend3d',res:'res3d'};
 const KEY='shm:view',root=document.documentElement,t=(en,arb)=>tr(uiLang,en,arb);
 let mode='3d';try{mode=localStorage.getItem(KEY)==='2d'?'2d':'3d'}catch(e){}
 const screen=()=>root.dataset.screen||'';
 const save=v=>{mode=v;try{localStorage.setItem(KEY,v)}catch(e){}};
 const isFull=()=>!!(document.fullscreenElement||document.querySelector('.screen.sk-expanded')||root.classList.contains('sh-full'));
 function fireResize(){
  requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
  setTimeout(()=>window.dispatchEvent(new Event('resize')),120);
 }
 function pill(){
  const g=document.createElement('div');g.className='sh-view';g.setAttribute('role','group');
  g.innerHTML='<button type="button" data-view="2d">2D</button><button type="button" data-view="3d">3D</button>';
  g.addEventListener('pointerdown',e=>e.stopPropagation());
  g.addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)go(b.dataset.view)});
  return g;
 }
 function fullButton(){
  const b=document.createElement('button');b.type='button';b.className='sh-full-btn';
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg><span></span>';
  b.addEventListener('pointerdown',e=>e.stopPropagation());
  b.onclick=()=>{if(isFull())leave();else enter2d()};
  return b;
 }
 function stage(){return document.querySelector('.screen.shm-2d:not([hidden]) .play')}
 function enter2d(){
  const st=stage();if(!st)return;
  root.classList.add('sh-full');st.classList.add('sh-full-on');
  if(document.fullscreenEnabled&&st.requestFullscreen)st.requestFullscreen().catch(()=>{});
  label();fireResize();
 }
 async function leave(){
  if(document.fullscreenElement){try{await document.exitFullscreen()}catch(e){}}
  document.querySelectorAll('dialog[open]').forEach(d=>{if(d.querySelector('.screen.sk-expanded'))d.close()});
  root.classList.remove('sh-full');document.querySelectorAll('.sh-full-on').forEach(e=>e.classList.remove('sh-full-on'));
  label();fireResize();
 }
 async function go(v){
  const cur=screen(),base=cur==='intro'?'hooke3d':cur;
  const next=v==='2d'?to2[base]||(to3[base]&&base):to3[base]||(to2[base]&&base);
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
  if(cur==='intro'||to2[cur])save('3d');else if(to3[cur])save('2d');
  document.querySelectorAll('.sh-view').forEach(g=>{
   g.setAttribute('aria-label',t('View','العرض'));
   g.querySelectorAll('[data-view]').forEach(b=>{
    const on=b.dataset.view===mode;b.setAttribute('aria-pressed',String(on));
    b.title=b.dataset.view==='2d'?t('Flat drawing','رسم مسطّح'):t('3D model','نموذج ثلاثي الأبعاد');
   });
  });
  const full=root.classList.contains('sh-full');
  document.querySelectorAll('.sh-full-btn').forEach(b=>{
   const s=full?t('Exit full screen','الخروج من ملء الشاشة'):t('Full screen','ملء الشاشة');
   const sp=b.querySelector('span');if(sp)sp.textContent=s;
   const path=b.querySelector('path');
   if(path)path.setAttribute('d',full?'M9 4v5H4M15 4v5h5M20 15h-5v5M4 15h5v5':'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5');
   b.setAttribute('aria-label',s);b.title=s;
  });
 }
 function mount(){
  document.querySelectorAll('.screen.shm-3d .scene').forEach(sc=>{if(!sc.querySelector('.sh-view'))sc.append(pill())});
  document.querySelectorAll('.screen.shm-2d .scene').forEach(sc=>{
   if(sc.previousElementSibling?.classList.contains('sh-bar'))return;
   const row=document.createElement('div');row.className='sh-bar';row.append(pill(),fullButton());sc.before(row);
  });
  label();
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('.lg-nav [data-ph],.lg-home [data-ph]');if(!b)return;
  const id=b.dataset.ph,want=mode==='2d'?to2[id]:to3[id];
  if(want&&want!==id){e.preventDefault();e.stopPropagation();document.querySelector('.lg-home')?.remove();location.hash=want}
 },true);
 document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement&&root.classList.contains('sh-full')){
   root.classList.remove('sh-full');document.querySelectorAll('.sh-full-on').forEach(e=>e.classList.remove('sh-full-on'));label();fireResize();
  }
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('sh-full')&&!document.fullscreenElement)leave()});
 new MutationObserver(()=>{mount()}).observe(root,{attributes:true,attributeFilter:['data-screen','lang']});
 return {mount,label};
})();
setTimeout(viewSwitch.mount,0);

/* The part that each slider changes: its tag stands there in the 3D view (sim-kit.js, stage-tags.js).
   'part id' or a place, and where the tag stands: < left, > right, _ below; else above. */
window.TAG_ON={hooke3d:{k:[.4,1.75,0,'>'],F:'load_'},spring3d:{m:'mass',k:[-2,.95,0,'<']},pend3d:{lcm:'string>',m:'bob>',th0:'arc<'},res3d:{fd:'driver<',l:'rope>',damp:'swing>'}};
