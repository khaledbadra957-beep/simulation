/* =========================================================
   MAGNETISM AND THE MOTOR (Inspire Physics G12, Module 20)
   Calm edition: separate 3D and 2D screens per topic + tap-a-part cards in 2D & 3D.
   Physics, book numbers, guided stories, Arabic text, and Challenge preserved verbatim:
   1. Fields: bar magnet (N → S), draggable compass, iron filings, N–S attract / N–N repel, magnetic domains.
   2. Wires and coils: Ørsted compass under wire, straight wire 1/r (1, 2, 3 cm), loop, solenoid & 2nd RHR.
   3. Force on a wire: F = ILB, 3rd RHR, ⊙/⊗. Ex. 1 (5.0 A, 0.10 m, 0.20 N → 0.40 T) & Practice (8.0 A, 0.50 m, 0.40 T → 1.6 N).
   4. Motor: DC motor armature between N & S poles + split-ring commutator reversing current every 180°.
   5. Charges: F = qvB circular orbit. Ex. 2 (electron 3.0 × 10⁶ m/s, 4.0 × 10⁻² T → F ≈ 1.9 × 10⁻¹⁴ N).
   ========================================================= */
const TAU=2*Math.PI, ar=L=>L==='ar', tr=(L,e,a)=>L==='ar'?a:e;
const LRI=s=>'\u2066'+String(s).replace(/ /g,'\u00a0')+'\u2069';
const qn=(n,d=2)=>(Math.abs(n)<.5*10**-d?0:n).toFixed(d).replace('-','−'), nf=(v,d)=>qn(v,d==null?2:d);
const sgn=(v,d=1)=>{const z=Math.abs(v)<.5*10**-d?0:v;return (z>0?'+':'')+z.toFixed(d).replace('-','−')};
function alpha2(c,a){const s=(c||'#888').trim().replace('#','');if(!/^[0-9a-f]{6}$/i.test(s))return c;const n=parseInt(s,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
const SUP={'-':'⁻','+':'⁺','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
const toSup=s=>String(s).split('').map(c=>SUP[c]||c).join('');
function sciN(v,sf){if(v===0)return '0';const a=Math.abs(v),neg=v<0?'−':'';if(a>=.01&&a<1e3)return neg+(+a.toPrecision(sf||2)).toString();const e=Math.floor(Math.log10(a)),m=a/Math.pow(10,e);let ms=m.toPrecision(sf||2);if(+ms>=10){ms=(m/10).toPrecision(sf||2);return neg+ms+' × 10'+toSup(e+1)}return neg+ms+' × 10'+toSup(e)}
function sciE(v,dp=1){if(v===0)return '0';const a=Math.abs(v),neg=v<0?'−':'';let e=Math.floor(Math.log10(a)),m=a/Math.pow(10,e);if(+m.toFixed(dp)>=10){m/=10;e++}return neg+m.toFixed(dp)+' × 10'+toSup(e)}
const isoAr=(L,s)=>L==='ar'?LRI(s):String(s);

/* ---------- Bottom bar & header Arabic / English sync ---------- */
const TAB_NAMES={
 home:{en:'Home',ar:'الرئيسية'},
 intro:{en:'Intro',ar:'مقدمة'},
 fields3d:{en:'Fields',ar:'المجالات المغناطيسية'},
 fields:{en:'Fields',ar:'المجالات المغناطيسية'},
 wires3d:{en:'Wires and coils',ar:'الأسلاك والملفات'},
 wires:{en:'Wires and coils',ar:'الأسلاك والملفات'},
 force3d:{en:'Force on a wire',ar:'القوة على سلك'},
 force:{en:'Force on a wire',ar:'القوة على سلك'},
 motor3d:{en:'Motor',ar:'المحرك الكهربائي'},
 motor:{en:'Motor',ar:'المحرك الكهربائي'},
 charges3d:{en:'Charges',ar:'الشحنات المتحركة'},
 charges:{en:'Charges',ar:'الشحنات المتحركة'},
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

/* ---------- Shared 2D & 3D helpers ---------- */
function arrow(x,x0,y0,x1,y1,c,w){
 if(Math.hypot(x1-x0,y1-y0)<2)return;
 const a=Math.atan2(y1-y0,x1-x0);
 x.strokeStyle=c;x.fillStyle=c;x.lineWidth=w||2.8;
 x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();
 x.beginPath();x.moveTo(x1,y1);x.lineTo(x1-9*Math.cos(a-.45),y1-9*Math.sin(a-.45));x.lineTo(x1-9*Math.cos(a+.45),y1-9*Math.sin(a+.45));x.closePath();x.fill();
}
function drawSymB(x,px,py,r,into,col){
 x.save();x.strokeStyle=col;x.fillStyle=col;x.lineWidth=2;
 x.beginPath();x.arc(px,py,r,0,TAU);x.stroke();
 if(into){const d=r*.58;x.beginPath();x.moveTo(px-d,py-d);x.lineTo(px+d,py+d);x.moveTo(px+d,py-d);x.lineTo(px-d,py+d);x.stroke()}
 else{x.beginPath();x.arc(px,py,Math.max(2.4,r*.35),0,TAU);x.fill()}
 x.restore();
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
 x.save();x.direction=hasAr?'rtl':'ltr';let fs=plain.length>11?32:plain.length>8?40:plain.length>6?46:56;
 x.font='700 '+fs+'px '+ff;while(fs>20&&x.measureText(plain).width>232){fs-=2;x.font='700 '+fs+'px '+ff}
 x.textAlign='center';x.textBaseline='middle';
 if(!bg){x.lineWidth=9;x.lineJoin='round';x.strokeStyle='rgba(255,255,255,.85)';x.strokeText(text,128,50)}
 x.fillStyle=col;x.fillText(text,128,50);x.restore();m.material.map.needsUpdate=true;
}
function lights(TH,sc){sc.add(new TH.HemisphereLight(0xffffff,0x556670,.86));const dl=new TH.DirectionalLight(0xffffff,.64);dl.position.set(14,28,20);sc.add(dl)}
function setArrow(TH,A,x,y,z,dx,dy,L,dz){if(!(L>.02)){A.visible=false;return}A.visible=true;A.position.set(x,y,z);A.setDirection(new TH.Vector3(dx,dy,dz||0).normalize());A.setLength(L,Math.min(.36,L*.38),Math.min(.26,L*.28))}
function dashLine(TH,col,n){
 const g=new TH.BufferGeometry();g.setAttribute('position',new TH.BufferAttribute(new Float32Array(n*3),3));
 const l=new TH.Line(g,new TH.LineBasicMaterial({color:col,transparent:true,opacity:.85}));l.frustumCulled=false;l.raycast=()=>{};return l;
}
function setLine(l,pts){const a=l.geometry.attributes.position;pts.forEach((p,i)=>a.setXYZ(i,p[0],p[1],p[2]));a.needsUpdate=true;l.geometry.setDrawRange(0,pts.length)}
function mkHitMat(TH){return new TH.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:TH.DoubleSide})}
function tagPart(obj,partId){
 if(!obj)return;
 obj.userData.part=partId;
 if(obj.traverse)obj.traverse(m=>{if(m.isMesh)m.userData.part=partId});
}

/* ---------- Calm UI scaffolding: note+key, calm panel, More settings, tap cards ---------- */
window.__mag3dScene={};
function syncKnob(kit,id,val){
 if(!kit)return;
 kit.P[id]=val;
 const host=kit.el&&kit.el.closest('.screen');
 const inp=host&&host.querySelector(`input[id$="-${id}"]`);
 if(inp){inp.value=String(val);inp.dispatchEvent(new Event('input',{bubbles:true}))}
}
function ensureBelow(host){
 const play=host.querySelector('.play')||host;
 let box=play.querySelector('.mag-below');
 if(!box){
  box=document.createElement('div');box.className='mag-below';
  box.innerHTML='<p class="mag-note"></p><p class="mag-key"></p>';
  const scene=play.querySelector('.scene');
  if(scene&&scene.nextSibling)play.insertBefore(box,scene.nextSibling);else play.appendChild(box);
 }
 return {box,note:box.querySelector('.mag-note'),key:box.querySelector('.mag-key')};
}
function ensureCalmPanel(host,opts){
 const panel=host.querySelector('.panel');
 if(!panel)return null;
 const groups=Array.from(panel.querySelectorAll(':scope > section.group'));
 const ctlGrp=groups.find(g=>g.querySelector('.field'))||groups[0];
 if(!ctlGrp)return null;
 let tip=ctlGrp.querySelector('.mag-tip');
 if(!tip){
  const h2=ctlGrp.querySelector('h2');
  tip=document.createElement('p');tip.className='mag-tip';
  if(h2&&h2.nextSibling)ctlGrp.insertBefore(tip,h2.nextSibling);else ctlGrp.prepend(tip);
 }
 let acts=ctlGrp.querySelector('.mag-acts');
 if(!acts&&opts.actions&&opts.actions.length){
  acts=document.createElement('div');acts.className='mag-acts';
  opts.actions.forEach(a=>{
   const b=document.createElement('button');b.type='button';b.className='btn'+(a.primary?' primary':'');
   b.dataset.act=a.id;b.onclick=()=>a.onClick();
   acts.appendChild(b);
  });
  tip.insertAdjacentElement('afterend',acts);
 }
 let more=ctlGrp.querySelector('.mag-more');
 if(!more){
  more=document.createElement('details');more.className='mag-more';
  const sum=document.createElement('summary');sum.className='mag-more-sum';more.appendChild(sum);
  const body=document.createElement('div');body.className='mag-more-body';more.appendChild(body);
  Array.from(ctlGrp.querySelectorAll(':scope > .field')).forEach(f=>body.appendChild(f));
  if(opts.moreActions&&opts.moreActions.length){
   const row=document.createElement('div');row.className='mag-acts';row.style.margin='2px 0 0';
   opts.moreActions.forEach(a=>{
    const b=document.createElement('button');b.type='button';b.className='btn';
    b.dataset.mact=a.id;b.onclick=()=>a.onClick();
    row.appendChild(b);
   });
   body.appendChild(row);
  }
  const calc=document.createElement('div');calc.className='mag-calc';
  calc.innerHTML='<p class="mag-calc-h"></p><p class="mag-calc-lines"></p>';
  body.appendChild(calc);
  ctlGrp.appendChild(more);
 }
 return {
  tip,acts,more,
  sum:more.querySelector('.mag-more-sum'),
  calcH:more.querySelector('.mag-calc-h'),
  calcLines:more.querySelector('.mag-calc-lines')
 };
}

function makeCardCtrl(host,getCardData,onChanged){
 const play=host.querySelector('.play')||host;
 const scene=play.querySelector('.scene');
 let card=play.querySelector('.mag-card');
 if(!card){
  card=document.createElement('div');card.className='mag-card tr';card.hidden=true;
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
     const below=play.querySelector('.mag-below');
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
   const top=document.createElement('div');top.className='mag-card-top';
   const h=document.createElement('h3');h.className='mag-card-t';h.textContent=d.title;
   const x=document.createElement('button');x.type='button';x.className='mag-card-x';x.textContent='×';
   x.setAttribute('aria-label',A?'إغلاق':'Close');x.onclick=e=>{e.stopPropagation();ctrl.close()};
   top.append(h,x);card.appendChild(top);
   const p=document.createElement('p');p.className='mag-card-d';p.textContent=d.desc;card.appendChild(p);
   if(d.rows&&d.rows.length){
    d.rows.forEach(r=>{
     const row=document.createElement('div');row.className='mag-card-row';
     const v=document.createElement('span');v.className='mag-card-v';v.textContent=r.val;
     const bs=document.createElement('div');bs.className='mag-card-btns';
     if(r.minus){
      const bm=document.createElement('button');bm.type='button';bm.className='mag-card-b';bm.textContent='−';
      bm.setAttribute('aria-label',(A?'إنقاص ':'Decrease ')+d.title);
      bm.onclick=e=>{e.stopPropagation();r.minus();ctrl.render(false);if(onChanged)onChanged()};
      bs.appendChild(bm);
     }
     if(r.plus){
      const bp=document.createElement('button');bp.type='button';bp.className='mag-card-b';bp.textContent='+';
      bp.setAttribute('aria-label',(A?'زيادة ':'Increase ')+d.title);
      bp.onclick=e=>{e.stopPropagation();r.plus();ctrl.render(false);if(onChanged)onChanged()};
      bs.appendChild(bp);
     }
     if(r.choices){
      r.choices.forEach(ch=>{
       const bc=document.createElement('button');bc.type='button';bc.className='mag-card-b txt';bc.textContent=ch.label;
       if(ch.active)bc.setAttribute('aria-pressed','true');
       bc.onclick=e=>{e.stopPropagation();ch.onClick();ctrl.render(false);if(onChanged)onChanged()};
       bs.appendChild(bc);
      });
     }
     row.append(v,bs);card.appendChild(row);
    });
   }
   if(d.readonly){
    const ro=document.createElement('div');ro.className='mag-card-ro';ro.textContent=d.readonly;
    card.appendChild(ro);
   }
   ctrl.place();
   if(focusFirst){
    const first=card.querySelector('.mag-card-b')||card.querySelector('.mag-card-x');
    if(first)first.focus();
   }
  },
  open(id,pt,focusFirst){ctrl.openId=id;if(pt)ctrl.pt=pt;ctrl.render(!!focusFirst)},
  refresh(L){if(L)ctrl.lang=L;if(ctrl.openId)ctrl.render(false)},
  close(){ctrl.openId=null;card.hidden=true}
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

function createTapBoard(host,cardCtrl,spec){
 const view=host.querySelector('.scene');
 let ov=view.querySelector('.mag-ov');
 if(!ov){ov=document.createElement('div');ov.className='mag-ov';view.appendChild(ov)}
 const els={};
 spec.parts.forEach(pt=>{
  const b=document.createElement('button');b.type='button';
  b.className=pt.drag?'mag-handle':'mag-hit';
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
   if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>=5)moved=true;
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
 let vDown=null;
 view.addEventListener('pointerdown',e=>{
  if(e.target.closest('.mag-card,.mag-hit,.mag-handle'))return;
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
   TOPIC 1: FIELDS (fields3d & fields 2D)
   Bar magnet N → S, draggable compass, iron filings, N–S attract, N–N repel, domains
   ========================================================= */
const DOM_BASE=(()=>{const base=[1.9,-1.2,2.7,-0.45,-2.35,0.8,2.2,-0.95,-1.75];const out=[];base.forEach(a=>{out.push(a,a+Math.PI)});return out})();
const FILINGS=(()=>{const arr=[];for(let ix=-18;ix<=18;ix++)for(let iz=-11;iz<=11;iz++){const jx=((ix*73+iz*37)&31)/31-.5,jz=((ix*29-iz*53)&31)/31-.5;arr.push([ix*.21+jx*.13,iz*.20+jz*.12])}return arr})();
function fldMags(P){
 if(P.scn===0)return [{cx:0,hw:1.05,hh:.34,pol:1,str:1}];
 if(P.scn===1)return [{cx:-1.72,hw:.92,hh:.32,pol:1,str:1},{cx:1.72,hw:.92,hh:.32,pol:1,str:1}];
 if(P.scn===2)return [{cx:-1.72,hw:.92,hh:.32,pol:1,str:1},{cx:1.72,hw:.92,hh:.32,pol:-1,str:1}];
 return [{cx:0,hw:1.35,hh:.46,pol:1,str:P.align/100,dom:true}];
}
function insideMag(x,z,mags,pad){const p=pad||0;return mags.some(m=>Math.abs(x-m.cx)<m.hw+p&&Math.abs(z)<m.hh+p)}
function clampCompass(x,z,P){
 x=clamp(x,-3.3,3.3);z=clamp(z,-2.1,2.1);
 const mags=fldMags(P),pad=.38;
 mags.forEach(m=>{
  const dx=x-m.cx,wx=m.hw+pad,wz=m.hh+pad;
  if(Math.abs(dx)<wx&&Math.abs(z)<wz){
   const px=wx-Math.abs(dx),pz=wz-Math.abs(z);
   if(px<pz)x=m.cx+(dx>=0?wx:-wx);else z=z>=0?wz:-wz;
  }
 });
 return [Math.round(x*20)/20,Math.round(z*20)/20];
}
function magB(x,z,P){
 const mags=fldMags(P);let bx=0,bz=0;
 mags.forEach(m=>{
  if(m.str<1e-4)return;
  const nx=m.cx+m.pol*m.hw*.84,sx=m.cx-m.pol*m.hw*.84,eps2=.055;
  const dnx=x-nx,dnz=z,rn=Math.pow(dnx*dnx+dnz*dnz+eps2,1.5);
  const dsx=x-sx,dsz=z,rs=Math.pow(dsx*dsx+dsz*dsz+eps2,1.5);
  bx+=m.str*(dnx/rn-dsx/rs);bz+=m.str*(dnz/rn-dsz/rs);
 });
 return [bx,bz];
}
let fldCacheKey='',fldLines=[];
function getFldLines(P){
 const key=P.scn+':'+P.align;
 if(fldCacheKey===key)return fldLines;
 fldCacheKey=key;fldLines=[];
 const mags=fldMags(P);
 if(P.scn===3&&P.align<8)return fldLines;
 mags.forEach(m=>{
  const nx=m.cx+m.pol*m.hw*.84,nSeeds=mags.length===1?14:10;
  for(let k=0;k<nSeeds;k++){
   const ang=(k+.5)/nSeeds*TAU;
   if(Math.abs(Math.sin(ang))<.16&&Math.cos(ang)*m.pol<0)continue;
   let x=nx+.24*Math.cos(ang),z=.24*Math.sin(ang);
   const pts=[[x,z]];
   for(let st=0;st<95;st++){
    const [bx,bz]=magB(x,z,P),bm=Math.hypot(bx,bz);if(bm<1e-4)break;
    const ds=.085,mx=x+.5*ds*bx/bm,mz=z+.5*ds*bz/bm;
    const [bx2,bz2]=magB(mx,mz,P),bm2=Math.hypot(bx2,bz2)||1;
    x+=ds*bx2/bm2;z+=ds*bz2/bm2;
    if(Math.abs(x)>3.85||Math.abs(z)>2.35)break;
    pts.push([x,z]);
    if(mags.some(q=>Math.hypot(x-(q.cx-q.pol*q.hw*.84),z)<.23))break;
    if(st>4&&insideMag(x,z,mags,-.06))break;
   }
   if(pts.length>6)fldLines.push(pts);
  }
 });
 mags.forEach(m=>{
  const sx=m.cx-m.pol*m.hw*.84,nSeeds=mags.length===1?14:10;
  for(let k=0;k<nSeeds;k++){
   const ang=(k+.5)/nSeeds*TAU;
   if(Math.abs(Math.sin(ang))<.16&&Math.cos(ang)*m.pol>0)continue;
   let x=sx+.24*Math.cos(ang),z=.24*Math.sin(ang),hitN=false;
   const pts=[[x,z]];
   for(let st=0;st<95;st++){
    const [bx,bz]=magB(x,z,P),bm=Math.hypot(bx,bz);if(bm<1e-4)break;
    const ds=.085,mx=x-.5*ds*bx/bm,mz=z-.5*ds*bz/bm;
    const [bx2,bz2]=magB(mx,mz,P),bm2=Math.hypot(bx2,bz2)||1;
    x-=ds*bx2/bm2;z-=ds*bz2/bm2;
    if(Math.abs(x)>3.85||Math.abs(z)>2.35)break;
    pts.push([x,z]);
    if(mags.some(q=>Math.hypot(x-(q.cx+q.pol*q.hw*.84),z)<.23)){hitN=true;break}
    if(st>4&&insideMag(x,z,mags,-.06)){hitN=true;break}
   }
   if(!hitN&&pts.length>6){pts.reverse();fldLines.push(pts)}
  }
 });
 return fldLines;
}

function fieldsCardData(kit,id,L){
 const A=ar(L),P=kit.P,[bx,bz]=magB(P.cx,P.cz,P),bm=Math.hypot(bx,bz);
 const deg=((Math.atan2(-bz,bx)*180/Math.PI)+360)%360;
 const scnChoices=[
  {label:A?'مغناطيس':'Bar',active:P.scn===0,onClick:()=>syncKnob(kit,'scn',0)},
  {label:A?'تجاذب N–S':'N–S',active:P.scn===1,onClick:()=>syncKnob(kit,'scn',1)},
  {label:A?'تنافر N–N':'N–N',active:P.scn===2,onClick:()=>syncKnob(kit,'scn',2)},
  {label:A?'مناطق':'Domains',active:P.scn===3,onClick:()=>syncKnob(kit,'scn',3)}
 ];
 if(id==='poleN'){
  return {
   title:A?'القطب الشمالي (N)':'North pole (N)',
   desc:A?'خارج المغناطيس تخرج خطوط المجال المغناطيسي دائمًا من القطب الشمالي N نحو القطب الجنوبي S.':'Outside a magnet, magnetic field lines always leave the North pole (N) and curve toward South (S).',
   rows:[
    {val:A?'المشهد':'Scene',choices:scnChoices},
    ...(P.scn===3?[{val:isoAr(L,P.align+' %'),minus:()=>syncKnob(kit,'align',clamp(P.align-20,0,100)),plus:()=>syncKnob(kit,'align',clamp(P.align+20,0,100))}]:[])
   ]
  };
 }
 if(id==='poleS'){
  return {
   title:A?'القطب الجنوبي (S)':'South pole (S)',
   desc:A?'تدخل خطوط المجال المغناطيسي في القطب الجنوبي S، وتكمل مسارها المغلق داخل المغناطيس من S إلى N.':'Field lines enter the South pole (S) and form closed loops from S back to N inside the magnet.',
   rows:[
    {val:A?'المشهد':'Scene',choices:scnChoices},
    ...(P.scn===3?[{val:isoAr(L,P.align+' %'),minus:()=>syncKnob(kit,'align',clamp(P.align-20,0,100)),plus:()=>syncKnob(kit,'align',clamp(P.align+20,0,100))}]:[])
   ]
  };
 }
 if(id==='field'){
  return {
   title:A?'خطوط المجال المغناطيسي (B)':'Magnetic field lines (B)',
   desc:A?'كلما كانت خطوط المجال أقرب بعضها لبعض (عند القطبين) كان المجال B أقوى. يمكنك التبديل إلى برادة الحديد.':'Closer field lines near the poles show stronger magnetic field B. Switch to iron filings to see the pattern.',
   rows:[{val:A?'العرض':'View',choices:[
    {label:A?'خطوط المجال':'Field lines',active:P.view===0,onClick:()=>syncKnob(kit,'view',0)},
    {label:A?'برادة الحديد':'Iron filings',active:P.view===1,onClick:()=>syncKnob(kit,'view',1)}
   ]}]
  };
 }
 if(id==='compass'){
  return {
   title:A?'البوصلة المغناطيسية':'Magnetic compass',
   desc:A?'إبرة البوصلة مغناطيس صغير؛ يشير طرفها الأحمر (N) دائمًا في اتجاه المجال المغناطيسي B عند موقعها.':'A compass needle is a tiny magnet: its red N tip always lines up with the direction of magnetic field B.',
   rows:[
    {val:isoAr(L,`x = ${nf(P.cx,1)}`),minus:()=>syncKnob(kit,'cx',clamp(+(P.cx-.5).toFixed(2),-3.2,3.2)),plus:()=>syncKnob(kit,'cx',clamp(+(P.cx+.5).toFixed(2),-3.2,3.2))}
   ],
   readonly:bm>1e-3?isoAr(L,`N → ${nf(deg,0)}° · |B| ≈ ${nf(Math.min(9.9,bm*1.8),2)} mT`):(A?'لا مجال هنا':'No field here')
  };
 }
 return null;
}

const FLD_MOD={
 init(){return {t:0,ang:0,dragX:null,dragZ:null,rects:{},lastL:'en'}},
 onParam(id,v,S,P){
  if(id==='cx'||id==='cz'){const [cx,cz]=clampCompass(P.cx,P.cz,P);P.cx=cx;P.cz=cz}
  if(id==='scn'){const [cx,cz]=clampCompass(P.cx,P.cz,P);S.dragX=cx;S.dragZ=cz}
 },
 sync(S,P,set){
  if(S.dragX!=null){set('cx',S.dragX);S.dragX=null}
  if(S.dragZ!=null){set('cz',S.dragZ);S.dragZ=null}
 },
 step(dt,P,S){
  S.t+=dt;
  const [bx,bz]=magB(P.cx,P.cz,P),bm=Math.hypot(bx,bz);
  const target=bm>1e-3?Math.atan2(bz,bx):0;
  let diff=target-S.ang;while(diff>Math.PI)diff-=TAU;while(diff<-Math.PI)diff+=TAU;
  S.ang+=diff*Math.min(1,dt*12);
 },
 readout(S,P,L){
  S.lastL=L;syncChromeLang(L);
  const A=ar(L),[bx,bz]=magB(P.cx,P.cz,P),bm=Math.hypot(bx,bz);
  const deg=((Math.atan2(-bz,bx)*180/Math.PI)+360)%360;
  const inter=P.scn===1?(A?'تجاذب (N مع S)':'Attract (N faces S)'):P.scn===2?(A?'تنافر (N مع N)':'Repel (N faces N)'):P.scn===3?(P.align<10?(A?'مناطق عشوائية (0 %)':'Random domains (0 %)'):(A?'مناطق مصطفة ('+P.align+' %)':'Aligned domains ('+P.align+' %)')):(A?'مغناطيس مستقيم (N → S)':'Bar magnet (N → S)');
  return [
   [A?'الحالة':'Scene',inter],
   [A?'اتجاه إبرة '+LRI('N'):'Compass N direction',bm>1e-3?isoAr(L,nf(deg,0)+'°'):(A?'لا انحراف':'no field')],
   [A?'شدة المجال النسبية '+LRI('|B|'):'Relative field |B|',bm>1e-3?isoAr(L,nf(Math.min(9.9,bm*1.8),2)+' mT'):isoAr(L,'0.00 mT')]
  ];
 },
 badge(S,P,L){
  if(P.scn===1)return tr(L,'Unlike poles (N–S) attract · lines bridge N → S','تجاذب الأقطاب المختلفة ('+LRI('N → S')+')');
  if(P.scn===2)return tr(L,'Like poles (N–N) repel · lines bend apart','تنافر الأقطاب المتشابهة ('+LRI('N–N')+')');
  if(P.scn===3)return P.align<15?tr(L,'Random domains cancel · unmagnetised','مناطق عشوائية · حديد غير ممغنط'):tr(L,'Aligned domains → magnet ('+P.align+' %)','مناطق مصطفة ← مغناطيس ('+LRI(P.align+' %')+')');
  return tr(L,'Drag compass! Field lines go N → S','اسحب البوصلة! خطوط المجال '+LRI('N → S'));
 },
 draw2d(x,V,C,S,P){
  const W=V.w,H=V.h,cx=W/2,cy=H/2;
  const sc=Math.min((W-28)/7.0,(H-28)/4.2);
  const X=u=>cx+u*sc,Y=v=>cy+v*sc;
  x.save();x.direction='ltr';
  const mags=fldMags(P);
  if(P.view===1){
   FILINGS.forEach(([fx,fz])=>{
    if(insideMag(fx,fz,mags,.06))return;
    const [bx,bz]=magB(fx,fz,P),bm=Math.hypot(bx,bz);
    if(bm<.015)return;
    const a=Math.atan2(bz,bx),len=Math.min(11,5+bm*2.0);
    x.strokeStyle=alpha2(C.ink||'#1e293b',Math.min(.9,.25+bm*.45));x.lineWidth=2.1;
    x.beginPath();x.moveTo(X(fx)-Math.cos(a)*len,Y(fz)-Math.sin(a)*len);x.lineTo(X(fx)+Math.cos(a)*len,Y(fz)+Math.sin(a)*len);x.stroke();
   });
  }else{
   const lines=getFldLines(P),col=C.a||'#2F6FD0';
   lines.forEach(pts=>{
    x.strokeStyle=alpha2(col,.78);x.lineWidth=2.3;x.beginPath();
    pts.forEach(([px,pz],i)=>i?x.lineTo(X(px),Y(pz)):x.moveTo(X(px),Y(pz)));x.stroke();
    const mid=pts[Math.floor(pts.length/2)],nxt=pts[Math.min(pts.length-1,Math.floor(pts.length/2)+1)];
    if(mid&&nxt&&mid!==nxt)arrow(x,X(mid[0]),Y(mid[1]),X(nxt[0]),Y(nxt[1]),col,2.3);
   });
  }
  mags.forEach(m=>{
   const x0=X(m.cx-m.hw),y0=Y(-m.hh),w=2*m.hw*sc,h=2*m.hh*sc;
   if(m.dom){
    const u=P.align/100;
    x.fillStyle=C.dark?'#334155':'#cbd5e1';x.fillRect(x0,y0,w,h);
    if(u>.05){
     x.fillStyle=alpha2('#2563eb',u*.55);x.fillRect(x0,y0,w/2,h);
     x.fillStyle=alpha2('#dc2626',u*.55);x.fillRect(x0+w/2,y0,w/2,h);
    }
    x.strokeStyle=C.ink;x.lineWidth=2.4;x.strokeRect(x0,y0,w,h);
    const cols=6,rows=3,cw=w/cols,ch=h/rows;
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
     const idx=r*cols+c,dx0=x0+c*cw,dy0=y0+r*ch;
     x.strokeStyle=alpha2(C.ink,.3);x.lineWidth=1;x.strokeRect(dx0,dy0,cw,ch);
     const a0=DOM_BASE[idx],ang=a0*(1-u),len=Math.min(cw,ch)*.36;
     const mx=dx0+cw/2,my=dy0+ch/2;
     arrow(x,mx-Math.cos(ang)*len,my-Math.sin(ang)*len,mx+Math.cos(ang)*len,my+Math.sin(ang)*len,C.dark?'#f8fafc':'#0f172a',2.2);
    }
   }else{
    const leftN=m.pol<0;
    x.fillStyle=leftN?'#dc2626':'#2563eb';x.fillRect(x0,y0,w/2,h);
    x.fillStyle=leftN?'#2563eb':'#dc2626';x.fillRect(x0+w/2,y0,w/2,h);
    x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=2;x.strokeRect(x0,y0,w,h);
    x.fillStyle='#fff';x.font='700 18px "IBM Plex Mono",monospace';x.textAlign='center';x.textBaseline='middle';
    x.fillText(leftN?'N':'S',x0+w*.25,y0+h/2);x.fillText(leftN?'S':'N',x0+w*.75,y0+h/2);
   }
  });
  if(P.scn===1){arrow(x,X(-.65),Y(-.58),X(-.12),Y(-.58),C.ok||'#1E8A55',3.4);arrow(x,X(.65),Y(-.58),X(.12),Y(-.58),C.ok||'#1E8A55',3.4)}
  if(P.scn===2){arrow(x,X(-.52),Y(-.58),X(-1.12),Y(-.58),'#dc2626',3.4);arrow(x,X(.52),Y(-.58),X(1.12),Y(-.58),'#dc2626',3.4)}

  /* Draggable compass */
  const cpx=X(P.cx),cpy=Y(P.cz),cr=Math.max(20,sc*.32);
  x.fillStyle=C.surface||'#fff';x.strokeStyle=C.brass||'#B8913A';x.lineWidth=3.5;
  x.beginPath();x.arc(cpx,cpy,cr,0,TAU);x.fill();x.stroke();
  x.save();x.translate(cpx,cpy);x.rotate(S.ang);
  x.fillStyle='#dc2626';x.beginPath();x.moveTo(cr*.8,0);x.lineTo(0,-cr*.24);x.lineTo(0,cr*.24);x.closePath();x.fill();
  x.fillStyle='#64748b';x.beginPath();x.moveTo(-cr*.8,0);x.lineTo(0,-cr*.24);x.lineTo(0,cr*.24);x.closePath();x.fill();
  x.restore();
  x.fillStyle=C.muted;x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='left';
  x.fillText('B',X(0)+8,Y(-1.25));

  const m0=mags[0],xS=X(m0.cx-m0.pol*m0.hw*.5),xN=X(m0.cx+m0.pol*m0.hw*.5);
  S.geo={cx,cy,sc,mainW:Math.min(W-24,6.4*sc),mainH:Math.min(H-24,3.8*sc)};
  S.rects={
   poleN:{x:xN,y:cy,w:Math.max(56,m0.hw*sc),h:Math.max(56,2*m0.hh*sc)},
   poleS:{x:xS,y:cy,w:Math.max(56,m0.hw*sc),h:Math.max(56,2*m0.hh*sc)},
   field:{x:X(0),y:Y(-1.25),w:96,h:56},
   compass:{x:cpx,y:cpy,val:P.cx,text:`(${nf(P.cx,1)}, ${nf(-P.cz,1)})`}
  };
  x.restore();
 }
};

const GF={};
function makeBar3D(TH,hw,hh){
 const g=new TH.Group();
 const red=new TH.MeshStandardMaterial({color:0xd63b30,roughness:.38,metalness:.15});
 const blue=new TH.MeshStandardMaterial({color:0x2563eb,roughness:.38,metalness:.15});
 const sHalf=new TH.Mesh(new TH.BoxGeometry(hw,.34,hh*2),blue);sHalf.position.set(-hw/2,.17,0);tagPart(sHalf,'poleS');g.add(sHalf);
 const nHalf=new TH.Mesh(new TH.BoxGeometry(hw,.34,hh*2),red);nHalf.position.set(hw/2,.17,0);tagPart(nHalf,'poleN');g.add(nHalf);
 const lS=label3(TH,'S','#ffffff',.28);lS.position.set(-hw*.52,.38,0);g.add(lS);
 const lN=label3(TH,'N','#ffffff',.28);lN.position.set(hw*.52,.38,0);g.add(lN);
 g.userData={red,blue,sHalf,nHalf,lS,lN};
 return g;
}
const FLD_THREE={fov:()=>44,
 build(TH,sc){
  window.__mag3dScene.fields3d=sc;
  lights(TH,sc);const g=GF;
  g.table=new TH.Mesh(new TH.PlaneGeometry(14,10),new TH.MeshStandardMaterial({color:0xe8ECEF,roughness:.85}));
  g.table.rotation.x=-Math.PI/2;sc.add(g.table);
  g.mSingle=makeBar3D(TH,1.05,.34);sc.add(g.mSingle);
  g.mL=makeBar3D(TH,.92,.32);g.mL.position.x=-1.72;sc.add(g.mL);
  g.mR=makeBar3D(TH,.92,.32);g.mR.position.x=1.72;sc.add(g.mR);
  g.domGrp=new TH.Group();
  g.domBox=new TH.Mesh(new TH.BoxGeometry(2.70,.24,.92),new TH.MeshStandardMaterial({color:0x94a3b8,roughness:.5,metalness:.3,transparent:true,opacity:.45}));
  g.domBox.position.y=.12;g.domGrp.add(g.domBox);
  const dHitS=new TH.Mesh(new TH.BoxGeometry(1.35,.34,.96),mkHitMat(TH));dHitS.position.set(-.68,.17,0);dHitS.userData.part='poleS';
  const dHitN=new TH.Mesh(new TH.BoxGeometry(1.35,.34,.96),mkHitMat(TH));dHitN.position.set(.68,.17,0);dHitN.userData.part='poleN';
  g.domGrp.add(dHitS,dHitN);
  g.domArrows=[];
  for(let r=0;r<3;r++)for(let c=0;c<6;c++){
   const arw=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(-1.12+c*.448,.26,-.28+r*.28),.30,0xd97706,.11,.08);
   g.domGrp.add(arw);g.domArrows.push(arw);
  }
  sc.add(g.domGrp);
  g.lines=Array.from({length:48},()=>{const l=dashLine(TH,0x2f6fd0,100);sc.add(l);return l});
  g.cones=Array.from({length:48},()=>{const c=new TH.Mesh(new TH.ConeGeometry(.065,.18,10),new TH.MeshBasicMaterial({color:0x2f6fd0}));c.visible=false;c.userData.part='field';sc.add(c);return c});
  g.fieldHit=new TH.Mesh(new TH.BoxGeometry(1.4,.30,.95),mkHitMat(TH));g.fieldHit.position.set(0,.15,-1.25);g.fieldHit.userData.part='field';sc.add(g.fieldHit);
  g.filings=new TH.InstancedMesh(new TH.BoxGeometry(.13,.02,.024),new TH.MeshStandardMaterial({color:0x334155,metalness:.7,roughness:.35}),FILINGS.length);
  sc.add(g.filings);
  g.fL=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),.6,0x1e8a55,.18,.13);
  g.fR=new TH.ArrowHelper(new TH.Vector3(-1,0,0),new TH.Vector3(),.6,0x1e8a55,.18,.13);
  sc.add(g.fL,g.fR);
  g.comp=new TH.Group();g.comp.userData.part='compass';
  const rim=new TH.Mesh(new TH.CylinderGeometry(.36,.36,.07,28),new TH.MeshStandardMaterial({color:0xc89b3c,metalness:.65,roughness:.3}));
  rim.position.y=.035;tagPart(rim,'compass');g.comp.add(rim);
  const dial=new TH.Mesh(new TH.CylinderGeometry(.32,.32,.075,28),new TH.MeshStandardMaterial({color:0xf8fafc,roughness:.5}));
  dial.position.y=.038;tagPart(dial,'compass');g.comp.add(dial);
  const cHit=new TH.Mesh(new TH.CylinderGeometry(.48,.48,.28,16),mkHitMat(TH));cHit.position.y=.12;cHit.userData.part='compass';g.comp.add(cHit);
  g.needle=new TH.Group();g.needle.position.y=.09;
  const nTip=new TH.Mesh(new TH.ConeGeometry(.06,.27,8),new TH.MeshStandardMaterial({color:0xdc2626,roughness:.3}));nTip.rotation.z=-Math.PI/2;nTip.position.x=.135;g.needle.add(nTip);
  const sTip=new TH.Mesh(new TH.ConeGeometry(.06,.27,8),new TH.MeshStandardMaterial({color:0x64748b,roughness:.4}));sTip.rotation.z=Math.PI/2;sTip.position.x=-.135;g.needle.add(sTip);
  g.comp.add(g.needle);g.comp.userData.rim=rim;sc.add(g.comp);
  const comp=g.comp,needle=g.needle;
  ModelKit.mount(TH,'compass',()=>!!comp.parent,parts=>{
   [rim,dial,nTip,sTip].forEach(m=>m.visible=false);
   parts.case.material=parts.case.material.clone();
   [parts.case,parts.dial,parts.ticks,parts.pivot,parts.needle_n,parts.needle_s,parts.cap].forEach(o=>tagPart(o,'compass'));
   comp.add(parts.case,parts.dial,parts.ticks,parts.pivot);
   needle.add(parts.needle_n,parts.needle_s,parts.cap);
   comp.userData.rim=parts.case;
  });
 },
 update(TH,S,P,C,hi){
  const g=GF,dark=C.dark;
  g.table.material.color.set(dark?'#18232c':'#eef2f5');
  g.mSingle.visible=P.scn===0;
  g.mL.visible=g.mR.visible=(P.scn===1||P.scn===2);
  g.domGrp.visible=P.scn===3;
  if(P.scn===1||P.scn===2){
   g.mR.rotation.y=P.scn===2?Math.PI:0;
   g.mR.userData.lS.position.x=-.92*.52;g.mR.userData.lN.position.x=.92*.52;
  }
  if(P.scn===3){
   const u=P.align/100;
   g.domBox.material.color.set(u>.5?'#b91c1c':'#94a3b8');
   g.domArrows.forEach((arw,i)=>{
    const ang=DOM_BASE[i]*(1-u);
    arw.setDirection(new TH.Vector3(Math.cos(ang),0,Math.sin(ang)).normalize());
    arw.setColor(new TH.Color(u>.6?0xdc2626:0xd97706));
   });
  }
  if(P.scn===1){
   g.fL.setColor(new TH.Color(0x1e8a55));g.fR.setColor(new TH.Color(0x1e8a55));
   setArrow(TH,g.fL,-.72,.26,0,1,0,.55,0);setArrow(TH,g.fR,.72,.26,0,-1,0,.55,0);
  }else if(P.scn===2){
   g.fL.setColor(new TH.Color(0xdc2626));g.fR.setColor(new TH.Color(0xdc2626));
   setArrow(TH,g.fL,-.65,.26,0,-1,0,.55,0);setArrow(TH,g.fR,.65,.26,0,1,0,.55,0);
  }else{g.fL.visible=g.fR.visible=false}
  const showFil=P.view===1,mags=fldMags(P);
  g.filings.visible=showFil;
  if(showFil){
   g.filings.material.color.set(dark?'#cbd5e1':'#334155');
   const m4=new TH.Matrix4(),q4=new TH.Quaternion(),v3=new TH.Vector3(),s3=new TH.Vector3();
   FILINGS.forEach(([fx,fz],i)=>{
    if(insideMag(fx,fz,mags,.08)){s3.set(0,0,0);m4.compose(v3.set(fx,0,fz),q4,s3);g.filings.setMatrixAt(i,m4);return}
    const [bx,bz]=magB(fx,fz,P),bm=Math.hypot(bx,bz);
    if(bm<.012){s3.set(0,0,0);m4.compose(v3.set(fx,0,fz),q4,s3);g.filings.setMatrixAt(i,m4);return}
    q4.setFromAxisAngle(new TH.Vector3(0,1,0),-Math.atan2(bz,bx));
    const scF=Math.min(1.35,.65+bm*.35);s3.set(scF,1,1);
    m4.compose(v3.set(fx,.015,fz),q4,s3);g.filings.setMatrixAt(i,m4);
   });
   g.filings.instanceMatrix.needsUpdate=true;
  }
  const lines=showFil?[]:getFldLines(P),lCol=dark?0x60a5fa:0x2563eb;
  g.lines.forEach((l,i)=>{
   const pts=lines[i];
   if(!pts){l.visible=false;g.cones[i].visible=false;g.cones[i].userData.part=null;return}
   l.visible=true;l.material.color.setHex(lCol);
   setLine(l,pts.map(p=>[p[0],.03,p[1]]));
   const mid=pts[Math.floor(pts.length/2)],nxt=pts[Math.min(pts.length-1,Math.floor(pts.length/2)+1)];
   if(mid&&nxt&&mid!==nxt){
    const c=g.cones[i];c.visible=true;c.userData.part='field';c.material.color.setHex(lCol);
    c.position.set(mid[0],.035,mid[1]);
    const dir=new TH.Vector3(nxt[0]-mid[0],0,nxt[1]-mid[1]).normalize();
    c.quaternion.setFromUnitVectors(new TH.Vector3(0,1,0),dir);
   }else{g.cones[i].visible=false;g.cones[i].userData.part=null}
  });
  g.comp.position.set(P.cx,0,P.cz);
  g.comp.userData.rim.material.emissive.setHex(hi==='comp'?0x332200:0);
  g.needle.rotation.y=-S.ang;
 },
 observer(){return {pos:[0,5.0,4.9],look:[0,0,.1]}},
 zoom(S,P){return {pos:[P.cx,2.3,P.cz+2.0],look:[P.cx,.1,P.cz]}},
 ride(){return {pos:[0,6.6,.05],look:[0,0,0]}}
};

const FLD_PARAMS=[
 {id:'scn',hero:true,label:{en:'Scene',ar:'المشهد'},min:0,max:3,step:1,value:0,fmt:(v,L)=>[['Bar magnet (N → S)','مغناطيس مستقيم (N → S)'],['Unlike poles: N–S attract','أقطاب مختلفة: تجاذب N–S'],['Like poles: N–N repel','أقطاب متشابهة: تنافر N–N'],['Magnetic domains (iron)','المناطق المغناطيسية (حديد)']][v][L==='ar'?1:0]},
 {id:'view',label:{en:'Field view',ar:'عرض المجال'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'برادة الحديد':'Iron filings'):(L==='ar'?'خطوط المجال':'Field lines')},
 {id:'align',label:{en:'Domain alignment',ar:'اصطفاف المناطق'},min:0,max:100,step:5,value:100,fmt:v=>v+' %'},
 {id:'cx',label:{en:'Compass X (or drag)',ar:'موقع البوصلة '+LRI('X')+' (أو اسحبها)'},min:-3.2,max:3.2,step:.05,value:0,fmt:v=>(+v).toFixed(2)},
 {id:'cz',label:{en:'Compass Y (or drag)',ar:'موقع البوصلة '+LRI('Y')+' (أو اسحبها)'},min:-2.0,max:2.0,step:.05,value:1.25,fmt:v=>(-v).toFixed(2)}
];
const FLD_BEATS=[
 {label:{en:'Bar magnet & compass',ar:'المغناطيس المستقيم والبوصلة'},cam:'observer',reset:true,set:{scn:0,view:0,align:100,cx:0,cz:1.25},play:true,focus:'comp',
  caption:{en:'Magnetic field lines point out of the North pole (N, red) and curve into the South pole (S, blue). Drag the compass around the magnet: its red N needle always lines up with B.',ar:'تخرج خطوط المجال المغناطيسي من القطب الشمالي ('+LRI('N')+'، الأحمر) وتنحني نحو القطب الجنوبي ('+LRI('S')+'، الأزرق). اسحب البوصلة حول المغناطيس: إبرتها الحمراء تتجه دائمًا مع '+LRI('B')+'.'}},
 {label:{en:'Iron-filings view',ar:'عرض برادة الحديد'},cam:'ride',reset:false,set:{scn:0,view:1,align:100,cx:1.5,cz:.9},play:true,focus:'poles',
  caption:{en:'Sprinkle iron filings on paper over the magnet. Each tiny filing becomes a temporary magnet and rotates along B, showing dense lines near the poles where the field is strongest.',ar:'انثر برادة الحديد فوق المغناطيس. تصبح كل قطعة صغيرة مغناطيسًا مؤقتًا وتصطف مع '+LRI('B')+'، وتكون كثيفة قرب القطبين حيث المجال أقوى.'}},
 {label:{en:'Unlike poles attract (N–S)',ar:'الأقطاب المختلفة تتجاذب ('+LRI('N–S')+')'},cam:'observer',reset:false,set:{scn:1,view:0,align:100,cx:0,cz:.85},play:true,focus:'poles',
  caption:{en:'Bring a North pole near a South pole. Field lines run straight across the gap from N to S, pulling the two magnets together: unlike poles attract.',ar:'قرّب قطبًا شماليًا من قطب جنوبي. تمتد خطوط المجال عبر الفجوة من '+LRI('N')+' إلى '+LRI('S')+' فتسحب المغناطيسين معًا: الأقطاب المختلفة تتجاذب.'}},
 {label:{en:'Like poles repel (N–N)',ar:'الأقطاب المتشابهة تتنافر ('+LRI('N–N')+')'},cam:'observer',reset:false,set:{scn:2,view:0,align:100,cx:0,cz:1.2},play:true,focus:'poles',
  caption:{en:'Face two North poles together. The field lines bend sharply away from the middle (B = 0 right between them) and push the magnets apart: like poles repel.',ar:'اجعل قطبين شماليين متقابلين. تنثني خطوط المجال مبتعدة عن المنتصف ('+LRI('B = 0')+' بينهما تمامًا) وتدفع المغناطيسين بعيدًا: الأقطاب المتشابهة تتنافر.'}},
 {label:{en:'Magnetic domains: random vs aligned',ar:'المناطق المغناطيسية: عشوائية ومصطفة'},cam:'observer',reset:false,set:{scn:3,view:0,align:0,cx:1.9,cz:.85},play:true,focus:'dom',
  caption:{en:'At 0 % alignment, microscopic magnetic domains inside iron point randomly and cancel out. Slide "Domain alignment" to 100 %: the domains line up together and turn the iron into a magnet!',ar:'عند اصطفاف '+LRI('0 %')+' تتجه المناطق المغناطيسية داخل الحديد عشوائيًا فيلغي بعضها بعضًا. حرّك منزلق الاصطفاف إلى '+LRI('100 %')+': تصطف المناطق معًا فيتحول الحديد إلى مغناطيس!'}}
];

/* =========================================================
   TOPIC 2: WIRES AND COILS (wires3d & wires 2D)
   Ørsted compass under wire, straight wire 1/r (1, 2, 3 cm), loop, solenoid
   ========================================================= */
function wBwire(I,rcm){return 20*Math.abs(I)/rcm}
function wBsol(I,N){return 4*Math.PI*0.1*N*Math.abs(I)/0.12}

function wiresCardData(kit,id,L){
 const A=ar(L),P=kit.P,b1=wBwire(P.I,1),bSol=wBsol(P.I,P.N)/1000;
 const appChoices=[
  {label:A?'أورستد':'Ørsted',active:P.scn===0,onClick:()=>syncKnob(kit,'scn',0)},
  {label:A?'سلك 1/r':'Wire 1/r',active:P.scn===1,onClick:()=>syncKnob(kit,'scn',1)},
  {label:A?'حلقة':'Loop',active:P.scn===2,onClick:()=>syncKnob(kit,'scn',2)},
  {label:A?'ملف لولبي':'Solenoid',active:P.scn===3,onClick:()=>syncKnob(kit,'scn',3)}
 ];
 if(id==='wire'){
  return {
   title:A?'السلك الحامل للتيار (I)':'Current-carrying wire (I)',
   desc:A?'التيار الكهربائي يصنع مجالًا مغناطيسيًا حول السلك؛ وعكس اتجاه التيار يعكس اتجاه المجال (قاعدة اليد اليمنى الأولى).':'Electric current creates a circular magnetic field around the wire; reversing I reverses B (1st right-hand rule).',
   rows:[
    {val:isoAr(L,`I = ${sgn(P.I,1)} A`),minus:()=>syncKnob(kit,'I',clamp(+(P.I-2).toFixed(1),-10,10)),plus:()=>syncKnob(kit,'I',clamp(+(P.I+2).toFixed(1),-10,10))},
    {val:A?'الاتجاه':'Direction',choices:[{label:A?'اعكس التيار':'Reverse I',onClick:()=>syncKnob(kit,'I',-P.I||6)}]}
   ]
  };
 }
 if(id==='coil'){
  return {
   title:A?'الملف اللولبي (عدد اللفات N)':'Solenoid coil (turns N)',
   desc:A?'تتجمع المجالات داخل الملف اللولبي فيعمل كمغناطيس كهربائي؛ زيادة اللفات N أو التيار I تقوّي المجال (B ∝ N·I).':'Stacked loops add together into an electromagnet: more turns N or bigger current I makes B stronger (B ∝ N·I).',
   rows:[
    {val:isoAr(L,`N = ${P.N}`),minus:()=>syncKnob(kit,'N',clamp(P.N-4,4,24)),plus:()=>syncKnob(kit,'N',clamp(P.N+4,4,24))},
    {val:isoAr(L,`I = ${sgn(P.I,1)} A`),minus:()=>syncKnob(kit,'I',clamp(+(P.I-2).toFixed(1),-10,10)),plus:()=>syncKnob(kit,'I',clamp(+(P.I+2).toFixed(1),-10,10))}
   ],
   readonly:isoAr(L,`B ≈ ${nf(bSol,2)} mT`)
  };
 }
 if(id==='field'){
  return {
   title:A?'المجال المغناطيسي (B)':'Magnetic field (B)',
   desc:P.scn<=1?(A?'حول السلك المستقيم يتناقص المجال عكسيًا مع المسافة B ∝ 1/r: عند 2 cm النصف وعند 3 cm الثلث.':'Around a straight wire, B falls off as 1/r: ½ at 2 cm and ⅓ at 3 cm.'):(A?'قاعدة اليد اليمنى الثانية: لفّ الأصابع مع التيار I فيشير الإبهام للقطب الشمالي N للملف.':'Second right-hand rule: curl fingers with current I around the coils; thumb points to the N pole.'),
   rows:[
    ...(P.scn===1?[{val:isoAr(L,`r = ${P.r} cm`),minus:()=>syncKnob(kit,'r',clamp(P.r-1,1,3)),plus:()=>syncKnob(kit,'r',clamp(P.r+1,1,3))}]:[]),
    {val:A?'التجربة':'Apparatus',choices:appChoices}
   ],
   readonly:P.scn===1?isoAr(L,`1 cm: ${nf(b1,0)} µT · 2 cm: ${nf(b1/2,0)} µT · 3 cm: ${nf(b1/3,0)} µT`):undefined
  };
 }
 if(id==='compass'){
  return {
   title:A?'بوصلة أورستد':'Ørsted’s compass',
   desc:A?'عند مرور التيار في السلك فوق البوصلة ينشأ مجال مغناطيسي يحرف الإبرة شرقًا أو غربًا.':'Current in the wire above makes a horizontal magnetic field underneath, swinging the compass needle.',
   rows:[{val:A?'التجربة':'Apparatus',choices:appChoices}]
  };
 }
 return null;
}

const WIR_MOD={
 init(){return {t:0,ang:0,vel:0,rects:{},lastL:'en'}},
 onParam(){},
 step(dt,P,S){
  S.t+=dt;
  const bWire=20*P.I/2.5,target=Math.atan2(bWire,45);
  const acc=(target-S.ang)*42-S.vel*7.5;
  S.vel+=acc*Math.min(.04,dt);S.ang+=S.vel*Math.min(.04,dt);
 },
 readout(S,P,L){
  S.lastL=L;syncChromeLang(L);
  const A=ar(L),I=P.I;
  if(P.scn===0){
   const deg=S.ang*180/Math.PI;
   return [
    [A?'التيار '+LRI('I'):'Current I',isoAr(L,sgn(I,1)+' A')],
    [A?'انحراف البوصلة':'Compass deflection',isoAr(L,(deg>0.5?'+':deg<-0.5?'':'')+nf(deg,0)+'°')],
    [A?'مجال السلك تحت السلك':'Wire field B',Math.abs(I)<.1?isoAr(L,'0 µT'):(I>0?(A?'شرقًا ':'East '):(A?'غربًا ':'West '))+isoAr(L,nf(Math.abs(20*I/2.5),0)+' µT')]
   ];
  }
  if(P.scn===1){
   const b1=wBwire(I,1),b2=wBwire(I,2),b3=wBwire(I,3);
   return [
    [A?'التيار '+LRI('I'):'Current I',isoAr(L,sgn(I,1)+' A')],
    [A?'المجال عند 1 / 2 / 3 cm':'B at 1 / 2 / 3 cm',isoAr(L,`${nf(b1,0)} / ${nf(b2,0)} / ${nf(b3,0)} µT`)],
    [A?'العلاقة مع المسافة':'Distance law',isoAr(L,'B ∝ 1/r')]
   ];
  }
  const bSol=P.scn===2?(6.28*Math.abs(I)/.04)/1000:wBsol(I,P.N)/1000;
  return [
   [A?'التيار '+LRI('I')+' واللفات '+LRI('N'):'Current I & turns N',isoAr(L,sgn(I,1)+' A · N = '+(P.scn===2?1:P.N))],
   [A?'المجال داخل الملف '+LRI('B'):'Field inside B',isoAr(L,P.scn===2?nf(6.28*Math.abs(I)/.04,0)+' µT':nf(bSol,2)+' mT')],
   [A?'القطب الشمالي '+LRI('N'):'North pole N',Math.abs(I)<.1?'–':I>0?(A?'اليمين (الإبهام →)':'Right end (thumb →)'):(A?'اليسار (الإبهام ←)':'Left end (thumb ←)')]
  ];
 },
 badge(S,P,L){
  if(Math.abs(P.I)<.1)return tr(L,'I = 0 A · no magnetic field from wire',LRI('I = 0 A')+' · لا مجال من السلك');
  if(P.scn===0)return tr(L,'Ørsted: wire current swings the compass','أورستد: تيار السلك يحرف البوصلة');
  if(P.scn===1)return tr(L,'1st RHR: thumb = I, fingers = B · B ∝ 1/r','اليد اليمنى 1: الإبهام = '+LRI('I')+' والأصابع = '+LRI('B (1/r)'));
  if(P.scn===2)return tr(L,'Wire loop concentrates B through center','الحلقة تركّز المجال '+LRI('B')+' في المركز');
  return tr(L,'Solenoid: more turns N or I → stronger B','الملف اللولبي: زيادة '+LRI('N')+' أو '+LRI('I')+' تقوّي '+LRI('B'));
 },
 draw2d(x,V,C,S,P){
  const W=V.w,H=V.h,wide=W>=620;
  const cop='#c87533',ca=C.a||'#2F6FD0',br=C.brass||'#B8913A',ink=C.ink||'#13232b';
  x.save();x.direction='ltr';
  const aW=wide?W*.54:W,aH=wide?H:H*.58,cx=aW*.50,cy=aH*.50;
  let rWire,rField,rCoil,rComp;
  if(P.scn===0){
   /* Ørsted compass under wire */
   const cr=Math.min(wide?110:70,aW*.28,aH*.36);
   x.fillStyle=C.surface||'#fff';x.strokeStyle=br;x.lineWidth=4.5;
   x.beginPath();x.arc(cx,cy,cr,0,TAU);x.fill();x.stroke();
   x.fillStyle=C.muted;x.font='700 15px "IBM Plex Mono",monospace';x.textAlign='center';x.fillText('N',cx,cy-cr+20);
   x.save();x.translate(cx,cy);x.rotate(S.ang);
   x.fillStyle='#dc2626';x.beginPath();x.moveTo(0,-cr*.78);x.lineTo(-13,0);x.lineTo(13,0);x.closePath();x.fill();
   x.fillStyle='#64748b';x.beginPath();x.moveTo(0,cr*.78);x.lineTo(-13,0);x.lineTo(13,0);x.closePath();x.fill();
   x.restore();
   x.strokeStyle=cop;x.lineWidth=11;x.beginPath();x.moveTo(cx,cy-cr-34);x.lineTo(cx,cy+cr+34);x.stroke();
   if(Math.abs(P.I)>.1){
    const dir=P.I>0?-1:1;
    arrow(x,cx+24,cy+dir*44,cx+24,cy-dir*44,br,3.4);
    x.fillStyle=br;x.font='700 15px "IBM Plex Mono",monospace';x.textAlign='left';
    x.fillText('I = '+sgn(P.I,1)+' A',cx+34,cy+5);
   }
   rWire={x:cx,y:cy-cr-16,val:P.I,text:sgn(P.I,1)+' A'};
   rComp={x:cx,y:cy,w:cr*1.5,h:cr*1.5};
   rField={x:cx+cr+34,y:cy,w:68,h:64};
   rCoil={hide:true};
  }else if(P.scn===1){
   /* Straight vertical wire + 1, 2, 3 cm rings */
   const u=Math.min(wide?68:36,(Math.min(aW,aH)-54)/6.6);
   [1,2,3].forEach(rc=>{
    const rad=rc*u,sel=Math.abs(P.r-rc)<.1;
    x.strokeStyle=alpha2(ca,Math.abs(P.I)<.1?.18:(1.15-rc*.22));x.lineWidth=sel?4:2.4;
    x.beginPath();x.arc(cx,cy,rad,0,TAU);x.stroke();
    if(Math.abs(P.I)>.1){
     const ccw=P.I>0,ay=cy-rad;
     arrow(x,cx+(ccw?12:-12),ay,cx+(ccw?-14:14),ay,ca,2.6);
    }
    x.fillStyle=ink;x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='left';
    x.fillText(rc+' cm',cx+rad+6,cy+5);
   });
   drawSymB(x,cx,cy,18,P.I<0,cop);
   rWire={x:cx,y:cy,val:P.I,text:sgn(P.I,1)+' A'};
   rField={x:cx,y:cy-2*u,w:92,h:56};
   rComp={hide:true};rCoil={hide:true};
  }else{
   /* Loop or Solenoid cross-section */
   const N=P.scn===2?1:Math.min(12,Math.round(P.N/2)),span=P.scn===2?0:Math.min(aW*.56,280);
   const yTop=cy-(wide?58:40),yBot=cy+(wide?58:40);
   if(Math.abs(P.I)>.1){
    const dir=P.I>0?1:-1,aLen=Math.min(aW*.38,180);
    [-28,0,28].forEach(dy=>arrow(x,cx-dir*aLen,cy+dy,cx+dir*aLen,cy+dy,ca,2.8));
    x.font='700 18px "IBM Plex Mono",monospace';x.textAlign='center';
    x.fillStyle='#dc2626';x.fillText('N',cx+dir*(aLen+22),cy+6);
    x.fillStyle='#2563eb';x.fillText('S',cx-dir*(aLen+22),cy+6);
   }
   for(let i=0;i<N;i++){
    const px=N===1?cx:(cx-span/2+i*(span/(N-1)));
    drawSymB(x,px,yTop,11,P.I<0,cop);
    drawSymB(x,px,yBot,11,P.I>0,cop);
   }
   rCoil={x:cx,y:yTop,w:Math.max(84,span+24),h:48};
   rField={x:cx,y:cy,w:Math.max(96,span),h:48};
   rWire={x:cx,y:yBot,val:P.I,text:sgn(P.I,1)+' A'};
   rComp={hide:true};
  }

  /* Right / bottom: 1/r comparison bars (scn <= 1) OR B ∝ N·I bar (scn >= 2) */
  const rx0=wide?aW+18:18,rW=wide?(W-rx0-22):(W-36),ry0=wide?54:aH+12,rH=wide?(H-ry0-44):(H-ry0-14);
  if(P.scn<=1){
   const b1=Math.max(.1,wBwire(P.I,1)),vals=[[1,wBwire(P.I,1),'B₁'],[2,wBwire(P.I,2),'½B₁'],[3,wBwire(P.I,3),'⅓B₁']];
   const barX=rx0+58,barW=Math.max(60,rW-176),rh=Math.min(54,rH/3.2);
   x.fillStyle=C.ink;x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='left';
   x.fillText('B ∝ 1/r',rx0,ry0-10);
   vals.forEach(([rc,bv,tag],i)=>{
    const yy=ry0+i*rh,sel=Math.abs(P.r-rc)<.1,bw=Math.abs(P.I)<.1?4:Math.max(6,(bv/Math.max(200,b1))*barW);
    x.fillStyle=sel?(C.accent||'#0A6A88'):C.muted;x.font='700 14px "IBM Plex Mono",monospace';
    x.fillText(rc+' cm',rx0,yy+rh*.6);
    x.fillStyle=alpha2(sel?ca:(C.ok||'#1E8A55'),.85);
    x.fillRect(barX,yy+4,bw,Math.max(14,rh-14));
    x.fillStyle=C.ink;x.font='600 14px "IBM Plex Mono",monospace';
    x.fillText(nf(bv,0)+' µT ('+tag+')',barX+bw+8,yy+rh*.6);
   });
  }else{
   const bNow=P.scn===2?wBsol(P.I,1)/1000:wBsol(P.I,P.N)/1000,bMax=wBsol(10,24)/1000;
   x.fillStyle=C.ink;x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='left';
   x.fillText('B ∝ N × I',rx0,ry0+10);
   x.fillStyle=alpha2(C.ink,.1);x.fillRect(rx0,ry0+24,rW,26);
   x.fillStyle=ca;x.fillRect(rx0,ry0+24,clamp((bNow/bMax)*rW,4,rW),26);
   x.fillStyle=C.ink;x.font='700 14px "IBM Plex Mono",monospace';
   x.fillText(`B ≈ ${nf(bNow,2)} mT (N = ${P.scn===2?1:P.N}, |I| = ${nf(Math.abs(P.I),1)} A)`,rx0,ry0+74);
  }
  S.geo={cx,aW,mainW:W-34,mainH:H-34};
  S.rects={wire:rWire,field:rField,coil:rCoil,compass:rComp};
  x.restore();
 }
};

const GW={};
const WIR_THREE={fov:()=>44,
 build(TH,sc){
  window.__mag3dScene.wires3d=sc;
  lights(TH,sc);const g=GW;
  g.bench=new TH.Mesh(new TH.PlaneGeometry(14,10),new TH.MeshStandardMaterial({color:0xe8ecef,roughness:.88}));
  g.bench.rotation.x=-Math.PI/2;g.bench.position.y=-.6;sc.add(g.bench);
  const copM=new TH.MeshStandardMaterial({color:0xc87533,metalness:.65,roughness:.28});

  /* Scene 0: Ørsted */
  g.s0=new TH.Group();
  const postM=new TH.MeshStandardMaterial({color:0x475569,metalness:.4,roughness:.5});
  [-2.2,2.2].forEach(z=>{const p=new TH.Mesh(new TH.CylinderGeometry(.07,.09,1.15,12),postM);p.position.set(0,-.02,z);g.s0.add(p)});
  const hWire=new TH.Mesh(new TH.CylinderGeometry(.055,.055,4.6,16),copM);hWire.rotation.x=Math.PI/2;hWire.position.y=.52;tagPart(hWire,'wire');g.s0.add(hWire);
  const wHit0=new TH.Mesh(new TH.CylinderGeometry(.26,.26,4.6,10),mkHitMat(TH));wHit0.rotation.x=Math.PI/2;wHit0.position.y=.52;wHit0.userData.part='wire';g.s0.add(wHit0);
  g.s0I=new TH.ArrowHelper(new TH.Vector3(0,0,-1),new TH.Vector3(.22,.66,.8),1.4,0xe07b00,.26,.18);g.s0.add(g.s0I);
  g.s0B=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(0,.12,0),1.1,0x2563eb,.24,.16);g.s0.add(g.s0B);
  const bHit0=new TH.Mesh(new TH.BoxGeometry(1.4,.35,.48),mkHitMat(TH));bHit0.position.set(.55,-.08,0);bHit0.userData.part='field';g.s0.add(bHit0);
  const cRim=new TH.Mesh(new TH.CylinderGeometry(.82,.85,.12,32),new TH.MeshStandardMaterial({color:0xc89b3c,metalness:.6,roughness:.3}));cRim.position.y=-.52;tagPart(cRim,'compass');g.s0.add(cRim);
  const cDial=new TH.Mesh(new TH.CylinderGeometry(.75,.75,.13,32),new TH.MeshStandardMaterial({color:0xf8fafc,roughness:.5}));cDial.position.y=-.515;tagPart(cDial,'compass');g.s0.add(cDial);
  const cHit0=new TH.Mesh(new TH.CylinderGeometry(.92,.92,.28,16),mkHitMat(TH));cHit0.position.y=-.46;cHit0.userData.part='compass';g.s0.add(cHit0);
  const nLbl=label3(TH,'N','#dc2626',.28);nLbl.position.set(0,-.42,-.62);g.s0.add(nLbl);
  g.s0Need=new TH.Group();g.s0Need.position.y=-.43;
  const nH=new TH.Mesh(new TH.ConeGeometry(.10,.64,10),new TH.MeshStandardMaterial({color:0xdc2626}));nH.rotation.x=-Math.PI/2;nH.position.z=-.32;g.s0Need.add(nH);
  const sH=new TH.Mesh(new TH.ConeGeometry(.10,.64,10),new TH.MeshStandardMaterial({color:0x64748b}));sH.rotation.x=Math.PI/2;sH.position.z=.32;g.s0Need.add(sH);
  g.s0.add(g.s0Need);sc.add(g.s0);
  const s0=g.s0,s0Need=g.s0Need;
  ModelKit.mount(TH,'compass',()=>!!s0.parent,parts=>{
   [cRim,cDial,nH,sH].forEach(m=>m.visible=false);
   const body=new TH.Group();body.position.y=-.58;body.scale.set(2.3,1.7,2.3);
   [parts.case,parts.dial,parts.ticks,parts.pivot,parts.needle_n,parts.needle_s,parts.cap].forEach(o=>tagPart(o,'compass'));
   body.add(parts.case,parts.dial,parts.ticks,parts.pivot);s0.add(body);
   const nd=new TH.Group();nd.rotation.y=Math.PI/2;nd.scale.set(2.37,1.7,2.37);
   nd.add(parts.needle_n,parts.needle_s,parts.cap);s0Need.add(nd);
   s0Need.position.y=-.41;
  });

  /* Scene 1: Vertical wire + rings */
  g.s1=new TH.Group();
  const vWire=new TH.Mesh(new TH.CylinderGeometry(.07,.07,3.8,18),copM);vWire.position.y=.4;tagPart(vWire,'wire');g.s1.add(vWire);
  const wHit1=new TH.Mesh(new TH.CylinderGeometry(.28,.28,3.8,10),mkHitMat(TH));wHit1.position.y=.4;wHit1.userData.part='wire';g.s1.add(wHit1);
  const card=new TH.Mesh(new TH.BoxGeometry(5.2,.04,5.2),new TH.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.42,roughness:.2}));g.s1.add(card);
  g.s1I=new TH.ArrowHelper(new TH.Vector3(0,1,0),new TH.Vector3(-.22,.4,0),1.3,0xe07b00,.28,.2);g.s1.add(g.s1I);
  g.s1Rings=[1,2,3].map(rc=>{
   const r=.72*rc,rg=new TH.Group();
   const tor=new TH.Mesh(new TH.TorusGeometry(r,.026,10,48),new TH.MeshBasicMaterial({color:0x2563eb,transparent:true,opacity:.85}));
   tor.rotation.x=Math.PI/2;tagPart(tor,'field');rg.add(tor);
   const rHit=new TH.Mesh(new TH.TorusGeometry(r,.20,8,24),mkHitMat(TH));rHit.rotation.x=Math.PI/2;rHit.userData.part='field';rg.add(rHit);
   const cones=[0,1,2,3].map(k=>{
    const a=k*Math.PI/2,c=new TH.Mesh(new TH.ConeGeometry(.075,.20,10),new TH.MeshBasicMaterial({color:0x2563eb}));
    c.position.set(r*Math.cos(a),.03,-r*Math.sin(a));rg.add(c);return {c,a};
   });
   const bArr=new TH.ArrowHelper(new TH.Vector3(0,0,-1),new TH.Vector3(r,.08,0),.8,0x1e8a55,.18,.13);
   const lbl=label3(TH,rc+' cm','#13232b',.28);lbl.position.set(r,.34,.18);
   g.s1.add(rg,bArr,lbl);return {rc,r,rg,tor,cones,bArr,lbl};
  });
  sc.add(g.s1);

  /* Scene 2 & 3: Loop / Solenoid */
  g.s3=new TH.Group();
  g.coil=new TH.Mesh(new TH.BufferGeometry(),copM);tagPart(g.coil,'coil');g.s3.add(g.coil);
  g.coilHit=new TH.Mesh(new TH.CylinderGeometry(.82,.82,3.1,16),mkHitMat(TH));g.coilHit.rotation.z=Math.PI/2;g.coilHit.position.y=.2;g.coilHit.userData.part='coil';g.s3.add(g.coilHit);
  g.core=new TH.Mesh(new TH.CylinderGeometry(.56,.56,3.4,24),new TH.MeshStandardMaterial({color:0x64748b,metalness:.5,roughness:.4,transparent:true,opacity:.28}));
  g.core.rotation.z=Math.PI/2;tagPart(g.core,'coil');g.s3.add(g.core);
  g.solFieldHit=new TH.Mesh(new TH.BoxGeometry(1.4,.6,.8),mkHitMat(TH));g.solFieldHit.position.set(2.0,.2,0);g.solFieldHit.userData.part='field';g.s3.add(g.solFieldHit);
  g.solArrows=[-0.32,0,0.32].map(z=>{
   const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(-1.8,.2,z),3.6,0x2563eb,.30,.20);
   g.s3.add(a);return {a,z};
  });
  g.solLoops=[-1,1].map(sgnZ=>{const l=dashLine(TH,0x2563eb,64);g.s3.add(l);return {l,sgnZ}});
  g.solN=label3(TH,'N','#dc2626',.46);g.solS=label3(TH,'S','#2563eb',.46);
  g.s3.add(g.solN,g.solS);sc.add(g.s3);
 },
 update(TH,S,P,C){
  const g=GW,dark=C.dark,ink=dark?'#edf4f7':'#13232b',bg=dark?'rgba(15,24,34,.85)':'rgba(255,255,255,.9)';
  g.bench.material.color.set(dark?'#162028':'#eaeef2');
  g.s0.visible=P.scn===0;g.s1.visible=P.scn===1;g.s3.visible=P.scn>=2;
  const hasI=Math.abs(P.I)>.08;
  if(P.scn===0){
   g.s0Need.rotation.y=-S.ang;
   if(hasI){
    setArrow(TH,g.s0I,.22,.66,P.I>0?1.1:-1.1,0,0,1.6,P.I>0?-1:1);
    setArrow(TH,g.s0B,0,-.12,0,P.I>0?1:-1,0,Math.min(1.4,.35+Math.abs(P.I)*.1),0);
   }else{g.s0I.visible=g.s0B.visible=false}
  }else if(P.scn===1){
   if(hasI)setArrow(TH,g.s1I,-.22,P.I>0?.2:1.7,0,0,P.I>0?1:-1,1.35,0);else g.s1I.visible=false;
   g.s1Rings.forEach(o=>{
    const sel=Math.abs(P.r-o.rc)<.1;
    o.tor.material.opacity=hasI?(sel?.95:.55):.15;
    o.tor.material.color.setHex(sel?0x0a6a88:0x2563eb);
    o.cones.forEach(({c,a})=>{
     c.visible=hasI;if(!hasI)return;
     c.material.color.setHex(sel?0x0a6a88:0x2563eb);
     const tang=new TH.Vector3(-Math.sin(a),0,-Math.cos(a)).multiplyScalar(P.I>0?1:-1);
     c.quaternion.setFromUnitVectors(new TH.Vector3(0,1,0),tang);
    });
    const bLen=hasI?Math.min(1.35,(.28+Math.abs(P.I)*.11)/o.rc):0;
    setArrow(TH,o.bArr,o.r,.07,0,0,0,bLen,P.I>0?-1:1);
    relabel(o.lbl,o.rc+' cm: '+nf(wBwire(P.I,o.rc),0)+' µT',ink,bg);
   });
  }else{
   const turns=P.scn===2?1:P.N,span=P.scn===2?.12:3.0,key=turns+':'+P.scn;
   if(g.coilKey!==key){
    g.coilKey=key;
    const pts=[],steps=Math.max(48,turns*20),rad=.64;
    for(let i=0;i<=steps;i++){const u=i/steps,th=u*turns*TAU,x=(u-.5)*span;pts.push(new TH.Vector3(x,.2+rad*Math.cos(th),rad*Math.sin(th)))}
    g.coil.geometry.dispose();
    g.coil.geometry=new TH.TubeGeometry(new TH.CatmullRomCurve3(pts),steps,P.scn===2?.055:.038,10,false);
   }
   g.core.visible=P.scn===3;g.core.position.y=.2;
   const dir=P.I>=0?1:-1,str=hasI?Math.min(1,.22+(turns*Math.abs(P.I))/180):0;
   g.solArrows.forEach(({a,z})=>{
    if(!hasI){a.visible=false;return}
    const L=1.6+str*2.0;setArrow(TH,a,-dir*L/2,.2,z,dir,0,L,0);
   });
   g.solLoops.forEach(({l,sgnZ})=>{
    l.visible=hasI;if(!hasI)return;
    const rx=P.scn===2?1.2:2.2,loopPts=[];
    for(let i=0;i<=60;i++){const a=i/60*TAU;loopPts.push([rx*Math.cos(a),.2,sgnZ*(.95+.62*Math.sin(a))])}
    setLine(l,loopPts);
   });
   g.solN.visible=g.solS.visible=hasI;
   if(hasI){
    const xPole=P.scn===2?1.35:2.35;
    relabel(g.solN,'N','#dc2626',bg);g.solN.position.set(dir*xPole,.65,0);
    relabel(g.solS,'S','#2563eb',bg);g.solS.position.set(-dir*xPole,.65,0);
   }
  }
 },
 observer(S,P){
  if(P.scn===0)return {pos:[2.3,1.9,3.1],look:[0,-.1,0]};
  if(P.scn===1)return {pos:[0,3.9,4.2],look:[0,.2,0]};
  return {pos:[0,2.1,5.2],look:[0,.2,0]};
 },
 zoom(S,P){
  if(P.scn===0)return {pos:[1.2,.95,1.9],look:[0,-.25,0]};
  if(P.scn===1)return {pos:[0,2.5,2.4],look:[.5,.1,0]};
  return {pos:[0,1.3,3.2],look:[0,.2,0]};
 },
 ride(S,P){
  if(P.scn===1)return {pos:[0,5.4,.05],look:[0,0,0]};
  return {pos:[0,4.5,.2],look:[0,0,0]};
 }
};

