/* The student helper: a small 3D student who shows visitors around the page and can say it aloud.
   Helper.start({ steps, page })   steps: [{ id (a line in helper-voice.js), el (function), on(), off() }]
   Helper.open()                   the helper's own card: start, choose the student (and so the voice), sound, hide
   The choice stays on this device: localStorage "helper" (sami | noura), "helper-sound" (on | off), "helper-hide".
   Sound is off until the visitor asks for it. Without WebGL a still picture of the student does the same work. */
(function () {
  'use strict';
  if (window.Helper) return;
  var doc = document, root = doc.documentElement, WHO = { sami: ['Sami', 'سامي'], noura: ['Noura', 'نورة'] }, FPS = 12;
  function T(en, ar) { return root.lang === 'ar' ? ar : en; }
  function get(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  function put(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } }
  var who = get('helper', 'sami') === 'noura' ? 'noura' : 'sami', sound = get('helper-sound', 'off') === 'on', still = matchMedia('(prefers-reduced-motion: reduce)');
  var box, cv, img, btn, card, ring, S = null, steps = [], at = -1, state = 'rest', raf = 0, nap = 0, last = 0, pos = null, goal = { x: 0, y: 0 }, audio = null, mouth = '', auto = 0, quietTalk = 0, fall = 0, seenKey = 'home', closing = 0;

  function el(tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function small() { return innerWidth < 760; }
  function build() {
    box = el('div', 'hp'); cv = el('canvas', 'hp-cv'); img = el('img', 'hp-img'); img.alt = ''; btn = el('button', 'hp-b'); btn.type = 'button'; cv.hidden = true; cv.setAttribute('aria-hidden', 'true');
    box.appendChild(cv); box.appendChild(img); box.appendChild(btn); card = el('div', 'hp-card'); card.hidden = true; card.setAttribute('role', 'dialog'); ring = el('div', 'hp-ring'); ring.hidden = true;
    doc.body.appendChild(ring); doc.body.appendChild(box); doc.body.appendChild(card);
    btn.onclick = function () { if (state === 'rest') open(); else if (state === 'card') close(); else stop(); };
    names();
  }
  function names() { img.src = 'img/helper/' + who + '.webp'; btn.setAttribute('aria-label', T(WHO[who][0] + ', your guide', WHO[who][1] + '، المرشد')); }

  /* ---- drawing: only while something moves; at rest the student just blinks now and then ---- */
  function wake() { clearTimeout(nap); nap = 0; if (!raf && !doc.hidden && !box.hidden) { last = 0; raf = requestAnimationFrame(frame); } }
  function frame(now) {
    raf = 0; var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    spot(); if (!pos) pos = { x: goal.x, y: goal.y };
    var dx = goal.x - pos.x, dy = goal.y - pos.y, far = Math.hypot(dx, dy), k = still.matches ? 1 : 1 - Math.exp(-dt * 4.2);
    pos.x += dx * k; pos.y += dy * k; if (far < 0.5) { pos.x = goal.x; pos.y = goal.y; }
    var flying = !still.matches && (far > 70 || fall > now) && !(small() && state === 'rest');
    box.style.transform = 'translate3d(' + pos.x.toFixed(1) + 'px,' + (pos.y - (fall > now && state === 'rest' && !small() ? 14 : 0)).toFixed(1) + 'px,0)';
    var talk = mouthNow(now); place();
    if (S) { S.chute(flying); S.pose(flying ? 'hang' : pose.n, pose.a); S.talk(talk); if (state === 'tour' && !flying) S.look(Math.sin(pose.a) * 0.9, -Math.cos(pose.a) * -0.5); S.draw(now / 1000, dt); }
    if (state !== 'rest' || far > 0.5 || flying || talk > 0) return wakeNext();
    if (!S) return; if (S.moving()) return wakeNext();
    var w = S.blinkIn(); if (w < 0.06) return wakeNext(); nap = setTimeout(function () { S.skip(w); wake(); }, w * 1000);
  }
  function wakeNext() { if (!raf && !doc.hidden) raf = requestAnimationFrame(frame); }
  var pose = { n: 'rest', a: 0 };
  function mouthNow(now) {
    if (audio && !audio.paused) { var c = mouth[Math.floor(audio.currentTime * FPS)]; return c ? c / 9 : 0; }
    return now < quietTalk ? Math.abs(Math.sin(now / 90)) * (0.45 + 0.4 * Math.sin(now / 370)) : 0;
  }

  /* ---- where the student stands ---- */
  function target() { var s = steps[at]; return state === 'tour' && s && s.el ? s.el() : null; }
  function spot() {
    var W = root.clientWidth, H = innerHeight, w = box.offsetWidth, h = box.offsetHeight, rtl = root.dir === 'rtl', t = target(), r = t && t.getBoundingClientRect(), side = rtl ? 8 : W - w - 8;
    if (!r || !r.width) { ring.hidden = true; goal.x = side; goal.y = H - h - 6 + (state === 'rest' && small() ? h * 0.3 : 0); if (state === 'card') { pose.n = 'wave'; } else pose.n = 'rest'; return; }
    ring.hidden = false; ring.style.transform = 'translate3d(' + (r.left - 6) + 'px,' + (r.top - 6) + 'px,0)'; ring.style.width = r.width + 12 + 'px'; ring.style.height = r.height + 12 + 'px';
    if (small()) { goal.x = side; goal.y = H - h - 6; }
    else {
      var body = h * 0.56, right = W - r.right, left = r.left, x = right > w + 340 || right >= left ? r.right + 6 : r.left - w - 6, y = Math.min(r.bottom, r.top + Math.min(r.height, 200)) - h + body * 0.35;
      goal.x = Math.max(4, Math.min(W - w - 4, x)); goal.y = Math.max(-h + body + 70, Math.min(H - h - 8, y));
    }
    var hx = goal.x + w / 2, hy = goal.y + h * 0.72, tx = Math.max(r.left, Math.min(r.right, hx + (r.left + r.width / 2 > hx ? 60 : -60))), ty = Math.max(r.top, Math.min(r.bottom, hy));
    if (small()) { tx = r.left + r.width / 2; ty = r.bottom; } var a = Math.atan2(tx - hx, ty - hy); pose.a = Math.max(-2.75, Math.min(2.75, a)); pose.n = steps[at].press && pressing ? 'press' : 'point';
  }
  var pressing = false;
  function place() {
    if (card.hidden || !pos) return; var W = root.clientWidth, H = innerHeight, w = box.offsetWidth, h = box.offsetHeight, cw = card.offsetWidth, ch = card.offsetHeight, bx = goal.x, top = goal.y + h * 0.44, x, y, r = (target() || { getBoundingClientRect: function () { return null; } }).getBoundingClientRect();
    if (small()) { x = root.dir === 'rtl' ? w + 4 : W - w - cw - 4; x = Math.max(10, Math.min(W - cw - 10, x)); y = H - ch - 14; if (cw + w > W) y = goal.y + h * 0.42 - ch; }
    else {
      var tries = [[bx + w + 2, top], [bx - cw - 2, top], [bx + w / 2 - cw / 2, top - ch - 4], [bx + w / 2 - cw / 2, goal.y + h + 4]], best = 1e9;
      tries.forEach(function (q, i) { var a = Math.max(12, Math.min(W - cw - 12, q[0])), b = Math.max(12, Math.min(H - ch - 12, q[1])), cost = Math.abs(a - q[0]) + Math.abs(b - q[1]) + i;
        if (r) cost += Math.max(0, Math.min(a + cw, r.right + 8) - Math.max(a, r.left - 8)) * Math.max(0, Math.min(b + ch, r.bottom + 8) - Math.max(b, r.top - 8)) / 60;
        if (cost < best) { best = cost; x = a; y = b; } });
    }
    card.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(Math.max(8, y)) + 'px,0)';
  }

  /* ---- voice ---- */
  function hush() { clearTimeout(auto); if (audio) { audio.onended = null; audio.pause(); audio = null; } quietTalk = 0; }
  function say(id, then) {
    hush(); var L = root.lang === 'ar' ? 'ar' : 'en', line = (window.HELPER_SAY || {})[id]; if (!line) return;
    if (!sound) { quietTalk = still.matches ? 0 : performance.now() + Math.min(2600, line[L].length * 34); wake(); return; }
    mouth = line.mouth[who + '-' + L] || ''; var a = audio = new Audio('audio/helper/' + who + '-' + L + '-' + id + '.mp3');
    a.onended = function () { if (audio === a) { audio = null; if (then) auto = setTimeout(then, 900); } };
    var p = a.play(); if (p) p.catch(function () { if (audio === a) audio = null; }); wake();
  }

  /* ---- the card: the helper's own menu ---- */
  function open(first) {
    hush(); state = 'card'; box.hidden = false; put('helper-hide', null); card.className = 'hp-card' + (first === true && (small() || innerHeight < 560) ? ' lite' : ''); card.hidden = false; card.dir = root.dir;
    function pick(w, en, ar) { return '<button type="button" class="hp-who" data-who="' + w + '" aria-pressed="' + (who === w) + '"><img src="img/helper/' + w + '-face.webp" alt="" width="52" height="52"><span><b>' + T(WHO[w][0], WHO[w][1]) + '</b>' + T(en, ar) + '</span></button>'; }
    card.setAttribute('aria-label', T('Your guide', 'المرشد'));
    card.innerHTML = '<button type="button" class="hp-x" aria-label="' + T('Close', 'إغلاق') + '">✕</button><h2>' + T("Hi, I'm " + WHO[who][0] + '.', 'مرحبًا، أنا ' + WHO[who][1] + '.') + '</h2><p>' + T('Shall I show you around the site?', 'هل أريك الموقع؟') + '</p>' +
      '<div class="hp-row"><button type="button" class="hp-go" data-go="on">' + T('Yes, with voice', 'نعم، بالصوت') + '</button><button type="button" class="hp-2" data-go="off">' + T('Yes, no sound', 'نعم، بدون صوت') + '</button></div>' +
      '<p class="hp-lab" id="hpPick">' + T('Choose your guide', 'اختر المرشد') + '</p><div class="hp-pick" role="group" aria-labelledby="hpPick">' + pick('sami', 'Male voice', 'صوت رجالي') + pick('noura', 'Female voice', 'صوت نسائي') + '</div>' +
      '<p class="hp-note">' + T('Computer-made voices. Your choice stays on this device.', 'أصوات من صنع الحاسوب. يبقى اختيارك على هذا الجهاز.') + ' <button type="button" class="hp-more">' + T('Choose the voice', 'اختر الصوت') + '</button> <button type="button" class="hp-hide">' + T('Hide the guide', 'إخفاء المرشد') + '</button></p>';
    wake();
  }
  function onCard(e) {
    var b = e.target.closest('button'); if (!b) return; clearTimeout(closing);
    if (b.dataset.go) { sound = b.dataset.go === 'on'; put('helper-sound', sound ? 'on' : 'off'); mark(); tour(); }
    else if (b.dataset.who) { who = b.dataset.who; put('helper', who); names(); if (S) S.set(who); open(); var on = sound; sound = true; say('me-' + who); sound = on; var n = card.querySelector('[data-who="' + who + '"]'); if (n) n.focus({ preventScroll: true }); }
    else if (b.classList.contains('hp-more')) open();
    else if (b.classList.contains('hp-hide')) { mark(); close(); box.hidden = true; put('helper-hide', '1'); }
    else if (b.classList.contains('hp-x')) { mark(); if (state === 'tour') stop(); else close(); }
    else if (b.dataset.step) go(+b.dataset.step);
    else if (b.dataset.sound) { sound = !sound; put('helper-sound', sound ? 'on' : 'off'); sayStep(); buttons(); }
  }
  function mark() { put('tour:' + seenKey, '1'); put('tour:any', '1'); }
  function close() { hush(); state = 'rest'; card.hidden = true; ring.hidden = true; wake(); if (card.contains(doc.activeElement)) btn.focus({ preventScroll: true }); }

  /* ---- showing the page ---- */
  function tour() {
    state = 'tour'; at = -1; card.className = 'hp-card say'; card.innerHTML = '<button type="button" class="hp-x" aria-label="' + T('Stop', 'إيقاف') + '">✕</button><p class="hp-say" aria-live="polite"></p><div class="hp-row"><button type="button" class="hp-2" data-step="-1">' + T('Back', 'السابق') + '</button><button type="button" class="hp-go" data-step="1"></button><button type="button" class="hp-snd" data-sound="1"></button><span class="hp-n"></span></div>';
    go(1); card.querySelector('[data-step="1"]').focus({ preventScroll: true });
  }
  function id() { var i = steps[at].id; return i === 'hi' ? 'hi-' + who : i; }
  function buttons() {
    card.querySelector('.hp-say').textContent = HELPER_SAY[id()][root.lang === 'ar' ? 'ar' : 'en']; var b = card.querySelector('[data-step="-1"]'); b.hidden = at < 1;
    card.querySelector('[data-step="1"]').textContent = at === steps.length - 1 ? T('Done', 'تم') : T('Next', 'التالي'); card.querySelector('.hp-n').textContent = (at + 1) + T(' of ', ' من ') + steps.length;
    var s = card.querySelector('.hp-snd'); s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.5z"/>' + (sound ? '<path d="M15.500 9a4.300 4.300 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>' : '<path d="M16 9.500l5 5M21 9.500l-5 5"/>') + '</svg>'; s.setAttribute('aria-label', T('Voice', 'الصوت')); s.setAttribute('aria-pressed', String(sound));
  }
  function sayStep() { var n = at; say(id(), at < steps.length - 1 ? function () { if (state === 'tour' && at === n) go(1); } : null); }
  function go(d) {
    var s = steps[at]; if (s && s.off) s.off(); pressing = false; at += d; if (at >= steps.length) return stop(true); if (at < 0) at = 0; s = steps[at];
    var t = s.el && s.el(); if (s.el && (!t || !t.getClientRects().length)) return go(d < 0 && at > 0 ? -1 : 1);
    if (s.on) { pressing = !!s.press; s.on(); setTimeout(function () { if (steps[at] === s) pressing = false; }, 1500); }
    t = s.el && s.el(); if (t) { var r = t.getBoundingClientRect(), H = innerHeight, want = small() ? Math.max(12, Math.min(90, H * 0.5 - r.height)) : Math.max(24, (H - r.height) * 0.42);
      if (small() || r.top < 20 || r.bottom > H - 40) scrollTo({ top: scrollY + r.top - want, behavior: still.matches ? 'auto' : 'smooth' }); }
    buttons(); sayStep(); wake();
  }
  function stop(done) { var s = steps[at]; if (s && s.off) s.off(); if (Helper.onEnd) Helper.onEnd(); at = -1; close(); if (done && S && !still.matches) { pose.n = 'rest'; } }

  /* ---- start ---- */
  function live() {   // the 3D student, once the page itself is ready
    if (S || !window.THREE || !window.HelperStudent) return; cv.hidden = false; S = HelperStudent.create(cv, who); if (!S) { cv.hidden = true; return; }
    img.hidden = true; cv.addEventListener('webglcontextlost', function () { S = null; cv.hidden = true; img.hidden = false; }); wake();
  }
  function load(src, then) { var s = el('script'); s.src = src; s.onload = then; doc.head.appendChild(s); }
  function start(o) {
    steps = o.steps; Helper.onEnd = o.end; seenKey = o.key || 'home'; build(); box.hidden = get('helper-hide', '') === '1'; card.addEventListener('click', onCard); wake();
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && state !== 'rest' && !e.defaultPrevented) { if (state === 'tour') stop(); else { mark(); close(); } } });
    doc.addEventListener('visibilitychange', function () { if (doc.hidden) { cancelAnimationFrame(raf); raf = 0; if (audio) audio.pause(); } else { if (audio) audio.play(); wake(); } });
    addEventListener('resize', function () { if (S) S.resize(); wake(); });
    var y0 = scrollY; addEventListener('scroll', function () { if (scrollY - y0 > 24 && state === 'rest') fall = performance.now() + 320; y0 = scrollY; if (state !== 'rest' || fall) wake(); }, { passive: true });   // going down the page: the parachute opens
    addEventListener('pointermove', function (e) { if (S && state !== 'tour' && e.pointerType === 'mouse' && pos && !still.matches) { S.look((e.clientX - pos.x - box.offsetWidth / 2) / 500, (e.clientY - pos.y - box.offsetHeight * 0.62) / 400); if (nap || !raf) wake(); } }, { passive: true });
    doc.addEventListener('site-lang', function () { names(); if (state === 'tour') stop(); else if (state === 'card') open(); });
    function go3d() { if (navigator.connection && navigator.connection.saveData) return; load('vendor/three.min.js', function () { load('helper-student.js', live); }); }
    var ready = function () { (window.requestIdleCallback || setTimeout)(go3d, { timeout: 2500 }); }; if (doc.readyState === 'complete') ready(); else addEventListener('load', ready);
    if (!box.hidden && get('tour:any', '') !== '1' && get('tour:' + seenKey, '') !== '1') setTimeout(function () { if (state !== 'rest') return; open(true); closing = setTimeout(function () { if (state === 'card' && !card.contains(doc.activeElement)) { mark(); close(); } }, 20000); }, 1600);
  }
  window.Helper = { start: start, open: function () { if (state === 'tour') stop(); open(); var g = card.querySelector('.hp-go'); if (g) g.focus({ preventScroll: true }); } };
})();
