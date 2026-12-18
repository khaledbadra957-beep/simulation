/* =========================================================
   THE CHEMISTRY OF LIFE
   Inspire Chemistry Grade 12, Module 22, Lessons 1–4
   Separate 3D and 2D screens for each topic, plus Challenge:
   - Proteins 3D (#prot3d) / Proteins 2D (#prot):
     Condensation (H + OH -> H2O leaves, peptide bond / amide linkage),
     Gly-Phe vs Phe-Gly, polypeptide folding (helix & sheet, H-bonds),
     heat denaturing (shape lost, chain order intact), examples
     (hemoglobin, keratin, hormones).
   - Enzymes 3D (#enz3d) / Enzymes 2D (#enz):
     Substrate fits active site and splits, qualitative energy diagram
     with/without enzyme (lower activation energy, same start & end),
     heat denaturing stops substrate fit.
   - Carbs & Lipids 3D (#carb3d) / Carbs & Lipids 2D (#carb):
     Glucose open chain <-> ring (C6H12O6), galactose/fructose,
     glucose + fructose -> sucrose + H2O, starch/glycogen/cellulose;
     stearic (saturated, straight) vs oleic (unsaturated, C=C kink),
     triglyceride (glycerol + 3 fatty acids via ester bonds, solid fat
     vs liquid oil, link to Esterification lab), saponification with
     NaOH -> glycerol + soap, phospholipids/waxes/steroids.
   - DNA 3D (#dna3d) / DNA 2D (#dna):
     Nucleotide (sugar, phosphate, nitrogen base), DNA double helix,
     A-T (2 H-bonds) & G-C (3 H-bonds), match missing bases, switch to
     RNA (ribose, uracil U, single-stranded).
   - Challenge (#chal): 10 randomized bilingual GEN questions.
   ========================================================= */
const TAU=2*Math.PI, ar=L=>L==='ar', tr=(L,e,a)=>L==='ar'?a:e;
const LRI=s=>'\u2066'+String(s).replace(/ /g,'\u00a0')+'\u2069';

/* Keep chemical formulas, bond symbols and base pairs LTR inside Arabic text */
function isoAr(t,L){
 if((L||lifeLang)!=='ar')return String(t);
 return String(t).replace(/[A-Za-z0-9Δ(−][A-Za-z0-9 .,=×÷–≈−+\-()→⇌·\/%₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]*[A-Za-z0-9)₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]|[A-Za-z0-9]/g,m=>LRI(m));
}
function alpha2(c,a){
 const s=(c||'#888').trim().replace('#','');
 if(!/^[0-9a-f]{6}$/i.test(s))return c;
 const n=parseInt(s,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;
}

/* Atom & base palettes matching organic-naming-lab.html */
const CPK3={C:0x3C4248,H:0xF2F2F2,O:0xD8322A,N:0x2F5FD0,P:0xE07B18,A:0x1E8A55,T:0xD8322A,G:0x2F5FD0,Cb:0xD97706,U:0x8B3BB0};
function atomPalette(dark){
 const s=getComputedStyle(document.documentElement);
 const g=(v,f)=>s.getPropertyValue(v).trim()||f;
 return {
  C:g('--atom-c',dark?'#CBD5E1':'#3C4248'),
  H:g('--atom-h','#F2F2F2'),
  Hline:g('--atom-h-line',dark?'#94A3B8':'#8A949A'),
  O:g('--atom-o',dark?'#FF6B60':'#C8231C'),
  N:g('--atom-n',dark?'#7EA2FF':'#2350C4'),
  P:g('--atom-p',dark?'#F59E0B':'#D97706'),
  A:g('--base-a',dark?'#4ADE80':'#1E8A55'),
  T:g('--base-t',dark?'#FF6B60':'#C8231C'),
  G:g('--base-g',dark?'#7EA2FF':'#2350C4'),
  Cb:g('--base-c',dark?'#FBBF24':'#C47A0E'),
  U:g('--base-u',dark?'#C990EE':'#7A2E9E')
 };
}

/* ---------- Shared language & chrome synchronization ---------- */
let lifeLang='en', chalLang='en', syncingLang=false;
const SCREEN_TITLES={
 home:{en:'Home',ar:'الرئيسية'},
 prot3d:{en:'Proteins 3D',ar:'البروتينات ثلاثي الأبعاد'},
 prot:{en:'Proteins 2D',ar:'البروتينات ثنائي الأبعاد'},
 enz3d:{en:'Enzymes 3D',ar:'الإنزيمات ثلاثي الأبعاد'},
 enz:{en:'Enzymes 2D',ar:'الإنزيمات ثنائي الأبعاد'},
 carb3d:{en:'Carbs & Lipids 3D',ar:'الكربوهيدرات والدهون ثلاثي الأبعاد'},
 carb:{en:'Carbs & Lipids 2D',ar:'الكربوهيدرات والدهون ثنائي الأبعاد'},
 dna3d:{en:'DNA 3D',ar:'الحمض النووي ثلاثي الأبعاد'},
 dna:{en:'DNA 2D',ar:'الحمض النووي ثنائي الأبعاد'},
 chal:{en:'Challenge',ar:'التحدي'}
};
const KITS={};
const TAP_BOARDS={};
const PANEL_OPEN={};

function syncChromeLang(L){
 const A=ar(L);
 document.documentElement.lang=L;
 const h1=$('.topbar h1');
 if(h1)h1.textContent=A?'كيمياء الحياة':'The Chemistry of Life';
 const tag=$('.tb-tag');
 if(tag)tag.textContent=A?'الكيمياء · الصف الثاني عشر':'Chemistry · G12';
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
 document.title=(A?'كيمياء الحياة':'The Chemistry of Life')+' — Science Labs';
}
function syncLanguage(L){
 if(syncingLang)return;
 syncingLang=true;lifeLang=L;chalLang=L;
 Object.keys(KITS).forEach(k=>{if(KITS[k])KITS[k].setLang(L)});
 syncChromeLang(L);
 if(typeof syncChalLang==='function')syncChalLang();
 Object.keys(TAP_BOARDS).forEach(k=>{if(TAP_BOARDS[k])TAP_BOARDS[k].refresh()});
 syncingLang=false;
}
function wireLangSync(host,kit){
 const btn=host.querySelector('.transport button[lang]');
 if(!btn||btn.dataset.lifeLangWired)return;
 btn.dataset.lifeLangWired='1';
 btn.addEventListener('click',()=>{
  const next=lifeLang==='en'?'ar':'en';
  setTimeout(()=>syncLanguage(next),0);
 });
}
function roRow(wordsEn,wordsAr,valEn,valAr,L,ltr){
 const w=ar(L)?wordsAr:wordsEn;
 const v=ar(L)?(valAr!=null?valAr:valEn):valEn;
 if(ltr)return [w,'<span class="life-ltr" dir="ltr">'+v+'</span>'];
 return [w,isoAr(v,L)];
}
function keyHTML(items,L){
 return items.map(([col,sym,en,arTxt])=>{
  const dot=col?`<i style="background:${col};${col==='#F2F2F2'?'border:1px solid var(--atom-h-line)':''}"></i>`:'';
  return `<span>${dot}<b>${sym}</b> ${isoAr(ar(L)?arTxt:en,L)}</span>`;
 }).join('');
}

/* ---------- Under-drawing calm note + key line ---------- */
function ensureBelow(host,noteText,keyHtml,L,extraLinkHtml){
 const play=host.querySelector('.play');if(!play)return;
 const trBar=play.querySelector('.transport');
 let box=play.querySelector('.life-below');
 if(!box){
  box=document.createElement('div');box.className='life-below';
  box.innerHTML='<p class="life-note"></p><p class="life-key"></p><p class="life-link" hidden></p>';
  if(trBar)play.insertBefore(box,trBar);else play.appendChild(box);
 }
 box.lang=L;box.dir=ar(L)?'rtl':'ltr';
 const nEl=box.querySelector('.life-note'),kEl=box.querySelector('.life-key'),lEl=box.querySelector('.life-link');
 const n=isoAr(noteText,L);
 if(nEl.textContent!==n)nEl.textContent=n;
 if(kEl.innerHTML!==keyHtml)kEl.innerHTML=keyHtml;
 if(extraLinkHtml){
  lEl.hidden=false;
  if(lEl.innerHTML!==extraLinkHtml)lEl.innerHTML=extraLinkHtml;
 }else{
  lEl.hidden=true;
 }
}

/* ---------- Calm panel wrapper (<= 3 visible controls; everything else in More settings) ---------- */
function ensureCalmPanel(host,id,L,opts){
 const panel=host.querySelector('.panel');if(!panel)return null;
 const groups=panel.querySelectorAll(':scope > .group');
 const gCtl=Array.from(groups).find(g=>g.querySelector('.field')||g.querySelector('.life-more'))||groups[0];
 if(!gCtl)return null;
 const A=ar(L);
 let more=gCtl.querySelector('.life-more');
 if(!more){
  const ctls=Array.from(gCtl.querySelectorAll('.field'));
  let tip=gCtl.querySelector('.life-tip');
  if(!tip){tip=document.createElement('p');tip.className='life-tip';gCtl.appendChild(tip)}
  let row=gCtl.querySelector('.life-ctl-row');
  if(!row){row=document.createElement('div');row.className='life-ctl-row';gCtl.appendChild(row)}
  more=document.createElement('details');more.className='life-more';
  if(PANEL_OPEN[id+':more'])more.open=true;
  more.addEventListener('toggle',()=>{PANEL_OPEN[id+':more']=more.open});
  const sum=document.createElement('summary');more.appendChild(sum);
  if(opts&&opts.moreTop){
   const top=document.createElement('div');top.className='life-more-top';
   opts.moreTop(top,L);
   more.appendChild(top);
  }
  const backHead=document.createElement('div');backHead.className='life-subhead life-back-head';
  if(ctls.length)more.appendChild(backHead);
  ctls.forEach(c=>more.appendChild(c));
  if(opts&&opts.info){
   const info=document.createElement('p');info.className='life-info';
   more.appendChild(info);
  }
  if(opts&&opts.link){
   const lk=document.createElement('p');lk.className='life-link';
   more.appendChild(lk);
  }
  gCtl.appendChild(more);
  if(opts&&opts.buildRow)opts.buildRow(row,L);
 }
 more.lang=L;more.dir=A?'rtl':'ltr';
 const sum=more.querySelector('summary');
 const sTxt=A?'المزيد من الإعدادات':'More settings';
 if(sum&&sum.textContent!==sTxt)sum.textContent=sTxt;
 const backHead=more.querySelector('.life-back-head');
 const bTxt=A?'منزلقات بديلة':'Backup sliders';
 if(backHead&&backHead.textContent!==bTxt)backHead.textContent=bTxt;
 const tip=gCtl.querySelector('.life-tip');
 if(tip&&opts&&opts.tip){
  const tTxt=isoAr(typeof opts.tip==='function'?opts.tip(L):tr(L,opts.tip.en,opts.tip.ar),L);
  if(tip.textContent!==tTxt)tip.textContent=tTxt;
 }
 const row=gCtl.querySelector('.life-ctl-row');
 if(row&&opts&&opts.syncRow)opts.syncRow(row,L);
 const top=more.querySelector('.life-more-top');
 if(top&&opts&&opts.syncMoreTop)opts.syncMoreTop(top,L);
 const info=more.querySelector('.life-info');
 if(info&&opts&&opts.info){
  const iTxt=isoAr(typeof opts.info==='function'?opts.info(L):tr(L,opts.info.en,opts.info.ar),L);
  if(info.textContent!==iTxt)info.textContent=iTxt;
 }
 const lk=more.querySelector('.life-link');
 if(lk&&opts&&opts.link){
  const lHtml=opts.link(L);
  if(lk.innerHTML!==lHtml)lk.innerHTML=lHtml;
 }
 return {panel,gCtl,more,row};
}

/* ---------- Tap-a-part SVG overlay + .life-card (Mr Khaled's Dec 18 design) ---------- */
function ensureOverlay(host){
 const scene=host.querySelector('.scene');if(!scene)return null;
 let svg=scene.querySelector('svg.life-handles');
 if(!svg){
  svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('class','life-handles');
  scene.appendChild(svg);
 }
 const r=scene.getBoundingClientRect();
 const w=Math.max(10,Math.round(r.width)),h=Math.max(10,Math.round(r.height));
 if(svg.getAttribute('viewBox')!==`0 0 ${w} ${h}`)svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
 return {svg,w,h,scene};
}
function mkSvg(tag,attrs){
 const e=document.createElementNS('http://www.w3.org/2000/svg',tag);
 if(attrs)Object.keys(attrs).forEach(k=>e.setAttribute(k,String(attrs[k])));
 return e;
}

/* Draggable round handle (role="slider", 44px touch target, keyboard arrows, drag >= 5px suppresses tap card) */
function syncKnob(svg,id,opts){
 let g=svg.querySelector('[data-knob="'+id+'"]');
 if(!g){
  g=mkSvg('g',{class:'life-knob','data-knob':id,tabindex:'0',role:'slider'});
  g.append(
   mkSvg('circle',{class:'hit',r:'24',fill:'transparent'}),
   mkSvg('circle',{class:'ring',r:'13',fill:'none','stroke-width':'2.5'}),
   mkSvg('circle',{class:'dot',r:'5'})
  );
  svg.appendChild(g);
  g.addEventListener('pointerdown',e=>{
   const fn=g.__cfg;if(!fn)return;
   e.preventDefault();e.stopPropagation();
   g.setPointerCapture&&g.setPointerCapture(e.pointerId);
   const startX=e.clientX,startY=e.clientY;
   let moved=false;
   const pt=ev=>{
    const r=svg.getBoundingClientRect();
    return {x:ev.clientX-r.left,y:ev.clientY-r.top,w:r.width,h:r.height};
   };
   const onMove=ev=>{
    if(Math.hypot(ev.clientX-startX,ev.clientY-startY)>=5){
     moved=true;
     if(fn.board)fn.board.close();
    }
    if(moved)fn.onDrag(pt(ev));
   };
   const onUp=ev=>{
    window.removeEventListener('pointermove',onMove);
    window.removeEventListener('pointerup',onUp);
    window.removeEventListener('pointercancel',onUp);
    if(!moved&&fn.tapPart&&fn.board){
     const r=svg.getBoundingClientRect();
     fn.board.open(fn.tapPart,{x:ev.clientX-r.left,y:ev.clientY-r.top});
    }
   };
   window.addEventListener('pointermove',onMove);
   window.addEventListener('pointerup',onUp);
   window.addEventListener('pointercancel',onUp);
  });
  g.addEventListener('keydown',e=>{
   const fn=g.__cfg;if(!fn)return;
   if(e.key==='Enter'&&fn.tapPart&&fn.board){
    e.preventDefault();
    fn.board.open(fn.tapPart,null,true);
    return;
   }
   const dir=e.key==='ArrowRight'||e.key==='ArrowUp'?1:e.key==='ArrowLeft'||e.key==='ArrowDown'?-1:0;
   if(!dir)return;
   e.preventDefault();
   fn.onStep(dir*(e.shiftKey?3:1));
  });
 }
 g.__cfg=opts;
 g.setAttribute('transform',`translate(${opts.x.toFixed(1)},${opts.y.toFixed(1)})`);
 g.setAttribute('data-axis',opts.axis||'xy');
 g.setAttribute('aria-label',opts.label);
 g.setAttribute('aria-valuemin',String(opts.min));
 g.setAttribute('aria-valuemax',String(opts.max));
 g.setAttribute('aria-valuenow',String(opts.val));
 g.setAttribute('aria-valuetext',opts.valText||String(opts.val));
 g.style.display=opts.hidden?'none':'';
 const ring=g.querySelector('.ring'),dot=g.querySelector('.dot');
 ring.setAttribute('stroke',opts.color||'#0A6A88');
 ring.setAttribute('fill',opts.bg||'rgba(255,255,255,.15)');
 dot.setAttribute('fill',opts.color||'#0A6A88');
 return g;
}

function createTapBoard(screenId,host,getSpec){
 const scene=host.querySelector('.scene'),play=host.querySelector('.play');
 if(!scene||!play)return null;
 let openId=null,anchor=null;
 const card=document.createElement('div');
 card.className='life-card';card.hidden=true;card.setAttribute('role','region');
 card.innerHTML='<div class="life-card-head"><strong class="life-card-title"></strong><button type="button" class="life-card-x" data-close="1" aria-label="Close">×</button></div><p class="life-card-means"></p><p class="life-card-kind" hidden></p><p class="life-card-num" hidden></p><div class="life-card-choices" hidden></div>';
 scene.appendChild(card);

 ['pointerdown','pointerup','click'].forEach(ev=>card.addEventListener(ev,e=>e.stopPropagation()));
 card.querySelector('[data-close]').addEventListener('click',()=>close());
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!card.hidden&&!host.hidden){close();}
 });
 scene.addEventListener('pointerdown',e=>{
  if(card.hidden)return;
  if(e.target.closest&&e.target.closest('.life-card,[data-pick],[data-knob]'))return;
  const sx=e.clientX,sy=e.clientY;
  const up=ev=>{
   window.removeEventListener('pointerup',up);
   if(Math.hypot(ev.clientX-sx,ev.clientY-sy)<5)close();
  };
  window.addEventListener('pointerup',up);
 });

 function positionCard(){
  if(card.hidden)return;
  const r=scene.getBoundingClientRect();
  if(r.width<560){
   card.classList.add('life-card-dock');
   card.style.left=card.style.right=card.style.top=card.style.bottom='';
   const below=play.querySelector('.life-below');
   if(card.parentElement!==play){
    if(below)play.insertBefore(card,below);else play.appendChild(card);
   }
  }else{
   card.classList.remove('life-card-dock');
   if(card.parentElement!==scene)scene.appendChild(card);
   const ax=anchor?anchor.x:r.width/2,ay=anchor?anchor.y:r.height/2;
   const right=ax<r.width/2,bottom=ay<r.height/2;
   card.style.left=right?'':'10px';
   card.style.right=right?'10px':'';
   card.style.top=bottom?'':'10px';
   card.style.bottom=bottom?'10px':'';
  }
 }

 function renderCard(focusFirst){
  if(!openId){card.hidden=true;return}
  const spec=getSpec(openId,lifeLang);
  if(!spec){close();return}
  const L=lifeLang,A=ar(L);
  card.hidden=false;card.lang=L;card.dir=A?'rtl':'ltr';
  card.setAttribute('aria-label',spec.title);
  card.querySelector('[data-close]').setAttribute('aria-label',A?'إغلاق':'Close');
  card.querySelector('.life-card-title').textContent=isoAr(spec.title,L);
  card.querySelector('.life-card-means').textContent=isoAr(spec.means||'',L);
  const kindEl=card.querySelector('.life-card-kind');
  if(spec.kind){kindEl.hidden=false;kindEl.textContent=isoAr(spec.kind,L)}else kindEl.hidden=true;
  const numEl=card.querySelector('.life-card-num');
  if(spec.detail){numEl.hidden=false;numEl.textContent=isoAr(spec.detail,L)}else numEl.hidden=true;
  const chEl=card.querySelector('.life-card-choices');
  if(spec.choices&&spec.choices.length){
   chEl.hidden=false;chEl.innerHTML='';
   spec.choices.forEach(c=>{
    const b=document.createElement('button');b.type='button';
    b.textContent=isoAr(c.label,L);
    if(c.active!=null)b.setAttribute('aria-pressed',String(!!c.active));
    if(c.disabled)b.disabled=true;
    b.addEventListener('click',()=>{c.act();refresh()});
    chEl.appendChild(b);
   });
  }else{
   chEl.hidden=true;chEl.innerHTML='';
  }
  positionCard();
  if(focusFirst){
   const first=card.querySelector('button:not([data-close]):not(:disabled)')||card.querySelector('[data-close]');
   if(first)first.focus();
  }
 }

 function open(partId,pt,focusFirst){
  openId=partId;if(pt)anchor=pt;
  renderCard(focusFirst);
 }
 function close(){
  openId=null;card.hidden=true;
 }
 function refresh(){if(openId)renderCard(false)}

 function syncPicks(svg,parts){
  const seen=new Set();
  parts.forEach(p=>{
   seen.add(p.id);
   let el=svg.querySelector('[data-pick="'+p.id+'"]');
   const tag=p.shape||'rect';
   if(el&&el.tagName.toLowerCase()!==tag){el.remove();el=null}
   if(!el){
    el=mkSvg(tag,{class:'life-pick','data-pick':p.id,tabindex:'0',role:'button'});
    svg.insertBefore(el,svg.querySelector('[data-knob]')||null);
    el.addEventListener('pointerdown',e=>{
     e.stopPropagation();
     const sx=e.clientX,sy=e.clientY;
     const up=ev=>{
      window.removeEventListener('pointerup',up);
      if(Math.hypot(ev.clientX-sx,ev.clientY-sy)<5){
       const r=scene.getBoundingClientRect();
       open(p.id,{x:ev.clientX-r.left,y:ev.clientY-r.top},false);
      }
     };
     window.addEventListener('pointerup',up);
    });
    el.addEventListener('keydown',e=>{
     if(e.key==='Enter'||e.key===' '){
      e.preventDefault();
      open(p.id,el.__center||null,true);
     }
    });
   }
   el.setAttribute('aria-label',p.label);
   if(p.stroke)el.setAttribute('data-stroke','1');else el.removeAttribute('data-stroke');
   Object.keys(p.attrs).forEach(k=>el.setAttribute(k,String(p.attrs[k])));
   el.__center=p.center||null;
  });
  Array.from(svg.querySelectorAll('[data-pick]')).forEach(el=>{
   if(!seen.has(el.getAttribute('data-pick')))el.remove();
  });
 }

 window.addEventListener('resize',()=>positionCard());
 const api={open,close,refresh,syncPicks,get openId(){return openId},card};
 TAP_BOARDS[screenId]=api;
 return api;
}

/* ---------- 2D Canvas Atom & Bond Drawing Helpers ---------- */
function drawAtom2D(x,cx,cy,r,sym,col,dark,opts){
 const o=opts||{};
 x.save();
 if(o.glow){
  x.beginPath();x.arc(cx,cy,r+5.5,0,TAU);
  x.fillStyle=alpha2(o.glow,dark?.32:.22);x.fill();
  x.strokeStyle=o.glow;x.lineWidth=1.8;x.setLineDash([4,3]);x.stroke();x.setLineDash([]);
 }
 x.beginPath();x.arc(cx,cy,r,0,TAU);
 x.fillStyle=col;x.fill();
 x.lineWidth=o.strokeW||(sym==='H'?1.8:1.5);
 x.strokeStyle=o.stroke||(sym==='H'?(dark?'#94A3B8':'#64748B'):(dark?'#0f172a':'#ffffff'));
 x.stroke();
 if(sym){
  x.fillStyle=sym==='H'?'#1e293b':(sym==='C'&&dark?'#0f172a':'#ffffff');
  x.font=`700 ${Math.max(11,Math.round(r*.95))}px var(--data,monospace)`;
  x.textAlign='center';x.textBaseline='middle';
  x.fillText(sym,cx,cy+.5);
 }
 x.restore();
}
function drawBond2D(x,x1,y1,x2,y2,col,opts){
 const o=opts||{};
 x.save();
 x.strokeStyle=col;x.lineWidth=o.w||3;x.lineCap='round';
 if(o.dash)x.setLineDash(o.dash);
 if(o.double){
  const dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy)||1,nx=-dy/d*3.4,ny=dx/d*3.4;
  x.beginPath();x.moveTo(x1+nx,y1+ny);x.lineTo(x2+nx,y2+ny);
  x.moveTo(x1-nx,y1-ny);x.lineTo(x2-nx,y2-ny);x.stroke();
 }else{
  x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke();
 }
 x.restore();
}
function drawTag2D(x,text,cx,cy,col,bg,align){
 x.save();
 x.font='700 13px var(--body,sans-serif)';
 const w=x.measureText(text).width+14,h=22;
 const lx=align==='left'?cx:align==='right'?cx-w:cx-w/2;
 x.fillStyle=bg;
 x.beginPath();
 if(x.roundRect)x.roundRect(lx,cy-h/2,w,h,6);else x.rect(lx,cy-h/2,w,h);
 x.fill();
 x.fillStyle=col;x.textAlign='center';x.textBaseline='middle';
 x.fillText(text,lx+w/2,cy+.5);
 x.restore();
}

