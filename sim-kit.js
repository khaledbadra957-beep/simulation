/* sim-kit.js — one reusable engine for guided simulations (2D canvas or 3D three.js).
   A lab gives a SPEC: {params, elements, beats, module}; the kit builds the scene, the guided
   story (Back / Next / dots, then free explore), sliders, a "Right now" readout with units,
   clickable parts, play/pause/restart, sound on/off (short tones only, no music),
   English / عربي, light / dark, a 2× canvas, and for 3D three cameras:
   Observer (orbit the apparatus), Zoom in (slow flight down to the particles), Ride along (first person).
   If WebGL is missing it falls back to the module's 2D drawing.

   Module contract:
     init(P) -> state                         P = current slider values {id: number}
     step(dt, P, state, snd)                  advance the physics (dt in s)
     readout(state, P, L) -> [[label, value]] L = 'en' | 'ar'
     draw2d(ctx, view, theme, state, P, hi)   2D picture (also the fallback); view={w,h}; hi = highlighted part id
     three: { build(THREE, scene, state, theme), update(THREE, state, P, theme, hi, camMode),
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
      no3d: '3D is not available on this device, so you see the 2D view.' },
    ar: { story: 'القصة الموجَّهة', back: 'السابق', next: 'التالي', explore: 'استكشف بحرية', restartStory: 'ابدأ القصة من جديد',
      controls: 'التحكم', now: 'الآن', parts: 'الأجزاء', play: 'تشغيل', pause: 'إيقاف مؤقت', restart: 'إعادة',
      sound: 'الصوت', graphs: 'الرسوم', on: 'يعمل', off: 'متوقف', lang: 'English', observer: 'مراقب', zoom: 'تكبير', ride: 'رافِق الجسم',
      camera: 'الكاميرا', step: 'المشهد', of: 'من', free: 'استكشاف حر: حرّك المنزلقات والكاميرا.',
      drag: 'اسحب للنظر حولك. تعمل الأسهم أيضًا.', orbit: 'اسحب لتدوير المنظر. مرّر للتكبير.',
      no3d: 'العرض ثلاثي الأبعاد غير متاح على هذا الجهاز، لذلك ترى العرض ثنائي الأبعاد.' }
  };
  var CSS = '' +
    '.sk-wrap .scene{touch-action:none;cursor:grab}.sk-wrap .scene.sk-drag{cursor:grabbing}' +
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
    '.sk-wrap [dir="rtl"] .readouts dd,.sk-wrap [dir="rtl"] output{direction:ltr;unicode-bidi:isolate;text-align:right}' +
    '.sk-wrap [lang="ar"] .readouts dd,.sk-wrap [lang="ar"] .sk-step,.sk-wrap [lang="ar"] output{font-family:var(--body)}' +
    '.sk-wrap .readouts{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;margin:0}' +
    '.sk-wrap .readouts div{background:var(--stage);border:1px solid var(--line);border-radius:8px;padding:6px 8px}' +
    '.sk-wrap .readouts dt{font-size:12px;color:var(--muted)}.sk-wrap .readouts dd{margin:2px 0 0;font:700 15px var(--data);color:var(--ink)}';

  function el(tag, attrs, html) { var e = document.createElement(tag); if (attrs) for (var k in attrs) { if (k === 'class') e.className = attrs[k]; else e.setAttribute(k, attrs[k]); } if (html != null) e.innerHTML = html; return e; }
  function T(o, L) { return o == null ? '' : typeof o === 'string' ? o : (o[L] || o.en || ''); }
  function themeColors() { var s = getComputedStyle(document.documentElement), C = {};
    ['stage', 'surface', 'ink', 'muted', 'line', 'grid', 'accent', 'brass', 'rose', 'ok', 'bad', 'a', 'b', 'hot', 'cold', 'solid', 'liq', 'gas', 'fill'].forEach(function (k) { C[k] = s.getPropertyValue('--' + k).trim(); });
    var t = document.documentElement.getAttribute('data-theme'); C.dark = t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; return C; }
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- sound: short tones only ---------- */
  function Sound() { var ctx = null, on = false;
    return { get on() { return on; }, set: function (v) { on = v; if (on && !ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { on = false; } } },
      blip: function (f, d, v) { if (!on || !ctx) return; var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f || 440;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v || .05, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + (d || .08)); o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + (d || .08) + .02); } }; }

  function loadThree(cb) { if (window.THREE) return cb(window.THREE);
    var c = document.createElement('canvas'), ok = false; try { ok = !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); } catch (e) {}
    if (!ok) return cb(null);
    var s = document.createElement('script'); s.src = 'vendor/three.min.js'; s.onload = function () { cb(window.THREE || null); }; s.onerror = function () { cb(null); }; document.head.appendChild(s); }

  function mount(host, SPEC) {
    if (!document.getElementById('sk-css')) { var st = el('style', { id: 'sk-css' }); st.textContent = CSS; document.head.appendChild(st); }
    var L = SPEC.lang || 'en', M = SPEC.module, P = {}, beat = SPEC.beats && SPEC.beats.length ? 0 : -1, playing = true, hi = null, active = true;
    var UI = JSON.parse(JSON.stringify(UI0));
    if (SPEC.ui) ['en', 'ar'].forEach(function (l) { if (SPEC.ui[l]) for (var k in SPEC.ui[l]) UI[l][k] = SPEC.ui[l][k]; });
    /* In Arabic, wrap Latin and number runs ("15 m", "v = √(2gh)") in LTR isolates so they read correctly. */
    function iso(t) { return L === 'ar' ? String(t).replace(/[A-Za-z0-9½√(μΔθφΣπλ][A-Za-z0-9 .,=×÷–≈−+\-()√²³½·\/%°μΔθφΣπλₖₛ⁻¹₀₁₂₃′]*[A-Za-z0-9)²³¹%°μθφπλₖₛ₀₁₂₃′]|[A-Za-z0-9μθφπλ]/g, function (m) { return '\u2066' + m.replace(/ /g, '\u00a0') + '\u2069'; }) : t; }
    (SPEC.params || []).forEach(function (p) { P[p.id] = p.value; });
    var state = M.init(P), snd = Sound(), has3d = !!M.three, use3d = false, camMode = SPEC.cam || 'observer';
    host.classList.add('sk-wrap');
    host.innerHTML = '<div class="play"><div class="scene"><canvas class="stage"></canvas><canvas class="sk-hud" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"></canvas><span class="sk-hint"></span><span class="sk-badge"></span></div><div class="transport"></div></div><aside class="panel"></aside>';
    var scene = host.querySelector('.scene'), cv = scene.querySelector('canvas.stage'), hud = scene.querySelector('.sk-hud'), hctx = null, hint = scene.querySelector('.sk-hint'), badge = scene.querySelector('.sk-badge');
    var bar = host.querySelector('.transport'), panel = host.querySelector('.panel');
    cv.setAttribute('aria-label', T(SPEC.alt, L) || T(SPEC.title, L));

    /* transport */
    var bPlay = el('button', { class: 'btn primary', type: 'button' }), bRe = el('button', { class: 'btn', type: 'button' }), grow = el('span', { class: 'grow' });
    var camSeg = el('div', { class: 'seg', role: 'group' }), bSnd = el('button', { class: 'btn', type: 'button', 'aria-pressed': 'false' }), bLang = el('button', { class: 'btn', type: 'button', lang: 'ar' }), hudOn = true, bGr = el('button', { class: 'btn', type: 'button', 'aria-pressed': 'true' });
    bar.append(bPlay, bRe, grow, camSeg); if (M.hud) bar.append(bGr); bar.append(bSnd, bLang);
    ['observer', 'zoom', 'ride'].forEach(function (m) { var b = el('button', { type: 'button', 'data-cam': m, 'aria-pressed': String(m === camMode) }); b.onclick = function () { setCam(m, true); }; camSeg.appendChild(b); });
    camSeg.hidden = true;
    bPlay.onclick = function () { playing = !playing; label(); };
    bRe.onclick = function () { state = M.init(P); if (three) rebuild(); draw(); };
    bGr.onclick = function () { hudOn = !hudOn; bGr.setAttribute('aria-pressed', String(hudOn)); host.classList.toggle('sk-nohud', !hudOn); label(); draw(); };
    bSnd.onclick = function () { snd.set(!snd.on); bSnd.setAttribute('aria-pressed', String(snd.on)); label(); };
    bLang.onclick = function () { L = L === 'en' ? 'ar' : 'en'; renderPanel(); label(); };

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
      panel.appendChild(gCtl);
      gNow = el('section', { class: 'group' }); gNow.appendChild(el('h2', null, UI[L].now)); nowEl = el('dl', { class: 'readouts' }); gNow.appendChild(nowEl); panel.appendChild(gNow);
      if (SPEC.elements && SPEC.elements.length) {
        gParts = el('section', { class: 'group' }); gParts.appendChild(el('h2', null, UI[L].parts)); partsEl = el('div', { class: 'sk-parts' }); pnote = el('p', { class: 'sk-pnote' });
        SPEC.elements.forEach(function (e) { var b = el('button', { type: 'button', 'aria-pressed': String(hi === e.id) }); b.textContent = T(e.label, L);
          b.onclick = function () { hi = hi === e.id ? null : e.id; partsUI(); draw(); }; partsEl.appendChild(b); });
        gParts.append(partsEl, pnote); panel.appendChild(gParts); partsUI(); }
      storyUI(); readout();
    }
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
    function label() { bPlay.textContent = playing ? UI[L].pause : UI[L].play; bRe.textContent = UI[L].restart; bSnd.textContent = UI[L].sound + ': ' + (snd.on ? UI[L].on : UI[L].off); bGr.textContent = UI[L].graphs + ': ' + (hudOn ? UI[L].on : UI[L].off);
      bLang.textContent = UI[L].lang; bLang.setAttribute('lang', L === 'en' ? 'ar' : 'en'); camSeg.setAttribute('aria-label', UI[L].camera);
      [].forEach.call(camSeg.children, function (b) { b.textContent = UI[L][b.dataset.cam]; });
      hint.textContent = use3d ? (camMode === 'ride' ? UI[L].drag : UI[L].orbit) : (has3d && three === false ? UI[L].no3d : ''); hint.hidden = !hint.textContent; }

    /* ---------- 2D ---------- */
    var ctx2 = null;
    function fit2d() { var r = scene.getBoundingClientRect(), d = Math.max(2, window.devicePixelRatio || 1), w = Math.max(10, Math.round(r.width)), h = Math.max(10, Math.round(r.height));
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      ctx2 = ctx2 || cv.getContext('2d'); ctx2.setTransform(d, 0, 0, d, 0, 0); return { w: w, h: h }; }

    /* ---------- 3D ---------- */
    var three = null, R3, S3, C3, cam = { az: .6, el: .35, dist: 1, yaw: 0, pitch: 0, from: null, to: null, t: 1 };
    function rebuild() { if (!three) return; while (S3.children.length) S3.remove(S3.children[0]); M.three.build(three, S3, state, themeColors()); }
    function init3d(TH) { three = TH; if (!TH) { three = false; label(); return; }
      try { var c3 = el('canvas', { class: 'stage' }); scene.replaceChild(c3, cv); cv = c3; R3 = new TH.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); }
      catch (e) { three = false; label(); return; }
      R3.setPixelRatio(Math.max(2, window.devicePixelRatio || 1)); S3 = new TH.Scene(); C3 = new TH.PerspectiveCamera(50, 1, .05, 500);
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
    function bindDrag() { var down = null;
      scene.addEventListener('pointerdown', function (e) { if (M.ownsPointer && M.ownsPointer(state, P)) return; down = { x: e.clientX, y: e.clientY }; scene.classList.add('sk-drag'); try { scene.setPointerCapture(e.pointerId); } catch (x) {} });
      scene.addEventListener('pointermove', function (e) { if (!down) return; var dx = (e.clientX - down.x) / 200, dy = (e.clientY - down.y) / 200; down = { x: e.clientX, y: e.clientY };
        if (camMode === 'ride') { cam.yaw -= dx; cam.pitch -= dy; } else { cam.az -= dx; cam.el += dy; if (camMode === 'zoom') setCam('observer', true, true); } });
      ['pointerup', 'pointercancel'].forEach(function (k) { scene.addEventListener(k, function () { down = null; scene.classList.remove('sk-drag'); }); });
      scene.addEventListener('wheel', function (e) { if (camMode === 'ride') return; e.preventDefault(); cam.dist = Math.max(.35, Math.min(2.2, cam.dist * (e.deltaY > 0 ? 1.08 : .93))); }, { passive: false });
      scene.tabIndex = 0; scene.addEventListener('keydown', function (e) { var k = e.key, s = .06;
        if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown') { e.preventDefault();
          if (camMode === 'ride') { if (k === 'ArrowLeft') cam.yaw += s; if (k === 'ArrowRight') cam.yaw -= s; if (k === 'ArrowUp') cam.pitch += s; if (k === 'ArrowDown') cam.pitch -= s; }
          else { if (k === 'ArrowLeft') cam.az += s; if (k === 'ArrowRight') cam.az -= s; if (k === 'ArrowUp') cam.el += s; if (k === 'ArrowDown') cam.el -= s; } } }); }
    function draw3d(dt) { var r = scene.getBoundingClientRect(), w = Math.max(10, r.width), h = Math.max(10, r.height);
      if (cv.__w !== w || cv.__h !== h) { R3.setSize(w, h, false); C3.aspect = w / h; C3.updateProjectionMatrix(); cv.__w = w; cv.__h = h; }
      var fv = M.three.fov ? M.three.fov(camMode) : 50; if (Math.abs(C3.fov - fv) > .1) { C3.fov += (fv - C3.fov) * Math.min(1, (dt || 1) * 2.5); C3.updateProjectionMatrix(); }
      var th = themeColors(); M.three.update(three, state, P, th, hi, camMode);
      var tg = camTarget(camMode); if (cam.t < 1) { cam.t = Math.min(1, cam.t + dt / 1.8); var k = ease(cam.t), f = cam.from;
        tg = { pos: tg.pos.map(function (v, i) { return f.pos[i] + (v - f.pos[i]) * k; }), look: tg.look.map(function (v, i) { return f.look[i] + (v - f.look[i]) * k; }) }; }
      cam.cur = tg; C3.position.set(tg.pos[0], tg.pos[1], tg.pos[2]); C3.lookAt(tg.look[0], tg.look[1], tg.look[2]); R3.render(S3, C3); }

    function draw(dt) { if (!active) return; if (use3d) draw3d(dt || 0); else { var v = fit2d(); ctx2.clearRect(0, 0, v.w, v.h); M.draw2d(ctx2, v, themeColors(), state, P, hi); }
      if (M.hud) { var r = scene.getBoundingClientRect(), dd = Math.max(2, window.devicePixelRatio || 1), hw = Math.round(r.width), hh = Math.round(r.height);
        if (hud.width !== hw * dd || hud.height !== hh * dd) { hud.width = hw * dd; hud.height = hh * dd; } hctx = hctx || hud.getContext('2d'); hctx.setTransform(dd, 0, 0, dd, 0, 0); hctx.clearRect(0, 0, hw, hh);
        if (hudOn) M.hud(hctx, { w: hw, h: hh }, themeColors(), state, P, L, hi); }
      badge.textContent = M.badge ? iso(M.badge(state, P, L)) : ''; badge.dir = L === 'ar' ? 'rtl' : 'ltr'; readout(); }
    var last = 0;
    function loop(t) { var dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
      if (active) { if (playing) M.step(dt, P, state, snd); if (M.sync) M.sync(state, P, function (k, v) { P[k] = v; if (sliders[k]) { sliders[k].inp.value = v; sliders[k].out.textContent = fmt(sliders[k].p); } }); draw(dt); }
      requestAnimationFrame(loop); }
    renderPanel(); label();
    if (has3d && !SPEC.no3d) loadThree(init3d); else three = false;
    if (beat === 0) goBeat(0);
    requestAnimationFrame(loop);
    addEventListener('resize', function () { draw(0); });
    return { setActive: function (v) { active = v; if (v) { cv.__w = 0; draw(0); } }, goBeat: goBeat, get state() { return state; }, get P() { return P; },
      setCam: function (m) { if (use3d) setCam(m, false); }, play: function (v) { playing = v !== false; label(); }, get playing() { return playing; }, get el() { return scene; }, get camera() { return use3d ? C3 : null; }, get camMode() { return camMode; }, get is3d() { return use3d; }, setLang: function (l) { L = l; renderPanel(); label(); } };
  }
  window.SimKit = { mount: mount, T: T };
})();
