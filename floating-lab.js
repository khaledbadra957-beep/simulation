/* The canvas never changes size when a tool opens. The lab owns the values
   and the fullscreen lifecycle, including the dialog fallback. */
(() => {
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
  let ui,pop,dot,last,active='',clean=false,read=false,position,signature='',idle,frame,abort;
  const state=()=>model(host);
  const isOpen=()=>host.matches('.sk-expanded,.lab-wide');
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
     ['settings',t('All controls','كل الأدوات'),()=>open('panel')],
     ['view',t('View','العرض'),()=>open('view')],
     ['reset',t('Reset','إعادة الضبط'),m.reset],
     ['lang',t('العربية','English'),m.language],
     ['show',clean?t('Show tools','إظهار الأدوات'):t('Hide tools','إخفاء الأدوات'),hide],
     ['exit',t('Exit','خروج'),m.exit]
    ])pop.append(button(name,id,()=>{close(true);run();schedule()},true));
   }else if(key==='panel'||key==='view'){
    pop.append(el('strong','',key==='panel'?t('All controls','كل الأدوات'):t('View','العرض')),x);
    if(key==='panel')host.querySelector('.panel').scrollTop=0;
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
     const next=state().fields[+key].value;
     range.setAttribute('aria-valuetext',next);value.textContent=next;schedule();
    };
    pop.append(el('strong','',field.label),value,x,range);
   }
   place();(pop.querySelector('input')||pop.querySelector('button')).focus({preventScroll:true});
  }
  function hide(){
   close();clean=!clean;ui.classList.toggle('fc-clean',clean);
   awake();dot.focus({preventScroll:true});
  }
  function refresh(){
   if(!ui||!isOpen()||!ui.isConnected)return;
   const m=state(),t=m.t;
   const key=JSON.stringify([m.ar,m.checks.map(c=>c.label),m.fields.map(f=>f.label),m.choices.map(c=>c.label),!!m.pause]);
   if(signature!==key){
    signature=key;
    close();ui.lang=m.ar?'ar':'en';ui.dir=m.ar?'rtl':'ltr';
    const left=el('div','fc-group fc-left'),checks=el('div','fc-group fc-checks'),bottom=el('div','fc-group fc-bottom');
    left.append(button(t('Exit fullscreen','خروج من ملء الشاشة'),'exit',m.exit));
    if(m.pause){
     const b=button('','pause',()=>{m.pause();schedule()});b.classList.add('fc-pause');left.append(b);
    }
    m.checks.forEach(item=>{
     const b=button(item.label,null,()=>{item.run();schedule()});
     const box=el('span','fc-tick');box.append(icon('check'));b.prepend(box);
     if(item.color)b.style.setProperty('--ray',item.color);
     checks.append(b);
    });
    const right=el('div','fc-group fc-right'),values=el('div','fc-measure');
    const chart=button(t('Readings','القراءات'),'chart',()=>{read=!read;refresh()});
    const eye=button(t('Hide tools','إخفاء الأدوات'),'show',hide);eye.classList.add('fc-hide');right.append(chart,eye);
    if(m.choices.length){
     const b=button('',null,()=>open('choice',b));b.classList.add('fc-pick');b.append(icon('down'));bottom.append(b);
    }
    m.fields.forEach((f,i)=>{
     const b=button(f.label,null,()=>open(String(i),b));b.classList.add('fc-param');b.setAttribute('aria-expanded','false');
     const v=el('bdi','fc-value');v.dir='ltr';b.append(v);bottom.append(b);
    });
    dot=button(t('Tools · drag to move','الأدوات · اسحب للتحريك'),'more');dot.classList.add('fc-dot');
    dot.setAttribute('aria-expanded','false');movable();
    pop=el('div','fc-popup');pop.hidden=true;
    ui.replaceChildren(left,checks,right,bottom,dot,pop,values);place();
   }
   ui.querySelector('.fc-right button').setAttribute('aria-pressed',String(read));
   const values=ui.querySelector('.fc-measure');
   values.replaceChildren();
   if(read)for(const [name,value] of m.readings){
    const item=el('span','',name),n=el('bdi','',value);n.dir='ltr';item.append(n);values.append(item);
   }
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
    close();abort.abort();clearTimeout(idle);cancelAnimationFrame(frame);
    ui.remove();ui=null;signature='';host.classList.remove('fc-live');
    model.onExit?.(host);
    return;
   }
   if(ui?.isConnected){schedule();return}
   abort?.abort();abort=new AbortController();
   const signal=abort.signal;
   host.classList.add('fc-live');clean=false;signature='';
   ui=el('div','fc-ui');host.append(ui);
   refresh();
   host.addEventListener('pointerdown',e=>{
    if(active&&!ui.contains(e.target)&&!e.target.closest('.panel,.transport'))close();
   },{signal,capture:true});
   host.addEventListener('keydown',e=>{
    if(active&&e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true)}
   },{signal,capture:true});
   host.addEventListener('click',schedule,{signal});
   host.addEventListener('input',schedule,{signal});
   window.addEventListener('resize',place,{signal});
   ui.querySelector('button').focus({preventScroll:true});
   window.dispatchEvent(new Event('resize'));
  }
  controllers.set(host,sync);
  new MutationObserver(sync).observe(host,{attributeFilter:['class']});
  sync();
 };
 window.FloatingLab.range=(label,source,value)=>({label,source,value,
  set(v){source.value=v;source.dispatchEvent(new Event('input',{bubbles:true}))}
 });
})();