/* ---------- 3D Three.js Molecule Helpers ---------- */
function mkLights3D(TH,sc){
 sc.add(new TH.HemisphereLight(0xffffff,0x475569,.92));
 const dl=new TH.DirectionalLight(0xffffff,.72);dl.position.set(10,16,14);sc.add(dl);
 const dl2=new TH.DirectionalLight(0x93c5fd,.3);dl2.position.set(-10,-8,-10);sc.add(dl2);
}
function mkSphere3D(TH,r,col,rough){
 const m=new TH.Mesh(new TH.SphereGeometry(r,20,16),new TH.MeshStandardMaterial({color:col,roughness:rough==null?.38:rough,metalness:.06}));
 m.userData.keepShape=true;return m;
}
function mkCyl3D(TH,r,col){
 const m=new TH.Mesh(new TH.CylinderGeometry(r,r,1,12),new TH.MeshStandardMaterial({color:col,roughness:.45,metalness:.08}));
 m.userData.keepShape=true;return m;
}
function placeBond3D(TH,mesh,a,b){
 const va=new TH.Vector3(a[0],a[1],a[2]),vb=new TH.Vector3(b[0],b[1],b[2]);
 const d=va.distanceTo(vb);
 if(d<0.01){mesh.visible=false;return}
 mesh.visible=true;
 mesh.position.copy(va).add(vb).multiplyScalar(.5);
 mesh.scale.set(1,d,1);
 mesh.quaternion.setFromUnitVectors(new TH.Vector3(0,1,0),vb.clone().sub(va).normalize());
}
function setKitParam(host,specId,kit,k,v){
 if(!kit)return;
 kit.P[k]=v;
 const inp=host&&host.querySelector('#sk-'+specId+'-'+k);
 if(inp){inp.value=v;if(inp.oninput)inp.oninput()}
}

/* =========================================================
   1. PROTEINS (3D: #prot3d, 2D: #prot)
   ========================================================= */
function makeProteinsModule(is3dMode){
 const screenId=is3dMode?'prot3d':'prot';
 const hostId='#p-'+screenId;
 let hostEl=null,kitRef=null,board=null,G3=null;

 function initState(P){
  return {
   t:0,
   joined:false,
   joinProg:0,   /* 0 = separate, 1 = joined + H2O released */
   order:0,      /* 0 = Gly-Phe, 1 = Phe-Gly */
   foldMode:0,   /* 0 = dipeptide condensation, 1 = folded polypeptide */
   heat:0,       /* 0 = cool/folded, 1 = heated/denatured */
   sndJoined:false
  };
 }

 function step(dt,P,s,snd){
  s.t+=dt;
  const tgtJoin=s.joined?1:Math.max(0,Math.min(1,(P.approach||0)/100));
  if(s.joined)s.joinProg+=(1-s.joinProg)*Math.min(1,dt*5);
  else s.joinProg+=(tgtJoin-s.joinProg)*Math.min(1,dt*7);
  if(s.joinProg>.92&&!s.sndJoined){s.sndJoined=true;snd&&snd.blip(580,.09,.05)}
  if(s.joinProg<.4)s.sndJoined=false;
  const tgtHeat=(P.heat||0)/100;
  s.heat+=(tgtHeat-s.heat)*Math.min(1,dt*5);
 }

 function currentDipep(s){return s.order===0?'Gly-Phe':'Phe-Gly'}
 function leftAA(s){return s.order===0?'Gly':'Phe'}
 function rightAA(s){return s.order===0?'Phe':'Gly'}

 function readout(s,P,L){
  if(s.foldMode===1){
   const denatured=s.heat>.5;
   return [
    roRow('Structure','البنية',denatured?'Unfolded chain (denatured)':'Folded 3D helix & sheet',denatured?'سلسلة مفكوكة (تمسُّخ)':'لولب وصفيحة مطوية ثلاثية الأبعاد',L),
    roRow('Hydrogen bonds','الروابط الهيدروجينية',denatured?'Broken by heat':'Holding 3D shape',denatured?'انكسرت بالحرارة':'تحافظ على الشكل ثلاثي الأبعاد',L),
    roRow('Peptide bonds','الروابط الببتيدية','Intact (chain order stays)','سليمة (ترتيب السلسلة ثابت)',L)
   ];
  }
  const joined=s.joinProg>.85;
  return [
   roRow('Molecule','الجزيء',joined?`Dipeptide (${currentDipep(s)})`:`${leftAA(s)} + ${rightAA(s)} (amino acids)`,joined?`ثنائي الببتيد (${currentDipep(s)})`:`${leftAA(s)} + ${rightAA(s)} (أحماض أمينية)`,L),
   roRow('Bond','الرابطة',joined?'Peptide bond (−CO−NH−)':'Not joined yet',joined?'رابطة ببتيدية (رابطة أميدية −CO−NH−)':'لم تتكوّن بعد',L),
   roRow('Released','الناتج الجانبي',joined?'Water molecule (H₂O)':'H and OH ready to leave',joined?'جزيء ماء (H₂O)':'ذرة H ومجموعة OH جاهزتان للمغادرة',L)
  ];
 }

 function syncUI(s,P){
  if(!hostEl)return;
  const L=lifeLang,A=ar(L),pal=atomPalette(isDark());
  const joined=s.joinProg>.85,denatured=s.heat>.5;
  const note=s.foldMode===1
   ?(denatured
     ?tr(L,'Denaturing by heat breaks hydrogen bonds and destroys the 3D shape, while the peptide bonds and amino acid order stay the same.','التمسُّخ بالحرارة يكسر الروابط الهيدروجينية ويفقد البروتين شكله ثلاثي الأبعاد، بينما تبقى الروابط الببتيدية وترتيب السلسلة كما هما.')
     :tr(L,'A polypeptide folds into a 3D helix and sheet held by hydrogen bonds. Examples of proteins: hemoglobin, keratin, hormones.','ينطوي عديد الببتيد إلى لولب وصفيحة ثلاثية الأبعاد تثبّتها روابط هيدروجينية. أمثلة: الهيموغلوبين والكيراتين والهرمونات.'))
   :(joined
     ?tr(L,`Condensation joined ${leftAA(s)} and ${rightAA(s)} into ${currentDipep(s)}: H₂O left and a peptide bond (amide linkage) formed.`,`تفاعل التكاثف ربط ${leftAA(s)} و${rightAA(s)} لتكوين ${currentDipep(s)}: غادر جزيء H₂O وتكوّنت رابطة ببتيدية (رابطة أميدية).`)
     :tr(L,'Drag the right amino acid left (or press Join) so H and OH leave as H₂O and a peptide bond forms.','اسحب الحمض الأميني الأيمن يسارًا (أو اضغط ربط) لتغادر H وOH كجزيء ماء H₂O وتتكون رابطة ببتيدية.'));
  const key=keyHTML([
   [pal.C,'C','carbon','كربون'],
   [pal.H,'H','hydrogen','هيدروجين'],
   [pal.O,'O','oxygen','أكسجين'],
   [pal.N,'N','nitrogen','نيتروجين'],
   ['','R','side chain (Gly = H, Phe = benzyl)','سلسلة جانبية (Gly = H، Phe = بنزيل)']
  ],L);
  ensureBelow(hostEl,note,key,L);

  ensureCalmPanel(hostEl,screenId,L,{
   tip:is3dMode
    ?{en:'Drag to turn the 3D molecule, or follow the guided story.',ar:'اسحب لتدوير الجزيء ثلاثي الأبعاد، أو تابع القصة الموجَّهة.'}
    :{en:'Tap a part of the molecule to see what it is or change it.',ar:'انقر على أي جزء من الجزيء لمعرفة ما هو أو تغييره.'},
   buildRow:(row)=>{
    row.innerHTML='<button type="button" class="btn" data-act="join"></button><button type="button" class="btn" data-act="fold"></button><button type="button" class="btn" data-act="heat"></button>';
    row.querySelector('[data-act="join"]').addEventListener('click',()=>{
     s.foldMode=0;
     s.joined=!s.joined;
     setKitParam(hostEl,screenId,kitRef,'approach',s.joined?100:0);
     if(board)board.refresh();
    });
    row.querySelector('[data-act="fold"]').addEventListener('click',()=>{
     s.foldMode=s.foldMode?0:1;
     if(!s.foldMode){setKitParam(hostEl,screenId,kitRef,'heat',0)}
     if(board)board.close();
    });
    row.querySelector('[data-act="heat"]').addEventListener('click',()=>{
     s.foldMode=1;
     const next=s.heat>.5?0:100;
     setKitParam(hostEl,screenId,kitRef,'heat',next);
     if(board)board.refresh();
    });
   },
   syncRow:(row,lang)=>{
    const bJ=row.querySelector('[data-act="join"]'),bF=row.querySelector('[data-act="fold"]'),bH=row.querySelector('[data-act="heat"]');
    const isJ=s.foldMode===0&&s.joinProg>.85;
    bJ.textContent=isJ?tr(lang,'Separate','فصل'):tr(lang,'Join (H₂O out)','ربط (خروج H₂O)');
    bJ.setAttribute('aria-pressed',String(isJ));
    bF.textContent=s.foldMode?tr(lang,'Dipeptide','ثنائي ببتيد'):tr(lang,'Fold chain','طي السلسلة');
    bF.setAttribute('aria-pressed',String(s.foldMode===1));
    const isH=s.foldMode===1&&s.heat>.5;
    bH.textContent=isH?tr(lang,'Cool','تبريد'):tr(lang,'Heat (denature)','تسخين (تمسُّخ)');
    bH.setAttribute('aria-pressed',String(isH));
   },
   moreTop:(top)=>{
    top.innerHTML='<div class="life-subhead"></div><div class="life-actions"><button type="button" class="btn" data-act="swap"></button></div>';
    top.querySelector('[data-act="swap"]').addEventListener('click',()=>{
     s.foldMode=0;s.order=s.order?0:1;
     if(board)board.refresh();
    });
   },
   syncMoreTop:(top,lang)=>{
    top.querySelector('.life-subhead').textContent=tr(lang,'Dipeptide order (different molecules)','ترتيب ثنائي الببتيد (جزيئان مختلفان)');
    const sw=top.querySelector('[data-act="swap"]');
    sw.textContent=s.order===0?tr(lang,'Switch to Phe-Gly','بدّل إلى Phe-Gly'):tr(lang,'Switch to Gly-Phe','بدّل إلى Gly-Phe');
   },
   info:{
    en:'Key words: amino acid (building block with −NH₂ and −COOH) · condensation (water leaves to join molecules) · peptide bond (amide linkage −CO−NH−) · dipeptide (2 amino acids; Gly-Phe ≠ Phe-Gly) · polypeptide (many amino acids) · denaturing (heat destroys 3D shape, peptide bonds stay). Examples: hemoglobin, keratin, hormones.',
    ar:'مصطلحات أساسية: حمض أميني (وحدة البناء بمجموعتي −NH₂ و−COOH) · تكاثف (مغادرة جزيء ماء لربط الجزيئات) · رابطة ببتيدية (رابطة أميدية −CO−NH−) · ثنائي الببتيد (حمضان أمينيان؛ Gly-Phe ≠ Phe-Gly) · عديد الببتيد (سلسلة أحماض أمينية) · التمسُّخ (الحرارة تدمّر الشكل ثلاثي الأبعاد مع بقاء الروابط الببتيدية). أمثلة: الهيموغلوبين والكيراتين والهرمونات.'
   }
  });
 }

 function draw2d(ctx,v,col,s,P,hi){
  const w=v.w,h=v.h,dark=col.dark,pal=atomPalette(dark),L=lifeLang;
  ctx.fillStyle=col.stage;ctx.fillRect(0,0,w,h);
  const bgTag=dark?'rgba(15,23,42,.82)':'rgba(255,255,255,.88)';

  if(s.foldMode===1){
   /* Folded polypeptide (helix + sheet held by H-bonds) <-> Heat denatured chain */
   const cx=w/2,cy=h*.52,u=s.heat; /* 0 = folded, 1 = denatured */
   const n=14;
   const pts=[];
   for(let i=0;i<n;i++){
    const f=i/(n-1);
    const fx=cx+(f-.5)*Math.min(w*.72,480);
    /* Folded: left half alpha-helix loops, right half beta-sheet zig-zag */
    const foldX=i<7
     ?cx-Math.min(w*.28,175)+i*26+Math.sin(i*1.9)*14
     :cx+20+(i-7)*26;
    const foldY=i<7
     ?cy+Math.cos(i*1.9+s.t*.6)*48
     :cy+((i%2)?-38:38);
    const denX=fx;
    const denY=cy+Math.sin(i*.9+s.t*2.4)*14*u;
    pts.push([foldX*(1-u)+denX*u,foldY*(1-u)+denY*u,i%2===0?'Gly':'Phe']);
   }
   /* Hydrogen bonds (fade & break with heat) */
   if(u<.85){
    ctx.save();
    ctx.strokeStyle=alpha2(pal.O,1-u);ctx.lineWidth=2.5;ctx.setLineDash([5,4]);
    [[0,3],[1,4],[2,5],[3,6],[7,9],[8,10],[9,11],[10,12]].forEach(([a,b])=>{
     ctx.beginPath();ctx.moveTo(pts[a][0],pts[a][1]);ctx.lineTo(pts[b][0],pts[b][1]);ctx.stroke();
    });
    ctx.restore();
   }
   /* Polypeptide backbone (peptide bonds stay intact!) */
   for(let i=0;i<n-1;i++){
    drawBond2D(ctx,pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],pal.N,{w:4.5});
   }
   pts.forEach(([px,py,nm],i)=>{
    drawAtom2D(ctx,px,py,15,nm==='Gly'?'G':'P',nm==='Gly'?pal.C:pal.A,dark);
   });
   /* Heat waves when heated */
   if(u>.25){
    ctx.save();ctx.strokeStyle=alpha2(pal.O,u*.8);ctx.lineWidth=2.5;
    for(let k=-2;k<=2;k++){
     const hx=cx+k*56,hy=h*.84;
     ctx.beginPath();
     for(let j=0;j<=16;j++){
      const yy=hy-j*2.2,xx=hx+Math.sin(j*.7-s.t*6)*6;
      if(j===0)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy);
     }
     ctx.stroke();
    }
    ctx.restore();
   }
   /* Clean labels outside the drawing */
   drawTag2D(ctx,u>.5?tr(L,'Denatured chain (peptide bonds intact)','سلسلة متمسِّخة (الروابط الببتيدية سليمة)'):tr(L,'Helix','لولب'),u>.5?cx:cx-Math.min(w*.22,120),h*.14,u>.5?pal.O:pal.N,bgTag);
   if(u<=.5){
    drawTag2D(ctx,tr(L,'Sheet','صفيحة'),cx+Math.min(w*.22,120),h*.14,pal.A,bgTag);
    drawTag2D(ctx,tr(L,'H-bonds','روابط هيدروجينية'),cx,h*.85,pal.O,bgTag);
   }

   /* 2D interactive picks & heat drag handle */
   if(!is3dMode&&hostEl&&board){
    const ov=ensureOverlay(hostEl);
    if(ov){
     board.syncPicks(ov.svg,[
      {id:'chain',shape:'rect',label:tr(L,'Polypeptide chain','سلسلة عديد الببتيد'),attrs:{x:Math.max(12,cx-210),y:cy-56,width:Math.min(w-24,420),height:52,rx:12},center:{x:cx,y:cy-30}},
      {id:'hbond',shape:'rect',label:tr(L,'Hydrogen bonds and 3D shape','الروابط الهيدروجينية والشكل ثلاثي الأبعاد'),attrs:{x:Math.max(12,cx-190),y:cy+4,width:Math.min(w-24,380),height:66,rx:12},center:{x:cx,y:cy+36}}
     ]);
     const x0=w*.22,x1=w*.78,kx=x0+(x1-x0)*u;
     syncKnob(ov.svg,'prot-drag',{
      x:kx,y:h*.88,axis:'x',color:pal.O,board,tapPart:'hbond',
      min:0,max:100,val:Math.round(u*100),
      label:tr(L,'Drag to heat and denature the protein','اسحب للتسخين وتمسيخ البروتين'),
      valText:u>.5?tr(L,'Heated (denatured)','مسخّن (متمسِّخ)'):tr(L,'Cool (folded)','بارد (مطوي)'),
      onDrag:pt=>{
       const nv=Math.round(Math.max(0,Math.min(1,(pt.x-x0)/(x1-x0)))*100);
       setKitParam(hostEl,screenId,kitRef,'heat',nv);
      },
      onStep:d=>{
       const nv=Math.max(0,Math.min(100,Math.round((P.heat||0)+d*15)));
       setKitParam(hostEl,screenId,kitRef,'heat',nv);
      }
     });
    }
   }
   syncUI(s,P);
   return;
  }

  /* Dipeptide condensation view (Gly-Phe or Phe-Gly) */
  const p=s.joinProg; /* 0 = separate, 1 = joined */
  const cy=h*.54,sc=Math.min(1,Math.min(w/680,h/360));
  const gap=(1-p)*Math.min(130,w*.18);
  const cx=w/2;
  const xL=cx-gap/2-74*sc,xR=cx+gap/2+74*sc;
  const bondL=xL+52*sc,bondR=xR-52*sc;

  /* Draw amino acid helper: NH2 - CH(R) - CO(OH) */
  function drawAA(ax,kind,isLeft){
   const nX=ax-48*sc,cX=ax,coX=ax+48*sc;
   /* Main backbone bonds */
   drawBond2D(ctx,nX,cy,cX,cy,pal.C,{w:3*sc});
   drawBond2D(ctx,cX,cy,coX,cy,pal.C,{w:3*sc});
   /* C=O double bond upwards */
   drawBond2D(ctx,coX,cy,coX,cy-46*sc,pal.O,{w:2.6*sc,double:true});
   drawAtom2D(ctx,coX,cy-46*sc,13*sc,'O',pal.O,dark);
   /* Free NH2 on left AA or COOH on right AA */
   if(isLeft){
    drawBond2D(ctx,nX,cy,nX-34*sc,cy-22*sc,pal.Hline,{w:2.2*sc});
    drawBond2D(ctx,nX,cy,nX-34*sc,cy+22*sc,pal.Hline,{w:2.2*sc});
    drawAtom2D(ctx,nX-34*sc,cy-22*sc,10*sc,'H',pal.H,dark);
    drawAtom2D(ctx,nX-34*sc,cy+22*sc,10*sc,'H',pal.H,dark);
   }else{
    drawBond2D(ctx,coX,cy,coX+38*sc,cy+18*sc,pal.O,{w:2.4*sc});
    drawBond2D(ctx,coX+38*sc,cy+18*sc,coX+62*sc,cy+8*sc,pal.Hline,{w:2.2*sc});
    drawAtom2D(ctx,coX+38*sc,cy+18*sc,12*sc,'O',pal.O,dark);
    drawAtom2D(ctx,coX+62*sc,cy+8*sc,10*sc,'H',pal.H,dark);
    /* Remaining H on N */
    drawBond2D(ctx,nX,cy,nX,cy+40*sc,pal.Hline,{w:2.2*sc});
    drawAtom2D(ctx,nX,cy+40*sc,10*sc,'H',pal.H,dark);
   }
   /* Side chain R downwards from alpha-carbon */
   if(kind==='Gly'){
    drawBond2D(ctx,cX,cy,cX,cy+46*sc,pal.Hline,{w:2.4*sc});
    drawAtom2D(ctx,cX,cy+46*sc,11*sc,'H',pal.H,dark);
   }else{
    /* Phe: CH2 + benzene hexagon */
    const rY=cy+38*sc,hxY=cy+78*sc,hr=24*sc;
    drawBond2D(ctx,cX,cy,cX,rY,pal.C,{w:2.8*sc});
    drawBond2D(ctx,cX,rY,cX,hxY-hr,pal.C,{w:2.6*sc});
    ctx.save();ctx.strokeStyle=pal.A;ctx.lineWidth=2.6*sc;
    ctx.beginPath();
    for(let k=0;k<6;k++){
     const a=-Math.PI/2+k*TAU/6,px=cX+Math.cos(a)*hr,py=hxY+Math.sin(a)*hr;
     if(k===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
    }
    ctx.closePath();ctx.stroke();
    ctx.beginPath();ctx.arc(cX,hxY,hr*.52,0,TAU);ctx.strokeStyle=alpha2(pal.A,.65);ctx.lineWidth=1.8*sc;ctx.stroke();
    ctx.restore();
    drawAtom2D(ctx,cX,rY,11*sc,'C',pal.C,dark);
   }
   /* Backbone atoms */
   drawAtom2D(ctx,nX,cy,14*sc,'N',pal.N,dark);
   drawAtom2D(ctx,cX,cy,14*sc,'C',pal.C,dark);
   drawAtom2D(ctx,coX,cy,14*sc,'C',pal.C,dark);
   /* Name tag above AA */
   const lbl=kind==='Gly'?tr(L,'Glycine (Gly)','غلايسين (Gly)'):tr(L,'Phenylalanine (Phe)','فينيل ألانين (Phe)');
   drawTag2D(ctx,lbl,cX,cy-84*sc,kind==='Gly'?col.ink:pal.A,bgTag);
  }

  /* Peptide bond forming between C=O of left AA and N of right AA */
  if(p>.55){
   const a=(p-.55)/.45;
   ctx.save();ctx.globalAlpha=a;
   drawBond2D(ctx,xL+48*sc,cy,xR-48*sc,cy,pal.O,{w:5.5*sc});
   drawTag2D(ctx,tr(L,'Peptide bond','رابطة ببتيدية'),cx,cy+52*sc,pal.O,bgTag);
   ctx.restore();
  }

  drawAA(xL,leftAA(s),true);
  drawAA(xR,rightAA(s),false);

  /* Reacting OH (from left COOH) and H (from right NH2) -> glow & leave upwards as H2O */
  const leaveT=Math.max(0,(p-.45)/.55);
  const wY=cy-leaveT*Math.min(110,h*.28);
  const ox=(xL+84*sc)*(1-leaveT)+(cx)*leaveT;
  const hx1=(xL+108*sc)*(1-leaveT)+(cx-18*sc)*leaveT;
  const hx2=(xR-84*sc)*(1-leaveT)+(cx+18*sc)*leaveT;
  const glowCol=pal.O;
  if(leaveT<.15){
   drawBond2D(ctx,xL+48*sc,cy,ox,cy,pal.O,{w:2.4*sc});
   drawBond2D(ctx,ox,cy,hx1,cy+10*sc,pal.Hline,{w:2*sc});
   drawBond2D(ctx,xR-48*sc,cy,hx2,cy,pal.Hline,{w:2*sc});
  }else{
   drawBond2D(ctx,ox,wY,hx1,wY+14*sc,pal.Hline,{w:2.2*sc});
   drawBond2D(ctx,ox,wY,hx2,wY+14*sc,pal.Hline,{w:2.2*sc});
  }
  drawAtom2D(ctx,ox,wY,12*sc,'O',pal.O,dark,{glow:glowCol});
  drawAtom2D(ctx,hx1,wY+(leaveT<.15?10*sc:14*sc),9.5*sc,'H',pal.H,dark,{glow:glowCol});
  drawAtom2D(ctx,hx2,wY+(leaveT<.15?0:14*sc),9.5*sc,'H',pal.H,dark,{glow:glowCol});
  drawTag2D(ctx,leaveT>.55?tr(L,'H₂O leaves','خروج H₂O'):tr(L,'OH + H','OH + H'),cx,wY-30*sc,pal.O,bgTag);

  /* 2D interactive tap targets & drag handle */
  if(!is3dMode&&hostEl&&board){
   const ov=ensureOverlay(hostEl);
   if(ov){
    board.syncPicks(ov.svg,[
     {id:'aa1',shape:'rect',label:tr(L,`Left amino acid (${leftAA(s)})`,`الحمض الأميني الأيسر (${leftAA(s)})`),attrs:{x:Math.max(4,xL-76*sc),y:cy-64*sc,width:128*sc,height:142*sc,rx:12},center:{x:xL,y:cy}},
     {id:'aa2',shape:'rect',label:tr(L,`Right amino acid (${rightAA(s)})`,`الحمض الأميني الأيمن (${rightAA(s)})`),attrs:{x:xR-52*sc,y:cy-64*sc,width:128*sc,height:142*sc,rx:12},center:{x:xR,y:cy}},
     {id:'leave',shape:'circle',label:tr(L,'H and OH leaving as water','ذرة H ومجموعة OH تغادران كجزيء ماء'),attrs:{cx:cx,cy:wY,r:Math.max(26,34*sc)},center:{x:cx,y:wY}},
     {id:'peptide',shape:'rect',label:tr(L,'Peptide bond','الرابطة الببتيدية'),attrs:{x:cx-36*sc,y:cy-16*sc,width:72*sc,height:64*sc,rx:10},center:{x:cx,y:cy+10}}
    ]);
    const xStart=w*.74,xEnd=w*.54;
    const kx=xStart-(xStart-xEnd)*p;
    syncKnob(ov.svg,'prot-drag',{
     x:kx,y:h*.88,axis:'x',color:pal.N,board,tapPart:'aa2',
     min:0,max:100,val:Math.round(p*100),
     label:tr(L,'Drag amino acid 2 left to form the peptide bond','اسحب الحمض الأميني الثاني يسارًا لتكوين الرابطة الببتيدية'),
     valText:p>.85?tr(L,'Joined (H₂O released)','مترابطان (خروج ماء)'):tr(L,'Separate amino acids','حمضان أمينيان منفصلان'),
     onDrag:pt=>{
      const frac=Math.max(0,Math.min(1,(xStart-pt.x)/(xStart-xEnd)));
      s.joined=frac>.9;
      setKitParam(hostEl,screenId,kitRef,'approach',Math.round(frac*100));
     },
     onStep:d=>{
      const nv=Math.max(0,Math.min(100,Math.round((P.approach||0)+d*20)));
      s.joined=nv>=90;
      setKitParam(hostEl,screenId,kitRef,'approach',nv);
     }
    });
   }
  }
  syncUI(s,P);
 }

 const three=is3dMode?{
  look:{floor:false,sky:false},
  build(TH,sc){
   mkLights3D(TH,sc);
   const gDipep=new TH.Group(),gFold=new TH.Group();
   sc.add(gDipep,gFold);
   /* Dipeptide: 2 AA groups + leaving water + peptide bond cylinder */
   const mkAA3=(hasRing)=>{
    const g=new TH.Group();
    const n=mkSphere3D(TH,.38,CPK3.N);n.position.set(-1.1,0,0);
    const ca=mkSphere3D(TH,.4,CPK3.C);ca.position.set(0,0,0);
    const co=mkSphere3D(TH,.4,CPK3.C);co.position.set(1.1,0,0);
    const oTop=mkSphere3D(TH,.36,CPK3.O);oTop.position.set(1.1,1.0,0);
    const b1=mkCyl3D(TH,.1,CPK3.C);placeBond3D(TH,b1,[-1.1,0,0],[0,0,0]);
    const b2=mkCyl3D(TH,.1,CPK3.C);placeBond3D(TH,b2,[0,0,0],[1.1,0,0]);
    const b3=mkCyl3D(TH,.09,CPK3.O);placeBond3D(TH,b3,[1.1,0,0],[1.1,1.0,0]);
    const hN=mkSphere3D(TH,.24,CPK3.H);hN.position.set(-1.7,.55,.3);
    const bhN=mkCyl3D(TH,.07,CPK3.H);placeBond3D(TH,bhN,[-1.1,0,0],[-1.7,.55,.3]);
    g.add(n,ca,co,oTop,b1,b2,b3,hN,bhN);
    /* Side chain container for Gly vs Phe */
    const rGly=new TH.Group(),rPhe=new TH.Group();
    const hR=mkSphere3D(TH,.26,CPK3.H);hR.position.set(0,-0.9,0);
    const bR=mkCyl3D(TH,.08,CPK3.H);placeBond3D(TH,bR,[0,0,0],[0,-0.9,0]);
    rGly.add(hR,bR);
    const ch2=mkSphere3D(TH,.34,CPK3.C);ch2.position.set(0,-0.95,0);
    const bCh=mkCyl3D(TH,.09,CPK3.C);placeBond3D(TH,bCh,[0,0,0],[0,-0.95,0]);
    rPhe.add(ch2,bCh);
    for(let k=0;k<6;k++){
     const a=k*TAU/6,px=Math.sin(a)*.78,py=-2.1+Math.cos(a)*.78;
     const rc=mkSphere3D(TH,.28,CPK3.A);rc.position.set(px,py,0);rPhe.add(rc);
     const a2=(k+1)*TAU/6;
     const rb=mkCyl3D(TH,.08,CPK3.A);placeBond3D(TH,rb,[px,py,0],[Math.sin(a2)*.78,-2.1+Math.cos(a2)*.78,0]);rPhe.add(rb);
    }
    const bLink=mkCyl3D(TH,.09,CPK3.C);placeBond3D(TH,bLink,[0,-0.95,0],[0,-1.32,0]);rPhe.add(bLink);
    g.add(rGly,rPhe);
    g.userData={rGly,rPhe};
    return g;
   };
   const aaL=mkAA3(),aaR=mkAA3();
   const pepBond=mkCyl3D(TH,.13,CPK3.O);
   const water=new TH.Group();
   const wO=mkSphere3D(TH,.35,CPK3.O),wH1=mkSphere3D(TH,.23,CPK3.H),wH2=mkSphere3D(TH,.23,CPK3.H);
   wH1.position.set(-.48,-.32,0);wH2.position.set(.48,-.32,0);
   const wb1=mkCyl3D(TH,.07,CPK3.H),wb2=mkCyl3D(TH,.07,CPK3.H);
   placeBond3D(TH,wb1,[0,0,0],[-.48,-.32,0]);placeBond3D(TH,wb2,[0,0,0],[.48,-.32,0]);
   water.add(wO,wH1,wH2,wb1,wb2);
   gDipep.add(aaL,aaR,pepBond,water);

   /* Folded polypeptide (18 residues in helix + sheet) */
   const beads=[],bonds=[],hbonds=[];
   for(let i=0;i<18;i++){
    const sp=mkSphere3D(TH,.36,i%3===0?CPK3.N:i%3===1?CPK3.C:CPK3.A);
    gFold.add(sp);beads.push(sp);
    if(i>0){const b=mkCyl3D(TH,.1,CPK3.C);gFold.add(b);bonds.push(b)}
   }
   for(let i=0;i<10;i++){
    const hb=mkCyl3D(TH,.05,CPK3.O);hb.material.transparent=true;
    gFold.add(hb);hbonds.push(hb);
   }
   G3={gDipep,gFold,aaL,aaR,pepBond,water,beads,bonds,hbonds};
  },
  update(TH,s,P){
   const T3=G3;if(!T3)return;
   T3.gDipep.visible=s.foldMode===0;
   T3.gFold.visible=s.foldMode===1;
   if(s.foldMode===0){
    const p=s.joinProg,sep=1.15+(1-p)*1.8;
    T3.aaL.position.set(-sep-1.05,0,0);
    T3.aaR.position.set(sep+1.05,0,0);
    T3.aaL.userData.rGly.visible=s.order===0;T3.aaL.userData.rPhe.visible=s.order===1;
    T3.aaR.userData.rGly.visible=s.order===1;T3.aaR.userData.rPhe.visible=s.order===0;
    T3.pepBond.visible=p>.55;
    if(T3.pepBond.visible)placeBond3D(TH,T3.pepBond,[-sep+.05,0,0],[sep-.05,0,0]);
    const lv=Math.max(0,(p-.45)/.55);
    T3.water.position.set(0,lv*2.4,lv*.4);
    T3.water.rotation.y=s.t*.9;
    T3.gDipep.rotation.y=Math.sin(s.t*.35)*.18;
   }else{
    const u=s.heat,pts=[];
    for(let i=0;i<18;i++){
     const f=i/17;
     let fx,fy,fz;
     if(i<10){
      const ang=i*1.15+s.t*.35;
      fx=-3.6+i*.42;fy=Math.cos(ang)*1.25;fz=Math.sin(ang)*1.25;
     }else{
      const k=i-10;
      fx=0.6+k*.48;fy=(k%2?.8:-.8);fz=Math.sin(k*.6)*.45;
     }
     const dx=-4.2+f*8.4,dy=Math.sin(i*.9+s.t*3)*0.45*u,dz=Math.cos(i*.7+s.t*2)*0.35*u;
     const px=fx*(1-u)+dx*u,py=fy*(1-u)+dy*u,pz=fz*(1-u)+dz*u;
     pts.push([px,py,pz]);
     T3.beads[i].position.set(px,py,pz);
    }
    for(let i=0;i<T3.bonds.length;i++)placeBond3D(TH,T3.bonds[i],pts[i],pts[i+1]);
    const hPairs=[[0,3],[1,4],[2,5],[3,6],[4,7],[5,8],[10,12],[11,13],[12,14],[13,15]];
    hPairs.forEach(([a,b],idx)=>{
     const hb=T3.hbonds[idx];
     hb.visible=u<.75;
     if(hb.visible){hb.material.opacity=1-u*1.2;placeBond3D(TH,hb,pts[a],pts[b])}
    });
    T3.gFold.rotation.y=s.t*.22;
   }
   syncUI(s,P);
  },
  observer:()=>({pos:[0,1.6,9.5],look:[0,-0.3,0]}),
  zoom:()=>({pos:[0,0.8,5.0],look:[0,0,0]}),
  ride:(s)=>({pos:[Math.cos(s.t*.5)*4.2,1.2,Math.sin(s.t*.5)*4.2],look:[0,0,0]})
 }:null;

 function getCardSpec(partId,L){
  const s=kitRef.state;
  const setOrder=(leftKind,rightKind)=>{
   if(leftKind)s.order=leftKind==='Gly'?0:1;
   if(rightKind)s.order=rightKind==='Phe'?0:1;
   s.foldMode=0;
  };
  if(partId==='aa1'){
   const cur=leftAA(s);
   return {
    title:cur==='Gly'?tr(L,'Left amino acid: Glycine (Gly)','الحمض الأميني الأيسر: غلايسين (Gly)'):tr(L,'Left amino acid: Phenylalanine (Phe)','الحمض الأميني الأيسر: فينيل ألانين (Phe)'),
    means:tr(L,'An amino acid has an amino group (−NH₂), a carboxyl group (−COOH) and a side chain. Swapping order changes the molecule: Gly-Phe and Phe-Gly are different molecules.','يتكوّن الحمض الأميني من مجموعة أمين (−NH₂) ومجموعة كربوكسيل (−COOH) وسلسلة جانبية. تبديل الترتيب يغيّر الجزيء: Gly-Phe وPhe-Gly جزيئان مختلفان.'),
    kind:tr(L,`Current order: ${currentDipep(s)}`,`الترتيب الحالي: ${currentDipep(s)}`),
    choices:[
     {label:'Gly',active:cur==='Gly',act:()=>setOrder('Gly',null)},
     {label:'Phe',active:cur==='Phe',act:()=>setOrder('Phe',null)}
    ]
   };
  }
  if(partId==='aa2'){
   const cur=rightAA(s);
   return {
    title:cur==='Phe'?tr(L,'Right amino acid: Phenylalanine (Phe)','الحمض الأميني الأيمن: فينيل ألانين (Phe)'):tr(L,'Right amino acid: Glycine (Gly)','الحمض الأميني الأيمن: غلايسين (Gly)'),
    means:tr(L,'Two amino acids joined together make a dipeptide. Gly-Phe and Phe-Gly have different atoms at their free ends.','ارتباط حمضين أمينيين يُكوِّن ثنائي الببتيد. يختلف Gly-Phe عن Phe-Gly لأن طرفيهما الحرَّين مختلفان.'),
    kind:tr(L,`Current order: ${currentDipep(s)}`,`الترتيب الحالي: ${currentDipep(s)}`),
    choices:[
     {label:'Phe',active:cur==='Phe',act:()=>setOrder(null,'Phe')},
     {label:'Gly',active:cur==='Gly',act:()=>setOrder(null,'Gly')}
    ]
   };
  }
  if(partId==='leave'){
   const joined=s.joinProg>.85;
   return {
    title:tr(L,'H and OH leaving as water (H₂O)','ذرة H ومجموعة OH تغادران كجزيء ماء (H₂O)'),
    means:tr(L,'These leave as a water molecule: this is a condensation reaction, which joins two amino acids into a dipeptide.','تغادران معًا على شكل جزيء ماء (H₂O): هذا هو تفاعل التكاثف الذي يربط حمضين أمينيين لتكوين ثنائي الببتيد.'),
    choices:[
     {label:tr(L,'Join (condensation)','ربط (تكاثف)'),active:joined,act:()=>{s.joined=true;setKitParam(hostEl,screenId,kitRef,'approach',100)}},
     {label:tr(L,'Separate','فصل'),active:!joined,act:()=>{s.joined=false;setKitParam(hostEl,screenId,kitRef,'approach',0)}}
    ]
   };
  }
  if(partId==='peptide'){
   return {
    title:tr(L,'Peptide bond (−CO−NH−)','الرابطة الببتيدية (−CO−NH−)'),
    means:tr(L,'An amide linkage formed between two amino acids when a water molecule leaves. Many amino acids linked this way form a polypeptide.','رابطة أميدية تتكوّن بين حمضين أمينيين عند مغادرة جزيء ماء. ارتباط العديد من الأحماض الأمينية يُكوِّن عديد الببتيد.'),
    kind:s.joinProg>.85?tr(L,'Formed!','متكوِّنة!'):tr(L,'Not formed yet','لم تتكوّن بعد')
   };
  }
  if(partId==='chain'){
   return {
    title:tr(L,'Polypeptide chain','سلسلة عديد الببتيد'),
    means:tr(L,'Many amino acids linked by peptide bonds. Examples of proteins: hemoglobin, keratin and hormones. Denaturing keeps this chain order intact.','العديد من الأحماض الأمينية مرتبطة بروابط ببتيدية. من أمثلة البروتينات: الهيموغلوبين والكيراتين والهرمونات. التمسُّخ يُبقي ترتيب السلسلة سليمًا.'),
    choices:[{label:tr(L,'View dipeptide','عرض ثنائي الببتيد'),active:false,act:()=>{s.foldMode=0;board.close()}}]
   };
  }
  if(partId==='hbond'){
   const den=s.heat>.5;
   return {
    title:tr(L,'Hydrogen bonds & 3D shape','الروابط الهيدروجينية والشكل ثلاثي الأبعاد'),
    means:tr(L,'Hydrogen bonds fold the polypeptide into a helix and sheet. Denaturing (for example by heat) destroys this 3D shape and the protein stops working.','تطوي الروابط الهيدروجينية عديد الببتيد إلى لولب وصفيحة. التمسُّخ (بالحرارة مثلًا) يدمّر هذا الشكل فيتوقف البروتين عن العمل.'),
    choices:[
     {label:tr(L,'Folded (cool)','مطوي (بارد)'),active:!den,act:()=>setKitParam(hostEl,screenId,kitRef,'heat',0)},
     {label:tr(L,'Denatured (heat)','متمسِّخ (حرارة)'),active:den,act:()=>setKitParam(hostEl,screenId,kitRef,'heat',100)}
    ]
   };
  }
  return null;
 }

 const beats=[
  {label:{en:'Two amino acids',ar:'حمضان أمينيان'},caption:{en:'Amino acids are the building blocks of proteins. Each has −NH₂ and −COOH. Tap or drag them together to react.',ar:'الأحماض الأمينية هي وحدات بناء البروتينات، ولكلٍّ منها −NH₂ و−COOH. اسحبهما معًا أو اضغط ربط للتفاعل.'},set:{approach:0,heat:0},act:'sep',cam:'observer',play:true},
  {label:{en:'Condensation & peptide bond',ar:'التكاثف والرابطة الببتيدية'},caption:{en:'H and OH leave as a water molecule (H₂O) in a condensation reaction, forming a peptide bond (an amide linkage).',ar:'تغادر H وOH على شكل جزيء ماء (H₂O) في تفاعل تكاثف، فتتكوّن رابطة ببتيدية (رابطة أميدية).'},set:{approach:100,heat:0},act:'join',cam:'zoom',play:true},
  {label:{en:'Gly-Phe vs Phe-Gly',ar:'Gly-Phe مقابل Phe-Gly'},caption:{en:'Order matters: Gly-Phe and Phe-Gly are two different dipeptide molecules with different free ends.',ar:'الترتيب مهم: Gly-Phe وPhe-Gly جزيئان مختلفان من ثنائي الببتيد لاختلاف طرفيهما الحرَّين.'},set:{approach:100,heat:0},act:'swap',cam:'observer',play:true},
  {label:{en:'Folded 3D protein',ar:'بروتين مطوي ثلاثي الأبعاد'},caption:{en:'Many amino acids form a polypeptide that folds into a helix and sheet held by hydrogen bonds (such as hemoglobin, keratin, hormones).',ar:'ترتبط أحماض أمينية كثيرة لتكوين عديد ببتيد ينطوي إلى لولب وصفيحة تثبّتها روابط هيدروجينية (مثل الهيموغلوبين والكيراتين والهرمونات).'},set:{approach:100,heat:0},act:'fold',cam:'observer',play:true},
  {label:{en:'Heat & denaturing',ar:'الحرارة والتمسُّخ'},caption:{en:'Heating breaks hydrogen bonds (denaturing): the 3D shape unfolds and the protein stops working, while peptide bonds stay intact.',ar:'التسخين يكسر الروابط الهيدروجينية (التمسُّخ): ينفتح الشكل ثلاثي الأبعاد ويتوقف البروتين عن العمل، بينما تبقى الروابط الببتيدية سليمة.'},set:{approach:100,heat:100},act:'denat',cam:'observer',play:true}
 ];

 const mod={
  init:initState,step,readout,draw2d,three,
  onParam(id,v,s){
   if(id==='approach'){s.foldMode=0;s.joined=v>=90}
   if(id==='heat'&&v>10){s.foldMode=1}
  },
  act(name,s){
   if(name==='sep'){s.foldMode=0;s.joined=false;s.joinProg=0;s.order=0}
   if(name==='join'){s.foldMode=0;s.joined=true;s.order=0}
   if(name==='swap'){s.foldMode=0;s.joined=true;s.order=1}
   if(name==='fold'){s.foldMode=1;s.heat=0}
   if(name==='denat'){s.foldMode=1;s.heat=1}
   if(board)board.close();
  }
 };

 function mount(){
  hostEl=$(hostId);if(!hostEl)return null;
  kitRef=SimKit.mount(hostEl,{
   id:screenId,no3d:!is3dMode,lang:lifeLang,
   title:SCREEN_TITLES[screenId],
   alt:{en:'Proteins condensation, folding and denaturing',ar:'تكاثف البروتينات وطيّها وتمسُّخها'},
   params:[
    {id:'approach',label:{en:'Approach',ar:'الاقتراب'},min:0,max:100,step:5,value:0,unit:'%'},
    {id:'heat',label:{en:'Heat',ar:'الحرارة'},min:0,max:100,step:5,value:0,unit:'%'}
   ],
   beats:is3dMode?beats:[],module:mod
  });
  kitRef.act=name=>{mod.act(name,kitRef.state,kitRef.P)};
  if(!is3dMode)board=createTapBoard(screenId,hostEl,getCardSpec);
  wireLangSync(hostEl,kitRef);
  KITS[screenId]=kitRef;
  window[is3dMode?'__lfProt3d':'__lfProt']=kitRef;
  return kitRef;
 }
 return {mount};
}

