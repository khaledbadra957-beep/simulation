/* The student helper: Sami or Noura, one friendly drawing (helper-student.js) that holds all the help of a page and can say it aloud.
   Homepage: Helper.start({ key, steps, end })   the student stands in the corner. steps: [{ id (a line in helper-voice.js), el (function), on(), off() }]
   Labs:     Helper.lab({ key, kind ('phys' | 'chem'), steps (function), menu (function), pages (function) })   lab-guide.js calls this. The student stands at the end of
             the bottom bar and comes with a parachute (physics) or in a bubble (chemistry). A press opens the menu: [{ icon, text, run }].
             steps() → [{ el (function), title, text, on(), off() }]: the tour. pages() → [text]: what this screen is about.
             The guided story of a screen (StageTags.story(), stage-tags.js) is told in the student's speech bubble.
   A text that is in helper-voice.js is also spoken. Helper.open(): the helper's own card. Helper.hint(): one line on the first visit. Helper.story(): the story.
   The choice stays on this device: localStorage "helper" (sami | noura), "helper-sound" (on | off), "helper-hide" (homepage), "helper-story" (off: the story stays closed).
   Sound is off until the visitor asks for it. */
(function () {
  'use strict';
  if (window.Helper) return;
  var doc = document, root = doc.documentElement, WHO = { sami: ['Sami', 'سامي'], noura: ['Noura', 'نورة'] }, FPS = 12;
  function isAr() { return window.PageLang ? PageLang.ar() : root.lang === 'ar'; }
  function T(en, ar) { return isAr() ? ar : en; }
  function get(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
  function put(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } }
  var who = get('helper', 'sami') === 'noura' ? 'noura' : 'sami', sound = get('helper-sound', 'off') === 'on', still = matchMedia('(prefers-reduced-motion: reduce)');
  var box, fig, btn, card, ring, tale = null, coming = 0, mini = false, last0 = '', S = null, steps = [], at = -1, state = 'rest', raf = 0, nap = 0, last = 0, pos = null, goal = { x: 0, y: 0 }, audio = null, mouth = '', auto = 0, quietTalk = 0, fall = 0, seenKey = 'home', lab = null;
  var CSS =
    '.hp[hidden],.hp-card[hidden],.hp-ring[hidden],.hp [hidden],.hp-card [hidden] { display:none!important; }' +
    '.hp { position:fixed; left:0; top:0; z-index:1001; width:170px; height:283px; pointer-events:none; } .hp.mini { width:100px; height:166px; }' +
    '.hp-fig,.hp-fig svg { position:absolute; inset:0; width:100%; height:100%; display:block; overflow:visible; } .hp-fig svg { transform-origin:50% 10%; } .hp-b:focus-visible { outline:3px solid var(--focus,#E2632B); }' +
    '.hp.mini .hp-b { width:96%; height:58%; cursor:pointer; } @media (hover:hover) { .hp.mini:has(.hp-b:hover) .hp-fig { transform:translateY(-3px); } } .hp-fig { transition:transform .15s; }' +
    '.hp-b { position:absolute; left:50%; bottom:0; width:48%; height:56%; translate:-50% 0; border:0; border-radius:40px; background:none; pointer-events:auto; }' +
    '.hp-tip { position:absolute; right:10px; bottom:60%; width:max-content; max-width:min(250px,calc(100vw - 24px)); padding:8px 14px; border:1px solid var(--soft-line,var(--line,#D9DCE1)); border-radius:14px 14px 4px 14px; background:var(--surface,#fff); color:var(--ink,#13232B); font:400 16px/1.45 var(--body,system-ui,sans-serif); } .hp-tip.l { right:auto; left:10px; border-radius:14px 14px 14px 4px; }' +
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
    '.hp-card .hp-who svg { flex:none; width:52px; height:52px; border-radius:9px; background:var(--tile,var(--bg-subtle,#EEF1F4)); }' +
    '.hp-card .hp-who b { display:block; font-size:17px; color:var(--ink,#13232B); }' +
    '.hp-card .hp-who[aria-pressed=true] { border-color:var(--accent,#0A6A88); background:var(--accent-soft,var(--bg-subtle,#E3F1F5)); box-shadow:inset 0 0 0 1px var(--accent,#0A6A88); }' +
    '.hp-card .hp-who:hover,.hp-card .hp-2:hover { border-color:var(--accent,#0A6A88); }' +
    '.hp-card .hp-note { margin-top:12px; font-size:15px; line-height:1.45; color:var(--muted,#55666E); }' +
    '.hp-menu { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin:12px 0 0; padding:0; list-style:none; } .hp-card .hp-menu :is(button,a) { display:flex; align-items:center; gap:10px; width:100%; min-height:52px; padding:6px 12px; border:1px solid var(--soft-line,var(--line,#D9DCE1)); border-radius:12px; background:none; color:inherit; font-weight:600; line-height:1.25; text-align:start; text-decoration:none; } .hp-card .hp-menu :is(button,a):hover { border-color:var(--accent,#0A6A88); background:var(--accent-soft,#E6F3F7); }' +
    '.hp-menu svg,.hp-menu i { flex:none; width:26px; height:26px; color:var(--accent-primary,var(--accent,#0A6A88)); font:700 15px/26px var(--data,monospace); font-style:normal; text-align:center; white-space:nowrap; } .hp-menu svg { fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round; }' +
    '.hp-foot { display:flex; align-items:center; gap:6px; margin-top:12px; padding-top:10px; border-top:1px solid var(--soft-line,var(--line,#D9DCE1)); font-size:15px; } .hp-foot .hp-sp { flex:1; } .hp-card .hp-foot .hp-who { min-height:48px; padding:2px; border-radius:50%; } .hp-foot .hp-who svg { width:44px; height:44px; border-radius:50%; } .hp-card .hp-foot .hp-v { display:flex; align-items:center; gap:8px; min-height:44px; padding:0 12px; border:1px solid var(--border-strong,#768791); border-radius:10px; background:none; } .hp-card .hp-foot .hp-v[aria-pressed=true] { border-color:var(--accent,#0A6A88); background:var(--accent-soft,#E6F3F7); } .hp-foot .hp-v svg { width:22px; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round; }' +
    '.hp-card .hp-hide { min-height:44px; padding:0 4px; border:0; background:none; color:var(--accent,#0A6A88); text-decoration:underline; text-underline-offset:3px; }' +
    '@media (max-width:759px),(max-height:499px) { .hp { width:112px; height:186px; } .hp.mini { width:70px; height:117px; } .hp-card { padding:14px 16px 12px; } .hp-card.say { width:min(330px,calc(100vw - 122px)); padding:12px 14px; } .hp-card .hp-say { font-size:17px; } .hp-card.say .hp-row { gap:6px; } .hp-card.say .hp-row button { padding:0 12px; } .hp-card.say .hp-snd { padding:0; } }' +
    '@media (max-height:499px) { .hp-card.say { width:min(460px,calc(100vw - 122px)); padding:8px 12px; } .hp-card.say .hp-h { display:none; } .hp-card .hp-say { font-size:16px; line-height:1.4; } .hp-card.say .hp-row { margin-top:6px; } }' +
    '@media print { .hp,.hp-card,.hp-ring { display:none!important; } }';


  function el(tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function small() { return innerWidth < 760 || innerHeight < 500; }
  function bar(sel, end) { var e = lab && doc.querySelector(sel), q = e && e.getBoundingClientRect(); return q && q.height && /fixed|sticky/.test(getComputedStyle(e).position) ? (end ? innerHeight - q.top : q.bottom) : 0; }   // the lab's top and bottom bars
  function build() {
    var css = el('style'); css.textContent = CSS; doc.head.appendChild(css);
    box = el('div', 'hp' + (lab ? ' mini' : '')); fig = el('div', 'hp-fig'); btn = el('button', 'hp-b'); btn.type = 'button';
    box.appendChild(fig); box.appendChild(btn); S = HelperStudent.create(fig, who); card = el('div', 'hp-card'); /* on the page only while it is open: other parts of a lab watch for it */ card.setAttribute('role', 'dialog'); ring = el('div', 'hp-ring'); ring.hidden = true;
    doc.body.appendChild(ring); doc.body.appendChild(box); card.addEventListener('click', onCard);
    btn.onclick = function () { if (state === 'rest' || state === 'story') open(); else if (state === 'card') close(); else stop(); };
    names();
  }
  function names() { btn.setAttribute('aria-label', T(WHO[who][0] + ', your guide', WHO[who][1] + '، المرشد')); }

  /* ---- drawing: only while something moves; at rest the student just blinks now and then ---- */
  function wake() { clearTimeout(nap); nap = 0; if (!raf && !doc.hidden && !box.hidden) { last = 0; raf = requestAnimationFrame(frame); } }
  function frame(now) {
    raf = 0; var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; var big = !lab || state === 'tour' && !mini; if (box.classList.contains('mini') === big) { var w0 = box.offsetWidth, h0 = box.offsetHeight; box.classList.toggle('mini', !big); if (pos) { pos.x += (w0 - box.offsetWidth) / 2; pos.y += h0 - box.offsetHeight; } }
    spot(); if (!pos) pos = { x: goal.x, y: goal.y }; var gx = goal.x, gy = goal.y; if (coming === 2) { gy = goal.y - innerHeight * 0.36; }   // chemistry: up from below first, then to the corner
    var dx = gx - pos.x, dy = gy - pos.y, far = Math.hypot(dx, dy), k = still.matches ? 1 : 1 - Math.exp(-dt * (coming ? 2 : 4.2)); if (coming && far < 26) { coming = coming === 2 ? 1 : 0; }
    pos.x += dx * k; pos.y += dy * k; if (far < 0.5 && !coming) { pos.x = goal.x; pos.y = goal.y; }
    var flying = !still.matches && (coming || far > 70 || fall > now) && !(small() && state === 'rest' && !coming);
    box.style.transform = 'translate3d(' + pos.x.toFixed(1) + 'px,' + (pos.y - (fall > now && state === 'rest' && !small() ? 14 : 0)).toFixed(1) + 'px,0)';
    var talk = mouthNow(now); place(); var hang = flying && ride === 'chute';
    S.ride(flying ? ride : ''); S.pose(hang ? 'hang' : flying ? 'rest' : pose.n, pose.a); S.talk(talk); if (state === 'tour' && !flying && target()) S.look(Math.sin(pose.a) * 0.9, -Math.cos(pose.a) * -0.5); S.draw(now / 1000, dt);
    if ((state === 'tour' || state === 'card') && still.matches === false) return wakeNext();
    if (far > 0.5 || flying || talk > 0 || S.moving()) return wakeNext();
    var w = S.blinkIn(); if (w < 0.06) return wakeNext(); nap = setTimeout(function () { S.skip(w); wake(); }, w * 1000);
  }
  function wakeNext() { if (!raf && !doc.hidden) raf = requestAnimationFrame(frame); }
  var pose = { n: 'rest', a: 0 }, ride = 'chute';
  function mouthNow(now) {
    if (audio && !audio.paused) { var c = mouth[Math.floor(audio.currentTime * FPS)]; return c ? c / 9 : 0; }
    return now < quietTalk ? Math.abs(Math.sin(now / 90)) * (0.45 + 0.4 * Math.sin(now / 370)) : 0;
  }

  /* ---- where the student stands ---- */
  function target() { var s = steps[at], e = state === 'tour' && s && s.el ? s.el() : null; if (e && window.StageTags) e = StageTags.tagOf(e); var q = e && e.getBoundingClientRect(); return q && q.width > 4 && q.height > 4 && getComputedStyle(e).visibility !== 'hidden' ? e : null; }
  function spot() {
    var W = root.clientWidth, H = innerHeight - bar('.lg-nav', true), w = box.offsetWidth, h = box.offsetHeight, rtl = lab ? root.hasAttribute('data-bars-rtl') : isAr(), t = target(), r = t && t.getBoundingClientRect(), side = rtl ? 8 : W - w - 8;
    if (!r || !r.width) { ring.hidden = true; if (lab) { goal.x = rtl ? 6 : W - w - 6; goal.y = innerHeight - h - 2; pose.n = state === 'card' ? 'wave' : 'rest'; return; } goal.x = side; goal.y = H - h - 6 + (state === 'rest' && small() ? h * 0.3 : 0); if (state === 'card') { pose.n = 'wave'; } else pose.n = 'rest'; return; }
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
    if (!card.parentNode || !pos) return; var W = root.clientWidth, H = innerHeight - bar('.lg-nav', true), top0 = bar('.topbar'), w = box.offsetWidth, h = box.offsetHeight, cw = card.offsetWidth, ch = card.offsetHeight, bx = goal.x, top = goal.y + h * 0.44, x, y, tg = target(), r = tg && tg.getBoundingClientRect();
    if (lab && !tg) {   // above the student, at the end of the bottom bar; the story stays inside the drawing, over its corner
      var sc = state === 'story' && !small() && [].filter.call(doc.querySelectorAll('.screen:not([hidden]) .scene'), function (e) { return e.getClientRects().length; })[0], b = goal.y + h * 0.4; if (sc) b = Math.min(b, sc.getBoundingClientRect().bottom - 2);
      x = goal.x < W / 2 ? 10 : W - cw - (sc ? 22 : 10); if (sc && goal.x < W / 2) x = 22; y = b - ch - 8;
    }
    else if (small() && state === 'card') { x = Math.max(10, Math.min(W - cw - 10, goal.x < W / 2 - w / 2 ? w + 4 : W - w - cw - 4)); y = cw + w > W ? goal.y + h * 0.42 - ch : H - ch - 14; }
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
  /* The stories of the labs: audio/story/<lab>.js has one entry for each text (its id is made from the words, see tools/story_voices.py). It is loaded with the first story. */
  var stem = (location.pathname.split('/').pop() || '').replace(/\.html$/, ''), asked = 0;
  function storyId(t) { t = t.replace(/[\u200e\u200f\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim(); for (var h = 2166136261, i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619) >>> 0; return ('0000000' + h.toString(16)).slice(-8); }
  function storyVoice() { if (asked || (' ' + (window.STORY_LABS || '') + ' ').indexOf(' ' + stem + ' ') < 0) return; asked = 1; var j = doc.createElement('script'); j.src = 'audio/story/' + stem + '.js'; j.onload = function () { if (state === 'story') { last0 = '-'; if (sound) tell.w = ''; tell(); } }; doc.head.appendChild(j); }
  function find(text) {   // the recorded line with exactly these words, in either language
    var H = window.HELPER_SAY || {}, k, q = window.STORY_SAY && storyId(text); if (q && STORY_SAY[q]) return [q, 'story']; for (k in H) if (H[k].en === text) return [k, 'en']; else if (H[k].ar === text) return [k, 'ar']; return null; }
  function say(id, then, text) {
    var f = text && find(text), L = f ? f[1] : isAr() ? 'ar' : 'en', line; if (f) id = f[0]; hush(); line = L === 'story' ? { story: text, mouth: STORY_SAY[id] } : (window.HELPER_SAY || {})[id];
    if (!line || !line[L]) { quietTalk = 0; if (sound && then) auto = setTimeout(then, 1500 + (text || '').length * 65); return; }   // no recording: time to read it
    if (!sound) { quietTalk = still.matches ? 0 : performance.now() + Math.min(2600, line[L].length * 34); wake(); return; }
    mouth = line.mouth[L === 'story' ? who : who + '-' + L] || ''; var a = audio = new Audio(L === 'story' ? 'audio/story/' + stem + '/' + id + '-' + who + '.mp3' : 'audio/helper/' + who + '-' + L + '-' + id + '.mp3');
    a.onended = function () { if (audio === a) { audio = null; if (then) auto = setTimeout(then, 900); } };
    var p = a.play(); if (p) p.catch(function () { if (audio === a) audio = null; }); wake();
  }

  /* ---- the card: the helper's own menu ---- */
  var ICON = { tour: '<path d="M12 21s7-6.2 7-11.500A7 7 0 0 0 5 9.500C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>', say: '<path d="M4 5h16v11h-8l-5 4v-4H4z"/>', how: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.5 0 1 1 3.5 2.300c-.7.3-1 .8-1 1.700M12 17h.01"/>', parts: '<path d="M4 6.500h9l7 5.5-7 5.500H4z"/><path d="M8 12h.01"/>', guide: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v13"/>', labs: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>', find: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>' };
  function pick(w, en, ar) { return '<button type="button" class="hp-who" data-who="' + w + '" aria-pressed="' + (who === w) + '"' + (en ? '' : ' aria-label="' + T(WHO[w][0] + (w === 'sami' ? ': male voice' : ': female voice'), WHO[w][1] + (w === 'sami' ? ': صوت رجالي' : ': صوت نسائي')) + '" title="' + T(WHO[w][0], WHO[w][1]) + '"') + '>' + HelperStudent.face(w) + (en ? '<span><b>' + T(WHO[w][0], WHO[w][1]) + '</b>' + T(en, ar) + '</span>' : '') + '</button>'; }
  function speaker() { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/>' + (sound ? '<path d="M15.500 9a4.300 4.3 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>' : '<path d="M16 9.500l5 5M21 9.500l-5 5"/>') + '</svg>'; }
  var items = [];
  /* The first visit: one quiet line over the student's head, no window and no buttons. It goes away by itself. In a lab with a story the story starts at once. */
  var tip = null;
  function untip() { if (tip) { tip.remove(); tip = null; } }
  function hint() {
    if (state !== 'rest' || box.hidden) return; if (lab && !small() && window.StageTags && StageTags.story()) { mark(); return; }
    untip(); tip = el('div', 'hp-tip' + (pos && pos.x < innerWidth / 2 ? ' l' : ''), T('Need help? Press me.', 'تحتاج مساعدة؟ اضغط عليّ.')); tip.lang = isAr() ? 'ar' : 'en'; tip.dir = isAr() ? 'rtl' : 'ltr'; box.appendChild(tip); setTimeout(function () { mark(); untip(); }, 9000);
  }
  function open() {
    untip(); hush(); tale = null; if (window.StageTags) StageTags.close();
    state = 'card'; box.hidden = false; if (!lab) put('helper-hide', null); ring.hidden = true; card.className = 'hp-card'; show(); card.dir = isAr() ? 'rtl' : 'ltr'; card.lang = isAr() ? 'ar' : 'en';
    card.setAttribute('aria-label', T('Your guide', 'المرشد')); var x = '<button type="button" class="hp-x" aria-label="' + T('Close', 'إغلاق') + '">✕</button>';
    if (lab) {
      items = lab.menu(); card.innerHTML = x + '<h2>' + T('What do you need?', 'بماذا أساعدك؟') + '</h2><ul class="hp-menu">' + items.map(function (i, k) { var pic = i.icon === 'solve' ? '<i dir="ltr">x=?</i>' : '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[i.icon] + '</svg>'; return '<li>' + (i.href ? '<a href="' + i.href + '">' + pic + '<span>' + i.text + '</span></a>' : '<button type="button" data-do="' + k + '">' + pic + '<span>' + i.text + '</span></button>') + '</li>'; }).join('') + '</ul>' +
        '<div class="hp-foot" role="group" aria-label="' + T('Voice', 'الصوت') + '"><button type="button" class="hp-v" data-voice="1" aria-pressed="' + sound + '">' + speaker() + (sound ? T('Voice on', 'الصوت يعمل') : T('Voice off', 'الصوت متوقف')) + '</button><span class="hp-sp"></span>' + pick('sami') + pick('noura') + '</div><p class="hp-note" style="margin-top:8px">' + T('Computer-made voices.', 'أصوات من صنع الحاسوب.') + '</p>'; wake(); return;
    }
    card.innerHTML = x + '<h2>' + T("Hi, I'm " + WHO[who][0] + '.', 'مرحبًا، أنا ' + WHO[who][1] + '.') + '</h2><p>' + T('Shall I show you around the site?', 'هل أريك الموقع؟') + '</p>' +
      '<div class="hp-row"><button type="button" class="hp-go" data-go="on">' + T('Yes, with voice', 'نعم، بالصوت') + '</button><button type="button" class="hp-2" data-go="off">' + T('Yes, no sound', 'نعم، بدون صوت') + '</button></div>' +
      '<ul class="hp-menu"><li><a href="solver.html"><i dir="ltr">x=?</i><span>' + T('Solve an exercise', 'حُلّ تمرينًا') + '</span></a></li><li><button type="button" data-find="1"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICON.find + '</svg><span>' + T('Find a lab', 'ابحث عن مختبر') + '</span></button></li></ul>' +
      '<p class="hp-lab" id="hpPick">' + T('Choose your guide', 'اختر المرشد') + '</p><div class="hp-pick" role="group" aria-labelledby="hpPick">' + pick('sami', 'Male voice', 'صوت رجالي') + pick('noura', 'Female voice', 'صوت نسائي') + '</div>' +
      '<p class="hp-note">' + T('Computer-made voices. Your choice stays on this device.', 'أصوات من صنع الحاسوب. يبقى اختيارك على هذا الجهاز.') + '  <button type="button" class="hp-hide">' + T('Hide the guide', 'إخفاء المرشد') + '</button></p>';
    wake();
  }
  function show() { if (card.parentNode) card.remove(); doc.body.appendChild(card); }
  function onCard(e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.go) { sound = b.dataset.go === 'on'; put('helper-sound', sound ? 'on' : 'off'); mark(); tour(); }
    else if (b.dataset.do) { var it = items[+b.dataset.do]; mark(); if (!it.stay) close(); it.run(); }
    else if (b.dataset.voice) { sound = !sound; put('helper-sound', sound ? 'on' : 'off'); open(); if (sound) say('me-' + who); card.querySelector('[data-voice]').focus({ preventScroll: true }); }
    else if (b.dataset.find) { mark(); close(); var fi = doc.querySelector('input[type=search]'); if (fi) { fi.scrollIntoView({ block: 'center', behavior: still.matches ? 'auto' : 'smooth' }); fi.focus({ preventScroll: true }); } }
    else if (b.dataset.tale) { var ts = StageTags.story(), tb = ts && (b.dataset.tale === '1' ? ts.next : ts.back); if (tb) tb.click(); else if (ts && ts.pick) { ts.pick.selectedIndex = Math.max(0, Math.min(ts.n - 1, ts.pick.selectedIndex + +b.dataset.tale)); ts.pick.dispatchEvent(new Event('change', { bubbles: true })); } setTimeout(tell, 60); }
    else if (b.dataset.who) { who = b.dataset.who; put('helper', who); names(); if (S) S.set(who); open(); window.dispatchEvent(new Event('helper-who')); var on = sound; sound = true; say('me-' + who); sound = on; var n = card.querySelector('[data-who="' + who + '"]'); if (n) n.focus({ preventScroll: true }); }
    else if (b.classList.contains('hp-hide')) { mark(); close(); box.hidden = true; put('helper-hide', '1'); }
    else if (b.classList.contains('hp-x')) { mark(); if (state === 'tour') stop(); else { if (state === 'story') put('helper-story', 'off'); close(); } }
    else if (b.dataset.step) go(+b.dataset.step);
    else if (b.dataset.sound) { sound = !sound; put('helper-sound', sound ? 'on' : 'off'); if (state === 'story') { last0 = ''; tell(); } else { sayStep(); buttons(); } }
  }
  function mark() { put('tour:' + seenKey, '1'); put('tour:any', '1'); }
  function close() {
    var had = card.contains(doc.activeElement); hush(); card.remove(); ring.hidden = true; state = 'rest'; tale = null; mini = false; if (had) btn.focus({ preventScroll: true }); wake();
  }

  /* ---- the guided story of a screen, told in the speech bubble ---- */
  function story(asked) {
    var t = window.StageTags && StageTags.story(); if (!t) return false; if (asked) put('helper-story', null); hush(); state = 'story'; tale = t; storyVoice(); last0 = ''; ring.hidden = true; card.className = 'hp-card say tale'; card.setAttribute('aria-label', T('Story', 'القصة'));
    card.innerHTML = '<button type="button" class="hp-x"></button><div aria-live="polite"><h3 class="hp-h"></h3><p class="hp-say"></p></div><div class="hp-row"><button type="button" class="hp-2" data-tale="-1"></button><button type="button" class="hp-go" data-tale="1"></button><button type="button" class="hp-snd" data-sound="1"></button><span class="hp-n"></span></div>'; show(); tell(); if (asked) card.querySelector('.hp-go').focus({ preventScroll: true }); return true;
  }
  function tell() {   // the words come from the lab's own story, in the lab's language
    if (state !== 'story') return; var t = StageTags.story(); if (!t) { close(); return; } var sig = [t.title, t.text, t.at, t.ar, sound, t.next && t.next.disabled, t.go].join('|'); if (sig === last0) return; var first = last0 === '', words = t.title + '|' + t.text; last0 = sig; var q = function (s) { return card.querySelector(s); }, W = function (en, ar) { return t.ar ? ar : en; };
    card.dir = t.ar ? 'rtl' : 'ltr'; card.lang = t.ar ? 'ar' : 'en'; q('.hp-x').textContent = '✕'; q('.hp-x').setAttribute('aria-label', W('Close', 'إغلاق')); q('.hp-h').textContent = t.title; q('.hp-say').textContent = t.text === t.title ? '' : t.text;
    var b = q('[data-tale="-1"]'), n = q('[data-tale="1"]'); b.textContent = W('Back', 'السابق'); n.textContent = t.go || W('Next', 'التالي'); n.disabled = !!(t.go && t.next.disabled); b.hidden = t.at < 2; n.hidden = t.n > 0 && t.at >= t.n && !t.go; q('.hp-n').textContent = t.at ? t.at + W(' of ', ' من ') + t.n : ''; var s = q('.hp-snd'); s.hidden = !find(t.text); s.innerHTML = speaker(); s.setAttribute('aria-label', W('Voice', 'الصوت')); s.setAttribute('aria-pressed', String(sound));
    if (words !== tell.w || first) { tell.w = words; if (!first || sound) { hush(); var f = find(t.text); if (f) say(f[0], null, t.text); else if (!still.matches) { quietTalk = performance.now() + Math.min(2600, t.text.length * 34); } } } wake();
  }

  /* ---- showing the page ---- */
  function tour(list) {
    hush(); mini = !!list; if (window.StageTags) StageTags.close(); if (lab) steps = list || lab.steps(); tale = null; state = 'tour'; at = -1; card.className = 'hp-card say'; show(); card.innerHTML = '<button type="button" class="hp-x" aria-label="' + T('Stop', 'إيقاف') + '">✕</button><div aria-live="polite"><h3 class="hp-h" hidden></h3><p class="hp-say"></p></div><div class="hp-row"><button type="button" class="hp-2" data-step="-1">' + T('Back', 'السابق') + '</button><button type="button" class="hp-go" data-step="1"></button><button type="button" class="hp-snd" data-sound="1"></button><span class="hp-n"></span></div>';
    go(1); card.querySelector('[data-step="1"]').focus({ preventScroll: true });
  }
  function id() { var i = steps[at].id; return i === 'hi' ? 'hi-' + who : i; }
  function words() { return steps[at].text || HELPER_SAY[id()][isAr() ? 'ar' : 'en']; }
  function buttons() {
    card.querySelector('.hp-say').textContent = words(); var h = card.querySelector('.hp-h'); h.hidden = !steps[at].title; h.textContent = steps[at].title || ''; var b = card.querySelector('[data-step="-1"]'); b.hidden = at < 1;
    card.querySelector('[data-step="1"]').textContent = at === steps.length - 1 ? T('Done', 'تم') : T('Next', 'التالي'); card.querySelector('.hp-n').textContent = (at + 1) + T(' of ', ' من ') + steps.length;
    var s = card.querySelector('.hp-snd'); s.innerHTML = speaker(); s.setAttribute('aria-label', T('Voice', 'الصوت')); s.setAttribute('aria-pressed', String(sound));
  }
  function sayStep() { var n = at; say(id(), at < steps.length - 1 ? function () { if (state === 'tour' && at === n) go(1); } : null, steps[at].text); }
  function bring(top) {   // in a lab: scroll the part into the space between the two bars
    var t = target(); if (!t || t.closest('.lg-nav,.topbar,.sa-fab')) return; var q = t.getBoundingClientRect(), tb = bar('.topbar'), lo = innerHeight - bar('.lg-nav', true); if (!top && q.top >= tb - 1 && (q.bottom <= lo || q.top < tb + 40)) return;
    t.style.scrollMarginTop = tb + 12 + 'px'; t.scrollIntoView({ block: small() || q.height > lo - tb ? 'start' : 'center', behavior: still.matches ? 'auto' : 'smooth' });
  }
  function go(d) {
    var s = steps[at]; if (s && s.off) s.off(); pressing = false; at += d; if (at >= steps.length) return stop(true); if (at < 0) at = 0; s = steps[at];
    var t = s.el && s.el(); if (t && window.StageTags) t = StageTags.tagOf(t); if (s.el && (!t || !t.getClientRects().length)) return go(d < 0 && at > 0 ? -1 : 1);
    if (s.on) { pressing = !!s.press; s.on(); setTimeout(function () { if (steps[at] === s) pressing = false; }, 1500); }
    t = target(); if (t && lab) { bring(small()); var n = at; setTimeout(function () { if (state === 'tour' && at === n) bring(false); }, 900); }   // again: some labs change their layout when the tour starts
    else if (t) { var r = t.getBoundingClientRect(), H = innerHeight, want = small() ? Math.max(12, Math.min(90, H * 0.5 - r.height)) : Math.max(24, (H - r.height) * 0.42);
      if (small() || r.top < 20 || r.bottom > H - 40) scrollTo({ top: scrollY + r.top - want, behavior: still.matches ? 'auto' : 'smooth' }); }
    buttons(); sayStep(); wake();
  }
  function stop(done) { var s = steps[at]; if (s && s.off) s.off(); if (Helper.onEnd) Helper.onEnd(); at = -1; close(); if (done && S && !still.matches) { pose.n = 'rest'; } }

  /* ---- start ---- */
  function start(o) {
    steps = o.steps || []; Helper.onEnd = o.end; seenKey = o.key || 'home'; build(); box.hidden = !lab && get('helper-hide', '') === '1';
    if (lab && !still.matches && !doc.hidden) { spot(); coming = ride === 'bubble' ? 2 : 1; pos = { x: goal.x, y: ride === 'bubble' ? innerHeight + 10 : -box.offsetHeight }; } wake();
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && state !== 'rest' && !e.defaultPrevented) { if (state === 'tour') stop(); else if (state === 'story') close(); else { mark(); close(); } } });
    doc.addEventListener('visibilitychange', function () { if (doc.hidden) { cancelAnimationFrame(raf); raf = 0; if (audio) audio.pause(); } else { if (audio) audio.play(); wake(); } });
    addEventListener('resize', wake);
    if (lab) {
      var was = isAr(), check = function () { if (isAr() === was) return; was = isAr(); names(); if (state === 'tour') stop(); else if (state === 'card') open(); };
      new MutationObserver(check).observe(root, { attributes: true, attributeFilter: ['lang', 'data-lab-lang'] });
      document.addEventListener('click', function () { setTimeout(check, 60); });   // some labs change their words but not the page's language
      var seenScreen = null; setInterval(function () {   // a screen with a story: the student tells it, unless the visitor closed it before
        if (doc.hidden || !window.StageTags) return; if (state === 'story') tell(); if (doc.querySelector('.lg-home')) { if (state === 'story') close(); seenScreen = null; return; }
        var now = root.getAttribute('data-screen'); if (now === seenScreen || coming || state !== 'rest' && state !== 'story' || doc.querySelector('dialog[open],.lg-panel,.lh-panel,.tour-tip')) return; seenScreen = now; if (state === 'story') { last0 = ''; return; }
        if (!small() && get('helper-story', '') !== 'off' && get('tour:any', '') === '1') story();
      }, 350);
      return;
    }
    var y0 = scrollY; addEventListener('scroll', function () { if (scrollY - y0 > 24 && state === 'rest') fall = performance.now() + 320; y0 = scrollY; if (state !== 'rest' || fall) wake(); }, { passive: true });   // going down the page: the parachute opens
    addEventListener('pointermove', function (e) { if (state !== 'tour' && e.pointerType === 'mouse' && pos && !still.matches) { S.look((e.clientX - pos.x - box.offsetWidth / 2) / 500, (e.clientY - pos.y - box.offsetHeight * 0.62) / 400); if (nap || !raf) wake(); } }, { passive: true });
    doc.addEventListener('site-lang', function () { names(); if (state === 'tour') stop(); else if (state === 'card') open(); });
    if (!box.hidden && get('tour:any', '') !== '1' && get('tour:' + seenKey, '') !== '1') setTimeout(hint, 1600);
  }
  window.Helper = { start: start, lab: function (o) { lab = o; ride = o.kind === 'chem' ? 'bubble' : 'chute'; start({ key: o.key, end: o.end }); }, stop: function () { if (state === 'tour') stop(); else if (state !== 'rest') close(); }, story: function () { return story(true); }, tour: function () { tour(); },
    explain: function () { tour(lab.pages().map(function (t) { return { text: t }; })); }, hint: hint, open: function () { if (state === 'tour') stop(); open(); var g = card.querySelector('.hp-go'); if (g) g.focus({ preventScroll: true }); } };
})();
