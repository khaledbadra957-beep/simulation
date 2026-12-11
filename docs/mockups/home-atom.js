(function () {
  var cv = document.getElementById('heroCv'), btn = document.getElementById('heroPause'); if (!cv || !cv.getContext) return;
  var x = cv.getContext('2d'), W = 0, H = 0, dpr = 1, t = 0, last = 0, on = true, vis = true, user = true, raf = 0;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  function css(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
  function size() { var r = cv.getBoundingClientRect(); dpr = Math.min(1.5, window.devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); draw(); }
  var dots = []; for (var i = 0; i < 26; i++) dots.push([Math.random(), Math.random(), .4 + Math.random() * .8, Math.random() * 6.28]);
  function draw() {
    if (!W) return; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    var P = css('--phys'), C = css('--chem'), HOT = css('--hot'), INK = css('--ink'), LINE = css('--line');
    // faint grid
    x.strokeStyle = LINE; x.globalAlpha = .55; x.lineWidth = 1; var g = 28;
    for (var gx = (W % g) / 2; gx < W; gx += g) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, H); x.stroke(); }
    for (var gy = (H % g) / 2; gy < H; gy += g) { x.beginPath(); x.moveTo(0, gy); x.lineTo(W, gy); x.stroke(); }
    x.globalAlpha = 1;
    // drifting particles (gas)
    dots.forEach(function (d) { var px = ((d[0] + t * .012 * d[2]) % 1) * W, py = (d[1] + .03 * Math.sin(t * .5 + d[3])) * H; x.fillStyle = C; x.globalAlpha = .25; x.beginPath(); x.arc(px, py, 2.4 * d[2] + 1, 0, 7); x.fill(); });
    x.globalAlpha = 1;
    // travelling wave along the bottom, with beads that only move up and down
    var wy = H * .8, A = Math.min(22, H * .07), lam = Math.max(160, W * .42), k = 6.283 / lam, w = 1.4;
    x.strokeStyle = P; x.lineWidth = 3; x.beginPath();
    for (var px = 0; px <= W; px += 4) { var y = wy - A * Math.sin(k * px - w * t); px ? x.lineTo(px, y) : x.moveTo(px, y); } x.stroke();
    for (var bx = 18; bx < W; bx += 36) { var by = wy - A * Math.sin(k * bx - w * t); x.fillStyle = bx > W * .45 && bx < W * .45 + 36 ? HOT : P; x.beginPath(); x.arc(bx, by, 4.5, 0, 7); x.fill(); }
    // atom
    var cx = W * .5, cy = H * .4, R = Math.min(W * .3, H * .3);
    x.lineWidth = 2; x.strokeStyle = INK; x.globalAlpha = .55;
    for (var o = 0; o < 3; o++) { x.save(); x.translate(cx, cy); x.rotate(o * 1.047); x.beginPath(); x.ellipse(0, 0, R, R * .36, 0, 0, 7); x.stroke(); x.restore(); }
    x.globalAlpha = 1;
    for (var o2 = 0; o2 < 3; o2++) { var a = t * (0.9 + o2 * .18) + o2 * 2.1, ex = R * Math.cos(a), ey = R * .36 * Math.sin(a), ro = o2 * 1.047;
      var X = cx + ex * Math.cos(ro) - ey * Math.sin(ro), Y = cy + ex * Math.sin(ro) + ey * Math.cos(ro);
      x.fillStyle = HOT; x.beginPath(); x.arc(X, Y, 6, 0, 7); x.fill(); x.fillStyle = css('--bg'); x.font = '700 9px '+css('--body'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('−', X, Y + .5); }
    var n = [[0, 0, P], [7, -4, C], [-6, 5, C], [4, 7, P], [-5, -6, P], [8, 4, C]];
    n.forEach(function (q) { x.fillStyle = q[2]; x.beginPath(); x.arc(cx + q[0], cy + q[1], 7, 0, 7); x.fill(); });
  }
  function loop(ts) { raf = 0; if (!(on && vis && user)) return; var dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts; t += dt; draw(); raf = requestAnimationFrame(loop); }
  function go() { if (!raf && on && vis && user) { last = 0; raf = requestAnimationFrame(loop); } }
  btn.addEventListener('click', function () { user = !user; btn.setAttribute('aria-pressed', String(!user)); btn.textContent = user ? T('Pause', 'إيقاف') : T('Play', 'تشغيل'); go(); });
  document.addEventListener('site-lang', function () { btn.textContent = user ? T('Pause', 'إيقاف') : T('Play', 'تشغيل'); });
  if (reduce && reduce.matches) { user = false; btn.textContent = T('Play', 'تشغيل'); btn.setAttribute('aria-pressed', 'true'); }
  if (reduce) reduce.addEventListener('change', function () { user = !reduce.matches; btn.textContent = user ? T('Pause', 'إيقاف') : T('Play', 'تشغيل'); btn.setAttribute('aria-pressed', String(!user)); go(); });
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; go(); }).observe(cv);
  document.addEventListener('visibilitychange', function () { on = !document.hidden; go(); });
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  window.addEventListener('resize', size); size(); go();
  window.__hero = { draw: draw, t: function () { return t; } };
})();