/* =========================================================
   2. ENZYMES (3D: #enz3d, 2D: #enz)
   ========================================================= */
function makeEnzymesModule(is3dMode){
 const screenId=is3dMode?'enz3d':'enz';
 const hostId='#p-'+screenId;
 let hostEl=null,kitRef=null,board=null,G3=null;

 function initState(){
  return {t:0,prog:0,running:false,withEnz:true,heat:0,sndSplit:false};
 }
 function step(dt,P,s,snd){
  s.t+=dt;
  const tgtHeat=(P.heat||0)/100;
  s.heat+=(tgtHeat-s.heat)*Math.min(1,dt*5);
  if(s.running){
   const speed=s.withEnz&&s.heat<.5?.52:.22;
   s.prog=Math.min(1,s.prog+dt*speed);
   if(s.heat>=.5&&s.withEnz&&s.prog>.42){
    /* Denatured: substrate bounces off active site */
    s.prog=.38;s.running=false;
   }
   if(s.prog>.68&&!s.sndSplit&&!(s.heat>=.5&&s.withEnz)){
    s.sndSplit=true;snd&&snd.blip(660,.09,.05);
   }
   if(s.prog>=1)s.running=false;
  }else{
   const pv=(P.progress||0)/100;
   if(Math.abs(pv-s.prog)>.02&&!s.running)s.prog+=(pv-s.prog)*Math.min(1,dt*8);
  }
 }

 function readout(s,P,L){
  const den=s.heat>=.5;
  return [
   roRow('Active site','الموقع النشط',!s.withEnz?'No enzyme present':den?'Denatured (substrate cannot fit)':'Intact (substrate fits)',!s.withEnz?'لا يوجد إنزيم':den?'متمسِّخ (الركيزة لا تتطابق)':'سليم (الركيزة تتطابق)',L),
   roRow('Activation energy','طاقة التنشيط',s.withEnz&&!den?'Lowered by enzyme':'High barrier (no working enzyme)',s.withEnz&&!den?'منخفضة بفضل الإنزيم':'حاجز مرتفع (دون إنزيم فعّال)',L),
   roRow('Start & end energy','طاقة البداية والنهاية','Stay the same','تبقى كما هي دون تغيير',L)
  ];
 }

 function syncUI(s,P){
  if(!hostEl)return;
  const L=lifeLang,pal=atomPalette(isDark()),den=s.heat>=.5;
  const note=!s.withEnz
   ?tr(L,'Without an enzyme, the activation energy hill is high. Notice the start and end energies stay the same.','من دون إنزيم يكون حاجز طاقة التنشيط مرتفعًا. لاحظ أن طاقة البداية وطاقة النهاية تبقيان كما هما.')
   :den
    ?tr(L,'Heat denatures the enzyme: its active site changes shape so the substrate no longer fits and the reaction stops.','تُمسِّخ الحرارة الإنزيم: يتغيّر شكل الموقع النشط فلا تعود الركيزة تتطابق معه ويتوقف التفاعل.')
    :tr(L,'The substrate fits the active site and splits. The enzyme lowers the activation energy while start and end energies stay the same.','تتطابق الركيزة مع الموقع النشط وتنقسم. يخفض الإنزيم طاقة التنشيط بينما تبقى طاقتا البداية والنهاية كما هما.');
  const key=keyHTML([
   [pal.N,'E','enzyme (protein catalyst)','إنزيم (محفِّز بروتيني)'],
   [pal.A,'S','substrate (fits active site)','ركيزة (تتطابق مع الموقع النشط)'],
   [pal.O,'Ea','activation energy','طاقة التنشيط']
  ],L);
  ensureBelow(hostEl,note,key,L);

  ensureCalmPanel(hostEl,screenId,L,{
   tip:is3dMode
    ?{en:'Drag to inspect the 3D active site, or press Run reaction.',ar:'اسحب لمعاينة الموقع النشط ثلاثي الأبعاد، أو اضغط تشغيل التفاعل.'}
    :{en:'Tap a part of the enzyme or energy diagram to see what it is or change it.',ar:'انقر على أي جزء من الإنزيم أو مخطط الطاقة لمعرفة ما هو أو تغييره.'},
   buildRow:(row)=>{
    row.innerHTML='<button type="button" class="btn" data-act="run"></button><button type="button" class="btn" data-act="enz"></button><button type="button" class="btn" data-act="heat"></button>';
    row.querySelector('[data-act="run"]').addEventListener('click',()=>{
     if(s.prog>=.95){s.prog=0;s.sndSplit=false;setKitParam(hostEl,screenId,kitRef,'progress',0)}
     s.running=true;
    });
    row.querySelector('[data-act="enz"]').addEventListener('click',()=>{
     s.withEnz=!s.withEnz;s.prog=0;s.running=false;s.sndSplit=false;
     setKitParam(hostEl,screenId,kitRef,'progress',0);
     if(board)board.refresh();
    });
    row.querySelector('[data-act="heat"]').addEventListener('click',()=>{
     const nv=s.heat>=.5?0:100;
     s.withEnz=true;s.prog=0;s.running=false;
     setKitParam(hostEl,screenId,kitRef,'heat',nv);
     setKitParam(hostEl,screenId,kitRef,'progress',0);
     if(board)board.refresh();
    });
   },
   syncRow:(row,lang)=>{
    const bR=row.querySelector('[data-act="run"]'),bE=row.querySelector('[data-act="enz"]'),bH=row.querySelector('[data-act="heat"]');
    bR.textContent=s.prog>=.95?tr(lang,'Reset substrate','إعادة الركيزة'):tr(lang,'Run reaction','تشغيل التفاعل');
    bE.textContent=s.withEnz?tr(lang,'With enzyme','بوجود إنزيم'):tr(lang,'No enzyme','بدون إنزيم');
    bE.setAttribute('aria-pressed',String(s.withEnz));
    const isH=s.heat>=.5;
    bH.textContent=isH?tr(lang,'Cool enzyme','تبريد الإنزيم'):tr(lang,'Heat (denature)','تسخين (تمسُّخ)');
    bH.setAttribute('aria-pressed',String(isH));
   },
   info:{
    en:'Key words: enzyme (protein that speeds up a reaction) · substrate (reactant that binds the enzyme) · active site (pocket where the substrate fits) · activation energy (energy barrier lowered by the enzyme; start & end energies stay the same) · denaturing (heat destroys the active site).',
    ar:'مصطلحات أساسية: إنزيم (بروتين يسرّع التفاعل) · ركيزة (المادة المتفاعلة التي ترتبط بالإنزيم) · الموقع النشط (التجويف الذي تتطابق فيه الركيزة) · طاقة التنشيط (حاجز الطاقة الذي يخفضه الإنزيم مع بقاء طاقتي البداية والنهاية كما هما) · التمسُّخ (الحرارة تدمّر شكل الموقع النشط).'
   }
  });
 }

 function draw2d(ctx,v,col,s,P){
  const w=v.w,h=v.h,dark=col.dark,pal=atomPalette(dark),L=lifeLang;
  ctx.fillStyle=col.stage;ctx.fillRect(0,0,w,h);
  const bgTag=dark?'rgba(15,23,42,.82)':'rgba(255,255,255,.88)';
  const den=s.heat,p=s.prog;

  /* Split flat canvas cleanly: left = Enzyme + Active site + Substrate, right = Energy diagram */
  const narrow=w<540;
  const enzCx=narrow?w*.5:w*.29,enzCy=narrow?h*.30:h*.55;
  const sc=narrow?Math.min(w/420,h/520):Math.min(w/760,h/380);

  /* Enzyme body with active site notch */
  const eR=74*sc;
  if(s.withEnz){
   ctx.save();
   ctx.fillStyle=alpha2(den>.5?pal.O:pal.N,dark?.32:.18);
   ctx.strokeStyle=den>.5?pal.O:pal.N;ctx.lineWidth=3.5;
   ctx.beginPath();
   /* Rounded enzyme shape with a wedge/square notch on top that warps when denatured */
   const nw=34*sc*(1+den*.55),nd=36*sc*(1-den*.72);
   ctx.arc(enzCx,enzCy,eR,.25*Math.PI,1.25*Math.PI);
   ctx.lineTo(enzCx-nw,enzCy-eR*.62);
   ctx.lineTo(enzCx-nw*.45,enzCy-eR*.62+nd);
   ctx.lineTo(enzCx+nw*.45,enzCy-eR*.62+nd*(1-den*.5));
   ctx.lineTo(enzCx+nw,enzCy-eR*.62);
   ctx.arc(enzCx,enzCy,eR,-0.25*Math.PI,.25*Math.PI);
   ctx.closePath();
   ctx.fill();ctx.stroke();
   ctx.restore();
   drawTag2D(ctx,den>.5?tr(L,'Denatured enzyme','إنزيم متمسِّخ'):tr(L,'Enzyme','إنزيم'),enzCx,enzCy+eR*.45,den>.5?pal.O:pal.N,bgTag);
   drawTag2D(ctx,tr(L,'Active site','الموقع النشط'),enzCx,enzCy-eR*.14,col.ink,bgTag);
  }else{
   ctx.save();ctx.strokeStyle=col.line;ctx.setLineDash([6,5]);ctx.lineWidth=2;
   ctx.beginPath();ctx.arc(enzCx,enzCy,eR*.85,0,TAU);ctx.stroke();ctx.restore();
   drawTag2D(ctx,tr(L,'No enzyme','بدون إنزيم'),enzCx,enzCy,col.muted,bgTag);
  }

  /* Substrate -> enters active site -> splits into 2 products */
  const docked=Math.min(1,p*2.2);
  const split=Math.max(0,(p-.55)/.45);
  const blocked=s.withEnz&&den>.5;
  const subY=enzCy-eR-42*sc+(blocked?Math.min(.4,docked)*42*sc:docked*54*sc)-split*46*sc;
  const sepX=blocked?0:split*48*sc;
  /* Left half of substrate (green) */
  ctx.save();
  ctx.fillStyle=pal.A;ctx.strokeStyle=dark?'#0f172a':'#fff';ctx.lineWidth=2;
  ctx.beginPath();
  ctx.moveTo(enzCx-sepX-32*sc,subY-16*sc);
  ctx.lineTo(enzCx-sepX-2*sc,subY-16*sc);
  ctx.lineTo(enzCx-sepX-2*sc,subY+16*sc);
  ctx.lineTo(enzCx-sepX-20*sc,subY+16*sc);
  ctx.closePath();ctx.fill();ctx.stroke();
  /* Right half of substrate (amber) */
  ctx.fillStyle=pal.P;
  ctx.beginPath();
  ctx.moveTo(enzCx+sepX+2*sc,subY-16*sc);
  ctx.lineTo(enzCx+sepX+32*sc,subY-16*sc);
  ctx.lineTo(enzCx+sepX+20*sc,subY+16*sc);
  ctx.lineTo(enzCx+sepX+2*sc,subY+16*sc);
  ctx.closePath();ctx.fill();ctx.stroke();
  ctx.restore();
  drawTag2D(ctx,split>.3?tr(L,'Products','نواتج'):tr(L,'Substrate','ركيزة'),enzCx,subY-30*sc,pal.A,bgTag);
  if(blocked&&p>.25){
   drawTag2D(ctx,tr(L,'Does not fit!','لا تتطابق!'),enzCx,enzCy-eR-10*sc,pal.O,bgTag);
  }

  /* Right half: Qualitative Energy vs Reaction Progress diagram (NO invented numbers!) */
  const gx=narrow?w*.12:w*.56,gy=narrow?h*.58:h*.14;
  const gw=narrow?w*.76:w*.38,gh=narrow?h*.30:h*.66;
  ctx.save();
  /* Axes */
  ctx.strokeStyle=col.ink;ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(gx,gy);ctx.lineTo(gx,gy+gh);ctx.lineTo(gx+gw,gy+gh);ctx.stroke();
  ctx.fillStyle=col.muted;ctx.font='600 12px var(--body,sans-serif)';
  ctx.textAlign='left';ctx.fillText(tr(L,'Energy','الطاقة'),gx+6,gy+12);
  ctx.textAlign='right';ctx.fillText(tr(L,'Reaction progress →','تقدّم التفاعل ←'),gx+gw,gy+gh+16);

  const yStart=gy+gh*.62,yEnd=gy+gh*.82;
  const yPeakNo=gy+gh*.12,yPeakEnz=gy+gh*.38;
  const curveY=(u,peak)=>{
   const base=yStart+(yEnd-yStart)*(u*u*(3-2*u));
   const bump=Math.exp(-Math.pow((u-.48)/.19,2))*(peak-((yStart+yEnd)/2));
   return base+bump;
  };
  /* Reference curve without enzyme (dashed when enzyme active) */
  ctx.beginPath();
  for(let i=0;i<=48;i++){
   const u=i/48,px=gx+u*gw,py=curveY(u,yPeakNo);
   if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
  }
  ctx.strokeStyle=s.withEnz&&den<.5?alpha2(col.muted,.6):pal.O;
  ctx.lineWidth=s.withEnz&&den<.5?2:3.2;
  if(s.withEnz&&den<.5)ctx.setLineDash([5,4]);
  ctx.stroke();ctx.setLineDash([]);

  /* Lowered curve with working enzyme */
  if(s.withEnz&&den<.5){
   ctx.beginPath();
   for(let i=0;i<=48;i++){
    const u=i/48,px=gx+u*gw,py=curveY(u,yPeakEnz);
    if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
   }
   ctx.strokeStyle=pal.A;ctx.lineWidth=3.5;ctx.stroke();
  }

  /* Dashed level lines showing start & end energies stay the same */
  ctx.strokeStyle=alpha2(col.muted,.45);ctx.lineWidth=1.4;ctx.setLineDash([3,4]);
  ctx.beginPath();ctx.moveTo(gx,yStart);ctx.lineTo(gx+gw*.55,yStart);ctx.stroke();
  ctx.setLineDash([]);

  /* Ea vertical arrow */
  const eaX=gx+gw*.48,activePeak=s.withEnz&&den<.5?yPeakEnz:yPeakNo;
  ctx.strokeStyle=s.withEnz&&den<.5?pal.A:pal.O;ctx.lineWidth=2.5;
  ctx.beginPath();ctx.moveTo(eaX,yStart);ctx.lineTo(eaX,activePeak+5);ctx.stroke();
  drawTag2D(ctx,s.withEnz&&den<.5?tr(L,'Lower Ea','Ea أقل'):tr(L,'High Ea','Ea عالية'),eaX,activePeak-14,s.withEnz&&den<.5?pal.A:pal.O,bgTag);

  /* Start & End labels */
  drawTag2D(ctx,tr(L,'Start','البداية'),gx+28,yStart-14,col.ink,bgTag);
  drawTag2D(ctx,tr(L,'End','النهاية'),gx+gw-26,yEnd-14,col.ink,bgTag);

  /* Moving dot showing reaction progress */
  const dotU=blocked?Math.min(.22,p):p;
  const dx=gx+dotU*gw,dy=curveY(dotU,activePeak);
  drawAtom2D(ctx,dx,dy,8,'',pal.N,dark);
  ctx.restore();

  /* 2D interactive picks & substrate drag handle */
  if(!is3dMode&&hostEl&&board){
   const ov=ensureOverlay(hostEl);
   if(ov){
    board.syncPicks(ov.svg,[
     {id:'active',shape:'circle',label:tr(L,'Active site','الموقع النشط'),attrs:{cx:enzCx,cy:enzCy-eR*.45,r:Math.max(26,34*sc)},center:{x:enzCx,y:enzCy-eR*.45}},
     {id:'substrate',shape:'rect',label:tr(L,'Substrate','الركيزة'),attrs:{x:enzCx-42*sc,y:subY-26*sc,width:84*sc,height:50*sc,rx:10},center:{x:enzCx,y:subY}},
     {id:'enzyme',shape:'circle',label:tr(L,'Enzyme','الإنزيم'),attrs:{cx:enzCx,cy:enzCy+eR*.32,r:Math.max(28,44*sc)},center:{x:enzCx,y:enzCy+eR*.32}},
     {id:'ea',shape:'rect',label:tr(L,'Activation energy hill','حاجز طاقة التنشيط'),attrs:{x:gx+gw*.26,y:gy+4,width:gw*.48,height:gh*.58,rx:10},center:{x:eaX,y:activePeak}}
    ]);
    const kx0=gx+8,kx1=gx+gw-8,kx=kx0+(kx1-kx0)*p;
    syncKnob(ov.svg,'enz-drag',{
     x:kx,y:gy+gh+2,axis:'x',color:pal.A,board,tapPart:'substrate',
     min:0,max:100,val:Math.round(p*100),
     label:tr(L,'Drag to move the substrate through the reaction','اسحب لتحريك الركيزة عبر مراحل التفاعل'),
     valText:p>.7?tr(L,'Products formed','تكونت النواتج'):p>.3?tr(L,'In active site','في الموقع النشط'):tr(L,'Reactant','متفاعل'),
     onDrag:pt=>{
      s.running=false;
      const nv=Math.round(Math.max(0,Math.min(1,(pt.x-kx0)/(kx1-kx0)))*100);
      setKitParam(hostEl,screenId,kitRef,'progress',nv);
     },
     onStep:d=>{
      s.running=false;
      const nv=Math.max(0,Math.min(100,Math.round((P.progress||0)+d*15)));
      setKitParam(hostEl,screenId,kitRef,'progress',nv);
     }
    });
   }
  }
  syncUI(s,P);
 }

 const three=is3dMode?{
  look:{floor:false,sky:false},
  build(TH,sc){
   mkLights3D(TH,sc);
   const enz=new TH.Group();
   /* Sculpt enzyme from smooth overlapping lobes leaving a clear active site cleft */
   const matE=new TH.MeshStandardMaterial({color:CPK3.N,roughness:.42,metalness:.06});
   const lobes=[[-1.5,-.5,0,1.25],[1.5,-.5,0,1.25],[0,-1.35,0,1.35],[-1.2,.65,0,.85],[1.2,.65,0,.85]];
   const lobeMeshes=lobes.map(([x,y,z,r])=>{
    const m=new TH.Mesh(new TH.SphereGeometry(r,22,18),matE);
    m.position.set(x,y,z);m.userData.keepShape=true;enz.add(m);return m;
   });
   /* Substrate made of two complementary halves */
   const subA=new TH.Mesh(new TH.BoxGeometry(.95,.85,.85),new TH.MeshStandardMaterial({color:CPK3.A,roughness:.35}));
   const subB=new TH.Mesh(new TH.BoxGeometry(.95,.85,.85),new TH.MeshStandardMaterial({color:CPK3.P,roughness:.35}));
   subA.userData.keepShape=subB.userData.keepShape=true;
   sc.add(enz,subA,subB);
   G3={enz,matE,lobeMeshes,subA,subB};
  },
  update(TH,s,P){
   const T3=G3;if(!T3)return;
   const den=s.heat,p=s.prog;
   T3.enz.visible=s.withEnz;
   T3.matE.color.setHex(den>.5?CPK3.O:CPK3.N);
   /* Warp active site lobes when denatured */
   T3.lobeMeshes[3].position.set(-1.2+den*.85,.65+den*.35,den*.4);
   T3.lobeMeshes[4].position.set(1.2-den*.75,.65-den*.2,-den*.4);
   const blocked=s.withEnz&&den>.5;
   const dock=Math.min(1,p*2.2),split=blocked?0:Math.max(0,(p-.55)/.45);
   const sy=2.4-(blocked?Math.min(.4,dock)*1.5:dock*2.15)+split*1.8;
   const sx=.5+split*1.7;
   T3.subA.position.set(-sx,sy,0);T3.subB.position.set(sx,sy,0);
   T3.subA.rotation.z=split*.45;T3.subB.rotation.z=-split*.45;
   T3.enz.rotation.y=Math.sin(s.t*.3)*.22;
   syncUI(s,P);
  },
  observer:()=>({pos:[0,1.2,8.5],look:[0,0.1,0]}),
  zoom:()=>({pos:[0,0.8,4.6],look:[0,0.3,0]}),
  ride:(s)=>({pos:[Math.cos(s.t*.45)*4.4,1.5,Math.sin(s.t*.45)*4.4],look:[0,0,0]})
 }:null;

 function getCardSpec(partId,L){
  const s=kitRef.state,den=s.heat>=.5;
  if(partId==='active'){
   return {
    title:tr(L,'Active site','الموقع النشط'),
    means:tr(L,'The pocket on the enzyme where the substrate fits. Heating denatures this shape so the substrate no longer fits.','التجويف على الإنزيم حيث تتطابق الركيزة. التسخين يُمسِّخ هذا الشكل فلا تعود الركيزة تتطابق معه.'),
    choices:[
     {label:tr(L,'Intact shape','شكل سليم'),active:!den,act:()=>{s.withEnz=true;setKitParam(hostEl,screenId,kitRef,'heat',0)}},
     {label:tr(L,'Heat (denature)','تسخين (تمسُّخ)'),active:den,act:()=>{s.withEnz=true;setKitParam(hostEl,screenId,kitRef,'heat',100)}}
    ]
   };
  }
  if(partId==='substrate'){
   return {
    title:tr(L,'Substrate','الركيزة'),
    means:tr(L,'The reactant molecule that binds the enzyme active site and splits into products.','الجزيء المتفاعل الذي يرتبط بالموقع النشط للإنزيم وينقسم إلى نواتج.'),
    choices:[
     {label:tr(L,'Run reaction','تشغيل التفاعل'),active:s.running,act:()=>{if(s.prog>=.95)s.prog=0;s.running=true}},
     {label:tr(L,'Reset','إعادة'),active:false,act:()=>{s.running=false;s.prog=0;setKitParam(hostEl,screenId,kitRef,'progress',0)}}
    ]
   };
  }
  if(partId==='enzyme'){
   return {
    title:tr(L,'Enzyme (protein catalyst)','الإنزيم (محفِّز بروتيني)'),
    means:tr(L,'Enzymes are proteins that speed up reactions by lowering activation energy.','الإنزيمات بروتينات تسرّع التفاعلات عن طريق خفض طاقة التنشيط.'),
    choices:[
     {label:tr(L,'With enzyme','بوجود إنزيم'),active:s.withEnz,act:()=>{s.withEnz=true}},
     {label:tr(L,'Without enzyme','بدون إنزيم'),active:!s.withEnz,act:()=>{s.withEnz=false}}
    ]
   };
  }
  if(partId==='ea'){
   return {
    title:tr(L,'Activation energy','طاقة التنشيط'),
    means:tr(L,'An enzyme lowers the activation energy hill. Notice that the start and end energies stay exactly the same.','يخفض الإنزيم حاجز طاقة التنشيط، مع بقاء طاقة البداية وطاقة النهاية كما هما تمامًا.'),
    choices:[
     {label:tr(L,'With enzyme (lower)','بوجود إنزيم (أقل)'),active:s.withEnz,act:()=>{s.withEnz=true;setKitParam(hostEl,screenId,kitRef,'heat',0)}},
     {label:tr(L,'No enzyme (higher)','بدون إنزيم (أعلى)'),active:!s.withEnz,act:()=>{s.withEnz=false}}
    ]
   };
  }
  return null;
 }

 const beats=[
  {label:{en:'Substrate fits active site',ar:'الركيزة تتطابق مع الموقع النشط'},caption:{en:'Enzymes are proteins that speed up reactions. The substrate fits the active site and splits into products.',ar:'الإنزيمات بروتينات تسرّع التفاعلات. تتطابق الركيزة مع الموقع النشط وتنقسم إلى نواتج.'},set:{progress:0,heat:0},act:'enzOn',cam:'observer',play:true},
  {label:{en:'Lower activation energy',ar:'خفض طاقة التنشيط'},caption:{en:'Compare with and without the enzyme: the enzyme lowers the activation energy, while start and end energies stay the same.',ar:'قارن بوجود الإنزيم وبدونه: يخفض الإنزيم طاقة التنشيط، بينما تبقى طاقتا البداية والنهاية كما هما.'},set:{progress:48,heat:0},act:'enzOff',cam:'observer',play:true},
  {label:{en:'Heat denatures the enzyme',ar:'الحرارة تمسِّخ الإنزيم'},caption:{en:'Heating denatures the enzyme and distorts the active site, so the substrate no longer fits.',ar:'التسخين يُمسِّخ الإنزيم ويشوّه الموقع النشط فلا تعود الركيزة تتطابق معه.'},set:{progress:25,heat:100},act:'denat',cam:'zoom',play:true}
 ];

 const mod={
  init:initState,step,readout,draw2d,three,
  onParam(id,v,s){if(id==='progress'){s.running=false;s.prog=v/100}},
  act(name,s){
   if(name==='enzOn'){s.withEnz=true;s.heat=0;s.prog=0;s.running=true}
   if(name==='enzOff'){s.withEnz=false;s.heat=0;s.running=false}
   if(name==='denat'){s.withEnz=true;s.heat=1;s.prog=0;s.running=true}
   if(board)board.close();
  }
 };

 function mount(){
  hostEl=$(hostId);if(!hostEl)return null;
  kitRef=SimKit.mount(hostEl,{
   id:screenId,no3d:!is3dMode,lang:lifeLang,
   title:SCREEN_TITLES[screenId],
   alt:{en:'Enzyme active site, substrate and activation energy diagram',ar:'الموقع النشط للإنزيم والركيزة ومخطط طاقة التنشيط'},
   params:[
    {id:'progress',label:{en:'Reaction progress',ar:'تقدّم التفاعل'},min:0,max:100,step:5,value:0,unit:'%'},
    {id:'heat',label:{en:'Heat',ar:'الحرارة'},min:0,max:100,step:5,value:0,unit:'%'}
   ],
   beats:is3dMode?beats:[],module:mod
  });
  kitRef.act=name=>{mod.act(name,kitRef.state,kitRef.P)};
  if(!is3dMode)board=createTapBoard(screenId,hostEl,getCardSpec);
  wireLangSync(hostEl,kitRef);
  KITS[screenId]=kitRef;
  window[is3dMode?'__lfEnz3d':'__lfEnz']=kitRef;
  return kitRef;
 }
 return {mount};
}

