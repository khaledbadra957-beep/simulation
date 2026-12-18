/* The canvas never changes size when a tool opens. The lab owns the values
   and the fullscreen lifecycle, including the dialog fallback. */
(() => {
 if(!document.querySelector('link[href="floating-lab.css"]')){
  const css=document.createElement('link');
  css.rel='stylesheet';css.href='floating-lab.css';
  css.onload=()=>window.dispatchEvent(new Event('resize'));
  document.head.append(css);
 }
 const paths={
  exit:'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6',
  pause:'M8 5v14M16 5v14',play:'M6 4l13 8-13 8z',
  show:'M2 12Q12 -3 22 12Q12 27 2 12ZM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  more:'M3 7h5m4 0h9M3 17h9m4 0h5M8 4v6h4V4zM12 14v6h4v-6z',
  view:'M3 7h4l2-3h6l2 3h4v13H3zM8 13a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
  settings:'M4 5h16v14H4zM14 5v14M7 9h4m-4 4h4',
  lang:'M2 5h12M8 2v3M4 8q2 6 8 8M12 6Q10 13 3 17M13 21l4-11 5 11m-7-4h5',
  chart:'M3 3v18h18M8 16v-5m5 5V5m5 11V8',
  reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6', close:'M6 6l12 12M18 6 6 18',
  down:'M6 9l6 6 6-6', check:'M5 12l5 5 9-10'
 };
 function el(tag,cls,text){
  const node=document.createElement(tag);
  node.className=cls;
  if(text!=null)node.textContent=text;
  return node;
 }
 function icon(key){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('aria-hidden','true');
  svg.innerHTML='<path d="'+paths[key]+'"/>';
  return svg;
 }
 function button(label,key,fn,caption=false){
  const b=el('button','fc-btn');b.type='button';b.title=label;
  b.setAttribute('aria-label',label);
  if(key)b.append(icon(key));
  if(!key||caption)b.append(el('span','',label));
  b.onclick=fn;
  return b;
 }
 const controllers=new WeakMap();
 window.FloatingLab=function(host,model){
  if(controllers.has(host)){controllers.get(host)();return}
  let ticker,ui,pop,dot,last,active='',clean=false,read=false,position,signature='',idle,frame,abort;
  const state=()=>model(host);
  const isOpen=()=>host.matches('.sk-expanded,.lab-wide,.fs-on,.fc-room');
  const clamp=(n,max)=>Math.max(8,Math.min(n,max-8));
  function place(){
   const w=host.clientWidth,h=host.clientHeight;
   const x=position?position[0]*w:w-72,y=position?position[1]*h:h*.66;
   dot.style.left=clamp(x,w-dot.offsetWidth)+'px';
   dot.style.top=clamp(y,h-dot.offsetHeight)+'px';
   if(active==='menu'){
    const left=dot.offsetLeft,top=dot.offsetTop;
    const dx=left>w/2?left-pop.offsetWidth-10:left+dot.offsetWidth+10;
    pop.style.left=clamp(dx,w-pop.offsetWidth)+'px';
    pop.style.top=clamp(top+dot.offsetHeight/2-pop.offsetHeight/2,h-pop.offsetHeight)+'px';
   }
  }
  function awake(){
   clearTimeout(idle);dot.classList.remove('fc-dim');
   idle=setTimeout(()=>dot.classList.add('fc-dim'),2400);
  }
  function movable(){
   let start,drag=false;
   dot.onpointerdown=e=>{
    drag=false;awake();dot.setPointerCapture(e.pointerId);
    start=[e.clientX,e.clientY,dot.offsetLeft,dot.offsetTop];
   };
   dot.onpointermove=e=>{
    if(!start)return;
    const dx=e.clientX-start[0],dy=e.clientY-start[1];
    if(!drag&&Math.hypot(dx,dy)<6)return;
    drag=true;position=[(start[2]+dx)/host.clientWidth,(start[3]+dy)/host.clientHeight];place();
   };
   dot.onlostpointercapture=()=>{start=null};
   dot.onkeydown=e=>{
    const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(dir){e.preventDefault();position=[(dot.offsetLeft+dir[0]*24)/host.clientWidth,(dot.offsetTop+dir[1]*24)/host.clientHeight];place()}
   };
   dot.onclick=e=>{
    if(!drag||!e.detail)open('menu',dot);
    drag=false;
   };
   awake();
  }
  function close(focus=false){
   active='';delete host.dataset.tool;
   if(pop){pop.hidden=true;pop.replaceChildren()}
   ui.querySelectorAll('[aria-expanded]').forEach(b=>b.setAttribute('aria-expanded','false'));
   if(focus&&last?.isConnected)last.focus({preventScroll:true});
  }
  function open(key,trigger){
   const same=active===key;close();
   if(same)return;
   active=key;host.dataset.tool=key;
   last=trigger||dot;last.setAttribute('aria-expanded','true');
   const m=state(),t=m.t;
   pop.removeAttribute('style');pop.hidden=false;
   const x=button(t('Close','إغلاق'),'close',()=>close(true));
   x.classList.add('fc-close');
   if(key==='menu'){
    for(const [id,name,run] of [
     ['settings',t('All controls','كل الأدوات'),m.panel===null?null:()=>open('panel')],
     ['view',t('View','العرض'),m.view===false?null:()=>open('view')],
     ['more',t('Bench','المنضدة'),m.extra?()=>open('extra'):null],
     ['reset',m.resetLabel||t('Reset','إعادة الضبط'),m.reset],
     ['lang',t('العربية','English'),m.language],
     ...(m.more||[]),
     ['show',clean?t('Show tools','إظهار الأدوات'):t('Hide tools','إخفاء الأدوات'),hide],
     ['exit',t('Exit','خروج'),m.exit]
    ])if(run)pop.append(button(name,id,()=>{close(true);run();schedule()},true));
   }else if(key==='panel'||key==='view'||key==='extra'){
    pop.append(el('strong','',key==='extra'?t('Bench','المنضدة'):key==='panel'?t('All controls','كل الأدوات'):t('View','العرض')),x);
    if(key==='panel')(m.panel||host.querySelector('.panel')).scrollTop=0;
   }else if(key==='choice'){
    for(const item of m.choices){
     const b=button(item.label,null,()=>{close(true);item.run();schedule()});
     b.setAttribute('aria-pressed',String(item.on));pop.append(b);
    }
    pop.append(x);
   }else{
    const field=m.fields[+key];
    const range=el('input','fc-range');
    range.type='range';range.dir='ltr';range.setAttribute('aria-label',field.label);
    for(const k of ['min','max','step','value'])range[k]=field.source[k];
    range.setAttribute('aria-valuetext',field.value);
    const value=el('bdi','fc-value',field.value);value.dir='ltr';
    range.oninput=()=>{
     field.set(range.value);
     const next=state().fields[+key]?.value||range.value;
     range.setAttribute('aria-valuetext',next);value.textContent=next;schedule();
    };
    range.onchange=()=>field.source.dispatchEvent?.(new Event('change',{bubbles:true}));
    pop.append(el('strong','',field.label),value,x,range);
   }
   place();(pop.querySelector('input')||pop.querySelector('button')).focus({preventScroll:true});
  }
  function hide(){
   close();clean=!clean;ui.classList.toggle('fc-clean',clean);
   awake();dot.focus({preventScroll:true});
  }
  function updateReadings(m){
   const values=ui.querySelector('.fc-measure');
   const items=read?m.readings.slice(0,4):[];
   const key=JSON.stringify(items);
   if(values.dataset.values===key)return;
   values.dataset.values=key;
   values.replaceChildren();
   for(const [name,value] of items){
    const item=el('span','',name),n=el('bdi','',value);n.dir='ltr';item.append(n);values.append(item);
   }
  }
  function refresh(){
   if(!ui||!isOpen()||!ui.isConnected)return;
   const m=state(),t=m.t;
   const key=JSON.stringify([m.ar,m.checks.map(c=>c.label),m.fields.map(f=>f.label),m.choices.map(c=>c.label),!!m.pause,(m.actions||[]).map(a=>a.label),!!m.readings.length]);
   if(signature!==key){
    signature=key;
    close();ui.lang=m.ar?'ar':'en';ui.dir=m.ar?'rtl':'ltr';
    const left=el('div','fc-group fc-left'),checks=el('div','fc-group fc-checks'),bottom=el('div','fc-group fc-bottom');
    left.append(button(t('Exit fullscreen','خروج من ملء الشاشة'),'exit',m.exit));
    if(m.pause){
     const b=button('','pause',()=>{m.pause();schedule()});b.classList.add('fc-pause');left.append(b);
    }
    m.checks.forEach(item=>{
     const b=button(item.label,null,()=>{close();item.run();schedule()});
     const box=el('span','fc-tick');box.append(icon('check'));b.prepend(box);
     if(item.color)b.style.setProperty('--ray',item.color);
     checks.append(b);
    });
    const right=el('div','fc-group fc-right'),values=el('div','fc-measure');
    const chart=button(t('Readings','القراءات'),'chart',()=>{read=!read;refresh()});
    const eye=button(t('Hide tools','إخفاء الأدوات'),'show',hide);eye.classList.add('fc-hide');if(m.readings.length)right.append(chart);right.append(eye);chart.classList.add('fc-chart');
    if(m.choices.length){
     const b=button('',null,()=>open('choice',b));b.setAttribute('aria-expanded','false');b.classList.add('fc-pick');b.append(icon('down'));bottom.append(b);
    }
    m.fields.forEach((f,i)=>{
     const b=button(f.label,null,()=>open(String(i),b));b.classList.add('fc-param');b.setAttribute('aria-expanded','false');
     const v=el('bdi','fc-value');v.dir='ltr';b.append(v);bottom.append(b);
    });
    for(const item of m.actions||[]){
     const b=button(item.label,null,()=>{
      if(item.tool)open(item.tool,b);
      else{close();item.run();schedule()}
     });
     bottom.append(b);
    }
    dot=button(t('Tools · drag to move','الأدوات · اسحب للتحريك'),'more');dot.classList.add('fc-dot');
    dot.setAttribute('aria-expanded','false');movable();
    pop=el('div','fc-popup');pop.hidden=true;
    ui.replaceChildren(left,checks,right,bottom,dot,pop,values);place();
   }
   ui.querySelector('.fc-chart')?.setAttribute('aria-pressed',String(read));
   updateReadings(m);
   const pause=ui.querySelector('.fc-pause');
   if(pause&&pause.title!==m.pauseLabel){
    pause.title=m.pauseLabel;pause.setAttribute('aria-label',m.pauseLabel);
    pause.replaceChildren(icon(m.paused?'play':'pause'));
   }
   const pick=ui.querySelector('.fc-pick');
   if(pick){
    const label=m.choices.find(c=>c.on)?.label||t('Presets','أمثلة');
    pick.firstChild.textContent=label;pick.title=label;pick.setAttribute('aria-label',label);
   }
   ui.querySelectorAll('.fc-checks button').forEach((b,i)=>b.setAttribute('aria-pressed',String(m.checks[i].on)));
   ui.querySelectorAll('.fc-param').forEach((b,i)=>{
    const f=m.fields[i];b.lastChild.textContent=f.value;b.setAttribute('aria-label',f.label+' '+f.value);
   });
  }
  function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(refresh)}
  function sync(){
   if(!isOpen()){
    if(!ui)return;
    close();abort.abort();clearInterval(ticker);clearTimeout(idle);cancelAnimationFrame(frame);
    ui.remove();ui=null;signature='';host.classList.remove('fc-live','fc-split');
    model.onExit?.(host);
    return;
   }
   if(ui?.isConnected){schedule();return}
   abort?.abort();clearInterval(ticker);clearTimeout(idle);abort=new AbortController();
   const signal=abort.signal;
   host.classList.add('fc-live');clean=false;signature='';
   ui=el('div','fc-ui');host.append(ui);
   refresh();
   // Animated values can change without a click or input event.
   ticker=setInterval(()=>{if(read&&!clean&&ui?.isConnected)updateReadings(state())},200);
   host.addEventListener('pointerdown',e=>{
    if(active&&!ui.contains(e.target)&&!e.target.closest('.panel,.transport,.side,.pr-work,.o3d-controls,#hand-controls,.bar,.mechanics-dock,.g-meter,.rk-hands'))close();
   },{signal,capture:true});
   host.addEventListener('keydown',e=>{
    if(active&&e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true)}
   },{signal,capture:true});
   host.addEventListener('click',schedule,{signal});
   host.addEventListener('input',schedule,{signal});
   host.addEventListener('change',schedule,{signal});
   host.addEventListener('pointerup',schedule,{signal});
   host.addEventListener('keydown',schedule,{signal});
   host.addEventListener('click',e=>{
    if(active==='view'&&e.target.closest('[data-cam],[data-view],[data-bench]'))close(true);
   },{signal});
   window.addEventListener('resize',place,{signal});
   ui.querySelector('button').focus({preventScroll:true});
   window.dispatchEvent(new Event('resize'));
  }
  controllers.set(host,sync);
  new MutationObserver(sync).observe(host,{attributeFilter:['class']});
  sync();
 };
 // Reuse the actual controls and formatted values. Never infer a new range or a science value.
 function controls(host){
  const q=s=>host.querySelector(s), all=s=>Array.from(host.querySelectorAll(s));
  const available=e=>e&&!e.disabled&&!e.closest('[hidden],[style*="display: none"],[style*="display:none"]');
  const text=e=>e?.textContent.trim().replace(/\s+/g,' ')||'';
  const click=b=>b?()=>b.click():undefined;
  const pressed=b=>b.checked||b.getAttribute('aria-pressed')==='true';
  const hand=host.matches('.grid'),practical=host.id==='p-practical',kit=host.matches('.sk-wrap');
  const panel=q(':scope > .panel,:scope > .side,:scope > .pr-work,:scope > .o3d-controls,:scope > aside');
  const lang=q('.transport button[lang],.transport [data-action=language]')||
    (host.id==='shell'&&document.getElementById('btnLang'));
  const ar=(q('#pr-desk')?.lang||panel?.lang||host.lang||document.documentElement.lang)==='ar';
  const t=(en,arabic)=>ar?arabic:en;
  const pause=q('.sk-fs-pause,.transport [data-action=pause],#t3Play');
  const reset=q('.sk-fs-reset,#reset,#t3Reset,#o3dReset,#btnCam');
  const m={ar,t,panel,fields:[],checks:[],choices:[],actions:[],readings:[],
   exit:click(q('.sk-fs-exit,.lf-exit,.fs-exit')),pause:click(pause),pauseLabel:text(pause),
   paused:/^(play|تشغيل|شغّل)$/i.test(text(pause)),language:click(lang),
   view:!!q('.transport'),reset:click(reset)||(!practical&&q('[data-action^=preset]')&&window.LAB?.reset)};
  const action=(b,label=text(b))=>{
   if(available(b)&&label)m.actions.push({label,run:click(b)});
  };
  function check(b,label=text(b),on=b&&pressed(b)){
   if(available(b)&&label)m.checks.push({label,on,run:click(b)});
  }
  function choices(selector){
   m.choices=all(selector).filter(available).map(b=>({label:text(b),on:pressed(b),run:click(b)}));
  }
  function slider(input,label,value){
   if(!available(input)||!label||!input.min||!input.max)return;
   m.fields.push(FloatingLab.range(label,input,value||input.value));
  }
  function read(selector){
   for(const dt of all(selector))if(dt.nextElementSibling)m.readings.push([text(dt),text(dt.nextElementSibling)]);
  }
  if(kit){
   if(q('.mechanics-dock,.rk-hands,.g-meter'))m.extra=true;
   const graphs=q('.sk-graphs');
   if(host.id!=='p-refraction'&&host.id!=='p-lenses')check(graphs,t('Graphs','الرسوم'));
   const sound=q('.transport > button[aria-pressed]:not(.sk-graphs)');
   check(sound,t('Sound','الصوت'));
   for(const input of all('.mechanics-fields .field input[type=range],.panel .field input[type=range]')){
    const field=input.closest('.field');
    if(input.id==='sk-lenses-distance'||getComputedStyle(field).display==='none')continue;
    const name=text(field.querySelector('label')).replace(/\s*★/g,'');
    const value=input.getAttribute('aria-valuetext')||text(field.querySelector('output'));
    slider(input,name,value);
   }
   const camera=all('.transport [data-cam]');
   if(camera.length&&m.fields.length<3)choices('.transport [data-cam]');
   for(const b of all('#strikeForkBtn,#markLoudBtn,#sprPhaseBtn,.mechanics-replay'))action(b);
   if(q('#strikeForkBtn'))m.fields=m.fields.slice(0,2);
   read('.readouts dt');
  }else if(hand){
   const labels={showVals:'Values',showEl:'Electrons',lines1:'Lines',vec1:'Arrows',sup1:'Forces',
    showField:'Field lines',tracks:'Tracks',model:'Nuclei',snd:'Clicks'};
   for(const [id,name] of Object.entries(labels))check(q('#'+id),name);
   const parts=all('.lp-hbar button');
   if(!m.checks.length)parts.forEach(b=>check(b));
   else m.more=parts.map(b=>['settings',text(b),click(b)]);
   choices('#emf button,#qsel button,#turns button,#metal button,#msel button,#helper button');
   const rheostat=q('#rheo');
   if(rheostat)slider(rheostat,'Rheostat',rheostat.value+' Ω');
   slider(q('#sB'),'Brightness',text(q('#oB')));
   slider(q('#sV'),'Voltage',text(q('#oV')));
   action(q('#flip'),'Flip magnet');action(q('#hStart'));
   if(!m.actions.length&&!m.fields.length&&!m.choices.length)m.actions.push({label:'Instructions',tool:'panel'});
  }else if(host.id==='shell'){
   check(q('#btnLbl'));
   if(all('#ctrlCard input[type=range]').length<3)choices('#ctrlCard .pills button');
   for(const s of all('#ctrlCard input[type=range]'))slider(s,s.getAttribute('aria-label')||text(s.labels[0]),s.getAttribute('aria-valuetext'));
   read('#readCard .klbl');
   m.resetLabel=text(reset);
  }else if(host.matches('.o3d')){
   check(q('#o3dH'),'Hydrogen');check(q('#o3dRot'),'Rotate',text(q('#o3dRot')).endsWith('on'));
   choices('#o3dBS,#o3dSF');action(q('#o3dBenz'));m.resetLabel=text(reset);
  }else if(host.id==='p-three'){
   check(q('#c3Lab'),'Ion labels');check(q('#t3Rot'),'Rotate',text(q('#t3Rot')).endsWith('on'));
   choices('[data-side]');m.resetLabel=text(reset);
   if(q('#t3Eq'))m.readings.push(['',text(q('#t3Eq'))]);
  }else if(practical){
   choices('.transport [data-cam]');
   m.actions.push({label:t('Lab steps','خطوات التجربة'),tool:'panel'});
   const step=text(q('#pr-desk h2'));
   if(step)m.readings.push([t('Step','الخطوة'),step]);
  }else{
   // Guided labs rebuild the panel when a material, preset or language changes.
   for(const s of all('.controls input[type=range]')){
    slider(s,text(s.labels?.[0]),s.getAttribute('aria-valuetext')||text(s.parentElement.querySelector('output')));
   }
   for(const b of all('.controls button[data-action^=branch],.controls button:has(.toggle-state)')){
    const label=text(b.firstElementChild?.matches('bdi')?b.firstElementChild:b).replace(/(On|Off|تشغيل|إيقاف)$/,'').trim();
    check(b,b.firstChild?.nodeType===3?b.firstChild.textContent.trim():label);
   }
   choices(q('.controls [data-action^=metal]')?'.controls [data-action^=metal]':'[data-action^=preset]');
   if(q('.controls .counter'))m.actions.push({label:t('Nucleons','النيوكليونات'),tool:'panel'});
   for(const b of all('.controls [data-action=restore],.controls [data-action=fault]'))action(b);
   read('.meters dt');
  }
  const split=q('.exp-stage.with-graph');
  if(split&&!q('.exp-model')?.hidden)m.checks.unshift({label:t('Graph','الرسم'),on:host.classList.contains('fc-split'),run:()=>host.classList.toggle('fc-split')});
  // Keep the compact row readable. All the other inputs remain in All controls.
  m.fields=m.fields.slice(0,m.choices.length?2:3);
  m.actions=m.actions.slice(0,Math.max(0,3-m.fields.length-Number(!!m.choices.length)));
  if(!m.choices.length&&!m.fields.length&&!m.actions.length)m.actions.push({label:t('Controls','التحكم'),tool:'panel'});
  return m;
 }
 window.FloatingLab.connect=host=>{
  if(!controllers.has(host))FloatingLab(host,controls);
  else controllers.get(host)();
 };
 window.FloatingLab.range=(label,source,value)=>({label,source,value,
  set(v){source.value=v;source.dispatchEvent(new Event('input',{bubbles:true}))}
 });
})();
