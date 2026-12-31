/* =========================================================
   SOUND: DOPPLER AND AIR COLUMNS (Inspire Physics G11, Module 14)
   Calm layout: separate 3D and 2D screens per topic + Intro + Challenge.
   1. Speed of sound (#speed3d, #speed): 7 book media (331, 343, 965, 1497, 1535, 4760, 4994 m/s).
   2. Doppler (#doppler3d, #doppler): fd = fs(v − vd)/(v − vs), Example 1 (523 Hz guitar at 24.6 m/s → 563.4 ≈ 563 Hz).
   3. Air columns (#pipes3d, #pipes): closed (λ/4, 3λ/4, 5λ/4 — odd n) & open (λ/2, λ, 3λ/2 — all n), 0.39 m open pipe → λ = 0.78 m.
   4. Resonance tube (#tube3d, #tube): 392 Hz fork, Example 2 (21.0 cm & 65.3 cm → ΔL = 44.3 cm = λ/2, λ = 0.886 m, v ≈ 347 m/s).
   5. Challenge (#chal): 10 randomized bilingual GEN questions.
   ========================================================= */
const TAU=2*Math.PI, ar=L=>L==='ar', tr=(L,e,a)=>L==='ar'?a:e;
const REDUCED=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const LRI=s=>'\u2066'+String(s).replace(/ /g,'\u00a0')+'\u2069';
const qn=(n,d=2)=>(Math.abs(n)<.5*10**-d?0:n).toFixed(d).replace('-','−'), nf=(v,d)=>qn(v,d==null?2:d);
const sgn=(v,d=1)=>{const z=Math.abs(v)<.5*10**-d?0:v;return (z>0?'+':'')+z.toFixed(d).replace('-','−')};
function alpha2(c,a){const s=(c||'#888').trim().replace('#','');if(!/^[0-9a-f]{6}$/i.test(s))return c;const n=parseInt(s,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
function isoAr(t,L){
 if((L||sndLang)!=='ar')return String(t);
 return String(t).replace(/[A-Za-z0-9Δλ(−+][A-Za-z0-9 .,=×÷–≈−+\-()→⇌·\/%°λΔ₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ₛ_]*[A-Za-z0-9)°λΔ₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ₛ]|[A-Za-z0-9λΔ]/g,m=>LRI(m));
}

/* ---------- safe tone helper (uses ONLY sim-kit snd.blip, 150–2000 Hz, vol <= 0.05) ---------- */
const clampF=f=>Math.max(150,Math.min(2000,f)), clampV=v=>Math.max(.002,Math.min(.05,v));
function playTone(sndRef,freq,sec,vol){
 if(sndRef&&sndRef.on){sndRef.blip(clampF(freq),sec,clampV(vol));return true}
 return false;
}

/* ---------- shared language, chrome, calm UI & tap-card helpers ---------- */
let sndLang='en', chalLang='en', syncingLang=false;
const SCREEN_TITLES={
 home:{en:'Home',ar:'الرئيسية'},
 intro:{en:'Intro',ar:'مقدمة'},
 speed3d:{en:'Speed of sound',ar:'سرعة الصوت'},
 speed:{en:'Speed of sound',ar:'سرعة الصوت'},
 doppler3d:{en:'Doppler',ar:'دوبلر'},
 doppler:{en:'Doppler',ar:'دوبلر'},
 pipes3d:{en:'Air columns',ar:'الأعمدة الهوائية'},
 pipes:{en:'Air columns',ar:'الأعمدة الهوائية'},
 tube3d:{en:'Resonance tube',ar:'أنبوب الرنين'},
 tube:{en:'Resonance tube',ar:'أنبوب الرنين'},
 chal:{en:'Challenge',ar:'التحدي'}
};
const KITS={}, TAP_BOARDS={}, PANEL_OPEN={}, SND_GEOM={};
window.__sndGeom=SND_GEOM;

function syncChromeLang(L){
 const A=ar(L);
 document.documentElement.lang=L;
 const h1=$('.topbar h1');
 if(h1)h1.textContent=A?'الصوت: دوبلر والأعمدة الهوائية':'Sound: Doppler and Air Columns';
 const tag=$('.tb-tag');
 if(tag)tag.textContent=A?'الفيزياء · الصف الحادي عشر':'Physics · G11';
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
 document.title=(A?'الصوت: دوبلر والأعمدة الهوائية':'Sound: Doppler and Air Columns')+' — Science Labs';
 if(viewSwitch)viewSwitch.label();
}
function syncLanguage(L){
 if(syncingLang)return;
 syncingLang=true;sndLang=L;chalLang=L;
 Object.keys(KITS).forEach(k=>{if(KITS[k])KITS[k].setLang(L)});
 syncChromeLang(L);
 syncChalUI();
 Object.keys(TAP_BOARDS).forEach(k=>{if(TAP_BOARDS[k])TAP_BOARDS[k].refresh()});
 syncingLang=false;
}
function wireLangSync(host){
 const btn=host.querySelector('.transport button[lang]');
 if(!btn||btn.dataset.sndLangWired)return;
 btn.dataset.sndLangWired='1';
 btn.addEventListener('click',()=>{
  const next=sndLang==='en'?'ar':'en';
  setTimeout(()=>syncLanguage(next),0);
 });
}
function setKitParam(host,specId,kit,k,v){
 if(!kit)return;
 kit.P[k]=v;
 const inp=host&&host.querySelector('#sk-'+specId+'-'+k);
 if(inp){inp.value=v;if(inp.oninput)inp.oninput()}
}
function roRow(enWord,sym,arWord,val,L){
 const A=ar(L);
 const dt=A?`${arWord} <bdi>${sym}</bdi>`:`${enWord} <bdi>${sym}</bdi>`;
 return [dt,A?isoAr(val,L):val];
}
function keyHTML(items,L){
 const A=ar(L);
 return items.map(([sym,en,arTxt])=>`<b>${sym}</b> ${A?arTxt:en}`).join(' · ');
}
function ensureBelow(host,noteText,keyHtml,L){
 const play=host.querySelector('.play');if(!play)return;
 let box=play.querySelector('.snd-below');
 if(!box){
  box=document.createElement('div');box.className='snd-below';
  box.innerHTML='<p class="snd-note"></p><p class="snd-key"></p>';
  const trp=play.querySelector('.transport');
  if(trp)play.insertBefore(box,trp);else play.appendChild(box);
 }
 box.lang=L;box.dir=ar(L)?'rtl':'ltr';
 box.querySelector('.snd-note').textContent=isoAr(noteText,L);
 box.querySelector('.snd-key').innerHTML=keyHtml;
}
function ensureCalmPanel(host,screenId,L,cfg){
 const panel=host.querySelector('.panel');if(!panel)return;
 const grp=panel.querySelectorAll('section.group')[panel.querySelector('.sk-nav')?1:0];
 if(!grp)return;
 let tip=grp.querySelector('.snd-tip');
 if(!tip){
  tip=document.createElement('p');tip.className='snd-tip';
  const h2=grp.querySelector('h2');
  if(h2)h2.insertAdjacentElement('afterend',tip);else grp.prepend(tip);
 }
 tip.lang=L;tip.textContent=isoAr(cfg.tip[L],L);

 let row=grp.querySelector('.snd-ctl-row');
 if(!row&&cfg.buildRow){
  row=document.createElement('div');row.className='snd-ctl-row';
  tip.insertAdjacentElement('afterend',row);
  cfg.buildRow(row);
 }
 if(row&&cfg.syncRow)cfg.syncRow(row,L);

 let more=grp.querySelector('details.snd-more');
 if(!more){
  more=document.createElement('details');more.className='snd-more';
  more.open=!!PANEL_OPEN[screenId];
  more.innerHTML='<summary></summary><div class="snd-more-top"></div><div class="snd-more-sliders"></div><details class="snd-calc"><summary></summary><div class="snd-work"></div></details>';
  more.addEventListener('toggle',()=>{PANEL_OPEN[screenId]=more.open});
  grp.appendChild(more);
  if(cfg.moreTop)cfg.moreTop(more.querySelector('.snd-more-top'));
 }
 more.lang=L;more.dir=ar(L)?'rtl':'ltr';
 more.querySelector(':scope>summary').textContent=tr(L,'More settings','المزيد من الإعدادات');
 const slBox=more.querySelector('.snd-more-sliders');
 Array.from(grp.querySelectorAll(':scope>.field')).forEach(f=>slBox.appendChild(f));
 if(cfg.syncMoreTop)cfg.syncMoreTop(more.querySelector('.snd-more-top'),L);

 const calc=more.querySelector('details.snd-calc');
 if(cfg.work){
  calc.hidden=false;
  calc.querySelector(':scope>summary').textContent=tr(L,'How to calculate','كيف نحسبها');
  const wEl=calc.querySelector('.snd-work');
  const wData=cfg.work(L);
  const html=(wData.lines||[]).map(ln=>`<p class="sw-line" dir="ltr">${ln}</p>`).join('')
   +(wData.note?`<p class="sw-note">${isoAr(wData.note,L)}</p>`:'');
  if(wEl.__h!==html){wEl.innerHTML=html;wEl.__h=html}
 }else{
  calc.hidden=true;
 }
}

/* ---------- 2D SVG overlay, drag handles & unified tap cards (2D & 3D) ---------- */
const SVG_NS='http://www.w3.org/2000/svg';
function mkSvg(tag,attrs){
 const e=document.createElementNS(SVG_NS,tag);
 if(attrs)Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,String(v)));
 return e;
}
function ensureOverlay(host){
 const scene=host.querySelector('.scene');if(!scene)return null;
 let svg=scene.querySelector('svg.snd-handles');
 if(!svg){
  svg=mkSvg('svg',{class:'snd-handles','aria-hidden':'false'});
  scene.appendChild(svg);
 }
 const r=scene.getBoundingClientRect();
 const k=SimKit.viewScale(scene),w=Math.max(10,Math.round(r.width)/k),h=Math.max(10,Math.round(r.height)/k);
 if(svg.__w!==w||svg.__h!==h){
  svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.__w=w;svg.__h=h;
 }
 return {svg,w,h};
}
function syncKnob(svg,id,opts){
 let g=svg.querySelector('[data-knob="'+id+'"]');
 if(!g){
  g=mkSvg('g',{class:'snd-knob','data-knob':id,tabindex:'0',role:'slider'});
  g.appendChild(mkSvg('circle',{r:'24',fill:'transparent'}));
  g.appendChild(mkSvg('circle',{class:'ring',r:'12',fill:'rgba(255,255,255,.18)','stroke-width':'2.6'}));
  g.appendChild(mkSvg('circle',{class:'dot',r:'4.5'}));
  svg.appendChild(g);
  g.addEventListener('pointerdown',e=>{
   e.stopPropagation();e.preventDefault();
   const fn=g.__cfg;if(!fn)return;
   const startX=e.clientX,startY=e.clientY;
   let moved=false;
   const pt=ev=>{
    const r=svg.getBoundingClientRect(),k=SimKit.viewScale(svg.parentNode);
    return {x:(ev.clientX-r.left)/k,y:(ev.clientY-r.top)/k,w:r.width/k,h:r.height/k};
   };
   const onMove=ev=>{
    if(Math.hypot(ev.clientX-startX,ev.clientY-startY)>=5){
     moved=true;if(fn.board)fn.board.close();
    }
    if(moved)fn.onDrag(pt(ev));
   };
   const onUp=ev=>{
    window.removeEventListener('pointermove',onMove);
    window.removeEventListener('pointerup',onUp);
    window.removeEventListener('pointercancel',onUp);
    if(!moved&&fn.tapPart&&fn.board){
     const r=svg.getBoundingClientRect();
     fn.board.open(fn.tapPart,{x:ev.clientX-r.left,y:ev.clientY-r.top},false);
    }
   };
   window.addEventListener('pointermove',onMove);
   window.addEventListener('pointerup',onUp);
   window.addEventListener('pointercancel',onUp);
  });
  g.addEventListener('keydown',e=>{
   const fn=g.__cfg;if(!fn)return;
   if(e.key==='Enter'&&fn.tapPart&&fn.board){e.preventDefault();fn.board.open(fn.tapPart,null,true);return}
   const dir=e.key==='ArrowRight'||e.key==='ArrowUp'?1:e.key==='ArrowLeft'||e.key==='ArrowDown'?-1:0;
   if(!dir)return;
   e.preventDefault();fn.onStep(dir*(e.shiftKey?3:1));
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
 g.querySelector('.ring').setAttribute('stroke',opts.color||'#0A6A88');
 g.querySelector('.dot').setAttribute('fill',opts.color||'#0A6A88');
 return g;
}

function renderCardBody(card,spec,L,onRefresh,onClose){
 const A=ar(L);
 card.hidden=false;card.lang=L;card.dir=A?'rtl':'ltr';
 card.setAttribute('aria-label',spec.title);
 card.querySelector('[data-close]').setAttribute('aria-label',A?'إغلاق':'Close');
 card.querySelector('.snd-card-title').textContent=isoAr(spec.title,L);
 card.querySelector('.snd-card-means').textContent=isoAr(spec.means||'',L);
 const kindEl=card.querySelector('.snd-card-kind');
 if(spec.kind){kindEl.hidden=false;kindEl.textContent=isoAr(spec.kind,L)}else kindEl.hidden=true;
 const numEl=card.querySelector('.snd-card-num');
 if(spec.num){numEl.hidden=false;numEl.textContent=isoAr(spec.num,L)}else numEl.hidden=true;
 const stBox=card.querySelector('.snd-card-steppers');
 const steppers=spec.steppers||[];
 if(steppers.length){
  stBox.hidden=false;
  const sig=steppers.map(s=>s.id).join('|')+'|'+L;
  if(stBox.__sig!==sig){
   stBox.__sig=sig;stBox.innerHTML='';
   steppers.forEach((st,idx)=>{
    const row=document.createElement('div');row.className='snd-stepper';
    row.innerHTML=`<span></span><button type="button" data-idx="${idx}" data-dir="-1">−</button><output></output><button type="button" data-idx="${idx}" data-dir="1">+</button>`;
    row.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
     const cur=card.__steppers&&card.__steppers[idx];
     if(cur){cur.act(Number(b.getAttribute('data-dir')));onRefresh()}
    }));
    stBox.appendChild(row);
   });
  }
  card.__steppers=steppers;
  Array.from(stBox.children).forEach((row,idx)=>{
   const st=steppers[idx];if(!st)return;
   row.querySelector('span').textContent=isoAr(st.label,L);
   row.querySelector('output').textContent=isoAr(st.val,L);
   const bm=row.querySelector('[data-dir="-1"]'),bp=row.querySelector('[data-dir="1"]');
   bm.setAttribute('aria-label',(A?'إنقاص ':'Decrease ')+st.label);
   bp.setAttribute('aria-label',(A?'زيادة ':'Increase ')+st.label);
   bm.disabled=!!st.atMin;bp.disabled=!!st.atMax;
  });
 }else{
  stBox.hidden=true;stBox.__sig='';stBox.innerHTML='';
 }
 const chBox=card.querySelector('.snd-card-choices');
 const choices=spec.choices||[];
 if(choices.length){
  chBox.hidden=false;
  const sig=choices.map(c=>c.label+':'+(c.active?1:0)).join('|')+'|'+L;
  if(chBox.__sig!==sig){
   chBox.__sig=sig;chBox.innerHTML='';
   choices.forEach((c,idx)=>{
    const b=document.createElement('button');b.type='button';
    b.textContent=isoAr(c.label,L);
    if(c.active!=null)b.setAttribute('aria-pressed',String(!!c.active));
    b.addEventListener('click',()=>{
     const cur=card.__choices&&card.__choices[idx];
     if(cur){cur.act();if(cur.closeAfter)onClose();else onRefresh()}
    });
    chBox.appendChild(b);
   });
  }
  card.__choices=choices;
 }else{
  chBox.hidden=true;chBox.__sig='';chBox.innerHTML='';
 }
}

function makeCardEl(){
 const card=document.createElement('div');
 card.className='snd-card';card.hidden=true;card.setAttribute('role','dialog');card.setAttribute('aria-modal','false');
 card.innerHTML='<div class="snd-card-head"><strong class="snd-card-title"></strong><button type="button" class="snd-card-x" data-close aria-label="Close">×</button></div><p class="snd-card-means"></p><p class="snd-card-kind" hidden></p><p class="snd-card-num" hidden></p><div class="snd-card-steppers" hidden></div><div class="snd-card-choices" hidden></div>';
 card.addEventListener('pointerdown',e=>e.stopPropagation());
 card.addEventListener('pointerup',e=>e.stopPropagation());
 return card;
}

function createTapBoard(screenId,host,getSpec){
 const scene=host.querySelector('.scene'),play=host.querySelector('.play');
 const card=makeCardEl();
 scene.appendChild(card);
 let openId=null,lastPt=null,lastEl=null;
 const close=(restore)=>{
  openId=null;card.hidden=true;
  if(restore&&lastEl&&lastEl.focus)lastEl.focus({preventScroll:true});
 };
 card.querySelector('[data-close]').addEventListener('click',()=>close(true));
 card.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close(true)}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&openId&&!host.hidden)close(true)});
 scene.addEventListener('pointerdown',e=>{
  if(!openId||e.target.closest('.snd-card,[data-pick],[data-knob]'))return;
  const sx=e.clientX,sy=e.clientY;
  const up=ev=>{
   window.removeEventListener('pointerup',up);
   if(Math.hypot(ev.clientX-sx,ev.clientY-sy)<5)close(false);
  };
  window.addEventListener('pointerup',up);
 });
 function positionCard(){
  if(!openId||card.hidden)return;
  const r=scene.getBoundingClientRect();if(!r.width)return;
  if(r.width<560){
   card.classList.add('snd-card-dock');
   card.style.left=card.style.right=card.style.top=card.style.bottom='';
   const below=play.querySelector('.snd-below');
   if(card.parentElement!==play){
    if(below)play.insertBefore(card,below);else play.appendChild(card);
   }
  }else{
   card.classList.remove('snd-card-dock');
   if(card.parentElement!==scene)scene.appendChild(card);
   const pt=lastPt||{x:r.width/2,y:r.height/2};
   const rightSide=pt.x<r.width*.52,bottomSide=pt.y<r.height*.50;
   card.style.left=rightSide?'':'8px';card.style.right=rightSide?'8px':'';
   card.style.top=bottomSide?'':'8px';card.style.bottom=bottomSide?'8px':'';
  }
 }
 function refresh(){
  if(!openId){card.hidden=true;return}
  const spec=getSpec(openId,sndLang);
  if(!spec){close(false);return}
  renderCardBody(card,spec,sndLang,refresh,()=>close(false));
  positionCard();
 }
 function open(partId,pt,fromKb){
  openId=partId;lastPt=pt||lastPt;
  if(fromKb)lastEl=document.activeElement;
  refresh();
  if(fromKb){
   const f=card.querySelector('.snd-stepper button:not(:disabled),.snd-card-choices button:not(:disabled),[data-close]');
   if(f)f.focus({preventScroll:true});
  }
 }
 function syncPicks(svg,parts){
  const seen=new Set();
  parts.forEach(p=>{
   seen.add(p.id);
   let el=svg.querySelector('[data-pick="'+p.id+'"]');
   const tag=p.shape||'rect';
   if(el&&el.tagName.toLowerCase()!==tag){el.remove();el=null}
   if(!el){
    el=mkSvg(tag,{class:'snd-pick','data-pick':p.id,tabindex:'0',role:'button'});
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
     if(e.key==='Enter'||e.key===' '){e.preventDefault();open(p.id,el.__center||null,true)}
    });
   }
   el.setAttribute('aria-label',p.label);
   el.__center=p.center||null;
   Object.entries(p.attrs||{}).forEach(([k,v])=>el.setAttribute(k,String(v)));
  });
  Array.from(svg.querySelectorAll('[data-pick]')).forEach(el=>{
   if(!seen.has(el.getAttribute('data-pick')))el.remove();
  });
 }
 window.addEventListener('resize',()=>positionCard());
 const api={open,close:()=>close(false),refresh,syncPicks,get openId(){return openId},card};
 TAP_BOARDS[screenId]=api;
 return api;
}

function create3DCard(screenId,host,getSpec){
 const scene=host.querySelector('.scene'),play=host.querySelector('.play');
 const card=makeCardEl();
 scene.appendChild(card);
 let openId=null,lastPt={x:null,y:null};
 const close=()=>{openId=null;card.hidden=true};
 card.querySelector('[data-close]').addEventListener('click',close);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&openId&&!host.hidden)close()});
 function positionCard(){
  if(!openId||card.hidden)return;
  const r=scene.getBoundingClientRect();if(!r.width)return;
  if(r.width<560){
   card.classList.add('snd-card-dock');
   card.style.left=card.style.right=card.style.top=card.style.bottom='';
   const below=play.querySelector('.snd-below');
   if(card.parentElement!==play){
    if(below)play.insertBefore(card,below);else play.appendChild(card);
   }
  }else{
   card.classList.remove('snd-card-dock');
   if(card.parentElement!==scene)scene.appendChild(card);
   const cw=card.offsetWidth||310,ch=card.offsetHeight||160,W=r.width,H=r.height;
   const rx=lastPt.x!=null?(lastPt.x-r.left):W/2,ry=lastPt.y!=null?(lastPt.y-r.top):H/2;
   let Lx=rx+22+cw<=W-8?(rx+22):(rx-cw-22>=8?(rx-cw-22):Math.max(8,Math.min(W-cw-8,rx-cw/2)));
   let Ty=Math.max(8,Math.min(H-ch-8,ry-ch/2));
   if(Lx<84&&Ty<58)Ty=Math.min(H-ch-8,62);
   card.style.left=Math.round(Lx)+'px';card.style.top=Math.round(Ty)+'px';
   card.style.right=card.style.bottom='';
  }
 }
 function refresh(){
  if(!openId){card.hidden=true;return}
  const spec=getSpec(openId,sndLang);
  if(!spec){close();return}
  renderCardBody(card,spec,sndLang,refresh,close);
  positionCard();
 }
 function open(partId,x,y){
  openId=partId;lastPt={x,y};refresh();
 }
 window.addEventListener('resize',()=>positionCard());
 const api={open,close,refresh,get openId(){return openId},card};
 TAP_BOARDS[screenId]=api;
 return api;
}