/* =========================================================
   3. CARBOHYDRATES & LIPIDS (3D: #carb3d, 2D: #carb)
   Sub-views (mode 0..5):
   0 = Glucose open chain <-> ring (monosaccharide)
   1 = Glucose + Fructose -> Sucrose + H2O (disaccharide)
   2 = Starch / glycogen / cellulose (polysaccharide)
   3 = Stearic (saturated, straight) vs Oleic (unsaturated, C=C kink)
   4 = Triglyceride (glycerol + 3 fatty acids via ester bonds)
   5 = Saponification (triglyceride + NaOH -> glycerol + soap)
   ========================================================= */
function makeCarbsLipidsModule(is3dMode){
 const screenId=is3dMode?'carb3d':'carb';
 const hostId='#p-'+screenId;
 let hostEl=null,kitRef=null,board=null,G3=null;

 function initState(){
  return {t:0,mode:0,prog:1,unsatTrig:false,sndAct:false};
 }
 function step(dt,P,s,snd){
  s.t+=dt;
  const tgt=(P.step||0)/100;
  s.prog+=(tgt-s.prog)*Math.min(1,dt*6);
  if(s.prog>.9&&!s.sndAct){s.sndAct=true;snd&&snd.blip(520,.08,.04)}
  if(s.prog<.4)s.sndAct=false;
 }

 function readout(s,P,L){
  const m=s.mode,p=s.prog>.5;
  if(m===0)return [
   roRow('Class','التصنيف','Monosaccharide','سكر أحادي',L),
   roRow('Glucose form','شكل الغلوكوز',p?'Ring form (C₆H₁₂O₆)':'Open chain (C₆H₁₂O₆)',p?'الشكل الحلقي (C₆H₁₂O₆)':'السلسلة المفتوحة (C₆H₁₂O₆)',L),
   roRow('Other examples','أمثلة أخرى','Galactose, fructose','غالاكتوز، فركتوز',L)
  ];
  if(m===1)return [
   roRow('Class','التصنيف',p?'Disaccharide (sucrose)':'Two monosaccharides',p?'سكر ثنائي (سكروز)':'سكران أحاديان',L),
   roRow('Reaction','التفاعل','glucose + fructose → sucrose + H₂O','غلوكوز + فركتوز ← سكروز + H₂O',L),
   roRow('Type','النوع','Condensation (water leaves)','تكاثف (خروج جزيء ماء)',L)
  ];
  if(m===2)return [
   roRow('Class','التصنيف','Polysaccharide','سكر عديد',L),
   roRow('Units','الوحدات','Long chain of glucose units','سلسلة طويلة من وحدات الغلوكوز',L),
   roRow('Examples','أمثلة','Starch, glycogen, cellulose','النشا، الغلايكوجين، السيليلوز',L)
  ];
  if(m===3)return [
   roRow('Stearic acid','حمض الستياريك','Saturated (no C=C, straight)','مشبع (بلا رابطة C=C، مستقيم)',L),
   roRow('Oleic acid','حمض الأوليك','Unsaturated (C=C double bond, kink)','غير مشبع (رابطة ثنائية C=C، انحناء)',L),
   roRow('Effect','الأثر','Straight = solid · Kinked = liquid','مستقيم = صلب · منحنٍ = سائل',L)
  ];
  if(m===4)return [
   roRow('Molecule','الجزيء','Triglyceride','ثلاثي غليسريد',L),
   roRow('Bonds','الروابط','Glycerol + 3 fatty acids (ester bonds)','غليسرول + 3 أحماض دهنية (روابط إسترية)',L),
   roRow('State','الحالة',s.unsatTrig?'Liquid oil (unsaturated)':'Solid fat (saturated)',s.unsatTrig?'زيت سائل (غير مشبع)':'دهن صلب (مشبع)',L)
  ];
  return [
   roRow('Reaction','التفاعل','Saponification','التصبُّن',L),
   roRow('Reactants','المتفاعلات','Triglyceride + strong base (NaOH)','ثلاثي غليسريد + قاعدة قوية (NaOH)',L),
   roRow('Products','النواتج',p?'Glycerol + soap':'Ready to add NaOH',p?'غليسرول + صابون':'جاهز لإضافة NaOH',L)
  ];
 }

 function esterLinkHTML(L){
  return tr(L,'Related lab: ','مختبر مرتبط: ')+`<a href="esterification-lab.html">${tr(L,'Esterification lab →','مختبر الأسترة ←')}</a>`;
 }

 function syncUI(s,P){
  if(!hostEl)return;
  const L=lifeLang,pal=atomPalette(isDark()),m=s.mode,p=s.prog>.5;
  const notes=[
   tr(L,'Glucose (C₆H₁₂O₆) is a monosaccharide that exists as an open chain and as a ring. Galactose and fructose are also monosaccharides.','الغلوكوز (C₆H₁₂O₆) سكر أحادي يوجد على شكل سلسلة مفتوحة أو حلقة. الغالاكتوز والفركتوز أيضًا سكريات أحادية.'),
   tr(L,'Condensation joins glucose + fructose → sucrose + water. Sucrose is a disaccharide.','يربط تفاعل التكاثف الغلوكوز + الفركتوز ← سكروز + ماء. والسكروز سكر ثنائي.'),
   tr(L,'Polysaccharides — starch, glycogen and cellulose — are long chains of glucose units.','السكريات العديدة — النشا والغلايكوجين والسيليلوز — سلاسل طويلة من وحدات الغلوكوز.'),
   tr(L,'Stearic acid is saturated (no double bonds, straight). Oleic acid is unsaturated (a C=C double bond makes a kink).','حمض الستياريك مشبع (بلا روابط ثنائية، مستقيم). حمض الأوليك غير مشبع (رابطة ثنائية C=C تصنع انحناءً).'),
   tr(L,'A triglyceride joins glycerol to three fatty acids by ester bonds. Unsaturated ones are liquid oils; saturated ones are solid fats.','يربط ثلاثي الغليسريد الغليسرول بثلاثة أحماض دهنية بروابط إسترية. غير المشبعة زيوت سائلة، والمشبعة دهون صلبة.'),
   tr(L,'Saponification reacts a triglyceride with a strong base (NaOH) to give glycerol and soap. Phospholipids form cell-membrane bilayers; waxes and steroids are also lipids.','تفاعل التصبُّن يفاعل ثلاثي الغليسريد مع قاعدة قوية (NaOH) ليعطي غليسرولًا وصابونًا. الفوسفوليبيدات تكوّن طبقات مزدوجة في أغشية الخلايا، والشموع والستيرويدات من الدهون أيضًا.')
  ];
  const key=keyHTML([
   [pal.C,'C','carbon','كربون'],
   [pal.H,'H','hydrogen','هيدروجين'],
   [pal.O,'O','oxygen','أكسجين'],
   [pal.P,'C=C / Na⁺','double bond or soap ion','رابطة ثنائية أو أيون صابون']
  ],L);
  ensureBelow(hostEl,notes[m],key,L,m>=3?esterLinkHTML(L):null);

  ensureCalmPanel(hostEl,screenId,L,{
   tip:is3dMode
    ?{en:'Drag to turn the 3D view, or switch between Carbs and Lipids.',ar:'اسحب لتدوير المنظر ثلاثي الأبعاد، أو بدّل بين الكربوهيدرات والدهون.'}
    :{en:'Tap a part of the molecule to see what it is or change it.',ar:'انقر على أي جزء من الجزيء لمعرفة ما هو أو تغييره.'},
   buildRow:(row)=>{
    row.innerHTML='<button type="button" class="btn" data-act="carbs"></button><button type="button" class="btn" data-act="lipids"></button><button type="button" class="btn" data-act="ctx"></button>';
    row.querySelector('[data-act="carbs"]').addEventListener('click',()=>{
     s.mode=s.mode<3?(s.mode+1)%3:0;
     setKitParam(hostEl,screenId,kitRef,'step',s.mode===0?100:0);
     if(board)board.close();
    });
    row.querySelector('[data-act="lipids"]').addEventListener('click',()=>{
     s.mode=s.mode>=3?3+(s.mode-2)%3:3;
     setKitParam(hostEl,screenId,kitRef,'step',s.mode===4?100:0);
     if(board)board.close();
    });
    row.querySelector('[data-act="ctx"]').addEventListener('click',()=>{
     if(s.mode===3){s.mode=4;setKitParam(hostEl,screenId,kitRef,'step',100);if(board)board.close();return}
     if(s.mode===4){s.unsatTrig=!s.unsatTrig;if(board)board.refresh();return}
     if(s.mode===2){s.mode=0;setKitParam(hostEl,screenId,kitRef,'step',100);if(board)board.close();return}
     const nv=s.prog>.5?0:100;
     setKitParam(hostEl,screenId,kitRef,'step',nv);
     if(board)board.refresh();
    });
   },
   syncRow:(row,lang)=>{
    const bC=row.querySelector('[data-act="carbs"]'),bL=row.querySelector('[data-act="lipids"]'),bX=row.querySelector('[data-act="ctx"]');
    bC.textContent=tr(lang,'Carbs','كربوهيدرات');bC.setAttribute('aria-pressed',String(s.mode<3));
    bL.textContent=tr(lang,'Lipids','دهون');bL.setAttribute('aria-pressed',String(s.mode>=3));
    const ctxLabels=[
     p?tr(lang,'Open chain','سلسلة مفتوحة'):tr(lang,'Close ring','إغلاق الحلقة'),
     p?tr(lang,'Separate','فصل'):tr(lang,'Join (H₂O out)','ربط (خروج ماء)'),
     tr(lang,'Next sugar','السكر التالي'),
     tr(lang,'Build triglyceride','بناء ثلاثي غليسريد'),
     s.unsatTrig?tr(lang,'Saturated (solid)','مشبع (صلب)'):tr(lang,'Unsaturated (oil)','غير مشبع (زيت)'),
     p?tr(lang,'Reset','إعادة'):tr(lang,'Add NaOH','إضافة NaOH')
    ];
    bX.textContent=ctxLabels[s.mode];
   },
   moreTop:(top)=>{
    const subs=['glc','suc','starch','fatty','trig','soap'];
    top.innerHTML='<div class="life-subhead"></div><div class="life-actions">'+subs.map((k,i)=>`<button type="button" class="btn" data-sub="${i}"></button>`).join('')+'</div>';
    top.querySelectorAll('[data-sub]').forEach(b=>b.addEventListener('click',()=>{
     s.mode=Number(b.getAttribute('data-sub'));
     setKitParam(hostEl,screenId,kitRef,'step',s.mode===0||s.mode===4?100:0);
     if(board)board.close();
    }));
   },
   syncMoreTop:(top,lang)=>{
    top.querySelector('.life-subhead').textContent=tr(lang,'Choose a molecule','اختر جزيئًا');
    const names=[
     tr(lang,'Glucose','غلوكوز'),tr(lang,'Sucrose','سكروز'),tr(lang,'Starch','نشا'),
     tr(lang,'Stearic vs Oleic','ستياريك وأوليك'),tr(lang,'Triglyceride','ثلاثي غليسريد'),tr(lang,'Saponification','التصبُّن')
    ];
    top.querySelectorAll('[data-sub]').forEach((b,i)=>{
     b.textContent=names[i];b.setAttribute('aria-pressed',String(s.mode===i));
    });
   },
   info:{
    en:'Key words: monosaccharide (one sugar: glucose, galactose, fructose) · disaccharide (two sugars: sucrose) · polysaccharide (long glucose chain: starch, glycogen, cellulose) · fatty acid (saturated = straight, unsaturated = C=C kink) · triglyceride (glycerol + 3 fatty acids via ester bonds) · saponification (triglyceride + NaOH → glycerol + soap). Phospholipids form bilayers (cell membranes); waxes and steroids are also lipids.',
    ar:'مصطلحات أساسية: سكر أحادي (وحدة سكر واحدة: غلوكوز، غالاكتوز، فركتوز) · سكر ثنائي (وحدتان: سكروز) · سكر عديد (سلسلة طويلة من الغلوكوز: نشا، غلايكوجين، سيليلوز) · حمض دهني (مشبع = مستقيم، غير مشبع = انحناء C=C) · ثلاثي غليسريد (غليسرول + 3 أحماض دهنية بروابط إسترية) · التصبُّن (ثلاثي غليسريد + NaOH ← غليسرول + صابون). الفوسفوليبيدات تكوّن طبقات مزدوجة في أغشية الخلايا، والشموع والستيرويدات من الدهون أيضًا.'
   },
   link:esterLinkHTML
  });
 }

 function draw2d(ctx,v,col,s,P){
  const w=v.w,h=v.h,dark=col.dark,pal=atomPalette(dark),L=lifeLang;
  ctx.fillStyle=col.stage;ctx.fillRect(0,0,w,h);
  const bgTag=dark?'rgba(15,23,42,.82)':'rgba(255,255,255,.88)';
  const cx=w/2,cy=h*.52,sc=Math.min(1,Math.min(w/660,h/360)),p=s.prog;
  const picks=[];
  let knob=null;

  if(s.mode===0){
   /* Glucose open chain <-> ring */
   const pts=[];
   for(let i=0;i<6;i++){
    const ox=cx-165*sc+i*66*sc,oy=cy+(i%2?-14:14)*sc;
    const ang=-Math.PI/3+i*TAU/6;
    const rx=cx+Math.cos(ang)*72*sc,ry=cy+Math.sin(ang)*72*sc;
    pts.push([ox*(1-p)+rx*p,oy*(1-p)+ry*p]);
   }
   for(let i=0;i<5;i++)drawBond2D(ctx,pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],pal.C,{w:3.2*sc});
   if(p>.55){
    ctx.save();ctx.globalAlpha=(p-.55)/.45;
    drawBond2D(ctx,pts[5][0],pts[5][1],pts[0][0],pts[0][1],pal.O,{w:3.2*sc});
    ctx.restore();
   }
   pts.forEach(([px,py],i)=>{
    const isO=i===5&&p>.5;
    drawAtom2D(ctx,px,py,14*sc,isO?'O':'C',isO?pal.O:pal.C,dark);
    if(!isO){
     const ang=-Math.PI/3+i*TAU/6;
     const oxD=p>.5?Math.cos(ang)*38*sc:0;
     const oyD=p>.5?Math.sin(ang)*38*sc:(i%2?-36*sc:36*sc);
     const oxP=px+oxD,oyP=py+oyD;
     const hxOff=oxD<-6?-15*sc:15*sc;
     drawBond2D(ctx,px,py,oxP,oyP,pal.O,{w:2*sc});
     drawAtom2D(ctx,oxP,oyP,10*sc,'O',pal.O,dark);
     drawAtom2D(ctx,oxP+hxOff,oyP,8*sc,'H',pal.H,dark);
    }
   });
   drawTag2D(ctx,p>.5?tr(L,'Glucose ring (C₆H₁₂O₆)','حلقة الغلوكوز (C₆H₁₂O₆)'):tr(L,'Glucose open chain (C₆H₁₂O₆)','سلسلة الغلوكوز المفتوحة (C₆H₁₂O₆)'),cx,h*.14,pal.N,bgTag);
   picks.push(
    {id:'glc',shape:'rect',label:tr(L,'Glucose monosaccharide','الغلوكوز (سكر أحادي)'),attrs:{x:cx-175*sc,y:cy-84*sc,width:350*sc,height:168*sc,rx:16},center:{x:cx,y:cy}},
    {id:'oh',shape:'circle',label:tr(L,'Ring-closing oxygen','الأكسجين المُغلق للحلقة'),attrs:{cx:pts[5][0],cy:pts[5][1],r:28},center:{x:pts[5][0],y:pts[5][1]}}
   );
   knob={x:w*.25+w*.5*p,y:h*.88,x0:w*.25,x1:w*.75,color:pal.N,tapPart:'glc',label:tr(L,'Drag to switch glucose between open chain and ring','اسحب للتبديل بين سلسلة الغلوكوز المفتوحة والحلقة')};
  }else if(s.mode===1){
   /* Glucose + Fructose -> Sucrose + H2O */
   const gap=(1-p)*Math.min(120,w*.18),r=54*sc;
   const gx=cx-gap/2-74*sc,fx=cx+gap/2+74*sc;
   /* Glucose hexagon */
   const drawHex=(mx,my,sides,colR)=>{
    ctx.save();ctx.strokeStyle=colR;ctx.lineWidth=3.2*sc;ctx.beginPath();
    for(let k=0;k<sides;k++){
     const a=-Math.PI/2+k*TAU/sides,px=mx+Math.cos(a)*r,py=my+Math.sin(a)*r;
     if(k===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
    }
    ctx.closePath();ctx.stroke();ctx.restore();
    drawAtom2D(ctx,mx+Math.cos(-Math.PI/2)*r,my+Math.sin(-Math.PI/2)*r,11*sc,'O',pal.O,dark);
   };
   drawHex(gx,cy,6,pal.C);
   drawHex(fx,cy,5,pal.A);
   if(p>.55){
    drawBond2D(ctx,gx+r,cy,fx-r,cy,pal.O,{w:4*sc});
    drawAtom2D(ctx,cx,cy,12*sc,'O',pal.O,dark);
    drawTag2D(ctx,tr(L,'Sucrose (disaccharide)','سكروز (سكر ثنائي)'),cx,cy+78*sc,pal.A,bgTag);
   }
   /* Leaving water */
   const lv=Math.max(0,(p-.45)/.55),wY=cy-lv*Math.min(96,h*.25);
   drawAtom2D(ctx,cx,wY,11*sc,'O',pal.O,dark,{glow:pal.O});
   drawAtom2D(ctx,cx-16*sc,wY+12*sc,8.5*sc,'H',pal.H,dark,{glow:pal.O});
   drawAtom2D(ctx,cx+16*sc,wY+12*sc,8.5*sc,'H',pal.H,dark,{glow:pal.O});
   drawTag2D(ctx,lv>.5?tr(L,'H₂O leaves','خروج H₂O'):'OH + H',cx,wY-26*sc,pal.O,bgTag);
   drawTag2D(ctx,tr(L,'Glucose','غلوكوز'),gx,cy-r-24*sc,col.ink,bgTag);
   drawTag2D(ctx,tr(L,'Fructose','فركتوز'),fx,cy-r-24*sc,pal.A,bgTag);
   picks.push(
    {id:'sugar1',shape:'circle',label:tr(L,'Glucose','الغلوكوز'),attrs:{cx:gx,cy,r:r+12},center:{x:gx,y:cy}},
    {id:'sugar2',shape:'circle',label:tr(L,'Fructose','الفركتوز'),attrs:{cx:fx,cy,r:r+12},center:{x:fx,y:cy}},
    {id:'leave',shape:'circle',label:tr(L,'Condensation water','الماء المغادر بالتكاثف'),attrs:{cx,cy:wY,r:28},center:{x:cx,y:wY}}
   );
   knob={x:w*.75-w*.5*p,y:h*.88,x0:w*.75,x1:w*.25,color:pal.A,tapPart:'leave',label:tr(L,'Drag fructose left to join glucose into sucrose','اسحب الفركتوز يسارًا لربطه بالغلوكوز وتكوين السكروز')};
  }else if(s.mode===2){
   /* Starch / glycogen / cellulose polysaccharide chain */
   const n=6,r=32*sc,span=Math.min(w*.78,470);
   const x0=cx-span/2,dx=span/(n-1);
   const hiIdx=Math.min(n-1,Math.floor(p*n));
   for(let i=0;i<n;i++){
    const mx=x0+i*dx,my=cy+Math.sin(i*.9)*14*sc;
    if(i<n-1){
     const nx=x0+(i+1)*dx,ny=cy+Math.sin((i+1)*.9)*14*sc;
     drawBond2D(ctx,mx+r*.85,my,nx-r*.85,ny,pal.O,{w:3.2*sc});
     drawAtom2D(ctx,(mx+nx)/2,(my+ny)/2,8*sc,'O',pal.O,dark);
    }
    ctx.save();
    ctx.strokeStyle=i===hiIdx?pal.N:pal.C;ctx.lineWidth=(i===hiIdx?4:2.8)*sc;
    ctx.fillStyle=i===hiIdx?alpha2(pal.N,.16):'transparent';
    ctx.beginPath();
    for(let k=0;k<6;k++){
     const a=k*TAU/6,px=mx+Math.cos(a)*r,py=my+Math.sin(a)*r;
     if(k===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
    }
    ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
    ctx.fillStyle=col.ink;ctx.font=`700 ${Math.round(11*sc)}px var(--body,sans-serif)`;
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Glc',mx,my);
   }
   drawTag2D(ctx,tr(L,'Polysaccharide: starch, glycogen, cellulose','سكر عديد: النشا، الغلايكوجين، السيليلوز'),cx,h*.16,pal.N,bgTag);
   picks.push(
    {id:'poly',shape:'rect',label:tr(L,'Polysaccharide chain','سلسلة السكر العديد'),attrs:{x:x0-r,y:cy-r-20,width:span+2*r,height:2*r+40,rx:14},center:{x:cx,y:cy}},
    {id:'unit',shape:'circle',label:tr(L,'Single glucose unit','وحدة غلوكوز واحدة'),attrs:{cx:x0+hiIdx*dx,cy:cy+Math.sin(hiIdx*.9)*14*sc,r:r+6},center:{x:x0+hiIdx*dx,y:cy}}
   );
   knob={x:x0+span*p,y:h*.88,x0,x1:x0+span,color:pal.N,tapPart:'unit',label:tr(L,'Slide along the glucose units in starch','مرّر على وحدات الغلوكوز في النشا')};
  }else if(s.mode===3){
   /* Stearic (saturated, straight) vs Oleic (unsaturated, C=C kink) side by side */
   const drawAcid=(yBase,kink)=>{
    const xStart=cx-Math.min(w*.34,210),seg=Math.min(34,w*.06);
    const pts=[];
    let ax=xStart,ay=yBase,ang=0;
    for(let i=0;i<11;i++){
     pts.push([ax,ay]);
     if(kink&&i===5)ang=.52;
     const dy=(i%2?-1:1)*11*sc;
     ax+=Math.cos(ang)*seg;ay+=Math.sin(ang)*seg+dy*(ang?0.4:1);
    }
    for(let i=0;i<pts.length-1;i++){
     const isDbl=kink&&i===5;
     drawBond2D(ctx,pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],isDbl?pal.O:pal.C,{w:(isDbl?3.4:2.8)*sc,double:isDbl});
    }
    /* Carboxyl head on left */
    drawAtom2D(ctx,pts[0][0]-22*sc,pts[0][1]-16*sc,10*sc,'O',pal.O,dark);
    drawAtom2D(ctx,pts[0][0]-22*sc,pts[0][1]+16*sc,10*sc,'O',pal.O,dark);
    pts.forEach(([px,py],i)=>drawAtom2D(ctx,px,py,i===5&&kink?11*sc:9*sc,'C',kink&&(i===5||i===6)?pal.O:pal.C,dark));
    return pts;
   };
   const satPts=drawAcid(h*.30,false);
   const unsPts=drawAcid(h*.58,true);
   drawTag2D(ctx,tr(L,'Stearic acid — saturated (straight)','حمض الستياريك — مشبع (مستقيم)'),cx,h*.14,col.ink,bgTag);
   drawTag2D(ctx,tr(L,'Oleic acid — unsaturated (C=C kink)','حمض الأوليك — غير مشبع (انحناء C=C)'),cx,h*.46,pal.O,bgTag);
   const ccMid=[(unsPts[5][0]+unsPts[6][0])/2,(unsPts[5][1]+unsPts[6][1])/2];
   drawTag2D(ctx,'C=C',ccMid[0],ccMid[1]-26*sc,pal.O,bgTag);
   picks.push(
    {id:'sat',shape:'rect',label:tr(L,'Stearic acid (saturated)','حمض الستياريك (مشبع)'),attrs:{x:satPts[0][0]-30,y:h*.20,width:satPts[10][0]-satPts[0][0]+50,height:58,rx:12},center:{x:cx,y:h*.30}},
    {id:'unsat',shape:'rect',label:tr(L,'Oleic acid (unsaturated)','حمض الأوليك (غير مشبع)'),attrs:{x:unsPts[0][0]-30,y:h*.50,width:unsPts[10][0]-unsPts[0][0]+50,height:96,rx:12},center:{x:cx,y:h*.64}},
    {id:'cc',shape:'circle',label:tr(L,'C=C double bond','الرابطة الثنائية C=C'),attrs:{cx:ccMid[0],cy:ccMid[1],r:28},center:{x:ccMid[0],y:ccMid[1]}}
   );
   knob={x:w*.25+w*.5*p,y:h*.88,x0:w*.25,x1:w*.75,color:pal.O,tapPart:'cc',label:tr(L,'Drag to inspect straight vs kinked fatty acid chains','اسحب لمقارنة السلسلة المستقيمة والمنحنية')};
  }else if(s.mode===4){
   /* Triglyceride: Glycerol + 3 fatty acids via ester bonds */
   const gx=cx-Math.min(w*.28,165),ys=[h*.26,h*.50,h*.74];
   const gap=(1-p)*Math.min(86,w*.13);
   drawBond2D(ctx,gx,ys[0],gx,ys[1],pal.C,{w:3.5*sc});
   drawBond2D(ctx,gx,ys[1],gx,ys[2],pal.C,{w:3.5*sc});
   ys.forEach((yy,rowIdx)=>{
    drawAtom2D(ctx,gx,yy,13*sc,'C',pal.C,dark);
    const ex=gx+48*sc+gap;
    if(p>.45)drawBond2D(ctx,gx+13*sc,yy,ex,yy,pal.O,{w:3.5*sc});
    drawAtom2D(ctx,ex,yy,11*sc,'O',pal.O,dark);
    /* Fatty acid tail */
    let ax=ex+26*sc,ay=yy;
    const kink=s.unsatTrig&&rowIdx>0;
    for(let i=0;i<7;i++){
     const nx=ax+28*sc,ny=ay+(i%2?-8:8)*sc+(kink&&i>=3?10*sc:0);
     const isDbl=kink&&i===3;
     drawBond2D(ctx,ax,ay,nx,ny,isDbl?pal.O:pal.C,{w:2.8*sc,double:isDbl});
     ax=nx;ay=ny;
    }
   });
   drawTag2D(ctx,tr(L,'Glycerol','غليسرول'),gx,h*.12,pal.N,bgTag);
   drawTag2D(ctx,tr(L,'3 Ester bonds','3 روابط إسترية'),gx+58*sc,h*.12,pal.O,bgTag);
   drawTag2D(ctx,s.unsatTrig?tr(L,'Unsaturated → liquid oil','غير مشبع ← زيت سائل'):tr(L,'Saturated → solid fat','مشبع ← دهن صلب'),cx+95*sc,h*.12,s.unsatTrig?pal.O:pal.A,bgTag);
   picks.push(
    {id:'glyc',shape:'rect',label:tr(L,'Glycerol backbone','هيكل الغليسرول'),attrs:{x:gx-28,y:ys[0]-22,width:56,height:ys[2]-ys[0]+44,rx:12},center:{x:gx,y:ys[1]}},
    {id:'ester',shape:'rect',label:tr(L,'Ester bonds','الروابط الإسترية'),attrs:{x:gx+26,y:ys[0]-20,width:62,height:ys[2]-ys[0]+40,rx:12},center:{x:gx+56,y:ys[1]}},
    {id:'chain',shape:'rect',label:tr(L,'Fatty acid chains','سلاسل الأحماض الدهنية'),attrs:{x:gx+92,y:ys[0]-20,width:Math.min(w-gx-104,240),height:ys[2]-ys[0]+44,rx:12},center:{x:gx+170,y:ys[1]}}
   );
   knob={x:w*.72-w*.44*p,y:h*.88,x0:w*.72,x1:w*.28,color:pal.O,tapPart:'ester',label:tr(L,'Drag fatty acids onto glycerol to form ester bonds','اسحب الأحماض الدهنية إلى الغليسرول لتكوين الروابط الإسترية')};
  }else{
   /* Saponification: Triglyceride + NaOH -> Glycerol + Soap */
   const split=p,gx=cx-Math.min(w*.28,165)-split*20*sc,ys=[h*.28,h*.50,h*.72];
   drawBond2D(ctx,gx,ys[0],gx,ys[1],pal.C,{w:3.5*sc});
   drawBond2D(ctx,gx,ys[1],gx,ys[2],pal.C,{w:3.5*sc});
   ys.forEach(yy=>{
    drawAtom2D(ctx,gx,yy,13*sc,'C',pal.C,dark);
    if(split>.5){
     drawAtom2D(ctx,gx+28*sc,yy,9.5*sc,'O',pal.O,dark);
     drawAtom2D(ctx,gx+44*sc,yy,7.5*sc,'H',pal.H,dark);
    }
    const sx=gx+56*sc+split*92*sc;
    if(split<.5)drawBond2D(ctx,gx+13*sc,yy,sx,yy,pal.O,{w:3*sc});
    drawAtom2D(ctx,sx,yy,12*sc,split>.5?'Na':'O',split>.5?pal.P:pal.O,dark);
    let ax=sx+16*sc,ay=yy;
    for(let i=0;i<6;i++){
     const nx=ax+24*sc,ny=ay+(i%2?-7:7)*sc;
     drawBond2D(ctx,ax,ay,nx,ny,pal.C,{w:2.6*sc});
     ax=nx;ay=ny;
    }
   });
   drawTag2D(ctx,split>.5?tr(L,'Glycerol','غليسرول'):tr(L,'Triglyceride','ثلاثي غليسريد'),gx+10,h*.14,pal.N,bgTag);
   drawTag2D(ctx,split>.5?tr(L,'Soap molecules','جزيئات صابون'):tr(L,'+ Strong base (NaOH)','+ قاعدة قوية (NaOH)'),cx+70*sc,h*.14,pal.P,bgTag);
   picks.push(
    {id:'base',shape:'rect',label:tr(L,'Strong base NaOH','القاعدة القوية NaOH'),attrs:{x:cx-60,y:h*.22,width:104,height:h*.54,rx:12},center:{x:cx-8,y:h*.50}},
    {id:'soap',shape:'rect',label:tr(L,'Glycerol and soap products','نواتج التصبُّن: غليسرول وصابون'),attrs:{x:cx+48,y:h*.22,width:Math.min(w/2-60,210),height:h*.54,rx:12},center:{x:cx+130,y:h*.50}}
   );
   knob={x:w*.25+w*.5*p,y:h*.88,x0:w*.25,x1:w*.75,color:pal.P,tapPart:'base',label:tr(L,'Drag to react triglyceride with NaOH (saponification)','اسحب لمفاعلة ثلاثي الغليسريد مع NaOH (التصبُّن)')};
  }

  if(!is3dMode&&hostEl&&board){
   const ov=ensureOverlay(hostEl);
   if(ov){
    board.syncPicks(ov.svg,picks);
    if(knob){
     syncKnob(ov.svg,'carb-drag',{
      x:knob.x,y:knob.y,axis:'x',color:knob.color,board,tapPart:knob.tapPart,
      min:0,max:100,val:Math.round(p*100),label:knob.label,
      valText:Math.round(p*100)+'%',
      onDrag:pt=>{
       const frac=Math.max(0,Math.min(1,(pt.x-knob.x0)/(knob.x1-knob.x0)));
       setKitParam(hostEl,screenId,kitRef,'step',Math.round(frac*100));
      },
      onStep:d=>{
       const nv=Math.max(0,Math.min(100,Math.round((P.step||0)+d*20)));
       setKitParam(hostEl,screenId,kitRef,'step',nv);
      }
     });
    }
   }
  }
  syncUI(s,P);
 }

 const three=is3dMode?{
  look:{floor:false,sky:false},
  build(TH,sc){
   mkLights3D(TH,sc);
   const gCarb=new TH.Group(),gLip=new TH.Group();
   sc.add(gCarb,gLip);
   /* Carb 3D: 2 glucose/fructose rings + starch units */
   const rings=[];
   for(let r=0;r<4;r++){
    const g=new TH.Group();
    const pts=[];
    for(let k=0;k<6;k++){
     const a=k*TAU/6,px=Math.cos(a)*1.05,py=Math.sin(a)*1.05;
     const sp=mkSphere3D(TH,.3,k===5?CPK3.O:CPK3.C);sp.position.set(px,py,k%2?.18:-.18);
     g.add(sp);pts.push([px,py,k%2?.18:-.18]);
    }
    for(let k=0;k<6;k++){
     const b=mkCyl3D(TH,.08,k===5?CPK3.O:CPK3.C);
     placeBond3D(TH,b,pts[k],pts[(k+1)%6]);g.add(b);
    }
    gCarb.add(g);rings.push(g);
   }
   /* Lipid 3D: glycerol + 3 chains (can switch between stearic/oleic compare, triglyceride, saponification) */
   const glyc=[],chains=[];
   for(let i=0;i<3;i++){
    const c=mkSphere3D(TH,.36,CPK3.C);c.position.set(-3.2,(1-i)*1.3,0);gLip.add(c);glyc.push(c);
    const ch=new TH.Group();
    const spheres=[],bonds=[];
    for(let k=0;k<8;k++){
     const sp=mkSphere3D(TH,.28,k===0?CPK3.O:CPK3.C);ch.add(sp);spheres.push(sp);
     if(k>0){const b=mkCyl3D(TH,.08,CPK3.C);ch.add(b);bonds.push(b)}
    }
    gLip.add(ch);chains.push({g:ch,spheres,bonds});
   }
   G3={gCarb,gLip,rings,glyc,chains};
  },
  update(TH,s,P){
   const T3=G3;if(!T3)return;
   const m=s.mode,p=s.prog;
   T3.gCarb.visible=m<3;T3.gLip.visible=m>=3;
   if(m<3){
    T3.rings.forEach((rg,i)=>{
     if(m===0){
      rg.visible=i===0;
      rg.position.set(0,0,0);
      rg.scale.set(1+(1-p)*.6,1-(1-p)*.55,1);
     }else if(m===1){
      rg.visible=i<2;
      const gap=1.35+(1-p)*1.4;
      rg.position.set(i===0?-gap:gap,0,0);rg.scale.set(1,1,1);
     }else{
      rg.visible=true;
      rg.position.set(-3.45+i*2.3,Math.sin(i*1.1)*.3,0);rg.scale.set(.9,.9,.9);
     }
    });
    T3.gCarb.rotation.y=s.t*.32;
   }else{
    T3.glyc.forEach((g,i)=>{g.visible=m!==3;g.position.set(-3.2-(m===5?p*.8:0),(1-i)*1.35,0)});
    T3.chains.forEach((ch,i)=>{
     ch.g.visible=m===3?i<2:true;
     const y0=m===3?(i===0?.95:-.95):(1-i)*1.35;
     const kink=(m===3&&i===1)||(m===4&&s.unsatTrig&&i>0);
     const xOff=m===3?-2.8:m===5?-2.2+p*2.0:-2.4+(1-p)*1.2;
     const pts=[];
     let ax=xOff,ay=y0,ang=0;
     for(let k=0;k<8;k++){
      pts.push([ax,ay,Math.sin(k*.8)*.15]);
      if(kink&&k===3)ang=-.55;
      ax+=Math.cos(ang)*.72;ay+=Math.sin(ang)*.72+(k%2?.16:-.16);
     }
     pts.forEach((pt,k)=>{
      ch.spheres[k].position.set(pt[0],pt[1],pt[2]);
      ch.spheres[k].material.color.setHex(k===0?(m===5&&p>.5?CPK3.P:CPK3.O):kink&&(k===3||k===4)?CPK3.O:CPK3.C);
      if(k>0)placeBond3D(TH,ch.bonds[k-1],pts[k-1],pt);
     });
    });
    T3.gLip.rotation.y=Math.sin(s.t*.35)*.28;
   }
   syncUI(s,P);
  },
  observer:()=>({pos:[0,1.1,9.2],look:[0,0,0]}),
  zoom:()=>({pos:[0,0.6,5.2],look:[0,0,0]}),
  ride:(s)=>({pos:[Math.cos(s.t*.45)*4.5,1.4,Math.sin(s.t*.45)*4.5],look:[0,0,0]})
 }:null;

 function getCardSpec(partId,L){
  const s=kitRef.state,p=s.prog>.5;
  const map={
   glc:{
    title:tr(L,'Glucose (monosaccharide, C₆H₁₂O₆)','الغلوكوز (سكر أحادي، C₆H₁₂O₆)'),
    means:tr(L,'A monosaccharide is one sugar unit (glucose, galactose, fructose). Glucose exists as an open chain and as a ring.','السكر الأحادي وحدة سكر واحدة (الغلوكوز، الغالاكتوز، الفركتوز). يوجد الغلوكوز كسلسلة مفتوحة وكحلقة.'),
    choices:[
     {label:tr(L,'Open chain','سلسلة مفتوحة'),active:!p,act:()=>setKitParam(hostEl,screenId,kitRef,'step',0)},
     {label:tr(L,'Ring form','شكل حلقي'),active:p,act:()=>setKitParam(hostEl,screenId,kitRef,'step',100)}
    ]
   },
   oh:{
    title:tr(L,'Ring closure oxygen','أكسجين إغلاق الحلقة'),
    means:tr(L,'An −OH group connects to carbon 1 so the open glucose chain closes into a stable ring.','تتصل مجموعة −OH بذرة الكربون الأولى فتُغلق سلسلة الغلوكوز المفتوحة إلى حلقة.'),
    choices:[
     {label:tr(L,'Open chain','سلسلة مفتوحة'),active:!p,act:()=>setKitParam(hostEl,screenId,kitRef,'step',0)},
     {label:tr(L,'Ring form','شكل حلقي'),active:p,act:()=>setKitParam(hostEl,screenId,kitRef,'step',100)}
    ]
   },
   sugar1:{
    title:tr(L,'Glucose (monosaccharide)','الغلوكوز (سكر أحادي)'),
    means:tr(L,'Joins with fructose by condensation to form the disaccharide sucrose + water.','يرتبط بالفركتوز بتفاعل التكاثف لتكوين السكر الثنائي السكروز + ماء.'),
    choices:[
     {label:tr(L,'Join into sucrose','ربط لتكوين سكروز'),active:p,act:()=>setKitParam(hostEl,screenId,kitRef,'step',100)},
     {label:tr(L,'Separate','فصل'),active:!p,act:()=>setKitParam(hostEl,screenId,kitRef,'step',0)}
    ]
   },
   sugar2:{
    title:tr(L,'Fructose (monosaccharide)','الفركتوز (سكر أحادي)'),
    means:tr(L,'A single sugar unit that condenses with glucose: glucose + fructose → sucrose + water.','وحدة سكر واحدة تتكاثف مع الغلوكوز: غلوكوز + فركتوز ← سكروز + ماء.'),
    choices:[
     {label:tr(L,'Join into sucrose','ربط لتكوين سكروز'),active:p,act:()=>setKitParam(hostEl,screenId,kitRef,'step',100)},
     {label:tr(L,'Separate','فصل'),active:!p,act:()=>setKitParam(hostEl,screenId,kitRef,'step',0)}
    ]
   },
   leave:{
    title:tr(L,'Condensation (water leaves)','التكاثف (خروج الماء)'),
    means:tr(L,'H and OH leave as H₂O when two monosaccharides join to form a disaccharide.','تغادر H وOH كجزيء H₂O عندما يرتبط سكران أحاديان لتكوين سكر ثنائي.'),
    choices:[
     {label:tr(L,'Join (H₂O out)','ربط (خروج ماء)'),active:p,act:()=>setKitParam(hostEl,screenId,kitRef,'step',100)},
     {label:tr(L,'Separate','فصل'),active:!p,act:()=>setKitParam(hostEl,screenId,kitRef,'step',0)}
    ]
   },
   poly:{
    title:tr(L,'Polysaccharide','سكر عديد'),
    means:tr(L,'Starch, glycogen and cellulose are polysaccharides: long chains of glucose units joined together.','النشا والغلايكوجين والسيليلوز سكريات عديدة: سلاسل طويلة من وحدات الغلوكوز المرتبطة معًا.'),
    choices:[
     {label:tr(L,'Glucose','غلوكوز'),active:false,act:()=>{s.mode=0;setKitParam(hostEl,screenId,kitRef,'step',100);board.close()}},
     {label:tr(L,'Sucrose','سكروز'),active:false,act:()=>{s.mode=1;setKitParam(hostEl,screenId,kitRef,'step',100);board.close()}}
    ]
   },
   unit:{
    title:tr(L,'Glucose unit','وحدة غلوكوز'),
    means:tr(L,'Each ring in starch, glycogen and cellulose is a glucose unit linked in a long chain.','كل حلقة في النشا والغلايكوجين والسيليلوز هي وحدة غلوكوز مرتبطة ضمن سلسلة طويلة.')
   },
   sat:{
    title:tr(L,'Stearic acid (saturated fatty acid)','حمض الستياريك (حمض دهني مشبع)'),
    means:tr(L,'Has no C=C double bonds, so its carbon chain is straight and packs tightly into solid fats.','لا يحتوي على روابط ثنائية C=C، لذا تكون سلسلته مستقيمة وتتراص بإحكام في الدهون الصلبة.'),
    choices:[{label:tr(L,'Build triglyceride','بناء ثلاثي غليسريد'),active:false,act:()=>{s.mode=4;s.unsatTrig=false;setKitParam(hostEl,screenId,kitRef,'step',100);board.close()}}]
   },
   unsat:{
    title:tr(L,'Oleic acid (unsaturated fatty acid)','حمض الأوليك (حمض دهني غير مشبع)'),
    means:tr(L,'Has a C=C double bond that puts a kink in the chain, so unsaturated triglycerides are liquid oils.','يحتوي على رابطة ثنائية C=C تصنع انحناءً في السلسلة، فتكون ثلاثيات الغليسريد غير المشبعة زيوتًا سائلة.'),
    choices:[{label:tr(L,'Build liquid oil','بناء زيت سائل'),active:false,act:()=>{s.mode=4;s.unsatTrig=true;setKitParam(hostEl,screenId,kitRef,'step',100);board.close()}}]
   },
   cc:{
    title:tr(L,'C=C double bond','الرابطة الثنائية C=C'),
    means:tr(L,'Double bond: makes the kink in oleic acid so chains cannot pack closely together.','الرابطة الثنائية تصنع الانحناء في حمض الأوليك فلا تتراص السلاسل بإحكام.')
   },
   glyc:{
    title:tr(L,'Glycerol','الغليسرول'),
    means:tr(L,'Joins three fatty acids by ester bonds to form a triglyceride.','يرتبط بثلاثة أحماض دهنية بروابط إسترية لتكوين ثلاثي الغليسريد.'),
    choices:[
     {label:tr(L,'Solid fat (saturated)','دهن صلب (مشبع)'),active:!s.unsatTrig,act:()=>{s.unsatTrig=false}},
     {label:tr(L,'Liquid oil (unsaturated)','زيت سائل (غير مشبع)'),active:s.unsatTrig,act:()=>{s.unsatTrig=true}}
    ]
   },
   ester:{
    title:tr(L,'Ester bond','الرابطة الإسترية'),
    means:tr(L,'Joins glycerol to each fatty acid in a triglyceride. Phospholipids form bilayers (cell membranes); waxes and steroids are also lipids.','تربط الغليسرول بكل حمض دهني في ثلاثي الغليسريد. الفوسفوليبيدات تكوّن طبقات مزدوجة في أغشية الخلايا، والشموع والستيرويدات من الدهون أيضًا.'),
    choices:[
     {label:tr(L,'Form ester bonds','تكوين روابط إسترية'),active:p,act:()=>setKitParam(hostEl,screenId,kitRef,'step',100)},
     {label:tr(L,'Separate','فصل'),active:!p,act:()=>setKitParam(hostEl,screenId,kitRef,'step',0)}
    ]
   },
   chain:{
    title:tr(L,'Fatty acid chains','سلاسل الأحماض الدهنية'),
    means:tr(L,'Saturated chains are straight (solid fats); unsaturated chains have a C=C kink (liquid oils).','السلاسل المشبعة مستقيمة (دهون صلبة)، وغير المشبعة ذات انحناء C=C (زيوت سائلة).'),
    choices:[
     {label:tr(L,'Saturated (solid fat)','مشبع (دهن صلب)'),active:!s.unsatTrig,act:()=>{s.unsatTrig=false}},
     {label:tr(L,'Unsaturated (liquid oil)','غير مشبع (زيت سائل)'),active:s.unsatTrig,act:()=>{s.unsatTrig=true}}
    ]
   },
   base:{
    title:tr(L,'Strong base (NaOH) — Saponification','قاعدة قوية (NaOH) — التصبُّن'),
    means:tr(L,'Reacting a triglyceride with a strong base (NaOH) breaks the ester bonds to give glycerol and soap.','مفاعلة ثلاثي الغليسريد مع قاعدة قوية (NaOH) تكسر الروابط الإسترية فتنتج الغليسرول والصابون.'),
    choices:[
     {label:tr(L,'Add NaOH (react)','إضافة NaOH (تفاعل)'),active:p,act:()=>setKitParam(hostEl,screenId,kitRef,'step',100)},
     {label:tr(L,'Reset','إعادة'),active:!p,act:()=>setKitParam(hostEl,screenId,kitRef,'step',0)}
    ]
   },
   soap:{
    title:tr(L,'Glycerol and soap','الغليسرول والصابون'),
    means:tr(L,'The products of saponification (triglyceride + NaOH → glycerol + soap).','ناتجا تفاعل التصبُّن (ثلاثي غليسريد + NaOH ← غليسرول + صابون).'),
    choices:[
     {label:tr(L,'React with NaOH','تفاعل مع NaOH'),active:p,act:()=>setKitParam(hostEl,screenId,kitRef,'step',100)},
     {label:tr(L,'Reset','إعادة'),active:!p,act:()=>setKitParam(hostEl,screenId,kitRef,'step',0)}
    ]
   }
  };
  return map[partId]||null;
 }

 const beats=[
  {label:{en:'Glucose chain ⇌ ring',ar:'سلسلة وحلقة الغلوكوز'},caption:{en:'Monosaccharides include glucose, galactose and fructose. Glucose (C₆H₁₂O₆) exists as an open chain and as a ring.',ar:'من السكريات الأحادية: الغلوكوز والغالاكتوز والفركتوز. يوجد الغلوكوز (C₆H₁₂O₆) على شكل سلسلة مفتوحة وحلقة.'},set:{step:100},act:'m0',cam:'observer',play:true},
  {label:{en:'Sucrose by condensation',ar:'السكروز بالتكاثف'},caption:{en:'Disaccharides form by condensation: glucose + fructose → sucrose + water.',ar:'تتكوّن السكريات الثنائية بالتكاثف: غلوكوز + فركتوز ← سكروز + ماء.'},set:{step:100},act:'m1',cam:'observer',play:true},
  {label:{en:'Polysaccharides',ar:'السكريات العديدة'},caption:{en:'Starch, glycogen and cellulose are polysaccharides — long chains of glucose units.',ar:'النشا والغلايكوجين والسيليلوز سكريات عديدة — سلاسل طويلة من وحدات الغلوكوز.'},set:{step:30},act:'m2',cam:'observer',play:true},
  {label:{en:'Stearic vs oleic acid',ar:'حمض الستياريك مقابل الأوليك'},caption:{en:'Stearic acid is saturated (straight, no double bonds). Oleic acid is unsaturated (a C=C double bond puts a kink in the chain).',ar:'حمض الستياريك مشبع (مستقيم، بلا روابط ثنائية). حمض الأوليك غير مشبع (رابطة ثنائية C=C تصنع انحناءً في السلسلة).'},set:{step:50},act:'m3',cam:'observer',play:true},
  {label:{en:'Triglycerides & ester bonds',ar:'ثلاثيات الغليسريد والروابط الإسترية'},caption:{en:'Glycerol joins three fatty acids by ester bonds (see the Esterification lab link below). Unsaturated = liquid oils; saturated = solid fats.',ar:'يرتبط الغليسرول بثلاثة أحماض دهنية بروابط إسترية (انظر رابط مختبر الأسترة أدناه). غير المشبعة زيوت سائلة والمشبعة دهون صلبة.'},set:{step:100},act:'m4',cam:'observer',play:true},
  {label:{en:'Saponification with NaOH',ar:'التصبُّن مع NaOH'},caption:{en:'Saponification: a triglyceride with strong base (NaOH) gives glycerol and soap. Phospholipids form cell-membrane bilayers; waxes and steroids are also lipids.',ar:'التصبُّن: ثلاثي غليسريد مع قاعدة قوية (NaOH) يعطي غليسرولًا وصابونًا. الفوسفوليبيدات تكوّن طبقات مزدوجة في أغشية الخلايا، والشموع والستيرويدات من الدهون أيضًا.'},set:{step:100},act:'m5',cam:'observer',play:true}
 ];

 const mod={
  init:initState,step,readout,draw2d,three,
  act(name,s){
   if(name&&name[0]==='m'){s.mode=Number(name.slice(1));s.prog=s.mode===5||s.mode===0||s.mode===1||s.mode===4?1:.5}
   if(board)board.close();
  }
 };

 function mount(){
  hostEl=$(hostId);if(!hostEl)return null;
  kitRef=SimKit.mount(hostEl,{
   id:screenId,no3d:!is3dMode,lang:lifeLang,
   title:SCREEN_TITLES[screenId],
   alt:{en:'Carbohydrates and lipids structures',ar:'تراكيب الكربوهيدرات والدهون'},
   params:[
    {id:'step',label:{en:'Reaction / view progress',ar:'تقدّم التفاعل / العرض'},min:0,max:100,step:5,value:100,unit:'%'}
   ],
   beats:is3dMode?beats:[],module:mod
  });
  kitRef.act=name=>{mod.act(name,kitRef.state,kitRef.P)};
  if(!is3dMode)board=createTapBoard(screenId,hostEl,getCardSpec);
  wireLangSync(hostEl,kitRef);
  KITS[screenId]=kitRef;
  window[is3dMode?'__lfCarb3d':'__lfCarb']=kitRef;
  return kitRef;
 }
 return {mount};
}