const WIR_PARAMS=[
 {id:'scn',hero:true,label:{en:'Apparatus',ar:'التجربة'},min:0,max:3,step:1,value:0,fmt:(v,L)=>[['Ørsted: compass under wire','أورستد: بوصلة تحت سلك'],['Straight wire & 1/r','سلك مستقيم و 1/r'],['Single current loop','حلقة تيار مفردة'],['Solenoid (electromagnet)','ملف لولبي (مغناطيس كهربائي)']][v][L==='ar'?1:0]},
 {id:'I',label:{en:'Current I',ar:'التيار '+LRI('I')},min:-10,max:10,step:.5,value:6,fmt:v=>sgn(+v,1)+' A'},
 {id:'r',label:{en:'Distance r (straight wire)',ar:'المسافة '+LRI('r')+' (السلك المستقيم)'},min:1,max:3,step:1,value:1,fmt:v=>v+' cm'},
 {id:'N',label:{en:'Turns N (solenoid)',ar:'عدد اللفات '+LRI('N')+' (الملف)'},min:4,max:24,step:2,value:12,fmt:(v,L)=>v+(L==='ar'?' لفة':' turns')}
];
const WIR_BEATS=[
 {label:{en:'Ørsted’s experiment',ar:'تجربة أورستد'},cam:'observer',reset:true,set:{scn:0,I:6,r:1,N:12},play:true,focus:'rhr',
  caption:{en:'In 1820 Hans Christian Ørsted noticed that a compass under a wire swings when current flows! Set Current I to 0 A or −6 A: no current means no wire field, and reversing I swings the needle the other way.',ar:'لاحظ أورستد عام '+LRI('1820')+' أن إبرة البوصلة تحت السلك تنحرف عند مرور التيار! اجعل التيار '+LRI('0 A')+' أو '+LRI('−6 A')+': عند انقطاع التيار يختفي مجال السلك، وعند عكس التيار تنحرف الإبرة للجهة المعاكسة.'}},
 {label:{en:'Circular field & 1st right-hand rule',ar:'المجال الدائري وقاعدة اليد اليمنى الأولى'},cam:'observer',reset:false,set:{scn:1,I:6,r:1,N:12},play:true,focus:'rhr',
  caption:{en:'Magnetic field lines form closed circles around a straight wire. First right-hand rule: point your right thumb along conventional current I (upward); your fingers curl in the direction of B (counter-clockwise from above).',ar:'تشكّل خطوط المجال دوائر مغلقة حول السلك المستقيم. قاعدة اليد اليمنى الأولى: وجّه إبهامك الأيمن مع التيار الاصطلاحي '+LRI('I')+' (للأعلى)، فتلتف أصابعك في اتجاه '+LRI('B')+' (عكس عقارب الساعة من الأعلى).'}},
 {label:{en:'1, 2 and 3 cm: field falls as 1/r',ar:'عند '+LRI('1')+' و '+LRI('2')+' و '+LRI('3 cm')+': التناقص بنسبة '+LRI('1/r')},cam:'ride',reset:false,set:{scn:1,I:6,r:2,N:12},play:true,focus:'r123',
  caption:{en:'Compare the field at 1 cm, 2 cm and 3 cm from the wire (lab current 6.0 A): B drops from 120 µT to 60 µT (½) and 40 µT (⅓). Magnetic field strength around a straight wire falls off as 1/r.',ar:'قارن المجال عند '+LRI('1 cm')+' و '+LRI('2 cm')+' و '+LRI('3 cm')+' من السلك (تيار المختبر '+LRI('6.0 A')+'): ينخفض '+LRI('B')+' من '+LRI('120 µT')+' إلى '+LRI('60 µT')+' (النصف) ثم '+LRI('40 µT')+' (الثلث). يتناقص المجال بنسبة '+LRI('1/r')+'.'}},
 {label:{en:'A single wire loop',ar:'حلقة سلك مفردة'},cam:'observer',reset:false,set:{scn:2,I:6,r:1,N:12},play:true,focus:'sol',
  caption:{en:'Bend the wire into a loop. All parts of the loop push magnetic field lines the same way through the middle, making one face a North pole and the other a South pole.',ar:'اثنِ السلك على شكل حلقة. تدفع جميع أجزاء الحلقة خطوط المجال في الاتجاه نفسه عبر المركز، فيصبح أحد الوجهين قطبًا شماليًا ('+LRI('N')+') والآخر جنوبيًا ('+LRI('S')+').'}},
 {label:{en:'Solenoid & 2nd right-hand rule',ar:'الملف اللولبي وقاعدة اليد اليمنى الثانية'},cam:'observer',reset:false,set:{scn:3,I:8,r:1,N:16},play:true,focus:'sol',
  caption:{en:'Stack many loops into a solenoid (electromagnet). More turns N or more current I makes the field stronger. Second right-hand rule: curl your right fingers with I around the coils; your thumb points to the N pole.',ar:'رتّب عدة حلقات في ملف لولبي (مغناطيس كهربائي). زيادة اللفات '+LRI('N')+' أو التيار '+LRI('I')+' تقوّي المجال. قاعدة اليد اليمنى الثانية: لفّ أصابع يدك اليمنى مع التيار '+LRI('I')+' فيشير إبهامك إلى القطب الشمالي '+LRI('N')+'.'}}
];

