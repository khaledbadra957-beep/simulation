/* solve-all.js — the "Solve" button in every lab. It opens solver.html (one solver for all the labs) in a window over the lab.
   lab-guide.js loads this file, so a lab needs nothing of its own. The solver page loads only when a student first opens it,
   and it keeps the exercise when the window closes. */
(function () {
  'use strict';
  if (window.SolveAll || window.SolvePage) return;
  var D = null, F = null, root = document.documentElement;
  var CSS = '.lg-nav .sa-btn{flex:none!important;width:auto!important;margin:0!important;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 14px;border-radius:999px;border:2px solid var(--accent,#0A6A88);background:var(--surface,#fff);color:var(--accent,#0A6A88);font:700 15px/1 var(--body);cursor:pointer}' +
    '.lg-nav .sa-btn i{font:700 15px/1 var(--data,monospace);font-style:normal;white-space:nowrap}.lg-nav .sa-btn:hover{background:var(--bg-subtle,#EEF1F4)}.sa-btn:focus-visible,.sa-x:focus-visible{outline:3px solid var(--focus,#0A6A88);outline-offset:2px}' +
    '@media (max-width:560px){.lg-nav .sa-btn span{display:none}.lg-nav .sa-btn{width:44px!important;padding:0}}' +
    '.sa{box-sizing:border-box;width:min(1200px,calc(100vw - 40px));height:calc(100dvh - 40px);max-width:none;max-height:none;padding:0;border:1px solid var(--line,#D9DCE1);border-radius:16px;overflow:hidden;background:var(--bg,#F4F5F7);color:var(--ink,#13232B)}.sa::backdrop{background:rgba(10,20,25,.55)}' +
    '.sa iframe{position:absolute;inset:0;width:100%;height:100%;border:0}.sa .sa-w{position:absolute;inset:80px 16px auto;text-align:center;margin:0;font:400 16px/1.5 var(--body)}' +
    '.sa .sa-x{position:absolute;width:auto!important;margin:0!important;top:8px;right:14px;z-index:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:88px;height:44px;padding:0 14px;border-radius:10px;border:1.5px solid var(--border-strong,#768791);background:var(--surface,#fff);color:var(--ink,#13232B);font:700 15px/1 var(--body);cursor:pointer}' +
    '@media (max-width:859px){.sa{width:100vw;height:100dvh;border:0;border-radius:0}}@media print{.sa-btn{display:none!important}}';
  function arabic() { return root.lang === 'ar' || !!document.querySelector('.screen:not([hidden]) .panel[dir="rtl"], .screen:not([hidden])[dir="rtl"], main[dir="rtl"]'); }
  function dark() { var t = root.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
  function open() {
    var ar = arabic(), was = D && D.dataset.ar, tag = document.querySelector('.tb-tag');
    if (!D) {
      D = document.createElement('dialog'); D.className = 'sa'; D.setAttribute('aria-label', 'Solve any exercise / حُلّ أي تمرين');
      D.innerHTML = '<p class="sa-w">Loading… / جارٍ التحميل…</p><iframe title="Solve any exercise / حُلّ أي تمرين"></iframe><button type="button" class="sa-x"></button>'; F = D.querySelector('iframe');
      F.src = 'solver.html?embed=1&from=' + encodeURIComponent(location.pathname.split('/').pop().replace(/\.html$/, '')) + (/chem/i.test(tag ? tag.textContent : '') ? '&sub=chem' : '') + (ar ? '&lang=ar' : '') + '&theme=' + (dark() ? 'dark' : 'light');
      D.querySelector('.sa-x').onclick = close; D.addEventListener('click', function (e) { if (e.target === D) close(); }); document.body.appendChild(D);
    } else { var P = F.contentWindow && F.contentWindow.SolvePage; if (P) { P.setTheme(dark() ? 'dark' : 'light'); if (String(ar) !== was) P.setLang(ar ? 'ar' : 'en'); } }
    D.dataset.ar = String(ar); label(ar ? 'ar' : 'en'); D.showModal();
  }
  function label(L) { D.querySelector('.sa-x').textContent = L === 'ar' ? 'إغلاق' : 'Close'; }   // the solver page calls this when its language changes
  function close() { if (D && D.open) D.close(); }
  function place() {
    var nav = document.querySelector('.lg-nav'); if (!nav) return false; if (nav.querySelector('.sa-btn')) return true;
    var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sa-btn'; b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-label', 'Solve any exercise / حُلّ أي تمرين'); b.title = 'Solve any exercise';
    b.innerHTML = '<i aria-hidden="true" dir="ltr">x=?</i><span></span>'; b.onclick = open;
    var say = function () { b.lastChild.textContent = root.lang === 'ar' ? 'حُلّ' : 'Solve'; }; say(); new MutationObserver(say).observe(root, { attributes: true, attributeFilter: ['lang'] }); nav.insertBefore(b, nav.querySelector('.btn-reset') || nav.querySelector('.lg-btn')); return true;
  }
  window.SolveAll = { open: open, close: close, label: label };
  var n = 0; if (window.HTMLDialogElement) (function wait() { if (!place() && n++ < 40) setTimeout(wait, 250); })();
})();