/* =========================================================
   4. DNA & RNA (3D: #dna3d, 2D: #dna)
   ========================================================= */
function makeDnaModule(is3dMode){
 const screenId=is3dMode?'dna3d':'dna';
 const hostId='#p-'+screenId;
 let hostEl=null,kitRef=null,board=null,G3=null;

 const COMP={A:'T',T:'A',G:'C',C:'G'};
 const HBONDS={A:2,T:2,G:3,C:3};
 const STRANDS=[
  ['A','G','C','T','A','G'],
  ['G','A','T','C','G','T'],
  ['C','T','A','G','T','C']
 ];

 function initState(){
  const tpl=STRANDS[0].slice();
  return {
   t:0,strandIdx:0,isRna:false,practice:true,
   tpl,
   /* Start with 3 paired and 3 missing (?) so students immediately see both paired H-bonds and gaps to match */
   ans:['T',null,'G',null,'T',null],
   selRow:1,
   wrongMsg:null,
   sndMatch:false
  };
 }

 function step(dt,P,s){
  s.t+=dt;
 }

 function baseColor(b,pal){
  return b==='A'?pal.A:b==='T'?pal.T:b==='G'?pal.G:b==='C'?pal.Cb:b==='U'?pal.U:pal.C;
 }
 function baseHex(b){
  return b==='A'?CPK3.A:b==='T'?CPK3.T:b==='G'?CPK3.G:b==='C'?CPK3.Cb:CPK3.U;
 }

 function readout(s,P,L){
  if(s.isRna){
   return [
    roRow('Nucleic acid','الحمض النووي','RNA (usually single-stranded)','RNA (شريط مفرد عادةً)',L),
    roRow('Sugar','السكر','Ribose','الرايبوز',L),
    roRow('Nitrogen bases','القواعد النيتروجينية','A, U (uracil), G, C — no T','A وU (يوراسيل) وG وC — بلا T',L)
   ];
  }
  const b1=s.tpl[s.selRow],b2=s.practice?s.ans[s.selRow]:COMP[b1];
  const matched=b2===COMP[b1];
  const doneCount=s.tpl.filter((b,i)=>(s.practice?s.ans[i]:COMP[b])===COMP[b]).length;
  return [
   roRow('Structure','البنية','DNA double helix','لولب مزدوج من DNA',L),
   roRow('Selected pair','الزوج المحدّد',matched?`${b1}–${b2} (${HBONDS[b1]} H-bonds)`:`${b1}–? (tap to match)`,matched?`${b1}–${b2} (${HBONDS[b1]} روابط هيدروجينية)`:`${b1}–? (انقر للمطابقة)`,L),
   roRow('Matched pairs','الأزواج المتطابقة',`${doneCount} / 6`,`${doneCount} / 6`,L)
  ];
 }

 function syncUI(s,P){
  if(!hostEl)return;
  const L=lifeLang,pal=atomPalette(isDark());
  const note=s.isRna
   ?tr(L,'RNA has the sugar ribose, uses uracil (U) instead of thymine (T), and is usually single-stranded.','يحتوي RNA على سكر الرايبوز، ويستخدم اليوراسيل (U) بدل الثايمين (T)، ويكون عادةً شريطًا مفردًا.')
   :tr(L,'A nucleotide has a sugar, a phosphate group and a nitrogen base. Tap any ? base to match A–T (2 H-bonds) and G–C (3 H-bonds).','يتكوّن النيوكليوتيد من سكر ومجموعة فوسفات وقاعدة نيتروجينية. انقر على أي قاعدة ? لمطابقة A–T (رابطتان هيدروجينيتان) وG–C (3 روابط).');
  const key=keyHTML([
   [pal.P,'P','phosphate group','مجموعة فوسفات'],
   [pal.A,'A','adenine','أدينين'],
   [s.isRna?pal.U:pal.T,s.isRna?'U':'T',s.isRna?'uracil (RNA)':'thymine (DNA)',s.isRna?'يوراسيل (RNA)':'ثايمين (DNA)'],
   [pal.G,'G','guanine','غوانين'],
   [pal.Cb,'C','cytosine','سايتوسين']
  ],L);
  ensureBelow(hostEl,note,key,L);

  ensureCalmPanel(hostEl,screenId,L,{
   tip:is3dMode
    ?{en:'Drag to turn the 3D double helix, or switch between DNA and RNA.',ar:'اسحب لتدوير اللولب المزدوج ثلاثي الأبعاد، أو بدّل بين DNA وRNA.'}
    :{en:'Tap a missing base (?), base pair, sugar or phosphate to see what it is or change it.',ar:'انقر على قاعدة ناقصة (?) أو زوج قواعد أو سكر أو فوسفات لمعرفة ما هو أو تغييره.'},
   buildRow:(row)=>{
    row.innerHTML='<button type="button" class="btn" data-act="rna"></button><button type="button" class="btn" data-act="match"></button>';
    row.querySelector('[data-act="rna"]').addEventListener('click',()=>{
     s.isRna=!s.isRna;s.wrongMsg=null;
     if(board)board.close();
    });
    row.querySelector('[data-act="match"]').addEventListener('click',()=>{
     s.isRna=false;
     const allDone=s.tpl.every((b,i)=>s.ans[i]===COMP[b]);
     if(allDone){
      s.practice=true;
      s.ans=s.tpl.map((b,i)=>i%2===0?COMP[b]:null);
     }else{
      s.practice=true;
      s.ans=s.tpl.map(b=>COMP[b]);
     }
     s.wrongMsg=null;
     if(board)board.refresh();
    });
   },
   syncRow:(row,lang)=>{
    const bR=row.querySelector('[data-act="rna"]'),bM=row.querySelector('[data-act="match"]');
    bR.textContent=s.isRna?tr(lang,'Switch to DNA','بدّل إلى DNA'):tr(lang,'Switch to RNA','بدّل إلى RNA');
    bR.setAttribute('aria-pressed',String(s.isRna));
    const allDone=s.tpl.every((b,i)=>s.ans[i]===COMP[b]);
    bM.textContent=allDone?tr(lang,'Practice matching','تدرّب على المطابقة'):tr(lang,'Match all pairs','مطابقة كل الأزواج');
    bM.setAttribute('aria-pressed',String(!s.isRna&&allDone));
   },
   moreTop:(top)=>{
    top.innerHTML='<div class="life-subhead"></div><div class="life-actions"><button type="button" class="btn" data-act="new"></button></div>';
    top.querySelector('[data-act="new"]').addEventListener('click',()=>{
     s.strandIdx=(s.strandIdx+1)%STRANDS.length;
     s.tpl=STRANDS[s.strandIdx].slice();
     s.ans=s.tpl.map((b,i)=>i%2===0?COMP[b]:null);
     s.isRna=false;s.wrongMsg=null;
     if(board)board.close();
    });
   },
   syncMoreTop:(top,lang)=>{
    top.querySelector('.life-subhead').textContent=tr(lang,'Template sequence','تتابع الشريط القالب');
    top.querySelector('[data-act="new"]').textContent=tr(lang,'New DNA strand','شريط DNA جديد');
   },
   info:{
    en:'Key words: nucleotide (sugar + phosphate group + nitrogen base) · base pair (A–T with 2 hydrogen bonds, G–C with 3 hydrogen bonds) · DNA (double helix with deoxyribose and T) · RNA (usually single-stranded, with ribose and U instead of T).',
    ar:'مصطلحات أساسية: نيوكليوتيد (سكر + مجموعة فوسفات + قاعدة نيتروجينية) · زوج قواعد (A–T برابطتين هيدروجينيتين، G–C بثلاث روابط) · DNA (لولب مزدوج بسكر منقوص الأكسجين وT) · RNA (شريط مفرد عادةً، بسكر الرايبوز وU بدل T).'
   }
  });
 }

 function draw2d(ctx,v,col,s,P){
  const w=v.w,h=v.h,dark=col.dark,pal=atomPalette(dark),L=lifeLang;
  ctx.fillStyle=col.stage;ctx.fillRect(0,0,w,h);
  const bgTag=dark?'rgba(15,23,42,.82)':'rgba(255,255,255,.88)';
  const cx=w/2,topY=h*.14,botY=h*.88,n=6,dy=(botY-topY)/(n-1);
  const spread=Math.min(138,w*.26),sc=Math.min(1,w/520);
  const xL=s.isRna?cx-40*sc:cx-spread,xR=cx+spread;

  /* Backbone vertical lines */
  drawBond2D(ctx,xL,topY,xL,botY,pal.P,{w:3.5});
  if(!s.isRna)drawBond2D(ctx,xR,topY,xR,botY,pal.P,{w:3.5});

  const picks=[];
  for(let i=0;i<n;i++){
   const y=topY+i*dy;
   const b1=s.isRna?(s.tpl[i]==='T'?'U':s.tpl[i]):s.tpl[i];
   const b2=s.isRna?null:(s.practice?s.ans[i]:COMP[b1]);
   const matched=!s.isRna&&b2===COMP[b1];
   const isSel=i===s.selRow;

   /* Highlight selected row softly */
   if(isSel){
    ctx.save();ctx.fillStyle=alpha2(pal.N,dark?.14:.08);
    ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(xL-48*sc,y-22,s.isRna?210*sc:(xR-xL+96*sc),44,10);
    else ctx.rect(xL-48*sc,y-22,s.isRna?210*sc:(xR-xL+96*sc),44);
    ctx.fill();ctx.restore();
   }

   /* Left nucleotide: Phosphate (P) + Sugar pentagon + Base */
   drawAtom2D(ctx,xL-28*sc,y-14,9.5*sc,'P',pal.P,dark);
   /* Sugar pentagon */
   ctx.save();ctx.fillStyle=s.isRna?pal.U:pal.N;ctx.strokeStyle=dark?'#0f172a':'#fff';ctx.lineWidth=1.5;
   ctx.beginPath();
   for(let k=0;k<5;k++){
    const a=-Math.PI/2+k*TAU/5,px=xL+Math.cos(a)*13*sc,py=y+Math.sin(a)*13*sc;
    if(k===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
   }
   ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
   ctx.fillStyle='#fff';ctx.font=`700 ${Math.round(9*sc)}px var(--data,monospace)`;ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillText(s.isRna?'R':'D',xL,y+1);

   /* Left base bar */
   const bw=Math.min(54,spread*.46);
   ctx.save();ctx.fillStyle=baseColor(b1,pal);
   ctx.beginPath();
   if(ctx.roundRect)ctx.roundRect(xL+18*sc,y-14,bw,28,7);else ctx.rect(xL+18*sc,y-14,bw,28);
   ctx.fill();
   ctx.fillStyle='#fff';ctx.font='700 14px var(--data,monospace)';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillText(b1,xL+18*sc+bw/2,y+1);ctx.restore();

   if(!s.isRna){
    /* Right nucleotide: Sugar + Phosphate + Base (or ? button) */
    drawAtom2D(ctx,xR+28*sc,y+14,9.5*sc,'P',pal.P,dark);
    ctx.save();ctx.fillStyle=pal.N;ctx.strokeStyle=dark?'#0f172a':'#fff';ctx.lineWidth=1.5;
    ctx.beginPath();
    for(let k=0;k<5;k++){
     const a=Math.PI/2+k*TAU/5,px=xR+Math.cos(a)*13*sc,py=y+Math.sin(a)*13*sc;
     if(k===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
    }
    ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
    ctx.fillStyle='#fff';ctx.font=`700 ${Math.round(9*sc)}px var(--data,monospace)`;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText('D',xR,y+1);

    const rx=xR-18*sc-bw;
    ctx.save();
    ctx.fillStyle=matched?baseColor(b2,pal):(dark?'#1e293b':'#e2e8f0');
    ctx.strokeStyle=matched?'transparent':pal.N;ctx.lineWidth=2;
    ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(rx,y-14,bw,28,7);else ctx.rect(rx,y-14,bw,28);
    ctx.fill();if(!matched)ctx.stroke();
    ctx.fillStyle=matched?'#fff':col.ink;ctx.font='700 14px var(--data,monospace)';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(matched?b2:'?',rx+bw/2,y+1);ctx.restore();

    /* Hydrogen bonds (2 for A-T, 3 for G-C) */
    if(matched){
     const nb=HBONDS[b1],hx1=xL+22*sc+bw,hx2=rx-4;
     ctx.save();ctx.strokeStyle=pal.O;ctx.lineWidth=2.2;ctx.setLineDash([4,4]);
     for(let hbi=0;hbi<nb;hbi++){
      const hy=y+(hbi-(nb-1)/2)*7;
      ctx.beginPath();ctx.moveTo(hx1,hy);ctx.lineTo(hx2,hy);ctx.stroke();
     }
     ctx.restore();
    }

    picks.push({
     id:'base'+i,shape:'rect',
     label:tr(L,`Match base for ${b1} (row ${i+1})`,`طابق القاعدة مع ${b1} (صف ${i+1})`),
     attrs:{x:rx-4,y:y-20,width:bw+12,height:40,rx:8},
     center:{x:rx+bw/2,y}
    });
   }
  }

  /* Selected pair, sugar, and phosphate pick targets */
  const selY=topY+s.selRow*dy;
  if(!s.isRna){
   picks.push({id:'pair',shape:'rect',label:tr(L,'Base pair hydrogen bonds','الروابط الهيدروجينية لزوج القواعد'),attrs:{x:cx-32,y:selY-20,width:64,height:40,rx:8},center:{x:cx,y:selY}});
  }
  picks.push(
   {id:'sugar',shape:'circle',label:tr(L,s.isRna?'Sugar (ribose)':'Sugar (deoxyribose)',s.isRna?'السكر (الرايبوز)':'السكر (منقوص الأكسجين)'),attrs:{cx:xL,cy:topY,r:22},center:{x:xL,y:topY}},
   {id:'phos',shape:'circle',label:tr(L,'Phosphate group (P)','مجموعة الفوسفات (P)'),attrs:{cx:xL-28*sc,cy:topY-14,r:22},center:{x:xL-28*sc,y:topY-14}}
  );

  drawTag2D(ctx,s.isRna?tr(L,'RNA — single strand (ribose, U)','RNA — شريط مفرد (رايبوز، U)'):tr(L,'DNA — A–T (2 H-bonds) · G–C (3 H-bonds)','DNA — A–T (رابطتان) · G–C (3 روابط)'),cx,h*.055,s.isRna?pal.U:pal.N,bgTag);

  if(!is3dMode&&hostEl&&board){
   const ov=ensureOverlay(hostEl);
   if(ov){
    board.syncPicks(ov.svg,picks);
    syncKnob(ov.svg,'dna-drag',{
     x:Math.max(24,xL-56*sc),y:selY,axis:'y',color:pal.N,board,tapPart:s.isRna?'sugar':'pair',
     min:1,max:6,val:s.selRow+1,
     label:tr(L,'Slide up or down to focus a nucleotide row','اسحب للأعلى أو للأسفل لتحديد صف النيوكليوتيد'),
     valText:tr(L,`Row ${s.selRow+1} of 6`,`صف ${s.selRow+1} من 6`),
     onDrag:pt=>{
      const idx=Math.max(0,Math.min(5,Math.round((pt.y-topY)/dy)));
      s.selRow=idx;
      setKitParam(hostEl,screenId,kitRef,'row',idx+1);
     },
     onStep:d=>{
      const idx=Math.max(0,Math.min(5,s.selRow+d));
      s.selRow=idx;
      setKitParam(hostEl,screenId,kitRef,'row',idx+1);
     }
    });
   }
  }
  syncUI(s,P);
 }

 const three=is3dMode?{
  look:{floor:false,sky:false},
  build(TH,sc){
   mkLights3D(TH,sc);
   const grp=new TH.Group();sc.add(grp);
   const rows=[];
   for(let i=0;i<6;i++){
    const g=new TH.Group();
    const p1=mkSphere3D(TH,.26,CPK3.P),s1=mkSphere3D(TH,.3,CPK3.N);
    const p2=mkSphere3D(TH,.26,CPK3.P),s2=mkSphere3D(TH,.3,CPK3.N);
    const b1=mkCyl3D(TH,.16,CPK3.A),b2=mkCyl3D(TH,.16,CPK3.T);
    const hbs=[mkCyl3D(TH,.045,CPK3.O),mkCyl3D(TH,.045,CPK3.O),mkCyl3D(TH,.045,CPK3.O)];
    const bb1=mkCyl3D(TH,.09,CPK3.P),bb2=mkCyl3D(TH,.09,CPK3.P);
    g.add(p1,s1,p2,s2,b1,b2,hbs[0],hbs[1],hbs[2],bb1,bb2);
    grp.add(g);
    rows.push({g,p1,s1,p2,s2,b1,b2,hbs,bb1,bb2});
   }
   G3={grp,rows};
  },
  update(TH,s,P){
   const T3=G3;if(!T3)return;
   const R=1.75;
   const pts1=[],pts2=[];
   for(let i=0;i<6;i++){
    const ang=i*.62,y=(2.5-i)*1.05;
    const x1=Math.cos(ang)*R,z1=Math.sin(ang)*R;
    const x2=-x1,z2=-z1;
    pts1.push([x1,y,z1]);pts2.push([x2,y,z2]);
    const rw=T3.rows[i];
    const base1=s.isRna?(s.tpl[i]==='T'?'U':s.tpl[i]):s.tpl[i];
    const base2=s.isRna?null:(s.practice?s.ans[i]:COMP[base1]);
    const matched=!s.isRna&&base2===COMP[base1];
    rw.s1.position.set(x1,y,z1);rw.s1.material.color.setHex(s.isRna?CPK3.U:CPK3.N);
    rw.p1.position.set(x1*1.2,y+.35,z1*1.2);
    rw.b1.material.color.setHex(baseHex(base1));
    placeBond3D(TH,rw.b1,[x1,y,z1],[x1*.2,y,z1*.2]);

    rw.s2.visible=rw.p2.visible=!s.isRna;
    rw.b2.visible=matched;
    if(!s.isRna){
     rw.s2.position.set(x2,y,z2);rw.p2.position.set(x2*1.2,y-.35,z2*1.2);
     if(matched){
      rw.b2.material.color.setHex(baseHex(base2));
      placeBond3D(TH,rw.b2,[x2,y,z2],[x2*.2,y,z2*.2]);
     }
    }
    const nh=matched?HBONDS[base1]:0;
    rw.hbs.forEach((hb,k)=>{
     hb.visible=k<nh;
     if(hb.visible){
      const dy=(k-(nh-1)/2)*.14;
      placeBond3D(TH,hb,[x1*.2,y+dy,z1*.2],[x2*.2,y+dy,z2*.2]);
     }
    });
    rw.bb1.visible=i>0;rw.bb2.visible=i>0&&!s.isRna;
    if(i>0){
     placeBond3D(TH,rw.bb1,pts1[i-1],pts1[i]);
     if(!s.isRna)placeBond3D(TH,rw.bb2,pts2[i-1],pts2[i]);
    }
   }
   T3.grp.rotation.y=s.t*.38;
   syncUI(s,P);
  },
  observer:()=>({pos:[0,0.4,8.8],look:[0,0,0]}),
  zoom:()=>({pos:[0,0.2,4.8],look:[0,0,0]}),
  ride:(s)=>({pos:[Math.cos(s.t*.45)*4.2,1.2,Math.sin(s.t*.45)*4.2],look:[0,0,0]})
 }:null;

 function getCardSpec(partId,L){
  const s=kitRef.state;
  if(partId.startsWith('base')){
   const idx=Number(partId.slice(4));
   s.selRow=idx;
   const b1=s.tpl[idx],need=COMP[b1],cur=s.ans[idx];
   return {
    title:tr(L,`Choose matching base for ${b1}`,`اختر القاعدة المطابقة للقاعدة ${b1}`),
    means:tr(L,'In DNA, A always pairs with T (2 hydrogen bonds) and G always pairs with C (3 hydrogen bonds).','في DNA ترتبط A دائمًا بـ T (رابطتان هيدروجينيتان) وترتبط G دائمًا بـ C (3 روابط هيدروجينية).'),
    kind:s.wrongMsg?s.wrongMsg:(cur===need?tr(L,`Correct: ${b1}–${need} (${HBONDS[b1]} H-bonds)`,`صحيح: ${b1}–${need} (${HBONDS[b1]} روابط هيدروجينية)`):null),
    choices:['A','T','G','C'].map(ch=>({
     label:ch,active:cur===ch,
     act:()=>{
      if(ch===need){s.ans[idx]=ch;s.wrongMsg=null}
      else{s.wrongMsg=tr(L,`${b1} does not pair with ${ch}. Try ${need === 'T' || need === 'A' ? 'A–T' : 'G–C'}.`,`لا ترتبط ${b1} مع ${ch}. جرّب قاعدة ${need === 'T' || need === 'A' ? 'A–T' : 'G–C'}.`)}
     }
    }))
   };
  }
  if(partId==='pair'){
   const b1=s.tpl[s.selRow],b2=COMP[b1];
   return {
    title:tr(L,`Base pair ${b1}–${b2}`,`زوج القواعد ${b1}–${b2}`),
    means:tr(L,`Held together by ${HBONDS[b1]} hydrogen bonds. A–T has 2 H-bonds; G–C has 3 H-bonds.`,`ترتبطان معًا بـ ${HBONDS[b1]} روابط هيدروجينية. A–T لها رابطتان؛ G–C لها 3 روابط.`),
    choices:[
     {label:tr(L,'DNA (double helix)','DNA (لولب مزدوج)'),active:!s.isRna,act:()=>{s.isRna=false}},
     {label:tr(L,'RNA (single strand)','RNA (شريط مفرد)'),active:s.isRna,act:()=>{s.isRna=true}}
    ]
   };
  }
  if(partId==='sugar'){
   return {
    title:tr(L,s.isRna?'Sugar: ribose (RNA)':'Sugar: deoxyribose (DNA)',s.isRna?'السكر: الرايبوز (RNA)':'السكر: منقوص الأكسجين (DNA)'),
    means:tr(L,'A nucleotide has a sugar, a phosphate group and a nitrogen base. RNA has ribose, uses uracil (U) instead of thymine (T), and is usually single-stranded.','يتكوّن النيوكليوتيد من سكر ومجموعة فوسفات وقاعدة نيتروجينية. يحتوي RNA على الرايبوز، ويستخدم اليوراسيل (U) بدل T، ويكون شريطًا مفردًا عادةً.'),
    choices:[
     {label:'DNA',active:!s.isRna,act:()=>{s.isRna=false}},
     {label:'RNA',active:s.isRna,act:()=>{s.isRna=true}}
    ]
   };
  }
  if(partId==='phos'){
   return {
    title:tr(L,'Phosphate group (P)','مجموعة الفوسفات (P)'),
    means:tr(L,'Part of every nucleotide (sugar + phosphate group + nitrogen base). Links sugars into the DNA or RNA backbone.','جزء من كل نيوكليوتيد (سكر + مجموعة فوسفات + قاعدة نيتروجينية)، ويربط السكريات معًا في هيكل DNA أو RNA.')
   };
  }
  return null;
 }

 const beats=[
  {label:{en:'Nucleotides & DNA helix',ar:'النيوكليوتيدات ولولب DNA'},caption:{en:'A nucleotide has a sugar, a phosphate group and a nitrogen base. DNA forms a double helix.',ar:'يتكوّن النيوكليوتيد من سكر ومجموعة فوسفات وقاعدة نيتروجينية، ويشكّل DNA لولبًا مزدوجًا.'},set:{row:2},act:'dnaPrac',cam:'observer',play:true},
  {label:{en:'Base pairs & H-bonds',ar:'أزواج القواعد والروابط الهيدروجينية'},caption:{en:'A pairs with T by 2 hydrogen bonds, and G pairs with C by 3 hydrogen bonds. Tap any ? on 2D to match the missing bases.',ar:'ترتبط A مع T برابطتين هيدروجينيتين، وG مع C بثلاث روابط هيدروجينية. انقر على أي ? في 2D لمطابقة القواعد الناقصة.'},set:{row:2},act:'dnaAll',cam:'zoom',play:true},
  {label:{en:'Switch to RNA',ar:'التبديل إلى RNA'},caption:{en:'RNA has the sugar ribose, uses uracil (U) instead of thymine (T), and is usually single-stranded.',ar:'يحتوي RNA على سكر الرايبوز، ويستخدم اليوراسيل (U) بدل الثايمين (T)، ويكون عادةً شريطًا مفردًا.'},set:{row:1},act:'rna',cam:'observer',play:true}
 ];

 const mod={
  init:initState,step,readout,draw2d,three,
  onParam(id,v,s){if(id==='row')s.selRow=Math.max(0,Math.min(5,v-1))},
  act(name,s){
   if(name==='dnaPrac'){s.isRna=false;s.practice=true;s.ans=s.tpl.map((b,i)=>i%2===0?COMP[b]:null)}
   if(name==='dnaAll'){s.isRna=false;s.practice=true;s.ans=s.tpl.map(b=>COMP[b])}
   if(name==='rna'){s.isRna=true}
   if(board)board.close();
  }
 };

 function mount(){
  hostEl=$(hostId);if(!hostEl)return null;
  kitRef=SimKit.mount(hostEl,{
   id:screenId,no3d:!is3dMode,lang:lifeLang,
   title:SCREEN_TITLES[screenId],
   alt:{en:'DNA double helix and RNA base pairing',ar:'اللولب المزدوج للحمض النووي DNA وRNA'},
   params:[
    {id:'row',label:{en:'Focus base pair',ar:'تحديد زوج القواعد'},min:1,max:6,step:1,value:2,unit:''}
   ],
   beats:is3dMode?beats:[],module:mod
  });
  kitRef.act=name=>{mod.act(name,kitRef.state,kitRef.P)};
  if(!is3dMode)board=createTapBoard(screenId,hostEl,getCardSpec);
  wireLangSync(hostEl,kitRef);
  KITS[screenId]=kitRef;
  window[is3dMode?'__lfDna3d':'__lfDna']=kitRef;
  return kitRef;
 }
 return {mount};
}

/* =========================================================
   5. CHALLENGE (#chal) — 10 GEN questions (EN & MSA Arabic)
   ========================================================= */
let chalScore=0,chalTotal=0,chalAnswered=false,chalCur=null,chalOrder=[],chalIdx=0,chalRenderedLang='en';

const GEN=[
 /* 1. What leaves in condensation */
 ()=>{
  return {
   q:{en:'When two amino acids join in a condensation reaction, what small molecule leaves?',ar:'عندما يرتبط حمضان أمينيان في تفاعل تكاثف، ما الجزيء الصغير الذي يغادر؟'},
   opts:[
    {en:'A water molecule (H₂O)',ar:'جزيء ماء (H₂O)',ok:true},
    {en:'Carbon dioxide (CO₂)',ar:'ثاني أكسيد الكربون (CO₂)'},
    {en:'Oxygen gas (O₂)',ar:'غاز الأكسجين (O₂)'},
    {en:'Sodium hydroxide (NaOH)',ar:'هيدروكسيد الصوديوم (NaOH)'}
   ],
   why:{en:'Condensation removes H from one molecule and OH from the other as a water molecule (H₂O).',ar:'يزيل تفاعل التكاثف ذرة H من جزيء ومجموعة OH من الآخر على شكل جزيء ماء (H₂O).'}
  };
 },
 /* 2. Which bond forms */
 ()=>{
  return {
   q:{en:'Which bond joins two amino acids together in a dipeptide?',ar:'ما الرابطة التي تربط حمضين أمينيين معًا لتكوين ثنائي الببتيد؟'},
   opts:[
    {en:'A peptide bond (an amide linkage)',ar:'رابطة ببتيدية (رابطة أميدية)',ok:true},
    {en:'An ester bond',ar:'رابطة إسترية'},
    {en:'A hydrogen bond',ar:'رابطة هيدروجينية'},
    {en:'A C=C double bond',ar:'رابطة ثنائية C=C'}
   ],
   why:{en:'Amino acids join by a peptide bond, which is an amide linkage (−CO−NH−).',ar:'ترتبط الأحماض الأمينية برابطة ببتيدية، وهي رابطة أميدية (−CO−NH−).'}
  };
 },
 /* 3. Dipeptide order */
 ()=>{
  return {
   q:{en:'How do the dipeptides Gly-Phe and Phe-Gly compare?',ar:'كيف يُقارن ثنائي الببتيد Gly-Phe بثنائي الببتيد Phe-Gly؟'},
   opts:[
    {en:'They are different molecules because the amino acid order is reversed',ar:'هما جزيئان مختلفان لأن ترتيب الحمضين الأمينيين معكوس',ok:true},
    {en:'They are the exact same molecule',ar:'هما الجزيء نفسه تمامًا'},
    {en:'One is a carbohydrate and the other is a lipid',ar:'أحدهما كربوهيدرات والآخر دهن'},
    {en:'Gly-Phe is a polypeptide of many units',ar:'Gly-Phe عديد ببتيد مكوّن من وحدات كثيرة'}
   ],
   why:{en:'Gly-Phe and Phe-Gly have different groups at their free −NH₂ and −COOH ends, so they are different molecules.',ar:'يختلف Gly-Phe عن Phe-Gly في الذرات عند طرفي −NH₂ و−COOH الحرَّين، لذا فهما جزيئان مختلفان.'}
  };
 },
 /* 4. Effect of denaturing (includes real-mistake distractor) */
 ()=>{
  return {
   q:{en:'What happens when heat denatures a protein?',ar:'ماذا يحدث عندما تُمسِّخ الحرارة بروتينًا؟'},
   opts:[
    {en:'Its 3D folded shape is destroyed so it stops working, while peptide bonds stay intact',ar:'يتدمّر شكله ثلاثي الأبعاد فيتوقف عن العمل، بينما تبقى الروابط الببتيدية سليمة',ok:true},
    {en:'Denaturing breaks the peptide bonds between amino acids',ar:'التمسُّخ يكسر الروابط الببتيدية بين الأحماض الأمينية'},
    {en:'It turns the protein into a polysaccharide',ar:'يحوّل البروتين إلى سكر عديد'},
    {en:'It doubles the number of amino acids in the chain',ar:'يضاعف عدد الأحماض الأمينية في السلسلة'}
   ],
   why:{en:'Heat breaks the hydrogen bonds holding the 3D helix and sheet, unfolding the protein without breaking peptide bonds.',ar:'تكسر الحرارة الروابط الهيدروجينية التي تثبّت اللولب والصفيحة ثلاثية الأبعاد دون كسر الروابط الببتيدية.'}
  };
 },
 /* 5. What an enzyme changes (includes real-mistake distractor) */
 ()=>{
  return {
   q:{en:'How does an enzyme speed up a chemical reaction?',ar:'كيف يسرّع الإنزيم التفاعل الكيميائي؟'},
   opts:[
    {en:'It lowers the activation energy while start and end energies stay the same',ar:'يخفض طاقة التنشيط بينما تبقى طاقتا البداية والنهاية كما هما',ok:true},
    {en:'An enzyme changes ΔH (the overall energy change)',ar:'يغيّر الإنزيم ΔH (التغيّر الكلي في الطاقة)'},
    {en:'It raises the activation energy barrier',ar:'يرفع حاجز طاقة التنشيط'},
    {en:'It breaks the substrate without an active site',ar:'يكسر الركيزة دون موقع نشط'}
   ],
   why:{en:'An enzyme binds the substrate in its active site and lowers activation energy without changing start or end energy (ΔH).',ar:'يربط الإنزيم الركيزة في موقعه النشط ويخفض طاقة التنشيط دون تغيير طاقة البداية أو النهاية (ΔH).'}
  };
 },
 /* 6. Mono / di / polysaccharide (includes real-mistake distractor) */
 ()=>{
  const pick=Math.floor(Math.random()*3);
  if(pick===0)return {
   q:{en:'Which statement correctly classifies glucose (C₆H₁₂O₆)?',ar:'أي عبارة تصنّف الغلوكوز (C₆H₁₂O₆) تصنيفًا صحيحًا؟'},
   opts:[
    {en:'Glucose is a monosaccharide (one sugar unit, chain or ring)',ar:'الغلوكوز سكر أحادي (وحدة سكر واحدة، سلسلة أو حلقة)',ok:true},
    {en:'Glucose is a disaccharide',ar:'الغلوكوز سكر ثنائي'},
    {en:'Glucose is a polysaccharide',ar:'الغلوكوز سكر عديد'},
    {en:'Glucose is a saturated fatty acid',ar:'الغلوكوز حمض دهني مشبع'}
   ],
   why:{en:'Glucose, galactose and fructose are monosaccharides. Sucrose is a disaccharide, and starch, glycogen and cellulose are polysaccharides.',ar:'الغلوكوز والغالاكتوز والفركتوز سكريات أحادية، والسكروز سكر ثنائي، والنشا والغلايكوجين والسيليلوز سكريات عديدة.'}
  };
  if(pick===1)return {
   q:{en:'Glucose + fructose → sucrose + water. What type of carbohydrate is sucrose?',ar:'غلوكوز + فركتوز ← سكروز + ماء. ما نوع الكربوهيدرات الذي يمثّله السكروز؟'},
   opts:[
    {en:'A disaccharide (two monosaccharides joined by condensation)',ar:'سكر ثنائي (سكران أحاديان ارتبطا بالتكاثف)',ok:true},
    {en:'A monosaccharide',ar:'سكر أحادي'},
    {en:'A polysaccharide',ar:'سكر عديد'},
    {en:'A polypeptide',ar:'عديد ببتيد'}
   ],
   why:{en:'Two monosaccharides (glucose + fructose) join by condensation to make the disaccharide sucrose and water.',ar:'يرتبط سكران أحاديان (غلوكوز + فركتوز) بالتكاثف لتكوين السكر الثنائي السكروز والماء.'}
  };
  return {
   q:{en:'Starch, glycogen and cellulose are long chains of glucose units. What are they called?',ar:'النشا والغلايكوجين والسيليلوز سلاسل طويلة من وحدات الغلوكوز. ماذا تُسمّى؟'},
   opts:[
    {en:'Polysaccharides',ar:'سكريات عديدة',ok:true},
    {en:'Monosaccharides',ar:'سكريات أحادية'},
    {en:'Disaccharides',ar:'سكريات ثنائية'},
    {en:'Triglycerides',ar:'ثلاثيات غليسريد'}
   ],
   why:{en:'Starch, glycogen and cellulose are polysaccharides made of long chains of glucose units.',ar:'النشا والغلايكوجين والسيليلوز سكريات عديدة مكوّنة من سلاسل طويلة من وحدات الغلوكوز.'}
  };
 },
 /* 7. Saturated vs unsaturated from structure */
 ()=>{
  const uns=Math.random()>.5;
  return uns?{
   q:{en:'A fatty acid chain has a C=C double bond that makes a kink (like oleic acid). How is it classified?',ar:'سلسلة حمض دهني تحتوي على رابطة ثنائية C=C تصنع انحناءً (مثل حمض الأوليك). كيف يُصنَّف؟'},
   opts:[
    {en:'Unsaturated fatty acid (forms liquid oils in triglycerides)',ar:'حمض دهني غير مشبع (يكوّن زيوتًا سائلة في ثلاثيات الغليسريد)',ok:true},
    {en:'Saturated fatty acid (straight chain, solid fats)',ar:'حمض دهني مشبع (سلسلة مستقيمة، دهون صلبة)'},
    {en:'Monosaccharide',ar:'سكر أحادي'},
    {en:'Nucleotide',ar:'نيوكليوتيد'}
   ],
   why:{en:'Oleic acid is unsaturated: its C=C double bond puts a kink in the chain, so unsaturated triglycerides are liquid oils.',ar:'حمض الأوليك غير مشبع: الرابطة الثنائية C=C تصنع انحناءً في السلسلة فتكون ثلاثيات الغليسريد غير المشبعة زيوتًا سائلة.'}
  }:{
   q:{en:'Stearic acid has no C=C double bonds and a straight chain. How is it classified?',ar:'لا يحتوي حمض الستياريك على روابط ثنائية C=C وسلسلته مستقيمة. كيف يُصنَّف؟'},
   opts:[
    {en:'Saturated fatty acid (forms solid fats in triglycerides)',ar:'حمض دهني مشبع (يكوّن دهونًا صلبة في ثلاثيات الغليسريد)',ok:true},
    {en:'Unsaturated fatty acid (kinked chain, liquid oils)',ar:'حمض دهني غير مشبع (سلسلة منحنية، زيوت سائلة)'},
    {en:'Disaccharide',ar:'سكر ثنائي'},
    {en:'Dipeptide',ar:'ثنائي ببتيد'}
   ],
   why:{en:'Stearic acid is saturated: no double bonds and a straight chain, so saturated triglycerides pack tightly into solid fats.',ar:'حمض الستياريك مشبع: بلا روابط ثنائية وسلسلته مستقيمة، فتتراص ثلاثيات الغليسريد المشبعة في دهون صلبة.'}
  };
 },
 /* 8. Saponification products */
 ()=>{
  return {
   q:{en:'In saponification, a triglyceride reacts with a strong base (NaOH). What are the products?',ar:'في تفاعل التصبُّن، يتفاعل ثلاثي الغليسريد مع قاعدة قوية (NaOH). ما الناتجان؟'},
   opts:[
    {en:'Glycerol and soap',ar:'الغليسرول والصابون',ok:true},
    {en:'Glucose and fructose',ar:'الغلوكوز والفركتوز'},
    {en:'Amino acids and water',ar:'أحماض أمينية وماء'},
    {en:'DNA and RNA',ar:'DNA وRNA'}
   ],
   why:{en:'Saponification splits the ester bonds of a triglyceride using NaOH to produce glycerol and soap.',ar:'يكسر التصبُّن الروابط الإسترية في ثلاثي الغليسريد بوساطة NaOH لينتج الغليسرول والصابون.'}
  };
 },
 /* 9. DNA matching base & H-bond count (includes real-mistake distractor A pairing with G) */
 ()=>{
  const isGC=Math.random()>.5;
  return isGC?{
   q:{en:'In a DNA double helix, which base pairs with G and how many hydrogen bonds connect them?',ar:'في اللولب المزدوج لـ DNA، أي قاعدة ترتبط مع G وكم رابطة هيدروجينية بينهما؟'},
   opts:[
    {en:'C, with 3 hydrogen bonds',ar:'C، بثلاث روابط هيدروجينية',ok:true},
    {en:'A, with 2 hydrogen bonds',ar:'A، برابطتين هيدروجينيتين'},
    {en:'T, with 3 hydrogen bonds',ar:'T، بثلاث روابط هيدروجينية'},
    {en:'C, with 2 hydrogen bonds',ar:'C، برابطتين هيدروجينيتين'}
   ],
   why:{en:'In DNA, G always pairs with C by 3 hydrogen bonds (and A pairs with T by 2 hydrogen bonds).',ar:'في DNA ترتبط G دائمًا مع C بثلاث روابط هيدروجينية (وترتبط A مع T برابطتين).'}
  }:{
   q:{en:'In a DNA double helix, which base pairs with A and how many hydrogen bonds connect them?',ar:'في اللولب المزدوج لـ DNA، أي قاعدة ترتبط مع A وكم رابطة هيدروجينية بينهما؟'},
   opts:[
    {en:'T, with 2 hydrogen bonds',ar:'T، برابطتين هيدروجينيتين',ok:true},
    {en:'G, with 2 hydrogen bonds',ar:'G، برابطتين هيدروجينيتين'},
    {en:'C, with 3 hydrogen bonds',ar:'C، بثلاث روابط هيدروجينية'},
    {en:'T, with 3 hydrogen bonds',ar:'T، بثلاث روابط هيدروجينية'}
   ],
   why:{en:'In DNA, A always pairs with T by 2 hydrogen bonds (never with G).',ar:'في DNA ترتبط A دائمًا مع T برابطتين هيدروجينيتين (ولا ترتبط أبدًا مع G).'}
  };
 },
 /* 10. Nucleotide parts & RNA differences */
 ()=>{
  return {
   q:{en:'How does RNA differ from DNA?',ar:'كيف يختلف RNA عن DNA؟'},
   opts:[
    {en:'RNA has the sugar ribose, uses uracil (U) instead of thymine (T), and is usually single-stranded',ar:'يحتوي RNA على سكر الرايبوز، ويستخدم اليوراسيل (U) بدل الثايمين (T)، ويكون عادةً شريطًا مفردًا',ok:true},
    {en:'RNA has no phosphate group in its nucleotides',ar:'لا يحتوي RNA على مجموعة فوسفات في نيوكليوتيداته'},
    {en:'RNA pairs A with G in a double helix',ar:'يربط RNA القاعدة A بالقاعدة G في لولب مزدوج'},
    {en:'RNA is made of fatty acids and glycerol',ar:'يتكوّن RNA من أحماض دهنية وغليسرول'}
   ],
   why:{en:'Every nucleotide has a sugar, phosphate group and nitrogen base. RNA uses ribose and uracil (U) and is usually single-stranded.',ar:'يتكوّن كل نيوكليوتيد من سكر ومجموعة فوسفات وقاعدة نيتروجينية؛ ويستخدم RNA سكر الرايبوز واليوراسيل (U) ويكون شريطًا مفردًا عادةً.'}
  };
 }
];

function shuffle(arr){
 const a=arr.slice();
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
function renderChal(){
 const box=$('#chalBox');if(!box||!chalCur)return;
 const L=chalLang,A=ar(L);
 chalRenderedLang=L;
 box.lang=L;box.dir=A?'rtl':'ltr';
 $('#chalH2').textContent=A?'التحدي':'Challenge';
 $('#qLang').textContent=A?'English':'عربي';
 $('#qLang').lang=A?'en':'ar';
 $('#score').textContent=A?`النتيجة ${chalScore} / ${chalTotal}`:`Score ${chalScore} / ${chalTotal}`;
 $('#qNext').textContent=A?'السؤال التالي':'Next question';
 $('#qText').textContent=isoAr(chalCur.q[L],L);
 const optsEl=$('#qOpts');optsEl.innerHTML='';
 chalCur.shuffled.forEach((o,i)=>{
  const b=document.createElement('button');b.type='button';b.className='btn';
  b.textContent=isoAr(o[L],L);
  if(chalAnswered){
   b.disabled=true;
   if(o.ok)b.classList.add('ok');
   else if(chalCur.picked===i)b.classList.add('bad');
  }
  b.addEventListener('click',()=>{
   if(chalAnswered)return;
   chalAnswered=true;chalTotal++;chalCur.picked=i;
   if(o.ok)chalScore++;
   renderChal();
  });
  optsEl.appendChild(b);
 });
 const st=$('#qStatus');
 if(chalAnswered){
  st.hidden=false;
  const right=chalCur.shuffled[chalCur.picked]&&chalCur.shuffled[chalCur.picked].ok;
  st.className='status '+(right?'ok':'bad');
  st.textContent=isoAr((right?(A?'صحيح! ':'Correct! '):(A?'ليس تمامًا. ':'Not quite. '))+chalCur.why[L],L);
 }else{
  st.hidden=true;st.textContent='';
 }
}
function nextQ(){
 if(!chalOrder.length||chalIdx>=chalOrder.length){
  chalOrder=shuffle(GEN.map((_,i)=>i));chalIdx=0;
 }
 const item=GEN[chalOrder[chalIdx++]]();
 item.shuffled=shuffle(item.opts);
 item.picked=-1;
 chalCur=item;chalAnswered=false;
 renderChal();
}
function syncChalLang(){
 if(chalRenderedLang!==chalLang)renderChal();
}

/* ---------- Boot all 9 screens ---------- */
const MODS={
 prot3d:makeProteinsModule(true),
 prot:makeProteinsModule(false),
 enz3d:makeEnzymesModule(true),
 enz:makeEnzymesModule(false),
 carb3d:makeCarbsLipidsModule(true),
 carb:makeCarbsLipidsModule(false),
 dna3d:makeDnaModule(true),
 dna:makeDnaModule(false)
};
let activeScreen='prot3d';

function drawAll(){
 Object.keys(MODS).forEach(id=>{
  if(!KITS[id])MODS[id].mount();
 });
}
window.__lifeScreen=function(id){
 activeScreen=id;
 if(MODS[id]&&!KITS[id])MODS[id].mount();
 Object.keys(KITS).forEach(k=>{if(KITS[k])KITS[k].setActive(k===id)});
 Object.keys(TAP_BOARDS).forEach(k=>{if(k!==id&&TAP_BOARDS[k])TAP_BOARDS[k].close()});
 if(id==='chal'&&!chalCur)nextQ();
};
window.__lifeReset=function(){
 if(activeScreen==='chal'){
  chalScore=0;chalTotal=0;chalOrder=[];chalIdx=0;nextQ();return;
 }
 const k=KITS[activeScreen];
 if(k&&k.goBeat)k.goBeat(0);
 if(TAP_BOARDS[activeScreen])TAP_BOARDS[activeScreen].close();
};

/* Wire Challenge buttons & initial screen */
$('#qNext').addEventListener('click',nextQ);
$('#qLang').addEventListener('click',()=>syncLanguage(lifeLang==='en'?'ar':'en'));
nextQ();

const initHash=(location.hash||'').replace('#','');
const startTab=MODS[initHash]||initHash==='chal'?initHash:'prot3d';
window.__lifeScreen(startTab);
syncChromeLang(lifeLang);
