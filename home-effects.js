/* Homepage interactions. The library and all six Top labs are usable before enhancement. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('.hero');
  const background = document.querySelector('.home-bg');
  const waves = [];
  let slot = 0;
  let lastMouse = -Infinity;

  function ripple(event) {
    if (reduced.matches || background.classList.contains('is-still') ||
        event.target.closest('button, a, input')) return;
    if (event.pointerType === 'mouse') {
      if (event.timeStamp - lastMouse < 400) return;
      lastMouse = event.timeStamp;
    }
    const bounds = background.getBoundingClientRect();
    const origin = `translate(${event.clientX - bounds.left}px, ${event.clientY - bounds.top}px)`;
    // Allocate on demand. An idle wave is transparent and has no animation clock.
    if (!waves[slot]) {
      const sprite = document.createElement('i');
      sprite.className = 'hero-wave';
      background.append(sprite);
      waves[slot] = sprite;
    }
    const sprite = waves[slot];
    slot = (slot + 1) % 3;
    for (const previous of sprite.getAnimations()) previous.cancel();
    sprite.animate([
      {transform: origin + ' scale(.055)', opacity: .46},
      {transform: origin + ' scale(1)', opacity: 0}
    ], {duration: 1650, easing: 'linear'});
  }
  hero.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse') ripple(event);
  }, {passive: true});
  hero.addEventListener('click', event => {
    if (event.pointerType === 'touch' || event.pointerType === 'pen') ripple(event);
  });
  function stopWaves() {
    if (!reduced.matches && !background.classList.contains('is-still')) return;
    for (const sprite of waves) {
      for (const animation of sprite.getAnimations()) animation.cancel();
    }
  }
  new MutationObserver(stopWaves).observe(background, {attributes: true, attributeFilter: ['class']});
  reduced.addEventListener('change', stopWaves);

  const library = document.querySelector('#list');
  const revealed = new Set();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting || !target.isConnected || !target.naturalWidth) continue;
        observer.unobserve(target);
        if (revealed.has(target.src)) continue;
        revealed.add(target.src);
        if (!reduced.matches) target.classList.add('lens-reveal');
      }
    }, {threshold: .35});
    function observePictures() {
      observer.disconnect();
      for (const image of library.querySelectorAll('.main img')) {
        if (image.complete && image.naturalWidth && !revealed.has(image.src)) observer.observe(image);
      }
    }
    library.addEventListener('load', event => {
      const image = event.target;
      if (image.matches('.main img') && !revealed.has(image.src)) observer.observe(image);
    }, true);
    observePictures();
    new MutationObserver(observePictures).observe(library, {childList: true});
  }

  const section = document.querySelector('#top-labs');
  const list = section.querySelector('#topList');
  const frame = section.querySelector('.ring-window');
  const controls = section.querySelector('.ring-tools');
  const [previous, next] = controls.querySelectorAll('button');
  const status = controls.querySelector('[role=status]');
  const narrow = matchMedia('(max-width: 860px)');
  const direction = () => document.documentElement.dir === 'rtl' ? -1 : 1;
  let position = 0;

  function paint() {
    const cards = Array.from(list.children);
    if (!cards.length) return;
    const step = direction() * 360 / cards.length;
    const selected = ((position % cards.length) + cards.length) % cards.length;
    list.style.setProperty('--rotation', -position * step + 'deg');
    cards.forEach((card, i) => {
      card.style.setProperty('--angle', i * step + 'deg');
      card.inert = !narrow.matches && i !== selected;
    });
    status.textContent = narrow.matches ? '' : cards[selected].querySelector('h3').textContent;
  }
  function advance(by) {
    if (!narrow.matches) {
      position += by;
      paint();
      return;
    }
    const cards = Array.from(list.children);
    const centre = list.getBoundingClientRect().left + list.clientWidth / 2;
    const offsets = cards.map(card => {
      const rect = card.getBoundingClientRect();
      return rect.left + rect.width / 2 - centre;
    });
    const nearest = offsets.reduce((best, offset, i) =>
      Math.abs(offset) < Math.abs(offsets[best]) ? i : best, 0);
    const target = Math.max(0, Math.min(cards.length - 1, nearest + by));
    list.scrollBy({left: offsets[target], behavior: reduced.matches ? 'instant' : 'smooth'});
    status.textContent = cards[target].querySelector('h3').textContent;
  }
  previous.onclick = () => advance(-1);
  next.onclick = () => advance(1);
  section.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const by = (event.key === 'ArrowRight' ? 1 : -1) * direction();
    if (list.contains(event.target)) (by > 0 ? next : previous).focus({preventScroll: true});
    advance(by);
  });
  let start = null;
  let dragged = false;
  frame.addEventListener('dragstart', event => {
    if (!narrow.matches) event.preventDefault();
  });
  frame.addEventListener('pointerdown', event => {
    dragged = false;
    if (!narrow.matches && event.isPrimary && event.button === 0) {
      start = {x: event.clientX, y: event.clientY, id: event.pointerId};
    }
  });
  frame.addEventListener('pointermove', event => {
    if (!start || event.pointerId !== start.id) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dy) > 35 && Math.abs(dy) > Math.abs(dx)) start = null;
    else if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
      start = null;
      dragged = true;
      advance((dx < 0 ? 1 : -1) * direction());
    }
  });
  frame.addEventListener('click', event => {
    if (!dragged || !event.detail) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    dragged = false;
  }, true);
  for (const type of ['pointerup', 'pointercancel', 'blur']) {
    window.addEventListener(type, () => { start = null; });
  }
  document.addEventListener('site-lang', paint);
  narrow.addEventListener('change', paint);
  paint();
  controls.hidden = false;
  section.classList.add('ring-ready');
})();