/* ---------- 2D & 3D drawing primitives ---------- */
function arrow2D(x,x0,y0,x1,y1,c,w){
 if(Math.hypot(x1-x0,y1-y0)<2)return;
 const a=Math.atan2(y1-y0,x1-x0);
 x.strokeStyle=c;x.fillStyle=c;x.lineWidth=w||2.6;
 x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();
 x.beginPath();x.moveTo(x1,y1);x.lineTo(x1-9*Math.cos(a-.45),y1-9*Math.sin(a-.45));x.lineTo(x1-9*Math.cos(a+.45),y1-9*Math.sin(a+.45));x.fill();
}
function drawTag2D(x,text,cx,cy,col,bg){
 x.save();x.font='700 14px "Atkinson Hyperlegible",system-ui,sans-serif';
 const plain=text.replace(/[\u2066-\u2069]/g,'');
 const w=x.measureText(plain).width+16,h=26;
 x.fillStyle=bg;x.beginPath();
 if(x.roundRect)x.roundRect(cx-w/2,cy-h/2,w,h,6);else x.rect(cx-w/2,cy-h/2,w,h);
 x.fill();
 x.fillStyle=col;x.textAlign='center';x.textBaseline='middle';
 x.fillText(text,cx,cy+.5);x.restore();
}
function drawHintPill(x,V,C,A,txt){
 x.save();x.font='700 14px '+(A?'system-ui':'"Atkinson Hyperlegible",system-ui');
 const pw=Math.min(V.w-20,x.measureText(txt.replace(/[\u2066-\u2069]/g,'')).width+24),ph=30,px=(V.w-pw)/2,py=10;
 x.fillStyle=C.surface||'#fff';x.strokeStyle=C.accent||'#0A6A88';x.lineWidth=2;
 x.beginPath();x.roundRect?x.roundRect(px,py,pw,ph,14):x.rect(px,py,pw,ph);x.fill();x.stroke();
 x.fillStyle=C.ink;x.direction=A?'rtl':'ltr';x.textAlign='center';x.textBaseline='middle';
 x.fillText(txt,px+pw/2,py+ph/2);x.restore();
}
function mkHitMat(TH){
 return new TH.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false,side:TH.DoubleSide});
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
function lights(TH,sc){sc.add(new TH.HemisphereLight(0xffffff,0x556670,.92));const dl=new TH.DirectionalLight(0xffffff,.68);dl.position.set(14,26,20);sc.add(dl)}
function dashLine(TH,col,n){
 const g=new TH.BufferGeometry();g.setAttribute('position',new TH.BufferAttribute(new Float32Array(n*3),3));
 const l=new TH.Line(g,new TH.LineBasicMaterial({color:col,transparent:true,opacity:.88}));
 l.frustumCulled=false;l.raycast=()=>{};return l;
}
function setLine(l,pts){const a=l.geometry.attributes.position;pts.forEach((p,i)=>a.setXYZ(i,p[0],p[1],p[2]));a.needsUpdate=true;l.geometry.setDrawRange(0,pts.length)}

/* =========================================================
   1. SPEED OF SOUND (3D: #speed3d & #intro, 2D: #speed)
   Book table ONLY: 331, 343, 965, 1497, 1535, 4760, 4994 m/s
   ========================================================= */
const BOOK_TABLE=[
 {id:'air0', part:'air', v:331,  hex:0x38bdf8, col:'#0284c7', en:'Air (0 °C)',  ar:'هواء ('+LRI('0 °C')+')'},
 {id:'air20',part:'air', v:343,  hex:0x0284c7, col:'#0369a1', en:'Air (20 °C)', ar:'هواء ('+LRI('20 °C')+')'},
 {id:'he',   part:'he',  v:965,  hex:0x8b5cf6, col:'#7c3aed', en:'Helium',      ar:'هيليوم'},
 {id:'h2o',  part:'h2o', v:1497, hex:0x0d9488, col:'#0d9488', en:'Water',       ar:'ماء'},
 {id:'sea',  part:'sea', v:1535, hex:0x16a34a, col:'#15803d', en:'Seawater',    ar:'ماء البحر'},
 {id:'cu',   part:'cu',  v:4760, hex:0xd97706, col:'#b45309', en:'Copper',      ar:'نحاس'},
 {id:'fe',   part:'fe',  v:4994, hex:0x64748b, col:'#475569', en:'Iron',        ar:'حديد'}
];
function raceLanes(P){
 const air=P.airT===0?BOOK_TABLE[0]:BOOK_TABLE[1];
 const altAir=P.airT===0?BOOK_TABLE[1]:BOOK_TABLE[0];
 return {air,altAir,lanes:[air,BOOK_TABLE[2],BOOK_TABLE[3],BOOK_TABLE[4],BOOK_TABLE[5],BOOK_TABLE[6]]};
}
const SPD_CORE={
 init(){return {t:0,done:[false,false,false,false,false,false]}},
 onParam(id,v,S){if(id==='airT'||id==='dist'){S.t=0;S.done=[false,false,false,false,false,false]}},
 act(name,S){if(name==='fire'){S.t=0;S.done=[false,false,false,false,false,false]}},
 step(dt,P,S,snd){
  const {lanes,air}=raceLanes(P),tMax=P.dist/air.v;
  S.t+=dt*P.slow;
  lanes.forEach((m,i)=>{
   const tf=P.dist/m.v;
   if(!S.done[i]&&S.t>=tf){
    S.done[i]=true;
    if(snd&&snd.on)snd.blip(clampF(320+i*120),.05,.025);
   }
  });
  if(S.t>tMax+.85){S.t=0;S.done=[false,false,false,false,false,false]}
 }
};

function makeSpeedModule(is3dMode){
 const screenId=is3dMode?'speed3d':'speed';
 const hostId='#p-'+screenId;
 let hostEl=null,kitRef=null,board=null,G3=null;

 function readout(S,P,L){
  const {air}=raceLanes(P);
  return [
   roRow('Speed in air','v','سرعة الصوت في الهواء',`${air.v} m/s (${P.airT===0?'0 °C':'20 °C'})`,L),
   roRow('Water / Iron','v','الماء / الحديد','1497 / 4994 m/s',L),
   roRow('Air travel time','t','زمن الهواء',`${nf(P.dist/air.v,2)} s (${P.dist} m)`,L)
  ];
 }

 function syncUI(S,P){
  if(!hostEl)return;
  const L=sndLang,{air,altAir}=raceLanes(P);
  const note=tr(L,
   `Sound travels fastest in stiff solids (iron 4994 m/s, copper 4760 m/s), slower in liquids (1497–1535 m/s), and slowest in gases (air ${air.v} m/s at ${P.airT===0?'0 °C':'20 °C'}).`,
   `ينتقل الصوت بأعلى سرعة في المواد الصلبة (الحديد 4994 m/s والنحاس 4760 m/s)، ثم السوائل (1497–1535 m/s)، ثم الغازات (الهواء ${air.v} m/s عند ${P.airT===0?'0 °C':'20 °C'}).`);
  const key=keyHTML([
   ['v','speed of sound (m/s)','سرعة الصوت (m/s)'],
   ['T','air temperature (0 °C or 20 °C)','درجة حرارة الهواء (0 °C أو 20 °C)'],
   ['d','race distance (m)','مسافة السباق (m)'],
   ['t','pulse travel time = d ÷ v','زمن وصول النبضة = d ÷ v']
  ],L);
  ensureBelow(hostEl,note,key,L);
  ensureCalmPanel(hostEl,screenId,L,{
   tip:is3dMode
    ?{en:'Tap any tube or the finish line in the 3D view to change air temperature or distance.',ar:'انقر على أي أنبوب أو خط النهاية في العرض ثلاثي الأبعاد لتغيير حرارة الهواء أو المسافة.'}
    :{en:'Tap any medium bar or the finish line to see its speed or change temperature and distance.',ar:'انقر على أي شريط وسط أو خط النهاية لمعرفة سرعته أو تغيير الحرارة والمسافة.'},
   buildRow:(row)=>{
    row.innerHTML='<button type="button" class="btn primary" data-act="fire"></button>';
    row.querySelector('[data-act="fire"]').addEventListener('click',()=>SPD_CORE.act('fire',kitRef.state,kitRef.P));
   },
   syncRow:(row,lang)=>{
    row.querySelector('[data-act="fire"]').textContent=tr(lang,'Send pulse','أرسل نبضة');
   },
   work:(lang)=>({
    lines:[
     `t = d ÷ v   (d = ${P.dist} m)`,
     `Air (${P.airT===0?'0 °C':'20 °C'}): v = ${air.v} m/s → t = ${nf(P.dist/air.v,2)} s   [other: ${altAir.v} m/s]`,
     `Helium: 965 m/s (${nf(P.dist/965,2)} s) · Water: 1497 m/s (${nf(P.dist/1497,2)} s) · Seawater: 1535 m/s`,
     `Copper: 4760 m/s (${nf(P.dist/4760,2)} s) · Iron: 4994 m/s (${nf(P.dist/4994,2)} s)`
    ],
    note:tr(lang,'Warming air from 0 °C to 20 °C makes molecules move faster (331 → 343 m/s).','رفع حرارة الهواء من 0 °C إلى 20 °C يسرّع حركة الجزيئات فتزيد السرعة من 331 إلى 343 m/s.')
   })
  });
 }

 function getCardSpec(partId,L){
  const P=kitRef.P,{air}=raceLanes(P);
  if(partId==='air'){
   return {
    title:tr(L,'Air (temperature T & speed v)','الهواء (درجة الحرارة T والسرعة v)'),
    means:tr(L,'Warmer air molecules collide faster, raising the speed of sound from 331 m/s (0 °C) to 343 m/s (20 °C).','تتصادم جزيئات الهواء الدافئ بشكل أسرع، فترتفع سرعة الصوت من 331 m/s عند 0 °C إلى 343 m/s عند 20 °C.'),
    num:`v = ${air.v} m/s · t(${P.dist} m) = ${nf(P.dist/air.v,2)} s`,
    choices:[
     {label:tr(L,'0 °C (331 m/s)','0 °C (331 m/s)'),active:P.airT===0,act:()=>setKitParam(hostEl,screenId,kitRef,'airT',0)},
     {label:tr(L,'20 °C (343 m/s)','20 °C (343 m/s)'),active:P.airT===1,act:()=>setKitParam(hostEl,screenId,kitRef,'airT',1)}
    ]
   };
  }
  if(partId==='dist'){
   return {
    title:tr(L,'Race distance d','مسافة السباق d'),
    means:tr(L,'Longer distance takes proportionally more time (t = d ÷ v) while each medium keeps the same speed v.','زيادة المسافة تزيد زمن الوصول بنفس النسبة (t = d ÷ v) بينما تبقى سرعة الصوت ثابتة في كل وسط.'),
    steppers:[{
     id:'dist',label:tr(L,'Distance d','المسافة d'),val:P.dist+' m',atMin:P.dist<=500,atMax:P.dist>=2000,
     act:dir=>setKitParam(hostEl,screenId,kitRef,'dist',Math.max(500,Math.min(2000,P.dist+dir*250)))
    }]
   };
  }
  const infoMap={
   he:{t:tr(L,'Helium (gas)','الهيليوم (غاز)'),m:tr(L,'Light helium atoms move much faster than air molecules, so sound travels nearly 3× faster in helium.','ذرات الهيليوم الخفيفة أسرع حركة من جزيئات الهواء، لذا ينتقل الصوت فيها أسرع بنحو 3 مرات.'),v:965},
   h2o:{t:tr(L,'Water (liquid)','الماء العذب (سائل)'),m:tr(L,'Liquid molecules sit much closer together than gas molecules, passing sound vibrations over 4× faster than air.','جزيئات السائل متقاربة جدًا مقارنة بالغاز، فتنقل الاهتزازات الصوتية أسرع بأكثر من 4 مرات من الهواء.'),v:1497},
   sea:{t:tr(L,'Seawater (liquid)','ماء البحر (سائل)'),m:tr(L,'Dissolved salts slightly increase stiffness, making seawater faster than pure water (1535 vs 1497 m/s).','الأملاح الذائبة تزيد مرونة الماء قليلًا فتكون سرعة الصوت في ماء البحر أعلى من الماء العذب (1535 مقابل 1497 m/s).'),v:1535},
   cu:{t:tr(L,'Copper (solid)','النحاس (صلب)'),m:tr(L,'Strong atomic bonds in solid copper transmit pressure waves nearly 14× faster than 20 °C air.','الروابط الذرية القوية في النحاس الصلب تنقل الموجات الصوتية أسرع بنحو 14 مرة من هواء 20 °C.'),v:4760},
   fe:{t:tr(L,'Iron (solid)','الحديد (صلب)'),m:tr(L,'Iron is the stiffest solid in the book table, giving the highest speed of sound: 4994 m/s.','الحديد أشد الأوساط صلابة في جدول الكتاب، لذا يعطي أعلى سرعة للصوت: 4994 m/s.'),v:4994}
  };
  const item=infoMap[partId];
  if(!item)return null;
  return {
   title:item.t,means:item.m,
   num:`v = ${item.v} m/s · t(${P.dist} m) = ${nf(P.dist/item.v,2)} s`,
   choices:[{label:tr(L,'Send pulse again','أرسل نبضة جديدة'),act:()=>SPD_CORE.act('fire',kitRef.state,kitRef.P)}]
  };
 }

 function draw2d(x,V,C,S,P){
  const w=V.w,h=V.h,isPhone=w<560,A=ar(sndLang);
  const {lanes,altAir}=raceLanes(P);
  const x0=isPhone?94:152,x1=w-(isPhone?24:38),tw=Math.max(120,x1-x0);
  const yTop=isPhone?46:54,yBot=h-(isPhone?22:28),rh=(yBot-yTop)/lanes.length;
  x.save();
  x.fillStyle=C.stage;x.fillRect(0,0,w,h);
  /* Start & Finish lines */
  x.strokeStyle=alpha2(C.ink,.32);x.lineWidth=1.8;x.setLineDash([5,4]);
  x.beginPath();x.moveTo(x0,yTop-8);x.lineTo(x0,yBot);x.moveTo(x0+tw,yTop-8);x.lineTo(x0+tw,yBot);x.stroke();x.setLineDash([]);
  x.fillStyle=C.ink;x.direction='ltr';x.font='700 14px "IBM Plex Mono",monospace';
  x.textAlign='left';x.fillText('0 m',x0,yTop-16);
  x.textAlign='right';x.fillText(P.dist+' m',x0+tw,yTop-16);
  const picks=[];
  lanes.forEach((m,i)=>{
   const cy=yTop+rh*(i+.5),th=Math.max(isPhone?28:38,Math.min(isPhone?36:56,rh*.68));
   const frac=Math.min(1,(m.v*S.t)/P.dist),px=x0+frac*tw;
   /* Label on left (>=14px) */
   x.fillStyle=i===0?(C.accent||'#0A6A88'):C.ink;
   x.direction=A?'rtl':'ltr';x.textAlign='right';
   x.font='700 14px '+(A?'system-ui':'"Atkinson Hyperlegible",system-ui');
   x.fillText(A?m.ar:m.en,x0-10,cy+5);
   /* Medium bar */
   x.fillStyle=alpha2(m.col,C.dark?.24:.15);
   x.strokeStyle=i===0?(C.accent||'#0A6A88'):alpha2(m.col,.65);
   x.lineWidth=i===0?2.6:1.6;
   x.beginPath();x.roundRect?x.roundRect(x0,cy-th/2,tw,th,8):x.rect(x0,cy-th/2,tw,th);x.fill();x.stroke();
   /* Proportional speed comparison fill (subtle inner bar) */
   const speedW=Math.max(4,(m.v/5200)*tw);
   x.fillStyle=alpha2(m.col,C.dark?.30:.22);
   x.beginPath();x.roundRect?x.roundRect(x0,cy-th/2,speedW,th,8):x.rect(x0,cy-th/2,speedW,th);x.fill();
   /* Alternate air temp ghost ring on lane 0 */
   if(i===0){
    const gFrac=Math.min(1,(altAir.v*S.t)/P.dist),gx=x0+gFrac*tw;
    x.strokeStyle=alpha2(C.ink,.6);x.lineWidth=2;
    x.beginPath();x.arc(gx,cy,th*.32,0,TAU);x.stroke();
   }
   /* Moving compression wave pulse */
   x.fillStyle=m.col;x.beginPath();x.arc(px,cy,th*.36,0,TAU);x.fill();
   if(!REDUCED&&frac<1){
    x.strokeStyle=m.col;x.lineWidth=2.4;
    x.beginPath();x.arc(px,cy,th*.52,-.9,.9);x.stroke();
   }
   /* Speed & arrival text (>=14px) */
   x.direction='ltr';x.fillStyle=C.ink;x.font='700 14px "IBM Plex Mono",monospace';
   x.textAlign='right';
   const vTxt=frac>=1?`${m.v} m/s · ${nf(P.dist/m.v,2)} s ✓`:`${m.v} m/s`;
   x.fillText(vTxt,x0+tw-8,cy+5);
   picks.push({
    id:m.part,shape:'rect',label:A?m.ar:m.en,
    attrs:{x:Math.max(4,x0-86),y:cy-Math.max(22,th/2),width:tw+64,height:Math.max(44,th),rx:8},
    center:{x:x0+tw/2,y:cy}
   });
  });
  /* Finish-line distance pick target */
  picks.push({
   id:'dist',shape:'rect',label:tr(sndLang,'Race distance d','مسافة السباق d'),
   attrs:{x:x0+tw-24,y:Math.max(4,yTop-30),width:48,height:yBot-yTop+34,rx:8},
   center:{x:x0+tw,y:(yTop+yBot)/2}
  });
  x.restore();
  if(!is3dMode){
   SND_GEOM.speed={groupW:Math.round(x1-8),groupH:Math.round(yBot-yTop+24),boardW:Math.round(w),boardH:Math.round(h),mainLabel:'6 race lanes + bars'};
   if(hostEl&&board){
    const ov=ensureOverlay(hostEl);
    if(ov)board.syncPicks(ov.svg,picks);
   }
  }
 }

 const three=is3dMode?{
  fov:()=>44,
  build(TH,sc){
   lights(TH,sc);const hitM=mkHitMat(TH),g={};
   g.floor=new TH.Mesh(new TH.BoxGeometry(8.6,.16,4.8),new TH.MeshStandardMaterial({color:0xe2e8f0,roughness:.86}));
   g.floor.position.set(0,-1.88,0);sc.add(g.floor);
   const postM=new TH.MeshStandardMaterial({color:0x334155,metalness:.5,roughness:.4});
   const startBar=new TH.Mesh(new TH.BoxGeometry(.08,3.2,.22),postM);startBar.position.set(-2.3,.02,0);sc.add(startBar);
   const endBar=new TH.Mesh(new TH.BoxGeometry(.08,3.2,.22),postM);endBar.position.set(2.3,.02,0);endBar.userData.part='dist';sc.add(endBar);
   g.distHit=new TH.Mesh(new TH.BoxGeometry(.65,3.5,.65),hitM);g.distHit.position.set(2.3,.02,0);g.distHit.userData.part='dist';sc.add(g.distHit);
   g.l0=label3(TH,'0 m','#334155',.24);g.l0.position.set(-2.3,1.82,0);sc.add(g.l0);
   g.l1=label3(TH,'1000 m','#334155',.24);g.l1.position.set(2.3,1.82,0);sc.add(g.l1);
   g.tubes=[];g.pulses=[];g.rings=[];g.lbls=[];g.leds=[];
   const partIds=['air','he','h2o','sea','cu','fe'];
   for(let i=0;i<6;i++){
    const yy=1.28-i*.50,pid=partIds[i];
    const tm=new TH.MeshStandardMaterial({color:0x0284c7,transparent:true,opacity:.32,roughness:.3,metalness:.2});
    const tube=new TH.Mesh(new TH.CylinderGeometry(.15,.15,4.6,18),tm);
    tube.rotation.z=Math.PI/2;tube.position.set(0,yy,0);tube.userData.part=pid;sc.add(tube);g.tubes.push(tube);
    const pm=new TH.MeshStandardMaterial({color:0xffffff,emissive:0x0284c7,emissiveIntensity:.55,roughness:.2});
    const pulse=new TH.Mesh(new TH.SphereGeometry(.16,18,14),pm);
    pulse.position.set(-2.3,yy,0);pulse.userData.part=pid;sc.add(pulse);g.pulses.push(pulse);
    const ring=new TH.Mesh(new TH.TorusGeometry(.20,.028,10,24),new TH.MeshBasicMaterial({color:0x38bdf8}));
    ring.rotation.y=Math.PI/2;ring.position.set(-2.3,yy,0);ring.userData.part=pid;sc.add(ring);g.rings.push(ring);
    const led=new TH.Mesh(new TH.SphereGeometry(.09,14,12),new TH.MeshStandardMaterial({color:0x64748b,roughness:.35}));
    led.position.set(2.42,yy,.12);sc.add(led);g.leds.push(led);
    const lb=label3(TH,'Air','#1e293b',.25);lb.position.set(-3.08,yy,.08);sc.add(lb);g.lbls.push(lb);
   }
   g.altAir=new TH.Mesh(new TH.SphereGeometry(.11,14,10),new TH.MeshBasicMaterial({color:0x94a3b8,wireframe:true}));
   g.altAir.userData.part='air';sc.add(g.altAir);
   G3=g;
  },
  update(TH,S,P,C){
   const g=G3;if(!g)return;
   if(kitRef)kitRef.G3=g;
   const dark=C.dark,bg=dark?'rgba(15,24,34,.86)':'rgba(255,255,255,.90)',A=ar(sndLang);
   const {lanes,altAir}=raceLanes(P);
   g.floor.material.color.set(dark?'#18232c':'#e2e8f0');
   relabel(g.l0,'0 m',dark?'#cbd5e1':'#334155',bg);
   relabel(g.l1,P.dist+' m',dark?'#cbd5e1':'#334155',bg);
   lanes.forEach((m,i)=>{
    const yy=1.28-i*.50,frac=Math.min(1,(m.v*S.t)/P.dist),xx=-2.3+frac*4.6;
    const solid=i>=4,liq=i===2||i===3;
    g.tubes[i].material.color.setHex(m.hex);
    g.tubes[i].material.opacity=solid?.72:liq?.46:.28;
    g.tubes[i].material.metalness=solid?.72:.15;
    g.pulses[i].position.set(xx,yy,0);g.pulses[i].material.emissive.setHex(m.hex);
    g.rings[i].position.set(xx,yy,0);g.rings[i].material.color.setHex(m.hex);
    g.rings[i].visible=!REDUCED&&frac<1;
    g.leds[i].material.color.setHex(frac>=1?0x22c55e:0x64748b);
    g.leds[i].material.emissive.setHex(frac>=1?0x15803d:0x000000);
    relabel(g.lbls[i],A?m.ar:m.en,i===0?(dark?'#56C3DF':'#0A6A88'):(dark?'#e2e8f0':'#1e293b'),bg);
   });
   const gFrac=Math.min(1,(altAir.v*S.t)/P.dist);
   g.altAir.position.set(-2.3+gFrac*4.6,1.28,0);
  },
  tap(id,S,P,info){
   if(!board&&hostEl)board=create3DCard(screenId,hostEl,getCardSpec);
   if(!board)return;
   if(!id){board.close();return}
   board.open(id,info.x,info.y);
  },
  observer:()=>({pos:[0,.35,6.8],look:[-.15,.05,0]}),
  zoom:()=>({pos:[-.4,.6,4.0],look:[-.4,.55,0]}),
  ride:()=>({pos:[-3.4,.5,3.8],look:[.4,0,0]})
 }:null;

 const beats=[
  {label:{en:'Solids vs liquids vs gases',ar:'الصلب مقابل السائل والغاز'},cam:'observer',reset:true,set:{airT:1,dist:1000,slow:.30},play:true,
   caption:{en:'Send one sound pulse down 1000 m of each material. Iron (4994 m/s) and copper (4760 m/s) finish in ~0.2 s, seawater (1535 m/s) and water (1497 m/s) in ~0.66 s, helium (965 m/s) in 1.04 s, and 20 °C air (343 m/s) in 2.92 s.',ar:'أرسل نبضة صوتية لمسافة '+LRI('1000 m')+'. يصل الحديد ('+LRI('4994 m/s')+') والنحاس ('+LRI('4760 m/s')+') أولًا، ثم ماء البحر ('+LRI('1535 m/s')+') والماء ('+LRI('1497 m/s')+')، ثم الهيليوم ('+LRI('965 m/s')+')، وأخيرًا الهواء ('+LRI('343 m/s')+').'}},
  {label:{en:'Air temperature: 0 °C (331 m/s) vs 20 °C (343 m/s)',ar:'حرارة الهواء: '+LRI('0 °C (331 m/s)')+' مقابل '+LRI('20 °C (343 m/s)')},cam:'zoom',reset:true,set:{airT:0,dist:1000,slow:.40},play:true,
   caption:{en:'Switch air to 0 °C: its speed drops from 343 m/s (hollow ring) to 331 m/s. Sound travels slower in colder air because colder gas molecules move more slowly.',ar:'حوّل الهواء إلى '+LRI('0 °C')+': تنخفض سرعة الصوت من '+LRI('343 m/s')+' (الحلقة المفرغة) إلى '+LRI('331 m/s')+' لأن جزيئات الهواء البارد أبطأ حركة.'}},
  {label:{en:'Water vs seawater (1497 vs 1535 m/s)',ar:'الماء العذب مقابل ماء البحر ('+LRI('1497')+' و '+LRI('1535 m/s')+')'},cam:'observer',reset:true,set:{airT:1,dist:1500,slow:.35},play:true,
   caption:{en:'Over 1500 m underwater, sound travels more than 4 times faster than in air: 1535 m/s in seawater and 1497 m/s in pure water.',ar:'تحت الماء لمسافة '+LRI('1500 m')+' ينتقل الصوت أسرع بأكثر من أربع مرات من الهواء: '+LRI('1535 m/s')+' في ماء البحر و '+LRI('1497 m/s')+' في الماء العذب.'}}
 ];

 const mod={init:SPD_CORE.init,onParam:SPD_CORE.onParam,act:SPD_CORE.act,step:SPD_CORE.step,draw2d,three,
  readout(S,P,L){if(kitRef){syncUI(S,P);if(three&&board)board.refresh()}return readout(S,P,L)}};   // the kit asks about 12 times a second
 return {
  mount(){
   hostEl=$(hostId);if(!hostEl)return null;
   kitRef=SimKit.mount(hostEl,{
    id:screenId,no3d:!is3dMode,lang:sndLang,cam:'observer',
    title:SCREEN_TITLES[screenId],ui:{en:{ride:'Side angle'},ar:{ride:'زاوية جانبية'}},
    alt:{en:'A sound pulse races across 6 media (331 to 4994 m/s).',ar:'نبضة صوتية تتسابق عبر الأوساط الستة (من 331 إلى 4994 m/s).'},
    params:[
     {id:'airT',hero:true,label:{en:'Air temperature',ar:'درجة حرارة الهواء'},min:0,max:1,step:1,value:1,fmt:v=>v===0?'0 °C (331 m/s)':'20 °C (343 m/s)'},
     {id:'dist',label:{en:'Race distance d',ar:'مسافة السباق '+LRI('d')},min:500,max:2000,step:250,value:1000,fmt:v=>v+' m'},
     {id:'slow',label:{en:'Slow motion',ar:'إبطاء العرض'},min:.10,max:1.00,step:.05,value:.30,fmt:v=>(+v).toFixed(2)+'×'}
    ],
    beats:is3dMode?beats:[],module:mod
   });
   if(!is3dMode)board=createTapBoard(screenId,hostEl,getCardSpec);
   wireLangSync(hostEl);syncUI(kitRef.state,kitRef.P);
   KITS[screenId]=kitRef;window[is3dMode?'__snSpeed3d':'__snSpeed']=kitRef;
   return kitRef;
  }
 };
}

