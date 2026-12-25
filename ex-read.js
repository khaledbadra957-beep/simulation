/* ex-read.js — "Fill from text" for the solver labs. For teachers.
   An AI app that the teacher already uses reads a question (text or photo) and answers with a few lines. This file puts those lines
   into the boxes of "Your exercise". The lab does the maths. Nothing is sent anywhere from this site, and nothing is solved until
   somebody has checked the numbers and pressed "Solve it".
   The instructions for the AI app are in ex-catalog.js (made by tools/ex_catalog.js), loaded only when the window opens.
   Needs solve-kit.js. A link can carry the lines too:  <lab>.html?fill=<base64 text>#ex */
(function () {
  'use strict';
  var T = {
    en: { b: 'Fill from text', h: 'Fill from text', who: 'For teachers. An AI app reads the question. This lab solves it.', s1: 'Copy the instructions', s1b: 'Paste them in an AI app you already use. Then send it your question, or a photo of it.', safe: 'Do not send student names or faces.', copy: 'Copy instructions', done: 'Copied ✓', hand: 'Select the text and copy it', see: 'See the instructions', s2: 'Paste the answer here', s2b: 'The answer starts with LAB:', fill: 'Fill the boxes', close: 'Close',
      empty: 'Paste the answer from the AI app first.', form: 'I cannot read this. The answer must start with LAB: and have a KIND: line. Ask the AI app to follow the instructions again.', none: 'No lab can solve this question yet.', kind: 'This lab does not have this kind of exercise:', other: 'This question is for another lab:', go: 'Open it there', load: 'The instructions did not load. Check the internet and try again.',
      check: 'An AI app filled in these numbers. Compare each one with the question, then press Solve it.', bad: 'Not used. Type these yourself:', added: 'These numbers are not in the question:', unused: 'These numbers are in the question, but not in a box:', noq: 'The AI app did not copy the question. Compare the boxes with your own copy.', nofind: 'The AI app did not say what to find. Choose it in the list.', ai: 'The AI app says:' },
    ar: { b: 'املأ من نص', h: 'املأ من نص', who: 'للمعلمين. تطبيق ذكاء اصطناعي يقرأ السؤال، وهذا المختبر يحلّه.', s1: 'انسخ التعليمات', s1b: 'الصقها في تطبيق ذكاء اصطناعي تستخدمه، ثم أرسل إليه السؤال أو صورة له.', safe: 'لا ترسل أسماء الطلاب أو صور وجوههم.', copy: 'نسخ التعليمات', done: 'تم النسخ ✓', hand: 'حدّد النص وانسخه', see: 'عرض التعليمات', s2: 'الصق الإجابة هنا', s2b: 'تبدأ الإجابة بـ \u2066LAB:\u2069', fill: 'املأ الخانات', close: 'إغلاق',
      empty: 'الصق إجابة تطبيق الذكاء الاصطناعي أولًا.', form: 'لا أستطيع قراءة هذا. يجب أن تبدأ الإجابة بـ \u2066LAB:\u2069 وأن يكون فيها سطر \u2066KIND:\u2069. اطلب من التطبيق أن يتبع التعليمات مرة أخرى.', none: 'لا يوجد مختبر يحل هذا السؤال حتى الآن.', kind: 'لا يوجد هذا النوع من التمارين في هذا المختبر:', other: 'هذا السؤال لمختبر آخر:', go: 'افتحه هناك', load: 'لم تُحمَّل التعليمات. تحقّق من الإنترنت وحاول مرة أخرى.',
      check: 'ملأ تطبيق ذكاء اصطناعي هذه الأعداد. قارن كل عدد بالسؤال، ثم اضغط «حُلّ التمرين».', bad: 'لم تُستخدم. اكتبها بنفسك:', added: 'هذه الأعداد غير موجودة في السؤال:', unused: 'هذه الأعداد موجودة في السؤال وليست في أي خانة:', noq: 'لم ينسخ التطبيق نص السؤال. قارن الخانات بالنسخة التي لديك.', nofind: 'لم يذكر التطبيق الكمية المطلوبة. اخترها من القائمة.', ai: 'ملاحظة من التطبيق:' }
  };
  var CSS = '.sx .sx-rd{align-self:flex-start;min-height:44px}.sx-read:focus{outline:none!important}.sx-story,.sx-read{scroll-margin-top:84px}' +
    '.xr{border:1.5px solid var(--line);border-radius:16px;padding:18px;width:min(480px,calc(100vw - 24px));max-height:calc(100dvh - 24px);box-sizing:border-box;overflow:auto;background:var(--surface);color:var(--ink);font:400 15px/1.5 var(--body)}.xr[dir=rtl]{line-height:1.65}.xr::backdrop{background:rgba(10,20,25,.5)}' +
    '.xr>div{display:flex;flex-direction:column;gap:10px}.xr :is(h2,h3,p){margin:0}.xr h2{font-size:20px}.xr h3,.xr label{font:700 15px/1.4 var(--body)}.xr .m{color:var(--muted);font-size:14px}' +
    '.xr textarea{width:100%;box-sizing:border-box;min-height:120px;border:1.5px solid var(--line);border-radius:8px;background:var(--sunk);color:var(--ink);padding:8px;font:500 14px/1.45 var(--data);direction:ltr;text-align:left;resize:vertical}' +
    '.xr summary{cursor:pointer;font-weight:700;font-size:14px;min-height:44px;display:flex;align-items:center;color:var(--accent)}.xr .r{display:flex;flex-wrap:wrap;gap:8px}.xr .r .btn,.xr .r a.btn{min-height:44px;width:auto;text-decoration:none}' +
    '.xr .e{border-inline-start:4px solid var(--bad);padding-inline-start:10px}.xr .e:empty{display:none}.xr :is(textarea,summary,button,a):focus-visible{outline:3px solid var(--focus);outline-offset:2px}@media (max-width:859px){.xr textarea{font-size:16px}}';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function b64(s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return decodeURIComponent(escape(atob(s))); }
  function css() { if (document.getElementById('xr-css')) return; var s = document.createElement('style'); s.id = 'xr-css'; s.textContent = CSS; document.head.appendChild(s); }
  function kit() { return window.SolveKit && SolveKit.current; }
  function lang() { var k = kit(); return k && k.lang === 'ar' ? 'ar' : 'en'; }
  function catalog(cb) { if (window.EX_CATALOG) return cb(EX_CATALOG); var s = document.createElement('script'); s.src = 'ex-catalog.js'; s.onload = function () { cb(window.EX_CATALOG || null); }; s.onerror = function () { s.remove(); cb(null); }; document.head.appendChild(s); }

  /* the lines of the AI app -> {lab, kind, find, set:[[key, text]], check, reason, story}, or null. Forgives ** , bullets, code fences and ":" for "=" */
  function read(txt) {
    var d = { lab: '', kind: '', find: '', set: [], check: '', reason: '', story: '' }, inQ = false, seen = false;
    String(txt).slice(0, 20000).replace(/[\u200e\u200f\u2066-\u2069\ufeff]/g, '').split(/\r?\n/).some(function (l) {
      l = l.replace(/^\s*(?:```.*|[-*•>]\s+)?/, '').replace(/\*\*|`/g, '').trim(); if (!l) return false;
      var m = /^(LAB|KIND|FIND|QUESTION|CHECK|REASON)\s*[:=]\s*(.*)$/i.exec(l), h = m && m[1].toUpperCase();
      if (h === 'LAB' && seen) return true; if (h) seen = true;                                            // a second question starts: read only the first
      if (h) { inQ = h === 'QUESTION'; if (inQ) d.story = m[2]; else if (h === 'CHECK') d.check = m[2]; else if (h === 'REASON') d.reason = m[2]; else d[h.toLowerCase()] = (/^\w+/.exec(m[2]) || [''])[0]; return false; }
      m = /^([A-Za-z]\w{0,11})\s*[=:]\s*(\S.*)$/.exec(l); if (inQ && !(m && !d.set.length)) { d.story += ' ' + l; return false; }
      if (m && seen) d.set.push([m[1], m[2].replace(/\s+\((?!.*\d).*\)$/, '').trim()]); return false; });
    return seen && (d.kind || /^none$/i.test(d.lab)) ? d : null;
  }
  /* every number in a text, so that "1,500", "١٥٠٠" and "1.5×10³" can be compared. The 2 of m/s² or m/s^2 is not a number */
  function numbers(t) {
    var out = [], m, R = /(^|[^\w.^,])([-−]?\d+(?:[.,]\d+)*)(?:\s*[x×*·]\s*10\s*\^?\s*([-−]?\d+)|e([-+]?\d+))?/gi, SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
    t = String(t).replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace(/٫/g, '.').replace(/٬/g, '').replace(/10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, function (a, p) { return '10^' + p.replace(/⁻/g, '-').replace(/[^-]/g, function (c) { return SUP.indexOf(c); }); }).replace(/([\d.])([°A-Za-z\u0600-\u06ff])/g, function (a, p, q) { return /e/i.test(q) ? a : p + ' ' + q; }).replace(/([\u0600-\u06ff])(\d)/g, '$1 $2');
    while ((m = R.exec(t))) { var n = m[2].replace(/−/g, '-'); n = /^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(n) ? n.replace(/,/g, '') : n.replace(/,/g, '.'); n = Math.abs(Number(n)) * Math.pow(10, Number((m[3] || m[4] || '0').replace(/−/g, '-'))); if (isFinite(n)) out.push([n, m[0].slice(m[1].length).trim().replace(/^[-−]/, '')]); }
    return out;
  }
  function has(list, n) { return list.some(function (x) { return Math.abs(x[0] - n) <= 1e-9 * Math.max(x[0], n); }); }

  /* put it in the form. Returns '' or a message (html) */
  function put(d) {
    var k = kit(), X = T[lang()], here = location.pathname.split('/').pop().replace(/\.html$/, ''), C = window.EX_CATALOG, lab = C && C.labs.find(function (l) { return l.id === d.lab.toLowerCase(); }); if (!k) return X.form;
    if (/^none$/i.test(d.lab) || /^none$/i.test(d.kind)) return X.none + (d.reason ? '<br>' + X.ai + ' <bdi>' + esc(d.reason) + '</bdi>' : '');
    if (lab && lab.page !== here) return X.other + ' <b>' + esc(lab[lang()]) + '</b><span class="r" style="margin-top:8px"><a class="btn primary" href="' + lab.page + '.html?fill=' + b64(write(d)) + '#ex">' + X.go + '</a></span>';
    var bad = [], Q = numbers(d.story), used = [], added = [];
    var notes = function (L) { var X = T[L], o = [X.check], eq = function (q) { return q[0] + ' = ' + q[1]; }, sep = L === 'ar' ? '، ' : ', ';
      if (bad.length) o.push(X.bad + ' ' + bad.map(eq).join(sep)); if (!d.find) o.push(X.nofind); if (!d.story) o.push(X.noq); if (added.length) o.push(X.added + ' ' + added.map(eq).join(sep)); var left = Q.filter(function (x) { return !has(used, x[0]); }); if (d.story && left.length) o.push(X.unused + ' ' + left.map(function (x) { return x[1]; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(sep)); if (d.check) o.push(X.ai + ' \u2068' + d.check + '\u2069'); return o; };
    var r = k.fill({ kind: d.kind, set: d.set, find: d.find, story: d.story, read: notes }); if (!r) return X.kind + ' <bdi dir="ltr">' + esc(d.kind) + '</bdi>';
    bad = r.bad; r.used.forEach(function (q) { var n = numbers(q[1]); n.forEach(function (x) { used.push(x); }); if (d.story && n.some(function (x) { return !has(Q, x[0]); })) added.push(q); });
    k.show(); return '';
  }
  function write(d) { return ['LAB: ' + d.lab, 'KIND: ' + d.kind].concat(d.set.map(function (q) { return q.join(' = '); }), d.find ? 'FIND: ' + d.find : [], d.check ? 'CHECK: ' + d.check : [], d.story ? 'QUESTION: ' + d.story : []).join('\n'); }
  function look() { var n = document.querySelector('.sx-read'); if (!n) return; n.tabIndex = -1; n.focus({ preventScroll: true }); var s = document.querySelector('.sx-story'); (s && !s.hidden ? s : n).scrollIntoView({ block: 'start' }); }

  function open(first) {
    css(); var L = lang(), X = T[L], D = document.createElement('dialog'), last = document.activeElement; D.className = 'xr'; D.dir = L === 'ar' ? 'rtl' : 'ltr'; D.lang = L; D.setAttribute('aria-labelledby', 'xr-h');
    D.innerHTML = '<div><h2 id="xr-h">' + X.h + '</h2><p>' + X.who + '</p><h3>1. ' + X.s1 + '</h3><p class="m">' + X.s1b + ' <b>' + X.safe + '</b></p><div class="r"><button type="button" class="btn primary" data-copy>' + X.copy + '</button></div>' +
      '<details><summary>' + X.see + '</summary><textarea readonly rows="6" data-ins aria-label="' + X.see + '"></textarea></details><label for="xr-t">2. ' + X.s2 + '</label><p class="m">' + X.s2b + '</p><textarea id="xr-t" rows="6" spellcheck="false" autocomplete="off"></textarea><div class="e" role="alert"></div>' +
      '<div class="r"><button type="button" class="btn primary" data-fill>' + X.fill + '</button><button type="button" class="btn" data-close>' + X.close + '</button></div></div>';
    document.body.appendChild(D); var q = function (s) { return D.querySelector(s); }, box = q('#xr-t'), err = q('.e'), ins = q('[data-ins]'), bc = q('[data-copy]'), cat = null;
    var say = function (h) { err.innerHTML = h; if (h) err.scrollIntoView({ block: 'nearest' }); };
    catalog(function (c) { cat = c; if (c) ins.value = c.text; });
    D.addEventListener('close', function () { D.remove(); if (last && last.isConnected) last.focus(); }); D.addEventListener('click', function (e) { if (e.target === D) D.close(); });
    bc.onclick = function () { catalog(function (c) { if (!c) return say(X.load); say(''); ins.value = c.text; var no = function () { q('details').open = true; ins.focus(); ins.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { } end(ok); }, end = function (ok) { bc.textContent = ok ? X.done : X.hand; setTimeout(function () { bc.textContent = X.copy; }, 2500); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(c.text).then(function () { end(true); }, no); else no(); }); };
    q('[data-close]').onclick = function () { D.close(); };
    q('[data-fill]').onclick = function () { if (!box.value.trim()) { say(X.empty); return box.focus(); } var d = read(box.value); if (!d) return say(X.form); catalog(function () { var m = put(d); if (m) return say(m); last = null; D.close(); look(); }); };
    box.oninput = function () { say(''); }; if (D.showModal) D.showModal(); else D.setAttribute('open', ''); if (first) { box.value = first; q('[data-fill]').click(); }
  }

  function addButton() { var f = document.querySelector('.sx'); if (!f || f.querySelector('.sx-rd') || !kit()) return; css(); var b = document.createElement('button'); b.type = 'button'; b.className = 'btn sx-rd'; b.id = 'exRead'; b.textContent = T[lang()].b; b.onclick = function () { open(); }; f.insertBefore(b, f.firstChild); }
  function start() {
    addButton(); var m = /[?&]fill=([\w-]+)/.exec(location.search), t; if (!m) return; try { t = unb64(m[1]); } catch (e) { return; }
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { }
    var n = 0; (function wait() { var f = document.querySelector('.sx'); if (kit() && f && f.getClientRects().length) { var d = read(t), off = document.querySelector('.tour-offer'); if (off) off.style.display = 'none'; catalog(function () { if (d && !put(d)) look(); else open(t); }); } else if (n++ < 40) setTimeout(wait, 250); })();
  }
  window.ExRead = { read: read, put: put, open: open, addButton: addButton, numbers: numbers };
  if (document.readyState === 'complete') setTimeout(start, 300); else window.addEventListener('load', function () { setTimeout(start, 300); });
})();