/* =========================================================
   TOPIC 3: FORCE ON A WIRE (force3d & force 2D)
   Ex. 1: 5.0 A, 0.10 m, 0.20 N → B = 0.40 T; Practice: 8.0 A, 0.50 m, 0.40 T → F = 1.6 N
   ========================================================= */
function fWire(P){
 const into=P.bdir===0,bz=into?-1:1;
 const Fy=-P.I*P.L*P.B*bz;
 return {F:Math.abs(Fy),Fy,into};
}
function forceCardData(kit,id,L){
 const A=ar(L),P=kit.P,K=fWire(P);
 if(id==='wire'){
  return {
   title:A?'التيار في السلك (I)':'Current in the wire (I)',
   desc:A?'القوة المغناطيسية تتناسب طرديًا مع التيار I، وعكس التيار يعكس اتجاه القوة.':'Magnetic force grows directly with current I, and reversing I flips force direction F.',
   rows:[
    {val:isoAr(L,`I = ${sgn(P.I,1)} A`),minus:()=>syncKnob(kit,'I',clamp(+(P.I-1).toFixed(1),-10,10)),plus:()=>syncKnob(kit,'I',clamp(+(P.I+1).toFixed(1),-10,10))},
    {val:A?'الاتجاه':'Flip',choices:[{label:A?'اعكس التيار':'Reverse I',onClick:()=>syncKnob(kit,'I',-P.I||5)}]}
   ]
  };
 }
 if(id==='len'){
  return {
   title:A?'طول السلك داخل المجال (L)':'Wire length in field (L)',
   desc:A?'فقط الجزء L من السلك الموجود داخل المجال المغناطيسي يتأثر بالقوة F = ILB.':'Only the length L sitting inside the magnetic field experiences the magnetic force F = ILB.',
   rows:[{val:isoAr(L,`L = ${nf(P.L,2)} m`),minus:()=>syncKnob(kit,'L',clamp(+(P.L-.05).toFixed(2),.05,.80)),plus:()=>syncKnob(kit,'L',clamp(+(P.L+.05).toFixed(2),.05,.80))}]
  };
 }
 if(id==='field'){
  return {
   title:A?'المجال المغناطيسي (B)':'Magnetic field (B)',
   desc:A?'⊗ تعني داخل الصفحة و ⊙ تعني خارج الصفحة. عكس اتجاه B يعكس اتجاه القوة F.':'⊗ means into the page and ⊙ means out of the page. Flipping B reverses force F.',
   rows:[
    {val:isoAr(L,`B = ${nf(P.B,2)} T`),minus:()=>syncKnob(kit,'B',clamp(+(P.B-.10).toFixed(2),.05,1.20)),plus:()=>syncKnob(kit,'B',clamp(+(P.B+.10).toFixed(2),.05,1.20))},
    {val:A?'الاتجاه':'Direction',choices:[
     {label:A?'⊗ للداخل':'⊗ Into',active:P.bdir===0,onClick:()=>syncKnob(kit,'bdir',0)},
     {label:A?'⊙ للخارج':'⊙ Out',active:P.bdir===1,onClick:()=>syncKnob(kit,'bdir',1)}
    ]}
   ]
  };
 }
 if(id==='force'){
  const dirTxt=K.F<1e-4?'0 N':K.Fy>0?(A?'للأعلى ↑':'UP ↑'):(A?'للأسفل ↓':'DOWN ↓');
  return {
   title:A?'القوة المغناطيسية (F = ILB)':'Magnetic force (F = ILB)',
   desc:A?'قاعدة اليد اليمنى الثالثة: الأصابع = B، الإبهام = I، وباطن الكف يدفع السلك باتجاه القوة F.':'Third right-hand rule: fingers along B, thumb along I, palm pushes in direction of force F.',
   rows:[{val:A?'أمثلة الكتاب':'Book presets',choices:[
    {label:A?'المثال 1 (0.20 N)':'Ex. 1 (0.20 N)',onClick:()=>{syncKnob(kit,'I',5.0);syncKnob(kit,'L',.10);syncKnob(kit,'B',.40);syncKnob(kit,'bdir',0)}},
    {label:A?'تدريب (1.6 N)':'Practice (1.6 N)',onClick:()=>{syncKnob(kit,'I',8.0);syncKnob(kit,'L',.50);syncKnob(kit,'B',.40);syncKnob(kit,'bdir',0)}}
   ]}],
   readonly:isoAr(L,`F = ILB = ${nf(K.F,2)} N `)+dirTxt
  };
 }
 return null;
}