/* =========================================================
   2. DOPPLER (3D: #doppler3d, 2D: #doppler)
   fd = fs(v − vd)/(v − vs); Example 1: 523 Hz at 24.6 m/s → 563.4 ≈ 563 Hz
   ========================================================= */
function dStartPos(P){return P.vs>=0?{xs:-34,xd:12}:{xs:-4,xd:18}}
function dCalc(P,S){
 const dir=(S.xd>=S.xs)?1:-1;
 const vs=dir*P.vs,vd=dir*P.vd;
 const denom=Math.max(15,P.v-vs),numer=Math.max(0,P.v-vd);
 const fd=P.fs*numer/denom;
 const isEx1=P.src===0&&Math.abs(P.fs-523)<.5&&Math.abs(P.vs-24.6)<.05&&Math.abs(P.vd)<.05&&Math.abs(P.v-343)<.5&&dir===1;
 return {dir,vs,vd,denom,numer,fd,lamF:(P.v-vs)/P.fs,isEx1,approaching:vs>vd};
}
const MAX_WAVES=18;
const DOP_CORE={
 init(P){const p=dStartPos(P);return {t:0,xs:p.xs,xd:p.xd,waves:[],emitT:0,beepT:.26,muteAuto:0,earPulse:0,toneTag:null,sndHint:0,sndRef:null}},
 onParam(id,v,S,P){
  if(id==='vs'){
   const p=dStartPos(P);
   if((P.vs<0&&S.xs>S.xd-2)||(P.vs>0&&S.xs>44)){S.xs=p.xs;S.xd=p.xd;S.waves=[]}
  }
 },
 act(name,S,P){
  const K=dCalc(P,S);
  if(name==='playFs'){S.muteAuto=.92;S.toneTag={k:'fs',f:P.fs,ttl:.85};if(!playTone(S.sndRef,P.fs,.8,.045))S.sndHint=2.4}
  if(name==='playFd'){S.muteAuto=.92;S.toneTag={k:'fd',f:K.fd,ttl:.85};if(!playTone(S.sndRef,K.fd,.8,.045))S.sndHint=2.4}
 },
 step(dt,P,S,snd){
  if(snd)S.sndRef=snd;
  S.t+=dt;
  if(S.sndHint>0)S.sndHint=Math.max(0,S.sndHint-dt);
  if(S.earPulse>0)S.earPulse=Math.max(0,S.earPulse-dt*3.5);
  if(S.toneTag){S.toneTag.ttl-=dt;if(S.toneTag.ttl<=0)S.toneTag=null}
  if(S.muteAuto>0)S.muteAuto=Math.max(0,S.muteAuto-dt);
  S.xs+=P.vs*dt;S.xd+=P.vd*dt;
  const cVis=Math.max(Math.abs(P.vs)/.74,P.v/3.9);
  S.emitT+=dt;
  if(S.emitT>=.22){S.emitT%=.22;S.waves.push({x:S.xs,r:.3});if(S.waves.length>MAX_WAVES)S.waves.shift()}
  for(let i=S.waves.length-1;i>=0;i--){S.waves[i].r+=cVis*dt;if(S.waves[i].r>95)S.waves.splice(i,1)}
  if(S.muteAuto<=0){
   S.beepT+=dt;
   if(S.beepT>=.30){
    S.beepT%=.30;const K=dCalc(P,S);S.earPulse=1;
    if(snd&&snd.on)snd.blip(clampF(K.fd),.12,.038);
   }
  }
  if(S.xs>50||S.xs<-52||S.xd>48||S.xd<-48){const p=dStartPos(P);S.xs=p.xs;S.xd=p.xd;S.waves=[]}
 }
};

