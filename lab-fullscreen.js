/* Fullscreen for labs with their own controls. Keep the live renderer, inputs
   and event handlers together, including when a preset rebuilds the panel. */
(() => {
 'use strict';
 const views = new WeakMap();
 const icon = path => '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="'+path+'"/></svg>';
 function button(name, path) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn lf-'+name;
  b.innerHTML = icon(path)+'<span></span>';
  b.onpointerdown = e => e.stopPropagation();
  b.onclick = e => e.stopPropagation();
  return b;
 }
 function create(host) {
  const enter = button('enter','M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6');
  const exit = button('exit','M10 4v6H4M14 4v6h6M20 14h-6v6M4 14h6v6');
  const toggle = button('controls','M3 7h5m4 0h9M3 17h9m4 0h5M8 4v6h4V4zM12 14v6h4v-6z');
  const tools = document.createElement('div'), modal = document.createElement('dialog');
  tools.className = 'lf-tools';
  modal.className = 'lf-dialog';
  tools.append(exit,toggle);
  let active = false, original, panel, scroll = 0;
  function labels() {
   const ar = (host.lang || panel?.lang || document.documentElement.lang) === 'ar';
   tools.lang = enter.lang = ar ? 'ar' : 'en';
   tools.dir = ar ? 'rtl' : 'ltr';
   enter.lastChild.textContent = '3D';
   enter.title = ar ? 'ملء الشاشة ثلاثي الأبعاد' : 'Full screen 3D';
   enter.setAttribute('aria-label',enter.title);
   modal.setAttribute('aria-label',enter.title);
   exit.lastChild.textContent = ar ? 'خروج' : 'Exit';
   exit.title = ar ? 'الخروج من ملء الشاشة' : 'Exit full screen';
   toggle.lastChild.textContent = ar ? 'التحكم' : 'Controls';
   toggle.setAttribute('aria-expanded',String(!host.classList.contains('lf-clean')));
  }
  function refresh() {
   window.dispatchEvent(new Event('resize'));
  }
  function sync() {
   const next = document.fullscreenElement === host || modal.open;
   if (next === active) return;
   active = next;
   if (active) scroll = panel.scrollTop;
   else if (original) {
    original.replaceWith(host);
    original = null;
    modal.remove();
   }
   host.classList.toggle('lab-wide',active);
   host.classList.remove('lf-clean');
   labels();
   panel.scrollTop = active ? 0 : scroll;
   (active ? exit : enter).focus({preventScroll:true});
   if(active){
    const connect=()=>window.FloatingLab?.connect(host);
    if(window.FloatingLab)connect();
    else{
      let script=document.querySelector('script[src="floating-lab.js"]');
      if(!script){
        script=document.createElement('script');script.src='floating-lab.js';
        script.onerror=()=>script.remove();document.head.append(script);
      }
      script.addEventListener('load',connect,{once:true});
    }
  }
   refresh();
  }
  enter.addEventListener('click',async () => {
   if (active) return;
   if (document.fullscreenEnabled && host.requestFullscreen) {
    try { await host.requestFullscreen(); sync(); return; }
    catch { /* Some browsers only support fullscreen video. */ }
   }
   original = document.createComment('Lab position');
   host.before(original,modal);
   modal.append(host);
   modal.showModal();
   sync();
  });
  exit.addEventListener('click',() => {
   if (modal.open) modal.close();
   else if (document.fullscreenElement === host) document.exitFullscreen();
  });
  toggle.addEventListener('click',() => {
   host.classList.toggle('lf-clean');
   labels();
   refresh();
  });
  host.addEventListener('fullscreenchange',sync);
  modal.addEventListener('close',sync);
  host.addEventListener('keydown',e => {
   if (!active || modal.open || e.key !== 'Tab') return;
   const focusable = [...host.querySelectorAll('button,select,input,textarea,summary,a[href],[tabindex]')]
    .filter(b => !b.disabled && b.tabIndex >= 0 && b.getClientRects().length);
   if (e.shiftKey && e.target === focusable[0]) { e.preventDefault(); focusable.at(-1).focus(); }
   else if (!e.shiftKey && e.target === focusable.at(-1)) { e.preventDefault(); focusable[0].focus(); }
  });
  const observer = new MutationObserver(labels);
  return (anchor, controls) => {
   panel = controls;
   observer.disconnect();
   for (const target of [host,panel,document.documentElement]) observer.observe(target,{attributeFilter:['lang']});
   anchor.append(enter);
   host.prepend(tools);
   if(active)queueMicrotask(()=>window.FloatingLab?.connect(host));
   labels();
  };
 }
 window.LabFullscreen = (host,anchor,controls=host.querySelector('.panel')) => {
  if (!views.has(host)) views.set(host,create(host));
  views.get(host)(anchor,controls);
 };
})();