const FOR_MOD={
 init(){return {t:0,y:0,vy:0,rects:{},lastL:'en'}},
 onParam(){},
 step(dt,P,S){
  S.t+=dt;
  const K=fWire(P),target=clamp(K.Fy*.22,-.55,.55);
  const acc=(target-S.y)*36-S.vy*7;
  S.vy+=acc*Math.min(.04,dt);S.y+=S.vy*Math.min(.04,dt);
 },
 readout(S,P,L){
  S.lastL=L;syncChromeLang(L);
  const A=ar(L),K=fWire(P);
  const dirStr=K.F<1e-4?(A?'0 N':'0 N'):K.Fy>0?(A?'للأعلى ↑':'UP ↑'):(A?'للأسفل ↓':'DOWN ↓');
  return [
   [A?'القوة المغناطيسية '+LRI('F = ILB'):'Magnetic force F = ILB',isoAr(L,nf(K.F,2)+' N')+' '+dirStr],
   [A?'المجال المغناطيسي '+LRI('B'):'Magnetic field B',isoAr(L,nf(P.B,2)+' T '+(K.into?'(⊗)':'(⊙)'))],
   [A?'التيار '+LRI('I')+' والطول '+LRI('L'):'Current I & length L',isoAr(L,nf(Math.abs(P.I),1)+' A '+(P.I>=0?'→':'←')+' · '+nf(P.L,2)+' m')]
  ];
 },
 badge(S,P,L){
  const K=fWire(P);
  if(K.F<1e-4)return tr(L,'I = 0 A → magnetic force F = 0 N',LRI('I = 0 A')+' ← القوة '+LRI('F = 0 N'));
  const dEn=K.Fy>0?'UP ↑':'DOWN ↓',dAr=K.Fy>0?'للأعلى ↑':'للأسفل ↓';
  return tr(L,`F = ILB = ${nf(K.F,2)} N (${dEn}) · ${K.into?'⊗ into':'⊙ out'}`,LRI(`F = ILB = ${nf(K.F,2)} N`)+' ('+dAr+') · '+(K.into?'⊗ للداخل':'⊙ للخارج'));
 },
 draw2d(x,V,C,S,P){
  const W=V.w,H=V.h,wide=W>=620,cx=W/2,cy=H*.52;
  const K=fWire(P),ca=C.a||'#2F6FD0',br=C.brass||'#B8913A',hot=C.hot||'#D9534F';
  x.save();x.direction='ltr';
  /* Magnetic field zone scaled generously to fill board */
  const minFW=wide?180:110,maxFW=W-(wide?120:52);
  const fw=minFW+((P.L-.05)/.75)*(maxFW-minFW);
  const fh=Math.min(wide?260:170,H*.56);
  x.fillStyle=alpha2(ca,.10);x.strokeStyle=alpha2(ca,.55);x.lineWidth=2.2;x.setLineDash([7,5]);
  x.strokeRect(cx-fw/2,cy-fh/2,fw,fh);x.fillRect(cx-fw/2,cy-fh/2,fw,fh);x.setLineDash([]);
  const cols=Math.max(3,Math.round(fw/64)),rows=3;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
   const sx=cx-fw/2+fw*(c+.5)/cols,sy=cy-fh/2+fh*(r+.5)/rows;
   drawSymB(x,sx,sy,wide?12:10,K.into,alpha2(ca,.78));
  }
  x.fillStyle=ca;x.font='700 15px "IBM Plex Mono",monospace';x.textAlign='center';
  x.fillText(`L = ${nf(P.L,2)} m · B = ${nf(P.B,2)} T ${K.into?'(⊗)':'(⊙)'}`,cx,cy-fh/2-34);

  /* Hanging copper wire + active segment highlight */
  const wy=cy-S.y*(wide?62:38);
  x.strokeStyle=C.muted;x.lineWidth=2.2;
  x.beginPath();x.moveTo(cx-fw/2,cy-fh/2-22);x.lineTo(cx-fw/2,wy);x.moveTo(cx+fw/2,cy-fh/2-22);x.lineTo(cx+fw/2,wy);x.stroke();
  x.strokeStyle='#c87533';x.lineWidth=10;x.beginPath();x.moveTo(22,wy);x.lineTo(W-22,wy);x.stroke();
  x.strokeStyle='#f59e0b';x.lineWidth=12;x.beginPath();x.moveTo(cx-fw/2,wy);x.lineTo(cx+fw/2,wy);x.stroke();
  if(Math.abs(P.I)>.05){
   const d=P.I>0?1:-1,iy=K.Fy>=0?wy+22:wy-22,ity=K.Fy>=0?wy+42:wy-34;
   arrow(x,cx-d*66,iy,cx+d*66,iy,br,3.4);
   x.fillStyle=br;x.font='700 15px "IBM Plex Mono",monospace';
   x.fillText('I = '+nf(Math.abs(P.I),1)+' A',cx,ity);
  }
  const fl=K.F>1e-3?clamp(48+K.F*36,48,wide?110:68)*Math.sign(K.Fy):0;
  if(K.F>1e-3){
   arrow(x,cx,wy,cx,wy-fl,hot,4.2);
   x.fillStyle=hot;x.font='700 15px "IBM Plex Mono",monospace';x.textAlign='left';
   x.fillText('F = '+nf(K.F,2)+' N',cx+16,wy-fl*.62);
  }
  S.geo={cx,minFW,maxFW,mainW:W-44,mainH:fh+74};
  S.rects={
   wire:{x:Math.max(44,cx-fw/2-38),y:wy,w:72,h:52},
   len:{x:cx+fw/2,y:cy+fh/2,val:P.L,text:nf(P.L,2)+' m'},
   field:{x:cx-fw*.28,y:cy+fh*.28,w:78,h:58},
   force:{x:cx,y:wy-fl*.55,w:78,h:Math.max(54,Math.abs(fl)+16),hide:K.F<=1e-3}
  };
  x.restore();
 }
};

const GFO={};
const FOR_THREE={fov:()=>43,
 build(TH,sc){
  window.__mag3dScene.force3d=sc;
  lights(TH,sc);const g=GFO;
  g.floor=new TH.Mesh(new TH.PlaneGeometry(14,10),new TH.MeshStandardMaterial({color:0xe8ecef,roughness:.88}));
  g.floor.rotation.x=-Math.PI/2;g.floor.position.y=-1.55;sc.add(g.floor);
  const mkPole=(col)=>new TH.Mesh(new TH.BoxGeometry(1,.95,.22),new TH.MeshStandardMaterial({color:col,transparent:true,opacity:.32,roughness:.35}));
  g.pFront=mkPole(0xdc2626);g.pFront.position.z=1.05;tagPart(g.pFront,'field');
  g.pBack=mkPole(0x2563eb);g.pBack.position.z=-1.05;tagPart(g.pBack,'field');
  sc.add(g.pFront,g.pBack);
  g.lFront=label3(TH,'N','#dc2626',.32);g.lBack=label3(TH,'S','#2563eb',.32);
  sc.add(g.lFront,g.lBack);
  g.bArrs=[];
  [-1,0,1].forEach(ix=>[-.28,.28].forEach(iy=>{
   const a=new TH.ArrowHelper(new TH.Vector3(0,0,-1),new TH.Vector3(ix*.5,iy,.8),1.6,0x2563eb,.20,.14);
   sc.add(a);g.bArrs.push({a,ix,iy});
  }));
  const frameM=new TH.MeshStandardMaterial({color:0x475569,metalness:.5,roughness:.4});
  const topBar=new TH.Mesh(new TH.CylinderGeometry(.045,.045,5.4,12),frameM);topBar.rotation.z=Math.PI/2;topBar.position.y=1.35;sc.add(topBar);
  [-2.6,2.6].forEach(x=>{const p=new TH.Mesh(new TH.CylinderGeometry(.06,.07,2.9,12),frameM);p.position.set(x,-.1,0);sc.add(p)});
  g.wire=new TH.Mesh(new TH.CylinderGeometry(.065,.065,4.8,18),new TH.MeshStandardMaterial({color:0xc87533,metalness:.7,roughness:.25}));
  g.wire.rotation.z=Math.PI/2;tagPart(g.wire,'wire');sc.add(g.wire);
  g.wireHitL=new TH.Mesh(new TH.CylinderGeometry(.26,.26,1.3,10),mkHitMat(TH));g.wireHitL.rotation.z=Math.PI/2;g.wireHitL.userData.part='wire';sc.add(g.wireHitL);
  g.activeL=new TH.Mesh(new TH.CylinderGeometry(.082,.082,1,18),new TH.MeshStandardMaterial({color:0xf59e0b,metalness:.4,roughness:.3}));
  g.activeL.rotation.z=Math.PI/2;tagPart(g.activeL,'len');sc.add(g.activeL);
  g.lenHit=new TH.Mesh(new TH.CylinderGeometry(.26,.26,1,10),mkHitMat(TH));g.lenHit.rotation.z=Math.PI/2;g.lenHit.userData.part='len';sc.add(g.lenHit);
  g.leads=[-1.9,1.9].map(x=>{const l=dashLine(TH,0x94a3b8,2);sc.add(l);return {l,x}});
  g.aI=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1.2,0xe07b00,.26,.18);
  g.aF=new TH.ArrowHelper(new TH.Vector3(0,1,0),new TH.Vector3(),1.2,0xd9534f,.30,.22);
  g.fHit=new TH.Mesh(new TH.CylinderGeometry(.28,.28,1.1,10),mkHitMat(TH));g.fHit.userData.part='force';sc.add(g.fHit);
  g.lblF=label3(TH,'F = 0.20 N','#d9534f',.36);g.lblL=label3(TH,'L = 0.10 m','#b45309',.30);
  sc.add(g.aI,g.aF,g.lblF,g.lblL);
 },
 update(TH,S,P,C,hi){
  const g=GFO,K=fWire(P),dark=C.dark,bg=dark?'rgba(15,24,34,.86)':'rgba(255,255,255,.90)';
  g.floor.material.color.set(dark?'#162028':'#eaeef2');
  const wField=Math.max(.75,1.0+P.L*3.6);
  g.pFront.scale.x=g.pBack.scale.x=wField;
  g.pFront.material.color.setHex(K.into?0xdc2626:0x2563eb);
  g.pBack.material.color.setHex(K.into?0x2563eb:0xdc2626);
  const arF=S.lastL==='ar';
  relabel(g.lFront,K.into?(arF?'N (⊗ للداخل)':'N (⊗ into)'):(arF?'S (⊙ للخارج)':'S (⊙ out)'),K.into?'#dc2626':'#2563eb',bg);g.lFront.position.set(-wField/2-.42,.38,1.05);
  relabel(g.lBack,K.into?'S':'N',K.into?'#2563eb':'#dc2626',bg);g.lBack.position.set(-wField/2-.32,.38,-1.05);
  g.bArrs.forEach(({a,ix,iy})=>{
   const px=ix*wField*.33;setArrow(TH,a,px,iy,K.into?.78:-.78,0,0,1.56,K.into?-1:1);
  });
  const wy=S.y;
  g.wire.position.y=wy;
  g.wireHitL.position.set(-1.75,wy,0);
  g.activeL.position.y=wy;g.activeL.scale.y=wField;
  g.lenHit.position.set(0,wy,0);g.lenHit.scale.set(1,wField,1);
  g.activeL.material.emissive.setHex(hi==='filb'?0x332200:0);
  g.leads.forEach(({l,x})=>setLine(l,[[x,1.35,0],[x,wy,0]]));
  if(Math.abs(P.I)>.05){const d=P.I>0?1:-1;setArrow(TH,g.aI,-d*.7,wy+.18,.18,d,0,1.4,0)}else g.aI.visible=false;
  if(K.F>1e-3){
   const fl=Math.min(1.5,.45+K.F*.45),fd=K.Fy>0?1:-1;
   setArrow(TH,g.aF,0,wy,0,0,fd,fl,0);
   g.fHit.position.set(0,wy+fd*fl*.55,0);g.fHit.scale.set(1,Math.max(.6,fl),1);g.fHit.userData.part='force';
   relabel(g.lblF,'F = '+nf(K.F,2)+' N',dark?'#ff8a80':'#c0392b',bg);
   g.lblF.position.set(.85,wy+fd*(fl*.65+.15),.2);g.lblF.visible=true;
  }else{g.aF.visible=g.lblF.visible=false;g.fHit.userData.part=null}
  relabel(g.lblL,'L = '+nf(P.L,2)+' m',dark?'#fbbf24':'#b45309',bg);
  g.lblL.position.set(0,wy-.34,.35);
 },
 observer(){return {pos:[.25,1.2,5.6],look:[0,0,0]}},
 zoom(){return {pos:[1.5,.75,3.5],look:[0,0,0]}},
 ride(){return {pos:[3.6,1.0,.4],look:[0,0,0]}}
};

