/* sim-kit.js — one reusable engine for guided simulations (2D canvas or 3D three.js).
   A lab gives a SPEC: {params, elements, beats, module}; the kit builds the scene, the guided
   story (Back / Next / dots, then free explore), sliders, a "Right now" readout with units,
   clickable parts, play/pause/restart, sound on/off (short tones only, no music),
   English / عربي, light / dark, adaptive graphics, and for 3D three cameras:
   Observer (orbit the apparatus), Zoom in (slow flight down to the particles), Ride along (first person).
   If WebGL is missing it falls back to the module's 2D drawing.

   Module contract:
     init(P) -> state                         P = current slider values {id: number}
     step(dt, P, state, snd)                  advance the physics (dt in s)
     readout(state, P, L) -> [[label, value]] L = 'en' | 'ar'
     draw2d(ctx, view, theme, state, P, hi)   2D picture (also the fallback); view={w,h,k} (k > 1: Present mode); hi = highlighted part id
     three: { build(THREE, scene, state, theme, renderer), shadows: true (optional), look: {...} (optional, look3d.js dresses the scene), update(THREE, state, P, theme, hi, camMode),
              observer: {pos, look} or observer(state, P), zoom(state, P) -> {pos, look}, ride(state, P) -> {pos, look} }
     onParam(id, value, state, P)             optional: a slider moved by the user
     act(name, state, P)                      optional: a beat with act:"name" (e.g. put the cart at the bottom)
     hud(ctx, view, theme, state, P, L, hi)   optional: 2D overlay drawn on top of the scene (bars, labels)
   Beats: {label:{en,ar}, caption:{en,ar}, set:{paramId:value}, cam:'observer'|'zoom'|'ride', focus:'partId', play:bool}
*/
(function () {
  'use strict';
  var UI0 = {
    en: { story: 'Guided story', back: 'Back', next: 'Next', explore: 'Explore freely', restartStory: 'Start the story again',
      controls: 'Controls', now: 'Right now', parts: 'Parts', play: 'Play', pause: 'Pause', restart: 'Restart',
      sound: 'Sound', graphs: 'Graphs', on: 'on', off: 'off', lang: 'عربي', observer: 'Observer', zoom: 'Zoom in', ride: 'Ride along',
      camera: 'Camera', step: 'Scene', of: 'of', free: 'Free explore: move the sliders and the camera.',
      drag: 'Drag to look around. Arrow keys also work.', orbit: 'Drag to turn the view. Scroll to zoom.',
      no3d: 'No 3D on this device. You see the 2D view.' },
    ar: { story: 'القصة الموجَّهة', back: 'السابق', next: 'التالي', explore: 'استكشف بحرية', restartStory: 'ابدأ القصة من جديد',
      controls: 'التحكم', now: 'الآن', parts: 'الأجزاء', play: 'تشغيل', pause: 'إيقاف مؤقت', restart: 'إعادة',
      sound: 'الصوت', graphs: 'الرسوم', on: 'يعمل', off: 'متوقف', lang: 'English', observer: 'مراقب', zoom: 'تكبير', ride: 'رافِق الجسم',
      camera: 'الكاميرا', step: 'المشهد', of: 'من', free: 'استكشاف حر: حرّك المنزلقات والكاميرا.',
      drag: 'اسحب للنظر حولك. تعمل الأسهم أيضًا.', orbit: 'اسحب لتدوير المنظر. مرّر للتكبير.',
      no3d: 'لا يدعم هذا الجهاز العرض ثلاثي الأبعاد. ترى العرض ثنائي الأبعاد.' }
  };
  var CSS = '' +
    '.sk-quality-card{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);z-index:6;width:max-content;max-width:calc(100% - 24px);box-sizing:border-box;background:var(--surface,#fff);color:var(--ink);border:1px solid var(--line);border-radius:12px;padding:10px;box-shadow:0 2px 12px #0003}.sk-quality-card p{margin:0 0 8px}.sk-quality-card button+button{margin-inline-start:6px}' +
    '.sk-wrap .scene{touch-action:none;cursor:grab}.sk-wrap .scene.sk-drag{cursor:grabbing}.sk-wrap .scene.sk-tappable:not(.sk-drag){cursor:pointer}' +
    '.sk-cap{font:700 17px/1.3 var(--body);margin:0;color:var(--ink)}' +
    '.sk-capt{margin:0;font-size:15px;line-height:1.45;color:var(--ink);overflow-wrap:break-word}' +
    '.sk-dots{display:flex;gap:6px;align-items:center;flex-wrap:wrap}' +
    '.sk-dots button{width:14px!important;height:14px!important;min-width:14px!important;min-height:14px!important;padding:0;border-radius:50%;border:2px solid var(--accent);background:none;cursor:pointer}' +
    '.sk-dots button[aria-current="true"]{background:var(--accent)}' +
    '.sk-nav{display:flex;gap:8px;flex-wrap:wrap}' +
    '.sk-parts{display:flex;flex-wrap:wrap;gap:6px}' +
    '.sk-parts button{border:1.5px solid var(--line);background:var(--stage);color:var(--ink);border-radius:999px;padding:0 12px;min-height:36px;font:700 13.5px/1 var(--body);cursor:pointer}' +
    '.sk-parts button[aria-pressed="true"]{border-color:var(--accent);background:var(--accent);color:var(--on-accent,#fff)}' +
    '.sk-pnote{margin:0;font-size:14px;color:var(--muted);min-height:1.2em}' +
    '.sk-hint{position:absolute;left:10px;bottom:8px;font:600 12px var(--body);color:var(--muted);background:color-mix(in srgb,var(--stage) 80%,transparent);padding:3px 8px;border-radius:6px;pointer-events:none}' +
    '.sk-badge{position:absolute;right:10px;top:8px;font:700 12px var(--data);color:var(--muted);pointer-events:none}' +
    '.sk-badge:not(:empty){padding:3px 7px;border-radius:6px;color:var(--ink);background:color-mix(in srgb,var(--surface) 88%,transparent)}' +
    '.sk-wrap [dir="rtl"] .readouts dd,.sk-wrap [dir="rtl"] output{direction:ltr;unicode-bidi:isolate;text-align:right}' +
    '.sk-wrap [lang="ar"] .readouts dd,.sk-wrap [lang="ar"] .sk-step,.sk-wrap [lang="ar"] output{font-family:var(--body)}' +
    '.sk-wrap .readouts{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;margin:0}' +
    '.sk-wrap .readouts div{background:var(--stage);border:1px solid var(--line);border-radius:8px;padding:6px 8px}' +
    '.sk-wrap .readouts dt{font-size:12px;color:var(--muted)}.sk-wrap .readouts dd{margin:2px 0 0;font:700 15px var(--data);color:var(--ink)}';

  CSS += `
/* Keep the original scene, transport and panel mounted in both fullscreen modes. */
.sk-fs-dialog{inset:0;margin:0;border:0;padding:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:var(--bg);color:var(--ink);overflow:hidden}
.sk-fs-dialog::backdrop{background:var(--bg)}
html:has(.sk-fs-dialog[open]){overflow:hidden}
.sk-wrap .sk-fs-tools,.sk-wrap .sk-expand[hidden]{display:none!important}
html body .sk-wrap .scene .sk-expand{position:absolute;z-index:4;top:8px;left:8px;display:flex;align-items:center;justify-content:center;gap:7px;min-width:44px;min-height:44px;padding:7px 10px;background:var(--surface);color:var(--accent);border:1px solid var(--line);border-radius:10px;box-shadow:0 2px 5px #0001;cursor:pointer}
.sk-wrap .scene:has(.sk-expand:not([hidden])) .sk-badge{max-width:calc(100% - 106px)}
html body .screen.sk-wrap.sk-expanded{
 display:grid!important;grid-template-columns:minmax(0,1fr) clamp(320px,26vw,380px);grid-template-rows:auto minmax(0,1fr);
 grid-template-areas:"tools tools" "lab panel";gap:8px;box-sizing:border-box;margin:0;width:100%;height:100dvh;max-width:none;max-height:none;
 padding:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));
 background:var(--bg);color:var(--ink);overflow:hidden;direction:ltr}
html body .screen.sk-expanded>.sk-fs-tools{grid-area:tools;display:flex!important;align-items:center;gap:8px;min-width:0}
.sk-fs-tools .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;white-space:nowrap}
.sk-fs-tools .sk-fs-toggle{margin-inline-start:auto}
.sk-fs-tools .sk-fs-reset{color:var(--ink);border-color:var(--reset)}
.sk-fs-tools svg,.sk-expand svg{width:20px;height:20px;flex:none}
html body .screen.sk-expanded>.play{grid-area:lab;display:flex;flex-direction:column;min-height:0;min-width:0;width:auto;height:auto;overflow:hidden;gap:8px;margin:0}
html body .screen.sk-expanded>.play>.scene,html body .screen.sk-expanded>.play>.mb-split,html body .screen.sk-expanded .mb-split>.scene{
 flex:1 1 0!important;width:100%!important;height:auto!important;max-height:none!important;min-height:0!important;aspect-ratio:auto!important;margin:0!important}
html body .screen.sk-expanded>.panel:not(.mr-pane){grid-area:panel;width:auto;height:auto;max-height:none;min-height:0;min-width:0;overflow-y:auto;overscroll-behavior:contain;margin:0}
html body .screen.sk-expanded>.panel>.lg-help,html body .screen.sk-expanded .sk-expand,
html body .screen.sk-expanded .sk-quality-card,html body .screen.sk-expanded .transport>.sk-fs-play,
html body .screen.sk-expanded.sk-clean>.panel,html body .screen.sk-expanded.sk-clean>.play>:not(.scene,.mb-split),
html body .screen.sk-expanded.sk-clean .sk-hint{display:none!important}
html body .screen.sk-expanded.sk-clean{grid-template-columns:minmax(0,1fr);grid-template-areas:"tools" "lab"}
.sk-expanded .transport{flex:none;max-width:100%;overflow:auto;overscroll-behavior:contain}
.sk-expanded .panel :is(input[type=range],.btn,.sk-parts button),.sk-expanded .transport button{min-height:44px}
.sk-wrap .sk-expand:focus-visible,.sk-fs-tools .btn:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
@media(max-width:760px) and (orientation:portrait){
 html body .screen.sk-wrap.sk-expanded:not(.sk-clean){grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1.25fr) minmax(0,1fr);grid-template-areas:"tools" "lab" "panel"}
}
@media(max-width:760px),(max-height:560px){
 html body .screen.sk-expanded>.sk-fs-tools{gap:5px}
 html body .screen.sk-expanded .sk-fs-tools .btn{font-size:14px;min-width:44px;padding-inline:9px;gap:5px}
 html body .screen.sk-expanded .sk-fs-tools .sk-fs-exit span{display:none}
 html body .screen.sk-expanded .transport{display:flex;flex-flow:row nowrap;gap:5px;max-height:58px;overflow-x:auto;overflow-y:hidden;align-items:center;padding:2px 0}
 html body .screen.sk-expanded .transport>*{flex:none;width:auto}
 html body .screen.sk-expanded .transport button{width:auto;min-width:44px;padding-inline:8px;white-space:nowrap;font-size:14px}
}
@media(max-width:760px) and (orientation:landscape){html body .screen.sk-wrap.sk-expanded:not(.sk-clean){grid-template-columns:minmax(0,1fr) min(43vw,310px)}}
/* phone: the 2D / 3D button stands above the 3D picture, at the place it has in 2D, and hides nothing */
@media(max-width:600px){html body .screen:not(.sk-expanded,.lab-wide,.fs-on,.fc-room,:fullscreen) .scene.scene:has(>.sk-expand):has(>:is(.opt-bar,[class$="-view"])){overflow:visible!important;margin-top:54px}
 html body .screen:not(.sk-expanded,.lab-wide,.fs-on,.fc-room,:fullscreen) .scene.scene:has(>.sk-expand):has(>:is(.opt-bar,[class$="-view"]))>canvas{border-radius:inherit}
 html body .screen:not(.sk-expanded,.lab-wide,.fs-on,.fc-room,:fullscreen) .scene.scene:has(>.sk-expand):has(>:is(.opt-bar,[class$="-view"]))>.sk-expand{top:-54px!important;bottom:auto!important;inset-inline:auto 0!important}
 html body .screen:not(.sk-expanded,.lab-wide,.fs-on,.fc-room,:fullscreen) .scene.scene:has(>.sk-expand):has(>:is(.opt-bar,[class$="-view"]))>:is(.opt-bar,[class$="-view"]){top:-56px!important;bottom:auto!important;inset-inline:auto 52px!important;transform:none!important}
 html body .screen:not(.sk-expanded,.lab-wide,.fs-on,.fc-room,:fullscreen) .scene.scene:has(>.sk-expand):has(>.opt-bar.opt-bar)>.opt-bar{inset-inline:auto 0!important}
 html body .screen:not(.sk-expanded,.lab-wide,.fs-on,.fc-room,:fullscreen) .scene.scene:has(>.sk-expand):has(>.opt-bar.opt-bar)>.sk-expand{inset-inline:auto 106px!important}}
@media(max-width:355px){.sk-fs-tools .sk-fs-toggle svg{display:none}}

`;

  function el(tag, attrs, html) { var e = document.createElement(tag); if (attrs) for (var k in attrs) { if (k === 'class') e.className = attrs[k]; else e.setAttribute(k, attrs[k]); } if (html != null) e.innerHTML = html; return e; }
  function T(o, L) { return o == null ? '' : typeof o === 'string' ? o : (o[L] || o.en || ''); }
  /* The colours are read once and kept until the page changes its theme: reading them on every frame is slow. */
  var palette = null;
  new MutationObserver(function () { palette = null; }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { palette = null; });
  addEventListener('load', function () { palette = null; });
  function themeColors() { if (palette) return palette; var s = getComputedStyle(document.documentElement), C = {};
    ['stage', 'surface', 'ink', 'muted', 'line', 'grid', 'accent', 'brass', 'rose', 'ok', 'bad', 'a', 'b', 'hot', 'cold', 'solid', 'liq', 'gas', 'fill'].forEach(function (k) { C[k] = s.getPropertyValue('--' + k).trim(); });
    var t = document.documentElement.getAttribute('data-theme'); C.dark = t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; return (palette = C); }
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- sound: short tones only ---------- */
  function Sound() { var ctx = null, on = false;
    return { get on() { return on; }, set: function (v) { on = v; if (on && !ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { on = false; } } },
      blip: function (f, d, v) { if (!on || !ctx) return; var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f || 440;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v || .05, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + (d || .08)); o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + (d || .08) + .02); } }; }

  var threeWaiting = null;
  function loadThree(cb) { if (window.THREE) return cb(window.THREE);
    var c = document.createElement('canvas'), ok = false; try { ok = !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); } catch (e) {}
    if (!ok) return cb(null);
    // Several screens can ask at once; load three.js only once so every screen and the GLTF loader share one THREE.
    if (threeWaiting) return threeWaiting.push(cb); threeWaiting = [cb];
    var done = function (T) { var w = threeWaiting; threeWaiting = null; w.forEach(function (f) { f(T); }); };
    var s = document.createElement('script'); s.src = 'vendor/three.min.js'; s.onload = function () { done(window.THREE || null); }; s.onerror = function () { done(null); }; document.head.appendChild(s); }

  function preference(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, value);
    } catch (e) { /* Storage is optional on shared devices. */ }
  }
  var PRESENT = 1.65;   // Present mode: how much bigger the drawing gets (11 px words become 18 px)
  function pixelRatio(simple) { return simple ? 1 : Math.min(window.devicePixelRatio || 1, 1.5); }
  // Use presentation time for measurement, independently of the simulation clock.
  function frameMeter(onWindow) {
    var intervals = [], elapsed = 0;
    function reset() { intervals.length = 0; elapsed = 0; }
    return { reset: reset, add: function (ms) {
      if (!(ms > 0)) return;
      intervals.push(ms); elapsed += ms;
      if (elapsed < 3000) return;
      intervals.sort(function (a, b) { return a - b; });
      var mid = Math.floor(intervals.length / 2);
      var median = intervals.length % 2 ? intervals[mid] : (intervals[mid - 1] + intervals[mid]) / 2;
      reset(); onWindow(1000 / median);
    } };
  }
  var graphicsKey = 'simkit.graphics', graphicsMode = preference(graphicsKey);
  if (graphicsMode !== 'simple' && graphicsMode !== 'full') graphicsMode = 'auto';

  function mount(host, SPEC) {
    if (!document.getElementById('sk-css')) { var st = el('style', { id: 'sk-css' }); st.textContent = CSS; document.head.appendChild(st); }
    var L = SPEC.lang || 'en', M = SPEC.module, P = {}, beat = SPEC.beats && SPEC.beats.length ? 0 : -1, playing = true, hi = null, active = true;
    var UI = JSON.parse(JSON.stringify(UI0));
    if (SPEC.ui) ['en', 'ar'].forEach(function (l) { if (SPEC.ui[l]) for (var k in SPEC.ui[l]) if (SPEC.ui[l][k] !== undefined) UI[l][k] = SPEC.ui[l][k]; });
    if (window.matchMedia && matchMedia('(pointer:coarse)').matches) {   // a finger: no wheel and no arrow keys
      UI.en.orbit = UI.en.orbit.replace('Scroll to zoom', 'Pinch to zoom'); UI.ar.orbit = UI.ar.orbit.replace('مرّر للتكبير', 'باعد بين إصبعيك للتكبير');
      UI.en.drag = UI.en.drag.replace(' Arrow keys also work.', ''); UI.ar.drag = UI.ar.drag.replace(' تعمل الأسهم أيضًا.', ''); }
    /* In Arabic, wrap Latin and number runs ("15 m", "v = √(2gh)", "1.9 × 10⁻¹⁴ N", "[H₃O⁺]") in LTR isolates so they read correctly.
       A run keeps all its small digits and its sign. A bracket whose partner is outside the run stays outside too. */
    function iso(t) {
      if (L !== 'ar') return t;
      var put = function (m) { return m.replace(/^([ \u00a0]*)([^]*?)([ \u00a0.,=×÷–≈−+\-·\/→⇌:]*)$/, function (x, a, b, c) { return !b ? x : a + '\u2066' + (b.length < 28 ? b.replace(/ /g, '\u00a0') : b.replace(/([\d⁰¹²³⁴-⁹]) (?=[A-Za-z°%µ])/g, '$1\u00a0')) + '\u2069' + c; }); };
      return String(t).replace(/[\u2066-\u2069\u200e]/g, '').replace(/(?:[−+±×~≈|(\[]+(?=[A-Za-z0-9½¼√(\[\u0370-\u03ffµ−+])|[A-Za-z0-9½¼√\u0370-\u03ffµ])[A-Za-z0-9 \u00a0.,=×÷–≈−+±\-()\[\]√½¼·\/%°µ′_|→⇌²³¹\u0370-\u03ff\u2070-\u209c\u1d62-\u1d6a]*/g, function (m) {
        var open = [], cut = [], out = '', from = 0, k; for (k = 0; k < m.length; k++) { if (m[k] === '(' || m[k] === '[') open.push(k); else if (m[k] === ')' || m[k] === ']') { if (open.length) open.pop(); else cut.push(k); } }
        cut.concat(open).sort(function (a, b) { return a - b; }).forEach(function (c) { out += put(m.slice(from, c)) + m[c]; from = c + 1; }); return out + put(m.slice(from)); }); }
    (SPEC.params || []).forEach(function (p) { P[p.id] = p.value; });
    var state = M.init(P), snd = Sound(), has3d = !!M.three, use3d = false, camMode = SPEC.cam || 'observer';
    host.classList.add('sk-wrap');
    host.innerHTML = '<div class="play"><div class="scene"><canvas class="stage"></canvas><canvas class="sk-hud" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"></canvas><span class="sk-hint"></span><span class="sk-badge"></span></div><div class="transport"></div></div><aside class="panel"></aside>';
    var scene = host.querySelector('.scene'), cv = scene.querySelector('canvas.stage'), hud = scene.querySelector('.sk-hud'), hctx = null, hint = scene.querySelector('.sk-hint'), badge = scene.querySelector('.sk-badge');
    var bar = host.querySelector('.transport'), panel = host.querySelector('.panel');
    var flatCanvas = cv, glCanvas, loading3d = false, normalShadows = false;
    var viewKey = 'simkit.view.' + location.pathname + '.' + (SPEC.id || '');
    var viewChoice = preference(viewKey), simple = graphicsMode === 'simple';
    var inView = !window.IntersectionObserver, frameId = 0, last = 0;
    var meter = frameMeter(function (fps) {
      if (!simple && fps < 40) setSimple(true);
      else if (simple && use3d && fps < 25 && viewChoice !== '3d') card.hidden = false;
    });
    cv.setAttribute('aria-label', T(SPEC.alt, L) || T(SPEC.title, L));

    /* transport */
    var bPlay = el('button', { class: 'btn primary', type: 'button' }), bRe = el('button', { class: 'btn', type: 'button' }), grow = el('span', { class: 'grow' });
    var camSeg = el('div', { class: 'seg', role: 'group' }), bSnd = el('button', { class: 'btn', type: 'button', 'aria-pressed': 'false' }), bLang = el('button', { class: 'btn', type: 'button', lang: 'ar' }), hudOn = true, bGr = el('button', { class: 'btn', type: 'button', 'aria-pressed': 'true' });
    var bQuality = el('button', { class: 'btn sk-quality', type: 'button' });
    var bReturn = el('button', { class: 'btn', type: 'button' });
    var card = el('div', { class: 'sk-quality-card', role: 'group', hidden: '' });
    var question = el('p'), bFlat = el('button', { class: 'btn primary', type: 'button' }), bKeep = el('button', { class: 'btn', type: 'button' });
    card.append(question, bFlat, bKeep); scene.appendChild(card);
    ['pointerdown', 'pointerup', 'click', 'wheel', 'keydown'].forEach(function (event) {
      card.addEventListener(event, function (e) { e.stopPropagation(); });
    });
    bGr.classList.add('sk-graphs');
    bar.append(bPlay, bRe, grow, camSeg); if (M.hud) bar.append(bGr); bar.append(bQuality, bReturn, bSnd, bLang);
    bReturn.onclick = function () { viewChoice = ''; preference(viewKey, ''); want3d(); label(); };
    bQuality.onclick = function () {
      graphicsMode = { auto: 'simple', simple: 'full', full: 'auto' }[graphicsMode];
      preference(graphicsKey, graphicsMode);
      window.dispatchEvent(new Event('simkit-graphics'));
    };
    function setSimple(value) {
      simple = value;
      if (R3) { R3.setPixelRatio(pixelRatio(simple)); var sh = !simple && normalShadows;
        if (R3.shadowMap.enabled !== sh) { R3.shadowMap.enabled = sh; if (S3) S3.traverse(function (o) { if (o.material) [].concat(o.material).forEach(function (m) { m.needsUpdate = true; }); }); } }
    }
    window.addEventListener('simkit-graphics', function () {
      meter.reset(); card.hidden = true; setSimple(graphicsMode === 'simple'); label(); draw();
    });
    bFlat.onclick = function () {
      viewChoice = 'flat'; preference(viewKey, viewChoice); card.hidden = true;
      use3d = false; scene.replaceChild(flatCanvas, glCanvas); cv = flatCanvas;
      camSeg.hidden = true; label(); draw(); bReturn.focus();
    };
    bKeep.onclick = function () {
      viewChoice = '3d'; preference(viewKey, viewChoice); card.hidden = true; bQuality.focus();
    };
    ['observer', 'zoom', 'ride'].forEach(function (m) { var b = el('button', { type: 'button', 'data-cam': m, 'aria-pressed': String(m === camMode) }); b.onclick = function () { setCam(m, true); }; camSeg.appendChild(b); });
    camSeg.hidden = true;
    bPlay.onclick = function () { playing = !playing; label(); };
    bRe.onclick = function () { state = M.init(P); if (three) rebuild(); draw(); };
    bGr.onclick = function () { hudOn = !hudOn; bGr.setAttribute('aria-pressed', String(hudOn)); host.classList.toggle('sk-nohud', !hudOn); label(); draw(); };
    bSnd.onclick = function () { snd.set(!snd.on); bSnd.setAttribute('aria-pressed', String(snd.on)); label(); };
    bLang.onclick = function () { L = L === 'en' ? 'ar' : 'en'; renderPanel(); label(); };

    // Fullscreen the active lab so its existing controls and canvas share one state.
    function mountFullscreen() {
      const icon = path => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="'+path+'"/></svg>';
      const expand = el('button',{type:'button',class:'btn sk-expand'},icon('M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6')+'3D');
      const tools = el('div',{class:'sk-fs-tools'}), dialog = el('dialog',{class:'sk-fs-dialog'});
      const exit = el('button',{type:'button',class:'btn sk-fs-exit'},icon('M10 4v6H4M14 4v6h6M20 14h-6v6M4 14h6v6')+'<span></span>');
      const pause = el('button',{type:'button',class:'btn primary sk-fs-pause'});
      const reset = el('button',{type:'button',class:'btn sk-fs-reset'});
      const toggle = el('button',{type:'button',class:'btn sk-fs-toggle'},icon('M3 7h5m4 0h9M3 17h9m4 0h5M8 4v6h4V4zM12 14v6h4v-6z')+'<span></span>');
      let open = false, clean = false, scroll = 0, marker;
      tools.append(exit,pause,reset,toggle);
      host.prepend(tools); scene.append(expand); bPlay.classList.add('sk-fs-play');
      if (!panel.id) panel.id = host.id+'-controls';
      toggle.setAttribute('aria-controls',panel.id);
      function labels() {
        const ar=L==='ar';
        tools.lang=L; tools.dir=ar?'rtl':'ltr';
        expand.hidden=!use3d;
        expand.title=ar?'ملء الشاشة ثلاثي الأبعاد':'Full screen 3D';
        expand.setAttribute('aria-label',expand.title);
        dialog.setAttribute('aria-label',T(SPEC.title,L)||expand.title);
        exit.title=ar?'الخروج من ملء الشاشة':'Exit full screen';
        exit.setAttribute('aria-label',exit.title);
        exit.lastChild.textContent=ar?'خروج':'Exit';
        pause.textContent=playing?UI[L].pause:UI[L].play;
        reset.textContent=ar?'إعادة الضبط':'Reset';
        toggle.lastChild.textContent=ar?'التحكم':'Controls';
        toggle.setAttribute('aria-expanded',String(!clean));
        toggle.classList.toggle('primary',!clean);
      }
      function resize() {
        window.dispatchEvent(new Event('resize'));
        draw(0);
      }
      function sync() {
        const next = document.fullscreenElement===host || dialog.open;
        if (next===open) return;
        open=next; clean=false;
        if (open) {
          scroll=panel.scrollTop;
          card.hidden=true;
        } else if (marker) {
          marker.replaceWith(host); marker=null; dialog.remove();
        }
        host.classList.toggle('sk-expanded',open);
        host.classList.remove('sk-clean');
        labels();
        panel.scrollTop=open?0:scroll;
        (open?exit:expand).focus({preventScroll:true});
        if(open){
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
        resize();
      }
      expand.onpointerdown=e=>e.stopPropagation();
      expand.onkeydown=e=>e.stopPropagation();
      expand.onclick=async()=>{
        if (open || !use3d) return;
        if (document.fullscreenEnabled && host.requestFullscreen) {
          try { await host.requestFullscreen(); sync(); return; } catch (_) { /* Try the modal view. */ }
        }
        marker=document.createComment('Lab position');
        host.before(marker,dialog); dialog.append(host); dialog.showModal(); sync();
      };
      exit.onclick=()=>{ if (dialog.open) dialog.close(); else if(document.fullscreenElement===host) document.exitFullscreen(); };
      toggle.onclick=()=>{
        clean=!clean;host.classList.toggle('sk-clean',clean);labels();resize();
      };
      pause.onclick=()=>bPlay.click();
      reset.onclick=()=>{
        if (window.LAB && typeof LAB.reset==='function') LAB.reset();
        else if (SPEC.beats?.length) goBeat(0);
        else bRe.click();
        cam.az=.6; cam.el=.35; cam.dist=1; cam.yaw=cam.pitch=0;
        panel.scrollTop=0; draw(0);
      };
      dialog.addEventListener('close',sync);
      host.addEventListener('fullscreenchange',sync);
      host.addEventListener('keydown',e=>{
        if (!open || e.key!=='Tab' || dialog.open) return;
        const items=[...host.querySelectorAll('button,input,select,summary,a[href],[tabindex]')].filter(b=>!b.disabled && b.tabIndex>=0 && b.getClientRects().length);
        if (e.shiftKey && e.target===items[0]) {e.preventDefault();items.at(-1).focus();}
        else if (!e.shiftKey && e.target===items.at(-1)) {e.preventDefault();items[0].focus();}
      });
      labels();
      return labels;
    }
    const updateFullscreen = has3d && !SPEC.no3d && host.classList.contains("screen") ? mountFullscreen() : null;


    /* panel */
    var gStory, gCtl, gNow, gParts, capEl, captEl, dotsEl, bBack, bNext, bFree, nowEl, partsEl, pnote, sliders = {};
    function renderPanel() {
      panel.innerHTML = ''; panel.setAttribute('dir', L === 'ar' ? 'rtl' : 'ltr'); panel.setAttribute('lang', L);
      if (SPEC.beats && SPEC.beats.length) {
        gStory = el('section', { class: 'group' }); gStory.innerHTML = '<div class="gh"><h2></h2><span class="mono sk-step"></span></div><p class="sk-cap"></p><p class="sk-capt"></p><div class="sk-dots"></div><div class="sk-nav"></div>';
        gStory.querySelector('h2').textContent = UI[L].story; capEl = gStory.querySelector('.sk-cap'); captEl = gStory.querySelector('.sk-capt'); dotsEl = gStory.querySelector('.sk-dots');
        var nav = gStory.querySelector('.sk-nav'); bBack = el('button', { class: 'btn', type: 'button' }, UI[L].back); bNext = el('button', { class: 'btn primary', type: 'button' }, UI[L].next); bFree = el('button', { class: 'btn', type: 'button' });
        nav.append(bBack, bNext, bFree); bBack.onclick = function () { goBeat(beat - 1); }; bNext.onclick = function () { goBeat(beat + 1); };
        bFree.onclick = function () { if (beat < 0) goBeat(0); else { beat = -1; storyUI(); } };
        SPEC.beats.forEach(function (b, i) { var d = el('button', { type: 'button', 'aria-label': UI[L].step + ' ' + (i + 1) }); d.onclick = function () { goBeat(i); }; dotsEl.appendChild(d); });
        panel.appendChild(gStory);
      }
      gCtl = el('section', { class: 'group' }); gCtl.appendChild(el('h2', null, UI[L].controls));
      (SPEC.params || []).forEach(function (p) {
        var f = el('div', { class: 'field' }), id = 'sk-' + (SPEC.id || 'x') + '-' + p.id;
        f.innerHTML = '<div class="field-head"><label for="' + id + '"></label><output></output></div><input id="' + id + '" type="range" min="' + p.min + '" max="' + p.max + '" step="' + (p.step || 1) + '">';
        f.querySelector('label').textContent = T(p.label, L) + (p.hero ? ' ★' : ''); var inp = f.querySelector('input'), out = f.querySelector('output'); inp.value = P[p.id];
        inp.oninput = function () { P[p.id] = +inp.value; out.textContent = fmt(p); if (M.onParam) M.onParam(p.id, P[p.id], state, P); draw(); };
        sliders[p.id] = { inp: inp, out: out, p: p }; out.textContent = fmt(p); gCtl.appendChild(f); });
      if ((SPEC.params || []).length || !SPEC.panel) panel.appendChild(gCtl);
      gNow = el('section', { class: 'group' }); gNow.appendChild(el('h2', null, UI[L].now)); nowEl = el('dl', { class: 'readouts' }); gNow.appendChild(nowEl); panel.appendChild(gNow);
      if (SPEC.elements && SPEC.elements.length) {
        gParts = el('section', { class: 'group' }); gParts.appendChild(el('h2', null, UI[L].parts)); partsEl = el('div', { class: 'sk-parts' }); pnote = el('p', { class: 'sk-pnote' });
        SPEC.elements.forEach(function (e) { var b = el('button', { type: 'button', 'aria-pressed': String(hi === e.id) }); b.textContent = T(e.label, L);
          b.onclick = function () { hi = hi === e.id ? null : e.id; partsUI(); draw(); }; partsEl.appendChild(b); });
        gParts.append(partsEl, pnote); panel.appendChild(gParts); partsUI(); }
      storyUI(); readout();
      if (SPEC.panel) SPEC.panel(panel, L);   // a lab's own part of the panel, drawn again when the language changes (solve-kit.js)
    }
    /* The part that a slider changes, on the screen: stage-tags.js puts the slider's tag beside it. 3D view only.
       A lab says it with window.TAG_ON = { 'spec id': { 'slider id': place } }, and a place is
       'id of a 3D part' | [x, y, z] | a function (state, P, camera) that gives one of these, a mesh or null.
       The sign at the end of an id, or a 4th value, says the side of the tag: < left, > right, _ below, else above. */
    var seats = {}, SV = null;
    host.__tags = function (id) {
      var on = sliders[id] && ((window.TAG_ON || {})[SPEC.id] || {})[id], side = '', w = scene.clientWidth, h = scene.clientHeight, TH = three, o, i; if (!on || !use3d || !S3 || !C3 || !TH || !w || !sliders[id].out.isConnected) return null;
      if (typeof on === 'function') on = on(state, P, camMode); if (!on) return null; SV = SV || new TH.Vector3();
      if (Array.isArray(on)) { SV.set(on[0], on[1], on[2]).project(C3); if (SV.z > 1 || Math.abs(SV.x) > 1 || Math.abs(SV.y) > 1) return null; return [(SV.x + 1) / 2 * w, (1 - SV.y) / 2 * h, on[3] || '']; }
      if (typeof on === 'string') { if (/[<>_]$/.test(on)) { side = on.slice(-1); on = on.slice(0, -1); }
        o = seats[id]; if (!o || !o.g.parent) { o = null; S3.traverse(function (x) { if (!o && x.userData && x.userData.part === on && !(x.parent && x.parent.userData.part === on)) o = { g: x }; }); if (!o) return null; seats[id] = o; } }
      else { o = seats[id]; if (!o || o.g !== on) o = seats[id] = { g: on }; }
      for (var v = o.g; v; v = v.parent) if (!v.visible && v !== o.g) return null;
      var now = performance.now(); if (!o.b || now - o.t > 500) { o.b = new TH.Box3().setFromObject(o.g); o.t = now; o.p = o.g.getWorldPosition(new TH.Vector3()); if (o.b.isEmpty() || !isFinite(o.b.min.x)) { o.b = null; return null; } }
      var d = o.g.getWorldPosition(new TH.Vector3()).sub(o.p), x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (i = 0; i < 8; i++) { SV.set(i & 1 ? o.b.max.x : o.b.min.x, i & 2 ? o.b.max.y : o.b.min.y, i & 4 ? o.b.max.z : o.b.min.z).add(d).project(C3); if (SV.z > 1) return null; x0 = Math.min(x0, SV.x); x1 = Math.max(x1, SV.x); y0 = Math.min(y0, SV.y); y1 = Math.max(y1, SV.y); }
      if (x0 > 1 || x1 < -1 || y0 > 1 || y1 < -1) return null; var mx = (x0 + x1) / 2, my = (y0 + y1) / 2, X = side === '<' ? x0 : side === '>' ? x1 : mx, Y = side === '_' ? y0 : side ? my : y1;
      return [(X + 1) / 2 * w, (1 - Y) / 2 * h, side];
    };
    function fmt(p) { var v = P[p.id]; return p.fmt ? p.fmt(v, L) : (v + (p.unit ? ' ' + p.unit : '')); }
    function partsUI() { if (!partsEl) return; [].forEach.call(partsEl.children, function (b, i) { b.setAttribute('aria-pressed', String(SPEC.elements[i].id === hi)); });
      var e = SPEC.elements.find(function (x) { return x.id === hi; }); pnote.textContent = e ? T(e.note, L) : ''; }
    function storyUI() { if (!gStory) return; var free = beat < 0, b = free ? null : SPEC.beats[beat];
      gStory.querySelector('.sk-step').textContent = free ? '' : (UI[L].step + ' ' + (beat + 1) + ' ' + UI[L].of + ' ' + SPEC.beats.length);
      capEl.textContent = free ? UI[L].explore : iso(T(b.label, L)); captEl.textContent = free ? UI[L].free : iso(T(b.caption, L));
      [].forEach.call(dotsEl.children, function (d, i) { d.setAttribute('aria-current', String(i === beat)); });
      bBack.disabled = free || beat === 0; bNext.disabled = free || beat === SPEC.beats.length - 1; bFree.textContent = free ? UI[L].restartStory : UI[L].explore; }
    function goBeat(i) { if (!SPEC.beats) return; i = Math.max(0, Math.min(SPEC.beats.length - 1, i)); beat = i; var b = SPEC.beats[i];
      if (b.reset) { state = M.init(P); if (three) rebuild(); }
      if (b.set) for (var k in b.set) { P[k] = b.set[k]; if (sliders[k]) { sliders[k].inp.value = P[k]; sliders[k].out.textContent = fmt(sliders[k].p); } if (M.onParam) M.onParam(k, P[k], state, P); }
      if (b.act && M.act) M.act(b.act, state, P);
      if (b.play != null) { playing = b.play; label(); }
      hi = b.focus || null; partsUI(); if (b.cam && use3d) setCam(b.cam, false); storyUI(); draw(); }
    function readout() { var r = M.readout(state, P, L) || [], h = ''; r.forEach(function (x) { h += '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; });
      if (nowEl.__h !== h) { nowEl.innerHTML = h; nowEl.__h = h; } }
    function label() { lastRead = 0; if (updateFullscreen) updateFullscreen(); bPlay.textContent = playing ? UI[L].pause : UI[L].play; bRe.textContent = UI[L].restart; bSnd.textContent = UI[L].sound + ': ' + (snd.on ? UI[L].on : UI[L].off); bGr.textContent = UI[L].graphs + ': ' + (hudOn ? UI[L].on : UI[L].off);
      bLang.textContent = UI[L].lang; bLang.setAttribute('lang', L === 'en' ? 'ar' : 'en'); camSeg.setAttribute('aria-label', UI[L].camera);
      var arabic = L === 'ar', names = arabic ? {auto:'تلقائي',simple:'بسيط',full:'كامل'} : {auto:'Auto',simple:'Simple',full:'Full'};
      bQuality.textContent = (arabic ? 'الرسومات: ' : 'Graphics: ') + names[graphicsMode];
      card.dir = bQuality.dir = badge.dir = arabic ? 'rtl' : 'ltr';
      question.textContent = arabic ? 'هذا الجهاز بطيء. هل تريد التبديل إلى العرض المسطّح ثنائي الأبعاد؟' : 'This device is slow. Switch to the flat 2D view?';
      bFlat.textContent = arabic ? 'بدّل' : 'Switch'; bKeep.textContent = arabic ? 'أبقِ ثلاثي الأبعاد' : 'Keep 3D';
      bReturn.textContent = arabic ? 'العودة إلى العرض ثلاثي الأبعاد' : 'Return to 3D'; bReturn.hidden = viewChoice !== 'flat';
      cv.setAttribute('aria-label', T(SPEC.alt, L) || T(SPEC.title, L) || '');
      [].forEach.call(camSeg.children, function (b) { b.textContent = UI[L][b.dataset.cam]; });
      hint.textContent = use3d ? (camMode === 'ride' ? UI[L].drag : UI[L].orbit) : (has3d && three === false ? UI[L].no3d : ''); hint.hidden = !hint.textContent; }

    /* ---------- 2D ---------- */
    var ctx2 = null;
    /* Present mode (html.lg-present, a classroom screen): the drawing works in a smaller view and is drawn k times bigger,
       so words, lines and arrows grow together. The view stays at least 900 px wide: no lab falls back to its phone drawing.
       --sk-k makes the tap areas over the drawing follow (site.css); SimKit.viewScale(scene) is for drags. */
    function viewK(w, h) { var k = document.documentElement.classList.contains('lg-present') ? Math.max(1, Math.min(PRESENT, w / 900, h / 400)) : 1;
      if (scene.__k !== k) { scene.__k = k; scene.style.setProperty('--sk-k', k); } return k; }
    function fit2d() { var r = scene.getBoundingClientRect(), d = pixelRatio(simple), w = Math.max(10, Math.round(r.width)), h = Math.max(10, Math.round(r.height));
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      ctx2 = ctx2 || cv.getContext('2d'); var k = viewK(w, h); ctx2.setTransform(d * k, 0, 0, d * k, 0, 0); return { w: w / k, h: h / k, k: k }; }

    /* ---------- 3D ---------- */
    var three = null, R3, S3, C3, lookN = 0, cam = { az: .6, el: .35, dist: 1, yaw: 0, pitch: 0, from: null, to: null, t: 1 };
    function lookOpt() { return window.Look3D && Look3D.dress ? M.three.look || (Look3D.auto && M.three.look !== false ? {} : null) : null; }
    function rebuild() { if (!three) return; while (S3.children.length) S3.remove(S3.children[0]); var C = themeColors(); M.three.build(three, S3, state, C, R3);
      if (lookOpt()) { Look3D.dress(three, S3, R3, lookOpt(), C.dark); lookN = 0; } }   // opt-in realistic look (look3d.js)
    function want3d() {
      if (!has3d || SPEC.no3d || viewChoice === 'flat' || three === false || use3d || loading3d) return;
      if (R3) {
        scene.replaceChild(glCanvas, cv); cv = glCanvas; cv.__w = 0;
        use3d = true; camSeg.hidden = false; setCam(camMode, false, true); return;
      }
      loading3d = true; loadThree(init3d);
    }
    function init3d(TH) { loading3d = false; three = TH; if (!TH) { three = false; label(); return; }
      try { glCanvas = el('canvas', { class: 'stage' }); R3 = new TH.WebGLRenderer({ canvas: glCanvas, antialias: true, alpha: true }); }
      catch (e) { three = false; label(); return; }
      scene.replaceChild(glCanvas, cv); cv = glCanvas;
      if (M.three.shadows || lookOpt()) { R3.shadowMap.enabled = true; R3.shadowMap.type = TH.PCFSoftShadowMap; }   // opt-in soft shadows (look3d.js); Simple graphics turns them off
      normalShadows = R3.shadowMap.enabled;
      setSimple(simple); S3 = new TH.Scene(); C3 = new TH.PerspectiveCamera(50, 1, .05, 500);
      use3d = true; camSeg.hidden = false; rebuild(); setCam(camMode, false, true); bindDrag(); label(); }
    function camTarget(m) { var o = typeof M.three.observer === 'function' ? M.three.observer(state, P) : M.three.observer, t = m === 'zoom' ? M.three.zoom(state, P) : m === 'ride' ? M.three.ride(state, P) : o;
      if (m === 'observer') { var lk = o.look, dx = o.pos[0] - lk[0], dy = o.pos[1] - lk[1], dz = o.pos[2] - lk[2], r = Math.hypot(dx, dy, dz) * cam.dist;
        var az = Math.atan2(dx, dz) + cam.az - .6, elv = Math.asin(dy / Math.hypot(dx, dy, dz)) + cam.el - .35;
        elv = Math.max(-.2, Math.min(1.3, elv)); return { pos: [lk[0] + r * Math.cos(elv) * Math.sin(az), lk[1] + r * Math.sin(elv), lk[2] + r * Math.cos(elv) * Math.cos(az)], look: lk }; }
      if (m === 'ride') { var p = t.pos, d = [t.look[0] - p[0], t.look[1] - p[1], t.look[2] - p[2]], yaw = Math.atan2(d[0], d[2]) + cam.yaw, n = Math.hypot(d[0], d[1], d[2]) || 1;
        var pit = Math.asin(d[1] / n) + cam.pitch; pit = Math.max(-1.3, Math.min(1.3, pit)); return { pos: p, look: [p[0] + Math.cos(pit) * Math.sin(yaw), p[1] + Math.sin(pit), p[2] + Math.cos(pit) * Math.cos(yaw)] }; }
      return t; }
    function setCam(m, user, now) { var from = cam.cur || camTarget(camMode); camMode = m; if (user) beat = beat; cam.yaw = 0; cam.pitch = 0;
      [].forEach.call(camSeg.children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.cam === m)); });
      cam.from = { pos: from.pos.slice(), look: from.look.slice() }; cam.t = now || reduced ? 1 : 0; label(); }
    /* Tap a 3D part: a lab marks meshes with userData.part = 'id' and gives M.three.tap(id, state, P, info).
       A tap is a press and release that moves less than 5 px; a drag still turns the camera.
       id is null when the tap misses every part, so the lab can close its card. */
    var ray = null, hoverAt = 0, hoverLate = 0;
    function partAt(e) { if (!use3d || !S3 || !C3 || !three) return null; var TH = three, r = scene.getBoundingClientRect(); if (!r.width || !r.height) return null;
      ray = ray || new TH.Raycaster(); ray.setFromCamera(new TH.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), C3);
      var hits = ray.intersectObjects(S3.children, true);
      for (var i = 0; i < hits.length; i++) { var o = hits[i].object;
        // Thin lines and points catch taps far away from them, so they never count. Give a thin part an
        // invisible hit mesh with its own userData.part instead (an invisible mesh counts only then).
        if (o.isLine || o.isPoints || o.isSprite || (!o.visible && !(o.userData && o.userData.part))) continue;
        var up = o.parent, shown = true; while (up) { if (!up.visible) { shown = false; break; } up = up.parent; } if (!shown) continue;
        while (o && !(o.userData && o.userData.part)) o = o.parent; if (o) return { id: o.userData.part, object: o, point: hits[i].point }; }
      return null; }
    function bindDrag() { var down = null, start = null, fingers = {}, gap = 0;
      /* two fingers: move them apart to come closer, together to go back */
      function spread() { var k = Object.keys(fingers); return k.length === 2 ? Math.max(1, Math.hypot(fingers[k[0]].x - fingers[k[1]].x, fingers[k[0]].y - fingers[k[1]].y)) : 0; }
      scene.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'touch' || !use3d) return; fingers[e.pointerId] = { x: e.clientX, y: e.clientY }; gap = spread(); }, true);
      scene.addEventListener('pointermove', function (e) { if (!fingers[e.pointerId]) return; fingers[e.pointerId] = { x: e.clientX, y: e.clientY }; var g = spread(); if (!g) return;
        e.stopImmediatePropagation(); down = start = null; if (gap && camMode !== 'ride') { cam.dist = Math.max(.35, Math.min(2.2, cam.dist * gap / g)); draw(); } gap = g; }, true);
      ['pointerup', 'pointercancel'].forEach(function (k) { scene.addEventListener(k, function (e) { if (spread()) down = start = null; delete fingers[e.pointerId]; gap = 0; }, true); });
      scene.addEventListener('pointerdown', function (e) { if (!use3d || (M.ownsPointer && M.ownsPointer(state, P))) return; down = { x: e.clientX, y: e.clientY }; start = { x: e.clientX, y: e.clientY }; scene.classList.add('sk-drag'); try { scene.setPointerCapture(e.pointerId); } catch (x) {} });
      scene.addEventListener('pointerup', function (e) {
        if (!start || !M.three || !M.three.tap) { start = null; return; }
        var moved = Math.hypot(e.clientX - start.x, e.clientY - start.y); start = null;
        if (moved >= 5) return; var hit = partAt(e);
        M.three.tap(hit ? hit.id : null, state, P, { x: e.clientX, y: e.clientY, point: hit && hit.point, object: hit && hit.object, host: host, scene: scene, lang: L });
        draw(); });
      scene.addEventListener('pointermove', function (e) {
        if (!down && M.three && M.three.tap && e.pointerType === 'mouse') { var now = performance.now(), at = { clientX: e.clientX, clientY: e.clientY };
          clearTimeout(hoverLate); if (now - hoverAt > 90) { hoverAt = now; scene.classList.toggle('sk-tappable', !!partAt(at)); }
          else hoverLate = setTimeout(function () { scene.classList.toggle('sk-tappable', !!partAt(at)); }, 100); }
        if (!down) return; var dx = (e.clientX - down.x) / 200, dy = (e.clientY - down.y) / 200; down = { x: e.clientX, y: e.clientY };
        if (camMode === 'ride') { cam.yaw -= dx; cam.pitch -= dy; } else { cam.az -= dx; cam.el += dy; if (camMode === 'zoom') setCam('observer', true, true); } });
      ['pointerup', 'pointercancel'].forEach(function (k) { scene.addEventListener(k, function () { down = null; scene.classList.remove('sk-drag'); }); });
      scene.addEventListener('wheel', function (e) { if (!use3d || camMode === 'ride') return; e.preventDefault(); cam.dist = Math.max(.35, Math.min(2.2, cam.dist * (e.deltaY > 0 ? 1.08 : .93))); }, { passive: false });
      scene.tabIndex = 0; scene.addEventListener('keydown', function (e) { if (!use3d) return; var k = e.key, s = .06;
        if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown') { e.preventDefault();
          if (camMode === 'ride') { if (k === 'ArrowLeft') cam.yaw += s; if (k === 'ArrowRight') cam.yaw -= s; if (k === 'ArrowUp') cam.pitch += s; if (k === 'ArrowDown') cam.pitch -= s; }
          else { if (k === 'ArrowLeft') cam.az += s; if (k === 'ArrowRight') cam.az -= s; if (k === 'ArrowUp') cam.el += s; if (k === 'ArrowDown') cam.el -= s; } } }); }
    /* On a phone the labels in the 3D picture would be 6-7 px high. Make each one big enough to read. It grows away from the
       middle of the picture, stays inside it, and no two run into each other. */
    var LB, LS;
    function readable(w, h) { var L = [], i, j, n, a, b, big = w >= 900 && document.documentElement.classList.contains('lg-present'); LB = LB || new three.Vector3(); LS = LS || new three.Vector3();
      S3.traverseVisible(function (o) { var im = o.isSprite && o.material.map && o.material.map.image; if (!im || !(im.width >= im.height * 2.4)) return;
        var u = o.userData; if (u.fitY && Math.abs(o.scale.y - u.fitY) < 1e-6) { o.scale.x *= u.fitS / u.fitY; o.scale.y = u.fitS; } u.fitS = o.scale.y; u.fitY = 0;
        if (w >= 600 && !big) { o.center.set(.5, .5); return; } o.getWorldPosition(LB); o.getWorldScale(LS); LB.applyMatrix4(C3.matrixWorldInverse); if (LB.z > -C3.near) return;
        var t = String(u.txt || '').split(/#|rgb/)[0].length, need = (!t ? 26 : t < 7 ? 22 : t < 13 ? 26 : 32) * (big ? 1.6 : 1),   // the longer the words, the smaller the lab wrote them
          p = h / 2 * C3.projectionMatrix.elements[5] / -LB.z, y = LS.y * p, x = LS.x * p; LB.applyMatrix4(C3.projectionMatrix);
        u.fitD = u.fitD || 0; L.push({ o: o, u: u, d: 0, x: (LB.x + 1) * w / 2, y: (1 - LB.y) * h / 2, w: x * .94, h: y * .84, dx: Math.max(-1, Math.min(1, LB.x * 4)), dy: Math.max(-1, Math.min(1, -LB.y * 4)), f: Math.max(1, Math.min(2.4, need / y)) }); });
      function cx(a, f) { return a.x + a.dx * (f - 1) * a.w / 2; } function cy(a, f) { return a.y + a.dy * (f - 1) * a.h / 2 + (a.u.fitD || 0); }
      function hit(a, b, f, g) { return Math.abs(cx(a, f) - cx(b, g)) * 2 < a.w * f + b.w * g && Math.abs(cy(a, f) - cy(b, g)) * 2 < a.h * f + b.h * g; }
      for (n = 0; n < 12; n++) for (i = 0; i < L.length; i++) for (j = 0; j < i; j++) { a = L[i]; b = L[j]; if (hit(a, b, a.f, b.f) && !hit(a, b, 1, 1)) { a.f = Math.max(1, a.f * .93); b.f = Math.max(1, b.f * .93); } }
      for (i = 0; i < L.length; i++) for (j = 0; j < i; j++) { a = L[i]; b = L[j]; if (!hit(a, b, 1, 1)) continue;   // they lie on each other already: one up, one down
        if (a.y > b.y) { n = a; a = b; b = n; } n = Math.min(18, ((a.h * a.f + b.h * b.f) / 2 + 2 - (b.y - a.y)) / 2); if (n > 0) { a.d -= n; b.d += n; } }
      L.forEach(function (a) { a.u.fitD += (a.d - a.u.fitD) * .15; var f = a.u.fitF = a.u.fitF ? a.u.fitF + (a.f - a.u.fitF) * .2 : a.f, X = cx(a, f), Y = cy(a, f), W = a.w * f / 2 + 2, H = a.h * f / 2 + 2;
        if (f > 1.01) { a.o.scale.x *= f; a.o.scale.y *= f; a.u.fitY = a.o.scale.y; }
        if (a.x > 0 && a.x < w && a.y > 0 && a.y < h && W * 2 < w) {
          X = Math.max(W, Math.min(w - W, X)); Y = Math.max(H, Math.min(h - H, Y)); }
        a.o.center.set(.5 - (X - a.x) / (a.w / .94 * f), .5 + (Y - a.y) / (a.h / .84 * f)); }); }
    function draw3d(dt, colors) { var r = scene.getBoundingClientRect(), w = Math.max(10, r.width), h = Math.max(10, r.height);
      if (cv.__w !== w || cv.__h !== h) { R3.setSize(w, h, false); C3.aspect = w / h; C3.updateProjectionMatrix(); cv.__w = w; cv.__h = h; }
      // Fit a landscape bench in a portrait viewport. The optics cameras already fit their own bounds.
      const portrait = w < h && camMode === 'observer' && host.classList.contains('fc-live') &&
        !cv.hasAttribute('data-bench3d') && !location.pathname.endsWith('waveoptics-lab.html');
      if (portrait || C3.userData.fullscreenZoom != null) {
        const previous = C3.userData.fullscreenZoom ?? C3.zoom;
        if (portrait) C3.userData.fullscreenZoom = previous;
        else delete C3.userData.fullscreenZoom;
        const fit = portrait ? previous * w / h : previous;
        if (C3.zoom !== fit) { C3.zoom = fit; C3.updateProjectionMatrix(); }
      }
      var fv = M.three.fov ? M.three.fov(camMode) : 50; if (Math.abs(C3.fov - fv) > .1) { C3.fov += (fv - C3.fov) * Math.min(1, (dt || 1) * 2.5); C3.updateProjectionMatrix(); }
      M.three.update(three, state, P, colors, hi, camMode, simple);
      var tg = camTarget(camMode); if (cam.t < 1) { cam.t = Math.min(1, cam.t + dt / 1.8); var k = ease(cam.t), f = cam.from;
        tg = { pos: tg.pos.map(function (v, i) { return f.pos[i] + (v - f.pos[i]) * k; }), look: tg.look.map(function (v, i) { return f.look[i] + (v - f.look[i]) * k; }) }; }
      cam.cur = tg; C3.position.set(tg.pos[0], tg.pos[1], tg.pos[2]); C3.lookAt(tg.look[0], tg.look[1], tg.look[2]);
      if (lookOpt()) { if (lookN++ % 30 === 0) Look3D.tag(three, S3, R3, colors.dark);
        Look3D.follow(S3, tg.look, Math.hypot(tg.pos[0] - tg.look[0], tg.pos[1] - tg.look[1], tg.pos[2] - tg.look[2])); }
      C3.updateMatrixWorld(); S3.updateMatrixWorld(); readable(w, h);
      R3.render(S3, C3); }

    function visible() { return active && inView && !document.hidden; }
    /* The picture is drawn on every frame. The words and numbers beside it change at most 12 times a second (draw() without a time does both at once).
       A paused lab that nobody touches is drawn 10 times a second: this saves the battery of a phone. */
    var READ_MS = 80, REST_MS = 95, lastRead = 0, lastDraw = 0, lastUse = 0;
    ['pointerdown', 'pointermove', 'wheel', 'keydown', 'input', 'click'].forEach(function (e) { addEventListener(e, function () { lastUse = performance.now(); }, { capture: true, passive: true }); });
    function draw(dt) { if (!visible()) return; var colors = themeColors(), now = lastDraw = performance.now();
      if (use3d) draw3d(dt || 0, colors); else { var v = fit2d(); ctx2.clearRect(0, 0, v.w, v.h); M.draw2d(ctx2, v, colors, state, P, hi); }
      hud.hidden = !hudOn;
      if (M.hud && hudOn) { var r = scene.getBoundingClientRect(), dd = pixelRatio(simple), hw = Math.round(r.width), hh = Math.round(r.height);
        var pw = Math.round(hw * dd), ph = Math.round(hh * dd);
        if (hud.width !== pw || hud.height !== ph) { hud.width = pw; hud.height = ph; } hctx = hctx || hud.getContext('2d'); var k = viewK(hw, hh); hctx.setTransform(dd * k, 0, 0, dd * k, 0, 0); hctx.clearRect(0, 0, hw / k, hh / k);
        M.hud(hctx, { w: hw / k, h: hh / k, k: k }, colors, state, P, L, hi); }
      if (dt && now - lastRead < READ_MS) return; lastRead = now;
      var text = M.badge ? iso(M.badge(state, P, L)) : '';
      if (badge.textContent !== text) badge.textContent = text;
      readout(); }
    function schedule() {
      if (visible()) { if (!frameId) frameId = requestAnimationFrame(loop); }
      else { cancelAnimationFrame(frameId); frameId = last = 0; meter.reset(); }
    }
    function loop(t) {
      frameId = 0; if (!visible()) return;
      if (!last) lastUse = performance.now();
      var ms = last ? t - last : 0, dt = Math.min(.05, ms / 1000); last = t;
      if (!playing && cam.t >= 1 && performance.now() - lastUse > 1500 && performance.now() - lastDraw < REST_MS) return schedule();
      if (playing) {
        if (!host.classList.contains('sk-expanded') && graphicsMode !== 'full' && (!simple || (use3d && viewChoice !== '3d' && card.hidden))) meter.add(ms);
        M.step(dt, P, state, snd);
      } else meter.reset();
      if (M.sync) M.sync(state, P, function (k, v) { P[k] = v; if (sliders[k]) { sliders[k].inp.value = v; sliders[k].out.textContent = fmt(sliders[k].p); } });
      draw(dt); schedule();
    }
    renderPanel(); label();
    if (has3d && !SPEC.no3d) want3d(); else three = false;
    if (beat === 0) goBeat(0);
    if (window.IntersectionObserver) new IntersectionObserver(function (entries) {
      inView = entries[entries.length - 1].isIntersecting; schedule();
    }).observe(SPEC.observePlay ? host.querySelector('.play') : scene);
    document.addEventListener('visibilitychange', schedule); schedule();
    addEventListener('resize', function () { draw(0); });
    return { setActive: function (v) { active = v; schedule(); }, goBeat: goBeat, get state() { return state; }, get P() { return P; },
      setCam: function (m) { if (use3d) setCam(m, false); }, play: function (v) { playing = v !== false; label(); }, get playing() { return playing; }, get el() { return scene; }, get camera() { return use3d ? C3 : null; }, get camMode() { return camMode; }, get is3d() { return use3d; }, setLang: function (l) { L = l; renderPanel(); label(); } };
  }
  window.SimKit = { mount: mount, viewScale: function (scene) { return scene && scene.__k || 1; }, T: T, frameMeter: frameMeter, pixelRatio: pixelRatio, get graphicsMode() { return graphicsMode; } };
})();
