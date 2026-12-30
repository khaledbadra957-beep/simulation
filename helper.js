/* The student helper: a small 3D student who shows visitors around a page and can say it aloud.
   Homepage: Helper.start({ key, steps, end })   the student stands in the corner. steps: [{ id (a line in helper-voice.js), el (function), on(), off() }]
   Labs:     Helper.lab({ key, steps (function) })   lab-guide.js calls this. The student comes only when asked and leaves at the end.
             steps() → [{ el (function), title, text, on(), off() }]; a text that is in helper-voice.js is also spoken.
   Helper.open(first)   the helper's own card: start, choose the student (and so the voice), sound
   The choice stays on this device: localStorage "helper" (sami | noura), "helper-sound" (on | off), "helper-hide" (homepage).
   Sound is off until the visitor asks for it. Without WebGL a still picture of the student does the same work. */
(function () {
  'use strict';
  if (window.Helper) return;
  var doc = document, root = doc.documentElement, WHO = { sami: ['Sami', 'سامي'], noura: ['Noura', 'نورة'] }, FPS = 12;
  function isAr() { return window.PageLang ? PageLang.ar() : root.lang === 'ar'; }
  function T(en, ar) { return isAr() ? ar : en; }
  function get(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  function put(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } }
  var who = get('helper', 'sami') === 'noura' ? 'noura' : 'sami', sound = get('helper-sound', 'off') === 'on', still = matchMedia('(prefers-reduced-motion: reduce)');
  var box, cv, img, btn, card, ring, S = null, steps = [], at = -1, state = 'rest', raf = 0, nap = 0, last = 0, pos = null, goal = { x: 0, y: 0 }, audio = null, mouth = '', auto = 0, quietTalk = 0, fall = 0, seenKey = 'home', closing = 0, lab = null;
  var CSS =
    '.hp[hidden],.hp-card[hidden],.hp-ring[hidden],.hp [hidden],.hp-card [hidden] { display:none!important; }' +
    '.hp { position:fixed; left:0; top:0; z-index:1001; width:170px; height:283px; pointer-events:none; }' +
    '.hp-cv,.hp-img { position:absolute; inset:0; width:100%; height:100%; display:block; }' +
    '.hp-b { position:absolute; left:50%; bottom:0; width:48%; height:56%; translate:-50% 0; border:0; border-radius:40px; background:none; pointer-events:auto; }' +
    '.hp-ring { position:fixed; left:0; top:0; z-index:1000; border:3px solid var(--accent,#0A6A88); border-radius:14px; pointer-events:none; }' +
    '.hp-card { position:fixed; left:0; top:0; z-index:1002; width:min(404px,calc(100vw - 20px)); padding:18px 20px 16px; border:1px solid var(--soft-line,var(--line,#D9DCE1)); border-radius:16px; background:var(--surface,#fff); color:var(--ink,#13232B); box-shadow:var(--sh-dialog,0 14px 40px rgba(0,0,0,.28)); }' +
    '.hp-card.say { width:min(330px,calc(100vw - 118px)); }' +
    '.hp-card { font:400 17px/1.5 var(--body,system-ui,sans-serif); } .hp-card[dir=rtl] { line-height:1.65; } .hp-card button { margin:0; font:inherit; color:inherit; cursor:pointer; } .hp-card button:focus-visible { outline:3px solid var(--focus,#E2632B); outline-offset:2px; }' +
    '.hp-card h2,.hp-card h3 { margin:0; color:inherit; letter-spacing:-.01em; } .hp-card h3 { font:600 19px/1.3 var(--display,sans-serif); padding-inline-end:40px; } .hp-card h2 { font:600 21px/1.3 var(--display,sans-serif); padding-inline-end:40px; }' +
    '.hp-card p { margin:4px 0 0; max-width:none; }' +
    '.hp-card .hp-say { font-size:18px; line-height:1.5; padding-inline-end:36px; }' +
    '.hp-card .hp-x { position:absolute; top:6px; inset-inline-end:6px; width:44px; height:44px; border:0; border-radius:10px; background:none; color:var(--muted,#55666E); }' +
    '.hp-row { display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-top:14px; }' +
    '.hp-row button { min-height:44px; padding:0 16px; border-radius:10px; font-weight:700; }' +
    '.hp-card .hp-go { border:1px solid var(--accent,#0A6A88); background:var(--accent,#0A6A88); color:var(--on-accent,#fff); }' +
    '.hp-card .hp-2 { border:1px solid var(--border-strong,#768791); background:none; }' +
    '.hp-row .hp-snd { display:grid; place-items:center; width:44px; padding:0; border:0; background:none; color:var(--accent,#0A6A88); }' +
    '.hp-card .hp-snd svg { width:24px; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round; }' +
    '.hp-n { margin-inline-start:auto; color:var(--muted,#55666E); font-size:15px; white-space:nowrap; }' +
    '.hp-card .hp-lab { margin-top:16px; color:var(--muted,#55666E); font-size:16px; }' +
    '.hp-pick { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:6px; }' +
    '.hp-card .hp-who { display:flex; align-items:center; gap:10px; min-height:64px; padding:5px 8px 5px 5px; border:1px solid var(--soft-line,var(--line,#D9DCE1)); border-radius:12px; background:none; text-align:start; font-size:15px; line-height:1.35; color:var(--muted,#55666E); }' +
    '.hp-card .hp-who img { flex:none; width:52px; height:52px; border-radius:9px; background:var(--tile,var(--bg-subtle,#EEF1F4)); }' +
    '.hp-card .hp-who b { display:block; font-size:17px; color:var(--ink,#13232B); }' +
    '.hp-card .hp-who[aria-pressed=true] { border-color:var(--accent,#0A6A88); background:var(--accent-soft,var(--bg-subtle,#E3F1F5)); box-shadow:inset 0 0 0 1px var(--accent,#0A6A88); }' +
    '.hp-card .hp-who:hover,.hp-card .hp-2:hover { border-color:var(--accent,#0A6A88); }' +
    '.hp-card .hp-note { margin-top:12px; font-size:15px; line-height:1.45; color:var(--muted,#55666E); }' +
    '.hp-card.lite :is(.hp-lab,.hp-pick),.hp-card:not(.lite) .hp-more { display:none; }' +
    '.hp-card .hp-hide,.hp-card .hp-more { min-height:44px; padding:0 4px; border:0; background:none; color:var(--accent,#0A6A88); text-decoration:underline; text-underline-offset:3px; }' +
    '@media (max-width:759px),(max-height:499px) { .hp { width:112px; height:186px; } .hp-card { padding:14px 16px 12px; } .hp-card.say { width:min(330px,calc(100vw - 122px)); padding:12px 14px; } .hp-card .hp-say { font-size:17px; } .hp-card.say .hp-row { gap:6px; } .hp-card.say .hp-row button { padding:0 12px; } .hp-card.say .hp-snd { padding:0; } }' +
    '@media (max-height:499px) { .hp-card.say { width:min(460px,calc(100vw - 122px)); padding:8px 12px; } .hp-card.say .hp-h { display:none; } .hp-card .hp-say { font-size:16px; line-height:1.4; } .hp-card.say .hp-row { margin-top:6px; } }' +
    '@media print { .hp,.hp-card,.hp-ring { display:none!important; } }';


  function el(tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function small() { return innerWidth < 760 || innerHeight < 500; }
  function bar(sel, end) { var e = lab && doc.querySelector(sel), q = e && e.getBoundingClientRect(); return q && q.height && /fixed|sticky/.test(getComputedStyle(e).position) ? (end ? innerHeight - q.top : q.bottom) : 0; }   // the lab's top and bottom bars
  function build() {
    var css = el('style'); css.textContent = CSS; doc.head.appendChild(css);
    box = el('div', 'hp'); cv = el('canvas', 'hp-cv'); img = el('img', 'hp-img'); img.alt = ''; btn = el('button', 'hp-b'); btn.type = 'button'; cv.hidden = true; cv.setAttribute('aria-hidden', 'true');
    box.appendChild(cv); box.appendChild(img); box.appendChild(btn); card = el('div', 'hp-card'); /* on the page only while it is open: other parts of a lab watch for it */ card.setAttribute('role', 'dialog'); ring = el('div', 'hp-ring'); ring.hidden = true;
    doc.body.appendChild(ring); doc.body.appendChild(box); card.addEventListener('click', onCard);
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
    if (state === 'away' && (far < 0.5 || pos.y > innerHeight)) { gone(); return; }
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
  function target() { var s = steps[at], e = state === 'tour' && s && s.el ? s.el() : null, q = e && e.getBoundingClientRect(); return q && q.width > 4 && q.height > 4 && getComputedStyle(e).visibility !== 'hidden' ? e : null; }
  function spot() {
    var W = root.clientWidth, H = innerHeight - bar('.lg-nav', true), w = box.offsetWidth, h = box.offsetHeight, rtl = isAr(), t = target(), r = t && t.getBoundingClientRect(), side = rtl ? 8 : W - w - 8;
    if (state === 'away') { ring.hidden = true; pose.n = 'wave'; goal.x = side; goal.y = innerHeight + 20; return; }
    if (!r || !r.width) { ring.hidden = true; goal.x = side; goal.y = H - h - 6 + (state === 'rest' && small() ? h * 0.3 : 0); if (state === 'card') { pose.n = 'wave'; } else pose.n = 'rest'; return; }
    ring.hidden = false; ring.style.transform = 'translate3d(' + (r.left - 6) + 'px,' + (r.top - 6) + 'px,0)'; ring.style.width = r.width + 12 + 'px'; ring.style.height = r.height + 12 + 'px';
    if (small()) { goal.x = side; goal.y = H - h - 6; if (r.bottom > goal.y + h * 0.4 && r.top < goal.y + h && r.right - r.left < W * 0.6 && r.left < side + w && r.right > side) goal.x = W - w - side; }   // the part is in this corner: stand in the other one
    else {
      var body = h * 0.56, right = W - r.right, left = r.left, x = right > w + 340 || right >= left ? r.right + 6 : r.left - w - 6, y = Math.min(r.bottom, r.top + Math.min(r.height, 200)) - h + body * 0.35;
      goal.x = Math.max(4, Math.min(W - w - 4, x)); goal.y = Math.max(-h + body + 70 + bar('.topbar'), Math.min(H - h - 8, y));
    }
    var hx = goal.x + w / 2, hy = goal.y + h * 0.72, tx = Math.max(r.left, Math.min(r.right, hx + (r.left + r.width / 2 > hx ? 60 : -60))), ty = Math.max(r.top, Math.min(r.bottom, hy));
    if (small()) { tx = r.left + r.width / 2; ty = r.bottom; } var a = Math.atan2(tx - hx, ty - hy); pose.a = Math.max(-2.75, Math.min(2.75, a)); pose.n = steps[at].press && pressing ? 'press' : 'point';
  }
  var pressing = false;
  function place() {
    if (!card.parentNode || !pos || state === 'away') return; var W = root.clientWidth, H = innerHeight - bar('.lg-nav', true), top0 = bar('.topbar'), w = box.offsetWidth, h = box.offsetHeight, cw = card.offsetWidth, ch = card.offsetHeight, bx = goal.x, top = goal.y + h * 0.44, x, y, tg = target(), r = tg && tg.getBoundingClientRect();
    if (small() && state === 'card') { x = Math.max(10, Math.min(W - cw - 10, goal.x < W / 2 - w / 2 ? w + 4 : W - w - cw - 4)); y = cw + w > W ? goal.y + h * 0.42 - ch : H - ch - 14; }
    else {
      var x0 = goal.x < W / 2 - w / 2 ? w + 4 : W - w - cw - 4, low = H - ch - 14, best = 1e9;
      var tries = small() ? [[x0, low], [W - cw - x0, low], [x0, r ? r.top - ch - 14 : low], [x0, r ? r.bottom + 14 : low], [x0, top0 + 8], [10, top0 + 8], [W - cw - 10, top0 + 8]] : [[bx + w + 2, top], [bx - cw - 2, top], [bx + w / 2 - cw / 2, top - ch - 4], [bx + w / 2 - cw / 2, goal.y + h + 4]];
      tries.forEach(function (q, i) { var a = Math.max(10, Math.min(W - cw - 10, q[0])), b = Math.max(10 + top0, Math.min(H - ch - 10, q[1])), cost = Math.abs(a - q[0]) + Math.abs(b - q[1]) + i;
        if (r) cost += Math.max(0, Math.min(a + cw, r.right + 8) - Math.max(a, r.left - 8)) * Math.max(0, Math.min(b + ch, r.bottom + 8) - Math.max(b, r.top - 8)) / 60;
        cost += Math.max(0, Math.min(a + cw, bx + w * 0.78) - Math.max(a, bx + w * 0.22)) * Math.max(0, Math.min(b + ch, goal.y + h) - Math.max(b, top)) / 20;   // nor on the student
        if (cost < best) { best = cost; x = a; y = b; } });
    }
    card.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(Math.max(8 + top0, y)) + 'px,0)';
  }

  /* ---- voice ---- */
  function hush() { clearTimeout(auto); if (audio) { audio.onended = null; audio.pause(); audio = null; } quietTalk = 0; }
  function find(text) {   // the recorded line with exactly these words, in either language
    var H = window.HELPER_SAY || {}, k; for (k in H) if (H[k].en === text) return [k, 'en']; else if (H[k].ar === text) return [k, 'ar']; return null; }
  function say(id, then, text) {
    var f = text && find(text), L = f ? f[1] : isAr() ? 'ar' : 'en', line; if (f) id = f[0]; hush(); line = (window.HELPER_SAY || {})[id];
    if (!line || !line[L]) { quietTalk = 0; if (sound && then) auto = setTimeout(then, 1500 + (text || '').length * 65); return; }   // no recording: time to read it
    if (!sound) { quietTalk = still.matches ? 0 : performance.now() + Math.min(2600, line[L].length * 34); wake(); return; }
    mouth = line.mouth[who + '-' + L] || ''; var a = audio = new Audio('audio/helper/' + who + '-' + L + '-' + id + '.mp3');
    a.onended = function () { if (audio === a) { audio = null; if (then) auto = setTimeout(then, 900); } };
    var p = a.play(); if (p) p.catch(function () { if (audio === a) audio = null; }); wake();
  }

  /* ---- the card: the helper's own menu ---- */
  function open(first) {
    hush(); clearTimeout(closing); if (lab && box.hidden) { box.hidden = false; spot(); pos = { x: goal.x, y: innerHeight + 20 }; go3d(); }
    state = 'card'; box.hidden = false; if (!lab) put('helper-hide', null); ring.hidden = true; card.className = 'hp-card' + (first === true && (small() || innerHeight < 560) ? ' lite' : ''); show(); card.dir = isAr() ? 'rtl' : 'ltr'; card.lang = isAr() ? 'ar' : 'en';
    function pick(w, en, ar) { return '<button type="button" class="hp-who" data-who="' + w + '" aria-pressed="' + (who === w) + '"><img src="img/helper/' + w + '-face.webp" alt="" width="52" height="52"><span><b>' + T(WHO[w][0], WHO[w][1]) + '</b>' + T(en, ar) + '</span></button>'; }
    card.setAttribute('aria-label', T('Your guide', 'المرشد'));
    card.innerHTML = '<button type="button" class="hp-x" aria-label="' + T('Close', 'إغلاق') + '">✕</button><h2>' + T("Hi, I'm " + WHO[who][0] + '.', 'مرحبًا، أنا ' + WHO[who][1] + '.') + '</h2><p>' + (lab ? T('Shall I show you this lab?', 'هل أريك هذا المختبر؟') : T('Shall I show you around the site?', 'هل أريك الموقع؟')) + '</p>' +
      '<div class="hp-row"><button type="button" class="hp-go" data-go="on">' + T('Yes, with voice', 'نعم، بالصوت') + '</button><button type="button" class="hp-2" data-go="off">' + T('Yes, no sound', 'نعم، بدون صوت') + '</button></div>' +
      '<p class="hp-lab" id="hpPick">' + T('Choose your guide', 'اختر المرشد') + '</p><div class="hp-pick" role="group" aria-labelledby="hpPick">' + pick('sami', 'Male voice', 'صوت رجالي') + pick('noura', 'Female voice', 'صوت نسائي') + '</div>' +
      '<p class="hp-note">' + T('Computer-made voices. Your choice stays on this device.', 'أصوات من صنع الحاسوب. يبقى اختيارك على هذا الجهاز.') + ' <button type="button" class="hp-more">' + T('Choose the voice', 'اختر الصوت') + '</button>' + (lab ? '' : ' <button type="button" class="hp-hide">' + T('Hide the guide', 'إخفاء المرشد') + '</button>') + '</p>';
    wake();
  }
  function show() { if (card.parentNode) card.remove(); doc.body.appendChild(card); }
  function onCard(e) {
    var b = e.target.closest('button'); if (!b) return; clearTimeout(closing);
    if (b.dataset.go) { sound = b.dataset.go === 'on'; put('helper-sound', sound ? 'on' : 'off'); mark(); tour(); }
    else if (b.dataset.who) { who = b.dataset.who; put('helper', who); names(); if (S) S.set(who); open(); window.dispatchEvent(new Event('helper-who')); var on = sound; sound = true; say('me-' + who); sound = on; var n = card.querySelector('[data-who="' + who + '"]'); if (n) n.focus({ preventScroll: true }); }
    else if (b.classList.contains('hp-more')) open();
    else if (b.classList.contains('hp-hide')) { mark(); close(); box.hidden = true; put('helper-hide', '1'); }
    else if (b.classList.contains('hp-x')) { mark(); if (state === 'tour') stop(); else close(); }
    else if (b.dataset.step) go(+b.dataset.step);
    else if (b.dataset.sound) { sound = !sound; put('helper-sound', sound ? 'on' : 'off'); sayStep(); buttons(); }
  }
  function mark() { put('tour:' + seenKey, '1'); put('tour:any', '1'); }
  function close() {
    var had = card.contains(doc.activeElement); hush(); clearTimeout(closing); card.remove(); ring.hidden = true; state = lab ? 'away' : 'rest';
    if (had) { var b = lab ? doc.querySelector('[data-tool="tour"]') : btn; if (b) b.focus({ preventScroll: true }); } if (lab && still.matches) gone(); else wake();
  }
  function gone() {   // in a lab the student leaves the page, and gives the graphics memory back to the experiment
    state = 'rest'; box.hidden = true; cancelAnimationFrame(raf); raf = 0; if (!S) return; var old = cv; S.free(); S = null; cv = el('canvas', 'hp-cv'); cv.hidden = true; cv.setAttribute('aria-hidden', 'true'); old.replaceWith(cv); img.hidden = false;
  }

  /* ---- showing the page ---- */
  function tour() {
    if (lab) steps = lab.steps(); state = 'tour'; at = -1; card.className = 'hp-card say'; show(); card.innerHTML = '<button type="button" class="hp-x" aria-label="' + T('Stop', 'إيقاف') + '">✕</button><div aria-live="polite"><h3 class="hp-h" hidden></h3><p class="hp-say"></p></div><div class="hp-row"><button type="button" class="hp-2" data-step="-1">' + T('Back', 'السابق') + '</button><button type="button" class="hp-go" data-step="1"></button><button type="button" class="hp-snd" data-sound="1"></button><span class="hp-n"></span></div>';
    go(1); card.querySelector('[data-step="1"]').focus({ preventScroll: true });
  }
  function id() { var i = steps[at].id; return i === 'hi' ? 'hi-' + who : i; }
  function words() { return steps[at].text || HELPER_SAY[id()][isAr() ? 'ar' : 'en']; }
  function buttons() {
    card.querySelector('.hp-say').textContent = words(); var h = card.querySelector('.hp-h'); h.hidden = !steps[at].title; h.textContent = steps[at].title || ''; var b = card.querySelector('[data-step="-1"]'); b.hidden = at < 1;
    card.querySelector('[data-step="1"]').textContent = at === steps.length - 1 ? T('Done', 'تم') : T('Next', 'التالي'); card.querySelector('.hp-n').textContent = (at + 1) + T(' of ', ' من ') + steps.length;
    var s = card.querySelector('.hp-snd'); s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.5z"/>' + (sound ? '<path d="M15.500 9a4.300 4.300 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>' : '<path d="M16 9.500l5 5M21 9.500l-5 5"/>') + '</svg>'; s.setAttribute('aria-label', T('Voice', 'الصوت')); s.setAttribute('aria-pressed', String(sound));
  }
  function sayStep() { var n = at; say(id(), at < steps.length - 1 ? function () { if (state === 'tour' && at === n) go(1); } : null, steps[at].text); }
  function bring(top) {   // in a lab: scroll the part into the space between the two bars
    var t = target(); if (!t || t.closest('.lg-nav,.topbar,.sa-fab')) return; var q = t.getBoundingClientRect(), tb = bar('.topbar'), lo = innerHeight - bar('.lg-nav', true); if (!top && q.top >= tb - 1 && (q.bottom <= lo || q.top < tb + 40)) return;
    t.style.scrollMarginTop = tb + 12 + 'px'; t.scrollIntoView({ block: small() || q.height > lo - tb ? 'start' : 'center', behavior: still.matches ? 'auto' : 'smooth' });
  }
  function go(d) {
    var s = steps[at]; if (s && s.off) s.off(); pressing = false; at += d; if (at >= steps.length) return stop(true); if (at < 0) at = 0; s = steps[at];
    var t = s.el && s.el(); if (s.el && (!t || !t.getClientRects().length)) return go(d < 0 && at > 0 ? -1 : 1);
    if (s.on) { pressing = !!s.press; s.on(); setTimeout(function () { if (steps[at] === s) pressing = false; }, 1500); }
    t = s.el && s.el(); if (t && lab) { bring(small()); var n = at; setTimeout(function () { if (state === 'tour' && at === n) bring(false); }, 900); }   // again: some labs change their layout when the tour starts
    else if (t) { var r = t.getBoundingClientRect(), H = innerHeight, want = small() ? Math.max(12, Math.min(90, H * 0.5 - r.height)) : Math.max(24, (H - r.height) * 0.42);
      if (small() || r.top < 20 || r.bottom > H - 40) scrollTo({ top: scrollY + r.top - want, behavior: still.matches ? 'auto' : 'smooth' }); }
    buttons(); sayStep(); wake();
  }
  function stop(done) { var s = steps[at]; if (s && s.off) s.off(); if (Helper.onEnd) Helper.onEnd(); at = -1; close(); if (done && S && !still.matches) { pose.n = 'rest'; } }

  /* ---- start ---- */
  function live() {   // the 3D student, once the page itself is ready
    if (S || box.hidden || !window.THREE || !window.HelperStudent) return; cv.hidden = false; S = HelperStudent.create(cv, who); if (!S) { cv.hidden = true; return; }
    img.hidden = true; var mine = S; cv.addEventListener('webglcontextlost', function () { if (S !== mine) return; S = null; cv.hidden = true; img.hidden = false; }); wake();
  }
  var wanted = false;
  function go3d() {   // three.js: the lab's own copy when it has one
    if (S || wanted || navigator.connection && navigator.connection.saveData) return; wanted = true; var n = 0;
    function student() { if (window.HelperStudent) { wanted = false; live(); } else load('helper-student.js', function () { wanted = false; live(); }); }
    (function wait() { if (window.THREE) student(); else if (doc.querySelector('script[src*="three.min.js"]') && n++ < 40) setTimeout(wait, 250); else load('vendor/three.min.js', student); })();
  }
  function load(src, then) { var s = el('script'); s.src = src; s.onload = then; doc.head.appendChild(s); }
  function start(o) {
    steps = o.steps || []; Helper.onEnd = o.end; seenKey = o.key || 'home'; build(); box.hidden = !!lab || get('helper-hide', '') === '1'; if (!lab) wake();
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && state !== 'rest' && !e.defaultPrevented) { if (state === 'tour') stop(); else { mark(); close(); } } });
    doc.addEventListener('visibilitychange', function () { if (doc.hidden) { cancelAnimationFrame(raf); raf = 0; if (audio) audio.pause(); } else { if (audio) audio.play(); wake(); } });
    addEventListener('resize', function () { if (S) S.resize(); wake(); });
    if (lab) {
      var was = isAr(), check = function () { if (isAr() === was) return; was = isAr(); names(); if (state === 'tour') stop(); else if (state === 'card') open(); };
      new MutationObserver(check).observe(root, { attributes: true, attributeFilter: ['lang', 'data-lab-lang'] });
      document.addEventListener('click', function () { if (state !== 'away') setTimeout(check, 60); });   // some labs change their words but not the page's language
      return;
    }
    var y0 = scrollY; addEventListener('scroll', function () { if (scrollY - y0 > 24 && state === 'rest') fall = performance.now() + 320; y0 = scrollY; if (state !== 'rest' || fall) wake(); }, { passive: true });   // going down the page: the parachute opens
    addEventListener('pointermove', function (e) { if (S && state !== 'tour' && e.pointerType === 'mouse' && pos && !still.matches) { S.look((e.clientX - pos.x - box.offsetWidth / 2) / 500, (e.clientY - pos.y - box.offsetHeight * 0.62) / 400); if (nap || !raf) wake(); } }, { passive: true });
    doc.addEventListener('site-lang', function () { names(); if (state === 'tour') stop(); else if (state === 'card') open(); });
    var ready = function () { (window.requestIdleCallback || setTimeout)(go3d, { timeout: 2500 }); }; if (doc.readyState === 'complete') ready(); else addEventListener('load', ready);
    if (!box.hidden && get('tour:any', '') !== '1' && get('tour:' + seenKey, '') !== '1') setTimeout(function () { if (state === 'rest') Helper.open(true); }, 1600);
  }
  window.Helper = { start: start, lab: function (o) { lab = o; start({ key: o.key, end: o.end }); }, stop: function () { if (state === 'tour') stop(); else if (state === 'card') close(); }, open: function (first) { if (state === 'tour') stop(); if (first === true) { open(true); closing = setTimeout(function () { if (state === 'card' && !card.contains(doc.activeElement)) { mark(); close(); } }, 20000); return; } open(); var g = card.querySelector('.hp-go'); if (g) g.focus({ preventScroll: true }); } };
})();