const FOR_PARAMS=[
 {id:'I',hero:true,label:{en:'Current I (+ right, − left)',ar:'التيار '+LRI('I')+' (+ يمين، − يسار)'},min:-10,max:10,step:.5,value:5.0,fmt:v=>sgn(+v,1)+' A'},
 {id:'L',label:{en:'Wire length in field L',ar:'طول السلك في المجال '+LRI('L')},min:.05,max:.80,step:.05,value:.10,fmt:v=>(+v).toFixed(2)+' m'},
 {id:'B',label:{en:'Magnetic field B',ar:'المجال المغناطيسي '+LRI('B')},min:.05,max:1.20,step:.05,value:.40,fmt:v=>(+v).toFixed(2)+' T'},
 {id:'bdir',label:{en:'Field B direction',ar:'اتجاه المجال '+LRI('B')},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'⊙ نقاط (خارج الصفحة)':'⊙ Dots (out of page)'):(L==='ar'?'⊗ إشارات × (داخل الصفحة)':'⊗ Crosses (into page)')}
];
const FOR_BEATS=[
 {label:{en:'Example 1: find B = F ÷ (IL)',ar:'المثال 1: حساب '+LRI('B = F ÷ (IL)')},cam:'observer',reset:true,set:{I:5.0,L:.10,B:.40,bdir:0},play:true,focus:'filb',
  caption:{en:'Book Example 1: a wire carrying I = 5.0 A has L = 0.10 m inside a perpendicular magnetic field and feels a force F = 0.20 N. Rearranging F = ILB gives B = F ÷ (IL) = 0.20 ÷ (5.0 × 0.10) = 0.40 T.',ar:'المثال 1 في الكتاب: سلك يحمل تيارًا '+LRI('I = 5.0 A')+' وطوله داخل المجال العمودي '+LRI('L = 0.10 m')+' يتأثر بقوة '+LRI('F = 0.20 N')+'. من '+LRI('F = ILB')+' نجد '+LRI('B = F ÷ (IL) = 0.20 ÷ (5.0 × 0.10) = 0.40 T')+'.'}},
 {label:{en:'Book practice: find F = ILB',ar:'مسألة تدريبية: حساب '+LRI('F = ILB')},cam:'observer',reset:false,set:{I:8.0,L:.50,B:.40,bdir:0},play:true,focus:'filb',
  caption:{en:'Book practice: a 0.50 m wire carries 8.0 A in a 0.40 T field (⊗ into the page). Force F = ILB = 8.0 × 0.50 × 0.40 = 1.6 N! By the third right-hand rule (thumb right, fingers into page), the palm pushes upward.',ar:'مسألة الكتاب: سلك طوله '+LRI('0.50 m')+' يحمل تيارًا '+LRI('8.0 A')+' في مجال '+LRI('0.40 T')+' (⊗ داخل الصفحة). القوة '+LRI('F = ILB = 8.0 × 0.50 × 0.40 = 1.6 N')+'! وبقاعدة اليد اليمنى الثالثة يتجه الدفع للأعلى.'}},
 {label:{en:'Dots (⊙) vs crosses (⊗)',ar:'النقاط (⊙) والإشارات (⊗)'},cam:'observer',reset:false,set:{I:8.0,L:.50,B:.40,bdir:1},play:true,focus:'rhr3',
  caption:{en:'Crosses (⊗) mean B goes into the page like arrow feathers; dots (⊙) mean B comes out toward you like an arrow tip. Flipping B to dots (⊙) makes your right fingers point out of the page, so your palm now pushes the wire downward!',ar:'الإشارات (⊗) تعني أن '+LRI('B')+' يتجه داخل الصفحة، والنقاط (⊙) تعني أنه يخرج نحوك. عند قلب المجال إلى نقاط (⊙) تتجه أصابعك خارج الصفحة فيدفع باطن الكف السلك للأسفل!'}},
 {label:{en:'Reverse the current',ar:'اعكس اتجاه التيار'},cam:'observer',reset:false,set:{I:-8.0,L:.50,B:.40,bdir:1},play:true,focus:'rhr3',
  caption:{en:'Reverse the current to −8.0 A (left) while keeping B out of the page (⊙). Your thumb flips left, so the magnetic force flips back upward! Reversing either I or B reverses F.',ar:'اعكس التيار إلى '+LRI('−8.0 A')+' (يسارًا) مع بقاء '+LRI('B')+' خارج الصفحة (⊙). ينعكس الإبهام يسارًا فتعود القوة المغناطيسية للأعلى! عكس '+LRI('I')+' أو '+LRI('B')+' يعكس اتجاه '+LRI('F')+'.'}}
];

/* =========================================================
   TOPIC 4: MOTOR (motor3d & motor 2D)
   Armature coil between N & S poles + split-ring commutator
   ========================================================= */
function mAt(angDeg,P){
 const th=((angDeg%360)+360)%360,rad=th*Math.PI/180;
 const c=Math.cos(rad),s=Math.sin(rad);
 const inGap=Math.abs(c)<.09;
 const polA=inGap?0:(c>0?1:-1);
 const Lside=.16,Wcoil=.12,Fside=inGap?0:P.I*Lside*P.B;
 const tau=Fside*Wcoil*Math.abs(c);
 return {th,rad,c,s,inGap,polA,Fside,tau,swapped:c<0};
}
function motorCardData(kit,id,L){
 const A=ar(L),P=kit.P,S=kit.state,q=mAt(S.ang,P);
 const setAng=deg=>{kit.play(false);S.ang=deg;S.manual=true;syncKnob(kit,'ang',deg)};
 if(id==='poles'){
  return {
   title:A?'قطبا المغناطيس (N و S)':'Magnet poles (N & S)',
   desc:A?'يولّدان مجالًا مغناطيسيًا منتظمًا B من N إلى S؛ مجال أقوى يعني قوة وعزم دوران أكبر.':'Permanent poles create a steady field B from N to S. Stronger B gives stronger turning torque.',
   rows:[{val:isoAr(L,`B = ${nf(P.B,2)} T`),minus:()=>syncKnob(kit,'B',clamp(+(P.B-.10).toFixed(2),.20,1.00)),plus:()=>syncKnob(kit,'B',clamp(+(P.B+.10).toFixed(2),.20,1.00))}]
  };
 }
 if(id==='coil'){
  return {
   title:A?'ملف المحرك (الضلعان A و B)':'Armature coil (sides A & B)',
   desc:A?'يمر التيار في اتجاهين متعاكسين في A و B، فيُدفع أحدهما للأعلى والآخر للأسفل ليدور الملف.':'Current flows opposite ways along sides A and B, pushing one side UP and the other DOWN to spin the shaft.',
   rows:[{val:isoAr(L,`I = ${nf(P.I,1)} A`),minus:()=>syncKnob(kit,'I',clamp(+(P.I-1).toFixed(1),1,10)),plus:()=>syncKnob(kit,'I',clamp(+(P.I+1).toFixed(1),1,10))}]
  };
 }
 if(id==='comm'){
  return {
   title:A?'العاكس المشقوق (نصفا الحلقة)':'Split-ring commutator',
   desc:A?'يتبادل نصفا الحلقة ملامسة الفرشتين عند 90° و 270°، فيعكسان التيار في الملف ليستمر الدوران في اتجاه واحد.':'Two copper half-rings swap carbon brushes at 90° and 270°, reversing coil current so torque always turns clockwise.',
   rows:[{val:isoAr(L,`θ = ${nf(q.th,0)}°`),choices:[
    {label:'0°',active:Math.abs(q.th)<10,onClick:()=>setAng(0)},
    {label:A?'90° فجوة':'90° gap',active:Math.abs(q.th-90)<10,onClick:()=>setAng(90)},
    {label:A?'125° معكوس':'125° flip',active:Math.abs(q.th-125)<10,onClick:()=>setAng(125)}
   ]}]
  };
 }
 if(id==='force'){
  return {
   title:A?'قوتا الدوران (F)':'Turning forces (F)',
   desc:A?'بفضل العاكس المشقوق يبقى الضلع الأيسر مدفوعًا للأعلى ↑ والأيمن للأسفل ↓ فيدور المحرك مع الساعة دائمًا.':'Thanks to the commutator, whichever side is on the left is pushed UP ↑ and the right side DOWN ↓.',
   readonly:isoAr(L,`F = ${nf(q.Fside,2)} N · τ = ${nf(q.tau,3)} N·m`)
  };
 }
 return null;
}

const MOT_MOD={
 init(P){return {t:0,ang:P.ang||0,manual:false,rects:{},lastL:'en'}},
 onParam(id,v,S){if(id==='ang'){S.ang=v;S.manual=true}},
 sync(S,P,set){
  if(S.manual){S.manual=false;return}
  const deg=Math.round(S.ang)%360;
  if(Math.abs(P.ang-deg)>=2)set('ang',deg);
 },
 step(dt,P,S){
  S.t+=dt;
  const wDeg=110*P.slow*(0.55+0.45*(P.I*P.B)/2.0);
  S.ang=(S.ang+wDeg*dt)%360;
 },
 readout(S,P,L){
  S.lastL=L;syncChromeLang(L);
  const A=ar(L),q=mAt(S.ang,P);
  const st=q.inGap?(A?'فجوة العاكس (0 A)':'Gap (coasts)'):q.swapped?(A?'تيار معكوس (نصف 2)':'Reversed (2nd half)'):(A?'نصف الدورة 1':'1st half-turn');
  return [
   [A?'زاوية الملف '+LRI('θ'):'Coil angle θ',isoAr(L,nf(q.th,0)+'°')+' · '+st],
   [A?'قوة كل ضلع '+LRI('F'):'Force per side F',isoAr(L,nf(q.Fside,2)+' N')],
   [A?'عزم الدوران '+LRI('τ'):'Turning torque τ',isoAr(L,nf(q.tau,3)+' N·m')]
  ];
 },
 badge(S,P,L){
  const q=mAt(S.ang,P);
  if(q.inGap)return tr(L,`θ = ${nf(q.th,0)}° · Commutator gap: coasts past 90°`,LRI(`θ = ${nf(q.th,0)}°`)+' · فجوة العاكس: يكمل بالقصور الذاتي');
  if(q.swapped)return tr(L,`θ = ${nf(q.th,0)}° · Current reversed! Still spins CW`,LRI(`θ = ${nf(q.th,0)}°`)+' · انعكس التيار! يستمر الدوران');
  return tr(L,`θ = ${nf(q.th,0)}° · Left UP ↑, right DOWN ↓ → spins CW`,LRI(`θ = ${nf(q.th,0)}°`)+' · الأيسر ↑ والأيمن ↓ ← دوران مع الساعة');
 },
 draw2d(x,V,C,S,P){
  const W=V.w,H=V.h,wide=W>=620,q=mAt(S.ang,P);
  const ca=C.a||'#2F6FD0',hot=C.hot||'#D9534F';
  x.save();x.direction='ltr';
  /* Left: big end-on motor coil between N and S poles */
  const mW=wide?W*.54:W,mH=wide?H:H*.54,cx=mW*.50,cy=mH*.50;
  const arm=Math.min(wide?105:62,mW*.22,mH*.30),pw=wide?58:42,ph=wide?176:116;
  x.fillStyle='#dc2626';x.fillRect(cx-arm-pw-28,cy-ph/2,pw,ph);
  x.fillStyle='#2563eb';x.fillRect(cx+arm+28,cy-ph/2,pw,ph);
  x.fillStyle='#fff';x.font='700 20px "IBM Plex Mono",monospace';x.textAlign='center';x.textBaseline='middle';
  x.fillText('N',cx-arm-pw/2-28,cy);x.fillText('S',cx+arm+pw/2+28,cy);
  [-ph*.3,0,ph*.3].forEach(dy=>arrow(x,cx-arm-22,cy+dy,cx+arm+22,cy+dy,alpha2(ca,.42),2.2));
  const xA=cx-arm*q.c,yA=cy-arm*q.s,xB=cx+arm*q.c,yB=cy+arm*q.s;
  x.strokeStyle='#c87533';x.lineWidth=6;x.beginPath();x.moveTo(xA,yA);x.lineTo(xB,yB);x.stroke();
  let fMidX=xA,fMidY=yA;
  [[xA,yA,'#e07b00',q.polA,'A'],[xB,yB,'#0e8c8c',-q.polA,'B']].forEach(([px,py,col,pol,tag],idx)=>{
   x.fillStyle=C.surface||'#fff';x.beginPath();x.arc(px,py,16,0,TAU);x.fill();
   if(pol!==0)drawSymB(x,px,py,15,pol<0,col);
   else{x.strokeStyle=col;x.lineWidth=2.5;x.beginPath();x.arc(px,py,15,0,TAU);x.stroke()}
   x.fillStyle=col;x.font='700 14px "IBM Plex Mono",monospace';if(V.k>1)x.fillText(tag,px,py+(pol<0?-28:28));else x.fillText(tag,px+(px<cx?-26:26),py);   // Present mode: on the side without the force arrow
   if(pol!==0){
    const fl=Math.min(wide?76:48,30+q.Fside*78)*pol;
    arrow(x,px,py,px,py-fl,hot,3.6);
    if(idx===0){fMidX=px;fMidY=py-fl*.55}
   }
  });

  /* Right / bottom: Split-ring commutator close-up + Torque vs θ curve */
  const rx0=wide?mW+18:18,rW=wide?(W-rx0-20):(W-36);
  const ccy=wide?H*.28:mH+44,ccx=rx0+rW*.50,rr=wide?42:26;
  x.fillStyle='#334155';x.fillRect(ccx-rr-12,ccy-9,10,18);x.fillRect(ccx+rr+2,ccy-9,10,18);
  x.font='700 14px "IBM Plex Mono",monospace';
  x.fillStyle='#dc2626';x.textAlign='right';x.fillText('+⊙',ccx-rr-16,ccy+4);
  x.fillStyle='#2563eb';x.textAlign='left';x.fillText('−⊗',ccx+rr+16,ccy+4);
  x.lineWidth=wide?8:6;
  const drawHalf=(ac,col)=>{x.strokeStyle=col;x.beginPath();x.arc(ccx,ccy,rr,ac-1.34,ac+1.34);x.stroke()};
  drawHalf(Math.PI+q.rad,'#e07b00');drawHalf(q.rad,'#0e8c8c');

  /* Torque vs θ curve */
  const gx0=rx0+12,gy0=wide?H*.56:ccy+rr+22,gw=rW-24,gh=Math.max(60,H-gy0-34);
  x.strokeStyle=alpha2(C.ink,.5);x.lineWidth=1.6;
  x.beginPath();x.moveTo(gx0,gy0);x.lineTo(gx0,gy0+gh);x.lineTo(gx0+gw,gy0+gh);x.stroke();
  x.strokeStyle=C.ok||'#1E8A55';x.lineWidth=2.8;x.beginPath();
  for(let d=0;d<=360;d+=6){
   const c=Math.abs(Math.cos(d*Math.PI/180)),val=c<.09?0:c;
   const px=gx0+(d/360)*gw,py=gy0+gh-val*(gh-8);
   d===0?x.moveTo(px,py):x.lineTo(px,py);
  }
  x.stroke();
  const curVal=q.inGap?0:Math.abs(q.c),dx=gx0+(q.th/360)*gw,dy=gy0+gh-curVal*(gh-8);
  x.fillStyle=hot;x.beginPath();x.arc(dx,dy,6.5,0,TAU);x.fill();
  x.fillStyle=C.muted;x.font='600 14px "IBM Plex Mono",monospace';x.textAlign='center';
  [0,180,360].forEach(d=>x.fillText(d+'°',gx0+(d/360)*gw,gy0+gh+18));

  S.geo={gx0,gw,mainW:W-34,mainH:H-34};
  S.rects={
   poles:{x:cx-arm-pw/2-28,y:cy,w:Math.max(54,pw),h:Math.max(88,ph)},
   coil:{x:cx,y:cy,w:Math.max(76,arm*1.4),h:60},
   comm:{x:dx,y:gy0+gh,val:Math.round(q.th),text:nf(q.th,0)+'°'},
   force:{x:fMidX,y:fMidY,w:64,h:56,hide:q.inGap}
  };
  x.restore();
 }
};

const GM={};
const MOT_THREE={fov:()=>43,
 build(TH,sc){
  window.__mag3dScene.motor3d=sc;
  lights(TH,sc);const g=GM;
  g.base=new TH.Mesh(new TH.BoxGeometry(6.6,.22,4.6),new TH.MeshStandardMaterial({color:0xdbe2e8,roughness:.85}));
  g.base.position.y=-1.45;sc.add(g.base);
  const nPole=new TH.Mesh(new TH.BoxGeometry(.85,1.8,2.2),new TH.MeshStandardMaterial({color:0xd63b30,roughness:.4}));
  nPole.position.set(-2.15,0,-.1);tagPart(nPole,'poles');sc.add(nPole);
  const sPole=new TH.Mesh(new TH.BoxGeometry(.85,1.8,2.2),new TH.MeshStandardMaterial({color:0x2563eb,roughness:.4}));
  sPole.position.set(2.15,0,-.1);tagPart(sPole,'poles');sc.add(sPole);
  const pHitL=new TH.Mesh(new TH.BoxGeometry(1.0,1.9,2.3),mkHitMat(TH));pHitL.position.set(-2.15,0,-.1);pHitL.userData.part='poles';
  const pHitR=new TH.Mesh(new TH.BoxGeometry(1.0,1.9,2.3),mkHitMat(TH));pHitR.position.set(2.15,0,-.1);pHitR.userData.part='poles';
  sc.add(pHitL,pHitR);
  const lN=label3(TH,'N','#ffffff',.42);lN.position.set(-2.15,.48,1.06);sc.add(lN);
  const lS=label3(TH,'S','#ffffff',.42);lS.position.set(2.15,.48,1.06);sc.add(lS);
  [-.55,0,.55].forEach(z=>{
   const a=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(-1.55,0,z-.1),3.1,0x3b82f6,.22,.14);
   a.line.material.transparent=true;a.line.material.opacity=.38;a.cone.material.transparent=true;a.cone.material.opacity=.38;
   sc.add(a);
  });
  g.rotor=new TH.Group();
  const shaft=new TH.Mesh(new TH.CylinderGeometry(.045,.045,3.4,14),new TH.MeshStandardMaterial({color:0x94a3b8,metalness:.7,roughness:.3}));
  shaft.rotation.x=Math.PI/2;shaft.position.z=.15;g.rotor.add(shaft);
  const copM=new TH.MeshStandardMaterial({color:0xc87533,metalness:.65,roughness:.28});
  const mA=new TH.MeshStandardMaterial({color:0xe07b00,roughness:.35,metalness:.25});
  const mB=new TH.MeshStandardMaterial({color:0x0e8c8c,roughness:.35,metalness:.25});
  const sideA=new TH.Mesh(new TH.CylinderGeometry(.085,.085,1.9,16),mA);sideA.rotation.x=Math.PI/2;sideA.position.set(-1.05,0,-.1);tagPart(sideA,'coil');g.rotor.add(sideA);
  const sideB=new TH.Mesh(new TH.CylinderGeometry(.085,.085,1.9,16),mB);sideB.rotation.x=Math.PI/2;sideB.position.set(1.05,0,-.1);tagPart(sideB,'coil');g.rotor.add(sideB);
  const cHit=new TH.Mesh(new TH.BoxGeometry(2.3,.46,2.1),mkHitMat(TH));cHit.position.set(0,0,-.1);cHit.userData.part='coil';g.rotor.add(cHit);
  const backBar=new TH.Mesh(new TH.CylinderGeometry(.065,.065,2.1,14),copM);backBar.rotation.z=Math.PI/2;backBar.position.set(0,0,-1.05);g.rotor.add(backBar);
  [-1,1].forEach(sd=>{
   const frontArm=new TH.Mesh(new TH.CylinderGeometry(.06,.06,.74,12),sd<0?mA:mB);frontArm.rotation.z=Math.PI/2;frontArm.position.set(sd*.68,0,.85);g.rotor.add(frontArm);
   const lead=new TH.Mesh(new TH.CylinderGeometry(.05,.05,.52,12),sd<0?mA:mB);lead.rotation.x=Math.PI/2;lead.position.set(sd*.31,0,1.10);g.rotor.add(lead);
  });
  g.commGrp=new TH.Group();g.commGrp.position.z=1.34;
  const mkArc=(startAng,mat)=>{
   const pts=[];for(let i=0;i<=20;i++){const a=startAng+(i/20)*Math.PI*.84;pts.push(new TH.Vector3(.33*Math.cos(a),.33*Math.sin(a),0))}
   return new TH.Mesh(new TH.TubeGeometry(new TH.CatmullRomCurve3(pts),20,.075,10,false),mat);
  };
  g.halfA=mkArc(Math.PI-.42*Math.PI,mA);g.halfB=mkArc(-.42*Math.PI,mB);
  tagPart(g.halfA,'comm');tagPart(g.halfB,'comm');
  const hub=new TH.Mesh(new TH.CylinderGeometry(.23,.23,.34,20),new TH.MeshStandardMaterial({color:0x1e293b,roughness:.8}));hub.rotation.x=Math.PI/2;
  const commHit=new TH.Mesh(new TH.CylinderGeometry(.56,.56,.58,14),mkHitMat(TH));commHit.rotation.x=Math.PI/2;commHit.userData.part='comm';
  g.commGrp.add(g.halfA,g.halfB,hub,commHit);
  g.rotor.add(g.commGrp);g.rotor.userData={mA,mB};sc.add(g.rotor);

  const brM=new TH.MeshStandardMaterial({color:0x1f2937,roughness:.7});
  const plainM=[nPole,sPole];
  [-1,1].forEach(sd=>{
   const br=new TH.Mesh(new TH.BoxGeometry(.22,.18,.34),brM);br.position.set(sd*.47,0,1.34);sc.add(br);plainM.push(br);
   const wire=new TH.Mesh(new TH.CylinderGeometry(.03,.03,.9,10),new TH.MeshStandardMaterial({color:sd<0?0xdc2626:0x2563eb}));wire.position.set(sd*.56,-.52,1.34);sc.add(wire);
  });
  const bat=new TH.Mesh(new TH.BoxGeometry(1.24,.38,.36),new TH.MeshStandardMaterial({color:0x334155,roughness:.5}));bat.position.set(0,-1.02,1.34);sc.add(bat);plainM.push(bat);
  const batLbl=label3(TH,'+  DC  −','#fbbf24',.26);batLbl.position.set(0,-1.02,1.56);sc.add(batLbl);
  const rotor=g.rotor;
  ModelKit.mount(TH,'dc-motor',()=>!!rotor.parent,parts=>{
   tagPart(parts.north,'poles');tagPart(parts.south,'poles');
   tagPart(parts.brushes,'comm');tagPart(parts.holders,'comm');
   sc.add(parts.north,parts.south,parts.mounts,parts.bolts,parts.bearing,parts.brushes,parts.holders,parts.tray,parts.cells,parts.bands,parts.nubs);
   plainM.forEach(m=>m.visible=false);
   batLbl.position.z=1.72;
  });

  g.fA=new TH.ArrowHelper(new TH.Vector3(0,1,0),new TH.Vector3(),1,0xd9534f,.26,.18);
  g.fB=new TH.ArrowHelper(new TH.Vector3(0,-1,0),new TH.Vector3(),1,0xd9534f,.26,.18);
  g.fHitA=new TH.Mesh(new TH.CylinderGeometry(.26,.26,.95,10),mkHitMat(TH));g.fHitA.userData.part='force';
  g.iA=new TH.ArrowHelper(new TH.Vector3(0,0,1),new TH.Vector3(),.8,0xfbbf24,.20,.14);
  g.iB=new TH.ArrowHelper(new TH.Vector3(0,0,-1),new TH.Vector3(),.8,0xfbbf24,.20,.14);
  g.lblA=label3(TH,'A','#e07b00',.30);g.lblB=label3(TH,'B','#0e8c8c',.30);
  sc.add(g.fA,g.fB,g.fHitA,g.iA,g.iB,g.lblA,g.lblB);
 },
 update(TH,S,P,C,hi){
  const g=GM,q=mAt(S.ang,P),dark=C.dark,bg=dark?'rgba(15,24,34,.85)':'rgba(255,255,255,.9)';
  g.base.material.color.set(dark?'#18232c':'#dbe2e8');
  g.rotor.rotation.z=-q.rad;
  g.rotor.userData.mA.emissive.setHex(hi==='coil'||hi==='comm'?0x221100:0);
  g.rotor.userData.mB.emissive.setHex(hi==='coil'||hi==='comm'?0x002222:0);
  const xA=-1.05*q.c,yA=1.05*q.s,xB=1.05*q.c,yB=-1.05*q.s;
  relabel(g.lblA,'A','#e07b00',bg);g.lblA.position.set(xA*1.22,yA*1.22+.18,-.1);
  relabel(g.lblB,'B','#0e8c8c',bg);g.lblB.position.set(xB*1.22,yB*1.22+.18,-.1);
  if(!q.inGap){
   const fl=Math.min(1.25,.42+q.Fside*1.5);
   setArrow(TH,g.fA,xA,yA,-.1,0,q.polA,fl,0);
   setArrow(TH,g.fB,xB,yB,-.1,0,-q.polA,fl,0);
   g.fHitA.position.set(xA,yA+q.polA*fl*.55,-.1);g.fHitA.scale.set(1,Math.max(.6,fl),1);g.fHitA.userData.part='force';
   setArrow(TH,g.iA,xA,yA+.12,-.45,0,0,.85,q.polA);
   setArrow(TH,g.iB,xB,yB+.12,.35,0,0,.85,-q.polA);
  }else{g.fA.visible=g.fB.visible=g.iA.visible=g.iB.visible=false;g.fHitA.userData.part=null}
 },
 observer(){return {pos:[1.5,1.5,5.3],look:[0,-.15,.2]}},
 zoom(){return {pos:[.55,.35,3.3],look:[0,-.1,1.25]}},
 ride(){return {pos:[0,.2,5.0],look:[0,-.1,0]}}
};

