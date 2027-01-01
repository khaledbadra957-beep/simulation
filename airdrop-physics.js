/* airdrop-physics.js: the physics of the AirDrop lab (no drawing, no page). Also runs in Node: tools/airdrop_test.js.

   The crate is one point of mass m. Two forces act on it:
     weight  Fg = m g, down
     drag    Fd = ½ ρ C A v², against the air that flows past it. v is the velocity of the crate MINUS the velocity of the air (the wind).
   The crate has its own drag (a cube: C_box, A_box), and the parachute adds C_d A(t).
   The parachute fills little by little. u goes from 0 to 1 while the crate moves through FILL parachute diameters of air
   (the usual engineering rule for a round canopy), or in SLOW seconds if the air is very slow. The open area is A(t) = u² · π r².
   Without air it never fills.

   The path is solved once, from the release to the ground, and the lab then plays it, backward and forward:
     run = AirPhys.solve(settings)        AirPhys.at(run, t)  -> everything at the time t
   settings: { g, rho, w, v0, h0, m, D, Cd, openAt: seconds or null, box: true|false }
   x is the distance along the flight, h the height, both in metres. Velocities: vx forward, vy up. */
(function (root) {
  'use strict';
  var BOX = { side: 0.8, C: 1.05 }, FILL = 8, SLOW = 10;
  var hyp = function (a, b) { return Math.sqrt(a * a + b * b); };

  function setup(s) {
    var A = Math.PI * s.D * s.D / 4, c = { g: s.g, rho: s.rho, w: s.w, v0: s.v0, h0: s.h0, m: s.m, D: s.D, Cd: s.Cd, A: A, box: s.box !== false,
      openAt: s.openAt == null ? null : Math.max(0, s.openAt) };
    c.kBox = c.box ? 0.5 * s.rho * BOX.C * BOX.side * BOX.side : 0;   // Fd = k v²
    c.kCh = 0.5 * s.rho * s.Cd * A;
    c.canOpen = s.rho > 0 && s.D > 0;
    return c;
  }
  /* the rates of change of [x, h, vx, vy, u]; on = is the parachute filling now? */
  function rate(c, y, on, d) {
    var rx = y[2] - c.w, ry = y[3], s = hyp(rx, ry), k = (c.kBox + c.kCh * y[4] * y[4]) * s / c.m;
    d[0] = y[2]; d[1] = y[3]; d[2] = -k * rx; d[3] = -c.g - k * ry; d[4] = on && c.canOpen ? Math.max(s / (FILL * c.D), 1 / SLOW) : 0;
    return d;
  }
  var k1 = [0, 0, 0, 0, 0], k2 = k1.slice(), k3 = k1.slice(), k4 = k1.slice(), q = k1.slice();
  function rk4(c, y, h, on) {   // one step of the classical Runge-Kutta method
    var i, o = [0, 0, 0, 0, 0];
    rate(c, y, on, k1); for (i = 0; i < 5; i++) q[i] = y[i] + h / 2 * k1[i];
    rate(c, q, on, k2); for (i = 0; i < 5; i++) q[i] = y[i] + h / 2 * k2[i];
    rate(c, q, on, k3); for (i = 0; i < 5; i++) q[i] = y[i] + h * k3[i];
    rate(c, q, on, k4); for (i = 0; i < 5; i++) o[i] = y[i] + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
    return o;
  }
  /* Find the part of a step at which f changes its sign (the ground, or the parachute is full). */
  function cut(c, y, h, on, f) { var a = 0, b = h, i, m; for (i = 0; i < 60 && b - a > 1e-12 * (1 + h); i++) { m = (a + b) / 2; if (f(rk4(c, y, m, on)) > 0) a = m; else b = m; } return b; }

  function solve(s, tStop) {
    var c = setup(s), y = [0, c.h0, c.v0, 0, 0], t = 0, T = [0], Y = [y], n = 0, landed = false, tFull = null, tOpen = null, steady = false, far = tStop || 120;
    while (n++ < 400000) {
      var out = c.openAt != null && t >= c.openAt - 1e-12, full = y[4] >= 1, on = out && !full, wait = c.canOpen && (out ? !full : c.openAt != null);
      if (out && tOpen == null) tOpen = t;
      var rx = y[2] - c.w, sp = hyp(rx, y[3]), K = (c.kBox + c.kCh * y[4] * y[4]) / c.m, d = rate(c, y, on, k1), a = hyp(d[2], d[3]);
      if (c.g === 0 && t >= far) break;                       // nothing pulls it down: it never lands
      /* Steady fall: the forces balance and nothing will change before the ground. The rest is a straight line. */
      if (!wait && c.g > 0 && y[3] < 0 && a < 1e-7 * c.g) { var dt = y[1] / -y[3]; y = [y[0] + y[2] * dt, 0, y[2], y[3], y[4]]; t += dt; T.push(t); Y.push(y); landed = true; steady = true; break; }
      var h = Math.min(0.25, Math.max(1 / 120, t / 400));
      if (K > 0 && sp > 0) h = Math.min(h, 0.08 / (2 * K * sp));                       // fast changes of speed need small steps
      if (K > 0 && c.g > 0) h = Math.min(h, 0.16 / Math.sqrt(K * c.g));                // and so does the fall that follows
      if (on && c.canOpen && sp > 0) h = Math.min(h, 0.02 * FILL * c.D / sp, 0.05 * Math.sqrt(FILL * c.D * c.m / (c.kCh + 1e-9)) / Math.max(1, Math.sqrt(sp)));
      if (c.openAt != null && t < c.openAt) h = Math.min(h, c.openAt - t);
      if (c.g === 0) h = Math.min(h, Math.max(1e-9, far - t));
      var z = rk4(c, y, h, on);
      if (!full && z[4] > 1) { h = cut(c, y, h, on, function (o) { return 1 - o[4]; }); z = rk4(c, y, h, on); z[4] = 1; }
      if (z[1] <= 0) { h = cut(c, y, h, on, function (o) { return o[1]; }); z = rk4(c, y, h, on); z[1] = 0; landed = true; if (z[4] > 1) z[4] = 1; }
      t += h; y = z; if (y[4] >= 1 && tFull == null) tFull = t; T.push(t); Y.push(y);
      if (landed) break;
    }
    var r = { c: c, T: T, Y: Y, end: t, landed: landed, steady: steady, tOpen: tOpen, tFull: tFull, steps: n }, i, o;
    r.x = y[0]; r.v = hyp(y[2], y[3]); r.vx = y[2]; r.vy = y[3]; r.maxF = 0; r.maxA = 0; r.tMaxF = 0;
    for (i = 0; i < T.length; i++) { o = forces(c, Y[i]); if (o.Fd > r.maxF) { r.maxF = o.Fd; r.tMaxF = T[i]; } if (o.a > r.maxA) r.maxA = o.a; }
    r.vtBox = terminal(c.m, c.g, c.kBox); r.vt = terminal(c.m, c.g, c.kBox + c.kCh); r.vtChute = terminal(c.m, c.g, c.kCh);
    return r;
  }
  /* steady falling speed: weight = drag, m g = k v². No drag: it never stops speeding up (Infinity). */
  function terminal(m, g, k) { return g === 0 ? 0 : k > 0 ? Math.sqrt(m * g / k) : Infinity; }

  function forces(c, y) {
    var rx = y[2] - c.w, ry = y[3], s = hyp(rx, ry), kc = c.kCh * y[4] * y[4], o = {};
    o.vr = s; o.rx = rx; o.ry = ry; o.Fg = c.m * c.g; o.Fbox = c.kBox * s * s; o.Fch = kc * s * s; o.Fd = o.Fbox + o.Fch;
    o.Fx = -(c.kBox + kc) * s * rx; o.Fy = -(c.kBox + kc) * s * ry; o.ax = o.Fx / c.m; o.ay = o.Fy / c.m - c.g; o.a = hyp(o.ax, o.ay); o.Fnet = c.m * o.a;
    return o;
  }
  function at(r, t) {
    var T = r.T, lo = 0, hi = T.length - 1; t = Math.max(0, Math.min(r.end, t));
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (T[m] <= t) lo = m; else hi = m; }
    var a = r.Y[lo], b = r.Y[hi], h = T[hi] - T[lo], y, o;
    if (!(h > 0)) y = a.slice();
    else {   // a cubic through both points that also has the right slope at both
      var s = (t - T[lo]) / h, on = r.c.openAt != null && T[lo] >= r.c.openAt - 1e-12, da = rate(r.c, a, on, [0, 0, 0, 0, 0]), db = rate(r.c, b, on, [0, 0, 0, 0, 0]), s2 = s * s, s3 = s2 * s, i;
      y = []; for (i = 0; i < 5; i++) y[i] = (2 * s3 - 3 * s2 + 1) * a[i] + (s3 - 2 * s2 + s) * h * da[i] + (3 * s2 - 2 * s3) * b[i] + (s3 - s2) * h * db[i];
      y[4] = a[4] + (b[4] - a[4]) * s;
    }
    o = forces(r.c, y); o.t = t; o.x = y[0]; o.h = Math.max(0, y[1]); o.vx = y[2]; o.vy = y[3]; o.v = hyp(y[2], y[3]); o.u = y[4]; o.A = r.c.A * y[4] * y[4];
    o.KE = 0.5 * r.c.m * o.v * o.v; o.PE = r.c.m * r.c.g * o.h; o.E = o.KE + o.PE;
    return o;
  }
  /* n+1 moments with the same time between them, for the graphs and the CSV file */
  function sample(r, n) { var out = [], i; for (i = 0; i <= n; i++) out.push(at(r, r.end * i / n)); return out; }

  var api = { BOX: BOX, FILL: FILL, SLOW: SLOW, solve: solve, at: at, sample: sample, terminal: terminal, setup: setup };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.AirPhys = api;
})(this);
