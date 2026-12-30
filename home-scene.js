/* The homepage background: as you scroll, the view goes down from the sky, past the hills, through the rock layers, to the atoms.
   Paper-cut shapes in very pale tones (colours: --sc-* in index.html), moved with transforms only. It stays still when the visitor asks for less motion. */
(function () {
  'use strict';
  var seed = 7; function rnd(a, b) { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; }
  function svg(w, h, inner) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true">' + inner + '</svg>'; }
  function f(n) { return Math.round(n * 10) / 10; }
  function cloud(s) { return svg(f(320 * s), f(120 * s), '<path class="c-cloud" transform="scale(' + s + ')" d="M46 112a34 34 0 0 1-2-68 58 58 0 0 1 108-22 46 46 0 0 1 74 20 36 36 0 0 1 50 34 18 18 0 0 1-4 36z"/>'); }
  function pine(x, y, s, c) { return '<path class="' + c + '" d="M' + f(x) + ' ' + f(y - 92 * s) + 'l' + f(20 * s) + ' ' + f(34 * s) + 'h' + f(-8 * s) + 'l' + f(16 * s) + ' ' + f(27 * s) + 'h' + f(-9 * s) + 'l' + f(15 * s) + ' ' + f(24 * s) + 'h' + f(-68 * s) + 'l' + f(15 * s) + ' ' + f(-24 * s) + 'h' + f(-9 * s) + 'l' + f(16 * s) + ' ' + f(-27 * s) + 'h' + f(-8 * s) + 'z"/><rect class="' + c + '" x="' + f(x - 4 * s) + '" y="' + f(y - 8 * s) + '" width="' + f(8 * s) + '" height="' + f(16 * s) + '"/>'; }
  var W = 2000;
  function ridge(base, amp, waves, phase) { return function (x) { return base + amp * Math.sin(x / W * Math.PI * waves + phase) + amp * 0.4 * Math.sin(x / W * Math.PI * waves * 2.3 + phase * 2); }; }
  function land(fn, h, c) { var d = 'M0 ' + f(fn(0)); for (var x = 40; x <= W; x += 40) d += 'L' + x + ' ' + f(fn(x)); return '<path class="' + c + '" d="' + d + 'V' + h + 'H0z"/>'; }
  function hills(base, amp, waves, ph, h, c, trees, tc, size) { var fn = ridge(base, amp, waves, ph), s = ''; for (var i = 0; i < trees; i++) { var x = rnd(0, W); if (Math.abs(x - W / 2) < 300 && i % 3) x += x > W / 2 ? 420 : -420; s += pine(x, fn(x) + 3, rnd(0.7, 1.25) * size, tc); } return svg(W, h, s + land(fn, h, c)); }
  function balloon() { return svg(120, 250, '<path class="c-cloud2" d="M60 4c34 0 54 26 54 56 0 34-34 56-48 78H54C40 116 6 94 6 60 6 30 26 4 60 4z"/><path class="c-line" d="M60 138v58M60 4c-14 14-20 34-20 56 0 34 12 58 16 78M60 4c14 14 20 34 20 56 0 34-12 58-16 78"/><rect class="c-cloud2" x="44" y="196" width="32" height="26" rx="4"/><path class="c-line" d="M44 208h32M76 204h16"/>'); }   // a weather balloon with its instrument box
  function rock() {   // rock layers with an ammonite, pebbles and a crystal
    var h = 1500, s = land(ridge(46, 26, 2.6, 0.6), h, 'c-earth'), ys = [190, 400, 610, 900, 1180];
    ys.forEach(function (y, i) { s += land(ridge(y, 22 + i * 4, 3 + i % 2, i * 1.7), h, i % 2 ? 'c-earth' : 'c-earth2'); });
    for (var i = 0; i < 46; i++) { var x = rnd(20, W - 20), y = rnd(150, 850), r = rnd(5, 17); s += '<ellipse class="c-stone" cx="' + f(x) + '" cy="' + f(y) + '" rx="' + f(r * 1.4) + '" ry="' + f(r) + '" transform="rotate(' + f(rnd(-30, 30)) + ' ' + f(x) + ' ' + f(y) + ')"/>'; }
    function spiral(cx, cy, R) { var d = '', a, r; for (a = 0; a < Math.PI * 6.2; a += 0.18) { r = R * Math.exp(-0.135 * a); d += (d ? 'L' : 'M') + f(cx + r * Math.cos(a)) + ' ' + f(cy + r * Math.sin(a)); } var k = ''; for (a = 0; a < Math.PI * 4; a += 0.33) { r = R * Math.exp(-0.135 * a); k += 'M' + f(cx + r * Math.cos(a)) + ' ' + f(cy + r * Math.sin(a)) + 'L' + f(cx + r * 0.62 * Math.cos(a + 0.12)) + ' ' + f(cy + r * 0.62 * Math.sin(a + 0.12)); } return '<path class="c-line2" d="' + d + k + '"/>'; }
    s += spiral(250, 470, 84) + spiral(1790, 760, 62);
    s += '<g class="c-line2" transform="translate(1660 330)"><path d="M0 120L-34 30-8-40 30-16 40 60zM-8-40L-2 44 0 120M-2 44L30-16M40 60l34-64 26 22-14 78L0 120M74-4l-8 66L0 120"/></g>';
    return svg(W, h, s); }
  function atoms() {   // a salt crystal: small Na+ and large Cl- ions (102 and 181 pm, to scale), one after the other in every direction
    var s = '<path class="c-deep" d="M0 46C300 4 560 76 900 44S1560 6 2000 50V1400H0z"/><defs><g id="scA"><circle class="c-ion" r="46"/><circle class="c-ionl" cx="-13" cy="-15" r="13"/></g><g id="scB"><circle class="c-ion2" r="26"/><circle class="c-ionl" cx="-8" cy="-9" r="8"/></g></defs>', d = 118, n = 18, row = 10, x, y, k;
    [1, 0].forEach(function (z) { var ox = z * 52, oy = z * -40, l = ''; for (y = 0; y < row; y++) l += 'M' + (-40 + ox) + ' ' + (150 + y * d + oy) + 'H' + W; for (x = 0; x < n; x++) l += 'M' + (x * d + ox) + ' ' + (150 + oy) + 'V' + (150 + (row - 1) * d + oy);
      s += '<path class="c-line3" d="' + l + '"/>'; for (y = 0; y < row; y++) for (x = 0; x < n; x++) { k = (x + y + z) % 2; s += '<use href="#sc' + (k ? 'B' : 'A') + '" x="' + (x * d + ox) + '" y="' + (150 + y * d + oy) + '"/>'; } });
    return svg(W, 1400, s); }

  var root = document.createElement('div'); root.className = 'scene'; root.setAttribute('aria-hidden', 'true');
  // [picture, across (0 to 1), height on the screen in vh, when it is there (0 = top of the page, 1 = bottom), depth (1 = near), drift, full width]
  var items = [[cloud(0.8), 0.04, 58, 0, 0.45, 1], [cloud(1.25), 0.9, 6, 0.02, 0.7, -1], [cloud(0.7), 0.42, 78, 0.03, 0.4, -1], [cloud(1.6), -0.03, 70, 0.17, 0.85, 1], [cloud(1), 0.68, 62, 0.15, 0.55, -1], [balloon(), 0.955, 58, 0.13, 0.6, 1],
    [hills(230, 46, 3, 0.4, 700, 'c-hill1', 0, '', 1), 0.5, 58, 0.3, 0.45, 0, 1], [hills(230, 52, 2.6, 2.2, 900, 'c-hill2', 26, 'c-pine2', 0.9), 0.5, 66, 0.33, 0.66, 0, 1], [hills(250, 44, 2.2, 4.1, 1000, 'c-hill3', 20, 'c-pine3', 1.5), 0.5, 74, 0.37, 1, 0, 1],
    [rock() + '<div class="sc-more"></div>', 0.5, 100, 0.42, 1.25, 0, 1], [atoms(), 0.5, 52, 1, 1.25, 0, 1]];
  root.innerHTML = '<div class="sc-stars"></div>' + items.map(function (q) { return '<div class="sc-i' + (q[6] ? ' wide' : '') + '" style="' + (q[6] ? '' : 'left:' + q[1] * 100 + '%') + '"><div' + (q[5] ? ' class="sc-d" style="--d:' + q[5] + '"' : '') + '>' + q[0] + '</div></div>'; }).join('');
  document.body.insertBefore(root, document.body.firstChild);
  var els = root.querySelectorAll('.sc-i'), still = matchMedia('(prefers-reduced-motion: reduce)'), now = -1, due = 0, TRAVEL = 320;
  function aim() { var m = document.documentElement.scrollHeight - innerHeight; return still.matches || m < 40 ? 0 : Math.max(0, Math.min(1, scrollY / m)); }
  function paint() { for (var i = 0; i < els.length; i++) { var q = items[i], y = q[2] + (q[3] - now) * TRAVEL * q[4]; var on = y < 110 && y > (q[6] ? -260 : -70); els[i].style.visibility = on ? '' : 'hidden'; if (on) els[i].style.transform = 'translate3d(' + (q[6] ? '-50%' : '0') + ',' + y.toFixed(2) + 'vh,0)'; } }
  function step() { due = 0; var a = aim(); now = now < 0 ? a : now + (a - now) * 0.16; if (Math.abs(a - now) < 0.0004) now = a; paint(); if (now !== a) ask(); }
  function ask() { if (!due) due = requestAnimationFrame(step); }
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); still.addEventListener('change', ask);
  if (window.ResizeObserver) new ResizeObserver(ask).observe(document.body);
  step();
})();
