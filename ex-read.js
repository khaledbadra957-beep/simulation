/* ex-read.js — "Read my question" for the solver labs.
   The student types or pastes a question, in English, Arabic or French (read-french.js). Our own reader (read-kit.js) finds the kind of exercise, the numbers and
   what is asked, and puts them in the boxes of "Your exercise". When it is not sure, it asks. No AI, and nothing is sent anywhere.
   For teachers there is a second way: an AI app they already use reads a photo and answers with lines that start with LAB:. Paste them in the same box.
   Nothing is solved until somebody has checked the numbers and pressed "Solve it".
   read-kit.js, read-chem.js, read-circuit.js, read-momentum.js and ex-catalog.js (made by tools/ex_catalog.js) load only when the window opens; ex-guide.js only for a teacher. Needs solve-kit.js.
   A link can carry the lines too:  <lab>.html?fill=<base64 text>#ex */
(function () {
  'use strict';
  var T = {
    en: { b: 'Read my question', h: 'Read my question', q: 'Type or paste your question (English, Arabic or French)', ph: 'A car starts from rest and accelerates at 3 m/s² for 5 s. How far does it go?', tip: 'Question in a photo? Many phones can copy the text from a picture. Paste it here and check it.', go1: 'Read it', close: 'Close',
      teach: 'For teachers: use an AI app', s1b: 'Copy the instructions. Paste them in an AI app you already use. Then send it your question, or a photo of it. Paste its answer in the box above.', safe: 'Do not send student names or faces.', copy: 'Copy instructions', done: 'Copied ✓', hand: 'Select the text and copy it', see: 'Instructions',
      few: 'I need a question with numbers in it.', rx: 'Which reaction is it? Type it in your question too, like this:', topic: 'No lab can solve this question yet. I found:', kindq: 'I do not know this kind of question. Choose the kind:', wrong: 'Is that wrong? Choose the kind:', pick: 'Choose', ask: 'I am not sure. Please help me:', chk: 'Please check this first:', kindl: 'Kind of exercise', find: 'What do we find?', what: 'What is', no: 'Not needed', full: 'There is no box left for this number. Maybe this is another kind of exercise.', all: 'Choose an answer in each list first.', twice: 'You chose the same quantity two times.', fill: 'Fill the boxes',
      mine: 'I read your question. Compare each number with it, then press Solve it.', words: 'I found these from the words:', made: 'I wrote this reaction from the words:', minus: 'I added a minus sign (slower, or the other direction):', left: 'I did not use:', also: 'Your question asks more than one thing. I chose the first one.', miss: 'I may have missed something. Check the boxes.',
      empty: 'Type or paste your question first.', form: 'I cannot read this. The answer must start with LAB: and have a KIND: line. Ask the AI app to follow the instructions again.', none: 'No lab can solve this question yet.', kind: 'This lab does not have this kind of exercise:', other: 'This question is for another lab:', go: 'Open it there', load: 'The instructions did not load. Check the internet and try again.',
      check: 'An AI app filled in these numbers. Compare each one with the question, then press Solve it.', bad: 'Not used. Type these yourself:', added: 'These numbers are not in the question:', unused: 'These numbers are in the question, but not in a box:', noq: 'The AI app did not copy the question. Compare the boxes with your own copy.', nofind: 'The AI app did not say what to find. Choose it in the list.', ai: 'The AI app says:' },
    ar: { b: 'اقرأ سؤالي', h: 'اقرأ سؤالي', q: 'اكتب سؤالك أو الصقه هنا (بالعربية أو الإنجليزية أو الفرنسية)', ph: 'تنطلق سيارة من السكون بتسارع \u20663 m/s²\u2069 لمدة \u20665 s\u2069. ما المسافة التي تقطعها؟', tip: 'هل سؤالك في صورة؟ هواتف كثيرة تستطيع نسخ النص من الصورة. الصقه هنا وراجعه.', go1: 'اقرأ السؤال', close: 'إغلاق',
      teach: 'للمعلمين: استخدم تطبيق ذكاء اصطناعي', s1b: 'انسخ التعليمات والصقها في تطبيق ذكاء اصطناعي تستخدمه، ثم أرسل إليه السؤال أو صورة له. الصق إجابته في المربع أعلاه.', safe: 'لا ترسل أسماء الطلاب أو صور وجوههم.', copy: 'نسخ التعليمات', done: 'تم النسخ ✓', hand: 'حدّد النص وانسخه', see: 'التعليمات',
      few: 'أحتاج إلى سؤال فيه أعداد.', rx: 'ما التفاعل؟ اكتبه مع سؤالك هكذا:', topic: 'لا يوجد مختبر يحل هذا السؤال حتى الآن. وجدت:', kindq: 'لا أعرف هذا النوع من الأسئلة. اختر النوع:', wrong: 'هل هذا خطأ؟ اختر النوع:', pick: 'اختر', ask: 'لست متأكدًا. ساعدني من فضلك:', chk: 'راجع هذا أولًا من فضلك:', kindl: 'نوع التمرين', find: 'ما المطلوب؟', what: 'ما هذا العدد:', no: 'غير مطلوب', full: 'لا يوجد مربع خالٍ لهذا العدد. قد يكون هذا نوعًا آخر من التمارين.', all: 'اختر إجابة من كل قائمة أولًا.', twice: 'اخترت الكمية نفسها مرتين.', fill: 'املأ الخانات',
      mine: 'قرأت سؤالك. قارن كل عدد بالسؤال، ثم اضغط «حُلّ التمرين».', words: 'فهمت هذه من الكلمات:', made: 'كتبت هذا التفاعل من الكلمات:', minus: 'أضفت إشارة سالبة (تباطؤ أو اتجاه معاكس):', left: 'لم أستخدم:', also: 'في سؤالك أكثر من مطلوب. اخترت الأول.', miss: 'ربما فاتني شيء. راجع الخانات.',
      empty: 'اكتب سؤالك أو الصقه أولًا.', form: 'لا أستطيع قراءة هذا. يجب أن تبدأ الإجابة بـ \u2066LAB:\u2069 وأن يكون فيها سطر \u2066KIND:\u2069. اطلب من التطبيق أن يتبع التعليمات مرة أخرى.', none: 'لا يوجد مختبر يحل هذا السؤال حتى الآن.', kind: 'لا يوجد هذا النوع من التمارين في هذا المختبر:', other: 'هذا السؤال لمختبر آخر:', go: 'افتحه هناك', load: 'لم تُحمَّل التعليمات. تحقّق من الإنترنت وحاول مرة أخرى.',
      check: 'ملأ تطبيق ذكاء اصطناعي هذه الأعداد. قارن كل عدد بالسؤال، ثم اضغط «حُلّ التمرين».', bad: 'لم تُستخدم. اكتبها بنفسك:', added: 'هذه الأعداد غير موجودة في السؤال:', unused: 'هذه الأعداد موجودة في السؤال وليست في أي خانة:', noq: 'لم ينسخ التطبيق نص السؤال. قارن الخانات بالنسخة التي لديك.', nofind: 'لم يذكر التطبيق الكمية المطلوبة. اخترها من القائمة.', ai: 'ملاحظة من التطبيق:' }
  };
  var CSS = '.sx .sx-rd{align-self:flex-start;min-height:44px}.sx-read:focus{outline:none!important}.sx-story,.sx-read{scroll-margin-top:84px}' +
    '.xr{border:1.5px solid var(--line);border-radius:16px;padding:18px;width:min(480px,calc(100vw - 24px));max-height:calc(100dvh - 24px);box-sizing:border-box;overflow:auto;background:var(--surface);color:var(--ink);font:400 15px/1.5 var(--body)}.xr[dir=rtl]{line-height:1.65}.xr::backdrop{background:rgba(10,20,25,.5)}' +
    '.xr>div{display:flex;flex-direction:column;gap:10px}.xr :is(h2,h3,p){margin:0}.xr h2{font-size:20px}.xr h3,.xr label{font:700 15px/1.4 var(--body)}.xr .m{color:var(--muted);font-size:14px}' +
    '.xr textarea{width:100%;box-sizing:border-box;min-height:120px;border:1.5px solid var(--line);border-radius:8px;background:var(--sunk);color:var(--ink);padding:8px;font:400 16px/1.5 var(--body);resize:vertical}.xr textarea[readonly]{font:500 14px/1.45 var(--data);direction:ltr;text-align:left}.xr textarea::placeholder{color:var(--muted);opacity:1}' +
    '.xr .q{display:flex;flex-direction:column;gap:10px}.xr .q:empty{display:none}.xr .q label{display:flex;flex-direction:column;gap:4px}.xr select{width:100%;min-height:44px;border:1.5px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink);padding:6px 8px;font:500 16px/1.3 var(--body)}.xr select.on{border:2px solid var(--accent)}' +
    '.xr summary{cursor:pointer;font-weight:700;font-size:14px;min-height:44px;display:flex;align-items:center;color:var(--accent)}.xr .r{display:flex;flex-wrap:wrap;gap:8px}.xr .r .btn,.xr .r a.btn{min-height:44px;width:auto;text-decoration:none}' +
    '.xr .e{border-inline-start:4px solid var(--bad);padding-inline-start:10px}.xr .e:empty{display:none}.xr :is(textarea,summary,button,a,select):focus-visible{outline:3px solid var(--focus);outline-offset:2px}@media (max-width:859px){.xr textarea[readonly]{font-size:16px}}';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function b64(s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return decodeURIComponent(escape(atob(s))); }
  function css() { if (document.getElementById('xr-css')) return; var s = document.createElement('style'); s.id = 'xr-css'; s.textContent = CSS; document.head.appendChild(s); }
  function kit() { return window.SolveKit && SolveKit.current; }
  function lang() { var k = kit(); return k && k.lang === 'ar' ? 'ar' : 'en'; }
  function load(src, ok, cb) { if (ok()) return cb(ok()); var s = document.createElement('script'); s.src = src; s.onload = function () { cb(ok() || null); }; s.onerror = function () { s.remove(); cb(null); }; document.head.appendChild(s); }
  function catalog(cb) { load('ex-catalog.js', function () { return window.EX_CATALOG; }, cb); }
  function guide(cb) { load('ex-guide.js', function () { return window.EX_GUIDE; }, cb); }
  /* the readers, one after the other. read-kit.js is last: it asks the others first */
  var READERS = [['solve-chem.js', 'ChemKit'], ['read-chem.js', 'ReadChem'], ['read-circuit.js', 'ReadCircuit'], ['read-momentum.js', 'ReadMomentum'], ['read-phys.js', 'ReadPhys'], ['read-french.js', 'ReadFrench'], ['read-kit.js', 'ReadKit']];
  function reader(cb, i) { i = i || 0; if (i < READERS.length) return load(READERS[i][0], function () { return window[READERS[i][1]]; }, function (ok) { if (ok) reader(cb, i + 1); else cb(null); }); catalog(function (c) { cb(c && window.ReadKit); }); }
  function here() { return location.pathname.split('/').pop().replace(/\.html$/, ''); }
  function away(lab) { if (window.SolvePage) { SolvePage.use(lab.id); return false; } return lab.page !== here(); }   // solver.html has every lab: it changes the topic
  function labOf(id) { return EX_CATALOG.labs.find(function (l) { return l.id === id; }); }

  /* the lines of the AI app -> {lab, kind, find, set:[[key, text]], check, reason, story}, or null. Forgives ** , bullets, code fences and ":" for "=" */
  function read(txt) {
    var d = { lab: '', kind: '', find: '', set: [], check: '', reason: '', story: '' }, inQ = false, seen = false;
    String(txt).slice(0, 20000).replace(/[\u200e\u200f\u2066-\u2069\ufeff]/g, '').split(/\r?\n/).some(function (l) {
      l = l.replace(/^\s*(?:```.*|[-*•>]\s+)?/, '').replace(/\*\*|`/g, '').trim(); if (!l) return false;
      var m = /^(LAB|KIND|FIND|QUESTION|CHECK|REASON|SOURCE)\s*[:=]\s*(.*)$/i.exec(l), h = m && m[1].toUpperCase();
      if (h === 'LAB' && seen) return true; if (h) seen = true;                                            // a second question starts: read only the first
      if (h) { inQ = h === 'QUESTION'; if (inQ) d.story = m[2]; else if (h === 'CHECK') d.check = m[2]; else if (h === 'REASON') d.reason = m[2]; else if (h === 'SOURCE') d.own = /reader/i.test(m[2]); else d[h.toLowerCase()] = (/^\w+/.exec(m[2]) || [''])[0]; return false; }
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
    var k = kit(), X = T[lang()], C = window.EX_CATALOG, lab = C && C.labs.find(function (l) { return l.id === d.lab.toLowerCase(); }); if (!k) return X.form;
    if (/^none$/i.test(d.lab) || /^none$/i.test(d.kind)) return X.none + (d.reason ? '<br>' + X.ai + ' <bdi>' + esc(d.reason) + '</bdi>' : '');
    if (lab && away(lab)) return X.other + ' <b>' + esc(lab[lang()]) + '</b><span class="r" style="margin-top:8px"><a class="btn primary" href="' + lab.page + '.html?fill=' + b64(write(d)) + '#ex">' + X.go + '</a></span>';
    k = kit(); var bad = [], Q = numbers(d.story), used = [], added = [];
    var notes = function (L) { var X = T[L], o = [X.check], eq = function (q) { return q[0] + ' = ' + q[1]; }, sep = L === 'ar' ? '، ' : ', ';
      if (bad.length) o.push(X.bad + ' ' + bad.map(eq).join(sep)); if (!d.find) o.push(X.nofind); if (!d.story) o.push(X.noq); if (added.length) o.push(X.added + ' ' + added.map(eq).join(sep)); var left = Q.filter(function (x) { return !has(used, x[0]); }); if (d.story && left.length) o.push(X.unused + ' ' + left.map(function (x) { return x[1]; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(sep)); if (d.check) o.push(X.ai + ' \u2068' + d.check + '\u2069'); return o; };
    var r = k.fill({ kind: d.kind, set: d.set, find: d.find, story: d.story, read: notes }); if (!r) return X.kind + ' <bdi dir="ltr">' + esc(d.kind) + '</bdi>';
    bad = r.bad; r.used.forEach(function (q) { var n = numbers(q[1]); n.forEach(function (x) { used.push(x); }); if (d.story && n.some(function (x) { return !has(Q, x[0]); })) added.push(q); });
    d.set.forEach(function (q) { if (/[-=]>|[→⇌]/.test(q[1])) used = used.concat(numbers(q[1])); });   // the 3 of 3H2 is in the reaction
    k.show(); return '';
  }
  /* what our own reader found goes in the form. r = ReadKit.read(…) */
  function fillOwn(r) {
    var k = kit(), said = function (t) { return r.nums.some(function (n) { return n.text === t; }); }, V = k.peek(r.kind, r.opts), miss = false, bad = [];
    var notes = function (L) { var X = T[L], o = [X.mine], sep = L === 'ar' ? '، ' : ', ', eq = function (q) { var v = V.find(function (x) { return x.id === q[0]; }); return '\u2066' + (v ? v.s : q[0]) + ' = ' + q[1].replace(/^-/, '−') + '\u2069'; }, put = function (t, l) { if (l.length) o.push(t + ' ' + l.join(sep)); };
      var neg = r.set.filter(function (q) { return q[1][0] === '-' && !said(q[1]) && said(q[1].slice(1)); }); put(X.words, r.set.filter(function (q) { return !said(q[1]) && neg.indexOf(q) < 0; }).map(eq)); put(X.minus, neg.map(eq)); if (r.madeEq) o.push(X.made + ' \u2066' + r.madeEq + '\u2069'); put(X.left, r.nums.filter(function (n) { return n.id === '-' && !n.dup; }).map(function (n) { return '\u2066' + n.text + '\u2069'; })); put(X.bad, bad.map(eq)); if (r.also) o.push(X.also); if (miss) o.push(X.miss); return o; };
    var f = k.fill({ kind: r.kind, set: r.opts.concat(r.set), find: r.find, story: r.story, read: notes }); if (!f) return false; bad = f.bad; miss = !k.test(); k.show(); return !miss;
  }
  function write(d) { return ['LAB: ' + d.lab, 'KIND: ' + d.kind].concat(d.set.map(function (q) { return q.join(' = '); }), d.find ? 'FIND: ' + d.find : [], d.check ? 'CHECK: ' + d.check : [], d.own ? 'SOURCE: reader' : [], d.story ? 'QUESTION: ' + d.story : []).join('\n'); }
  function look() { var n = document.querySelector('.sx-read'); if (!n) return; n.tabIndex = -1; n.focus({ preventScroll: true }); var s = document.querySelector('.sx-story'); (s && !s.hidden ? s : n).scrollIntoView({ block: 'start' }); }

  function open(first, force) {
    css(); var L = lang(), X = T[L], D = document.createElement('dialog'), last = document.activeElement; D.className = 'xr'; D.dir = L === 'ar' ? 'rtl' : 'ltr'; D.lang = L; D.setAttribute('aria-labelledby', 'xr-h');
    D.innerHTML = '<div><h2 id="xr-h">' + X.h + '</h2><label for="xr-t">' + X.q + '</label><textarea id="xr-t" rows="5" dir="auto" autocomplete="off" placeholder="' + esc(X.ph) + '"></textarea><p class="m">' + X.tip + '</p><div class="e" role="alert"></div><div class="q"></div>' +
      '<div class="r"><button type="button" class="btn primary" data-fill>' + X.go1 + '</button><button type="button" class="btn" data-close>' + X.close + '</button></div>' +
      '<details><summary>' + X.teach + '</summary><div class="q"><p class="m">' + X.s1b + ' <b>' + X.safe + '</b></p><div class="r"><button type="button" class="btn" data-copy>' + X.copy + '</button></div><textarea readonly rows="5" data-ins aria-label="' + X.see + '"></textarea></div></details></div>';
    document.body.appendChild(D); var q = function (s) { return D.querySelector(s); }, box = q('#xr-t'), err = q('.e'), ins = q('[data-ins]'), bc = q('[data-copy]'), go = q('[data-fill]'), Q = q('.q'), R = null;
    var say = function (h) { err.innerHTML = h; if (h) err.scrollIntoView({ block: 'nearest' }); }, end = function () { last = null; D.close(); look(); }, clean = function () { say(''); Q.innerHTML = ''; R = null; go.textContent = X.go1; };
    guide(function (c) { if (c) ins.value = c; });
    D.addEventListener('close', function () { D.remove(); if (last && last.isConnected) last.focus(); }); D.addEventListener('click', function (e) { if (e.target === D) D.close(); });
    bc.onclick = function () { guide(function (c) { if (!c) return say(X.load); say(''); ins.value = c; var no = function () { ins.focus(); ins.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { } end(ok); }, end = function (ok) { bc.textContent = ok ? X.done : X.hand; setTimeout(function () { bc.textContent = X.copy; }, 2500); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(c).then(function () { end(true); }, no); else no(); }); };

    /* the questions back to the student */
    var opt = function (v, t, on) { return '<option value="' + esc(v) + '"' + (on ? ' selected' : '') + '>' + esc(t) + '</option>'; }, list = function (at, name, body, on) { return '<label><span>' + name + '</span><select ' + at + (on ? ' class="on"' : '') + '>' + body + '</select></label>'; };
    var kinds = function (r) { return list('data-k', X.kindl, (r.kind ? '' : opt('', X.pick, true)) + EX_CATALOG.labs.map(function (l) { return '<optgroup label="' + esc(l[L]) + '">' + l.kinds.map(function (k) { return opt(l.id + '/' + k[0], k[L === 'ar' ? 2 : 1], l.id === r.lab && k[0] === r.kind); }).join('') + '</optgroup>'; }).join(''), !r.kind); };
    var wire = function () { var s = Q.querySelector('[data-k]'); if (s) s.onchange = function () { var v = s.value.split('/'); if (v[1]) take({ lab: v[0], kind: v[1] }, true); }; };
    function review(r) {
      R = r; var V = kit().peek(r.kind, r.opts), given = r.set.map(function (e) { return e[0]; }), nm = function (v) { return L === 'ar' ? v.name + ' \u2066' + v.s + '\u2069' : v.s + ' · ' + v.name; }, full = r.ask.indexOf('check') >= 0, todo = r.nums.filter(function (n) { return full ? !n.dup : !n.id; }); if (full) given = [];
      var fits = function (n, v) { return n.q === 'acc' || n.q === 'grav' ? v.q === 'acc' || v.q === 'grav' : n.q === 'ang' ? v.q === 'ang' || v.q === 'dir' : !n.q || n.q === 'mu' || n.q === 'turn' ? !v.q || !n.q : v.q === n.q || !!n.unit && (SolveKit.units[v.q] || []).some(function (u) { return u[0] === n.unit; }); };
      Q.innerHTML = '<h3>' + (todo.some(function (n) { return !n.id; }) || !r.find ? X.ask : X.chk) + '</h3>' + kinds(r) + list('data-f', X.find, (r.find ? '' : opt('', X.pick, true)) + V.filter(function (v) { return !v.nf && given.indexOf(v.id) < 0; }).map(function (v) { return opt(v.id, nm(v), v.id === r.find); }).join(''), !r.find) +
        todo.map(function (n) { return list('data-n="' + r.nums.indexOf(n) + '"', X.what + ' <bdi dir="ltr">' + esc(n.text) + '</bdi>' + (L === 'ar' ? '؟' : '?') + (n.id || V.some(function (v) { return given.indexOf(v.id) < 0 && fits(n, v); }) ? '' : ' <small>' + X.full + '</small>'), (n.id ? '' : opt('', X.pick, true)) + V.filter(function (v) { return v.id === n.id || given.indexOf(v.id) < 0 && fits(n, v); }).map(function (v) { return opt(v.id, nm(v), v.id === n.id); }).join('') + opt('-', X.no, n.id === '-'), !n.id); }).join('');
      go.textContent = X.fill; wire(); Q.scrollIntoView({ block: 'nearest' }); var f = Q.querySelector('select.on'); if (f) f.focus({ preventScroll: true });
    }
    function answer() {
      var r = R, S = [].slice.call(Q.querySelectorAll('select')), got = []; if (S.some(function (s) { return !s.value; })) { say(X.all); return S.find(function (s) { return !s.value; }).focus(); }
      r.find = Q.querySelector('[data-f]').value; got = [].map.call(Q.querySelectorAll('[data-n]'), function (s) { return [r.nums[s.dataset.n], s.value]; }).filter(function (g) { return g[1] !== '-'; });
      if (got.some(function (g, i) { return g[1] === r.find || got.some(function (h, j) { return j < i && h[1] === g[1]; }); })) return say(X.twice);
      [].forEach.call(Q.querySelectorAll('[data-n]'), function (s) { var n = r.nums[s.dataset.n]; if (n.id === s.value) return; if (n.id && n.id !== '-') r.set = r.set.filter(function (e) { return e[0] !== n.id; }); n.new = s.value; });
      got.forEach(function (g) { if (!g[0].new) return; r.set = r.set.filter(function (e) { return e[0] !== g[1]; }); r.set.push([g[1], g[0].text]); }); r.nums.forEach(function (n) { if (n.new) n.id = n.new; }); r.set = r.set.filter(function (e) { return e[0] !== r.find; }); fillOwn(r); end();
    }
    function take(force, again) {
      reader(function (K) {
        if (!K) return say(X.load); clean(); var r = K.read(box.value, force);
        if (r.none === 'empty') return say(X.few); if (r.none === 'reaction') return say(X.rx + ' <bdi dir="ltr">2H2 + O2 -> 2H2O</bdi>');
        if (r.none) { say(r.none === 'topic' ? X.topic + ' <bdi>' + esc(r.word) + '</bdi><br>' + X.wrong : X.kindq); Q.innerHTML = kinds(r); return wire(); }
        var lab = labOf(r.lab); if (away(lab)) { say(X.other + ' <b>' + esc(lab[L]) + '</b><span class="r" style="margin-top:8px"><a class="btn primary" href="' + lab.page + '.html?fill=' + b64(write({ lab: r.lab, kind: r.kind, set: [], own: true, story: r.story })) + '#ex">' + X.go + '</a></span>'); return; }
        if (!r.ask.length && !again) { if (fillOwn(r)) return end(); r.ask.push('check'); } review(r);
      });
    }
    q('[data-close]').onclick = function () { D.close(); };
    go.onclick = function () { if (R) return answer(); if (!box.value.trim()) { say(X.empty); return box.focus(); }
      if (/^[\s`*]*LAB\s*[:=]/im.test(box.value)) { var d = read(box.value); if (!d) return say(X.form); return catalog(function (c) { if (!c) return say(X.load); var m = put(d); if (m) return say(m); end(); }); }
      take(force); };
    var side = function () { box.dir = box.value.trim() ? 'auto' : D.dir; }; side(); box.oninput = function () { force = null; clean(); side(); }; if (D.showModal) D.showModal(); else D.setAttribute('open', ''); if (first) { box.value = first; side(); go.click(); }
  }

  function addButton() { var f = document.querySelector('.sx'); if (!f || f.querySelector('.sx-rd') || !kit()) return; css(); var b = document.createElement('button'); b.type = 'button'; b.className = 'btn sx-rd'; b.id = 'exRead'; b.textContent = T[lang()].b; b.onclick = function () { open(); }; f.insertBefore(b, f.firstChild); }
  function start() {
    addButton(); var m = /[?&]fill=([\w-]+)/.exec(location.search), t; if (!m) return; try { t = unb64(m[1]); } catch (e) { return; }
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { }
    var n = 0; (function wait() { var f = document.querySelector('.sx'); if (kit() && f && f.getClientRects().length) { var d = read(t), off = document.querySelector('.tour-offer'); if (off) off.style.display = 'none'; if (d && d.own) return open(d.story, { lab: d.lab, kind: d.kind }); catalog(function () { if (d && !put(d)) look(); else open(t); }); } else if (n++ < 40) setTimeout(wait, 250); })();
  }
  window.ExRead = { read: read, put: put, open: open, addButton: addButton, numbers: numbers };
  if (document.readyState === 'complete') setTimeout(start, 300); else window.addEventListener('load', function () { setTimeout(start, 300); });
})();
