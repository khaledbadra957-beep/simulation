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
 prot3d:{en:'Proteins',ar:'البروتينات'},
 prot:{en:'Proteins',ar:'البروتينات'},
 enz3d:{en:'Enzymes',ar:'الإنزيمات'},
 enz:{en:'Enzymes',ar:'الإنزيمات'},
 carb3d:{en:'Carbs & Lipids',ar:'الكربوهيدرات والدهون'},
 carb:{en:'Carbs & Lipids',ar:'الكربوهيدرات والدهون'},
 dna3d:{en:'DNA',ar:'الحمض النووي'},
 dna:{en:'DNA',ar:'الحمض النووي'},
 chal:{en:'Challenge',ar:'التحدي'}
};
const KITS={};
const TAP_BOARDS={};
const PANEL_OPEN={};
const LIFE_GEOM={};
window.__lifeGeom=LIFE_GEOM;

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
 if(window.LAB&&LAB.screens){LAB.screens.forEach(entry=>{if(SCREEN_TITLES[entry.id])entry.name=SCREEN_TITLES[entry.id][L]})}
 document.title=(A?'كيمياء الحياة':'The Chemistry of Life')+' — Science Labs';
 if(viewSwitch)viewSwitch.label();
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

/* The buttons of a tap card. The card is refreshed while the scene moves: the same buttons stay in place, or a press would be lost. */
function cardChoices(box,choices,L,after){
 const sig=JSON.stringify([L,choices.map(c=>[c.label,c.active==null?null:!!c.active,!!c.disabled])]);
 box.__choices=choices;
 if(box.__sig===sig)return;
 box.__sig=sig;box.innerHTML='';
 choices.forEach((c,i)=>{
  const b=document.createElement('button');b.type='button';
  b.textContent=isoAr(c.label,L);
  if(c.active!=null)b.setAttribute('aria-pressed',String(!!c.active));
  if(c.disabled)b.disabled=true;
  b.addEventListener('click',()=>{const now=box.__choices[i];if(now){now.act();after()}});
  box.appendChild(b);
 });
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
 const k=SimKit.viewScale(scene),w=Math.max(10,Math.round(r.width)/k),h=Math.max(10,Math.round(r.height)/k);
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
    const r=svg.getBoundingClientRect(),k=SimKit.viewScale(svg.parentNode);
    return {x:(ev.clientX-r.left)/k,y:(ev.clientY-r.top)/k,w:r.width/k,h:r.height/k};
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
   chEl.hidden=false;cardChoices(chEl,spec.choices,L,()=>refresh());
  }else{
   chEl.hidden=true;cardChoices(chEl,[],L);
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

/* ---------- Tap-a-part Card for 3D screens (same look, text, 44px buttons; near info.x,y on laptop, docked below 3D view on phone) ---------- */
function create3DCard(screenId,host,getSpec){
 const scene=host.querySelector('.scene'),play=host.querySelector('.play');
 if(!scene||!play)return null;
 let openId=null,lastPt={x:null,y:null};
 const card=document.createElement('div');
 card.className='life-card';card.hidden=true;card.setAttribute('role','dialog');
 card.innerHTML='<div class="life-card-head"><strong class="life-card-title"></strong><button type="button" class="life-card-x" data-close="1" aria-label="Close">×</button></div><p class="life-card-means"></p><p class="life-card-kind" hidden></p><p class="life-card-num" hidden></p><div class="life-card-choices" hidden></div>';
 scene.appendChild(card);

 ['pointerdown','pointerup','click','wheel'].forEach(ev=>card.addEventListener(ev,e=>e.stopPropagation()));
 card.querySelector('[data-close]').addEventListener('click',()=>close());
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!card.hidden&&!host.hidden){close();}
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
   const cw=card.offsetWidth||300,ch=card.offsetHeight||150,W=r.width,H=r.height;
   const rx=lastPt.x!=null?(lastPt.x-r.left):W/2,ry=lastPt.y!=null?(lastPt.y-r.top):H/2;
   let Lx=rx+22+cw<=W-8?(rx+22):(rx-cw-22>=8?(rx-cw-22):Math.max(8,Math.min(W-cw-8,rx-cw/2)));
   let Ty=Math.max(8,Math.min(H-ch-8,ry-ch/2));
   if(Lx<84&&Ty<58)Ty=Math.min(H-ch-8,62);
   card.style.left=Math.round(Lx)+'px';card.style.top=Math.round(Ty)+'px';
   card.style.right=card.style.bottom='';
  }
 }

 function renderCard(){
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
   chEl.hidden=false;cardChoices(chEl,spec.choices,L,()=>refresh());
  }else{
   chEl.hidden=true;cardChoices(chEl,[],L);
  }
  positionCard();
 }

 function open(partId,x,y){
  openId=partId;lastPt={x,y};
  renderCard();
 }
 function close(){openId=null;card.hidden=true}
 function refresh(){if(openId)renderCard()}
 window.addEventListener('resize',()=>positionCard());
 const api={open,close,refresh,get openId(){return openId},card};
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
  x.strokeStyle=o.glow;x.lineWidth=2;x.setLineDash([4,3]);x.stroke();x.setLineDash([]);
 }
 x.beginPath();x.arc(cx,cy,r,0,TAU);
 x.fillStyle=col;x.fill();
 x.lineWidth=o.strokeW||(sym==='H'?1.8:1.6);
 x.strokeStyle=o.stroke||(sym==='H'?(dark?'#94A3B8':'#64748B'):(dark?'#0f172a':'#ffffff'));
 x.stroke();
 if(sym){
  x.fillStyle=sym==='H'?'#1e293b':(sym==='C'&&dark?'#0f172a':'#ffffff');
  x.font=`700 ${Math.max(14,Math.round(r*.92))}px "IBM Plex Mono",monospace`;
  x.textAlign='center';x.textBaseline='middle';
  x.fillText(sym,cx,cy+.5);
 }
 x.restore();
}
function drawBond2D(x,x1,y1,x2,y2,col,opts){
 const o=opts||{};
 x.save();
 x.strokeStyle=col;x.lineWidth=o.w||3.2;x.lineCap='round';
 if(o.dash)x.setLineDash(o.dash);
 if(o.double){
  const dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy)||1,nx=-dy/d*3.8,ny=dx/d*3.8;
  x.beginPath();x.moveTo(x1+nx,y1+ny);x.lineTo(x2+nx,y2+ny);
  x.moveTo(x1-nx,y1-ny);x.lineTo(x2-nx,y2-ny);x.stroke();
 }else{
  x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke();
 }
 x.restore();
}
function drawTag2D(x,text,cx,cy,col,bg,align){
 x.save();
 x.font='700 14px "Atkinson Hyperlegible",system-ui,sans-serif';
 const w=x.measureText(text).width+16,h=25;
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
function mkHitMat(TH){
 return new TH.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false,side:TH.DoubleSide});
}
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
    ?{en:'Tap a part of the molecule in the 3D view to see what it is.',ar:'انقر على أي جزء من الجزيء في العرض ثلاثي الأبعاد لمعرفة ما هو.'}
    :{en:'Tap a part of the molecule to see what it is or change it.',ar:'انقر على أي جزء من الجزيء لمعرفة ما هو أو تغييره.'},
   buildRow:(row)=>{
    row.innerHTML=is3dMode
     ?'<button type="button" class="btn" data-act="join"></button><button type="button" class="btn" data-act="heat"></button>'
     :'<button type="button" class="btn" data-act="join"></button><button type="button" class="btn" data-act="fold"></button><button type="button" class="btn" data-act="heat"></button>';
    row.querySelector('[data-act="join"]').addEventListener('click',()=>{
     s.foldMode=0;
     s.joined=!s.joined;
     setKitParam(hostEl,screenId,kitRef,'approach',s.joined?100:0);
     if(board)board.refresh();
    });
    const bF=row.querySelector('[data-act="fold"]');
    if(bF)bF.addEventListener('click',()=>{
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
    if(bF){
     bF.textContent=s.foldMode?tr(lang,'Dipeptide','ثنائي ببتيد'):tr(lang,'Fold chain','طي السلسلة');
     bF.setAttribute('aria-pressed',String(s.foldMode===1));
    }
    const isH=s.foldMode===1&&s.heat>.5;
    bH.textContent=isH?tr(lang,'Cool','تبريد'):tr(lang,'Heat (denature)','تسخين (تمسُّخ)');
    bH.setAttribute('aria-pressed',String(isH));
   },
   moreTop:(top)=>{
    top.innerHTML='<div class="life-subhead"></div><div class="life-actions"><button type="button" class="btn" data-act="swap"></button>'+(is3dMode?'<button type="button" class="btn" data-act="foldm"></button>':'')+'</div>';
    top.querySelector('[data-act="swap"]').addEventListener('click',()=>{
     s.foldMode=0;s.order=s.order?0:1;
     if(board)board.refresh();
    });
    const fm=top.querySelector('[data-act="foldm"]');
    if(fm)fm.addEventListener('click',()=>{
     s.foldMode=s.foldMode?0:1;
     if(!s.foldMode)setKitParam(hostEl,screenId,kitRef,'heat',0);
     if(board)board.close();
    });
   },
   syncMoreTop:(top,lang)=>{
    top.querySelector('.life-subhead').textContent=tr(lang,'Dipeptide order & folding','ترتيب ثنائي الببتيد والطي');
    const sw=top.querySelector('[data-act="swap"]');
    sw.textContent=s.order===0?tr(lang,'Switch to Phe-Gly','بدّل إلى Phe-Gly'):tr(lang,'Switch to Gly-Phe','بدّل إلى Gly-Phe');
    const fm=top.querySelector('[data-act="foldm"]');
    if(fm){
     fm.textContent=s.foldMode?tr(lang,'Dipeptide','ثنائي ببتيد'):tr(lang,'Fold chain','طي السلسلة');
     fm.setAttribute('aria-pressed',String(s.foldMode===1));
    }
   },
   info:{
    en:'Key words: amino acid (building block with −NH₂ and −COOH) · condensation (water leaves to join molecules) · peptide bond (amide linkage −CO−NH−) · dipeptide (2 amino acids; Gly-Phe ≠ Phe-Gly) · polypeptide (many amino acids) · denaturing (heat destroys 3D shape, peptide bonds stay). Examples: hemoglobin, keratin, hormones.',
    ar:'مصطلحات أساسية: حمض أميني (وحدة البناء بمجموعتي −NH₂ و−COOH) · تكاثف (مغادرة جزيء ماء لربط الجزيئات) · رابطة ببتيدية (رابطة أميدية −CO−NH−) · ثنائي الببتيد (حمضان أمينيان؛ Gly-Phe ≠ Phe-Gly) · عديد الببتيد (سلسلة أحماض أمينية) · التمسُّخ (الحرارة تدمّر الشكل ثلاثي الأبعاد مع بقاء الروابط الببتيدية). أمثلة: الهيموغلوبين والكيراتين والهرمونات.'
   }
  });
 }

 function draw2d(ctx,v,col,s,P,hi){
  const w=v.w,h=v.h,dark=col.dark,pal=atomPalette(dark),L=lifeLang;
  const isPhone=w<560||h<260;
  ctx.fillStyle=col.stage;ctx.fillRect(0,0,w,h);
  const bgTag=dark?'rgba(15,23,42,.82)':'rgba(255,255,255,.88)';

  if(s.foldMode===1){
   /* Folded polypeptide (helix + sheet held by H-bonds) <-> Heat denatured chain — fills >=75% of board width */
   const cx=w/2,cy=h*.50,u=s.heat;
   const n=14,spanW=w*.82,rBead=isPhone?12.5:18;
   const pts=[];
   for(let i=0;i<n;i++){
    const f=i/(n-1);
    const foldX=i<7
     ?cx-spanW*.46+i*(spanW*.44/6)+Math.sin(i*1.9)*(isPhone?10:18)
     :cx+spanW*.04+(i-7)*(spanW*.42/6);
    const foldY=i<7
     ?cy+Math.cos(i*1.9+s.t*.6)*Math.min(h*.26,115)
     :cy+((i%2)?-1:1)*Math.min(h*.21,90);
    const denX=cx+(f-.5)*spanW;
    const denY=cy+Math.sin(i*.9+s.t*2.4)*18*u;
    pts.push([foldX*(1-u)+denX*u,foldY*(1-u)+denY*u,i%2===0?'Gly':'Phe']);
   }
   if(u<.85){
    ctx.save();
    ctx.strokeStyle=alpha2(pal.O,1-u);ctx.lineWidth=3;ctx.setLineDash([6,5]);
    [[0,3],[1,4],[2,5],[3,6],[7,9],[8,10],[9,11],[10,12]].forEach(([a,b])=>{
     ctx.beginPath();ctx.moveTo(pts[a][0],pts[a][1]);ctx.lineTo(pts[b][0],pts[b][1]);ctx.stroke();
    });
    ctx.restore();
   }
   for(let i=0;i<n-1;i++){
    drawBond2D(ctx,pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],pal.N,{w:5});
   }
   pts.forEach(([px,py,nm])=>{
    drawAtom2D(ctx,px,py,rBead,nm==='Gly'?'G':'P',nm==='Gly'?pal.C:pal.A,dark);
   });
   if(u>.25){
    ctx.save();ctx.strokeStyle=alpha2(pal.O,u*.8);ctx.lineWidth=2.5;
    for(let k=-2;k<=2;k++){
     const hx=cx+k*(isPhone?46:84),hy=h*.84;
     ctx.beginPath();
     for(let j=0;j<=16;j++){
      const yy=hy-j*2.4,xx=hx+Math.sin(j*.7-s.t*6)*6;
      if(j===0)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy);
     }
     ctx.stroke();
    }
    ctx.restore();
   }
   drawTag2D(ctx,u>.5?tr(L,'Denatured chain (peptide bonds intact)','سلسلة متمسِّخة (الروابط الببتيدية سليمة)'):tr(L,'Helix','لولب'),u>.5?cx:cx-w*.24,h*.12,u>.5?pal.O:pal.N,bgTag);
   if(u<=.5){
    drawTag2D(ctx,tr(L,'Sheet','صفيحة'),cx+w*.24,h*.12,pal.A,bgTag);
    drawTag2D(ctx,tr(L,'H-bonds','روابط هيدروجينية'),cx,h*.82,pal.O,bgTag);
   }
   if(!is3dMode&&hostEl&&board){
    const ov=ensureOverlay(hostEl);
    if(ov){
     board.syncPicks(ov.svg,[
      {id:'chain',shape:'rect',label:tr(L,'Polypeptide chain','سلسلة عديد الببتيد'),attrs:{x:Math.max(8,cx-spanW*.5),y:cy-90,width:Math.min(w-16,spanW),height:84,rx:12},center:{x:cx,y:cy-40}},
      {id:'hbond',shape:'rect',label:tr(L,'Hydrogen bonds and 3D shape','الروابط الهيدروجينية والشكل ثلاثي الأبعاد'),attrs:{x:Math.max(8,cx-spanW*.46),y:cy+4,width:Math.min(w-16,spanW*.92),height:88,rx:12},center:{x:cx,y:cy+48}}
     ]);
     const x0=w*.20,x1=w*.80,kx=x0+(x1-x0)*u;
     syncKnob(ov.svg,'prot-drag',{
      x:kx,y:h*.90,axis:'x',color:pal.O,board,tapPart:'hbond',
      min:0,max:100,val:Math.round(u*100),
      label:tr(L,'Drag to heat and denature the protein','اسحب للتسخين وتمسيخ البروتين'),
      valText:u>.5?tr(L,'Heated (denatured)','مسخّن (متمسِّخ)'):tr(L,'Cool (folded)','بارد (مطوي)'),
      onDrag:pt=>{setKitParam(hostEl,screenId,kitRef,'heat',Math.round(Math.max(0,Math.min(1,(pt.x-x0)/(x1-x0)))*100))},
      onStep:d=>{setKitParam(hostEl,screenId,kitRef,'heat',Math.max(0,Math.min(100,Math.round((P.heat||0)+d*15))))}
     });
    }
   }
   return;
  }

  /* Dipeptide condensation view: Gly (H₂N−CH₂−COOH, C₂H₅NO₂) + Phe (H₂N−CH(CH₂−C₆H₅)−COOH, C₉H₁₁NO₂)
     Scaled to fill >= 76% of board width with atom circles >= 26px laptop / >= 20px phone */
  const p=s.joinProg;
  const rHeavy=isPhone?11.5:18,rH=isPhone?10:13.5;
  const stepX=isPhone?Math.max(26,w*.084):Math.min(92,w*.082);
  const gap=(1-p)*(isPhone?w*.175:Math.min(w*.22,220));
  const cx=w/2,cy=h*.50;
  const xL=cx-gap/2-stepX*1.55,xR=cx+gap/2+stepX*1.55;
  const vert=isPhone?Math.max(34,h*.115):Math.min(72,h*.125);

  /* Track full bounding box of molecule group */
  const leftEdge=xL-stepX-(isPhone?22:46)-rH;
  const rightEdge=xR+stepX+(isPhone?40:84)+rH;
  if(!is3dMode){
   LIFE_GEOM.prot={
    groupW:Math.round(rightEdge-leftEdge),
    groupH:Math.round(vert*3.2+rHeavy*2),
    boardW:Math.round(w),boardH:Math.round(h),
    atomDiaPx:Math.round(rHeavy*2),hDiaPx:Math.round(rH*2)
   };
  }

  function drawAA(ax,kind,isLeft){
   const nX=ax-stepX,cX=ax,coX=ax+stepX;
   /* Main backbone N - Cα - C(=O) */
   drawBond2D(ctx,nX,cy,cX,cy,pal.C,{w:isPhone?3:4.2});
   drawBond2D(ctx,cX,cy,coX,cy,pal.C,{w:isPhone?3:4.2});
   /* C=O double bond upwards */
   drawBond2D(ctx,coX,cy,coX,cy-vert,pal.O,{w:isPhone?2.8:3.6,double:true});
   drawAtom2D(ctx,coX,cy-vert,rHeavy,'O',pal.O,dark);
   /* α-carbon top H (BOTH Gly and Phe have an α-H! Gly has 2nd H below = CH₂; Phe has −CH₂−C₆H₅ below) */
   drawBond2D(ctx,cX,cy,cX,cy-vert*.88,pal.Hline,{w:isPhone?2.4:3});
   drawAtom2D(ctx,cX,cy-vert*.88,rH,'H',pal.H,dark);

   if(isLeft){
    /* Free −NH₂ on left amino acid (2 H atoms on N) */
    const hx=nX-(isPhone?22:46),hd=isPhone?18:32;
    drawBond2D(ctx,nX,cy,hx,cy-hd,pal.Hline,{w:isPhone?2.2:2.8});
    drawBond2D(ctx,nX,cy,hx,cy+hd,pal.Hline,{w:isPhone?2.2:2.8});
    drawAtom2D(ctx,hx,cy-hd,rH,'H',pal.H,dark);
    drawAtom2D(ctx,hx,cy+hd,rH,'H',pal.H,dark);
   }else{
    /* Free −COOH on right amino acid (O + H) + non-leaving H on N */
    const oxR=coX+(isPhone?22:48),oyR=cy+(isPhone?14:26);
    const hxR=oxR+(isPhone?18:36),hyR=oyR-(isPhone?8:12);
    drawBond2D(ctx,coX,cy,oxR,oyR,pal.O,{w:isPhone?2.6:3.4});
    drawBond2D(ctx,oxR,oyR,hxR,hyR,pal.Hline,{w:isPhone?2.2:2.8});
    drawAtom2D(ctx,oxR,oyR,rHeavy*.95,'O',pal.O,dark);
    drawAtom2D(ctx,hxR,hyR,rH,'H',pal.H,dark);
    /* Remaining H on N (above N so it never crowds Phe's -CH₂- below) */
    drawBond2D(ctx,nX,cy,nX,cy-vert*.86,pal.Hline,{w:isPhone?2.2:2.8});
    drawAtom2D(ctx,nX,cy-vert*.86,rH,'H',pal.H,dark);
   }

   /* Side chain R downwards from α-carbon */
   if(kind==='Gly'){
    /* Glycine: second H on α-carbon (H₂N−CH₂−COOH = C₂H₅NO₂) */
    drawBond2D(ctx,cX,cy,cX,cy+vert*.92,pal.Hline,{w:isPhone?2.4:3});
    drawAtom2D(ctx,cX,cy+vert*.92,rH,'H',pal.H,dark);
   }else{
    /* Phenylalanine: −CH₂− (showing BOTH H atoms on CH₂!) + phenyl ring (−C₆H₅) */
    const rY=cy+vert*.88,hr=isPhone?22:38,hxY=rY+hr+(isPhone?20:34);
    drawBond2D(ctx,cX,cy,cX,rY,pal.C,{w:isPhone?2.8:3.6});
    drawBond2D(ctx,cX,rY,cX,hxY-hr,pal.C,{w:isPhone?2.8:3.6});
    /* The 2 H atoms on −CH₂− */
    const chHdx=isPhone?22:42;
    drawBond2D(ctx,cX,rY,cX-chHdx,rY,pal.Hline,{w:isPhone?2.2:2.8});
    drawBond2D(ctx,cX,rY,cX+chHdx,rY,pal.Hline,{w:isPhone?2.2:2.8});
    drawAtom2D(ctx,cX-chHdx,rY,rH,'H',pal.H,dark);
    drawAtom2D(ctx,cX+chHdx,rY,rH,'H',pal.H,dark);
    /* Phenyl ring (−C₆H₅) */
    ctx.save();ctx.strokeStyle=pal.A;ctx.lineWidth=isPhone?2.8:3.8;
    ctx.beginPath();
    for(let k=0;k<6;k++){
     const a=-Math.PI/2+k*TAU/6,px=cX+Math.cos(a)*hr,py=hxY+Math.sin(a)*hr;
     if(k===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
    }
    ctx.closePath();ctx.stroke();
    ctx.beginPath();ctx.arc(cX,hxY,hr*.52,0,TAU);ctx.strokeStyle=alpha2(pal.A,.65);ctx.lineWidth=isPhone?1.8:2.4;ctx.stroke();
    ctx.fillStyle=pal.A;ctx.font=`700 ${isPhone?11:13}px "IBM Plex Mono",monospace`;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText('C₆H₅',cX,hxY);
    ctx.restore();
    drawAtom2D(ctx,cX,rY,rHeavy*.95,'C',pal.C,dark);
   }
   /* Backbone atoms */
   drawAtom2D(ctx,nX,cy,rHeavy,'N',pal.N,dark);
   drawAtom2D(ctx,cX,cy,rHeavy,'C',pal.C,dark);
   drawAtom2D(ctx,coX,cy,rHeavy,'C',pal.C,dark);
   const lbl=isPhone
    ?(kind==='Gly'?'Gly (C₂H₅NO₂)':'Phe (C₉H₁₁NO₂)')
    :(kind==='Gly'?tr(L,'Glycine (C₂H₅NO₂)','غلايسين (C₂H₅NO₂)'):tr(L,'Phenylalanine (C₉H₁₁NO₂)','فينيل ألانين (C₉H₁₁NO₂)'));
   const tagY=isPhone?Math.max(44,cy-vert-rHeavy-20):Math.max(20,cy-vert-rHeavy-24);
   drawTag2D(ctx,lbl,cX,tagY,kind==='Gly'?col.ink:pal.A,bgTag);
  }

  /* Peptide bond forming between C=O of left AA and N of right AA */
  if(p>.55){
   const a=(p-.55)/.45;
   ctx.save();ctx.globalAlpha=a;
   drawBond2D(ctx,xL+stepX,cy,xR-stepX,cy,pal.O,{w:isPhone?5:6.5});
   drawTag2D(ctx,tr(L,'Peptide bond','رابطة ببتيدية'),cx,cy+vert*.88,pal.O,bgTag);
   ctx.restore();
  }

  drawAA(xL,leftAA(s),true);
  drawAA(xR,rightAA(s),false);

  /* Reacting OH (from left COOH) and H (from right NH2) -> glow & leave upwards as H2O */
  const leaveT=Math.max(0,(p-.45)/.55);
  const wY=cy-leaveT*Math.min(h*.28,150);
  const ox=(xL+stepX+(isPhone?24:46))*(1-leaveT)+cx*leaveT;
  const hx1=(xL+stepX+(isPhone?42:80))*(1-leaveT)+(cx-(isPhone?18:28))*leaveT;
  const hx2=(xR-stepX-(isPhone?24:46))*(1-leaveT)+(cx+(isPhone?18:28))*leaveT;
  const oBaseY=leaveT<.15&&isPhone?wY-6:wY;
  const h1BaseY=leaveT<.15?(isPhone?wY+18:wY+14):(wY+(isPhone?14:20));
  const h2BaseY=leaveT<.15?(isPhone?wY-6:wY):(wY+(isPhone?14:20));
  const glowCol=pal.O;
  if(leaveT<.15){
   drawBond2D(ctx,xL+stepX,cy,ox,oBaseY,pal.O,{w:isPhone?2.6:3.2});
   drawBond2D(ctx,ox,oBaseY,hx1,h1BaseY,pal.Hline,{w:isPhone?2.2:2.6});
   drawBond2D(ctx,xR-stepX,cy,hx2,h2BaseY,pal.Hline,{w:isPhone?2.2:2.6});
  }else{
   drawBond2D(ctx,ox,wY,hx1,h1BaseY,pal.Hline,{w:isPhone?2.4:3});
   drawBond2D(ctx,ox,wY,hx2,h2BaseY,pal.Hline,{w:isPhone?2.4:3});
  }
  drawAtom2D(ctx,ox,oBaseY,rHeavy*.9,'O',pal.O,dark,{glow:glowCol});
  drawAtom2D(ctx,hx1,h1BaseY,rH,'H',pal.H,dark,{glow:glowCol});
  drawAtom2D(ctx,hx2,h2BaseY,rH,'H',pal.H,dark,{glow:glowCol});
  drawTag2D(ctx,leaveT>.55?tr(L,'H₂O leaves','خروج H₂O'):tr(L,'OH + H','OH + H'),cx,isPhone?18:Math.max(20,wY-rHeavy-24),pal.O,bgTag);

  if(!is3dMode&&hostEl&&board){
   const ov=ensureOverlay(hostEl);
   if(ov){
    board.syncPicks(ov.svg,[
     {id:'aa1',shape:'rect',label:tr(L,`Left amino acid (${leftAA(s)})`,`الحمض الأميني الأيسر (${leftAA(s)})`),attrs:{x:Math.max(4,xL-stepX-rHeavy-28),y:cy-vert-rHeavy,width:stepX*2+rHeavy*2+28,height:vert*2.6+rHeavy*2,rx:12},center:{x:xL,y:cy}},
     {id:'aa2',shape:'rect',label:tr(L,`Right amino acid (${rightAA(s)})`,`الحمض الأميني الأيمن (${rightAA(s)})`),attrs:{x:xR-stepX-rHeavy,y:cy-vert-rHeavy,width:stepX*2+rHeavy*2+36,height:vert*2.6+rHeavy*2,rx:12},center:{x:xR,y:cy}},
     {id:'peptide',shape:'rect',label:tr(L,'Peptide bond','الرابطة الببتيدية'),attrs:{x:cx-Math.max(24,stepX*.6),y:cy-22,width:Math.max(48,stepX*1.2),height:92,rx:10},center:{x:cx,y:cy+12}},
     {id:'leave',shape:'circle',label:tr(L,'H and OH leaving as water','ذرة H ومجموعة OH تغادران كجزيء ماء'),attrs:{cx:cx,cy:wY,r:Math.max(26,rHeavy*2.2)},center:{x:cx,y:wY}}
    ]);
    const xStart=w*.74,xEnd=w*.54;
    const kx=xStart-(xStart-xEnd)*p;
    syncKnob(ov.svg,'prot-drag',{
     x:kx,y:h*.90,axis:'x',color:pal.N,board,tapPart:'aa2',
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
 }

 const three=is3dMode?{
  look:{floor:false,sky:false},
  build(TH,sc){
   mkLights3D(TH,sc);
   const hitM=mkHitMat(TH);
   const gDipep=new TH.Group(),gFold=new TH.Group();
   sc.add(gDipep,gFold);
   /* Chemically accurate 3D amino acids: Gly (H₂N−CH₂−COOH) & Phe (H₂N−CH(CH₂−C₆H₅)−COOH) */
   const mkAA3=(partId,isLeft)=>{
    const g=new TH.Group();g.userData.part=partId;
    const n=mkSphere3D(TH,.38,CPK3.N);n.position.set(-1.1,0,0);
    const ca=mkSphere3D(TH,.4,CPK3.C);ca.position.set(0,0,0);
    const co=mkSphere3D(TH,.4,CPK3.C);co.position.set(1.1,0,0);
    const oTop=mkSphere3D(TH,.36,CPK3.O);oTop.position.set(1.1,1.0,0);
    const b1=mkCyl3D(TH,.1,CPK3.C);placeBond3D(TH,b1,[-1.1,0,0],[0,0,0]);
    const b2=mkCyl3D(TH,.1,CPK3.C);placeBond3D(TH,b2,[0,0,0],[1.1,0,0]);
    const b3=mkCyl3D(TH,.09,CPK3.O);placeBond3D(TH,b3,[1.1,0,0],[1.1,1.0,0]);
    /* α-carbon top H (present on BOTH Gly and Phe!) */
    const hA=mkSphere3D(TH,.24,CPK3.H);hA.position.set(0,.88,.25);
    const bhA=mkCyl3D(TH,.07,CPK3.H);placeBond3D(TH,bhA,[0,0,0],[0,.88,.25]);
    /* Amine H atoms */
    const hN1=mkSphere3D(TH,.24,CPK3.H);hN1.position.set(-1.7,.52,.32);
    const bhN1=mkCyl3D(TH,.07,CPK3.H);placeBond3D(TH,bhN1,[-1.1,0,0],[-1.7,.52,.32]);
    g.add(n,ca,co,oTop,b1,b2,b3,hA,bhA,hN1,bhN1);
    if(isLeft){
     const hN2=mkSphere3D(TH,.24,CPK3.H);hN2.position.set(-1.7,-.52,.32);
     const bhN2=mkCyl3D(TH,.07,CPK3.H);placeBond3D(TH,bhN2,[-1.1,0,0],[-1.7,-.52,.32]);
     g.add(hN2,bhN2);
    }else{
     const oR=mkSphere3D(TH,.34,CPK3.O);oR.position.set(1.85,-.45,0);
     const hR2=mkSphere3D(TH,.22,CPK3.H);hR2.position.set(2.38,-.22,0);
     const boR=mkCyl3D(TH,.08,CPK3.O);placeBond3D(TH,boR,[1.1,0,0],[1.85,-.45,0]);
     const bhR2=mkCyl3D(TH,.07,CPK3.H);placeBond3D(TH,bhR2,[1.85,-.45,0],[2.38,-.22,0]);
     g.add(oR,hR2,boR,bhR2);
    }
    /* Side chain container: Gly (2nd H on α-C -> CH₂) vs Phe (CH₂ with 2 H + phenyl ring) */
    const rGly=new TH.Group(),rPhe=new TH.Group();
    const hR=mkSphere3D(TH,.26,CPK3.H);hR.position.set(0,-0.9,0);
    const bR=mkCyl3D(TH,.08,CPK3.H);placeBond3D(TH,bR,[0,0,0],[0,-0.9,0]);
    rGly.add(hR,bR);
    const ch2=mkSphere3D(TH,.34,CPK3.C);ch2.position.set(0,-0.95,0);
    const bCh=mkCyl3D(TH,.09,CPK3.C);placeBond3D(TH,bCh,[0,0,0],[0,-0.95,0]);
    const hCh1=mkSphere3D(TH,.22,CPK3.H);hCh1.position.set(-.62,-.95,.32);
    const hCh2=mkSphere3D(TH,.22,CPK3.H);hCh2.position.set(.62,-.95,.32);
    const bhC1=mkCyl3D(TH,.065,CPK3.H);placeBond3D(TH,bhC1,[0,-.95,0],[-.62,-.95,.32]);
    const bhC2=mkCyl3D(TH,.065,CPK3.H);placeBond3D(TH,bhC2,[0,-.95,0],[.62,-.95,.32]);
    rPhe.add(ch2,bCh,hCh1,hCh2,bhC1,bhC2);
    for(let k=0;k<6;k++){
     const a=k*TAU/6,px=Math.sin(a)*.78,py=-2.1+Math.cos(a)*.78;
     const rc=mkSphere3D(TH,.28,CPK3.A);rc.position.set(px,py,0);rPhe.add(rc);
     const a2=(k+1)*TAU/6;
     const rb=mkCyl3D(TH,.08,CPK3.A);placeBond3D(TH,rb,[px,py,0],[Math.sin(a2)*.78,-2.1+Math.cos(a2)*.78,0]);rPhe.add(rb);
    }
    const bLink=mkCyl3D(TH,.09,CPK3.C);placeBond3D(TH,bLink,[0,-0.95,0],[0,-1.32,0]);rPhe.add(bLink);
    g.add(rGly,rPhe);
    g.userData.rGly=rGly;g.userData.rPhe=rPhe;
    return g;
   };
   const aaL=mkAA3('aa1',true),aaR=mkAA3('aa2',false);
   const pepBond=mkCyl3D(TH,.13,CPK3.O);pepBond.userData.part='peptide';
   const pepHit=new TH.Mesh(new TH.CylinderGeometry(.32,.32,1,10),hitM);pepHit.userData.part='peptide';
   const water=new TH.Group();water.userData.part='leave';
   const wO=mkSphere3D(TH,.35,CPK3.O),wH1=mkSphere3D(TH,.23,CPK3.H),wH2=mkSphere3D(TH,.23,CPK3.H);
   wH1.position.set(-.48,-.32,0);wH2.position.set(.48,-.32,0);
   const wb1=mkCyl3D(TH,.07,CPK3.H),wb2=mkCyl3D(TH,.07,CPK3.H);
   placeBond3D(TH,wb1,[0,0,0],[-.48,-.32,0]);placeBond3D(TH,wb2,[0,0,0],[.48,-.32,0]);
   const wHit=new TH.Mesh(new TH.SphereGeometry(.68,12,10),hitM);
   water.add(wO,wH1,wH2,wb1,wb2,wHit);
   gDipep.add(aaL,aaR,pepBond,pepHit,water);

   /* Folded polypeptide (18 residues in helix + sheet) */
   const beads=[],bonds=[],hbonds=[],hbHits=[];
   for(let i=0;i<18;i++){
    const sp=mkSphere3D(TH,.36,i%3===0?CPK3.N:i%3===1?CPK3.C:CPK3.A);
    sp.userData.part='chain';gFold.add(sp);beads.push(sp);
    if(i>0){const b=mkCyl3D(TH,.1,CPK3.C);b.userData.part='chain';gFold.add(b);bonds.push(b)}
   }
   for(let i=0;i<10;i++){
    const hb=mkCyl3D(TH,.05,CPK3.O);hb.material.transparent=true;hb.userData.part='hbond';
    const hh=new TH.Mesh(new TH.CylinderGeometry(.22,.22,1,8),hitM);hh.userData.part='hbond';
    gFold.add(hb,hh);hbonds.push(hb);hbHits.push(hh);
   }
   G3={gDipep,gFold,aaL,aaR,pepBond,pepHit,water,beads,bonds,hbonds,hbHits};
  },
  update(TH,s,P){
   const T3=G3;if(!T3)return;
   if(kitRef)kitRef.G3=T3;
   T3.gDipep.visible=s.foldMode===0;
   T3.gFold.visible=s.foldMode===1;
   if(s.foldMode===0){
    const p=s.joinProg,sep=1.15+(1-p)*1.8;
    T3.aaL.position.set(-sep-1.05,0,0);
    T3.aaR.position.set(sep+1.05,0,0);
    T3.aaL.userData.rGly.visible=s.order===0;T3.aaL.userData.rPhe.visible=s.order===1;
    T3.aaR.userData.rGly.visible=s.order===1;T3.aaR.userData.rPhe.visible=s.order===0;
    T3.pepBond.visible=T3.pepHit.visible=p>.55;
    T3.pepHit.userData.part=T3.pepBond.visible?'peptide':null;
    if(T3.pepBond.visible){
     placeBond3D(TH,T3.pepBond,[-sep+.05,0,0],[sep-.05,0,0]);
     placeBond3D(TH,T3.pepHit,[-sep+.05,0,0],[sep-.05,0,0]);
    }
    const lv=Math.max(0,(p-.45)/.55);
    T3.water.position.set(0,lv*2.4,lv*.4);
    T3.water.rotation.y=s.t*.9;
    T3.gDipep.rotation.y=Math.sin(s.t*.35)*.14;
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
     const hb=T3.hbonds[idx],hh=T3.hbHits[idx];
     hb.visible=hh.visible=u<.75;
     hh.userData.part=hb.visible?'hbond':null;
     if(hb.visible){
      hb.material.opacity=1-u*1.2;
      placeBond3D(TH,hb,pts[a],pts[b]);
      placeBond3D(TH,hh,pts[a],pts[b]);
     }
    });
    T3.gFold.rotation.y=s.t*.22;
   }
  },
  tap(id,s,P,info){
   if(!board&&hostEl)board=create3DCard(screenId,hostEl,getCardSpec);
   if(!board)return;
   if(!id){board.close();return}
   board.open(id,info.x,info.y);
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
  init:initState,step,draw2d,three,
  readout(s,P,L){if(kitRef){syncUI(s,P);if(is3dMode&&board)board.refresh()}return readout(s,P,L)},   // the kit asks about 12 times a second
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
  syncUI(kitRef.state,kitRef.P);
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
    ?{en:'Tap a part of the enzyme in the 3D view to see what it is.',ar:'انقر على أي جزء من الإنزيم في العرض ثلاثي الأبعاد لمعرفة ما هو.'}
    :{en:'Tap a part of the enzyme or energy diagram to see what it is or change it.',ar:'انقر على أي جزء من الإنزيم أو مخطط الطاقة لمعرفة ما هو أو تغييره.'},
   buildRow:(row)=>{
    row.innerHTML=is3dMode
     ?'<button type="button" class="btn" data-act="run"></button><button type="button" class="btn" data-act="heat"></button>'
     :'<button type="button" class="btn" data-act="run"></button><button type="button" class="btn" data-act="enz"></button><button type="button" class="btn" data-act="heat"></button>';
    row.querySelector('[data-act="run"]').addEventListener('click',()=>{
     if(s.prog>=.95){s.prog=0;s.sndSplit=false;setKitParam(hostEl,screenId,kitRef,'progress',0)}
     s.running=true;
    });
    const bE=row.querySelector('[data-act="enz"]');
    if(bE)bE.addEventListener('click',()=>{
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
    if(bE){
     bE.textContent=s.withEnz?tr(lang,'With enzyme','بوجود إنزيم'):tr(lang,'No enzyme','بدون إنزيم');
     bE.setAttribute('aria-pressed',String(s.withEnz));
    }
    const isH=s.heat>=.5;
    bH.textContent=isH?tr(lang,'Cool enzyme','تبريد الإنزيم'):tr(lang,'Heat (denature)','تسخين (تمسُّخ)');
    bH.setAttribute('aria-pressed',String(isH));
   },
   moreTop:is3dMode?(top)=>{
    top.innerHTML='<div class="life-subhead"></div><div class="life-actions"><button type="button" class="btn" data-act="enzm"></button></div>';
    top.querySelector('[data-act="enzm"]').addEventListener('click',()=>{
     s.withEnz=!s.withEnz;s.prog=0;s.running=false;s.sndSplit=false;
     setKitParam(hostEl,screenId,kitRef,'progress',0);
     if(board)board.refresh();
    });
   }:null,
   syncMoreTop:is3dMode?(top,lang)=>{
    top.querySelector('.life-subhead').textContent=tr(lang,'Compare with or without enzyme','المقارنة بوجود إنزيم أو بدونه');
    const bE=top.querySelector('[data-act="enzm"]');
    bE.textContent=s.withEnz?tr(lang,'Switch to: No enzyme','بدّل إلى: بدون إنزيم'):tr(lang,'Switch to: With enzyme','بدّل إلى: بوجود إنزيم');
    bE.setAttribute('aria-pressed',String(s.withEnz));
   }:null,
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

  /* Split flat canvas cleanly: left = Enzyme + Active site + Substrate, right = Energy diagram.
     Scaled to fill >= 82% of board width & height on both laptop and phone. */
  const narrow=w<560;
  const enzCx=narrow?w*.50:w*.25,enzCy=narrow?h*.35:h*.57;
  const eR=narrow?Math.min(w*.21,h*.16):Math.min(w*.175,h*.30);
  const sc=eR/74;

  /* Enzyme body with active site notch */
  if(s.withEnz){
   ctx.save();
   ctx.fillStyle=alpha2(den>.5?pal.O:pal.N,dark?.32:.18);
   ctx.strokeStyle=den>.5?pal.O:pal.N;ctx.lineWidth=4;
   ctx.beginPath();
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
   drawTag2D(ctx,den>.5?tr(L,'Denatured enzyme','إنزيم متمسِّخ'):tr(L,'Enzyme','إنزيم'),enzCx,enzCy+eR*.48,den>.5?pal.O:pal.N,bgTag);
   drawTag2D(ctx,tr(L,'Active site','الموقع النشط'),enzCx,enzCy-eR*.08,col.ink,bgTag);
  }else{
   ctx.save();ctx.strokeStyle=col.line;ctx.setLineDash([6,5]);ctx.lineWidth=2.4;
   ctx.beginPath();ctx.arc(enzCx,enzCy,eR*.85,0,TAU);ctx.stroke();ctx.restore();
   drawTag2D(ctx,tr(L,'No enzyme','بدون إنزيم'),enzCx,enzCy,col.muted,bgTag);
  }

  /* Substrate -> enters active site -> splits into 2 products */
  const docked=Math.min(1,p*2.2);
  const split=Math.max(0,(p-.55)/.45);
  const blocked=s.withEnz&&den>.5;
  const subY=enzCy-eR-32*sc+(blocked?Math.min(.4,docked)*32*sc:docked*46*sc)-split*38*sc;
  const sepX=blocked?0:split*42*sc;
  ctx.save();
  ctx.fillStyle=pal.A;ctx.strokeStyle=dark?'#0f172a':'#fff';ctx.lineWidth=2.2;
  ctx.beginPath();
  ctx.moveTo(enzCx-sepX-34*sc,subY-17*sc);
  ctx.lineTo(enzCx-sepX-2*sc,subY-17*sc);
  ctx.lineTo(enzCx-sepX-2*sc,subY+17*sc);
  ctx.lineTo(enzCx-sepX-21*sc,subY+17*sc);
  ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=pal.P;
  ctx.beginPath();
  ctx.moveTo(enzCx+sepX+2*sc,subY-17*sc);
  ctx.lineTo(enzCx+sepX+34*sc,subY-17*sc);
  ctx.lineTo(enzCx+sepX+21*sc,subY+17*sc);
  ctx.lineTo(enzCx+sepX+2*sc,subY+17*sc);
  ctx.closePath();ctx.fill();ctx.stroke();
  ctx.restore();
  drawTag2D(ctx,split>.3?tr(L,'Products','نواتج'):tr(L,'Substrate','ركيزة'),enzCx,Math.max(16,subY-30*sc),pal.A,bgTag);
  if(blocked&&p>.25){
   drawTag2D(ctx,tr(L,'Does not fit!','لا تتطابق!'),enzCx,enzCy-eR-6*sc,pal.O,bgTag);
  }

  /* Right (or bottom on phone): Qualitative Energy vs Reaction Progress diagram (NO invented numbers!) */
  const gx=narrow?w*.09:w*.50,gy=narrow?h*.59:h*.10;
  const gw=narrow?w*.82:w*.45,gh=narrow?h*.29:h*.74;
  ctx.save();
  ctx.strokeStyle=col.ink;ctx.lineWidth=2.4;
  ctx.beginPath();ctx.moveTo(gx,gy);ctx.lineTo(gx,gy+gh);ctx.lineTo(gx+gw,gy+gh);ctx.stroke();
  ctx.fillStyle=col.muted;ctx.font='700 14px "Atkinson Hyperlegible",system-ui,sans-serif';
  ctx.textAlign='left';ctx.fillText(tr(L,'Energy','الطاقة'),gx+8,gy+15);
  ctx.textAlign='right';ctx.fillText(tr(L,'Reaction progress →','تقدّم التفاعل ←'),gx+gw,gy+gh+20);

  const yStart=gy+gh*.62,yEnd=gy+gh*.82;
  const yPeakNo=gy+gh*.12,yPeakEnz=gy+gh*.40;
  const curveY=(u,peak)=>{
   const base=yStart+(yEnd-yStart)*(u*u*(3-2*u));
   const bump=Math.exp(-Math.pow((u-.48)/.19,2))*(peak-((yStart+yEnd)/2));
   return base+bump;
  };
  ctx.beginPath();
  for(let i=0;i<=48;i++){
   const u=i/48,px=gx+u*gw,py=curveY(u,yPeakNo);
   if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
  }
  ctx.strokeStyle=s.withEnz&&den<.5?alpha2(col.muted,.6):pal.O;
  ctx.lineWidth=s.withEnz&&den<.5?2.4:3.8;
  if(s.withEnz&&den<.5)ctx.setLineDash([6,4]);
  ctx.stroke();ctx.setLineDash([]);

  if(s.withEnz&&den<.5){
   ctx.beginPath();
   for(let i=0;i<=48;i++){
    const u=i/48,px=gx+u*gw,py=curveY(u,yPeakEnz);
    if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
   }
   ctx.strokeStyle=pal.A;ctx.lineWidth=4;ctx.stroke();
  }

  ctx.strokeStyle=alpha2(col.muted,.45);ctx.lineWidth=1.6;ctx.setLineDash([4,4]);
  ctx.beginPath();ctx.moveTo(gx,yStart);ctx.lineTo(gx+gw*.55,yStart);ctx.stroke();
  ctx.setLineDash([]);

  const eaX=gx+gw*.48,activePeak=s.withEnz&&den<.5?yPeakEnz:yPeakNo;
  ctx.strokeStyle=s.withEnz&&den<.5?pal.A:pal.O;ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(eaX,yStart);ctx.lineTo(eaX,activePeak+5);ctx.stroke();
  drawTag2D(ctx,s.withEnz&&den<.5?tr(L,'Lower Ea','Ea أقل'):tr(L,'High Ea','Ea عالية'),eaX,Math.max(gy+14,activePeak-16),s.withEnz&&den<.5?pal.A:pal.O,bgTag);

  drawTag2D(ctx,tr(L,'Start','البداية'),gx+34,yStart-16,col.ink,bgTag);
  drawTag2D(ctx,tr(L,'End','النهاية'),gx+gw-30,yEnd-16,col.ink,bgTag);

  const dotU=blocked?Math.min(.22,p):p;
  const dx=gx+dotU*gw,dy=curveY(dotU,activePeak);
  const dotR=narrow?10.5:13.5;
  drawAtom2D(ctx,dx,dy,dotR,'',pal.N,dark);
  ctx.restore();

  if(!is3dMode){
   const minX=narrow?gx:enzCx-eR,maxX=gx+gw;
   const minY=Math.min(subY-17*sc,gy),maxY=Math.max(enzCy+eR,gy+gh);
   LIFE_GEOM.enz={
    groupW:Math.round(maxX-minX),groupH:Math.round(maxY-minY),
    boardW:Math.round(w),boardH:Math.round(h),
    atomDiaPx:Math.round(dotR*2),enzymeDiaPx:Math.round(eR*2)
   };
  }

  /* 2D interactive picks & substrate drag handle */
  if(!is3dMode&&hostEl&&board){
   const ov=ensureOverlay(hostEl);
   if(ov){
    board.syncPicks(ov.svg,[
     {id:'active',shape:'circle',label:tr(L,'Active site','الموقع النشط'),attrs:{cx:enzCx,cy:enzCy-eR*.45,r:Math.max(26,34*sc)},center:{x:enzCx,y:enzCy-eR*.45}},
     {id:'substrate',shape:'rect',label:tr(L,'Substrate','الركيزة'),attrs:{x:enzCx-42*sc,y:subY-26*sc,width:84*sc,height:50*sc,rx:10},center:{x:enzCx,y:subY}},
     {id:'enzyme',shape:'circle',label:tr(L,'Enzyme','الإنزيم'),attrs:{cx:enzCx,cy:enzCy+eR*.32,r:Math.max(28,44*sc)},center:{x:enzCx,y:enzCy+eR*.32}},
     {id:'ea',shape:'rect',label:tr(L,'Activation energy hill','حاجز طاقة التنشيط'),attrs:{x:gx+gw*.24,y:gy+4,width:gw*.52,height:gh*.62,rx:10},center:{x:eaX,y:activePeak}}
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
 }

 const three=is3dMode?{
  look:{floor:false,sky:false},
  build(TH,sc){
   mkLights3D(TH,sc);
   const hitM=mkHitMat(TH);
   const enz=new TH.Group();enz.userData.part='enzyme';
   /* Sculpt enzyme from smooth overlapping lobes leaving a clear active site cleft */
   const matE=new TH.MeshStandardMaterial({color:CPK3.N,roughness:.42,metalness:.06});
   const lobes=[[-1.5,-.5,0,1.25],[1.5,-.5,0,1.25],[0,-1.35,0,1.35],[-1.2,.65,0,.85],[1.2,.65,0,.85]];
   const lobeMeshes=lobes.map(([x,y,z,r])=>{
    const m=new TH.Mesh(new TH.SphereGeometry(r,22,18),matE);
    m.position.set(x,y,z);m.userData.keepShape=true;m.userData.part='enzyme';enz.add(m);return m;
   });
   const activeHit=new TH.Mesh(new TH.BoxGeometry(1.65,1.25,1.5),hitM);
   activeHit.position.set(0,.28,0);activeHit.userData.part='active';
   enz.add(activeHit);
   /* Substrate made of two complementary halves */
   const subA=new TH.Mesh(new TH.BoxGeometry(.95,.85,.85),new TH.MeshStandardMaterial({color:CPK3.A,roughness:.35}));
   const subB=new TH.Mesh(new TH.BoxGeometry(.95,.85,.85),new TH.MeshStandardMaterial({color:CPK3.P,roughness:.35}));
   subA.userData.keepShape=subB.userData.keepShape=true;
   subA.userData.part='substrate';subB.userData.part='substrate';
   sc.add(enz,subA,subB);
   G3={enz,matE,lobeMeshes,activeHit,subA,subB};
  },
  update(TH,s,P){
   const T3=G3;if(!T3)return;
   if(kitRef)kitRef.G3=T3;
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
  },
  tap(id,s,P,info){
   if(!board&&hostEl)board=create3DCard(screenId,hostEl,getCardSpec);
   if(!board)return;
   if(!id){board.close();return}
   board.open(id,info.x,info.y);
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
  init:initState,step,draw2d,three,
  readout(s,P,L){if(kitRef){syncUI(s,P);if(is3dMode&&board)board.refresh()}return readout(s,P,L)},   // the kit asks about 12 times a second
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
  syncUI(kitRef.state,kitRef.P);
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
    ?{en:'Tap a part of the molecule in the 3D view to see what it is.',ar:'انقر على أي جزء من الجزيء في العرض ثلاثي الأبعاد لمعرفة ما هو.'}
    :{en:'Tap a part of the molecule to see what it is or change it.',ar:'انقر على أي جزء من الجزيء لمعرفة ما هو أو تغييره.'},
   buildRow:(row)=>{
    row.innerHTML=is3dMode
     ?'<button type="button" class="btn" data-act="carbs"></button><button type="button" class="btn" data-act="lipids"></button>'
     :'<button type="button" class="btn" data-act="carbs"></button><button type="button" class="btn" data-act="lipids"></button><button type="button" class="btn" data-act="ctx"></button>';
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
    const bX=row.querySelector('[data-act="ctx"]');
    if(bX)bX.addEventListener('click',()=>{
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
    if(bX){
     const ctxLabels=[
      p?tr(lang,'Open chain','سلسلة مفتوحة'):tr(lang,'Close ring','إغلاق الحلقة'),
      p?tr(lang,'Separate','فصل'):tr(lang,'Join (H₂O out)','ربط (خروج ماء)'),
      tr(lang,'Next sugar','السكر التالي'),
      tr(lang,'Build triglyceride','بناء ثلاثي غليسريد'),
      s.unsatTrig?tr(lang,'Saturated (solid)','مشبع (صلب)'):tr(lang,'Unsaturated (oil)','غير مشبع (زيت)'),
      p?tr(lang,'Reset','إعادة'):tr(lang,'Add NaOH','إضافة NaOH')
     ];
     bX.textContent=ctxLabels[s.mode];
    }
   },
   moreTop:(top)=>{
    const subs=['glc','suc','starch','fatty','trig','soap'];
    top.innerHTML='<div class="life-subhead"></div><div class="life-actions">'+subs.map((k,i)=>`<button type="button" class="btn" data-sub="${i}"></button>`).join('')+(is3dMode?'<button type="button" class="btn" data-act="ctxm"></button>':'')+'</div>';
    top.querySelectorAll('[data-sub]').forEach(b=>b.addEventListener('click',()=>{
     s.mode=Number(b.getAttribute('data-sub'));
     setKitParam(hostEl,screenId,kitRef,'step',s.mode===0||s.mode===4?100:0);
     if(board)board.close();
    }));
    const cm=top.querySelector('[data-act="ctxm"]');
    if(cm)cm.addEventListener('click',()=>{
     if(s.mode===3){s.mode=4;setKitParam(hostEl,screenId,kitRef,'step',100);if(board)board.close();return}
     if(s.mode===4){s.unsatTrig=!s.unsatTrig;if(board)board.refresh();return}
     if(s.mode===2){s.mode=0;setKitParam(hostEl,screenId,kitRef,'step',100);if(board)board.close();return}
     const nv=s.prog>.5?0:100;
     setKitParam(hostEl,screenId,kitRef,'step',nv);
     if(board)board.refresh();
    });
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
    const cm=top.querySelector('[data-act="ctxm"]');
    if(cm){
     const ctxLabels=[
      p?tr(lang,'Open chain','سلسلة مفتوحة'):tr(lang,'Close ring','إغلاق الحلقة'),
      p?tr(lang,'Separate','فصل'):tr(lang,'Join (H₂O out)','ربط (خروج ماء)'),
      tr(lang,'Next sugar','السكر التالي'),
      tr(lang,'Build triglyceride','بناء ثلاثي غليسريد'),
      s.unsatTrig?tr(lang,'Saturated (solid)','مشبع (صلب)'):tr(lang,'Unsaturated (oil)','غير مشبع (زيت)'),
      p?tr(lang,'Reset','إعادة'):tr(lang,'Add NaOH','إضافة NaOH')
     ];
     cm.textContent=ctxLabels[s.mode];
    }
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
  const isPhone=w<560||h<260;
  ctx.fillStyle=col.stage;ctx.fillRect(0,0,w,h);
  const bgTag=dark?'rgba(15,23,42,.82)':'rgba(255,255,255,.88)';
  const cx=w/2,cy=h*.54,p=s.prog;
  const rC=isPhone?11.5:16.5,rO=isPhone?11:15.5,rH=isPhone?10:13.5;
  const picks=[];
  let knob=null;

  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];

  if(s.mode===0){
   /* Chemically exact Glucose C₆H₁₂O₆:
      Open chain (p=0): C6(CH₂OH) - C5(CHOH) - C4(CHOH) - C3(CHOH) - C2(CHOH) - C1(CHO aldehyde)
      Pyranose ring (p=1): 5 ring carbons (C1..C5) + 1 ring oxygen (O5 between C5 & C1);
        C1, C2, C3, C4 each carry -OH and -H; C5 carries -H and exocyclic C6 (-CH₂OH).
      Exact atom count at every state: 6 C, 12 H, 6 O = C₆H₁₂O₆. */
   const R=isPhone?Math.min(w*.20,h*.20):Math.min(w*.185,h*.255);
   const rCy=isPhone?h*.57:h*.555;
   const stepO=isPhone?Math.min(52,w*.145):Math.min(132,w*.138);
   const xStart=cx-stepO*2.5;
   const armOH=isPhone?36:60,armHO=isPhone?22:34,armH=isPhone?30:46;

   /* Open-chain positions: index 0=C1(right) .. 5=C6(left) */
   const oC=[],oO=[],oHO=[],oHC=[];
   for(let i=0;i<6;i++){
    const px=xStart+(5-i)*stepO;
    const py=rCy+(i%2?-1:1)*(isPhone?8:14);
    oC.push([px,py]);
   }
   /* Open chain O & H positions:
      i=0 (C1 aldehyde -CHO): O1 up (=O), H1 down; HO5 is on O5 in open chain!
      i=1..4 (C2..C5): alternating OH / H (C2,C4,C5 OH down; C3 OH up)
      i=5 (C6 -CH₂OH): O6 down + HO6, H6a up, H6b left */
   const openOhDir=[-1,1,-1,1,1,1]; /* -1 up, +1 down */
   for(let i=0;i<6;i++){
    const [px,py]=oC[i],dir=openOhDir[i];
    if(i===0){
     oO.push([px,py-armOH*.95]);         /* C1=O */
     oHO.push([oC[4][0]+armHO,oC[4][1]+armOH]); /* HO1 starts as H on O5 in open chain! */
     oHC.push([px,py+armH]);             /* C1-H */
    }else if(i===4){
     oO.push([px,py+armOH]);             /* O5 (will close onto C1 to become ring O) */
     oHO.push([px+armHO,py+armOH]);      /* unused alias; actual H is oHO[0] */
     oHC.push([px,py-armH]);             /* C5-H */
    }else if(i===5){
     oO.push([px,py+armOH]);             /* O6 */
     oHO.push([px-armHO,py+armOH]);      /* HO6 */
     oHC.push([px,py-armH]);             /* C6-Ha */
    }else{
     oO.push([px,py+dir*armOH]);
     oHO.push([px+(i===2?-armHO:armHO),py+dir*armOH]);
     oHC.push([px,py-dir*armH]);
    }
   }
   const oH6b=[oC[5][0]-armH,oC[5][1]]; /* C6 second H -> CH₂OH */

   /* Pyranose ring positions (clockwise from C1 at 0 deg):
      C1=0°, C2=60°, C3=120°, C4=180°, C5=-120°, ring O5=-60°; C6 exocyclic on C5 */
   const rAng=[0,Math.PI/3,2*Math.PI/3,Math.PI,-2*Math.PI/3];
   const ringC=[],ringO=[],ringHO=[],ringHC=[];
   for(let i=0;i<5;i++){
    ringC.push([cx+Math.cos(rAng[i])*R,rCy+Math.sin(rAng[i])*R]);
   }
   const rO5=[cx+Math.cos(-Math.PI/3)*R,rCy+Math.sin(-Math.PI/3)*R];
   /* C6 (-CH₂OH) attached to C5 (top-left, -120°), extending up-left */
   const c6Dx=isPhone?-36:-64,c6Dy=isPhone?-42:-64;
   const rC6=[ringC[4][0]+c6Dx,ringC[4][1]+c6Dy];
   ringC.push(rC6);

   for(let i=0;i<6;i++){
    if(i<4){
     /* C1..C4 carry outward -OH (shifted +18°) and -H (shifted -24°) so nothing overlaps */
     const aOH=rAng[i]+(i===0?.28:i===3?-.28:.18);
     const aH=rAng[i]+(i===0?-.34:i===3?.34:-.34);
     const ox=ringC[i][0]+Math.cos(aOH)*armOH,oy=ringC[i][1]+Math.sin(aOH)*armOH;
     ringO.push([ox,oy]);
     ringHO.push([ox+(Math.cos(aOH)>=0?armHO:-armHO),oy+(i===1||i===2?4:0)]);
     ringHC.push([ringC[i][0]+Math.cos(aH)*armH,ringC[i][1]+Math.sin(aH)*armH]);
    }else if(i===4){
     /* C5: O5 is the ring oxygen (no H attached!), C5 carries -H outward-left */
     ringO.push(rO5);
     ringHO.push([ringO[0][0]+armHO,ringO[0][1]]); /* placeholder, H transfers to O1 above */
     ringHC.push([ringC[4][0]-(isPhone?30:46),ringC[4][1]+(isPhone?10:14)]);
    }else{
     /* C6 (-CH₂OH): O6 to left + H, Ha up, Hb up-right */
     const ox=rC6[0]-(isPhone?38:58),oy=rC6[1]+(isPhone?2:0);
     ringO.push([ox,oy]);
     ringHO.push([ox-(isPhone?26:36),oy]);
     ringHC.push([rC6[0]-(isPhone?4:6),rC6[1]-(isPhone?30:44)]);
    }
   }
   const rH6b=[rC6[0]+(isPhone?30:44),rC6[1]-(isPhone?16:22)];
   /* Transfer H from O5 to O1 during ring closure so O1 becomes -OH and O5 is ring -O- */
   ringHO[0]=[ringO[0][0]+armHO,ringO[0][1]+(isPhone?4:0)];

   /* Interpolate all 24 atoms */
   const C=[],O=[],HO=[],HC=[];
   for(let i=0;i<6;i++){
    C.push(mix(oC[i],ringC[i],p));
    O.push(mix(oO[i],ringO[i],p));
    HO.push(mix(oHO[i],ringHO[i],p));
    HC.push(mix(oHC[i],ringHC[i],p));
   }
   const H6b=mix(oH6b,rH6b,p);

   /* Draw C-C backbone bonds (C1-C2-C3-C4-C5-C6) */
   for(let i=0;i<5;i++)drawBond2D(ctx,C[i][0],C[i][1],C[i+1][0],C[i+1][1],pal.C,{w:isPhone?3.2:4.2});
   /* C5-O5 bond (always bonded!) and C1-O5 ring-closing bond (forms as p -> 1) */
   drawBond2D(ctx,C[4][0],C[4][1],O[4][0],O[4][1],pal.O,{w:isPhone?3.2:4.2});
   if(p>.45){
    ctx.save();ctx.globalAlpha=(p-.45)/.55;
    drawBond2D(ctx,O[4][0],O[4][1],C[0][0],C[0][1],pal.O,{w:isPhone?3.4:4.4});
    ctx.restore();
   }
   /* C-O and O-H bonds for C1..C4 and C6 */
   for(let i=0;i<6;i++){
    if(i===4)continue; /* O5 is ring O */
    const isAld=i===0&&p<.5;
    drawBond2D(ctx,C[i][0],C[i][1],O[i][0],O[i][1],pal.O,{w:isPhone?2.6:3.4,double:isAld});
    if(i===0){
     /* H transfers from O5 (p<0.5) to O1 (p>=0.5) */
     const fromO=p<.5?O[4]:O[0];
     drawBond2D(ctx,fromO[0],fromO[1],HO[0][0],HO[0][1],pal.Hline,{w:isPhone?2.2:2.8});
    }else{
     drawBond2D(ctx,O[i][0],O[i][1],HO[i][0],HO[i][1],pal.Hline,{w:isPhone?2.2:2.8});
    }
   }
   /* C-H bonds for all 6 carbons + 2nd H on C6 */
   for(let i=0;i<6;i++)drawBond2D(ctx,C[i][0],C[i][1],HC[i][0],HC[i][1],pal.Hline,{w:isPhone?2.2:2.8});
   drawBond2D(ctx,C[5][0],C[5][1],H6b[0],H6b[1],pal.Hline,{w:isPhone?2.2:2.8});

   /* Draw all 12 H atoms, 6 O atoms, 6 C atoms */
   for(let i=0;i<6;i++){
    drawAtom2D(ctx,HC[i][0],HC[i][1],rH,'H',pal.H,dark);
    if(i!==4)drawAtom2D(ctx,HO[i][0],HO[i][1],rH,'H',pal.H,dark);
   }
   drawAtom2D(ctx,H6b[0],H6b[1],rH,'H',pal.H,dark);
   for(let i=0;i<6;i++){
    drawAtom2D(ctx,O[i][0],O[i][1],rO,'O',pal.O,dark,i===4&&p>.5?{glow:pal.O}:null);
   }
   for(let i=0;i<6;i++){
    drawAtom2D(ctx,C[i][0],C[i][1],rC,'C',pal.C,dark);
   }
   /* Subtle C1 & C6 carbon labels positioned in clean open space */
   ctx.save();ctx.fillStyle=col.muted;ctx.font='700 12px "IBM Plex Mono",monospace';ctx.textAlign='center';
   ctx.fillText('C6',p>.5?C[5][0]+rC+10:C[5][0]+rC+12,p>.5?C[5][1]+rC+8:C[5][1]-rC-6);
   ctx.fillText('C1',p>.5?C[0][0]:C[0][0]+rC+14,p>.5?C[0][1]-rC-8:C[0][1]+4);
   ctx.restore();

   /* Record exact bounding box of all 24 atoms */
   if(!is3dMode){
    const allPts=[...C,...O,...HC,H6b,HO[0],HO[1],HO[2],HO[3],HO[5]];
    const xs=allPts.map(q=>q[0]),ys=allPts.map(q=>q[1]);
    LIFE_GEOM.carb={
     groupW:Math.round(Math.max(...xs)-Math.min(...xs)+rC*2),
     groupH:Math.round(Math.max(...ys)-Math.min(...ys)+rC*2),
     boardW:Math.round(w),boardH:Math.round(h),
     atomDiaPx:Math.round(rC*2),hDiaPx:Math.round(rH*2)
    };
   }

   drawTag2D(ctx,p>.5?tr(L,'Glucose ring (C₆H₁₂O₆)','حلقة الغلوكوز (C₆H₁₂O₆)'):tr(L,'Glucose open chain (C₆H₁₂O₆)','سلسلة الغلوكوز المفتوحة (C₆H₁₂O₆)'),h<260&&w>=560?w-10:cx,isPhone?18:22,pal.N,bgTag,h<260&&w>=560?'right':undefined);   // low screen: beside the ring, not on it
   const allX=[...C,...O].map(q=>q[0]),allY=[...C,...O].map(q=>q[1]);
   const bx0=Math.max(8,Math.min(...allX)-26),by0=Math.max(36,Math.min(...allY)-26);
   const bx1=Math.min(w-8,Math.max(...allX)+26),by1=Math.min(h-48,Math.max(...allY)+26);
   picks.push(
    {id:'glc',shape:'rect',label:tr(L,'Glucose monosaccharide (C₆H₁₂O₆)','الغلوكوز (سكر أحادي C₆H₁₂O₆)'),attrs:{x:bx0,y:by0,width:Math.max(60,bx1-bx0),height:Math.max(60,by1-by0),rx:16},center:{x:cx,y:rCy}},
    {id:'oh',shape:'circle',label:tr(L,'Ring-closing oxygen (O5)','الأكسجين المُغلق للحلقة (O5)'),attrs:{cx:O[4][0],cy:O[4][1],r:Math.max(24,rO+14)},center:{x:O[4][0],y:O[4][1]}}
   );
   knob={x:w*.22+w*.56*p,y:h*.91,x0:w*.22,x1:w*.78,color:pal.N,tapPart:'glc',label:tr(L,'Drag to switch glucose between open chain and ring','اسحب للتبديل بين سلسلة الغلوكوز المفتوحة والحلقة')};
  }else if(s.mode===1){
   /* Glucose (C₆H₁₂O₆, 6-ring + C6H₂OH) + Fructose (C₆H₁₂O₆, 5-ring + 2 CH₂OH) -> Sucrose (C₁₂H₂₂O₁₁) + H₂O */
   const r=isPhone?Math.min(w*.165,h*.19):Math.min(w*.13,h*.23);
   const gap=(1-p)*(isPhone?w*.15:Math.min(140,w*.17));
   const gx=cx-gap/2-r*1.28,fx=cx+gap/2+r*1.28;
   /* Glucose pyranose ring (5 C + 1 ring O at -60° + C6H₂OH stub on C5 at -120°) */
   const gPts=[];
   for(let k=0;k<6;k++){const a=-Math.PI/3+k*TAU/6;gPts.push([gx+Math.cos(a)*r,cy+Math.sin(a)*r])}
   for(let k=0;k<6;k++)drawBond2D(ctx,gPts[k][0],gPts[k][1],gPts[(k+1)%6][0],gPts[(k+1)%6][1],k===0||k===5?pal.O:pal.C,{w:isPhone?3.2:4.2});
   /* C6 exocyclic CH₂OH on C5 (index 5 = -120°) */
   const gC6=[gPts[5][0]-(isPhone?16:28),gPts[5][1]-(isPhone?28:42)];
   drawBond2D(ctx,gPts[5][0],gPts[5][1],gC6[0],gC6[1],pal.C,{w:isPhone?2.8:3.6});
   drawAtom2D(ctx,gC6[0],gC6[1],rC*.9,'C',pal.C,dark);
   drawAtom2D(ctx,gPts[0][0],gPts[0][1],rO,'O',pal.O,dark);
   for(let k=1;k<6;k++)drawAtom2D(ctx,gPts[k][0],gPts[k][1],rC*.9,'C',pal.C,dark);

   /* Fructose furanose ring (4 C + 1 ring O at -90° + 2 CH₂OH stubs at C2 & C5) */
   const fPts=[];
   for(let k=0;k<5;k++){const a=-Math.PI/2+k*TAU/5;fPts.push([fx+Math.cos(a)*r,cy+Math.sin(a)*r])}
   for(let k=0;k<5;k++)drawBond2D(ctx,fPts[k][0],fPts[k][1],fPts[(k+1)%5][0],fPts[(k+1)%5][1],k===0||k===4?pal.O:pal.A,{w:isPhone?3.2:4.2});
   const fC1=[fPts[4][0]-(isPhone?14:24),fPts[4][1]-(isPhone?26:40)];
   const fC6=[fPts[1][0]+(isPhone?14:24),fPts[1][1]-(isPhone?26:40)];
   drawBond2D(ctx,fPts[4][0],fPts[4][1],fC1[0],fC1[1],pal.A,{w:isPhone?2.8:3.6});
   drawBond2D(ctx,fPts[1][0],fPts[1][1],fC6[0],fC6[1],pal.A,{w:isPhone?2.8:3.6});
   drawAtom2D(ctx,fC1[0],fC1[1],rC*.9,'C',pal.C,dark);
   drawAtom2D(ctx,fC6[0],fC6[1],rC*.9,'C',pal.C,dark);
   drawAtom2D(ctx,fPts[0][0],fPts[0][1],rO,'O',pal.O,dark);
   for(let k=1;k<5;k++)drawAtom2D(ctx,fPts[k][0],fPts[k][1],rC*.9,'C',pal.C,dark);

   if(p>.55){
    drawBond2D(ctx,gx+r,cy,fx-r,cy,pal.O,{w:isPhone?4:5.2});
    drawAtom2D(ctx,cx,cy,rO,'O',pal.O,dark);
    drawTag2D(ctx,tr(L,'Sucrose (C₁₂H₂₂O₁₁) — disaccharide','سكروز (C₁₂H₂₂O₁₁) — سكر ثنائي'),cx,cy+r+(isPhone?30:38),pal.A,bgTag);
   }
   const lv=Math.max(0,(p-.45)/.55),wY=cy-lv*Math.min(130,h*.28);
   drawBond2D(ctx,cx,wY,cx-(isPhone?18:24),wY+(isPhone?14:20),pal.Hline,{w:2.4});
   drawBond2D(ctx,cx,wY,cx+(isPhone?18:24),wY+(isPhone?14:20),pal.Hline,{w:2.4});
   drawAtom2D(ctx,cx,wY,rO,'O',pal.O,dark,{glow:pal.O});
   drawAtom2D(ctx,cx-(isPhone?18:24),wY+(isPhone?14:20),rH,'H',pal.H,dark,{glow:pal.O});
   drawAtom2D(ctx,cx+(isPhone?18:24),wY+(isPhone?14:20),rH,'H',pal.H,dark,{glow:pal.O});
   drawTag2D(ctx,lv>.5?tr(L,'H₂O leaves','خروج H₂O'):'OH + H',cx,Math.max(18,wY-rO-18),pal.O,bgTag);
   drawTag2D(ctx,isPhone?'Glucose C₆H₁₂O₆':tr(L,'Glucose (C₆H₁₂O₆)','غلوكوز (C₆H₁₂O₆)'),gx,Math.min(h-52,cy+r+(p>.55?(isPhone?58:68):28)),col.ink,bgTag);
   drawTag2D(ctx,isPhone?'Fructose C₆H₁₂O₆':tr(L,'Fructose (C₆H₁₂O₆)','فركتوز (C₆H₁₂O₆)'),fx,Math.min(h-52,cy+r+(p>.55?(isPhone?58:68):28)),pal.A,bgTag);
   picks.push(
    {id:'sugar1',shape:'circle',label:tr(L,'Glucose (C₆H₁₂O₆)','الغلوكوز (C₆H₁₂O₆)'),attrs:{cx:gx,cy,r:r+14},center:{x:gx,y:cy}},
    {id:'sugar2',shape:'circle',label:tr(L,'Fructose (C₆H₁₂O₆)','الفركتوز (C₆H₁₂O₆)'),attrs:{cx:fx,cy,r:r+14},center:{x:fx,y:cy}},
    {id:'leave',shape:'circle',label:tr(L,'Condensation water (H₂O)','الماء المغادر بالتكاثف (H₂O)'),attrs:{cx,cy:wY,r:Math.max(28,rO*2.2)},center:{x:cx,y:wY}}
   );
   knob={x:w*.78-w*.56*p,y:h*.91,x0:w*.78,x1:w*.22,color:pal.A,tapPart:'leave',label:tr(L,'Drag fructose left to join glucose into sucrose','اسحب الفركتوز يسارًا لربطه بالغلوكوز وتكوين السكروز')};
  }else if(s.mode===2){
   /* Starch / glycogen / cellulose polysaccharide chain (scaled >= 80% width, labeled chain shortened) */
   const n=isPhone?5:6,span=w*.80,dx=span/(n-1),r=Math.min(dx*.34,h*.17);
   const x0=cx-span/2;
   const hiIdx=Math.min(n-1,Math.floor(p*n));
   for(let i=0;i<n;i++){
    const mx=x0+i*dx,my=cy+Math.sin(i*.9)*(isPhone?16:26);
    if(i<n-1){
     const nx=x0+(i+1)*dx,ny=cy+Math.sin((i+1)*.9)*(isPhone?16:26);
     drawBond2D(ctx,mx+r*.85,my,nx-r*.85,ny,pal.O,{w:4});
     drawAtom2D(ctx,(mx+nx)/2,(my+ny)/2,rO*.9,'O',pal.O,dark);
    }
    ctx.save();
    ctx.strokeStyle=i===hiIdx?pal.N:pal.C;ctx.lineWidth=i===hiIdx?5:3.5;
    ctx.fillStyle=i===hiIdx?alpha2(pal.N,.16):'transparent';
    ctx.beginPath();
    for(let k=0;k<6;k++){
     const a=k*TAU/6,px=mx+Math.cos(a)*r,py=my+Math.sin(a)*r;
     if(k===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
    }
    ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
    /* Ring O vertex on each glucose unit */
    drawAtom2D(ctx,mx+Math.cos(-Math.PI/3)*r,my+Math.sin(-Math.PI/3)*r,isPhone?10:13,'O',pal.O,dark);
    ctx.fillStyle=col.ink;ctx.font='700 14px "Atkinson Hyperlegible",system-ui,sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Glc',mx,my);
   }
   drawTag2D(ctx,isPhone?tr(L,'Polysaccharide: starch (chain shortened)','سكر عديد: نشا (سلسلة مختصرة)'):tr(L,'Polysaccharide: starch, glycogen, cellulose (chain shortened)','سكر عديد: النشا، الغلايكوجين، السيليلوز (سلسلة مختصرة)'),cx,h*.13,pal.N,bgTag);
   picks.push(
    {id:'poly',shape:'rect',label:tr(L,'Polysaccharide chain','سلسلة السكر العديد'),attrs:{x:x0-r,y:cy-r-28,width:span+2*r,height:2*r+56,rx:14},center:{x:cx,y:cy}},
    {id:'unit',shape:'circle',label:tr(L,'Single glucose unit','وحدة غلوكوز واحدة'),attrs:{cx:x0+hiIdx*dx,cy:cy+Math.sin(hiIdx*.9)*(isPhone?16:26),r:Math.max(26,r+8)},center:{x:x0+hiIdx*dx,y:cy}}
   );
   knob={x:x0+span*p,y:h*.91,x0,x1:x0+span,color:pal.N,tapPart:'unit',label:tr(L,'Slide along the glucose units in starch','مرّر على وحدات الغلوكوز في النشا')};
  }else if(s.mode===3){
   /* Stearic (C₁₈H₃₆O₂, saturated, straight) vs Oleic (C₁₈H₃₄O₂, unsaturated, C=C kink) — chain shortened */
   const nSeg=isPhone?8:10;
   const xStart=isPhone?w*.18:w*.15,seg=(w*(isPhone?.72:.76))/nSeg;
   const drawAcid=(yBase,kink)=>{
    const pts=[];
    let ax=xStart,ay=yBase,ang=0;
    const kinkIdx=isPhone?4:5;
    for(let i=0;i<=nSeg;i++){
     pts.push([ax,ay]);
     if(kink&&i===kinkIdx)ang=.48;
     const dy=(i%2?-1:1)*(isPhone?10:15);
     ax+=Math.cos(ang)*seg;ay+=Math.sin(ang)*seg+dy*(ang?0.35:1);
    }
    for(let i=0;i<pts.length-1;i++){
     const isDbl=kink&&i===kinkIdx;
     drawBond2D(ctx,pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],isDbl?pal.P:pal.C,{w:isDbl?4.5:3.5,double:isDbl});
    }
    /* Full -COOH carboxyl head on left (C=O + O-H) */
    const o1=[pts[0][0]-(isPhone?24:38),pts[0][1]-(isPhone?18:28)];
    const o2=[pts[0][0]-(isPhone?24:38),pts[0][1]+(isPhone?18:28)];
    const h2=[o2[0]-(isPhone?18:28),o2[1]+(isPhone?4:6)];
    drawBond2D(ctx,pts[0][0],pts[0][1],o1[0],o1[1],pal.O,{w:2.8,double:true});
    drawBond2D(ctx,pts[0][0],pts[0][1],o2[0],o2[1],pal.O,{w:2.8});
    drawBond2D(ctx,o2[0],o2[1],h2[0],h2[1],pal.Hline,{w:2.2});
    drawAtom2D(ctx,o1[0],o1[1],rO*.95,'O',pal.O,dark);
    drawAtom2D(ctx,o2[0],o2[1],rO*.95,'O',pal.O,dark);
    drawAtom2D(ctx,h2[0],h2[1],rH,'H',pal.H,dark);
    /* Explicit cis H atoms on C=C double bond */
    if(kink){
     [kinkIdx,kinkIdx+1].forEach(idx=>{
      const hx=pts[idx][0]+(isPhone?4:6),hy=pts[idx][1]-(isPhone?24:34);
      drawBond2D(ctx,pts[idx][0],pts[idx][1],hx,hy,pal.Hline,{w:2.2});
      drawAtom2D(ctx,hx,hy,rH,'H',pal.H,dark);
     });
    }
    pts.forEach(([px,py],i)=>drawAtom2D(ctx,px,py,kink&&(i===kinkIdx||i===kinkIdx+1)?rC:rC*.92,'C',kink&&(i===kinkIdx||i===kinkIdx+1)?pal.P:pal.C,dark));
    return {pts,kinkIdx};
   };
   const sat=drawAcid(h*.29,false);
   const uns=drawAcid(h*.55,true);
   drawTag2D(ctx,isPhone?tr(L,'Stearic C₁₈H₃₆O₂ · saturated (chain shortened)','ستياريك C₁₈H₃₆O₂ · مشبع (سلسلة مختصرة)'):tr(L,'Stearic acid (C₁₈H₃₆O₂) — saturated, straight (chain shortened)','حمض الستياريك (C₁₈H₃₆O₂) — مشبع، مستقيم (سلسلة مختصرة)'),cx,h*.11,col.ink,bgTag);
   drawTag2D(ctx,isPhone?tr(L,'Oleic C₁₈H₃₄O₂ · C=C kink (chain shortened)','أوليك C₁₈H₃₄O₂ · انحناء C=C (سلسلة مختصرة)'):tr(L,'Oleic acid (C₁₈H₃₄O₂) — unsaturated, C=C kink (chain shortened)','حمض الأوليك (C₁₈H₃₄O₂) — غير مشبع، انحناء C=C (سلسلة مختصرة)'),cx,h*.42,pal.P,bgTag);
   const ccMid=[(uns.pts[uns.kinkIdx][0]+uns.pts[uns.kinkIdx+1][0])/2,(uns.pts[uns.kinkIdx][1]+uns.pts[uns.kinkIdx+1][1])/2];
   drawTag2D(ctx,'C=C',ccMid[0],ccMid[1]+(isPhone?28:36),pal.P,bgTag);
   picks.push(
    {id:'sat',shape:'rect',label:tr(L,'Stearic acid (saturated, C₁₈H₃₆O₂)','حمض الستياريك (مشبع، C₁₈H₃₆O₂)'),attrs:{x:Math.max(6,sat.pts[0][0]-44),y:h*.19,width:Math.min(w-12,sat.pts[nSeg][0]-sat.pts[0][0]+64),height:h*.18,rx:12},center:{x:cx,y:h*.29}},
    {id:'unsat',shape:'rect',label:tr(L,'Oleic acid (unsaturated, C₁₈H₃₄O₂)','حمض الأوليك (غير مشبع، C₁₈H₃₄O₂)'),attrs:{x:Math.max(6,uns.pts[0][0]-44),y:h*.47,width:Math.min(w-12,uns.pts[nSeg][0]-uns.pts[0][0]+64),height:h*.34,rx:12},center:{x:cx,y:h*.62}},
    {id:'cc',shape:'circle',label:tr(L,'C=C double bond','الرابطة الثنائية C=C'),attrs:{cx:ccMid[0],cy:ccMid[1],r:Math.max(26,rC*2.2)},center:{x:ccMid[0],y:ccMid[1]}}
   );
   knob={x:w*.22+w*.56*p,y:h*.91,x0:w*.22,x1:w*.78,color:pal.O,tapPart:'cc',label:tr(L,'Drag to inspect straight vs kinked fatty acid chains','اسحب لمقارنة السلسلة المستقيمة والمنحنية')};
  }else if(s.mode===4){
   /* Triglyceride: Glycerol (C₃H₈O₃) + 3 fatty acids via ester bonds (-O-C(=O)-), chains shortened */
   const gx=isPhone?w*.16:w*.18,ys=[h*.26,h*.50,h*.74];
   const gap=(1-p)*(isPhone?w*.12:w*.11);
   const tailSeg=isPhone?w*.075:w*.078;
   drawBond2D(ctx,gx,ys[0],gx,ys[1],pal.C,{w:4.2});
   drawBond2D(ctx,gx,ys[1],gx,ys[2],pal.C,{w:4.2});
   ys.forEach((yy,rowIdx)=>{
    /* Explicit H atoms on glycerol backbone (CH₂-CH-CH₂ = 5 H on C) */
    const hx=gx-(isPhone?24:34);
    drawBond2D(ctx,gx,yy,hx,yy,pal.Hline,{w:2.2});
    drawAtom2D(ctx,hx,yy,rH,'H',pal.H,dark);
    if(rowIdx===0||rowIdx===2){
     const hy=yy+(rowIdx===0?-(isPhone?24:34):(isPhone?24:34));
     drawBond2D(ctx,gx,yy,gx,hy,pal.Hline,{w:2.2});
     drawAtom2D(ctx,gx,hy,rH,'H',pal.H,dark);
    }
    drawAtom2D(ctx,gx,yy,rC,'C',pal.C,dark);
    const ex=gx+(isPhone?46:72)+gap;
    const cEst=ex+(isPhone?34:50);
    if(p>.45)drawBond2D(ctx,gx+rC,yy,ex,yy,pal.O,{w:4});
    /* Ester -O-C(=O)- */
    drawBond2D(ctx,ex,yy,cEst,yy,pal.O,{w:3.5});
    drawBond2D(ctx,cEst,yy,cEst,yy-(isPhone?24:34),pal.O,{w:2.6,double:true});
    drawAtom2D(ctx,cEst,yy-(isPhone?24:34),rO*.88,'O',pal.O,dark);
    drawAtom2D(ctx,ex,yy,rO,'O',pal.O,dark);
    drawAtom2D(ctx,cEst,yy,rC*.92,'C',pal.C,dark);
    /* Fatty acid tail (chain shortened) */
    let ax=cEst,ay=yy;
    const kink=s.unsatTrig&&rowIdx>0;
    const nT=isPhone?5:7;
    for(let i=0;i<nT;i++){
     const nx=ax+tailSeg,ny=ay+(i%2?-10:10)+(kink&&i>=2?(isPhone?10:14):0);
     const isDbl=kink&&i===2;
     drawBond2D(ctx,ax,ay,nx,ny,isDbl?pal.O:pal.C,{w:3.4,double:isDbl});
     drawAtom2D(ctx,nx,ny,rC*.85,'C',isDbl?pal.O:pal.C,dark);
     ax=nx;ay=ny;
    }
   });
   drawTag2D(ctx,tr(L,'Glycerol (C₃H₈O₃)','غليسرول (C₃H₈O₃)'),gx+(isPhone?18:0),h*.09,pal.N,bgTag);
   drawTag2D(ctx,tr(L,'3 Ester bonds','3 روابط إسترية'),gx+(isPhone?108:135),h*.09,pal.O,bgTag);
   drawTag2D(ctx,s.unsatTrig?tr(L,'Unsaturated oil (chain shortened)','زيت غير مشبع (سلسلة مختصرة)'):tr(L,'Saturated fat (chain shortened)','دهن مشبع (سلسلة مختصرة)'),isPhone?w*.66:w*.72,h*.84,s.unsatTrig?pal.O:pal.A,bgTag);
   picks.push(
    {id:'glyc',shape:'rect',label:tr(L,'Glycerol backbone (C₃H₈O₃)','هيكل الغليسرول (C₃H₈O₃)'),attrs:{x:Math.max(4,gx-36),y:ys[0]-28,width:72,height:ys[2]-ys[0]+56,rx:12},center:{x:gx,y:ys[1]}},
    {id:'ester',shape:'rect',label:tr(L,'Ester bonds','الروابط الإسترية'),attrs:{x:gx+30,y:ys[0]-24,width:isPhone?78:116,height:ys[2]-ys[0]+48,rx:12},center:{x:gx+(isPhone?66:88),y:ys[1]}},
    {id:'chain',shape:'rect',label:tr(L,'Fatty acid chains','سلاسل الأحماض الدهنية'),attrs:{x:gx+(isPhone?112:152),y:ys[0]-24,width:Math.max(80,w-gx-(isPhone?120:166)),height:ys[2]-ys[0]+48,rx:12},center:{x:w*.70,y:ys[1]}}
   );
   knob={x:w*.78-w*.56*p,y:h*.92,x0:w*.78,x1:w*.22,color:pal.O,tapPart:'ester',label:tr(L,'Drag fatty acids onto glycerol to form ester bonds','اسحب الأحماض الدهنية إلى الغليسرول لتكوين الروابط الإسترية')};
  }else{
   /* Saponification: Triglyceride + 3 NaOH -> Glycerol (C₃H₈O₃) + 3 Soap (chains shortened) */
   const split=p,gx=isPhone?w*.16:w*.18,ys=[h*.26,h*.50,h*.74];
   const tailSeg=isPhone?w*.072:w*.078;
   drawBond2D(ctx,gx,ys[0],gx,ys[1],pal.C,{w:4.2});
   drawBond2D(ctx,gx,ys[1],gx,ys[2],pal.C,{w:4.2});
   ys.forEach((yy,rowIdx)=>{
    const hx=gx-(isPhone?24:34);
    drawBond2D(ctx,gx,yy,hx,yy,pal.Hline,{w:2.2});
    drawAtom2D(ctx,hx,yy,rH,'H',pal.H,dark);
    if(rowIdx===0||rowIdx===2){
     const hy=yy+(rowIdx===0?-(isPhone?24:34):(isPhone?24:34));
     drawBond2D(ctx,gx,yy,gx,hy,pal.Hline,{w:2.2});
     drawAtom2D(ctx,gx,hy,rH,'H',pal.H,dark);
    }
    drawAtom2D(ctx,gx,yy,rC,'C',pal.C,dark);
    if(split>.5){
     const ox=gx+(isPhone?30:44),hox=ox+(isPhone?22:32);
     drawBond2D(ctx,gx+rC,yy,ox,yy,pal.O,{w:3});
     drawBond2D(ctx,ox,yy,hox,yy,pal.Hline,{w:2.2});
     drawAtom2D(ctx,ox,yy,rO,'O',pal.O,dark);
     drawAtom2D(ctx,hox,yy,rH,'H',pal.H,dark);
    }
    const sx=gx+(isPhone?54:80)+split*(isPhone?76:130);
    if(split<.5)drawBond2D(ctx,gx+rC,yy,sx,yy,pal.O,{w:3.6});
    drawAtom2D(ctx,sx,yy,rC,split>.5?'Na':'O',split>.5?pal.P:pal.O,dark);
    let ax=sx+rC,ay=yy;
    const nT=isPhone?4:6;
    for(let i=0;i<nT;i++){
     const nx=ax+tailSeg,ny=ay+(i%2?-9:9);
     drawBond2D(ctx,ax,ay,nx,ny,pal.C,{w:3.4});
     drawAtom2D(ctx,nx,ny,rC*.85,'C',pal.C,dark);
     ax=nx;ay=ny;
    }
   });
   drawTag2D(ctx,split>.5?tr(L,'Glycerol (C₃H₈O₃)','غليسرول (C₃H₈O₃)'):tr(L,'Triglyceride','ثلاثي غليسريد'),gx+(isPhone?24:20),h*.09,pal.N,bgTag);
   drawTag2D(ctx,split>.5?tr(L,'3 Soap molecules (chain shortened)','3 جزيئات صابون (سلسلة مختصرة)'):tr(L,'+ Strong base (NaOH)','+ قاعدة قوية (NaOH)'),isPhone?w*.66:w*.64,h*.09,pal.P,bgTag);
   picks.push(
    {id:'base',shape:'rect',label:tr(L,'Strong base NaOH','القاعدة القوية NaOH'),attrs:{x:cx-(isPhone?66:88),y:h*.18,width:isPhone?104:132,height:h*.62,rx:12},center:{x:cx-12,y:h*.50}},
    {id:'soap',shape:'rect',label:tr(L,'Glycerol and soap products','نواتج التصبُّن: غليسرول وصابون'),attrs:{x:cx+(isPhone?42:54),y:h*.18,width:Math.max(80,w/2-(isPhone?50:66)),height:h*.62,rx:12},center:{x:w*.74,y:h*.50}}
   );
   knob={x:w*.22+w*.56*p,y:h*.92,x0:w*.22,x1:w*.78,color:pal.P,tapPart:'base',label:tr(L,'Drag to react triglyceride with NaOH (saponification)','اسحب لمفاعلة ثلاثي الغليسريد مع NaOH (التصبُّن)')};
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
 }

 const three=is3dMode?{
  look:{floor:false,sky:false},
  build(TH,sc){
   mkLights3D(TH,sc);
   const hitM=mkHitMat(TH);
   const gGlc=new TH.Group(),gSuc=new TH.Group(),gStarch=new TH.Group(),gLip=new TH.Group();
   sc.add(gGlc,gSuc,gStarch,gLip);

   /* Mode 0: Chemically exact 24-atom 3D Glucose (C₆H₁₂O₆) — 5 C + 1 ring O + exocyclic C6(-CH₂OH) on C5 + 4 -OH on C1..C4 */
   const glcC=[],glcO=[],glcHO=[],glcHC=[],glcCC=[],glcCO=[],glcOH=[],glcCH=[];
   for(let i=0;i<6;i++){
    const c=mkSphere3D(TH,.36,CPK3.C);c.userData.part='glc';gGlc.add(c);glcC.push(c);
    const o=mkSphere3D(TH,.32,CPK3.O);o.userData.part=i===4?'oh':'glc';gGlc.add(o);glcO.push(o);
    const ho=mkSphere3D(TH,.21,CPK3.H);ho.userData.part='glc';gGlc.add(ho);glcHO.push(ho);
    const hc=mkSphere3D(TH,.21,CPK3.H);hc.userData.part='glc';gGlc.add(hc);glcHC.push(hc);
    const co=mkCyl3D(TH,.08,CPK3.O);co.userData.part=i===4?'oh':'glc';gGlc.add(co);glcCO.push(co);
    const oh=mkCyl3D(TH,.06,CPK3.H);oh.userData.part='glc';gGlc.add(oh);glcOH.push(oh);
    const ch=mkCyl3D(TH,.06,CPK3.H);ch.userData.part='glc';gGlc.add(ch);glcCH.push(ch);
    if(i<5){const cc=mkCyl3D(TH,.09,CPK3.C);cc.userData.part='glc';gGlc.add(cc);glcCC.push(cc)}
   }
   const glcH6b=mkSphere3D(TH,.21,CPK3.H);glcH6b.userData.part='glc';
   const glcCH6b=mkCyl3D(TH,.06,CPK3.H);glcCH6b.userData.part='glc';
   const glcCloseBond=mkCyl3D(TH,.09,CPK3.O);glcCloseBond.userData.part='oh';
   const glcOhHit=new TH.Mesh(new TH.SphereGeometry(.72,12,10),hitM);glcOhHit.userData.part='oh';
   gGlc.add(glcH6b,glcCH6b,glcCloseBond,glcOhHit);

   /* Mode 1: Sucrose (Glucose 6-ring + C6 stub + Fructose 5-ring + 2 stubs + leaving H2O) */
   const mkRing3=(sides,colR,partId,stubs)=>{
    const g=new TH.Group();g.userData.part=partId;
    const pts=[];
    for(let k=0;k<sides;k++){
     const a=-Math.PI/3+k*TAU/sides,px=Math.cos(a)*1.12,py=Math.sin(a)*1.12,pz=k%2?.18:-.18;
     const sp=mkSphere3D(TH,.31,k===0?CPK3.O:colR);sp.position.set(px,py,pz);sp.userData.part=partId;g.add(sp);
     pts.push([px,py,pz]);
    }
    for(let k=0;k<sides;k++){
     const b=mkCyl3D(TH,.085,k===0||k===sides-1?CPK3.O:colR);b.userData.part=partId;
     placeBond3D(TH,b,pts[k],pts[(k+1)%sides]);g.add(b);
    }
    stubs.forEach(([idx,dx,dy])=>{
     const p0=pts[idx],p1=[p0[0]+dx,p0[1]+dy,.25];
     const scC=mkSphere3D(TH,.28,CPK3.C);scC.position.set(p1[0],p1[1],p1[2]);scC.userData.part=partId;
     const sb=mkCyl3D(TH,.08,CPK3.C);sb.userData.part=partId;placeBond3D(TH,sb,p0,p1);
     g.add(scC,sb);
    });
    const rHit=new TH.Mesh(new TH.SphereGeometry(1.15,10,8),hitM);rHit.userData.part=partId;g.add(rHit);
    return g;
   };
   const sucGlc=mkRing3(6,CPK3.C,'sugar1',[[5,-.45,.82]]);
   const sucFru=mkRing3(5,CPK3.A,'sugar2',[[4,-.4,.8],[1,.4,.8]]);
   const sucBridge=mkSphere3D(TH,.3,CPK3.O);sucBridge.userData.part='sugar1';
   const sucWater=new TH.Group();sucWater.userData.part='leave';
   const swO=mkSphere3D(TH,.34,CPK3.O),swH1=mkSphere3D(TH,.22,CPK3.H),swH2=mkSphere3D(TH,.22,CPK3.H);
   swH1.position.set(-.45,-.3,0);swH2.position.set(.45,-.3,0);
   const swHit=new TH.Mesh(new TH.SphereGeometry(.72,12,10),hitM);swHit.userData.part='leave';
   sucWater.add(swO,swH1,swH2,swHit);
   gSuc.add(sucGlc,sucFru,sucBridge,sucWater);

   /* Mode 2: Polysaccharide (4 linked glucose rings) */
   const starchRings=[];
   for(let r=0;r<4;r++){
    const rg=mkRing3(6,r===1?CPK3.N:CPK3.C,r===1?'unit':'poly',[[5,-.35,.7]]);
    gStarch.add(rg);starchRings.push(rg);
   }

   /* Modes 3..5: Lipids (Stearic vs Oleic, Triglyceride, Saponification) */
   const glyc=[],chains=[];
   for(let i=0;i<3;i++){
    const c=mkSphere3D(TH,.38,CPK3.C);c.position.set(-3.2,(1-i)*1.35,0);c.userData.part='glyc';gLip.add(c);glyc.push(c);
    const ch=new TH.Group();
    const spheres=[],bonds=[];
    for(let k=0;k<8;k++){
     const sp=mkSphere3D(TH,.3,k===0?CPK3.O:CPK3.C);ch.add(sp);spheres.push(sp);
     if(k>0){const b=mkCyl3D(TH,.085,CPK3.C);ch.add(b);bonds.push(b)}
    }
    const chHit=new TH.Mesh(new TH.CylinderGeometry(.5,.5,1,10),hitM);ch.add(chHit);
    gLip.add(ch);chains.push({g:ch,spheres,bonds,hit:chHit});
   }
   const ccHit=new TH.Mesh(new TH.SphereGeometry(.82,12,10),hitM);ccHit.userData.part='cc';
   const esterHit=new TH.Mesh(new TH.BoxGeometry(1.4,3.8,1.2),hitM);esterHit.userData.part='ester';
   gLip.add(ccHit,esterHit);
   G3={gGlc,gSuc,gStarch,gLip,glcC,glcO,glcHO,glcHC,glcCC,glcCO,glcOH,glcCH,glcH6b,glcCH6b,glcCloseBond,glcOhHit,sucGlc,sucFru,sucBridge,sucWater,starchRings,glyc,chains,ccHit,esterHit};
  },
  update(TH,s,P){
   const T3=G3;if(!T3)return;
   if(kitRef)kitRef.G3=T3;
   const m=s.mode,p=s.prog;
   T3.gGlc.visible=m===0;T3.gSuc.visible=m===1;T3.gStarch.visible=m===2;T3.gLip.visible=m>=3;
   const mix3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];

   if(m===0){
    /* 3D Glucose open chain (p=0) <-> pyranose chair ring (p=1): 6 C, 6 O, 12 H */
    const oC=[],oO=[],oHO=[],oHC=[],rC=[],rO=[],rHO=[],rHC=[];
    const openDir=[-1,1,-1,1,1,1];
    for(let i=0;i<6;i++){
     const ox=2.75-i*1.1,oy=(i%2?-.25:.25),oz=(i%2?.15:-.15);
     oC.push([ox,oy,oz]);
     const d=openDir[i];
     if(i===0){oO.push([ox,oy+1.05,oz]);oHO.push([2.75-4*1.1+.65,.25-1.1,.15]);oHC.push([ox,oy-.9,oz+.25])}
     else if(i===4){oO.push([ox,oy-1.1,oz]);oHO.push([ox+.6,oy-1.1,oz]);oHC.push([ox,oy+.9,oz+.25])}
     else if(i===5){oO.push([ox,oy-1.05,oz]);oHO.push([ox-.65,oy-1.05,oz]);oHC.push([ox,oy+.9,oz+.25])}
     else{oO.push([ox,oy-d*1.05,oz]);oHO.push([ox+.6,oy-d*1.05,oz]);oHC.push([ox,oy+d*.9,oz+.25])}
    }
    const oH6b=[oC[5][0]-.88,oC[5][1],oC[5][2]+.2];
    const rAng=[0,Math.PI/3,2*Math.PI/3,Math.PI,-2*Math.PI/3];
    const R=1.65;
    for(let i=0;i<5;i++)rC.push([Math.cos(rAng[i])*R,Math.sin(rAng[i])*R,i%2?.22:-.22]);
    const rO5=[Math.cos(-Math.PI/3)*R,Math.sin(-Math.PI/3)*R,-.22];
    const rC6=[rC[4][0]-1.05,rC[4][1]+1.05,.38];
    rC.push(rC6);
    for(let i=0;i<6;i++){
     if(i<4){
      const a=rAng[i];
      rO.push([rC[i][0]+Math.cos(a)*1.05,rC[i][1]+Math.sin(a)*1.05,i%2?-.45:.45]);
      rHO.push([rC[i][0]+Math.cos(a)*1.62,rC[i][1]+Math.sin(a)*1.62,i%2?-.55:.55]);
      rHC.push([rC[i][0]+Math.cos(a)*.55,rC[i][1]+Math.sin(a)*.55,i%2?.95:-.95]);
     }else if(i===4){
      rO.push(rO5);rHO.push(rO5);
      rHC.push([rC[4][0]-.45,rC[4][1]-.2,-.95]);
     }else{
      rO.push([rC6[0]-1.0,rC6[1],rC6[2]+.1]);
      rHO.push([rC6[0]-1.6,rC6[1],rC6[2]+.15]);
      rHC.push([rC6[0],rC6[1]+.85,rC6[2]+.2]);
     }
    }
    const rH6b=[rC6[0]+.78,rC6[1]+.35,rC6[2]+.55];
    const C=[],O=[],HO=[],HC=[];
    for(let i=0;i<6;i++){
     C.push(mix3(oC[i],rC[i],p));O.push(mix3(oO[i],rO[i],p));
     HO.push(mix3(oHO[i],rHO[i],p));HC.push(mix3(oHC[i],rHC[i],p));
     T3.glcC[i].position.set(...C[i]);T3.glcO[i].position.set(...O[i]);
     T3.glcHC[i].position.set(...HC[i]);
     T3.glcHO[i].visible=i!==4;
     if(i!==4)T3.glcHO[i].position.set(...HO[i]);
    }
    const H6b=mix3(oH6b,rH6b,p);
    T3.glcH6b.position.set(...H6b);
    T3.glcOhHit.position.set(...O[4]);
    for(let i=0;i<5;i++)placeBond3D(TH,T3.glcCC[i],C[i],C[i+1]);
    for(let i=0;i<6;i++){
     placeBond3D(TH,T3.glcCO[i],C[i],O[i]);
     placeBond3D(TH,T3.glcCH[i],C[i],HC[i]);
     T3.glcOH[i].visible=i!==4;
     if(i===0)placeBond3D(TH,T3.glcOH[0],p<.5?O[4]:O[0],HO[0]);
     else if(i!==4)placeBond3D(TH,T3.glcOH[i],O[i],HO[i]);
    }
    placeBond3D(TH,T3.glcCH6b,C[5],H6b);
    T3.glcCloseBond.visible=p>.45;
    if(T3.glcCloseBond.visible)placeBond3D(TH,T3.glcCloseBond,O[4],C[0]);
    T3.gGlc.rotation.y=s.t*.28;
   }else if(m===1){
    const gap=1.45+(1-p)*1.35;
    T3.sucGlc.position.set(-gap,0,0);
    T3.sucFru.position.set(gap,0,0);
    T3.sucBridge.visible=p>.55;
    const lv=Math.max(0,(p-.45)/.55);
    T3.sucWater.position.set(0,lv*2.3,lv*.4);
    T3.gSuc.rotation.y=Math.sin(s.t*.3)*.22;
   }else if(m===2){
    T3.starchRings.forEach((rg,i)=>{
     rg.position.set(-3.45+i*2.3,Math.sin(i*1.1)*.3,0);
     rg.scale.set(.88,.88,.88);
    });
    T3.gStarch.rotation.y=Math.sin(s.t*.28)*.2;
   }else{
    T3.glyc.forEach((g,i)=>{
     g.visible=m!==3;
     g.position.set(-3.2-(m===5?p*.8:0),(1-i)*1.35,0);
     g.userData.part=m===5?'base':'glyc';
    });
    T3.ccHit.visible=m===3;T3.ccHit.userData.part=m===3?'cc':null;
    T3.esterHit.visible=m===4||m===5;
    T3.esterHit.userData.part=m===4?'ester':(m===5?'base':null);
    T3.esterHit.position.set(m===5?-1.5:-2.1,0,0);
    T3.chains.forEach((ch,i)=>{
     ch.g.visible=m===3?i<2:true;
     const partId=m===3?(i===0?'sat':'unsat'):(m===5?'soap':'chain');
     ch.g.userData.part=partId;
     ch.hit.userData.part=ch.g.visible?partId:null;
     const y0=m===3?(i===0?1.05:-.95):(1-i)*1.35;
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
      ch.spheres[k].userData.part=m===4&&k===0?'ester':(m===3&&i===1&&(k===3||k===4)?'cc':partId);
      ch.spheres[k].material.color.setHex(k===0?(m===5&&p>.5?CPK3.P:CPK3.O):kink&&(k===3||k===4)?CPK3.P:CPK3.C);
      if(k>0){
       ch.bonds[k-1].userData.part=m===3&&i===1&&k===4?'cc':partId;
       placeBond3D(TH,ch.bonds[k-1],pts[k-1],pt);
      }
     });
     placeBond3D(TH,ch.hit,pts[4],pts[7]);
     if(m===3&&i===1)T3.ccHit.position.set((pts[3][0]+pts[4][0])/2,(pts[3][1]+pts[4][1])/2,0);
    });
    T3.gLip.rotation.y=Math.sin(s.t*.3)*.22;
   }
  },
  tap(id,s,P,info){
   if(!board&&hostEl)board=create3DCard(screenId,hostEl,getCardSpec);
   if(!board)return;
   if(!id){board.close();return}
   board.open(id,info.x,info.y);
  },
  observer:()=>({pos:[0,1.1,9.4],look:[0,0,0]}),
  zoom:()=>({pos:[0,0.6,5.4],look:[0,0,0]}),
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
  init:initState,step,draw2d,three,
  readout(s,P,L){if(kitRef){syncUI(s,P);if(is3dMode&&board)board.refresh()}return readout(s,P,L)},   // the kit asks about 12 times a second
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
  syncUI(kitRef.state,kitRef.P);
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
    ?{en:'Tap a base, base pair, sugar or phosphate in the 3D view to see what it is or change it.',ar:'انقر على قاعدة أو زوج قواعد أو سكر أو فوسفات في العرض ثلاثي الأبعاد لمعرفة ما هو أو تغييره.'}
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
  const isPhone=w<560||h<260;
  ctx.fillStyle=col.stage;ctx.fillRect(0,0,w,h);
  const bgTag=dark?'rgba(15,23,42,.82)':'rgba(255,255,255,.88)';
  const cx=w/2,topY=h*.14,botY=h*.90,n=6,dy=(botY-topY)/(n-1);
  const spread=isPhone?w*.28:Math.min(w*.28,280);
  const rP=isPhone?11:15.5,rS=isPhone?15:22,pOff=isPhone?28:46,barH=isPhone?30:40;
  const xL=s.isRna?cx-44:cx-spread,xR=cx+spread;

  /* Backbone vertical lines */
  drawBond2D(ctx,xL,topY,xL,botY,pal.P,{w:isPhone?3.8:4.8});
  if(!s.isRna)drawBond2D(ctx,xR,topY,xR,botY,pal.P,{w:isPhone?3.8:4.8});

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
    const rxSel=xL-pOff-rP-6,rwSel=s.isRna?(isPhone?210:290):(xR-xL+2*(pOff+rP+6));
    if(ctx.roundRect)ctx.roundRect(rxSel,y-barH*.64,rwSel,barH*1.28,12);
    else ctx.rect(rxSel,y-barH*.64,rwSel,barH*1.28);
    ctx.fill();ctx.restore();
   }

   /* Left nucleotide: Phosphate (P) + Sugar pentagon + Base */
   drawBond2D(ctx,xL-pOff,y-(isPhone?12:16),xL,y,pal.P,{w:2.6});
   drawAtom2D(ctx,xL-pOff,y-(isPhone?12:16),rP,'P',pal.P,dark);
   /* Sugar pentagon */
   ctx.save();ctx.fillStyle=s.isRna?pal.U:pal.N;ctx.strokeStyle=dark?'#0f172a':'#fff';ctx.lineWidth=1.8;
   ctx.beginPath();
   for(let k=0;k<5;k++){
    const a=-Math.PI/2+k*TAU/5,px=xL+Math.cos(a)*rS,py=y+Math.sin(a)*rS;
    if(k===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
   }
   ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
   ctx.fillStyle='#fff';ctx.font='700 14px "IBM Plex Mono",monospace';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillText(s.isRna?'R':'D',xL,y+1);

   /* Left base bar */
   const bw=Math.min(isPhone?52:108,spread*.42);
   const bxL=xL+rS+(isPhone?6:10);
   ctx.save();ctx.fillStyle=baseColor(b1,pal);
   ctx.beginPath();
   if(ctx.roundRect)ctx.roundRect(bxL,y-barH/2,bw,barH,8);else ctx.rect(bxL,y-barH/2,bw,barH);
   ctx.fill();
   ctx.fillStyle='#fff';ctx.font='700 16px "IBM Plex Mono",monospace';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillText(b1,bxL+bw/2,y+1);ctx.restore();

   if(!s.isRna){
    /* Right nucleotide: Sugar + Phosphate + Base (or ? button) */
    drawBond2D(ctx,xR+pOff,y+(isPhone?12:16),xR,y,pal.P,{w:2.6});
    drawAtom2D(ctx,xR+pOff,y+(isPhone?12:16),rP,'P',pal.P,dark);
    ctx.save();ctx.fillStyle=pal.N;ctx.strokeStyle=dark?'#0f172a':'#fff';ctx.lineWidth=1.8;
    ctx.beginPath();
    for(let k=0;k<5;k++){
     const a=Math.PI/2+k*TAU/5,px=xR+Math.cos(a)*rS,py=y+Math.sin(a)*rS;
     if(k===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
    }
    ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
    ctx.fillStyle='#fff';ctx.font='700 14px "IBM Plex Mono",monospace';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText('D',xR,y+1);

    const rx=xR-rS-(isPhone?6:10)-bw;
    ctx.save();
    ctx.fillStyle=matched?baseColor(b2,pal):(dark?'#1e293b':'#e2e8f0');
    ctx.strokeStyle=matched?'transparent':pal.N;ctx.lineWidth=2.4;
    ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(rx,y-barH/2,bw,barH,8);else ctx.rect(rx,y-barH/2,bw,barH);
    ctx.fill();if(!matched)ctx.stroke();
    ctx.fillStyle=matched?'#fff':col.ink;ctx.font='700 16px "IBM Plex Mono",monospace';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(matched?b2:'?',rx+bw/2,y+1);ctx.restore();

    /* Hydrogen bonds (2 for A-T, 3 for G-C) */
    if(matched){
     const nb=HBONDS[b1],hx1=bxL+bw+5,hx2=rx-5;
     ctx.save();ctx.strokeStyle=pal.O;ctx.lineWidth=2.6;ctx.setLineDash([5,4]);
     for(let hbi=0;hbi<nb;hbi++){
      const hy=y+(hbi-(nb-1)/2)*(isPhone?7:9);
      ctx.beginPath();ctx.moveTo(hx1,hy);ctx.lineTo(hx2,hy);ctx.stroke();
     }
     ctx.restore();
    }

    picks.push({
     id:'base'+i,shape:'rect',
     label:tr(L,`Match base for ${b1} (row ${i+1})`,`طابق القاعدة مع ${b1} (صف ${i+1})`),
     attrs:{x:rx-4,y:y-Math.max(22,barH/2+2),width:Math.max(44,bw+8),height:Math.max(44,barH+4),rx:8},
     center:{x:rx+bw/2,y}
    });
   }
  }

  if(!is3dMode){
   const fullW=(xR+pOff+rP)-(xL-pOff-rP);
   const fullH=(botY+barH/2)-(topY-barH/2);
   LIFE_GEOM.dna={
    groupW:Math.round(fullW),groupH:Math.round(fullH),
    boardW:Math.round(w),boardH:Math.round(h),
    atomDiaPx:Math.round(rP*2),sugarDiaPx:Math.round(rS*2)
   };
  }

  /* Selected pair, sugar, and phosphate pick targets */
  const selY=topY+s.selRow*dy;
  if(!s.isRna){
   picks.push({id:'pair',shape:'rect',label:tr(L,'Base pair hydrogen bonds','الروابط الهيدروجينية لزوج القواعد'),attrs:{x:cx-36,y:selY-22,width:72,height:44,rx:8},center:{x:cx,y:selY}});
  }
  picks.push(
   {id:'sugar',shape:'circle',label:tr(L,s.isRna?'Sugar (ribose)':'Sugar (deoxyribose)',s.isRna?'السكر (الرايبوز)':'السكر (منقوص الأكسجين)'),attrs:{cx:xL,cy:topY,r:Math.max(24,rS+4)},center:{x:xL,y:topY}},
   {id:'phos',shape:'circle',label:tr(L,'Phosphate group (P)','مجموعة الفوسفات (P)'),attrs:{cx:xL-pOff,cy:topY-(isPhone?12:16),r:Math.max(22,rP+8)},center:{x:xL-pOff,y:topY-(isPhone?12:16)}}
  );

  if(!isPhone||s.isRna)drawTag2D(ctx,s.isRna?tr(L,'RNA — single strand (ribose, U)','RNA — شريط مفرد (رايبوز، U)'):tr(L,'DNA — A–T (2 H-bonds) · G–C (3 H-bonds)','DNA — A–T (رابطتان) · G–C (3 روابط)'),cx,isPhone?17:20,s.isRna?pal.U:pal.N,bgTag);

  if(!is3dMode&&hostEl&&board){
   const ov=ensureOverlay(hostEl);
   if(ov){
    board.syncPicks(ov.svg,picks);
    syncKnob(ov.svg,'dna-drag',{
     x:Math.max(22,xL-pOff-rP-16),y:selY,axis:'y',color:pal.N,board,tapPart:s.isRna?'sugar':'pair',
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
 }

 const three=is3dMode?{
  look:{floor:false,sky:false},
  build(TH,sc){
   mkLights3D(TH,sc);
   const hitM=mkHitMat(TH);
   const ghostMat=new TH.MeshStandardMaterial({color:0x94a3b8,transparent:true,opacity:.32,roughness:.6});
   const grp=new TH.Group();sc.add(grp);
   const rows=[];
   for(let i=0;i<6;i++){
    const g=new TH.Group();
    const p1=mkSphere3D(TH,.28,CPK3.P),s1=mkSphere3D(TH,.34,CPK3.N);
    const p2=mkSphere3D(TH,.28,CPK3.P),s2=mkSphere3D(TH,.34,CPK3.N);
    p1.userData.part=p2.userData.part='phos';
    s1.userData.part=s2.userData.part='sugar';
    const b1=mkCyl3D(TH,.18,CPK3.A),b2=mkCyl3D(TH,.18,CPK3.T);
    const b2Ghost=new TH.Mesh(new TH.CylinderGeometry(.16,.16,1,12),ghostMat);b2Ghost.userData.keepShape=true;
    const b2Hit=new TH.Mesh(new TH.CylinderGeometry(.32,.32,1,10),hitM);
    b1.userData.part=b2.userData.part=b2Ghost.userData.part=b2Hit.userData.part='base'+i;
    const hbs=[mkCyl3D(TH,.05,CPK3.O),mkCyl3D(TH,.05,CPK3.O),mkCyl3D(TH,.05,CPK3.O)];
    hbs.forEach(h=>{h.userData.part='pair';h.userData.rowIdx=i});
    const hbHit=new TH.Mesh(new TH.CylinderGeometry(.24,.24,1,10),hitM);
    hbHit.userData.part='pair';hbHit.userData.rowIdx=i;
    const bb1=mkCyl3D(TH,.09,CPK3.P),bb2=mkCyl3D(TH,.09,CPK3.P);
    bb1.userData.part=bb2.userData.part='phos';
    g.add(p1,s1,p2,s2,b1,b2,b2Ghost,b2Hit,hbs[0],hbs[1],hbs[2],hbHit,bb1,bb2);
    grp.add(g);
    rows.push({g,p1,s1,p2,s2,b1,b2,b2Ghost,b2Hit,hbs,hbHit,bb1,bb2});
   }
   G3={grp,rows};
  },
  update(TH,s,P){
   const T3=G3;if(!T3)return;
   if(kitRef)kitRef.G3=T3;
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
    rw.p1.position.set(x1*1.34,y+.42,z1*1.34);
    rw.b1.material.color.setHex(baseHex(base1));
    placeBond3D(TH,rw.b1,[x1,y,z1],[x1*.24,y,z1*.24]);

    rw.s2.visible=rw.p2.visible=rw.b2Hit.visible=!s.isRna;
    rw.b2Hit.userData.part=s.isRna?null:('base'+i);
    rw.b2.visible=matched;
    rw.b2Ghost.visible=!s.isRna&&!matched;
    if(!s.isRna){
     rw.s2.position.set(x2,y,z2);rw.p2.position.set(x2*1.34,y-.42,z2*1.34);
     placeBond3D(TH,rw.b2Hit,[x2,y,z2],[x2*.45,y,z2*.45]);
     if(matched){
      rw.b2.material.color.setHex(baseHex(base2));
      placeBond3D(TH,rw.b2,[x2,y,z2],[x2*.24,y,z2*.24]);
     }else{
      placeBond3D(TH,rw.b2Ghost,[x2,y,z2],[x2*.24,y,z2*.24]);
     }
    }
    const nh=matched?HBONDS[base1]:0;
    rw.hbs.forEach((hb,k)=>{
     hb.visible=k<nh;
     if(hb.visible){
      const dy=(k-(nh-1)/2)*.15;
      placeBond3D(TH,hb,[x1*.24,y+dy,z1*.24],[x2*.24,y+dy,z2*.24]);
     }
    });
    rw.hbHit.visible=!s.isRna;
    rw.hbHit.userData.part=s.isRna?null:'pair';
    if(rw.hbHit.visible)placeBond3D(TH,rw.hbHit,[x1*.18,y,z1*.18],[x2*.18,y,z2*.18]);
    rw.bb1.visible=i>0;rw.bb2.visible=i>0&&!s.isRna;
    if(i>0){
     placeBond3D(TH,rw.bb1,pts1[i-1],pts1[i]);
     if(!s.isRna)placeBond3D(TH,rw.bb2,pts2[i-1],pts2[i]);
    }
   }
   T3.grp.rotation.y=s.t*.38;
  },
  tap(id,s,P,info){
   if(!board&&hostEl)board=create3DCard(screenId,hostEl,getCardSpec);
   if(!board)return;
   if(!id){board.close();return}
   if(info&&info.object&&info.object.userData.rowIdx!=null)s.selRow=info.object.userData.rowIdx;
   board.open(id,info.x,info.y);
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
  init:initState,step,draw2d,three,
  readout(s,P,L){if(kitRef){syncUI(s,P);if(is3dMode&&board)board.refresh()}return readout(s,P,L)},   // the kit asks about 12 times a second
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
  syncUI(kitRef.state,kitRef.P);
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
 if(viewSwitch)viewSwitch.mount();
 requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
 setTimeout(()=>window.dispatchEvent(new Event('resize')),160);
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

/* VIEW SWITCH (Mr Khaled, Dec 19): one page per topic. Each topic shows ONE view at a time, 2D or 3D,
   with a 2D/3D switch on the view and in full screen. The lab still has a screen for each view
   (so old links like #prot keep working), but the bar shows one button per topic. */
var viewSwitch=(()=>{
 const to2={prot3d:'prot',enz3d:'enz',carb3d:'carb',dna3d:'dna'};
 const to3={prot:'prot3d',enz:'enz3d',carb:'carb3d',dna:'dna3d'};
 const KEY='life:view',root=document.documentElement,t=(en,arb)=>tr(lifeLang,en,arb);
 let mode='3d';try{mode=localStorage.getItem(KEY)==='2d'?'2d':'3d'}catch(e){}
 const screen=()=>root.dataset.screen||'';
 const save=v=>{mode=v;try{localStorage.setItem(KEY,v)}catch(e){}};
 const isFull=()=>!!(document.fullscreenElement||document.querySelector('.screen.sk-expanded')||root.classList.contains('lf-full'));
 function fireResize(){
  requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
  setTimeout(()=>window.dispatchEvent(new Event('resize')),120);
 }
 function pill(){
  const g=document.createElement('div');g.className='lf-view';g.setAttribute('role','group');
  g.innerHTML='<button type="button" data-view="2d">2D</button><button type="button" data-view="3d">3D</button>';
  g.addEventListener('pointerdown',e=>e.stopPropagation());
  g.addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)go(b.dataset.view)});
  return g;
 }
 function fullButton(){
  const b=document.createElement('button');b.type='button';b.className='lf-full-btn';
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg><span></span>';
  b.addEventListener('pointerdown',e=>e.stopPropagation());
  b.onclick=()=>{if(isFull())leave();else enter2d()};
  return b;
 }
 function stage(){return document.querySelector('.screen[data-mode="2d"]:not([hidden]) .play')}
 function enter2d(){
  const st=stage();if(!st)return;
  root.classList.add('lf-full');st.classList.add('lf-full-on');
  if(document.fullscreenEnabled&&st.requestFullscreen)st.requestFullscreen().catch(()=>{});
  label();fireResize();
 }
 async function leave(){
  if(document.fullscreenElement){try{await document.exitFullscreen()}catch(e){}}
  document.querySelectorAll('dialog[open]').forEach(d=>{if(d.querySelector('.screen.sk-expanded'))d.close()});
  root.classList.remove('lf-full');document.querySelectorAll('.lf-full-on').forEach(e=>e.classList.remove('lf-full-on'));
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
  document.querySelectorAll('.lf-view').forEach(g=>{
   g.setAttribute('aria-label',t('View','العرض'));
   g.querySelectorAll('[data-view]').forEach(b=>{
    const on=b.dataset.view===mode;b.setAttribute('aria-pressed',String(on));
    b.title=b.dataset.view==='2d'?t('Flat drawing','رسم مسطّح'):t('3D model','نموذج ثلاثي الأبعاد');
   });
  });
  const full=root.classList.contains('lf-full');
  document.querySelectorAll('.lf-full-btn').forEach(b=>{
   const s=full?t('Exit full screen','الخروج من ملء الشاشة'):t('Full screen','ملء الشاشة');
   const sp=b.querySelector('span');if(sp)sp.textContent=s;
   const path=b.querySelector('path');
   if(path)path.setAttribute('d',full?'M9 4v5H4M15 4v5h5M20 15h-5v5M4 15h5v5':'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5');
   b.setAttribute('aria-label',s);b.title=s;
  });
 }
 function mount(){
  document.querySelectorAll('.screen[data-mode="3d"] .scene').forEach(sc=>{if(!sc.querySelector('.lf-view'))sc.append(pill())});
  document.querySelectorAll('.screen[data-mode="2d"] .scene').forEach(sc=>{
   if(sc.previousElementSibling?.classList.contains('lf-bar'))return;
   const row=document.createElement('div');row.className='lf-bar';row.append(pill(),fullButton());sc.before(row);
  });
  label();
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('.lg-nav [data-ph],.lg-home [data-ph]');if(!b)return;
  const id=b.dataset.ph,want=mode==='2d'?to2[id]:to3[id];
  if(want&&want!==id){e.preventDefault();e.stopPropagation();document.querySelector('.lg-home')?.remove();location.hash=want}
 },true);
 document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement&&root.classList.contains('lf-full')){
   root.classList.remove('lf-full');document.querySelectorAll('.lf-full-on').forEach(e=>e.classList.remove('lf-full-on'));label();fireResize();
  }
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('lf-full')&&!document.fullscreenElement)leave()});
 new MutationObserver(()=>{mount()}).observe(root,{attributes:true,attributeFilter:['data-screen','lang']});
 return {mount,label};
})();
setTimeout(viewSwitch.mount,0);

/* The part that each slider changes: its tag stands there in the 3D view (sim-kit.js, stage-tags.js).
   'part id' or a place, and where the tag stands: < left, > right, _ below; else above. */
window.TAG_ON={prot3d:{approach:'aa1',heat:'aa2'},enz3d:{progress:'substrate<',heat:[1.9,-.6,1,'>']},dna3d:{row:(s,P)=>'base'+P.row+'>'}};
