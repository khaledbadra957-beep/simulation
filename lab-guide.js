/* Lab Guide — one shared helper for every simulation on the site.
   Adds a "Guide" button that opens a panel with two sides:
   Students: the big idea, a "Try this" checklist (ticks are remembered on this device), words to know.
   Teachers: learning goals, a lesson flow (its length is the sum of the steps), common misconceptions, discussion questions.
   Also adds Present mode (bigger text, no intro paragraph) for the classroom screen.
   Content lives in lab-guide-text.js (GUIDES), keyed by the page's file name, and loads when the Guide button is pressed. */
/* Present mode: one switch for the button in the top bar and the one in the guide. The choice stays on in every lab. */
(function () {
  'use strict';
  if (window.LabPresent) return;
  var root = document.documentElement, KEY = 'lg:present';
  function isOn() { return root.classList.contains('lg-present'); }
  function set(on) {
    root.classList.toggle('lg-present', on);
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {}
    window.dispatchEvent(new Event('labpresent')); window.dispatchEvent(new Event('resize'));
  }
  window.LabPresent = { on: isOn, toggle: function () { set(!isOn()); } };
  try { if (localStorage.getItem(KEY) === '1') root.classList.add('lg-present'); } catch (e) {}
})();

(function () {
  'use strict';
  /* The guide text (GUIDES and ANSWERS) is in lab-guide-text.js. It loads the first time the Guide button is
     pressed, so every page downloads less when it opens. HAS lists the pages that have a guide. */
  var HAS = [
    'capacitors-lab.html',
    'chemical-change-lab.html',
    'chemical-equilibrium-lab.html',
    'enthalpy-lab.html',
    'entropy-lab.html',
    'equilibrium-table-lab.html',
    'esterification-lab.html',
    'five-types-of-chemical-reactions.html',
    'galvanic-cell-lab.html',
    'keplers-laws.html',
    'kinetics-lab.html',
    'solutions-lab.html',
    'acids-bases-ph-lab.html',
    'ionic-compounds-lab.html',
    'solid-state-lab.html',
    'molecule-shapes-lab.html',
    'mole-lab.html',
    'density-lab.html',
    'mixtures-lab.html',
    'atom-lab.html',
    'redox-lab.html',
    'electrolysis-lab.html',
    'organic-reactions-lab.html',
    'nuclear-lab.html',
    'states-of-matter-lab.html',
    'work-machines-lab.html',
    'roller-coaster-lab.html',
    'motion-graphs-lab.html',
    'forces-lab.html',
    'ramp-friction-lab.html',
    'projectile-circular-lab.html',
    'momentum-lab.html',
    'optics-lab.html',
    'fluids-lab.html',
    'waveoptics-lab.html',
    'magnetism-lab.html',
    'shm-lab.html',
    'sound-lab.html',
    'generators-lab.html',
    'power-circuits-lab.html',
    'quantum-lab.html',
    'charged-waves-lab.html',
    'binding-energy-lab.html',
    'light-lab.html',
    'gravitation-lab.html',
    'chemistry-of-life-lab.html',
    'thermal-energy-lab.html',
    'airdrop-lab.html',
    'electrons-lab.html',
    'charge-lab.html',
    'gas-laws-lab.html',
    'organic-naming-lab.html',
    'pulse-at-a-boundary.html',
    'reaction-rates-lab.html',
    'resonance-on-a-string.html',
    'titration-lab.html',
    'torque-lab.html',
    'wave-speed-lab.html',
  ];

  var file = (location.pathname.split('/').pop() || 'index.html').split('?')[0];
  if (HAS.indexOf(file) < 0) return;
  var G = null, A = [], loading = null;
  function withText(done) {
    if (G) { done(); return; }
    if (loading) { loading.push(done); return; }
    loading = [done];
    var finish = function () {
      var T = window.LabGuideText, waiting = loading; loading = null;
      if (!T || !T.guides[file]) return;
      G = T.guides[file]; A = T.answers[file] || [];
      waiting.forEach(function (f) { f(); });
    };
    if (window.LabGuideText) { finish(); return; }
    var sc = document.createElement('script'); sc.src = 'lab-guide-text.js';
    sc.onload = finish; sc.onerror = function () { sc.remove(); loading = null; };
    document.head.appendChild(sc);
  }

  var css = '' +
    '.lg-btn{position:fixed;right:max(14px,env(safe-area-inset-right,0px));bottom:max(14px,env(safe-area-inset-bottom,0px));z-index:60;display:flex;align-items:center;gap:8px;' +
    'font:700 15px/1 var(--body,system-ui,-apple-system,"Segoe UI",sans-serif);padding:12px 16px;border-radius:999px;border:0;cursor:pointer;background:#0A6A88;color:#fff;box-shadow:0 6px 18px rgba(0,0,0,.22)}' +
    '.lg-btn:focus-visible,.lg-x:focus-visible,.lg-tab:focus-visible,.lg-pres:focus-visible{outline:3px solid #F59E5B;outline-offset:2px}' +
    '.lg-btn .q{width:20px;height:20px;border-radius:50%;background:#fff;color:#0A6A88;display:inline-flex;align-items:center;justify-content:center;font-size:13px}' +
    '.lg-back{position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:70}' +
    '.lg-panel{position:fixed;top:0;right:0;bottom:0;width:min(440px,100vw);z-index:71;background:Canvas;color:CanvasText;box-shadow:-10px 0 30px rgba(0,0,0,.25);display:flex;flex-direction:column;' +
    'font:16px/1.5 var(--body,system-ui,-apple-system,"Segoe UI",sans-serif);padding-top:env(safe-area-inset-top,0px)}' +
    '.lg-head{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:14px 16px 8px}' +
    '.lg-head b{font-size:18px}' +
    '.lg-x{border:1.5px solid color-mix(in srgb,CanvasText 25%,transparent);background:none;color:inherit;border-radius:9px;padding:6px 12px;font:600 14px var(--body,system-ui);cursor:pointer}' +
    '.lg-tabs{display:flex;gap:4px;padding:0 16px;border-bottom:1.5px solid color-mix(in srgb,CanvasText 18%,transparent)}' +
    '.lg-tab{border:0;background:none;color:inherit;opacity:.65;padding:10px 12px;font:700 15px var(--body,system-ui);border-bottom:3px solid transparent;margin-bottom:-1.5px;cursor:pointer}' +
    '.lg-tab[aria-selected="true"]{opacity:1;border-bottom-color:#0A6A88}' +
    '.lg-body{overflow:auto;padding:14px 16px 28px;display:flex;flex-direction:column;gap:14px}' +
    '.lg-big{margin:0;padding:12px 14px;border-left:4px solid #0A6A88;background:color-mix(in srgb,#0A6A88 10%,transparent);border-radius:0 10px 10px 0;font-weight:600}' +
    '.lg-body h3{margin:4px 0 0;font-size:13px;letter-spacing:.08em;text-transform:uppercase;opacity:.7}' +
    '.lg-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}' +
    '.lg-list label{display:flex;gap:10px;align-items:flex-start;padding:8px 10px;border-radius:10px;border:1.5px solid color-mix(in srgb,CanvasText 14%,transparent);cursor:pointer}' +
    '.lg-list input{width:18px;height:18px;margin:2px 0 0;flex:none;accent-color:#0A6A88}' +
    '.lg-list input:checked+span{text-decoration:line-through;opacity:.6}' +
    '.lg-words{display:flex;flex-wrap:wrap;gap:6px}' +
    '.lg-words span{border:1.5px solid color-mix(in srgb,CanvasText 18%,transparent);border-radius:9px;padding:5px 9px;font-size:14px}' +
    '.lg-prog{font:600 13px ui-monospace,monospace;opacity:.75}' +
    '.lg-flow{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px}' +
    '.lg-flow li{display:grid;grid-template-columns:4.2em 1fr;gap:2px 10px;padding:8px 10px;border-radius:10px;background:color-mix(in srgb,CanvasText 5%,transparent)}' +
    '.lg-flow .t{font:600 13px ui-monospace,monospace;opacity:.75;grid-row:span 2}' +
    '.lg-mis{margin:0;padding-left:1.2em;display:flex;flex-direction:column;gap:8px}' +
    '.lg-mis small{display:block;opacity:.75}' +
    '.lg-watch{list-style:none;padding-left:0}.lg-watch li{border-left:4px solid #D98A00;padding:4px 0 4px 10px}.lg-watch li b{color:#8A5200;font-size:.82em;letter-spacing:.04em;text-transform:uppercase;display:block}' +
    '[data-theme="dark"] .lg-watch li b,.dark .lg-watch li b{color:#F2B84B}@media (prefers-color-scheme:dark){html:not([data-theme="light"]) .lg-watch li b{color:#F2B84B}}' +
    '.lg-ol{margin:0;padding-left:1.3em;display:flex;flex-direction:column;gap:5px}' +
    '.lg-pres{align-self:flex-start;border:1.5px solid #0A6A88;background:none;color:inherit;border-radius:9px;padding:8px 12px;font:700 14px var(--body,system-ui);cursor:pointer}' +
    'html.lg-present{font-size:125%}html.lg-present body{font-size:1.15em}html.lg-present .lede,html.lg-present footer{display:none!important}' +
    '.lg-btn,.lg-panel button{width:auto!important;min-width:0!important;margin:0!important;text-transform:none!important;letter-spacing:normal!important;flex:none}' +
    '.lg-btn{left:auto!important;top:auto!important}' +
    '.lg-panel label{width:auto!important;margin:0!important;text-transform:none!important;letter-spacing:normal!important;font-size:inherit!important;color:inherit!important}' +
    '.lg-qs{margin:0;padding-left:1.3em;display:flex;flex-direction:column;gap:10px}' +
    '.lg-qs .a{display:block;margin-top:5px;padding:7px 10px;border-radius:8px;background:color-mix(in srgb,#3898A8 12%,transparent);border-left:3px solid #3898A8;font-size:14.5px}' +
    '.lg-panel .lg-qs .a[hidden]{display:none!important}' +
    '.lg-row{display:flex;flex-wrap:wrap;gap:8px}' +
    '.lg-act{border:1.5px solid color-mix(in srgb,CanvasText 25%,transparent);background:none;color:inherit;border-radius:9px;padding:8px 12px;font:700 14px var(--body,system-ui);cursor:pointer}' +
    '.lg-act.pri{background:#0A6A88;border-color:#0A6A88;color:#fff}' +
    '.lg-print{display:none}' +
    '@media print{.lg-btn{display:none}' +
    'body>*:not(.lg-print){display:none!important}html,body{background:#fff!important;padding:0!important;margin:0!important;height:auto!important}' +
    '.lg-print{display:block!important;color:#111;font:11.5pt/1.45 "Atkinson Hyperlegible",system-ui,sans-serif}' +
    '.lg-print h1{font:800 20pt/1.1 "Bricolage Grotesque",system-ui,sans-serif;margin:0 0 2pt}' +
    '.lg-print .ey{margin:0;color:#444;font-size:10pt}' +
    '.lg-print .who{display:flex;gap:18pt;margin:10pt 0 12pt;font-size:10.5pt}.lg-print .who span{flex:1;border-bottom:1px solid #999;padding-bottom:2pt}' +
    '.lg-print h2{font:700 12.5pt/1.2 "Atkinson Hyperlegible",system-ui,sans-serif;margin:14pt 0 6pt;border-bottom:1.5px solid #111;padding-bottom:2pt}' +
    '.lg-print ol,.lg-print ul{margin:0;padding-left:16pt}.lg-print li{margin:0 0 8pt;break-inside:avoid}' +
    '.lg-print .ln{display:block;border-bottom:1px solid #bbb;height:19pt}' +
    '.lg-print .ans{display:block;margin-top:3pt;font-style:italic;color:#0A4F66}' +
    '.lg-print .tick{display:inline-block;width:10pt;height:10pt;border:1.2px solid #111;margin-right:6pt;vertical-align:-1pt}' +
    '.lg-print .big{margin:8pt 0 0;padding:6pt 9pt;border-left:3pt solid #0A6A88;background:#EEF5F7}' +
    '.lg-print .words{display:grid;grid-template-columns:1fr 1fr;gap:3pt 16pt;font-size:10.5pt}' +
    '.lg-print .foot{display:flex;align-items:center;gap:10pt;margin-top:14pt;font-size:9.5pt;color:#444}.lg-print .foot svg{width:62pt;height:62pt}' +
    '@page{size:A4;margin:14mm}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var KEY = 'lg:' + file;
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  var state = load();

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function studentHTML() {
    var done = state.done || {};
    var n = G.tryThis.filter(function (_, i) { return done[i]; }).length;
    return '<p class="lg-big">' + esc(G.big) + '</p>' +
      '<h3>Try this</h3><span class="lg-prog" id="lgProg">' + n + ' of ' + G.tryThis.length + ' done</span>' +
      '<ul class="lg-list">' + G.tryThis.map(function (t, i) { return '<li><label><input type="checkbox" data-i="' + i + '"' + (done[i] ? ' checked' : '') + '><span>' + esc(t) + '</span></label></li>'; }).join('') + '</ul>' +
      '<h3>Watch out: common mistakes</h3><ul class="lg-mis lg-watch">' + G.mis.map(function (m) { return '<li><b>Not true</b>“' + esc(m[0]) + '”<small>' + esc(m[1]) + '</small></li>'; }).join('') + '</ul>' +
      '<h3>Words to know</h3><div class="lg-words">' + G.words.map(function (w) { return '<span><b>' + esc(w[0]) + '</b>: ' + esc(w[1]) + '</span>'; }).join('') + '</div>' +
      '<h3>Questions to try</h3><ol class="lg-qs">' + G.qs.slice(0, 3).map(function (q, i) { return '<li>' + esc(q) + (A[i] ? '<span class="a" hidden>' + esc(A[i]) + '</span>' : '') + '</li>'; }).join('') + '</ol>' +
      '<div class="lg-row">' + (A.length ? '<button type="button" class="lg-act" data-reveal>Reveal answers</button>' : '') + '<button type="button" class="lg-act pri" data-print="0">Print worksheet</button></div>';
  }
  function dropEmpty(box, tag) { box.querySelectorAll(tag).forEach(function (h) { var n = h.nextElementSibling; if (n && /^(UL|OL|DIV)$/.test(n.tagName) && !n.children.length) { n.remove(); h.remove(); } }); }
  // the length of the lesson is the sum of its steps; steps without minutes give no length
  function lessonTitle(flow) {
    var min = 0;
    for (var i = 0; i < flow.length; i++) { var m = /^(\d+) min$/.exec(flow[i][0]); if (!m) return 'Lesson steps'; min += +m[1]; }
    return min + '-minute lesson';
  }
  function teacherHTML() {
    return '<button type="button" class="lg-pres" id="lgPres"></button>' +
      '<h3>Learning goals: students will be able to</h3><ol class="lg-ol">' + G.goals.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ol>' +
      '<h3>' + lessonTitle(G.flow) + '</h3><ul class="lg-flow">' + G.flow.map(function (f) { return '<li><span class="t">' + esc(f[0]) + '</span><b>' + esc(f[1]) + '</b><span>' + esc(f[2]) + '</span></li>'; }).join('') + '</ul>' +
      '<h3>Common misconceptions</h3><ul class="lg-mis">' + G.mis.map(function (m) { return '<li>“' + esc(m[0]) + '”<small>How the lab shows it: ' + esc(m[1]) + '</small></li>'; }).join('') + '</ul>' +
      '<h3>Discussion questions</h3><ol class="lg-qs">' + G.qs.map(function (q, i) { return '<li>' + esc(q) + (A[i] ? '<span class="a">' + esc(A[i]) + '</span>' : '') + '</li>'; }).join('') + '</ol>' +
      '<div class="lg-row"><button type="button" class="lg-act pri" data-print="0">Print worksheet</button>' + (A.length ? '<button type="button" class="lg-act" data-print="1">Print answer key</button>' : '') + '</div>';
  }

  /* a printable worksheet: the checklist, the questions with space to write, the key words and a QR code to the lab */
  function printSheet(key) {
    var title = ((document.querySelector('.topbar h1') || document.querySelector('h1') || {}).textContent || document.title).trim();
    var ey = ((document.querySelector('.eyebrow') || document.querySelector('.tb-tag') || {}).textContent || '').trim();
    var url = location.href.split('#')[0].split('?')[0];
    function build() {
      var qr = window.QR ? QR.svg(url, { ecc: 'M', border: 1, dark: '#111' }) : '';
      var lines = function (n) { var s = ''; for (var i = 0; i < n; i++) s += '<span class="ln"></span>'; return s; };
      var html = '<h1>' + esc(title) + (key ? ' · answer key' : '') + '</h1>' + (ey ? '<p class="ey">' + esc(ey) + '</p>' : '') +
        (key ? '<p class="big"><b>Big idea:</b> ' + esc(G.big) + '</p>' : '<div class="who"><span>Name</span><span>Class</span><span>Date</span></div>') +
        '<h2>1 · Try this in the lab</h2><ul style="list-style:none;padding-left:0">' + G.tryThis.map(function (t) { return '<li><span class="tick"></span>' + esc(t) + (key ? '' : lines(1)) + '</li>'; }).join('') + '</ul>' +
        '<h2>2 · Questions</h2><ol>' + G.qs.map(function (q, i) { return '<li>' + esc(q) + (key ? (A[i] ? '<span class="ans">' + esc(A[i]) + '</span>' : '') : lines(3)) + '</li>'; }).join('') + '</ol>' +
        (G.mis && G.mis.length ? '<h2>3 · Spot the mistake</h2><p>Each sentence below is <b>wrong</b>. Explain why, using what you saw in the lab.</p><ol>' + G.mis.map(function (m) { return '<li>“' + esc(m[0]) + '”' + (key ? '<span class="ans">' + esc(m[1]) + '</span>' : lines(2)) + '</li>'; }).join('') + '</ol>' : '') +
        '<h2>' + (G.mis && G.mis.length ? '4' : '3') + ' · Words to know</h2><div class="words">' + G.words.map(function (w) { return '<div><b>' + esc(w[0]) + '</b>: ' + esc(w[1]) + '</div>'; }).join('') + '</div>' +
        '<div class="foot">' + qr + '<span>Open the lab: ' + esc(url) + '<br>Science Simulations · Mr Khaled</span></div>';
      var el = document.querySelector('.lg-print'); if (!el) { el = document.createElement('div'); el.className = 'lg-print'; document.body.appendChild(el); }
      el.innerHTML = html;
      dropEmpty(el, 'h2'); el.querySelectorAll('h2').forEach(function (h, i) { h.textContent = h.textContent.replace(/^\d+/, i + 1); });
      try { window.print(); } catch (e) { }
    }
    if (window.QR) build();
    else { var sc = document.createElement('script'); sc.src = 'qr.js'; sc.onload = build; sc.onerror = build; document.head.appendChild(sc); }
  }

  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'lg-btn'; btn.setAttribute('aria-haspopup', 'dialog');
  btn.setAttribute('aria-label', 'Lab guide'); // on phones the word Guide is hidden and the ? is decorative
  btn.innerHTML = '<span class="q" aria-hidden="true">?</span>Guide';
  document.body.appendChild(btn);

  var back, panel, side = state.side || 'student', lastFocus;
  function presLabel() { var on = LabPresent.on(); var b = document.getElementById('lgPres'); if (b) b.textContent = on ? 'Present mode: on (bigger text)' : 'Present mode: off: turn on for the classroom screen'; }
  function render() {
    ['tryThis', 'mis', 'words', 'goals', 'flow', 'qs'].forEach(function (k) { G[k] = G[k] || []; });   // a guide with a part missing still opens
    panel.querySelector('.lg-body').innerHTML = side === 'student' ? studentHTML() : teacherHTML();
    dropEmpty(panel.querySelector('.lg-body'), 'h3');
    panel.querySelectorAll('.lg-tab').forEach(function (t) { t.setAttribute('aria-selected', String(t.dataset.side === side)); });
    panel.querySelectorAll('.lg-list input').forEach(function (cb) {
      cb.onchange = function () { state.done = state.done || {}; state.done[cb.dataset.i] = cb.checked; save(state);
        var n = G.tryThis.filter(function (_, i) { return state.done[i]; }).length; document.getElementById('lgProg').textContent = n + ' of ' + G.tryThis.length + ' done' + (n === G.tryThis.length ? ' 🎉' : ''); };
    });
    var rv = panel.querySelector('[data-reveal]');
    if (rv) rv.onclick = function () { var as = panel.querySelectorAll('.lg-qs .a'), show = as.length && as[0].hidden; as.forEach(function (a) { a.hidden = !show; }); rv.textContent = show ? 'Hide answers' : 'Reveal answers'; };
    panel.querySelectorAll('[data-print]').forEach(function (b) { b.onclick = function () { printSheet(b.dataset.print === '1'); }; });
    var pb = document.getElementById('lgPres');
    if (pb) { presLabel(); pb.onclick = function () { LabPresent.toggle(); presLabel(); }; }
  }
  function open() {
    lastFocus = document.activeElement;
    back = document.createElement('div'); back.className = 'lg-back'; back.onclick = close;
    panel = document.createElement('div'); panel.className = 'lg-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'Lab guide');
    panel.innerHTML = '<div class="lg-head"><b>Lab guide</b><button type="button" class="lg-x">Close</button></div>' +
      '<div class="lg-tabs" role="tablist"><button type="button" role="tab" class="lg-tab" data-side="student">For students</button><button type="button" role="tab" class="lg-tab" data-side="teacher">For teachers</button></div><div class="lg-body"></div>';
    document.body.appendChild(back); document.body.appendChild(panel);
    panel.querySelector('.lg-x').onclick = close;
    panel.querySelectorAll('.lg-tab').forEach(function (t) { t.onclick = function () { side = t.dataset.side; state.side = side; save(state); render(); }; });
    render(); panel.querySelector('.lg-x').focus();
    document.addEventListener('keydown', onKey, true);
  }
  function close() { if (!panel) return; panel.remove(); back.remove(); panel = null; document.removeEventListener('keydown', onKey, true); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }
  btn.onclick = function () { withText(open); };
})();