const MOT_PARAMS=[
 {id:'ang',hero:true,label:{en:'Step through turn θ',ar:'خطوة زاوية الدوران '+LRI('θ')},min:0,max:360,step:5,value:0,fmt:v=>v+'°'},
 {id:'I',label:{en:'Coil current I',ar:'تيار الملف '+LRI('I')},min:1,max:10,step:.5,value:4.0,fmt:v=>(+v).toFixed(1)+' A'},
 {id:'B',label:{en:'Magnet field B',ar:'مجال المغناطيس '+LRI('B')},min:.20,max:1.00,step:.05,value:.50,fmt:v=>(+v).toFixed(2)+' T'},
 {id:'slow',label:{en:'Spin speed',ar:'سرعة الدوران'},min:.05,max:1.0,step:.05,value:.25,fmt:v=>'× '+(+v).toFixed(2)}
];
const MOT_BEATS=[
 {label:{en:'1. Flat coil (0°): maximum torque',ar:'1. الملف أفقي ('+LRI('0°')+'): أكبر عزم دوران'},cam:'observer',reset:true,set:{ang:0,I:4.0,B:.50,slow:.25},play:false,focus:'coil',
  caption:{en:'Paused at 0°: magnetic field B points from N (left) to S (right). Current comes out (⊙) along orange Side A on the left → force UP ↑, and goes in (⊗) along teal Side B on the right → force DOWN ↓. Together they turn the coil clockwise!',ar:'متوقف عند '+LRI('0°')+': يتجه المجال '+LRI('B')+' من '+LRI('N')+' إلى '+LRI('S')+'. يخرج التيار (⊙) في الضلع البرتقالي '+LRI('A')+' يسارًا فتكون القوة للأعلى ↑، ويدخل (⊗) في الضلع '+LRI('B')+' يمينًا فتكون القوة للأسفل ↓، فيدور الملف مع عقارب الساعة!'}},
 {label:{en:'2. Vertical gap (90°): split at brushes',ar:'2. الوضع الرأسي ('+LRI('90°')+'): الفجوة عند الفرشتين'},cam:'zoom',reset:false,set:{ang:90,I:4.0,B:.50,slow:.25},play:false,focus:'comm',
  caption:{en:'At 90°, the coil is vertical and the insulating splits in the commutator pass the carbon brushes. Current briefly drops to 0 A, and the coil’s rotational inertia carries it smoothly past vertical.',ar:'عند '+LRI('90°')+' يصبح الملف رأسيًا وتمر الفجوتان العازلتان للعاكس المشقوق أمام الفرشتين. ينقطع التيار لحظيًا ويكمل الملف عبوره بفضل قصوره الذاتي الدوراني.'}},
 {label:{en:'3. Past half-turn (125°): current reversed!',ar:'3. بعد نصف الدورة ('+LRI('125°')+'): انعكس التيار!'},cam:'observer',reset:false,set:{ang:125,I:4.0,B:.50,slow:.25},play:false,focus:'comm',
  caption:{en:'Look closely at 125°: the split-ring halves swapped brushes! Current in Side A and Side B reversed, so teal Side B (now on the left) is pushed UP ↑ and orange Side A (now on the right) is pushed DOWN ↓. The coil keeps turning clockwise!',ar:'لاحظ عند '+LRI('125°')+': تبادل نصفا الحلقة الملامسة مع الفرشتين! انعكس التيار في الضلعين، فأصبح الضلع '+LRI('B')+' (على اليسار الآن) يُدفع للأعلى ↑ والضلع '+LRI('A')+' (على اليمين) يُدفع للأسفل ↓، فيستمر الدوران في الاتجاه نفسه!'}},
 {label:{en:'4. Watch it spin slowly',ar:'4. شاهده يدور ببطء'},cam:'observer',reset:false,set:{ang:0,I:4.0,B:.50,slow:.25},play:true,focus:'coil',
  caption:{en:'Press Play/Pause or drag "Step through turn θ" anytime. Every 180°, the split-ring commutator reverses the current so the torque always turns the motor one way.',ar:'اضغط إيقاف/تشغيل أو اسحب منزلق الزاوية '+LRI('θ')+' في أي وقت. في كل نصف دورة ('+LRI('180°')+') يعكس العاكس المشقوق التيار ليستمر دوران المحرك في اتجاه واحد.'}}
];

/* =========================================================
   TOPIC 5: CHARGES (charges3d & charges 2D)
   Book Ex. 2: electron 3.0 × 10⁶ m/s in 4.0 × 10⁻² T → F ≈ 1.9 × 10⁻¹⁴ N
   ========================================================= */
const QE=1.6e-19;
function cK(P){
 const vSI=P.v*1e6,BSI=P.B*1e-2,F=QE*vSI*BSI;
 const isPos=P.sgnQ===1,into=P.bdir===0;
 const ccw=(isPos?1:-1)*(into?1:-1);
 const rVis=clamp(.95*(P.v/3.0)/(P.B/4.0),.50,1.85);
 return {vSI,BSI,F,isPos,into,ccw,rVis};
}
function chargesCardData(kit,id,L){
 const A=ar(L),P=kit.P,K=cK(P);
 if(id==='charge'){
  return {
   title:A?'الشحنة المتحركة (q و v)':'Moving charge (q & v)',
   desc:A?'الشحنة السالبة (−e) تنحني عكس اتجاه الشحنة الموجبة (+e). سرعة أكبر تعطي دائرة أوسع.':'An electron (−e) curves opposite to a positive charge (+e). Higher speed v makes a wider circle.',
   rows:[
    {val:isoAr(L,`v = ${nf(P.v,1)} × 10⁶ m/s`),minus:()=>syncKnob(kit,'v',clamp(+(P.v-.5).toFixed(1),.5,8.0)),plus:()=>syncKnob(kit,'v',clamp(+(P.v+.5).toFixed(1),.5,8.0))},
    {val:A?'الجسيم':'Particle',choices:[
     {label:A?'إلكترون (−e)':'Electron (−e)',active:P.sgnQ===0,onClick:()=>syncKnob(kit,'sgnQ',0)},
     {label:A?'موجبة (+e)':'Positive (+e)',active:P.sgnQ===1,onClick:()=>syncKnob(kit,'sgnQ',1)}
    ]}
   ]
  };
 }
 if(id==='field'){
  return {
   title:A?'المجال المغناطيسي (B)':'Magnetic field (B)',
   desc:A?'مجال أقوى يضاعف القوة الجاذبة المركزية فيجعل المسار الدائري أضيق.':'Stronger magnetic field B bends the charge more sharply into a tighter circle.',
   rows:[
    {val:isoAr(L,`B = ${nf(P.B,1)} × 10⁻² T`),minus:()=>syncKnob(kit,'B',clamp(+(P.B-.5).toFixed(1),1.0,10.0)),plus:()=>syncKnob(kit,'B',clamp(+(P.B+.5).toFixed(1),1.0,10.0))},
    {val:A?'الاتجاه':'Direction',choices:[
     {label:A?'⊗ للداخل':'⊗ Into',active:P.bdir===0,onClick:()=>syncKnob(kit,'bdir',0)},
     {label:A?'⊙ للخارج':'⊙ Out',active:P.bdir===1,onClick:()=>syncKnob(kit,'bdir',1)}
    ]}
   ]
  };
 }
 if(id==='force'){
  return {
   title:A?'القوة المغناطيسية (F = qvB)':'Magnetic force (F = qvB)',
   desc:A?'القوة عمودية دائمًا على السرعة (F ⊥ v)، فلا تغيّر مقدار السرعة بل تحني المسار في دائرة.':'Force F is always at 90° to velocity v, so speed stays constant while direction curves into a circle.',
   readonly:isoAr(L,`F = qvB = ${sciE(K.F,2)} N ≈ ${sciE(K.F,1)} N`)
  };
 }
 if(id==='orbit'){
  return {
   title:A?'المسار الدائري (r ∝ v ÷ B)':'Circular orbit (r ∝ v ÷ B)',
   desc:A?'يتسع نصف القطر بزيادة السرعة v ويضيق بزيادة المجال B.':'Orbit radius grows with speed v and shrinks when magnetic field B gets stronger.',
   rows:[{val:isoAr(L,`v = ${nf(P.v,1)} × 10⁶ m/s`),minus:()=>syncKnob(kit,'v',clamp(+(P.v-.5).toFixed(1),.5,8.0)),plus:()=>syncKnob(kit,'v',clamp(+(P.v+.5).toFixed(1),.5,8.0))}],
   readonly:K.ccw>0?(A?'دوران عكس عقارب الساعة':'Counter-clockwise circle'):(A?'دوران مع عقارب الساعة':'Clockwise circle')
  };
 }
 return null;
}

const CHG_MOD={
 init(){return {t:0,phi:Math.PI/2,rects:{},lastL:'en'}},
 onParam(){},
 step(dt,P,S){
  S.t+=dt;
  const K=cK(P),wVis=(1.4*(P.v/3.0)/K.rVis)*P.slow;
  S.phi=(S.phi+K.ccw*wVis*dt)%TAU;
 },
 readout(S,P,L){
  S.lastL=L;syncChromeLang(L);
  const A=ar(L),K=cK(P);
  return [
   [A?'القوة المغناطيسية '+LRI('F = qvB'):'Magnetic force F = qvB',isoAr(L,sciE(K.F,1)+' N')],
   [A?'الجسيم والسرعة '+LRI('v'):'Particle & speed v',isoAr(L,`${K.isPos?'+e':'−e'} · ${nf(P.v,1)} × 10⁶ m/s`)],
   [A?'المجال '+LRI('B')+' والمسار':'Field B & path',isoAr(L,`${nf(P.B,1)} × 10⁻² T ${K.into?'⊗':'⊙'}`)+' · '+(K.ccw>0?(A?'عكس الساعة':'CCW'):(A?'مع الساعة':'CW'))]
  ];
 },
 badge(S,P,L){
  const K=cK(P);
  return tr(L,`${K.isPos?'+e':'−e'}: F ≈ ${sciE(K.F,1)} N · circular path`,(K.isPos?'+e: ':'−e: ')+LRI(`F ≈ ${sciE(K.F,1)} N`)+' · مسار دائري');
 },
 draw2d(x,V,C,S,P){
  const W=V.w,H=V.h,wide=W>=620,cx=W/2,cy=H/2;
  const K=cK(P),ca=C.a||'#2F6FD0',ok=C.ok||'#1E8A55',hot=C.hot||'#D9534F';
  x.save();x.direction='ltr';
  /* Field grid filling most of board */
  const boxW=W-32,boxH=H-32;
  const cols=wide?7:5,rows=wide?5:4;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
   const sx=cx-boxW/2+boxW*(c+.5)/cols,sy=cy-boxH/2+boxH*(r+.5)/rows;
   drawSymB(x,sx,sy,wide?11:9,K.into,alpha2(ca,.45));
  }
  const baseRad=Math.min(W,H)*.23;
  const rad=clamp(K.rVis*baseRad,46,Math.min(W,H)*.42);
  x.strokeStyle=alpha2(K.isPos?'#f59e0b':'#0284c7',.82);x.lineWidth=3;x.setLineDash([7,5]);
  x.beginPath();x.arc(cx,cy,rad,0,TAU);x.stroke();x.setLineDash([]);
  const px=cx+rad*Math.cos(S.phi),py=cy-rad*Math.sin(S.phi);
  const vx=-K.ccw*Math.sin(S.phi),vy=-K.ccw*Math.cos(S.phi);
  const vLen=42+P.v*4.5,fLen=clamp(34+(K.F/1.92e-14)*18,34,rad*.82);
  arrow(x,px,py,px+vx*vLen,py+vy*vLen,ok,3.4);
  arrow(x,px,py,px+(cx-px)/rad*fLen,py+(cy-py)/rad*fLen,hot,3.4);
  x.fillStyle=K.isPos?'#f59e0b':'#0284c7';x.beginPath();x.arc(px,py,15,0,TAU);x.fill();
  x.fillStyle='#fff';x.font='700 16px "IBM Plex Mono",monospace';x.textAlign='center';x.textBaseline='middle';
  x.fillText(K.isPos?'+':'−',px,py+.5);
  x.fillStyle=ok;x.font='700 14px "IBM Plex Mono",monospace';x.fillText('v',px+vx*(vLen+14),py+vy*(vLen+14));
  x.fillStyle=hot;x.fillText('F',px+(cx-px)/rad*(fLen*.6)+12,py+(cy-py)/rad*(fLen*.6));
  x.fillStyle=ca;x.textAlign='left';x.fillText(`B = ${nf(P.B,1)} × 10⁻² T ${K.into?'(⊗)':'(⊙)'}`,20,26);

  S.geo={cx,cy,baseRad,mainW:boxW,mainH:boxH};
  S.rects={
   charge:{x:px,y:py,w:64,h:64},
   orbit:{x:cx+rad,y:cy,val:P.v,text:nf(P.v,1)+' × 10⁶ m/s'},
   force:{x:cx,y:cy,w:68,h:68},
   field:{x:cx-boxW*.34,y:cy-boxH*.26,w:78,h:58}
  };
  x.restore();
 }
};

const GC={};
const CHG_THREE={fov:()=>43,
 build(TH,sc){
  window.__mag3dScene.charges3d=sc;
  lights(TH,sc);const g=GC;
  g.back=new TH.Mesh(new TH.CircleGeometry(3.2,48),new TH.MeshStandardMaterial({color:0x101c28,roughness:.8}));
  g.back.position.z=-.65;sc.add(g.back);
  g.fieldHit=new TH.Mesh(new TH.BoxGeometry(.9,.9,.9),mkHitMat(TH));g.fieldHit.position.set(-1.6,1.2,0);g.fieldHit.userData.part='field';sc.add(g.fieldHit);
  const coilM=new TH.MeshStandardMaterial({color:0xb87333,metalness:.6,roughness:.3,transparent:true,opacity:.45});
  [-.6,.6].forEach(z=>{const t=new TH.Mesh(new TH.TorusGeometry(2.55,.09,12,48),coilM);t.position.z=z;tagPart(t,'field');sc.add(t)});
  g.bArrs=[];
  [-1.3,0,1.3].forEach(x=>[-1.1,0,1.1].forEach(y=>{
   const a=new TH.ArrowHelper(new TH.Vector3(0,0,-1),new TH.Vector3(x,y,.5),1.0,0x3b82f6,.18,.12);
   a.line.material.transparent=true;a.line.material.opacity=.42;a.cone.material.transparent=true;a.cone.material.opacity=.42;
   sc.add(a);g.bArrs.push({a,x,y});
  }));
  g.orbit=dashLine(TH,0x38bdf8,96);sc.add(g.orbit);
  g.orbitDotHit=new TH.Mesh(new TH.SphereGeometry(.34,10,8),mkHitMat(TH));g.orbitDotHit.userData.part='orbit';sc.add(g.orbitDotHit);
  g.orbitHit=new TH.Mesh(new TH.TorusGeometry(1,.22,8,32),mkHitMat(TH));g.orbitHit.userData.part='orbit';sc.add(g.orbitHit);
  g.part=new TH.Mesh(new TH.SphereGeometry(.16,20,16),new TH.MeshStandardMaterial({color:0x38bdf8,emissive:0x0ea5e9,emissiveIntensity:.45,roughness:.2}));
  tagPart(g.part,'charge');sc.add(g.part);
  g.partHit=new TH.Mesh(new TH.SphereGeometry(.38,12,10),mkHitMat(TH));g.partHit.userData.part='charge';sc.add(g.partHit);
  g.aV=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1.0,0x1e8a55,.24,.16);
  g.aF=new TH.ArrowHelper(new TH.Vector3(0,-1,0),new TH.Vector3(),1.0,0xd9534f,.26,.18);
  g.fHit=new TH.Mesh(new TH.SphereGeometry(.42,12,10),mkHitMat(TH));g.fHit.userData.part='force';sc.add(g.fHit);
  g.lV=label3(TH,'v','#1e8a55',.30);g.lF=label3(TH,'F','#d9534f',.32);g.lQ=label3(TH,'e⁻','#38bdf8',.28);
  sc.add(g.aV,g.aF,g.lV,g.lF,g.lQ);
 },
 update(TH,S,P,C){
  const g=GC,K=cK(P),dark=C.dark,bg='rgba(15,24,34,.86)';
  g.back.material.color.set(dark?'#0b141e':'#182836');
  g.bArrs.forEach(({a,x,y})=>setArrow(TH,a,x,y,K.into?.48:-.48,0,0,.96,K.into?-1:1));
  const R=K.rVis,pts=[];
  for(let i=0;i<=90;i++){const a=i/90*TAU;pts.push([R*Math.cos(a),R*Math.sin(a),0])}
  g.orbit.material.color.setHex(K.isPos?0xf59e0b:0x38bdf8);
  setLine(g.orbit,pts);
  g.orbitHit.scale.set(R,R,1);
  g.orbitDotHit.position.set(R,0,0);
  const px=R*Math.cos(S.phi),py=R*Math.sin(S.phi);
  g.part.position.set(px,py,0);g.partHit.position.set(px,py,0);
  g.part.material.color.setHex(K.isPos?0xf59e0b:0x38bdf8);
  g.part.material.emissive.setHex(K.isPos?0xb45309:0x0284c7);
  relabel(g.lQ,K.isPos?'+e':'e⁻',K.isPos?'#fbbf24':'#7dd3fc',bg);g.lQ.position.set(px*1.18,py*1.18,.22);
  const vx=-K.ccw*Math.sin(S.phi),vy=K.ccw*Math.cos(S.phi),vLen=Math.min(1.45,.65+P.v*.12);
  setArrow(TH,g.aV,px,py,0,vx,vy,vLen,0);
  relabel(g.lV,'v','#4ade80',bg);g.lV.position.set(px+vx*(vLen+.24),py+vy*(vLen+.24),.1);
  const fLen=Math.min(R*.88,Math.max(.42,.55+(K.F/1.92e-14)*.24));
  setArrow(TH,g.aF,px,py,0,-Math.cos(S.phi),-Math.sin(S.phi),fLen,0);
  g.fHit.position.set(px-Math.cos(S.phi)*(fLen*.55),py-Math.sin(S.phi)*(fLen*.55),0);
  relabel(g.lF,'F','#ff8a80',bg);g.lF.position.set(px-Math.cos(S.phi)*(fLen*.55),py-Math.sin(S.phi)*(fLen*.55),.18);
 },
 observer(){return {pos:[0,.25,5.6],look:[0,0,0]}},
 zoom(){return {pos:[0,.15,3.6],look:[0,0,0]}},
 ride(S,P){const K=cK(P),px=K.rVis*Math.cos(S.phi),py=K.rVis*Math.sin(S.phi);return {pos:[px,py,1.6],look:[0,0,0]}}
};

const CHG_PARAMS=[
 {id:'v',hero:true,label:{en:'Speed v (× 10⁶ m/s)',ar:'السرعة '+LRI('v (× 10⁶ m/s)')},min:.5,max:8.0,step:.5,value:3.0,fmt:v=>(+v).toFixed(1)+' × 10⁶ m/s'},
 {id:'B',label:{en:'Magnetic field B (× 10⁻² T)',ar:'المجال '+LRI('B (× 10⁻² T)')},min:1.0,max:10.0,step:.5,value:4.0,fmt:v=>(+v).toFixed(1)+' × 10⁻² T'},
 {id:'sgnQ',label:{en:'Particle',ar:'الجسيم'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'شحنة موجبة (+e)':'Positive (+e)'):(L==='ar'?'إلكترون (−e)':'Electron (−e)')},
 {id:'bdir',label:{en:'Field B direction',ar:'اتجاه المجال '+LRI('B')},min:0,max:1,step:1,value:0,fmt:(v,L)=>v?(L==='ar'?'⊙ خارج الصفحة':'⊙ Out of page'):(L==='ar'?'⊗ داخل الصفحة':'⊗ Into page')},
 {id:'slow',label:{en:'Speed of time',ar:'سرعة الزمن'},min:.1,max:1.0,step:.05,value:.5,fmt:(v,L)=>v>=1?(L==='ar'?'حقيقي':'real'):'× '+(+v).toFixed(2)}
];
const CHG_BEATS=[
 {label:{en:'Example 2: electron in B field',ar:'المثال 2: إلكترون في مجال مغناطيسي'},cam:'observer',reset:true,set:{v:3.0,B:4.0,sgnQ:0,bdir:0,slow:.5},play:true,focus:'fqvb',
  caption:{en:'Book Example 2: an electron (q = 1.6 × 10⁻¹⁹ C) moves at 3.0 × 10⁶ m/s at right angles to a 4.0 × 10⁻² T magnetic field (⊗ into page). F = qvB = 1.6 × 10⁻¹⁹ × 3.0 × 10⁶ × 4.0 × 10⁻² ≈ 1.9 × 10⁻¹⁴ N, pulling it into a clockwise circle!',ar:'المثال 2 في الكتاب: إلكترون ('+LRI('q = 1.6 × 10⁻¹⁹ C')+') يتحرك بسرعة '+LRI('3.0 × 10⁶ m/s')+' عموديًا على مجال '+LRI('4.0 × 10⁻² T')+' (⊗ للداخل). القوة '+LRI('F = qvB ≈ 1.9 × 10⁻¹⁴ N')+' تسحبه نحو المركز في مسار دائري مع عقارب الساعة!'}},
 {label:{en:'Positive charge (+e): opposite curve',ar:'شحنة موجبة ('+LRI('+e')+'): انحناء معاكس'},cam:'observer',reset:false,set:{v:3.0,B:4.0,sgnQ:1,bdir:0,slow:.5},play:true,focus:'circ',
  caption:{en:'Switch to a positive charge (+e) with the same v and B. The force size is still 1.9 × 10⁻¹⁴ N, but the third right-hand rule palm now points the opposite way, bending +e into a counter-clockwise circle!',ar:'بدّل إلى شحنة موجبة ('+LRI('+e')+') بالسرعة والمجال نفسيهما. يبقى مقدار القوة '+LRI('1.9 × 10⁻¹⁴ N')+'، لكن اتجاه القوة ينعكس فتدور عكس عقارب الساعة!'}},
 {label:{en:'Stronger B → tighter circle',ar:'مجال أقوى ← دائرة أضيق'},cam:'observer',reset:false,set:{v:3.0,B:8.0,sgnQ:0,bdir:0,slow:.5},play:true,focus:'circ',
  caption:{en:'Double the magnetic field to 8.0 × 10⁻² T. The inward magnetic force doubles to 3.8 × 10⁻¹⁴ N, bending the electron more sharply into a smaller circle.',ar:'ضاعف المجال المغناطيسي إلى '+LRI('8.0 × 10⁻² T')+'. تتضاعف القوة الجاذبة المركزية إلى '+LRI('3.8 × 10⁻¹⁴ N')+' فينحني الإلكترون في دائرة أصغر.'}},
 {label:{en:'Faster v → wider circle',ar:'سرعة أكبر ← دائرة أوسع'},cam:'observer',reset:false,set:{v:6.0,B:4.0,sgnQ:0,bdir:0,slow:.5},play:true,focus:'fqvb',
  caption:{en:'Double the electron speed to 6.0 × 10⁶ m/s (with B = 4.0 × 10⁻² T). F = qvB doubles to 3.8 × 10⁻¹⁴ N, and the faster electron sweeps out a wider circle.',ar:'ضاعف سرعة الإلكترون إلى '+LRI('6.0 × 10⁶ m/s')+' (مع '+LRI('B = 4.0 × 10⁻² T')+'). تتضاعف القوة '+LRI('F = qvB')+' إلى '+LRI('3.8 × 10⁻¹⁴ N')+' ويرسم الإلكترون الأسرع دائرة أوسع.'}}
];

/* =========================================================
   SCREEN FACTORIES (calm 3D & calm 2D per topic)
   ========================================================= */
