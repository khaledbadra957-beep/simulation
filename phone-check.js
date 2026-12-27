/* phone-check.js: the rules of the phone test, in one place. Used by phone-check.html (runs on a real phone) and by tools/phone_test.py and tools/phone_test.js.
   PhoneCheck.watch(win)  writes down errors of a page      PhoneCheck.look(win)  measures the screen that is open
   PhoneCheck.drawn(win)  waits for the drawings, finds empty ones and words that lie on each other
   PhoneCheck.press(win)  presses every button, moves every slider and opens every list, and writes down errors */
(function () {
  'use strict';
  var CTRL = 'button,a[href],input,select,textarea,summary,[role=button],[role=tab],[role=slider]';
  function name(e) { return (e.getAttribute('aria-label') || (e.labels && e.labels[0] && e.labels[0].textContent) || e.textContent || e.title || e.id || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 32); }
  function seen(w, e) {
    if (!e.getClientRects().length) return false;
    for (var q = e; q && q.nodeType === 1; q = q.parentElement) { var s = w.getComputedStyle(q); if (s.visibility === 'hidden' && q === e || +s.opacity < .05 || s.display === 'none') return false; if (q.tagName === 'DETAILS' && !q.open && !(e.closest('summary') && e.closest('summary').parentElement === q)) return false; }
    var r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2;
  }
  function fixed(w, e) { for (; e && e.nodeType === 1; e = e.parentElement) if (w.getComputedStyle(e).position === 'fixed') return true; return false; }
  function scroller(w, e, x) { for (e = e.parentElement; e && e !== w.document.body && e !== w.document.documentElement; e = e.parentElement) if (/auto|scroll|hidden|clip/.test(w.getComputedStyle(e)[x ? 'overflowX' : 'overflowY'])) return e; return null; }
  function watch(w) {
    if (w.__pc) return w.__pc; var L = w.__pc = [];
    function add(t) { t = String(t).slice(0, 160); if (L.indexOf(t) < 0) L.push(t); }
    w.addEventListener('error', function (e) { var t = e.target; if (t && t !== w && t.tagName) add('file did not load: ' + String(t.src || t.href || t.tagName).split('/').pop()); else add('error: ' + e.message + (e.lineno ? ' (' + String(e.filename).split('/').pop() + ':' + e.lineno + ')' : '')); }, true);
    /* a window that waits for an answer would stop the test, so answer it */
    try { w.confirm = function () { return true; }; w.alert = w.print = function () {}; w.prompt = function (q, v) { return v || null; }; } catch (e) { }
    /* count what each drawing draws. (Reading a 3D picture back would wipe it in Safari.) */
    try { var H = w.HTMLCanvasElement.prototype, get = H.getContext; H.getContext = function (k) { var x = get.apply(this, arguments); if (x) this.__kind = /webgl/.test(k) ? '3d' : k; return x; };
      ['WebGLRenderingContext', 'WebGL2RenderingContext'].forEach(function (n) { var G = w[n] && w[n].prototype; if (G) ['drawArrays', 'drawElements'].forEach(function (m) { var o = G[m]; G[m] = function () { this.canvas.__drew = true; return o.apply(this, arguments); }; }); }); } catch (e) { }
    /* remember the words of each 2D drawing and where they stand, so that words() can see two of them on top of each other */
    try { var P = w.CanvasRenderingContext2D.prototype, ft = P.fillText, cr = P.clearRect, fr = P.fillRect, wd = Object.getOwnPropertyDescriptor(H, 'width');
      Object.defineProperty(H, 'width', { configurable: true, enumerable: true, get: wd.get, set: function (v) { this.__txt = []; wd.set.call(this, v); } });
      var wipe = function (x, a) { var c = x.canvas, m = x.getTransform(); if (Math.abs(a[2] * m.a) > c.width * .9 && Math.abs(a[3] * m.d) > c.height * .9) c.__txt = []; };
      P.clearRect = function () { wipe(this, arguments); return cr.apply(this, arguments); };
      P.fillRect = function () { if (typeof this.fillStyle !== 'string' || !/^rgba/.test(this.fillStyle)) wipe(this, arguments); return fr.apply(this, arguments); };
      P.fillText = function (t, X, Y, max) {
        var c = this.canvas; if (c.isConnected && String(t).trim() && this.globalAlpha > .2) { var T = c.__txt = c.__txt || [], b = this.measureText(t), m = this.getTransform(), k = max && b.width > max ? max / b.width : 1, q = function (x, y) { return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; };
          var p = q(X - b.actualBoundingBoxLeft * k, Y - b.actualBoundingBoxAscent), r = q(X + b.actualBoundingBoxRight * k, Y + b.actualBoundingBoxDescent); if (T.length < 400) T.push({ t: String(t).trim(), l: Math.min(p[0], r[0]) / c.width, r: Math.max(p[0], r[0]) / c.width, u: Math.min(p[1], r[1]) / c.height, d: Math.max(p[1], r[1]) / c.height }); }
        return ft.apply(this, arguments);
      }; } catch (e) { }
    w.addEventListener('unhandledrejection', function (e) { add('error: ' + (e.reason && e.reason.message || e.reason)); });
    w.addEventListener('webglcontextlost', function () { add('3D stopped (the phone took back the 3D memory)'); }, true);
    return L;
  }
  function screens(w) { return ((w.LAB && w.LAB.screens) || []).map(function (s) { return s.id; }); }
  async function open(w, id) {   // like a student: a tap in the start menu or in the bar at the bottom
    var d = w.document, n = screens(w).indexOf(id), h = d.querySelector('.lg-home'), B = h && !h.hidden && h.getClientRects().length ? h.querySelectorAll('.card') : d.querySelectorAll('.lg-nav .ph:not(.home)');
    if (B[n] && B.length === screens(w).length) B[n].click(); else w.location.hash = id; w.scrollTo(0, 0); await wait(600);
  }
  function wide(w) { var W = w.document.documentElement.clientWidth, best = null, m = W + 1; [].forEach.call(w.document.body.querySelectorAll('*'), function (e) { var r = e.getBoundingClientRect(); if (r.width && r.right + w.scrollX > m && !scroller(w, e, 1) && !fixed(w, e)) { m = r.right + w.scrollX; best = e; } });
    return best ? ' because of ' + best.tagName.toLowerCase() + (best.id ? '#' + best.id : '') + (typeof best.className === 'string' && best.className ? '.' + best.className.trim().split(/\s+/).join('.') : '') + ' “' + name(best) + '”' : ''; }
  function look(w) {
    var d = w.document, out = [], W = d.documentElement.clientWidth, H = w.innerHeight, keep = [w.scrollX, w.scrollY];
    function add(rule, say) { var t = { rule: rule, say: say }; if (!out.some(function (o) { return o.rule === rule && o.say === say; })) out.push(t); }
    var over = d.documentElement.scrollWidth - W; if (over > 1) add('sideways', 'the page is ' + over + 'px too wide' + wide(w));
    var top = d.querySelector('dialog[open]') || [].filter.call(d.querySelectorAll('.lh-panel,.lg-panel,#help'), function (e) { return seen(w, e) && fixed(w, e) && e.getBoundingClientRect().left < W && e.getBoundingClientRect().right > 0; })[0] || (function () { var h = d.querySelector('.lg-home'); return h && !h.hidden && seen(w, h) ? h : null; })();
    var A = [].filter.call((top || d).querySelectorAll(CTRL), function (e) { return !e.disabled && !/^(Skip to|انتقل إلى)/.test(e.textContent) && !(e.matches('path,polyline,line')) && e.type !== 'hidden' && e.type !== 'file' && seen(w, e); });
    A.forEach(function (e) {
      var f = parseFloat(w.getComputedStyle(e).fontSize);
      if (f < 15.99 && W < 900 && (e.matches('select,textarea') || e.matches('input') && !/range|checkbox|radio|button|submit|color/.test(e.type))) add('zoom', '“' + name(e) + '” has ' + f.toFixed(0) + 'px text: an iPhone zooms in when you tap it');
      /* can a finger reach it? bring it to the middle and see what is really under the finger */
      var small = e.closest('label') || e, fx = fixed(w, e);
      try { e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); } catch (x) { e.scrollIntoView(); }
      var r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      if (x < 0 || x > W || y < 0 || y > H) { add('off screen', '“' + name(e) + '” cannot be reached'); return; }
      function under() {   // nine places on the control: one free place is enough
        var r = e.getBoundingClientRect(), first = null; for (var k = 0; k < 9; k++) { var q = [4, 0, 1, 2, 3, 5, 6, 7, 8][k], h = d.elementFromPoint(r.left + r.width * (q % 3 * .35 + .15), r.top + r.height * (Math.floor(q / 3) * .35 + .15));
          if (!h || e === h || e.contains(h) || h.contains(e) && !fixed(w, h) || small.contains(h) || h.closest('label') && h.closest('label').control === e) return null; first = first || h; } return first; }
      var h = under(); if (h && !fx && fixed(w, h)) { w.scrollBy(0, 110); if (under()) { w.scrollBy(0, -220); h = under(); } else h = null; }   // a student can scroll it out from under the icon
      if (h) {
        /* maybe only the middle is covered */ add('covered', '“' + name(e) + '” is under ' + (h.id ? '#' + h.id : h.tagName.toLowerCase() + (typeof h.className === 'string' && h.className ? '.' + h.className.trim().split(/\s+/)[0] : '')));
      }
      if (r.right > W + 2 || r.left < -2) if (!scroller(w, e, 1)) add('cut off', '“' + name(e) + '” sticks out ' + Math.round(Math.max(r.right - W, -r.left)) + 'px');
      if (!fx && e.scrollWidth > e.clientWidth + 3 && e.matches('button') && w.getComputedStyle(e).overflowX !== 'visible') add('cut off', 'the words of “' + name(e) + '” do not fit');
    });
    [].forEach.call((top || d).querySelectorAll('*'), function (e) {
      if (!e.firstChild || e.firstChild.nodeType !== 3 || !e.textContent.trim() || e.scrollWidth < e.clientWidth + 4 || e.clientWidth < 20 || !seen(w, e)) return;
      for (var q = e; q && q !== d.body; q = q.parentElement) { var o = w.getComputedStyle(q).overflowX; if (o === 'auto' || o === 'scroll') return; if ((o === 'hidden' || o === 'clip') && e.getBoundingClientRect().left + e.scrollWidth > q.getBoundingClientRect().right + 2) { add('cut off', 'the words “' + name(e) + '” do not fit'); return; } }
    });
    if (!top) [].forEach.call(d.querySelectorAll('canvas,svg,img'), function (e) {
      if (!seen(w, e) || e.closest('button,a,.lg-nav,.topbar,dialog')) return; var r = e.getBoundingClientRect(); if (r.width < 120) return;
      if (e.tagName === 'IMG' && e.complete && !e.naturalWidth) add('picture', 'a picture did not load: ' + e.src.split('/').pop());
      if (r.height > H * .82 && r.width > W * .6 && w.getComputedStyle(e).touchAction === 'none' && !fixed(w, e)) add('trap', 'the drawing fills the screen and does not let the finger scroll');
      if (e.tagName === 'CANVAS' && e.width * e.height > 16777216) add('memory', 'the drawing is too big for an iPhone');
    });
    w.scrollTo(keep[0], keep[1]); return out;
  }
  /* waits until every drawing on the screen shows something; says which one stays empty */
  function flat(w, c) {
    if (c.__kind !== '2d') return c.__kind === '3d' && !c.__drew;   // 3D: has it drawn anything? unknown: no verdict
    try { var t = w.document.createElement('canvas'); t.width = t.height = 24; var x = t.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0, 24, 24); var d = x.getImageData(0, 0, 24, 24).data, k = d[0] + ',' + d[1] + ',' + d[2] + ',' + d[3]; for (var i = 4; i < d.length; i += 4) if (Math.abs(d[i] - d[0]) + Math.abs(d[i + 1] - d[1]) + Math.abs(d[i + 2] - d[2]) + Math.abs(d[i + 3] - d[3]) > 12) return false; return true; } catch (e) { return false; }
  }
  function no3d(w) { if (w.__no3d === undefined) { try { w.__no3d = !w.document.createElement('canvas').getContext('webgl'); } catch (e) { w.__no3d = true; } } return w.__no3d; }
  async function drawn(w, limit) {
    var t0 = Date.now(), left = [];
    do {
      left = [].filter.call(w.document.querySelectorAll('.screen:not([hidden]) canvas,main canvas'), function (c) { return seen(w, c) && c.getBoundingClientRect().width > 150 && !c.matches('.sk-hud') && !c.closest('.lg-home,.lg-nav') &&
        !(no3d(w) && [].some.call(c.parentNode.querySelectorAll('svg'), function (g) { return g.getBoundingClientRect().width > 150; })); });   // no 3D on this phone: the lab shows its flat drawing
      var box = new Map(); await new Promise(function (ok) { var n = 0; (function f() { left.forEach(function (c) { if (!box.get(c)) box.set(c, !flat(w, c)); }); if (++n < 5) w.requestAnimationFrame(f); else ok(); })(); });
      left = left.filter(function (c) { return !box.get(c); }); if (!left.length) return words(w); await wait(250);
    } while (Date.now() - t0 < (limit || 6000));
    return left.map(function (c) { return { rule: 'empty', say: 'a drawing stays empty: ' + (c.id ? '#' + c.id : c.className || 'canvas') }; });
  }
  /* words in a drawing that lie on each other or run out of it, three times in a row (a label may pass another one while it moves) */
  function clash(w) {
    var out = {}, W = w.document.documentElement.clientWidth, ION = /^.{1,6}[⁺⁻]$/;   // ions in a crowd may touch
    function test(T, box) {
      T.forEach(function (a, i) {
        if (box && (Math.min(a.r, box.right) - Math.max(a.l, box.left)) / (a.r - a.l) > .3 && (Math.min(a.d, box.bottom) - Math.max(a.u, box.top)) / (a.d - a.u) > .3 && Math.max(box.left - a.l, a.r - box.right, box.top - a.u, a.d - box.bottom) > 3) out['cut off|the words “' + a.t.slice(0, 28) + '” run out of the drawing'] = 1;
        for (var j = i + 1; j < T.length; j++) { var b = T[j], x = Math.min(a.r, b.r) - Math.max(a.l, b.l) + (Math.min(a.t.length, b.t.length) > 3 ? 4 : 0), y = Math.min(a.d, b.d) - Math.max(a.u, b.u); if (a.t !== b.t && !(ION.test(a.t) || ION.test(b.t)) && x > 2 && y > 2.5 && (y > .4 * Math.min(a.d - a.u, b.d - b.u) || x * y > .1 * Math.min((a.r - a.l) * (a.d - a.u), (b.r - b.l) * (b.d - b.u)))) out['words|“' + a.t.slice(0, 28) + '” and “' + b.t.slice(0, 28) + '” lie on each other'] = 1; }
      });
    }
    [].forEach.call(w.document.querySelectorAll('canvas,svg'), function (c) {
      if (c.ownerSVGElement || !seen(w, c) || c.closest('.lg-home,.lg-nav,.topbar,button,a,dialog')) return; var r = c.getBoundingClientRect(); if (r.width < 150 || r.left > W) return;
      if (c.tagName === 'CANVAS') test((c.__txt || []).map(function (a) { return { t: a.t, l: r.left + a.l * r.width, r: r.left + a.r * r.width, u: r.top + a.u * r.height, d: r.top + a.d * r.height }; }), r);
      else test([].filter.call(c.querySelectorAll('text'), function (e) { return e.textContent.trim() && seen(w, e); }).map(function (e) { var q = e.getBoundingClientRect(), h = q.height * .2; return { t: e.textContent.trim(), l: q.left, r: q.right, u: q.top + h, d: q.bottom - h }; }), w.getComputedStyle(c).overflowX === 'visible' || c.querySelector('svg') ? null : r);
    });
    return out;
  }
  async function words(w) {
    var all = clash(w); for (var n = 0; n < 2 && Object.keys(all).length; n++) { await wait(450); var now = clash(w); Object.keys(all).forEach(function (k) { if (!now[k]) delete all[k]; }); }
    return Object.keys(all).map(function (k) { return { rule: k.split('|')[0], say: k.slice(k.indexOf('|') + 1) }; });
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  var LEAVE = /help|مساعدة|camera|كاميرا|full ?screen|ملء|download|handout|print|share|copy|home|كل|all simulations|عربي|العربية|english|dark|light mode|داكن|tour|guide|with camera|hand/i;
  async function press(w, limit) {
    var d = w.document, L = watch(w), out = [], done = 0, t0 = Date.now(), had = L.length;
    var S = d.querySelector('.screen:not([hidden])') || d.querySelector('main') || d.body;
    function since(what) { while (L.length > had) out.push({ rule: 'error', say: 'after “' + what + '”: ' + L[had++] }); }
    var list = [].filter.call(S.querySelectorAll('button,summary,input,select,[role=button],[role=tab]'), function (e) { return seen(w, e) && !e.disabled && !e.closest('.lg-nav,.topbar,.sa-fab,a') && !(e.id === 'reset' && !w.LAB) && !(e.matches('button,[role=button]') && LEAVE.test(name(e))); }).slice(0, 90);
    for (var i = 0; i < list.length && Date.now() - t0 < (limit || 6000); i++) {
      var e = list[i], n = name(e); if (!e.isConnected || !seen(w, e)) continue; done++;
      try {
        if (e.matches('input[type=range],input[type=number]')) { [e.max, e.min, String((+e.min + +e.max) / 2)].forEach(function (v) { if (v === '' || v === 'NaN') return; e.value = v; e.dispatchEvent(new w.Event('input', { bubbles: true })); e.dispatchEvent(new w.Event('change', { bubbles: true })); }); }
        else if (e.matches('select')) { var k = e.selectedIndex; for (var j = 0; j < Math.min(e.options.length, 8); j++) { e.selectedIndex = j; e.dispatchEvent(new w.Event('input', { bubbles: true })); e.dispatchEvent(new w.Event('change', { bubbles: true })); } e.selectedIndex = k; e.dispatchEvent(new w.Event('change', { bubbles: true })); }
        else if (e.matches('input[type=text],input:not([type])')) { }
        else e.click();
      } catch (x) { L.push('error: ' + x.message); }
      await wait(25); since(n);
      var D = d.querySelectorAll('dialog[open]'); for (j = D.length; j--;) try { D[j].close(); } catch (x) { }
    }
    await wait(250); since('all the buttons');
    var o = d.documentElement.scrollWidth - d.documentElement.clientWidth; if (o > 1) out.push({ rule: 'sideways', say: 'after pressing the buttons the page is ' + o + 'px too wide' + wide(w) });
    return { found: out, pressed: done };
  }
  window.PhoneCheck = { watch: watch, screens: screens, open: open, look: look, drawn: drawn, words: words, press: press, wait: wait };
})();
