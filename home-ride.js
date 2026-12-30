/* The roller coaster at the top of the homepage. It rides by itself; drag the ruler to change the start height.
   Same track as the Roller Coaster lab (labsrc/coaster/lab.js): smooth cosine hills through the knots below, second hill 15 m, 500 kg, g = 9.8, no friction.
   GPE = mgh, and KE is the rest of the total. Below 15 m the car cannot pass the second hill, so it rolls back.
   The car is drawn bigger than in the lab, so it can be seen from the back of the class. */
(function () {
  var box = document.getElementById('ride'); if (!box) return;
  var g = 9.8, MASS = 500, HILL = 15, LOW = 5, TOP = 20, END = 92, DX = 0.1;
  var canvas = box.querySelector('canvas'), x = canvas.getContext('2d'), car = box.querySelector('.car'), grip = box.querySelector('.grip');
  var pause = box.querySelector('.ride-play'), out = box.querySelector('.start-h'), say = box.querySelector('.ride-say');
  var ke = box.querySelector('.ke'), pe = box.querySelector('.pe'), tot = box.querySelector('.tot');
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var H = TOP, Y = [], V = null, at = { x: 14.67, v: 0 }, playing = !reduced.matches, seen = true, drag = false, frame = 0, last = 0, wait = 1.4;

  function height(px) {
    var K = [[0, H], [8, H], [28, 0], [48, HILL], [66, 0], [80, 6], [92, 0], [110, 0]], k = 0;
    while (k < K.length - 2 && px > K[k + 1][0]) k++;
    var t = (px - K[k][0]) / (K[k + 1][0] - K[k][0]);
    return K[k][1] + (K[k + 1][1] - K[k][1]) * (1 - Math.cos(Math.PI * t)) / 2;
  }
  function slope(px) { return (height(px + 0.05) - height(px - 0.05)) / 0.1; }

  /* ---- where a point of the track is on the screen: a camera 84 m away, a little above the track ---- */
  function layout() {
    var w = box.clientWidth, h = canvas.clientHeight, wide = w >= 900;
    var x0 = wide ? w * 0.086 : 66, sx = wide ? w * 0.0114 : (w - x0) / 53;
    V = { w: w, h: h, x0: x0, sx: sx, sy: wide ? sx : Math.min(sx * 1.55, (h - 42) / TOP), base: h - 5, wide: wide };
    var r = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); x.setTransform(r, 0, 0, r, 0, 0);
    car.width = Math.round(Math.max(46, 5.4 * sx)); car.height = Math.round(car.width * 0.85);
  }
  function P(px, y, z) {
    var k = 84 / (84 - z);
    return [V.x0 + (40 + (px - 40) * k) * V.sx, V.base - (9 + (y - 9) * k - 0.32 * z) * V.sy];
  }
  function color(name) { return getComputedStyle(box).getPropertyValue(name).trim(); }
  function line(points, width, c) {
    x.beginPath(); points.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); });
    x.lineWidth = width; x.strokeStyle = c; x.stroke();
  }
  function tube(points, width, C) {   // a round steel tube: dark edge, middle tone, a line of light
    line(points, width, C.d); line(points, width * 0.66, C.m);
    x.save(); x.translate(0, -width * 0.16); line(points, Math.max(0.6, width * 0.2), C.l); x.restore();
  }

  function draw() {
    var C = { d: color('--steel-d'), m: color('--steel-m'), l: color('--steel-l') }, ink = color('--ride-ink'), u = V.sy, last = (V.w - V.x0) / V.sx + 2, i, px;
    x.clearRect(0, 0, V.w, V.h); x.lineJoin = 'round'; x.lineCap = 'butt';
    // the start level: with no friction the car never gets above it
    x.save(); x.setLineDash([7, 7]); x.globalAlpha = 0.55; line([[V.x0 + 8 * V.sx, V.base - H * u], [V.x0 + Math.min(last, 50) * V.sx, V.base - H * u]], 1.5, ink); x.restore();
    // supports every 4 m: two columns on footings, cross-braces on the tall ones
    for (px = 4; px < Math.min(last, 100); px += 4) {
      var top = height(px) - 0.55; if (top < 0.5) continue;
      [-0.7, 0.7].forEach(function (z) {
        var a = P(px, 0, z), b = P(px, top, z), f = Math.max(4, 0.7 * u);
        x.fillStyle = C.l; x.fillRect(a[0] - f / 2, a[1] - f * 0.35, f, f * 0.5);
        tube([a, b], Math.max(2, 0.26 * u), { d: C.d, m: C.m, l: C.l });
      });
      for (i = 1; i + 3 < top; i += 3) line([P(px, i, -0.7), P(px, i + 3, 0.7)], Math.max(0.8, 0.07 * u), C.d);
    }
    var pts = { spine: [], far: [], near: [] };
    for (px = 0; px <= Math.min(last, 110); px += 0.4) {
      var d = slope(px), n = Math.hypot(1, d), y = height(px);
      pts.spine.push(P(px + 0.42 * d / n, y - 0.42 / n, 0)); pts.far.push(P(px, y, -0.7)); pts.near.push(P(px, y, 0.7));
    }
    tube(pts.spine, Math.max(2.4, 0.38 * u), C);
    for (px = 0.3; px < Math.min(last, 110); px += 0.9 / Math.hypot(1, slope(px))) {
      var a = P(px, height(px), -0.7), b = P(px, height(px), 0.7), s = P(px, height(px) - 0.42, 0);
      line([a, b], Math.max(1, 0.12 * u), C.d); line([a, s, b], Math.max(0.7, 0.07 * u), C.d);
    }
    tube(pts.far, Math.max(1.8, 0.24 * u), C); tube(pts.near, Math.max(2, 0.27 * u), C);
    // the ruler, in metres
    var rx = V.x0 - (V.wide ? 18 : 12); x.fillStyle = ink; x.strokeStyle = ink; x.textAlign = 'right'; x.textBaseline = 'middle';
    x.font = '600 ' + (V.wide ? Math.round(Math.min(20, V.w * 0.0118)) : 14) + 'px Rubik, Arial, sans-serif';
    line([[rx, V.base - TOP * u], [rx, V.base]], 3, ink);
    for (i = 0; i <= TOP; i++) {
      var ty = V.base - i * u, long = i % 5 === 0; line([[rx - (long ? 24 : 12) * (V.wide ? 1 : 0.7), ty], [rx, ty]], 2.5, ink);
      if (long && i && Math.abs(i - H) > 1.6) x.fillText(i, rx - (V.wide ? 32 : 21), ty);
    }
    grip.style.transform = 'translate(' + (rx + 12) + 'px,' + (V.base - H * u) + 'px)';
  }

  function show() {
    var y = height(at.x), p = P(at.x, y, 0), total = MASS * g * H / 1000, part = Math.min(total, MASS * g * y / 1000);
    // 0.49 and 0.8 of the picture: the point of the car that sits on the rail
    car.style.transform = 'translate(' + (p[0] - 0.49 * car.width).toFixed(1) + 'px,' + (p[1] - 0.8 * car.height).toFixed(1) + 'px) rotate(' + (-Math.atan2(slope(at.x) * V.sy, V.sx)).toFixed(4) + 'rad)';
    var a = total.toFixed(1), b = part.toFixed(1), c = (a - b).toFixed(1);
    set(ke, c); set(pe, b); set(tot, a);
  }
  function set(el, value) {
    if (el.dataset.v === value) return;
    el.dataset.v = value; el.style.setProperty('--v', value / 100); el.querySelector('b').textContent = value;
  }
  function words() {
    out.textContent = H + ' m'; grip.setAttribute('aria-valuenow', H); grip.setAttribute('aria-valuetext', H + ' m');
    say.textContent = H > HILL ? T('The car goes over the 15 m hill.', 'تعبر العربة التل الذي ارتفاعه 15 مترًا.')
      : H === HILL ? T('Same height as the hill: the car only just gets over.', 'الارتفاع يساوي ارتفاع التل: بالكاد تعبر العربة.')
        : T('Too low for the 15 m hill: it rolls back.', 'أقل من ارتفاع التل (15 مترًا): تعود العربة.');
  }

  /* ---- the ride ---- */
  function step(dt) {
    var n = 8, h = dt / n, E = g * H + 0.18;   // 0.18: the 0.6 m/s push that starts the car (0.09 kJ, less than one step of the bars)
    for (var i = 0; i < n; i++) {
      var d = slope(at.x), k = Math.hypot(1, d);
      at.v -= g * d / k * h; at.x += at.v / k * h;
      if (at.x < 6) { at.x = 6; at.v = 0.6; }
      var left = 2 * (E - g * height(at.x));
      if (left > 0.02) at.v = (at.v < 0 ? -1 : 1) * Math.sqrt(left);
    }
    if (at.x > END || V.x0 + at.x * V.sx > V.w + 60) { again(); wait = 0.7; }
  }
  function again() { at.x = 8; at.v = 0.6; }
  function tick(now) {
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
    if (wait > 0) wait -= dt; else { step(dt); show(); }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame); last = 0;
    pause.textContent = playing ? T('Pause', 'إيقاف مؤقت') : T('Play', 'تشغيل');
    if (playing && seen && !drag && !document.hidden) frame = requestAnimationFrame(tick);
  }
  at.v = Math.sqrt(2 * g * (H - height(at.x)));

  /* ---- the ruler ---- */
  function setHeight(value) {
    value = Math.max(LOW, Math.min(TOP, Math.round(value))); if (value === H) return;
    H = value; again(); wait = 0.25; draw(); show(); words();
  }
  grip.addEventListener('pointerdown', function (e) { drag = true; grip.setPointerCapture(e.pointerId); e.preventDefault(); grip.focus({ preventScroll: true }); sync(); });
  grip.addEventListener('pointermove', function (e) { if (drag) setHeight((V.base - (e.clientY - canvas.getBoundingClientRect().top)) / V.sy); });
  ['pointerup', 'pointercancel'].forEach(function (k) { grip.addEventListener(k, function () { drag = false; sync(); }); });
  grip.addEventListener('keydown', function (e) {
    var to = { ArrowUp: H + 1, ArrowRight: H + 1, ArrowDown: H - 1, ArrowLeft: H - 1, PageUp: H + 5, PageDown: H - 5, Home: LOW, End: TOP }[e.key];
    if (to != null) { e.preventDefault(); setHeight(to); }
  });
  pause.onclick = function () { playing = !playing; if (playing) wait = 0; sync(); };

  function all() { layout(); draw(); show(); }
  all(); words(); sync();
  if ('ResizeObserver' in window) new ResizeObserver(all).observe(box); else addEventListener('resize', all);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);
  document.addEventListener('site-lang', function () { words(); sync(); });
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', function () { playing = !reduced.matches; sync(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; sync(); }).observe(box);
})();