function mountFields(is3d){
 const host=$(is3d?'#p-fields3d':'#p-fields');
 let kit=null,card=null,board=null,below=null;
 const panelOpts={
  actions:[
   {id:'view',onClick:()=>{syncKnob(kit,'view',kit.P.view?0:1);syncUI(kit.state,kit.P,kit.state.lastL)}},
   {id:'nextScn',onClick:()=>{syncKnob(kit,'scn',(kit.P.scn+1)%4);syncUI(kit.state,kit.P,kit.state.lastL)}}
  ]
 };
 function syncUI(S,P,L){
  const A=ar(L);S.lastL=L;
  const ui=ensureCalmPanel(host,panelOpts);below=ensureBelow(host);if(!ui)return;
  ui.tip.textContent=A?(is3d?'انقر على القطب N أو S أو خطوط المجال أو البوصلة في العرض ثلاثي الأبعاد لتغييرها.':'انقر على القطب N أو S أو خطوط المجال، أو اسحب البوصلة حول المغناطيس.'):(is3d?'Tap pole N, pole S, field lines or the compass in 3D to change them.':'Tap pole N, pole S or field lines, or drag the compass around the magnet.');
  ui.sum.textContent=A?'مزيد من الإعدادات':'More settings';
  ui.calcH.textContent=A?'القاعدة الأساسية':'Key rule';
  ui.calcLines.textContent=A?'خارج المغناطيس: تخرج الخطوط من N وتدخل في S.\nالأقطاب المختلفة (N–S) تتجاذب والمتشابهة (N–N) تتنافر.':'Outside a magnet: field lines leave N and enter S.\nUnlike poles (N–S) attract; like poles (N–N) repel.';
  const vb=ui.acts&&ui.acts.querySelector('[data-act="view"]');
  if(vb)vb.textContent=P.view?(A?'خطوط المجال':'Field lines'):(A?'برادة الحديد':'Iron filings');
  const sb=ui.acts&&ui.acts.querySelector('[data-act="nextScn"]');
  if(sb)sb.textContent=A?'تبديل المشهد':'Next scene';
  below.note.textContent=A?'تخرج خطوط المجال المغناطيسي من القطب الشمالي N وتدخل في القطب الجنوبي S، وتشير إبرة البوصلة الحمراء مع اتجاه B.':'Magnetic field lines leave the North pole (N) and enter South (S); the red compass tip always points along B.';
  below.key.innerHTML=A?'<b>N</b> قطب شمالي · <b>S</b> قطب جنوبي · <b>B</b> المجال المغناطيسي (T / mT) · <b>المناطق</b> مجموعات ذرية مغناطيسية':'<b>N</b> north pole · <b>S</b> south pole · <b>B</b> magnetic field (T / mT) · <b>domains</b> aligned atomic magnets';
  if(card)card.refresh(L);
  if(board)board.place(S.rects,L);
 }
 const mod={
  init:()=>FLD_MOD.init(),
  onParam:(id,v,S,P)=>FLD_MOD.onParam(id,v,S,P),
  sync:(S,P,set)=>FLD_MOD.sync(S,P,set),
  step:(dt,P,S)=>FLD_MOD.step(dt,P,S),
  readout:(S,P,L)=>{const r=FLD_MOD.readout(S,P,L);syncUI(S,P,L);return r},
  badge:(S,P,L)=>FLD_MOD.badge(S,P,L),
  draw2d:(x,V,C,S,P)=>{FLD_MOD.draw2d(x,V,C,S,P);if(board)board.place(S.rects,S.lastL)},
  three:is3d?Object.assign({},FLD_THREE,{
   tap(id,S,P,info){if(!card)return;if(!id){card.close();return}card.open(id,info?{x:info.x,y:info.y}:null,false)}
  }):null
 };
 kit=SimKit.mount(host,{
  id:is3d?'fields3d':'fields',lang:uiLang,cam:'observer',no3d:!is3d,
  title:{en:is3d?'Fields 3D':'Fields 2D',ar:is3d?'المجالات المغناطيسية ثلاثي الأبعاد':'المجالات المغناطيسية ثنائي الأبعاد'},
  ui:{en:{ride:'Top view'},ar:{ride:'منظر علوي'}},
  alt:{en:'Bar magnets with field lines N to S, draggable compass, iron filings, and magnetic domains.',ar:'مغناطيس مع خطوط المجال من N إلى S وبوصلة قابلة للسحب وبرادة حديد ومناطق مغناطيسية.'},
  params:FLD_PARAMS,elements:[],beats:is3d?FLD_BEATS:[],module:mod
 });
 card=makeCardCtrl(host,(id,L)=>fieldsCardData(kit,id,L),()=>syncUI(kit.state,kit.P,kit.state.lastL));
 if(!is3d){
  board=createTapBoard(host,card,{parts:[
   {id:'poleN',en:'North pole N',ar:'القطب الشمالي N'},
   {id:'poleS',en:'South pole S',ar:'القطب الجنوبي S'},
   {id:'field',en:'Magnetic field lines B',ar:'خطوط المجال المغناطيسي B'},
   {id:'compass',en:'Drag or tap magnetic compass',ar:'اسحب أو انقر على البوصلة المغناطيسية',drag:true,min:-3.2,max:3.2,
    onDrag:(px,py)=>{
     const g=kit.state.geo;if(!g)return;
     const [nx,nz]=clampCompass((px-g.cx)/g.sc,(py-g.cy)/g.sc,kit.P);
     syncKnob(kit,'cx',nx);syncKnob(kit,'cz',nz);
    },
    onKey:dir=>{
     const [nx,nz]=clampCompass(kit.P.cx+dir*.4,kit.P.cz,kit.P);
     syncKnob(kit,'cx',nx);syncKnob(kit,'cz',nz);
    }}
  ]});
 }
 syncUI(kit.state,kit.P,uiLang);
 return kit;
}

function mountWires(is3d){
 const host=$(is3d?'#p-wires3d':'#p-wires');
 let kit=null,card=null,board=null,below=null;
 const panelOpts={
  actions:[
   {id:'revI',onClick:()=>{syncKnob(kit,'I',-kit.P.I||6);syncUI(kit.state,kit.P,kit.state.lastL)}},
   {id:'nextApp',onClick:()=>{syncKnob(kit,'scn',(kit.P.scn+1)%4);syncUI(kit.state,kit.P,kit.state.lastL)}}
  ]
 };
 function syncUI(S,P,L){
  const A=ar(L);S.lastL=L;
  const ui=ensureCalmPanel(host,panelOpts);below=ensureBelow(host);if(!ui)return;
  ui.tip.textContent=A?(is3d?'انقر على السلك أو الملف أو خطوط المجال أو البوصلة في العرض ثلاثي الأبعاد لتغييرها.':'انقر على السلك أو الملف أو خطوط المجال أو البوصلة، أو اسحب مقبض التيار I.'):(is3d?'Tap the wire, coil, field or compass in 3D to change them.':'Tap the wire, coil, field or compass, or drag the current handle.');
  ui.sum.textContent=A?'مزيد من الإعدادات':'More settings';
  ui.calcH.textContent=A?'كيف نحسبها':'How to calculate';
  ui.calcLines.textContent=P.scn<=1
   ?`B(1 cm) = ${nf(wBwire(P.I,1),0)} µT · B(2 cm) = ${nf(wBwire(P.I,2),0)} µT · B(3 cm) = ${nf(wBwire(P.I,3),0)} µT\nB ∝ 1 / r  (1st right-hand rule)`
   :`B ∝ N × I  →  B ≈ ${nf(wBsol(P.I,P.scn===2?1:P.N)/1000,2)} mT\n2nd right-hand rule: curled fingers = I, thumb = N pole`;
  const rb=ui.acts&&ui.acts.querySelector('[data-act="revI"]');
  if(rb)rb.textContent=A?'اعكس التيار I':'Reverse I';
  const nb=ui.acts&&ui.acts.querySelector('[data-act="nextApp"]');
  if(nb)nb.textContent=A?'التجربة التالية':'Next apparatus';
  below.note.textContent=P.scn<=1
   ?(A?'يصنع التيار مجالًا دائريًا حول السلك المستقيم تتناقص شدته بنسبة 1/r مع المسافة.':'Current makes a circular magnetic field around a straight wire whose strength falls off as 1/r.')
   :(A?'يعمل الملف اللولبي كمغناطيس كهربائي تقوى شدته بزيادة عدد اللفات N أو التيار I.':'A solenoid acts like a bar magnet whose strength grows with turns N and current I.');
  below.key.innerHTML=A?'<b>I</b> التيار الاصطلاحي (A) · <b>B</b> المجال المغناطيسي (µT / mT) · <b>r</b> البُعد عن السلك (cm) · <b>N</b> عدد اللفات':'<b>I</b> conventional current (A) · <b>B</b> magnetic field (µT / mT) · <b>r</b> distance from wire (cm) · <b>N</b> turns';
  if(card)card.refresh(L);
  if(board)board.place(S.rects,L);
 }
 const mod={
  init:()=>WIR_MOD.init(),
  onParam:(id,v,S,P)=>WIR_MOD.onParam(id,v,S,P),
  step:(dt,P,S)=>WIR_MOD.step(dt,P,S),
  readout:(S,P,L)=>{const r=WIR_MOD.readout(S,P,L);syncUI(S,P,L);return r},
  badge:(S,P,L)=>WIR_MOD.badge(S,P,L),
  draw2d:(x,V,C,S,P)=>{WIR_MOD.draw2d(x,V,C,S,P);if(board)board.place(S.rects,S.lastL)},
  three:is3d?Object.assign({},WIR_THREE,{
   tap(id,S,P,info){if(!card)return;if(!id){card.close();return}card.open(id,info?{x:info.x,y:info.y}:null,false)}
  }):null
 };
 kit=SimKit.mount(host,{
  id:is3d?'wires3d':'wires',lang:uiLang,cam:'observer',no3d:!is3d,
  title:{en:is3d?'Wires and coils 3D':'Wires and coils 2D',ar:is3d?'الأسلاك والملفات ثلاثي الأبعاد':'الأسلاك والملفات ثنائي الأبعاد'},
  ui:{en:{ride:'Top view'},ar:{ride:'منظر علوي'}},
  alt:{en:'Ørsted compass under a wire, 1/r straight wire field, loop, and solenoid electromagnet.',ar:'بوصلة أورستد وسلك مستقيم وحلقة وملف لولبي.'},
  params:WIR_PARAMS,elements:[],beats:is3d?WIR_BEATS:[],module:mod
 });
 card=makeCardCtrl(host,(id,L)=>wiresCardData(kit,id,L),()=>syncUI(kit.state,kit.P,kit.state.lastL));
 if(!is3d){
  board=createTapBoard(host,card,{parts:[
   {id:'wire',en:'Drag or tap wire current I',ar:'اسحب أو انقر على تيار السلك I',drag:true,min:-10,max:10,
    onDrag:px=>{
     const g=kit.state.geo;if(!g)return;
     const nv=clamp(Math.round(((px-g.cx)/(g.aW*.38))*10),-10,10);
     syncKnob(kit,'I',nv);
    },
    onKey:dir=>syncKnob(kit,'I',clamp(+(kit.P.I+dir*1).toFixed(1),-10,10))},
   {id:'field',en:'Magnetic field B',ar:'المجال المغناطيسي B'},
   {id:'coil',en:'Solenoid turns N',ar:'لفات الملف اللولبي N'},
   {id:'compass',en:'Ørsted compass',ar:'بوصلة أورستد'}
  ]});
 }
 syncUI(kit.state,kit.P,uiLang);
 return kit;
}

function mountForce(is3d){
 const host=$(is3d?'#p-force3d':'#p-force');
 let kit=null,card=null,board=null,below=null;
 const panelOpts={
  actions:[
   {id:'flipB',onClick:()=>{syncKnob(kit,'bdir',kit.P.bdir?0:1);syncUI(kit.state,kit.P,kit.state.lastL)}},
   {id:'revI',onClick:()=>{syncKnob(kit,'I',-kit.P.I||5);syncUI(kit.state,kit.P,kit.state.lastL)}}
  ],
  moreActions:[
   {id:'ex1',onClick:()=>{syncKnob(kit,'I',5.0);syncKnob(kit,'L',.10);syncKnob(kit,'B',.40);syncKnob(kit,'bdir',0);syncUI(kit.state,kit.P,kit.state.lastL)}},
   {id:'prac',onClick:()=>{syncKnob(kit,'I',8.0);syncKnob(kit,'L',.50);syncKnob(kit,'B',.40);syncKnob(kit,'bdir',0);syncUI(kit.state,kit.P,kit.state.lastL)}}
  ]
 };
 function syncUI(S,P,L){
  const A=ar(L);S.lastL=L;
  const ui=ensureCalmPanel(host,panelOpts);below=ensureBelow(host);if(!ui)return;
  ui.tip.textContent=A?(is3d?'انقر على السلك أو الجزء المضيء L أو أقطاب المجال B أو سهم القوة F في العرض ثلاثي الأبعاد لتغييرها.':'انقر على السلك أو المجال B أو سهم القوة F، أو اسحب مقبض الطول L لتغييره.'):(is3d?'Tap the wire, active length L, field poles B or force arrow F in 3D to change them.':'Tap the wire, field B or force arrow F, or drag the length L handle.');
  ui.sum.textContent=A?'مزيد من الإعدادات':'More settings';
  ui.calcH.textContent=A?'كيف نحسبها':'How to calculate';
  const K=fWire(P),Ia=nf(Math.abs(P.I),1),Ls=nf(P.L,2),Bs=nf(P.B,2),Fs=nf(K.F,2);
  ui.calcLines.textContent=`F = I × L × B = ${Ia} × ${Ls} × ${Bs} = ${Fs} N\nB = F ÷ (I × L) = ${Fs} ÷ (${Ia} × ${Ls}) = ${Bs} T`;
  const fb=ui.acts&&ui.acts.querySelector('[data-act="flipB"]');
  if(fb)fb.textContent=P.bdir===0?(A?'اقلب المجال إلى ⊙':'Flip B to ⊙'):(A?'اقلب المجال إلى ⊗':'Flip B to ⊗');
  const rb=ui.acts&&ui.acts.querySelector('[data-act="revI"]');
  if(rb)rb.textContent=A?'اعكس التيار I':'Reverse I';
  const b1=ui.more.querySelector('[data-mact="ex1"]');if(b1)b1.textContent=A?'المثال 1 (0.40 T)':'Example 1 (0.40 T)';
  const b2=ui.more.querySelector('[data-mact="prac"]');if(b2)b2.textContent=A?'مسألة الكتاب (1.6 N)':'Practice (1.6 N)';
  below.note.textContent=A?'يتأثر السلك العمودي على المجال بقوة F = ILB يحدد اتجاهها باطن الكف في قاعدة اليد اليمنى الثالثة.':'A wire at 90° to a magnetic field feels force F = ILB, pushed by the palm in the 3rd right-hand rule.';
  below.key.innerHTML=A?'<b>F</b> القوة المغناطيسية (N) · <b>I</b> التيار (A) · <b>L</b> طول السلك في المجال (m) · <b>B</b> المجال (T) · <b>⊗</b> للداخل · <b>⊙</b> للخارج':'<b>F</b> magnetic force (N) · <b>I</b> current (A) · <b>L</b> wire length in field (m) · <b>B</b> field (T) · <b>⊗</b> into page · <b>⊙</b> out of page';
  if(card)card.refresh(L);
  if(board)board.place(S.rects,L);
 }
 const mod={
  init:()=>FOR_MOD.init(),
  onParam:(id,v,S,P)=>FOR_MOD.onParam(id,v,S,P),
  step:(dt,P,S)=>FOR_MOD.step(dt,P,S),
  readout:(S,P,L)=>{const r=FOR_MOD.readout(S,P,L);syncUI(S,P,L);return r},
  badge:(S,P,L)=>FOR_MOD.badge(S,P,L),
  draw2d:(x,V,C,S,P)=>{FOR_MOD.draw2d(x,V,C,S,P);if(board)board.place(S.rects,S.lastL)},
  three:is3d?Object.assign({},FOR_THREE,{
   tap(id,S,P,info){if(!card)return;if(!id){card.close();return}card.open(id,info?{x:info.x,y:info.y}:null,false)}
  }):null
 };
 kit=SimKit.mount(host,{
  id:is3d?'force3d':'force',lang:uiLang,cam:'observer',no3d:!is3d,
  title:{en:is3d?'Force on a wire 3D':'Force on a wire 2D',ar:is3d?'القوة على سلك ثلاثي الأبعاد':'القوة على سلك ثنائي الأبعاد'},
  ui:{en:{ride:'Side view'},ar:{ride:'منظر جانبي'}},
  alt:{en:'Force on a current-carrying wire F = ILB with dots and crosses and 3rd right-hand rule.',ar:'القوة المغناطيسية على سلك F = ILB مع النقاط والإشارات وقاعدة اليد اليمنى الثالثة.'},
  params:FOR_PARAMS,elements:[],beats:is3d?FOR_BEATS:[],module:mod
 });
 card=makeCardCtrl(host,(id,L)=>forceCardData(kit,id,L),()=>syncUI(kit.state,kit.P,kit.state.lastL));
 if(!is3d){
  board=createTapBoard(host,card,{parts:[
   {id:'wire',en:'Wire current I',ar:'تيار السلك I'},
   {id:'len',en:'Drag or tap wire length L inside field',ar:'اسحب أو انقر على طول السلك L داخل المجال',drag:true,min:.05,max:.80,
    onDrag:px=>{
     const g=kit.state.geo;if(!g)return;
     const fw=clamp((px-g.cx)*2,g.minFW,g.maxFW);
     const lNew=clamp(Math.round((.05+((fw-g.minFW)/(g.maxFW-g.minFW))*.75)/.05)*.05,.05,.80);
     syncKnob(kit,'L',+lNew.toFixed(2));
    },
    onKey:dir=>syncKnob(kit,'L',clamp(+(kit.P.L+dir*.05).toFixed(2),.05,.80))},
   {id:'field',en:'Magnetic field B (⊗ / ⊙)',ar:'المجال المغناطيسي B (⊗ / ⊙)'},
   {id:'force',en:'Magnetic force arrow F',ar:'سهم القوة المغناطيسية F'}
  ]});
 }
 syncUI(kit.state,kit.P,uiLang);
 return kit;
}

function mountMotor(is3d){
 const host=$(is3d?'#p-motor3d':'#p-motor');
 let kit=null,card=null,board=null,below=null;
 const keyAngles=[0,90,125];
 const panelOpts={
  actions:[
   {id:'step',onClick:()=>{kit.play(false);const n=(Math.round(kit.state.ang/15)*15+15)%360;kit.state.ang=n;kit.state.manual=true;syncKnob(kit,'ang',n);syncUI(kit.state,kit.P,kit.state.lastL)}},
   {id:'keyAng',onClick:()=>{kit.play(false);const cur=Math.round(kit.state.ang)%360;const next=keyAngles.find(a=>a>cur+5)||0;kit.state.ang=next;kit.state.manual=true;syncKnob(kit,'ang',next);syncUI(kit.state,kit.P,kit.state.lastL)}}
  ]
 };
 function syncUI(S,P,L){
  const A=ar(L);S.lastL=L;
  const ui=ensureCalmPanel(host,panelOpts);below=ensureBelow(host);if(!ui)return;
  ui.tip.textContent=A?(is3d?'انقر على الأقطاب N/S أو الملف أو العاكس المشقوق أو سهم القوة F في العرض ثلاثي الأبعاد.':'انقر على الأقطاب أو الملف أو سهم القوة، أو اسحب مقبض الزاوية θ على منحنى العزم.'):(is3d?'Tap the N/S poles, coil, split-ring commutator or force arrow in 3D.':'Tap the poles, coil or force arrow, or drag angle θ along the torque curve.');
  ui.sum.textContent=A?'مزيد من الإعدادات':'More settings';
  ui.calcH.textContent=A?'كيف نحسبها':'How to calculate';
  const q=mAt(S.ang,P);
  ui.calcLines.textContent=`F = I × L × B = ${nf(P.I,1)} × 0.16 × ${nf(P.B,2)} = ${nf(q.Fside,2)} N\nτ = F × w × |cos θ| = ${nf(q.tau,3)} N·m`;
  const sb=ui.acts&&ui.acts.querySelector('[data-act="step"]');
  if(sb)sb.textContent=A?('خطوة '+LRI('+15°')):'Step +15°';
  const kb=ui.acts&&ui.acts.querySelector('[data-act="keyAng"]');
  if(kb)kb.textContent=A?'0° / 90° / 125°':'0° / 90° / 125°';
  below.note.textContent=A?'يعكس العاكس المشقوق تيار الملف كل نصف دورة (عند 90° و 270°) ليستمر المحرك في الدوران باتجاه واحد.':'Every half turn (at 90° and 270°), the split-ring commutator reverses coil current so the motor keeps spinning one way.';
  below.key.innerHTML=A?'<b>N, S</b> أقطاب المغناطيس · <b>A, B</b> ضلعا الملف · <b>θ</b> زاوية الدوران · <b>F</b> القوة (N) · <b>τ</b> العزم (N·m)':'<b>N, S</b> magnet poles · <b>A, B</b> coil sides · <b>θ</b> coil angle · <b>F</b> side force (N) · <b>τ</b> turning torque (N·m)';
  if(card)card.refresh(L);
  if(board)board.place(S.rects,L);
 }
 const mod={
  init:P=>MOT_MOD.init(P),
  onParam:(id,v,S)=>MOT_MOD.onParam(id,v,S),
  sync:(S,P,set)=>MOT_MOD.sync(S,P,set),
  step:(dt,P,S)=>MOT_MOD.step(dt,P,S),
  readout:(S,P,L)=>{const r=MOT_MOD.readout(S,P,L);syncUI(S,P,L);return r},
  badge:(S,P,L)=>MOT_MOD.badge(S,P,L),
  draw2d:(x,V,C,S,P)=>{MOT_MOD.draw2d(x,V,C,S,P);if(board)board.place(S.rects,S.lastL)},
  three:is3d?Object.assign({},MOT_THREE,{
   tap(id,S,P,info){if(!card)return;if(!id){card.close();return}card.open(id,info?{x:info.x,y:info.y}:null,false)}
  }):null
 };
 kit=SimKit.mount(host,{
  id:is3d?'motor3d':'motor',lang:uiLang,cam:'observer',no3d:!is3d,
  title:{en:is3d?'Motor 3D':'Motor 2D',ar:is3d?'المحرك الكهربائي ثلاثي الأبعاد':'المحرك الكهربائي ثنائي الأبعاد'},
  ui:{en:{zoom:'Commutator',ride:'Front view'},ar:{zoom:'العاكس المشقوق',ride:'منظر أمامي'}},
  alt:{en:'DC motor with armature coil between N and S poles and split-ring commutator.',ar:'محرك تيار مستمر بملف بين قطبي N و S وعاكس مشقوق.'},
  params:MOT_PARAMS,elements:[],beats:is3d?MOT_BEATS:[],module:mod
 });
 if(!is3d)kit.play(false);
 card=makeCardCtrl(host,(id,L)=>motorCardData(kit,id,L),()=>syncUI(kit.state,kit.P,kit.state.lastL));
 if(!is3d){
  board=createTapBoard(host,card,{parts:[
   {id:'poles',en:'Magnet poles N & S (field B)',ar:'قطبا المغناطيس N و S (المجال B)'},
   {id:'coil',en:'Armature coil sides A & B (current I)',ar:'ملف المحرك A و B (التيار I)'},
   {id:'comm',en:'Drag to step angle θ, or tap for split-ring commutator',ar:'اسحب لتغيير الزاوية θ أو انقر للعاكس المشقوق',drag:true,min:0,max:360,
    onDrag:px=>{
     const g=kit.state.geo;if(!g)return;
     kit.play(false);
     const d=clamp(Math.round(((px-g.gx0)/g.gw)*360/5)*5,0,360);
     kit.state.ang=d;kit.state.manual=true;syncKnob(kit,'ang',d);
    },
    onKey:dir=>{
     kit.play(false);
     const d=clamp((Math.round(kit.state.ang/5)*5+dir*15+360)%360,0,360);
     kit.state.ang=d;kit.state.manual=true;syncKnob(kit,'ang',d);
    }},
   {id:'force',en:'Force arrow F on coil side',ar:'سهم القوة F على ضلع الملف'}
  ]});
 }
 syncUI(kit.state,kit.P,uiLang);
 return kit;
}