/* Simple / Full view — one switch for every lab (choice remembered on this device).
   Simple (default): only the controls needed for the main idea, no intro paragraph, short feedback
   that expands when tapped, and a pulsing "start here" on the first action. Full: everything. */
(function () {
  'use strict';
  var file = (location.pathname.split('/').pop() || 'index.html').split('?')[0];
  if (file === 'index.html' || file === '') return;
  var CFG = {
    'wave-speed-lab.html': { hide: ['[data-mode="manual"]', '.seg:has([data-end])', '#step1', '.seg:has([data-speed])', 'label:has(#tVRuler)', 'label:has(#tRef)', 'label:has(#tGraph)', 'label:has(#tVals)', '[data-n]', '.field:has(#damp1)'] },
    'charge-lab.html': {"hide": []},
    'gas-laws-lab.html': { hide: ['#clrBtn'], start: '#recBtn' },
    'solutions-lab.html': {"hide": ["#sReset"], "start": "#sAdd5"},
    'acids-bases-ph-lab.html': {"hide": [], "start": "#pC"},
    'ionic-compounds-lab.html': {"hide": [], "start": "#iGo"},
    'solid-state-lab.html': {"hide": []},
    'molecule-shapes-lab.html': {"hide": [], "start": "#lNext"},
    'mole-lab.html': {"hide": [], "start": "#mSub"},
    'density-lab.html': {"hide": [], "start": "#dNext"},
    'mixtures-lab.html': {"hide": [], "start": "[data-tech=\"mag\"]"},
    'atom-lab.html': {"hide": [], "start": "#rGo"},
    'redox-lab.html': {"hide": [], "start": "#oF"},
    'electrolysis-lab.html': {"hide": [], "start": "#cV"},
    'organic-reactions-lab.html': {"hide": [], "start": "#rR"},
    'nuclear-lab.html': {"hide": [], "start": "#bNuc"},
    'states-of-matter-lab.html': {"hide": ["#hReset"], "start": "#hGo"},
    'work-machines-lab.html': {"hide": []},
    'roller-coaster-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'motion-graphs-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'forces-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'ramp-friction-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'projectile-circular-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'momentum-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'optics-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'fluids-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'waveoptics-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'magnetism-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'shm-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'sound-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'generators-lab.html': {"hide": [], "start": ".sk-nav .primary"},
    'power-circuits-lab.html': {"hide": []},
    'quantum-lab.html': {"hide": []},
    'charged-waves-lab.html': {"hide": []},
    'binding-energy-lab.html': {"hide": []},
    'light-lab.html': {"hide": []},
    'gravitation-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'chemistry-of-life-lab.html': {"hide":[],"start":".sk-wrap .transport .btn.primary"},
    'thermal-energy-lab.html': {"hide": []},
    'airdrop-lab.html': {"hide": [], "start": "#p-air .btn.primary"},
    'electrons-lab.html': { hide: ['#undoE', '#specClr'], start: '#nextE' },
    'kinetics-lab.html': { hide: ['.seg:has([data-spd])', '.field:has([data-every])', '.seg:has([data-view])', 'label:has(#cMax)'], start: '#runBtn' },
    'galvanic-cell-lab.html': { hide: ['#p-cell > .checks', '.seg:has([data-rep])', 'label:has(#c3Lab)', '#t3Reset'], start: '#swBtn' },
    'organic-naming-lab.html': { hide: ['.row:has(> #o3dSF)', 'label:has(#o3dH)', '#o3dReset'] },
    'resonance-on-a-string.html': { hide: ['#fDown', '#fUp', '#pdf', '.field:has(#dampSeg)', '.field:has(#slowSeg)', 'label:has(#cEnv)', 'label:has(#cTheory)', 'section.block:has(#hWhy)', 'section.block:has(#hLesson)'], start: '#sweep' },
    'enthalpy-lab.html': { hide: ['.card:has(> .worked)'], start: '#heatGo' },
    'chemical-equilibrium-lab.html': { hide: ['.seg:has([data-spd])', '[data-stress="remD"]'] },
    'reaction-rates-lab.html': { hide: ['.seg:has([data-spd])', 'label:has(#cFlash)'] },
    'pulse-at-a-boundary.html': { hide: ['section.look', '.speed', '.field:has(#ratio)'] },
    'chemical-change-lab.html': { start: '#runBtn' },
    'titration-lab.html': { hide: ['[data-scoop="0.01"]', 'label:has(#cMeter)'], start: '#chkGlass' },
    'esterification-lab.html': { hide: ['label:has(#cHide)'] },
    'torque-lab.html': {},
    'keplers-laws.html': { hide: ['#step'] },
    'entropy-lab.html': { hide: ['#waysCard .seg'], start: '#wallBtn' },
    'equilibrium-table-lab.html': { hide: ['#stAll'], start: '#stNext' },
    'five-types-of-chemical-reactions.html': {}
  };
  var cfg = CFG[file] || {};
  var hide = (cfg.hide || []).concat(['.lede', 'header p.lede', '.head-text p:not(.eyebrow)', 'p.foot', 'p.fine']);
  var css = 'html.lg-simple ' + hide.join(',html.lg-simple ') + '{display:none!important}' +
    'html.lg-simple p.note,html.lg-simple p.caption{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:1;overflow:hidden;cursor:pointer;position:relative}' +
    'html.lg-simple p.note.lg-open,html.lg-simple p.caption.lg-open{display:block}' +
    'html.lg-simple .status,html.lg-simple .verdict{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;cursor:pointer;position:relative}' +
    'html.lg-simple .status.lg-open,html.lg-simple .verdict.lg-open{display:block;-webkit-line-clamp:unset}' +
    'html.lg-simple .lg-more::after{content:"… Why? ▾";position:absolute;right:0;bottom:0;padding:0 10px 0 2.2em;font-weight:700;background:linear-gradient(90deg,transparent,var(--lg-bg,Canvas) 1.8em)}' +
    '.lg-mode{display:inline-flex;border:1.5px solid currentColor;border-radius:999px;overflow:hidden;font:700 13px/1 var(--body,system-ui,-apple-system,"Segoe UI",sans-serif);opacity:.9;vertical-align:middle}' +
    '.lg-mode button{border:0!important;background:none!important;color:inherit!important;padding:8px 12px!important;font:inherit!important;cursor:pointer;margin:0!important;width:auto!important;border-radius:0!important;text-transform:none!important;letter-spacing:normal!important}' +
    '.lg-mode button[aria-pressed="true"]{background:#0A6A88!important;color:#fff!important}' +
    '.lg-mode.float{position:fixed;left:max(14px,env(safe-area-inset-left,0px));bottom:max(14px,env(safe-area-inset-bottom,0px));z-index:60;background:Canvas;color:CanvasText;box-shadow:0 6px 18px rgba(0,0,0,.18)}' +
    '@keyframes lgPulse{0%{box-shadow:0 0 0 0 rgba(245,158,91,.9)}100%{box-shadow:0 0 0 14px rgba(245,158,91,0)}}' +
    'html.lg-simple .lg-start{animation:lgPulse 1.4s ease-out infinite;position:relative}' +
    'html.lg-simple .lg-start::after{content:"Start here";position:absolute;left:50%;top:calc(100% + 6px);transform:translateX(-50%);background:#F59E5B;color:#1C1203;font:700 12px var(--body,system-ui,sans-serif);padding:3px 8px;border-radius:6px;white-space:nowrap;pointer-events:none;z-index:5}' +
    '@media (prefers-reduced-motion: reduce){html.lg-simple .lg-start{animation:none;outline:3px solid #F59E5B;outline-offset:2px}}' +
    '@media print{.lg-mode{display:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- PhET-style phases: home screen + bottom navigation bar ----------
     Intro: the first tab only, the essential controls (the "simple" hide list), a "Start here" hint.
     Lab: every tab and every control.  Challenge: the lab's quiz / game tab on its own. */
  var root = document.documentElement, mode = 'simple';
  if (root.classList.contains('stage-ui') && window.LAB && window.LAB.screens) { stageNav(); return; }

  /* ---------- STAGE LAYOUT (DESIGN.md): one level of screens with real thumbnails, Reset bottom right ---------- */
  function stageNav() {
    var LAB = window.LAB, S = LAB.screens, stem = file.replace(/\.html$/, ''), LASTK = 'lg:last:' + file;
    var title = (document.querySelector('.topbar h1') || document.querySelector('h1') || {}).textContent || document.title;
    var tag = ((document.querySelector('.tb-tag') || {}).textContent || '').trim();
    var e3 = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var ICO = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 58 36"><rect width="58" height="36" fill="#9AB0B8" opacity=".25"/><path d="M8 26 q7 -16 14 0 t14 0 t14 0" fill="none" stroke="#0A6A88" stroke-width="2.5"/></svg>');
    function thumb(id) { return 'url("thumbs/' + stem + '-' + id + '.jpg"),url("' + ICO + '")'; }
    var css =
      '.lg-nav{position:fixed;left:0;right:0;bottom:0;z-index:58;height:calc(var(--bar-h,64px) + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:8px;' +
      'padding:0 max(12px,env(safe-area-inset-right,0px)) env(safe-area-inset-bottom,0px) max(8px,env(safe-area-inset-left,0px));background:var(--surface);border-top:1px solid var(--line);color:var(--ink);font:700 13px/1 var(--body)}' +
      '.lg-nav .scr{display:flex;align-items:center;gap:2px;overflow-x:auto;scrollbar-width:none;min-width:0;flex:0 1 auto}.lg-nav .scr::-webkit-scrollbar{display:none}' +
      '.lg-nav button.ph{display:flex;flex-direction:column;align-items:center;gap:4px;border:0;background:none;color:var(--muted);padding:5px 7px;border-radius:8px;cursor:pointer;font:700 12.5px/1 var(--body);flex:none;min-width:0!important}' +
      '.lg-nav button.ph:hover{color:var(--ink)}' +
      '.lg-nav .th{width:60px;height:36px;border-radius:6px;border:2px solid var(--line);background-color:var(--sunk);background-position:center;background-size:cover;background-repeat:no-repeat;display:block}' +
      '.lg-nav button.ph[aria-current="true"]{color:var(--accent)}.lg-nav button.ph[aria-current="true"] .th{border-color:var(--accent)}' +
      '.lg-nav .home .th{background:none;border:0;display:flex;align-items:center;justify-content:center}.lg-nav .home svg{width:26px;height:26px}' +
      '.lg-nav .sp{flex:1 1 auto}' +
      '.lg-nav .btn-reset{flex:none;width:46px;height:46px;border-radius:50%;border:0;background:var(--reset);color:#fff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 0 rgba(0,0,0,.2);padding:0}' +
      '.lg-nav .btn-reset svg{width:24px;height:24px}.lg-nav .btn-reset:active{transform:translateY(1px)}' +
      '.lg-nav .lg-btn{position:static!important;box-shadow:none!important;height:42px;padding:0 14px!important;border-radius:999px;background:var(--accent)!important;color:var(--on-accent)!important}' +
      '.lg-nav .lg-btn .q{background:var(--on-accent)!important;color:var(--accent)!important}' +
      '.lg-nav .lg-btn{flex:none!important}' +
      '@media (max-width:560px){.lg-nav .scr{-webkit-mask-image:linear-gradient(90deg,#000 85%,transparent);mask-image:linear-gradient(90deg,#000 85%,transparent);padding-right:18px}}' +
      '@media (max-width:560px){.lg-nav .lg-btn .gtxt{display:none}.lg-nav .lg-btn{width:42px!important;padding:0!important;justify-content:center}.lg-nav .th{width:44px;height:28px}.lg-nav button.ph{padding:4px 3px;font-size:13px}.lg-nav{gap:4px}.lg-nav .btn-reset{width:42px;height:42px}}' +
      '.lg-home{position:fixed;inset:0;z-index:80;background:var(--bg);color:var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(16px,3.5vh,32px);padding:24px 16px calc(24px + env(safe-area-inset-bottom,0px));overflow:auto;font-family:var(--body)}' +
      '.lg-home .tg{margin:0;font:600 14px/1 var(--body);color:var(--muted);padding:7px 12px;border-radius:999px;background:var(--sunk)}' +
      '.lg-home h1{margin:0;font:800 clamp(30px,5vw,52px)/1.05 var(--display);text-align:center;letter-spacing:-.02em;text-wrap:balance}' +
      '.lg-home .cards{display:flex;flex-wrap:wrap;gap:16px;justify-content:center;max-width:1100px}' +
      '.lg-home .card{width:min(240px,42vw);background:var(--surface);border:2px solid var(--line);border-radius:14px;padding:8px 8px 12px;color:inherit;cursor:pointer;text-align:left;display:flex;flex-direction:column;gap:8px;font:inherit;margin:0;transition:transform .12s,border-color .12s,box-shadow .12s}' +
      '.lg-home .card:hover,.lg-home .card:focus-visible{border-color:var(--accent);transform:translateY(-2px);box-shadow:0 10px 24px rgba(19,35,43,.14);outline:none}' +
      '.lg-home .card .pic{display:block;aspect-ratio:16/10;border-radius:9px;background-color:var(--sunk);background-size:cover;background-position:center}' +
      '.lg-home .card b{font:800 clamp(15px,4.2vw,20px)/1.1 var(--display);padding:0 4px}' +
      '.lg-home .back{display:inline-flex;align-items:center;gap:6px;color:var(--muted);font-weight:700;font-size:14px;text-decoration:none;padding:9px 14px;border-radius:999px}.lg-home .back:hover{color:var(--ink);background:var(--sunk)}' +
      '.lg-nav .th{transition:border-color .2s,transform .25s cubic-bezier(.2,.7,.2,1)}.lg-nav button.ph[aria-current="true"] .th{transform:translateY(-2px)}.lg-nav button.ph:active .th{transform:scale(.95)}' +
      '.lg-nav .btn-reset{transition:filter .15s}.lg-nav .btn-reset:hover{filter:brightness(1.08)}.lg-nav .btn-reset.spin svg{animation:lgSpin .55s cubic-bezier(.3,.7,.3,1)}@keyframes lgSpin{to{transform:rotate(-360deg)}}' +
      '@keyframes lgRise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}' +
      '.lg-home .tg,.lg-home h1{animation:lgRise .45s cubic-bezier(.2,.7,.2,1) both}.lg-home .card{animation:lgRise .45s cubic-bezier(.2,.7,.2,1) both}.lg-home .card:nth-child(2){animation-delay:.06s}.lg-home .card:nth-child(3){animation-delay:.12s}.lg-home .card:nth-child(4){animation-delay:.18s}.lg-home .card:nth-child(5){animation-delay:.24s}.lg-home .card:nth-child(n+6){animation-delay:.3s}' +
      '.lg-home .card .pic{transition:transform .5s cubic-bezier(.2,.7,.2,1)}.lg-home .card{overflow:hidden}.lg-home .card:hover .pic{transform:scale(1.04)}' +
      '@media (prefers-reduced-motion: reduce){.lg-home .card{transition:none}.lg-home *,.lg-nav *{animation:none!important;transition:none!important}}@media print{.lg-nav,.lg-home{display:none}}';
    var st2 = document.createElement('style'); st2.textContent = css; document.head.appendChild(st2);

    /* the side panel becomes tags on the experiment (stage-tags.js), and the student keeps the help, the parts, the solver and the guide.
       A form ("Your exercise") stays a panel. If a file does not load, the page is as it was before. */
    function tagScreens() { document.querySelectorAll('.screen:not(.solo)').forEach(function (s) { if (/(^|\s)ex(\s|$)/.test(s.getAttribute('data-screens') || '') || !s.querySelector(':scope > .panel') || !s.querySelector(':scope > .play') || s.querySelector('.sx')) return; s.classList.add('st'); }); }
    function untag() { document.querySelectorAll('.screen.st').forEach(function (s) { s.classList.remove('st'); }); }
    tagScreens(); root.classList.add('st-help');

    var nav = document.createElement('nav'); nav.className = 'lg-nav'; nav.setAttribute('aria-label', 'Screens');
    nav.innerHTML = '<div class="scr"><button type="button" class="ph home" data-ph="home" aria-label="Home screen"><span class="th"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 L12 3 L21 11 V21 H14 V14 H10 V21 H3 Z" fill="currentColor"/></svg></span>Home</button>' +
      S.map(function (q) { return '<button type="button" class="ph" data-ph="' + q.id + '"><span class="th" style=\'background-image:' + thumb(q.id) + '\'></span>' + e3(q.name) + '</button>'; }).join('') +
      '</div><span class="sp"></span><button type="button" class="btn-reset" aria-label="Reset" title="Reset"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M4 3.5v5h5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
    document.body.appendChild(nav);
    function moveGuide() { var g = document.querySelector('.lg-btn'); if (g && g.parentNode !== nav) { nav.appendChild(g); if (!g.querySelector('.gtxt')) g.innerHTML = g.innerHTML.replace('Guide', '<span class="gtxt">Guide</span>'); } }
    moveGuide(); setTimeout(moveGuide, 0);
    var rb = nav.querySelector('.btn-reset');
    rb.onclick = function () { rb.classList.remove('spin'); void rb.offsetWidth; rb.classList.add('spin'); if (typeof LAB.reset === 'function') LAB.reset(); else location.reload(); };
    rb.addEventListener('animationend', function () { rb.classList.remove('spin'); });

    var ids = S.map(function (q) { return q.id; });
    function setScreen(id, push) {
      var q = S[ids.indexOf(id)]; if (!q) return;
      var h = document.querySelector('.lg-home'); if (h) h.remove();
      root.setAttribute('data-phase', q.simple || id === 'intro' ? 'intro' : id);
      root.setAttribute('data-screen', id);
      // the page's own tab logic runs first, so the screen list below always has the last word
      if (q.tab) { var t = document.querySelector('[data-tab="' + q.tab + '"]'); if (t && t.getAttribute('aria-selected') !== 'true') t.click(); }
      document.querySelectorAll('.screen[data-screens]').forEach(function (s) { s.hidden = s.getAttribute('data-screens').split(/\s+/).indexOf(id) < 0; });
      nav.querySelectorAll('[data-ph]').forEach(function (b) { b.setAttribute('aria-current', String(b.dataset.ph === id)); });
      try { localStorage.setItem(LASTK, id); } catch (e) { }
      if (push !== false) { try { history.replaceState(null, '', location.pathname + location.search + '#' + id); } catch (e) { } }
      root.classList.remove('st-anim'); void root.offsetWidth; root.classList.add('st-anim');
      if (typeof LAB.onScreen === 'function') LAB.onScreen(id);
      window.dispatchEvent(new Event('resize'));
    }
    function showHome() {
      var h = document.createElement('div'); h.className = 'lg-home'; h.setAttribute('role', 'dialog'); h.setAttribute('aria-label', title + ': choose a screen');
      h.innerHTML = (tag ? '<p class="tg">' + e3(tag) + '</p>' : '') + '<h1>' + e3(title) + '</h1><div class="cards">' +
        S.map(function (q) { return '<button type="button" class="card" data-ph="' + q.id + '"><span class="pic" style=\'background-image:' + thumb(q.id) + '\'></span><b>' + e3(q.name) + '</b></button>'; }).join('') +
        '</div><a class="back" href="index.html">← All simulations</a>';
      document.body.appendChild(h);
      h.querySelectorAll('[data-ph]').forEach(function (b) { b.onclick = function () { setScreen(b.dataset.ph); }; });
      var first = h.querySelector('.card'); if (first) first.focus();
      nav.querySelectorAll('[data-ph]').forEach(function (b) { b.setAttribute('aria-current', String(b.dataset.ph === 'home')); });
    }
    nav.addEventListener('click', function (e) { var b = e.target.closest('[data-ph]'); if (!b) return; if (b.dataset.ph === 'home') showHome(); else setScreen(b.dataset.ph); });

    /* ---------- the tour: a student, Sami or Noura, goes to each part of the lab, points at it and says it (helper.js) ---------- */
    var tb = document.querySelector('.topbar'), fsB = tb && tb.querySelector('[data-tool="fs"]');
    if (tb) {
      // Present mode: shown only on wide screens (site.css, .tb-pres)
      var prB = document.createElement('button'); prB.type = 'button'; prB.className = 'tb-btn tb-pres'; prB.dataset.tool = 'present';
      prB.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h18M5 4v11h14V4M12 15v3M8 21l4-3 4 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span></span>';
      prB.title = 'Bigger words and drawings for the classroom screen';
      var prL = function () { var on = LabPresent.on(); prB.setAttribute('aria-pressed', String(on)); prB.querySelector('span').textContent = on ? 'Present: on' : 'Present'; };
      prL(); prB.onclick = LabPresent.toggle; window.addEventListener('labpresent', prL);
      tb.insertBefore(prB, fsB || null);
    }
    function tourSteps() {
      var T = PageLang.t, vis = function (sel) { return Array.prototype.filter.call(document.querySelectorAll(sel), function (e) { var r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && !e.closest('[hidden]'); }); };
      var one = function (sel) { return function () { return vis(sel)[0] || null; }; }, group = function () { return vis('.screen:not([hidden]) .panel > .group').filter(function (e) { return e.querySelector('input,select,.seg button,[role="slider"]'); })[0] || null; },   // the first group with something to change
         run = one('.screen:not([hidden]) .transport .btn.primary'), g = group(), gh = g && g.querySelector('h2'), pb = run(), ran = false, timer = 0, soon = function (find, then) { return function () { clearTimeout(timer); timer = setTimeout(function () { var b = find(); if (b && !touched) { b.click(); then(); } }, 1100); }; }, stop = function () { clearTimeout(timer); };
      var st = [{ el: function () { return vis('.screen:not([hidden]) .scene')[0] || vis('.screen:not([hidden]) .solo-in, .screen:not([hidden]) > .play')[0]; }, title: T('The experiment'), text: T('Everything you change shows up here. Click or drag what you see.') }];
      (LAB.tour || []).forEach(function (q) { st.push({ el: typeof q.el === 'function' ? q.el : one(q.el), title: T(q.title), text: T(q.text) }); });
      if (g) st.push({ el: group, title: T('Controls'), text: T('Change one thing at a time, then look at the experiment again.') });
      // nobody has used the lab yet: the student presses the button to show it, and Reset puts it back
      var word = pb ? pb.textContent.trim() : '', soft = typeof LAB.reset === 'function',   // without it, Reset loads the page again
        runs = /^(▶\s*)?(play|run|start|launch|fire|شغّل|تشغيل|ابدأ|أطلق)/i.test(word), show = runs && !touched;
      if (pb) st.push({ el: run, title: /pause|إيقاف|أوقف/i.test(word) ? word : T(runs ? 'Run it' : 'Try it'), text: T(/pause|إيقاف|أوقف/i.test(word) ? 'This button stops the experiment and starts it again.' : runs ? 'Press this button to run the experiment.' : 'This is the main button. Press it and watch what happens.'), press: show, on: show ? function () { if (!ran) soon(run, function () { ran = true; })(); } : null, off: stop });
      st.push({ el: one('.lg-nav .scr'), title: T('Screens'), text: T('Intro is the simplest. Each screen adds a little more. Home shows them all.') });
      st.push({ el: one('.lg-nav .btn-reset'), title: T('Reset'), text: T('Puts this screen back to the start.'), press: show && soft, on: function () { if (ran && soft) soon(one('.lg-nav .btn-reset'), function () { ran = false; })(); }, off: stop });
      st.push({ title: T('I stay here'), id: 't-stay', text: T('Press me at any time. I have the parts, the solver and the guide.') });
      return st;
    }
    var touched = false;   // has anybody used this lab yet?
    ['pointerdown', 'keydown', 'input'].forEach(function (n) { document.addEventListener(n, function (e) { if (e.isTrusted && e.target.closest && e.target.closest('.screens,.screen,.lg-nav')) touched = true; }, true); });
    function add(src, then) { var j = document.createElement('script'); j.src = src; j.onload = then; j.onerror = function () { helping = null; if (/helper/.test(src)) root.classList.remove('st-help'); }; document.head.appendChild(j); }
    /* everything that helps, in one menu: press the student */
    function helpMenu() {
      var T = PageLang.t, m = [{ icon: 'tour', text: T('Show me this lab'), stay: true, run: function () { Helper.tour(); } }], ST = window.StageTags;
      if (ST && ST.story()) m.push({ icon: 'say', text: T('Tell me the story'), stay: true, run: function () { Helper.story(); } });
      m.push({ icon: 'how', text: T('Explain this screen'), stay: true, run: function () { Helper.explain(); } });
      var pb = ST && ST.parts(), own = function (w) { return [].filter.call(document.querySelectorAll('.screen:not([hidden]) [data-lp="' + w + '"]'), function (b) { return !b.hidden && b.parentNode.getClientRects().length; })[0]; }, lp = pb ? null : own('parts'), quiz = own('quiz');
      if (pb || lp) m.push({ icon: 'parts', text: T('Parts'), run: function () { if (pb) ST.open(pb); else lp.click(); } });
      if (quiz) m.push({ icon: 'find', text: T('Find the part'), run: function () { quiz.click(); } });
      m.push({ icon: 'solve', text: T('Solve an exercise'), run: function () { if (window.SolveAll) SolveAll.open(); } });
      m.push({ icon: 'guide', text: T('Guide and worksheet'), run: function () { var g = document.querySelector('.lg-btn'); if (g) g.click(); } });
      [].slice.call(document.querySelectorAll('.screen.st:not([hidden])>.panel a[href*=".html"]')).filter(function (x) { return !x.closest('[hidden]'); }).slice(0, 2).forEach(function (x) { m.push({ icon: 'labs', text: x.textContent.replace(/[→←↗]/g, '').trim(), href: x.getAttribute('href') }); });   // links to other labs that stood in the panel
      m.push({ icon: 'labs', text: T('All simulations'), href: 'index.html' });
      return m;
    }
    function helpPages() {   // what this screen is about: the help text of the screen, then the notes of its panel
      var ar = PageLang.ar(), L = window.LABHelp ? LABHelp.steps(root.getAttribute('data-screen') || ids[0]).map(function (q) { return q[ar ? 1 : 0]; }) : [], N = window.StageTags ? StageTags.notes() : [];
      N.forEach(function (n) { if (L.indexOf(n) < 0 && (!ar || /[\u0621-\u064a]/.test(n))) L.push(n); }); return L.slice(0, 9);
    }
    var helping = null;
    function withHelper(done) {
      if (window.Helper) { done(); return; } if (helping) { helping.push(done); return; } helping = [done];
      add('helper-student.js', function () { add('helper-voice.js', function () { add('helper.js', function () { Helper.lab({ key: 'lab:' + stem, kind: /chem|كيمياء/i.test(tag) ? 'chem' : 'phys', steps: tourSteps, menu: helpMenu, pages: helpPages }); helping.forEach(function (f) { f(); }); }); }); });
    }
    function runTour() { if (document.querySelector('.lg-home')) setScreen(ids[0]); if (window.Tour) Tour.end(true); withHelper(function () { Helper.open(); }); }
    LAB.startTour = runTour;
    var tagJs = document.createElement('script'); tagJs.src = 'stage-tags.js'; tagJs.onerror = untag; tagJs.onload = function () { StageTags.onStory = function () { withHelper(function () { Helper.story(true); }); }; }; document.head.appendChild(tagJs);
    withHelper(function () { });
    if (!window.Tour) add('tour.js');   // the step cards of "Solve it in the lab"
    var seenTour = true; try { seenTour = !!(localStorage.getItem('tour:any') || localStorage.getItem('tour:lab:' + stem)); } catch (e) { }
    if (!seenTour) (function first(n) {   // the first visit: one quiet line over the student, after the first screen opens
      if (document.querySelector('.lg-home') || n < 2) { if (n < 150) setTimeout(function () { first(n + 1); }, 800); return; }
      withHelper(function () { if (!document.querySelector('.lg-panel,.lh-panel,dialog[open]')) Helper.hint(); });
    })(0);
    window.addEventListener('hashchange', function () { var h = (location.hash || '').slice(1); if (ids.indexOf(h) >= 0 && root.getAttribute('data-screen') !== h) setScreen(h, false); });

    // top-bar tools: Full screen and Dark mode, the same on every lab
    var KEYT = 'site-theme';   // one choice for the whole site (the homepage has the same button)
    try { var sv = localStorage.getItem(KEYT) || localStorage.getItem('lg-theme:' + file); if (sv === 'dark' || sv === 'light') root.setAttribute('data-theme', sv); } catch (e) { }
    function isDark() { var t = root.getAttribute('data-theme'); if (t) return t === 'dark'; return !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); }
    var thb = document.querySelector('[data-tool="theme"]');
    function thLabel() { if (!thb) return; var s = thb.querySelector('span'); if (s) s.textContent = isDark() ? 'Light' : 'Dark'; thb.setAttribute('aria-label', isDark() ? 'Light mode' : 'Dark mode'); }
    if (thb) { thLabel(); thb.onclick = function () { var n = isDark() ? 'light' : 'dark'; root.classList.add('theme-fade'); root.setAttribute('data-theme', n); thb.classList.toggle('turn'); try { localStorage.setItem(KEYT, n); localStorage.setItem('lg-theme:' + file, n); } catch (e) { } thLabel(); window.dispatchEvent(new Event('resize')); setTimeout(function () { root.classList.remove('theme-fade'); }, 350); }; }
    var fsb = document.querySelector('[data-tool="fs"]');
    var fsEl = function () { return document.fullscreenElement || document.webkitFullscreenElement; };
    if (fsb) {
      if (!(document.fullscreenEnabled || document.webkitFullscreenEnabled)) fsb.hidden = true;
      var fsLabel = function () { var s = fsb.querySelector('span'); if (s) s.textContent = fsEl() ? 'Exit' : 'Full screen'; setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 120); };
      fsb.onclick = function () { try { if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else { var p = (root.requestFullscreen || root.webkitRequestFullscreen).call(root); if (p && p.catch) p.catch(function () { }); } } catch (e) { } };
      document.addEventListener('fullscreenchange', fsLabel); document.addEventListener('webkitfullscreenchange', fsLabel);
    }

    var start = (location.hash || '').slice(1), saved = null;
    try { saved = localStorage.getItem(LASTK); } catch (e) { }
    if (ids.indexOf(start) < 0 && ids.indexOf(saved) >= 0) start = saved;
    if (ids.indexOf(start) >= 0) setScreen(start, false); else { setScreen(ids[0], false); showHome(); }
  }

  var PH = {  // intro tab, challenge tab (null = none), names
    'chemical-change-lab.html': { intro: '[data-tab="signs"]', game: '[data-tab="bal"]', gameName: 'Balance it' },
    'chemical-equilibrium-lab.html': { intro: '[data-tab="box"]', game: '[data-tab="chal"]', ex: '[data-tab="ex"]' },
    'enthalpy-lab.html': { intro: '#t-heat', game: null, ex: '#t-ex' },
    'esterification-lab.html': { intro: '[data-tab="build"]', game: '[data-tab="chal"]', ex: '[data-tab="my"]' },
    'galvanic-cell-lab.html': { intro: '[data-tab="cell"]', game: '[data-tab="chal"]' },
    'keplers-laws.html': { intro: '#t-retro', game: null, ex: '#t-ex' },
    'charge-lab.html': {"intro": "[data-tab=\"rub\"]", "game": "[data-tab=\"chal\"]"},
    'gas-laws-lab.html': { intro: '[data-tab="law"]', game: '[data-tab="chal"]', ex: '[data-tab="ex"]' },
    'solutions-lab.html': {"intro": "[data-tab=\"sol\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'acids-bases-ph-lab.html': {"intro": "[data-tab=\"beaker\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'ionic-compounds-lab.html': {"intro": "[data-tab=\"ion\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'solid-state-lab.html': {"intro": "[data-tab=\"bands\"]", "game": "[data-tab=\"chal\"]"},
    'molecule-shapes-lab.html': {"intro": "[data-tab=\"lewis\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'mole-lab.html': {"intro": "[data-tab=\"mole\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'density-lab.html': {"intro": "[data-tab=\"meas\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'mixtures-lab.html': {"intro": "[data-tab=\"sep\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'atom-lab.html': {"intro": "[data-tab=\"ruth\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'redox-lab.html': {"intro": "[data-tab=\"ox\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'electrolysis-lab.html': {"intro": "[data-tab=\"cell\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'organic-reactions-lab.html': {"intro": "[data-tab=\"rx\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'nuclear-lab.html': {"intro": "[data-tab=\"band\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'states-of-matter-lab.html': {"intro": "[data-tab=\"heat\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'work-machines-lab.html': {"intro": "[data-tab=\"work\"]", "game": "[data-tab=\"chal\"]"},
    'roller-coaster-lab.html': {"intro": "[data-tab=\"ride\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ride\"]"},
    'motion-graphs-lab.html': {"intro": "[data-tab=\"road\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'forces-lab.html': {"intro": "[data-tab=\"push\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'ramp-friction-lab.html': {"intro": "[data-tab=\"floor\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'projectile-circular-lab.html': {"intro": "[data-tab=\"launch\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'momentum-lab.html': {"intro": "[data-tab=\"stop\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'optics-lab.html': {"intro": "[data-tab=\"mirrors\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"lenses\"]"},
    'fluids-lab.html': {"intro": "[data-tab=\"pressure\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"buoyancy\"]"},
    'waveoptics-lab.html': {"intro": "[data-tab=\"double\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"single\"]"},
    'magnetism-lab.html': {"intro": "[data-tab=\"fields\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"force\"]"},
    'shm-lab.html': {"intro": "[data-tab=\"hooke\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"pend\"]"},
    'sound-lab.html': {"intro": "[data-tab=\"speed\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"tube\"]"},
    'generators-lab.html': {"intro": "[data-tab=\"wire\"]", "game": "[data-tab=\"chal\"]"},
    'power-circuits-lab.html': {"intro": "[data-tab=\"power\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'quantum-lab.html': {"intro": "[data-tab=\"glow\"]", "game": "[data-tab=\"chal\"]"},
    'charged-waves-lab.html': {"intro": "[data-tab=\"thomson\"]", "game": "[data-tab=\"chal\"]"},
    'binding-energy-lab.html': {"intro": "[data-tab=\"defect\"]", "game": "[data-tab=\"chal\"]"},
    'light-lab.html': {"intro": "[data-tab=\"lamp\"]", "game": "[data-tab=\"chal\"]"},
    'gravitation-lab.html': {"intro": "[data-tab=\"law\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"sat\"]"},
    'chemistry-of-life-lab.html': {"intro":"[data-tab=\"prot3d\"]","game":"[data-tab=\"chal\"]","ex":"[data-tab=\"dna\"]"},
    'thermal-energy-lab.html': {"intro": "[data-tab=\"heat3d\"]", "game": "[data-tab=\"chal\"]"},
    'airdrop-lab.html': {"intro": "[data-tab=\"air\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"air\"]"},
    'electrons-lab.html': { intro: '[data-tab="cfg"]', game: '[data-tab="chal"]', ex: '[data-tab="ex"]' },
    'kinetics-lab.html': { intro: '[data-tab="lab"]', game: '[data-tab="chal"]' },
    'organic-naming-lab.html': { intro: '#t-build', game: '#t-quiz', gameName: 'Name challenge' },
    'reaction-rates-lab.html': { intro: '[data-tab="box"]', game: '[data-tab="chal"]', ex: '[data-tab="ex"]' },
    'titration-lab.html': { intro: '[data-tab="dil"]', game: '[data-tab="chal"]', ex: '[data-tab="ex"]' },
    'torque-lab.html': { intro: '[data-tab="door"]', game: '[data-tab="chal"]', ex: '[data-tab="ex"]' },
    'wave-speed-lab.html': { intro: '[data-tab="lab"]', game: '[data-tab="chal"]' },
    'five-types-of-chemical-reactions.html': { intro: '[data-tab="build"]', game: '[data-tab="game"]' },
    'entropy-lab.html': { intro: '[data-tab="spr"]', game: '[data-tab="chal"]', gameName: 'Spontaneous?', ex: '[data-tab="ex"]' },
    'equilibrium-table-lab.html': { intro: '[data-tab="step"]', game: '[data-tab="chal"]', gameName: 'You calculate', ex: '[data-tab="ex"]' }
  };
  var ph = PH[file] || {};
  var tabBar = document.querySelector('[role="tablist"], .tabs');
  var hasTabs = !!(tabBar && ph.intro);
  var title = (document.querySelector('h1') || {}).textContent || document.title;
  var esc2 = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var eyebrow = ((document.querySelector('.eyebrow') || {}).textContent || '').trim();
  var LAST = 'lg:last:' + file;
  var PHASES = [
    { id: 'intro', name: 'Intro', desc: 'Start here: the main idea with only a few controls.' },
    { id: 'lab', name: 'Lab', desc: hasTabs ? 'Every tab, tool and option. Explore freely.' : 'Every tool and option, with explanations and teacher notes.' }
  ];
  if (ph.game) PHASES.push({ id: 'game', name: ph.gameName || 'Challenge', desc: 'Test yourself: questions with feedback and a score.' });
  if (ph.ex) PHASES.push({ id: 'ex', name: 'Exercise', desc: 'Type in your own exercise. The lab sets it up and solves it with you, step by step.' });
  var ICON = {
    ex: '<svg viewBox="0 0 120 80" aria-hidden="true"><rect width="120" height="80" rx="10" fill="#E2F2E6"/><rect x="34" y="12" width="44" height="56" rx="5" fill="#fff" stroke="#2E7D4F" stroke-width="2.5"/><path d="M42 26 h28 M42 36 h28 M42 46 h16" stroke="#2E7D4F" stroke-width="3" stroke-linecap="round"/><path d="M66 58 l20 -22 l6 6 l-20 22 l-8 2z" fill="#F2B640" stroke="#7A5A10" stroke-width="2" stroke-linejoin="round"/></svg>',
    intro: '<svg viewBox="0 0 120 80" aria-hidden="true"><rect width="120" height="80" rx="10" fill="#E3F1F5"/><circle cx="60" cy="40" r="18" fill="#0A6A88"/><path d="M54 30 L70 40 L54 50 Z" fill="#fff"/></svg>',
    lab: '<svg viewBox="0 0 120 80" aria-hidden="true"><rect width="120" height="80" rx="10" fill="#FCEFD9"/><path d="M48 14 h16 M52 14 v20 L36 64 q-2 4 3 4 h34 q5 0 3-4 L60 34 V14" fill="#fff" stroke="#8A5A12" stroke-width="3" stroke-linejoin="round"/><path d="M41 56 h30 l4 8 q1 4 -3 4 H40 q-4 0 -3-4z" fill="#F59E5B"/><circle cx="88" cy="26" r="9" fill="none" stroke="#8A5A12" stroke-width="3"/><path d="M88 13 v-4 M88 43 v-4 M75 26 h-4 M105 26 h-4" stroke="#8A5A12" stroke-width="3"/><path d="M84 52 h16 M84 60 h10" stroke="#8A5A12" stroke-width="3" stroke-linecap="round"/></svg>',
    game: '<svg viewBox="0 0 120 80" aria-hidden="true"><rect width="120" height="80" rx="10" fill="#EDE5FA"/><path d="M46 16 h28 v14 q0 16 -14 16 q-14 0 -14 -16z" fill="#F2B640" stroke="#7A5A10" stroke-width="2.5"/><path d="M46 20 h-8 q0 12 10 12 M74 20 h8 q0 12 -10 12" fill="none" stroke="#7A5A10" stroke-width="2.5"/><path d="M60 46 v10 M50 64 h20 v-8 h-20z" fill="#F2B640" stroke="#7A5A10" stroke-width="2.5"/><path d="M92 18 l3 6 6 1 -4.5 4 1 6 -5.5-3 -5.5 3 1-6 -4.5-4 6-1z" fill="#8E5BC8"/></svg>'
  };
  css = '.lg-nav{position:fixed;left:0;right:0;bottom:0;z-index:58;display:flex;align-items:center;gap:6px;padding:6px max(12px,env(safe-area-inset-right,0px)) max(6px,env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px));background:#13232B;color:#F5F6F2;box-shadow:0 -4px 16px rgba(0,0,0,.18);font:600 14px/1.1 var(--body,system-ui,-apple-system,"Segoe UI",sans-serif)}' +
    '.lg-nav .ttl{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:28vw;margin-right:auto}' +
    '.lg-nav button.ph{display:flex;flex-direction:column;align-items:center;gap:3px;border:0;background:none;color:#C9D4D8;padding:4px 8px;border-radius:8px;cursor:pointer;font:600 13.5px var(--body,system-ui,sans-serif);width:auto;margin:0;text-transform:none;letter-spacing:normal}' +
    '.lg-nav button.ph svg{width:46px;height:30px;border-radius:5px;opacity:.75;border:2px solid transparent}' +
    '.lg-nav button.ph[aria-current="true"]{color:#F59E5B}.lg-nav button.ph[aria-current="true"] svg{opacity:1;border-color:#F59E5B}' +
    '.lg-nav button.ph:focus-visible{outline:3px solid #F59E5B;outline-offset:1px}' +
    '.lg-nav .lg-btn{position:static!important;box-shadow:none;margin-left:6px!important;padding:9px 13px}' +
    '.lg-nav .home svg{width:26px;height:26px;opacity:1;border:0}' +
    '@media (max-width:560px){.lg-nav .ttl{display:none}.lg-nav{justify-content:center}.lg-nav button.ph svg{width:38px;height:25px}.lg-nav .lg-btn .gtxt{display:none}}' +
    '@media (max-width:440px){.lg-nav{gap:2px;padding-left:6px;padding-right:6px}.lg-nav button.ph{padding:4px 3px;font-size:11.5px}.lg-nav button.ph svg{width:32px;height:21px}.lg-nav .lg-btn{margin-left:2px!important;padding:8px 10px}}' +
    'body{padding-bottom:78px!important}' +
    '.lg-home{position:fixed;inset:0;z-index:80;background-color:var(--bg,#F5F6F2);background-image:linear-gradient(var(--paper-line,rgba(19,35,43,.045)) 1px,transparent 1px),linear-gradient(90deg,var(--paper-line,rgba(19,35,43,.045)) 1px,transparent 1px);background-size:28px 28px;color:var(--ink,#13232B);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(14px,3vh,28px);padding:24px 16px calc(24px + env(safe-area-inset-bottom,0px));overflow:auto;font-family:var(--body,system-ui,sans-serif)}' +
    '.lg-home .ey{margin:0;font:500 13px/1.3 var(--data,ui-monospace,monospace);color:var(--muted,#52646C);text-align:center;max-width:60ch}' +
    '.lg-home h1{margin:-6px 0 0;font:800 clamp(30px,5.5vw,54px)/1.05 var(--display,system-ui,sans-serif);text-align:center;letter-spacing:-.02em;text-wrap:balance}' +
    '.lg-home .sub{margin:0;color:var(--muted,#52646C);font-size:16px;text-align:center}' +
    '.lg-home .cards{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}' +
    '.lg-home .card{width:min(250px,80vw);background:var(--surface,#fff);border:2px solid var(--line,#D3DAD4);border-radius:16px;padding:12px 12px 14px;color:inherit;cursor:pointer;text-align:left;display:flex;flex-direction:column;gap:6px;font:inherit;margin:0;transition:transform .12s,border-color .12s,box-shadow .12s}' +
    '.lg-home .card:hover,.lg-home .card:focus-visible{border-color:var(--accent,#0A6A88);transform:translateY(-2px);box-shadow:0 8px 22px rgba(19,35,43,.12);outline:none}' +
    '.lg-home .card.last{border-color:var(--accent,#0A6A88)}' +
    '.lg-home .card svg{width:100%;height:auto;border-radius:10px}' +
    '.lg-home .card b{font:800 22px/1.15 var(--display,system-ui,sans-serif)}.lg-home .card span{color:var(--muted,#52646C);font-size:14.5px;line-height:1.4}' +
    '.lg-home .back{display:inline-flex;align-items:center;gap:6px;color:inherit;font-weight:700;font-size:14px;text-decoration:none;padding:8px 14px;border:1.5px solid currentColor;border-radius:999px;opacity:.85}.lg-home .back:hover,.lg-home .back:focus-visible{opacity:1}' +
    '@media (prefers-reduced-motion: reduce){.lg-home .card{transition:none}}' +
    '@media print{.lg-nav,.lg-home{display:none}}' +
    (hasTabs ? 'html[data-phase="intro"] ' + (tabBar.className ? '.' + tabBar.className.trim().split(/\s+/)[0] : '[role=tablist]') + ',html[data-phase="game"] ' + (tabBar.className ? '.' + tabBar.className.trim().split(/\s+/)[0] : '[role=tablist]') + ',html[data-phase="ex"] ' + (tabBar.className ? '.' + tabBar.className.trim().split(/\s+/)[0] : '[role=tablist]') + '{display:none!important}' : '') +
    (ph.ex ? 'html[data-phase="lab"] ' + ph.ex + ',html[data-phase="intro"] ' + ph.ex + '{display:none!important}' : '') +
    (ph.game ? 'html[data-phase="lab"] ' + ph.game + '{display:none!important}' : '');
  st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var nav = document.createElement('nav'); nav.className = 'lg-nav'; nav.setAttribute('aria-label', 'Screens');
  nav.innerHTML = '<span class="ttl">' + esc2(title) + '</span><button type="button" class="ph home" data-ph="home" aria-label="Home screen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 L12 3 L21 11 V21 H14 V14 H10 V21 H3 Z" fill="#F5F6F2"/></svg>Home</button>' +
    PHASES.map(function (q) { return '<button type="button" class="ph" data-ph="' + q.id + '">' + ICON[q.id] + q.name + '</button>'; }).join('');
  document.body.appendChild(nav);
  function moveGuide() { var g = document.querySelector('.lg-btn'); if (g && g.parentNode !== nav) { nav.appendChild(g); if (!g.querySelector('.gtxt')) g.innerHTML = g.innerHTML.replace('Guide', '<span class="gtxt">Guide</span>'); } }
  moveGuide(); setTimeout(moveGuide, 0);

  function clickTab(sel) { var b = sel && document.querySelector(sel); if (b) b.click(); }
  function setPhase(id, push) {
    var home = document.querySelector('.lg-home'); if (home) home.remove();
    root.setAttribute('data-phase', id);
    try { localStorage.setItem(LAST, id); } catch (e) { }
    mode = id === 'intro' ? 'simple' : 'full';
    root.classList.toggle('lg-simple', mode === 'simple');
    if (id === 'intro' && hasTabs) clickTab(ph.intro);
    if (id === 'lab' && hasTabs) { var cur = tabBar.querySelector('[aria-selected="true"]'); if (!cur || (ph.game && cur.matches(ph.game)) || (ph.ex && cur.matches(ph.ex))) clickTab(ph.intro); }
    if (id === 'ex') clickTab(ph.ex);
    if (id === 'game') clickTab(ph.game);
    nav.querySelectorAll('[data-ph]').forEach(function (b) { b.setAttribute('aria-current', String(b.dataset.ph === id)); });
    if (push !== false) { try { history.replaceState(null, '', location.pathname + location.search + '#' + id); } catch (e) {} }
    window.scrollTo(0, 0); mark(); window.dispatchEvent(new Event('resize'));
  }
  function showHome() {
    var h = document.createElement('div'); h.className = 'lg-home'; h.setAttribute('role', 'dialog'); h.setAttribute('aria-label', title + ': choose a screen');
    var last = null; try { last = localStorage.getItem(LAST); } catch (e) { }
    h.innerHTML = (eyebrow ? '<p class="ey">' + esc2(eyebrow) + '</p>' : '') + '<h1>' + esc2(title) + '</h1><p class="sub">Where do you want to start?</p><div class="cards">' +
      PHASES.map(function (q) { return '<button type="button" class="card' + (q.id === last ? ' last' : '') + '" data-ph="' + q.id + '">' + ICON[q.id] + '<b>' + q.name + '</b><span>' + q.desc + (q.id === last ? ' <i>(where you were last time)</i>' : '') + '</span></button>'; }).join('') +
      '</div><a class="back" href="index.html">← All simulations</a>';
    document.body.appendChild(h);
    h.querySelectorAll('[data-ph]').forEach(function (b) { b.onclick = function () { setPhase(b.dataset.ph); }; });
    var first = h.querySelector('.card.last') || h.querySelector('.card'); if (first) first.focus();
    nav.querySelectorAll('[data-ph]').forEach(function (b) { b.setAttribute('aria-current', String(b.dataset.ph === 'home')); });
  }
  nav.addEventListener('click', function (e) { var b = e.target.closest('[data-ph]'); if (!b) return; if (b.dataset.ph === 'home') showHome(); else setPhase(b.dataset.ph); });
  // a lab tab clicked inside the page while in Lab keeps you in Lab; the old Simple/Full switch is gone
  var start = (location.hash || '').slice(1);
  var saved = null; try { saved = localStorage.getItem(LAST); } catch (e) { }
  if (!PHASES.some(function (q) { return q.id === start; }) && PHASES.some(function (q) { return q.id === saved; })) start = saved;   // back to the screen used last time; Home is one tap away
  if (PHASES.some(function (q) { return q.id === start; })) setPhase(start, false); else { root.setAttribute('data-phase', 'intro'); root.classList.add('lg-simple'); showHome(); }
  window.addEventListener('hashchange', function () { var h = (location.hash || '').slice(1); if (PHASES.some(function (q) { return q.id === h; }) && root.getAttribute('data-phase') !== h) setPhase(h, false); });

  // short feedback: mark the ones that are cut off, open them on tap
  function mark() {
    if (mode !== 'simple') return;
    document.querySelectorAll('.status,.verdict,p.note,p.caption').forEach(function (el) {
      if (el.classList.contains('lg-open')) return;
      var more = el.scrollHeight > el.clientHeight + 2; el.classList.toggle('lg-more', more);
      if (more && !el.style.getPropertyValue('--lg-bg')) { var n = el, bg = 'rgba(0, 0, 0, 0)'; while (n && (bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent')) { bg = getComputedStyle(n).backgroundColor; n = n.parentElement; } el.style.setProperty('--lg-bg', bg === 'rgba(0, 0, 0, 0)' ? 'Canvas' : bg); }
    });
  }
  document.addEventListener('click', function (e) {
    if (mode !== 'simple') return;
    var el = e.target.closest('.status,.verdict,p.note,p.caption'); if (!el || e.target.closest('button,a,input,select')) return;
    el.classList.toggle('lg-open'); el.classList.remove('lg-more'); if (!el.classList.contains('lg-open')) mark();
  });
  if ('MutationObserver' in window) {
    var t = null; new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () {
      document.querySelectorAll('.status.lg-open,.verdict.lg-open').forEach(function (el) { if (el.dataset.lgText !== el.textContent) { el.classList.remove('lg-open'); } });
      document.querySelectorAll('.status,.verdict').forEach(function (el) { el.dataset.lgText = el.textContent; });
      mark(); }, 60); }).observe(document.body, { subtree: true, childList: true, characterData: true });
  }
  setTimeout(mark, 300);

  // one clear first action
  if (cfg.start) {
    var go = document.querySelector(cfg.start);
    if (go) { go.classList.add('lg-start'); var off = function () { go.classList.remove('lg-start'); go.removeEventListener('click', off, true); }; go.addEventListener('click', off, true); }
  }
})();

/* phones: the intro text under the title is cut to three lines (site.css); a tap opens or closes it */
(function () {
  function hook() { document.querySelectorAll('.wrap > header .lede').forEach(function (el) { if (el.dataset.tap) return; el.dataset.tap = '1'; el.addEventListener('click', function () { el.classList.toggle('open'); }); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
})();

/* the same page tools on every lab: Full screen and Dark mode in the top right.
   A lab that already has its own button keeps it; this only adds what is missing. */
(function () {
  var file = (location.pathname.split('/').pop() || 'index.html');
  var KEY = 'lg-theme:' + file;
  var root = document.documentElement;
  function isDark() {
    var t = root.getAttribute('data-theme');
    if (t) return t === 'dark';
    return !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  }
  function hook() {
    var header = document.querySelector('.wrap > header');
    if (!header || header.dataset.lgTools) return;
    header.dataset.lgTools = '1';
    var txt = function (re) { return Array.prototype.some.call(header.querySelectorAll('button'), function (b) { return re.test(b.textContent); }); };
    var needTheme = !document.getElementById('themeBtn') && !txt(/dark mode|light mode/i);
    var needFs = !document.getElementById('fsBtn') && !txt(/full screen/i) && !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
    if (!needTheme && !needFs) return;

    // where the buttons go: next to the page's own buttons, or in a new box on the right
    var box = (document.getElementById('themeBtn') || document.getElementById('fsBtn') || {}).parentElement || header.querySelector('.head-actions,.tools,.row');
    if (!box || !header.contains(box)) {
      var kids = Array.prototype.slice.call(header.children);
      if (kids.every(function (k) { return /^(P|H1|H2)$/.test(k.tagName); })) {
        var text = document.createElement('div');
        kids.forEach(function (k) { text.appendChild(k); });
        header.appendChild(text);
        header.classList.add('lg-hd');
      }
      box = document.createElement('div');
      box.className = 'lg-tools';
      header.appendChild(box);
      header.classList.add('lg-hd');
    }
    if (box.classList.contains('head-actions')) {   // a column with its own note: our buttons get a row at the top
      var row = document.createElement('div'); row.className = 'lg-tools'; box.insertBefore(row, box.firstChild); box = row;
    }
    var cls = box.querySelector('.btn') ? 'btn' + (box.querySelector('.btn.small') ? ' small' : '') : 'lg-tool';
    function make(label) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = label; return b; }

    if (needFs) {
      var fs = make('Full screen');
      var fsEl = function () { return document.fullscreenElement || document.webkitFullscreenElement; };
      var sync = function () { fs.textContent = fsEl() ? 'Exit full screen' : 'Full screen'; setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 120); };
      fs.addEventListener('click', function () {
        try {
          if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
          else { var p = (root.requestFullscreen || root.webkitRequestFullscreen).call(root); if (p && p.catch) p.catch(function () {}); }
        } catch (e) {}
      });
      document.addEventListener('fullscreenchange', sync); document.addEventListener('webkitfullscreenchange', sync);
      box.insertBefore(fs, box.firstChild);
    }
    if (needTheme) {
      var th = make('Dark mode');
      try { var saved = localStorage.getItem('site-theme') || localStorage.getItem(KEY); if (saved === 'dark' || saved === 'light') root.setAttribute('data-theme', saved); } catch (e) {}
      var label = function () { th.textContent = isDark() ? 'Light mode' : 'Dark mode'; };
      th.addEventListener('click', function () {
        var n = isDark() ? 'light' : 'dark';
        root.setAttribute('data-theme', n);
        try { localStorage.setItem(KEY, n); localStorage.setItem('site-theme', n); } catch (e) {}
        label();
        window.dispatchEvent(new Event('resize'));   // labs that draw on a canvas redraw with the new colours
      });
      if (window.matchMedia) { var mq = matchMedia('(prefers-color-scheme: dark)'); if (mq.addEventListener) mq.addEventListener('change', label); }
      label();
      box.appendChild(th);
    }
  }
  var css = document.createElement('style');
  css.textContent =
    '.wrap > header.lg-hd{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:10px 16px}' +
    '.wrap > header.lg-hd > div:first-child{flex:1 1 320px;min-width:0}' +
    '.lg-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}' +
    '.lg-tool{font:700 14px/1 var(--body,system-ui,sans-serif);min-height:40px;padding:0 16px;border-radius:999px;border:1.5px solid var(--line,#D3DAD4);background:var(--surface,#FBFBF8);color:var(--ink,#13232B);cursor:pointer;white-space:nowrap}' +
    '.lg-tool:hover{border-color:var(--accent,#0A6A88);color:var(--accent,#0A6A88)}' +
    '.lg-tool:focus-visible{outline:3px solid var(--accent,#0A6A88);outline-offset:2px}' +
    '@media (any-pointer:coarse){.lg-tool{min-height:44px}}';
  document.head.appendChild(css);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
})();

/* Number boxes for sliders (Dec 9 feedback: "let us type the value, not only drag").
   The value pill next to a slider becomes a box you can type in. Typing works like dragging:
   the slider moves, the page's own 'input' and 'change' events fire, the animation updates.
   - The slider's value is the number shown (most sliders): the typed number is used directly.
   - Otherwise (log scales, 10/20/40 N steps, % sliders): the box finds the slider position
     whose shown number is closest to the typed one, the same as a very quick drag.
   Skipped: sliders with data-no-num (on the slider or a parent), no value pill (time scrubbers, zoom),
   a pill that is itself a drag control (role="slider"), or a pill showing more than one value ("300 K = 27 °C"). */
(function () {
  'use strict';
  if (window.__numBoxes) return; window.__numBoxes = true;
  var SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '' };
  function norm(t) {
    return String(t || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })
      .replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); })
      .replace(/٫/g, '.').replace(/[−–]/g, '-').replace(/ /g, ' ');
  }
  // "1.0 × 10⁻⁶ M" → {v:1e-6, unit:'M'}; "1,000 g" → 1000; "−100 °C" → -100
  function parse(t) {
    t = norm(t).trim();
    var m = t.match(/^(-?\s?\d{1,3}(?:,\d{3})+(?:\.\d+)?|-?\s?\d*\.?\d+)(?:\s*[×x]\s*10([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+))?\s*(.*)$/);
    if (!m) return null;
    var v = parseFloat(m[1].replace(/[,\s]/g, ''));
    if (m[2]) v *= Math.pow(10, +m[2].replace(/./g, function (c) { return SUP[c]; }));
    return { v: v, unit: m[3].trim() };
  }
  function show(v) {
    if (!isFinite(v)) return '';
    var a = Math.abs(v);
    if (a !== 0 && (a < 0.001 || a >= 1e6)) return v.toExponential(2).replace('e', 'e');
    return String(+v.toPrecision(6));
  }
  var TAGS = '.lock,.tag,.badge,.chip';
  function textOf(o) {
    if (o.querySelector(TAGS)) { var c = o.cloneNode(true); [].forEach.call(c.querySelectorAll(TAGS), function (e) { e.remove(); }); return c.textContent || ''; }
    if (!o.firstElementChild) return o.textContent || '';   // plain text: no need to measure the page
    return (o.innerText != null && o.offsetParent !== null ? o.innerText : '') || o.textContent || '';   // inside a closed "More settings" innerText is empty
  }
  function tagOf(o) { var t = o.querySelector(TAGS); return t ? t.textContent.trim() : ''; }
  function pillFor(r) {
    var o = r.id && document.querySelector('output[for~="' + r.id + '"]');
    if (!o) { var f = r.closest('.field'); if (f) o = f.querySelector('.field-head output, .field-head .val, output'); }
    if (!o && r.labels && r.labels.length) o = r.labels[0].querySelector('output');
    if (!o && r.parentElement && !r.parentElement.querySelectorAll('input[type=range]')[1]) o = r.parentElement.querySelector('output');
    if (!o || o.getAttribute('role') === 'slider' || o.matches('input,button,select')) return null;
    return o;
  }
  function fire(r, ev) { r.dispatchEvent(new Event(ev, { bubbles: true })); }
  function grid(r) {
    var mn = +r.min || 0, mx = r.max === '' ? 100 : +r.max, st = r.step === 'any' ? 0 : (+r.step || 1);
    var n = st ? Math.round((mx - mn) / st) : 1000;
    return { mn: mn, mx: mx, n: Math.max(1, n), at: function (i) { return st ? mn + i * st : mn + (mx - mn) * i / 1000; } };
  }
  function setup(r) {
    if (r.closest('[data-no-num]')) { r.setAttribute('data-nb', 'off'); return; }
    var o = pillFor(r); if (!o || o.__nb) { r.setAttribute('data-nb', 'off'); return; }
    var f = r.closest('.field') || r.parentElement;
    if (f && f.querySelector('input[type=number], input.nb')) { r.setAttribute('data-nb', 'off'); return; }
    var p = parse(textOf(o));
    if (!p) return;                                       // pill still empty: try again when the page fills it
    r.setAttribute('data-nb', 'off');
    if (/\d|=|[←→↑↓↖↗↘↙]/.test(norm(p.unit))) return;   // more than one value, or a direction arrow
    r.setAttribute('data-nb', '1');
    var guess = Math.abs(p.v - (+r.value)) <= Math.max(1e-9, Math.abs(+r.value) * 0.006, (r.step === 'any' ? 0 : +r.step || 0) / 2);
    var direct = null;
    o.__nb = true;
    var wrap = document.createElement('span'); wrap.className = 'nb-wrap'; wrap.dir = 'ltr';
    var box = document.createElement('input');
    box.type = 'text'; box.className = 'nb'; box.setAttribute('inputmode', 'decimal'); box.autocomplete = 'off'; box.spellcheck = false; box.__r = r;
    var lab = (r.id && document.querySelector('label[for="' + r.id + '"]')) || (f && f.querySelector('label, .flabel, .field-label'));
    var ar = ((r.closest('[lang]') || document.documentElement).getAttribute('lang') || '').slice(0, 2) === 'ar';
    box.setAttribute('aria-label', ((lab && lab.textContent.trim()) || r.getAttribute('aria-label') || (ar ? 'القيمة' : 'Value')) + (ar ? ': اكتب رقمًا' : ': type a number'));
    var u = document.createElement('span'); u.className = 'nb-u';
    var tg = document.createElement('span'); tg.className = 'nb-tag';
    wrap.appendChild(box); wrap.appendChild(u); wrap.appendChild(tg);
    o.parentNode.insertBefore(wrap, o.nextSibling);
    o.classList.add('nb-hid'); o.setAttribute('aria-hidden', 'true');
    box.title = ar ? 'اكتب قيمة ثم اضغط Enter' : guess ? 'Type a value from ' + show(+r.min) + ' to ' + show(+r.max) + (p.unit ? ' ' + p.unit : '') + ', then press Enter' : 'Type a value, then press Enter';
    var shown = p.v;
    function sync() {
      var q = parse(textOf(o)); if (!q) return;
      shown = q.v; u.textContent = q.unit; u.hidden = !q.unit; tg.textContent = tagOf(o); tg.hidden = !tg.textContent;
      if (document.activeElement !== box) box.value = show(q.v);
      box.style.width = 'calc(' + Math.max(3, Math.min(9, box.value.length + 0.6)) + 'ch + 18px)';
    }
    sync();
    new MutationObserver(sync).observe(o, { childList: true, characterData: true, subtree: true });
    r.addEventListener('input', function () { setTimeout(sync, 0); });
    function flash() { wrap.classList.remove('nb-bad'); void wrap.offsetWidth; wrap.classList.add('nb-bad'); }
    function commit() {
      var t = norm(box.value).replace(/,/g, '.').trim();
      if (t === '') { sync(); return; }
      var x = parseFloat(t.replace(/[^\d.eE+-]/g, ''));
      if (!isFinite(x)) { flash(); sync(); return; }
      var g = grid(r), best = null, clamped = false;
      if (direct === null) {
        // first time: does the pill show the slider's own value? check at both ends (like a quick drag), then go back
        var keep = r.value, t0 = textOf(o), moved = false;
        var same = function (v) { r.value = v; fire(r, 'input'); var tx = textOf(o); if (tx !== t0) moved = true; var q = parse(tx); return q ? Math.abs(q.v - (+r.value)) <= Math.max(1e-9, Math.abs(+r.value) * 0.006) : null; };
        var a1 = same(g.mn), a2 = same(g.mx);
        r.value = keep; fire(r, 'input');
        direct = !moved ? guess : !(a1 === false || a2 === false);   // pill not updated at once: keep the first guess
      }
      if (direct && Math.abs(x - (+r.value)) < 1e-12) { sync(); return; }
      if (direct) {
        var v = Math.min(g.mx, Math.max(g.mn, x)); clamped = v !== x;
        if (r.step !== 'any' && +r.step) v = g.mn + Math.round((v - g.mn) / +r.step) * +r.step;
        best = v;
      } else {
        // search the slider positions (like a quick drag) for the closest shown number
        var memo = {};
        var val = function (i) { if (i in memo) return memo[i]; r.value = g.at(i); fire(r, 'input'); var q = parse(textOf(o)); return (memo[i] = q ? q.v : NaN); };
        var lo = 0, hi = g.n, a = val(lo), b = val(hi);
        if (!isFinite(a) || !isFinite(b) || a === b) { best = null; }
        else {
          var up = b > a, lowV = Math.min(a, b), highV = Math.max(a, b);
          if (x < lowV || x > highV) clamped = true;
          while (hi - lo > 1) { var mid = (lo + hi) >> 1, m = val(mid); if ((m < x) === up) lo = mid; else hi = mid; }
          var bi = Math.abs(val(lo) - x) <= Math.abs(val(hi) - x) ? lo : hi;
          best = g.at(bi);
        }
        if (best === null) { best = +r.value; flash(); }
      }
      r.value = best; fire(r, 'input'); fire(r, 'change');
      if (clamped) flash();
      setTimeout(sync, 0);
    }
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); commit(); setTimeout(function () { sync(); box.value = show(shown); box.select(); }, 0); }
      else if (e.key === 'Escape') { sync(); box.value = show(shown); box.blur(); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault(); try { e.key === 'ArrowUp' ? r.stepUp() : r.stepDown(); } catch (er) { }
        fire(r, 'input'); fire(r, 'change'); setTimeout(function () { sync(); box.value = show(shown); box.select(); }, 0);
      }
    });
    box.addEventListener('change', commit);
    // select the old number on focus, so typing replaces it (the click's mouseup would otherwise drop the selection)
    var fresh = false;
    box.addEventListener('focus', function () { fresh = true; box.select(); setTimeout(function () { if (document.activeElement === box) box.select(); }, 0); });
    box.addEventListener('mouseup', function (e) { if (fresh) { e.preventDefault(); fresh = false; } });
    box.addEventListener('touchend', function () { if (fresh) setTimeout(function () { box.select(); fresh = false; }, 0); });
    box.addEventListener('keydown', function () { fresh = false; }, true);
    box.addEventListener('blur', function () { setTimeout(sync, 0); });
  }
  function scan() { [].forEach.call(document.querySelectorAll('input[type=range]:not([data-nb])'), setup); }
  var css = document.createElement('style');
  css.textContent =
    '.nb-hid{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;white-space:nowrap!important;padding:0!important;border:0!important;margin:-1px!important}' +
    '.nb-wrap{display:inline-flex;align-items:center;gap:5px;flex:none}' +
    '.nb{font:600 14px/1 var(--data,ui-monospace,monospace);font-variant-numeric:tabular-nums;color:var(--ink,#13232B);background:var(--surface,#fff);border:1.5px solid var(--line,#D3DAD4);border-radius:8px;padding:5px 7px;text-align:end;box-sizing:border-box;margin:0;transition:border-color .15s}' +
    '.nb:hover{border-color:var(--muted,#6b7b83)}.nb:focus{outline:none;border-color:var(--accent,#0A6A88);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent,#0A6A88) 22%,transparent)}' +
    '.nb-tag{font:700 11px/1 var(--body,system-ui,sans-serif);color:var(--muted,#6b7b83);background:var(--sunk,#eef1f2);padding:3px 6px;border-radius:999px}' +
    '.nb-u{font:600 13px/1 var(--data,ui-monospace,monospace);color:var(--muted,#6b7b83);white-space:nowrap}' +
    '.nb-bad .nb{animation:nbShake .35s;border-color:var(--rose,#c0392b)}@keyframes nbShake{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}' +
    '@media (any-pointer:coarse){.nb{font-size:16px;padding:7px 8px;min-height:40px}}' +
    '@media (prefers-reduced-motion:reduce){.nb-bad .nb{animation:none}}@media print{.nb-wrap{display:none}.nb-hid{position:static!important;width:auto!important;height:auto!important;clip:auto!important;margin:0!important}}';
  document.head.appendChild(css);
  var pend = 0;
  function later() { if (pend) return; pend = setTimeout(function () { pend = 0; scan(); }, 250); }
  function start() { scan(); new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* Help button: "How to use this screen" in short English + Arabic (Dec 9 feedback).
   A "? Help · مساعدة" button sits at the top of the controls panel on every Intro/Lab-type screen.
   It opens a numbered list: what to change, what to watch.
   Text is written by hand for the labs in HELP below (add a lab: add an entry, 3–6 steps, English line + Arabic line).
   Labs without an entry get an automatic list built from what is really on the screen. */
(function () {
  'use strict';
  var file = (location.pathname.split('/').pop() || 'index.html').split('?')[0];
  if (file === 'index.html' || file === '') return;
  var WAVE_INTRO = [
    ['Press Oscillate to shake the string, or Pulse to send one bump along it.', 'اضغط Oscillate لهزّ الحبل، أو Pulse لإرسال نبضة واحدة عليه.'],
    ['Change Frequency. Watch the wavelength λ: a higher frequency puts the waves closer together.', 'غيّر التردد (Frequency) وراقب الطول الموجي λ: كلما زاد التردد صارت الموجات أقرب إلى بعضها.'],
    ['Change Tension or Rope. They change the wave speed, v = √(T ÷ μ). More tension is faster. A thicker rope is slower.', 'غيّر الشدّ (Tension) أو الحبل (Rope). هذان يغيّران سرعة الموجة v = √(T ÷ μ). شدّ أكبر يعني سرعة أكبر، وحبل أسمك يعني سرعة أقل.'],
    ['Frequency alone does not change the speed. Check it: v = f × λ stays the same when only f changes.', 'التردد وحده لا يغيّر السرعة. تحقّق: v = f × λ تبقى نفسها عندما يتغيّر f فقط.']
  ];
  var HELP = {
    'equilibrium-table-lab.html': { step: [
      ['Choose a problem and read the text above the table.', 'اختر مسألة واقرأ النص فوق الجدول.'],
      ['Press Next step. One row is added, and the reason is written under the table.', 'اضغط \u2066Next step\u2069. يُضاف صف واحد، ويظهر السبب أسفل الجدول.'],
      ['Drag the progress x. Reactants go down and products go up.', 'حرّك منزلق تقدّم التفاعل \u2066x\u2069. تنقص المتفاعلات وتزداد النواتج.'],
      ['Stop at x_f, the final state. A limited reaction never reaches x_max.', 'توقّف عند \u2066x_f\u2069، وهي الحالة النهائية. التفاعل المحدود لا يصل أبدًا إلى \u2066x_max\u2069.']
    ], calc: [
      ['Pick a ready reaction, or type your own formulas, coefficients and starting amounts.', 'اختر تفاعلًا جاهزًا، أو اكتب الصيغ والمعاملات والكميات الابتدائية بنفسك.'],
      ['Say what you know at the end: an amount, a concentration, the pH, τ or K.', 'حدّد ما تعرفه في النهاية: كمية المادة أو التركيز أو \u2066pH\u2069 أو \u2066τ\u2069 أو \u2066K\u2069.'],
      ['Read the full table, then the model answer under it.', 'اقرأ الجدول الكامل، ثم الإجابة النموذجية أسفله.']
    ], chal: [
      ['Fill every white box, then press Check my table.', 'املأ كل المربعات البيضاء، ثم اضغط \u2066Check my table\u2069.'],
      ['Stuck? Press Show the “During” row.', 'هل تحتاج إلى مساعدة؟ اضغط \u2066Show the “During” row\u2069.'],
      ['Red boxes are wrong. Fix them and check again.', 'المربعات الحمراء خاطئة. صحّحها ثم تحقّق مرة أخرى.']
    ] },
    'projectile-circular-lab.html': { ex: [
      ['Choose the kind of exercise. Then choose how it starts or what moves.', 'اختر نوع التمرين، ثم اختر طريقة البداية أو ما الذي يتحرك.'],
      ['Choose what to find. Type the numbers you know and leave the rest blank.', 'اختر الكمية المطلوبة. اكتب الأعداد التي تعرفها واترك الباقي فارغًا.'],
      ['Open the list below the boxes for more quantities, such as the end speed.', 'افتح القائمة أسفل الخانات لترى كميات أخرى مثل السرعة عند النهاية.'],
      ['Press Solve it. Read the steps and watch the arrows.', 'اضغط «حُلّ التمرين». اقرأ الخطوات وشاهد الأسهم.'],
      ['Press Example to see how an exercise is typed.', 'اضغط «مثال» لترى كيف يُكتب التمرين.']
    ] },
    'momentum-lab.html': { ex: [
      ['Choose the kind of exercise, then what happens in it.', 'اختر نوع التمرين، ثم ما الذي يحدث فيه.'],
      ['Choose what to find. Type the numbers you know and leave the rest blank.', 'اختر الكمية المطلوبة. اكتب الأعداد التي تعرفها واترك الباقي فارغًا.'],
      ['Right is positive. Write a minus sign for an object that moves to the left.', 'اليمين موجب. اكتب إشارة سالبة للجسم الذي يتحرك إلى اليسار.'],
      ['Press Solve it. Read the steps. Compare the arrows before and after.', 'اضغط «حُلّ التمرين». اقرأ الخطوات. قارن بين الأسهم قبل وبعد.'],
      ['Press Example to see how an exercise is typed.', 'اضغط «مثال» لترى كيف يُكتب التمرين.']
    ] },
    'power-circuits-lab.html': { ex: [
      ['Choose the kind of exercise and the circuit.', 'اختر نوع التمرين والدائرة.'],
      ['Choose what to find. Type the numbers you know and leave the rest blank.', 'اختر الكمية المطلوبة. اكتب الأعداد التي تعرفها واترك الباقي فارغًا.'],
      ['Choose the unit beside each number, such as mA, kΩ or μF.', 'اختر الوحدة بجانب كل عدد، مثل mA أو kΩ أو μF.'],
      ['Press Solve it. Read the steps and look at the circuit.', 'اضغط «حُلّ التمرين». اقرأ الخطوات وانظر إلى الدائرة.'],
      ['Press Example to see how an exercise is typed.', 'اضغط «مثال» لترى كيف يُكتب التمرين.']
    ] },
    'ramp-friction-lab.html': { ex: [
      ['Choose the kind of exercise and what happens in it.', 'اختر نوع التمرين وما الذي يحدث فيه.'],
      ['Choose what to find. Type the numbers you know and leave the rest blank.', 'اختر الكمية المطلوبة. اكتب الأعداد التي تعرفها واترك الباقي فارغًا.'],
      ['Type an angle in degrees. A direction can also be “40 N of W” or “west”.', 'اكتب الزاوية بالدرجات. يمكن أيضًا كتابة الاتجاه «40 شمال الغرب» أو «غرب».'],
      ['Press Solve it. Read the steps and look at the arrows.', 'اضغط «حُلّ التمرين». اقرأ الخطوات وانظر إلى الأسهم.'],
      ['Press Example to see how an exercise is typed.', 'اضغط «مثال» لترى كيف يُكتب التمرين.']
    ] },
    'forces-lab.html': { ex: [
      ['Choose the kind of exercise, then choose what to find.', 'اختر نوع التمرين، ثم اختر الكمية المطلوبة.'],
      ['Type the numbers you know, in any unit. Leave the rest blank.', 'اكتب الأعداد التي تعرفها بأي وحدة، واترك الباقي فارغًا.'],
      ['Read the line above the boxes. It says which direction is positive.', 'اقرأ السطر الموجود فوق الخانات. يوضح لك الاتجاه الموجب.'],
      ['Press Solve it. Read the steps and look at the force arrows.', 'اضغط «حُلّ التمرين». اقرأ الخطوات وانظر إلى أسهم القوى.'],
      ['Press Example to see how an exercise is typed.', 'اضغط «مثال» لترى كيف يُكتب التمرين.']
    ] },
    'motion-graphs-lab.html': { ex: [
      ['Choose the kind of exercise, then choose what to find.', 'اختر نوع التمرين، ثم اختر الكمية المطلوبة.'],
      ['Type the numbers you know, in any unit. Leave the rest blank.', 'اكتب الأعداد التي تعرفها بأي وحدة، واترك الباقي فارغًا.'],
      ['Choose a positive direction. Motion the other way has a minus sign.', 'اختر اتجاهًا موجبًا. الحركة في الاتجاه المعاكس إشارتها سالبة.'],
      ['Press Solve it. Read the steps and watch the motion with your numbers.', 'اضغط «حُلّ التمرين». اقرأ الخطوات وشاهد الحركة بأعدادك.'],
      ['Press Example to see how an exercise is typed.', 'اضغط «مثال» لترى كيف يُكتب التمرين.']
    ] },
    'titration-lab.html': { dil: [
      ['Read the task. It tells you how many times to dilute.', 'اقرأ المهمة. تخبرك بعدد مرات التخفيف المطلوبة.'],
      ['Pick a pipette and a flask from the shelf so that V ÷ V₀ equals that number.', 'اختر من الرف ماصة ودورقًا بحيث يساوي \u2066V ÷ V₀\u2069 هذا العدد.'],
      ['Press Check my glassware, then tap the steps in the right order.', 'اضغط \u2066Check my glassware\u2069، ثم اضغط على الخطوات بالترتيب الصحيح.'],
      ['Add the last drops slowly. The bottom of the meniscus must touch the line.', 'أضف القطرات الأخيرة ببطء. يجب أن يلامس أسفل السطح الهلالي خط العلامة.']
    ], prep: [
      ['Work out the mass: m = C × V × M. Type it and press Check.', 'احسب الكتلة: \u2066m = C × V × M\u2069. اكتبها ثم اضغط \u2066Check\u2069.'],
      ['Add solid with the scoops until the balance shows that mass.', 'أضف المادة الصلبة بالملعقة حتى يعرض الميزان هذه الكتلة.'],
      ['Tap the protocol steps in the right order.', 'اضغط على خطوات العمل بالترتيب الصحيح.']
    ], real: [
      ['Do a real titration first. Then type your burette readings here.', 'أجرِ معايرة حقيقية أولًا، ثم اكتب قراءات السحاحة هنا.'],
      ['Tick Rough? for a fast first trial. It is left out of the mean.', 'ضع علامة على \u2066Rough?\u2069 للمحاولة الأولى السريعة، فلا تدخل في حساب المتوسط.'],
      ['Read your value with its margin of error, and compare it with the true value.', 'اقرأ القيمة مع هامش الخطأ، وقارنها بالقيمة الحقيقية.']
    ], practical: [
      ['Read the safety card and press I’m ready.', 'اقرأ بطاقة السلامة، ثم اضغط \u2066I’m ready\u2069.'],
      ['Follow one step at a time. Drag each piece to its place on the bench.', 'اتبع الخطوات واحدة تلو الأخرى، واسحب كل أداة إلى مكانها على المنضدة.'],
      ['Press Use your hand to work with the camera. The mouse and touch always work.', 'اضغط \u2066Use your hand\u2069 للعمل بالكاميرا. ويمكنك دائمًا استخدام الفأرة أو اللمس.']
    ] },
    'reaction-rates-lab.html': { box: [
      ['Watch the particles. A green flash is a collision that makes AB.', 'راقب الجسيمات. الوميض الأخضر يعني تصادمًا أنتج \u2066AB\u2069.'],
      ['Change the temperature, or add a catalyst. Read the share that react.', 'غيّر درجة الحرارة أو أضف محفّزًا، ثم اقرأ نسبة التصادمات التي تتفاعل (Share that react).'],
      ['For a new concentration, move the slider, then press New run.', 'لتجربة تركيز جديد، حرّك المنزلق ثم اضغط New run.'],
      ['Press Keep this run to compare it with the next one on the graph.', 'اضغط Keep this run لتقارن هذه التجربة بالتجربة التالية على الرسم البياني.']
    ], energy: [
      ['Raise Temperature 2. The shaded area is the particles with enough energy to react.', 'ارفع Temperature 2. المساحة المظلّلة تمثّل الجسيمات التي تملك طاقة كافية للتفاعل.'],
      ['Tick Add a catalyst. The Ea line moves left, but the curve does not change.', 'اختر Add a catalyst. يتحرّك خط طاقة التنشيط Ea إلى اليسار، لكن المنحنى لا يتغيّر.'],
      ['Press Step through one collision. Follow the ball over the hump.', 'اضغط Step through one collision، وتابع الكرة وهي تعبر قمة المنحنى.']
    ], law: [
      ['Choose a reaction. Set the two concentrations and press Run trial.', 'اختر تفاعلًا، ثم حدّد التركيزين واضغط Run trial.'],
      ['Change only one concentration and run again. Do this for each reactant.', 'غيّر تركيزًا واحدًا فقط وأعد التجربة، ثم كرّر ذلك مع المتفاعل الآخر.'],
      ['Tap two rows of the table to compare them.', 'اضغط على صفّين في الجدول للمقارنة بينهما.'],
      ['Fill in m, n and k, then press Check.', 'أدخل قيم \u2066m\u2069 و\u2066n\u2069 و\u2066k\u2069، ثم اضغط Check.']
    ] },
    'chemical-equilibrium-lab.html': { box: [
      ['Wait about 20 seconds, until the amounts stop changing. That is equilibrium.', 'انتظر نحو 20 ثانية حتى تتوقف الكميات عن التغيّر. هذا هو الاتزان.'],
      ['Choose a change, for example Add NO₂. Then predict the shift.', 'اختر تغييرًا، مثل \u2066Add\u00a0NO₂\u2069، ثم توقّع اتجاه الإزاحة.'],
      ['Watch the graph settle again. Switch it to Forward and reverse rates.', 'راقب الرسم البياني حتى يستقر من جديد، ثم اعرض سرعتي التفاعل الأمامي والعكسي (Forward and reverse rates).']
    ], qk: [
      ['Choose a reaction and set the starting concentrations.', 'اختر تفاعلًا وحدّد التراكيز الابتدائية.'],
      ['Compare Q with K. If Q is smaller, the reaction goes right. If Q is bigger, it goes left.', 'قارن بين \u2066Q\u2069 و\u2066K\u2069. إذا كانت \u2066Q\u2069 أصغر اتجه التفاعل إلى اليمين، وإذا كانت أكبر اتجه إلى اليسار.'],
      ['Press Let it reach equilibrium. Read x and the last row of the ICE table.', 'اضغط Let it reach equilibrium، ثم اقرأ قيمة \u2066x\u2069 والصف الأخير من جدول \u2066ICE\u2069.']
    ] },
    'enthalpy-lab.html': { heat: [
      ['Choose two samples and their masses.', 'اختر عيّنتين وحدّد كتلة كل منهما.'],
      ['Press Start heating. Both samples get the same heat every second.', 'اضغط Start heating. تحصل العيّنتان على كمية الحرارة نفسها كل ثانية.'],
      ['Compare the thermometers. The sample with the smaller c × m warms more.', 'قارن بين مقياسي الحرارة. العيّنة ذات الناتج \u2066c\u00a0×\u00a0m\u2069 الأصغر ترتفع درجة حرارتها أكثر.'],
      ['In 3D, drag the picture to turn it. Tap a part to read its name. Press 2D for the flat drawing.', 'في العرض 3D اسحب الصورة لتدويرها، والمس أي جزء لتقرأ اسمه. اضغط 2D لعرض الرسم المسطّح.'],
      ['Worked examples and Table are at the top of the screen.', 'الأمثلة المحلولة (Worked examples) والجدول (Table) في أعلى الشاشة.']
    ], cal: [
      ['Choose a metal. Set the masses and the starting temperatures.', 'اختر فلزًّا، ثم حدّد الكتلتين ودرجتي الحرارة الابتدائيتين.'],
      ['In 3D, drag the picture to turn it. Tap a part to read its name. Press 2D for the flat drawing.', 'في العرض 3D اسحب الصورة لتدويرها، والمس أي جزء لتقرأ اسمه. اضغط 2D لعرض الرسم المسطّح.'],
      ['Press Drop the metal in. Watch both curves meet at one temperature.', 'اضغط Drop the metal in، وراقب المنحنيين حتى يلتقيا عند درجة حرارة واحدة.'],
      ['Read the steps. The heat lost by the metal equals the heat gained by the water.', 'اقرأ خطوات الحل. الحرارة التي يفقدها الفلز تساوي الحرارة التي يكتسبها الماء.']
    ], thermo: [
      ['Choose a process. A down arrow means heat is released. An up arrow means heat is absorbed.', 'اختر عملية. السهم إلى الأسفل يعني انطلاق حرارة، والسهم إلى الأعلى يعني امتصاص حرارة.'],
      ['Change the mass. Read how the moles n and the heat q change.', 'غيّر الكتلة، ولاحظ كيف يتغيّر عدد المولات n وكمية الحرارة q.']
    ], hess: [
      ['Look at the target equation. Then press Reverse or a multiply button on the given equations.', 'انظر إلى المعادلة المطلوبة، ثم اضغط Reverse أو أحد أزرار الضرب في المعادلات المعطاة.'],
      ['Reverse changes the sign of ΔH. Multiply also multiplies ΔH.', 'عكس المعادلة يغيّر إشارة ΔH، وضرب المعادلة يضرب ΔH أيضًا.'],
      ['“Sum of your equations” adds them up and tells you what is still wrong.', 'بطاقة «مجموع معادلاتك» تجمع معادلاتك وتوضّح لك ما يحتاج إلى تصحيح.']
    ], form: [
      ['Type an equation and press Calculate, or choose a reaction.', 'اكتب معادلة واضغط Calculate، أو اختر تفاعلًا من القائمة.'],
      ['Add the ΔH°f values of the products. Subtract the sum for the reactants.', 'اجمع قيم \u2066ΔH°f\u2069 للنواتج، ثم اطرح منها مجموع قيم المتفاعلات.'],
      ['Type your answers and press Check. Show the steps gives the full solution.', 'اكتب إجاباتك واضغط Check. يعرض الزر Show the steps الحل كاملًا.']
    ] },
    'entropy-lab.html': { spr: [
      ['Press Remove the wall. The gas spreads into both halves.', 'اضغط Remove the wall. ينتشر الغاز في نصفي الصندوق.'],
      ['Change the number of particles. With more particles, it is much less likely that all go back to the left.', 'غيّر عدد الجسيمات. كلما زاد عددها قلّ كثيرًا احتمال عودتها كلها إلى اليسار.'],
      ['Read Ω, the number of ways. Entropy S = k ln Ω grows when Ω grows.', 'اقرأ Ω، وهو عدد طرائق الترتيب. تزداد الإنتروبي \u2066S\u00a0=\u00a0k\u00a0ln\u00a0Ω\u2069 كلما زاد Ω.'],
      ['Open Count the ways to see every arrangement of 2 to 5 particles.', 'افتح Count the ways لترى كل ترتيبات 2 إلى 5 جسيمات.']
    ], chg: [
      ['Choose a change. Compare the particles before and after.', 'اختر تغيّرًا، وقارن بين الجسيمات قبله وبعده.'],
      ['Predict: does the entropy go up (ΔS > 0) or down (ΔS < 0)?', 'توقّع: هل تزداد الإنتروبي (\u2066ΔS\u00a0>\u00a00\u2069) أم تقل (\u2066ΔS\u00a0<\u00a00\u2069)؟'],
      ['Then move the temperature. ΔG = ΔH − TΔS. The change is spontaneous when ΔG < 0.', 'ثم غيّر درجة الحرارة. \u2066ΔG\u00a0=\u00a0ΔH\u00a0−\u00a0TΔS\u2069. يكون التغيّر تلقائيًّا عندما يكون \u2066ΔG\u00a0<\u00a00\u2069.']
    ] },
    'capacitors-lab.html': { lab: [
      ['Choose a screen at the bottom. Then move the sliders.', 'اختر شاشة من الأسفل، ثم حرّك أشرطة التحكم.'],
      ['Focus the 3D view. Rotate with arrows. Zoom with + or −. Press R to reset.', 'حدّد العرض ثلاثي الأبعاد. استخدم الأسهم للتدوير، و+ أو − للتكبير والتصغير، وR لإعادة ضبط العرض.'],
      ['Switch off 3D for a diagram.', 'أوقف العرض ثلاثي الأبعاد لرؤية الرسم التخطيطي.'],
      ['Try each guided scene. Then answer ten challenge questions.', 'جرّب كل مشهد موجّه ثم أجب عن أسئلة التحدّي العشرة.']
    ], rc: [
      ['Choose Charge or Discharge on the knife switch. Watch the voltage and the current.', 'اختر الشحن أو التفريغ من المفتاح، وراقب الجهد والتيار.'],
      ['Pause stops the clock. Restart draws the curves again.', 'زر «إيقاف» يوقف الزمن، وزر «إعادة» يرسم المنحنيين من جديد.'],
      ['Change R or C. The time constant is τ = RC.', 'غيّر R أو C. ثابت الزمن هو τ = RC.'],
      ['Answer the guided question under the view.', 'أجب عن السؤال الموجَّه أسفل العرض.']
    ], group: [
      ['Choose Series or Parallel.', 'اختر التوصيل على التوالي أو على التوازي.'],
      ['Change C₁, C₂ and the voltage. Compare the charge and the voltage on each capacitor.', 'غيّر C₁ وC₂ والجهد، وقارن بين الشحنة والجهد على كل مكثف.'],
      ['Answer the guided question under the view.', 'أجب عن السؤال الموجَّه أسفل العرض.']
    ], lamp: [
      ['Press Discharge into Lamp. The lamp flashes and the voltage falls.', 'اضغط «تفريغ في المصباح». يومض المصباح وينخفض الجهد.'],
      ['Press Recharge to charge the capacitor again.', 'اضغط «إعادة الشحن» لشحن المكثف من جديد.'],
      ['Change C, U or R. The stored energy is ½CU².', 'غيّر C أو U أو R. الطاقة المخزّنة هي ½CU².'],
      ['Answer the guided question under the view.', 'أجب عن السؤال الموجَّه أسفل العرض.']
    ] },
    'wave-speed-lab.html': {
      intro: WAVE_INTRO,
      lab: WAVE_INTRO.concat([['Open Tools. Use the Ruler to measure λ and the Stopwatch to time a pulse. Type your answer in Measure and record.', 'افتح Tools. استخدم المسطرة (Ruler) لقياس λ والساعة (Stopwatch) لقياس زمن النبضة. اكتب إجابتك في Measure and record.']]),
      real: [
        ['Choose a method: Time a pulse (v = n × d ÷ t) or Frequency × wavelength (v = f λ).', 'اختر طريقة: قياس زمن نبضة (v = n × d ÷ t) أو التردّد × الطول الموجي (v = f λ).'],
        ['Type your real readings. Do at least 3 trials. Tick Leave out for a bad trial.', 'اكتب قراءاتك الحقيقية. نفّذ ثلاث محاولات على الأقل. اختر استبعاد للمحاولة الخاطئة.'],
        ['Type your teacher’s value. Inside the margin: random error. Outside: look at the list of mistakes.', 'اكتب قيمة المعلّم. داخل الهامش: خطأ عشوائي. خارجه: انظر إلى قائمة الأخطاء.']
      ]
    },
    'generators-lab.html': {
      wire: [["Press Play or drag the wire. Use 0.11 V for current.","اضغط تشغيل أو اسحب السلك. استخدم القيمة المقرّبة 0.11 V لحساب التيار."]],
      ac: [["Move the angle slider. Follow the dot on the graph.","حرّك منزلق الزاوية وتتبّع النقطة على الرسم."]],
      lenz: [["Press Play to turn the crank. The bulb stays dark.","اضغط تشغيل لتدوير الذراع. يبقى المصباح مطفأً."]],
      transformer: [["Divide 3000 turns by 200. Multiply 90.0 V by that ratio.","اقسم 3000 لفة على 200 لفة. اضرب 90.0 V في النسبة الناتجة."]],
      chal: [["Choose one answer. Read the explanation before continuing.","اختر إجابة واحدة، ثم اقرأ التفسير قبل المتابعة."]]
    },
    'resonance-on-a-string.html': (function () {
      var a = [
        ['Move the Driver frequency slider. The driver shakes the string at that frequency.', 'حرّك منزلق التردد (Driver frequency). يهزّ المحرّك الحبل بهذا التردد.'],
        ['Watch the tag on the string. It says Resonance when the string swings big, with nodes N (no motion) and antinodes A (biggest motion).', 'راقب الملصق على الحبل. يظهر Resonance عندما يتأرجح الحبل بسعة كبيرة، مع عُقد N (بلا حركة) وبطون A (أكبر حركة).'],
        ['Tap a harmonic (1st, 2nd, 3rd…) to jump to a resonance frequency. The rule is fₙ = n × v ÷ 2L.', 'اضغط على توافقية (1st, 2nd, 3rd…) للانتقال إلى تردد رنين. القاعدة: fₙ = n × v ÷ 2L.']
      ];
      var b = [
        ['Change the String: the length L and the wave speed v. A longer string has lower resonance frequencies.', 'غيّر الحبل: الطول L وسرعة الموجة v. الحبل الأطول له ترددات رنين أقل.'],
        ['Press Sweep 1 → 60 Hz and watch the red dot climb each peak (f₁, f₂, …) on the graph. Still the string stops it.', 'اضغط Sweep 1 → 60 Hz وراقب النقطة الحمراء وهي تصعد كل قمة (f₁, f₂, …) في الرسم. زر Still the string يوقف الحبل.']
      ];
      return { intro: a, lab: a.concat(b) };
    })(),
    'charge-lab.html': {
      rub: [["Neutral atoms have equal opposite charges. Rub to move electrons onto rubber.","تتساوى الشحنات الموجبة والسالبة في الذرّة المتعادلة. ادلك المطاط لينتقل إليه بعض إلكترونات الصوف."]],
      scope: [["Touch the knob with a negative rod. Electrons enter. Both leaves spread apart.","المس القرص بقضيب سالب. تنتقل إلكترونات إلى الكشّاف، فتتباعد الورقتان."]],
      force: [["Unlike charges pull together. Arrows show equal and opposite forces.","تتجاذب الشحنتان المختلفتان. يبيّن السهمان قوتين متساويتين مقدارًا ومتعاكستين اتجاهًا."]],
      drop: [["Adjust voltage until the drop stays still. Match electric force to weight.","اضبط الجهد حتى تسكن القطرة وتتساوى القوة الكهربائية مع وزنها."]],
      chal: [["Choose one answer. Read the explanation before continuing.","اختر إجابة واحدة، ثم اقرأ التفسير قبل المتابعة."]]
    },
    'pulse-at-a-boundary.html': (function () {
      var a = [
        ['A pulse travels along spring 1 toward the join. Press Again to send it once more.', 'تنتقل نبضة على النابض 1 نحو نقطة الوصل. اضغط Again لإرسالها مرة أخرى.'],
        ['Choose Spring 2: Lighter, Same, Heavier or Wall. Watch the reflected pulse and the transmitted pulse.', 'اختر النابض 2: Lighter أو Same أو Heavier أو Wall. راقب النبضة المنعكسة والنبضة النافذة.'],
        ['Lighter: the reflected pulse comes back upright. Heavier or Wall: it comes back upside down (inverted).', 'Lighter: تعود النبضة المنعكسة معتدلة. Heavier أو Wall: تعود مقلوبة.']
      ];
      var b = [
        ['Open Results to read the heights of the reflected (R) and transmitted (T) pulses and how the energy splits.', 'افتح Results لقراءة ارتفاع النبضة المنعكسة (R) والنافذة (T) وكيف تنقسم الطاقة.'],
        ['Tick Hide result, make a prediction, then untick it to check.', 'فعّل Hide result، ثم توقّع النتيجة، ثم أزل التفعيل لتتحقق.']
      ];
      return { intro: a, lab: a.concat(b) };
    })(),
    'solid-state-lab.html': {
      bands: [["Atomic levels split into bands. Narrow the gap. Heat lifts electrons more easily.","تنقسم مستويات طاقة الذرات إلى نطاقات. ضيّق الفجوة ليسهل انتقال الإلكترونات بالتسخين."]],
      doping: [["Add arsenic to silicon. Each donor supplies an extra electron.","أضف الزرنيخ إلى السيليكون. تمنح كل ذرة مانحة إلكترونًا إضافيًا."]],
      diode: [["Reverse bias blocks current. Watch the depletion layer widen. Forward bias narrows it.","يمنع الانحياز العكسي مرور التيار ويوسّع منطقة الاستنزاف. يضيّق الانحياز الأمامي هذه المنطقة."]],
      transistor: [["Raise the base current. The lamp limits the collector current.","زِد تيار القاعدة. يحدّ المصباح من تيار المجمع."]],
      chal: [["Choose one answer. Read the explanation before continuing.","اختر إجابة واحدة، ثم اقرأ التفسير قبل المتابعة."]]
    },
    'galvanic-cell-lab.html': (function () {
      var a = [
        ['Choose the Left and Right half-cells (the two metals). Predict which one is the anode first.', 'اختر نصفَي الخلية Left وRight (الفلزّين). توقّع أولًا أيهما المصعد (الأنود).'],
        ['Press Close the switch. Electrons flow through the wire from the anode (−) to the cathode (+). The voltmeter shows the cell voltage.', 'اضغط Close the switch. تتدفق الإلكترونات في السلك من المصعد (−) إلى المهبط (+). يعرض الفولتميتر جهد الخلية.'],
        ['With two different metals, the anode is the one that loses electrons more easily: the lower E° value. Cell voltage = E° cathode − E° anode.', 'عند اختلاف الفلزّين يكون المصعد هو الذي يفقد الإلكترونات بسهولة أكبر: قيمة E° الأقل. جهد الخلية = E° للمهبط − E° للمصعد.']
      ];
      var b = [
        ['Change the Concentrations. A more concentrated cathode side raises the voltage. A more concentrated anode side lowers it (Nernst equation).', 'غيّر التراكيز (Concentrations). تركيز أكبر في جهة المهبط يرفع الجهد، وتركيز أكبر في جهة المصعد يخفضه (معادلة نيرنست).'],
        ['Press Remove the salt bridge. The current stops after a moment, because charge piles up and the circuit is not complete.', 'اضغط Remove the salt bridge. يتوقف التيار بعد لحظة لأن الشحنات تتراكم والدائرة غير مكتملة.']
      ];
      return { intro: a, lab: a.concat(b) };
    })()
  };
  var UI = {
    btn: 'Help', btnAr: 'مساعدة', title: 'How to use this screen', titleAr: 'كيف تستخدم هذه الشاشة', close: 'Close · إغلاق',
    foot: 'Still stuck? Press Tour for a spotlight walk-through, or Guide for the big idea and key words.',
    footAr: 'ما زلت تحتاج مساعدة؟ اضغط Tour لجولة مضيئة، أو Guide للفكرة الكبيرة والكلمات المهمة.'
  };
  function visible(e) { var r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && !e.closest('[hidden]'); }
  function txt(e) { return ((e && e.textContent) || '').replace(/\s+/g, ' ').trim(); }
  // list built from the screen itself, for labs that have no hand-written text
  function auto() {
    var scr = [].filter.call(document.querySelectorAll('.screen:not([hidden])'), visible)[0] || document.body, out = [];
    out.push(['Look at the picture of the experiment. Click or drag what you see.', 'انظر إلى التجربة. اضغط أو اسحب ما تراه.']);
    var gs = [].filter.call(scr.querySelectorAll('.panel > .group'), visible).slice(0, 3);
    gs.forEach(function (g) {
      var h = g.querySelector('h2'), t = h && txt(h);
      if (t && t.length < 40 && !/^show$/i.test(t)) out.push(['Change what is in “' + t + '”, one thing at a time, then look at the experiment again.', 'غيّر ما هو في «\u2068' + t + '\u2069» شيئًا واحدًا في كل مرة، ثم انظر إلى التجربة من جديد.']);
    });
    if (!gs.length) {   // older single-page labs: one step per slider
      var seen = {};
      [].filter.call(scr.querySelectorAll('input[type=range]'), visible).slice(0, 3).forEach(function (r) {
        var lb = (r.id && document.querySelector('label[for="' + r.id + '"]')) || r.closest('label'), t = '';
        if (lb) { var c = lb.cloneNode(true); [].forEach.call(c.querySelectorAll('output,.val,input,.nb-wrap'), function (e) { e.remove(); }); t = txt(c); }
        if (t && t.length < 50 && !seen[t]) { seen[t] = 1; out.push(['Move the “' + t + '” slider, then look at the experiment again.', 'حرّك المنزلق «\u2068' + t + '\u2069» ثم انظر إلى التجربة من جديد.']); }
      });
    }
    var pb = [].filter.call(scr.querySelectorAll('.transport .btn.primary, .panel .btn.primary, button.primary, .btn.primary'), visible)[0];
    if (pb && txt(pb)) out.push(['The main button on this screen is “' + txt(pb) + '”.', 'الزر الرئيسي في هذه الشاشة هو «\u2068' + txt(pb) + '\u2069».']);
    if (document.querySelector('.lg-nav .ph')) out.push(['Use the screens at the bottom to go from the simple Intro to the full Lab and the Challenge.', 'استخدم الشاشات في الأسفل للانتقال من المقدمة البسيطة إلى المختبر الكامل ثم التحدي.']);
    else out.push(['Press Guide for the big idea, things to try and key words.', 'اضغط Guide للفكرة الكبيرة وأشياء لتجربتها والكلمات المهمة.']);
    return out;
  }
  function stepsFor(id) {
    var h = HELP[file];
    var s = h && (h[id] || (id === 'intro' ? h.lab : null));
    return s || auto();
  }
  var panel, back, lastFocus;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function open() {
    if (panel) return;
    lastFocus = document.activeElement;
    var id = document.documentElement.getAttribute('data-screen') || 'lab', st = stepsFor(id);
    back = document.createElement('div'); back.className = 'lh-back'; back.onclick = close;
    panel = document.createElement('div'); panel.className = 'lh-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', UI.title);
    panel.innerHTML = '<div class="lh-head"><div><b>' + UI.title + '</b><span lang="ar" dir="rtl">' + UI.titleAr + '</span></div><button type="button" class="lh-x">' + UI.close + '</button></div>' +
      '<ol class="lh-list">' + st.map(function (s) { return '<li><span class="en">' + esc(s[0]) + '</span><span class="ar" lang="ar" dir="rtl">' + esc(s[1]) + '</span></li>'; }).join('') + '</ol>' +
      '<p class="lh-foot"><span>' + UI.foot + '</span><span lang="ar" dir="rtl">' + UI.footAr + '</span></p>';
    document.body.appendChild(back); document.body.appendChild(panel);
    panel.querySelector('.lh-x').onclick = close; panel.querySelector('.lh-x').focus();
    document.addEventListener('keydown', onKey, true);
  }
  function close() { if (!panel) return; panel.remove(); back.remove(); panel = back = null; document.removeEventListener('keydown', onKey, true); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function onKey(e) {
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
    else if (e.key === 'Tab' && panel) { var x = panel.querySelector('.lh-x'); e.preventDefault(); x.focus(); }
  }
  function make() {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'lg-help';
    b.innerHTML = '<span class="q" aria-hidden="true">?</span><span>' + UI.btn + '</span><span class="ar" lang="ar" dir="rtl">' + UI.btnAr + '</span>';
    b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-label', 'Help: how to use this screen. ' + UI.btnAr);
    b.onclick = open; return b;
  }
  // one button at the top of the controls panel of each screen that has one (not the single-column screens)
  function place() {
    var panels = [].filter.call(document.querySelectorAll('.screen:not(.solo) > .panel'), function (p) { return !p.closest('.screen').hasAttribute('hidden'); });
    panels.forEach(function (p) {
      if (p.firstElementChild && p.firstElementChild.classList.contains('lg-help')) return;
      var old = p.querySelector(':scope > .lg-help'); if (old) old.remove();
      p.insertBefore(make(), p.firstChild);
    });
    // older single-page labs have no controls panel: the button floats just above the Guide button
    var fl = document.querySelector('.lg-help.lg-float'), oldPage = !document.querySelector('.screen:not(.solo) > .panel');
    if (!oldPage) { if (fl) fl.remove(); }
    else if (!fl) { fl = make(); fl.classList.add('lg-float'); document.body.appendChild(fl); }
  }
  var css = document.createElement('style');
  css.textContent =
    '.lg-help{display:inline-flex;align-items:center;gap:7px;align-self:flex-start;flex:none;min-height:40px;padding:0 14px 0 8px;border-radius:999px;border:1.5px solid var(--line,#D3DAD4);background:var(--surface,#fff);color:var(--ink,#13232B);font:700 14px/1 var(--body,system-ui,sans-serif);cursor:pointer;margin:0 0 2px}' +
    '.lg-help .q{width:24px;height:24px;border-radius:50%;background:var(--accent,#0A6A88);color:var(--on-accent,#fff);display:inline-flex;align-items:center;justify-content:center;font-size:14px}' +
    '.lg-help .ar{font-weight:700;color:var(--muted,#6b7b83)}' +
    '.lg-help.lg-float{width:auto!important;position:fixed;right:max(14px,env(safe-area-inset-right,0px));bottom:calc(max(14px,env(safe-area-inset-bottom,0px)) + 52px);z-index:59;box-shadow:0 4px 14px rgba(0,0,0,.18);align-self:auto;margin:0}' +
    '.lg-help:hover{border-color:var(--accent,#0A6A88)}.lg-help:focus-visible,.lh-x:focus-visible{outline:3px solid #F59E5B;outline-offset:2px}' +
    '@media (any-pointer:coarse){.lg-help{min-height:44px}}' +
    '@media (max-width:860px){.lg-help.lg-float{position:static;display:flex;width:max-content!important;margin:4px 16px 16px;box-shadow:none}}' +
    '@media (max-width:860px),(max-height:560px){.stage-ui .screen>.panel>.lg-help,.stage-ui .screen>.lg-help{order:3}}' +
    '.lh-back{position:fixed;inset:0;z-index:90;background:rgba(10,20,26,.5)}' +
    '.lh-panel{position:fixed;z-index:91;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,calc(100vw - 24px));max-height:calc(100dvh - 40px);overflow:auto;background:var(--surface,#fff);color:var(--ink,#13232B);border:1px solid var(--line,#D3DAD4);border-radius:16px;box-shadow:0 20px 50px rgba(0,0,0,.35);padding:16px 18px 18px;font-family:var(--body,system-ui,sans-serif)}' +
    '.lh-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:10px}.lh-head b{display:block;font:800 20px/1.2 var(--display,inherit)}.lh-head span{display:block;font-weight:700;color:var(--muted,#6b7b83);margin-top:2px}' +
    '.lh-x{flex:none;min-height:40px;padding:0 14px;border-radius:999px;border:1.5px solid var(--line,#D3DAD4);background:var(--surface,#fff);color:inherit;font:700 14px/1 inherit;cursor:pointer}' +
    '.lh-list{margin:0;padding:0;list-style:none;counter-reset:lh;display:flex;flex-direction:column;gap:10px}' +
    '.lh-list li{counter-increment:lh;position:relative;padding:10px 12px 10px 46px;background:var(--sunk,#eef1f2);border-radius:12px;display:flex;flex-direction:column;gap:4px;line-height:1.45}' +
    '.lh-list li::before{content:counter(lh);position:absolute;left:10px;top:10px;width:26px;height:26px;border-radius:50%;background:var(--accent,#0A6A88);color:var(--on-accent,#fff);display:flex;align-items:center;justify-content:center;font:800 14px/1 var(--body,system-ui,sans-serif)}' +
    '.lh-list .ar{color:var(--muted,#6b7b83);font-size:.97em}' +
    '.lh-foot{margin:12px 2px 0;font-size:13px;color:var(--muted,#6b7b83);display:flex;flex-direction:column;gap:3px}' +
    '@media print{.lg-help,.lh-back,.lh-panel{display:none!important}}';
  document.head.appendChild(css);
  var pend = 0;
  function later() { if (pend) return; pend = setTimeout(function () { pend = 0; place(); }, 120); }
  function start() {
    place();
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
    new MutationObserver(later).observe(document.documentElement, { attributes: true, attributeFilter: ['data-screen'] });
    window.LABHelp = { open: open, close: close, steps: stepsFor };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* Exercise bank: "Book: Inspire | Lebanese" switch + "Ready exercises" list (Dec 9).
   A lab calls ExBank.mount({ items:[…], apply:function(item){…} }) after its Exercise screen is built.
   item = { src:'inspire'|'leb'|'own', title:'…', note:'where the numbers come from', set:{…} }
   - inspire / leb: exercises that really come from that book (say which example/page in note).
   - own: practice problems written for the lab. They show under both books and are labelled as such.
   The chosen book is remembered on this device (localStorage lab:book) and shared by every lab. */
(function () {
  'use strict';
  var KEY = 'lab:book';
  function getBook() { try { return localStorage.getItem(KEY) === 'leb' ? 'leb' : 'inspire'; } catch (e) { return 'inspire'; } }
  function setBook(b) { try { localStorage.setItem(KEY, b); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var uid = 0;
  window.ExBank = {
    getBook: getBook,
    mount: function (cfg) {
      var host = document.querySelector(cfg.host || '.exf'); if (!host || host.querySelector('.eb')) return;
      var id = 'eb' + (++uid), book = getBook(), items = cfg.items || [];
      var box = document.createElement('div'); box.className = 'eb';
      box.innerHTML =
        '<div class="eb-row"><span class="eb-l" id="' + id + 'L">Book <span lang="ar" dir="rtl">الكتاب</span></span>' +
        '<div class="seg eb-seg" role="group" aria-labelledby="' + id + 'L">' +
        '<button type="button" data-b="inspire">Inspire (Saudi)</button><button type="button" data-b="leb">Lebanese <span lang="ar" dir="rtl">اللبناني</span></button></div></div>' +
        '<label class="eb-row eb-pick"><span class="eb-l">Ready exercises <span lang="ar" dir="rtl">تمارين جاهزة</span></span><select id="' + id + 'S"></select></label>' +
        '<p class="eb-src" id="' + id + 'N" aria-live="polite"></p>';
      host.insertBefore(box, host.firstChild);
      var sel = box.querySelector('select'), note = box.querySelector('.eb-src');
      function fill() {
        var own = items.filter(function (i) { return i.src === 'own'; }), bk = items.filter(function (i) { return i.src === book; });
        var h = '<option value="">Choose one… / اختر تمرينًا</option>';
        if (bk.length) h += '<optgroup label="' + (book === 'leb' ? 'From the Lebanese book' : 'From Inspire') + '">' + bk.map(function (i) { return '<option value="' + items.indexOf(i) + '">' + esc(i.title) + '</option>'; }).join('') + '</optgroup>';
        if (own.length) h += '<optgroup label="Practice written for this lab">' + own.map(function (i) { return '<option value="' + items.indexOf(i) + '">' + esc(i.title) + '</option>'; }).join('') + '</optgroup>';
        sel.innerHTML = h;
        box.querySelectorAll('.eb-seg button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.b === book)); });
        note.textContent = bk.length ? 'Pick one: the boxes below fill in with its numbers.' :
          (book === 'leb' ? 'No exercises from the Lebanese book are saved in this lab yet. The practice problems below are written for the lab; send book pages to add the real ones. لا توجد تمارين من الكتاب اللبناني هنا بعد.' : 'No Inspire exercises are saved in this lab yet. The practice problems below are written for the lab.');
      }
      box.querySelectorAll('.eb-seg button').forEach(function (b) { b.onclick = function () { book = b.dataset.b; setBook(book); fill(); }; });
      sel.onchange = function () {
        var it = items[+sel.value]; if (!it) { return; }
        cfg.apply(it);
        note.textContent = (it.src === 'own' ? 'Practice written for this lab (not copied from a book). ' : '') + (it.note || '');
      };
      fill();
    }
  };
  var css = document.createElement('style');
  css.textContent =
    '.eb{display:flex;flex-direction:column;gap:8px;padding:0 0 12px;margin:0 0 12px;border-bottom:1px solid var(--line,#D3DAD4)}' +
    '.eb-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}.eb-l{font-weight:700;font-size:14px;min-width:9.5em}' +
    '.eb select{flex:1 1 14em;min-width:0;min-height:40px;padding:6px 10px;border-radius:10px;border:1.5px solid var(--line,#D3DAD4);background:var(--surface,#fff);color:var(--ink,#13232B);font:inherit}' +
    '.eb-src{margin:0;font-size:13px;line-height:1.4;color:var(--muted,#6b7b83)}' +
    '@media (any-pointer:coarse){.eb select{min-height:44px;font-size:16px}}@media print{.eb{display:none}}';
  document.head.appendChild(css);
})();

/* Each lab's <head> hides <main> (html.lg-wait) until the screens above are set up, so the page
   does not jump while it loads. Show it now. A 3 s timer in the <head> shows it anyway if this file fails. */
document.documentElement.classList.remove('lg-wait');

/* The floating "x=?" icon in every lab: one solver for all the topics (solve-all.js opens solver.html). */
(function () {
  'use strict';
  if (window.SolveAll) return;
  var s = document.createElement('script'); s.src = 'solve-all.js'; document.head.appendChild(s);
})();

/* The shared bars speak the language of the lab.
   A lab is in Arabic when <html lang="ar">, when <html data-lab-lang="ar">, or when the title in its top bar is Arabic.
   Then the words this site writes itself (top bar, bottom bar, Home, tour, "New to this lab?") are Arabic too.
   Only the exact English words below are changed, so a lab that writes its own Arabic keeps it.
   Other shared files use PageLang.ar() and PageLang.t('English words'). */
(function () {
  'use strict';
  if (window.PageLang) return;
  var root = document.documentElement, AR = {
    'Home': 'الرئيسية', 'Reset': 'إعادة الضبط', 'Guide': 'الدليل', 'Solve': 'حُلّ', 'Tour': 'جولة', 'Present': 'وضع العرض', 'Present: on': 'وضع العرض: مفعّل', 'Bigger words and drawings for the classroom screen': 'كلمات ورسوم أكبر لشاشة الصف', 'Full screen': 'ملء الشاشة', 'Exit': 'خروج', 'Exit full screen': 'الخروج من ملء الشاشة', 'Dark': 'داكن', 'Light': 'فاتح',
    'Dark mode': 'الوضع الداكن', 'Light mode': 'الوضع الفاتح', 'Screens': 'الشاشات', 'Home screen': 'الشاشة الرئيسية', 'Lab guide': 'دليل المختبر', 'Take a tour of this lab': 'جولة في هذا المختبر', 'All simulations': 'جميع المختبرات',
    '← All simulations': '→ جميع المختبرات', 'Solve any exercise': 'حُلّ أي تمرين', 'Solve any exercise / حُلّ أي تمرين': 'حُلّ أي تمرين',
    'New to this lab?': 'هل هذا المختبر جديد عليك؟', 'A 30-second tour shows what each part does.': 'جولة من 30 ثانية تعرّفك بكل جزء.', 'Show me': 'أرني', 'No thanks': 'لا، شكرًا', 'Take the tour?': 'هل تريد الجولة؟',
    'Skip tour': 'تخطَّ الجولة', 'Back': 'السابق', 'Next': 'التالي', 'Done': 'إنهاء', 'Do it for me': 'نفّذها عني', 'Done.': 'تمّ.',
    'Story': 'القصة', 'More': 'المزيد', 'Fewer': 'أقل', 'Close': 'إغلاق', 'Press to open. Drag left or right to change it.': 'اضغط للفتح، أو اسحب يمينًا ويسارًا لتغيير القيمة.', 'Show me this lab': 'أرني هذا المختبر', 'Tell me the story': 'احكِ لي القصة', 'Explain this screen': 'اشرح هذه الشاشة', 'Parts': 'الأجزاء',
    'Solve an exercise': 'حُلّ تمرينًا', 'Guide and worksheet': 'الدليل وورقة العمل', 'I stay here': 'أنا هنا دائمًا', 'Find the part': 'أين الجزء؟', 'Press me at any time. I have the parts, the solver and the guide.': 'اضغط عليّ في أي وقت. لديّ الأجزاء والحلّال والدليل.',
    'The experiment': 'التجربة', 'Everything you change shows up here. Click or drag what you see.': 'كل ما تغيّره يظهر هنا. انقر على ما تراه أو اسحبه.',
    'Controls': 'أدوات التحكم', 'Change one thing at a time, then look at the experiment again.': 'غيّر شيئًا واحدًا في كل مرة، ثم انظر إلى التجربة من جديد.',
    'Run it': 'شغّل التجربة', 'Intro is the simplest. Each screen adds a little more. Home shows them all.': 'شاشة المقدمة هي الأسهل، وكل شاشة تضيف القليل. تعرض «الرئيسية» الشاشات كلها.',
    'Puts this screen back to the start.': 'يعيد هذه الشاشة إلى البداية.', 'Type an exercise from any topic. The solver shows the answer and every step.': 'اكتب تمرينًا من أي موضوع، ويعرض لك الحل الإجابة وكل خطوة.',
    'The big idea, things to try, key words and questions. Teachers can print a worksheet from here.': 'الفكرة الرئيسة وتجارب مقترحة ومفردات وأسئلة. ويستطيع المعلّم طباعة ورقة عمل من هنا.',
    'Light or dark': 'فاتح أو داكن', 'Dark is easier on the eyes in a dim room. Every lab remembers your choice.': 'الوضع الداكن أريح للعين في الغرفة المعتمة. وتتذكر كل المختبرات اختيارك.',
    'Press this button to run the experiment.': 'اضغط هذا الزر لتشغيل التجربة.', 'This button stops the experiment and starts it again.': 'هذا الزر يوقف التجربة ثم يشغّلها من جديد.', 'This is the main button. Press it and watch what happens.': 'هذا هو الزر الرئيس. اضغط عليه وشاهد ما يحدث.',
    /* the labs' own tour steps (LAB.tour): many labs use the same ones */
    'The story': 'القصة', 'Press Next to follow the lab scene by scene.': 'اضغط «التالي» لتتابع المختبر مشهدًا بعد مشهد.', 'Press Next to follow the forces scene by scene.': 'اضغط «التالي» لتتابع القوى مشهدًا بعد مشهد.',
    'Press Next to follow the motion scene by scene.': 'اضغط «التالي» لتتابع الحركة مشهدًا بعد مشهد.', 'Press Next to follow the cart scene by scene.': 'اضغط «التالي» لتتابع العربة مشهدًا بعد مشهد.',
    'Camera': 'الكاميرا', 'Watch from the side, zoom in, or ride along.': 'شاهد من الجانب، أو كبّر المشهد، أو رافِق الجسم.', 'Watch from the side, zoom in, or switch view.': 'شاهد من الجانب، أو كبّر المشهد، أو غيّر زاوية الرؤية.',
    'Watch from the side, zoom in, or follow the motion where available.': 'شاهد من الجانب، أو كبّر المشهد، أو تابع الحركة إن كان ذلك متاحًا.', 'Observer, Zoom in, or ride in the cart.': 'شاهد من بعيد، أو كبّر المشهد، أو اركب العربة.',
    'Guided scenes': 'مشاهد موجَّهة', 'Choose a starting point.': 'اختر نقطة البداية.', 'Choose Next for another investigation.': 'اضغط «التالي» لتجربة أخرى.', 'Select Next to explore each change.': 'اضغط «التالي» لتستكشف كل تغيير.',
    'Try it': 'جرّب بنفسك', 'Change one value. Watch the diagram.': 'غيّر قيمة واحدة وراقب الرسم.', 'Change one value. Watch the circuit.': 'غيّر قيمة واحدة وراقب الدائرة.', 'Use these controls below the diagram.': 'استخدم أدوات التحكم أسفل الرسم.',
    'Book examples': 'أمثلة الكتاب', 'Choose a circuit to investigate.': 'اختر دائرة لتدرسها.', 'Your view': 'طريقة العرض', 'Pause or switch between 2D and 3D.': 'أوقف الحركة مؤقتًا، أو بدّل بين العرض ثنائي الأبعاد والعرض ثلاثي الأبعاد.',
    'Tap a part': 'المس جزءًا', 'Choose a part to see what it does.': 'اختر جزءًا لترى وظيفته.', 'Tap or turn': 'المس أو أدر', 'Explore': 'استكشف',
    'Tap parts of the 2D molecules to see what they are or change them, or turn the 3D model.': 'المس أجزاء الجزيئات في الرسم ثنائي الأبعاد لتعرف ما هي أو لتغيّرها، أو أدر النموذج ثلاثي الأبعاد.',
    'Tap any part of the drawing or 3D model to see what it means or change it.': 'المس أي جزء من الرسم أو من النموذج ثلاثي الأبعاد لتعرف معناه أو لتغيّره.', 'Drag the round handles on 2D screens or turn the 3D scene.': 'اسحب المقابض الدائرية في الشاشات ثنائية الأبعاد، أو أدر المشهد ثلاثي الأبعاد.',
    'More settings': 'إعدادات أخرى', 'Open the controls and see the steps.': 'افتح أدوات التحكم وشاهد الخطوات.', 'Open More settings for extra views and backup controls.': 'افتح «إعدادات أخرى» لترى طرق عرض أخرى وأدوات إضافية.',
    'Open More settings for presets and how to calculate.': 'افتح «إعدادات أخرى» لترى أمثلة جاهزة وطريقة الحساب.', 'Open More settings for backup sliders and how to calculate.': 'افتح «إعدادات أخرى» لترى منزلقات إضافية وطريقة الحساب.',
    'Choose': 'اختر', 'Pick a strong or weak acid or base.': 'اختر حمضًا قويًا أو ضعيفًا، أو قاعدة قوية أو ضعيفة.', 'Concentration': 'التركيز', 'Each step of ×10 in concentration moves a strong acid by one pH unit.': 'كلما تغيّر التركيز 10 مرات، تغيّر الرقم الهيدروجيني للحمض القوي وحدة واحدة.',
    'Step by step': 'خطوة خطوة', 'Weigh, read the water, drop the metal in, read again.': 'زِن القطعة، واقرأ مستوى الماء، وأسقط الفلز فيه، ثم اقرأ المستوى من جديد.', 'Density': 'الكثافة', 'Density = mass ÷ volume. Compare it with the table to name the metal.': 'الكثافة = الكتلة ÷ الحجم. قارنها بالجدول لتعرف اسم الفلز.',
    'Choose a formula': 'اختر صيغة', 'The rules give some oxidation numbers; the last one makes the total equal the charge.': 'تعطي القواعد بعض أعداد التأكسد، ويُحسب العدد الأخير ليصبح المجموع مساويًا للشحنة.', 'The rules': 'القواعد', 'Each rule used is listed in order.': 'تظهر كل قاعدة مستخدمة بالترتيب.',
    'Heat it': 'سخّن', 'Start the heater and watch the particles and the curve.': 'شغّل السخّان وراقب الجسيمات والمنحنى.', 'The heating curve': 'منحنى التسخين', 'Flat parts are phase changes: the energy breaks forces instead of raising the temperature.': 'الأجزاء الأفقية هي تغيّرات في الحالة: تتغلب الطاقة على قوى التجاذب بدلًا من أن ترفع درجة الحرارة.'
  }, EN = {}, now = null, queued = false, k;
  /* the subject and the grade beside the title */
  [['Physics', 'الفيزياء'], ['Chemistry', 'الكيمياء'], ['Science', 'العلوم']].forEach(function (q) {
    ['7', '8', '9', '10', '11', '12', '11–12', '10–12'].forEach(function (g) { AR[q[0] + ' · G' + g] = q[1] + (g === '11–12' ? ' · الصفان ' : g.length > 2 ? ' · الصفوف ' : ' · الصف ') + g; }); });
  for (k in AR) if (!EN[AR[k]] || k.length < EN[AR[k]].length) EN[AR[k]] = k;
  EN['حُلّ أي تمرين'] = 'Solve any exercise / حُلّ أي تمرين';
  function title() { return document.querySelector('.topbar h1'); }
  function ar() { var h = title(); return root.lang === 'ar' || root.getAttribute('data-lab-lang') === 'ar' || !!(h && /[\u0621-\u064a]{2}/.test(h.textContent)); }
  function here() { return ar() || !!document.querySelector('.screen:not([hidden]) .panel[dir="rtl"],.screen:not([hidden])[dir="rtl"],main[dir="rtl"]'); }   // also true when only the story on this screen is in Arabic
  function t(s) { return here() && AR[s] || s; }
  function names() {   // a language button is read in its own language
    [].forEach.call(document.querySelectorAll('button'), function (b) { var s = b.textContent.trim(), l = /^(عربي|العربية|ع)$/.test(s) ? 'ar' : s === 'English' || s === 'EN' ? 'en' : ''; if (l && b.lang !== l) b.lang = l; });
  }
  function swap() {
    names();
    queued = false; var on = ar(), M = on ? AR : EN, had = now; now = on;
    root.toggleAttribute('data-bars-rtl', on);   // site.css: the top and bottom bars start on the right on every screen of an Arabic lab
    if (!on && !had) return;   // an English page that was never Arabic: nothing to do
    [].forEach.call(document.querySelectorAll('.topbar .tb-back,.topbar .tb-tag,.topbar .tb-btn,.lg-nav,.lg-nav .ph.home,.lg-nav .btn-reset,.lg-nav .lg-btn,.lg-home .back,.tour-offer'), function (e) {
      if (e.className === 'tour-offer') { e.dir = on ? 'rtl' : 'ltr'; e.lang = on ? 'ar' : 'en'; }
      ['aria-label', 'title'].forEach(function (a) { var v = e.getAttribute(a); if (v && M[v] && M[v] !== v) e.setAttribute(a, M[v]); });
      if (e.classList.contains('lg-nav')) return;
      var w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) { var v = n.nodeValue.trim(); if (v && M[v] && M[v] !== v) n.nodeValue = M[v]; }
    });
  }
  function later() { if (!queued) { queued = true; setTimeout(swap, 0); } }
  window.PageLang = { ar: here, t: t, sync: swap };
  function start() {
    document.addEventListener('click', later); later();
    var ob = new MutationObserver(later), tb = document.querySelector('.topbar'); ob.observe(root, { attributes: true, attributeFilter: ['lang', 'data-lab-lang', 'data-theme'] });
    if (tb) ob.observe(tb, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['aria-label'] });
    new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) for (var j = 0; j < m[i].addedNodes.length; j++) { var n = m[i].addedNodes[j]; if (n.nodeType === 1 && /lg-(nav|home|btn)/.test(n.className)) { if (/lg-nav/.test(n.className)) ob.observe(n, { childList: true, characterData: true, subtree: true }); later(); } } }).observe(document.body, { childList: true });
    var nv = document.querySelector('.lg-nav'); if (nv) ob.observe(nv, { childList: true, characterData: true, subtree: true }); later();
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
