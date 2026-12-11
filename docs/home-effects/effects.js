// Loaded only by the review page, into its same-origin homepage frame.
(() => {
  const hero = document.querySelector('.hero');
  const background = document.querySelector('.home-bg');
  const pause = document.querySelector('#heroPause');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width:860px)');
  const layer = document.createElement('div');
  layer.className = 'ripple-layer';
  background.querySelector('.home-bg__par').append(layer);
  // Keep ripple textures separate from the glint canvas. Reuse three small sprites.
  const sprites = Array.from({length:3}, () => {
    const sprite = document.createElement('i');
    sprite.className = 'wave-sprite';
    layer.append(sprite);
    return sprite;
  });
  let slot = 0;
  function clearWaves() {
    for (const sprite of sprites) {
      for (const animation of sprite.getAnimations()) animation.cancel();
      sprite.classList.remove('ripple-front');
    }
  }
  let lastMouse = -Infinity;
  function ripple(event) {
    if (reduced.matches || background.classList.contains('is-still') || event.target.closest('button,a')) return;
    if (event.pointerType === 'mouse') {
      if (performance.now() - lastMouse < 400) return;
      lastMouse = performance.now();
    }
    const bounds = layer.getBoundingClientRect();
    // This overlay is in screen coordinates on both sides of the mirrored artwork.
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const sprite = sprites[slot];
    slot = (slot + 1) % sprites.length;
    for (const prior of sprite.getAnimations()) prior.cancel();
    sprite.classList.add('ripple-front');
    const position = 'translate(' + x + 'px,' + y + 'px) ';
    const wave = sprite.animate([
      {transform:position+'scale(.055)',opacity:.46},
      {transform:position+'scale(1)',opacity:0}
    ],{duration:1650,easing:'linear'});
    wave.onfinish = () => sprite.classList.remove('ripple-front');
  }
  hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') ripple(e); });
  // Click is only delivered for a completed tap, so a scrolling finger makes no wave.
  hero.addEventListener('click', e => { if (e.pointerType === 'touch' || e.pointerType === 'pen') ripple(e); });
  new MutationObserver(() => {
    if (background.classList.contains('is-still')) clearWaves();
  }).observe(background,{attributes:true,attributeFilter:['class']});
  function syncMotion() {
    if (reduced.matches) clearWaves();
    // The background pilot allows manual Play under reduced motion. This preview stays still.
    if (reduced.matches && pause.getAttribute('aria-pressed') !== 'true') pause.click();
    pause.disabled = reduced.matches;
  }
  reduced.addEventListener('change', syncMotion);
  syncMotion();

  const library = document.querySelector('#list');
  const revealed = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (revealed.has(target.src)) continue;
      revealed.add(target.src);
      if (reduced.matches) continue;
      const mask = document.createElement('i');
      mask.className = 'lens-opening';
      mask.addEventListener('animationend', () => mask.remove(), {once:true});
      target.parentElement.append(mask);
    }
  },{threshold:.35});
  function observePictures() {
    observer.disconnect();
    for (const img of library.querySelectorAll('.main img')) {
      if (!img.parentElement.matches('.lens-picture')) {
        const holder = document.createElement('span');
        holder.className = 'lens-picture';
        img.before(holder); holder.append(img);
      }
      if (!revealed.has(img.src)) observer.observe(img);
    }
  }
  observePictures();
  new MutationObserver(observePictures).observe(library,{childList:true});
  const list = document.querySelector('#topList');
  const windowEl = document.createElement('div');
  windowEl.className = 'ring-window'; list.before(windowEl); windowEl.append(list);
  const controls = document.createElement('div');
  controls.className = 'ring-tools'; windowEl.before(controls);
  const previous = document.createElement('button'), next = document.createElement('button');
  controls.append(previous,next);
  let position = 0;
  const rtl = () => document.documentElement.dir === 'rtl';
  function paint() {
    const cards = [...list.children];
    const step = (rtl() ? -360 : 360)/cards.length;
    const index = ((position%cards.length)+cards.length)%cards.length;
    previous.textContent = rtl()?'السابق':'Previous';
    next.textContent = rtl()?'التالي':'Next';
    list.style.setProperty('--rotation',(-position*step)+'deg');
    cards.forEach((card,i) => {
      card.style.setProperty('--angle',(i*step)+'deg');
      card.inert = !phone.matches && i !== index;
    });
  }
  function advance(by) {
    if (phone.matches) {
      const cards = [...list.children], centre = list.getBoundingClientRect().left+list.clientWidth/2;
      const nearest = cards.reduce((best,c,i) => {
        const rect = c.getBoundingClientRect(),d=Math.abs(rect.left+rect.width/2-centre);
        return d<best.d?{i,d}:best;
      },{i:0,d:Infinity}).i;
      cards[Math.max(0,Math.min(cards.length-1,nearest+by))].scrollIntoView({inline:'center',block:'nearest',behavior:reduced.matches?'instant':'smooth'});
    } else { position += by; paint(); }
  }
  previous.onclick = () => advance(-1); next.onclick = () => advance(1);
  document.querySelector('#top-labs').addEventListener('keydown',e=>{
    if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    if (list.contains(e.target)) next.focus({preventScroll:true});
    advance((e.key==='ArrowRight'?1:-1)*(rtl()?-1:1));
  });
  let start, dragged=false;
  windowEl.addEventListener('dragstart',e=>e.preventDefault());
  windowEl.addEventListener('pointerdown',e=>{dragged=false;if(!phone.matches&&e.button===0)start={x:e.clientX,y:e.clientY,id:e.pointerId};});
  windowEl.addEventListener('pointermove',e=>{
    if (!start || e.pointerId!==start.id) return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y;
    if(Math.abs(dy)>35 && Math.abs(dy)>Math.abs(dx)){start=null;return;}
    if(Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)){
      advance((dx<0?1:-1)*(rtl()?-1:1));dragged=true;start=null;
    }
  });
  windowEl.addEventListener('click',e=>{if(dragged){e.preventDefault();e.stopImmediatePropagation();dragged=false;}},true);
  for(const type of ['pointerup','pointercancel','blur'])window.addEventListener(type,()=>{start=null;});
  new MutationObserver(paint).observe(list,{childList:true});phone.addEventListener('change',paint);paint();
})();
