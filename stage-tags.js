/* Tags in place of the side panel. lab-guide.js loads this file in every lab with the stage layout.
   The experiment gets the whole width. Every control of the panel becomes a small tag with its live value ("Mass 50 kg"):
   press it and only that control opens in a small card; drag the tag left or right to change the number at once.
   The numbers under "Right now" stand beside the tags. The story and the notes are told by the student (helper.js).
   The panel itself stays in the page (hidden, or shown as the card), so a lab, its buttons and its language keep working. Nothing is copied but words.
   A tag stands ON the part it changes when the lab says where it is:
     sim-kit labs:   SPEC.tags = { paramId: (state, P) => [x, y, z] }          a point of the 3D scene
     other labs:     LAB.tags  = { 'id of the input': 'selector in the scene' | () => [x, y] }      px in the scene
   StageTags.open(element) shows the card that holds a control; .tagOf(element) gives the thing on the screen for a hidden control; .story(), .notes() for the student. */
(function () {
  'use strict';
  if (window.StageTags) return;
  var doc = document, root = doc.documentElement, cur = null, busy = 0, watch = null, openKey = '';
  function el(t, c, h) { var e = doc.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function T(s) { return window.PageLang ? PageLang.t(s) : s; }
  function small() { return innerWidth <= 860 || innerHeight <= 560; }
  function words(e, cut) { if (!e) return ''; var c = e.cloneNode(true); [].forEach.call(c.querySelectorAll(cut || 'output,.val,input,select,svg,.nb-wrap,[hidden]'), function (x) { x.remove(); }); return c.textContent.replace(/[★]/g, '').replace(/\s+/g, ' ').trim().replace(/[:：]$/, ''); }
  function said(e) {   // the words of a button or a label; parts that stand apart on the screen get a space
    var out = '', w = doc.createTreeWalker(e, NodeFilter.SHOW_TEXT), n, was = null; while ((n = w.nextNode())) { var p = n.parentElement; if (p.closest('svg,output,.nb-wrap,[hidden]')) continue; if (was && p !== was && !/^(SUB|SUP)$/.test(p.tagName) && !/^(SUB|SUP)$/.test(was.tagName) && (p !== e && getComputedStyle(p).display !== 'inline' || was !== e && getComputedStyle(was).display !== 'inline')) out += ' '; out += n.nodeValue; was = p; }
    return out.replace(/[★]/g, '').replace(/\s+/g, ' ').trim();
  }
  function brief(w) { return w.replace(/\s*\([^()]{8,}\)\s*$/, ''); }   // the card shows the whole name
  function shown(e, top) { for (var x = e; x && x !== top; x = x.parentElement) { if (x.hidden) return false; var d = getComputedStyle(x); if (d.display === 'none') return false; if (x === e && d.visibility === 'hidden' && x.style.visibility === 'hidden') return false; } return true; }
  function all(e, s) { return [].slice.call(e.querySelectorAll(s)); }
  function wide(s) { return s.matches('.sk-expanded,.lab-wide,.fs-on,.fc-room,.fc-live,:fullscreen'); }
  function adopt() { all(doc, '.screen:not(.solo):not(.st):not([hidden])').forEach(function (s) { var P = s.querySelector(':scope > .panel'), y = s.querySelector(':scope > .play'); if (P && y && !s.querySelector('.sx') && !/(^|\s)ex(\s|$)/.test(s.getAttribute('data-screens') || '') && s.getClientRects().length) s.classList.add('st'); }); }
  function screen() { return all(doc, '.screen.st:not([hidden])').filter(function (s) { return s.getClientRects().length; })[0] || null; }

  /* ---- what is in the panel? ---- */
  function box(c, g) {   // the row of one control: its label, its number and itself
    var b = c.closest('.field,.slider,.fader'); if (b && g.contains(b) && b !== g) return b;
    b = c.parentElement; while (b !== g && !b.querySelector('label,.lb,.flabel') && all(b.parentElement, 'input[type=range],select').length === 1 && b.parentElement !== g) b = b.parentElement; return b === g ? c : b;
  }
  function head(g) { var h = g.querySelector('h2,h3'), s = g.querySelector('summary'); var w = words(h) || words(s) || g.getAttribute('aria-label') || ''; if (w) return w; all(g, 'label,.lb,.flabel,legend,button').some(function (e) { var t = brief(said(e)).replace(/[:：]$/, ''); if (t.length > 2 && t.length < 30 && shown(e, g)) w = t; return w; }); return w; }
  function valueOf(c, b) {
    if (c.tagName === 'SELECT') { var o = c.options[c.selectedIndex]; return o ? short(o.textContent.trim()) : ''; }
    var out = b.querySelector('output,.val,.v,.fv'), num = b.querySelector('input[type=number],input[type=text]');
    if (out && out.textContent.trim()) return !out.firstElementChild && out.textContent.trim().length > 24 ? short(out.textContent.trim()) : html(out);
    if (num) { var u = num.parentElement !== b && num.parentElement.textContent.trim().length < 9 ? num.parentElement.textContent.trim() : ''; return esc(num.value + (u ? ' ' + u : '')); }
    return esc(c.getAttribute('aria-valuetext') || c.value);
  }
  function html(e) { if (!e.firstElementChild) return esc(e.textContent.trim()); var c = e.cloneNode(true); all(c, 'input,select,button,svg,canvas,[hidden]').forEach(function (x) { x.remove(); }); all(c, '*').forEach(function (x) { ['id', 'style', 'aria-live', 'role', 'tabindex', 'for', 'title'].forEach(function (a) { x.removeAttribute(a); }); }); return c.innerHTML.trim(); }
  function short(w) { var k = w.length > 24 ? w.search(/,\s|\s\(|\s=\s|،\s/) : 0; return esc(k > 0 ? w.slice(0, k) : w); }
  function esc(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function scan(S) {
    var P = S.querySelector(':scope > .panel'), out = [], reads = [], notes = [], story = null, parts = null, used = {}, lang = null;
    if (!P) return null;
    function key(k) { used[k] = (used[k] || 0) + 1; return k + '#' + used[k]; }
    [].forEach.call(P.children, function (g) {
      if (g.classList.contains('lg-help') || !shown(g, P)) return;
      if (g.querySelector('.sk-cap,.sk-capt')) { story = g; return; }
      if (g.querySelector('.sk-parts') && !g.querySelector('input,select,details')) { parts = g; return; }
      if (g.matches('.lesson')) { story = g; lang = g.querySelector('.picker [data-lang]'); return; }
      var name = head(g), list = [], took = [];
      var ask = g.matches('.prompt') || /[?؟]$/.test(name), setx = g.matches('details.settings') ? g : g.querySelector(':scope > details.settings');
      if (!ask) all(g, 'input[type=range],select').forEach(function (c) {
        if (!shown(c, g) || setx && setx.contains(c)) return; var b = box(c, g);
        if (took.some(function (q) { return q === b || q.contains(b); })) return; took.push(b);
        var lab = words(b.querySelector('label,.lb,.flabel,legend')) || (c.labels && words(c.labels[0]));
        if (!lab && (c.closest('table,tr') || all(g, 'input[type=range],select').length > 1)) { took.pop(); return; } lab = lab || c.getAttribute('aria-label') || name;
        list.push({ t: c.tagName === 'SELECT' ? 'pick' : 'num', c: c, b: b, g: g, name: brief(lab), key: key(lab + (c.id || '')) });
      });
      var dl = all(g, 'dl').filter(function (d) { return shown(d, g); }); if (g.tagName === 'DL') dl = [g];
      dl.forEach(function (d) { reads.push(d); });
      all(g, 'p,ol.steps li').forEach(function (p) { if (shown(p, g) && !took.concat(dl).some(function (q) { return q.contains(p); }) && !p.querySelector('button,input')) { var w = words(p, '[hidden]'); if (w.length > 14) notes.push(w); } });
      var rest = all(g, 'button,input,select,textarea').filter(function (c) { return shown(c, g) && !took.some(function (q) { return q.contains(c); }); }),
        pic = all(g, 'canvas,svg,table,img').filter(function (c) { var r = c.getBoundingClientRect(); return shown(c, g) && r.width > 60 && r.height > 40 && !c.closest('button'); }).length,
        run = rest.filter(function (c) { return c.tagName === 'BUTTON' && !c.closest('.seg,.presets,.pick,[role=radiogroup]') && c.textContent.trim().length < 26; });
      if (!ask && rest.length && rest.length <= 3 && run.length === rest.length && !pic && run.every(function (c) { return said(c).length > 1; })) run.forEach(function (c) { list.push({ t: 'act', c: c, g: g, name: said(c), key: key('act' + c.id + run.indexOf(c)) }); });
      else if (list.length === 1 && list[0].name === brief(name)) list[0].b = g;   // one quantity with its own extra buttons: one card
      else if (rest.length || pic || !dl.length && !list.length && words(g).length > name.length + 3 && !g.querySelector('p') ) list.push({ t: 'more', c: g, g: g, cut: took, name: !name || list.length && /^(controls|try it|أدوات التحك|جرّب)/i.test(name) ? T('More') : name, info: !rest.length, rest: rest, key: key('more' + name) });
      else if (!list.length && !dl.length && words(g).length > name.length + 3) list.push({ t: 'more', c: g, g: g, cut: [], name: name || T('More'), info: true, rest: [], key: key('more' + name) });
      out = out.concat(list);
    });
    all(S, ':scope > .play > :is([class$="-below"],.gloss,.cap)').forEach(function (e) { all(e, 'p,div,span').filter(function (x) { return !x.querySelector('p,div') && !x.parentElement.closest('p') && x.tagName !== 'SPAN'; }).concat(e.matches('p') || !e.querySelector('p,div') ? [e] : []).forEach(function (x) { var w = x.textContent.replace(/\s+/g, ' ').trim(); if (w.length > 14 && notes.indexOf(w) < 0) notes.push(w); }); });
    var tale = window.GuidedTale && GuidedTale(S); if (tale) story = tale; if (story && window.LAB && LAB.noStory && LAB.noStory()) story = null;   // the lab says: the story does not belong to what is on the screen now
    var nums = out.filter(function (i) { return i.t === 'num'; });
    if (out.length > 8 && nums.length > 5) {   // too many tags: one tag for a group that has many numbers
      var seen = []; out = out.filter(function (i) { if (i.t === 'act') return true; var n = out.filter(function (j) { return j.g === i.g && j.t !== 'act'; }).length; if (n < 4) return true; if (seen.indexOf(i.g) >= 0) return false; seen.push(i.g); i.fold = true; return true; })
        .map(function (i) { return i.fold ? { t: 'more', c: i.g, g: i.g, cut: [], name: head(i.g) || T('More'), rest: [], key: 'fold' + head(i.g) } : i; });
    }
    if (lang) out.push({ t: 'act', c: lang, g: lang.closest('.group'), name: said(lang), key: 'act-lang' });   // the button for the other language stands in the story's box: keep it in sight
    return { S: S, P: P, items: out, reads: reads, notes: notes, story: story, parts: parts };
  }

  /* ---- the tags ---- */
  var ICO = '<svg class="st-v" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function build(S) {
    var play = S.querySelector(':scope > .play'); if (!play) return;
    var d = play.querySelector(':scope > .st-dock'); if (!d) { d = el('div', 'st-dock', '<div class="st-row"></div><button type="button" class="st-tag st-plus" hidden><b dir="ltr"></b></button><div class="st-read" aria-live="off"></div>'); var tr = play.querySelector(':scope > .transport'); play.insertBefore(d, tr || null); }
    var x = S.querySelector(':scope > .st-x'); if (!x) { x = el('button', 'st-x', '✕'); x.type = 'button'; x.hidden = true; x.onclick = function () { close(true); }; S.appendChild(x); }
    cur = { S: S, play: play, dock: d, row: d.firstChild, plus: d.children[1], read: d.lastChild, x: x, sig: '', m: null };
    if (watch) watch.disconnect(); watch = new MutationObserver(function (list) {
      var big = list.some(function (m) { var t = m.target.nodeType === 1 ? m.target : m.target.parentElement; return t && !t.closest('dl'); });
      if (openKey) mark(); later(big);
    });
    var P = S.querySelector(':scope > .panel'); if (P) watch.observe(P, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'aria-pressed', 'disabled', 'open', 'lang', 'value', 'aria-valuetext'] });
    cur.plus.onclick = function () { cur.all = !cur.all; fit(true); }; cur.P = P; refresh(true);
  }
  function later(big) { if (big) busy = 2; else if (!busy) busy = 1; }
  function tagText(i) {
    if (i.t === 'more') { var on = i.rest.filter(function (b) { return b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-checked') === 'true'; }), w = on.length === 1 ? words(on[0]) : ''; return w.length < 22 && w !== i.name ? esc(w) : ''; }
    return i.t === 'act' ? '' : valueOf(i.c, i.b);
  }
  function refresh(big) {
    if (!cur) return; var S = cur.S;
    if (big || !cur.m) {
      S.classList.add('st-scan'); var m = scan(S); S.classList.remove('st-scan'); if (!m) return; cur.m = m; var ar = window.PageLang ? PageLang.ar() : root.lang === 'ar'; cur.dock.dir = ar ? 'rtl' : 'ltr'; cur.dock.lang = ar ? 'ar' : 'en';
      var sig = JSON.stringify([ar, m.items.map(function (i) { return [i.t, i.key, i.t === 'act' ? '' : i.name]; }), !!m.story, S.id]);
      if (sig !== cur.sig) { cur.sig = sig; draw(m); }
      else m.items.forEach(function (i, n) { i.el = cur.tags[n]; i.el.__i = i; });
    }
    var M = cur.m; M.items.forEach(function (i) { var v = tagText(i), b = i.el.querySelector('bdi'); if (b && b.__v !== v) { b.__v = v; b.innerHTML = v; b.hidden = !v; }
      if (i.t === 'act') { if (i.el.firstChild.textContent !== i.name) i.el.firstChild.textContent = i.name; i.el.disabled = i.c.disabled; var p = i.c.getAttribute('aria-pressed'); if (p != null) i.el.setAttribute('aria-pressed', p); } });
    if (cur.st) { var t = storyOf(M.story), s = t && t.n ? t.at + ' / ' + t.n : ''; if (cur.st.lastChild.textContent !== s) cur.st.lastChild.textContent = s; }
    reads(M); fit(big);
  }
  function fit(now) {   // too many tags for one line: the last ones wait behind "+2"
    var W = cur.play.clientWidth, k = cur.row.children, sig = [W, k.length, cur.all].join(); if (!now && sig === cur.fs) return; cur.fs = sig; var i, n = 0, lim = small() ? Infinity : W - 4, w = 0, need = [];
    cur.dock.classList.toggle('st-all', !!cur.all || small()); for (i = 0; i < k.length; i++) k[i].classList.remove('st-over'); cur.plus.hidden = true; if (lim === Infinity || !W) return;
    for (i = 0; i < k.length; i++) { need.push(k[i].offsetWidth + 8); w += need[i]; } if (w <= lim) return; w = 72; for (i = 0; i < k.length; i++) { w += need[i]; if (w > lim) { n = k.length - i; break; } }
    if (!cur.all) for (; i < k.length; i++) k[i].classList.add('st-over'); cur.plus.hidden = false; cur.plus.firstChild.textContent = cur.all ? '−' : '+' + n; cur.plus.setAttribute('aria-expanded', String(!!cur.all)); cur.plus.setAttribute('aria-label', cur.all ? T('Fewer') : T('More'));
  }
  function reads(M) {   // also while a card is open: that is when the numbers change
    var had = cur.S.classList.contains('st-open'); if (had) cur.S.classList.add('st-scan'); collect(M); if (had) cur.S.classList.remove('st-scan');
  }
  function side(e) { e.dir = /[\u0600-\u06ff]/.test(e.textContent) ? 'auto' : 'ltr'; }   // in Arabic: −0.50 m, 1.0 × 10⁻⁷ M and [H₃O⁺] still read from the left
  function collect(M) {
    var out = []; M.reads.forEach(function (d) { all(d, 'dt').forEach(function (a) { var b = a.nextElementSibling; if (b && b.tagName === 'DD' && a.getClientRects().length) out.push([html(a), html(b)]); }); });
    var sig = JSON.stringify(out); if (sig === cur.rs) return; var same = cur.read.children.length === out.length; cur.rs = sig;
    if (!same) { cur.read.replaceChildren(); out.forEach(function () { cur.read.appendChild(el('span', 'st-r', '<i></i><b></b>')); }); }
    out.forEach(function (o, k) { var c = cur.read.children[k]; if (c.__a !== o[0]) { c.__a = o[0]; c.firstChild.innerHTML = o[0]; side(c.firstChild); } if (c.__b !== o[1]) { c.__b = o[1]; c.lastChild.innerHTML = o[1]; side(c.lastChild); } });
    cur.read.hidden = !out.length;
  }
  function draw(m) {
    var had = doc.activeElement && doc.activeElement.__i && doc.activeElement.__i.key; cur.row.replaceChildren(); all(cur.S, '.st-on-scene').forEach(function (e) { e.remove(); }); cur.tags = []; cur.st = null;
    if (m.story) { var s = cur.st = el('button', 'st-tag st-story', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11h-8l-5 4v-4H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><span></span><b></b>'); s.type = 'button'; s.children[1].textContent = T('Story'); s.onclick = function () { if (window.StageTags.onStory) StageTags.onStory(); }; cur.row.appendChild(s); }
    m.items.forEach(function (i) {
      var b = el('button', 'st-tag st-' + i.t, '<span></span>' + (i.t === 'act' ? '' : '<bdi></bdi>' + ICO)); b.type = 'button'; b.firstChild.textContent = i.name; b.__i = i; i.el = b;
      if (i.t !== 'act') b.setAttribute('aria-expanded', 'false'); b.onclick = function () { var q = b.__i; if (b.__drag) { b.__drag = false; return; } if (q.t === 'act') { q.c.click(); later(true); } else if (openKey === q.key) close(); else show(q); };
      if (i.t === 'num') slide(b);
      cur.tags.push(b); cur.row.appendChild(b);
    });
    if (had) cur.tags.forEach(function (b) { if (b.__i.key === had) b.focus({ preventScroll: true }); });
    if (openKey && !m.items.some(function (i) { return i.key === openKey; }) && openKey !== '=') close(); pin(true);
  }
  function set(c, v) { v = Math.max(+c.min, Math.min(+c.max, v)); var st = +c.step || 1, n = +(Math.round((v - +c.min) / st) * st + +c.min).toFixed(6); if (n === +c.value) return; c.value = n; c.dispatchEvent(new Event('input', { bubbles: true })); later(true); }
  function slide(b) {   // drag the tag: left = less, right = more
    var a = null; b.title = T('Press to open. Drag left or right to change it.');
    b.addEventListener('pointerdown', function (e) { if (e.button || b.__i.c.disabled) return; e.stopPropagation(); a = { x: e.clientX, v: +b.__i.c.value }; b.__drag = false; });
    b.addEventListener('pointermove', function (e) { if (!a) return; var c = b.__i.c, dx = e.clientX - a.x; if (!b.__drag && Math.abs(dx) < 6) return; if (!b.__drag) { b.__drag = true; b.classList.add('drag'); b.setPointerCapture(e.pointerId); } set(c, a.v + dx / 260 * (+c.max - +c.min)); });
    function end() { if (!a) return; a = null; b.classList.remove('drag'); if (b.__drag) b.__i.c.dispatchEvent(new Event('change', { bubbles: true })); setTimeout(function () { b.__drag = false; }, 0); } b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end); b.addEventListener('lostpointercapture', end);
    b.addEventListener('keydown', function (e) { var c = b.__i.c, k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!k) return; e.preventDefault(); e.stopPropagation(); var st = +c.step || 1; set(c, +c.value + k * Math.max(st, Math.round((c.max - c.min) / 40 / st) * st)); c.dispatchEvent(new Event('change', { bubbles: true })); });
  }

  /* ---- the card: the panel itself, showing one control ---- */
  function target() { if (!cur || !cur.m) return null; if (openKey === '=') return { b: cur.free, g: cur.free, name: '' }; for (var k = 0; k < cur.m.items.length; k++) if (cur.m.items[k].key === openKey) return cur.m.items[k]; return null; }
  function mark() {   // hide everything in the panel that is not on the way to the open control
    var P = cur.P, i = target(); if (!P || !i) return; var t = i.t === 'more' ? i.g : i.b || i.c, on = [], x; if (!t || !P.contains(t)) return;
    for (x = t; x && x !== P; x = x.parentElement) { on.push(x); if (x.tagName === 'DETAILS' && !x.open) x.open = true; } if (i.t === 'more') all(t, 'details').forEach(function (d) { if (t.children.length < 4 && !d.open && t.querySelectorAll('details').length === 1) d.open = true; });
    all(P, '.st-on,.st-way,.st-off').forEach(function (e) { if (on.indexOf(e) < 0 && !(i.cut || []).some(function (c) { return c === e; })) e.classList.remove('st-on', 'st-way', 'st-off'); });
    on.forEach(function (e, n) { if (!e.classList.contains('st-on')) e.classList.add('st-on'); e.classList.toggle('st-way', n > 0); e.classList.remove('st-off'); }); (i.cut || []).forEach(function (c) { if (!c.classList.contains('st-off')) c.classList.add('st-off'); });
    if (i.t === 'more') { var D = t.tagName === 'DETAILS' ? [t] : all(t, 'details'), h = D.length === 1 && D[0].open && D[0].querySelector('summary'); if (h && D[0].closest('.st-on') && (D[0] === t || t.children.length < 3)) h.classList.add('st-off'); }   // the card has the same name as this line
  }
  function show(i) {
    openKey = i.key; cur.S.classList.add('st-open'); cur.S.classList.toggle('st-info', !!i.info); mark(); cur.tags.forEach(function (b) { if (b.__i.t !== 'act') b.setAttribute('aria-expanded', String(b.__i.key === openKey)); }); cur.x.hidden = false; cur.x.setAttribute('aria-label', T('Close'));
    if (small()) { var sc = cur.S.querySelector('.scene'); if (sc) sc.scrollIntoView({ block: 'start', behavior: 'auto' }); }
    place(); window.dispatchEvent(new Event('resize')); place(); cur.P.scrollTop = 0;
    if (i.t === 'pick' && i.c.showPicker) try { i.c.focus({ preventScroll: true }); i.c.showPicker(); } catch (e) { }
    else { var f = i.t === 'num' ? i.c : null; if (f) f.focus({ preventScroll: true }); }
  }
  function close(back) {
    if (!cur || !openKey) { openKey = ''; return; } var i = target(); openKey = ''; cur.S.classList.remove('st-open', 'st-info'); cur.x.hidden = true; all(cur.S, '.st-on,.st-way,.st-off').forEach(function (e) { e.classList.remove('st-on', 'st-way', 'st-off'); });
    if (cur.P) cur.P.removeAttribute('style'); (cur.tags || []).forEach(function (b) { if (b.__i.t !== 'act') b.setAttribute('aria-expanded', 'false'); }); if (back && i && i.el) i.el.focus({ preventScroll: true });
  }
  function place() {
    if (!cur || !openKey) return; var P = cur.P, i = target(); if (!i) return; var x = cur.x, W = innerWidth, nav = doc.querySelector('.lg-nav'), low = nav ? nav.getBoundingClientRect().top : innerHeight, r, w, h, l, t, sc = cur.S.querySelector('.scene') || cur.play, q = sc.getBoundingClientRect();
    P.style.maxHeight = Math.round(small() ? innerHeight * 0.46 : Math.max(220, q.height - 20)) + 'px'; w = P.offsetWidth; h = P.offsetHeight;
    if (small()) { l = (W - w) / 2; t = low - h - 8; }
    else {
      r = (i.el || cur.dock).getBoundingClientRect(); l = Math.max(q.left + 14, Math.min(q.right - w - 14, r.left + r.width / 2 - w / 2)); t = r.top - h - 8;
      if (i.el && i.el.classList.contains('st-on-scene')) {   // on the side away from the part: the part stays in view
        var C = i.el.classList, mx = Math.max(q.left + 8, Math.min(q.right - w - 8, r.left + r.width / 2 - w / 2)), my = Math.max(q.top + 8, Math.min(q.bottom - h - 8, r.top + r.height / 2 - h / 2)),
          way = { l: [r.left - w - 10, my], r: [r.right + 10, my], u: [mx, r.top - h - 10], d: [mx, r.bottom + 10] }, ok = function (k) { var a = way[k]; return a[0] >= q.left + 4 && a[0] + w <= q.right - 4 && a[1] >= q.top + 4 && a[1] + h <= q.bottom - 4; },
          best = (C.contains('st-e') ? 'ldur' : C.contains('st-w') ? 'rdul' : C.contains('st-s') ? 'dlru' : 'ulrd').split('').filter(ok)[0]; if (best) { l = way[best][0]; t = way[best][1]; } else { l = mx; t = my; }
      }
      t = Math.max(q.top + 8, t);
    }
    if (getComputedStyle(P).position !== 'fixed') { var o = cur.S.getBoundingClientRect(); l -= o.left + cur.S.clientLeft - cur.S.scrollLeft; t -= o.top + cur.S.clientTop - cur.S.scrollTop; }
    P.style.left = Math.round(l) + 'px'; P.style.top = Math.round(t) + 'px'; var rtl = P.dir === 'rtl' || getComputedStyle(P).direction === 'rtl'; x.style.left = Math.round(small() ? rtl ? 4 : W - 40 : rtl ? l - 12 : l + w - 28) + 'px'; x.style.top = Math.round(t - 16) + 'px';
  }

  /* ---- a tag on the part it changes ---- */
  function pin(fresh) {
    if (!cur || !cur.m) return; var S = cur.S, sc = S.querySelector('.scene'), at = S.__tags || null, L = window.LAB && LAB.tags; if (!sc || !at && !L) return; var q = sc.getBoundingClientRect(), got = [];
    if (!q.width || wide(S)) return; var ok = !small();
    cur.m.items.forEach(function (i) {
      var p = null, id = i.c.id || ''; if (ok && at) p = at(id.replace(/^sk-[^-]+-/, ''), i.name); if (ok && !p && L && L[id]) { var f = L[id]; if (typeof f === 'function') p = f(); else { var e = sc.querySelector(f), b = e && e.getClientRects().length && e.getBoundingClientRect(); if (b) p = [b.left + b.width / 2 - q.left, b.top - q.top]; } }
      if (!p) { if (i.el.parentNode !== cur.row) { i.el.classList.remove('st-on-scene'); i.el.style.transform = ''; cur.row.appendChild(i.el); cur.order = 1; } return; }
      if (i.el.parentNode !== sc) { sc.appendChild(i.el); i.el.classList.add('st-on-scene'); } got.push([i.el, p[0], p[1], p[2] || '']);
    });
    var put = all(sc, ':scope > :is(button,.sk-top,.sk-views,[class*="-bar"],.hp)').concat(all(cur.play, ':scope > [class$="-bar"],:scope .sk-quality-card').concat(all(doc, '.hp-b,.hp-card'))).filter(function (e) { return !e.classList.contains('st-tag') && e.getClientRects().length; }).map(function (e) { var b = e.getBoundingClientRect(); return [b.left - q.left, b.top - q.top, b.width, b.height]; });
    got.forEach(function (g) {
      var w = g[0].offsetWidth, h = g[0].offsetHeight, s = g[3], x = s === '<' ? g[1] - w - 12 : s === '>' ? g[1] + 12 : g[1] - w / 2, y = s === '_' ? g[2] + 10 : s ? g[2] - h / 2 : g[2] - h - 10, n, up = s === '_' ? 1 : -1;
      x = Math.max(6, Math.min(q.width - w - 6, x)); y = Math.max(6, Math.min(q.height - h - 6, y));
      for (n = 0; n < 8; n++) { var hit = put.filter(function (o) { return x < o[0] + o[2] + 6 && x + w + 6 > o[0] && y < o[1] + o[3] + 6 && y + h + 6 > o[1]; })[0]; if (!hit) break; y = up < 0 ? hit[1] - h - 8 : hit[1] + hit[3] + 8; if (y < 6 || y > q.height - h - 6) { up = -up; y = up < 0 ? hit[1] - h - 8 : hit[1] + hit[3] + 8; } }
      put.push([x, y, w, h]); g[0].classList.toggle('st-s', y > g[2] - 2); g[0].classList.toggle('st-w', y < g[2] && y + h > g[2] && x > g[1]); g[0].classList.toggle('st-e', y < g[2] && y + h > g[2] && x + w < g[1]); g[0].style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; });
    if (openKey && fresh) place();
  }

  /* ---- for the student: the story and the notes ---- */
  function storyOf(g) {
    if (typeof g === 'function') return g(); if (!g || !g.isConnected) return null; var c = g.querySelector('.sk-cap'), P = g.closest('.panel'), ar = P.lang === 'ar' || P.dir === 'rtl' || g.lang === 'ar';
    if (c) { var b = all(g, '.sk-nav button'), d = all(g, '.sk-dots button'), at = d.findIndex(function (x) { return x.getAttribute('aria-current') === 'true'; }); return { ar: ar, title: c.textContent, text: (g.querySelector('.sk-capt') || c).textContent, n: d.length, at: at + 1, back: b[0], next: b[1], free: b[2] }; }
    var s = g.querySelector('select'), n = g.querySelector('.picker button:not([data-lang])'), p = all(g, 'p').map(function (x) { return x.textContent.trim(); }).join(' ');
    return { ar: ar, title: s ? s.options[s.selectedIndex].textContent : head(g), text: p, n: s ? s.options.length : 0, at: s ? s.selectedIndex + 1 : 0, next: n, back: null, pick: s };
  }
  function tagOf(e) {   // the thing on the screen that stands for something in the hidden panel
    if (!e || !cur || !cur.P || !cur.P.contains(e) && e !== cur.P || openKey && e.closest('.st-on') && e.getClientRects().length) return e; if (e === cur.P) return cur.dock; if (!cur.m) refresh(true);
    if (cur.m.story && cur.m.story.contains && cur.m.story.contains(e)) return cur.st; var f = null, k; for (k = 0; k < cur.m.items.length; k++) { var i = cur.m.items[k]; if (i.c === e || i.b && i.b.contains(e) || i.t === 'more' && i.g.contains(e)) return i.el.classList.contains('st-over') ? cur.plus : i.el; if (!f && i.g.contains(e)) f = i.el; if (!f && (e.contains(i.c))) f = i.el; }
    if (f) return f; return cur.m.reads.some(function (d) { return d === e || d.contains(e) || e.contains(d); }) ? cur.read : cur.dock;
  }
  function openFor(e) {
    if (!cur || !cur.P || !cur.P.contains(e)) return false; var k, i; for (k = 0; k < cur.m.items.length; k++) { i = cur.m.items[k]; if (i.t !== 'act' && (i.c === e || i.b && i.b.contains(e) || i.t === 'more' && i.g.contains(e))) { if (openKey !== i.key) show(i); return true; } }
    var g = e; while (g.parentElement !== cur.P) g = g.parentElement; cur.free = g; show({ key: '=', b: g, g: g, t: 'more', info: true }); return true;
  }

  /* ---- keep up with the lab ---- */
  function tick() {
    adopt();
    var S = screen(); if (!S) { if (cur) close(); cur = null; return; }
    if (!cur || cur.S !== S || !cur.dock.isConnected || cur.P !== S.querySelector(':scope > .panel') || !cur.x.isConnected) { if (cur) close(); build(S); return; }
    if (busy) { var b = busy === 2; busy = 0; refresh(b); } if (openKey) place();
  }
  setInterval(function () { if (!doc.hidden) tick(); }, 110);
  function frame() { if (cur && !doc.hidden && (cur.S.__tags || window.LAB && LAB.tags)) pin(); requestAnimationFrame(frame); } requestAnimationFrame(frame);
  ['input', 'change', 'click', 'keyup'].forEach(function (n) { doc.addEventListener(n, function () { later(true); }, true); });
  addEventListener('resize', function () { if (openKey) requestAnimationFrame(place); });
  doc.addEventListener('pointerdown', function (e) { if (!openKey || !cur || cur.S.classList.contains('st-info')) return; if (e.target.closest('.scene') && !e.target.closest('.st-tag')) close(); }, true);   // touch the experiment: a small card goes away
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && openKey && !e.defaultPrevented) { e.preventDefault(); close(true); } });
  addEventListener('hashchange', function () { close(); });
  window.StageTags = { open: openFor, close: close, tagOf: tagOf, tick: tick, refresh: function () { refresh(true); }, story: function () { if (!cur || !cur.m) return null; var s = cur.m.story; if (s && s.nodeType && !s.isConnected) refresh(true);   /* the lab has just drawn its panel again */ return storyOf(cur.m.story); }, notes: function () { return cur && cur.m ? cur.m.notes.slice() : []; }, parts: function () { return cur && cur.m && cur.m.parts || null; } };
  tick();
})();
