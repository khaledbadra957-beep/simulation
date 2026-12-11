/* Homepage background: slow parallax + orange glints that twinkle where the picture's lines cross.
   Calm by design: no motion with prefers-reduced-motion, stops off-screen or in a hidden tab,
   and follows the hero's Pause button (one button pauses all motion at the top of the page). */
(function () {
  var root = document.querySelector('.home-bg'); if (!root) return;
  var img = root.querySelector('.home-bg__img'), par = root.querySelector('.home-bg__par');
  var cv = document.createElement('canvas'); img.appendChild(cv);
  var x = cv.getContext('2d'); if (!x) return;
  // Glint positions in % of the picture (found from the orange points in the Flow pictures)
  var WIDE = { w: 2560, h: 1440, px: 1, py: .5, pts: [[79.93,8.05],[92.61,14.28],[87.53,19.35],[69.68,26.25],[66.91,28.13],[94.23,33.13],[76.21,38.21],[84.03,40.23],[66.98,48.38],[69.67,50.15],[93.49,57.25],[76.23,62.13],[91.97,66.56],[95.09,74.07],[69.67,74.23],[63.09,86.24]] };
  var TALL = { w: 1080, h: 1920, px: .5, py: 0, pts: [[73.03,4.58],[27.43,7.18],[73.99,9.26],[62.47,13.0],[37.48,15.94],[62.45,15.94],[81.91,26.63],[62.46,27.62]] };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  var W = 0, H = 0, dpr = 1, pts = [], dark = false, t = 0, last = 0, raf = 0, vis = true, shown = true, user = true, frame = 0;
  function isDark() {
    var a = document.documentElement.getAttribute('data-theme');
    return a ? a === 'dark' : !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  }
  function layout() {
    var r = img.getBoundingClientRect(); W = r.width; H = r.height; if (!W) return;
    dpr = Math.min(1.5, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var L = window.innerWidth <= 860 ? TALL : WIDE;                  // same breakpoint as home-bg.css
    var s = Math.max(W / L.w, H / L.h), ox = (W - L.w * s) * L.px, oy = (H - L.h * s) * L.py;
    pts = L.pts.map(function (p, i) {
      return { x: ox + p[0] / 100 * L.w * s, y: oy + p[1] / 100 * L.h * s, ph: i * 2.399, sp: .35 + (i * 37 % 10) / 22 };
    });
    dark = isDark(); draw();
  }
  function draw() {
    if (!W) return;
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    var still = !(user && !(reduce && reduce.matches));
    pts.forEach(function (p, i) {
      var k = still ? .5 : .5 + .5 * Math.sin(t * p.sp + p.ph);      // 0..1 twinkle
      if (dark) {
        var R = 7 + 9 * k, g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, R);
        g.addColorStop(0, 'rgba(255,190,140,' + (.55 + .45 * k) + ')');
        g.addColorStop(.35, 'rgba(240,132,79,' + (.35 * k + .1) + ')');
        g.addColorStop(1, 'rgba(240,132,79,0)');
        x.fillStyle = g; x.beginPath(); x.arc(p.x, p.y, R, 0, 6.283); x.fill();
      } else {
        x.fillStyle = 'rgba(226,99,43,' + (.25 + .5 * k) + ')';
        x.beginPath(); x.arc(p.x, p.y, 2.2 + 1.6 * k, 0, 6.283); x.fill();
      }
      // now and then one point sends out a thin ring, like a signal travelling along the lines
      if (!still) {
        var c = (t * .16 + i * .37) % 6; if (c < 1) {
          x.strokeStyle = dark ? 'rgba(86,195,223,' + (.45 * (1 - c)) + ')' : 'rgba(10,106,136,' + (.3 * (1 - c)) + ')';
          x.lineWidth = 1.2; x.beginPath(); x.arc(p.x, p.y, 6 + 34 * c, 0, 6.283); x.stroke();
        }
      }
    });
  }
  function loop(ts) {
    raf = 0; if (!running()) return;
    var dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts; t += dt;
    if (++frame % 2 === 0) draw();                                    // about 30 fps is plenty for a background
    raf = requestAnimationFrame(loop);
  }
  function running() { return user && vis && shown && !(reduce && reduce.matches); }
  function go() {
    root.classList.toggle('is-still', !running());
    if (running() && !raf) { last = 0; raf = requestAnimationFrame(loop); }
    if (!running()) draw();
  }
  // parallax: the picture moves at a third of the scroll speed (skipped with less motion)
  var ticking = false;
  function onScroll() {
    if (ticking || (reduce && reduce.matches)) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; var y = Math.min(window.scrollY, 1200); par.style.transform = 'translate3d(0,' + (y * .33).toFixed(1) + 'px,0)'; });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  // follow the hero Pause button
  var btn = document.getElementById('heroPause');
  function syncBtn() { if (btn) { user = btn.getAttribute('aria-pressed') !== 'true'; go(); } }
  var ownBtn = btn && !document.getElementById('heroCv');                // no hero animation: this button is ours
  function label() { var t = window.T || function (en) { return en; }; btn.textContent = user ? t('Pause', 'إيقاف') : t('Play', 'تشغيل'); }
  if (ownBtn) {
    if (reduce && reduce.matches) { btn.setAttribute('aria-pressed', 'true'); }
    btn.addEventListener('click', function () { btn.setAttribute('aria-pressed', String(btn.getAttribute('aria-pressed') !== 'true')); syncBtn(); label(); });
    document.addEventListener('site-lang', label);
    syncBtn(); label();
  } else if (btn) { btn.addEventListener('click', function () { setTimeout(syncBtn, 0); }); syncBtn(); }
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; go(); }).observe(root);
  document.addEventListener('visibilitychange', function () { shown = !document.hidden; go(); });
  if (reduce && reduce.addEventListener) reduce.addEventListener('change', go);
  new MutationObserver(function () { dark = isDark(); draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  var rt = 0; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(layout, 120); });
  layout(); go();
  window.__homeBg = { draw: draw, layout: layout, step: function (s) { t += s; draw(); } };
})();