function mountCharges(is3d){
 const host=$(is3d?'#p-charges3d':'#p-charges');
 let kit=null,card=null,board=null,below=null;
 const panelOpts={
  actions:[
   {id:'flipQ',onClick:()=>{syncKnob(kit,'sgnQ',kit.P.sgnQ?0:1);syncUI(kit.state,kit.P,kit.state.lastL)}},
   {id:'flipB',onClick:()=>{syncKnob(kit,'bdir',kit.P.bdir?0:1);syncUI(kit.state,kit.P,kit.state.lastL)}}
  ]
 };
 function syncUI(S,P,L){
  const A=ar(L);S.lastL=L;
  const ui=ensureCalmPanel(host,panelOpts);below=ensureBelow(host);if(!ui)return;
  ui.tip.textContent=A?(is3d?'انقر على الجسيم أو المجال B أو المدار الدائري أو سهم القوة F في العرض ثلاثي الأبعاد لتغييرها.':'انقر على الجسيم أو المجال B أو المركز F، أو اسحب مقبض المدار لتغيير السرعة v.'):(is3d?'Tap the charge, field B, orbit or force arrow F in 3D to change them.':'Tap the charge, field B or force arrow F, or drag the orbit handle to change speed v.');
  ui.sum.textContent=A?'مزيد من الإعدادات':'More settings';
  ui.calcH.textContent=A?'كيف نحسبها':'How to calculate';
  const K=cK(P);
  ui.calcLines.textContent=`F = |q| × v × B\n= (1.6 × 10⁻¹⁹ C)(${nf(P.v,1)} × 10⁶ m/s)(${nf(P.B,1)} × 10⁻² T)\n= ${sciE(K.F,2)} N ≈ ${sciE(K.F,1)} N`;
  const qb=ui.acts&&ui.acts.querySelector('[data-act="flipQ"]');
  if(qb)qb.textContent=P.sgnQ===0?(A?'بدّل إلى (+e)':'Switch to +e'):(A?'بدّل إلى إلكترون (−e)':'Switch to −e');
  const bb=ui.acts&&ui.acts.querySelector('[data-act="flipB"]');
  if(bb)bb.textContent=P.bdir===0?(A?'اقلب B إلى ⊙':'Flip B to ⊙'):(A?'اقلب B إلى ⊗':'Flip B to ⊗');
  below.note.textContent=A?'القوة المغناطيسية F = qvB عمودية دائمًا على السرعة v فتحني مسار الشحنة في دائرة، وينحني الإلكترون عكس الشحنة الموجبة.':'Magnetic force F = qvB is always perpendicular to velocity v, bending the charge into a circle (electrons curve opposite to +e).';
  below.key.innerHTML=A?'<b>q</b> الشحنة ('+LRI('1.6 × 10⁻¹⁹ C')+') · <b>v</b> السرعة (m/s) · <b>B</b> المجال (T) · <b>F</b> القوة الجاذبة (N) · <b>⊗ / ⊙</b> للداخل / للخارج':'<b>q</b> charge (1.6 × 10⁻¹⁹ C) · <b>v</b> speed (m/s) · <b>B</b> field (T) · <b>F</b> centripetal force (N) · <b>⊗ / ⊙</b> into / out';
  if(card)card.refresh(L);
  if(board)board.place(S.rects,L);
 }
 const mod={
  init:()=>CHG_MOD.init(),
  onParam:(id,v,S,P)=>CHG_MOD.onParam(id,v,S,P),
  step:(dt,P,S)=>CHG_MOD.step(dt,P,S),
  readout:(S,P,L)=>{const r=CHG_MOD.readout(S,P,L);syncUI(S,P,L);return r},
  badge:(S,P,L)=>CHG_MOD.badge(S,P,L),
  draw2d:(x,V,C,S,P)=>{CHG_MOD.draw2d(x,V,C,S,P);if(board)board.place(S.rects,S.lastL)},
  three:is3d?Object.assign({},CHG_THREE,{
   tap(id,S,P,info){if(!card)return;if(!id){card.close();return}card.open(id,info?{x:info.x,y:info.y}:null,false)}
  }):null
 };
 kit=SimKit.mount(host,{
  id:is3d?'charges3d':'charges',lang:uiLang,cam:'observer',no3d:!is3d,
  title:{en:is3d?'Charges 3D':'Charges 2D',ar:is3d?'الشحنات المتحركة ثلاثي الأبعاد':'الشحنات المتحركة ثنائي الأبعاد'},
  ui:{en:{ride:'Follow charge'},ar:{ride:'تتبّع الشحنة'}},
  alt:{en:'An electron or positive charge moves in a perpendicular magnetic field and bends into a circle under F = qvB.',ar:'إلكترون أو شحنة موجبة تتحرك في مجال مغناطيسي عمودي فتنحني في دائرة تحت القوة F = qvB.'},
  params:CHG_PARAMS,elements:[],beats:is3d?CHG_BEATS:[],module:mod
 });
 card=makeCardCtrl(host,(id,L)=>chargesCardData(kit,id,L),()=>syncUI(kit.state,kit.P,kit.state.lastL));
 if(!is3d){
  board=createTapBoard(host,card,{parts:[
   {id:'charge',en:'Moving charge (−e / +e)',ar:'الشحنة المتحركة (−e / +e)'},
   {id:'orbit',en:'Drag orbit edge to change speed v, or tap',ar:'اسحب حافة المدار لتغيير السرعة v أو انقر',drag:true,min:.5,max:8.0,
    onDrag:px=>{
     const g=kit.state.geo;if(!g)return;
     const rWant=clamp((px-g.cx)/g.baseRad,.45,2.1);
     const vNew=clamp(Math.round((rWant/.95*3.0*(kit.P.B/4.0))*2)/2,.5,8.0);
     syncKnob(kit,'v',+vNew.toFixed(1));
    },
    onKey:dir=>syncKnob(kit,'v',clamp(+(kit.P.v+dir*.5).toFixed(1),.5,8.0))},
   {id:'force',en:'Inward magnetic force F = qvB',ar:'القوة المغناطيسية الجاذبة F = qvB'},
   {id:'field',en:'Magnetic field B (⊗ / ⊙)',ar:'المجال المغناطيسي B (⊗ / ⊙)'}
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
 ()=>{const I=pick([4.0,5.0,6.0,8.0,10.0]),L=pick([0.10,0.20,0.25,0.40,0.50]),B=pick([0.20,0.40,0.50,0.60,0.80]),F=I*L*B,f=x=>sciN(x,2);
  return [cTr(`A ${L.toFixed(2)} m wire carries ${I.toFixed(1)} A at 90° to a ${B.toFixed(2)} T magnetic field. What is the magnetic force on the wire?`,
              `سلك طوله ${LRI(L.toFixed(2)+' m')} يحمل تيارًا ${LRI(I.toFixed(1)+' A')} عموديًا على مجال مغناطيسي ${LRI(B.toFixed(2)+' T')}. ما مقدار القوة المغناطيسية المؤثرة فيه؟`),
   uOpt(F,[I*B,(I*B)/L,(I*L)/B],' N',f),0,
   cTr(`F = ILB = ${I.toFixed(1)} × ${L.toFixed(2)} × ${B.toFixed(2)} = ${f(F)} N.`,
       `${LRI(`F = ILB = ${I.toFixed(1)} × ${L.toFixed(2)} × ${B.toFixed(2)} = ${f(F)} N`)}.`)]},
 ()=>{const ImA=pick([250,400,500,750,800]),I=ImA/1000,L=pick([0.20,0.30,0.40,0.50]),B=pick([0.30,0.40,0.50,0.60]),F=I*L*B,f=x=>sciN(x,2);
  return [cTr(`A ${L.toFixed(2)} m wire carries ${ImA} mA at right angles to a ${B.toFixed(2)} T magnetic field. What force acts on the wire?`,
              `سلك طوله ${LRI(L.toFixed(2)+' m')} يمر به تيار ${LRI(ImA+' mA')} عموديًا على مجال مغناطيسي ${LRI(B.toFixed(2)+' T')}. ما القوة المؤثرة في السلك؟`),
   uOpt(F,[ImA*L*B,I*B,F*10],' N',f),0,
   cTr(`Convert mA to A first: ${ImA} mA = ${I.toFixed(3)} A. Then F = ILB = ${I.toFixed(3)} × ${L.toFixed(2)} × ${B.toFixed(2)} = ${f(F)} N.`,
       `حوّل من ${LRI('mA')} إلى ${LRI('A')} أولًا: ${LRI(`${ImA} mA = ${I.toFixed(3)} A`)}. ثم ${LRI(`F = ILB = ${f(F)} N`)}.`)]},
 ()=>{const I=pick([2.5,4.0,5.0,8.0]),L=pick([0.10,0.20,0.25,0.40]),B=pick([0.25,0.40,0.50,0.75]),F=+(I*L*B).toPrecision(3),f=x=>sciN(x,2);
  return [cTr(`A wire carrying ${I.toFixed(1)} A has ${L.toFixed(2)} m of its length inside a perpendicular magnetic field and feels a ${F} N force. What is the field strength B?`,
              `سلك يحمل تيارًا ${LRI(I.toFixed(1)+' A')} وطول الجزء الموجود منه داخل مجال مغناطيسي عمودي ${LRI(L.toFixed(2)+' m')} ويتأثر بقوة ${LRI(F+' N')}. ما شدة المجال ${LRI('B')}؟`),
   uOpt(B,[F/I,F*I*L,(I*L)/F],' T',f),0,
   cTr(`B = F ÷ (IL) = ${F} ÷ (${I.toFixed(1)} × ${L.toFixed(2)}) = ${f(B)} T.`,
       `${LRI(`B = F ÷ (IL) = ${F} ÷ (${I.toFixed(1)} × ${L.toFixed(2)}) = ${f(B)} T`)}.`)]},
 ()=>{const vm=pick([2.0,2.5,3.0,4.0,5.0]),bm=pick([2.0,3.0,4.0,5.0,6.0]),v=vm*1e6,B=bm*1e-2,F=QE*v*B,f=x=>sciE(x,1);
  return [cTr(`An electron (q = 1.6 × 10⁻¹⁹ C) moves at ${vm.toFixed(1)} × 10⁶ m/s perpendicular to a ${bm.toFixed(1)} × 10⁻² T magnetic field. What is the size of the force on it?`,
              `يتحرك إلكترون (${LRI('q = 1.6 × 10⁻¹⁹ C')}) بسرعة ${LRI(vm.toFixed(1)+' × 10⁶ m/s')} عموديًا على مجال مغناطيسي ${LRI(bm.toFixed(1)+' × 10⁻² T')}. ما مقدار القوة المؤثرة فيه؟`),
   uOpt(F,[QE*v*(bm*1e2),v*B,QE*v/B],' N',f),0,
   cTr(`F = qvB = (1.6 × 10⁻¹⁹)(${vm.toFixed(1)} × 10⁶)(${bm.toFixed(1)} × 10⁻²) = ${f(F)} N.`,
       `${LRI(`F = qvB = (1.6 × 10⁻¹⁹)(${vm.toFixed(1)} × 10⁶)(${bm.toFixed(1)} × 10⁻²) = ${f(F)} N`)}.`)]},
 ()=>{const c=pick([
   {iEn:'to the right',iAr:'نحو اليمين',bEn:'into the page (⊗)',bAr:'داخل الصفحة (⊗)',rEn:'Upward (toward top of page)',rAr:'نحو أعلى الصفحة',wEn:['Downward (toward bottom of page)','Into the page (⊗)','To the left'],wAr:['نحو أسفل الصفحة','داخل الصفحة (⊗)','نحو اليسار']},
   {iEn:'to the right',iAr:'نحو اليمين',bEn:'out of the page (⊙)',bAr:'خارج الصفحة (⊙)',rEn:'Downward (toward bottom of page)',rAr:'نحو أسفل الصفحة',wEn:['Upward (toward top of page)','Out of the page (⊙)','To the right'],wAr:['نحو أعلى الصفحة','خارج الصفحة (⊙)','نحو اليمين']},
   {iEn:'upward',iAr:'نحو الأعلى',bEn:'into the page (⊗)',bAr:'داخل الصفحة (⊗)',rEn:'To the left',rAr:'نحو اليسار',wEn:['To the right','Out of the page (⊙)','Downward'],wAr:['نحو اليمين','خارج الصفحة (⊙)','نحو الأسفل']}
  ]);
  return [cTr(`A wire carries conventional current ${c.iEn} in a magnetic field pointing ${c.bEn}. In which direction is the magnetic force on the wire?`,
              `يحمل سلك تيارًا اصطلاحيًا ${c.iAr} داخل مجال مغناطيسي يتجه ${c.bAr}. ما اتجاه القوة المغناطيسية المؤثرة في السلك؟`),
   chalLang==='ar'?[c.rAr,...c.wAr]:[c.rEn,...c.wEn],0,
   cTr(`Third right-hand rule: right thumb ${c.iEn} (I), fingers ${c.bEn} (B) → your palm pushes ${c.rEn.toLowerCase()}.`,
       `بقاعدة اليد اليمنى الثالثة: الإبهام مع التيار (${c.iAr}) والأصابع مع المجال (${c.bAr})، فيدفع باطن الكف ${c.rAr}.`)]},
 ()=>{const into=pick([true,false]);
  const rEn=into?'Downward':'Upward',opEn=into?'Upward':'Downward';
  const rAr=into?'نحو الأسفل':'نحو الأعلى',opAr=into?'نحو الأعلى':'نحو الأسفل';
  const bEn=into?'into the page (⊗)':'out of the page (⊙)',bAr=into?'داخل الصفحة (⊗)':'خارج الصفحة (⊙)';
  return [cTr(`An electron (−e) enters moving to the right into a magnetic field pointing ${bEn}. Which way does the magnetic force push it at first?`,
              `يدخل إلكترون سالب (${LRI('−e')}) متحركًا نحو اليمين في مجال مغناطيسي يتجه ${bAr}. في أي اتجاه تدفعه القوة المغناطيسية عند دخوله؟`),
   chalLang==='ar'?[rAr,opAr,'نحو اليمين (لا ينحرف)','داخل الصفحة']:[rEn,opEn,'To the right (undeflected)','Into the page'],0,
   cTr(`For a positive charge, the right-hand palm points ${opEn.toLowerCase()}. Because an electron is negative, the force is opposite: ${rEn.toLowerCase()}.`,
       `للشحنة الموجبة يشير باطن الكف ${opAr}، ولأن الإلكترون سالب الشحنة تكون القوة عكس باطن الكف: ${rAr}.`)]},
 ()=>{const B1=pick([60,90,120,180]),k=pick([2,3]),Br=B1/k,f=x=>nf(x,0);
  return [cTr(`At 1.0 cm from a long straight wire, the magnetic field is ${B1} µT. With the same current, what is the field at ${k}.0 cm from the wire?`,
              `على بُعد ${LRI('1.0 cm')} من سلك مستقيم طويل تبلغ شدة المجال المغناطيسي ${LRI(B1+' µT')}. عند بقاء التيار ثابتًا، كم تصبح شدة المجال على بُعد ${LRI(k+'.0 cm')}؟`),
   uOpt(Br,[B1/(k*k),B1*k,B1],' µT',f),0,
   cTr(`Around a long straight wire, B falls off as 1/r (not 1/r²): ${B1} ÷ ${k} = ${f(Br)} µT.`,
       `حول السلك المستقيم الطويل يتناسب المجال عكسيًا مع المسافة (${LRI('1/r')} وليس ${LRI('1/r²')}): ${LRI(`${B1} ÷ ${k} = ${f(Br)} µT`)}.`)]},
 ()=>[cTr('To find the North pole of a current-carrying solenoid (electromagnet) using the second right-hand rule, how do you place your right hand?',
          'لتحديد القطب الشمالي لملف لولبي يمر به تيار باستخدام قاعدة اليد اليمنى الثانية، كيف تضع يدك اليمنى؟'),
  chalLang==='ar'
   ?['تلفّ الأصابع مع التيار حول اللفات فيشير الإبهام إلى القطب الشمالي N','توجّه الإبهام مع التيار فتشير الأصابع إلى القطب الشمالي N','تبسط اليد ويشير باطن الكف إلى القطب الشمالي N','تلفّ الأصابع عكس التيار فيشير الإبهام إلى القطب الجنوبي S']
   :['Curl fingers with current I around the coils; thumb points to the N pole','Point thumb along the wire; curled fingers point to the N pole','Hold hand flat; palm pushes toward the N pole','Curl fingers opposite to current I; thumb points to the S pole'],0,
  cTr('Second right-hand rule: curl your right fingers in the direction of conventional current around the loops; your thumb points to the solenoid’s N pole.',
      'قاعدة اليد اليمنى الثانية: لفّ أصابع يدك اليمنى مع اتجاه التيار الاصطلاحي حول الحلقات، فيشير إبهامك نحو القطب الشمالي للملف.')],
 ()=>{const nMult=pick([2,3]),iMult=pick([2,3]),tot=nMult*iMult;
  return [cTr(`You wind ${nMult} times as many turns on an air-core solenoid of the same length and make the current ${iMult} times bigger. How does the magnetic field B inside change?`,
              `في ملف لولبي هوائي بالطول نفسه، ضربت عدد اللفات في ${LRI(nMult)} وضربت التيار في ${LRI(iMult)}. كيف تتغير شدة المجال المغناطيسي ${LRI('B')} داخله؟`),
   chalLang==='ar'
    ?[`يصبح المجال ${LRI(tot)} أمثال قيمته`,`يبقى المجال كما هو`,`يصبح المجال ${LRI('1/'+tot)} من قيمته`,`يصبح المجال ${LRI(nMult)} أمثال قيمته فقط`]
    :[`It becomes ${tot} times stronger`,`It stays the same`,`It becomes ${tot} times weaker`,`It becomes only ${nMult} times stronger`],0,
   cTr(`Inside a solenoid, B ∝ N × I, so multiplying N by ${nMult} and I by ${iMult} multiplies B by ${nMult} × ${iMult} = ${tot}.`,
       `داخل الملف اللولبي ${LRI('B ∝ N × I')}، لذا يُضرب المجال في ${LRI(`${nMult} × ${iMult} = ${tot}`)}.`)]},
 ()=>[cTr('What is the job of the split-ring commutator in a simple DC motor?',
          'ما وظيفة العاكس المشقوق (نصفَي الحلقة) في محرك التيار المستمر البسيط؟'),
  chalLang==='ar'
   ?['عكس التيار في الملف كل نصف دورة ليستمر الدوران في اتجاه واحد','زيادة شدة المجال المغناطيسي بين القطبين','إيقاف الملف عند الوضع الرأسي 90°','تحويل البطارية إلى مصدر تيار متردد خارج المحرك']
   :['It reverses the current in the coil every half turn so the motor keeps spinning one way','It makes the permanent magnets stronger','It stops the coil when it reaches 90°','It keeps the current flowing in the same wire direction without ever reversing'],0,
  cTr('Every half turn (180°), the two half-rings swap brushes and reverse the coil current so the torque keeps turning the armature in the same direction.',
      'في كل نصف دورة يتبادل نصفا الحلقة ملامسة الفرشتين فينعكس التيار في الملف ويبقى عزم الدوران في الاتجاه نفسه.')]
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
 ['fields3d','__mgFields3d',()=>mountFields(true)],
 ['fields','__mgFields',()=>mountFields(false)],
 ['wires3d','__mgWires3d',()=>mountWires(true)],
 ['wires','__mgWires',()=>mountWires(false)],
 ['force3d','__mgForce3d',()=>mountForce(true)],
 ['force','__mgForce',()=>mountForce(false)],
 ['motor3d','__mgMotor3d',()=>mountMotor(true)],
 ['motor','__mgMotor',()=>mountMotor(false)],
 ['charges3d','__mgCharges3d',()=>mountCharges(true)],
 ['charges','__mgCharges',()=>mountCharges(false)]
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
window.__magScreen=function(){
 drawAll();
 if(viewSwitch)viewSwitch.mount();
 requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
 setTimeout(()=>window.dispatchEvent(new Event('resize')),160);
};
addEventListener('resize',drawAll);
readColors();nextQ();themeLabel();drawAll();

/* VIEW SWITCH (Mr Khaled, Dec 19): one page per topic. Each topic shows ONE view at a time, 2D or 3D,
   with a 2D/3D switch on the view and in full screen. The lab still has a screen for each view
   (so old links like #fields keep working), but the bar shows one button per topic. */
var viewSwitch=(()=>{
 const to2={fields3d:'fields',wires3d:'wires',force3d:'force',motor3d:'motor',charges3d:'charges'};
 const to3={fields:'fields3d',wires:'wires3d',force:'force3d',motor:'motor3d',charges:'charges3d'};
 const KEY='mag:view',root=document.documentElement,t=(en,arb)=>tr(uiLang,en,arb);
 let mode='3d';try{mode=localStorage.getItem(KEY)==='2d'?'2d':'3d'}catch(e){}
 const screen=()=>root.dataset.screen||'';
 const save=v=>{mode=v;try{localStorage.setItem(KEY,v)}catch(e){}};
 const isFull=()=>!!(document.fullscreenElement||document.querySelector('.screen.sk-expanded')||root.classList.contains('mg-full'));
 function fireResize(){
  requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
  setTimeout(()=>window.dispatchEvent(new Event('resize')),120);
 }
 function pill(){
  const g=document.createElement('div');g.className='mg-view';g.setAttribute('role','group');
  g.innerHTML='<button type="button" data-view="2d">2D</button><button type="button" data-view="3d">3D</button>';
  g.addEventListener('pointerdown',e=>e.stopPropagation());
  g.addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)go(b.dataset.view)});
  return g;
 }
 function fullButton(){
  const b=document.createElement('button');b.type='button';b.className='mg-full-btn';
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg><span></span>';
  b.addEventListener('pointerdown',e=>e.stopPropagation());
  b.onclick=()=>{if(isFull())leave();else enter2d()};
  return b;
 }
 function stage(){return document.querySelector('.screen.mag-2d:not([hidden]) .play')}
 function enter2d(){
  const st=stage();if(!st)return;
  root.classList.add('mg-full');st.classList.add('mg-full-on');
  if(document.fullscreenEnabled&&st.requestFullscreen)st.requestFullscreen().catch(()=>{});
  label();fireResize();
 }
 async function leave(){
  if(document.fullscreenElement){try{await document.exitFullscreen()}catch(e){}}
  document.querySelectorAll('dialog[open]').forEach(d=>{if(d.querySelector('.screen.sk-expanded'))d.close()});
  root.classList.remove('mg-full');document.querySelectorAll('.mg-full-on').forEach(e=>e.classList.remove('mg-full-on'));
  label();fireResize();
 }
 async function go(v){
  const cur=screen(),base=cur==='intro'?'fields3d':cur;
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
  document.querySelectorAll('.mg-view').forEach(g=>{
   g.setAttribute('aria-label',t('View','العرض'));
   g.querySelectorAll('[data-view]').forEach(b=>{
    const on=b.dataset.view===mode;b.setAttribute('aria-pressed',String(on));
    b.title=b.dataset.view==='2d'?t('Flat drawing','رسم مسطّح'):t('3D model','نموذج ثلاثي الأبعاد');
   });
  });
  const full=root.classList.contains('mg-full');
  document.querySelectorAll('.mg-full-btn').forEach(b=>{
   const s=full?t('Exit full screen','الخروج من ملء الشاشة'):t('Full screen','ملء الشاشة');
   const sp=b.querySelector('span');if(sp)sp.textContent=s;
   const path=b.querySelector('path');
   if(path)path.setAttribute('d',full?'M9 4v5H4M15 4v5h5M20 15h-5v5M4 15h5v5':'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5');
   b.setAttribute('aria-label',s);b.title=s;
  });
 }
 function mount(){
  document.querySelectorAll('.screen.mag-3d .scene').forEach(sc=>{if(!sc.querySelector('.mg-view'))sc.append(pill())});
  document.querySelectorAll('.screen.mag-2d .scene').forEach(sc=>{
   if(sc.previousElementSibling?.classList.contains('mg-bar'))return;
   const row=document.createElement('div');row.className='mg-bar';row.append(pill(),fullButton());sc.before(row);
  });
  label();
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('.lg-nav [data-ph],.lg-home [data-ph]');if(!b)return;
  const id=b.dataset.ph,want=mode==='2d'?to2[id]:to3[id];
  if(want&&want!==id){e.preventDefault();e.stopPropagation();document.querySelector('.lg-home')?.remove();location.hash=want}
 },true);
 document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement&&root.classList.contains('mg-full')){
   root.classList.remove('mg-full');document.querySelectorAll('.mg-full-on').forEach(e=>e.classList.remove('mg-full-on'));label();fireResize();
  }
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('mg-full')&&!document.fullscreenElement)leave()});
 new MutationObserver(()=>{mount()}).observe(root,{attributes:true,attributeFilter:['data-screen','lang']});
 return {mount,label};
})();
setTimeout(viewSwitch.mount,0);

/* The part that each slider changes: its tag stands there in the 3D view (sim-kit.js, stage-tags.js).
   'part id' or a place, and where the tag stands: < left, > right, _ below; else above. */
window.TAG_ON={fields3d:{align:[0,.7,0],cx:'compass<',cz:'compass>'},wires3d:{I:'wire',r:'compass_'},force3d:{I:[-2.2,.2,0,'<'],B:'field_'},motor3d:{ang:'comm',I:[0,-1.4,1.4,'<'],B:'poleN<'},charges3d:{v:'charge>'}};
