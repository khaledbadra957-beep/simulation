/* parts.js — numbered part labels (the “Parts” button) + a "Find the part" quiz on top of any lab drawing (canvas or SVG).
   Light on purpose: no libraries, no 3D, nothing runs while the labels and quiz are closed.
   Idea from the Robotics Lab "Labels / Find the part" screens, rebuilt in plain 2D.

   const api = LabParts.attach({
     key: 'titration',              // best score is remembered on this device under this key
     wrap: el,                      // position:relative box that holds the drawing
     stage: canvasOrSvg,            // the drawing itself (clicks are caught above it during the quiz)
     bar: el,                       // where the two buttons go
     parts: () => [{ id, name, what, hint, q, x, y, boxes: [[x0,y0,x1,y1], …], show: true }],   // CSS px inside wrap
     max: 6,                        // questions per round
     tr: (en, ar) => en             // optional: the lab's own language function; then call api.lang() after a language change
   });
   A part can instead give el: a CSS selector (inside wrap) or a function returning element(s) of an SVG/HTML drawing;
   its boxes are then measured, and the marker goes on side pos: 'l' | 'r' | 't' | 'b' | 'c' (plus dx, dy).
   api.refresh() re-reads the positions (call after the drawing changes size). */
/* best results per page, read by the homepage cards: localStorage 'best:<page>' = {fp:{s,n}, su:seconds} */
function siteBest(edit) { try { var f = (location.pathname.split('/').pop() || 'index.html'), k = 'best:' + f, r = JSON.parse(localStorage.getItem(k) || '{}') || {}; edit(r); localStorage.setItem(k, JSON.stringify(r)); } catch (e) { } }
window.siteBest = siteBest;
(function () {
  'use strict';
  var CSS = '.lp-layer{position:absolute;inset:0;pointer-events:none;z-index:3}' +
    '.lp-m{position:absolute;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;border:2px solid var(--ink,#13232B);background:var(--stage,#fff);color:var(--ink,#13232B);font:700 12px/20px system-ui,sans-serif;text-align:center;padding:0;cursor:pointer;pointer-events:auto;box-shadow:0 2px 6px rgba(0,0,0,.25)}' +
    '.lp-m:hover,.lp-m.on{background:var(--accent,#0A6A88);border-color:var(--accent,#0A6A88);color:var(--accent-ink,#fff)}' +
    '.lp-hi{position:absolute;border:3px solid var(--accent,#0A6A88);border-radius:8px;box-shadow:0 0 0 4px rgba(10,106,136,.18);pointer-events:none;transition:all .2s}' +
    '.lp-hi.ok{border-color:var(--ok,#1E8A55);box-shadow:0 0 0 4px rgba(30,138,85,.2)}.lp-hi.bad{border-color:var(--bad,#C0392B);box-shadow:0 0 0 4px rgba(192,57,43,.2)}' +
    '.lp-catch{position:absolute;inset:0;cursor:crosshair;pointer-events:auto;z-index:2}' +
    '.lp-hcol{min-width:0}.lp-panel button,.lp-hbar button{width:auto}.lp-hbar{display:flex;justify-content:flex-end;gap:8px;margin-bottom:8px;flex-wrap:wrap}' +
    '.lp-panel{background:var(--stage,#fff);border:1.5px solid var(--line,#C6D2D1);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:8px;margin-top:10px}' +
    '.lp-panel.lp-float{position:absolute;top:10px;width:min(300px,40%);max-height:calc(100% - 20px);overflow:auto;margin:0;z-index:5;box-shadow:0 10px 30px -10px rgba(0,0,0,.35)}.lp-panel[hidden]{display:none}.lp-k{display:flex;justify-content:space-between;gap:8px;font:600 12px/1.3 ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--muted,#52646C)}' +
    '.lp-list{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:2px 12px}' +
    '.lp-list button{display:flex;gap:8px;align-items:center;width:100%;text-align:start;border:0;background:none;padding:4px 2px;font:inherit;color:inherit;cursor:pointer;border-radius:6px}.lp-list button:hover,.lp-list button.on{background:var(--surface,#F8FAF9)}' +
    '.lp-list i{flex:none;width:20px;height:20px;border-radius:50%;border:1.5px solid currentColor;font:700 11px/17px system-ui;text-align:center;font-style:normal}' +
    '.lp-card h4{margin:0;font-size:1.05rem}.lp-card p{margin:2px 0 0}.lp-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.lp-row .sp{flex:1}' +
    '.lp-q{margin:0;font-size:1.08rem;font-weight:700}.lp-bars{display:flex;gap:4px}.lp-bars i{flex:1;height:4px;border-radius:2px;background:var(--line,#C6D2D1)}.lp-bars i.d{background:var(--ink,#13232B)}.lp-bars i.ok{background:var(--ok,#1E8A55)}.lp-bars i.no{background:var(--bad,#C0392B)}' +
    '.lp-fb{margin:0;padding:7px 10px;border-radius:9px;font-weight:700}.lp-fb.ok{color:var(--ok,#1E8A55);background:rgba(30,138,85,.1)}.lp-fb.bad{color:var(--bad,#C0392B);background:rgba(192,57,43,.1)}.lp-fb.info{background:var(--surface,#F8FAF9)}';
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var ICON_L = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="display:inline-block;width:16px;height:16px;flex:none;vertical-align:-3px;margin:0 5px 0 0" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6.5h9.2l6.8 5.5-6.8 5.5H4z"/></svg>';
  var ICON_Q = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style="display:inline-block;width:16px;height:16px;flex:none;vertical-align:-3px;margin:0 5px 0 0" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.2"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>';

  function attach(o) {
    if (!document.getElementById('lp-css')) { var st = el('style'); st.id = 'lp-css'; st.textContent = CSS; document.head.appendChild(st); }
    if (getComputedStyle(o.wrap).position === 'static') o.wrap.style.position = 'relative';
    var T = o.tr || function (en) { return en; }, isAr = function () { return T('en', 'ar') === 'ar'; };
    var wrap = o.wrap, layer = el('div', 'lp-layer'), hi = el('div', 'lp-hi'), catcher = el('div', 'lp-catch'), panel = el('div', 'lp-panel');
    hi.hidden = true; catcher.hidden = true; panel.hidden = true; layer.appendChild(hi); wrap.appendChild(layer); wrap.appendChild(catcher); wrap.parentNode.insertBefore(panel, wrap.nextSibling);
    var bL = el('button', 'btn small', ICON_L + T('Parts', 'الأجزاء')), bQ = el('button', 'btn small', ICON_Q + T('Find the part', 'أين الجزء؟'));
    bL.dataset.lp = 'parts'; bQ.dataset.lp = 'quiz';
    [bL, bQ].forEach(function (b) { b.type = 'button'; b.style.whiteSpace = 'nowrap'; b.style.display = 'inline-flex'; b.style.alignItems = 'center'; b.style.flexDirection = 'row'; b.setAttribute('aria-pressed', 'false'); o.bar.appendChild(b); });
    var mode = null, sel = -1, P = [], timer = 0, Q = null, marks = { ids: '', list: [] }, KEY = 'lp:' + (o.key || location.pathname);
    function best() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
    function list() {
      var wr = wrap.getBoundingClientRect();
      return (o.parts() || []).filter(function (p) { return p.show !== false; }).map(function (p) {
        if (!p.el) return scaled(p);
        var els = typeof p.el === 'function' ? p.el() : wrap.querySelectorAll(p.el); if (!els) return null; if (els.nodeType) els = [els];
        var boxes = []; Array.prototype.forEach.call(els, function (e) { var r = e.getBoundingClientRect(); var bx = [Math.max(0, r.left - wr.left), Math.max(0, r.top - wr.top), Math.min(wr.width, r.right - wr.left), Math.min(wr.height, r.bottom - wr.top)]; if (bx[2] - bx[0] > 1 && bx[3] - bx[1] > 1) boxes.push(bx); });   // only the part you can see (tables that scroll sideways)
        if (!boxes.length) return null; var q = {}; for (var k in p) q[k] = p[k]; q.boxes = boxes; var b = boxOf(q), pos = p.pos || 'l', W = wrap.clientWidth;
        if (pos === 'l' && b[0] < 26) pos = 'r'; if (pos === 'r' && b[2] > W - 26) pos = 'l';
        q.x = pos === 'l' ? b[0] - 14 : pos === 'r' ? b[2] + 14 : (b[0] + b[2]) / 2; q.y = pos === 't' ? b[1] - 14 : pos === 'b' ? b[3] + 14 : (b[1] + b[3]) / 2;
        if (p.dx) q.x += p.dx; if (p.dy) q.y += p.dy; return q;
      }).filter(Boolean);
    }
    /* Present mode draws the canvas bigger (stage.__k); the lab gives the places in the units of the drawing */
    function scaled(p) { var k = (o.stage && o.stage.__k) || 1; if (k === 1) return p; var q = {}; for (var i in p) q[i] = p[i]; q.x = p.x * k; q.y = p.y * k; q.boxes = p.boxes.map(function (b) { return b.map(function (v) { return v * k; }); }); return q; }
    function boxOf(p) { var b = p.boxes[0].slice(); p.boxes.forEach(function (q) { b[0] = Math.min(b[0], q[0]); b[1] = Math.min(b[1], q[1]); b[2] = Math.max(b[2], q[2]); b[3] = Math.max(b[3], q[3]); }); return b; }
    function showHi(p, cls) { if (!p) { hi.hidden = true; return; } var b = boxOf(p), pad = 4; hi.hidden = false; hi.className = 'lp-hi' + (cls ? ' ' + cls : ''); hi.style.left = (b[0] - pad) + 'px'; hi.style.top = (b[1] - pad) + 'px'; hi.style.width = (b[2] - b[0] + 2 * pad) + 'px'; hi.style.height = (b[3] - b[1] + 2 * pad) + 'px'; }
    function place() {
      P = list(); var W = wrap.clientWidth, H = wrap.clientHeight, ids = mode === 'labels' ? P.map(function (p) { return p.id; }).join(',') : '';
      if (ids !== marks.ids) { marks.list.forEach(function (m) { m.remove(); }); marks = { ids: ids, list: [] };
        if (mode === 'labels') P.forEach(function (p, i) { var m = el('button', 'lp-m', String(i + 1)); m.type = 'button'; m.title = p.name; m.setAttribute('aria-label', (i + 1) + ': ' + p.name); m.onclick = function () { pick(i); }; layer.appendChild(m); marks.list.push(m); }); }
      marks.list.forEach(function (m, i) { var p = P[i]; m.classList.toggle('on', i === sel); m.style.left = Math.max(12, Math.min(W - 12, p.x)) + 'px'; m.style.top = Math.max(12, Math.min(H - 12, p.y)) + 'px'; });
      if (mode === 'labels') showHi(sel >= 0 ? P[sel] : null); else if (Q && Q.show) showHi(Q.show.p, Q.show.cls);
      if (mode) float_();
    }
    function float_() {
      var fl = o.float !== false && wrap.closest('.stage-ui') && wrap.clientWidth >= 640;
      if (fl) { if (panel.parentNode !== wrap) wrap.appendChild(panel); panel.classList.add('lp-float');
        var W = wrap.clientWidth, pw = panel.offsetWidth || 300, ph = panel.offsetHeight || 200, cost = function (x0) { var c = 0; P.forEach(function (p) { p.boxes.forEach(function (b) { var ox = Math.max(0, Math.min(b[2], x0 + pw) - Math.max(b[0], x0)), oy = Math.max(0, Math.min(b[3], 10 + ph) - Math.max(b[1], 10)); c += ox * oy; }); if (p.x > x0 && p.x < x0 + pw && p.y < 10 + ph) c += 400; }); return c; };
        if (cost(W - 10 - pw) < cost(10)) { panel.style.right = '10px'; panel.style.left = 'auto'; } else { panel.style.left = '10px'; panel.style.right = 'auto'; } }
      else if (panel.classList.contains('lp-float') || panel.parentNode === wrap) { panel.classList.remove('lp-float'); panel.style.left = panel.style.right = ''; wrap.parentNode.insertBefore(panel, wrap.nextSibling); }
    }
    function loop() { clearInterval(timer); if (mode) timer = setInterval(place, 400); }
    /* ---------- labels ---------- */
    function renderLabels() {
      var h = '<div class="lp-k"><span>' + T('Parts', 'الأجزاء') + ' · ' + P.length + '</span><button class="btn small" type="button" data-x>' + T('Close', 'إغلاق') + '</button></div>';
      if (sel >= 0) { var p = P[sel]; h += '<div class="lp-card"><h4>' + (sel + 1) + ' · ' + esc(p.name) + '</h4><p>' + p.what + '</p></div><div class="lp-row"><button class="btn small" type="button" data-pv>' + T('← Back', '→ السابق') + '</button><button class="btn small" type="button" data-nx>' + T('Next →', 'التالي ←') + '</button><span class="sp"></span><button class="btn small" type="button" data-all>' + T('All parts', 'كل الأجزاء') + '</button></div>'; }
      else h += '<ol class="lp-list">' + P.map(function (p, i) { return '<li><button type="button" data-i="' + i + '"><i>' + (i + 1) + '</i>' + esc(p.name) + '</button></li>'; }).join('') + '</ol><p class="lp-k" style="text-transform:none;letter-spacing:0">' + T('Tap a number on the drawing or a name here.', 'اضغط رقمًا على الرسم أو اسمًا هنا.') + '</p>';
      panel.innerHTML = h;
      panel.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { pick(+b.dataset.i); }; });
      var q = function (s) { return panel.querySelector(s); };
      if (q('[data-pv]')) q('[data-pv]').onclick = function () { pick((sel - 1 + P.length) % P.length); };
      if (q('[data-nx]')) q('[data-nx]').onclick = function () { pick((sel + 1) % P.length); };
      if (q('[data-all]')) q('[data-all]').onclick = function () { sel = -1; renderLabels(); place(); };
      q('[data-x]').onclick = close;
    }
    function pick(i) { sel = i; renderLabels(); place(); }
    /* ---------- quiz ---------- */
    function startQuiz() {
      P = list(); var qs = shuffle(P.filter(function (p) { return p.quiz !== false; })).slice(0, o.max || 6);
      Q = { qs: qs, i: 0, score: 0, res: [], tries: 0, hinted: false, done: false, show: null, fb: null }; renderQuiz();
    }
    function renderQuiz() {
      var n = Q.qs.length, h = '<div class="lp-k"><span>' + T('Find the part', 'أين الجزء؟') + '</span><span>' + (Q.done ? T('Done', 'انتهى') : T('Question ' + (Q.i + 1) + ' of ' + n, 'السؤال ' + (Q.i + 1) + ' من ' + n)) + '</span></div><div class="lp-bars">' +
        Q.qs.map(function (_, k) { return '<i class="' + (Q.res[k] === true ? 'ok' : Q.res[k] === false ? 'no' : k === Q.i && !Q.done ? 'd' : '') + '"></i>'; }).join('') + '</div>';
      if (Q.done) { var b = best(), msg = Q.score === n ? T('Flawless — you know this equipment by sight.', 'ممتاز! تعرف كل الأجزاء.') : Q.score >= n - 2 ? T('Nice work. One more round and you’ll get them all.', 'أحسنت. جولة أخرى وتعرفها كلها.') : T('Open Parts, look again, then try another round.', 'افتح «الأجزاء» وراجعها، ثم جرّب جولة أخرى.');
        h += '<p class="lp-q">' + T('Score', 'النتيجة') + ': ' + Q.score + ' / ' + n + '</p><p style="margin:0">' + msg + (b ? T(' Best on this device: ', ' أفضل نتيجة على هذا الجهاز: ') + b.s + ' / ' + b.n + '.' : '') + '</p><div class="lp-row"><button class="btn small primary" type="button" data-again>' + T('Play again', 'العب مجددًا') + '</button><button class="btn small" type="button" data-lab>' + T('Show the parts', 'أظهر الأجزاء') + '</button><span class="sp"></span><button class="btn small" type="button" data-x>' + T('Close', 'إغلاق') + '</button></div>'; }
      else { var p = Q.qs[Q.i];
        h += '<p class="lp-q">' + esc(p.q || 'Find the ' + (/^[A-Z][a-z]/.test(p.name) ? p.name[0].toLowerCase() + p.name.slice(1) : p.name) + '.') + '</p>' + (Q.fb ? '<p class="lp-fb ' + Q.fb[0] + '">' + Q.fb[1] + '</p>' : '<p class="lp-k" style="text-transform:none;letter-spacing:0">' + T('Click it on the drawing.', 'اضغط عليه في الرسم.') + '</p>') +
          '<div class="lp-row">' + (Q.show && Q.show.cls !== 'bad' ? '<button class="btn small primary" type="button" data-next>' + T('Next →', 'التالي ←') + '</button>' : '<button class="btn small" type="button" data-hint>' + T('Hint', 'تلميح') + '</button><button class="btn small" type="button" data-skip>' + T('Skip', 'تخطَّ') + '</button>') + '<span class="sp"></span><span class="lp-k">' + T('Score', 'النتيجة') + ' ' + Q.score + '</span><button class="btn small" type="button" data-x>' + T('Close', 'إغلاق') + '</button></div>'; }
      panel.innerHTML = h; var q = function (s) { return panel.querySelector(s); };
      if (q('[data-hint]')) q('[data-hint]').onclick = function () { Q.hinted = true; Q.fb = ['info', esc(Q.qs[Q.i].hint || 'Look at the labels: ' + Q.qs[Q.i].name + '.')]; renderQuiz(); };
      if (q('[data-skip]')) q('[data-skip]').onclick = function () { Q.res[Q.i] = false; Q.show = { p: Q.qs[Q.i], cls: '' }; Q.fb = ['bad', T('Answer: ', 'الإجابة: ') + esc(Q.qs[Q.i].name) + T('. It is outlined on the drawing.', '. وهو محدد على الرسم.')]; renderQuiz(); place(); };
      if (q('[data-next]')) q('[data-next]').onclick = next;
      if (q('[data-again]')) q('[data-again]').onclick = startQuiz;
      if (q('[data-lab]')) q('[data-lab]').onclick = function () { open('labels'); };
      q('[data-x]').onclick = close;
    }
    function next() { Q.i++; Q.tries = 0; Q.hinted = false; Q.show = null; Q.fb = null; showHi(null);
      if (Q.i >= Q.qs.length) { Q.done = true; var b = best(); if (!b || Q.score / Q.qs.length > b.s / b.n) { try { localStorage.setItem(KEY, JSON.stringify({ s: Q.score, n: Q.qs.length })); } catch (e) { } }
        siteBest(function (r) { if (!r.fp || Q.score / Q.qs.length > r.fp.s / r.fp.n) r.fp = { s: Q.score, n: Q.qs.length }; }); }
      renderQuiz(); }
    function hit(x, y) { var best_ = null, bd = 1e9; P.forEach(function (p) { p.boxes.forEach(function (b) { var pad = 6; if (x >= b[0] - pad && x <= b[2] + pad && y >= b[1] - pad && y <= b[3] + pad) { var a = (b[2] - b[0]) * (b[3] - b[1]); if (a < bd) { bd = a; best_ = p; } } }); }); return best_; }
    [catcher, layer].forEach(function (x) { x.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); });   // keep clicks away from labs that grab on pointerdown
    catcher.addEventListener('click', function (e) {
      if (mode !== 'quiz' || !Q || Q.done || (Q.show && Q.show.cls !== 'bad')) return; P = list();
      var r = wrap.getBoundingClientRect(), p = hit(e.clientX - r.left, e.clientY - r.top), want = Q.qs[Q.i];
      if (p && p.id === want.id) { var first = Q.tries === 0 && !Q.hinted; if (Q.res[Q.i] == null) Q.res[Q.i] = first; if (first) Q.score++; Q.show = { p: p, cls: 'ok' }; Q.fb = ['ok', T('Correct — ', 'صحيح: ') + esc(p.name) + '. ' + p.what]; }
      else { Q.tries++; Q.show = p ? { p: p, cls: 'bad' } : null; Q.fb = ['bad', p ? isAr() ? 'ليس هذا. هذا: ' + esc(p.name) + '. حاول مرة أخرى.' : 'Not quite — that is the ' + esc(/^[A-Z][a-z]/.test(p.name) ? p.name[0].toLowerCase() + p.name.slice(1) : p.name) + '. Try again.' : T('Not quite. Try again.', 'ليس هذا. حاول مرة أخرى.')]; }
      renderQuiz(); place();
    });
    /* ---------- open / close ---------- */
    function open(m) { mode = m; sel = -1; Q = m === 'quiz' ? Q : null; bL.setAttribute('aria-pressed', String(m === 'labels')); bQ.setAttribute('aria-pressed', String(m === 'quiz')); catcher.hidden = m !== 'quiz'; panel.hidden = false; showHi(null);
      P = list(); if (m === 'labels') renderLabels(); else startQuiz(); place(); loop(); }
    function close() { mode = null; Q = null; sel = -1; clearInterval(timer); panel.hidden = true; catcher.hidden = true; showHi(null); place(); bL.setAttribute('aria-pressed', 'false'); bQ.setAttribute('aria-pressed', 'false'); }
    bL.onclick = function () { mode === 'labels' ? close() : open('labels'); };
    bQ.onclick = function () { mode === 'quiz' ? close() : open('quiz'); };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mode) close(); });
    /* the lab changed its language: new words on the two buttons and in an open panel (an open quiz starts again) */
    function relang() {
      bL.lastChild.textContent = T('Parts', 'الأجزاء'); bQ.lastChild.textContent = T('Find the part', 'أين الجزء؟');
      if (isAr()) { panel.dir = 'rtl'; panel.lang = 'ar'; } else { panel.removeAttribute('dir'); panel.removeAttribute('lang'); }
      marks.ids = ''; marks.list.forEach(function (m) { m.remove(); }); marks.list = [];
      if (mode === 'labels') { P = list(); renderLabels(); } else if (mode === 'quiz') { showHi(null); startQuiz(); }
      place();
    }
    return { lang: relang, refresh: place, close: close, open: open, parts: list, hit: function (x, y) { P = list(); var p = hit(x, y); return p && p.id; }, get mode() { return mode; } };
  }
  /* map viewBox coordinates of an <svg> (preserveAspectRatio "xMidYMid meet") to CSS px inside wrap */
  function svgMap(svg, wrap) {
    var vb = svg.viewBox && svg.viewBox.baseVal, r = svg.getBoundingClientRect(), w = wrap.getBoundingClientRect();
    if (!vb || !vb.width) return { X: function (x) { return x + r.left - w.left; }, Y: function (y) { return y + r.top - w.top; }, B: function (a, b, c, d) { return [a + r.left - w.left, b + r.top - w.top, c + r.left - w.left, d + r.top - w.top]; } };
    var k = Math.min(r.width / vb.width, r.height / vb.height), ox = r.left - w.left + (r.width - vb.width * k) / 2 - vb.x * k, oy = r.top - w.top + (r.height - vb.height * k) / 2 - vb.y * k;
    var X = function (x) { return ox + x * k; }, Y = function (y) { return oy + y * k; };
    return { X: X, Y: Y, k: k, B: function (a, b, c, d) { return [X(a), Y(b), X(c), Y(d)]; } };
  }

  /* 3-D camera labs (hand-kit.js): parts are three.js objects (obj) or world boxes (wb:[x0,y0,z0,x1,y1,z1]); boxes are projected to the stage */
  function hand(K, o) {
    var T = K.T, stage = o.stage, col = el('div', 'lp-hcol'), bar = el('div', 'lp-hbar');
    stage.parentNode.insertBefore(col, stage); col.appendChild(bar); col.appendChild(stage);
    var bx = new T.Box3(), tmp = new T.Box3(), v = new T.Vector3();
    function vis(m) { for (; m; m = m.parent) if (!m.visible) return false; return true; }
    function wbox(obj) { bx.makeEmpty(); obj.updateMatrixWorld(true); obj.traverse(function (m) { if ((m.isMesh || m.isSprite) && m.geometry && vis(m)) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); tmp.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); bx.union(tmp); } }); return bx.isEmpty() ? null : bx.clone(); }
    function sbox(b) { var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (var i = 0; i < 8; i++) { v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).project(K.cam); var sx = (v.x + 1) / 2 * K.W, sy = (1 - v.y) / 2 * K.H; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); }
      x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(K.W, x1); y1 = Math.min(K.H, y1); return x1 - x0 < 2 || y1 - y0 < 2 ? null : [x0, y0, x1, y1]; }
    function parts() { if (!stage.getClientRects().length) return []; var L = [];
      var G = { gog: ['Safety goggles', 'Protect your eyes from splashes. Wear them the whole time you work at the bench.', 'Find the safety goggles.'], coat: ['Lab coat', 'Protects your skin and clothes from spills.', 'Find the lab coat.'], gloves: ['Gloves', 'Protect your hands from chemicals that irritate, burn or stain.', 'Find the gloves.'] };
      var gear = o.gear === false ? [] : K.items.filter(function (it) { var u = it.userData; return u.managed && G[u.gear] && !u.hidden; }).map(function (it) { var g = G[it.userData.gear]; return { id: 'gear-' + it.userData.gear, name: g[0], what: g[1], q: g[2], hint: 'The safety kit at the side of the bench.', obj: it, at: 't' }; });
      o.parts().concat(gear).forEach(function (p) { if (!p) return; var B = [];
        [].concat(p.obj || []).forEach(function (ob) { if (ob && vis(ob)) { var w = wbox(ob); if (w) { var s = sbox(w); if (s) B.push(s); } } });
        (p.wb || []).forEach(function (w) { var s = sbox(new T.Box3(new T.Vector3(w[0], w[1], w[2]), new T.Vector3(w[3], w[4], w[5]))); if (s) B.push(s); });
        if (!B.length) return;
        var U = B.reduce(function (a, b) { return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]; }), at = p.at || 'r', cx = (U[0] + U[2]) / 2, cy = (U[1] + U[3]) / 2, x, y;
        if (at === 'r') { x = U[2] + 12; y = cy; if (x > K.W - 12) x = U[0] - 12; } else if (at === 'l') { x = U[0] - 12; y = cy; if (x < 12) x = U[2] + 12; }
        else if (at === 't') { x = cx; y = U[1] - 12; if (y < 12) y = U[3] + 12; } else if (at === 'c') { x = cx; y = cy; } else { x = cx; y = U[3] + 12; if (y > K.H - 12) y = U[1] - 12; }
        L.push(Object.assign({}, p, { obj: null, wb: null, boxes: B, x: Math.max(12, Math.min(K.W - 12, x)), y: Math.max(12, Math.min(K.H - 12, y)) }));
      }); return L; }
    return attach({ key: o.key, wrap: stage, stage: stage, bar: bar, parts: parts, max: o.max || 5, float: false });
  }
  window.LabParts = { attach: attach, svgMap: svgMap, hand: hand };
})();