function makeDopplerModule(is3dMode){
 const screenId=is3dMode?'doppler3d':'doppler';
 const hostId='#p-'+screenId;
 let hostEl=null,kitRef=null,board=null,G3=null;

 function readout(S,P,L){
  const K=dCalc(P,S);
  return [
   roRow('Source frequency','fₛ','تردد المصدر',`${nf(P.fs,0)} Hz`,L),
   roRow('Listener frequency','f_d','تردد المستمع',`${nf(K.fd,1)} Hz (≈ ${nf(K.fd,0)} Hz)`,L),
   roRow('Pitch shift','Δf','تغير التردد',`${sgn(K.fd-P.fs,1)} Hz`,L)
  ];
 }

 function syncUI(S,P){
  if(!hostEl)return;
  const L=sndLang,K=dCalc(P,S),passed=K.dir<0;
  const note=passed
   ?tr(L,`Passed listener: (+) source→listener flipped, so vₛ = ${sgn(K.vs,1)} m/s and the pitch dropped to ${nf(K.fd,0)} Hz.`,
         `مرّ المصدر بالمستمع: انعكس الاتجاه (+) فأصبحت vₛ = ${sgn(K.vs,1)} m/s وانخفض التردد إلى ${nf(K.fd,0)} Hz.`)
   :tr(L,`Wavefronts bunch up ahead of the moving source (vₛ = ${sgn(K.vs,1)} m/s), raising the detected pitch to f_d ≈ ${nf(K.fd,0)} Hz.`,
         `تتقارب جبهات الموجات أمام المصدر المتحرك (vₛ = ${sgn(K.vs,1)} m/s) فيرتفع التردد المسموع إلى f_d ≈ ${nf(K.fd,0)} Hz.`);
  const key=keyHTML([
   ['fₛ','source frequency (Hz)','تردد المصدر (Hz)'],
   ['f_d','detected listener frequency (Hz)','التردد المسموع (Hz)'],
   ['v','speed of sound in air (m/s)','سرعة الصوت في الهواء (m/s)'],
   ['vₛ, v_d','source & listener velocity (+ source → listener)','سرعة المصدر والمستمع (+ من المصدر للمستمع)'],
   ['λ','wavelength between crests','الطول الموجي بين القمم']
  ],L);
  ensureBelow(hostEl,note,key,L);
  ensureCalmPanel(hostEl,screenId,L,{
   tip:is3dMode
    ?{en:'Tap the source, listener, wavefronts or road in the 3D view to change speeds or frequency.',ar:'انقر على المصدر أو المستمع أو جبهات الموجات أو الطريق في العرض ثلاثي الأبعاد لتغيير السرعة أو التردد.'}
    :{en:'Tap the source, listener, wavefronts or road to change speeds or frequency.',ar:'انقر على المصدر أو المستمع أو جبهات الموجات أو الطريق لتغيير السرعة أو التردد.'},
   buildRow:(row)=>{
    row.innerHTML='<button type="button" class="btn" data-act="playFs"></button><button type="button" class="btn primary" data-act="playFd"></button>';
    row.querySelector('[data-act="playFs"]').addEventListener('click',()=>DOP_CORE.act('playFs',kitRef.state,kitRef.P));
    row.querySelector('[data-act="playFd"]').addEventListener('click',()=>DOP_CORE.act('playFd',kitRef.state,kitRef.P));
   },
   syncRow:(row,lang)=>{
    row.querySelector('[data-act="playFs"]').textContent=tr(lang,'Play fₛ','شغّل '+LRI('fₛ'));
    row.querySelector('[data-act="playFd"]').textContent=tr(lang,'Play f_d','شغّل '+LRI('f_d'));
   },
   work:(lang)=>{
    const vsStr=K.vs<0?`(${nf(K.vs,1)})`:nf(K.vs,1),vdStr=K.vd<0?`(${nf(K.vd,1)})`:nf(K.vd,1);
    return {
     lines:[
      'f_d = fₛ (v − v_d) ÷ (v − vₛ)',
      `f_d = ${nf(P.fs,0)} × (${nf(P.v,0)} − ${vdStr}) ÷ (${nf(P.v,0)} − ${vsStr})`,
      `f_d = ${nf(K.fd,1)} Hz (≈ ${nf(K.fd,0)} Hz) · Δf = ${sgn(K.fd-P.fs,1)} Hz`
     ],
     note:tr(lang,'Positive direction (+) always points from source to detector (listener).','الاتجاه الموجب (+) يشير دائمًا من المصدر إلى المستمع (الكاشف).')
    };
   }
  });
 }

 function getCardSpec(partId,L){
  const P=kitRef.P,S=kitRef.state,K=dCalc(P,S);
  if(partId==='source'){
   return {
    title:tr(L,'Sound source (fₛ and vₛ)','مصدر الصوت (fₛ و vₛ)'),
    means:tr(L,'Moving toward the listener (+vₛ) crowds wavefronts together and raises the pitch; moving away (−vₛ) spreads them out.','التحرك نحو المستمع (+vₛ) يقارب جبهات الموجات ويرفع الطبقة، والابتعاد (−vₛ) يباعدها.'),
    steppers:[
     {id:'vs',label:tr(L,'Source speed vₛ','سرعة المصدر vₛ'),val:sgn(P.vs,1)+' m/s',atMin:P.vs<=-60,atMax:P.vs>=60,
      act:dir=>setKitParam(hostEl,screenId,kitRef,'vs',+(Math.max(-60,Math.min(60,P.vs+dir*5))).toFixed(1))},
     {id:'fs',label:tr(L,'Source freq. fₛ','تردد المصدر fₛ'),val:nf(P.fs,0)+' Hz',atMin:P.fs<=200,atMax:P.fs>=1000,
      act:dir=>setKitParam(hostEl,screenId,kitRef,'fs',Math.max(200,Math.min(1000,Math.round(P.fs+dir*25))))}
    ],
    choices:[
     {label:tr(L,'Guitar (Ex. 1)','جيتار (مثال 1)'),active:P.src===0,act:()=>setKitParam(hostEl,screenId,kitRef,'src',0)},
     {label:tr(L,'Ambulance','سيارة إسعاف'),active:P.src===1,act:()=>setKitParam(hostEl,screenId,kitRef,'src',1)}
    ]
   };
  }
  if(partId==='listener'){
   return {
    title:tr(L,'Listener / detector (v_d and f_d)','المستمع / الكاشف (v_d و f_d)'),
    means:tr(L,'Detected frequency f_d is the rate crests reach your ear. Walking toward the source makes v_d negative (−) and raises f_d.','التردد المسموع f_d هو معدل وصول القمم إلى أذنك. التحرك نحو المصدر يجعل v_d سالبة فيرتفع f_d.'),
    kind:`f_d = ${nf(K.fd,1)} Hz (≈ ${nf(K.fd,0)} Hz)`,
    steppers:[{
     id:'vd',label:tr(L,'Listener speed v_d','سرعة المستمع v_d'),val:sgn(P.vd,1)+' m/s',atMin:P.vd<=-30,atMax:P.vd>=30,
     act:dir=>setKitParam(hostEl,screenId,kitRef,'vd',+(Math.max(-30,Math.min(30,P.vd+dir*5))).toFixed(1))
    }]
   };
  }
  if(partId==='waves'){
   return {
    title:tr(L,'Wavefronts (wavelength λ)','جبهات الموجات (الطول الموجي λ)'),
    means:tr(L,'Each circle is one sound crest. Ahead of a moving source, wavelength λ is compressed so more crests hit the listener per second.','كل دائرة تمثّل قمة موجة صوتية. أمام المصدر المتحرك ينضغط الطول الموجي λ فتصل قمم أكثر كل ثانية.'),
    num:`λ_front = ${nf(K.lamF,3)} m · f_d = ${nf(K.fd,1)} Hz`,
    choices:[{label:tr(L,'Play f_d','شغّل '+LRI('f_d')),act:()=>DOP_CORE.act('playFd',S,P)}]
   };
  }
  if(partId==='air'){
   return {
    title:tr(L,'Air medium (sound speed v)','الهواء (سرعة الصوت v)'),
    means:tr(L,'Sound speed v depends on air temperature (343 m/s at 20 °C; 331 m/s at 0 °C) and does not change with source motion.','تعتمد سرعة الصوت v على حرارة الهواء (343 m/s عند 20 °C و331 m/s عند 0 °C) ولا تتغير بحركة المصدر.'),
    steppers:[{
     id:'v',label:tr(L,'Sound speed v','سرعة الصوت v'),val:nf(P.v,0)+' m/s',atMin:P.v<=331,atMax:P.v>=360,
     act:dir=>setKitParam(hostEl,screenId,kitRef,'v',Math.max(331,Math.min(360,Math.round(P.v+dir*4))))
    }]
   };
  }
  return null;
 }

 function draw2d(x,V,C,S,P){
  const w=V.w,h=V.h,isPhone=w<560,K=dCalc(P,S),A=ar(sndLang);
  const bgTag=C.dark?'rgba(15,23,42,.82)':'rgba(255,255,255,.88)';
  const cx=w*.50,cy=isPhone?h*.42:h*.44;
  const sc=Math.min(w/98,isPhone?4.0:9.8);
  const px=m=>cx+m*sc;
  x.save();
  x.fillStyle=C.stage;x.fillRect(0,0,w,h);
  /* Road filling 92% width */
  const roadX=w*.04,roadW=w*.92,roadH=isPhone?18:24;
  x.fillStyle=C.dark?'#1e293b':'#e2e8f0';
  x.beginPath();x.roundRect?x.roundRect(roadX,cy+22,roadW,roadH,8):x.rect(roadX,cy+22,roadW,roadH);x.fill();
  /* Expanding wavefront circles */
  S.waves.forEach(wv=>{
   const al=Math.max(.12,1-wv.r/92);
   x.strokeStyle=alpha2(C.a||'#2F6FD0',al*.78);x.lineWidth=isPhone?2.0:2.6;
   x.beginPath();x.arc(px(wv.x),cy,wv.r*sc,0,TAU);x.stroke();
  });
  const sx=Math.max(roadX+28,Math.min(roadX+roadW-28,px(S.xs)));
  const dx=Math.max(roadX+28,Math.min(roadX+roadW-28,px(S.xd)));
  /* Positive direction arrow */
  if(Math.abs(dx-sx)>36){
   const ay=cy-(isPhone?54:74);
   arrow2D(x,sx+K.dir*22,ay,dx-K.dir*22,ay,C.brass||'#B8913A',2.8);
   drawTag2D(x,A?'+ (المصدر ← المستمع)':'+ (source → listener)',(sx+dx)/2,ay-18,C.brass||'#B8913A',bgTag);
  }
  /* BIG Source (Guitar or Ambulance) */
  const sSc=isPhone?1.15:1.55;
  if(P.src===0){
   x.fillStyle='#b45309';
   x.beginPath();x.arc(sx-8*sSc,cy+3,14*sSc,0,TAU);x.arc(sx+7*sSc,cy+3,10.5*sSc,0,TAU);x.fill();
   x.fillStyle='#78350f';x.fillRect(sx+14*sSc,cy-3*sSc,20*sSc,6*sSc);
   x.fillStyle='#fef3c7';x.beginPath();x.arc(sx+4*sSc,cy+3,4*sSc,0,TAU);x.fill();
  }else{
   x.fillStyle='#f8fafc';x.strokeStyle='#dc2626';x.lineWidth=2.6;
   x.beginPath();x.roundRect?x.roundRect(sx-26*sSc,cy-14*sSc,52*sSc,30*sSc,6):x.rect(sx-26*sSc,cy-14*sSc,52*sSc,30*sSc);x.fill();x.stroke();
   x.fillStyle='#dc2626';x.fillRect(sx-6*sSc,cy-3*sSc,12*sSc,3.5*sSc);x.fillRect(sx-1.75*sSc,cy-7.5*sSc,3.5*sSc,12*sSc);
   x.fillStyle='#ef4444';x.beginPath();x.arc(sx,cy-17*sSc,5*sSc,0,TAU);x.fill();
  }
  drawTag2D(x,'fₛ = '+nf(P.fs,0)+' Hz',sx,cy+roadH+42,C.a||'#2F6FD0',bgTag);
  /* BIG Listener */
  const pulseR=16*sSc+(REDUCED?0:S.earPulse*11);
  if(S.earPulse>.05){
   x.strokeStyle=alpha2(C.ok||'#1E8A55',S.earPulse*.85);x.lineWidth=3;
   x.beginPath();x.arc(dx,cy-6*sSc,pulseR,0,TAU);x.stroke();
  }
  x.fillStyle=C.ok||'#1E8A55';
  x.beginPath();x.arc(dx,cy-11*sSc,9.5*sSc,0,TAU);x.fill();
  x.beginPath();x.roundRect?x.roundRect(dx-7*sSc,cy,14*sSc,22*sSc,5):x.rect(dx-7*sSc,cy,14*sSc,22*sSc);x.fill();
  drawTag2D(x,'f_d ≈ '+nf(K.fd,0)+' Hz',dx,cy+roadH+42+(Math.abs(dx-sx)<112?22:0),K.fd>=P.fs-.05?(C.ok||'#1E8A55'):(C.hot||'#D9534F'),bgTag);

  /* Clean pitch comparison bars near bottom (no overlapping boxes) */
  const bx=w*.08,bw=w*.84,by=h-(isPhone?66:84),bh=isPhone?14:18,fMax=Math.max(1000,P.fs*1.25,K.fd*1.15);
  x.direction='ltr';x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='left';
  [[`fₛ = ${nf(P.fs,0)} Hz`,P.fs,C.a||'#2F6FD0',by],
   [`f_d = ${nf(K.fd,1)} Hz`,K.fd,K.fd>=P.fs-.05?(C.ok||'#1E8A55'):(C.hot||'#D9534F'),by+bh+(isPhone?14:18)]
  ].forEach(([lbl,val,col,yy])=>{
   x.fillStyle=alpha2(C.ink,.08);x.beginPath();x.roundRect?x.roundRect(bx,yy,bw,bh,5):x.rect(bx,yy,bw,bh);x.fill();
   x.fillStyle=col;x.beginPath();x.roundRect?x.roundRect(bx,yy,Math.min(1,val/fMax)*bw,bh,5):x.rect(bx,yy,Math.min(1,val/fMax)*bw,bh);x.fill();
   x.fillStyle=C.ink;x.fillText(lbl,bx+8,yy+bh-3);
  });
  if(S.sndHint>0)drawHintPill(x,V,C,A,A?'الصوت متوقف — اضغط «الصوت: متوقف» بالأسفل للسماع':'Sound is off — press "Sound: off" below to hear');
  x.restore();

  if(!is3dMode){
   SND_GEOM.doppler={groupW:Math.round(roadW),groupH:Math.round(by+bh*2+18-(cy-74)),boardW:Math.round(w),boardH:Math.round(h),mainLabel:'Road + wavefronts + pitch bars'};
   if(hostEl&&board){
    const ov=ensureOverlay(hostEl);
    if(ov){
     board.syncPicks(ov.svg,[
      {id:'air',shape:'rect',label:tr(sndLang,'Air medium (sound speed v)','الهواء (سرعة الصوت v)'),attrs:{x:roadX,y:cy+18,width:roadW,height:46,rx:8},center:{x:cx,y:cy+34}},
      {id:'waves',shape:'circle',label:tr(sndLang,'Wavefronts (wavelength λ)','جبهات الموجات (الطول الموجي λ)'),attrs:{cx:cx,cy:cy,r:Math.min(w,h)*.34},center:{x:cx,y:cy-40}},
      {id:'source',shape:'circle',label:tr(sndLang,'Sound source (fₛ and vₛ)','مصدر الصوت (fₛ و vₛ)'),attrs:{cx:sx,cy:cy,r:Math.max(30,28*sSc)},center:{x:sx,y:cy}},
      {id:'listener',shape:'circle',label:tr(sndLang,'Listener (v_d and f_d)','المستمع (v_d و f_d)'),attrs:{cx:dx,cy:cy,r:Math.max(30,26*sSc)},center:{x:dx,y:cy}}
     ]);
     const kx0=w*.14,kx1=w*.86,kx=kx0+((P.vs+60)/120)*(kx1-kx0);
     syncKnob(ov.svg,'dop-vs',{
      x:kx,y:h-16,axis:'x',color:C.a||'#2F6FD0',board,tapPart:'source',
      min:-60,max:60,val:P.vs,
      label:tr(sndLang,'Drag to change source velocity vₛ','اسحب لتغيير سرعة المصدر vₛ'),
      valText:sgn(P.vs,1)+' m/s',
      onDrag:pt=>{const v=Math.round((-60+Math.max(0,Math.min(1,(pt.x-kx0)/(kx1-kx0)))*120)/2)*2;setKitParam(hostEl,screenId,kitRef,'vs',v)},
      onStep:d=>setKitParam(hostEl,screenId,kitRef,'vs',+(Math.max(-60,Math.min(60,P.vs+d*5))).toFixed(1))
     });
    }
   }
  }
 }

 const three=is3dMode?{
  fov:()=>46,
  build(TH,sc){
   lights(TH,sc);const hitM=mkHitMat(TH),g={};
   g.road=new TH.Mesh(new TH.BoxGeometry(11,.14,3.4),new TH.MeshStandardMaterial({color:0xcbd5e1,roughness:.88}));
   g.road.position.set(0,-.72,0);g.road.userData.part='air';sc.add(g.road);
   const stripeM=new TH.MeshBasicMaterial({color:0xfacc15});
   for(let i=-4;i<=4;i++){
    const st=new TH.Mesh(new TH.BoxGeometry(.48,.02,.08),stripeM);st.position.set(i*1.1,-.64,0);sc.add(st);
   }
   /* Wavefront hit ring (flat ring on wave plane so tapping wavefronts opens waves card) */
   g.waveHit=new TH.Mesh(new TH.RingGeometry(.85,2.2,24),hitM);
   g.waveHit.rotation.x=-Math.PI/2;g.waveHit.position.set(0,-.58,0);g.waveHit.userData.part='waves';sc.add(g.waveHit);
   /* Guitar group */
   g.guitar=new TH.Group();g.guitar.userData.part='source';
   const bodyM=new TH.MeshStandardMaterial({color:0xc26a1b,roughness:.42,metalness:.1});
   const b1=new TH.Mesh(new TH.CylinderGeometry(.32,.32,.14,24),bodyM);b1.rotation.x=Math.PI/2;b1.position.set(-.14,.1,0);
   const b2=new TH.Mesh(new TH.CylinderGeometry(.24,.24,.14,24),bodyM);b2.rotation.x=Math.PI/2;b2.position.set(.14,.1,0);
   const hole=new TH.Mesh(new TH.CylinderGeometry(.09,.09,.15,18),new TH.MeshBasicMaterial({color:0x291507}));hole.rotation.x=Math.PI/2;hole.position.set(.04,.1,0);
   const neck=new TH.Mesh(new TH.BoxGeometry(.55,.08,.07),new TH.MeshStandardMaterial({color:0x5c2d0c,roughness:.6}));neck.position.set(.50,.1,0);
   const gHit=new TH.Mesh(new TH.SphereGeometry(.62,12,10),hitM);gHit.position.set(.08,.1,0);gHit.userData.part='source';
   g.guitar.add(b1,b2,hole,neck,gHit);sc.add(g.guitar);
   /* Ambulance group */
   g.amb=new TH.Group();g.amb.userData.part='source';
   const van=new TH.Mesh(new TH.BoxGeometry(.95,.54,.52),new TH.MeshStandardMaterial({color:0xf8fafc,roughness:.35}));van.position.set(0,-.15,0);
   const cab=new TH.Mesh(new TH.BoxGeometry(.34,.38,.50),new TH.MeshStandardMaterial({color:0xe2e8f0,roughness:.35}));cab.position.set(.55,-.23,0);
   const stripe=new TH.Mesh(new TH.BoxGeometry(.97,.10,.54),new TH.MeshBasicMaterial({color:0xdc2626}));stripe.position.set(0,-.16,0);
   const beacon=new TH.Mesh(new TH.CylinderGeometry(.07,.07,.10,14),new TH.MeshBasicMaterial({color:0xef4444}));beacon.position.set(.15,.17,0);
   const wM=new TH.MeshStandardMaterial({color:0x1e293b,roughness:.7});
   [[-.28,-.48,.25],[.45,-.48,.25],[-.28,-.48,-.25],[.45,-.48,-.25]].forEach(p=>{
    const wh=new TH.Mesh(new TH.CylinderGeometry(.13,.13,.08,16),wM);wh.rotation.x=Math.PI/2;wh.position.set(p[0],p[1],p[2]);g.amb.add(wh);
   });
   g.amb.add(van,cab,stripe,beacon);sc.add(g.amb);
   /* Listener figure */
   g.list=new TH.Group();g.list.userData.part='listener';
   const torso=new TH.Mesh(new TH.CylinderGeometry(.14,.17,.56,18),new TH.MeshStandardMaterial({color:0x1e8a55,roughness:.5}));torso.position.set(0,-.26,0);
   const head=new TH.Mesh(new TH.SphereGeometry(.15,18,14),new TH.MeshStandardMaterial({color:0xfbbf24,roughness:.45}));head.position.set(0,.16,0);
   g.earHalo=new TH.Mesh(new TH.TorusGeometry(.26,.025,10,24),new TH.MeshBasicMaterial({color:0x22c55e,transparent:true,opacity:0}));
   g.earHalo.position.set(0,.16,0);
   const lHit=new TH.Mesh(new TH.SphereGeometry(.55,12,10),hitM);lHit.position.set(0,-.08,0);lHit.userData.part='listener';
   g.list.add(torso,head,g.earHalo,lHit);sc.add(g.list);
   /* 18 wavefront rings */
   g.rings=[];
   const unitPts=[];for(let i=0;i<=56;i++){const a=(i/56)*TAU;unitPts.push(new TH.Vector3(Math.cos(a),0,Math.sin(a)))}
   const ringGeo=new TH.BufferGeometry().setFromPoints(unitPts);
   for(let i=0;i<MAX_WAVES;i++){
    const ln=new TH.Line(ringGeo,new TH.LineBasicMaterial({color:0x2563eb,transparent:true,opacity:.6}));
    ln.visible=false;ln.raycast=()=>{};sc.add(ln);g.rings.push(ln);
   }
   g.dirArrow=new TH.ArrowHelper(new TH.Vector3(1,0,0),new TH.Vector3(),1,0xb8913a,.22,.14);sc.add(g.dirArrow);
   g.lDir=label3(TH,'+ (source → listener)','#b8913a',.24);sc.add(g.lDir);
   g.lSrc=label3(TH,'fs = 523 Hz','#1d4ed8',.26);sc.add(g.lSrc);
   g.lDet=label3(TH,'fd ≈ 563 Hz','#15803d',.26);sc.add(g.lDet);
   G3=g;
  },
  update(TH,S,P,C){
   const g=G3;if(!g)return;
   if(kitRef)kitRef.G3=g;
   const dark=C.dark,bg=dark?'rgba(15,24,34,.86)':'rgba(255,255,255,.90)',K=dCalc(P,S),A=ar(sndLang);
   const sc=.084,sx=S.xs*sc,dx=S.xd*sc;
   g.road.material.color.set(dark?'#18232c':'#cbd5e1');
   g.guitar.visible=P.src===0;g.amb.visible=P.src===1;
   g.guitar.position.set(sx,0,0);g.amb.position.set(sx,0,0);g.amb.scale.x=P.vs<0?-1:1;
   g.list.position.set(dx,0,.34);
   g.waveHit.position.set(sx,-.58,0);
   g.earHalo.material.opacity=REDUCED?0:S.earPulse*.85;
   const sHalo=1+S.earPulse*.45;g.earHalo.scale.set(sHalo,sHalo,1);
   for(let i=0;i<MAX_WAVES;i++){
    const wv=S.waves[i],r=g.rings[i];
    if(!wv){r.visible=false;continue}
    r.visible=true;r.position.set(wv.x*sc,-.62,0);
    const rad=Math.max(.05,wv.r*sc);r.scale.set(rad,1,rad);
    r.material.color.setHex(dark?0x60a5fa:0x2563eb);r.material.opacity=Math.max(.08,(1-wv.r/92)*.78);
   }
   const span=Math.abs(dx-sx);
   if(span>.65){
    g.dirArrow.visible=true;g.lDir.visible=true;
    g.dirArrow.position.set(sx+K.dir*.28,.82,0);
    g.dirArrow.setDirection(new TH.Vector3(K.dir,0,0));
    g.dirArrow.setLength(Math.max(.2,span-.56),.20,.13);
    relabel(g.lDir,A?'+ (من المصدر للمستمع)':'+ (source → listener)',dark?'#fbbf24':'#b45309',bg);
    g.lDir.position.set((sx+dx)/2,1.12,0);
   }else{g.dirArrow.visible=g.lDir.visible=false}
   relabel(g.lSrc,'fₛ = '+nf(P.fs,0)+' Hz',dark?'#60a5fa':'#1d4ed8',bg);g.lSrc.position.set(sx,.58,0);
   relabel(g.lDet,'f_d ≈ '+nf(K.fd,0)+' Hz',K.fd>=P.fs-.05?(dark?'#4ade80':'#15803d'):(dark?'#ff8a80':'#c0392b'),bg);
   g.lDet.position.set(dx,.64,.34);
  },
  tap(id,S,P,info){
   if(!board&&hostEl)board=create3DCard(screenId,hostEl,getCardSpec);
   if(!board)return;
   if(!id){board.close();return}
   board.open(id,info.x,info.y);
  },
  observer:()=>({pos:[0,2.2,6.0],look:[0,-.1,0]}),
  zoom:(S)=>({pos:[S.xd*.084,1.2,3.6],look:[S.xd*.084,-.1,0]}),
  ride:(S)=>({pos:[S.xd*.084,.25,.42],look:[S.xs*.084,.05,0]})
 }:null;

 const beats=[
  {label:{en:'Book Example 1: 523 Hz guitar at 24.6 m/s',ar:'المثال 1: جيتار '+LRI('523 Hz')+' بسرعة '+LRI('24.6 m/s')},cam:'observer',reset:true,set:{src:0,fs:523,vs:24.6,vd:0,v:343},play:true,
   caption:{en:'A 523 Hz guitar moves toward you at vs = +24.6 m/s in 20 °C air (v = 343 m/s). Wavefronts bunch up ahead and fd = 523 × 343 ÷ (343 − 24.6) ≈ 563 Hz (563.4 Hz). Turn Sound on to hear the pitch drop to ~488 Hz right as it passes!',ar:'جيتار تردده '+LRI('523 Hz')+' يقترب بسرعة '+LRI('vₛ = +24.6 m/s')+' في هواء '+LRI('20 °C (343 m/s)')+'. تعطي المعادلة '+LRI('f_d ≈ 563 Hz (563.4 Hz)')+'. شغّل الصوت لتسمع انخفاض الطبقة إلى '+LRI('488 Hz')+' بعد مروره بك!'}},
  {label:{en:'Ambulance pass-by (fast approach → recede)',ar:'مرور سيارة الإسعاف (اقتراب ثم ابتعاد)'},cam:'observer',reset:true,set:{src:1,fs:680,vs:35.0,vd:0,v:343},play:true,
   caption:{en:'An ambulance siren (680 Hz) approaches at 35.0 m/s: you hear 757 Hz coming toward you, then as soon as it passes, the source→listener (+) axis flips (vs = −35.0 m/s) and the pitch drops to 617 Hz.',ar:'صفارة إسعاف ('+LRI('680 Hz')+') تقترب بسرعة '+LRI('35.0 m/s')+': تسمع '+LRI('757 Hz')+' أثناء اقترابها، وفور تجاوزها لك ينعكس الاتجاه الموجب ('+LRI('vₛ = −35.0 m/s')+') فينخفض التردد إلى '+LRI('617 Hz')+'.'}},
  {label:{en:'Source moving away (vs = −24.6 m/s)',ar:'مصدر مبتعد ('+LRI('vₛ = −24.6 m/s')+')'},cam:'observer',reset:true,set:{src:0,fs:523,vs:-24.6,vd:0,v:343},play:true,
   caption:{en:'When the 523 Hz guitar moves away from the listener, vs = −24.6 m/s in the source→listener direction. Wavefronts spread out and fd = 523 × 343 ÷ (343 − (−24.6)) ≈ 488 Hz.',ar:'عندما يبتعد الجيتار ('+LRI('523 Hz')+') عن المستمع تكون '+LRI('vₛ = −24.6 m/s')+'. تتباعد جبهات الموجات وينخفض التردد إلى '+LRI('f_d ≈ 488 Hz')+'.'}},
  {label:{en:'Moving listener too (vd ≠ 0)',ar:'تحرك المستمع أيضًا ('+LRI('v_d ≠ 0')+')'},cam:'observer',reset:true,set:{src:1,fs:600,vs:20.0,vd:-15.0,v:343},play:true,
   caption:{en:'Walk toward the approaching ambulance at 15 m/s: because you move opposite the source→listener (+) arrow, vd = −15.0 m/s, raising (v − vd) to 358 m/s and boosting fd to 665 Hz!',ar:'تحرّك نحو سيارة الإسعاف المقتربة بسرعة '+LRI('15 m/s')+': حركتك عكس السهم الموجب تجعل '+LRI('v_d = −15.0 m/s')+'، فيرتفع البسط '+LRI('(v − v_d)')+' إلى '+LRI('358 m/s')+' ويرتفع التردد إلى '+LRI('665 Hz')+'!'}}
 ];

 const mod={init:DOP_CORE.init,onParam:DOP_CORE.onParam,act:DOP_CORE.act,step:DOP_CORE.step,draw2d,three,
  readout(S,P,L){if(kitRef){syncUI(S,P);if(three&&board)board.refresh()}return readout(S,P,L)}};   // the kit asks about 12 times a second
 return {
  mount(){
   hostEl=$(hostId);if(!hostEl)return null;
   kitRef=SimKit.mount(hostEl,{
    id:screenId,no3d:!is3dMode,lang:sndLang,cam:'observer',
    title:SCREEN_TITLES[screenId],ui:{en:{ride:'At listener'},ar:{ride:'موقع المستمع'}},
    alt:{en:'A moving 523 Hz guitar or ambulance emits circular sound wavefronts as it passes a listener.',ar:'جيتار بتردد 523 Hz أو سيارة إسعاف متحركة تبعث جبهات موجية دائرية عند مرورها بالمستمع.'},
    params:[
     {id:'src',hero:true,label:{en:'Sound source',ar:'مصدر الصوت'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v===0?(L==='ar'?'جيتار 523 Hz (المثال 1)':'523 Hz Guitar (Example 1)'):(L==='ar'?'سيارة إسعاف':'Ambulance')},
     {id:'fs',label:{en:'Source frequency fₛ',ar:'تردد المصدر '+LRI('fₛ')},min:200,max:1000,step:1,value:523,fmt:v=>v+' Hz'},
     {id:'vs',label:{en:'Source velocity vₛ',ar:'سرعة المصدر '+LRI('vₛ')},min:-60,max:60,step:.2,value:24.6,fmt:v=>sgn(+v,1)+' m/s'},
     {id:'vd',label:{en:'Listener velocity v_d',ar:'سرعة المستمع '+LRI('v_d')},min:-30,max:30,step:.5,value:0,fmt:v=>sgn(+v,1)+' m/s'},
     {id:'v',label:{en:'Air sound speed v',ar:'سرعة الصوت '+LRI('v')},min:331,max:360,step:1,value:343,fmt:v=>v+' m/s'}
    ],
    beats:is3dMode?beats:[],module:mod
   });
   if(!is3dMode)board=createTapBoard(screenId,hostEl,getCardSpec);
   wireLangSync(hostEl);syncUI(kitRef.state,kitRef.P);
   KITS[screenId]=kitRef;window[is3dMode?'__snDoppler3d':'__snDoppler']=kitRef;
   return kitRef;
  }
 };
}

/* =========================================================
   3. AIR COLUMNS (3D: #pipes3d, 2D: #pipes)
   Closed: λ/4, 3λ/4, 5λ/4 (odd n). Open: λ/2, λ, 3λ/2 (all n).
   Book feature: 0.39 m open pipe → λ = 0.78 m (440 Hz).
   ========================================================= */
function pCalc(P){
 const n=Math.round(P.n),L=P.L,v=P.v;
 const lamOpen=(2*L)/n,fOpen=v/lamOpen;
 const closedOK=(n%2===1),lamClosed=closedOK?(4*L)/n:null,fClosed=closedOK?v/lamClosed:null;
 const fracOpen=n===1?'λ/2':n===2?'λ':n===4?'2λ':(n+'λ/2');
 const fracClosed=closedOK?(n===1?'λ/4':(n+'λ/4')):'—';
 return {n,L,v,lamOpen,fOpen,closedOK,lamClosed,fClosed,fracOpen,fracClosed,is039:Math.abs(L-.39)<.005&&n===1};
}
const PIP_CORE={
 init(){return {t:0,ring:0,sndHint:0,sndRef:null}},
 onParam(){},
 act(name,S,P){
  if(name==='play'){
   const K=pCalc(P);S.ring=1.5;
   if(P.sel===0){if(!playTone(S.sndRef,K.fOpen,1.5,.045))S.sndHint=2.4}
   else if(K.closedOK){if(!playTone(S.sndRef,K.fClosed,1.5,.045))S.sndHint=2.4}
   else{if(!playTone(S.sndRef,180,.10,.014))S.sndHint=2.4}
  }
 },
 step(dt,P,S,snd){
  if(snd)S.sndRef=snd;S.t+=dt;
  if(S.ring>0)S.ring=Math.max(0,S.ring-dt);
  if(S.sndHint>0)S.sndHint=Math.max(0,S.sndHint-dt);
 }
};

function makePipesModule(is3dMode){
 const screenId=is3dMode?'pipes3d':'pipes';
 const hostId='#p-'+screenId;
 let hostEl=null,kitRef=null,board=null,G3=null;

 function readout(S,P,L){
  const K=pCalc(P),A=ar(L);
  return [
   roRow('Open pipe','L = '+K.fracOpen,'الأنبوب المفتوح',`λ = ${nf(K.lamOpen,2)} m · f = ${nf(K.fOpen,0)} Hz`,L),
   roRow('Closed pipe',K.closedOK?'L = '+K.fracClosed:'odd n','الأنبوب المغلق',K.closedOK?`λ = ${nf(K.lamClosed,2)} m · f = ${nf(K.fClosed,0)} Hz`:(A?'لا رنين (فردية فقط)':'No resonance (odd n only)'),L),
   roRow('Pipe length & harmonic','L, n','الطول والتوافقي',`L = ${nf(K.L,2)} m · n = ${K.n}`,L)
  ];
 }

 function syncUI(S,P){
  if(!hostEl)return;
  const L=sndLang,K=pCalc(P);
  const note=K.closedOK
   ?tr(L,`Open pipe fits ${K.fracOpen} (λ = ${nf(K.lamOpen,3)} m, ${nf(K.fOpen,0)} Hz); closed pipe fits ${K.fracClosed} (λ = ${nf(K.lamClosed,3)} m, ${nf(K.fClosed,0)} Hz).`,
         `يتسع الأنبوب المفتوح لـ ${K.fracOpen} (λ = ${nf(K.lamOpen,3)} m، ${nf(K.fOpen,0)} Hz) ويتسع المغلق لـ ${K.fracClosed} (λ = ${nf(K.lamClosed,3)} m، ${nf(K.fClosed,0)} Hz).`)
   :tr(L,`At even n = ${K.n}, the open pipe resonates (${K.fracOpen}, ${nf(K.fOpen,0)} Hz), while the closed pipe cannot resonate (odd harmonics 1, 3, 5 only).`,
         `عند التوافقي الزوجي n = ${K.n} يرنّ المفتوح (${K.fracOpen}، ${nf(K.fOpen,0)} Hz)، بينما لا يرنّ المغلق (التوافقيات الفردية 1, 3, 5 فقط).`);
  const key=keyHTML([
   ['L','pipe length (m)','طول الأنبوب (m)'],
   ['n','harmonic number (1–5)','رقم التوافقي (1–5)'],
   ['λ','wavelength (m)','الطول الموجي (m)'],
   ['N','displacement node (zero motion at closed end)','عقدة إزاحة (سكون عند الطرف المغلق)'],
   ['A','displacement antinode (max motion at open end)','بطن إزاحة (أقصى اهتزاز عند الطرف المفتوح)']
  ],L);
  ensureBelow(hostEl,note,key,L);
  ensureCalmPanel(hostEl,screenId,L,{
   tip:is3dMode
    ?{en:'Tap either pipe, the length label or N/A markers in the 3D view to change n or L.',ar:'انقر على أي أنبوب أو الطول أو علامات N/A في العرض ثلاثي الأبعاد لتغيير n أو L.'}
    :{en:'Tap either pipe, the length L or N/A markers to change harmonic n or pipe length L.',ar:'انقر على أي أنبوب أو الطول L أو علامات N/A لتغيير التوافقي n أو الطول L.'},
   buildRow:(row)=>{
    row.innerHTML='<button type="button" class="btn primary" data-act="play"></button>';
    row.querySelector('[data-act="play"]').addEventListener('click',()=>PIP_CORE.act('play',kitRef.state,kitRef.P));
   },
   syncRow:(row,lang)=>{
    row.querySelector('[data-act="play"]').textContent=tr(lang,'Play harmonic','شغّل التوافقي');
   },
   work:(lang)=>({
    lines:[
     `Open (n = ${K.n}): λ = 2L ÷ n = 2(${nf(K.L,2)}) ÷ ${K.n} = ${nf(K.lamOpen,3)} m → f = v ÷ λ = ${nf(K.fOpen,0)} Hz`,
     K.closedOK
      ?`Closed (n = ${K.n}): λ = 4L ÷ n = 4(${nf(K.L,2)}) ÷ ${K.n} = ${nf(K.lamClosed,3)} m → f = v ÷ λ = ${nf(K.fClosed,0)} Hz`
      :`Closed pipe: odd harmonics only (λ/4, 3λ/4, 5λ/4 — no resonance at even n = ${K.n})`
    ],
    note:tr(lang,'For a 0.39 m open pipe at n = 1: λ = 2 × 0.39 = 0.78 m (440 Hz).','للأنبوب المفتوح بطول 0.39 m عند n = 1: λ = 2 × 0.39 = 0.78 m (440 Hz).')
   })
  });
 }

 function getCardSpec(partId,L){
  const P=kitRef.P,S=kitRef.state,K=pCalc(P);
  if(partId==='open'){
   return {
    title:tr(L,'Open pipe (open at both ends)','أنبوب مفتوح الطرفين'),
    means:tr(L,'Has a displacement antinode (A) at both open ends, so ALL harmonics resonate (L = λ/2, λ, 3λ/2…).','له بطن إزاحة (A) عند كلا الطرفين المفتوحين، لذا ترنّ جميع التوافقيات (L = λ/2, λ, 3λ/2…).'),
    num:`L = ${K.fracOpen} → λ = ${nf(K.lamOpen,3)} m · f = ${nf(K.fOpen,0)} Hz`,
    steppers:[{
     id:'n',label:tr(L,'Harmonic n','التوافقي n'),val:'n = '+K.n,atMin:K.n<=1,atMax:K.n>=5,
     act:dir=>setKitParam(hostEl,screenId,kitRef,'n',Math.max(1,Math.min(5,K.n+dir)))
    }],
    choices:[{label:tr(L,'Play open pipe','شغّل الأنبوب المفتوح'),active:P.sel===0,act:()=>{setKitParam(hostEl,screenId,kitRef,'sel',0);PIP_CORE.act('play',S,P)}}]
   };
  }
  if(partId==='closed'){
   return {
    title:tr(L,'Closed pipe (closed at one end)','أنبوب مغلق من طرف واحد'),
    means:tr(L,'Sealed bottom is a node (N) and open mouth is an antinode (A), so ONLY odd harmonics resonate (n = 1, 3, 5).','الطرف المغلق عقدة (N) والمفتوح بطن (A)، لذا ترنّ التوافقيات الفردية فقط (n = 1, 3, 5).'),
    num:K.closedOK?`L = ${K.fracClosed} → λ = ${nf(K.lamClosed,3)} m · f = ${nf(K.fClosed,0)} Hz`:tr(L,'Even n = '+K.n+': no resonance!','n = '+K.n+' زوجي: لا يحدث رنين!'),
    steppers:[{
     id:'n',label:tr(L,'Harmonic n','التوافقي n'),val:'n = '+K.n,atMin:K.n<=1,atMax:K.n>=5,
     act:dir=>setKitParam(hostEl,screenId,kitRef,'n',Math.max(1,Math.min(5,K.n+dir)))
    }],
    choices:[{label:tr(L,'Play closed pipe','شغّل الأنبوب المغلق'),active:P.sel===1,act:()=>{setKitParam(hostEl,screenId,kitRef,'sel',1);PIP_CORE.act('play',S,P)}}]
   };
  }
  if(partId==='length'){
   return {
    title:tr(L,'Pipe length L','طول الأنبوب L'),
    means:tr(L,'A longer pipe holds a longer standing wavelength λ, giving a lower resonant frequency f = v ÷ λ.','الأنبوب الأطول يتسع لطول موجي λ أكبر فيعطي تردد رنين أخفض f = v ÷ λ.'),
    steppers:[{
     id:'L',label:tr(L,'Length L','الطول L'),val:nf(P.L,2)+' m',atMin:P.L<=.205,atMax:P.L>=.995,
     act:dir=>setKitParam(hostEl,screenId,kitRef,'L',+(Math.max(.20,Math.min(1.00,P.L+dir*.05))).toFixed(2))
    }]
   };
  }
  if(partId==='nodes'){
   return {
    title:tr(L,'Nodes (N) & antinodes (A)','العقد (N) والبطون (A)'),
    means:tr(L,'At a node (N), air particles do not oscillate (required at a closed cap). At an antinode (A), air oscillates most strongly (open end).','عند العقدة (N) لا تهتز جزيئات الهواء (عند الطرف المغلق)، وعند البطن (A) تهتز بأقصى سعة (عند الطرف المفتوح).'),
    num:tr(L,`Open: ${K.n} N, ${K.n+1} A · Closed: ${K.closedOK?((K.n+1)/2)+' N, '+((K.n+1)/2)+' A':'no resonance'}`,
             `المفتوح: ${K.n} عقدة، ${K.n+1} بطن · المغلق: ${K.closedOK?((K.n+1)/2)+' عقدة، '+((K.n+1)/2)+' بطن':'لا رنين'}`)
   };
  }
  if(partId==='air'){
   return {
    title:tr(L,'Air (sound speed v)','الهواء (سرعة الصوت v)'),
    means:tr(L,'Faster sound speed v raises every resonant frequency f = v ÷ λ without changing the wavelength λ inside the pipe.','زيادة سرعة الصوت v ترفع تردد الرنين f = v ÷ λ دون تغيير الطول الموجي λ داخل الأنبوب.'),
    steppers:[{
     id:'v',label:tr(L,'Sound speed v','سرعة الصوت v'),val:nf(P.v,0)+' m/s',atMin:P.v<=331,atMax:P.v>=360,
     act:dir=>setKitParam(hostEl,screenId,kitRef,'v',Math.max(331,Math.min(360,Math.round(P.v+dir*4))))
    }]
   };
  }
  return null;
 }

 function draw2d(x,V,C,S,P){
  const w=V.w,h=V.h,isPhone=w<560,K=pCalc(P),A=ar(sndLang);
  const bgTag=C.dark?'rgba(15,23,42,.82)':'rgba(255,255,255,.88)';
  const yTop=isPhone?42:52,maxH=h-yTop-(isPhone?42:50);
  const pH=maxH*(0.72+0.28*((K.L-.20)/.80));
  const cX=w*.26,oX=w*.74,pw=isPhone?Math.min(82,w*.22):Math.min(132,w*.14);
  const ph=Math.cos(TAU*2.1*S.t)*(REDUCED?.75:1);
  x.save();
  x.fillStyle=C.stage;x.fillRect(0,0,w,h);

  function drawPipe2D(cx,closedBot,ok,col,title,sel){
   const y0=yTop,y1=yTop+pH;
   drawTag2D(x,title,cx,y0-20,sel?(C.accent||'#0A6A88'):col,bgTag);
   x.fillStyle=alpha2(col,C.dark?.16:.10);x.fillRect(cx-pw/2,y0,pw,pH);
   x.strokeStyle=sel?(C.accent||'#0A6A88'):(C.dark?'#94a3b8':'#334155');x.lineWidth=sel?3.6:2.8;
   x.beginPath();x.moveTo(cx-pw/2,y0);x.lineTo(cx-pw/2,y1);x.moveTo(cx+pw/2,y0);x.lineTo(cx+pw/2,y1);
   if(closedBot){x.moveTo(cx-pw/2-3,y1);x.lineTo(cx+pw/2+3,y1)}
   x.stroke();
   if(!ok){
    x.strokeStyle=alpha2(C.hot||'#D9534F',.65);x.lineWidth=2.4;x.setLineDash([6,4]);
    x.beginPath();
    for(let i=0;i<=48;i++){const u=i/48,yy=y1-u*pH,amp=Math.sin(K.n*Math.PI*.5*u)*(pw*.38);i===0?x.moveTo(cx+amp,yy):x.lineTo(cx+amp,yy)}
    x.stroke();x.setLineDash([]);
    drawTag2D(x,A?'لا رنين (n زوجي)':'No resonance',cx,y0+pH/2,C.hot||'#D9534F',bgTag);
    return;
   }
   const ampFn=u=>closedBot?Math.sin(K.n*Math.PI*.5*u):Math.cos(K.n*Math.PI*u);
   [-1,1].forEach(sg=>{
    x.strokeStyle=alpha2(col,.45);x.lineWidth=1.8;x.setLineDash([5,4]);
    x.beginPath();
    for(let i=0;i<=60;i++){const u=i/60,yy=y1-u*pH,dx=sg*ampFn(u)*(pw*.40);i===0?x.moveTo(cx+dx,yy):x.lineTo(cx+dx,yy)}
    x.stroke();x.setLineDash([]);
   });
   x.strokeStyle=col;x.lineWidth=3.2;
   x.beginPath();
   for(let i=0;i<=60;i++){const u=i/60,yy=y1-u*pH,dx=ph*ampFn(u)*(pw*.40);i===0?x.moveTo(cx+dx,yy):x.lineTo(cx+dx,yy)}
   x.stroke();
   for(let j=1;j<=9;j++){
    const u=j/10,dy=ph*ampFn(u)*9,yy=y1-u*pH-dy;
    x.strokeStyle=alpha2(col,.5);x.lineWidth=2;
    x.beginPath();x.moveTo(cx-pw*.34,yy);x.lineTo(cx+pw*.34,yy);x.stroke();
   }
   x.direction='ltr';x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='left';
   if(closedBot){
    for(let m=0;m<=K.n;m++){
     const u=m/K.n,yy=y1-u*pH,isN=(m%2===0);
     x.fillStyle=isN?(C.hot||'#D9534F'):(C.ok||'#1E8A55');
     x.beginPath();x.arc(cx,yy,5,0,TAU);x.fill();
     x.fillText(isN?'N':'A',cx+pw/2+7,yy+5);
    }
   }else{
    for(let m=0;m<=2*K.n;m++){
     const u=m/(2*K.n),yy=y1-u*pH,isN=(m%2===1);
     x.fillStyle=isN?(C.hot||'#D9534F'):(C.ok||'#1E8A55');
     x.beginPath();x.arc(cx,yy,5,0,TAU);x.fill();
     x.fillText(isN?'N':'A',cx+pw/2+7,yy+5);
    }
   }
  }
  drawPipe2D(cX,true,K.closedOK,C.brass||'#B8913A',A?'مغلق ('+LRI(K.fracClosed)+')':'Closed ('+K.fracClosed+')',P.sel===1);
  drawPipe2D(oX,false,true,C.a||'#2F6FD0',A?'مفتوح ('+LRI(K.fracOpen)+')':'Open ('+K.fracOpen+')',P.sel===0);
  const mx=w*.50;
  x.strokeStyle=C.muted;x.lineWidth=2;
  x.beginPath();x.moveTo(mx-8,yTop);x.lineTo(mx+8,yTop);x.moveTo(mx,yTop);x.lineTo(mx,yTop+pH);x.moveTo(mx-8,yTop+pH);x.lineTo(mx+8,yTop+pH);x.stroke();
  drawTag2D(x,'L = '+nf(K.L,2)+' m',mx,yTop+pH+20,C.ink,bgTag);
  if(S.sndHint>0)drawHintPill(x,V,C,A,A?'الصوت متوقف — اضغط «الصوت: متوقف» بالأسفل للسماع':'Sound is off — press "Sound: off" below to hear');
  x.restore();

  if(!is3dMode){
   SND_GEOM.pipes={groupW:Math.round((oX+pw/2+24)-(cX-pw/2)),groupH:Math.round(pH+44),boardW:Math.round(w),boardH:Math.round(h),mainLabel:'Closed & open pipes'};
   if(hostEl&&board){
    const ov=ensureOverlay(hostEl);
    if(ov){
     board.syncPicks(ov.svg,[
      {id:'air',shape:'rect',label:tr(sndLang,'Air (sound speed v)','الهواء (سرعة الصوت v)'),attrs:{x:mx-26,y:yTop+pH*.68,width:52,height:48,rx:8},center:{x:mx,y:yTop+pH*.74}},
      {id:'closed',shape:'rect',label:tr(sndLang,'Closed pipe','الأنبوب المغلق'),attrs:{x:cX-pw/2-6,y:yTop,width:pw+12,height:pH,rx:8},center:{x:cX,y:yTop+pH/2}},
      {id:'open',shape:'rect',label:tr(sndLang,'Open pipe','الأنبوب المفتوح'),attrs:{x:oX-pw/2-6,y:yTop,width:pw+12,height:pH,rx:8},center:{x:oX,y:yTop+pH/2}},
      {id:'length',shape:'rect',label:tr(sndLang,'Pipe length L','طول الأنبوب L'),attrs:{x:mx-26,y:yTop,width:52,height:Math.max(44,pH*.64),rx:8},center:{x:mx,y:yTop+pH*.34}},
      {id:'nodes',shape:'rect',label:tr(sndLang,'Nodes (N) and antinodes (A)','العقد (N) والبطون (A)'),attrs:{x:oX+pw/2,y:yTop,width:44,height:pH,rx:8},center:{x:oX+pw/2+18,y:yTop+pH/2}}
     ]);
     syncKnob(ov.svg,'pip-L',{
      x:mx,y:yTop+pH,axis:'y',color:C.a||'#2F6FD0',board,tapPart:'length',
      min:.20,max:1.00,val:+K.L.toFixed(2),
      label:tr(sndLang,'Drag up or down to change pipe length L','اسحب للأعلى أو للأسفل لتغيير طول الأنبوب L'),
      valText:nf(K.L,2)+' m',
      onDrag:pt=>{
       const frac=Math.max(0,Math.min(1,(pt.y-(yTop+maxH*.72))/(maxH*.28)));
       setKitParam(hostEl,screenId,kitRef,'L',+(.20+frac*.80).toFixed(2));
      },
      onStep:d=>setKitParam(hostEl,screenId,kitRef,'L',+(Math.max(.20,Math.min(1.00,P.L+d*.05))).toFixed(2))
     });
    }
   }
  }
 }

 const three=is3dMode?{
  fov:()=>44,
  build(TH,sc){
   lights(TH,sc);const hitM=mkHitMat(TH),g={};
   g.floor=new TH.Mesh(new TH.BoxGeometry(7.2,.16,4.2),new TH.MeshStandardMaterial({color:0xe2e8f0,roughness:.86}));
   g.floor.position.set(0,-1.95,0);g.floor.userData.part='air';sc.add(g.floor);
   const glassC=new TH.MeshStandardMaterial({color:0xd97706,transparent:true,opacity:.24,roughness:.2,side:TH.DoubleSide});
   const glassO=new TH.MeshStandardMaterial({color:0x2563eb,transparent:true,opacity:.24,roughness:.2,side:TH.DoubleSide});
   g.cCyl=new TH.Mesh(new TH.CylinderGeometry(.42,.42,1,24,1,true),glassC);g.cCyl.userData.part='closed';sc.add(g.cCyl);
   g.cCap=new TH.Mesh(new TH.CylinderGeometry(.44,.44,.09,24),new TH.MeshStandardMaterial({color:0x475569,metalness:.6,roughness:.35}));g.cCap.userData.part='closed';sc.add(g.cCap);
   g.oCyl=new TH.Mesh(new TH.CylinderGeometry(.42,.42,1,24,1,true),glassO);g.oCyl.userData.part='open';sc.add(g.oCyl);
   g.lenHit=new TH.Mesh(new TH.BoxGeometry(.75,2.4,.6),hitM);g.lenHit.position.set(0,0,0);g.lenHit.userData.part='length';sc.add(g.lenHit);
   g.nodeHit=new TH.Mesh(new TH.BoxGeometry(.65,2.4,.6),hitM);g.nodeHit.position.set(1.88,0,0);g.nodeHit.userData.part='nodes';sc.add(g.nodeHit);
   g.cEnvA=dashLine(TH,0xd97706,61);g.cEnvB=dashLine(TH,0xd97706,61);g.cLive=dashLine(TH,0xf59e0b,61);
   g.oEnvA=dashLine(TH,0x2563eb,61);g.oEnvB=dashLine(TH,0x2563eb,61);g.oLive=dashLine(TH,0x38bdf8,61);
   sc.add(g.cEnvA,g.cEnvB,g.cLive,g.oEnvA,g.oEnvB,g.oLive);
   g.cDiscs=[];g.oDiscs=[];
   const dMatC=new TH.MeshBasicMaterial({color:0xf59e0b,transparent:true,opacity:.32,side:TH.DoubleSide});
   const dMatO=new TH.MeshBasicMaterial({color:0x38bdf8,transparent:true,opacity:.32,side:TH.DoubleSide});
   for(let i=0;i<9;i++){
    const dc=new TH.Mesh(new TH.CircleGeometry(.35,18),dMatC);dc.rotation.x=Math.PI/2;dc.userData.part='closed';sc.add(dc);g.cDiscs.push(dc);
    const do_=new TH.Mesh(new TH.CircleGeometry(.35,18),dMatO);do_.rotation.x=Math.PI/2;do_.userData.part='open';sc.add(do_);g.oDiscs.push(do_);
   }
   g.cMarks=[];g.oMarks=[];
   for(let i=0;i<11;i++){
    const mc=label3(TH,'N','#dc2626',.22);mc.visible=false;sc.add(mc);g.cMarks.push(mc);
    const mo=label3(TH,'A','#15803d',.22);mo.visible=false;sc.add(mo);g.oMarks.push(mo);
   }
   g.lClosed=label3(TH,'Closed','#b45309',.27);sc.add(g.lClosed);
   g.lOpen=label3(TH,'Open','#1d4ed8',.27);sc.add(g.lOpen);
   g.lLen=label3(TH,'L = 0.39 m','#334155',.25);sc.add(g.lLen);
   g.lNoRes=label3(TH,'No resonance','#dc2626',.25);sc.add(g.lNoRes);
   G3=g;
  },
  update(TH,S,P,C){
   const g=G3;if(!g)return;
   if(kitRef)kitRef.G3=g;
   const dark=C.dark,bg=dark?'rgba(15,24,34,.86)':'rgba(255,255,255,.90)',K=pCalc(P),A=ar(sndLang);
   g.floor.material.color.set(dark?'#18232c':'#e2e8f0');
   const H=1.85+1.35*(K.L/1.0),yBot=-1.35,yTop=yBot+H,ph=Math.cos(TAU*2.1*S.t)*(REDUCED?.75:1);
   const cX=-1.28,oX=1.18;
   g.cCyl.scale.set(1,H,1);g.cCyl.position.set(cX,yBot+H/2,0);
   g.cCap.position.set(cX,yBot-.04,0);
   g.oCyl.scale.set(1,H,1);g.oCyl.position.set(oX,yBot+H/2,0);
   g.lenHit.position.set(-.05,yBot+H/2,0);
   g.nodeHit.position.set(oX+.68,yBot+H/2,0);
   g.cCyl.material.opacity=P.sel===1?.36:.20;g.oCyl.material.opacity=P.sel===0?.36:.20;
   const pOA=[],pOB=[],pOL=[];
   for(let i=0;i<=60;i++){const u=i/60,yy=yBot+u*H,amp=Math.cos(K.n*Math.PI*u)*.34;pOA.push([oX+amp,yy,.05]);pOB.push([oX-amp,yy,.05]);pOL.push([oX+ph*amp,yy,.08])}
   setLine(g.oEnvA,pOA);setLine(g.oEnvB,pOB);setLine(g.oLive,pOL);
   g.oDiscs.forEach((d,idx)=>{const u=(idx+1)/10,amp=Math.cos(K.n*Math.PI*u);d.position.set(oX,yBot+u*H+ph*amp*.11,0)});
   for(let i=0;i<11;i++){
    if(i<=2*K.n){const u=i/(2*K.n),isN=(i%2===1),m=g.oMarks[i];m.visible=true;relabel(m,isN?'N':'A',isN?(dark?'#ff8a80':'#c0392b'):(dark?'#4ade80':'#15803d'),bg);m.position.set(oX+.62,yBot+u*H,.08)}
    else g.oMarks[i].visible=false;
   }
   if(K.closedOK){
    g.cEnvA.visible=g.cEnvB.visible=g.cLive.visible=true;g.lNoRes.visible=false;
    const pCA=[],pCB=[],pCL=[];
    for(let i=0;i<=60;i++){const u=i/60,yy=yBot+u*H,amp=Math.sin(K.n*Math.PI*.5*u)*.34;pCA.push([cX+amp,yy,.05]);pCB.push([cX-amp,yy,.05]);pCL.push([cX+ph*amp,yy,.08])}
    setLine(g.cEnvA,pCA);setLine(g.cEnvB,pCB);setLine(g.cLive,pCL);
    g.cDiscs.forEach((d,idx)=>{d.visible=true;const u=(idx+1)/10,amp=Math.sin(K.n*Math.PI*.5*u);d.position.set(cX,yBot+u*H+ph*amp*.11,0)});
    for(let i=0;i<11;i++){
     if(i<=K.n){const u=i/K.n,isN=(i%2===0),m=g.cMarks[i];m.visible=true;relabel(m,isN?'N':'A',isN?(dark?'#ff8a80':'#c0392b'):(dark?'#4ade80':'#15803d'),bg);m.position.set(cX+.62,yBot+u*H,.08)}
     else g.cMarks[i].visible=false;
    }
   }else{
    g.cEnvA.visible=g.cEnvB.visible=false;g.cLive.visible=true;
    const pCL=[];for(let i=0;i<=60;i++){const u=i/60,yy=yBot+u*H,amp=Math.sin(K.n*Math.PI*.5*u)*.22;pCL.push([cX+amp,yy,.06])}
    setLine(g.cLive,pCL);g.cDiscs.forEach(d=>{d.visible=false});g.cMarks.forEach(m=>{m.visible=false});
    g.lNoRes.visible=true;relabel(g.lNoRes,A?'لا رنين (n زوجي)':'No resonance',dark?'#ff8a80':'#c0392b',bg);g.lNoRes.position.set(cX,yBot+H*.52,.45);
   }
   relabel(g.lClosed,A?'مغلق ('+LRI(K.fracClosed)+')':'Closed ('+K.fracClosed+')',dark?'#fbbf24':'#b45309',bg);g.lClosed.position.set(cX,yTop+.32,0);
   relabel(g.lOpen,A?'مفتوح ('+LRI(K.fracOpen)+')':'Open ('+K.fracOpen+')',dark?'#60a5fa':'#1d4ed8',bg);g.lOpen.position.set(oX,yTop+.32,0);
   relabel(g.lLen,'L = '+nf(K.L,2)+' m',dark?'#cbd5e1':'#334155',bg);g.lLen.position.set(-.05,yBot-.34,.1);
  },
  tap(id,S,P,info){
   if(!board&&hostEl)board=create3DCard(screenId,hostEl,getCardSpec);
   if(!board)return;
   if(!id){board.close();return}
   board.open(id,info.x,info.y);
  },
  observer:()=>({pos:[0,.3,5.8],look:[0,.05,0]}),
  zoom:()=>({pos:[0,.3,3.9],look:[0,.1,0]}),
  ride:()=>({pos:[2.2,.4,4.8],look:[0,.1,0]})
 }:null;

 const beats=[
  {label:{en:'0.39 m open pipe: lowest note λ = 0.78 m',ar:'أنبوب مفتوح '+LRI('0.39 m')+': النغمة الأساسية '+LRI('λ = 0.78 m')},cam:'observer',reset:true,set:{n:1,L:.39,v:343,sel:0},play:true,
   caption:{en:'An open pipe 0.39 m long has a displacement antinode (A) at both open ends and one node (N) in the middle: L = λ/2, so λ = 2 × 0.39 = 0.78 m (f ≈ 440 Hz). Beside it, a 0.39 m closed pipe has L = λ/4 → λ = 1.56 m (220 Hz, one octave lower)!',ar:'أنبوب مفتوح طوله '+LRI('0.39 m')+' له بطن إزاحة (A) عند طرفيه وعقدة (N) في الوسط: '+LRI('L = λ/2')+' أي '+LRI('λ = 0.78 m')+'. أما الأنبوب المغلق المساوي له في الطول فله '+LRI('L = λ/4')+' أي '+LRI('λ = 1.56 m')+'!'}},
  {label:{en:'Even harmonic n = 2: open resonates, closed does not!',ar:'التوافقي الزوجي '+LRI('n = 2')+': يرنّ المفتوح ولا يرنّ المغلق!'},cam:'observer',reset:false,set:{n:2,L:.39,v:343,sel:0},play:true,
   caption:{en:'Switch to n = 2: the open pipe fits one full wavelength (L = λ = 0.39 m, 879 Hz), while the closed pipe CANNOT resonate because an even harmonic puts a node at the open mouth!',ar:'عند '+LRI('n = 2')+' يتسع الأنبوب المفتوح لطول موجي كامل ('+LRI('L = λ = 0.39 m')+')، بينما لا يحدث رنين في الأنبوب المغلق لأن التوافقيات الزوجية لا تحقق بطنًا عند الطرف المفتوح!'}},
  {label:{en:'3rd harmonic (n = 3): 3λ/4 closed vs 3λ/2 open',ar:'التوافقي الثالث ('+LRI('n = 3')+'): '+LRI('3λ/4')+' للمغلق و '+LRI('3λ/2')+' للمفتوح'},cam:'observer',reset:false,set:{n:3,L:.39,v:343,sel:1},play:true,
   caption:{en:'At odd harmonic n = 3, BOTH pipes resonate again! The closed pipe fits L = 3λ/4 (λ = 0.52 m, 660 Hz) and the open pipe fits L = 3λ/2 (λ = 0.26 m, 1319 Hz). Press Play harmonic!',ar:'عند التوافقي الفردي '+LRI('n = 3')+' يرنّ الأنبوبان معًا! يتكون في المغلق '+LRI('L = 3λ/4 (660 Hz)')+' وفي المفتوح '+LRI('L = 3λ/2 (1319 Hz)')+'. اضغط «شغّل التوافقي»!'}},
  {label:{en:'5th harmonic (n = 5): L = 5λ/4 in closed pipe',ar:'التوافقي الخامس ('+LRI('n = 5')+'): '+LRI('L = 5λ/4')+' في المغلق'},cam:'zoom',reset:false,set:{n:5,L:.39,v:343,sel:1},play:true,
   caption:{en:'At n = 5, the closed pipe hits its third resonance L = 5λ/4 (3 nodes and 3 antinodes, λ = 0.312 m, 1099 Hz). Closed pipes give odd harmonics 1, 3, 5 only!',ar:'عند '+LRI('n = 5')+' يحقق الأنبوب المغلق رنينه الثالث '+LRI('L = 5λ/4')+' (ثلاث عقد وثلاث بطون، '+LRI('1099 Hz')+'). الأنابيب المغلقة تعطي التوافقيات الفردية فقط!'}}
 ];

 const mod={init:PIP_CORE.init,onParam:PIP_CORE.onParam,act:PIP_CORE.act,step:PIP_CORE.step,draw2d,three,
  readout(S,P,L){if(kitRef){syncUI(S,P);if(three&&board)board.refresh()}return readout(S,P,L)}};   // the kit asks about 12 times a second
 return {
  mount(){
   hostEl=$(hostId);if(!hostEl)return null;
   kitRef=SimKit.mount(hostEl,{
    id:screenId,no3d:!is3dMode,lang:sndLang,cam:'observer',
    title:SCREEN_TITLES[screenId],ui:{en:{ride:'Side angle'},ar:{ride:'زاوية جانبية'}},
    alt:{en:'A closed pipe and an open pipe side by side with standing wave nodes (N) and antinodes (A).',ar:'أنبوب مغلق بجانب أنبوب مفتوح يوضحان عقد الإزاحة (N) وبطونها (A).'},
    params:[
     {id:'n',hero:true,label:{en:'Harmonic number n',ar:'رقم التوافقي '+LRI('n')},min:1,max:5,step:1,value:1,fmt:(v,L)=>v===1?(L==='ar'?'1 (الأساسي)':'1 (fundamental)'):('n = '+v)},
     {id:'L',label:{en:'Pipe length L',ar:'طول الأنبوب '+LRI('L')},min:.20,max:1.00,step:.01,value:.39,fmt:v=>(+v).toFixed(2)+' m'},
     {id:'v',label:{en:'Sound speed v',ar:'سرعة الصوت '+LRI('v')},min:331,max:360,step:1,value:343,fmt:v=>v+' m/s'},
     {id:'sel',label:{en:'Pipe to play',ar:'الأنبوب المسموع'},min:0,max:1,step:1,value:0,fmt:(v,L)=>v===0?(L==='ar'?'المفتوح':'Open'):(L==='ar'?'المغلق':'Closed')}
    ],
    beats:is3dMode?beats:[],module:mod
   });
   if(!is3dMode)board=createTapBoard(screenId,hostEl,getCardSpec);
   wireLangSync(hostEl);syncUI(kitRef.state,kitRef.P);
   KITS[screenId]=kitRef;window[is3dMode?'__snPipes3d':'__snPipes']=kitRef;
   return kitRef;
  }
 };
}

/* =========================================================
   4. RESONANCE TUBE (3D: #tube3d, 2D: #tube)
   Example 2: 392 Hz fork loud at 21.0 cm & 65.3 cm → λ = 0.886 m, v ≈ 347 m/s
   ========================================================= */
function tCalc(P,S){
 const vTrue=P.air===0?(392*0.886):P.air===1?343:331;
 const lamTrue=vTrue/P.f,eCm=1.15;
 const r1=lamTrue*25-eCm,r2=lamTrue*75-eCm,r3=lamTrue*125-eCm;
 const peaks=[r1,r2,r3].filter(r=>r>2&&r<84);
 let dMin=99,nearIdx=0;
 peaks.forEach((r,i)=>{const d=Math.abs(P.Lcm-r);if(d<dMin){dMin=d;nearIdx=i+1}});
 const loud=1/(1+Math.pow(dMin/1.75,2));
 const mks=S?S.marks:[];
 let gapCm=null,lamMeas=null,vMeas=null;
 if(mks.length===2){gapCm=Math.abs(mks[1]-mks[0]);lamMeas=2*(gapCm/100);vMeas=P.f*lamMeas}
 return {vTrue,lamTrue,r1,r2,r3,peaks,dMin,nearIdx,loud,gapCm,lamMeas,vMeas};
}
const TUB_CORE={
 init(){return {t:0,ring:.8,marks:[],lastDragMs:0,sndHint:0,sndRef:null}},
 onParam(id,v,S,P){
  if(id==='f'||id==='air')S.marks=[];
  if(id==='Lcm'){
   S.ring=Math.max(S.ring,.45);
   const now=typeof performance!=='undefined'?performance.now():Date.now();
   if(S.sndRef&&S.sndRef.on&&now-S.lastDragMs>140){
    S.lastDragMs=now;const K=tCalc(P,S);
    S.sndRef.blip(clampF(P.f),.13,clampV(.003+.045*K.loud));
   }
  }
 },
 act(name,S,P){
  const K=tCalc(P,S);
  if(name==='strike'){S.ring=1.5;if(!playTone(S.sndRef,P.f,1.5,.004+.046*K.loud))S.sndHint=2.4}
  if(name==='mark'){
   const v=+P.Lcm.toFixed(1);
   if(S.marks.some(m=>Math.abs(m-v)<.8))return;
   if(S.marks.length<2){S.marks.push(v);S.marks.sort((a,b)=>a-b)}
   else{S.marks=[S.marks[1],v].sort((a,b)=>a-b)}
  }
  if(name==='markEx2')S.marks=[21.0,65.3];
  if(name==='clear')S.marks=[];
 },
 step(dt,P,S,snd){
  if(snd)S.sndRef=snd;S.t+=dt;
  if(S.ring>0)S.ring=Math.max(0,S.ring-dt);
  if(S.sndHint>0)S.sndHint=Math.max(0,S.sndHint-dt);
 }
};

function makeTubeModule(is3dMode){
 const screenId=is3dMode?'tube3d':'tube';
 const hostId='#p-'+screenId;
 let hostEl=null,kitRef=null,board=null,G3=null;

 function readout(S,P,L){
  const K=tCalc(P,S),A=ar(L),pct=Math.round(K.loud*100);
  return [
   roRow('Air column length','L','طول عمود الهواء',`${nf(P.Lcm,1)} cm · ${pct}%${K.loud>.72?(A?' (عالٍ!)':' (LOUD!)'):''}`,L),
   roRow('Tuning fork','f','تردد الشوكة',`${nf(P.f,0)} Hz`,L),
   roRow('Measured speed','v = fλ','السرعة المقاسة',K.vMeas!=null?`λ = ${nf(K.lamMeas,3)} m · v ≈ ${nf(K.vMeas,0)} m/s`:(S.marks.length===1?`L₁ = ${nf(S.marks[0],1)} cm`:(A?'سجّل نقطتين':'Mark 2 loud points')),L)
  ];
 }

 function syncUI(S,P){
  if(!hostEl)return;
  const L=sndLang,K=tCalc(P,S);
  const note=K.vMeas!=null
   ?tr(L,`Gap ΔL = ${nf(K.gapCm,1)} cm = λ/2, so λ = ${nf(K.lamMeas,3)} m and speed of sound v = fλ ≈ ${nf(K.vMeas,0)} m/s.`,
         `الفجوة ΔL = ${nf(K.gapCm,1)} cm = λ/2، إذن λ = ${nf(K.lamMeas,3)} m وسرعة الصوت v = fλ ≈ ${nf(K.vMeas,0)} m/s.`)
   :tr(L,'Water acts as a closed end (node N). Lower the water to find two loud resonance points separated by half a wavelength (ΔL = λ/2).',
         'يعمل سطح الماء كطرف مغلق (عقدة N). اخفض الماء لإيجاد موضعي رنين عالٍ تفصلهما مسافة نصف طول موجي (ΔL = λ/2).');
  const key=keyHTML([
   ['f','tuning fork frequency (Hz)','تردد الشوكة الرنانة (Hz)'],
   ['L','air column length above water (cm)','طول عمود الهواء فوق الماء (cm)'],
   ['ΔL','gap L₂ − L₁ = λ/2','الفجوة L₂ − L₁ = λ/2'],
   ['v','speed of sound = fλ (m/s)','سرعة الصوت = fλ (m/s)']
  ],L);
  ensureBelow(hostEl,note,key,L);
  ensureCalmPanel(hostEl,screenId,L,{
   tip:is3dMode
    ?{en:'Tap the tuning fork, water column, glass tube or ruler in the 3D view to adjust f, L or air.',ar:'انقر على الشوكة أو الماء أو الأنبوب أو المسطرة في العرض ثلاثي الأبعاد لتعديل f أو L أو الهواء.'}
    :{en:'Drag the water handle or tap the fork, water, tube or ruler to adjust f, L or air.',ar:'اسحب مقبض الماء أو انقر على الشوكة أو الماء أو الأنبوب أو المسطرة لتعديل f أو L أو الهواء.'},
   buildRow:(row)=>{
    row.innerHTML='<button type="button" class="btn primary" data-act="strike"></button><button type="button" class="btn" data-act="mark"></button>';
    row.querySelector('[data-act="strike"]').addEventListener('click',()=>TUB_CORE.act('strike',kitRef.state,kitRef.P));
    row.querySelector('[data-act="mark"]').addEventListener('click',()=>TUB_CORE.act('mark',kitRef.state,kitRef.P));
   },
   syncRow:(row,lang)=>{
    row.querySelector('[data-act="strike"]').textContent=tr(lang,'Strike fork','اطرق الشوكة');
    row.querySelector('[data-act="mark"]').textContent=tr(lang,'Mark loud point','سجّل الرنين');
   },
   moreTop:(top)=>{
    top.innerHTML='<div class="snd-subhead"></div><div class="snd-actions"><button type="button" class="btn" data-act="ex2"></button><button type="button" class="btn" data-act="clr"></button></div>';
    top.querySelector('[data-act="ex2"]').addEventListener('click',()=>{
     setKitParam(hostEl,screenId,kitRef,'f',392);setKitParam(hostEl,screenId,kitRef,'air',0);
     setKitParam(hostEl,screenId,kitRef,'Lcm',65.3);TUB_CORE.act('markEx2',kitRef.state,kitRef.P);
    });
    top.querySelector('[data-act="clr"]').addEventListener('click',()=>TUB_CORE.act('clear',kitRef.state,kitRef.P));
   },
   syncMoreTop:(top,lang)=>{
    top.querySelector('.snd-subhead').textContent=tr(lang,'Example 2 & marks','المثال 2 والعلامات');
    top.querySelector('[data-act="ex2"]').textContent=tr(lang,'Show Example 2 (21.0 & 65.3 cm)','عرض المثال 2 (21.0 و 65.3 cm)');
    top.querySelector('[data-act="clr"]').textContent=tr(lang,'Clear marks','مسح العلامات');
   },
   work:(lang)=>({
    lines:K.vMeas!=null?[
     `ΔL = L₂ − L₁ = ${nf(S.marks[1],1)} − ${nf(S.marks[0],1)} = ${nf(K.gapCm,1)} cm = ${nf(K.gapCm/100,3)} m = λ/2`,
     `λ = 2 × ${nf(K.gapCm/100,3)} = ${nf(K.lamMeas,3)} m`,
     `v = fλ = ${P.f} × ${nf(K.lamMeas,3)} = ${nf(K.vMeas,1)} ≈ ${nf(K.vMeas,0)} m/s`
    ]:[
     'ΔL = L₂ − L₁ = λ ÷ 2   →   λ = 2(L₂ − L₁)   →   v = fλ',
     'Example 2 (392 Hz): L₁ = 21.0 cm, L₂ = 65.3 cm → ΔL = 44.3 cm = 0.443 m',
     'λ = 0.886 m → v = 392 × 0.886 ≈ 347 m/s'
    ],
    note:tr(lang,'Subtracting L₂ − L₁ cancels the slight open-end offset above the rim.','طرح L₂ − L₁ يلغي أثر انزياح البطن قليلًا فوق حافة الأنبوب.')
   })
  });
 }

 function getCardSpec(partId,L){
  const P=kitRef.P,S=kitRef.state,K=tCalc(P,S);
  if(partId==='fork'){
   return {
    title:tr(L,'Tuning fork (frequency f)','الشوكة الرنانة (التردد f)'),
    means:tr(L,'The vibrating prongs send sound waves of fixed frequency f into the tube. Higher f means shorter wavelength λ.','ترسل الشوكة المهتزة موجات صوتية بتردد ثابت f داخل الأنبوب. زيادة f تعني طولًا موجيًا λ أقصر.'),
    steppers:[{
     id:'f',label:tr(L,'Frequency f','التردد f'),val:nf(P.f,0)+' Hz',atMin:P.f<=256,atMax:P.f>=512,
     act:dir=>setKitParam(hostEl,screenId,kitRef,'f',Math.max(256,Math.min(512,Math.round(P.f+dir*16))))
    }],
    choices:[{label:tr(L,'Strike fork','اطرق الشوكة'),act:()=>TUB_CORE.act('strike',S,P)}]
   };
  }
  if(partId==='water'){
   return {
    title:tr(L,'Water level (air column length L)','مستوى الماء (طول عمود الهواء L)'),
    means:tr(L,'Water seals the bottom (node N). Lowering the water increases L until the air column resonates loudly.','يعمل سطح الماء كطرف مغلق (عقدة N). خفض الماء يزيد L حتى يحدث رنين عالٍ في عمود الهواء.'),
    kind:`${tr(L,'Loudness','الشدة')}: ${Math.round(K.loud*100)}%${K.loud>.72?tr(L,' (LOUD!)',' (عالٍ!)'):''}`,
    steppers:[{
     id:'Lcm',label:tr(L,'Length L','الطول L'),val:nf(P.Lcm,1)+' cm',atMin:P.Lcm<=5.1,atMax:P.Lcm>=79.9,
     act:dir=>setKitParam(hostEl,screenId,kitRef,'Lcm',+(Math.max(5.0,Math.min(80.0,P.Lcm+dir*2.0))).toFixed(1))
    }],
    choices:[{label:tr(L,'Mark loud point','سجّل الرنين'),act:()=>TUB_CORE.act('mark',S,P)}]
   };
  }
  if(partId==='tube'){
   return {
    title:tr(L,'Resonance tube (λ/2 spacing)','أنبوب الرنين (فاصل λ/2)'),
    means:tr(L,'Two consecutive loud water levels are separated by ΔL = λ/2, giving λ = 2ΔL and v = fλ.','يفصل بين موضعي رنين متتاليين نصف طول موجي ΔL = λ/2، ومنه λ = 2ΔL و v = fλ.'),
    num:K.vMeas!=null?`L₁ = ${nf(S.marks[0],1)} cm, L₂ = ${nf(S.marks[1],1)} cm\nλ = ${nf(K.lamMeas,3)} m · v ≈ ${nf(K.vMeas,0)} m/s`:`L = ${nf(P.Lcm,1)} cm · ${Math.round(K.loud*100)}%`,
    choices:[{label:tr(L,'Show Example 2','عرض المثال 2'),act:()=>{setKitParam(hostEl,screenId,kitRef,'f',392);setKitParam(hostEl,screenId,kitRef,'air',0);setKitParam(hostEl,screenId,kitRef,'Lcm',65.3);TUB_CORE.act('markEx2',S,P)}}]
   };
  }
  if(partId==='air'){
   return {
    title:tr(L,'Air temperature & sound speed v','حرارة الهواء وسرعة الصوت v'),
    means:tr(L,'Choose the air temperature inside the tube: Example 2 warm air (~347 m/s), 20 °C (343 m/s), or 0 °C (331 m/s).','اختر حالة الهواء داخل الأنبوب: هواء المثال 2 الدافئ (~347 m/s) أو 20 °C (343 m/s) أو 0 °C (331 m/s).'),
    choices:[
     {label:tr(L,'Ex. 2 (~347 m/s)','مثال 2 (~347 m/s)'),active:P.air===0,act:()=>setKitParam(hostEl,screenId,kitRef,'air',0)},
     {label:'20 °C (343 m/s)',active:P.air===1,act:()=>setKitParam(hostEl,screenId,kitRef,'air',1)},
     {label:'0 °C (331 m/s)',active:P.air===2,act:()=>setKitParam(hostEl,screenId,kitRef,'air',2)}
    ]
   };
  }
  return null;
 }

 function draw2d(x,V,C,S,P){
  const w=V.w,h=V.h,isPhone=w<560,K=tCalc(P,S),A=ar(sndLang);
  const bgTag=C.dark?'rgba(15,23,42,.82)':'rgba(255,255,255,.88)';
  const cx=isPhone?w*.44:w*.42,yRim=isPhone?66:88,tH=h-yRim-(isPhone?22:28),tw=isPhone?Math.min(76,w*.21):Math.min(116,w*.12);
  const pxCm=tH/85,yWat=yRim+P.Lcm*pxCm,ph=Math.cos(TAU*3.2*S.t)*(REDUCED?.7:1);
  x.save();
  x.fillStyle=C.stage;x.fillRect(0,0,w,h);
  /* BIG Tuning fork above rim */
  const vib=(S.ring>0?.8+.2*K.loud:.25)*ph*3.4,fW=isPhone?16:22;
  x.strokeStyle=C.dark?'#cbd5e1':'#475569';x.lineWidth=isPhone?4.2:5.2;x.lineCap='round';
  x.beginPath();
  x.moveTo(cx,yRim-(isPhone?56:72));x.lineTo(cx,yRim-(isPhone?40:52));
  x.moveTo(cx-fW,yRim-(isPhone?40:52));x.lineTo(cx+fW,yRim-(isPhone?40:52));
  x.moveTo(cx-fW,yRim-(isPhone?40:52));x.lineTo(cx-fW-vib,yRim-14);
  x.moveTo(cx+fW,yRim-(isPhone?40:52));x.lineTo(cx+fW+vib,yRim-14);
  x.stroke();
  drawTag2D(x,P.f+' Hz',cx+fW+(isPhone?38:48),yRim-(isPhone?32:42),C.ink,bgTag);
  if(K.loud>.25&&!REDUCED){
   for(let i=1;i<=3;i++){
    x.strokeStyle=alpha2(C.ok||'#1E8A55',K.loud*(.78-i*.18));x.lineWidth=2.6;
    x.beginPath();x.arc(cx,yRim-4,22+i*12,-Math.PI*.82,-Math.PI*.18);x.stroke();
   }
  }
  /* Water column */
  x.fillStyle=alpha2('#0284c7',C.dark?.58:.40);
  x.fillRect(cx-tw/2,yWat,tw,(yRim+tH)-yWat);
  x.strokeStyle='#0284c7';x.lineWidth=3;
  x.beginPath();x.moveTo(cx-tw/2,yWat);x.lineTo(cx+tw/2,yWat);x.stroke();
  /* Standing wave inside air column */
  const airH=Math.max(4,yWat-yRim),ampMax=tw*.40*(.12+.88*K.loud);
  const qWave=K.nearIdx===2?1.5:K.nearIdx===3?2.5:.5;
  [-1,1].forEach(sg=>{
   x.strokeStyle=alpha2(C.ok||'#1E8A55',.28+.55*K.loud);x.lineWidth=1.8;x.setLineDash([5,4]);
   x.beginPath();
   for(let i=0;i<=48;i++){const u=i/48,yy=yWat-u*airH,dx=sg*Math.sin(qWave*Math.PI*u)*ampMax;i===0?x.moveTo(cx+dx,yy):x.lineTo(cx+dx,yy)}
   x.stroke();x.setLineDash([]);
  });
  x.strokeStyle=K.loud>.65?(C.ok||'#1E8A55'):(C.a||'#2F6FD0');x.lineWidth=3.2;
  x.beginPath();
  for(let i=0;i<=48;i++){const u=i/48,yy=yWat-u*airH,dx=ph*Math.sin(qWave*Math.PI*u)*ampMax;i===0?x.moveTo(cx+dx,yy):x.lineTo(cx+dx,yy)}
  x.stroke();
  /* Glass tube outline */
  x.strokeStyle=C.dark?'#94a3b8':'#334155';x.lineWidth=3.2;
  x.beginPath();x.moveTo(cx-tw/2,yRim);x.lineTo(cx-tw/2,yRim+tH);x.lineTo(cx+tw/2,yRim+tH);x.lineTo(cx+tw/2,yRim);x.stroke();
  /* Graduated cm ruler */
  const rx=cx-tw/2-(isPhone?18:24);
  x.strokeStyle=C.muted;x.lineWidth=2;x.beginPath();x.moveTo(rx,yRim);x.lineTo(rx,yRim+tH);x.stroke();
  for(let cm=0;cm<=80;cm+=20){
   const yy=yRim+cm*pxCm;
   x.beginPath();x.moveTo(rx-7,yy);x.lineTo(rx+4,yy);x.stroke();
   x.fillStyle=C.ink;x.direction='ltr';x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='right';
   x.fillText(cm+' cm',rx-10,yy+5);
  }
  /* Current L + marked L1/L2 pins */
  const nearMark=S.marks.some(m=>Math.abs(m-P.Lcm)<4.5);
  x.direction='ltr';x.font='700 14px "IBM Plex Mono",monospace';x.textAlign='left';
  if(!nearMark){
   x.fillStyle='#0284c7';x.fillText('L = '+nf(P.Lcm,1)+' cm',cx+tw/2+10,yWat+5);
  }
  S.marks.forEach((m,i)=>{
   const ym=yRim+m*pxCm;
   arrow2D(x,cx+tw/2+26,ym,cx+tw/2+4,ym,C.brass||'#B8913A',2.4);
   x.fillStyle=C.brass||'#B8913A';x.fillText(`L${i===0?'₁':'₂'} = ${nf(m,1)} cm`,cx+tw/2+30,ym+5);
  });
  /* Vertical loudness meter on the right */
  const mx=w-(isPhone?40:72),mw=isPhone?22:32,my=yRim+10,mh=tH-20;
  x.fillStyle=alpha2(C.ink,.09);x.beginPath();x.roundRect?x.roundRect(mx,my,mw,mh,8):x.rect(mx,my,mw,mh);x.fill();
  const fillH=mh*K.loud,bCol=K.loud>.72?(C.ok||'#1E8A55'):K.loud>.3?(C.brass||'#B8913A'):(C.muted||'#64748b');
  x.fillStyle=bCol;x.beginPath();x.roundRect?x.roundRect(mx,my+mh-fillH,mw,fillH,8):x.rect(mx,my+mh-fillH,mw,fillH);x.fill();
  x.strokeStyle=C.line;x.lineWidth=1.6;x.strokeRect(mx,my,mw,mh);
  drawTag2D(x,Math.round(K.loud*100)+'%',mx+mw/2,my-18,bCol,bgTag);
  if(S.sndHint>0)drawHintPill(x,V,C,A,A?'الصوت متوقف — اضغط «الصوت: متوقف» بالأسفل للسماع':'Sound is off — press "Sound: off" below to hear');
  x.restore();

  if(!is3dMode){
   SND_GEOM.tube={groupW:Math.round((mx+mw)-(rx-58)),groupH:Math.round((yRim+tH)-(yRim-64)),boardW:Math.round(w),boardH:Math.round(h),mainLabel:'Fork + resonance tube + meter'};
   if(hostEl&&board){
    const ov=ensureOverlay(hostEl);
    if(ov){
     board.syncPicks(ov.svg,[
      {id:'fork',shape:'rect',label:tr(sndLang,'Tuning fork (frequency f)','الشوكة الرنانة (التردد f)'),attrs:{x:cx-fW-24,y:Math.max(2,yRim-74),width:fW*2+108,height:66,rx:10},center:{x:cx,y:yRim-38}},
      {id:'tube',shape:'rect',label:tr(sndLang,'Resonance air column','عمود الهواء الرنان'),attrs:{x:cx-tw/2-6,y:yRim,width:tw+12,height:Math.max(44,yWat-yRim),rx:8},center:{x:cx,y:(yRim+yWat)/2}},
      {id:'water',shape:'rect',label:tr(sndLang,'Water level (air column length L)','مستوى الماء (طول عمود الهواء L)'),attrs:{x:cx-tw/2-6,y:yWat,width:tw+12,height:Math.max(44,(yRim+tH)-yWat),rx:8},center:{x:cx,y:(yWat+yRim+tH)/2}},
      {id:'air',shape:'rect',label:tr(sndLang,'Air temperature & ruler','حرارة الهواء والمسطرة'),attrs:{x:Math.max(4,rx-60),y:yRim,width:68,height:tH,rx:8},center:{x:rx-20,y:yRim+tH/2}}
     ]);
     syncKnob(ov.svg,'tub-L',{
      x:cx+tw/2+2,y:yWat,axis:'y',color:'#0284c7',board,tapPart:'water',
      min:5,max:80,val:+P.Lcm.toFixed(1),
      label:tr(sndLang,'Drag up or down to raise or lower the water level L','اسحب للأعلى أو للأسفل لرفع أو خفض مستوى الماء L'),
      valText:nf(P.Lcm,1)+' cm',
      onDrag:pt=>setKitParam(hostEl,screenId,kitRef,'Lcm',+(Math.max(5.0,Math.min(80.0,(pt.y-yRim)/pxCm))).toFixed(1)),
      onStep:d=>setKitParam(hostEl,screenId,kitRef,'Lcm',+(Math.max(5.0,Math.min(80.0,P.Lcm+d*2.0))).toFixed(1))
     });
    }
   }
  }
 }

 const three=is3dMode?{
  fov:()=>44,
  build(TH,sc){
   lights(TH,sc);const hitM=mkHitMat(TH),g={};
   g.floor=new TH.Mesh(new TH.BoxGeometry(7.2,.16,4.4),new TH.MeshStandardMaterial({color:0xe2e8f0,roughness:.86}));
   g.floor.position.set(0,-2.02,0);sc.add(g.floor);
   const standM=new TH.MeshStandardMaterial({color:0x334155,metalness:.55,roughness:.38});
   const base=new TH.Mesh(new TH.BoxGeometry(2.8,.12,1.3),standM);base.position.set(-.85,-1.90,0);sc.add(base);
   const rod=new TH.Mesh(new TH.CylinderGeometry(.06,.06,4.15,16),standM);rod.position.set(-2.10,.15,0);sc.add(rod);
   const clamp=new TH.Mesh(new TH.BoxGeometry(2.16,.08,.10),standM);clamp.position.set(-1.05,1.98,0);sc.add(clamp);
   const forkM=new TH.MeshStandardMaterial({color:0x94a3b8,metalness:.82,roughness:.2});
   const stem=new TH.Mesh(new TH.CylinderGeometry(.035,.035,.34,14),forkM);stem.position.set(0,1.95,0);stem.userData.part='fork';sc.add(stem);
   const yoke=new TH.Mesh(new TH.BoxGeometry(.26,.05,.06),forkM);yoke.position.set(0,1.78,0);yoke.userData.part='fork';sc.add(yoke);
   g.tineL=new TH.Mesh(new TH.BoxGeometry(.04,.32,.06),forkM);g.tineL.position.set(-.11,1.61,0);g.tineL.userData.part='fork';sc.add(g.tineL);
   g.tineR=new TH.Mesh(new TH.BoxGeometry(.04,.32,.06),forkM);g.tineR.position.set(.11,1.61,0);g.tineR.userData.part='fork';sc.add(g.tineR);
   g.forkHit=new TH.Mesh(new TH.BoxGeometry(.75,.72,.55),hitM);g.forkHit.position.set(0,1.76,0);g.forkHit.userData.part='fork';sc.add(g.forkHit);
   const tines=[g.tineL,g.tineR];
   ModelKit.mount(TH,'resonance-stand',()=>!!tines[0].parent,parts=>{
    [base,rod,clamp,stem,yoke].forEach(m=>m.visible=false);
    const chromeM=new TH.MeshStandardMaterial({color:0x8b98a8,metalness:.45,roughness:.32});
    const knobM=new TH.MeshStandardMaterial({color:0x1f2937,roughness:.6});
    [['base',standM],['feet',knobM],['rod',chromeM],['boss',standM],['arm',chromeM],['screws',knobM],['fork',forkM]].forEach(([k,m])=>{
     parts[k].material=m;if(k==='fork')parts[k].userData.part='fork';sc.add(parts[k]);
    });
    tines.forEach(t=>{t.geometry=parts.tine.geometry;t.userData.keepShape=true;t.userData.part='fork'});
   });
   const glassM=new TH.MeshStandardMaterial({color:0xbae6fd,transparent:true,opacity:.24,roughness:.15,side:TH.DoubleSide});
   g.tube=new TH.Mesh(new TH.CylinderGeometry(.36,.36,3.23,26,1,true),glassM);g.tube.position.set(0,-.195,0);g.tube.userData.part='tube';sc.add(g.tube);
   g.airHit=new TH.Mesh(new TH.CylinderGeometry(.42,.42,1,16),hitM);g.airHit.userData.part='tube';sc.add(g.airHit);
   g.water=new TH.Mesh(new TH.CylinderGeometry(.345,.345,1,24),new TH.MeshStandardMaterial({color:0x0284c7,transparent:true,opacity:.70,roughness:.2}));
   g.water.userData.part='water';sc.add(g.water);
   g.watHit=new TH.Mesh(new TH.CylinderGeometry(.44,.44,1,16),hitM);g.watHit.userData.part='water';sc.add(g.watHit);
   const rul=new TH.Mesh(new TH.BoxGeometry(.22,3.26,.05),new TH.MeshStandardMaterial({color:0xfef3c7,roughness:.72}));
   rul.position.set(-.66,-.195,0);rul.userData.part='air';sc.add(rul);
   g.rulHit=new TH.Mesh(new TH.BoxGeometry(.65,3.3,.45),hitM);g.rulHit.position.set(-.82,-.195,0);g.rulHit.userData.part='air';sc.add(g.rulHit);
   g.rulLbls=[];
   for(let cm=0;cm<=80;cm+=20){
    const yy=1.42-cm*.038;
    const tk=new TH.Mesh(new TH.BoxGeometry(.14,.018,.05),standM);tk.position.set(-.60,yy,.01);sc.add(tk);
    const lb=label3(TH,cm+' cm','#1e293b',.22);lb.position.set(-1.12,yy,.08);lb.material.depthTest=false;lb.renderOrder=5;sc.add(lb);
    g.rulLbls.push({sp:lb,cm});
   }
   g.wA=dashLine(TH,0x1e8a55,49);g.wB=dashLine(TH,0x1e8a55,49);g.wLive=dashLine(TH,0x22c55e,49);sc.add(g.wA,g.wB,g.wLive);
   g.halo=new TH.Mesh(new TH.TorusGeometry(.44,.03,10,28),new TH.MeshBasicMaterial({color:0x22c55e,transparent:true,opacity:0}));
   g.halo.rotation.x=Math.PI/2;g.halo.position.set(0,1.43,0);sc.add(g.halo);
   g.lFork=label3(TH,'392 Hz','#1e293b',.25);sc.add(g.lFork);
   g.lWat=label3(TH,'L = 21.0 cm','#0284c7',.25);sc.add(g.lWat);
   g.m1=label3(TH,'L₁','#b45309',.25);g.m1.visible=false;sc.add(g.m1);
   g.m2=label3(TH,'L₂','#b45309',.25);g.m2.visible=false;sc.add(g.m2);
   G3=g;
  },
  update(TH,S,P,C){
   const g=G3;if(!g)return;
   if(kitRef)kitRef.G3=g;
   const dark=C.dark,bg=dark?'rgba(15,24,34,.86)':'rgba(255,255,255,.90)',K=tCalc(P,S);
   g.floor.material.color.set(dark?'#18232c':'#e2e8f0');
   const yRim=1.42,yBot=-1.81,uCm=.038,yWat=Math.max(yBot+.05,yRim-P.Lcm*uCm),wH=Math.max(.08,yWat-yBot),airH=Math.max(.14,yRim-yWat);
   g.water.scale.set(1,wH,1);g.water.position.set(0,yBot+wH/2,0);
   g.watHit.scale.set(1,wH,1);g.watHit.position.set(0,yBot+wH/2,0);
   g.airHit.scale.set(1,airH,1);g.airHit.position.set(0,yWat+airH/2,0);
   const ph=Math.cos(TAU*3.4*S.t)*(REDUCED?.7:1),vib=(S.ring>0?1:.3)*ph*.028;
   g.tineL.position.x=-.11-vib;g.tineR.position.x=.11+vib;
   g.halo.material.opacity=REDUCED?0:K.loud*.82;
   const hs=1+(REDUCED?0:Math.abs(ph)*K.loud*.22);g.halo.scale.set(hs,hs,1);
   const amp=.28*(.14+.86*K.loud),qWave=K.nearIdx===2?1.5:K.nearIdx===3?2.5:.5;
   const pA=[],pB=[],pL=[];
   for(let i=0;i<=48;i++){const u=i/48,yy=yWat+u*airH,dx=Math.sin(qWave*Math.PI*u)*amp;pA.push([dx,yy,.05]);pB.push([-dx,yy,.05]);pL.push([ph*dx,yy,.08])}
   setLine(g.wA,pA);setLine(g.wB,pB);setLine(g.wLive,pL);
   g.rulLbls.forEach(({sp,cm})=>relabel(sp,cm+' cm',dark?'#e2e8f0':'#1e293b',bg));
   relabel(g.lFork,P.f+' Hz',dark?'#e2e8f0':'#1e293b',bg);g.lFork.position.set(.58,1.76,0);
   const nearMark=S.marks.some(m=>Math.abs(m-P.Lcm)<5.5);
   g.lWat.visible=!nearMark;
   if(!nearMark){relabel(g.lWat,'L = '+nf(P.Lcm,1)+' cm',dark?'#38bdf8':'#0369a1',bg);g.lWat.position.set(.92,yWat,.12)}
   [g.m1,g.m2].forEach((sp,i)=>{
    if(S.marks[i]!=null){sp.visible=true;relabel(sp,`L${i===0?'₁':'₂'} = ${nf(S.marks[i],1)} cm`,dark?'#fbbf24':'#b45309',bg);sp.position.set(.96,yRim-S.marks[i]*uCm,.08)}
    else sp.visible=false;
   });
  },
  tap(id,S,P,info){
   if(!board&&hostEl)board=create3DCard(screenId,hostEl,getCardSpec);
   if(!board)return;
   if(!id){board.close();return}
   board.open(id,info.x,info.y);
  },
  observer:()=>({pos:[0,.2,5.8],look:[-.15,-.05,0]}),
  zoom:(S,P)=>{const yw=1.42-P.Lcm*.038;return {pos:[0,(1.42+yw)/2,3.8],look:[0,(1.42+yw)/2,0]}},
  ride:()=>({pos:[2.2,.8,4.6],look:[0,.1,0]})
 }:null;

 const beats=[
  {label:{en:'Example 2: 1st loud point at 21.0 cm (392 Hz)',ar:'المثال 2: الموضع العالي الأول عند '+LRI('21.0 cm (392 Hz)')},cam:'observer',reset:true,set:{Lcm:21.0,f:392,air:0},play:true,
   caption:{en:'Hold a vibrating 392 Hz tuning fork over the water tube. At L₁ = 21.0 cm, the air column hits its first quarter-wave resonance (100% loudness)! Press Strike fork (with Sound on) and Mark loud point.',ar:'ضع شوكة رنانة بتردد '+LRI('392 Hz')+' فوق الأنبوب. عند '+LRI('L₁ = 21.0 cm')+' يحدث الرنين الأول ويشتد الصوت! اضغط «اطرق الشوكة» ثم «سجّل الرنين».'}},
  {label:{en:'Between resonances (43.0 cm): quiet!',ar:'بين موضعي الرنين ('+LRI('43.0 cm')+'): صوت خافت!'},cam:'observer',reset:false,set:{Lcm:43.0,f:392,air:0},play:true,
   caption:{en:'Lower the water to 43.0 cm (halfway between λ/4 and 3λ/4). Reflected waves cancel out at the mouth, so the loudness drops to ~1%!',ar:'اخفض الماء إلى '+LRI('43.0 cm')+' (في المنتصف بين موضعي الرنين). تلغي الموجات المنعكسة بعضها عند الفوهة فيخفت الصوت تمامًا!'}},
  {label:{en:'2nd loud point at 65.3 cm → v = fλ ≈ 347 m/s',ar:'الموضع الثاني عند '+LRI('65.3 cm')+' ← '+LRI('v = fλ ≈ 347 m/s')},cam:'observer',reset:false,set:{Lcm:65.3,f:392,air:0},act:'markEx2',play:true,
   caption:{en:'Keep lowering the water to L₂ = 65.3 cm: the second loud resonance (3λ/4) rings out! The gap is 65.3 − 21.0 = 44.3 cm = 0.443 m = λ/2, so λ = 0.886 m and v = 392 × 0.886 ≈ 347 m/s (warmer than 20 °C).',ar:'استمر في خفض الماء حتى '+LRI('L₂ = 65.3 cm')+': يعود الصوت عاليًا! الفجوة '+LRI('65.3 − 21.0 = 44.3 cm = λ/2')+'، إذن '+LRI('λ = 0.886 m')+' و '+LRI('v = 392 × 0.886 ≈ 347 m/s')+' (أدفأ من '+LRI('20 °C')+').'}}
 ];

 const mod={init:TUB_CORE.init,onParam:TUB_CORE.onParam,act:TUB_CORE.act,step:TUB_CORE.step,draw2d,three,
  readout(S,P,L){if(kitRef){syncUI(S,P);if(three&&board)board.refresh()}return readout(S,P,L)}};   // the kit asks about 12 times a second
 return {
  mount(){
   hostEl=$(hostId);if(!hostEl)return null;
   kitRef=SimKit.mount(hostEl,{
    id:screenId,no3d:!is3dMode,lang:sndLang,cam:'observer',
    title:SCREEN_TITLES[screenId],ui:{en:{ride:'Side angle'},ar:{ride:'زاوية جانبية'}},
    alt:{en:'A vibrating 392 Hz tuning fork held over a glass tube partly filled with water.',ar:'شوكة رنانة بتردد 392 Hz تهتز فوق أنبوب زجاجي مملوء جزئيًا بالماء.'},
    params:[
     {id:'Lcm',hero:true,label:{en:'Air column length L',ar:'طول عمود الهواء '+LRI('L')},min:5.0,max:80.0,step:.1,value:21.0,fmt:v=>(+v).toFixed(1)+' cm'},
     {id:'f',label:{en:'Tuning fork f',ar:'تردد الشوكة '+LRI('f')},min:256,max:512,step:1,value:392,fmt:v=>v+' Hz'},
     {id:'air',label:{en:'Air temperature',ar:'حالة الهواء'},min:0,max:2,step:1,value:0,fmt:(v,L)=>[[L==='ar'?'هواء المثال 2 الدافئ (≈ 347 m/s)':'Example 2 warm air (≈ 347 m/s)'],[L==='ar'?'هواء 20 °C (343 m/s)':'Air at 20 °C (343 m/s)'],[L==='ar'?'هواء 0 °C (331 m/s)':'Air at 0 °C (331 m/s)']][v][0]}
    ],
    beats:is3dMode?beats:[],module:mod
   });
   if(!is3dMode)board=createTapBoard(screenId,hostEl,getCardSpec);
   wireLangSync(hostEl);syncUI(kitRef.state,kitRef.P);
   KITS[screenId]=kitRef;window[is3dMode?'__snTube3d':'__snTube']=kitRef;
   return kitRef;
  }
 };
}

/* =========================================================
   5. CHALLENGE (10 exact randomized GEN questions — unchanged!)
   ========================================================= */
const cTr=(e,a)=>chalLang==='ar'?a:e,uOpt=(r,w,u,f)=>{const o=uniq(r,w,u,f);return chalLang==='ar'?o.map(LRI):o};
const GEN=[
 ()=>{const fs=pick([440,512,523,600,680]),vs=pick([18.0,22.0,24.6,30.0]),v=343,fd=fs*v/(v-vs),f=x=>nf(x,0);
  return [cTr(`A ${fs} Hz sound source moves toward a stationary listener at ${vs.toFixed(1)} m/s in 20 °C air (v = 343 m/s). What frequency fd does the listener hear?`,
              `يتحرك مصدر صوتي تردده ${LRI(fs+' Hz')} نحو مستمع ساكن بسرعة ${LRI(vs.toFixed(1)+' m/s')} في هواء درجته ${LRI('20 °C')} (${LRI('v = 343 m/s')}). ما التردد ${LRI('f_d')} الذي يسمعه المستمع؟`),
   uOpt(fd,[fs*v/(v+vs),fs*(v-vs)/v,fs+vs],' Hz',f),0,
   cTr(`Toward the listener makes vs = +${vs.toFixed(1)} m/s: fd = fs v ÷ (v − vs) = ${fs} × 343 ÷ (343 − ${vs.toFixed(1)}) ≈ ${f(fd)} Hz.`,
       `الحركة نحو المستمع تجعل ${LRI(`vₛ = +${vs.toFixed(1)} m/s`)}: ${LRI(`f_d = ${fs} × 343 ÷ (343 − ${vs.toFixed(1)}) ≈ ${f(fd)} Hz`)}.`)]},
 ()=>{const fs=pick([400,500,523,650,750]),vs=pick([20.0,24.6,28.0,34.0]),v=343,fd=fs*v/(v+vs),f=x=>nf(x,0);
  return [cTr(`A train horn of frequency ${fs} Hz moves AWAY from a stationary listener at ${vs.toFixed(1)} m/s in air where v = 343 m/s. What frequency fd is heard?`,
              `يبتعد بوق قطار تردده ${LRI(fs+' Hz')} عن مستمع ساكن بسرعة ${LRI(vs.toFixed(1)+' m/s')} في هواء سرعته ${LRI('v = 343 m/s')}. ما التردد ${LRI('f_d')} المسموع؟`),
   uOpt(fd,[fs*v/(v-vs),fs*(v+vs)/v,fs-vs],' Hz',f),0,
   cTr(`Moving away from the detector means vs = −${vs.toFixed(1)} m/s: fd = ${fs} × 343 ÷ (343 − (−${vs.toFixed(1)})) = ${fs} × 343 ÷ ${(343+vs).toFixed(1)} ≈ ${f(fd)} Hz.`,
       `الابتعاد عن المستمع يجعل ${LRI(`vₛ = −${vs.toFixed(1)} m/s`)}: ${LRI(`f_d = ${fs} × 343 ÷ (343 + ${vs.toFixed(1)}) ≈ ${f(fd)} Hz`)}.`)]},
 ()=>{const c=pick([
   {en:'the source moves toward the detector and the detector moves toward the source',
    ar:'يتحرك المصدر نحو الكاشف ويتحرك الكاشف نحو المصدر',
    r:'vₛ > 0 and v_d < 0',w:['vₛ > 0 and v_d > 0','vₛ < 0 and v_d < 0','vₛ < 0 and v_d > 0'],
    exEn:'The positive direction points from source to detector: the source moves in the + direction (vₛ > 0), while the detector moves opposite to it toward the source (v_d < 0).',
    exAr:'الاتجاه الموجب هو من المصدر إلى الكاشف: يتحرك المصدر في الاتجاه الموجب ('+LRI('vₛ > 0')+') بينما يتحرك الكاشف عكسه نحو المصدر ('+LRI('v_d < 0')+').'},
   {en:'the source moves away from the detector while the detector chases the source (moves toward the source)',
    ar:'يبتعد المصدر عن الكاشف بينما يلاحقه الكاشف (يتحرك الكاشف نحو المصدر)',
    r:'vₛ < 0 and v_d < 0',w:['vₛ < 0 and v_d > 0','vₛ > 0 and v_d < 0','vₛ > 0 and v_d > 0'],
    exEn:'From source to detector is +: both the receding source and the chasing detector move opposite that arrow, so both vₛ < 0 and v_d < 0.',
    exAr:'الاتجاه الموجب من المصدر إلى الكاشف: كلاهما يتحرك عكس هذا السهم، لذا '+LRI('vₛ < 0')+' و '+LRI('v_d < 0')+'.'}
  ]);
  const opts=[c.r,...c.w].map(s=>chalLang==='ar'?LRI(s):s);
  return [cTr(`In fd = fs(v − vd)/(v − vs), the positive direction is from the source to the detector. Which signs are correct when ${c.en}?`,
              `في المعادلة ${LRI('f_d = fₛ(v − v_d)/(v − vₛ)')} يكون الاتجاه الموجب من المصدر إلى الكاشف. ما الإشارات الصحيحة عندما ${c.ar}؟`),
   opts,0,cTr(c.exEn,c.exAr)]},
 ()=>{const fs=pick([500,600,700]),vs=pick([20,25,30]),vdMag=pick([10,15]),v=343;
  const fd=fs*(v+vdMag)/(v-vs),f=x=>nf(x,0);
  return [cTr(`An ambulance siren (${fs} Hz) moves toward a car at ${vs} m/s while the car drives toward the ambulance at ${vdMag} m/s (v = 343 m/s). What frequency does the driver hear?`,
              `تقترب سيارة إسعاف تردد صفارتها ${LRI(fs+' Hz')} بسرعة ${LRI(vs+' m/s')} نحو سيارة تتحرك بدورها نحو الإسعاف بسرعة ${LRI(vdMag+' m/s')} (${LRI('v = 343 m/s')}). ما التردد الذي يسمعه السائق؟`),
   uOpt(fd,[fs*(v-vdMag)/(v-vs),fs*(v+vdMag)/(v+vs),fs*(v-vdMag)/(v+vs)],' Hz',f),0,
   cTr(`With + from source to detector: vs = +${vs} m/s and vd = −${vdMag} m/s, so fd = ${fs} × (343 − (−${vdMag})) ÷ (343 − ${vs}) ≈ ${f(fd)} Hz.`,
       `بأخذ (+) من المصدر للمستمع: ${LRI(`vₛ = +${vs} m/s`)} و ${LRI(`v_d = −${vdMag} m/s`)}، إذن ${LRI(`f_d = ${fs} × (343 + ${vdMag}) ÷ (343 − ${vs}) ≈ ${f(fd)} Hz`)}.`)]},
 ()=>{const f1=pick([110,150,220,250]);
  const r=`${f1} Hz, ${3*f1} Hz, ${5*f1} Hz`;
  const w=[`${f1} Hz, ${2*f1} Hz, ${3*f1} Hz`,`${2*f1} Hz, ${4*f1} Hz, ${6*f1} Hz`,`${f1/2} Hz, ${f1} Hz, ${1.5*f1} Hz`];
  const opts=[r,...w].map(s=>chalLang==='ar'?LRI(s):s);
  return [cTr(`A pipe closed at one end has a lowest resonant frequency (first harmonic) of ${f1} Hz. What are its first three resonant frequencies?`,
              `أنبوب مغلق من أحد طرفيه تردده الأساسي (التوافقي الأول) ${LRI(f1+' Hz')}. ما ترددات الرنين الثلاثة الأولى له؟`),
   opts,0,
   cTr(`A closed pipe resonates at L = λ/4, 3λ/4, 5λ/4 — odd harmonics only (f₁, 3f₁, 5f₁ = ${r}). An open pipe would give all harmonics.`,
       `الأنبوب المغلق من طرف يرنّ عند ${LRI('λ/4, 3λ/4, 5λ/4')} أي التوافقيات الفردية فقط: ${LRI(`f₁, 3f₁, 5f₁ = ${r}`)}.`)]},
 ()=>{const L=pick([0.39,0.45,0.62,0.85]),lam=2*L,f=x=>nf(x,2);
  return [cTr(`An open pipe (open at both ends) is ${L.toFixed(2)} m long. What is the wavelength λ of its lowest resonant note?`,
              `أنبوب مفتوح الطرفين طوله ${LRI(L.toFixed(2)+' m')}. ما الطول الموجي ${LRI('λ')} لأخفض نغمة رنين فيه؟`),
   uOpt(lam,[4*L,L,L/2],' m',f),0,
   cTr(`For the lowest note of an open pipe, L = λ/2 (antinodes at both ends), so λ = 2L = 2 × ${L.toFixed(2)} = ${f(lam)} m (do not use 4L, which is for a closed pipe!).`,
       `للنغمة الأساسية في أنبوب مفتوح الطرفين يكون ${LRI('L = λ/2')}، إذن ${LRI(`λ = 2L = 2 × ${L.toFixed(2)} = ${f(lam)} m`)} (أما ${LRI('4L')} فللأنبوب المغلق).`)]},
 ()=>{const Lcm=pick([20,25,35,50]),Lm=Lcm/100,v=343,f1=v/(4*Lm),f=x=>nf(x,0);
  return [cTr(`A pipe closed at one end is ${Lcm} cm long. In 20 °C air (v = 343 m/s), what is its lowest resonant frequency?`,
              `أنبوب مغلق من أحد طرفيه طوله ${LRI(Lcm+' cm')}. في هواء درجته ${LRI('20 °C')} (${LRI('v = 343 m/s')})، ما تردد نغمته الأساسية؟`),
   uOpt(f1,[v/(2*Lm),v/(4*Lcm),v/Lm],' Hz',f),0,
   cTr(`Convert ${Lcm} cm = ${Lm.toFixed(2)} m. For a closed pipe, L = λ/4 → λ = 4L = ${(4*Lm).toFixed(2)} m, so f = v ÷ λ = 343 ÷ ${(4*Lm).toFixed(2)} ≈ ${f(f1)} Hz.`,
       `حوّل ${LRI(`${Lcm} cm = ${Lm.toFixed(2)} m`)}. للأنبوب المغلق ${LRI(`λ = 4L = ${(4*Lm).toFixed(2)} m`)}، إذن ${LRI(`f = 343 ÷ ${(4*Lm).toFixed(2)} ≈ ${f(f1)} Hz`)}.`)]},
 ()=>{const c=pick([[392,21.0,65.3],[440,18.2,57.2],[340,24.0,74.5],[512,15.5,49.0]]);
  const fk=c[0],L1=c[1],L2=c[2],gapCm=+(L2-L1).toFixed(1),lam=2*(gapCm/100),f=x=>nf(x,3);
  return [cTr(`A ${fk} Hz tuning fork over a resonance tube sounds loud when the air column is ${L1.toFixed(1)} cm and again at ${L2.toFixed(1)} cm. What is the wavelength λ of the sound in meters?`,
              `شوكة رنانة ترددها ${LRI(fk+' Hz')} فوق أنبوب رنين تعطي صوتًا عاليًا عند طول عمود هواء ${LRI(L1.toFixed(1)+' cm')} ثم عند ${LRI(L2.toFixed(1)+' cm')}. ما الطول الموجي ${LRI('λ')} بالمتر؟`),
   uOpt(lam,[gapCm/100,2*gapCm,4*(L1/100)],' m',f),0,
   cTr(`The spacing between successive resonances is λ/2 = ${L2.toFixed(1)} − ${L1.toFixed(1)} = ${gapCm.toFixed(1)} cm = ${(gapCm/100).toFixed(3)} m, so λ = 2 × ${(gapCm/100).toFixed(3)} = ${f(lam)} m.`,
       `المسافة بين رنينين متتاليين هي ${LRI(`λ/2 = ${L2.toFixed(1)} − ${L1.toFixed(1)} = ${gapCm.toFixed(1)} cm = ${(gapCm/100).toFixed(3)} m`)}، إذن ${LRI(`λ = ${f(lam)} m`)}.`)]},
 ()=>{const c=pick([[392,21.0,65.3],[384,21.5,66.2],[426,19.1,59.4],[480,16.8,52.5]]);
  const fk=c[0],L1=c[1],L2=c[2],gapM=(L2-L1)/100,lam=2*gapM,v=fk*lam,f=x=>nf(x,0);
  return [cTr(`In a resonance-tube experiment, a ${fk} Hz tuning fork produces consecutive loud resonances at ${L1.toFixed(1)} cm and ${L2.toFixed(1)} cm. What is the speed of sound v in the tube?`,
              `في تجربة أنبوب الرنين، أحدثت شوكة رنانة ترددها ${LRI(fk+' Hz')} رنينين متتاليين عند ${LRI(L1.toFixed(1)+' cm')} و ${LRI(L2.toFixed(1)+' cm')}. ما سرعة الصوت ${LRI('v')} في الهواء داخل الأنبوب؟`),
   uOpt(v,[fk*gapM,fk*2*(L2-L1),fk*4*(L1/100)],' m/s',f),0,
   cTr(`ΔL = ${(L2-L1).toFixed(1)} cm = ${gapM.toFixed(3)} m = λ/2 → λ = ${lam.toFixed(3)} m. Then v = fλ = ${fk} × ${lam.toFixed(3)} ≈ ${f(v)} m/s.`,
       `${LRI(`ΔL = ${gapM.toFixed(3)} m = λ/2 → λ = ${lam.toFixed(3)} m`)}، ومنها ${LRI(`v = fλ = ${fk} × ${lam.toFixed(3)} ≈ ${f(v)} m/s`)}.`)]},
 ()=>{const sets=[
   {r:['Iron','الحديد',4994],w:[['Seawater','ماء البحر',1535],['Helium','الهيليوم',965],['Air at 20 °C','الهواء عند 20 °C',343]]},
   {r:['Copper','النحاس',4760],w:[['Seawater','ماء البحر',1535],['Water','الماء',1497],['Air at 0 °C','الهواء عند 0 °C',331]]},
   {r:['Seawater','ماء البحر',1535],w:[['Water','الماء',1497],['Helium','الهيليوم',965],['Air at 20 °C','الهواء عند 20 °C',343]]}
  ];
  const s=pick(sets),opts=[s.r,...s.w].map(m=>chalLang==='ar'?m[1]:m[0]);
  return [cTr(`In which of the following media does a sound pulse travel the FASTEST?`,
              `في أيٍّ من الأوساط الآتية تنتقل الموجة الصوتية بأكبر سرعة؟`),
   opts,0,
   cTr(`From the speed-of-sound table: ${s.r[0]} (${s.r[2]} m/s) beats ${s.w.map(m=>m[0]+' ('+m[2]+' m/s)').join(', ')}.`,
       `من جدول سرعة الصوت: ${s.r[1]} (${LRI(s.r[2]+' m/s')}) أسرع من ${s.w.map(m=>m[1]+' ('+LRI(m[2]+' m/s')+')').join('، ')}.`)]}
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
if($('#qLang'))$('#qLang').onclick=()=>{const next=chalLang==='en'?'ar':'en';syncLanguage(next);lastG=-1;nextQ()};
if($('#qOpts'))$('#qOpts').addEventListener('click',()=>{
 if(chalLang!=='ar'||!answered)return;
 const sc=$('#score'),st=$('#qStatus');
 if(sc)sc.textContent='النتيجة '+score+' من '+tries;
 if(st)st.textContent=st.textContent.replace(/^Correct\. /,'صحيح. ').replace(/^Not quite\. /,'ليس تمامًا. ');
});

/* ---------- Boot all screens (Intro + 4x3D + 4x2D + Challenge) ---------- */
const MODS={
 speed3d:makeSpeedModule(true),
 speed:makeSpeedModule(false),
 doppler3d:makeDopplerModule(true),
 doppler:makeDopplerModule(false),
 pipes3d:makePipesModule(true),
 pipes:makePipesModule(false),
 tube3d:makeTubeModule(true),
 tube:makeTubeModule(false)
};
let activeScreen='speed3d';

function drawAll(){
 if(!C.ink)readColors();
 const id=tab==='intro'?'speed3d':tab;
 if(MODS[id]&&!KITS[id])MODS[id].mount();
 Object.keys(KITS).forEach(k=>{if(KITS[k])KITS[k].setActive(k===id)});
}
window.__sndScreen=function(id){
 const kId=id==='intro'?'speed3d':id;
 activeScreen=kId;
 if(MODS[kId]&&!KITS[kId])MODS[kId].mount();
 Object.keys(KITS).forEach(k=>{if(KITS[k])KITS[k].setActive(k===kId)});
 Object.keys(TAP_BOARDS).forEach(k=>{if(k!==kId&&TAP_BOARDS[k])TAP_BOARDS[k].close()});
 if(viewSwitch)viewSwitch.mount();
 requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
 setTimeout(()=>window.dispatchEvent(new Event('resize')),160);
};
window.__sndReset=function(){
 if(activeScreen==='chal'){lastG=-1;nextQ();return}
 const k=KITS[activeScreen];
 if(k&&k.goBeat)k.goBeat(0);
 if(TAP_BOARDS[activeScreen])TAP_BOARDS[activeScreen].close();
};

function syncTopbarA11y(){
 const fsB=$('[data-tool="fs"]'),thB=$('[data-tool="theme"]');
 if(fsB&&!fsB.getAttribute('aria-label'))fsB.setAttribute('aria-label','Full screen');
 if(thB){const sp=thB.querySelector('span');thB.setAttribute('aria-label',(sp&&sp.textContent.trim())||'Toggle dark or light theme')}
}
const thTool=$('[data-tool="theme"]');if(thTool)thTool.addEventListener('click',()=>setTimeout(syncTopbarA11y,20));
addEventListener('resize',drawAll);
readColors();nextQ();themeLabel();syncTopbarA11y();
const initHash=(location.hash||'').replace('#','');
window.__sndScreen(MODS[initHash]||initHash==='intro'||initHash==='chal'?initHash:'speed3d');
syncChromeLang(sndLang);

/* VIEW SWITCH (Mr Khaled, Dec 19): one page per topic. Each topic shows ONE view at a time, 2D or 3D,
   with a 2D/3D switch on the view and in full screen. The lab still has a screen for each view
   (so old links like #speed keep working), but the bar shows one button per topic. */
var viewSwitch=(()=>{
 const to2={speed3d:'speed',doppler3d:'doppler',pipes3d:'pipes',tube3d:'tube'};
 const to3={speed:'speed3d',doppler:'doppler3d',pipes:'pipes3d',tube:'tube3d'};
 const KEY='sound:view',root=document.documentElement,t=(en,arb)=>tr(sndLang,en,arb);
 let mode='3d';try{mode=localStorage.getItem(KEY)==='2d'?'2d':'3d'}catch(e){}
 const screen=()=>root.dataset.screen||'';
 const save=v=>{mode=v;try{localStorage.setItem(KEY,v)}catch(e){}};
 const isFull=()=>!!(document.fullscreenElement||document.querySelector('.screen.sk-expanded')||root.classList.contains('sn-full'));
 function fireResize(){
  requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
  setTimeout(()=>window.dispatchEvent(new Event('resize')),120);
 }
 function pill(){
  const g=document.createElement('div');g.className='sn-view';g.setAttribute('role','group');
  g.innerHTML='<button type="button" data-view="2d">2D</button><button type="button" data-view="3d">3D</button>';
  g.addEventListener('pointerdown',e=>e.stopPropagation());
  g.addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)go(b.dataset.view)});
  return g;
 }
 function fullButton(){
  const b=document.createElement('button');b.type='button';b.className='sn-full-btn';
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg><span></span>';
  b.addEventListener('pointerdown',e=>e.stopPropagation());
  b.onclick=()=>{if(isFull())leave();else enter2d()};
  return b;
 }
 function stage(){return document.querySelector('.screen[data-mode="2d"]:not([hidden]) .play')}
 function enter2d(){
  const st=stage();if(!st)return;
  root.classList.add('sn-full');st.classList.add('sn-full-on');
  if(document.fullscreenEnabled&&st.requestFullscreen)st.requestFullscreen().catch(()=>{});
  label();fireResize();
 }
 async function leave(){
  if(document.fullscreenElement){try{await document.exitFullscreen()}catch(e){}}
  document.querySelectorAll('dialog[open]').forEach(d=>{if(d.querySelector('.screen.sk-expanded'))d.close()});
  root.classList.remove('sn-full');document.querySelectorAll('.sn-full-on').forEach(e=>e.classList.remove('sn-full-on'));
  label();fireResize();
 }
 async function go(v){
  const cur=screen(),base=cur==='intro'?'speed3d':cur;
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
  document.querySelectorAll('.sn-view').forEach(g=>{
   g.setAttribute('aria-label',t('View','العرض'));
   g.querySelectorAll('[data-view]').forEach(b=>{
    const on=b.dataset.view===mode;b.setAttribute('aria-pressed',String(on));
    b.title=b.dataset.view==='2d'?t('Flat drawing','رسم مسطّح'):t('3D model','نموذج ثلاثي الأبعاد');
   });
  });
  const full=root.classList.contains('sn-full');
  document.querySelectorAll('.sn-full-btn').forEach(b=>{
   const s=full?t('Exit full screen','الخروج من ملء الشاشة'):t('Full screen','ملء الشاشة');
   const sp=b.querySelector('span');if(sp)sp.textContent=s;
   const path=b.querySelector('path');
   if(path)path.setAttribute('d',full?'M9 4v5H4M15 4v5h5M20 15h-5v5M4 15h5v5':'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5');
   b.setAttribute('aria-label',s);b.title=s;
  });
 }
 function mount(){
  document.querySelectorAll('.screen[data-mode="3d"] .scene').forEach(sc=>{if(!sc.querySelector('.sn-view'))sc.append(pill())});
  document.querySelectorAll('.screen[data-mode="2d"] .scene').forEach(sc=>{
   if(sc.previousElementSibling?.classList.contains('sn-bar'))return;
   const row=document.createElement('div');row.className='sn-bar';row.append(pill(),fullButton());sc.before(row);
  });
  label();
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('.lg-nav [data-ph],.lg-home [data-ph]');if(!b)return;
  const id=b.dataset.ph,want=mode==='2d'?to2[id]:to3[id];
  if(want&&want!==id){e.preventDefault();e.stopPropagation();document.querySelector('.lg-home')?.remove();location.hash=want}
 },true);
 document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement&&root.classList.contains('sn-full')){
   root.classList.remove('sn-full');document.querySelectorAll('.sn-full-on').forEach(e=>e.classList.remove('sn-full-on'));label();fireResize();
  }
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('sn-full')&&!document.fullscreenElement)leave()});
 new MutationObserver(()=>{mount()}).observe(root,{attributes:true,attributeFilter:['data-screen','lang']});
 return {mount,label};
})();
setTimeout(viewSwitch.mount,0);

/* The part that each slider changes: its tag stands there in the 3D view (sim-kit.js, stage-tags.js).
   'part id' or a place, and where the tag stands: < left, > right, _ below; else above. */
window.TAG_ON={speed3d:{airT:'air<',dist:'dist>'},doppler3d:{fs:'source>',vs:'source',vd:'listener<'},pipes3d:{L:'open>',sel:'closed<'},tube3d:{f:'fork<',Lcm:'water>'}};
