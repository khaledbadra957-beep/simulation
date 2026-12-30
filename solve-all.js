/* solve-all.js — the floating "x=?" icon in every lab. It opens solver.html (one solver for all the labs).
   On a laptop or smartboard the solver sits beside the lab, and the lab stays in use; one button makes it a big window.
   On a phone it fills the screen. Students can drag the icon to any place on the left or right edge; every page remembers it.
   lab-guide.js (labs) and hand-kit.js (camera labs) load this file, so a lab needs nothing of its own.
   The solver page loads only when a student first opens it, and it keeps the exercise when it closes. */
(function () {
  'use strict';
  if (window.SolveAll || window.SolvePage || !window.HTMLDialogElement) return;
  var D = null, F = null, B = null, big = false, root = document.documentElement, KEY = 'solve-spot', HELLO = 'solve-hello', SIZE = 60;
  var T = { en: { name: 'Solve any exercise', hello: 'Solve an exercise', close: 'Close the solver', big: 'Big window', side: 'Beside the lab' }, ar: { name: 'حُلّ أي تمرين', hello: 'حُلّ تمرينًا', close: 'إغلاق الحلّال', big: 'نافذة كبيرة', side: 'بجانب المختبر' } };
  var ic = function (d) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var I = { x: ic('<path d="M6 6l12 12M18 6L6 18"/>'), big: ic('<path d="M9 4H4v5M15 4h5v5M20 15v5h-5M4 15v5h5"/>'), side: ic('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M14 5v14"/>') };
  var CSS =
    '.sa-fab{position:fixed;z-index:58;box-sizing:border-box;width:60px!important;height:60px;min-height:0;margin:0!important;padding:0!important;display:flex;align-items:center;justify-content:center;border:3px solid var(--surface,#fff);border-radius:30px;background:var(--accent,#0A6A88);color:var(--on-accent,#fff);box-shadow:0 2px 5px rgba(10,20,25,.28),0 8px 22px rgba(10,20,25,.28);cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;transition:transform .16s ease,box-shadow .16s ease,left .2s ease,top .2s ease}' +
    '.sa-fab i{flex:none;width:54px;text-align:center;font:700 19px/1 var(--data,monospace);font-style:normal;letter-spacing:-.03em;pointer-events:none}' +
    '.sa-fab b{overflow:hidden;max-width:0;font:700 16px/1 var(--body,sans-serif);white-space:nowrap;pointer-events:none;transition:max-width .28s ease,padding .28s ease}.sa-fab[dir="rtl"] b{line-height:1.65}' +
    '.sa-fab.wide{width:max-content!important}.sa-fab.wide b{max-width:200px;padding-inline-end:20px}' +
    '@media (hover:hover){.sa-fab:hover{transform:scale(1.05);background:var(--accent-primary-hover,var(--accent,#0A6A88))}}' +
    '.sa-fab:focus-visible,.sa-bt:focus-visible{outline:3px solid var(--focus,#0A6A88);outline-offset:3px}' +
    '.sa-fab.drag{cursor:grabbing;transform:scale(1.1);transition:transform .16s ease;box-shadow:0 4px 8px rgba(10,20,25,.3),0 16px 34px rgba(10,20,25,.34)}.sa-fab[hidden]{display:none!important}' +
    /* the solver: a side panel or a big window */
    '.sa{box-sizing:border-box;position:fixed;margin:0;padding:0;max-width:none;max-height:none;border:1px solid var(--line,#D9DCE1);overflow:hidden;background:var(--bg,#F4F5F7);color:var(--ink,#13232B);z-index:58}' +
    '.sa.side{top:var(--sa-top,56px);bottom:var(--sa-bot,64px);left:auto;right:0;width:440px;height:auto;border-width:0 0 0 1px;box-shadow:-8px 0 24px rgba(10,20,25,.12)}.sa.side.l{right:auto;left:0;border-width:0 1px 0 0;box-shadow:8px 0 24px rgba(10,20,25,.12)}' +
    '.sa.big{inset:20px;margin:auto;width:min(1200px,calc(100vw - 40px));height:calc(100dvh - 40px);border-radius:16px}.sa::backdrop{background:var(--bg-scrim,rgba(10,20,25,.55))}' +
    '.sa iframe{position:absolute;inset:0;width:100%;height:100%;border:0}.sa .sa-w{position:absolute;inset:80px 16px auto;text-align:center;margin:0;font:400 16px/1.5 var(--body)}' +
    '.sa .sa-tools{position:absolute;top:8px;right:12px;z-index:1;display:flex;gap:6px;direction:ltr}' +
    '.sa .sa-bt{display:inline-flex;align-items:center;justify-content:center;width:44px!important;height:44px;min-height:0;margin:0!important;padding:0!important;border-radius:10px;border:1.5px solid var(--border-strong,#768791);background:var(--surface,#fff);color:var(--ink,#13232B);cursor:pointer}.sa .sa-bt:hover{background:var(--bg-subtle,#EEF1F4)}' +
    /* the lab makes room, so nothing is hidden behind the solver */
    '@media (min-width:1180px){html.stage-ui.sa-r .screens{right:440px}html.stage-ui.sa-l .screens{left:440px}html:not(.stage-ui).sa-r body{padding-right:440px}html:not(.stage-ui).sa-l body{padding-left:440px}}' +
    'html:is(.sa-r,.sa-l) .lg-help.lg-float{display:none!important}' +
    /* the last lines of a page or panel can always scroll out from under the icon */
    '@media (min-width:861px){.stage-ui .screen>.panel::after{content:"";display:block;flex:none;height:56px}}' +
    '@media (max-width:860px){.stage-ui .screens{padding-bottom:calc(var(--bar-h,64px) + 88px + env(safe-area-inset-bottom,0px))!important}.sa.big{inset:0;width:100vw;height:100dvh;border:0;border-radius:0}.sa .sa-size{display:none}}' +
    '@media (max-width:860px){.sa-fab{width:50px!important;height:50px;border-width:2px;border-radius:25px}.sa-fab i{width:46px;font-size:16px}}' +
    '@media (prefers-reduced-motion:reduce){.sa-fab,.sa-fab b{transition:none!important}}@media print{.sa-fab,.sa{display:none!important}}';
  function arabic() { return (window.PageLang ? PageLang.ar() : root.lang === 'ar') || !!document.querySelector('.screen:not([hidden]) .panel[dir="rtl"], .screen:not([hidden])[dir="rtl"], main[dir="rtl"]'); }
  function dark() { var t = root.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
  function small() { return innerWidth <= 860; }
  function get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---- where the icon is ---- */
  function edge(sel, end) { var e = document.querySelector(sel), r = e && e.getBoundingClientRect(); return r && r.height && getComputedStyle(e).position === 'fixed' ? (end ? innerHeight - r.top : r.bottom) : 0; }
  function limits() { var h = B.offsetHeight || SIZE, t = edge('.topbar') + 10, b = innerHeight - edge('.lg-nav', true) - h - 12; return [t, Math.max(t, b)]; }
  function rest() {   // no choice yet: the bottom corner, above anything that stays at the bottom of the screen
    var y = limits()[1];
    [].forEach.call(document.querySelectorAll('.lg-help.lg-float,.screen:not([hidden]) :is(.transport,.sx-btns)'), function (e) { var p = getComputedStyle(e).position, r = e.getBoundingClientRect(); if ((p === 'fixed' || p === 'sticky') && r.height) y = Math.min(y, innerHeight - edge('.lg-nav', true) - r.height - B.offsetHeight - 20); });
    return small() ? clear(y) : y;
  }
  /* on a phone: the lowest place at this edge where the icon covers no button, no drawing and no words. If there is none, words may be covered. */
  function clear(y) {
    var w = B.classList.contains('wide') ? 60 : B.offsetWidth, h = B.offsetHeight, l = root.hasAttribute('data-bars-rtl') ? 8 : innerWidth - 8 - w, T = document.querySelector('.topbar'), min = Math.max(limits()[0], y - 260, T ? T.getBoundingClientRect().bottom + 6 : 0), R = [], S = document.querySelector('.screen:not([hidden])'); if (!S) return y;
    [].forEach.call(S.querySelectorAll('button,a,input,select,summary,canvas,svg,img'), function (e) { if (e.getClientRects().length) R.push(e.getBoundingClientRect()); });
    for (var g = document.createRange(), k = document.createTreeWalker(S, NodeFilter.SHOW_TEXT), n; (n = k.nextNode());) if (n.nodeValue.trim() && n.parentElement.getClientRects().length) { g.selectNodeContents(n); [].forEach.call(g.getClientRects(), function (q) { R.push({ left: q.left, right: q.right, top: q.top, bottom: q.bottom, width: q.width, words: 1 }); }); }
    R = R.filter(function (r) { return r.width > 1 && r.right > l - 4 && r.left < l + w + 4 && r.bottom > min && r.top < y + h; });
    for (var pass = 0; pass < 2; pass++) for (var t = y; t >= min; t -= 6) if (!R.some(function (r) { return !(pass && r.words) && r.bottom > t - 3 && r.top < t + h + 3; })) return t;
    return y;
  }
  function offer() { return small() && document.querySelector('.tour-offer'); }   // on a phone there is no room for the tour card and the icon together
  function busy() { return offer() || [].some.call(document.querySelectorAll('.sx'), function (e) { return e.offsetParent; }); }   // the Exercise screen of a lab is a solver already
  function put1() {
    B.hidden = !!(D && D.open) || busy(); if (B.hidden) return;
    var s = get(KEY), L = limits(), left = s ? s.l : root.hasAttribute('data-bars-rtl'), y = s ? L[0] + s.y * (L[1] - L[0]) : rest();
    B.style.top = Math.max(L[0], Math.min(L[1], y)) + 'px'; var x = small() ? '8px' : '16px'; B.style.left = left ? x : 'auto'; B.style.right = left ? 'auto' : x;
    inBar(!s);
  }
  /* Yellow bench look, wide screen, not moved yet: the icon waits in the bar below, beside Reset, where it covers nothing. Dragging it works as before. */
  function inBar(fresh) {
    var r = document.querySelector('.lg-nav .btn-reset'), t = document.querySelector('.lg-nav .scr'), ok = fresh && !small() && root.classList.contains('look-bench') && r && t; B.classList.remove('in-bar'); if (!ok) return;
    r = r.getBoundingClientRect(); t = t.getBoundingClientRect(); var rtl = r.left < t.left; if ((rtl ? t.left - r.right : r.left - t.right) < 84) return;
    B.classList.add('in-bar'); B.style.top = r.top + r.height / 2 - 22 + 'px'; B.style.left = rtl ? r.right + 10 + 'px' : 'auto'; B.style.right = rtl ? 'auto' : innerWidth - r.left + 10 + 'px';
  }
  function drag() {
    var a = null, moved = false;
    B.addEventListener('pointerdown', function (e) { if (e.button) return; var r = B.getBoundingClientRect(); a = { x: e.clientX, y: e.clientY, l: r.left, t: r.top }; moved = false; B.setPointerCapture(e.pointerId); });
    B.addEventListener('pointermove', function (e) {
      if (!a) return; var dx = e.clientX - a.x, dy = e.clientY - a.y; if (!moved && Math.hypot(dx, dy) < 7) return;
      if (!moved) { moved = true; narrow(); B.classList.add('drag'); } var L = limits();
      B.style.right = 'auto'; B.style.left = Math.max(6, Math.min(innerWidth - B.offsetWidth - 6, a.l + dx)) + 'px'; B.style.top = Math.max(L[0], Math.min(L[1], a.t + dy)) + 'px';
    });
    function end() { if (!a) return; a = null; B.classList.remove('drag'); if (moved) { var r = B.getBoundingClientRect(), L = limits(); save(r.left + r.width / 2 < innerWidth / 2, r.top, L); } }
    B.addEventListener('pointerup', end); B.addEventListener('pointercancel', end);
    B.addEventListener('click', function (e) { if (moved) { moved = false; e.preventDefault(); return; } open(); });
    B.addEventListener('keydown', function (e) {   // the arrow keys move it too
      var r = B.getBoundingClientRect(), L = limits(), k = e.key; if (!/^Arrow/.test(k)) return; e.preventDefault(); narrow();
      save(k === 'ArrowLeft' ? true : k === 'ArrowRight' ? false : r.left < innerWidth / 2, r.top + (k === 'ArrowUp' ? -40 : k === 'ArrowDown' ? 40 : 0), L);
    });
  }
  function save(l, y, L) { put(HELLO, 1); put(KEY, { l: l, y: Math.max(0, Math.min(1, (y - L[0]) / Math.max(1, L[1] - L[0]))) }); put1(); }
  function words() { var a = arabic(), t = T[a ? 'ar' : 'en']; B.dir = a ? 'rtl' : 'ltr'; B.lang = a ? 'ar' : 'en'; B.title = t.name; B.setAttribute('aria-label', t.name); B.lastChild.textContent = t.hello; }
  function narrow() { B.classList.remove('wide'); }

  /* ---- the solver ---- */
  function open() {
    var ar = arabic(), was = D && D.dataset.ar, tag = document.querySelector('.tb-tag'), at = B.getBoundingClientRect(); narrow(); put(HELLO, 1);
    if (!D) {
      D = document.createElement('dialog'); D.setAttribute('aria-label', 'Solve any exercise / حُلّ أي تمرين');
      D.innerHTML = '<p class="sa-w">Loading… / جارٍ التحميل…</p><iframe title="Solve any exercise / حُلّ أي تمرين"></iframe><div class="sa-tools"><button type="button" class="sa-bt sa-size"></button><button type="button" class="sa-bt sa-x">' + I.x + '</button></div>'; F = D.querySelector('iframe');
      F.src = 'solver.html?embed=1&from=' + encodeURIComponent(location.pathname.split('/').pop().replace(/\.html$/, '')) + (/chem|كيمياء/i.test(tag ? tag.textContent : '') ? '&sub=chem' : '') + (ar ? '&lang=ar' : '') + '&theme=' + (dark() ? 'dark' : 'light');
      D.querySelector('.sa-x').onclick = close; D.querySelector('.sa-size').onclick = function () { big = !big; show(); }; D.addEventListener('click', function (e) { if (e.target === D) close(); });
      D.addEventListener('close', shut); document.body.appendChild(D);
    } else { var P = F.contentWindow && F.contentWindow.SolvePage; if (P) { P.setTheme(dark() ? 'dark' : 'light'); if (String(ar) !== was) P.setLang(ar ? 'ar' : 'en'); } }
    D.dataset.ar = String(ar); D.dataset.left = at.left + at.width / 2 < innerWidth / 2 ? '1' : ''; lang = ar ? 'ar' : 'en'; show();
  }
  var lang = 'en', turning = false;
  function show() {
    var wide = !small() && !big, l = D.dataset.left; if (D.open) { turning = true; D.close(); }
    D.className = 'sa ' + (wide ? 'side' + (l ? ' l' : '') : 'big'); D.style.setProperty('--sa-top', edge('.topbar') + 'px'); D.style.setProperty('--sa-bot', edge('.lg-nav', true) + 'px');
    root.classList.toggle('sa-r', wide && !l); root.classList.toggle('sa-l', wide && !!l); B.hidden = true; label(lang);
    if (wide) D.show(); else D.showModal(); room();
  }
  function room() { requestAnimationFrame(function () { window.dispatchEvent(new Event('resize')); }); }   // the drawings measure their space again
  function shut() { if (turning) { turning = false; return; } root.classList.remove('sa-r', 'sa-l'); put1(); room(); B.focus({ preventScroll: true }); }
  function label(L) { lang = L === 'ar' ? 'ar' : 'en'; var t = T[lang], x = D.querySelector('.sa-x'), z = D.querySelector('.sa-size'); x.title = t.close; x.setAttribute('aria-label', t.close); z.innerHTML = big ? I.side : I.big; z.title = big ? t.side : t.big; z.setAttribute('aria-label', z.title); }   // the solver page calls this when its language changes
  function close() { if (D && D.open) D.close(); }

  function place() {
    var nav = document.querySelector('.lg-nav'); if (!document.body || !nav && !window.HandKit) return false;
    var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
    B = document.createElement('button'); B.type = 'button'; B.className = 'sa-fab'; B.setAttribute('aria-haspopup', 'dialog'); B.innerHTML = '<i aria-hidden="true" dir="ltr">x=?</i><b aria-hidden="true"></b>';
    document.body.appendChild(B); words(); put1(); drag();
    function hello() { if (get(HELLO) || offer()) return; B.classList.add('wide'); setTimeout(function () { narrow(); put(HELLO, 1); }, 9000); }   // the first time, it says what it is
    hello(); var had = !!offer(); new MutationObserver(function () { var now = !!offer(); if (now === had) return; had = now; if (now) narrow(); else hello(); put1(); }).observe(document.body, { childList: true });
    addEventListener('resize', function () { if (!B.classList.contains('drag')) put1(); });
    var was = state(), t1, t2;   // some labs set the same language again and again: only a real change moves the icon
    function state() { return arabic() + ['lang', 'dir', 'data-bars-rtl', 'data-screen'].map(function (a) { return root.getAttribute(a); }).join('|'); }
    new MutationObserver(function () { var now = state(); if (now === was) return; was = now; words(); put1(); clearTimeout(t1); clearTimeout(t2); t1 = setTimeout(put1, 400); t2 = setTimeout(put1, 1500); }).observe(root, { attributes: true, attributeFilter: ['lang', 'dir', 'data-bars-rtl', 'data-screen'] });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && D && D.open && D.classList.contains('side') && document.querySelectorAll('dialog[open]').length === 1) close(); });
    return true;
  }
  window.SolveAll = { open: open, close: close, label: label };
  var n = 0; (function wait() { if (!place() && n++ < 40) setTimeout(wait, 250); })();
})();
